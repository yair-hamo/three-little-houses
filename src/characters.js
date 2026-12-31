// שלוש האחיות - דמויות מצוירות בתלת מימד, לפי התמונות
import * as THREE from 'three';
import { buildHead, skinFx } from './face.js';
import { M, V, T, mesh, grp, ball, cyl, torus, lathe, tube, taper, box, rbox, bake, bowsTex, dotsTex, clamp, lerp, sstep, extrude, heartShape, GOLD } from './kit.js';

export const GIRLS = {
  shachari: {
    name: 'שחרי', grade: 5, gradeName: 'כיתה ה׳', color: '#5fa58f', height: 1.0, skin: '#eebd9b', blush: '#e4776a', brow: '#2c1a12', hair: ['#1c100b', '#4a2d1c'], tips: 0.5,
    irisC: ['#3a1606', '#6a3010', '#a35a20', '#240e05'],
    face: { A: 0.176, B: 0.214, BL: 0.19, jaw: 0.16, lidU: 30, lidL: 22, tilt: 5, browT: 0.0118, browArch: 0.0095, mouthW: 0.046, smile: 0.013, blushA: 0.42 },
  },
  hadar: {
    name: 'הדר', grade: 2, gradeName: 'כיתה ב׳', color: '#ee86a4', height: 0.94, skin: '#f5cbb2', blush: '#ea6f70', brow: '#4b3022', hair: ['#2b1910', '#64412a'], tips: 0.55,
    irisC: ['#17395f', '#2f6fae', '#7fc0ea', '#15304f'],
    face: { A: 0.185, B: 0.209, BL: 0.178, jaw: 0.12, cheek: 0.0135, lidU: 32, lidL: 24, tilt: 3, browT: 0.0098, browArch: 0.012, mouthW: 0.04, smile: 0.012, nose: 0.0235, blushA: 0.5, freckles: 26, lip: '#cf6d6c', lip2: '#e28682' },
  },
  ori: {
    name: 'אורי', grade: 1, gradeName: 'כיתה א׳', color: '#a987dd', height: 0.83, skin: '#e3ab84', blush: '#db7560', brow: '#24150d', hair: ['#20120b', '#8a5426'], tips: 0.95,
    irisC: ['#32140a', '#5c2a0e', '#93501d', '#1e0b05'],
    face: { A: 0.18, B: 0.208, BL: 0.178, jaw: 0.13, cheek: 0.0145, lidU: 30, lidL: 19, tilt: 6, mouthY: -0.09, mouthW: 0.05, smile: 0.0165, open: 0.0225, browT: 0.0108, browArch: 0.012, browY: 0.061, nose: 0.023, blushA: 0.45, lip2: '#cf7468' },
  },
};

// ---- body ----
const TORSO = [[0.0, 0.5], [0.15, 0.5], [0.158, 0.53], [0.152, 0.62], [0.146, 0.72], [0.148, 0.8], [0.145, 0.845], [0.128, 0.882], [0.098, 0.912], [0.074, 0.922], [0.06, 0.92]];
function torsoR(y) { for (let i = 2; i < TORSO.length; i++) if (y <= TORSO[i][1]) { const a = TORSO[i - 1], b = TORSO[i]; return lerp(a[0], b[0], (y - a[1]) / (b[1] - a[1])); } return 0.05; }
const TZ = 0.74;
function patch(x0, y0, x1, y1, tex) { // מדבקה על הבטן
  const g = new THREE.PlaneGeometry(1, 1, 10, 10), p = g.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = lerp(x0, x1, p.getX(i) + 0.5), y = lerp(y0, y1, p.getY(i) + 0.5), r = torsoR(y); p.setXYZ(i, x, y, TZ * Math.sqrt(Math.max(0, r * r - x * x)) + 0.0035); }
  g.computeVertexNormals(); const m = mesh(g, M('#ffffff', { map: tex, transparent: true, alphaTest: 0.05, roughness: 0.85 })); m.castShadow = false; return m;
}
function folds(g) { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(x, z), w = Math.exp(-(((y - 0.56) / 0.07) ** 2)), q = 1 + 0.018 * w * Math.sin(y * 95 + Math.sin(a * 3) * 2.2) + 0.012 * Math.sin(a * 5 + y * 16) * sstep(0.85, 0.6, y); p.setXYZ(i, x * q, y, z * q); } g.computeVertexNormals(); }
const cloth = (r1, r2, h, mat, x, y, z, w = 1) => { const g = new THREE.CylinderGeometry(r1, r2, h, 36, 22), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const X = p.getX(i), Y = p.getY(i), Z = p.getZ(i), a = Math.atan2(X, Z), e = Math.min(1, (h / 2 - Math.abs(Y)) / (h * 0.18)), q = 1 + e * w * (0.022 * Math.sin(Y * 62 + Math.sin(a * 2 + Y * 9) * 1.7) + 0.02 * Math.sin(a * 3 + Y * 24) + 0.012 * Math.sin(Y * 120 + a * 2)); p.setXYZ(i, X * q, Y, Z * q); } g.computeVertexNormals(); return mesh(g, mat, x, y, z); };
const knit = () => { const t = T('knit', 128, 1, (g, s) => { g.fillStyle = '#888'; g.fillRect(0, 0, s, s); for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { g.strokeStyle = (x + y) % 2 ? '#bbb' : '#666'; g.lineWidth = 2; g.beginPath(); g.moveTo(x * 8, y * 8); g.lineTo(x * 8 + 4, y * 8 + 5); g.lineTo(x * 8 + 8, y * 8); g.stroke(); } }); t.repeat.set(9, 4); return t; };
const rep = (t, x, y) => { const q = t.clone(); q.repeat.set(x, y); q.needsUpdate = true; return q; };

export function buildGirl(id) {
  const d = GIRLS[id], root = new THREE.Group(); root.name = id; root.userData.dyn = true;
  const body = grp(root, 0, 0, 0, true), skin = skinFx(M(d.skin, { phys: true, raw: 1, roughness: 0.52, sheen: 0.2, sheenColor: new THREE.Color('#ffc4a8') }));
  let top, topA, pants, pantsL, cuff;
  if (id === 'shachari') { top = topA = M('#64796f', { roughness: 0.95, raw: 1, surf: 'knit', sopt: { scale: 0.13, bump: 1.4 } }); pants = pantsL = M('#2f4f82', { roughness: 0.9, raw: 1, surf: 'denim', sopt: { scale: 0.2, lum: 1.2 } }); cuff = M('#5f756b', { roughness: 1, raw: 1, surf: 'knit', sopt: { scale: 0.09 } }); }
  if (id === 'hadar') { const b = bowsTex(); top = M('#ffffff', { map: rep(b, 3, 1.3), roughness: 0.95, raw: 1, surf: 'jersey', sopt: { scale: 0.12 } }); topA = M('#ffffff', { map: rep(b, 1, 0.6), roughness: 0.95, raw: 1, surf: 'jersey', sopt: { scale: 0.12 } }); pants = top; pantsL = topA; cuff = M('#fffaf2', { roughness: 0.95 }); }
  if (id === 'ori') { top = topA = M('#b9849e', { roughness: 0.95, raw: 1, surf: 'jersey', sopt: { scale: 0.12 } }); const t = dotsTex('#efe6d6', ['#5b4a42', '#efe6d6', '#8a6a55', '#efe6d6'], 1, 6); pants = M('#ffffff', { map: rep(t, 3, 1), roughness: 0.95, raw: 1, surf: 'jersey', sopt: { scale: 0.12 } }); pantsL = M('#ffffff', { map: rep(t, 1.4, 0.7), roughness: 0.95, raw: 1, surf: 'jersey', sopt: { scale: 0.12 } }); cuff = M('#e3d8c6', { roughness: 1 }); }
  // torso
  const torso = grp(body, 0, 0, 0, true);
  const long = id === 'ori' ? -0.05 : 0, pts = TORSO.map(([r, y]) => [r, y < 0.55 ? y + long : y]);
  const t = lathe(new THREE.SplineCurve(pts.slice(1).map(p => new THREE.Vector2(...p))).getPoints(60).map(p => [p.x, p.y]), top, 0, 0, 0, 72); folds(t.geometry); t.scale.z = TZ; torso.add(t);
  const pel = ball(0.142, pants, 0, 0.525, 0, 1, 0.62, TZ); torso.add(pel);
  torso.add(cyl(0.046, 0.052, 0.1, skin, 0, 0.955, -0.005));
  const chest = ball(0.085, skin, 0, 0.9, 0.004, 0.88, 0.34, 0.74); torso.add(chest);
  const col = torus(0.078, 0.0085, id === 'ori' ? top : cuff, 0, 0.92, 0.006, Math.PI / 2 + 0.12, 0, 0); col.scale.y = 0.86; torso.add(col);
  if (id === 'shachari') {
    const h = torus(0.153, 0.0165, cuff, 0, 0.512, 0, Math.PI / 2, 0, 0); h.scale.y = TZ; torso.add(h);
    torso.add(patch(-0.04, 0.855, 0.04, 0.915, T('vst', 128, 1, g => { g.strokeStyle = '#5c7067'; g.lineWidth = 7; g.setLineDash([9, 5]); g.beginPath(); g.moveTo(20, 10); g.lineTo(80, 118); g.moveTo(108, 10); g.lineTo(48, 118); g.stroke(); })));
  }
  if (id === 'hadar') {
    const fr = []; for (let i = 0; i <= 72; i++) { const a = i / 72 * 6.2832; fr.push(V(Math.sin(a) * (0.157 + 0.007 * Math.sin(a * 18)), 0.503 + 0.006 * Math.sin(a * 18 + 1), Math.cos(a) * (0.157 + 0.007 * Math.sin(a * 18)) * TZ)); }
    torso.add(mesh(taper(fr, () => 0.0085, 6), cuff));
    const pl = []; for (let i = 0; i <= 8; i++) { const y = lerp(0.51, 0.9, i / 8); pl.push(V(0, y, TZ * torsoR(y) + 0.001)); } torso.add(mesh(taper(pl, () => 0.007, 6), cuff));
    for (const y of [0.6, 0.71, 0.82]) { const b = grp(torso, 0, y, TZ * torsoR(y) + 0.009); for (const s of [-1, 1]) { const o = torus(0.0095, 0.003, cuff, s * 0.012, 0.002, 0, 0, 0, 0); o.scale.y = 0.65; b.add(o, tube([[0, 0, 0], [s * 0.008, -0.012, 0.001], [s * 0.012, -0.024, 0]], 0.0026, cuff, 6, 5)); } b.add(ball(0.005, M('#ffffff'))); }
  }
  if (id === 'ori') {
    const h = torus(0.153, 0.008, cuff, 0, 0.455, 0, Math.PI / 2, 0, 0); h.material = top; h.scale.y = TZ; torso.add(h);
    torso.add(patch(0.012, 0.66, 0.112, 0.85, T('toucan', 256, 1, g => {
      g.fillStyle = '#c593ab'; g.beginPath(); g.roundRect(60, 200, 170, 190, 12); g.fill(); g.strokeStyle = '#a9778f'; g.lineWidth = 5; g.stroke(); g.fillStyle = '#b8869e'; g.fillRect(60, 200, 170, 26);
      g.fillStyle = '#191516'; g.beginPath(); g.ellipse(180, 165, 36, 66, 0.1, 3.0, 6.4); g.lineTo(215, 200); g.lineTo(146, 200); g.fill(); g.beginPath(); g.arc(178, 105, 36, 0, 7); g.fill();
      g.fillStyle = '#fff'; g.beginPath(); g.ellipse(162, 132, 20, 32, 0.2, 0, 7); g.fill(); g.fillStyle = '#ffd23c'; g.beginPath(); g.moveTo(152, 78); g.quadraticCurveTo(70, 62, 34, 112); g.quadraticCurveTo(48, 140, 62, 124); g.quadraticCurveTo(100, 116, 152, 120); g.fill();
      g.fillStyle = '#191516'; g.beginPath(); g.ellipse(46, 116, 14, 16, 0.5, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(178, 94, 11, 0, 7); g.fill(); g.fillStyle = '#111'; g.beginPath(); g.arc(176, 94, 6, 0, 7); g.fill();
    }, 400)));
  }
  // arms
  const arms = [], legs = [];
  for (const s of [-1, 1]) {
    const sh = grp(body, s * 0.139, 0.838, 0, true); sh.rotation.order = 'ZXY';
    const short = id === 'ori';
    if (short) { sh.add(ball(0.052, topA, 0, 0, 0), cloth(0.052, 0.062, 0.13, topA, 0, -0.065, 0), cyl(0.034, 0.031, 0.18, skin, 0, -0.1, 0)); }
    else sh.add(ball(0.05, topA, 0, 0, 0), cloth(0.05, 0.045, 0.19, topA, 0, -0.095, 0));
    const el = grp(sh, 0, -0.19, 0, true);
    el.add(ball(short ? 0.0315 : 0.045, short ? skin : topA, 0, 0, 0), short ? cyl(0.031, 0.024, 0.19, skin, 0, -0.095, 0) : cloth(0.045, 0.039, 0.16, topA, 0, -0.08, 0, 1.3));
    if (!short) el.add(id === 'hadar' ? torus(0.036, 0.011, cuff, 0, -0.163, 0, Math.PI / 2) : cyl(0.041, 0.037, 0.035, cuff, 0, -0.165, 0));
    if (short && s > 0) el.add(torus(0.031, 0.005, GOLD(), 0, -0.145, 0, Math.PI / 2 + 0.15));
    // יד
    const h = grp(el, 0, -0.205, 0); h.add(ball(0.031, skin, 0, 0, 0, 0.72, 1.05, 1));
    for (let i = 0; i < 4; i++) h.add(mesh(new THREE.CapsuleGeometry(0.0088, 0.026, 4, 8), skin, -s * 0.004, -0.041 + Math.abs(i - 1.4) * 0.003, -0.021 + i * 0.0142, 0, 0, -s * 0.18));
    h.add(mesh(new THREE.CapsuleGeometry(0.0095, 0.022, 4, 8), skin, -s * 0.012, -0.012, 0.031, -0.7, 0, 0));
    arms.push({ sh, el, s });
  }
  for (const s of [-1, 1]) {
    const hip = grp(body, s * 0.07, 0.51, 0, true), wide = id === 'shachari';
    hip.add(cloth(0.077, wide ? 0.068 : 0.063, 0.23, pantsL, 0, -0.115, 0));
    const kn = grp(hip, 0, -0.23, 0, true); kn.add(ball(wide ? 0.068 : 0.063, pantsL, 0, 0, 0));
    if (wide) kn.add(lathe([[0.068, 0], [0.072, -0.07], [0.086, -0.15], [0.098, -0.215], [0.094, -0.222], [0.06, -0.2]].reverse(), pantsL, 0, 0, 0));
    else { const e = id === 'ori' ? -0.17 : -0.19; kn.add(cloth(0.063, 0.05, -e, pantsL, 0, e / 2, 0, 1.3)); kn.add(id === 'ori' ? cyl(0.047, 0.043, 0.04, cuff, 0, e - 0.01, 0) : torus(0.048, 0.01, cuff, 0, e, 0, Math.PI / 2)); kn.add(cyl(0.033, 0.03, 0.1, skin, 0, -0.215, 0)); }
    const ft = grp(kn, 0, -0.245, 0, true), sm = wide ? M('#f3dcd8', { roughness: 1 }) : skin;
    ft.add(ball(0.04, sm, 0, -0.005, -0.004, 0.95, 0.75, 1), ball(0.042, sm, 0, -0.011, 0.045, 1, 0.55, 1.6));
    if (!wide) for (let i = 0; i < 5; i++) { const x = -s * (0.026 - i * 0.0135), r = i ? 0.0095 - i * 0.0006 : 0.0135, z = 0.106 - i * i * 0.0022; ft.add(ball(r, sm, x, -0.02, z, 1, 0.9, 1.2, 12)); if (id === 'ori') ft.add(ball(r * 0.55, M('#b79df0', { roughness: 0.2 }), x, -0.013, z + r * 0.45, 1, 0.5, 1, 10)); }
    legs.push({ hip, kn, ft, s });
  }
  const { head, eyes } = buildHead(id, d); const neck = grp(body, 0, 0.965, 0, true); head.scale.setScalar(0.83); head.position.y = 0.14; neck.add(head);
  const slots = { head: grp(head, 0, 0, 0, true), back: grp(torso, 0, 0.78, -0.11, true), waist: grp(torso, 0, 0.56, 0, true) };
  bake(root, false); root.scale.setScalar(d.height);
  return { id, d, root, body, torso, neck, head, eyes, gaze: [0, 0, 1], arms, legs, slots, phase: 0, blink: 2, pose: 'walk', speed: 0, air: false, wave: 0, cheer: 0, hug: 0, carry: false, t: Math.random() * 9 };
}

const damp = (o, k, v, s, dt) => { o[k] += (v - o[k]) * (1 - Math.exp(-s * dt)); };
export function animate(c, dt) {
  c.t += dt; c.wave = Math.max(0, c.wave - dt); c.cheer = Math.max(0, c.cheer - dt); c.hug = Math.max(0, c.hug - dt);
  const k = clamp(c.speed / 3.2, 0, 1.35); c.phase += dt * (c.speed * 3.1 / c.d.height ** 0.5);
  const S = Math.sin(c.phase), t = c.t, q = 14;
  let hipX = [S * 0.75 * k, -S * 0.75 * k], knX = [Math.max(0, -Math.cos(c.phase)) * 1.05 * k, Math.max(0, Math.cos(c.phase)) * 1.05 * k];
  let shX = [-S * 0.7 * k, S * 0.7 * k], shZ = [0.13 + 0.05 * k, 0.13 + 0.05 * k], elX = [-0.15 - 0.6 * k, -0.15 - 0.6 * k];
  let by = Math.abs(Math.cos(c.phase)) * 0.028 * k + Math.sin(t * 2) * 0.003, lean = 0.09 * k, nx = 0, ny = Math.sin(t * 0.7) * 0.12 * (1 - Math.min(1, k)), rx = 0, bz = 0;
  if (c.air) { hipX = [-0.5, 0.25]; knX = [0.9, 0.5]; shZ = [1.35, 1.35]; shX = [0, 0]; elX = [-0.3, -0.3]; }
  if (c.pose === 'sit' || c.pose === 'drive' || c.pose === 'swing') { hipX = [-1.5, -1.5]; knX = [1.45, 1.45]; by = -0.5; lean = 0; shX = [-0.5, -0.5]; elX = [-0.5, -0.5]; shZ = [0.1, 0.1]; }
  if (c.pose === 'drive') { shX = [-1.15, -1.15]; elX = [-0.35, -0.35]; shZ = [-0.05, -0.05]; }
  if (c.pose === 'swing') { shX = [-0.35, -0.35]; elX = [-1.9, -1.9]; shZ = [0.35, 0.35]; }
  if (c.pose === 'slide') { hipX = [-1.35, -1.35]; knX = [0.15, 0.15]; by = -0.42; shX = [0, 0]; shZ = [2.5, 2.5]; elX = [-0.2, -0.2]; lean = -0.15; }
  if (c.pose === 'lie') { rx = -Math.PI / 2; hipX = knX = [0, 0]; by = 0.13; lean = 0; ny = Math.sin(t * 0.4) * 0.2; shZ = [0.35, 0.35]; }
  if (c.pose === 'bath') { hipX = [-1.4, -1.4]; knX = [0.6, 0.6]; by = -0.45; shX = [-0.6 + S, -0.6]; shZ = [0.9, 0.9]; }
  if (c.carry) { shX = [-1.25, -1.25]; elX = [-0.45, -0.45]; shZ = [-0.02, -0.02]; }
  if (c.hug > 0) { shX = [-1.3, -1.3]; elX = [-0.8, -0.8]; shZ = [-0.1, -0.1]; }
  if (c.wave > 0) { shZ[1] = 2.65; shX[1] = 0; elX[1] = Math.sin(t * 11) * 0.5 - 0.35; bz = -0.04; }
  if (c.cheer > 0) { shZ = [2.7 + Math.sin(t * 14) * 0.2, 2.7 + Math.sin(t * 14) * 0.2]; shX = [0, 0]; elX = [-0.2, -0.2]; by = Math.abs(Math.sin(t * 8)) * 0.12; }
  c.arms.forEach((a, i) => { damp(a.sh.rotation, 'x', shX[i], q, dt); damp(a.sh.rotation, 'z', a.s * shZ[i], q, dt); damp(a.el.rotation, 'x', elX[i], q, dt); });
  c.legs.forEach((l, i) => { damp(l.hip.rotation, 'x', hipX[i], q * 1.4, dt); damp(l.kn.rotation, 'x', knX[i], q * 1.4, dt); damp(l.ft.rotation, 'x', c.air ? 0.4 : 0, q, dt); });
  damp(c.body.position, 'y', by, 18, dt); damp(c.body.rotation, 'x', rx + lean, 9, dt); damp(c.body.rotation, 'z', bz, 9, dt);
  c.torso.scale.x = 1 + Math.sin(t * 2) * 0.006;
  damp(c.neck.rotation, 'y', (c.look ?? 0) + ny, 6, dt); damp(c.neck.rotation, 'x', nx, 6, dt); damp(c.neck.rotation, 'z', Math.sin(t * 0.9) * 0.04, 6, dt);
  c.blink -= dt; if (c.blink < 0) c.blink = 1.8 + Math.random() * 3.5;
  const shut = c.pose === 'lie' || c.hug > 0 ? 1 : c.blink < 0.16 ? Math.sin(Math.PI * c.blink / 0.16) : c.cheer > 0 ? 0.35 : 0;
  if ((c.gaze[2] -= dt) < 0) c.gaze = [(Math.random() - 0.5) * 0.3, (Math.random() - 0.5) * 0.14, 0.7 + Math.random() * 2.2];
  for (const e of c.eyes) { damp(e.U.rotation, 'x', -e.shut * shut, 40, dt); damp(e.orb.rotation, 'y', c.gaze[0], 22, dt); damp(e.orb.rotation, 'x', c.gaze[1], 22, dt); }
}
