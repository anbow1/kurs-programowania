"""Kurs w Firefoksie: strona z serwera i plik offline otwarty z dysku.

    python web/zbuduj.py && node web/jeden/zbuduj.mjs
    pip install selenium && python web/test_firefox.py
"""

from __future__ import annotations

import functools
import http.server
import json
import os
import sys
import threading
from pathlib import Path

from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.common.keys import Keys
from selenium.webdriver.support.ui import WebDriverWait

WEB = Path(__file__).resolve().parent
KURS = json.loads((WEB / "dist" / "kurs.json").read_text(encoding="utf-8"))


class Cichy(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *_: object) -> None:
        pass


def przegladarka(bez_sieci: bool) -> webdriver.Firefox:
    opcje = webdriver.FirefoxOptions()
    opcje.add_argument("-headless")
    if os.environ.get("FIREFOX_PATH"):
        opcje.binary_location = os.environ["FIREFOX_PATH"]
    # Bez sieci: każde połączenie idzie przez nieistniejące proxy. Z serwerem: wprost, bez proxy z systemu.
    opcje.set_preference("network.proxy.type", 1 if bez_sieci else 0)
    if bez_sieci:
        for nazwa in ("http", "ssl"):
            opcje.set_preference(f"network.proxy.{nazwa}", "127.0.0.1")
            opcje.set_preference(f"network.proxy.{nazwa}_port", 9)
    usluga = webdriver.FirefoxService(executable_path=os.environ.get("GECKODRIVER_PATH"))
    return webdriver.Firefox(options=opcje, service=usluga)


def sprawdz_kurs(adres: str, opis: str, bez_sieci: bool) -> None:
    firefox = przegladarka(bez_sieci)
    try:
        czekaj = WebDriverWait(firefox, 90)

        def element(selektor: str):
            return czekaj.until(lambda f: f.find_element(By.CSS_SELECTOR, selektor), f"{opis}: brak {selektor}")

        def przycisk(nazwa: str) -> None:
            element("main")
            firefox.find_element(By.XPATH, f"//button[normalize-space()='{nazwa}']").click()

        firefox.get(adres)
        element(".mapa a")
        for slug in ("pierwsze_kroki", "sql", "pandas"):
            lekcja = next(k for k in KURS["lekcje"] if k["slug"] == slug)
            firefox.execute_script("location.hash = arguments[0]", f"#/lekcja/{lekcja['kod']}/cwiczenia/1")
            czekaj.until(lambda f: f.find_element(By.CSS_SELECTOR, ".pasek .tytul").text.startswith(f"{lekcja['numer']}."))
            # Prawdziwe wklejenie przez schowek: przy pisaniu edytor sam dodaje wcięcia i nawiasy.
            firefox.execute_script(
                "const p = document.createElement('textarea'); p.id = 'schowek'; p.value = arguments[0]; document.body.prepend(p);",
                lekcja["cwiczenia"]["kroki"][0]["rozwiazanie"],
            )
            schowek = element("#schowek")
            schowek.send_keys(Keys.CONTROL, "a")
            schowek.send_keys(Keys.CONTROL, "x")
            firefox.execute_script("arguments[0].remove()", schowek)
            edytor = element(".edytor-ramka .cm-content")
            edytor.click()
            edytor.send_keys(Keys.CONTROL, "a")
            edytor.send_keys(Keys.CONTROL, "v")
            przycisk("Sprawdź")
            werdykt = element(".werdykt, .blad-karta")
            if "ok" not in werdykt.get_attribute("class").split():
                raise SystemExit(f"✘ {opis}: ćwiczenie z lekcji {slug}: {werdykt.text}\nW edytorze:\n{edytor.text}")
            print(f"✔ {opis}: ćwiczenie z lekcji {slug} zaliczone", flush=True)
        firefox.get(adres)
        firefox.refresh()
        punkty = element(".punkty").text
        if punkty.startswith("0 "):
            raise SystemExit(f"✘ {opis}: postęp zniknął po ponownym otwarciu")
        print(f"✔ {opis}: postęp przetrwał ponowne otwarcie ({punkty})", flush=True)
    finally:
        firefox.quit()


def main() -> int:
    serwer = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Cichy, directory=str(WEB / "dist")))
    threading.Thread(target=serwer.serve_forever, daemon=True).start()
    sprawdz_kurs(f"http://127.0.0.1:{serwer.server_port}/", "Firefox, strona", bez_sieci=False)
    sprawdz_kurs((WEB / "kurs-offline.html").as_uri(), "Firefox, plik z dysku", bez_sieci=True)
    return 0


if __name__ == "__main__":
    sys.exit(main())
