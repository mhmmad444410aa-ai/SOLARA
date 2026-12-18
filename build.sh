#!/bin/bash
set -euo pipefail
B=${BUILD_TOOLS:-../android-15}
J=${ANDROID_JAR:-../android-35/android.jar}
D=build
mode=${1:-test}
case "$mode" in test|unsigned) ;; *) echo "Usage: $0 [test|unsigned]" >&2; exit 2;; esac
mkdir -p "$D"
rm -rf "$D/games"
rm -f "$D"/{classes.dex,base.apk,aligned.apk,Solara.apk}
javac -source 8 -target 8 -bootclasspath "$J:$B/core-lambda-stubs.jar" -d "$D" Game.java AdGateway.java
"$B/d8" --min-api 26 --lib "$J" --output "$D" "$D"/games/solara/light/*.class
"$B/aapt" package -f -M AndroidManifest.xml -I "$J" -S res -A assets -F "$D/base.apk"
zip -jq "$D/base.apk" "$D/classes.dex"
"$B/zipalign" -f 4 "$D/base.apk" "$D/aligned.apk"
if [ "$mode" = unsigned ]; then
 "$B/zipalign" -c 4 "$D/aligned.apk"
 exit 0
fi
if [ ! -f "$D/test.jks" ]; then
 keytool -genkeypair -keystore "$D/test.jks" -storepass android -keypass android -alias local -dname CN=SolaraTest -keyalg RSA -keysize 3072 -validity 10000
fi
"$B/apksigner" sign --ks "$D/test.jks" --ks-pass pass:android --out "$D/Solara.apk" "$D/aligned.apk"
"$B/apksigner" verify --verbose "$D/Solara.apk"
"$B/zipalign" -c 4 "$D/Solara.apk"
