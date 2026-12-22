const BONE='#e9e6dc',BLK='#0d0d12',GREY='#8f8c84',NAVY='#061448',DUR=110
const cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),pr=(t,a,b)=>cl((t-a)/(b-a)),ease=p=>p*p*(3-2*p),R=(i,s=1)=>{const v=Math.sin(i*127.1+s*31.7)*43758.5;return v-Math.floor(v)}
const mix=(a,b,p)=>{const h=(c,i)=>parseInt(c.slice(i,i+2),16);return `rgb(${[1,3,5].map(i=>Math.round(h(a,i)+(h(b,i)-h(a,i))*p))})`}
// The camera path: it passes through every key without ever slowing to a stop. Zoom is eased in log space.
function path(t,K){let i=0;while(i<K.length-2&&t>K[i+1][0])i++;const a=K[i],b=K[i+1],h=b[0]-a[0],p=cl((t-a[0])/h),o=K[i-1]||a,n=K[i+2]||b
 const v=(k,j)=>j==3?Math.log(k[3]):k[j],g=j=>{const m0=o==a?(v(b,j)-v(a,j))/h:(v(b,j)-v(o,j))/(b[0]-o[0]),m1=n==b?(v(b,j)-v(a,j))/h:(v(n,j)-v(a,j))/(n[0]-a[0]),p2=p*p,p3=p2*p;return(2*p3-3*p2+1)*v(a,j)+(p3-2*p2+p)*h*m0+(3*p2-2*p3)*v(b,j)+(p3-p2)*h*m1}
 return{x:g(1),y:g(2),z:Math.exp(g(3))}}
let g,W,H,u,CX,CY,V
const X=x=>V.cx+(x-V.x)*V.s,Y=y=>V.cy+(y-V.y)*V.s
const B=(c,x,y,w,h)=>{const a=Math.round(X(x)),b=Math.round(Y(y)),d=Math.round(X(x+w)),e=Math.round(Y(y+h));if(d<0||a>W||e<0||b>H)return;g.fillStyle=c;g.fillRect(Math.max(-1,a),Math.max(-1,b),Math.max(1,Math.min(W+1,d)-Math.max(-1,a)),Math.max(1,Math.min(H+1,e)-Math.max(-1,b)))}
const fill=c=>{g.fillStyle=c;g.fillRect(0,0,W,H)}
const P=(s,x,foot=0,k=1)=>{const w=s.width*k*V.s,h=s.height*k*V.s,a=Math.round(X(x)-w/2),b=Math.round(Y(foot)-h+k*V.s);if(a>W||b>H||a+w<0||b+h<0)return;g.drawImage(s,a,b,Math.round(w),Math.round(h))}
const words={};function word(txt,size,col){const k=txt+size+col;if(words[k])return words[k];const c=document.createElement('canvas'),q=c.getContext('2d',{willReadFrequently:true});q.font=`600 ${size}px Digits,'Pixelify Sans',monospace`;c.width=Math.ceil(q.measureText(txt).width)+2;c.height=Math.ceil(size*1.1);q.font=`600 ${size}px Digits,'Pixelify Sans',monospace`;q.fillStyle=col;q.textBaseline='alphabetic';q.fillText(txt,1,size*.86);const d=q.getImageData(0,0,c.width,c.height);for(let i=3;i<d.data.length;i+=4)d.data[i]=d.data[i]>110?255:0;q.putImageData(d,0,0);return words[k]=c}
const T=(txt,size,col,x,foot)=>P(word(txt,size,col),x,foot)
// A leaning slab of light. It is set in the world, so the camera slides past it.
function slab(c,mid,half,lean,rag=5){for(let y=0;y<H;y++){const wy=(y-V.cy)/V.s+V.y,j=R(Math.floor(wy/4),mid)*rag,m=mid-lean*wy/90;const a=Math.round(X(m-half-j)),b=Math.round(X(m+half+j));if(b<0||a>W)continue;g.fillStyle=c;g.fillRect(a,y,b-a,1)}}
function hatch(c,x,w,lean,n=4){for(let i=-60;i<12;i++){const y=i*n;B(c,x-lean*y/90,y,w*R(i+80,x),1.2)}}
const env=(x,y,c='#efe8d0',k=1)=>{B('#111111',x-6*k,y-4.5*k,12*k,9*k);B(c,x-5*k,y-3.5*k,10*k,7*k);for(let i=0;i<5;i++){B('#111111',x+(-5+i)*k,y+(-3.5+i*.7)*k,k,k);B('#111111',x+(4-i)*k,y+(-3.5+i*.7)*k,k,k)}}
function rays(c,wx,wy,n,r0,wide,spin=0){const x=X(wx),y=Y(wy),L=Math.hypot(W,H);g.fillStyle=c;for(let i=0;i<n;i++){const a=i/n*6.283+R(i)*.1+spin,w=wide*(.4+R(i+50)),q=r0*V.s*(1+R(i+80)*.7);g.beginPath();g.moveTo(x+Math.cos(a)*q,y+Math.sin(a)*q);g.lineTo(x+Math.cos(a-w)*L,y+Math.sin(a-w)*L);g.lineTo(x+Math.cos(a+w)*L,y+Math.sin(a+w)*L);g.fill()}}
// The run cycle, from the user's own sheet: contact, passing, contact, flight. The ground he covers picks the drawing.
const runPose=(i,mode='color')=>spr('run'+((i%4)+4)%4,'L',mode)
// A pillar right in front of the lens: it hides the step from one place to the next.
function pillar(p,c){if(p<=0||p>=1)return;const m=W*2.1-p*W*3.2;for(const[e,s]of[[.16,pat(c,.18)],[.08,pat(c,.5)],[0,c]]){g.fillStyle=s;for(let y=0;y<H;y++){const j=(R(y>>3,7)*.06+e)*W,l=(y/H-.5)*W*.12;g.fillRect(Math.round(m-W*.8-j-l),y,Math.round(W*1.6+j*2),1)}}g.fillStyle='#d8d3c4';for(let i=0;i<26;i++){const y=R(i)*H,l=(y/H-.5)*W*.12;g.fillRect(Math.round(m-W*.55+R(i+9)*W*.9-l),Math.round(y),Math.round(W*(.08+R(i+4)*.16)),2)}}

/* 1. The room: his eye, then all of him, then the computer. */
function room(c,now){front(c);fill('#0f0f16');for(let i=-8;i<14;i++)B('#14141d',i*58,-400,28,400)
 slab(pat(BONE,.12),0,74,26);slab(pat(BONE,.35),0,60,26);slab(BONE,0,48,26);hatch('#cdc8b9',18,24,26)
 if(c.z<4)for(let i=0;i<34;i++){const y=-((now*(2+R(i+3)*4)+R(i+7)*160)%160),x=-26*y/90+(R(i)-.5)*120+Math.sin(now*.6+i)*4;B(i%3?'#aaa595':'#f7f4ea',x,y,1.3,1.3)}
 glow('#3f86ff',180,-66,78,58,.14);B('#08080d',-900,0,2200,400);for(let i=0;i<12;i++)B(pat(BONE,.6-.05*i),-50-i*3.6,i*2.6,100+i*4,2.8);for(let i=0;i<9;i++)B(pat('#3f86ff',.3-.035*i),140-i*3,i*2.6,80+i*6,2.8);B('#5a5850',-900,0,2200,1);B(BONE,-49,0,98,1)
 B('#d6d1c2',128,-34,104,4);B('#a5a093',128,-30,104,1.5);B(GREY,136,-28.5,5,28.5);B(GREY,219,-28.5,5,28.5);B('#c9c5b8',138,-92,84,58);B('#dedacd',138,-92,84,2);B('#a5a093',219,-92,3,58);B(GREY,138,-39,84,5);B('#f0d040',214,-37.5,2.5,2.5);B('#111111',146,-85,68,44);B('#efe8d0',118,-40,0,0);B('#b9696f',131,-41,6,7);B('#b9696f',137,-39.5,2,3.5)
 const o=V,a=Math.round(X(148)),b=Math.round(Y(-83)),cx=X(180),cy=Y(-63);g.save();g.beginPath();g.rect(a,b,Math.round(X(212))-a,Math.round(Y(-43))-b);g.clip();const m=o.s/13;V={s:m*Math.pow(MZ,.45),cx,cy,x:-230*.35,y:-44*.35};city(now);V={s:m*MZ,cx,cy,x:-230,y:-44};market(now);g.restore();V=o
 P(spr('idle'),0,0)}
/* 2. The market inside it. */
const MZ=13*40/180
function city(now){sky('dusk');stars(70,-330,660,-190,150,now);for(let j=-15;j<15;j++){const w=Math.sqrt(225-j*j);B('#ffe7c8',96-w,-92+j,w*2,1.1)}B('#e6c4a4',90,-98,7,5);B('#e6c4a4',101,-88,5,4)
 for(let l=0;l<2;l++)for(let i=0;i<34;i++){const x=-420+i*25+l*11,h=(l?22:44)+R(i+l*50)*(l?46:58),w=17+R(i+7)*8;B(l?'#14122f':'#2a2457',x,-h+8,w,h+300);if(R(i+3)>.6)B(l?'#14122f':'#2a2457',x+w/2-1,-h-2,2,12);for(let a=0;a<3;a++)for(let b=0;b<7;b++)if(b*8<h-10&&R(i*9+a*5+b*3,l+2)>.62)B(R(i+a*7+b+Math.floor(now*.25+R(b+i)),4)>.2?(l?'#ffd98a':'#a3709a'):'#4a3f78',x+3+a*5.4,-h+13+b*8,2.4,3.4)}}
function trader(x,i,now){const f=i==1,up=Math.sin(now*3.4+i*1.9)>.35?1:0,C=f?'#f0d040':['#6fb7ff','#e9e6dc','#c97a6a','#8f8ad0','#7fb59a'][i%5];B('#0b0a1a',x-7.5,-35-up,15,36+up);B('#2b2940',x-5,-6,4,6);B('#2b2940',x+1,-6,4,6);B(C,x-6,-21-up,12,15+up);B('#f6cfa4',x-5,-32-up,10,11);B(f?'#f0d040':['#3a2c30','#5a5568','#7a4a3a'][i%3],x-5.5,-34-up,11,4.5);B('#111111',x-2.4,-28-up,1.6,2.2);B('#111111',x+1.6,-28-up,1.6,2.2);B('#ffffff',x-1,-20-up,2,5)}
function market(now){B('#0d0b20',-900,0,1800,500);for(let i=0;i<40;i++)B(pat(i%3?'#75497a':'#b9696f',.22),-460+i*24+R(i)*12,3+R(i+4)*20,14+R(i+8)*30,1.5);B('#75497a',-900,0,1800,1.2)
 B('#a5a093',-76,-4,152,4);B('#cdc8b9',-70,-8,140,4);B('#d6d1c2',-62,-78,124,70);for(let i=0;i<32;i++){B('#e9e6dc',-68+i*2,-79-i,136-i*4,1.4);B('#c2bdad',0,-79-i,68-i*2,1.4)}B('#a5a093',-68,-79,136,1.6);for(let i=0;i<6;i++){B('#f4f1e6',-55+i*20,-68,8,60);B('#a5a093',-48.5+i*20,-68,3,60)}
 B('#14122f',-62,-77,124,9);for(let i=0;i<11;i++){const x=-62+(i*13+now*9)%143-10,h=1.5+R(i)*4;if(x>-61&&x<57)B(R(i+4)>.5?'#6fb7ff':'#f0d040',x,-70-h,4,h)}T('EXCHANGE',14,'#111111',0,-81);B('#f0d040',-15.5,-43.5,31,44);B('#050507',-13,-41,26,41)
 for(let i=0,n=Math.round(ease(pr(tt,19.4,24.4))*34);i<n;i++)env((i%2?1:-1)*(21+R(i)*36*(1-i/60)),-3-i*.42-R(i+5)*3,i%9==4?'#f0d040':'#efe8d0',.62)
 for(let i=0;i<12;i++){const x=i<6?-300+i*38:110+(i-6)*38;trader(x,i,now);for(let k=0;k<2;k++)for(let j=3;j>=0;j--){const p=((now*.2+R(i)+k*.5)%1)-j*.022;if(p<0)continue;const q=x*(1-p),y=-26-Math.sin(p*3.14)*(70+R(i+4)*36)-p*8;if(j)B(i==1?'#f0d040':'#b7a9d6',q-1,y-1,2.6-j*.5,2.6-j*.5);else env(q,y,i==1?'#f0d040':'#efe8d0',.62)}}}
/* 3. The price line, and the swap that breaks it. */
const SP=430;function price(x,broken){let y=-20+16*Math.sin(x/47)+9*Math.sin(x/19+1)+5*Math.sin(x/7.3);if(broken&&x>SP)y+=(x-SP)*.42+12*Math.sin((x-SP)/15)+6*Math.sin((x-SP)/6);return y}
function line(c,t){const stop=552,rx=Math.min(stop,c.x-6),bad=ease(pr(rx,SP,SP+70));far(c,.35,.5);sky('chart');for(let i=0;i<34;i++){const x=-170+i*19,h=12+R(i)*48,y=-26+26*Math.sin(i*.55)-h/2;B('#262650',x,y,8,h);B('#262650',x+3.3,y-9,1.4,h+18)}if(bad)wash('#6a1526',bad*.3)
 front(c);for(let i=-6;i<42;i++)B('#25254a',i*40,-400,.8,900);for(let i=-9;i<10;i++)B('#25254a',-300,i*40,1980,.8)
 for(let x=-240;x<900;x+=2){const y=price(x),h=Math.max(2.4,Math.abs(price(x+2)-y));if(x<SP){if(x<rx){B(pat('#8f8ad0',.32),x,y+2,2,22);B(pat('#8f8ad0',.14),x,y+24,2,30);B('#f4f1e6',x,y,2.2,h)}}else if((x/2|0)%4<2&&x<rx+220)B('#8f8ad0',x,y,2.2,h)}
 for(let x=SP;x<Math.min(rx,stop+4);x+=2){const y=price(x,1);B(pat('#ff5a4d',.36),x,y+2,2,22);B(pat('#ff5a4d',.16),x,y+24,2,30);B('#ff5a4d',x,y,2.4,Math.max(2.8,Math.abs(price(x+2,1)-y)))}
 const sw=ease(pr(c.x,SP-60,SP-5)),yy=price(SP)-66,sp=Math.sin(sw*3.14);B('#e9e6dc',SP,yy+18,.9,40);for(let i=0;i<14;i++){const a=i/14*6.283;if(sp>.05)B('#5b55a0',SP+Math.cos(a)*20,yy+Math.sin(a)*13,1.4,1.4)}env(SP-11*Math.cos(sw*3.14),yy-12*sp,'#f0d040',1.35);env(SP+11*Math.cos(sw*3.14),yy+12*sp,'#6fb7ff',1.35)
 const fy=price(rx,rx>SP)+2;if(t<33.6){const st=Math.floor(rx/9);for(let i=0;i<7;i++){const d=12+i*7+R(i,st)*5,z=3.6-i*.42;B(i%2?'#8f8ad0':'#d8d4ea',rx-d,price(rx-d,rx-d>SP)-1-R(i+3,st)*7,z,z)}P(runPose(st),rx,fy)}else{const p=1-ease(pr(t,33.6,33.82));glass(rx,fy+p*12,pr(t,33.85,36),1+p*.3);}const fl=ease(pr(t,33.4,33.62))*(1-ease(pr(t,33.62,34.1)));if(fl>0){g.globalAlpha=.24*fl;fill('#dff3ff');g.globalAlpha=1}
 wash('#050507',1-pr(t,26.6,27.5))}
function glass(x,f,k,z=1){const w=62*z,h=78*z,l=x-w/2,y=f-h;B(pat('#050507',.5),l+5,y+6,w+4,h+4);B('#0d0d12',l-2,y-2,w+4,h+4);B('#9ed8f2',l,y,w,h);for(let i=0;i<h;i++){B('#c6ebfb',l+(w-10-i*.6+w*2)%w*.86,y+i,8,1.2);B('#b4e2f7',l+(w+14-i*.6+w*2)%w*.93,y+i,3.4,1.2)}P(runPose(3),x,f-3*z,z);g.globalAlpha=.4;B('#7cc8ee',l,y,w,h);g.globalAlpha=1;B('#ffffff',l,y,w,1.4);B('#ffffff',l,y,1.4,h);B('#4f9cc6',l,y+h-1.4,w,1.4);B('#4f9cc6',l+w-1.4,y,1.4,h)
 ;[[1,1],[1,-1],[-1,.6],[-.7,-1],[.2,1.3],[-1.2,-.2]].forEach(([a,b],q)=>{let cx=x+8,cy=f-50;for(let i=0;i<50*k;i++){cx+=a*(.5+R(i+q*40)*.8);cy+=b*(.5+R(i+q*70)*.8);if(Math.abs(cx-x)<w/2-1&&cy>f-h&&cy<f){B('#4f9cc6',cx+1,cy+1,1.1,1.1);B('#ffffff',cx,cy,1.3,1.3)}}})}
/* 4. The exact walk: he moves from one planned pose to the next, and lands on it exactly. */
const WALK=['side','ready','punch','ready','side','ready','tpose','ready'],STEP=46,END=644,INK='#23222c'
const plan=n=>made('plan'+n,spr(n).width,spr(n).height,q=>{q.drawImage(spr(n,'L','plan'),0,0);q.globalCompositeOperation='source-in';q.fillStyle='#6d685c';q.fillRect(0,0,99,99)})
function plate(x,i,on){B(INK,x-1,-96,2.5,96);B(pat(INK,.3),x-31,-146,70,56);B(INK,x-35,-150,70,56);B('#f7f4ea',x-33,-148,66,52);B(on?'#f0d040':'#c2bdad',x-33,-99,66,3)
 if(i==0)[[-24,-134],[4,-140]].forEach(([a,b],q)=>{B(INK,x+a,b,22,22);B('#fff',x+a+2,b+2,18,18);(q?[[5,5],[13,13],[5,13],[13,5],[9,9]]:[[5,5],[9,9],[13,13]]).forEach(([c,d])=>B(q?'#c9484a':INK,x+a+c,b+d,4,4))})
 if(i==1){env(x-13,-128,'#f0d040',1.5);env(x+13,-120,'#6fb7ff',1.5);T('1',13,INK,x-13,-135);T('2',13,INK,x+13,-103)}
 if(i==2)T('#1042',20,INK,x,-115);if(i==3){T('0.5 to 0',16,INK,x,-124);T('1.5 to 2',16,INK,x,-106)}}
function walk(c){far(c,.4,.8);fill('#dedacb');for(let i=-4;i<8;i++){slab('#d2cdbc',i*104,20+R(i+9)*20,-30);hatch('#c2bdab',i*104+40,40,-30,5)}
 front(c);B('#1a1922',-900,0,2600,400);B('#f7f4ea',-900,0,2600,1.4);const at=cl(c.x+14,0,END)/STEP,k=Math.floor(at+1e-6),f=at-k,go=ease(pr(f,.62,1)),x=(k+go)*STEP,pose=i=>i>=END/STEP-1?'ready':WALK[i%8];[70,230,390,550].forEach((p,i)=>plate(p,i,x>p-30))
 for(let i=0;i<=END/STEP;i++){B(i*STEP<=x+2?'#f0d040':'#55525f',i*STEP-9,5,18,2.6);if(i*STEP<=x+2)B('#8a7420',i*STEP-9,7.6,18,1.4)}
 for(let i=4;i>0;i--)if((k+i)*STEP<=END){g.globalAlpha=i==1?1:.75-.13*i;P(plan(pose(k+i)),(k+i)*STEP)}g.globalAlpha=1
 if(go>0&&go<1)for(let i=3;i;i--){g.globalAlpha=.3-.07*i;P(spr(pose(go<.5?k:k+1),'L','#8a8474'),x-i*7*Math.sin(go*3.14),-5*Math.sin(go*3.14))}g.globalAlpha=1;P(spr(pose(go<.5?k:k+1)),x,-5*Math.sin(go*3.14))}
/* 5. The pull back: he was one of a hundred. Each one lights up as it matches. */
function grid(c,t){front(c);fill('#0d0d12');const tiny=V.s<.75;for(let j=0;j<10;j++)for(let i=0;i<10;i++){const x=(i-4)*150,y=(j-5)*110,d=Math.hypot(i-4,j-5),on=t-(53.3+d*.38),lit=!d||on>0;B(lit?BONE:'#3a3944',x-71,y-88,142,102);if(lit&&d&&on<.35){g.globalAlpha=1-on/.35;B('#f0d040',x-71,y-88,142,102);g.globalAlpha=1}P(spr('ready',tiny?'S':'L',lit?'color':'grey'),x,y,tiny?69/28:1);if(lit&&d||t>53.3){B('#f0d040',x+43,y-82,22,20);if(!tiny)for(let q=0;q<6;q++)B(INK,x+47+q*2.2,y-73+(q<2?q*2.2:(4-q)*2.2),2.6,3.4)}}}
/* 6 and 7. Fast, and the run at ABIDES. */
const BL=['#12298a','#1f49c4','#3f86ff','#d5eeff'],HIT=1985
function mirror(s,x,foot,a){g.save();g.globalAlpha=a;g.translate(0,2*Math.round(Y(0)));g.scale(1,-1);P(s,x,foot);g.restore();g.globalAlpha=1}
function fast(c,t,now){const born=ease(pr(t,61,63.2));far(c,.2,.5);sky('speed');for(let l=0;l<2;l++)for(let i=0;i<46;i++){const h=(l?14:30)+R(i+l*40)*(l?40:56);B(l?'#071650':'#0d2a86',-330+i*21+l*8,-h+16,15+R(i+4)*9,h+300)}
 const hz=CY-c.y*u*c.z;for(let i=0;i<100;i++){const L=(16+R(i+99)*90)*u,sp=1+R(i)*1.6,x=((R(i+44)*W*3-(c.x*2.1*sp+now*60*sp)*u*.8)%(W+L)+W+L)%(W+L)-L;if(R(i+7)>born)continue;g.fillStyle=BL[i%11==0?3:i%3];g.fillRect(Math.round(x),Math.round(R(i)*hz),Math.round(L),i%7?1:2)}
 front(c);if(t<66){T('FAST',150,'#0b2272',215,-1);T('FAST',150,'#3f86ff',210,-6)}wheel(690,-92,now,c);keys(1070,c);if(t<80)lanes(1500,c,now)
 B('#030b2e',-900,0,4600,500);B('#6fb7ff',-900,0,4600,1.3);for(let i=0;i<16;i++)B(pat('#2f6be0',.42-.026*i),-900,1.3+i*2.2,4600,2.3);for(let i=0;i<70;i++)B('#3f86ff',-300+i*44,12+(i%3)*9,24,1.6)
 const nx=c.nx,st=Math.floor(nx/15);if(t<80&&t>72){if(t>B0+.5)lair(HIT,ease(pr(t,B0+.5,B0+1.15)));target(HIT,t-B0)}
 if(t<B0+1.05){if(t<B0+.6)mirror(runPose(st),nx,-4,.22);for(let i=6;i;i--){g.globalAlpha=(.85-.12*i)*born;P(runPose(st+i,['#a9d6ff','#6fb7ff','#3f86ff','#2f69e6','#1f49c4','#1b3fb0'][i-1]),nx-i*15,-4)}g.globalAlpha=1;P(runPose(st),nx,-4)}else P(spr('punch'),nx,0)
 wash('#111111',1-pr(t,61,61.9))}
function wheel(x,y,now,c){const n=16,a0=(c.x*.012+now*.4);glow('#3f86ff',x,y,84,84,.16);for(let j=-60;j<60;j+=2){const w=Math.sqrt(3600-j*j);B('#081a5c',x-w,y+j,w*2,2.2)}for(let i=0;i<200;i++){const a=i/200*6.283;B('#6fb7ff',x+Math.cos(a)*62-2,y+Math.sin(a)*62-2,4,4);B('#1f49c4',x+Math.cos(a)*40-1.5,y+Math.sin(a)*40-1.5,3,3)}
 for(let i=0;i<n;i++){const a=a0+i/n*6.283,up=Math.pow(Math.max(0,-Math.sin(a)),14);for(let k=12;k<60;k+=3)B('#1f49c4',x+Math.cos(a+.196)*k,y+Math.sin(a+.196)*k,2,2);env(x+Math.cos(a)*52,y+Math.sin(a)*52,up>.5?'#f0d040':'#d5eeff',.9+.7*up)}B('#111111',x-6,y-84,12,16);B('#f0d040',x-4.5,y-82.5,9,10);B('#f0d040',x-2,y-73,4,4);B('#d5eeff',x-7,y-7,14,14);B('#3f86ff',x-3.5,y-3.5,7,7)}
function keys(x,c){const p=ease(pr(c.x,x-165,x-8)),q=ease(pr(c.x,x-14,x+10));if(q)B('#ffffff',x-92-5*q,-128-15-4*q,184+10*q,30+8*q);['time','from','to','id'].forEach((s,i)=>{const w=46,X0=x+(i-1.5)*(w+26*(1-p)),y=-128+(i%2?-22:20)*(1-p);B('#030b2e',X0-w/2+2*(1-p),y-13+3*(1-p),w+.5,30);B(['#f0d040','#6fb7ff','#d5eeff','#3f86ff'][i],X0-w/2,y-13,w+.5,30);T(s,17,'#061448',X0,y+10)})}
function lanes(x,c,now){const p=(now*.42+c.x*.004)%1.4;for(let i=0;i<6;i++){const y=-159+i*11,b=p*190,a=Math.max(0,b-76),e=Math.min(190,b);B('#0b2272',x-70,y,190,7);B('#12349a',x-70,y,190,1.2);if(e>a){B(i%2?'#3f86ff':'#6fb7ff',x-70+a,y,e-a,8);B('#d5eeff',x-70+Math.max(a,e-26),y,e-Math.max(a,e-26),8)}if(b<=190)env(x-70+b,y+4,'#f0d040',.8)}}
/* 8. Over the top, along a line of stars, and down onto first place. */
const FLY=98.2,DOWN=101.1,AIR=q=>[-430*Math.pow(1-q,1.15),-300*(1-q)-900*q*(1-q)]
function win(t,now){const q=pr(t,FLY,DOWN),[hx,hy]=AIR(q),w=ease(pr(t,99.5,101.7)),l=t-DOWN,sway=calm?0:1,jolt=l>0&&l<.25&&!calm?Math.sin(l*50)*(1-l/.25)*3:0,F=[0,-54+1.2*Math.sin(now*.4)*sway,.66+.05*pr(t,101.5,DUR)],c={x:hx+10+(F[0]-hx-10)*w+1.4*Math.sin(now*.3)*sway*w,y:hy-36+(F[1]-hy+36)*w+jolt,z:.9+(F[2]-.9)*w}
 far(c,.16);sky('night');stars(230,-330,660,-190,230,now);const s=(now%6)/.8;if(s<1&&!calm)for(let i=0;i<14;i++)B(i<3?'#ffffff':'#8f8ad0',-150+s*150-i*3,-84+s*52-i*1.05,2.6-i*.13,1.1)
 glow('#8f8ad0',6,-10,78,78,.12);glow('#c9c4ee',6,-10,62,62,.25);for(let j=-49;j<49;j++){const r=Math.sqrt(2401-j*j);B('#f3ecd6',6-r,-10+j,r*2,1.1);B('#dccfb4',6+r*.62,-10+j,r*.38,1.1)}[[-22,-32,12,8],[-30,-6,8,6],[14,-38,9,6],[-8,-46,7,4],[24,-8,10,7],[-36,8,6,5]].forEach(([x,y,a,b])=>{B('#dccfb4',x,y,a,b);B('#cbbb9d',x+1,y+1,a-2,b-3)})
 for(let l=0;l<2;l++)for(let i=0;i<150;i++){const h=(l?9:22)+(l?6:11)*Math.sin(i*.17+l*2)+(l?3:5)*Math.sin(i*.41+l);B(l?'#100f2c':'#1d1a48',-340+i*4.6,26-h,4.8,h+300)}
 front(c);const N=9;let last;for(let i=1;i<N;i++){const k=i/N,[a,b]=AIR(k),x=a+(R(i+2)-.5)*26,y=b-24+(R(i+8)-.5)*26,on=q>k-.02;if(last&&on)for(let j=1;j<16;j++)B('#8f8ad0',last[0]+(x-last[0])*j/16,last[1]+(y-last[1])*j/16,1.3,1.3);if(on){const z=1+2.5*(1-pr(q,k-.02,k+.12));B('#ffe7a3',x-3*z,y-.7,6*z+1.4,1.6);B('#ffe7a3',x-.7,y-3*z,1.6,6*z+1.4)}last=[x,y]}
 B('#0a0920',-900,46,1900,500);for(let r=0;r<3;r++)for(let i=0;i<32;i++){const d=i<20?i-20:i-19,x=d*17+Math.sign(d)*(12+(r%2)*7),y=16+r*11,hop=l>.2?Math.max(0,Math.sin(now*(4+R(i+r*20)*3)+i*2.1))*4*pr(l,.2,1)*sway:0,D=[['#221f58','#4a4391'],['#2a2668','#5b55c7'],['#35307e','#7a74e0']][r];B(D[0],x-7,y,14,240);B(D[1],x-7,y,14,1.8);B('#0a0920',x-4.2,y-13.6-hop,8.4,13.8+hop);B(['#5b6aa8','#8a6a9a','#6a8a9a','#9a8a7a'][(i+r)%4],x-3.2,y-7-hop,6.4,7);B('#e0b890',x-2.8,y-12.6-hop,5.6,5.8);B(['#3a2c30','#5a5568','#7a4a3a'][(i*2+r)%3],x-3,y-13-hop,6,2.4)}
 B('#0a0920',-23,-1,46,260);B('#f0d040',-21,0,42,260);B('#ffe98a',-21,0,42,3);B('#c9a02c',15,3,6,260);T('1',34,'#23222c',-2,37)
 if(l>0&&l<.8){const p=l/.8;for(let i=0;i<20;i++){const d=(i%2?1:-1)*(12+R(i)*40*Math.sqrt(p)),z=(1-p)*(3+R(i+4)*6);B(i%3?'#e9e6dc':'#b7a9d6',d,-R(i+7)*16*Math.sqrt(p)-z,z*1.3,z)}}
 if(l<0){for(let i=9;i;i--){const a=AIR(Math.max(0,q-i*.022));if(q-i*.022<=0&&i>4)continue;g.globalAlpha=.85-.075*i;P(runPose(3,['#ffffff','#e6f5ff','#bfe0ff','#8fc4ff','#6fa8ff','#5a8cf5','#4a74e8','#3a5fd6','#2f4fc0'][i-1]),a[0],a[1]+1)}g.globalAlpha=1;P(runPose(3),hx,hy+1)}else if(l<.75)P(spr('land'),0,1.5*(1-ease(pr(l,0,.3))),.8);else P(spr('idle'),0,1)
 if(l>0)for(let i=0;i<90;i++){const v=20+R(i+5)*26,y=-215+(now*v+R(i)*290)%290;if(y>-215+l*75||y>14)continue;const x=(R(i+40)-.5)*560+Math.sin(now*1.6+i)*7,f=Math.sin(now*5+i*1.3);B(['#f0d040','#6fb7ff','#e9e6dc','#ff8f7a','#b7a9d6'][i%5],x,y,3.2*Math.abs(f)+.9,2.6)}}

const CAPS=[[1.4,7.2,'<h1><span>Exact First, Then Fast</span></h1><p><span>How our team, “recently rejected”, won the simulation track of Agenthon 2026.</span></p>','Start'],
[9.9,13.6,'<h2><span>There is a stock market inside this computer.</span></h2>'],
[14.8,20.2,'<h2><span>It is called ABIDES.</span></h2><p><span>Simulated traders send orders to an exchange. Researchers use markets like this to test trading AIs safely.</span></p>','The market'],
[20.7,25.6,'<h2><span>But it is slow.</span></h2><p><span>One large run takes about a minute, and a study needs thousands. The challenge: make it faster and keep the results the same.</span></p>'],
[27.4,31.8,'<h2><span>Two orders arrive at the same instant.</span></h2><p><span>Which one goes first? Swap them, and watch the price.</span></p>','One mistake'],
[33,38.2,'<h2><span>One wrong step, and you freeze.</span></h2><p><span>Every price after the swap is wrong. It is a different market now.</span></p>'],
[40,45,'<h2><span>So first, we made it exact.</span></h2><p><span>We rebuilt ABIDES in C++ and followed its every move.</span></p>','Exact first','mid'],
[45.5,51.4,'<h2><span>We copied every rule.</span></h2><p><span>The random numbers. Who goes first in a tie. When a message gets its number. Even how halves are rounded.</span></p>','','mid'],
[55,58.7,'<h2><span>100 new markets. 100 perfect matches.</span></h2><p><span>Then 6,900 random scenarios, with 0 mismatches.</span></p>','Proof'],
[62.8,65.4,'<h2><span>Then fast.</span></h2>','Then fast'],
[66.8,69.9,'<h2><span>A timing wheel</span></h2><p><span>Nearby events sit in slots, so finding the next one takes less work.</span></p>'],
[70.9,73.9,'<h2><span>Packed keys</span></h2><p><span>Time, sender, recipient and ID become one number. One comparison puts two events in order.</span></p>'],
[74.3,76.7,'<h2><span>Many delays at once</span></h2><p><span>Several message delays are worked out together, and still come out exact.</span></p>'],
[76.9,78.3,'<h2><span>And ABIDES?</span></h2>','The break'],
[80.6,83,'<h2><span>We went straight through it.</span></h2>','','low'],
[84.4,87.6,'<h2><span>1,700 to 1,900 times faster.</span></h2><p><span>Whole runs on one PC, with 20 to 10,000 traders.</span></p>','1,900x','low'],
[88.1,90.2,'<h2><span>Time</span></h2><p><span>1.17 million rows, in less than one of his 24 frames.</span></p>','','low side'],
[90.7,92.8,'<h2><span>Speed</span></h2><p><span>How fast the simulation itself runs.</span></p>','','low side'],
[93.3,95.4,'<h2><span>Memory</span></h2><p><span>The same market in a fraction of the space.</span></p>','','low side'],
[101.5,111,'<h2><span>1st of 55 teams.</span></h2><p><span>Göktürk Batın Dervişoğlu, Muhammed Faruk Aytin and Muhammed Rüşen Birben</span></p><p><span><a href="https://github.com/Mfaytinn/flash-abides">The code</a> &nbsp; <a href="https://www.agenthon.net/2026/results/">The results</a> &nbsp; <a href="https://littlestronomer.github.io/">Portfolio</a></span></p>','The win']]

const GY=price(552,1)-37,PUP=[-7,-42]
function render(ctx,w,h,t,now,bk){M=ctx;K=bk||(render.k&&render.k.canvas.width==w&&render.k.canvas.height==h?render.k:render.k=(()=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d')})());g=M;W=w;H=h;tt=t;const wide=w>h;u=Math.min(H/180,W/170);const mid=ease(pr(t,B0+.2,B0+1.9))*(1-ease(pr(t,B0+BEAT.end-1.6,B0+BEAT.end+1.6)));CX=W*(wide?.66-.16*mid:.5);CY=H*(wide?.5:.62);M.imageSmoothingEnabled=K.imageSmoothingEnabled=false;warm(t);M.clearRect(0,0,W,H)
 const sway=calm?0:1,sx=Math.sin(now*.5)*1.6*sway,sy=Math.cos(now*.37)*1.1*sway,sh=c=>({...c,x:c.x+sx/c.z,y:c.y+sy/c.z})
 const G=[[52.4,0,-47,3.2],[53.8,24,-44,.95],[55.2,40,-88,.142],[58,30,-86,.134],[59.5,-4,-42,4.4],[61,...PUP,300]]
 if(t<14)room(sh(path(t,[[0,-7.6,-44.7,17],[2.2,-3,-44,5.5],[5,8,-46,1.75],[8,66,-54,1.15],[10.4,168,-61,1.75],[14,180,-63,13]])),now)
 else if(t<26.6){const c=sh(path(t,[[14,-230,-44,MZ],[16.5,-205,-50,1.7],[19.5,-90,-66,1.15],[22.5,-14,-66,.98],[24.6,0,-34,2.4],[26.6,0,-20,26]]));far(c,.35);city(now);front(c);market(now)}
 else if(t<39)line(sh(path(t,[[26.6,60,-44,1.6],[29.5,250,-46,1.15],[31.6,425,-44,1.3],[34,550,GY,1.3],[36.5,556,GY,1.6],[39,574,GY,1.75]])),t)
 else if(t<52.4){const c=sh(path(t,[[39,-40,-66,1.1],[42,110,-70,1],[46,330,-72,.98],[49.2,560,-66,1.12],[51.2,END-3,-52,2.2],[52.4,END,-47,3.2]]));blend(pr(t,51.5,52.3),()=>walk(c),()=>grid({...c,x:c.x-END},t))}
 else if(t<61)grid(sh(path(t,G)),t)
 else if(t<B0+BEAT.behind){const c=sh(path(t,[[61,-60,-50,2.6],[63.5,120,-62,1.15],[67,540,-74,1],[69.6,680,-74,.98],[72.6,1050,-74,1],[75.2,1470,-76,1],[B0+BEAT.touch,HIT-24,-60,1.12],[B0+1.75,HIT-6,-54,1.7],[B0+BEAT.behind,HIT,-51,15]])),s=pr(t,75.2,B0+1.05);c.nx=t<75.2?c.x+4:1474+(HIT-64-1474)*(s*s*(3-2*s))+430*s*(1-s)*(1-s)-300*s*s*(1-s);fast(c,t,now)}
 else blend(pr(t,FLY,B0+BEAT.end),()=>theBreak(t,now),()=>win(t,now))
 pillar(pr(t,38.1,39.9),BONE)}

if(typeof document!='undefined'){const run=$('#run'),cv=$('#c'),ck=$('#k'),caps=$('#caps');let t=0,soft=0,goal=0,playing=false,last=0
 CAPS.forEach((c,i)=>{const e=document.createElement('section');e.className='cap '+(c[4]||'');e.innerHTML=c[2];caps.append(e);c.el=e;if(c[3]){const b=document.createElement('b');b.style.left=c[0]/DUR*100+'%';b.title=c[3];$('#seek').append(b)}})
 const PXS=()=>innerWidth<=760?85:105,SLOW=[[0,1],[78.6,1],[79.2,5],[80.6,5],[81.4,1.3],[87.8,1.3],[88,1.8],[95.4,1.8],[96,1],[DUR,1]],ACC=[0],rate=s=>{let i=0;while(i<SLOW.length-2&&s>SLOW[i+1][0])i++;const[a,p]=SLOW[i],[b,q]=SLOW[i+1];return p+(q-p)*cl((s-a)/(b-a))};for(let i=1;i<=DUR*20;i++)ACC[i]=ACC[i-1]+rate(i/20)/20;const LEN=ACC[ACC.length-1],toPx=s=>{const i=Math.min(ACC.length-2,Math.floor(s*20));return(ACC[i]+(ACC[i+1]-ACC[i])*(s*20-i))*PXS()},toT=y=>{const v=cl(y/PXS(),0,LEN);let a=0,b=ACC.length-1;while(b-a>1){const m=a+b>>1;ACC[m]<=v?a=m:b=m}return(a+(v-ACC[a])/(ACC[b]-ACC[a]))/20},size=()=>{run.style.height=LEN*PXS()+innerHeight+'px'};size();addEventListener('resize',size)
 const seek=s=>scrollTo(0,toPx(Math.min(s,DUR)));window.film={now:null,jump(s,n){this.now=n??null;seek(s);t=soft=goal=s;frame(performance.now(),true)},render,stop(){playing=false}}
 function frame(ms,once){const dt=Math.min(.1,(ms-last)/1000||0);last=ms;if(playing){goal=Math.min(DUR,goal+dt);seek(goal);if(goal>=DUR)toggle()}else goal=toT(scrollY)
  // Two easings in a row: a flick of the wheel starts softly as well as stopping softly.
  if(calm||playing||once)t=soft=goal;else{const k=1-Math.exp(-dt*13);soft+=(goal-soft)*k;t+=(soft-t)*k}
  const p=Math.max(1,Math.round(innerHeight/270)),w=Math.ceil(innerWidth/p)+2,h=Math.ceil(innerHeight/p)+2;for(const c of[cv,ck])if(c.width!=w||c.height!=h){c.width=w;c.height=h;c.style.width=w*p+'px';c.style.height=h*p+'px';c.style.left=c.style.top=-p+'px'}
  render(cv.getContext('2d'),w,h,Math.min(t,DUR-.001),calm?0:film.now??ms/1000,ck.getContext('2d'));cv.style.transform=`translate3d(${sub[0]*p}px,${sub[1]*p}px,0)`;ck.style.transform=`translate3d(${subK[0]*p}px,${subK[1]*p}px,0)`
  const wide=innerWidth>760;for(const c of CAPS){const a=ease(pr(t,c[0],c[0]+.6)),b=c[1]>DUR?0:ease(pr(t,c[1]-.4,c[1])),on=a>0&&b<1;c.el.style.visibility=on?'visible':'hidden';if(on){c.el.style.opacity=1-b;c.el.style.clipPath=a<1?`inset(-9px ${100-a*100}% -9px -9px)`:'none';c.el.style.transform=`translate3d(${Math.round((1-a)*(c[4]=='low'?0:-26)-b*(c[4]?0:18))}px,${wide&&!c[4]?'-58%':'0'},0)`}}
  $('#seek i').style.width=t/DUR*100+'%';const f=s=>`${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}`;$('#tm').textContent=f(t)+' / '+f(DUR);$('#hint').style.opacity=1-pr(t,.2,1.4);if(!once)requestAnimationFrame(frame)}
 const toggle=()=>{playing=!playing;if(playing&&goal>=DUR)goal=0;$('#play').textContent=playing?'Pause':'Play'};$('#play').onclick=toggle;['wheel','touchmove'].forEach(e=>addEventListener(e,()=>{if(playing)toggle()},{passive:true}))
 $('#seek').onclick=e=>{const r=$('#seek').getBoundingClientRect();goal=(e.clientX-r.left)/r.width*DUR;seek(goal)}
 Promise.all([document.fonts.load("600 20px 'Pixelify Sans'"),document.fonts.load('600 20px Digits','55')]).then(()=>requestAnimationFrame(frame))}
