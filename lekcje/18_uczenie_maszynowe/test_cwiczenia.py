"""Testy lekcji 18. Uruchamiaj przez: python kurs.py sprawdz 18"""

import importlib
import os
import unittest

cw = importlib.import_module(os.environ.get("KURS_MODUL", "cwiczenia"))

GODZINY = [1, 2, 3, 4, 5, 6]
PUNKTY = [3, 4, 8, 9, 12, 12]


class TestProstej(unittest.TestCase):
    def test_cw1_blad(self) -> None:
        """cw1: idealna prosta ma błąd 0, a y = 2x + 1 na danych z lekcji 2/3"""
        self.assertAlmostEqual(cw.sredni_blad(3, 1, [0, 1, 2], [1, 4, 7]), 0)
        self.assertAlmostEqual(cw.sredni_blad(2, 1, GODZINY, PUNKTY), 2 / 3)

    def test_cw2_wartosci(self) -> None:
        """cw2: gradient w punkcie (0, 0)"""
        po_a, po_b = cw.gradient(0, 0, [1, 2, 3], [3, 4, 8])
        self.assertAlmostEqual(po_a, -70 / 3)
        self.assertAlmostEqual(po_b, -10)

    def test_cw2_zgadza_sie_z_ilorazem_roznicowym(self) -> None:
        """cw2: wzór daje to samo co pochodna liczona ilorazem różnicowym z lekcji 03"""
        def blad(a, b):
            return sum((a * x + b - y) ** 2 for x, y in zip(GODZINY, PUNKTY)) / len(GODZINY)

        h = 1e-5
        for a, b in [(1, 1), (-2, 5), (3.5, 0)]:
            po_a, po_b = cw.gradient(a, b, GODZINY, PUNKTY)
            self.assertAlmostEqual(po_a, (blad(a + h, b) - blad(a - h, b)) / (2 * h), places=4)
            self.assertAlmostEqual(po_b, (blad(a, b + h) - blad(a, b - h)) / (2 * h), places=4)

    def test_cw3_znajduje_najlepsza_prosta(self) -> None:
        """cw3: dla danych z lekcji wychodzi y = 2x + 1"""
        a, b = cw.naucz_prostej(GODZINY, PUNKTY)
        self.assertAlmostEqual(a, 2, places=2)
        self.assertAlmostEqual(b, 1, places=2)

    def test_cw3_jeden_krok(self) -> None:
        """cw3: jeden krok w tempie 0,1 z punktu (0, 0) — a i b zmieniają się jednocześnie"""
        a, b = cw.naucz_prostej([1, 2, 3], [3, 4, 8], tempo=0.1, kroki=1)
        self.assertAlmostEqual(a, 7 / 3)
        self.assertAlmostEqual(b, 1)

    def test_cw3_dwa_kroki(self) -> None:
        """cw3: gradient w każdym kroku liczony od nowa, dla starych a i b"""
        a, b = cw.naucz_prostej([1, 2, 3], [3, 4, 8], tempo=0.1, kroki=2)
        self.assertAlmostEqual(a, 7 / 3 - 0.1 * (2 / 3) * (1 / 3 * 1 + 5 / 3 * 2 + 0))
        self.assertAlmostEqual(b, 1 - 0.1 * (2 / 3) * (1 / 3 + 5 / 3 + 0))


class TestDanych(unittest.TestCase):
    def test_cw4_najblizszy(self) -> None:
        """cw4: zwraca odpowiedź najbliższego przykładu"""
        self.assertEqual(cw.najblizszy_sasiad([1, 5, 10], [3, 12, 20], 6), 12)
        self.assertEqual(cw.najblizszy_sasiad([1, 5, 10], [3, 12, 20], -50), 3)
        self.assertEqual(cw.najblizszy_sasiad([10, 5, 1], [20, 12, 3], 9), 20)

    def test_cw5_podzial(self) -> None:
        """cw5: nic nie ginie i nic się nie powtarza"""
        dane = list(range(20))
        uczace, testowe = cw.podziel(dane, 5, ziarno=3)
        self.assertEqual((len(uczace), len(testowe)), (15, 5))
        self.assertEqual(sorted(uczace + testowe), dane)

    def test_cw5_losowy_ale_powtarzalny(self) -> None:
        """cw5: to samo ziarno daje ten sam podział, inne — inny, a dane się nie zmieniają"""
        dane = list(range(50))
        self.assertEqual(cw.podziel(dane, 10, ziarno=1), cw.podziel(dane, 10, ziarno=1))
        self.assertNotEqual(cw.podziel(dane, 10, ziarno=1), cw.podziel(dane, 10, ziarno=2))
        self.assertEqual(dane, list(range(50)))


class TestNeuronu(unittest.TestCase):
    def test_cw6_neuron(self) -> None:
        """cw6: dla sumy 0 wychodzi 0,5; dla ln 3 wychodzi 0,75"""
        self.assertAlmostEqual(cw.neuron([2, -1], 0, [1, 2]), 0.5)
        self.assertAlmostEqual(cw.neuron([1.0986122886681098], 0, [1]), 0.75)
        self.assertAlmostEqual(cw.neuron([1, 1, 1], -10, [1, 2, 3]), 0.01798620996)

    def test_cw7_uczy_sie_i(self) -> None:
        """cw7: neuron uczy się działania „i” oraz „lub”"""
        wejscia = [[0, 0], [0, 1], [1, 0], [1, 1]]
        for odpowiedzi in ([0, 0, 0, 1], [0, 1, 1, 1]):
            wagi, b = cw.naucz_neuron(wejscia, odpowiedzi)
            self.assertEqual([round(cw.neuron(wagi, b, x)) for x in wejscia], odpowiedzi)

    def test_cw7_jeden_krok(self) -> None:
        """cw7: jeden krok od zera zgadza się ze wzorem"""
        wagi, b = cw.naucz_neuron([[0, 0], [0, 1], [1, 0], [1, 1]], [0, 0, 0, 1], tempo=1.0, kroki=1)
        for policzone, oczekiwane in zip([*wagi, b], [0, 0, -0.25], strict=True):
            self.assertAlmostEqual(policzone, oczekiwane)

    def test_cw7_trzy_wejscia(self) -> None:
        """cw7: działa dla dowolnej liczby wejść"""
        przyklady = [[1, 0, 2], [2, 1, 0], [0, 3, 1], [0, 2, 3]]
        wagi, b = cw.naucz_neuron(przyklady, [1, 1, 0, 0])
        self.assertEqual(len(wagi), 3)
        self.assertEqual([round(cw.neuron(wagi, b, x)) for x in przyklady], [1, 1, 0, 0])


if __name__ == "__main__":
    unittest.main()
