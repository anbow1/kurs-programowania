# ROZWIĄZANIA: to plik z rozwiązaniami wzorcowymi. Zajrzyj dopiero po własnej próbie!
"""Lekcja 07 — klasy i wyjątki."""

import math


# Ćwiczenie 1
def statystyki(liczby: list[float]) -> tuple[float, float, float]:
    """Zwraca krotkę (minimum, maksimum, średnia).

    Pusta lista to błąd: zgłoś ValueError z czytelnym komunikatem.

    >>> statystyki([2, 4, 9])
    (2, 9, 5.0)
    """
    # ROZWIĄZANIE-START: min(), max(), sum() / len(); pusta lista → raise ValueError
    if not liczby:
        raise ValueError("statystyki wymagają co najmniej jednej liczby, dostałem pustą listę")
    return min(liczby), max(liczby), sum(liczby) / len(liczby)
    # ROZWIĄZANIE-KONIEC


# Ćwiczenie 2
def wczytaj_liczby(teksty: list[str]) -> list[float]:
    """Zamienia teksty na liczby (float). Teksty, które nie są liczbami, pomija.

    >>> wczytaj_liczby(["3", "kot", "-2.5", ""])
    [3.0, -2.5]
    """
    # ROZWIĄZANIE-START: float("kot") zgłasza ValueError; złap go wewnątrz pętli
    wynik = []
    for tekst in teksty:
        try:
            wynik.append(float(tekst))
        except ValueError:
            pass
    return wynik
    # ROZWIĄZANIE-KONIEC


# Ćwiczenie 3
class Konto:
    """Konto bankowe z saldem w groszach (int — bez błędów zaokrągleń floatów).

    - Konto(wlasciciel) tworzy konto z saldem 0.
    - wplac(kwota_gr): kwota musi być > 0, inaczej ValueError. Zwraca nowe saldo.
    - wyplac(kwota_gr): kwota > 0 i nie większa niż saldo, inaczej ValueError.
      Po błędzie saldo się NIE zmienia. Zwraca nowe saldo.
    - historia: lista operacji, np. [("wplata", 500), ("wyplata", 200)].

    Spróbuj: k = Konto("Ala"); k.wplac(500); k.wyplac(200); k.historia
    """

    def __init__(self, wlasciciel: str) -> None:
        # ROZWIĄZANIE-START: zapisz self.wlasciciel, self.saldo_gr = 0, self.historia = []
        self.wlasciciel = wlasciciel
        self.saldo_gr = 0
        self.historia: list[tuple[str, int]] = []
        # ROZWIĄZANIE-KONIEC

    def wplac(self, kwota_gr: int) -> int:
        # ROZWIĄZANIE-START
        if kwota_gr <= 0:
            raise ValueError(f"kwota wpłaty musi być dodatnia, dostałem {kwota_gr}")
        self.saldo_gr += kwota_gr
        self.historia.append(("wplata", kwota_gr))
        return self.saldo_gr
        # ROZWIĄZANIE-KONIEC

    def wyplac(self, kwota_gr: int) -> int:
        # ROZWIĄZANIE-START: najpierw walidacja, dopiero potem zmiana salda
        if kwota_gr <= 0:
            raise ValueError(f"kwota wypłaty musi być dodatnia, dostałem {kwota_gr}")
        if kwota_gr > self.saldo_gr:
            raise ValueError(f"brak środków: saldo {self.saldo_gr} gr, wypłata {kwota_gr} gr")
        self.saldo_gr -= kwota_gr
        self.historia.append(("wyplata", kwota_gr))
        return self.saldo_gr
        # ROZWIĄZANIE-KONIEC


# Ćwiczenie 4
class Wektor:
    """Wektor na płaszczyźnie: v.x, v.y.

    - v + w to suma wektorów, v * k to wektor pomnożony przez liczbę k (oba dają nowy Wektor).
    - v == w jest prawdą, gdy obie współrzędne są równe.
    - v.dlugosc() to √(x² + y²).

    Spróbuj: Wektor(3, 4) * 2 + Wektor(0, 1)
    """

    def __init__(self, x: float, y: float) -> None:
        self.x = x
        self.y = y

    def __repr__(self) -> str:
        return f"[{self.x}, {self.y}]"

    def __add__(self, inny: "Wektor") -> "Wektor":
        # ROZWIĄZANIE-START: zwróć Wektor(…, …) z sumami współrzędnych
        return Wektor(self.x + inny.x, self.y + inny.y)
        # ROZWIĄZANIE-KONIEC

    def __mul__(self, k: float) -> "Wektor":
        # ROZWIĄZANIE-START
        return Wektor(self.x * k, self.y * k)
        # ROZWIĄZANIE-KONIEC

    def __eq__(self, inny: object) -> bool:
        # ROZWIĄZANIE-START: porównaj self.x z inny.x i self.y z inny.y
        return self.x == inny.x and self.y == inny.y
        # ROZWIĄZANIE-KONIEC

    def dlugosc(self) -> float:
        # ROZWIĄZANIE-START: math.hypot(x, y) albo pierwiastek z sumy kwadratów
        return math.hypot(self.x, self.y)
        # ROZWIĄZANIE-KONIEC


# Ćwiczenie 5
class Ulamek:
    """Ułamek zwykły, zawsze skrócony i z dodatnim mianownikiem.

    - Ulamek(6, 8) ma licznik 3 i mianownik 4; Ulamek(1, -2) ma licznik -1 i mianownik 2.
    - Mianownik 0 → ValueError.
    - a + b oraz a * b dają nowy, skrócony Ulamek.
    - a == b porównuje wartości, a repr(Ulamek(6, 8)) to "3/4".

    Spróbuj: Ulamek(1, 6) + Ulamek(1, 3)
    """

    def __init__(self, licznik: int, mianownik: int = 1) -> None:
        # ROZWIĄZANIE-START: math.gcd(licznik, mianownik) to NWD; przy ujemnym mianowniku zmień oba znaki
        if mianownik == 0:
            raise ValueError("mianownik nie może być zerem")
        dzielnik = math.gcd(licznik, mianownik)
        if mianownik < 0:
            dzielnik = -dzielnik
        self.licznik = licznik // dzielnik
        self.mianownik = mianownik // dzielnik
        # ROZWIĄZANIE-KONIEC

    def __add__(self, inny: "Ulamek") -> "Ulamek":
        # ROZWIĄZANIE-START: wspólny mianownik; skracaniem zajmie się __init__
        return Ulamek(self.licznik * inny.mianownik + inny.licznik * self.mianownik, self.mianownik * inny.mianownik)
        # ROZWIĄZANIE-KONIEC

    def __mul__(self, inny: "Ulamek") -> "Ulamek":
        # ROZWIĄZANIE-START
        return Ulamek(self.licznik * inny.licznik, self.mianownik * inny.mianownik)
        # ROZWIĄZANIE-KONIEC

    def __eq__(self, inny: object) -> bool:
        # ROZWIĄZANIE-START: oba są skrócone, więc wystarczy porównać liczniki i mianowniki
        return self.licznik == inny.licznik and self.mianownik == inny.mianownik
        # ROZWIĄZANIE-KONIEC

    def __repr__(self) -> str:
        # ROZWIĄZANIE-START
        return f"{self.licznik}/{self.mianownik}"
        # ROZWIĄZANIE-KONIEC


# Ćwiczenie 6
class Wielomian:
    """Wielomian o współczynnikach od najwyższej potęgi: Wielomian([2, 3, 5]) to 2x² + 3x + 5.

    Obiekt zachowuje się jak funkcja: w(10) liczy wartość w punkcie 10.

    - w.stopien() to największa potęga (tu: 2).
    - w.pochodna() zwraca nowy Wielomian; pochodną stałej jest Wielomian([0]).

    Spróbuj: w = Wielomian([1, 0, -4]); w(3), w.pochodna().wspolczynniki
    """

    def __init__(self, wspolczynniki: list[float]) -> None:
        self.wspolczynniki = wspolczynniki

    def stopien(self) -> int:
        # ROZWIĄZANIE-START
        return len(self.wspolczynniki) - 1
        # ROZWIĄZANIE-KONIEC

    def __call__(self, x: float) -> float:
        # ROZWIĄZANIE-START: schemat Hornera z lekcji 06
        wynik = 0
        for a in self.wspolczynniki:
            wynik = wynik * x + a
        return wynik
        # ROZWIĄZANIE-KONIEC

    def pochodna(self) -> "Wielomian":
        # ROZWIĄZANIE-START: (a·xⁿ)' = n·a·xⁿ⁻¹; wyraz wolny znika
        n = self.stopien()
        if n == 0:
            return Wielomian([0])
        return Wielomian([a * (n - i) for i, a in enumerate(self.wspolczynniki[:-1])])
        # ROZWIĄZANIE-KONIEC
