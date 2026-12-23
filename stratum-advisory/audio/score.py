# Original score for the Stratum Advisory film: real grand piano samples (Salamander) + sampled strings (FluidR3). D major, 72 BPM, bars every 3.333 s.
# Kept in the middle of the keyboard: no bells, no plucks, nothing above A5. The line snaps straight on bar 6 (20.0 s), where the strings enter.
import numpy as np, os, subprocess, mido
from scipy.signal import butter, sosfilt, fftconvolve
import scipy.io.wavfile as wf
SR = 44100; DUR = 65.5; N = int(SR * (DUR + 4)); BEAT = 60 / 72; BAR = 4 * BEAT; here = os.path.dirname(os.path.abspath(__file__)); rng = np.random.default_rng(8)
def dec(p): return np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True, check=True).stdout, np.float32).reshape(-1, 2).astype(float)
def filt(x, f, k='low', o=2): return sosfilt(butter(o, f, k, fs=SR, output='sos'), x, axis=0)
NAMES = {'C': 0, 'D#': 3, 'F#': 6, 'A': 9}; cache = {}
def sample(m, v):
    if (m, v) in cache: return cache[m, v]
    base = min(((o + 1) * 12 + s for o in range(1, 7) for s in NAMES.values()), key=lambda b: abs(b - m)); nm = [k for k, s in NAMES.items() if s == base % 12][0] + str(base // 12 - 1)
    x = dec(f'{here}/instruments/v{v}/{nm}v{v}.ogg')[:int(9 * SR)]; on = np.argmax(np.abs(x).max(1) > .02 * np.abs(x).max()); x = x[max(0, on - 60):]
    r = 2 ** ((m - base) / 12); i = np.arange(0, len(x) - 1, r); x = np.stack([np.interp(i, np.arange(len(x)), x[:, c]) for c in (0, 1)], 1); cache[m, v] = x / np.abs(x[:SR]).max(); return cache[m, v]
P = np.zeros((N, 2))
def note(m, t, g, d=3.2, v=4):
    x = sample(m, v)[:int((d + .5) * SR)].copy(); r = int(.5 * SR); x[-r:] *= np.linspace(1, 0, r)[:, None] ** 2; i = int(max(0, t + rng.normal(0, .006)) * SR); j = min(N, i + len(x)); P[i:j] += x[:j - i] * g * rng.uniform(.9, 1.06)
D, Bm, G, A, As, Em, DF, Em6 = [50, 57, 62, 66, 69], [47, 54, 59, 62, 66], [43, 50, 55, 59, 62], [45, 52, 57, 61, 64], [45, 52, 57, 62, 64], [40, 47, 52, 55, 59], [42, 50, 57, 62, 66], [40, 47, 52, 55, 61]
PROG = [[D], [Bm], [G], [DF], [Em, As], [Em6, A], [D], [G], [DF, A], [Bm], [G], [DF, A], [Bm], [G], [Em, A], [DF, G], [G, A], [D], [G], [D]]
UP = [0, 2, 3, 4, 3, 2, 3, 2]
for b, ch in enumerate(PROG):
    span = BAR / len(ch)
    for h, nt in enumerate(ch):
        t0 = b * BAR + h * span; note(nt[0], t0, .34 if b != 5 else .42, span + .8); 
        if b == 19: [note(m, t0 + .03 * k, .2, 5) for k, m in enumerate([57, 62, 66, 69])]; continue
        for k in range(1, int(round(span / (BEAT / 2)))):
            tt = t0 + k * BEAT / 2; full = 6 <= b <= 16
            if not full and k % 2: continue                                   # quarter notes only while we listen to the residents
            if (b == 4 and h) or b == 5: 
                if k % 4: continue                                            # almost nothing under the knot
            if b == 18 and k > 5: continue
            i = UP[k % 8]; note(nt[i], tt, (.15 if k % 2 else .2) * (1.1 if b >= 12 else 1), 2.6)
q = lambda bar, beat: bar * BAR + beat * BEAT
MEL = [(0, 2, 69), (1, 2, 66), (2, 0, 71), (2, 2, 69), (3, 0, 66), (3, 2, 69), (6, 0, 74), (6, 2, 69), (7, 0, 71), (7, 2, 74), (8, 0, 69), (8, 2, 73), (9, 0, 74), (9, 3, 71), (10, 0, 74), (10, 2, 71), (11, 0, 74), (11, 2, 76), (12, 0, 78), (12, 2, 74),
    (13, 0, 74), (13, 2, 71), (14, 0, 76), (14, 2, 73), (15, 0, 74), (15, 2, 71), (15, 3, 74), (16, 0, 74), (16, 1, 71), (16, 2, 76), (16, 3, 73), (17, 0, 74), (17, 2, 69), (18, 0, 71), (18, 2, 74), (19, 0, 74)]
for b, bt, m in MEL: note(m, q(b, bt) + .012, .30, 3.4, 4 if b < 12 else 8)
# strings: enter on the turn, open out as the building rises, stay behind the voice
mid = mido.MidiFile(ticks_per_beat=960); tr = mido.MidiTrack(); mid.tracks.append(tr); ev = [(0, mido.MetaMessage('set_tempo', tempo=mido.bpm2tempo(72))), (0, mido.Message('program_change', program=49, channel=0)), (0, mido.Message('program_change', program=42, channel=1))]
tk = lambda t: int(round(t / BEAT * 960)); LEV = {5: 34, 6: 58, 7: 56, 8: 60, 9: 60, 10: 64, 11: 68, 12: 66, 13: 66, 14: 72, 15: 78, 16: 88, 17: 84, 18: 66, 19: 60}
for b, ch in enumerate(PROG):
    if b < 5: continue
    span = BAR / len(ch)
    for h, nt in enumerate(ch):
        a, z = b * BAR + h * span, b * BAR + (h + 1) * span + (.35 if b < 19 else 0)
        for m, c in [(nt[0], 1)] + ([] if b == 5 else [(x, 0) for x in nt[2:5]]): ev += [(tk(a), mido.Message('note_on', note=m, velocity=LEV[b], channel=c)), (tk(min(z, DUR)), mido.Message('note_off', note=m, channel=c))]
        for c in (0, 1): ev += [(tk(a + s * span), mido.Message('control_change', control=11, value=int(LEV[b] * (.82 + .25 * np.sin(np.pi * s))), channel=c)) for s in np.linspace(0, 1, 9)[:-1]]
ev.sort(key=lambda e: (e[0], e[1].type == 'note_on')); last = 0
for a, m in ev: tr.append(m.copy(time=a - last)); last = a
mid.save(f'{here}/_s.mid'); subprocess.run(['fluidsynth', '-ni', '-q', '-R', '0', '-C', '0', '-g', '0.7', '-r', str(SR), '-F', f'{here}/_s.wav', '/usr/share/sounds/sf2/FluidR3_GM.sf2', f'{here}/_s.mid'], check=True, capture_output=True)
s = dec(f'{here}/_s.wav'); s = np.pad(s, ((0, max(0, N - len(s))), (0, 0)))[:N]; s = filt(filt(s, 3200), 90, 'high'); os.remove(f'{here}/_s.mid'); os.remove(f'{here}/_s.wav')
rms = lambda x: np.sqrt((x ** 2).mean()); P = filt(P, 5200); s *= rms(P[int(20 * SR):int(55 * SR)]) / rms(s[int(20 * SR):int(55 * SR)]) * .62
n = int(2.4 * SR); t = np.arange(n) / SR; dry = P + s; out = dry * .85
for c in (0, 1): ir = filt(rng.standard_normal(n) * np.exp(-t * 2.7), 4200); ir /= np.sqrt((ir ** 2).sum()); out[:, c] += fftconvolve(dry[:, c], ir)[:N] * .30
out = out[:int(DUR * SR)]; f = int(1.6 * SR); out[-f:] *= np.linspace(1, 0, f)[:, None] ** 1.4; out /= np.abs(out).max() / .89
wf.write(f'{here}/music.wav', SR, (out * 32767).astype(np.int16))
for a in range(0, 65, 5): x = out[a * SR:(a + 5) * SR].mean(1); F = np.abs(np.fft.rfft(x)) ** 2; fr = np.fft.rfftfreq(len(x), 1 / SR); print(f'{a:2}s rms {20*np.log10(rms(x)):.1f}  energy>2kHz {100*F[fr>2000].sum()/F.sum():.2f}%')
