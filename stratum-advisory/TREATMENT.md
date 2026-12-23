# Stratum Advisory: explainer (third cut, 65 s)

For potential clients: housing societies, landowners, families. 1080×1920 · 30 fps · 65.5 s · VO + soft piano · readable on mute.
Source of every claim: the company profile PDF. The PDF calls the firm "Spectrum Advisory Group"; the client corrected this to Stratum Advisory. The residents' questions (panel 2) and "We have the keys!" (panel 7) are illustrative.

- **Idea**: one gold line runs through the film: roots → knot → straight line → crane jib and cable → roots again. "New building. Same roots."
- **Look**: the profile's own line art. Cream #f6f5f1, ink #1d2126, gold #c4a46e, beige #eae3d5. Georgia is swapped for Gelasio (same metrics), Arial for Arimo.
- **Voice**: ElevenLabs "George" (premade). It speaks everything the film shows; the runtime follows the read. The free plan blocks library voices, including Indian English ones. To replace it, drop new `voices/vo*.mp3` files in, put their word times in `voices/words_raw.json`, then move the cues in `film.js`.
- **Timing**: section starts are in `voices/lines.json`, word times in `voices/words_raw.json`. Each question, audience, floor and term appears on its spoken word. Score is 72 BPM with bars every 3.333 s; the line pulls straight on 20.0 s.
- **Sound**: few effects, all soft real recordings: room tone outside the old and new building, air on the big camera moves, one set-down per floor. Nothing on pop-ups or lit windows. Effects peak 13 to 20 dB under the voice.

## Files
`film.js` draws any moment as a function of time · `index.html` plays it (serve the folder, click) · `storyboard/` holds the approved boards.

## Rebuild
`sh audio/get_instruments.sh` once, and the Epidemic Sound files from `CREDITS` as `audio/library/<name>.mp3`. Then `python3 audio/score.py && python3 audio/mix.py` → `node render.js video stratum-explainer.mp4`
Stills: `node render.js stills 13.5,27,55.9 out/` · Captions: `python3 voices/srt.py > stratum-explainer.srt` · needs numpy, scipy, mido, Pillow.
