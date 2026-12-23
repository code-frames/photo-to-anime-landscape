// Close street hardware. Every part is given by its outline in photo pixels and one distance in metres, so signals,
// signs, posts, wires and fences can be built for any photo without new code.
import * as THREE from 'three';
import {contact,dirt,LIGHT,mixc,mk,P2,paint,rng,shadeOf,SOFT,texture} from './util';
import {natural} from './nature';
import {freeSpill,METRIC,spill,terrain} from './metric';
import {bank,meadow,mountain} from './plants';
import * as day from './plantsDay';
import {SCENERY} from './scenery';
import {MASONRY,shopGlass} from './masonry';
import {material,STRUCTURES} from './structures';
import {WINTER} from './winter';
import type {Ctx} from './world';
const V=THREE.Vector3;
type Any=Record<string,any>;
/** Where the sight line of a photo point reaches a given distance in front of the camera. */
export function spot(x:Ctx,px:number,py:number,d:number){const r=x.pc.ray(px,py),k=d/-r.z;return new V(r.x*k,x.pc.H+r.y*k,-d)}
const metre=(x:Ctx,px:number,d:number)=>px*d/x.pc.F;
const put=(x:Ctx,m:THREE.Mesh,soft=false)=>{m.castShadow=m.receiveShadow=true;if(soft)m.layers.set(SOFT);x.scene.add(m);return m};

/** Paints a panel face from a short list of shapes. All positions run from 0 to 1 across the face. */
function face(a:Any,w:number,h:number,seed:number){
  const c=mk(w,h),g=c.getContext('2d')!,r=rng(seed);g.fillStyle=a.bg??'#dfe3e6';g.fillRect(0,0,w,h);if(a.mat){const k=h/(a.tall??.2);g.save();g.scale(k,k);material(g,a.mat,a.bg??'#dfe3e6',0,0,w/k,h/k,r,k,a.age??.6,a);g.restore()}if(a.grain)for(let i=0;i<h*a.grain;i++){g.globalAlpha=.12+.3*r();g.fillStyle=r()<.62?shadeOf(a.bg,.45):shadeOf(a.bg,1.5);const l=w*(.05+.4*r());g.fillRect(r()*w-l*.3,r()*h,l,.8+r()*1.8)}g.globalAlpha=1;
  for(const s of a.shapes??[]){g.fillStyle=g.strokeStyle=s.color??'#222';g.globalAlpha=s.alpha??1;
    if(s.poly){g.beginPath();(s.poly as P2[]).forEach(([u,v],i)=>g[i?'lineTo':'moveTo'](u*w,v*h));g.closePath();g.fill()}
    if(s.rect){const [u,v,p,q]=s.rect;if(s.line){g.lineWidth=s.line*w;g.strokeRect(u*w,v*h,(p-u)*w,(q-v)*h)}else g.fillRect(u*w,v*h,(p-u)*w,(q-v)*h)}
    if(s.shop)shopGlass(g,w,h,s.shop,r);
    if(s.fade){const [u,v,p,q]=s.fade,k=g.createLinearGradient(u*w,v*h,(s.side?p:u)*w,(s.side?v:q)*h);k.addColorStop(0,s.color);k.addColorStop(1,s.to??s.color.slice(0,7)+'00');g.fillStyle=k;g.fillRect(u*w,v*h,(p-u)*w,(q-v)*h)}
    if(s.dot){g.beginPath();g.arc(s.dot[0]*w,s.dot[1]*h,s.dot[2]*w,0,7);g.fill()}
    if(s.pane){const [u,v,p,q]=s.pane,X=u*w,Y=v*h,W=(p-u)*w,H=(q-v)*h,f=Math.max(1,Math.min(W,H)*.13);g.fillStyle=s.trim??'#e4dccb';g.fillRect(X-f,Y-f,W+2*f,H+2*f);const k=g.createLinearGradient(X,Y,X+W*.4,Y+H);k.addColorStop(0,s.sky??'#8fa6b4');k.addColorStop(.42,s.color??'#3c4650');k.addColorStop(1,'#20222c');g.fillStyle=k;g.fillRect(X,Y,W,H);if(s.curtain){g.fillStyle=s.curtain;g.fillRect(X,Y,W*.24,H);g.fillRect(X+W*.78,Y,W*.22,H)}g.fillStyle=s.trim??'#e4dccb';g.fillRect(X+W/2-f*.3,Y,f*.6,H);g.fillRect(X,Y+H*.4,W,f*.5);g.fillStyle='rgba(18,14,34,.45)';g.fillRect(X,Y,W,f*.7)}
    if(s.rust){const [u,v,p,q]=s.rust,X=u*w,Y=v*h,W=(p-u)*w,H=(q-v)*h,z=Math.max(1,w*.006);for(let i=0;i<(s.n??420);i++){const a=r()*6.283,m=Math.sqrt(r())*(.55+.45*Math.sin(a*3+u*9)),cx=X+W/2+Math.cos(a)*W/2*m,cy=Y+H/2+Math.sin(a)*H/2*m;g.globalAlpha=(s.alpha??.8)*(.35+.65*r());g.fillStyle=shadeOf(s.color??'#8a4426',.6+.8*r());g.beginPath();g.ellipse(cx,cy,z*(.5+2.2*r()),z*(.5+1.6*r()),r()*3,0,7);g.fill();if(r()<.06){const l=H*(.25+.6*r()),k=g.createLinearGradient(0,cy,0,cy+l);k.addColorStop(0,s.color??'#8a4426');k.addColorStop(1,'rgba(90,40,20,0)');g.globalAlpha=.6;g.fillStyle=k;g.fillRect(cx,cy,z*(.5+r()),l)}}}
    if(s.text){const z=s.size*h;g.font=`${s.weight??700} ${z}px ${s.serif?'Georgia,"Yu Mincho","Noto Serif JP",serif':'"Yu Gothic","Hiragino Sans","Noto Sans JP",sans-serif'}`;g.textAlign='center';g.textBaseline='middle';
      if(s.vertical)[...s.text].forEach((k:string,i:number)=>g.fillText(k,s.at[0]*w,s.at[1]*h+i*z*1.08));else g.fillText(s.text,s.at[0]*w,s.at[1]*h,s.wide?s.wide*w:undefined)}
  }
  g.globalAlpha=1;dirt(g,w,h,r,a.dirt??.7);
  const wash=g.createLinearGradient(0,0,0,h);wash.addColorStop(0,'rgba(255,250,232,.12)');wash.addColorStop(.6,'rgba(30,40,80,0)');wash.addColorStop(1,'rgba(30,38,84,.22)');g.fillStyle=wash;g.fillRect(0,0,w,h);
  for(let i=0;i<(a.dirt??.7)*7;i++){const u=r()*w,l=h*(.08+.3*r());const q=g.createLinearGradient(0,0,0,l);q.addColorStop(0,'rgba(70,48,44,.22)');q.addColorStop(1,'rgba(70,48,44,0)');g.fillStyle=q;g.fillRect(u,0,w*(.008+.02*r()),l)}   // short rust runs from the top edge
  return texture(c);
}
/** Flat board or box. quad: top left, top right, bottom right, bottom left. turn: how much farther the right edge is. */
function panel(x:Ctx,b:Any,seed:number){
  const d=b.depth,d2=d+(b.turn??0),q=b.quad as P2[],P=q.map((p,i)=>spot(x,p[0],p[1],i===1||i===2?d2:d)),w=P[0].distanceTo(P[1]),h=P[0].distanceTo(P[3]),R=Math.min(b.round??0,w/2,h/2);
  const o:P2[]=[];if(R)for(const [cx,cy,a] of [[w-R,R,-Math.PI/2],[w-R,h-R,0],[R,h-R,Math.PI/2],[R,R,Math.PI]])for(let i=0;i<=6;i++)o.push([(cx+R*Math.cos(a+i*Math.PI/12))/w,(cy+R*Math.sin(a+i*Math.PI/12))/h]);else o.push([0,0],[1,0],[1,1],[0,1]);
  const n=P[1].clone().sub(P[0]).cross(P[3].clone().sub(P[0])).normalize().negate(),at=(u:number,v:number,k=0)=>P[0].clone().lerp(P[1],u).lerp(P[3].clone().lerp(P[2],u),v).addScaledVector(n,-k);if(n.z<0)n.negate();
  const fp:number[]=[],fu:number[]=[],sp:number[]=[],T=b.thick??.05,tri=(a:THREE.Vector3,c:THREE.Vector3,e:THREE.Vector3)=>sp.push(...a.toArray(),...c.toArray(),...e.toArray());
  for(let i=0;i<o.length;i++){const s=o[i],e=o[(i+1)%o.length];for(const [u,v] of [[.5,.5],e,s]){fp.push(...at(u,v).toArray());fu.push(u,1-v)}const A=at(...s),B=at(...e),A2=at(s[0],s[1],T),B2=at(e[0],e[1],T);tri(A,B,B2);tri(A,B2,A2)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(fp,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(fu,2));g.computeVertexNormals();
  const lamp_=!!b.lantern&&(x.s.rooms??0)>.3,k=5*x.pc.F/d,map=face(b,Math.min(2048,w*k),Math.min(2048,h*k),seed),m=put(x,new THREE.Mesh(g,paint({map,side:THREE.DoubleSide,brush:.6,...(b.glow?{emissive:lamp_?'#ffc47a':'#ffffff',emissiveMap:map,emissiveIntensity:lamp_?1.5:b.glow}:{})})));
  if(lamp_){const c=at(.5,.5),z=b.lantern*3.2,h=new THREE.Mesh(new THREE.PlaneGeometry(z,z),new THREE.MeshBasicMaterial({map:glow(),color:'#ff9d45',opacity:.55,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));h.position.copy(c);h.position.z+=.12;h.layers.set(SOFT);x.scene.add(h);spill(x,c.clone().setZ(c.z+.4),(b.reach??5)*(x.s.painted?.spill?1.45:1),'#ff9a3c',Math.max(.45,(x.s.painted?.spill??0)*1.25))}
  const s=new THREE.BufferGeometry();s.setAttribute('position',new THREE.Float32BufferAttribute(sp,3));s.computeVertexNormals();put(x,new THREE.Mesh(s,paint({color:b.edge??shadeOf(b.bg??'#dfe3e6',.8),side:THREE.DoubleSide})));
  return m;
}
/** Pole, pipe or bar between two photo points. width in photo pixels at the first point. bands: [from, to, colour] along it. */
function post(x:Ctx,b:Any,seed:number){
  const d=b.depth,A=spot(x,b.from[0],b.from[1],d),B=spot(x,b.to[0],b.to[1],b.depth2??d),l=A.distanceTo(B),R=metre(x,b.width/2,d),c=mk(128,Math.min(2048,Math.max(64,l*x.pc.F/d*4))),g=c.getContext('2d')!,H=c.height,r=rng(seed);
  g.fillStyle=b.color??'#59606c';g.fillRect(0,0,128,H);for(const [u,v,k] of b.bands??[]){g.fillStyle=k;g.fillRect(0,u*H,128,(v-u)*H)}dirt(g,128,H,r,.6);if(b.grain)for(let i=0;i<90*b.grain;i++){g.globalAlpha=.14+.3*r();g.fillStyle=r()<.62?shadeOf(b.color,.45):shadeOf(b.color,1.5);g.fillRect(r()*128,r()*H,1+r()*2.4,H*(.05+.3*r()))}g.globalAlpha=1;
  for(const [u] of b.bands??[])for(let i=0;i<5;i++){g.fillStyle='rgba(36,30,40,.35)';g.fillRect(r()*128,u*H,2+r()*5,2+r()*H*.012)}
  if(b.grime){const q=g.createLinearGradient(0,H*.55,0,H);q.addColorStop(0,'rgba(58,46,48,0)');q.addColorStop(1,`rgba(58,46,48,${.62*b.grime})`);g.fillStyle=q;g.fillRect(0,H*.55,128,H*.45);for(let i=0;i<60*b.grime;i++){g.globalAlpha=.2+.4*r();g.fillStyle=r()<.7?'#5a4c4c':'#fff8ec';const Y=H*(.1+.9*Math.sqrt(r()));g.fillRect(r()*128,Y,r()<.5?3+16*r():1+2*r(),r()<.5?1+2*r():6+H*.03*r())}g.globalAlpha=1}
  // rough: a real log. Long cracks and knots in the bark, a crooked line, bulges, and a top cut by hand
  if(b.rough){for(let i=0;i<34;i++){let X=r()*128,Y=r()*H;const L=H*(.08+.34*r());g.strokeStyle=r()<.72?shadeOf(b.color,.36):shadeOf(b.color,1.45);g.globalAlpha=.35+.4*r();g.lineWidth=.8+r()*r()*4;g.beginPath();g.moveTo(X,Y);for(let k=0;k<9;k++){X+=(r()-.5)*7;Y+=L/9;g.lineTo(X,Y)}g.stroke()}
    for(let i=0;i<3;i++){const X=r()*128,Y=H*(.1+.8*r()),z=5+r()*8;for(let k=4;k>0;k--){g.globalAlpha=.4;g.strokeStyle=shadeOf(b.color,k%2?.34:.7);g.lineWidth=2;g.beginPath();g.ellipse(X,Y,z*k/3,z*k/2.1,0,0,7);g.stroke()}}g.globalAlpha=1}
  const y=B.clone().sub(A).normalize(),o=b.rough?log(R,b.taper??1,l,b.rough,seed):b.square?new THREE.BoxGeometry(R*2,l,b.thick??R*2):new THREE.CylinderGeometry(R,R*(b.taper??1),l,22,1,!b.cap);
  const m=new THREE.Mesh(o,paint({map:texture(c),curved:!b.square,brush:.6,...(b.glow?{emissive:b.glowColor??b.color??'#59606c',emissiveIntensity:b.glow}:{})}));m.quaternion.setFromUnitVectors(new V(0,-1,0),y);m.position.copy(A).lerp(B,.5);put(x,m,b.soft);if(b.cast===false)m.castShadow=false;return m;
}
function log(R:number,taper:number,l:number,k:number,seed:number){const G=new THREE.CylinderGeometry(R,R*taper,l,26,46),p=G.attributes.position,s=seed*1.7,n=(a:number,f:number)=>Math.sin(a*f+s)*.6+Math.sin(a*f*2.3+s*2.1)*.4;
  for(let i=0;i<p.count;i++){let X=p.getX(i),Y=p.getY(i),Z=p.getZ(i);const a=Math.atan2(Z,X),v=(Y/l+.5),u=l/R*v,m=1+k*(.10*n(u,.33)+.07*Math.sin(a*2+s+u*.25)+.05*Math.sin(a*5+u*.6+s)+.03*Math.sin(a*9-u*.9));X=X*m+R*k*.34*n(u,.16);Z=Z*m+R*k*.2*n(u+4,.2);if(v>.985)Y+=R*k*(.22*Math.sin(a+s)+.1*Math.sin(a*3+s)-.12)*(Math.hypot(X,Z)>R*.2?1:.4);p.setXYZ(i,X,Y,Z)}G.computeVertexNormals();return G}
function disc(x:Ctx,b:Any){const R=metre(x,b.r,b.depth),m=new THREE.Mesh(new THREE.CylinderGeometry(R,R,b.thick??.04,44),paint({color:b.color??'#1e2333'}));m.rotation.x=Math.PI/2;m.position.copy(spot(x,b.at[0],b.at[1],b.depth));return put(x,m)}
/** Signal lamp: dark board, visor and a lens that can blink. blink: seconds for one on and off, phase 0 to 1. */
function lamp(x:Ctx,b:Any){
  const d=b.depth,p=spot(x,b.at[0],b.at[1],d),r=metre(x,b.lens,d),R=metre(x,b.board??b.lens*2,d),o=new THREE.Group(),dark=paint({color:b.color??'#1d2338',side:THREE.DoubleSide});
  const add=(g:THREE.BufferGeometry,m:THREE.Material,z:number,y=0,soft=false)=>{const q=new THREE.Mesh(g,m);q.position.set(0,y,z);q.castShadow=q.receiveShadow=true;if(soft)q.layers.set(SOFT);o.add(q);return q};
  const board=new THREE.CylinderGeometry(R,R,.03,48);board.rotateX(Math.PI/2);add(board,dark,0,b.lift??0);const lip=new THREE.TorusGeometry(R*.985,.008,8,52);add(lip,paint({color:'#343d58'}),.016,b.lift??0);
  const L=r*(b.hood??4.4),g=new THREE.CylinderGeometry(r*1.3,r*1.36,L,40,1,true,-Math.PI*.62,Math.PI*1.24);g.rotateX(-Math.PI/2);{const q=g.attributes.position;for(let i=0;i<q.count;i++){const z=q.getZ(i)/L+.5,y=q.getY(i)/(r*1.36);q.setZ(i,(z*(.42+.58*Math.max(0,y*.5+.5))-.0)*L)}g.computeVertexNormals()}   // cut back at the sides, like a cap peak
  const inner=new THREE.MeshBasicMaterial({color:'#0d1120',side:THREE.BackSide});add(g,paint({color:'#2b3350'}),.015);add(g,inner,.015);
  {const e=new THREE.TorusGeometry(r*1.33,.0045,6,40,Math.PI*1.16);e.rotateZ(-Math.PI*.08);const q=e.attributes.position;for(let i=0;i<q.count;i++)q.setZ(i,q.getZ(i)+L*(.42+.58*Math.max(0,q.getY(i)/(r*1.36)*.5+.5)));add(e,paint({color:'#59658c'}),.015)}   // the lit lip that makes the peak read
  const c=mk(256,256),q=c.getContext('2d')!,lens=q.createRadialGradient(118,104,10,128,128,128);lens.addColorStop(0,'#ffffff');lens.addColorStop(.5,'#f4e2e2');lens.addColorStop(1,'#b99');q.fillStyle=lens;q.fillRect(0,0,256,256);q.strokeStyle='rgba(60,0,10,.16)';q.lineWidth=3;for(let i=-9;i<10;i++){q.beginPath();q.moveTo(128+i*15,0);q.lineTo(128+i*15,256);q.moveTo(0,128+i*15);q.lineTo(256,128+i*15);q.stroke()}
  const off=new THREE.Color(b.off??'#6d1a24'),on=new THREE.Color(b.on??'#ff2a1c'),mat=new THREE.MeshBasicMaterial({map:texture(c)}),glass=new THREE.CircleGeometry(r,40);add(glass,mat,.03);
  const halo=new THREE.MeshBasicMaterial({map:glow(),color:b.on??'#ff2a1c',transparent:true,depthWrite:false,blending:THREE.AdditiveBlending});const h=add(new THREE.PlaneGeometry(r*6.4,r*6.4),halo,.06,0,true);h.castShadow=false;
  o.position.copy(p);o.rotation.x=-(b.tilt??0);x.scene.add(o);
  // light spill: the lamp tints metal, stone and road near it, most of all after dark
  const n=freeSpill(x),on2=new THREE.Color(b.on??'#ff2a1c'),reach=b.reach??4.4,night=.05+.95*(1-Math.min(1,LIGHT.uGlare.value));if(n>=0)LIGHT.uSpill.value[n].set(p.x,p.y,p.z+.3,reach);
  x.ticks.push(t=>{const T=b.blink??0,u=T?((t/T+(b.phase??0))%1+1)%1:0,e=.05,k=T?Math.min(1,Math.max(0,u<.5?Math.min(u/e,(.5-u)/e+1):1-(u-.5)/e)):1;mat.color.copy(off).lerp(on,k).multiplyScalar(1+.55*k);halo.opacity=(.4+.3*night)*k;if(n>=0)LIGHT.uSpillC.value[n].set(on2.r,on2.g,on2.b).multiplyScalar((b.spill??.4)*night*k)});
}
let halo_:THREE.Texture|null=null;function glow(){if(!halo_){const c=mk(128,128),g=c.getContext('2d')!,q=g.createRadialGradient(64,64,2,64,64,63);q.addColorStop(0,'rgba(255,255,255,.75)');q.addColorStop(.35,'rgba(255,255,255,.26)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,128,128);halo_=texture(c)}return halo_}
/** Wire or hose through photo points. Each point may carry its own distance. */
function cable(x:Ctx,b:Any,seed:number){
  const p=(b.points as number[][]).map(q=>spot(x,q[0],q[1],q[2]??b.depth)),R=metre(x,b.width/2,b.depth),m=put(x,new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p),Math.max(12,p.length*10),R,7),paint({color:b.color??'#4b5b85',curved:true})),true);
  m.castShadow=b.width>=3.4;   // a thin wire must not draw a line across a sign
  if(b.sway)x.ticks.push(t=>{m.position.y=b.sway*(Math.sin(t*1.3+seed)*.6+Math.sin(t*2.9+seed*2)*.25)});
}
/** Block standing on the ground: outline of its foot in photo pixels, height in metres. */
function block(x:Ctx,b:Any,seed:number){
  const p=(b.points as P2[]).map(q=>x.pc.ground(q[0],q[1])),s=new THREE.Shape(p.map(v=>new THREE.Vector2(v.x,-v.z))),g=new THREE.ExtrudeGeometry(s,{depth:b.height,bevelEnabled:true,bevelSize:.012,bevelThickness:.012,bevelSegments:1});g.rotateX(-Math.PI/2);
  const c=mk(512,512),q=c.getContext('2d')!,r=rng(seed);q.fillStyle=b.color??'#a9a7a2';q.fillRect(0,0,512,512);dirt(q,512,512,r,5);const t=texture(c,true);t.repeat.set(1.4,1.4);put(x,new THREE.Mesh(g,paint({map:t,wear:false})));
}
/** Railway rail between two ground points: foot, web and a bright worn head. */
function rail(x:Ctx,b:Any){
  const A=x.pc.ground(b.from[0],b.from[1]),B=x.pc.ground(b.to[0],b.to[1]),l=A.distanceTo(B),yaw=-Math.atan2(B.z-A.z,B.x-A.x),h=b.height??.15,o=new THREE.Group();
  const bar=(w:number,t:number,y:number,m:THREE.Material)=>{const k=new THREE.Mesh(new THREE.BoxGeometry(l,t,w),m);k.position.y=y;k.castShadow=k.receiveShadow=true;o.add(k)};
  const rust=paint({color:b.color??'#6d4638'}),steel=paint({color:b.head??'#c4ccd6'});if(h>.05){bar(.14,.02,.01,rust);bar(.03,h-.03,h/2,rust);bar(.07,.035,h-.03,rust)}bar(b.wide??.05,.012,h-.006,steel);o.position.copy(A).lerp(B,.5);o.rotation.y=yaw;x.scene.add(o);
}
const inside=(p:THREE.Vector3[],a:number,b:number)=>{let k=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const A=p[i],B=p[j];if((A.z>b)!==(B.z>b)&&a<(B.x-A.x)*(b-A.z)/(B.z-A.z)+A.x)k=!k}return k};
/** Loose stones inside an outline on the ground. */
function stones(x:Ctx,b:Any,seed:number){
  const p=(b.points as P2[]).map(q=>x.pc.ground(q[0],q[1])),box=new THREE.Box2().setFromPoints(p.map(v=>new THREE.Vector2(v.x,v.z))),r=rng(seed),N=b.count??1500,im=new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1,0),paint({color:'#fff',brush:.4}),N),m=new THREE.Matrix4(),c=new THREE.Color(),C=b.colors??['#7d6152','#a08470','#c2ab95'];let n=0;
  for(let k=0;n<N&&k<N*30;k++){const a=box.min.x+r()*(box.max.x-box.min.x),z=box.min.y+r()*(box.max.y-box.min.y);if(!inside(p,a,z))continue;const s=(b.size??.035)*(.5+r());m.makeRotationFromEuler(new THREE.Euler(r()*6,r()*6,r()*6));m.scale(new V(s*(1+.5*r()),s*.8,s));m.setPosition(a,s*.35+r()*(b.heap??.03),z);im.setMatrixAt(n,m);im.setColorAt(n++,c.set(mixc(C[(r()*C.length)|0],C[(r()*C.length)|0],r())))}
  im.count=n;im.castShadow=im.receiveShadow=true;im.layers.set(b.ink?0:SOFT);x.scene.add(im);
}
/** Weeds: curved blades that bend from the root, lighter toward the tip. */
function grass(x:Ctx,b:Any,seed:number){
  const o=x.pc.ground(b.at[0],b.at[1]),d=-o.z,rx=metre(x,b.r,d),r=rng(seed),pos:number[]=[],col:number[]=[],bend:number[]=[],nor:number[]=[],C=new THREE.Color(),tone=((b.tones??['#33603a','#6c9a3f','#c3d673']) as string[]).map(c=>x.s.day?natural(c):c);
  for(let i=0;i<(b.count??160);i++){const a=r()*6.283,q=Math.sqrt(r()),X=o.x+Math.cos(a)*rx*q,Z=o.z+Math.sin(a)*rx*.45*q,h=(b.height??.22)*(.35+.75*r())*(1.15-.55*q),w=h*(.035+.045*r())+.003,lean=(Math.cos(a)*q*.55+(r()-.5)*.6)*h,ph=r()*6,k=r();
    const P=(u:number)=>[X+lean*u*u,h*u*(1-.22*u*Math.abs(lean)/h),Z] as [number,number,number],seg=4;
    for(let j=0;j<seg;j++){const u=j/seg,v=(j+1)/seg,A=P(u),B=P(v),wa=w*(1-u*u),wb=w*(1-v*v);for(const [p,s,t] of [[A,-wa,u],[A,wa,u],[B,wb,v],[A,-wa,u],[B,wb,v],[B,-wb,v]] as [number[],number,number][]){pos.push(p[0]+s,p[1],p[2]);bend.push(t*t*h,ph);nor.push(0,.72,.69);C.set(t<.5?mixc(tone[0],tone[1],t*2):mixc(tone[1],tone[2],(t-.5)*2*k));col.push(C.r,C.g,C.b)}}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.setAttribute('aBend',new THREE.Float32BufferAttribute(bend,2));
  const m=paint({vertexColors:true,side:THREE.DoubleSide,brush:.3}),base=m.onBeforeCompile,time={value:0};m.onBeforeCompile=(s,q)=>{base.call(m,s,q);s.uniforms.uT=time;s.vertexShader='attribute vec2 aBend;uniform float uT;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed.x+=aBend.x*(.16+.2*sin(uT*1.7+position.x*1.3)+.1*sin(uT*4.3+aBend.y));')};m.customProgramCacheKey=()=>'blade';
  const e=new THREE.Mesh(g,m);e.receiveShadow=true;e.layers.set(SOFT);x.scene.add(e);x.ticks.push(t=>{time.value=t*(x.s.wind??.8)/.8});const u=contact(rx*2.3,rx*1.1,.5);u.position.set(o.x,.012,o.z);x.scene.add(u);
}
/** Open wire mesh between fence posts. */
function net(x:Ctx,b:Any){
  const c=mk(128,128),g=c.getContext('2d')!;g.strokeStyle=b.color??'#e6ecf1';g.lineWidth=7;for(let i=-1;i<2;i++){g.beginPath();g.moveTo(i*128,0);g.lineTo(i*128+128,128);g.moveTo(i*128+128,0);g.lineTo(i*128,128);g.stroke()}
  const P=(b.quad as P2[]).map(p=>spot(x,p[0],p[1],b.depth)),t=texture(c,true),w=P[0].distanceTo(P[1]),h=P[0].distanceTo(P[3]),k=b.cell??.12,o=new THREE.BufferGeometry();o.setAttribute('position',new THREE.Float32BufferAttribute([P[3],P[2],P[1],P[3],P[1],P[0]].flatMap(v=>v.toArray()),3));o.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,w/k,0,w/k,h/k,0,0,w/k,h/k,0,h/k],2));
  const m=new THREE.Mesh(o,new THREE.MeshBasicMaterial({map:t,transparent:true,opacity:b.alpha??.55,depthWrite:false,side:THREE.DoubleSide}));m.renderOrder=2;m.layers.set(SOFT);x.scene.add(m);
}
/** A far strip of sea with drifting painted glints. top is the horizon row of the photo. */
export function sea(x:Ctx){
  const s=x.s.sea;if(!s)return;const d=s.depth??60,W=x.pc.w,P=[[-W*.6,s.bottom],[W*1.6,s.bottom],[W*1.6,s.top],[-W*.6,s.top]].map(p=>spot(x,p[0],p[1],d)),g=new THREE.BufferGeometry(),time={value:0};
  g.setAttribute('position',new THREE.Float32BufferAttribute([0,1,2,0,2,3].flatMap(i=>P[i].toArray()),3));g.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,1,0,1,1,0,0,1,1,0,1],2));
  const C=(c:string)=>({value:new THREE.Color(c)}),m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:{uT:time,uFar:C(s.far??'#7fb9e0'),uNear:C(s.near??'#3f86c2'),uGlint:C(s.glint??'#f4fbff'),uLit:LIGHT.uLit},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`varying vec2 v;uniform float uT;uniform vec3 uFar,uNear,uGlint,uLit;float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
    void main(){float y=1.-v.y,T=floor(uT*8.)/8.;vec3 c=mix(uFar,uNear,smoothstep(0.,.8,y));c*=.95+.1*n(vec2(v.x*30.+T*.1,y*9.));float r=mix(260.,90.,y),k=n(vec2(v.x*r+T*.8,y*26.-T*.5));c=mix(c,uGlint,smoothstep(.74,.82,k)*(.25+.6*n(vec2(v.x*9.,T*1.2))));gl_FragColor=vec4(c*uLit,1.);}`}));
  m.layers.set(SOFT);x.scene.add(m);x.ticks.push(t=>{time.value=t});
}
const KIND:Record<string,(x:Ctx,b:Any,seed:number)=>void>={panel,post,disc,lamp,cable,block,rail,stones,grass,net,bank,meadow,mountain,...METRIC,...SCENERY,...STRUCTURES,...WINTER,...MASONRY};
export function builds(x:Ctx){sea(x);terrain(x);(x.s.builds??[]).forEach((b:Any,i:number)=>{if(!KIND[b.type])throw Error('Unknown build '+b.type+'. Use '+Object.keys(KIND).join(', '));if(b.when==='day'&&!x.s.day)return;(x.s.day&&DAY[b.type]||KIND[b.type])(x,b,i*17+3)})}
/** By daylight plants use the sculpted painters. Dusk and night keep the first set. */
const DAY:Record<string,(x:Ctx,b:Any,seed:number)=>void>={bank:day.bank,meadow:day.meadow,mountain:day.mountain};
