import * as THREE from 'three';
import {EffectComposer} from 'three/examples/jsm/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/examples/jsm/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/examples/jsm/postprocessing/OutputPass.js';
import {WideBlur} from '../optics';
import {ShaderPass} from 'three/examples/jsm/postprocessing/ShaderPass.js';
import {CONTACT,LIGHT,mk,PhotoCamera,SOFT,texture} from './util';
import {buildings,crowd,Ctx,ground,props,signs,sky,skyline,Tick,trees,vehicles} from './world';
import {builds} from './builds';
import {resolve,under} from './profiles';
import {AIR} from './nature';
import {TOWN} from './facades';
import {setGusts} from '../motion/wind';
import {GROUP,PAINTED,PAINTED_CALL,paintedUniforms,setPainted} from './painted';

// Drafted lines, haze edge fade, brush smoothing and the film grade, all in one pass.
const LOOK={
  uniforms:{tDiffuse:{value:null},tDepth:{value:null},tNormal:{value:null},tNDepth:{value:null},uRange:{value:new THREE.Vector2()},uFocus:{value:new THREE.Vector2(120,0)},uFade:{value:new THREE.Vector2(170,760)},uScale:{value:2},uFrame:{value:0},uBrush:{value:.6},uInk:{value:.8},uLine:{value:new THREE.Color('#242a46')},uShade:{value:new THREE.Color('#3b4f8f')},uWarm:{value:.5},uSat:{value:1.12},uCon:{value:1},tGlow:{value:null},uOptic:{value:new THREE.Vector3()},uGlow:{value:new THREE.Color('#ffd9a6')},uSoft:{value:new THREE.Vector2(200,1200)},uLineFar:{value:new THREE.Color('#242a46')},uLineAt:{value:new THREE.Vector2()},...paintedUniforms()},
  vertexShader:'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader:`uniform sampler2D tDiffuse,tDepth,tNormal,tNDepth; uniform vec2 uRange,uFocus,uFade; uniform sampler2D tGlow; uniform vec3 uOptic,uGlow; uniform vec2 uSoft; uniform vec3 uLineFar;uniform vec2 uLineAt;uniform float uInk,uWarm,uSat,uCon,uScale,uFrame,uBrush; uniform vec3 uShade,uLine; varying vec2 vUv;
  float far_(float z){return uRange.x*uRange.y/(uRange.y-z*(uRange.y-uRange.x));}
  float metres(vec2 p){return far_(texture2D(tDepth,p).x);}
  float hard(vec2 p){return far_(texture2D(tNDepth,p).x);}
  vec3 nrm(vec2 p){return texture2D(tNormal,p).xyz*2.-1.;}
  float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
  float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
  vec3 quad(vec2 px,vec2 s,out float v){vec3 a=vec3(0.),b=vec3(0.);for(int i=0;i<2;i++)for(int j=0;j<2;j++){vec3 c=texture2D(tDiffuse,vUv+px*s*(vec2(float(i),float(j))*1.1+.4)).rgb;a+=c;b+=c*c;}a/=4.;b=b/4.-a*a;v=b.r+b.g+b.b;return a;}
  ${PAINTED}
  void main(){
    vec2 px=1./vec2(textureSize(tDiffuse,0)); float d=metres(vUv); vec2 e=(vUv-.5)*smoothstep(.12,.5,dot(vUv-.5,vUv-.5))*.0011;
    vec3 c=vec3(texture2D(tDiffuse,vUv+e).r,texture2D(tDiffuse,vUv).g,texture2D(tDiffuse,vUv-e).b);
    // smallest-variance quadrant: flattens speckle into dabs and leaves edges alone
    if(uP.x>0.)c=mix(c,dabs(px*uScale*uP.y*mix(1.,1.35,smoothstep(uSoft.x*.5,uSoft.y,d))*mix(.55,1.,smoothstep(6.,22.,d))),uP.x);else if(uBrush>0.){float a,b,g,f;vec2 q=px*uScale*.5;vec3 A=quad(q,vec2(1,1),a),B=quad(q,vec2(-1,1),b),G=quad(q,vec2(1,-1),g),F=quad(q,vec2(-1,-1),f);vec3 k=A;float m=a;if(b<m){m=b;k=B;}if(g<m){m=g;k=G;}if(f<m){m=f;k=F;}c=mix(c,k,uBrush);}
    // air: past the hero ground, edges and contrast ease off. Only far samples are used, so nothing near smears outward
    float airy=uOptic.z>0.?smoothstep(uSoft.x,uSoft.y,d):0.;
    if(airy>0.){vec3 s=c;float n=1.;for(int i=0;i<12;i++){float a=2.399963*float(i),q=sqrt((float(i)+.5)/12.);vec2 p=vUv+px*uScale*1.5*q*vec2(cos(a),sin(a));float k=step(uSoft.x,metres(p));s+=texture2D(tDiffuse,p).rgb*k;n+=k;}c=mix(c,s/n,airy);float l=dot(c,vec3(.299,.587,.114));c=mix(c,vec3(.60,.69,.75)*(.55+.6*l),.1*airy*step(d,8000.)*(1.-smoothstep(.72,.95,l)));}
    float r=min(14.,uFocus.y*abs(1./d-1./uFocus.x)*float(textureSize(tDiffuse,0).y)/1308.);
    if(r>.6){vec3 s=c;float n=1.;for(int i=0;i<28;i++){float a=2.399963*float(i),q=sqrt((float(i)+.5)/28.);s+=texture2D(tDiffuse,vUv+px*r*q*vec2(cos(a),sin(a))).rgb;n+=1.;}c=s/n;}
    // one output pixel wide: half a pixel either side
    vec2 o=px*max(.75,uScale*.5); float D=hard(vUv),n0=step(D*.985,d);           // no line through leaves or people in front
    float a1=hard(vUv+vec2(-o.x,-o.y)),b1=hard(vUv+o),a2=hard(vUv+vec2(o.x,-o.y)),b2=hard(vUv+vec2(-o.x,o.y));
    float depthEdge=smoothstep(.010,.035,(abs(a1+b1-2.*D)+abs(a2+b2-2.*D))/D);
    vec3 n1=nrm(vUv-o),n2=nrm(vUv+o),n3=nrm(vUv+vec2(o.x,-o.y)),n4=nrm(vUv+vec2(-o.x,o.y));
    float normalEdge=smoothstep(.25,.6,length(n1-n2)+length(n3-n4));
    float line=max(depthEdge,normalEdge*.85)*(1.-smoothstep(uFade.x,uFade.y,D))*n0;
    float leaf=smoothstep(.02,.06,(abs(metres(vUv-vec2(o.x,0.))+metres(vUv+vec2(o.x,0.))-2.*d)+abs(metres(vUv-vec2(0.,o.y))+metres(vUv+vec2(0.,o.y))-2.*d))/d)*(1.-n0)*.35*(1.-uP.x);
    vec3 ln=uLine;if(uLineAt.y>0.){float k=smoothstep(uLineAt.x,uLineAt.y,D);ln=mix(ln,uLineFar,k);line*=1.-.42*k;}   // far lines turn soft and warm
    if(uP.x>0.){float l0=dot(c,vec3(.299,.587,.114));ln=mix(c*.42,uDark*.5,.35)/max(.3,.55+.5*l0);line*=mix(.62,.3,smoothstep(.45,.85,l0));}   // painted: a darker local colour, weak on lit sides
    c=mix(c,ln*(.55+.5*dot(c,vec3(.333))),max(line*mix(1.,.6,smoothstep(60.,240.,D)),leaf)*uInk);
    if(uOptic.z>0.){vec3 w=texture2D(tGlow,vUv).rgb;float l=dot(w,vec3(.299,.587,.114));   // sunlit diffusion, then a warm halation around what is bright
      c=mix(c,1.-(1.-c)*(1.-w*.55),uOptic.y);c+=(1.-clamp(c,0.,1.))*uGlow*smoothstep(.3,.95,l)*uOptic.x;}
    c=clamp(c,0.,1.);   // the contrast curve below turns over above white
    float y=dot(c,vec3(.299,.587,.114));
    c=mix(c,c+uShade*.075,1.-smoothstep(0.,.45,y));
    c=mix(c,c*vec3(1.05,1.0,.94)+vec3(.014,.009,0.),smoothstep(.55,1.,y)*uWarm);
    c=mix(vec3(dot(c,vec3(.299,.587,.114))),c,uSat);
    if(uCon!=1.){float L=dot(c,vec3(.299,.587,.114)),M=clamp(.5+(L-.5)*uCon-(uCon-1.)*.12*(1.-L),0.,1.);c*=M/max(L,.003);}
    c=c*c*(3.-2.*c)*.4+c*.6;
    ${PAINTED_CALL}
    vec2 g=vUv/px/uScale; float paper=vn(g*vec2(.21,.34))*.5+vn(g*vec2(.7,1.1))*.5; float gr=1.-.7*uP.x;c*=1.+(paper-.5)*.045*gr;
    c+=(h1(g+fract(uFrame*.071)*91.)-.5)*.018*gr;
    if(uOptic.z>0.){float m=1.-smoothstep(.75,1.,dot(c,vec3(.333)))*.6;c*=1.+(vn(g*vec2(.05,.075))-.5)*.014*uOptic.z+(vn(g*vec2(1.3,.45)+7.)-.5)*.04*uOptic.z*gr;c+=(h1(g*1.7+fract(uFrame*.053)*57.)-.5)*.022*uOptic.z*m*gr;}
    vec2 v=vUv-.5; c*=1.-.14*smoothstep(.2,.62,dot(v,v));
    gl_FragColor=vec4(clamp(c,0.,1.),1.);
  }`};
export function photoStage(scene_:any,width:number,height:number,off:Set<string>,swap?:string|null){
  if(!swap&&!off.has('painted')&&scene_.painted?.over)scene_=under(scene_,scene_.painted.over);   // sky and haze colours that belong to the painted finish
  for(const k of ['photo','sun','sky','ground'])if(!scene_[k])throw Error('The scene needs '+k);
  const s=resolve(scene_,swap);if(scene_.lampsOff){s.rooms=0;s.lit=0}AIR.k=s.look?.greenAir??1;Object.assign(TOWN,{age:off.has('weather')?0:s.age,lit:s.lit,rooms:s.rooms});LIGHT.uChip.value=s.chip;LIGHT.uGlare.value=s.glare;LIGHT.uSpill.value.forEach(v=>v.set(0,0,0,0));
  const r=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true}),scale=width*height*4<=14e6?2:1,VW=s.view,fullW=VW?width*s.photo.width/Math.min(VW.from[2],VW.to[2]):width,fullH=VW?fullW*s.photo.height/s.photo.width:height;   // counted in pixels, so tall frames are supersampled too
  r.setSize(width*scale,height*scale,false);r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFShadowMap;
  const scene=new THREE.Scene(),pc=new PhotoCamera(s.photo),cam=new THREE.PerspectiveCamera(s.photo.fov,s.photo.width/s.photo.height,s.photo.near??4,9000),ticks:Tick[]=[];
  scene.background=new THREE.Color(s.sky.stops[0][1]);
  if(!off.has('haze'))scene.fog=new THREE.FogExp2(s.haze?.color??'#bcd8ee',s.haze?.density??.0009);
  const D=Math.PI/180,sun=new THREE.Vector3(Math.sin(s.sun.az*D)*Math.cos(s.sun.el*D),Math.sin(s.sun.el*D),-Math.cos(s.sun.az*D)*Math.cos(s.sun.el*D));
  cam.layers.enable(SOFT);LIGHT.uLit.value.set(s.sun.lit??'#fff4de').multiplyScalar(s.sun.gain??1.1);LIGHT.uShade.value.set(s.sun.shade??'#8296c4');LIGHT.uShadeG.value.set(s.sun.ground??s.sun.shade??'#8296c4');LIGHT.uSpark.value.set(s.sun.spark??'#ffc27a');
  const area=s.shadowArea??{x:0,z:-110,size:130},key=new THREE.DirectionalLight(s.sun.color??'#fff0d2',s.sun.power??3.1);
  key.target.position.set(area.x,0,area.z);key.position.copy(key.target.position).addScaledVector(sun,area.close?50:320);key.castShadow=true;key.shadow.mapSize.set(8192,8192);
  Object.assign(key.shadow.camera,{left:-area.size,right:area.size,top:area.size,bottom:-area.size,...(area.close?{near:5,far:110}:{near:40,far:700})});key.shadow.bias=area.close?-.00015:-.0004;key.shadow.normalBias=area.close?.012:.09;key.shadow.radius=1.4;
  scene.add(key,key.target,new THREE.HemisphereLight(s.ambient?.sky??'#9db9ff',s.ambient?.ground??'#8d86a8',s.ambient?.power??1.5));
  setGusts(([0,18,36,54] as number[]).flatMap(o=>[[1.2,.4,.6,1.3],[3.4,.75,.5,1.4],[6,1,.45,1.5],[9.6,.5,.6,1.4],[13,.65,.5,1.5]].map(([t,a,u,d])=>[t+o,a,u,d] as [number,number,number,number])),off.has('wind')?0:s.wind??.8);
  const x:Ctx={s,pc,scene,ticks,screen:VW?(VW.cap??Math.min(fullH*scale,Math.max(4000,Math.min(5200,fullH*1.15)))):fullH*scale,blocks:new Map(),sun,cam};
  // plants press their shadow into this map while they are built
  CONTACT.on.value=0;CONTACT.g=null;if(s.day&&s.terrain){const n=mk(3072,3072),q=area.size*1.6;CONTACT.g=n.getContext('2d')!;CONTACT.rect=[area.x-q/2,area.z-q*.42,q,q];CONTACT.box.value.set(...CONTACT.rect as [number,number,number,number]);CONTACT.map.value=texture(n)}
  sky(x);ground(x);buildings(x);signs(x);skyline(x);vehicles(x);crowd(x);trees(x);props(x);builds(x);if(CONTACT.g){CONTACT.map.value!.needsUpdate=true;CONTACT.on.value=1}
  const target=new THREE.WebGLRenderTarget(width*scale,height*scale,{type:THREE.HalfFloatType,samples:4});target.depthTexture=new THREE.DepthTexture(width*scale,height*scale,THREE.UnsignedIntType);
  const fx=new EffectComposer(r,target),rp=new RenderPass(scene,cam);fx.addPass(rp);
  // the finishing pass needs the depth of the untouched render
  let depth:THREE.Texture|null=null;const rr=rp.render.bind(rp);rp.render=(a,b,read,d,m)=>{rr(a,b,read,d,m);depth=read.depthTexture};
  const b=s.bloom??{strength:.22,radius:.5,threshold:.92};if(!off.has('bloom')){fx.addPass(new UnrealBloomPass(new THREE.Vector2(width,height),b.strength,b.radius,b.threshold));fx.addPass(new UnrealBloomPass(new THREE.Vector2(width/2,height/2),b.glow??b.strength*.45,.95,b.glowThreshold??b.threshold*.88))}   // tight sparkle, then a wide soft glow
  // drafted lines need clean world shapes: normals and depth of the hard objects only
  const nt=new THREE.WebGLRenderTarget(width*scale,height*scale,{minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter});nt.depthTexture=new THREE.DepthTexture(width*scale,height*scale,THREE.UnsignedIntType);
  const nm=new THREE.MeshNormalMaterial({side:THREE.DoubleSide});
  const drafting=()=>{const bg=scene.background,fog=scene.fog,sh=r.shadowMap.autoUpdate;scene.background=null;scene.fog=null;r.shadowMap.autoUpdate=false;scene.overrideMaterial=nm;cam.layers.disable(SOFT);r.setRenderTarget(nt);r.setClearColor('#8080ff',1);r.clear();r.render(scene,cam);r.setRenderTarget(null);cam.layers.enable(SOFT);scene.overrideMaterial=null;scene.background=bg;scene.fog=fog;r.shadowMap.autoUpdate=sh};
  // cinema softness for daylight: a very wide blur of the finished picture, kept small and added back in the look pass
  const op=off.has('optics')?null:s.optics,wide=new WideBlur(width,height);
  fx.addPass(new OutputPass());const pt=off.has('painted')?null:s.painted,grp=pt?new ShaderPass(GROUP):null;if(grp){const gr=grp.render.bind(grp);grp.render=(a,w,read,d,m)=>{grp.uniforms.tDepth.value=depth;gr(a,w,read,d,m)};fx.addPass(grp)}const look=new ShaderPass(LOOK);look.uniforms.uRange.value.set(s.photo.near??4,9000);
  const g=s.look??{};look.uniforms.uInk.value=off.has('ink')?0:g.ink??.8;look.uniforms.uLine.value.set(g.line??'#242a46').convertLinearToSRGB();if(g.lineFar){look.uniforms.uLineFar.value.set(g.lineFar).convertLinearToSRGB();look.uniforms.uLineAt.value.set(...(g.lineAt??[12,40]) as [number,number])}else look.uniforms.uLineAt.value.set(0,0);look.uniforms.uFade.value.set(...(g.inkFade??[170,760]) as [number,number]);look.uniforms.uBrush.value=off.has('brush')?0:g.brush??.55;look.uniforms.uScale.value=scale;look.uniforms.tNormal.value=nt.texture;look.uniforms.tNDepth.value=nt.depthTexture;look.uniforms.uWarm.value=g.warm??.5;look.uniforms.uSat.value=g.saturation??1.12;look.uniforms.uCon.value=g.contrast??1;look.uniforms.uShade.value.set(g.shade??'#3b4f8f');
  setPainted(look,grp,pt,s,scale*height/1000);
  const lr=look.render.bind(look);look.render=(a,w,read,d,m)=>{look.uniforms.tDepth.value=depth;if(op||pt){look.uniforms.tGlow.value=wide.of(a,read.texture);if(op){look.uniforms.uOptic.value.set(op.halation,op.diffuse,op.grain);look.uniforms.uGlow.value.set(op.glow).convertLinearToSRGB()}look.uniforms.uSoft.value.set(...(s.soft??[200,1200]) as [number,number])}lr(a,w,read,d,m)};fx.addPass(look);
  const c=s.camera??{},mv=(q:[number,number]|undefined,k:number)=>q?q[0]+(q[1]-q[0])*k:0,still=off.has('camera')||c.move==='none'||!s.camera;
  return{fx,r,seconds:c.seconds??10,draw(f:number){
    const t=f/30,u=Math.min(1,Math.max(0,t/(c.seconds??10))),k=still?0:.5*u+.5*u*u*(3-2*u);
    cam.position.set(still?0:mv(c.x,k),pc.H+(still?0:mv(c.y,k)),still?0:-mv(c.forward,k));cam.rotation.order='YXZ';
    cam.rotation.set(-pc.p+(still?0:mv(c.tilt,k)*D),still?0:-mv(c.pan,k)*D,0);
    if(c.lens&&!still){cam.fov=s.photo.fov*mv(c.lens,k);cam.updateProjectionMatrix()}
    if(VW){const e=VW.ease==='linear'?u:u*u*(3-2*u),q=[0,1,2].map(i=>VW.from[i]+(VW.to[i]-VW.from[i])*e),w=q[2],h=w*height/width,W=s.photo.width,H=s.photo.height;cam.setViewOffset(W,H,Math.max(VW.free?-1e4:0,Math.min(VW.free?1e4:W-w,q[0]-w/2)),Math.max(VW.free?-1e4:0,Math.min(VW.free?1e4:H-h,q[1]-h/2)),w,h)}
    look.uniforms.uFocus.value.set(1/((1-k)/(s.focus?.[0]??120)+k/(s.focus?.[1]??s.focus?.[0]??120)),off.has('blur')?0:s.aperture??0);
    for(const q of ticks)q(t);look.uniforms.uFrame.value=Math.floor(f/2);if(!off.has('ink'))drafting();fx.render();
  }};
}
