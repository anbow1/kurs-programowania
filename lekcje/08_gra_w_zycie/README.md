# Lekcja 08 — Gra w życie (projekt)

Cel: budujesz cały program z ośmiu małych funkcji. Na końcu na ekranie coś się rusza, mnoży,
wędruje i umiera, chociaż w kodzie są tylko trzy proste zasady.

## Teoria

### Zasady

W 1970 roku matematyk John Conway wymyślił grę, w którą nikt nie gra. Jest plansza w kratkę.
Każde pole jest żywe albo martwe i ma ośmiu sąsiadów. Co krok **wszystkie pola naraz**
zmieniają się według zasad:

- żywe pole przeżywa, gdy ma 2 lub 3 żywych sąsiadów (mniej: samotność, więcej: tłok),
- martwe pole ożywa, gdy ma dokładnie 3 żywych sąsiadów,
- pozostałe pola są martwe.

To wszystko. Klikaj w pola, wybieraj wzory i patrz, co z tego wychodzi:

<!-- widzet: zycie -->

Taki program napiszesz za chwilę. Tym razem lekcja jest krótka, bo prawie wszystko już umiesz.
Nowe jest **składanie**.

### Jak zabrać się do czegoś większego

Nikt nie pisze całego programu naraz. Dzieli się go na kawałki tak małe, że każdy da się napisać i sprawdzić osobno:

| Kawałek | Pytanie, na które odpowiada | Ćwiczenie |
|---|---|---|
| dane | jak zapisać planszę? | 1, 2, 3 |
| jedno pole | ilu ma sąsiadów i co z nim będzie? | 4, 5 |
| jeden krok | jak wygląda cała następna plansza? | 6 |
| wiele kroków | jak wygląda film? | 7 |
| pytanie do programu | czy to się kiedyś powtórzy? | 8 |

Każda funkcja korzysta z poprzednich. Gdy coś nie działa w szóstej, a pięć pierwszych ma zielone testy,
wiesz, gdzie szukać. Rób więc ćwiczenia **po kolei**.

### Plansza to lista list

Wiersz to lista zer i jedynek, a plansza to lista wierszy, czyli macierz z lekcji 04.

```python uruchom
plansza = [
    [0, 1, 0],
    [0, 0, 1],
    [1, 1, 1],
]
plansza[1][2]
len(plansza), len(plansza[0])
```

`plansza[w][k]`: najpierw wiersz (liczony od góry), potem kolumna. Odwrotnie niż (x, y) w układzie współrzędnych.

### Pułapka: trzy razy ten sam wiersz

Pustą planszę kusi zrobić mnożeniem. Uruchom i przyjrzyj się wynikowi:

```python uruchom
zla = [[0] * 3] * 3
zla[0][0] = 1
zla
```

Zmieniło się jedno pole, a jedynki są trzy! `* 3` nie skopiowało wiersza, tylko wpisało trzy razy
**ten sam**. To pułapka „dwie nazwy, jedna lista” z lekcji 04. Potrzebna jest pętla, która za każdym
razem tworzy nowy wiersz.

### Plansza bez brzegów

Ilu sąsiadów ma pole w rogu? Żeby nie rozważać osobno rogów i krawędzi, **sklejamy brzegi**: kto wyjdzie
w prawo, wraca z lewej. Załatwia to reszta z dzielenia:

```python uruchom
kolumny = 5
[(k + 1) % kolumny for k in range(kolumny)]
[(k - 1) % kolumny for k in range(kolumny)]
```

W Pythonie `-1 % 5` to 4, więc działa to w obie strony. Matematyk powie, że gramy na **torusie**, czyli na
powierzchni obwarzanka: prostokąt zwijasz w rurkę, a rurkę w pierścień.

<!-- pytanie {"pytanie": "Plansza ma 10 wierszy (0–9). Który wiersz leży pod wierszem 9?", "odpowiedzi": ["10", "0", "8", "żadnego"], "poprawna": 1, "wyjasnienie": "(9 + 1) % 10 = 0. Dolny brzeg jest sklejony z górnym."} -->

### Wszystkie pola naraz

Gdyby zmieniać pola na tej samej planszy jedno po drugim, drugie pole liczyłoby sąsiadów już częściowo
z przyszłości. Dlatego następne pokolenie zapisuje się na **nowej** planszy, a stara tylko służy do odczytu.

### Film

`film` z modułu `rysuj` dostaje listę plansz i wyświetla je jedną po drugiej. Działa z każdą listą list,
nie tylko z grą w życie:

```python uruchom
from rysuj import film

klatki = []
for t in range(12):
    klatki.append([[1 if (w + k + t) % 4 == 0 else 0 for k in range(16)] for w in range(8)])

film(klatki, sekundy=0.15)
```

Po ćwiczeniu 7 zrobisz film z własnej symulacji. Otwórz potem **Piaskownicę**, wklej swoje funkcje i sprawdź inne wzory.
Na komputerze uruchom `python cwiczenia.py`: gotowa końcówka pliku pokaże film w terminalu.

### Po co komu taka gra

Trzy zasady, a zachowania planszy nie da się przewidzieć na skróty: trzeba ją policzyć krok po kroku. Co
więcej, udowodniono, że z żywych i martwych pól można zbudować **komputer**, który wykona dowolny program.
Podobnie bada się rozchodzenie pożarów, ruch uliczny i epidemie: proste zasady dla jednego pola, a potem symulacja.

## Ćwiczenia

1. ★ **Pusta plansza** — bez pułapki z tym samym wierszem.
2. ★ **Z rysunku na planszę** — `#` to życie.
3. ★ **Z planszy na rysunek** — w drugą stronę.
4. ★★ **Sąsiedzi** — ośmiu, także za brzegiem.
5. ★ **Zasada gry** — jedno pole, jedna decyzja.
6. ★★ **Następne pokolenie** — cała plansza naraz.
7. ★★ **Symulacja** — lista plansz, z której powstaje film.
8. ★★★ **Kiedy się powtórzy?** — słownik jako pamięć.

## Podpowiedzi

- **cw1**: `[[0] * kolumny for _ in range(wiersze)]`. Pętla po `range(wiersze)` za każdym obrotem tworzy nowy wiersz.
- **cw2**: `tekst.split("\n")` daje listę wierszy. Dla jednego wiersza: `[1 if znak == "#" else 0 for znak in wiersz]`.
- **cw3**: jeden wiersz to `"".join("#" if pole else "." for pole in wiersz)`. Wiersze połącz przez `"\n".join(...)`.
- **cw4**: dwie pętle po przesunięciach `for dw in (-1, 0, 1)` i `for dk in (-1, 0, 1)`. Pomiń parę (0, 0), a resztę dodawaj: `plansza[(w + dw) % wiersze][(k + dk) % kolumny]`.
- **cw5**: trzech sąsiadów daje zawsze 1. Dwóch: pole zostaje takie, jakie było. Każda inna liczba: 0.
- **cw6**: `nowa = pusta_plansza(...)`, potem dwie pętle po wszystkich polach. Sąsiadów licz na `plansza`, wynik zapisuj do `nowa`.
- **cw7**: zacznij od `plansze = [plansza]` i dokładaj `nastepne_pokolenie(plansze[-1])`.
- **cw8**: listy nie mogą być kluczami słownika, ale tekst może: użyj `na_tekst(plansza)`. Gdy zapis już jest w słowniku, odejmij numer, przy którym pojawił się pierwszy raz, od obecnego.
