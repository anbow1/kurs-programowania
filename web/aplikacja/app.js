// Aplikacja mobilna kursu: lista lekcji, teoria, edytor ćwiczeń sprawdzanych
// w Pythonie w przeglądarce (worker.js) i quiz. Postęp żyje w localStorage telefonu.
/* global marked */
"use strict";

const KLUCZ_STANU = "kurs-programowania-v1";
// Test, który trwa dłużej, to prawie na pewno nieskończona pętla — kończymy wtedy cały worker.
const LIMIT_CZASU_MS = Number(new URLSearchParams(location.search).get("limit_ms")) || 20000;
const POWOD_TYLKO_KOMPUTER = "w przeglądarce";
const KLAWISZE = ["⇥", "(", ")", ":", "[", "]", "{", "}", "\"", "'", "=", "_", "#", "<", ">", ".", ",", "+", "-", "*", "/", "%"];

const ekran = document.getElementById("aplikacja");
let kurs = null;
let stan = wczytajStan();

// ---------------------------------------------------------------- stan

function wczytajStan() {
  try {
    const zapisany = JSON.parse(localStorage.getItem(KLUCZ_STANU));
    if (zapisany && typeof zapisany === "object") return { lekcje: {}, quizy: {}, kod: {}, ...zapisany };
  } catch (blad) {
    console.warn("Nie udało się wczytać postępu:", blad);
  }
  return { lekcje: {}, quizy: {}, kod: {} };
}

function zapiszStan() {
  try {
    localStorage.setItem(KLUCZ_STANU, JSON.stringify(stan));
  } catch (blad) {
    pokazKomunikat("Nie udało się zapisać postępu w pamięci telefonu.");
    console.warn(blad);
  }
}

// ---------------------------------------------------------------- Python w workerze

const python = {
  worker: null,
  gotowy: null,
  licznik: 0,
  oczekujace: new Map(),
  ostatniStatus: "",
  sluchacz: () => {},

  // Nowa zakładka ćwiczeń od razu widzi ostatni stan (np. "Python gotowy."), a nie puste pole.
  set naStatus(funkcja) {
    this.sluchacz = funkcja;
    funkcja(this.ostatniStatus);
  },

  pokazStatus(tekst) {
    this.ostatniStatus = tekst;
    this.sluchacz(tekst);
  },

  uruchom() {
    if (this.gotowy) return this.gotowy;
    this.worker = new Worker("worker.js");
    this.worker.onmessage = (zdarzenie) => this.odbierz(zdarzenie.data);
    this.worker.onerror = (zdarzenie) => this.zakonczWszystkie(`Błąd Pythona: ${zdarzenie.message}`);
    this.pokazStatus("Uruchamiam Pythona w przeglądarce… (za pierwszym razem pobiera ok. 12 MB)");
    this.gotowy = this.wyslij({ polecenie: "przygotuj" }, 120000).then(
      () => this.pokazStatus("Python gotowy."),
      (blad) => {
        this.gotowy = null;
        throw blad;
      },
    );
    return this.gotowy;
  },

  wyslij(wiadomosc, limitMs) {
    const id = ++this.licznik;
    return new Promise((rozwiaz, odrzuc) => {
      const zegar = setTimeout(() => {
        // Najpierw własny komunikat, potem restart — inaczej restart odrzuciłby zadanie ogólnym powodem.
        this.oczekujace.delete(id);
        odrzuc(new Error(`Przerwano po ${Math.round(limitMs / 1000)} s — czy w kodzie nie ma nieskończonej pętli?`));
        this.restart();
        this.uruchom().catch((blad) => this.pokazStatus(`⚠ ${blad.message}`));
      }, limitMs);
      this.oczekujace.set(id, { rozwiaz, odrzuc, zegar });
      this.worker.postMessage({ id, ...wiadomosc });
    });
  },

  async polecenie(polecenie, lekcja, kod) {
    await this.uruchom();
    return this.wyslij({ polecenie, lekcja: lekcja.kod, kod, pakiety: lekcja.pakiety }, LIMIT_CZASU_MS);
  },

  odbierz(dane) {
    if (dane.typ === "status") {
      this.pokazStatus(dane.tekst);
      return;
    }
    const oczekujace = this.oczekujace.get(dane.id);
    if (!oczekujace) return;
    this.oczekujace.delete(dane.id);
    clearTimeout(oczekujace.zegar);
    if (dane.blad) oczekujace.odrzuc(new Error(dane.blad));
    else oczekujace.rozwiaz(dane.wynik);
  },

  restart() {
    this.worker?.terminate();
    this.worker = null;
    this.gotowy = null;
    this.pokazStatus("Python zatrzymany.");
    this.zakonczWszystkie("Python został zrestartowany.");
  },

  zakonczWszystkie(powod) {
    for (const { odrzuc, zegar } of this.oczekujace.values()) {
      clearTimeout(zegar);
      odrzuc(new Error(powod));
    }
    this.oczekujace.clear();
  },
};

// ---------------------------------------------------------------- pomocnicze

function el(tag, atrybuty = {}, ...dzieci) {
  const wezel = document.createElement(tag);
  for (const [nazwa, wartosc] of Object.entries(atrybuty)) {
    if (nazwa === "klasa") wezel.className = wartosc;
    else if (nazwa.startsWith("na")) wezel.addEventListener(nazwa.slice(2).toLowerCase(), wartosc);
    else if (wartosc !== false && wartosc != null) wezel.setAttribute(nazwa, wartosc === true ? "" : wartosc);
  }
  for (const dziecko of dzieci.flat()) {
    if (dziecko != null && dziecko !== false) wezel.append(dziecko instanceof Node ? dziecko : String(dziecko));
  }
  return wezel;
}

function krotkiTytul(lekcja) {
  return lekcja.tytul.replace(/^Lekcja \d+ — /, "");
}

let zegarKomunikatu = null;
function pokazKomunikat(tekst, akcja) {
  const pole = document.getElementById("komunikat");
  pole.replaceChildren(tekst, akcja ? el("button", { naClick: akcja.funkcja }, akcja.etykieta) : "");
  pole.hidden = false;
  clearTimeout(zegarKomunikatu);
  if (!akcja) zegarKomunikatu = setTimeout(() => { pole.hidden = true; }, 3500);
}

function statusLekcji(kod) {
  return stan.lekcje[kod] || null;
}

function czyTylkoNaKomputerze(test) {
  return test.status === "pominiety" && test.komunikat.startsWith(POWOD_TYLKO_KOMPUTER);
}

function pobierzPlik(nazwa, tresc, typ = "text/plain") {
  // W aplikacji na Androida (WebView) linki blob: nie pobierają plików — zapis robi Android (KursActivity).
  if (window.KursAndroid) {
    window.KursAndroid.zapiszPlik(nazwa, typ, tresc);
    return;
  }
  const url = URL.createObjectURL(new Blob([tresc], { type: `${typ};charset=utf-8` }));
  const link = el("a", { href: url, download: nazwa });
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// ---------------------------------------------------------------- ekran startowy

function ekranStartowy() {
  const zaliczone = kurs.lekcje.filter((lekcja) => statusLekcji(lekcja.kod)?.zaliczona).length;
  const nastepna = kurs.lekcje.find((lekcja) => !statusLekcji(lekcja.kod)?.zaliczona);
  const procent = Math.round((100 * zaliczone) / kurs.lekcje.length);

  const lista = el("ul", { klasa: "lista-lekcji" }, kurs.lekcje.map((lekcja) => {
    const status = statusLekcji(lekcja.kod);
    const quiz = stan.quizy[lekcja.kod];
    const meta = [
      status ? `${status.ok}/${status.wszystkie} testów` : null,
      quiz ? `quiz ${quiz.najlepszy}/${quiz.pytania}` : null,
    ].filter(Boolean).join(" · ");
    const klasa = status?.zaliczona ? "zaliczona" : status ? "zaczeta" : "";
    return el("li", { klasa },
      el("a", { href: `#/lekcja/${lekcja.kod}/teoria` },
        el("span", { klasa: "numer", "aria-hidden": "true" }, status?.zaliczona ? "✔" : lekcja.numer),
        el("span", { klasa: "tytul" }, krotkiTytul(lekcja), meta ? el("span", { klasa: "meta" }, meta) : null),
      ));
  }));

  ekran.replaceChildren(
    el("header", { klasa: "naglowek" },
      el("h1", {}, "Kurs programowania"),
      el("span", { klasa: "postep-ogolny" }, `${zaliczone}/${kurs.lekcje.length} ✔`)),
    el("div", { klasa: "pasek-postepu", role: "progressbar", "aria-valuenow": procent, "aria-valuemin": 0, "aria-valuemax": 100 },
      el("span", { style: `width:${procent}%` })),
    nastepna
      ? el("button", { klasa: "dalej", naClick: () => { location.hash = `#/lekcja/${nastepna.kod}/teoria`; } },
          el("small", {}, zaliczone ? "Kontynuuj" : "Zacznij od"), el("strong", {}, `${nastepna.numer}. ${krotkiTytul(nastepna)} →`))
      : el("p", { klasa: "dalej" }, el("strong", {}, "Wszystkie lekcje zaliczone. Gratulacje! 🎉")),
    lista,
    el("section", { klasa: "stopka" },
      el("p", {}, "Postęp i Twój kod są zapisane w tym telefonie. Przenieś je plikiem:"),
      el("button", { naClick: eksportujPostep }, "Eksportuj postęp"),
      el("button", { naClick: importujPostep }, "Importuj postęp"),
    ),
  );
  document.title = "Kurs programowania";
}

function eksportujPostep() {
  const data = new Date().toISOString().slice(0, 10);
  pobierzPlik(`kurs-postep-${data}.json`, JSON.stringify(stan, null, 2), "application/json");
}

function importujPostep() {
  const wybor = el("input", { type: "file", accept: "application/json,.json", klasa: "ukryte" });
  wybor.addEventListener("change", async () => {
    const plik = wybor.files[0];
    wybor.remove();
    if (!plik) return;
    try {
      const dane = JSON.parse(await plik.text());
      if (typeof dane !== "object" || !dane.lekcje) throw new Error("to nie jest plik postępu kursu");
      stan = { lekcje: {}, quizy: {}, kod: {}, ...dane };
      zapiszStan();
      pokazKomunikat("Postęp zaimportowany.");
      pokazEkran();
    } catch (blad) {
      pokazKomunikat(`Nie udało się zaimportować: ${blad.message}`);
    }
  });
  document.body.append(wybor);
  wybor.click();
}

// ---------------------------------------------------------------- lekcja

function ekranLekcji(lekcja, zakladka) {
  const zakladki = [["teoria", "Teoria"], ["cwiczenia", "Ćwiczenia"], ["quiz", "Quiz"]];
  const tresc = el("main", { id: "tresc" });
  // Nagłówek i zakładki w jednym przyklejonym bloku: dwulinijkowy tytuł nie wjedzie pod zakładki.
  ekran.replaceChildren(
    el("div", { klasa: "gora" },
      el("header", { klasa: "naglowek" },
        el("a", { klasa: "przycisk wstecz", href: "#/", "aria-label": "Wróć do listy lekcji" }, "←"),
        el("h1", {}, `${lekcja.numer}. ${krotkiTytul(lekcja)}`)),
      el("nav", { klasa: "zakladki", "aria-label": "Części lekcji" }, zakladki.map(([id, etykieta]) =>
        el("a", { href: `#/lekcja/${lekcja.kod}/${id}`, "aria-current": id === zakladka ? "page" : false }, etykieta)))),
    tresc,
  );
  document.title = `${lekcja.numer}. ${krotkiTytul(lekcja)} — Kurs programowania`;
  if (zakladka === "cwiczenia") zakladkaCwiczen(lekcja, tresc);
  else if (zakladka === "quiz") zakladkaQuizu(lekcja, tresc);
  else zakladkaTeorii(lekcja, tresc);
}

function zakladkaTeorii(lekcja, tresc) {
  const teoria = el("article", { klasa: "teoria" });
  teoria.innerHTML = marked.parse(lekcja.teoria);
  for (const tabela of teoria.querySelectorAll("table")) {
    const opakowanie = el("div", { klasa: "tabela" });
    tabela.replaceWith(opakowanie);
    opakowanie.append(tabela);
  }
  for (const link of teoria.querySelectorAll("a[href^='http']")) {
    link.target = "_blank";
    link.rel = "noopener";
  }
  tresc.append(teoria, el("p", {},
    el("a", { klasa: "przycisk glowny", href: `#/lekcja/${lekcja.kod}/cwiczenia` }, "Do ćwiczeń →")));
  python.uruchom().catch(() => {});  // Python ładuje się w tle, zanim uczeń dojdzie do ćwiczeń
}

// ---------------------------------------------------------------- ćwiczenia

function zakladkaCwiczen(lekcja, tresc) {
  const status = el("p", { klasa: "status-pythona", "aria-live": "polite" });
  python.naStatus = (tekst) => { status.textContent = tekst; };
  const edytor = el("textarea", {
    klasa: "edytor", spellcheck: "false", autocapitalize: "off", autocomplete: "off", autocorrect: "off",
    wrap: "off", "aria-label": `Kod ćwiczeń lekcji ${lekcja.numer}`,
  });
  edytor.value = stan.kod[lekcja.kod] ?? lekcja.cwiczenia;
  let zegarZapisu = null;
  edytor.addEventListener("input", () => {
    clearTimeout(zegarZapisu);
    zegarZapisu = setTimeout(() => { stan.kod[lekcja.kod] = edytor.value; zapiszStan(); }, 400);
  });
  edytor.addEventListener("keydown", (zdarzenie) => obsluzKlawisz(edytor, zdarzenie));

  const wyniki = el("section", { klasa: "wyniki", "aria-live": "polite" });
  const przyciskSprawdz = el("button", { klasa: "glowny" }, "▶ Sprawdź");
  const przyciskUruchom = el("button", {}, "Uruchom");

  async function wykonaj(polecenie) {
    stan.kod[lekcja.kod] = edytor.value;
    zapiszStan();
    przyciskSprawdz.disabled = przyciskUruchom.disabled = true;
    wyniki.replaceChildren(el("p", { klasa: "uwaga" }, polecenie === "sprawdz" ? "Sprawdzam…" : "Uruchamiam…"));
    try {
      const wynik = await python.polecenie(polecenie, lekcja, edytor.value);
      if (polecenie === "sprawdz") pokazWynikTestow(lekcja, wynik, wyniki);
      else wyniki.replaceChildren(el("pre", { klasa: "wyjscie" }, wynik.wyjscie || "(program nic nie wypisał)",
        `\n[kod wyjścia: ${wynik.kod_wyjscia}]`));
    } catch (blad) {
      wyniki.replaceChildren(el("p", { klasa: "podsumowanie" }, `⚠ ${blad.message}`));
    } finally {
      przyciskSprawdz.disabled = przyciskUruchom.disabled = false;
      wyniki.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }
  przyciskSprawdz.addEventListener("click", () => wykonaj("sprawdz"));
  przyciskUruchom.addEventListener("click", () => wykonaj("uruchom"));

  // Przyklejony pasek nad klawiaturą: "Sprawdź" pod kciukiem nawet na dole długiego pliku.
  const klawisze = el("div", { klasa: "klawisze", role: "toolbar", "aria-label": "Znaki do kodu" },
    el("button", { type: "button", klasa: "glowny", "aria-label": "Sprawdź", naMousedown: (zdarzenie) => zdarzenie.preventDefault(),
      naClick: () => przyciskSprawdz.click() }, "▶"),
    KLAWISZE.map((znak) => el("button", {
      type: "button", "aria-label": znak === "⇥" ? "Wcięcie (4 spacje)" : znak,
      // mousedown/preventDefault: klawiatura ekranowa nie znika po dotknięciu przycisku
      naMousedown: (zdarzenie) => zdarzenie.preventDefault(),
      naClick: () => wstaw(edytor, znak === "⇥" ? "    " : znak),
    }, znak)));

  const podpowiedzi = el("details", { klasa: "podpowiedzi" }, el("summary", {}, "Podpowiedzi"));
  const trescPodpowiedzi = el("div", { klasa: "teoria" });
  trescPodpowiedzi.innerHTML = marked.parse(lekcja.podpowiedzi || "Brak podpowiedzi.");
  podpowiedzi.append(trescPodpowiedzi);

  const wiecej = el("details", { klasa: "wiecej" }, el("summary", {}, "Więcej"),
    el("div", { klasa: "menu-akcji" },
      el("button", { naClick: () => pobierzPlik("cwiczenia.py", edytor.value) }, "Pobierz plik cwiczenia.py"),
      el("button", { naClick: () => pokazRozwiazanie(lekcja, wyniki) }, "Pokaż rozwiązanie"),
      el("button", { naClick: () => {
        if (!confirm("Przywrócić pusty szkielet? Twój kod w tej lekcji zniknie.")) return;
        edytor.value = lekcja.cwiczenia;
        delete stan.kod[lekcja.kod];
        zapiszStan();
      } }, "Przywróć szkielet ćwiczeń"),
      el("button", { naClick: () => { python.restart(); python.uruchom().catch((blad) => { status.textContent = blad.message; }); } },
        "Zrestartuj Pythona"),
    ));

  tresc.append(status, el("div", { klasa: "akcje" }, przyciskSprawdz, przyciskUruchom), edytor, klawisze, wyniki,
    podpowiedzi, wiecej,
    el("p", { klasa: "uwaga" }, "Uzupełnij funkcje z „raise NotImplementedError” i naciśnij Sprawdź. ",
      "„Uruchom” wykonuje plik jak python cwiczenia.py."));
  python.uruchom().catch((blad) => { status.textContent = `⚠ ${blad.message}`; });
}

function pokazWynikTestow(lekcja, testy, wyniki) {
  const ok = testy.filter((test) => test.status === "ok").length;
  const tylkoKomputer = testy.filter(czyTylkoNaKomputerze).length;
  const zaliczona = ok > 0 && ok + tylkoKomputer === testy.length;
  const bylaZaliczona = statusLekcji(lekcja.kod)?.zaliczona;
  stan.lekcje[lekcja.kod] = { ok, wszystkie: testy.length - tylkoKomputer, zaliczona, kiedy: new Date().toISOString() };
  zapiszStan();

  const doZrobienia = testy.filter((test) => test.status === "do_zrobienia").length;
  let pierwszyBlad = true;
  const lista = el("ul", { klasa: "testy" }, testy.map((test) => {
    const tylkoNaKomputerze = czyTylkoNaKomputerze(test);
    const ikona = { ok: "✔", blad: "✘", do_zrobienia: "…", pominiety: "○" }[test.status] || "?";
    const szczegoly = test.status === "blad" && pierwszyBlad ? el("pre", {}, test.komunikat) : null;
    if (szczegoly) pierwszyBlad = false;
    return el("li", { klasa: test.status },
      el("span", { klasa: "ikona", "aria-hidden": "true" }, ikona), test.opis,
      tylkoNaKomputerze ? el("div", { klasa: "uwaga" }, "Tylko na komputerze — w telefonie nie da się uruchamiać innych programów.") : null,
      test.status === "pominiety" && !tylkoNaKomputerze ? el("div", { klasa: "uwaga" }, `Pominięty: ${test.komunikat}`) : null,
      szczegoly);
  }));
  wyniki.replaceChildren(
    el("p", { klasa: `podsumowanie${zaliczona ? " zaliczona" : ""}` },
      zaliczona ? `✔ Lekcja zaliczona! ${ok}/${testy.length - tylkoKomputer}` : `${ok}/${testy.length - tylkoKomputer} testów zaliczonych`,
      doZrobienia ? ` · ${doZrobienia} czeka na Twój kod` : ""),
    lista,
    zaliczona ? el("p", {}, el("a", { klasa: "przycisk glowny", href: `#/lekcja/${lekcja.kod}/quiz` }, "Teraz quiz →")) : null,
  );
  if (zaliczona && !bylaZaliczona) pokazKomunikat("Lekcja zaliczona! 🎉");
}

function pokazRozwiazanie(lekcja, wyniki) {
  if (!confirm("Najwięcej uczysz się, walcząc z zadaniem samodzielnie. Na pewno pokazać rozwiązanie?")) return;
  wyniki.replaceChildren(el("p", { klasa: "podsumowanie" }, "Rozwiązanie wzorcowe"), el("pre", { klasa: "wyjscie" }, lekcja.rozwiazania));
  wyniki.scrollIntoView({ behavior: "smooth", block: "start" });
}

function wstaw(edytor, tekst) {
  edytor.focus();
  edytor.setRangeText(tekst, edytor.selectionStart, edytor.selectionEnd, "end");
  edytor.dispatchEvent(new Event("input"));
}

function obsluzKlawisz(edytor, zdarzenie) {
  if (zdarzenie.key === "Tab" && !zdarzenie.shiftKey) {
    zdarzenie.preventDefault();
    wstaw(edytor, "    ");
  } else if (zdarzenie.key === "Enter" && !zdarzenie.isComposing) {
    // Nowa linia z tym samym wcięciem, a po dwukropku (def, if, for…) — o 4 spacje głębiej.
    const przed = edytor.value.slice(0, edytor.selectionStart);
    const linia = przed.slice(przed.lastIndexOf("\n") + 1);
    const wciecie = linia.match(/^\s*/)[0] + (/:\s*$/.test(linia) ? "    " : "");
    zdarzenie.preventDefault();
    wstaw(edytor, `\n${wciecie}`);
  }
}

// ---------------------------------------------------------------- quiz

function potasuj(lista) {
  const kopia = [...lista];
  for (let i = kopia.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [kopia[i], kopia[j]] = [kopia[j], kopia[i]];
  }
  return kopia;
}

function zakladkaQuizu(lekcja, tresc) {
  const pytania = lekcja.quiz;
  let numer = 0;
  let dobre = 0;
  const pole = el("section", { klasa: "quiz" });
  tresc.append(pole);

  function pokazPytanie() {
    const pytanie = pytania[numer];
    const kolejnosc = potasuj(pytanie.odpowiedzi.map((_, indeks) => indeks));
    const przyciski = kolejnosc.map((indeks) => el("button", { naClick: () => odpowiedz(indeks) }, pytanie.odpowiedzi[indeks]));
    const wyjasnienie = el("div", { "aria-live": "polite" });

    function odpowiedz(wybrana) {
      const dobrze = wybrana === pytanie.poprawna;
      if (dobrze) dobre += 1;
      przyciski.forEach((przycisk, pozycja) => {
        przycisk.disabled = true;
        if (kolejnosc[pozycja] === pytanie.poprawna) przycisk.classList.add("dobra");
        else if (kolejnosc[pozycja] === wybrana) przycisk.classList.add("zla");
      });
      const ostatnie = numer === pytania.length - 1;
      wyjasnienie.replaceChildren(
        el("p", { klasa: "wyjasnienie" }, el("strong", {}, dobrze ? "✔ Dobrze! " : "✘ Nie tym razem. "), pytanie.wyjasnienie),
        el("button", { klasa: "glowny", naClick: () => { numer += 1; if (ostatnie) pokazWynik(); else pokazPytanie(); } },
          ostatnie ? "Wynik" : "Następne pytanie →"));
    }

    pole.replaceChildren(
      el("p", { klasa: "licznik" }, `Pytanie ${numer + 1} z ${pytania.length}`),
      el("h2", {}, pytanie.pytanie),
      el("div", { klasa: "odpowiedzi" }, przyciski),
      wyjasnienie);
  }

  function pokazWynik() {
    const poprzedni = stan.quizy[lekcja.kod]?.najlepszy ?? 0;
    stan.quizy[lekcja.kod] = { najlepszy: Math.max(poprzedni, dobre), pytania: pytania.length };
    zapiszStan();
    const nastepna = kurs.lekcje[kurs.lekcje.indexOf(lekcja) + 1];
    pole.replaceChildren(
      el("p", { klasa: "wynik-quizu" }, `Wynik: ${dobre}/${pytania.length}`),
      el("div", { klasa: "akcje" },
        el("button", { naClick: () => { numer = 0; dobre = 0; pokazPytanie(); } }, "Jeszcze raz"),
        nastepna ? el("a", { klasa: "przycisk glowny", href: `#/lekcja/${nastepna.kod}/teoria` }, "Następna lekcja →")
          : el("a", { klasa: "przycisk glowny", href: "#/" }, "Lista lekcji")));
  }

  pokazPytanie();
}

// ---------------------------------------------------------------- trasy i start

function pokazEkran() {
  const [, rodzaj, kod, zakladka] = location.hash.split("/");
  const lekcja = rodzaj === "lekcja" ? kurs.lekcje.find((kandydat) => kandydat.kod === kod) : null;
  if (lekcja) ekranLekcji(lekcja, zakladka || "teoria");
  else ekranStartowy();
  window.scrollTo(0, 0);
}

async function start() {
  try {
    kurs = await (await fetch("kurs.json")).json();
  } catch (blad) {
    ekran.replaceChildren(el("p", { klasa: "ladowanie" }, `Nie udało się wczytać kursu: ${blad.message}`));
    return;
  }
  window.addEventListener("hashchange", pokazEkran);
  pokazEkran();

  // W APK pliki są w samej aplikacji, więc pamięć offline service workera nie jest potrzebna.
  const wAplikacjiAndroid = location.hostname === "appassets.androidplatform.net";
  if ("serviceWorker" in navigator && location.protocol !== "file:" && !wAplikacjiAndroid) {
    const juzKontrolowana = Boolean(navigator.serviceWorker.controller);
    navigator.serviceWorker.register("sw.js").catch((blad) => console.warn("Tryb offline niedostępny:", blad));
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      if (juzKontrolowana) pokazKomunikat("Jest nowa wersja kursu.", { etykieta: "Odśwież", funkcja: () => location.reload() });
    });
  }
}

start();
