#!/bin/bash
# Pull ONLY the footage this cut uses from Panchshil's shared Drive (link-shared files), into $WORK/src.
# Long clips are pulled as a window (stream copy, via HTTP range requests), never whole.
# Usage: WORK=/path/to/work bash build/fetch.sh
set -euo pipefail
WORK=${WORK:-/tmp/panchshil-work}; mkdir -p "$WORK/src"; cd "$WORK/src"
url() { echo "https://drive.usercontent.google.com/download?id=$1&export=download&confirm=t"; }
win() { ffmpeg -nostdin -v error -y -ss "$3" -i "$(url "$2")" -t "$4" -map 0:v:0 -map '0:a:0?' -c copy "$1"; }
all() { curl -sL --fail -o "$1" "$(url "$2")"; }

# YOO Villas — "Yoo Villa Raw Videos" (Sony, Oct 2023) and "Yoo Villas" (Canon 5D, Sep 2022)
win 01_curtain.mp4     19yS3ZYgHxc1Pi3JcI7fYfXuJBDHh1fG- 3 8   # 5D1A4159.MOV  sheer curtain, hand
win 02_lawnyoga.mp4    1fHKqQFtjy3FT8dhdqaK-qBidbU9t6Rpa 13 8  # C0273.MP4 (4K) yoga on the lawn
win 03_galleryyoga.mp4 169atmhgDrIFa-kDivINVhcHLGClAMq3x 2 8   # C0290.MP4 (4K) yoga in the gallery
all 04_pool.mov        1aYyfYfgwkh3cV-HzcLFhnDf8pU0thRLL       # 5D1A4184.MOV  pool + villa
all 05_pingpong.mp4    1wRKExe0gIn9hRxSNsQ980k4N2xcPP54a       # C0229.MP4
win 06_snooker.mp4     1Ut7vbJ5gGjTaZah78h1oWj6s5gM11dt9 4 8   # C0181.MP4
all 07_piano.mp4       1245Yaf6uMcJS5EUULzneguSto03Dd8Q5       # C0235.MP4
all 08_toast.mp4       1k-WyaZjJq2U_WzlYKMjQ10B8MPFShud_       # C0240.MP4
all 09_lounge.mp4      1xwB_Q_YkUz5t_S4YxX9wPJHoPEoiRgax       # C0246.MP4
# Omnia Residences — client's finished film OMNIA_V9.mov (the raw Omnia folder was not shared with us)
all omnia_v9.mov       1b8KVi8UzP-opYGxZOSs1xzOB59al3Wh9
du -sh .
