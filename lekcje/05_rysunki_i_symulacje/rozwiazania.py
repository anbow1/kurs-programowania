# ROZWIĄZANIA: to plik z rozwiązaniami wzorcowymi. Zajrzyj dopiero po własnej próbie!
"""Lekcja 05 — rysunki i symulacje."""

import random

from rysuj import Zolw, punkty, slupki, wykres  # noqa: F401  # przydadzą się do oglądania wyników


# Ćwiczenie 1
def wielokat(zolw, n, bok):
    """Żółw rysuje wielokąt foremny o n bokach długości `bok`, skręcając w lewo.

    Spróbuj: wielokat(Zolw(), 5, 100)
    """
    # ROZWIĄZANIE-START
    for _ in range(n):
        zolw.naprzod(bok)
        zolw.lewo(360 / n)
    # ROZWIĄZANIE-KONIEC


# Ćwiczenie 2
def spirala(zolw, n, krok, kat):
    """n odcinków o długościach krok, 2·krok, 3·krok…; po każdym skręt w lewo o `kat` stopni.

    Spróbuj: spirala(Zolw("crimson"), 80, 3, 91)
    """
    # ROZWIĄZANIE-START
    for k in range(1, n + 1):
        zolw.naprzod(krok * k)
        zolw.lewo(kat)
    # ROZWIĄZANIE-KONIEC


# Ćwiczenie 3
def tabela_funkcji(f, od, do, n):
    """Zwraca dwie listy: n równo rozłożonych x-ów od `od` do `do` (oba końce wchodzą) i wartości f(x).

    >>> tabela_funkcji(abs, -1, 1, 3)
    ([-1.0, 0.0, 1.0], [1.0, 0.0, 1.0])
    Spróbuj: wykres(*tabela_funkcji(math.sin, 0, 10, 200))   — wcześniej: import math
    """
    # ROZWIĄZANIE-START: odstęp między punktami to (do - od) / (n - 1)
    odstep = (do - od) / (n - 1)
    xs = [od + k * odstep for k in range(n)]
    ys = [f(x) for x in xs]
    return xs, ys
    # ROZWIĄZANIE-KONIEC


# Ćwiczenie 4
def rzuty(n, ziarno):
    """Lista n rzutów sześcienną kostką. To samo ziarno → te same rzuty.

    Losuj przez random.Random(ziarno).
    """
    # ROZWIĄZANIE-START
    losowe = random.Random(ziarno)
    return [losowe.randint(1, 6) for _ in range(n)]
    # ROZWIĄZANIE-KONIEC


# Ćwiczenie 5
def monte_carlo_pi(n, ziarno):
    """Przybliżenie π: wylosuj n punktów w kwadracie ⟨0,1)×⟨0,1) i sprawdź,
    jaka część leży w ćwiartce koła x² + y² ≤ 1.
    """
    # ROZWIĄZANIE-START
    losowe = random.Random(ziarno)
    w_kole = 0
    for _ in range(n):
        x, y = losowe.random(), losowe.random()
        if x * x + y * y <= 1:
            w_kole += 1
    return 4 * w_kole / n
    # ROZWIĄZANIE-KONIEC


# Ćwiczenie 6
def spacer_losowy(n, ziarno):
    """Pozycje na osi liczbowej podczas spaceru: start w 0, potem n kroków, każdy o +1 albo −1.

    Zwraca listę n + 1 pozycji. Spróbuj: p = spacer_losowy(500, 1); wykres(range(501), p)
    """
    # ROZWIĄZANIE-START
    losowe = random.Random(ziarno)
    pozycje = [0]
    for _ in range(n):
        pozycje.append(pozycje[-1] + losowe.choice([-1, 1]))
    return pozycje
    # ROZWIĄZANIE-KONIEC


# Ćwiczenie 7
def paradoks_urodzin(k, proby, ziarno):
    """W jakiej części prób wśród k losowych osób są dwie z urodzinami tego samego dnia?

    Rok ma 365 dni, każdy tak samo prawdopodobny. Wynik: ułamek od 0 do 1.
    """
    # ROZWIĄZANIE-START: zbiór (set) usuwa powtórzenia
    losowe = random.Random(ziarno)
    trafienia = 0
    for _ in range(proby):
        dni = [losowe.randint(1, 365) for _ in range(k)]
        if len(set(dni)) < k:
            trafienia += 1
    return trafienia / proby
    # ROZWIĄZANIE-KONIEC


# Ćwiczenie 8
def koch(zolw, dlugosc, stopien):
    """Krzywa Kocha danego stopnia. Stopień 0 to zwykły odcinek. Stopień s to cztery
    krzywe stopnia s − 1 o trzykrotnie mniejszej długości, a między nimi skręty:
    60° w lewo, 120° w prawo, 60° w lewo.

    Spróbuj płatka śniegu: z = Zolw(); a potem trzy razy: koch(z, 300, 3); z.prawo(120)
    """
    # ROZWIĄZANIE-START: przypadek bazowy: stopien == 0
    if stopien == 0:
        zolw.naprzod(dlugosc)
        return
    koch(zolw, dlugosc / 3, stopien - 1)
    zolw.lewo(60)
    koch(zolw, dlugosc / 3, stopien - 1)
    zolw.prawo(120)
    koch(zolw, dlugosc / 3, stopien - 1)
    zolw.lewo(60)
    koch(zolw, dlugosc / 3, stopien - 1)
    # ROZWIĄZANIE-KONIEC
