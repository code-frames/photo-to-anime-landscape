// Sculpted heaped cloud for photo skies. The landscape engine's cumulus() works in compass angles and needs a
// landscape blueprint, so this is the same idea (towers, masses, brushed lobes, one light) in photo pixels.
import {C2,mixc,rng} from './util';
export function heaped(g:C2,cx:number,base:number,half:number,tall:number,seed:number,lit:string,shade:string,strength=1,lx=-.7,ly=-.7){
  const r=rng(seed*131+7),towers=Array.from({length:2+(r()*3|0)},()=>[(r()-.5)*1.2,.55+.45*r(),.12+.16*r()]),unit=Math.max(2,Math.min(tall*.34,half*.2));
  const top=(u:number)=>{let v=.34*Math.pow(Math.max(0,1-u*u),.6);for(const [p,h,w] of towers)v=Math.max(v,h*Math.exp(-((u-p)**2)/(2*w*w)));return v*(1-u**8)*tall};
  const lobe=(x:number,y:number,R:number)=>{const p=new Path2D(),a0=r()*6,b0=r()*6;for(let i=0;i<=26;i++){const a=i/26*6.283,q=R*(1+.09*Math.sin(2*a+a0)+.07*Math.sin(5*a+b0)+(Math.sin(a*9+a0)>.8?.07:0));p[i?'lineTo':'moveTo'](x+Math.cos(a)*q*1.12,y+Math.sin(a)*q*(Math.sin(a)>0?.62:.9))}p.closePath();return p};
  const mass:{x:number;y:number;R:number}[]=[];
  for(let u=-1;u<=1;u+=.07+.05*r()){const h=top(u);if(h<unit*.4)continue;mass.push({x:cx+u*half,y:base-h+unit*.7,R:unit*(.7+.6*r())})}
  for(let i=0;i<half*2*tall/(unit*unit)*.42;i++){const u=r()*2-1,h=top(u);if(h<unit)continue;mass.push({x:cx+u*half,y:base-r()*h*.86,R:unit*(.7+.7*r())})}
  mass.sort((a,b)=>a.y-b.y);g.save();g.beginPath();g.rect(cx-half*1.6,base-tall*1.7,half*3.2,tall*1.7);g.clip();
  for(const m of mass){const k=Math.min(1,Math.max(0,(base-m.y)/tall)),low=mixc(shade,lit,.12+.4*k);
    for(let j=0;j<5;j++){const a=r()*6.283,d=m.R*.62,x=m.x+Math.cos(a)*d,y=m.y+Math.sin(a)*d*.7,R=m.R*(.42+.3*r());
      for(const [q,c,s] of [[0,low,1],[.2,mixc(shade,lit,.45+.4*k),.82],[.42,lit,.35+.38*k]] as [number,string,number][]){g.globalAlpha=strength*(q?.8:.95);g.fillStyle=c;g.fill(lobe(x+lx*R*q,y+ly*R*q,R*s))}}}
  g.restore();g.globalAlpha=1;
}
/** Wind-torn cloud: broken sheets with crisp lit edges, thin gaps and a blue underside. For bright skies that are
 *  neither heaped cloud nor thin ice cloud. cx, cy centre, half length, half height, all in photo pixels. */
export function torn(g:C2,cx:number,cy:number,half:number,tall:number,seed:number,lit:string,shade:string,strength=1,lx=.7,q=2){
  const w=Math.ceil(half*2*q),h=Math.ceil(tall*2*q),c=document.createElement('canvas');c.width=w;c.height=h;const b=c.getContext('2d')!,im=b.createImageData(w,h),D=im.data,r=rng(seed*57+3),ox=r()*90,oy=r()*90;
  const hash=(x:number,y:number)=>{const s=Math.sin(x*127.1+y*311.7)*43758.5453;return s-Math.floor(s)},vn=(x:number,y:number)=>{const i=Math.floor(x),j=Math.floor(y),f=x-i,e=y-j,u=f*f*(3-2*f),v=e*e*(3-2*e);return (hash(i,j)*(1-u)+hash(i+1,j)*u)*(1-v)+(hash(i,j+1)*(1-u)+hash(i+1,j+1)*u)*v};
  const fbm=(x:number,y:number,n:number)=>{let s=0,a=.5,t=0;for(let i=0;i<n;i++){s+=a*vn(x,y);t+=a;x=x*2.03+17.1;y=y*2.03+9.2;a*=.53}return s/t},ss=(a:number,z:number,v:number)=>{v=Math.min(1,Math.max(0,(v-a)/(z-a)));return v*v*(3-2*v)};
  const rgb=(s:string)=>[1,3,5].map(i=>parseInt(mixc(s,s,0).slice(i,i+2),16)),L=rgb(lit),S=rgb(shade),k=3.2/Math.min(half,tall*2);
  const dens=(x:number,y:number,n=5)=>{const u=x/half,v=y/tall,X=x*k*.62+ox,Y=y*k+oy,wx=fbm(X*.9+4,Y*.9,3)-.5,wy=fbm(X*.9,Y*.9+8,3)-.5;return fbm(X+wx*1.05,Y+wy*.77,n)-.36-.34*Math.pow(u*u+v*v,1.15)};
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){const x=i/q-half,y=j/q-tall,d=dens(x,y);if(d<=0)continue;
    const toward=dens(x+lx*tall*.07,y-tall*.09,4),light=ss(-.045,.075,d-toward+.004+.034*(fbm(x*k*2.6+oy,y*k*4.4+ox,3)-.5)),thick=ss(.02,.2,d),edge=1-ss(.03,.11,d),K=Math.min(1,Math.max(0,.1+.78*light+.5*edge-.2*thick*Math.max(0,y/tall+.35))),o=(j*w+i)*4;   // lit where the cloud thins out toward the sun
    for(let e=0;e<3;e++)D[o+e]=S[e]+(L[e]-S[e])*K;D[o+3]=255*strength*(ss(0,.045,d)*.62+.38*ss(.03,.13,d))}
  b.putImageData(im,0,0);g.drawImage(c,cx-half,cy-tall,half*2,tall*2);
}
/** Sculpted heaped cloud. lobes: [x, y, radius] of the big swellings seen in the photo. Smaller billows grow on them,
 *  and one light models the whole mass, so it reads as a single body with blue hollows. */
export function sculpt(g:C2,lobes:number[][],seed:number,lit:string,mid:string,shade:string,strength=1,lx=.6,q=1.6){
  const r=rng(seed*91+5),S:number[][]=[],x0=Math.min(...lobes.map(l=>l[0]-l[2]))-30,x1=Math.max(...lobes.map(l=>l[0]+l[2]))+30,y0=Math.min(...lobes.map(l=>l[1]-l[2]))-30,y1=Math.max(...lobes.map(l=>l[1]+l[2]))+20,w=Math.ceil((x1-x0)*q),h=Math.ceil((y1-y0)*q),Z=new Float32Array(w*h).fill(-1e4);
  const grow=(x:number,y:number,z:number,R:number,n:number)=>{S.push([x,y,z,R]);if(!n||R<5)return;const k=n===3?11:n===2?8:5;for(let i=0;i<k;i++){const a=r()*6.283,e=Math.acos(1-r()*.98),R2=R*(.26+.24*r()),d=R*(.86+.08*r());grow(x+Math.cos(a)*Math.sin(e)*d,y+Math.sin(a)*Math.sin(e)*d*.95,z+Math.cos(e)*d*.9,R2,n-1)}};
  lobes.forEach(([x,y,R,z])=>grow(x,y,z??0,R,3));
  for(const [X,Y,z,R] of S){const cx=(X-x0)*q,cy=(Y-y0)*q,k=R*q,a=Math.max(0,Math.floor(cx-k)),b=Math.min(w-1,Math.ceil(cx+k)),c=Math.max(0,Math.floor(cy-k)),d=Math.min(h-1,Math.ceil(cy+k));for(let j=c;j<=d;j++)for(let i=a;i<=b;i++){const t=k*k-(i-cx)**2-(j-cy)**2;if(t>0){const v=z*q+Math.sqrt(t);if(v>Z[j*w+i])Z[j*w+i]=v}}}
  // broad form: the same height map, blurred, so small billows never break the big light and shade
  const blur=(A:Float32Array,n:number)=>{const B=new Float32Array(A.length),C=new Float32Array(A.length);for(let j=0;j<h;j++){let s=0,m=0;for(let i=-n;i<w;i++){const a=i+n;if(a<w&&A[j*w+a]>-9e3){s+=A[j*w+a];m++}const o=i-n-1;if(o>=0&&A[j*w+o]>-9e3){s-=A[j*w+o];m--}if(i>=0)B[j*w+i]=m?s/m:-1e4}}for(let i=0;i<w;i++){let s=0,m=0;for(let j=-n;j<h;j++){const a=j+n;if(a<h&&B[a*w+i]>-9e3){s+=B[a*w+i];m++}const o=j-n-1;if(o>=0&&B[o*w+i]>-9e3){s-=B[o*w+i];m--}if(j>=0)C[j*w+i]=m?s/m:-1e4}}return C};
  const big=blur(blur(Z,Math.round(20*q)),Math.round(14*q)),small=blur(Z,Math.max(1,Math.round(1.1*q))),wide=blur(Z,Math.round(5*q)),c=document.createElement('canvas');c.width=w;c.height=h;const b=c.getContext('2d')!,im=b.createImageData(w,h),D=im.data,rgb=(s:string)=>[1,3,5].map(i=>parseInt(mixc(s,s,0).slice(i,i+2),16)),A=rgb(shade),B=rgb(mid),L=rgb(lit),ss=(a:number,z:number,v:number)=>{v=Math.min(1,Math.max(0,(v-a)/(z-a)));return v*v*(3-2*v)},ll=Math.hypot(lx,.78,.42),dir=[lx/ll,-.78/ll,.42/ll];
  const dot=(F:Float32Array,i:number,j:number,e:number)=>{const at=(a:number,d:number)=>{const v=F[Math.min(h-1,Math.max(0,d))*w+Math.min(w-1,Math.max(0,a))];return v<-9e3?F[j*w+i]-e*2.2:v},nx=(at(i-e,j)-at(i+e,j))/(2*e),ny=(at(i,j-e)-at(i,j+e))/(2*e),l=Math.hypot(nx,ny,1);return (nx*dir[0]+ny*dir[1]+dir[2])/l};
  for(let j=0;j<h;j++)for(let i=0;i<w;i++){const o=j*w+i;if(Z[o]<-9e3)continue;const e=Math.max(1,Math.round(q)),low=ss(y0+(y1-y0)*.5,y1,j/q+y0),v=.56*dot(big,i,j,Math.round(10*q))+.3*dot(wide,i,j,Math.round(3*q))+.2*dot(small,i,j,e)+.0045/q*Math.max(-60,Math.min(30,small[o]-big[o]))*2.2-.2*low;
    const t=ss(-.06,.36,v)*.55+ss(.42,.86,v)*.45,k=t*4%1,s=(Math.floor(t*4)+ss(.12,.88,k))/4,u=.55*s+.45*t,P=u<.5?A:B,Q=u<.5?B:L,m=u<.5?u*2:u*2-1;let cover=0;for(let a=-1;a<2;a++)for(let d=-1;d<2;d++)if((Z[Math.min(h-1,Math.max(0,j+d))*w+Math.min(w-1,Math.max(0,i+a))]??-1e4)>-9e3)cover++;
    for(let a=0;a<3;a++)D[o*4+a]=P[a]+(Q[a]-P[a])*m;D[o*4+3]=255*strength*ss(2,8.5,cover)*(1-.9*ss(y1-46,y1-12,j/q+y0))}
  b.putImageData(im,0,0);g.drawImage(c,x0,y0,x1-x0,y1-y0);
}
