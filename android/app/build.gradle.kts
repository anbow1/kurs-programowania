// Aplikacja na Androida: WebView z aplikacją kursu z web/dist (kopiuje ją
// ../zbuduj-apk.sh do src/main/assets/kurs), działa w całości offline.
//
// Podpis: ustaw ANDROID_KEYSTORE_FILE, ANDROID_KEYSTORE_PASSWORD, ANDROID_KEY_ALIAS
// i ANDROID_KEY_PASSWORD, żeby kolejne wersje instalowały się jedna na drugiej.
// Bez nich wydanie jest podpisane kluczem debug bieżącej maszyny.

plugins {
    id("com.android.application")
}

val plikKlucza: String? = System.getenv("ANDROID_KEYSTORE_FILE")?.takeIf { it.isNotBlank() && file(it).exists() }

android {
    namespace = "io.github.anbow1.kurs"
    compileSdk = 35

    defaultConfig {
        applicationId = "io.github.anbow1.kurs"
        minSdk = 26 // Android 8; Pyodide potrzebuje i tak aktualnego Android System WebView
        targetSdk = 35
        versionCode = (System.getenv("APP_VERSION_CODE") ?: "1").toInt()
        versionName = System.getenv("APP_VERSION_NAME") ?: "1.0"
    }

    signingConfigs {
        if (plikKlucza != null) {
            create("release") {
                storeFile = file(plikKlucza)
                storePassword = System.getenv("ANDROID_KEYSTORE_PASSWORD")
                keyAlias = System.getenv("ANDROID_KEY_ALIAS")
                keyPassword = System.getenv("ANDROID_KEY_PASSWORD")
            }
        }
    }

    buildTypes {
        release {
            // Jedna mała aktywność w Javie — nie ma czego zmniejszać; aplikacja to HTML, JS i Pyodide.
            isMinifyEnabled = false
            signingConfig = signingConfigs.findByName("release") ?: signingConfigs.getByName("debug")
        }
    }

    androidResources {
        // .whl i .zip już są skompresowane; ponowna kompresja tylko spowalnia odczyt w telefonie.
        noCompress += listOf("whl", "zip", "wasm")
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
}

dependencies {
    // WebViewAssetLoader: aplikacja z assets pod adresem https, więc Web Worker i fetch działają jak na serwerze.
    implementation("androidx.webkit:webkit:1.12.1")
}
