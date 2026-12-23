# Ćwiczenia — uzupełnij miejsca z `raise NotImplementedError`.
# Sprawdzanie: python kurs.py sprawdz 04   (albo: python kurs.py obserwuj 04)
"""Lekcja 04 — listy, napisy i słowniki."""


# Ćwiczenie 1
def srednia(liczby):
    """Średnia arytmetyczna niepustej listy liczb.

    >>> srednia([1, 2, 6])
    3.0
    """
    raise NotImplementedError("Do zrobienia")


# Ćwiczenie 2
def ciag_arytmetyczny(a1, r, n):
    """Lista n pierwszych wyrazów ciągu o pierwszym wyrazie a1 i różnicy r.

    >>> ciag_arytmetyczny(5, 3, 4)
    [5, 8, 11, 14]
    """
    raise NotImplementedError("Do zrobienia")


# Ćwiczenie 3
def mediana(liczby):
    """Mediana niepustej listy. Nie zmieniaj kolejności w liście, którą dostajesz.

    >>> mediana([5, 1, 3])
    3
    >>> mediana([4, 1, 3, 2])
    2.5
    """
    # Podpowiedź: sorted(liczby) zwraca nową, uporządkowaną listę
    raise NotImplementedError("Do zrobienia")


# Ćwiczenie 4
def iloczyn_skalarny(u, v):
    """Iloczyn skalarny wektorów zapisanych jako listy: u₀v₀ + u₁v₁ + …

    >>> iloczyn_skalarny([1, 2, 3], [4, 5, 6])
    32
    """
    raise NotImplementedError("Do zrobienia")


# Ćwiczenie 5
def czestosci(rzuty):
    """Słownik: ile razy wystąpił każdy element listy.

    >>> czestosci([6, 1, 6, 3])
    {6: 2, 1: 1, 3: 1}
    """
    # Podpowiedź: licznik.get(klucz, 0) + 1
    raise NotImplementedError("Do zrobienia")


# Ćwiczenie 6
def czy_palindrom(tekst):
    """Czy tekst czytany wspak brzmi tak samo? Pomiń spacje i wielkość liter.

    >>> czy_palindrom("Kobyła ma mały bok")
    True
    """
    raise NotImplementedError("Do zrobienia")


# Ćwiczenie 7
def sito(n):
    """Lista wszystkich liczb pierwszych nie większych od n (sito Eratostenesa).

    >>> sito(20)
    [2, 3, 5, 7, 11, 13, 17, 19]
    """
    # Podpowiedź: lista [True] * (n + 1) i wykreślanie wielokrotności
    raise NotImplementedError("Do zrobienia")


# Ćwiczenie 8
def szyfr_cezara(tekst, klucz):
    """Przesuwa każdą literę a–z o `klucz` miejsc w alfabecie, w kółko (po z jest a).

    Pozostałe znaki (spacje, cyfry, polskie i wielkie litery) zostają bez zmian.
    Klucz może być ujemny: tak odszyfrujesz wiadomość.

    >>> szyfr_cezara("xyz abc", 3)
    'abc def'
    """
    # Podpowiedź: zamień literę na numer 0–25, dodaj klucz, weź resztę z dzielenia przez 26
    raise NotImplementedError("Do zrobienia")


# Ćwiczenie 9
def trojki_pitagorejskie(n):
    """Lista wszystkich trójek (a, b, c), gdzie a² + b² = c² i 1 ≤ a ≤ b ≤ c ≤ n.

    >>> trojki_pitagorejskie(13)
    [(3, 4, 5), (5, 12, 13), (6, 8, 10)]
    """
    raise NotImplementedError("Do zrobienia")
