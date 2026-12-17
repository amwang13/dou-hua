#!/bin/zsh
# Builds "Dou Hua.app" into ~/Documents (native window, no browser needed).
set -e
cd "$(dirname "$0")"
VER="$(tr -d ' \n' < ../VERSION)"
BUILDNO="$(echo "$VER" | awk -F. '{print $1*10000+$2*100+$3}')"
APP="$HOME/Documents/Dou Hua.app"
ICON="$(dirname "$0")/AppIcon.icns"
rm -rf build && mkdir -p build
swiftc -O -target arm64-apple-macos13 -o build/arm64 main.swift -framework Cocoa -framework WebKit -framework UserNotifications
swiftc -O -target x86_64-apple-macos13 -o build/x86_64 main.swift -framework Cocoa -framework WebKit -framework UserNotifications
lipo -create build/arm64 build/x86_64 -output build/DouHua
rm -rf "$APP"
mkdir -p "$APP/Contents/MacOS" "$APP/Contents/Resources"
cp build/DouHua "$APP/Contents/MacOS/"
[ -f "$ICON" ] && cp "$ICON" "$APP/Contents/Resources/AppIcon.icns"
[ -d anim ] && ditto anim "$APP/Contents/Resources/anim"      # frames of the running Dock icon
# ship the server inside the app (no personal data)
python3 ../tools/gen_dark.py   # dark-mode counterparts of hard-coded light colours
SRV="$APP/Contents/Resources/server"; mkdir -p "$SRV/static"
# every top-level module and every page file, so a new one can never be left out again
cp ../*.py ../VERSION ../CHANGELOG.md "$SRV/"
cp ../static/*.html ../static/*.css ../static/*.js ../static/*.md "$SRV/static/"
cat > "$APP/Contents/Info.plist" <<PL
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
  <key>CFBundleName</key><string>Dou Hua</string>
  <key>CFBundleDisplayName</key><string>Dou Hua</string>
  <key>CFBundleIdentifier</key><string>local.claude-science.viewer</string>
  <key>CFBundleExecutable</key><string>DouHua</string>
  <key>CFBundleIconFile</key><string>AppIcon</string>
  <key>CFBundlePackageType</key><string>APPL</string>
  <key>CFBundleShortVersionString</key><string>$VER</string>
  <key>CFBundleVersion</key><string>$BUILDNO</string>
  <key>LSMinimumSystemVersion</key><string>13.0</string>
  <key>NSHighResolutionCapable</key><true/>
  <key>NSMicrophoneUsageDescription</key><string>Dictation in the message box.</string>
  <key>NSSpeechRecognitionUsageDescription</key><string>Dictation in the message box.</string>
  <key>NSAppTransportSecurity</key><dict><key>NSAllowsLocalNetworking</key><true/></dict>
</dict></plist>
PL
codesign --force --sign - "$APP" >/dev/null 2>&1 || true
# self-test: start the bundled server the way a new Mac would (macOS's own python3, empty home folder,
# clean environment) and check that the page and the API answer. A failure stops the build.
TST="$(mktemp -d)"; mkdir -p "$TST/home/ws"
( cd "$SRV" && env -i HOME="$TST/home" PATH=/usr/bin:/bin:/usr/sbin:/sbin CSV_PORT=8519 CSV_HOME="$TST/home/ws" /usr/bin/python3 server.py > "$TST/log" 2>&1 & echo $! > "$TST/pid" )
OK=0; for i in {1..75}; do if curl -s -o /dev/null -f http://127.0.0.1:8519/ && curl -s -f http://127.0.0.1:8519/api/version | grep -q "$VER"; then OK=1; break; fi; sleep 0.2; done
kill "$(cat "$TST/pid")" 2>/dev/null || true
if [ "$OK" != 1 ]; then echo "SELF-TEST FAILED — the bundled server does not start:"; tail -20 "$TST/log"; rm -rf "$TST"; exit 1; fi
rm -rf "$TST"; echo "self-test: bundled server starts with /usr/bin/python3 on an empty Mac"
touch "$APP"
echo "built: $APP  (v$VER)"
# a zip to send to others
mkdir -p ../dist
mkdir -p ../dist/old
for z in ../dist/Claude\ Science\ Local*.zip(N) ../dist/Science\ Desk*.zip(N) ../dist/DouHua*.zip(N); do mv "$z" ../dist/old/; done
ZIP="../dist/Dou Hua v$VER.zip"
rm -f "$ZIP" "../dist/old/Dou Hua v$VER.zip"
ditto -c -k --sequesterRsrc --keepParent "$APP" "$ZIP"
cp ../README-share.md ../CHANGELOG.md ../dist/ 2>/dev/null || true
echo "zip: $(cd ../dist && pwd)/Dou Hua v$VER.zip"
