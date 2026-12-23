// Python (Pyodide) w osobnym wątku. Strona nie zamarza, a zapętlony kod
// da się przerwać, kończąc cały wątek i startując nowy.

import { nowyWatek } from "./pliki.js";

// Kod, który działa dłużej, to prawie na pewno nieskończona pętla.
const LIMIT_MS = Number(new URLSearchParams(location.search).get("limit_ms")) || 15000;
const LIMIT_LADOWANIA_MS = 180000;

let watek = null;
let gotowy = null;
let licznik = 0;
const oczekujace = new Map();
const sluchacze = new Set();
let status = { stan: "start", tekst: "Python jeszcze śpi" };

/** Woła funkcję przy każdej zmianie stanu (i od razu z bieżącym). Zwraca funkcję odpinającą. */
export function sluchajStatusu(funkcja) {
  sluchacze.add(funkcja);
  funkcja(status);
  return () => sluchacze.delete(funkcja);
}

function ustawStatus(stan, tekst) {
  status = { stan, tekst };
  for (const funkcja of sluchacze) funkcja(status);
}

export function przygotuj() {
  if (gotowy) return gotowy;
  watek = nowyWatek();
  watek.onmessage = ({ data }) => {
    const zadanie = oczekujace.get(data.id);
    if (!zadanie) return;
    oczekujace.delete(data.id);
    clearTimeout(zadanie.zegar);
    if (data.blad) zadanie.odrzuc(new Error(data.blad));
    else zadanie.rozwiaz(data.wynik);
  };
  watek.onerror = (zdarzenie) => zakoncz(`Błąd Pythona: ${zdarzenie.message}`);
  ustawStatus("laduje", "Uruchamiam Pythona…");
  gotowy = wyslij("przygotuj", [], LIMIT_LADOWANIA_MS).then(
    () => ustawStatus("gotowy", "Python gotowy"),
    (blad) => {
      gotowy = null;
      ustawStatus("blad", "Python nie wystartował");
      throw blad;
    },
  );
  return gotowy;
}

function wyslij(polecenie, argumenty, limit) {
  const id = ++licznik;
  return new Promise((rozwiaz, odrzuc) => {
    const zegar = setTimeout(() => {
      // Najpierw własny komunikat, potem restart — inaczej restart odrzuciłby zadanie ogólnym powodem.
      oczekujace.delete(id);
      odrzuc(new Error(`Przerwano po ${Math.round(limit / 1000)} s. Czy pętla na pewno kiedyś się kończy?`));
      restart();
    }, limit);
    oczekujace.set(id, { rozwiaz, odrzuc, zegar });
    watek.postMessage({ id, polecenie, argumenty });
  });
}

function zakoncz(powod) {
  for (const { odrzuc, zegar } of oczekujace.values()) {
    clearTimeout(zegar);
    odrzuc(new Error(powod));
  }
  oczekujace.clear();
}

export function restart() {
  watek?.terminate();
  watek = null;
  gotowy = null;
  zakoncz("Program zatrzymany.");
  przygotuj().catch((blad) => console.warn(blad));
}

async function wykonaj(polecenie, argumenty, pakiety = []) {
  await przygotuj();
  ustawStatus("zajety", pakiety.includes("pandas") ? "Ładuję biblioteki…" : "Liczę…");
  try {
    // Pobieranie biblioteki ma osobny, długi limit: wolne łącze to nie nieskończona pętla.
    if (pakiety.length) await wyslij("pakiety", [pakiety], LIMIT_LADOWANIA_MS);
    ustawStatus("zajety", "Liczę…");
    return await wyslij(polecenie, argumenty, LIMIT_MS);
  } finally {
    if (status.stan === "zajety") ustawStatus("gotowy", "Python gotowy");
  }
}

const zImportow = (kody) => ["pandas", "sqlite3"].filter((pakiet) => kody.some((kod) => new RegExp(`^\\s*(import|from) ${pakiet}\\b`, "m").test(kod)));

export const uruchom = (lekcja, poprzednie, kod) => wykonaj("uruchom", [lekcja, JSON.stringify(poprzednie), kod], zImportow([...poprzednie, kod]));
export const przesledz = (lekcja, poprzednie, kod) => wykonaj("przesledz", [lekcja, JSON.stringify(poprzednie), kod], zImportow([...poprzednie, kod]));
export const uruchomSql = (kod) => wykonaj("uruchom_sql", [kod], ["sqlite3"]);
export const sprawdz = (lekcja, opis) => wykonaj("sprawdz", [lekcja.kod, JSON.stringify(opis)], lekcja.pakiety);
