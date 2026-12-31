// מילים באנגלית: שומעים מילה, מחפשים את החפץ בעולם ולוחצים עליו
import DATA from '../assets/learn.json';
import VO from '../assets/en_voice.json';
import { W, fx, snd } from './engine.js';
import { V } from './kit.js';
import { voice } from './voice.js';
import { openCard, LISTEN } from './card.js';
const $ = s => document.querySelector(s), NEW = 10, AGAIN = 5, OK = { dog: ['puppy'], cat: ['kitten'], flowers: ['anemone', 'cyclamen'] };
const L = DATA.en.map(w => ({ ...w, rx: new RegExp(w.m) })), DOOR = L.find(w => w.k === 'door'), by = Object.fromEntries(L.map(w => [w.k, w])), hints = Object.fromEntries(DATA.nat.map(n => [n.k, n.h]));
let cur = null, step = 0, last = [], wait = 0, tries = 0; const bar = $('#en');
export const hunting = () => !bar.hidden;
export function wordOf(it) { if (!it) return null; if (it.wild) return by[it.wild] || null; let t; try { t = it.mov ? it.mov.name : it.label(); } catch { return null; } if (!it.mov && /^ל(פתוח|סגור) את ה?דלת/.test(t)) return DOOR; return L.find(w => w !== DOOR && w.rx.test(t)) || null; }
const both = it => !it.mov && !it.shop && /^(לפתוח|לסגור|להדליק|לכבות)/.test(it.label());
const buys = it => it.shop || /^לקנות|^ללבוש|^להוריד |^לקחת את/.test(it.label());
export const enPrompt = it => { const w = wordOf(it); if (!w) return null; return { e: 'זה מה שחיפשתי?', q: it.alt ? it.altLabel() : both(it) || buys(it) ? '' : it.label() }; };
export const enAlt = it => { if (!hunting() || !it || it.alt || !wordOf(it) || both(it) || buys(it)) return false; it.act(); return true; };
const known = () => (W.save[W.me.id].en ??= {}), big = () => W.me.id === 'shachari';
const say = (k, done) => { if (snd.muted) return done?.(); if (!VO[k]) { VO.load?.()?.then?.(() => cur && !voice.on && voice.play(k, VO, done)); return; } voice.play(k, VO, done); };
function pick() {
  const id = W.me.id, K = known(), n = Object.keys(K).length, lv = big() ? 5 : id === 'hadar' || n >= 12 ? 2 : 1, have = new Set(); for (const it of W.its) if (it.on) { const w = wordOf(it); if (w) have.add(w.k); }
  let P = L.filter(w => w.lv <= lv && have.has(w.k) && !last.includes(w.k)); const f = P.filter(w => !K[w.k]); if (f.length && Math.random() < 0.75) P = f; cur = P[Math.random() * P.length | 0]; last = [...last, cur.k].slice(-8); step = !big() && !K[cur.k] ? 1 : 0; tries = 0; draw(); ask();
}
const ask = () => say((big() && step < 1 ? 'enc_' : 'enf_') + cur.k);
function place() {
  if (hints[cur.k]) return hints[cur.k]; const p = W.me.root.position, S = W.its.filter(i => i.on && wordOf(i) === cur).map(i => i.pos).sort((a, b) => a.distanceToSquared(p) - b.distanceToSquared(p))[0]; if (!S) return 'מסתתר איפשהו...';
  if (S.z > 19) return 'בחנות'; const i = W.houses.findIndex(h => Math.abs(S.x - h.ox) < h.hw + 0.3 && S.z > (h.zb ?? -4.5) - 0.3 && S.z < (h.zf ?? 4.5) + 0.6); if (i < 0) return 'בחוץ, בגינה'; const n = ['הדר', 'שחרי', 'אורי'][i]; return `בבית של ${n}` + (i === 1 ? '' : [', בקומת הכניסה', ', בקומה השנייה', ', בקומה השלישית'][Math.min(2, Math.max(0, Math.floor((S.y + 0.6) / 3.1)))]);
}
function draw() {
  const a = big() && step < 1 ? cur.c : `Find the ${cur.en}!`, max = big() ? 3 : 2; bar.innerHTML = `<button class="hear" data-e="say">${LISTEN}<small>לשמוע</small></button><div><p dir="ltr" lang="en">${a}</p>${step >= (big() ? 2 : 1) ? `<small>${cur.he}${step >= max ? ' · ' + place() : ''}</small>` : ''}</div><div class="r">${step < max ? '<button data-e="hint">רמז</button>' : ''}<button data-e="next">מילה אחרת</button><button data-e="list">המילים שלי</button><button data-e="x" aria-label="לסיים אנגלית">✕</button></div>`;
  bar.querySelectorAll('[data-e]').forEach(b => (b.onclick = () => { snd.init(); b.blur(); ({ say: ask, hint: () => { step++; draw(); if (big() && step === 1) ask(); }, next: () => { if (!wait) pick(); }, list, x: stop })[b.dataset.e](); }));
}
export function start() { bar.hidden = false; document.body.classList.add('en'); wait = 0; last = []; VO.load?.(); pick(); }
export function stop() { if (bar.hidden) return; clearTimeout(wait); wait = 0; bar.hidden = true; document.body.classList.remove('en'); voice.stop(); cur = null; }
export const enSwitch = () => { if (hunting()) { clearTimeout(wait); start(); } };
// מחזיר true אם הלחיצה טופלה כאן, ואז הפעולה הרגילה לא מתבצעת
export function enUse(it) {
  if (!hunting() || !cur) return false; const w = wordOf(it); if (!w) return false; const pass = both(it); if (wait) return !pass; const me = W.me, K = known();
  if (w === cur || OK[cur.k]?.includes(w.k)) {
    const c = K[cur.k] ? AGAIN : NEW, k = cur.k; K[k] = (K[k] || 0) + 1; W.addCoins(me.id, c); snd.play('right'); me.cheer = 1.3; fx('confetti', me.root.position.clone().add(V(0, 1.4, 0)), 30, { size: 0.12, life: 1.6, up: 2 }); bar.innerHTML = `<div><p dir="ltr" lang="en">${cur.en}</p><small>${cur.he}</small></div><span class="prize"><i class="coin"></i>${c}</span>`; bar.classList.add('yes');
    const next = () => { bar.classList.remove('yes'); wait = 0; if (hunting()) pick(); }; wait = setTimeout(next, 4200); setTimeout(() => hunting() && wait && say('enp_' + (Math.random() * 4 | 0), () => setTimeout(() => hunting() && wait && say('en_' + k), 120)), 350);
  } else { tries++; snd.play('pop'); W.toast(`${w.en} · ${w.he}`); say('en_' + w.k); if (tries === 3 && step < (big() ? 3 : 2)) { step++; draw(); } }
  return !pass;
}
function list() { const K = known(), E = L.filter(w => K[w.k]), el = openCard(`<h2>המילים של ${W.me.d.name}</h2><p class="sub">${E.length ? `כבר מצאת ${E.length} מילים. לוחצים על מילה ושומעים אותה.` : 'עוד אין כאן מילים. מוצאים את החפץ הראשון והמילה תופיע כאן.'}</p><div class="words">${E.map(w => `<button data-w="${w.k}"><b dir="ltr" lang="en">${w.en}</b><small>${w.he}</small></button>`).join('')}</div>`, 'המילים שלי'); el.querySelectorAll('[data-w]').forEach(b => (b.onclick = () => { if (snd.muted) return W.toast('הקול מושתק. לוחצים על ״להשמיע״'); say('en_' + b.dataset.w); })); }
export const __t = { cur: () => cur, keys: () => L.map(w => w.k), go: () => { clearTimeout(wait); wait = 0; pick(); } };
