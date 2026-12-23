// Real measurements for places that run toward one vanishing point: tracks, streets, platforms, old houses.
// Points are [X, Y, D] in metres. X: right of the line that runs from the camera to the vanishing point. Y: up. D: along it.
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {C2,dirt,LIGHT,mixc,mk,P2,paint,rng,shadeOf,SOFT,texture} from './util';
import {natural,weathered} from './nature';
import type {Ctx} from './world';
const old=(x:Ctx,c:string,k?:number)=>x.s.day?weathered(c,k):c;
export type P3=[number,number,number];type Any=Record<string,any>;const V=THREE.Vector3;
export function axis(x:Ctx){const a=x.s.axis??[x.pc.w/2,x.s.photo.horizon],r=x.pc.ray(a[0],a[1]).setY(0).normalize();return{f:r,r:new V(-r.z,0,r.x)}}
export function world(x:Ctx,p:P3){const {f,r}=axis(x);return new V(r.x*p[0]+f.x*p[2],p[1],r.z*p[0]+f.z*p[2])}
/** Height of the land at X, D: a cut through the ground given by `terrain.profile`, lowered near the camera by `drop`. */
export function land(x:Ctx,X:number,D:number){const t=x.s.terrain;if(!t)return 0;if(t.bend)X-=climb(t.bend,D);const p=t.profile as P2[];let y=p[p.length-1][1];if(X<=p[0][0])y=p[0][1];else for(let i=1;i<p.length;i++)if(X<=p[i][0]){const k=(X-p[i-1][0])/(p[i][0]-p[i-1][0]);y=p[i-1][1]+(p[i][1]-p[i-1][1])*k;break}
  if(X<(t.dropTo??-1e9))for(const [d,h] of t.drop??[])if(D<d){y-=h}if(t.rise)y+=climb(t.rise,D);return y}
/** How far the land has climbed at distance D. rise: [[D, height], ...] in metres, for stairs and hillsides. */
const climb=(p:P2[],D:number)=>{if(D<=p[0][0])return p[0][1];for(let i=1;i<p.length;i++)if(D<=p[i][0])return p[i-1][1]+(p[i][1]-p[i-1][1])*(D-p[i-1][0])/(p[i][0]-p[i-1][0]);return p[p.length-1][1]};
/** The land under a photo point. */
export function onLand(x:Ctx,px:number,py:number):P3|null{const {f,r}=axis(x),d=x.pc.ray(px,py),dx=d.dot(r),dd=d.dot(f);let y=0,X=0,D=0;
  if(x.s.terrain?.rise){let a=.5;for(let q=.7;q<160;q*=1.02){const at=(e:number)=>x.pc.H+d.y*e/dd-land(x,dx*e/dd,e);if(at(q)<=0){let lo=a,hi=q;for(let i=0;i<14;i++){const m=(lo+hi)/2;at(m)<=0?hi=m:lo=m}return[dx*hi/dd,land(x,dx*hi/dd,hi),hi]}a=q}return null}   // on a slope the sight line is walked until it meets the land
  if(d.y>-.003)return null;for(let i=0;i<9;i++){const k=(x.pc.H-y)/-d.y;X=dx*k;D=dd*k;y=(y+land(x,X,D))/2}return[X,land(x,X,D),D]}

/** Old timber: grain that runs along the board, dark gaps, knots, pale sun-bleached streaks. */
function wood(w:number,h:number,color:string,n:number,upright:boolean,seed:number,age=1){
  const c=mk(w,h),g=c.getContext('2d')!,r=rng(seed);if(upright){g.translate(0,h);g.rotate(-Math.PI/2);[w,h]=[h,w]}   // drawn lying down, then turned
  const b=h/n;for(let i=0;i<n;i++){const y=i*b,base=mixc(shadeOf(color,.74+.5*r()),r()<.3?'#8b8680':color,.35);g.fillStyle=base;g.fillRect(0,y,w,b+1);
    for(let j=0;j<b*1.1;j++){const Y=y+r()*b,l=w*(.1+.6*r()),X=r()*w-l*.3;g.globalAlpha=.1+.2*r();g.strokeStyle=r()<.62?shadeOf(color,.42):mixc(color,'#e8d9c2',.55);g.lineWidth=.6+r()*1.4;g.beginPath();g.moveTo(X,Y);g.bezierCurveTo(X+l*.3,Y+(r()-.5)*3,X+l*.7,Y+(r()-.5)*3,X+l,Y+(r()-.5)*2);g.stroke()}
    if(r()<.4*age){const X=r()*w,Y=y+b*(.3+.4*r()),z=Math.min(b*.24,9);g.globalAlpha=.5;g.fillStyle=shadeOf(color,.36);g.beginPath();g.ellipse(X,Y,z*1.5,z*.7,0,0,7);g.fill()}
    g.globalAlpha=1;if(n>1){g.fillStyle='rgba(18,14,30,.78)';g.fillRect(0,y,w,Math.max(1.3,b*.05));g.fillStyle='rgba(255,236,205,.2)';g.fillRect(0,y+Math.max(1.3,b*.05),w,Math.max(1,b*.05))}}
  g.setTransform(1,0,0,1,0,0);dirt(g,c.width,c.height,r,1.4*age);return c;
}
/** Window glass of a dim room: sky at the top, slanted glare, dark shapes inside. */
function glass(w:number,h:number,seed:number,b:Any){if(b.day)b={...b,sky:natural(b.sky??'#8fb0c4'),mid:natural(b.mid??'#56758a'),deep:natural(b.deep??'#26384a')};const c=mk(w,h),g=c.getContext('2d')!,r=rng(seed),q=g.createLinearGradient(0,0,w*.3,h);q.addColorStop(0,b.sky??'#8fb0c4');q.addColorStop(.42,b.mid??'#56758a');q.addColorStop(1,b.deep??'#26384a');g.fillStyle=q;g.fillRect(0,0,w,h);
  g.globalAlpha=.3;for(let i=0;i<7;i++){g.fillStyle=r()<.6?'#141f30':'#a9c1c4';const X=r()*w,W=w*(.05+.13*r()),H=h*(.12+.35*r());g.fillRect(X,h-H,W,H)}g.globalAlpha=1;
  for(let i=0;i<3;i++){const X=w*(-.1+.36*i+.1*r()),W=w*(.05+.12*r());g.fillStyle='rgba(226,241,248,.2)';g.beginPath();g.moveTo(X,h);g.lineTo(X+h*.5,0);g.lineTo(X+h*.5+W,0);g.lineTo(X+W,h);g.fill()}return c}
const px=(x:Ctx,D:number)=>Math.min(420,x.screen/x.pc.h*x.pc.F/Math.max(1,D)*1.05);   // texture pixels for one metre at this distance
function boxAt(x:Ctx,a:P3,b:P3,w:number,h:number){const A=world(x,a),B=world(x,b),l=A.distanceTo(B),z=B.clone().sub(A).normalize(),u=Math.abs(z.y)>.96?axis(x).f.clone():new V(0,1,0),s=new V().crossVectors(u,z).normalize(),t=new V().crossVectors(z,s),g=new THREE.BoxGeometry(w,h,l),m=new THREE.Matrix4().makeBasis(s,t,z);m.setPosition(A.lerp(B,.5));
  const uv=g.attributes.uv,p=g.attributes.position;for(let i=0;i<uv.count;i++)uv.setXY(i,(p.getZ(i)+l/2)*.8,(p.getX(i)/w+p.getY(i)/h)*.5+.5);g.applyMatrix4(m);return g.toNonIndexed()}
const cached=new Map<string,THREE.Texture>();
const grain=(color:string,seed:number)=>{const k=color+seed;if(!cached.has(k)){const t=texture(wood(1024,256,color,1,false,seed),true);cached.set(k,t)}return cached.get(k)!};
const put=(x:Ctx,g:THREE.BufferGeometry,m:THREE.Material)=>{const o=new THREE.Mesh(g,m);o.castShadow=o.receiveShadow=true;x.scene.add(o);return o};
/** Many posts, beams and rafters of one colour. list: [X,Y,D, X,Y,D, width, height] */
function beams(x:Ctx,b:Any,seed:number){put(x,mergeGeometries((b.list as number[][]).map(q=>boxAt(x,q.slice(0,3) as P3,q.slice(3,6) as P3,q[6],q[7]??q[6]))),paint({map:grain(b.fresh?b.color:old(x,b.color??'#5a4338'),seed%5),brush:.7}),b.soft)}
/** One flat face. poly: 3 or more corners in order, starting top left. art: boards, glass, soffit or stone. */
function sheet(x:Ctx,b:Any,seed:number){
  const P=(b.poly as P3[]).map(p=>world(x,p)),D=b.poly.reduce((a:number,p:P3)=>a+p[2],0)/P.length,u=(b.along?world(x,b.along[1]).sub(world(x,b.along[0])):P[1].clone().sub(P[0])).normalize(),n=P[1].clone().sub(P[0]).cross(P[P.length-1].clone().sub(P[0])).normalize(),v=new V().crossVectors(n,u).normalize();
  const U=P.map(p=>p.clone().sub(P[0]).dot(u)),W=P.map(p=>p.clone().sub(P[0]).dot(v)),u0=Math.min(...U),u1=Math.max(...U),v0=Math.min(...W),v1=Math.max(...W),w=u1-u0,h=v1-v0,k=Math.min(px(x,D),2048/w,2048/h),pos:number[]=[],uv:number[]=[];
  for(let i=1;i<P.length-1;i++)for(const j of [0,i,i+1]){pos.push(...P[j].toArray());uv.push((U[j]-u0)/w,(v.y<0||(Math.abs(v.y)<.01&&b.flip))?1-(W[j]-v0)/h:(W[j]-v0)/h)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.computeVertexNormals();
  const c=b.art==='glass'?glass(w*k,h*k,seed,{...b,day:x.s.day}):wood(w*k,h*k,b.fresh?b.color:old(x,b.color??'#4a382f'),Math.max(1,Math.round((b.upright?w:h)/(b.board??.16))),!!b.upright,seed,b.age??1),m=b.art==='glass'?paint({map:texture(c),side:THREE.DoubleSide,brush:.2,emissive:'#ffffff',emissiveMap:texture(c),emissiveIntensity:(b.glow??.1)*Math.max(.2,Math.min(1,x.s.glare??1))}):paint({map:texture(c),side:THREE.DoubleSide,brush:.6});
  put(x,g,m);
}
/** The next unused spill. A scene has four unless it sets `spills` (up to 8). */
export const freeSpill=(x:Ctx)=>{const n=LIGHT.uSpill.value.findIndex(v=>v.w===0);return n<(x.s.spills??4)?n:-1};
/** A steady warm light on everything near p. Red lamps count too. */
export function spill(x:Ctx,p:THREE.Vector3,reach:number,color:string,k:number){const n=freeSpill(x);if(n<0)return;const c=new THREE.Color(color).multiplyScalar(k);LIGHT.uSpill.value[n].set(p.x,p.y,p.z,reach);LIGHT.uSpillC.value[n].set(c.r,c.g,c.b)}
/** Sash window in a wall. poly: top left, top right, bottom right, bottom left. */
function sash(x:Ctx,b:Any,seed:number){
  const on=(x.s.rooms??0)>.3&&b.dark!==true;   // after sunset the room is lit and warms what stands outside
  sheet(x,on?{...b,art:'glass',sky:'#ffe2a0',mid:'#f7b45c',deep:'#a8602f',glow:(x.s.glare??1)>.2?.4/Math.min(1,x.s.glare??1):3.2}:{...b,art:'glass'},seed);if(on&&b.spill)spill(x,world(x,(b.poly as P3[])[2]).add(world(x,b.poly[0])).multiplyScalar(.5).add(world(x,b.spill).sub(world(x,[0,0,0]))),(b.reach??5)*(x.s.painted?.spill?1.45:1),'#ff9a3c',x.s.painted?.spill??.3);const q=b.poly as P3[],o=b.out??[0,0,-.05],L=(a:P3,c:P3,k:number)=>a.map((v,i)=>v+(c[i]-v)*k+o[i]) as P3,w=b.frame??.07,list:number[][]=[],s=(a:P3,c:P3,z:number)=>list.push([...a,...c,z,z]);
  s(L(q[0],q[1],0),L(q[0],q[1],1),w);s(L(q[3],q[2],0),L(q[3],q[2],1),w*1.2);s(L(q[0],q[3],0),L(q[0],q[3],1),w);s(L(q[1],q[2],0),L(q[1],q[2],1),w);
  for(let i=1;i<(b.cols??2);i++)s(L(q[0],q[1],i/b.cols),L(q[3],q[2],i/b.cols),w*.6);for(let i=1;i<(b.rows??3);i++)s(L(q[0],q[3],i/b.rows),L(q[1],q[2],i/b.rows),w*.6);beams(x,{list,color:b.color??'#5d4437'},seed);
}
/** A line of round roof tiles from a to b, each a little out of line. */
function tiles(x:Ctx,b:Any,seed:number){
  const A=world(x,b.a),B=world(x,b.b),n=b.n??12,l=A.distanceTo(B)/n,R=b.r??.09,r=rng(seed),d=B.clone().sub(A).normalize(),parts:THREE.BufferGeometry[]=[],C=new THREE.Color(),cols=b.colors??['#7d4336','#8f5142','#6b3a33','#76564d'];
  for(let i=0;i<n;i++){const g=new THREE.CylinderGeometry(R*1.1,R*.94,l*1.12,14,1).toNonIndexed(),q=new THREE.Quaternion().setFromUnitVectors(new V(0,-1,0),d.clone().add(new V((r()-.5)*.05,(r()-.5)*.07,(r()-.5)*.05)).normalize());g.applyQuaternion(q);const p=A.clone().lerp(B,(i+.5)/n);g.translate(p.x,p.y+(r()-.5)*R*.16,p.z);
    C.set(cols[(r()*cols.length)|0]).multiplyScalar(.86+.3*r());g.setAttribute('color',new THREE.Float32BufferAttribute(Array.from({length:g.attributes.position.count},()=>[C.r,C.g,C.b]).flat(),3));parts.push(g)}
  put(x,mergeGeometries(parts),paint({vertexColors:true,curved:true}));
}
/** Land: the profile pushed along the line, painted as earth or grass. */
export function terrain(x:Ctx){
  const t=x.s.terrain;if(!t)return;const p=t.profile as P2[],Ds=[.6,...(t.drop??[]).flatMap(([d]:P2)=>[d-.02,d+.02]),...(t.bend??[]).map((q:P2)=>q[0]).filter((q:number)=>q>.6),...(t.rise??[]).map((q:P2)=>q[0]).filter((q:number)=>q>.6),8,14,24,40,70,120,220].sort((a:number,b:number)=>a-b),pos:number[]=[],col:number[]=[],C=new THREE.Color();
  for(let i=1;i<Ds.length;i++)for(let j=1;j<p.length;j++){if(!t.colors[j-1])continue;   // no colour: open water runs here
    const q=([[j-1,i-1],[j,i-1],[j,i],[j-1,i-1],[j,i],[j-1,i]] as P2[]).map(([a,b])=>{const X=p[a][0]+(t.bend?climb(t.bend,Ds[b]):0);return world(x,[X,land(x,X,Ds[b]-(Ds[b]>Ds[i-1]?.001:0)),Ds[b]])});C.set(x.s.day?natural(t.colors[j-1]):t.colors[j-1]);for(const v of q){pos.push(v.x,v.y,v.z);col.push(C.r,C.g,C.b)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.computeVertexNormals();const n=g.attributes.normal;for(let i=0;i<n.count;i++)if(n.getY(i)<0)n.setXYZ(i,-n.getX(i),-n.getY(i),-n.getZ(i));
  const m=new THREE.Mesh(g,paint({vertexColors:true,side:THREE.DoubleSide}));m.receiveShadow=true;x.scene.add(m);
}
/** Stone slabs laid in rows. from/to: [X left, X right, D] at the near and far end. */
function flags(x:Ctx,b:Any,seed:number){
  const [a0,a1,d0]=b.from,[b0,b1,d1]=b.to,r=rng(seed),parts:THREE.BufferGeometry[]=[],C=new THREE.Color(),cols=(b.colors??['#b9b0a0','#a79f93','#c8bfae','#968f86']).map((c:string)=>old(x,c,.42));let d=d0;
  while(d<d1){const l=(b.length??.7)*(.7+.6*r()),k=(d-d0)/(d1-d0),L=a0+(b0-a0)*k,R=a1+(b1-a1)*k,n=b.across??1+((r()*2.6)|0);let at=0;
    for(let i=0;i<n;i++){const w=i===n-1?1-at:(1-at)/(n-i)*(.75+.5*r()),g0=(.014+.02*r())*(b.gap??1),j=()=>(r()-.5)*(b.rough??.05),X0=L+(R-L)*at+g0,X1=L+(R-L)*(at+w)-g0,D0=d+g0,D1=d+l-g0,y=land(x,(X0+X1)/2,d+l*.5)+(b.lift??.03)+(r()-.5)*.018;at+=w;if(X1-X0<.08||r()<(b.missing??0))continue;
      const c=([[X0+j(),D0+j()],[(X0+X1)/2,D0+j()*.8],[X1+j(),D0+j()],[X1+j(),D1+j()],[(X0+X1)/2,D1+j()*.8],[X0+j(),D1+j()]] as P2[]).map(p=>world(x,[p[0],y+(r()-.5)*.012,p[1]])),h=b.thick??.09,cx=c.reduce((a,p)=>a.add(p),new V()).multiplyScalar(1/6),P:number[]=[];
      c.forEach((p,i)=>{const q=c[(i+1)%6],s=(v:THREE.Vector3)=>v.clone().lerp(cx,b.bevel??.025).setY(v.y+.012),lo=(v:THREE.Vector3)=>v.clone().setY(v.y-h);const t=(...v:THREE.Vector3[])=>v.forEach(e=>P.push(...e.toArray()));t(cx.clone().setY(cx.y+.012),s(p),s(q));t(s(p),p,q);t(s(p),q,s(q));t(p,lo(p),lo(q));t(p,lo(q),q)});
      const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));C.set(mixc(cols[(r()*cols.length)|0],cols[(r()*cols.length)|0],r()));g.setAttribute('color',new THREE.Float32BufferAttribute(Array.from({length:P.length/3},()=>[C.r,C.g,C.b]).flat(),3));g.computeVertexNormals();const uv=new Float32Array(P.length/3*2);for(let i=0;i<P.length/3;i++){uv[i*2]=P[i*3]*(b.wash?.2:.7*(b.fine??1));uv[i*2+1]=(P[i*3+2]+P[i*3+1])*(b.wash?.2:.7*(b.fine??1))}g.setAttribute('uv',new THREE.BufferAttribute(uv,2));parts.push(g)}
    d+=l}
  const c=mk(1024,1024),g=c.getContext('2d')!,q=rng(seed+4);g.fillStyle='#fff';g.fillRect(0,0,1024,1024);for(let i=0;i<9000;i++){g.globalAlpha=.05+.13*q();g.fillStyle=q()<.68?'#5d5a5c':'#fff';const z=q()*q()*13+1;g.beginPath();g.ellipse(q()*1024,q()*1024,z*1.4,z*.7,q()*3,0,7);g.fill()}for(let i=0;i<60;i++){g.globalAlpha=.16;g.fillStyle=q()<.5?'#5f7040':'#4a4650';const z=14+q()*44;g.beginPath();g.ellipse(q()*1024,q()*1024,z*1.5,z*.6,q()*3,0,7);g.fill()}
  put(x,mergeGeometries(parts),paint({map:texture(b.wash?worn(seed):c,true),vertexColors:true,side:THREE.DoubleSide}));
}
/** One worn skin for a whole pavement, five metres wide: damp clouds and dirt cross the joints, so no slab stands alone. */
function worn(seed:number){const n=2560,c=mk(n,n),g=c.getContext('2d')!,r=rng(seed+8),wrap=(X:number,Y:number,z:number,f:(X:number,Y:number)=>void)=>{for(const a of [0,X<z?n:X>n-z?-n:0])for(const e of [0,Y<z?n:Y>n-z?-n:0]){f(X+a,Y+e);if(!a&&!(Y<z||Y>n-z))break}};g.fillStyle='#f2f0f0';g.fillRect(0,0,n,n);
  for(let i=0;i<240;i++){const z=60+r()*r()*420,t=r()<.7?'54,50,78':'255,250,240',a=.09+.17*r();wrap(r()*n,r()*n,z,(X,Y)=>{const q=g.createRadialGradient(X,Y,0,X,Y,z);q.addColorStop(0,`rgba(${t},${a})`);q.addColorStop(.6,`rgba(${t},${a*.6})`);q.addColorStop(1,`rgba(${t},0)`);g.fillStyle=q;g.fillRect(X-z,Y-z,z*2,z*2)})}
  for(let i=0;i<70000;i++){g.globalAlpha=.1+.24*r();g.fillStyle=r()<.66?'#4c475c':'#ffffff';const z=.8+r()*r()*3.6;g.beginPath();g.ellipse(r()*n,r()*n,z*1.3,z*.8,r()*3,0,7);g.fill()}
  g.strokeStyle='#38344a';for(let i=0;i<70;i++){g.globalAlpha=.25+.35*r();g.lineWidth=1+1.6*r();let X=r()*n,Y=r()*n;g.beginPath();g.moveTo(X,Y);for(let j=0;j<8;j++){X+=(r()-.5)*70;Y+=(r()-.4)*50;g.lineTo(X,Y)}g.stroke()}g.globalAlpha=1;return c}
/** Railway: two rails on worn sleepers. X: middle of the track. */
function track(x:Ctx,b:Any,seed:number){
  const g=b.gauge??1.067,X=b.X,r=rng(seed),wood_:number[][]=[],D0=b.from??1.5,D1=b.to??160,rust:number[][]=[],top:number[][]=[],step=b.step??.62;
  for(let d=D0;d<Math.min(D1,70);d+=step*(.94+.12*r())){const l=1.06+.09*r(),o=(r()-.5)*.1;wood_.push([X-l+o,.045,d,X+l+o,.045+(r()-.5)*.02,d+(r()-.5)*.05,.19,.1])}
  for(const s of [-1,1]){const q=X+s*g/2;for(const [d,e] of [[D0,8],[8,20],[20,D1]]){rust.push([q,.115,d,q,.115,e,.13,.02],[q,.175,d,q,.175,e,.022,.11],[q,.235,d,q,.235,e,.066,.035]);top.push([q-.012*s,.2535,d,q-.012*s,.2535,e,.034,.004])}}
  beams(x,{list:wood_,color:b.wood??'#6a5c54'},seed);put(x,mergeGeometries(rust.map(q=>boxAt(x,q.slice(0,3) as P3,q.slice(3,6) as P3,q[6],q[7]))),paint({map:grain('#7e4a3a',9)}));put(x,mergeGeometries(top.map(q=>boxAt(x,q.slice(0,3) as P3,q.slice(3,6) as P3,q[6],q[7]))),paint({color:b.shine??'#b7a6a0'}));
}
/** Shade thrown by something outside the picture. poly: where it falls, [X, D] in metres. The edge is broken up like leaves. */
function shadow(x:Ctx,b:Any,seed:number){const r=rng(seed),P:P2[]=[];b.poly.forEach((p:P2,i:number)=>{const q=b.poly[(i+1)%b.poly.length],n=Math.max(1,Math.round(Math.hypot(q[0]-p[0],q[1]-p[1])/(b.step??.12)));for(let k=0;k<n;k++)P.push([p[0]+(q[0]-p[0])*k/n+(r()-.5)*(b.rough??.14),p[1]+(q[1]-p[1])*k/n+(r()-.5)*(b.rough??.14)])});
  const s=new THREE.Shape(P.map(p=>new THREE.Vector2(p[0],p[1]))),g=new THREE.ShapeGeometry(s),q=g.attributes.position;for(let i=0;i<q.count;i++){const v=world(x,[q.getX(i),b.Y??0,q.getY(i)]).addScaledVector(x.sun,b.up??14);q.setXYZ(i,v.x,v.y,v.z)}g.computeBoundingSphere();
  const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false,side:THREE.DoubleSide}));m.castShadow=true;m.layers.set(SOFT);x.scene.add(m)}
export const METRIC:Record<string,(x:Ctx,b:Any,seed:number)=>void>={beams,sheet,sash,tiles,flags,track,shadow};
export type {C2};
