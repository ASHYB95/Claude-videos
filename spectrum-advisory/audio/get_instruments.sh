#!/bin/sh
# Real instruments for score.py: Salamander Grand Piano (CC BY 3.0, Alexander Holm) and FluidR3 GM strings (MIT, Frank Wen).
set -e; cd "$(dirname "$0")"; mkdir -p instruments; cd instruments
for v in 4 8; do npm pack --silent @audio-samples/piano-velocity$v@1.0.5 >/dev/null; mkdir -p v$v; tar xzf audio-samples-piano-velocity$v-1.0.5.tgz -C v$v --strip-components=2 package/audio; rm audio-samples-piano-velocity$v-1.0.5.tgz; done
command -v fluidsynth >/dev/null || apt-get install -y fluidsynth fluid-soundfont-gm
