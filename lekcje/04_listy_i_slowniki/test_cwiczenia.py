"""Testy lekcji 04. Uruchamiaj przez: python kurs.py sprawdz 04"""

import importlib
import os
import unittest

cw = importlib.import_module(os.environ.get("KURS_MODUL", "cwiczenia"))


class TestListySlowniki(unittest.TestCase):
    def test_cw1_srednia(self) -> None:
        """cw1: średnia [1, 2, 6] to 3; działa dla jednego elementu"""
        self.assertAlmostEqual(cw.srednia([1, 2, 6]), 3)
        self.assertAlmostEqual(cw.srednia([7]), 7)

    def test_cw2_ciag_arytmetyczny(self) -> None:
        """cw2: różnica dodatnia, ujemna i pusty ciąg"""
        self.assertEqual(cw.ciag_arytmetyczny(5, 3, 4), [5, 8, 11, 14])
        self.assertEqual(cw.ciag_arytmetyczny(1, -2, 3), [1, -1, -3])
        self.assertEqual(cw.ciag_arytmetyczny(1, 1, 0), [])

    def test_cw3_mediana(self) -> None:
        """cw3: nieparzysta i parzysta liczba elementów"""
        self.assertEqual(cw.mediana([5, 1, 3]), 3)
        self.assertEqual(cw.mediana([4, 1, 3, 2]), 2.5)

    def test_cw3_mediana_nie_zmienia_listy(self) -> None:
        """cw3: lista wejściowa zostaje w tej samej kolejności"""
        liczby = [5, 1, 3]
        cw.mediana(liczby)
        self.assertEqual(liczby, [5, 1, 3])

    def test_cw4_iloczyn_skalarny(self) -> None:
        """cw4: [1,2,3]·[4,5,6] = 32; wektory prostopadłe → 0"""
        self.assertEqual(cw.iloczyn_skalarny([1, 2, 3], [4, 5, 6]), 32)
        self.assertEqual(cw.iloczyn_skalarny([1, 0], [0, 5]), 0)

    def test_cw5_czestosci(self) -> None:
        """cw5: liczniki elementów; pusta lista → pusty słownik"""
        self.assertEqual(cw.czestosci([6, 1, 6, 3]), {6: 2, 1: 1, 3: 1})
        self.assertEqual(cw.czestosci([]), {})

    def test_cw6_czy_palindrom(self) -> None:
        """cw6: „Kobyła ma mały bok” tak, „Python” nie"""
        self.assertIs(cw.czy_palindrom("Kobyła ma mały bok"), True)
        self.assertIs(cw.czy_palindrom("Python"), False)
        self.assertIs(cw.czy_palindrom(""), True)

    def test_cw7_sito(self) -> None:
        """cw7: pierwsze do 20, do 1 (żadne), a do 1000 jest ich 168"""
        self.assertEqual(cw.sito(20), [2, 3, 5, 7, 11, 13, 17, 19])
        self.assertEqual(cw.sito(1), [])
        self.assertEqual(len(cw.sito(1000)), 168)

    def test_cw8_szyfr_cezara(self) -> None:
        """cw8: „xyz abc” z kluczem 3 → „abc def”; inne znaki bez zmian"""
        self.assertEqual(cw.szyfr_cezara("xyz abc", 3), "abc def")
        self.assertEqual(cw.szyfr_cezara("Ala, 5!", 1), "Amb, 5!")

    def test_cw8_deszyfrowanie(self) -> None:
        """cw8: ujemny klucz odwraca szyfr"""
        self.assertEqual(cw.szyfr_cezara(cw.szyfr_cezara("tajna wiadomosc", 11), -11), "tajna wiadomosc")

    def test_cw9_trojki(self) -> None:
        """cw9: trójki do 13; do 50 jest ich 20"""
        self.assertEqual(sorted(cw.trojki_pitagorejskie(13)), [(3, 4, 5), (5, 12, 13), (6, 8, 10)])
        self.assertEqual(len(cw.trojki_pitagorejskie(50)), 20)


if __name__ == "__main__":
    unittest.main()
