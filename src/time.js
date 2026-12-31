// חצי שעה ביום לכל דמות. הזמן נשמר ב־localStorage ומתחדש כל יום לפי התאריך במכשיר
import { W } from './engine.js';
export const LIMIT = 30 * 60, IDLE = 120, GRACE = 60;
const now = () => (window.__today ? new Date(window.__today) : new Date());
const day = () => { const d = now(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const rec = id => { const s = W.save[id], t = day(); if (s.time?.d !== t) s.time = { d: t, s: 0 }; return s.time; };
export const left = id => Math.max(0, LIMIT - rec(id).s);
export const spend = (id, s) => { const r = rec(id), a = LIMIT - r.s; r.s = Math.min(LIMIT, r.s + s); return [a, LIMIT - r.s]; };
export const mmss = s => { s = Math.ceil(s); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
let seen = performance.now(); for (const e of ['keydown', 'keyup', 'pointerdown', 'pointermove', 'wheel']) addEventListener(e, () => (seen = performance.now()), { capture: true, passive: true });
export const idle = () => performance.now() - seen > IDLE * 1000;

// ---------- מסך מלא ----------
const D = document, E = D.documentElement, req = E.requestFullscreen || E.webkitRequestFullscreen, ex = D.exitFullscreen || D.webkitExitFullscreen;
export const canFull = !!req && (D.fullscreenEnabled ?? D.webkitFullscreenEnabled ?? true), isFull = () => !!(D.fullscreenElement || D.webkitFullscreenElement);
export async function goFull() { // מחזיר אם באמת עברנו למסך מלא
  if (isFull()) return true; if (!canFull) return false;
  try { await req.call(E, { navigationUI: 'hide' }); } catch { return false; }
  try { if (matchMedia('(pointer:coarse)').matches) await screen.orientation?.lock?.('landscape'); else await navigator.keyboard?.lock?.(['Escape']); } catch {} return true;
}
export const leaveFull = () => { try { navigator.keyboard?.unlock?.(); ex.call(D)?.catch?.(() => {}); } catch {} };
E.ownerDocument.addEventListener('dblclick', e => e.preventDefault());
