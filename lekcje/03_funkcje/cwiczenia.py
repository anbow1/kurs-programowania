# Ćwiczenia — uzupełnij miejsca z `raise NotImplementedError`.
# Sprawdzanie: python kurs.py sprawdz 03   (albo: python kurs.py obserwuj 03)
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
    raise NotImplementedError("Do zrobienia")


# Ćwiczenie 2
def najwieksza(a, b, c):
    """Największa z trzech liczb. Bez funkcji max.

    >>> najwieksza(3, 9, 4)
    9
    """
    raise NotImplementedError("Do zrobienia")


# Ćwiczenie 3
def rownanie_kwadratowe(a, b, c):
    """Rozwiązania ax² + bx + c = 0 (a ≠ 0) jako para (mniejsze, większe).

    Podwójny pierwiastek zwróć dwa razy: (x, x). Brak rozwiązań rzeczywistych → None.

    >>> rownanie_kwadratowe(1, -3, 2)
    (1.0, 2.0)
    """
    # Podpowiedź: delta, math.sqrt, a na końcu min i max
    raise NotImplementedError("Do zrobienia")


# Ćwiczenie 4
def fibonacci(n):
    """n-ty wyraz ciągu Fibonacciego: F(0) = 0, F(1) = 1, F(n) = F(n−1) + F(n−2).

    >>> fibonacci(10)
    55
    """
    # Podpowiedź: pętla z a, b = b, a + b jest dużo szybsza niż rekurencja
    raise NotImplementedError("Do zrobienia")


# Ćwiczenie 5
def hanoi(n):
    """Najmniejsza liczba ruchów potrzebna do przeniesienia wieży Hanoi z n krążków.

    >>> hanoi(3)
    7
    """
    # Podpowiedź: pomyśl, jak z rozwiązania dla n - 1 zrobić rozwiązanie dla n
    raise NotImplementedError("Do zrobienia")


# Ćwiczenie 6
def pochodna(f, x, h=0.00001):
    """Przybliżona pochodna funkcji f w punkcie x: (f(x + h) − f(x − h)) / 2h.

    >>> round(pochodna(math.sin, 0), 6)
    1.0
    """
    raise NotImplementedError("Do zrobienia")


# Ćwiczenie 7
def zlozenie(f, g):
    """Złożenie f ∘ g: zwraca nową funkcję, która liczbie x przypisuje f(g(x)).

    >>> h = zlozenie(math.sqrt, abs)
    >>> h(-16)
    4.0
    """
    # Podpowiedź: zdefiniuj funkcję w środku i zwróć ją bez nawiasów
    raise NotImplementedError("Do zrobienia")


# Ćwiczenie 8
def calka(f, a, b, n=1000):
    """Przybliżone pole pod wykresem f od a do b: suma pól n prostokątów.

    Wysokość prostokąta to wartość f w środku jego podstawy.

    >>> round(calka(lambda x: x ** 2, 0, 3), 3)
    9.0
    """
    # Podpowiedź: h = (b - a) / n, środek k-tego to a + (k + 0.5) * h
    raise NotImplementedError("Do zrobienia")
