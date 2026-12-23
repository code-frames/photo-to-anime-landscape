// Wind for drawn foliage: the tree-skill wind (motion/wind.ts, motion/trees.ts) moved to the graphics card, so hundreds of pieces can move.
// Trunk leans late, limbs flex toward their tips, each leaf cluster swings from its own joint with a cloth wave running through it.
import * as THREE from 'three';
import {spot} from './builds';
import {setGusts,W as WW,wind,windLag,WClass,WRESP} from '../motion/wind';
import {P2,SOFT} from './util';
import type {Ctx} from './world';
type Any=Record<string,any>;
/** One tree shared by its wood and its leaves. base: foot, top: y of the highest leaf, cr: half width of the crown, all in photo pixels. pivot: joint the leaves hang from. */
export type Air={cls?:WClass;base?:P2;top?:number;cr?:number;cx?:number;ph?:number;pivot?:P2;reach?:number;k?:number};
const N=9,FIELD=new WeakMap<THREE.Scene,Record<string,{value:any}>>();
function field(x:Ctx,cls:WClass){let F=FIELD.get(x.scene) as Any;if(!F){F={t:{value:0},list:{}};FIELD.set(x.scene,F as any);if(x.s.gusts)setGusts(x.s.gusts,x.s.gust??1);x.ticks.push(t=>{F.t.value=t;for(const c of Object.keys(F.list)){const R=WRESP[c as WClass];for(let i=0;i<N;i++){const X=i/(N-1)*WW;F.list[c].w.value[i]=wind(X,t);F.list[c].l.value[i]=windLag(X,t,R.lagA,R.lagD)}}})}
  F.list[cls]??={w:{value:new Array(N).fill(.22)},l:{value:new Array(N).fill(.22)}};return{t:F.t,...F.list[cls]}}
const GLSL=`uniform float uT;uniform float uW[${N}];uniform float uL[${N}];uniform vec4 uTree;uniform vec4 uR;uniform vec4 uQ;uniform vec4 uPv;uniform vec4 uS;attribute vec2 aP;varying float vShim;
float ah(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float an(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(ah(i),ah(i+vec2(1,0)),f.x),mix(ah(i+vec2(0,1)),ah(i+vec2(1,1)),f.x),f.y);}
float n1(float t){return .5*sin(t*1.7+1.3)+.32*sin(t*2.9+4.1)+.18*sin(t*5.3+.7);}
float gw(float px){float f=clamp(px/uS.x,0.,1.)*${N-1}.;int i=int(min(f,${N-2}.));return mix(uW[i],uW[i+1],f-float(i));}
float gl(float px){float f=clamp(px/uS.x,0.,1.)*${N-1}.;int i=int(min(f,${N-2}.));return mix(uL[i],uL[i+1],f-float(i));}
// displacement of a point of the tree, in photo pixels. uTree: foot x, foot y, height, crown half width. uR: amp, bend curve, stiff part, pace. uQ: limb, cloth, phase, crown middle x
vec2 treeAir(vec2 p){float m=uTree.z/818.,G=gw(uTree.x),L=gl(uTree.x),f=clamp((uTree.y-p.y)/uTree.z,0.,1.15),fb=max(0.,(f-uR.z)/(1.-uR.z)),ph=uQ.z;
  vec2 d=vec2((26.*uR.x*(L-.22)+4.*uR.x*n1(uT*.4*uR.w+ph))*m*pow(fb,uR.y),0.);
  float ax=mix(uTree.x,uQ.w,min(1.,f*1.3)),r=(p.x-ax)/uTree.w,s=smoothstep(-.12,.12,r)*2.-1.,a=pow(min(1.3,abs(r)),1.6)*min(1.,f*1.8),bob=(.45+.55*G)*min(1.4,uQ.x),tr=uQ.x*(L-.18),own=an(vec2(p.y/uTree.z*7.+ph,s*3.))*4.5;
  d.y+=a*uTree.w*.04*(bob*sin(uT*1.35*uR.w+s*1.7+ph+own)+.35*tr*s);d.x+=a*uTree.w*(.034*tr*(s>0.?1.:.6)+.012*bob*sin(uT*1.1*uR.w+ph*2.+own));return d;}
vec2 leafAir(vec2 p){float m=uTree.z/818.,ph=uPv.z;vec2 o=uPv.xy,q=p-o;float G=1.25*(1.-exp(-gw(o.x)/1.1)),len=max(1.,uPv.w),far=min(1.5,length(q)/len);
  vec2 d=treeAir(o);float fq=(1.05+.75*fract(ph*1.7))*uR.w,dir=q.y<0.?1.:-1.;
  float th=dir*.035*G*uQ.x+(.02+.034*G)*(sin(uT*fq+ph)+.45*sin(uT*fq*2.2+ph*1.7))+(.006+.012*far)*(.4+G)*n1(uT*(1.9+fract(ph*2.3))+ph*13.);
  float c=cos(th),s=sin(th);d+=vec2(c*q.x-s*q.y,s*q.x+c*q.y)-q;
  // cloth: a wave runs out along the bough, a smaller one crosses it, and the free end curls downwind
  vec2 ax=q/max(1.,length(q)),nr=vec2(-ax.y,ax.x);float al=length(q),wv=len*uQ.y*(.45+.75*G);
  d+=nr*wv*.034*sin(uT*2.3*uR.w-al/len*4.2+ph)*min(1.,.15+far);d+=vec2(.4,1.)*wv*.01*sin(uT*2.9*uR.w-(q.x+q.y*1.6)/len*4.5+ph*2.1)*far;
  d.x+=len*.045*uQ.x*max(0.,G-.15)*pow(far,1.5);return d;}
// a shrub or a closed bank has no joints: one heavy cloth, more toward the top, with a slow wave rising through it
vec2 clothAir(vec2 p){float f=clamp((uTree.y-p.y)/uTree.z,0.,1.),G=gw(p.x),L=gl(p.x),w=min(uTree.w,uTree.z)*2.,ph=uQ.z+an(p/(uTree.w*1.3))*2.2;
  float wave=w*.02*(.35+G);return vec2(w*.055*(L-.22)*pow(f,1.4)+wave*f*sin(uT*1.9-f*2.6+ph)+wave*.4*f*sin(uT*3.1-f*4.+ph*2.),wave*(.3*f*sin(uT*1.9-f*2.6+ph+1.2)));}
// many crowns in one picture: every crown has its own phase and the gust front passes over them
vec2 crownOf(vec2 p){float c=uS.w,G=gw(p.x),L=gl(p.x),n=an(p/(c*2.2)),n2=an(p/(c*1.6)+40.),ph=n*9.;
  return c*vec2(.16*(L-.22)+(.028+.07*G)*(sin(uT*(1.1+.6*n2)+ph)+.4*sin(uT*2.7+ph*1.7)),(.016+.04*G)*sin(uT*(1.25+.5*n)+n2*9.));}
vec2 crownAir(vec2 p){return crownOf(p);}
vec2 bothAir(vec2 p){return treeAir(p)+.8*crownOf(p);}
`;
export type AirMode='wood'|'leaf'|'cloth'|'crown'|'tree';
/** A drawn picture on a fine grid that bends with the wind. crown: crown radius for mode 'crown'. k: strength. */
export function airMesh(x:Ctx,mat:THREE.MeshBasicMaterial,x0:number,y0:number,x1:number,y1:number,d:number,mode:AirMode,a:Air,crown:number,k:number,shim:number){
  const W=x1-x0,H=y1-y0,cls=a.cls??(mode==='cloth'?'shrub':'heavy'),R=WRESP[cls],step=mode==='crown'||mode==='tree'?Math.max(9,crown*.9):Math.max(7,Math.min(W,H)/18),nx=Math.max(4,Math.min(120,Math.ceil(W/step))),ny=Math.max(4,Math.min(120,Math.ceil(H/step))),G=new THREE.PlaneGeometry(1,1,nx,ny),p=G.attributes.position,uv=G.attributes.uv,px=new Float32Array(p.count*2);
  for(let i=0;i<p.count;i++){const X=x0+W*uv.getX(i),Y=y1-H*uv.getY(i),v=spot(x,X,Y,d);p.setXYZ(i,v.x,v.y,v.z);px[i*2]=X;px[i*2+1]=Y}
  G.setAttribute('aP',new THREE.BufferAttribute(px,2));G.computeBoundingSphere();
  const b=a.base??[(x0+x1)/2,y1] as P2,h=Math.max(10,b[1]-(a.top??y0)),cr=a.cr??W/2,ph=a.ph??(Math.abs(Math.sin(b[0]*12.99+b[1]*4.1)*43758.5)%6.283),pv=a.pivot??b,F=field(x,cls),fn={wood:'treeAir',leaf:'leafAir',cloth:'clothAir',crown:'crownAir',tree:'bothAir'}[mode];
  const U:Any={uT:F.t,uW:F.w,uL:F.l,uTree:{value:new THREE.Vector4(b[0],b[1],h,cr)},uR:{value:new THREE.Vector4(R.amp,R.exp,R.from,R.fq)},uQ:{value:new THREE.Vector4(R.limb||1,R.cloth,ph,a.cx??b[0])},uPv:{value:new THREE.Vector4(pv[0],pv[1],Math.abs(Math.sin(pv[0]*7.13+pv[1]*3.7)*4375.85)%6.283,a.reach??Math.max(W,H)*.6)},uS:{value:new THREE.Vector4(x.pc.w,k*d/x.pc.F,shim,crown)}};
  mat.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.vertexShader=GLSL+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    {vec2 q=${fn}(aP);transformed.xy+=vec2(q.x,-q.y)*uS.y;vShim=uS.z*max(0.,gw(aP.x)-.3)*(an(aP/9.+vec2(-uT*1.4,uT*.5))-.42);}`);
    s.fragmentShader='varying float vShim;\n'+s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\ndiffuseColor.rgb*=1.+vShim*smoothstep(.12,.5,dot(diffuseColor.rgb,vec3(.33)));')};
  mat.customProgramCacheKey=()=>'air-'+fn;const o=new THREE.Mesh(G,mat);o.layers.set(SOFT);o.frustumCulled=false;x.scene.add(o);return o;
}
