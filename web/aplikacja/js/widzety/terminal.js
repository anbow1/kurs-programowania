// Terminal z zadaniami; w trybie git także graf commitów.
import { el, svg } from "../pomoc.js";
import { ramka } from "./ramka.js";
import { Powloka } from "./powloka.js";

const DYSK = {
  "/home/uczen/notatki/zadanie.txt": "Znajdź w pliku log.txt wszystkie błędy\ni zapisz je w katalogu wyniki.\n",
  "/home/uczen/notatki/log.txt": "08:00 INFO start\n08:05 ERROR brak pliku\n08:07 INFO ponawiam\n08:09 ERROR brak sieci\n08:30 INFO koniec\n08:31 ERROR dysk pełny\n",
  "/home/uczen/notatki/.tajne": "Pliki z kropką na początku widać dopiero po ls -a.\n",
  "/home/uczen/muzyka": null,
};

const MISJE = {
  terminal: [
    ["Sprawdź, w jakim katalogu jesteś", (p, w) => w.startsWith("pwd")],
    ["Wypisz zawartość katalogu", (p, w) => w.startsWith("ls")],
    ["Wejdź do katalogu notatki", (p) => p.katalog === "/home/uczen/notatki"],
    ["Przeczytaj plik zadanie.txt", (p, w) => /^cat .*zadanie\.txt/.test(w)],
    ["Pokaż tylko te linie pliku log.txt, w których jest ERROR", (p, w, wynik) => w.startsWith("grep") && wynik.split("\n").length === 3 && !wynik.includes("INFO")],
    ["Policz je, łącząc dwa polecenia znakiem |", (p, w, wynik) => w.includes("|") && wynik.trim() === "3"],
    ["Utwórz katalog wyniki", (p) => p.pliki.get("/home/uczen/notatki/wyniki") === null && p.pliki.has("/home/uczen/notatki/wyniki")],
    ["Zapisz linie z błędami do pliku wyniki/bledy.txt", (p) => (p.pliki.get("/home/uczen/notatki/wyniki/bledy.txt") ?? "").split("ERROR").length === 4],
  ],
  git: [
    ["Zacznij repozytorium: git init", (p) => p.repo],
    ['Utwórz plik: echo "Kupić mleko" > lista.txt', (p) => [...p.pliki.keys()].some((k) => k.endsWith("/lista.txt"))],
    ["Zobacz stan repozytorium: git status", (p, w) => w === "git status"],
    ["Dodaj plik do poczekalni: git add lista.txt", (p) => p.repo && Object.keys(p.repo.indeks).length > 0],
    ['Zapisz migawkę: git commit -m "Pierwsza lista"', (p) => p.repo?.kolejnosc.length >= 1],
    ["Utwórz gałąź i przejdź na nią: git switch -c zakupy", (p) => p.repo && p.repo.galaz !== "main"],
    ['Dopisz coś (echo "Kupić chleb" >> lista.txt) i zrób drugi commit', (p) => p.repo && p.repo.galaz !== "main" && p.repo.kolejnosc.length >= 2],
    ["Wróć na main i sprawdź: cat lista.txt (chleba nie ma!)", (p, w) => p.repo?.galaz === "main" && w.startsWith("cat")],
    ["Scal gałąź: git merge zakupy", (p, w) => w.startsWith("git merge") && p.repo?.galaz === "main"],
    ["Obejrzyj historię: git log --oneline", (p, w) => w.startsWith("git log")],
  ],
};

export function terminal(tryb) {
  const git = tryb === "git";
  let powloka;
  let misja;
  const historia = [];
  let wHistorii = 0;
  const ekran = el("div", { klasa: "ekran", role: "log", tabindex: "0", "aria-label": "Ekran terminala" });
  const znakZachety = el("label", { klasa: "cmd" });
  const pole = el("input", { autocomplete: "off", autocapitalize: "off", autocorrect: "off", spellcheck: "false", "aria-label": "Polecenie", placeholder: git ? "git init" : "pwd", naKeydown: strzalki });
  const lista = el("ol", { klasa: "misje" });
  const graf = el("div");

  function zacznij() {
    powloka = new Powloka(git ? { "/home/uczen/projekt": null } : DYSK, git ? "/home/uczen/projekt" : "/home/uczen");
    misja = 0;
    ekran.replaceChildren(el("div", {}, "Wpisz polecenie i naciśnij Enter. Lista poleceń: help"));
    odswiez();
  }

  function odswiez() {
    znakZachety.textContent = `${powloka.katalog.replace(powloka.dom, "~").replace("/home/uczen", "~")} $`;
    lista.replaceChildren(...MISJE[tryb].map(([opis], i) => el("li", { klasa: i < misja ? "ok" : i === misja ? "teraz" : "" }, opis)),
      misja === MISJE[tryb].length ? el("li", { klasa: "ok" }, "Wszystko zrobione! Teraz eksperymentuj, tu nic się nie zepsuje.") : "");
    if (git) graf.replaceChildren(grafCommitow(powloka.repo));
  }

  function wykonaj(zdarzenie) {
    zdarzenie.preventDefault();
    const linia = pole.value.trim();
    if (!linia) return;
    pole.value = "";
    historia.push(linia);
    wHistorii = historia.length;
    if (linia === "clear") {
      ekran.replaceChildren();
      return;
    }
    const { wyjscie, blad } = powloka.wykonaj(linia);
    ekran.append(el("div", { klasa: "cmd" }, `${znakZachety.textContent} ${linia}`), wyjscie ? el("div", { klasa: blad ? "zle" : "" }, wyjscie) : "");
    // Jedno polecenie może spełnić kilka kolejnych zadań naraz.
    while (!blad && misja < MISJE[tryb].length && MISJE[tryb][misja][1](powloka, linia, wyjscie)) misja += 1;
    odswiez();
    ekran.scrollTop = ekran.scrollHeight;
  }

  function strzalki(zdarzenie) {
    if (zdarzenie.key !== "ArrowUp" && zdarzenie.key !== "ArrowDown") return;
    zdarzenie.preventDefault();
    wHistorii = Math.max(0, Math.min(historia.length, wHistorii + (zdarzenie.key === "ArrowUp" ? -1 : 1)));
    pole.value = historia[wHistorii] ?? "";
  }

  zacznij();
  return ramka(git ? "Git na niby" : "Terminal na niby",
    el("div", { klasa: "terminal" }, ekran, el("form", { naSubmit: wykonaj }, znakZachety, pole)),
    graf, lista, el("div", { klasa: "rzad" }, el("button", { klasa: "maly", naClick: zacznij }, "Od początku")));
}

function grafCommitow(repo) {
  if (!repo?.kolejnosc.length) return el("p", { klasa: "podpis" }, "Tu narysuje się graf, gdy pojawi się pierwszy commit.");
  const tory = [...new Set(repo.kolejnosc.map((id) => repo.commity[id].galaz))];
  const kolory = ["--c-python", "--c-agenci", "--c-dane", "--c-ai", "--c-warsztat"];
  const x = (id) => 50 + repo.kolejnosc.indexOf(id) * 92;
  const y = (id) => 62 + tory.indexOf(repo.commity[id].galaz) * 62;
  const kolor = (id) => `var(${kolory[tory.indexOf(repo.commity[id].galaz) % 5]})`;
  const szerokosc = Math.max(560, 110 + repo.kolejnosc.length * 92);
  const etykiety = new Map();
  for (const [nazwa, id] of Object.entries(repo.galezie)) etykiety.set(id, [...(etykiety.get(id) ?? []), nazwa === repo.galaz ? `▸${nazwa}` : nazwa]);
  return el("div", { style: "overflow-x:auto" }, svg("svg", { viewBox: `0 0 ${szerokosc} ${tory.length * 62 + 44}`, style: `min-width:${Math.min(szerokosc, 900)}px`, role: "img", "aria-label": `Graf: ${repo.kolejnosc.length} commitów` },
    repo.kolejnosc.flatMap((id) => repo.commity[id].rodzice.map((r) => svg("path", { d: `M${x(r)} ${y(r)}C${x(r) + 46} ${y(r)} ${x(id) - 46} ${y(id)} ${x(id)} ${y(id)}`, fill: "none", "stroke-width": 4, style: `stroke:${kolor(y(r) > y(id) ? r : id)}` }))),
    repo.kolejnosc.map((id) => svg("g", {}, svg("title", {}, repo.commity[id].opis), svg("circle", { cx: x(id), cy: y(id), r: 13, style: `fill:${kolor(id)}` }),
      svg("text", { x: x(id), y: y(id) + 32, "text-anchor": "middle", style: "font:500 12px var(--czcionka-kod)" }, id),
      svg("text", { x: x(id), y: y(id) - 22, "text-anchor": "middle", style: "font-weight:700" }, (etykiety.get(id) ?? []).join(", "))))));
}
