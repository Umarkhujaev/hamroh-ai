#!/bin/bash
# HAMROH AI — Android APK yig'ish (Gradle'siz).
# Kerak: aapt, javac (JDK 17+), dalvik-exchange (dx), zipalign, apksigner, android-sdk-platform-23.
# Imzo kaliti repoga kiritilmaydi: KEYSTORE va KS_PASS muhit o'zgaruvchilari orqali beriladi.
set -e
SDK=${ANDROID_SDK:-/usr/lib/android-sdk}; AJ=$SDK/platforms/android-23/android.jar
KEYSTORE=${KEYSTORE:-hamroh.keystore}
: "${KS_PASS:?KS_PASS muhit o'zgaruvchisini kiriting (imzo kaliti paroli)}"
rm -rf gen obj bin && mkdir -p gen obj bin
aapt package -f -m -J gen -M AndroidManifest.xml -S res -I $AJ
javac -nowarn --release 8 -classpath $AJ -d obj src/uz/hamroh/ai/*.java gen/uz/hamroh/ai/R.java 2>&1 | grep -v "warning" || true
dalvik-exchange --dex --output=bin/classes.dex obj
aapt package -f -M AndroidManifest.xml -S res -A assets -I $AJ -F bin/unsigned.apk -0 mp3 -0 jpg -0 woff2 -0 png
(cd bin && aapt add unsigned.apk classes.dex >/dev/null)
zipalign -f 4 bin/unsigned.apk bin/aligned.apk
[ -f "$KEYSTORE" ] || keytool -genkeypair -keystore "$KEYSTORE" -alias hamroh -keyalg RSA -keysize 2048 -validity 10000 -storepass "$KS_PASS" -keypass "$KS_PASS" -dname "CN=HAMROH AI, O=HAMROH, C=UZ" >/dev/null 2>&1
apksigner sign --ks "$KEYSTORE" --ks-key-alias hamroh --ks-pass env:KS_PASS --key-pass env:KS_PASS --min-sdk-version 21 --out bin/HAMROH-AI.apk bin/aligned.apk
apksigner verify --verbose bin/HAMROH-AI.apk | head -5
ls -la bin/HAMROH-AI.apk
