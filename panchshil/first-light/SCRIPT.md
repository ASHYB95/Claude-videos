# First light, last light — Panchshil × YOO Villas & Omnia Residences

9:16 · 1080×1920 · 25 fps · 20.5 s · music-led, no voiceover · warm golden grade after Panchshil's
"Design makes a difference" reel (instagram.com/reel/DgZ8iuRowhY). Script approved 22 Dec 2026.

| # | Time | Shot (source) | On screen |
|---|---|---|---|
| 1 | 0.00–1.52 | Hand drawing a sheer curtain, lawn beyond (YOO, 5D1A4159, 0.5× slow) | **YOO VILLAS** |
| 2 | 1.52–2.80 | Yoga on the lawn (YOO, C0273 4K) | |
| 3 | 2.80–4.00 | Yoga in the long gallery (YOO, C0290 4K) | |
| 4 | 4.00–5.28 | Private pool and villa (YOO, 5D1A4184, 0.5×) | |
| 5 | 5.28–6.40 | Ping-pong ball bounce (YOO, C0229, 0.5×) — real ball ticks | |
| 6 | 6.40–7.52 | Snooker strike (YOO, C0181, 0.5×) — real cue strike | |
| 7 | 7.52–8.80 | Piano and singer, evening (YOO, C0235, 0.5×) | |
| 8 | 8.80–9.92 | Champagne toast (YOO, C0240, 0.5×) — real glass clink | |
| 9 | 9.92–11.12 | Lounge, woman in gown (YOO, C0246, 0.5×) | |
| 10 | 11.12–12.52 | Omnia double-height lobby lounge (OMNIA_V9 9.0 s) | **OMNIA RESIDENCES** / *Almeida Park, Bandra West, Mumbai* · *Artist's impression* |
| 11 | 12.52–13.72 | Bedroom (OMNIA_V9 20.5 s) | *Artist's impression* |
| 12 | 13.72–14.92 | Balcony over the greenery (OMNIA_V9 18.2 s) | *Artist's impression* |
| 13 | 14.92–16.20 | Pool deck at dusk (OMNIA_V9 25.0 s) | *Artist's impression* |
| 14 | 16.20–17.72 | Woman on balcony, city view (OMNIA_V9 27.6 s) | *Artist's impression* |
| 15 | 17.72–20.52 | Panchshil logo on black | *Design makes the difference.* · Omnia MahaRERA No. PR1170002501331 + QR |

**Music:** original piano + strings, D major, bars land on the Omnia cut (11.12 s) and the end card (17.72 s).

**Caption:** The beauty of a home lies in how it feels through the day: slow mornings at YOO Villas, evenings
above the city at Omnia Residences. #Panchshil #PanchshilRealty #DesignMakesADifference #PanchshilHomes

## Rebuild
```bash
export WORK=/tmp/panchshil-work
bash build/fetch.sh          # pulls only the 10 source segments above from the client's Drive (~490 MB)
python3 build/edit.py        # rotate, grade, speed, push-ins → $WORK/shots
python3 build/score.py       # original score → $WORK/audio/music.wav
python3 build/finish.py      # titles, end card, SFX, mix → first-light.mp4 + poster.jpg
```
Needs ffmpeg and Python with numpy, scipy, pillow, qrcode. Source footage stays out of git.
