# Aplikacja w przeglądarce

Cały kurs na jednej stronie: teoria z przykładami do uruchomienia, ćwiczenia sprawdzane testami, symulatory,
quizy i piaskownica. Python działa **w przeglądarce** (Pyodide, czyli CPython skompilowany do WebAssembly)
w osobnym wątku, więc:

- wystarczy zwykły serwer plików, bez bazy, kont i kluczy,
- po pierwszym otwarciu wszystko działa offline,
- ćwiczenia sprawdza ten sam silnik co w terminalu (`silnik/sprawdzanie.py`),
- nieskończoną pętlę aplikacja przerywa po 15 s i uruchamia Pythona od nowa.

Pięć testów uruchamia inne programy (`subprocess`, prawdziwy `git`, serwer MCP jako proces). W przeglądarce to
niemożliwe, więc są oznaczone „tylko na komputerze” i nie blokują zaliczenia.

## Jak udostępnić uczniom

Potrzebny jest katalog plików pod adresem HTTPS. Gotową paczkę `kurs-web.zip` buduje każdy push na `main`
(wydanie **mobilna-latest**), a samodzielnie zrobi to `python web/zbuduj.py` (katalog `web/dist`).

| Gdzie | Jak |
|---|---|
| Netlify, Cloudflare Pages i podobne | wgraj rozpakowany katalog przez stronę usługi |
| GitHub Pages | robi to samo CI po każdym pushu na `main`; raz trzeba wybrać Settings → Pages → Source: **GitHub Actions** |
| serwer szkoły | skopiuj pliki; serwer musi podawać `.wasm` jako `application/wasm` i `.js` jako JavaScript |
| jedna sala, bez internetu | na każdym komputerze `python -m http.server -d dist 8000` i `http://localhost:8000` |

Otwarcie `index.html` z dysku (adres `file://`) nie zadziała: przeglądarki blokują wtedy moduły i wątki.
Przez zwykłe `http://` z innego komputera kurs działa, ale bez trybu offline, który wymaga HTTPS.

**Telefon**: ten sam adres, potem „Dodaj do ekranu głównego”. Na Androida jest też APK w tym samym wydaniu
(Android 8+ z aktualnym Chrome / Android System WebView).

## Budowanie i testy (dla autorów)

```bash
python web/zbuduj.py                      # → web/dist (~22 MB; pierwszy raz pobiera Pyodide ~410 MB)
python -m http.server -d web/dist 8000    # podgląd: http://localhost:8000
node web/test_pyodide.mjs                 # rozwiązania, szkielety i przykłady w Pyodide pod Node
cd web && npm ci
node --test test_powloka.mjs              # symulator terminala i gita
CHROME_PATH=/sciezka/do/chrome node test_e2e.mjs zrzuty   # przeglądarka: komputer i telefon
npm run edytor                            # po zmianie edytor/wejscie.js: odbuduj vendor/edytor.js
bash ../android/zbuduj-apk.sh             # APK (JDK 17, Gradle, Android SDK)
```

| Plik | Rola |
|---|---|
| `zbuduj.py` | pobiera Pyodide (weryfikuje SHA-256), dzieli ćwiczenia na kroki, generuje `kurs.json` i listę plików offline |
| `most.py` | Python wołany z przeglądarki: `sprawdz`, `uruchom`, `przesledz`, `uruchom_sql` |
| `edytor/wejscie.js` | edytor CodeMirror 6; wynik jest w `aplikacja/vendor/edytor.js` |
| `aplikacja/js/app.js` | start, pasek, adresy `#/lekcja/02/cwiczenia/3` |
| `aplikacja/js/widoki/` | mapa kursu, teoria, ćwiczenia, quiz, piaskownica |
| `aplikacja/js/widzety/` | symulatory i rysunki; `powloka.js` to terminal i git bez DOM |
| `aplikacja/js/python.js`, `worker.js` | Pyodide w osobnym wątku, limity czasu |
| `aplikacja/js/stan.js` | postęp w `localStorage`, punkty, przeniesienie danych ze starej wersji |
| `aplikacja/sw.js` | service worker: tryb offline i aktualizacje |
