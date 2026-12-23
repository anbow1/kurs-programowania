// Aplikacja w prawdziwej przeglądarce: komputer (nauka lekcji od początku do końca) i telefon (układ, offline).
//
//   python web/zbuduj.py
//   cd web && npm ci && CHROME_PATH=/sciezka/do/chrome node test_e2e.mjs [katalog-na-zrzuty]
import { spawn } from "node:child_process";
import { mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium, devices } from "playwright-core";

const DIST = join(dirname(fileURLToPath(import.meta.url)), "dist");
const ZRZUTY = process.argv[2] || null;
const PORT = 8765;
const ADRES = `http://127.0.0.1:${PORT}/`;
const kurs = JSON.parse(readFileSync(join(DIST, "kurs.json"), "utf-8"));
const lekcja = (slug) => kurs.lekcje.find((kandydat) => kandydat.slug === slug);

function sprawdz(warunek, opis) {
  if (!warunek) throw new Error(`✘ ${opis}`);
  console.log(`✔ ${opis}`);
}

async function zrzut(strona, nazwa) {
  if (!ZRZUTY) return;
  mkdirSync(ZRZUTY, { recursive: true });
  await strona.screenshot({ path: join(ZRZUTY, `${nazwa}.png`) });
}

const edytor = (strona) => strona.locator(".edytor-ramka .cm-content");
// Jak człowiek: Ctrl+A i pisanie. fill() zaznacza tekst poza edytorem i bywa szybsze niż on sam,
// a wtedy nowy kod ląduje przed starym zamiast go zastąpić.
async function wpisz(strona, kod) {
  await edytor(strona).click();
  await strona.keyboard.press("ControlOrMeta+a");
  await strona.keyboard.press("Delete");
  if (kod) await strona.keyboard.insertText(kod);
}
const przycisk = (strona, nazwa) => strona.getByRole("button", { name: nazwa, exact: true });
const otworz = async (strona, hash) => { await strona.goto(`${ADRES}?limit_ms=4000${hash}`); await strona.locator("main > *").first().waitFor(); };
const bezPrzewijania = (strona) => strona.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);

async function nowaStrona(przegladarka, opcje) {
  const kontekst = await przegladarka.newContext({ locale: "pl-PL", ...opcje });
  const strona = await kontekst.newPage();
  strona.setDefaultTimeout(60000);
  const bledy = [];
  strona.on("pageerror", (blad) => bledy.push(blad.message));
  return { kontekst, strona, bledy };
}

async function komputer(przegladarka) {
  const { strona, bledy } = await nowaStrona(przegladarka, { viewport: { width: 1280, height: 860 } });
  await otworz(strona, "");
  sprawdz(await strona.locator(".mapa a").count() === kurs.lekcje.length, `mapa ma ${kurs.lekcje.length} lekcji`);
  await zrzut(strona, "1-start");

  // Teoria: przykład, zależny przykład, krok po kroku, pytanie.
  await otworz(strona, "#/lekcja/02/teoria");
  await strona.locator(".notatnik").first().getByRole("button", { name: "Uruchom" }).click();
  await strona.locator(".notatnik .wynik").first().waitFor();
  sprawdz(await strona.locator(".notatnik").first().locator(".wynik").count() >= 5, "przykład z teorii pokazuje wartości wyrażeń");
  await strona.locator(".notatnik").nth(2).getByRole("button", { name: "Krok po kroku" }).click();
  await strona.locator(".kroki").getByRole("button", { name: "Dalej →" }).click();
  sprawdz((await strona.locator(".kroki .gdzie").innerText()).startsWith("Krok 2 z") && await strona.locator(".cm-linia-kroku").count() === 1, "krok po kroku pokazuje linię i zmienne");
  await zrzut(strona, "2-teoria");
  const pytanie = strona.locator(".pytanie").first();
  while (await pytanie.locator(".dobra").count() === 0) await pytanie.locator(".odpowiedzi button:enabled").first().click();
  sprawdz((await strona.locator(".punkty").innerText()).startsWith("5 pkt"), "dobra odpowiedź w teorii daje 5 punktów");

  // Ćwiczenia: szkielet, błąd składni, zły wynik, wypróbuj, rozwiązanie, pętla bez końca.
  const pierwsza = lekcja("pierwsze_kroki");
  await otworz(strona, `#/lekcja/${pierwsza.kod}/cwiczenia`);
  await przycisk(strona, "Sprawdź").click();
  await strona.getByText("Tu czeka miejsce na Twój kod").waitFor();
  sprawdz(true, "nieruszone ćwiczenie prosi o kod");
  await wpisz(strona, "def pole_kola(r)\n    return r");
  await przycisk(strona, "Sprawdź").click();
  await strona.locator(".blad-karta").getByText(/dwukropka/).waitFor();
  sprawdz(await strona.locator(".cm-linia-bledu").count() === 1, "błąd składni: wyjaśnienie po polsku i zaznaczona linia");
  await wpisz(strona, "def pole_kola(r):\n    return math.pi * r");
  await przycisk(strona, "Sprawdź").click();
  await strona.locator(".werdykt.nie").getByText(/Wyszło: .* Powinno być:/).waitFor();
  sprawdz(true, "zły wynik: widać, co wyszło, a co powinno");
  await zrzut(strona, "3-blad");
  await strona.locator("#proba").fill("pole_kola(1)");
  await przycisk(strona, "Uruchom").click();
  await strona.locator(".wyniki .wynik").getByText("3.14159").waitFor();
  sprawdz(true, "pole „wypróbuj” pokazuje wartość funkcji");
  for (const krok of pierwsza.cwiczenia.kroki) {
    await wpisz(strona, krok.rozwiazanie);
    await przycisk(strona, "Sprawdź").click();
    await strona.locator(".werdykt.ok").waitFor();
    if (krok === pierwsza.cwiczenia.kroki.at(-1)) break;
    await strona.getByRole("link", { name: "Następne ćwiczenie" }).click();
    await strona.locator(`.numerki a[aria-current]`, { hasText: String(krok.numer + 1) }).waitFor();
  }
  await strona.getByText("Cała lekcja zaliczona!").waitFor();
  sprawdz(true, `lekcja 01 zaliczona ćwiczenie po ćwiczeniu (${pierwsza.cwiczenia.kroki.length})`);
  await zrzut(strona, "4-zaliczona");
  await wpisz(strona, "while True:\n    pass");
  await przycisk(strona, "Uruchom").click();
  await strona.getByText(/Przerwano po 4 s/).waitFor();
  await strona.locator(".stan-pythona.gotowy").waitFor();
  sprawdz(true, "nieskończona pętla jest przerywana, a Python startuje od nowa");

  await strona.getByRole("link", { name: "Quiz" }).click();
  for (let i = 0; i < pierwsza.quiz.length; i += 1) {
    await strona.locator(".odpowiedzi button").first().click();
    await strona.getByRole("button", { name: /Następne pytanie|Zobacz wynik/ }).click();
  }
  await strona.locator(".wynik-quizu .liczba").waitFor();
  sprawdz(true, "quiz dochodzi do wyniku");

  // Lekcje z bibliotekami i z testami tylko na komputer.
  for (const [slug, numer] of [["pandas", 1], ["cli", 1], ["sql", 1]]) {
    const inna = lekcja(slug);
    await otworz(strona, `#/lekcja/${inna.kod}/cwiczenia/${numer}`);
    await wpisz(strona, inna.cwiczenia.kroki[numer - 1].rozwiazanie);
    await przycisk(strona, "Sprawdź").click();
    await strona.locator(".werdykt.ok").waitFor();
    sprawdz(true, `ćwiczenie z lekcji ${slug} zaliczone`);
  }

  // Terminal na niby i piaskownica z rysunkiem.
  await otworz(strona, `#/lekcja/${lekcja("git").kod}/teoria`);
  for (const polecenie of ["git init", 'echo "Kupić mleko" > lista.txt', "git status", "git add lista.txt", 'git commit -m "Pierwsza lista"']) {
    await strona.getByLabel("Polecenie", { exact: true }).fill(polecenie);
    await strona.keyboard.press("Enter");
  }
  sprawdz(await strona.locator(".misje .ok").count() === 5, "git na niby zalicza kolejne zadania");
  await otworz(strona, "#/piaskownica");
  await przycisk(strona, "Uruchom").click();
  await strona.locator(".rysunek svg path").first().waitFor();
  sprawdz(true, "piaskownica rysuje płatek śniegu");
  await zrzut(strona, "5-piaskownica");

  // Każda teoria otwiera się bez błędów.
  for (const { kod } of kurs.lekcje) {
    await strona.evaluate((hash) => { location.hash = hash; }, `#/lekcja/${kod}/teoria`);
    await strona.locator("article.tresc h1").filter({ hasText: `Lekcja ${kod}` }).waitFor();
    if (!await bezPrzewijania(strona)) throw new Error(`lekcja ${kod} przewija się w poziomie`);
  }
  await otworz(strona, "");
  sprawdz(await strona.locator(".mapa .zaliczona").count() === 1, "postęp przetrwał przeładowanie");
  sprawdz(bledy.length === 0, `komputer: brak błędów JavaScript ${bledy.join("; ")}`);
}

async function telefon(przegladarka) {
  const { kontekst, strona, bledy } = await nowaStrona(przegladarka, devices["Pixel 7"]);
  // Zapis z pierwszej wersji aplikacji (16 lekcji pod numerami, cały plik w jednym polu).
  await strona.addInitScript(() => {
    if (!localStorage.getItem("kurs-programowania-v2")) localStorage.setItem("kurs-programowania-v1", JSON.stringify({
      lekcje: { "05": { ok: 1, wszystkie: 1, zaliczona: true } }, quizy: { "05": { najlepszy: 3, pytania: 4 } },
      kod: { "01": "import x\n\n\n# Ćwiczenie 1\ndef moje(): return 1\n\n\n# Ćwiczenie 2\npass\n" } }));
  });
  await otworz(strona, "");
  sprawdz(await strona.locator(".lekcje li:visible").count() === kurs.lekcje.length && await bezPrzewijania(strona), "telefon: lista lekcji bez przewijania w poziomie");
  sprawdz(await strona.locator(".lekcje .zaliczona").innerText().then((t) => t.includes("JSON")), "stary postęp trafia do właściwej lekcji (JSON)");
  await otworz(strona, `#/lekcja/${lekcja("klasy_i_wyjatki").kod}/cwiczenia/1`);
  sprawdz((await edytor(strona).innerText()).includes("def moje()"), "stary kod trafia do właściwego ćwiczenia");
  sprawdz(await strona.locator(".znaki").isVisible() && await bezPrzewijania(strona), "telefon: pasek znaków nad edytorem");
  await wpisz(strona, "");
  await edytor(strona).click();
  await strona.keyboard.type("def f(x):");
  await strona.keyboard.press("Enter");
  await przycisk(strona, "[").click();
  sprawdz((await edytor(strona).innerText()).includes("\n    ["), "Enter po dwukropku wcina, pasek wstawia znaki");
  await zrzut(strona, "6-telefon");
  for (const { kod } of kurs.lekcje) {
    await strona.evaluate((hash) => { location.hash = hash; }, `#/lekcja/${kod}/teoria`);
    await strona.locator("article.tresc h1").filter({ hasText: `Lekcja ${kod}` }).waitFor();
    if (!await bezPrzewijania(strona)) throw new Error(`telefon: lekcja ${kod} przewija się w poziomie`);
  }
  sprawdz(true, "telefon: wszystkie lekcje mieszczą się na ekranie");

  await strona.evaluate(() => navigator.serviceWorker.ready);
  await kontekst.setOffline(true);
  await otworz(strona, "#/lekcja/02/cwiczenia/1");
  await strona.reload();
  await wpisz(strona, lekcja("decyzje_i_petle").cwiczenia.kroki[0].rozwiazanie);
  await przycisk(strona, "Sprawdź").click();
  await strona.locator(".werdykt.ok").waitFor();
  sprawdz(true, "offline: aplikacja i Python działają bez sieci");
  sprawdz(bledy.length === 0, `telefon: brak błędów JavaScript ${bledy.join("; ")}`);
}

const serwer = spawn("python3", ["-m", "http.server", String(PORT), "--bind", "127.0.0.1", "-d", DIST], { stdio: "ignore" });
await new Promise((rozwiaz) => setTimeout(rozwiaz, 800));
const przegladarka = await chromium.launch({ executablePath: process.env.CHROME_PATH || "/usr/bin/google-chrome" });
try {
  await Promise.all([komputer(przegladarka), telefon(przegladarka)]);
  console.log("\nAplikacja działa.");
} finally {
  await przegladarka.close();
  serwer.kill();
}
