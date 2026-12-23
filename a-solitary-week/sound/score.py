"""Original score for the 40-second sample: small 1930s hot-jazz band, F major, 120 BPM, one cue per shot.
Run from the Lemo-Opuscar folder: .venv/bin/python <this file>  ->  sound/score.wav
Trumpet, clarinet, trombone, tuba, upright piano, drums, xylophone: CC0 samples; banjo: modelled string."""
import os, sys, numpy as np, soundfile as sf
sys.path.insert(0, os.getcwd())
from core.audio import sampler as S, pluck as PL
from core.audio.sfx import SR, add
from scipy.signal import butter, sosfilt
HERE = os.path.dirname(os.path.abspath(__file__)); DUR = 40.0; B = .5; N = int(DUR * SR); S.seed(7)
out = np.zeros((N + SR * 4, 2), np.float32)
LEAD = dict(tuba_stac=.022, trumpet=.018, trumpet_stac=.012, trumpet_mute=.02, trombone=.02, trombone_stac=.015, clarinet=.015, clarinet_stac=.008, bassoon_stac=.012)
def put(x, t, g=1., pan=0., lead=0.):
    if t - lead < 0: x = x[int((lead - t) * SR):]; t = lead
    add(out, np.asarray(x, np.float32), t - lead, g, pan)
def n(inst, p, t, d, v=.6, g=1., pan=0., **k): put(S.note(inst, p, d, v, **k), t, g, pan, LEAD.get(inst, 0))
def mel(inst, t0, seq, v=.62, g=.8, pan=0., leg=.92):
    for o, d, p in seq:
        if p: n(inst, p, t0 + o * B, d * B * leg, v, g, pan)
CH = dict(F=('F2', 'C2', ['A3', 'C4', 'F4']), D7=('D2', 'A2', ['F#3', 'C4', 'D4']), G7=('G2', 'D2', ['F3', 'B3', 'D4']), C7=('C2', 'G2', ['E3', 'Bb3', 'C4']), Fm=('F2', 'C2', ['Ab3', 'C4', 'F4']),
          Db7=('Db2', 'Ab2', ['F3', 'B3', 'Db4']), Bb=('Bb1', 'F2', ['F3', 'Bb3', 'D4']), Bdim=('B1', 'F2', ['F3', 'Ab3', 'D4']), Dm=('D2', 'A2', ['F3', 'A3', 'D4']), C7b=('C2', 'G2', ['E3', 'Bb3', 'Db4']))
def comp(t0, chords, v=.5, banjo=True, tuba=True, piano=True):   # one chord per two beats: oom (tuba + piano bass), pah (banjo + piano)
    for i, c in enumerate(chords):
        r, f, tri = CH[c]; t = t0 + i * 2 * B; bass = r if i % 2 == 0 else f
        if tuba: n('tuba_stac', bass if S.midi(bass) >= 33 else S.name(S.midi(bass) + 12), t, B * .6, v, 1.0, -.1)
        if piano:
            n('upright', bass, t, B * .8, v, .7, -.2)
            for p in tri: n('upright', p, t + B, B * .35, v * .8, .42, .1)
        if banjo: put(PL.strum('banjo', [S.name(S.midi(p) + 12) for p in tri], B * .5, v * .85, spread=.012), t + B - .012, .42, .35)
def tick(t, v=.35, g=.7): put(S.hit('snare2', 'taps', v), t, g, .05)
def brush(t0, beats, v=.5):
    r = np.random.default_rng(int(t0 * 10))
    for i in range(beats):
        m = int(B * .9 * SR); w = sosfilt(butter(2, [1800, 7000], 'band', fs=SR, output='sos'), r.standard_normal(m)); put(w * np.linspace(0, 1, m) ** .5 * np.exp(-np.linspace(0, 4, m)) * .05 * v, t0 + i * B, 1, .05)
        if i % 2: tick(t0 + i * B, v * .7)
def kick(t, v=.6): put(S.hit('bass_drum', None, v), t, .8, 0)
def crash(t, v=.6, short=False): put(S.hit('clash', 'short') if short else S.hit('crash', None, v), t - .012, .55 if not short else .7, .1)
def tutti(t, d, notes, v=.75):
    for inst, p, g, pan in notes: n(inst, p, t, d, v, g, pan)
def roll(t0, t1, v0=.15, v1=.6):
    d = t1 - t0; x = S.hit('snare', 'roll', .8); x = np.concatenate([x] * int(np.ceil(d * SR / len(x) + 1)))[:int(d * SR)] * np.linspace(v0, v1, int(d * SR)); x[-240:] *= np.linspace(1, 0, 240); put(x, t0, .8)

# 1-2  the pose, 0-4: lazy clarinet, very pleased with itself
comp(0, ['F', 'D7', 'G7', 'C7'], .42); brush(0, 8, .4)
mel('clarinet', 0, [(0, 1.5, 'C5'), (1.5, .5, 'D5'), (2, 1, 'F5'), (3, 1, 'D5'), (4, .5, 'B4'), (4.5, .5, 'D5'), (5, 1.5, 'G5'), (6.5, .5, 'F5'), (7, .5, 'E5')], .5, .6, .2)
roll(3.5, 4.0)
# 3  title, 4-5.5: the whole band
crash(4, .75); kick(4, .8)
for o, d, a in [(0, .45, ('A4', 'C5', 'F5')), (.5, .45, ('A4', 'C5', 'F5')), (1, .9, ('C5', 'F5', 'A5')), (2, .7, ('Bb4', 'E5', 'G5'))]:
    t = 4 + o * B; tutti(t, d * B, [('trumpet', a[2], .75, -.15), ('trumpet', a[1], .55, -.05), ('clarinet', S.name(S.midi(a[2]) + 7) if o == 1 else a[2], .5, .25), ('trombone', S.name(S.midi(a[0]) - 12), .7, .1)], .8); kick(t, .6)
comp(4, ['F'], .6); n('tuba_stac', 'C2', 5, .3, .7, 1.); put(S.hit('snare', 'on', .5), 4.5, .6); put(S.hit('snare', 'on', .6), 5.25, .6)
# 4  robbed, 5.5-10.5: F minor tiptoe, muted trumpet shivers
for i in range(10):
    p = ['F2', 'Ab2', 'C3', 'B2', 'F2', 'Ab2', 'Db3', 'C3', 'B2', 'C3'][i]; n('bassoon_stac', S.name(S.midi(p) + 12), 5.5 + i * B, .2, .55, .75, -.2); n('upright', p, 5.5 + i * B, .22, .4, .55, -.2)
    if i % 2: tick(5.5 + i * B, .25, .5)
for t0, ps in [(6.0, ['C5', 'B4']), (7.0, ['C5', 'Db5'])]:
    for k in range(6): n('trumpet_mute', ps[k % 2], t0 + k * .083, .07, .4, .42, .25)
for k, p in enumerate(['F4', 'G4', 'Ab4', 'B4', 'C5', 'Db5', 'E5', 'F5']): n('clarinet_stac', p, 8.25 + k * .25, .12, .5, .55, .2); put(S.hit('woodblock', None, .35), 8.25 + k * .25, .4, .3)
# 5  blanket, 10.5-13.5: warm major, legato
crash(10.5, .4); comp(10.5, ['F', 'Bb', 'C7'], .48, banjo=True); brush(10.5, 6, .4)
mel('clarinet', 10.5, [(0, 2, 'A5'), (2, 1, 'G5'), (3, 1, 'F5'), (4, 1.6, 'E5')], .5, .6, .2); mel('trombone', 10.5, [(0, 2, 'C4'), (2, 2, 'D4'), (4, 1.6, 'Bb3')], .4, .5, -.2)
# 6  snooze, 13.5-19.5: the chord climbs with every smack
HITS = [14.75, 15.5, 16.0, 16.5, 17.0, 17.25, 17.5, 17.75, 18.0, 18.25, 18.5, 18.75, 19.0, 19.25]
for i in range(2): n('upright', 'C3', 13.5 + i * B, .2, .4, .5, -.2); n('upright', 'C4', 13.75 + i * B, .15, .35, .4, 0)
for i, t in enumerate(HITS):
    m = 48 + i; v = .4 + i * .022
    n('tuba_stac', S.name(m - 12 if m - 12 >= 33 else m), t, .16, v, .8, -.1)
    for k in (0, 4, 10): n('upright', m + 12 + k, t, .14, v * .9, .45, .05)
    n('xylophone', m + 28, t, .2, v, .5, .3); put(S.hit('snare2', 'taps', v), t, .6)
    if i >= 4: n('trumpet_stac', m + 22, t, .1, v, .4, -.1)
# 7  feast, 19.5-23: the theme, strutting
crash(19.5, .65); comp(19.5, ['F', 'D7', 'G7'], .5); brush(19.5, 6, .5)
TH = [(0, .75, 'C5'), (.75, .25, 'D5'), (1, 1, 'F5'), (2, .75, 'F#5'), (2.75, .25, 'A5'), (3, 1, 'D5'), (4, .5, 'B4'), (4.5, .5, 'D5'), (5, .5, 'G5'), (5.5, .5, 'F5'), (6, .8, 'E5')]
mel('trumpet', 19.5, TH, .55, .55, -.1); mel('clarinet', 19.5, [(o, d, S.name(S.midi(p) + 4)) for o, d, p in TH], .4, .35, .25)
n('tuba_stac', 'C2', 22.5, .3, .6, 1.); put(S.hit('snare', 'on', .5), 22.5, .5)
# 8  famine, 23-27: the same tune, minor, one tired trombone; then nothing
mel('trombone', 23, [(0, .75, 'C4'), (.75, .25, 'Db4'), (1, 1, 'F4'), (2, .75, 'F4'), (2.75, .25, 'Ab4'), (3, 1, 'Db4'), (4, .5, 'B3'), (4.5, .5, 'Db4'), (5, 1.6, 'C4')], .42, .6, 0, 1.0)
for i, c in enumerate(['F2', 'Db2', 'C2']): n('tuba_stac', c, 23 + i * 1.0, .35, .4, .8, -.1)
# 9  reading, 27-32: lullaby
for i, c in enumerate(['F', 'D7', 'G7', 'C7']):
    r, f, tri = CH[c]; t = 27 + i * 1.0; n('upright', r, t, .9, .5, .8, -.2)
    for k, p in enumerate(tri): n('upright', p, t + .25 * (k + 1), .5, .46, .6, .05)
mel('clarinet', 27, [(0, 3, 'A4'), (3, 1, 'C5'), (4, 2, 'B4'), (6, 1.5, 'G4'), (8, 1, 'A4')], .34, .5, .2)
# 10  the con, 32-36.75: piano thins out and stops when the light does
for i, (c, m) in enumerate([('Dm', 'A4'), ('Bdim', 'Ab4'), ('F', 'A4'), ('C7b', 'G4'), ('C7b', 'E4')]):
    r, f, tri = CH[c]; t = 31.5 + i * 1.0
    if t > 36.6: break
    n('upright', r, t, .9, .5, .8, -.2); n('upright', m, t + .5, .45, .5, .8, .1); 
    if i < 3:
        for p in tri[:2]: n('upright', p, t + .5, .4, .42, .6, 0)
CUT = int(36.75 * SR); out[CUT:CUT + 480] *= np.linspace(1, 0, 480)[:, None]; out[CUT + 480:] = 0   # hard stop, tails too
# 11  end card, 37.5-40: button
crash(37.5, .5, True); comp(37.5, ['F', 'C7'], .55); brush(37.5, 4, .5)
mel('trumpet', 37.5, [(0, .5, 'F5'), (.5, .5, 'A5'), (1, .5, 'C5'), (1.5, .5, 'D5'), (2, .5, 'E5'), (2.5, .5, 'G5')], .5, .5, -.1); mel('clarinet', 37.5, [(0, .5, 'A5'), (.5, .5, 'C6'), (1, 1, 'F5'), (2, 1, 'Bb5')], .42, .42, .25)
crash(39.5, .7, True); kick(39.5, .8); tutti(39.5, .28, [('trumpet', 'A5', .7, -.15), ('trumpet', 'F5', .5, -.05), ('clarinet', 'C6', .5, .25), ('trombone', 'C4', .6, .1), ('tuba_stac', 'F2', 1., -.1)], .8)
for p in ['F2', 'F3', 'A3', 'C4', 'F4']: n('upright', p, 39.5, .4, .7, .5, 0)
wet = S.room(out, size=.22, mix=.14); wet[CUT + 480:int(37.45 * SR)] = 0; x = wet[:N]; x = x / np.abs(x).max() * .8; x[-1200:] *= np.linspace(1, 0, 1200)[:, None]
sf.write(os.path.join(HERE, 'score.wav'), x, SR)
f = lambda a, b: round(20 * np.log10(np.sqrt((x[int(a * SR):int(b * SR)] ** 2).mean()) + 1e-9), 1)
print('score', {k: f(*v) for k, v in dict(pose=(0, 4), title=(4, 5.5), robbed=(5.5, 10.5), blanket=(10.5, 13.5), snooze=(13.5, 19.5), feast=(19.5, 23), famine=(23, 26.5), hush=(26.6, 27), read=(27, 32), con=(32, 36.7), silence=(36.8, 37.4), end=(37.5, 40)).items()})
