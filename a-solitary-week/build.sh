#!/bin/sh
# Rebuilds the 40-second sample. Needs the Lemo-Opuscar library (core, voice and music tiers): LIB=~/lemo-opuscar sh build.sh
set -e
P="$(cd "$(dirname "$0")" && pwd)"; cd "${LIB:-$HOME/lemo-opuscar}"; PY=.venv/bin/python; mkdir -p "$P/out"
$PY "$P/voice.py"; $PY "$P/sound/score.py"; $PY "$P/sound/mix.py"
node core/render/video.mjs "$P" --fps 24 --workers 3 --size 1080x1920 --out "$P/out/video.mp4"
sh "$P/mux.sh"
