# Wersja mobilna kursu

Cały kurs w telefonie: teoria, edytor ćwiczeń, sprawdzanie testami i quizy.
Python działa **w przeglądarce** (Pyodide — CPython skompilowany do WebAssembly)
w osobnym wątku (Web Worker), więc:

- nie potrzebujesz serwera ani konta — po pierwszym uruchomieniu wszystko działa offline,
- testy uruchamia ten sam silnik co na komputerze (`silnik/sprawdzanie.py`),
- nieskończoną pętlę w kodzie aplikacja przerywa po 20 s i uruchamia Pythona od nowa.

Pięć testów wymaga uruchamiania innych programów (`subprocess`, prawdziwy `git`,
serwer MCP jako proces). W telefonie się nie da, więc są oznaczone „tylko na
komputerze” i nie blokują zaliczenia lekcji. Praktykę z terminala, gita i Dockera
i tak robi się na komputerze.

## Jak zainstalować na telefonie

**Android — APK.** Każdy push na `main` buduje `kurs-programowania.apk` i publikuje
go w wydaniu **mobilna-latest** tego repozytorium (Releases). Pobierz na telefon
(zalogowany na GitHubie, bo repozytorium jest prywatne), zezwól na instalację z tego
źródła i zainstaluj. Wymaga Androida 8+ z aktualnym Chrome / Android System WebView.

**Dowolny telefon — aplikacja webowa (PWA).** Wgraj zawartość `kurs-web.zip` (z tego
samego wydania) albo `web/dist` na dowolny serwer HTTPS — np. GitHub Pages (w
repozytorium publicznym albo na płatnym planie), Netlify, Cloudflare Pages. Otwórz
adres w telefonie i wybierz „Dodaj do ekranu głównego” (Chrome: menu ⋮, Safari:
Udostępnij). Działa na Androidzie i iPhonie.

## Budowanie i testy (dla autorów)

```bash
python web/zbuduj.py                      # → web/dist (~21 MB; pierwszy raz pobiera Pyodide ~410 MB)
python -m http.server -d web/dist 8000    # podgląd: http://localhost:8000
node web/test_pyodide.mjs                 # cały kurs w Pyodide pod Node
cd web && npm ci && CHROME_PATH=/sciezka/do/chrome node test_e2e.mjs zrzuty   # emulowany Pixel 7
bash android/zbuduj-apk.sh                # APK (JDK 17, Gradle, Android SDK)
```

Co jest gdzie:

| Plik | Rola |
|---|---|
| `zbuduj.py` | pobiera Pyodide (z weryfikacją SHA-256), wycina rdzeń + `sqlite3` + pandas, pakuje kurs, generuje `kurs.json` i listę plików offline |
| `most.py` | funkcje Pythona wołane z przeglądarki: `sprawdz` i `uruchom` |
| `aplikacja/app.js` | interfejs: lista lekcji, teoria, edytor, wyniki testów, quiz, postęp w `localStorage` |
| `aplikacja/worker.js` | Pyodide w Web Workerze |
| `aplikacja/sw.js` | service worker: tryb offline, aktualizacje |
| `../android/` | APK: WebView serwujący `web/dist` z assets |

Postęp i kod ucznia są zapisane w telefonie. Przycisk „Eksportuj postęp” zapisuje
je do pliku JSON, a „Importuj postęp” wczytuje na innym urządzeniu. Plik z kodem
lekcji („Więcej → Pobierz plik cwiczenia.py”) możesz dalej rozwijać na komputerze.
