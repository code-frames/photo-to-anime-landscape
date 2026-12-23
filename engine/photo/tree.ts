import * as THREE from 'three';
import {drawTree} from '../motion/trees';
import {W as WIND_W,windOrigin} from '../motion/wind';
import {growTree,treeBounds,TreeShape} from './grow';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {aerial} from './nature';
import {mk,rng,SOFT,texture} from './util';
import {spot} from './builds';
import type {Ctx} from './world';
export type PhotoTreeSpec=TreeShape&{raise?:number;depth?:number;tint?:string};
export function photoTree(x:Ctx,s:PhotoTreeSpec){
  const foot=s.depth?spot(x,s.base[0],s.base[1],s.depth):x.pc.ground(s.base[0],s.base[1],s.raise??.15),top=Math.min(...s.crown.map(c=>c[1]-c[3])),h=x.pc.heightAt(foot,top)-(s.raise??.15);
  const m=Math.min(1.9,Math.max(.1,(s.base[1]-top)*x.screen/x.pc.h/818*1.15)),T=growTree(x.s.day?{...s,pocket:s.pocket??.32,leaf:{...s.leaf,tones:s.leaf.tones.map(t=>aerial(t,-foot.z))}}:s,m),b=treeBounds(T),c=mk(b.side*2*m,(b.up+b.down)*m),g=c.getContext('2d')!;
  T.x=c.width/2;T.base=b.up*m;const tex=texture(c),k=h/818;
  const mat=new THREE.MeshBasicMaterial({map:tex,transparent:true,alphaTest:.3,side:THREE.DoubleSide,color:new THREE.Color(s.tint??'#ffffff').multiply(new THREE.Color(x.s.leaves??'#ffffff'))});
  const o=new THREE.Mesh(new THREE.PlaneGeometry(c.width/m*k,c.height/m*k),mat);
  // the card leans back with the camera so the crown keeps its photo outline from above
  o.position.copy(foot);o.geometry.translate(0,(b.up+b.down)*k/2-b.down*k,0);o.rotation.order='YXZ';o.rotation.y=Math.atan2(-foot.x,-foot.z)*.0;o.renderOrder=5;o.layers.set(SOFT);x.scene.add(o);
  // the shadow comes from the same masses: each is a loose cluster of leaves, so sun spots fall through
  const hidden=new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false}),U=h/(s.base[1]-top),r=rng(s.seed??1),bits:THREE.BufferGeometry[]=[];
  const thin=s.leaf.shape==='twig'?.25:1;
  for(const [cx,cy,a,b] of s.crown){const X=(cx-s.base[0])*U,Y=(s.base[1]-cy)*U,A=a*U,B=b*U,n=Math.round(46*thin);
    for(let i=0;i<n;i++){const q=Math.cbrt(r()),u=r()*6.283,v=Math.acos(2*r()-1),z=Math.min(A,B)*(.14+.16*r()),l=new THREE.IcosahedronGeometry(z,0);l.translate(X+A*q*Math.sin(v)*Math.cos(u),Y+B*q*Math.cos(v),A*.8*q*Math.sin(v)*Math.sin(u));bits.push(l)}}
  for(let i=1;i<s.trunk.length;i++){const [ax,ay,aw]=s.trunk[i-1],[bx,by,bw]=s.trunk[i],l=new THREE.CylinderGeometry(bw*U/2,aw*U/2,(ay-by)*U*1.04,7);l.translate(((ax+bx)/2-s.base[0])*U,(s.base[1]-(ay+by)/2)*U,0);bits.push(l.toNonIndexed())}
  const sh=new THREE.Mesh(mergeGeometries(bits.map(g=>{g.deleteAttribute('uv');return g})),hidden);sh.position.copy(foot);sh.castShadow=true;sh.layers.set(SOFT);x.scene.add(sh);
  const ox=s.base[0]/x.pc.w*WIND_W;
  x.ticks.push(t=>{g.clearRect(0,0,c.width,c.height);windOrigin.x=ox-T.x;drawTree(g,T,t,0,0);windOrigin.x=0;tex.needsUpdate=true});
}
