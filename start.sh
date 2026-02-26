#!/bin/bash
cd "$(dirname "$0")"

# ブラウザを開く（OS判定）
URL="http://127.0.0.1:${PORT:-8080}"
if command -v xdg-open &>/dev/null; then
  xdg-open "$URL" &        # Linux
elif command -v open &>/dev/null; then
  open "$URL" &             # macOS
fi

source venv/bin/activate
uvicorn main:app --host "${HOST:-127.0.0.1}" --port "${PORT:-8080}"
