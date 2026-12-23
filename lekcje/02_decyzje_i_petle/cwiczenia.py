# Ćwiczenia — uzupełnij miejsca z `raise NotImplementedError`.
# Sprawdzanie: python kurs.py sprawdz 02   (albo: python kurs.py obserwuj 02)
"""Lekcja 02 — decyzje i pętle."""


# Ćwiczenie 1
def znak(x):
    """Funkcja signum: 1 dla x dodatniego, -1 dla ujemnego, 0 dla zera.

    >>> znak(-3.5)
    -1
    """
    raise NotImplementedError("Do zrobienia")


# Ćwiczenie 2
def suma_kwadratow(n):
    """Suma 1² + 2² + … + n². Dla n = 0 suma jest pusta, czyli 0.

    >>> suma_kwadratow(3)
    14
    """
    # Podpowiedź: zmienna suma = 0 i pętla for
    raise NotImplementedError("Do zrobienia")


# Ćwiczenie 3
def silnia(n):
    """n! = 1 · 2 · … · n, a 0! = 1. Napisz pętlę, bez math.factorial.

    >>> silnia(5)
    120
    """
    raise NotImplementedError("Do zrobienia")


# Ćwiczenie 4
def liczba_pierwiastkow(a, b, c):
    """Ile rozwiązań rzeczywistych ma ax² + bx + c = 0? Zakładamy, że a ≠ 0.

    >>> liczba_pierwiastkow(1, -3, 2)
    2
    """
    # Podpowiedź: zacznij od delty
    raise NotImplementedError("Do zrobienia")


# Ćwiczenie 5
def kroki_collatza(n):
    """Po ilu krokach liczba n dojdzie do 1? (parzyste: n/2, nieparzyste: 3n + 1)

    >>> kroki_collatza(6)
    8
    """
    raise NotImplementedError("Do zrobienia")


# Ćwiczenie 6
def czy_pierwsza(n):
    """Czy n jest liczbą pierwszą? Zwraca True albo False. 0 i 1 nie są pierwsze.

    >>> czy_pierwsza(97)
    True
    """
    # Podpowiedź: szukaj dzielnika d od 2, dopóki d·d <= n
    raise NotImplementedError("Do zrobienia")


# Ćwiczenie 7
def nwd(a, b):
    """Największy wspólny dzielnik algorytmem Euklidesa:

    dopóki b ≠ 0, zastąp parę (a, b) parą (b, reszta z dzielenia a przez b).

    >>> nwd(48, 36)
    12
    """
    raise NotImplementedError("Do zrobienia")


# Ćwiczenie 8
def pi_leibniza(n):
    """Przybliżenie π sumą n pierwszych wyrazów: 4 · (1 − 1/3 + 1/5 − 1/7 + …).

    >>> pi_leibniza(1)
    4.0
    """
    # Podpowiedź: znak wyrazu to (-1) ** k
    raise NotImplementedError("Do zrobienia")


# Ćwiczenie 9
def pierwiastek(a, eps):
    """√a dla a ≥ 0 metodą bisekcji, bez math.sqrt i bez ** 0.5.

    Trzymaj przedział, w którym na pewno leży √a. Dopóki jest dłuższy niż eps,
    zostawiaj tę połowę, w której jest wynik.

    >>> round(pierwiastek(2, 0.000001), 4)
    1.4142
    """
    # Podpowiedź: zacznij od przedziału od 0 do max(a, 1)
    raise NotImplementedError("Do zrobienia")
