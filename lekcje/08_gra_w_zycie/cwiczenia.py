# Ćwiczenia — uzupełnij miejsca z `raise NotImplementedError`.
# Sprawdzanie: python kurs.py sprawdz 08   (albo: python kurs.py obserwuj 08)
"""Lekcja 08 — projekt: gra w życie."""

import time

# Gotowe wzory do zabawy. Kropka to pole martwe, # to żywe.
MIGACZ = """
.....
..#..
..#..
..#..
.....
""".strip()

SZYBOWIEC = """
.#........
..#.......
###.......
..........
..........
..........
..........
..........
..........
..........
""".strip()


# Ćwiczenie 1
def pusta_plansza(wiersze, kolumny):
    """Plansza z samych zer: lista wierszy, a każdy wiersz to osobna lista.

    >>> pusta_plansza(2, 3)
    [[0, 0, 0], [0, 0, 0]]
    """
    # Podpowiedź: [[0] * kolumny for _ in range(wiersze)]; samo [[0] * k] * w powtórzyłoby tę samą listę
    raise NotImplementedError("Do zrobienia")


# Ćwiczenie 2
def z_rysunku(tekst):
    """Zamienia rysunek na planszę: # to 1, każdy inny znak to 0.

    >>> z_rysunku(".#.\\n##.")
    [[0, 1, 0], [1, 1, 0]]
    """
    # Podpowiedź: tekst.split("\n") daje wiersze; w wierszu idź po znakach
    raise NotImplementedError("Do zrobienia")


# Ćwiczenie 3
def na_tekst(plansza):
    """Działa odwrotnie niż z_rysunku: 1 to #, 0 to kropka, wiersze łączy znak nowej linii.

    >>> na_tekst([[0, 1, 0], [1, 1, 0]])
    '.#.\\n##.'
    """
    # Podpowiedź: "".join(...) dla każdego wiersza, potem "\n".join(...)
    raise NotImplementedError("Do zrobienia")


# Ćwiczenie 4
def ilu_sasiadow(plansza, w, k):
    """Ilu żywych sąsiadów (z ośmiu) ma pole w wierszu w i kolumnie k.

    Brzegi są sklejone: na prawo od ostatniej kolumny jest pierwsza, pod ostatnim wierszem pierwszy.

    >>> ilu_sasiadow([[1, 1, 0, 0], [0, 1, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]], 1, 1)
    2
    """
    # Podpowiedź: przesunięcia dw i dk z (-1, 0, 1), bez pary (0, 0); indeksy modulo rozmiar planszy
    raise NotImplementedError("Do zrobienia")


# Ćwiczenie 5
def nowy_stan(stan, sasiedzi):
    """Zasada gry: jaki będzie stan pola (0 albo 1) w następnym pokoleniu.

    - Żywe pole przeżywa, gdy ma 2 albo 3 żywych sąsiadów.
    - Martwe pole ożywa, gdy ma dokładnie 3 żywych sąsiadów.
    - W pozostałych przypadkach pole jest martwe.

    >>> nowy_stan(1, 2)
    1
    >>> nowy_stan(0, 2)
    0
    """
    # Podpowiedź: przy 3 sąsiadach zawsze 1; przy 2 zostaje to, co było
    raise NotImplementedError("Do zrobienia")


# Ćwiczenie 6
def nastepne_pokolenie(plansza):
    """Nowa plansza po jednym kroku gry. Stara plansza zostaje bez zmian.

    Spróbuj: print(na_tekst(nastepne_pokolenie(z_rysunku(MIGACZ))))
    """
    # Podpowiedź: zacznij od pusta_plansza(...) i wypełnij ją, licząc sąsiadów na STAREJ planszy
    raise NotImplementedError("Do zrobienia")


# Ćwiczenie 7
def symulacja(plansza, ile):
    """Lista plansz: początkowa i `ile` następnych pokoleń (razem ile + 1).

    Spróbuj: import rysuj; rysuj.film(symulacja(z_rysunku(SZYBOWIEC), 40))
    """
    # Podpowiedź: każda następna plansza powstaje z ostatniej na liście
    raise NotImplementedError("Do zrobienia")


# Ćwiczenie 8
def okres(plansza, limit=500):
    """Co ile pokoleń gra się powtarza, gdy już wpadnie w cykl. None, gdy nie stanie się to w `limit` krokach.

    Kwadrat 2×2 nigdy się nie zmienia, więc ma okres 1. Migacz ma okres 2.

    >>> okres(z_rysunku(MIGACZ))
    2
    """
    # Podpowiedź: słownik: zapis planszy (na_tekst) → numer pokolenia, w którym się pojawiła
    raise NotImplementedError("Do zrobienia")


# Koniec ćwiczeń
if __name__ == "__main__":
    # Na komputerze: python cwiczenia.py pokazuje film w terminalu. Ctrl+C kończy.
    for klatka in symulacja(z_rysunku(SZYBOWIEC), 80):
        print("\033[2J\033[H" + na_tekst(klatka), flush=True)
        time.sleep(0.15)
