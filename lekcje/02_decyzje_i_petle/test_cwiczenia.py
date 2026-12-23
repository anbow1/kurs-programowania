"""Testy lekcji 02. Uruchamiaj przez: python kurs.py sprawdz 02"""

import importlib
import math
import os
import unittest

cw = importlib.import_module(os.environ.get("KURS_MODUL", "cwiczenia"))


class TestDecyzjeIPetle(unittest.TestCase):
    def test_cw1_znak(self) -> None:
        """cw1: dodatnia → 1, ujemna → -1, zero → 0"""
        self.assertEqual([cw.znak(8), cw.znak(-0.5), cw.znak(0)], [1, -1, 0])

    def test_cw2_suma_kwadratow(self) -> None:
        """cw2: zgadza się ze wzorem n(n+1)(2n+1)/6"""
        for n in (1, 3, 10, 100):
            self.assertEqual(cw.suma_kwadratow(n), n * (n + 1) * (2 * n + 1) // 6)

    def test_cw2_suma_pusta(self) -> None:
        """cw2: suma dla n = 0 to 0"""
        self.assertEqual(cw.suma_kwadratow(0), 0)

    def test_cw3_silnia(self) -> None:
        """cw3: 5! = 120, 0! = 1, 20! zgadza się z biblioteką"""
        self.assertEqual(cw.silnia(5), 120)
        self.assertEqual(cw.silnia(0), 1)
        self.assertEqual(cw.silnia(20), math.factorial(20))

    def test_cw4_liczba_pierwiastkow(self) -> None:
        """cw4: delta dodatnia, zerowa i ujemna"""
        self.assertEqual(cw.liczba_pierwiastkow(1, -3, 2), 2)
        self.assertEqual(cw.liczba_pierwiastkow(1, 2, 1), 1)
        self.assertEqual(cw.liczba_pierwiastkow(1, 0, 1), 0)

    def test_cw5_kroki_collatza(self) -> None:
        """cw5: 1 → 0 kroków, 6 → 8, 27 → 111"""
        self.assertEqual([cw.kroki_collatza(n) for n in (1, 6, 27)], [0, 8, 111])

    def test_cw6_male_liczby_pierwsze(self) -> None:
        """cw6: do 30 pierwsze są 2, 3, 5, 7, 11, 13, 17, 19, 23, 29"""
        self.assertEqual([n for n in range(31) if cw.czy_pierwsza(n)], [2, 3, 5, 7, 11, 13, 17, 19, 23, 29])

    def test_cw6_kwadrat_i_duza_pierwsza(self) -> None:
        """cw6: 49 nie jest pierwsza, 1000003 jest"""
        self.assertIs(cw.czy_pierwsza(49), False)
        self.assertIs(cw.czy_pierwsza(1000003), True)

    def test_cw7_nwd(self) -> None:
        """cw7: NWD(48,36)=12, NWD(17,5)=1, działa też dla b = 0 i a < b"""
        self.assertEqual(cw.nwd(48, 36), 12)
        self.assertEqual(cw.nwd(17, 5), 1)
        self.assertEqual(cw.nwd(9, 0), 9)
        self.assertEqual(cw.nwd(12, 18), 6)

    def test_cw8_pi_leibniza(self) -> None:
        """cw8: 1 wyraz → 4, 2 wyrazy → 8/3, 10000 wyrazów → π z dokładnością 0,001"""
        self.assertAlmostEqual(cw.pi_leibniza(1), 4)
        self.assertAlmostEqual(cw.pi_leibniza(2), 8 / 3)
        self.assertAlmostEqual(cw.pi_leibniza(10_000), math.pi, delta=0.001)

    def test_cw9_pierwiastek(self) -> None:
        """cw9: √2, √0.25 i √1000 z dokładnością do eps"""
        for a in (2, 0.25, 1000, 1):
            self.assertAlmostEqual(cw.pierwiastek(a, 1e-6), math.sqrt(a), delta=1e-6)

    def test_cw9_pierwiastek_z_zera(self) -> None:
        """cw9: √0 ≈ 0"""
        self.assertAlmostEqual(cw.pierwiastek(0, 1e-6), 0, delta=1e-6)


if __name__ == "__main__":
    unittest.main()
