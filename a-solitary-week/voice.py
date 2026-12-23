"""Records the narration with Kokoro (offline). Every word is Rohan's; only the phonemes are touched, never the text.
Run from the Lemo-Opuscar folder:  .venv/bin/python <this file> [ids...]"""
import sys, os, json, numpy as np, soundfile as sf
import espeakng_loader
from kokoro_onnx import Kokoro
HERE = os.path.dirname(os.path.abspath(__file__)); LIB = os.getcwd(); OUT = os.path.join(HERE, 'voices'); os.makedirs(OUT, exist_ok=True)
FIX = {  # pronunciation: British vowels, "AC" as two letters, stress on the word that carries the joke
 'v02': [('ɐn ˈeɪsˈiː', 'ɐn ˌeɪsˈiː'), ('ˈeɪ.sˈiː.', 'ˌeɪsˈiː'), ('dɹˈaft', 'dɹˈɑːft')], 'v04': [('juː kan', 'juː kˈan')], 'v05': [('juː hav tə', 'juː hˈav tə')], 'v08': [('ɹˈaspi', 'ɹˈɑːspi')], 'end': [('θˈɪŋ ˌɒn juː tjˈuːb', 'θˈɪŋ ɒn jˈuːtjuːb')]}
L = json.load(open(os.path.join(HERE, 'lines.json'), encoding='utf-8')); sel = sys.argv[1:]
k = Kokoro(os.path.join(LIB, 'core/tts/kokoro-v1.0.onnx'), os.path.join(LIB, 'core/tts/voices-v1.0.bin'))
for q in L:
    i = q['id']
    if sel and i not in sel: continue
    ph = k.tokenizer.phonemize(q['text'].replace('AC draught', 'A.C. draught').replace('gooseflesh-ing', 'goosefleshing').replace('….', '.'), 'en-gb')
    for a, b in FIX.get(i, []): ph = ph.replace(a, b)
    a, sr = k.create(ph, voice='bm_george', speed=q['speed'], is_phonemes=True)
    n = int(.01 * sr); e = np.array([np.abs(a[j:j + n]).max() for j in range(0, len(a), n)]); on = e > .03 * e.max(); ix = np.where(on)[0]; s = max(0, ix[0] - 2); a = a[s * n:(ix[-1] + 7) * n]; on = on[s:ix[-1] + 7]
    keep = np.ones(len(a), bool); gaps = []; j = 0   # tighten pauses longer than .2 s to .2 s
    while j < len(on):
        m = j
        while m < len(on) and on[m] == on[j]: m += 1
        if not on[j] and m < len(on):
            if m - j > 20: keep[(j + 10) * n:(m - 10) * n] = False
            if m - j > 7: gaps.append((j, m))
        j = m
    at = lambda x: round(float(keep[:x * n].sum() / sr), 2)
    g = [(at(x), at(y)) for x, y in gaps]; a = a[keep]; sf.write(os.path.join(OUT, i + '.wav'), a, sr)
    print(i, round(len(a) / sr, 2), g, '\n   ', ph, flush=True)
