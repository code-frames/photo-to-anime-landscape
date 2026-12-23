// A photo picks three things: a kind of place, a kind of light, and a material for every wall.
// These tables only fill gaps. Any value written in the scene file wins.
type Any=Record<string,any>;
/** How a place is built and kept: age of its walls, line work, road paint, roof clutter. */
export const PLACES:Record<string,Any>={
  'dense-city':{soft:[260,1500],age:.55,roofs:'full',chip:1,look:{ink:.85,inkFade:[170,760],brush:.5}},
  'business-district':{soft:[260,1500],age:.18,roofs:'light',chip:.45,look:{ink:.65,inkFade:[220,900],brush:.4}},
  'quiet-town':{soft:[120,700],age:.4,roofs:'none',chip:.8,look:{ink:.8,inkFade:[60,320],brush:.55}},
  'old-street':{soft:[70,400],age:.85,roofs:'none',chip:1,look:{ink:.9,inkFade:[50,260],brush:.65}},
  'industrial':{soft:[260,1500],age:1,roofs:'full',chip:1.1,look:{ink:.9,inkFade:[120,600],brush:.55}},
  'seaside-crossing':{soft:[60,400],age:.35,roofs:'none',chip:.9,look:{ink:.85,inkFade:[14,60],brush:.45}},
  'rural-station':{soft:[45,320],age:.9,roofs:'none',chip:1,look:{ink:.75,inkFade:[16,70],brush:.55}},
  'landmark':{soft:[200,1200],age:.3,roofs:'none',chip:.5,look:{ink:.75,inkFade:[150,700],brush:.5}},
};
/** What the hour and the weather do: two light colours, a third for shaded ground, bloom, grade, lit rooms.
 *  sky, haze and clouds are used only when the scene has none, or when a render asks for another light. */
export const LIGHTS:Record<string,Any>={
  'clear-day':{painted:{brush:1,size:2.6,group:.62,reach:13,lift:.065,dark:'#3d3f7c',shade:.32,light:'#ffe9c4',warm:.3,glow:.18,air:.27,haze:'#b9c6e4',wash:.09,sat:1},day:1,optics:{halation:.26,glow:'#ffd2a0',diffuse:.16,grain:1},rooms:0,lit:0,glare:1,leaves:'#ffffff',sun:{color:'#fff0d4',lit:'#fff2d8',shade:'#7593b4',ground:'#5f7cc0',gain:1.12,power:3.1},ambient:{sky:'#b4c8e6',ground:'#8f8f9c',power:1.85},
    haze:{color:'#a8d8f4',density:.00037},bloom:{strength:.2,radius:.4,threshold:1.02,glow:.09,glowThreshold:.95},look:{warm:.5,saturation:1.1,shade:'#3a4f86'},sky:{stops:[[0,'#2f8fe6'],[.6,'#86c8f3'],[1,'#e2f3fa']],lit:'#f7fcff',shade:'#a8cde6'}},
  'golden-hour':{painted:{brush:1,size:2.6,group:.6,reach:13,lift:.07,dark:'#4a3a78',shade:.34,light:'#ffd9a0',warm:.3,glow:.24,air:.28,haze:'#f0bfae',wash:.16,sat:.98,spill:.45},day:1,optics:{halation:.26,glow:'#ffbe82',diffuse:.14,grain:1},rooms:.35,lit:.12,glare:1.1,leaves:'#ffe2bc',sun:{color:'#ffd9a0',lit:'#ffc98a',shade:'#7a78b0',ground:'#5f5ea6',gain:1.2,power:3.1},ambient:{sky:'#c9b4d8',ground:'#a08c94',power:1.7},
    haze:{color:'#ffcfa0',density:.0006},bloom:{strength:.3,radius:.6,threshold:.96,glow:.16,glowThreshold:.85},look:{warm:.9,saturation:1.1,shade:'#54407e'},sky:{stops:[[0,'#5c86c8'],[.5,'#e8b8a4'],[1,'#ffe0a8']],lit:'#ffe6c4',shade:'#b08cb4'}},
  'overcast':{painted:{brush:1,size:2.6,group:.6,reach:13,lift:.08,dark:'#475072',shade:.24,light:'#f4f1ea',warm:.12,glow:.12,air:.3,haze:'#c6cfdb',wash:0,sat:1},day:1,optics:{halation:.07,glow:'#eef2f4',diffuse:.12,grain:1},rooms:.2,lit:.1,glare:0,leaves:'#d3dae2',sun:{color:'#f2f5f8',lit:'#dde4ea',shade:'#aebccc',ground:'#a2b1c4',gain:1,power:3},ambient:{sky:'#cfd8e2',ground:'#9aa2ac',power:1.8},
    haze:{color:'#cdd8e0',density:.0011},bloom:{strength:.1,radius:.5,threshold:1.02,glow:.06,glowThreshold:.98},look:{warm:.1,saturation:.94,shade:'#4a5a74'},sky:{stops:[[0,'#a9b8c6'],[.6,'#c6d1da'],[1,'#e3e9ec']],lit:'#eef2f4',shade:'#b3c0cb'}},
  'dusk':{painted:{brush:1,size:1.9,group:.5,reach:11,lift:.08,dark:'#3a3472',shade:.2,light:'#ffd2b8',warm:.14,glow:.36,air:.18,haze:'#a08fc4',wash:0,sat:1.04,curve:-.05,leaf:.3,spill:.6},rooms:.9,lit:.3,glare:0.2,leaves:'#8d8bc2',signGlow:.6,sun:{color:'#cdb8e8',lit:'#a99bd6',shade:'#5b67a8',ground:'#48549a',gain:1,power:2.8},ambient:{sky:'#8f9cd8',ground:'#7a6f9a',power:1.7},
    haze:{color:'#b59ac8',density:.0007},bloom:{strength:.3,radius:.55,threshold:.85,glow:.17,glowThreshold:.7},look:{warm:.3,saturation:1.12,shade:'#39417e'},sky:{stops:[[0,'#28407e'],[.55,'#7f79b8'],[1,'#f2b59c']],lit:'#e8b7bc',shade:'#6a6ea8'}},
  'night':{painted:{brush:1,size:1.5,group:.42,reach:10,lift:.025,dark:'#2b3078',shade:.12,light:'#ffdba6',warm:.14,glow:.42,air:.1,haze:'#3c4886',wash:0,sat:1.06,curve:-.1,leaf:.3,spill:.58},rooms:.8,lit:.42,glare:0,leaves:'#4b5898',signGlow:.42,sun:{color:'#a9bcf0',lit:'#5f72b8',shade:'#333f7c',ground:'#2c3872',gain:1,power:2.6},ambient:{sky:'#5f70b0',ground:'#4c4a78',power:1.6},
    haze:{color:'#2f3c78',density:.0007},bloom:{strength:.34,radius:.55,threshold:.78,glow:.2,glowThreshold:.62},look:{warm:.2,saturation:1.12,shade:'#26306a',line:'#141a38'},sky:{stops:[[0,'#0c1638'],[.6,'#1d2c62'],[1,'#44508e']],lit:'#5a6aa4',shade:'#26336a'}},
};
const plain=(v:any)=>v&&typeof v==='object'&&!Array.isArray(v);
export function under(base:any,top:any):any{if(!plain(base)||!plain(top))return top===undefined?base:top;const o:Any={...base};for(const k in top)o[k]=under(base[k],top[k]);return o}
/** Returns the scene with every gap filled. swap: try another light on the same set, keeping the sun's place. */
export function resolve(scene:Any,swap?:string|null){
  const p=scene.profile??{},place=p.place??'dense-city',light=swap??p.light??'clear-day',P=PLACES[place],L=LIGHTS[light];
  if(!P)throw Error('Unknown place '+place+'. Use '+Object.keys(PLACES).join(', '));
  if(!L)throw Error('Unknown light '+light+'. Use '+Object.keys(LIGHTS).join(', '));
  let s:Any=scene;
  if(swap){const {day,optics,painted,bloom,haze,ambient,rooms,lit,glare,leaves,signGlow,...rest}=scene,{az,el}=scene.sun,{lit:a,mid,shade:b,stops,...sky}=scene.sky,{ink,inkFade,brush}=scene.look??{};
    s={...rest,sun:{az,el},sky,look:Object.fromEntries(Object.entries({ink,inkFade,brush}).filter(e=>e[1]!==undefined))}}
  return under(under(P,L),s);
}
/** What a wall is made of when the scene does not say. */
export const MATERIAL:Record<string,string>={windows:'concrete',bands:'concrete',tiles:'panel',shops:'painted',house:'plaster',curtain:'glass',glass:'glass'};
