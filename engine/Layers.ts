// Multiplane stage: sky, clouds, mountains, every hill, and living trees and bushes at real distances.
// Parallax comes from one camera move, never from per-layer animation curves.
import * as THREE from 'three';
import {Band,buildTrees,grown,TREE_BASE,colOf,D,FAR,FW,mk,NEAR,paintClouds,paintFar,paintHills,paintSky,PX,SKY} from './paint360';
import {clock} from './Backdrop360';
import {OFF,ONLY,SCENE_BLUEPRINT as B,Move} from './sceneBlueprint';
import {RAMPS} from './paintTree2';
import {drawTree,HTree} from './motion/trees';
import {growTree,hazeTree,mirror,tonesFrom,treeBounds,treeSprite,TreeShape} from './photo/grow';
import {setGusts,W as WIND_W,wind,windOrigin} from './motion/wind';

export type LayerRig={update:(t:number)=>void};
let ground=(_x:number,_d:number)=>0;
export const setGround=(fn:typeof ground)=>{ground=fn};
const L=()=>B.layers!;
export const travel=()=>Math.max(0,...(L().camera.x??[0,0]).map(Math.abs));
const halfWidth=()=>Math.tan(B.camera.verticalFov*D/2)*B.camera.aspect;
const between=(m:Move|undefined,k:number)=>m?m[0]+(m[1]-m[0])*k:0;

/** Shared with the ground pass so grass and painted layers use one lens. */
export const lens={focus:10,aperture:0};
// ---------- one wind for the grass, sampled across the screen every frame ----------
const N=24;
const gusts={value:new Float32Array(N)},shades={value:Array.from({length:16},()=>new THREE.Vector4(0,0,0,0))};
const half={value:1};
export function gustMaterial(shader:any,plants:boolean){
  shader.uniforms.uGust=gusts;shader.uniforms.uHalf=half;shader.uniforms.uUnder=shades;
  if(plants){
    shader.vertexShader='uniform float uGust['+N+']; uniform float uHalf; varying float vGust; varying float vTip;\n'+shader.vertexShader.replace(
      /transformed\.x\+=sway\*\(sin[\s\S]*?\);\n/,`
        float across=clamp(.5+.5*position.x/(max(.6,-position.z)*uHalf),0.,1.)*${(N-1).toFixed(1)};
        int slot=int(min(floor(across),${(N-2).toFixed(1)}));
        float w=mix(uGust[slot],uGust[slot+1],across-float(slot));
        float phase=position.x*3.1+position.z*2.3;
        // rest lean + the gust + a small whip on the tip, all planted at the root
        float bend=(w-.2)*3.4+.55*(.3+w)*sin(uClock*2.1+phase*.42)+.34*w*sin(uClock*5.6+phase);
        transformed.x+=sway*bend;
        transformed.y-=sway*abs(bend)*.16;
        vGust=w; vTip=sway;
      `);
    shader.fragmentShader='varying float vGust; varying float vTip;\n'+shader.fragmentShader;
  }
  shader.fragmentShader='uniform vec4 uUnder[16];\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
    ${plants?'outgoingLight*=1.+vec3(.34,.3,.1)*smoothstep(.45,1.15,vGust)*smoothstep(.004,.03,vTip);':''}
    float under=0.;
    for(int i=0;i<16;i++){
      vec4 s=uUnder[i]; if(s.z<=0.)continue;
      vec2 q=(groundPos.xz-s.xy)/s.zw;
      float edge=length(q)+.16*sin(groundPos.x*7.+groundPos.z*5.)+.1*sin(groundPos.x*17.-groundPos.z*9.+uClock*.9);
      under=max(under,1.-smoothstep(.55,1.05,edge));
    }
    outgoingLight*=mix(vec3(1.),vec3(.4,.53,.72),under*.8);
    #include <opaque_fragment>`);
}

// ---------- softness shared by every painted layer ----------
function paper(map:THREE.Texture,shade:boolean){
  const soft={value:new THREE.Vector2()},tint={value:new THREE.Color(1,1,1)},spot={value:new THREE.Vector2(0,-60)};
  const m=new THREE.MeshBasicMaterial({map,transparent:true,depthWrite:false,side:THREE.DoubleSide,premultipliedAlpha:true});
  m.onBeforeCompile=sh=>{
    Object.assign(sh.uniforms,{uSoft:soft,uTint:tint,uSpot:spot,uClock:clock});
    sh.fragmentShader='uniform vec2 uSoft,uSpot; uniform vec3 uTint; uniform float uClock;\n'+sh.fragmentShader
      .replace('#include <map_fragment>',`
        vec4 total=vec4(0.);
        if(uSoft.x+uSoft.y<1e-6){ total=texture2D(map,vMapUv); total.rgb*=total.a; }
        else{
          vec2 px=uSoft*vec2(textureSize(map,0)); float lod=max(0.,log2(max(px.x,px.y)*.34));
          for(int i=0;i<28;i++){
            float a=2.399963*float(i),r=sqrt((float(i)+.5)/28.);
            vec4 s=textureLod(map,vMapUv+uSoft*r*vec2(cos(a),sin(a)),lod);
            total+=vec4(s.rgb*s.a,s.a);
          }
          total/=28.;
        }
        if(total.a<.003)discard;
        diffuseColor=vec4(total.rgb/total.a,total.a);`)
      .replace('#include <opaque_fragment>',`
        ${shade?`float d=uSpot.x*.43+uSpot.y*.35+.16*uClock;
        float cover=smoothstep(.15,.75,.5*sin(d)+.45*cos(d*1.3+uSpot.x*.52));
        outgoingLight*=mix(vec3(1.),vec3(.66,.78,.9),cover*.7);`:''}
        outgoingLight*=uTint;
        #include <opaque_fragment>`);
  };
  m.customProgramCacheKey=()=>'paper'+shade;
  return {m,soft,tint,spot};
}
type Paper=ReturnType<typeof paper>;

export function buildLayers(scene:THREE.Scene,group:THREE.Group,cam:THREE.PerspectiveCamera,screen:number):LayerRig{
  const layers=L(),still=OFF.has('parallax');
  const base=cam.position.clone(),hw=halfWidth();
  half.value=hw;
  const gustScale=layers.wind?.strength??1;
  // A calm, a build, a peak and a settle. It repeats every 22 seconds.
  const default_:[number,number,number,number][]=[[1.2,.4,.6,1.3],[3.2,.8,.45,1.4],[5.1,1.05,.4,1.5],[7.4,.75,.45,1.4],[10,.45,.6,1.4],[13,.6,.5,1.5],[16.4,.35,.6,1.6]];
  setGusts(layers.wind?.gusts??[0,22,44].flatMap(o=>default_.map(([t,a,u,d])=>[t+o,a,u,d] as [number,number,number,number])),OFF.has('wind')?0:gustScale);

  // ---------- painted distance ----------
  const fovH=2*Math.atan(hw)/D,window_=Math.min(330,fovH+30),left=B.camera.az-window_/2;
  type Sheet={mesh:THREE.Mesh;p:Paper;distance:number;radius:number;w:number;h:number;drift:number};
  const sheets:Sheet[]=[];
  function sheet(c:HTMLCanvasElement,b:Band,radius:number,order:number,distance:number,drift=0,shade=false){
    const crop=mk(window_*PX,b.h),g=crop.getContext('2d')!,x=colOf(left);
    g.drawImage(c,-x,0);g.drawImage(c,FW-x,0);
    const tex=new THREE.CanvasTexture(crop);
    tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=8;tex.repeat.x=-1;tex.offset.x=1;
    const y0=radius*Math.tan(b.lo*D),y1=radius*Math.tan(b.hi*D);
    const geo=new THREE.CylinderGeometry(radius,radius,y1-y0,128,1,true,Math.PI-(left+window_)*D,window_*D);
    geo.translate(0,(y0+y1)/2,0);
    const p=paper(tex,shade),mesh=new THREE.Mesh(geo,p.m);
    mesh.renderOrder=order;mesh.frustumCulled=false;scene.add(mesh);
    sheets.push({mesh,p,distance,radius,w:crop.width,h:crop.height,drift});
  }
  const P=B.palette,turned=Math.sin((B.sun.az-B.camera.az)*D);
  // Trees are grown from outlines read in the photo. The wind solver bends them; no stock tree is used.
  const shapeOf=(name:string,tones?:string[],seed?:number):TreeShape=>{const t=layers.trees[name];return{...t,seed:seed??t.seed,light:t.light??[turned>0?.6:-.6,-.8],leaf:{...t.leaf,tones:tones??t.leaf.tones??tonesFrom(P.shadowFoliage,P.sunlitFoliage)}}};
  const trees=buildTrees(true);
  for(const name of new Set(B.forests.flatMap(z=>z.species))){
    grown.push(name);const S={...shapeOf(name),light:[-.6,-.8] as [number,number]};
    const shade=treeSprite(S,TREE_BASE,P.shadowTint),lit=treeSprite(S,TREE_BASE,null);trees.push([shade,shade,lit]);
  }
  const show=(k:string)=>!ONLY||ONLY===k;
  if(show('bg')){
    sheet(paintSky(true),SKY,900,0,1e6);
    sheet(paintClouds(true),SKY,880,1,4000,layers.cloudDrift??.12);
    sheet(paintFar(trees,true),FAR,600,2,900);
  }
  const hills=paintHills(trees),[far,near]=layers.hillDistance;
  hills.forEach((c,i)=>{
    const k=hills.length>1?i/(hills.length-1):1,distance=far*Math.pow(near/far,k);
    if(show(k<.5?'bg':'mid'))sheet(c,NEAR,150-i*4,3+i*.1,distance,0,true);
  });

  // ---------- living plants ----------
  const mixHex=(a:string,b:string,t:number)=>'#'+new THREE.Color(a).lerp(new THREE.Color(b),t).getHexString();
  const turn=((B.sun.az-B.camera.az)*D),back=Math.max(0,Math.cos(turn));
  type Living={T:HTree;c:HTMLCanvasElement;g:CanvasRenderingContext2D;tex:THREE.CanvasTexture;p:Paper;d:number;x:number;px:number;w:number;h:number;ox:number};
  const living:Living[]=[];
  shades.value.forEach(v=>v.set(0,0,0,0));
  if(!OFF.has('plants'))layers.plants.forEach((s,i)=>{
    const zone=s.d<4.5?'fg':'mid';
    if(!show(zone))return;
    const metre=s.height/818;                                                    // metres per tree unit
    const onScreen=s.height/(2*Math.tan(B.camera.verticalFov*D/2)*s.d)*screen;      // pixels tall in the render
    const m=Math.min(1.7,Math.max(.12,onScreen/818));
    const haze=OFF.has('haze')?0:.55*(1-Math.exp(-s.d/110));
    const shape=shapeOf(s.tree,s.tones,s.seed),day={...(s.flip?mirror(shape):shape),pocket:B.palette.time==='daylight'?.26:undefined},T=growTree(day,m);
    hazeTree(T,haze,P.hazeColor);
    const {side:reach,up:top,down:foot}=treeBounds(T);
    const c=mk(2*reach*m,(top+foot)*m),g=c.getContext('2d')!;
    T.x=c.width/2;T.base=top*m;
    const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4;
    const p=paper(tex,true);
    p.spot.value.set(s.x,-s.d);
    if(!OFF.has('shade')){
      // Sun in front of the camera turns the near side cool; near framing plants fall darkest.
      const cool=new THREE.Color(P.shadowTint).lerp(new THREE.Color(1,1,1),.42);
      p.tint.value.set(1,1,1).lerp(cool,Math.min(.8,back*.42+(zone==='fg'?.26:0)));
    }
    const w=c.width/m*metre,h=c.height/m*metre;
    const mesh=new THREE.Mesh(new THREE.PlaneGeometry(w,h),p.m);
    const y=s.y??ground(s.x,s.d);
    mesh.position.set(s.x,y+h/2-foot*metre-s.height*(T.flat?.06:.012),-s.d);
    mesh.renderOrder=20+400/(1+s.d);
    group.add(mesh);
    if(i<16&&!OFF.has('shade')){
      const r=T.cr*metre;
      shades.value[i].set(s.x-Math.sin(turn)*r*.75,-s.d+Math.cos(turn)*r*.5,r*1.05,Math.max(r*.62,.3));
    }
    living.push({T,c,g,tex,p,d:s.d,x:s.x,px:m,w,h,ox:(.5+.5*s.x/(s.d*hw))*WIND_W});
  });

  const seconds=layers.seconds,offset=new THREE.Vector3(),forward=new THREE.Vector3();
  const blurAt=(d:number,focus:number)=>OFF.has('blur')?0:Math.min(26,Math.max(0,layers.aperture*Math.abs(1/d-1/focus)-.55));   // px at 1080p
  return {update(t){
    const u=Math.min(1,Math.max(0,t/seconds)),k=still?0:u*u*(3-2*u)*.55+u*.45;         // eases without ever stopping dead
    const c=layers.camera,az=(B.camera.az+between(c.az,k))*D,el=(B.camera.el+between(c.el,k))*D,a0=B.camera.az*D;
    const dx=between(c.x,k),df=between(c.forward,k);
    offset.set(Math.cos(a0)*dx+Math.sin(a0)*df,between(c.y,k),Math.sin(a0)*dx-Math.cos(a0)*df);
    cam.position.copy(base).add(offset);
    forward.set(Math.sin(az)*Math.cos(el),Math.sin(el),-Math.cos(az)*Math.cos(el));
    cam.lookAt(forward.add(cam.position));
    const focus=1/((1-k)/layers.focus[0]+k/layers.focus[1]);
    lens.focus=focus;lens.aperture=layers.aperture;
    const rad=B.camera.verticalFov*D/1080;
    for(const s of sheets){
      // A sheet painted at one radius slides as if it stood at its own distance.
      s.mesh.position.copy(cam.position).addScaledVector(offset,-s.radius/s.distance);
      s.mesh.rotation.y=-s.drift*D*t;
      const b=blurAt(s.distance,focus)*rad/D*PX;
      s.p.soft.value.set(b/s.w,b/s.h);
    }
    windOrigin.x=0;
    for(let i=0;i<N;i++)gusts.value[i]=OFF.has('wind')?.2:wind(i/(N-1)*WIND_W,t);
    for(const v of living){
      v.g.clearRect(0,0,v.c.width,v.c.height);
      windOrigin.x=v.ox-v.T.x;
      drawTree(v.g,v.T,OFF.has('wind')?0:t,0,0);
      v.tex.needsUpdate=true;
      const away=Math.max(.3,v.d-df),b=blurAt(away,focus)*rad*away;
      v.p.soft.value.set(b/v.w,b/v.h);
    }
    windOrigin.x=0;
  }};
}
