// Cały kurs w Pyodide (tym samym, którego używa przeglądarka), ale pod Node:
//   python web/zbuduj.py && node web/test_pyodide.mjs
// Rozwiązania muszą przechodzić, nieruszone ćwiczenia być tylko „do zrobienia”, a przykłady z teorii działać.
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const DIST = join(dirname(fileURLToPath(import.meta.url)), "dist");
const { loadPyodide } = createRequire(import.meta.url)(join(DIST, "pyodide", "pyodide.js"));
const TYLKO_KOMPUTER = "w przeglądarce";

const python = await loadPyodide({ indexURL: join(DIST, "pyodide") + "/" });
python.unpackArchive(new Uint8Array(readFileSync(join(DIST, "kurs.zip"))), "zip", { extractDir: "/kurs" });
python.runPython('import os, sys; sys.path.insert(0, "/kurs"); os.chdir("/kurs"); import most');
const { lekcje } = JSON.parse(readFileSync(join(DIST, "kurs.json"), "utf-8"));
const most = python.globals.get("most");
let bledy = 0;
const zle = (opis) => { console.log(`   ✘ ${opis}`); bledy += 1; };

for (const lekcja of lekcje) {
  if (lekcja.pakiety.length) await python.loadPackage(lekcja.pakiety);
  const { wstep, kroki, zakonczenie } = lekcja.cwiczenia;
  const szkielety = kroki.map((krok) => krok.kod);
  const testuj = (bloki, numer = 1) => {
    const wynik = JSON.parse(most.sprawdz(lekcja.kod, JSON.stringify({ wstep, zakonczenie, numer, bloki, szkielety })));
    if (!wynik.testy) throw new Error(JSON.stringify(wynik));
    return wynik.testy;
  };
  const rozwiazane = testuj(kroki.map((krok) => krok.rozwiazanie));
  const naKomputerze = rozwiazane.filter((t) => t.status === "pominiety" && t.komunikat.startsWith(TYLKO_KOMPUTER));
  for (const t of rozwiazane) if (t.status !== "ok" && !naKomputerze.includes(t)) zle(`${t.nazwa} [${t.status}] ${t.komunikat.split("\n").slice(0, 3).join(" | ")}`);
  for (const t of testuj(szkielety)) if (!["do_zrobienia", "pominiety"].includes(t.status)) zle(`szkielet: ${t.nazwa} [${t.status}]`);
  for (const krok of kroki) if (!rozwiazane.some((t) => t.cwiczenie === krok.numer)) zle(`ćwiczenie ${krok.numer} nie ma testu`);

  const poprzednie = [];
  let przyklady = 0;
  for (const [, jezyk, celowyBlad, kod] of lekcja.teoria.matchAll(/^```(python|sql) uruchom( blad)?\n(.*?)^```/gms)) {
    const elementy = JSON.parse(jezyk === "sql" ? most.uruchom_sql(kod) : most.uruchom(lekcja.kod, JSON.stringify(poprzednie), kod));
    const blad = elementy.find((element) => element.typ === "blad");
    if (Boolean(blad) !== Boolean(celowyBlad)) zle(`przykład: ${JSON.stringify(blad)}\n${kod}`);
    if (jezyk === "python") poprzednie.push(kod);
    przyklady += 1;
  }
  console.log(`${lekcja.kod} ${rozwiazane.length - naKomputerze.length} testów, ${naKomputerze.length} tylko na komputerze, ${przyklady} przykładów  ${lekcja.tytul}`);
}

most.destroy();
console.log(bledy === 0 ? "\nWszystko działa w Pyodide." : `\nBłędów: ${bledy}`);
process.exit(bledy === 0 ? 0 : 1);
