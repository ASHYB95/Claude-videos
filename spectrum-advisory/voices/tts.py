"""VO via ElevenLabs (auth is added by the session proxy). Usage: tts.py [ids]. Writes vo<ID>.mp3 and words_raw.json (times inside each take)."""
import json,sys,re,base64,urllib.request,pathlib,concurrent.futures as cf
d=pathlib.Path(__file__).parent;V='JBFqnCBsd6RMkjVDRZzb' # George
L=json.load(open(d/'lines.json'));only=set(sys.argv[1:]);f=d/'words_raw.json';W=json.load(open(f)) if f.exists() else {}
strip=lambda s:re.sub(r'<break[^>]*>','',s)
def go(k):
    i,_,t=L[k];ctx={'previous_text':' '.join(strip(x[2]) for x in L[max(0,k-2):k]),'next_text':strip(L[k+1][2]) if k+1<len(L) else ''}
    q=urllib.request.Request(f'https://api.elevenlabs.io/v1/text-to-speech/{V}/with-timestamps?output_format=mp3_44100_128',json.dumps({'text':t,'model_id':'eleven_multilingual_v2','voice_settings':{'stability':.5,'similarity_boost':.75,'style':.12,'speed':.97},**{a:b for a,b in ctx.items() if b}}).encode(),{'Content-Type':'application/json','xi-api-key':'proxy'})
    r=json.loads(urllib.request.urlopen(q).read());(d/f'vo{i}.mp3').write_bytes(base64.b64decode(r['audio_base64']));a=r['alignment'];out=[];w='';s=e=0;tag=False
    for c,x,y in zip(a['characters'],a['character_start_times_seconds'],a['character_end_times_seconds']):
        if c=='<':tag=True
        if tag:
            if c=='>':tag=False
            continue
        if c.isspace():
            if w:out.append([w,round(s,2),round(e,2)]);w=''
        else:
            if not w:s=x
            w+=c;e=y
    if w:out.append([w,round(s,2),round(e,2)])
    return i,out
with cf.ThreadPoolExecutor(1) as p:
    for i,o in p.map(go,[k for k in range(len(L)) if not only or L[k][0] in only]):W[i]=o
json.dump(W,open(f,'w'))
for i,*_ in L:print(i,W[i][-1][2],' '.join(f'{w}@{a}' for w,a,b in W[i]))
print('speech total',round(sum(W[i][-1][2] for i,*_ in L),1))
