import * as THREE from 'three';
import {mergeVertices} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
export const PARAPET = {h: 0.42, t: 0.24};     // low wall, then the glass rail on top
export const RAIL_H = 1.32;                    // top of the rail above the floor
/** an inverted-hull outline in a darker shade of the surface; width in metres (thins with distance, like a pen) */
export function outline(mesh: THREE.Mesh, color: string, w: number) {
  const g0 = mesh.geometry.clone(); g0.deleteAttribute('normal'); if (g0.attributes.uv) g0.deleteAttribute('uv');
  const g = mergeVertices(g0, 1e-4); g.computeVertexNormals();
  const mat = new THREE.ShaderMaterial({
    uniforms: {c: {value: new THREE.Color(color)}, w: {value: w}},
    vertexShader: 'uniform float w; void main(){ gl_Position = projectionMatrix * modelViewMatrix * vec4(position + normalize(normal) * w, 1.0); }',
    fragmentShader: 'uniform vec3 c; void main(){ gl_FragColor = vec4(c, 1.0); \n#include <colorspace_fragment>\n }',
    side: THREE.BackSide,
  });
  const o = new THREE.Mesh(g, mat); o.castShadow = false; o.receiveShadow = false;
  mesh.add(o);
  return o;
}
