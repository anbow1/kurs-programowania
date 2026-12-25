# Lekcja 19 — Jak działa model językowy

Cel: budujesz od zera miniaturowy model językowy, rozumiesz tokeny, temperaturę
i okno kontekstu oraz wiesz, dlaczego AI potrafi pewnym tonem napisać nieprawdę.

## Teoria

### Jedno zadanie: zgadnij, co dalej

Modele językowe, na których działają asystenci tacy jak Claude, ChatGPT czy Gemini, robią w
gruncie rzeczy jedno: dla podanego początku tekstu liczą **prawdopodobieństwo każdego
możliwego następnego kawałka**. Potem jeden kawałek się wybiera, dopisuje i liczy od nowa.
Z tej jednej pętli powstają odpowiedzi, wiersze i programy.

Na przykład: *Ala ma…* → „kota” 61%, „psa” 14%, „dość” 3%, … (liczby zmyślone dla ilustracji)

To prawdopodobieństwo warunkowe: P(następny | dotychczasowy tekst). Prawdziwy model
liczy je siecią neuronową o miliardach parametrów, uczoną tak jak w lekcji 18: błędem jest zaskoczenie
prawdziwym następnym słowem, a każdy krok uczenia trochę je zmniejsza. My zaczniemy od zwykłego zliczania.

### Najprostszy model: bigramy

Policzmy w tekście, jakie słowo występuje **po** jakim. Stąd od razu mamy
prawdopodobieństwa: jeśli po „ma” trzy razy było „kota” i raz „psa”, to
P(kota | ma) = 3/4.

```python uruchom
import random

tekst = """ala ma kota kot ma ale ala ma psa pies ma ale
kot goni psa pies goni kota ala lubi kota kot lubi ale"""
slowa = tekst.split()

nastepniki = {}
for a, b in zip(slowa, slowa[1:]):
    nastepniki.setdefault(a, []).append(b)
nastepniki["ma"]

slowo = "ala"
zdanie = [slowo]
for _ in range(10):
    slowo = random.choice(nastepniki.get(slowo, slowa))
    zdanie.append(slowo)
print(" ".join(zdanie))
```

Uruchom kilka razy. Wychodzą zdania, których nie było w tekście, i czasem mają
sens. A to tylko tabela zliczeń, która pamięta **jedno** słowo wstecz.

Duże modele różnią się skalą, nie zadaniem: biorą pod uwagę setki tysięcy słów
wstecz i zamiast tabeli mają sieć, która uogólnia na zdania, jakich nigdy nie widziała.

### Tokeny

Model nie czyta liter ani całych słów, tylko **tokeny**: częste kawałki tekstu.
Słowo „kot” to może być jeden token, a „najniebezpieczniejszy” kilka. Skutki, które widać
na co dzień:

- limit i cena korzystania z modelu przez API liczone są w tokenach,
- polski tekst zwykle zajmuje więcej tokenów niż angielski o tej samej treści,
- modele potrafią się pomylić w pytaniach o litery („ile r jest w tym słowie?”), bo liter wprost nie widzą.

### Softmax: z punktów na prawdopodobieństwa

Sieć przypisuje każdemu tokenowi „punkty” (ang. *logits*), czyli dowolne liczby
rzeczywiste. Prawdopodobieństwa muszą być dodatnie i sumować się do 1. Zamienia je
funkcja **softmax**:

pᵢ = e^(zᵢ / T) / Σⱼ e^(zⱼ / T)

```python uruchom
import math

def softmax(punkty, T=1.0):
    wagi = [math.exp(z / T) for z in punkty]
    suma = sum(wagi)
    return [round(w / suma, 3) for w in wagi]

softmax([3, 1, 0])
softmax([3, 1, 0], T=0.3)
softmax([3, 1, 0], T=5)
```

T to **temperatura**. Mała: prawie zawsze wygrywa faworyt. Duża: wybór jest
bardziej losowy i zaskakujący. Pobaw się suwakiem:

<!-- widzet: temperatura -->

W wielu API temperaturę da się ustawić, ale nie zawsze: najnowsze modele Claude już nie
przyjmują tego parametru i same decydują, jak wybierać.

<!-- pytanie {"pytanie": "Co się dzieje z rozkładem softmax, gdy T dąży do 0?", "odpowiedzi": ["Wszystkie opcje stają się równie prawdopodobne", "Cały rozkład skupia się na opcji z największą liczbą punktów", "Prawdopodobieństwa stają się ujemne", "Nic się nie zmienia"], "poprawna": 1, "wyjasnienie": "Różnice zᵢ/T rosną bez ograniczeń, więc e do potęgi największej z nich dominuje sumę. W granicy model zawsze wybiera faworyta."} -->

### Okno kontekstu

Model nie ma pamięci między rozmowami. Widzi tylko to, co jest teraz w **oknie kontekstu**:
instrukcje, całą dotychczasową rozmowę i wklejone pliki. Okno jest skończone (w dużych modelach
setki tysięcy, a nawet milion tokenów). To, co się nie zmieści, trzeba streścić albo
pominąć. Zapamiętaj to pojęcie: w lekcjach 21 i 25 cała sztuka polega na tym, co włożyć do okna.

### Skąd się biorą zmyślenia

Model wybiera kontynuację **prawdopodobną**, a nie sprawdzoną. Zapytany o książkę,
która nie istnieje, może podać autora, rok i wydawnictwo, bo tak wyglądają typowe
odpowiedzi na takie pytania. To tzw. *halucynacja*. Co z tym robić:

- sprawdzaj fakty, liczby, cytaty i linki u źródła,
- daj modelowi źródło i każ odpowiadać na jego podstawie (lekcja 21),
- daj modelowi narzędzia: kalkulator, wyszukiwarkę, możliwość uruchomienia kodu (lekcja 22),
- przy kodzie: **uruchom i przetestuj**. Test nie da się nabrać na pewny ton (lekcje 25 i 26).

### Jak pytać, żeby dostać dobrą odpowiedź

1. **Kontekst**: kim jesteś, co już wiesz, do czego to potrzebne.
2. **Konkret**: zamiast „pomóż z funkcją” napisz, co ma robić, dla jakich danych i co jest nie tak.
3. **Forma**: długość, format, przykład oczekiwanego wyniku.
4. **Sprawdzenie**: „pokaż, jak to zweryfikować”, „jakie są przypadki brzegowe?”.

Porównaj: *„Zrób mi zadanie z pętli”* oraz *„Uczę się pętli w Pythonie, umiem for i if. Nie dawaj
gotowego rozwiązania: zadaj mi pytanie, które naprowadzi mnie na błąd w tym kodzie: …”*.
Drugie polecenie uczy.

### Zasady bezpiecznego korzystania

- **Dane osobowe** (adres, numery, zdjęcia, cudze wiadomości) i hasła nie trafiają do czatu.
- **Wiek.** Serwisy mają limity. Konsumenckie usługi Anthropic (m.in. claude.ai) są od **18 lat**,
  inne mają własne regulaminy. Ten kurs celowo nie wymaga żadnego konta: wszystko, co
  potrzebne, działa w tej stronie.
- **Uczciwość.** Nie podpisuj cudzej pracy jako własnej, także pracy AI. Pytaj w szkole, co wolno.
- **Odpowiedzialność** za wynik zawsze ma człowiek, który go używa.

## Ćwiczenia

1. ★ **Pary słów** — zlicz, co po czym występuje.
2. ★ **Prawdopodobieństwa** — ze zliczeń na ułamki.
3. ★★ **Softmax z temperaturą** — wzór na kod.
4. ★★ **Losowanie z rozkładu** — dystrybuanta w praktyce.
5. ★★ **Generator tekstu** — pętla, w której działa każdy model językowy.
6. ★★★ **Jak dobry jest model?** — perpleksja, czyli miara zaskoczenia.
7. ★★ **Przycinanie kontekstu** — co zostawić, gdy okno jest za małe.

## Podpowiedzi

- **cw1**: `zip(slowa, slowa[1:])` daje pary sąsiadów. Słownik w słowniku: `licznik.setdefault(a, {})` zwraca (i w razie potrzeby tworzy) wewnętrzny słownik.
- **cw2**: suma to `sum(zliczenia.values())`. Nowy słownik: `{slowo: ile / suma for slowo, ile in zliczenia.items()}`.
- **cw3**: przed `math.exp` odejmij od wszystkich punktów największy: `math.exp((z - najwiekszy) / T)`. Wynik matematycznie się nie zmieni (sprawdź!), a unikniesz przepełnienia dla dużych liczb.
- **cw4**: idź po parach i dodawaj prawdopodobieństwa do `suma`. Gdy `los < suma`, zwróć bieżące słowo. Po pętli zwróć ostatnie słowo: suma bywa równa 0.9999999.
- **cw5**: w pętli: jeśli słowa nie ma w `model`, przerwij. Inaczej `wybierz(model[slowo], losowe.random())`, dopisz i idź dalej.
- **cw6**: perpleksja = exp(−średnia z ln P). Zbierz `math.log(p)` dla każdej pary. Gdy `p` wynosi 0 (pary nie ma w modelu), zwróć `math.inf`.
- **cw7**: idź po wiadomościach **od końca** i dodawaj, dopóki się mieszczą. Instrukcję systemową policz na początku. Na końcu odwróć kolejność.
