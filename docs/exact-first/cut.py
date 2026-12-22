from PIL import Image, ImageDraw
import numpy as np, json
from scipy import ndimage as nd
im=Image.open('ref.webp').convert('RGB'); A=np.asarray(im).astype(float)
box={'tpose':(160,174,322,373),'side':(470,174,585,373),'back':(758,174,872,373),'idle':(1040,174,1165,373),
 'run':(184,427,326,603),'punch':(468,427,620,603),'dash':(776,440,920,603),'ready':(1042,422,1162,603)}
PAL={'k':'#111111','y':'#f0d040','Y':'#c9a02c','h':'#ffe98a','s':'#f6cfa4','S':'#d79a6e','w':'#efe8d0','W':'#c9bd9c','v':'#94886c','n':'#1c1f33','N':'#30365a','o':'#b89e78','g':'#c0c0c0','e':'#ffffff'}
keys=list(PAL); P=np.array([[int(PAL[k][i:i+2],16) for i in(1,3,5)] for k in keys],float)
out={}
for name,(x0,y0,x1,y1) in box.items():
    r=A[y0:y1,x0:x1]; H,W=r.shape[:2]
    # per-row background colour, taken from clean columns of the sheet
    bg=np.median(A[y0:y1,350:400],axis=1)[:,None,:]
    d=np.abs(r-bg).sum(2)
    bgish=(d<34)|((r[...,2]-r[...,1]>22)&(r[...,2]>r[...,0]+4)&(r.sum(2)<330)&(d<150))
    lab,_=nd.label(bgish); edge=set(lab[0])|set(lab[-1])|set(lab[:,0])|set(lab[:,-1]); edge.discard(0)
    m=~np.isin(lab,list(edge)); m=nd.binary_opening(m,iterations=2)
    l,n=nd.label(m); m=l==(1+np.argmax(nd.sum(m,l,range(1,n+1)))); 
    ys,xs=np.where(m); r=r[ys.min():ys.max()+1,xs.min():xs.max()+1]; m=m[ys.min():ys.max()+1,xs.min():xs.max()+1]
    out[name]={}
    for tag,c in (('L',2.8),('M',3.9),('S',6.8)):
        h,w=round(m.shape[0]/c),round(m.shape[1]/c); rows=[]
        for j in range(h):
            row=''
            for i in range(w):
                sl=(slice(int(j*m.shape[0]/h),max(int((j+1)*m.shape[0]/h),1)),slice(int(i*m.shape[1]/w),int((i+1)*m.shape[1]/w)))
                mm=m[sl]
                if mm.mean()<.5: row+='.';continue
                px=r[sl][mm]; idx=((px[:,None]-P[None])**2).sum(2).argmin(1); row+=keys[np.bincount(idx).argmax()]
            rows.append(row)
        out[name][tag]=rows
json.dump({'pal':PAL,'sprites':out},open('sprites.json','w'))
sheet=Image.new('RGB',(1500,1000),'#4a4580')
for q,(tag,z) in enumerate((('L',4),('M',5))):
    x=10
    for i,(n,s) in enumerate(out.items()):
        rows=s[tag];
        sp=Image.new('RGBA',(len(rows[0]),len(rows)))
        for j,row in enumerate(rows):
            for k,c in enumerate(row):
                if c!='.': sp.putpixel((k,j),tuple(int(PAL[c][t:t+2],16) for t in(1,3,5))+(255,))
        z2=3 if tag=='L' else 3; sp=sp.resize((sp.width*z2,sp.height*z2),0); sheet.paste(sp,(x,20+q*260),sp); x+=sp.width+15
        print(n,tag,len(rows[0]),len(rows))
sheet.save('sheet.png')
