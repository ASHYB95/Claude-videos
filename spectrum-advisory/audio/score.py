# Original score. Pure synthesis (numpy/scipy), no samples. Soft piano + strings, D major, 72 BPM, a bar line on 9.70 s (the turn).
import numpy as np, os
from scipy.signal import butter, sosfilt, fftconvolve
import scipy.io.wavfile as wf
SR = 44100; DUR = 30.0; N = int(SR * (DUR + 3)); BEAT = 60 / 72; BAR = 4 * BEAT; B0 = 9.7 - 3 * BAR   # bar 0 starts at -0.3 s
here = os.path.dirname(os.path.abspath(__file__)); rng = np.random.default_rng(12)
L = np.zeros(N); R = np.zeros(N)
def lp(x, f, o=2): return sosfilt(butter(o, f, 'low', fs=SR, output='sos'), x)
def hz(m): return 440 * 2 ** ((m - 69) / 12)
def st(x, t, g=1.0, pan=0.0):
    i = int(round(t * SR))
    if i < 0: x = x[-i:]; i = 0
    j = min(N, i + len(x))
    if j > i: L[i:j] += x[:j - i] * g * (1 - max(0, pan)); R[i:j] += x[:j - i] * g * (1 + min(0, pan))
def piano(m, d=2.6, vel=1.0):
    n = int(d * SR); t = np.arange(n) / SR; f = hz(m); x = np.zeros(n)
    for k, (a, dec) in enumerate([(1, 2.0), (.42, 3.0), (.2, 4.5), (.1, 6), (.05, 8)]):
        fk = f * (k + 1) * (1 + .0004 * (k + 1) ** 2); x += a * (np.sin(2 * np.pi * fk * t) + .6 * np.sin(2 * np.pi * fk * 1.0009 * t)) * np.exp(-t * dec * (.6 + f / 900))
    x += .025 * rng.standard_normal(n) * np.exp(-t * 90); a = int(.005 * SR); x[:a] *= np.linspace(0, 1, a); r = int(.08 * SR); x[-r:] *= np.linspace(1, 0, r)
    return lp(x, 1500 + 2300 * vel) * vel
def strings(ms, d, bright=1900, att=.9):
    n = int(d * SR); t = np.arange(n) / SR; x = np.zeros(n)
    for m in ms:
        for det in (-.004, 0, .0045):
            ph = np.cumsum(hz(m) * (1 + det) * (1 + .0028 * np.sin(2 * np.pi * 5.1 * t + rng.uniform(0, 6)))) / SR; x += 2 * (ph % 1) - 1
    return lp(x / (3 * len(ms)), bright) * np.minimum(1, t / att) * np.minimum(1, (d - t) / .9)
def pizz(m, vel=1.0):
    n = int(.5 * SR); t = np.arange(n) / SR; f = hz(m); return sum(a * np.sin(2 * np.pi * f * k * t) * np.exp(-t * (9 + 5 * k)) for k, a in [(1, 1), (2, .5), (3, .22)]) * np.minimum(1, t / .003) * vel
D, Bm, Gc, A, As, Em, DF = [50, 57, 62, 66, 69], [47, 54, 59, 62, 66], [43, 50, 55, 59, 62], [45, 52, 57, 61, 64], [45, 52, 57, 62, 64], [40, 47, 52, 55, 59], [42, 50, 57, 62, 66]
Em6 = [40, 47, 52, 55, 61]                              # the knot: an unresolved C sharp
PROG = [[D], [Bm, Gc], [Em, Em6], [D], [Gc, DF], [Bm, Gc], [Em, A], [Gc, A], [D]]
ARP = [0, 2, 3, 4, 3, 2, 1, 2]
for b, ch in enumerate(PROG):
    t0 = B0 + b * BAR; span = BAR / len(ch)
    for h, nt in enumerate(ch):
        for k in range(int(round(span / (BEAT / 2)))):
            tt = t0 + h * span + k * BEAT / 2
            if b == 0 and k % 2: continue                # opens sparse
            if b == 2 and k % 4 in (1, 3): continue      # thin under the knot
            if b == 8 and k > 4: continue                # let the last chord ring
            i = ARP[k % 8]; st(piano(nt[i] + (12 if i >= 3 else 0), 2.8, .5 + .14 * (k % 4 == 0) + (.1 if b >= 3 else 0)), tt, .15, .25 if k % 2 else -.25)
        st(piano(nt[0] - 12 if nt[0] > 44 else nt[0], 3.6, .75), t0 + h * span, .17)
        if b >= 3: st(strings([m + 12 for m in nt[1:4]], span + 1.1, 1500 + 130 * b), t0 + h * span - .3, [.05, .05, .055, .06, .085, .09][b - 3], -.15); st(strings([nt[0]], span + 1.1, 800), t0 + h * span - .3, .06, .15)
        if b == 2: st(strings([61 if h else 64, 67], span + .6, 1300), t0 + h * span, .03 + .012 * h, .1)
        if 4 <= b <= 6:
            for k in range(int(round(span / (BEAT / 2)))): st(pizz(nt[[0, 2, 1, 2][k % 4]] + 12, .8 if k % 2 == 0 else .5), t0 + h * span + k * BEAT / 2, .09, .3)
q = lambda beat: 9.7 + beat * BEAT                       # melody: rises with the building, resolves on the logo
for beat, m in [(0, 74), (1, 78), (2, 81), (4, 83), (6, 81), (8, 78), (10, 79), (12, 76), (14, 81), (15, 85), (16, 79), (17, 83), (18, 81), (19, 85), (20, 86), (22, 81), (23, 86)]:
    st(piano(m, 3.4, .8), q(beat) + .015, .105, .1)
st(strings([62, 66, 69, 74], 4.2, 2300), q(20) - .2, .08)
n = int(2.6 * SR); t = np.arange(n) / SR; ir = [lp(rng.standard_normal(n) * np.exp(-t * 2.4), 4800) for _ in '12']; ir = [i / np.sqrt((i ** 2).sum()) for i in ir]
o = np.stack([x * .8 + fftconvolve(x, i)[:N] * .42 for x, i in zip((L, R), ir)], 1)[:int(DUR * SR)]
f = int(1.1 * SR); o[-f:] *= np.linspace(1, 0, f)[:, None] ** 1.5; o /= np.abs(o).max() / .89
wf.write(f'{here}/music.wav', SR, (o * 32767).astype(np.int16)); print('music.wav', len(o) / SR)
