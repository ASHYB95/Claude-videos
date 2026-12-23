# Spectrum Advisory Group: 30 s explainer (first cut)

For potential clients: housing societies, landowners, families. 1080×1920 · 30 fps · 30 s · VO + soft piano · readable on mute.
Source of every claim: the company profile PDF. The residents' questions (panel 2) and "We have the keys!" (panel 7) are illustrative.

- **Idea**: one gold line runs through the film: roots → knot → straight line → crane jib and cable → roots again. "New building. Same roots."
- **Look**: the profile's own line art. Cream #f6f5f1, ink #1d2126, gold #c4a46e, beige #eae3d5. Georgia is swapped for Gelasio (same metrics), Arial for Arimo.
- **Voice**: ElevenLabs "George" (premade). The free plan blocks library voices, including Indian English ones. To replace it, drop new `voices/vo1–8.mp3` files in, run `align.py`, then nudge the cue times in `film.js`.
- **Timing**: 72 BPM with a bar line on 9.70 s. Floors land, "keys", "New building" and "Same roots" all sit on the grid. Word times: `voices/words.json`.

## Files
`film.js` draws any moment as a function of time · `index.html` plays it (serve the folder, click) · `storyboard/` holds the approved boards.

## Rebuild
`python3 audio/score.py && python3 audio/mix.py` → `node render.js video spectrum-explainer.mp4`
Stills: `node render.js stills 4.9,12,25.9 out/` · needs numpy, scipy, Pillow.
