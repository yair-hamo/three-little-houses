// מסך להורים: איפוס זמן או הכול, מאחורי קוד בן 4 ספרות שנשמר במכשיר
import { W } from './engine.js';
import { left, mmss } from './time.js';
import { openCard } from './card.js';
const KEY = 'sisters-parent-pin', get = () => { try { return localStorage.getItem(KEY); } catch { return null; } }, set = v => { try { localStorage.setItem(KEY, v); } catch {} };
let api, fails = 0, until = 0; export const initParent = a => (api = a);
const form = (title, text, btn, ok) => {
  const el = openCard(`<h2>${title}</h2><p class="sub">${text}</p><div class="pin"><input inputmode="numeric" type="password" maxlength="4" autocomplete="off" aria-label="קוד בן 4 ספרות"><button>${btn}</button></div><p class="won" role="alert"></p>`, title), i = el.querySelector('input'), err = t => { el.querySelector('.won').textContent = t; i.value = ''; i.focus(); };
  i.focus(); const go = () => (/^\d{4}$/.test(i.value) ? ok(i.value, err) : err('צריך בדיוק 4 ספרות.')); el.querySelector('.pin button').onclick = go; i.addEventListener('keydown', e => { if (e.key === 'Enter') go(); });
};
export function openParent(fresh) {
  if (fresh === true || !get()) return form('להורים', 'בוחרים קוד בן 4 ספרות. הוא יידרש בכל כניסה למסך הזה, אז כדאי שהבנות לא יראו אותו.', 'המשך', v => form('להורים', 'מקלידים שוב את אותו קוד, ליתר ביטחון.', 'שמירה', (b, err) => (b === v ? (set(v), panel()) : err('הקוד לא זהה לקודם. נסו שוב.'))));
  form('להורים', 'מקלידים את הקוד.', 'כניסה', (v, err) => { const now = Date.now(); if (now < until) return err(`יותר מדי ניסיונות. אפשר לנסות שוב בעוד ${Math.ceil((until - now) / 1000)} שניות.`); if (v === get()) { fails = 0; return panel(); } if (++fails >= 5) { fails = 0; until = now + 60000; } err('הקוד לא נכון.'); });
}
function panel(msg = '') {
  const el = openCard(`<h2>להורים</h2><p class="sub">המידע נשמר רק במכשיר הזה, בדפדפן הזה. האיפוס פועל רק כאן.</p><table class="par"><tr><th></th><th>נשאר היום</th><th>מטבעות</th><th></th></tr>${W.girls.map(c => `<tr><th>${c.d.name}</th><td>${mmss(left(c.id))}</td><td>${Math.round(W.save[c.id].coins)} ₪</td><td><button data-t="${c.id}">לאפס זמן</button><button data-g="${c.id}">לאפס את ${c.d.name}</button></td></tr>`).join('')}</table><div class="foot"><button data-t="all">לאפס זמן לכולן</button><button class="bad" data-g="all">לאפס הכול</button><button data-p>להחליף קוד</button></div><p class="won" role="status">${msg}</p>`, 'להורים');
  const ids = v => (v === 'all' ? W.girls.map(c => c.id) : [v]);
  el.querySelectorAll('[data-t]').forEach(b => (b.onclick = () => { api.time(ids(b.dataset.t)); panel('הזמן אופס. יש שוב חצי שעה.'); }));
  el.querySelectorAll('[data-g]').forEach(b => (b.onclick = () => sure(b.dataset.g, ids(b.dataset.g)))); el.querySelector('[data-p]').onclick = () => openParent(true);
}
function sure(v, ids) {
  const all = v === 'all', n = all ? 'הכול' : 'את ' + W.girls.find(c => c.id === v).d.name, el = openCard(`<h2>לאפס ${n}?</h2><p class="sub">יימחקו המטבעות, הקניות, חיית המחמד, הרמה בחשבון, המילים באנגלית, יומן הטבע, הפרסים של פרשת השבוע והזמן של היום.${all ? ' יימחקו גם כל החפצים שנקנו לבתים.' : ' חפצים שנקנו לבתים משותפים לכולן, ולכן יישארו.'} אי אפשר לבטל את זה.</p><div class="foot"><button class="bad" data-y>כן, לאפס ${n}</button><button data-n>לא, לחזור</button></div>`, 'אישור איפוס');
  el.querySelector('[data-y]').onclick = () => { api.wipe(ids, all); panel(all ? 'הכול אופס. מתחילים מחדש.' : 'האיפוס בוצע.'); }; el.querySelector('[data-n]').onclick = () => panel();
}
