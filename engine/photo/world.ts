// A photo rebuilt as a small painted set. Everything is placed by its position in the photo.
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {C2,contactTexture,LIGHT,mixc,mk,P2,paint,PhotoCamera,rng,shadeOf,SOFT,texture} from './util';
import {heaped,sculpt,torn} from './clouds';
import {drawSign,facade,Sign,TOWN,Wall} from './facades';
import {photoTree,PhotoTreeSpec} from './tree';

export type Tick=(t:number)=>void;
export type Ctx={s:any;pc:PhotoCamera;scene:THREE.Scene;ticks:Tick[];screen:number;blocks:Map<string,{pts:THREE.Vector3[];h:number}>;sun:THREE.Vector3;cam:THREE.PerspectiveCamera};
const V=THREE.Vector3;
function add(x:Ctx,o:THREE.Mesh,cast=true,receive=true){o.castShadow=cast;o.receiveShadow=receive;x.scene.add(o);return o}

/** One painted wall, with its lamps when the hour calls for them. */
function wallPaint(wall:Wall,w:number,h:number,seed:number,quality=26,o:Parameters<typeof paint>[0]={}){const c=facade(wall,w,h,seed,quality),e=(c as any).lamps;return paint({map:texture(c),...(e?{emissive:'#ffffff',emissiveMap:texture(e),emissiveIntensity:TOWN.rooms}:{}),...o})}

// ---------- sky ----------
/** Gradient and clouds are given in photo pixels. The painted sky is wider than the frame so a camera move stays covered. */
export function sky(x:Ctx){
  const k=x.s.sky,r=rng(x.s.seed??3),far=5200,W=x.pc.w,hz=x.s.photo.horizon,y0=-hz*.7-40,y1=hz*1.04+6,x0=-W*.45,x1=W*1.45,z=new V(0,0,-far);
  const top=x.pc.heightAt(z,y0),bottom=x.pc.heightAt(z,y1),wide=(x1-x0)/x.pc.F*far*Math.cos(x.pc.p),q=Math.min(3.2,4096/(x1-x0));
  const plane=(c:HTMLCanvasElement,order:number,push:number)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(wide,top-bottom,k.exact?48:1,k.exact?48:1),new THREE.MeshBasicMaterial({map:texture(c),fog:false,depthWrite:false,transparent:order>-10}));m.position.set(0,(top+bottom)/2,-far+push);
    // exact: every photo row lands on its own row, also when the camera looks up or down
    if(k.exact){const P=m.geometry.attributes.position,U=m.geometry.attributes.uv,d=far-push,cp=Math.cos(x.pc.p),sp=Math.sin(x.pc.p),sg=Math.sign(x.pc.heightAt(z,x.pc.h/2)-x.s.photo.eye)||1;for(let i=0;i<P.count;i++){const X=x0+U.getX(i)*(x1-x0),Y=y1-U.getY(i)*(y1-y0),a=(X-W/2)/x.pc.F,b=(x.pc.h/2-Y)/x.pc.F,s=Math.abs(sp)*sg,dz=cp-b*s;P.setXYZ(i,a/dz*d,(b*cp+s)/dz*d+x.s.photo.eye-(top+bottom)/2,0)}P.needsUpdate=true;m.geometry.computeBoundingSphere()}
    m.renderOrder=order;m.layers.set(SOFT);x.scene.add(m);return m};
  const c=mk(2048,1024),g=c.getContext('2d')!,wash=g.createLinearGradient(0,1024*(0-y0)/(y1-y0),0,1024*(hz-y0)/(y1-y0));
  (k.stops as [number,string][]).forEach(([a,b])=>wash.addColorStop(a,b));g.fillStyle=wash;g.fillRect(0,0,2048,1024);
  for(let i=0;i<1500;i++){const y=r()*1024,l=60+r()*260;g.globalAlpha=.008+.012*r();g.fillStyle=r()<.55?'#ffffff':mixc((k.stops as [number,string][])[0][1],'#1d5fae',.35);g.beginPath();g.ellipse(r()*2048,y,l,6+r()*22,(r()-.5)*.16,0,7);g.fill()}g.globalAlpha=1;plane(c,-10,0);   // dry brush, so the sky is never a plain gradient
  if(!k.clouds?.length)return;
  const cc=mk((x1-x0)*q,(y1-y0)*q),b=cc.getContext('2d')!;b.scale(q,q);b.translate(-x0,-y0);
  for(const [cx,cy,L,T,a,s,kind,lobes] of k.clouds){ // photo x, photo y, half length, thickness, angle, strength, kind
    b.save();b.translate(cx,cy);b.rotate(a);
    if(kind==='puff'){heaped(b,0,0,L,T,cx+cy,k.lit??'#fbfdff',k.shade??'#a9c4e2',s,x.sun.x<0?-.7:.7);
    }else if(kind==='sculpt'){sculpt(b,lobes,cx+cy+1,k.lit??'#fffaf0',k.mid??mixc(k.lit??'#fffaf0',k.shade??'#a9c4e2',.45),k.shade??'#a9c4e2',s,x.sun.x<0?-.6:.6,Math.min(q,1.8));
    }else if(kind==='soft'){b.filter=`blur(${Math.max(1.5,T*.06)*q}px)`;torn(b,0,0,L,T,cx+cy,k.lit??'#ffffff',k.shade??'#a9c4e2',s,x.sun.x<0?-.7:.7,Math.min(q,1.4));b.filter='none';   // hazy cloud: the torn painter seen through damp air
    }else if(kind==='torn'){torn(b,0,0,L,T,cx+cy,k.lit??'#ffffff',k.shade??'#a9c4e2',s,x.sun.x<0?-.7:.7,q);
    }else{ // drawn-out ice cloud: many fine strokes, thicker in the middle, feathered ends
      const n=Math.round(90+L*T*.05);
      for(let i=0;i<n;i++){const u=(r()+r()-1),env=Math.pow(1-Math.abs(u),.7),len=L*(.06+.2*r()),y=(r()+r()+r()-1.5)*.7*T*env+Math.sin(u*5+cx)*T*.35;b.globalAlpha=s*(.03+.09*r());b.fillStyle=k.lit??'#ffffff';b.beginPath();b.ellipse(u*L,y,len,.5+r()*T*.1,(r()-.5)*.12,0,7);b.fill()}
    }
    b.restore();
  }
  const cloud=plane(cc,-9,40);x.ticks.push(t=>{cloud.position.x=t*(k.drift??7)});
}

// ---------- ground ----------
function pattern(kind:string,color:string,seed:number){
  const c=mk(1024,1024),g=c.getContext('2d')!,r=rng(seed+5);g.fillStyle=color;g.fillRect(0,0,1024,1024);
  if(kind==='pavers'){const w=64,h=32;for(let y=0;y<1024;y+=h)for(let q=-1;q<17;q++){const o=(y/h%2)*w/2;g.fillStyle=shadeOf(color,.86+.26*r());g.fillRect(q*w+o+1,y+1,w-2,h-2)}for(let i=0;i<40;i++){g.globalAlpha=.12;g.fillStyle='#8a5b52';g.fillRect(r()*1024,((r()*32)|0)*32,64*(1+(r()*4|0)),32)}}
  else{for(let i=0;i<26000;i++){g.globalAlpha=.1+.16*r();g.fillStyle=r()<.55?shadeOf(color,.62):shadeOf(color,1.4);const z=.6+r()*1.5;g.fillRect(r()*1024,r()*1024,z,z)}for(let i=0;i<5200;i++){g.globalAlpha=.03+.05*r();g.fillStyle=r()<.5?shadeOf(color,.7):shadeOf(color,1.25);const z=r()*r()*20;g.beginPath();g.ellipse(r()*1024,r()*1024,z*2+1,z*.5+1,r()*3,0,7);g.fill()}
    for(let i=0;i<9;i++){g.globalAlpha=.16;g.strokeStyle='#18223a';g.lineWidth=1.5;g.beginPath();let a=r()*1024,b=r()*1024;g.moveTo(a,b);for(let j=0;j<9;j++){a+=(r()-.5)*150;b+=r()*70;g.lineTo(a,b)}g.stroke()}}
  g.globalAlpha=1;return texture(c,true);
}
const near=(x:Ctx,p:P2,l=0)=>x.pc.ground(p[0],p[1],l);
/** One painted map of everything that dirties the ground: tyre lanes, tar seams, manholes, gutter dirt, and the dark
 *  band where walls and kerbs meet it. Positions are photo pixels, like the rest of the scene. */
function wearMap(x:Ctx){
  const S=4096,W=x.s.ground.wear??{},r=rng((x.s.seed??3)+77),zn=near(x,[x.pc.w/2,x.pc.h]).z*.82,zf=zn*(W.reach??4.6),wide=Math.abs(zf-zn),rect=new THREE.Vector4(-wide/2,zf,wide,wide),k=S/wide,small=wide<20?wide/160:1;   // blots are sized for a street; a close view needs small ones
 
  const c=mk(S,S),g=c.getContext('2d')!,soft=mk(S,S),f=soft.getContext('2d')!,X=(p:THREE.Vector3)=>(p.x-rect.x)*k,Z=(p:THREE.Vector3)=>(p.z-rect.y)*k;
  const line=(q:C2,p:THREE.Vector3[],w:number,col:string,close=false)=>{q.strokeStyle=col;q.lineWidth=w*k;q.lineJoin=q.lineCap='round';q.beginPath();p.forEach((v,i)=>q[i?'lineTo':'moveTo'](X(v),Z(v)));if(close)q.closePath();q.stroke()};
  const shift=(p:THREE.Vector3[],d:number)=>p.map((v,i)=>{const a=p[Math.max(0,i-1)],b=p[Math.min(p.length-1,i+1)],n=b.clone().sub(a).setY(0).normalize();return new V(v.x-n.z*d,0,v.z+n.x*d)});
  g.fillStyle='#fff';g.fillRect(0,0,S,S);
  for(let i=0;i<420;i++){f.fillStyle=r()<.6?`rgba(20,28,58,${(.03+.05*r())*(W.soil??1)})`:'rgba(255,246,224,.0)';f.beginPath();f.ellipse(r()*S,r()*S,(2+r()*9)*k*small,(1+r()*4)*k*small,r()*3,0,7);f.fill()}
  const tracks=(W.tracks??[]).map((t:P2[])=>smooth(t.map(p=>near(x,p))));
  for(const t of tracks)for(let j=0;j<5;j++){const o=(r()-.5)*1.3;for(const s of [-.82,.82])line(f,shift(t,o+s),.34+.3*r(),`rgba(12,18,44,${.05+.04*r()})`)}
  for(const a of x.s.ground.areas??[])if(a.raise){const p=smooth((a.points as P2[]).map(q=>near(x,q)));line(f,p,1.5,'rgba(14,20,50,.5)');line(f,p,.55,'rgba(10,14,40,.6)')}
  for(const b of x.s.buildings??[]){const p=(b.front as P2[]).map(q=>near(x,q));line(f,p,8,'rgba(14,20,54,.34)');line(f,p,4.4,'rgba(12,16,46,.55)');line(f,p,2.2,'rgba(10,14,40,.7)')}
  for(const q of x.s.cylinders??[]){const a=near(x,q.at),R=near(x,[q.at[0]+q.radius,q.at[1]]).distanceTo(a),d=a.clone().normalize().multiplyScalar(R).add(a);f.strokeStyle='rgba(12,16,46,.7)';f.lineWidth=3.4*k;f.beginPath();f.arc(X(d),Z(d),R*k,0,7);f.stroke()}
  for(const t of tracks){for(const d of [2.3,-2.5])if(r()<.5){const q=shift(t,d+(r()-.5)*.4),i=(r()*q.length*.5)|0;line(g,q.slice(i,i+Math.max(4,(q.length*.3)|0)),.06,'rgba(16,20,42,.42)')}} // sealed joints beside the lanes
  for(let i=0;i<(W.cracks??Math.round(wide/7));i++){const p=[new V(rect.x+r()*wide,0,rect.y+wide*(.45+.55*r()))];let a=r()*6.283;for(let j=0;j<7+r()*9;j++){a+=(r()-.5)*1.1;p.push(p[p.length-1].clone().add(new V(Math.cos(a),0,Math.sin(a)).multiplyScalar(Math.min(1,wide/160)*(.5+1.1*r()))))}line(g,p,.035+.05*r(),`rgba(16,20,44,${.4+.35*r()})`)}
  for(const q of W.patches??[]){const p=(q as P2[]).map(v=>near(x,v));g.fillStyle='rgba(18,24,52,.2)';g.beginPath();p.forEach((v,i)=>g[i?'lineTo':'moveTo'](X(v),Z(v)));g.fill();line(g,p,.1,'rgba(14,18,42,.6)',true)}
  for(const q of W.manholes??[]){const p=near(x,q);g.save();g.translate(X(p),Z(p));g.fillStyle='rgba(26,30,48,.62)';g.beginPath();g.arc(0,0,.5*k,0,7);g.fill();g.strokeStyle='rgba(225,228,232,.75)';g.lineWidth=.05*k;g.beginPath();g.arc(0,0,.4*k,0,7);g.stroke();for(let i=-2;i<=2;i++){g.beginPath();g.moveTo(-.3*k,i*.13*k);g.lineTo(.3*k,i*.13*k);g.stroke()}g.restore()}
  // paving stones do not crack like asphalt: wipe the road marks off every pavement, then lay the soft dirt over all
  for(const a of x.s.ground.areas??[])if(a.raise){const p=(a.points as P2[]).map(v=>near(x,v));g.fillStyle='#fff';g.beginPath();p.forEach((v,i)=>g[i?'lineTo':'moveTo'](X(v),Z(v)));g.fill()}
  g.filter=`blur(${Math.max(2,.22*k)}px)`;g.drawImage(soft,0,0);g.filter='none';
  const t=texture(c);t.colorSpace=THREE.NoColorSpace;LIGHT.uWear.value=t;LIGHT.uRect.value.copy(rect);
}
function flat(pts:THREE.Vector3[],y:number,tile=8){
  const s=new THREE.Shape(pts.map(p=>new THREE.Vector2(p.x,-p.z)));const g=new THREE.ShapeGeometry(s);g.rotateX(-Math.PI/2);g.translate(0,y,0);
  const p=g.attributes.position,uv=g.attributes.uv;for(let i=0;i<p.count;i++)uv.setXY(i,p.getX(i)/tile,p.getZ(i)/tile);return g;
}
function ribbon(pts:THREE.Vector3[],w:number,y:number){
  const pos:number[]=[],idx:number[]=[];pts.forEach((p,i)=>{const a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)],d=b.clone().sub(a).setY(0).normalize();pos.push(p.x-d.z*w/2,y,p.z+d.x*w/2,p.x+d.z*w/2,y,p.z-d.x*w/2);if(i)idx.push(2*i-2,2*i,2*i-1,2*i,2*i+1,2*i-1)});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();g.setAttribute('aEdge',new THREE.Float32BufferAttribute(pts.flatMap(()=>[-w/2,0,w/2,99,w/2,0,w/2,99]),4));
  const n=g.attributes.normal;for(let i=0;i<n.count;i++)n.setXYZ(i,0,1,0);return g;
}
/** One painted bar, with its own edge distances so the paint can chip from the outside in. */
function bar(P:THREE.Vector3[],y:number){
  const w=(P[0].distanceTo(P[1])+P[3].distanceTo(P[2]))/4,l=(P[0].distanceTo(P[3])+P[1].distanceTo(P[2]))/4,E=[[-w,-l],[w,-l],[w,l],[-w,l]];
  const up=(P[1].z-P[0].z)*(P[2].x-P[0].x)-(P[1].x-P[0].x)*(P[2].z-P[0].z)>0,o=up?[0,1,2,0,2,3]:[0,2,1,0,3,2],g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(o.flatMap(i=>[P[i].x,y,P[i].z]),3));g.setAttribute('normal',new THREE.Float32BufferAttribute(o.flatMap(()=>[0,1,0]),3));g.setAttribute('uv',new THREE.Float32BufferAttribute(o.flatMap(()=>[0,0]),2));g.setAttribute('aEdge',new THREE.Float32BufferAttribute(o.flatMap(i=>[E[i][0],E[i][1],w,l]),4));return g;
}
const smooth=(p:THREE.Vector3[])=>p.length<3?p:new THREE.CatmullRomCurve3(p,false,'catmullrom',.4).getPoints(p.length*7);
export function ground(x:Ctx){
  const G=x.s.ground,low=G.lift??1;if(G.none)return;let lift=.02*low;wearMap(x);
  const base=new THREE.Mesh(new THREE.PlaneGeometry(9000,9000),paint({color:G.far??'#8f9aa6'}));base.rotation.x=-Math.PI/2;base.position.y=-.12;add(x,base,false);
  const road=new THREE.Mesh(new THREE.PlaneGeometry(420,420),paint({map:pattern('asphalt',G.road??'#7f8589',1),wear:true}));(road.material as any).map.repeat.set(24,24);road.rotation.x=-Math.PI/2;road.position.set(0,0,-150);add(x,road,false);
  const mats=new Map<string,THREE.Material>();
  for(const a of G.areas??[]){
    const kind=a.kind??'pavers',key=kind+a.color+(a.tile??'');if(!mats.has(key))mats.set(key,paint({map:pattern(kind,a.color,mats.size+7),side:THREE.DoubleSide,wear:true}));
    const pts=(a.points as P2[]).map(p=>near(x,p,a.raise??0)),y=(a.raise??0)+(lift+=.004*low);
    add(x,new THREE.Mesh(flat(pts,y,a.tile??(kind==='pavers'?6.4:14)),mats.get(key)!),false);
    if(a.raise){const c=new THREE.Mesh(ribbon(smooth([...pts]),.42,y+.012),paint({color:'#c3c2bd',side:THREE.DoubleSide}));add(x,c,false)}
  }
  const white=worn(G.paint??'#dfe4e6',2),yellow=worn('#ffc826',3);
  const group:Record<string,THREE.BufferGeometry[]>={w:[],y:[]};
  for(const l of G.lines??[]){
    const lv=l.raise??0,pts=smooth((l.points as P2[]).map(p=>near(x,p,lv)));const y=lv+.085*low;
    if(!l.dash){group[l.color==='yellow'?'y':'w'].push(ribbon(pts,l.width??.2,y));continue}
    const a=pts[0],b=pts[pts.length-1],L=a.distanceTo(b);for(let q=0;q<L;q+=l.dash*2)group.w.push(ribbon([a.clone().lerp(b,q/L),a.clone().lerp(b,Math.min(1,(q+l.dash)/L))],l.width??.2,y));
  }
  for(const z of G.crossings??[]){
    // quad: [start of edge 1, end of edge 1, end of edge 2, start of edge 2]. Bars join edge 1 to edge 2.
    const [a,b,c,d]=(z.quad as P2[]).map(p=>near(x,p));
    for(let i=0;i<z.bars;i++){const u=i/z.bars,v=u+.5/z.bars,P=[a.clone().lerp(b,u),a.clone().lerp(b,v),d.clone().lerp(c,v),d.clone().lerp(c,u)];group.w.push(bar(P,.07))}
  }
  for(const q of G.bars??[])group.w.push(bar((q as P2[]).map(p=>near(x,p)),.07*low));
  const tidy=(g:THREE.BufferGeometry)=>{const o=g.index?g.toNonIndexed():g;const p=o.attributes.position,uv=new Float32Array(p.count*2);for(let i=0;i<p.count;i++){uv[2*i]=p.getX(i)/6;uv[2*i+1]=p.getZ(i)/6}o.setAttribute('uv',new THREE.BufferAttribute(uv,2));return o};
  if(group.w.length)add(x,new THREE.Mesh(mergeGeometries(group.w.map(tidy)),white),false);
  if(group.y.length)add(x,new THREE.Mesh(mergeGeometries(group.y.map(tidy)),yellow),false);
  for(const h of G.hedges??[]){ // clipped hedge in a planter
    const pts=(h.points as P2[]).map(p=>near(x,p)),top=h.height??.9,g=new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(p=>new THREE.Vector2(p.x,-p.z))),{depth:.35,bevelEnabled:false});g.rotateX(-Math.PI/2);add(x,new THREE.Mesh(g,paint({color:'#b9b7ae'})));
    const box=new THREE.Box2().setFromPoints(pts.map(p=>new THREE.Vector2(p.x,p.z))),r=rng(9),inside=(a:number,b:number)=>{let k=false;for(let i=0,j=pts.length-1;i<pts.length;j=i++){const A=pts[i],B=pts[j];if((A.z>b)!==(B.z>b)&&a<(B.x-A.x)*(b-A.z)/(B.z-A.z)+A.x)k=!k}return k};
    const N=(h.count??900)*3,im=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(h.leaf??.2,0),paint({color:'#fff'}),N),m=new THREE.Matrix4(),c=new THREE.Color();let n=0,guard=0;
    while(n<N&&guard++<N*60){const a=box.min.x+r()*(box.max.x-box.min.x),b=box.min.y+r()*(box.max.y-box.min.y);if(!inside(a,b))continue;const y=.35+r()*top;m.makeRotationFromEuler(new THREE.Euler(r()*3,r()*3,r()*3));m.scale(new V(.6+r(),.5+.6*r(),.6+r()));m.setPosition(a,y,b);im.setMatrixAt(n,m);im.setColorAt(n,c.set(mixc('#1f5136','#7cb04a',Math.pow(y/(top+.35),1.6)*.9*r()+.08)));n++}
    im.count=n;add(x,im as any);
  }
}
function worn(color:string,seed:number){const c=mk(1024,1024),g=c.getContext('2d')!,r=rng(seed);g.fillStyle=color;g.fillRect(0,0,1024,1024);for(let i=0;i<900;i++){g.globalAlpha=.06+.12*r();g.fillStyle=r()<.7?'#7f8698':'#fff';const z=r()*18;g.fillRect(r()*1024,r()*1024,z*3,z*.25+1)}g.globalAlpha=1;return paint({map:texture(c,true),side:THREE.DoubleSide,wear:true,chip:true})}

// ---------- buildings ----------
function wallMesh(a:THREE.Vector3,b:THREE.Vector3,h:number,u0:number,u1:number,mat:THREE.Material,y=0,h0=0){
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute([a.x,y+h0,a.z,b.x,y+h0,b.z,b.x,y+h,b.z,a.x,y+h,a.z],3));
  g.setAttribute('uv',new THREE.Float32BufferAttribute([u0,0,u1,0,u1,1,u0,1],2));g.setIndex([0,1,2,0,2,3]);g.computeVertexNormals();
  return new THREE.Mesh(g,mat);
}
/** Depth direction: away from the camera, or toward `into` when a corner building shows two streets. */
const outward=(pts:THREE.Vector3[],into?:THREE.Vector3)=>{if(into)return into.clone().sub(pts[0].clone().lerp(pts[pts.length-1],.5)).setY(0).normalize();const a=pts[0],b=pts[pts.length-1],n=new V(-(b.z-a.z),0,b.x-a.x).normalize();if(n.dot(a)<0)n.negate();return n};   // away from the camera
/** Safety rail, air conditioners with fans, a water tank, ducts and aerials. */
function roofKit(x:Ctx,ring:THREE.Vector3[],h:number,tone:string,r:()=>number,area:number){
  const mid=ring.reduce((a,p)=>a.add(p),new V()).multiplyScalar(1/ring.length),steel:THREE.BufferGeometry[]=[],unit:THREE.BufferGeometry[]=[],dark:THREE.BufferGeometry[]=[];
  const inn=ring.map(p=>p.clone().lerp(mid,.045));
  inn.forEach((a,i)=>{const b=inn[(i+1)%inn.length],l=a.distanceTo(b),yaw=-Math.atan2(b.z-a.z,b.x-a.x);for(const y of [.75,1.25]){const g=new THREE.BoxGeometry(l,.06,.06);g.rotateY(yaw);g.translate((a.x+b.x)/2,h+y,(a.z+b.z)/2);steel.push(g)}for(let q=0;q<=l;q+=1.8){const p=a.clone().lerp(b,q/l),g=new THREE.BoxGeometry(.06,1.3,.06);g.translate(p.x,h+.62,p.z);steel.push(g)}});
  const spot=()=>{const a=ring[(r()*ring.length)|0],b=ring[(r()*ring.length)|0];return a.clone().lerp(b,.25+.5*r()).lerp(mid,.18+.5*r())},n=Math.min(16,Math.max(2,Math.round(area/45)));
  for(let i=0;i<n;i++){const p=spot(),yaw=r()*.3,m=1+(r()*3|0);for(let j=0;j<m;j++){const g=new THREE.BoxGeometry(1.1,1.15,.7);g.translate(j*1.25,.25,0);g.rotateY(yaw);g.translate(p.x,h+.5,p.z);unit.push(g);const f=new THREE.CylinderGeometry(.4,.4,.05,12);f.rotateX(Math.PI/2);f.translate(j*1.25,.3,.37);f.rotateY(yaw);f.translate(p.x,h+.5,p.z);dark.push(f)}}
  if(area>150){const p=spot(),t=new THREE.CylinderGeometry(1.1,1.1,2.1,14);t.translate(p.x,h+2.1,p.z);unit.push(t);for(const [a,b] of [[-1,-1],[1,-1],[-1,1],[1,1]]){const g=new THREE.BoxGeometry(.12,1.2,.12);g.translate(p.x+a*.7,h+.5,p.z+b*.7);steel.push(g)}const q=spot(),d=new THREE.BoxGeometry(5,.5,.5);d.rotateY(r()*3);d.translate(q.x,h+.6,q.z);unit.push(d)}
  const p=spot();for(const [l,y] of [[3.4,1.7]]){const g=new THREE.BoxGeometry(.08,l,.08);g.translate(p.x,h+y,p.z);steel.push(g);for(let j=0;j<3;j++){const q=new THREE.BoxGeometry(.9-.2*j,.05,.05);q.translate(p.x,h+2.3+.4*j,p.z);steel.push(q)}}
  add(x,new THREE.Mesh(mergeGeometries(steel),paint({color:'#7d8794'})));add(x,new THREE.Mesh(mergeGeometries(unit.map(g=>g.toNonIndexed())),paint({color:mixc(tone,'#eef1f0',.55)})));add(x,new THREE.Mesh(mergeGeometries(dark),paint({color:'#2a3142'})));
}
export function buildings(x:Ctx){
  let k=0;
  for(const b of x.s.buildings??[]){
    k++;const front=(b.front as P2[]).map(p=>near(x,p));
    const h=b.height??x.pc.heightAt(front[b.topAt??0],b.top),back=outward(front,b.into&&near(x,b.into)),D=b.depth??18,wall=b.wall as Wall;
    if(b.id)x.blocks.set(b.id,{pts:front,h});
    const lens=front.map((p,i)=>i?p.distanceTo(front[i-1]):0),L=lens.reduce((a,c)=>a+c,0);
    const art=wallPaint(wall,L,h,k*31+(b.seed??0),26,{side:THREE.DoubleSide,flare:b.flare??0});let run=0;
    for(let i=1;i<front.length;i++){add(x,wallMesh(front[i-1],front[i],h,run/L,(run+lens[i])/L,art));run+=lens[i]}
    const A=front[0],Z=front[front.length-1],A2=A.clone().addScaledVector(back,D),Z2=Z.clone().addScaledVector(back,D);
    const side=wallPaint(b.side??wall,D,h,k*57,16,{side:THREE.DoubleSide,flare:(b.flare??0)*.6});
    add(x,wallMesh(A2,A,h,0,1,side));add(x,wallMesh(Z,Z2,h,0,1,side));add(x,wallMesh(Z2,A2,h,0,1,side));
    const ring=[...front,Z2,A2],roofCol=b.roof??'#b9bcbc';
    const roof=new THREE.Mesh(flat(ring,h-.35,9),paint({map:pattern('asphalt',roofCol,k),side:THREE.DoubleSide}));add(x,roof);
    const r=rng(k*7),mid=ring.reduce((a,p)=>a.add(p),new V()).multiplyScalar(1/ring.length);
    const parts:THREE.BufferGeometry[]=[];
    const boxAt=(u:number,v:number,w:number,hh:number,d:number,yaw=0)=>{const base=A.clone().lerp(Z,u).addScaledVector(back,D*v);base.lerp(mid,.12);const g=new THREE.BoxGeometry(w,hh,d);g.rotateY(Math.atan2(back.x,back.z)+yaw);g.translate(base.x,h+hh/2-.35,base.z);parts.push(g.toNonIndexed())};
    if(b.clutter!==0){const n=Math.round((b.clutter??1)*Math.min(26,L*D/22));for(let i=0;i<n;i++)boxAt(.08+.84*r(),.1+.8*r(),.8+1.9*r(),.6+1.4*r(),.8+1.6*r());if(L>9&&!b.flat)boxAt(.25+.5*r(),.62,Math.min(6,L*.3),3.1,Math.min(6,D*.3))}
    if(parts.length)add(x,new THREE.Mesh(mergeGeometries(parts),paint({color:shadeOf(roofCol,1.12)})));
    if(!b.gable&&!b.flat&&(b.roofs??x.s.roofs)!=='none')roofKit(x,ring,h,roofCol,r,(b.roofs??x.s.roofs)==='light'?L*D*.3:L*D);
    // a parapet lip catches the light along every roof edge
    for(let i=1;i<front.length;i++){const lip=new THREE.Mesh(new THREE.BoxGeometry(front[i].distanceTo(front[i-1]),.7,.35),paint({color:shadeOf(wall.color??'#d9d8d2',1.1)}));lip.position.copy(front[i]).lerp(front[i-1],.5).setY(h);lip.rotation.y=-Math.atan2(front[i].z-front[i-1].z,front[i].x-front[i-1].x);add(x,lip)}
    if(b.gable){const g=new THREE.BufferGeometry(),o=.7,rise=b.gable,a=A.clone().addScaledVector(back,-o),z=Z.clone().addScaledVector(back,-o),a2=A2.clone().addScaledVector(back,o),z2=Z2.clone().addScaledVector(back,o),m1=a.clone().lerp(a2,.5),m2=z.clone().lerp(z2,.5),q=(p:THREE.Vector3,y:number)=>[p.x,y,p.z];
      g.setAttribute('position',new THREE.Float32BufferAttribute([...q(a,h-.3),...q(z,h-.3),...q(m2,h+rise),...q(a,h-.3),...q(m2,h+rise),...q(m1,h+rise),...q(z2,h-.3),...q(a2,h-.3),...q(m1,h+rise),...q(z2,h-.3),...q(m1,h+rise),...q(m2,h+rise)],3));g.setAttribute('uv',new THREE.Float32BufferAttribute([0,0,4,0,4,2,0,0,4,2,0,2,0,0,4,0,4,2,0,0,4,2,0,2],2));g.computeVertexNormals();
      const t=mk(256,256),gg=t.getContext('2d')!;gg.fillStyle=roofCol;gg.fillRect(0,0,256,256);for(let yy=0;yy<256;yy+=32)for(let xx=0;xx<256;xx+=32){gg.fillStyle=shadeOf(roofCol,.8+.35*r());gg.beginPath();gg.ellipse(xx+16,yy+10,16,20,0,0,7);gg.fill();gg.fillStyle='rgba(20,30,60,.35)';gg.fillRect(xx,yy+28,32,4)}
      add(x,new THREE.Mesh(g,paint({map:texture(t,true),side:THREE.DoubleSide})));
      for(const [p1,p2,p3] of [[A,A2,m1],[Z,Z2,m2]]){const t2=new THREE.BufferGeometry();t2.setAttribute('position',new THREE.Float32BufferAttribute([...q(p1,h-.3),...q(p2,h-.3),...q(p3,h+rise-.2)],3));t2.computeVertexNormals();add(x,new THREE.Mesh(t2,paint({color:wall.color,side:THREE.DoubleSide})))}}
  }
  for(const c of x.s.cylinders??[]){
    k++;const g0=near(x,c.at),edge=near(x,[c.at[0]+c.radius,c.at[1]]),R=edge.distanceTo(g0),ctr=g0.clone().add(g0.clone().setY(0).normalize().multiplyScalar(R)),h=x.pc.heightAt(g0,c.top);
    const g=new THREE.CylinderGeometry(R,R,h,56,1,true);g.translate(0,h/2,0);const m=new THREE.Mesh(g,wallPaint(c.wall,2*Math.PI*R,h,k*31,26,{side:THREE.DoubleSide,curved:true}));for(const y of c.rings??[]){const Y=x.pc.heightAt(g0,y),b=new THREE.Mesh(new THREE.CylinderGeometry(R+.3,R+.3,.55,56),paint({color:shadeOf(c.wall.color,.8),curved:true}));b.position.copy(ctr).setY(Y);add(x,b)}m.position.copy(ctr);add(x,m);
    const cap=new THREE.Mesh(new THREE.CylinderGeometry(R*1.02,R*1.02,.9,56),paint({color:shadeOf(c.wall.color,1.05)}));cap.position.copy(ctr).setY(h);add(x,cap);
    if(c.id)x.blocks.set(c.id,{pts:[g0.clone().add(new V(-R,0,0)),g0.clone().add(new V(R,0,0))],h});
    for(const s of c.signs??[]){ // wrapped on the curve
      const y0=x.pc.heightAt(g0,s.rect[3]),y1=x.pc.heightAt(g0,s.rect[1]),ux=(v:number)=>Math.asin(Math.max(-.98,Math.min(.98,(v-c.at[0])/c.radius))),a0=ux(s.rect[0]),a1=ux(s.rect[2]);
      const toCam=Math.atan2(-ctr.x,-ctr.z),sg=new THREE.CylinderGeometry(R+.15,R+.15,y1-y0,24,1,true,toCam+a0,a1-a0),art=mk((a1-a0)*R*40,(y1-y0)*40);drawSign(art,s,0);
      const sm=new THREE.Mesh(sg,paint({map:texture(art),side:THREE.DoubleSide,transparent:!!s.clear,curved:true}));sm.position.copy(ctr).setY((y0+y1)/2);add(x,sm,false);
    }
  }
}

/** Signs are measured in the photo and pinned to a wall, or to a rooftop frame on the same plane. */
export function signs(x:Ctx){
  for(const s of x.s.signs??[]){
    let a:THREE.Vector3,b:THREE.Vector3;
    if(s.on){const w=x.blocks.get(s.on);if(!w)throw Error('Unknown building '+s.on);const f=s.face??0;a=w.pts[f];b=w.pts[f+1]}else{a=near(x,s.plane[0]);b=near(x,s.plane[1])}
    const [x0,y0,x1,y1]=s.rect,push=s.push??.3,xm=(x0+x1)/2,ym=(y0+y1)/2;
    const L=x.pc.onWall(x0,ym,a,b,push),R=x.pc.onWall(x1,ym,a,b,push),T=x.pc.onWall(xm,y0,a,b,push),B=x.pc.onWall(xm,y1,a,b,push);
    const w=L.distanceTo(R),h=T.y-B.y,ctr=L.clone().lerp(R,.5).setY((T.y+B.y)/2);
    if(!(w>0&&h>0&&w<400))throw Error('Sign does not land on its wall: '+(s.text??s.rect));
    const q=Math.min(56,1800/w,1800/h),c=mk(w*q,h*q);drawSign(c,s,0);
    const along=R.clone().sub(L).normalize(),lit=-along.z*x.sun.x+along.x*x.sun.z>.12;   // a sign the sun already reaches needs no light of its own
    const tex=texture(c),glow=Math.max(x.s.signGlow??0,s.glow??(['screen','flow'].includes(s.style)?.5:lit?0:.42));
    const face=paint({map:tex,emissive:'#ffffff',emissiveMap:tex,emissiveIntensity:glow}),edge=paint({color:s.frame??'#3f4a5c'});
    const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,s.thick??.5),[edge,edge,edge,edge,face,edge]);
    m.position.copy(ctr);m.rotation.y=-Math.atan2(R.z-L.z,R.x-L.x);add(x,m);
    // dark metal bezel standing proud of the face, with a service lip along the foot of the big ones
    const e=Math.max(.09,Math.min(.38,Math.min(w,h)*.045)),t0=(s.thick??.5)/2,rim=[[w+2*e,e,0,h/2+e/2],[w+2*e,e,0,-h/2-e/2],[e,h,-w/2-e/2,0],[e,h,w/2+e/2,0]].map(([a,b,c2,d])=>{const g=new THREE.BoxGeometry(a,b,t0*2+Math.min(.3,e));g.translate(c2,d,Math.min(.08,e*.4));return g});
    if(w>5){const g=new THREE.BoxGeometry(w*.98,.12,1);g.translate(0,-h/2-e-.1,.35);rim.push(g);for(let q=-w/2+.6;q<w/2;q+=2.4){const l=new THREE.BoxGeometry(.18,.16,.5);l.translate(q,-h/2-e+.06,.75);rim.push(l)}}
    const bz=new THREE.Mesh(mergeGeometries(rim),paint({color:s.frame??'#2b3242'}));bz.position.copy(m.position);bz.rotation.copy(m.rotation);add(x,bz);
    if(['screen','flow'].includes(s.style))x.ticks.push(t=>{drawSign(c,s,t);tex.needsUpdate=true});
    if(s.frameTo){const y=x.pc.heightAt(ctr,s.frameTo),parts:THREE.BufferGeometry[]=[],H0=B.y-y,bar=(l:number,px:number,py:number,rot:number,pz=0)=>{const g=new THREE.BoxGeometry(.16,l,.16);g.rotateZ(rot);g.translate(px,py,pz);parts.push(g)};
      const n=Math.max(2,Math.round(w/3)),st=w/n;for(const z of [0,-2.4])for(let i=0;i<=n;i++){bar(H0,-w/2+i*st,-h/2-H0/2,0,z);if(i<n){const l=Math.hypot(st,H0);bar(l,-w/2+(i+.5)*st,-h/2-H0/2,Math.atan2(st,H0),z);bar(l,-w/2+(i+.5)*st,-h/2-H0/2,-Math.atan2(st,H0),z)}}
      const f=new THREE.Mesh(mergeGeometries(parts),paint({color:'#8b929b'}));f.position.copy(m.position);f.rotation.copy(m.rotation);add(x,f)}
  }
}

// ---------- the city beyond ----------
export function skyline(x:Ctx){
  const S=x.s.skyline;if(!S)return;let k=0;
  for(const [x0,x1,top,dist0,type,color,glass,flare] of S.towers??[]){const dist=dist0*(S.scale??1);
    k++;const c=Math.cos(x.pc.p),w=(x1-x0)/x.pc.F*dist*c,px=((x0+x1)/2-x.pc.w/2)/x.pc.F*dist*c,g0=new V(px,0,-dist),h=x.pc.heightAt(g0,top),D=Math.min(w,34);
    const f=wallPaint({type,color,glass,floor:4.2,bay:3.2,lit:0},w,h,k*13,7,{flare:flare??0}),s=wallPaint({type,color:shadeOf(color,.9),glass,floor:4.2,bay:3.2,lit:0},D,h,k*17,5,{flare:(flare??0)*.6}),r=paint({color:shadeOf(color,1.1)});
    const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,D),[s,s,r,r,f,s]);m.position.set(px,h/2,-dist-D/2);m.rotation.y=Math.atan2(px,dist)*-.35;x.scene.add(m);
    const cap=new THREE.Mesh(new THREE.BoxGeometry(w*.55,5,D*.5),r);cap.position.set(px,h+2.5,-dist-D/2);x.scene.add(cap);
  }
  const F=S.fill;if(F){ // low blocks laid out in streets, denser with distance
    const r=rng(F.seed??4),kinds=(F.colors as string[]).map((c,i)=>{const t=(q:number)=>wallPaint({type:['windows','bands','windows','glass'][i%4],color:c,glass:'#8fa9bd',floor:3.4,bay:2.8,lit:.01},18,18,i*7+q,12);return{front:t(1),top:paint({color:shadeOf(c,1.12)}),m:[] as THREE.Matrix4[]}});
    const roofs:THREE.Matrix4[]=[];
    for(let d=F.from;d<F.to;d*=1.0+F.gap/Math.max(60,d)*1.25){
      const half=x.pc.w/2/x.pc.F*d*1.35+20;
      for(let q=-half;q<half;){const w=9+r()*15,px=q+w/2,sx=x.pc.w/2+px/d/Math.cos(x.pc.p)*x.pc.F;
        q+=w+(r()<.16?7:.8);
        if((F.keepOut??[]).some((o:number[])=>sx>o[0]&&sx<o[1]&&d<o[2]))continue;
        const h=(F.low+r()*r()*(F.high-F.low))*(1+.25*Math.min(1,d/900)),dep=9+r()*8;
        const m=new THREE.Matrix4().compose(new V(px,h/2,-d-r()*5),new THREE.Quaternion().setFromAxisAngle(new V(0,1,0),(F.yaw??.2)+(r()-.5)*.1),new V(w,h,dep));
        kinds[(r()*kinds.length)|0].m.push(m);
        for(let i=0;i<3;i++)if(r()<.7)roofs.push(new THREE.Matrix4().makeTranslation(px+(r()-.5)*w*.6,h+.8,-d-dep*.1+(r()-.5)*dep*.5).scale(new V(1+3*r(),1.6+2*r(),1+2.5*r())));
      }
    }
    const box=new THREE.BoxGeometry(1,1,1);
    for(const q of kinds){const im=new THREE.InstancedMesh(box,[q.front,q.front,q.top,q.top,q.front,q.front],q.m.length);q.m.forEach((m,i)=>{im.setMatrixAt(i,m);im.setColorAt(i,new THREE.Color().setScalar(.86+.2*r()))});im.castShadow=im.receiveShadow=true;im.frustumCulled=false;x.scene.add(im)}
    const ro=new THREE.InstancedMesh(box,paint({color:'#c9cccb'}),roofs.length);roofs.forEach((m,i)=>ro.setMatrixAt(i,m));ro.frustumCulled=false;ro.castShadow=true;x.scene.add(ro);
  }
  for(const [px,y0,y1,dist0,wpx] of S.masts??[]){const dist=dist0*(S.scale??1);
    const c=Math.cos(x.pc.p),X=(px-x.pc.w/2)/x.pc.F*dist*c,g0=new V(X,0,-dist),a=x.pc.heightAt(g0,y1),b=x.pc.heightAt(g0,y0),w=wpx/x.pc.F*dist,n=7;
    for(let i=0;i<n;i++){const h=(b-a)/n,W=w*(1-.55*i/n),parts:THREE.BufferGeometry[]=[];for(const [u,v] of [[-1,-1],[1,-1],[-1,1],[1,1]]){const g=new THREE.BoxGeometry(.55,h,.55);g.translate(u*W/2,0,v*W/2);parts.push(g)}for(let j=0;j<3;j++)for(const s of [-1,1]){const g=new THREE.BoxGeometry(.3,Math.hypot(W,h/3),.3);g.rotateZ(s*Math.atan2(W,h/3));g.translate(0,-h/2+(j+.5)*h/3,W/2);parts.push(g)}
      const m=new THREE.Mesh(mergeGeometries(parts),paint({color:i%2?'#f4f1ea':'#d9402c'}));m.position.set(X,a+(i+.5)*h,-dist);x.scene.add(m)}
  }
  for(const [cx,cy,wpx,hpx,dist0,col] of S.groves??[]){const dist=dist0*(S.scale??1);const r=rng(cx),w=wpx/x.pc.F*dist,N=700,im=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,1),paint({color:'#fff'}),N),m=new THREE.Matrix4(),X=(cx-x.pc.w/2)/x.pc.F*dist,Y=x.pc.heightAt(new V(X,0,-dist),cy),h=hpx/x.pc.F*dist;for(let i=0;i<N;i++){const z=(1.3+2.2*r())*Math.min(1,h/9);m.makeScale(z*1.2,z,z).setPosition(X+(r()-.5)*w,Y+(r()-.5)*h,-dist-r()*24);im.setMatrixAt(i,m);im.setColorAt(i,new THREE.Color(mixc(shadeOf(col,.6),shadeOf(col,1.25),r())))}im.frustumCulled=false;x.scene.add(im)}
}

export {vehicles} from './vehicles';

export {crowd} from './crowd';

// ---------- street furniture and shade ----------
export function props(x:Ctx){
  const metal=paint({color:'#8d97a3'}),dark=paint({color:'#2e3748'});
  for(const l of x.s.poles??[]){const a=near(x,l.at,l.raise??.15),h=x.pc.heightAt(a,l.top),m=new THREE.Mesh(new THREE.CylinderGeometry(.09,.14,h,9),l.dark?dark:metal);m.position.copy(a).setY(h/2);add(x,m);
    if(l.arm){const e=x.pc.onWall(l.arm[0],l.arm[1],a.clone().add(new V(-1,0,0)),a.clone().add(new V(1,0,0))),s=new V(a.x,h,a.z),L=s.distanceTo(e),g=new THREE.CylinderGeometry(.06,.08,L,7),q=new THREE.Mesh(g,l.dark?dark:metal);q.position.copy(s).lerp(e,.5);q.quaternion.setFromUnitVectors(new V(0,1,0),e.clone().sub(s).normalize());add(x,q);
      if(l.signal){const b=new THREE.Mesh(new THREE.BoxGeometry(1.5,.5,.35),dark);b.position.copy(e);add(x,b);['#35d07a','#4a4636','#4a2f33'].forEach((c,i)=>{const o=new THREE.Mesh(new THREE.CircleGeometry(.17,14),new THREE.MeshBasicMaterial({color:c}));o.position.copy(e).add(new V(-.46+.46*i,0,.19));x.scene.add(o)})}
      else{const b=new THREE.Mesh(new THREE.BoxGeometry(.9,.16,.4),metal);b.position.copy(e);add(x,b)}}}
  for(const f of x.s.fences??[]){const pts=smooth((f.points as P2[]).map(p=>near(x,p,.15))),bars:THREE.BufferGeometry[]=[];let run=0;for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i],l=a.distanceTo(b),yaw=-Math.atan2(b.z-a.z,b.x-a.x);for(const y of [.45,.95]){const g=new THREE.BoxGeometry(l+.04,.07,.07);g.rotateY(yaw);g.translate((a.x+b.x)/2,y+.15,(a.z+b.z)/2);bars.push(g)}for(;run<l;run+=1.5){const p=a.clone().lerp(b,run/l),g=new THREE.BoxGeometry(.09,1.05,.09);g.translate(p.x,.66,p.z);bars.push(g)}run-=l}add(x,new THREE.Mesh(mergeGeometries(bars),paint({color:f.color??'#dfe3e2'})))}
  // Something tall outside the frame throws a shadow. Give the shadow's outline on the ground.
  for(const s of x.s.shade??[]){const pts=(s.points as P2[]).map(p=>near(x,p)),up=70,g=flat(pts,0);g.translate(x.sun.x/x.sun.y*up,up,x.sun.z/x.sun.y*up);const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false,side:THREE.DoubleSide}));m.castShadow=true;m.layers.set(SOFT);x.scene.add(m)}
}
export function trees(x:Ctx){for(const t of (x.s.trees??[]) as PhotoTreeSpec[])photoTree(x,t)}
