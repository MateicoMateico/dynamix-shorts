#!/usr/bin/env bash
# Runs scripts/voice.py inside the Kokoro virtualenv (Linux, macOS or WSL).
# On Windows, scripts/render.mjs calls this through wsl.exe.
set -euo pipefail
VENV="${KOKORO_VENV:-$HOME/.venvs/kokoro}"
if [ ! -x "$VENV/bin/python" ]; then
  echo "Kokoro is not installed: no virtualenv at $VENV. See README → Voiceover setup." >&2
  exit 2
fi
# uv must be on PATH: spaCy uses it to fetch its English model on first run
export VIRTUAL_ENV="$VENV"
export PATH="$VENV/bin:$HOME/.local/bin:$PATH"
exec python "$(dirname "$0")/voice.py" "$@"
