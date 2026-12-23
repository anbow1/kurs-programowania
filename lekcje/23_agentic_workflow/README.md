# Lekcja 23 — Agentic workflow: jak budować z agentami

Cel: zamieniasz pomysł w specyfikację, plan i małe sprawdzalne kroki, wiesz, kiedy
puścić kilku agentów naraz, a kiedy zatrzymać się i spojrzeć samodzielnie.

## Teoria

### Od podpowiedzi do zespołu

| Poziom | Jak to wygląda | Kto prowadzi |
|---|---|---|
| podpowiadanie | edytor dokańcza linijkę | Ty, znak po znaku |
| czat | pytasz, kopiujesz odpowiedź | Ty, fragment po fragmencie |
| agent | „zrób X, sprawdź testami” | Ty wyznaczasz cel, on wykonuje kroki |
| wielu agentów | podział pracy, praca równoległa | Ty jak architekt: cele, granice, odbiór |

Im wyżej, tym mniej liczy się szybkie pisanie kodu, a bardziej: jasne określenie celu,
podział problemu i **sprawdzanie**. Na wyższych poziomach dalej trzeba rozumieć kod,
inaczej nie wiadomo, co się odbiera.

### Dlaczego długie łańcuchy się sypią

Załóżmy, że agent wykonuje każdy krok poprawnie z prawdopodobieństwem 95%. Brzmi świetnie.
Ile wynosi szansa, że bez pomyłki przejdzie 20 kroków?

```python uruchom
0.95 ** 20

from rysuj import wykres
kroki = list(range(1, 51))
wykres(kroki, [0.95 ** n for n in kroki], etykieta="95% na krok")
wykres(kroki, [0.99 ** n for n in kroki], etykieta="99% na krok")
```

Tylko 36%. To ciąg geometryczny i maleje szybko. A teraz dodajmy **sprawdzenie** po każdym kroku: gdy
test wykryje błąd, agent próbuje jeszcze raz. Szansa, że krok uda się w najwyżej trzech
próbach, to 1 − 0,05³ = 0,999875:

```python uruchom
krok = 1 - (1 - 0.95) ** 3
krok
krok ** 20
```

Z 36% robi się 99,75%. (Zakładamy, że próby są niezależne, a test zawsze wykrywa błąd. W życiu
jest gorzej, ale wniosek zostaje.) Oto cała filozofia tej lekcji w jednym zdaniu:
**małe kroki i sprawdzenie po każdym z nich**.

### Cykl pracy

1. **Specyfikacja**: co ma powstać i po czym poznam, że działa.
2. **Plan**: agent czyta projekt i proponuje kroki. Ty go poprawiasz. To najtańszy moment na zmianę zdania.
3. **Mały krok**: jedna rzecz naraz, na osobnej gałęzi gita.
4. **Sprawdzenie**: testy, linter, uruchomienie i obejrzenie efektu.
5. **Przegląd**: czytasz `git diff`. Pytasz o każdą linię, której nie rozumiesz.
6. **Commit** i powrót do punktu 3.

### Specyfikacja, która działa

Porównaj:

> Zrób grę w węża.

> **Cel:** gra w węża w terminalu, Python, bez dodatkowych bibliotek.
> **Wejście:** klawisze WASD.
> **Wyjście:** plansza 20×10 rysowana po każdym ruchu, wynik u góry.
> **Kryteria:** wąż rośnie po zjedzeniu jabłka; uderzenie w ścianę lub siebie kończy grę; jabłko
> nigdy nie pojawia się na wężu; logika ruchu ma testy i nie zależy od rysowania.
> **Poza zakresem:** kolory, dźwięk, zapis wyników.

Druga wersja ma **kryteria**, które można sprawdzić, i **granice**, które chronią przed
dodawaniem wszystkiego naraz. Jeśli nie umiesz jej napisać, to znak, że sam pomysł nie jest jeszcze
gotowy. Możesz poprosić agenta, żeby zadał Ci pytania i pomógł ją doprecyzować.

### Daj agentowi sprawdzian

Agent kończy, gdy praca *wygląda* na skończoną. Jeśli może uruchomić coś, co mówi „tak”
albo „nie”, sam zamknie pętlę: zmieni, uruchomi, przeczyta błąd, poprawi. Dlatego:

- najpierw testy opisujące oczekiwane zachowanie, potem kod,
- polecenie testów w `AGENTS.md` / `CLAUDE.md` (lekcja 22),
- na koniec proś o **dowód**: jakie polecenie zostało uruchomione i co wypisało.

I uważaj na skrót: agent, który nie umie naprawić kodu, może „naprawić” test. Usunięta asercja albo
dopisane `skip` to sygnał alarmowy. W ćwiczeniu 5 napiszesz wykrywacz.

### Pięć wzorców

| Wzorzec | Na czym polega | Przykład |
|---|---|---|
| **łańcuch** | wynik jednego kroku jest wejściem następnego | plan → kod → dokumentacja |
| **rozdzielnia** | najpierw rozpoznaj rodzaj zadania | błąd, pytanie i nowa funkcja idą różnymi ścieżkami |
| **równoległość** | niezależne części naraz albo to samo kilka razy i głosowanie | trzy moduły; pięć prób tego samego zadania |
| **kierownik i wykonawcy** | jeden agent dzieli pracę i skleja wyniki | przegląd 40 plików |
| **autor i recenzent** | jeden tworzy, drugi ocenia według kryteriów, aż będzie dobrze | kod i jego przegląd |

Zawsze zaczynaj od najprostszego. Jeśli wystarczy jedno pytanie do modelu, nie buduj zespołu agentów.

Recenzent powinien pracować w **świeżym kontekście**: nie widział rozmowy, w której powstał
kod, więc nie powtarza jej założeń.

### Praca równoległa i ścieżka krytyczna

Czterech agentów nie zrobi projektu cztery razy szybciej, bo część zadań musi na siebie
czekać. Zadania i zależności to graf z lekcji 20. Najkrótszy możliwy czas wyznacza
**najdłuższy łańcuch** zadań zależnych od siebie, czyli ścieżka krytyczna. Sprawdź:

<!-- widzet: planista -->

<!-- pytanie {"pytanie": "Projekt: A (2 h) → B (3 h) → D (1 h) oraz A → C (1 h) → D. Jaki jest najkrótszy czas przy nieograniczonej liczbie agentów?", "odpowiedzi": ["7 h", "6 h", "4 h", "3 h"], "poprawna": 1, "wyjasnienie": "Najdłuższa ścieżka to A–B–D: 2 + 3 + 1 = 6 h. C zmieści się obok B."} -->

Żeby równolegli agenci nie nadpisywali sobie plików, każdy pracuje we własnej kopii
katalogu na osobnej gałęzi (`git worktree add ../projekt-b nazwa-galezi`), a wyniki
scala się na końcu.

### Kiedy decyduje człowiek

Zadaj dwa pytania: **czy da się to cofnąć?** i **kto to zobaczy?**

- Odwracalne i lokalne (edycja pliku w gicie, testy): agent działa sam.
- Nieodwracalne (usunięcie danych) albo wychodzące na zewnątrz (e-mail, publikacja,
  płatność): zawsze człowiek.

### Jak czytać kod od agenta

1. Czy robi to, o co chodziło, i **tylko** to? Czy nie zmienił czegoś przy okazji?
2. Przypadki brzegowe: zero, pusto, liczba ujemna, bardzo dużo.
3. Czy testy naprawdę sprawdzają zachowanie, czy tylko przechodzą?
4. Czy użyte funkcje i biblioteki istnieją? (Zmyślone nazwy pakietów bywają pułapką: ktoś mógł
   pod taką nazwą umieścić złośliwy kod.)
5. Czy umiesz wyjaśnić każdą linię? Jeśli nie, to jeszcze nie jest skończone.

### Uczenie się z agentem

Na tym etapie Twoim celem jest umiejętność, a nie gotowy program. Dlatego:

- najpierw 15 minut samodzielnej próby, dopiero potem pytanie,
- proś o pytania naprowadzające i wyjaśnienia, nie o gotowca,
- po dostaniu kodu zamknij okno i napisz go z pamięci,
- poproś: „podaj mi trzy podobne zadania, każde trochę trudniejsze”.

### Projekt końcowy

Wybierz coś, co Cię ciekawi: gra w życie, solver sudoku, symulator epidemii, kalkulator
macierzy, generator labiryntów. Potem:

1. napisz specyfikację według wzoru wyżej (sprawdzi ją ćwiczenie 2),
2. narysuj graf zadań i znajdź ścieżkę krytyczną,
3. napisz testy najważniejszej funkcji,
4. zbuduj resztę małymi krokami: samodzielnie albo z agentem (zasady wieku: lekcja 16),
5. pokaż komuś i wytłumacz, jak działa. Tłumaczenie to najlepszy test zrozumienia.

Mniejsze projekty zmieszczą się w Piaskownicy w tej aplikacji.

## Ćwiczenia

1. ★ **Szansa na sukces** — matematyka łańcucha z powtórkami.
2. ★★ **Kontrola specyfikacji** — czego w niej brakuje?
3. ★★ **Autor i recenzent** — pętla poprawek z limitem.
4. ★★ **Kto decyduje?** — reguła dla akcji agenta.
5. ★★ **Wykrywacz oszukanych testów** — analiza zmian w kodzie.
6. ★★ **Głosowanie** — wiele prób, jedna odpowiedź.
7. ★★★ **Fale pracy** — co można robić równolegle?
8. ★★★ **Ścieżka krytyczna** — najkrótszy możliwy czas projektu.

## Podpowiedzi

- **cw1**: jeden krok udaje się z prawdopodobieństwem `1 - (1 - p) ** proby`. Całość to potęga tego wyniku.
- **cw2**: dla każdej sekcji sprawdź, czy któraś linia zaczyna się od `f"{sekcja}:"` i ma coś po dwukropku. `linia.partition(":")` dzieli na trzy części. Porównuj małymi literami.
- **cw3**: `uwagi = []`, potem pętla po numerach prób od 1. `kod = autor(uwagi)`, `uwagi = recenzent(kod)`. Puste uwagi → zwróć `(kod, numer)`.
- **cw4**: ułóż warunki od najgroźniejszego: jeśli coś jest nieodwracalne lub widoczne na zewnątrz, dalsze pytania nie mają znaczenia.
- **cw5**: interesują Cię linie zaczynające się od `-` (usunięte) i `+` (dodane), ale nie nagłówki `---` i `+++`. Usunięta linia z `assert` jest podejrzana, gdy ta sama treść nie wraca w dodanych.
- **cw6**: `collections.Counter(odpowiedzi).most_common()` zwraca pary (odpowiedź, liczba) od najczęstszej. Remis: dwie pierwsze liczby są równe.
- **cw7**: powtarzaj: fala = zadania, których wszystkie zależności są już zrobione. Pusta fala, a coś zostało → cykl → `ValueError`.
- **cw8**: rekurencja: `koniec(z) = czasy[z] + max(koniec(p) for p in poprzednicy)`, a bez poprzedników samo `czasy[z]`. Zapamiętuj wyniki w słowniku. Odpowiedź to maksimum po wszystkich zadaniach.
