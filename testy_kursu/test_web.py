"""Testy skryptu budującego wersję mobilną (bez Pyodide i bez przeglądarki)."""

import io
import sys
import unittest
import zipfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "web"))

import zbuduj  # noqa: E402  # po ustawieniu sys.path

from silnik.lekcje import wszystkie_lekcje, znajdz_lekcje  # noqa: E402


class TestOpisuLekcji(unittest.TestCase):
    def test_pakiety_wykrywane_z_importow(self) -> None:
        self.assertEqual(zbuduj.opis_lekcji(znajdz_lekcje("pandas"))["pakiety"], ["pandas"])
        self.assertEqual(zbuduj.opis_lekcji(znajdz_lekcje("sql"))["pakiety"], ["sqlite3"])
        self.assertEqual(zbuduj.opis_lekcji(znajdz_lekcje("01"))["pakiety"], [])

    def test_teoria_bez_podpowiedzi_i_bez_instrukcji_terminala(self) -> None:
        opis = zbuduj.opis_lekcji(znajdz_lekcje("01"))
        self.assertNotIn("## Podpowiedzi", opis["teoria"])
        self.assertNotIn("## Ćwiczenia", opis["teoria"])
        self.assertIn("### ", opis["teoria"])

    def test_quiz_i_pliki_cwiczen(self) -> None:
        opis = zbuduj.opis_lekcji(znajdz_lekcje("mcp"))
        self.assertEqual(len(opis["quiz"]), 4)
        self.assertIn("def main()", opis["cwiczenia"]["zakonczenie"])

    def test_kroki_cwiczen_sa_kompletne(self) -> None:
        for lekcja in wszystkie_lekcje():
            for krok in zbuduj.podziel_cwiczenia(lekcja)["kroki"]:
                gdzie = f"{lekcja.kod} ćw. {krok['numer']}"
                self.assertIn(krok["trudnosc"], (1, 2, 3), gdzie)
                self.assertTrue(krok["opis"] and krok["podpowiedz"], gdzie)
                self.assertIn("raise NotImplementedError", krok["kod"], gdzie)
                self.assertNotIn('NotImplementedError("Do zrobienia")', krok["rozwiazanie"], gdzie)
                self.assertNotIn("ROZWIĄZANIE", krok["rozwiazanie"], gdzie)


class TestArchiwumKursu(unittest.TestCase):
    def test_archiwum_ma_silnik_lekcje_i_most_bez_cache(self) -> None:
        nazwy = zipfile.ZipFile(io.BytesIO(zbuduj.spakuj_kurs())).namelist()
        self.assertIn("most.py", nazwy)
        self.assertIn("silnik/sprawdzanie.py", nazwy)
        self.assertIn("lekcje/21_rag/dokumenty/dostawa.md", nazwy)
        self.assertIn("lekcje/11_pandas/sprzedaz.csv", nazwy)
        self.assertFalse([nazwa for nazwa in nazwy if "__pycache__" in nazwa or nazwa.endswith(".pyc")])

    def test_archiwum_jest_powtarzalne(self) -> None:
        # Ta sama treść → te same bajty → ta sama wersja w sw.js, więc telefon nie pobiera kursu bez potrzeby.
        self.assertEqual(zbuduj.spakuj_kurs(), zbuduj.spakuj_kurs())


class TestZaleznosciPakietow(unittest.TestCase):
    def test_zaleznosci_zbierane_rekurencyjnie(self) -> None:
        pakiety = {
            "pandas": {"depends": ["numpy", "python-dateutil"], "file_name": "pandas.whl"},
            "numpy": {"depends": [], "file_name": "numpy.whl"},
            "python-dateutil": {"depends": ["six"], "file_name": "dateutil.whl"},
            "six": {"depends": [], "file_name": "six.whl"},
        }
        self.assertEqual(zbuduj.pliki_z_zaleznosciami(pakiety, "pandas"),
                         ["dateutil.whl", "numpy.whl", "pandas.whl", "six.whl"])


if __name__ == "__main__":
    unittest.main()
