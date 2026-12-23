// Symulator powłoki i gita: czysta logika bez DOM (testy: web/test_powloka.mjs).
// Obejmuje tylko to, czego potrzebują lekcje 10 i 12, ale zachowuje się przy tym jak prawdziwe programy.

class BladPolecenia extends Error {}
const zglos = (tekst) => { throw new BladPolecenia(tekst); };

export class Powloka {
  /** pliki: { "/ścieżka": "treść" | null } — null oznacza katalog. */
  constructor(pliki, start = "/home/uczen") {
    this.pliki = new Map([["/", null]]);
    this.katalog = start;
    this.dom = start;
    this.repo = null;
    this.dodajKatalogi(start);
    for (const [sciezka, tresc] of Object.entries(pliki)) {
      this.dodajKatalogi(tresc === null ? sciezka : rodzic(sciezka));
      this.pliki.set(sciezka, tresc);
    }
  }

  dodajKatalogi(sciezka) {
    const czesci = sciezka.split("/").filter(Boolean);
    czesci.forEach((_, i) => this.pliki.set(`/${czesci.slice(0, i + 1).join("/")}`, null));
  }

  /** Wykonuje linię; zwraca { wyjscie, blad }. */
  wykonaj(linia) {
    try {
      let wejscie = "";
      let wynik = "";
      const etapy = podzielNaEtapy(linia);
      etapy.forEach(({ slowa, doPliku, dopisz }) => {
        wynik = this.polecenie(slowa, wejscie);
        wejscie = wynik;
        if (doPliku) {
          const cel = this.sciezka(doPliku);
          if (this.pliki.get(cel) === null) zglos(`${doPliku}: to jest katalog`);
          if (this.pliki.get(rodzic(cel)) !== null) zglos(`${doPliku}: nie ma takiego katalogu`);
          this.pliki.set(cel, (dopisz ? this.pliki.get(cel) ?? "" : "") + wynik);
          wynik = "";
          wejscie = "";
        }
      });
      return { wyjscie: wynik.replace(/\n$/, ""), blad: false };
    } catch (blad) {
      if (blad instanceof BladPolecenia) return { wyjscie: blad.message, blad: true };
      throw blad;
    }
  }

  sciezka(tekst) {
    const pelna = tekst.startsWith("/") ? tekst : tekst === "~" || tekst.startsWith("~/") ? this.dom + tekst.slice(1) : `${this.katalog}/${tekst}`;
    const wynik = [];
    for (const czesc of pelna.split("/")) {
      if (czesc === "..") wynik.pop();
      else if (czesc && czesc !== ".") wynik.push(czesc);
    }
    return `/${wynik.join("/")}`;
  }

  czytaj(nazwa, polecenie) {
    const sciezka = this.sciezka(nazwa);
    if (!this.pliki.has(sciezka)) zglos(`${polecenie}: ${nazwa}: nie ma takiego pliku ani katalogu`);
    if (this.pliki.get(sciezka) === null) zglos(`${polecenie}: ${nazwa}: to jest katalog`);
    return this.pliki.get(sciezka);
  }

  dzieci(katalog) {
    const przedrostek = katalog === "/" ? "/" : `${katalog}/`;
    return [...this.pliki.keys()].filter((p) => p !== "/" && p.startsWith(przedrostek) && !p.slice(przedrostek.length).includes("/"))
      .map((p) => p.slice(przedrostek.length)).sort((a, b) => a.localeCompare(b, "pl"));
  }

  polecenie([nazwa, ...reszta], wejscie) {
    if (nazwa === "git") return this.git(reszta);
    const opcje = new Set(reszta.filter((slowo) => /^-[a-zA-Z]+$/.test(slowo)).flatMap((slowo) => [...slowo.slice(1)]));
    const arg = reszta.filter((slowo) => !/^-[a-zA-Z]+$/.test(slowo));
    const tekst = () => (arg.length ? arg.map((plik) => this.czytaj(plik, nazwa)).join("") : wejscie);
    const wymagaj = (ile, wzor) => { if (arg.length < ile) zglos(`${nazwa}: brakuje argumentu. Przykład: ${wzor}`); };
    switch (nazwa) {
      case "pwd": return `${this.katalog}\n`;
      case "ls": {
        const cel = this.sciezka(arg[0] ?? ".");
        if (!this.pliki.has(cel)) zglos(`ls: ${arg[0]}: nie ma takiego pliku ani katalogu`);
        if (this.pliki.get(cel) !== null) return `${arg[0]}\n`;
        const nazwy = this.dzieci(cel).filter((n) => opcje.has("a") || !n.startsWith("."));
        if (opcje.has("a") && this.repo?.katalog === cel) nazwy.unshift(".git/");
        return nazwy.map((n) => (this.pliki.get(this.sciezka(`${cel}/${n}`)) === null ? `${n}/` : n)).join("\n") + (nazwy.length ? "\n" : "");
      }
      case "cd": {
        const cel = this.sciezka(arg[0] ?? "~");
        if (!this.pliki.has(cel)) zglos(`cd: ${arg[0]}: nie ma takiego katalogu`);
        if (this.pliki.get(cel) !== null) zglos(`cd: ${arg[0]}: to nie jest katalog`);
        this.katalog = cel;
        return "";
      }
      case "cat": if (!arg.length && !wejscie) zglos("cat: podaj nazwę pliku. Przykład: cat zadanie.txt"); return tekst();
      case "echo": return `${reszta.join(" ")}\n`;
      case "touch": wymagaj(1, "touch plik.txt"); arg.forEach((a) => { const p = this.sciezka(a); if (!this.pliki.has(p)) this.zapiszNowy(p, "", a); }); return "";
      case "mkdir":
        wymagaj(1, "mkdir wyniki");
        arg.forEach((a) => {
          const p = this.sciezka(a);
          if (opcje.has("p")) { this.dodajKatalogi(p); return; }
          if (this.pliki.has(p)) zglos(`mkdir: ${a}: już istnieje`);
          this.zapiszNowy(p, null, a);
        });
        return "";
      case "rm":
        wymagaj(1, "rm plik.txt");
        arg.forEach((a) => {
          const p = this.sciezka(a);
          if (!this.pliki.has(p)) zglos(`rm: ${a}: nie ma takiego pliku ani katalogu`);
          if (this.pliki.get(p) === null && !opcje.has("r")) zglos(`rm: ${a}: to jest katalog (usuwa go rm -r)`);
          if (p === "/" || `${this.katalog}/`.startsWith(`${p}/`)) zglos("rm: nie usuniesz katalogu, w którym jesteś");
          for (const klucz of [...this.pliki.keys()]) if (klucz === p || klucz.startsWith(`${p}/`)) this.pliki.delete(klucz);
        });
        return "";
      case "cp": case "mv": {
        wymagaj(2, `${nazwa} stary.txt nowy.txt`);
        const zrodlo = this.sciezka(arg[0]);
        const tresc = this.czytaj(arg[0], nazwa);
        let cel = this.sciezka(arg[1]);
        if (this.pliki.get(cel) === null) cel = `${cel}/${zrodlo.split("/").pop()}`;
        if (cel === zrodlo) zglos(`${nazwa}: to ten sam plik`);
        this.zapiszNowy(cel, tresc, arg[1]);
        if (nazwa === "mv") this.pliki.delete(zrodlo);
        return "";
      }
      case "grep": {
        wymagaj(1, "grep ERROR log.txt");
        const [wzor, ...plikiArg] = arg;
        let regex;
        try { regex = new RegExp(wzor, opcje.has("i") ? "i" : ""); } catch { zglos(`grep: ${wzor}: niepoprawny wzorzec`); }
        const linie = naLinie(plikiArg.length ? plikiArg.map((p) => this.czytaj(p, "grep")).join("") : wejscie).filter((l) => regex.test(l) !== opcje.has("v"));
        return opcje.has("c") ? `${linie.length}\n` : zLinii(linie);
      }
      case "wc": {
        const t = tekst();
        const wyniki = { l: naLinie(t).length, w: t.split(/\s+/).filter(Boolean).length, c: new TextEncoder().encode(t).length };
        const ktore = ["l", "w", "c"].filter((k) => !opcje.size || opcje.has(k));
        return `${ktore.map((k) => wyniki[k]).join(" ")}\n`;
      }
      case "head": case "tail": {
        const zrodlo = arg.at(-1);
        const n = Number(/-n\s*(\d+)/.exec(reszta.join(" "))?.[1] ?? 10);
        const linie = naLinie(zrodlo && !/^\d+$/.test(zrodlo) ? this.czytaj(zrodlo, nazwa) : wejscie);
        return zLinii(nazwa === "head" ? linie.slice(0, n) : n ? linie.slice(-n) : []);
      }
      case "sort": { const linie = naLinie(tekst()).sort(opcje.has("n") ? (a, b) => parseFloat(a) - parseFloat(b) : undefined); return zLinii(opcje.has("r") ? linie.reverse() : linie); }
      case "uniq": {
        const grupy = [];
        for (const l of naLinie(tekst())) if (grupy.at(-1)?.[0] === l) grupy.at(-1)[1] += 1; else grupy.push([l, 1]);
        return zLinii(grupy.map(([l, ile]) => (opcje.has("c") ? `${ile} ${l}` : l)));
      }
      case "help": return "Działają tu: pwd, ls, cd, cat, echo, mkdir, touch, cp, mv, rm, grep, wc, head, tail, sort, uniq, git oraz znaki |, > i >>.\n";
      default: return zglos(`${nazwa}: nie znam takiego polecenia. Wpisz help, żeby zobaczyć listę.`);
    }
  }

  zapiszNowy(sciezka, tresc, nazwa) {
    if (this.pliki.get(rodzic(sciezka)) !== null || !this.pliki.has(rodzic(sciezka))) zglos(`${nazwa}: nie ma takiego katalogu`);
    this.pliki.set(sciezka, tresc);
  }

  // ------------------------------------------------------------------ git

  /** Pliki w katalogu roboczym repozytorium: { nazwa względna: treść }. */
  robocze() {
    const przedrostek = `${this.repo.katalog}/`;
    return Object.fromEntries([...this.pliki].filter(([p, tresc]) => tresc !== null && p.startsWith(przedrostek)).map(([p, tresc]) => [p.slice(przedrostek.length), tresc]));
  }

  drzewoHead() {
    const id = this.idHead();
    return id ? this.repo.commity[id].drzewo : {};
  }

  idHead() {
    return this.repo.galezie[this.repo.galaz] ?? null;
  }

  ustawPliki(drzewo) {
    for (const nazwa of Object.keys(this.drzewoHead())) if (!(nazwa in drzewo)) this.pliki.delete(`${this.repo.katalog}/${nazwa}`);
    for (const [nazwa, tresc] of Object.entries(drzewo)) {
      this.dodajKatalogi(rodzic(`${this.repo.katalog}/${nazwa}`));
      this.pliki.set(`${this.repo.katalog}/${nazwa}`, tresc);
    }
  }

  zmiany() {
    const [head, indeks, robocze] = [this.drzewoHead(), this.repo.indeks, this.robocze()];
    const nazwy = [...new Set([...Object.keys(head), ...Object.keys(indeks), ...Object.keys(robocze)])].sort();
    const opis = (stare, nowe) => (stare === undefined ? "nowy plik" : nowe === undefined ? "usunięty" : "zmieniony");
    return {
      przygotowane: nazwy.filter((n) => head[n] !== indeks[n]).map((n) => [opis(head[n], indeks[n]), n]),
      nieprzygotowane: nazwy.filter((n) => indeks[n] !== undefined && indeks[n] !== robocze[n]).map((n) => [opis(indeks[n], robocze[n]), n]),
      niesledzone: nazwy.filter((n) => indeks[n] === undefined && robocze[n] !== undefined),
    };
  }

  git([polecenie, ...arg]) {
    if (polecenie === "init") {
      if (this.repo) return `Repozytorium już tu jest: ${this.repo.katalog}/.git/\n`;
      this.repo = { katalog: this.katalog, commity: {}, kolejnosc: [], galezie: {}, galaz: "main", indeks: {}, scalanie: null };
      return `Utworzono puste repozytorium Gita w ${this.katalog}/.git/\n`;
    }
    if (!polecenie) return zglos("git: podaj polecenie, np. git status");
    if (!this.repo || !`${this.katalog}/`.startsWith(`${this.repo.katalog}/`)) return zglos("fatal: to nie jest repozytorium Gita (zacznij od: git init)");
    const metoda = { status: "gitStatus", add: "gitAdd", commit: "gitCommit", log: "gitLog", diff: "gitDiff", branch: "gitBranch", switch: "gitSwitch", checkout: "gitCheckout", merge: "gitMerge", restore: "gitRestore" }[polecenie];
    if (!metoda) return zglos(`git: „${polecenie}” nie działa w tym symulatorze. Są: init, status, add, commit, log, diff, branch, switch, merge, restore`);
    return this[metoda](arg);
  }

  gitStatus() {
    const { przygotowane, nieprzygotowane, niesledzone } = this.zmiany();
    const lista = (tytul, wpisy) => (wpisy.length ? `${tytul}\n${wpisy.map((w) => `    ${Array.isArray(w) ? w.join(": ") : w}\n`).join("")}` : "");
    const reszta = lista("Zmiany do zatwierdzenia (po git add):", przygotowane) + lista("Zmiany poza poczekalnią:", nieprzygotowane) + lista("Nieśledzone pliki:", niesledzone);
    return `Na gałęzi ${this.repo.galaz}\n${this.repo.scalanie ? "Trwa scalanie: popraw konflikty, potem git add i git commit.\n" : ""}${reszta || "Nic do zatwierdzenia, katalog czysty.\n"}`;
  }

  gitAdd(arg) {
    if (!arg.length) zglos("Nie podano pliku. Przykład: git add plik.txt albo git add .");
    const robocze = this.robocze();
    for (const a of arg) {
      const pelna = this.sciezka(a);
      const wzgledna = pelna === this.repo.katalog ? "" : pelna.slice(this.repo.katalog.length + 1);
      const pasuje = (n) => wzgledna === "" || n === wzgledna || n.startsWith(`${wzgledna}/`);
      const nazwy = [...new Set([...Object.keys(robocze), ...Object.keys(this.repo.indeks)])].filter(pasuje);
      if (!nazwy.length && wzgledna) zglos(`fatal: „${a}” nie pasuje do żadnego pliku`);
      for (const n of nazwy) if (robocze[n] === undefined) delete this.repo.indeks[n]; else this.repo.indeks[n] = robocze[n];
    }
    return "";
  }

  gitCommit(arg) {
    const gdzie = arg.findIndex((a) => /^-a?m$/.test(a));
    if (gdzie === -1 || !arg[gdzie + 1]) zglos('Podaj opis zmiany: git commit -m "Co się zmieniło"');
    if (arg[gdzie] === "-am") for (const n of Object.keys(this.repo.indeks)) { const t = this.robocze()[n]; if (t === undefined) delete this.repo.indeks[n]; else this.repo.indeks[n] = t; }
    const { przygotowane } = this.zmiany();
    if (!przygotowane.length && !this.repo.scalanie) zglos("Nie ma czego zatwierdzić. Najpierw zmień plik i użyj git add.");
    if (Object.values(this.repo.indeks).some((t) => /^<{7} /m.test(t))) zglos("W plikach są jeszcze znaczniki konfliktu <<<<<<<. Popraw je, potem git add.");
    return this.nowyCommit(arg[gdzie + 1], [this.idHead(), this.repo.scalanie].filter(Boolean));
  }

  nowyCommit(opis, rodzice) {
    const drzewo = { ...this.repo.indeks };
    const id = skrot(JSON.stringify([opis, rodzice, drzewo, this.repo.kolejnosc.length]));
    this.repo.commity[id] = { id, opis, rodzice, drzewo, galaz: this.repo.galaz };
    this.repo.kolejnosc.push(id);
    this.repo.galezie[this.repo.galaz] = id;
    this.repo.scalanie = null;
    return `[${this.repo.galaz} ${id}] ${opis}\n`;
  }

  przodkowie(id) {
    const wynik = new Set();
    const stos = [id];
    while (stos.length) {
      const biezacy = stos.pop();
      if (!biezacy || wynik.has(biezacy)) continue;
      wynik.add(biezacy);
      stos.push(...this.repo.commity[biezacy].rodzice);
    }
    return wynik;
  }

  gitLog() {
    const widoczne = this.przodkowie(this.idHead());
    if (!widoczne.size) zglos(`fatal: gałąź ${this.repo.galaz} nie ma jeszcze żadnego commita`);
    return [...this.repo.kolejnosc].reverse().filter((id) => widoczne.has(id)).map((id) => {
      const nazwy = Object.entries(this.repo.galezie).filter(([, cel]) => cel === id).map(([n]) => (n === this.repo.galaz ? `HEAD -> ${n}` : n));
      return `${id}${nazwy.length ? ` (${nazwy.join(", ")})` : ""} ${this.repo.commity[id].opis}\n`;
    }).join("");
  }

  gitDiff(arg) {
    const przygotowane = arg.includes("--staged") || arg.includes("--cached");
    const [stare, nowe] = przygotowane ? [this.drzewoHead(), this.repo.indeks] : [this.repo.indeks, this.robocze()];
    const nazwy = Object.keys({ ...stare, ...(przygotowane ? nowe : {}) }).filter((n) => stare[n] !== nowe[n]).sort();
    return nazwy.map((n) => `--- a/${n}\n+++ b/${n}\n${roznica(naLinie(stare[n] ?? ""), naLinie(nowe[n] ?? ""))}`).join("");
  }

  gitBranch([nazwa]) {
    if (!nazwa) return Object.keys({ [this.repo.galaz]: 1, ...this.repo.galezie }).sort().map((n) => `${n === this.repo.galaz ? "*" : " "} ${n}\n`).join("");
    if (this.repo.galezie[nazwa]) zglos(`fatal: gałąź „${nazwa}” już istnieje`);
    if (!this.idHead()) zglos("fatal: najpierw zrób pierwszy commit");
    this.repo.galezie[nazwa] = this.idHead();
    return "";
  }

  gitCheckout(arg) {
    return this.gitSwitch(arg.map((a) => (a === "-b" ? "-c" : a)));
  }

  gitSwitch(arg) {
    const nowa = arg[0] === "-c";
    const nazwa = arg[nowa ? 1 : 0];
    if (!nazwa) zglos("Podaj nazwę gałęzi. Przykład: git switch -c eksperyment");
    if (nowa) {
      this.gitBranch([nazwa]);
      this.repo.galaz = nazwa;
      return `Utworzono gałąź „${nazwa}” i przełączono się na nią\n`;
    }
    if (nazwa === this.repo.galaz) return `Już jesteś na gałęzi „${nazwa}”\n`;
    if (!this.repo.galezie[nazwa]) zglos(`fatal: nie ma gałęzi „${nazwa}”. Nową tworzy: git switch -c ${nazwa}`);
    const { przygotowane, nieprzygotowane } = this.zmiany();
    if (przygotowane.length || nieprzygotowane.length) zglos("Masz niezatwierdzone zmiany. Najpierw zrób commit (albo cofnij je: git restore plik).");
    const cel = this.repo.commity[this.repo.galezie[nazwa]].drzewo;
    this.ustawPliki(cel);
    this.repo.indeks = { ...cel };
    this.repo.galaz = nazwa;
    return `Przełączono na gałąź „${nazwa}”\n`;
  }

  gitRestore(arg) {
    const zPoczekalni = arg.includes("--staged");
    const nazwy = arg.filter((a) => a !== "--staged");
    if (!nazwy.length) zglos("Podaj plik. Przykład: git restore plik.txt");
    for (const a of nazwy) {
      const n = this.sciezka(a).slice(this.repo.katalog.length + 1);
      if (this.repo.indeks[n] === undefined) zglos(`git nie śledzi pliku „${a}”`);
      if (!zPoczekalni) this.pliki.set(`${this.repo.katalog}/${n}`, this.repo.indeks[n]);
      else if (this.drzewoHead()[n] === undefined) delete this.repo.indeks[n];
      else this.repo.indeks[n] = this.drzewoHead()[n];
    }
    return "";
  }

  gitMerge([nazwa]) {
    if (!nazwa) zglos("Podaj gałąź. Przykład: git merge eksperyment");
    const ich = this.repo.galezie[nazwa];
    if (!ich) zglos(`merge: nie ma gałęzi „${nazwa}”`);
    const { przygotowane, nieprzygotowane } = this.zmiany();
    if (przygotowane.length || nieprzygotowane.length) zglos("Masz niezatwierdzone zmiany. Najpierw zrób commit.");
    const nasz = this.idHead();
    if (this.przodkowie(nasz).has(ich)) return "Wszystko jest już aktualne.\n";
    const ichDrzewo = this.repo.commity[ich].drzewo;
    if (this.przodkowie(ich).has(nasz)) {
      this.ustawPliki(ichDrzewo);
      this.repo.indeks = { ...ichDrzewo };
      this.repo.galezie[this.repo.galaz] = ich;
      return `Przewinięto ${nasz}..${ich} (fast-forward)\n`;
    }
    const wspolni = this.przodkowie(ich);
    const baza = this.repo.kolejnosc.findLast((id) => this.przodkowie(nasz).has(id) && wspolni.has(id));
    const [b, n] = [baza ? this.repo.commity[baza].drzewo : {}, this.drzewoHead()];
    const wynik = {};
    const konflikty = [];
    for (const plik of new Set([...Object.keys(n), ...Object.keys(ichDrzewo)])) {
      let tresc = n[plik] === b[plik] ? ichDrzewo[plik] : n[plik];
      if (n[plik] !== b[plik] && ichDrzewo[plik] !== b[plik] && n[plik] !== ichDrzewo[plik]) {
        konflikty.push(plik);
        tresc = `<<<<<<< HEAD\n${n[plik] ?? ""}=======\n${ichDrzewo[plik] ?? ""}>>>>>>> ${nazwa}\n`;
      }
      if (tresc !== undefined) wynik[plik] = tresc;
    }
    this.ustawPliki(wynik);
    this.repo.indeks = { ...wynik };
    if (konflikty.length) {
      for (const plik of konflikty) if (n[plik] !== undefined) this.repo.indeks[plik] = n[plik];
      this.repo.scalanie = ich;
      zglos(`KONFLIKT w pliku ${konflikty.join(", ")}\nPopraw go (cat pokaże znaczniki, echo "..." > plik zapisze nową treść), potem git add i git commit.`);
    }
    this.nowyCommit(`Scalono gałąź „${nazwa}”`, [nasz, ich]);
    return `Scalono gałąź „${nazwa}”\n`;
  }
}

// ---------------------------------------------------------------- pomocnicze

const rodzic = (sciezka) => sciezka.slice(0, sciezka.lastIndexOf("/")) || "/";
const naLinie = (tekst) => (tekst ? tekst.replace(/\n$/, "").split("\n") : []);
const zLinii = (linie) => linie.map((l) => `${l}\n`).join("");

function skrot(tekst) {
  let h = 2166136261;
  for (const znak of tekst) h = Math.imul(h ^ znak.codePointAt(0), 16777619);
  return (h >>> 0).toString(16).padStart(8, "0").slice(0, 7);
}

/** Najprostszy diff: najdłuższy wspólny podciąg linii. */
function roznica(a, b) {
  const L = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i -= 1) for (let j = b.length - 1; j >= 0; j -= 1) L[i][j] = a[i] === b[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  let [i, j, wynik] = [0, 0, ""];
  while (i < a.length || j < b.length) {
    if (i < a.length && j < b.length && a[i] === b[j]) { wynik += ` ${a[i]}\n`; i += 1; j += 1; }
    else if (i < a.length && (j === b.length || L[i + 1][j] >= L[i][j + 1])) { wynik += `-${a[i]}\n`; i += 1; }
    else { wynik += `+${b[j]}\n`; j += 1; }
  }
  return wynik;
}

/** "grep x a.txt | wc -l > n.txt" → [{slowa, doPliku, dopisz}, ...]; rozumie cudzysłowy. */
function podzielNaEtapy(linia) {
  const etapy = [{ slowa: [], doPliku: null, dopisz: false }];
  let cel = "slowa";
  for (const [, wCudzyslowie, wApostrofach, znak, slowo] of linia.matchAll(/"([^"]*)"|'([^']*)'|(\|\||&&|>>|[|>;])|([^\s"'|>;]+)/g)) {
    const etap = etapy.at(-1);
    if (["||", "&&", ";"].includes(znak)) zglos(`Znak ${znak} tu nie działa. Wpisz polecenia osobno, jedno po drugim.`);
    else if (znak === "|") { etapy.push({ slowa: [], doPliku: null, dopisz: false }); cel = "slowa"; }
    else if (znak) { cel = "doPliku"; etap.dopisz = znak === ">>"; }
    else {
      const tekst = wCudzyslowie ?? wApostrofach ?? slowo;
      if (cel === "doPliku") { etap.doPliku = tekst; cel = "slowa"; } else etap.slowa.push(tekst);
    }
  }
  if ((linia.match(/"/g) || []).length % 2) zglos("Brakuje zamykającego cudzysłowu.");
  if (cel === "doPliku") zglos("Po znaku > podaj nazwę pliku.");
  if (etapy.some((etap) => !etap.slowa.length)) zglos("Brakuje polecenia.");
  return etapy;
}
