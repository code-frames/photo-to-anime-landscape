// Depth blur for the ground, grass and water. Painted layers write no depth, so they keep their own softness.
import * as THREE from 'three';
import {ShaderPass} from 'three/examples/jsm/postprocessing/ShaderPass.js';
import {lens} from './Layers';

export function groundFocus(cam:THREE.PerspectiveCamera){
  const pass=new ShaderPass({
    uniforms:{tDiffuse:{value:null},tDepth:{value:null},uRange:{value:new THREE.Vector2(cam.near,cam.far)},uLens:{value:new THREE.Vector2()}},
    vertexShader:'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader:`uniform sampler2D tDiffuse,tDepth; uniform vec2 uRange,uLens; varying vec2 vUv;
      float metres(vec2 p){ float z=texture2D(tDepth,p).x; return z>=1.?1e5:uRange.x*uRange.y/(uRange.y-z*(uRange.y-uRange.x)); }
      float soft(float d){ return d>9e4?0.:clamp(uLens.y*abs(1./d-1./uLens.x)-.55,0.,26.); }
      void main(){
        vec4 here=texture2D(tDiffuse,vUv);
        vec2 size=vec2(textureSize(tDiffuse,0));
        float r=soft(metres(vUv));
        if(r<.25){gl_FragColor=here;return;}
        vec2 unit=vec2(size.y/size.x,1.)/1080.;
        vec3 sum=here.rgb; float n=1.;
        for(int i=0;i<44;i++){
          float a=2.399963*float(i),q=sqrt((float(i)+.5)/44.);
          vec2 p=vUv+unit*r*q*vec2(cos(a),sin(a));
          // A sharp neighbour must not smear into a soft one.
          float w=smoothstep(q*r*.35,q*r*.8+.3,soft(metres(p)));
          sum+=min(texture2D(tDiffuse,p).rgb,vec3(3.))*w; n+=w;
        }
        gl_FragColor=vec4(sum/n,here.a);
      }`
  });
  const draw=pass.render.bind(pass);
  pass.render=(r,write,read,dt,mask)=>{
    pass.uniforms.tDepth.value=read.depthTexture;
    pass.uniforms.uLens.value.set(lens.focus,lens.aperture);
    draw(r,write,read,dt,mask);
  };
  return pass;
}
