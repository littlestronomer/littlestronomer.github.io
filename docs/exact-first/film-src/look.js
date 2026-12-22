/* The look: two layers that each glide between pixels, dithered light, and dissolves.
   Each layer is drawn on whole pixels from one snapped origin, then the page slides the canvas by the leftover fraction.
   So nothing inside a layer jitters, and a slow pan stays smooth however large the pixels are. */
let M,K,sub=[0,0],subK=[0,0],phase=0,tt=0
const view=c=>{const s=u*c.z,ox=CX-c.x*s,oy=CY-c.y*s,rx=Math.round(ox),ry=Math.round(oy);V={s,cx:rx+c.x*s,cy:ry+c.y*s,x:c.x,y:c.y};sub=[ox-rx,oy-ry];phase=(rx%4+4)%4*4+(ry%4+4)%4}
const back=c=>{g=K;view(c);subK=sub},front=(c,still)=>{g=M;view(c);if(still)sub=[0,0]}
const far=(c,d,dy=d)=>back({x:c.x*d,y:c.y*dy,z:Math.pow(c.z,.45)})
// Ordered dither: the pixel-art way to get a half tone. k is how much of the 4x4 tile is filled.
const BAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5],pats={}
function pat(c,k){const n=Math.round(cl(k)*16),key=c+n;let e=pats[key];if(!e){const q=document.createElement('canvas');q.width=q.height=4;const x=q.getContext('2d');x.fillStyle=c;BAY.forEach((b,i)=>{if(b<n)x.fillRect(i%4,i>>2,1,1)});e=pats[key]={p:x.createPattern(q,'repeat'),at:0}}if(e.at!=phase){e.at=phase;e.p.setTransform(new DOMMatrix([1,0,0,1,phase>>2,phase&3]))}return e.p}
const wash=(c,k)=>{if(k>.03){g.fillStyle=k>=1?c:pat(c,k);g.fillRect(0,0,W,H)}}
const glow=(c,x,y,a,b,k)=>{for(let j=-b;j<b;j+=3){const w=Math.sqrt(1-(j/b)**2)*a;B(pat(c,k),x-w,y+j,w*2,3.2)}}
const SKY={dusk:['#090920','#100f33','#1f1b52','#3d2f6d','#75497a','#b9696f'],chart:['#08080f','#0e0e20','#171736','#22224a'],speed:['#030b2e','#05103c','#081a5c','#12349a','#2f6be0'],
 day:['#83848f','#9b9aa1','#b3aeae','#cdbfb0','#dfc8a6'],night:['#060614','#0c0b22','#14133a','#221f58','#3a3180']},skies={}
function sky(n){let c=skies[n];const w=W+8,h=H+8;if(!c||c.width!=w||c.height!=h){c=skies[n]=document.createElement('canvas');c.width=w;c.height=h;const q=c.getContext('2d'),d=q.createImageData(w,h),a=new Uint32Array(d.data.buffer),C=SKY[n].map(s=>(255<<24|parseInt(s.slice(5,7),16)<<16|parseInt(s.slice(3,5),16)<<8|parseInt(s.slice(1,3),16))>>>0);for(let y=0;y<h;y++){const v=y/h*(C.length-1),i=Math.min(C.length-2,Math.floor(v)),f=(v-i)*16;for(let x=0;x<w;x++)a[y*w+x]=f>BAY[(y&3)*4+(x&3)]+.5?C[i+1]:C[i]}q.putImageData(d,0,0)}g.drawImage(c,(phase>>2)-4,(phase&3)-4)}
function stars(n,x0,w,y0,h,now,k=1){for(let i=0;i<n;i++){if(R(i+9)>k)continue;const x=x0+R(i)*w,y=y0+R(i+300)*h,tw=Math.sin(now*(1+R(i+5)*2)+i)>-.5;if(i%16)B(i%6?(tw?'#8f8ad0':'#5b55a0'):'#ffe7a3',x,y,1.1,1.1);else{B('#ffe7a3',x-(tw?2:1),y,tw?5:3,1.1);B('#ffe7a3',x,y-(tw?2:1),1.1,tw?5:3)}}}
// One scene dissolves into the next through the same dither.
let off=[]
function blend(k,A,Z){if(k<=0)return A();if(k>=1)return Z();A();const m=M,b=K,s=[sub,subK];off=[0,1].map(i=>{let c=off[i];if(!c||c.width!=W||c.height!=H){c=document.createElement('canvas');c.width=W;c.height=H}return c});[M,K]=off.map(c=>{const q=c.getContext('2d');q.imageSmoothingEnabled=false;q.clearRect(0,0,W,H);return q});Z();const p=pat('#000000',k);for(const q of[M,K]){q.globalCompositeOperation='destination-in';q.fillStyle=p;q.fillRect(0,0,W,H);q.globalCompositeOperation='source-over'}m.globalCompositeOperation='destination-out';m.fillStyle=p;m.fillRect(0,0,W,H);m.globalCompositeOperation='source-over';m.drawImage(M.canvas,0,0);b.drawImage(K.canvas,0,0);if(k<.5)[sub,subK]=s;M=m;K=b;g=m}
