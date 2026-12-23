import * as THREE from 'three';
import {EffectComposer} from 'three/examples/jsm/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/examples/jsm/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/examples/jsm/postprocessing/OutputPass.js';
import {ShaderPass} from 'three/examples/jsm/postprocessing/ShaderPass.js';
import {Band, buildTrees, D, FAR, FW, NEAR, paintClouds, paintFar, paintNear, paintSky, SKY, mk} from './paint360';

export const BACKDROP_SEC = 12;

/** distance haze for the painted ground bands (off unless HAZE.amount > 0: the locked backdrop renders without it).
 *  The bands have no depth, so the distance of each pixel comes from how far below the horizon it looks: flat ground
 *  seen from the eye height (exact for the town, and anything above the horizon counts as far: hills, mountains).
 *  exp-squared falloff, capped; peach toward the sun, dusty lavender-pink away from it. */
export const HAZE = {amount: {value: 0}};
function addHaze(mat: THREE.MeshBasicMaterial, pastel: boolean) {
  mat.onBeforeCompile = (sh) => {
    // Perturb only the town texture. World direction keeps edges fixed during camera moves.
    if (pastel) sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', `
      vec3 p = normalize(vHdir);
      vec2 uv = vMapUv + vec2(sin(p.y*811.0 + p.x*630.0), sin(p.x*714.0+p.z*821.0+p.y*645.0))
        * 0.17 / vec2(textureSize(map,0));
      diffuseColor *= texture2D(map,uv);
    `);
    sh.uniforms.uHaze = HAZE.amount;
    sh.vertexShader = 'varying vec3 vHdir;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vHdir = mat3(modelMatrix) * position;');
    sh.fragmentShader = 'uniform float uHaze; varying vec3 vHdir;\n' + sh.fragmentShader.replace('#include <opaque_fragment>', `
      { vec3 dir = normalize(vHdir);
        float el = asin(clamp(dir.y, -1.0, 1.0));
        float dist = el < -0.002 ? 17.2 / tan(-el) : 60000.0;
        float f = mix(0.08, 0.5, 1.0 - exp(-pow(dist * 0.0008, 2.0))) * smoothstep(20.0, 70.0, dist);   // nothing within ~20 m
        vec3 sunD = normalize(vec3(-1.0, 0.075, 0.0));
        float toSun = pow(max(dot(normalize(vec3(dir.x, 0.0, dir.z)), normalize(vec3(sunD.x, 0.0, sunD.z))), 0.0), 4.0);
        vec3 warm = pow(vec3(0.957, 0.725, 0.557), vec3(2.2)), cool = pow(vec3(0.784, 0.651, 0.788), vec3(2.2));
        // into the sun the near town is backlit: deep purple silhouettes (the darkest part of the frame), fading with distance
        float sil = pow(toSun, 1.2) * (1.0 - smoothstep(90.0, 700.0, dist)) * uHaze;
        outgoingLight *= mix(vec3(1.0), vec3(0.42, 0.37, 0.6), sil);
        outgoingLight = mix(outgoingLight, mix(cool, warm, toSun), f * uHaze); }
      #include <opaque_fragment>`);
  };
  mat.customProgramCacheKey = () => pastel ? 'paintedHaze' : 'bandHaze';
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
    const mat = new THREE.MeshBasicMaterial({map: tex, side: THREE.DoubleSide, transparent: true, depthWrite: false});   // depth-tested: a rooftop in front hides them
    if (order >= 2) addHaze(mat, pastel);
    const m = new THREE.Mesh(g, mat);
    m.renderOrder = order; m.frustumCulled = false; out.push(m);
  }
  return out;
}

// anime grade (after the sRGB output pass): blacks lifted toward purple, mid-tones a touch more saturated, a soft
// vignette and a faint red/blue fringe toward the frame edges
const grade = (pastel: boolean) => ({
  uniforms: {tDiffuse: {value: null}},
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform sampler2D tDiffuse; varying vec2 vUv;
    void main(){
      vec2 c = vUv - 0.5; float r2 = dot(c, c); vec2 off = c * r2 * ${pastel ? 0.0004 : 0.0025};
      vec3 col = vec3(texture2D(tDiffuse, vUv + off).r, texture2D(tDiffuse, vUv).g, texture2D(tDiffuse, vUv - off).b);
      col = vec3(0.035, 0.018, 0.05) + col * (1.0 - vec3(0.035, 0.018, 0.05));
      float l = dot(col, vec3(0.299, 0.587, 0.114)), m = 1.0 - abs(l - 0.5) * 2.0;
      col = mix(vec3(l), col, 1.0 + ${pastel ? 0.045 : 0.22} * m);
      col *= 1.0 - ${pastel ? 0.15 : 0.28} * smoothstep(0.18, 0.7, r2 * 2.0);
      ${pastel ? 'col += (fract(52.982 * fract(dot(gl_FragCoord.xy, vec2(0.06711,0.00584)))) - 0.5) * 0.014;' : ''}
      gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
    }`,
});
export const GRADE = grade(false);
/** the locked 360 backdrop (sky, clouds, far ground, near ground), painted once per render tab */
const bands = new Map<boolean, THREE.Mesh[]>();
export function backdropBands(pastel = false) {
  const BANDS = bands.get(pastel);
  if (BANDS) return BANDS.map(m => m.clone());
  const trees = buildTrees(pastel);
  const result = [...bandMeshes(paintSky(pastel), SKY, 900, 0), ...bandMeshes(paintClouds(pastel), SKY, 880, 1), ...bandMeshes(paintFar(trees, pastel), FAR, 600, 2, pastel), ...bandMeshes(paintNear(trees, pastel), NEAR, 150, 3, pastel)];
  bands.set(pastel, result);
  return result.map(m => m.clone());
}
let GL: {r: THREE.WebGLRenderer; scene: THREE.Scene; cam: THREE.PerspectiveCamera; fx: EffectComposer} | null = null;
let lastStyle = false;
export function world(w: number, h: number, pastel: boolean) {
  if (GL && lastStyle === pastel && GL.r.domElement.width === w && GL.r.domElement.height === h) return GL;
  const r = new THREE.WebGLRenderer({canvas: mk(w, h), antialias: true, preserveDrawingBuffer: true});
  r.setPixelRatio(1); r.setSize(w, h, false); r.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene();
  lastStyle = pastel;
  scene.add(...backdropBands(pastel));
  const cam = new THREE.PerspectiveCamera(40, w / h, 1, 3000); cam.filmGauge = 36; cam.setFocalLength(24);
  const fx = new EffectComposer(r); fx.setPixelRatio(1); fx.setSize(w, h);
  fx.addPass(new RenderPass(scene, cam));
  fx.addPass(new UnrealBloomPass(new THREE.Vector2(w, h), 0.22, 0.35, 0.92));   // the sun, the sky round it, gold rims
  fx.addPass(new OutputPass());
  fx.addPass(new ShaderPass(grade(pastel)));
  GL = {r, scene, cam, fx};
  return GL;
}
