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
export BUILD_TOOLS="$B" ANDROID_JAR="$J"
python3 huawei_deps.py
cp_hms=$(cat build/h/jars)
IFS=: read -ra libs <<< "$cp_hms"
mkdir -p "$D/classes"
java com.sun.tools.javac.Main -source 8 -target 8 -bootclasspath "$J:$B/core-lambda-stubs.jar" -classpath "$cp_hms" -d "$D/classes" Game.java AdGateway.java HuaweiAds.java $(find build/h/gen -name R.java)
"$B/d8" --min-api 26 --lib "$J" --output "$D" "${libs[@]}" $(find "$D/classes" -name '*.class')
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
