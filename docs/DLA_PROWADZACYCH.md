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

Jedna lekcja to zwykle 60–120 minut, całość ok. 36 godzin. Liczcie z zapasem: tempo w grupie bywa
bardzo różne.

| Część | Lekcje | Czas | Po tej części uczeń… |
|---|---|---|---|
| Python od zera | 01–06 | ok. 8,5 h | pisze własne programy i rysuje fraktale |
| Dane | 07–09 | ok. 4,5 h | zadaje pytania tabelom i bazom |
| Warsztat | 10–14 | ok. 7,5 h | rozumie terminal, git i testy |
| Jak działa AI | 15–21 | ok. 11 h | wie, co dzieje się między pytaniem a odpowiedzią modelu |
| Programowanie z agentami | 22–24 | ok. 5 h | potrafi zlecić pracę agentowi i ją odebrać |

**Krótsza ścieżka** (ok. 21 godzin, do agentów bez warsztatu): 01–06, 07, 12, 15, 16, 19, 20, 22, 23.

Lekcje 11, 13 i 14 opisują narzędzia instalowane na komputerze. Ćwiczenia działają w przeglądarce, ale sensu
nabierają dopiero przy własnym projekcie. Można je odłożyć.

## Przebieg zajęć, który się sprawdza

1. **5 minut**: zagadka na tablicy, którą lekcja rozwiąże („Ile kroków potrzebuje 27, żeby dojść do 1?”).
2. **25 minut**: teoria samodzielnie lub w parach. Zasada: przed każdym „Uruchom” zgadnij wynik.
3. **40 minut**: ćwiczenia. Gwiazdki: ★ każdy, ★★ większość, ★★★ dla chętnych. Nie trzeba robić wszystkich.
4. **10 minut**: dwie osoby pokazują różne rozwiązania tego samego zadania.
5. **Quiz** w domu, najlepiej dzień później.

Gdy ktoś utknie: „Krok po kroku” → „Podpowiedź” → rozmowa z kimś obok → „Rozwiązanie”,
a potem napisanie go z pamięci.

## Projekt końcowy

Opis jest w lekcji 23. Proponowane kryteria: jasna specyfikacja (25%), działający program z testami (35%),
historia małych commitów (15%), wyjaśnienie własnego kodu na żywo (25%). Ostatni punkt sprawdza
zrozumienie niezależnie od tego, ile pomagała AI.
