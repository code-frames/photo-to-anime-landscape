// Rough, hand-cut surfaces: stone courses in one tight value band, stacked ruin blocks, the thickness of an arch, bark,
// ground dirt, and the invisible canopy that dapples the sun. Nothing here runs unless a scene asks for it.
import * as THREE from 'three';
import {airMesh} from './air';
import {spot} from './builds';
import {leafMark} from './grow';
import {board,noiseOf} from './scenery';
import {C2,mixc,mk,P2,rng,shadeOf,SOFT,texture} from './util';
import type {Ctx} from './world';
type Any=Record<string,any>;const V=THREE.Vector3;
const MOSS=['#1b2a1e','#2f4427','#4d6232','#7a8644','#a9aa62'];
const clamp=(v:number,a=0,b=1)=>Math.min(b,Math.max(a,v));
/** One stone face with broken edges. Corners are knocked off and every side wanders. */
function stonePath(g:C2,x:number,y:number,w:number,h:number,j:number,r:()=>number){
  const c=Math.min(w,h)*.16,p:P2[]=[],side=(a:P2,b:P2)=>{const n=Math.max(2,Math.min(6,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/Math.min(w,h)*2.4)));for(let i=0;i<n;i++){const t=i/n;p.push([a[0]+(b[0]-a[0])*t+(r()-.5)*j,a[1]+(b[1]-a[1])*t+(r()-.5)*j])}};
  const k=()=>c*(.3+1.1*r()*r());const a=k(),b=k(),d=k(),e=k();
  side([x+a,y],[x+w-b,y]);side([x+w-b,y],[x+w,y+b]);side([x+w,y+b],[x+w,y+h-d]);side([x+w,y+h-d],[x+w-d,y+h]);side([x+w-d,y+h],[x+e,y+h]);side([x+e,y+h],[x,y+h-e]);side([x,y+h-e],[x,y+a]);side([x,y+a],[x+a,y]);
  g.beginPath();p.forEach((q,i)=>g[i?'lineTo':'moveTo'](q[0],q[1]));g.closePath();return p}
export function mossPatch(g:C2,x:number,y:number,rx:number,ry:number,s:number,r:()=>number,tones=MOSS,a=1){
  const n=Math.min(900,Math.round(rx*ry/(s*s)*5)+6),q:number[][]=[];for(let i=0;i<n;i++){const t=Math.sqrt(r()),e=r()*6.283,f=.7+.3*Math.sin(e*3+x);q.push([x+Math.cos(e)*rx*t*f,y+Math.sin(e)*ry*t*f,t])}q.sort((u,v)=>u[1]-v[1]);
  for(const [X,Y,t] of q){const v=clamp(.62-(Y-y)/ry*.34-.25*t+(r()-.5)*.5)*(tones.length-1),i=Math.min(tones.length-2,Math.floor(v));g.globalAlpha=a*(t>.8?.7:1);g.fillStyle=mixc(tones[i],tones[i+1],v-i);leafMark(g,'broad',X,Y,s*(.5+.8*r()),r()*6.283,r)}g.globalAlpha=1}
/** Bricks or stones in metres. band: how far one block may differ from the next (0 to 1, stay near .3).
 *  mortar: joint darkness. unit: course height. moss, cracks: 0 to 1. */
export function masonry(g:C2,kind:string,c:string,w:number,h:number,r:()=>number,k:number,o:Any){
  const u=1/k,vn=noiseOf(Math.floor(r()*999)),brick=kind==='brick',H0=o.unit??(brick?.075:.3),band=o.band,joint=mixc(shadeOf(c,o.mortar??.45),'#1c1830',.4),gap=Math.max(u*(brick?.8:1.3),H0*(brick?.07:.045));
  g.fillStyle=joint;g.fillRect(0,0,w,h);let y=0,n=0;
  while(y<h){const H=brick?H0:H0*(.72+.6*r()),W0=brick?.24:H*1.7;
    for(let x=-(n%2)*W0/2-(brick?0:r()*W0*.6);x<w;){const W=brick?W0:W0*(.55+.95*r()),cx=x+W/2,cy=y+H/2,cloud=(vn(cx*1.1,cy*1.3)-.5)*.5+(vn(cx*3.1+9,cy*3.7)-.5)*.24;
      const v=1+band*((r()-.5)*.55+cloud),q=mixc(c,r()<.5?'#6f6a7c':'#b89a78',.16*r()*band*2),fill=shadeOf(q,clamp(v,.5,1.35)),big=H*k>9;
      if(big){const j=Math.min(H*.09,.028)*(brick?.6:1.25);stonePath(g,x+gap,y+gap,W-gap*2,H-gap*2,j,r);g.fillStyle=fill;g.fill();
        if(!brick||H*k>16){g.save();g.clip();
          const s=g.createLinearGradient(0,y,0,y+H);s.addColorStop(0,'rgba(255,240,214,.16)');s.addColorStop(.2,'rgba(255,240,214,0)');s.addColorStop(.62,'rgba(26,20,48,0)');s.addColorStop(1,'rgba(26,20,48,.34)');g.fillStyle=s;g.fillRect(x,y,W,H);
          const m=brick?3:12+W*H*160;for(let i=0;i<m;i++){g.globalAlpha=.08+.16*r();g.fillStyle=r()<.62?shadeOf(c,.52):shadeOf(c,1.32);const z=H*(.015+.07*r()*r());g.beginPath();g.ellipse(x+r()*W,y+r()*H,z*(1+2*r()),z,(r()-.5)*.8,0,7);g.fill()}g.globalAlpha=1;
          if(!brick)for(let i=0;i<3;i++)if(r()<.5){const X=x+(r()<.5?0:W)+(r()-.5)*H*.2,Y=y+r()*H,z=H*(.05+.1*r());g.fillStyle=joint;g.globalAlpha=.7;g.beginPath();for(let e=0;e<7;e++)g.lineTo(X+Math.cos(e*.9)*z*(.6+.7*r()),Y+Math.sin(e*.9)*z*(.6+.7*r()));g.fill();g.globalAlpha=1}   // chipped corners
          g.restore()}
        if(!brick&&r()<(o.cracks??.12)){g.strokeStyle=joint;g.lineWidth=Math.max(u*.9,H*.018);g.beginPath();let X=x+W*(.2+.6*r()),Y=y+gap;g.moveTo(X,Y);const m=3+(r()*4|0);for(let i=0;i<m;i++){X+=(r()-.5)*H*.4;Y+=H*(.12+.2*r());if(Y>y+H)break;g.lineTo(X,Y)}g.stroke()}}
      else{g.fillStyle=fill;g.fillRect(x+gap,y+gap,W-gap*2,H-gap*2)}
      x+=W}
    y+=H;n++}
  // one dirt wash over all of it, so the blocks belong to one wall: large clouds, soot under the top, damp at the foot
  for(let i=0;i<14+w*h*2.4;i++){const X=r()*w,Y=r()*h,z=.12+.75*r()*r(),q=g.createRadialGradient(X,Y,0,X,Y,z),t=r()<.68?'34,28,58':'255,232,196',a=(t[0]==='3'?.17:.09)*(.4+.6*r());q.addColorStop(0,`rgba(${t},${a})`);q.addColorStop(1,`rgba(${t},0)`);g.fillStyle=q;g.fillRect(X-z,Y-z,z*2,z*2)}
  for(let i=0;i<w*3.4;i++){const X=r()*w,Y=r()*h*.75,l=h*(.07+.24*r()),W=.012+.05*r(),q=g.createLinearGradient(0,Y,0,Y+l);q.addColorStop(0,'rgba(34,28,56,0)');q.addColorStop(.2,`rgba(34,28,56,${.1+.16*r()})`);q.addColorStop(1,'rgba(34,28,56,0)');g.fillStyle=q;g.fillRect(X,Y,W,l)}
  if(o.moss)for(let i=0;i<w*h*2.2*o.moss+2;i++){const X=r()*w,Y=h*(1-r()*r()*1.05);if(vn(X*.8+4,Y*.9)<.46)continue;const z=.05+.2*r()*r();mossPatch(g,X,Y,z*1.6,z*.75,Math.max(u*1.6,.016),r)}
}
/** Clouded old plaster: warm and cool breath, trowel marks, hairline cracks. a: strength. */
export function plasterWash(g:C2,c:string,w:number,h:number,r:()=>number,k:number,a:number){
  for(let i=0;i<20+w*h*5;i++){const X=r()*w,Y=r()*h,z=.1+.6*r()*r(),t=['196,132,84','255,240,208','112,98,138','150,112,84'][(r()*4)|0],q=g.createRadialGradient(X,Y,0,X,Y,z);q.addColorStop(0,`rgba(${t},${.16*a*(.4+.6*r())})`);q.addColorStop(1,`rgba(${t},0)`);g.fillStyle=q;g.save();g.translate(X,Y);g.scale(1.7,.8);g.translate(-X,-Y);g.fillRect(X-z,Y-z,z*2,z*2);g.restore()}
  g.lineCap='round';for(let i=0;i<w*h*16;i++){g.globalAlpha=.09*a;g.strokeStyle=r()<.55?shadeOf(c,.7):shadeOf(c,1.3);g.lineWidth=.006+.022*r();const X=r()*w,Y=r()*h,l=.05+.24*r(),b=(r()-.5)*1.2;g.beginPath();g.moveTo(X,Y);g.quadraticCurveTo(X+l*.5,Y+b*.05,X+l,Y+b*l*.4);g.stroke()}
  g.globalAlpha=.3*a;g.strokeStyle=shadeOf(c,.45);g.lineWidth=Math.max(1/k,.004);for(let i=0;i<w*h*.5;i++){let X=r()*w,Y=r()*h;g.beginPath();g.moveTo(X,Y);for(let q=0;q<6;q++){X+=(r()-.5)*.12;Y+=(r()-.3)*.1;g.lineTo(X,Y)}g.stroke()}g.globalAlpha=1}
/** Forest floor: dark earth, leaf litter, twigs, a few stones. */
export function soil(g:C2,c:string,w:number,h:number,r:()=>number,k:number){
  const N=Math.min(26000,w*h*700),u=1/k;for(let i=0;i<w*h*7+20;i++){const X=r()*w,Y=r()*h,z=.15+.6*r(),q=g.createRadialGradient(X,Y,0,X,Y,z),t=r()<.6?'14,16,24':'112,92,58';q.addColorStop(0,`rgba(${t},.26)`);q.addColorStop(1,`rgba(${t},0)`);g.fillStyle=q;g.fillRect(X-z,Y-z,z*2,z*2)}
  for(let i=0;i<N;i++){g.globalAlpha=.16+.36*r();g.fillStyle=['#1c1a1c','#5a4a34','#7a6242','#38402c','#8f7650','#2a2622'][(r()*r()*6)|0];const z=Math.max(u*.7,.004+.016*r());g.beginPath();g.ellipse(r()*w,r()*h,z*(1+1.6*r()),z*.7,r()*3,0,7);g.fill()}
  for(let i=0;i<w*h*5;i++){g.globalAlpha=.6;g.strokeStyle=r()<.5?'#6a5438':'#1c181a';g.lineWidth=.004+.006*r();const X=r()*w,Y=r()*h,a=r()*6.3,l=.05+.2*r();g.beginPath();g.moveTo(X,Y);g.quadraticCurveTo(X+Math.cos(a)*l*.5+.01,Y+Math.sin(a)*l*.5,X+Math.cos(a+.3)*l,Y+Math.sin(a+.3)*l);g.stroke()}g.globalAlpha=1;void c}
/** Clear plastic sheet seen from outside: a dim terrace and its railing behind crinkled film with a slanted sky reflection. */
export function vinyl(g:C2,x0:number,y0:number,x1:number,y1:number,r:()=>number,k:number,e:Any){
  const w=x1-x0,h=y1-y0,W=Math.min(1500,Math.ceil(w*k)),H=Math.min(1100,Math.ceil(h*k)),c=mk(W,H),q=c.getContext('2d')!,S=W/w,vn=noiseOf((r()*999)|0);
  const back=q.createLinearGradient(0,0,0,H);back.addColorStop(0,e.top??'#4a3a4c');back.addColorStop(.5,e.mid??'#6d5660');back.addColorStop(1,e.low??'#55444e');q.fillStyle=back;q.fillRect(0,0,W,H);
  const lamp=(X:number,Y:number,R:number,a:number)=>{const z=q.createRadialGradient(X,Y,0,X,Y,R);z.addColorStop(0,`rgba(255,186,104,${a})`);z.addColorStop(1,'rgba(255,186,104,0)');q.fillStyle=z;q.fillRect(X-R,Y-R,R*2,R*2)};lamp(W*.3,H*.3,H*.6,.5);lamp(W*.74,H*.34,H*.55,.42);
  q.filter=`blur(${Math.max(1,S*.012)}px)`;q.fillStyle=q.strokeStyle='#231a2c';q.globalAlpha=.75;for(const [u,v,b,d] of [[.12,.34,.16,1],[.42,.4,.12,1],[.66,.3,.2,1]])q.fillRect(W*u,H*v,W*b*.5,H*(d-v));   // chairs and a shelf, only as shadows
  q.globalAlpha=.86;q.fillRect(0,H*.56,W,S*.055);q.fillRect(0,H*.94,W,S*.05);for(let X=S*.05;X<W;X+=S*.125)q.fillRect(X,H*.56,S*.022,H*.4);q.globalAlpha=1;q.filter='none';
  const im=q.getImageData(0,0,W,H),D=im.data,fold=(X:number,Y:number)=>{const s=X+(vn(X*.7+3,Y*.55)-.5)*.34,a=1-Math.abs(2*vn(s*2.6,Y*.32+5)-1),b=1-Math.abs(2*vn(s*6.5+20,Y*.8)-1),d=1-Math.abs(2*vn(s*5+Y*2.4,Y*4.6-s*1.5+40)-1);return a*a*.6+b*b*.3+d*d*.1};
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){const X=i/S,Y=j/S,o=(j*W+i)*4,f0=fold(X-.012,Y+.006),f1=fold(X+.012,Y-.006),s=clamp((f1-f0)*3.6,-1,1),dg=(X*.75+Y)/(h*1.0),sky=Math.exp(-(((dg-1.05)/.2)**2))*.72+Math.exp(-(((dg-1.52)/.07)**2))*.5+Math.exp(-(((dg-2.4)/.24)**2))*.6;
    const milk=clamp(.2+.1*vn(X*1.1,Y*.8)+.2*sky+Math.max(0,s)*.18),lit=clamp(.66+.42*s+sky*.5,0,1.35);const M=[214*lit,205*lit,208*lit],B=[150,186,226];
    for(let z=0;z<3;z++){let v=D[o+z]*(1-milk)+M[z]*milk;v+=(B[z]-v)*sky*.42;if(s<0)v*=1+s*.3;if(s>.5)v+=(255-v)*(s-.5)*.8;D[o+z]=v}}
  q.putImageData(im,0,0);q.strokeStyle='rgba(236,228,226,.34)';q.lineWidth=Math.max(1,S*.008);for(const u of [.335,.668]){q.beginPath();q.moveTo(W*u,0);q.quadraticCurveTo(W*(u+.006),H*.5,W*(u-.003),H);q.stroke()}
  g.drawImage(c,x0,y0,w,h)}
/** A deep warm room behind a cafe window: dark back wall, shelf, counter and lamps in the gloom. E is the light picture. */
export function room(g:C2,E:C2|null,x0:number,y0:number,w:number,h:number,r:()=>number){
  const q=g.createLinearGradient(0,y0,0,y0+h);q.addColorStop(0,'#2a1a1c');q.addColorStop(.45,'#5a3826');q.addColorStop(1,'#38221e');g.fillStyle=q;g.fillRect(x0,y0,w,h);
  const lamps=Math.max(1,Math.round(w/.55));for(const G of [g,E])if(G){G.save();if(G===E)G.globalCompositeOperation='lighter';for(let i=0;i<lamps;i++){const X=x0+w*(i+.5)/lamps,Y=y0+h*.24,R=Math.max(w*.6,h*.42),z=G.createRadialGradient(X,Y,0,X,Y,R),a=G===E?.75:.6;z.addColorStop(0,`rgba(255,196,112,${a})`);z.addColorStop(.35,`rgba(226,132,62,${a*.45})`);z.addColorStop(1,'rgba(200,100,40,0)');G.fillStyle=z;G.fillRect(x0,y0,w,h)}G.restore()}
  g.fillStyle='#23151a';for(const v of [.42,.54]){g.globalAlpha=.8;g.fillRect(x0,y0+h*v,w,h*.012);for(let X=x0+w*.05;X<x0+w*.95;){const z=h*(.018+.022*r()),H=h*(.03+.055*r());g.globalAlpha=.55+.35*r();g.fillRect(X,y0+h*v-H,z,H);X+=z*(1.3+1.4*r())}}
  g.globalAlpha=.88;g.fillRect(x0,y0+h*.7,w,h*.3);g.globalAlpha=.4;g.fillStyle='#c98a52';g.fillRect(x0,y0+h*.7,w,h*.012);g.globalAlpha=1}

/** Ruin made of cut stones. outline: silhouette in photo pixels. row: course height in pixels.
 *  facets: {p, v: light 0 to 1, flat: 1 for tops}. moss: 0 to 1. Blocks at the rim stick out, so the outline is broken. */
export function blocks(x:Ctx,b:Any,seed:number){
  const r=rng(seed+(b.seed??0)),vn=noiseOf(seed+7),O=b.outline as P2[],pad=26,x0=Math.min(...O.map(p=>p[0]))-pad,x1=Math.max(...O.map(p=>p[0]))+pad,y0=Math.min(...O.map(p=>p[1]))-pad,y1=Math.max(...O.map(p=>p[1]))+pad,q=Math.min(x.screen/x.pc.h,4000/(x1-x0),4000/(y1-y0)),c=mk((x1-x0)*q,(y1-y0)*q),g=c.getContext('2d')!;g.scale(q,q);g.translate(-x0,-y0);
  const T=(b.tones??['#1e2028','#3f4246','#6c6a66','#9b9486','#d2c6a8']) as string[],tone=(v:number)=>{const k=clamp(v,0,.999)*(T.length-1),i=Math.floor(k);return mixc(T[i],T[i+1],k-i)},hit=(p:P2[],X:number,Y:number)=>{let k=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const A=p[i],B=p[j];if((A[1]>Y)!==(B[1]>Y)&&X<(B[0]-A[0])*(Y-A[1])/(B[1]-A[1])+A[0])k=!k}return k};
  const F=(b.facets??[]) as Any[],at=(X:number,Y:number)=>{let f:Any={v:b.v??.42};for(const e of F)if(hit(e.p,X,Y))f=e;return f},R=b.row??44,dark=b.mortar??'#46403c',drops:number[][]=[];
  const stone=(X:number,Y:number,W:number,H:number,v:number,flat:boolean)=>{
    const sun=clamp((vn(X/70,Y/60)-.42)*3.2)*(b.dapple??0),V0=clamp(v+(r()-.5)*.13+(vn(X/90,Y/80)-.5)*.16+sun*.26,.05,.96);g.fillStyle=mixc(dark,tone(V0),.18+.3*vn(X/40,Y/30));g.fillRect(X-.6,Y-.6,W+1.2,H+1.2);const p=stonePath(g,X+.5,Y+.4,W-1,H-.8,Math.min(6,H*.17),r);g.fillStyle=tone(V0);g.fill();g.save();g.clip();
    // rough planes: two or three big chisel facets, then pits and grit
    for(let i=0;i<4;i++){const cx=X+r()*W,cy=Y+r()*H,z=H*(.4+.5*r());g.globalAlpha=.42;g.fillStyle=tone(V0+(r()-.52)*.26);g.beginPath();for(let e=0;e<6;e++)g.lineTo(cx+Math.cos(e*1.05)*z*(.6+.8*r()),cy+Math.sin(e*1.05)*z*.6*(.6+.8*r()));g.fill()}
    for(let i=0;i<W*H/26;i++){g.globalAlpha=.16+.3*r();g.fillStyle=tone(V0+(r()<.6?-.24:.17));const z=.5+r()*r()*2.6;g.beginPath();g.ellipse(X+r()*W,Y+r()*H,z*1.5,z,r()*3,0,7);g.fill()}
    g.globalAlpha=1;const s=g.createLinearGradient(0,Y,0,Y+H);s.addColorStop(0,`rgba(255,240,206,${flat?.1:.24})`);s.addColorStop(.22,'rgba(255,240,206,0)');s.addColorStop(.55,'rgba(14,14,28,0)');s.addColorStop(1,`rgba(30,28,38,${flat?.2:.38})`);g.fillStyle=s;g.fillRect(X,Y,W,H);
    const l=g.createLinearGradient(X,0,X+W,0);l.addColorStop(0,'rgba(255,240,206,.12)');l.addColorStop(.3,'rgba(14,14,28,0)');l.addColorStop(1,'rgba(30,28,38,.18)');g.fillStyle=l;g.fillRect(X,Y,W,H);g.restore();
    if(r()<(b.cracks??.34)){for(const [dx,col,lw] of [[0,dark,1.1],[1.2,tone(V0+.2),.7]] as [number,string,number][]){g.strokeStyle=col;g.lineWidth=lw;g.globalAlpha=.85;const s0=Math.floor(X*7+Y);const z=rng(s0);let A=X+W*(.2+.6*z()),B=Y+1;g.beginPath();g.moveTo(A+dx,B);while(B<Y+H-2){A+=(z()-.5)*H*.5;B+=H*(.14+.2*z());g.lineTo(A+dx,Math.min(B,Y+H-1))}g.stroke()}g.globalAlpha=1}
    // broken, sun-struck upper rim
    g.strokeStyle=tone(V0+.24);g.lineWidth=1.3;g.globalAlpha=.75;g.beginPath();let on=false;for(const [a,e] of p){if(e<Y+H*.22&&r()<.82){g[on?'lineTo':'moveTo'](a,e+.8);on=true}else on=false}g.stroke();g.globalAlpha=1;
    if(r()<(b.moss??.4)*(flat?1.1:.75))drops.push([X+W*(.15+.7*r()),Y+(flat?H*.4:H*.02),W*(.2+.32*r()),Math.min(H*.55,R*.3)*(.6+.6*r())])};
  for(let y=y0+pad-R*.2,n=0;y<y1-pad+2;n++){let H=R*(.72+.56*r());for(let X=x0+pad-r()*R*1.4;X<x1-pad;){const f0=at(X+R*.6,y+H*.5),flat=!!f0.flat,W=R*(flat?1.6+1.7*r():.95+1.15*r()),h=H,cx=X+W/2,cy=y+h/2;
      if(hit(O,cx,cy)||hit(O,cx,cy+h*.35)&&r()<.6){const f=at(cx,cy);if(f.flat)for(let i=0,m=Math.max(1,Math.round(h/(R*.72)));i<m;i++)stone(X+(r()-.5)*6,y+h*i/m,W,h/m,f.v,true);else stone(X,y+(r()-.5)*5,W,h*(.94+.1*r()),f.v,false)}X+=W}y+=H}
  // deep holes where stones fell out
  for(const e of b.holes??[])crevice(g,e,q,R,r,b.recess??'#2f3645',tone);
  for(const [X,Y,A,B] of drops)mossPatch(g,X,Y,A,Math.max(5,B),2.6,r,b.mossTones??MOSS);
  board(x,c,x0,y0,x1,y1,b.depth,{order:b.order});
}
/** Where stones fell out: a shallow, soft-edged recess with older stones still showing in cool shade, and moss on its lower lip. */
function crevice(g:C2,e:number[],q:number,R:number,r:()=>number,c:string,tone:(v:number)=>string){
  const [X,Y,A,B]=e,pad=16,W=(A+pad)*2,H=(B+pad)*2,x0=X-W/2,y0=Y-H/2,k=mk(W*q,H*q),f=k.getContext('2d')!;f.scale(q,q);f.translate(-x0,-y0);
  f.fillStyle=shadeOf(c,.8);f.fillRect(x0,y0,W,H);const h=R*.52;for(let y=y0,n=0;y<y0+H;y+=h,n++)for(let x=x0-(n%2)*R*.45;x<x0+W;){const w=R*(.6+.55*r());stonePath(f,x+1,y+.8,w-2,h-1.6,3,r);f.fillStyle=shadeOf(mixc(c,'#5a5660',.05+.12*r()),.86+.24*r());f.fill();f.save();f.clip();for(let i=0;i<w*h/18;i++){f.globalAlpha=.14+.2*r();f.fillStyle=shadeOf(c,r()<.5?.75:1.6);f.beginPath();f.ellipse(x+r()*w,y+r()*h,1.6*r()+.5,.5+r(),r()*3,0,7);f.fill()}f.restore();x+=w}   // the inner layer of the wall
  const s=f.createLinearGradient(0,Y-B,0,Y+B);s.addColorStop(0,'rgba(28,33,44,.72)');s.addColorStop(.5,'rgba(28,33,44,.3)');s.addColorStop(1,'rgba(128,128,124,.1)');f.fillStyle=s;f.fillRect(x0,y0,W,H);
  const m=mk(W*q,H*q),z=m.getContext('2d')!;z.scale(q,q);z.translate(-x0,-y0);z.filter=`blur(${3.2*q}px)`;z.beginPath();for(let i=0;i<=16;i++){const a=i/16*6.283,l=.74+.26*Math.sin(a*3+X)*Math.cos(a*2+Y);z.lineTo(X+Math.cos(a)*A*l,Y+Math.sin(a)*B*l)}z.fill();f.globalCompositeOperation='destination-in';f.setTransform(1,0,0,1,0,0);f.drawImage(m,0,0);
  g.drawImage(k,x0,y0,W,H);g.strokeStyle=tone(.66);g.lineCap='round';for(let i=0;i<5;i++){const u=.7+i*.42+.1*r();g.globalAlpha=.3+.2*r();g.lineWidth=1+r();g.beginPath();g.moveTo(X+Math.cos(u)*A*.86,Y+Math.sin(u)*B*.9);g.lineTo(X+Math.cos(u+.26)*A*.86,Y+Math.sin(u+.26)*B*.9);g.stroke()}g.globalAlpha=1;
  mossPatch(g,X-A*.1,Y+B*.82,A*.8,B*.3,2.6,r);mossPatch(g,X+A*.45,Y-B*.78,A*.4,B*.24,2.4,r);mossPatch(g,X-A*.72,Y+B*.1,A*.2,B*.4,2.2,r,MOSS,.85);
}
/** The thickness of an arch. path: its front edge in photo pixels. deep: how far it runs back, in metres. */
export function soffit(x:Ctx,b:Any,seed:number){
  const r=rng(seed),P=(b.path as P2[]).map(p=>spot(x,p[0],p[1],b.depth)),L=[0];for(let i=1;i<P.length;i++)L.push(L[i-1]+P[i].distanceTo(P[i-1]));const len=L[L.length-1],k=Math.min(360,4000/len),c=mk(len*k,Math.max(48,b.deep*k*1.4)),g=c.getContext('2d')!,W=c.width,H=c.height,col=b.color??'#5b5268';
  g.save();g.scale(k,H/b.deep);masonry(g,'stone',col,len,b.deep,r,k,{band:.3,unit:b.deep*.98,mortar:.35,cracks:.4});g.restore();
  const s=g.createLinearGradient(0,0,0,H);s.addColorStop(0,'rgba(12,10,28,.72)');s.addColorStop(.12,'rgba(12,10,28,.34)');s.addColorStop(.7,'rgba(12,10,28,.1)');s.addColorStop(.93,'rgba(255,214,150,.12)');s.addColorStop(1,b.rim??'rgba(255,214,150,.42)');g.fillStyle=s;g.fillRect(0,0,W,H);
  const pos:number[]=[],uv:number[]=[],ix:number[]=[],cl:number[]=[];P.forEach((p,i)=>{const a=P[Math.max(0,i-1)],e=P[Math.min(P.length-1,i+1)],d=e.clone().sub(a).normalize(),n=(d.y*(b.light??1)*.5+.5),t=.62+.5*n;for(const z of [0,1]){pos.push(p.x,p.y,p.z-b.deep*z);uv.push(L[i]/len,1-z);cl.push(t,t,t)}if(i)ix.push(i*2-2,i*2-1,i*2,i*2,i*2-1,i*2+1)});
  const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));G.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));G.setAttribute('color',new THREE.Float32BufferAttribute(cl,3));G.setIndex(ix);G.computeVertexNormals();
  const m=new THREE.Mesh(G,new THREE.MeshBasicMaterial({map:texture(c),vertexColors:true,side:THREE.DoubleSide,fog:false}));m.castShadow=true;x.scene.add(m);
}
/** Living trunks. list: {p: points from the root up, w: [width at the root, width at the top]}. air: how far the haze has taken them. */
export function bark(x:Ctx,b:Any,seed:number){
  const L=b.list as Any[],all=L.flatMap(t=>t.p as P2[]),M=Math.max(...L.map(t=>t.w[0])),x0=Math.min(...all.map(p=>p[0]))-M*2,x1=Math.max(...all.map(p=>p[0]))+M*2,y0=Math.min(...all.map(p=>p[1]))-M,y1=Math.max(...all.map(p=>p[1]))+M,q=Math.min(x.screen/x.pc.h,4000/(x1-x0),4000/(y1-y0)),c=mk((x1-x0)*q,(y1-y0)*q),g=c.getContext('2d')!,r=rng(seed),vn=noiseOf(seed+3);g.scale(q,q);g.translate(-x0,-y0);g.lineCap='round';
  const hz=b.haze??'#b9cfb4',A=b.air??0,T=((b.tones??['#17161f','#2e2a30','#4a4140','#75665a','#b09a78']) as string[]).map(t=>mixc(t,hz,A)),tone=(v:number)=>{const k=clamp(v,0,.999)*4,i=Math.floor(k);return mixc(T[i],T[i+1],k-i)};
  for(const t of L){const p=t.p as P2[],C=new THREE.CatmullRomCurve3(p.map(v=>new V(v[0],v[1],0))),len=C.getLength(),n=Math.max(16,Math.round(len/5)),S=C.getSpacedPoints(n),sd=r()*90,wd=(u:number,s:number)=>{const w=(t.w[0]+(t.w[1]-t.w[0])*Math.pow(u,.8))/2;return w*(1+(t.root===0?0:.7*Math.exp(-u*len/(t.w[0]*.8)))+(vn(u*len/16+sd,s*5+9)-.5)*.34+(vn(u*len/5+sd,s*3)-.5)*.14)},nr=S.map((v,i)=>{const a=S[Math.max(0,i-1)],e=S[Math.min(n,i+1)],l=Math.hypot(e.x-a.x,e.y-a.y)||1;return [-(e.y-a.y)/l,(e.x-a.x)/l]}),P=(i:number,s:number):P2=>{const w=wd(i/n,s<0?-1:1);return [S[i].x+nr[i][0]*w*s,S[i].y+nr[i][1]*w*s]};
    g.beginPath();for(let i=0;i<=n;i++)g[i?'lineTo':'moveTo'](...P(i,-1));for(let i=n;i>=0;i--)g.lineTo(...P(i,1));g.closePath();g.fillStyle=tone(.3);g.fill();g.save();g.clip();
    const lx=x.sun.x<0?-1:1,sideOf=(i:number,s:number)=>s*Math.sign(nr[i][0]||1)*lx;   // 1 on the sunny side
    const N=Math.round(len*t.w[0]/22);for(let j=0;j<N;j++){const s=(r()*2-1)*.98,i=(r()*(n-3))|0,m=Math.min(n,i+2+((r()*6)|0)),e=sideOf(i,s),sun=clamp((vn(S[i].x/30+5,S[i].y/38)-.45)*3)*(b.dapple??.6),v=.3+.24*e+sun*Math.max(0,e+.35)*.5+(r()-.55)*.34;g.strokeStyle=tone(v);g.globalAlpha=.5+.4*r();g.lineWidth=Math.max(.6,t.w[0]*(.02+.05*r()));g.beginPath();let d=0;for(let z=i;z<=m;z++){d+=(r()-.5)*.1;g[z>i?'lineTo':'moveTo'](...P(z,clamp(s+d,-1,1)))}g.stroke()}
    g.globalAlpha=1;for(let j=0;j<len/170;j++){const i=(r()*n)|0,s=(r()-.5)*1.1,[X,Y]=P(i,s),z=t.w[0]*(.06+.08*r());g.fillStyle=tone(.02);g.beginPath();g.ellipse(X,Y,z,z*1.6,(r()-.5)*.6,0,7);g.fill();g.strokeStyle=tone(.55);g.lineWidth=1;g.beginPath();g.arc(X,Y,z*1.5,2.4,4.6);g.stroke()}
    if(b.moss)for(let j=0;j<len/60*b.moss;j++){const u=r()*r()*.5,i=(u*n)|0,[X,Y]=P(i,(r()-.5)*1.4);mossPatch(g,X,Y,t.w[0]*.3,t.w[0]*(.3+.5*r()),2.6,r,MOSS.map(m=>mixc(m,hz,A)),.9)}
    g.restore()}
  if(b.wind){const m=new THREE.MeshBasicMaterial({map:texture(c),alphaTest:.35,side:THREE.DoubleSide});m.alphaToCoverage=true;airMesh(x,m,x0,y0,x1,y1,b.depth,'wood',b.wind,1,b.wind.k??1,0);return}
  board(x,c,x0,y0,x1,y1,b.depth,{order:b.order});
}
/** Leaves high outside the frame that break the sun into patches. cover: 0 to 1. leaf: size of a clump in metres. */
export function canopy(x:Ctx,b:Any,seed:number){
  const a=x.s.shadowArea,S=(a.size??16)*2.1,n=1024,c=mk(n,n),g=c.getContext('2d')!,D=g.createImageData(n,n),vn=noiseOf(seed),f=S/n/(b.leaf??.9);for(let j=0;j<n;j++)for(let i=0;i<n;i++){const v=vn(i*f*.45,j*f*.45)*.5+vn(i*f+9,j*f)*.34+vn(i*f*3.1,j*f*3.1+4)*.2,o=(j*n+i)*4;D.data[o]=D.data[o+1]=D.data[o+2]=255;D.data[o+3]=v>1.04-(b.cover??.5)?255:0}g.putImageData(D,0,0);
  const t=texture(c);t.generateMipmaps=false;t.minFilter=THREE.LinearFilter;const m=new THREE.Mesh(new THREE.PlaneGeometry(S,S),new THREE.MeshBasicMaterial({map:t,alphaTest:.5,colorWrite:false,depthWrite:false,side:THREE.DoubleSide}));m.position.set(a.x,0,a.z).addScaledVector(x.sun,b.up??24);m.lookAt(a.x,0,a.z);m.castShadow=true;m.layers.set(SOFT);x.scene.add(m);
}
/** Dust, scuffs or damp lying on the ground. quad: four photo points on the ground. grain: stroke direction, 0 along the first edge, 1 along the second. */
export function grime(x:Ctx,b:Any,seed:number){
  const r=rng(seed),n=1024,c=mk(n,n),g=c.getContext('2d')!,vn=noiseOf(seed),im=g.createImageData(n,n),col=[1,3,5].map(i=>parseInt((b.color??'#d8c8ac').slice(i,i+2),16)),sx=b.stretch??3;
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){const u=i/n,v=j/n,p=b.grain?u*sx*4:u*4,q=b.grain?v*4:v*sx*4,e=Math.min(1,Math.min(u,1-u,v,1-v)*7),a=clamp((vn(p*1.3,q*1.3)*.5+vn(p*4+7,q*4)*.3+vn(p*15,q*15)*.2-.5+(b.fill??0))*4)*(.45+.55*vn(u*220,v*220)),o=(j*n+i)*4;im.data[o]=col[0];im.data[o+1]=col[1];im.data[o+2]=col[2];im.data[o+3]=255*a*e}g.putImageData(im,0,0);
  g.strokeStyle=b.color??'#d8c8ac';for(let i=0;i<(b.marks??26);i++){g.globalAlpha=.2+.4*r();g.lineWidth=1+3*r();const X=n*(.1+.7*r()),Y=n*(.1+.8*r()),l=n*(.04+.16*r());g.beginPath();g.moveTo(X,Y);b.grain?g.quadraticCurveTo(X+(r()-.5)*30,Y+l*.5,X+(r()-.5)*20,Math.min(n*.95,Y+l)):g.quadraticCurveTo(X+l*.5,Y+(r()-.5)*30,X+l,Y+(r()-.5)*20);g.stroke()}
  const P=(b.quad as P2[]).map(p=>x.pc.ground(p[0],p[1],b.level??.03)),G=new THREE.PlaneGeometry(1,1,10,10),p=G.attributes.position,uv=G.attributes.uv;for(let i=0;i<p.count;i++){const v=P[0].clone().lerp(P[1],uv.getX(i)).lerp(P[3].clone().lerp(P[2],uv.getX(i)),1-uv.getY(i));p.setXYZ(i,v.x,v.y,v.z)}
  const m=new THREE.Mesh(G,new THREE.MeshBasicMaterial({map:texture(c),color:new THREE.Color(b.light??'#ffffff'),transparent:true,opacity:b.a??.3,depthWrite:false,side:THREE.DoubleSide,...(b.multiply?{blending:THREE.MultiplyBlending,premultipliedAlpha:true}:{})}));m.renderOrder=2;m.layers.set(SOFT);x.scene.add(m);
}
/** Small splash rings where rain meets the road. box: photo rectangle on the ground. */
export function splash(x:Ctx,b:Any,seed:number){
  const r=rng(seed),n=b.n??220,c=mk(64,64),g=c.getContext('2d')!;g.strokeStyle='#fff';g.lineWidth=5;g.globalAlpha=.85;g.beginPath();g.arc(32,32,24,0,7);g.stroke();g.globalAlpha=.3;g.lineWidth=3;g.beginPath();g.arc(32,32,12,0,7);g.stroke();
  const G=new THREE.PlaneGeometry(2,2);G.rotateX(-Math.PI/2);const im=new THREE.InstancedMesh(G,new THREE.MeshBasicMaterial({map:texture(c),transparent:true,depthWrite:false,fog:false,blending:THREE.AdditiveBlending,color:b.color??'#9fb2e0'}),n),[X0,Y0,X1,Y1]=b.box,F=Array.from({length:n},()=>({p:r(),v:1.4+1.2*r(),s:(b.size??.07)*(.5+r()),k:r()*999})),M=new THREE.Matrix4(),C=new THREE.Color(),h=(a:number)=>{const s=Math.sin(a*127.1)*43758.5453;return s-Math.floor(s)};
  im.frustumCulled=false;im.layers.set(SOFT);im.renderOrder=3;for(let i=0;i<n;i++)im.setColorAt(i,C.set('#000'));x.scene.add(im);x.ticks.push(t=>{F.forEach((f,i)=>{const T=t*f.v+f.p,j=Math.floor(T),u=T-j,q=x.pc.ground(X0+(X1-X0)*h(j*3.7+f.k),Y0+(Y1-Y0)*h(j*5.3+f.k+9)**1.3,.02),s=f.s*(.25+u);M.makeScale(s,1,s);M.setPosition(q);im.setMatrixAt(i,M);im.setColorAt(i,C.setScalar((b.a??.5)*(1-u)**1.5))});im.instanceMatrix.needsUpdate=true;im.instanceColor!.needsUpdate=true})}
/** Shop glass in a timber frame, painted at the size it is seen: deep reveal, shelf and lamp in a warm dark room, sky slanting over the pane. */
export function shopGlass(g:C2,w:number,h:number,asp:number,r:()=>number){
  g.save();g.scale(w/asp,h);const W=asp,F=Math.min(.05,asp*.1),box=(x:number,y:number,a:number,b:number,c:string)=>{g.fillStyle=c;g.fillRect(x,y,a,b)};box(0,0,W,1,'#4a3026');box(0,0,W,.012,'#7a5440');box(0,0,F*.25,1,'#6a4636');
  const x0=F,y0=F,x1=W-F,y1=1-F*1.5,iw=x1-x0,ih=y1-y0;g.save();g.beginPath();g.rect(x0,y0,iw,ih);g.clip();
  const q=g.createLinearGradient(0,y0,0,y1);q.addColorStop(0,'#24161a');q.addColorStop(.45,'#4e3024');q.addColorStop(1,'#2c1c1e');g.fillStyle=q;g.fillRect(x0,y0,iw,ih);
  const lx=x0+iw*.6,ly=y0+ih*.24,l=g.createRadialGradient(lx,ly,0,lx,ly,ih*.46);l.addColorStop(0,'rgba(255,206,124,.95)');l.addColorStop(.12,'rgba(244,160,78,.6)');l.addColorStop(.5,'rgba(190,96,46,.26)');l.addColorStop(1,'rgba(150,70,30,0)');g.fillStyle=l;g.fillRect(x0,y0,iw,ih);
  g.fillStyle='#1a1014';g.fillRect(lx-.004,y0,.008,ih*.18);g.beginPath();g.moveTo(lx-.045,ly);g.lineTo(lx-.018,ly-.05);g.lineTo(lx+.018,ly-.05);g.lineTo(lx+.045,ly);g.fill();
  for(const v of [.5,.68,.86]){const Y=y0+ih*v;for(let x=x0+.01;x<x1-.02;){const a=.022+.03*r(),b=.04+.07*r();g.globalAlpha=.8;g.fillStyle=['#24161c','#5e3a2a','#33302e','#6e4a30','#40262a'][(r()*5)|0];g.fillRect(x,Y-b,a,b);g.globalAlpha=.35;g.fillStyle='#e0a060';g.fillRect(x,Y-b,a*.24,b);x+=a+.004+.03*r()*r()}g.globalAlpha=1;box(x0,Y,iw,.014,'#7a5034');box(x0,Y+.014,iw,.03,'rgba(16,10,18,.5)')}
  // sky on the glass, two slanted bands, brighter toward the top
  for(const [a,b,o] of [[-.34,.2,.42],[.02,.07,.3]] as number[][]){const k=g.createLinearGradient(0,y0,0,y1);k.addColorStop(0,`rgba(160,198,232,${o})`);k.addColorStop(1,`rgba(130,160,214,${o*.35})`);g.fillStyle=k;g.beginPath();g.moveTo(x0+a+ih*.62,y0);g.lineTo(x0+a+b+ih*.62,y0);g.lineTo(x0+a+b,y1);g.lineTo(x0+a,y1);g.fill()}
  // the reveal: shade under the head and beside the post, a lit inner sill
  const s=g.createLinearGradient(0,y0,0,y0+.13);s.addColorStop(0,'rgba(12,8,22,.8)');s.addColorStop(1,'rgba(12,8,22,0)');g.fillStyle=s;g.fillRect(x0,y0,iw,.13);const e=g.createLinearGradient(x0,0,x0+.07,0);e.addColorStop(0,'rgba(12,8,22,.7)');e.addColorStop(1,'rgba(12,8,22,0)');g.fillStyle=e;g.fillRect(x0,y0,.07,ih);box(x0,y1-.035,iw,.035,'#6e4a38');box(x0,y1-.035,iw,.006,'#b08058');
  g.restore();box(x0+iw/2-.011,y0,.022,ih,'#3e2822');box(x0+iw/2-.011,y0,.006,ih,'#74503e');box(x0,y0+ih*.36,iw,.018,'#3e2822');g.restore()}
/** A small Japanese kei car at night, seen from its front corner, headlamps on, with the wet road under it. at: photo point of the
 *  near front corner on the ground. scale: photo pixels per metre there. */
export function keicar(x:Ctx,b:Any,seed:number){
  const [ax,ay]=b.at,k=b.scale/46,q=x.screen/x.pc.h*2,X0=-90,Y0=-104,w=176,h=116,d=b.depth,c=mk(w*k*q,h*k*q),g=c.getContext('2d')!,r=rng(seed);g.scale(k*q,k*q);g.translate(-X0,-Y0);g.lineJoin=g.lineCap='round';
  const col=b.color??'#8fa0cc',lin=(a:number,e:number,f:number,z:number,...s:string[])=>{const v=g.createLinearGradient(a,e,f,z);s.forEach((t,i)=>v.addColorStop(i/(s.length-1),t));return v},poly=(p:P2[],f:any)=>{g.fillStyle=f;g.beginPath();p.forEach((v,i)=>g[i?'lineTo':'moveTo'](...v));g.closePath();g.fill()},pen=(p:P2[],f:string,l:number)=>{g.strokeStyle=f;g.lineWidth=l;g.beginPath();p.forEach((v,i)=>g[i?'lineTo':'moveTo'](...v));g.stroke()},oval=(a:number,e:number,u:number,v:number,f:any)=>{g.fillStyle=f;g.beginPath();g.ellipse(a,e,u,v,0,0,7);g.fill()};
  // far tyre and near shadow side of the floor
  poly([[2,-10],[62,-13],[62,-6],[4,-3]],'#080a16');for(const [u,z] of [[50,60],[4,13]]){g.fillStyle='#0c0e1a';g.beginPath();g.roundRect(u,-16,z-u,13,2.5);g.fill()}
  // body shell: rounded roof, sloping screen, short nose
  const shell=()=>{g.beginPath();g.moveTo(-66,-15);g.lineTo(-68,-48);g.bezierCurveTo(-67,-66,-64,-78,-58,-81);g.bezierCurveTo(-48,-84.5,24,-85,36,-82);g.bezierCurveTo(42,-79,47,-66,53,-52);g.bezierCurveTo(61,-50,64,-46,64.5,-38);g.lineTo(65,-18);g.quadraticCurveTo(64.5,-10,59,-9);g.lineTo(6,-6.5);g.quadraticCurveTo(-1,-7,-3,-9);g.lineTo(-62,-12);g.closePath()};
  shell();g.fillStyle=lin(0,-84,0,-6,mixc(col,'#dfe8ff',.35),col,shadeOf(col,.62),shadeOf(col,.4));g.fill();g.save();shell();g.clip();
  poly([[-72,-49],[-6,-50],[-1,-40],[-1,0],[-72,0]],lin(0,-50,0,-8,shadeOf(col,.72),shadeOf(col,.5),shadeOf(col,.32)));                               // side, in shade
  poly([[-6,-50],[54,-52],[66,-42],[-1,-40]],lin(0,-52,0,-40,mixc(col,'#cfe0ff',.6),col));                                                              // bonnet catches the sky
  poly([[40,-60],[70,-60],[70,0],[50,0]],lin(40,0,66,0,'rgba(255,176,96,0)','rgba(255,176,96,.5)'));                                                   // warm light of the shop on the far edge
  poly([[-72,-90],[60,-90],[60,-79.5],[-72,-79]],shadeOf(col,.42));pen([[-60,-79.6],[-20,-80.4],[36,-79.8]],mixc(col,'#e8f0ff',.6),1.1);                 // dark roof with a bright gutter
  // glass
  poly([[-13,-78],[34,-78.4],[50,-52.5],[-4,-51]],'#0b0f20');poly([[-11,-76.4],[33,-76.8],[47,-54],[-3.4,-52.8]],lin(-4,-77,14,-52,'#5c84c8','#2c4684','#141c3c'));
  g.save();g.beginPath();g.moveTo(-11,-76.4);g.lineTo(33,-76.8);g.lineTo(47,-54);g.lineTo(-3.4,-52.8);g.clip();for(const u of [3,29])oval(u,-55,6.5,8,'rgba(8,10,24,.7)');oval(3.4,-64,3.4,3.2,'rgba(8,10,24,.7)');oval(28,-64,3.4,3.2,'rgba(8,10,24,.7)');poly([[2,-78],[13,-78],[3,-52],[-8,-52]],'rgba(176,214,255,.42)');poly([[16,-78],[19,-78],[9,-52],[6,-52]],'rgba(176,214,255,.32)');poly([[30,-78],[36,-78],[50,-60],[46,-52]],'rgba(255,150,74,.34)');poly([[-12,-78],[-6,-78],[-4,-66],[-9,-66]],'rgba(120,255,150,.34)');oval(14,-75.6,4,1.5,'#0b0f20');g.restore();
  pen([[0,-53],[16,-56]],'#05070f',1);pen([[22,-53.4],[40,-57]],'#05070f',1);
  poly([[-17,-77.4],[-15,-77.6],[-6.6,-51.6],[-8.6,-51.4]],mixc(col,'#dfe8ff',.25));
  poly([[-39,-77],[-19,-77.4],[-10.5,-51.5],[-39,-50.6]],'#0b0f20');poly([[-37.4,-75.4],[-20.4,-75.8],[-12.8,-53],[-37.4,-52.2]],lin(-38,-76,-24,-52,'#3c5c9c','#1c2a58','#10162e'));poly([[-61,-75.6],[-42,-76.6],[-42,-50.4],[-65,-49.6]],'#0b0f20');poly([[-59.4,-74],[-43.6,-75],[-43.6,-52],[-63,-51.2]],lin(-62,-75,-48,-52,'#34508c','#182450','#10162e'));
  poly([[-33,-76],[-28,-76],[-33,-52],[-37.4,-52]],'rgba(170,206,255,.3)');poly([[-56,-75],[-52,-75],[-57,-52],[-61,-52]],'rgba(170,206,255,.26)');
  // doors, handles, belt line
  const ln=shadeOf(col,.22);pen([[-40.5,-77],[-40.5,-14]],ln,.8);pen([[-13,-50],[-11,-34],[-13,-26]],ln,.8);pen([[-66,-45.6],[-6,-46.6]],mixc(col,'#dfe8ff',.4),.9);pen([[-66,-28],[-14,-28.6]],shadeOf(col,.3),1.2);for(const u of [-37,-51])pen([[u,-41.5],[u+6,-41.7]],mixc(col,'#ffffff',.5),1.5);
  // wheel wells with real depth, then tyres
  for(const [u,v,a,e] of [[-13,-12,10.4,14.6],[-55,-15,7.6,12]]){oval(u,v,a,e,'#070912');pen(Array.from({length:12},(_,i)=>[u+Math.cos(Math.PI*(1+i/11))*a,v+Math.sin(Math.PI*(1+i/11))*e] as P2),mixc(col,'#cfe0ff',.35),.9)}
  // front: grille, lamps, intake, plate
  poly([[14,-38.6],[49,-39],[48,-32],[15,-31.4]],'#0c1022');for(const v of [-37,-34.6])pen([[16,v],[47.6,v-.3]],'#8fa2cc',.7);oval(31.5,-35.6,2.6,2,'#dfe8ff');poly([[5,-22],[60,-23],[58,-13],[8,-11.4]],'#0a0d1c');pen([[7,-17],[58,-18]],'#2a3458',.8);pen([[1,-26],[64,-27]],ln,.8);
  for(const [u,s] of [[1.5,1],[62.5,-1]] as P2[]){const L:P2[]=[[u,-41],[u+11*s,-39],[u+11.6*s,-31.5],[u+2*s,-29.6]];poly(L,'#10162c');poly(L.map(([a,e])=>[a+(u+6*s-a)*.16,e+(-35.4-e)*.16] as P2),lin(0,-40,0,-30,'#dbe8ff','#8fb0e8'));oval(u+6*s,-35.2,3.3,3.5,'#ffffff');pen([L[0],L[1]],'#ffffff',.8);oval(u+7*s,-18.4,2.1,1.9,'#ffdca0')}
  g.restore();
  for(const [u,v,a,e] of [[-13,-11,8.2,11.6],[-55,-14,5.8,9.6]]){oval(u,v,a,e,'#10121f');oval(u-.6,v,a*.66,e*.66,'#8792b4');oval(u-.6,v+.5,a*.54,e*.54,'#2b3354');for(let i=0;i<5;i++)pen([[u-.6,v],[u-.6+Math.cos(i*1.257+.3)*a*.58,v+Math.sin(i*1.257+.3)*e*.58]],'#97a3c6',1.1);oval(u-.6,v,a*.16,e*.16,'#c5cfe8')}
  shell();g.strokeStyle='#0a0e22';g.lineWidth=1.1;g.stroke();
  // mirrors on short arms
  for(const [u,v,s] of [[-14,-50,-1],[55.5,-54,1]]){pen([[u+4*-s,v+2],[u,v]],'#0a0e22',1.6);g.fillStyle='#0a0e22';g.beginPath();g.roundRect(u-4,v-5,8,8.4,2.6);g.fill();g.fillStyle=mixc(col,'#dfe8ff',.3);g.beginPath();g.roundRect(u-3,v-4.2,6,6.4,2);g.fill()}
  g.fillStyle='#14182c';g.fillRect(22,-24.6,19,10);g.fillStyle='#f0d43c';g.fillRect(23,-23.8,17,8.4);g.fillStyle='#1c2038';g.font='700 6.4px "Yu Gothic",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(b.plate??'23-07',31.5,-19.4);
  board(x,c,ax+X0*k,ay+Y0*k,ax+(X0+w)*k,ay+(Y0+h)*k,d).material.color.set(b.light??'#c4cbe6');   // its own paint already holds the night light
  // soft light: small halo and a thin sideways flare on each lamp
  const add=(e:HTMLCanvasElement,x0:number,y0:number,x1:number,y1:number,dd:number,o:number)=>{const m=board(x,e,x0,y0,x1,y1,dd,{soft:1,order:4});(m.material as THREE.MeshBasicMaterial).blending=THREE.AdditiveBlending;(m.material as THREE.MeshBasicMaterial).opacity=o;(m.material as THREE.MeshBasicMaterial).color.set('#ffffff');return m};
  const f=mk(512,128),z=f.getContext('2d')!;z.save();z.translate(256,64);let v=z.createRadialGradient(0,0,0,0,0,62);v.addColorStop(0,'rgba(255,250,232,.9)');v.addColorStop(.22,'rgba(190,212,255,.32)');v.addColorStop(1,'rgba(120,150,255,0)');z.fillStyle=v;z.fillRect(-64,-64,128,128);z.scale(1,.035);v=z.createRadialGradient(0,0,0,0,0,250);v.addColorStop(0,'rgba(220,234,255,.95)');v.addColorStop(1,'rgba(130,160,255,0)');z.fillStyle=v;z.fillRect(-256,-256,512,512);z.restore();for(const u of [7.5,56.5])add(f,ax+(u-40)*k,ay-45.2*k,ax+(u+40)*k,ay-25.2*k,d-.3,.8);
  // on the road: a dark wet shape of the car, and its lamps smeared toward us. Laid on the ground so it holds still when the camera moves.
  const lay=(e:HTMLCanvasElement,x0:number,y0:number,x1:number,y1:number,o:number,plus:boolean)=>{const G=new THREE.PlaneGeometry(1,1,12,20),p=G.attributes.position,uv=G.attributes.uv;for(let i=0;i<p.count;i++){const t=x.pc.ground(x0+(x1-x0)*uv.getX(i),y0+(y1-y0)*(1-uv.getY(i)),.03);p.setXYZ(i,t.x,t.y,t.z)}const m=new THREE.Mesh(G,new THREE.MeshBasicMaterial({map:texture(e),transparent:true,opacity:o,depthWrite:false,fog:false,side:THREE.DoubleSide,...(plus?{blending:THREE.AdditiveBlending}:{})}));m.renderOrder=2;m.layers.set(SOFT);x.scene.add(m)};
  const S=mk(512,256),t=S.getContext('2d')!;t.filter='blur(9px)';t.fillStyle='rgba(5,7,18,.9)';t.beginPath();t.moveTo(50,14);t.lineTo(440,14);t.lineTo(452,60);t.quadraticCurveTo(420,150,300,170);t.quadraticCurveTo(140,150,60,60);t.fill();lay(S,ax-84*k,ay-16*k,ax+84*k,ay+44*k,.85,false);
  const M=mk(512,256),n=M.getContext('2d')!,vn=noiseOf(seed+4),im=n.createImageData(512,256);for(let j=0;j<256;j++)for(let i=0;i<512;i++){let a=0;for(const u of [7.5,56.5]){const e=(i/512*168-84-u)/(3.6+j/256*4.5);a+=Math.exp(-e*e)}const v=j/255,o=(j*512+i)*4,br=clamp((vn(i/16,j/6)*.6+vn(i/6,j/3.2)*.4-.16)*1.7);a*=Math.min(1,v*8)*(1-v)**1.4*br;im.data[o]=222;im.data[o+1]=230;im.data[o+2]=255;im.data[o+3]=255*Math.min(1,a)}n.putImageData(im,0,0);lay(M,ax-84*k,ay-4*k,ax+84*k,ay+62*k,.75,true);void r;
}
export const MASONRY:Record<string,(x:Ctx,b:Any,seed:number)=>void>={blocks,soffit,bark,canopy,grime,splash,keicar};
