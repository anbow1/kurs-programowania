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
  sprawdz(await strona.locator(".mapa .dodatkowa").count() === kurs.dodatkowe.length, "lekcje dodatkowe są oznaczone na mapie");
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

  // Projekt: film z symulacji ucznia rusza się i daje się zatrzymać.
  const gra = lekcja("gra_w_zycie");
  const symulacja = gra.cwiczenia.kroki[6];
  await strona.evaluate(([slug, kod]) => {
    const zapis = JSON.parse(localStorage.getItem("kurs-programowania-v2"));
    zapis.lekcje[slug] = { kod, zrobione: [], pytania: [], quiz: null };
    localStorage.setItem("kurs-programowania-v2", JSON.stringify(zapis));
  }, [gra.slug, Object.fromEntries(gra.cwiczenia.kroki.map((krok) => [krok.numer, krok.rozwiazanie]))]);
  await strona.goto("about:blank"); // zapis czytany jest tylko przy starcie aplikacji
  await otworz(strona, `#/lekcja/${gra.kod}/cwiczenia/${symulacja.numer}`);
  await przycisk(strona, "Uruchom").click();
  const pole = strona.locator(".rysunek svg rect:has(animate)").first();
  await pole.waitFor({ state: "attached" });
  const widoczne = () => strona.locator(".rysunek svg g").first().evaluate((g) => [...g.children].map((r) => getComputedStyle(r).opacity).join(""));
  const przedtem = await widoczne();
  await strona.waitForFunction((stare) => [...document.querySelector(".rysunek svg g").children].map((r) => getComputedStyle(r).opacity).join("") !== stare, przedtem);
  await przycisk(strona, "Zatrzymaj film").click();
  const stoi = await widoczne();
  await strona.waitForTimeout(500);
  sprawdz(await widoczne() === stoi && await przycisk(strona, "Odtwórz film").isVisible(), "film z gry w życie rusza się i daje się zatrzymać");
  await zrzut(strona, "7-film");

  await widzety(strona);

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

async function widzety(strona) {
  const widzet = (nazwa) => strona.getByRole("region", { name: nazwa, exact: true });
  await otworz(strona, `#/lekcja/${lekcja("algorytmy").kod}/teoria`);
  const zgadywanka = widzet("Więcej czy mniej?");
  let strzaly = 0;
  while (!(await zgadywanka.locator(".duze").innerText()).startsWith("Trafione")) {
    await zgadywanka.getByRole("button", { name: "Strzel w środek" }).click();
    strzaly += 1;
    if (strzaly > 10) throw new Error("połowienie nie trafiło w 10 strzałach");
  }
  sprawdz(true, `zgadywanka: połowienie trafia (strzałów: ${strzaly})`);
  await zrzut(strona, "8-zgadywanka");
  const wyscig = widzet("Wyścig sortowań");
  await wyscig.getByRole("button", { name: "Start" }).click();
  await wyscig.getByText(/razy więcej/).waitFor();
  sprawdz((await wyscig.innerText()).includes("276 porównań ✓"), "wyścig sortowań: 24 liczby to 276 porównań przez wybieranie");
  await wyscig.scrollIntoViewIfNeeded();
  await zrzut(strona, "9-sortowanie");

  await otworz(strona, `#/lekcja/${lekcja("gra_w_zycie").kod}/teoria`);
  const zycie = widzet("Gra w życie");
  for (let i = 0; i < 4; i += 1) await zycie.getByRole("button", { name: "Jeden krok" }).click();
  sprawdz((await zycie.locator(".duze").innerText()) === "Pokolenie 4, żywych pól: 5", "gra w życie: szybowiec po 4 krokach ma nadal 5 pól");
  await zycie.scrollIntoViewIfNeeded();
  await zrzut(strona, "10-zycie");

  await otworz(strona, `#/lekcja/${lekcja("uczenie_maszynowe").kod}/teoria`);
  const prosta = widzet("Dopasuj prostą");
  await prosta.getByRole("button", { name: "1000 kroków" }).click();
  await prosta.getByText("(kroków: 1000)").waitFor();
  sprawdz(/y = (2,00|2,01) · x \+ (0,9\d|1,00),\s+średni błąd = 0,667/.test(await prosta.locator(".duze").innerText()), "uczenie prostej dochodzi do y = 2x + 1");
  await prosta.scrollIntoViewIfNeeded();
  await zrzut(strona, "11-prosta");
  const kulka = widzet("Kulka szuka dna");
  await kulka.getByRole("button", { name: "30 kroków" }).click();
  await kulka.getByText(/tylko lokalne minimum/).waitFor();
  await kulka.getByRole("button", { name: "Start z lewej" }).click();
  await kulka.getByRole("button", { name: "30 kroków" }).click();
  await kulka.getByText(/najniższy punkt całego wykresu/).waitFor();
  sprawdz(true, "kulka: dno zależy od miejsca startu");
  await kulka.scrollIntoViewIfNeeded();
  await zrzut(strona, "12-kulka");
}

/** Zapis sprzed przebudowy lekcji o klasach: zostają tylko dwa dawne ćwiczenia, pod nowymi numerami. */
async function zapisV2(przegladarka) {
  const { strona, bledy } = await nowaStrona(przegladarka, { viewport: { width: 1280, height: 860 } });
  await strona.addInitScript(() => {
    if (!localStorage.getItem("kurs-programowania-v2")) localStorage.setItem("kurs-programowania-v2", JSON.stringify({ wersja: 2, piaskownica: "x = 7", lekcje: {
      klasy_i_wyjatki: { kod: { 2: "# dawne cw2", 7: "# moje konto" }, zrobione: [1, 2, 3, 4, 5, 6, 7], pytania: [0], quiz: 4 }, json: { kod: {}, zrobione: [1, 2], pytania: [], quiz: null } } }));
  });
  await otworz(strona, `#/lekcja/${lekcja("klasy_i_wyjatki").kod}/cwiczenia/3`);
  sprawdz((await edytor(strona).innerText()).includes("# moje konto"), "postęp v2: kod konta przeszedł pod nowy numer");
  sprawdz((await strona.locator(".numerki .zrobione").count()) === 2, "postęp v2: zaliczone są tylko ćwiczenia, które zostały");
  await otworz(strona, `#/lekcja/${lekcja("json").kod}/cwiczenia`);
  sprawdz((await strona.locator(".numerki .zrobione").count()) === 2, "postęp v2: inne lekcje bez zmian mimo nowych numerów");
  sprawdz(bledy.length === 0, `postęp v2: brak błędów JavaScript ${bledy.join("; ")}`);
}

async function telefon(przegladarka) {
  const { kontekst, strona, bledy } = await nowaStrona(przegladarka, devices["Pixel 7"]);
  // Zapis z pierwszej wersji aplikacji (16 lekcji pod numerami, cały plik w jednym polu).
  await strona.addInitScript(() => {
    if (!localStorage.getItem("kurs-programowania-v2")) localStorage.setItem("kurs-programowania-v1", JSON.stringify({
      lekcje: { "05": { ok: 1, wszystkie: 1, zaliczona: true } }, quizy: { "05": { najlepszy: 3, pytania: 4 } },
      kod: { "01": "import x\n\n\n# Ćwiczenie 1\npass\n\n\n# Ćwiczenie 5\ndef moje(): return 1\n" } }));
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
  await Promise.all([komputer(przegladarka), telefon(przegladarka), zapisV2(przegladarka)]);
  console.log("\nAplikacja działa.");
} finally {
  await przegladarka.close();
  serwer.kill();
}
