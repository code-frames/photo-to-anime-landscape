import * as THREE from 'three';
import {SCENE_BLUEPRINT as B} from './sceneBlueprint';
import {mk,D} from './paint360';
import {rng} from './grass';
import {paintCastle} from './Castle';
import {clock} from './Backdrop360';

const W=736,H=1308,scale=2.6;
type C=CanvasRenderingContext2D;

function blossomBrush(){
  const palette=B.sakura!.petals;
  return palette.map((color,i)=>{
    const c=mk(72,72),g=c.getContext('2d')!;
    g.translate(36,36);
    for(let j=0;j<5;j++){
      g.rotate(2*Math.PI/5);
      g.fillStyle=color;
      g.beginPath();g.moveTo(0,3);
      g.bezierCurveTo(-19,-13,-14,-36,-2,-32);
      g.lineTo(1,-27);g.lineTo(4,-33);
      g.bezierCurveTo(19,-30,15,-12,0,3);g.fill();
      g.fillStyle='#be496555';g.beginPath();g.ellipse(0,-7,3,8,0,0,Math.PI*2);g.fill();
    }
    g.fillStyle=i<2?'#632542':'#ae3b53';
    g.beginPath();g.arc(0,0,5,0,Math.PI*2);g.fill();
    for(let k=0;k<8;k++){
      g.rotate(.7854);g.fillStyle='#ffd79b';g.fillRect(1,7,2,2);
    }
    return c;
  });
}
function flowering(g:C,seed:number,brush:HTMLCanvasElement[]){
  const r=rng(seed),s=B.sakura!;
  function spray(x:number,y:number,radius:number,petal:number,light:number){
    const n=Math.min(430,Math.floor((radius/petal)**2*1.65)+10);
    const tilt=r()*1.2-.6;
    for(let i=0;i<n;i++){
      const a=r()*Math.PI*2,dist=Math.sqrt(r())*(.83+.26*r());
      const dx=Math.cos(a)*dist,dy=Math.sin(a)*dist;
      const f=petal*(.48+.85*r());
      const tone=Math.floor(light+2.57*(r()-.5)-dy*1.28+dx*.53+i/n*.46);
      const stamp=brush[Math.min(4,Math.max(0,tone))];
      g.save();g.translate(x+dx*radius,y+radius*(dy*.79+dx*tilt));
      g.rotate(r()*6.28);g.scale(1,.55+r()*.57);
      g.drawImage(stamp,-f,-f,f*2,f*2);g.restore();
    }
  }
  function branch(x:number,y:number,angle:number,len:number,thick:number,depth:number,bunch:number,petal:number){
    const end=angle+(r()-.5)*.63;
    const X=x+len*Math.cos(end),Y=y+len*Math.sin(end);
    const mx=x+.48*len*Math.cos(angle),my=y+.48*len*Math.sin(angle);
    g.strokeStyle=s.bark;g.lineWidth=thick;g.lineCap='round';
    g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(mx,my,X,Y);g.stroke();
    if(thick>4){
      g.strokeStyle='#955265';g.lineWidth=thick*.18;
      g.beginPath();g.moveTo(x,y-thick*.31);g.quadraticCurveTo(mx,my-thick*.3,X,Y-thick*.26);g.stroke();
    }
    if(depth>0){
      branch(X,Y,end-.17+r()*.34,len*(.6+r()*.23),thick*.67,depth-1,bunch,petal);
      const sign=r()<.5?1:-1;
      branch(mx,my,end+sign*(.45+r()*.53),len*.67,thick*.49,depth-1,bunch,petal);
      if(depth<4)branch(X,Y,end-sign*(.25+r()*.63),len*.55,thick*.46,depth-1,bunch,petal);
    }else{
      spray(X,Y,bunch*(.63+r()*.56),petal,.94+r()*1.74);
    }
  }
  return {branch,spray};
}

export function addSakuraStage(scene:THREE.Scene,cam:THREE.PerspectiveCamera){
  const rig=new THREE.Group();
  rig.position.copy(cam.position);rig.quaternion.copy(cam.quaternion);scene.add(rig);
  function plate(z:number,order:number,blur:number,wind:number,draw:(g:C)=>void){
    const pad=28;
    const raw=mk((W+2*pad)*scale,(H+2*pad)*scale),g=raw.getContext('2d')!;
    g.scale(scale,scale);g.translate(pad,pad);draw(g);
    let painted=raw;
    if(blur>0){
      painted=mk(raw.width,raw.height);
      const ctx=painted.getContext('2d')!;
      ctx.filter='blur('+blur*scale+'px)';ctx.drawImage(raw,0,0);
    }
    const tex=new THREE.CanvasTexture(painted);
    tex.colorSpace=THREE.SRGBColorSpace;
    const material=new THREE.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false});
    if(wind){
      material.onBeforeCompile=sh=>{
        sh.uniforms.time=clock;
        sh.uniforms.sway={value:wind};
        sh.vertexShader='uniform float time; uniform float sway;\n'+sh.vertexShader.replace('#include <begin_vertex>',
          '#include <begin_vertex>\ntransformed.x+=sway*sin(time*.78+uv.y*8.+uv.x*4.);');
      };
      material.customProgramCacheKey=()=> 'sakuraWind';
    }
    const h=2*z*Math.tan(cam.fov*D/2);
    const mesh=new THREE.Mesh(new THREE.PlaneGeometry(h*cam.aspect*(1+2*pad/W),h*(1+2*pad/H),32,48),material);
    mesh.position.z=-z;mesh.renderOrder=order;rig.add(mesh);
  }
  // A cool-to-warm twilight wash bridges the two sky stops behind the keep.
  plate(83,5,0,0,g=>{
    const sky=g.createLinearGradient(0,0,0,H);
    sky.addColorStop(0,B.palette.skyZenith);sky.addColorStop(.42,'#f6bdda');
    sky.addColorStop(.66,B.palette.skyHorizon);sky.addColorStop(1,B.palette.shadowTint);
    g.globalAlpha=.62;g.fillStyle=sky;g.fillRect(-25,-25,W+50,H+50);
  });
  if(B.castle)plate(57,6,0,0,paintCastle);
  if(!B.sakura)return;
  const s=B.sakura,brush=blossomBrush();
  plate(39,7,.22,.004,g=>{
    const {branch,spray}=flowering(g,B.seed,brush),r=rng(B.seed+2);
    const base=H*s.grove-14;
    g.fillStyle=s.bark;g.fillRect(-30,base+72,W+60,H-base);
    for(let i=0;i<180;i++){
      const x=r()*W;
      const y=base+66+120*r()-Math.abs(360-x)*.24;
      spray(x,y,37+r()*54,4.6,.07+r()*.66);
    }
    for(let i=0;i<10;i++)branch(r()*W,base+276,-1.57+(r()-.5)*.94,85+r()*43,10,4,30,3.8);
    branch(623,base+369,-2.02,163,23,4,24,3.4);
    branch(199,base+302,-1.03,147,15,4,26,3.4);
    g.globalCompositeOperation="source-atop";g.fillStyle="#4b204644";g.fillRect(-20,0,W+40,H+30);
  });
  plate(9,8,.7,.009,g=>{
    const {branch,spray}=flowering(g,B.seed+91,brush);
    const height=s.canopy*H;
    branch(-60,height*.94,-.48,177,8,4,29,5.1);
    branch(781,height*.82,-2.29,139,9,4,26,5.2);
    branch(620,-20,2.31,165,12,4,28,5.4);
    branch(44,-42,.53,148,13,4,37,6);
    const r=rng(B.seed+38);
    for(let j=0;j<85;j++){
      const x=r()*W,edge=Math.abs((x-W*.54)/370);
      spray(x,r()*(height*.42+edge*edge*height*.66),39+r()*33,6.7,1.14+r()*1.55);
    }
  });
  plate(5.6,8.5,1.15,.008,g=>{
    const {branch}=flowering(g,B.seed+42,brush);
    branch(-28,198,-.53,153,11,3,26,5.8);
    branch(668,-50,2.39,156,14,3,29,5.7);
    branch(636,-56,2.43,187,16,3,24,6);
    branch(777,384,-2.39,142,6,3,24,5.5);
  });
  plate(4,9,2.5,.006,g=>{
    const {branch}=flowering(g,B.seed+17,brush);
    branch(-130,644,-1.26,156,15,4,46,8);
    branch(938,573,-1.84,147,21,4,48,8);
    branch(-73,-82,.29,156,18,4,41,9);
    branch(787,34,3.51,143,15,4,40,9);
  });
  plate(1.6,10,s.foregroundBlur,.003,g=>{
    const {branch,spray}=flowering(g,B.seed+54,brush);
    branch(-82,776,1.19,145,24,3,67,21);
    branch(897,870,1.91,156,23,3,71,21);
    branch(815,1092,2.72,126,12,2,48,18);
    branch(215,1390,-2.24,128,18,3,82,19);
    const r=rng(B.seed+5);
    for(let i=0;i<25;i++){
      const x=r()*W;
      spray(x,1360-180*Math.abs(x/W-.6)-70*r(),79,25,1.26+r()*1.42);
    }
  });
}
