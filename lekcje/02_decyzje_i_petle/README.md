# Lekcja 02 — Decyzje i pętle

Cel: program sam wybiera, co zrobić (`if`), i powtarza czynności tyle razy, ile
trzeba (`for`, `while`). Zapisujesz w kodzie Σ, silnię i algorytm Euklidesa.

## Teoria

### Pytania, na które odpowiedzią jest prawda lub fałsz

```python uruchom
x = 7
x > 5
x == 5
x != 5
0 < x < 10
x > 5 and x % 2 == 0
x > 5 or x % 2 == 0
not x > 5
```

`and` to ∧ (i), `or` to ∨ (lub), `not` to ¬ (nieprawda, że). Podwójną nierówność
`0 < x < 10` zapisujesz tak jak na matematyce.

### if: rób to tylko wtedy, gdy…

```python uruchom
temperatura = -3
if temperatura < 0:
    print("Mróz")
elif temperatura < 15:
    print("Chłodno")
else:
    print("Ciepło")
print("Koniec")
```

`elif` to skrót od *else if* („w przeciwnym razie, jeśli”). Python sprawdza
warunki po kolei i wykonuje **pierwszą** pasującą gałąź. Dwukropek otwiera blok,
a **wcięcie** mówi, co do niego należy. Dlatego `Koniec` wypisze się zawsze.

To dokładnie funkcja zdefiniowana klamrą. Wartość bezwzględna:

```python uruchom
x = -4
if x >= 0:
    wynik = x
else:
    wynik = -x
wynik
```

<!-- pytanie {"pytanie": "n = 15. Co wypisze: if n % 3 == 0: print('A') elif n % 5 == 0: print('B') else: print('C')?", "odpowiedzi": ["A", "B", "A i B", "C"], "poprawna": 0, "wyjasnienie": "15 dzieli się i przez 3, i przez 5, ale wykonuje się tylko pierwsza pasująca gałąź."} -->

### for: dla każdego k od… do…

```python uruchom
for k in range(1, 6):
    print(k, k ** 2)
```

`range(1, 6)` to liczby 1, 2, 3, 4, 5: początek wchodzi, **koniec nie**. Dzięki temu
`range(0, n)` (krócej `range(n)`) ma dokładnie n elementów.

### Σ, czyli zmienna, która zbiera

Suma Σ k dla k od 1 do 100 to gotowy przepis na pętlę: zacznij od zera,
dodawaj kolejne wyrazy.

```python uruchom
suma = 0
for k in range(1, 101):
    suma = suma + k
suma
100 * 101 // 2
```

Druga liczba to wzór na sumę ciągu arytmetycznego. Zgadza się. Zapis
`suma += k` znaczy to samo co `suma = suma + k`. Dla iloczynu (Π) zaczynamy od 1.

Kliknij **Krok po kroku** i przejdź kilka obrotów: to najlepszy sposób, żeby
zrozumieć pętlę.

```python uruchom
silnia = 1
for k in range(1, 6):
    silnia *= k
silnia
```

### while: dopóki

`for` wie z góry, ile razy się powtórzy. `while` powtarza, **dopóki** warunek jest
prawdziwy. Przykład: hipoteza Collatza. Weź liczbę; parzystą podziel przez 2,
nieparzystą pomnóż przez 3 i dodaj 1. Nikt dotąd nie udowodnił, że zawsze
dojdziesz do 1, choć sprawdzono to dla wszystkich liczb do ponad 2⁶⁸.

```python uruchom
n = 27
kroki = 0
while n != 1:
    if n % 2 == 0:
        n = n // 2
    else:
        n = 3 * n + 1
    kroki += 1
print(f"Do jedynki po {kroki} krokach")
```

Zmień 27 na inne liczby, a potem przesuń suwak poniżej i zobacz całą drogę:

<!-- widzet: collatz -->

Jeśli warunek nigdy nie stanie się fałszywy, pętla będzie działać bez końca. Tu
nic złego się nie stanie: aplikacja przerwie taki program po kilku sekundach.

### break: dość

`break` natychmiast kończy pętlę. Szukamy najmniejszego dzielnika większego od 1:

```python uruchom
n = 91
dzielnik = 2
while True:
    if n % dzielnik == 0:
        break
    dzielnik += 1
print(f"{n} = {dzielnik} · {n // dzielnik}")
```

### Pętla w pętli

```python uruchom
for a in range(1, 5):
    wiersz = ""
    for b in range(1, 5):
        wiersz += f"{a * b:4}"
    print(wiersz)
```

Dla każdego `a` wewnętrzna pętla przechodzi wszystkie `b`, czyli razem 4 · 4 = 16
obrotów. `:4` wyrównuje liczby do czterech znaków.

## Ćwiczenia

1. ★ **Znak liczby** — funkcja sgn(x) zapisana klamrą.
2. ★ **Suma kwadratów** — Σk² w pętli.
3. ★ **Silnia** — Π i przypadek 0! = 1.
4. ★★ **Ile pierwiastków** ma równanie kwadratowe — delta.
5. ★★ **Collatz** — policz kroki do jedynki.
6. ★★ **Liczba pierwsza** — szukaj dzielnika i przerwij, gdy go znajdziesz.
7. ★★ **NWD algorytmem Euklidesa** — ma 2300 lat i nadal działa.
8. ★★ **π z szeregu Leibniza** — suma ze zmiennym znakiem.
9. ★★★ **Pierwiastek przez bisekcję** — połów przedział, aż będzie wystarczająco mały.

## Podpowiedzi

- **cw1**: trzy gałęzie: `if x > 0`, `elif x < 0`, `else`. W każdej osobne `return`.
- **cw2**: `suma = 0`, pętla `for k in range(1, n + 1):`, na końcu `return suma` (bez wcięcia pętli!).
- **cw3**: jak suma, ale zacznij od 1 i mnóż. Dla n = 0 pętla nie wykona się ani razu i zostanie 1.
- **cw4**: najpierw `delta = b ** 2 - 4 * a * c`, potem trzy przypadki: `> 0`, `== 0`, w przeciwnym razie.
- **cw5**: przepisz pętlę z teorii, ale zamiast `print` użyj `return kroki`.
- **cw6**: najpierw `if n < 2: return False`. Potem `d = 2` i `while d * d <= n:`. Jeśli `n % d == 0`, od razu `return False`. Po pętli `return True`. Wystarczy sprawdzać do √n: gdy n = a·b, mniejszy czynnik nie przekracza √n.
- **cw7**: `while b != 0:`, a w środku nowe a to stare b, nowe b to `a % b`. Potrzebna zmienna pomocnicza `reszta = a % b`.
- **cw8**: k-ty wyraz (od k = 0) to `(-1) ** k / (2 * k + 1)`. Wynik pomnóż przez 4.
- **cw9**: `lewy = 0`, `prawy = max(a, 1)`. Dopóki `prawy - lewy > eps`: policz środek; jeśli `srodek ** 2 < a`, przesuń `lewy`, inaczej `prawy`.
