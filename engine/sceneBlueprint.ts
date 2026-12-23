import type {TreeShape} from './photo/grow';
import alpine from '../alpine.json';
import scene03 from '../blueprints/scene03.json';
import scene02 from '../blueprints/scene02.json';
import valley from '../blueprints/valley.json';
import autumn from '../blueprints/valley-autumn.json';
import lake from '../blueprints/lake.json';
export type Profile = [number,number][];
export interface Bank {
  rise:number; path:Profile; pathWidth:number; pathColor:string;
  trees:{x:[number,number];height:[number,number];species:Species[]}[];
  nearShore:Profile; cover:('grass'|'reeds'|'stones')[];
}
export type Move=[number,number];
/** Optional multiplane stage. Distances are metres along the camera direction, x is metres to the right. */
export interface Layers {
  seconds:number;                                  // length of the camera move
  camera:{x?:Move; y?:Move; forward?:Move; az?:Move; el?:Move};   // offsets from the base camera
  hillDistance:Move;                               // distance of the farthest and nearest hill
  focus:Move; aperture:number;                     // focus distance at start and end, blur strength
  cloudDrift?:number;                              // degrees per second
  wind?:{strength:number; gusts?:[number,number,number,number][]};
  trees:Record<string,Omit<TreeShape,'leaf'>&{leaf:Omit<TreeShape['leaf'],'tones'>&{tones?:string[]}}>;   // every tree outline, measured in the photo
  plants:{tree:string; x:number; d:number; height:number; seed?:number; y?:number; tones?:string[]; flip?:boolean}[];
}
// Angles are degrees. Azimuth increases clockwise from north (-Z).
// Elevation is signed from the true horizon. Meadow distances are metres.
export type Point = {az:number; el:number};
type Species = string;   // a name from layers.trees; the three classic presets use pine, fir and oak
export interface Blueprint {
  castle?:{centerX:number;roofY:number;width:number;roof:string;plaster:string;shade:string;gold:string;windows:string};
  sakura?:{petals:string[];bark:string;canopy:number;grove:number;foregroundBlur:number};
  bloom?:{strength:number; radius:number; threshold:number; glow:number; glowThreshold:number};
  id?:string; bank?:Bank; layers?:Layers;
  seed:number;
  camera:Point & {verticalFov:number; aspect:number; eye:number};
  sun:Point;
  palette:{
    time:'daylight'|'sunset'; skyZenith:string; skyHorizon:string;
    cloudLit:string; cloudShade:string; hazeColor:string; shadowTint:string;
    sunlitFoliage:string; shadowFoliage:string; rock:string; rockLit:string; snow:string;
  };
  skyStops:{el:number; zenithMix:number}[];
  clouds:{az:number; base:number; width:number; height:number; seed:number; translucency:number}[];
  mountains:{ridge:Point[]; snowline:number|null; snowShade?:string; glacier?:{az:number;width:number;drop:number}};
  hills:{contour:Point[]; shade:string; lit:string}[];
  forests:{hill:number; start:number; end:number; species:Species[]; height:number; depth:number; exposure:number; inset:number}[];
  water:null|{level:number; start:number; end:number; color:string; shore?:Profile; shallow?:string; clarity?:number; ripple?:number};
  meadow:null|{near:number; far:number; rise:number; grass:number; flowers:{
    near:number; far:number; count:number; petals:string; center:string; size:number
  }[]};
}

// The CLI installs a data-only JSON override before evaluating the bundle.
const data=typeof document==='undefined'?null:document.getElementById('blueprint');
const presets=new Map<string,Blueprint>([['alpine',alpine as Blueprint],['scene02',scene02 as Blueprint],['scene03',scene03 as Blueprint],...([valley,autumn,lake] as unknown as Blueprint[]).map(b=>[b.id!,b] as [string,Blueprint])]);
export const sceneId=typeof location==='undefined'?'alpine':new URLSearchParams(location.search).get('scene')||'alpine';
export const SCENE_BLUEPRINT:Blueprint=data?.textContent?JSON.parse(data.textContent):presets.get(sceneId)!;
if(!SCENE_BLUEPRINT)throw Error('Unknown landscape preset '+sceneId);
const scene=SCENE_BLUEPRINT;
const query=new URLSearchParams(typeof location==='undefined'?'':location.search);
/** Review switches: off=wind,parallax,bloom,blur,haze,shade,plants,grade and only=bg|mid|fg */
export const OFF=new Set((query.get('off')||'').split(','));
export const ONLY=query.get('only');
if(scene.layers){
  const l=scene.layers;
  if(!(l.seconds>0)||!(l.hillDistance?.[0]>=l.hillDistance?.[1])||!(l.focus?.every(v=>v>0)))
    throw Error('Layers need seconds, hillDistance far to near, and positive focus distances');
  if(l.plants.some(p=>!(p.d>0&&p.height>0)))throw Error('Every plant needs a positive distance and height');
  for(const p of l.plants)if(!l.trees?.[p.tree])throw Error('Describe the tree "'+p.tree+'" in layers.trees, from the photo');
}
if(!(scene.camera.aspect>0 && scene.camera.verticalFov>0 && scene.camera.verticalFov<120))
  throw Error('Expected positive aspect and a vertical field of view between 0 and 120 degrees');
if(!scene.skyStops.length)throw Error('Provide at least one sky stop');
for(const points of [scene.mountains.ridge,...scene.hills.map(h=>h.contour)]){
  if(points.some((p,i)=>i>0 && p.az<=points[i-1].az))throw Error('Order contour azimuths from left to right');
}
for(const zone of scene.forests){
  if(!scene.hills[zone.hill] || !(zone.height>0 && zone.depth>0 && zone.end>zone.start) ||
     !zone.species.length || zone.species.some(id=>scene.layers?!scene.layers.trees[id]:!['pine','fir','oak'].includes(id)))
    throw Error('Invalid forest zone');
}
