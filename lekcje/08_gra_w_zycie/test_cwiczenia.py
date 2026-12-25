"""Testy lekcji 08. Uruchamiaj przez: python kurs.py sprawdz 08"""

import importlib
import os
import unittest

cw = importlib.import_module(os.environ.get("KURS_MODUL", "cwiczenia"))

# Pięć pól, które żyją ponad tysiąc pokoleń, zanim się uspokoją.
R_PENTOMINO = "\n".join(["." * 24] * 10 + ["." * 11 + "##" + "." * 11, "." * 10 + "##" + "." * 12, "." * 11 + "#" + "." * 12] + ["." * 24] * 11)


class TestGry(unittest.TestCase):
    def test_cw1_pusta(self) -> None:
        """cw1: plansza ma dobry rozmiar i same zera"""
        self.assertEqual(cw.pusta_plansza(2, 3), [[0, 0, 0], [0, 0, 0]])

    def test_cw1_wiersze_sa_osobne(self) -> None:
        """cw1: zmiana jednego wiersza nie zmienia pozostałych"""
        plansza = cw.pusta_plansza(3, 2)
        plansza[0][0] = 1
        self.assertEqual(plansza, [[1, 0], [0, 0], [0, 0]])

    def test_cw2_z_rysunku(self) -> None:
        """cw2: # to 1, reszta to 0"""
        self.assertEqual(cw.z_rysunku(".#.\n##."), [[0, 1, 0], [1, 1, 0]])
        self.assertEqual(cw.z_rysunku("# #"), [[1, 0, 1]])

    def test_cw3_na_tekst(self) -> None:
        """cw3: 1 to #, 0 to kropka, bez pustej linii na końcu"""
        self.assertEqual(cw.na_tekst([[0, 1, 0], [1, 1, 0]]), ".#.\n##.")

    def test_cw4_srodek(self) -> None:
        """cw4: liczy ośmiu sąsiadów, bez samego pola"""
        pelna = [[1] * 4 for _ in range(4)]
        self.assertEqual(cw.ilu_sasiadow(pelna, 1, 2), 8)
        self.assertEqual(cw.ilu_sasiadow([[1, 1, 0, 0], [0, 1, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]], 1, 1), 2)

    def test_cw4_sklejone_brzegi(self) -> None:
        """cw4: róg planszy sąsiaduje z przeciwległymi brzegami"""
        plansza = [[0] * 5 for _ in range(4)]
        plansza[3][4] = plansza[0][4] = plansza[3][0] = 1
        self.assertEqual(cw.ilu_sasiadow(plansza, 0, 0), 3)
        self.assertEqual(cw.ilu_sasiadow(plansza, 3, 4), 2)

    def test_cw5_zasady(self) -> None:
        """cw5: żywe przeżywa przy 2 i 3, martwe ożywa przy 3"""
        self.assertEqual([cw.nowy_stan(1, s) for s in range(9)], [0, 0, 1, 1, 0, 0, 0, 0, 0])
        self.assertEqual([cw.nowy_stan(0, s) for s in range(9)], [0, 0, 0, 1, 0, 0, 0, 0, 0])

    def test_cw6_migacz(self) -> None:
        """cw6: pionowa kreska zamienia się w poziomą"""
        pionowa = cw.z_rysunku(cw.MIGACZ)
        self.assertEqual(cw.nastepne_pokolenie(pionowa), cw.z_rysunku(".....\n.....\n.###.\n.....\n....."))

    def test_cw6_nie_psuje_starej_planszy(self) -> None:
        """cw6: stara plansza zostaje bez zmian"""
        plansza = cw.z_rysunku(cw.MIGACZ)
        cw.nastepne_pokolenie(plansza)
        self.assertEqual(plansza, cw.z_rysunku(cw.MIGACZ))

    def test_cw7_dlugosc(self) -> None:
        """cw7: jest plansza początkowa i tyle następnych, ile trzeba"""
        plansze = cw.symulacja(cw.z_rysunku(cw.MIGACZ), 3)
        self.assertEqual(len(plansze), 4)
        self.assertEqual(plansze[0], plansze[2])
        self.assertNotEqual(plansze[0], plansze[1])

    def test_cw7_szybowiec_leci(self) -> None:
        """cw7: po 4 pokoleniach szybowiec jest o jedno pole niżej i w prawo"""
        poczatek, *_reszta, koniec = cw.symulacja(cw.z_rysunku(cw.SZYBOWIEC), 4)
        n = len(poczatek)
        self.assertEqual(koniec, [[poczatek[(w - 1) % n][(k - 1) % n] for k in range(n)] for w in range(n)])

    def test_cw8_okresy(self) -> None:
        """cw8: kwadrat ma okres 1, migacz 2, a szybowiec na planszy 10×10 wraca po 40"""
        self.assertEqual(cw.okres(cw.z_rysunku("....\n.##.\n.##.\n....")), 1)
        self.assertEqual(cw.okres(cw.z_rysunku(cw.MIGACZ)), 2)
        self.assertEqual(cw.okres(cw.z_rysunku(cw.SZYBOWIEC)), 40)

    def test_cw8_najpierw_zamieszanie(self) -> None:
        """cw8: liczy długość cyklu, a nie czas do jego początku"""
        # Litera T przez 9 pokoleń się zmienia, a potem miga co 2.
        litera_t = "\n".join(["." * 11] * 4 + ["....###....", ".....#....."] + ["." * 11] * 5)
        self.assertEqual(cw.okres(cw.z_rysunku(litera_t)), 2)

    def test_cw8_limit(self) -> None:
        """cw8: gdy cykl nie pojawi się w limicie, zwraca None"""
        self.assertIsNone(cw.okres(cw.z_rysunku(R_PENTOMINO), 20))


if __name__ == "__main__":
    unittest.main()
