// אביזרים משותפים: אח, אוכל, ספרים, עצים ופרחים
import * as THREE from 'three';
import * as K from './kit.js';
import { W, every, interact, movable, fx, snd } from './engine.js';
import { ZB } from './house.js';
import { Cards, leafMat, barkMat } from './nature.js';
const { M, V, mesh, grp, box, rbox, cyl, ball, torus, lathe, tube, extrude, WHITE, GOLD, lerp, archPath } = K;

export function fireplace(h, lv, x, y, c, c2) {
  const p = h.part('L' + lv), z = ZB; const s = K.roundPath(-0.75, 0, 0.75, 1.25, 0, 0, 0.35, 0.35); s.holes.push(archPath(0, 0.001, 0.85, 0.85, THREE.Path));
  p.add(extrude(s, 0.5, M(c, { roughness: 0.6 }), x, y, z, 0.04), box(0.9, 0.9, 0.04, M('#6b4238'), x, y + 0.45, z + 0.06), rbox(1.7, 0.09, 0.62, 0.03, M(c2), x, y + 1.29, z + 0.3), rbox(1.3, 0.05, 0.4, 0.02, M(c2), x, y + 0.025, z + 0.65));
  for (let i = 0; i < 9; i++) { const a = Math.PI * i / 8; p.add(rbox(0.13, 0.17, 0.06, 0.02, M(i % 2 ? '#f5c9b4' : '#eaa890'), x + Math.cos(a) * 0.52, y + 0.42 + Math.sin(a) * 0.53, z + 0.5, 0, 0, a - Math.PI / 2)); }
  for (let i = 0; i < 3; i++) p.add(cyl(0.055, 0.055, 0.5, M('#8a5a3c'), x, y + 0.09 + (i === 2 ? 0.1 : 0), z + 0.25 + (i === 1 ? 0.12 : i === 2 ? 0.06 : 0), 0, 0.25 * (i - 1), Math.PI / 2));
  h.solid(x - 0.75, x + 0.75, z, z + 0.5, y, y + 1.33); const g = grp(p, x, y + 0.14, z + 0.32, true), fl = []; for (let i = 0; i < 6; i++) { const m = mesh(new THREE.ConeGeometry(0.09 + (i % 2) * 0.03, 0.42, 10), new THREE.MeshBasicMaterial({ color: ['#ff7a2d', '#ffb52d', '#ffe06b'][i % 3], transparent: true, opacity: 0.85 }), -0.2 + i * 0.08, 0.18, (i % 2) * 0.05); m.castShadow = false; const q = grp(g, 0, 0, 0, true); q.add(m); fl.push(q); }
  const L = { pos: h.pos(x, y + 0.5, z + 0.8), on: true, color: '#ff9a4d', flick: 1 }; W.lamps.push(L); every(() => { if (g.visible) fl.forEach((f, i) => (f.scale.y = 0.8 + 0.35 * Math.sin(W.time * (7 + i) + i * 2))); });
  interact({ pos: h.pos(x, y, z + 1.2), r: 1.1, label: () => (L.on ? 'לכבות את האח' : 'להדליק את האח'), act: () => { L.on = !L.on; g.visible = L.on; snd.play('click'); fx(L.on ? 'spark' : 'smoke', h.pos(x, y + 0.4, z + 0.5), 12, { size: 0.15, color: L.on ? '#ffb347' : '#dddddd' }); } });
}
export function foodObj(k) {
  const g = grp(null, 0, 0, 0, true);
  if (k === 'cupcake') { g.add(cyl(0.075, 0.055, 0.09, M('#f5b35f'), 0, 0.045, 0)); for (let i = 0; i < 3; i++) g.add(torus(0.055 - i * 0.017, 0.028, M('#ff9fc0'), 0, 0.105 + i * 0.032, 0, Math.PI / 2)); g.add(ball(0.025, M('#e23b4e', { roughness: 0.15 }), 0, 0.205, 0)); }
  if (k === 'apple') g.add(ball(0.075, M('#e8485a', { roughness: 0.2 }), 0, 0.068, 0, 1, 0.92, 1), cyl(0.006, 0.008, 0.05, M('#6b4a2e'), 0, 0.15, 0), ball(0.028, M('#6dbb5b'), 0.028, 0.155, 0, 1, 0.3, 0.6));
  if (k === 'cake') { g.add(cyl(0.2, 0.2, 0.02, WHITE(), 0, 0.01, 0), cyl(0.16, 0.16, 0.14, M('#fff0dc'), 0, 0.09, 0), cyl(0.165, 0.165, 0.045, M('#ff9fc0', { roughness: 0.3 }), 0, 0.165, 0)); for (let i = 0; i < 8; i++) { const a = i * 0.785; g.add(ball(0.024, M(i % 2 ? '#e23b4e' : '#ffffff', { roughness: 0.2 }), Math.cos(a) * 0.12, 0.2, Math.sin(a) * 0.12)); } g.add(cyl(0.009, 0.009, 0.09, M('#a9d3ee'), 0, 0.23, 0), ball(0.014, M('#ffd36e', { emissive: '#ffb030', emissiveIntensity: 2 }), 0, 0.285, 0, 1, 1.5, 1)); }
  return g;
}
export function food(h, k, x, y, z) {
  const g = foodObj(k), nm = { cupcake: 'הקאפקייק', apple: 'התפוח', cake: 'העוגה' }[k]; g.position.copy(h.pos(x, y, z)); W.scene.add(g); K.bake(g); const home = g.position.clone();
  return movable(g, { r: 0.1, h: 0.2, name: nm, label: () => 'לאכול את ' + nm, act: m => { fx('spark', g.position, 10, { size: 0.09, color: '#ffc27a' }); fx('heart', g.position, 5); snd.play('pop'); W.me.cheer = 0.8; W.say(W.me, ['יאמי!', 'טעים!', 'ממממ...'][Math.random() * 3 | 0]); m.eaten = true; g.visible = false; m.it.on = false; setTimeout(() => { m.eaten = false; g.visible = true; g.position.copy(home); m.it.on = true; m.sync(); }, 15000); } });
}
export function books(h, x, y, z) { const g = grp(null, 0, 0, 0, true); ['#e8587c', '#5fa9d8', '#ffc84a', '#74c08a'].forEach((c, i) => { g.add(rbox(0.3, 0.05, 0.22, 0.01, M(c), 0, 0.027 + i * 0.053, 0, 0, i * 0.35 - 0.4), box(0.285, 0.036, 0.21, M('#fffbe9'), 0.012, 0.027 + i * 0.053, 0.004, 0, i * 0.35 - 0.4)); }); g.position.copy(h.pos(x, y, z)); W.scene.add(g); K.bake(g); return movable(g, { r: 0.17, h: 0.22, name: 'הספרים' }); }

// העץ של אורי: צמרת עגולה עם ספירלה ושיער קוצני - מעלים אמיתיים
export function oriTree(p, x, z, s, c1, c2, lean = 0) {
  const g = grp(p, x, 0, z); g.scale.setScalar(s); const tx = lean * 1.2, C = new Cards(Math.round(x * 17 + z * 31) + 400), cen = V(tx, 3.1, 0), soft = c => '#' + new THREE.Color(c).lerp(new THREE.Color('#ffffff'), 0.25).getHexString();
  g.add(mesh(K.taper([V(0, -0.1, 0), V(lean * 0.3, 1, 0), V(tx, 3.2, 0)], t => 0.18 - t * 0.1 + 0.4 * Math.max(0, 0.12 - t), 14), barkMat())); C.blob(cen, V(1.05, 1.1, 0.98), 330, 0.46); g.add(mesh(C.geo(), leafMat(c1 === '#63bf6a' ? 'leaf' : 'blossom', soft(c1))));
  const S = new Cards(77), q = new Cards(78); for (let i = 0; i < 70; i++) { const t = i / 70, a = t * 12.4, r = 0.05 + t * 0.62, X = Math.cos(a) * r, Y = Math.sin(a) * r; S.add(V(tx + X, 3.1 + Y, 1.12 * Math.sqrt(Math.max(0, 1 - X * X - Y * Y / 1.1))), V(X * 0.4, 0.3, 1).normalize(), 0.17, 1.1, V(0, 0, 1), 0.3); }
  for (let r = 0; r < 3; r++) for (let i = 0; i < 9 - r * 2; i++) { const n = 9 - r * 2, a = i / n * 6.283 + r, b = 0.75 - r * 0.28, L = 1.1 + (i % 3) * 0.22 + r * 0.15; for (let k = 0; k < 9; k++) { const t = k / 9, e = b * (1 + 0.4 * Math.min(1, t * 2)); ((i + r) % 2 ? q : S).add(V(tx + Math.cos(a) * e, 3.65 + r * 0.25 + t * L, Math.sin(a) * e), V(Math.cos(a), 0.4, Math.sin(a)).normalize(), 0.42 * (1 - t) + 0.12, 0.75 + t * 0.4, V(Math.cos(a), 0.2, Math.sin(a)), 0.8); } }
  g.add(mesh(S.geo(), leafMat('blossom', soft(c2))), mesh(q.geo(), leafMat(c1 === '#63bf6a' ? 'leaf' : 'blossom', soft(c1))));
}
