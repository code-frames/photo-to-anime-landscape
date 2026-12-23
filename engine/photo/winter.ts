// Winter trees, painted branch by branch: snow lies on the upper side of every bough, bark shows underneath.
import * as THREE from 'three';
import {spot} from './builds';
import {aerial} from './nature';
import {C2,mixc,mk,rng,SOFT,texture} from './util';
import type {Ctx} from './world';
type Any=Record<string,any>;
/** Puts one painted card so that photo rectangle [x0,y0,x1,y1] is covered at distance d. draw works in photo pixels. */
function card(x:Ctx,R:number[],d:number,foot:number[],draw:(g:C2)=>void,sway:number,ph:number){
  const [x0,y0,x1,y1]=R,k=Math.min(x.screen/x.pc.h*1.1,3000/(x1-x0),3000/(y1-y0)),c=mk((x1-x0)*k,(y1-y0)*k),g=c.getContext('2d')!;g.scale(k,k);g.translate(-x0,-y0);g.lineCap='round';g.lineJoin='round';draw(g);
  const u=d/x.pc.F,G=new THREE.PlaneGeometry((x1-x0)*u,(y1-y0)*u);G.translate(((x0+x1)/2-foot[0])*u,(foot[1]-(y0+y1)/2)*u,0);
  const o=new THREE.Mesh(G,new THREE.MeshBasicMaterial({map:texture(c),transparent:true,alphaTest:.12,depthWrite:false,side:THREE.DoubleSide}));o.position.copy(spot(x,foot[0],foot[1],d));o.renderOrder=-4;o.layers.set(SOFT);x.scene.add(o);
  x.ticks.push(t=>{o.rotation.z=sway*(x.s.wind??.5)*(Math.sin(t*.7+ph)+.4*Math.sin(t*1.9+ph*2))});
}
/** Bare tree. at: foot in photo pixels, h: height, w: trunk width, lean: sideways share of the height, spread: 0 to 1, snow: 0 to 1. */
export function baretree(x:Ctx,b:Any,seed:number){
  const r=rng(seed+(b.seed??0)),[X,Y]=b.at,h=b.h,d=b.depth,bark=aerial(b.bark??'#5b4040',d*(b.air??.5)),warm=aerial(b.twig??'#a2705c',d*(b.air??.5)),white=b.white??'#fff4ee',cool=b.cool??'#cdbccb',S=b.snow??.8,M=h*.75;
  card(x,[X-M,Y-h*1.12,X+M,Y+h*.03],d,[X,Y],g=>{
    const limb=(px:number,py:number,a:number,l:number,w:number,n:number)=>{
      const N=7,p=[[px,py]];let q=a;for(let i=1;i<=N;i++){q+=(r()-.5)*.24+(n>1?.05*Math.sign(Math.cos(q)):0)*(.4-r()*.2);px+=Math.cos(q)*l/N;py+=Math.sin(q)*l/N;p.push([px,py])}
      const c=mixc(bark,warm,Math.min(1,n/5));
      for(let i=1;i<=N;i++){const W=Math.max(.7,w*(1-.55*i/N));g.strokeStyle=c;g.lineWidth=W;g.beginPath();g.moveTo(p[i-1][0],p[i-1][1]);g.lineTo(p[i][0],p[i][1]);g.stroke();
        const flat=Math.abs(p[i][0]-p[i-1][0])/(l/N);   // steep wood holds little snow, level wood holds a lot
        if(r()<S*(.25+flat)){const sW=Math.max(.9,Math.min(W*.8,3.4)*(.5+.8*flat));g.strokeStyle=n<2?mixc(cool,white,.5):white;g.lineWidth=sW;g.beginPath();g.moveTo(p[i-1][0],p[i-1][1]-W*.5);g.lineTo(p[i][0],p[i][1]-W*.5);g.stroke()}}
      if(n<(b.levels??5)){const k=n===0?6:n<3?3:2+(r()<.5?1:0);for(let i=0;i<k;i++){const j=n===0?2+((r()*(N-1))|0):Math.min(N,3+((r()*(N-2))|0)),s=(i%2?1:-1)*(n===0?1:r()<.8?1:-1);limb(p[j][0],p[j][1],a+s*(.35+.55*r())*(b.spread??1),l*(.52+.24*r()),Math.max(.8,w*(1-.5*j/N)*(.45+.2*r())),n+1)}}
      else if(r()<S*.34){g.fillStyle=white;g.beginPath();g.ellipse(px,py-1,2+3.4*r(),1.4+1.9*r(),q,0,7);g.fill()}
    };
    limb(X,Y,-Math.PI/2+(b.lean??0),h*.62,b.w,0);
  },.004,seed);
}
/** Cedar or fir: tiers of hanging boughs, each with its own load of snow. at: foot, h: height, w: half width at the bottom. */
export function cedar(x:Ctx,b:Any,seed:number){
  const r=rng(seed+(b.seed??0)),[X,Y]=b.at,h=b.h,d=b.depth,T=(b.tones??['#101820','#1d2c30','#2f4541','#4d675c']).map((c:string)=>aerial(c,d*(b.air??.4))),white=b.white??'#fff3ec',cool=b.cool??'#b9aebf',S=b.snow??.5,M=b.w*1.35,z=b.size??Math.max(5,b.w*.07);
  card(x,[X-M,Y-h*1.03,X+M,Y+h*.05],d,[X,Y],g=>{
    g.strokeStyle='#3a2a2e';g.lineWidth=b.w*.09;g.beginPath();g.moveTo(X,Y);g.lineTo(X,Y-h*.95);g.stroke();
    const n=Math.round(h/(z*1.5));for(let i=0;i<n;i++){const t=1-i/n,y=Y-h+h*(1-t*1)+0,W=b.w*(.05+.95*Math.pow(1-t,.8))*(.78+.4*r()),m=Math.max(3,Math.round(W*2/(z*1.7)));   // from the tip down, so lower tiers overlap
      for(let j=0;j<m;j++){const u=(j+.5)/m*2-1+(r()-.5)*.3,cx=X+u*W,cy=y+Math.abs(u)*W*.24+(r()-.5)*z*1.6,L=z*(1.1+1.1*r()),lit=u*(b.light??1)>-.1+r()*.5;
        for(let q=0;q<9;q++){g.strokeStyle=T[Math.min(3,Math.max(0,(lit?1:0)+((r()*2.6)|0)))];g.lineWidth=z*.2+r()*z*.16;const a=Math.PI/2+u*1.05+(r()-.5)*1.5,l=L*(.6+.7*r()),ox=cx+(r()-.5)*L,oy=cy+(r()-.5)*L*.5;g.beginPath();g.moveTo(ox,oy);g.quadraticCurveTo(ox+Math.cos(a)*l*.6,oy+Math.sin(a)*l*.4,ox+Math.cos(a)*l,oy+Math.sin(a)*l*.8);g.stroke()}
        if(r()<S*.62){const w=L*(.5+.8*r()*r()+.2),k=w*(.34+.2*r()),pts=(dy:number,f:number)=>{g.beginPath();for(let q=0;q<=12;q++){const a=q/12*6.283,e=1+.4*Math.sin(a*3+i)+.2*(r()-.5);g[q?'lineTo':'moveTo'](cx+Math.cos(a)*w*f*e,cy+dy+Math.sin(a)*k*f*e+Math.abs(Math.cos(a))*k*.5)}g.closePath();g.fill()};g.fillStyle=cool;pts(-z*.1,1);g.fillStyle=white;pts(-z*.32,.84)}}}
  },.002,seed);
}
export const WINTER:Record<string,(x:Ctx,b:Any,seed:number)=>void>={baretree,cedar};
