// פינת הסיפור: ספר גדול בגינה שמלמד בכל שבוע את פרשת השבוע
// פסוק מנוקד: ספריא (Tanach with Nikkud, נחלת הכלל). לוח הפרשות: Hebcal, לפי מנהג ארץ ישראל
import * as THREE from 'three';
import DATA from '../assets/parasha.json';
import AUDIO from '../assets/parasha_voice.json';
import * as K from './kit.js';
import { W, every, interact, solid, fx, snd } from './engine.js';
import { voice } from './voice.js';
import { flower } from './house.js';
import { bush } from './nature.js';
const { M, V, grp, rbox, cyl, ball, lathe, tube, torus, WHITE, GOLD } = K, $ = s => document.querySelector(s);
export const NOOK = { x: -16.7, z: 7.3, r: 2.1 };
const PRIZE = 50; // פעם אחת לכל ילדה בכל פרשה

// ---------- איזו פרשה השבוע: השבת הקרובה (או היום, אם שבת) ----------
const ymd = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export function weekOf(now = new Date()) {
  const t = ymd(now), C = DATA.cal; let e = C.find(c => c[0] >= t);
  if (!e) { const n = Math.floor((now - new Date(C.at(-1)[0])) / 6048e5); e = C[n % C.length]; }
  return { key: e[0], list: e.slice(1) };
}
const nameOf = w => 'פרשת ' + w.list.map(i => DATA.p[i].n).join('־');
let week = null, tab = 0, playing = null;

// ---------- הספר הפתוח על המסך ----------
const LISTEN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9.2v5.6h3.9L12 19V5L6.9 9.2z"/><path d="M15.2 8.3a5 5 0 0 1 0 7.4M17.8 5.6a9 9 0 0 1 0 12.8" fill="none" stroke-width="2.2" stroke-linecap="round"/></svg>';
const btn = k => `<button class="hear" data-k="${k}">${LISTEN}<small>להקריא</small></button>`;
function mark() { document.querySelectorAll('#book [data-s]').forEach(e => e.classList.toggle('now', e.dataset.s === playing)); }
function hear(k) {
  if (playing === k) { voice.stop(); return; } voice.stop();
  if (snd.muted) return W.toast('הקול מושתק. לוחצים על ״להשמיע״'); if (!AUDIO[k]) { AUDIO.load?.(parseInt(k)); return W.toast('רגע, ההקראה נטענת...'); } if (voice.play(k, AUDIO, () => { if (playing === k) { playing = null; mark(); } })) { playing = k; mark(); }
}
const doneKey = i => week.key + '/' + i;
function draw() {
  const i = week.list[tab], p = DATA.p[i], me = W.me, sv = W.save[me.id], done = (sv.par || []).includes(doneKey(i));
  const el = $('#book'); el.innerHTML = `<div class="spread"><button class="shut" aria-label="לסגור את הספר">✕</button>
    <div class="page a">${week.list.length > 1 ? `<div class="tabs">${week.list.map((q, k) => `<button data-t="${k}" aria-pressed="${k === tab}">${DATA.p[q].n}</button>`).join('')}</div>` : ''}<h2>פרשת ${p.n}</h2>
      <section data-s="${i}v"><p class="verse">${p.v}</p>${btn(i + 'v')}<p class="ref">${p.ref}</p></section>
      <section class="rashi" data-s="${i}r"><h3>רש״י</h3><p>${p.r}</p>${btn(i + 'r')}</section></div>
    <div class="page b"><section data-s="${i}e"><h3>הסבר</h3><p>${p.e}</p>${btn(i + 'e')}</section><section data-s="${i}s"><h3>מתוך הפרשה</h3><p>${p.s}</p>${btn(i + 's')}</section>
      <div class="ask" data-s="${i}q"><h3>${p.q}${done ? '' : `<span class="prize"><i class="coin"></i>${PRIZE}</span>`}${me.id === 'ori' ? btn(i + 'q') : ''}</h3><div class="ans">${p.a.map((a, k) => `<button data-a="${k}"${done ? ' disabled' : ''}${done && k === p.ok ? ' class="yes"' : ''}>${a}</button>`).join('')}</div><p class="won" role="status">${done ? 'כבר עניתם נכון השבוע. בשבת הבאה תחכה כאן פרשה חדשה!'.replace('עניתם', 'ענית') : ''}</p></div></div></div>`;
  el.querySelector('.shut').onclick = close; el.querySelectorAll('.hear').forEach(b => (b.onclick = () => { snd.init(); hear(b.dataset.k); b.blur(); })); el.querySelectorAll('[data-t]').forEach(b => (b.onclick = () => { voice.stop(); tab = +b.dataset.t; draw(); }));
  el.querySelectorAll('[data-a]').forEach(b => (b.onclick = () => {
    if (+b.dataset.a !== p.ok) { b.classList.add('no'); b.disabled = true; snd.play('wrong'); el.querySelector('.won').textContent = 'כמעט! אפשר לקרוא שוב ולנסות.'; return; }
    voice.stop(); b.classList.add('yes'); el.querySelectorAll('[data-a]').forEach(q => (q.disabled = true)); el.querySelector('.prize')?.remove(); sv.par = [...(sv.par || []), doneKey(i)].slice(-12); W.addCoins(me.id, PRIZE); snd.play('right'); setTimeout(() => snd.play('coin'), 450); me.cheer = 1.4; fx('confetti', me.root.position.clone().add(V(0, 1.4, 0)), 40, { size: 0.13, life: 1.8, up: 2 }); el.querySelector('.won').textContent = `נכון מאוד! קיבלת ${PRIZE} ₪`;
  }));
}
export const reading = () => !$('#book').hidden;
export function open() { week = weekOf(window.__today ? new Date(window.__today) : new Date()); tab = 0; playing = null; draw(); const el = $('#book'); el.hidden = false; el.querySelector('.spread').scrollTop = 0; snd.play('magic'); week.list.forEach(i => AUDIO.load?.(i)); }
export function close() { voice.stop(); $('#book').hidden = true; }
$('#book').addEventListener('click', e => e.target.id === 'book' && close());

// ---------- הפינה בגינה ----------
export function nook(root) {
  const { x, z } = NOOK, g = grp(root, x, 0, z), wood = M('#b98556', { roughness: 0.6 }), wk = weekOf();
  g.add(cyl(1.75, 1.82, 0.12, M('#e6dccb', { roughness: 0.9, surf: 'stone' }), 0, 0.06, 0, 0, 0, 0, 56), torus(1.74, 0.07, M('#f3c4d2', { roughness: 0.6 }), 0, 0.11, 0, Math.PI / 2)); W.plats.push({ x0: x - 1.3, x1: x + 1.3, z0: z - 1.3, z1: z + 1.3, y: 0.12 });
  // קשת פרחים עם שלט
  const arc = []; for (let i = 0; i <= 14; i++) { const a = Math.PI * i / 14; arc.push([Math.cos(a) * 1.45, 1.55 + Math.sin(a) * 1.15, -0.95]); } const pts = [[1.45, 0.05, -0.95], [1.45, 0.8, -0.95], ...arc, [-1.45, 0.8, -0.95], [-1.45, 0.05, -0.95]]; g.add(tube(pts, 0.05, WHITE(), 70, 10));
  const cols = ['#ffffff', '#ffb3cb', '#fff0a8', '#cdb6ff']; for (let i = 0; i < 46; i++) { const u = i / 45, k = u * (pts.length - 1), a = pts[Math.floor(k)], b = pts[Math.min(pts.length - 1, Math.floor(k) + 1)], f = k % 1, s = Math.sin(i * 12.9) * 0.11; g.add(flower(cols[i % 4], K.lerp(a[0], b[0], f) + s, K.lerp(a[1], b[1], f) + Math.cos(i * 7.7) * 0.1, -0.87 + Math.sin(i * 5.1) * 0.06, 0.085)); }
  for (const s of [-1, 1]) { bush(g, s * 1.5, 0.25, -0.98, 0.36, 0.34, 0.3, { n: 60, size: 0.3 }); solid(x + s * 1.45 - 0.12, x + s * 1.45 + 0.12, z - 1.1, z - 0.8, 0, 2); }
  { const t = K.signTex('פרשת השבוע', { w: 1024, h: 240, bg: ['#8f6fd1', '#6d4fb4'], fg: ['#fff3c4', '#ffffff'], edge: '#3f2a78', size: 150 }), m = new THREE.Mesh(new THREE.PlaneGeometry(1.62, 0.38), new THREE.MeshStandardMaterial({ map: t.clone(), roughness: 0.6 })); m.material.map.repeat.set(1, 1); m.position.set(0, 2.2, -0.838); g.add(rbox(1.74, 0.5, 0.07, 0.03, WHITE(), 0, 2.2, -0.88), m); for (const s of [-1, 1]) g.add(cyl(0.012, 0.012, 0.42, WHITE(), s * 0.62, 2.5, -0.9)); }
  // עמוד קריאה וספר פתוח
  g.add(lathe([[0.001, 0], [0.34, 0], [0.34, 0.05], [0.2, 0.1], [0.085, 0.2], [0.07, 0.5], [0.12, 0.66], [0.09, 0.72], [0.001, 0.72]], wood, 0, 0.12, -0.15)); solid(x - 0.45, x + 0.45, z - 0.45, z + 0.2, 0, 1.1);
  const b = grp(g, 0, 0.9, -0.15); b.rotation.x = 0.62; b.add(rbox(1.14, 0.05, 0.78, 0.02, wood, 0, 0, 0), rbox(1.08, 0.035, 0.72, 0.015, M('#7d5cc6', { roughness: 0.5 }), 0, 0.045, 0)); for (const s of [-1, 1]) b.add(rbox(1.14, 0.05, 0.05, 0.02, wood, 0, 0.045, s * 0.385));
  const tx = page(wk), W1 = 0.51, D = 0.66, N = 14; for (const s of [-1, 1]) {
    const geo = new THREE.PlaneGeometry(W1, D, N, 1).rotateX(-Math.PI / 2), P = geo.attributes.position, u = geo.attributes.uv; for (let i = 0; i < P.count; i++) { const t = (P.getX(i) + W1 / 2) / W1, k = s > 0 ? t : 1 - t; P.setY(i, 0.068 + 0.06 * Math.sin(Math.PI * Math.min(1, k * 1.02) ** 0.6) * (1 - k * 0.35)); u.setX(i, (s > 0 ? 0.5 : 0) + u.getX(i) * 0.5); } geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: tx, roughness: 0.85, side: THREE.DoubleSide, emissive: '#ffedc4', emissiveMap: tx, emissiveIntensity: 0.05 })); m.position.x = s * W1 / 2; m.receiveShadow = true; b.add(m); b.add(rbox(W1 - 0.01, 0.03, D - 0.01, 0.01, M('#f3e8d2', { roughness: 0.9 }), s * W1 / 2, 0.062, 0));
  }
  b.add(rbox(0.035, 0.006, 0.8, 0.002, M('#ff6f9a', { roughness: 0.5 }), 0.03, 0.09, 0.06));
  // כריות ישיבה
  for (const [s, c] of [[-1, '#ff9dbb'], [1, '#9fd3f0']]) { g.add(rbox(0.56, 0.2, 0.56, 0.1, M(c, { roughness: 0.95 }), s * 0.98, 0.22, 0.42, 0, s * 0.5), ball(0.03, GOLD(), s * 0.98, 0.32, 0.42)); }
  // נורות ונצנוצים
  const L = { pos: V(x + 0.5, 2.5, z + 1.7), on: true, color: '#ffd98a' }; W.lamps.push(L); let t = 0; every(dt => { if ((t -= dt) < 0) { t = 0.55; if (W.me && Math.hypot(W.me.root.position.x - x, W.me.root.position.z - z) < 22) fx('spark', V(x + (Math.random() - 0.5) * 0.9, 1.15, z - 0.1), 1, { size: 0.1, life: 1.6, up: 0.7, speed: 0.15, g: 0, color: '#ffe08a' }); } });
  interact({ pos: V(x, 0.12, z), r: 1.7, prio: 0.3, label: () => 'לקרוא את ' + nameOf(weekOf()), act: open });
}
function page(wk) { // הדפים של הספר בגינה מציגים את הפרשה של השבוע
  const c = document.createElement('canvas'); c.width = 1024; c.height = 662; const g = c.getContext('2d'), p = DATA.p[wk.list[0]]; g.fillStyle = '#fffaf0'; g.fillRect(0, 0, 1024, 662); const q = g.createLinearGradient(420, 0, 604, 0); q.addColorStop(0, 'rgba(120,80,40,0)'); q.addColorStop(0.5, 'rgba(120,80,40,.34)'); q.addColorStop(1, 'rgba(120,80,40,0)'); g.fillStyle = q; g.fillRect(420, 0, 184, 662);
  g.direction = 'rtl'; g.textAlign = 'center'; g.fillStyle = '#6d4fb4'; g.font = `700 62px ${K.FONT}`; g.fillText('פרשת', 768, 110); let z = 96; do g.font = `700 ${z -= 4}px ${K.FONT}`; while (g.measureText(nameOf(wk).slice(5)).width > 400); g.fillStyle = '#e2487d'; g.fillText(nameOf(wk).slice(5), 768, 205);
  g.fillStyle = '#4a2f55'; const wrap = (t, x, y, w, f, lh, max) => { g.font = f; let l = '', n = 0; for (const k of t.split(' ')) { if (g.measureText(l + ' ' + k).width > w) { g.fillText(l, x, y + n * lh); l = k; if (++n >= max) return; } else l += (l ? ' ' : '') + k; } g.fillText(l, x, y + n * lh); }; wrap(p.v, 768, 300, 400, '500 40px FrankRuhl, serif', 62, 6); g.fillStyle = '#6d4fb4'; g.font = `700 46px ${K.FONT}`; g.fillText('רש״י', 256, 110); g.fillStyle = '#4a2f55'; wrap(p.r.replace(/<[^>]+>/g, ''), 256, 180, 390, '500 36px FrankRuhl, serif', 56, 9);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
