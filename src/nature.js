// עצים, שיחים ופרחים מעלים אמיתיים
import { LITE } from './lite.js';
import * as THREE from 'three';
import * as K from './kit.js';
import { R, WRAP } from './real.js';
import { W, every } from './engine.js';
const { M, V, mesh, lerp } = K, tU = { value: 0 }; let ticking = false;
const cache = new Map();
export function leafMat(tex = 'leaf', color = '#ffffff', flat = false) {
  if (!ticking) { ticking = true; every(() => (tU.value = W.time)); }
  const key = tex + color + flat; if (cache.has(key)) return cache.get(key);
  const m = new THREE.MeshStandardMaterial({ color, map: R[tex], alphaTest: 0.45, side: THREE.DoubleSide, roughness: tex === 'leaf' ? 0.55 : 0.8, alphaToCoverage: true, vertexColors: !flat, envMapIntensity: 0.8 }); m.userData.noAO = true;
  m.onBeforeCompile = s => {
    s.uniforms.uT = tU; s.vertexShader = 'uniform float uT;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n{vec4 wp=vec4(position,1.);\n#ifdef USE_INSTANCING\nwp=instanceMatrix*wp;\n#endif\nwp=modelMatrix*wp;float k=clamp(wp.y*.35,0.,1.)*.045;transformed+=k*vec3(sin(uT*1.3+wp.x*1.7+wp.y*2.1),sin(uT*1.9+wp.z*2.3)*.6,cos(uT*1.1+wp.z*1.9+wp.y));}');
    s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n{vec2 q=vMapUv*vec2(1024.,512.);float l=.5*log2(max(dot(dFdx(q),dFdx(q)),dot(dFdy(q),dFdy(q)))+1e-6);diffuseColor.a*=1.+max(0.,l)*.28;}').replace('#include <normal_fragment_begin>', 'vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;float faceDirection=1.;');
    WRAP(s, [0.45, 0.5, 0.35]);
  };
  m.customProgramCacheKey = () => 'leaf'; cache.set(key, m); return m;
}
// אוסף כרטיסי עלים לגאומטריה אחת
export class Cards {
  constructor(seed = 1) { this.p = []; this.n = []; this.u = []; this.c = []; this.i = []; this.s = seed * 7919 % 2147483647 || 1; }
  r(a = 0, b = 1) { this.s = this.s * 16807 % 2147483647; return a + (b - a) * this.s / 2147483647; }
  add(pos, nrm, size, shade, face = nrm, jit = 0.9) {
    const f = face.clone().add(V(this.r(-jit, jit), this.r(-jit, jit), this.r(-jit, jit))).normalize(), a = V().crossVectors(f, Math.abs(f.y) > 0.9 ? V(1, 0, 0) : V(0, 1, 0)).normalize(), b = V().crossVectors(f, a), t = this.r(0, 6.28), x = a.clone().multiplyScalar(Math.cos(t)).addScaledVector(b, Math.sin(t)), y = V().crossVectors(f, x), h = size / 2, k = this.p.length / 3, u0 = this.r() < 0.5 ? 0 : 0.5;
    for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { this.p.push(pos.x + (x.x * i + y.x * j) * h, pos.y + (x.y * i + y.y * j) * h, pos.z + (x.z * i + y.z * j) * h); this.n.push(nrm.x, nrm.y, nrm.z); this.u.push(u0 + (i + 1) / 4, (j + 1) / 2); this.c.push(shade, shade, shade); } this.i.push(k, k + 1, k + 2, k, k + 2, k + 3);
  }
  blob(c, rad, count, size, center = c, crown = rad) { // צרור עלים כדורי
    for (let k = 0; k < count; k++) { const d = V(this.r(-1, 1), this.r(-1, 1), this.r(-1, 1)); if (d.lengthSq() < 0.02) d.y = 1; d.normalize(); const q = this.r(0.45, 1), p = c.clone().add(V(d.x * rad.x, d.y * rad.y, d.z * rad.z).multiplyScalar(q)), o = p.clone().sub(center); const rr = Math.min(1.1, Math.hypot(o.x / crown.x, o.y / crown.y, o.z / crown.z)), n = o.normalize().multiplyScalar(0.7).addScaledVector(d, 0.6).add(V(0, 0.25, 0)).normalize(); this.add(p, n, size * this.r(0.75, 1.2), lerp(0.42, 1.05, rr * rr * (0.55 + 0.45 * q)) * lerp(0.78, 1.05, (n.y + 1) / 2), d); }
  }
  geo() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); g.setIndex(this.i); return g; }
}
export const barkMat = () => M('#7a6450', { roughness: 0.95, surf: 'bark', raw: 1 });
function treeGeo(seed, blossom) {
  const C = new Cards(seed), cen = V(0, 3.55, 0), R0 = V(1.95, 1.6, 1.95), wood = [], T = [V(0, -0.2, 0), V(C.r(-0.1, 0.1), 0.9, C.r(-0.1, 0.1)), V(C.r(-0.2, 0.2), 1.9, C.r(-0.2, 0.2)), V(C.r(-0.25, 0.25), 3.6, C.r(-0.25, 0.25))]; wood.push(K.taper(T, t => 0.2 * (1 - t) ** 0.8 + 0.035 + 0.12 * Math.max(0, 0.14 - t) * 6, 12));
  const n = 17; for (let i = 0; i < n; i++) { const y = 1 - 1.65 * (i + 0.5) / n, a = i * 2.39996 + C.r(-0.3, 0.3), s = Math.sqrt(1 - y * y * 0.98), q = C.r(0.56, 0.78), c = V(cen.x + Math.cos(a) * s * R0.x * q, cen.y + y * R0.y * q, cen.z + Math.sin(a) * s * R0.z * q), b = V(T[2].x * 0.9, C.r(1.35, 2.5), T[2].z * 0.9); wood.push(K.taper([b, b.clone().lerp(c, 0.5).add(V(0, -0.12, 0)), c.clone().lerp(cen, 0.1)], t => 0.062 * (1 - t) + 0.012, 7)); for (let k = 0; k < 2; k++) { const e = c.clone().add(V(C.r(-0.5, 0.5), C.r(-0.2, 0.5), C.r(-0.5, 0.5))), m = b.clone().lerp(c, 0.6); wood.push(K.taper([m, m.clone().lerp(e, 0.5), e], t => 0.024 * (1 - t) + 0.005, 5)); } const w = C.r(0.62, 0.85); C.blob(c, V(w, w * 0.78, w), blossom ? 74 : 38, blossom ? 0.36 : 0.56, cen, R0); }
  C.blob(cen, V(1.2, 1, 1.2), 40, 0.8, cen, R0); return { wood, leaves: C.geo(), C, cen, R0 };
}
const list = []; export const realTree = (x, z, s, kind, rot = 0) => list.push({ x, z, s, kind, rot });
export function plantTrees(root) {
  const o = new THREE.Object3D(), col = new THREE.Color(), kinds = [...new Set(list.map(t => t.kind))]; let sd = 3;
  for (const k of kinds) for (let v = 0; v < 2; v++) {
    const L = list.filter((t, i) => t.kind === k && i % 2 === v); if (!L.length) continue; const pink = k === 1, G = treeGeo(sd++ * 13, pink), parts = [[K.merge(G.wood), barkMat(), true], [G.leaves, leafMat(pink ? 'blossom' : 'leaf'), true]];
    if (k === 2) { const f = []; for (let i = 0; i < 30; i++) { const a = i * 2.4, y = G.C.r(-0.75, 0.55), s = Math.sqrt(1 - y * y), g = new THREE.SphereGeometry(0.085, 8, 6); g.translate(G.cen.x + Math.cos(a) * s * G.R0.x * 0.98, G.cen.y + y * G.R0.y * 0.98, G.cen.z + Math.sin(a) * s * G.R0.z * 0.98); f.push(g); } parts.push([K.merge(f), M('#c4231f', { roughness: 0.28, raw: 1 }), false]); }
    for (const [g, m, sh] of parts) { const im = new THREE.InstancedMesh(g, m, L.length); L.forEach((t, i) => { o.position.set(t.x, 0, t.z); o.rotation.set(0, t.rot || i * 2.1, 0); o.scale.set(t.s, t.s * (0.95 + (i % 5) * 0.05), t.s); o.updateMatrix(); im.setMatrixAt(i, o.matrix); if (m.map) im.setColorAt(i, pink ? col.setRGB(1.25, 1.02 + (i % 3) * 0.07, 1.08) : col.setHSL(0.2 + (i * 7 % 5) * 0.018, 0.35, 0.72 + (i % 4) * 0.06)); }); im.castShadow = sh; im.receiveShadow = true; im.frustumCulled = false; root.add(im); }
  }
  list.length = 0;
}
export function bush(p, x, y, z, rx, ry = rx, rz = rx, { n = 70, size = 0.4, color = '#e6efcf', tex = 'leaf', seed } = {}) { const C = new Cards(seed ?? Math.abs(Math.round(x * 131 + z * 977 + y * 31)) + 3), c = V(0, 0, 0); C.blob(c, V(rx, ry, rz), n, size); const m = mesh(C.geo(), leafMat(tex, color), x, y, z); p.add(m); return m; }
const cup = new Map();
export function bloomGeo(cell, r, sg = LITE ? 3 : 4) { const k = cell + '|' + r + '|' + sg; if (!cup.has(k)) { const g = new THREE.PlaneGeometry(2 * r, 2 * r, sg, sg), p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) { const d = Math.hypot(p.getX(i), p.getY(i)) / r; p.setZ(i, r * 0.3 * d * d); u.setX(i, (cell + u.getX(i)) / 4); } g.computeVertexNormals(); cup.set(k, g); } return cup.get(k); }
export const bloom = (col, x, y, z, r = 0.07, cell = 2) => { const q = mesh(bloomGeo(cell, r), leafMat('flowers', col, true), x, y, z, -0.55 + Math.sin(x * 40) * 0.3, Math.sin(z * 30 + x * 11) * 0.5, x * 9); q.castShadow = false; return q; };
