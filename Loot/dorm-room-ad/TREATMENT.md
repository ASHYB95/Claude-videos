# LOOT — "A Dorm Room. A Phone." (approved script + storyboard, built)

B-roll ad. 1080×1920 · 30 fps · 25 s · VO "Skye" (Higgsfield TTS). Film: loot-dorm-room.mp4 (+ .srt)
Script: SCRIPT.md · Storyboard: storyboard/storyboard.jpg

| Time | Shot | |
|---|---|---|
| 0–2.25 | 🎬 Dorm, ring light on | A DORM ROOM. / A PHONE. |
| 2.25–4.45 | 🎬 Empty boardroom (whip in) | BOARDROOM. + mint slash rip |
| 4.45–7.0 | 🎬 Phone to camera, real LOOT app tracked on its screen | LOOT; zoom through the screen into the 3D phone |
| 7.0–9.55 | 📱 ① Pick a mission | reward card pops |
| 9.55–11.15 | 📱 ② Follow the brief | hook + scene cards |
| 11.15–12.55 | 🎬 Kitchen selfie filming | FILM IT ON YOUR PHONE. |
| 12.55–14.2 | 📱 ③ Drop the loot | transmit + track to Paid |
| 14.2–16.5 | 🎬 Auto-rickshaw | toasts: Video approved ✓ · Bag Secured. +₹4,500 |
| 16.5–18.6 | 📱 Stash | STRAIGHT TO UPI. balance + UPI cards |
| 18.6–20.95 | 🎬 Rooftop friends | NO BOSS. / NO SCHEDULE. |
| 20.95–25 | End card | bracket-L + LOOT, SECURE THE BAG., DOWNLOAD LOOT → |

## Build notes
- Consistency: one Soul 2.0 creator → GPT Image 2.6 key frames with her as reference → each key frame is the MAGI-2
  `start_image`. Shot 3 was regenerated with a two-handed grip (the first one-hand grip rendered badly).
- MAGI-2 output is H.264 1080×1920 at 25 fps; transcoded to 30 fps (`broll/raw` → `broll`).
- Screen replacement: `python3 tools/screen_replace.py broll/b3.mp4 reference/screens/loot.png broll/b3_comp.mp4`
  (tracked 156/156 frames). The zoom-through uses the tracked screen centre (49.4% 62.2%) as transform origin and the
  stage phone starts at the matching size (rig scale 2.07, y +238).
- Rickshaw clip starts at 1.8 s so her grin lands on "Bag secured."
- Costs: key frames + auditions ≈ 18 credits, MAGI-2 6 × 12.5 = 75 credits, VO ≈ 2 credits.

## Regenerate
`python3 audio/score.py` → `python3 audio/mix.py` → `python3 voices/srt.py` →
`npx hyperframes@0.9.20 render -q delivery -o renders/loot-dorm-room.mp4`
