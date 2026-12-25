# ROZWIĄZANIA: to plik z rozwiązaniami wzorcowymi. Zajrzyj dopiero po własnej próbie!
"""Lekcja 19 — miniaturowy model językowy."""

import math
import random


# Ćwiczenie 1
def policz_bigramy(slowa: list[str]) -> dict[str, dict[str, int]]:
    """Ile razy po słowie `a` wystąpiło słowo `b`: wynik[a][b].

    >>> policz_bigramy(["ala", "ma", "kota", "ala", "ma", "psa"])
    {'ala': {'ma': 2}, 'ma': {'kota': 1, 'psa': 1}, 'kota': {'ala': 1}}
    """
    # ROZWIĄZANIE-START: zip(slowa, slowa[1:]) i słownik w słowniku
    licznik: dict[str, dict[str, int]] = {}
    for a, b in zip(slowa, slowa[1:]):
        po_a = licznik.setdefault(a, {})
        po_a[b] = po_a.get(b, 0) + 1
    return licznik
    # ROZWIĄZANIE-KONIEC


# Ćwiczenie 2
def na_prawdopodobienstwa(zliczenia: dict[str, int]) -> dict[str, float]:
    """Zamienia liczby wystąpień na prawdopodobieństwa (sumują się do 1).

    >>> na_prawdopodobienstwa({"kota": 3, "psa": 1})
    {'kota': 0.75, 'psa': 0.25}
    """
    # ROZWIĄZANIE-START
    suma = sum(zliczenia.values())
    return {slowo: ile / suma for slowo, ile in zliczenia.items()}
    # ROZWIĄZANIE-KONIEC


# Ćwiczenie 3
def softmax(punkty: list[float], temperatura: float = 1.0) -> list[float]:
    """pᵢ = e^(zᵢ/T) / Σ e^(zⱼ/T). Ma działać także dla dużych liczb, np. [1000, 999].

    temperatura <= 0 → ValueError.

    >>> softmax([0, 0])
    [0.5, 0.5]
    """
    # ROZWIĄZANIE-START: odejmij największy z punktów, zanim policzysz math.exp
    if temperatura <= 0:
        raise ValueError(f"temperatura musi być dodatnia, dostałem {temperatura}")
    najwiekszy = max(punkty)
    wagi = [math.exp((z - najwiekszy) / temperatura) for z in punkty]
    suma = sum(wagi)
    return [waga / suma for waga in wagi]
    # ROZWIĄZANIE-KONIEC


# Ćwiczenie 4
def wybierz(rozklad: dict[str, float], los: float) -> str:
    """Wybiera słowo z rozkładu na podstawie liczby `los` z przedziału ⟨0, 1).

    Ułóż słowa po kolei na odcinku ⟨0, 1), każde zajmuje tyle, ile wynosi jego
    prawdopodobieństwo. Zwróć to, na które wypadł `los`.

    >>> wybierz({"kota": 0.75, "psa": 0.25}, 0.8)
    'psa'
    """
    # ROZWIĄZANIE-START: dodawaj prawdopodobieństwa, aż suma przekroczy los
    suma = 0.0
    slowo = ""
    for slowo, p in rozklad.items():
        suma += p
        if los < suma:
            return slowo
    return slowo
    # ROZWIĄZANIE-KONIEC


# Ćwiczenie 5
def generuj(model: dict[str, dict[str, float]], start: str, n: int, ziarno: int) -> list[str]:
    """Generuje tekst: zaczyna od słowa `start` i dopisuje do n kolejnych słów.

    model[a] to rozkład prawdopodobieństwa następnego słowa po a. Gdy po bieżącym
    słowie model nic nie zna, kończy wcześniej. Losuj przez random.Random(ziarno).

    >>> generuj({"tik": {"tak": 1.0}, "tak": {"tik": 1.0}}, "tik", 3, 1)
    ['tik', 'tak', 'tik', 'tak']
    """
    # ROZWIĄZANIE-START: użyj funkcji wybierz z ćwiczenia 4
    losowe = random.Random(ziarno)
    wynik = [start]
    for _ in range(n):
        if wynik[-1] not in model:
            break
        wynik.append(wybierz(model[wynik[-1]], losowe.random()))
    return wynik
    # ROZWIĄZANIE-KONIEC


# Ćwiczenie 6
def perpleksja(model: dict[str, dict[str, float]], slowa: list[str]) -> float:
    """Miara zaskoczenia modelu tekstem: exp(−średnia z ln P(b | a)) po kolejnych parach.

    1 oznacza, że model przewidział wszystko. k oznacza: „jakby za każdym razem
    zgadywał spośród k równie dobrych słów”. Para nieznana modelowi → math.inf.
    Mniej niż dwa słowa → ValueError.
    """
    # ROZWIĄZANIE-START
    if len(slowa) < 2:
        raise ValueError("potrzeba co najmniej dwóch słów")
    logarytmy = []
    for a, b in zip(slowa, slowa[1:]):
        p = model.get(a, {}).get(b, 0)
        if p == 0:
            return math.inf
        logarytmy.append(math.log(p))
    return math.exp(-sum(logarytmy) / len(logarytmy))
    # ROZWIĄZANIE-KONIEC


# Ćwiczenie 7
def przytnij_kontekst(instrukcja: str, wiadomosci: list[str], limit: int) -> list[str]:
    """Układa kontekst mieszczący się w `limit` tokenach (tu: 1 token = 1 słowo).

    Zawsze zostaje `instrukcja` (na początku), a potem tyle NAJNOWSZYCH wiadomości,
    ile się zmieści, w oryginalnej kolejności i bez dziur: pierwsza, która się nie
    mieści, kończy dobieranie. Sama instrukcja dłuższa niż limit → ValueError.

    >>> przytnij_kontekst("bądź miły", ["a b c", "d e", "f"], 5)
    ['bądź miły', 'd e', 'f']
    """
    # ROZWIĄZANIE-START: reversed(wiadomosci), a na końcu odwróć wynik
    zostalo = limit - len(instrukcja.split())
    if zostalo < 0:
        raise ValueError(f"instrukcja nie mieści się w limicie {limit} tokenów")
    wybrane: list[str] = []
    for wiadomosc in reversed(wiadomosci):
        koszt = len(wiadomosc.split())
        if koszt > zostalo:
            break
        wybrane.append(wiadomosc)
        zostalo -= koszt
    return [instrukcja, *reversed(wybrane)]
    # ROZWIĄZANIE-KONIEC
