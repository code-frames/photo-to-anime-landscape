// The painted finish. It does to a photo scene what the hand-tuned rooftop backgrounds had from the start:
// small detail gathers into brush masses, shade is a colour instead of black, light is cream, far layers sink
// into coloured air, and bright shapes bleed a little into the film. Everything reads one table: `painted`.
import * as THREE from 'three';
const DEPTH=`uniform sampler2D tDiffuse,tDepth;uniform vec2 uRange;varying vec2 vUv;
  float met(vec2 p){float z=texture2D(tDepth,p).x;return uRange.x*uRange.y/(uRange.y-z*(uRange.y-uRange.x));}`;
/** Gathers speckle into masses. Neighbours count only when they are near in depth and not too different in colour,
 *  so a leaf crown flattens towards its own tone while its outline against the sky stays. */
export const GROUP={
  uniforms:{tDiffuse:{value:null},tDepth:{value:null},uRange:{value:new THREE.Vector2(1,9000)},uK:{value:new THREE.Vector2(.6,20)},uNear:{value:new THREE.Vector2(3,14)},uFar:{value:1.4},uCrisp:{value:.4}},
  vertexShader:'varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
  fragmentShader:`${DEPTH} uniform vec2 uK,uNear;uniform float uFar,uCrisp;
  void main(){vec2 px=1./vec2(textureSize(tDiffuse,0));vec4 o=texture2D(tDiffuse,vUv);vec3 c=o.rgb;float d=met(vUv),n=1.,R=uK.y*mix(1.,uFar,smoothstep(12.,45.,d));if(!(c.x+c.y+c.z>=0.&&c.x+c.y+c.z<30.)){c=texture2D(tDiffuse,vUv+px*2.).rgb;if(!(c.x+c.y+c.z>=0.&&c.x+c.y+c.z<30.))c=vec3(.4);}vec3 s=c;
    for(int i=0;i<44;i++){float a=2.399963*float(i),q=sqrt((float(i)+.5)/44.);vec2 p=vUv+px*R*q*vec2(cos(a),sin(a));vec3 k=texture2D(tDiffuse,p).rgb;if(!(k.x+k.y+k.z>=0.&&k.x+k.y+k.z<30.))continue;vec3 e=k-c;
      float w=exp(-dot(e,e)*mix(7.,4.5,smoothstep(20.,60.,d)))*exp(-abs(met(p)-d)/(d*mix(.16,.6,smoothstep(20.,45.,d))+.15)*1.2)*(1.-.5*q);s+=k*w;n+=w;}
    gl_FragColor=vec4(mix(c,s/n,uK.x*mix(uCrisp,1.,smoothstep(uNear.x,uNear.y,d))),o.a);}`};
/** Brush dabs: eight soft sectors round each point, the calmest ones win (a generalised Kuwahara filter). */
export const PAINTED=`uniform vec2 uP;uniform vec4 uQ,uR;uniform vec3 uDark,uLight,uAir,uWash;
  vec3 dabs(vec2 r){vec3 sum=vec3(0.);float tot=0.;for(int k=0;k<8;k++){float a0=.7853982*float(k);vec3 m=texture2D(tDiffuse,vUv).rgb*.6,v=m*m/.6;float n=.6;
      for(int j=1;j<=3;j++)for(int i=-1;i<=1;i++){if(j==1&&i!=0)continue;float a=a0+.27*float(i),q=float(j)/3.;vec3 c=texture2D(tDiffuse,vUv+r*q*vec2(cos(a),sin(a))).rgb;m+=c;v+=c*c;n+=1.;}
      m/=n;v=abs(v/n-m*m);float w=1./(1.+pow(255.*sqrt(v.r+v.g+v.b)*.16,6.));sum+=m*w;tot+=w;}return sum/max(tot,1e-6);}`;
export const PAINTED_CALL=`if(uP.x>0.){float sky=step(7500.,d),L=dot(c,vec3(.299,.587,.114));
      float air=uQ.w*smoothstep(uSoft.x*.7,uSoft.y,d)*(1.-sky);c=mix(c,uAir*(.62+.5*L),air);                                  // coloured air between the layers
      float gx=max(0.,c.g-max(c.r,c.b));c+=vec3(.20,-.26,.22)*gx*uR.z;float yx=max(0.,min(c.r,c.g)-c.b-.28);c+=vec3(-.18,-.24,.62)*yx*uR.z;                                                         // leaf green leans to olive, never neon
      L=dot(c,vec3(.299,.587,.114));float dk=1.-smoothstep(.1,.55,L),lt=smoothstep(.36,.85,L);
      vec3 tone=uDark/max(.05,dot(uDark,vec3(.299,.587,.114)));
      c=mix(c,L*tone,uQ.y*dk*(1.-sky*.6));                                                                                    // shade has a colour
      c=mix(c,c*uLight*1.04,uR.x*lt*(1.-sky*.35));                                                                            // light is cream
      c+=uDark*.22*(1.-smoothstep(0.,.2,L));c=c*(1.-uQ.x)+uDark*uQ.x*(1.-.55*L)+uQ.x*.4*L;                                                                          // nothing is black
      vec3 w=max(texture2D(tGlow,vUv).rgb-vec3(.40,.43,.46),0.)*uQ.z*1.5;c=1.-(1.-clamp(c,0.,1.))*(1.-min(w,vec3(.6)));         // film glow, screened
      float ws=clamp(1.-length((vUv-uWash.xy)*vec2(.8,.72)),0.,1.);c=1.-(1.-c)*(1.-uLight*uWash.z*ws*ws);                       // light coming from the sun's side
      c=mix(vec3(dot(c,vec3(.299,.587,.114))),c,uR.y);c=clamp(c,0.,1.);c=mix(c,c*c*(3.-2.*c),uR.w);}                              // the middle opens up again, the floor stays coloured`;
export const paintedUniforms=()=>({uP:{value:new THREE.Vector2()},uQ:{value:new THREE.Vector4()},uR:{value:new THREE.Vector4(0,1,0,0)},uDark:{value:new THREE.Color()},uLight:{value:new THREE.Color()},uAir:{value:new THREE.Color()},uWash:{value:new THREE.Vector3()}});
export function setPainted(look:any,grp:any,p:any,s:any,k:number){
  const u=look.uniforms,srgb=(c:THREE.Color,v:string)=>c.set(v).convertLinearToSRGB();
  if(!p){u.uP.value.set(0,0);return}
  const px=k/Math.max(1,u.uScale.value);
  u.uP.value.set(p.brush??1,(p.size??2.6)*px);u.uQ.value.set(p.lift??.1,p.shade??.3,p.glow??.3,p.air??.3);u.uR.value.set(p.warm??.3,p.sat??1,p.leaf??.6,p.curve??.3);
  srgb(u.uDark.value,p.dark??'#3d3f7c');srgb(u.uLight.value,p.light??'#ffe9c4');srgb(u.uAir.value,p.haze??'#b9c6e4');
  const side=Math.sin((s.sun.az??0)*Math.PI/180),front=Math.cos((s.sun.az??0)*Math.PI/180);u.uWash.value.set(.5+side*.62,1.04,(p.wash??.15)*(front>-.2?1:.6));
  if(grp){grp.uniforms.uRange.value.set(s.photo.near??4,9000);grp.uniforms.uK.value.set(p.group??.6,(p.reach??13)*k);grp.uniforms.uNear.value.set(...(p.near??[3,14]) as [number,number]);grp.uniforms.uFar.value=p.far??1.4;grp.uniforms.uCrisp.value=p.crisp??.4}
}
