// פיסול הפנים והשיער
import { LITE, shrink } from './lite.js';
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { M, V, T, mesh, grp, ball, torus, taper, rbox, clamp, lerp, sstep, GOLD } from './kit.js';
import { WRAP } from './real.js';

const G = (x, y, cx, cy, sx, sy) => Math.exp(-(((x - cx) / sx) ** 2) - ((y - cy) / sy) ** 2);
const D2R = Math.PI / 180, RE = 0.0405, EK = RE / 0.047;
// נקבוביות עדינות בעור
const pores = () => { const t = T('pores', 512, 1, (g, s) => { const h = new Float32Array(s * s); for (let i = 0; i < 15000; i++) { const x = Math.random() * s | 0, y = Math.random() * s | 0, a = -0.35 - Math.random() * 0.65; for (let j = -2; j <= 2; j++) for (let k = -2; k <= 2; k++) h[((y + j + s) % s) * s + (x + k + s) % s] += a * Math.exp(-(j * j + k * k) / 1.6); } const d = g.createImageData(s, s); for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) { const i = (y * s + x) * 4, dx = h[y * s + (x + 1) % s] - h[y * s + (x + s - 1) % s], dy = h[((y + 1) % s) * s + x] - h[((y + s - 1) % s) * s + x]; d.data[i] = 128 - dx * 60; d.data[i + 1] = 128 + dy * 60; d.data[i + 2] = 240; d.data[i + 3] = 255; } g.putImageData(d, 0, 0); }); t.colorSpace = THREE.NoColorSpace; t.repeat.set(9, 9); return t; };
export const skinFx = m => { if (!m.userData.sss) { m.userData.sss = 1; m.onBeforeCompile = s => WRAP(s, [0.26, 0.14, 0.1]); m.customProgramCacheKey = () => 'skin'; } return m; };

function makeSkull(f) {
  const { A, C } = f, BB = y => (y < 0 ? f.BL : f.B), ex = f.eyeX, ey = f.eyeY;
  const jaw = y => 1 - f.jaw * sstep(0.0, f.BL * 1.05, -y) - 0.05 * sstep(0.06, f.B, y);
  const mouthLine = x => f.mouthY + f.smile * Math.min(1.3, Math.abs(x / f.mouthW)) ** 1.9;
  const inM = x => clamp(1 - (x / f.mouthW) ** 2, 0, 1);
  const upLip = x => 0.0088 * inM(x) ** 0.75 * (1 - 0.3 * Math.exp(-((x / 0.0055) ** 2)) + 0.12 * Math.exp(-(((Math.abs(x) - 0.012) / 0.008) ** 2)));
  const loLip = x => 0.0115 * inM(x) ** 0.8;
  const openTop = x => mouthLine(x) + 0.001, openBot = x => mouthLine(x) - f.open * inM(x) ** 0.85;
  const detail = (x, y, noEye) => {
    const ax = Math.abs(x); let d = 0;
    d += f.cheek * G(ax, y, 0.083, -0.052, 0.042, 0.036);
    d += 0.0105 * G(x, y, 0, -0.008, 0.0145, 0.036) + f.nose * G(x, y, 0, f.noseY, 0.0165, 0.0155) + 0.0112 * G(ax, y, 0.0178, f.noseY - 0.0055, 0.0088, 0.0088);
    d -= 0.0065 * G(ax, y, 0.0088, f.noseY - 0.0145, 0.0052, 0.0042);
    d += 0.007 * G(x, y, 0, f.mouthY, 0.046, 0.03) - 0.0018 * G(x, y, 0, f.mouthY + 0.02, 0.0045, 0.008);
    d += f.chin * G(x, y, 0, -f.BL * 0.83, 0.032, 0.022) - 0.0022 * G(x, y, 0, f.mouthY - f.open - 0.022, 0.026, 0.008);
    d += 0.004 * G(ax, y, ex, 0.056, 0.042, 0.015) - 0.004 * G(ax, y, 0.03, 0.008, 0.012, 0.02);
    d -= 0.0045 * G(ax, y, f.mouthW * 1.1, mouthLine(f.mouthW) + 0.001, 0.0075, 0.008) - 0.003 * G(ax, y, f.mouthW * 1.36, mouthLine(f.mouthW), 0.012, 0.02);
    if (!f.open) {
      const m = mouthLine(x), u = upLip(x), l = loLip(x), k = inM(x);
      if (u > 1e-4 && y > m) d += 0.0042 * Math.sin(Math.PI * clamp((y - m) / (u * 1.12), 0, 1)) ** 0.8 * k ** 0.4;
      if (l > 1e-4 && y <= m) d += 0.0058 * Math.sin(Math.PI * clamp((m - y) / (l * 1.12), 0, 1)) ** 0.8 * k ** 0.4;
      d -= 0.0045 * Math.exp(-(((y - m) / 0.0021) ** 2)) * k ** 0.5;
    } else { const k = inM(x); if (k > 0) d -= 0.03 * sstep(-0.001, 0.004, openTop(x) - y) * sstep(-0.001, 0.004, y - openBot(x)); }
    if (!noEye) d -= 0.045 * sstep(0.0385 * EK, 0.029 * EK, Math.hypot((ax - ex) / 1.05, y - ey));
    return d;
  };
  const base = (x, y) => C * Math.sqrt(Math.max(0, 1 - (y / BB(y)) ** 2 - (x / (A * jaw(y))) ** 2));
  const sz = (x, y, noEye = true) => base(x, y) + detail(x, y, noEye);
  const uvOf = (nx, ny, nz) => { const a = Math.acos(clamp(nz, -1, 1)) / Math.PI * 0.5, q = Math.hypot(nx, ny) || 1; return [0.5 + a * nx / q, 0.5 + a * ny / q]; };
  const uv = (x, y) => { const ny = y / BB(y), nx = x / (A * jaw(y)); return uvOf(nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny))); };
  return { jaw, mouthLine, upLip, loLip, openTop, openBot, inM, detail, sz, uv, uvOf };
}

function skullGeo(f, S) {
  const NA = LITE ? 144 : 208, NR = LITE ? 84 : 120, pos = [], uvs = [], idx = [];
  for (let i = 0; i <= NR; i++) {
    const al = Math.PI * (i / NR) ** 1.35, sa = Math.sin(al), nz = Math.cos(al);
    for (let j = 0; j <= NA; j++) {
      const ph = j / NA * Math.PI * 2, nx = sa * Math.cos(ph), ny = sa * Math.sin(ph), y = ny * (ny < 0 ? f.BL : f.B), x = nx * f.A * S.jaw(y);
      let z = nz * f.C * (nz < 0 ? 1.04 : 1); const w = sstep(0.0, 0.35, nz); if (w > 0) z += S.detail(x, y) * w;
      pos.push(x, y, z); uvs.push(...S.uvOf(nx, ny, nz));
      if (i < NR && j < NA) { const a = i * (NA + 1) + j, b = a + NA + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
    }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2)); g.setIndex(idx); g.computeVertexNormals();
  const n = g.attributes.normal; for (let i = 0; i <= NR; i++) { const a = i * (NA + 1), b = a + NA; const v = V(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize(); n.setXYZ(a, v.x, v.y, v.z); n.setXYZ(b, v.x, v.y, v.z); }
  for (let j = 0; j <= NA; j++) n.setXYZ(j, 0, 0, 1);
  return g;
}

function faceTexture(id, d, f, S) {
  const N = 2048, c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d');
  const P = (x, y) => { const [u, v] = S.uv(x, y); return [u * N, (1 - v) * N]; }, mm = N * 0.5 / Math.PI / 0.19; // פיקסלים למטר
  g.fillStyle = d.skin; g.fillRect(0, 0, N, N);
  const blob = (x, y, r, col, a, sx = 1, sy = 1) => { const [px, py] = P(x, y); g.save(); g.translate(px, py); g.scale(sx, sy); const q = g.createRadialGradient(0, 0, 0, 0, 0, r * mm); q.addColorStop(0, col); q.addColorStop(0.45, col); q.addColorStop(1, 'rgba(255,255,255,0)'); const m = new THREE.Color(col), hex = `${(m.r * 255) | 0},`; g.globalAlpha = a; const k = g.createRadialGradient(0, 0, 0, 0, 0, r * mm), cs = new THREE.Color(col).getStyle().match(/[\d.]+/g).slice(0, 3).join(','); for (let i = 0; i <= 8; i++) k.addColorStop(i / 8, `rgba(${cs},${Math.exp(-((i / 8 * 2.1) ** 2)) - 0.012 * (i / 8)})`); g.fillStyle = k; g.beginPath(); g.arc(0, 0, r * mm, 0, 7); g.fill(); g.restore(); };
  // גווני עור עדינים
  for (let i = 0; i < 2600; i++) { g.globalAlpha = 0.022; g.fillStyle = i % 2 ? '#fff' : '#b5533c'; g.beginPath(); g.arc(Math.random() * N, Math.random() * N, 6 + Math.random() * 26, 0, 7); g.fill(); } g.globalAlpha = 1;
  for (const s of [-1, 1]) {
    blob(s * 0.088, -0.052, 0.082, d.blush, f.blushA * 0.55, 1.1, 0.92); blob(s * 0.098, -0.046, 0.045, d.blush, f.blushA * 0.22);
    blob(s * f.eyeX, f.eyeY + 0.03, 0.044, '#b8775c', 0.34, 1.25, 0.6); blob(s * f.eyeX, f.eyeY - 0.03, 0.036, '#c07f68', 0.2, 1.2, 0.45); blob(s * f.eyeX, f.eyeY - 0.021, 0.026, '#b57862', 0.42, 1.25, 0.42);
    blob(s * 0.0088, f.noseY - 0.0145, 0.0085, '#8a4030', 0.6, 1.0, 0.65); blob(s * 0.027, f.noseY - 0.006, 0.012, '#c2745c', 0.35);
  }
  blob(0, f.noseY, 0.034, d.blush, 0.26); blob(0, f.noseY - 0.019, 0.024, '#b8705a', 0.16, 1.4, 0.6); blob(0, -f.BL * 0.84, 0.045, d.blush, 0.16); blob(0, 0.10, 0.09, '#fff3e4', 0.2); blob(0, f.mouthY - f.open - 0.0245, 0.035, '#bd7660', 0.3, 1.2, 0.45);
  // נמשים עדינים
  for (let i = 0; i < f.freckles; i++) { const s = i % 2 ? 1 : -1; const [x, y] = P(s * (0.03 + Math.random() * 0.07), -0.045 + (Math.random() - 0.4) * 0.035); g.globalAlpha = 0.16; g.fillStyle = '#a5603c'; g.beginPath(); g.arc(x, y, 1.6 + Math.random() * 1.6, 0, 7); g.fill(); } g.globalAlpha = 1;
  // שפתיים
  const poly = (fn, n = 60, W = f.mouthW) => { for (let i = 0; i <= n; i++) { const x = lerp(-W, W, i / n), p = P(x, fn(x)); g.lineTo(p[0], p[1]); } };
  const polyR = (fn, n = 60, W = f.mouthW) => { for (let i = n; i >= 0; i--) { const x = lerp(-W, W, i / n), p = P(x, fn(x)); g.lineTo(p[0], p[1]); } };
  if (!f.open) {
    g.filter = 'blur(3px)'; g.fillStyle = f.lip; g.beginPath(); poly(x => S.mouthLine(x) + S.upLip(x)); polyR(S.mouthLine); g.fill();
    g.fillStyle = f.lip2; g.beginPath(); poly(S.mouthLine); polyR(x => S.mouthLine(x) - S.loLip(x)); g.fill();
    g.filter = 'blur(5px)'; g.globalAlpha = 0.4; g.strokeStyle = '#ffd9d2'; g.lineWidth = 7; g.beginPath(); poly(x => S.mouthLine(x) - S.loLip(x) * 0.5, 30, f.mouthW * 0.45); g.stroke();
    g.filter = 'blur(2px)'; g.globalAlpha = 0.9; g.strokeStyle = '#7c2f2d'; g.lineWidth = 4.2; g.lineCap = 'round'; g.beginPath(); poly(S.mouthLine, 60, f.mouthW * 1.02); g.stroke(); g.globalAlpha = 1; g.filter = 'none';
  } else { g.filter = 'blur(2px)'; g.fillStyle = '#6b1f24'; g.beginPath(); poly(x => S.openTop(x) + 0.002); polyR(x => S.openBot(x) - 0.002); g.fill(); g.filter = 'none'; }
  for (const s of [-1, 1]) blob(s * f.mouthW * 1.05, S.mouthLine(f.mouthW), 0.0095, '#a8533f', 0.55);
  // גבות - שערה אחר שערה
  g.lineCap = 'round';
  for (const s of [-1, 1]) {
    const bx = u => lerp(0.029, 0.112, u), by = u => f.browY + Math.sin(u * 2.55) * f.browArch - u * f.browArch * 0.95, th = u => f.browT * (u < 0.15 ? 0.65 + u * 2.3 : 1 - 0.78 * ((u - 0.15) / 0.85) ** 1.4);
    g.filter = 'blur(7px)'; g.globalAlpha = 0.42; g.fillStyle = d.brow; g.beginPath(); for (let i = 0; i <= 20; i++) { const u = i / 20, p = P(s * bx(u), by(u) + th(u) * 0.5); g.lineTo(...p); } for (let i = 20; i >= 0; i--) { const u = i / 20, p = P(s * bx(u), by(u) - th(u) * 0.5); g.lineTo(...p); } g.fill(); g.filter = 'none';
    g.strokeStyle = d.brow; for (let i = 0; i < 230; i++) { const u = Math.random() * 0.97, v = Math.random() - 0.5, x = bx(u), y = by(u) + v * th(u), L = lerp(0.008, 0.013, Math.random()), an = lerp(1.15, 0.05, sstep(0, 0.5, u)) - v * 0.9 - u * 0.28; g.globalAlpha = 0.5 + Math.random() * 0.45; g.lineWidth = 1.5 + Math.random() * 1.6; const a = P(s * x, y), b = P(s * (x + Math.cos(an) * L * 0.55), y + Math.sin(an) * L * 0.55 + 0.0006), e = P(s * (x + Math.cos(an - 0.25) * L), y + Math.sin(an - 0.25) * L); g.beginPath(); g.moveTo(...a); g.quadraticCurveTo(...b, ...e); g.stroke(); } g.globalAlpha = 1;
  }
  const t = new THREE.CanvasTexture(shrink(c, 1024)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

function irisTexture(id, [dark, mid, light, ring]) {
  return T('iris' + id, 512, 1, (g, s) => {
    const c = s / 2; g.fillStyle = ring; g.fillRect(0, 0, s, s); let q = g.createRadialGradient(c, c, 60, c, c, 250); q.addColorStop(0, dark); q.addColorStop(0.35, mid); q.addColorStop(0.72, light); q.addColorStop(0.86, mid); q.addColorStop(1, ring); g.fillStyle = q; g.beginPath(); g.arc(c, c, 252, 0, 7); g.fill();
    for (let i = 0; i < 420; i++) { const a = Math.random() * 6.283, r0 = 90 + Math.random() * 40, r1 = 160 + Math.random() * 75; g.strokeStyle = i % 3 ? light : (i % 2 ? light : dark); g.globalAlpha = i % 3 ? 0.3 : 0.16; g.lineWidth = 1 + Math.random() * 3; g.beginPath(); g.moveTo(c + Math.cos(a) * r0, c + Math.sin(a) * r0); g.quadraticCurveTo(c + Math.cos(a + 0.05) * (r0 + r1) / 2, c + Math.sin(a + 0.05) * (r0 + r1) / 2, c + Math.cos(a + (Math.random() - 0.5) * 0.1) * r1, c + Math.sin(a) * r1); g.stroke(); } g.globalAlpha = 1;
    q = g.createLinearGradient(0, 0, 0, s); q.addColorStop(0, 'rgba(0,0,0,.55)'); q.addColorStop(0.45, 'rgba(0,0,0,.05)'); q.addColorStop(1, 'rgba(255,190,120,' + (id === 'hadar' ? 0 : 0.2) + ')'); g.fillStyle = q; g.fillRect(0, 0, s, s);
    q = g.createRadialGradient(c, c, 92, c, c, 118); q.addColorStop(0, '#080404'); q.addColorStop(1, 'rgba(8,4,4,0)'); g.fillStyle = q; g.beginPath(); g.arc(c, c, 118, 0, 7); g.fill();
    g.strokeStyle = ring; g.lineWidth = 16; g.globalAlpha = 0.75; g.filter = 'blur(5px)'; g.beginPath(); g.arc(c, c, 246, 0, 7); g.stroke(); g.filter = 'none'; g.globalAlpha = 1;
  });
}
const sph = (a, e, r) => V(Math.sin(a) * Math.cos(e) * r, Math.sin(e) * r, Math.cos(a) * Math.cos(e) * r);
function cap(r, ang, mat, uvK) { // כיפה קדמית עם UV שטוח
  const g = new THREE.SphereGeometry(r, 40, 14, 0, Math.PI * 2, 0, ang); g.rotateX(Math.PI / 2); const p = g.attributes.position, u = g.attributes.uv, m = r * Math.sin(ang); for (let i = 0; i < p.count; i++) u.setXY(i, 0.5 + p.getX(i) / m / 2 * uvK, 0.5 + p.getY(i) / m / 2 * uvK); const q = mesh(g, mat); q.castShadow = false; return q;
}

function buildEye(head, s, id, d, f, S, skinMat, faceMat) {
  const re = RE, zc = S.sz(f.eyeX, f.eyeY) - 0.0342, E = grp(head, s * f.eyeX, f.eyeY, zc, true); E.rotation.y = s * 0.13;
  const orb = grp(E, 0, 0, 0, true);
  const wg = new THREE.SphereGeometry(re, 40, 30), wp = wg.attributes.position, wc = new Float32Array(wp.count * 3); for (let i = 0; i < wp.count; i++) { const k = 1 - 0.3 * sstep(0.2, 0.75, wp.getY(i) / re) - 0.12 * sstep(0.4, 0.9, Math.abs(wp.getX(i) / re)); wc.set([k, k * 0.965, k * 0.95], i * 3); } wg.setAttribute('color', new THREE.BufferAttribute(wc, 3));
  const w = mesh(wg, M('#ece4de', { vertexColors: true, roughness: 0.16, raw: 1 })); w.castShadow = false; orb.add(w);
  orb.add(cap(re * 1.006, f.iris * D2R, M('#ffffff', { map: irisTexture(id, d.irisC), roughness: 0.3, emissive: '#ffffff', emissiveMap: irisTexture(id, d.irisC), emissiveIntensity: 0.16 }), 0.985));
  const co = cap(re * 0.62, 62 * D2R, M('#000000', { phys: true, transparent: true, opacity: 0.07, roughness: 0.02, clearcoat: 1, depthWrite: false }), 1); co.position.z = re * 0.46; co.renderOrder = 2; orb.add(co);
  const hi = new THREE.MeshBasicMaterial({ color: '#ffffff', toneMapped: false }); for (const [a, e, r] of [[0.17, 0.24, 0.0052], [-0.2, -0.2, 0.0018]]) { const b = ball(r * EK * 0.8, hi, 0, 0, 0, 1, 1.1, 0.35, 14); b.position.copy(sph(a, e, re * 1.075)); b.lookAt(b.position.clone().multiplyScalar(2)); b.castShadow = false; orb.add(b); }
  // עפעפיים
  const AI = 47 * D2R, AO = 50 * D2R, q = a => { const o = a * s; return o > 0 ? o / AO : o / AI; }, tl = a => (a * s) / AO * f.tilt * D2R;
  const up = a => tl(a) + f.lidU * D2R * Math.max(0, 1 - Math.abs(q(a)) ** 2.3) ** 0.72, lo = a => tl(a) - f.lidL * D2R * Math.max(0, 1 - Math.abs(q(a)) ** 2.1) ** 0.8;
  const lid = (edge, far, sg) => { const NA = 56, NE = 16, pos = [], idx = []; for (let j = 0; j <= NE; j++) for (let i = 0; i <= NA; i++) { const a = lerp(-82, 82, i / NA) * D2R, e0 = edge(a), t = Math.max(0, (j - 1) / (NE - 1)), e = lerp(e0, far * D2R, t ** 1.2), r = j === 0 ? re * 0.99 : re * (1.045 + 0.03 * Math.sin(Math.min(1, t * 5) * 1.57)); pos.push(...sph(a, e, r).toArray()); if (j < NE && i < NA) { const k = j * (NA + 1) + i, m = k + NA + 1; sg > 0 ? idx.push(k, k + 1, m, k + 1, m + 1, m) : idx.push(k, m, k + 1, k + 1, m, m + 1); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2).fill(0.01), 2)); g.setIndex(idx); g.computeVertexNormals(); const m = mesh(g, skinMat); m.castShadow = false; return m; };
  const U = grp(E, 0, 0, 0, true); U.add(lid(a => up(a) - 0.035, 128, 1));
  { // העור סביב העין - מתמזג חלק עם הפנים
    const NP = 96, NT = 22, pos = [], uvs = [], idx = [], cr = Math.cos(E.rotation.y), sr = Math.sin(E.rotation.y), ec = V(s * f.eyeX, f.eyeY, zc), rl = re * 1.03;
    for (let j = 0; j <= NT; j++) for (let i = 0; i <= NP; i++) {
      const ps = i / NP * 6.2832, cp = Math.cos(ps), a = cp * (cp * s > 0 ? AO : AI) * 0.999, e = Math.sin(ps) >= 0 ? up(a) + 0.012 : lo(a) - 0.004, p0 = sph(a, e, j === 0 ? re * 0.985 : rl), w = V(p0.x * cr + p0.z * sr, p0.y, -p0.x * sr + p0.z * cr).add(ec);
      const t = Math.max(0, (j - 1) / (NT - 1)), x1 = ec.x + cp * 0.062 * EK, y1 = ec.y + Math.sin(ps) * (Math.sin(ps) > 0 ? 0.052 : 0.06) * EK, x = lerp(w.x, x1, t), y = lerp(w.y, y1, t); let z = w.z;
      if (j > 0) { const d2 = (x - ec.x) ** 2 + (y - ec.y) ** 2, zs = zc + Math.sqrt(Math.max(rl * rl - d2, 1e-5)), zh = S.sz(x, y) - 0.0003, k = sstep(0, 0.9, t); z = lerp(lerp(w.z, zs, Math.min(1, t * 6)), zh, k); const rm = re * 1.012; if (d2 < rm * rm) z = Math.max(z, zc + Math.sqrt(rm * rm - d2)); }
      pos.push(x, y, z); uvs.push(...S.uv(x, y)); if (j < NT && i < NP) { const k = j * (NP + 1) + i, m = k + NP + 1; idx.push(k, m, k + 1, k + 1, m, m + 1); }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2)); g.setIndex(idx); g.computeVertexNormals(); const m = mesh(g, faceMat); m.castShadow = false; head.add(m);
  }
  const dark = M('#1c0f0a', { roughness: 0.6 }), line = [], ll = []; for (let i = 0; i <= 26; i++) { const a = s * lerp(-AI * 0.97, AO * 1.06, i / 26); line.push(sph(a, up(a) - 0.03, re * 1.055)); ll.push(sph(a, lo(a) - 0.01, re * 1.052)); }
  const l1 = mesh(taper(line, t => 0.0004 + 0.0024 * Math.sin(Math.PI * clamp(t * 0.72 + 0.03, 0, 1)) , 8), dark), l2 = mesh(taper(ll, t => 0.0002 + 0.0009 * sstep(0.3, 0.9, t), 6), M('#a8624e')); l1.castShadow = l2.castShadow = false; U.add(l1); E.add(l2);
  const lg = []; for (let i = 0; i < 14; i++) { const t = i / 13, a = s * lerp(-AI * 0.62, AO * 1.0, t), e = up(a), b = sph(a, e - 0.025, re * 1.055), L = lerp(0.006, 0.0145, sstep(0, 0.8, t)) * (i % 2 ? 0.82 : 1), o = V(s * lerp(-0.25, 0.95, t), 0.5, 0.9).normalize(); lg.push(taper([b, b.clone().addScaledVector(o, L * 0.5).add(V(0, -0.0006, 0)), b.clone().addScaledVector(o, L * 0.85).add(V(0, L * 0.28, 0)), b.clone().addScaledVector(o, L).add(V(0, L * 0.62, 0))], k => 0.00115 * (1 - k) + 0.00012, 5)); }
  const lm = mesh(mergeGeometries(lg), dark); lm.castShadow = false; U.add(lm);
  return { U, orb, shut: -(f.lidU + f.lidL * 0.92) * D2R };
}

function ear(head, s, f, mat) {
  const e = grp(head, s * f.A * 0.985, -0.012, -0.012); e.rotation.set(0, s * 0.42, -s * 0.1);
  e.add(ball(0.036, mat, 0, 0, 0, 0.36, 1.12, 0.78), ball(0.013, mat, 0, -0.034, 0.004, 0.6, 1, 1));
  const h = torus(0.028, 0.0058, mat, s * 0.008, 0.005, -0.002, 0, Math.PI / 2, 0); h.scale.set(0.8, 1.16, 1); const i = torus(0.016, 0.004, mat, s * 0.012, 0, 0.002, 0, Math.PI / 2, 0); i.scale.set(0.8, 1.2, 1); e.add(h, i, ball(0.012, M('#d98d74'), s * 0.0075, -0.002, 0.004, 0.4, 1.2, 0.9));
}

export function buildHead(id, d) {
  const f = { A: 0.182, B: 0.212, BL: 0.182, C: 0.188, jaw: 0.13, eyeX: 0.0675, eyeY: 0.002, noseY: -0.047, nose: 0.025, mouthY: -0.097, mouthW: 0.042, smile: 0.012, cheek: 0.011, chin: 0.006, open: 0, lidU: 35, lidL: 27, tilt: 4, iris: 32, browY: 0.058, browArch: 0.011, browT: 0.0105, blushA: 0.5, freckles: 0, lip: '#cf6f68', lip2: '#de8079', ...d.face };
  const S = makeSkull(f), head = new THREE.Group(); head.userData.dyn = true;
  const phys = { phys: true, raw: 1, roughness: 0.5, sheen: 0.22, sheenRoughness: 0.45, sheenColor: new THREE.Color('#ffc4a8'), specularIntensity: 0.75 };
  const face = skinFx(M('#ffffff', { map: faceTexture(id, d, f, S), normalMap: pores(), normalScale: new THREE.Vector2(0.35, 0.35), ...phys })), skin = skinFx(M('#' + new THREE.Color(d.skin).lerp(new THREE.Color('#b8775c'), 0.12).getHexString(), phys));
  head.add(mesh(skullGeo(f, S), face)); const eyes = [-1, 1].map(s => buildEye(head, s, id, d, f, S, skin, face)); for (const s of [-1, 1]) ear(head, s, f, skin);
  if (f.open) { // חיוך רחב עם שיניים
    // רצועת שיניים אחת רכה, עם הפרדות עדינות
    const tt = T('teeth', 1024, 1, (g, W2, H2) => { const q = g.createLinearGradient(0, 0, 0, H2); q.addColorStop(0, '#f3e6da'); q.addColorStop(0.3, '#fffdf8'); q.addColorStop(1, '#ffffff'); g.fillStyle = q; g.fillRect(0, 0, W2, H2); g.filter = 'blur(2px)'; g.strokeStyle = 'rgba(190,160,145,.42)'; g.lineWidth = 3; for (const e of [0, 0.105, 0.205, 0.305]) for (const k of [-1, 1]) { const X = W2 * (0.5 + k * e); g.beginPath(); g.moveTo(X, H2 * 0.12); g.lineTo(X, H2); g.stroke(); } }, 128);
    const NX = 72, NY = 8, tp = [], tu = [], ti = [], tw = f.mouthW * 0.93; for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) { const u = i / NX, x = lerp(-tw, tw, u), v = j / NY, k = S.inM(x), full = S.openTop(x) - S.openBot(x), hh = Math.min(full * 0.98, f.open * 0.74 * k ** 0.45), y = S.openTop(x) + 0.002 - v * hh, z = S.sz(x, S.mouthLine(x) + 0.012) - 0.0052 + 0.0016 * Math.sin(v * 3.14) - 0.002 * v; tp.push(x, y, z); tu.push(u, 1 - v); if (i < NX && j < NY) { const a = j * (NX + 1) + i, b = a + NX + 1; ti.push(a, b, a + 1, a + 1, b, b + 1); } }
    const tg = new THREE.BufferGeometry(); tg.setAttribute('position', new THREE.Float32BufferAttribute(tp, 3)); tg.setAttribute('uv', new THREE.Float32BufferAttribute(tu, 2)); tg.setIndex(ti); tg.computeVertexNormals(); const tm = mesh(tg, M('#ffffff', { phys: true, map: tt, roughness: 0.25, clearcoat: 0.6, emissive: '#fff4ea', emissiveIntensity: 0.1 })); tm.castShadow = false; head.add(tm);
    head.add(ball(0.024, M('#d9686c', { roughness: 0.35 }), 0, S.openBot(0) + 0.0015, S.sz(0, f.mouthY + 0.012) - 0.018, 1.05, 0.34, 0.6));
    const lm = M(f.lip2, { phys: true, roughness: 0.34, clearcoat: 0.3 }), a = [], b = []; for (let i = 0; i <= 28; i++) { const X = lerp(-f.mouthW, f.mouthW, i / 28), z = y => S.sz(X, S.mouthLine(X) + 0.012) * 0.45 + S.sz(X, S.openBot(X) - 0.008) * 0.55; const yt = S.openTop(X) + 0.0025 * S.inM(X) - 0.0014 * Math.exp(-((X / 0.006) ** 2)), yb = S.openBot(X) - 0.0025 * S.inM(X); a.push(V(X, yt, S.sz(X, S.mouthLine(X) + 0.009) - 0.0012)); b.push(V(X, yb, S.sz(X, S.openBot(X) - 0.006) - 0.0012)); }
    head.add(mesh(taper(a, t => 0.0008 + 0.0038 * Math.sin(Math.PI * t) ** 0.6, 10), lm), mesh(taper(b, t => 0.0008 + 0.0052 * Math.sin(Math.PI * t) ** 0.7, 10), lm));
  }
  buildHair(head, id, d, f); return { head, eyes };
}

// ================= שיער =================
const hairTex = () => T('hairstreak', 512, 1, (g, s) => { g.fillStyle = '#e2e2e2'; g.fillRect(0, 0, s, s); for (let i = 0; i < 620; i++) { const x = Math.random() * s; g.strokeStyle = i % 2 ? '#fff' : '#6d6d6d'; g.globalAlpha = 0.12 + Math.random() * 0.45; g.lineWidth = 0.7 + Math.random() * 2.2; g.beginPath(); g.moveTo(x, 0); g.bezierCurveTo(x + Math.random() * 6 - 3, s / 3, x + Math.random() * 6 - 3, s * 0.66, x, s); g.stroke(); } });
const bumpTex = () => { const t = hairTex().clone(); t.colorSpace = THREE.NoColorSpace; t.needsUpdate = true; return t; };

function lock(pts, rFn, flat, colFn) { // קווצה שטוחה, מכוונת כלפי חוץ
  const c = new THREE.CatmullRomCurve3(pts), n = pts.length, rad = rFn(0.4) < 0.006 ? (LITE ? 2 : 3) : LITE ? 3 : 5, pos = [], uv = [], col = [], idx = [], k = new THREE.Color(), p = V(), t = V(), o = V(), b = V();
  for (let i = 0; i <= n; i++) {
    const u = i / n; c.getPoint(u, p); c.getTangent(u, t); o.set(p.x, Math.max(0, p.y) * 0.9, p.z).normalize(); o.addScaledVector(t, -o.dot(t)).normalize(); b.crossVectors(t, o); const r = rFn(u);
    for (let j = 0; j <= rad; j++) { const a = j / rad * Math.PI * 2, x = Math.cos(a) * r, y = Math.sin(a) * r * flat; pos.push(p.x + b.x * x + o.x * y, p.y + b.y * x + o.y * y, p.z + b.z * x + o.z * y); uv.push(j / rad * 1.0, u * 1.5); colFn(k, u, a); col.push(k.r, k.g, k.b); }
  }
  for (let i = 0; i < n; i++) for (let j = 0; j < rad; j++) { const a = i * (rad + 1) + j, m = a + rad + 1; idx.push(a, m, a + 1, m, m + 1, a + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}

function buildHair(head, id, d, f) {
  const c0 = new THREE.Color(d.hair[0]), c1 = new THREE.Color(d.hair[1]), geos = [], shade = []; let seed = 1234 + id.length * 77; const rr = (a, b) => { seed = (seed * 16807) % 2147483647; return a + (b - a) * (seed / 2147483647); };
  const mat = M('#d6dce4', { phys: true, vertexColors: true, map: hairTex(), bumpMap: bumpTex(), bumpScale: LITE ? 0.9 : 2.6, raw: 1, roughness: LITE ? 0.6 : 0.44, specularIntensity: LITE ? 0.34 : 0.55, specularColor: new THREE.Color('#ffcf9f'), envMapIntensity: 0.55, sheen: 0.22, sheenRoughness: 0.4, sheenColor: new THREE.Color(d.hair[1]).lerp(new THREE.Color('#ffd0a0'), 0.35) });
  ori = id === 'ori', sh = id === 'shachari', part = ori ? 0.2 : sh ? -0.16 : 0;
  // בסיס על הקרקפת
  const g = new THREE.SphereGeometry(1, 120, 80), p = g.attributes.position, u = g.attributes.uv, col = new Float32Array(p.count * 3), k = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), z = p.getZ(i), px = x - part, hl = 0.8 - 0.62 * Math.abs(px) ** 1.25;
    const lim = 0.1, fc = sstep(-0.03, 0.045, hl - y) * sstep(lim, lim + 0.12, z), nk = sstep(-0.5, -0.78, y);
    const ang = Math.atan2(z, Math.abs(px) + 0.05);
    const gr = Math.sin(ang * 38) * 0.0016 + Math.sin(ang * 91 + 1) * 0.0008, r = lerp(1.055, 0.86, Math.max(fc, nk));
    const rp = 0.013 * sstep(0.55, 0.95, y) * (1 - Math.exp(-((px / 0.055) ** 2)));
    p.setXYZ(i, x * (f.A * r + gr + rp * 0.4), y * ((y < 0 ? f.BL * 0.97 : f.B) * r + gr + rp), z * (f.C * r * (z < 0 ? 1.05 : 1) + gr)); u.setXY(i, ang * 2.2, y * 0.8);
    k.copy(c0).lerp(c1, clamp(0.2 + Math.sin(ang * 23) * 0.13 + Math.sin(ang * 57) * 0.07, 0, 1)); k.toArray(col, i * 3);
  }
  g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.computeVertexNormals(); geos.push(g);
  const strand = (pts, r0, r1 = 0.003, tint = 0, flat = 0.55) => { const j = rr(-0.13, 0.13); geos.push(lock(pts, t => (t < 0.1 ? lerp(r0 * 0.45, r0, t / 0.1) : lerp(r0, r1, ((t - 0.1) / 0.9) ** 2.2)), flat, (q, t, a) => q.copy(c0).lerp(c1, clamp(0.1 + j + tint + t ** 1.4 * d.tips + Math.sin(a * 2) * 0.05, 0, 1)))); };
  {
    const L = ori ? 0.42 : sh ? 0.4 : 0.29, amp = ori ? 0.024 : sh ? 0.02 : 0.014, turns = ori ? 3.5 : sh ? 3 : 2.1, N = Math.round((ori ? 178 : sh ? 184 : 164) * (LITE ? 0.9 : 1));
    const hang = (a, len, layer, ph, r0, tint = 0, th0 = 0.3) => {
      const sx = Math.sin(a), cz = Math.cos(a), rot = sx > 0 ? 1 : -1, pts = [], q = 1.05 + layer * 0.034, n = 24, am = amp * rr(0.75, 1.25), tr = turns * rr(0.85, 1.15);
      for (let i = 0; i <= n; i++) {
        const t = i / n, sc = 0.36; let x, y, z;
        if (t < sc) { const th = lerp(th0 + layer * 0.1, 1.5, t / sc); x = sx * Math.sin(th) * f.A * q; z = cz * Math.sin(th) * f.C * q; y = Math.cos(th) * f.B * q; x += part * 0.1 * (1 - t / sc); }
        else { const e = (t - sc) / (1 - sc), fl = 1 + (ori ? 0.36 : 0.2) * Math.sin(e * 1.9) + 0.05 * sstep(0.7, 1, e) * (ori ? 1 : -2.2); x = sx * f.A * q * fl; z = cz * f.C * q * fl; y = 0.07 * f.B * q - e * len; }
        const cu = sstep(sc * 0.5, 0.62, t), w = ph + t * tr * 6.283; x += (sx * Math.cos(w) + cz * Math.sin(w) * rot) * am * cu; z += (cz * Math.cos(w) - sx * Math.sin(w) * rot) * am * cu; pts.push(V(x, y, z));
      }
      strand(pts, r0, 0.0046, tint);
    };
    for (let i = 0; i < N; i++) { const a = lerp(1.0, Math.PI * 2 - 1.0, (i + rr(0.1, 0.9)) / N), fr = sstep(0, 0.6, Math.cos(a)); hang(a, L * rr(0.78, 1.08) * (1 - 0.1 * fr), i % 4, rr(0, 6.28), ori ? rr(0.009, 0.017) : rr(0.011, 0.02)); }
    for (let i = 0; i < (LITE ? 80 : 150); i++) hang(lerp(0.95, Math.PI * 2 - 0.95, rr(0, 1)), L * rr(0.7, 1.12), rr(2.5, 4.6), rr(0, 6.28), rr(0.0036, 0.0052), 0.16); // שערות דקות
    { // שכבה מלאה מתחת לקווצות: בלעדיה הבד הבהיר מציץ בין השערות ומנצנץ בהליכה
      const A2 = 150, n = 26, P3 = [], U = [], CC = [], I = [], kc = new THREE.Color();
      for (let j = 0; j <= A2; j++) { const a = lerp(1.02, Math.PI * 2 - 1.02, j / A2), sx = Math.sin(a), cz = Math.cos(a), ln = L * (0.965 + 0.022 * Math.sin(j * 0.95) + 0.03 * Math.sin(j * 0.41 + 1)) * (1 - 0.12 * sstep(0, 0.6, cz)), rp = 1 + 0.012 * Math.sin(j * 1.26);
        for (let i = 0; i <= n; i++) { const t = i / n, sc = 0.36, q = (1.035 + 0.03 * sstep(0.6, 1, t)) * rp; let x, y, z; if (t < sc) { const th = lerp(0.4, 1.5, t / sc); x = sx * Math.sin(th) * f.A * q; z = cz * Math.sin(th) * f.C * q; y = Math.cos(th) * f.B * q; } else { const e = (t - sc) / (1 - sc), fl = 1 + (ori ? 0.36 : 0.2) * Math.sin(e * 1.9) + 0.05 * sstep(0.7, 1, e) * (ori ? 1 : -2.2); x = sx * f.A * q * fl; z = cz * f.C * q * fl; y = 0.07 * f.B * q - e * ln; } P3.push(x, y, z); U.push(j / 9, t * 0.8); kc.copy(c0).lerp(c1, clamp(0.04 + t ** 1.4 * d.tips * 0.7, 0, 1)); CC.push(kc.r, kc.g, kc.b); if (i < n && j < A2) { const b = j * (n + 1) + i; I.push(b, b + n + 1, b + 1, b + 1, b + n + 1, b + n + 2); } } }
      const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.Float32BufferAttribute(P3, 3)); bg.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); bg.setAttribute('color', new THREE.Float32BufferAttribute(CC, 3)); bg.setIndex(I); bg.computeVertexNormals(); geos.push(bg); { const pi = [], st = 6; for (let j = 0; j + st <= A2; j += st) for (let i = 0; i + 2 <= n; i += 2) { const b = j * (n + 1) + i, e = b + st * (n + 1); pi.push(b, e, b + 2, b + 2, e, e + 2); } const pg = bg.clone(); pg.setIndex(pi); shade.push(pg); }
    }
    // קווצות שיוצאות מהשביל וממסגרות את הפנים
    const frame = (s, a, len, r0, ph, cr = 0) => { const pts = [], n = 26; for (let i = 0; i <= n; i++) { const t = i / n, sc = 0.46, aa = s * lerp(0.1, a, sstep(0, sc, t)), th = lerp(0.44, 1.45, Math.min(1, t / sc)), q = 1.085; let y = Math.cos(th) * f.B * q, h = Math.sin(th), e = Math.max(0, (t - sc) / (1 - sc)); if (e) y -= e * len; const cu = sstep(0.34, 0.66, t) * amp * 0.95, w = ph + t * turns * 6.283, ff = 1 + 0.16 * Math.sin(e * 2); pts.push(V(Math.sin(aa) * h * f.A * q * ff + part * 0.13 * (1 - t) + Math.cos(w) * cu, y, Math.cos(aa) * h * f.C * q * ff + Math.sin(w) * cu * 0.7 + 0.006 + cr)); } strand(pts, r0, 0.0046, 0.08); };
    if (ori) { for (const [s, a, l, r] of [[-1, 0.86, 0.36, 0.017], [-1, 0.98, 0.4, 0.02], [-1, 1.1, 0.42, 0.02], [1, 0.8, 0.36, 0.016], [1, 0.95, 0.4, 0.02], [1, 1.08, 0.42, 0.02], [1, 0.62, 0.17, 0.0085], [1, 0.7, 0.27, 0.01]]) frame(s, a, l, r, rr(0, 6)); }
    else if (sh) { for (const [s, a, l, r] of [[1, 0.94, 0.36, 0.019], [1, 1.06, 0.4, 0.022], [1, 1.16, 0.41, 0.022], [-1, 0.9, 0.35, 0.018], [-1, 1.02, 0.39, 0.022], [-1, 1.14, 0.41, 0.022], [-1, 0.84, 0.26, 0.008], [1, 0.86, 0.22, 0.007]]) frame(s, a, l, r, rr(0, 6)); for (const q of [-1, 1]) head.add(torus(0.014, 0.0024, GOLD(), q * (f.A + 0.006), -0.063, 0.006, 0, Math.PI / 2, 0)); }
    else for (const s of [-1, 1]) for (const [a, l, r] of [[0.9, 0.25, 0.019], [1.0, 0.28, 0.022], [1.1, 0.29, 0.024], [0.86, 0.2, 0.008]]) frame(s, a, l, r, rr(0, 1.5) + (s > 0 ? 0 : 3.1));
  }
  const hg = mergeGeometries(geos.map(x => x.toNonIndexed()));
  const hm = mesh(hg, mat); hm.castShadow = false; hm.material.userData.noAO = true; head.add(hm);
  { const sg = new THREE.SphereGeometry(1, 20, 14); sg.scale(f.A * 1.1, f.B * 1.06, f.C * 1.12); sg.setAttribute('color', new THREE.BufferAttribute(new Float32Array(sg.attributes.position.count * 3), 3)); shade.push(sg); const s = mesh(mergeGeometries(shade.map(x => x.toNonIndexed())), new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false, side: THREE.DoubleSide })); s.material.userData.noAO = true; s.receiveShadow = false; head.add(s); }
}
