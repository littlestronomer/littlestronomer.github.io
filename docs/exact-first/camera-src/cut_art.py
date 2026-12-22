"""Cut maki-sheet.webp, naoya-pocket.webp and traders-sheet.webp into palette sprites for the page (camera-src/art.json).
Run from docs/exact-first: uv run --no-project --with pillow --with numpy --with scipy python camera-src/cut_art.py [preview.png]"""
import json,sys
from PIL import Image
import numpy as np
from scipy import ndimage as nd
from scipy.cluster.vq import kmeans2
PAL=json.load(open('sprites.json'))['pal']
PAL['m']='#9a6a45' # the mouth
MAKI={'k':'#111111','A':'#395852','B':'#25383e','C':'#63847b','E':'#252639','F':'#fad5bc','H':'#cd9985','J':'#926a61','L':'#453338','e':'#ffffff',
 'π':'#24242d','ρ':'#3b3c45','σ':'#5a4038','τ':'#c9a052','υ':'#c67e72'} # black top, trousers, belt, buckle, scars
rgb=lambda h:[int(h[i:i+2],16) for i in (1,3,5)]
load=lambda f:np.asarray(Image.open(f).convert('RGB')).astype(float)
# magenta is the background; its soft rim on every edge is background too
solid=lambda a:np.minimum(a[...,0],a[...,2])-a[...,1]<60
def biggest(m): l,n=nd.label(m); return l==(1+np.argmax(nd.sum(m,l,range(1,n+1))))
def shrink(a,m,cx,bottom,w,h,c,pal,weight=1.35):
    """w x h pixels of c sheet pixels each, centred on cx, standing on bottom. Each takes the colour most of it has."""
    keys=list(pal); P=np.array([rgb(pal[k]) for k in keys],float); rows=[]
    for j in range(h):
        row=''
        for i in range(w):
            y0,y1=bottom-(h-j)*c,bottom-(h-j-1)*c; x0,x1=cx+(i-w/2)*c,cx+(i+1-w/2)*c
            s=(slice(max(0,round(y0)),max(0,round(y1))),slice(max(0,round(x0)),max(0,round(x1)))); mm=m[s]
            if not mm.size or mm.mean()<.5: row+='.'; continue
            n=np.bincount(((a[s][mm][:,None]-P[None])**2).sum(2).argmin(1),minlength=len(keys)).astype(float); n[0 if keys[0]=='k' else keys.index('k')]*=weight; row+=keys[int(n.argmax())]
        rows.append(row)
    return rows
def rim(rows):
    """A thin black line all round, as in the other sprites."""
    h,w=len(rows),len(rows[0]); at=lambda j,i:rows[j][i] if 0<=j<h and 0<=i<w else '.'
    return [''.join('k' if at(j,i)!='.' and '.' in (at(j-1,i),at(j+1,i),at(j,i-1),at(j,i+1)) else at(j,i) for i in range(w)) for j in range(h)]
def calm(rows,cloth):
    """In the cloth, folds get one shade, and a pixel with no neighbour of its own colour takes the colour around it."""
    g=[[{'v':'W','o':'W','S':'W'}.get(c,c) if cloth and 23<=j<=31 and sum(rows[j][q] in 'wWvo' for q in range(max(0,i-2),min(len(r),i+3)))>2 else c for i,c in enumerate(r)] for j,r in enumerate(rows)]; h,w=len(g),len(g[0]); o=[r[:] for r in g]
    for j in range(1,h-1):
        for i in range(1,w-1):
            n=[g[j+a][i+b] for a in (-1,0,1) for b in (-1,0,1) if a or b]
            if cloth and 27<=j<=31 and g[j][i] in 'kn' and sum(c in 'wW' for c in n)>5: o[j][i]='W'; continue
            if g[j][i] in '.e' or g[j][i] in n or '.' in n: continue
            o[j][i]=max(sorted(set(n),reverse=True),key=n.count)
    return [''.join(r) for r in o]
def cut(a,box,cx,bottom,w,h,c,pal):
    x0,y0,x1,y1=box; m=np.zeros(a.shape[:2],bool); m[y0:y1,x0:x1]=biggest(nd.binary_opening(solid(a[y0:y1,x0:x1]))); return rim(calm(shrink(a,m,cx,bottom,w,h,c,pal),pal is NP))
# Shrinking muddies a face this small, so each view has one head, tidied by hand from the sheet, that every pose shares.
# Each entry: the sprite row, its first column, its pixels.
FRONT=[(1,11,'kkkkkkkk'),(2,8,'kkkyyyyyyyykk'),(3,7,'kyyyyyyyyyyyyykk'),(4,6,'kyyyyyyyyyyyyyyyyk'),(5,5,'kyyhyyyyyyyyyyyyyyyk'),(6,4,'kyhhyyyyhhyyyyyyyhhyyk'),(7,4,'kyyyyyyyhhyyyyyyyyhhyk'),(8,4,'kyyyyyyyhyyyyyyyyyyyyk'),
 (9,3,'kyyyyyykyyyyyyykyyyyyyyk'),(10,2,'kyyyyyykskyyyyykskyyyyyyYk'),(11,2,'kyyYyyksssk'+'yyy'+'ksssk'+'yyYyyYk'),(12,2,'kyYyYkssssk'+'yyy'+'kssssk'+'YyYyYk'),(13,3,'kYyYkssssk'+'yYy'+'kssssk'+'YyYyk'),
 (14,3,'kkYkskkkss'+'kYk'+'sskkks'+'kYYkk'),(15,3,'kkkksssk'+'kkskskk'+'ksssk'+'kkkk'),(16,3,'ksks'+'kkkkk'+'sssss'+'kkkkk'+'s'+'kssk'),(17,3,'kSkss'+'ekke'+'sssss'+'ekke'+'ss'+'kSsk'),(18,3,'kskss'+'ekke'+'sssss'+'ekke'+'ss'+'ksSk'),
 (19,3,'kgk'+'s'*17+'ksgk'),(20,4,'kk'+'s'*10+'m'+'s'*6+'kkk'),(21,6,'k'+'s'*5+'mmmm'+'s'*6+'k'),(22,7,'k'+'s'*13+'k'),(23,8,'kkk'+'s'*8+'kkk')]
SIDE=[(1,18,'kkkkkkkkk'),(2,16,'kkyyyyyyyyykk'),(3,14,'kkyyyyyyyyyyyyyk'),(4,13,'kyyyyyyyyyyyyyyyyk'),(5,12,'kyhhyyyyyyyyyyyyhyyk'),(6,12,'kyhhyhyyyhyyyyyyhyhk'),(7,12,'kyyyyyyyyyyyyyyyyyyyk'),(8,11,'kyyyyyyyyyyyyykyyyyyyk'),(9,11,'kyyyyYyyYyyyykskyyYyyk'),(10,11,'kYyyYYYyyyYykssskyYyYk'),
 (11,11,'kYYYYkYkyYykksssskkYkk'),(12,11,'kYYYkkkkkYkksskkksskYk'),(13,11,'k'*12+'ssss'+'kkk'+'sk'),(14,12,'k'*10+'s'*8+'k'),(15,12,'kkkkk'+'sSs'+'kkss'+'kkkkk'+'sk'),(16,13,'kkkk'+'sSSs'+'ksss'+'eek'+'ssk'),(17,13,'kkkk'+'sSSs'+'ssss'+'eek'+'ssk'),(18,14,'kkkksg'+'s'*11+'k'),(19,15,'kkkkgS'+'s'*10+'k'),(20,16,'kkkkSS'+'s'*6+'mmk'),(21,18,'kkSSsssssssk')]
SHE=[(1,23,'kkkkkkkk'),(2,21,'kkAAAAAAAAkk'),(3,19,'kkAAAAAAAAAAAAkk'),(4,18,'kAAAAAAAAAAAAAAAAk'),(5,17,'kCAAAAAAAAAAAAAAACk'),(6,16,'kACCCAAACAAAAAACAACCk'),(7,15,'kAAAAAAAACCACCCAACAAAk'),(8,14,'kkEAAAAAAAAAAAAAAAAAAAAk'),(9,16,'kAAAEAAEAAAAAAAAAAAAAk'),(10,15,'kABAEFAEFABAAAAABAAAAAk'),
 (11,15,'kABAEFEFFEEBBAAABAAAABk'),(12,15,'kkBBkFFFkkEAAAABBABBBk'),(13,17,'kEFFkkFFEkAAkkBBBBBBk'),(14,17,'kkFFFFFFFFkABkFkBBBBkk'),(15,18,'kFkkkkkFFEABkJFkBBk'),(16,18,'kFFkkeeFFkAkHHFBBBk'),(17,18,'kFFkkeeFHHEFFFEBBk'),(18,18,'kFFFFFFHHFFFkEBBBk'),(19,18,'kFFFFFHHFFFHBBBkk'),(20,19,'kJeeJFHHFHkBkk'),(21,20,'kFFFFHHHHkk')]
def head(rows,H,dx=0,dy=0,wipe=None):
    """Put a tidied head on a pose. wipe is the first column to clear, so a raised arm beside the head survives."""
    g=[list(r) for r in rows]; last=max(j for j,_,_ in H)
    for j in range(last+dy+1 if wipe is None else 10):
        for i in range(wipe or 0,len(g[0])): g[j][i]='.'
    for j,x,t in H:
        for i,c in enumerate(t): g[j+dy][x+dx+i]=c
    return [''.join(r) for r in g]
out={}
# Naoya: 242 sheet pixels make 49, the height of the sprites from the first sheet.
N=load('naoya-pocket.webp'); c=4.9; NP={k:v for k,v in PAL.items() if k not in 'Nm'}
def turn(y,bottom,name):
    f=[cut(N,(cx-72,y-6,cx+74,bottom+4),cx,bottom,30,50,c,NP) for cx in (134,333,533,734)]
    # The sheet steps right, left, left, left. The second flight is the first contact with the last frame's legs, mirrored.
    waist=31; legs=[r[::-1] for r in f[3][waist:]]; out[name+'0']=f[0]; out[name+'1']=f[0][:waist]+legs; out[name+'2']=f[2]; out[name+'3']=f[3]
turn(31,273,'back'); turn(319,559,'front')
for i in range(4): out['back%d'%i]=[''.join('Y' if j<15 and c in 'vowW' else c for c in r) for j,r in enumerate(out['back%d'%i])] # the hairline
for i in range(4): out['front%d'%i]=head(out['front%d'%i],FRONT)
for name,x in (('open',265),('hold',467),('tuck',673),('stand',73)): out[name]=head(cut(N,(x-4,600,x+168,852),x+60,848,46,50,c,NP),SIDE)
out['cheer']=head(cut(N,(44,884,204,1137),131,1133,36,50,c,NP),FRONT,5,0,9)
# Maki, always facing left. Her clothes are black, so below the head the dark greens of her hair become the two blacks of
# the cloth, and the belt, three sheet pixels high, is drawn by hand: for each pose its rows, first column and pixels.
BELT={'stand':[(32,22,'σττσσσσ'),(33,22,'σττσσσσ')],'open':[(32,22,'σττσσσσ'),(33,22,'σττσσσσσ')],'hold':[(32,22,'σττσσσσ'),(33,22,'σττσσσσσ')],'tuck':[(32,22,'σττσσσσσ'),(33,22,'σττσσσσσ')],
 'run0':[(32,21,'σσσσ'),(33,17,'σττσσσσσ'),(34,17,'σττσσ')],'run1':[(35,17,'ττσσσσσσ'),(36,17,'ττσσσσσσ')],'run2':[(33,21,'σσσσ'),(34,18,'ττσσσσσ'),(35,18,'ττσσσ')],'run3':[(31,20,'σσσσ'),(32,16,'σττσσσσσ'),(33,17,'ττσσ')]}
def dress(rows,name,dy=0):
    belt=BELT[name]; waist=belt[-1][0]; g=[list(r) for r in rows]
    for j in range(22+dy,len(g)):
        for i,c in enumerate(g[j]):
            if c in 'ABC': g[j][i]='ρ'
            if c=='E': g[j][i]='π' if j<waist else 'ρ'
            if c in 'σL' and j<waist: g[j][i]='H' if c=='σ' else 'π'
            if c=='J' and j==waist+1 and 21<i<27: g[j][i]='π'
    for j,x,t in belt: g[j][x:x+len(t)]=t
    return [''.join(r) for r in g]
M=load('maki-sheet.webp'); c=5.9
for name,x in (('stand',301),('open',605),('hold',907),('tuck',1197)): out['maki-'+name]=head(dress(cut(M,(x-212,406,x+4,711),x-78,707,52,51,c,MAKI),name),SHE)
for i,x in enumerate((282,582,880,1180)): out['maki-run%d'%i]=head(dress(cut(M,(x-160,62,x+44,360),x-60,354,38,50,c,MAKI),'run%d'%i,2-i%2),SHE,-10,2-i%2)
# The traders sit on an exact grid of 5.25 pixels, so every one of their own pixels is taken as it is.
T=load('traders-sheet.webp'); g=5.25; m=solid(T); W,H=256,144; px=np.zeros((H,W,3)); on=np.zeros((H,W),bool)
for j in range(H):
    for i in range(W):
        s=(slice(round(j*g+1.2),round((j+1)*g-1.2)),slice(round(i*g+1.2),round((i+1)*g-1.2))); px[j,i]=np.median(T[s].reshape(-1,3),axis=0); on[j,i]=m[s].mean()>.5
np.random.seed(3); K,lab=kmeans2(px[on],48,minit='++',iter=60); chars=[chr(0xC0+i) for i in range(48)]; TP={chars[i]:'#%02x%02x%02x'%tuple(int(v) for v in K[i].round()) for i in range(48)}; grid=np.full((H,W),'.',object); grid[on]=[chars[i] for i in lab]; grid[on&(np.minimum(px[...,0],px[...,2])-px[...,1]>24)&(np.arange(W)>58)]='k' # still tinted: part of the outline (the first suit is maroon, so not there)
lb,_=nd.label(on,structure=np.ones((3,3)))
for r,(y1,up) in enumerate(((68,0),(130,1))):
    for i in range(6):
        cx=41+35*i; k=np.bincount(lb[y1-20:y1-4,cx-5:cx+5].ravel(),minlength=2); k[0]=0; mine=lb==k.argmax()
        out['trader%d%d'%(i,up)]=rim([''.join(grid[j,q] if mine[j,q] else '.' for q in range(cx-19,cx+19)) for j in range(y1-53,y1)]) # the sheet's own rim is tinted by the magenta
for name,j,i,ch in [['back0',33,4,'S'],['open',23,27,'s'],['open',37,15,'k'],['open',46,28,'k'],['cheer',33,25,'W']]: out[name][j]=out[name][j][:i]+ch+out[name][j][i+1:] # ties, as they were first cut
json.dump({'pal':{**MAKI,**TP,'m':PAL['m']},'art':out},open('camera-src/art.json','w'),ensure_ascii=False,separators=(',',':'))
if len(sys.argv)>1:
    pal={**PAL,**MAKI,**TP}; old=json.load(open('film-src/cut.json'))['runM']; first=json.load(open('sprites.json'))['sprites']; z=6; im=Image.new('RGB',(1960,1760),'#6a6496'); x=y=6
    def put(rows,x,y):
        for j,r in enumerate(rows):
            for i,ch in enumerate(r):
                if ch!='.': im.paste(tuple(rgb(pal[ch])),(x+i*z,y+j*z,x+i*z+z,y+j*z+z))
    for rows in [out['back%d'%i] for i in range(4)]+[out['front%d'%i] for i in range(4)]+[first['idle']['M']]+[old[0]]+[out[n] for n in ('stand','open','hold','tuck','cheer')]+[v for k,v in out.items() if k[0]=='m']+[v for k,v in out.items() if k[0]=='t']:
        w=len(rows[0])*z
        if x+w>1954: x=6; y+=54*z+6
        put(rows,x,y+(54-len(rows))*z); x+=w+4
    im.save(sys.argv[1])
print({k:(len(v[0]),len(v)) for k,v in out.items()})
