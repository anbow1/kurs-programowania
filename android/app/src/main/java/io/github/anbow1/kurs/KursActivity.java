package io.github.anbow1.kurs;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;

import androidx.webkit.WebViewAssetLoader;

import java.io.IOException;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;

/**
 * Kurs programowania w WebView. Aplikacja z assets/kurs jest serwowana pod
 * wirtualnym adresem https (WebViewAssetLoader), więc Web Worker z Pythonem
 * (Pyodide), fetch i localStorage działają jak na zwykłym serwerze — w całości
 * offline, bez żadnych uprawnień.
 */
public class KursActivity extends Activity {

    private static final String DOMENA = WebViewAssetLoader.DEFAULT_DOMAIN;
    private static final String START = "https://" + DOMENA + "/assets/kurs/index.html";
    private static final int WYBOR_PLIKU = 1;
    private static final int ZAPIS_PLIKU = 2;

    private WebView web;
    private ValueCallback<Uri[]> oczekujacyWybor;
    private String trescDoZapisu;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        final WebViewAssetLoader ladowacz = new WebViewAssetLoader.Builder()
                .addPathHandler("/assets/", new AssetyZTypami(new WebViewAssetLoader.AssetsPathHandler(this)))
                .build();

        web = new WebView(this);
        WebSettings ustawienia = web.getSettings();
        ustawienia.setJavaScriptEnabled(true);
        ustawienia.setDomStorageEnabled(true); // postęp i kod ucznia żyją w localStorage
        ustawienia.setAllowFileAccess(false);
        ustawienia.setAllowContentAccess(false);
        web.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView widok, WebResourceRequest zadanie) {
                return ladowacz.shouldInterceptRequest(zadanie.getUrl());
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView widok, WebResourceRequest zadanie) {
                Uri adres = zadanie.getUrl();
                if (DOMENA.equals(adres.getHost())) return false;
                // Linki do dokumentacji w teorii otwieramy w przeglądarce telefonu, nie w kursie.
                try {
                    startActivity(new Intent(Intent.ACTION_VIEW, adres));
                } catch (ActivityNotFoundException brak) {
                    Toast.makeText(KursActivity.this, "Brak aplikacji do otwarcia linku", Toast.LENGTH_SHORT).show();
                }
                return true;
            }
        });
        // WebChromeClient włącza confirm() (np. "Pokaż rozwiązanie?") i wybór pliku przy imporcie postępu.
        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onShowFileChooser(WebView widok, ValueCallback<Uri[]> wynik, FileChooserParams parametry) {
                if (oczekujacyWybor != null) oczekujacyWybor.onReceiveValue(null);
                oczekujacyWybor = wynik;
                try {
                    startActivityForResult(parametry.createIntent(), WYBOR_PLIKU);
                } catch (ActivityNotFoundException brak) {
                    oczekujacyWybor = null;
                    return false;
                }
                return true;
            }
        });
        web.addJavascriptInterface(new MostPlikow(), "KursAndroid");
        setContentView(web);
        if (savedInstanceState == null) web.loadUrl(START);
        else web.restoreState(savedInstanceState);
    }

    /** Zapis plików z aplikacji (eksport postępu, cwiczenia.py): WebView nie pobiera adresów blob:. */
    private final class MostPlikow {
        @JavascriptInterface
        public void zapiszPlik(String nazwa, String typ, String tresc) {
            runOnUiThread(() -> {
                trescDoZapisu = tresc;
                Intent zapis = new Intent(Intent.ACTION_CREATE_DOCUMENT)
                        .addCategory(Intent.CATEGORY_OPENABLE)
                        .setType(typ)
                        .putExtra(Intent.EXTRA_TITLE, nazwa);
                try {
                    startActivityForResult(zapis, ZAPIS_PLIKU);
                } catch (ActivityNotFoundException brak) {
                    trescDoZapisu = null;
                    Toast.makeText(KursActivity.this, "Brak aplikacji do zapisu plików", Toast.LENGTH_LONG).show();
                }
            });
        }
    }

    @Override
    protected void onActivityResult(int kod, int wynik, Intent dane) {
        super.onActivityResult(kod, wynik, dane);
        if (kod == WYBOR_PLIKU && oczekujacyWybor != null) {
            oczekujacyWybor.onReceiveValue(WebChromeClient.FileChooserParams.parseResult(wynik, dane));
            oczekujacyWybor = null;
        } else if (kod == ZAPIS_PLIKU) {
            String tresc = trescDoZapisu;
            trescDoZapisu = null;
            if (wynik != RESULT_OK || dane == null || dane.getData() == null || tresc == null) return;
            try (OutputStream wyjscie = getContentResolver().openOutputStream(dane.getData())) {
                if (wyjscie == null) throw new IOException("brak strumienia do zapisu");
                wyjscie.write(tresc.getBytes(StandardCharsets.UTF_8));
                Toast.makeText(this, "Zapisano plik", Toast.LENGTH_SHORT).show();
            } catch (IOException blad) {
                Toast.makeText(this, "Nie udało się zapisać: " + blad.getMessage(), Toast.LENGTH_LONG).show();
            }
        }
    }

    /** Wstecz cofa w obrębie kursu (lekcja → lista), a z listy lekcji wychodzi z aplikacji. */
    @Override
    @SuppressWarnings("deprecation")
    public void onBackPressed() {
        if (web.canGoBack()) web.goBack();
        else super.onBackPressed();
    }

    @Override
    protected void onPause() {
        web.onPause();
        super.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        web.onResume();
    }

    @Override
    protected void onSaveInstanceState(Bundle stan) {
        super.onSaveInstanceState(stan);
        web.saveState(stan);
    }

    @Override
    protected void onDestroy() {
        web.destroy();
        super.onDestroy();
    }

    /**
     * Poprawne typy MIME dla plików, których Android nie zna. Pyodide kompiluje
     * pyodide.asm.wasm strumieniowo tylko przy typie application/wasm.
     */
    private static final class AssetyZTypami implements WebViewAssetLoader.PathHandler {
        private final WebViewAssetLoader.PathHandler assety;

        AssetyZTypami(WebViewAssetLoader.PathHandler assety) {
            this.assety = assety;
        }

        @Override
        public WebResourceResponse handle(String sciezka) {
            WebResourceResponse odpowiedz = assety.handle(sciezka);
            String typ = typDla(sciezka);
            if (odpowiedz != null && typ != null) odpowiedz.setMimeType(typ);
            return odpowiedz;
        }

        private static String typDla(String sciezka) {
            if (sciezka.endsWith(".wasm")) return "application/wasm";
            if (sciezka.endsWith(".js") || sciezka.endsWith(".mjs")) return "text/javascript";
            if (sciezka.endsWith(".json")) return "application/json";
            if (sciezka.endsWith(".webmanifest")) return "application/manifest+json";
            if (sciezka.endsWith(".whl") || sciezka.endsWith(".zip")) return "application/zip";
            if (sciezka.endsWith(".css")) return "text/css";
            if (sciezka.endsWith(".svg")) return "image/svg+xml";
            return null;
        }
    }
}
