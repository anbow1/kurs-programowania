// Skąd aplikacja bierze swoje pliki. Tu: z serwera. Wersja w jednym pliku HTML podmienia
// cały ten moduł na web/jeden/pliki.js, bo strona otwarta z dysku nie może niczego doczytać.

export const JEDEN_PLIK = false;

export const nowyWatek = () => new Worker("worker.js");

export async function wczytajKurs() {
  const odpowiedz = await fetch("kurs.json");
  if (!odpowiedz.ok) throw new Error(`HTTP ${odpowiedz.status}`);
  return odpowiedz.json();
}
