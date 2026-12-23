# ROZWIĄZANIA: to plik z rozwiązaniami wzorcowymi. Zajrzyj dopiero po własnej próbie!
"""Lekcja 23 — agentic workflow."""

from collections import Counter
from collections.abc import Callable

SEKCJE = ("Cel", "Wejście", "Wyjście", "Kryteria", "Poza zakresem")


# Ćwiczenie 1
def szansa_sukcesu(p: float, kroki: int, proby: int = 1) -> float:
    """Prawdopodobieństwo, że uda się cały łańcuch `kroki` kroków.

    Jedna próba kroku udaje się z prawdopodobieństwem p, niezależnie od innych. Po
    nieudanej próbie krok można powtórzyć: razem najwyżej `proby` razy.

    >>> szansa_sukcesu(0.5, 2)
    0.25
    >>> szansa_sukcesu(0.5, 1, proby=2)
    0.75
    """
    # ROZWIĄZANIE-START: szansa, że krok nie uda się ani razu, to (1 - p) ** proby
    krok = 1 - (1 - p) ** proby
    return krok**kroki
    # ROZWIĄZANIE-KONIEC


# Ćwiczenie 2
def brakujace_sekcje(specyfikacja: str) -> list[str]:
    """Których sekcji z SEKCJE brakuje w specyfikacji (w kolejności z SEKCJE)?

    Sekcja jest obecna, gdy jakaś linia zaczyna się od jej nazwy i dwukropka, a po
    dwukropku coś jest. Wielkość liter i spacje na brzegach nie mają znaczenia.

    >>> brakujace_sekcje("Cel: gra w węża\\nKryteria: ma testy\\nWejście:")
    ['Wejście', 'Wyjście', 'Poza zakresem']
    """
    # ROZWIĄZANIE-START: linia.partition(":")
    obecne = set()
    for linia in specyfikacja.splitlines():
        nazwa, _, tresc = linia.partition(":")
        if tresc.strip():
            obecne.add(nazwa.strip().lower())
    return [sekcja for sekcja in SEKCJE if sekcja.lower() not in obecne]
    # ROZWIĄZANIE-KONIEC


# Ćwiczenie 3
def popraw_az_dobrze(
    autor: Callable[[list[str]], str], recenzent: Callable[[str], list[str]], maks_prob: int = 5
) -> tuple[str, int]:
    """Wzorzec „autor i recenzent”.

    autor(uwagi) zwraca kolejną wersję (na początku uwagi to pusta lista),
    recenzent(wersja) zwraca listę uwag (pusta = zaakceptowane).
    Wynik: (zaakceptowana wersja, numer próby od 1). Po maks_prob nieudanych → RuntimeError.
    """
    # ROZWIĄZANIE-START: for numer in range(1, maks_prob + 1): ...
    uwagi: list[str] = []
    for numer in range(1, maks_prob + 1):
        wersja = autor(uwagi)
        uwagi = recenzent(wersja)
        if not uwagi:
            return wersja, numer
    raise RuntimeError(f"brak akceptacji po {maks_prob} próbach; ostatnie uwagi: {uwagi}")
    # ROZWIĄZANIE-KONIEC


# Ćwiczenie 4
def kto_decyduje(odwracalna: bool, na_zewnatrz: bool, sa_testy: bool) -> str:
    """Kto zatwierdza akcję agenta?

    - nieodwracalna albo widoczna na zewnątrz (e-mail, publikacja) → "człowiek przed",
    - odwracalna i lokalna, ale nie ma testów, które wykryłyby błąd → "człowiek po",
    - w pozostałych przypadkach → "agent".
    """
    # ROZWIĄZANIE-START
    if not odwracalna or na_zewnatrz:
        return "człowiek przed"
    if not sa_testy:
        return "człowiek po"
    return "agent"
    # ROZWIĄZANIE-KONIEC


# Ćwiczenie 5
def podejrzane_zmiany(diff: str) -> list[str]:
    """Szuka w wyniku `git diff` prób „naprawienia” testów zamiast kodu.

    Zwraca listę linii diffa (razem ze znakiem + lub −, w oryginalnej kolejności):
    - usuniętych ("-"), które zawierają "assert", chyba że linia o tej samej treści
      (bez wcięć) jest gdzieś wśród dodanych,
    - dodanych ("+"), które zawierają "skip".
    Nagłówki plików ("--- a/…", "+++ b/…") pomijamy.
    """
    # ROZWIĄZANIE-START: najpierw zbierz treści wszystkich dodanych linii
    linie = [linia for linia in diff.splitlines() if not linia.startswith(("---", "+++"))]
    dodane = {linia[1:].strip() for linia in linie if linia.startswith("+")}
    podejrzane = []
    for linia in linie:
        tresc = linia[1:].strip()
        if linia.startswith("-") and "assert" in tresc and tresc not in dodane:
            podejrzane.append(linia)
        elif linia.startswith("+") and "skip" in tresc:
            podejrzane.append(linia)
    return podejrzane
    # ROZWIĄZANIE-KONIEC


# Ćwiczenie 6
def glosowanie(odpowiedzi: list[str], prog: float = 0.5) -> str | None:
    """Najczęstsza odpowiedź, jeśli dostała WIĘCEJ niż ułamek `prog` wszystkich głosów.

    Zbyt słabe poparcie, remis na pierwszym miejscu albo pusta lista → None
    (wtedy trzeba zapytać człowieka).

    >>> glosowanie(["42", "42", "41"])
    '42'
    """
    # ROZWIĄZANIE-START: Counter(odpowiedzi).most_common()
    ranking = Counter(odpowiedzi).most_common()
    if not ranking:
        return None
    zwyciezca, glosy = ranking[0]
    remis = len(ranking) > 1 and ranking[1][1] == glosy
    if remis or glosy <= prog * len(odpowiedzi):
        return None
    return zwyciezca
    # ROZWIĄZANIE-KONIEC


# Ćwiczenie 7
def fale(zaleznosci: dict[str, list[str]]) -> list[list[str]]:
    """Dzieli zadania na fale: wszystko w jednej fali można robić równolegle.

    zaleznosci[zadanie] = zadania, które muszą skończyć się wcześniej (każde zadanie jest
    kluczem). Zadanie trafia do najwcześniejszej możliwej fali; w fali kolejność
    alfabetyczna. Cykl → ValueError.

    >>> fale({"plan": [], "gra": ["plan"], "grafika": ["plan"], "testy": ["gra"]})
    [['plan'], ['gra', 'grafika'], ['testy']]
    """
    # ROZWIĄZANIE-START
    zrobione: set[str] = set()
    wynik = []
    while len(zrobione) < len(zaleznosci):
        fala = sorted(
            zadanie for zadanie, wymagane in zaleznosci.items()
            if zadanie not in zrobione and all(poprzednie in zrobione for poprzednie in wymagane)
        )
        if not fala:
            raise ValueError("zadania czekają na siebie nawzajem — w zależnościach jest cykl")
        wynik.append(fala)
        zrobione.update(fala)
    return wynik
    # ROZWIĄZANIE-KONIEC


# Ćwiczenie 8
def najkrotszy_czas(czasy: dict[str, float], zaleznosci: dict[str, list[str]]) -> float:
    """Najkrótszy czas całego projektu przy dowolnie wielu agentach (ścieżka krytyczna).

    Zadanie rusza, gdy skończą się wszystkie jego zależności. Zakładamy brak cykli.
    Pusty projekt → 0.

    >>> najkrotszy_czas({"A": 2, "B": 3, "C": 1, "D": 1}, {"A": [], "B": ["A"], "C": ["A"], "D": ["B", "C"]})
    6
    """
    # ROZWIĄZANIE-START: koniec zadania = jego czas + najpóźniejszy koniec zależności
    konce: dict[str, float] = {}

    def koniec(zadanie: str) -> float:
        if zadanie not in konce:
            start = max((koniec(poprzednie) for poprzednie in zaleznosci[zadanie]), default=0)
            konce[zadanie] = start + czasy[zadanie]
        return konce[zadanie]

    return max((koniec(zadanie) for zadanie in czasy), default=0)
    # ROZWIĄZANIE-KONIEC
