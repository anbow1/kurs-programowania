# Lekcja 05 — Rysunki i symulacje

Cel: rysujesz wielokąty, spirale i fraktale, robisz wykresy funkcji i liczysz
prawdopodobieństwa, rzucając kostką sto tysięcy razy.

## Teoria

### Żółw

Wyobraź sobie żółwia z pisakiem, który stoi w punkcie (0, 0) i patrzy w prawo.
Wydajesz mu polecenia, a on zostawia ślad.

```python uruchom
from rysuj import Zolw

zolw = Zolw()
for _ in range(4):
    zolw.naprzod(100)
    zolw.lewo(90)
```

Podkreślenie `_` w pętli oznacza „ta zmienna nie jest mi potrzebna”.

Polecenia żółwia:

| Polecenie | Co robi |
|---|---|
| `naprzod(100)`, `wstecz(50)` | idzie, rysując linię |
| `lewo(90)`, `prawo(30)` | obraca się o kąt w stopniach |
| `podnies()`, `opusc()` | przestaje i zaczyna rysować |
| `idz_do(x, y)` | przechodzi do punktu |
| `kolor("crimson")`, `grubosc(3)` | zmienia pisak |

### Ile się obrócić?

Chodząc dookoła wielokąta foremnego, żółw wykonuje razem jeden pełny obrót. Dlatego przy
n bokach każdy skręt to 360° / n. Skręcaj o inny kąt i… zobacz sam:

```python uruchom
from rysuj import Zolw

zolw = Zolw("crimson")
for i in range(90):
    zolw.naprzod(3 * i)
    zolw.lewo(91)
```

Zmień 91 na 89, 121 albo 144.

### Fraktal: rekurencja, którą widać

Drzewo to pień, z którego wyrastają dwa mniejsze drzewa. To zdanie jest definicją
rekurencyjną, więc da się je wprost przepisać na kod:

```python uruchom
from rysuj import Zolw

def drzewo(zolw, dlugosc):
    if dlugosc < 6:
        return
    zolw.naprzod(dlugosc)
    zolw.lewo(25)
    drzewo(zolw, dlugosc * 0.75)
    zolw.prawo(50)
    drzewo(zolw, dlugosc * 0.75)
    zolw.lewo(25)
    zolw.wstecz(dlugosc)

zolw = Zolw("seagreen", 1.5)
zolw.lewo(90)
drzewo(zolw, 60)
```

Zmień kąty 25 i 50 albo mnożnik 0.75. W ćwiczeniach czeka inny słynny fraktal:
krzywa Kocha, z której powstaje płatek śniegu.

### Wykresy funkcji

Wykres to po prostu dużo punktów połączonych liniami. Potrzebne są dwie listy: x-ów
i odpowiadających im y-ów.

```python uruchom
import math
from rysuj import wykres

xs = [k / 20 for k in range(-130, 131)]
wykres(xs, [math.sin(x) for x in xs], etykieta="sin x")
wykres(xs, [math.sin(x) + math.sin(3 * x) / 3 for x in xs], etykieta="+ sin 3x / 3")
```

Dodaj kolejny wyraz, `math.sin(5 * x) / 5`. Do czego zbliża się wykres?

### Losowość

```python uruchom
import random

random.randint(1, 6)
random.random()
random.choice(["orzeł", "reszka"])
[random.randint(1, 6) for _ in range(10)]
```

Uruchom kilka razy: za każdym razem wynik jest inny. `random.random()` daje
liczbę z przedziału ⟨0, 1). Gdy chcesz powtórzyć *te same* losowe liczby (np. żeby
sprawdzić program), ustaw **ziarno**: `losowe = random.Random(42)` i losuj przez
`losowe.randint(1, 6)`.

### Symulacja zamiast wzoru

Jakie jest prawdopodobieństwo, że suma dwóch kostek to 7? Można policzyć (6/36),
a można zagrać 100 000 razy:

```python uruchom
import random
from rysuj import slupki

ile = {suma: 0 for suma in range(2, 13)}
proby = 100_000
for _ in range(proby):
    suma = random.randint(1, 6) + random.randint(1, 6)
    ile[suma] += 1

slupki(list(ile), [n / proby for n in ile.values()])
print(ile[7] / proby, "≈", 6 / 36)
```

To **metoda Monte Carlo**. Działa także tam, gdzie wzoru nikt nie zna: w fizyce,
finansach i prognozie pogody. Błąd maleje jak 1/√n: żeby mieć o jedną
cyfrę więcej, trzeba 100 razy więcej prób.

<!-- widzet: monte-carlo -->

<!-- pytanie {"pytanie": "Symulacja z 10 000 prób ma błąd około 0,01. Ile prób potrzeba, żeby zmniejszyć błąd do około 0,001?", "odpowiedzi": ["20 000", "100 000", "1 000 000", "Nie da się"], "poprawna": 2, "wyjasnienie": "Błąd maleje jak 1/√n. Dziesięć razy mniejszy błąd wymaga 10² = 100 razy więcej prób."} -->

### Na komputerze

Poza przeglądarką dodaj na końcu `pokaz()` (`from rysuj import pokaz`): rysunek zapisze
się w pliku `rysunek.svg` i sam się otworzy. Rysujesz w innej lekcji? Skopiuj do jej katalogu plik `rysuj.py`.

## Ćwiczenia

1. ★ **Wielokąt foremny** — kąt obrotu zależy od liczby boków.
2. ★ **Spirala** — każdy krok dłuższy od poprzedniego.
3. ★★ **Tabela funkcji** — listy x-ów i y-ów do wykresu.
4. ★ **Rzuty kostką** — lista losowych liczb z ziarnem.
5. ★★ **π metodą Monte Carlo** — ile punktów wpada w ćwiartkę koła?
6. ★★ **Spacer losowy** — krok w lewo albo w prawo.
7. ★★★ **Paradoks urodzin** — ile osób wystarczy, żeby dwie miały urodziny tego samego dnia?
8. ★★★ **Krzywa Kocha** — fraktal rekurencyjny.

W każdym ćwiczeniu możesz pod swoją funkcją dopisać jej wywołanie, np.
`wielokat(Zolw(), 5, 100)`, i nacisnąć **Uruchom**, żeby zobaczyć rysunek.

## Podpowiedzi

- **cw1**: pętla `for _ in range(n)`, w środku `zolw.naprzod(bok)` i `zolw.lewo(360 / n)`.
- **cw2**: w k-tym kroku (k od 1 do n) idź naprzód o `krok * k`, potem skręć w lewo o `kat`.
- **cw3**: k-ty punkt: `od + k * (do - od) / (n - 1)` dla k od 0 do n − 1. Zwróć parę list: `return xs, ys`.
- **cw4**: `losowe = random.Random(ziarno)`, potem lista z `losowe.randint(1, 6)`.
- **cw5**: `x = losowe.random()`, `y = losowe.random()`. Punkt jest w ćwiartce koła, gdy `x * x + y * y <= 1`. Pole ćwiartki to π/4, więc wynik pomnóż przez 4.
- **cw6**: zacznij od `pozycje = [0]`. W każdym kroku dołóż `pozycje[-1] + losowe.choice([-1, 1])`.
- **cw7**: w jednej próbie wylosuj listę k dni (1–365). Powtórzenie jest wtedy, gdy `len(set(dni)) < k`. Policz, w jakiej części prób się zdarzyło.
- **cw8**: `if stopien == 0:` zwykły `naprzod`. W przeciwnym razie cztery wywołania `koch(zolw, dlugosc / 3, stopien - 1)`, a między nimi: lewo 60, prawo 120, lewo 60.
