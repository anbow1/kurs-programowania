import { el, liczba, svg } from "../pomoc.js";
import { ramka, suwak } from "./ramka.js";

export function collatz() {
  const rysunek = svg("svg", { klasa: "duzy-tekst", viewBox: "0 0 700 280", role: "img" });
  const podpis = el("p", { klasa: "podpis", "aria-live": "polite" });
  function rysuj(start) {
    const droga = [start];
    while (droga.at(-1) !== 1) droga.push(droga.at(-1) % 2 ? 3 * droga.at(-1) + 1 : droga.at(-1) / 2);
    const szczyt = Math.max(...droga, 2);
    const x = (i) => 62 + (i / Math.max(droga.length - 1, 1)) * 620;
    const y = (v) => 245 - (v / szczyt) * 215;
    rysunek.replaceChildren(
      svg("path", { d: "M62 20V245H688", fill: "none", "stroke-width": 2, style: "stroke:var(--linia)" }),
      svg("text", { x: 54, y: 36, "text-anchor": "end" }, szczyt), svg("text", { x: 54, y: 249, "text-anchor": "end" }, 0),
      svg("text", { x: 688, y: 268, "text-anchor": "end" }, `krok ${droga.length - 1}`),
      svg("path", { d: `M${droga.map((v, i) => `${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join("L")}`, fill: "none", "stroke-width": 2.5, "stroke-linejoin": "round", style: "stroke:var(--kolor)" }),
      droga.length < 45 ? droga.map((v, i) => svg("circle", { cx: x(i), cy: y(v), r: 3.5, style: "fill:var(--kolor)" })) : null);
    rysunek.setAttribute("aria-label", `Ciąg Collatza od ${start}`);
    const poczatek = droga.slice(0, 9).join(" → ");
    podpis.textContent = `${poczatek}${droga.length > 9 ? " → …" : ""}. Kroków: ${droga.length - 1}, najwyżej: ${szczyt}.`;
  }
  rysuj(27);
  return ramka("Droga do jedynki", rysunek, el("div", { klasa: "rzad" }, suwak("Liczba startowa", { od: 1, doo: 120, wartosc: 27, naZmiane: rysuj })), podpis,
    el("p", { klasa: "podpis" }, "Porównaj 26, 27 i 28. Czy każda liczba dochodzi do 1? Tego do dziś nikt nie udowodnił."));
}

export function monteCarlo() {
  const BOK = 320;
  const plotno = el("canvas", { width: BOK * 2, height: BOK * 2, style: "width:100%;max-width:320px;aspect-ratio:1;border:2px solid var(--linia);border-radius:12px", role: "img", "aria-label": "Losowe punkty w kwadracie z ćwiartką koła" });
  const wykres = svg("svg", { viewBox: "0 0 360 300", role: "img", "aria-label": "Przybliżenie liczby pi po kolejnych próbach", style: "flex:1 1 280px;max-width:480px;width:auto" });
  const wynik = el("p", { klasa: "duze", "aria-live": "polite" });
  let [razem, trafione, historia] = [0, 0, []];
  const barwa = (nazwa) => getComputedStyle(document.documentElement).getPropertyValue(nazwa).trim();

  function wyczysc() {
    [razem, trafione, historia] = [0, 0, []];
    const c = plotno.getContext("2d");
    c.clearRect(0, 0, BOK * 2, BOK * 2);
    c.strokeStyle = barwa("--tekst");
    c.lineWidth = 3;
    c.beginPath();
    c.arc(0, BOK * 2, BOK * 2, -Math.PI / 2, 0);
    c.stroke();
    opisz();
  }
  function losuj(ile) {
    const c = plotno.getContext("2d");
    const [w, poza] = [barwa("--c-python"), barwa("--c-agenci")];
    for (let i = 0; i < ile; i += 1) {
      const [x, y] = [Math.random(), Math.random()];
      const trafiony = x * x + y * y <= 1;
      razem += 1;
      trafione += trafiony;
      if (razem <= 20000) {
        c.fillStyle = trafiony ? w : poza;
        c.fillRect(x * BOK * 2 - 2, (1 - y) * BOK * 2 - 2, 4, 4);
      }
      if (razem < 100 || razem % Math.ceil(razem / 60) === 0) historia.push([razem, (4 * trafione) / razem]);
    }
    opisz();
  }
  function opisz() {
    wynik.textContent = razem ? `4 · ${trafione} / ${razem} = ${liczba((4 * trafione) / razem, 4)}   (błąd ${liczba(Math.abs((4 * trafione) / razem - Math.PI), 4)})` : "Rzuć pierwsze punkty.";
    const x = (n) => 40 + (Math.log10(n) / Math.max(2, Math.log10(razem || 1))) * 310;
    const y = (v) => Math.max(14, Math.min(262, 140 - (v - Math.PI) * 130));
    wykres.replaceChildren(
      svg("path", { d: `M40 ${y(Math.PI)}H350`, "stroke-width": 2, "stroke-dasharray": "6 6", style: "stroke:var(--czerwony)" }), svg("text", { x: 34, y: y(Math.PI) + 5, "text-anchor": "end" }, "π"),
      svg("path", { d: "M40 10V266H350", fill: "none", "stroke-width": 2, style: "stroke:var(--linia)" }), svg("text", { x: 350, y: 288, "text-anchor": "end" }, "liczba punktów (skala logarytmiczna)"),
      historia.length > 1 ? svg("path", { d: `M${historia.map(([n, v]) => `${x(n).toFixed(1)} ${y(v).toFixed(1)}`).join("L")}`, fill: "none", "stroke-width": 2, style: "stroke:var(--kolor)" }) : "");
  }
  // Płótno poznaje kolory motywu dopiero po wstawieniu na stronę.
  requestAnimationFrame(() => { wyczysc(); losuj(200); });
  return ramka("Liczba π z losowania", el("div", { klasa: "rzad", style: "align-items:flex-start" }, plotno, wykres), wynik,
    el("div", { klasa: "rzad" }, [10, 100, 1000, 10000].map((ile) => el("button", { klasa: "maly", naClick: () => losuj(ile) }, `+${ile.toLocaleString("pl-PL")}`)), el("button", { klasa: "maly cichy", naClick: wyczysc }, "Od nowa")));
}

export function temperatura() {
  const kandydaci = [["mleko", 3], ["kawę", 2.4], ["herbatę", 2], ["smoka", 0.2], ["sinus", -1]];
  const slupki = el("div", { klasa: "slupki" });
  const wylosowane = el("p", { klasa: "podpis", "aria-live": "polite" }, "Naciśnij „Losuj”, żeby dokończyć zdanie 12 razy.");
  let T = 1;
  function rozklad() {
    const wagi = kandydaci.map(([, punkty]) => Math.exp((punkty - 3) / T));
    const suma = wagi.reduce((a, b) => a + b);
    return wagi.map((waga) => waga / suma);
  }
  function rysuj() {
    const p = rozklad();
    slupki.replaceChildren(...kandydaci.map(([slowo], i) => el("div", {}, el("span", {}, slowo), el("i", { style: `width:${p[i] * 100}%` }), el("b", {}, p[i] < 0.001 ? "≈ 0%" : `${liczba(p[i] * 100, 1)}%`))));
  }
  function losuj() {
    const p = rozklad();
    wylosowane.textContent = Array.from({ length: 12 }, () => {
      let r = Math.random();
      return kandydaci[Math.max(0, p.findIndex((szansa) => (r -= szansa) < 0))][0];
    }).join(", ");
  }
  rysuj();
  return ramka("„Kot pije…”", slupki,
    el("div", { klasa: "rzad" }, suwak("Temperatura T", { od: 0.1, doo: 5, krok: 0.1, wartosc: 1, format: (v) => liczba(v, 1), naZmiane: (v) => { T = v; rysuj(); } }), el("button", { klasa: "maly", naClick: losuj }, "Losuj")), wylosowane);
}

export function cosinus() {
  const SKALA = 34;
  const strzalki = [{ nazwa: "a", x: 4, y: 1, kolor: "--c-python" }, { nazwa: "b", x: 2, y: 3, kolor: "--c-agenci" }];
  const rysunek = svg("svg", { viewBox: "-210 -170 420 340", style: "touch-action:none;max-width:560px;margin:auto" });
  const opis = el("p", { klasa: "duze", "aria-live": "polite" });
  const wniosek = el("p", { klasa: "podpis" });
  const siatka = Array.from({ length: 11 }, (_, i) => (i - 5) * SKALA).flatMap((v) => [svg("path", { d: `M${v} -170V170`, style: "stroke:var(--kratka)" }), svg("path", { d: `M-210 ${v}H210`, style: "stroke:var(--kratka)" })]);
  const luk = svg("path", { fill: "none", "stroke-width": 3, style: "stroke:var(--tekst)" });
  const elementy = strzalki.map((s) => {
    const linia = svg("path", { "stroke-width": 5, "stroke-linecap": "round", style: `stroke:var(${s.kolor})` });
    const podpis = svg("text", { style: `fill:var(${s.kolor});font:700 20px var(--czcionka)` }, s.nazwa);
    const uchwyt = svg("circle", { r: 13, tabindex: 0, role: "button", "aria-label": `Koniec wektora ${s.nazwa}; przesuwaj strzałkami`, style: `fill:var(${s.kolor});cursor:grab`,
      naPointerdown: (z) => uchwyt.setPointerCapture(z.pointerId),
      naPointermove: (z) => { if (uchwyt.hasPointerCapture(z.pointerId)) przesun(s, z); },
      naKeydown: (z) => {
        const ruch = { ArrowLeft: [-0.5, 0], ArrowRight: [0.5, 0], ArrowUp: [0, 0.5], ArrowDown: [0, -0.5] }[z.key];
        if (ruch) { z.preventDefault(); ustaw(s, s.x + ruch[0], s.y + ruch[1]); }
      } });
    return { s, linia, podpis, uchwyt };
  });
  rysunek.append(...siatka, svg("path", { d: "M-210 0H210M0 -170V170", style: "stroke:var(--cichy)", "stroke-width": 1.5 }), luk, ...elementy.flatMap((e) => [e.linia, e.podpis, e.uchwyt]));

  function przesun(s, zdarzenie) {
    const p = new DOMPoint(zdarzenie.clientX, zdarzenie.clientY).matrixTransform(rysunek.getScreenCTM().inverse());
    ustaw(s, p.x / SKALA, -p.y / SKALA);
  }
  function ustaw(s, x, y) {
    const [nx, ny] = [Math.max(-5.5, Math.min(5.5, Math.round(x * 2) / 2)), Math.max(-4.5, Math.min(4.5, Math.round(y * 2) / 2))];
    if (nx || ny) [s.x, s.y] = [nx, ny]; // wektor zerowy nie ma kierunku, więc i cosinusa
    rysuj();
  }
  function rysuj() {
    for (const { s, linia, podpis, uchwyt } of elementy) {
      linia.setAttribute("d", `M0 0L${s.x * SKALA} ${-s.y * SKALA}`);
      uchwyt.setAttribute("cx", s.x * SKALA);
      uchwyt.setAttribute("cy", -s.y * SKALA);
      const dl = Math.hypot(s.x, s.y);
      podpis.setAttribute("x", (s.x / dl) * (dl * SKALA + 24) - 6);
      podpis.setAttribute("y", (-s.y / dl) * (dl * SKALA + 24) + 7);
    }
    const [a, b] = strzalki;
    const iloczyn = a.x * b.x + a.y * b.y;
    const cos = Math.max(-1, Math.min(1, iloczyn / (Math.hypot(a.x, a.y) * Math.hypot(b.x, b.y))));
    const [ka, kb] = [Math.atan2(a.y, a.x), Math.atan2(b.y, b.x)];
    const roznica = ((kb - ka + 3 * Math.PI) % (2 * Math.PI)) - Math.PI;
    luk.setAttribute("d", `M${40 * Math.cos(ka)} ${-40 * Math.sin(ka)}A40 40 0 0 ${roznica > 0 ? 0 : 1} ${40 * Math.cos(kb)} ${-40 * Math.sin(kb)}`);
    const zapis = (v) => String(v).replace(".", ",");
    opis.textContent = `a · b = ${zapis(a.x)}·${zapis(b.x)} + ${zapis(a.y)}·${zapis(b.y)} = ${zapis(iloczyn)};  cos = ${liczba(cos)};  kąt = ${Math.round((Math.acos(cos) * 180) / Math.PI)}°`;
    wniosek.textContent = cos > 0.95 ? "Prawie ten sam kierunek: teksty o tym samym." : cos > 0.3 ? "Kierunki zbliżone: tematy trochę wspólne." : cos > -0.3 ? "Prawie prostopadłe: teksty niezwiązane ze sobą." : "Przeciwne kierunki.";
  }
  rysuj();
  return ramka("Kąt między znaczeniami", rysunek, opis, wniosek, el("p", { klasa: "podpis" }, "Wydłuż jeden z wektorów bez zmiany kierunku. Czy cosinus się zmienił?"));
}
