"""Testy lekcji 01. Uruchamiaj przez: python kurs.py sprawdz 01"""

import importlib
import math
import os
import unittest

cw = importlib.import_module(os.environ.get("KURS_MODUL", "cwiczenia"))


class TestKalkulator(unittest.TestCase):
    def test_cw1_pole_kola(self) -> None:
        """cw1: pole_kola(1) to π, pole_kola(2) to 4π"""
        self.assertAlmostEqual(cw.pole_kola(1), math.pi)
        self.assertAlmostEqual(cw.pole_kola(2), 4 * math.pi)

    def test_cw1_pole_kola_o_promieniu_zero(self) -> None:
        """cw1: koło o promieniu 0 ma pole 0"""
        self.assertEqual(cw.pole_kola(0), 0)

    def test_cw2_przeciwprostokatna(self) -> None:
        """cw2: trójkąty 3-4-5 oraz 1-1-√2"""
        self.assertAlmostEqual(cw.przeciwprostokatna(3, 4), 5)
        self.assertAlmostEqual(cw.przeciwprostokatna(1, 1), math.sqrt(2))

    def test_cw3_ostatnia_cyfra(self) -> None:
        """cw3: 2026 → 6, 7 → 7, 100 → 0"""
        self.assertEqual(cw.ostatnia_cyfra(2026), 6)
        self.assertEqual(cw.ostatnia_cyfra(7), 7)
        self.assertEqual(cw.ostatnia_cyfra(100), 0)

    def test_cw4_srednia_predkosc(self) -> None:
        """cw4: 60 tam i 40 z powrotem → 48, a nie 50"""
        self.assertAlmostEqual(cw.srednia_predkosc(60, 40), 48)
        self.assertAlmostEqual(cw.srednia_predkosc(50, 50), 50)

    def test_cw5_odleglosc(self) -> None:
        """cw5: odległość (1,1) i (4,5) to 5; kolejność punktów bez znaczenia"""
        self.assertAlmostEqual(cw.odleglosc(1, 1, 4, 5), 5)
        self.assertAlmostEqual(cw.odleglosc(4, 5, 1, 1), 5)
        self.assertAlmostEqual(cw.odleglosc(-2, 0, 2, 0), 4)

    def test_cw6_na_godziny(self) -> None:
        """cw6: 125 → "2 h 5 min", 45 → "0 h 45 min", 60 → "1 h 0 min\""""
        self.assertEqual(cw.na_godziny(125), "2 h 5 min")
        self.assertEqual(cw.na_godziny(45), "0 h 45 min")
        self.assertEqual(cw.na_godziny(60), "1 h 0 min")

    def test_cw7_pole_trojkata(self) -> None:
        """cw7: 3-4-5 → 6, równoboczny o boku 2 → √3"""
        self.assertAlmostEqual(cw.pole_trojkata(3, 4, 5), 6)
        self.assertAlmostEqual(cw.pole_trojkata(2, 2, 2), math.sqrt(3))

    def test_cw8_suma_cyfr(self) -> None:
        """cw8: 472 → 13, 100 → 1, 999 → 27"""
        self.assertEqual(cw.suma_cyfr(472), 13)
        self.assertEqual(cw.suma_cyfr(100), 1)
        self.assertEqual(cw.suma_cyfr(999), 27)


if __name__ == "__main__":
    unittest.main()
