// Age for walls. Each material gets old in its own way, and window panes always stay clean.
import {C2,mixc,shadeOf} from './util';
export type Box=[number,number,number,number];
type Draw={g:C2;W:number;H:number;f:number;color:string;r:()=>number;age:number;panes:Box[]};
const N=(v:number,max:number)=>Math.min(max,Math.max(1,Math.round(v)));
/** A run of water: strong where it starts, gone at the end. */
function run(d:Draw,x:number,y:number,w:number,l:number,col:string,a:number){const {g}=d,q=g.createLinearGradient(0,y,0,y+l);q.addColorStop(0,col);q.addColorStop(.25,col);q.addColorStop(1,col+'00');g.globalAlpha=a;g.fillStyle=q;g.beginPath();g.moveTo(x-w/2,y);g.lineTo(x+w/2,y);g.lineTo(x+w*.22,y+l);g.lineTo(x-w*.3,y+l);g.fill()}
function blot(d:Draw,x:number,y:number,s:number,flat:number,col:string,a:number){const {g,r}=d;for(let i=0;i<4;i++){const R=s*(.5+.8*r());g.save();g.translate(x+(r()-.5)*s*1.3,y+(r()-.5)*s*flat);g.rotate((r()-.5)*.5);g.scale(1,flat*(.6+.5*r()));const q=g.createRadialGradient(0,0,0,0,0,R);q.addColorStop(0,col);q.addColorStop(.45,col+'a0');q.addColorStop(1,col+'00');g.globalAlpha=a*.6;g.fillStyle=q;g.fillRect(-R,-R,2*R,2*R);g.restore()}}
/** Broad uneven washes. This is what stops a wall reading as one flat fill. */
function wash(d:Draw,cols:string[],k:number){const {W,H,r}=d;for(let i=0,n=N(W*H/26,420);i<n;i++)blot(d,r()*W,r()*H,1+r()*4.2,.5+.5*r(),cols[(r()*cols.length)|0],k*(.5+.7*r()))}
function rain(d:Draw,col:string,k:number,len=1){const {W,H,r}=d;for(let i=0,n=N(W*1.5,240);i<n;i++)run(d,r()*W,.5+r()*.2,.12+r()*r()*.9,Math.min(H*.7,(1.5+r()*r()*13)*len),col,k*(.35+.65*r()))}
function sills(d:Draw,col:string,k:number,share=.5){const {r}=d;for(const [x,y,w,h] of d.panes)if(r()<share){run(d,x+(r()<.5?.06:w-.06)+(r()-.5)*.1,y+h+.08,.1+.2*r(),.5+1.6*r(),col,k*(.5+.5*r()));if(r()<.35)run(d,x+r()*w,y+h+.08,.1+.4*r(),.3+.9*r(),col,k*.6)}}
function damp(d:Draw,col:string,k:number,high=1.8){const {W,H,r}=d;for(let i=0,n=N(W*1.4,220);i<n;i++)blot(d,r()*W,H-r()*r()*high,.4+r()*1.1,.6,col,k)}
function joints(d:Draw,sx:number,sy:number,w:number,col:string,a:number,shift=0){const {g,W,H}=d;g.globalAlpha=a;g.fillStyle=col;let i=0;for(let y=0;y<H;y+=sy,i++){g.fillRect(0,y,W,w);if(sx)for(let x=(i%2)*shift*sx;x<W;x+=sx)g.fillRect(x,y,w,sy)}}
const RECIPES:Record<string,(d:Draw)=>void>={
  // poured concrete: cloudy grey patches, pour lines, long rain runs under every ledge, a little rust
  concrete(d){const {W,H,f,r,age}=d;wash(d,['#42506f','#8a7a5c','#fff4dc','#55627c'],.17*age);joints(d,0,f,.06,'#25304c',.3*age);rain(d,'#2c3853',.4*age);sills(d,'#2c3853',.46*age);damp(d,'#2b3654',.2*age);
    for(let i=0,n=N(W*H/260,14)*age;i<n;i++)run(d,r()*W,H*r()*.8,.08+.16*r(),.6+1.8*r(),'#86482c',.42)},
  // big blank panels: the joints carry the dirt, each panel dried to its own tone
  panel(d){const {g,W,H,r,age}=d,sx=3.2,sy=2.4;for(let y=0;y<H;y+=sy)for(let x=0;x<W;x+=sx){g.globalAlpha=.16*age*r();g.fillStyle=r()<.55?'#3b4968':'#fff3dc';g.fillRect(x,y,sx,sy)}
    wash(d,['#42506f','#8a7a5c','#fff4dc'],.13*age);joints(d,sx,sy,.07,'#25304c',.42*age);for(let y=0;y<H;y+=sy)for(let x=0;x<W;x+=sx)if(r()<.4)run(d,x+.04,y,.12+.25*r(),.8+2.6*r(),'#2c3853',.34*age);rain(d,'#2c3853',.42*age,1.3);damp(d,'#2b3654',.2*age)},
  // wall tiles: grout, a few replaced tiles, faint runs
  tile(d){const {g,W,H,r,age}=d;joints(d,.6,.3,.03,'#4a5670',.26);for(let i=0,n=N(W*H/5,500);i<n;i++){g.globalAlpha=.1+.14*r();g.fillStyle=r()<.5?'#fff6e4':'#4d5a78';g.fillRect(((r()*W/.6)|0)*.6,((r()*H/.3)|0)*.3,.57,.27)}rain(d,'#33405c',.22*age);sills(d,'#33405c',.26*age,.35)},
  // plaster: warm fading, hairline cracks, damp climbing from the ground
  plaster(d){const {g,W,H,r,age}=d;wash(d,['#a88b62','#fff6e2','#6c6f86'],.12*age);rain(d,'#5e5a6a',.2*age,.6);sills(d,'#5a5668',.36*age,.6);damp(d,'#6d6656',.24*age,1.3);g.strokeStyle='#4b465a';g.lineWidth=.025;for(let i=0,n=N(W*H/40,9)*age;i<n;i++){g.globalAlpha=.5;g.beginPath();let x=r()*W,y=r()*H;g.moveTo(x,y);for(let j=0;j<6;j++){x+=(r()-.5)*.5;y+=.12+.3*r();g.lineTo(x,y)}g.stroke()}},
  // brick: every brick its own tone, soot under sills, pale salt near the ground
  brick(d){const {g,W,H,r,age,color}=d,w=.44,h=.15,step=W*H>900?2:1;let i=0;for(let y=0;y<H;y+=h*step,i++)for(let x=-(i%2)*w/2*step;x<W;x+=w*step){g.globalAlpha=.5;g.fillStyle=mixc(shadeOf(color,.72+.5*r()),r()<.2?'#5b3140':color,.3);g.fillRect(x+.012,y+.012,w*step-.024,h*step-.024)}
    joints(d,w*step,h*step,.022,'#d9cbb8',.34,.5);wash(d,['#2c2a3e','#ffdcb8'],.1*age);sills(d,'#1f2136',.44*age,.7);rain(d,'#23243a',.26*age,.7);damp(d,'#efe4d2',.13*age,1.6)},
  // wood: boards, grain, silvered top and dark wet foot
  wood(d){const {g,W,H,r,age,color}=d;for(let x=0;x<W;x+=.2){g.globalAlpha=.38;g.fillStyle=shadeOf(color,.7+.55*r());g.fillRect(x,0,.19,H);g.globalAlpha=.5;g.fillStyle='#1f1a28';g.fillRect(x+.185,0,.018,H)}for(let i=0,n=N(W*H*1.2,1500);i<n;i++){g.globalAlpha=.12+.14*r();g.fillStyle=r()<.6?'#241c26':'#e8d6bc';g.fillRect(r()*W,r()*H,.018,.3+1.3*r())}wash(d,['#9aa0ac','#2c2430'],.09*age);damp(d,'#1d1a2a',.26*age,1.2)},
  // cut stone: blocks, moss in the joints, soft dark crust under ledges
  stone(d){const {g,W,H,r,age}=d,sx=1.1,sy=.5;let i=0;for(let y=0;y<H;y+=sy,i++)for(let x=-(i%2)*sx/2;x<W;x+=sx){g.globalAlpha=.24*r();g.fillStyle=r()<.5?'#4a5268':'#fff2d8';g.fillRect(x,y,sx,sy)}joints(d,sx,sy,.04,'#343c50',.45,.5);wash(d,['#4a5470','#7d8a58','#fff2d8'],.11*age);rain(d,'#2f3546',.34*age,.6);sills(d,'#2f3546',.36*age);damp(d,'#5c6f45',.2*age,1.4)},
  // sheet metal: ribs, bolts, rust that starts at the seams
  metal(d){const {g,W,H,r,age}=d;for(let x=0;x<W;x+=.3){g.globalAlpha=.24;g.fillStyle='#1d2740';g.fillRect(x,0,.07,H);g.globalAlpha=.2;g.fillStyle='#fff6e6';g.fillRect(x+.09,0,.05,H)}joints(d,0,2.4,.07,'#232c46',.5);for(let y=2.4;y<H;y+=2.4)for(let i=0,n=N(W*.5*age,60);i<n;i++){const x=r()*W;blot(d,x,y,.2+.35*r(),.4,'#9a4f2a',.4);for(let j=0;j<4;j++)run(d,x+(r()-.5)*.5,y,.04+.12*r(),.4+2.4*r(),'#84401f',.42*age)}rain(d,'#3a3440',.3*age)},
  // painted shop fronts: sun fading and a little grime, the colour must survive
  painted(d){wash(d,['#fff0d8','#38415e'],.07*d.age);rain(d,'#2d3450',.18*d.age,.5)},
  // glass is washed often: only a film of dust on the frames
  glass(d){sills(d,'#5b6880',.12*d.age,.2)},
};
export const MATERIALS=Object.keys(RECIPES);
export function weather(name:string,d:Draw){
  const go=RECIPES[name];if(!go)throw Error('Unknown wall material '+name+'. Use '+MATERIALS.join(', '));
  const {g,W,H}=d;g.save();
  if(name!=='glass'&&d.panes.length){g.beginPath();g.rect(0,0,W,H);for(const [x,y,w,h] of d.panes)g.rect(x,y,w,h);g.clip('evenodd')}
  go(d);g.restore();g.globalAlpha=1;
}
