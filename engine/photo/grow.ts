// Grows a tree from the shapes seen in a photo: trunk line, crown masses, leaf type, five leaf tones.
// Nothing here comes from the species library. Only the wind solver in ../motion is shared.
import {HPiece,HTree} from '../motion/trees';
import {WClass} from '../motion/wind';
import {C2,mixc,mk,P2,rng} from './util';
export type LeafShape='broad'|'round'|'needle'|'willow'|'fan'|'blossom'|'twig'|'palm'|'spray'|'fern';
export type TreeShape={
  base:P2; trunk:[number,number,number][];          // photo x, y and width, from the ground up
  crown:[number,number,number,number][];            // photo x, y, half width, half height of every leaf mass
  leaf:{shape:LeafShape;size:number;tones:string[];density?:number;gap?:number};
  bark:[string,string]; wind:'light'|'heavy'|'stiff'|'cloth'; light?:P2; seed?:number; pocket?:number;   // pocket: share of the crown left in deep shade (daylight)
};
const CLASS:Record<string,WClass>={light:'whippy',heavy:'heavy',stiff:'conifer',cloth:'shrub'};
const BX=337,BY=1066;
export function leafMark(g:C2,s:LeafShape,x:number,y:number,z:number,a:number,r:()=>number){
  g.save();g.translate(x,y);g.rotate(a);g.beginPath();
  if(s==='broad'){g.moveTo(-z,0);g.bezierCurveTo(-z*.4,-z*.72,z*.5,-z*.6,z*1.15,0);g.bezierCurveTo(z*.5,z*.5,-z*.4,z*.6,-z,0)}
  else if(s==='round')g.ellipse(0,0,z*.86,z*.66,0,0,7);
  else if(s==='needle'){for(let i=-3;i<=3;i++){g.moveTo(0,0);const q=i*.27;g.lineTo(Math.cos(q)*z*2,Math.sin(q)*z*2);g.lineTo(Math.cos(q+.07)*z*1.9,Math.sin(q+.07)*z*1.9)}}
  else if(s==='willow'){g.moveTo(-z*1.6,0);g.quadraticCurveTo(0,-z*.34,z*1.9,0);g.quadraticCurveTo(0,z*.34,-z*1.6,0)}
  else if(s==='fan'){g.moveTo(-z*.9,0);g.lineTo(z*.4,-z*.95);g.quadraticCurveTo(z*1.05,-z*.35,z*.72,0);g.quadraticCurveTo(z*1.05,z*.35,z*.4,z*.95);g.closePath()}
  else if(s==='blossom'){for(let i=0;i<5;i++){const q=i*1.2566;g.moveTo(Math.cos(q)*z*.5+z*.48,Math.sin(q)*z*.5);g.arc(Math.cos(q)*z*.5,Math.sin(q)*z*.5,z*.48,0,7)}}
  else if(s==='palm'){g.moveTo(-z,0);g.quadraticCurveTo(z*2,-z*1.1,z*5,z*1.2);g.quadraticCurveTo(z*2,-z*.4,-z,z*.3)}
  else if(s==='spray'){for(let i=0;i<6;i++){const q=(i-2.5)*.36,l=z*(2.5-.32*Math.abs(i-2.5)),X=Math.cos(q)*l,Y=Math.sin(q)*l,k=z*.17;g.moveTo(0,0);g.quadraticCurveTo(X*.5+Math.sin(q)*k,Y*.5-Math.cos(q)*k,X,Y);g.quadraticCurveTo(X*.5-Math.sin(q)*k,Y*.5+Math.cos(q)*k,0,0)}}
  else if(s==='fern'){g.moveTo(-z*2.6,-z*.09);g.quadraticCurveTo(0,-z*.5,z*2.8,z*.2);g.quadraticCurveTo(0,-z*.36,-z*2.6,z*.09);for(let i=0;i<9;i++){const t=i/8,X=-z*1.9+t*z*4.4,Y=-z*.3*(1-(t*2-1)**2),l=z*(1.05-.55*Math.abs(t*2-.8)*.8);for(const k of [-1,1]){const a=k*(1.15-.35*t),dx=Math.cos(a)*l,dy=Math.sin(a)*l;g.moveTo(X,Y);g.quadraticCurveTo(X+dx*.5+z*.16,Y+dy*.5,X+dx,Y+dy);g.quadraticCurveTo(X+dx*.5-z*.12,Y+dy*.5,X,Y)}}}
  g.fill();g.restore();
}
/** m: canvas pixels for one tree unit. The tree is always 818 units tall. */
export function growTree(S:TreeShape,m:number):HTree{
  const r=rng((S.seed??1)*97+13),top=Math.min(...S.crown.map(c=>c[1]-c[3])),U=818/(S.base[1]-top);
  const u=(x:number)=>BX+(x-S.base[0])*U,v=(y:number)=>BY+(y-S.base[1])*U,tones=S.leaf.tones,z0=S.leaf.size*U,L=S.light??[-.6,-.8],ll=Math.hypot(...L),lx=L[0]/ll,ly=L[1]/ll;
  const crown=S.crown.map(c=>({x:u(c[0]),y:v(c[1]),a:c[2]*U,b:c[3]*U})),trunk=S.trunk.map(t=>({x:u(t[0]),y:v(t[1]),w:t[2]*U}));
  const xs=crown.flatMap(c=>[c.x-c.a,c.x+c.a]),ys=crown.flatMap(c=>[c.y-c.b,c.y+c.b]),minX=Math.min(...xs,...trunk.map(t=>t.x-t.w)),maxX=Math.max(...xs,...trunk.map(t=>t.x+t.w)),minY=Math.min(...ys),PAD=60;
  // ---- limbs: every crown mass is fed by a branch from the closest lower point of the trunk
  type Limb={p:{x:number;y:number;w:number}[]};const limbs:Limb[]=[],joints:{x:number;y:number}[]=[];
  const wood=mk((maxX-minX+PAD*2)*m,(BY-minY+PAD*2)*m),W=wood.getContext('2d')!;W.scale(m,m);W.translate(PAD-minX,PAD-minY);W.lineCap='round';
  const tip=trunk[trunk.length-1],biggest=Math.max(...crown.map(c=>c.a*c.b));
  for(const c of S.leaf.shape==='palm'?[]:crown){
    const from=[...trunk].reverse().find(t=>t.y>c.y+c.b*.2)??trunk[0],w=Math.max(tip.w*.5,from.w*.62*Math.sqrt(c.a*c.b/biggest)),mx=from.x+(c.x-from.x)*.35,my=from.y+(c.y-from.y)*.62,p:Limb['p']=[];
    for(let i=0;i<=9;i++){const t=i/9;p.push({x:(1-t)**2*from.x+2*t*(1-t)*mx+t*t*c.x+(r()-.5)*4,y:(1-t)**2*from.y+2*t*(1-t)*my+t*t*c.y,w:w*(1-.68*t)})}
    limbs.push({p});
    const n=S.leaf.shape==='twig'?11:6;for(let i=0;i<n;i++){const at=p[3+((r()*6)|0)],a=r()*6.283,q=.55+.4*r(),ex=c.x+Math.cos(a)*c.a*q,ey=c.y+Math.sin(a)*c.b*q-(S.wind==='light'?0:c.b*.1),b:Limb['p']=[];for(let j=0;j<=6;j++){const t=j/6;b.push({x:at.x+(ex-at.x)*t+Math.sin(t*3.1)*(r()-.5)*c.a*.13,y:at.y+(ey-at.y)*t-Math.sin(t*3.14)*c.b*.09,w:at.w*.55*(1-.8*t)+.5})}limbs.push({p:b});joints.push(b[4])}
    joints.push(p[9]);
  }
  const draw=(p:Limb['p'],col:string,dx=0,k=1)=>{W.strokeStyle=col;for(let i=1;i<p.length;i++){W.lineWidth=Math.max(.7,p[i].w*k);W.beginPath();W.moveTo(p[i-1].x+dx*p[i].w,p[i-1].y);const ex=p[i].x+dx*p[i].w,ey=p[i].y,l=Math.hypot(ex-p[i-1].x,ey-p[i-1].y)||1;W.lineTo(ex+(ex-p[i-1].x)/l*3,ey+(ey-p[i-1].y)/l*3);W.stroke()}};   // a small overlap hides the joints
  const [bd,bl]=S.bark,T:Limb['p']=[];for(let i=1;i<trunk.length;i++)for(let j=0;j<8;j++){const t=j/8,a=trunk[i-1],b=trunk[i];T.push({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t,w:a.w+(b.w-a.w)*t})}T.push(tip);
  for(const l of limbs){draw(l.p,bd);draw(l.p,mixc(bd,bl,.6),lx*.18,.45)}
  const flare=T.map((p,i)=>({...p,w:p.w*(1+.55*Math.pow(1-Math.min(1,i/6),2))}));W.lineCap='butt';draw(flare,bd);draw(flare,mixc(bd,bl,.55),lx*.14,.62);draw(flare,bl,lx*.26,.2);
  W.lineCap='round';for(let i=0;i<70;i++){const p=flare[(r()*flare.length)|0];W.globalAlpha=.3;W.strokeStyle=r()<.6?'#141a30':bl;W.lineWidth=Math.max(.6,p.w*.035);const x=p.x+(r()-.5)*p.w*.8;W.beginPath();W.moveTo(x,p.y);W.lineTo(x+(r()-.5)*p.w*.2,p.y+8+r()*20);W.stroke()}W.globalAlpha=1;
  const pieces:HPiece[]=[{kind:'wood',c:wood,pad:0,x:minX-PAD,y:minY-PAD,px:BX,py:BY,ph:0,rim:0,flecks:[],fc:''}];
  // ---- leaf clusters: painted clumps with a shaded belly, a lit shoulder and loose leaves at the rim
  const clusters:{x:number;y:number;R:number;back:boolean;c:typeof crown[0];dip:number}[]=[],total=crown.reduce((a,c)=>a+c.a*c.b,0);
  for(const back of [true,false])for(const c of crown){
    const n=Math.max(4,Math.round((back?26:58)*(S.leaf.density??1)*Math.pow(c.a*c.b/total,.8))),R=Math.sqrt(c.a*c.b)*(n>14?.34:.44);
    for(let i=0;i<n;i++){const q=Math.sqrt((i+.5)/n)*(back?.95:.88),a=i*2.39996+(S.seed??1);const X=c.x+Math.cos(a)*c.a*q,Y=c.y+Math.sin(a)*c.b*q;clusters.push({x:X,y:Y,R:R*(.78+.5*r()),back,c,dip:S.pocket?.3*Math.max(0,Math.sin(X/R*.62+(S.seed??1))*Math.sin(Y/R*.7+1.3)+.15):0})}
  }
  clusters.sort((a,b)=>Number(b.back)-Number(a.back)||b.y-a.y+(r()-.5)*30);
  if(S.leaf.shape==='palm'){ // fronds spring from the top of the trunk and arch over; no clumps
    clusters.length=0;const o={x:tip.x,y:tip.y},reach=Math.max(...crown.map(c=>Math.max(Math.abs(c.x-tip.x)+c.a))),n=Math.round(19*(S.leaf.density??1));
    for(let i=0;i<n;i++){
      const u=(i+.5)/n*2-1,side=(i%2?1:-1)*Math.sqrt(Math.abs(u)),len=reach*(.72+.34*r()),lift=(.5+.75*r())*(1-Math.abs(side)*.55),front=i/n,E=len*1.25,c=mk(E*2*m,E*2*m),g=c.getContext('2d')!;g.scale(m,m);g.translate(E-o.x,E-o.y);
      const at=(t:number)=>({x:o.x+side*len*t*(1-.12*t),y:o.y-lift*len*(t*1.05-t*t*(1.0+.75*Math.abs(side)))}),flecks:number[]=[];
      for(let j=2;j<=46;j++){const t=j/46,p=at(t),q=at(t-.02),a=Math.atan2(p.y-q.y,p.x-q.x),l=len*.27*Math.pow(Math.sin(Math.PI*Math.min(1,t*.86+.12)),.7);
        for(const d of [-1,1]){const b=a+d*(1.05-.45*t)+(r()-.5)*.12,ex=p.x+Math.cos(b)*l,ey=p.y+Math.sin(b)*l+l*.34,v=.16+.5*front+(Math.sin(b)<0?.24:0)+(r()-.5)*.16;g.fillStyle=tones[Math.max(0,Math.min(tones.length-1,Math.floor(v*tones.length)))];g.beginPath();g.moveTo(p.x-Math.cos(a)*z0*.35,p.y-Math.sin(a)*z0*.35);g.quadraticCurveTo((p.x+ex)/2,(p.y+ey)/2-l*.16,ex,ey);g.quadraticCurveTo((p.x+ex)/2+z0*.3,(p.y+ey)/2,p.x+Math.cos(a)*z0*.35,p.y+Math.sin(a)*z0*.35);g.fill()}}
      g.strokeStyle=tones[3];g.lineCap='round';for(let j=1;j<=20;j++){const p=at((j-1)/20),q=at(j/20);g.lineWidth=z0*.42*(1-j/24);g.beginPath();g.moveTo(p.x,p.y);g.lineTo(q.x,q.y);g.stroke()}
      pieces.push({kind:'cluster',c,pad:0,x:o.x-E,y:o.y-E,px:o.x,py:o.y,ph:r(),rim:.7,flecks,fc:tones[4]});
    }
  }
  const paintCluster=(g:C2,k:typeof clusters[0])=>{
    const shape=S.leaf.shape,flecks:number[]=[];
    if(shape==='twig'){g.strokeStyle=mixc(S.bark[0],S.bark[1],k.back?.2:.5);g.lineCap='round';for(let i=0;i<17;i++){let x=k.x,y=k.y+k.R*.6,a=-1.57+(r()-.5)*2.6;g.lineWidth=Math.max(.8,z0*.34);g.beginPath();g.moveTo(x,y);for(let j=0;j<4;j++){a+=(r()-.5)*.7;x+=Math.cos(a)*k.R*.34;y+=Math.sin(a)*k.R*.34;g.lineTo(x,y)}g.stroke()}
      g.fillStyle=tones[3];for(let i=0;i<10*(S.leaf.density??1);i++){g.globalAlpha=.75;leafMark(g,'round',k.x+(r()-.5)*k.R*2,k.y+(r()-.5)*k.R*2,z0,r()*6,r)}g.globalAlpha=1;return flecks}
    const N=Math.min(520,Math.round((S.leaf.gap?1-S.leaf.gap:1)*3.4*(k.R/z0)**2+16));
    const nx=(k.x-k.c.x)/k.c.a,ny=(k.y-k.c.y)/k.c.b,mass=nx*lx+ny*ly;                              // where this clump sits on its mass
    for(let i=0;i<N;i++){
      const late=i/N,q=Math.pow(r(),.52),a=r()*6.283,dx=Math.cos(a)*q,dy=Math.sin(a)*q*.78,x=k.x+dx*k.R,y=k.y+dy*k.R;
      let v=.42+.34*mass+.4*(dx*lx+dy*ly)*(.5+late)+(late-.5)*.34+(r()-.5)*.24-(k.back?.42:0);
      if(S.pocket)v=.72-S.pocket*.62+.34*mass+.62*(dx*lx+dy*ly)*(.45+.55*late)+(late-.5)*.2+(r()-.5)*.12-k.dip-(k.back?.4:0);
      const tone=Math.max(0,Math.min(tones.length-1,Math.floor(v*tones.length)));g.fillStyle=mixc(tones[tone],tones[Math.min(tones.length-1,tone+1)],r()*.45);
      const hang=shape==='willow'?1.45+(r()-.5)*.5:shape==='spray'?Math.atan2(dy+.55,dx)+(r()-.5)*1.1:shape==='palm'?a:Math.atan2(dy+.35,dx)+(r()-.5)*1.3;
      leafMark(g,shape,x,y,z0*(.68+.62*r())*(q>.85?.86:1),hang,r);if(q>.6&&flecks.length<16&&!k.back)flecks.push(x,y);
    }
    return flecks;
  };
  const cls=CLASS[S.wind],R0={id:'photo',cls,x:0,base:0,par:1,s:m,sc:1,m,top:v(top),ccx:(Math.min(...xs)+Math.max(...xs))/2,ccy:(minY+Math.max(...ys))/2,cr:(Math.max(...xs)-Math.min(...xs))/2,ry:(Math.max(...ys)-minY)/2,ph:r()*6.28,lean:0,amp:26,rows:Math.max(14,Math.round(64*Math.min(1,m*1.4))),cols:Math.max(6,Math.round(24*Math.min(1,m*1.4))),strips:Math.max(1,Math.round(9*Math.min(1,m*1.4))),cols2:tones.slice(-3)} as HTree;
  if(cls==='shrub'){ // painted whole, moved as one cloth
    const wide=Math.max(720,2*Math.max(BX-minX,maxX-BX)+80),pad=(wide-720)/2,c=mk(wide*m,(1280+2*pad)*m),g=c.getContext('2d')!;g.scale(m,m);g.translate(pad,pad);g.drawImage(wood,minX-PAD,minY-PAD,wood.width/m,wood.height/m);for(const k of clusters)paintCluster(g,k);R0.flat=c;R0.pieces=[];return R0;
  }
  for(const k of clusters){
    const E=k.R*1.3+z0*3,c=mk(E*2*m,E*2*m),g=c.getContext('2d')!;g.scale(m,m);g.translate(E-k.x,E-k.y);const flecks=paintCluster(g,k);
    let J=joints[0],d=1e9;for(const j of joints){const q=(j.x-k.x)**2+(j.y-k.y)**2;if(q<d){d=q;J=j}}
    pieces.push({kind:'cluster',c,pad:0,x:k.x-E,y:k.y-E,px:J.x,py:J.y,ph:r(),rim:Math.min(1,Math.hypot((k.x-k.c.x)/k.c.a,(k.y-k.c.y)/k.c.b)),flecks,fc:tones[tones.length-1]});
  }
  const P=pieces[0],data=wood.getContext('2d')!.getImageData(0,0,wood.width,wood.height).data,cells:number[]=[],ch=wood.height/R0.rows,cw=wood.width/R0.cols;
  for(let i=0;i<R0.rows;i++)for(let j=0;j<R0.cols;j++){let hit=false;for(let y=Math.floor(i*ch);y<Math.min(wood.height,(i+1)*ch)&&!hit;y+=2)for(let x=Math.floor(j*cw);x<Math.min(wood.width,(j+1)*cw);x+=2)if(data[(y*wood.width+x)*4+3]>6){hit=true;break}if(hit)cells.push(i,j)}
  P.cells=Int32Array.from(cells);
  // limbs sit between the shaded back leaves and the lit front leaves
  const backs=pieces.slice(1,1+(clusters.length?clusters.filter(k=>k.back).length:Math.floor((pieces.length-1)/3))),fronts=pieces.slice(1+backs.length);R0.pieces=[...backs,P,...fronts];
  return R0;
}
export function treeBounds(T:HTree){const side=Math.max(Math.abs(T.ccx-BX)+T.cr,40)+110,up=BY-T.top+95,down=70;return{side,up,down}}

/** Five leaf tones from the two greens read off a photo. */
export const tonesFrom=(shadow:string,lit:string)=>[mixc(shadow,'#0d1a30',.45),mixc(shadow,'#1b2c44',.12),mixc(shadow,lit,.34),mixc(shadow,lit,.72),mixc(lit,'#fff6c8',.28)];
export function hazeTree(T:HTree,k:number,col:string){if(k<=0)return;for(const c of T.flat?[T.flat]:T.pieces.map(p=>p.c)){const g=c.getContext('2d')!;g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-atop';g.globalAlpha=k;g.fillStyle=col;g.fillRect(0,0,c.width,c.height);g.globalCompositeOperation='source-over';g.globalAlpha=1}}
export const mirror=(S:TreeShape):TreeShape=>{const q=(x:number)=>2*S.base[0]-x;return{...S,trunk:S.trunk.map(([x,y,w])=>[q(x),y,w]),crown:S.crown.map(([x,y,a,b])=>[q(x),y,a,b])}};
/** A still sprite for distant woods. base is the row of the trunk foot in a 720 by 1280 canvas. */
export function treeSprite(S:TreeShape,base:number,tint:string|null){
  const T=growTree({...S,wind:S.wind==='cloth'?'heavy':S.wind},1),c=mk(720,1280),g=c.getContext('2d')!;g.translate(360-BX,base-BY);
  for(const p of T.pieces)g.drawImage(p.c,p.x,p.y);
  if(tint){g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-atop';g.globalAlpha=.42;g.fillStyle=tint;g.fillRect(0,0,720,1280)}
  return c;
}
