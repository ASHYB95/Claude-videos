# Mix: VO (ElevenLabs v4 via Higgsfield) + music (ElevenLabs Music via Higgsfield) + SFX (Epidemic Sound)
# → audio/mix.wav at -14 LUFS. Usage: python3 audio/mix.py
import numpy as np, subprocess, os
SR = 48000; DUR = 38.5; N = int(SR * DUR)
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

# ---- VO (trimmed, 1.08x) — start times match the picture cut
VO = {'v1': 0.35, 'v2': 4.85, 'v3': 7.95, 'v4': 12.95, 'v5': 19.15, 'v6': 25.5, 'v7': 32.1}
for k, t in VO.items():
    x = load(f'{root}/voices/{k}.wav')
    if k == 'v3':  # tighten the two pauses so "Graceful curves" lands on the curves shot
        x = squeeze(x, [(1.3206, 1.71431, 0.25), (2.97325, 3.41033, 0.30)])
    place(vo, x, t)
vref = rms(vo)

# ---- music: unshifted, its phrase hits (6.27, 12.59, 18.90, 25.22, 31.53) drive the cuts
mus = load(f'{here}/music.mp3')[:N]; mus = np.pad(mus, ((0, N - len(mus)), (0, 0)))
k = int(1.3 * SR); mus[N - k:] *= np.linspace(1, 0, k)[:, None] ** 1.5      # fade 37.2 → 38.5
act = np.abs(vo).max(1) > 0.01
w = int(0.3 * SR); act = np.convolve(act.astype(float), np.ones(w) / w, 'same') > 0.02
duck = np.where(act, db(-7), 1.0); s = int(0.2 * SR); duck = np.convolve(duck, np.ones(s) / s, 'same')
out += mus / rms(mus) * vref * db(-9) * duck[:, None]

# ---- SFX, each normalised to the VO's level, then set by cue gain (dB)
def sfx(name, ss=0.0, t=None):
    x = load(f'{here}/{name}.mp3', ss, t); return x / rms(x) * vref
amb = sfx('sfx_ambience', 12.0, 40.0)
place(out, fade(amb[:int(6.0 * SR)], 0.6, 1.4), 0.0, db(-17))      # birds and breeze: canopy, tower
place(out, fade(amb[int(10 * SR):int(16.8 * SR)], 0.8, 1.2), 25.0, db(-19))  # rooftop
wh = sfx('sfx_whoosh'); WPK = 1.6                                    # whoosh peaks ~1.6 s in
for t, g in [(4.8, -17), (7.85, -19), (12.55, -18), (18.85, -18), (25.2, -18), (31.5, -16)]:
    place(out, wh, t - WPK + 0.05, db(g))
sh = sfx('sfx_shimmer'); SPK = 1.8                                   # shimmer swells to ~1.8 s
place(out, sh, 6.27 - SPK + 0.2, db(-21))                            # "BY AP REALTY"
place(out, sh, 32.6 - SPK, db(-15))                                  # wordmark on the end card

out += vo
fo = int(0.4 * SR); out[-fo:] *= np.linspace(1, 0, fo)[:, None] ** 2
tmp = f'{here}/_pre.f32'; out.astype(np.float32).tofile(tmp)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-i', tmp,
                '-af', 'loudnorm=I=-14:TP=-1.0:LRA=9', '-ar', str(SR), f'{here}/mix.wav'], check=True)
os.remove(tmp)
# report: VO vs bed level in VO and non-VO stretches
m = out - vo
def lvl(x): return 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9)
print('mix.wav  VO %.1f dB | bed under VO %.1f dB | bed in gaps %.1f dB' % (lvl(vo[act]), lvl(m[act]), lvl(m[~act])))
