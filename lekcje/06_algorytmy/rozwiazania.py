# ROZWIĄZANIA: to plik z rozwiązaniami wzorcowymi. Zajrzyj dopiero po własnej próbie!
"""Lekcja 06 — algorytmy i szybkość."""


# Ćwiczenie 1
def czy_posortowana(liczby):
    """True, gdy liczby idą niemalejąco. Pusta i jednoelementowa lista też jest posortowana.

    >>> czy_posortowana([1, 3, 3, 8])
    True
    >>> czy_posortowana([1, 5, 2])
    False
    """
    # ROZWIĄZANIE-START: porównuj sąsiadów: zip(liczby, liczby[1:])
    for poprzednia, nastepna in zip(liczby, liczby[1:]):
        if poprzednia > nastepna:
            return False
    return True
    # ROZWIĄZANIE-KONIEC


# Ćwiczenie 2
def szukaj(t, x):
    """Wyszukiwanie binarne: indeks elementu x w posortowanym ciągu t albo None, gdy go nie ma.

    Nie używaj `in` ani `.index`: testy liczą, ile razy zaglądasz do t.

    >>> szukaj([2, 3, 5, 7, 11, 13], 11)
    4
    """
    # ROZWIĄZANIE-START: trzymaj końce przedziału: lewy = 0, prawy = len(t) - 1
    lewy, prawy = 0, len(t) - 1
    while lewy <= prawy:
        srodek = (lewy + prawy) // 2
        wartosc = t[srodek]
        if wartosc == x:
            return srodek
        if wartosc < x:
            lewy = srodek + 1
        else:
            prawy = srodek - 1
    return None
    # ROZWIĄZANIE-KONIEC


# Ćwiczenie 3
def dwojkowo(n):
    """Zapis liczby całkowitej n ≥ 0 w systemie dwójkowym, jako tekst. Bez funkcji bin().

    >>> dwojkowo(11)
    '1011'
    """
    # ROZWIĄZANIE-START: n % 2 to ostatnia cyfra, n // 2 to liczba bez niej
    if n == 0:
        return "0"
    cyfry = ""
    while n > 0:
        cyfry = str(n % 2) + cyfry
        n = n // 2
    return cyfry
    # ROZWIĄZANIE-KONIEC


# Ćwiczenie 4
def horner(wspolczynniki, x):
    """Wartość wielomianu w punkcie x. Współczynniki od najwyższej potęgi: [2, 3, 5] to 2x² + 3x + 5.

    Obejdź się bez potęgowania: 2x² + 3x + 5 = (2·x + 3)·x + 5.

    >>> horner([2, 3, 5], 10)
    235
    """
    # ROZWIĄZANIE-START: zacznij od wyniku 0; dla każdego współczynnika: wynik * x + a
    wynik = 0
    for a in wspolczynniki:
        wynik = wynik * x + a
    return wynik
    # ROZWIĄZANIE-KONIEC


# Ćwiczenie 5
def sortuj_w_miejscu(t):
    """Sortuje listę t przez wybieranie, zamieniając elementy miejscami. Niczego nie zwraca: zmienia się samo t.

    Bez sorted(), sort() i bez budowania drugiej listy.

    Spróbuj: t = [5, 2, 8, 2]; sortuj_w_miejscu(t); t
    """
    # ROZWIĄZANIE-START: dla każdego miejsca i znajdź indeks najmniejszego elementu od i do końca, a potem zamień
    for i in range(len(t)):
        najmniejszy = i
        for j in range(i + 1, len(t)):
            if t[j] < t[najmniejszy]:
                najmniejszy = j
        t[i], t[najmniejszy] = t[najmniejszy], t[i]
    # ROZWIĄZANIE-KONIEC


# Ćwiczenie 6
def scal(a, b):
    """Łączy dwie posortowane listy w jedną posortowaną. Bez sorted(): wystarczy porównywać początki.

    >>> scal([1, 4, 9], [2, 3, 10])
    [1, 2, 3, 4, 9, 10]
    """
    # ROZWIĄZANIE-START: dwa indeksy, i oraz j; dokładaj mniejszy z a[i], b[j]
    wynik = []
    i = j = 0
    while i < len(a) and j < len(b):
        if a[i] <= b[j]:
            wynik.append(a[i])
            i += 1
        else:
            wynik.append(b[j])
            j += 1
    return wynik + a[i:] + b[j:]
    # ROZWIĄZANIE-KONIEC


# Ćwiczenie 7
def sortuj_przez_scalanie(liczby):
    """Nowa lista, posortowana metodą „podziel, posortuj połówki, scal”. Skorzystaj z funkcji scal.

    >>> sortuj_przez_scalanie([5, 2, 8, 1, 9])
    [1, 2, 5, 8, 9]
    """
    # ROZWIĄZANIE-START: przypadek bazowy: lista krótsza niż 2 elementy jest już posortowana
    if len(liczby) < 2:
        return list(liczby)
    srodek = len(liczby) // 2
    return scal(sortuj_przez_scalanie(liczby[:srodek]), sortuj_przez_scalanie(liczby[srodek:]))
    # ROZWIĄZANIE-KONIEC


# Ćwiczenie 8
def najmniej_monet(kwota, nominaly):
    """Najmniejsza liczba monet, którymi da się wypłacić kwotę. None, gdy się nie da.

    Każdego nominału masz dowolnie dużo. Uwaga: branie zawsze największej monety bywa błędem.
    Dla nominałów 1, 3, 4 i kwoty 6 dałoby 4 + 1 + 1, a wystarczą dwie: 3 + 3.

    >>> najmniej_monet(6, [1, 3, 4])
    2
    """
    # ROZWIĄZANIE-START: licz po kolei ile[0], ile[1], …, ile[kwota]; ostatnia moneta to jeden z nominałów
    ile = [0] + [None] * kwota
    for k in range(1, kwota + 1):
        mozliwe = [ile[k - m] + 1 for m in nominaly if m <= k and ile[k - m] is not None]
        if mozliwe:
            ile[k] = min(mozliwe)
    return ile[kwota]
    # ROZWIĄZANIE-KONIEC
