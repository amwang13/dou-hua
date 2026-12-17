#!/bin/zsh
# Regenerates macapp/AppIcon.icns and macapp/anim/ (the running Dock icon) from tools/make_icon.py.
set -e
cd "$(dirname "$0")/.."
PY="${PY:-python3}"
T="$(mktemp -d)"; IS="$T/AppIcon.iconset"; mkdir -p "$IS"
ART=(--style sky --photo macapp/icon_photo.png full)     # Doudou, cut out of the photo, on a blue-sky day
"$PY" tools/make_icon.py $ART "$T/1024.png"
for s in 16 32 128 256 512; do
  sips -z $s $s "$T/1024.png" --out "$IS/icon_${s}x${s}.png" >/dev/null
  sips -z $((s*2)) $((s*2)) "$T/1024.png" --out "$IS/icon_${s}x${s}@2x.png" >/dev/null
done
iconutil -c icns "$IS" -o macapp/AppIcon.icns
rm -rf macapp/anim && "$PY" tools/make_icon.py $ART --frames macapp/anim 16
for f in macapp/anim/*.png; do sips -z 256 256 "$f" >/dev/null; done      # Dock tiles are at most 128 pt (256 px)
rm -rf "$T"; echo "icon: macapp/AppIcon.icns, frames: $(ls macapp/anim | wc -l | tr -d ' ')"
