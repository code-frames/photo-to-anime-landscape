// People drawn by hand-written strokes: eight wardrobes, two palettes each, five views, a full walk cycle.
// A small skeleton is posed in metres, turned, and seen from the camera's own height. Then clothes are drawn over it.
import {C2,mk,mixc} from './util';
export const WALK=12,IDLE=4,COLS=WALK+IDLE,VIEWS=5,LOOKS=16;
/** Ground covered by one full cycle (two steps) by a figure of scale 1. The feet are drawn to match it. */
export const STRIDE=1.44;
export const CELL={w:1.3,h:2.28,foot:.34};   // metres covered by one drawing, and the space kept under the feet
type P=[number,number];type J=[number,number,number];   // body space: left, up, forward
type Look={hair:string;style:'short'|'bob'|'long'|'hood'|'cap'|'tail';top:string;under?:string;legs:string;shoe:string;hem:number;flare:number;wide:number;sleeve?:string;bare?:boolean;sock?:string;bag?:'case'|'pack'|'tote'|'cross';bagc?:string;belt?:boolean;tie?:string;open?:boolean;loose?:boolean};
const BASE:Look[]=[
  {hair:'#1c1a24',style:'short',top:'#28304a',under:'#eef0ee',legs:'#242b42',shoe:'#17161f',hem:.74,flare:.2,wide:.215,bag:'case',bagc:'#4a3530',tie:'#8c2f3c'},
  {hair:'#221c22',style:'short',top:'#2a3552',under:'#f2f1ea',legs:'#5c6478',shoe:'#e6e3da',hem:.78,flare:.19,wide:.2,bag:'pack',bagc:'#c2553c'},
  {hair:'#3a2a26',style:'short',top:'#c7ad86',under:'#4a4f63',legs:'#333a50',shoe:'#3a2820',hem:.46,flare:.255,wide:.215,belt:true},
  {hair:'#2a2024',style:'tail',top:'#667a58',under:'#efe8d8',legs:'#4d6489',shoe:'#efece2',hem:.8,flare:.205,wide:.2,bag:'tote',bagc:'#e9dfc6',open:true},
  {hair:'#4a3028',style:'bob',top:'#e2cfb8',under:'#fbf7ee',legs:'#33405f',shoe:'#5a3a30',hem:.8,flare:.185,wide:.18,bare:true,sock:'#f3f0e8',bag:'cross',bagc:'#8a4a3c',open:true},
  {hair:'#1f1c26',style:'hood',top:'#8b93a3',legs:'#2c3040',shoe:'#f2f0ea',hem:.76,flare:.23,wide:.225,loose:true},
  {hair:'#2b2024',style:'long',top:'#3b3448',under:'#d9c7b8',legs:'#25222e',shoe:'#1c1820',hem:.42,flare:.25,wide:.19,bag:'tote',bagc:'#9c5a48'},
  {hair:'#1d1b24',style:'cap',top:'#e9ebea',under:'#e9ebea',legs:'#39415a',shoe:'#26222a',hem:.8,flare:.195,wide:.205,sleeve:'#e9ebea',bag:'cross',bagc:'#2d3344'},
];
const SECOND:Partial<Look>[]=[
  {top:'#4a4e5c',legs:'#434754',tie:'#2f4f86',bagc:'#20222c'},{top:'#1f2434',legs:'#262b3a',bagc:'#3f6f9a'},{top:'#39415c',under:'#c9b9a0',legs:'#23283a',hair:'#1f1c24'},{top:'#a63f3c',legs:'#2f3850',bagc:'#40465a',hair:'#5a3b2c'},
  {top:'#8fa6be',legs:'#7a4a4e',hair:'#241d24'},{top:'#3d4a6a',legs:'#6a6455'},{top:'#efe6d6',legs:'#3a3442',hair:'#6a4632',bagc:'#2c2a36'},{top:'#7e9ab4',sleeve:'#7e9ab4',legs:'#c2b294'}];
export const WARDROBE:Look[]=[...BASE,...BASE.map((b,i)=>({...b,...SECOND[i]}))];
const SKIN='#f0c6a8',SKIN2='#d39c86',INK='#1b2040';
const dark=(c:string,k=.34)=>mixc(c,'#141a3a',k),light=(c:string,k=.22)=>mixc(c,'#fff6e2',k);

/** Joints for one drawing. col below WALK walks; the rest stand. */
function pose(col:number){
  const walk=col<WALK,ph=walk?col/WALK:0,reach=STRIDE/4;
  const foot=(q:number)=>{q=((q%1)+1)%1;if(q<.5){const u=q*2;return{f:reach*(1-2*u),y:.075+(u>.82?(u-.82)*.32:0),tip:u<.12?.5*(1-u/.12):u>.78?-(u-.78)*3.2:0}}   // planted: slides back exactly as fast as the body moves on
    const u=q*2-1,e=u*u*(3-2*u);return{f:reach*(-1+2*e),y:.075+.058*(1-u)+.12*Math.sin(Math.PI*u),tip:-.7*(1-u)*(1-u)+.45*u*u}};
  const A=walk?foot(ph):{f:.05,y:.075,tip:0},B=walk?foot(ph+.5):{f:-.06,y:.075,tip:0},st=ph%.5*2,hip=walk?.812+.043*Math.sin(Math.PI*st):.86;
  const leg=(side:number,q:{f:number;y:number;tip:number})=>{const h:J=[side*.085,hip,.0],a:J=[side*(walk?.055:.1),q.y,q.f],dy=h[1]-a[1],df=a[2]-h[2],d=Math.min(.835,Math.hypot(dy,df)),b=Math.sqrt(Math.max(0,.42*.42-d*d/4)),ux=df/d,uy=-dy/d;   // knee always bends forward
    return{h,k:[(h[0]+a[0])/2,(h[1]+a[1])/2+b*ux,(h[2]+a[2])/2-b*uy] as J,a,t:[a[0]*1.25,Math.max(.03,a[1]-.045+Math.sin(q.tip)*.15),a[2]+.17*Math.cos(q.tip)] as J}};
  const sw=walk?Math.cos(ph*2*Math.PI):0,up=hip-.86,lean=walk?.045:0;
  const arm=(side:number,s:number,hold=0)=>{const a=s*.5,b=a+.28+.3*Math.max(0,s),sh:J=[side*.178,1.352+up,lean],e:J=[side*.245,1.385+up-.27*Math.cos(a),lean+.27*Math.sin(a)],h:J=[side*.235,e[1]-.25*Math.cos(b),e[2]+.25*Math.sin(b)];
    if(hold){return{sh,e:[side*.25,1.14+up,.05] as J,h:[side*.09,1.22+up,.25] as J}}return{sh,e,h}};
  const phone=col>=WALK+2,alt=col%2;
  return{walk,up,lean,L:leg(1,A),R:leg(-1,B),la:arm(1,walk?-sw:.06+.05*alt),ra:arm(-1,walk?sw:-.04,phone?1:0),phone,nod:phone?.045+.012*alt:walk?.012:.012*alt};
}
function figure(g:C2,L:Look,view:number,col:number,tan:number){
  const a=view*Math.PI/4,c=Math.cos(a),s=Math.sin(a),p=pose(col),up=p.up;
  const at=(j:J):P=>[j[0]*c+j[2]*s,j[1]-(-j[0]*s+j[2]*c)*tan],depth=(j:J)=>-j[0]*s+j[2]*c;
  const line=.013;g.lineJoin=g.lineCap='round';
  const ink=(col2:string,w=line)=>{g.strokeStyle=mixc(col2,INK,.72);g.lineWidth=w;g.stroke()};
  /** One tapered limb with a bend, drawn as a single shape so the joint stays smooth. */
  const limb=(A:P,B:P,C:P,ra:number,rb:number,rc:number,color:string,mark=true)=>{
    const n=(u:P,v:P):P=>{const d=Math.hypot(v[0]-u[0],v[1]-u[1])||1;return[-(v[1]-u[1])/d,(v[0]-u[0])/d]},n1=n(A,B),n2=n(B,C),nm:P=[(n1[0]+n2[0])/2,(n1[1]+n2[1])/2];
    g.beginPath();g.moveTo(A[0]+n1[0]*ra,A[1]+n1[1]*ra);g.quadraticCurveTo(B[0]+nm[0]*rb*1.15,B[1]+nm[1]*rb*1.15,C[0]+n2[0]*rc,C[1]+n2[1]*rc);g.lineTo(C[0]-n2[0]*rc,C[1]-n2[1]*rc);g.quadraticCurveTo(B[0]-nm[0]*rb*1.15,B[1]-nm[1]*rb*1.15,A[0]-n1[0]*ra,A[1]-n1[1]*ra);{const d=Math.hypot(A[0]-B[0],A[1]-B[1])||1,X=(A[0]-B[0])/d*ra*1.15,Y=(A[1]-B[1])/d*ra*1.15;g.bezierCurveTo(A[0]-n1[0]*ra+X,A[1]-n1[1]*ra+Y,A[0]+n1[0]*ra+X,A[1]+n1[1]*ra+Y,A[0]+n1[0]*ra,A[1]+n1[1]*ra)}g.closePath();g.fillStyle=color;g.fill();if(mark)ink(color)};
  const legs=[p.L,p.R].sort((u,v)=>depth(u.a)-depth(v.a)),near=legs[1];
  for(const q of legs){
    const back=q!==near,col2=back?dark(L.bare?SKIN:L.legs,L.bare?.16:.3):L.bare?SKIN:L.legs,k=L.loose?1.22:1,A=at(q.a),T=at(q.t),heel:P=[A[0]-(T[0]-A[0])*.32,A[1]-.035];
    g.beginPath();g.moveTo(heel[0]-.005,heel[1]+.055);g.quadraticCurveTo(A[0],A[1]+.05,T[0],T[1]+.028);g.quadraticCurveTo(T[0]+(T[0]-A[0])*.22+.012*Math.sign(T[0]-A[0]||1),T[1]-.012,T[0]-.012,T[1]-.03);g.lineTo(heel[0],heel[1]-.018);g.closePath();
    if(Math.abs(T[0]-A[0])<.07){g.beginPath();g.ellipse((A[0]+T[0])/2,(A[1]+T[1])/2-.01,.05,Math.max(.055,Math.abs(A[1]-T[1])*.62),0,0,7)}
    g.fillStyle=back?dark(L.shoe,.25):L.shoe;g.fill();ink(L.shoe);
    if(L.bare){limb(at(q.h),at(q.k),A,.075,.05,.033,col2);const m:P=[A[0]+(at(q.k)[0]-A[0])*.45,A[1]+(at(q.k)[1]-A[1])*.45];limb(m,[(m[0]+A[0])/2,(m[1]+A[1])/2],A,.043,.04,.036,back?dark(L.sock!,.2):L.sock!)}
    else limb(at(q.h),at(q.k),[A[0],A[1]+.01],.088*k,.066*k,.05*k,col2);
  }
  // clothes: rings of an oval body, joined into one outline
  const half=(hx:number,hz:number)=>Math.hypot(hx*c,hz*s),ring=(y:number,hx:number,hz:number,f=0)=>{const m=at([0,y+up,f+p.lean*(y-.8)*1.6]);return{x:m[0],y:m[1],w:half(hx,hz)}};
  const drape=p.walk?(near.a[2])*.12:0;
  const cloth=(rows:{x:number;y:number;w:number}[],color:string,round=.02)=>{const n=rows.length-1;g.beginPath();g.moveTo(rows[0].x-rows[0].w,rows[0].y);for(let i=1;i<=n;i++){const q=rows[i],o=rows[i-1];g.quadraticCurveTo(o.x-o.w-(q.w-o.w)*.2,(o.y+q.y)/2+.01,q.x-q.w,q.y)}
    g.quadraticCurveTo(rows[n].x,rows[n].y-round*2,rows[n].x+rows[n].w,rows[n].y);for(let i=n-1;i>=0;i--){const q=rows[i],o=rows[i+1];g.quadraticCurveTo(q.x+q.w-(q.w-o.w)*.2,(o.y+q.y)/2+.01,q.x+q.w,q.y)}g.quadraticCurveTo(rows[0].x,rows[0].y+.035,rows[0].x-rows[0].w,rows[0].y);g.closePath();g.fillStyle=color;g.fill();ink(color)};
  const armAt=(q:{sh:J;e:J;h:J},back:boolean)=>{const color=back?dark(L.sleeve??L.top,.26):L.sleeve??L.top,H=at(q.h);g.beginPath();g.ellipse(H[0],H[1]-.02,.032,.042,0,0,7);g.fillStyle=back?SKIN2:SKIN;g.fill();ink(SKIN);limb(at(q.sh),at(q.e),H,.062,.055*(L.loose?1.2:1),.042,color)};
  const arms=[{q:p.la,side:1},{q:p.ra,side:-1}].sort((u,v)=>depth(u.q.sh)-depth(v.q.sh));
  const box=(m:P,w:number,h:number,color:string,r=.02)=>{g.beginPath();g.roundRect(m[0]-w/2,m[1]-h/2,w,h,r);g.fillStyle=color;g.fill();ink(color)};
  const pack=()=>{const m=at([0,1.17+up,-.2+p.lean]),w=half(.15,.085)*2;box(m,w,.4,L.bagc!,.05);g.strokeStyle=dark(L.bagc!,.4);g.lineWidth=.014;g.beginPath();g.moveTo(m[0]-w*.36,m[1]-.06);g.lineTo(m[0]+w*.36,m[1]-.06);g.stroke();box([m[0],m[1]+.11],w*.34,.05,light(L.bagc!),.015)};
  const hand=(q:J)=>{const H=at(q);if(L.bag==='case')box([H[0],H[1]-.19],Math.max(.09,Math.abs(s)*.4+.05),.25,L.bagc!,.02)};
  const tote=(side:number)=>{const m=at([side*.27,.9+up,-.02]);g.strokeStyle=dark(L.bagc!,.25);g.lineWidth=.02;g.beginPath();const q=at([side*.17,1.42+up,0]);g.moveTo(m[0]-.05,m[1]+.12);g.lineTo(q[0],q[1]);g.lineTo(m[0]+.05,m[1]+.12);g.stroke();box(m,Math.max(.12,Math.abs(s)*.3+.06),.3,L.bagc!,.025)};
  const far=arms[0],close=arms[1];
  if(L.bag==='pack'&&c>.2)pack();
  const held=p.phone?p.la:p.ra,hs=p.phone?1:-1;if(L.bag==='case'&&far.side===hs)hand(held.h);if(L.bag==='tote'&&far.side===1&&Math.abs(s)>.2)tote(1);
  if(Math.abs(s)>.2||!(p.phone&&c>0))armAt(far.q,Math.abs(s)>.2);
  if(L.bare){cloth([ring(.93,.13,.1),ring(.75,.19,.16,drape*.5),ring(.5,.245,.215,drape)],L.legs,.012);g.strokeStyle=dark(L.legs,.35);g.lineWidth=.011;for(const u of [-.5,0,.5]){const m=ring(.52,.245,.2,drape),o=ring(.86,.15,.12);g.beginPath();g.moveTo(o.x+o.w*u,o.y);g.lineTo(m.x+m.w*u*1.1,m.y);g.stroke()}}
  const w=L.wide,rows=[ring(1.475,.07,.065),ring(1.432,w*.7,.1),ring(1.385,w*.95,.115),ring(1.3,w,.135),ring(1.05,w*.84,.115),ring(.9,w*.9,.13)];rows.push(ring(L.hem,L.flare,L.flare*.82,drape*(L.hem<.6?1:.3)));cloth(rows,L.top,L.hem<.6?.02:.012);
  // folds, opening, belt: a few marks, the way a small background figure is drawn
  const mid=(y:number,u:number,f:number)=>{const m=at([u,y+up,f+p.lean*(y-.8)*1.6]);return m};
  if(c>.2){ // front
    if(L.under){const w1=L.open?.055:.045;g.beginPath();const t=mid(1.46,0,.1),l=mid(L.open?L.hem+.03:1.2,0,.13);g.moveTo(t[0]-w1,t[1]);g.lineTo(t[0]+w1,t[1]);g.lineTo(l[0]+(L.open?w1*.8:.004),l[1]);g.lineTo(l[0]-(L.open?w1*.8:.004),l[1]);g.closePath();g.fillStyle=L.under;g.fill();if(L.tie){const q=mid(1.22,0,.13);g.strokeStyle=L.tie;g.lineWidth=.024;g.beginPath();g.moveTo(t[0],t[1]-.02);g.lineTo(q[0],q[1]);g.stroke()}}
    if(!L.open){const u=mid(1.18,0,.13),v=mid(L.hem+.02,0,.15);g.strokeStyle=dark(L.top,.5);g.lineWidth=.011;g.beginPath();g.moveTo(u[0],u[1]);g.lineTo(v[0],v[1]);g.stroke()}
  }else if(c<-.2&&L.hem<.6){const u=mid(.86,0,-.13),v=mid(L.hem,0,-.2);g.strokeStyle=dark(L.top,.5);g.lineWidth=.012;g.beginPath();g.moveTo(u[0],u[1]);g.lineTo(v[0]+.01,v[1]);g.stroke()}
  if(L.belt){const m=ring(1.02,w*.87,.12);g.strokeStyle=dark(L.top,.45);g.lineWidth=.036;g.beginPath();g.moveTo(m.x-m.w,m.y);g.quadraticCurveTo(m.x,m.y-.03,m.x+m.w,m.y);g.stroke()}
  g.strokeStyle=dark(L.top,.3);g.lineWidth=.012;{const m=ring(1.0,w*.8,.11),n=ring(1.12,w*.8,.12);g.beginPath();g.moveTo(m.x+m.w*.75,m.y);g.quadraticCurveTo(m.x+m.w*.2,m.y+.02,n.x+n.w*.1,n.y);g.stroke()}
  if(L.bag==='cross'){const u=mid(1.42,-.12,c>0?.1:-.1),v=mid(.92,.2,c>0?.08:-.08);g.strokeStyle=L.bagc!;g.lineWidth=.024;g.beginPath();g.moveTo(u[0],u[1]);g.lineTo(v[0],v[1]);g.stroke();box([v[0],v[1]-.04],half(.11,.07)*2,.16,L.bagc!,.025)}
  if(L.bag==='pack'){if(c<=.2)pack();else{g.strokeStyle=dark(L.bagc!,.2);g.lineWidth=.03;for(const u of [-.11,.11]){const m=mid(1.42,u,.09),n=mid(1.12,u*1.15,.12);g.beginPath();g.moveTo(m[0],m[1]);g.lineTo(n[0],n[1]);g.stroke()}}}
  // head
  const N=at([0,1.49+up,p.lean+.01]),H=at([0,1.625+up,p.lean+.035+p.nod]),hx=.098,hy=.122,face=c>-.2;
  if(L.style==='long'&&c>0){g.beginPath();g.ellipse(H[0]-s*.03,H[1]-.07,.125,.2,0,0,7);g.fillStyle=dark(L.hair,.25);g.fill()}
  g.beginPath();g.moveTo(N[0]-.042,N[1]+.05);g.lineTo(N[0]+.042,N[1]+.05);g.lineTo(N[0]+.05,N[1]-.03);g.lineTo(N[0]-.05,N[1]-.03);g.fillStyle=SKIN2;g.fill();
  if(L.style==='hood'&&c>-.4){const m=at([0,1.47+up,-.07]);g.beginPath();g.ellipse(m[0],m[1]+.01,.115,.06,0,0,7);g.fillStyle=dark(L.top,.24);g.fill();ink(L.top)}
  if(face){g.beginPath();g.ellipse(H[0]+s*.012,H[1],hx*(1-.08*s),hy,0,0,7);g.fillStyle=SKIN;g.fill();ink(SKIN2);
    g.fillStyle='#2a2233';for(const u of [-.042,.042]){const X=u*c+.088*s;if(-u*s+.09*c<.02&&view!==2)continue;if(view===2&&u<0)continue;g.beginPath();g.ellipse(H[0]+X*(view===2?.8:1),H[1]-.018,.0095,.016,0,0,7);g.fill()}}
  g.fillStyle=L.hair;g.beginPath(); // hair as one mass
  const X=H[0],Y=H[1],R=.122;
  if(c<-.2){g.ellipse(X-s*-.012,Y+.012,R*.96,.138,0,0,7)}
  else if(view===2){g.moveTo(X+.105,Y+.035);g.quadraticCurveTo(X+.12,Y+.15,X-.01,Y+.152);g.quadraticCurveTo(X-.145,Y+.14,X-.132,Y-.01);g.quadraticCurveTo(X-.125,Y-.09,X-.06,Y-.1);g.quadraticCurveTo(X-.03,Y-.04,X-.012,Y+.02);g.quadraticCurveTo(X+.04,Y+.06,X+.105,Y+.035)}
  else{const o=s*.05;g.moveTo(X-R,Y-.03);g.quadraticCurveTo(X-R*1.08,Y+.15,X-o*.4,Y+.153);g.quadraticCurveTo(X+R*1.08,Y+.15,X+R*(1-s*.12),Y-.03+s*.05);g.quadraticCurveTo(X+R*.82,Y+.04,X+.052+o,Y+.052);g.lineTo(X+.02+o,Y+.026);g.lineTo(X-.012+o,Y+.056);g.lineTo(X-.05+o*.6,Y+.028);g.quadraticCurveTo(X-R*.8+o*.4,Y+.03,X-R*.78-s*-.02,Y-.055)}
  g.closePath();g.fill();ink(L.hair);
  if(L.style==='bob'||L.style==='long'){const l=L.style==='long'?.27:.13;g.fillStyle=L.hair;g.beginPath();if(c<-.2){g.moveTo(X-R*.96,Y+.02);g.quadraticCurveTo(X-R*1.12,Y-l*.7,X-R*.8,Y-l);g.quadraticCurveTo(X,Y-l-.03,X+R*.8,Y-l);g.quadraticCurveTo(X+R*1.12,Y-l*.7,X+R*.96,Y+.02)}
    else if(view===2){g.moveTo(X-.02,Y+.05);g.quadraticCurveTo(X-.0,Y-l*.6,X-.04,Y-l);g.lineTo(X-.13,Y-l);g.quadraticCurveTo(X-.16,Y-.02,X-.12,Y+.05)}
    else{for(const q of [-1,1]){g.moveTo(X+q*R*.98,Y+.05);g.quadraticCurveTo(X+q*R*1.12,Y-l*.6,X+q*R*.86,Y-l);g.lineTo(X+q*R*.6,Y-l+.02);g.quadraticCurveTo(X+q*R*.78,Y-.03,X+q*R*.74,Y+.05)}}g.fill();ink(L.hair,line*.8)}
  if(L.style==='tail'){const m=at([0,1.6+up,-.13]);g.beginPath();g.ellipse(m[0]-s*.02,m[1]-.07,.036,.115,s*-.25,0,7);if(c<.4){g.fillStyle=L.hair;g.fill();ink(L.hair)}}
  if(L.style==='cap'){const m=light('#39415a',.05);g.beginPath();g.ellipse(X,Y+.055,R*1.03,.1,0,0,Math.PI);g.closePath();g.fillStyle=m;g.fill();ink(m);if(c>-.2){const b=at([0,1.655+up,.19]);g.beginPath();g.ellipse((b[0]+X)/2+s*.05,Y+.045-c*.02,half(.085,.1),.026,0,0,7);g.fillStyle=dark(m,.3);g.fill()}}
  else{g.strokeStyle=light(L.hair,.3);g.lineWidth=.018;g.globalAlpha=.75;g.beginPath();g.ellipse(X-.01,Y+.035,.075,.082,0,Math.PI*.62,Math.PI*.28,true);g.stroke();g.globalAlpha=1}   // the band of shine every drawn head has
  if(L.bag==='tote'&&close.side===1||L.bag==='tote'&&Math.abs(s)<=.2)tote(1);
  if(L.bag==='case'&&close.side===hs)hand(held.h);
  armAt(close.q,false);if(p.phone&&c>.1){if(Math.abs(s)<=.2&&far.side===-1)armAt(far.q,false);const m=at(p.ra.h);box([m[0],m[1]+.045],.05,.09,'#20263a',.01)}
}
/** The whole sheet. px is drawing pixels for one metre; tan is the slope of the camera's look down at the crowd. */
export function crowdSheet(px:number,tan:number){
  const n=LOOKS*VIEWS*COLS,cw=Math.round(CELL.w*px),ch=Math.round(CELL.h*px),across=Math.floor(4096/cw/COLS)*COLS||COLS,down=Math.ceil(n/across),c=mk(across*cw,down*ch),g=c.getContext('2d')!;
  for(let i=0;i<n;i++){const col=i%COLS,view=((i/COLS)|0)%VIEWS,look=(i/COLS/VIEWS)|0,x=(i%across)*cw,y=((i/across)|0)*ch;
    g.save();g.beginPath();g.rect(x+1,y+1,cw-2,ch-2);g.clip();g.translate(x+cw/2,y+ch-CELL.foot*px);g.scale(px,-px);figure(g,WARDROBE[look],view,col,tan);g.restore()}
  return{canvas:c,across,down};
}
