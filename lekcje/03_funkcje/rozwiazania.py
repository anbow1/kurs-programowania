# ROZWIĄZANIA: to plik z rozwiązaniami wzorcowymi. Zajrzyj dopiero po własnej próbie!
"""Lekcja 03 — funkcje."""

import math


# Ćwiczenie 1
def cena_po_rabacie(cena, procent=10):
    """Cena po obniżce o podany procent (domyślnie 10%).

    >>> cena_po_rabacie(200)
    180.0
    >>> cena_po_rabacie(200, 25)
    150.0
    """
    # ROZWIĄZANIE-START
    return cena * (100 - procent) / 100
    # ROZWIĄZANIE-KONIEC


# Ćwiczenie 2
def najwieksza(a, b, c):
    """Największa z trzech liczb. Bez funkcji max.

    >>> najwieksza(3, 9, 4)
    9
    """
    # ROZWIĄZANIE-START
    wynik = a
    if b > wynik:
        wynik = b
    if c > wynik:
        wynik = c
    return wynik
    # ROZWIĄZANIE-KONIEC


# Ćwiczenie 3
def rownanie_kwadratowe(a, b, c):
    """Rozwiązania ax² + bx + c = 0 (a ≠ 0) jako para (mniejsze, większe).

    Podwójny pierwiastek zwróć dwa razy: (x, x). Brak rozwiązań rzeczywistych → None.

    >>> rownanie_kwadratowe(1, -3, 2)
    (1.0, 2.0)
    """
    # ROZWIĄZANIE-START: delta, math.sqrt, a na końcu min i max
    delta = b**2 - 4 * a * c
    if delta < 0:
        return None
    x1 = (-b - math.sqrt(delta)) / (2 * a)
    x2 = (-b + math.sqrt(delta)) / (2 * a)
    return min(x1, x2), max(x1, x2)
    # ROZWIĄZANIE-KONIEC


# Ćwiczenie 4
def fibonacci(n):
    """n-ty wyraz ciągu Fibonacciego: F(0) = 0, F(1) = 1, F(n) = F(n−1) + F(n−2).

    >>> fibonacci(10)
    55
    """
    # ROZWIĄZANIE-START: pętla z a, b = b, a + b jest dużo szybsza niż rekurencja
    a, b = 0, 1
    for _ in range(n):
        a, b = b, a + b
    return a
    # ROZWIĄZANIE-KONIEC


# Ćwiczenie 5
def hanoi(n):
    """Najmniejsza liczba ruchów potrzebna do przeniesienia wieży Hanoi z n krążków.

    >>> hanoi(3)
    7
    """
    # ROZWIĄZANIE-START: pomyśl, jak z rozwiązania dla n - 1 zrobić rozwiązanie dla n
    if n == 0:
        return 0
    return 2 * hanoi(n - 1) + 1
    # ROZWIĄZANIE-KONIEC


# Ćwiczenie 6
def pochodna(f, x, h=0.00001):
    """Przybliżona pochodna funkcji f w punkcie x: (f(x + h) − f(x − h)) / 2h.

    >>> round(pochodna(math.sin, 0), 6)
    1.0
    """
    # ROZWIĄZANIE-START
    return (f(x + h) - f(x - h)) / (2 * h)
    # ROZWIĄZANIE-KONIEC


# Ćwiczenie 7
def zlozenie(f, g):
    """Złożenie f ∘ g: zwraca nową funkcję, która liczbie x przypisuje f(g(x)).

    >>> h = zlozenie(math.sqrt, abs)
    >>> h(-16)
    4.0
    """
    # ROZWIĄZANIE-START: zdefiniuj funkcję w środku i zwróć ją bez nawiasów
    def h(x):
        return f(g(x))

    return h
    # ROZWIĄZANIE-KONIEC


# Ćwiczenie 8
def calka(f, a, b, n=1000):
    """Przybliżone pole pod wykresem f od a do b: suma pól n prostokątów.

    Wysokość prostokąta to wartość f w środku jego podstawy.

    >>> round(calka(lambda x: x ** 2, 0, 3), 3)
    9.0
    """
    # ROZWIĄZANIE-START: h = (b - a) / n, środek k-tego to a + (k + 0.5) * h
    h = (b - a) / n
    suma = 0
    for k in range(n):
        suma += f(a + (k + 0.5) * h)
    return suma * h
    # ROZWIĄZANIE-KONIEC
