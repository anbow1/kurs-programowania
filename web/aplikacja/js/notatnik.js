// Fragment kodu, który można zmienić i uruchomić w środku teorii, oraz podgląd „krok po kroku”.
import { utworzEdytor } from "../vendor/edytor.js";
import { el } from "./pomoc.js";
import * as python from "./python.js";
import { awaria, bladKarta, pokazWyjscie } from "./wyjscie.js";

const ZNAKI = ["⇥", "(", ")", ":", "=", "[", "]", "\"", "_", "{", "}", "'", "#", "<", ">", ".", ",", "+", "-", "*", "/", "%"];

/** Pasek znaków nad klawiaturą ekranową (widoczny tylko na dotyku). */
export function pasekZnakow(edytor) {
  return el("div", { klasa: "znaki", role: "toolbar", "aria-label": "Znaki do kodu" }, ZNAKI.map((znak) => el("button", {
    type: "button", "aria-label": znak === "⇥" ? "Wcięcie (4 spacje)" : znak,
    // preventDefault: klawiatura ekranowa nie znika po dotknięciu przycisku
    naPointerdown: (zdarzenie) => zdarzenie.preventDefault(),
    naClick: () => edytor().wstaw(znak === "⇥" ? "    " : znak),
  }, znak)));
}

/** Blokuje przyciski na czas pracy i pokazuje awarię (np. przerwaną pętlę) w polu wyniku. */
export async function pracuj(przyciski, pole, zadanie) {
  if (przyciski.some((przycisk) => przycisk.disabled)) return;
  for (const przycisk of przyciski) przycisk.disabled = true;
  pole.replaceChildren(el("p", { klasa: "info" }, "Python liczy…"));
  try {
    await zadanie();
  } catch (blad) {
    pole.replaceChildren(awaria(blad));
  } finally {
    for (const przycisk of przyciski) przycisk.disabled = false;
  }
}

/** poprzednie: funkcja zwracająca aktualne kody wcześniejszych notatników na stronie. */
export function notatnik({ lekcja = "", kod, jezyk = "python", poprzednie = () => [], naUruchomienie = () => {} }) {
  const wyjscie = el("div", { klasa: "wyjscie", "aria-live": "polite" });
  const kroki = el("div");
  const przyciskUruchom = el("button", { klasa: "glowny maly", naClick: uruchom }, "Uruchom");
  const przyciskKroki = jezyk === "python" ? el("button", { klasa: "maly", naClick: krokPoKroku }, "Krok po kroku") : null;
  const cofnij = el("button", { klasa: "maly cichy", hidden: true, naClick: () => { edytor.ustaw(kod); wyczysc(); } }, "Przywróć przykład");
  const przyciski = [przyciskUruchom, przyciskKroki].filter(Boolean);
  const ramka = el("div", { klasa: "notatnik" });
  const edytor = utworzEdytor({
    rodzic: ramka, kod, jezyk, numeryLinii: kod.includes("\n"), etykieta: "Przykład, który możesz zmienić",
    naUruchom: uruchom,
    naZmiane: (tekst) => { cofnij.hidden = tekst === kod; kroki.replaceChildren(); },
  });
  ramka.append(pasekZnakow(() => edytor), el("div", { klasa: "belka" }, przyciski, cofnij), kroki, wyjscie);

  function wyczysc() {
    wyjscie.replaceChildren();
    kroki.replaceChildren();
    edytor.zaznacz(0);
  }

  function uruchom() {
    return pracuj(przyciski, wyjscie, async () => {
      kroki.replaceChildren();
      edytor.zaznacz(0);
      const elementy = jezyk === "sql" ? await python.uruchomSql(edytor.kod()) : await python.uruchom(lekcja, poprzednie(), edytor.kod());
      pokazWyjscie(wyjscie, elementy, { edytor });
      naUruchomienie();
    });
  }

  function krokPoKroku() {
    return pracuj(przyciski, wyjscie, async () => {
      const slad = await python.przesledz(lekcja, poprzednie(), edytor.kod());
      wyjscie.replaceChildren();
      kroki.replaceChildren(podgladKrokow(slad, edytor));
    });
  }

  return { wezel: ramka, kod: () => edytor.kod(), usun: () => edytor.usun() };
}

/** Suwak po wykonaniu programu: podświetlona linia, zmienne jako pudełka, wydruk. */
export function podgladKrokow({ kroki, ucieto, blad }, edytor) {
  if (kroki.length === 0) return el("div", { klasa: "kroki" }, blad ? bladKarta(blad) : "Ten kod nie ma kroków do pokazania.");
  let numer = 0;
  const suwak = el("input", { type: "range", min: 0, max: kroki.length - 1, value: 0, "aria-label": "Krok programu", naInput: () => idz(Number(suwak.value)) });
  const wstecz = el("button", { klasa: "maly", naClick: () => idz(numer - 1) }, "← Wstecz");
  const dalej = el("button", { klasa: "maly glowny", naClick: () => idz(numer + 1) }, "Dalej →");
  const gdzie = el("p", { klasa: "gdzie", "aria-live": "polite" });
  const zmienne = el("div", { klasa: "zmienne" });
  const wydruk = el("pre");
  const koniec = el("div");

  function idz(nowy) {
    numer = Math.max(0, Math.min(kroki.length - 1, nowy));
    const krok = kroki[numer];
    const ostatni = numer === kroki.length - 1;
    // Zmianę liczymy względem poprzedniego kroku w tej samej funkcji.
    const przedtem = new Map(kroki.slice(0, numer).findLast((inny) => inny.funkcja === krok.funkcja)?.zmienne ?? []);
    suwak.value = numer;
    wstecz.disabled = numer === 0;
    dalej.disabled = ostatni;
    edytor.zaznacz(krok.linia, "cm-linia-kroku");
    edytor.pokazLinie(krok.linia);
    const miejsce = krok.funkcja ? ` w funkcji ${krok.funkcja}` : "";
    gdzie.textContent = `Krok ${numer + 1} z ${kroki.length}${miejsce}. ` + (krok.zwraca !== undefined ? `Funkcja zwraca ${krok.zwraca}.`
      : ostatni && !blad && !ucieto ? "Koniec programu." : `Zaraz wykona się linia ${krok.linia}.`);
    zmienne.replaceChildren(...krok.zmienne.map(([nazwa, wartosc]) =>
      el("div", { klasa: `pudelko${przedtem.get(nazwa) === wartosc ? "" : " zmiana"}` }, el("span", {}, nazwa), el("b", {}, wartosc))));
    wydruk.textContent = krok.wydruk;
    wydruk.hidden = !krok.wydruk;
    koniec.replaceChildren(ostatni && blad ? bladKarta(blad) : ostatni && ucieto ? el("p", { klasa: "gdzie" }, `Pokazuję tylko pierwsze ${kroki.length} kroków.`) : "");
  }
  const wezel = el("div", { klasa: "kroki" }, el("div", { klasa: "sterowanie" }, wstecz, dalej, suwak), gdzie, zmienne, wydruk, koniec);
  idz(0);
  return wezel;
}
