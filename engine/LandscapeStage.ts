import {addSakuraStage} from './SakuraStage';
import * as THREE from 'three';
import {EffectComposer} from 'three/examples/jsm/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/examples/jsm/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/examples/jsm/postprocessing/OutputPass.js';
import {WideBlur} from './optics';
import {ShaderPass} from 'three/examples/jsm/postprocessing/ShaderPass.js';
import {addLake} from './AnimeWater';
import {addBanks} from './Shoreline';
import {backdropBands,clock} from './Backdrop360';
import {mk,dab,D} from './paint360';
import {rng} from './grass';
import {SCENE_BLUEPRINT as B} from './sceneBlueprint';
const P=B.palette;

const STEP = (() => {
  const d = new Uint8Array(32); for (let i = 17; i < 32; i++) d[i] = 255;          // lit once N.L > ~0.06 (edge-on faces stay in shade)
  const t = new THREE.DataTexture(d, 32, 1, THREE.RedFormat);
  t.minFilter = t.magFilter = THREE.NearestFilter; t.generateMipmaps = false; t.needsUpdate = true; return t;
})();
/** "painted light": the surface shows LIT where the sun reaches it and SHADE where it doesn't (turned away or in a
 *  cast shadow), each an art-directed colour, so shadows are tinted violet, never just darkened. A map only adds its
 *  variation around BASE (its average colour). */
export const SUNV = {value: new THREE.Vector3(0, 0, 1)};   // the sun direction in view space, set every frame
function paintMat(lit: string, shade: string, map?: THREE.Texture, base = '#ffffff', rim = 0) {
  const m = new THREE.MeshToonMaterial(map ? {map, gradientMap: STEP} : {color: '#ffffff', gradientMap: STEP});
  const u = {uLit: {value: new THREE.Color(lit)}, uShade: {value: new THREE.Color(shade)}, uBase: {value: new THREE.Color(base)}};
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, u);
    sh.uniforms.uSunV = SUNV; sh.uniforms.uRim = {value: rim};
    sh.fragmentShader = 'uniform vec3 uLit; uniform vec3 uShade; uniform vec3 uBase; uniform vec3 uSunV; uniform float uRim;\n' + sh.fragmentShader.replace('#include <opaque_fragment>', `
      { float dl = dot(reflectedLight.directDiffuse, vec3(0.299, 0.587, 0.114));
        float al = max(dot(diffuseColor.rgb, vec3(0.299, 0.587, 0.114)), 1e-3);
        float lit = clamp(dl / (al * 0.7), 0.0, 1.0);
        outgoingLight = mix(uShade, uLit, lit) * (diffuseColor.rgb / max(uBase, vec3(1e-3)));
        vec3 V = normalize(vViewPosition), N = normalize(normal);
        // looking into the sun, the shaded foreground goes to deep purple silhouette (the darkest part of the frame)
        float bkS = pow(max(dot(-V, uSunV), 0.0), 3.0);
        outgoingLight *= mix(vec3(1.0), vec3(0.6, 0.55, 0.74), bkS * (1.0 - lit));
        // gold rim on the sides turned to the sun, strongest when the camera looks into it (fresnel x backlight)
        float fres = pow(1.0 - max(dot(N, V), 0.0), 1.6), back = pow(max(dot(-V, uSunV), 0.0), 2.0);
        outgoingLight += uRim * vec3(1.0, 0.54, 0.2) * fres * (0.3 + back * 1.2) * smoothstep(-0.6, 0.25, dot(N, uSunV)); }
      #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'paintMat' + (rim ? 'R' : '');
  return m;
}

const SHAFTS = {
  uniforms: {tDiffuse: {value: null}, uSun: {value: new THREE.Vector2(0.5, 0.5)}, uStr: {value: 0}},
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform vec2 uSun; uniform float uStr; varying vec2 vUv;
    void main(){
      vec3 base = texture2D(tDiffuse, vUv).rgb;
      if (uStr <= 0.0) { gl_FragColor = vec4(base, 1.0); return; }
      vec2 d = (vUv - uSun) * (0.9 / 60.0), uv = vUv; float ill = 1.0; vec3 acc = vec3(0.0);
      for (int i = 0; i < 60; i++) {
        uv -= d; vec3 s = texture2D(tDiffuse, clamp(uv, 0.0, 1.0)).rgb;
        float l = dot(s, vec3(0.299, 0.587, 0.114));
        acc += s * smoothstep(0.8, 1.0, l) * exp(-length((uv - uSun) * vec2(1.78, 1.0)) * 7.0) * ill * 0.35; ill *= 0.94;
      }
      gl_FragColor = vec4(base + acc * vec3(1.0, 0.84, 0.62) * 0.22 * uStr, 1.0);
    }`,
};
const GRADE = {
  uniforms: {tDiffuse: {value: null}, uFrame: {value: 0}, uBank:{value:!!B.bank?.nearShore.length}, uMeadow:{value:!B.layers&&!!B.meadow?.flowers.length}, uTint:{value:new THREE.Color(P.shadowTint).convertLinearToSRGB()}, uWarm:{value:P.time==='sunset'?1:.12}, uDay:{value:P.time==='daylight'?1:0}, tGlow:{value:null}},
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform bool uBank; uniform bool uMeadow; uniform float uFrame; uniform vec3 uTint; uniform float uWarm; uniform float uDay; uniform sampler2D tGlow; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233)) + uFrame * 0.731) * 43758.5453); }
    void main(){
      vec2 c = vUv - 0.5; float r2 = dot(c, c); vec2 off = c * smoothstep(0.16, 0.5, r2) * 0.00035;
      vec3 col = vec3(texture2D(tDiffuse, vUv + off).r, texture2D(tDiffuse, vUv).g, texture2D(tDiffuse, vUv - off).b);
      // A shallow focus falloff in the nearest strip, weighted toward petal edges.
      if(uMeadow && vUv.y<.105){
        float focus=1.-smoothstep(.0,.105,vUv.y);
        vec2 radius=vec2(.0025*focus)/vec2(float(textureSize(tDiffuse,0).x)/float(textureSize(tDiffuse,0).y),1.);
        vec3 sum=col*2.;
        float peak=col.b;
        for(int i=0;i<16;i++){
          float angle=2.399963*float(i);
          vec3 tap=texture2D(tDiffuse,vUv+radius*sqrt((float(i)+.5)/16.)*vec2(cos(angle),sin(angle))).rgb;
          peak=max(peak,tap.b);
          sum+=tap;
        }
        col=mix(col,sum/18.,mix(.34,.97,smoothstep(.36,.69,peak))*smoothstep(0.,.4,focus));
      }
      if(uBank && vUv.y<.2){
        float mask=smoothstep(.04,.22,col.r-col.b)*(1.-smoothstep(.01,.2,vUv.y));
        vec2 texel=1./vec2(textureSize(tDiffuse,0));
        vec3 soft=col;
        for(int i=0;i<10;i++){
          float a=float(i)*2.4;
          soft+=texture2D(tDiffuse,vUv+texel*vec2(cos(a),sin(a))*sqrt(float(i)+1.)*.78).rgb;
        }
        col=mix(col,soft/11.,mask*.79);
      }
      if(uDay>.5){   // daylight rules: no neon green, soft sunlit diffusion, warm halation, a little paper and grain
        float hi=max(col.r,max(col.g,col.b)),lo=min(col.r,min(col.g,col.b)),sat=(hi-lo)/max(hi,.001),lum=dot(col,vec3(.299,.587,.114));
        float neon=smoothstep(.3,.65,sat)*smoothstep(0.,.08,col.g-col.b)*smoothstep(-.02,.06,col.g-col.r);
        col=mix(col,mix(vec3(lum),col,.6)*vec3(1.02,.96,1.),neon);
        vec3 w=texture2D(tGlow,vUv).rgb;float wl=dot(w,vec3(.299,.587,.114));
        col=mix(col,1.-(1.-col)*(1.-w*.55),.1);col+=(1.-clamp(col,0.,1.))*vec3(1.,.83,.64)*smoothstep(.4,.95,wl)*.16;
        col+=(h(vUv*713.)-.5)*.016;
      }
      vec3 lift = uTint * ${B.layers?'0.07':'0.16'}; col = lift + col * (1.0 - lift);
      float l = dot(col, vec3(0.299, 0.587, 0.114));
      col = mix(col, col * vec3(1.0, 0.93, 0.82) + vec3(0.03, 0.02, 0.0), smoothstep(0.62, 1.0, l) * 0.6*uWarm);
      float m = 1.0 - abs(l - 0.5) * 2.0; col = mix(vec3(l), col, 1.0 + 0.1 * m);
      col *= 1.0 - 0.12 * smoothstep(0.15, 0.75, r2 * 2.0);
      col += (h(vUv * 1013.0) - 0.5) * 0.013;
      gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
    }`,
};
export type Stage = {pastel: boolean; r: THREE.WebGLRenderer; scene: THREE.Scene; bd: THREE.Group; cam: THREE.PerspectiveCamera; fx: EffectComposer; shafts: ShaderPass; grade: ShaderPass};

import {buildLayers,gustMaterial,setGround,travel,LayerRig} from './Layers';
import {groundFocus} from './GroundFocus';
import {OFF,ONLY} from './sceneBlueprint';
const V=THREE.Vector3;
const direction=(az:number,el:number)=>new V(Math.sin(az*D)*Math.cos(el*D),Math.sin(el*D),-Math.cos(az*D)*Math.cos(el*D));
const sunlight=direction(B.sun.az,B.sun.el);
let worldGroup:THREE.Group;
let rig:LayerRig|null=null;
const leafHue=new THREE.Color(P.sunlitFoliage),warmLeaves=leafHue.r>leafHue.g*1.15;
function animateMaterial(m:THREE.MeshToonMaterial,plants:boolean){
  const paint=m.onBeforeCompile;
  m.side=THREE.DoubleSide;
  m.vertexColors=plants;
  m.onBeforeCompile=(shader,r)=>{
    paint.call(m,shader,r);
    shader.uniforms.uClock=clock;
    shader.vertexShader='varying vec3 groundPos; uniform float uClock;\n'+(plants?'attribute float sway;\n':'')+
      shader.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        groundPos=position;
        ${plants?'transformed.x+=sway*(sin(position.x*1.6+position.z*.96+uClock*1.7)+.33*sin(position.z*2.3+uClock*2.8));':''}
      `);
    shader.fragmentShader='varying vec3 groundPos; uniform float uClock;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
      float d=groundPos.x*.43+groundPos.z*.35+.16*uClock;
      float cover=smoothstep(.15,.75,.5*sin(d)+.45*cos(d*1.3+groundPos.x*.52));
      float daylight=${P.time==='daylight'?'1.0':B.layers?'.8':'0.0'};
      vec2 p=groundPos.xz;
      float sweep=.56*sin(p.x*1.7+p.y*.87+.9*sin(p.y*1.26))+
                  .35*cos(p.y*2.12-p.x*.88)+.23*sin(p.x*4.7+p.y*2.35);
      float sunlit=smoothstep(-.77,.64,sweep+.16*cos(p.y*3.8)-cover*.61);
      float petal=smoothstep(.42,.75,diffuseColor.b);
      vec3 shade=outgoingLight*${B.layers&&warmLeaves?'vec3(.5,.47,.62)':'vec3(.24,.61,.78)'}+vec3(.002,.013,.032);
      vec3 warm=outgoingLight*vec3(1.43,1.33,.88)+vec3(.037,.033,.002);
      vec3 leaves=mix(shade,warm,sunlit);
      vec3 flowers=outgoingLight*mix(1.15,.91,cover);
      outgoingLight=mix(outgoingLight,mix(leaves,flowers,petal),daylight);
      outgoingLight*=mix(vec3(1.),vec3(.61,.75,.87),cover*(1.-daylight*.56));
      #include <opaque_fragment>`);
    if(B.layers)gustMaterial(shader,plants);
  };
  m.customProgramCacheKey=()=>plants?'folded':'field';
  return m;
}

function landscape(scene:THREE.Scene,w:number,h:number){
  const group=new THREE.Group();
  worldGroup=group;
  group.rotation.y=-B.camera.az*D;
  scene.add(group);
  if(B.water?.shore){
    addLake(group,B.water,w,h);
    if(B.bank)addBanks(group,B.water,B.bank);
  }else if(B.water){
    const w=B.water;
    const ripples=mk(2048,512),brush=ripples.getContext('2d')!,r=rng(B.seed+110);
    brush.fillStyle=w.color;brush.fillRect(0,0,2048,512);
    const reflection=1024+Math.tan((B.sun.az-B.camera.az)*D)*w.end*8.53;
    for(let i=0;i<7500;i++){
      const x=r()*2048,y=r()*512;
      const bright=Math.abs(x-reflection)<r()*80;
      brush.fillStyle=bright?P.cloudLit:r()<.48?P.hazeColor:P.shadowTint;
      brush.globalAlpha=bright?.51:.16;
      dab(brush,x,y,1+12*r(),.36+r()*.91,.15);
    }
    const waterMap=new THREE.CanvasTexture(ripples);
    waterMap.colorSpace=THREE.SRGBColorSpace;
    const water=new THREE.Mesh(new THREE.PlaneGeometry(240,w.end-w.start),paintMat('#ffffff','#b7c9df',waterMap));
    water.rotation.x=-Math.PI/2;water.position.set(0,w.level,-(w.start+w.end)/2);
    group.add(water);
  }
  const m=B.meadow;
  if(!m)return;
  const hidden=B.layers&&ONLY&&ONLY!=='fg';
  const random=rng(B.seed),petalRandom=rng(B.seed+61);
  const spread=Math.tan(B.camera.verticalFov*D/2)*B.camera.aspect*1.45;
  const ground=(x:number,d:number)=>-.045*d+.07*Math.sin(.83*x+.23*d)+
    m.rise*(Math.max(-x,0)*4.6+Math.max(x,0)*1.65)+.12*Math.sin(.61*d+.32*x);
  const page=mk(2048,2048),g=page.getContext('2d')!;
  g.fillStyle='#93ab55';g.fillRect(0,0,2048,2048);
  for(let i=0;i<62000;i++){
    const x=random()*2048,y=random()*2048,w=(i<4500?130:23)*(.24+random());
    const t=.5+.19*Math.sin(.014*x+.031*y)+.12*Math.cos(.021*x-.01*y)+.28*(random()-.5);
    const color=new THREE.Color(P.shadowFoliage).lerp(new THREE.Color(P.sunlitFoliage),t);
    g.fillStyle=color.getStyle();
    dab(g,x,y,w,w*(.11+random()*.42),w*.21*Math.sin(y*.013));
  }
  const map=new THREE.CanvasTexture(page);
  map.colorSpace=THREE.SRGBColorSpace;map.anisotropy=8;
  setGround(ground);
  const reach=B.layers?travel():0;
  const plane=new THREE.PlaneGeometry(1,1,160,160);
  const pos=plane.attributes.position,uv=plane.attributes.uv;
  for(let i=0;i<pos.count;i++){
    const d=1+uv.getY(i)*(m.far-1),x=(uv.getX(i)*2-1)*(d*spread+reach);
    pos.setXYZ(i,x,ground(x,d),-d);
  }
  plane.computeVertexNormals();
  group.add(new THREE.Mesh(plane,animateMaterial(paintMat('#fffbe5','#88adbe',map),false)));

  // Batch school garden folds into one mesh. Each vertex stores its distance from the anchor.
  const xyz:number[]=[],colors:number[]=[],weights:number[]=[];
  function tri(a:THREE.Vector3,b:THREE.Vector3,c:THREE.Vector3,color:THREE.Color,root:number){
    for(const v of [a,b,c]){
      xyz.push(v.x,v.y,v.z);colors.push(color.r,color.g,color.b);
      weights.push(Math.max(0,v.y-root)*.115);
    }
  }
  for(let i=0;i<m.grass;i+=8){
    const d=m.near+(m.far-m.near)*random()**2;
    const x=(random()*2-1)*(spread*d+reach);
    const tone=.26+.18*Math.sin(.87*x+d*.48)+.12*Math.cos(d*1.5-x*.45)+.09*random();
    for(let j=0;j<8;j++){
      const a=random()*Math.PI*2;
      const dir=new V(Math.cos(a),0,Math.sin(a)),perp=new V(-dir.z,0,dir.x);
      const base=new V(x+.22*(random()-.5),0,-d+.23*(random()-.5));
      base.y=ground(base.x,-base.z)-.016;
      const h=.085+random()*.23;
      const tip=base.clone().addScaledVector(dir,h*(.14+random()*.42));tip.y+=h;
      const mid=base.clone().lerp(tip,.52);mid.y+=h*.095;
      const width=.008+random()*.016;
      const ink=new THREE.Color(P.shadowFoliage).lerp(new THREE.Color(P.sunlitFoliage),tone+random()*.17);
      for(const sign of [-1,1]){
        const edge=mid.clone().addScaledVector(perp,width*sign);edge.y-=.007;
        const shoulder=base.clone().lerp(edge,.53).addScaledVector(perp,width*.23*sign);
        const shade=ink.clone().multiplyScalar(sign===1?.83:1);
        tri(base,shoulder,mid,shade,base.y);tri(mid,shoulder,edge,shade,base.y);
        const far=edge.clone().lerp(tip,.54).addScaledVector(perp,width*.14*sign);
        far.y+=h*.037;
        const light=shade.clone().lerp(new THREE.Color(P.sunlitFoliage),.18);
        tri(mid,edge,far,shade,base.y);
        tri(mid,far,tip,light,base.y);
      }
    }
  }
  for(const zone of m.flowers){
    const petal=new THREE.Color(zone.petals),gold=new THREE.Color(zone.center);
    // Seed each drift independently of the number and orientation of petals.
    for(let i=0;i<zone.count;){
      const depth=zone.near+(zone.far-zone.near)*random();
      const x=(2*random()-1)*(depth*spread+reach);
      const groupSize=Math.min(zone.count-i,4+Math.floor(random()*17));
      const radiusX=.15+.32*random()+depth*.025;
      const lean=random()-.5;
      for(let k=0;k<groupSize;k++,i++){
        const a=random()*Math.PI*2;
        const distance=Math.sqrt(random())*(random()<.14?1.85:1);
        const dx=Math.cos(a)*distance*radiusX;
        const dz=Math.sin(a)*distance*radiusX*.68+dx*lean;
        const d=THREE.MathUtils.clamp(depth+dz,zone.near,zone.far);
        const root=new V(x+dx,0,-d);
        root.y=ground(root.x,d)-.01;
        const head=root.clone().add(new V(.18*(random()-.5)+.11*lean,.24+random()*.29,.09*(random()-.5)));
        const yaw=lean*1.4+(random()-.5)*2.2;
        const tilt=-.21+1.38*random();
        const u=new V(Math.cos(yaw),0,Math.sin(yaw));
        const v=new V(Math.sin(yaw)*Math.cos(tilt),Math.sin(tilt),-Math.cos(yaw)*Math.cos(tilt));
        const normal=u.clone().cross(v);
        const depression=Math.atan2(B.camera.eye-head.y,d)+B.camera.el*D;
        const screenY=.5-.5*Math.tan(depression)/Math.tan(B.camera.verticalFov*D/2);
        const close=1-THREE.MathUtils.smoothstep(screenY,.02,.14);
        const radius=zone.size*(.47+random()*.79)*(1+.64*close);
        tri(root,head,head.clone().addScaledVector(u,.008),new THREE.Color('#68843b'),root.y);
        const radial=(a:number,s:number)=>head.clone().addScaledVector(u,radius*s*Math.cos(a)).addScaledVector(v,radius*s*Math.sin(a));
        const center=head.clone().addScaledVector(normal,.13*radius);
        const count=9+Math.floor(petalRandom()*6),offset=petalRandom()*Math.PI;
        for(let j=0;j<count;j++){
          const a=offset+j*Math.PI*2/count,spread=(.53+petalRandom()*.26)*Math.PI/count;
          const length=.8+petalRandom()*.25;
          const left=radial(a-spread,length*.73),right=radial(a+spread,length*.73);
          const lTip=radial(a-spread*.62,length),rTip=radial(a+spread*.62,length*.96);
          const shadow=petal.clone().multiplyScalar(.71+.17*petalRandom());
          tri(head,left,right,shadow,root.y);
          tri(left,lTip,right,petal,root.y);
          tri(right,lTip,rTip,petal,root.y);
          const tint=gold.clone().multiplyScalar(.85+.15*Math.sin(a));
          tri(center,radial(a,.29).addScaledVector(normal,.04*radius),radial(a+Math.PI*2/count,.29).addScaledVector(normal,.04*radius),tint,root.y);
        }
      }
    }
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3));
  geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  geo.setAttribute('sway',new THREE.Float32BufferAttribute(weights,1));
  geo.computeVertexNormals();
  group.add(new THREE.Mesh(geo,animateMaterial(paintMat('#fffef0','#c9d7ec',undefined,'#ffffff',.015),true)));
  if(hidden)group.children.forEach(o=>{o.visible=false});
}

export function world(w:number,h:number):Stage{
  const r=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});
  const scale=Math.max(w,h)<=2048?2:1;
  r.setSize(w*scale,h*scale,false);
  const scene=new THREE.Scene();
  scene.background=new THREE.Color(P.skyZenith);
  const bd=new THREE.Group();if(!B.layers)bd.add(...backdropBands(true));scene.add(bd);
  const sun=new THREE.DirectionalLight(0xffffff,3.2);sun.position.copy(sunlight);scene.add(sun);
  landscape(scene,w,h);
  const cam=new THREE.PerspectiveCamera(B.camera.verticalFov,w/h,.05,3000);
  cam.position.y=B.camera.eye;
  cam.lookAt(cam.position.clone().add(direction(B.camera.az,B.camera.el)));
  if(B.layers)rig=buildLayers(scene,worldGroup,cam,h*scale);
  if(B.castle || B.sakura)addSakuraStage(scene,cam);
  let target:THREE.WebGLRenderTarget|undefined;
  if(B.layers){
    target=new THREE.WebGLRenderTarget(w*scale,h*scale,{type:THREE.HalfFloatType});
    target.depthTexture=new THREE.DepthTexture(w*scale,h*scale,THREE.UnsignedIntType);
  }
  const fx=new EffectComposer(r,target);
  fx.addPass(new RenderPass(scene,cam));
  if(B.layers&&!OFF.has('blur'))fx.addPass(groundFocus(cam));
  const bloom=B.bloom??{strength:.123,radius:.15,threshold:.92,glow:.012,glowThreshold:.6};
  if(!OFF.has('bloom'))fx.addPass(new UnrealBloomPass(new THREE.Vector2(w,h),bloom.strength,bloom.radius,bloom.threshold));
  if(!OFF.has('bloom'))fx.addPass(new UnrealBloomPass(new THREE.Vector2(w,h),bloom.glow,.6,bloom.glowThreshold));
  // Compress only bright linear values after bloom so the snow keeps its brushwork.
  if(B.bloom)fx.addPass(new ShaderPass({
    uniforms:{tDiffuse:{value:null}},
    vertexShader:GRADE.vertexShader,
    fragmentShader:`uniform sampler2D tDiffuse; varying vec2 vUv;
      void main(){
        vec3 c=texture2D(tDiffuse,vUv).rgb;
        vec3 excess=max(c-.68,vec3(0.));
        gl_FragColor=vec4(min(c,vec3(.68))+.32*(1.-exp(-excess/.32)),1.);
      }`
  }));
  const shafts=new ShaderPass(SHAFTS),grade=new ShaderPass(GRADE);
  if(P.time==='daylight'){const wide=new WideBlur(w,h),go=grade.render.bind(grade);grade.render=(a,to,read,d,m)=>{grade.uniforms.tGlow.value=wide.of(a,read.texture);go(a,to,read,d,m)}}
  fx.addPass(new OutputPass());
  if(!OFF.has('grade')){fx.addPass(shafts);fx.addPass(grade)}
  return {r,scene,bd,cam,fx,shafts,grade,pastel:true};
}
export function aim(st:Stage,frame:number){
  const {cam,bd,shafts,grade}=st;
  clock.value=frame/30;
  if(rig)rig.update(frame/30);
  cam.updateMatrixWorld(true);bd.position.copy(cam.position);
  SUNV.value.copy(sunlight).transformDirection(cam.matrixWorldInverse);
  const sp=cam.position.clone().addScaledVector(sunlight,1000).project(cam);
  shafts.uniforms.uSun.value.set(.5+.5*sp.x,.5+.5*sp.y);
  shafts.uniforms.uStr.value=sp.z<1?Math.max(0,1-Math.max(Math.abs(sp.x),Math.abs(sp.y))*.58)*.35:0;
  grade.uniforms.uFrame.value=0;
}
