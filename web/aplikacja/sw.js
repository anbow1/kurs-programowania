// Service worker: cała aplikacja działa offline po pierwszym uruchomieniu.
// WERSJA i PLIKI wpisuje web/zbuduj.py; nowa wersja = nowa pamięć, stara jest usuwana.
"use strict";

const WERSJA = "__WERSJA__";
const PLIKI = ["__PLIKI__"];
const PAMIEC = `kurs-${WERSJA}`;

self.addEventListener("install", (zdarzenie) => {
  zdarzenie.waitUntil(caches.open(PAMIEC).then((pamiec) => pamiec.addAll(PLIKI)));
  self.skipWaiting();
});

self.addEventListener("activate", (zdarzenie) => {
  zdarzenie.waitUntil(
    caches.keys().then((klucze) =>
      Promise.all(klucze.filter((klucz) => klucz.startsWith("kurs-") && klucz !== PAMIEC).map((klucz) => caches.delete(klucz))),
    ),
  );
  self.clients.claim();
});

// Najpierw pamięć, potem sieć; pliki spoza listy (np. pandas) zapisujemy przy pierwszym pobraniu.
self.addEventListener("fetch", (zdarzenie) => {
  if (zdarzenie.request.method !== "GET" || !zdarzenie.request.url.startsWith(self.location.origin)) return;
  zdarzenie.respondWith(
    caches.open(PAMIEC).then(async (pamiec) => {
      const zapisana = await pamiec.match(zdarzenie.request, { ignoreSearch: true });
      if (zapisana) return zapisana;
      const odpowiedz = await fetch(zdarzenie.request);
      if (odpowiedz.ok) pamiec.put(zdarzenie.request, odpowiedz.clone());
      return odpowiedz;
    }),
  );
});
