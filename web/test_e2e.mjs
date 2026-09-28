// Test aplikacji w emulowanym telefonie (Pixel 7): od listy lekcji, przez sprawdzanie
// kodu Pythonem w przeglądarce, po quiz, zapis postępu i działanie offline.
//
//   python web/zbuduj.py
//   cd web && npm ci && CHROME_PATH=/sciezka/do/chrome node test_e2e.mjs [katalog-na-zrzuty]
import { spawn } from "node:child_process";
import { mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium, devices } from "playwright-core";

const KATALOG = dirname(fileURLToPath(import.meta.url));
const DIST = join(KATALOG, "dist");
const ZRZUTY = process.argv[2] || null;
const PORT = 8765;
const ADRES = `http://127.0.0.1:${PORT}/`;
const kurs = JSON.parse(readFileSync(join(DIST, "kurs.json"), "utf-8"));
const lekcja = (kod) => kurs.lekcje.find((kandydat) => kandydat.kod === kod);

function sprawdz(warunek, opis) {
  if (!warunek) throw new Error(`✘ ${opis}`);
  console.log(`✔ ${opis}`);
}

async function zrzut(strona, nazwa) {
  if (!ZRZUTY) return;
  mkdirSync(ZRZUTY, { recursive: true });
  await strona.screenshot({ path: join(ZRZUTY, `${nazwa}.png`) });
}

async function wpiszKod(strona, kod) {
  await strona.locator("textarea.edytor").fill(kod);
}

const serwer = spawn("python3", ["-m", "http.server", String(PORT), "--bind", "127.0.0.1", "-d", DIST], { stdio: "ignore" });
await new Promise((rozwiaz) => setTimeout(rozwiaz, 800));
const przegladarka = await chromium.launch({ executablePath: process.env.CHROME_PATH || "/usr/bin/google-chrome" });

try {
  const kontekst = await przegladarka.newContext({ ...devices["Pixel 7"], locale: "pl-PL" });
  const strona = await kontekst.newPage();
  const bledyStrony = [];
  strona.on("pageerror", (blad) => bledyStrony.push(blad.message));

  await strona.goto(`${ADRES}?limit_ms=4000`);
  await strona.getByRole("heading", { name: "Kurs programowania" }).waitFor();
  sprawdz(await strona.locator(".lista-lekcji li").count() === kurs.lekcje.length, `lista ma ${kurs.lekcje.length} lekcji`);
  const szerokosc = await strona.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
  sprawdz(szerokosc, "brak przewijania w poziomie na telefonie");
  await zrzut(strona, "1-start");

  await strona.getByRole("button", { name: /Zacznij od/ }).click();
  await strona.locator("article.teoria h2").first().waitFor();
  sprawdz((await strona.locator("article.teoria pre").count()) > 3, "teoria lekcji 01 ma bloki kodu");
  await zrzut(strona, "2-teoria");

  await strona.getByRole("link", { name: "Ćwiczenia" }).click();
  await strona.getByText("Python gotowy.").waitFor({ timeout: 120000 });
  await strona.getByRole("button", { name: "▶ Sprawdź" }).click();
  await strona.getByText("0/14 testów zaliczonych").waitFor({ timeout: 30000 });
  sprawdz(true, "szkielet lekcji 01: 0/14, reszta czeka na kod");

  const zBledem = lekcja("01").rozwiazania.replace('return f"Cześć, {imie}!"', 'return f"Cześć {imie}"');
  await wpiszKod(strona, zBledem);
  await strona.getByRole("button", { name: "▶ Sprawdź" }).click();
  await strona.getByText("13/14 testów zaliczonych").waitFor({ timeout: 30000 });
  sprawdz(await strona.locator(".testy .blad pre").innerText().then((t) => t.includes("Cześć Ala")), "błąd pokazuje różnicę wyniku");
  await zrzut(strona, "3-blad");

  await wpiszKod(strona, lekcja("01").rozwiazania);
  await strona.getByRole("button", { name: "▶ Sprawdź" }).click();
  await strona.getByText(/Lekcja zaliczona! 14\/14/).waitFor({ timeout: 30000 });
  sprawdz(true, "rozwiązanie zalicza lekcję 01");
  await zrzut(strona, "4-zaliczona");

  await wpiszKod(strona, 'print("Cześć z telefonu!")\n');
  await strona.getByRole("button", { name: "Uruchom" }).click();
  await strona.locator("pre.wyjscie").getByText("Cześć z telefonu!").waitFor();
  sprawdz(true, "Uruchom pokazuje wyjście programu");

  await wpiszKod(strona, "def powitanie(imie):\n    while True:\n        pass\n");
  await strona.getByRole("button", { name: "▶ Sprawdź" }).click();
  await strona.getByText(/Przerwano po 4 s/).waitFor({ timeout: 20000 });
  await strona.getByText("Python gotowy.").waitFor({ timeout: 120000 });
  sprawdz(true, "nieskończona pętla jest przerywana, a Python startuje od nowa");

  await strona.locator("textarea.edytor").fill("");
  await strona.locator("textarea.edytor").click();
  await strona.keyboard.type("def f(x):");
  await strona.keyboard.press("Enter");
  await strona.getByRole("button", { name: "(", exact: true }).click();
  sprawdz(await strona.locator("textarea.edytor").inputValue() === "def f(x):\n    (", "Enter po dwukropku wcina, pasek klawiszy wstawia znaki");

  await strona.getByRole("link", { name: "Quiz" }).click();
  for (let pytanie = 0; pytanie < lekcja("01").quiz.length; pytanie += 1) {
    await strona.locator(".odpowiedzi button").first().click();
    await strona.getByRole("button", { name: /Następne pytanie|Wynik/ }).click();
  }
  await strona.getByText(/Wynik: \d\/4/).waitFor();
  sprawdz(true, "quiz przechodzi do wyniku");
  await zrzut(strona, "5-quiz");

  await strona.goto(`${ADRES}#/lekcja/07/cwiczenia`);
  await strona.getByText("Python gotowy.").waitFor({ timeout: 120000 });
  await wpiszKod(strona, lekcja("07").rozwiazania);
  await strona.getByRole("button", { name: "▶ Sprawdź" }).click();
  await strona.getByText(/Lekcja zaliczona! 8\/8/).waitFor({ timeout: 90000 });
  sprawdz(true, "lekcja 07 (pandas) działa w telefonie");

  await strona.goto(`${ADRES}#/lekcja/03/cwiczenia`);
  await strona.getByText("Python gotowy.").waitFor({ timeout: 120000 });
  await wpiszKod(strona, lekcja("03").rozwiazania);
  await strona.getByRole("button", { name: "▶ Sprawdź" }).click();
  await strona.getByText(/Lekcja zaliczona! 9\/9/).waitFor({ timeout: 30000 });
  sprawdz(await strona.getByText(/Tylko na komputerze/).count() === 2, "testy z subprocess oznaczone „tylko na komputerze”, lekcja 03 zaliczona");
  await zrzut(strona, "6-tylko-komputer");
  const naglowek = await strona.locator(".gora .naglowek").boundingBox();
  const zakladkiLekcji = await strona.locator(".zakladki").boundingBox();
  sprawdz(zakladkiLekcji.y >= naglowek.y + naglowek.height, "zakładki nie nachodzą na dwulinijkowy tytuł lekcji");
  await strona.emulateMedia({ colorScheme: "dark" });
  await strona.goto(`${ADRES}#/lekcja/03/teoria`);
  await strona.locator("article.teoria h2").first().waitFor();
  await zrzut(strona, "6b-ciemny-motyw");
  await strona.emulateMedia({ colorScheme: "light" });

  await strona.goto(ADRES);
  await strona.locator(".lista-lekcji li.zaliczona").first().waitFor();
  sprawdz(await strona.locator(".lista-lekcji li.zaliczona").count() === 3, "postęp (3 lekcje) przetrwał przeładowanie");
  await zrzut(strona, "7-postep");

  await strona.evaluate(() => navigator.serviceWorker.ready);
  await kontekst.setOffline(true);
  await strona.reload();
  await strona.getByRole("heading", { name: "Kurs programowania" }).waitFor();
  await strona.goto(`${ADRES}#/lekcja/02/cwiczenia`);
  await strona.getByText("Python gotowy.").waitFor({ timeout: 120000 });
  await strona.getByRole("button", { name: "▶ Sprawdź" }).click();
  await strona.getByText("0/14 testów zaliczonych").waitFor({ timeout: 30000 });
  sprawdz(true, "offline: aplikacja i Python działają bez sieci");

  sprawdz(bledyStrony.length === 0, `brak błędów JavaScript na stronie${bledyStrony.length ? `: ${bledyStrony.join("; ")}` : ""}`);
  console.log("\nAplikacja mobilna działa.");
} finally {
  await przegladarka.close();
  serwer.kill();
}
