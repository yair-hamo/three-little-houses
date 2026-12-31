// חידות חשבון בתלת מימד, לפי כיתה: אורי א׳, הדר ב׳, שחרי ה׳
import * as THREE from 'three';
import * as K from './kit.js';
import { voice, voiceOf, chat } from './voice.js';
import { W, every, tween, back, interact, fx, snd } from './engine.js';
const { M, V, mesh, grp, rbox, ball, cyl, torus, extrude, GOLD, WHITE, lerp } = K;
const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), pick = a => a[Math.floor(Math.random() * a.length)], gcd = (a, b) => (b ? gcd(b, a % b) : a), fr = (n, d) => { const g = gcd(n, d); n /= g; d /= g; return d === 1 ? String(n) : `${n}/${d}`; };
const near = (a, step = 1) => { const s = new Set(); for (let i = 0; s.size < 2 && i < 60; i++) { const v = a + pick([-3, -2, -1, 1, 2, 3]) * step; if (v >= 0 && v !== a) s.add(v); } return [...s]; };
const E = (q, x, a, wrong, hint, extra = {}) => ({ q, x, a: String(a), wrong: wrong.map(String), hint, ...extra });

const G1 = [ // כיתה א׳
  l => { const m = [6, 10, 20][l], a = R(1, m - 2), b = R(1, Math.min(m - a, l === 2 ? 10 : 6)); return E('כמה זה?', `${a} + ${b} = ?`, a + b, near(a + b), `נספור מ־${a} עוד ${b} צעדים`, { v: `a${a}_${b}`, ...(a + b <= 10 && { dots: [a, b] }) }); },
  l => { const m = [6, 10, 20][l], a = R(3, m), b = R(1, Math.min(a - 1, l === 2 ? 8 : 5)); return E('כמה זה?', `${a} - ${b} = ?`, a - b, near(a - b), `נתחיל מ־${a} ונספור ${b} אחורה`, { v: `s${a}_${b}`, ...(a <= 10 && { dots: [a, 0], cross: b }) }); },
  l => { const n = R([3, 4, 6][l], [6, 9, 12][l]); return E('כמה כדורים יש כאן?', '', n, near(n), 'נספור אחד־אחד, לאט', { v: 'count', dots: [n, 0], show: 1 }); },
  l => { const s = [6, 10, 15][l], a = R(1, s - 1); return E('איזה מספר חסר?', `${a} + ? = ${s}`, s - a, near(s - a), `כמה צריך להוסיף ל־${a} כדי להגיע ל־${s}?`, { v: `m${a}_${s}` }); },
  l => { const m = [10, 20, 50][l], s = new Set(); while (s.size < 3) s.add(R(1, m)); const v = [...s].sort((a, b) => b - a); return E('איזה מספר הכי גדול?', '', v[0], [v[1], v[2]], 'מי בא אחרון כשסופרים?', { v: 'max' }); },
  l => { const st = [1, 2, 10][l], a = R(1, 5) * (l === 2 ? 1 : 1), q = l === 2 ? a * 10 - 10 + 10 : a; const b = l === 2 ? Math.min(q, 50) : q; return E('איזה מספר בא אחר כך?', `${b}, ${b + st}, ${b + 2 * st}, ?`, b + 3 * st, near(b + 3 * st, st), `קופצים כל פעם ${st}`, { v: `n${b}_${st}` }); },
];
const G2 = [ // כיתה ב׳
  l => { const m = [30, 60, 100][l], a = R(8, m - 8), b = R(4, m - a); return E('כמה זה?', `${a} + ${b} = ?`, a + b, [...near(a + b, 1).slice(0, 1), a + b + pick([-10, 10])], 'נחבר קודם עשרות ואחר כך יחידות'); },
  l => { const m = [30, 60, 100][l], a = R(14, m), b = R(3, a - 3); return E('כמה זה?', `${a} - ${b} = ?`, a - b, [...near(a - b).slice(0, 1), a - b + 10], 'אפשר לחסר קודם עשרות ואז יחידות'); },
  l => { const a = pick([[2, 5, 10], [2, 3, 4, 5, 10], [3, 4, 6, 7, 8, 9]][l]), b = R(2, l ? 10 : 6); return E('כמה זה?', `${a} × ${b} = ?`, a * b, near(a * b, a), `זה כמו ${b} קבוצות של ${a}`); },
  l => { const p = R(2, l ? 9 : 5), n = R(2, 5); return E(`בחנות יש מדבקה ב־${p} שקלים.\nכמה יעלו ${n} מדבקות?`, '', p * n, near(p * n, p), `${n} פעמים ${p}`); },
  l => { const a = R(12, [25, 50, 80][l]), b = R(4, a - 4); return E(`לאורי היו ${a} פרחים.\nהיא נתנה לשחרי ${b}. כמה נשארו לה?`, '', a - b, near(a - b), `${a} פחות ${b}`); },
  l => { const h = R(3, [10, 20, 45][l]); return E(`כמה זה חצי של ${h * 2}?`, '', h, near(h), 'מחלקים לשני חלקים שווים'); },
  l => { const st = [2, 5, 3][l], a = R(1, 6) * (l === 2 ? 1 : st); return E('איזה מספר בא אחר כך?', `${a}, ${a + st}, ${a + 2 * st}, ?`, a + 3 * st, near(a + 3 * st), `מוסיפים כל פעם ${st}`); },
];
const G5 = [ // כיתה ה׳
  l => { const a = R([12, 23, 34][l], [40, 80, 99][l]), b = l < 2 ? R(3, 9) : R(11, 25); return E('כמה זה?', `${a} × ${b} = ?`, a * b, near(a * b, 10), l < 2 ? `אפשר לפרק: ${Math.floor(a / 10) * 10} × ${b} ועוד ${a % 10} × ${b}` : `${a} × ${Math.floor(b / 10) * 10} ועוד ${a} × ${b % 10}`); },
  l => { const b = R(3, [9, 12, 15][l]), q = R(6, [12, 25, 40][l]); return E('כמה זה?', `${b * q} : ${b} = ?`, q, near(q), `כמה פעמים ${b} נכנס ב־${b * q}?`); },
  l => { if (!l) { const d = pick([5, 6, 7, 8, 9]), a = R(1, d - 2), b = R(1, d - 1 - a); return E('כמה זה?', `${a}/${d} + ${b}/${d} = ?`, fr(a + b, d), [`${a + b}/${d * 2}`, fr(a + b + 1, d)].filter((x, i, s) => s.indexOf(x) === i), 'המכנה זהה, אז מחברים רק את המונים'); } const [p, q] = pick([[2, 4], [3, 6], [2, 6], [2, 8], [5, 10], [2, 3], [3, 4]]), a = 1, b = 1, D = p * q / gcd(p, q), n = a * D / p + b * D / q; return E('כמה זה?', `${a}/${p} + ${b}/${q} = ?`, fr(n, D), [`${a + b}/${p + q}`, fr(n + 1, D) === fr(n, D) ? fr(n + 2, D) : fr(n + 1, D)], `מכנה משותף: ${D}`); },
  l => { const d = pick([3, 4, 5, 8]), n = l ? R(2, d - 1) : 1, u = R(3, 9); return E('כמה זה?', `${n}/${d} × ${d * u} = ?`, n * u, near(n * u, l ? Math.max(2, n) : 2), `קודם מחלקים את ${d * u} ל־${d}, ואז כופלים ב־${n}`); },
  l => { const f = l === 2 ? 100 : 10, a = R(11, 89), b = R(11, 89), A = a / f, B = b / f, s = (a + b) / f, t = l === 2 ? 2 : 1; return E('כמה זה?', `${A.toFixed(t)} + ${B.toFixed(t)} = ?`, +s.toFixed(t), [+(s + 1 / (f / 10)).toFixed(t), +(s - 1 / f).toFixed(t)], 'שמים נקודה מתחת לנקודה ומחברים'); },
  l => { const a = R(4, 12), b = R(3, 9); return l < 2 ? E(`השטיח של שחרי באורך ${a} מטר\nוברוחב ${b} מטר. מה השטח שלו?`, '', a * b, [2 * (a + b), a * b + a].filter((x, i, s) => x !== a * b && s.indexOf(x) === i).concat(near(a * b, 3)).slice(0, 2), 'שטח מלבן = אורך × רוחב') : E(`משולש עם בסיס ${a * 2} ס״מ\nוגובה ${b} ס״מ. מה השטח שלו?`, '', a * b, [a * 2 * b, a * b + b], 'בסיס כפול גובה, לחלק ל־2'); },
  l => { const a = R(3, 12), b = R(2, 9), c = R(2, 9); return E('שימי לב לסדר הפעולות:', l ? `(${a} + ${b}) × ${c} = ?` : `${a} + ${b} × ${c} = ?`, l ? (a + b) * c : a + b * c, l ? [a + b * c, (a + b) * c + c] : [(a + b) * c, a + b * c + b].filter(x => x !== a + b * c), l ? 'קודם מה שבסוגריים' : 'כפל לפני חיבור'); },
  l => { const m = R(6, 20), d = R(1, 5), e = R(0, 4), v = [m - d, m + d + e, m - e]; return E(`מה הממוצע של ${v.join(', ')}?`, '', m, near(m), 'מחברים את כולם ומחלקים ל־3'); },
  l => { const p = pick(l ? [10, 20, 25, 50, 75] : [10, 50, 25]), b = R(2, 10) * 20; return E(`חולצה עולה ${b} שקלים ויש ${p}% הנחה.\nבכמה שקלים היא הוזלה?`, '', b * p / 100, near(b * p / 100, 5), `${p}% זה ${fr(p, 100)} מהמחיר`); },
];
export function makeQ(grade, level) { const S = { 1: G1, 2: G2, 5: G5 }[grade]; for (let k = 0; k < 40; k++) { const q = pick(S)(level); q.wrong = [...new Set(q.wrong)].filter(w => w !== q.a && !/NaN|undefined/.test(w) && +w !== +q.a); if (q.wrong.length >= 2) { q.opts = [q.a, q.wrong[0], q.wrong[1]].sort(() => Math.random() - 0.5); return q; } } }

// ----- ציור ביטוי עם שברים אמיתיים -----
function drawExpr(g, x, cx, cy, size, col) {
  const F = s => (g.font = `800 ${s}px ${K.FONT}`), tk = x.split(' ').map(t => { if (/^\d+\/\d+$/.test(t)) { F(size * 0.62); const [n, d] = t.split('/'); return { n, d, w: Math.max(g.measureText(n).width, g.measureText(d).width) + 16 }; } F(size); return { t, w: g.measureText(t).width }; }), gap = size * 0.26, tot = tk.reduce((a, t) => a + t.w + gap, -gap); let X = cx - tot / 2; g.direction = 'ltr'; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (const t of tk) { g.fillStyle = t.t === '?' ? '#ff5f86' : col; const m = X + t.w / 2; if (t.n) { F(size * 0.62); g.fillText(t.n, m, cy - size * 0.36); g.fillText(t.d, m, cy + size * 0.42); g.fillRect(X, cy - size * 0.035, t.w, size * 0.07); } else { F(size); g.fillText(t.t, m, cy + size * 0.04); } X += t.w + gap; }
}
let cur = null; const boxes = [];
const RC = ['#ff7f9f', '#5fb7f2', '#ffb347'];
export function initMath(spots) {
  const root = grp(W.scene, 0, 0, 0, true); W.mathRoot = root;
  spots.forEach((p, i) => {
    const g = grp(W.scene, p.x, p.y, p.z, true), c = RC[i % 3], q = K.textTex('?', { w: 128, h: 128, bg: c, fg: '#ffffff', size: 112 }), b = grp(g, 0, 0.75, 0, true); b.add(rbox(0.42, 0.42, 0.42, 0.08, M(c, { roughness: 0.25, emissive: c, emissiveIntensity: 0.25 }), 0, 0, 0)); for (const r of [0, 1, 2, 3]) { const m = mesh(new THREE.PlaneGeometry(0.33, 0.33), M('#ffffff', { map: q, emissive: '#ffffff', emissiveMap: q, emissiveIntensity: 0.3 }), Math.sin(r * 1.5708) * 0.214, 0, Math.cos(r * 1.5708) * 0.214, 0, r * 1.5708); m.castShadow = false; b.add(m); } b.add(torus(0.36, 0.014, GOLD(), 0, 0, 0, Math.PI / 2 + 0.3)); K.bake(g);
    every(() => { b.rotation.y = W.time * 1.2 + i; b.position.y = 0.75 + Math.sin(W.time * 2 + i) * 0.08; }); const B = { g, p: p.clone() }; B.it = interact({ pos: p.clone(), obj: g, r: 1.25, prio: 0.35, label: () => 'לפתור חידה ולהרוויח כסף', act: () => startRiddle(B) }); boxes.push(B);
  });
  every(dt => { if (cur) tick(dt); });
}
export const riddleActive = () => !!cur;
export function startRiddle(B) {
  if (cur) endRiddle(); const me = W.me, sv = W.save[me.id], q = makeQ(me.d.grade, sv.level); snd.play('magic'); const cy = W.camYaw(), f = V(-Math.sin(cy), 0, -Math.cos(cy)), r = V(Math.cos(cy), 0, -Math.sin(cy)), p = me.root.position.clone(), c = p.clone().addScaledVector(f, 1.9);
  const g = grp(W.scene, c.x, p.y, c.z, true); g.rotation.y = cy; cur = { q, g, B, tries: 0, c, p0: p, yaw: cy, bub: [], t: 0 }; if (B) { B.g.visible = false; B.it.on = false; }
  const ov = (m, o) => { m.material = m.material.clone(); Object.assign(m.material, { depthTest: false, transparent: true }); m.renderOrder = o; m.castShadow = m.receiveShadow = false; return m; }; const bd = grp(g, 0, 2.5, -0.25, true); bd.rotation.x = 0.06; bd.add(ov(rbox(3.0, 1.36, 0.12, 0.12, M('#fffaf1', { roughness: 0.6 }), 0, 0, 0), 11), ov(rbox(3.18, 1.54, 0.1, 0.16, M(me.d.color, { roughness: 0.3 }), 0, 0, -0.04), 10)); for (const s of [-1, 1]) bd.add(ov(extrude(K.starShape(0.2, 0.1), 0.08, GOLD(), s * 1.55, 0.74, 0.02, 0.02), 12));
  const cv = document.createElement('canvas'); cv.width = 1280; cv.height = 580; const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; const pl = mesh(new THREE.PlaneGeometry(2.86, 1.296), new THREE.MeshBasicMaterial({ map: tx, transparent: true, toneMapped: false, depthTest: false }), 0, 0, 0.066); pl.castShadow = false; pl.renderOrder = 13; bd.add(pl); cur.tx = tx; cur.cv = cv; draw(); bd.scale.setScalar(0.01); tween(0.45, t => bd.scale.setScalar(Math.max(0.01, back(t))));
  q.opts.forEach((o, i) => {
    const b = grp(g, (i - 1) * 1.2, 1.3, 0.15 + (i === 1 ? -0.1 : 0.12), true), m = new THREE.MeshPhysicalMaterial({ color: RC[i], transparent: true, depthTest: false, opacity: 0.9, roughness: 0.06, clearcoat: 1, emissive: RC[i], emissiveIntensity: 0.3 }), s = ball(0.4, m, 0, 0, 0, 1, 1, 1, 36); s.renderOrder = 15; s.castShadow = false; b.add(s);
    const c2 = document.createElement('canvas'); c2.width = c2.height = 256; const x = c2.getContext('2d'); x.shadowColor = 'rgba(60,20,60,.45)'; x.shadowBlur = 10; drawExpr(x, o, 128, 128, o.length > 4 ? 84 : o.length > 3 ? 100 : o.length > 2 ? 118 : 140, '#ffffff'); const t = new THREE.CanvasTexture(c2); t.colorSpace = THREE.SRGBColorSpace; const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, toneMapped: false, transparent: true })); sp.scale.setScalar(0.74); sp.renderOrder = 20; b.add(sp);
    const B2 = { b, o, m, sp, dead: false, x: b.position.x, i }; b.userData.pick = () => choose(B2); cur.bub.push(B2); b.scale.setScalar(0.01); setTimeout(() => tween(0.4, k => b.scale.setScalar(Math.max(0.01, back(k)))), 180 + i * 110);
  });
  if (me.id === 'ori' && voiceOf(q)) speaker(bd);
  W.onRiddle?.(true);
}
// ----- רמקול על הלוח: רק אצל אורי -----
function speaker(bd) {
  const c = document.createElement('canvas'); c.width = 400; c.height = 480; const x = c.getContext('2d'), t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const dr = k => {
    x.clearRect(0, 0, 400, 480); const l = x.createLinearGradient(0, 20, 0, 380); l.addColorStop(0, '#ff8fb6'); l.addColorStop(1, '#e8417f'); x.fillStyle = 'rgba(120,30,70,.28)'; x.beginPath(); x.arc(200, 206, 182, 0, 7); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(200, 194, 184, 0, 7); x.fill(); x.fillStyle = l; x.beginPath(); x.arc(200, 194, 164, 0, 7); x.fill();
    x.fillStyle = x.strokeStyle = '#fff'; x.lineJoin = x.lineCap = 'round'; x.lineWidth = 18; x.beginPath(); x.moveTo(92, 164); x.lineTo(132, 164); x.lineTo(188, 116); x.lineTo(188, 272); x.lineTo(132, 224); x.lineTo(92, 224); x.closePath(); x.fill(); x.stroke();
    [[44, 0.2], [82, 0.55], [120, 0.85]].forEach(([r, p], i) => { if (i === 2 && k < 0) return; x.globalAlpha = k < 0 ? 1 : 0.35 + 0.65 * Math.max(0, Math.cos((k - p) * 6.283)); x.lineWidth = 21; x.beginPath(); x.arc(204, 194, r, -0.78, 0.78); x.stroke(); }); x.globalAlpha = 1;
    x.fillStyle = '#fff'; x.beginPath(); x.roundRect(68, 394, 264, 80, 40); x.fill(); x.fillStyle = '#d63a74'; x.font = `700 56px ${K.FONT}`; x.direction = 'rtl'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('להקריא לי', 200, 436); t.needsUpdate = true;
  };
  dr(-1); const g = grp(bd, -1.44, 0.5, 0.1, true), m = mesh(new THREE.PlaneGeometry(0.75, 0.9), new THREE.MeshBasicMaterial({ map: t, transparent: true, toneMapped: false, depthTest: false }), 0, 0, 0); m.renderOrder = 14; m.castShadow = m.receiveShadow = false; g.add(m);
  const c0 = cur; g.userData.pick = () => { if (cur !== c0 || c0.done) return; if (snd.muted) { W.toast('הקול מושתק. לוחצים על ״להשמיע״'); return; } const read = () => cur === c0 && !c0.done && voice.play(c0.q.v); voice.hush(); if (c0.hi) read(); else { c0.hi = 1; chat('o', read); } };
  let was = false; c0.sp = () => { const on = voice.on; g.scale.setScalar(on ? 1.05 + 0.05 * Math.sin(W.time * 9) : c0.t < 6 ? 1 + 0.05 * Math.max(0, Math.sin(W.time * 4)) : 1); if (on) dr((W.time * 1.1) % 1); else if (was) dr(-1); was = on; };
}
function draw(hint) {
  const { cv, q, tx } = cur, g = cv.getContext('2d'), Wd = cv.width; g.clearRect(0, 0, Wd, cv.height); g.fillStyle = '#5b3a5e'; g.direction = 'rtl'; g.textAlign = 'center'; g.textBaseline = 'middle'; const L = q.q.split('\n'), dots = q.dots && (q.show || hint), only = !q.x && !dots, s = only ? (L.length > 1 ? 80 : 108) : 82; g.font = `700 ${s}px ${K.FONT}`; const y0 = only ? (hint ? 205 : 270) : 84; L.forEach((l, i) => g.fillText(l, Wd / 2, y0 + (i - (L.length - 1) / 2) * s * 1.35)); if (q.x) drawExpr(g, q.x, Wd / 2, dots ? 215 : 285, dots ? 120 : 165, '#40304f');
  if (dots) { const [a, b] = q.dots, n = a + b, r = Math.min(46, 1050 / Math.max(n, 6) / 2 - 6), two = n > 7 && q.show, per = two ? Math.ceil(n / 2) : n; for (let i = 0; i < n; i++) { const row = two && i >= per ? 1 : 0, cnt = two ? (row ? n - per : per) : n, k = row ? i - per : i, R2 = two ? 56 : r, x = Wd / 2 + (k - (cnt - 1) / 2) * (R2 * 2 + 14) + (b && i >= a ? 14 : b ? -14 : 0), y = q.show ? (two ? 235 + row * 135 : 300) : 375, gr = g.createRadialGradient(x - R2 * 0.3, y - R2 * 0.35, 3, x, y, R2); gr.addColorStop(0, '#fff'); gr.addColorStop(0.35, i < a ? '#ff8fb0' : '#7cc4f2'); gr.addColorStop(1, i < a ? '#e8507c' : '#3f8fd0'); g.fillStyle = gr; g.beginPath(); g.arc(x, y, R2, 0, 7); g.fill(); if (q.cross && i >= a - q.cross) { g.strokeStyle = '#5b3a5e'; g.lineWidth = 9; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - R2 * 0.7, y - R2 * 0.7); g.lineTo(x + R2 * 0.7, y + R2 * 0.7); g.moveTo(x + R2 * 0.7, y - R2 * 0.7); g.lineTo(x - R2 * 0.7, y + R2 * 0.7); g.stroke(); } } }
  if (hint) { g.fillStyle = '#fff0c9'; g.beginPath(); g.roundRect(70, 455, Wd - 140, 98, 40); g.fill(); g.fillStyle = '#9a5b12'; g.direction = 'rtl'; g.textAlign = 'center'; let z = 52; do { g.font = `700 ${z}px ${K.FONT}`; z -= 3; } while (g.measureText('רמז: ' + q.hint).width > Wd - 190); g.fillText('רמז: ' + q.hint, Wd / 2, 506); } tx.needsUpdate = true;
}
function tick(dt) {
  cur.t += dt; cur.sp?.(); const p = W.me.root.position; cur.bub.forEach(b => { b.b.position.y = 1.3 + Math.sin(W.time * 2 + b.i * 1.4) * 0.05; });
  if (cur.t > 0.9 && !cur.done) for (const b of cur.bub) if (!b.dead) { const w = b.b.getWorldPosition(V()); if (Math.hypot(w.x - p.x, w.z - p.z) < 0.62 && Math.abs(w.y - p.y) < 2.2) { choose(b); break; } } if (cur && Math.hypot(cur.p0.x - p.x, cur.p0.z - p.z) > 6.5) endRiddle();
}
export function chooseKey(i) { if (!cur || cur.done) return; const r = cur.bub[i]; if (r && !r.dead) choose(r); }
function choose(b) {
  if (!cur || cur.done || b.dead || cur.t < 0.35) return; const me = W.me, sv = W.save[me.id], w = b.b.getWorldPosition(V());
  if (b.o === cur.q.a) {
    cur.done = true; voice.hush(); if (me.id === 'ori') setTimeout(() => chat('y'), 350); const n = [10, 6, 3][cur.tries] ?? 3, bonus = cur.tries === 0 && ++sv.streak % 5 === 0 ? 15 : 0; if (cur.tries) sv.streak = 0; sv.good = cur.tries ? Math.max(0, sv.good - 1) : sv.good + 1; if (sv.good >= 6 && sv.level < 2) { sv.level++; sv.good = 0; } sv.solved++; snd.play('right'); fx('confetti', w, 46, { size: 0.15, speed: 2, life: 1.8, up: 2 }); fx('star', w, 12, { size: 0.24, speed: 1.6 }); me.cheer = 1.9; W.say(me, pick(['יש!', 'הצלחתי!', 'איזה כיף!', 'פתרתי!'])); coins(w, n + bonus); b.b.visible = false; if (bonus) W.toast(`5 ברצף! בונוס ${bonus} שקלים`); const c = cur; setTimeout(() => cur === c && endRiddle(true), 1500);
  } else {
    b.dead = true; cur.tries++; sv.streak = 0; if (cur.tries > 1 && sv.level > 0) { sv.level--; sv.good = 0; } snd.play('wrong'); if (me.id === 'ori') { voice.hush(); setTimeout(() => cur && !cur.done && !voice.on && chat('n'), 450); } b.m.color.set('#b9b3c4'); b.m.emissiveIntensity = 0; b.m.opacity = 0.35; b.sp.material.opacity = 0.4; const g = b.b; tween(0.5, k => { g.position.x = b.x + Math.sin(k * 25) * 0.07 * (1 - k); g.scale.setScalar(1 - 0.35 * k); }); draw(true); W.say(me, pick(['כמעט!', 'ננסה שוב', 'עוד רגע...'])); const p = me.root.position; const d = V(p.x - cur.c.x, 0, p.z - cur.c.z);
  }
}
export function endRiddle(ok) { if (!cur) return; if (!ok) voice.hush(); const { g, B } = cur; cur = null; W.onRiddle?.(false); tween(0.25, t => g.scale.setScalar(Math.max(0.01, 1 - t)), () => W.scene.remove(g)); if (B) setTimeout(() => { B.g.visible = true; B.it.on = true; fx('spark', B.p.clone().add(V(0, 0.8, 0)), 14, { size: 0.2 }); }, ok ? 14000 : 1200); }
const cg = new THREE.CylinderGeometry(0.11, 0.11, 0.028, 24);
export function coins(from, n) { const me = W.me; for (let i = 0; i < Math.min(n, 14); i++) { const c = mesh(cg, GOLD(), from.x, from.y, from.z, Math.PI / 2); W.scene.add(c); const a = Math.random() * 6.28, m = V(from.x + Math.cos(a) * 0.9, from.y + 0.7 + Math.random() * 0.6, from.z + Math.sin(a) * 0.9), s = from.clone(), k = n / Math.min(n, 14); setTimeout(() => tween(0.75, t => { const e = me.root.position; c.position.set(lerp(lerp(s.x, m.x, t), lerp(m.x, e.x, t), t), lerp(lerp(s.y, m.y, t), lerp(m.y, e.y + 0.8, t), t), lerp(lerp(s.z, m.z, t), lerp(m.z, e.z, t), t)); c.rotation.z += 0.3; c.rotation.x += 0.2; }, () => { W.scene.remove(c); snd.play('coin'); W.addCoins(me.id, k); }), 250 + i * 70); } }
export const curQ = () => cur && [cur.q.q, cur.q.x, cur.q.a, cur.q.v];
