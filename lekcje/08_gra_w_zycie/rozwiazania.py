# ROZWIĄZANIA: to plik z rozwiązaniami wzorcowymi. Zajrzyj dopiero po własnej próbie!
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
    # ROZWIĄZANIE-START: [[0] * kolumny for _ in range(wiersze)]; samo [[0] * k] * w powtórzyłoby tę samą listę
    return [[0] * kolumny for _ in range(wiersze)]
    # ROZWIĄZANIE-KONIEC


# Ćwiczenie 2
def z_rysunku(tekst):
    """Zamienia rysunek na planszę: # to 1, każdy inny znak to 0.

    >>> z_rysunku(".#.\\n##.")
    [[0, 1, 0], [1, 1, 0]]
    """
    # ROZWIĄZANIE-START: tekst.split("\n") daje wiersze; w wierszu idź po znakach
    return [[1 if znak == "#" else 0 for znak in wiersz] for wiersz in tekst.split("\n")]
    # ROZWIĄZANIE-KONIEC


# Ćwiczenie 3
def na_tekst(plansza):
    """Działa odwrotnie niż z_rysunku: 1 to #, 0 to kropka, wiersze łączy znak nowej linii.

    >>> na_tekst([[0, 1, 0], [1, 1, 0]])
    '.#.\\n##.'
    """
    # ROZWIĄZANIE-START: "".join(...) dla każdego wiersza, potem "\n".join(...)
    return "\n".join("".join("#" if pole else "." for pole in wiersz) for wiersz in plansza)
    # ROZWIĄZANIE-KONIEC


# Ćwiczenie 4
def ilu_sasiadow(plansza, w, k):
    """Ilu żywych sąsiadów (z ośmiu) ma pole w wierszu w i kolumnie k.

    Brzegi są sklejone: na prawo od ostatniej kolumny jest pierwsza, pod ostatnim wierszem pierwszy.

    >>> ilu_sasiadow([[1, 1, 0, 0], [0, 1, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]], 1, 1)
    2
    """
    # ROZWIĄZANIE-START: przesunięcia dw i dk z (-1, 0, 1), bez pary (0, 0); indeksy modulo rozmiar planszy
    wiersze, kolumny = len(plansza), len(plansza[0])
    ile = 0
    for dw in (-1, 0, 1):
        for dk in (-1, 0, 1):
            if (dw, dk) != (0, 0):
                ile += plansza[(w + dw) % wiersze][(k + dk) % kolumny]
    return ile
    # ROZWIĄZANIE-KONIEC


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
    # ROZWIĄZANIE-START: przy 3 sąsiadach zawsze 1; przy 2 zostaje to, co było
    if sasiedzi == 3:
        return 1
    if sasiedzi == 2:
        return stan
    return 0
    # ROZWIĄZANIE-KONIEC


# Ćwiczenie 6
def nastepne_pokolenie(plansza):
    """Nowa plansza po jednym kroku gry. Stara plansza zostaje bez zmian.

    Spróbuj: print(na_tekst(nastepne_pokolenie(z_rysunku(MIGACZ))))
    """
    # ROZWIĄZANIE-START: zacznij od pusta_plansza(...) i wypełnij ją, licząc sąsiadów na STAREJ planszy
    wiersze, kolumny = len(plansza), len(plansza[0])
    nowa = pusta_plansza(wiersze, kolumny)
    for w in range(wiersze):
        for k in range(kolumny):
            nowa[w][k] = nowy_stan(plansza[w][k], ilu_sasiadow(plansza, w, k))
    return nowa
    # ROZWIĄZANIE-KONIEC


# Ćwiczenie 7
def symulacja(plansza, ile):
    """Lista plansz: początkowa i `ile` następnych pokoleń (razem ile + 1).

    Spróbuj: import rysuj; rysuj.film(symulacja(z_rysunku(SZYBOWIEC), 40))
    """
    # ROZWIĄZANIE-START: każda następna plansza powstaje z ostatniej na liście
    plansze = [plansza]
    for _ in range(ile):
        plansze.append(nastepne_pokolenie(plansze[-1]))
    return plansze
    # ROZWIĄZANIE-KONIEC


# Ćwiczenie 8
def okres(plansza, limit=500):
    """Co ile pokoleń gra się powtarza, gdy już wpadnie w cykl. None, gdy nie stanie się to w `limit` krokach.

    Kwadrat 2×2 nigdy się nie zmienia, więc ma okres 1. Migacz ma okres 2.

    >>> okres(z_rysunku(MIGACZ))
    2
    """
    # ROZWIĄZANIE-START: słownik: zapis planszy (na_tekst) → numer pokolenia, w którym się pojawiła
    widziane = {}
    for numer in range(limit + 1):
        zapis = na_tekst(plansza)
        if zapis in widziane:
            return numer - widziane[zapis]
        widziane[zapis] = numer
        plansza = nastepne_pokolenie(plansza)
    return None
    # ROZWIĄZANIE-KONIEC


# Koniec ćwiczeń
if __name__ == "__main__":
    # Na komputerze: python cwiczenia.py pokazuje film w terminalu. Ctrl+C kończy.
    for klatka in symulacja(z_rysunku(SZYBOWIEC), 80):
        print("\033[2J\033[H" + na_tekst(klatka), flush=True)
        time.sleep(0.15)
