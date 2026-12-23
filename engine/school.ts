import * as THREE from 'three';
import {rng} from './grass';

type Paint = (lit:string,shade:string)=>THREE.Material;
type Block = (w:number,h:number,d:number,x:number,y:number,z:number,m:THREE.Material)=>THREE.Mesh;

// Art on the west-facing door is baked in local space. Draw the two kanji
// as strokes so the plaque survives a clean render without Japanese fonts.
export function schoolDetails(scene:THREE.Scene, box:Block, paint:Paint) {
  const rand = rng(624);
  const dark=paint('#554d50','#302c42'), trim=paint('#49676b','#333955');
  const light=paint('#edd6aa','#877d91'), zinc=paint('#99928b','#58536c');
  const put=(w:number,h:number,d:number,x:number,y:number,z:number,m:THREE.Material)=>{
    const part=box(w,h,d,x,y,z,m); scene.add(part); return part;
  };
  const front=(width:number,height:number,x:number,y:number,z:number,draw:(g:CanvasRenderingContext2D)=>void)=>{
    const c=document.createElement('canvas'); c.width=512; c.height=Math.round(512*height/width);
    const g=c.getContext('2d')!; draw(g);
    const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;
    const m=new THREE.Mesh(new THREE.PlaneGeometry(width,height), new THREE.MeshBasicMaterial({map:t}));
    m.rotation.y=-Math.PI/2;m.position.set(x,y,z);scene.add(m);
  };
  // Threshold, jambs, header, inset pane and louvres.
  put(0.32,0.065,1.14,-5.26,0,-3.8,zinc);
  for(const z of [-4.28,-3.32]) put(0.11,2.08,0.07,-5.155,0,z,trim);
  put(0.12,0.07,1.04,-5.16,2.01,-3.8,trim);
  put(0.24,0.045,1.18,-5.22,2.09,-3.8,zinc);
  front(0.887,1.94,-5.162,1.035,-3.8,g=>{
    const h=g.canvas.height;
    const wash=g.createLinearGradient(0,0,130,h);
    wash.addColorStop(0,'#445764'); wash.addColorStop(0.13,'#77908d');
    wash.addColorStop(0.7,'#667b7c'); wash.addColorStop(1,'#43485b');
    g.fillStyle=wash;g.fillRect(0,0,512,h);
    for(let i=0;i<1100;i++){
      g.fillStyle=rand()<0.5?'#fff0c414':'#34293412';
      g.fillRect(rand()*512,rand()*h,rand()*6,rand()*28);
    }
    for(let i=0;i<8;i++){
      g.fillStyle='#3e4956';g.fillRect(95,834+i*20,322,10);
      g.fillStyle='#abb2a0';g.fillRect(95,834+i*20,322,3);
    }
    g.fillStyle='#353b4b';g.fillRect(65,112,382,349);
    const glass=g.createLinearGradient(0,120,0,440);
    glass.addColorStop(0,'#514f70');glass.addColorStop(0.64,'#cd8b80');glass.addColorStop(1,'#ffd596');
    g.fillStyle=glass;g.fillRect(77,124,358,325);
    g.save();g.beginPath();g.rect(77,124,358,325);g.clip();
    for(let i=-300;i<700;i+=29){
      for(const s of [-1,1]){
        g.strokeStyle='#422d4940';g.lineWidth=1.7;g.beginPath();g.moveTo(i,124);g.lineTo(i+s*260,449);g.stroke();
      }
    }
    g.restore();g.fillStyle='#e9c795';g.fillRect(65,461,382,4);
  });
  put(0.06,0.23,0.13,-5.19,0.9,-4.1,dark);
  put(0.1,0.04,0.19,-5.24,1.02,-4.04,light);
  put(0.045,0.18,0.46,-5.13,2.25,-3.8,trim);
  front(0.438,0.161,-5.154,2.34,-3.8,g=>{
    g.fillStyle='#f7e6bd';g.fillRect(0,0,512,190);g.strokeStyle='#344656';
    g.strokeRect(7,7,498,174);g.lineWidth=10;g.lineJoin='round';
    for(const p of ['M100 160 Q124 138 124 31 H230 V57 H124','M128 74 H234 M164 75 L143 100 L216 96 M201 79 L225 106 M182 98 V152 M137 123 H226 M120 151 H241','M277 148 H419 M335 148 V28 M335 80 H403'])g.stroke(new Path2D(p));
  });
  put(0.15,0.055,0.88,-5.18,1.36,-5.05,light);
  for(const z of [-5.33,-4.77])put(0.076,0.56,0.023,-5.14,1.42,z,trim);
  put(0.075,0.024,0.68,-5.142,1.76,-5.05,trim);
  // Cable runs, junction box, two bands around the elevated tank.
  for(const y of [0.13,0.21])put(3.4,0.038,0.05,-3.4,y,-2.96,zinc);
  for(const x of [-4.3,-4.19])put(0.027,1,0.034,x,0.2,-2.962,zinc);
  for(const y of [0.36,1.43,2.67])put(0.151,0.045,0.135,-1.95,y,-2.937,dark);
  for(const y of [3.81,4.71]){
    const hoop=new THREE.Mesh(new THREE.CylinderGeometry(0.73,0.73,0.04,48),zinc);
    hoop.position.set(-2.8,y,-4.3);scene.add(hoop);
  }
  // A small gardening-club corner. Folded leaves share one mesh and cast
  // their own shadows. Keep the central walking path and south seat clear.
  // Soft contact at the foot, fading east into the long key shadow.
  function ground(x:number,z:number,w:number,d:number) {
    const c=document.createElement('canvas');c.width=384;c.height=160;
    const g=c.getContext('2d')!;
    g.filter='blur(7px)';g.fillStyle='rgba(25,20,44,0.78)';g.fillRect(44,38,109,84);
    const penumbra=g.createLinearGradient(130,0,370,0);
    penumbra.addColorStop(0,'rgba(44,40,65,0.44)');penumbra.addColorStop(1,'rgba(36,34,62,0)');
    g.fillStyle=penumbra;g.fillRect(130,40,244,80);
    const map=new THREE.CanvasTexture(c);map.colorSpace=THREE.SRGBColorSpace;
    const patch=new THREE.Mesh(new THREE.PlaneGeometry(w*3.5,d*2),
      new THREE.MeshBasicMaterial({map,transparent:true,depthWrite:false}));
    patch.renderOrder=6;patch.rotation.x=-Math.PI/2;patch.position.set(x+0.85*w,0.009,z);scene.add(patch);
  }
  ground(-1.6,5.03,1.25,0.44);ground(-5.4,-5.04,0.42,0.43);
  const points:number[]=[], colors:number[]=[];
  const tri=(a:THREE.Vector3,b:THREE.Vector3,c:THREE.Vector3,col:THREE.Color)=>{
    points.push(...a.toArray(),...b.toArray(),...c.toArray());
    for(let i=0;i<3;i++)colors.push(...col.toArray());
  };
  const V=THREE.Vector3;
  function garden(x:number,y:number,z:number,r:number,flowers:number){
    for(let i=0;i<200;i++){
      const a=rand()*Math.PI*2, d=r*Math.sqrt(rand()), h=r*(0.6+rand()*0.94)-d*0.56;
      const root=new V(x+d*Math.cos(a)*0.6,y,z+d*Math.sin(a)*0.6);
      const base=new V(x+d*Math.cos(a),y+h,z+d*Math.sin(a));
      const t=a+rand()*2-1, dir=new V(Math.cos(t),0,Math.sin(t)), perp=new V(-dir.z,0,dir.x);
      const tip=base.clone().addScaledVector(dir,r*(0.24+rand()*0.52));tip.y+=r*(rand()-0.5)*0.74;
      const mid=base.clone().lerp(tip,0.45);mid.y+=0.026;
      const side=r*(0.08+rand()*0.13);
      const c=new THREE.Color(['#354754','#395642','#526645','#626e40','#989043','#c8a448'][Math.min(5,Math.floor((h/r)*2.3+rand()*2.5-0.6*Math.cos(a))) ]??'#374740');
      tri(root,base,base.clone().addScaledVector(perp,0.006),new THREE.Color('#414c36'));
      for(const s of [-1,1]){
        const edge=mid.clone().addScaledVector(perp,s*side);edge.y-=0.016;
        const ink=c.clone().multiplyScalar(s===1?0.66:1.1);
        const shoulder=base.clone().lerp(edge,0.57).addScaledVector(perp,s*side*0.22);
        const far=edge.clone().lerp(tip,0.55).addScaledVector(perp,s*side*0.21);
        const tone=ink.multiplyScalar(0.53+Math.min(0.53,h/r*0.39));
        tri(base,shoulder,mid,tone);tri(mid,shoulder,edge,tone);
        tri(mid,edge,far,tone);tri(mid,far,tip,tone);
      }
    }
    for(let i=0;i<flowers;i++){
      const p=new V(x+r*(rand()-0.5)*1.65,y+r*(1.04+rand()*0.73),z+r*(rand()-0.5)*1.6);
      const u=z<0?new V(0.35,0,0.94):new V(0.9,0,-0.43);
      const v=z<0?new V(0.63,0.74,-0.23):new V(0.21,0.86,0.44);
      const stem=p.clone();stem.y=y;
      tri(stem,p,p.clone().addScaledVector(u,0.008),new THREE.Color('#69743b'));
      const petal=new THREE.Color(i%3===0?'#ffefce':'#ffc152');
      for(let j=0;j<10;j++){
        const a=j*Math.PI/5;
        const radial=(t:number,s:number)=>p.clone().addScaledVector(u,Math.cos(t)*s).addScaledVector(v,Math.sin(t)*s);
        tri(p,radial(a,0.046),radial(a+0.46,0.042),petal);
        tri(p.clone().add(new V(-0.003,0.003,0.002)),radial(a,0.015),radial(a+0.64,0.015),new THREE.Color('#93522a'));
      }
    }
  }
  garden(-5.4,0.37,-5.04,0.32,11);
  for(const [x,z] of [[-2.9,5.47],[-0.38,5.48],[-6.9,-5.56]]){
    ground(x,z,0.91,0.38);
    const clay=paint('#c67851','#6b4550');
    put(0.86,0.24,0.36,x,0,z,clay);put(0.91,0.06,0.4,x,0.22,z,clay);
    put(0.84,0.015,0.35,x,0.28,z,dark);
    put(0.86,0.022,0.364,x,0.193,z,dark);
    put(0.87,0.038,0.37,x,0.012,z,paint('#934e37','#49334b'));
    for(const dx of [-0.35,0.35])put(0.026,0.17,0.365,x+dx,0.04,z,clay);
    put(0.17,0.062,0.004,x-0.19,0.104,z-0.183,light);
    for(const dx of [-0.27,0,0.27])garden(x+dx,0.29,z,0.195,4);
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
  geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  const growth=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide}));
  growth.castShadow=true;scene.add(growth);
}
