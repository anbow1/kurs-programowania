"""Zapis postępu ucznia w pliku JSON (.postep.json, poza gitem).

Klucze to nazwy lekcji ("json"), a nie numery, więc zmiana kolejności lekcji niczego nie psuje.
"""

import json
from datetime import datetime
from pathlib import Path
from typing import Any

from silnik.lekcje import KATALOG_KURSU

PLIK_POSTEPU = KATALOG_KURSU / ".postep.json"
# Do wersji z 24 lekcjami kluczami były numery ("01", "02"…). Lekcja 06 ma od tego czasu nowe ćwiczenia,
# więc jej dawnego wyniku nie przenosimy.
_STARE_NUMERY = (
    "pierwsze_kroki", "decyzje_i_petle", "funkcje", "listy_i_slowniki", "rysunki_i_symulacje", None,
    "json", "sql", "pandas", "cli", "venv_i_pip", "git", "docker", "narzedzia_jakosci",
    "api_http", "model_jezykowy", "embeddingi", "rag", "tool_calling", "petle_i_grafy", "mcp",
    "harness", "agentic_workflow", "ewaluacja_ai",
)


def wczytaj(plik: Path = PLIK_POSTEPU) -> dict[str, Any]:
    if not plik.exists():
        return {"lekcje": {}, "quizy": {}}
    try:
        dane = json.loads(plik.read_text(encoding="utf-8"))
    except json.JSONDecodeError as blad:
        raise ValueError(f"plik postępu {plik} jest uszkodzony ({blad}); usuń go, by zacząć od nowa") from blad
    for dzial in ("lekcje", "quizy"):
        wpisy = {_nazwa_lekcji(klucz): wpis for klucz, wpis in dane.get(dzial, {}).items()}
        dane[dzial] = {nazwa: wpis for nazwa, wpis in wpisy.items() if nazwa is not None}
    return dane


def _nazwa_lekcji(klucz: str) -> str | None:
    numer = int(klucz) if klucz.isdigit() else 0
    return _STARE_NUMERY[numer - 1] if 1 <= numer <= len(_STARE_NUMERY) else klucz


def zapisz_lekcje(slug: str, ok: int, wszystkie: int, plik: Path = PLIK_POSTEPU) -> None:
    dane = wczytaj(plik)
    dane["lekcje"][slug] = {
        "ok": ok,
        "wszystkie": wszystkie,
        "zaliczona": wszystkie > 0 and ok == wszystkie,
        "kiedy": datetime.now().isoformat(timespec="seconds"),
    }
    _zapisz(dane, plik)


def zapisz_quiz(slug: str, dobre: int, pytania: int, plik: Path = PLIK_POSTEPU) -> None:
    dane = wczytaj(plik)
    poprzedni = dane["quizy"].get(slug, {}).get("najlepszy", 0)
    dane["quizy"][slug] = {"najlepszy": max(poprzedni, dobre), "pytania": pytania}
    _zapisz(dane, plik)


def _zapisz(dane: dict[str, Any], plik: Path) -> None:
    # ensure_ascii=False, żeby polskie znaki były czytelne w pliku.
    plik.write_text(json.dumps(dane, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
