# Ćwiczenia — uzupełnij miejsca z `raise NotImplementedError`.
# Sprawdzanie: python kurs.py sprawdz 23   (albo: python kurs.py obserwuj 23)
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
    # Podpowiedź: szansa, że krok nie uda się ani razu, to (1 - p) ** proby
    raise NotImplementedError("Do zrobienia")


# Ćwiczenie 2
def brakujace_sekcje(specyfikacja: str) -> list[str]:
    """Których sekcji z SEKCJE brakuje w specyfikacji (w kolejności z SEKCJE)?

    Sekcja jest obecna, gdy jakaś linia zaczyna się od jej nazwy i dwukropka, a po
    dwukropku coś jest. Wielkość liter i spacje na brzegach nie mają znaczenia.

    >>> brakujace_sekcje("Cel: gra w węża\\nKryteria: ma testy\\nWejście:")
    ['Wejście', 'Wyjście', 'Poza zakresem']
    """
    # Podpowiedź: linia.partition(":")
    raise NotImplementedError("Do zrobienia")


# Ćwiczenie 3
def popraw_az_dobrze(
    autor: Callable[[list[str]], str], recenzent: Callable[[str], list[str]], maks_prob: int = 5
) -> tuple[str, int]:
    """Wzorzec „autor i recenzent”.

    autor(uwagi) zwraca kolejną wersję (na początku uwagi to pusta lista),
    recenzent(wersja) zwraca listę uwag (pusta = zaakceptowane).
    Wynik: (zaakceptowana wersja, numer próby od 1). Po maks_prob nieudanych → RuntimeError.
    """
    # Podpowiedź: for numer in range(1, maks_prob + 1): ...
    raise NotImplementedError("Do zrobienia")


# Ćwiczenie 4
def kto_decyduje(odwracalna: bool, na_zewnatrz: bool, sa_testy: bool) -> str:
    """Kto zatwierdza akcję agenta?

    - nieodwracalna albo widoczna na zewnątrz (e-mail, publikacja) → "człowiek przed",
    - odwracalna i lokalna, ale nie ma testów, które wykryłyby błąd → "człowiek po",
    - w pozostałych przypadkach → "agent".
    """
    raise NotImplementedError("Do zrobienia")


# Ćwiczenie 5
def podejrzane_zmiany(diff: str) -> list[str]:
    """Szuka w wyniku `git diff` prób „naprawienia” testów zamiast kodu.

    Zwraca listę linii diffa (razem ze znakiem + lub −, w oryginalnej kolejności):
    - usuniętych ("-"), które zawierają "assert", chyba że linia o tej samej treści
      (bez wcięć) jest gdzieś wśród dodanych,
    - dodanych ("+"), które zawierają "skip".
    Nagłówki plików ("--- a/…", "+++ b/…") pomijamy.
    """
    # Podpowiedź: najpierw zbierz treści wszystkich dodanych linii
    raise NotImplementedError("Do zrobienia")


# Ćwiczenie 6
def glosowanie(odpowiedzi: list[str], prog: float = 0.5) -> str | None:
    """Najczęstsza odpowiedź, jeśli dostała WIĘCEJ niż ułamek `prog` wszystkich głosów.

    Zbyt słabe poparcie, remis na pierwszym miejscu albo pusta lista → None
    (wtedy trzeba zapytać człowieka).

    >>> glosowanie(["42", "42", "41"])
    '42'
    """
    # Podpowiedź: Counter(odpowiedzi).most_common()
    raise NotImplementedError("Do zrobienia")


# Ćwiczenie 7
def fale(zaleznosci: dict[str, list[str]]) -> list[list[str]]:
    """Dzieli zadania na fale: wszystko w jednej fali można robić równolegle.

    zaleznosci[zadanie] = zadania, które muszą skończyć się wcześniej (każde zadanie jest
    kluczem). Zadanie trafia do najwcześniejszej możliwej fali; w fali kolejność
    alfabetyczna. Cykl → ValueError.

    >>> fale({"plan": [], "gra": ["plan"], "grafika": ["plan"], "testy": ["gra"]})
    [['plan'], ['gra', 'grafika'], ['testy']]
    """
    raise NotImplementedError("Do zrobienia")


# Ćwiczenie 8
def najkrotszy_czas(czasy: dict[str, float], zaleznosci: dict[str, list[str]]) -> float:
    """Najkrótszy czas całego projektu przy dowolnie wielu agentach (ścieżka krytyczna).

    Zadanie rusza, gdy skończą się wszystkie jego zależności. Zakładamy brak cykli.
    Pusty projekt → 0.

    >>> najkrotszy_czas({"A": 2, "B": 3, "C": 1, "D": 1}, {"A": [], "B": ["A"], "C": ["A"], "D": ["B", "C"]})
    6
    """
    # Podpowiedź: koniec zadania = jego czas + najpóźniejszy koniec zależności
    raise NotImplementedError("Do zrobienia")
