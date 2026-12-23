"""Testy lekcji 03. Uruchamiaj przez: python kurs.py sprawdz 03"""

import importlib
import math
import os
import unittest

cw = importlib.import_module(os.environ.get("KURS_MODUL", "cwiczenia"))


class TestFunkcje(unittest.TestCase):
    def test_cw1_cena_po_rabacie(self) -> None:
        """cw1: domyślnie 10%, można podać inny rabat"""
        self.assertAlmostEqual(cw.cena_po_rabacie(200), 180)
        self.assertAlmostEqual(cw.cena_po_rabacie(200, 25), 150)
        self.assertAlmostEqual(cw.cena_po_rabacie(80, procent=0), 80)

    def test_cw2_najwieksza(self) -> None:
        """cw2: największa na każdym miejscu, także z remisem i liczbami ujemnymi"""
        self.assertEqual(cw.najwieksza(9, 3, 4), 9)
        self.assertEqual(cw.najwieksza(3, 9, 4), 9)
        self.assertEqual(cw.najwieksza(3, 4, 9), 9)
        self.assertEqual(cw.najwieksza(5, 5, 1), 5)
        self.assertEqual(cw.najwieksza(-3, -1, -2), -1)

    def test_cw3_dwa_pierwiastki(self) -> None:
        """cw3: mniejszy pierwiastek jest pierwszy, także dla ujemnego a"""
        x1, x2 = cw.rownanie_kwadratowe(1, -3, 2)
        self.assertAlmostEqual(x1, 1)
        self.assertAlmostEqual(x2, 2)
        x1, x2 = cw.rownanie_kwadratowe(-1, 0, 4)
        self.assertAlmostEqual(x1, -2)
        self.assertAlmostEqual(x2, 2)

    def test_cw3_podwojny_i_brak(self) -> None:
        """cw3: delta 0 → (x, x); delta ujemna → None"""
        self.assertEqual(tuple(cw.rownanie_kwadratowe(1, -4, 4)), (2, 2))
        self.assertIsNone(cw.rownanie_kwadratowe(1, 0, 1))

    def test_cw4_fibonacci(self) -> None:
        """cw4: pierwsze wyrazy ciągu"""
        self.assertEqual([cw.fibonacci(n) for n in range(10)], [0, 1, 1, 2, 3, 5, 8, 13, 21, 34])
        self.assertEqual(cw.fibonacci(20), 6765)

    def test_cw5_hanoi(self) -> None:
        """cw5: 0, 1, 3, 7, 15… czyli 2ⁿ − 1"""
        self.assertEqual([cw.hanoi(n) for n in range(6)], [0, 1, 3, 7, 15, 31])

    def test_cw6_pochodna(self) -> None:
        """cw6: (x³)' w 2 to 12, sin' w 0 to 1, funkcja stała ma pochodną 0"""
        self.assertAlmostEqual(cw.pochodna(lambda x: x**3, 2), 12, places=4)
        self.assertAlmostEqual(cw.pochodna(math.sin, 0), 1, places=4)
        self.assertAlmostEqual(cw.pochodna(lambda x: 7, 5), 0, places=4)

    def test_cw7_zlozenie(self) -> None:
        """cw7: zwraca funkcję; kolejność ma znaczenie"""
        plus_1, razy_2 = (lambda x: x + 1), (lambda x: x * 2)
        self.assertEqual(cw.zlozenie(plus_1, razy_2)(10), 21)
        self.assertEqual(cw.zlozenie(razy_2, plus_1)(10), 22)

    def test_cw8_calka(self) -> None:
        """cw8: ∫x² od 0 do 3 to 9, ∫sin od 0 do π to 2"""
        self.assertAlmostEqual(cw.calka(lambda x: x**2, 0, 3), 9, places=3)
        self.assertAlmostEqual(cw.calka(math.sin, 0, math.pi), 2, places=3)


if __name__ == "__main__":
    unittest.main()
