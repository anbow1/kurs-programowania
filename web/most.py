"""Most między aplikacją w przeglądarce a silnikiem kursu. Działa w Pyodide.

Aplikacja rozpakowuje kurs do /kurs i woła te funkcje z Web Workera. Każda
zwraca JSON (tekst), bo tak najprościej przekazać wynik do JavaScriptu.
"""

import ast
import contextlib
import io
import json
import os
import re
import reprlib
import shutil
import sys
import tempfile
import traceback
import types
from collections.abc import Iterator
from dataclasses import asdict
from pathlib import Path

from silnik.bledy import wyjasnij
from silnik.lekcje import znajdz_lekcje
from silnik.sprawdzanie import sprawdz_lekcje

# Nieskończona pętla z print() zapchałaby pamięć przeglądarki.
MAKS_BAJTOW_WYJSCIA = 40_000
MAKS_KROKOW = 300
PLIK = "<kod>"

_krotko = reprlib.Repr()
_krotko.maxlist = _krotko.maxtuple = _krotko.maxset = _krotko.maxdict = 12
_krotko.maxstring = _krotko.maxother = 80


class ZaDuzoWyjscia(Exception):
    """Program wypisał więcej, niż da się sensownie pokazać."""


class _Bufor(io.BytesIO):
    def write(self, dane) -> int:
        if self.tell() + len(dane) > MAKS_BAJTOW_WYJSCIA:
            raise ZaDuzoWyjscia("program wypisuje za dużo tekstu — czy pętla na pewno się kończy?")
        return super().write(dane)


def sprawdz(kod_lekcji: str, dane: str) -> str:
    """Składa cwiczenia.py z osobno edytowanych ćwiczeń i uruchamia testy lekcji.

    dane (JSON): {"wstep": str, "bloki": [kod ucznia], "szkielety": [kod startowy],
    "zakonczenie": str, "numer": numer sprawdzanego ćwiczenia (od 1)}.
    Zwraca {"testy": [...]} albo {"skladnia": {...}}, gdy sprawdzany kod ma błąd składni.
    """
    opis = json.loads(dane)
    czesci = [opis["wstep"]]
    for numer, (blok, szkielet) in enumerate(zip(opis["bloki"], opis["szkielety"], strict=True), start=1):
        try:
            czesci.append(_same_definicje(blok))
        except SyntaxError as blad:
            if numer == opis["numer"]:
                return json.dumps({"skladnia": _opis_bledu(blad)}, ensure_ascii=False)
            czesci.append(szkielet)  # błąd w innym ćwiczeniu nie może zepsuć sprawdzania tego
    czesci.append(opis["zakonczenie"])

    lekcja = znajdz_lekcje(kod_lekcji)
    lekcja.cwiczenia.write_text("\n".join(czesci), encoding="utf-8")
    poczatki = [sum(czesc.count("\n") + 1 for czesc in czesci[: i + 1]) for i in range(len(czesci))]
    testy = []
    for test in sprawdz_lekcje(lekcja).testy:
        wpis = asdict(test)
        numer = re.match(r"test_cw(\d+)", test.nazwa)
        wpis["cwiczenie"] = int(numer.group(1)) if numer else None
        wpis["linia"] = None
        miejsce = re.search(r"\n?cwiczenia\.py:(\d+)  →  .*$", test.komunikat)
        if miejsce:
            wpis["komunikat"] = test.komunikat[: miejsce.start()]
            wiersz = int(miejsce.group(1))
            blok = max((i for i, poczatek in enumerate(poczatki) if poczatek < wiersz), default=-1) + 1
            if blok == wpis["cwiczenie"]:
                wpis["linia"] = wiersz - poczatki[blok - 1]
        testy.append(wpis)
    return json.dumps({"testy": testy}, ensure_ascii=False)


def uruchom(kod_lekcji: str, poprzednie: str, kod: str) -> str:
    """Uruchamia kod jak notatnik: pokazuje wydruki, wartości wyrażeń, tabele i rysunki.

    `poprzednie` to JSON z listą wcześniejszych fragmentów teorii. Wykonujemy je po cichu,
    żeby przykład mógł korzystać ze zmiennych z przykładu powyżej.
    """
    elementy: list[dict] = []
    with _otoczenie(kod_lekcji) as (przestrzen, bufor):
        _po_cichu(json.loads(poprzednie), przestrzen, bufor)
        try:
            drzewo = ast.parse(kod, PLIK)
            for instrukcja in drzewo.body:
                wartosc = _wykonaj(instrukcja, przestrzen)
                _dopisz_wydruk(elementy, bufor)
                if wartosc is not None:
                    elementy.append(_pokaz_wartosc(wartosc))
        except SystemExit as koniec:
            _dopisz_wydruk(elementy, bufor)
            if isinstance(koniec.code, str):
                elementy.append({"typ": "tekst", "tresc": koniec.code + "\n"})
            elementy.append({"typ": "info", "tresc": f"Program zakończył się przez sys.exit, kod wyjścia: {_kod_wyjscia(koniec.code)}"})
        except BaseException as blad:  # uczeń ma zobaczyć każdy błąd swojego programu, jak w terminalu
            _dopisz_wydruk(elementy, bufor)
            elementy.append({"typ": "blad", **_opis_bledu(blad)})
        rysunek = _rysunek()
        if rysunek:
            elementy.append(rysunek)
    return json.dumps(elementy, ensure_ascii=False)


def przesledz(kod_lekcji: str, poprzednie: str, kod: str) -> str:
    """Wykonuje kod i zapisuje stan zmiennych przed każdą linią — dla widoku „krok po kroku”."""
    kroki: list[dict] = []
    ucieto = False
    blad_opis = None

    class Dosc(BaseException):
        """Przerywa śledzenie po MAKS_KROKOW; BaseException, żeby `except Exception` ucznia go nie złapał."""

    with _otoczenie(kod_lekcji) as (przestrzen, bufor):
        _po_cichu(json.loads(poprzednie), przestrzen, bufor)
        # Zmienne z wcześniejszych przykładów pokazujemy tylko wtedy, gdy ten kod o nich wspomina.
        ukryte = set(przestrzen) - _nazwy_w_kodzie(kod)

        def zapisz(ramka, zdarzenie: str, argument=None) -> None:
            nonlocal ucieto
            if len(kroki) >= MAKS_KROKOW:
                ucieto = True
                raise Dosc
            funkcja = ramka.f_code.co_name
            zmienne = ramka.f_locals
            glowny = funkcja == "<module>"
            krok = {
                "linia": ramka.f_lineno,
                "funkcja": "" if glowny else funkcja,
                "zmienne": [[nazwa, _krotko.repr(wartosc)] for nazwa, wartosc in zmienne.items() if _warta_pokazania(nazwa, wartosc, ukryte if glowny else set())],
                "wydruk": bufor.getvalue().decode("utf-8", "replace"),
            }
            if zdarzenie == "return" and not glowny:
                krok["zwraca"] = _krotko.repr(argument)
            kroki.append(krok)

        def sledz(ramka, zdarzenie: str, argument):
            if ramka.f_code.co_filename != PLIK or ramka.f_code.co_name in ("<listcomp>", "<genexpr>", "<dictcomp>", "<setcomp>"):
                return None
            if zdarzenie in ("line", "return"):
                zapisz(ramka, zdarzenie, argument)
            return sledz

        try:
            program = compile(kod, PLIK, "exec")
            sys.settrace(sledz)
            try:
                exec(program, przestrzen)  # noqa: S102  # uruchamianie kodu ucznia to sens tej aplikacji
            finally:
                sys.settrace(None)
        except Dosc:
            pass
        except BaseException as blad:
            blad_opis = _opis_bledu(blad)
    return json.dumps({"kroki": kroki, "ucieto": ucieto, "blad": blad_opis}, ensure_ascii=False)


def uruchom_sql(zapytania: str) -> str:
    """Wykonuje polecenia SQL na małej przykładowej bazie (za każdym razem świeżej)."""
    import sqlite3

    conn = sqlite3.connect(":memory:")
    conn.executescript(
        """
        CREATE TABLE klienci (id INTEGER PRIMARY KEY, imie TEXT NOT NULL, miasto TEXT NOT NULL);
        CREATE TABLE zamowienia (id INTEGER PRIMARY KEY, klient_id INTEGER NOT NULL REFERENCES klienci(id),
                                 kwota_gr INTEGER NOT NULL CHECK (kwota_gr > 0), data TEXT NOT NULL);
        INSERT INTO klienci (imie, miasto) VALUES ('Ala', 'Kraków'), ('Olek', 'Gdańsk'), ('Ewa', 'Kraków'), ('Bartek', 'Poznań');
        INSERT INTO zamowienia (klient_id, kwota_gr, data) VALUES
            (1, 5000, '2026-09-01'), (1, 2500, '2026-09-03'), (2, 7500, '2026-09-02'), (3, 1200, '2026-09-05');
        """
    )
    elementy: list[dict] = []
    try:
        for polecenie in _podziel_sql(zapytania):
            kursor = conn.execute(polecenie)
            if kursor.description:
                elementy.append({"typ": "tabela", "kolumny": [kolumna[0] for kolumna in kursor.description],
                                 "wiersze": [list(wiersz) for wiersz in kursor.fetchmany(200)]})
            else:
                zmienione = f", zmienione wiersze: {kursor.rowcount}" if kursor.rowcount >= 0 else ""
                elementy.append({"typ": "info", "tresc": f"Wykonano{zmienione}."})
    except sqlite3.Error as blad:
        elementy.append({"typ": "blad", "nazwa": "Błąd SQL", "tresc": str(blad), "linia": None, "wyjasnienie": ""})
    finally:
        conn.close()
    return json.dumps(elementy, ensure_ascii=False)


# --- pomocnicze -----------------------------------------------------------------


@contextlib.contextmanager
def _otoczenie(kod_lekcji: str) -> Iterator[tuple[dict, _Bufor]]:
    """Świeża przestrzeń nazw, przechwycone wyjście i katalog lekcji (są w nim pliki z danymi)."""
    katalog = _katalog_roboczy(kod_lekcji)
    poprzedni_katalog = os.getcwd()
    poprzednie = sys.argv, sys.stdin, sys.stdout, sys.stderr
    bufor = _Bufor()
    # TextIOWrapper, a nie StringIO: kod z lekcji 24 woła sys.stdout.reconfigure().
    strumien = io.TextIOWrapper(bufor, encoding="utf-8", write_through=True, newline="\n")
    sys.argv = ["cwiczenia.py"]
    sys.stdin = io.TextIOWrapper(io.BytesIO(b""), encoding="utf-8")  # input() od razu kończy się błędem, a nie wiesza worker
    sys.stdout = sys.stderr = strumien
    os.chdir(katalog)
    _wyczysc_rysunek()
    try:
        yield {"__name__": "__main__", "__builtins__": __builtins__}, bufor
    finally:
        os.chdir(poprzedni_katalog)
        sys.argv, sys.stdin, sys.stdout, sys.stderr = poprzednie


def _katalog_roboczy(kod_lekcji: str) -> Path:
    """Kopia plików lekcji: program ucznia może czytać i zapisywać pliki, nie psując kursu."""
    lekcja = znajdz_lekcje(kod_lekcji) if kod_lekcji else None
    cel = Path(tempfile.gettempdir()) / f"kurs-robocze-{lekcja.slug if lekcja else 'piaskownica'}"
    if not cel.exists():
        if lekcja:
            shutil.copytree(lekcja.katalog, cel, ignore=shutil.ignore_patterns("__pycache__", "*.py"))
        else:
            cel.mkdir()
    return cel


def _po_cichu(fragmenty: list[str], przestrzen: dict, bufor: _Bufor) -> None:
    for fragment in fragmenty:
        with contextlib.suppress(Exception):  # wcześniejszy przykład mógł celowo kończyć się błędem
            exec(compile(fragment, "<wcześniej>", "exec"), przestrzen)  # noqa: S102
    bufor.seek(0)
    bufor.truncate()
    _wyczysc_rysunek()


def _same_definicje(blok: str) -> str:
    """Zostawia definicje, importy i stałe, a resztę zamienia na puste linie.

    Uczeń może pod funkcją dopisać próbne wywołanie i rysunek. Podczas
    sprawdzania nie chcemy ich wykonywać, a numery linii muszą się zgadzać.
    """
    linie = blok.split("\n")
    zostaja = (ast.FunctionDef, ast.AsyncFunctionDef, ast.ClassDef, ast.Import, ast.ImportFrom, ast.Assign, ast.AnnAssign)
    for instrukcja in ast.parse(blok, PLIK).body:
        if not isinstance(instrukcja, zostaja):
            for numer in range(instrukcja.lineno - 1, instrukcja.end_lineno or instrukcja.lineno):
                linie[numer] = ""
    return "\n".join(linie)


def _wykonaj(instrukcja: ast.stmt, przestrzen: dict):
    """Wykonuje jedną instrukcję; dla samego wyrażenia zwraca jego wartość."""
    if isinstance(instrukcja, ast.Expr) and not isinstance(instrukcja.value, ast.Constant):
        return eval(compile(ast.Expression(instrukcja.value), PLIK, "eval"), przestrzen)  # noqa: S307
    exec(compile(ast.Module([instrukcja], []), PLIK, "exec"), przestrzen)  # noqa: S102
    return None


def _dopisz_wydruk(elementy: list[dict], bufor: _Bufor) -> None:
    tekst = bufor.getvalue().decode("utf-8", "replace")
    if not tekst:
        return
    bufor.seek(0)
    bufor.truncate()
    if elementy and elementy[-1]["typ"] == "tekst":
        elementy[-1]["tresc"] += tekst
    else:
        elementy.append({"typ": "tekst", "tresc": tekst})


def _pokaz_wartosc(wartosc) -> dict:
    if type(wartosc).__name__ == "DataFrame" and hasattr(wartosc, "itertuples"):
        poczatek = wartosc.head(50)
        return {"typ": "tabela", "kolumny": ["", *[str(kolumna) for kolumna in poczatek.columns]],
                "wiersze": [[str(pole) for pole in wiersz] for wiersz in poczatek.itertuples()]}
    tekst = repr(wartosc)
    return {"typ": "wynik", "tresc": tekst if len(tekst) < 4000 else tekst[:4000] + " …"}


def _opis_bledu(blad: BaseException) -> dict:
    linia = blad.lineno if isinstance(blad, SyntaxError) else None
    for ramka in traceback.extract_tb(blad.__traceback__):
        if ramka.filename == PLIK:
            linia = ramka.lineno
    tresc = blad.msg if isinstance(blad, SyntaxError) else str(blad)
    return {"nazwa": type(blad).__name__, "tresc": tresc, "linia": linia, "wyjasnienie": wyjasnij(blad)}


def _kod_wyjscia(kod: object) -> int:
    """Jak Python: sys.exit() → 0, sys.exit(3) → 3, sys.exit("tekst") → 1."""
    if kod is None:
        return 0
    return kod if isinstance(kod, int) else 1


def _nazwy_w_kodzie(kod: str) -> set[str]:
    try:
        return {wezel.id for wezel in ast.walk(ast.parse(kod)) if isinstance(wezel, ast.Name)}
    except SyntaxError:
        return set()


def _warta_pokazania(nazwa: str, wartosc, ukryte: set[str]) -> bool:
    return not nazwa.startswith("__") and nazwa not in ukryte and not isinstance(
        wartosc, (types.ModuleType, types.FunctionType, types.BuiltinFunctionType, type)
    )


def _wyczysc_rysunek() -> None:
    if "rysuj" in sys.modules:
        sys.modules["rysuj"].wyczysc()


def _rysunek() -> dict | None:
    rysuj = sys.modules.get("rysuj")
    if rysuj is None or not rysuj.cos_narysowano():
        return None
    return {"typ": "svg", "tresc": rysuj.svg()}


def _podziel_sql(tekst: str) -> list[str]:
    import sqlite3

    polecenia, biezace = [], ""
    for kawalek in tekst.split(";"):
        biezace += kawalek + ";"
        if sqlite3.complete_statement(biezace):
            if biezace.strip(" \n\t;"):
                polecenia.append(biezace)
            biezace = ""
    if biezace.strip(" \n\t;"):
        polecenia.append(biezace)
    return polecenia
