// Drobne narzędzia wspólne dla całej aplikacji.
/* global marked */

export function el(tag, atrybuty = {}, ...dzieci) {
  return wypelnij(document.createElement(tag), atrybuty, dzieci);
}

export function svg(tag, atrybuty = {}, ...dzieci) {
  return wypelnij(document.createElementNS("http://www.w3.org/2000/svg", tag), atrybuty, dzieci);
}

function wypelnij(wezel, atrybuty, dzieci) {
  for (const [nazwa, wartosc] of Object.entries(atrybuty)) {
    if (nazwa === "klasa") wezel.setAttribute("class", wartosc);
    else if (typeof wartosc === "function") wezel.addEventListener(nazwa.slice(2).toLowerCase(), wartosc);
    else if (wartosc !== false && wartosc != null) wezel.setAttribute(nazwa, wartosc === true ? "" : wartosc);
  }
  for (const dziecko of dzieci.flat(3)) {
    if (dziecko != null && dziecko !== false) wezel.append(dziecko instanceof Node ? dziecko : String(dziecko));
  }
  return wezel;
}

/** Markdown z plików kursu (zaufana treść) → element. */
export function md(tekst, tag = "div", klasa = "tresc") {
  const wezel = el(tag, { klasa });
  wezel.innerHTML = marked.parse(tekst);
  return wezel;
}

export function mdLinia(tekst) {
  const wezel = el("span");
  wezel.innerHTML = marked.parseInline(tekst);
  return wezel;
}

export function potasuj(lista) {
  const kopia = [...lista];
  for (let i = kopia.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [kopia[i], kopia[j]] = [kopia[j], kopia[i]];
  }
  return kopia;
}

export function krotkiTytul(lekcja) {
  return lekcja.tytul.replace(/^Lekcja \d+ — /, "");
}

/** Bez podtytułu po dwukropku i dopisku w nawiasie — na mapę i do paska. */
export function hasloLekcji(lekcja) {
  return krotkiTytul(lekcja).replace(/(: | \().*$/, "");
}

export const dodatkowa = (kurs, lekcja) => kurs.dodatkowe.includes(lekcja.kod);

/** Polska liczba mnoga: odmien(5, "test", "testy", "testów") → "5 testów". */
export function odmien(n, jeden, kilka, wiele) {
  const reszta = n % 100;
  const forma = n === 1 ? jeden : n % 10 >= 2 && n % 10 <= 4 && (reszta < 12 || reszta > 14) ? kilka : wiele;
  return `${n} ${forma}`;
}

export function liczba(x, miejsca = 2) {
  return x.toLocaleString("pl-PL", { minimumFractionDigits: miejsca, maximumFractionDigits: miejsca });
}

export const mniejRuchu = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

let zegar = null;
export function komunikat(tekst, akcja) {
  const pole = document.getElementById("komunikat");
  pole.replaceChildren(tekst, akcja ? el("button", { klasa: "maly", naClick: akcja.funkcja }, akcja.etykieta) : "");
  pole.hidden = false;
  clearTimeout(zegar);
  if (!akcja) zegar = setTimeout(() => { pole.hidden = true; }, 3500);
}

/** Pytanie tak/nie w oknie na stronie. Escape i „Nie” dają false. */
export function zapytaj(tytul, tresc, tak, nie = "Jeszcze nie") {
  return new Promise((rozwiaz) => {
    const okno = el("dialog", { "aria-labelledby": "okno-tytul" },
      el("h2", { id: "okno-tytul" }, tytul), el("p", {}, tresc),
      el("form", { method: "dialog", klasa: "rzad" }, el("button", { value: "" }, nie), el("button", { value: "tak", klasa: "glowny" }, tak)));
    okno.addEventListener("close", () => { okno.remove(); rozwiaz(okno.returnValue === "tak"); });
    document.body.append(okno);
    okno.showModal();
  });
}

/** Zamiast papierków: kwadraty, trójkąty i koła. */
export function konfetti(ile = 46) {
  if (mniejRuchu()) return;
  const kolory = ["--c-python", "--c-dane", "--c-warsztat", "--c-ai", "--c-agenci"];
  const ksztalty = [["rect", { width: 14, height: 14, x: 3, y: 3 }], ["path", { d: "M10 2 18 17H2Z" }], ["circle", { cx: 10, cy: 10, r: 7 }]];
  const pole = el("div", { klasa: "konfetti", "aria-hidden": "true" }, Array.from({ length: ile }, (_, i) => {
    const [tag, atrybuty] = ksztalty[i % 3];
    const styl = `left:${Math.random() * 100}%;--dx:${Math.round(Math.random() * 160 - 80)}px;--obrot:${Math.round(Math.random() * 900)}deg;--t:${(1.8 + Math.random() * 1.6).toFixed(2)}s`;
    return svg("svg", { width: 20, height: 20, style: styl }, svg(tag, { ...atrybuty, style: `fill:var(${kolory[i % 5]})` }));
  }));
  document.body.append(pole);
  setTimeout(() => pole.remove(), 3800);
}

export function pobierzPlik(nazwa, tresc, typ = "text/plain") {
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
