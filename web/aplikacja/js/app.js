// Start aplikacji: wczytanie kursu, pasek górny i przełączanie ekranów po adresie (#/...).
import { el, hasloLekcji, komunikat, svg } from "./pomoc.js";
import { sluchajStatusu } from "./python.js";
import * as stan from "./stan.js";
import { ekranLekcji } from "./widoki/lekcja.js";
import { ekranPiaskownicy } from "./widoki/piaskownica.js";
import { ekranStartowy } from "./widoki/start.js";

const korzen = document.getElementById("aplikacja");
let kurs = null;
let posprzataj = () => {};
let ostatniPoziom = null;

const tytulPaska = el("span", { klasa: "tytul" });
const wynik = el("a", { klasa: "punkty", href: "#/", style: "color:inherit;text-decoration:none" });
const statusPythona = el("span", { klasa: "stan-pythona chowaj", role: "status" });
const glowna = el("main", { id: "tresc", tabindex: "-1", style: "outline:0" });

function pasek() {
  const logo = svg("svg", { viewBox: "0 0 30 30", "aria-hidden": "true" },
    svg("path", { d: "M4 3v23h23", fill: "none", style: "stroke:var(--tekst)", "stroke-width": 2.5, "stroke-linecap": "round" }),
    svg("path", { d: "M6 23C13 23 12 7 26 6", fill: "none", style: "stroke:var(--czerwony)", "stroke-width": 3, "stroke-linecap": "round" }));
  sluchajStatusu(({ stan: ktory, tekst }) => {
    statusPythona.textContent = tekst;
    statusPythona.classList.toggle("gotowy", ktory === "gotowy");
    statusPythona.classList.toggle("zajety", ktory === "zajety" || ktory === "laduje");
  });
  return el("header", { klasa: "pasek" }, el("div", {}, el("a", { klasa: "marka", href: "#/", "aria-label": "Mapa kursu" }, logo, el("span", {}, "Kurs programowania")), tytulPaska, statusPythona, wynik));
}

function pokazPunkty() {
  const ile = stan.punkty(kurs);
  const { numer, nazwa, nastepny } = stan.poziom(ile);
  wynik.replaceChildren(`${ile} pkt `, el("small", { klasa: "chowaj" }, nazwa));
  wynik.title = nastepny ? `Poziom „${nastepny[1]}” od ${nastepny[0]} punktów` : "Najwyższy poziom";
  if (ostatniPoziom !== null && numer > ostatniPoziom) komunikat(`Nowy poziom: ${nazwa}!`);
  ostatniPoziom = numer;
}

function pokazEkran() {
  posprzataj();
  const [, rodzaj, kod, zakladka, krok] = location.hash.split("/");
  const lekcja = rodzaj === "lekcja" ? kurs.lekcje.find((kandydat) => kandydat.kod === kod) : null;
  const ekran = lekcja ? ekranLekcji(kurs, lekcja, zakladka || "teoria", krok)
    : rodzaj === "piaskownica" ? ekranPiaskownicy() : { wezel: ekranStartowy(kurs), usun: () => {} };
  posprzataj = ekran.usun;
  tytulPaska.textContent = lekcja ? `${lekcja.numer}. ${hasloLekcji(lekcja)}` : "";
  document.title = lekcja ? `${tytulPaska.textContent} — Kurs programowania` : rodzaj === "piaskownica" ? "Piaskownica — Kurs programowania" : "Kurs programowania";
  glowna.replaceChildren(ekran.wezel);
  pokazPunkty();
  window.scrollTo(0, 0);
}

function trybOffline() {
  // W APK pliki są w samej aplikacji, więc pamięć offline service workera nie jest potrzebna.
  if (!("serviceWorker" in navigator) || location.hostname === "appassets.androidplatform.net") return;
  const juzKontrolowana = Boolean(navigator.serviceWorker.controller);
  navigator.serviceWorker.register("sw.js").catch((blad) => console.warn("Tryb offline niedostępny:", blad));
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (juzKontrolowana) komunikat("Jest nowa wersja kursu.", { etykieta: "Odśwież", funkcja: () => location.reload() });
  });
}

async function start() {
  try {
    const odpowiedz = await fetch("kurs.json");
    if (!odpowiedz.ok) throw new Error(`HTTP ${odpowiedz.status}`);
    kurs = await odpowiedz.json();
  } catch (blad) {
    korzen.replaceChildren(el("p", { klasa: "ladowanie" }, `Nie udało się wczytać kursu: ${blad.message}`));
    return;
  }
  korzen.replaceChildren(pasek(), glowna);
  window.addEventListener("hashchange", pokazEkran);
  window.addEventListener("punkty", pokazPunkty);
  pokazEkran();
  trybOffline();
}

start();
