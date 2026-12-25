import { el, liczba, odmien, svg } from "../pomoc.js";
import { ramka, suwak } from "./ramka.js";

/** Zgadywanie liczby: pasek pokazuje, które liczby jeszcze wchodzą w grę. */
export function zgadywanie() {
  const OD = 1;
  const DO = 1000;
  let gra;
  const x = (n) => 20 + ((n - OD) / (DO - OD)) * 660;
  const rysunek = svg("svg", { klasa: "duzy-tekst", viewBox: "0 0 700 96", role: "img" });
  const komunikat = el("p", { klasa: "duze", "aria-live": "polite" });
  const historia = el("p", { klasa: "podpis" });
  const pole = el("input", { type: "number", min: OD, max: DO, inputmode: "numeric", "aria-label": "Twój strzał", style: "width:7em" });
  const strzel = el("button", { klasa: "maly glowny", type: "submit" }, "Strzał");
  const formularz = el("form", { klasa: "rzad", naSubmit: (z) => { z.preventDefault(); strzal(Number(pole.value)); } }, pole, strzel,
    el("button", { klasa: "maly", type: "button", naClick: () => { if (!gra.koniec) strzal(Math.floor((gra.lewy + gra.prawy) / 2)); } }, "Strzel w środek"),
    el("button", { klasa: "maly cichy", type: "button", naClick: nowa }, "Nowa liczba"));

  function nowa() {
    gra = { liczba: OD + Math.floor(Math.random() * (DO - OD + 1)), lewy: OD, prawy: DO, strzaly: [], koniec: false };
    pole.value = "";
    komunikat.textContent = "Mam liczbę od 1 do 1000. Strzelaj!";
    rysuj();
  }
  function strzal(n) {
    if (gra.koniec) return;
    if (!Number.isInteger(n) || n < OD || n > DO) { komunikat.textContent = "Podaj liczbę całkowitą od 1 do 1000."; return; }
    gra.strzaly.push(n);
    if (n === gra.liczba) {
      gra.koniec = true;
      [gra.lewy, gra.prawy] = [n, n];
      const ile = gra.strzaly.length;
      komunikat.textContent = `Trafione! ${odmien(ile, "strzał", "strzały", "strzałów")}. ${ile > 10 ? "Połowieniem zawsze wystarczy 10." : "Połowienie nigdy nie potrzebuje więcej niż 10."}`;
    } else if (n < gra.liczba) {
      gra.lewy = Math.max(gra.lewy, n + 1);
      komunikat.textContent = `${n}? Więcej!`;
    } else {
      gra.prawy = Math.min(gra.prawy, n - 1);
      komunikat.textContent = `${n}? Mniej!`;
    }
    pole.value = "";
    rysuj();
  }
  function rysuj() {
    const zostalo = gra.prawy - gra.lewy + 1;
    rysunek.setAttribute("aria-label", `Możliwe liczby: od ${gra.lewy} do ${gra.prawy}`);
    const szerokosc = Math.max(5, x(gra.prawy) - x(gra.lewy));
    const srodek = Math.max(70, Math.min(630, (x(gra.lewy) + x(gra.prawy)) / 2));
    rysunek.replaceChildren(
      svg("rect", { x: 20, y: 40, width: 660, height: 26, rx: 8, style: "fill:var(--k-linia);stroke:var(--linia)" }),
      svg("rect", { x: Math.min(x(gra.lewy), 675), y: 40, width: szerokosc, height: 26, rx: Math.min(8, szerokosc / 2), style: "fill:var(--kolor)" }),
      ...gra.strzaly.map((n) => svg("path", { d: `M${x(n)} 32V74`, "stroke-width": 2, style: "stroke:var(--tekst)" })),
      svg("text", { x: srodek, y: 26, "text-anchor": "middle", style: "font-weight:700" }, gra.lewy === gra.prawy ? gra.lewy : `${gra.lewy} – ${gra.prawy}`));
    historia.textContent = gra.strzaly.length ? `Strzały: ${gra.strzaly.join(", ")}. ${gra.koniec ? "" : `Zostało możliwości: ${zostalo}.`}` : "Kolorowe pole to liczby, które jeszcze wchodzą w grę.";
    strzel.disabled = gra.koniec;
  }
  nowa();
  return ramka("Więcej czy mniej?", rysunek, komunikat, formularz, historia);
}

/** Zapis kolejnych porównań: każda klatka to [stan listy, porównywane miejsca]. */
function przebiegWybierania(dane) {
  const t = [...dane];
  const klatki = [];
  for (let i = 0; i < t.length; i += 1) {
    let min = i;
    for (let j = i + 1; j < t.length; j += 1) {
      klatki.push([[...t], [min, j]]);
      if (t[j] < t[min]) min = j;
    }
    [t[i], t[min]] = [t[min], t[i]];
  }
  return [...klatki, [t, []]];
}

function przebiegScalania(dane) {
  const t = [...dane];
  const klatki = [];
  function sortuj(od, doo) { // przedział [od, doo)
    if (doo - od < 2) return;
    const srodek = Math.floor((od + doo) / 2);
    sortuj(od, srodek);
    sortuj(srodek, doo);
    const [a, b] = [t.slice(od, srodek), t.slice(srodek, doo)];
    let [i, j] = [0, 0];
    while (i < a.length && j < b.length) {
      klatki.push([[...t], [od + i + j, srodek + j]]);
      if (a[i] <= b[j]) { t[od + i + j] = a[i]; i += 1; } else { t[od + i + j] = b[j]; j += 1; }
      // Reszta obu kupek zajmuje dalsze miejsca, żeby na rysunku nic nie znikało.
      [...a.slice(i), ...b.slice(j)].forEach((v, k) => { t[od + i + j + k] = v; });
    }
  }
  sortuj(0, t.length);
  return [...klatki, [t, []]];
}

export function sortowanie() {
  const SEKUND = 9; // tyle trwa wolniejsza metoda, niezależnie od liczby elementów
  let ile = 24;
  let klatka = 0;
  let dane = [];
  const tory = [["Przez wybieranie", przebiegWybierania], ["Przez scalanie", przebiegScalania]].map(([nazwa, przebieg]) => {
    const rysunek = svg("svg", { viewBox: "0 0 340 150", role: "img", "aria-label": nazwa });
    const licznik = el("b", {});
    return { nazwa, przebieg, rysunek, licznik, wezel: el("div", { style: "flex:1 1 260px" }, el("p", { style: "margin:0 0 4px" }, `${nazwa}: `, licznik), rysunek) };
  });
  const start = el("button", { klasa: "maly glowny", naClick: () => (klatka ? stop() : graj()) }, "Start");
  const wniosek = el("p", { klasa: "podpis", "aria-live": "polite" });

  function pokaz(tor, numer) {
    const [t, porownywane] = tor.klatki[Math.min(numer, tor.klatki.length - 1)];
    const koniec = numer >= tor.klatki.length - 1;
    const w = 340 / t.length;
    tor.rysunek.replaceChildren(...t.map((v, i) => svg("rect", {
      x: (i * w + w * 0.08).toFixed(2), y: (150 - (v / t.length) * 144).toFixed(1), width: (w * 0.84).toFixed(2), height: ((v / t.length) * 144).toFixed(1), rx: Math.min(3, w / 4),
      style: `fill:var(${porownywane.includes(i) ? "--czerwony" : koniec ? "--ok" : "--kolor"})`,
    })));
    tor.licznik.textContent = `${odmien(Math.min(numer, tor.klatki.length - 1), "porównanie", "porównania", "porównań")}${koniec ? " ✓" : ""}`;
  }
  function stop() {
    cancelAnimationFrame(klatka);
    klatka = 0;
    start.textContent = "Start";
  }
  function potasuj() {
    stop();
    dane = Array.from({ length: ile }, (_, i) => i + 1);
    for (let i = ile - 1; i > 0; i -= 1) { const j = Math.floor(Math.random() * (i + 1)); [dane[i], dane[j]] = [dane[j], dane[i]]; }
    for (const tor of tory) { tor.klatki = tor.przebieg(dane); pokaz(tor, 0); }
    wniosek.textContent = "Obie metody dostają te same liczby i robią tyle samo porównań na sekundę.";
  }
  function graj() {
    const razem = Math.max(...tory.map((tor) => tor.klatki.length - 1));
    let poczatek = null;
    start.textContent = "Stop";
    const rysuj = (teraz) => {
      poczatek ??= teraz;
      const numer = Math.floor(((teraz - poczatek) / 1000 / SEKUND) * razem);
      tory.forEach((tor) => pokaz(tor, numer));
      if (numer < razem) { klatka = requestAnimationFrame(rysuj); return; }
      stop();
      const [a, b] = tory.map((tor) => tor.klatki.length - 1);
      wniosek.textContent = `${ile} liczb: ${a} porównań kontra ${b}, czyli ${liczba(a / b, 1)} razy więcej. Zwiększ liczbę elementów i sprawdź, jak zmienia się ta przewaga.`;
    };
    klatka = requestAnimationFrame(rysuj);
  }
  potasuj();
  return { ...ramka("Wyścig sortowań", el("div", { klasa: "rzad", style: "align-items:flex-start" }, tory.map((tor) => tor.wezel)),
    el("div", { klasa: "rzad" }, suwak("Ile liczb", { od: 8, doo: 64, krok: 8, wartosc: ile, naZmiane: (v) => { ile = v; potasuj(); } }), start, el("button", { klasa: "maly cichy", naClick: potasuj }, "Potasuj")), wniosek), usun: stop };
}

const WZORY = {
  Szybowiec: [".#.", "..#", "###"],
  Migacz: ["###"],
  Kwadrat: ["##", "##"],
  "Pięć pól (R-pentomino)": [".##", "##.", ".#."],
  Żołądź: [".#.....", "...#...", "##..###"],
  "Statek kosmiczny": [".#..#", "#....", "#...#", "####."],
};

export function zycie() {
  const [W, K, BOK] = [22, 36, 20];
  let plansza;
  let pokolenie = 0;
  let zegar = null;
  let kursor = null; // pole wybrane klawiaturą
  const pola = Array.from({ length: W }, (_, w) => Array.from({ length: K }, (_, k) => svg("rect", { x: k * BOK + 1, y: w * BOK + 1, width: BOK - 2, height: BOK - 2, rx: 4 })));
  const ramkaKursora = svg("rect", { width: BOK, height: BOK, fill: "none", "stroke-width": 3, style: "stroke:var(--czerwony)", visibility: "hidden" });
  const rysunek = svg("svg", { viewBox: `0 0 ${K * BOK} ${W * BOK}`, tabindex: 0, role: "application", "aria-label": "Plansza gry w życie. Strzałki wybierają pole, spacja je przełącza.", style: "cursor:pointer;background:var(--k-linia);border-radius:12px",
    naPointerdown: (z) => { const [w, k] = pole(z); przelacz(w, k); maluj = plansza[w][k]; if (z.pointerType === "mouse") rysunek.setPointerCapture(z.pointerId); },
    naPointermove: (z) => { if (!rysunek.hasPointerCapture(z.pointerId)) return; const [w, k] = pole(z); if (plansza[w]?.[k] !== undefined && plansza[w][k] !== maluj) przelacz(w, k); },
    naKeydown: (z) => {
      const ruch = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] }[z.key];
      if (!ruch && z.key !== " ") return;
      z.preventDefault();
      kursor ??= [W >> 1, K >> 1];
      if (ruch) kursor = [(kursor[0] + ruch[0] + W) % W, (kursor[1] + ruch[1] + K) % K];
      else przelacz(...kursor);
      ramkaKursora.setAttribute("x", kursor[1] * BOK);
      ramkaKursora.setAttribute("y", kursor[0] * BOK);
      ramkaKursora.setAttribute("visibility", "visible");
    } }, ...pola.flat(), ramkaKursora);
  let maluj = 0;
  const podpis = el("p", { klasa: "duze", "aria-live": "off" });
  const start = el("button", { klasa: "maly glowny", naClick: () => (zegar ? stop() : graj()) }, "Start");
  const wybor = el("select", { "aria-label": "Wzór", naChange: () => wstaw(wybor.value) }, [...Object.keys(WZORY), "Losowo", "Pusta plansza"].map((nazwa) => el("option", { value: nazwa }, nazwa)));

  function pole(zdarzenie) {
    const p = new DOMPoint(zdarzenie.clientX, zdarzenie.clientY).matrixTransform(rysunek.getScreenCTM().inverse());
    return [Math.max(0, Math.min(W - 1, Math.floor(p.y / BOK))), Math.max(0, Math.min(K - 1, Math.floor(p.x / BOK)))];
  }
  function przelacz(w, k) {
    plansza[w][k] = 1 - plansza[w][k];
    rysuj();
  }
  function wstaw(nazwa) {
    stop();
    pokolenie = 0;
    plansza = Array.from({ length: W }, () => Array.from({ length: K }, () => (nazwa === "Losowo" && Math.random() < 0.3 ? 1 : 0)));
    const wzor = WZORY[nazwa] ?? [];
    wzor.forEach((wiersz, w) => [...wiersz].forEach((znak, k) => { plansza[w + ((W - wzor.length) >> 1)][k + ((K - wiersz.length) >> 1)] = znak === "#" ? 1 : 0; }));
    rysuj();
  }
  function krok() {
    const sasiedzi = (w, k) => [-1, 0, 1].reduce((suma, dw) => suma + [-1, 0, 1].reduce((s, dk) => s + (dw || dk ? plansza[(w + dw + W) % W][(k + dk + K) % K] : 0), 0), 0);
    plansza = plansza.map((wiersz, w) => wiersz.map((stan, k) => { const s = sasiedzi(w, k); return s === 3 || (stan && s === 2) ? 1 : 0; }));
    pokolenie += 1;
    rysuj();
  }
  function graj() {
    zegar = setInterval(krok, 140);
    start.textContent = "Stop";
  }
  function stop() {
    clearInterval(zegar);
    zegar = null;
    start.textContent = "Start";
  }
  function rysuj() {
    let zywe = 0;
    plansza.forEach((wiersz, w) => wiersz.forEach((stan, k) => { zywe += stan; pola[w][k].style.fill = `var(${stan ? "--kolor" : "--karta"})`; }));
    podpis.textContent = `Pokolenie ${pokolenie}, żywych pól: ${zywe}`;
  }
  wstaw("Szybowiec");
  return { ...ramka("Gra w życie", rysunek, podpis, el("div", { klasa: "rzad" }, start, el("button", { klasa: "maly", naClick: () => { stop(); krok(); } }, "Jeden krok"), wybor)), usun: stop };
}
