import * as THREE from 'three';
import {SCENE_BLUEPRINT as B,Bank} from './sceneBlueprint';
import {bankTrees,clock} from './Backdrop360';
import {dab,mk,treeIndex} from './paint360';
import {Lake,profile} from './AnimeWater';
import {rng} from './grass';

const V=THREE.Vector3;
const clamp=THREE.MathUtils.clamp;
const smooth=THREE.MathUtils.smoothstep;
export function addBanks(group:THREE.Group,water:Lake,bank:Bank){
  const shore=water.shore!;
  const random=rng(B.seed+731);
  const start=shore[0][0],end=shore[shore.length-1][0];
  const leftLight=Math.sign(Math.sin((B.camera.az-B.sun.az)*Math.PI/180));
  const shadow=new THREE.Color(B.palette.shadowFoliage);
  const gold=new THREE.Color(B.palette.sunlitFoliage);
  const path=bank.path.map(([x,d])=>new V(x,0,-d));
  const route=path.length>1?new THREE.CatmullRomCurve3(path).getPoints(180):[];
  const centerline=route.map(v=>[-v.z,v.x] as [number,number]);
  const distance=(x:number,d:number)=>d-profile(shore,x);
  function road(d:number){
    return profile(centerline,clamp(d,centerline[0][0],centerline[centerline.length-1][0]));
  }
  function relief(x:number,d:number){
    const delta=distance(x,d);
    const rise=bank.rise*(.82+.76*smooth(Math.abs(x),4,14));
    const roll=.38*Math.sin(.54*x+d*.31)+.21*Math.sin(d*.83-x*.47);
    const shelf=1-Math.exp(-Math.max(0,delta)*.52);
    const grade=delta*rise+shelf*(.21+.64*roll);
    if(!route.length)return water.level+grade;
    const offset=Math.abs(x-road(d));
    const pathBlend=(1-smooth(offset,bank.pathWidth*.54,bank.pathWidth*2.25))*
      smooth(delta,0,1.35)*(1-smooth(d,-route[route.length-1].z,-route[route.length-1].z+6));
    const track=.68+.084*(d-32)+.08*Math.sin(d*.35);
    return water.level+THREE.MathUtils.lerp(grade,track,pathBlend);
  }
  function light(x:number,d:number){
    const beam=.37*Math.sin(d*.58-x*.79)+.25*Math.sin(d*.98+x*.36);
    return smooth(leftLight*x*.15+beam,-.22,1.26);
  }

  // Project the painted ground and the path in one set of world coordinates.
  // The path follows every fold and never floats above the hill.
  const page=mk(2048,2048),g=page.getContext('2d')!;
  const u=(x:number)=>(x-start)/(end-start)*page.width;
  const t=(d:number)=>(water.end-d)/water.end*page.height;
  g.fillStyle=B.palette.shadowFoliage;g.fillRect(0,0,page.width,page.height);
  for(let i=0;i<116000;i++){
    const x=start+random()*(end-start),d=water.end*random();
    if(distance(x,d)<-2)continue;
    const k=light(x,d);
    const value=clamp((.09+.88*k)*(.51+random()*.61),0,1);
    const color=shadow.clone().lerp(gold,value).multiplyScalar(.41+.66*k);
    const w=(i<22000?133:27)*(.24+random());
    g.fillStyle=color.getStyle();
    dab(g,u(x),t(d),w,w*(.1+.39*random()),w*.34*Math.sin(x*.65+d*.37));
  }
  if(route.length){
    // Stain the underpainting across the road instead of overlapping round brush caps.
    for(let y=0;y<page.height;y++){
      const d=water.end*(1-y/page.height);
      if(d< -route[0].z||d> -route[route.length-1].z)continue;
      const x=road(d),brightness=.46+.58*light(x,d)+.035*Math.sin(d*3);
      const half=bank.pathWidth*page.width/(end-start)*.37;
      for(const width of [1.15,1,.82]){
        g.fillStyle=new THREE.Color(width>1?'#89734c':bank.pathColor)
          .multiplyScalar(brightness*(width===1?.84:1)).getStyle();
        g.fillRect(u(x)-width*half,y,2*width*half,1);
      }
    }
  }
  // Linked turf and fine brushwork interrupt the long base marks.
  for(let i=0;i<38000;i++){
    const x=start+random()*(end-start),d=profile(shore,x)+random()*15;
    if(route.length&&Math.abs(x-road(d))<bank.pathWidth*.39)continue;
    const k=light(x,d);
    g.fillStyle=shadow.clone().lerp(gold,k*random()).getStyle();
    g.globalAlpha=.1+random()*.42;
    dab(g,u(x),t(d),2+random()*9,1+random()*3,random()*3-1);
  }
  g.globalAlpha=1;
  const tex=new THREE.CanvasTexture(page);
  tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=8;
  const land=new THREE.PlaneGeometry(1,1,270,210);
  const uv=land.attributes.uv;
  for(let i=0;i<uv.count;i++){
    const x=start+(end-start)*uv.getX(i);
    const edge=profile(shore,x)-.45;
    const d=edge+(water.end-edge)*uv.getY(i);
    land.attributes.position.setXYZ(i,x,relief(x,d),-d);
    uv.setXY(i,u(x)/page.width,1-t(d)/page.height);
  }
  group.add(new THREE.Mesh(land,new THREE.MeshBasicMaterial({map:tex,side:THREE.DoubleSide})));

  // Reuse the existing normal-shaded, flat-brush tree sprites for both camera passes.
  const materials=new Map<string,THREE.MeshBasicMaterial>();
  const plane=new THREE.PlaneGeometry(1,1);
  for(const zone of bank.trees){
    for(let row=0;row<6;row++){
      for(let x=zone.x[0];x<zone.x[1];x+=.65+random()*1.94){
        const offset=4.6+row*3.3+3.2*random()+1.8*Math.sin(x*.9);
        const d=profile(shore,x)+offset;
        if(d>water.end)continue;
        if(route.length && d< -route[route.length-1].z && Math.abs(x-profile(centerline,d))<bank.pathWidth*.98)continue;
        const id=treeIndex(zone.species[Math.floor(random()*zone.species.length)]);
        const k=light(x,d);
        const cls=random()<k*.71?2:0;
        const key=id+'-'+cls;
        if(!materials.has(key)){
          const map=new THREE.CanvasTexture(bankTrees[id][cls]);
          map.colorSpace=THREE.SRGBColorSpace;
          materials.set(key,new THREE.MeshBasicMaterial({map,alphaTest:.42,side:THREE.DoubleSide}));
        }
        const h=THREE.MathUtils.lerp(zone.height[0],zone.height[1],random())*
          (1-.32*smooth(offset,5,22));
        const shadeWidth=h*page.width/(end-start);
        g.fillStyle='#0a2425';
        g.globalAlpha=.29;
        dab(g,u(x)+leftLight*shadeWidth*.52,t(d),shadeWidth*.74,shadeWidth*.11,shadeWidth*.044);
        g.globalAlpha=.68;
        dab(g,u(x),t(d),shadeWidth*.17,shadeWidth*.059,0);
        g.globalAlpha=1;
        const dark=1-.37*(1-k);
        if(!materials.has(key+'-shade')){
          const m=materials.get(key)!.clone();
          m.color.setRGB(.31,.4,.38);
          materials.set(key+'-shade',m);
        }
        
        const tree=new THREE.Mesh(plane,materials.get(dark<.81?key+'-shade':key)!);
        tree.scale.set(h*.86*(.74+.29*random())*leftLight,h*1280/836,1);
        tree.position.set(x,relief(x,d)+h*(1066-640)/836-.29,-d);
        // Smaller overlapping crowns break the open trunk line.
        if(row<2){
          const scrub=tree.clone();
          const sx=x+.37*Math.cos(13*x),sd=d-.7;
          if(!route.length||Math.abs(sx-road(sd))>bank.pathWidth*.69){
            const size=.16+.12*(.5+.5*Math.cos(5*x));
            scrub.scale.multiplyScalar(size);scrub.scale.x*=1.55;
            scrub.position.set(sx,relief(sx,sd)+h*size*.42,-sd);
            group.add(scrub);
          }
        }
        tree.rotation.z=(random()-.5)*.09;
        group.add(tree);
      }
    }
  }
  // Cover the lip of the sunlit shelf with low clumps rooted on the same height mesh.
  if(bank.cover.includes('grass')){
    const xyz:number[]=[],rgb:number[]=[];
    const r=rng(B.seed+872);
    for(let patch=0;patch<2300;patch++){
      const axis=start+r()*(end-start),depth=r()**2*5;
      const tint=r()*.77+.19;
      for(let blade=0;blade<12;blade++){
        const x=axis+(r()-.5)*.62,d=profile(shore,x)+depth+.23*r();
        if(route.length&&Math.abs(x-road(d))<bank.pathWidth*.45)continue;
        const y=relief(x,d)-.026;
        const h=.065+.26*r(),s=.024+.054*r();
        const c=shadow.clone().lerp(gold,tint*light(x,d));
        xyz.push(x-s,y,-d,x+s,y,-d,x+h*(r()-.42),y+h,-d);
        rgb.push(c.r*.35,c.g*.35,c.b*.35,c.r*.52,c.g*.52,c.b*.52,c.r,c.g,c.b);
      }
    }
    const turf=new THREE.BufferGeometry();
    turf.setAttribute('position',new THREE.Float32BufferAttribute(xyz,3));
    turf.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));
    group.add(new THREE.Mesh(turf,new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide})));
  }
  const near=bank.nearShore;
  if(near.length){
    const geom=new THREE.PlaneGeometry(1,1,90,54);
    const coords=geom.attributes.uv;
    const base=(x:number,d:number)=>water.level+.13*(profile(near,x)-d);
    const min=near[0][0],max=near[near.length-1][0];
    for(let i=0;i<coords.count;i++){
      const x=min+coords.getX(i)*(max-min),d=profile(near,x)-1.4*(1-coords.getY(i));
      geom.attributes.position.setXYZ(i,x,base(x,d),-d);
    }
    group.add(new THREE.Mesh(geom,new THREE.MeshBasicMaterial({color:shadow,side:THREE.DoubleSide})));
    if(bank.cover.includes('reeds')||bank.cover.includes('grass')){
      const points:number[]=[],colors:number[]=[],bend:number[]=[];
      function emit(v:THREE.Vector3,c:THREE.Color,amount:number){
        points.push(v.x,v.y,v.z);colors.push(c.r,c.g,c.b);bend.push(amount);
      }
      for(let j=0;j<240;j++){
        const x0=min+random()*(max-min),gap=random()*1.18;
        const sun=.24+.34*Math.sin(14*x0+gap*7)+.22*random();
        for(let i=0;i<23;i++){
          const x=x0+.13*(random()-.5),d=profile(near,x)-gap+.09*(random()-.5);
          if(x<min)continue;
          const root=new V(x,base(x,d),-d);
          const h=.035+random()**2*.21;
          const tilt=(random()-.5)*h;
          const mid=root.clone().add(new V(.3*tilt,.67*h,.014));
          const edge=mid.clone().add(new V(.006+random()*.012,-.01,0));
          const tip=root.clone().add(new V(tilt,h,0));
          const tone=shadow.clone().lerp(gold,clamp(sun+random()*.33,0,1));
          emit(root,shadow,0);emit(mid,tone,h*.34);emit(edge,tone,h*.34);
          emit(mid,tone,h*.34);emit(edge,tone,h*.34);emit(tip,tone.clone().multiplyScalar(1.46),h);
        }
      }
      const cover=new THREE.BufferGeometry();
      cover.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
      cover.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
      cover.setAttribute('bend',new THREE.Float32BufferAttribute(bend,1));
      const mat=new THREE.MeshBasicMaterial({vertexColors:true,side:THREE.DoubleSide});
      mat.onBeforeCompile=sh=>{
        sh.uniforms.time=clock;
        sh.vertexShader='uniform float time; attribute float bend;\n'+sh.vertexShader.replace('#include <begin_vertex>',
          '#include <begin_vertex>\ntransformed.x+=bend*.12*sin(position.x*7.+time*1.5);');
      };
      group.add(new THREE.Mesh(cover,mat));
    }
  }
  if(bank.cover.includes('stones')){
    const pebble=new THREE.DodecahedronGeometry(1,0);
    const rock=new THREE.MeshToonMaterial({color:'#84705a'});
    for(let j=0;j<51;j++){
      const anchor=start+random()*(end-start);
      for(let i=0;i<6;i++){
        const x=anchor+.96*(random()-.5),r=.016+.144*random()**2;
        const stone=new THREE.Mesh(pebble,rock);
        stone.position.set(x,water.level-.014,-profile(shore,x)+.46*(random()-.5));
        stone.rotation.set(random(),random()*6,random());
        stone.scale.set(r,r*.65,r*.83);group.add(stone);
      }
    }
  }
}

