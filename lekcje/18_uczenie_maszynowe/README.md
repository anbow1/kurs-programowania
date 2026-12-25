# Lekcja 18 — Jak uczy się maszyna

Cel: piszesz program, który sam znajduje wzór na podstawie przykładów. Wiesz, co naprawdę znaczy
„model się uczy”, i umiesz rozpoznać model, który tylko wykuł odpowiedzi na pamięć.

## Teoria

### Program bez reguł

Do tej pory to Ty wymyślasz regułę, a komputer ją wykonuje. A co, gdy reguły nie znasz? Oto wyniki sześciu
osób: ile godzin się uczyły i ile punktów dostały z testu.

```python uruchom
from rysuj import punkty

godziny = [1, 2, 3, 4, 5, 6]
wyniki = [3, 4, 8, 9, 12, 12]

punkty(godziny, wyniki, rozmiar=6)
```

Widać, że punkty układają się mniej więcej wzdłuż prostej. **Uczenie maszynowe** to szukanie takiego wzoru
przez program. Potrzebne są trzy rzeczy:

1. **Model**: wzór z nieznanymi liczbami. Tu y = a·x + b. Liczby a i b to **parametry**.
2. **Błąd**: jedna liczba, która mówi, jak bardzo model się myli.
3. **Sposób poprawiania** parametrów, żeby błąd malał.

### Błąd: jedna liczba na całą prostą

Weźmy na próbę prostą y = 2,5x. Dla każdej osoby liczymy różnicę między tym, co mówi prosta, a prawdą:

```python uruchom
suma = 0
for x, y in zip(godziny, wyniki):
    roznica = 2.5 * x - y
    suma += roznica ** 2
    print(f"{x} h: model {2.5 * x}, naprawdę {y}, różnica {roznica}")
suma / len(godziny)
```

Różnice podnosimy do **kwadratu**, żeby plusy nie znosiły się z minusami, a duże pomyłki bolały bardziej niż
małe. Średnia tych kwadratów to **średni błąd kwadratowy**.

Spróbuj teraz samodzielnie znaleźć najlepszą prostą. Zanim naciśniesz „1000 kroków”, zapisz swój najlepszy wynik:

<!-- widzet: regresja -->

### W dół zbocza

Skąd program wie, w którą stronę przesunąć a i b? Z **pochodnej**. Na początek jedna zmienna: szukamy najniższego
punktu funkcji f(x) = (x − 3)². Pochodna to f′(x) = 2(x − 3).

- Pochodna dodatnia: funkcja rośnie w prawo, więc w dół idzie się **w lewo**.
- Pochodna ujemna: odwrotnie.

W obu przypadkach wystarczy odjąć pochodną. Mały mnożnik, **tempo uczenia**, pilnuje, żeby kroki nie były za długie:

x ← x − tempo · f′(x)

```python uruchom
x = 0
for krok in range(8):
    pochodna = 2 * (x - 3)
    x = x - 0.3 * pochodna
    print(krok + 1, round(x, 4))
```

Program nie rozwiązał żadnego równania, tylko schodził ze zbocza, a i tak doszedł do 3. To **spadek gradientu**.
Zmień 0,3 na 1,1 i uruchom ponownie. Potem pobaw się kulką:

<!-- widzet: spadek -->

Dwie rzeczy warto zapamiętać: za duże tempo wyrzuca z doliny, a dojście na dno doliny nie znaczy, że to
dno **najgłębsze**.

<!-- pytanie {"pytanie": "W punkcie x = 5 pochodna błędu wynosi −4, a tempo to 0,1. Dokąd prowadzi krok?", "odpowiedzi": ["4,6", "5,4", "1", "5"], "poprawna": 1, "wyjasnienie": "5 − 0,1 · (−4) = 5,4. Błąd maleje w prawo, więc idziemy w prawo."} -->

### Dwa parametry naraz

Błąd prostej zależy od dwóch liczb: a oraz b. Liczymy więc dwie pochodne. Licząc pochodną po a, traktujemy
b jak zwykłą stałą, i na odwrót. Dla jednego punktu błąd to (a·x + b − y)², więc:

- pochodna po a: 2 · (a·x + b − y) · x
- pochodna po b: 2 · (a·x + b − y)

Dla wszystkich punktów bierzemy średnią. Taka para pochodnych nazywa się **gradientem** i pokazuje kierunek
najszybszego wzrostu. My idziemy w przeciwnym. W ćwiczeniach 2 i 3 napiszesz to w Pythonie i dostaniesz
dokładnie tę prostą, którą znalazł widżet.

### Zrozumieć czy wykuć

Czy mały błąd oznacza dobry model? Porównajmy prostą z modelem, który niczego nie uogólnia: pamięta
wszystkie przykłady i zwraca odpowiedź **najbliższego**.

```python uruchom
import random

losowe = random.Random(1)
dane = []
for _ in range(40):
    x = losowe.uniform(0, 10)
    dane.append((x, 2 * x + 1 + losowe.gauss(0, 3)))   # prosta plus przypadkowe zakłócenia

uczace, testowe = dane[:30], dane[30:]

def prosta(x):
    return 2 * x + 1

def pamiec(x):
    return min(uczace, key=lambda para: abs(para[0] - x))[1]

def blad(model, pary):
    return round(sum((model(x) - y) ** 2 for x, y in pary) / len(pary), 1)

print("prosta: ", blad(prosta, uczace), "na znanych,", blad(prosta, testowe), "na nowych")
print("pamięć: ", blad(pamiec, uczace), "na znanych,", blad(pamiec, testowe), "na nowych")
```

Na znanych przykładach pamięć jest bezbłędna. Na nowych przegrywa, bo razem z regułą zapamiętała też
przypadkowe zakłócenia. To **przeuczenie** (ang. *overfitting*). Znasz je ze szkoły: ktoś wykuł odpowiedzi z zeszłorocznego
sprawdzianu i oblewa tegoroczny.

Stąd żelazna zasada: część danych **odkładasz** i nie pokazujesz modelowi podczas uczenia. Dopiero wynik na
nich mówi, ile model jest wart.

### Neuron

Nie każda odpowiedź jest liczbą. „Czy ta osoba zda?” to pytanie na tak lub nie. Przydałoby się
prawdopodobieństwo, czyli coś między 0 a 1. Ściska do tego przedziału funkcja **sigmoidalna**:

σ(z) = 1 / (1 + e^(−z))

```python uruchom
import math
from rysuj import wykres

def sigmoida(z):
    return 1 / (1 + math.exp(-z))

zety = [k / 10 for k in range(-60, 61)]
wykres(zety, [sigmoida(z) for z in zety], etykieta="σ(z)")
```

**Sztuczny neuron** mnoży każde wejście przez jego **wagę**, dodaje b i przepuszcza sumę przez taką funkcję:

p = σ(w₁·x₁ + w₂·x₂ + … + b)

Suma w środku to iloczyn skalarny z lekcji 04. Nazwa pochodzi od komórek nerwowych, ale to tylko daleka
analogia: tu nie ma nic poza mnożeniem, dodawaniem i jedną funkcją. Uczy się go tak samo jak prostej: błąd, pochodna, mały krok w dół.

### Od neuronu do sieci

Jeden neuron dzieli płaszczyznę jedną prostą: po jednej stronie „tak”, po drugiej „nie”. Dlatego nie nauczy się nawet
czegoś tak prostego jak „**albo** jedno, **albo** drugie”. Trzy neurony już tak, jeśli wyjścia dwóch pierwszych
są wejściami trzeciego:

```python uruchom
def neuron(wagi, b, wejscia):
    return sigmoida(sum(w * x for w, x in zip(wagi, wejscia)) + b)

def siec(x1, x2):
    lub = neuron([20, 20], -10, [x1, x2])
    oba = neuron([20, 20], -30, [x1, x2])
    return neuron([20, -20], -10, [lub, oba])    # „lub”, ale nie „oba”

for x1 in (0, 1):
    for x2 in (0, 1):
        print(x1, x2, round(siec(x1, x2), 3))
```

**Sieć neuronowa** to takie warstwy jedna za drugą, czyli po prostu złożenie funkcji z lekcji 03. Tutaj dziewięć
parametrów dobrał człowiek. W prawdziwych sieciach są ich miliony lub miliardy i znajduje je spadek gradientu. Pochodną po
każdym parametrze liczy się wzorem na pochodną funkcji złożonej, od ostatniej warstwy do pierwszej (*propagacja wsteczna*).

### Co z tego wynika

- Model językowy z następnej lekcji uczy się dokładnie w ten sposób. Jego błąd to zaskoczenie następnym słowem.
- Model zna świat tylko z przykładów. Gdy są błędne albo jednostronne, taki będzie i on. Sztandarowy przypadek:
  program do wstępnej oceny kandydatów uczony na dawnych decyzjach powtarza dawne uprzedzenia.
- Poza zakresem przykładów wynik jest zgadywaniem. Nasza prosta obiecuje 41 punktów po 20 godzinach nauki, chociaż
  w teście można zdobyć 15.

## Ćwiczenia

1. ★ **Średni błąd** — jedna liczba, która ocenia prostą.
2. ★★ **Gradient** — dwie pochodne ze wzorów z teorii.
3. ★★ **Nauka prostej** — tysiące małych kroków w dół.
4. ★ **Model z samej pamięci** — najbliższy znany przykład.
5. ★★ **Dane uczące i testowe** — losowy, ale powtarzalny podział.
6. ★ **Neuron** — iloczyn skalarny i sigmoida.
7. ★★★ **Nauka neuronu** — ta sama metoda, nowy model.

## Podpowiedzi

- **cw1**: `sum((a * x + b - y) ** 2 for x, y in zip(xs, ys)) / len(xs)`.
- **cw2**: najpierw lista błędów: `bledy = [a * x + b - y for x, y in zip(xs, ys)]`. Pochodna po b to średnia z `2 * blad`, a po a średnia z `2 * blad * x`. Funkcja zwraca parę: `return po_a, po_b`.
- **cw3**: w każdym obrocie pętli **raz** wywołaj `gradient(a, b, xs, ys)`, a potem zmień obie liczby. Gdyby najpierw zmienić a, a potem liczyć pochodną po b, wyszłoby coś innego.
- **cw4**: jak szukanie najmniejszego elementu, tylko porównujesz `abs(xi - x)`, a zapamiętujesz `yi`.
- **cw5**: `random.Random(ziarno).shuffle(kopia)` tasuje listę w miejscu, dlatego potrzebna jest kopia: `kopia = list(dane)`. Testowe to `kopia[:ile_testowych]`, uczące to reszta.
- **cw6**: iloczyn skalarny liczy `sum(w * x for w, x in zip(wagi, wejscia))`. Dodaj b i wstaw do `1 / (1 + math.exp(-z))`.
- **cw7**: w pętli: 1) `bledy = [neuron(wagi, b, x) - y for x, y in zip(przyklady, odpowiedzi)]`, 2) nowe wagi: dla każdego j odejmij `tempo` razy średnią z `blad * x[j]`, 3) b: odejmij `tempo` razy średnią błędów. Długość listy wag to `len(przyklady[0])`.
