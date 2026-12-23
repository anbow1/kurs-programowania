# Lekcja 04 — Listy, napisy i słowniki

Cel: przechowujesz wiele wartości naraz, przetwarzasz je pętlą i zapisem
„zbioru z warunkiem”, liczysz statystyki i szyfrujesz tekst.

## Teoria

### Lista to ciąg

Ciąg a₀, a₁, a₂, … zapisujemy w nawiasach kwadratowych. Uwaga: **numerujemy od zera**.

```python uruchom
ciag = [2, 3, 5, 7, 11]
ciag[0]
ciag[4]
ciag[-1]
len(ciag)
sum(ciag)
max(ciag)
```

Numer w nawiasie to **indeks**. Ujemny liczy od końca. `ciag[5]` skończyłby się
błędem `IndexError`: elementów jest pięć, ale ostatni ma numer 4.

### Dokładanie i przechodzenie

```python uruchom
kwadraty = []
for k in range(1, 6):
    kwadraty.append(k ** 2)
kwadraty
```

Zacznij od pustej listy `[]` i dokładaj elementy metodą `append`. Naciśnij
**Krok po kroku**, żeby zobaczyć, jak lista rośnie.

Pętla `for` umie też iść prosto po elementach, bez indeksów:

```python uruchom
oceny = [4, 5, 3, 5, 2]
suma = 0
for ocena in oceny:
    suma += ocena
suma / len(oceny)
```

### Zapis zbioru z warunkiem

Na matematyce piszesz { x² : x ∈ {0, 1, …, 9}, x parzyste }. W Pythonie prawie to samo
(nazywa się to *list comprehension*):

```python uruchom
[x ** 2 for x in range(10) if x % 2 == 0]
[(a, b) for a in range(1, 4) for b in range(1, 4) if a < b]
```

Drugi przykład to iloczyn kartezjański z warunkiem. Czytaj od środka: „dla każdego a, dla
każdego b, jeśli a < b, weź parę (a, b)”.

<!-- pytanie {"pytanie": "Ile elementów ma [x for x in range(20) if x % 3 == 0]?", "odpowiedzi": ["6", "7", "20", "3"], "poprawna": 1, "wyjasnienie": "0, 3, 6, 9, 12, 15, 18. Zero też dzieli się przez 3."} -->

### Wycinki

```python uruchom
t = [10, 20, 30, 40, 50]
t[1:4]
t[:2]
t[2:]
t[::-1]
```

Tak jak w `range`: początek wchodzi, koniec nie. `[::-1]` odwraca kolejność.

### Napis to ciąg znaków

```python uruchom
slowo = "matematyka"
slowo[0]
slowo[-3:]
len(slowo)
slowo.upper()
slowo.count("a")
"tema" in slowo
"ala ma kota".split()
"-".join(["2026", "12", "23"])
```

Zapis z kropką, `slowo.upper()`, to **metoda**: funkcja, która należy do danej
wartości. Napisów nie da się zmieniać w miejscu. Zawsze powstaje nowy.

Każdy znak ma swój numer. Dzięki temu na literach można liczyć:

```python uruchom
ord("a")
ord("d") - ord("a")
chr(ord("a") + 25)
```

### Słownik to funkcja zadana tabelką

Słownik (`dict`) przypisuje **kluczom** wartości, jak funkcja określona na skończonym zbiorze.

```python uruchom
masy = {"H": 1.008, "C": 12.011, "O": 15.999}
masy["O"]
masy["N"] = 14.007
2 * masy["H"] + masy["O"]
"Fe" in masy
masy.get("Fe", 0)
for symbol, masa in masy.items():
    print(symbol, masa)
```

`masy["Fe"]` dałoby błąd `KeyError`, a `masy.get("Fe", 0)` zwraca 0, gdy klucza nie ma.
To wygodne przy zliczaniu:

```python uruchom
licznik = {}
for litera in "abrakadabra":
    licznik[litera] = licznik.get(litera, 0) + 1
licznik
```

### Zbiory

```python uruchom
A = {1, 2, 3, 4}
B = {3, 4, 5}
A & B
A | B
A - B
len(set("abrakadabra"))
```

`&` to część wspólna, `|` suma, `-` różnica. Zbiór nie ma powtórzeń.

### Pułapka: dwie nazwy, jedna lista

```python uruchom
a = [1, 2, 3]
b = a
b.append(4)
a
c = a.copy()
c.append(5)
a
```

`b = a` nie kopiuje listy, tylko nadaje jej drugą nazwę. Kopię robi `a.copy()`.

## Ćwiczenia

1. ★ **Średnia** — suma i długość listy.
2. ★ **Ciąg arytmetyczny** — zbuduj listę wyrazów.
3. ★★ **Mediana** — `sorted` i dwa przypadki.
4. ★★ **Iloczyn skalarny** — wróci przy sztucznej inteligencji.
5. ★★ **Częstości** — słownik liczników.
6. ★★ **Palindrom** — bez spacji i wielkości liter.
7. ★★ **Sito Eratostenesa** — wszystkie liczby pierwsze do n.
8. ★★★ **Szyfr Cezara** — `ord`, `chr` i arytmetyka modulo 26.
9. ★★★ **Trójki pitagorejskie** — zapis zbioru z trzema zmiennymi.

## Podpowiedzi

- **cw1**: `sum(liczby) / len(liczby)`.
- **cw2**: k-ty wyraz (od k = 0) to `a1 + k * r`. Zapis: `[... for k in range(n)]`.
- **cw3**: `t = sorted(liczby)`, `s = len(t) // 2`. Nieparzysta liczba elementów: `t[s]`. Parzysta: średnia z `t[s - 1]` i `t[s]`.
- **cw4**: `zip(u, v)` łączy listy w pary: `sum(a * b for a, b in zip(u, v))`. Możesz też użyć pętli po indeksach.
- **cw5**: skopiuj schemat z `licznik.get(...)` z teorii.
- **cw6**: najpierw oczyść: `t = tekst.lower().replace(" ", "")`, potem porównaj `t` z `t[::-1]`.
- **cw7**: lista `czy = [True] * (n + 1)`. Dla każdego p od 2, jeśli `czy[p]`, wykreśl wielokrotności: `for w in range(p * p, n + 1, p): czy[w] = False`.
- **cw8**: dla małej litery: `chr((ord(z) - ord("a") + klucz) % 26 + ord("a"))`. Znaki inne niż a–z zostaw bez zmian. Warunek: `"a" <= z <= "z"`.
- **cw9**: trzy razy `for`: a od 1, b od a, c od b, a na końcu `if a * a + b * b == c * c`.
