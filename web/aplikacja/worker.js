// Python (Pyodide) w osobnym wątku: interfejs nie zamarza, a zapętlony kod ucznia
// da się przerwać, kończąc cały worker (app.js robi to po limicie czasu).
/* global importScripts, loadPyodide */
"use strict";

importScripts("pyodide/pyodide.js");

let python = null;
const zaladowanePakiety = new Set();

async function przygotuj() {
  python = await loadPyodide({ indexURL: new URL("pyodide/", self.location).href });
  const archiwum = await (await fetch("kurs.zip")).arrayBuffer();
  python.unpackArchive(archiwum, "zip", { extractDir: "/kurs" });
  python.runPython(`
import os, sys
sys.path.insert(0, "/kurs")
os.chdir("/kurs")
import most
`);
}

async function zaladujPakiety(pakiety) {
  const brakujace = pakiety.filter((pakiet) => !zaladowanePakiety.has(pakiet));
  if (brakujace.length === 0) return;
  self.postMessage({ typ: "status", tekst: `Ładuję pakiety: ${brakujace.join(", ")}…` });
  await python.loadPackage(brakujace);
  brakujace.forEach((pakiet) => zaladowanePakiety.add(pakiet));
  self.postMessage({ typ: "status", tekst: "Python gotowy." });
}

function wywolaj(funkcja, ...argumenty) {
  const most = python.globals.get("most");
  try {
    return JSON.parse(most[funkcja](...argumenty));
  } finally {
    most.destroy();
  }
}

self.onmessage = async (zdarzenie) => {
  const { id, polecenie, lekcja, kod, pakiety } = zdarzenie.data;
  try {
    if (polecenie === "przygotuj") {
      await przygotuj();
      self.postMessage({ id, wynik: true });
      return;
    }
    await zaladujPakiety(pakiety || []);
    if (polecenie === "sprawdz") {
      self.postMessage({ id, wynik: wywolaj("sprawdz", lekcja, kod) });
    } else if (polecenie === "uruchom") {
      self.postMessage({ id, wynik: wywolaj("uruchom", lekcja, kod) });
    } else {
      throw new Error(`nieznane polecenie: ${polecenie}`);
    }
  } catch (blad) {
    self.postMessage({ id, blad: String(blad && blad.message ? blad.message : blad) });
  }
};
