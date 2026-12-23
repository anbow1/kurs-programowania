// Edytor kodu (CodeMirror 6) w jednym pliku. Źródło dla aplikacja/vendor/edytor.js:
//   cd web && npm ci && npm run edytor
import { acceptCompletion, autocompletion, closeBrackets, closeBracketsKeymap, completionKeymap } from "@codemirror/autocomplete";
import { defaultKeymap, history, historyKeymap, indentWithTab } from "@codemirror/commands";
import { python, pythonLanguage } from "@codemirror/lang-python";
import { sql, SQLite } from "@codemirror/lang-sql";
import { bracketMatching, HighlightStyle, indentOnInput, indentUnit, syntaxHighlighting } from "@codemirror/language";
import { Compartment, EditorState, Prec, StateEffect, StateField } from "@codemirror/state";
import { Decoration, drawSelection, EditorView, highlightActiveLine, highlightActiveLineGutter, keymap, lineNumbers } from "@codemirror/view";
import { highlightCode, tags as t } from "@lezer/highlight";
import { StyleModule } from "style-mod";

// Kolory biorą się ze zmiennych CSS strony, więc edytor sam podąża za jasnym i ciemnym motywem.
const kolory = HighlightStyle.define([
  { tag: [t.keyword, t.operatorKeyword, t.modifier], color: "var(--k-slowo)", fontWeight: "600" },
  { tag: [t.function(t.variableName), t.function(t.definition(t.variableName)), t.definition(t.className)], color: "var(--k-funkcja)" },
  { tag: [t.string, t.special(t.string)], color: "var(--k-tekst)" },
  { tag: [t.number, t.bool, t.null], color: "var(--k-liczba)" },
  { tag: t.comment, color: "var(--k-komentarz)", fontStyle: "italic" },
  { tag: t.invalid, color: "var(--blad)" },
]);

const wyglad = EditorView.theme({
  "&": { color: "var(--k-kod)", backgroundColor: "var(--k-tlo)", fontSize: "var(--k-rozmiar, 15px)", height: "100%" },
  ".cm-content": { fontFamily: "var(--czcionka-kod)", fontVariantLigatures: "none", caretColor: "var(--akcent)", padding: "12px 0" },
  ".cm-scroller": { fontFamily: "var(--czcionka-kod)", lineHeight: "1.6", overflow: "auto" },
  ".cm-gutters": { backgroundColor: "var(--k-tlo)", color: "var(--k-komentarz)", border: "0" },
  ".cm-activeLine, .cm-activeLineGutter": { backgroundColor: "var(--k-linia)" },
  ".cm-cursor": { borderLeftColor: "var(--akcent)", borderLeftWidth: "2px" },
  "&.cm-focused": { outline: "none" },
  "&.cm-focused .cm-selectionBackground, .cm-selectionBackground": { background: "var(--k-zaznaczenie) !important" },
  ".cm-matchingBracket": { backgroundColor: "var(--k-zaznaczenie) !important", outline: "1px solid var(--akcent)" },
  ".cm-tooltip": { backgroundColor: "var(--karta)", color: "var(--tekst)", border: "1px solid var(--linia)", borderRadius: "8px" },
  ".cm-tooltip-autocomplete ul li[aria-selected]": { backgroundColor: "var(--akcent)", color: "var(--na-akcencie)" },
  ".cm-linia-bledu": { backgroundColor: "var(--blad-tlo)" },
  ".cm-linia-kroku": { backgroundColor: "var(--marker)" },
});

const zaznaczLinie = StateEffect.define();
const zaznaczenie = StateField.define({
  create: () => Decoration.none,
  update(dekoracje, transakcja) {
    let wynik = transakcja.docChanged ? Decoration.none : dekoracje;
    for (const efekt of transakcja.effects) {
      if (!efekt.is(zaznaczLinie)) continue;
      const { numer, klasa } = efekt.value;
      const doc = transakcja.state.doc;
      wynik = numer >= 1 && numer <= doc.lines ? Decoration.set([Decoration.line({ class: klasa }).range(doc.line(numer).from)]) : Decoration.none;
    }
    return wynik;
  },
  provide: (pole) => EditorView.decorations.from(pole),
});

export function utworzEdytor({ rodzic, kod, jezyk = "python", numeryLinii = true, etykieta = "Kod", naZmiane = () => {}, naUruchom = () => {}, naSprawdz = null }) {
  const tylkoOdczyt = new Compartment();
  const widok = new EditorView({
    parent: rodzic,
    state: EditorState.create({
      doc: kod,
      extensions: [
        numeryLinii ? [lineNumbers(), highlightActiveLineGutter(), highlightActiveLine()] : [],
        history(), drawSelection(), indentOnInput(), bracketMatching(), closeBrackets(),
        // Podpowiedź wybiera Tab, bo Enter ma zawsze znaczyć „nowa linia”.
        autocompletion({ activateOnTypingDelay: 250, defaultKeymap: false }),
        Prec.high(keymap.of([{ key: "Tab", run: acceptCompletion }, ...completionKeymap.filter((skrot) => skrot.key !== "Enter")])),
        indentUnit.of("    "), EditorState.tabSize.of(4),
        jezyk === "sql" ? sql({ dialect: SQLite }) : python(),
        syntaxHighlighting(kolory), wyglad, zaznaczenie,
        Prec.highest(keymap.of([
          { key: "Mod-Enter", run: () => { (naSprawdz || naUruchom)(); return true; } },
          { key: "Shift-Enter", run: () => { naUruchom(); return true; } },
        ])),
        keymap.of([...closeBracketsKeymap, ...defaultKeymap, ...historyKeymap, indentWithTab]),
        EditorView.contentAttributes.of({ "aria-label": etykieta, autocapitalize: "off", autocorrect: "off", spellcheck: "false" }),
        tylkoOdczyt.of([]),
        EditorView.updateListener.of((zmiana) => { if (zmiana.docChanged) naZmiane(zmiana.state.doc.toString()); }),
      ],
    }),
  });
  return {
    widok,
    kod: () => widok.state.doc.toString(),
    ustaw: (tekst) => widok.dispatch({ changes: { from: 0, to: widok.state.doc.length, insert: tekst } }),
    wstaw: (tekst) => { widok.dispatch(widok.state.replaceSelection(tekst)); widok.focus(); },
    zaznacz: (numer, klasa = "cm-linia-bledu") => widok.dispatch({ effects: zaznaczLinie.of({ numer: numer || 0, klasa }) }),
    pokazLinie: (numer) => widok.dispatch({ effects: EditorView.scrollIntoView(widok.state.doc.line(Math.min(numer, widok.state.doc.lines)).from, { y: "center" }) }),
    skup: () => widok.focus(),
    usun: () => widok.destroy(),
  };
}

/** Pokolorowany kod do samego czytania (bez edytora). */
export function koloruj(kod, jezyk = "python") {
  if (kolory.module) StyleModule.mount(document, kolory.module);
  const wynik = document.createDocumentFragment();
  const parser = jezyk === "sql" ? SQLite.language.parser : pythonLanguage.parser;
  highlightCode(kod, parser.parse(kod), kolory, (tekst, klasy) => {
    const kawalek = document.createElement("span");
    if (klasy) kawalek.className = klasy;
    kawalek.textContent = tekst;
    wynik.append(kawalek);
  }, () => wynik.append("\n"));
  return wynik;
}
