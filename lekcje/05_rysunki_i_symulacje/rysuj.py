"""Rysowanie w kilku liniach kodu: żółw i wykresy jako obrazek SVG.

W aplikacji w przeglądarce rysunek pojawia się pod kodem sam. Na komputerze
wywołaj pokaz(), a obrazek zapisze się w pliku rysunek.svg i otworzy.

    from rysuj import Zolw, wykres, punkty, slupki, film, pokaz

    zolw = Zolw()
    for _ in range(4):
        zolw.naprzod(100)
        zolw.lewo(90)
"""

import math
import sys
import webbrowser
from pathlib import Path

KOLORY = ("#2456d6", "#d62839", "#0a8f5b", "#e07a00", "#7a3ff2", "#0097a7")
SZEROKOSC, WYSOKOSC, MARGINES = 640, 420, 44
# Zabezpieczenie: fraktal o zbyt dużej głębokości zatkałby przeglądarkę.
MAKS_ODCINKOW = 60_000
MAKS_POL_FILMU = 200_000

_zolwie: list["Zolw"] = []
_serie: list[dict] = []
_film: dict = {}


class Zolw:
    """Żółw z pisakiem. Zaczyna w punkcie (0, 0), patrzy w prawo (kąt 0°)."""

    def __init__(self, kolor: str = KOLORY[0], grubosc: float = 2) -> None:
        self.x, self.y, self.kat = 0.0, 0.0, 0.0
        self.pisze = True
        self._kolor, self._grubosc = kolor, grubosc
        self.odcinki: list[tuple[float, float, float, float, str, float]] = []
        _zolwie.append(self)

    def naprzod(self, odleglosc: float) -> None:
        kat = math.radians(self.kat)
        self.idz_do(self.x + odleglosc * math.cos(kat), self.y + odleglosc * math.sin(kat))

    def wstecz(self, odleglosc: float) -> None:
        self.naprzod(-odleglosc)

    def lewo(self, stopnie: float) -> None:
        self.kat = (self.kat + stopnie) % 360

    def prawo(self, stopnie: float) -> None:
        self.lewo(-stopnie)

    def idz_do(self, x: float, y: float) -> None:
        if self.pisze:
            if len(self.odcinki) >= MAKS_ODCINKOW:
                raise ValueError(f"za dużo odcinków (limit {MAKS_ODCINKOW}) — zmniejsz głębokość albo liczbę powtórzeń")
            self.odcinki.append((self.x, self.y, x, y, self._kolor, self._grubosc))
        self.x, self.y = x, y

    def podnies(self) -> None:
        self.pisze = False

    def opusc(self) -> None:
        self.pisze = True

    def kolor(self, nazwa: str) -> None:
        """Nazwa CSS ("red", "gold") albo kod "#ff8800"."""
        self._kolor = nazwa

    def grubosc(self, piksele: float) -> None:
        self._grubosc = float(piksele)


def wykres(xs: list[float], ys: list[float], kolor: str | None = None, etykieta: str = "") -> None:
    """Linia łącząca kolejne punkty (xs[i], ys[i])."""
    _dodaj_serie("linia", xs, ys, kolor, etykieta)


def punkty(xs: list[float], ys: list[float], kolor: str | None = None, etykieta: str = "", rozmiar: float = 3) -> None:
    """Chmura punktów."""
    _dodaj_serie("punkty", xs, ys, kolor, etykieta, rozmiar)


def slupki(etykiety: list, wartosci: list[float], kolor: str | None = None) -> None:
    """Wykres słupkowy, np. histogram."""
    _dodaj_serie("slupki", list(range(len(wartosci))), wartosci, kolor, "")
    _serie[-1]["podpisy"] = [str(etykieta) for etykieta in etykiety]


def film(plansze: list[list[list[int]]], sekundy: float = 0.2, kolor: str = KOLORY[0]) -> None:
    """Film z kolejnych plansz. Plansza to lista wierszy; pole różne od 0 jest zamalowane."""
    if not plansze or not plansze[0] or not plansze[0][0]:
        raise ValueError("film potrzebuje co najmniej jednej niepustej planszy")
    wiersze, kolumny = len(plansze[0]), len(plansze[0][0])
    if any(len(plansza) != wiersze or any(len(wiersz) != kolumny for wiersz in plansza) for plansza in plansze):
        raise ValueError("wszystkie plansze filmu muszą mieć ten sam rozmiar")
    if len(plansze) * wiersze * kolumny > MAKS_POL_FILMU:
        raise ValueError(f"film jest za długi (limit: {MAKS_POL_FILMU} pól we wszystkich klatkach) — weź mniej klatek albo mniejszą planszę")
    _film.update(plansze=plansze, sekundy=sekundy, kolor=kolor)


def wyczysc() -> None:
    _zolwie.clear()
    _serie.clear()
    _film.clear()


def cos_narysowano() -> bool:
    return bool(_film) or bool(_serie) or any(zolw.odcinki for zolw in _zolwie)


def svg() -> str:
    """Aktualny rysunek jako tekst SVG."""
    tresc = _svg_filmu(**_film) if _film else _svg_wykresu() if _serie else _svg_zolwi()
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {SZEROKOSC} {WYSOKOSC}" '
        f'font-family="sans-serif" font-size="13" role="img" aria-label="rysunek">{tresc}</svg>'
    )


def pokaz() -> None:
    """Na komputerze zapisuje rysunek.svg i otwiera go. W przeglądarce niepotrzebne — rysunek pokaże się sam."""
    if sys.platform == "emscripten":
        return
    plik = Path("rysunek.svg").resolve()
    plik.write_text(svg(), encoding="utf-8")
    print(f"Zapisano {plik}")
    webbrowser.open(plik.as_uri())


def _dodaj_serie(rodzaj: str, xs: list, ys: list, kolor: str | None, etykieta: str, rozmiar: float = 3) -> None:
    xs, ys = [float(x) for x in xs], [float(y) for y in ys]
    if len(xs) != len(ys):
        raise ValueError(f"xs i ys muszą mieć tyle samo elementów, a mają {len(xs)} i {len(ys)}")
    if not xs:
        raise ValueError("nie ma czego rysować — lista jest pusta")
    if not all(math.isfinite(liczba) for liczba in xs + ys):
        raise ValueError("wśród liczb jest nieskończoność albo NaN — tego nie da się narysować")
    _serie.append({"rodzaj": rodzaj, "xs": xs, "ys": ys, "etykieta": etykieta, "rozmiar": rozmiar,
                   "kolor": kolor or KOLORY[len(_serie) % len(KOLORY)]})


def _svg_filmu(plansze: list[list[list[int]]], sekundy: float, kolor: str) -> str:
    wiersze, kolumny = len(plansze[0]), len(plansze[0][0])
    bok = min((SZEROKOSC - 20) / kolumny, (WYSOKOSC - 20) / wiersze)
    x0, y0 = (SZEROKOSC - bok * kolumny) / 2, (WYSOKOSC - bok * wiersze) / 2
    tlo = (
        f'<rect x="{x0:.1f}" y="{y0:.1f}" width="{bok * kolumny:.1f}" height="{bok * wiersze:.1f}" fill="#eef1f8" stroke="#c9d1e4"/>'
    )
    czas = f'dur="{len(plansze) * sekundy:.2f}s" repeatCount="indefinite" calcMode="discrete"'
    pola = []
    for w in range(wiersze):
        for k in range(kolumny):
            zycie = [1 if plansza[w][k] else 0 for plansza in plansze]
            if not any(zycie):
                continue
            zmiany = "" if len(set(zycie)) == 1 else f'<animate attributeName="opacity" values="{";".join(map(str, zycie))}" {czas}/>'
            pola.append(
                f'<rect x="{x0 + k * bok + bok * 0.06:.1f}" y="{y0 + w * bok + bok * 0.06:.1f}" width="{bok * 0.88:.1f}" '
                f'height="{bok * 0.88:.1f}" rx="{bok * 0.15:.1f}" opacity="{zycie[0]}">{zmiany}</rect>'
            )
    return f'{tlo}<g fill="{_tekst(kolor)}">{"".join(pola)}</g>'


def _svg_zolwi() -> str:
    odcinki = [odcinek for zolw in _zolwie for odcinek in zolw.odcinki]
    if not odcinki:
        return ""
    xs = [x for o in odcinki for x in (o[0], o[2])]
    ys = [y for o in odcinki for y in (o[1], o[3])]
    pole_x, pole_y = SZEROKOSC - 2 * MARGINES, WYSOKOSC - 2 * MARGINES
    # Ta sama skala w obu osiach — kwadrat ma wyglądać jak kwadrat.
    skala = min(pole_x / max(max(xs) - min(xs), 1e-9), pole_y / max(max(ys) - min(ys), 1e-9), 40)
    srodek_x, srodek_y = (max(xs) + min(xs)) / 2, (max(ys) + min(ys)) / 2

    def na_ekran(x: float, y: float) -> str:
        return f"{SZEROKOSC / 2 + (x - srodek_x) * skala:.1f} {WYSOKOSC / 2 - (y - srodek_y) * skala:.1f}"

    # Kolejne odcinki tego samego pisaka łączymy w jedną ścieżkę: mniejszy plik i gładkie narożniki.
    sciezki: list[list] = []
    poprzedni = None
    for x1, y1, x2, y2, kolor, grubosc in odcinki:
        if not sciezki or sciezki[-1][1:] != [kolor, grubosc] or poprzedni != (x1, y1):
            sciezki.append([f"M{na_ekran(x1, y1)}", kolor, grubosc])
        sciezki[-1][0] += f"L{na_ekran(x2, y2)}"
        poprzedni = (x2, y2)
    return "".join(
        f'<path d="{d}" fill="none" stroke="{_tekst(kolor)}" stroke-width="{grubosc}" '
        'stroke-linecap="round" stroke-linejoin="round"/>'
        for d, kolor, grubosc in sciezki
    )


def _svg_wykresu() -> str:
    xs = [x for seria in _serie for x in seria["xs"]]
    ys = [y for seria in _serie for y in seria["ys"]]
    sa_slupki = any(seria["rodzaj"] == "slupki" for seria in _serie)
    x_od, x_do = (min(xs) - 0.6, max(xs) + 0.6) if sa_slupki else _zakres(min(xs), max(xs))
    y_od, y_do = _zakres(min(ys + [0.0] if sa_slupki else ys), max(ys + [0.0] if sa_slupki else ys))
    lewy, dolny = MARGINES + 10, WYSOKOSC - MARGINES

    def ex(x: float) -> float:
        return lewy + (x - x_od) / (x_do - x_od) * (SZEROKOSC - lewy - 16)

    def ey(y: float) -> float:
        return dolny - (y - y_od) / (y_do - y_od) * (dolny - 24)

    czesci = []
    for y in _podzialka(y_od, y_do):
        czesci.append(f'<path d="M{lewy} {ey(y):.1f}H{SZEROKOSC - 16}" stroke="#8a94a6" stroke-opacity=".3"/>'
                      f'<text x="{lewy - 8}" y="{ey(y) + 4:.1f}" text-anchor="end" fill="currentColor">{y:g}</text>')
    podpisy = next((seria["podpisy"] for seria in _serie if "podpisy" in seria), None)
    if podpisy:
        co_ile = max(1, math.ceil(len(podpisy) / 16))
        znaczniki = [(i, podpis) for i, podpis in enumerate(podpisy) if i % co_ile == 0]
    else:
        znaczniki = [(x, f"{x:g}") for x in _podzialka(x_od, x_do)]
        czesci += [f'<path d="M{ex(x):.1f} 24V{dolny}" stroke="#8a94a6" stroke-opacity=".3"/>' for x, _ in znaczniki]
    czesci += [f'<text x="{ex(x):.1f}" y="{dolny + 20}" text-anchor="middle" fill="currentColor">{_tekst(podpis)}</text>'
               for x, podpis in znaczniki]
    if y_od <= 0 <= y_do:
        czesci.append(f'<path d="M{lewy} {ey(0):.1f}H{SZEROKOSC - 16}" stroke="currentColor"/>')
    if x_od <= 0 <= x_do and not sa_slupki:
        czesci.append(f'<path d="M{ex(0):.1f} 24V{dolny}" stroke="currentColor"/>')
    for numer, seria in enumerate(_serie):
        kolor = _tekst(seria["kolor"])
        pary = [(ex(x), ey(y)) for x, y in zip(seria["xs"], seria["ys"], strict=True)]
        if seria["rodzaj"] == "linia":
            d = "L".join(f"{x:.1f} {y:.1f}" for x, y in pary)
            czesci.append(f'<path d="M{d}" fill="none" stroke="{kolor}" stroke-width="2.5" stroke-linejoin="round"/>')
        elif seria["rodzaj"] == "punkty":
            czesci += [f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{seria["rozmiar"]}" fill="{kolor}"/>' for x, y in pary]
        else:
            szer = max(1.0, (ex(1) - ex(0)) * 0.78)
            czesci += [f'<rect x="{x - szer / 2:.1f}" y="{min(y, ey(0)):.1f}" width="{szer:.1f}" '
                       f'height="{abs(ey(0) - y):.1f}" fill="{kolor}"/>' for x, y in pary]
        if seria["etykieta"]:
            czesci.append(f'<text x="{SZEROKOSC - 20}" y="{18 + 17 * numer}" text-anchor="end" fill="{kolor}" '
                          f'font-weight="700">{_tekst(seria["etykieta"])}</text>')
    return "".join(czesci)


def _zakres(od: float, do: float) -> tuple[float, float]:
    zapas = (do - od) * 0.05 or max(abs(od) * 0.1, 1.0)
    return od - zapas, do + zapas


def _podzialka(od: float, do: float) -> list[float]:
    """Okrągłe liczby na osi: krok 1, 2 albo 5 razy potęga dziesiątki."""
    surowy = (do - od) / 6
    potega = 10 ** math.floor(math.log10(surowy))
    krok = next(m * potega for m in (1, 2, 5, 10) if m * potega >= surowy)
    pierwszy = math.ceil(od / krok)
    return [round(i * krok, 10) for i in range(pierwszy, math.floor(do / krok) + 1)]


def _tekst(tekst: str) -> str:
    return tekst.replace("&", "&amp;").replace("<", "&lt;").replace('"', "&quot;")
