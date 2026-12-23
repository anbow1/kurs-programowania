// Ćwiczenia po jednym: zadanie po lewej, kod po prawej, sprawdzanie testami z kursu.
import { koloruj, utworzEdytor } from "../../vendor/edytor.js";
import { pasekZnakow, podgladKrokow, pracuj } from "../notatnik.js";
import { el, konfetti, md, odmien, pobierzPlik, zapytaj } from "../pomoc.js";
import * as python from "../python.js";
import * as stan from "../stan.js";
import { bladKarta, pokazWyjscie } from "../wyjscie.js";

const TYLKO_KOMPUTER = "w przeglądarce";
const POCHWALY = ["Działa!", "Dokładnie tak!", "Świetna robota!", "Zgadza się!", "Czysta robota!"];

export function zakladkaCwiczen(kurs, lekcja, wybrany, odswiezZakladke) {
  const { wstep, kroki, zakonczenie } = lekcja.cwiczenia;
  const krok = kroki.find((kandydat) => String(kandydat.numer) === wybrany) ?? kroki.find((kandydat) => !stan.zrobione(lekcja, kandydat)) ?? kroki[0];
  const wezel = el("div");
  const numerki = el("ol", { klasa: "numerki", "aria-label": "Ćwiczenia w lekcji" });
  const wyniki = el("section", { klasa: "wyniki", "aria-live": "polite" });
  const sladowe = el("div");
  const tytul = /^\*\*(.+?)\*\*(?: — )?/.exec(krok.opis);

  function rysujNumerki() {
    numerki.replaceChildren(...kroki.map((inny) => el("li", {}, el("a", {
      href: `#/lekcja/${lekcja.kod}/cwiczenia/${inny.numer}`, klasa: stan.zrobione(lekcja, inny) ? "zrobione" : "", "aria-current": inny === krok ? "step" : false,
      "aria-label": `Ćwiczenie ${inny.numer}, trudność ${inny.trudnosc} z 3${stan.zrobione(lekcja, inny) ? ", zrobione" : ""}`,
    }, stan.zrobione(lekcja, inny) ? "✓" : inny.numer, el("small", { "aria-hidden": "true" }, "★".repeat(inny.trudnosc))))));
  }

  // ---- lewa strona: zadanie
  const rozwiazanie = el("div");
  const opis = el("section", { klasa: "opis" },
    el("h2", {}, tytul ? `${krok.numer}. ${tytul[1]}` : `Ćwiczenie ${krok.numer}`),
    el("p", { klasa: "trudnosc", "aria-hidden": "true" }, "★".repeat(krok.trudnosc) + "☆".repeat(3 - krok.trudnosc), el("span", {}, `${["", "rozgrzewka", "średnie", "wyzwanie"][krok.trudnosc]}, ${stan.punktyZaCwiczenie(krok)} pkt`)),
    md(tytul ? wielka(krok.opis.slice(tytul[0].length)) : krok.opis, "div", "tresc"),
    el("p", {}, "Opis i przykłady są w kodzie, między potrójnymi cudzysłowami. Usuń linię ", el("code", {}, "raise NotImplementedError"), " i wpisz w jej miejsce rozwiązanie."),
    el("details", {}, el("summary", {}, "Podpowiedź"), md(krok.podpowiedz)),
    wstep.replace(/^#.*$/gm, "").trim() ? el("details", {}, el("summary", {}, "Co jest już gotowe"), el("p", {}, "Ten kod działa przed Twoim. Możesz korzystać ze wszystkiego, co jest w nim zdefiniowane."), el("pre", {}, koloruj(wstep.replace(/^#.*\n/gm, "")))) : null,
    el("details", {}, el("summary", {}, "Rozwiązanie"), el("p", {}, "Najwięcej uczy samodzielna próba. Zajrzyj, gdy podpowiedź nie pomogła."), el("button", { klasa: "maly", naClick: pokazRozwiazanie }, "Pokaż mimo to"), rozwiazanie));

  function pokazRozwiazanie() {
    rozwiazanie.replaceChildren(el("pre", {}, koloruj(krok.rozwiazanie)), el("p", {}, "Teraz zamknij i napisz to z pamięci."));
  }

  // ---- prawa strona: edytor
  const miejsce = el("div", { klasa: "miejsce" });
  const edytor = utworzEdytor({
    rodzic: miejsce, kod: stan.kodKroku(lekcja, krok), etykieta: `Kod ćwiczenia ${krok.numer}`,
    naZmiane: (kod) => { stan.zapiszKod(lekcja, krok, kod); sladowe.replaceChildren(); },
    naUruchom: uruchom, naSprawdz: sprawdz,
  });
  const proba = el("input", { id: "proba", value: przyklad(krok.kod), spellcheck: "false", autocapitalize: "off", autocomplete: "off", "aria-label": "Wywołanie do wypróbowania",
    style: "flex:1 1 160px;font:500 1rem var(--czcionka-kod);color:inherit;background:var(--k-linia);border:2px solid var(--linia);border-radius:10px;padding:6px 12px;min-height:44px",
    naKeydown: (zdarzenie) => { if (zdarzenie.key === "Enter") uruchom(); } });
  const przyciski = [
    el("button", { klasa: "glowny", naClick: sprawdz }, "Sprawdź"),
    el("button", { naClick: uruchom }, "Uruchom"),
    el("button", { klasa: "maly cichy", naClick: krokPoKroku }, "Krok po kroku"),
  ];
  const zerowanie = el("button", { klasa: "maly cichy", naClick: async () => {
    if (await zapytaj("Zacząć to ćwiczenie od nowa?", "Twój kod zniknie, wróci kod startowy.", "Zacznij od nowa")) edytor.ustaw(krok.kod);
  } }, "Od nowa");
  const pobranie = el("button", { klasa: "maly cichy", naClick: () => pobierzPlik("cwiczenia.py", calyPlik()) }, "Pobierz plik z lekcji");

  const inneKody = () => [wstep, ...kroki.filter((inny) => inny !== krok).map((inny) => stan.kodKroku(lekcja, inny))];
  const zProba = () => (proba.value.trim() ? `${edytor.kod()}\n\n${proba.value.trim()}` : edytor.kod());
  const calyPlik = () => [wstep, ...kroki.map((inny) => `# Ćwiczenie ${inny.numer}\n${stan.kodKroku(lekcja, inny)}`), zakonczenie && `# Koniec ćwiczeń\n${zakonczenie}`].filter(Boolean).join("\n\n\n") + "\n";

  function uruchom() {
    return pracuj(przyciski, wyniki, async () => {
      sladowe.replaceChildren();
      edytor.zaznacz(0);
      const elementy = await python.uruchom(lekcja.kod, inneKody(), zProba());
      const pole = el("div", { klasa: "wyjscie werdykt" });
      pokazWyjscie(pole, elementy, { edytor, puste: "Funkcja jest gotowa do użycia, ale nikt jej nie wywołał. Wpisz wywołanie w polu „Wypróbuj”." });
      wyniki.replaceChildren(pole);
    });
  }

  function krokPoKroku() {
    return pracuj(przyciski, wyniki, async () => {
      const slad = await python.przesledz(lekcja.kod, inneKody(), zProba());
      wyniki.replaceChildren();
      const linii = edytor.kod().split("\n").length;
      sladowe.replaceChildren(podgladKrokow({ ...slad, kroki: slad.kroki.map((jeden) => ({ ...jeden, linia: Math.min(jeden.linia, linii) })) }, edytor));
    });
  }

  function sprawdz() {
    return pracuj(przyciski, wyniki, async () => {
      sladowe.replaceChildren();
      edytor.zaznacz(0);
      const wynik = await python.sprawdz(lekcja, {
        wstep, zakonczenie, numer: krok.numer, bloki: kroki.map((inny) => stan.kodKroku(lekcja, inny)), szkielety: kroki.map((inny) => inny.kod),
      });
      if (wynik.skladnia) {
        edytor.zaznacz(wynik.skladnia.linia);
        wyniki.replaceChildren(bladKarta(wynik.skladnia));
      } else {
        pokazTesty(wynik.testy.filter((test) => test.cwiczenie === krok.numer));
      }
      if (wyniki.getBoundingClientRect().top > innerHeight - 120) wyniki.scrollIntoView({ block: "center" });
    });
  }

  function pokazTesty(testy) {
    const naKomputerze = testy.filter((test) => test.status === "pominiety" && test.komunikat.startsWith(TYLKO_KOMPUTER));
    const sprawdzone = testy.filter((test) => !naKomputerze.includes(test));
    const ok = sprawdzone.filter((test) => test.status === "ok").length;
    const pustyKod = /raise NotImplementedError/.test(edytor.kod());
    // Ćwiczenie, którego nie da się tu w ogóle sprawdzić, zaliczamy po napisaniu kodu; pełny test jest na komputerze.
    const zaliczone = ok === sprawdzone.length && !pustyKod;
    const wczesniejsze = !zaliczone && !pustyKod && sprawdzone.some((test) => test.status === "do_zrobienia");
    const pierwszyZly = sprawdzone.find((test) => test.status === "blad");
    if (pierwszyZly?.linia) edytor.zaznacz(pierwszyZly.linia);

    wyniki.replaceChildren(
      zaliczone ? sukces() : el("div", { klasa: "werdykt nie" },
        el("h3", {}, pustyKod ? "Tu czeka miejsce na Twój kod" : wczesniejsze ? "Najpierw wcześniejsze ćwiczenie" : ok ? "Prawie! Część testów przechodzi." : "Jeszcze nie"),
        el("p", {}, pustyKod ? "Usuń linię z raise NotImplementedError i wpisz rozwiązanie. Nie wiesz, od czego zacząć? Otwórz podpowiedź."
          : wczesniejsze ? "To rozwiązanie korzysta z funkcji z innego ćwiczenia, które nie jest jeszcze gotowe."
            : pierwszyZly?.wyjasnienie || "Porównaj wynik swojej funkcji z opisem testu poniżej.")),
      pustyKod ? "" : el("ul", { klasa: "testy" }, testy.map((test) => el("li", { klasa: test.status }, test.opis.replace(/^cw\d+: /, ""),
        naKomputerze.includes(test) ? el("p", { klasa: "wyjasnienie" }, "Ten test uruchamia inne programy, więc działa tylko na komputerze.") : null,
        test.status === "blad" ? el("pre", {}, test.komunikat) : null))));
  }

  function sukces() {
    const bylaZaliczona = stan.zaliczona(lekcja);
    const nowe = stan.oznaczZrobione(lekcja, krok);
    const calaLekcja = stan.zaliczona(lekcja);
    rysujNumerki();
    odswiezZakladke();
    window.dispatchEvent(new Event("punkty"));
    if (calaLekcja && !bylaZaliczona) konfetti(80);
    else if (nowe) konfetti(24);
    const nastepny = kroki.find((inny) => inny.numer > krok.numer && !stan.zrobione(lekcja, inny)) ?? kroki.find((inny) => !stan.zrobione(lekcja, inny));
    return el("div", { klasa: "werdykt ok" },
      el("h3", {}, calaLekcja && !bylaZaliczona ? "Cała lekcja zaliczona!" : POCHWALY[krok.numer % POCHWALY.length], nowe ? ` +${stan.punktyZaCwiczenie(krok)} pkt` : ""),
      el("p", {}, calaLekcja ? "Porównaj jeszcze swój kod z rozwiązaniem po lewej: to ten sam pomysł czy inny?" : `Do końca lekcji: ${odmien(kroki.length - stan.ileZrobionych(lekcja), "ćwiczenie", "ćwiczenia", "ćwiczeń")}.`),
      el("div", { klasa: "rzad" }, nastepny ? el("a", { klasa: "przycisk glowny", href: `#/lekcja/${lekcja.kod}/cwiczenia/${nastepny.numer}` }, "Następne ćwiczenie") : el("a", { klasa: "przycisk glowny", href: `#/lekcja/${lekcja.kod}/quiz` }, "Teraz quiz")));
  }

  rysujNumerki();
  wezel.append(numerki, el("div", { klasa: "warsztat" }, opis, el("div", {},
    el("div", { klasa: "edytor-ramka" }, miejsce, pasekZnakow(() => edytor),
      el("div", { klasa: "belka" }, el("label", { for: "proba", klasa: "dopisek" }, "wypróbuj"), proba),
      el("div", { klasa: "belka" }, przyciski), sladowe),
    wyniki,
    el("p", {}, zerowanie, pobranie))));
  return { wezel, usun: () => edytor.usun() };
}

// Tylko zwykłe słowa: „πr²” nie może stać się „Πr²”.
const wielka = (tekst) => tekst.trim().replace(/^[a-ząćęłńóśźż](?=[a-ząćęłńóśźż])/, (litera) => litera.toUpperCase());

/** Wywołanie z docstringa: „>>> f(2)” albo „Spróbuj: f(2)”; bez przykładu — sama nazwa funkcji. */
function przyklad(kod) {
  const znaleziony = /^\s*(?:>>>|Spróbuj:)\s*(.+)$/m.exec(kod);
  // Docstring zapisuje \\n podwójnie; w polu próby ma to być zwykłe \n.
  return znaleziony ? znaleziony[1].replaceAll("\\\\", "\\") : "";
}
