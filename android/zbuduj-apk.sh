#!/usr/bin/env bash
# Buduje aplikację webową (web/zbuduj.py), wkłada ją do assets i składa APK do android/out/kurs-programowania.apk.
# Wymaga Pythona 3.10+, JDK 17, Gradle i Android SDK (ANDROID_HOME albo sdk.dir w android/local.properties).
# Tylko bash; na Windows uruchom z Git Bash albo WSL.
set -euo pipefail

korzen="$(cd "$(dirname "$0")/.." && pwd)"
android="$korzen/android"

echo "── aplikacja webowa"
python3 "$korzen/web/zbuduj.py" "$@"
cel="$android/app/src/main/assets/kurs"
rm -rf "$cel"
mkdir -p "$cel"
cp -R "$korzen/web/dist/." "$cel/"

echo "── Android: assembleRelease"
cd "$android"
if [ -x ./gradlew ]; then ./gradlew --no-daemon assembleRelease; else gradle --no-daemon assembleRelease; fi

mkdir -p out
cp app/build/outputs/apk/release/app-release.apk out/kurs-programowania.apk
ls -l out/*.apk
