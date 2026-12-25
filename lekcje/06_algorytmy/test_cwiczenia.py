"""Testy lekcji 06. Uruchamiaj przez: python kurs.py sprawdz 06"""

import importlib
import os
import random
import unittest

cw = importlib.import_module(os.environ.get("KURS_MODUL", "cwiczenia"))


class Podgladany:
    """Posortowany ciąg, który liczy, ile razy ktoś do niego zajrzał."""

    def __init__(self, elementy, limit: int) -> None:
        self.elementy, self.limit, self.odczyty = elementy, limit, 0

    def __len__(self) -> int:
        return len(self.elementy)

    def __getitem__(self, indeks):
        self.odczyty += 1
        if self.odczyty > self.limit:
            raise AssertionError(f"Za dużo zaglądania: ponad {self.limit} razy przy {len(self)} elementach. "
                                 "Czy każdy krok odrzuca połowę przedziału?")
        return self.elementy[indeks]


class TestAlgorytmow(unittest.TestCase):
    def zabron_sorted(self) -> None:
        """Na czas testu nazwa sorted w pliku ucznia oznacza funkcję, która odmawia pracy."""
        def odmowa(*_argumenty, **_opcje):
            raise AssertionError("Tym razem bez sorted(). Napisz sortowanie samodzielnie.")

        cw.sorted = odmowa
        self.addCleanup(delattr, cw, "sorted")

    def test_cw1_posortowana(self) -> None:
        """cw1: rosnące i z powtórzeniami → True, jedna para na odwrót → False"""
        self.assertIs(cw.czy_posortowana([1, 3, 3, 8]), True)
        self.assertIs(cw.czy_posortowana([1, 5, 2]), False)
        self.assertIs(cw.czy_posortowana([3, 1, 2]), False)

    def test_cw1_krotkie_listy(self) -> None:
        """cw1: pusta i jednoelementowa lista jest posortowana"""
        self.assertIs(cw.czy_posortowana([]), True)
        self.assertIs(cw.czy_posortowana([7]), True)

    def test_cw2_znajduje_kazdy_element(self) -> None:
        """cw2: znajduje każdy element, także pierwszy i ostatni"""
        t = [2, 3, 5, 7, 11, 13]
        self.assertEqual([cw.szukaj(t, x) for x in t], [0, 1, 2, 3, 4, 5])

    def test_cw2_brak_elementu(self) -> None:
        """cw2: gdy elementu nie ma, zwraca None (pusta lista też)"""
        for x in (1, 4, 14):
            self.assertIsNone(cw.szukaj([2, 3, 5, 7, 11, 13], x))
        self.assertIsNone(cw.szukaj([], 1))

    def test_cw2_miliard_liczb(self) -> None:
        """cw2: w miliardzie liczb wystarcza trzydzieści kilka spojrzeń"""
        ciag = Podgladany(range(0, 3 * 10**9, 3), limit=100)  # limit z zapasem: w jednym kroku można zajrzeć trzy razy
        self.assertEqual(cw.szukaj(ciag, 3 * 123_456_789), 123_456_789)

    def test_cw3_dwojkowo(self) -> None:
        """cw3: 11 → "1011", 8 → "1000", zgadza się dla liczb do 300"""
        self.assertEqual(cw.dwojkowo(11), "1011")
        self.assertEqual(cw.dwojkowo(8), "1000")
        self.assertEqual([cw.dwojkowo(n) for n in range(1, 300)], [f"{n:b}" for n in range(1, 300)])

    def test_cw3_zero(self) -> None:
        """cw3: 0 → "0", a nie pusty tekst"""
        self.assertEqual(cw.dwojkowo(0), "0")

    def test_cw4_horner(self) -> None:
        """cw4: 2x² + 3x + 5 dla x = 10 to 235"""
        self.assertEqual(cw.horner([2, 3, 5], 10), 235)
        self.assertEqual(cw.horner([1, 0, 0, -1], 2), 7)
        self.assertEqual(cw.horner([7], 100), 7)

    def test_cw4_system_dwojkowy(self) -> None:
        """cw4: cyfry 1, 0, 1, 1 i x = 2 dają 11"""
        self.assertEqual(cw.horner([1, 0, 1, 1], 2), 11)

    def test_cw5_w_miejscu(self) -> None:
        """cw5: lista po wywołaniu jest posortowana, także z powtórzeniami i liczbami ujemnymi"""
        self.zabron_sorted()
        for dane, oczekiwane in [([5, 2, 8, 2], [2, 2, 5, 8]), ([3, -1, 0], [-1, 0, 3]), ([2, 3, 4, 5, 1], [1, 2, 3, 4, 5]), ([], [])]:
            cw.sortuj_w_miejscu(dane)
            self.assertEqual(dane, oczekiwane)

    def test_cw5_niczego_nie_zwraca(self) -> None:
        """cw5: funkcja nic nie zwraca (jak t.sort())"""
        self.assertIsNone(cw.sortuj_w_miejscu([2, 1]))

    def test_cw6_scal(self) -> None:
        """cw6: łączy listy różnej długości, także puste"""
        self.zabron_sorted()
        self.assertEqual(cw.scal([1, 4, 9], [2, 3, 10]), [1, 2, 3, 4, 9, 10])
        self.assertEqual(cw.scal([5], [1, 2, 3]), [1, 2, 3, 5])
        self.assertEqual(cw.scal([], [1, 2]), [1, 2])
        self.assertEqual(cw.scal([1, 1], [1]), [1, 1, 1])

    def test_cw7_scalanie(self) -> None:
        """cw7: sortuje krótkie listy"""
        self.zabron_sorted()
        self.assertEqual(cw.sortuj_przez_scalanie([5, 2, 8, 1, 9]), [1, 2, 5, 8, 9])
        self.assertEqual(cw.sortuj_przez_scalanie([]), [])
        self.assertEqual(cw.sortuj_przez_scalanie([4]), [4])

    def test_cw7_dwadziescia_tysiecy(self) -> None:
        """cw7: 20 000 liczb w chwilę"""
        dane = random.Random(8).sample(range(10**6), 20_000)
        self.assertEqual(cw.sortuj_przez_scalanie(dane), sorted(dane))

    def test_cw8_monety(self) -> None:
        """cw8: 6 z monet 1, 3, 4 to dwie monety, a nie trzy"""
        self.assertEqual(cw.najmniej_monet(6, [1, 3, 4]), 2)
        self.assertEqual(cw.najmniej_monet(99, [1, 2, 5, 10, 20, 50]), 6)

    def test_cw8_zero_i_brak(self) -> None:
        """cw8: kwota 0 → 0 monet, kwota nie do wypłacenia → None"""
        self.assertEqual(cw.najmniej_monet(0, [2, 5]), 0)
        self.assertIsNone(cw.najmniej_monet(3, [2, 5]))

    def test_cw8_duza_kwota(self) -> None:
        """cw8: kwota 5000 też liczy się szybko"""
        self.assertEqual(cw.najmniej_monet(5000, [1, 7, 30, 101]), 53)


if __name__ == "__main__":
    unittest.main()
