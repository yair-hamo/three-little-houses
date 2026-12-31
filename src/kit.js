// ארגז כלים: חומרים, צורות, טקסטורות ואיחוד גאומטריה
import { LITE, shrink } from './lite.js';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const rnd = (() => { let s = 7; return (a = 0, b = 1) => { s = (s * 16807) % 2147483647; return a + (b - a) * (s / 2147483647); }; })();
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export const V = (x, y, z) => new THREE.Vector3(x, y, z);

import { R, SURF, surf } from './real.js';
export const merge = L => mergeGeometries(L.map(g => (g.index ? g.toNonIndexed() : g)));
// ---------- materials ----------
const hsl = {}; function kindOf(c, o) { // איזה חומר זה בעולם האמיתי
  if (o.surf !== undefined) return o.surf; if (o.phys || o.metalness > 0.2 || o.transparent || o.emissive || o.vertexColors || (o.roughness ?? 0.72) < 0.32) return null;
  c.getHSL(hsl); const r = o.roughness ?? 0.72; if (o.map) return r >= 0.95 ? 'linen' : null; if (r >= 1) return 'terry'; if (r >= 0.94) return 'linen'; if (r >= 0.84) return 'stucco'; return hsl.h > 0.035 && hsl.h < 0.125 && hsl.s > 0.22 && hsl.l < 0.62 ? 'wood' : 'paint';
}
const mats = new Map();
export function M(color, o = {}) {
  const key = color + JSON.stringify(o, (k, v) => (v && v.isTexture ? v.uuid : v));
  if (!mats.has(key)) {
    const { phys, surf: _s, raw, sopt, ...rest } = o, col = new THREE.Color(color), kind = kindOf(col, o); if (!raw) { col.getHSL(hsl); col.setHSL(hsl.h, hsl.s * (hsl.l > 0.5 ? 0.74 : 0.86), hsl.l * 0.955); }
    const C = phys ? THREE.MeshPhysicalMaterial : THREE.MeshStandardMaterial;
    const m = new C({ color: col, roughness: 0.72, metalness: 0, side: THREE.DoubleSide, shadowSide: THREE.BackSide, ...rest }); if (!phys && Object.keys(rest).every(k => k === 'roughness' || k === 'metalness')) m.userData.fam = [kind, rest.metalness ?? 0, sopt]; if (o.map?.userData.nrm && !o.normalMap) { m.normalMap = o.map.userData.nrm(); m.normalScale.set(0.7, 0.7); } mats.set(key, kind ? surf(m, kind, sopt) : m);
  }
  return mats.get(key);
}
// חומרים שנבדלים רק בצבע מתאחדים לחומר אחד עם צבע לכל קודקוד: הרבה פחות פקודות ציור
const fams = new Map(), famMat = f => { const k = JSON.stringify(f); if (!fams.has(k)) { const m = M('#ffffff', { raw: 1, vertexColors: true, surf: f[0], metalness: f[1], sopt: { ...f[2], vr: 1, key: (f[2]?.key || '') + 'vr' } }); if (!f[0]) { m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=vColor.a;'); }; m.customProgramCacheKey = () => 'vr'; } fams.set(k, m); } return fams.get(k); }; // הברק נשמר בערוץ השקיפות של הצבע
export const WHITE = () => M('#fff8ef', { roughness: 0.5 });
export const GOLD = () => M('#f7c65a', { roughness: 0.28, metalness: 0.45 });
export const CHROME = () => M('#e8eef2', { roughness: 0.12, metalness: 0.95 });
export const PORCELAIN = () => M('#ffffff', { phys: true, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.08 });
export const glassMat = new THREE.MeshPhysicalMaterial({ color: '#cfeaf5', roughness: 0.05, transparent: true, opacity: 0.28, emissive: '#ffcf80', emissiveIntensity: 0, depthWrite: false });
export const waterMat = new THREE.MeshPhysicalMaterial({ color: '#8fdcff', roughness: 0.05, transparent: true, opacity: 0.72, clearcoat: 1 });

// ---------- meshes ----------
export function mesh(geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z); m.rotation.set(rx, ry, rz);
  m.castShadow = m.receiveShadow = true;
  return m;
}
export function put(parent, ...kids) { for (const k of kids) parent.add(k); return kids[0]; }
export function grp(parent, x = 0, y = 0, z = 0, dyn = false) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.userData.dyn = dyn;
  if (parent) parent.add(g); return g;
}
export const box = (w, h, d, mat, x, y, z, rx, ry, rz) => mesh(new THREE.BoxGeometry(w, h, d), mat, x, y, z, rx, ry, rz);
export const rbox = (w, h, d, r, mat, x, y, z, rx, ry, rz) => mesh(new RoundedBoxGeometry(w, h, d, LITE ? 1 : 2, Math.min(r, w / 2.01, h / 2.01, d / 2.01)), mat, x, y, z, rx, ry, rz);
export const cyl = (r1, r2, h, mat, x, y, z, rx, ry, rz, seg = 24) => mesh(new THREE.CylinderGeometry(r1, r2, h, LITE ? Math.max(6, Math.round(seg * 0.6)) : seg), mat, x, y, z, rx, ry, rz);
export const ball = (r, mat, x, y, z, sx = 1, sy = 1, sz = 1, seg = r < 0.06 ? 10 : r < 0.12 ? 14 : 20) => { const m = mesh((LITE && (seg = Math.max(8, Math.round(seg * 0.62))), new THREE.SphereGeometry(r, seg, Math.ceil(seg * 0.75))), mat, x, y, z); m.scale.set(sx, sy, sz); return m; };
export const torus = (R, r, mat, x, y, z, rx, ry, rz, arc = Math.PI * 2) => mesh(new THREE.TorusGeometry(R, r, LITE ? 5 : r < 0.03 ? 6 : 10, LITE ? (R < 0.12 ? 12 : 22) : R < 0.12 ? 18 : 32, arc), mat, x, y, z, rx, ry, rz);
export const lathe = (pts, mat, x, y, z, seg = 36) => mesh(new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(p[0], p[1])), LITE ? Math.round(seg * 0.6) : seg), mat, x, y, z);
export function tube(pts, r, mat, seg = 16, rad = 8) {
  const c = new THREE.CatmullRomCurve3(pts.map(p => V(...p)));
  return mesh(new THREE.TubeGeometry(c, seg, r, rad), mat);
}
// צינור מתחדד - לשיער, זנבות, עשב
export function taper(points, rFn, rad = 6) {
  const n = points.length, pos = [], idx = [], uv = [];
  const c = new THREE.CatmullRomCurve3(points), fr = c.computeFrenetFrames(n - 1, false);
  const p = new THREE.Vector3();
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1); c.getPoint(t, p); const r = rFn(t);
    for (let j = 0; j <= rad; j++) {
      const a = (j / rad) * Math.PI * 2, cx = Math.cos(a) * r, cy = Math.sin(a) * r;
      const N = fr.normals[i], B = fr.binormals[i];
      pos.push(p.x + N.x * cx + B.x * cy, p.y + N.y * cx + B.y * cy, p.z + N.z * cx + B.z * cy); uv.push(j / rad, t);
    }
  }
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < rad; j++) {
    const a = i * (rad + 1) + j, b = a + rad + 1; idx.push(a, a + 1, b, b, a + 1, b + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals(); return g;
}
export function extrude(shape, depth, mat, x, y, z, bevel = 0.03, inset = 0) {
  const g = new THREE.ExtrudeGeometry(shape, { depth: depth - bevel * 2, bevelEnabled: bevel > 0, bevelSize: bevel, bevelThickness: bevel, bevelOffset: -bevel - inset, bevelSegments: 2, curveSegments: 12 });
  g.translate(0, 0, bevel);
  return mesh(g, mat, x, y, z);
}
// ---------- shapes ----------
export function rectPath(x0, y0, x1, y1, P = THREE.Shape) {
  const s = new P(); s.moveTo(x0, y0); s.lineTo(x1, y0); s.lineTo(x1, y1); s.lineTo(x0, y1); s.closePath(); return s;
}
// מלבן עם רדיוס שונה לכל פינה: bl, br, tr, tl  (כל אחד מספר או [rx,ry])
export function roundPath(x0, y0, x1, y1, bl = 0, br = 0, tr = 0, tl = 0, P = THREE.Shape) {
  const s = new P(), q = r => (Array.isArray(r) ? r : [r, r]); const k = 0.5523;
  [bl, br, tr, tl] = [q(bl), q(br), q(tr), q(tl)];
  s.moveTo(x0 + bl[0], y0); s.lineTo(x1 - br[0], y0);
  if (br[0]) s.bezierCurveTo(x1 - br[0] * (1 - k), y0, x1, y0 + br[1] * (1 - k), x1, y0 + br[1]);
  s.lineTo(x1, y1 - tr[1]);
  if (tr[0]) s.bezierCurveTo(x1, y1 - tr[1] * (1 - k), x1 - tr[0] * (1 - k), y1, x1 - tr[0], y1);
  s.lineTo(x0 + tl[0], y1);
  if (tl[0]) s.bezierCurveTo(x0 + tl[0] * (1 - k), y1, x0, y1 - tl[1] * (1 - k), x0, y1 - tl[1]);
  s.lineTo(x0, y0 + bl[1]);
  if (bl[0]) s.bezierCurveTo(x0, y0 + bl[1] * (1 - k), x0 + bl[0] * (1 - k), y0, x0 + bl[0], y0);
  return s;
}
export const archPath = (cx, y, w, h, P = THREE.Shape) => roundPath(cx - w / 2, y, cx + w / 2, y + h, 0, 0, w / 2 - 0.001, w / 2 - 0.001, P);
// מסגרת קשת כקו מתאר אחד (בלי חור)
export function archFrame(cx, y, w, h, t) { const s = new THREE.Shape(), R = w / 2 + t, r = w / 2, yy = y + h - r; s.moveTo(cx - R, y); s.lineTo(cx - r, y); s.lineTo(cx - r, yy); s.absarc(cx, yy, r, Math.PI, 0, true); s.lineTo(cx + r, y); s.lineTo(cx + R, y); s.lineTo(cx + R, yy); s.absarc(cx, yy, R, 0, Math.PI, false); s.closePath(); return s; }
export function circlePath(cx, cy, r, P = THREE.Path) { const s = new P(); s.absarc(cx, cy, r, 0, Math.PI * 2); return s; }
export function heartShape(s = 1) {
  const h = new THREE.Shape(); h.moveTo(0, -0.5 * s);
  h.bezierCurveTo(-0.75 * s, 0, -0.5 * s, 0.6 * s, 0, 0.22 * s);
  h.bezierCurveTo(0.5 * s, 0.6 * s, 0.75 * s, 0, 0, -0.5 * s); return h;
}
export function starShape(R = 1, r = 0.5, n = 5) {
  const s = new THREE.Shape();
  for (let i = 0; i < n * 2; i++) { const a = (i / (n * 2)) * Math.PI * 2 + Math.PI / 2, q = i % 2 ? r : R; i ? s.lineTo(Math.cos(a) * q, Math.sin(a) * q) : s.moveTo(Math.cos(a) * q, Math.sin(a) * q); }
  s.closePath(); return s;
}
// משטח עם UV במטרים
export function panel(w, h, mat, x, y, z, rx, ry, rz) {
  const g = new THREE.PlaneGeometry(w, h), u = g.attributes.uv;
  for (let i = 0; i < u.count; i++) u.setXY(i, u.getX(i) * w, u.getY(i) * h);
  const m = mesh(g, mat, x, y, z, rx, ry, rz); m.castShadow = false; return m;
}

// ---------- canvas textures ----------
const texs = new Map();
export function T(key, px, meters, draw, py = px) {
  if (texs.has(key)) return texs.get(key);
  const c = document.createElement('canvas'); c.width = px; c.height = py;
  draw(c.getContext('2d'), px, py);
  const t = new THREE.CanvasTexture(shrink(c)); t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
  const m = Array.isArray(meters) ? meters : [meters, meters]; t.repeat.set(1 / m[0], 1 / m[1]);
  texs.set(key, t); return t;
}
export const FONT = '"Fredoka","Arial Hebrew",Arial,sans-serif', FUN = FONT;
export const fonts = () => Promise.all(['700 40px Fredoka', '600 40px Fredoka', '500 40px FrankRuhl'].map(f => document.fonts.load(f, 'אבג 123')));
export function textTex(txt, { w = 512, h = 160, bg = null, fg = '#5b3a2e', size = 90, weight = 700 } = {}) {
  return T('txt' + txt + w + h + bg + fg + size, w, 1, (g) => {
    if (bg) { g.fillStyle = bg; g.fillRect(0, 0, w, h); }
    g.fillStyle = fg; g.font = `${weight} ${size}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.direction = 'rtl';
    const L = txt.split('\n'); L.forEach((l, i) => g.fillText(l, w / 2, h / 2 + (i - (L.length - 1) / 2) * size * 1.15));
  }, h);
}
// שלט חגיגי: רקע מדורג, אותיות עבות עם נפח, קו מתאר וברק
export function signTex(txt, { w = 1024, h = 256, bg, fg = ['#ffffff'], edge = '#7a2350', size = 150, font = FUN, dots } = {}) {
  return T('sign' + txt + w + bg + fg, w, 1, g => {
    const l = g.createLinearGradient(0, 0, 0, h); (Array.isArray(bg) ? bg : [bg, bg]).forEach((c, i, a) => l.addColorStop(i / (a.length - 1), c)); g.fillStyle = l; g.fillRect(0, 0, w, h);
    if (dots) { g.fillStyle = dots; for (let y = 0, r = 0; y < h + 30; y += 34, r++) for (let x = (r % 2) * 32; x < w + 30; x += 64) { g.beginPath(); g.arc(x, y, 7, 0, 7); g.fill(); } }
    g.direction = 'rtl'; g.textBaseline = 'middle'; g.lineJoin = 'round'; let z = size; do g.font = `700 ${z -= 2}px ${font}`; while (g.measureText(txt).width > w * 0.86);
    // כל מילה בצבע משלה, מימין לשמאל
    const W2 = txt.split(' '), sp = g.measureText(' ').width, ws = W2.map(t => g.measureText(t).width), tot = ws.reduce((a, b) => a + b, sp * (W2.length - 1)), y = h * 0.52; g.textAlign = 'right';
    const each = f => { let x = w / 2 + tot / 2; W2.forEach((t, i) => { f(t, x, i); x -= ws[i] + sp; }); };
    const d = z * 0.09; g.strokeStyle = g.fillStyle = edge; g.lineWidth = z * 0.17; for (let k = d; k >= 0; k -= 1) each((t, x) => g.strokeText(t, x, y + k));
    each((t, x, i) => { const c = fg[i % fg.length]; g.fillStyle = c; g.fillText(t, x, y); });
  }, h);
}
// רצפות עץ מצולמות, בגוון של כל חדר
export const planks = (base = '#d9a066', key = '') => {
  const src = R[{ k: 'floorC', a: 'floorC', o3: 'floorC', p: 'floorB', o: 'floorB' }[key] || 'floorA'], img = src.image, sz = key === 'p' || key === 'o' ? 1.7 : 2.2;
  const t = T('planks' + base + key, 1024, sz, (g, s) => { g.drawImage(img, 0, 0, s, s); const d = g.getImageData(0, 0, s, s), a = d.data, c = new THREE.Color(base), h = {}; c.getHSL(h); c.setHSL(h.h, h.s * 0.72, h.l * 0.8); const q = [c.r, c.g, c.b].map(v => 255 * (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055)); for (let i = 0; i < a.length; i += 4) { const l = a[i + 2] / 127.5, k = 1 + (l - 1) * 1.15; a[i] = q[0] * k ** 0.92; a[i + 1] = q[1] * k; a[i + 2] = q[2] * k ** 1.12; } g.putImageData(d, 0, 0); });
  t.userData.nrm = () => { const n = new THREE.CanvasTexture((() => { const c = document.createElement('canvas'); c.width = c.height = 1024; const g = c.getContext('2d'); g.drawImage(img, 0, 0, 1024, 1024); const d = g.getImageData(0, 0, 1024, 1024), a = d.data; for (let i = 2; i < a.length; i += 4) a[i] = 235; g.putImageData(d, 0, 0); return shrink(c); })()); n.wrapS = n.wrapT = THREE.RepeatWrapping; n.repeat.copy(t.repeat); n.anisotropy = 8; return n; }; return t;
};
export const checks = (a, b, m = 1) => T('chk' + a + b + m, 256, m, (g, s) => {
  g.fillStyle = a; g.fillRect(0, 0, s, s); g.fillStyle = b; g.fillRect(0, 0, s / 2, s / 2); g.fillRect(s / 2, s / 2, s / 2, s / 2);
  g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 5; for (const p of [0, s / 2, s]) { g.beginPath(); g.moveTo(p, 0); g.lineTo(p, s); g.moveTo(0, p); g.lineTo(s, p); g.stroke(); }
});
export const stripes = (a, b, m = 0.8) => T('str' + a + b + m, 256, m, (g, s) => {
  g.fillStyle = a; g.fillRect(0, 0, s, s); g.fillStyle = b; g.fillRect(0, 0, s / 2, s);
  g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(s / 2 - 3, 0, 5, s); g.fillRect(s - 5, 0, 5, s);
});
function petal(g, x, y, r, col, mid) { g.fillStyle = col; for (let i = 0; i < 5; i++) { const a = i * 1.2566; g.beginPath(); g.arc(x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62, r * 0.5, 0, 7); g.fill(); } g.fillStyle = mid; g.beginPath(); g.arc(x, y, r * 0.36, 0, 7); g.fill(); }
export const flowersTex = (bg, cols, m = 1, key = '') => T('flw' + bg + cols + m + key, 512, m, (g, s) => {
  g.fillStyle = bg; g.fillRect(0, 0, s, s);
  const P = [[80, 90], [250, 60], [420, 120], [150, 240], [340, 260], [70, 390], [240, 420], [430, 400]];
  P.forEach(([x, y], i) => { g.strokeStyle = 'rgba(120,170,110,.8)'; g.lineWidth = 4; g.beginPath(); g.moveTo(x, y + 14); g.quadraticCurveTo(x + 8, y + 40, x - 4, y + 56); g.stroke(); petal(g, x, y, i % 3 ? 22 : 30, cols[i % cols.length], '#ffe08a'); });
});
export const dotsTex = (bg, cols, m = 0.8, r = 16) => T('dot' + bg + cols + m + r, 256, m, (g, s) => {
  g.fillStyle = bg; g.fillRect(0, 0, s, s); let i = 0;
  for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.fillStyle = cols[i++ % cols.length]; g.beginPath(); g.arc(x * 64 + (y % 2 ? 48 : 16), y * 64 + 32, r, 0, 7); g.fill(); }
});
export const starsTex = (bg, col, m = 1.4) => T('stt' + bg + col, 512, m, (g, s) => {
  g.fillStyle = bg; g.fillRect(0, 0, s, s); g.fillStyle = col;
  for (let i = 0; i < 16; i++) { const x = (i % 4) * 128 + (i % 8 > 3 ? 90 : 34), y = ((i / 4) | 0) * 128 + 60, R = i % 3 ? 11 : 20; g.beginPath(); for (let k = 0; k < 10; k++) { const a = k * 0.6283 - 1.57, q = k % 2 ? R * 0.45 : R; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.fill(); }
});
export const bowsTex = () => T('bows', 512, 1, (g, s) => {
  g.fillStyle = '#fbf3ea'; g.fillRect(0, 0, s, s);
  g.strokeStyle = 'rgba(205,185,170,.38)'; g.lineWidth = 2; for (let x = 0; x < s; x += 32) { g.setLineDash(x % 64 ? [4, 5] : []); g.beginPath(); g.moveTo(x, 0); g.lineTo(x, s); g.stroke(); } g.setLineDash([]);
  const bow = (x, y, k) => { g.strokeStyle = '#ea8fa2'; g.lineWidth = 4.5; g.lineCap = 'round'; for (const d of [-1, 1]) { g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + d * 34 * k, y - 26 * k, x + d * 36 * k, y + 14 * k, x, y); g.moveTo(x, y); g.quadraticCurveTo(x + d * 8 * k, y + 18 * k, x + d * 20 * k, y + 30 * k); g.stroke(); } };
  [[70, 80], [250, 150], [430, 70], [150, 300], [350, 330], [70, 440], [260, 460], [450, 420]].forEach(([x, y]) => bow(x, y, 1));
  g.fillStyle = '#ee9db0'; [[160, 60], [340, 220], [60, 220], [440, 240], [170, 410], [350, 90]].forEach(([x, y]) => { g.beginPath(); g.arc(x - 4, y, 5, 0, 7); g.arc(x + 4, y, 5, 0, 7); g.fill(); g.beginPath(); g.moveTo(x - 9, y + 2); g.lineTo(x + 9, y + 2); g.lineTo(x, y + 13); g.fill(); });
});
export function glowTex() {
  return T('glow', 128, 1, (g) => { const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.25, 'rgba(255,255,255,.45)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); });
}

// ---------- מאחד את כל המשטחים הקבועים לפי חומר ----------
export function bake(root, join = true) {
  root.updateMatrixWorld(true);
  const inv = root.matrixWorld.clone().invert(), by = new Map(), dyn = [], dead = [];
  const walk = o => {
    for (const c of o.children) {
      if (c.userData.dyn || c.isSprite || c.isInstancedMesh || c.isLight || c.isPoints) { dyn.push(c); continue; }
      if (c.isMesh) {
        const fam = join && !Array.isArray(c.material) && !c.material.userData.nss && c.material.userData.fam, mt = fam ? famMat(fam) : c.material, k = mt.uuid + (c.castShadow ? 1 : 0) + (c.renderOrder || 0);
        if (!by.has(k)) by.set(k, { mat: mt, cast: c.castShadow, ro: c.renderOrder, g: [] });
        let g = c.geometry.index ? c.geometry.toNonIndexed() : c.geometry.clone();
        for (const n of Object.keys(g.attributes)) if (!['position', 'normal', 'uv', ...(!fam && c.material.vertexColors ? ['color'] : [])].includes(n)) g.deleteAttribute(n);
        g.morphAttributes = {}; g.clearGroups(); if (fam) { const n = g.attributes.position.count, q = new Uint16Array(n * 4), { r, g: gg, b } = c.material.color, v = [r, gg, b, c.material.roughness].map(x => Math.round(clamp(x, 0, 1) * 65535)); for (let i = 0; i < n; i++) q.set(v, i * 4); g.setAttribute('color', new THREE.BufferAttribute(q, 4, true)); }
        g.applyMatrix4(inv.clone().multiply(c.matrixWorld)); by.get(k).g.push(g); dead.push(c);
      }
      walk(c);
    }
  };
  walk(root);
  for (const d of dyn) if (d.isGroup) bake(d, join);
  // קבוצות דינמיות שמקוננות בתוך קבוצות רגילות - מעבירים לשורש
  for (const d of dyn) if (d.parent !== root) root.attach(d);
  for (const c of [...root.children]) if (!dyn.includes(c)) root.remove(c);
  for (const { mat, cast, ro, g } of by.values()) {
    const m = new THREE.Mesh(mergeGeometries(g), mat); m.castShadow = cast; m.receiveShadow = true; m.renderOrder = ro; m.matrixAutoUpdate = false; m.matrixWorldNeedsUpdate = true; root.add(m);
  }
  return root;
}
export function ribbonSweep(curve, profile, seg, mat) { // פרופיל דו-ממדי לאורך עקומה, עם "למעלה" קבוע
  const pos = [], idx = [], n = profile.length, up = V(0, 1, 0);
  for (let i = 0; i <= seg; i++) {
    const p = curve.getPointAt(i / seg), t = curve.getTangentAt(i / seg), side = V().crossVectors(t, up).normalize(), u = V().crossVectors(side, t).normalize();
    for (const [a, b] of profile) pos.push(p.x + side.x * a + u.x * b, p.y + side.y * a + u.y * b, p.z + side.z * a + u.z * b);
  }
  for (let i = 0; i < seg; i++) for (let j = 0; j < n - 1; j++) { const a = i * n + j, b = a + n; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); g.setIndex(idx); g.computeVertexNormals();
  return mesh(g, mat);
}
