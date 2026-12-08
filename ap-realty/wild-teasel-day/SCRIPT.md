# A Day at Wild Teasel — as cut (21.4 s, 9:16)

Storyboard: `../wild-teasel/storyboard-v4/` (approved, with shots 4 and 5 cut to about a second each;
the lobby and lit-steps photo inserts were cut after review so the film stays with the family).
Cuts sit on the music's beat grid (≈0.394 s), snapped to whole frames at 30 fps. Hard cuts; the end card dissolves in.

| # | Time (s) | Shot | On screen | Voiceover |
|---|---|---|---|---|
| 1 | 0.00–1.17 | Canopy over the stone corner (existing clip) | KHAR WEST · MUMBAI | "In the leafy lanes of Khar West," |
| 2 | 1.17–2.37 | Terracotta tower (existing clip) | | |
| 3 | 2.37–3.53 | Entrance letters, push in (photo) | | |
| 4 | 3.53–4.73 | Bedroom: Mum and daughter reading (AI) | MORNING | "mornings start slow, and full of light." |
| 5 | 4.73–5.90 | Bedroom punch-in, same clip | | |
| 6 | 5.90–8.27 | Living room: Dad with his coffee at the window (AI) | | "Coffee comes with a view." |
| 7 | 8.27–12.20 | Lobby lounge: Mum reading, chai comes into view (AI) | AFTERNOON | "Afternoons: a quiet corner, and a cup of chai." |
| 8 | 12.20–15.77 | Rooftop at golden hour: the family (AI) | EVENING | "And evenings, we all meet on the rooftop." |
| 9 | 15.37–21.40 | End card: teasel, WILD TEASEL, Khar West · Mumbai, AP Realty, MahaRERA no. | | "Wild Teasel. Shaping the future, for generations." |

Facts used: Khar West, Mumbai; MahaRERA P51800055026 (to be confirmed by the client, with the QR code).

Rebuild: `python3 scripts/build.py && python3 audio/mix.py && npm run check && npx --yes hyperframes@0.9.20 render -q delivery -o renders/day.mp4`,
then re-encode to `wild-teasel-day.mp4` (libx264 CRF 18, maxrate 14M, AAC 256k, faststart).
