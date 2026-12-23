"""Teoria też jest testowana: każdy przykład oznaczony „uruchom” musi działać w aplikacji."""

import importlib.util
import json
import re
import sys
import unittest
from pathlib import Path

KATALOG = Path(__file__).resolve().parent.parent
sys.path[:0] = [str(KATALOG / "web"), str(KATALOG / "lekcje" / "05_rysunki_i_symulacje")]

import most  # noqa: E402  # po ustawieniu sys.path

from silnik.lekcje import wszystkie_lekcje  # noqa: E402

WIDZETY = {"collatz", "monte-carlo", "temperatura", "cosinus", "terminal", "terminal git", "petla-agenta", "bfs", "harness", "planista"}


def bloki(tekst: str, jezyk: str) -> list[tuple[str, str]]:
    return re.findall(rf"^```{jezyk}( uruchom(?: blad)?)\n(.*?)^```", tekst, re.MULTILINE | re.DOTALL)


class TestPrzykladow(unittest.TestCase):
    def test_przyklady_python_dzialaja(self) -> None:
        for lekcja in wszystkie_lekcje():
            if lekcja.slug == "pandas" and importlib.util.find_spec("pandas") is None:
                continue
            poprzednie: list[str] = []
            for znacznik, kod in bloki(lekcja.readme.read_text(encoding="utf-8"), "python"):
                elementy = json.loads(most.uruchom(lekcja.kod, json.dumps(poprzednie), kod))
                bledy = [element for element in elementy if element["typ"] == "blad"]
                self.assertEqual(bool(bledy), "blad" in znacznik, f"{lekcja.kod}: {bledy}\n{kod}")
                self.assertTrue(elementy or "def " in kod or "=" in kod, f"{lekcja.kod}: przykład niczego nie pokazuje\n{kod}")
                poprzednie.append(kod)

    def test_przyklady_sql_dzialaja(self) -> None:
        for lekcja in wszystkie_lekcje():
            for _znacznik, kod in bloki(lekcja.readme.read_text(encoding="utf-8"), "sql"):
                self.assertNotIn("blad", {element["typ"] for element in json.loads(most.uruchom_sql(kod))}, kod)

    def test_widzety_i_pytania_maja_poprawny_zapis(self) -> None:
        for lekcja in wszystkie_lekcje():
            tekst = lekcja.readme.read_text(encoding="utf-8")
            for nazwa in re.findall(r"<!-- widzet: (.+?) -->", tekst):
                self.assertIn(nazwa, WIDZETY)
            for dane in re.findall(r"<!-- pytanie (.+?) -->", tekst):
                pytanie = json.loads(dane)
                self.assertLess(pytanie["poprawna"], len(pytanie["odpowiedzi"]))
                self.assertTrue(pytanie["wyjasnienie"])

    def test_poziomy_trudnosci_i_podpowiedzi_dla_kazdego_cwiczenia(self) -> None:
        for lekcja in wszystkie_lekcje():
            tekst = lekcja.readme.read_text(encoding="utf-8")
            lista = tekst.split("\n## Ćwiczenia\n")[1].split("\n## Podpowiedzi\n")[0]
            numery = [int(numer) for numer in re.findall(r"^(\d)\. ★{1,3} ", lista, re.MULTILINE)]
            w_kodzie = [int(numer) for numer in re.findall(r"^# Ćwiczenie (\d)$", lekcja.cwiczenia.read_text(encoding="utf-8"), re.MULTILINE)]
            self.assertEqual(numery, w_kodzie, lekcja.katalog.name)
            podpowiedzi = tekst.split("\n## Podpowiedzi\n")[1]
            for numer in numery:
                self.assertIn(f"cw{numer}", podpowiedzi, lekcja.katalog.name)


class TestMostu(unittest.TestCase):
    def test_sledzenie_pokazuje_zmienne_i_wartosc_zwracana(self) -> None:
        wynik = json.loads(most.przesledz("01", "[]", "def f(x):\n    return x + 1\n\ny = f(2)\n"))
        self.assertEqual([krok["linia"] for krok in wynik["kroki"]], [1, 4, 2, 2, 4])
        self.assertEqual(wynik["kroki"][3]["zwraca"], "3")
        self.assertEqual(wynik["kroki"][-1]["zmienne"], [["y", "3"]])

    def test_sledzenie_nieskonczonej_petli_jest_ucinane(self) -> None:
        wynik = json.loads(most.przesledz("01", "[]", "n = 0\nwhile True:\n    n += 1\n"))
        self.assertTrue(wynik["ucieto"])
        self.assertEqual(len(wynik["kroki"]), most.MAKS_KROKOW)

    def test_nieskonczone_wypisywanie_jest_przerywane(self) -> None:
        elementy = json.loads(most.uruchom("01", "[]", "while True:\n    print('x' * 100)\n"))
        self.assertEqual(elementy[-1]["nazwa"], "ZaDuzoWyjscia")

    def test_blad_ma_linie_i_wyjasnienie_po_polsku(self) -> None:
        blad = json.loads(most.uruchom("01", "[]", "a = 1\nprint(b)\n"))[-1]
        self.assertEqual((blad["nazwa"], blad["linia"]), ("NameError", 2))
        self.assertIn("„b”", blad["wyjasnienie"])

    def test_blad_skladni_w_cwiczeniu_jest_jednym_komunikatem(self) -> None:
        katalog = wszystkie_lekcje()[0].cwiczenia
        oryginal = katalog.read_text(encoding="utf-8")
        try:
            wynik = json.loads(most.sprawdz("01", "def f(x)\n    return x\n"))
        finally:
            katalog.write_text(oryginal, encoding="utf-8")
        self.assertEqual(wynik["skladnia"]["linia"], 1)
        self.assertIn("dwukropka", wynik["skladnia"]["wyjasnienie"])


if __name__ == "__main__":
    unittest.main()
