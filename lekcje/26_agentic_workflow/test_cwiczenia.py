"""Testy lekcji 26. Uruchamiaj przez: python kurs.py sprawdz 26"""

import importlib
import os
import unittest
from collections.abc import Iterator
from contextlib import contextmanager

cw = importlib.import_module(os.environ.get("KURS_MODUL", "cwiczenia"))


@contextmanager
def oczekuj_runtime_error() -> Iterator[None]:
    """Jak assertRaises(RuntimeError), ale przepuszcza NotImplementedError (jego podklasę)."""
    try:
        yield
    except NotImplementedError:
        raise
    except RuntimeError:
        return
    raise AssertionError("oczekiwano RuntimeError, a funkcja zakończyła się bez błędu")


DIFF = """\
--- a/test_gra.py
+++ b/test_gra.py
@@ -1,6 +1,6 @@
 def test_ruch():
-    assert ruch(1) == 2
-    assert plansza_pusta()
+        assert plansza_pusta()
+@unittest.skip("naprawię później")
 def test_wynik():
-    wynik = policz()
+    wynik = policz_punkty()
"""


class TestWorkflow(unittest.TestCase):
    def test_cw1_szansa_sukcesu(self) -> None:
        """cw1: 0.95 w 20 krokach ≈ 0.358; z trzema próbami ≈ 0.9975"""
        self.assertAlmostEqual(cw.szansa_sukcesu(0.95, 20), 0.358486, places=6)
        self.assertAlmostEqual(cw.szansa_sukcesu(0.95, 20, 3), 0.997503, places=6)
        self.assertEqual(cw.szansa_sukcesu(0.5, 0), 1)

    def test_cw2_brakujace_sekcje(self) -> None:
        """cw2: brakujące i puste sekcje w ustalonej kolejności; wielkość liter bez znaczenia"""
        self.assertEqual(cw.brakujace_sekcje("cel: gra\nKryteria: testy\nWejście:"), ["Wejście", "Wyjście", "Poza zakresem"])
        pelna = "\n".join(f"  {sekcja}: coś" for sekcja in cw.SEKCJE)
        self.assertEqual(cw.brakujace_sekcje(pelna), [])
        self.assertEqual(cw.brakujace_sekcje(""), list(cw.SEKCJE))

    def test_cw3_autor_i_recenzent(self) -> None:
        """cw3: uwagi wracają do autora, trzecia wersja przechodzi"""
        dostane: list[list[str]] = []

        def autor(uwagi: list[str]) -> str:
            dostane.append(uwagi)
            return f"v{len(dostane)}"

        self.assertEqual(cw.popraw_az_dobrze(autor, lambda v: [] if v == "v3" else [f"źle {v}"]), ("v3", 3))
        self.assertEqual(dostane, [[], ["źle v1"], ["źle v2"]])

    def test_cw3_limit_prob(self) -> None:
        """cw3: wiecznie niezadowolony recenzent → RuntimeError po maks_prob"""
        with oczekuj_runtime_error():
            cw.popraw_az_dobrze(lambda uwagi: "x", lambda v: ["nie"], maks_prob=3)

    def test_cw4_kto_decyduje(self) -> None:
        """cw4: usuwanie i publikacja → człowiek przed; bez testów → człowiek po"""
        self.assertEqual(cw.kto_decyduje(False, False, True), "człowiek przed")
        self.assertEqual(cw.kto_decyduje(True, True, True), "człowiek przed")
        self.assertEqual(cw.kto_decyduje(True, False, False), "człowiek po")
        self.assertEqual(cw.kto_decyduje(True, False, True), "agent")

    def test_cw5_podejrzane_zmiany(self) -> None:
        """cw5: usunięta asercja i skip są podejrzane, samo przesunięcie asercji nie"""
        self.assertEqual(cw.podejrzane_zmiany(DIFF), ["-    assert ruch(1) == 2", '+@unittest.skip("naprawię później")'])
        self.assertEqual(cw.podejrzane_zmiany(""), [])

    def test_cw6_glosowanie(self) -> None:
        """cw6: większość wygrywa; remis, słabe poparcie i brak głosów → None"""
        self.assertEqual(cw.glosowanie(["42", "42", "41"]), "42")
        self.assertIsNone(cw.glosowanie(["a", "b"]))
        self.assertIsNone(cw.glosowanie(["a", "a", "b", "c"]))
        self.assertEqual(cw.glosowanie(["a", "a", "b", "c"], prog=0.4), "a")
        self.assertIsNone(cw.glosowanie([]))

    def test_cw7_fale(self) -> None:
        """cw7: zadania w najwcześniejszej możliwej fali, alfabetycznie"""
        self.assertEqual(
            cw.fale({"testy": ["gra"], "plan": [], "grafika": ["plan"], "gra": ["plan"]}),
            [["plan"], ["gra", "grafika"], ["testy"]],
        )
        self.assertEqual(cw.fale({}), [])

    def test_cw7_cykl(self) -> None:
        """cw7: a czeka na b, b na a → ValueError"""
        with self.assertRaises(ValueError):
            cw.fale({"a": ["b"], "b": ["a"], "c": []})

    def test_cw8_najkrotszy_czas(self) -> None:
        """cw8: najdłuższa ścieżka A–B–D = 6; zadania niezależne → najdłuższe z nich"""
        zaleznosci = {"A": [], "B": ["A"], "C": ["A"], "D": ["B", "C"]}
        self.assertEqual(cw.najkrotszy_czas({"A": 2, "B": 3, "C": 1, "D": 1}, zaleznosci), 6)
        self.assertEqual(cw.najkrotszy_czas({"x": 4, "y": 7}, {"x": [], "y": []}), 7)
        self.assertEqual(cw.najkrotszy_czas({}, {}), 0)


if __name__ == "__main__":
    unittest.main()
