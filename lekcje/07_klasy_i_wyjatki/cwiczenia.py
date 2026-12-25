# Ćwiczenia — uzupełnij miejsca z `raise NotImplementedError`.
# Sprawdzanie: python kurs.py sprawdz 07   (albo: python kurs.py obserwuj 07)
"""Lekcja 07 — klasy i wyjątki."""

import math


# Ćwiczenie 1
def statystyki(liczby: list[float]) -> tuple[float, float, float]:
    """Zwraca krotkę (minimum, maksimum, średnia).

    Pusta lista to błąd: zgłoś ValueError z czytelnym komunikatem.

    >>> statystyki([2, 4, 9])
    (2, 9, 5.0)
    """
    # Podpowiedź: min(), max(), sum() / len(); pusta lista → raise ValueError
    raise NotImplementedError("Do zrobienia")


# Ćwiczenie 2
def wczytaj_liczby(teksty: list[str]) -> list[float]:
    """Zamienia teksty na liczby (float). Teksty, które nie są liczbami, pomija.

    >>> wczytaj_liczby(["3", "kot", "-2.5", ""])
    [3.0, -2.5]
    """
    # Podpowiedź: float("kot") zgłasza ValueError; złap go wewnątrz pętli
    raise NotImplementedError("Do zrobienia")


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
        # Podpowiedź: zapisz self.wlasciciel, self.saldo_gr = 0, self.historia = []
        raise NotImplementedError("Do zrobienia")

    def wplac(self, kwota_gr: int) -> int:
        raise NotImplementedError("Do zrobienia")

    def wyplac(self, kwota_gr: int) -> int:
        # Podpowiedź: najpierw walidacja, dopiero potem zmiana salda
        raise NotImplementedError("Do zrobienia")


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
        # Podpowiedź: zwróć Wektor(…, …) z sumami współrzędnych
        raise NotImplementedError("Do zrobienia")

    def __mul__(self, k: float) -> "Wektor":
        raise NotImplementedError("Do zrobienia")

    def __eq__(self, inny: object) -> bool:
        # Podpowiedź: porównaj self.x z inny.x i self.y z inny.y
        raise NotImplementedError("Do zrobienia")

    def dlugosc(self) -> float:
        # Podpowiedź: math.hypot(x, y) albo pierwiastek z sumy kwadratów
        raise NotImplementedError("Do zrobienia")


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
        # Podpowiedź: math.gcd(licznik, mianownik) to NWD; przy ujemnym mianowniku zmień oba znaki
        raise NotImplementedError("Do zrobienia")

    def __add__(self, inny: "Ulamek") -> "Ulamek":
        # Podpowiedź: wspólny mianownik; skracaniem zajmie się __init__
        raise NotImplementedError("Do zrobienia")

    def __mul__(self, inny: "Ulamek") -> "Ulamek":
        raise NotImplementedError("Do zrobienia")

    def __eq__(self, inny: object) -> bool:
        # Podpowiedź: oba są skrócone, więc wystarczy porównać liczniki i mianowniki
        raise NotImplementedError("Do zrobienia")

    def __repr__(self) -> str:
        raise NotImplementedError("Do zrobienia")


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
        raise NotImplementedError("Do zrobienia")

    def __call__(self, x: float) -> float:
        # Podpowiedź: schemat Hornera z lekcji 06
        raise NotImplementedError("Do zrobienia")

    def pochodna(self) -> "Wielomian":
        # Podpowiedź: (a·xⁿ)' = n·a·xⁿ⁻¹; wyraz wolny znika
        raise NotImplementedError("Do zrobienia")
