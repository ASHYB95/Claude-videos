# VO (George, approved takes) + music + SFX -> mix.wav at -14 LUFS. Prints balance per line, since it can't be judged by ear here.
import numpy as np, subprocess, os, json
from scipy.signal import butter, sosfilt, lfilter
SR = 44100; DUR = 30.0; N = int(SR * DUR); here = os.path.dirname(os.path.abspath(__file__)); root = os.path.dirname(here); db = lambda x: 10 ** (x / 20)
def load(p): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True, check=True).stdout, np.float32).reshape(-1, 2).astype(float)
def place(buf, x, t, g=1.0):
    i = max(0, int(t * SR)); j = min(N, i + len(x))
    if j > i: buf[i:j] += x[:j - i] * g
lines = json.load(open(f'{root}/voices/lines.json')); vo = np.zeros((N, 2)); ref = None
for i, s, _ in lines:
    x = load(f'{root}/voices/vo{i}.mp3'); a = np.abs(x).max(1) > .02; r = np.sqrt((x[a] ** 2).mean()); place(vo, x * (db(-19) / r), s)   # even out the takes
mus = load(f'{here}/music.wav')[:N]; act = np.abs(vo).max(1) > .008; w = int(.25 * SR); act = np.convolve(act.astype(float), np.ones(w) / w, 'same') > .02
k = int(.2 * SR); duck = np.convolve(np.where(act, db(-8), 1.0), np.ones(k) / k, 'same'); lift = np.convolve(np.where(np.arange(N) / SR > 28.75, db(5), 1.0), np.ones(k) / k, 'same'); mus = mus * (duck * lift)[:, None] * db(-8)
# synthesised one-offs: a low soft thud for landings, a plucked string for the line snapping taut
t = np.arange(int(.5 * SR)) / SR; rng = np.random.default_rng(3); lp = lambda x, f: sosfilt(butter(2, f, 'low', fs=SR, output='sos'), x)
thud = np.sin(2 * np.pi * (58 * t + 34 * (1 - np.exp(-t * 28)) / 28)) * np.exp(-t * 11) + .35 * lp(rng.standard_normal(len(t)), 700) * np.exp(-t * 45); thud *= np.minimum(1, t / .002)
def pluck(m, d=1.6):
    p = int(SR / (440 * 2 ** ((m - 69) / 12))); x = np.zeros(int(d * SR)); x[:p] = lp(rng.uniform(-1, 1, p), 3800); a = np.zeros(p + 2); a[0] = 1; a[p] = a[p + 1] = -.4985
    return lfilter([1], a, x)
S = {n: load(f'{here}/sfx_{n}.mp3') for n in ['pencil', 'pop', 'slide', 'whoosh', 'shimmer', 'tap', 'swipe', 'tick']}; S['thud'] = np.stack([thud] * 2, 1); pk = pluck(50) + .6 * pluck(62); S['pluck'] = np.stack([pk] * 2, 1)
for n, x in S.items():
    m = (x ** 2).mean(1); w = int(.12 * SR); m = np.pad(m, (0, max(0, w - len(m)))); S[n] = x * db(-20) / np.sqrt(np.convolve(m, np.ones(w) / w, 'valid').max())
cues = [('pencil', 0, -15), ('swipe', 2.2, -9)] + [('pop', a, g) for a, g in [(2.98, -6), (3.42, -5), (3.87, -5), (4.28, -4), (4.7, -3)]] + [('whoosh', 5.25, -9), ('thud', 5.72, -3),
    ('pencil', 6.05, -17), ('pencil', 7.1, -16), ('pencil', 7.8, -15), ('swipe', 9.15, -7), ('pluck', 9.7, -3), ('shimmer', 10.0, -16), ('pop', 11.2, -11), ('pop', 11.4, -11), ('pop', 11.6, -11), ('swipe', 12.9, -9)]
for land in (13.87, 15.12, 16.37, 17.5): cues += [('swipe', land - .68, -15), ('thud', land, -1), ('tap', land, -9)]
cues += [('whoosh', 17.45, -9)] + [('tick', a, -9) for a in (19.9, 20.5, 20.92, 21.06, 21.2)] + [('tick', 21.37, -6), ('whoosh', 22.15, -8), ('pop', 23.9, -3), ('pencil', 24.6, -18), ('shimmer', 25.4, -12), ('whoosh', 26.1, -9), ('thud', 26.4, -4), ('tap', 27.15, -12), ('tap', 27.25, -12)]
sfx = np.zeros((N, 2))
for n, a, g in cues: place(sfx, S[n], a, db(g))
out = vo + mus + sfx; f = int(.4 * SR); out[-f:] *= np.linspace(1, 0, f)[:, None]; tmp = f'{here}/_pre.f32'; out.astype(np.float32).tofile(tmp)
raw = ['ffmpeg', '-v', 'info', '-y', '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-i', tmp]
m = subprocess.run(raw + ['-af', 'loudnorm=I=-14:TP=-1.2:LRA=11:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr; m = json.loads(m[m.rindex('{'):])
subprocess.run(raw[:2] + ['error'] + raw[3:] + ['-af', f"loudnorm=I=-14:TP=-1.2:LRA=11:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}:measured_thresh={m['input_thresh']}:offset={m['target_offset']}", '-ar', '48000', f'{here}/mix.wav'], check=True); os.remove(tmp)
rms = lambda x, a, b, q=None: 20 * np.log10(np.sqrt(((x[a:b] if q is None else x[a:b][q]) ** 2).mean()) + 1e-9)
for i, s, txt in lines:
    a, b = int(s * SR), min(N, int((s + 4.4) * SR)); q = np.abs(vo[a:b]).max(1) > .02; print(i, f'VO {rms(vo,a,b,q):6.1f}  music {rms(mus,a,b,q):6.1f}  sfx {rms(sfx,a,b,q):6.1f}  gap {rms(vo,a,b,q)-rms(mus+sfx,a,b,q):5.1f} dB')
print('music alone 9.0-9.6:', round(rms(mus, int(9 * SR), int(9.6 * SR)), 1), ' 28.7-29.4:', round(rms(mus, int(28.7 * SR), int(29.4 * SR)), 1))
