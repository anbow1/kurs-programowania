// Quiz po lekcji: jedno pytanie na ekran, wyjaśnienie od razu po odpowiedzi.
import { dodatkowa, el, hasloLekcji, konfetti, mdLinia, odmien, potasuj } from "../pomoc.js";
import * as stan from "../stan.js";

export function zakladkaQuizu(kurs, lekcja) {
  const pytania = lekcja.quiz;
  const wezel = el("section", { klasa: "quiz" });
  let wyniki = [];
  const pasek = () => el("div", { klasa: "postep-quizu", "aria-hidden": "true" }, pytania.map((_, i) => el("i", { klasa: wyniki[i] === undefined ? "" : wyniki[i] ? "ok" : "nie" })));

  function pokazPytanie() {
    const numer = wyniki.length;
    const pytanie = pytania[numer];
    const kolejnosc = potasuj(pytanie.odpowiedzi.map((_, indeks) => indeks));
    const wyjasnienie = el("div", { "aria-live": "polite" });
    const przyciski = kolejnosc.map((indeks) => el("button", { naClick: () => odpowiedz(indeks) }, mdLinia(pytanie.odpowiedzi[indeks])));
    const gora = el("div", {}, pasek());

    function odpowiedz(wybrana) {
      const dobrze = wybrana === pytanie.poprawna;
      wyniki.push(dobrze);
      przyciski.forEach((przycisk, i) => {
        przycisk.disabled = true;
        if (kolejnosc[i] === pytanie.poprawna) przycisk.classList.add("dobra");
        else if (kolejnosc[i] === wybrana) przycisk.classList.add("zla");
      });
      gora.replaceChildren(pasek());
      const ostatnie = wyniki.length === pytania.length;
      const dalej = el("button", { klasa: "glowny", naClick: ostatnie ? pokazWynik : pokazPytanie }, ostatnie ? "Zobacz wynik" : "Następne pytanie");
      wyjasnienie.replaceChildren(el("p", { klasa: "wyjasnienie" }, el("strong", {}, dobrze ? "Dobrze! " : "Nie tym razem. "), mdLinia(pytanie.wyjasnienie)), dalej);
      dalej.focus({ preventScroll: true });
    }
    wezel.replaceChildren(el("div", { klasa: "pytanie" }, gora, el("p", { klasa: "tekst" }, mdLinia(pytanie.pytanie)), el("div", { klasa: "odpowiedzi" }, przyciski), wyjasnienie));
  }

  function pokazWynik() {
    const dobre = wyniki.filter(Boolean).length;
    stan.zapiszQuiz(lekcja, dobre);
    window.dispatchEvent(new Event("punkty"));
    if (dobre === pytania.length) konfetti();
    const nastepna = kurs.lekcje.slice(kurs.lekcje.indexOf(lekcja) + 1).find((inna) => !dodatkowa(kurs, inna));
    const brakuje = lekcja.cwiczenia.kroki.length - stan.ileZrobionych(lekcja);
    wezel.replaceChildren(el("div", { klasa: "pytanie wynik-quizu" }, pasek(),
      el("p", { klasa: "liczba" }, `${dobre}/${pytania.length}`),
      el("p", {}, dobre === pytania.length ? "Komplet! Ta lekcja siedzi w głowie." : "Wróć do fragmentów, które sprawiły kłopot, i spróbuj jeszcze raz."),
      brakuje ? el("p", {}, `Zostało tu jeszcze ${odmien(brakuje, "ćwiczenie", "ćwiczenia", "ćwiczeń")}.`) : null,
      el("div", { klasa: "rzad", style: "display:flex;flex-wrap:wrap;gap:10px;justify-content:center" },
        el("button", { naClick: () => { wyniki = []; pokazPytanie(); } }, "Jeszcze raz"),
        brakuje ? el("a", { klasa: "przycisk", href: `#/lekcja/${lekcja.kod}/cwiczenia` }, "Do ćwiczeń") : null,
        nastepna ? el("a", { klasa: "przycisk glowny", href: `#/lekcja/${nastepna.kod}/teoria` }, `Dalej: ${hasloLekcji(nastepna)}`) : el("a", { klasa: "przycisk glowny", href: "#/" }, "Mapa kursu"))));
  }

  pokazPytanie();
  return { wezel, usun: () => {} };
}
