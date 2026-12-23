// Python (Pyodide) w osobnym wątku. Rozmowę z tej strony prowadzi js/python.js.
/* global importScripts, loadPyodide */
"use strict";

// Wersja w jednym pliku HTML podstawia własny adres (web/jeden/start_watku.js).
const BAZA = self.KURS_BAZA ?? new URL("./", self.location).href;

importScripts(`${BAZA}pyodide/pyodide.js`);

let python = null;

async function przygotuj() {
  python = await loadPyodide({ indexURL: `${BAZA}pyodide/` });
  const odpowiedz = await fetch(`${BAZA}kurs.zip`);
  if (!odpowiedz.ok) throw new Error(`nie udało się pobrać kursu (HTTP ${odpowiedz.status})`);
  python.unpackArchive(await odpowiedz.arrayBuffer(), "zip", { extractDir: "/kurs" });
  python.runPython(`
import os, sys
sys.path.insert(0, "/kurs")
os.chdir("/kurs")
import most
`);
}

function wywolaj(funkcja, argumenty) {
  const most = python.globals.get("most");
  try {
    return JSON.parse(most[funkcja](...argumenty));
  } finally {
    most.destroy();
  }
}

self.onmessage = async ({ data: { id, polecenie, argumenty } }) => {
  try {
    let wynik = true;
    if (polecenie === "przygotuj") await przygotuj();
    else if (polecenie === "pakiety") await python.loadPackage(argumenty[0]);
    else wynik = wywolaj(polecenie, argumenty);
    self.postMessage({ id, wynik });
  } catch (blad) {
    self.postMessage({ id, blad: String(blad?.message ?? blad) });
  }
};
