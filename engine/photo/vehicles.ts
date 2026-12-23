// Vehicles with real silhouettes: wheel arches, tapered cabins, raked glass, lamps and a shadow on the road.
import * as THREE from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {contact,mk,paint,shadeOf,texture} from './util';
import type {Ctx} from './world';
const V=THREE.Vector3;
type G=THREE.BufferGeometry;
const box=(l:number,h:number,w:number,x=0,y=0,z=0,rz=0):G=>{const g=new THREE.BoxGeometry(l,h,w);if(rz)g.rotateZ(rz);g.translate(x,y,z);return g.toNonIndexed()};
/** A block whose top is shorter and narrower than its foot. */
function taper(b0:number,b1:number,bz:number,t0:number,t1:number,tz:number,y0:number,y1:number):G{
  const g=new THREE.BoxGeometry(1,1,1),p=g.attributes.position;
  for(let i=0;i<p.count;i++){const top=p.getY(i)>0,front=p.getX(i)>0,s=Math.sign(p.getZ(i));p.setXYZ(i,top?(front?t1:t0):(front?b1:b0),top?y1:y0,s*(top?tz:bz))}
  const n=g.toNonIndexed();n.computeVertexNormals();return n;
}
function strut(a:THREE.Vector3,b:THREE.Vector3,w:number):G{const l=a.distanceTo(b),g=new THREE.BoxGeometry(w,l,w);g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new V(0,1,0),b.clone().sub(a).normalize()));g.translate((a.x+b.x)/2,(a.y+b.y)/2,(a.z+b.z)/2);return g.toNonIndexed()}
function side(path:(s:THREE.Shape)=>void,w:number):G{const s=new THREE.Shape();path(s);const g=new THREE.ExtrudeGeometry(s,{depth:w-.12,bevelEnabled:true,bevelSize:.06,bevelThickness:.06,bevelSegments:2,curveSegments:10});g.translate(0,0,-w/2+.06);return g.index?g.toNonIndexed():g}
let glassTex:THREE.Texture|null=null;
function glass(){ // dark cabin below, cyan sky above, one slanted glare
  if(!glassTex){const c=mk(256,128),g=c.getContext('2d')!,q=g.createLinearGradient(0,0,0,128);q.addColorStop(0,'#9fe0f5');q.addColorStop(.34,'#4c93b8');q.addColorStop(.6,'#1c3856');q.addColorStop(1,'#101c33');g.fillStyle=q;g.fillRect(0,0,256,128);g.fillStyle='rgba(235,250,255,.62)';for(const [x,w] of [[60,26],[98,9],[190,16]]){g.beginPath();g.moveTo(x,128);g.lineTo(x+46,0);g.lineTo(x+46+w,0);g.lineTo(x+w,128);g.fill()}glassTex=texture(c)}
  return paint({map:glassTex,brush:.3});
}
const lamp=(c:string,e:string,k:number)=>paint({color:c,emissive:e,emissiveIntensity:k});
export function vehicles(x:Ctx){
  const dark=paint({color:'#1b2233'}),rubber=paint({color:'#141824'}),chrome=paint({color:'#c3cbd1'}),gl=glass(),head=lamp('#fffbe6','#fff0b8',.75),tail=lamp('#b3202c','#ff2b2b',.45);
  const mats=new Map<string,THREE.Material>(),col=(c:string)=>{if(!mats.has(c))mats.set(c,paint({color:c}));return mats.get(c)!};
  for(const v of x.s.vehicles??[]){
    const a=x.pc.ground(v.at[0],v.at[1]),b=x.pc.ground(v.toward[0],v.toward[1]),dir=b.clone().sub(a).setY(0).normalize(),o=new THREE.Group();
    const put=(mat:THREE.Material,...g:G[])=>{const n=g.map(q=>{const k=q.index?q.toNonIndexed():q;for(const s of Object.keys(k.attributes))if(!['position','normal','uv'].includes(s))k.deleteAttribute(s);return k});const m=new THREE.Mesh(mergeGeometries(n),mat);m.castShadow=m.receiveShadow=true;o.add(m)};
    const body=col(v.color),trim=col(v.accent??shadeOf(v.color,.72)),roofTone=col(shadeOf(v.color,1.18));let L=4.6,W=1.76;
    const wheels=(xs:number[],R:number,z:number)=>{const t:G[]=[],h:G[]=[];for(const i of xs)for(const s of [-1,1]){const g=new THREE.CylinderGeometry(R,R,.24,18);g.rotateX(Math.PI/2);g.translate(i,R,s*z);t.push(g.toNonIndexed());const k=new THREE.CylinderGeometry(R*.56,R*.56,.26,12);k.rotateX(Math.PI/2);k.translate(i,R,s*z);h.push(k.toNonIndexed())}put(rubber,...t);put(chrome,...h)};
    if(v.type==='bus'){
      L=10.9;W=2.5;const arch=(s:THREE.Shape,c:number)=>{s.lineTo(c-.62,.36);s.absarc(c,.42,.62,Math.PI,0,true)};
      put(body,side(s=>{s.moveTo(-5.35,.36);arch(s,-2.9);arch(s,3.4);s.lineTo(5.42,.36);s.lineTo(5.45,1.15);s.lineTo(5.16,2.86);s.quadraticCurveTo(5.08,3.06,4.8,3.08);s.lineTo(-5.1,3.08);s.quadraticCurveTo(-5.36,3.05,-5.38,2.8);s.closePath()},2.5));
      put(dark,box(10,.5,2.1,0,.55,0),box(.05,.32,2.0,5.47,.72,0));                         // underside and grille
      put(trim,box(10.6,.36,2.53,-.05,1.02,0),box(.05,.3,2.3,5.46,1.02,0),box(.05,.36,2.3,-5.4,1.02,0));
      put(gl,box(9.5,.98,2.53,-.35,2.06,0),box(.07,1.42,2.26,5.36,1.96,0,.168),box(.06,.8,1.9,-5.42,2.15,0));
      put(body,...[-4.2,-2.9,-1.6,-.3,1,2.3,3.55].map(i=>box(.12,1.02,2.56,i,2.06,0)));
      put(dark,...[-1,1].map(s=>box(1.05,1.9,.03,4.55,1.45,s*1.27)),strut(new V(5.35,2.75,1.2),new V(5.72,2.35,1.44),.07),strut(new V(5.35,2.75,-1.2),new V(5.72,2.35,-1.44),.07),box(.08,.42,.22,5.72,2.2,1.46),box(.08,.42,.22,5.72,2.2,-1.46));
      put(roofTone,box(10.2,.07,2.62,-.15,3.1,0),taper(-3.6,-1.2,.86,-3.4,-1.4,.72,3.12,3.42),taper(1.2,2.7,.72,1.35,2.55,.6,3.12,3.36));put(dark,box(1.5,.05,1.0,-2.4,3.44,0),box(.8,.05,.6,.1,3.16,0));
      put(lamp('#2a1c10','#ff9a2e',.7),box(.05,.26,1.7,5.24,2.78,0,.168));
      put(head,...[-1,1].map(s=>box(.06,.2,.42,5.49,.78,s*.92)));put(tail,...[-1,1].map(s=>box(.06,.42,.2,-5.42,1.05,s*1.08)));wheels([-2.9,3.4],.5,1.1);
    }else{
      const van=v.type==='van',f=van?1.42:1.4,arch=(s:THREE.Shape,c:number)=>{s.lineTo(c-.42,.3);s.absarc(c,.34,.42,Math.PI,0,true)};if(van)W=1.8;
      put(body,side(s=>{s.moveTo(-2.16,.3);arch(s,-f);arch(s,f);s.lineTo(2.2,.3);s.lineTo(2.27,.62);if(van){s.quadraticCurveTo(2.26,.98,1.95,1.06);s.lineTo(1.6,1.12);s.lineTo(-2.2,1.12)}else{s.quadraticCurveTo(2.2,.86,1.85,.9);s.lineTo(1.0,.99);s.lineTo(-1.72,1.0);s.quadraticCurveTo(-2.2,1.0,-2.24,.86)}s.lineTo(-2.28,.55);s.closePath()},W-.02));
      put(dark,box(4.0,.42,W-.34,0,.46,0),box(.05,.16,1.05,2.27,.6,0),box(.05,.12,W-.3,2.25,.36,0),box(.05,.12,W-.3,-2.27,.38,0));
      const [b0,b1,t0,t1,y0,y1,bz,tz]=van?[-2.2,1.68,-2.08,.92,1.1,1.86,.84,.73]:[-1.78,1.06,-1.18,.26,.97,1.45,.77,.59];
      put(gl,taper(b0,b1,bz,t0,t1,tz,y0,y1));put(roofTone,taper(t0-.05,t1+.07,tz+.05,t0+.06,t1-.05,tz-.05,y1-.01,y1+.09));
      const posts:G[]=[];for(const s of [-1,1]){posts.push(strut(new V(b1,y0,s*bz),new V(t1,y1,s*tz),.075),strut(new V(b0,y0,s*bz),new V(t0,y1,s*tz),.11));for(const m of van?[-1,.35]:[-.42])posts.push(strut(new V(m,y0,s*(bz+.005)),new V(m+.02,y1,s*(tz+.005)),.08))}put(body,...posts);
      put(trim,...[-1,1].map(s=>box(3.9,v.accent?.24:.05,.03,-.02,v.accent?.72:.66,s*(W/2+.005))),...[-1,1].map(s=>box(.16,.13,.2,.92,1.06,s*(W/2+.08))));
      put(head,...[-1,1].map(s=>box(.1,.15,.36,2.2,.72,s*(W/2-.26))));put(tail,...[-1,1].map(s=>box(.07,.17,.36,-2.26,.8,s*(W/2-.24))));put(chrome,box(.03,.13,.36,2.29,.44,0),box(.03,.13,.36,-2.31,.56,0));
      if(v.type==='taxi')put(lamp('#fff3c4','#ffcf5a',.6),taper(-.58,-.3,.32,-.52,-.36,.26,y1+.08,y1+.27));wheels([-f,f],.34,W/2-.16);
    }
    const s=contact(L*1.22,W*1.75);s.position.y=.1;o.add(s);
    o.position.copy(a);o.rotation.y=-Math.atan2(dir.z,dir.x);x.scene.add(o);
    if(v.speed)x.ticks.push(t=>{o.position.copy(a).addScaledVector(dir,v.speed*t)});
  }
}
