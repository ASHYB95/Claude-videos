"""Give every sprout pixel to its nearest brush stroke in film.js (BR), so strokes never reveal bits of a neighbour."""
import re,pathlib,numpy as np
from PIL import Image
from scipy.spatial import cKDTree
d=pathlib.Path(__file__).parent;src=(d.parent/'film.js').read_text();blk=src[src.index('const BR ='):src.index('const off =')]
def pts(p):
    n=[float(x) for x in re.findall(r'-?\d+\.?\d*',p)];P=np.array(n).reshape(-1,2);o=[];a=P[0];i=1
    for cmd,num in re.findall(r'([LC])([^LCM]*)',p):
        k=len(re.findall(r'-?\d+\.?\d*',num))//2;Q=P[i:i+k];i+=k;t=np.linspace(0,1,120)[:,None]
        if cmd=='L':
            for q in Q:o.append(a+(q-a)*t);a=q
        else:
            for j in range(0,k,3):b,c,e=Q[j:j+3];o.append((1-t)**3*a+3*(1-t)**2*t*b+3*(1-t)*t*t*c+t**3*e);a=e
    return np.vstack(o)
BR=[pts(m) for m in re.findall(r"'(M[^']*)'",blk)];im=np.array(Image.open(d/'sprout-dark.png'));ys,xs=np.where(im[...,3]>0);q=np.c_[xs,ys]
D=np.stack([cKDTree(b).query(q)[0] for b in BR],1);rgb=im[ys,xs,:3].astype(int);gold=(rgb[:,0]>110)
D[gold,:5]+=1e6;D[~gold,5:]+=1e6;lab=np.where((D<29).any(1),(D<29).argmax(1),D.argmin(1))  # at joints the stroke drawn first keeps the pixels
sheet=np.zeros((1400,1113*7,4),np.uint8)
for k in range(7):
    m=lab==k;sheet[ys[m],xs[m]+1113*k]=im[ys[m],xs[m]];print(k,m.sum(),'max dist',round(D[m,k].max(),1))
Image.fromarray(sheet).save(d/'sprout-parts.png',optimize=True)
