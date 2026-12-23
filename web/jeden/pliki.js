// Zamiennik aplikacja/js/pliki.js dla wersji w jednym pliku HTML: wszystko jest w samej stronie
// (<script type="text/plain" data-plik="…">), spakowane gzipem i zapisane w base64.
import startWatku from "./start_watku.js?tekst";

export const JEDEN_PLIK = true;

async function rozpakuj(wezel) {
  const binarnie = atob(wezel.textContent);
  wezel.remove(); // tekst nie jest już potrzebny, a zajmuje sporo pamięci
  const bajty = new Uint8Array(binarnie.length);
  for (let i = 0; i < binarnie.length; i += 1) bajty[i] = binarnie.charCodeAt(i);
  const strumien = new Blob([bajty]).stream().pipeThrough(new DecompressionStream("gzip"));
  const tresc = await new Response(strumien).arrayBuffer();
  return new Blob([tresc], { type: wezel.dataset.typ });
}

const wezelPliku = (nazwa) => document.querySelector(`script[data-plik="${nazwa}"]`);

export async function wczytajKurs() {
  if (typeof DecompressionStream === "undefined") throw new Error("ta przeglądarka jest za stara. Zaktualizuj ją albo otwórz plik w Chrome, Edge lub Firefoksie");
  return JSON.parse(await (await rozpakuj(wezelPliku("kurs.json"))).text());
}

let pliki = null;

async function wszystkiePliki() {
  const wynik = {};
  for (const wezel of document.querySelectorAll("script[data-plik]")) {
    const nazwa = wezel.dataset.plik;
    if (nazwa !== "kurs.json") wynik[nazwa] = await rozpakuj(wezel);
  }
  return wynik;
}

export function nowyWatek() {
  const adres = URL.createObjectURL(new Blob([startWatku], { type: "text/javascript" }));
  const watek = new Worker(adres);
  // Rozpakowane pliki zostają w pamięci: po przerwaniu nieskończonej pętli nowy wątek dostaje te same.
  pliki ??= wszystkiePliki();
  pliki.then((gotowe) => watek.postMessage({ pliki: gotowe }), (blad) => watek.postMessage({ bladPlikow: String(blad?.message ?? blad) }));
  return watek;
}
