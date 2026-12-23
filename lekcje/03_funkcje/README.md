# Lekcja 03 — Funkcje

Cel: budujesz własne funkcje, składasz je jak klocki, przekazujesz funkcję do
funkcji (pochodna, całka) i rozumiesz rekurencję.

## Teoria

### Definicja

Na matematyce piszesz *f(x) = x² + 1*. W Pythonie:

```python uruchom
def f(x):
    return x ** 2 + 1

f(3)
f(0.5)
f(f(1))
```

- `def` zaczyna definicję, potem jest nazwa i **parametry** w nawiasie,
- wcięte linie to wnętrze funkcji,
- `return` podaje wynik i **kończy** funkcję.

Sama definicja niczego nie liczy. Funkcja rusza dopiero, gdy ją **wywołasz**: `f(3)`.

### return to nie print

`print` pokazuje coś człowiekowi. `return` oddaje wartość programowi, więc można
z nią dalej liczyć. To najczęstsza pomyłka na początku.

```python uruchom
def zla(x):
    print(2 * x)

def dobra(x):
    return 2 * x

dobra(5) + 1
wynik = zla(5)
print(wynik)
```

Funkcja bez `return` oddaje `None`, czyli „nic”. `zla(5) + 1` skończyłoby się błędem.

<!-- pytanie {"pytanie": "def g(x): return x + 1, a w następnej linii funkcji print('hej'). Co wypisze g(2)?", "odpowiedzi": ["hej", "3 i hej", "Nic nie wypisze: return kończy funkcję, a wynik 3 jest tylko zwracany", "Błąd"], "poprawna": 2, "wyjasnienie": "Po return nic więcej w funkcji się nie wykona."} -->

### Kilka parametrów i wartości domyślne

```python uruchom
def potega(podstawa, wykladnik=2):
    return podstawa ** wykladnik

potega(5)
potega(5, 3)
potega(wykladnik=10, podstawa=2)
```

### Kilka wyników naraz

Funkcja może zwrócić **krotkę** (ang. *tuple*): kilka wartości rozdzielonych przecinkiem.

```python uruchom
def dzielenie_z_reszta(a, b):
    return a // b, a % b

iloraz, reszta = dzielenie_z_reszta(17, 5)
print(f"17 = {iloraz} · 5 + {reszta}")
```

### Zmienne w środku są prywatne

```python uruchom
x = 100

def kwadrat(x):
    x = x ** 2
    return x

kwadrat(3)
x
```

`x` w funkcji i `x` na zewnątrz to dwa różne pudełka, tak samo jak x w definicji
f(x) nie ma związku z x w innym zadaniu.

### Funkcja jako argument

Funkcję można przekazać do innej funkcji, tak samo jak liczbę. Tak zapisujemy
rzeczy, które na matematyce działają na *funkcjach*. Pochodna w punkcie to
w przybliżeniu iloraz różnicowy:

```python uruchom
def pochodna(f, x, h=0.000001):
    return (f(x + h) - f(x - h)) / (2 * h)

def szescian(x):
    return x ** 3

pochodna(szescian, 2)
```

Dokładna odpowiedź to 3 · 2² = 12. Zwróć uwagę: przekazujemy `szescian`, a nie
`szescian(2)`. Nawias oznacza wywołanie.

Krótkie funkcje można zapisać w jednej linii słowem `lambda`:

```python uruchom
kwadrat = lambda x: x ** 2
kwadrat(9)
```

### Rekurencja

Funkcja może wywołać samą siebie. To zwykła definicja rekurencyjna ciągu: przypadek
bazowy i przejście od n − 1 do n.

```python uruchom
def silnia(n):
    if n == 0:
        return 1
    return n * silnia(n - 1)

silnia(5)
```

Naciśnij **Krok po kroku** i zobacz, jak kolejne wywołania czekają na siebie.
Bez przypadku bazowego funkcja wołałaby się bez końca (Python przerwie to błędem
`RecursionError`).

### Podpowiedzi typów

W dalszych lekcjach zobaczysz zapis:

```python uruchom
def pole_kwadratu(bok: float) -> float:
    """Zwraca pole kwadratu o podanym boku."""
    return bok ** 2

pole_kwadratu(3)
```

`: float` mówi „tu spodziewam się liczby”, `-> float` „zwracam liczbę”, a tekst w
potrójnym cudzysłowie (*docstring*) opisuje funkcję. Python tego nie sprawdza: to
informacja dla ludzi, edytora i asystentów AI.

### Testowanie: assert

`assert` sprawdza, czy coś jest prawdą. Jeśli jest, nie dzieje się nic. Jeśli nie, program
staje z błędem. Testy do ćwiczeń w tym kursie to w środku takie właśnie sprawdzenia.

```python uruchom
def czy_parzysta(n):
    return n % 2 == 0

assert czy_parzysta(10)
assert not czy_parzysta(7)
assert czy_parzysta(0)
print("Wszystko się zgadza")
```

## Ćwiczenia

1. ★ **Cena po rabacie** — parametr z wartością domyślną.
2. ★ **Większa z trzech** — bez wbudowanego `max`.
3. ★★ **Równanie kwadratowe** — zwróć pierwiastki albo `None`.
4. ★★ **Fibonacci** — rekurencja albo pętla.
5. ★★ **Wieże Hanoi** — ile ruchów trzeba?
6. ★★ **Pochodna** — funkcja jako argument.
7. ★★★ **Złożenie funkcji** — funkcja, która zwraca funkcję.
8. ★★★ **Pole pod wykresem** — całka metodą prostokątów.

## Podpowiedzi

- **cw1**: `def cena_po_rabacie(cena, procent=10):` już jest. Wynik to `cena * (100 - procent) / 100`.
- **cw2**: zacznij od `najwieksza = a`, potem dwa osobne `if`.
- **cw3**: `delta < 0` → `return None`. Inaczej policz oba pierwiastki i zwróć mniejszy jako pierwszy. `min(x1, x2), max(x1, x2)` załatwia kolejność także dla ujemnego a.
- **cw4**: rekurencyjnie: `if n < 2: return n`, inaczej suma dwóch poprzednich. Dla dużych n rekurencja robi się bardzo wolna. Pętla z dwiema zmiennymi `a, b = b, a + b` jest szybka.
- **cw5**: żeby przenieść n krążków: przenieś n − 1 na bok, przenieś największy, przenieś n − 1 z powrotem. Stąd `2 * hanoi(n - 1) + 1`.
- **cw6**: przepisz iloraz różnicowy z teorii. Funkcję wywołujesz zwyczajnie: `f(x + h)`.
- **cw7**: w środku zdefiniuj `def h(x): return f(g(x))` i na końcu `return h` (bez nawiasu!). Może być też lambda.
- **cw8**: szerokość prostokąta to `h = (b - a) / n`. Środek k-tego prostokąta: `a + (k + 0.5) * h`. Zsumuj wysokości i pomnóż przez h.
