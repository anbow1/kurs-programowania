import { el, liczba, odmien, svg } from "../pomoc.js";
import { ramka, suwak } from "./ramka.js";

const MIASTA = { Szczecin: [70, 90], Gdańsk: [300, 40], Olsztyn: [450, 75], Białystok: [610, 130], Poznań: [180, 185], Warszawa: [450, 195], Łódź: [335, 235], Wrocław: [180, 300], Lublin: [580, 280], Katowice: [310, 350], Kraków: [410, 375], Rzeszów: [560, 380] };
const DROGI = [["Szczecin", "Gdańsk"], ["Szczecin", "Poznań"], ["Gdańsk", "Olsztyn"], ["Gdańsk", "Poznań"], ["Olsztyn", "Białystok"], ["Olsztyn", "Warszawa"], ["Białystok", "Warszawa"], ["Poznań", "Łódź"], ["Poznań", "Wrocław"], ["Warszawa", "Łódź"], ["Warszawa", "Lublin"], ["Łódź", "Katowice"], ["Wrocław", "Katowice"], ["Katowice", "Kraków"], ["Kraków", "Rzeszów"], ["Lublin", "Rzeszów"]];

export function bfs() {
  const sasiedzi = Object.fromEntries(Object.keys(MIASTA).map((m) => [m, DROGI.filter((d) => d.includes(m)).map((d) => (d[0] === m ? d[1] : d[0]))]));
  let [start, cel, stan] = ["Szczecin", "Rzeszów", null];
  let wybierany = "start";
  const rysunek = svg("svg", { viewBox: "0 0 690 420" });
  const opis = el("p", { klasa: "podpis", "aria-live": "polite" });
  const kolejka = el("p", { klasa: "duze" });
  const krok = el("button", { klasa: "maly glowny", naClick: () => { nastepny(); rysuj(); } }, "Następny krok");

  function wyzeruj() {
    stan = { odleglosc: { [start]: 0 }, skad: {}, kolejka: [start], biezace: null, koniec: false };
    rysuj();
  }
  function nastepny() {
    if (stan.koniec) return;
    stan.biezace = stan.kolejka.shift();
    if (stan.biezace === cel) { stan.koniec = true; return; }
    for (const s of sasiedzi[stan.biezace]) if (!(s in stan.odleglosc)) { stan.odleglosc[s] = stan.odleglosc[stan.biezace] + 1; stan.skad[s] = stan.biezace; stan.kolejka.push(s); }
  }
  function sciezka() {
    const wynik = [cel];
    while (wynik[0] !== start) wynik.unshift(stan.skad[wynik[0]]);
    return wynik;
  }
  function wybierz(miasto) {
    if (wybierany === "start") { start = miasto; wybierany = "cel"; } else if (miasto !== start) { cel = miasto; wybierany = "start"; }
    if (cel === start) cel = start === "Rzeszów" ? "Szczecin" : "Rzeszów";
    wyzeruj();
  }
  function rysuj() {
    const droga = stan.koniec ? sciezka() : [];
    const naDrodze = (a, b) => droga.some((m, i) => (m === a && droga[i + 1] === b) || (m === b && droga[i + 1] === a));
    const barwy = ["--c-agenci", "--c-warsztat", "--c-dane", "--c-python", "--c-ai", "--cichy", "--cichy"];
    rysunek.replaceChildren(
      ...DROGI.map(([a, b]) => svg("path", { d: `M${MIASTA[a].join(" ")}L${MIASTA[b].join(" ")}`, "stroke-width": naDrodze(a, b) ? 8 : 3, "stroke-linecap": "round", style: `stroke:var(${naDrodze(a, b) ? "--czerwony" : "--linia"})` })),
      ...Object.entries(MIASTA).map(([m, [x, y]]) => {
        const d = stan.odleglosc[m];
        const znane = d !== undefined;
        return svg("g", { role: "button", tabindex: 0, "aria-label": `${m}${znane ? `, odległość ${d}` : ""}`, style: "cursor:pointer", naClick: () => wybierz(m), naKeydown: (z) => { if (z.key === "Enter" || z.key === " ") { z.preventDefault(); wybierz(m); } } },
          svg("circle", { cx: x, cy: y, r: m === stan.biezace ? 23 : 18, "stroke-width": m === start || m === cel ? 6 : 3, style: `fill:${znane ? `var(${barwy[d]})` : "var(--karta)"};stroke:var(${m === start || m === cel ? "--tekst" : "--linia"})` }),
          svg("text", { x, y: y + 6, "text-anchor": "middle", style: "font-weight:700;font-size:17px;fill:var(--karta)" }, znane ? d : ""),
          svg("text", { x, y: y - 28, "text-anchor": "middle", style: "font-weight:600;paint-order:stroke;stroke:var(--karta);stroke-width:5px" }, m));
      }));
    kolejka.textContent = `Kolejka: ${stan.kolejka.length ? stan.kolejka.join(", ") : "pusta"}`;
    krok.disabled = stan.koniec;
    opis.textContent = stan.koniec ? `Znaleziono! Najkrótsza droga: ${droga.join(" → ")} (${odmien(droga.length - 1, "odcinek", "odcinki", "odcinków")}).`
      : stan.biezace ? `Miasto ${stan.biezace} wyjęte z początku kolejki. Nowi sąsiedzi trafiają na koniec.` : `Start: ${start}, cel: ${cel}. Liczba w kółku to odległość od startu.`;
  }
  wyzeruj();
  return ramka("Fala z miasta do miasta", el("div", { klasa: "przewijany" }, rysunek), kolejka, opis,
    el("div", { klasa: "rzad" }, krok, el("button", { klasa: "maly", naClick: () => { while (!stan.koniec) nastepny(); rysuj(); } }, "Do końca"), el("button", { klasa: "maly cichy", naClick: wyzeruj }, "Od nowa")));
}

const ZADANIA = {
  plan: { h: 1, po: [] }, silnik: { h: 4, po: ["plan"] }, grafika: { h: 3, po: ["plan"] }, dźwięk: { h: 2, po: ["plan"] }, "testy silnika": { h: 2, po: ["silnik"] },
  ekran: { h: 2, po: ["silnik", "grafika"] }, instrukcja: { h: 1, po: ["plan"] }, wydanie: { h: 1, po: ["testy silnika", "ekran", "dźwięk", "instrukcja"] },
};

export function planista() {
  const nazwy = Object.keys(ZADANIA);
  const nastepnicy = (n) => nazwy.filter((m) => ZADANIA[m].po.includes(n));
  const doKonca = (n) => ZADANIA[n].h + Math.max(0, ...nastepnicy(n).map(doKonca));
  const krytyczny = Math.max(...nazwy.map(doKonca));
  const suma = nazwy.reduce((s, n) => s + ZADANIA[n].h, 0);
  const krytyczne = new Set();
  for (let n = nazwy.find((m) => doKonca(m) === krytyczny); n; n = nastepnicy(n).find((m) => doKonca(m) === doKonca(n) - ZADANIA[n].h)) krytyczne.add(n);
  const rysunek = svg("svg", {});
  const opis = el("p", { klasa: "duze", "aria-live": "polite" });

  /** Kolejne godziny: wolny agent bierze gotowe zadanie, od którego najwięcej zależy. */
  function uloz(agenci) {
    const koniec = {};
    const wolnyOd = new Array(agenci).fill(0);
    const plan = [];
    for (let t = 0; plan.length < nazwy.length; t += 1) {
      const gotowe = nazwy.filter((n) => !(n in koniec) && ZADANIA[n].po.every((p) => koniec[p] <= t)).sort((a, b) => doKonca(b) - doKonca(a));
      for (const n of gotowe) {
        const agent = wolnyOd.findIndex((w) => w <= t);
        if (agent === -1) break;
        koniec[n] = wolnyOd[agent] = t + ZADANIA[n].h;
        plan.push({ n, agent, t });
      }
    }
    return { plan, czas: Math.max(...Object.values(koniec)) };
  }
  function rysuj(agenci) {
    const { plan, czas } = uloz(agenci);
    const x = (t) => 84 + (t / suma) * 610;
    rysunek.setAttribute("viewBox", `0 0 710 ${agenci * 50 + 34}`);
    rysunek.replaceChildren(
      ...Array.from({ length: suma + 1 }, (_, t) => (t % 2 ? null : [svg("path", { d: `M${x(t)} 4V${agenci * 50 + 8}`, style: "stroke:var(--linia)" }), svg("text", { x: x(t), y: agenci * 50 + 27, "text-anchor": "middle" }, `${t} h`)])).flat().filter(Boolean),
      ...Array.from({ length: agenci }, (_, i) => svg("text", { x: 0, y: 34 + i * 50 }, `Agent ${i + 1}`)),
      ...plan.flatMap(({ n, agent, t }) => {
        const szer = x(t + ZADANIA[n].h) - x(t) - 3;
        const slowa = szer < 60 ? [n.slice(0, 4) + (n.length > 4 ? "." : "")] : n.split(" ");
        return [svg("rect", { x: x(t) + 1.5, y: 8 + agent * 50, width: szer, height: 42, rx: 8, style: `fill:var(${krytyczne.has(n) ? "--czerwony" : "--c-python"})` }, svg("title", {}, `${n}: ${ZADANIA[n].h} h`)),
          ...slowa.map((s, i) => svg("text", { x: x(t) + szer / 2, y: 34 + agent * 50 + (i - (slowa.length - 1) / 2) * 15, "text-anchor": "middle", style: "fill:var(--karta);font-weight:600;font-size:13px" }, s))];
      }));
    opis.textContent = `Czas: ${czas} h. Przyspieszenie: ${liczba(suma / czas, 1)} raza przy ${odmien(agenci, "agencie", "agentach", "agentach")}.`;
  }
  rysuj(1);
  return ramka("Ilu agentów warto uruchomić?", el("div", { klasa: "przewijany" }, rysunek), opis,
    el("div", { klasa: "rzad" }, suwak("Agenci", { od: 1, doo: 5, wartosc: 1, naZmiane: rysuj })),
    el("p", { klasa: "podpis" }, `Na czerwono ścieżka krytyczna (${krytyczny} h). Od pewnego momentu kolejny agent już nic nie daje.`));
}
