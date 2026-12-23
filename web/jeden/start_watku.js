// Początek wątku w wersji jednoplikowej. Udaje serwer: worker.js i Pyodide proszą o pliki po adresach,
// a dostają je z paczki przysłanej przez stronę.
"use strict";
(() => {
  const BAZA = "https://kurs.invalid/";
  const kolejka = [];
  const prawdziwyImport = self.importScripts.bind(self);

  self.KURS_BAZA = BAZA;
  self.onmessage = (zdarzenie) => {
    const { pliki, bladPlikow } = zdarzenie.data;
    if (bladPlikow) throw new Error(`nie udało się rozpakować kursu: ${bladPlikow}`);
    if (!pliki) return void kolejka.push(zdarzenie);

    const znajdz = (adres) => {
      const pelny = String(adres?.url ?? adres);
      return pelny.startsWith(BAZA) ? pliki[pelny.slice(BAZA.length)] : undefined;
    };
    const prawdziwyFetch = self.fetch.bind(self);
    self.fetch = async (adres, opcje) => {
      const plik = znajdz(adres);
      if (plik) return new Response(plik, { headers: { "Content-Type": plik.type, "Content-Length": String(plik.size) } });
      if (String(adres?.url ?? adres).startsWith(BAZA)) return new Response("", { status: 404 });
      return prawdziwyFetch(adres, opcje);
    };
    self.importScripts = (...adresy) => {
      for (const adres of adresy) {
        const plik = znajdz(adres);
        if (!plik) { prawdziwyImport(adres); continue; }
        const tymczasowy = URL.createObjectURL(plik);
        try { prawdziwyImport(tymczasowy); } finally { URL.revokeObjectURL(tymczasowy); }
      }
    };

    self.onmessage = null;
    self.importScripts(`${BAZA}worker.js`); // ustawia właściwe self.onmessage
    for (const czekajace of kolejka) self.onmessage(czekajace);
  };
})();
