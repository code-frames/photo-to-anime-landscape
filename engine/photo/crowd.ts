// The crowd: flat drawings that always face the camera, stepped like limited animation and moved smoothly.
import * as THREE from 'three';
import type {Ctx} from './world';
import {CELL,COLS,crowdSheet,IDLE,LOOKS,STRIDE,VIEWS,WALK} from './crowdSprites';
import {contactTexture,LIGHT,P2,paint,rng,SOFT,texture} from './util';
const V=THREE.Vector3,TAU=Math.PI*2;
type Trail={x:Float32Array;z:Float32Array;y:Float32Array;h:Float32Array;len:number;n:number};
type Person={trail?:Trail;at?:THREE.Vector3;yaw:number;speed:number;start:number;look:number;scale:number;phase:number;tint:THREE.Color;seen:number;cast:number};
const inside=(pts:THREE.Vector3[],a:number,b:number)=>{let k=false;for(let i=0,j=pts.length-1;i<pts.length;j=i++){const A=pts[i],B=pts[j];if((A.z>b)!==(B.z>b)&&a<(B.x-A.x)*(b-A.z)/(B.z-A.z)+A.x)k=!k}return k};

export function crowd(x:Ctx){
  const C=x.s.crowd;if(!C||x.s.crowds===false)return;
  const r=rng(C.seed??21),people:Person[]=[],near=(p:P2,l=0)=>x.pc.ground(p[0],p[1],l);
  const kerbs=(x.s.ground.areas??[]).filter((a:any)=>a.raise).map((a:any)=>({raise:a.raise as number,pts:(a.points as P2[]).map(p=>near(p))}));
  const floor=(a:number,b:number)=>{for(const k of kerbs)if(inside(k.pts,a,b))return k.raise;return 0};
  const solid=(x.s.ground.hedges??[]).map((h:any)=>{const q=(h.points as P2[]).map(p=>near(p)),c=q.reduce((a:THREE.Vector3,p:THREE.Vector3)=>a.add(p),new V()).multiplyScalar(1/q.length);return q.map((p:THREE.Vector3)=>p.sub(c).multiplyScalar(1+.7/Math.max(.7,p.length())).add(c))});
  for(const v of x.s.vehicles??[])if(!v.speed){const a=near(v.at),d=near(v.toward).sub(a).setY(0).normalize(),l=v.type==='bus'?6.4:2.9,w=v.type==='bus'?1.9:1.4;solid.push([[l,w],[l,-w],[-l,-w],[-l,w]].map(([f,q])=>new V(a.x+d.x*f-d.z*q,0,a.z+d.z*f+d.x*q)))}
  const blocked=(T:Trail)=>{for(let i=0;i<T.n;i++)for(const h of solid)if(inside(h,T.x[i],T.z[i]))return true;return false};   // nobody walks through a planter or a parked car
  const dress=()=>{const q=r(),k=q<.24?0:q<.36?1:q<.5?2:q<.61?3:q<.73?4:q<.82?5:q<.92?6:7,l=.9+.16*r(),w=(r()-.5)*.07;return{look:k+(r()<.5?0:8),scale:(1.55+.3*r())/1.75,phase:r(),tint:new THREE.Color(l*(1+w),l,l*(1-w)),seen:-9,cast:-9}};
  /** A closed walk: out along one lane, a round turn on the far pavement, back along another. Measured by arc length. */
  const trail=(path:THREE.Vector3[],out:number,home:number,beyond:number,waves:number,sway:number,shift:number):Trail=>{
    const seg=path.slice(1).map((p,i)=>p.distanceTo(path[i])),L=seg.reduce((a,b)=>a+b,0);
    const spot=(d:number)=>{let i=0;while(i<seg.length-1&&d>seg[i]){d-=seg[i];i++}const A=path[i],B=path[i+1],k=d/seg[i];return{x:A.x+(B.x-A.x)*k,z:A.z+(B.z-A.z)*k,dx:(B.x-A.x)/seg[i],dz:(B.z-A.z)/seg[i]}};
    const raw:[number,number][]=[],R=Math.abs(home-out)/2,mid=(home+out)/2,sg=Math.sign(out-home),full=L+2*beyond,N=Math.max(24,Math.ceil(full/.5));
    const put=(d:number,side:number)=>{const q=spot(d);raw.push([q.x-q.dz*side,q.z+q.dx*side])};
    for(let i=0;i<N;i++)put(-beyond+full*i/N,out);for(let i=0;i<10;i++){const a=Math.PI*i/10;put(L+beyond+R*Math.sin(a),mid+sg*R*Math.cos(a))}
    for(let i=0;i<N;i++)put(L+beyond-full*i/N,home);for(let i=0;i<10;i++){const a=Math.PI*i/10;put(-beyond-R*Math.sin(a),mid-sg*R*Math.cos(a))}
    const M=raw.length;
    for(let k=0;k<5;k++){const o=raw.map(p=>[...p] as [number,number]);for(let i=0;i<M;i++)for(const c of [0,1])raw[i][c]=(o[(i+M-1)%M][c]+2*o[i][c]+o[(i+1)%M][c])/4}   // soften the bends of the path
    const bent=raw.map((p,i)=>{const a=raw[(i+M-1)%M],b=raw[(i+1)%M],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz)||1,q=sway*Math.sin(TAU*waves*i/M+shift);return[p[0]-dz/l*q,p[1]+dx/l*q]});
    let len=0;const run=[0];for(let i=1;i<=M;i++){len+=Math.hypot(bent[i%M][0]-bent[i-1][0],bent[i%M][1]-bent[i-1][1]);run.push(len)}
    const n=Math.max(48,Math.ceil(len/.2)),T:Trail={x:new Float32Array(n),z:new Float32Array(n),y:new Float32Array(n),h:new Float32Array(n),len,n};
    for(let i=0,j=0;i<n;i++){const d=len*i/n;while(run[j+1]<d)j++;const k=(d-run[j])/(run[j+1]-run[j]||1),a=bent[j],b=bent[(j+1)%M];T.x[i]=a[0]+(b[0]-a[0])*k;T.z[i]=a[1]+(b[1]-a[1])*k;T.y[i]=floor(T.x[i],T.z[i])}
    const y=T.y.slice();for(let i=0;i<n;i++){T.y[i]=(y[(i+n-1)%n]+y[i]+y[(i+1)%n])/3;const a=(i+n-3)%n,b=(i+3)%n;T.h[i]=Math.atan2(T.x[b]-T.x[a],T.z[b]-T.z[a])}
    return T;
  };
  for(const w of C.walk??[]){
    const path=(w.path as P2[]).map(p=>near(p)),L=path.slice(1).reduce((a,p,i)=>a+p.distanceTo(path[i]),0),road=!w.raise;
    const all=Math.round(w.count*(road?1.12+4/L:1.1));   // walkers now go on past the kerb, so a few more keep the crossing as full as the scene asks
    let skips=0;
    for(let left=all;left>0;){
      const q=r(),size=Math.min(left,q<.5?1:q<.84?2:3),back=w.both!==false&&r()<.5,side=(r()-.5)*w.width,gap=(1.3+1.5*r())*(r()<.5?-1:1),home=Math.abs(side+gap)>w.width/2+.6?side-gap:side+gap,beyond=road?(L>12?2+2.2*r():.6+.8*r()):.3+r();
      const v=1.24*(.85+.5*r()),start=(back?.5:0)+.5*r(),waves=Math.max(1,Math.round((L*2+8)/(8+5*r()))),sway=.125+.15*r(),shift=r()*TAU;
      const group:Person[]=[];let hit=false;
      for(let i=0;i<size;i++){const d=(i-(size-1)/2)*(.56+.12*r()),T=trail(path,side+d,home-d,beyond+(size>1?d*.4:0),waves,sway,shift);if(blocked(T))hit=true;group.push({trail:T,yaw:0,speed:v*(1+(i?(r()-.5)*.012:0)),start:((start+(r()-.5)*.35/T.len+(size===3&&i===1?-.5/T.len:0))%1+1)%1*T.len,...dress()})}
      if(hit&&skips++<w.count*4)continue;people.push(...group);left-=size;
    }
  }
  for(const z of C.stand??[]){
    const pts=(z.area as P2[]).map(p=>near(p,.15)),bx=new THREE.Box2().setFromPoints(pts.map(p=>new THREE.Vector2(p.x,p.z))),face=z.face?near(z.face):null,mine:Person[]=[];let tries=0;
    while(mine.length<z.count&&tries++<z.count*80){
      let A=bx.min.x+r()*(bx.max.x-bx.min.x),B=bx.min.y+r()*(bx.max.y-bx.min.y),mate:Person|null=null;
      if(mine.length&&r()<.68){mate=mine[Math.max(0,mine.length-1-((r()*3)|0))];const q=r()*TAU,d=.6+.45*r();A=mate.at!.x+Math.cos(q)*d;B=mate.at!.z+Math.sin(q)*d}
      if(!inside(pts,A,B)||solid.some((h:THREE.Vector3[])=>inside(h,A,B))||mine.some(o=>Math.hypot(o.at!.x-A,o.at!.z-B)<.5))continue;
      const at=new V(A,.15,B),yaw=mate&&r()<.45?Math.atan2(mate.at!.x-A,mate.at!.z-B):face?Math.atan2(face.x-A,face.z-B)+(r()-.5)*1.1:r()*TAU,m:Person={at,yaw,speed:0,start:0,...dress()};mine.push(m)}
    people.push(...mine);
  }
  const N=people.length;if(!N)return;
  // draw the sheet only as large as the nearest person needs, and from the height the crowd is really seen from
  const spots=people.map(p=>p.at??new V(p.trail!.x[0],0,p.trail!.z[0])),dist=spots.map(p=>Math.hypot(p.x,p.z)).sort((a,b)=>a-b),tan=Math.min(.95,x.pc.H/dist[(N*.35)|0]),big=x.pc.F*x.screen/x.pc.h/Math.hypot(dist[(N*.02)|0],x.pc.H);
  const sheet=crowdSheet(Math.min(110,Math.max(52,Math.ceil(big*1.25))),tan),map=texture(sheet.canvas);map.anisotropy=4;
  const quad=()=>{const g=new THREE.PlaneGeometry(CELL.w,CELL.h);g.translate(0,CELL.h/2-CELL.foot,0);
    const set=(n:string,size:number,f:(p:Person)=>number[])=>g.setAttribute(n,new THREE.InstancedBufferAttribute(new Float32Array(people.flatMap(f)),size));
    set('aArchetype',1,p=>[p.look]);set('aPhaseOffset',1,p=>[p.phase]);set('aWalkSpeed',1,p=>[p.speed]);set('aScale',1,p=>[p.scale]);set('aTint',3,p=>p.tint.toArray());set('aDirection',2,()=>[0,1]);return g};
  const time={value:0},sunDir={value:x.sun.clone()},sheetSize={value:new THREE.Vector2(sheet.across,sheet.down)};
  // phase comes from distance walked, so a planted foot stays planted. Twelve drawings a cycle, held between steps.
  const head=`attribute float aArchetype,aPhaseOffset,aWalkSpeed,aScale;attribute vec3 aTint;attribute vec2 aDirection;uniform float uTime;uniform vec2 uSheet;varying vec2 vCell;varying vec3 vTint;varying float vFlip;
    vec2 cell(){float phase=aWalkSpeed*uTime/(${STRIDE.toFixed(3)}*aScale)+aPhaseOffset,still=${WALK.toFixed(1)}+2.*step(.62,aPhaseOffset)+mod(floor(uTime*.4+aPhaseOffset*9.),2.);
      float col=aWalkSpeed>0.?floor(fract(phase)*${WALK.toFixed(1)}):still,i=aArchetype*${(VIEWS*COLS).toFixed(1)}+aDirection.x*${COLS.toFixed(1)}+col;
      vec2 at=vec2(mod(i,uSheet.x),floor(i/uSheet.x));vec2 p=vec2(aDirection.y<0.?1.-uv.x:uv.x,uv.y);return vec2(at.x+p.x,uSheet.y-1.-at.y+p.y)/uSheet;}
    `,own={uTime:time,uSheet:sheetSize,uSunDir:sunDir};
  const mat=paint({map,alphaTest:.5,brush:.35});mat.alphaToCoverage=true;const base=mat.onBeforeCompile;
  mat.onBeforeCompile=(sh,ren)=>{base.call(mat,sh,ren);Object.assign(sh.uniforms,own);
    sh.vertexShader=(head+'uniform vec3 uSunDir;\n'+sh.vertexShader)
      .replace('#include <uv_vertex>','#include <uv_vertex>\nvCell=cell();vMapUv=vCell;vTint=aTint;vFlip=aDirection.y;')
      .replace('#include <defaultnormal_vertex>','vec3 transformedNormal=normalize((viewMatrix*vec4(uSunDir,0.)).xyz);')   // a drawing has no side turned from the sun; only real shadows darken it
      .replace('#include <project_vertex>',`#include <project_vertex>
      { vec4 q=mvPosition;q.xyz*=1.-1.1/length(q.xyz);vec4 c=projectionMatrix*q;gl_Position.z=c.z/c.w*gl_Position.w; }`)   // feet drawn nearer than the anchor must not sink into the road
      .replace('#include <worldpos_vertex>','#include <worldpos_vertex>\n#if defined(USE_SHADOWMAP)||defined(USE_ENVMAP)\nworldPosition.y=max(worldPosition.y,instanceMatrix[3].y+.35);\n#endif');
    sh.fragmentShader=('uniform vec2 uSheet;uniform vec3 uSunDir;varying vec2 vCell;varying vec3 vTint;varying float vFlip;float rimK=0.;\n'+sh.fragmentShader)
      .replace('#include <map_fragment>',`#include <map_fragment>
      { diffuseColor.rgb*=vTint;vec2 o=vec2(sign(uSunDir.x)*vFlip,.55)/uSheet;   // light comes from one side of the paper
        float sunny=texture2D(map,vCell+o*.045).a,away=texture2D(map,vCell-o*vec2(.16,.05)).a;rimK=1.-sunny;
        diffuseColor.rgb*=mix(vec3(.62,.66,.84),vec3(1.),smoothstep(.2,.8,away)); }`)
      .replace('#include <opaque_fragment>','outgoingLight+=uSpark*rimK*on_*(.16+.3*uGlare)*(.35+diffuseColor.rgb);\n#include <opaque_fragment>')
      .replace('float on=clamp(','on_=clamp(dl/(al*.7),0.,1.);float on=clamp(').replace('float rimK=0.;','float rimK=0.;float on_=0.;');
  };
  mat.customProgramCacheKey=()=>'crowdCard';
  const make=(g:THREE.BufferGeometry,m:THREE.Material)=>{const o=new THREE.InstancedMesh(g,m,N);o.frustumCulled=false;o.layers.set(SOFT);x.scene.add(o);return o};
  const cards=make(quad(),mat);cards.receiveShadow=true;
  // the same drawing, turned to the sun, throws the shadow: legs, bag and all
  const casters=make(quad(),new THREE.MeshBasicMaterial({map,alphaTest:.45,colorWrite:false,depthWrite:false,side:THREE.DoubleSide}));casters.castShadow=true;
  const dm=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map,alphaTest:.45,side:THREE.DoubleSide});
  dm.onBeforeCompile=sh=>{Object.assign(sh.uniforms,own);sh.vertexShader=(head+sh.vertexShader).replace('#include <uv_vertex>','#include <uv_vertex>\nvCell=cell();vMapUv=vCell;vTint=aTint;vFlip=1.;')};dm.customProgramCacheKey=()=>'crowdCast';casters.customDepthMaterial=dm;
  const spill=Math.min(1.7,Math.hypot(x.sun.x,x.sun.z)/x.sun.y),away=Math.atan2(-x.sun.x,-x.sun.z),oval=new THREE.PlaneGeometry(.66,.62+.42*spill);oval.rotateX(-Math.PI/2);oval.translate(0,0,.1+.12*spill);oval.rotateY(away);
  const under=make(oval,new THREE.MeshBasicMaterial({map:contactTexture(),color:'#0b1230',transparent:true,opacity:.85,depthWrite:false}));under.renderOrder=1;
  const m=new THREE.Matrix4(),q=new THREE.Quaternion(),up=new V(0,1,0),p=new V(),sz=new V(),toSun=Math.atan2(x.sun.x,x.sun.z),d1=cards.geometry.getAttribute('aDirection') as THREE.InstancedBufferAttribute,d2=casters.geometry.getAttribute('aDirection') as THREE.InstancedBufferAttribute;
  /** Which of the eight directions to draw. It changes only when the turn is clear, so a weaving walker does not flicker. */
  const pick=(a:number,old:number)=>{a=Math.atan2(Math.sin(a),Math.cos(a));if(old>-9){const e=a-old*Math.PI/4;if(Math.abs(Math.atan2(Math.sin(e),Math.cos(e)))<.56)return old}return Math.round(a/(Math.PI/4))};
  const put=(a:THREE.InstancedBufferAttribute,i:number,v:number)=>a.setXY(i,Math.min(4,Math.abs(v)),v<0?-1:1);
  x.ticks.push(t=>{
    time.value=t;
    people.forEach((o,i)=>{
      let yaw=o.yaw;
      if(o.trail){const T=o.trail,f=((o.start+o.speed*t)%T.len)/T.len*T.n,a=Math.floor(f)%T.n,b=(a+1)%T.n,k=f-Math.floor(f);p.set(T.x[a]+(T.x[b]-T.x[a])*k,T.y[a]+(T.y[b]-T.y[a])*k,T.z[a]+(T.z[b]-T.z[a])*k);yaw=T.h[a]}else p.copy(o.at!);
      const s=o.scale,cam=Math.atan2(x.cam.position.x-p.x,x.cam.position.z-p.z);sz.set(s,s,s);
      m.compose(p,q.setFromAxisAngle(up,cam),sz);cards.setMatrixAt(i,m);o.seen=pick(yaw-cam,o.seen);put(d1,i,o.seen);
      m.makeTranslation(p.x,p.y+.03,p.z);under.setMatrixAt(i,m);
      p.addScaledVector(x.sun,-.32);m.compose(p,q.setFromAxisAngle(up,toSun),sz);casters.setMatrixAt(i,m);o.cast=pick(yaw-toSun,o.cast);put(d2,i,o.cast);
    });
    for(const o of [cards,casters,under])o.instanceMatrix.needsUpdate=true;d1.needsUpdate=d2.needsUpdate=true;
  });
}
