"""Buduje aplikację mobilną (PWA) kursu do katalogu web/dist.

    python web/zbuduj.py                          # pobiera Pyodide przy pierwszym uruchomieniu
    python web/zbuduj.py --pyodide plik.tar.bz2   # użyj już pobranego archiwum

Wynik to zwykłe pliki statyczne: podaj katalog dist dowolnym serwerem WWW
(python -m http.server -d web/dist) albo spakuj do APK (katalog android/).
"""

import argparse
import hashlib
import io
import json
import re
import shutil
import sys
import tarfile
import urllib.request
import zipfile
from pathlib import Path

KATALOG_WEB = Path(__file__).resolve().parent
KATALOG_KURSU = KATALOG_WEB.parent
sys.path.insert(0, str(KATALOG_KURSU))

from silnik.lekcje import Lekcja, program, sekcja_readme, wszystkie_lekcje  # noqa: E402  # po ustawieniu sys.path

DIST = KATALOG_WEB / "dist"
PAMIEC = KATALOG_WEB / ".pamiec"

PYODIDE_WERSJA = "0.29.5"
PYODIDE_URL = f"https://github.com/pyodide/pyodide/releases/download/{PYODIDE_WERSJA}/pyodide-{PYODIDE_WERSJA}.tar.bz2"
# Suma z archiwum pobranego 2026-09-28; zmiana wersji = nowa suma (sha256sum pliku).
PYODIDE_SHA256 = "7ae170fe06a68d11f15cbf77fc78488b4712cfbfade81c87e9b4010973cd67c8"
PLIKI_RDZENIA = ("pyodide.js", "pyodide.asm.js", "pyodide.asm.wasm", "python_stdlib.zip", "pyodide-lock.json")
# Pakiety spoza biblioteki standardowej, których używają lekcje (sqlite3 Pyodide dostarcza osobno).
PAKIETY = ("sqlite3", "pandas")
# Te pakiety ładują się dopiero w lekcji, która ich potrzebuje; reszta trafia do pamięci offline od razu.
PAKIETY_NA_ZADANIE = ("pandas",)

# Stała data w archiwum zip: ta sama treść daje ten sam plik, więc wersja w sw.js zmienia się tylko przy zmianie treści.
DATA_W_ZIP = (2026, 1, 1, 0, 0, 0)


def main(argumenty: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Buduje aplikację mobilną kursu do web/dist.")
    parser.add_argument("--pyodide", type=Path, help="lokalne archiwum pyodide-X.tar.bz2 (zamiast pobierania)")
    opcje = parser.parse_args(argumenty)

    if DIST.exists():
        shutil.rmtree(DIST)
    shutil.copytree(KATALOG_WEB / "aplikacja", DIST)
    lekcje = wszystkie_lekcje()
    pliki_pakietow = przygotuj_pyodide(opcje.pyodide, DIST / "pyodide")
    (DIST / "kurs.zip").write_bytes(spakuj_kurs())
    dane = {**program(), "lekcje": [opis_lekcji(lekcja) for lekcja in lekcje]}
    (DIST / "kurs.json").write_text(json.dumps(dane, ensure_ascii=False), encoding="utf-8")
    wersja = wpisz_liste_do_service_workera(pliki_pakietow)
    rozmiar_mb = sum(plik.stat().st_size for plik in DIST.rglob("*") if plik.is_file()) / 1e6
    print(f"Gotowe: {DIST}  ({len(lekcje)} lekcji, {rozmiar_mb:.1f} MB, wersja {wersja})")
    return 0


def opis_lekcji(lekcja: Lekcja) -> dict[str, object]:
    readme = lekcja.readme.read_text(encoding="utf-8")
    teoria = re.split(r"^## Podpowiedzi\s*$", readme, flags=re.MULTILINE)[0].rstrip()
    # Listę ćwiczeń aplikacja pokazuje krok po kroku w zakładce Ćwiczenia, więc w teorii byłaby powtórką.
    teoria = re.split(r"^## Ćwiczenia\s*$", teoria, flags=re.MULTILINE)[0].rstrip()
    teoria = re.sub(r"^## Teoria\n+", "", teoria, flags=re.MULTILINE)  # to samo mówi zakładka
    zrodla = lekcja.rozwiazania.read_text(encoding="utf-8") + (lekcja.katalog / "test_cwiczenia.py").read_text(
        encoding="utf-8"
    )
    return {
        "kod": lekcja.kod,
        "numer": lekcja.numer,
        "slug": lekcja.slug,
        "tytul": lekcja.tytul,
        "teoria": teoria,
        "cwiczenia": podziel_cwiczenia(lekcja),
        "quiz": json.loads(lekcja.quiz.read_text(encoding="utf-8")),
        "pakiety": [pakiet for pakiet in PAKIETY if re.search(rf"^\s*(import|from) {pakiet}\b", zrodla, re.MULTILINE)],
    }


def podziel_cwiczenia(lekcja: Lekcja) -> dict[str, object]:
    """Dzieli cwiczenia.py na kroki, żeby uczeń widział jedno zadanie naraz, a nie plik na 150 linii."""
    wstep, bloki, zakonczenie = _podziel_plik(lekcja.cwiczenia.read_text(encoding="utf-8"))
    _, rozwiazania, _ = _podziel_plik(lekcja.rozwiazania.read_text(encoding="utf-8"))
    opisy = dict(re.findall(r"^(\d)\. (.+?)(?=^\d\. |\n\n|\Z)", (sekcja_readme(lekcja, "Ćwiczenia") or "") + "\n\n", re.MULTILINE | re.DOTALL))
    podpowiedzi: dict[str, str] = {}
    for naglowek, tresc in re.findall(r"^- \*\*(cw[^*]+)\*\*: (.+?)(?=^- \*\*cw|\Z)", sekcja_readme(lekcja, "Podpowiedzi") or "", re.MULTILINE | re.DOTALL):
        for numer in re.findall(r"\d", naglowek):  # "cw2/cw3" to wspólna podpowiedź
            podpowiedzi[numer] = tresc.strip()
    kroki = []
    for numer, kod in bloki.items():
        gwiazdki, _, opis = opisy[numer].strip().partition(" ")
        kroki.append({
            "numer": int(numer),
            "trudnosc": len(gwiazdki),
            "opis": opis,
            "podpowiedz": podpowiedzi[numer],
            "kod": kod,
            "rozwiazanie": re.sub(r"^[ \t]*# ROZWIĄZANIE-(START|KONIEC).*\n?", "", rozwiazania[numer], flags=re.MULTILINE),
        })
    return {"wstep": wstep, "kroki": kroki, "zakonczenie": zakonczenie}


def _podziel_plik(tekst: str) -> tuple[str, dict[str, str], str]:
    """(kod przed ćwiczeniami, {numer: kod ćwiczenia}, kod po znaczniku „# Koniec ćwiczeń”)."""
    glowna, _, zakonczenie = tekst.partition("# Koniec ćwiczeń\n")
    wstep, *reszta = re.split(r"^# Ćwiczenie (\d+)\n", glowna, flags=re.MULTILINE)
    # Komentarz-przegródka przed pierwszym ćwiczeniem nie niesie treści dla ucznia.
    bloki = {numer: kod.strip("\n") for numer, kod in zip(reszta[::2], reszta[1::2], strict=True)}
    return wstep.strip("\n"), bloki, zakonczenie.strip("\n")


def spakuj_kurs() -> bytes:
    """silnik/, lekcje/ i most.py — to, co Python w przeglądarce rozpakuje do /kurs."""
    # rysuj.py leży przy lekcji 05, ale w aplikacji ma działać w każdej lekcji i w Piaskownicy.
    pliki = [("most.py", KATALOG_WEB / "most.py"), ("rysuj.py", KATALOG_KURSU / "lekcje" / "05_rysunki_i_symulacje" / "rysuj.py")]
    for katalog in ("silnik", "lekcje"):
        for sciezka in sorted((KATALOG_KURSU / katalog).rglob("*")):
            if sciezka.is_file() and "__pycache__" not in sciezka.parts:
                pliki.append((sciezka.relative_to(KATALOG_KURSU).as_posix(), sciezka))
    bufor = io.BytesIO()
    with zipfile.ZipFile(bufor, "w", zipfile.ZIP_DEFLATED) as archiwum:
        for nazwa, sciezka in pliki:
            wpis = zipfile.ZipInfo(nazwa, DATA_W_ZIP)
            wpis.compress_type = zipfile.ZIP_DEFLATED
            archiwum.writestr(wpis, sciezka.read_bytes())
    return bufor.getvalue()


def przygotuj_pyodide(archiwum: Path | None, cel: Path) -> dict[str, list[str]]:
    """Kopiuje rdzeń Pyodide i koła (wheel) potrzebnych pakietów. Zwraca {pakiet: [pliki z zależnościami]}."""
    wyciete = PAMIEC / f"pyodide-{PYODIDE_WERSJA}"
    blokada = json.loads((wyciete / "pyodide-lock.json").read_text()) if (wyciete / "pyodide-lock.json").exists() else None
    if blokada is None:
        wytnij_z_archiwum(archiwum or pobierz_pyodide(), wyciete)
        blokada = json.loads((wyciete / "pyodide-lock.json").read_text())
    pliki_pakietow = {pakiet: pliki_z_zaleznosciami(blokada["packages"], pakiet) for pakiet in PAKIETY}
    cel.mkdir(parents=True)
    for nazwa in PLIKI_RDZENIA + tuple(sorted({plik for pliki in pliki_pakietow.values() for plik in pliki})):
        shutil.copy2(wyciete / nazwa, cel / nazwa)
    return pliki_pakietow


def pliki_z_zaleznosciami(pakiety: dict[str, dict], nazwa: str) -> list[str]:
    widziane: list[str] = []

    def odwiedz(pakiet: str) -> None:
        if pakiet in widziane:
            return
        widziane.append(pakiet)
        for zaleznosc in pakiety[pakiet]["depends"]:
            odwiedz(zaleznosc)

    odwiedz(nazwa)
    return sorted(pakiety[pakiet]["file_name"] for pakiet in widziane)


def pobierz_pyodide() -> Path:
    PAMIEC.mkdir(exist_ok=True)
    sciezka = PAMIEC / f"pyodide-{PYODIDE_WERSJA}.tar.bz2"
    if not sciezka.exists():
        print(f"Pobieram Pyodide {PYODIDE_WERSJA} (~410 MB, jednorazowo)…")
        with urllib.request.urlopen(PYODIDE_URL, timeout=600) as odpowiedz, sciezka.with_suffix(".czesc").open("wb") as plik:
            shutil.copyfileobj(odpowiedz, plik)
        sciezka.with_suffix(".czesc").rename(sciezka)
    return sciezka


def wytnij_z_archiwum(archiwum: Path, cel: Path) -> None:
    suma = hashlib.sha256()
    with archiwum.open("rb") as plik:
        for kawalek in iter(lambda: plik.read(1 << 20), b""):
            suma.update(kawalek)
    if suma.hexdigest() != PYODIDE_SHA256:
        raise SystemExit(f"{archiwum}: zła suma SHA-256 {suma.hexdigest()}, oczekiwano {PYODIDE_SHA256}")
    print("Wycinam potrzebne pliki z archiwum Pyodide…")
    cel.mkdir(parents=True, exist_ok=True)
    with tarfile.open(archiwum, "r:bz2") as tar:
        for wpis in tar:
            nazwa = Path(wpis.name).name
            if wpis.isfile() and (nazwa in PLIKI_RDZENIA or nazwa.endswith(".whl")):
                zrodlo = tar.extractfile(wpis)
                if zrodlo is not None:
                    (cel / nazwa).write_bytes(zrodlo.read())


def wpisz_liste_do_service_workera(pliki_pakietow: dict[str, list[str]]) -> str:
    """Wpisuje do sw.js listę plików do pamięci offline i wersję (skrót treści)."""
    na_zadanie = {plik for pakiet in PAKIETY_NA_ZADANIE for plik in pliki_pakietow[pakiet]}
    sw = DIST / "sw.js"
    lista = sorted(
        sciezka.relative_to(DIST).as_posix()
        for sciezka in DIST.rglob("*")
        if sciezka.is_file() and sciezka != sw and sciezka.name not in na_zadanie
    )
    skrot = hashlib.sha256()
    for nazwa in lista:
        skrot.update(nazwa.encode())
        skrot.update((DIST / nazwa).read_bytes())
    wersja = skrot.hexdigest()[:12]
    tresc = sw.read_text(encoding="utf-8")
    tresc = tresc.replace('"__WERSJA__"', json.dumps(wersja)).replace('["__PLIKI__"]', json.dumps(["./", *lista]))
    sw.write_text(tresc, encoding="utf-8")
    return wersja


if __name__ == "__main__":
    sys.exit(main())
