// הקראה: קול נוירוני שהוקלט מראש במחשב (BlueTTS, רישיון MIT; דוברת (noa) מ־LibriTTS-R, CC BY 4.0)
import V from '../assets/voice.json';
import { snd } from './engine.js';
const A = new Audio(); let on = false, url = null, fin = null; // רכיב אחד קבוע: באייפון רק רכיב שנפתח בלחיצה מורשה לנגן
export const voiceOf = q => (q.v && V[q.v] ? q.v : null);
export const loadOri = () => V.load?.();
let lastX = ''; export const chat = (kind, done) => { const L = Object.keys(V).filter(k => k.startsWith('x' + kind) && k !== lastX); if (!L.length) return done?.(), false; return voice.play((lastX = L[Math.floor(Math.random() * L.length)]), V, done); }; // משפטים קטנים: o פתיחה, y הצלחה, n עידוד
A.onended = () => voice.stop();
export const voice = {
  get on() { return on; },
  stop() { if (!on) return; on = false; A.pause(); if (url) URL.revokeObjectURL(url); url = null; const f = fin; fin = null; f?.(); },
  hush() { fin = null; voice.stop(); }, // עוצר בלי להמשיך למשפט הבא
  play(k, src = V, done) {
    voice.stop(); if (!src[k] || snd.muted) return false;
    const u = (url = URL.createObjectURL(new Blob([Uint8Array.from(atob(src[k]), c => c.charCodeAt(0))], { type: 'audio/mpeg' }))); on = true; fin = done; A.src = u; A.play().catch(() => url === u && voice.stop()); return true;
  },
};
