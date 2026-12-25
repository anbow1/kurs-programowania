"""Testy lekcji 07. Uruchamiaj przez: python kurs.py sprawdz 07"""

import importlib
import os
import unittest

cw = importlib.import_module(os.environ.get("KURS_MODUL", "cwiczenia"))


class TestWyjatkow(unittest.TestCase):
    def test_cw1_statystyki(self) -> None:
        """cw1: statystyki zwraca (min, max, średnia)"""
        self.assertEqual(cw.statystyki([2, 4, 9]), (2, 9, 5.0))
        self.assertEqual(cw.statystyki([7]), (7, 7, 7.0))

    def test_cw1_pusta_lista_to_blad(self) -> None:
        """cw1: pusta lista → ValueError"""
        with self.assertRaises(ValueError):
            cw.statystyki([])

    def test_cw2_pomija_nieliczby(self) -> None:
        """cw2: liczby zostają, reszta znika"""
        self.assertEqual(cw.wczytaj_liczby(["3", "kot", "-2.5", ""]), [3.0, -2.5])
        self.assertEqual(cw.wczytaj_liczby(["x"]), [])

    def test_cw2_nie_polyka_innych_bledow(self) -> None:
        """cw2: łapie tylko ValueError, inne błędy przechodzą dalej"""
        with self.assertRaises(TypeError):
            cw.wczytaj_liczby(["1", None])


class TestKonto(unittest.TestCase):
    def test_cw3_nowe_konto_ma_zerowe_saldo(self) -> None:
        """cw3: nowe konto ma saldo 0 i pustą historię"""
        konto = cw.Konto("Ala")
        self.assertEqual(konto.wlasciciel, "Ala")
        self.assertEqual(konto.saldo_gr, 0)
        self.assertEqual(konto.historia, [])

    def test_cw3_wplata_i_wyplata_zmieniaja_saldo(self) -> None:
        """cw3: wpłata i wypłata zmieniają saldo i trafiają do historii"""
        konto = cw.Konto("Ala")
        self.assertEqual(konto.wplac(500), 500)
        self.assertEqual(konto.wyplac(200), 300)
        self.assertEqual(konto.historia, [("wplata", 500), ("wyplata", 200)])

    def test_cw3_konta_sa_niezalezne(self) -> None:
        """cw3: wpłata na jedno konto nie zmienia drugiego"""
        ala, olek = cw.Konto("Ala"), cw.Konto("Olek")
        ala.wplac(500)
        self.assertEqual((olek.saldo_gr, olek.historia), (0, []))

    def test_cw3_nie_mozna_wyplacic_wiecej_niz_saldo(self) -> None:
        """cw3: za duża wypłata → ValueError, saldo bez zmian"""
        konto = cw.Konto("Ala")
        konto.wplac(100)
        with self.assertRaises(ValueError):
            konto.wyplac(101)
        self.assertEqual(konto.saldo_gr, 100)

    def test_cw3_kwoty_musza_byc_dodatnie(self) -> None:
        """cw3: wpłata/wypłata 0 lub ujemna → ValueError"""
        konto = cw.Konto("Ala")
        for zla_kwota in (0, -5):
            with self.assertRaises(ValueError):
                konto.wplac(zla_kwota)
            with self.assertRaises(ValueError):
                konto.wyplac(zla_kwota)


class TestTypowMatematycznych(unittest.TestCase):
    def test_cw4_suma(self) -> None:
        """cw4: [1, 2] + [3, 4] = [4, 6], a składniki się nie zmieniają"""
        a, b = cw.Wektor(1, 2), cw.Wektor(3, 4)
        suma = a + b
        self.assertEqual((suma.x, suma.y), (4, 6))
        self.assertEqual((a.x, a.y, b.x, b.y), (1, 2, 3, 4))

    def test_cw4_iloczyn_przez_liczbe(self) -> None:
        """cw4: [3, 4] · 2 = [6, 8]"""
        podwojony = cw.Wektor(3, 4) * 2
        self.assertEqual((podwojony.x, podwojony.y), (6, 8))

    def test_cw4_rownosc(self) -> None:
        """cw4: == porównuje obie współrzędne"""
        self.assertTrue(cw.Wektor(1, 2) == cw.Wektor(1, 2))
        self.assertFalse(cw.Wektor(1, 2) == cw.Wektor(1, 3))
        self.assertFalse(cw.Wektor(1, 2) == cw.Wektor(0, 2))

    def test_cw4_dlugosc(self) -> None:
        """cw4: [3, 4] ma długość 5"""
        self.assertAlmostEqual(cw.Wektor(3, 4).dlugosc(), 5)

    def test_cw5_skracanie(self) -> None:
        """cw5: 6/8 to 3/4, a minus ląduje w liczniku"""
        for argumenty, oczekiwane in [((6, 8), (3, 4)), ((1, -2), (-1, 2)), ((-3, -6), (1, 2)), ((0, 5), (0, 1)), ((7,), (7, 1))]:
            ulamek = cw.Ulamek(*argumenty)
            self.assertEqual((ulamek.licznik, ulamek.mianownik), oczekiwane, f"Ulamek{argumenty}")

    def test_cw5_zero_w_mianowniku(self) -> None:
        """cw5: mianownik 0 → ValueError"""
        with self.assertRaises(ValueError):
            cw.Ulamek(1, 0)

    def test_cw5_dzialania(self) -> None:
        """cw5: 1/6 + 1/3 = 1/2 oraz 2/3 · 3/4 = 1/2"""
        self.assertTrue(cw.Ulamek(1, 6) + cw.Ulamek(1, 3) == cw.Ulamek(1, 2))
        self.assertTrue(cw.Ulamek(2, 3) * cw.Ulamek(3, 4) == cw.Ulamek(1, 2))
        self.assertFalse(cw.Ulamek(1, 2) == cw.Ulamek(1, 3))

    def test_cw5_repr(self) -> None:
        """cw5: repr pokazuje "3/4\""""
        self.assertEqual(repr(cw.Ulamek(6, 8)), "3/4")

    def test_cw6_wartosc_i_stopien(self) -> None:
        """cw6: 2x² + 3x + 5 ma stopień 2 i wartość 235 dla x = 10"""
        w = cw.Wielomian([2, 3, 5])
        self.assertEqual(w.stopien(), 2)
        self.assertEqual(w(10), 235)

    def test_cw6_pochodna(self) -> None:
        """cw6: (x³ − 2x² + 7)' = 3x² − 4x"""
        self.assertEqual(cw.Wielomian([1, -2, 0, 7]).pochodna().wspolczynniki, [3, -4, 0])

    def test_cw6_pochodna_stalej(self) -> None:
        """cw6: pochodna stałej to Wielomian([0])"""
        self.assertEqual(cw.Wielomian([5]).pochodna().wspolczynniki, [0])


if __name__ == "__main__":
    unittest.main()
