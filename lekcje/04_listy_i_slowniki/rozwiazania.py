# ROZWIĄZANIA: to plik z rozwiązaniami wzorcowymi. Zajrzyj dopiero po własnej próbie!
"""Lekcja 04 — listy, napisy i słowniki."""


# Ćwiczenie 1
def srednia(liczby):
    """Średnia arytmetyczna niepustej listy liczb.

    >>> srednia([1, 2, 6])
    3.0
    """
    # ROZWIĄZANIE-START
    return sum(liczby) / len(liczby)
    # ROZWIĄZANIE-KONIEC


# Ćwiczenie 2
def ciag_arytmetyczny(a1, r, n):
    """Lista n pierwszych wyrazów ciągu o pierwszym wyrazie a1 i różnicy r.

    >>> ciag_arytmetyczny(5, 3, 4)
    [5, 8, 11, 14]
    """
    # ROZWIĄZANIE-START
    return [a1 + k * r for k in range(n)]
    # ROZWIĄZANIE-KONIEC


# Ćwiczenie 3
def mediana(liczby):
    """Mediana niepustej listy. Nie zmieniaj kolejności w liście, którą dostajesz.

    >>> mediana([5, 1, 3])
    3
    >>> mediana([4, 1, 3, 2])
    2.5
    """
    # ROZWIĄZANIE-START: sorted(liczby) zwraca nową, uporządkowaną listę
    t = sorted(liczby)
    s = len(t) // 2
    if len(t) % 2 == 1:
        return t[s]
    return (t[s - 1] + t[s]) / 2
    # ROZWIĄZANIE-KONIEC


# Ćwiczenie 4
def iloczyn_skalarny(u, v):
    """Iloczyn skalarny wektorów zapisanych jako listy: u₀v₀ + u₁v₁ + …

    >>> iloczyn_skalarny([1, 2, 3], [4, 5, 6])
    32
    """
    # ROZWIĄZANIE-START
    return sum(a * b for a, b in zip(u, v))
    # ROZWIĄZANIE-KONIEC


# Ćwiczenie 5
def czestosci(rzuty):
    """Słownik: ile razy wystąpił każdy element listy.

    >>> czestosci([6, 1, 6, 3])
    {6: 2, 1: 1, 3: 1}
    """
    # ROZWIĄZANIE-START: licznik.get(klucz, 0) + 1
    licznik = {}
    for rzut in rzuty:
        licznik[rzut] = licznik.get(rzut, 0) + 1
    return licznik
    # ROZWIĄZANIE-KONIEC


# Ćwiczenie 6
def czy_palindrom(tekst):
    """Czy tekst czytany wspak brzmi tak samo? Pomiń spacje i wielkość liter.

    >>> czy_palindrom("Kobyła ma mały bok")
    True
    """
    # ROZWIĄZANIE-START
    t = tekst.lower().replace(" ", "")
    return t == t[::-1]
    # ROZWIĄZANIE-KONIEC


# Ćwiczenie 7
def sito(n):
    """Lista wszystkich liczb pierwszych nie większych od n (sito Eratostenesa).

    >>> sito(20)
    [2, 3, 5, 7, 11, 13, 17, 19]
    """
    # ROZWIĄZANIE-START: lista [True] * (n + 1) i wykreślanie wielokrotności
    czy = [True] * (n + 1)
    for p in range(2, n + 1):
        if czy[p]:
            for wielokrotnosc in range(p * p, n + 1, p):
                czy[wielokrotnosc] = False
    return [p for p in range(2, n + 1) if czy[p]]
    # ROZWIĄZANIE-KONIEC


# Ćwiczenie 8
def szyfr_cezara(tekst, klucz):
    """Przesuwa każdą literę a–z o `klucz` miejsc w alfabecie, w kółko (po z jest a).

    Pozostałe znaki (spacje, cyfry, polskie i wielkie litery) zostają bez zmian.
    Klucz może być ujemny: tak odszyfrujesz wiadomość.

    >>> szyfr_cezara("xyz abc", 3)
    'abc def'
    """
    # ROZWIĄZANIE-START: zamień literę na numer 0–25, dodaj klucz, weź resztę z dzielenia przez 26
    wynik = ""
    for znak in tekst:
        if "a" <= znak <= "z":
            numer = (ord(znak) - ord("a") + klucz) % 26
            wynik += chr(numer + ord("a"))
        else:
            wynik += znak
    return wynik
    # ROZWIĄZANIE-KONIEC


# Ćwiczenie 9
def trojki_pitagorejskie(n):
    """Lista wszystkich trójek (a, b, c), gdzie a² + b² = c² i 1 ≤ a ≤ b ≤ c ≤ n.

    >>> trojki_pitagorejskie(13)
    [(3, 4, 5), (5, 12, 13), (6, 8, 10)]
    """
    # ROZWIĄZANIE-START
    return [
        (a, b, c)
        for a in range(1, n + 1)
        for b in range(a, n + 1)
        for c in range(b, n + 1)
        if a * a + b * b == c * c
    ]
    # ROZWIĄZANIE-KONIEC
