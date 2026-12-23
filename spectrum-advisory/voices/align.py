"""Word timings for the existing takes (ElevenLabs forced alignment) -> voices/words.json, on the film timeline."""
import json,subprocess,pathlib
d=pathlib.Path(__file__).parent;W={}
for i,s,t in json.load(open(d/'lines.json')):
    r=json.loads(subprocess.check_output(['curl','-s','https://api.elevenlabs.io/v1/forced-alignment','-H','xi-api-key: proxy','-F',f'file=@{d}/vo{i}.mp3','--form-string',f'text={t}']))
    if 'words' not in r: print(i,r);continue
    W[i]=[[w['text'],round(s+w['start'],2),round(s+w['end'],2)] for w in r['words'] if w['text'].strip()]
    print(i,W[i])
json.dump(W,open(d/'words.json','w'))
