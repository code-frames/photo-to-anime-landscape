// Wall painters. Each one works in metres, so a floor is a floor on every building.
import {C2,mk,mixc,rng,shadeOf,dirt} from './util';
import {MATERIAL} from './profiles';
import {Box,weather} from './weather';
/** Set once for each scene from its profile. */
export const TOWN={age:.4,lit:0,rooms:0};
let panes:Box[]=[],rooms:Box[]=[];
export type Wall={type:string;color?:string;glass?:string;accent?:string;floor?:number;bay?:number;lit?:number;colors?:string[];material?:string;age?:number};
const JP=['本日開店','薬','珈琲','カラオケ','居酒屋','書店','ラーメン','占い','眼鏡','靴','寿司','電気','酒','質','喫茶','英会話','焼肉','美容','歯科','旅行','時計','花'];
export const FONT='"Yu Gothic","Hiragino Kaku Gothic ProN","Noto Sans JP",Meiryo,sans-serif';
function glassPane(g:C2,x:number,y:number,w:number,h:number,base:string,r:()=>number,lit:number){
  const warm=r()<lit;panes.push([x,y,w,h]);if(warm)rooms.push([x,y,w,h]);
  const k=g.createLinearGradient(x,y,x,y+h);
  k.addColorStop(0,warm?'#ffe3a0':mixc(base,'#d8f0ff',.25+.3*r()));k.addColorStop(1,warm?'#d98f45':mixc(base,'#0f2038',.1+.35*r()));
  g.fillStyle=k;g.fillRect(x,y,w,h);
  if(!warm&&r()<.32){g.globalAlpha=.34;g.fillStyle='#e8f7ff';g.beginPath();g.moveTo(x+w*.1,y+h);g.lineTo(x+w*.5,y);g.lineTo(x+w*.78,y);g.lineTo(x+w*.38,y+h);g.fill();g.globalAlpha=1}
  if(r()<.25){g.globalAlpha=.55;g.fillStyle='#f3efe2';g.fillRect(x,y,w,h*(.2+.5*r()));g.globalAlpha=1}
  // the pane sits back in the wall: shade from the lintel and the left jamb, a lit sill, a dark room behind
  if(!warm&&r()<.4){g.globalAlpha=.42;g.fillStyle='#131d33';g.fillRect(x+w*(.1+.3*r()),y+h*.45,w*(.25+.3*r()),h*.55);g.globalAlpha=1}
  g.fillStyle='#0a1228';g.globalAlpha=.62;g.fillRect(x,y,w,h*.13);g.fillRect(x,y,Math.min(w*.09,.16),h);g.globalAlpha=.5;g.fillStyle='#f4f7f6';g.fillRect(x,y+h-.05,w,.05);g.globalAlpha=1;
}
export function facade(wall:Wall,W:number,H:number,seed:number,quality=26){
  const s=Math.min(quality,4096/W,4096/H),c=mk(W*s,H*s),g=c.getContext('2d')!,r=rng(seed+11);
  g.scale(s,s);panes=[];rooms=[];
  const color=wall.color??'#d9d8d2',glass=wall.glass??'#5d86a3',lit=Math.max(wall.lit??.06,TOWN.lit*(wall.lit===0?.7:1)),F=wall.floor??3.6,B=wall.bay??2.4;
  const wash=g.createLinearGradient(0,0,0,H);wash.addColorStop(0,shadeOf(color,1.12));wash.addColorStop(1,shadeOf(color,.86));
  g.fillStyle=wash;g.fillRect(0,0,W,H);
  const floors=Math.max(1,Math.round(H/F)),f=H/floors,bays=Math.max(1,Math.round(W/B)),b=W/bays;
  const line=(x:number,y:number,w:number,h:number,col:string,a=1)=>{g.globalAlpha=a;g.fillStyle=col;g.fillRect(x,y,w,h);g.globalAlpha=1};
  if(wall.type==='windows'){
    for(let i=0;i<floors;i++)for(let j=0;j<bays;j++){
      const x=j*b+b*.17,y=i*f+f*.24,w=b*.66,h=f*.5;
      line(x-.08,y-.08,w+.16,h+.2,shadeOf(color,.72));glassPane(g,x,y,w,h,glass,r,lit);line(x+w/2-.03,y,.06,h,shadeOf(color,.8));
      if(r()<.18){line(x+w*.1,y+h+.12,.75,.5,'#cfd4d4');line(x+w*.1,y+h+.5,.75,.12,'#74808c')}
    }
    for(let i=1;i<floors;i++)line(0,i*f-.05,W,.09,shadeOf(color,.8),.6);
  }else if(wall.type==='bands'){
    for(let i=0;i<floors;i++){
      line(0,i*f+f*.1,W,f*.52,'#1f2c42');
      for(let j=0;j<bays;j++)glassPane(g,j*b+.12,i*f+f*.16,b-.24,f*.46,glass,r,lit);
      line(0,i*f+f*.62,W,f*.48,shadeOf(color,1.05));line(0,i*f+f*.62,W,.1,shadeOf(color,1.4));if(wall.accent)line(0,i*f+f*.66,W,f*.24,wall.accent);line(0,i*f+f*1.06,W,.12,shadeOf(color,.55));
      for(let j=0;j<bays*2;j++)line(j*b/2,i*f+f*.66,.05,f*.4,shadeOf(color,.8),.6);
      if(r()<.6){const x=r()*(W-2);line(x,i*f+f*.36,1,.7,'#d8dcd8');line(x+.15,i*f+f*.46,.5,.5,'#566070')}
    }
  }else if(wall.type==='curtain'){
    // Tall glass skin: reflected sky, thin mullions, warm floors near the street.
    for(let i=0;i<floors;i++)for(let j=0;j<bays;j++){
      const low=(i/floors),warm=low>.72;
      glassPane(g,j*b,i*f,b,f,mixc(glass,'#cfe6f2',.18*Math.sin(j*.7+i*.21)+.15),r,warm?.62:lit);
      if(warm){line(j*b,i*f+f*.8,b,f*.2,'#33425c',.75);line(j*b,i*f+f*.16,b,.12,'#fffbe8',.9);if(r()<.55)line(j*b+b*(.1+.4*r()),i*f+f*.56,b*.45,f*.24,r()<.5?'#5a3b34':'#27304a',.75);if(r()<.4)line(j*b+b*(.2+.5*r()),i*f+f*.42,.32,f*.38,'#1d2338',.85)}
      else if(r()<.4)line(j*b,i*f,b,f*(.15+.5*r()),'#eef4f2',.28);
    }
    for(let i=0;i<=floors;i++)line(0,i*f-.12,W,.26,shadeOf(color,.82));
    for(let j=0;j<=bays;j++){line(j*b-.1,0,.22,H,shadeOf(color,1.2));line(j*b+.12,0,.08,H,'#1c2a42',.6)}
  }else if(wall.type==='glass'){
    for(let i=0;i<floors;i++)for(let j=0;j<bays;j++)glassPane(g,j*b+.05,i*f+.05,b-.1,f-.1,mixc(glass,'#bfe0ef',.2+.18*Math.sin(j*.5-i*.34)),r,lit);
    for(let i=0;i<=floors;i++)line(0,i*f-.1,W,.2,shadeOf(color,.7),.8);
    const k=g.createLinearGradient(0,0,W,H*.7);k.addColorStop(.2,'rgba(255,255,255,0)');k.addColorStop(.42,'rgba(230,247,255,.34)');k.addColorStop(.6,'rgba(255,255,255,0)');g.fillStyle=k;g.fillRect(0,0,W,H);
  }else if(wall.type==='tiles'){
    const t=1.15;for(let y=0;y<H;y+=t)for(let x=0;x<W;x+=t*1.6){line(x,y,t*1.6-.05,t-.05,shadeOf(color,.96+.12*r()),.8)}
    for(let y=0;y<H;y+=t)line(0,y-.03,W,.05,shadeOf(color,.72),.55);
    for(let x=0;x<W;x+=t*1.6)line(x-.03,0,.05,H,shadeOf(color,.78),.4);
  }else if(wall.type==='shops'){
    const cols=wall.colors??['#c8242c','#f2c012','#1d6fb8','#e9e6dc','#1a1c24','#e0672a'];
    for(let i=0;i<floors;i++){
      line(0,i*f,W,f,'#222b3e');
      for(let j=0;j<bays;j++)glassPane(g,j*b+.08,i*f+f*.36,b-.16,f*.6,glass,r,Math.max(lit,.45));
      let x=0;while(x<W-.3){
        const w=Math.min(W-x,2.4+r()*4.2),col=cols[(r()*cols.length)|0];
        line(x+.05,i*f+.06,w-.1,f*.34,col);line(x+.05,i*f+.06,w-.1,.08,shadeOf(col,1.4));
        const light=['#e9e6dc','#f2c012'].includes(col);
        g.fillStyle=light?(r()<.5?'#b3202a':'#20283c'):'#fffaf0';g.font=`900 ${f*.25}px ${FONT}`;g.textAlign='center';g.textBaseline='middle';
        g.fillText(JP[(r()*JP.length)|0],x+w/2,i*f+f*.235,w*.86);x+=w;
      }
    }
  }else if(wall.type==='house'){
    for(let y=0;y<H;y+=.35)line(0,y,W,.04,shadeOf(color,.8),.5);
    for(let i=0;i<floors;i++)for(let j=0;j<bays;j++)if(r()<.75){
      const x=j*b+b*.22,y=i*f+f*.28,w=b*.56,h=f*.44;line(x-.12,y-.12,w+.24,h+.24,wall.accent??'#6b4a35');glassPane(g,x,y,w,h,glass,r,lit);line(x+w/2-.04,y,.08,h,wall.accent??'#6b4a35');
    }
  }
  weather(wall.material??MATERIAL[wall.type],{g,W,H,f,color,r:rng(seed+401),age:wall.age??TOWN.age,panes});
  if(['curtain','glass'].includes(wall.type)){ // the whole skin mirrors one sky: blue wash, two cloud banks, long slanted glare
    const q=g.createLinearGradient(0,0,0,H);q.addColorStop(0,'rgba(140,205,240,.42)');q.addColorStop(.5,'rgba(200,232,246,.2)');q.addColorStop(.8,'rgba(30,50,90,.1)');q.addColorStop(1,'rgba(20,30,66,.28)');g.fillStyle=q;g.fillRect(0,0,W,H);
    for(let i=0;i<2;i++){const cy=H*(.16+.34*i+.1*r()),cx=W*(.2+.6*r());for(let j=0;j<46;j++){g.globalAlpha=.055;g.fillStyle='#ffffff';g.beginPath();g.ellipse(cx+(r()+r()-1)*W*.6,cy+(r()-.5)*H*.1,W*(.06+.12*r()),H*(.01+.022*r()),0,0,7);g.fill()}}
    for(const [u,w,a] of [[.08,.13,.24],[.27,.035,.3],[.62,.2,.17],[.88,.04,.26]]){g.globalAlpha=a;g.fillStyle='#f2fbff';g.beginPath();g.moveTo(W*u,H);g.lineTo(W*u+H*.32,0);g.lineTo(W*(u+w)+H*.32,0);g.lineTo(W*(u+w),H);g.fill()}g.globalAlpha=1;
    for(let j=0;j<=bays;j++)line(j*b-.07,0,.14,H,shadeOf(color,.78),.8);
  }
  // wall meets pavement: a soft gradient plus a hard dark line
  const foot=g.createLinearGradient(0,H-4.5,0,H);foot.addColorStop(0,'rgba(22,30,72,0)');foot.addColorStop(.6,'rgba(20,28,68,.26)');foot.addColorStop(1,'rgba(14,20,54,.72)');g.fillStyle=foot;g.fillRect(0,H-4.5,W,4.5);line(0,H-.22,W,.22,'#0d1430',.7);
  line(0,0,W,.5,shadeOf(color,1.3),.7);line(0,.5,W,.35,'#141d3c',.45);   // coping and the shade under it
  g.globalAlpha=1;g.setTransform(1,0,0,1,0,0);dirt(g,c.width,c.height,r,.7);
  if(TOWN.rooms>0&&rooms.length){ // lamps left on: a second picture that shines by itself
    const e=mk(c.width,c.height),q=e.getContext('2d')!;q.fillStyle='#000';q.fillRect(0,0,e.width,e.height);q.beginPath();for(const [x,y,w,h] of rooms)q.rect(x*s,y*s,w*s,h*s);q.clip();q.drawImage(c,0,0);(c as any).lamps=e}
  return c;
}

export type Sign={text?:string;sub?:string;bg?:string;bg2?:string;ink?:string;ink2?:string;style?:string;font?:string;clear?:boolean};
/** Sign art is always lettered here. Brand names in a photo become invented ones. */
export function signArt(s:Sign,W:number,H:number,t=0){
  const k=Math.min(60,2048/W,2048/H),c=mk(W*k,H*k);drawSign(c,s,t);return c;
}
export function drawSign(c:HTMLCanvasElement,s:Sign,t:number){
  const g=c.getContext('2d')!,w=c.width,h=c.height,bg=s.bg??'#fff',ink=s.ink??'#c01f2b';
  g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;
  const wash=g.createLinearGradient(0,0,w*.3,h);wash.addColorStop(0,shadeOf(bg,1.08));wash.addColorStop(1,shadeOf(bg,.92));if(s.clear)g.clearRect(0,0,w,h);else{g.fillStyle=wash;g.fillRect(0,0,w,h)}
  g.textAlign='center';g.textBaseline='middle';
  const fit=(txt:string,x:number,y:number,mw:number,mh:number,col:string,font=s.font??'900',fam=FONT)=>{
    let z=mh;g.font=`${font} ${z}px ${fam}`;const m=g.measureText(txt).width;if(m>mw)z*=mw/m;g.font=`${font} ${z}px ${fam}`;g.fillStyle=col;g.fillText(txt,x,y+z*.04)};
  const T=s.text??'',st=s.style??'plain';
  if(st==='plain')fit(T,w/2,s.sub?h*.42:h/2,w*.86,h*(s.sub?.5:.66),ink);
  else if(st==='vertical'){const n=[...T].length,z=Math.min(w*.74,h/n*.92);[...T].forEach((ch,i)=>{g.font=`900 ${z}px ${FONT}`;g.fillStyle=ink;g.fillText(ch,w/2,h*(i+.5)/n)})}
  else if(st==='split'){g.fillStyle=s.bg2!;g.fillRect(w/2,0,w/2,h);const [a,b]=T.split('|');a.split('/').forEach((q,i)=>fit(q,w*.25,h*(.36+.28*i),w*.36,h*.24,'#fff'));b.split('/').forEach((q,i)=>fit(q,w*.75,h*(.36+.28*i),w*.36,h*.24,'#fff'))}
  else if(st==='stack'){g.fillStyle=s.bg2!;g.fillRect(0,h/2,w,h/2);fit(T,w/2,h*.25,w*.84,h*.24,ink);fit(s.sub!,w/2,h*.75,w*.84,h*.26,s.ink2??'#fff')}
  else if(st==='badge'){const R=Math.min(w*.4,h*.36);g.fillStyle='#fff';g.beginPath();g.arc(w/2,h*.42,R*1.08,0,7);g.fill();g.fillStyle=s.bg2??'#1c3f94';g.beginPath();g.arc(w/2,h*.42,R,0,7);g.fill();g.fillStyle='#c9252d';g.beginPath();g.arc(w/2+R*.55,h*.42-R*.32,R*.24,0,7);g.fill();fit(T,w/2,h*.43,R*1.35,R*1.05,'#fff');
    g.fillStyle='#e2453a';g.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,q=h*(i%2?.03:.066);g.lineTo(w*.4+q*Math.cos(a),h*.89+q*Math.sin(a))}g.fill();fit(s.sub??'',w*.73,h*.89,w*.26,h*.09,'#26324a')}
  else if(st==='script'){g.save();g.translate(w/2,h*.56);g.rotate(-.06);g.transform(1,0,-.18,1,0,0);let z=h*.42;g.font=`italic 700 ${z}px "Segoe Script","Brush Script MT",cursive`;const m=g.measureText(T).width;if(m>w*.84)z*=w*.84/m;g.font=`italic 700 ${z}px "Segoe Script","Brush Script MT",cursive`;g.fillStyle='#fff';g.fillText(T,0,0);g.strokeStyle='#fff';g.lineWidth=z*.09;g.beginPath();g.moveTo(-w*.36,z*.62);g.bezierCurveTo(-w*.1,z*.3,w*.1,z*.98,w*.38,z*.5);g.stroke();g.restore();if(s.sub){g.fillStyle=s.bg2??'#173a8c';g.fillRect(0,0,w,h*.2);fit(s.sub,w/2,h*.1,w*.5,h*.13,'#fff')}}
  else if(st==='poster'){ // a character print: two flat shapes and a rim of light
    g.fillStyle=ink;g.beginPath();g.ellipse(w*.52,h*1.02,w*.4,h*.42,0,0,7);g.fill();g.beginPath();g.ellipse(w*.46,h*.46,w*.19,h*.17,-.2,0,7);g.fill();
    g.fillStyle=s.ink2??'#fff';g.beginPath();g.ellipse(w*.5,h*.5,w*.11,h*.12,-.1,0,7);g.fill();g.beginPath();g.ellipse(w*.62,h*.92,w*.13,h*.2,.4,0,7);g.fill();
    g.fillStyle=ink;g.beginPath();g.moveTo(w*.3,h*.46);g.quadraticCurveTo(w*.46,h*.28,w*.66,h*.46);g.quadraticCurveTo(w*.5,h*.38,w*.4,h*.54);g.fill();fit(T,w/2,h*.12,w*.84,h*.16,ink)}
  else if(st==='screen'){ // a video wall. It plays: colour sweeps, three figures, a caption band
    const p=t*.12;const q=g.createLinearGradient(0,0,w,h);q.addColorStop(0,bg);q.addColorStop(.5+.3*Math.sin(p*3),s.bg2??'#8a1326');q.addColorStop(1,bg);g.fillStyle=q;g.fillRect(0,0,w,h);
    for(let i=0;i<14;i++){g.globalAlpha=.14;g.fillStyle='#ffd3a8';const x=((i*.137+p*.7)%1.2-.1)*w;g.beginPath();g.arc(x,h*(.15+.5*((i*.37)%1)),h*(.02+.05*((i*.61)%1)),0,7);g.fill()}g.globalAlpha=1;
    const n=3;for(let i=0;i<n;i++){const x=w*(.2+.3*i)+Math.sin(t*1.7+i*2)*w*.012,y=h*.78,z=h*.44;g.fillStyle=i===1?'#17141c':'#d02334';g.beginPath();g.moveTo(x-z*.2,y);g.quadraticCurveTo(x-z*.24,y-z*.5,x-z*.07,y-z*.56);g.lineTo(x+z*.07,y-z*.56);g.quadraticCurveTo(x+z*.24,y-z*.5,x+z*.2,y);g.fill();g.fillStyle='#f3c9ac';g.beginPath();g.ellipse(x,y-z*.7,z*.085,z*.11,0,0,7);g.fill();g.fillStyle='#1b1520';g.beginPath();g.ellipse(x,y-z*.77,z*.11,z*.1,0,Math.PI,0);g.fill();g.fillRect(x-z*.11,y-z*.78,z*.035,z*.22);g.fillRect(x+z*.075,y-z*.78,z*.035,z*.22)}
    fit(T,w*.6,h*.14,w*.74,h*.15,'#fff');g.fillStyle='#f6f3ee';g.fillRect(0,h*.76,w,h*.24);fit(s.sub??'',w*.42,h*.88,w*.74,h*.17,ink)}
  else if(st==='flow'){ const n=7;for(let i=0;i<n;i++){g.fillStyle=mixc(bg,s.bg2??'#59a7ff',.5+.5*Math.sin(i*1.3+t*.9));g.beginPath();const y=h*i/n;g.moveTo(0,y);g.bezierCurveTo(w*.3,y+h*.1*Math.sin(t*.8+i),w*.7,y-h*.1*Math.cos(t*.6+i),w,y);g.lineTo(w,h);g.lineTo(0,h);g.fill()}fit(T,w/2,h*.48,w*.8,h*.2,'#fff')}
  if(s.sub&&st==='plain')fit(s.sub,w/2,h*.79,w*.72,h*.16,s.ink2??ink);
  if(s.clear)return;
  const lit=['screen','flow'].includes(st),z=s.text?.length??0;
  if(lit){g.fillStyle='rgba(6,10,30,.2)';for(let y=0;y<h;y+=4)g.fillRect(0,y,w,1.4);g.fillStyle='rgba(6,10,30,.1)';for(let x=0;x<w;x+=4)g.fillRect(x,0,1.2,h)}   // lamp rows
  else{ // printed face: panel joints, rain marks, grime in the corners
    const n=Math.max(1,Math.round(w/h*2));g.fillStyle='rgba(20,28,60,.16)';for(let i=1;i<n;i++)g.fillRect(w*i/n,0,Math.max(1,h*.006),h);
    for(let i=0;i<26;i++){const u=((i*.618+z*.13)%1)*w;g.globalAlpha=.025+.035*((i*.37)%1);g.fillStyle='#1b2546';g.fillRect(u,0,w*.006+1,h*(.12+.5*((i*.71)%1)))}
    g.globalAlpha=1;const e=g.createLinearGradient(0,0,0,h);e.addColorStop(0,'rgba(16,22,56,.3)');e.addColorStop(.1,'rgba(16,22,56,0)');e.addColorStop(.88,'rgba(16,22,56,0)');e.addColorStop(1,'rgba(16,22,56,.26)');g.fillStyle=e;g.fillRect(0,0,w,h);
  }
  g.fillStyle='#f4fbff';for(const [u,k2,a] of [[.52,.16,.13],[.74,.04,.17]]){g.globalAlpha=a;g.beginPath();g.moveTo(w*u,h);g.lineTo(w*u+h*.55,0);g.lineTo(w*(u+k2)+h*.55,0);g.lineTo(w*(u+k2),h);g.fill()}g.globalAlpha=1;
  g.lineWidth=Math.max(2,h*.012);g.strokeStyle='rgba(20,30,60,.45)';g.strokeRect(0,0,w,h);
}
