# ROZWIĄZANIA: to plik z rozwiązaniami wzorcowymi. Zajrzyj dopiero po własnej próbie!
"""Lekcja 18 — jak uczy się maszyna."""

import math
import random


# Ćwiczenie 1
def sredni_blad(a, b, xs, ys):
    """Średni kwadrat błędu prostej y = a·x + b na punktach (xs[i], ys[i]).

    >>> sredni_blad(2, 1, [1, 2, 3], [3, 4, 8])
    0.6666666666666666
    """
    # ROZWIĄZANIE-START: dla każdej pary: (a * x + b - y) ** 2, potem średnia
    return sum((a * x + b - y) ** 2 for x, y in zip(xs, ys)) / len(xs)
    # ROZWIĄZANIE-KONIEC


# Ćwiczenie 2
def gradient(a, b, xs, ys):
    """Krotka (pochodna średniego błędu po a, pochodna średniego błędu po b).

    po a: średnia z 2·(a·x + b − y)·x        po b: średnia z 2·(a·x + b − y)

    >>> gradient(0, 0, [1, 2, 3], [3, 4, 8])
    (-23.333333333333332, -10.0)
    """
    # ROZWIĄZANIE-START: policz listę błędów a * x + b - y, a potem dwie średnie
    n = len(xs)
    bledy = [a * x + b - y for x, y in zip(xs, ys)]
    po_a = sum(2 * blad * x for blad, x in zip(bledy, xs)) / n
    po_b = sum(2 * blad for blad in bledy) / n
    return po_a, po_b
    # ROZWIĄZANIE-KONIEC


# Ćwiczenie 3
def naucz_prostej(xs, ys, tempo=0.03, kroki=2000):
    """Spadek gradientu: zaczyna od a = b = 0 i robi `kroki` kroków w dół. Zwraca (a, b).

    Spróbuj: naucz_prostej([1, 2, 3, 4, 5, 6], [3, 4, 8, 9, 12, 12])
    """
    # ROZWIĄZANIE-START: w pętli: gradient(...), potem a = a - tempo * po_a i tak samo b
    a = b = 0
    for _ in range(kroki):
        po_a, po_b = gradient(a, b, xs, ys)
        a = a - tempo * po_a
        b = b - tempo * po_b
    return a, b
    # ROZWIĄZANIE-KONIEC


# Ćwiczenie 4
def najblizszy_sasiad(xs, ys, x):
    """Model, który tylko pamięta: zwraca y tego przykładu, którego x leży najbliżej podanego x.

    >>> najblizszy_sasiad([1, 5, 10], [3, 12, 20], 6)
    12
    """
    # ROZWIĄZANIE-START: przejdź po parach i zapamiętaj najmniejszą odległość abs(xi - x) oraz jej y
    najblizej, odpowiedz = math.inf, None
    for xi, yi in zip(xs, ys):
        if abs(xi - x) < najblizej:
            najblizej, odpowiedz = abs(xi - x), yi
    return odpowiedz
    # ROZWIĄZANIE-KONIEC


# Ćwiczenie 5
def podziel(dane, ile_testowych, ziarno):
    """Losowo dzieli listę na dwie: (uczące, testowe). Lista `dane` zostaje bez zmian.

    Tasuj przez random.Random(ziarno), żeby ten sam podział dało się powtórzyć.

    Spróbuj: podziel([1, 2, 3, 4, 5, 6, 7, 8], 2, ziarno=1)
    """
    # ROZWIĄZANIE-START: kopia listy, losowe.shuffle(kopia), a potem dwa wycinki
    kopia = list(dane)
    random.Random(ziarno).shuffle(kopia)
    return kopia[ile_testowych:], kopia[:ile_testowych]
    # ROZWIĄZANIE-KONIEC


# Ćwiczenie 6
def neuron(wagi, b, wejscia):
    """Sztuczny neuron: σ(w₁·x₁ + w₂·x₂ + … + b), gdzie σ(z) = 1 / (1 + e^(−z)).

    >>> neuron([2, -1], 0, [1, 2])
    0.5
    """
    # ROZWIĄZANIE-START: iloczyn skalarny wag i wejść plus b, a potem sigmoida
    z = sum(w * x for w, x in zip(wagi, wejscia)) + b
    return 1 / (1 + math.exp(-z))
    # ROZWIĄZANIE-KONIEC


# Ćwiczenie 7
def naucz_neuron(przyklady, odpowiedzi, tempo=1.0, kroki=2000):
    """Uczy jeden neuron odróżniać przykłady z odpowiedzią 1 od tych z odpowiedzią 0. Zwraca (wagi, b).

    `przyklady` to lista list, np. [[0, 0], [0, 1]], a `odpowiedzi` to lista zer i jedynek.
    Zacznij od samych zer. W każdym kroku policz dla każdego przykładu błąd = neuron(…) − odpowiedź.
    Pochodna po wadze j to średnia z błąd · x[j], a pochodna po b to średnia błędów.

    Spróbuj: naucz_neuron([[0, 0], [0, 1], [1, 0], [1, 1]], [0, 0, 0, 1])
    """
    # ROZWIĄZANIE-START: najpierw policz wszystkie błędy dla starych wag, a dopiero potem zmień wagi i b
    n = len(przyklady)
    wagi = [0.0] * len(przyklady[0])
    b = 0.0
    for _ in range(kroki):
        bledy = [neuron(wagi, b, x) - y for x, y in zip(przyklady, odpowiedzi)]
        wagi = [w - tempo * sum(blad * x[j] for blad, x in zip(bledy, przyklady)) / n for j, w in enumerate(wagi)]
        b = b - tempo * sum(bledy) / n
    return wagi, b
    # ROZWIĄZANIE-KONIEC
