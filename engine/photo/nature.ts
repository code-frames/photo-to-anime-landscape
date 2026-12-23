// Daylight colour rules for everything that grows or weathers, shared by every painter.
import * as THREE from 'three';
import {mixc} from './util';
const S=THREE.SRGBColorSpace,clamp=(v:number,a=0,b=1)=>Math.min(b,Math.max(a,v));
export const ss=(a:number,b:number,v:number)=>{v=clamp((v-a)/(b-a));return v*v*(3-2*v)};
const hsl=(c:string)=>{const o={h:0,s:0,l:0};new THREE.Color(c).getHSL(o,S);return o},hex=(h:number,s:number,l:number)=>'#'+new THREE.Color().setHSL(h,clamp(s),clamp(l),S).getHexString();
/** How strongly distance and shade pull greens toward blue-green. `look.greenAir`: 1 usual, 0 keeps the photo's own olive. */
export const AIR={k:1};
/** Neon green becomes summer olive and sage. Deep tones turn blue-black. Other hues (blossom, autumn gold) are untouched. */
export function natural(c:string){
  const {h,s,l}=hsl(c);if(h<.14||h>.5||s<.08)return c;
  const deep=1-ss(.1,.2,l),top=ss(.56,.72,l);
  const olive=.222+(h-.222)*.25;                                                       // pull lime and emerald toward olive sage
  return hex(olive*(1-deep)+(olive+(.47-olive)*AIR.k)*deep,Math.min(s,.6)*(.76-.14*deep+.04*top),l*(1-.2*deep)*(1-.03*top));
}
/** Air between the eye and a green thing: colour goes first, then contrast. metres from the camera. */
export function aerial(c:string,metres:number,haze='#8fb0c0'){
  const k=ss(18,900,metres)**.55,{h,s,l}=hsl(natural(c));if(k<=0)return natural(c);
  const H=h>.12&&h<.62?h+(.49-h)*Math.min(1,k*1.1)*AIR.k:h;
  return mixc(hex(H,s*(1-.4*k),l+(.42-l)*.28*k),haze,.2*k);
}
/** Sun-bleached timber and old stone: dusty taupe, never orange. */
export function weathered(c:string,k=.46){const {l}=hsl(c);return mixc(c,hex(.075,.075,clamp(l*1.02,.2,.72)),k)}
