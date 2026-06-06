#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
SRC="$ROOT/assets/splash.png"
IOS_DEST="$ROOT/ios/SipLocalMobile/Images.xcassets/Splash.imageset/splash.png"
ANDROID_DIR="$ROOT/android/app/src/main/res/drawable-nodpi"
ANDROID_DEST="$ANDROID_DIR/splash_image.png"

if [[ ! -f "$SRC" ]]; then
  echo "Missing assets/splash.png"
  echo "Save your tall splash image there, then run: npm run sync:splash"
  exit 1
fi

mkdir -p "$(dirname "$IOS_DEST")" "$ANDROID_DIR"
cp "$SRC" "$IOS_DEST"
cp "$SRC" "$ANDROID_DEST"

echo "Synced splash image to iOS and Android."
