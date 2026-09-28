"""Most między aplikacją w przeglądarce a silnikiem kursu. Działa w Pyodide.

Aplikacja rozpakowuje kurs do /kurs i woła te funkcje z Web Workera.
Każda zwraca JSON (tekst), bo tak najprościej przekazać wynik do JavaScriptu.
"""

import contextlib
import io
import json
import os
import runpy
import sys
import traceback
from dataclasses import asdict

from silnik.lekcje import znajdz_lekcje
from silnik.sprawdzanie import sprawdz_lekcje

# Ograniczenie wyjścia z "Uruchom": nieskończona pętla z print() zapchałaby pamięć przeglądarki.
MAKS_ZNAKOW_WYJSCIA = 20_000


def sprawdz(kod_lekcji: str, tresc: str, modul: str = "cwiczenia") -> str:
    """Zapisuje kod ucznia jako cwiczenia.py i uruchamia testy lekcji."""
    lekcja = znajdz_lekcje(kod_lekcji)
    lekcja.cwiczenia.write_text(tresc, encoding="utf-8")
    wynik = sprawdz_lekcje(lekcja, modul)
    return json.dumps([asdict(test) for test in wynik.testy], ensure_ascii=False)


def uruchom(kod_lekcji: str, tresc: str) -> str:
    """Uruchamia kod ucznia jak `python cwiczenia.py` i zwraca to, co wypisał."""
    lekcja = znajdz_lekcje(kod_lekcji)
    lekcja.cwiczenia.write_text(tresc, encoding="utf-8")
    wyjscie = io.StringIO()
    poprzedni_katalog = os.getcwd()
    poprzednie_argv, poprzedni_stdin = sys.argv, sys.stdin
    sys.argv = [lekcja.cwiczenia.name]
    sys.stdin = io.StringIO("")  # input() dostaje od razu koniec danych zamiast wieszać worker
    os.chdir(lekcja.katalog)
    kod_wyjscia = 0
    try:
        with contextlib.redirect_stdout(wyjscie), contextlib.redirect_stderr(wyjscie):
            runpy.run_path(str(lekcja.cwiczenia), run_name="__main__")
    except SystemExit as zakonczenie:
        kod_wyjscia = _kod_wyjscia(zakonczenie.code, wyjscie)
    except BaseException:  # uczeń ma zobaczyć każdy błąd swojego programu, jak w terminalu
        wyjscie.write(_slad_bez_ramek_mostu())
        kod_wyjscia = 1
    finally:
        os.chdir(poprzedni_katalog)
        sys.argv, sys.stdin = poprzednie_argv, poprzedni_stdin
    tekst = wyjscie.getvalue()
    if len(tekst) > MAKS_ZNAKOW_WYJSCIA:
        tekst = tekst[:MAKS_ZNAKOW_WYJSCIA] + "\n… (ucięto — za dużo wyjścia)"
    return json.dumps({"wyjscie": tekst, "kod_wyjscia": kod_wyjscia}, ensure_ascii=False)


def _kod_wyjscia(kod: object, wyjscie: io.StringIO) -> int:
    """Jak Python: sys.exit() → 0, sys.exit(3) → 3, sys.exit("tekst") → wypisuje tekst i 1."""
    if kod is None:
        return 0
    if isinstance(kod, int):
        return kod
    wyjscie.write(f"{kod}\n")
    return 1


def _slad_bez_ramek_mostu() -> str:
    typ, wartosc, slad = sys.exc_info()
    ramki = [ramka for ramka in traceback.extract_tb(slad) if "runpy" not in ramka.filename and "most.py" not in ramka.filename]
    tekst = "Traceback (most recent call last):\n" + "".join(traceback.format_list(ramki))
    return tekst + "".join(traceback.format_exception_only(typ, wartosc))
