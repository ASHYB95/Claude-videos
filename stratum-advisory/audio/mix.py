# VO (George) + score + a few soft recorded effects -> mix.wav at -14 LUFS. Prints the balance, since it can't be judged by ear here.
# Effects are deliberately few: room tone outside the old and new building, air on the big camera moves, one soft set-down per floor. Pop-ups and lit windows have no sound; the voice names them.
# audio/library/*.mp3 are Epidemic Sound recordings (ids in CREDITS) and are not committed.
import numpy as np, subprocess, os, json
from scipy.signal import butter, sosfilt, fftconvolve
SR = 44100; DUR = 65.5; N = int(SR * DUR); here = os.path.dirname(os.path.abspath(__file__)); root = os.path.dirname(here); db = lambda x: 10 ** (x / 20); T = np.arange(N) / SR
def load(p): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True, check=True).stdout, np.float32).reshape(-1, 2).astype(float)
def filt(x, f, k='low', o=2): return sosfilt(butter(o, f, k, fs=SR, output='sos'), x, axis=0)
def place(buf, x, t, g=1.0):
    i = max(0, int(t * SR)); j = min(N, i + len(x))
    if j > i: buf[i:j] += x[:j - i] * g
def slow(x, r): i = np.arange(0, len(x) - 1, r); return np.stack([np.interp(i, np.arange(len(x)), x[:, c]) for c in (0, 1)], 1)
def loud(x, w=.12):                                                          # loudest 120 ms
    m = (x ** 2).mean(1); w = int(w * SR); return np.sqrt(fftconvolve(np.pad(m, (0, max(0, w - len(m)))), np.ones(w) / w, 'valid').max())
lines = json.load(open(f'{root}/voices/lines.json')); words = json.load(open(f'{root}/voices/words_raw.json')); vo = np.zeros((N, 2)); gate = np.zeros(N)
for i, s, _ in lines:
    x = filt(load(f'{root}/voices/vo{i}.mp3'), 75, 'high'); a = np.abs(x).max(1) > .02; place(vo, x * db(-19) / np.sqrt((x[a] ** 2).mean()), s); gate[int((s - .25) * SR):int((s + words[i][-1][2] + .3) * SR)] = 1
# music: sits well under the voice, breathes up slowly between sections (never between words)
k = np.hanning(int(.9 * SR)); k /= k.sum(); gate = fftconvolve(gate, k, 'same'); mus = load(f'{here}/music.wav')[:N]
trim = np.interp(T, [27, 29, 47, 48.5, 57, 58.5], [0, -1.8, -1.8, -5, -5, -3])         # the score swells on its own; hold it back under the words
mus = mus * db(-4.5 - 8 * gate + trim + 3 * np.clip((T - 63.6) / 1, 0, 1))[:, None]
# effects
sfx, amb = np.zeros((N, 2)), np.zeros((N, 2)); lib = lambda n: load(f'{here}/library/{n}.mp3')
room = filt(filt(lib('ambience'), 260, 'high'), 5000); ramp = lambda a, b, c, d: np.clip((T - a) / (b - a), 0, 1) * np.clip((d - T) / (d - c), 0, 1)
seg = lambda st: (lambda x: x * db(-43) / np.sqrt((x ** 2).mean()))(room[int(st * SR):int((st + 16) * SR)])
place(amb, seg(8), 0); amb *= ramp(-.5, 1.2, 14.4, 15.5)[:, None]; b2 = np.zeros((N, 2)); place(b2, seg(96), 48.2); amb += b2 * ramp(48.4, 50, 55.6, 57)[:, None] * db(-1)
air, low = filt(lib('air_clean'), 2200), filt(filt(lib('low_long'), 45, 'high'), 400)
def move(mid, r, g, under=None):                                             # air that peaks as the move is fastest
    x = slow(air, r); x = x * db(g) / loud(x); place(sfx, x, mid - .85 / r)
    if under is not None: y = slow(low, 1.25); y = y * db(under) / loud(y); place(sfx, y, mid - 1.35)
move(3.72, .8, -39); move(15.4, .9, -36, -36); move(19.6, 1.0, -38); move(28.45, .95, -38); move(40.2, .85, -37); move(48.55, .75, -36, -37); move(56.95, .85, -37, -38)
def soften(x, f): x = filt(x, f); n = int(.012 * SR); x[:n] *= np.linspace(0, 1, n)[:, None]; return x / loud(x)
block, thud = soften(lib('block'), 900), soften(lib('low_thud'), 600)
for land, r, g in [(32.5, .85, -34), (34.17, .9, -34.5), (36.67, .82, -34), (39.17, .88, -34.5)]: place(sfx, slow(block, r), land - .02, db(g - 3)); place(sfx, slow(thud, r), land - .12, db(g))
out = vo + mus + sfx + amb; f = int(.5 * SR); out[-f:] *= np.linspace(1, 0, f)[:, None]; tmp = f'{here}/_pre.f32'; out.astype(np.float32).tofile(tmp)
raw = ['ffmpeg', '-v', 'info', '-y', '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-i', tmp]
def lufs(af): m = subprocess.run(raw + ['-af', af + 'loudnorm=print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr; return json.loads(m[m.rindex('{'):])
g = -14 - float(lufs('')['input_i']); lim = f'volume={{}}dB,aresample=176400,alimiter=limit=0.84:attack=3:release=80:level=disabled,aresample=48000'; g += -14 - float(lufs(lim.format(g) + ',')['input_i'])
subprocess.run(raw[:2] + ['error'] + raw[3:] + ['-af', lim.format(g), '-ar', '48000', f'{here}/mix.wav'], check=True); os.remove(tmp)
R = lambda x, a, b, q=None: 20 * np.log10(np.sqrt(((x[a:b] if q is None else x[a:b][q]) ** 2).mean()) + 1e-9); print(f'gain {g:.1f} dB')
for i, s, _ in lines:
    a, b = int(s * SR), int((s + words[i][-1][2]) * SR); q = np.abs(vo[a:b]).max(1) > .02; print(f'{i:3} VO {R(vo,a,b,q):6.1f}  music {R(mus,a,b,q):6.1f}  effects {R(sfx+amb,a,b,q):6.1f}  voice above bed {R(vo,a,b,q)-R(mus+sfx+amb,a,b,q):5.1f} dB')
for n, m in [('push-in', 3.72), ('dark', 15.4), ('line', 19.6), ('rise', 28.45), ('floor1', 32.5), ('floor2', 34.17), ('floor3', 36.67), ('floor4', 39.17), ('into 4', 40.2), ('pull-back', 48.55), ('end', 56.95)]:
    a, b = int((m - .3) * SR), int((m + .4) * SR); print(f'{n:10} effect peak {20*np.log10(loud(sfx[a:b])):6.1f}  music there {R(mus,a,b):6.1f}  ({-19-20*np.log10(loud(sfx[a:b])):.0f} dB under the voice)')
