"""Cut naoya-hands.png and naoya-punch.webp (6 boxes each), naoya-run.webp (4 boxes) and the low dash pose of naoya-sheet.webp into palette sprites.
Run from docs/exact-first: uv run --no-project --with pillow --with numpy --with scipy python film-src/cut_sheets.py"""
from PIL import Image, ImageDraw
import numpy as np, json
from scipy import ndimage as nd
PAL=json.load(open('sprites.json'))['pal']; CREASE={'b':'#8f573c'}
def rgb(h): return [int(h[i:i+2],16) for i in (1,3,5)]
def down(r,m,c,keys):
    P=np.array([rgb({**PAL,**CREASE}[k]) for k in keys],float); H,W=m.shape; h,w=round(H/c),round(W/c); rows=[]
    for j in range(h):
        row=''
        for i in range(w):
            sl=(slice(int(j*H/h),int((j+1)*H/h)),slice(int(i*W/w),int((i+1)*W/w))); mm=m[sl]
            if mm.mean()<.5: row+='.'; continue
            px=r[sl][mm]; idx=((px[:,None]-P[None])**2).sum(2).argmin(1); n=np.bincount(idx,minlength=len(keys)).astype(float)
            if 'k' in keys: n[keys.index('k')]*=1.35   # keep thin outlines whole
            row+=keys[int(n.argmax())]
        rows.append(row)
    return rows
def edge(rows,open_sides=False):
    """Pixels of the silhouette's rim, ignoring the sides where the sleeve leaves the box."""
    h,w=len(rows),len(rows[0]); at=lambda j,i:(rows[j][i] if 0<=j<h and 0<=i<w else ('#' if open_sides and (j>=h or i>=w) else '.'))
    return [(j,i) for j in range(h) for i in range(w) if rows[j][i]!='.' and '.' in (at(j-1,i),at(j+1,i),at(j,i-1),at(j,i+1))]
def put(rows,spots,c):
    g=[list(r) for r in rows]
    for j,i in spots: g[j][i]=c
    return [''.join(r) for r in g]
def clean(rows):
    """Drop single stray pixels in the middle of skin."""
    h,w=len(rows),len(rows[0])
    return put(rows,[(j,i) for j in range(1,h-1) for i in range(1,w-1) if rows[j][i]!='s' and all(rows[j+a][i+b]=='s' for a in (-1,0,1) for b in (-1,0,1) if a or b)],'s')
def biggest(m): l,n=nd.label(m); return l==(1+np.argmax(nd.sum(m,l,range(1,n+1))))
out={}; RUN_C=6.0
A=np.asarray(Image.open('naoya-hands.png').convert('RGB')).astype(float); hands=[]
for x0 in (28,246,463,680,898,1115):
    r=A[190:566,x0:x0+201]; m=biggest(~(np.minimum(r[...,0],r[...,2])-r[...,1]>70)); q=down(r,m,2.8,list('ksSwW')); hands.append(put(q,edge(q,True),'k'))
out['hands']=hands
# The punch: every frame keeps its whole box, so they line up. The fist and head of the two hits are also cut out alone,
# so the glass can pass between them and the body.
C=np.asarray(Image.open('naoya-punch.webp').convert('RGB')).astype(float); TOP,BOT=232,542
def cell(x0,poly=None,keys=[k for k in PAL if k!='N']):
    r=C[TOP:BOT,x0:x0+201]; m=biggest(~(np.minimum(r[...,0],r[...,2])-r[...,1]>70))
    if poly:
        p=Image.new('1',(201,BOT-TOP)); ImageDraw.Draw(p).polygon([(x-x0,y-TOP) for x,y in poly],fill=1); m=m&np.asarray(p)
    return down(r,m,3.4,keys)
def trim(q):
    ys=[j for j,a in enumerate(q) if a.strip('.')]; xs=[i for i in range(len(q[0])) if any(a[i]!='.' for a in q)]
    return [a[xs[0]:xs[-1]+1] for a in q[ys[0]:ys[-1]+1]]
out['punch']=[put(clean(q),edge(q),'k') for q in (cell(x) for x in (28,246,463,680,898))]
q=trim(cell(1115)); out['land']=put(q,edge(q),'k')
FIST=[[(688,355),(692,348),(702,346),(706,335),(718,332),(724,322),(742,322),(748,318),(758,320),(766,332),(774,346),(778,358),(786,362),(786,384),(780,392),(764,396),(762,400),(718,400),(718,396),(704,398),(702,390),(692,380),(688,370)],
 [(907,358),(918,350),(922,342),(928,338),(938,336),(944,328),(960,328),(966,324),(980,324),(988,332),(994,352),(1000,364),(1006,366),(1006,384),(1000,392),(996,398),(984,402),(980,406),(940,406),(922,402),(920,394),(912,384),(907,374)]]
HEAD=[[(738,232),(880,232),(880,330),(850,352),(826,372),(790,370),(780,346),(768,324),(738,314)],[(958,240),(1098,240),(1098,340),(1066,362),(1040,382),(1008,376),(996,352),(984,330),(958,316)]]
out['fist']=[put(q,edge(q),'k') for q in (cell(x,p,list('ksSb')) for x,p in zip((680,898),FIST))]
out['head']=[clean(cell(x,p)) for x,p in zip((680,898),HEAD)]
# The run: contact, passing, contact, flight. One shared crop, so the head bobs as it was drawn.
D=np.asarray(Image.open('naoya-run.webp').convert('RGB')).astype(float); out['run']=[]; out['runM']=[]
for x0 in (28,356,683,1011):
    z=D[202:592,x0+16:x0+292]; m=biggest(~(np.minimum(z[...,0],z[...,2])-z[...,1]>70)); q=clean(down(z,m,RUN_C,[k for k in PAL if k!='N'])); out['run'].append(put(q,edge(q),'k')); q=clean(down(z,m,RUN_C*3.9/2.8,[k for k in PAL if k!='N'])); out['runM'].append(put(q,edge(q),'k'))
B=np.asarray(Image.open('naoya-sheet.webp').convert('RGB')).astype(float); x0,y0,x1,y1=776,440,920,603; r=B[y0:y1,x0:x1]
bg=np.median(B[y0:y1,350:400],axis=1)[:,None,:]; d=np.abs(r-bg).sum(2)
poly=Image.new('1',(x1-x0,y1-y0)); ImageDraw.Draw(poly).polygon([(x-x0,y-y0) for x,y in [(824,440),(920,440),(920,603),(776,603),(776,596),(790,576),(800,556),(796,544),(778,540),(777,516),(790,508),(820,512),(836,512),(828,490),(822,470)]],fill=1)
solid=biggest(np.asarray(poly)&(d>40)); m=nd.binary_fill_holes(solid)|solid
ys,xs=np.where(m); s=(slice(ys.min(),ys.max()+1),slice(xs.min(),xs.max()+1)); out['dash']=down(r[s],m[s],2.8,[k for k in PAL])
q=out['dash']
for _ in range(5): q=put(q,[(j,i) for j,i in edge(q) if (q[j][i] in 'NvWogS' and (j<34 or j>49)) or (q[j][i]=='N')],'.')
out['dash']=put(q,edge(q),'k')
json.dump(out,open('film-src/cut.json','w'))
if __name__=='__main__':
    im=Image.new('RGB',(1900,300),'#8a7460'); x=8
    for rows in out['run']+[out['dash']]+out['punch'][:1]+[out['land']]:
        sp=Image.new('RGBA',(len(rows[0]),len(rows)))
        for j,row in enumerate(rows):
            for k,c in enumerate(row):
                if c!='.': sp.putpixel((k,j),tuple(rgb({**PAL,**CREASE}[c]))+(255,))
        print(sp.size); sp=sp.resize((sp.width*3,sp.height*3),0); im.paste(sp,(x,20),sp); x+=sp.width+4
    im.save('cut-sheets.png')
