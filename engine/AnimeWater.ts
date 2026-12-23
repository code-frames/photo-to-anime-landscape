import * as THREE from 'three';
import {Reflector} from 'three/examples/jsm/objects/Reflector.js';
import {clock} from './Backdrop360';
import {SCENE_BLUEPRINT as B,Blueprint,Profile} from './sceneBlueprint';

export type Lake=NonNullable<Blueprint['water']>;

// Piecewise shoreline elevations in camera-aligned world metres. Generate the same
// interpolation for the CPU bank mesh and the water's fragment boundaries.
export function profile(points:Profile,x:number){
  let y=points[0][1];
  for(let i=1;i<points.length;i++){
    const [a,b]=points[i-1],[c,d]=points[i];
    y+=(d-b)*THREE.MathUtils.clamp((x-a)/(c-a),0,1);
  }
  return y;
}
function profileShader(points:Profile){
  const terms=[points[0][1].toFixed(7)];
  for(let i=1;i<points.length;i++){
    const [a,b]=points[i-1],[c,d]=points[i];
    terms.push(`(${(d-b).toFixed(7)})*clamp((x-(${a.toFixed(7)}))/${(c-a).toFixed(7)},0.,1.)`);
  }
  return terms.join('+');
}

export function addLake(group:THREE.Group,water:Lake,width:number,height:number){
  const middle=(water.end+water.start)/2;
  const near=B.bank?.nearShore??[];
  const lake=new Reflector(new THREE.PlaneGeometry(2*water.end,water.end-water.start),{
    textureWidth:width,textureHeight:height,multisample:0,
    shader:{
      name:'Inlet',
      uniforms:{
        textureMatrix:{value:new THREE.Matrix4()},tDiffuse:{value:null},color:{value:null},
        time:{value:0},deep:{value:new THREE.Color(water.color)},
        shallow:{value:new THREE.Color(water.shallow??water.color)},
        clarity:{value:water.clarity??.85},strength:{value:water.ripple??.2},
        lightX:{value:Math.sin((B.sun.az-B.camera.az)*Math.PI/180)}
      },
      vertexShader:`
        uniform mat4 textureMatrix;
        varying vec4 reflected;
        varying vec3 world;
        varying vec2 surface;
        void main(){
          reflected=textureMatrix*vec4(position,1.);
          world=(modelMatrix*vec4(position,1.)).xyz;
          surface=position.xy+vec2(0.,${middle.toFixed(6)});
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        }`,
      fragmentShader:`
        uniform sampler2D tDiffuse;
        uniform float time,strength,clarity,lightX;
        uniform vec3 deep,shallow;
        varying vec4 reflected;
        varying vec3 world;
        varying vec2 surface;
        float shore(float x){return ${profileShader(water.shore!)};}
        float inlet(float x){return ${near.length?profileShader(near):'0.'};}
        vec2 wave(vec2 p,vec2 frequency,float rate){
          float falloff=1.-smoothstep(.55,3.,fwidth(dot(p,frequency)));
          float angle=dot(p,frequency)+time*rate+.8*sin(p.x*2.4+p.y*.6);
          return falloff*normalize(frequency)*cos(angle);
        }
        void main(){
          vec2 p=surface;
          float gap=shore(p.x)-p.y;
          ${near.length?'gap=min(gap,length(vec2(max(0.,'+near[0][0].toFixed(6)+'-p.x)*6.,max(0.,p.y-inlet(p.x)))));':''}
          vec2 n=wave(p,vec2(1.5,17.),1.8)+.63*wave(p,vec2(-3.7,29.),-2.3)
            +.47*wave(p,vec2(7.,54.),3.1)+.22*wave(p,vec2(-9.,78.),2.);
          vec3 normal=normalize(vec3(n.x*strength,1.,n.y*strength*.29));
          vec2 uv=reflected.xy/reflected.w;
          uv+=vec2(normal.x*.057,normal.z*.019)*smoothstep(.0,.9,gap);
          vec3 mirror=texture2D(tDiffuse,clamp(uv,.001,.999)).rgb;
          float grazing=1.-abs(dot(normal,normalize(cameraPosition-world)));
          float shallows=1.-smoothstep(-.1,1.35,gap);
          float fresnel=mix(.38,.93,grazing)*clarity;
          vec3 color=mix(mix(deep,shallow,shallows),mirror*vec3(.71,.82,.81),fresnel*(1.-.27*shallows));
          float foam=(1.-smoothstep(.0,.12,abs(gap)+.028*n.y))*smoothstep(-.35,1.1,n.y);
          color=mix(color,vec3(.81,.93,.82),foam*.38);
          float glint=smoothstep(1.57,1.98,n.y)*smoothstep(.046,.105,n.x*sign(lightX));
          color+=vec3(1.55,1.27,.74)*glint;
          gl_FragColor=vec4(color,1.);
        }`
    }
  });
  (lake.material as THREE.ShaderMaterial).uniforms.time=clock;
  lake.rotation.x=-Math.PI/2;
  lake.position.set(0,water.level,-middle);
  group.add(lake);
}

