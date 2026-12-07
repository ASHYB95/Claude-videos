# Mix: VO (ElevenLabs v4 via Higgsfield) + music (ElevenLabs Music via Higgsfield) + SFX (Epidemic Sound)
# → audio/mix.wav at -14 LUFS, and wild-teasel-day.srt from the same VO placements.
# Usage: python3 audio/mix.py
import numpy as np, subprocess, os
SR = 48000; DUR = 22.2; N = int(SR * DUR)
here = os.path.dirname(os.path.abspath(__file__)); root = os.path.dirname(here)

def load(p, ss=0.0, t=None):
    cmd = ['ffmpeg', '-v', 'error', '-ss', str(ss)] + (['-t', str(t)] if t else []) + ['-i', p, '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-']
    raw = subprocess.run(cmd, capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).astype(np.float64)
def db(x): return 10 ** (x / 20)
def rms(x):
    a = np.abs(x).mean(1); x = x[a > a.max() * 0.05]  # active part only
    return np.sqrt((x ** 2).mean()) + 1e-9
def fade(x, fi=0.0, fo=0.0):
    x = x.copy()
    if fi: k = int(fi * SR); x[:k] *= np.linspace(0, 1, k)[:, None]
    if fo: k = int(fo * SR); x[-k:] *= np.linspace(1, 0, k)[:, None]
    return x
def place(buf, x, t, g=1.0):
    i = int(round(t * SR)); j = min(N, i + len(x))
    if j > i: buf[i:j] += x[:j - i] * g
def squeeze(x, cuts):
    # shorten pauses: cuts = [(start, end, keep_seconds)]
    out, prev = [], 0
    for a, b, keep in cuts:
        ia, ib = int(a * SR), int(b * SR); k = int(keep * SR)
        out.append(x[prev:ia + k // 2]); prev = ib - k // 2
    out.append(x[prev:]); return np.concatenate(out)

out = np.zeros((N, 2)); vo = np.zeros((N, 2))

# ---- VO (trimmed, 1.08x). (start on the film, pause squeezes, caption lines split at kept pauses)
# pauses measured with silencedetect -35 dB on voices/n*.wav
VO = [
    ('n1', 0.15, [], ['In the leafy lanes of Khar West,']),
    ('n2', 3.35, [(1.578, 1.830, 0.15)], ['mornings start slow, and full of light.']),
    ('n3', 6.60, [], ['Coffee comes with a view.']),
    ('n4', 9.35, [(0.959, 1.365, 0.25), (2.362, 2.580, 0.15)], ['Afternoons: a quiet corner, and a cup of chai.']),
    ('n5', 13.15, [], ['And evenings, we all meet on the rooftop.']),
    ('n6', 16.75, [], ['Wild Teasel.', 'Shaping the future, for generations.']),
]
cues = []
for k, t, cuts, lines in VO:
    x = load(f'{root}/voices/{k}.wav')
    if cuts: x = squeeze(x, cuts)
    place(vo, x, t)
    # speech spans of the placed take → caption timing
    a = np.abs(x).max(1) > db(-35); w = int(0.12 * SR)
    a = np.convolve(a.astype(float), np.ones(w), 'same') > 0
    edges = np.flatnonzero(np.diff(np.r_[0, a.astype(int), 0]))
    spans = [(edges[i] / SR + t, edges[i + 1] / SR + t) for i in range(0, len(edges), 2)]
    if len(lines) == 1: cues.append((spans[0][0], spans[-1][1], lines[0]))
    else:  # n6: split at its longest pause
        gaps = [spans[i + 1][0] - spans[i][1] for i in range(len(spans) - 1)]; g = int(np.argmax(gaps))
        cues += [(spans[0][0], spans[g][1], lines[0]), (spans[g + 1][0], spans[-1][1], lines[1])]
vref = rms(vo)

# ---- music: from its top; the cuts sit on its beat grid. Fade out under the end card.
mus = load(f'{here}/music.mp3')[:N]; mus = np.pad(mus, ((0, N - len(mus)), (0, 0)))
k = int(1.6 * SR); mus[N - k:] *= np.linspace(1, 0, k)[:, None] ** 1.5      # fade 20.6 → 22.2
act = np.abs(vo).max(1) > 0.01
w = int(0.3 * SR); act = np.convolve(act.astype(float), np.ones(w) / w, 'same') > 0.02
duck = np.where(act, db(-7), 1.0); s = int(0.2 * SR); duck = np.convolve(duck, np.ones(s) / s, 'same')
out += mus / rms(mus) * vref * db(-9) * duck[:, None]

# ---- SFX, each normalised to the VO's level, then set by cue gain (dB). Kept sparse: fast cuts, no whooshes.
def sfx(name, ss=0.0, t=None):
    x = load(f'{here}/{name}.mp3', ss, t); return x / rms(x) * vref
amb = sfx('sfx_ambience', 12.0, 40.0)
place(out, fade(amb[:int(3.4 * SR)], 0.3, 1.0), 0.0, db(-18))                # birds and breeze: canopy, tower
place(out, fade(amb[int(10 * SR):int(13.8 * SR)], 0.4, 0.9), 13.0, db(-20))  # rooftop
sh = sfx('sfx_shimmer'); SPK = 1.8                                           # shimmer swells to ~1.8 s
place(out, sh, 16.63 + 0.5 - SPK, db(-16))                                   # wordmark wipe on the end card

out += vo
fo = int(0.4 * SR); out[-fo:] *= np.linspace(1, 0, fo)[:, None] ** 2
tmp = f'{here}/_pre.f32'; out.astype(np.float32).tofile(tmp)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-i', tmp,
                '-af', 'loudnorm=I=-14:TP=-1.0:LRA=9', '-ar', str(SR), f'{here}/mix.wav'], check=True)
os.remove(tmp)
m = out - vo
def lvl(x): return 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9)
print('mix.wav  VO %.1f dB | bed under VO %.1f dB | bed in gaps %.1f dB' % (lvl(vo[act]), lvl(m[act]), lvl(m[~act])))

# ---- captions
def ts(t):
    ms = int(round(t * 1000)); h, ms = divmod(ms, 3600000); mi, ms = divmod(ms, 60000); s, ms = divmod(ms, 1000)
    return f'{h:02}:{mi:02}:{s:02},{ms:03}'
srt = []
for i, (a, b, txt) in enumerate(cues):
    nxt = cues[i + 1][0] if i + 1 < len(cues) else b + 0.6
    b = min(b + 0.25, nxt - 0.05)
    srt.append(f'{i + 1}\n{ts(a)} --> {ts(b)}\n{txt}\n')
    print(f'  {a:6.2f}–{b:6.2f}  {txt}')
open(os.path.join(root, 'wild-teasel-day.srt'), 'w', encoding='utf-8').write('\n'.join(srt))
