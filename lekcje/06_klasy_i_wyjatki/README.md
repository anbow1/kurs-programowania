# Lekcja 06 — Klasy, wyjątki i powtórka

Cel: zbierasz w całość wszystko z lekcji 01–05, zgłaszasz i obsługujesz błędy
oraz budujesz własny typ danych, czyli klasę.

## Teoria

Pierwsza połowa to **ściąga** z poprzednich lekcji: przejrzyj ją, uruchom przykłady i wróć,
gdy czegoś zapomnisz. Nowe rzeczy zaczynają się od nagłówka „Wyjątki”.

### Wartości i typy

```python uruchom
wiek = 30                 # int — liczba całkowita
cena = 19.99              # float — zmiennoprzecinkowa (uwaga: 0.1 + 0.2 != 0.3)
imie = "Ala"              # str — tekst, niezmienny
aktywny = True            # bool — True / False
nic = None                # "brak wartości"

type(wiek)                # <class 'int'>
int("42"), str(42), float("2.5")   # konwersje
```

### f-stringi

```python uruchom
imie, punkty = "Ola", 7
print(f"{imie} ma {punkty} pkt, średnio {punkty / 3:.2f}")   # Ola ma 7 pkt, średnio 2.33
```

### Kolekcje

| Typ | Przykład | Zmienny? | Do czego |
|---|---|---|---|
| `list` | `[1, 2, 3]` | tak | uporządkowana sekwencja |
| `tuple` | `(1, 2)` | nie | stała para/krotka, np. współrzędne |
| `dict` | `{"pl": "Polska"}` | tak | klucz → wartość |
| `set` | `{1, 2, 3}` | tak | unikalne elementy, szybkie `in` |

```python uruchom
liczby = [3, 1, 2]
liczby.append(5)          # [3, 1, 2, 5]
liczby[0]                 # 3 — indeksy od zera
liczby[-1]                # 5 — od końca
liczby[1:3]               # [1, 2] — wycinek (koniec nie wchodzi)
sorted(liczby)            # nowa, posortowana lista

stolice = {"PL": "Warszawa"}
stolice["DE"] = "Berlin"
stolice.get("FR", "?")    # "?" — bez KeyError
for kod, miasto in stolice.items():
    print(kod, miasto)
```

### Warunki i pętle

```python uruchom
if punkty >= 5:
    ocena = "zal"
elif punkty > 0:
    ocena = "prawie"
else:
    ocena = "brak"

for i in range(1, 4):     # 1, 2, 3
    print(i)

while punkty > 0:
    punkty -= 1
```

### Wyrażenia listowe (comprehensions)

```python uruchom
kwadraty = [x * x for x in range(5)]                 # [0, 1, 4, 9, 16]
parzyste = [x for x in liczby if x % 2 == 0]
dlugosci = {slowo: len(slowo) for slowo in ["ab", "abc"]}
```

### Funkcje

```python uruchom
def pole_prostokata(szerokosc: float, wysokosc: float = 1.0) -> float:
    """Docstring: co robi funkcja. Podpowiedzi typów (: float, -> float) pomagają edytorowi."""
    if szerokosc < 0 or wysokosc < 0:
        raise ValueError(f"wymiary muszą być nieujemne, dostałem {szerokosc}x{wysokosc}")
    return szerokosc * wysokosc
```

### Wyjątki

Co ma zrobić funkcja, która dostała bezsensowne dane, np. ujemny bok? Najgorzej: policzyć
bzdurę i nic nie powiedzieć. Lepiej **zgłosić wyjątek** poleceniem `raise`. Program zatrzyma
się od razu, w miejscu, gdzie powstał problem.

Kto wywołuje funkcję, może wyjątek **złapać** i zareagować:

```python uruchom
try:
    pole_prostokata(-1, 2)
except ValueError as blad:
    print("Nie da się:", blad)
```

### Klasy

Punkt na płaszczyźnie to dwie liczby, które należą do siebie. **Klasa** to przepis na
taki złożony obiekt: mówi, jakie dane przechowuje (atrybuty) i co umie zrobić (metody).
`self` oznacza „ten konkretny obiekt”, a `__init__` wykonuje się przy jego tworzeniu.
Z klas już korzystasz: żółw z lekcji 05 to obiekt klasy `Zolw`.

```python uruchom
class Licznik:
    def __init__(self, start: int = 0) -> None:
        self.wartosc = start          # atrybut obiektu

    def zwieksz(self, o: int = 1) -> int:
        self.wartosc += o
        return self.wartosc

licznik = Licznik()
licznik.zwieksz()   # 1
```

Własne typy mogą nawet używać znaku `+`. Wystarczy metoda o umówionej nazwie:

```python uruchom
class Wektor:
    def __init__(self, x, y):
        self.x = x
        self.y = y

    def __add__(self, drugi):
        return Wektor(self.x + drugi.x, self.y + drugi.y)

    def __repr__(self):
        return f"[{self.x}, {self.y}]"

Wektor(1, 2) + Wektor(3, 4)
```

### Czytanie cudzego kodu

Od następnej lekcji zobaczysz kod w stylu, w jakim pisze się prawdziwe projekty. Trzy rzeczy, które mogą zaskoczyć:

**Adnotacje typów** mówią, czego funkcja się spodziewa. `list[int]` to lista liczb całkowitych, `dict[str, float]`
słownik z tekstu na liczbę, `str | None` tekst albo nic, `Any` cokolwiek, a `Callable` funkcja.
Python ich nie sprawdza: to notatki dla ludzi i narzędzi.

**`@dataclass`** to skrót: sam pisze `__init__` i `__repr__` na podstawie listy pól.

```python uruchom
from dataclasses import dataclass

@dataclass
class Punkt:
    x: float
    y: float = 0

Punkt(3)
Punkt(1, 2) == Punkt(1, 2)
```

**Pliki** otwiera się przez `Path`:

```python uruchom
from pathlib import Path

plik = Path("notatka.txt")
plik.write_text("pierwsza linia\ndruga linia", encoding="utf-8")
plik.read_text(encoding="utf-8").splitlines()
```

`encoding="utf-8"` pilnuje, żeby polskie litery przetrwały na każdym systemie.

<!-- pytanie {"pytanie": "Co wypisze kod: `a = [1, 2]`, `b = a`, `b.append(3)`, `print(a)`?", "odpowiedzi": ["[1, 2]", "[1, 2, 3]", "[3]", "Błąd"], "poprawna": 1, "wyjasnienie": "b = a nie kopiuje listy. Obie nazwy wskazują ten sam obiekt. Kopię tworzy a.copy()."} -->

### Czytanie błędów

Czytaj traceback **od dołu**: ostatnia linia mówi *co* (np. `KeyError: 'x'`),
linie wyżej — *gdzie*. Najczęstsze: `NameError` (literówka w nazwie),
`TypeError` (zły typ, np. `"a" + 1`), `IndexError`/`KeyError` (brak elementu),
`IndentationError` (wcięcia — zawsze 4 spacje).

## Ćwiczenia

W `cwiczenia.py`:

1. ★ `powitanie(imie)` — f-string.
2. ★ `suma_parzystych(liczby)` — pętla lub comprehension.
3. ★★ `policz_litery(tekst)` — słownik liczników, bez rozróżniania wielkości liter.
4. ★★ `fizzbuzz(n)` — klasyk: warunki i pętla.
5. ★★ `statystyki(liczby)` — min/max/średnia, puste wejście → `ValueError`.
6. ★ `odwroc_slowa(zdanie)` — `split` i `join`.
7. ★★★ Klasa `Konto` — wpłaty, wypłaty i walidacja.

## Podpowiedzi

- **cw1**: `return f"Cześć, {imie}!"` — uważaj na przecinek i wykrzyknik.
- **cw2**: `x % 2 == 0` sprawdza parzystość. `sum()` przyjmuje też wyrażenie generatora: `sum(x for x in ...)`.
- **cw3**: `tekst.lower()`, `znak.isalpha()`, a do liczenia `wynik[znak] = wynik.get(znak, 0) + 1`.
- **cw4**: sprawdzaj najpierw podzielność przez 15 (albo przez 3 **i** 5), potem przez 3 i 5.
- **cw5**: `min()`, `max()`, `sum() / len()`. Pusta lista: `if not liczby: raise ValueError(...)`.
- **cw6**: `zdanie.split()` dzieli po białych znakach, `" ".join(reversed(slowa))` skleja.
- **cw7**: w `wyplac` najpierw walidacja (kwota > 0, wystarczające saldo), dopiero potem zmiana `self.saldo`.
