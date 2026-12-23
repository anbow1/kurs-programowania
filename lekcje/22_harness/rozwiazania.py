# ROZWIĄZANIA: to plik z rozwiązaniami wzorcowymi. Zajrzyj dopiero po własnej próbie!
"""Lekcja 22 — miniaturowy harness."""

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
    # ROZWIĄZANIE-START
    if len(tekst) <= limit:
        return tekst
    polowa = limit // 2
    pominieto = len(tekst) - 2 * polowa
    return f"{tekst[:polowa]}\n… pominięto {pominieto} znaków …\n{tekst[-polowa:]}"
    # ROZWIĄZANIE-KONIEC


# Ćwiczenie 2
def edytuj(tresc: str, stary: str, nowy: str) -> str:
    """Zamienia w treści pliku fragment `stary` na `nowy`.

    `stary` musi wystąpić dokładnie raz. W przeciwnym razie ValueError:
    - pusty stary       → "stary fragment jest pusty"
    - 0 wystąpień       → "nie znaleziono fragmentu — przeczytaj plik jeszcze raz"
    - n > 1 wystąpień   → "fragment występuje n razy — podaj więcej kontekstu"
    """
    # ROZWIĄZANIE-START: tresc.count(stary)
    if not stary:
        raise ValueError("stary fragment jest pusty")
    ile = tresc.count(stary)
    if ile == 0:
        raise ValueError("nie znaleziono fragmentu — przeczytaj plik jeszcze raz")
    if ile > 1:
        raise ValueError(f"fragment występuje {ile} razy — podaj więcej kontekstu")
    return tresc.replace(stary, nowy)
    # ROZWIĄZANIE-KONIEC


# Ćwiczenie 3
def uprawnienie(akcja: str, zasady: dict[str, list[str]]) -> str:
    """Decyzja dla akcji, np. "uruchom git push": "deny", "ask" albo "allow".

    zasady: {"deny": [wzorce], "ask": [wzorce], "allow": [wzorce]} (kluczy może brakować),
    gwiazdka we wzorcu pasuje do dowolnego tekstu. Sprawdzaj w kolejności deny, ask,
    allow; wygrywa pierwsza pasująca. Nic nie pasuje → "ask" (bezpieczny domyślny wybór).

    >>> uprawnienie("uruchom git push", {"allow": ["uruchom git *"], "ask": ["uruchom git push*"]})
    'ask'
    """
    # ROZWIĄZANIE-START: fnmatch.fnmatchcase(akcja, wzorzec)
    for decyzja in DECYZJE:
        for wzorzec in zasady.get(decyzja, []):
            if fnmatch.fnmatchcase(akcja, wzorzec):
                return decyzja
    return "ask"
    # ROZWIĄZANIE-KONIEC


# Ćwiczenie 4
def sciezka_w_projekcie(sciezka: str) -> str:
    """Upraszcza ścieżkę względną i pilnuje, żeby nie wychodziła poza projekt.

    Zwraca postać z ukośnikami "/". ValueError dla ścieżek bezwzględnych
    ("/etc/passwd", "C:\\\\Windows"), wychodzących wyżej ("../sekret", "a/../../b") i pustych.

    >>> sciezka_w_projekcie("src/../testy/./a.py")
    'testy/a.py'
    """
    # ROZWIĄZANIE-START: posixpath.normpath
    if not sciezka:
        raise ValueError("pusta ścieżka")
    czysta = sciezka.replace("\\", "/")
    if czysta.startswith("/") or ":" in czysta:
        raise ValueError(f"ścieżka bezwzględna jest niedozwolona: {sciezka}")
    czysta = posixpath.normpath(czysta)
    if czysta == ".." or czysta.startswith("../"):
        raise ValueError(f"ścieżka wychodzi poza projekt: {sciezka}")
    return czysta
    # ROZWIĄZANIE-KONIEC


# Ćwiczenie 5
def czy_w_kolko(akcje: list[str], ile: int = 3) -> bool:
    """Czy ostatnie `ile` akcji jest identycznych? Wtedy agent utknął i trzeba go zatrzymać.

    >>> czy_w_kolko(["czytaj a", "testy", "testy", "testy"])
    True
    """
    # ROZWIĄZANIE-START
    ostatnie = akcje[-ile:]
    return len(ostatnie) == ile and len(set(ostatnie)) == 1
    # ROZWIĄZANIE-KONIEC


# Ćwiczenie 6
def kompaktuj(
    historia: list[str], limit: int, streszcz: Callable[[list[str]], str], zostaw: int = 2
) -> list[str]:
    """Gdy historia ma więcej niż `limit` słów (nasze „tokeny”), zastępuje wszystko
    poza `zostaw` ostatnimi wiadomościami jednym streszczeniem: streszcz(stare).

    Historia w limicie albo nie dłuższa niż `zostaw` wiadomości → bez zmian.
    """
    # ROZWIĄZANIE-START: stare = historia[:-zostaw]
    tokeny = sum(len(wiadomosc.split()) for wiadomosc in historia)
    if tokeny <= limit or len(historia) <= zostaw:
        return historia
    granica = len(historia) - zostaw
    return [streszcz(historia[:granica]), *historia[granica:]]
    # ROZWIĄZANIE-KONIEC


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
    # ROZWIĄZANIE-START: użyj funkcji uprawnienie z ćwiczenia 3
    historia: list[dict] = [{"kto": "człowiek", "tekst": zadanie}]

    def wykonaj(nazwa: str, argument: str) -> str:
        if nazwa not in narzedzia:
            return f"BŁĄD: nie ma narzędzia {nazwa}"
        akcja = f"{nazwa} {argument}"
        decyzja = uprawnienie(akcja, zasady)
        if decyzja == "deny":
            return "ODMOWA: akcja zabroniona"
        if decyzja == "ask" and not zapytaj(akcja):
            return "ODMOWA: człowiek nie wyraził zgody"
        try:
            return narzedzia[nazwa](argument)
        except Exception as blad:  # błąd narzędzia to informacja dla modelu, nie koniec programu
            return f"BŁĄD: {blad}"

    for _ in range(maks_krokow):
        krok = model(historia)
        historia.append({"kto": "model", "krok": krok})
        if krok["typ"] == "koniec":
            return krok["tekst"], historia
        historia.append({"kto": "narzedzie", "wynik": wykonaj(krok["nazwa"], krok["argument"])})
    raise RuntimeError(f"agent nie skończył w {maks_krokow} krokach")
    # ROZWIĄZANIE-KONIEC
