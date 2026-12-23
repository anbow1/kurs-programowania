// Pokazywanie tego, co zwrócił Python: tekst, wartości, tabele, rysunki i błędy.
import { el, odmien } from "./pomoc.js";

export function pokazWyjscie(pole, elementy, { edytor = null, puste = "Program zadziałał, ale niczego nie pokazał. Dopisz print(...) albo samą nazwę zmiennej." } = {}) {
  pole.replaceChildren(...elementy.map((element) => pokazElement(element)));
  if (elementy.length === 0) pole.append(el("p", { klasa: "info" }, puste));
  const blad = elementy.find((element) => element.typ === "blad");
  if (blad?.linia && edytor) edytor.zaznacz(blad.linia);
}

function pokazElement(element) {
  if (element.typ === "tekst") return el("pre", {}, element.tresc.replace(/\n$/, ""));
  if (element.typ === "wynik") return el("div", { klasa: "wynik" }, el("pre", {}, element.tresc));
  if (element.typ === "info") return el("p", { klasa: "info" }, element.tresc);
  if (element.typ === "tabela") return tabela(element);
  if (element.typ === "svg") {
    const ramka = el("div", { klasa: "rysunek" });
    ramka.innerHTML = element.tresc; // tworzy je nasz moduł rysuj.py, który zabezpiecza teksty (escape)
    return ramka;
  }
  return bladKarta(element);
}

function tabela({ kolumny, wiersze }) {
  return el("div", { klasa: "tabela" }, el("table", {},
    el("thead", {}, el("tr", {}, kolumny.map((nazwa) => el("th", { scope: "col" }, nazwa)))),
    el("tbody", {}, wiersze.map((wiersz) => el("tr", {}, wiersz.map((pole) => el("td", {}, pole === null ? "NULL" : pole)))))),
  el("p", { klasa: "info" }, odmien(wiersze.length, "wiersz", "wiersze", "wierszy")));
}

export function bladKarta({ nazwa, tresc, linia, wyjasnienie }) {
  return el("div", { klasa: "blad-karta", role: "alert" },
    el("b", {}, linia ? `Błąd w linii ${linia}` : "Błąd"),
    wyjasnienie ? el("p", {}, wyjasnienie) : null,
    el("pre", {}, tresc ? `${nazwa}: ${tresc}` : nazwa));
}

export const awaria = (blad) => bladKarta({ nazwa: "Przerwane", tresc: blad.message, linia: null, wyjasnienie: "" });
