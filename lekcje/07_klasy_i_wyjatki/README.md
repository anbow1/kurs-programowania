# Lekcja 07 — Klasy i wyjątki

Cel: tworzysz własne typy danych, które zachowują się jak liczby i funkcje (wektor, ułamek,
wielomian), oraz zgłaszasz i obsługujesz błędy, zamiast po cichu liczyć bzdury.

## Teoria

### Wyjątki

Co ma zrobić funkcja, która dostała bezsensowne dane, np. ujemny bok? Najgorzej: policzyć
bzdurę i nic nie powiedzieć. Lepiej **zgłosić wyjątek** poleceniem `raise`. Program zatrzyma
się od razu, w miejscu, gdzie powstał problem.

```python uruchom
def pole_prostokata(a, b):
    if a < 0 or b < 0:
        raise ValueError(f"boki muszą być nieujemne, dostałem {a} i {b}")
    return a * b

pole_prostokata(3, 4)
```

```python uruchom blad
pole_prostokata(-1, 2)
```

Kto wywołuje funkcję, może wyjątek **złapać** i zareagować:

```python uruchom
try:
    print(pole_prostokata(-1, 2))
    print("Tej linii już nie zobaczysz.")
except ValueError as blad:
    print("Nie da się:", blad)
print("Program działa dalej.")
```

Gdy w bloku `try` pojawi się wyjątek, Python porzuca resztę bloku i skacze do `except`. Łap zawsze
**konkretny** rodzaj błędu. Samo `except:` ukryłoby także literówki w Twoim kodzie.

### Czytanie błędów

Komunikat błędu czytaj **od dołu**: ostatnia linia mówi *co*, linie wyżej *gdzie*.

| Wyjątek | Zwykle znaczy |
|---|---|
| `NameError` | literówka w nazwie albo użycie przed utworzeniem |
| `TypeError` | zły typ, np. `"a" + 1` |
| `ValueError` | dobry typ, zła wartość, np. `int("kot")` |
| `IndexError`, `KeyError` | nie ma takiego elementu listy lub klucza słownika |
| `ZeroDivisionError` | dzielenie przez zero |

### Klasa: przepis na obiekt

Godzina to dwie liczby, które należą do siebie: 1:50. Gdy trzymasz je w osobnych zmiennych, łatwo je
pomylić. **Klasa** to przepis na złożony **obiekt**: mówi, jakie dane przechowuje (*atrybuty*) i co
umie zrobić (*metody*, czyli funkcje w środku klasy).

```python uruchom
class Czas:
    def __init__(self, godziny, minuty):
        self.godziny = godziny
        self.minuty = minuty

    def w_minutach(self):
        return 60 * self.godziny + self.minuty

film = Czas(1, 50)
film.godziny
film.w_minutach()
```

- `__init__` wykonuje się przy tworzeniu obiektu, czyli przy `Czas(1, 50)`.
- `self` to „ten konkretny obiekt”. Python podaje go sam: piszesz `film.w_minutach()`,
  a w środku `self` oznacza `film`.
- `self.godziny = …` zapisuje daną **w obiekcie**. Bez `self.` byłaby to zwykła zmienna, która znika
  po zakończeniu funkcji.

Z klas już korzystasz: żółw z lekcji 05 to obiekt klasy `Zolw`. Dwa żółwie mają osobne położenia, tak samo
jak dwa obiekty `Czas` mają osobne minuty.

### Metody zmieniające obiekt

Obiekt może też pamiętać, co się z nim działo:

```python uruchom
class Licznik:
    def __init__(self):
        self.wartosc = 0

    def zwieksz(self, o=1):
        self.wartosc += o
        return self.wartosc

a = Licznik()
b = Licznik()
a.zwieksz()
a.zwieksz(10)
b.wartosc
```

Metoda, która może się nie udać, powinna **najpierw sprawdzić dane, a dopiero potem coś zmieniać**. Inaczej
wyjątek zostawi obiekt w połowie drogi.

### Własne działania: + == i spółka

Dodajmy dwa filmy:

```python uruchom blad
Czas(1, 50) + Czas(0, 20)
```

Python nie wie, co znaczy plus dla czasu. Możesz mu to powiedzieć: znak `+` to w rzeczywistości
wywołanie metody `__add__`.

```python uruchom
class Czas:
    def __init__(self, godziny, minuty):
        razem = 60 * godziny + minuty
        self.godziny = razem // 60
        self.minuty = razem % 60

    def __add__(self, inny):
        return Czas(self.godziny + inny.godziny, self.minuty + inny.minuty)

    def __eq__(self, inny):
        return self.godziny == inny.godziny and self.minuty == inny.minuty

    def __repr__(self):
        return f"{self.godziny}:{self.minuty:02d}"

Czas(1, 50) + Czas(0, 20)
Czas(0, 90) == Czas(1, 30)
```

Zwróć uwagę na `__init__`: sam zamienia 90 minut na 1:30. Dzięki temu `__add__` nie musi się martwić
o przenoszenie minut, a **każdy** obiekt `Czas` jest od razu w porządnej postaci. Ten sam pomysł przyda
się przy skracaniu ułamków.

| Piszesz | Python woła |
|---|---|
| `a + b` | `a.__add__(b)` |
| `a * b` | `a.__mul__(b)` |
| `a == b` | `a.__eq__(b)` |
| `a(x)` | `a.__call__(x)` |
| wartość na ekranie | `a.__repr__()` |

Bez `__eq__` znak `==` pyta tylko, czy to **ten sam** obiekt, a nie czy ma tę samą wartość.

<!-- pytanie {"pytanie": "Co wypisze kod: `a = Licznik()`, `b = a`, `b.zwieksz(5)`, `print(a.wartosc)`?", "odpowiedzi": ["0", "5", "None", "Błąd"], "poprawna": 1, "wyjasnienie": "b = a nie kopiuje obiektu, tak samo jak przy listach. Obie nazwy wskazują ten sam licznik."} -->

### Czytanie cudzego kodu

W kolejnych częściach kursu zobaczysz kod w stylu prawdziwych projektów. Trzy rzeczy, które mogą zaskoczyć:

**Adnotacje typów** mówią, czego funkcja się spodziewa. `list[int]` to lista liczb całkowitych, `dict[str, float]`
słownik z tekstu na liczbę, `str | None` tekst albo nic, `Any` cokolwiek, a `Callable` funkcja.
Python ich nie sprawdza: to notatki dla ludzi i narzędzi.

**`@dataclass`** to skrót: sam pisze `__init__`, `__repr__` i `__eq__` na podstawie listy pól.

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

### Ściąga z lekcji 01–06

Wróć tu, gdy czegoś zapomnisz.

| Typ | Przykład | Zmienny? | Do czego |
|---|---|---|---|
| `int`, `float` | `30`, `19.99` | nie | liczby; uwaga: `0.1 + 0.2 != 0.3` |
| `str` | `"Ala"` | nie | tekst |
| `bool`, `None` | `True`, `None` | nie | prawda/fałsz, brak wartości |
| `list` | `[1, 2, 3]` | tak | ciąg elementów |
| `tuple` | `(1, 2)` | nie | stała para, np. współrzędne |
| `dict` | `{"PL": "Warszawa"}` | tak | klucz → wartość |
| `set` | `{1, 2, 3}` | tak | elementy bez powtórzeń, szybkie `in` |

```python uruchom
liczby = [3, 1, 2]
liczby.append(5)
liczby[0], liczby[-1], liczby[1:3]
[x * x for x in liczby if x > 1]

stolice = {"PL": "Warszawa", "DE": "Berlin"}
stolice.get("FR", "?")
for kod, miasto in stolice.items():
    print(f"{kod}: {miasto}")
```

## Ćwiczenia

1. ★ **Statystyki** — zgłoś wyjątek, gdy nie ma czego liczyć.
2. ★ **Wczytaj, co się da** — złap wyjątek i idź dalej.
3. ★★ **Konto** — klasa, która pilnuje swojego salda.
4. ★★ **Wektor** — działania `+`, `*` i `==`.
5. ★★★ **Ułamek** — zawsze skrócony.
6. ★★★ **Wielomian** — obiekt, który jest funkcją i umie policzyć swoją pochodną.

## Podpowiedzi

- **cw1**: `min()`, `max()`, `sum() / len()`. Na początku: `if not liczby: raise ValueError("…")`.
- **cw2**: w pętli: `try:` i `wynik.append(float(tekst))`, a potem `except ValueError:` i `pass` (czyli „nic nie rób”). Blok `try` musi być **w środku** pętli, bo inaczej pierwszy błąd zakończy całość.
- **cw3**: w `wyplac` najpierw dwa sprawdzenia (kwota > 0, wystarczające saldo), dopiero potem zmiana `self.saldo_gr` i dopisanie do `self.historia`.
- **cw4**: wzoruj się na klasie `Czas`. `__add__` zwraca nowy `Wektor(self.x + inny.x, …)`. W `__mul__` drugi argument to zwykła liczba.
- **cw5**: niech całe skracanie dzieje się w `__init__`. NWD daje `math.gcd(licznik, mianownik)` i jest zawsze dodatni. Dla ujemnego mianownika zmień znak obu liczb. Potem `__add__` może zwrócić nieskrócony wynik `Ulamek(a*d + c*b, b*d)`: skróci się sam.
- **cw6**: `__call__` to schemat Hornera z lekcji 06. W pochodnej współczynnik na pozycji i stoi przy potędze n − i, więc mnożysz go przez n − i. Ostatni współczynnik (wyraz wolny) pomijasz: `self.wspolczynniki[:-1]`.
