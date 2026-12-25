// Postęp ucznia w localStorage. Klucze to nazwy lekcji („json”), a nie numery,
// więc zmiana kolejności lekcji niczego nie psuje.
import { komunikat } from "./pomoc.js";

const KLUCZ = "kurs-programowania-v2";
const KLUCZ_V1 = "kurs-programowania-v1";
// Pierwsza wersja aplikacji miała 16 lekcji zapisanych pod numerami.
const NUMERY_V1 = {
  "01": "klasy_i_wyjatki", "02": "venv_i_pip", "03": "cli", "04": "git", "05": "json", "06": "sql", "07": "pandas", "08": "api_http",
  "09": "tool_calling", 10: "petle_i_grafy", 11: "embeddingi", 12: "rag", 13: "mcp", 14: "docker", 15: "narzedzia_jakosci", 16: "ewaluacja_ai",
};
const POZIOMY = [[0, "Punkt"], [150, "Odcinek"], [400, "Prosta"], [900, "Płaszczyzna"], [1600, "Przestrzeń"], [2500, "Hiperprzestrzeń"], [3500, "Nieskończoność"]];
export const PUNKTY_ZA_PYTANIE = 5;
export const punktyZaCwiczenie = (krok) => 10 * krok.trudnosc;

// Wersja 3: w lekcji o klasach zostały dwa dawne ćwiczenia, pod nowymi numerami, a reszta jest nowa.
const KLASY_V2 = { 5: 1, 7: 3 };

const pusty = () => ({ wersja: 3, lekcje: {}, piaskownica: null });
let stan = wczytaj();

function wczytaj() {
  try {
    const nowy = JSON.parse(localStorage.getItem(KLUCZ));
    if (nowy?.lekcje) return doNajnowszej(nowy);
    const stary = JSON.parse(localStorage.getItem(KLUCZ_V1));
    if (stary?.lekcje) return doNajnowszej(stary);
  } catch (blad) {
    console.warn("Nie udało się wczytać postępu:", blad);
  }
  return pusty();
}

function doNajnowszej(zapis) {
  if (zapis.wersja === 3) return { ...pusty(), ...zapis };
  return przeksztalcV2(zapis.wersja === 2 ? { ...pusty(), ...zapis } : przeksztalcV1(zapis));
}

function przeksztalcV2(zapis) {
  const klasy = zapis.lekcje.klasy_i_wyjatki;
  if (klasy) {
    const stareZrobione = klasy.calaV1 ? Object.keys(KLASY_V2).map(Number) : klasy.zrobione;
    delete klasy.calaV1;
    klasy.zrobione = stareZrobione.filter((numer) => numer in KLASY_V2).map((numer) => KLASY_V2[numer]);
    klasy.kod = Object.fromEntries(Object.entries(klasy.kod).filter(([numer]) => numer in KLASY_V2).map(([numer, kod]) => [KLASY_V2[numer], kod]));
  }
  return { ...zapis, wersja: 3 };
}

/** Stary zapis: cały plik ćwiczeń w jednym polu i zaliczenie całej lekcji. */
function przeksztalcV1(stary) {
  const wynik = pusty();
  for (const [numer, slug] of Object.entries(NUMERY_V1)) {
    const lekcja = { kod: {}, zrobione: [], pytania: [], quiz: null };
    const czesci = (stary.kod?.[numer] || "").split("# Koniec ćwiczeń\n")[0].split(/^# Ćwiczenie (\d+)\n/m);
    for (let i = 1; i < czesci.length; i += 2) lekcja.kod[czesci[i]] = czesci[i + 1].replace(/\n+$/, "");
    if (stary.lekcje[numer]?.zaliczona) lekcja.calaV1 = true;
    if (stary.quizy?.[numer]) lekcja.quiz = stary.quizy[numer].najlepszy;
    if (Object.keys(lekcja.kod).length || lekcja.calaV1 || lekcja.quiz != null) wynik.lekcje[slug] = lekcja;
  }
  return wynik;
}

export function zapisz() {
  try {
    localStorage.setItem(KLUCZ, JSON.stringify(stan));
  } catch (blad) {
    komunikat("Nie udało się zapisać postępu w tej przeglądarce.");
    console.warn(blad);
  }
}

export function dane(lekcja) {
  const wpis = (stan.lekcje[lekcja.slug] ??= { kod: {}, zrobione: [], pytania: [], quiz: null });
  if (wpis.calaV1) {
    wpis.zrobione = lekcja.cwiczenia.kroki.map((krok) => krok.numer);
    delete wpis.calaV1;
  }
  return wpis;
}

export const kodKroku = (lekcja, krok) => dane(lekcja).kod[krok.numer] ?? krok.kod;

export function zapiszKod(lekcja, krok, kod) {
  if (kod === krok.kod) delete dane(lekcja).kod[krok.numer];
  else dane(lekcja).kod[krok.numer] = kod;
  zapisz();
}

export const zrobione = (lekcja, krok) => dane(lekcja).zrobione.includes(krok.numer);
export const ileZrobionych = (lekcja) => dane(lekcja).zrobione.length;
export const zaliczona = (lekcja) => ileZrobionych(lekcja) >= lekcja.cwiczenia.kroki.length;

export function oznaczZrobione(lekcja, krok) {
  if (zrobione(lekcja, krok)) return false;
  dane(lekcja).zrobione.push(krok.numer);
  zapisz();
  return true;
}

export function odpowiedzianePytanie(lekcja, numer) {
  if (dane(lekcja).pytania.includes(numer)) return false;
  dane(lekcja).pytania.push(numer);
  zapisz();
  return true;
}

export function zapiszQuiz(lekcja, wynik) {
  dane(lekcja).quiz = Math.max(dane(lekcja).quiz ?? 0, wynik);
  zapisz();
}

/** Punkty wynikają z zapisanego postępu, więc nie da się ich naliczyć dwa razy. */
export function punkty(kurs) {
  let suma = 0;
  for (const lekcja of kurs.lekcje) {
    const wpis = dane(lekcja);
    for (const krok of lekcja.cwiczenia.kroki) if (wpis.zrobione.includes(krok.numer)) suma += punktyZaCwiczenie(krok);
    suma += PUNKTY_ZA_PYTANIE * (wpis.pytania.length + (wpis.quiz ?? 0));
  }
  return suma;
}

export function poziom(ile) {
  const indeks = POZIOMY.findLastIndex(([prog]) => ile >= prog);
  return { numer: indeks, nazwa: POZIOMY[indeks][1], nastepny: POZIOMY[indeks + 1] || null };
}

export const piaskownica = () => stan.piaskownica;
export function zapiszPiaskownice(kod) {
  stan.piaskownica = kod;
  zapisz();
}

export const eksport = () => JSON.stringify(stan, null, 2);

export function importuj(tekst) {
  const nowy = JSON.parse(tekst);
  if (!nowy || typeof nowy.lekcje !== "object") throw new Error("to nie jest plik postępu kursu");
  stan = doNajnowszej(nowy);
  zapisz();
}
