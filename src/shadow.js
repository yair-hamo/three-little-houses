// צל בשתי שכבות: העולם הקבוע נשמר מוכן, ובכל תמונה מצוירים מעליו רק מי שזזים. כך הצל חלק גם במחשב חלש
import * as THREE from 'three';
const PARTS = ['front', 'back', 'left', 'right', 'roof', 'L1', 'L2', 'L3', 'doors', 'door'];
{ // הצל נמוג לאט בקצה הטווח במקום להיחתך
  const C = THREE.ShaderChunk, a = 'return mix( 1.0, shadow, shadowIntensity );'; if (!C.shadowmap_pars_fragment.includes(a)) throw Error('shadow chunk');
  C.shadowmap_pars_fragment = C.shadowmap_pars_fragment.replace(a, 'vec2 eg = abs( shadowCoord.xy - 0.5 ) * 2.0; return mix( 1.0, shadow, shadowIntensity * ( 1.0 - smoothstep( 0.78, 0.98, max( eg.x, eg.y ) ) ) );');
}
export function initShadow(renderer, scene, sun, W, SL) {
  const SX = new THREE.Vector3(0, 1, 0).cross(SL).normalize(), SY = SL.clone().cross(SX), S = sun.shadow, SC = S.camera, map = renderer.shadowMap, base = map.render, clear = renderer.clear, gl = renderer.getContext();
  let A = null, B = null, size = 0, ext = 16, dirty = true, age = 99, list = [], built = 0, sig = 0, seen = -1; const at = new THREE.Vector3(1e6, 0, 0), stats = { statics: 0, moving: 0, list: 0 };
  const girls = () => W.girls.map(c => c.root), shown = o => { for (; o; o = o.parent) if (!o.visible) return false; return true; };
  const build = () => { const g = new Set(girls()), old = new Map(list.map(q => [q.o, q])); list = []; (function go(o) { if (g.has(o) || o.isSprite) return; if (o.userData.dyn && o !== scene) list.push(old.get(o) || { o, big: castR(o), m: new Float32Array(o.matrixWorld.elements), still: 99, on: false }); for (const c of o.children) go(c); })(scene); stats.list = list.length; };
  // גודל מטיל הצל. חפצים זעירים שזזים (פרפרים, נצנצים) לא מטילים צל
  function castR(o) { const b = new THREE.Box3(), t = new THREE.Box3(); o.traverse(c => { if (!c.isMesh || !c.castShadow || !c.geometry) return; c.geometry.boundingBox || c.geometry.computeBoundingBox(); b.union(t.copy(c.geometry.boundingBox).applyMatrix4(c.matrixWorld)); }); return b.isEmpty() ? 0 : b.min.distanceTo(b.max); }
  const track = p => { // מי זז מאז התמונה הקודמת
    if (--built < 0) { built = 90; build(); } let s = scene.children.length + (W.inside ? W.inside.ox * 7 + 1000 : 0), R = ext * 1.2;
    for (const q of list) { const e = q.o.matrixWorld.elements, m = q.m; if (q.o.visible) s += 0.13; if (Math.abs(e[12] - p.x) > R || Math.abs(e[14] - p.z) > R) continue; let ch = false; for (let i = 0; i < 15; i++) if (Math.abs(e[i] - m[i]) > 0.0006) { ch = true; break; } if (ch) { m.set(e); q.still = 0; if (!q.on) { q.on = true; dirty = true; } } else if (q.on && ++q.still > 45) { q.on = false; dirty = true; } }
    for (const h of W.houses) if (h.near) s += 3.7 + h.ox; if (Math.abs(s - sig) > 0.01) { sig = s; dirty = true; }
  };
  const withWhole = fn => { // לצורך הצל הבית תמיד שלם, גם כשקיר מוסתר מהמצלמה
    const h = W.inside, un = []; const set = (o, v) => { if (o && o.visible !== v) { o.visible = v; un.push(() => (o.visible = !v)); } };
    if (h) { for (const k of PARTS) set(h.parts[k], true); set(h.parts.cut, false); for (const d of h.dividers || []) set(d.g, true); for (const w of h.walls || []) if (w.g.scale.y < 0.99) { const y = w.g.scale.y; w.g.scale.y = 1; w.g.updateMatrixWorld(true); un.push(() => { w.g.scale.y = y; w.g.updateMatrixWorld(true); }); } }
    for (const q of list) if (q.on) set(q.o, false); for (const g of girls()) set(g, false); fn(); while (un.length) un.pop()();
  };
  const holder = { visible: true, layers: scene.layers, children: [] };
  map.render = function (lights, sc, cam) {
    if (sc !== scene || !lights.includes(sun) || !size) return; if (seen === W.fr) return; seen = W.fr; const p = W.shadowAt; track(p); age++;
    if (Math.hypot(p.x - at.x, p.z - at.z) > ext * 0.2 || Math.abs(p.y - at.y) > 1.6) { dirty = true; age = Math.max(age, 12); }
    if (!A) { const o = { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }; A = new THREE.WebGLRenderTarget(size, size, o); B = new THREE.WebGLRenderTarget(size, size, o); age = 99; dirty = true; }
    if (dirty && age >= 12) {
      dirty = false; age = 0; stats.statics++; at.copy(p); const q = ext * 2 / size, sn = (v, s) => v.clone().multiplyScalar(Math.round(p.dot(v) / s) * s); sun.target.position.copy(sn(SX, q)).add(sn(SY, q)).add(sn(SL, 1)); sun.position.copy(sun.target.position).addScaledVector(SL, 61.3); sun.updateMatrixWorld(); sun.target.updateMatrixWorld();
      S.map = A; S.needsUpdate = true; withWhole(() => base.call(map, [sun], scene, cam));
    }
    const near = size > 2048 ? 12 : 6.5, on = new Set(list.filter(q => q.on && q.big > 0.45 && Math.hypot(q.m[12] - p.x, q.m[14] - p.z) < near + (q.big > 2 ? 9 : 0)).map(q => q.o)), top = o => { for (let u = o.parent; u; u = u.parent) if (on.has(u)) return false; return true; }; holder.children = girls().concat([...on].filter(top)).filter(shown); stats.moving = holder.children.length;
    S.map = B; S.needsUpdate = true; renderer.clear = () => { const st = renderer.state; st.bindFramebuffer(gl.READ_FRAMEBUFFER, renderer.properties.get(A).__webglFramebuffer); gl.blitFramebuffer(0, 0, size, size, 0, 0, size, size, gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT, gl.NEAREST); st.bindFramebuffer(gl.READ_FRAMEBUFFER, renderer.properties.get(B).__webglFramebuffer); };
    try { base.call(map, [sun], holder, cam); } finally { renderer.clear = clear; }
  };
  return { stats, dbg: () => ({ holder, list }), set(n, e) { ext = e; dirty = true; age = 99; if (n !== size) { A?.dispose(); B?.dispose(); A = B = null; S.map = null; size = n; S.mapSize.set(n, n); } S.radius = Math.min(2.6, 0.042 / (e * 2 / n)); SC.left = SC.bottom = -e; SC.right = SC.top = e; SC.updateProjectionMatrix(); } };
}
