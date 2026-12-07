# Write wild-teasel.srt from the VO placements in audio/mix.py and the pauses measured in each take
# (silencedetect -35 dB on voices/v*.wav; v3's two pauses are shortened in the mix).
# Usage: python3 voices/srt.py
import os
root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
cues = [  # (start, end, text) in seconds on the film's timeline
    (0.35, 2.44, 'In the leafy lanes of Khar West,'),
    (2.67, 4.60, 'something rare has taken root.'),
    (4.85, 6.04, 'Wild Teasel.'),
    (6.34, 7.76, 'By AP Realty.'),
    (7.95, 9.27, 'Warm terracotta.'),
    (9.52, 10.78, 'Sculpted fins.'),
    (11.08, 12.38, 'Graceful curves.'),
    (12.95, 13.94, 'Step inside,'),
    (14.27, 15.89, 'to travertine, timber,'),
    (16.03, 17.83, 'and soft, layered light.'),
    (19.15, 20.76, 'Three-bedroom residences,'),
    (20.96, 23.24, 'filled with light and city views.'),
    (25.50, 26.49, 'And up top,'),
    (26.68, 27.79, 'a garden terrace,'),
    (27.99, 30.26, 'made for long, slow evenings.'),
    (32.10, 33.27, 'Wild Teasel.'),
    (33.69, 36.36, 'Shaping the future, for generations.'),
]
def ts(t):
    ms = int(round(t * 1000)); h, ms = divmod(ms, 3600000); m, ms = divmod(ms, 60000); s, ms = divmod(ms, 1000)
    return f'{h:02}:{m:02}:{s:02},{ms:03}'
out = []
for i, (a, b, txt) in enumerate(cues):
    nxt = cues[i + 1][0] if i + 1 < len(cues) else b + 0.6
    b = min(b + 0.25, nxt - 0.05)  # hold each line a moment after the words end
    out.append(f'{i + 1}\n{ts(a)} --> {ts(b)}\n{txt}\n')
open(os.path.join(root, 'wild-teasel.srt'), 'w', encoding='utf-8').write('\n'.join(out))
print('wild-teasel.srt', len(cues), 'cues')
