#!/bin/sh
# امضای APK با کلید ثابت (از GitHub Secrets)
set -e
if [ -z "$KEYSTORE_BASE64" ]; then
  echo "::warning::Signing secrets are not set; APK keeps the temporary debug signature"
  exit 0
fi
echo "$KEYSTORE_BASE64" | base64 -d > "$RUNNER_TEMP/release.p12"
BT=$(ls -d "$ANDROID_HOME"/build-tools/* | sort -V | tail -1)
APK=android/app/build/outputs/apk/debug/app-debug.apk
"$BT/apksigner" sign --ks "$RUNNER_TEMP/release.p12" --ks-type pkcs12 --ks-key-alias havashenas --ks-pass env:KEYSTORE_PASSWORD --key-pass env:KEYSTORE_PASSWORD "$APK"
"$BT/apksigner" verify --print-certs "$APK"
