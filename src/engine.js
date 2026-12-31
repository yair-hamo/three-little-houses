// מצב העולם: התנגשויות, אינטראקציות, אנימציות, חלקיקים וסאונד
import * as THREE from 'three';
import { T, V, clamp, heartShape, starShape, mesh, M } from './kit.js';
import { STINGS, decode, startMusic } from './music.js';

export const W = {
  scene: null, solids: [], plats: [], ramps: [], its: [], ups: [], lamps: [], movables: [], houses: [], tweens: [], night: 0, nightTarget: 0, time: 0, girls: [], me: null,
};
export const every = fn => W.ups.push(fn);
export function tween(dur, fn, done) { W.tweens.push({ t: 0, dur, fn, done }); }
export const ease = t => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
export const back = t => 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2;

export function solid(x0, x1, z0, z1, y0, y1, o = {}) { const s = { x0, x1, z0, z1, y0, y1, on: true, ...o }; W.solids.push(s); return s; }
export function plat(x0, x1, z0, z1, y) { W.plats.push({ x0, x1, z0, z1, y }); }
export function ramp(x0, x1, z0, z1, y0, y1) { W.ramps.push({ x0, x1, z0, z1, y0, y1 }); }
export const STEP = 0.36;
export function ground(x, z, y, info) {
  let g = 0; if (info) info.s = null;
  for (const p of W.plats) if (p.y > g && p.y <= y + STEP && x > p.x0 && x < p.x1 && z > p.z0 && z < p.z1) { g = p.y; }
  for (const r of W.ramps) if (x > r.x0 && x < r.x1 && z > r.z0 && z < r.z1) { const h = r.y0 + (r.y1 - r.y0) * (x - r.x0) / (r.x1 - r.x0); if (h > g && h <= y + 0.5) g = h; }
  for (const s of W.solids) if (s.on && s.y1 > g && s.y1 <= y + STEP && x > s.x0 - 0.08 && x < s.x1 + 0.08 && z > s.z0 - 0.08 && z < s.z1 + 0.08) { g = s.y1; if (info) info.s = s; }
  return g;
}
export function ceiling(x, z, y0, y1) { for (const p of W.plats) { const u = p.y - 0.2; if (p.y > 1 && u >= y0 && u < y1 && x > p.x0 && x < p.x1 && z > p.z0 && z < p.z1) return true; } return false; }
export function collide(p, r, h, skip) {
  let hit = false;
  for (let k = 0; k < 2; k++) for (const s of W.solids) {
    if (!s.on || s === skip || p.y + STEP >= s.y1 || p.y + h <= s.y0) continue;
    const cx = clamp(p.x, s.x0, s.x1), cz = clamp(p.z, s.z0, s.z1), dx = p.x - cx, dz = p.z - cz, d2 = dx * dx + dz * dz;
    if (d2 >= r * r) continue; hit = true;
    if (d2 > 1e-9) { const d = Math.sqrt(d2), k2 = (r - d) / d; p.x += dx * k2; p.z += dz * k2; }
    else { const e = [p.x - s.x0, s.x1 - p.x, p.z - s.z0, s.z1 - p.z], m = Math.min(...e), i = e.indexOf(m); if (i === 0) p.x = s.x0 - r; else if (i === 1) p.x = s.x1 + r; else if (i === 2) p.z = s.z0 - r; else p.z = s.z1 + r; }
  }
  return hit;
}
// אינטראקציה: {pos, r, label, act, alt, altLabel, obj}
export function interact(o) { o.r ??= 1.25; o.on ??= true; if (o.obj) o.obj.userData.it = o; W.its.push(o); return o; }

// ---------- חפצים שאפשר להרים ----------
export function movable(obj, { r = 0.25, h = 0.4, name = 'החפץ', act, label, block = false, id } = {}) {
  obj.userData.dyn = true; W.scene.attach(obj);
  const m = { obj, r, h, name, id, held: null };
  if (block) { m.solid = solid(0, 0, 0, 0, 0, 0); }
  m.sync = () => { const p = obj.position; m.it.pos.copy(p); if (m.solid) Object.assign(m.solid, { x0: p.x - r, x1: p.x + r, z0: p.z - r, z1: p.z + r, y0: p.y, y1: p.y + h, on: !m.held }); };
  m.it = interact({ pos: V(), obj, r: 1.1, mov: m, label: label || (() => 'להרים את ' + name), act: act ? () => act(m) : () => W.pick(m), alt: act ? () => W.pick(m) : null, altLabel: () => 'להרים' });
  W.movables.push(m); obj.updateMatrixWorld(true); m.sync(); return m;
}

// ---------- חלקיקים ----------
const PT = {};
const emojiShape = { heart: '#ff6f91', star: '#ffd34d', bubble: '#d8f3ff', drop: '#8fd8ff', note: '#a987dd', spark: '#fff3b0', z: '#ffffff', smoke: '#ffffff', confetti: '#ffffff' };
function ptex(k) {
  return PT[k] ??= T('pt' + k, 64, 1, g => {
    g.translate(32, 32); g.fillStyle = '#fff'; g.strokeStyle = '#fff';
    if (k === 'heart') { g.beginPath(); g.moveTo(0, 24); g.bezierCurveTo(-46, -8, -22, -36, 0, -12); g.bezierCurveTo(22, -36, 46, -8, 0, 24); g.fill(); }
    else if (k === 'star') { g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * 0.6283 - 1.57, r = i % 2 ? 12 : 28; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.fill(); }
    else if (k === 'bubble') { g.globalAlpha = 0.35; g.beginPath(); g.arc(0, 0, 26, 0, 7); g.fill(); g.globalAlpha = 1; g.lineWidth = 3; g.stroke(); g.beginPath(); g.arc(-9, -9, 6, 0, 7); g.fill(); }
    else if (k === 'note') { g.beginPath(); g.ellipse(-8, 16, 11, 8, -0.4, 0, 7); g.fill(); g.lineWidth = 5; g.beginPath(); g.moveTo(2, 14); g.lineTo(2, -24); g.quadraticCurveTo(8, -12, 20, -10); g.stroke(); }
    else if (k === 'z') { g.font = '700 48px Fredoka,Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('z', 0, 0); }
    else if (k === 'confetti') g.fillRect(-14, -8, 28, 16);
    else { const r = g.createRadialGradient(0, 0, 0, 0, 0, 30); r.addColorStop(0, '#fff'); r.addColorStop(0.4, 'rgba(255,255,255,.7)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.beginPath(); g.arc(0, 0, 30, 0, 7); g.fill(); }
  });
}
const pool = []; let pi = 0;
export function initParticles() {
  for (let i = 0; i < 260; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthWrite: false })); s.visible = false; s.userData.p = { life: 0 }; W.scene.add(s); pool.push(s); }
  every(dt => { for (const s of pool) { const p = s.userData.p; if (p.life <= 0) continue; p.life -= dt; if (p.life <= 0) { s.visible = false; continue; } p.v.y += p.g * dt; s.position.addScaledVector(p.v, dt); s.material.rotation += p.spin * dt; const f = p.life / p.max; s.material.opacity = Math.min(1, f * 2.5); s.scale.setScalar(p.size * (0.5 + 0.5 * Math.min(1, (1 - f) * 6))); } });
}
export function fx(kind, pos, n = 8, o = {}) {
  for (let i = 0; i < n; i++) {
    const s = pool[pi++ % pool.length], p = s.userData.p, sp = o.speed ?? 1, r = () => Math.random() - 0.5;
    s.material.map = ptex(kind); s.material.needsUpdate = true; s.material.color.set(kind === 'confetti' ? ['#ff6f91', '#ffd34d', '#7ed6a5', '#6fb7ff', '#b48cf2'][i % 5] : o.color || emojiShape[kind]); s.material.rotation = kind === 'confetti' ? Math.random() * 6 : 0;
    s.position.set(pos.x + r() * (o.spread ?? 0.4), pos.y + r() * (o.spreadY ?? 0.3), pos.z + r() * (o.spread ?? 0.4));
    p.v = V(r() * 1.6 * sp, (o.up ?? 1) * (0.6 + Math.random() * 0.8) * sp, r() * 1.6 * sp); p.g = o.g ?? (kind === 'confetti' || kind === 'drop' ? -4 : 0.1); p.max = p.life = (o.life ?? 1.3) * (0.7 + Math.random() * 0.6); p.size = (o.size ?? 0.16) * (0.7 + Math.random() * 0.6); p.spin = kind === 'confetti' ? r() * 14 : 0; s.visible = true;
  }
}

// ---------- סאונד (מיוצר בקוד) ----------
let ac, master, noiseBuf; const bufs = {}; export const snd = { muted: false };
snd.init = () => {
  if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
  ac = new (window.AudioContext || window.webkitAudioContext)(); master = ac.createGain(); master.gain.value = snd.muted ? 0 : 0.5; master.connect(ac.destination);
  noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  for (const k in STINGS) decode(ac, STINGS[k]).then(b => (bufs[k] = b));
  snd.music = startMusic(() => ({ night: W.nightTarget > 0.5, duck: snd.duck?.(), talk: snd.talk?.(), muted: snd.muted }));
};
snd.mute = m => { snd.muted = m; if (master) master.gain.value = m ? 0 : 0.5; };
function tone(f, t0, dur, { type = 'sine', vol = 0.3, to, dest = master, a = 0.008 } = {}) {
  if (!ac) return; const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + t0; o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(g).connect(dest); o.start(t); o.stop(t + dur + 0.05);
}
function noise(dur, f, vol = 0.2, q = 1, to) { if (!ac) return; const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime; s.buffer = noiseBuf; s.loop = true; b.type = 'bandpass'; b.frequency.setValueAtTime(f, t); if (to) b.frequency.exponentialRampToValueAtTime(to, t + dur); b.Q.value = q; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); s.connect(b).connect(g).connect(master); s.start(t); s.stop(t + dur); }
// צופר: זוג צינורות מתכת עם הד קצר. לכל מכונית צליל משלה, וכל לחיצה מנגנת תרועה אחרת
let hornN = 0, hornBus = null; snd.car = 'ori';
function hornPlay() {
  if (!ac) return; const t0 = ac.currentTime + 0.01;
  if (!hornBus) {
    const comp = ac.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 5; comp.attack.value = 0.002; comp.release.value = 0.12; const out = ac.createGain(); out.gain.value = 1.5; comp.connect(out).connect(master); hornBus = ac.createGain(); hornBus.connect(comp);
    const n = ac.sampleRate * 0.7 | 0, ir = ac.createBuffer(2, n, ac.sampleRate); for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 4; } const cv = ac.createConvolver(), w = ac.createGain(); cv.buffer = ir; w.gain.value = 0.3; hornBus.connect(cv).connect(w).connect(comp);
  }
  // [התחלה, משך, חצאי טונים]
  const S = snd.car === 'shachari' ? { base: 349.2, ch: [0, 4, 7], bright: 2300, P: [[[0, 0.13, 0], [0.19, 0.5, 0]], [[0, 0.12, 0], [0.15, 0.12, 0], [0.3, 0.12, 0], [0.45, 0.24, 5], [0.72, 0.5, 9]], [[0, 0.16, 7], [0.19, 0.16, 4], [0.38, 0.16, 0], [0.57, 0.5, 7]]] }
    : { base: 466.2, ch: [0, 4], bright: 3000, P: [[[0, 0.1, 0], [0.14, 0.1, 0], [0.28, 0.42, 5]], [[0, 0.11, 0], [0.14, 0.11, 4], [0.28, 0.11, 7], [0.42, 0.2, 12], [0.65, 0.11, 7], [0.79, 0.45, 12]], [[0, 0.2, 5], [0.24, 0.2, 0], [0.48, 0.2, 5], [0.72, 0.42, 0]]] };
  for (const [a, d, st] of S.P[hornN++ % 3]) for (const [q, c] of S.ch.entries()) {
    const f = S.base * 2 ** ((st + c) / 12), t = t0 + a, g = ac.createGain(), lp = ac.createBiquadFilter(), pk = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 1.5; lp.frequency.setValueAtTime(900, t); lp.frequency.linearRampToValueAtTime(S.bright * 1.5, t + 0.03); lp.frequency.linearRampToValueAtTime(S.bright, t + d); pk.type = 'peaking'; pk.frequency.value = 1350; pk.Q.value = 1.2; pk.gain.value = 8;
    const v = (S.ch.length > 2 ? 0.21 : 0.3) / (1 + q * 0.25); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v, t + 0.014); g.gain.setValueAtTime(v * 0.9, t + d - 0.03); g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.06); lp.connect(pk).connect(g).connect(hornBus);
    for (const [ty, dt, gn] of [['sawtooth', -5, 0.5], ['sawtooth', 6, 0.5], ['square', 0, 0.28]]) { const o = ac.createOscillator(), og = ac.createGain(); o.type = ty; o.detune.value = dt; o.frequency.setValueAtTime(f * 0.94, t); o.frequency.exponentialRampToValueAtTime(f, t + 0.025); og.gain.value = gn; o.connect(og).connect(lp); o.start(t); o.stop(t + d + 0.09); }
  }
}
snd.play = k => {
  if (STINGS[k]) { if (!bufs[k]) return; const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = bufs[k]; g.gain.value = k === 'wrong' ? 0.7 : 0.95; s.connect(g).connect(master); s.start(); return; }
  ({
    step: () => noise(0.06, 380, 0.05, 1), jump: () => tone(300, 0, 0.18, { to: 620, vol: 0.12 }), boing: () => { tone(130, 0, 0.4, { to: 430, vol: 0.28 }); tone(262, 0.02, 0.3, { to: 860, vol: 0.06, type: 'triangle' }); noise(0.09, 260, 0.16, 1); },
    door: () => { noise(0.35, 500, 0.12, 5, 900); tone(180, 0, 0.25, { vol: 0.1, type: 'triangle', to: 260 }); }, click: () => { tone(1200, 0, 0.05, { vol: 0.12, type: 'square' }); },
    pop: () => tone(520, 0, 0.1, { to: 980, vol: 0.2 }), put: () => tone(260, 0, 0.12, { to: 150, vol: 0.22, type: 'triangle' }), water: () => noise(0.5, 1500, 0.12, 0.8), flush: () => noise(1.6, 1400, 0.3, 0.7, 240),
    horn: () => hornPlay(),
    woof: () => { tone(330, 0, 0.11, { type: 'sawtooth', vol: 0.12, to: 180 }); tone(350, 0.18, 0.13, { type: 'sawtooth', vol: 0.12, to: 170 }); }, meow: () => tone(620, 0, 0.45, { type: 'triangle', vol: 0.16, to: 420 }), tweet: () => [2100, 2500, 2300].forEach((f, i) => tone(f, i * 0.1, 0.09, { to: f * 1.25, vol: 0.09 })),
    whee: () => tone(420, 0, 1.4, { to: 1250, vol: 0.09 }), engine: () => tone(85, 0, 0.13, { type: 'triangle', vol: 0.12, to: 95 }),
  })[k]?.();
};
