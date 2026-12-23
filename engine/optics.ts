// Cinema softness for daylight: a very wide blur of the finished picture. The look passes add a little of it back.
import * as THREE from 'three';
import {FullScreenQuad} from 'three/examples/jsm/postprocessing/Pass.js';
export class WideBlur{
  a:THREE.WebGLRenderTarget;b:THREE.WebGLRenderTarget;w:number;h:number;
  q=new FullScreenQuad(new THREE.ShaderMaterial({uniforms:{t:{value:null},d:{value:new THREE.Vector2()}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:'uniform sampler2D t;uniform vec2 d;varying vec2 u;void main(){vec3 s=vec3(0.);float n=0.;for(int i=-12;i<=12;i++){float w=exp(-float(i*i)/52.);s+=w*min(texture2D(t,u+d*float(i)).rgb,vec3(1.4));n+=w;}gl_FragColor=vec4(s/n,1.);}'}));
  constructor(width:number,height:number){this.w=Math.round(width/5);this.h=Math.round(height/5);this.a=new THREE.WebGLRenderTarget(this.w,this.h,{type:THREE.HalfFloatType});this.b=this.a.clone()}
  of(r:THREE.WebGLRenderer,from:THREE.Texture){
    const m=this.q.material as THREE.ShaderMaterial,go=(t:THREE.Texture,to:THREE.WebGLRenderTarget,x:number,y:number)=>{m.uniforms.t.value=t;m.uniforms.d.value.set(x/this.w,y/this.h);r.setRenderTarget(to);this.q.render(r)};
    go(from,this.a,1,0);go(this.a.texture,this.b,0,1);go(this.b.texture,this.a,2.2,0);go(this.a.texture,this.b,0,2.2);return this.b.texture;
  }
}
