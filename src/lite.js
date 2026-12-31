// גרסה קלה לטלפון ולטאבלט: פחות שערות, פחות דשא, תמונות קטנות יותר ובלי אפקטים כבדים. נדלקת לבד
const N = navigator, U = N.userAgent;
export const IOS = /iPhone|iPad|iPod/.test(U) || (/Macintosh/.test(U) && N.maxTouchPoints > 1);
export const TOUCH = /[?#&]lite/.test(location.href) || IOS || /Android|Mobile/.test(U);
// ---------- רמת גרפיקה: 0 הכי קל, 3 הכי יפה. נבחרת לפי כרטיס המסך, מתאימה את עצמה תוך כדי משחק ונשמרת למחשב הזה ----------
const GK = 'sisters-gfx', DAY = 864e5; let sv = {}; try { sv = JSON.parse(localStorage.getItem(GK)) || {}; } catch {}
function gpuName() { try { const g = document.createElement('canvas').getContext('webgl2'); if (!g) return ''; const x = g.getExtension('WEBGL_debug_renderer_info'), n = String(g.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : g.RENDERER)); g.getExtension('WEBGL_lose_context')?.loseContext(); return n; } catch { return ''; } }
function guess() {
  if (TOUCH) return 2; const n = gpuName(); if (/SwiftShader|llvmpipe|Basic Render|softpipe/i.test(n)) return 0;
  if ((/Intel|UHD|Iris|HD Graphics|GeForce (GT |MX|\d{3}M?\b|9\d\dM)|Radeon(\(TM\)|\u2122)? (HD|R\d|Vega \d+\b(?! Frontier)|Graphics|\d{3}M?\b)|Mesa|Adreno|Mali/i.test(n) && !/Arc/.test(n)) || (N.hardwareConcurrency || 8) <= 4 || (N.deviceMemory || 8) <= 4) return 1; return 3;
}
const force = /[?#&]gfx=(\d)/.exec(location.href);
if (sv.v !== 2) sv = { m: sv.m }; // מדידות של גרסאות קודמות כבר לא נכונות
export const gfx = { mode: sv.m || 'auto', top: TOUCH ? 2 : 3, t: 3, save(t, cap) { if (force) return; sv = { v: 2, m: gfx.mode, t: t ?? sv.t, c: cap ?? sv.c, ct: cap === undefined ? sv.ct : Date.now() }; try { localStorage.setItem(GK, JSON.stringify(sv)); } catch {} },
  limit: () => (sv.c !== undefined && Date.now() - sv.ct < 3 * DAY ? Math.min(gfx.top, sv.c) : gfx.top) }; // רמה שנוסתה והאטה - לא מנסים שוב שלושה ימים
gfx.t = force ? +force[1] : gfx.mode === 'high' ? gfx.top : gfx.mode === 'low' ? 1 : sv.t === undefined ? guess() : Math.min(gfx.top, sv.t);
export const LITE = TOUCH || gfx.t === 0; // דגמים ותמונות מוקטנים: רק בטלפון ובמחשב חלש מאוד. נקבע בטעינה
export const pickL = (full, lite) => (LITE ? lite : full);
export function shrink(im, max = 512) { // מקטין תמונה ומשחרר את המקור מהזיכרון
  if (!LITE || !im) return im; const w = im.naturalWidth || im.width, h = im.naturalHeight || im.height, k = max / Math.max(w, h); if (!(k < 1)) return im;
  const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w * k)); c.height = Math.max(1, Math.round(h * k)); const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(im, 0, 0, c.width, c.height); if (im.getContext) im.width = im.height = 0; return c;
}
if (TOUCH) document.documentElement.classList.add('lite');
const oops = t => { const e = document.querySelector('#load'); if (e && !window.__ready) { document.querySelector('#ring').classList.add('off'); e.hidden = false; e.textContent = t; } };
addEventListener('error', e => e.message && oops('משהו השתבש בטעינה: ' + e.message));
addEventListener('unhandledrejection', e => oops('משהו השתבש בטעינה: ' + (e.reason?.message || e.reason)));
document.querySelector('#c').addEventListener('webglcontextlost', e => { e.preventDefault(); const l = document.querySelector('#load'), i = document.querySelector('#intro'); i.hidden = false; i.style.opacity = 1; l.hidden = false; l.textContent = 'המכשיר נגמר לו הזיכרון לגרפיקה. סוגרים אפליקציות אחרות ומרעננים את הדף.'; });
