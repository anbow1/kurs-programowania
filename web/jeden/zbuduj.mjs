// Cały kurs w jednym pliku HTML, otwieranym dwuklikiem, bez serwera i internetu.
//
//   python web/zbuduj.py
//   cd web && npm ci && node jeden/zbuduj.mjs      # → web/kurs-offline.html
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";
import { build } from "esbuild";

const WEB = dirname(dirname(fileURLToPath(import.meta.url)));
const DIST = join(WEB, "dist");
const CEL = join(WEB, "kurs-offline.html");
if (!existsSync(join(DIST, "kurs.json"))) throw new Error("Najpierw zbuduj aplikację: python web/zbuduj.py");

const tekst = (sciezka) => readFileSync(join(DIST, sciezka), "utf-8");
const base64 = (sciezka) => readFileSync(join(DIST, sciezka)).toString("base64");
const TYPY = { js: "text/javascript", json: "application/json", wasm: "application/wasm", zip: "application/zip", whl: "application/zip" };

const { outputFiles: [paczka] } = await build({
  entryPoints: [join(DIST, "js/app.js")], bundle: true, minify: true, format: "iife", target: "es2022", write: false, legalComments: "none",
  plugins: [{
    name: "jeden-plik",
    setup(b) {
      b.onResolve({ filter: /\/pliki\.js$/ }, ({ importer }) => (importer.startsWith(DIST) ? { path: join(WEB, "jeden/pliki.js") } : null));
      b.onResolve({ filter: /\?tekst$/ }, ({ path, resolveDir }) => ({ path: join(resolveDir, path.replace("?tekst", "")), namespace: "tekst" }));
      b.onLoad({ filter: /.*/, namespace: "tekst" }, ({ path }) => ({ contents: readFileSync(path, "utf-8"), loader: "text" }));
    },
  }],
});

const styl = tekst("styl.css").replace(/url\((czcionki\/[^)]+)\)/g, (_, plik) => `url(data:font/woff2;base64,${base64(plik)})`);
const ikona = `data:image/svg+xml;base64,${base64("ikony/ikona.svg")}`;
const osadzone = ["kurs.json", "kurs.zip", "worker.js", ...readdirSync(join(DIST, "pyodide")).sort().map((nazwa) => `pyodide/${nazwa}`)];
const dane = osadzone.map((nazwa) =>
  `<script type="text/plain" data-plik="${nazwa}" data-typ="${TYPY[nazwa.split(".").pop()] ?? "application/octet-stream"}">${gzipSync(readFileSync(join(DIST, nazwa)), { level: 9 }).toString("base64")}</script>`);
const licencje = [...readdirSync(join(DIST, "czcionki")).map((n) => `czcionki/${n}`), ...readdirSync(join(DIST, "vendor")).map((n) => `vendor/${n}`)]
  .filter((nazwa) => nazwa.endsWith(".LICENSE")).map((nazwa) => `== ${nazwa} ==\n${tekst(nazwa)}`).join("\n\n");
const skrypt = (kod) => `<script>${kod.replace(/<\/script/gi, "<\\/script").replace(/<!--/g, "<\\!--")}</script>`;

// Funkcje zamiast tekstów, bo w treści plików trafia się „$&”, które replace() by podmienił.
const zamien = (html, wzor, na) => {
  if (!wzor.test(html)) throw new Error(`index.html: nie ma już ${wzor}`);
  return html.replace(wzor, () => na);
};
let html = tekst("index.html");
html = zamien(html, / *<link rel="manifest"[^>]*>\n/, "");
html = zamien(html, / *<link rel="apple-touch-icon"[^>]*>\n/, "");
html = zamien(html, / *<link rel="preload"[^>]*>\n/, "");
html = zamien(html, /<link rel="icon"[^>]*>/, `<link rel="icon" href="${ikona}">`);
html = zamien(html, /<link rel="stylesheet"[^>]*>/, `<style>${styl}</style>`);
html = zamien(html, /<script src="vendor\/marked[^>]*><\/script>/, `<script type="text/plain" id="licencje">\nPyodide: MPL-2.0, https://github.com/pyodide/pyodide\n\n${licencje}\n</script>\n${dane.join("\n")}\n${skrypt(tekst("vendor/marked.umd.js"))}`);
html = zamien(html, /<script type="module"[^>]*><\/script>/, skrypt(paczka.text));
writeFileSync(CEL, html);
console.log(`Gotowe: ${CEL} (${(statSync(CEL).size / 1e6).toFixed(1)} MB)`);
