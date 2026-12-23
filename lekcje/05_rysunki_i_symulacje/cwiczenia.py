# Ćwiczenia — uzupełnij miejsca z `raise NotImplementedError`.
# Sprawdzanie: python kurs.py sprawdz 05   (albo: python kurs.py obserwuj 05)
"""Lekcja 05 — rysunki i symulacje."""

import random

from rysuj import Zolw, punkty, slupki, wykres  # noqa: F401  # przydadzą się do oglądania wyników


# Ćwiczenie 1
def wielokat(zolw, n, bok):
    """Żółw rysuje wielokąt foremny o n bokach długości `bok`, skręcając w lewo.

    Spróbuj: wielokat(Zolw(), 5, 100)
    """
    raise NotImplementedError("Do zrobienia")


# Ćwiczenie 2
def spirala(zolw, n, krok, kat):
    """n odcinków o długościach krok, 2·krok, 3·krok…; po każdym skręt w lewo o `kat` stopni.

    Spróbuj: spirala(Zolw("crimson"), 80, 3, 91)
    """
    raise NotImplementedError("Do zrobienia")


# Ćwiczenie 3
def tabela_funkcji(f, od, do, n):
    """Zwraca dwie listy: n równo rozłożonych x-ów od `od` do `do` (oba końce wchodzą) i wartości f(x).

    >>> tabela_funkcji(abs, -1, 1, 3)
    ([-1.0, 0.0, 1.0], [1.0, 0.0, 1.0])
    Spróbuj: wykres(*tabela_funkcji(math.sin, 0, 10, 200))   — wcześniej: import math
    """
    # Podpowiedź: odstęp między punktami to (do - od) / (n - 1)
    raise NotImplementedError("Do zrobienia")


# Ćwiczenie 4
def rzuty(n, ziarno):
    """Lista n rzutów sześcienną kostką. To samo ziarno → te same rzuty.

    Losuj przez random.Random(ziarno).
    """
    raise NotImplementedError("Do zrobienia")


# Ćwiczenie 5
def monte_carlo_pi(n, ziarno):
    """Przybliżenie π: wylosuj n punktów w kwadracie ⟨0,1)×⟨0,1) i sprawdź,
    jaka część leży w ćwiartce koła x² + y² ≤ 1.
    """
    raise NotImplementedError("Do zrobienia")


# Ćwiczenie 6
def spacer_losowy(n, ziarno):
    """Pozycje na osi liczbowej podczas spaceru: start w 0, potem n kroków, każdy o +1 albo −1.

    Zwraca listę n + 1 pozycji. Spróbuj: p = spacer_losowy(500, 1); wykres(range(501), p)
    """
    raise NotImplementedError("Do zrobienia")


# Ćwiczenie 7
def paradoks_urodzin(k, proby, ziarno):
    """W jakiej części prób wśród k losowych osób są dwie z urodzinami tego samego dnia?

    Rok ma 365 dni, każdy tak samo prawdopodobny. Wynik: ułamek od 0 do 1.
    """
    # Podpowiedź: zbiór (set) usuwa powtórzenia
    raise NotImplementedError("Do zrobienia")


# Ćwiczenie 8
def koch(zolw, dlugosc, stopien):
    """Krzywa Kocha danego stopnia. Stopień 0 to zwykły odcinek. Stopień s to cztery
    krzywe stopnia s − 1 o trzykrotnie mniejszej długości, a między nimi skręty:
    60° w lewo, 120° w prawo, 60° w lewo.

    Spróbuj płatka śniegu: z = Zolw(); a potem trzy razy: koch(z, 300, 3); z.prawo(120)
    """
    # Podpowiedź: przypadek bazowy: stopien == 0
    raise NotImplementedError("Do zrobienia")
