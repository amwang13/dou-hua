#!/bin/zsh
# Builds "Dou Hua vX.Y.Z Windows.zip" in ../dist: the same server and pages as the Mac app, with a
# Windows launcher (Edge/Chrome app window). Run with:  zsh build_win.sh
set -e
cd "$(dirname "$0")"
VER="$(tr -d ' \n' < ../VERSION)"
OUT="$(mktemp -d)"; PKG="$OUT/Dou Hua"; SRV="$PKG/app/server"
mkdir -p "$SRV/static"
python3 ../tools/gen_dark.py >/dev/null
cp ../*.py ../VERSION ../CHANGELOG.md "$SRV/"
cp ../static/*.html ../static/*.css ../static/*.js ../static/*.md "$SRV/static/"
cp launch.ps1 "$PKG/app/"
cp "Dou Hua.cmd" README.txt "$PKG/"
# icon: PNGs from the Mac icon packed into one .ico (Windows reads PNG entries)
ICO="$PKG/app/DouHua.ico"; T="$OUT/ico"; mkdir -p "$T"
for s in 256 48 32 16; do sips -s format png --resampleWidth $s ../macapp/AppIcon.icns --out "$T/$s.png" >/dev/null; done
python3 - "$T" "$ICO" <<'PY'
import struct, sys, os
d, out = sys.argv[1], sys.argv[2]
sizes = [256, 48, 32, 16]
data = [open(os.path.join(d, f"{s}.png"), "rb").read() for s in sizes]
head = struct.pack("<HHH", 0, 1, len(sizes)); off = 6 + 16 * len(sizes); ents = b""
for s, b in zip(sizes, data):
    ents += struct.pack("<BBBBHHII", 0 if s == 256 else s, 0 if s == 256 else s, 0, 0, 1, 32, len(b), off); off += len(b)
open(out, "wb").write(head + ents + b"".join(data))
PY
rm -rf "$T"
find "$PKG" -name "__pycache__" -prune -exec rm -rf {} + 2>/dev/null || true
# self-test: the packaged server starts on its own (empty home folder, clean environment)
TST="$(mktemp -d)"; mkdir -p "$TST/home/ws"
( cd "$SRV" && env -i HOME="$TST/home" PATH=/usr/bin:/bin:/usr/sbin:/sbin PYTHONUTF8=1 CSV_PORT=8518 CSV_HOME="$TST/home/ws" /usr/bin/python3 server.py > "$TST/log" 2>&1 & echo $! > "$TST/pid" )
OK=0; for i in {1..75}; do if curl -s -o /dev/null -f http://127.0.0.1:8518/ && curl -s -f http://127.0.0.1:8518/api/version | grep -q "$VER"; then OK=1; break; fi; sleep 0.2; done
kill "$(cat "$TST/pid")" 2>/dev/null || true
if [ "$OK" != 1 ]; then echo "SELF-TEST FAILED:"; tail -20 "$TST/log"; rm -rf "$TST" "$OUT"; exit 1; fi
rm -rf "$TST"; echo "self-test: packaged server starts"
mkdir -p ../dist/old
for z in ../dist/Science\ Desk\ v*\ Windows.zip(N); do mv "$z" ../dist/old/; done
ZIP="$(cd ../dist && pwd)/Dou Hua v$VER Windows.zip"
rm -f "$ZIP"
( cd "$OUT" && zip -qr -X "$ZIP" "Dou Hua" )
rm -rf "$OUT"
echo "zip: $ZIP"
