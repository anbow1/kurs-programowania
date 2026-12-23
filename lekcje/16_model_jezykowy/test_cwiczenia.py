"""Testy lekcji 16. Uruchamiaj przez: python kurs.py sprawdz 16"""

import importlib
import math
import os
import unittest

cw = importlib.import_module(os.environ.get("KURS_MODUL", "cwiczenia"))


class TestZliczania(unittest.TestCase):
    def test_cw1_bigramy(self) -> None:
        """cw1: liczniki par sąsiednich słów"""
        self.assertEqual(
            cw.policz_bigramy(["ala", "ma", "kota", "ala", "ma", "psa"]),
            {"ala": {"ma": 2}, "ma": {"kota": 1, "psa": 1}, "kota": {"ala": 1}},
        )

    def test_cw1_za_malo_slow(self) -> None:
        """cw1: jedno słowo albo żadne → brak par"""
        self.assertEqual(cw.policz_bigramy(["ala"]), {})
        self.assertEqual(cw.policz_bigramy([]), {})

    def test_cw2_prawdopodobienstwa(self) -> None:
        """cw2: 3 i 1 → 0.75 i 0.25"""
        self.assertEqual(cw.na_prawdopodobienstwa({"kota": 3, "psa": 1}), {"kota": 0.75, "psa": 0.25})


class TestSoftmax(unittest.TestCase):
    def test_cw3_znane_wartosci(self) -> None:
        """cw3: równe punkty → równe szanse; [ln 3, 0] → 3/4 i 1/4"""
        self.assertEqual(cw.softmax([0, 0]), [0.5, 0.5])
        for p, oczekiwane in zip(cw.softmax([math.log(3), 0]), [0.75, 0.25], strict=True):
            self.assertAlmostEqual(p, oczekiwane)

    def test_cw3_temperatura(self) -> None:
        """cw3: niska temperatura wzmacnia faworyta, wysoka wyrównuje; suma zawsze 1"""
        zimno, normalnie, goraco = (cw.softmax([3, 1, 0], t) for t in (0.2, 1, 10))
        self.assertGreater(zimno[0], normalnie[0])
        self.assertGreater(normalnie[0], goraco[0])
        for rozklad in (zimno, normalnie, goraco):
            self.assertAlmostEqual(sum(rozklad), 1)

    def test_cw3_duze_liczby_i_zla_temperatura(self) -> None:
        """cw3: [1000, 999] nie przepełnia; T = 0 → ValueError"""
        self.assertAlmostEqual(cw.softmax([1000, 999])[0], 1 / (1 + math.exp(-1)))
        with self.assertRaises(ValueError):
            cw.softmax([1, 2], 0)


class TestGenerowania(unittest.TestCase):
    ROZKLAD = {"kota": 0.5, "psa": 0.25, "ale": 0.25}

    def test_cw4_wybierz(self) -> None:
        """cw4: 0 → kota, 0.6 → psa, 0.75 → ale, 0.999 → ale"""
        wyniki = [cw.wybierz(self.ROZKLAD, los) for los in (0, 0.49, 0.5, 0.6, 0.75, 0.999)]
        self.assertEqual(wyniki, ["kota", "kota", "psa", "psa", "ale", "ale"])

    def test_cw4_niedokladna_suma(self) -> None:
        """cw4: gdy zaokrąglenia dają sumę odrobinę mniejszą od 1, nadal zwraca słowo"""
        self.assertEqual(cw.wybierz({"a": 0.3, "b": 0.6999999}, 0.99999999), "b")

    def test_cw5_generuj(self) -> None:
        """cw5: długość n + 1, powtarzalność, koniec przy nieznanym słowie"""
        tik_tak = {"tik": {"tak": 1.0}, "tak": {"tik": 1.0}}
        self.assertEqual(cw.generuj(tik_tak, "tik", 3, 1), ["tik", "tak", "tik", "tak"])
        self.assertEqual(cw.generuj({"a": {"b": 1.0}}, "a", 10, 1), ["a", "b"])
        model = {"a": {"a": 0.5, "b": 0.5}, "b": {"a": 1.0}}
        self.assertEqual(cw.generuj(model, "a", 30, 4), cw.generuj(model, "a", 30, 4))
        self.assertEqual(set(cw.generuj(model, "a", 30, 4)), {"a", "b"})


class TestOceny(unittest.TestCase):
    def test_cw6_perpleksja(self) -> None:
        """cw6: pewny model → 1; zgadywanie z 4 słów → 4; nieznana para → ∞"""
        self.assertAlmostEqual(cw.perpleksja({"tik": {"tak": 1.0}}, ["tik", "tak"]), 1)
        rowny = {a: {b: 0.25 for b in "abcd"} for a in "abcd"}
        self.assertAlmostEqual(cw.perpleksja(rowny, list("abcdab")), 4)
        self.assertEqual(cw.perpleksja({"a": {"b": 1.0}}, ["a", "c"]), math.inf)
        with self.assertRaises(ValueError):
            cw.perpleksja({}, ["a"])

    def test_cw7_przytnij_kontekst(self) -> None:
        """cw7: instrukcja zostaje, najstarsze wiadomości wypadają, bez dziur"""
        self.assertEqual(cw.przytnij_kontekst("bądź miły", ["a b c", "d e", "f"], 5), ["bądź miły", "d e", "f"])
        self.assertEqual(cw.przytnij_kontekst("x", ["a", "b b b b", "c"], 3), ["x", "c"])
        self.assertEqual(cw.przytnij_kontekst("x", [], 1), ["x"])
        with self.assertRaises(ValueError):
            cw.przytnij_kontekst("za długa instrukcja", ["a"], 2)


if __name__ == "__main__":
    unittest.main()
