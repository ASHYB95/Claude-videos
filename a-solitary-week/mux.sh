#!/bin/sh
# Picture + mix at -14 LUFS (two-pass) -> a-solitary-week-sample.mp4
set -e
cd "$(dirname "$0")"; OUT=a-solitary-week-sample.mp4
M=$(ffmpeg -hide_banner -i sound/mix.wav -af loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 | sed -n '/{/,/}/p')
v() { echo "$M" | sed -n "s/.*\"$1\" : \"\(.*\)\".*/\1/p"; }
ffmpeg -y -loglevel error -i out/video.mp4 -i sound/mix.wav -map 0:v -map 1:a -af "loudnorm=I=-14:TP=-1.5:LRA=11:measured_I=$(v input_i):measured_TP=$(v input_tp):measured_LRA=$(v input_lra):measured_thresh=$(v input_thresh):offset=$(v target_offset):linear=true" \
  -c:v libx264 -preset slow -crf 19 -pix_fmt yuv420p -ar 48000 -c:a aac -b:a 192k -movflags +faststart -t 40 "$OUT"
