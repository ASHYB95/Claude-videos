# Mix: VO (Higgsfield TTS, voice "Skye") + music (score.py) + SFX → mix.wav at -14 LUFS.
import numpy as np, subprocess, os, glob
SR = 44100; DUR = 25.0; N = int(SR * DUR)
here = os.path.dirname(os.path.abspath(__file__)); root = os.path.dirname(here)
def load(p):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).astype(np.float64)
def db(x): return 10 ** (x / 20)
def place(buf, x, t, g=1.0):
    i = int(t * SR); j = min(N, i + len(x))
    if j > i: buf[i:j] += x[:j - i] * g
def seg(x, a, b):
    y = x[int(a * SR):int(b * SR)].copy(); f = int(0.015 * SR); y[:f] *= np.linspace(0, 1, f)[:, None]; y[-f:] *= np.linspace(1, 0, f)[:, None]; return y

# ---- VO placement (these times drive the cues in index.html)
V = {k: load(f'{root}/voices/{k}.wav') for k in ('s1', 's2', 's3', 's4', 's5')}
VO = [('s1', 0, 99, 0.25), ('s2', 0, 99, 4.55),
      ('s3', 0, 1.70, 7.80), ('s3', 1.86, 3.30, 9.57), ('s3', 3.38, 4.38, 11.17), ('s3', 4.38, 5.29, 12.52),
      ('s4', 0, 99, 14.30), ('s5', 0, 1.80, 18.75), ('s5', 1.95, 3.74, 21.02)]
vo = np.zeros((N, 2))
for k, a, b, t in VO: place(vo, seg(V[k], a, min(b, len(V[k]) / SR)), t, db(1.0))

# ---- music, ducked under the VO
mus = load(f'{here}/music.wav')[:N]; mus = np.pad(mus, ((0, N - len(mus)), (0, 0)))
act = np.abs(vo).max(1) > 0.01
w = int(0.25 * SR); act = np.convolve(act.astype(float), np.ones(w) / w, 'same') > 0.02
duck = np.where(act, db(-9), 1.0); k = int(0.12 * SR); duck = np.convolve(duck, np.ones(k) / k, 'same')
tt = np.arange(N) / SR
lift = np.where(tt < 4.9, db(10), np.where(tt > 21.0, db(2), 1.0))
MUSIC = -6
musbus = mus * (duck * lift)[:, None] * db(MUSIC)

# ---- SFX (each normalised: loudest 120 ms at -14 dBFS RMS; cue gains relative to that)
S = {}
for p in glob.glob(f'{here}/sfx_*.*'):
    n = os.path.basename(p)[4:].rsplit('.', 1)[0]
    x = load(p); m = (x ** 2).mean(1); w = min(int(0.12 * SR), len(m))
    peak = np.sqrt(np.convolve(m, np.ones(w) / w, 'valid').max()); S[n] = x * (db(-14) / max(peak, 1e-6))
cues = [
    ('whoosh', 0.0, -20), ('tap', 0.6, -14), ('impact', 0.28, -17), ('impact', 1.32, -15),
    ('whoosh', 2.05, -10), ('impact', 3.5, -7), ('rip', 3.72, -7),
    ('whoosh', 4.15, -10), ('impact', 4.95, -8), ('rip', 5.15, -10),
    ('whoosh', 6.4, -8), ('impact', 6.95, -13),
    ('pop', 7.3, -14), ('tap', 8.2, -8), ('swipe', 8.32, -16), ('pop', 8.75, -9), ('chaching', 8.85, -15),
    ('whoosh', 9.4, -14), ('swipe', 9.5, -16), ('pop', 9.6, -14), ('tap', 10.1, -8), ('pop', 10.2, -11), ('pop', 10.5, -11), ('tap', 10.55, -9),
    ('whoosh', 10.95, -10), ('shutter', 11.3, -9),
    ('whoosh', 12.25, -9), ('pop', 12.6, -14), ('pop', 12.95, -10), ('tap', 13.4, -7), ('send', 13.45, -9), ('pop', 13.6, -12),
    ('whoosh', 14.0, -10), ('notif', 14.35, -8), ('notif', 15.38, -9), ('chaching', 15.45, -8),
    ('whoosh', 15.8, -10), ('whoosh', 16.15, -10), ('impact', 16.6, -14), ('pop', 16.85, -10), ('pop', 17.45, -10), ('tick', 17.5, -15),
    ('whoosh', 18.4, -10), ('impact', 18.75, -11), ('impact', 19.66, -10),
    ('whoosh', 20.6, -9), ('rip', 21.0, -10), ('impact', 21.08, -6), ('swipe', 21.78, -16), ('chaching', 22.2, -10), ('pop', 22.6, -11), ('shimmer', 23.8, -15),
]
SFX = -6
sfx = np.zeros((N, 2))
for n, t, g in cues: place(sfx, S[n], t, db(g + SFX))

out = musbus + sfx + vo
fo = int(0.5 * SR); out[-fo:] *= np.linspace(1, 0, fo)[:, None] ** 2
tmp = f'{here}/_pre.f32'; out.astype(np.float32).tofile(tmp)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-i', tmp,
                '-af', 'loudnorm=I=-14:TP=-1.0:LRA=9', '-ar', str(SR), f'{here}/mix.wav'], check=True)
os.remove(tmp)
bed = musbus + sfx
for k, a, b, t in VO:
    i = int(t * SR); j = i + int(min(b - a, 3) * SR); m = act[i:j]
    r = lambda x: 20 * np.log10(np.sqrt((x[i:j][m] ** 2).mean()) + 1e-9)
    print(f'{k}@{t:5.2f}  VO {r(vo):6.1f}  music {r(musbus):6.1f}  sfx {r(sfx):6.1f}  gap {r(vo) - r(bed):5.1f}')
print('mix.wav')
