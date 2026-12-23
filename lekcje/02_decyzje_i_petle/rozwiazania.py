# ROZWIĄZANIA: to plik z rozwiązaniami wzorcowymi. Zajrzyj dopiero po własnej próbie!
"""Lekcja 02 — decyzje i pętle."""


# Ćwiczenie 1
def znak(x):
    """Funkcja signum: 1 dla x dodatniego, -1 dla ujemnego, 0 dla zera.

    >>> znak(-3.5)
    -1
    """
    # ROZWIĄZANIE-START
    if x > 0:
        return 1
    elif x < 0:
        return -1
    else:
        return 0
    # ROZWIĄZANIE-KONIEC


# Ćwiczenie 2
def suma_kwadratow(n):
    """Suma 1² + 2² + … + n². Dla n = 0 suma jest pusta, czyli 0.

    >>> suma_kwadratow(3)
    14
    """
    # ROZWIĄZANIE-START: zmienna suma = 0 i pętla for
    suma = 0
    for k in range(1, n + 1):
        suma += k**2
    return suma
    # ROZWIĄZANIE-KONIEC


# Ćwiczenie 3
def silnia(n):
    """n! = 1 · 2 · … · n, a 0! = 1. Napisz pętlę, bez math.factorial.

    >>> silnia(5)
    120
    """
    # ROZWIĄZANIE-START
    wynik = 1
    for k in range(1, n + 1):
        wynik *= k
    return wynik
    # ROZWIĄZANIE-KONIEC


# Ćwiczenie 4
def liczba_pierwiastkow(a, b, c):
    """Ile rozwiązań rzeczywistych ma ax² + bx + c = 0? Zakładamy, że a ≠ 0.

    >>> liczba_pierwiastkow(1, -3, 2)
    2
    """
    # ROZWIĄZANIE-START: zacznij od delty
    delta = b**2 - 4 * a * c
    if delta > 0:
        return 2
    elif delta == 0:
        return 1
    else:
        return 0
    # ROZWIĄZANIE-KONIEC


# Ćwiczenie 5
def kroki_collatza(n):
    """Po ilu krokach liczba n dojdzie do 1? (parzyste: n/2, nieparzyste: 3n + 1)

    >>> kroki_collatza(6)
    8
    """
    # ROZWIĄZANIE-START
    kroki = 0
    while n != 1:
        if n % 2 == 0:
            n = n // 2
        else:
            n = 3 * n + 1
        kroki += 1
    return kroki
    # ROZWIĄZANIE-KONIEC


# Ćwiczenie 6
def czy_pierwsza(n):
    """Czy n jest liczbą pierwszą? Zwraca True albo False. 0 i 1 nie są pierwsze.

    >>> czy_pierwsza(97)
    True
    """
    # ROZWIĄZANIE-START: szukaj dzielnika d od 2, dopóki d·d <= n
    if n < 2:
        return False
    d = 2
    while d * d <= n:
        if n % d == 0:
            return False
        d += 1
    return True
    # ROZWIĄZANIE-KONIEC


# Ćwiczenie 7
def nwd(a, b):
    """Największy wspólny dzielnik algorytmem Euklidesa:

    dopóki b ≠ 0, zastąp parę (a, b) parą (b, reszta z dzielenia a przez b).

    >>> nwd(48, 36)
    12
    """
    # ROZWIĄZANIE-START
    while b != 0:
        reszta = a % b
        a = b
        b = reszta
    return a
    # ROZWIĄZANIE-KONIEC


# Ćwiczenie 8
def pi_leibniza(n):
    """Przybliżenie π sumą n pierwszych wyrazów: 4 · (1 − 1/3 + 1/5 − 1/7 + …).

    >>> pi_leibniza(1)
    4.0
    """
    # ROZWIĄZANIE-START: znak wyrazu to (-1) ** k
    suma = 0
    for k in range(n):
        suma += (-1) ** k / (2 * k + 1)
    return 4 * suma
    # ROZWIĄZANIE-KONIEC


# Ćwiczenie 9
def pierwiastek(a, eps):
    """√a dla a ≥ 0 metodą bisekcji, bez math.sqrt i bez ** 0.5.

    Trzymaj przedział, w którym na pewno leży √a. Dopóki jest dłuższy niż eps,
    zostawiaj tę połowę, w której jest wynik.

    >>> round(pierwiastek(2, 0.000001), 4)
    1.4142
    """
    # ROZWIĄZANIE-START: zacznij od przedziału od 0 do max(a, 1)
    lewy = 0
    prawy = max(a, 1)
    while prawy - lewy > eps:
        srodek = (lewy + prawy) / 2
        if srodek**2 < a:
            lewy = srodek
        else:
            prawy = srodek
    return (lewy + prawy) / 2
    # ROZWIĄZANIE-KONIEC
