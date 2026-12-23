# Spectrum Advisory Group: 30 s explainer (storyboard stage, awaiting approval)

For potential clients: housing societies, landowners, families. 1080×1920 · 30 s · VO + soft piano · readable on mute.
Source of every claim: the company profile PDF. The residents' questions (panel 2) and "We have the keys!" (panel 7) are illustrative.

- **Idea**: one gold line runs through the film: roots → knot → straight line → crane cable → roots again. "New building. Same roots."
- **Look**: the profile's own line art. Cream #f6f5f1, ink #1d2126, gold #c4a46e, beige #eae3d5. Georgia is swapped for Gelasio (OFL, same metrics), Arial for Arimo.
- **Voice**: scratch read uses ElevenLabs "George" (premade). The free plan blocks library voices, including Indian English ones.
- **Script and start times**: `voices/lines.json`

Rebuild: `node storyboard/shoot.js && node storyboard/sheet.js` · VO: `python3 voices/tts.py`
