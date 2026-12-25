# Lekcja 06 — Algorytmy i szybkość

Cel: wiesz, dlaczego jeden program kończy pracę w sekundę, a inny po stu latach. Szukasz
metodą połowienia, sortujesz na dwa sposoby i umiesz policzyć, ile kroków zrobi pętla.

## Teoria

### Zagadka na początek

Myślę o liczbie od 1 do 1000. Po każdym strzale mówię „więcej” albo „mniej”.
Ile strzałów wystarczy **zawsze**, nawet przy największym pechu? Sprawdź:

<!-- widzet: zgadywanie -->

Najlepiej strzelać w środek. Każda odpowiedź wyrzuca wtedy połowę liczb: 1000 → 500 → 250 → …
Po dziesięciu połowieniach nie zostaje nic do zgadywania, bo 2¹⁰ = 1024.

### Szukanie po kolei i przez połowienie

Ta sama sztuczka działa na liście, pod warunkiem że jest **posortowana**.
Porównajmy, ile razy trzeba do niej zajrzeć:

```python uruchom
def po_kolei(t, x):
    kroki = 0
    for element in t:
        kroki += 1
        if element == x:
            break
    return kroki

def przez_polowienie(t, x):
    lewy, prawy = 0, len(t) - 1
    kroki = 0
    while lewy <= prawy:
        srodek = (lewy + prawy) // 2
        kroki += 1
        if t[srodek] == x:
            break
        if t[srodek] < x:
            lewy = srodek + 1
        else:
            prawy = srodek - 1
    return kroki

for n in [10, 1000, 100_000]:
    t = list(range(n))
    print(n, po_kolei(t, n - 1), przez_polowienie(t, n - 1))
```

Druga metoda to **wyszukiwanie binarne**. Przedział od `lewy` do `prawy` to miejsce, w którym
szukana liczba jeszcze może być. Naciśnij **Krok po kroku** i patrz, jak się kurczy.

### Jak szybko rośnie liczba kroków

Sekundy zależą od komputera, więc informatycy liczą kroki i patrzą, jak ich liczba **rośnie**, gdy danych
przybywa. Zapisuje się to literą O (czytaj: „rzędu”):

| Zapis | Nazwa | Gdy danych jest 2 razy więcej, pracy jest | Przykład |
|---|---|---|---|
| O(log n) | logarytmiczna | o jeden krok więcej | wyszukiwanie binarne |
| O(n) | liniowa | 2 razy więcej | suma, maksimum |
| O(n log n) | prawie liniowa | trochę ponad 2 razy więcej | dobre sortowanie |
| O(n²) | kwadratowa | 4 razy więcej | porównanie każdego z każdym |
| O(2ⁿ) | wykładnicza | podnosi się do kwadratu | wszystkie podzbiory |

Stałe pomijamy: 3n i 100n to nadal O(n). Dla dużych n i tak wygrywa ten, kto wolniej rośnie.
Załóżmy, że komputer robi sto milionów kroków na sekundę:

```python uruchom
import math

NA_SEKUNDE = 100_000_000

for n in [1000, 1_000_000, 100_000_000]:
    print(f"n = {n}")
    print(f"   n log n: {n * math.log2(n) / NA_SEKUNDE:.4f} s")
    print(f"   n²:      {n ** 2 / NA_SEKUNDE:.2f} s")
```

Sto milionów do kwadratu daje sto milionów sekund, czyli **ponad trzy lata**. Druga metoda
potrzebuje niecałych trzydziestu sekund na tym samym komputerze.

```python uruchom
from rysuj import wykres

ns = list(range(1, 41))
wykres(ns, [n ** 2 for n in ns], etykieta="n²")
wykres(ns, [n * math.log2(n) for n in ns], etykieta="n log n")
wykres(ns, ns, etykieta="n")
wykres(ns, [math.log2(n) for n in ns], etykieta="log n")
```

<!-- pytanie {"pytanie": "Pętla w pętli: `for a in t: for b in t: …`. Lista urosła 10 razy. Ile razy więcej jest pracy?", "odpowiedzi": ["10", "20", "100", "1024"], "poprawna": 2, "wyjasnienie": "Kroków jest n · n. (10n)² = 100n², więc praca rośnie stukrotnie."} -->

### Sortowanie przez wybieranie

Najprostszy pomysł: znajdź najmniejszy element i wstaw go na początek. Potem najmniejszy z reszty
na drugie miejsce, i tak dalej.

```python uruchom
def przez_wybieranie(liczby):
    reszta = list(liczby)
    wynik = []
    while reszta:
        najmniejsza = min(reszta)
        reszta.remove(najmniejsza)
        wynik.append(najmniejsza)
    return wynik

przez_wybieranie([5, 2, 8, 1, 9])
```

`min` musi przejrzeć całą resztę, czyli po kolei n, n−1, …, 1 elementów. Razem n(n+1)/2, a więc O(n²):
dla pięciu liczb 15, dla miliona pół biliona.

Ta wersja potrzebuje drugiej listy. Da się bez niej: wystarczy zamieniać elementy miejscami wewnątrz jednej
listy. Zamianę pisze się tak:

```python uruchom
t = [5, 2, 8]
t[0], t[1] = t[1], t[0]
t
```

Resztę wymyślisz w ćwiczeniu 5.

### Sortowanie przez scalanie

Lepszy pomysł bierze się z obserwacji, że dwie **posortowane** kupki kartek łączy się łatwo: patrzysz
tylko na wierzch obu i bierzesz mniejszą kartkę. Zatem:

1. Podziel listę na pół.
2. Posortuj każdą połówkę **tą samą metodą** (rekurencja z lekcji 03).
3. Scal obie połówki.

Połowić milion można 20 razy, a na każdym poziomie scalanie dotyka każdego elementu raz.
Razem 20 milionów kroków zamiast pół biliona. Zobacz różnicę:

<!-- widzet: sortowanie -->

Na co dzień używasz gotowego `sorted(lista)`, które działa podobnie do scalania. Własne sortowanie pisze się po to,
żeby zrozumieć, skąd bierze się szybkość.

```python uruchom
sorted([5, 2, 8, 1, 9])
sorted(["kot", "żaba", "ryś"], key=len)
sorted([5, 2, 8], reverse=True)
```

### System dwójkowy

Dziesięć połowień wystarcza dla 1000 liczb, bo zapis 1000 w systemie **dwójkowym** ma dziesięć cyfr.
W zwykłym zapisie 235 = 2·10² + 3·10 + 5. W dwójkowym zamiast potęg dziesiątki są potęgi dwójki,
a cyfry to tylko 0 i 1:

1011₂ = 1·2³ + 0·2² + 1·2 + 1 = 11

```python uruchom
bin(11)
int("1011", 2)
len(bin(1000)) - 2
```

`0b` na początku to tylko znak „uwaga, system dwójkowy”, stąd odjęte 2. Komputer
przechowuje tak wszystko: jedna cyfra to **bit**, osiem to **bajt**.

Ostatnia cyfra dwójkowa to reszta z dzielenia przez 2. Pozostałe dostaniesz, dzieląc przez 2 bez
reszty i powtarzając.

### Nie licz dwa razy tego samego

Ciąg Fibonacciego z lekcji 03 zapisany rekurencyjnie jest piękny i beznadziejnie wolny:

```python uruchom
wywolania = 0

def fib(n):
    global wywolania
    wywolania += 1
    if n < 2:
        return n
    return fib(n - 1) + fib(n - 2)

fib(20)
wywolania
```

Prawie 22 tysiące wywołań, bo `fib(18)` liczy się dwa razy, `fib(17)` trzy, `fib(16)` pięć…
(widzisz tu znajomy ciąg?). Lekarstwo: **zapamiętuj wyniki** w słowniku.

```python uruchom
znane = {0: 0, 1: 1}

def fib_szybki(n):
    if n not in znane:
        znane[n] = fib_szybki(n - 1) + fib_szybki(n - 2)
    return znane[n]

fib_szybki(20)
fib_szybki(200)
```

`fib(200)` w pierwszej wersji nie skończyłby się przed końcem świata. Ten sam pomysł, tylko liczony od
najmniejszych przypadków w górę, nazywa się **programowaniem dynamicznym**. Użyjesz go w ostatnim ćwiczeniu.

`global` pozwala funkcji zmienić zmienną z zewnątrz. Tu wygodnie liczy wywołania, ale na
co dzień lepiej zwracać wynik przez `return`.

## Ćwiczenia

1. ★ **Czy posortowana?** — porównaj sąsiadów.
2. ★★ **Wyszukiwanie binarne** — każdy krok wyrzuca połowę.
3. ★ **System dwójkowy** — reszta z dzielenia i dzielenie bez reszty.
4. ★ **Schemat Hornera** — wielomian bez potęgowania.
5. ★★ **Sortowanie w miejscu** — przez wybieranie, ale bez drugiej listy.
6. ★★ **Scalanie** — z dwóch posortowanych list jedna.
7. ★★★ **Sortowanie przez scalanie** — rekurencja, która wygrywa z pętlą.
8. ★★★ **Najmniej monet** — programowanie dynamiczne.

## Podpowiedzi

- **cw1**: pętla `for a, b in zip(liczby, liczby[1:])`. Gdy trafisz na `a > b`, od razu `return False`. Dopiero **za** pętlą `return True`.
- **cw2**: pętla `while lewy <= prawy` jak w teorii, ale zamiast liczyć kroki zwróć `srodek`, gdy trafisz. Za pętlą `return None`. Sprawdź, czy na pewno piszesz `srodek + 1` i `srodek - 1`: bez tego pętla potrafi się zapętlić.
- **cw3**: dopóki `n > 0`: dopisz `str(n % 2)` **z przodu** wyniku i podstaw `n = n // 2`. Zero obsłuż osobno na początku.
- **cw4**: dla [2, 3, 5] i x = 10 wynik idzie tak: 0 → 0·10 + 2 = 2 → 2·10 + 3 = 23 → 23·10 + 5 = 235.
- **cw5**: dwie pętle. Zewnętrzna po miejscach `i`. Wewnętrzna, po `j` od `i + 1`, szuka **indeksu** najmniejszego elementu. Zamiana `t[i], t[k] = t[k], t[i]` dopiero po zakończeniu wewnętrznej pętli.
- **cw6**: `while i < len(a) and j < len(b)`. Gdy jedna lista się skończy, z drugiej zostaje ogon: `wynik + a[i:] + b[j:]` (jeden z nich jest pusty).
- **cw7**: trzy linijki po przypadku bazowym: `srodek = len(liczby) // 2`, posortuj obie połówki tą samą funkcją, zwróć `scal(lewa, prawa)`.
- **cw8**: niech `ile[k]` to odpowiedź dla kwoty k. `ile[0] = 0`. Ostatnia wydana moneta ma nominał m, więc `ile[k]` to najmniejsze z `ile[k - m] + 1`. Pomijaj te `ile[k - m]`, które są `None`.
