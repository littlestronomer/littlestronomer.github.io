# Makes camera-src/AbidesPixel.ttf from Pixelify Sans (SIL Open Font License 1.1): one weight, square corners on B, E, F and P
# so "ABIDES" reads as written, and a short f so "first" does not read as "Arst". Run from docs/exact-first:
#   uv run --no-project --with fonttools python camera-src/make_font.py
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer
from fontTools.pens.ttGlyphPen import TTGlyphPen
f=instancer.instantiateVariableFont(TTFont('../../portfolio/scripts/fonts/PixelifySans.ttf'),{'wght':600})
cm=f.getBestCmap();G=f['glyf'];L,R,Y0,Y1=61,179,-11,636
def put(ch,contours,adv=None):
    pen=TTGlyphPen(None)
    for c in contours:
        pen.moveTo(c[0]);[pen.lineTo(p) for p in c[1:]];pen.closePath()
    n=cm[ord(ch)];G[n]=pen.glyph();f['hmtx'][n]=(adv or f['hmtx'][n][0],L)
def outline(ch):
    c,e,_=G[cm[ord(ch)]].getCoordinates(G);o=[];s=0
    for x in e:o.append([(round(a),round(b)) for a,b in c[s:x+1]]);s=x+1
    return o
for ch in 'BEFP':
    o=outline(ch);c=o[0];n=[]
    for x,y in c: # drop the notch at each left corner
        if x==150 and y in(Y0,Y1):n.append((L,y))
        elif (x==150 and y in(75,548)) or (x==L and y in(75,548)):continue
        else:n.append((x,y))
    put(ch,[n]+o[1:])
put('f',[[(L,Y0),(L,548),(150,548),(150,Y1),(386,Y1),(386,511),(R,511),(R,374),(330,374),(330,251),(R,251),(R,Y0)]],430)
# Digits from Silkscreen (also OFL): clearer than Pixelify's, set closer together here
D=TTFont('../../portfolio/scripts/fonts/Silkscreen-Regular.ttf');DG=D['glyf'];one=[y for x,y in DG[D.getBestCmap()[ord('1')]].getCoordinates(DG)[0]];b0=min(one);k=(Y1-Y0)/(max(one)-b0) # as tall as the capitals
for ch in '0123456789':
    c,e,_=DG[D.getBestCmap()[ord(ch)]].getCoordinates(DG);x0=min(x for x,y in c);o=[];s=0
    for x in e:o.append([(round((a-x0)*k)+L,round((b-b0)*k)+Y0) for a,b in c[s:x+1]]);s=x+1
    put(ch,o,max(x for q in o for x,y in q)+48)
if 'GSUB' in f:del f['GSUB']
if 'GPOS' in f:del f['GPOS']
for r in f['name'].names:
    if r.nameID in(1,3,4,6,16):r.string='AbidesPixel' if r.nameID in(3,6) else 'Abides Pixel'
f.save('camera-src/AbidesPixel.ttf')
