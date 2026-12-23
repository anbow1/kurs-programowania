// Piaskownica: dowolny program z rysunkami, bez testów i bez ocen.
import { utworzEdytor } from "../../vendor/edytor.js";
import { pasekZnakow, podgladKrokow, pracuj } from "../notatnik.js";
import { el, pobierzPlik, zapytaj } from "../pomoc.js";
import * as python from "../python.js";
import * as stan from "../stan.js";
import { pokazWyjscie } from "../wyjscie.js";

const WZORY = {
  "Płatek śniegu": `from rysuj import Zolw

def koch(zolw, dlugosc, poziom):
    """Krzywa Kocha: każdy odcinek zamienia się w cztery krótsze."""
    if poziom == 0:
        zolw.naprzod(dlugosc)
        return
    for kat in [60, -120, 60, 0]:
        koch(zolw, dlugosc / 3, poziom - 1)
        zolw.lewo(kat)

zolw = Zolw()
for _ in range(3):
    koch(zolw, 300, 4)
    zolw.prawo(120)
`,
  "Drzewo": `from rysuj import Zolw

def drzewo(zolw, dlugosc, poziom):
    zolw.grubosc(poziom)
    zolw.kolor("#0a7a50" if poziom < 4 else "#8a5a2b")
    zolw.naprzod(dlugosc)
    if poziom > 1:
        zolw.lewo(25)
        drzewo(zolw, dlugosc * 0.75, poziom - 1)
        zolw.prawo(50)
        drzewo(zolw, dlugosc * 0.75, poziom - 1)
        zolw.lewo(25)
    zolw.podnies()
    zolw.wstecz(dlugosc)
    zolw.opusc()

zolw = Zolw()
zolw.lewo(90)
drzewo(zolw, 90, 9)
`,
  "Fraktal z losowania": `import random
from rysuj import punkty

# Gra w chaos: idź w połowę drogi do losowego wierzchołka. I tak 5000 razy.
wierzcholki = [(0, 0), (1, 0), (0.5, 0.87)]
x, y = 0.3, 0.3
xs, ys = [], []
for _ in range(5000):
    wx, wy = random.choice(wierzcholki)
    x, y = (x + wx) / 2, (y + wy) / 2
    xs.append(x)
    ys.append(y)

punkty(xs, ys)
`,
  "Gra w życie": `# Każda komórka żyje, jeśli ma 3 sąsiadów, albo 2 i już żyła.
def krok(zywe):
    sasiedzi = {}
    for x, y in zywe:
        for dx in [-1, 0, 1]:
            for dy in [-1, 0, 1]:
                if dx or dy:
                    pole = (x + dx, y + dy)
                    sasiedzi[pole] = sasiedzi.get(pole, 0) + 1
    return {pole for pole, ile in sasiedzi.items() if ile == 3 or (ile == 2 and pole in zywe)}

def pokaz(zywe, rozmiar=8):
    for y in range(rozmiar):
        print(" ".join("■" if (x, y) in zywe else "·" for x in range(rozmiar)))
    print()

szybowiec = {(1, 0), (2, 1), (0, 2), (1, 2), (2, 2)}
for _ in range(5):
    pokaz(szybowiec)
    szybowiec = krok(szybowiec)
`,
  "Wykres funkcji": `import math
from rysuj import wykres

# Sinus można przybliżyć wielomianem. Dodaj wyraz x**7 / 5040 i zobacz, co się zmieni.
xs = [i / 20 for i in range(-70, 71)]
wykres(xs, [math.sin(x) for x in xs], etykieta="sin x")
wykres(xs, [x - x**3 / 6 + x**5 / 120 for x in xs], etykieta="wielomian")
`,
};

export function ekranPiaskownicy() {
  const domyslny = WZORY["Płatek śniegu"];
  const wyjscie = el("div", { klasa: "wyjscie", "aria-live": "polite" }, el("p", { klasa: "info" }, "Tu pojawi się wynik i rysunek."));
  const slad = el("div");
  const miejsce = el("div", { klasa: "miejsce" });
  const edytor = utworzEdytor({ rodzic: miejsce, kod: stan.piaskownica() ?? domyslny, etykieta: "Twój program", naUruchom: uruchom, naZmiane: (kod) => { stan.zapiszPiaskownice(kod); slad.replaceChildren(); } });
  const przyciski = [el("button", { klasa: "glowny", naClick: uruchom }, "Uruchom"), el("button", { naClick: krokPoKroku }, "Krok po kroku")];

  function uruchom() {
    return pracuj(przyciski, wyjscie, async () => {
      slad.replaceChildren();
      edytor.zaznacz(0);
      pokazWyjscie(wyjscie, await python.uruchom("", [], edytor.kod()), { edytor });
    });
  }
  function krokPoKroku() {
    return pracuj(przyciski, wyjscie, async () => {
      const wynik = await python.przesledz("", [], edytor.kod());
      wyjscie.replaceChildren(el("p", { klasa: "info" }, "Przesuwaj kroki pod kodem."));
      slad.replaceChildren(podgladKrokow(wynik, edytor));
    });
  }
  async function wczytaj(kod) {
    const znany = [...Object.values(WZORY), ""].includes(edytor.kod());
    if (znany || await zapytaj("Zastąpić Twój program?", "Obecny kod zniknie. Możesz go najpierw pobrać.", "Zastąp", "Zostaw")) {
      edytor.ustaw(kod);
      uruchom();
    }
  }
  python.przygotuj().catch((blad) => console.warn(blad));
  return {
    wezel: el("div", { style: "--kolor:var(--akcent)" },
      el("div", { klasa: "tresc" }, el("h1", { style: "margin-top:24px" }, "Piaskownica"), el("p", {}, "Tu nie ma testów ani punktów. Zmieniaj liczby, psuj i naprawiaj. Program zapisuje się sam.")),
      el("div", { klasa: "wzory" }, Object.entries(WZORY).map(([nazwa, kod]) => el("button", { klasa: "maly", naClick: () => wczytaj(kod) }, nazwa))),
      el("div", { klasa: "piaskownica" },
        el("div", { klasa: "edytor-ramka" }, miejsce, pasekZnakow(() => edytor), el("div", { klasa: "belka" }, przyciski, el("button", { klasa: "maly cichy", naClick: () => pobierzPlik("program.py", edytor.kod()) }, "Pobierz")), slad),
        wyjscie)),
    usun: () => edytor.usun(),
  };
}
