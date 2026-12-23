import * as THREE from 'three';
export type P2=[number,number];
export type C2=CanvasRenderingContext2D;
export const mk=(w:number,h:number)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(w));c.height=Math.max(1,Math.ceil(h));return c};
export function rng(seed:number){let a=(seed*2654435761)>>>0||1;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
export const mixc=(a:string,b:string,t:number)=>'#'+new THREE.Color(a).lerp(new THREE.Color(b),t).getHexString();
export const shadeOf=(c:string,k:number)=>k<1?mixc(c,'#0d1730',1-k):mixc(c,'#fff8ea',Math.min(1,k-1));
export function texture(c:HTMLCanvasElement,repeat=false){const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=16;if(repeat)t.wrapS=t.wrapT=THREE.RepeatWrapping;return t}

/** The camera is recovered from two readings: the horizon row and the lens angle. After that every
 *  photo position can be turned into a place on the ground, or a height on a wall. */
export class PhotoCamera{
  F:number;p:number;H:number;w:number;h:number;
  constructor(s:{width:number;height:number;horizon:number;fov:number;eye:number}){
    this.w=s.width;this.h=s.height;this.H=s.eye;
    this.F=s.height/2/Math.tan(s.fov*Math.PI/360);
    this.p=Math.atan((s.height/2-s.horizon)/this.F);
  }
  ray(x:number,y:number){
    const a=(x-this.w/2)/this.F,b=(this.h/2-y)/this.F,c=Math.cos(this.p),s=Math.sin(this.p);
    return new THREE.Vector3(a,b*c-s,-(b*s+c));
  }
  ground(x:number,y:number,level=0){
    const d=this.ray(x,y);
    if(d.y>-.004)throw Error(`Photo point ${x},${y} is not below the horizon`);
    const k=(this.H-level)/-d.y;
    return new THREE.Vector3(d.x*k,level,d.z*k);
  }
  /** Height of the photo row y on a vertical line standing at ground point g. */
  heightAt(g:THREE.Vector3,y:number){
    const v=(this.h/2-y)/this.F,c=Math.cos(this.p),s=Math.sin(this.p),d=-g.z;
    return this.H+d*(v*c-s)/(c+v*s);
  }
  /** Where the sight line of a photo point meets a vertical plane through a and b. */
  onWall(x:number,y:number,a:THREE.Vector3,b:THREE.Vector3,push=0){
    const d=this.ray(x,y),t=b.clone().sub(a).setY(0).normalize(),n=new THREE.Vector3(-t.z,0,t.x);
    if(n.dot(a.clone().negate())<0)n.negate();
    const o=new THREE.Vector3(0,this.H,0),k=(a.clone().addScaledVector(n,push).sub(o).dot(n))/d.dot(n);
    return o.addScaledVector(d,k);
  }
}

/** Two-tone painted light with blue shade, cast shadows and a little brush variation. */
const steps=(()=>{const d=new Uint8Array(64);for(let i=0;i<64;i++)d[i]=i<33?0:i<37?120:255;const t=new THREE.DataTexture(d,64,1,THREE.RedFormat);t.minFilter=t.magFilter=THREE.LinearFilter;t.needsUpdate=true;return t})();
const round=(()=>{const d=new Uint8Array(64);for(let i=0;i<64;i++)d[i]=Math.round(5*Math.min(1,Math.max(0,(i-31)/27)))*51;const t=new THREE.DataTexture(d,64,1,THREE.RedFormat);t.minFilter=t.magFilter=THREE.LinearFilter;t.needsUpdate=true;return t})();   // five soft steps, for columns and round towers
type PaintOptions=THREE.MeshToonMaterialParameters&{wear?:boolean;chip?:boolean;brush?:number;flare?:number;curved?:boolean;press?:boolean};
/** Shared by every surface in a photo scene: warm light, cool shade, and the ground wear map in world metres. */
export const LIGHT={uLit:{value:new THREE.Color('#fff4de')},uShade:{value:new THREE.Color('#8296c4')},uShadeG:{value:new THREE.Color('#5f7cc0')},uSpark:{value:new THREE.Color('#ffc27a')},uChip:{value:1},uGlare:{value:1},uWear:{value:null as THREE.Texture|null},uRect:{value:new THREE.Vector4(0,0,1,1)},uSpill:{value:Array.from({length:8},()=>new THREE.Vector4())},uSpillC:{value:Array.from({length:8},()=>new THREE.Vector3())}};
/** Shadow pressed into the ground by plants: a map seen from above, in world metres. rect: x, z, width, depth. */
export const CONTACT={g:null as C2|null,rect:[0,0,1,1],tex:null as THREE.Texture|null,on:{value:0},map:{value:null as THREE.Texture|null},box:{value:new THREE.Vector4(0,0,1,1)}};
/** paintMat for photo scenes. The light only chooses between two art-directed colours, so shade is never grey.
 *  Every surface also gets brush variation. wear: ground dirt and tracks, and the deeper ground shade. chip: worn road paint (needs aEdge).
 *  flare: extra warm sun on the lit side only, bright enough to bloom. curved: a soft ramp for round things. */
export function paint(o:PaintOptions={}){
  const {wear,chip,brush=1,flare=0,curved,press=true,...p}=o,m=new THREE.MeshToonMaterial({gradientMap:curved?round:steps,...p});
  m.onBeforeCompile=sh=>{
    Object.assign(sh.uniforms,LIGHT,{uBrush:{value:brush},uFlare:{value:flare},uPress:press?CONTACT.on:{value:0},uPressMap:CONTACT.map,uPressBox:CONTACT.box});
    sh.vertexShader='varying vec3 vP;varying vec3 vWP;'+(chip?'attribute vec4 aEdge;varying vec4 vEdge;':'')+'\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvP=position;vWP=(modelMatrix*vec4(position,1.)).xyz;'+(chip?'vEdge=aEdge;':''));
    sh.fragmentShader=`uniform float uPress;uniform sampler2D uPressMap;uniform vec4 uPressBox;uniform vec3 uLit,uShade,uShadeG,uSpark;uniform float uBrush,uFlare,uChip,uGlare;uniform sampler2D uWear;uniform vec4 uRect;uniform vec4 uSpill[8];uniform vec3 uSpillC[8];varying vec3 vP;varying vec3 vWP;${chip?'varying vec4 vEdge;':''}
    float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
    float vno(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
    `+sh.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    { vec2 q=vec2(vP.x+vP.z*.73,vP.y+vP.z*.31);
      float fine=1.-smoothstep(.25,.9,fwidth(q.x)*2.3+fwidth(q.y)*6.);
      float b=(vno(q*vec2(.45,1.7))-.5)*.62+(vno(q*vec2(2.3,6.))-.5)*.5*fine;
      diffuseColor.rgb*=1.+uBrush*.16*b;
      ${wear?`vec2 w=(vWP.xz-uRect.xy)/uRect.zw;vec3 k=vec3(1.);if(w.x>0.&&w.x<1.&&w.y>0.&&w.y<1.){vec2 z=smoothstep(vec2(0.),vec2(.08),min(w,1.-w));k=mix(vec3(1.),texture2D(uWear,vec2(w.x,1.-w.y)).rgb,z.x*z.y);}diffuseColor.rgb*=k;`:'vec3 k=vec3(1.);'}
      ${chip?`float e=min(vEdge.z-abs(vEdge.x),vEdge.w-abs(vEdge.y));
      float n=vno(vWP.xz*3.7)*.55+vno(vWP.xz*11.)*.45,worn=vno(vWP.xz*1.3+9.)*.42+vno(vWP.xz*8.)*.33+vno(vWP.xz*vec2(19.,23.))*.25;
      if(e<(n-.46)*.17*uChip||worn>.79+(1.-uChip)*.2-(1.-k.r)*.16)discard;
      diffuseColor.rgb*=.86+.2*smoothstep(.7,.35,worn);`:''} }`)
    .replace('#include <opaque_fragment>',`{ float dl=dot(reflectedLight.directDiffuse,vec3(.299,.587,.114)),al=max(dot(diffuseColor.rgb,vec3(.299,.587,.114)),1e-3);
      float on=clamp(dl/(al*.7),0.,1.);outgoingLight=mix(${wear||chip?'uShadeG':'uShade'},uLit,on)*diffuseColor.rgb+totalEmissiveRadiance;
      if(uFlare>0.){float band=vno(vec2(vP.x*.22+vP.z*.22+vP.y*.05,vP.y*.045));outgoingLight+=uSpark*uFlare*uGlare*on*(diffuseColor.rgb*(.5+band)+.22*smoothstep(.55,.75,band)*smoothstep(.12,.5,al));} }
    if(uPress>0.){vec2 w=(vWP.xz-uPressBox.xy)/uPressBox.zw;if(w.x>0.&&w.x<1.&&w.y>0.&&w.y<1.){float up=smoothstep(.2,.6,inverseTransformDirection(normal,viewMatrix).y);outgoingLight*=mix(vec3(1.),vec3(.2,.25,.31),texture2D(uPressMap,vec2(w.x,1.-w.y)).a*(.35+.65*up)*(1.-smoothstep(.75,1.1,vWP.y)));}}
    for(int i=0;i<8;i++)if(uSpill[i].w>0.){vec3 a=uSpill[i].xyz-vWP;float d=length(a),k=max(0.,1.-d/uSpill[i].w);outgoingLight+=uSpillC[i]*k*k*(.3+.7*max(0.,dot(inverseTransformDirection(normal,viewMatrix),a/max(d,.01))))*(.2+1.5*diffuseColor.rgb);}
    #include <opaque_fragment>`);
  };
  m.customProgramCacheKey=()=>'photoPaint'+(wear?'W':'')+(chip?'C':'');return m;
}
/** Things on this layer are seen but never get drafted lines: sky, leaves, people, soft shadows. */
export const SOFT=1;
let blob:THREE.Texture|null=null;
export function contactTexture(){if(!blob){const c=mk(128,128),g=c.getContext('2d')!,q=g.createRadialGradient(64,64,8,64,64,63);q.addColorStop(0,'rgba(255,255,255,1)');q.addColorStop(.55,'rgba(255,255,255,.62)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,128,128);blob=texture(c)}return blob}
/** Soft dark patch under a car or a post. */
export function contact(l:number,w:number,k=.8){const g=new THREE.PlaneGeometry(l,w);g.rotateX(-Math.PI/2);const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:contactTexture(),color:'#0b1230',transparent:true,opacity:k,depthWrite:false}));m.layers.set(SOFT);m.renderOrder=1;return m}
export function dirt(g:C2,w:number,h:number,r:()=>number,amount=1){
  g.save();
  for(let i=0;i<w*h/2600*amount;i++){
    g.globalAlpha=.025+.045*r();g.fillStyle=r()<.55?'#26375c':'#fff3d6';
    const x=r()*w,y=r()*h,s=4+r()*26;g.beginPath();g.ellipse(x,y,s*(1+r()*2),s*.4,(r()-.5)*.5,0,7);g.fill();
  }
  g.restore();
}
