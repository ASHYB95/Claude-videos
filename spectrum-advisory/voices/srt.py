# Captions from the spoken word times: python3 voices/srt.py > spectrum-explainer.srt
import json,pathlib
d=pathlib.Path(__file__).parent;W=json.load(open(d/'words_raw.json'));f=lambda t:'%02d:%02d:%02d,%03d'%(t//3600,t//60%60,t%60,round(t%1*1000)%1000);C=[]
for i,s,_ in json.load(open(d/'lines.json')):
    b=[]
    for k,(w,a,e) in enumerate(W[i]):
        b.append((w,s+a,s+e));n=len(' '.join(x[0] for x in b))
        last=k+1<len(W[i]) and W[i][k+1][0][-1] in '.?!:'                       # never strand the last word
        if w[-1] in '.?!:' or (((w[-1]==',' and n>24) or n>38) and not last):C.append(b);b=[]
    if b:C.append(b)
for k,b in enumerate(C):
    e=b[-1][2]+.25;e=min(e,C[k+1][0][1]-.03) if k+1<len(C) else e
    print(k+1,f(b[0][1])+' --> '+f(e),' '.join(x[0] for x in b),'',sep='\n')
