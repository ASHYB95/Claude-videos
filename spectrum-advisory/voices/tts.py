"""Scratch / final VO via ElevenLabs (auth is added by the session proxy). Prints each line's length."""
import json,subprocess,sys,urllib.request,pathlib
d=pathlib.Path(__file__).parent;V='JBFqnCBsd6RMkjVDRZzb' # George
L=json.load(open(d/'lines.json'));only=set(sys.argv[1:])
for i,_,t in L:
    f=d/f'vo{i}.mp3'
    if only and i not in only: continue
    q=urllib.request.Request(f'https://api.elevenlabs.io/v1/text-to-speech/{V}?output_format=mp3_44100_128',json.dumps({'text':t,'model_id':'eleven_multilingual_v2','voice_settings':{'stability':.5,'similarity_boost':.75,'style':.15,'speed':1.0}}).encode(),{'Content-Type':'application/json','xi-api-key':'proxy'})
    f.write_bytes(urllib.request.urlopen(q).read())
for i,s,t in L:
    f=d/f'vo{i}.mp3';n=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f]));print(i,s,round(n,2),'ends',round(s+n,2),t)
