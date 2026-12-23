# Ćwiczenia — uzupełnij miejsca z `raise NotImplementedError`.
# Sprawdzanie: python kurs.py sprawdz 01   (albo: python kurs.py obserwuj 01)
"""Lekcja 01 — Python jako kalkulator."""

import math


# Ćwiczenie 1
def pole_kola(r):
    """Pole koła o promieniu r, czyli π·r². Użyj math.pi.

    >>> pole_kola(1)
    3.141592653589793
    """
    raise NotImplementedError("Do zrobienia")


# Ćwiczenie 2
def przeciwprostokatna(a, b):
    """Długość przeciwprostokątnej w trójkącie prostokątnym o przyprostokątnych a i b.

    >>> przeciwprostokatna(3, 4)
    5.0
    """
    raise NotImplementedError("Do zrobienia")


# Ćwiczenie 3
def ostatnia_cyfra(n):
    """Ostatnia cyfra (jedności) liczby naturalnej n.

    >>> ostatnia_cyfra(2026)
    6
    """
    raise NotImplementedError("Do zrobienia")


# Ćwiczenie 4
def srednia_predkosc(a, b):
    """Średnia prędkość na trasie: tam z prędkością a, z powrotem tą samą drogą z prędkością b.

    To średnia harmoniczna 2ab / (a + b), a nie zwykła średnia: wolniejszą
    połową drogi jedzie się dłużej.

    >>> srednia_predkosc(60, 40)
    48.0
    """
    raise NotImplementedError("Do zrobienia")


# Ćwiczenie 5
def odleglosc(x1, y1, x2, y2):
    """Odległość punktów (x1, y1) i (x2, y2) na płaszczyźnie.

    >>> odleglosc(1, 1, 4, 5)
    5.0
    """
    raise NotImplementedError("Do zrobienia")


# Ćwiczenie 6
def na_godziny(minuty):
    """Zamienia liczbę minut na tekst w postaci "2 h 5 min".

    >>> na_godziny(125)
    '2 h 5 min'
    >>> na_godziny(45)
    '0 h 45 min'
    """
    # Podpowiedź: // daje pełne godziny, % resztę
    raise NotImplementedError("Do zrobienia")


# Ćwiczenie 7
def pole_trojkata(a, b, c):
    """Pole trójkąta o bokach a, b, c ze wzoru Herona:

    √(p(p − a)(p − b)(p − c)), gdzie p to połowa obwodu.

    >>> pole_trojkata(3, 4, 5)
    6.0
    """
    # Podpowiedź: zacznij od zmiennej pomocniczej p
    raise NotImplementedError("Do zrobienia")


# Ćwiczenie 8
def suma_cyfr(n):
    """Suma cyfr liczby trzycyfrowej n.

    >>> suma_cyfr(472)
    13
    """
    # Podpowiedź: jedności, dziesiątki i setki osobno
    raise NotImplementedError("Do zrobienia")
