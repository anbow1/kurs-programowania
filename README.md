# Kurs programowania dla osób, które lubią matematykę

Od pierwszego `2 + 3 * 4` do własnego agenta AI. Kurs jest dla uczniów liceum, którzy dobrze
radzą sobie z matematyką, ale nigdy nie programowali: pętla to Σ, funkcja to funkcja, a podobieństwo
tekstów to kąt między wektorami. 24 lekcje, 163 ćwiczenia sprawdzane testami, teoria z przykładami
do uruchomienia, symulatory i quizy.

## W przeglądarce (zalecane)

Uczniowie potrzebują tylko adresu strony. Python działa w samej przeglądarce, bez instalowania
i bez kont, a po pierwszym otwarciu także bez internetu.

- **Otwórz kurs**: <https://anbow1.github.io/kurs-programowania/>
- **Bez internetu**: pobierz [kurs-offline.html](https://github.com/anbow1/kurs-programowania/releases/download/mobilna-latest/kurs-offline.html)
  (20 MB) i otwórz dwuklikiem. Cały kurs razem z Pythonem jest w tym jednym pliku.
- **Postaw własną kopię**: rozpakuj `kurs-web.zip` z wydania **mobilna-latest** na dowolnym serwerze HTTPS
  (krok po kroku: [web/README.md](web/README.md)).
- **Wypróbuj u siebie**: `python web/zbuduj.py`, potem `python -m http.server -d web/dist 8000` i otwórz
  <http://localhost:8000>.
- **Prowadzisz zajęcia?** Zajrzyj do [przewodnika dla prowadzących](docs/DLA_PROWADZACYCH.md): plan,
  tempo, zasady wieku przy narzędziach AI, prywatność.

Jest też APK na Androida (to samo wydanie).

## Program

### Python od zera

Kalkulator, pętle, funkcje, rysunki i symulacje. Bez żadnych wymagań na start.

| # | Lekcja | Czego się nauczysz |
|---|---|---|
| 01 | [Pierwsze kroki: Python jako kalkulator](lekcje/01_pierwsze_kroki/README.md) | działania, zmienne, tekst, pierwszy własny wzór |
| 02 | [Decyzje i pętle](lekcje/02_decyzje_i_petle/README.md) | `if`, `for`, `while`, suma Σ, silnia, algorytm Euklidesa |
| 03 | [Funkcje](lekcje/03_funkcje/README.md) | funkcje, rekurencja, funkcja jako argument, pochodna i całka numerycznie |
| 04 | [Listy, napisy i słowniki](lekcje/04_listy_i_slowniki/README.md) | listy, napisy, słowniki, wektory i macierze |
| 05 | [Rysunki i symulacje](lekcje/05_rysunki_i_symulacje/README.md) | żółw, fraktale, wykresy, metoda Monte Carlo |
| 06 | [Klasy, wyjątki i powtórka](lekcje/06_klasy_i_wyjatki/README.md) | klasy, wyjątki, adnotacje typów, czytanie cudzego kodu |

### Dane

Jak zapisywać informacje i zadawać im pytania.

| # | Lekcja | Czego się nauczysz |
|---|---|---|
| 07 | [JSON](lekcje/07_json/README.md) | składnia, mapowanie typów, walidacja, zagnieżdżone dane |
| 08 | [SQL (na przykładzie SQLite)](lekcje/08_sql/README.md) | tabele, JOIN, GROUP BY, transakcje, SQL injection |
| 09 | [pandas](lekcje/09_pandas/README.md) | DataFrame, filtrowanie, braki danych, grupowanie |

### Warsztat

Terminal, git i testy: narzędzia, bez których nie da się pracować w zespole ani z agentem AI.

| # | Lekcja | Czego się nauczysz |
|---|---|---|
| 10 | [Terminal i narzędzia wiersza poleceń (CLI)](lekcje/10_cli/README.md) | terminal (z symulatorem), potoki, argparse, wyrażenia regularne |
| 11 | [Środowiska wirtualne (venv) i pip](lekcje/11_venv_i_pip/README.md) | środowiska wirtualne, requirements.txt, wersje |
| 12 | [Git](lekcje/12_git/README.md) | commit, gałęzie, konflikty (z symulatorem i grafem) |
| 13 | [Docker](lekcje/13_docker/README.md) | obraz i kontener, Dockerfile, warstwy, Compose |
| 14 | [Narzędzia jakości: testy, lint, typy, uv i CI](lekcje/14_narzedzia_jakosci/README.md) | testy, testy mutacyjne, lint, typy, CI |

### Jak działa AI

Od przewidywania następnego słowa do modelu, który używa narzędzi.

| # | Lekcja | Czego się nauczysz |
|---|---|---|
| 15 | [HTTP i REST API](lekcje/15_api_http/README.md) | metody i statusy, klucze, ponowienia, paginacja |
| 16 | [Jak działa model językowy](lekcje/16_model_jezykowy/README.md) | bigramy, tokeny, softmax i temperatura, zmyślenia, zasady korzystania |
| 17 | [Embeddingi (wektory znaczeń)](lekcje/17_embeddingi/README.md) | tekst jako wektor, cosinus, TF-IDF |
| 18 | [RAG (Retrieval-Augmented Generation)](lekcje/18_rag/README.md) | szukanie w dokumentach, prompt z cytowaniami, recall@k |
| 19 | [Tool calling (wywoływanie narzędzi przez model AI)](lekcje/19_tool_calling/README.md) | jak model prosi o narzędzie, pętla agenta |
| 20 | [Pętle, generatory i programowanie grafowe](lekcje/20_petle_i_grafy/README.md) | generatory, BFS, sortowanie topologiczne, graf stanów |
| 21 | [MCP (Model Context Protocol)](lekcje/21_mcp/README.md) | JSON-RPC, własny serwer narzędzi |

### Programowanie z agentami

Harness, agentic workflow i uczciwe mierzenie, czy to działa.

| # | Lekcja | Czego się nauczysz |
|---|---|---|
| 22 | [Harness: co zamienia model w programistę](lekcje/22_harness/README.md) | pętla agenta, uprawnienia, okno kontekstu, prompt injection; budujesz własny |
| 23 | [Agentic workflow: jak budować z agentami](lekcje/23_agentic_workflow/README.md) | specyfikacja, testy, recenzja, praca równoległa, ścieżka krytyczna |
| 24 | [Ewaluacja aplikacji AI (evals)](lekcje/24_ewaluacja_ai/README.md) | zestawy testowe, sędzia, regresje, przedział ufności |

Klucz API **nie jest potrzebny**: model w ćwiczeniach udaje atrapa, która zwraca odpowiedzi w takim
samym kształcie jak prawdziwe API. Przykłady z prawdziwym Claude'em (`przyklad_claude.py`,
`demo_rag.py --claude`) są opcjonalne i wymagają konta osoby pełnoletniej:
`python -m pip install -r requirements-extra.txt` oraz zmienna `ANTHROPIC_API_KEY`.

## Na komputerze, w terminalu

Ta sama treść i te same testy, ale we własnym edytorze. Dobry wybór po części „Python od zera”
albo dla osób, które już programują.

Potrzebujesz Pythona 3.10+ ([python.org](https://www.python.org/downloads/);
na Windows zaznacz „Add python.exe to PATH”) i dowolnego edytora (polecam VS Code).

PowerShell (Windows):

```powershell
git clone https://github.com/anbow1/kurs-programowania.git
cd kurs-programowania
python -m venv .venv
.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
python kurs.py
```

bash (Linux, macOS):

```bash
git clone https://github.com/anbow1/kurs-programowania.git
cd kurs-programowania
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
python kurs.py
```

Co tu się dzieje, wyjaśnia lekcja 11. Jeśli PowerShell nie pozwala uruchomić
`Activate.ps1`: `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`.

### Praca z lekcją

```
python kurs.py dalej            # co teraz? — pierwsza niezaliczona lekcja
python kurs.py czytaj 1         # teoria (albo otwórz lekcje/01_.../README.md w edytorze)
python kurs.py obserwuj 1       # zostaw w drugim oknie: sprawdza po każdym zapisie pliku
python kurs.py podpowiedz 1     # coś nie idzie?
python kurs.py quiz 1           # pytania na koniec
python kurs.py lista            # Twój postęp
```

Cykl pracy nad lekcją:

1. Przeczytaj teorię.
2. Otwórz `lekcje/NN_.../cwiczenia.py`. Każda funkcja ma opis i przykłady,
   a w środku `raise NotImplementedError` — zamień to na swój kod.
3. Po zapisie pliku `obserwuj` pokaże wynik: ✔ zaliczony, ✘ błąd (z komunikatem
   i linią), … jeszcze nie napisany.
4. Wszystko zielone → quiz → następna lekcja.

Rozwiązania wzorcowe są w `rozwiazania.py` każdej lekcji
(`python kurs.py rozwiazanie N` zapyta, czy na pewno). Zajrzyj po własnej
próbie — porównanie z inną wersją to świetna nauka.

## Kurs w Dockerze

Bez instalowania Pythona (potrzebny Docker, lekcja 13):

```powershell
docker build -t kurs-programowania .
docker run -it --rm -v "${PWD}:/kurs" kurs-programowania          # PowerShell
```

```bash
docker run -it --rm -v "$(pwd):/kurs" --user "$(id -u):$(id -g)" kurs-programowania   # Linux
```

Montowanie katalogu (`-v`) sprawia, że edytujesz pliki na swoim komputerze,
a postęp zapisuje się w `.postep.json` obok nich. Na Linuksie `--user` pozwala
kontenerowi zapisywać pliki z Twoimi uprawnieniami.

## Budowa repozytorium

```
kurs.py                 # punkt startowy: menu i komendy
silnik/                 # wyszukiwanie lekcji, uruchamianie testów, postęp, quizy, generator ćwiczeń
lekcje/program.json     # podział na części i czas lekcji
lekcje/NN_nazwa/
    README.md           # teoria, ćwiczenia, podpowiedzi
    cwiczenia.py        # tu piszesz
    rozwiazania.py      # rozwiązania wzorcowe
    test_cwiczenia.py   # testy (unittest)
    quiz.json           # pytania quizu
testy_kursu/            # testy samego silnika
web/                    # aplikacja w przeglądarce (PWA z Pyodide) — zobacz web/README.md
android/                # APK na Androida z tą samą aplikacją
docs/                   # przewodnik dla prowadzących
```

### Dla autorów

`cwiczenia.py` powstaje automatycznie z `rozwiazania.py`: kod między
`# ROZWIĄZANIE-START` a `# ROZWIĄZANIE-KONIEC` zamienia się w
`raise NotImplementedError`.

```bash
python -m silnik.generator                         # przegeneruj cwiczenia.py (nadpisuje!)
python -m silnik.generator --sprawdz               # czy są aktualne
python kurs.py sprawdz --wszystkie --rozwiazania   # czy rozwiązania przechodzą testy
python -m unittest discover -s testy_kursu -t .    # testy silnika
```

Znaczniki w `README.md` lekcji, które rozumie aplikacja (testy pilnują, że działają):

| Zapis | Co powstaje |
|---|---|
| ` ```python uruchom ` | przykład do uruchomienia; widzi zmienne z poprzednich |
| ` ```python uruchom blad ` | przykład, który celowo kończy się błędem |
| ` ```sql uruchom ` | zapytanie na przykładowej bazie |
| `<!-- pytanie {"pytanie": …} -->` | pytanie w trakcie czytania |
| `<!-- widzet: collatz -->` | widżet z `web/aplikacja/js/widzety/` |
| `1. ★★ **Tytuł** — opis` | ćwiczenie z poziomem trudności |

CI (`.github/workflows/testy.yml`) uruchamia to wszystko na Windows i Linuksie.
