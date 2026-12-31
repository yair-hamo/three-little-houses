// בנאי בתים + רהיטים. כל מה שכאן בקואורדינטות מקומיות של הבית (y=0 זה הרצפה)
import * as THREE from 'three';
import * as K from './kit.js';
import { W, every, tween, ease, back, solid, plat, ramp, interact, movable, fx, snd } from './engine.js';
import { bush, bloom } from './nature.js';
const { M, V, mesh, grp, box, rbox, cyl, ball, torus, lathe, tube, extrude, panel, put, WHITE, GOLD, CHROME, PORCELAIN, glassMat, waterMat, lerp, rnd } = K;

export const FY = 0.2, LH = 3.1, ZB = -4.5, ZF = 4.5;

export class House {
  constructor(id, ox, hw, levels, name) {
    Object.assign(this, { id, ox, hw, levels, name }); this.g = grp(W.scene, ox, FY, 0, true); this.g.name = id;
    this.parts = {}; this.dividers = []; this.tops = []; W.houses.push(this);
  }
  part(n) { if (n?.isGroup) return n; return this.parts[n] ??= grp(this.g, 0, 0, 0, true); }
  solid(x0, x1, z0, z1, y0, y1, o) { return solid(this.ox + x0, this.ox + x1, z0, z1, FY + y0, FY + y1, this.isWall ? { ...o, wall: 1 } : o); }
  pos(x, y, z) { return V(this.ox + x, FY + y, z); }
  // רצפה עם פתח למדרגות
  floor(lv, y, mat, ceilMat, hole) {
    { const f = this.part('far'); f.visible = false; f.add(panel(this.hw * 2 - 0.02, ZF - ZB - 0.02, mat, 0, y + 0.002, 0, -Math.PI / 2)); if (y > 0) f.add(box(this.hw * 2 - 0.02, 0.2, ZF - ZB - 0.02, M('#f6e4d2'), 0, y - 0.105, 0)); }
    const p = this.part('L' + lv), { hw } = this, edge = M('#f6e4d2');
    const R = hole ? [[-hw, hole[0], ZB, ZF], [hole[1], hw, ZB, ZF], [hole[0], hole[1], hole[3], ZF]].filter(r => r[1] - r[0] > 0.02) : [[-hw, hw, ZB, ZF]];
    for (const [a, b, c, d] of R) {
      plat(this.ox + a, this.ox + b, c, d, FY + y);
      const w = b - a, dd = d - c, cx = (a + b) / 2, cz = (c + d) / 2;
      const t = panel(w, dd, mat, cx, y + 0.002, cz, -Math.PI / 2); const u = t.geometry.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) + a, u.getY(i) - d); p.add(t);
      p.add(box(w, 0.2, dd, edge, cx, y - 0.1 - 0.001, cz)); if (ceilMat) p.add(panel(w, dd, ceilMat, cx, y - 0.205, cz, Math.PI / 2));
    }
  }
  // קיר לרוחב הבית
  wallZ(part, shape, z, th, mat, holes = []) { for (const h of holes) shape.holes.push(h); this.part(part).add(extrude(shape, th, mat, 0, 0, z, 0)); }
  paper(part, x0, y0, x1, y1, mat, holes = [], z = ZB + 0.012, face = 0) {
    const s = K.rectPath(x0, y0, x1, y1); s.holes.push(...holes); const m = mesh(new THREE.ShapeGeometry(s, 20), mat, 0, 0, z, 0, face, 0); m.castShadow = false; this.part(part).add(m);
    if (!face) this.part(part).add(box(x1 - x0 - 0.014, 0.13, 0.055, WHITE(), (x0 + x1) / 2, y0 + 0.065, z + 0.005), box(x1 - x0 - 0.014, 0.06, 0.06, WHITE(), (x0 + x1) / 2, y1 - 0.03, z + 0.005));
  }
  // קיר צד. holes במרחב (z,y)
  sideWall(side, y0, y1, outer, holes = () => [], papers = []) {
    const p = this.part(side < 0 ? 'left' : 'right'), x = side * this.hw, th = 0.2;
    const s = K.rectPath(ZB, y0, ZF, y1); s.holes.push(...holes());
    p.add(mesh(new THREE.ExtrudeGeometry(s, { depth: th, bevelEnabled: false, curveSegments: 16 }), outer, side < 0 ? x : x + th, 0, 0, 0, -Math.PI / 2, 0));
    for (const [a, b, mat] of papers) { const q = K.rectPath(ZB, a, ZF, b); q.holes.push(...holes()); const m = mesh(new THREE.ShapeGeometry(q, 16), mat, x - side * 0.012, 0, 0, 0, -Math.PI / 2, 0); if (side < 0) { m.material = mat.clone(); } m.castShadow = false; p.add(m); }
  }
  divider(x, y0, h, openings, matL, matR, { arch = true } = {}) { // קיר פנימי; openings: [[z0,z1,h]]
    const g = grp(this.part('L' + (Math.round(y0 / LH) + 1)), 0, 0, 0, true), mk = () => { const s = K.rectPath(ZB, y0, ZF, y0 + h); for (const [a, b, oh, full] of openings) s.holes.push(full ? K.rectPath(a, y0 + 0.001, b, y0 + oh, THREE.Path) : K.roundPath(a, y0 + 0.001, b, y0 + oh, 0, 0, [(b - a) / 2 - 0.01, 0.55], [(b - a) / 2 - 0.01, 0.55], THREE.Path)); return s; };
    g.add(mesh(new THREE.ExtrudeGeometry(mk(), { depth: 0.16, bevelEnabled: false, curveSegments: 14 }), WHITE(), x + 0.08, 0, 0, 0, -Math.PI / 2, 0));
    const a = mesh(new THREE.ShapeGeometry(mk(), 14), matL, x - 0.085, 0, 0, 0, -Math.PI / 2, 0), bM = matR.clone(); const b = mesh(new THREE.ShapeGeometry(mk(), 14), bM, x + 0.085, 0, 0, 0, -Math.PI / 2, 0); a.castShadow = b.castShadow = false; g.add(a, b);
    this.isWall = 1; let z = ZB; for (const [a2, b2, oh] of [...openings, [ZF, ZF, 0]]) { if (a2 - z > 0.02) this.solid(x - 0.08, x + 0.08, z, a2, y0, y0 + h); if (oh && oh < h) this.solid(x - 0.08, x + 0.08, a2, b2, y0 + oh, y0 + h); z = b2; } this.isWall = 0;
    this.dividers.push({ g, x: this.ox + x, y0: FY + y0, y1: FY + y0 + h });
  }
  stairs(lv, xBase, xTop, y0, colors, z0 = ZB, z1 = ZB + 1.35) { // עולה שמאלה
    const p = this.part('L' + lv), n = 16, run = xBase - xTop, d = z1 - z0;
    ramp(this.ox + xTop, this.ox + xBase, z0, z1, FY + y0 + LH, FY + y0);
    this.solid(xTop, xBase - 0.75, z1 - 0.03, z1 + 0.05, y0, y0 + LH + 0.6, { wall: 1 });
    for (let i = 0; i < 6; i++) (W.camAvoid ??= []).push({ on: true, x0: this.ox + xBase - (i + 1) * run / 6, x1: this.ox + xBase - i * run / 6, z0: z0 - 0.3, z1, y0: FY + y0, y1: FY + y0 + (i + 1) * LH / 6 });
    for (let i = 0; i < n; i++) { const h = (i + 1) * LH / n, x = xBase - (i + 0.5) * run / n; p.add(rbox(run / n + 0.05, 0.07, d, 0.02, M(colors[i % colors.length]), x, y0 + h - 0.035, (z0 + z1) / 2), box(run / n, LH / n, d - 0.06, WHITE(), x, y0 + h - 0.07 - LH / n / 2 + 0.03, (z0 + z1) / 2)); }
    p.add(mesh(new THREE.ExtrudeGeometry((() => { const s = new THREE.Shape(); s.moveTo(xBase, y0); s.lineTo(xTop, y0 + LH); s.lineTo(xTop, y0 + LH - 0.34); s.lineTo(xBase - 0.34, y0); s.closePath(); return s; })(), { depth: 0.06, bevelEnabled: false }), WHITE(), 0, 0, z1 - 0.05));
    this.rail(lv, [[xBase - 0.1, y0 + 0.2, z1], [xTop, y0 + LH, z1]], 9);
  }
  rail(lv, pts, n, solidIt) {
    const p = this.part('L' + lv), a = V(...pts[0]), b = V(...pts[1]), H = 0.82, gold = M('#e6b27a', { roughness: 0.5 });
    for (let i = 0; i <= n; i++) { const q = a.clone().lerp(b, i / n); p.add(lathe([[0.03, 0], [0.018, 0.1], [0.034, 0.3], [0.016, 0.45], [0.03, 0.62], [0.018, H]], WHITE(), q.x, q.y, q.z, 10)); if (i === 0 || i === n) p.add(cyl(0.045, 0.05, H + 0.06, gold, q.x, q.y + H / 2, q.z), ball(0.07, gold, q.x, q.y + H + 0.08, q.z)); }
    p.add(tube([[a.x, a.y + H, a.z], [(a.x + b.x) / 2, (a.y + b.y) / 2 + H, (a.z + b.z) / 2], [b.x, b.y + H, b.z]], 0.042, gold, 8, 8));
    if (solidIt) this.solid(Math.min(a.x, b.x) - 0.04, Math.max(a.x, b.x) + 0.04, Math.min(a.z, b.z) - 0.04, Math.max(a.z, b.z) + 0.04, a.y, a.y + H + 0.1);
  }
  outerSolids(h, doorX, doorW, rightDoor) {
    const { hw } = this, zf = ZF; this.isWall = 1;
    this.solid(-hw - 0.2, hw + 0.2, ZB - 0.2, ZB, -0.2, h);
    this.solid(-hw - 0.2, -hw, ZB, zf, -0.2, h);
    if (!rightDoor) this.solid(hw, hw + 0.2, ZB, zf, -0.2, h);
    else { const [a, b, y, oh] = rightDoor; this.solid(hw, hw + 0.2, ZB, a, -0.2, h); this.solid(hw, hw + 0.2, b, zf, -0.2, h); this.solid(hw, hw + 0.2, a, b, -0.2, y); this.solid(hw, hw + 0.2, a, b, y + oh, h); }
    this.solid(-hw - 0.2, doorX - doorW / 2, zf, zf + 0.2, -0.2, h); this.solid(doorX + doorW / 2, hw + 0.2, zf, zf + 0.2, -0.2, h); this.solid(doorX - doorW / 2, doorX + doorW / 2, zf, zf + 0.2, 2.5, h); this.isWall = 0;
  }
  // מערכת צירים מסובבת לרהיטים (כפולות של 90 מעלות)
  at(x, y, z, ry) {
    const c = Math.round(Math.cos(ry)), s = Math.round(Math.sin(ry)), self = this, gs = {}, T = (a, b) => [x + a * c + b * s, z - a * s + b * c];
    return { ry, ox: this.ox, part: n => gs[n] ??= (() => { const g = grp(self.part(n), x, y, z, true); g.rotation.y = ry; return g; })(), pos: (a, b, d) => { const [X, Z] = T(a, d); return self.pos(X, y + b, Z); }, solid: (a0, a1, b0, b1, y0, y1, o) => { const p = T(a0, b0), q = T(a1, b1); return self.solid(Math.min(p[0], q[0]), Math.max(p[0], q[0]), Math.min(p[1], q[1]), Math.max(p[1], q[1]), y + y0, y + y1, o); } };
  }
  // קיר בודד עם פתחים וחלונות, ששוקע לרצפה כשהוא מסתיר. axis 'x' = קיר שעומד על x קבוע
  wall(axis, c, a, b, h, mN, mP, openings = [], th = 0.16) {
    const g = grp(this.g, axis === 'x' ? c : 0, 0, axis === 'x' ? 0 : c, true), mk = () => { const s = K.rectPath(a, 0, b, h); for (const o of openings) s.holes.push(o.y ? K.rectPath(o.a, o.y, o.b, o.h, THREE.Path) : o.sq ? K.rectPath(o.a, 0.001, o.b, o.h, THREE.Path) : K.archPath((o.a + o.b) / 2, 0.001, o.b - o.a, o.h, THREE.Path)); return s; };
    const inn = grp(g, 0, 0, 0); if (axis === 'x') inn.rotation.y = -Math.PI / 2; // מקומי: x=אורך, z=-כיוון x
    const core = mesh(new THREE.ExtrudeGeometry(mk(), { depth: th, bevelEnabled: false, curveSegments: 14 }), WHITE(), 0, 0, -th / 2); inn.add(core);
    const f1 = mesh(new THREE.ShapeGeometry(mk(), 14), axis === 'x' ? mN : mP, 0, 0, th / 2 + 0.006), bk = (axis === 'x' ? mP : mN).clone(); const f2 = mesh(new THREE.ShapeGeometry(mk(), 14), bk, 0, 0, -th / 2 - 0.006); f1.castShadow = f2.castShadow = false; inn.add(f1, f2);
    this.isWall = 1; let p = a; for (const o of [...openings.filter(o => !o.y), { a: b, b, h: 0 }]) { const S = (u0, u1, y0, y1) => u1 - u0 > 0.02 && (axis === 'x' ? this.solid(c - th / 2, c + th / 2, u0, u1, y0, y1) : this.solid(u0, u1, c - th / 2, c + th / 2, y0, y1)); S(p, o.a, -0.2, h); if (o.h) S(o.a, o.b, o.h, h); p = o.b; if (o.h) for (const z of [-1, 1]) inn.add(o.sq ? rbox(o.b - o.a + 0.2, 0.1, 0.03, 0.01, WHITE(), (o.a + o.b) / 2, o.h + 0.05, z * (th / 2 + 0.015)) : (() => { const s = K.archFrame((o.a + o.b) / 2, 0, o.b - o.a - 0.02, o.h, 0.085); return extrude(s, 0.05, WHITE(), 0, 0, z > 0 ? th / 2 : -th / 2 - 0.05, 0.01); })()); }
    this.isWall = 0; for (const o of openings.filter(o => o.y)) { const w = windowUnit(o.b - o.a, o.h - o.y, { shutters: o.shutters, flowers: o.flowers, depth: th + 0.08 }); w.position.set((o.a + o.b) / 2, o.y, 0); if (o.flip) w.rotation.y = Math.PI; inn.add(w); }
    for (const z of [-1, 1]) { let q = a; for (const o of [...openings.filter(o => !o.y), { a: b, b }]) { if (o.a - q > 0.05) inn.add(box(o.a - q, 0.13, 0.03, WHITE(), (q + o.a) / 2, 0.065, z * (th / 2 + 0.015))); q = o.b; } }
    this.walls ??= []; this.walls.push({ g, axis, c: axis === 'x' ? this.ox + c : c, a: axis === 'x' ? a : this.ox + a, b: axis === 'x' ? b : this.ox + b }); return g;
  }
  finish() { K.bake(this.g); }
}

// ================= חלקים =================
export function windowUnit(w, h, { arched = 0, round = 0, frame = '#ffffff', shutters, flowers, sill = true, depth = 0.26 } = {}) {
  const g = new THREE.Group(), fm = M(frame, { roughness: 0.5 }), b = 0.09;
  const outer = round ? (() => { const s = new THREE.Shape(); s.absarc(0, h / 2, w / 2 + b, 0, 7); return s; })() : arched ? K.archPath(0, -b, w + 2 * b, h + 2 * b) : K.rectPath(-w / 2 - b, -b, w / 2 + b, h + b);
  outer.holes.push(round ? K.circlePath(0, h / 2, w / 2 - 0.02) : arched ? K.archPath(0, 0.02, w - 0.04, h - 0.04, THREE.Path) : K.rectPath(-w / 2 + 0.02, 0.02, w / 2 - 0.02, h - 0.02, THREE.Path));
  g.add(extrude(outer, depth, fm, 0, 0, -depth / 2, 0.02));
  g.add(box(0.05, h, 0.05, fm, 0, h / 2, 0), box(w, 0.05, 0.05, fm, 0, h * (arched ? 0.45 : 0.5), 0));
  const gs = round ? K.circlePath(0, h / 2, w / 2, THREE.Shape) : arched ? K.archPath(0, 0, w, h) : K.rectPath(-w / 2, 0, w / 2, h); const gl = mesh(new THREE.ShapeGeometry(gs, 20), glassMat, 0, 0, 0); gl.castShadow = gl.receiveShadow = false; g.add(gl);
  if (sill && !round) g.add(rbox(w + 0.36, 0.08, 0.3, 0.03, fm, 0, -b - 0.02, 0.1));
  if (shutters) for (const s of [-1, 1]) { const x = s * (w / 2 + b + 0.24); g.add(rbox(0.4, h + 0.12, 0.06, 0.03, M(shutters), x, h / 2, depth / 2)); for (let i = 0; i < 6; i++) g.add(box(0.28, 0.04, 0.03, M(shutters), x, h * (i + 0.7) / 6.4, depth / 2 + 0.035, 0.5)); g.add(mesh(new THREE.ShapeGeometry(K.heartShape(0.13)), WHITE(), x, h * 0.93, depth / 2 + 0.034)); }
  if (flowers) { g.add(rbox(w + 0.1, 0.24, 0.26, 0.04, M('#c98a5b'), 0, -b - 0.16, 0.3)); for (let i = 0; i < 12; i++) { const x = lerp(-w / 2, w / 2, (i + 0.5) / 12), y = rnd(0.02, 0.16), z = 0.3 + rnd(-0.08, 0.12); g.add(bush(g, x, -b, z, 0.1, 0.12, 0.1, { n: 5, size: 0.22, seed: i + 5 }), flower(flowers[i % flowers.length], x, y - b, z, 0.075)); } }
  return g;
}
export const flower = (col, x, y, z, r = 0.07) => bloom(col, x, y, z, r * 1.25);

export function door(h, part, { x, y, z, w, hh, color, trim = '#ffffff', name = 'הדלת', arched = true, back: bk, onOpen, solidIt = true, dir = -1, th = 0.09, knob = 1, panels = true }) {
  const P = h.part(part), fr = K.archFrame(0, 0, w, hh, 0.13);
  P.add(extrude(fr, 0.29, M(trim, { roughness: 0.5 }), x, y, z - 0.145, 0.025));
  const pv = grp(P, x + dir * w / 2, y, z, true), dm = M(color, { roughness: 0.45 });
  const s = arched ? K.archPath(-dir * w / 2, 0.02, w - 0.03, hh - 0.04) : K.rectPath(-dir * w / 2 - w / 2 + 0.015, 0.02, -dir * w / 2 + w / 2 - 0.015, hh - 0.03);
  pv.add(extrude(s, th, dm, 0, 0, -th / 2, 0.02));
  if (panels) for (const zz of [-1, 1]) for (const [py, ph] of [[0.16, hh * 0.32], [hh * 0.32 + 0.3, hh * 0.3]]) { const f = K.roundPath(-w * 0.33, py, w * 0.33, py + ph, 0.06, 0.06, arched && py > 0.3 ? w * 0.3 : 0.06, arched && py > 0.3 ? w * 0.3 : 0.06), i = K.roundPath(-w * 0.33 + 0.05, py + 0.05, w * 0.33 - 0.05, py + ph - 0.05, 0.05, 0.05, arched && py > 0.3 ? w * 0.26 : 0.05, arched && py > 0.3 ? w * 0.26 : 0.05, THREE.Path); f.holes.push(i); pv.add(extrude(f, 0.03, dm, -dir * w / 2, 0, zz > 0 ? th / 2 - 0.005 : -th / 2 - 0.025, 0.008)); }
  for (const zz of [-1, 1]) { pv.add(ball(0.055 * knob, GOLD(), -dir * (w - 0.17), hh * 0.44, zz * (th / 2 + 0.06)), cyl(0.02, 0.03, 0.06, GOLD(), -dir * (w - 0.17), hh * 0.44, zz * (th / 2 + 0.02), Math.PI / 2)); }
  const sol = solidIt ? h.solid(x - w / 2, x + w / 2, z - 0.1, z + 0.1, y, y + hh) : null;
  const it = { open: false }; let a = 0;
  it.set = v => { if (it.open === v) return; it.open = v; snd.play('door'); if (sol) sol.on = !v; const a0 = a, a1 = v ? dir * -1.85 * (bk ? 1 : -1) * -1 : 0; tween(0.55, t => { a = lerp(a0, a1, ease(t)); pv.rotation.y = a; }); onOpen?.(v); };
  Object.assign(it, interact({ pos: h.pos(x, y, z), obj: pv, r: 1.7, label: () => (it.open ? 'לסגור את ' : 'לפתוח את ') + name, act: () => it.set(!it.open) }));
  pv.userData.it = it; W.its[W.its.length - 1] = it; return it;
}

export function lamp(h, lv, { x, y, z, ceil, len, color = '#ffd98a', style = 'cone', on = true }) {
  const P = h.part('L' + lv), yy = ceil - len, bulb = new THREE.MeshStandardMaterial({ color: '#fff6d8', emissive: '#ffcf70', emissiveIntensity: 0 });
  P.add(cyl(0.012, 0.012, len, M('#7a5b48'), x, ceil - len / 2, z), cyl(0.09, 0.09, 0.03, GOLD(), x, ceil - 0.015, z));
  if (style === 'cone') P.add(mesh(new THREE.CylinderGeometry(0.06, 0.4, 0.4, 32, 1, true), M(color, { side: THREE.DoubleSide, roughness: 0.4 }), x, yy, z), torus(0.4, 0.018, GOLD(), x, yy - 0.2, z, Math.PI / 2));
  else { P.add(ball(0.2, M(color, { side: THREE.DoubleSide }), x, yy + 0.05, z, 1, 0.7, 1)); for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283, c = ['#ff9fb8', '#ffd36e', '#9ee0b8', '#a9c8ff'][i % 4]; const p = ball(0.15, M(c), x + Math.cos(a) * 0.24, yy - 0.08, z + Math.sin(a) * 0.24, 0.55, 1.25, 0.75, 14); p.rotation.y = -a; P.add(p); } }
  P.add(ball(0.1, bulb, x, yy - 0.2, z));
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: K.glowTex(), color: '#ffcf80', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); glow.position.set(x, yy - 0.2, z); glow.scale.setScalar(1.5); P.add(glow); (W.glows ??= []).push(glow.material);
  const L = { pos: h.pos(x, yy - 0.35, z), on, color: '#ffc878' }; W.lamps.push(L);
  const hit = grp(P, x, yy - 0.05, z, true); hit.add(mesh(new THREE.SphereGeometry(0.42, 8, 6), new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, depthWrite: false }))); hit.children[0].castShadow = false;
  const ap = () => { bulb.emissiveIntensity = L.on ? 2.6 : 0; glow.visible = L.on; }; ap();
  interact({ pos: h.pos(x, y, z), obj: hit, r: 1.0, prio: -0.5, label: () => (L.on ? 'לכבות את המנורה' : 'להדליק את המנורה'), act: () => { L.on = !L.on; snd.play('click'); ap(); } }); return L;
}

export function faucet(h, P, x, y, z, { s = 1, drop = 0.3, name = 'הברז', cold = true } = {}) {
  P.add(tube([[x, y, z], [x, y + 0.2 * s, z], [x, y + 0.31 * s, z + 0.05 * s], [x, y + 0.31 * s, z + 0.15 * s], [x, y + 0.23 * s, z + 0.18 * s]], 0.022 * s, CHROME(), 24, 10), cyl(0.04 * s, 0.05 * s, 0.04 * s, CHROME(), x, y + 0.02 * s, z));
  for (const q of [-1, 1]) { P.add(cyl(0.02 * s, 0.025 * s, 0.07 * s, CHROME(), x + q * 0.13 * s, y + 0.035 * s, z)); for (const r of [0, Math.PI / 2]) P.add(box(0.1 * s, 0.018 * s, 0.022 * s, CHROME(), x + q * 0.13 * s, y + 0.08 * s, z, 0, r)); P.add(ball(0.014 * s, M(q < 0 ? '#ff7a7a' : '#6fb7ff'), x + q * 0.13 * s, y + 0.095 * s, z)); }
  const st = grp(P, x, y + 0.23 * s, z + 0.18 * s, true); const w = cyl(0.014 * s, 0.02 * s, drop, waterMat, 0, -drop / 2, 0); w.castShadow = false; st.add(w); st.visible = false;
  const f = { on: false }; let t = 0;
  every(dt => { if (!f.on) return; st.scale.x = st.scale.z = 1 + Math.sin(W.time * 30) * 0.12; if ((t -= dt) < 0) { t = 0.12; fx('drop', h.pos(x, y + 0.23 * s - drop, z + 0.18 * s), 1, { size: 0.05, spread: 0.06, life: 0.35, speed: 0.6 }); if (W.me && W.me.root.position.distanceTo(h.pos(x, y, z)) < 5 && Math.random() < 0.25) snd.play('water'); } });
  f.toggle = v => { f.on = v ?? !f.on; st.visible = f.on; snd.play('click'); }; return f;
}

export function heartKnob(P, x, y, z, s = 0.05, c = '#e8587c') { P.add(extrude(K.heartShape(s), 0.03, M(c, { roughness: 0.3 }), x, y, z, 0.006)); }

// ארון עם דלתות שנפתחות ומשהו בפנים
export function cabinet(h, lv, { x, y, z = ZB, w, hh, d, color, doorColor, cols = 2, drawers = 0, name = 'הארון', inside, knob = 'gold', solidIt = true, legs = 0, part, top }) {
  const P = h.part(part || 'L' + lv), m = M(color, { roughness: 0.5 }), dm = M(doorColor || color, { roughness: 0.45 }), t = 0.04, y0 = y + legs, H = hh - legs, zc = z + d / 2, dh = drawers ? 0.2 : 0, X0 = x - w / 2;
  P.add(box(t, H, d, m, X0 + t / 2, y0 + H / 2, zc), box(t, H, d, m, x + w / 2 - t / 2, y0 + H / 2, zc), box(w, t, d, m, x, y0 + t / 2, zc), rbox(w + 0.08, 0.06, d + 0.06, 0.02, M(top || color, { roughness: 0.35 }), x, y0 + H, zc + 0.02), box(w - 0.014, H - 0.01, 0.03, M('#fff3df'), x, y0 + H / 2, z + 0.02), box(w - 0.06, 0.03, d - 0.08, m, x, y0 + (H + dh) / 2, zc));
  if (legs) for (const a of [-1, 1]) for (const b of [0.1, d - 0.1]) P.add(cyl(0.025, 0.02, legs - 0.06, GOLD(), x + a * (w / 2 - 0.12), y + legs / 2 + 0.03, z + b), ball(0.05, M('#6b5145'), x + a * (w / 2 - 0.12), y + 0.05, z + b));
  const n = cols, dw = w / n, drs = [], dl = [];
  if (drawers) for (let i = 0; i < n; i++) { const g = grp(P, X0 + (i + 0.5) * dw, y0 + t + dh / 2, z + d, true); g.add(rbox(dw - 0.03, dh - 0.02, 0.045, 0.015, dm, 0, 0, 0.01), box(dw - 0.1, 0.02, d * 0.7, WHITE(), 0, -dh / 2 + 0.03, -d * 0.35)); knob === 'heart' ? heartKnob(g, 0, 0, 0.03) : g.add(ball(0.03, GOLD(), 0, 0, 0.055)); dl.push(g); }
  for (let i = 0; i < n; i++) {
    const left = i % 2 === 0, hx = left ? X0 + i * dw : X0 + (i + 1) * dw, dir = left ? 1 : -1, H2 = H - t - dh - 0.05, g = grp(P, hx, y0 + t + dh + 0.01, z + d, true);
    g.add(rbox(dw - 0.02, H2, 0.045, 0.018, dm, dir * dw / 2, H2 / 2, 0.01)); const f = K.rectPath(-dw / 2 + 0.07, 0.08, dw / 2 - 0.07, H2 - 0.08); f.holes.push(K.rectPath(-dw / 2 + 0.1, 0.11, dw / 2 - 0.1, H2 - 0.11, THREE.Path)); if (dw > 0.3) g.add(extrude(f, 0.015, dm, dir * dw / 2, 0, 0.03, 0.003));
    knob === 'heart' ? heartKnob(g, dir * (dw - 0.1), H2 * 0.6, 0.035) : g.add(ball(0.032, GOLD(), dir * (dw - 0.09), H2 * 0.55, 0.06)); drs.push([g, dir]);
  }
  inside?.(P, y0 + t + dh, y0 + (H + dh) / 2 + 0.02, zc);
  if (solidIt) h.solid(X0, x + w / 2, z, z + d, y, y + hh);
  let open = false;
  const act = () => { open = !open; snd.play('door'); const o = open; tween(0.5, k => { const e = o ? ease(k) : 1 - ease(k); for (const [g, s] of drs) g.rotation.y = -s * 1.9 * e; for (const g of dl) g.position.z = z + d + 0.22 * e; }); };
  const it = interact({ pos: h.pos(x, Math.max(0, Math.floor(y / LH + 0.05) * LH), z + d + 0.2), r: 1.15, label: () => (open ? 'לסגור את ' : 'לפתוח את ') + name, act, obj: drs[0][0] }); for (const [g] of drs) g.userData.it = it; for (const g of dl) g.userData.it = it; return it;
}

export function bed(h, lv, { x, y, z = ZB + 0.1, w = 1.35, len = 2.3, frame, blanket, headArch = true, name = 'המיטה', pillow = '#ffffff' }) {
  const P = h.part('L' + lv), fm = M(frame, { roughness: 0.5 }); // ראש המיטה אל הקיר
  P.add(extrude(headArch ? K.roundPath(-w / 2 - 0.06, 0, w / 2 + 0.06, 1.25, 0, 0, [w / 2, 0.6], [w / 2, 0.6]) : K.roundPath(-w / 2 - 0.06, 0, w / 2 + 0.06, 1.1, 0, 0, 0.1, 0.1), 0.1, fm, x, y, z, 0.03));
  P.add(extrude(K.roundPath(-w / 2 - 0.06, 0, w / 2 + 0.06, 0.62, 0, 0, [w / 2, 0.2], [w / 2, 0.2]), 0.09, fm, x, y, z + len, 0.03), mesh(new THREE.ShapeGeometry(K.heartShape(0.24)), M('#ffffff', { roughness: 0.4 }), x, y + 0.95, z + 0.105));
  P.add(rbox(w, 0.22, len, 0.05, fm, x, y + 0.24, z + len / 2 + 0.05), rbox(w - 0.04, 0.2, len - 0.05, 0.09, M('#fffdf8', { roughness: 0.9 }), x, y + 0.42, z + len / 2 + 0.05));
  const bg = new THREE.BoxGeometry(w + 0.1, 0.16, len * 0.68, 14, 3, 14), p = bg.attributes.position; for (let i = 0; i < p.count; i++) { const a = p.getX(i), b = p.getZ(i), up = p.getY(i) > 0; p.setY(i, p.getY(i) + (up ? 0.022 * Math.sin(a * 6 + b * 3) + 0.02 * Math.sin(b * 7) : -0.12) - (Math.abs(a) > w / 2 - 0.02 ? 0.05 : 0)); } bg.computeVertexNormals(); const u = bg.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * 1.4, u.getY(i) * 1.6);
  P.add(mesh(bg, blanket, x, y + 0.52, z + len * 0.66 + 0.04), rbox(w + 0.12, 0.09, 0.3, 0.045, M('#ffffff', { roughness: 0.9 }), x, y + 0.58, z + len * 0.33));
  P.add(rbox(w * 0.72, 0.17, 0.42, 0.085, M(pillow, { roughness: 0.95 }), x, y + 0.6, z + 0.38, -0.25));
  h.solid(x - w / 2, x + w / 2, z, z + len, y, y + 0.55, { bounce: 6.2 }); h.solid(x - w / 2, x + w / 2, z, z + 0.1, y, y + 1.1);
  interact({ pos: h.pos(x, y, z + len / 2), r: 1.5, label: () => 'לישון', act: () => W.pose('lie', h.pos(x, y + 0.56, z + 1.72), h.ry || 0, true) });
}

export function chairObj(color, seat, { s = 1, heart } = {}) {
  const g = grp(null, 0, 0, 0, true), m = M(color, { roughness: 0.5 }), sy = 0.4 * s;
  g.add(rbox(0.42 * s, 0.05, 0.42 * s, 0.025, m, 0, sy, 0), rbox(0.37 * s, 0.05, 0.37 * s, 0.025, M(seat, { roughness: 0.95 }), 0, sy + 0.04, 0));
  for (const a of [-1, 1]) for (const b of [-1, 1]) g.add(cyl(0.022, 0.017, sy, m, a * 0.17 * s, sy / 2, b * 0.17 * s, b * 0.05, 0, -a * 0.05, 10));
  const b = K.roundPath(-0.21 * s, 0, 0.21 * s, 0.46 * s, 0.03, 0.03, 0.2 * s, 0.2 * s); const hp = K.heartShape(0.2 * s).getPoints(10).map(p => new THREE.Vector2(p.x, p.y + 0.27 * s)); b.holes.push(new THREE.Path(hp)); g.add(extrude(b, 0.045, m, 0, sy + 0.03, -0.21 * s, 0.012)); return g;
}
export function chair(h, x, y, z, ry, color, seat, name = 'הכיסא') {
  const g = chairObj(color, seat); g.position.copy(h.pos(x, y, z)); g.rotation.y = ry; W.scene.add(g); K.bake(g);
  return movable(g, { r: 0.23, h: 0.46, name, block: true, label: () => 'לשבת', act: m => W.pose('sit', g.position.clone().add(V(0, 0.46, 0)), g.rotation.y) });
}
export function table(h, lv, x, y, z, { r = 0.6, hh = 0.68, top = '#fff4e2', leg = '#e6a97a' } = {}) {
  h.part('L' + lv).add(cyl(r, r, 0.06, M(top, { roughness: 0.35 }), x, y + hh, z, 0, 0, 0, 48), torus(r, 0.032, M(leg), x, y + hh, z, Math.PI / 2), lathe([[0.3, 0], [0.28, 0.04], [0.08, 0.1], [0.05, 0.3], [0.09, 0.5], [0.16, hh]], M(leg), x, y, z)); h.solid(x - r * 0.8, x + r * 0.8, z - r * 0.8, z + r * 0.8, y, y + hh + 0.03);
}
export function rug(h, lv, x, y, z, w, d, tex, { round } = {}) {
  const P = h.part('L' + lv), m = M('#ffffff', { map: tex, roughness: 1 });
  if (round) { const g = new THREE.CircleGeometry(w / 2, 48), u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * w, u.getY(i) * w); const c = mesh(g, m, x, y + 0.018, z, -Math.PI / 2); c.castShadow = false; P.add(c, torus(w / 2, 0.022, WHITE(), x, y + 0.012, z, Math.PI / 2)); }
  else P.add(panel(w, d, m, x, y + 0.018, z, -Math.PI / 2), rbox(w + 0.08, 0.016, d + 0.08, 0.008, WHITE(), x, y + 0.008, z));
}
export function picture(h, part, tex, x, y, z, w, hh, { ry = 0, frame = '#e8b76b' } = {}) {
  const g = grp(h.part(part), x, y, z); g.rotation.y = ry; const o = K.rectPath(-w / 2 - 0.07, -hh / 2 - 0.07, w / 2 + 0.07, hh / 2 + 0.07); o.holes.push(K.rectPath(-w / 2, -hh / 2, w / 2, hh / 2, THREE.Path)); g.add(extrude(o, 0.06, M(frame, { roughness: 0.35, metalness: 0.3 }), 0, 0, 0, 0.015)); const p = mesh(new THREE.PlaneGeometry(w, hh), M('#ffffff', { map: tex, roughness: 0.9 }), 0, 0, 0.02); p.castShadow = false; g.add(p); return g;
}
export function plush(kind) { // בובות
  const g = grp(null, 0, 0, 0, true), eye = M('#22130c', { roughness: 0.2 });
  if (kind === 'bear') { const m = M('#c98f5d', { roughness: 1 }), l = M('#f0d2a8', { roughness: 1 }); g.add(ball(0.15, m, 0, 0.16, 0, 1, 1.05, 0.9), ball(0.1, l, 0, 0.15, 0.07, 0.95, 1, 0.75), ball(0.125, m, 0, 0.38, 0.01), ball(0.055, l, 0, 0.355, 0.11), ball(0.02, eye, 0, 0.375, 0.16)); for (const s of [-1, 1]) g.add(ball(0.048, m, s * 0.095, 0.485, 0), ball(0.028, l, s * 0.095, 0.485, 0.03), ball(0.016, eye, s * 0.045, 0.405, 0.118), ball(0.055, m, s * 0.15, 0.22, 0.05, 0.85, 1.4, 0.9), ball(0.065, m, s * 0.09, 0.05, 0.12, 0.9, 0.9, 1.4)); g.add(torus(0.08, 0.018, M('#ff7fa0'), 0, 0.275, 0.01, Math.PI / 2)); }
  if (kind === 'owl') { const m = M('#9a86d8', { roughness: 1 }); g.add(ball(0.15, m, 0, 0.17, 0, 1, 1.15, 0.9), ball(0.1, M('#efe3ff', { roughness: 1 }), 0, 0.12, 0.07, 1, 1, 0.75)); for (const s of [-1, 1]) g.add(ball(0.06, WHITE(), s * 0.058, 0.24, 0.1, 1, 1, 0.5), ball(0.032, eye, s * 0.054, 0.24, 0.125, 1, 1, 0.5), mesh(new THREE.ConeGeometry(0.04, 0.09, 10), m, s * 0.09, 0.345, 0, 0, 0, -s * 0.4), ball(0.06, M('#7f69c2', { roughness: 1 }), s * 0.145, 0.16, 0, 0.5, 1.4, 0.9)); g.add(mesh(new THREE.ConeGeometry(0.022, 0.05, 8), M('#ffb84d'), 0, 0.2, 0.15, Math.PI / 1.7)); }
  if (kind === 'cat') { const m = M('#ffb27a', { roughness: 1 }), w = M('#fff3e6', { roughness: 1 }); g.add(ball(0.14, m, 0, 0.15, 0, 0.9, 1.05, 0.9), ball(0.09, w, 0, 0.13, 0.065, 0.9, 1, 0.8)); for (let i = 0; i < 3; i++) g.add(torus(0.125 - i * 0.012, 0.012, M('#e58a4e'), 0, 0.1 + i * 0.07, 0, Math.PI / 2)); g.add(ball(0.12, m, 0, 0.35, 0.01, 1.1, 0.95, 0.95), ball(0.045, w, 0, 0.32, 0.1), ball(0.014, M('#ff7f8d'), 0, 0.335, 0.143)); for (const s of [-1, 1]) g.add(mesh(new THREE.ConeGeometry(0.05, 0.1, 4), m, s * 0.08, 0.465, 0, 0, 0.8, -s * 0.2), ball(0.017, eye, s * 0.05, 0.37, 0.11, 1, 1.3, 1), ball(0.045, w, s * 0.07, 0.03, 0.12, 1, 0.8, 1.3)); }
  if (kind === 'bunny') { const m = M('#fff1f4', { roughness: 1 }), k = M('#ffb3c6', { roughness: 1 }); g.add(ball(0.13, m, 0, 0.14, 0, 1, 1.1, 0.9), ball(0.11, m, 0, 0.33, 0.02), ball(0.018, k, 0, 0.325, 0.125), ball(0.05, m, 0, 0.1, -0.12)); for (const s of [-1, 1]) { const e = ball(0.04, m, s * 0.05, 0.51, 0, 0.8, 2.6, 0.6); e.rotation.z = -s * 0.15; const f = ball(0.024, k, s * 0.052, 0.51, 0.018, 0.8, 2.6, 0.5); f.rotation.z = -s * 0.15; g.add(e, f, ball(0.016, eye, s * 0.045, 0.35, 0.112), ball(0.05, m, s * 0.07, 0.03, 0.1, 0.9, 0.7, 1.5)); } }
  return g;
}
export function putPlush(h, kind, name, x, y, z, ry = 0) { const g = plush(kind); g.position.copy(h.pos(x, y, z)); g.rotation.y = ry; W.scene.add(g); K.bake(g); return movable(g, { r: 0.16, h: 0.5, name }); }
export function roofTiles(P, pts, z0, z1, colorFn, { step = 0.36, tw = 0.4 } = {}) {
  const c = new THREE.CatmullRomCurve3(pts.map(p => V(p[0], p[1], 0)), false, 'catmullrom', 0.0001), L = c.getLength(), nx = Math.floor(L / step), nz = Math.round((z1 - z0) / tw), items = [], peak = pts.reduce((a, b) => (b[1] > a[1] ? b : a));
  for (let i = 0; i <= nx; i++) { const p = c.getPointAt(i / nx), t = c.getTangentAt(i / nx), a = Math.atan2(t.y, t.x), left = p.x < peak[0]; for (let j = 0; j <= nz; j++) { const z = lerp(z0, z1, (j + (i % 2 ? 0.5 : 0)) / nz); if (z > z1 + 0.05) continue; items.push([p.x, p.y, z, a, left, i, j]); } }
  const g = new THREE.CylinderGeometry(tw * 0.62, tw * 0.62, 0.05, 10), im = new THREE.InstancedMesh(g, M('#ffffff', { roughness: 0.55 }), items.length), o = new THREE.Object3D(), col = new THREE.Color();
  items.forEach(([x, y, z, a, left, i, j], k) => { const n = a + Math.PI / 2; const up = 0.05 + (j % 2) * 0.016; o.position.set(x + Math.cos(n) * up, y + Math.sin(n) * up, z); o.rotation.set(0, 0, a + (left ? 0.13 : -0.13)); o.updateMatrix(); im.setMatrixAt(k, o.matrix); im.setColorAt(k, col.set(colorFn(i, j, x, z))); });
  im.castShadow = im.receiveShadow = true; P.add(im);
}
export { movable, interact };
