#!/bin/zsh
# Start the viewer in the background (if not running) and open it in the browser.
DIR="$(cd "$(dirname "$0")" && pwd)"
URL="http://127.0.0.1:8517"
PY="$HOME/miniconda3/bin/python3"
[ -x "$PY" ] || PY=$(command -v python3)
if ! /usr/sbin/lsof -nP -iTCP:8517 -sTCP:LISTEN >/dev/null 2>&1; then
  cd "$DIR"
  nohup "$PY" server.py >> "$DIR/server.log" 2>&1 &
  for i in {1..40}; do
    /usr/sbin/lsof -nP -iTCP:8517 -sTCP:LISTEN >/dev/null 2>&1 && break
    sleep 0.25
  done
fi
open "$URL"
