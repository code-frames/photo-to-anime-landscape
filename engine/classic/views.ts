import {world as town} from './Backdrop360';
import {world,aim} from './Rooftop360';
import {buildTrees,foliageSettings,D,mk} from './paint360';
export const presets={
 west:[-9.5,1.53,1.2,252,3,24], entrance:[-9.4,1.47,-.95,51,6,27],
 east:[-8.8,1.48,1.9,91,-5,24], south:[-4.8,1.25,1.6,159,-4,29],
 'town-west':[0,0,0,252,5,24],'town-north':[0,0,0,0,5,24],
 'town-east':[0,0,0,90,5,24],'town-south':[0,0,0,180,5,24],tree:[0,0,0,0,0,0]
};
export function classic(view:string,q:URLSearchParams){
  const art=mk(1,1),ctx=art.getContext('2d')!;
  const num=(key:string,d:number)=>q.get(key)?.trim() && Number.isFinite(Number(q.get(key)))?Number(q.get(key)):d;
  if(!Object.hasOwn(presets,view))throw Error('Unknown view '+view);
function glow(w:number,h:number){
 const c=mk(Math.round(w/6),Math.round(h/6)),k=c.getContext('2d')!;
 k.drawImage(art,0,0,c.width,c.height);
 const a=k.getImageData(0,0,c.width,c.height);
 for(let i=0;i<a.data.length;i+=4){a.data[i]-=72;a.data[i+1]-=81;a.data[i+2]-=87}
 k.putImageData(a,0,0);
 const l=mk(c.width,c.height),g=l.getContext('2d')!;
 g.globalCompositeOperation='lighter';
 for(const [radius,weight] of [[1.6,.37],[7,.44]]){
  g.filter='blur('+radius+'px)';g.globalAlpha=weight;g.drawImage(c,0,0);
 }
 ctx.save();ctx.globalCompositeOperation='copy';ctx.filter='brightness(104%)';ctx.drawImage(art,0,0);
 ctx.globalCompositeOperation='screen';ctx.filter='brightness(138%)';ctx.drawImage(l,0,0,w,h);ctx.restore();
}
function render(){
 foliageSettings(Math.trunc(num('seed',0)),Math.min(1.6,Math.max(.4,num('density',1))));
 const [x,y,z,heading,pitch,lens]=presets[view as keyof typeof presets],az=num('az',heading),el=num('el',pitch);
 if(view==='tree'){
  const i=Math.max(0,Math.min(7,Math.trunc(num('species',0))));
  art.width=720;art.height=1280;
  ctx.drawImage(buildTrees(true,i)[i][Math.max(0,Math.min(2,Math.trunc(num('light',1))))],0,0);
 }else{
  const w=art.width=Math.max(320,Math.min(1920,Math.round(num('width',1280)))),h=art.height=Math.round(w*9/16);
  const roof=!view.startsWith('town');
  const st=roof?world(w,h,true):town(w,h,true);
  const {cam,r,fx}=st;
  cam.setFocalLength(Math.max(18,num('lens',lens)));
  cam.position.set(x,y,z);cam.lookAt(x+Math.sin(az*D),y+Math.tan(el*D),z-Math.cos(az*D));
  cam.updateProjectionMatrix();cam.updateMatrixWorld();
  if(roof)aim(st as ReturnType<typeof world>,0);
  fx.render();ctx.drawImage(r.domElement,0,0,w,h);
  if(q.get('glow')==='1')glow(w,h);
 }

  return art;
}
return render();
}
