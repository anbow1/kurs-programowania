// Strona główna: spirala z suwakiem i mapa kursu, w której każda część leży na wykresie funkcji.
import { JEDEN_PLIK } from "../pliki.js";
import { dodatkowa, el, hasloLekcji, komunikat, krotkiTytul, liczba, odmien, pobierzPlik, svg } from "../pomoc.js";
import * as stan from "../stan.js";

const FUNKCJE = {
  sinus: { wzor: "y = sin x", f: (t) => 0.5 + 0.36 * Math.sin(t * Math.PI * 2.4) },
  parabola: { wzor: "y = x^2", f: (t) => 0.12 + 0.74 * (2 * t - 1) ** 2 },
  tlumiona: { wzor: "y = e^-x · cos x", f: (t) => 0.45 + 0.46 * Math.exp(-2.1 * t) * Math.cos(t * Math.PI * 3.4) },
  logistyczna: { wzor: "y = 1 / (1 + e^-x)", f: (t) => 0.14 + 0.7 / (1 + Math.exp(-9 * (t - 0.5))) },
  wykladnicza: { wzor: "y = e^x", f: (t) => 0.1 + 0.72 * (Math.exp(2.6 * t) - 1) / (Math.exp(2.6) - 1) },
};
const PLIK_OFFLINE = "https://github.com/anbow1/kurs-programowania/releases/download/mobilna-latest/kurs-offline.html";
const W = 1160;
const H = 300;

export function ekranStartowy(kurs) {
  const lekcje = kurs.lekcje;
  const niezaliczone = lekcje.filter((lekcja) => !stan.zaliczona(lekcja));
  // Lekcje dodatkowe proponujemy dopiero, gdy główna ścieżka jest skończona.
  const nastepna = niezaliczone.find((lekcja) => !dodatkowa(kurs, lekcja)) ?? niezaliczone[0];
  const cwiczen = lekcje.reduce((suma, lekcja) => suma + lekcja.cwiczenia.kroki.length, 0);
  const zrobionych = lekcje.reduce((suma, lekcja) => suma + stan.ileZrobionych(lekcja), 0);
  const zaczete = zrobionych > 0 || stan.punkty(kurs) > 0;

  return el("div", {},
    el("section", { klasa: "otwarcie" },
      el("div", {},
        el("h1", {}, "Umiesz matematykę?", el("br"), "Naucz się programować."),
        el("p", {}, "Zaczynasz od kalkulatora, a kończysz na własnym agencie AI. Kod piszesz i uruchamiasz tutaj, w przeglądarce. Niczego nie trzeba instalować."),
        el("div", { klasa: "rzad" },
          nastepna ? el("a", { klasa: "przycisk glowny", href: `#/lekcja/${nastepna.kod}/teoria` }, zaczete ? `Dalej: ${nastepna.numer}. ${hasloLekcji(nastepna)}` : "Zacznij od lekcji 1") : null,
          el("a", { klasa: "przycisk", href: "#/piaskownica" }, "Piaskownica")),
        el("ul", { klasa: "liczniki" },
          [[zaczete ? `${lekcje.filter(stan.zaliczona).length}/${lekcje.length}` : lekcje.length, "lekcji"], [zaczete ? `${zrobionych}/${cwiczen}` : cwiczen, "ćwiczeń z testami"], [stan.poziom(stan.punkty(kurs)).nazwa, "Twój poziom"]]
            .map(([ile, opis]) => el("li", {}, el("b", {}, ile), el("span", {}, opis))))),
      spirala()),
    kurs.czesci.map((czesc) => sekcjaCzesci(kurs, czesc, nastepna)),
    el("footer", { klasa: "stopka" },
      el("p", {}, "Postęp i kod zapisują się tylko w tej przeglądarce. Na inny komputer przeniesiesz je plikiem."),
      el("button", { klasa: "maly", naClick: eksportuj }, "Eksportuj postęp"),
      el("button", { klasa: "maly", naClick: importuj }, "Importuj postęp"),
      // Pobieranie ma sens tylko ze strony WWW: ani w samym pliku offline, ani w aplikacji na Androida.
      JEDEN_PLIK || location.hostname === "appassets.androidplatform.net" ? null
        : el("a", { klasa: "przycisk maly", href: PLIK_OFFLINE }, "Pobierz kurs na dysk (20 MB)")));
}

/** Ten sam program co w Pythonie, policzony od razu w JavaScripcie, żeby suwak działał bez czekania. */
function spirala() {
  let kat = 91;
  const kodKata = el("i", {}, kat);
  const rysunek = svg("svg", { viewBox: "-215 -165 430 330", role: "img", "aria-label": "Spirala narysowana przez program" });
  const linie = Array.from({ length: 6 }, (_, i) => svg("path", { fill: "none", "stroke-width": 2.4, "stroke-linejoin": "round", style: `stroke:var(--c-${["python", "ai", "agenci", "warsztat", "dane", "python"][i]})` }));
  rysunek.append(...linie);
  const kod = () => `from rysuj import Zolw\n\nzolw = Zolw()\nfor i in range(120):\n    zolw.naprzod(i * 2)\n    zolw.lewo(${kat})`;

  function rysuj() {
    kodKata.textContent = kat;
    let [x, y, kierunek] = [0, 0, 0];
    const punkty = [[0, 0]];
    for (let i = 0; i < 120; i += 1) {
      x += i * 2 * Math.cos((kierunek * Math.PI) / 180);
      y -= i * 2 * Math.sin((kierunek * Math.PI) / 180);
      kierunek += kat;
      punkty.push([x, y]);
    }
    const xs = punkty.map((p) => p[0]);
    const ys = punkty.map((p) => p[1]);
    const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    const skala = Math.min(400 / (x1 - x0), 300 / (y1 - y0));
    const naEkran = punkty.map(([px, py]) => `${((px - (x0 + x1) / 2) * skala).toFixed(1)} ${((py - (y0 + y1) / 2) * skala).toFixed(1)}`);
    linie.forEach((linia, i) => linia.setAttribute("d", `M${naEkran.slice(i * 20, i * 20 + 21).join("L")}`));
  }
  rysuj();
  return el("div", { klasa: "pokaz" },
    el("pre", {}, el("b", {}, "for"), " i ", el("b", {}, "in"), " ", el("em", {}, "range"), "(", el("i", {}, "120"), "):\n    zolw.", el("em", {}, "naprzod"), "(i * ", el("i", {}, "2"), ")\n    zolw.", el("em", {}, "lewo"), "(", kodKata, ")"),
    rysunek,
    el("div", { klasa: "belka" },
      el("label", { klasa: "dopisek", for: "kat" }, "zmień kąt"),
      el("input", { id: "kat", type: "range", min: 15, max: 179, value: kat, style: "flex:1 1 120px;accent-color:var(--akcent)", naInput: (zdarzenie) => { kat = Number(zdarzenie.target.value); rysuj(); } }),
      el("button", { klasa: "maly", naClick: () => { stan.zapiszPiaskownice(kod()); location.hash = "#/piaskownica"; } }, "Otwórz w Pythonie")));
}

function sekcjaCzesci(kurs, czesc, nastepna) {
  const lekcje = czesc.lekcje.map((kod) => kurs.lekcje.find((lekcja) => lekcja.kod === kod));
  const dodatkowe = lekcje.filter((lekcja) => dodatkowa(kurs, lekcja));
  const godziny = (wybrane) => liczba(Math.round(wybrane.reduce((suma, lekcja) => suma + kurs.minuty[lekcja.kod], 0) / 30) / 2, 1).replace(",0", "");
  const gotowe = lekcje.filter(stan.zaliczona).length;
  const czas = `ok. ${godziny(lekcje.filter((lekcja) => !dodatkowe.includes(lekcja)))} h${dodatkowe.length ? ` (i ${godziny(dodatkowe)} h dodatkowo)` : ""}`;
  return el("section", { klasa: "czesc", style: `--kolor:var(--c-${czesc.id})` },
    el("header", {},
      el("h2", {}, czesc.tytul),
      el("p", {}, czesc.opis),
      el("span", { klasa: "dopisek", style: "color:var(--kolor)" }, lekcje.every((lekcja) => stan.zaliczona(lekcja) || dodatkowe.includes(lekcja)) ? "zrobione!" : gotowe ? `${gotowe} z ${lekcje.length}` : czas)),
    el("div", { klasa: "mapa" }, mapa(kurs, czesc, lekcje, nastepna), dodatkowe.length ? el("p", { klasa: "legenda" }, "Przerywane kółko: lekcja dodatkowa, można ją pominąć.") : null),
    el("ul", { klasa: "lekcje" }, lekcje.map((lekcja) => el("li", { klasa: `${stan.zaliczona(lekcja) ? "zaliczona" : ""} ${dodatkowe.includes(lekcja) ? "dodatkowa" : ""}` },
      el("a", { href: `#/lekcja/${lekcja.kod}/teoria` },
        el("span", { klasa: "nr" }, stan.zaliczona(lekcja) ? "✓" : lekcja.numer),
        el("span", {}, krotkiTytul(lekcja), el("small", {}, postepLekcji(lekcja), dodatkowe.includes(lekcja) ? ", dodatkowa" : "")),
        el("span", { "aria-hidden": "true" }, "→"))))));
}

function postepLekcji(lekcja) {
  const zrobione = stan.ileZrobionych(lekcja);
  const wszystkie = lekcja.cwiczenia.kroki.length;
  return zrobione ? `${zrobione} z ${wszystkie} ćwiczeń` : odmien(wszystkie, "ćwiczenie", "ćwiczenia", "ćwiczeń");
}

function mapa(kurs, czesc, lekcje, nastepna) {
  const { wzor, f } = FUNKCJE[czesc.funkcja];
  const punkt = (t) => [70 + t * (W - 140), 262 - f(t) * 212];
  const krzywa = (doT) => `M${Array.from({ length: 121 }, (_, i) => punkt((i / 120) * doT).map((v) => v.toFixed(1)).join(" ")).join("L")}`;
  const miejsca = lekcje.map((_, i) => (i + 0.5) / lekcje.length);
  // Pominięta lekcja dodatkowa nie przerywa drogi, ale droga kończy się zawsze na zaliczonej.
  const przeszkoda = lekcje.findIndex((lekcja) => !stan.zaliczona(lekcja) && !dodatkowa(kurs, lekcja));
  const ile = lekcje.slice(0, przeszkoda === -1 ? lekcje.length : przeszkoda).findLastIndex(stan.zaliczona) + 1;
  const doT = ile === lekcje.length ? 1 : ile ? miejsca[ile - 1] : 0;

  return svg("svg", { viewBox: `0 0 ${W} ${H}`, role: "group", "aria-label": `Lekcje: ${czesc.tytul}` },
    svg("path", { klasa: "os", d: `M24 ${H - 26}H${W - 24}m-10 -6 10 6 -10 6M36 ${H - 12}V20m-6 10 6 -10 6 10`, fill: "none" }),
    svg("text", { klasa: "wzor", x: W - 26, y: H - 38 }, zWykladnikami(wzor)),
    svg("path", { klasa: "krzywa", d: krzywa(1) }),
    doT ? svg("path", { klasa: "krzywa przebyta", d: krzywa(doT) }) : null,
    lekcje.map((lekcja, i) => {
      const [x, y] = punkt(miejsca[i]);
      const zaliczona = stan.zaliczona(lekcja);
      const teraz = lekcja === nastepna;
      const linie = zawin(hasloLekcji(lekcja), lekcje.length > 6 ? 14 : 17);
      const nadPunktem = y > 150;
      const yNazwy = nadPunktem ? y - 38 - (linie.length - 1) * 19 : y + 50;
      return svg("a", { href: `#/lekcja/${lekcja.kod}/teoria`, klasa: `${zaliczona ? "zaliczona" : ""} ${teraz ? "teraz" : ""} ${dodatkowa(kurs, lekcja) ? "dodatkowa" : ""}`, "aria-label": `Lekcja ${lekcja.numer}: ${hasloLekcji(lekcja)}${dodatkowa(kurs, lekcja) ? ", dodatkowa" : ""}${zaliczona ? ", zaliczona" : ""}` },
        svg("circle", { cx: x, cy: y, r: 25 }),
        svg("text", { klasa: "nr", x, y: y + 7 }, zaliczona ? "✓" : lekcja.numer),
        svg("text", { klasa: "nazwa", style: "paint-order:stroke;stroke:var(--karta);stroke-width:7px;stroke-linejoin:round" }, linie.map((linia, nr) => svg("tspan", { x, y: yNazwy + nr * 19 }, linia))));
    }));
}

/** "e^-x · y" → e z podniesionym -x (czcionka odręczna nie ma gotowych indeksów górnych). */
function zWykladnikami(wzor) {
  return wzor.split(/\^(-?\w)/).map((kawalek, i) => (i % 2 ? svg("tspan", { dy: -9, "font-size": 18 }, kawalek) : svg("tspan", { dy: i ? 9 : 0 }, kawalek)));
}

function zawin(tekst, szerokosc) {
  const linie = [""];
  for (const slowo of tekst.split(" ")) {
    const ostatnia = linie.at(-1);
    if (ostatnia && ostatnia.length + slowo.length + 1 > szerokosc) linie.push(slowo);
    else linie[linie.length - 1] = ostatnia ? `${ostatnia} ${slowo}` : slowo;
  }
  return linie;
}

function eksportuj() {
  const dzis = new Date();
  const data = [dzis.getFullYear(), dzis.getMonth() + 1, dzis.getDate()].map((n) => String(n).padStart(2, "0")).join("-");
  pobierzPlik(`kurs-postep-${data}.json`, stan.eksport(), "application/json");
}

function importuj() {
  const wybor = el("input", { type: "file", accept: "application/json,.json", hidden: true });
  wybor.addEventListener("change", async () => {
    const plik = wybor.files[0];
    wybor.remove();
    if (!plik) return;
    try {
      stan.importuj(await plik.text());
      window.dispatchEvent(new HashChangeEvent("hashchange"));
      komunikat("Postęp zaimportowany.");
    } catch (blad) {
      komunikat(`Nie udało się zaimportować: ${blad.message}`);
    }
  });
  document.body.append(wybor);
  wybor.click();
}
