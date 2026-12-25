"""Testy lekcji 25. Uruchamiaj przez: python kurs.py sprawdz 25

Model jest atrapą: odtwarza zaplanowane kroki, więc nie potrzeba konta ani internetu.
"""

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


class TestCzesci(unittest.TestCase):
    def test_cw1_skroc_wynik(self) -> None:
        """cw1: zostaje początek i koniec; krótki tekst bez zmian"""
        self.assertEqual(cw.skroc_wynik("abcdefghij", 4), "ab\n… pominięto 6 znaków …\nij")
        self.assertEqual(cw.skroc_wynik("abcd", 4), "abcd")

    def test_cw2_edytuj(self) -> None:
        """cw2: jedno wystąpienie zostaje zamienione, reszta bez zmian"""
        self.assertEqual(cw.edytuj("a = 1\nb = 2\n", "b = 2", "b = 3"), "a = 1\nb = 3\n")

    def test_cw2_odmowy(self) -> None:
        """cw2: zero, wiele wystąpień i pusty fragment → ValueError z wyjaśnieniem"""
        for stary, fragment_komunikatu in (("c", "nie znaleziono"), ("x", "2 razy"), ("", "pusty")):
            with self.assertRaises(ValueError) as kontekst:
                cw.edytuj("x x", stary, "y")
            self.assertIn(fragment_komunikatu, str(kontekst.exception))

    def test_cw3_kolejnosc_regul(self) -> None:
        """cw3: deny wygrywa z ask, ask z allow, brak reguły → ask"""
        zasady = {"allow": ["uruchom git *", "czytaj *"], "ask": ["uruchom git push*"], "deny": ["*--force*", "czytaj .env"]}
        self.assertEqual(cw.uprawnienie("uruchom git status", zasady), "allow")
        self.assertEqual(cw.uprawnienie("uruchom git push", zasady), "ask")
        self.assertEqual(cw.uprawnienie("uruchom git push --force", zasady), "deny")
        self.assertEqual(cw.uprawnienie("czytaj .env", zasady), "deny")
        self.assertEqual(cw.uprawnienie("uruchom rm plik", zasady), "ask")
        self.assertEqual(cw.uprawnienie("cokolwiek", {}), "ask")

    def test_cw4_sciezki_dozwolone(self) -> None:
        """cw4: upraszcza ścieżki wewnątrz projektu"""
        self.assertEqual(cw.sciezka_w_projekcie("src/../testy/./a.py"), "testy/a.py")
        self.assertEqual(cw.sciezka_w_projekcie("src\\gra.py"), "src/gra.py")
        self.assertEqual(cw.sciezka_w_projekcie("..plik.txt"), "..plik.txt")

    def test_cw4_sciezki_zabronione(self) -> None:
        """cw4: bezwzględne, wychodzące wyżej i puste → ValueError"""
        for zla in ("/etc/passwd", "C:\\Windows\\x", "../sekret", "a/../../b", "..", ""):
            with self.assertRaises(ValueError, msg=zla):
                cw.sciezka_w_projekcie(zla)

    def test_cw5_czy_w_kolko(self) -> None:
        """cw5: trzy takie same z rzędu → True; za krótka historia albo przerwa → False"""
        self.assertIs(cw.czy_w_kolko(["a", "t", "t", "t"]), True)
        self.assertIs(cw.czy_w_kolko(["t", "t"]), False)
        self.assertIs(cw.czy_w_kolko(["t", "t", "a", "t"]), False)
        self.assertIs(cw.czy_w_kolko(["t", "t"], ile=2), True)

    def test_cw6_kompaktuj(self) -> None:
        """cw6: powyżej limitu stare wiadomości zamieniają się w jedno streszczenie"""
        historia = ["jeden dwa trzy", "cztery pięć", "sześć", "siedem"]
        wynik = cw.kompaktuj(historia, 5, lambda stare: f"streszczenie {len(stare)}")
        self.assertEqual(wynik, ["streszczenie 2", "sześć", "siedem"])

    def test_cw6_bez_zmian(self) -> None:
        """cw6: w limicie albo przy zbyt krótkiej historii nic się nie dzieje"""
        self.assertEqual(cw.kompaktuj(["a", "b", "c"], 5, lambda s: "?"), ["a", "b", "c"])
        self.assertEqual(cw.kompaktuj(["a b c", "d e f"], 2, lambda s: "?"), ["a b c", "d e f"])


def krok(nazwa: str, argument: str) -> dict:
    return {"typ": "narzedzie", "nazwa": nazwa, "argument": argument}


KONIEC = {"typ": "koniec", "tekst": "Gotowe"}


def atrapa(kroki: list[dict]):
    kolejne = iter(kroki)
    return lambda historia: next(kolejne)


class TestPetli(unittest.TestCase):
    ZASADY = {"allow": ["czytaj *"], "deny": ["czytaj .env"]}

    def setUp(self) -> None:
        self.pliki = {"gra.py": "print(1)", ".env": "HASLO=1"}
        self.narzedzia = {"czytaj": self.pliki.__getitem__, "usun": lambda nazwa: self.pliki.pop(nazwa) and "usunięto"}

    def wyniki(self, historia: list[dict]) -> list[str]:
        return [wpis["wynik"] for wpis in historia if wpis["kto"] == "narzedzie"]

    def test_cw7_narzedzie_i_koniec(self) -> None:
        """cw7: dozwolone narzędzie działa, a historia ma cztery wpisy"""
        tekst, historia = cw.harness(atrapa([krok("czytaj", "gra.py"), KONIEC]), "popraw", self.narzedzia, self.ZASADY, lambda a: False)
        self.assertEqual(tekst, "Gotowe")
        self.assertEqual(historia, [
            {"kto": "człowiek", "tekst": "popraw"},
            {"kto": "model", "krok": krok("czytaj", "gra.py")},
            {"kto": "narzedzie", "wynik": "print(1)"},
            {"kto": "model", "krok": KONIEC},
        ])

    def test_cw7_uprawnienia(self) -> None:
        """cw7: deny blokuje bez pytania, ask bez zgody nic nie usuwa, ze zgodą usuwa"""
        pytania: list[str] = []
        _, historia = cw.harness(
            atrapa([krok("czytaj", ".env"), krok("usun", "gra.py"), KONIEC]), "x", self.narzedzia, self.ZASADY,
            lambda akcja: pytania.append(akcja) is not None,
        )
        self.assertEqual(self.wyniki(historia), ["ODMOWA: akcja zabroniona", "ODMOWA: człowiek nie wyraził zgody"])
        self.assertEqual(pytania, ["usun gra.py"])
        self.assertIn("gra.py", self.pliki)
        cw.harness(atrapa([krok("usun", "gra.py"), KONIEC]), "x", self.narzedzia, self.ZASADY, lambda akcja: True)
        self.assertNotIn("gra.py", self.pliki)

    def test_cw7_bledy_trafiaja_do_modelu(self) -> None:
        """cw7: nieznane narzędzie i wyjątek stają się wynikiem, pętla działa dalej"""
        zasady = {"allow": ["*"]}
        tekst, historia = cw.harness(atrapa([krok("lataj", "x"), krok("czytaj", "brak.py"), KONIEC]), "x", self.narzedzia, zasady, lambda a: True)
        self.assertEqual(tekst, "Gotowe")
        wyniki = self.wyniki(historia)
        self.assertEqual(wyniki[0], "BŁĄD: nie ma narzędzia lataj")
        self.assertTrue(wyniki[1].startswith("BŁĄD:"))

    def test_cw7_limit_krokow(self) -> None:
        """cw7: agent, który nie kończy, zostaje zatrzymany"""
        with oczekuj_runtime_error():
            cw.harness(lambda historia: krok("czytaj", "gra.py"), "x", self.narzedzia, self.ZASADY, lambda a: True, maks_krokow=5)


if __name__ == "__main__":
    unittest.main()
