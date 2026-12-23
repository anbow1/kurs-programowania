// Kurs w jednym pliku HTML, otwarty z dysku (file://) bez sieci.
//
//   node jeden/zbuduj.mjs && CHROME_PATH=/sciezka/do/chrome node test_jeden.mjs [katalog-na-zrzuty]
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { chromium } from "playwright-core";

const WEB = dirname(fileURLToPath(import.meta.url));
const PLIK = pathToFileURL(join(WEB, "kurs-offline.html")).href;
const kurs = JSON.parse(readFileSync(join(WEB, "dist/kurs.json"), "utf-8"));
const sprawdz = (warunek, opis) => { if (!warunek) throw new Error(`✘ ${opis}`); console.log(`✔ ${opis}`); };

const przegladarka = await chromium.launch({ executablePath: process.env.CHROME_PATH || "/usr/bin/google-chrome" });
try {
  const kontekst = await przegladarka.newContext({ locale: "pl-PL", viewport: { width: 1280, height: 860 } });
  await kontekst.setOffline(true);
  const strona = await kontekst.newPage();
  strona.setDefaultTimeout(60000);
  const bledy = [];
  const obce = new Set();
  strona.on("pageerror", (blad) => bledy.push(blad.message));
  kontekst.on("request", (zadanie) => { if (!/^(blob:|data:)/.test(zadanie.url()) && !zadanie.url().startsWith(PLIK)) obce.add(zadanie.url()); });
  const przycisk = (nazwa) => strona.getByRole("button", { name: nazwa, exact: true });
  const edytor = strona.locator(".edytor-ramka .cm-content");
  const wpisz = async (kod) => { await edytor.click(); await strona.keyboard.press("ControlOrMeta+a"); await strona.keyboard.press("Delete"); await strona.keyboard.insertText(kod); };

  await strona.goto(`${PLIK}?limit_ms=4000`);
  await strona.locator(".mapa a").first().waitFor();
  sprawdz(await strona.locator(".mapa a").count() === kurs.lekcje.length, `otwiera się z dysku, mapa ma ${kurs.lekcje.length} lekcji`);
  sprawdz(await strona.evaluate(async () => { await document.fonts.ready; return document.fonts.check("16px Lexend"); }), "czcionki są w pliku");
  if (process.argv[2]) await strona.screenshot({ path: join(process.argv[2], "7-jeden-plik.png") });

  for (const [slug, numer] of [["pierwsze_kroki", 1], ["sql", 1], ["pandas", 1]]) {
    const lekcja = kurs.lekcje.find((kandydat) => kandydat.slug === slug);
    await strona.evaluate((hash) => { location.hash = hash; }, `#/lekcja/${lekcja.kod}/cwiczenia/${numer}`);
    await strona.locator(".pasek .tytul").filter({ hasText: `${lekcja.numer}.` }).waitFor();
    await wpisz(lekcja.cwiczenia.kroki[numer - 1].rozwiazanie);
    await przycisk("Sprawdź").click();
    await strona.locator(".werdykt.ok").waitFor();
    sprawdz(true, `ćwiczenie z lekcji ${slug} zaliczone`);
  }
  await wpisz("while True:\n    pass");
  await przycisk("Uruchom").click();
  await strona.getByText(/Przerwano po 4 s/).waitFor();
  await strona.locator(".stan-pythona.gotowy").waitFor();
  sprawdz(true, "nieskończona pętla jest przerywana, a Python startuje od nowa");

  await strona.goto(`${PLIK}#/piaskownica`);
  await strona.reload();
  await przycisk("Uruchom").click();
  await strona.locator(".rysunek svg path").first().waitFor();
  sprawdz(!(await strona.locator(".punkty").innerText()).startsWith("0 "), "postęp przetrwał ponowne otwarcie, piaskownica rysuje");
  sprawdz(obce.size === 0, `strona nie prosi o nic spoza pliku ${[...obce].join(" ")}`);
  sprawdz(bledy.length === 0, `brak błędów JavaScript ${bledy.join("; ")}`);
  console.log("\nPlik offline działa.");
} finally {
  await przegladarka.close();
}
