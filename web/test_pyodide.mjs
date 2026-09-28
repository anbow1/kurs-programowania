// Uruchamia cały kurs w Pyodide (tym samym, który trafia do telefonu), ale pod Node:
//   python web/zbuduj.py && node web/test_pyodide.mjs
// Sprawdza, że rozwiązania wzorcowe przechodzą, a nieruszone ćwiczenia są tylko "do zrobienia".
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const DIST = join(dirname(fileURLToPath(import.meta.url)), "dist");
const { loadPyodide } = createRequire(import.meta.url)(join(DIST, "pyodide", "pyodide.js"));
const POWOD_PRZEGLADARKI = "w przeglądarce";

const python = await loadPyodide({ indexURL: join(DIST, "pyodide") + "/" });
python.unpackArchive(new Uint8Array(readFileSync(join(DIST, "kurs.zip"))), "zip", { extractDir: "/kurs" });
python.runPython('import os, sys; sys.path.insert(0, "/kurs"); os.chdir("/kurs"); import most');
const dane = JSON.parse(readFileSync(join(DIST, "kurs.json"), "utf-8"));
const most = python.globals.get("most");

let bledy = 0;
for (const lekcja of dane.lekcje) {
  if (lekcja.pakiety.length) await python.loadPackage(lekcja.pakiety);
  const rozwiazania = JSON.parse(most.sprawdz(lekcja.kod, lekcja.rozwiazania));
  const szkielet = JSON.parse(most.sprawdz(lekcja.kod, lekcja.cwiczenia));
  const tylkoKomputer = rozwiazania.filter((t) => t.status === "pominiety" && t.komunikat.startsWith(POWOD_PRZEGLADARKI));
  const zleRozwiazania = rozwiazania.filter((t) => t.status !== "ok" && !tylkoKomputer.includes(t));
  const zleSzkielety = szkielet.filter((t) => t.status !== "do_zrobienia" && t.status !== "pominiety");
  const ok = rozwiazania.length - zleRozwiazania.length - tylkoKomputer.length;
  console.log(`${lekcja.kod} ${ok}/${rozwiazania.length} ok, ${tylkoKomputer.length} tylko na komputerze  ${lekcja.tytul}`);
  for (const t of [...zleRozwiazania, ...zleSzkielety]) {
    console.log(`   ✘ ${t.nazwa} [${t.status}] ${t.komunikat.split("\n").slice(0, 3).join(" | ")}`);
    bledy += 1;
  }
}

const uruchomienie = JSON.parse(most.uruchom("01", 'print("zażółć")\nimport sys\nsys.exit(3)\n'));
if (uruchomienie.wyjscie !== "zażółć\n" || uruchomienie.kod_wyjscia !== 3) {
  console.log("✘ uruchom:", uruchomienie);
  bledy += 1;
}
const wyjatek = JSON.parse(most.uruchom("01", "x = 1\n1 / 0\n"));
if (!wyjatek.wyjscie.endsWith("ZeroDivisionError: division by zero\n") || wyjatek.wyjscie.includes("most.py")) {
  console.log("✘ uruchom z wyjątkiem:", wyjatek);
  bledy += 1;
}
most.destroy();
console.log(bledy === 0 ? "\nWszystko działa w Pyodide." : `\nBłędów: ${bledy}`);
process.exit(bledy === 0 ? 0 : 1);
