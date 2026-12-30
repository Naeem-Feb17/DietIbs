#!/usr/bin/env bash
# Run via npm run build:apk so the bundled web assets are up to date.
set -euo pipefail
cd "$(dirname "$0")/.."
sdk="${ANDROID_HOME:-${ANDROID_SDK_ROOT:-}}"
tools="$sdk/build-tools/36.0.0"
platform="$sdk/platforms/android-36/android.jar"
if [[ -z "$sdk" || ! -x "$tools/aapt2" || ! -f "$platform" ]]; then
  echo "Set ANDROID_HOME to an SDK with Android Platform 36 and Build Tools 36.0.0." >&2
  exit 1
fi
test -s dist-static/index.html
umask 077
mkdir -p android/build
work=$(mktemp -d android/build/work.XXXXXX)
trap 'rm -rf -- "$work"' EXIT
mkdir -p "$work"/{classes,dex,res/drawable-nodpi}
cp -R android/res/. "$work/res"
cp public/icon-192.png "$work/res/drawable-nodpi/leaf.png"
"$tools/aapt2" compile --dir "$work/res" -o "$work/res.zip"
"$tools/aapt2" link --manifest android/AndroidManifest.xml -I "$platform" \
  -A dist-static -o "$work/base.apk" "$work/res.zip"
java -m jdk.compiler/com.sun.tools.javac.Main -source 17 -target 17 -encoding UTF-8 \
  -classpath "$platform" -d "$work/classes" android/src/*.java
"$tools/d8" --release --min-api 26 --lib "$platform" --output "$work/dex" \
  "$work/classes/io/github/naeemfeb17/stillwell/"*.class
zip -q -j "$work/base.apk" "$work/dex/classes.dex"
"$tools/zipalign" -f 4 "$work/base.apk" "$work/aligned.apk"

# A stable, private signing identity allows in-place updates to retain local logs.
keys="${STILLWELL_SIGNING_DIR:-$HOME/.local/share/stillwell/signing}"
mkdir -p "$keys"
if [[ ! -e "$keys/stillwell.p12" && ! -e "$keys/password" ]]; then
  node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))" > "$keys/password"
  keytool -genkeypair -storetype PKCS12 -keystore "$keys/stillwell.p12" \
    -storepass:file "$keys/password" -alias stillwell -dname "CN=Stillwell Android" \
    -keyalg RSA -keysize 3072 -validity 10000
fi
"$tools/apksigner" sign --ks "$keys/stillwell.p12" --ks-key-alias stillwell \
  --ks-pass "file:$keys/password" --v4-signing-enabled false \
  --out "$work/Stillwell.apk" "$work/aligned.apk"
"$tools/apksigner" verify --verbose --print-certs "$work/Stillwell.apk"
"$tools/zipalign" -c 4 "$work/Stillwell.apk"
mv "$work/Stillwell.apk" android/build/Stillwell.apk
echo "Signed android/build/Stillwell.apk"
