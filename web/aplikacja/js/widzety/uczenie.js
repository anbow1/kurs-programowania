import { el, liczba, svg } from "../pomoc.js";
import { ramka, suwak } from "./ramka.js";

// Te same dane co w teorii lekcji: godziny nauki i punkty z testu.
const XS = [1, 2, 3, 4, 5, 6];
const YS = [3, 4, 8, 9, 12, 12];

export function regresja() {
  const TEMPO = 0.03;
  let [a, b, kroki] = [0, 0, 0];
  let klatka = 0;
  const x = (v) => 50 + v * 88;
  const y = (v) => 300 - v * 17;
  const prosta = svg("path", { "stroke-width": 4, style: "stroke:var(--kolor)" });
  const odchylenia = svg("g", { style: "fill:var(--czerwony);fill-opacity:.16;stroke:var(--czerwony);stroke-width:2" });
  const obszar = svg("clipPath", { id: "regresja-obszar" }, svg("rect", { x: 50, y: 10, width: 580, height: 290 }));
  const rysunek = svg("svg", { klasa: "duzy-tekst", viewBox: "0 0 660 340", role: "img" }, obszar,
    ...[0, 5, 10, 15].map((v) => svg("path", { d: `M50 ${y(v)}H630`, style: "stroke:var(--kratka)" })),
    ...[5, 10, 15].map((v) => svg("text", { x: 42, y: y(v) + 5, "text-anchor": "end" }, v)),
    svg("path", { d: "M50 10V300H630", fill: "none", "stroke-width": 2, style: "stroke:var(--linia)" }),
    ...XS.map((v) => svg("text", { x: x(v), y: 324, "text-anchor": "middle" }, v)),
    svg("g", { "clip-path": "url(#regresja-obszar)" }, odchylenia, prosta),
    ...XS.map((v, i) => svg("circle", { cx: x(v), cy: y(YS[i]), r: 8, style: "fill:var(--tekst)" })),
    // Podpisy na wierzchu i z obwódką, bo przy złej prostej kwadraty zajmują cały wykres.
    ...[[630, 292, "end", "godziny nauki"], [60, 24, "start", "punkty"]].map(([px, py, strona, tekst]) => svg("text", { x: px, y: py, "text-anchor": strona, style: "paint-order:stroke;stroke:var(--karta);stroke-width:6px" }, tekst)));
  const wynik = el("p", { klasa: "duze", "aria-live": "polite" });
  const wniosek = el("p", { klasa: "podpis" }, "Każdy czerwony kwadrat to jeden błąd podniesiony do kwadratu. Ustaw prostą tak, żeby ich łączne pole było jak najmniejsze.");
  const suwakA = suwak("a (nachylenie)", { od: -1, doo: 4, krok: 0.05, wartosc: a, format: (v) => liczba(v), naZmiane: (v) => { stop(); a = v; kroki = 0; rysuj(); } });
  const suwakB = suwak("b (przesunięcie)", { od: -3, doo: 8, krok: 0.05, wartosc: b, format: (v) => liczba(v), naZmiane: (v) => { stop(); b = v; kroki = 0; rysuj(); } });
  const blad = () => XS.reduce((suma, v, i) => suma + (a * v + b - YS[i]) ** 2, 0) / XS.length;

  function krok() {
    const bledy = XS.map((v, i) => a * v + b - YS[i]);
    const da = (2 / XS.length) * bledy.reduce((suma, r, i) => suma + r * XS[i], 0);
    const db = (2 / XS.length) * bledy.reduce((suma, r) => suma + r, 0);
    [a, b] = [a - TEMPO * da, b - TEMPO * db];
    kroki += 1;
  }
  function stop() { cancelAnimationFrame(klatka); klatka = 0; }
  function ucz(ile) {
    stop();
    const naKlatke = Math.max(1, Math.round(ile / 90));
    let zostalo = ile;
    const dalej = () => {
      for (let i = 0; i < naKlatke && zostalo > 0; i += 1) { krok(); zostalo -= 1; }
      rysuj();
      klatka = zostalo > 0 ? requestAnimationFrame(dalej) : 0;
    };
    dalej();
  }
  function rysuj() {
    for (const [etykieta, wartosc] of [[suwakA, a], [suwakB, b]]) {
      etykieta.querySelector("input").value = wartosc;
      etykieta.querySelector("output").textContent = liczba(wartosc);
    }
    prosta.setAttribute("d", `M${x(0)} ${y(b)}L${x(6.6)} ${y(a * 6.6 + b)}`);
    odchylenia.replaceChildren(...XS.map((v, i) => {
      const [gora, dol] = [y(YS[i]), y(a * v + b)].sort((p, q) => p - q);
      return svg("rect", { x: x(v), y: gora, width: dol - gora, height: dol - gora });
    }));
    rysunek.setAttribute("aria-label", `Prosta y = ${liczba(a)}x + ${liczba(b)} i sześć punktów`);
    wynik.textContent = `y = ${liczba(a)} · x ${b < 0 ? "−" : "+"} ${liczba(Math.abs(b))},  średni błąd = ${liczba(blad(), 3)}${kroki ? `  (kroków: ${kroki})` : ""}`;
  }
  rysuj();
  return { ...ramka("Dopasuj prostą", rysunek, wynik, el("div", { klasa: "rzad" }, suwakA, suwakB),
    el("div", { klasa: "rzad" }, [1, 10, 1000].map((ile) => el("button", { klasa: "maly", naClick: () => ucz(ile) }, ile === 1 ? "Jeden krok uczenia" : `${ile} kroków`)), el("button", { klasa: "maly cichy", naClick: () => { stop(); [a, b, kroki] = [0, 0, 0]; rysuj(); } }, "Od nowa")), wniosek), usun: stop };
}

export function spadek() {
  const f = (v) => 0.1 * v ** 4 - v ** 2 + 0.5 * v + 4;
  const pochodna = (v) => 0.4 * v ** 3 - 2 * v + 0.5;
  const KRAWEDZ = 3.8;
  const x = (v) => 350 + v * 88;
  const y = (v) => 290 - v * 24;
  let tempo = 0.1;
  let slad;
  const krzywa = `M${Array.from({ length: 153 }, (_, i) => -KRAWEDZ + i * 0.05).map((v) => `${x(v).toFixed(1)} ${y(f(v)).toFixed(1)}`).join("L")}`;
  const kropki = svg("g");
  const styczna = svg("path", { "stroke-width": 3, "stroke-dasharray": "7 6", style: "stroke:var(--czerwony)" });
  const kulka = svg("circle", { r: 12, style: "fill:var(--czerwony)" });
  const rysunek = svg("svg", { viewBox: "0 0 700 310", style: "cursor:pointer", role: "img", "aria-label": "Wykres błędu z dwoma dolinami i kulką",
    naClick: (z) => { const p = new DOMPoint(z.clientX, z.clientY).matrixTransform(rysunek.getScreenCTM().inverse()); postaw((p.x - 350) / 88); } },
  svg("path", { d: "M10 290H690", "stroke-width": 2, style: "stroke:var(--linia)" }), svg("path", { d: krzywa, fill: "none", "stroke-width": 4, style: "stroke:var(--kolor)" }), kropki, styczna, kulka);
  const opis = el("p", { klasa: "duze", "aria-live": "polite" });
  const wniosek = el("p", { klasa: "podpis" });

  function postaw(v) { slad = [Math.max(-3.6, Math.min(3.6, v))]; rysuj(); }
  function krok(ile) {
    for (let i = 0; i < ile && Math.abs(slad.at(-1)) <= KRAWEDZ; i += 1) slad.push(slad.at(-1) - tempo * pochodna(slad.at(-1)));
    rysuj();
  }
  function rysuj() {
    const v = slad.at(-1);
    const uciekla = Math.abs(v) > KRAWEDZ;
    const widoczne = Math.max(-KRAWEDZ, Math.min(KRAWEDZ, v));
    const d = pochodna(v);
    kropki.replaceChildren(...slad.slice(-60, -1).filter((s) => Math.abs(s) <= KRAWEDZ).map((s) => svg("circle", { cx: x(s), cy: y(f(s)), r: 5, style: "fill:var(--czerwony);opacity:.35" })));
    kulka.setAttribute("cx", x(widoczne));
    kulka.setAttribute("cy", y(f(widoczne)));
    kulka.setAttribute("opacity", uciekla ? 0.3 : 1);
    styczna.setAttribute("d", uciekla ? "" : `M${x(v - 0.7)} ${y(f(v) - 0.7 * d)}L${x(v + 0.7)} ${y(f(v) + 0.7 * d)}`);
    opis.textContent = uciekla ? "Kulka wyskoczyła poza wykres!" : `x = ${liczba(v)},  pochodna = ${liczba(d)},  następny krok = ${liczba(-tempo * d)}`;
    wniosek.textContent = uciekla ? "Krok był za duży. Zmniejsz tempo i postaw kulkę jeszcze raz."
      : Math.abs(d) > 0.02 ? (slad.length > 25 ? "Kulka skacze ze zbocza na zbocze i nie może się zatrzymać: tempo jest za duże." : "Pochodna dodatnia: funkcja rośnie w prawo, więc krok jest w lewo. Ujemna: odwrotnie.")
        : v < 0 ? "Pochodna prawie 0: to najniższy punkt całego wykresu." : "Pochodna prawie 0, więc kulka stoi. Ale to tylko lokalne minimum: po lewej jest głębsza dolina.";
  }
  postaw(3.4);
  return ramka("Kulka szuka dna", rysunek, opis,
    el("div", { klasa: "rzad" }, suwak("Tempo uczenia", { od: 0.02, doo: 0.8, krok: 0.02, wartosc: tempo, format: (v) => liczba(v), naZmiane: (v) => { tempo = v; rysuj(); } }),
      el("button", { klasa: "maly glowny", naClick: () => krok(1) }, "Krok"), el("button", { klasa: "maly", naClick: () => krok(30) }, "30 kroków"),
      [["Start z lewej", -3.4], ["Start z prawej", 3.4]].map(([nazwa, v]) => el("button", { klasa: "maly cichy", naClick: () => postaw(v) }, nazwa))), wniosek);
}
