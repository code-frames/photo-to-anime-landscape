// Fine foliage: many small slim leaves that follow a direction, light that rolls over the whole crown, feathered edges with gaps.
import {C2,mixc} from './util';
type Noise=(a:number,b:number)=>number;
const cl=(v:number)=>Math.max(0,Math.min(1,v));
/** M: masses [x, y, half width, half height]. T: tone sets, dark to light; the first is the main one, the others are mixed in leaf by leaf. z: leaf half length. */
export function fineLeaves(g:C2,M:number[][],T:string[][],o:{z:number;lx:number;ly:number;shape:string;open:boolean;clump:number;pocket:number;density:number;hang:boolean;twig?:string;floor?:number;gap?:number},r:()=>number,vn:Noise){
  const N=48,ramp=T.map(t=>Array.from({length:N},(_,i)=>{const k=i/(N-1)*4,j=Math.min(3,Math.floor(k));return mixc(t[j],t[j+1],k-j)})),z=o.z,bx0=Math.min(...M.map(m=>m[0]-m[2])),bx1=Math.max(...M.map(m=>m[0]+m[2])),by0=Math.min(...M.map(m=>m[1]-m[3])),by1=Math.max(...M.map(m=>m[1]+m[3])),ph=r()*90;
  // tufts are bumps in one smooth height field, so they have no outline of their own; light is the slope of that field
  const field=(X:number,Y:number,W:number)=>{const wx=(vn(X/W*.6+31,Y/W*.6)-.5)*1.1,wy=(vn(X/W*.6,Y/W*.6+57)-.5)*1.1;return .62*vn(X/W+wx+ph,Y/W*1.25+wy)+.38*vn(X/W*2.3+7,Y/W*2.7+ph)};
  type L={X:number;Y:number;s:number;a:number;v:number;o:number;n:number};const under:L[]=[],top:L[]=[];
  for(const [cx,cy,A,B] of M){const W=Math.max(z*4.2,Math.min(A,B)*o.clump*1.9),e=W*.34,area=A*B/(z*z);
    const val=(X:number,Y:number,u:number,v:number)=>{const h=field(X,Y,W);return{h,v:1.9*(field(X+o.lx*e,Y+o.ly*e,W)-h)*-1+.75*(h-.5)+(o.open?.3:.62)*(u*o.lx+v*o.ly)+.2*((X-(bx0+bx1)/2)/(bx1-bx0)*o.lx+(Y-(by0+by1)/2)/(by1-by0)*o.ly)}};
    const put=(n:number,big:number,L:L[],loose:number,gap:number)=>{for(let i=0;i<n;i++){const t=Math.sqrt(r())*(1+loose),a=r()*6.283,u=Math.cos(a)*t,v=Math.sin(a)*t,X=cx+u*A,Y=cy+v*B,k=val(X,Y,u,v),rim=1-t+(vn(X/(z*5)+3,Y/(z*5))-.5)*.62+(k.h-.5)*.5;
      if(!loose&&!o.open){if(rim<-.22)continue}else{if(rim<0&&r()>.05*(loose?1:0))continue;if(rim<.2&&r()>.35+rim*3)continue}if(gap&&k.h<gap&&r()>.1)continue;
      const flow=(vn(X/(W*1.4)+11,Y/(W*1.4)+ph)-.5)*2.6;let d=o.shape==='willow'?(o.hang?1.5:1.35)+flow*.35+(r()-.5)*.5:Math.atan2(v*.7+.55,u)+flow*.45+(r()-.5)*.9;
      let y=Y;const s=z*big*(.55+.75*r());if(o.floor!==undefined&&y>o.floor-s*.4)y=o.floor-s*.4-r()*z;L.push({X,Y:y,s,a:d,v:k.v+(r()-.5)*.2,o:r(),n:vn(X/(W*1.7)+77,Y/(W*1.7)+ph)*.72+.28*r()})}};
    if(!o.open)put(area*.95*Math.min(1.2,o.density),1.75,under,0,0);else put(area*.8*o.density,1.12,under,0,o.gap??.4);
    put(area*2.1*o.density,1,top,.06,o.open?(o.gap??.4)-.04:0);
    if(o.twig&&Math.min(A,B)>z*3){g.strokeStyle=o.twig;g.lineCap='round';for(let i=0,n=2+((A/z/3)|0);i<n;i++){const a=-.3-r()*2.5,l=.75+.42*r(),X=cx+Math.cos(a)*A*l,Y=cy+Math.sin(a)*B*l;g.lineWidth=Math.max(.5,z*(.1+.12*r()));g.beginPath();g.moveTo(cx+(r()-.5)*A*.5,cy+B*.35);g.quadraticCurveTo(cx+Math.cos(a)*A*.4+(r()-.5)*z*3,cy+Math.sin(a)*B*.3,X,Y);g.stroke();g.beginPath();g.moveTo(X-(X-cx)*.25,Y-(Y-cy)*.25);g.lineTo(X-(X-cx)*.1+(r()-.5)*z*4,Y-z*1.6*r());g.stroke()}}}
  const p=o.pocket,rank=(L:L[],dim:number)=>{const S=[...L].sort((a,b)=>a.v-b.v);S.forEach((l,i)=>{const k=i/S.length;l.v=cl((k<p?.04+.27*(k/p):.33+.4*Math.pow((k-p)/(1-p),1.15)+.27*Math.pow(cl((k-.86)/.14),1.6))*dim+(r()-.5)*.07)})};
  rank(under,.62);rank(top,1);
  // dark leaves first, but loosely, so light and dark tufts interleave instead of stacking
  under.sort((a,b)=>a.o-b.o);top.sort((a,b)=>a.v+a.o*.42-b.v-b.o*.42);
  const slim=o.shape==='willow'?.2:o.shape==='round'?.54:.43;
  const draw=(L:L[],wide:number)=>{for(const l of L){const R=ramp[Math.min(ramp.length-1,Math.floor(Math.pow(l.n,1.25)*ramp.length*1.12))],s=l.s,w=s*slim*wide,c=Math.cos(l.a),n=Math.sin(l.a),b=o.shape==='willow'?1.6:1;g.fillStyle=R[Math.round(l.v*(N-1))];g.beginPath();
    if((o.shape==='round'&&s<2.6)||(wide>1&&!o.open))g.ellipse(l.X,l.Y,s*.8*b,w*.9,l.a,0,7);
    else{const x0=l.X-c*s*.9*b,y0=l.Y-n*s*.9*b,x1=l.X+c*s*1.1*b,y1=l.Y+n*s*1.1*b,sag=s*.16;g.moveTo(x0,y0);g.bezierCurveTo(l.X-c*s*.4+n*w*1.2,l.Y-n*s*.4-c*w*1.2,l.X+c*s*.45+n*w,l.Y+n*s*.45-c*w+sag*.3,x1,y1+sag);g.bezierCurveTo(l.X+c*s*.4-n*w*.9,l.Y+n*s*.4+c*w*.9+sag*.5,l.X-c*s*.5-n*w,l.Y-n*s*.5+c*w,x0,y0)}
    g.fill()}};
  draw(under,o.open?1.15:1.45);draw(top,1);
}
