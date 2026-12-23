// Daylight painters for plants. Big sculpted masses with carved dark pockets, tufted meadows, soft far mountains.
// Dusk and night keep the painters in plants.ts, where moonlight already hides detail.
import * as THREE from 'three';
import {airMesh} from './air';
import {fineLeaves} from './foliage';
import {leafMark,LeafShape} from './grow';
import {land,onLand,world} from './metric';
import {aerial,natural,ss} from './nature';
import {spot} from './builds';
import {CONTACT,LIGHT,mixc,mk,P2,paint,rng,SOFT,texture} from './util';
import type {Ctx} from './world';
type Any=Record<string,any>;const V=THREE.Vector3;
const inPoly=(p:P2[],a:number,b:number)=>{let k=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const A=p[i],B=p[j];if((A[1]>b)!==(B[1]>b)&&a<(B[0]-A[0])*(b-A[1])/(B[1]-A[1])+A[0])k=!k}return k};
const TONES:Record<string,string[]>={leaf:['#14242a','#263f34','#4c6638','#86984a','#cfcf7e'],vine:['#12222a','#223c30','#425f38','#7a8f48','#bfc676'],bamboo:['#16272a','#2f4a35','#61783c','#9caa52','#dad88e'],far:['#25484a','#35605a','#4e7d5c','#7a9f66','#aac07a']};
const noise=(seed:number)=>{const H=(s:number,t:number)=>{const v=Math.sin(s*127.1+t*311.7+seed)*43758.5453;return v-Math.floor(v)};return (a:number,e:number)=>{const i=Math.floor(a),j=Math.floor(e),f=a-i,h=e-j,u=f*f*(3-2*f),v=h*h*(3-2*h);return (H(i,j)*(1-u)+H(i+1,j)*u)*(1-v)+(H(i,j+1)*(1-u)+H(i+1,j+1)*u)*v}};
/** Dark, leafy shadow on whatever lies under a plant. It is painted into the ground itself, so it can never float. */
export function pressShadow(X:number,Z:number,rx:number,rz:number,k:number,r:()=>number,x:Ctx){
  const g=CONTACT.g;if(!g)return;const [x0,z0,w,h]=CONTACT.rect,sx=g.canvas.width/w,sz=g.canvas.height/h,L=Math.hypot(x.sun.x,x.sun.z)||1,dx=-x.sun.x/L,dz=-x.sun.z/L;
  const spotAt=(a:number,b:number,p:number,q:number,o:number)=>{g.save();g.translate((a-x0)*sx,(b-z0)*sz);g.scale(p*sx,q*sz);const f=g.createRadialGradient(0,0,.1,0,0,1);f.addColorStop(0,`rgba(0,0,0,${o})`);f.addColorStop(.6,`rgba(0,0,0,${o*.7})`);f.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=f;g.beginPath();g.arc(0,0,1,0,7);g.fill();g.restore()};
  spotAt(X+dx*rx*.12,Z+dz*rx*.12,rx*1.02,rz*1.05,k*.9);
  for(let i=0;i<9;i++){const a=r()*6.283,q=.5+.5*r();spotAt(X+Math.cos(a)*rx*q+dx*rx*.18,Z+Math.sin(a)*rz*q+dz*rx*.18,rx*(.16+.2*r()),rz*(.2+.24*r()),k*.55)}
}
/** mass: [x, y, half width, half height] in photo pixels, back to front. */
export function bank(x:Ctx,b:Any,seed:number){
  const r=rng(seed+(b.seed??0)),vn=noise(seed),z=b.size??6,d=b.depth,L=Math.hypot(x.sun.x,x.sun.y),lx=x.sun.x/L,ly=-x.sun.y/L,shape=(b.leaf==='round'?'broad':b.leaf??'broad') as LeafShape;
  const base=b.mass as number[][],foot=Math.max(...base.map(m=>m[1]+m[3])),low=base.reduce((a,m)=>m[1]+m[3]>a[1]+a[3]?m:a),q0=b.hang||d>22?null:onLand(x,low[0],low[1]+low[3]),grounded=!!q0&&Math.abs(q0[2]-d)<d*.25;
  // uneven outline: small side lobes, and on the ground low runners that creep over the edge of the stone
  const M=[...base];for(const [cx,cy,A,B] of base){for(let i=0;i<3;i++){const a=-.4-r()*2.4,q=.72+.22*r();M.push([cx+Math.cos(a)*A*q,cy+Math.sin(a)*B*q,A*(.2+.16*r()),B*(.26+.2*r())])}if(grounded)for(let i=0;i<4;i++){const s=r()<.5?-1:1,w=A*(.14+.2*r());M.push([cx+s*A*(.55+.6*r()),cy+B*(.72+.2*r()),w,Math.min(B*.3,w*.55)])}}
  const pad=z*4,x0=Math.min(...M.map(m=>m[0]-m[2]))-pad,x1=Math.max(...M.map(m=>m[0]+m[2]))+pad,y0=Math.min(...M.map(m=>m[1]-m[3]))-pad,y1=Math.max(...M.map(m=>m[1]+m[3]))+pad,q=Math.min(x.screen/x.pc.h,4096/(x1-x0),4096/(y1-y0)),c=mk((x1-x0)*q,(y1-y0)*q),g=c.getContext('2d')!;
  const T=((typeof b.tones==='string'?TONES[b.tones]:b.tones??TONES.leaf) as string[]).map(t=>aerial(t,d));g.scale(q,q);g.translate(-x0,-y0);
  if(b.stems)for(const [a,e,o,h,w] of b.stems){g.strokeStyle=b.bark??'#6f6656';g.lineWidth=w;g.lineCap='round';g.beginPath();g.moveTo(a,e);g.quadraticCurveTo((a+o)/2+(r()-.5)*4,(e+h)/2,o,h);g.stroke();g.strokeStyle='rgba(225,220,200,.4)';g.lineWidth=w*.3;g.stroke()}
  if(b.fine)fineLeaves(g,M,[T,...((b.also??[]) as string[][]).map(t=>t.map(c=>aerial(c,d)))],{z:z*(b.fine===1?.62:b.fine),lx,ly,shape:b.leaf??'broad',open:!!b.open,clump:b.clump??.42,pocket:b.pocket??.46,density:b.density??1,hang:!!b.hang,twig:b.twig&&aerial(b.twig,d),floor:grounded?foot:undefined,gap:b.gap},r,vn);
  else{
  type Leaf={X:number;Y:number;s:number;a:number;v:number;o:number;t:number};const leaves:Leaf[]=[],bx=(x0+x1)/2,by=(y0+y1)/2,bw=(x1-x0)/2,bh=(y1-y0)/2;let order=0;
  for(const [cx,cy,A,B] of M){const R=Math.min(A,B)*(b.clump??.42)*1.22,n=Math.max(2,Math.round(A*B/(R*R)*1.2*(b.density??1))),K:{x:number;y:number;R:number;v:number}[]=[];
    if(!b.open)for(let i=0,N=Math.round(A*B/(z*z)*1.1);i<N;i++){const t=Math.sqrt(r())*.98,a=r()*6.283;leaves.push({X:cx+Math.cos(a)*A*t,Y:cy+Math.sin(a)*B*t,s:z*(.8+.6*r()),a:r()*6.283,v:-1+r()*.5,o:-1,t:0})}
    for(let i=0;i<n;i++){const t=Math.sqrt((i+.5)/n)*.9,a=i*2.39996+r()*.8,u=Math.cos(a)*t,v=Math.sin(a)*t,X=cx+u*A,Y=cy+v*B;K.push({x:X,y:Y,R:R*(.6+.75*r()),v:.34*(u*lx+v*ly)+.24*((X-bx)/bw*lx+(Y-by)/bh*ly)-.5*ss(.5,.68,vn(X/(R*2.1),Y/(R*1.9)))+(r()-.5)*.12})}
    K.sort((a,e)=>a.v-e.v);
    for(const k of K){order++;const N=Math.min(700,Math.round((k.R/z)**2*2.5*(b.density??1))+5);for(let i=0;i<N;i++){const late=i/N,t=Math.pow(r(),.55),a=r()*6.283,dx=Math.cos(a)*t,dy=Math.sin(a)*t*.82,v=k.v+.62*(dx*lx+dy*ly)*(.45+.55*late)+(late-.5)*.16+(r()-.5)*.12,hang=shape==='willow'?(b.hang?1.5:.95*Math.sign(dx||1)*-1+1.57)+(r()-.5)*.8:Math.atan2(dy+.5,dx)+(r()-.5)*1.4;
      let Y=k.y+dy*k.R;if(grounded&&Y>foot-z*.3)Y=foot-z*.3-r()*z*.5;leaves.push({X:k.x+dx*k.R,Y,s:z*(.55+.85*r()),a:hang,v,o:order,t:late})}}}
  // tones by rank: the darkest part of the leaves stays in pockets, and only the last few percent catch the sun
  [...leaves].sort((a,e)=>a.v-e.v).forEach((l,i)=>{const k=i/leaves.length,p=b.pocket??.46;l.v=k<p?.02+.2*k/p:k<.84?.22+.34*(k-p)/(.84-p):k<.965?.56+.2*(k-.84)/.125:.78+.2*(k-.965)/.035});
  leaves.sort((a,e)=>a.o-e.o||a.t-e.t);
  for(const l of leaves){const k=Math.min(3.999,l.v*5),i=Math.floor(k);g.fillStyle=mixc(T[i],T[i+1],(k-i)*.85);leafMark(g,shape,l.X,l.Y,l.s*(b.leaf==='round'?.82:1),l.a,r);
    if(b.vein&&l.v>.5&&l.s*q>9){g.strokeStyle=mixc(T[i],T[Math.max(0,i-1)],.35);g.lineWidth=Math.max(.5,l.s*.06);g.beginPath();g.moveTo(l.X-Math.cos(l.a)*l.s*.8,l.Y-Math.sin(l.a)*l.s*.8);g.lineTo(l.X+Math.cos(l.a)*l.s,l.Y+Math.sin(l.a)*l.s);g.stroke()}}
  }
  // blossoms come in a few loose groups of different sizes, some half hidden and in shade
  if(b.flowers)for(const [cx,cy,A,B] of base){const total=b.flowers.n*A*B/2500*(b.flowers.n>30?1.7:.8),groups=Math.max(1,Math.round(total/3.5));for(let j=0;j<groups;j++){const a0=r()*6.283,t0=Math.sqrt(r())*.8,GX=cx+Math.cos(a0)*A*t0,GY=cy+Math.sin(a0)*B*t0,n=Math.round(total/groups*(.3+1.4*r()));for(let i=0;i<n;i++){const X=GX+(r()+r()-1)*A*.24,Y=GY+(r()+r()-1)*B*.26,s=(b.flowers.size??2.4)*(.45+.75*r()),dim=r()<.4,F=b.flowers.colors[(r()*b.flowers.colors.length)|0] as string,pale=parseInt(F.slice(5,7),16)>200,C=mixc(F,dim?(pale?'#7f8ea6':'#4a2c3a'):F,dim?(pale?.55:.4):0);g.fillStyle=C;const tilt=.55+.45*r(),turn=r()*6;for(let k=0;k<5;k++){g.beginPath();g.ellipse(X+Math.cos(k*1.257+turn)*s*.62,Y+Math.sin(k*1.257+turn)*s*.62*tilt,s*.48,s*.48*tilt,0,0,7);g.fill()}if(s>1.6){g.fillStyle='#c9a04a';g.beginPath();g.arc(X,Y,s*.24,0,7);g.fill()}}}}
  if(grounded)for(const [cx,cy,A,B] of base){const o=onLand(x,cx,cy+B);if(!o||o[2]>30)continue;const w=world(x,o),m=o[2]/x.pc.F;pressShadow(w.x,w.z+Math.max(A*m*.5,.22),A*m*1.18,Math.max(A*m*.85,.4),1,r,x)}
  if(b.fine){const sw=b.sway??1,m=new THREE.MeshBasicMaterial({map:texture(c),alphaTest:.4,side:THREE.DoubleSide,color:new THREE.Color(x.s.leaves??'#ffffff').multiply(new THREE.Color('#ffffff').lerp(LIGHT.uShade.value,b.shade??0))}),A=b.wind??{},rr=base.map(m=>Math.min(m[2],m[3])).sort((a,e)=>a-e)[base.length>>1];m.alphaToCoverage=true;
    airMesh(x,m,x0,y0,x1,y1,d,A.pivot?'leaf':A.cls==='shrub'?'cloth':A.base?'tree':'crown',A,Math.max(z*2,rr),A.k??(sw<.08?.12:.4+.7*Math.min(1,sw)),(b.shimmer??.5)*(sw<.08?0:1)).castShadow=!!b.cast;return}
  const P=[[x0,y0],[x1,y0],[x1,y1],[x0,y1]].map(p=>spot(x,p[0],p[1],d)),G=new THREE.PlaneGeometry(1,1,16,16),p=G.attributes.position,uv=G.attributes.uv;for(let i=0;i<p.count;i++){const v=P[3].clone().lerp(P[2],uv.getX(i)).lerp(P[0].clone().lerp(P[1],uv.getX(i)),uv.getY(i));p.setXYZ(i,v.x,v.y,v.z)}
  const time={value:0},col=new THREE.Color(x.s.leaves??'#ffffff').multiply(new THREE.Color('#ffffff').lerp(LIGHT.uShade.value,b.shade??0)),mat=new THREE.MeshBasicMaterial({map:texture(c),alphaTest:.4,side:THREE.DoubleSide,color:col}),amp=(b.sway??1)*.006*d*Math.min(1,(y1-y0)/200),h=b.hang?'(1.-uv.y)':'uv.y';mat.alphaToCoverage=true;
  mat.onBeforeCompile=s=>{s.uniforms.uT=time;s.vertexShader='uniform float uT;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    { float k=pow(${h},1.4),f=${(6/Math.max(.5,d*(x1-x0)/x.pc.F)).toFixed(3)};transformed.x+=${amp.toFixed(4)}*(k*(.6+sin(uT*1.15+position.x*.35))+.35*sin(uT*2.6+position.x*f+position.y*f)*(.3+k));transformed.y+=${(amp*.3).toFixed(4)}*sin(uT*2.1+position.x*f*1.3)*(.2+k); }`)};mat.customProgramCacheKey=()=>'bankD'+amp+h+d+(x1-x0);
  const o=new THREE.Mesh(G,mat);o.layers.set(SOFT);o.castShadow=!!b.cast;x.scene.add(o);x.ticks.push(t=>{time.value=t*(x.s.wind??.8)/.8});
}
/** Wild grass in three layers: dark undergrowth on shaded soil, bent tufts of ribbons and thin blades, and dry straw stalks. */
export function meadow(x:Ctx,b:Any,seed:number){
  const p=b.points as P2[],r=rng(seed+(b.seed??0)),vn=noise(seed),xs=p.map(q=>q[0]),ys=p.map(q=>q[1]),X0=Math.min(...xs),X1=Math.max(...xs),Y0=Math.min(...ys),Y1=Math.max(...ys),T0=((typeof b.tones==='string'?TONES[b.tones]:b.tones)??['#2b4a31','#567a37','#93ab4c','#d3d584']) as string[];
  const pos:number[]=[],col:number[]=[],nor:number[]=[],bend:number[]=[],C=new THREE.Color(),heads:number[][]=[],H=b.height??.3,seg=b.seg??4,moss=H<.16,dryShare=b.dry===0?0:moss?.06:Math.min(.2,Math.max(.15,b.dry??.17));let n=0;
  const cache=new Map<number,string[]>(),tones=(D:number)=>{const k=Math.round(Math.log2(D+1)*3);if(!cache.has(k))cache.set(k,T0.map(t=>b.keep?t:aerial(t,D)));return cache.get(k)!};
  const STRAW=[['#4c4a3e','#8f8562','#bfb086'],['#544c3b','#998661','#c9b68a'],['#474739','#827e5e','#aca57c']];
  const blade=(X:number,Y:number,Z:number,D:number,h:number,w:number,lx:number,lz:number,droop:number,ramp:(t:number)=>string,g=seg)=>{const ph=r()*6,P=(u:number)=>[X+lx*u*u,Y+h*(u-droop*u*u*u),Z+lz*u*u];w=Math.max(w,D/x.pc.F*.7);
    for(let j=0;j<g;j++){const u=j/g,v=(j+1)/g,A=P(u),B=P(v),wa=w*(.55+.75*Math.sin(Math.min(1,u*1.25+.15)*2.2))*(1-u**2.6),wb=w*(.55+.75*Math.sin(Math.min(1,v*1.25+.15)*2.2))*(1-v**2.6);for(const [e,s,t] of [[A,-wa,u],[A,wa,u],[B,wb,v],[A,-wa,u],[B,wb,v],[B,-wb,v]] as [number[],number,number][]){pos.push(e[0]+s,e[1],e[2]);bend.push(t*t*h,ph);nor.push(0,.8,.6);C.set(ramp(t));col.push(C.r,C.g,C.b)}}return P(1)};
  for(let g=0;n<b.count&&g<b.count*8;g++){const px=X0+r()*(X1-X0),py=Y0+r()*(Y1-Y0);if(!inPoly(p,px,py))continue;const o=onLand(x,px,py);if(!o||o[2]<1.3||o[2]>(b.far??140))continue;
    const w0=world(x,o),D=o[2],T=tones(D),big=vn(o[0]*1.1+3,D*.55),size=H*(.36+.72*big+.24*r()),spread=Math.min(.17,.05+H*.16)*(.7+.7*r()),dir=(r()<.8?0:Math.PI)+(r()-.5)*1.7,lean=.3+.75*r(),shade=ss(.62,.3,vn(o[0]*.8+9,D*.5+4)),many=Math.round((moss?5:8)+r()*(moss?5:9)),bw=(b.blade??.011)*.86;
    if(D<30&&r()<.6)pressShadow(w0.x,w0.z,spread*1.7+.03,spread*1.3+.03,moss?.4:.6,r,x);
    if(!moss)for(let i=0;i<3;i++){n++;const a=r()*6.283,q=spread*1.25*Math.sqrt(r()),h=size*(.28+.2*r());blade(w0.x+Math.cos(a)*q,w0.y,w0.z+Math.sin(a)*q+.02,D,h,bw*2.1,Math.cos(a)*h*.6,Math.sin(a)*h*.3,.3,t=>mixc(mixc(T[0],'#0d1820',.35),T[1],t*.55),3)}
    for(let i=0;i<many;i++){n++;const a=r()*6.283,q=spread*Math.sqrt(r()),out=q/spread,X=w0.x+Math.cos(a)*q,Z=w0.z+Math.sin(a)*q,kind=r(),dry=r()<dryShare,tall=!moss&&r()<.08,h=size*(tall?1.45+.35*r():(.5+.6*r())*(1.1-.35*out)),ln=h*lean*(b.arch??.6)*(.5+.8*r()),lx=Math.cos(dir)*ln+Math.cos(a)*out*h*.34+h*.1,lz=Math.sin(dir)*ln*.5+Math.sin(a)*out*h*.3,tone=.62+.42*r();
      const S=STRAW[(r()*3)|0],lit=(t:number)=>{const k=Math.max(0,ss(.12,1,t)*tone*(1-.42*shade)-.05)*(T.length-1),j=Math.min(T.length-2,Math.floor(k));return mixc(T[j],T[j+1],k-j)},straw=(t:number)=>t<.5?mixc(mixc(T[0],S[0],.55),S[1],t*2):mixc(S[1],S[2],(t-.5)*2);
      const e=blade(X,w0.y,Z,D,h,bw*(dry?.6:kind<.26?1.6:.7+.5*r()),lx*(dry?.5:1),lz,dry?.12:kind<.26?.42:Math.min(.5,.3*ln/h*1.5),dry?straw:lit);
      if(dry&&!moss&&D<26&&r()<.16)for(let k=0;k<4;k++){const u=k/4;blade(e[0]-lx*.16*u,e[1]-h*.11*u,e[2],D,h*.07,bw*.45,(k%2?1:-1)*h*.05+h*.02,0,.3,()=>mixc(S[1],S[2],.6),2)}}
    if(b.flowers&&r()<b.flowers.share*9)for(let i=0,k=1+((r()*3)|0);i<k;i++)heads.push([w0.x+(r()-.5)*spread*2.4,w0.y+size*(.6+.4*r()),w0.z+(r()-.5)*spread*2,(b.flowers.size??.022)*(.45+.75*r()),(r()*b.flowers.colors.length)|0])}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setAttribute('aBend',new THREE.Float32BufferAttribute(bend,2));
  const m=paint({vertexColors:true,side:THREE.DoubleSide,brush:.3,press:false}),base=m.onBeforeCompile,time={value:0};m.onBeforeCompile=(s,q)=>{base.call(m,s,q);s.uniforms.uT=time;s.vertexShader='attribute vec2 aBend;uniform float uT;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n{float w=sin(uT*1.15+position.x*.8-position.z*.35);transformed.x+=aBend.x*(.16+.26*w*w*w+.12*sin(uT*2.3+position.x*2.1)+.07*sin(uT*4.6+aBend.y));transformed.y-=aBend.x*.08*(1.+w);}')};m.customProgramCacheKey=()=>'meadowD';
  const o=new THREE.Mesh(g,m);o.receiveShadow=true;o.layers.set(SOFT);x.scene.add(o);x.ticks.push(t=>{time.value=t*(x.s.wind??.8)/.8});
  if(heads.length){const c=mk(64,64),k=c.getContext('2d')!;k.fillStyle='#f6f0e2';for(let i=0;i<6;i++){k.beginPath();k.ellipse(32+Math.cos(i*1.047)*15,32+Math.sin(i*1.047)*15,14,9,i*1.047,0,7);k.fill()}k.fillStyle='#cfa548';k.beginPath();k.arc(32,32,7,0,7);k.fill();
    const im=new THREE.InstancedMesh(new THREE.PlaneGeometry(2,2),new THREE.MeshBasicMaterial({map:texture(c),alphaTest:.5,side:THREE.DoubleSide,color:LIGHT.uLit.value}),heads.length),Q=new THREE.Matrix4(),E=new THREE.Euler();heads.forEach((e,i)=>{Q.makeRotationFromEuler(E.set(-.3-r()*.9,(r()-.5)*1.2,r()*3));Q.scale(new V(e[3],e[3],e[3]));Q.setPosition(e[0],e[1],e[2]);im.setMatrixAt(i,Q);im.setColorAt(i,C.set(mixc(b.flowers.colors[e[4]],'#8794a4',r()<.35?.4:.08)))});im.layers.set(SOFT);x.scene.add(im)}
}
/** A far wooded mountain as broad soft slope planes in slate-teal, with mist lying in its valleys. ridge: photo points, left to right. */
export function mountain(x:Ctx,b:Any,seed:number){
  const R=b.ridge as P2[],x0=R[0][0],x1=R[R.length-1][0],y0=Math.min(...R.map(p=>p[1]))-14,y1=b.foot,q=Math.min(1.6,x.screen/x.pc.h,3000/(x1-x0)),w=Math.ceil((x1-x0)*q),h=Math.ceil((y1-y0)*q),vn=noise(seed),haze=b.haze??'#86a9bf';
  const T=((b.tones??['#1f4350','#2c5a58','#417258','#6b9259','#a9b96c']) as string[]).map(t=>aerial(t,Math.max(500,b.depth),haze)),rgb=(c:string)=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),A=T.map(rgb),F=rgb(mixc(haze,'#c9dbe2',.45));
  const top=(X:number)=>{for(let i=1;i<R.length;i++)if(X<=R[i][0]){const k=(X-R[i-1][0])/(R[i][0]-R[i-1][0]);return R[i-1][1]+(R[i][1]-R[i-1][1])*(k*k*(3-2*k)*.35+k*.65)}return R[R.length-1][1]};
  const lights=(b.lights??[]) as number[][],veils=(b.veils??[.6,.78,.93]) as number[],c=mk(w,h),g=c.getContext('2d')!,im=g.createImageData(w,h),D=im.data;
  const patches=(X:number,Y:number)=>{const wx=(vn(X/42+2,Y/36)-.5)*30+(vn(X/12,Y/12+7)-.5)*13,wy=(vn(X/42+9,Y/36+4)-.5)*26+(vn(X/12+4,Y/12)-.5)*8;let v=0;for(const [cx,cy,a,e,t,k] of lights){const n=Math.cos(t*Math.PI/180),s=Math.sin(t*Math.PI/180),dx=X+wx-cx,dy=Y+wy-cy,u=ss(1.32,.62,Math.hypot((dx*n+dy*s)/a,(dy*n-dx*s)/e));v+=k*u}return v};
  for(let i=0;i<w;i++){const X=x0+i/q,t=top(X)+(vn(X/4.2,1.3)-.5)*3.2+(vn(X/13,5.1)-.5)*4;for(let j=0;j<h;j++){const Y=y0+j/q,al=ss(-.9,1.1,Y-t);if(al<=0)continue;const f=(Y-y0)/(y1-y0);
    let v=.4+patches(X,Y)*.4+(vn(X/64+5,Y/48+3)-.5)*.2+(vn((X+Y*.6)/24,Y/17+8)-.5)*.07;const n=6,p=v*n,l=Math.floor(p);v=(l+ss(.22,.78,p-l))/n;             // wide washes with a soft edge
    v+=(vn(X/5.5,Y/4)-.5)*.035*(1-f);v=Math.min(.999,Math.max(0,v))*4;const o=Math.floor(v),k=v-o;
    let m=(b.mist??.55)*.8*Math.pow(Math.max(0,f),2)+(b.air??.16)*.5;veils.forEach((e,z)=>{const cy=y0+(y1-y0)*e+(vn(X/210+z*7,z+.5)-.5)*50,th=(7+9*vn(X/120+z*3,z+4.2))*(1+z*.35);m+=.42*Math.exp(-(((Y-cy)/th)**2))*ss(.25,.7,vn(X/150+z*5,z*3+1.7))});m=Math.min(.94,m);
    const u=(j*w+i)*4;for(let a=0;a<3;a++){const s=A[o][a]+(A[o+1][a]-A[o][a])*k;D[u+a]=s+(F[a]-s)*m}D[u+3]=255*al}}
  g.putImageData(im,0,0);const s=mk(w,h),e=s.getContext('2d')!;e.filter=`blur(${(b.soft??1.2)*q*.55}px)`;e.drawImage(c,0,0);
  const d=b.depth,P=[[x0,y0],[x1,y0],[x1,y1],[x0,y1]].map(p=>spot(x,p[0],p[1],d)),G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute([3,2,1,3,1,0].flatMap(i=>P[i].toArray()),3));G.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,1,0,1,1,0,0,1,1,0,1],2));
  const o=new THREE.Mesh(G,new THREE.MeshBasicMaterial({map:texture(s),transparent:true,fog:false,depthWrite:false,color:new THREE.Color(x.s.leaves??'#ffffff')}));o.renderOrder=b.order??-5;o.layers.set(SOFT);x.scene.add(o);
}
void land;void natural;
