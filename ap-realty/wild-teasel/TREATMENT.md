# AP Realty — Wild Teasel · "Taken Root" — treatment and build notes

**Deliverable:** `wild-teasel.mp4` · 9:16 · 1080×1920 · 30 fps · 38.5 s · −14 LUFS · with `wild-teasel.srt` and `poster.jpg`.

## Story
A wild teasel is a tall wildflower; the film plays on a building that has "taken root" among Khar West's trees. Four short chapters, captioned like an architecture magazine:
- **Open** (0–7.8 s): canopy → terracotta tower → the brass letters at the entrance, with the Wild Teasel wordmark wiping in and "BY AP REALTY" landing on the music's first phrase hit.
- **01 The Façade** (7.85 s): tilt up the fins, then the curved balconies.
- **02 The Lobby** (12.55 s): travertine and timber; a diptych of the lounge and the lit steps.
- **03 The Residences · 3 BHK** (18.85 s): living room pan to the window, then the bedroom.
- **04 The Rooftop** (25.2 s): terrace, then a diptych of the sofas and the pebble seats.
- **End card** (31.5 s): a hand-drawn teasel draws itself; WILD TEASEL, Khar West · Mumbai, the AP Realty logo and tagline, MahaRERA no.

## Picture
- All imagery is the client's own photography. Interiors and the façade use real-photo camera moves (GSAP push, pan, tilt). AI motion (Higgsfield · Hailuo 2.3, image-to-video) only where it is safe: canopy, tower (palms and clouds), bedroom (curtains), rooftop and rooftop sofas (plants).
- Low-res landscape photos are upscaled 4K (Higgsfield upscale) for the full-frame shots (lobby, façade, curves) or shown at native size as stacked diptychs.
- One warm grade across all stills (`scripts/prep_stills.py`). The construction worker in the living-room photo is cropped out.
- Brand: AP brown #24120B, cream #FBDEA2, gold #E0C256, stone #F0EDE8; the signage salmon #F8B498 only on the end-card wordmark. Poppins (OFL) throughout. Logo and wordmark are vectorised from the client PDFs (`brand/`). The teasel line drawing is generated (`scripts/teasel_svg.py`).

## Sound
- VO: ElevenLabs v4 (via Higgsfield), preset voice "Alistair", trimmed and sped to 1.08×.
- Music: ElevenLabs Music v2.5 (via Higgsfield), warm piano and strings. Cuts land on its phrase hits (≈ every 6.3 s: 6.27, 12.59, 18.90, 25.22, 31.53).
- SFX (Epidemic Sound): birds and breeze under the exteriors and rooftop, airy whooshes on chapter changes, a shimmer on the logo.
- `audio/mix.py`: music −7 dB under the VO, everything loudness-normalised to −14 LUFS, −1 dBTP.

## Rebuild
```bash
python3 -I scripts/prep_stills.py <folder of client photos>   # graded stills
python3 scripts/build.py      # src/index.src.html → index.html (inlines SVGs)
python3 audio/mix.py          # audio/mix.wav
python3 voices/srt.py         # wild-teasel.srt
npm run check
npx hyperframes render -q delivery -o renders/wild-teasel.mp4
```

## Before publishing
- **MahaRERA No. P51800055026** comes from public listings. The client must confirm it and supply the official MahaRERA QR code (needed on property ads in Maharashtra); it can go on the end card.
- No prices, areas, floor counts, possession dates or amenities beyond what the photos show (see FACTS.md).
