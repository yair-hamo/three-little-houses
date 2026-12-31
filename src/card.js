// חלון כרטיס משותף לטבע ולאנגלית
import { voice } from './voice.js';
import { snd } from './engine.js';
const el = document.querySelector('#card'); let onClose = null;
export const LISTEN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9.2v5.6h3.9L12 19V5L6.9 9.2z"/><path d="M15.2 8.3a5 5 0 0 1 0 7.4M17.8 5.6a9 9 0 0 1 0 12.8" fill="none" stroke-width="2.2" stroke-linecap="round"/></svg>';
export const cardOpen = () => !el.hidden;
export function closeCard() { if (el.hidden) return; voice.stop(); el.hidden = true; const f = onClose; onClose = null; f?.(); }
export function openCard(html, label, done) { voice.stop(); snd.init(); onClose = done || null; el.setAttribute('aria-label', label); el.innerHTML = `<div class="sheet"><button class="shut" aria-label="לסגור">✕</button>${html}</div>`; el.hidden = false; el.querySelector('.shut').onclick = closeCard; return el; }
el.addEventListener('click', e => e.target === el && closeCard());
