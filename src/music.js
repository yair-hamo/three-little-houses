// מוזיקה מוקלטת מכלים אמיתיים (דגימות VSCO-2-CE, רישיון CC0), מולחנת במיוחד למשחק
import morning from '../assets/music/morning.mp3';
import play from '../assets/music/play.mp3';
import lullaby from '../assets/music/lullaby.mp3';
import right from '../assets/music/right.mp3';
import wrong from '../assets/music/wrong.mp3';
import coin from '../assets/music/coin.mp3';
import magic from '../assets/music/magic.mp3';
import buy from '../assets/music/buy.mp3';
import hug from '../assets/music/hug.mp3';

import { bytes } from './real.js';
export const STINGS = { right, wrong, coin, magic, buy, hug };
export const decode = async (ac, u) => { const b = await bytes(u); return new Promise((ok, no) => ac.decodeAudioData(b, ok, no)); };

const ready = {}, blobOf = async u => URL.createObjectURL(new Blob([await bytes(u)], { type: 'audio/mpeg' }));
export const preload = () => [morning, play, lullaby].forEach(u => (ready[u] ??= blobOf(u)));
// state(): { night, duck, muted }
export function startMusic(state) {
  const mk = (u, loop) => { const e = new Audio(); (ready[u] ??= blobOf(u)).then(b => { e.src = b; }); e.volume = 0; e.preload = 'auto'; e.vol = 0; e.loop = loop; return e; };
  const day = [mk(morning), mk(play)], night = mk(lullaby), all = [...day, night]; let i = 0, gap = 0, last = performance.now();
  const go = e => e.src && e.play().catch(() => {}), fixed = (() => { const e = new Audio(); e.volume = 0.5; return e.volume !== 0.5; })(); // באייפון אי אפשר לשנות עוצמה, אז משתיקים בזמן הקראה
  addEventListener('pointerdown', () => { const e = s0(); if (e?.paused) go(e); }); const s0 = () => { const s = state(); return s.muted || document.hidden ? null : s.night ? night : day[i]; };
  day.forEach((e, k) => e.addEventListener('ended', () => { i = 1 - k; day[i].currentTime = 0; gap = 2.5; }));
  night.addEventListener('ended', () => { night.currentTime = 0; gap = 3; });
  all.forEach(go); // פתיחת הרשאת הניגון בלחיצה הראשונה; מה שלא מתנגן נעצר מיד בעדכון
  const upd = () => {
    const now = performance.now(), dt = Math.min(0.3, (now - last) / 1000), s = state(); last = now; gap = Math.max(0, gap - dt);
    const cur = s.night ? night : day[i], off = s.muted || document.hidden || (fixed && s.talk);
    for (const e of all) {
      const to = off || e !== cur ? 0 : s.talk ? 0.05 : s.duck ? 0.16 : 0.42; e.vol += Math.max(-dt * (s.talk ? 1.5 : 0.3), Math.min(dt * 0.3, to - e.vol)); if (off) e.vol = 0;
      e.volume = Math.max(0, Math.min(1, e.vol));
      if (e === cur && !off && !gap) { if (e.paused) go(e); } else if (e.vol < 0.005 && !e.paused) e.pause();
    }
  };
  upd(); setInterval(upd, 60); document.addEventListener('visibilitychange', upd);
  return { all, get cur() { return state().night ? night : day[i]; } };
}
