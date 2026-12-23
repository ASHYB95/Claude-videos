"""Foley (synthesised), narration and score -> sound/mix.wav.  Run from the Lemo-Opuscar folder: .venv/bin/python <this file>"""
import os, sys, re, json, numpy as np, soundfile as sf
from scipy.signal import resample_poly, fftconvolve
from scipy.ndimage import uniform_filter1d
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(HERE); sys.path.insert(0, os.path.join(os.getcwd(), 'core/audio'))
import sfx as X
from sfx import SR, t_, env_exp, bp, lp, hp, norm, add
R = np.random.default_rng(1931); DUR = 40.0; N = int(DUR * SR); FX = np.zeros((N, 2)); VOX = np.zeros((N, 2))
nz = lambda d: R.standard_normal(len(t_(d)))
def sweep(f0, f1, d, c=1.): tt = t_(d); return np.sin(2 * np.pi * np.cumsum(f0 + (f1 - f0) * (tt / d) ** c) / SR)
def parts(fs, d, taus, amps): tt = t_(d); return norm(sum(a * np.sin(2 * np.pi * f * tt) * np.exp(-tt / k) for f, k, a in zip(fs, taus, amps)))
def wood(f=900, d=.1): return norm(parts([f, f * 1.52], d, [.02, .01], [1, .5]) + hp(nz(d), 2000) * env_exp(d, .0015) * .3)
def whistle(f0, f1, d): tt = t_(d); f = f0 * (f1 / f0) ** (tt / d) * (1 + .012 * np.sin(2 * np.pi * 6 * tt)); e = np.minimum(1, tt / .03) * np.minimum(1, (d - tt) / .06); return norm(np.sin(2 * np.pi * np.cumsum(f) / SR) * e + bp(nz(d), 1500, 5000) * .03 * e)
def boing(f=200, d=.5, k=.35): tt = t_(d); f_ = f * (1 + k * np.sin(2 * np.pi * 13 * tt) * np.exp(-tt * 4)); ph = 2 * np.pi * np.cumsum(f_) / SR; return norm((np.sin(ph) + .4 * np.sin(2 * ph) + .2 * np.sin(3 * ph)) * np.exp(-tt * 5))
def bell(d):
    out = np.zeros(int((d + .12) * SR))
    for k in range(int(d * 20)):
        s = int(k / 20 * SR); b = parts([2100 + (k % 2) * 180, 3350, 5200], .12, [.05, .03, .02], [1, .7, .4]); m = min(len(b), len(out) - s); out[s:s + m] += b[:m]
    return norm(out)
def honk(p=1.):   # a small, indignant goose
    d = .17; tt = t_(d); f = 420 * p * (1 + .35 * np.exp(-tt * 60) - .18 * tt / d); saw = 2 * ((np.cumsum(f) / SR) % 1) - 1
    return norm((bp(saw, 700, 1300) + .7 * bp(saw, 1900, 2900)) * np.sin(np.pi * tt / d) ** .4 * (1 + .3 * np.sin(2 * np.pi * 55 * tt)))
def wind(d): tt = t_(d); return norm(bp(nz(d), 350, 1100) * (.55 + .45 * np.sin(2 * np.pi * .9 * tt)) * np.minimum(1, tt / .3) * np.minimum(1, (d - tt) / .1))
def fluff(): return norm(lp(nz(.16), 900) * env_exp(.16, .04))
def smack(v): d = .3; return norm(X.thump(1, 95)[:int(d * SR)] * .9 + np.pad(bp(nz(.05), 900, 3500) * env_exp(.05, .008), (0, int(d * SR) - int(.05 * SR))) * .6)
def fx(t, x, g, pan=0.): add(FX, np.asarray(x, np.float64), t, g, pan)
# 1-2 window, profile
for t in (0., .5, 1., 1.5): fx(t + .02, wood(700), .10, .4)
for t in (2.5, 3., 3.5): fx(t, norm(bp(nz(.06), 900, 2600) * env_exp(.06, .015)), .10, -.1); fx(t + .02, sweep(1500, 2100, .07) * np.sin(np.pi * t_(.07) / .07), .05, -.2)
# 3 door, hops, title
fx(3.97, X.thump(1, 75), .75, .3); fx(3.98, wood(260, .25), .4, .3); fx(4.3, norm(sweep(400, 1900, .14) * np.sin(np.pi * t_(.14) / .14)), .2)
for t in (4.75, 5.25): fx(t, boing(330, .22, .25), .14, -.1)
# 4 robbed: wind, teeth, geese
fx(5.5, wind(5.0), .20, -.25)
for k in range(26): fx(5.7 + k * .062, wood(2300 + 300 * (k % 2), .03), .06, -.1)
for i, t in enumerate((8.3, 8.65, 9.0)):
    fx(t, honk(1 + .1 * i), .22, -.35 + .1 * i); fx(t + .2, honk(.94 + .1 * i), .13, -.35 + .1 * i)
for k in range(11): fx(8.35 + k * .166, norm(sweep(700, 380, .04) * env_exp(.04, .012)), .06, -.3)
# 5 blanket
fx(10.42, X.whoosh(.35), .35); fx(10.55, fluff(), .3)
# 6 snooze: ring, smack, ring, smack
src = open(os.path.join(ROOT, 'shots.js')).read(); H = [float(v) for v in re.search(r'HITS = \[([^\]]+)\]', src).group(1).split(',')]
fx(13.55, bell(H[0] - 13.6), .11)
for i, t in enumerate(H):
    fx(t, smack(1), .5 if i < 4 else .36); fx(t, boing(230 + 14 * i, .2, .3), .13)
    e = H[i + 1] if i + 1 < len(H) else t
    if e - t > .3: fx(t + .2, bell(e - t - .22), .10)
    elif e > t: fx(t + .14, bell(.09), .08)
for k in range(7): fx(19.5 + k * .5 + .02, sweep(500 + 90 * (k % 3), 1100 + 90 * (k % 3), .09) * np.sin(np.pi * t_(.09) / .09), .09, .3)   # dishes hop
for k in range(5): fx(24.65 + k * .17, norm(bp(nz(.07), 2500, 5000) * np.sin(np.pi * t_(.07) / .07)), .09, .3)   # the lemon edges away
# 7 feast, 8 famine
fx(19.52, parts([1568, 3136, 4700, 2350], .9, [.35, .2, .1, .25], [1, .4, .2, .3]), .22, .3)
fx(22.98, whistle(900, 240, .5), .16, -.2); fx(23.45, norm(lp(nz(.3), 700) * env_exp(.3, .06) + sweep(200, 90, .3) * env_exp(.3, .08)), .35, -.3)
tt = t_(3.9); fx(23.05, norm(np.sin(2 * np.pi * 100 * tt) + .5 * np.sin(2 * np.pi * 200 * tt)) * np.minimum(1, (3.9 - tt) / .1), .018, .3)
for t in (24.3, 25.9): d = .8; fx(t, norm(bp(nz(d), 200, 700) * np.sin(np.pi * t_(d) / d) * (.5 + .5 * np.sin(2 * np.pi * 24 * t_(d)))), .09, .3)
# 9 page, 10 pillow, kick, click
fx(27.1, norm(bp(nz(.28), 1500, 6000) * np.sin(np.pi * t_(.28) / .28) ** 2), .10, -.2); fx(29.7, norm(bp(nz(.3), 1500, 6000) * np.sin(np.pi * t_(.3) / .3) ** 2), .12, -.2)
for t in (32.38, 32.88): fx(t, fluff(), .55, -.1)
fx(33.48, X.whoosh(.25), .3, .2); fx(33.65, boing(260, .35, .3), .16, .2); fx(34.1, fluff(), .3)
fx(36.74, np.concatenate([hp(nz(.02), 3000) * env_exp(.02, .002), np.zeros(1500), hp(nz(.02), 2500) * env_exp(.02, .003)]), .5, -.4)
# 11 eyes, card
for t in (37.31,): fx(t, parts([3200, 4800], .06, [.012, .008], [1, .5]), .14)
fx(37.5, norm(sweep(300, 1700, .13) * np.sin(np.pi * t_(.13) / .13)), .25)
# narration: a light period microphone, words stay clear
lines = re.findall(r"\['(v\d+|end)', ([\d.]+),", open(os.path.join(ROOT, 'story.js')).read()); mask = np.zeros(N); spans = []
def ir(d=.22): x = R.standard_normal(len(t_(d))) * np.exp(-t_(d) / .05); return x / np.abs(x).sum() * 6
IR = ir()
for i, t in lines:
    t = float(t)
    if t >= DUR - .1 or (t > 37.2 and i != 'end'): continue
    y, sr = sf.read(os.path.join(ROOT, 'voices', i + '.wav')); y = resample_poly(y, SR, sr)
    if i == 'v07': y = y[:int(4.97 * SR)].copy(); y[-int(.05 * SR):] *= np.linspace(1, 0, int(.05 * SR))   # stops where the light goes off
    y = lp(hp(y, 150, 2), 7000, 2); y = np.tanh(y / np.abs(y).max() * 1.5) / np.tanh(1.5); y = y + fftconvolve(y, IR)[:len(y)] * .06; y = X.compress(norm(y), .3, 2.6)
    act = np.abs(y) > .05 * np.abs(y).max(); y = y / np.sqrt((y[act] ** 2).mean()) * .20
    add(VOX, y, t, 1.); a = int(t * SR); mask[max(0, a - 2400):a + len(y) + 2400] = 1; spans.append((i, t, t + len(y) / SR))
mus, _ = sf.read(os.path.join(HERE, 'score.wav')); duck = uniform_filter1d(mask, int(.14 * SR)); mus = mus[:N] * 1.15 * (1 - .60 * duck)[:, None]
def optical(x):   # 1930s soundtrack: narrower band, slight wow and flutter
    y = np.stack([hp(lp(x[:, c], 7200, 2), 90, 2) for c in range(2)], 1); tt = np.arange(N) / SR
    ix = np.clip(np.arange(N) - 40 + (.00025 * np.sin(2 * np.pi * .6 * tt) + .00005 * np.sin(2 * np.pi * 7 * tt)) * SR, 0, N - 1); a = ix.astype(int); f = (ix - a)[:, None]
    return np.tanh((y[a] * (1 - f) + y[np.minimum(a + 1, N - 1)] * f) * 1.3) / np.tanh(1.3)
bus = optical(mus + FX * .9 * (1 - .30 * duck)[:, None])
bed = bp(R.standard_normal(N), 800, 6000) * .0022; per = SR / 24
for k in range(int(DUR * 24)): s = int(k * per); c = hp(R.standard_normal(200), 1500) * np.exp(-np.arange(200) / 30); bed[s:s + 200] += c[:max(0, min(200, N - s))] * .006
for p in (R.random(int(DUR * 6)) * (N - 100)).astype(int): bed[p:p + 40] += R.standard_normal(40) * np.exp(-np.arange(40) / 10) * .02
mix = bus + VOX + bed[:, None]
for c in range(2): mix[:, c] = X.limit(mix[:, c], .9)
sf.write(os.path.join(HERE, 'mix.wav'), mix.astype(np.float32), SR); sf.write(os.path.join(HERE, 'vox.wav'), VOX.astype(np.float32), SR)
db = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9)
for i, a, b in spans: s = slice(int(a * SR), int(b * SR)); print(f'{i:4} {a:5.2f}-{b:5.2f}  voice over music+fx: {db(VOX[s]) - db(bus[s]):+.1f} dB')
print('silence after the click', round(db(mix[int(36.85 * SR):int(37.28 * SR)]), 1), 'dB | peak', round(float(np.abs(mix).max()), 2))
