// The four rooftop backgrounds as moving scenes. The painted sky, clouds, far town and near town are separate
// layers on rings around the camera, and the school roof is real geometry in front of them, so a small move
// gives true parallax. Scene file: {"kind":"rooftop","view":"west","camera":{"seconds":12,"move":[[dx,dy,dz,turn,tilt,lens],[...]]}}
import * as THREE from 'three';
import {world as town} from './engine/classic/Backdrop360';
import {world,aim} from './engine/classic/Rooftop360';
import {foliageSettings,D,mk} from './engine/classic/paint360';
import {presets} from './engine/classic/views';
export function rooftopStage(s:any,width:number,height:number){
  if(!Object.hasOwn(presets,s.view)||s.view==='tree')throw Error('Unknown rooftop view '+s.view);
  foliageSettings(Math.trunc(s.seed??0),s.density??1);
  const base=presets[s.view as keyof typeof presets],roof=!s.view.startsWith('town'),st:any=roof?world(width,height,true):town(width,height,true),{cam,r,fx,scene}=st,c=s.camera??{},sec=c.seconds??12;
  const A=c.move?.[0]??[0,0,0,0,0,0],B=c.move?.[1]??A,clouds:THREE.Object3D[]=[];
  scene.traverse((o:any)=>{if(o.isMesh&&o.renderOrder===1&&o.geometry.type==='CylinderGeometry'&&Math.abs(o.geometry.parameters.radiusTop-880)<1)clouds.push(o)});
  if(!clouds.length)throw Error('Cloud ring not found');
  // birds: a loose flock of drawn wings, far out in the picture
  const birds=(s.birds??[]) as number[][],art=mk(width,height),g=art.getContext('2d')!,small=mk(Math.round(width/6),Math.round(height/6)),k=small.getContext('2d',{willReadFrequently:true})!,light=mk(small.width,small.height),l=light.getContext('2d')!;
  const glow=s.glow??1;
  return{canvas:art,seconds:sec,draw(f:number){
    const t=f/30,u=Math.min(1,Math.max(0,t/sec)),e=c.ease==='linear'?u:.5*u+.5*u*u*(3-2*u),m=A.map((a:number,i:number)=>a+(B[i]-a)*e),x=base[0]+m[0],y=base[1]+m[1],z=base[2]+m[2],az=(base[3]+m[3])*D,el=(base[4]+m[4])*D;
    // clouds move on their own ring: slower than any parallax, never still
    for(const o of clouds)o.rotation.y=-t*(s.drift??.09)*D;
    cam.setFocalLength(Math.max(18,base[5]+m[5]));cam.position.set(x,y,z);cam.lookAt(x+Math.sin(az),y+Math.tan(el),z-Math.cos(az));cam.updateProjectionMatrix();cam.updateMatrixWorld();
    if(roof)aim(st,f);else st.scene.position.copy(cam.position);
    fx.render();g.globalCompositeOperation='copy';g.filter='none';g.globalAlpha=1;g.drawImage(r.domElement,0,0,width,height);g.globalCompositeOperation='source-over';
    for(const [bx,by,vx,vy,size,n] of birds)for(let i=0;i<n;i++){const X=(bx+vx*t)*width+Math.sin(i*2.4)*size*width*(1.4+i*.5)+i*size*width*1.1,Y=(by+vy*t)*height+Math.cos(i*1.7)*size*width*1.3,w=size*width*(.8+.25*Math.sin(i*5)),flap=Math.sin(t*7.5+i*1.9)*.55+.1,glide=Math.max(0,Math.sin(t*.9+i*2.1)),a=flap*(1-glide*.8);
      g.strokeStyle='rgba(62,48,84,.82)';g.lineWidth=Math.max(1,w*.12);g.lineCap='round';g.beginPath();g.moveTo(X-w,Y-w*a);g.quadraticCurveTo(X-w*.4,Y-w*.32*(1+a*.4),X,Y);g.quadraticCurveTo(X+w*.4,Y-w*.32*(1+a*.4),X+w,Y-w*a);g.stroke()}
    if(glow){k.filter='none';k.drawImage(art,0,0,small.width,small.height);const a=k.getImageData(0,0,small.width,small.height),q=a.data;for(let i=0;i<q.length;i+=4){q[i]-=72;q[i+1]-=81;q[i+2]-=87}k.putImageData(a,0,0);
      l.globalCompositeOperation='copy';l.fillStyle='#000';l.fillRect(0,0,light.width,light.height);l.globalCompositeOperation='lighter';for(const [R,w] of [[1.6,.37],[7,.44]]){l.filter=`blur(${R*height/1080}px)`;l.globalAlpha=w*glow;l.drawImage(small,0,0)}l.filter='none';l.globalAlpha=1;
      g.globalCompositeOperation='screen';g.filter='brightness(138%)';g.drawImage(light,0,0,width,height);g.filter='none';g.globalCompositeOperation='source-over'}
  }};
}
