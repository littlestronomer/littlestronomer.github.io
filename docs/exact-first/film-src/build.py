import base64,json
S='film-src/'
s=open('samples.html').read();d=s[s.index('const D=')+8:];d=d[:d.index(';const {pal')]
a=s.index("function spr(");spr=s[a:s.index("const pose=",a)]
f=base64.b64encode(open('../../portfolio/scripts/fonts/PixelifySans.ttf','rb').read()).decode()
dg=base64.b64encode(open('../../portfolio/scripts/fonts/Silkscreen-Regular.ttf','rb').read()).decode()
cut=json.dumps(json.load(open(S+'cut.json')),separators=(',',':'))
t=open(S+'film.tpl.html').read().replace('/*FONT*/',f).replace('/*DIG*/',dg).replace('/*DATA*/',d).replace('/*SPR*/',spr).replace('/*SCENE*/','const CUT='+cut+';pal.b="#8f573c";sprites.dash={L:CUT.dash};sprites.land={L:CUT.land};CUT.run.forEach((r,i)=>sprites["run"+i]={L:r});CUT.punch.forEach((r,i)=>sprites["front"+i]={L:r});\n'+open(S+'look.js').read()+open(S+'break.js').read()+open(S+'film.js').read())
open('film.html','w').write(t)
