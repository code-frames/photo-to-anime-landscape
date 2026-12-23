import * as THREE from 'three';
import {EffectComposer} from 'three/examples/jsm/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/examples/jsm/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/examples/jsm/postprocessing/OutputPass.js';
import {ShaderPass} from 'three/examples/jsm/postprocessing/ShaderPass.js';
import {Reflector} from 'three/examples/jsm/objects/Reflector.js';
import {backdropBands, HAZE} from './Backdrop360';
import {outline, PARAPET, RAIL_H} from '../set';
import {mk} from '../paint';
import {schoolDetails} from '../school';
import {rng} from '../grass';

export const ROOFTOP360_SEC = 12;
const D = Math.PI / 180;
// the roof: 24 m east-west (x), 12 m north-south (z); north is -z, east is +x (the backdrop's compass)
const ROOF = {x0: -12, x1: 12, z0: -6, z1: 6};
const EYE = {x: -9, y: 1.55, z: 0.8};          // near the west rail: the rail's long shadows run out in front of the East view
const SUN = {az: 270, el: 4.3};

const tex = (c: HTMLCanvasElement, repeat = false) => {
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
};
/** world-space UVs (metres / size) on a box already placed by translating its geometry */
function worldUV(g: THREE.BufferGeometry, size: number) {
  const p = g.attributes.position, n = g.attributes.normal, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    const ax = Math.abs(n.getX(i)), ay = Math.abs(n.getY(i)), x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    if (ay > 0.5) uv.setXY(i, x / size, z / size);
    else if (ax > 0.5) uv.setXY(i, z / size, 1 - (((y % size) + size) % size) / size);
    else uv.setXY(i, x / size, 1 - (((y % size) + size) % size) / size);
  }
  uv.needsUpdate = true;
}
function box(w: number, h: number, d: number, x: number, y: number, z: number, mat: THREE.Material, uvSize = 0) {
  const g = new THREE.BoxGeometry(w, h, d); g.translate(x, y + h / 2, z);
  if (uvSize) worldUV(g, uvSize);
  const m = new THREE.Mesh(g, mat); m.castShadow = m.receiveShadow = true; return m;
}

// one sun step: shade below N.L ~0, lit above (so a 6.5-degree sun still lights the floor)
const STEP = (() => {
  const d = new Uint8Array(32); for (let i = 17; i < 32; i++) d[i] = 255;          // lit once N.L > ~0.06 (edge-on faces stay in shade)
  const t = new THREE.DataTexture(d, 32, 1, THREE.RedFormat);
  t.minFilter = t.magFilter = THREE.NearestFilter; t.generateMipmaps = false; t.needsUpdate = true; return t;
})();
/** "painted light": the surface shows LIT where the sun reaches it and SHADE where it doesn't (turned away or in a
 *  cast shadow), each an art-directed colour, so shadows are tinted violet, never just darkened. A map only adds its
 *  variation around BASE (its average colour). */
export const SUNV = {value: new THREE.Vector3(0, 0, 1)};   // the sun direction in view space, set every frame
function paintMat(lit: string, shade: string, map?: THREE.Texture, base = '#ffffff', rim = 0) {
  const m = new THREE.MeshToonMaterial(map ? {map, gradientMap: STEP} : {color: '#ffffff', gradientMap: STEP});
  const u = {uLit: {value: new THREE.Color(lit)}, uShade: {value: new THREE.Color(shade)}, uBase: {value: new THREE.Color(base)}};
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, u);
    sh.uniforms.uSunV = SUNV; sh.uniforms.uRim = {value: rim};
    sh.fragmentShader = 'uniform vec3 uLit; uniform vec3 uShade; uniform vec3 uBase; uniform vec3 uSunV; uniform float uRim;\n' + sh.fragmentShader.replace('#include <opaque_fragment>', `
      { float dl = dot(reflectedLight.directDiffuse, vec3(0.299, 0.587, 0.114));
        float al = max(dot(diffuseColor.rgb, vec3(0.299, 0.587, 0.114)), 1e-3);
        float lit = clamp(dl / (al * 0.7), 0.0, 1.0);
        outgoingLight = mix(uShade, uLit, lit) * (diffuseColor.rgb / max(uBase, vec3(1e-3)));
        vec3 V = normalize(vViewPosition), N = normalize(normal);
        // looking into the sun, the shaded foreground goes to deep purple silhouette (the darkest part of the frame)
        float bkS = pow(max(dot(-V, uSunV), 0.0), 3.0);
        outgoingLight *= mix(vec3(1.0), vec3(0.6, 0.55, 0.74), bkS * (1.0 - lit));
        // gold rim on the sides turned to the sun, strongest when the camera looks into it (fresnel x backlight)
        float fres = pow(1.0 - max(dot(N, V), 0.0), 1.6), back = pow(max(dot(-V, uSunV), 0.0), 2.0);
        outgoingLight += uRim * vec3(1.0, 0.54, 0.2) * fres * (0.3 + back * 1.2) * smoothstep(-0.6, 0.25, dot(N, uSunV)); }
      #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'paintMat' + (rim ? 'R' : '');
  return m;
}

/** the floor's own paint, in grey around #c8c8c8 (the light and shade colours come from paintMat): 1.2 m tiles, a few
 *  nudged +-5% by a large soft noise, thin low-contrast grout, rain streaks running in from the parapet, hairline
 *  cracks and one rusty drain */
function paintTiles(wM: number, hM: number, px: number, tile: number, seed: number) {
  const c = mk(wM * px, hM * px), g = c.getContext('2d')!, r = rng(seed);
  g.fillStyle = '#c8c8c8'; g.fillRect(0, 0, c.width, c.height);
  const nx = Math.ceil(wM / tile), ny = Math.ceil(hM / tile);
  const n2 = (x: number, y: number) => Math.sin(x * 0.55 + 1.3) * Math.cos(y * 0.7 - 0.4) + 0.5 * Math.sin(x * 0.23 - y * 0.31 + 2.1);
  for (let ty = 0; ty < ny; ty++) for (let tx = 0; tx < nx; tx++) {
    const v = 0.05 * Math.max(-1, Math.min(1, n2(tx, ty) * 0.7 + (r() - 0.5) * 0.6));
    if (Math.abs(v) < 0.012) continue;
    g.fillStyle = v > 0 ? `rgba(255,255,255,${v * 2.2})` : `rgba(60,60,60,${-v * 2.2})`;
    g.fillRect(tx * tile * px, ty * tile * px, tile * px, tile * px);
  }
  for (let i = 0; i < 70; i++) {                         // big soft weathering patches
    const x = r() * c.width, y = r() * c.height, rad = (0.4 + r() * 1.2) * px;
    const rg = g.createRadialGradient(x, y, 0, x, y, rad); rg.addColorStop(0, `rgba(120,116,120,${0.04 + r() * 0.05})`); rg.addColorStop(1, 'rgba(120,116,120,0)');
    g.fillStyle = rg; g.fillRect(x - rad, y - rad, 2 * rad, 2 * rad);
  }
  g.fillStyle = 'rgba(80,78,86,0.3)';                      // grout ~12% darker, 1.5 cm
  const gw = Math.max(2, px * 0.015);
  for (let x = 0; x <= wM + 1e-6; x += tile) g.fillRect(x * px - gw / 2, 0, gw, c.height);
  for (let y = 0; y <= hM + 1e-6; y += tile) g.fillRect(0, y * px - gw / 2, c.width, gw);
  // streaks running in from the parapet on all four sides
  const streak = (x: number, y: number, dx: number, dy: number) => {
    const len = (0.4 + r() * 1.3) * px, w = (0.05 + r() * 0.16) * px;
    const lg = g.createLinearGradient(x, y, x + dx * len, y + dy * len);
    lg.addColorStop(0, `rgba(84,78,84,${0.1 + r() * 0.12})`); lg.addColorStop(1, 'rgba(84,78,84,0)');
    g.fillStyle = lg; if (dx) g.fillRect(dx > 0 ? x : x - len, y - w / 2, len, w); else g.fillRect(x - w / 2, dy > 0 ? y : y - len, w, len);
  };
  for (let i = 0; i < wM * 1.6; i++) { streak(r() * c.width, 0, 0, 1); streak(r() * c.width, c.height, 0, -1); }
  for (let i = 0; i < hM * 1.6; i++) { streak(0, r() * c.height, 1, 0); streak(c.width, r() * c.height, -1, 0); }
  // hairline cracks
  g.strokeStyle = 'rgba(70,66,74,0.45)'; g.lineWidth = 1.4;
  for (let i = 0; i < 9; i++) {
    let x = r() * c.width, y = r() * c.height, a = r() * Math.PI * 2; g.beginPath(); g.moveTo(x, y);
    for (let k = 0; k < 7; k++) { a += (r() - 0.5) * 1.1; x += Math.cos(a) * px * 0.12; y += Math.sin(a) * px * 0.12; g.lineTo(x, y); }
    g.stroke();
  }
  // imperfections (user, 2026-12-14: too perfect): tiles a few cm out of line, chipped corners, pale dust drifted
  // against the walls and round the props, dark water stains, scuffs, and a fine concrete grain over everything
  for (let ty = 0; ty < ny; ty++) for (let tx = 0; tx < nx; tx++) {
    const ox2 = (r() - 0.5) * 0.035 * px, oy2 = (r() - 0.5) * 0.035 * px, x0 = tx * tile * px, y0 = ty * tile * px;
    g.fillStyle = 'rgba(80,78,86,0.22)'; g.fillRect(x0 + ox2 - gw * 0.6, y0, gw * 1.2, tile * px);   // a second, shifted grout edge
    g.fillRect(x0, y0 + oy2 - gw * 0.6, tile * px, gw * 1.2);
    if (r() < 0.22) {                                                                 // a chipped corner
      const cx2 = x0 + (r() < 0.5 ? 0 : tile * px), cy2 = y0 + (r() < 0.5 ? 0 : tile * px), cr = (0.03 + r() * 0.06) * px;
      g.fillStyle = 'rgba(96,90,98,0.45)'; g.beginPath(); g.moveTo(cx2, cy2);
      for (let k = 0; k <= 6; k++) { const a = k / 6 * Math.PI * 2; g.lineTo(cx2 + Math.cos(a) * cr * (0.6 + r() * 0.6), cy2 + Math.sin(a) * cr * (0.6 + r() * 0.6)); }
      g.fill();
    }
    const tv = (r() - 0.5) * 0.1;                                                     // every tile its own tone
    g.fillStyle = tv > 0 ? `rgba(255,250,240,${tv})` : `rgba(70,66,80,${-tv})`; g.fillRect(x0, y0, tile * px, tile * px);
  }
  for (let i = 0; i < 260; i++) {                                                     // dust: pale, gritty, heavier near the walls
    const edgeBias = r() < 0.6, x = r() * c.width, y = edgeBias ? (r() < 0.5 ? r() * 0.12 : 1 - r() * 0.12) * c.height : r() * c.height, rad = (0.15 + r() * 0.7) * px;
    const rg = g.createRadialGradient(x, y, 0, x, y, rad); rg.addColorStop(0, `rgba(236,228,214,${0.05 + r() * 0.09})`); rg.addColorStop(1, 'rgba(236,228,214,0)');
    g.fillStyle = rg; g.fillRect(x - rad, y - rad, 2 * rad, 2 * rad);
  }
  for (let i = 0; i < 40; i++) {                                                      // dark water stains with a crisper rim
    const x = r() * c.width, y = r() * c.height, rad = (0.2 + r() * 0.5) * px;
    g.strokeStyle = `rgba(86,80,92,${0.08 + r() * 0.1})`; g.lineWidth = px * 0.012; g.beginPath(); g.ellipse(x, y, rad, rad * (0.5 + r() * 0.5), r() * 3, 0, Math.PI * 2); g.stroke();
    const rg = g.createRadialGradient(x, y, 0, x, y, rad); rg.addColorStop(0, `rgba(96,90,100,${0.05 + r() * 0.06})`); rg.addColorStop(1, 'rgba(96,90,100,0)');
    g.fillStyle = rg; g.fillRect(x - rad, y - rad, 2 * rad, 2 * rad);
  }
  g.lineWidth = px * 0.006;                                                           // scuffs
  for (let i = 0; i < 120; i++) { const x = r() * c.width, y = r() * c.height, a = r() * 3, l = (0.05 + r() * 0.25) * px;
    g.strokeStyle = `rgba(${r() < 0.5 ? '90,86,96' : '240,236,228'},${0.1 + r() * 0.12})`; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
  {                                                                                   // concrete grain, per pixel (seeded)
    const im = g.getImageData(0, 0, c.width, c.height), Dd = im.data; let sd = seed * 9301 + 49297;
    for (let q = 0; q < Dd.length; q += 4) { sd = (sd * 1103515245 + 12345) & 0x7fffffff; const n = ((sd >> 8) & 255) / 255 - 0.5; const k = n * 26; Dd[q] += k; Dd[q + 1] += k; Dd[q + 2] += k; }
    g.putImageData(im, 0, 0);
  }
  // a rusty drain near the north-west corner (in the West and North views)
  const dx = (wM / 2 - 10.6) * px, dy = (hM / 2 - 4.6) * px, dr = 0.16 * px;
  const rs = g.createRadialGradient(dx, dy, dr * 0.6, dx, dy, dr * 3.2); rs.addColorStop(0, 'rgba(150,84,46,0.55)'); rs.addColorStop(1, 'rgba(150,84,46,0)');
  g.fillStyle = rs; g.fillRect(dx - dr * 4, dy - dr * 4, dr * 8, dr * 8);
  g.fillStyle = '#4a4448'; g.beginPath(); g.arc(dx, dy, dr, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#8a7a70'; g.lineWidth = px * 0.012; for (let k = -2; k <= 2; k++) { g.beginPath(); g.moveTo(dx + k * dr * 0.35, dy - dr * 0.9); g.lineTo(dx + k * dr * 0.35, dy + dr * 0.9); g.stroke(); }
  return c;
}

/** render with weather (grey around #c8c8c8, world-mapped, row 0 = 'size' metres up): rain streaks running down from
 *  the roof slab, a darker splash band at the foot, damp patches, hairline cracks and a fine grain */
function paintWall(px: number, size: number, hM: number, seed: number) {
  const c = mk(px, px), g = c.getContext('2d')!, r = rng(seed), top = (1 - hM / size) * px;
  g.fillStyle = '#c8c8c8'; g.fillRect(0, 0, px, px);
  for (let i = 0; i < 30; i++) { const x = r() * px, w = 3 + r() * 14, len = (0.2 + r() * 0.6) * px, lg = g.createLinearGradient(0, top, 0, top + len);
    lg.addColorStop(0, `rgba(96,90,96,${0.12 + r() * 0.16})`); lg.addColorStop(1, 'rgba(96,90,96,0)'); g.fillStyle = lg; g.fillRect(x, top, w, len); }
  const sb = g.createLinearGradient(0, px, 0, px - 0.12 * px); sb.addColorStop(0, 'rgba(90,84,92,0.35)'); sb.addColorStop(1, 'rgba(90,84,92,0)'); g.fillStyle = sb; g.fillRect(0, px - 0.12 * px, px, 0.12 * px);
  for (let i = 0; i < 18; i++) { const x = r() * px, y = top + r() * (px - top), rad = 10 + r() * 50, rg = g.createRadialGradient(x, y, 0, x, y, rad);
    rg.addColorStop(0, `rgba(${r() < 0.5 ? '110,104,112' : '230,226,218'},${0.06 + r() * 0.08})`); rg.addColorStop(1, 'rgba(128,128,128,0)'); g.fillStyle = rg; g.fillRect(x - rad, y - rad, 2 * rad, 2 * rad); }
  g.strokeStyle = 'rgba(80,74,84,0.4)'; g.lineWidth = 1;
  for (let i = 0; i < 4; i++) { let x = r() * px, y = top + r() * (px - top), a = Math.PI / 2 + (r() - 0.5); g.beginPath(); g.moveTo(x, y);
    for (let k = 0; k < 6; k++) { a += (r() - 0.5) * 0.9; x += Math.cos(a) * 9; y += Math.sin(a) * 9; g.lineTo(x, y); } g.stroke(); }
  const im = g.getImageData(0, 0, px, px), Dd = im.data; let sd = seed * 7 + 1;
  for (let q = 0; q < Dd.length; q += 4) { sd = (sd * 1103515245 + 12345) & 0x7fffffff; const k = (((sd >> 8) & 255) / 255 - 0.5) * 20; Dd[q] += k; Dd[q + 1] += k; Dd[q + 2] += k; }
  g.putImageData(im, 0, 0);
  return c;
}

/** the lived-in roof: stair hut with a water tank, AC units and their pipes, crates, a potted plant, a laundry line */
function buildProps(scene: THREE.Scene, damp: THREE.Texture, school: boolean) {
  const add = (m: THREE.Mesh, line = '#3e3450', w = 0.01) => { outline(m, line, w); scene.add(m); return m; };
  const foot = (x: number, z: number, w: number, d: number) => {   // soft violet contact shadow under a prop
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({map: damp, transparent: true, depthWrite: false, opacity: 1.6}));
    m.rotation.x = -Math.PI / 2; m.position.set(x, 0.0035, z); m.renderOrder = 4; scene.add(m);
  };
  const cyl = (r0: number, r1: number, h: number, x: number, y: number, z: number, mat: THREE.Material, seg = 24) => {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, seg), mat); m.position.set(x, y + h / 2, z); m.castShadow = m.receiveShadow = true; return m;
  };
  const metal = paintMat('#b4a493', '#4a4464', undefined, '#ffffff', 1);
  // stair hut (north side, east of the eye): cream render, a teal metal door and a small window facing west
  const hut = {x: -3.4, z: -4.3, w: 3.4, d: 2.6, h: 2.9};
  const hutM = paintMat('#f0d8bc', '#8a7ca6', tex(paintWall(512, 3.4, 2.9, 77), true), '#c8c8c8');
  add(box(hut.w, hut.h, hut.d, hut.x, 0, hut.z, hutM, 3.4), '#4a3e5e', 0.014);
  // a bright edge where the west face turns the corner into the sun, and down the roof slab's lip
  const edgeM = new THREE.MeshBasicMaterial({color: '#ffe6c4'});
  for (const dz of [-hut.d / 2, hut.d / 2]) { const e = box(0.02, hut.h, 0.02, hut.x - hut.w / 2 - 0.002, 0, hut.z + dz + (dz > 0 ? -0.004 : 0.004), edgeM); e.castShadow = false; scene.add(e); }
  // south face (the East view's left wall): a louvred vent, a grey drain pipe from the roof, a fuse box
  const sz = hut.z + hut.d / 2;
  add(box(0.6, 0.45, 0.05, hut.x + 0.7, 1.9, sz + 0.025, paintMat('#c8c2ba', '#6a6488')), '#3e3450', 0.006);
  for (let k = 0; k < 5; k++) add(box(0.54, 0.025, 0.04, hut.x + 0.7, 1.95 + k * 0.08, sz + 0.06, paintMat('#9a948e', '#4a4464')));
  const pipeG = paintMat('#b0aab2', '#5a5478', undefined, '#ffffff', 0.6);
  add(cyl(0.05, 0.05, hut.h + 0.1, hut.x + 1.45, 0, sz + 0.07, pipeG, 14), '#3e3450', 0.005);
  add(box(0.4, 0.5, 0.12, hut.x - 0.6, 1.2, sz + 0.06, paintMat('#d4cec2', '#6e6890')), '#3e3450', 0.006);
  add(box(hut.w + 0.16, 0.14, hut.d + 0.16, hut.x, hut.h, hut.z, paintMat('#fff0d8', '#9a8cb6')), '#6a5c78', 0.01);
  add(box(0.06, 2.0, 0.9, hut.x - hut.w / 2 - 0.03, 0, hut.z + 0.5, paintMat('#98a4a2', '#4a4e66')), '#2e3a46', 0.008);
  add(box(0.04, 0.05, 0.12, hut.x - hut.w / 2 - 0.08, 1.0, hut.z + 0.2, paintMat('#e8e0d6', '#6a6488')));
  add(box(0.05, 0.6, 0.7, hut.x - hut.w / 2 - 0.03, 1.4, hut.z - 0.75, paintMat('#8a96a8', '#3e4260')), '#2e3446', 0.006);
  { // the window glass reflects the sunset it faces: gold at the horizon, peach, lavender above, a glare streak
    const c = mk(128, 112), wg = c.getContext('2d')!, lg = wg.createLinearGradient(0, 0, 0, 112);
    lg.addColorStop(0, '#6c6c9c'); lg.addColorStop(0.45, '#d0909a'); lg.addColorStop(0.75, '#ffc890'); lg.addColorStop(0.86, '#fff0c8'); lg.addColorStop(0.9, '#5c4c6c'); lg.addColorStop(1, '#3e3450');
    wg.fillStyle = lg; wg.fillRect(0, 0, 128, 112);
    wg.fillStyle = 'rgba(120,96,130,0.55)'; wg.beginPath(); wg.ellipse(36, 50, 30, 9, 0, 0, Math.PI * 2); wg.ellipse(58, 44, 18, 10, 0, 0, Math.PI * 2); wg.fill();
    wg.save(); wg.rotate(-0.5); wg.fillStyle = 'rgba(255,248,232,0.35)'; wg.fillRect(40, -40, 9, 220); wg.fillRect(58, -40, 3, 220); wg.restore();
    wg.strokeStyle = '#4a4464'; wg.lineWidth = 4; wg.beginPath(); wg.moveTo(64, 0); wg.lineTo(64, 112); wg.stroke();
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.5), new THREE.MeshBasicMaterial({map: tex(c)}));
    m.rotation.y = -Math.PI / 2; m.position.set(hut.x - hut.w / 2 - 0.061, 1.7, hut.z - 0.75); scene.add(m);
  }
  foot(hut.x, hut.z, hut.w + 1.2, hut.d + 1.2);
  // water tank on metal legs on the hut roof
  const top = hut.h + 0.14;
  for (const [dx, dz] of [[-0.5, -0.5], [0.5, -0.5], [-0.5, 0.5], [0.5, 0.5]]) add(box(0.06, 0.55, 0.06, hut.x + 0.6 + dx, top, hut.z + dz, metal), '#3e3450', 0.005);
  add(box(1.2, 0.05, 1.2, hut.x + 0.6, top + 0.55, hut.z, metal), '#3e3450', 0.005);
  add(cyl(0.72, 0.72, 1.3, hut.x + 0.6, top + 0.6, hut.z, paintMat('#eadfce', '#7e72a0'), 40), '#5e5270', 0.012);
  add(cyl(0.74, 0.6, 0.18, hut.x + 0.6, top + 1.9, hut.z, paintMat('#eadfce', '#7e72a0'), 40), '#5e5270', 0.01);
  // AC outdoor units along the south parapet, copper pipes running along the wall to the hut side
  const acM = paintMat('#e6e2da', '#7c74a0'), grille = paintMat('#8a8a90', '#3e3a56'), pipe = paintMat('#c98a5c', '#5a4060');
  for (const x of [1.4, 2.7, 6.8]) {
    add(box(0.82, 0.62, 0.32, x, 0.12, 5.62, acM), '#4e4664', 0.008);
    add(box(0.5, 0.5, 0.02, x - 0.08, 0.18, 5.45, grille));
    if (school) {
      const disc = new THREE.Mesh(new THREE.CircleGeometry(0.225,32),paintMat('#474253','#2b2d46'));
      disc.rotation.y=Math.PI;disc.position.set(x-0.08,0.43,5.438);scene.add(disc);
      for (let j=-6;j<=6;j++) scene.add(box(0.47,0.009,0.015,x-0.08,0.43+j*0.035,5.425,acM));
      for (const dx of [0.23,0.29])scene.add(box(0.014,0.44,0.015,x+dx,0.21,5.448,grille));
    }
    for (const dx of [-0.3, 0.3]) add(box(0.06, 0.12, 0.28, x + dx, 0, 5.62, metal));
    foot(x, 5.62, 1.3, 0.8);
  }
  for (const [y, x0, x1] of [[0.3, 1.2, 9.5], [0.36, 2.5, 9.5]]) {
    const len = x1 - x0, m = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, len, 10), pipe);
    m.rotation.z = Math.PI / 2; m.position.set((x0 + x1) / 2, y, 5.84); m.castShadow = true; scene.add(m);
  }
  // stacked plastic crates and a potted plant by the hut door
  const crate = (x: number, y: number, z: number, c: string, sh: string, rot: number) => {
    if (school) {
      const group = new THREE.Group(); group.position.set(x,y,z); group.rotation.y=rot;
      const plastic=paintMat(c,sh), inset=paintMat('#362f41','#1e2034');
      group.add(box(0.515,0.295,0.35,0,0,0,inset));
      for (const height of [0,0.075,0.145,0.215,0.275]) {
        group.add(box(0.55,height===0.275?0.045:0.033,0.38,0,height,0,plastic));
      }
      for (const dx of [-0.25,0.25]) for (const dz of [-0.168,0.168])
        group.add(box(0.052,0.32,0.046,dx,0,dz,plastic));
      for (const dx of [-0.14,0.14]) group.add(box(0.022,0.3,0.376,dx,0,0,plastic));
      // Return the slotted lip around a recessed interior.
      group.add(box(0.49,0.004,0.32,0,0.32,0,inset));
      for (const dz of [-0.145,0.145])
        group.add(box(0.49,0.008,0.008,0,0.323,dz,plastic));
      for (const dx of [-0.225,0.225])
        group.add(box(0.008,0.008,0.3,dx,0.323,0,plastic));
      group.add(box(0.554,0.009,0.385,0,0.313,0,paintMat('#e9ca98','#807792')));
      group.add(box(0.16,0.04,0.004,0,0.274,-0.192,paintMat('#e7d8b5','#a7a0aa')));
      scene.add(group);return;
    }
    const m = add(box(0.55, 0.32, 0.38, 0, 0, 0, paintMat(c, sh)), '#2e3048', 0.007); m.position.set(x, y, z); m.rotation.y = rot;
  };
  crate(-1.9, 0, 5.0, '#a4a6ae', '#5a5878', 0.1); crate(-1.25, 0, 5.05, '#c4b08e', '#6e5c7c', -0.08); crate(-1.65, 0.32, 5.02, '#a4a6ae', '#5a5878', -0.15);
  foot(-1.6, 5.0, 2.0, 1.0);
  add(cyl(0.22, 0.16, 0.38, -5.4, 0, school ? -5.04 : -3.3, paintMat('#c0704c', '#5c3c5e')), '#4a2e3a', 0.008);
  const leaf = paintMat('#8fb24e', '#3e5a5e');
  if (!school) for (const [dx, dy, dz, r] of [[0, 0.62, 0, 0.3], [0.16, 0.5, 0.1, 0.22], [-0.16, 0.52, -0.05, 0.22], [0.02, 0.82, -0.04, 0.2]]) {
    const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), leaf); m.position.set(-5.4 + dx, dy, -3.3 + dz); m.castShadow = m.receiveShadow = true; add(m, '#2e4038', 0.008);
  }
  foot(-5.4, school ? -5.04 : -3.3, 0.9, 0.9);
  // laundry line across the east half: two poles, a sagging line, a towel and a shirt drying
  const poleM = paintMat('#c8c0b4', '#5a5478');
  for (const z of [-2.6, 2.2]) { add(cyl(0.03, 0.03, 1.9, 5.2, 0, z, poleM, 10), '#3e3450', 0.005); foot(5.2, z, 0.5, 0.5); }
  const pts: THREE.Vector3[] = [];
  for (let k = 0; k <= 20; k++) { const u = k / 20; pts.push(new THREE.Vector3(5.2, 1.86 - 0.12 * 4 * u * (1 - u), -2.6 + 4.8 * u)); }
  scene.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.006, 5), new THREE.MeshBasicMaterial({color: '#4a4258'})));
  const cloth = (z: number, w: number, h: number, c: string, sh: string) => {
    const g = new THREE.PlaneGeometry(w, h, 6, 6), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) { const yy = p.getY(i), xx = p.getX(i); p.setZ(i, 0.04 * Math.sin(xx * 9) * (0.5 - yy / h)); }
    g.computeVertexNormals();
    const weave=mk(128,128), ink=weave.getContext('2d')!;
    ink.fillStyle='#ececec';ink.fillRect(0,0,128,128);
    for(let i=0;i<128;i++){
      ink.fillStyle=`rgba(68,60,94,${0.16+0.09*Math.sin(i/8)+0.06*Math.sin(i/4)})`;
      ink.fillRect(i,0,1,128);
    }
    ink.fillStyle='#808f99';ink.fillRect(0,111,128,5);ink.fillRect(0,120,128,2);
    const mat = school ? paintMat(c,sh,tex(weave),'#e0e0e0') : paintMat(c, sh); mat.side = THREE.DoubleSide;
    const m = new THREE.Mesh(g, mat); m.rotation.y = Math.PI / 2; m.position.set(5.2, 1.82 - h / 2, z); m.castShadow = m.receiveShadow = true; scene.add(m);
  };
  cloth(-1.2, 0.55, 0.9, '#f4ece4', '#8e84b0'); cloth(0.3, 0.5, 0.62, '#e8a0a0', '#7a5a8c');
}

function buildRoof(scene: THREE.Scene, school: boolean) {
  // light: the low gold sun from the painted sun's bearing (lifted to 8 degrees so the parapet shadow stays a band,
  // not the whole roof), a warm sky / plum ground bounce, and a little lavender fill: shade reads violet, not grey
  const dir = (az: number, el: number) => new THREE.Vector3(Math.sin(az * D) * Math.cos(el * D), Math.sin(el * D), -Math.cos(az * D) * Math.cos(el * D));
  const key = dir(SUN.az, 6.5);                  // 6.5 degrees: a 1.3 m rail throws an 11 m shadow across the roof
  const sun = new THREE.DirectionalLight('#ffd6a0', 4.4);
  sun.position.copy(key).multiplyScalar(40); sun.target.position.set(0, 0, 0);
  sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096);
  const sc = sun.shadow.camera; sc.left = -18; sc.right = 18; sc.top = 18; sc.bottom = -18; sc.near = 1; sc.far = 90; sc.updateProjectionMatrix();
  sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.02; sun.shadow.radius = 9;   // soft edges (PCF)
  scene.add(sun, sun.target);
  scene.add(new THREE.HemisphereLight('#a89ad6', '#54457c', 0.55), new THREE.AmbientLight('#8a7cc4', 0.2));

  // floor: big concrete tiles, painted at 150 px per metre over the whole roof (no repeat)
  const W = ROOF.x1 - ROOF.x0, H = ROOF.z1 - ROOF.z0;
  const paving = paintTiles(W, H, 128, 1.2, 11);
  if (school) {
    const ctx=paving.getContext('2d')!, r=rng(701);
    for (let i=0;i<18500;i++) {
      const x=r()*paving.width,y=r()*paving.height,len=1+r()**4*38;
      ctx.fillStyle=r()<0.57?'rgba(70,57,65,0.089)':'rgba(255,239,203,0.18)';
      ctx.fillRect(x,y,len,1+r()*3);
    }
    for (let i=0;i<32;i++){
      const x=r()*paving.width,y=r()*paving.height;
      const wash=ctx.createRadialGradient(x,y,0,x,y,150);
      wash.addColorStop(0,'rgba(71,81,97,0.21)');wash.addColorStop(1,'rgba(93,72,77,0)');
      ctx.fillStyle=wash;ctx.fillRect(x-150,y-150,300,300);
    }
    for(let i=0;i<98;i++){
      const x=r()*paving.width,y=(0.03+r()**2*0.19)*paving.height;
      ctx.save();ctx.translate(x,r()<0.5?y:paving.height-y);ctx.rotate(r()*6);
      ctx.fillStyle='rgba(51,38,48,0.48)';ctx.beginPath();ctx.ellipse(2,2,7,2.8,0,0,Math.PI*2);ctx.fill();
      ctx.fillStyle=r()<0.6?'#a37445':'#74633b';ctx.beginPath();ctx.moveTo(-8,0);ctx.quadraticCurveTo(-1,-6,7,0);ctx.quadraticCurveTo(1,5,-8,0);ctx.fill();ctx.restore();
    }
  }
  const fm = paintMat(school?'#d8b097':'#d6ac92', school?'#797995':'#8c7cac', tex(paving), '#c8c8c8');
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(W, H), fm);
  fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; scene.add(fl);

  // puddles: irregular real mirrors, tinted a little darker and bluer, each in a darker damp patch
  const blob = (cx: number, cz: number, rx: number, rz: number, seed: number) => {
    const r = rng(seed), pts: THREE.Vector2[] = [];
    const k = [r() * 6, r() * 6, r() * 6];
    const samples=school?192:48;
    for (let i = 0; i < samples; i++) {
      const a = i / samples * Math.PI * 2, f = 1 + 0.18 * Math.sin(2 * a + k[0]) + 0.1 * Math.sin(3 * a + k[1]) + 0.06 * Math.sin(5 * a + k[2]) + (school?0.045*Math.sin(13*a+k[0])+0.026*Math.sin(19*a):0);
      pts.push(new THREE.Vector2(cx + Math.cos(a) * rx * f, -(cz + Math.sin(a) * rz * f)));
    }
    return new THREE.Shape(pts);
  };
  const damp = (() => { const c = mk(128, 128), g = c.getContext('2d')!, rg = g.createRadialGradient(64, 64, 20, 64, 64, 64);
    rg.addColorStop(0, 'rgba(70,58,100,0.32)'); rg.addColorStop(1, 'rgba(70,58,100,0)'); g.fillStyle = rg; g.fillRect(0, 0, 128, 128); return tex(c); })();
  for (const [cx, cz, rx, rz, sd] of [[-1.7, 1.05, 2.0, 0.8, 41], [-6.6, -4.3, 0.9, 0.5, 42]] as const) {
    const wet = new THREE.Mesh(new THREE.PlaneGeometry(rx * 3.4, rz * 3.4), new THREE.MeshBasicMaterial({map: damp, transparent: true, depthWrite: false}));
    wet.rotation.x = -Math.PI / 2; wet.position.set(cx, 0.003, cz); wet.renderOrder = 4; scene.add(wet);
    const g = new THREE.ShapeGeometry(blob(cx, cz, rx, rz, sd), 48);   // the mirror reads its facing from the mesh rotation, so rotate the mesh, not the geometry
    const pud = new Reflector(g, {textureWidth: 2048, textureHeight: 2048, color: 0xb4aabc, clipBias: 0.003});
    if (school) {
      const shader=pud.material as THREE.ShaderMaterial;
      shader.transparent=true; shader.depthWrite=false; pud.renderOrder=5;
      shader.vertexShader='varying vec2 wetXY;\n'+shader.vertexShader.replace('vUv =','wetXY = position.xy; vUv =');
      shader.fragmentShader='varying vec2 wetXY;\n'+shader.fragmentShader.replace(
        'vec4( blendOverlay( base.rgb, color ), 1.0 )',
        `vec4(blendOverlay(base.rgb,color),0.59 + 0.06*sin(wetXY.y*107.0)
          - 0.31*smoothstep(0.54,1.03,length((wetXY-vec2(${cx.toFixed(3)},${(-cz).toFixed(3)}))/vec2(${rx.toFixed(3)},${rz.toFixed(3)}))))`);
    }
    pud.rotation.x = -Math.PI / 2; pud.position.y = 0.006; scene.add(pud);
    { const c = mk(256, 4), gg = c.getContext('2d')!, lg = gg.createLinearGradient(0, 0, 256, 0);
      lg.addColorStop(0, 'rgba(58,66,128,0.38)'); lg.addColorStop(0.55, 'rgba(150,120,170,0.18)'); lg.addColorStop(1, 'rgba(236,170,160,0.34)');
      gg.fillStyle = lg; gg.fillRect(0, 0, 256, 4); const t = tex(c); t.repeat.set(1 / (2.2 * rx), 1); t.offset.set(-(cx - 1.1 * rx) / (2.2 * rx), 0);
      const ov = new THREE.Mesh(new THREE.ShapeGeometry(blob(cx, cz, rx, rz, sd), 48), new THREE.MeshBasicMaterial({map: t, transparent: true, depthWrite: false}));
      ov.rotation.x = -Math.PI / 2; ov.position.y = 0.0065; ov.renderOrder = 5; scene.add(ov); }
    // the waterline: a thin bright ring just round the mirror
    const ring = new THREE.Shape(blob(cx, cz, rx * 1.007, rz * 1.014, sd).getPoints(48)); ring.holes.push(new THREE.Path(blob(cx, cz, rx, rz, sd).getPoints(48).reverse()));
    const rg = new THREE.ShapeGeometry(ring, 48); rg.rotateX(-Math.PI / 2);
    const rm = new THREE.Mesh(rg, new THREE.MeshBasicMaterial({color: '#fbe9d8', transparent: true, opacity: school ? 0.16 : 0.45, depthWrite: false})); rm.position.y = 0.007; rm.renderOrder = 4; scene.add(rm);
  }

  buildProps(scene, damp, school);
  if (school) schoolDetails(scene, box, paintMat);

  // parapet: low cream wall round the edge, its outer face dropping away down the building
  const pp = PARAPET, wallC = paintMat('#f2dcc0', '#8e80aa', tex(paintWall(512, 3.4, PARAPET.h, 88), true), '#c8c8c8');
  // contact shadow where floor meets wall: a soft violet band on the floor all round the inside of the parapet
  const ao = mk(8, 64), ag = ao.getContext('2d')!, al = ag.createLinearGradient(0, 0, 0, 64);
  al.addColorStop(0, 'rgba(110,95,150,0.42)'); al.addColorStop(1, 'rgba(110,95,150,0)'); ag.fillStyle = al; ag.fillRect(0, 0, 8, 64);
  const aoM = new THREE.MeshBasicMaterial({map: tex(ao), transparent: true, depthWrite: false});
  const aoBand = (len: number, x: number, z: number, rotY: number) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(len, 0.35), aoM); m.rotation.set(-Math.PI / 2, 0, rotY, 'YXZ');
    m.position.set(x, 0.004, z); m.renderOrder = 4; scene.add(m);
  };
  aoBand(W, 0, ROOF.z0 + 0.175, 0); aoBand(W, 0, ROOF.z1 - 0.175, Math.PI); aoBand(H, ROOF.x0 + 0.175, 0, -Math.PI / 2); aoBand(H, ROOF.x1 - 0.175, 0, Math.PI / 2);
  const walls: [number, number, number, number][] = [
    [W + 2 * pp.t, pp.t, 0, ROOF.z0 - pp.t / 2], [W + 2 * pp.t, pp.t, 0, ROOF.z1 + pp.t / 2],
    [pp.t, H, ROOF.x0 - pp.t / 2, 0], [pp.t, H, ROOF.x1 + pp.t / 2, 0]];
  for (const [w, d, x, z] of walls) { const m = box(w, pp.h, d, x, 0, z, wallC, 3.4); outline(m, '#5a4a6e', 0.01); scene.add(m); }
  { const cap = paintMat('#fff0d8', '#a093bc', tex(paintWall(512, 3.4, 3.4, 89), true), '#c8c8c8'); for (const [w, d, x, z] of walls) { const m = box(w + 0.02, 0.03, d + 0.02, x, pp.h, z, cap, 3.4); scene.add(m); } }
  for (const [w, d, x, z] of walls) scene.add(box(w, 8, d, x, -8, z, paintMat('#d8c0a6', '#6e5f96')));

  // glass rail on the parapet: posts every 2 m, a top rail and a bottom rail, clear panels with a faint sheen
  const metal = paintMat('#a48c78', school?'#394355':'#5a5278', undefined, '#ffffff', school?0.52:1.6), worn = paintMat('#7e6e64', '#3a3450');
  const shine = new THREE.MeshBasicMaterial({color: '#fff0da'});
  // glass: cool tint #B9C4E0 at ~15%, a brighter rim; and (user, 2026-12-14) dust, smudges, water spots and grime
  // settled along the bottom, different on every pane; only a few panes carry one thin faint reflection streak
  const glassTex = (seed: number, streak: boolean) => {
    const c = mk(256, 256), g = c.getContext('2d')!, r = rng(seed);
    g.fillStyle = 'rgba(64,56,96,0.16)'; g.fillRect(0, 0, 256, 256);
    const gb = g.createLinearGradient(0, 256, 0, 150); gb.addColorStop(0, 'rgba(150,136,130,0.22)'); gb.addColorStop(1, 'rgba(150,136,130,0)');
    g.fillStyle = gb; g.fillRect(0, 150, 256, 106);
    for (let i = 0; i < 14; i++) { const x = r() * 256, y = r() * 256, rad = 10 + r() * 34, rg = g.createRadialGradient(x, y, 0, x, y, rad);
      rg.addColorStop(0, `rgba(230,224,218,${0.05 + r() * 0.08})`); rg.addColorStop(1, 'rgba(230,224,218,0)'); g.fillStyle = rg; g.fillRect(x - rad, y - rad, 2 * rad, 2 * rad); }
    for (let i = 0; i < 4; i++) { const x = r() * 256, y0 = r() * 120; g.strokeStyle = `rgba(110,100,120,${0.06 + r() * 0.06})`; g.lineWidth = 1 + r() * 2;
      g.beginPath(); g.moveTo(x, y0); g.lineTo(x + (r() - 0.5) * 6, y0 + 40 + r() * 120); g.stroke(); }
    for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(${r() < 0.6 ? '240,236,230' : '120,110,110'},${0.15 + r() * 0.3})`; g.fillRect(r() * 256, r() * 256, 1 + r() * 1.5, 1 + r() * 1.5); }
    g.strokeStyle = 'rgba(236,240,255,0.42)'; g.lineWidth = 2.5; g.strokeRect(1.5, 1.5, 253, 253);
    if (streak) { g.save(); g.translate(150, 128); g.rotate(-0.45);
      const lg = g.createLinearGradient(-4, 0, 4, 0); lg.addColorStop(0, 'rgba(255,255,255,0)'); lg.addColorStop(0.5, 'rgba(255,246,232,0.09)'); lg.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = lg; g.fillRect(-4, -140, 8, 280); g.restore(); }
    return new THREE.MeshBasicMaterial({map: tex(c), transparent: true, depthWrite: false, side: THREE.DoubleSide});
  };
  const GLASS = [glassTex(61, school), glassTex(62, false), glassTex(63, false), glassTex(64, school), glassTex(65, false), glassTex(66, false), glassTex(67, false)];
  let paneNo = 0, postNo = 0;
  const panelH = RAIL_H - pp.h - 0.06;
  const railRun = (ax: 'x' | 'z', fixed: number, a0: number, a1: number) => {
    const len = a1 - a0, n = Math.round(len / 2);
    const at = (s: number, y: number, m: THREE.Mesh) => { if (ax === 'x') m.position.set(s, y, fixed); else m.position.set(fixed, y, s); return m; };
    for (let i = 0; i <= n; i++) {
      const ph = RAIL_H - pp.h, pg = new THREE.CylinderGeometry(0.034, 0.036, ph, 16); pg.translate(0, ph / 2, 0);
      const p = new THREE.Mesh(pg, metal); p.castShadow = p.receiveShadow = true; at(a0 + len * i / n, pp.h, p);
      if (school) {
        for (const y of [pp.h+0.14,RAIL_H-0.15]) {
          const clamp=ax==='x'?box(0.123,0.044,0.056,0,0,0,worn):box(0.056,0.044,0.123,0,0,0,worn);
          at(a0+len*i/n,y,clamp);scene.add(clamp);
          for (const delta of [-0.046,0.046]) {
            const bolt=new THREE.Mesh(new THREE.SphereGeometry(0.009,6,4),metal);
            at(a0+len*i/n+delta,y+0.022,bolt);
            if(ax==='x')bolt.position.z-=Math.sign(fixed)*0.029;
            else bolt.position.x-=Math.sign(fixed)*0.029;
            scene.add(bolt);
          }
        }
      }
      if (++postNo === 9) p.rotation.set(0.035, 0, 0.05);                       // one post knocked a little crooked
      outline(p, '#3a3448', 0.0025); scene.add(p);
      const w = box(0.075, 0.07, 0.075, 0, 0, 0, worn); at(a0 + len * i / n, pp.h, w); scene.add(w);   // worn, rusty foot
    }
    const top = ax === 'x' ? box(len, 0.05, 0.07, 0, 0, 0, metal) : box(0.07, 0.05, len, 0, 0, 0, metal);
    at((a0 + a1) / 2, RAIL_H - 0.05, top); outline(top, '#4a505c', 0.006); scene.add(top);
    const hl = ax === 'x' ? box(len, 0.006, 0.014, 0, 0, 0, shine) : box(0.014, 0.006, len, 0, 0, 0, shine);   // polished top line
    hl.castShadow = false; at((a0 + a1) / 2, RAIL_H, hl); scene.add(hl);
    const bot = ax === 'x' ? box(len, 0.035, 0.04, 0, 0, 0, metal) : box(0.04, 0.035, len, 0, 0, 0, metal);
    at((a0 + a1) / 2, pp.h + 0.02, bot); scene.add(bot);
    for (let i = 0; i < n; i++) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(len / n - 0.07, panelH), GLASS[(paneNo++ * 5) % GLASS.length]); m.renderOrder = 5;
      if (ax === 'z') m.rotation.y = Math.PI / 2;
      at(a0 + len * (i + 0.5) / n, pp.h + 0.04 + panelH / 2, m); scene.add(m);
    }
  };
  railRun('x', ROOF.z0 - pp.t / 2, ROOF.x0, ROOF.x1); railRun('x', ROOF.z1 + pp.t / 2, ROOF.x0, ROOF.x1);
  railRun('z', ROOF.x0 - pp.t / 2, ROOF.z0, ROOF.z1); railRun('z', ROOF.x1 + pp.t / 2, ROOF.z0, ROOF.z1);
}

// light shafts (screen-space, three's own ShaderPass, no new package): march from each pixel toward the sun's screen
// position, gathering only the bright sky round the sun; the rail and posts are dark, so they cut the rays
const SHAFTS = {
  uniforms: {tDiffuse: {value: null}, uSun: {value: new THREE.Vector2(0.5, 0.5)}, uStr: {value: 0}},
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform vec2 uSun; uniform float uStr; varying vec2 vUv;
    void main(){
      vec3 base = texture2D(tDiffuse, vUv).rgb;
      if (uStr <= 0.0) { gl_FragColor = vec4(base, 1.0); return; }
      vec2 d = (vUv - uSun) * (0.9 / 60.0), uv = vUv; float ill = 1.0; vec3 acc = vec3(0.0);
      for (int i = 0; i < 60; i++) {
        uv -= d; vec3 s = texture2D(tDiffuse, clamp(uv, 0.0, 1.0)).rgb;
        float l = dot(s, vec3(0.299, 0.587, 0.114));
        acc += s * smoothstep(0.8, 1.0, l) * exp(-length((uv - uSun) * vec2(1.78, 1.0)) * 7.0) * ill * 0.35; ill *= 0.94;
      }
      gl_FragColor = vec4(base + acc * vec3(1.0, 0.84, 0.62) * 0.22 * uStr, 1.0);
    }`,
};
// the final grade: blacks lifted toward #2A2340 (purple, never black), highlights pushed toward #FFE8C8, mid-tones
// +10% saturation, a soft 0.25 vignette, a faint red/blue split only near the edges, 2.5% grain seeded by the frame
const ROOF_GRADE = {
  uniforms: {tDiffuse: {value: null}, uFrame: {value: 0}},
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform sampler2D tDiffuse; uniform float uFrame; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233)) + uFrame * 0.731) * 43758.5453); }
    void main(){
      vec2 c = vUv - 0.5; float r2 = dot(c, c); vec2 off = c * smoothstep(0.16, 0.5, r2) * 0.0013;
      vec3 col = vec3(texture2D(tDiffuse, vUv + off).r, texture2D(tDiffuse, vUv).g, texture2D(tDiffuse, vUv - off).b);
      vec3 lift = vec3(0.165, 0.137, 0.251) * 0.14; col = lift + col * (1.0 - lift);
      float l = dot(col, vec3(0.299, 0.587, 0.114));
      col = mix(col, col * vec3(1.0, 0.93, 0.82) + vec3(0.03, 0.02, 0.0), smoothstep(0.62, 1.0, l) * 0.6);
      float m = 1.0 - abs(l - 0.5) * 2.0; col = mix(vec3(l), col, 1.0 + 0.1 * m);
      col *= 1.0 - 0.25 * smoothstep(0.15, 0.75, r2 * 2.0);
      col += (h(vUv * 1013.0) - 0.5) * 0.034;
      gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
    }`,
};
export type Stage = {pastel: boolean; r: THREE.WebGLRenderer; scene: THREE.Scene; bd: THREE.Group; cam: THREE.PerspectiveCamera; fx: EffectComposer; shafts: ShaderPass; grade: ShaderPass};
const stages = new Map<boolean, Stage>();
/** the locked rooftop set, its backdrop, lights and post chain (shared by every cf06 shot) */
export function world(w: number, h: number, pastel = true) {
  const GL = stages.get(pastel);
  if (GL && GL.r.domElement.width === w*2 && GL.r.domElement.height === h*2) return GL;
  const r = new THREE.WebGLRenderer({canvas: mk(w, h), antialias: true, preserveDrawingBuffer: true});
  r.setPixelRatio(2); r.setSize(w, h, false); r.outputColorSpace = THREE.SRGBColorSpace;
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene();
  // the backdrop is painted for an eye at the origin: carry it with the eye, so the horizon and town sit where locked
  HAZE.amount.value = pastel ? 0.23 : 1;
  const bd = new THREE.Group(); bd.add(...backdropBands(pastel)); bd.position.set(EYE.x, EYE.y, EYE.z); scene.add(bd);
  buildRoof(scene, pastel);
  const cam = new THREE.PerspectiveCamera(40, w / h, 0.05, 3000); cam.filmGauge = 36; cam.setFocalLength(24);
  const fx = new EffectComposer(r); fx.setPixelRatio(2); fx.setSize(w, h);
  fx.addPass(new RenderPass(scene, cam));
  fx.addPass(new UnrealBloomPass(new THREE.Vector2(w, h), 0.11, 0.15, 0.92));    // bloom: the sun, rims, the brightest cloud tops
  fx.addPass(new UnrealBloomPass(new THREE.Vector2(w, h), 0.012, 0.6, 0.6));   // glow overlay: a wide faint copy of the frame
  const shafts = new ShaderPass(SHAFTS), grade = new ShaderPass(ROOF_GRADE);
  fx.addPass(new OutputPass()); fx.addPass(shafts); fx.addPass(grade);
  const stage = {r, scene, bd, cam, fx, shafts, grade, pastel};
  stages.set(pastel, stage);
  return stage;
}

/** per frame, after the camera is placed: the backdrop rides with the camera (it is painted for an eye at its centre),
 *  the sun direction for the painted rims, the light shafts toward the painted sun, the grain seed */
export function aim(st: Stage, frame: number) {
  const {cam, bd, shafts, grade} = st;
  HAZE.amount.value = st.pastel ? 0.23 : 1;
  bd.position.copy(cam.position); bd.updateMatrixWorld(true);
  grade.uniforms.uFrame.value = frame;
  SUNV.value.set(-Math.cos(6.5 * D), Math.sin(6.5 * D), 0).transformDirection(cam.matrixWorldInverse);
    // the painted sun's screen position (az 270, el 4.3); the shafts fade out as it leaves the frame
    const sp = new THREE.Vector3(cam.position.x - 1000 * Math.cos(4.3 * D), cam.position.y + 1000 * Math.sin(4.3 * D), cam.position.z).project(cam);
    const onScr = sp.z < 1 ? Math.max(0, 1 - Math.max(Math.abs(sp.x), Math.abs(sp.y) * 0.8) / 1.25) : 0;
    shafts.uniforms.uSun.value.set(sp.x * 0.5 + 0.5, sp.y * 0.5 + 0.5); shafts.uniforms.uStr.value = Math.min(1, onScr * 1.6) * (st.pastel ? 0.25 : 1);
}

// W, stairwell, E, S. Same four cameras for all material comparisons.
