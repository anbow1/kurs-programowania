import { el } from "../pomoc.js";

export function ramka(haslo, ...tresc) {
  return { wezel: el("section", { klasa: "widzet", "aria-label": haslo }, el("p", { klasa: "haslo" }, haslo), ...tresc) };
}

/** Suwak z podpisem i bieżącą wartością. */
export function suwak(nazwa, { od, doo, krok = 1, wartosc, format = String, naZmiane }) {
  const wynik = el("output", {}, format(wartosc));
  const pole = el("input", { type: "range", min: od, max: doo, step: krok, value: wartosc, naInput: () => { wynik.textContent = format(Number(pole.value)); naZmiane(Number(pole.value)); } });
  return el("label", {}, nazwa, pole, wynik);
}
