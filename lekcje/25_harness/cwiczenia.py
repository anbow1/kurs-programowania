# Ćwiczenia — uzupełnij miejsca z `raise NotImplementedError`.
# Sprawdzanie: python kurs.py sprawdz 25   (albo: python kurs.py obserwuj 25)
"""Lekcja 25 — miniaturowy harness."""

import fnmatch
import posixpath
from collections.abc import Callable

DECYZJE = ("deny", "ask", "allow")


# Ćwiczenie 1
def skroc_wynik(tekst: str, limit: int) -> str:
    """Skraca zbyt długi wynik narzędzia: zostawia początek i koniec, po limit // 2 znaków.

    W środku wstawia linię "\\n… pominięto N znaków …\\n". Tekst nie dłuższy niż
    limit zostaje bez zmian. (Koniec jest ważny: tam zwykle jest komunikat błędu.)

    >>> skroc_wynik("abcdefghij", 4)
    'ab\\n… pominięto 6 znaków …\\nij'
    """
    raise NotImplementedError("Do zrobienia")


# Ćwiczenie 2
def edytuj(tresc: str, stary: str, nowy: str) -> str:
    """Zamienia w treści pliku fragment `stary` na `nowy`.

    `stary` musi wystąpić dokładnie raz. W przeciwnym razie ValueError:
    - pusty stary       → "stary fragment jest pusty"
    - 0 wystąpień       → "nie znaleziono fragmentu — przeczytaj plik jeszcze raz"
    - n > 1 wystąpień   → "fragment występuje n razy — podaj więcej kontekstu"
    """
    # Podpowiedź: tresc.count(stary)
    raise NotImplementedError("Do zrobienia")


# Ćwiczenie 3
def uprawnienie(akcja: str, zasady: dict[str, list[str]]) -> str:
    """Decyzja dla akcji, np. "uruchom git push": "deny", "ask" albo "allow".

    zasady: {"deny": [wzorce], "ask": [wzorce], "allow": [wzorce]} (kluczy może brakować),
    gwiazdka we wzorcu pasuje do dowolnego tekstu. Sprawdzaj w kolejności deny, ask,
    allow; wygrywa pierwsza pasująca. Nic nie pasuje → "ask" (bezpieczny domyślny wybór).

    >>> uprawnienie("uruchom git push", {"allow": ["uruchom git *"], "ask": ["uruchom git push*"]})
    'ask'
    """
    # Podpowiedź: fnmatch.fnmatchcase(akcja, wzorzec)
    raise NotImplementedError("Do zrobienia")


# Ćwiczenie 4
def sciezka_w_projekcie(sciezka: str) -> str:
    """Upraszcza ścieżkę względną i pilnuje, żeby nie wychodziła poza projekt.

    Zwraca postać z ukośnikami "/". ValueError dla ścieżek bezwzględnych
    ("/etc/passwd", "C:\\\\Windows"), wychodzących wyżej ("../sekret", "a/../../b") i pustych.

    >>> sciezka_w_projekcie("src/../testy/./a.py")
    'testy/a.py'
    """
    # Podpowiedź: posixpath.normpath
    raise NotImplementedError("Do zrobienia")


# Ćwiczenie 5
def czy_w_kolko(akcje: list[str], ile: int = 3) -> bool:
    """Czy ostatnie `ile` akcji jest identycznych? Wtedy agent utknął i trzeba go zatrzymać.

    >>> czy_w_kolko(["czytaj a", "testy", "testy", "testy"])
    True
    """
    raise NotImplementedError("Do zrobienia")


# Ćwiczenie 6
def kompaktuj(
    historia: list[str], limit: int, streszcz: Callable[[list[str]], str], zostaw: int = 2
) -> list[str]:
    """Gdy historia ma więcej niż `limit` słów (nasze „tokeny”), zastępuje wszystko
    poza `zostaw` ostatnimi wiadomościami jednym streszczeniem: streszcz(stare).

    Historia w limicie albo nie dłuższa niż `zostaw` wiadomości → bez zmian.
    """
    # Podpowiedź: stare = historia[:-zostaw]
    raise NotImplementedError("Do zrobienia")


# Ćwiczenie 7
def harness(
    model: Callable[[list[dict]], dict],
    zadanie: str,
    narzedzia: dict[str, Callable[[str], str]],
    zasady: dict[str, list[str]],
    zapytaj: Callable[[str], bool],
    maks_krokow: int = 20,
) -> tuple[str, list[dict]]:
    """Pętla agenta z uprawnieniami. Zwraca (tekst końcowy, historia).

    historia zaczyna się od {"kto": "człowiek", "tekst": zadanie}.
    model(historia) zwraca jedno z dwojga:
      {"typ": "koniec", "tekst": "..."}
      {"typ": "narzedzie", "nazwa": "czytaj", "argument": "gra.py"}
    W każdym kroku dopisz {"kto": "model", "krok": <odpowiedź modelu>}, a po użyciu
    narzędzia {"kto": "narzedzie", "wynik": "..."}.

    Akcja do sprawdzenia uprawnień to f"{nazwa} {argument}":
      deny                       → wynik "ODMOWA: akcja zabroniona"
      ask i zapytaj(akcja) False → wynik "ODMOWA: człowiek nie wyraził zgody"
      allow albo zgoda           → wynik = narzedzia[nazwa](argument)
    Nieznane narzędzie → "BŁĄD: nie ma narzędzia <nazwa>"; wyjątek → "BŁĄD: <treść>".
    Brak końca po maks_krokow pytaniach do modelu → RuntimeError.
    """
    # Podpowiedź: użyj funkcji uprawnienie z ćwiczenia 3
    raise NotImplementedError("Do zrobienia")
