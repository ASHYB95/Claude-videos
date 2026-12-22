# Original score for "First light, last light" (Panchshil × YOO Villas & Omnia). Pure synthesis, no samples.
# Felt piano arpeggios over a string pad, D major, bar = 2.2 s (109 BPM 4/4), first downbeat 0.12 s, so
# downbeats land on the Omnia cut (11.12 s, bar 5: strings open up, cello enters) and the end card
# (17.72 s, bar 8: final Dmaj9 rings out). Writes $WORK/audio/music.wav (24-bit, 48 kHz).
import numpy as np, os, subprocess
from scipy.signal import butter, sosfilt, fftconvolve

WORK = os.environ.get('WORK', '/tmp/panchshil-work')
SR = 48000; DUR = 21.2; N = int(SR * DUR)
BAR = 2.2; T0 = 0.12; E8 = BAR / 8
rng = np.random.default_rng(7)
L = np.zeros(N); R = np.zeros(N)

def lp(x, f, o=2): return sosfilt(butter(o, f, 'low', fs=SR, output='sos'), x)
def hp(x, f, o=2): return sosfilt(butter(o, f, 'high', fs=SR, output='sos'), x)
def hz(m): return 440 * 2 ** ((m - 69) / 12)
def put(x, t, g=1.0, pan=0.0):
    i = int(round(t * SR)); j = min(N, i + len(x))
    if j <= i: return
    L[i:j] += x[:j - i] * g * np.sqrt(0.5 * (1 - pan)); R[i:j] += x[:j - i] * g * np.sqrt(0.5 * (1 + pan))

def piano(m, vel=0.7, dur=3.5):
    """Soft felt piano: stretched harmonics, per-partial decay, gentle hammer thump."""
    n = int(dur * SR); t = np.arange(n) / SR; f0 = hz(m); x = np.zeros(n)
    bright = 0.55 + 0.45 * vel
    for k in range(1, 11):
        fk = k * f0 * np.sqrt(1 + 0.00035 * k * k)
        if fk > 9000: break
        a = (bright ** (k - 1)) / k ** 1.15
        dec = 0.9 + 0.55 * k + f0 / 900
        x += a * np.sin(2 * np.pi * fk * t + rng.uniform(0, 6.28)) * (0.75 * np.exp(-t * dec) + 0.25 * np.exp(-t * dec * 0.18))
    att = np.minimum(1, t / 0.004)
    thump = hp(lp(rng.standard_normal(n), 900), 90) * np.exp(-t * 60) * 0.03
    x = (x * att + thump) * vel
    rel = int(0.25 * SR); x[-rel:] *= np.linspace(1, 0, rel)
    return lp(x, 2600 + 2500 * vel)

def string_pad(m, dur, att=0.9, rel=1.4, cutoff=2200, g=1.0):
    n = int((dur + rel) * SR); t = np.arange(n) / SR; f = hz(m); x = np.zeros(n)
    vib = 1 + 0.0025 * np.sin(2 * np.pi * 5.1 * t + rng.uniform(0, 6.28)) * np.minimum(1, t / 1.2)
    for d in (-0.0018, 0.0, 0.0021):
        ph = np.cumsum(f * (1 + d) * vib) / SR
        x += 2 * (ph % 1) - 1
    x = lp(lp(x, cutoff), cutoff * 1.4)
    e = np.minimum(1, t / att); hold = int(dur * SR)
    e[hold:] *= np.exp(-(t[hold:] - dur) / (rel / 4))
    return hp(x * e * g / 3, 60)

# harmony ---------------------------------------------------------------------------------------------
# (bass, chord tones for the pad, arpeggio pattern)
D, Bm, G, A = 38, 35, 31, 33
BARS = [
    (D,  [62, 66, 69, 73],  [50, 57, 62, 64, 66, 69, 66, 64]),          # 0  Dmaj9
    (Bm, [59, 62, 66, 69],  [47, 54, 59, 61, 62, 66, 62, 61]),          # 1  Bm(add9)
    (G,  [59, 62, 66, 67],  [43, 50, 55, 57, 59, 62, 59, 57]),          # 2  Gmaj7
    (A,  [57, 62, 64, 69],  [45, 52, 57, 59, 62, 64, 62, 61]),          # 3  Asus4 → A
    (Bm, [59, 62, 66, 69],  [47, 54, 59, 61, 62, 66, 69, 73]),          # 4  Bm, climbing into the lift
    (G,  [62, 66, 67, 71],  [43, 50, 55, 59, 62, 66, 67, 71]),          # 5  Gmaj7 — LIFT (Omnia)
    (42, [62, 66, 69, 74],  [42, 50, 57, 62, 66, 69, 74, 69]),          # 6  D/F#
    (40, [62, 64, 67, 71],  [40, 47, 55, 59, 62, 64, 67, 69]),          # 7  Em9 → A7sus
    (D,  [62, 66, 69, 73, 76], None),                                    # 8  Dmaj9 final
]
MEL = {  # sparse top-line melody (bar, eighth, midi, vel)
    (0, 0): (78, .42), (0, 5): (76, .30), (1, 0): (74, .40), (1, 6): (73, .28), (2, 0): (71, .40),
    (2, 4): (74, .30), (3, 0): (76, .42), (3, 6): (73, .3), (4, 0): (74, .45), (4, 4): (78, .4),
    (5, 0): (79, .48), (5, 4): (78, .42), (6, 0): (81, .42), (6, 5): (78, .4), (7, 0): (79, .5),
    (7, 4): (76, .42), (7, 6): (73, .4), (8, 0): (78, .5),
}

for b, (bass, pad, arp) in enumerate(BARS):
    t = T0 + b * BAR
    lift = b >= 5
    final = b == 8
    # piano bass note on the downbeat
    put(piano(bass + 12 if bass < 36 else bass, 0.55, 4.0), t, 0.55 if b != 6 else 0.4, -0.15)
    # arpeggio in eighths (swayed velocities, tiny humanised timing)
    if arp:
        for k, m in enumerate(arp):
            v = (0.42 if k % 2 == 0 else 0.30) + (0.08 if lift else 0) + rng.uniform(-0.04, 0.04)
            put(piano(m, v, 2.6), t + k * E8 + rng.uniform(-0.006, 0.006), 0.5, 0.25 if m > 60 else -0.1)
    else:   # final chord, rolled
        for k, m in enumerate([38, 50, 57, 62, 66, 69, 73, 76]):
            put(piano(m, 0.5, 4.5), t + k * 0.045, 0.5, -0.2 + k * 0.05)
    # melody
    for (bb, e), (m, v) in MEL.items():
        if bb == b: put(piano(m, v + 0.08, 3.0), t + e * E8, 0.62, 0.1)
    # strings
    dur = BAR + (1.0 if final else 0.15)
    g = 0.11 if not lift else 0.16
    for m in pad:
        put(string_pad(m, dur, att=0.9 if b == 0 else 0.35, cutoff=1800 if not lift else 2800, g=g), t - 0.05, 1, rng.uniform(-0.5, 0.5))
    if lift:   # cello + high violins open up for Omnia
        put(string_pad(bass + 12 if bass < 36 else bass, dur, att=0.4, cutoff=900, g=0.2), t - 0.05, 1, -0.3)
        put(string_pad(pad[-1] + 12, dur, att=0.6, cutoff=4200, g=0.05), t - 0.05, 1, 0.4)
    if final:
        put(string_pad(38, 3.4, att=0.5, rel=2.0, cutoff=700, g=0.16), t, 1, 0)

# soft air swell into the lift (10.0 → 11.12)
n = int(1.12 * SR); tt = np.arange(n) / SR
sw = hp(lp(rng.standard_normal(n), 6000), 1500) * (tt / tt[-1]) ** 3 * 0.05
put(sw, 10.0, 1, -0.3); put(hp(lp(rng.standard_normal(n), 6000), 1500) * (tt / tt[-1]) ** 3 * 0.05, 10.0, 1, 0.3)

# reverb: decorrelated stereo noise IR, RT60 ≈ 2.4 s, 18 ms pre-delay
irn = int(2.8 * SR); it = np.arange(irn) / SR
def ir():
    x = rng.standard_normal(irn) * np.exp(-it * 6.9 / 2.4); x = lp(x, 5200); x[:int(0.018 * SR)] = 0
    return x / np.sqrt((x ** 2).sum())
wetL = fftconvolve(L, ir())[:N]; wetR = fftconvolve(R, ir())[:N]
outL = L * 0.78 + wetL * 0.42; outR = R * 0.78 + wetR * 0.42
mix = np.stack([hp(outL, 38, 4), hp(outR, 38, 4)], 1)
fade = int(0.8 * SR); mix[-fade:] *= np.linspace(1, 0, fade)[:, None] ** 2
mix /= np.abs(mix).max() * 1.12
os.makedirs(f'{WORK}/audio', exist_ok=True)
tmp = f'{WORK}/audio/_music.f32'; mix.astype(np.float32).tofile(tmp)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-i', tmp,
                '-c:a', 'pcm_s24le', f'{WORK}/audio/music.wav'], check=True)
os.remove(tmp)
print('music.wav', DUR, 's')
