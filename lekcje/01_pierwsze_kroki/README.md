# Lekcja 01 — Pierwsze kroki: Python jako kalkulator

Cel: uruchamiasz pierwszy kod, liczysz w Pythonie, przechowujesz wyniki
w zmiennych i wpisujesz własny wzór do gotowej ramki. Nie musisz nic umieć
o programowaniu. Matematyka z liceum wystarczy.

## Teoria

### Program to przepis

**Program** to lista poleceń, które komputer wykonuje po kolei, od góry do
dołu, dokładnie tak, jak są napisane. Nie domyśla się, co autor miał na myśli.
To wada (każda literówka ma znaczenie) i ogromna zaleta: ten sam program zawsze
robi to samo.

**Python** to język, w którym zapiszemy te polecenia. Naciśnij **Uruchom** pod kodem, a
potem zmień liczby i uruchom jeszcze raz. Tu nie da się niczego zepsuć.

```python uruchom
2 + 3 * 4
(2 + 3) * 4
```

### Działania

Większość zapisu znasz. Różnice są trzy: mnożenie zawsze trzeba napisać (`2*x`, nie
`2x`), potęga to `**`, a część dziesiętną oddziela kropka, nie przecinek.

| Matematyka | Python | Wynik |
|---|---|---|
| 7 · 3 | `7 * 3` | `21` |
| 2¹⁰ | `2 ** 10` | `1024` |
| 7 : 2 | `7 / 2` | `3.5` |
| część całkowita z 7 : 2 | `7 // 2` | `3` |
| reszta z dzielenia 7 przez 2 | `7 % 2` | `1` |

Reszta z dzielenia (`%`, czytaj „modulo”) wygląda niepozornie, ale będzie jednym
z najczęściej używanych działań: sprawdza parzystość, wyciąga ostatnią cyfrę
i liczy „w kółko”, jak na zegarze.

```python uruchom
2 ** 100
17 // 5
17 % 5
(22 + 5) % 24
```

<!-- pytanie {"pytanie": "Ile to 38 % 10?", "odpowiedzi": ["3", "8", "3.8", "380"], "poprawna": 1, "wyjasnienie": "38 = 3·10 + 8, więc reszta to 8. Reszta z dzielenia przez 10 to zawsze ostatnia cyfra."} -->

### Zmienne: pudełka z nazwą

Wynik można zapamiętać pod nazwą. Służy do tego znak `=`.

```python uruchom
promien = 5
pole = 3.14159 * promien ** 2
pole
```

Uwaga, bo to największa pułapka dla osób po matematyce: **`=` nie jest równaniem**.
To polecenie: „oblicz prawą stronę i zapisz wynik pod nazwą po lewej”. Dlatego
w programowaniu ma sens coś, co na matematyce byłoby sprzecznością:

```python uruchom
x = 10
x = x + 1
x
```

Python najpierw liczy prawą stronę (`10 + 1`), a potem wkłada wynik do `x`.
Naciśnij **Krok po kroku** pod blokiem powyżej i zobacz, jak zmienia się `x`.

Nazwa może zawierać litery, cyfry i `_`, ale nie może zaczynać się od cyfry ani
mieć spacji. Dobre nazwy mówią, co jest w środku: `predkosc_kmh` zamiast `p2`.

<!-- pytanie {"pytanie": "a = 3, potem b = a, potem a = 7. Ile wynosi b?", "odpowiedzi": ["3", "7", "10", "Błąd"], "poprawna": 0, "wyjasnienie": "b = a zapisało w b ówczesną wartość a, czyli 3. Późniejsza zmiana a nie wpływa na b — to nie jest równanie, które ma być stale spełnione."} -->

### Tekst i wypisywanie

Tekst (ang. *string*, w skrócie `str`) zapisujemy w cudzysłowach. Polecenie
`print(...)` wypisuje na ekran to, co jest w nawiasie. Litera `f` przed
cudzysłowem pozwala wstawić do tekstu wartość: wszystko w `{ }` zostanie obliczone.

```python uruchom
imie = "Emmy"
rok = 1882
print("Cześć!")
print(f"{imie} Noether: od jej urodzin minęło {2026 - rok} lat")
print(f"Pierwiastek z 2 to około {2 ** 0.5:.3f}")
```

`:.3f` w klamrach znaczy „pokaż trzy miejsca po kropce”.

### Rodzaje wartości

| Typ | Przykład | Co to |
|---|---|---|
| `int` | `42` | liczba całkowita, dowolnie duża |
| `float` | `3.14` | liczba „z kropką”, przybliżona |
| `str` | `"42"` | tekst (nawet jeśli wygląda jak liczba) |
| `bool` | `True` | prawda albo fałsz |

Ułamki `float` komputer przechowuje w systemie dwójkowym z ograniczoną
dokładnością. Tak jak 1/3 nie ma skończonego rozwinięcia dziesiętnego, tak
0,1 nie ma skończonego rozwinięcia dwójkowego. Stąd słynny wynik:

```python uruchom
0.1 + 0.2
0.1 + 0.2 == 0.3
abs(0.1 + 0.2 - 0.3) < 1e-9
```

`==` pyta „czy równe?” (jeden znak `=` zapisuje, dwa porównują). Dla liczb z
kropką zamiast „czy równe” pytaj „czy różnica jest bardzo mała”; `1e-9` to 10⁻⁹.

### Gotowe funkcje

Funkcja w Pythonie działa jak funkcja w matematyce: podajesz argument w nawiasie,
dostajesz wartość. Część jest dostępna od razu, a część trzeba przynieść z modułu
`math` poleceniem `import`.

```python uruchom
import math

math.sqrt(2)
math.pi
abs(-7.5)
round(3.7)
max(4, 9, 2)
```

### Błędy są normalne

Każdy, kto programuje, widzi komunikaty o błędach kilkadziesiąt razy dziennie.
To wskazówka, a nie ocena. Czytaj **ostatnią linię**: mówi, co się stało.

```python uruchom blad
wynik = 10
print(wynk)
```

`NameError: name 'wynk' is not defined`: Python nie zna nazwy `wynk`. To
literówka. Popraw ją i uruchom ponownie.

### Jak zbudowane jest ćwiczenie

Ćwiczenie to ramka, w którą wpisujesz własny wzór. Wygląda tak:

```python
def pole_prostokata(a, b):
    """Zwraca pole prostokąta o bokach a i b."""
    return a * b
```

Czytaj to jak definicję z matematyki: *pole_prostokata(a, b) = a · b*. Wartości
`a` i `b` są już gotowe do użycia, a po słowie `return` podajesz wynik. Wcięcie
(4 spacje) pokazuje, co jest w środku ramki. O tym, jak budować takie ramki
samodzielnie, jest lekcja 03. Na razie wystarczy uzupełniać środek: usuń linię
`raise NotImplementedError(...)` i wpisz w jej miejsce swój kod.

## Ćwiczenia

1. ★ **Pole koła** — πr², z `math.pi`.
2. ★ **Przeciwprostokątna** — twierdzenie Pitagorasa.
3. ★ **Ostatnia cyfra** — do czego przydaje się reszta z dzielenia.
4. ★ **Średnia harmoniczna** — średnia prędkość na trasie tam i z powrotem.
5. ★★ **Odległość punktów** — wzór z geometrii analitycznej.
6. ★★ **Minuty na godziny** — `//` i `%` w jednym zadaniu oraz f-string.
7. ★★ **Wzór Herona** — kilka kroków i zmienna pomocnicza.
8. ★★ **Suma cyfr** liczby trzycyfrowej — wyłuskaj każdą cyfrę osobno.

## Podpowiedzi

- **cw1**: potęga to `**`: `math.pi * r ** 2`. Nie zapomnij o słowie `return`.
- **cw2**: `math.sqrt(...)`, a w nawiasie suma kwadratów.
- **cw3**: reszta z dzielenia przez 10.
- **cw4**: przepisz wzór z opisu, pamiętając o nawiasie wokół mianownika: `2 * a * b / (a + b)`.
- **cw5**: to twierdzenie Pitagorasa dla boków `x2 - x1` i `y2 - y1`.
- **cw6**: `minuty // 60` to pełne godziny, a `minuty % 60` to reszta. Wynik: `return f"{h} h {m} min"`.
- **cw7**: najpierw osobna linia `p = (a + b + c) / 2`, potem `return math.sqrt(p * (p - a) * ...)`.
- **cw8**: cyfra jedności to `n % 10`, dziesiątek `n // 10 % 10`, setek `n // 100`.
