"""Testy lekcji 05. Uruchamiaj przez: python kurs.py sprawdz 05"""

import importlib
import math
import os
import unittest

import rysuj

cw = importlib.import_module(os.environ.get("KURS_MODUL", "cwiczenia"))


def dlugosci(zolw) -> list[float]:
    return [math.dist((x1, y1), (x2, y2)) for x1, y1, x2, y2, _kolor, _grubosc in zolw.odcinki]


class TestZolw(unittest.TestCase):
    def tearDown(self) -> None:
        rysuj.wyczysc()

    def test_cw1_wielokat(self) -> None:
        """cw1: n boków o tej samej długości, a żółw wraca do startu"""
        for n in (3, 4, 7):
            zolw = rysuj.Zolw()
            cw.wielokat(zolw, n, 50)
            self.assertEqual(len(zolw.odcinki), n)
            self.assertAlmostEqual(math.hypot(zolw.x, zolw.y), 0, places=6)

    def test_cw1_kwadrat_skreca_w_lewo(self) -> None:
        """cw1: po pierwszym boku kwadratu żółw idzie w górę, nie w dół"""
        zolw = rysuj.Zolw()
        cw.wielokat(zolw, 4, 10)
        self.assertAlmostEqual(zolw.odcinki[1][3], 10)

    def test_cw2_spirala(self) -> None:
        """cw2: odcinki rosną: 2, 4, 6, 8…"""
        zolw = rysuj.Zolw()
        cw.spirala(zolw, 5, 2, 90)
        for zmierzona, oczekiwana in zip(dlugosci(zolw), [2, 4, 6, 8, 10], strict=True):
            self.assertAlmostEqual(zmierzona, oczekiwana)
        self.assertAlmostEqual(zolw.kat, 90)

    def test_cw8_koch(self) -> None:
        """cw8: stopień s to 4^s odcinków, a koniec wypada w tym samym miejscu"""
        for stopien in (0, 1, 3):
            zolw = rysuj.Zolw()
            cw.koch(zolw, 90, stopien)
            self.assertEqual(len(zolw.odcinki), 4**stopien)
            self.assertAlmostEqual(zolw.x, 90)
            self.assertAlmostEqual(zolw.y, 0)

    def test_cw8_zabek_jest_nad_linia(self) -> None:
        """cw8: czubek ząbka jest nad odcinkiem, na wysokości trójkąta równobocznego"""
        zolw = rysuj.Zolw()
        cw.koch(zolw, 90, 1)
        self.assertAlmostEqual(max(odcinek[3] for odcinek in zolw.odcinki), 30 * math.sqrt(3) / 2)


class TestSymulacje(unittest.TestCase):
    def test_cw3_tabela_funkcji(self) -> None:
        """cw3: oba końce przedziału wchodzą, punkty są równo rozłożone"""
        xs, ys = cw.tabela_funkcji(lambda x: x**2, 0, 4, 5)
        for x, y, oczekiwany in zip(xs, ys, [0, 1, 2, 3, 4], strict=True):
            self.assertAlmostEqual(x, oczekiwany)
            self.assertAlmostEqual(y, oczekiwany**2)

    def test_cw4_rzuty(self) -> None:
        """cw4: liczby od 1 do 6, wszystkie występują, to samo ziarno daje to samo"""
        wyniki = cw.rzuty(600, 7)
        self.assertEqual(len(wyniki), 600)
        self.assertEqual(set(wyniki), {1, 2, 3, 4, 5, 6})
        self.assertEqual(wyniki, cw.rzuty(600, 7))
        self.assertNotEqual(wyniki, cw.rzuty(600, 8))

    def test_cw5_monte_carlo_pi(self) -> None:
        """cw5: przy 100 000 punktów błąd mniejszy niż 0,03"""
        self.assertAlmostEqual(cw.monte_carlo_pi(100_000, 1), math.pi, delta=0.03)

    def test_cw6_spacer_losowy(self) -> None:
        """cw6: start w 0, n kroków o ±1, w obie strony"""
        pozycje = cw.spacer_losowy(200, 3)
        self.assertEqual((pozycje[0], len(pozycje)), (0, 201))
        self.assertEqual({b - a for a, b in zip(pozycje, pozycje[1:])}, {-1, 1})

    def test_cw7_paradoks_urodzin(self) -> None:
        """cw7: dla 23 osób wynik to około 0,507; dla 2 osób bliski zera"""
        self.assertAlmostEqual(cw.paradoks_urodzin(23, 4000, 5), 0.507, delta=0.04)
        self.assertLess(cw.paradoks_urodzin(2, 1000, 5), 0.02)


if __name__ == "__main__":
    unittest.main()
