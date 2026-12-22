# Run from docs/exact-first: python3 camera-src/build.py  ->  journey.html
import base64,json
s=open('samples.html').read();a=s.index("function spr(");spr=s[a:s.index("const pose=",a)]
b=lambda p:base64.b64encode(open('../../portfolio/scripts/fonts/'+p,'rb').read()).decode()
R=lambda p:open(p).read()
J=lambda o:json.dumps(o,separators=(',',':'))
# The glass break comes straight from the earlier film, kept in its own scope.
film=R('film-src/look.js')+R('film-src/break.js')+R('film-src/film.js').split("if(typeof document!='undefined')")[0]
film=film.replace("600 ${size}px Digits,'Pixelify Sans'","${size}px 'Abides Pixel'");assert 'Abides Pixel' in film
q="at(spr('front'+f));";assert film.count(q)==1
film=film.replace(q,q+'FP=[X(x0),Y(y0),SZ*k*V.s];') # where the big drawing stands, for the letter in its pocket
film='const FILM=(()=>{const CUT='+J(json.load(open('film-src/cut.json')))+''';pal.b="#8f573c";sprites.dash={L:CUT.dash};sprites.land={L:CUT.land};CUT.run.forEach((r,i)=>sprites["run"+i]={L:r});CUT.punch.forEach((r,i)=>sprites["front"+i]={L:r});
'''+film+'''
var FP;let A,Q;const two=(w,h)=>{if(!A||A.canvas.width!=w||A.canvas.height!=h)[A,Q]=[0,1].map(()=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d')})}
return{fp:()=>FP,at(ctx,w,h,t,now){two(w,h);Q.clearRect(0,0,w,h);render(A,w,h,t,now,Q);ctx.drawImage(Q.canvas,0,0);ctx.drawImage(A.canvas,0,0)},smear(ctx,w,h,t){two(w,h);const o=[render];g=ctx;W=w;H=h;u=Math.min(H/180,W/170);CX=W*.5;CY=H*(w>h?.5:.62);smear(t-B0)}}})();
'''
runs=J(json.load(open('film-src/cut.json'))['runM'])+'.forEach((r,i)=>sprites["run"+i]={M:r});\n'
art=json.load(open('camera-src/art.json')) # cut from the later sheets by camera-src/cut_art.py
runs+='{const A='+json.dumps(art,ensure_ascii=False,separators=(',',':'))+';Object.assign(pal,A.pal);for(const k in A.art)sprites[k]={...sprites[k],M:A.art[k]}}\n'
open('journey.html','w').write('''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Flash-ABIDES: exact first, then fast</title><style>
@font-face{font-family:'Abides Pixel';src:url(data:font/ttf;base64,'''+base64.b64encode(open('camera-src/AbidesPixel.ttf','rb').read()).decode()+''')}
:root{color-scheme:dark;--pix:'Abides Pixel','Courier New',monospace}*{box-sizing:border-box;font-variant-ligatures:none}body{margin:0;background:#07070f;color:#f1efe8;font:400 1.12rem/1.5 'Atkinson Hyperlegible Next','Atkinson Hyperlegible',system-ui,sans-serif}
#stage{position:sticky;top:0;height:100vh;height:100dvh;overflow:clip}canvas{position:absolute;left:0;top:0;image-rendering:pixelated}
#caps{font-size:max(.84rem,min(1rem,2vh),1.7vh)}#caps section{position:absolute;left:0;right:0;bottom:calc(29px + 3.13vh);margin:auto;width:min(44em,calc(100vw - 28px));background:#08080c;border:3px solid #2b2b3a;padding:.5em 1.1em .65em;visibility:hidden;text-align:center}#caps h2{font:400 1.42em/1.2 var(--pix);color:#f0d040;margin:0 0 3px;text-wrap:balance}#caps p{margin:0;text-wrap:balance}#caps small{display:block;margin-top:.3em;font-size:.84em;line-height:1.4;color:#8fd4ff;text-wrap:balance}#caps code{font:500 .94em ui-monospace,'DejaVu Sans Mono',Menlo,Consolas,monospace}#caps a{display:inline-block;background:#f0d040;color:#111;text-decoration:none;font:400 1.25em/1 var(--pix);padding:.35em .8em .45em;margin:.35em .4em 0;white-space:nowrap}#caps a:hover{background:#fff}#caps a:focus-visible{outline:3px solid #fff;outline-offset:3px}
.b{position:absolute;left:0;right:0;bottom:0;background:#050507;display:flex;gap:14px;align-items:center;padding:9px 18px 11px}.b button{font:500 max(1rem,1.7vh) var(--pix);background:#f0d040;color:#111;border:0;padding:4px 14px 6px;min-width:84px;cursor:pointer}.b button:focus-visible{outline:3px solid #fff;outline-offset:3px}
#seek{flex:1;display:flex;gap:max(5px,.5em);min-width:0;position:relative}#seek button{flex:1 1 0;min-width:max-content;padding:0;background:none;color:#a5a298;text-align:left;font:500 max(.82rem,1.45vh)/1 var(--pix)}#seek span{display:block;overflow:hidden;white-space:nowrap;padding-bottom:5px}#seek .on,#seek button:hover{color:#f0d040}#seek i{display:block;height:7px;background:#34343f}#seek u{display:block;height:100%;width:0;background:#f0d040}
#hint{display:inline-block;margin-top:.45em;font:400 1.1em/1 var(--pix);color:#f0d040}
@media(prefers-reduced-motion:no-preference){#hint{animation:nod 1.6s steps(4) infinite}@keyframes nod{50%{transform:translateY(4px)}}}
@media(max-width:760px){body{font-size:1rem}#caps{font-size:1rem}#caps section{bottom:66px;padding:8px 12px 10px}#seek span{display:none}#seek .on span{display:block;position:absolute;left:0;bottom:7px;overflow:visible}#seek{align-items:flex-end;height:28px}#seek button{height:7px;min-width:0}}
</style></head><body><div id="run"><div id="stage"><canvas id="c" aria-hidden="true"></canvas><main id="caps"></main><div class="b"><button id="play">Play</button><nav id="seek" aria-label="Chapters"></nav></div></div></div><script>
const {pal,sprites}='''+J(json.load(open('sprites.json')))+''',cache={},$=q=>document.querySelector(q),calm=matchMedia('(prefers-reduced-motion:reduce)').matches
'''+spr+'\n'+film+runs+R('camera-src/engine.js')+R('camera-src/journey.js')+'</script></body></html>')
