// Ramka lekcji (zakładki) i zakładka Teoria: tekst, przykłady do uruchomienia, pytania i widżety.
/* global marked */
import { koloruj } from "../../vendor/edytor.js";
import { notatnik } from "../notatnik.js";
import { el, hasloLekcji, mdLinia, potasuj } from "../pomoc.js";
import { przygotuj } from "../python.js";
import * as stan from "../stan.js";
import { widzet } from "../widzety/spis.js";
import { zakladkaCwiczen } from "./cwiczenia.js";
import { zakladkaQuizu } from "./quiz.js";

export const kolorLekcji = (kurs, lekcja) => `--kolor:var(--c-${kurs.czesci.find((czesc) => czesc.lekcje.includes(lekcja.kod)).id})`;

export function ekranLekcji(kurs, lekcja, zakladka, krok) {
  const wszystkie = lekcja.cwiczenia.kroki.length;
  const opisy = [["teoria", "Teoria"], ["cwiczenia", `Ćwiczenia ${stan.ileZrobionych(lekcja)}/${wszystkie}`], ["quiz", "Quiz"]];
  const zakladki = el("nav", { klasa: "zakladki", "aria-label": "Części lekcji" }, opisy.map(([id, etykieta]) =>
    el("a", { href: `#/lekcja/${lekcja.kod}/${id}`, "aria-current": id === zakladka ? "page" : false }, etykieta)));
  const odswiez = () => { zakladki.children[1].textContent = `Ćwiczenia ${stan.ileZrobionych(lekcja)}/${wszystkie}`; };
  const widok = zakladka === "cwiczenia" ? zakladkaCwiczen(kurs, lekcja, krok, odswiez)
    : zakladka === "quiz" ? zakladkaQuizu(kurs, lekcja) : zakladkaTeorii(kurs, lekcja);
  if (zakladka !== "quiz") przygotuj().catch((blad) => console.warn(blad)); // Python startuje w tle, zanim będzie potrzebny
  return { wezel: el("div", { style: kolorLekcji(kurs, lekcja) }, zakladki, widok.wezel), usun: widok.usun };
}

function zakladkaTeorii(kurs, lekcja) {
  const artykul = el("article", { klasa: "tresc kartka" });
  const notatniki = [];
  const doPosprzatania = [];
  let zwykle = [];
  let pytanie = 0;

  function dopiszZwykle() {
    if (zwykle.length) artykul.insertAdjacentHTML("beforeend", marked.parser(zwykle));
    zwykle = [];
  }
  for (const token of marked.lexer(lekcja.teoria)) {
    const jezyk = token.type === "code" && /^(python|sql) uruchom/.exec(token.lang || "")?.[1];
    const znacznik = token.type === "html" && /^<!-- (widzet|pytanie):? (.+?) -->/s.exec(token.text.trim());
    if (!jezyk && !znacznik) {
      zwykle.push(token);
      continue;
    }
    dopiszZwykle();
    if (jezyk) {
      const numer = notatniki.length;
      const nowy = notatnik({
        lekcja: lekcja.kod, kod: token.text, jezyk,
        poprzednie: () => notatniki.slice(0, numer).filter((inny) => inny.jezyk === "python").map((inny) => inny.kod()),
      });
      notatniki.push({ ...nowy, jezyk });
      artykul.append(nowy.wezel);
    } else if (znacznik[1] === "widzet") {
      const { wezel, usun } = widzet(znacznik[2]);
      if (usun) doPosprzatania.push(usun);
      artykul.append(wezel);
    } else {
      artykul.append(pytanieWTeorii(lekcja, JSON.parse(znacznik[2]), pytanie));
      pytanie += 1;
    }
  }
  dopiszZwykle();
  upieksz(artykul);

  const naglowki = [...artykul.querySelectorAll("h3")];
  const linki = naglowki.map((naglowek) => el("a", { href: "#", naClick: (zdarzenie) => { zdarzenie.preventDefault(); naglowek.scrollIntoView(); } }, naglowek.textContent));
  let klatka = 0;
  const zaznaczNaglowek = () => {
    const indeks = Math.max(0, naglowki.findLastIndex((naglowek) => naglowek.getBoundingClientRect().top < 160));
    linki.forEach((link, i) => link.classList.toggle("teraz", i === indeks));
  };
  const przewinieto = () => { cancelAnimationFrame(klatka); klatka = requestAnimationFrame(zaznaczNaglowek); };
  window.addEventListener("scroll", przewinieto, { passive: true });
  przewinieto();

  artykul.append(el("p", { style: "margin-top:40px" }, el("a", { klasa: "przycisk glowny", href: `#/lekcja/${lekcja.kod}/cwiczenia` }, "Czas na ćwiczenia")));
  return {
    wezel: el("div", { klasa: "uklad-teorii" }, artykul, el("aside", { klasa: "spis" }, el("h2", {}, "W tej lekcji"), linki, el("p", {}, `Czas: ok. ${kurs.minuty[lekcja.kod]} minut`))),
    usun: () => { window.removeEventListener("scroll", przewinieto); notatniki.forEach((inny) => inny.usun()); doPosprzatania.forEach((funkcja) => funkcja()); },
  };
}

function upieksz(artykul) {
  for (const tabela of artykul.querySelectorAll(":scope > table")) {
    const opakowanie = el("div", { klasa: "tabela" });
    tabela.replaceWith(opakowanie);
    opakowanie.append(tabela);
  }
  for (const kod of artykul.querySelectorAll("pre > code.language-python, pre > code.language-sql")) {
    kod.replaceChildren(koloruj(kod.textContent.replace(/\n$/, ""), kod.className.includes("sql") ? "sql" : "python"));
  }
  for (const link of artykul.querySelectorAll("a[href^='http']")) {
    link.target = "_blank";
    link.rel = "noopener";
  }
  artykul.querySelector("h1")?.nextElementSibling?.classList.add("cel");
}

function pytanieWTeorii(lekcja, pytanie, numer) {
  const wyjasnienie = el("div", { "aria-live": "polite" });
  const haslo = el("p", { klasa: "haslo" }, "Sprawdź się");
  const przyciski = potasuj(pytanie.odpowiedzi.map((tekst, indeks) => ({ tekst, indeks }))).map(({ tekst, indeks }) => {
    const przycisk = el("button", { naClick: () => odpowiedz(przycisk, indeks === pytanie.poprawna) }, mdLinia(tekst));
    return przycisk;
  });
  // W teorii można próbować do skutku: to nauka, a nie sprawdzian. Punkty są za pierwszą dobrą odpowiedź w ogóle.
  function odpowiedz(przycisk, dobrze) {
    przycisk.disabled = true;
    przycisk.classList.add(dobrze ? "dobra" : "zla");
    if (!dobrze) {
      wyjasnienie.replaceChildren(el("p", { klasa: "wyjasnienie" }, "Jeszcze nie to. Spróbuj inaczej."));
      return;
    }
    przyciski.forEach((inny) => { inny.disabled = true; });
    const nowe = stan.odpowiedzianePytanie(lekcja, numer);
    haslo.textContent = nowe ? `Dobrze! +${stan.PUNKTY_ZA_PYTANIE} pkt` : "Dobrze!";
    wyjasnienie.replaceChildren(el("p", { klasa: "wyjasnienie" }, mdLinia(pytanie.wyjasnienie)));
    window.dispatchEvent(new Event("punkty"));
  }
  return el("section", { klasa: "pytanie", "aria-label": `Pytanie: ${hasloLekcji(lekcja)}` }, haslo, el("p", { klasa: "tekst" }, mdLinia(pytanie.pytanie)), el("div", { klasa: "odpowiedzi" }, przyciski), wyjasnienie);
}
