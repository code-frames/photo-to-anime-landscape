import * as THREE from 'three';
import {Band, buildTrees, D, FAR, FW, NEAR, paintClouds, paintFar, paintNear, paintSky, SKY, mk} from './paint360';

export const BACKDROP_SEC = 12;

export const HAZE={amount:{value:0}};
export const clock={value:0};
function cloudShadows(mat:THREE.MeshBasicMaterial){
  mat.onBeforeCompile=sh=>{
    sh.uniforms.uClock=clock;
    sh.vertexShader='varying vec3 viewRay;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nviewRay=position;');
    sh.fragmentShader='varying vec3 viewRay; uniform float uClock;\n'+sh.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 ray=normalize(viewRay); float x=ray.x*22.0+ray.z*8.0+uClock*.09;
      float y=ray.y*25.0;
      float shadow=smoothstep(.18,.66,sin(x+sin(y))*.4+cos(y*.66+x*.52)*.45+sin(x*2.3+y)*.16);
      outgoingLight*=mix(vec3(1.),vec3(.66,.76,.88),shadow);
      #include <opaque_fragment>`);
  };
}
/** one band on a full cylinder round the eye, split into four 90-degree textures */
function bandMeshes(c: HTMLCanvasElement, b: Band, radius: number, order: number, pastel = false) {
  const out: THREE.Mesh[] = [], q = FW / 4;
  const y0 = radius * Math.tan(b.lo * D), y1 = radius * Math.tan(b.hi * D);
  for (let k = 0; k < 4; k++) {
    const sub = mk(q, b.h); sub.getContext('2d')!.drawImage(c, -k * q, 0);
    const tex = new THREE.CanvasTexture(sub);
    tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; tex.repeat.x = -1; tex.offset.x = 1;
    tex.wrapS = THREE.ClampToEdgeWrapping;   // no bleed across the quarter seams
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    // azimuth a maps to theta = pi - a (three's cylinder), so the segment [90k, 90k + 90] starts at pi - 90(k + 1)
    const g = new THREE.CylinderGeometry(radius, radius, y1 - y0, 96, 1, true, Math.PI - (k + 1) * Math.PI / 2, Math.PI / 2);
    g.translate(0, (y0 + y1) / 2, 0);
    const mat = new THREE.MeshBasicMaterial({map: tex, side: THREE.DoubleSide, transparent: true, depthWrite: false});   // depth-tested: foreground geometry occludes the panorama
    if (order === 3) cloudShadows(mat);
    const m = new THREE.Mesh(g, mat);
    m.renderOrder = order; m.frustumCulled = false; out.push(m);
  }
  return out;
}

export let bankTrees:ReturnType<typeof buildTrees>;
const bands = new Map<boolean, THREE.Mesh[]>();
export function backdropBands(pastel = false) {
  const BANDS = bands.get(pastel);
  if (BANDS) return BANDS.map(m => m.clone());
  const trees = buildTrees(pastel);
  bankTrees=trees;
  const result = [...bandMeshes(paintSky(pastel), SKY, 900, 0), ...bandMeshes(paintClouds(pastel), SKY, 880, 1), ...bandMeshes(paintFar(trees, pastel), FAR, 600, 2, pastel), ...bandMeshes(paintNear(trees, pastel), NEAR, 150, 3, pastel)];
  bands.set(pastel, result);
  return result.map(m => m.clone());
}