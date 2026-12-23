"""Komunikaty błędów Pythona wyjaśnione po polsku, z myślą o osobach zaczynających."""

import re


def wyjasnij(blad: BaseException) -> str:
    """Jedno–dwa zdania: co się stało i co sprawdzić. Pusty tekst, gdy nie mamy nic mądrego do dodania."""
    tresc = str(blad)
    if isinstance(blad, AssertionError):
        return _porownanie(tresc)
    if isinstance(blad, NotImplementedError):
        return "To ćwiczenie czeka na Twój kod: usuń linię z „raise NotImplementedError” i wpisz rozwiązanie."
    if isinstance(blad, ModuleNotFoundError):
        return f"Nie ma tu biblioteki „{blad.name}”. Sprawdź pisownię. W przeglądarce działa biblioteka standardowa i pandas."
    if isinstance(blad, UnboundLocalError):
        return "Zmienna jest używana w funkcji, zanim dostała wartość. Nadaj jej wartość początkową na początku funkcji."
    if isinstance(blad, NameError):
        nazwa = re.search(r"'(.+?)'", tresc)
        kogo = f"nazwy „{nazwa.group(1)}”" if nazwa else "tej nazwy"
        return f"Python nie zna {kogo}. Najczęściej to literówka, brak cudzysłowu wokół tekstu albo zmienna, która jeszcze nie dostała wartości."
    if isinstance(blad, (IndentationError, TabError)):
        return "Wcięcia się nie zgadzają. Po dwukropku (def, if, for, while) wnętrze musi być przesunięte o 4 spacje, równo w każdej linii."
    if isinstance(blad, SyntaxError):
        return _skladnia(tresc)
    if isinstance(blad, ZeroDivisionError):
        return "Dzielenie przez zero. Sprawdź, jaką wartość ma mianownik i kiedy może być zerem."
    if isinstance(blad, IndexError):
        return "Indeks poza listą. Elementy numerujemy od 0, więc lista o n elementach kończy się na n − 1."
    if isinstance(blad, KeyError):
        return f"W słowniku nie ma klucza {tresc}. Sprawdź pisownię albo użyj .get(klucz, wartość_domyślna)."
    if isinstance(blad, RecursionError):
        return "Funkcja wywołuje samą siebie bez końca. Czy przypadek bazowy na pewno zostaje osiągnięty?"
    if isinstance(blad, EOFError):
        return "input() nie działa w przeglądarce. Zamiast pytać, wpisz wartość wprost do zmiennej."
    if isinstance(blad, TypeError):
        return _typ(tresc)
    if isinstance(blad, AttributeError):
        szczegol = re.search(r"'(.+?)' object has no attribute '(.+?)'", tresc)
        if szczegol and szczegol.group(1) == "NoneType":
            return "Ta wartość to None, czyli „nic”. Pewnie wcześniejsza funkcja nie ma return."
        if szczegol:
            return f"Wartość typu {szczegol.group(1)} nie ma niczego o nazwie „{szczegol.group(2)}”. Sprawdź pisownię i typ zmiennej."
    if isinstance(blad, ValueError) and "invalid literal for int()" in tresc:
        return "Tego tekstu nie da się zamienić na liczbę całkowitą."
    if isinstance(blad, OverflowError):
        return "Wynik jest za duży dla liczby z kropką (float). Sprawdź, czy wykładnik nie rośnie bez ograniczeń."
    return ""


def _porownanie(tresc: str) -> str:
    """„6 != 4” z testu → co wyszło, a co powinno. W testach kursu wynik ucznia jest zawsze pierwszy."""
    pierwsza_linia = tresc.split("\n")[0].split(" : ")[0].split(" within ")[0]
    dopasowanie = re.fullmatch(r"(?:\w+ differ: )?(.+?) != (.+)", pierwsza_linia)
    if dopasowanie is None:
        return ""
    wynik, oczekiwany = dopasowanie.groups()
    if wynik == "None":
        return f"Twoja funkcja zwróciła None, czyli „nic”, a powinna {oczekiwany}. Czy na pewno jest w niej return?"
    return f"Wyszło: {wynik}. Powinno być: {oczekiwany}."


def _skladnia(tresc: str) -> str:
    if "expected ':'" in tresc:
        return "Brakuje dwukropka na końcu linii z def, if, else, for albo while."
    if "was never closed" in tresc:
        return "Nawias został otwarty, ale nie zamknięty."
    if "unterminated string" in tresc:
        return "Brakuje cudzysłowu zamykającego tekst."
    if "cannot assign" in tresc or "Maybe you meant '=='" in tresc:
        return "Pojedynczy = zapisuje wartość. Do porównywania służy ==."
    if "invalid decimal literal" in tresc:
        return "Nazwa nie może zaczynać się od cyfry, a mnożenie trzeba zapisać gwiazdką: 2 * x."
    if "expected an indented block" in tresc:
        return "Po dwukropku musi być wcięte wnętrze (4 spacje)."
    return "Python nie rozumie zapisu w tej linii. Sprawdź nawiasy, dwukropek, cudzysłowy oraz linię powyżej."


def _typ(tresc: str) -> str:
    if "NoneType" in tresc:
        return "Jedna z wartości to None, czyli „nic”. Pewnie jakaś funkcja nie ma return."
    if "can only concatenate str" in tresc or "unsupported operand" in tresc:
        return "Tych dwóch rodzajów wartości nie da się tak połączyć, np. tekstu z liczbą. Zamień: str(liczba), int(tekst) albo użyj f-stringa."
    if "is not callable" in tresc:
        return "Nawias () wywołuje funkcję, a to nie jest funkcja. Może brakuje znaku mnożenia: 2 * (a + b)?"
    if "positional argument" in tresc:
        return "Liczba podanych argumentów nie zgadza się z definicją funkcji."
    if "not subscriptable" in tresc:
        return "Nawias kwadratowy działa na listach, tekstach i słownikach, a ta wartość jest innego typu."
    if "not iterable" in tresc:
        return "Po tej wartości nie da się przejść pętlą. Może chodziło o range(n)?"
    return "Wartość ma inny typ, niż oczekuje to działanie. Sprawdź ją: print(type(zmienna))."
