# Przewodnik dla prowadzących

Kurs zakłada matematykę na poziomie liceum (funkcje, ciągi, potęgi, odrobina wektorów
i prawdopodobieństwa) i **zero** doświadczenia z programowaniem.

## Zanim zaczniecie

- **Sprzęt**: komputer z aktualnym Chrome, Edge, Firefoksem lub Safari. Pierwsze otwarcie pobiera
  ok. 12 MB, lekcja z pandas dodatkowo kilka. Potem strona działa offline.
- **Bez internetu**: pobierz `kurs-offline.html` (odnośnik na dole strony startowej) i skopiuj na dysk każdego
  komputera. Otwiera się dwuklikiem. Postęp jest osobny dla strony i dla pliku; przenosi go eksport i import.
  Nie zmieniaj nazwy ani miejsca pliku w trakcie kursu, bo część przeglądarek zapisuje postęp dla konkretnego pliku.
- **Klawiatura**: programowanie na telefonie jest możliwe, ale męczące. Telefon zostawcie na teorię i quizy.
- **Postęp** zapisuje się w przeglądarce na danym komputerze. Na wspólnych komputerach niech każda
  osoba używa własnego profilu przeglądarki albo na koniec zajęć kliknie „Eksportuj postęp”, a na początku
  następnych „Importuj postęp”. Tryb prywatny kasuje postęp po zamknięciu okna.
- **Prywatność**: aplikacja niczego nie wysyła. Nie ma kont, statystyk ani ciasteczek śledzących.

## Wiek a narzędzia AI

Cały kurs, także część o agentach, działa bez kont i bez kluczy: model językowy w ćwiczeniach
to atrapa. Jeśli chcecie pokazać prawdziwe narzędzia:

- Konta Claude (claude.ai, Claude Code, konsola API) są dla osób, które mają **co najmniej 18 lat**.
  Inni dostawcy mają własne limity i wymagania co do zgody rodziców. Sprawdźcie aktualny regulamin.
- Młodszym osobom pokazujcie pracę agenta na ekranie prowadzącego, z jego konta. Bez udostępniania loginu.
- Bez danych osobowych uczniów w poleceniach.

## Plan

Jedna lekcja to zwykle 60–120 minut, całość ok. 37 godzin (z lekcjami dodatkowymi 42). Liczcie z zapasem: tempo w grupie bywa
bardzo różne.

| Część | Lekcje | Czas | Po tej części uczeń… |
|---|---|---|---|
| Python od zera | 01–08 | ok. 12 h | rysuje fraktale, zna podstawowe algorytmy i ma za sobą pierwszy większy program |
| Dane | 09–11 | ok. 4,5 h | zadaje pytania tabelom i bazom |
| Warsztat | 12, 14 (dodatkowe: 13, 15, 16) | ok. 3 h (dodatkowe 4,5 h) | rozumie terminal, git i testy |
| Jak działa AI | 17–24 | ok. 12,5 h | wie, skąd model bierze swoje parametry i co dzieje się między pytaniem a odpowiedzią modelu |
| Programowanie z agentami | 25–27 | ok. 5 h | potrafi zlecić pracę agentowi i ją odebrać |

**Krótsza ścieżka** (ok. 23 godziny, do agentów bez warsztatu): 01–05, 07, 09, 14, 17, 18, 19, 22, 23, 25, 26.
Przy okazji lekcji 07 wyjaśnijcie schemat Hornera z lekcji 06, bo przydaje się w ćwiczeniu 6.

Lekcje 13, 15 i 16 są oznaczone jako **dodatkowe**: opisują narzędzia instalowane na komputerze, które sensu nabierają
dopiero przy własnym projekcie. Mapa kursu proponuje je na samym końcu.

**Dwa miejsca, w których warto zwolnić:** lekcja 07 (klasy to nowy sposób myślenia, nie tylko nowa składnia) i lekcja 18
(dwie pochodne naraz). Lekcja 08 to projekt: dobrze wypada w parach, z pokazem filmów na koniec.

## Przebieg zajęć, który się sprawdza

1. **5 minut**: zagadka na tablicy, którą lekcja rozwiąże („Ile kroków potrzebuje 27, żeby dojść do 1?”).
2. **25 minut**: teoria samodzielnie lub w parach. Zasada: przed każdym „Uruchom” zgadnij wynik.
3. **40 minut**: ćwiczenia. Gwiazdki: ★ każdy, ★★ większość, ★★★ dla chętnych. Nie trzeba robić wszystkich.
4. **10 minut**: dwie osoby pokazują różne rozwiązania tego samego zadania.
5. **Quiz** w domu, najlepiej dzień później.

Gdy ktoś utknie: „Krok po kroku” → „Podpowiedź” → rozmowa z kimś obok → „Rozwiązanie”,
a potem napisanie go z pamięci.

## Projekt końcowy

Opis jest w lekcji 26. Proponowane kryteria: jasna specyfikacja (25%), działający program z testami (35%),
historia małych commitów (15%), wyjaśnienie własnego kodu na żywo (25%). Ostatni punkt sprawdza
zrozumienie niezależnie od tego, ile pomagała AI.
