// הבית של הדר - לפי הציור שלה
import { shrink } from './lite.js';
import * as THREE from 'three';
import * as K from './kit.js';
import { W, every, tween, ease, back, interact, fx, snd } from './engine.js';
import { House, LH, ZB, ZF, FY, windowUnit, door, lamp, faucet, cabinet, bed, chair, table, rug, picture, putPlush, roofTiles, flower, plush, movable } from './house.js';
import { fireplace, food, books } from './props.js';
import drawing from '../assets/hadar_house.jpg';
import { bush } from './nature.js';
const { M, V, mesh, grp, box, rbox, cyl, ball, torus, lathe, tube, extrude, panel, WHITE, GOLD, CHROME, PORCELAIN, waterMat, lerp, rectPath, roundPath, archPath, circlePath } = K;
const P = THREE.Path;

export function drawingTex(url, crop) { const t = new THREE.TextureLoader().load(url, q => (q.image = shrink(q.image, 1024))); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (crop) { t.repeat.set(crop[2], crop[3]); t.offset.set(crop[0], crop[1]); } return t; }

export function buildHadar(ox) {
  const h = new House('hadar', ox, 7.5, [0, LH, LH * 2], 'הבית של הדר'), L2 = LH, L3 = LH * 2, HW = 7.5;
  const roof = [[-8.3, 5.75], [-7.2, 6.6], [-5.6, 8.0], [-3.4, 9.9], [-1.6, 11.5], [0, 12.9], [1.6, 11.3], [3.6, 9.5], [5.6, 7.7], [7.2, 6.5], [8.4, 5.85]];
  const pinkW = M('#f8bfc6', { roughness: 0.85 }), wood = M('#ffffff', { map: K.planks('#d8a273'), roughness: 0.55 }), tileF = M('#ffffff', { map: K.checks('#fdeef0', '#f5b9c4', 0.9), roughness: 0.3 }), attF = M('#ffffff', { map: K.planks('#e9c39b', 'a'), roughness: 0.6 }), ceil = M('#fff6ec');
  const hole = [-3, 0.8, ZB, ZB + 1.35];
  h.floor(1, 0, wood, null); h.floor(2, L2, tileF, ceil, hole); h.floor(3, L3, attF, ceil, hole);
  // ---- קירות חוץ
  const sil = () => { const s = new THREE.Shape(); s.moveTo(-HW - 0.2, -0.2); s.lineTo(HW + 0.2, -0.2); s.lineTo(HW + 0.2, 6.15); for (const p of [...roof].reverse()) if (Math.abs(p[0]) < 7.5) s.lineTo(p[0], p[1] - 0.12); s.lineTo(-HW - 0.2, 6.15); s.closePath(); return s; };
  const wins = [[-5.4, 1.35, 1.3, 1.1, 1], [5.6, 1.2, 1.3, 1.2, 1], [-5.7, L2 + 1.5, 0.9, 1.0, 1], [4.3, L2 + 1.15, 2.0, 1.35, 1]];
  const rwin = [0, L3 + 3.5, 1.2];
  const bh = () => [...wins.map(([x, y, w, hh]) => archPath(x, y, w, hh + (w > 1.5 ? 0.5 : 0.2), P)), circlePath(rwin[0], rwin[1] + 0.6, 0.6)];
  h.wallZ('back', sil(), ZB - 0.2, 0.2, pinkW, bh());
  const wp = { kit: M('#ffffff', { map: K.checks('#fffaf0', '#fdeccb', 0.7), roughness: 0.9 }), hall: M('#ffffff', { map: K.stripes('#fbe3e6', '#f7cfd6', 0.7), roughness: 0.95 }), liv: M('#ffffff', { map: K.flowersTex('#e9f3ea', ['#f59ab0', '#f7b5a0', '#c9a3e0'], 1.5), roughness: 0.95 }), wc: M('#ffffff', { map: K.checks('#eaf6fb', '#cfe8f4', 0.6), roughness: 0.35 }), bath: M('#ffffff', { map: K.dotsTex('#e2f4f3', ['#bfe3e4', '#ffd6df', '#cfeee3'], 1.2, 14), roughness: 0.8 }), att: M('#ffffff', { map: K.flowersTex('#fff3ea', ['#f59ab0', '#ffc36e', '#b79df0', '#8fcf9f'], 1.7, 'att'), roughness: 0.95 }) };
  const hs = (...i) => bh().filter((_, k) => i.includes(k));
  h.paper('back', -7.5, 0, -3, 2.9, wp.kit, hs(0)); h.paper('back', -3, 0, 1.6, L3 - 0.2, wp.hall); h.paper('back', 1.6, 0, 7.5, 2.9, wp.liv, hs(1)); h.paper('back', -7.5, L2, -3, L3 - 0.2, wp.wc, hs(2)); h.paper('back', 1.6, L2, 7.5, L3 - 0.2, wp.bath, hs(3));
  { const s = new THREE.Shape(); s.moveTo(-7.4, L3); s.lineTo(7.4, L3); for (const p of [...roof].reverse()) if (Math.abs(p[0]) < 7.3) s.lineTo(p[0], p[1] - 0.15); s.closePath(); s.holes.push(hs(4)[0]); const m = mesh(new THREE.ShapeGeometry(s), wp.att, 0, 0, ZB + 0.012); m.castShadow = false; h.part('back').add(m); }
  for (const [x, y, w, hh] of wins) { const g = windowUnit(w, hh + (w > 1.5 ? 0.5 : 0.2), { arched: 1 }); g.position.set(x, y, ZB - 0.1); h.part('back').add(g); }
  { const g = windowUnit(1.2, 1.2, { round: 1 }); g.position.set(rwin[0], rwin[1], ZB - 0.1); h.part('back').add(g); }
  const sh = () => [archPath(0.5, 1.1, 1.4, 1.4, P), archPath(0.8, L2 + 1.0, 1.4, 1.5, P)];
  h.sideWall(-1, -0.2, 6.15, pinkW, sh, [[0, 2.9, wp.kit], [L2, L3 - 0.2, wp.wc]]); h.sideWall(1, -0.2, 6.15, pinkW, sh, [[0, 2.9, wp.liv], [L2, L3 - 0.2, wp.bath]]);
  for (const s of [-1, 1]) for (const [z, y, hh] of [[0.5, 1.1, 1.4], [0.8, L2 + 1.0, 1.5]]) { const g = windowUnit(1.4, hh, { arched: 1, shutters: '#8fc7bd', flowers: ['#ff8fab', '#ffd36e', '#ffffff'] }); g.position.set(s * (HW + 0.1), y, z); g.rotation.y = s * Math.PI / 2; h.part(s < 0 ? 'left' : 'right').add(g); }
  h.outerSolids(6.3, -0.7, 1.7);
  // ---- מחיצות + מדרגות
  h.divider(-3, 0, LH - 0.2, [[-0.6, 1.8, 2.3]], wp.kit, wp.hall); h.divider(1.6, 0, LH - 0.2, [[-0.6, 2.2, 2.4]], wp.hall, wp.liv);
  h.divider(-3, L2, LH - 0.2, [[ZB, ZB + 2.7, 2.35, 1]], wp.wc, wp.hall); h.divider(1.6, L2, LH - 0.2, [[ZB + 1.4, ZB + 2.8, 2.35]], wp.hall, wp.bath);
  const st = ['#f49bb0', '#f9c6a0', '#fbe3a4', '#b9dfb5', '#a9d3ee', '#cdb8ee'];
  h.stairs(1, 0.8, -3, 0, st); h.stairs(2, 0.8, -3, L2, st);
  // חלל כפול בכניסה: הרצפה של קומה 2 במסדרון היא רק גלריה
  h.rail(2, [[-3, L2, ZB + 1.35], [0.8, L2, ZB + 1.35]], 9); h.rail(3, [[-3, L3, ZB + 1.35], [0.85, L3, ZB + 1.35]], 9, 1); h.rail(3, [[0.85, L3, ZB + 0.05], [0.85, L3, ZB + 1.35]], 3, 1);
  // ---- גג
  const RP = h.part('roof'); { const s = new THREE.Shape(); roof.forEach((p, i) => (i ? s.lineTo(...p) : s.moveTo(...p))); [...roof].reverse().forEach(p => s.lineTo(p[0], p[1] - 0.16)); s.closePath(); RP.add(extrude(s, ZF - ZB + 1.1, WHITE(), 0, 0, ZB - 0.55, 0.02)); }
  roofTiles(RP, roof, ZB - 0.4, ZF + 0.4, (i, j) => ['#e2788c', '#ea8b9b', '#d96a80', '#f0a0aa'][(i * 7 + j * 3) % 4]);
  RP.add(cyl(0.09, 0.09, ZF - ZB + 1.1, M('#fff2e4'), 0, 13.02, 0, Math.PI / 2)); const hz = extrude(K.heartShape(0.8), 0.14, M('#ff6f8f', { roughness: 0.3 }), 0, 13.55, ZF + 0.4, 0.04); RP.add(hz);
  { const ch = grp(RP, 4.4, 9.2, -1.8); ch.add(box(0.9, 2.2, 0.9, M('#d99a86'), 0, 0.4, 0), rbox(1.1, 0.2, 1.1, 0.05, WHITE(), 0, 1.55, 0)); for (let i = 0; i < 6; i++) for (let k = 0; k < 3; k++) ch.add(rbox(0.27, 0.12, 0.03, 0.01, M(i % 2 ? '#c98370' : '#e6ae9b'), -0.29 + k * 0.29, -0.3 + i * 0.29, 0.46)); let t = 0; every(dt => { if ((t -= dt) < 0) { t = 0.7; fx('heart', h.pos(4.4, 11, -1.8), 1, { size: 0.5, life: 3.4, speed: 0.5, up: 2, color: '#ffd0da' }); } }); }
  // ---- חזית (נעלמת כשנכנסים)
  const FW = [[-5.3, 0.95, 1.5, 1.45], [4.5, 0.95, 1.9, 1.5], [-5.3, L2 + 0.85, 1.4, 1.5], [4.5, L2 + 0.85, 1.9, 1.5], [-2.6, L3 + 0.9, 1.1, 1.4], [2.6, L3 + 0.9, 1.1, 1.4]], dx = -0.7;
  h.wallZ('front', sil(), ZF, 0.2, pinkW, [...FW.map(([x, y, w, hh]) => archPath(x, y, w, hh, P)), archPath(dx, 0.001, 1.7, 2.45, P), archPath(dx, L2 + 0.1, 1.9, 1.9, P), circlePath(0, L3 + 4.2, 0.55)]);
  const FP = h.part('front'); FW.forEach(([x, y, w, hh], i) => { const g = windowUnit(w, hh, { arched: 1, shutters: i % 2 ? '#8fc7bd' : '#8fc7bd', flowers: i < 6 ? [['#ff8fab', '#ffd36e', '#ffffff'], ['#b79df0', '#ff8fab', '#fff']][i % 2] : null }); g.position.set(x, y, ZF + 0.1); FP.add(g); });
  { const g = windowUnit(1.9, 1.9, { arched: 1 }); g.position.set(dx, L2 + 0.1, ZF + 0.1); FP.add(g); const r = windowUnit(1.1, 1.1, { round: 1 }); r.position.set(0, L3 + 3.65, ZF + 0.1); FP.add(r); }
  FP.add(box(15.4, 0.2, 0.1, WHITE(), 0, L2 - 0.12, ZF + 0.24), box(15.4, 0.2, 0.1, WHITE(), 0, L3 - 0.12, ZF + 0.24)); for (const s of [-1, 1]) FP.add(box(0.26, 6.4, 0.12, WHITE(), s * 7.55, 3, ZF + 0.24));
  { // מרפסת כניסה
    const a = grp(FP, dx, 0, ZF + 0.2); a.add(extrude(K.archFrame(0, 2.05, 2.7, 1.36, 0.24), 1.1, WHITE(), 0, 0, 0, 0.03)); for (const s of [-1, 1]) a.add(cyl(0.11, 0.13, 2.2, WHITE(), s * 1.45, 1.0, 0.95), rbox(0.4, 0.14, 0.4, 0.03, WHITE(), s * 1.45, 2.05, 0.95), rbox(0.4, 0.2, 0.4, 0.03, WHITE(), s * 1.45, -0.05, 0.95));
    const sg = rbox(1.7, 0.42, 0.08, 0.04, M('#ffffff'), 0, 3.02, 1.16); a.add(sg); const tx = mesh(new THREE.PlaneGeometry(1.6, 0.4), M('#ffffff', { map: K.signTex('הבית של הדר', { w: 1280, h: 320, bg: '#fffaf3', fg: ['#e0557a'], edge: '#ffffff', size: 200 }) }), 0, 3.02, 1.205); a.add(tx);
  }
  door(h, 'door', { x: dx, y: 0, z: ZF + 0.1, w: 1.6, hh: 2.35, color: '#62b3a4', name: 'הדלת' });
  // ---- מסגרת החתך: החדרים בדיוק כמו בקווי העיפרון של הדר
  { const s = rectPath(-7.7, -0.2, 7.7, 6.15); s.holes.push(roundPath(-7.42, 0, -3.1, 2.86, 0, 0, 0.35, 0.2, P), roundPath(-2.9, 0, 1.5, 2.86, 0, 0, 0.3, 0.3, P), roundPath(1.7, 0, 7.42, 2.86, 0, 0, [2.4, 0.9], [1.5, 1.1], P), roundPath(-7.42, L2, -3.1, L3 - 0.24, 0.1, [1.0, 0.8], 0.15, 0.3, P), roundPath(-2.9, L2, 1.5, L3 - 0.24, 0, 0, 0.3, 0.3, P), roundPath(1.7, L2, 7.42, L3 - 0.24, 0.3, 0.1, 0.7, 0.15, P)); h.part('cut').add(extrude(s, 0.2, M('#fff5ea', { roughness: 0.6 }), 0, 0, ZF, 0.05)); }
  const l1 = h.part('L1'), l2 = h.part('L2'), l3 = h.part('L3');

  // ======== מטבח (למטה משמאל): ארונית עם 8 ידיות לב וכיור קערה ========
  cabinet(h, 1, { x: -5.4, y: 0, w: 2.6, hh: 0.92, d: 0.72, color: '#8fc7bd', cols: 4, drawers: 1, knob: 'heart', name: 'הארונות', top: '#fff7ea', inside: (p, y, y2, z) => { for (let i = 0; i < 4; i++) p.add(lathe([[0.02, 0], [0.06, 0], [0.1, 0.09], [0.09, 0.09], [0.05, 0.015]], M(['#ff9fb8', '#ffd36e', '#a9d3ee', '#b9dfb5'][i]), -6.4 + i * 0.66, y2, z)); } });
  l1.add(lathe([[0.02, 0.02], [0.12, 0.0], [0.24, 0.06], [0.33, 0.2], [0.35, 0.21], [0.31, 0.2], [0.22, 0.09], [0.02, 0.06]], PORCELAIN(), -5.4, 0.93, ZB + 0.38));
  const fk = faucet(h, l1, -5.4, 0.93, ZB + 0.1, { s: 1.15, drop: 0.17 }); interact({ pos: h.pos(-5.4, 0, ZB + 1.1), r: 0.75, prio: 0.3, label: () => (fk.on ? 'לסגור את הברז' : 'לפתוח את הברז'), act: () => fk.toggle() });
  { const p = l1; p.add(rbox(0.8, 1.9, 0.7, 0.12, M('#ffd9e0', { roughness: 0.25 }), -7.0, 0.97, ZB + 1.4)); h.solid(-7.4, -6.6, ZB + 1.05, ZB + 1.75, 0, 1.9); for (const y of [1.3, 0.55]) p.add(cyl(0.02, 0.02, 0.4, CHROME(), -6.57, y, ZB + 1.6)); p.add(box(0.02, 0.02, 0.6, M('#e9a9b6'), -6.6, 1.0, ZB + 1.4));
    p.add(rbox(1.5, 0.06, 0.28, 0.02, M('#d8a273'), -3.95, 1.75, ZB + 0.15)); ['#ff9fb8', '#ffd36e', '#a9d3ee', '#b9dfb5'].forEach((c, i) => p.add(cyl(0.085, 0.075, 0.17, M(c, { roughness: 0.3 }), -4.5 + i * 0.32, 1.865, ZB + 0.15), torus(0.045, 0.012, M(c), -4.41 + i * 0.32, 1.87, ZB + 0.17))); }
  table(h, 1, -5.3, 0, 0.9, { r: 0.72 }); chair(h, -6.4, 0, 0.9, Math.PI / 2, '#ffffff', '#f49bb0'); chair(h, -4.2, 0, 0.9, -Math.PI / 2, '#ffffff', '#8fc7bd'); chair(h, -5.3, 0, 2.05, Math.PI, '#ffffff', '#ffd36e');
  food(h, 'cupcake', -5.45, 0.71, 0.75); food(h, 'apple', -5.05, 0.71, 1.1); food(h, 'cake', -5.3, 0.71, 1.25); rug(h, 1, -5.3, 0, 0.9, 3, 3, K.stripes('#fff6e8', '#f8cfd6', 0.5), { round: 1 });
  lamp(h, 1, { x: -5.3, y: 0, z: 0.9, ceil: LH - 0.2, len: 0.75, color: '#f49bb0' });
  // ======== כניסה ========
  rug(h, 1, -0.7, 0, 2.6, 2.2, 1.5, K.flowersTex('#f9e3c9', ['#f27f98', '#8fc7bd', '#f5b35f'], 0.8, 'rg')); lamp(h, 2, { x: -0.7, y: L2, z: 0.8, ceil: L3 - 0.2, len: 1.0, color: '#ffd36e' }); lamp(h, 1, { x: -0.7, y: 0, z: 1.4, ceil: LH - 0.2, len: 0.5, color: '#ffd36e' });
  picture(h, 'back', drawingTex(drawing), -1.2, L2 + 1.55, ZB + 0.03, 1.05, 1.42);
  // ======== סלון (למטה מימין): ארון צר, שידה על גלגלים, אח בצורת קשת ========
  cabinet(h, 1, { x: 2.35, y: 0, w: 0.7, hh: 2.0, d: 0.5, color: '#f7b7a0', cols: 1, name: 'הארון הצר', inside: (p, y, y2, z) => { p.add(ball(0.13, M('#ff8fab'), 2.35, y2 + 0.15, z), rbox(0.4, 0.3, 0.25, 0.05, M('#a9d3ee'), 2.35, y + 0.17, z)); } });
  cabinet(h, 1, { x: 3.85, y: 0, w: 1.6, hh: 1.05, d: 0.55, legs: 0.2, color: '#b79ddb', cols: 2, drawers: 1, name: 'השידה', top: '#fff7ea', inside: (p, y, y2, z) => { for (let i = 0; i < 5; i++) p.add(rbox(0.09, 0.3, 0.22, 0.01, M(['#ff8fab', '#ffd36e', '#8fc7bd', '#a9c8ff', '#f7b7a0'][i]), 3.3 + i * 0.11, y + 0.18, z)); } });
  putPlush(h, 'bunny', 'הארנבת', 3.6, 1.09, ZB + 0.3); books(h, 4.2, 1.09, ZB + 0.3);
  fireplace(h, 1, 5.85, 0, '#fff1e6', '#f49bb0');
  rug(h, 1, 4.6, 0, 0.4, 3.6, 3.6, K.flowersTex('#cfe6df', ['#f27f98', '#ffd36e', '#ffffff'], 1.1, 'rl'), { round: 1 }); sofa(h, 6.55, 0, 0.6, -Math.PI / 2, '#f49bb0', '#fff3e4'); lamp(h, 1, { x: 4.6, y: 0, z: 0.4, ceil: LH - 0.2, len: 0.7, color: '#8fc7bd' });
  putPlush(h, 'bear', 'הדובי', 4.4, 0, 0.9, 0.4);
  // ======== שירותים (קומה שנייה משמאל) ========
  toilet(h, 2, -6.5, L2, ZB); { const x = -4.3, y = L2, z = ZB; l2.add(lathe([[0.18, 0], [0.16, 0.04], [0.075, 0.12], [0.065, 0.5], [0.1, 0.7]], PORCELAIN(), x, y, z + 0.4), rbox(0.72, 0.16, 0.5, 0.08, PORCELAIN(), x, y + 0.77, z + 0.36), ball(0.25, M('#d9eef5', { roughness: 0.1 }), x, y + 0.86, z + 0.38, 1, 0.12, 0.65)); h.solid(x - 0.34, x + 0.34, z, z + 0.6, y, y + 0.85);
    const f = faucet(h, l2, x, y + 0.85, z + 0.16, { s: 0.95, drop: 0.2 }); interact({ pos: h.pos(x, y, z + 1.0), r: 0.95, label: () => (f.on ? 'לסגור את הברז' : 'לשטוף ידיים'), act: () => { f.toggle(); if (f.on) { fx('bubble', h.pos(x, y + 1, z + 0.5), 10, { size: 0.09 }); } } }); }
  cabinet(h, 2, { x: -4.3, y: L2 + 1.75, w: 1.35, hh: 0.95, d: 0.36, color: '#fff7ee', doorColor: '#9fd0e6', cols: 2, drawers: 1, name: 'ארון האמבטיה', solidIt: false, inside: (p, y, y2, z) => { for (let i = 0; i < 4; i++) p.add(cyl(0.05, 0.05, 0.14, M(['#ff9fb8', '#ffd36e', '#b9dfb5', '#cdb8ee'][i]), -4.75 + i * 0.3, y2 + 0.08, z)); } });
  W.its[W.its.length - 1].pos.y = h.pos(0, L2, 0).y; W.its[W.its.length - 1].pos.x -= 0.75;
  rug(h, 2, -5.4, L2, -1.8, 1.5, 1.5, K.dotsTex('#bfe1f0', ['#ffffff'], 0.5, 12), { round: 1 }); lamp(h, 2, { x: -5.4, y: L2, z: 0.6, ceil: L3 - 0.2, len: 0.6, color: '#9fd0e6' }); plant(l2, -6.8, L2, 2.6, 0.9);
  // ======== אמבטיה (קומה שנייה מימין) ========
  tub(h, 2, 3.9, L2, ZB + 1.5); curtain(h, 4.3, L2 + 1.05, 2.0, 1.9);
  rug(h, 2, 4.2, L2, 0.3, 2, 1.3, K.stripes('#ffffff', '#bfe3e4', 0.3)); lamp(h, 2, { x: 5.2, y: L2, z: 0.3, ceil: L3 - 0.2, len: 0.55, color: '#ffb3c6' }); cabinet(h, 2, { x: 6.75, y: L2, w: 1.0, hh: 1.15, d: 0.5, color: '#ffc9d4', cols: 2, name: 'ארון המגבות', inside: (p, y, y2, z) => { for (let i = 0; i < 3; i++) p.add(rbox(0.6, 0.08, 0.3, 0.035, M(['#ffffff', '#a9d3ee', '#ffd36e'][i]), 6.75, y + 0.06 + i * 0.085, z)); } }); plant(l2, 6.9, L2, 2.9, 1.0);
  // ======== עליית הגג: מיטה פרחונית, מנורה ושתי דלתות ========
  bed(h, 3, { x: -4.6, y: L3, z: ZB + 0.1, w: 1.45, frame: '#fff4e6', blanket: M('#ffffff', { map: (() => { const t = K.flowersTex('#fbd3dc', ['#ffffff', '#ff8fab', '#ffd36e', '#b79df0'], 1, 'bl').clone(); t.repeat.set(1, 1); return t; })(), roughness: 0.95 }) });
  lamp(h, 3, { x: 0, y: L3, z: 0.6, ceil: 12.6, len: 3.0, color: '#ffd36e' });
  door(h, 'back', { x: 2.5, y: L3, z: ZB + 0.12, w: 0.95, hh: 2.0, color: '#b79ddb', name: 'ארון ההפתעות', solidIt: false, onOpen: v => { if (v) { snd.play('magic'); fx('confetti', h.pos(2.5, L3 + 1, ZB + 0.6), 40, { size: 0.14, life: 2 }); fx('star', h.pos(2.5, L3 + 1, ZB + 0.6), 14, { size: 0.2, life: 2 }); } } });
  { const n = mesh(new THREE.ShapeGeometry(archPath(2.5, L3, 0.93, 1.98)), M('#2b2350', { emissive: '#ffffff', emissiveMap: K.starsTex('#2b2350', '#ffe9a8', 1), emissiveIntensity: 0.9 }), 0, 0, ZB + 0.03); n.castShadow = false; h.part('back').add(n); }
  door(h, 'back', { x: 4.3, y: L3, z: ZB + 0.12, w: 0.85, hh: 1.5, color: '#f49bb0', name: 'דלת הקסם', solidIt: false, onOpen: v => v && W.portal('ori') }); { const n = mesh(new THREE.ShapeGeometry(archPath(4.3, L3, 0.83, 1.48)), M('#ff9fd0', { emissive: '#ff7fd0', emissiveIntensity: 1.3 }), 0, 0, ZB + 0.03); n.castShadow = false; h.part('back').add(n); }
  h.portal = h.pos(4.3, L3, ZB + 1.1);
  rug(h, 3, 1.2, L3, 0.8, 3.2, 3.2, K.flowersTex('#f6e3f7', ['#b79df0', '#ff8fab', '#ffd36e'], 1.2, 'ra'), { round: 1 }); books(h, 3.2, L3, -1.2); putPlush(h, 'cat', 'החתול', -3.4, L3, -1.9, 0.6);
  { const x = -1.2, z = 2.7; const e = grp(l3, x, L3, z); e.rotation.y = 2.6; for (const s of [-1, 1]) e.add(cyl(0.025, 0.025, 1.5, M('#d8a273'), s * 0.3, 0.72, 0.05, -0.12, 0, -s * 0.12)); e.add(rbox(0.9, 0.7, 0.03, 0.01, M('#ffffff'), 0, 0.95, 0.06), rbox(0.9, 0.05, 0.1, 0.02, M('#d8a273'), 0, 0.58, 0.08)); [['#ff8fab', -0.2, 1.05], ['#ffd36e', 0.12, 1.12], ['#8fc7bd', 0.05, 0.85]].forEach(([c, a, b]) => e.add(ball(0.13, M(c), a, b, 0.075, 1, 1, 0.05))); }
  for (const s of [-1, 1]) h.solid(s < 0 ? -7.6 : 6.1, s < 0 ? -6.1 : 7.6, ZB, ZF, L3, L3 + 2);
  h.solid(-7.6, 7.6, ZB - 0.2, ZB, L3, L3 + 6); h.solid(-7.6, 7.6, ZF, ZF + 0.2, L3, L3 + 6);
  h.spawn = h.pos(-0.7, 0, 2.6); h.finish(); return h;
}

export function plant(p, x, y, z, s = 1) { p.add(lathe([[0.02, 0], [0.16, 0], [0.22, 0.3], [0.24, 0.3], [0.24, 0.36], [0.19, 0.36], [0.02, 0.33]].map(a => [a[0] * s, a[1] * s]), M('#f0a07c'), x, y, z)); bush(p, x, y + 0.72 * s, z, 0.3 * s, 0.36 * s, 0.3 * s, { n: 46, size: 0.3 * s }); }
export function sofa(h, x, y, z, ry, c, c2, lv = 1) {
  const g = grp(h.part('L' + lv), x, y, z), m = M(c, { roughness: 0.95 }); g.rotation.y = ry; g.add(rbox(1.9, 0.3, 0.8, 0.1, m, 0, 0.25, 0), rbox(1.9, 0.75, 0.25, 0.12, m, 0, 0.6, -0.36)); for (const s of [-1, 1]) g.add(rbox(0.26, 0.5, 0.85, 0.12, m, s * 0.92, 0.42, 0), rbox(0.76, 0.17, 0.68, 0.08, M(c2, { roughness: 0.95 }), s * 0.4, 0.46, 0.05), rbox(0.42, 0.4, 0.16, 0.08, M(s < 0 ? '#ffd36e' : '#ffffff', { roughness: 1 }), s * 0.55, 0.72, -0.13, -0.2, 0, s * 0.12)); for (const a of [-0.8, 0.8]) for (const b of [-0.3, 0.3]) g.add(cyl(0.04, 0.03, 0.12, GOLD(), a, 0.06, b));
  const s = Math.abs(Math.sin(ry)) > 0.5; h.solid(x - (s ? 0.42 : 0.95), x + (s ? 0.42 : 0.95), z - (s ? 0.95 : 0.42), z + (s ? 0.95 : 0.42), y, y + 0.5, { bounce: 4.5 });
  interact({ pos: h.pos(x + Math.sin(ry) * 0.7, y, z + Math.cos(ry) * 0.7), r: 1.1, label: () => 'לשבת על הספה', act: () => W.pose('sit', h.pos(x + Math.sin(ry) * 0.08, y + 0.52, z + Math.cos(ry) * 0.08), ry + (h.ry || 0)) });
}
export function toilet(h, lv, x, y, z) {
  const p = h.part('L' + lv), w = PORCELAIN();
  p.add(extrude(roundPath(-0.29, 0, 0.29, 1.0, 0.1, 0.1, 0.28, 0.28), 0.24, w, x, y + 0.42, z + 0.03, 0.05), lathe([[0.02, 0], [0.19, 0], [0.16, 0.1], [0.15, 0.2], [0.26, 0.37], [0.29, 0.42], [0.2, 0.42], [0.12, 0.3], [0.02, 0.26]], w, x, y, z + 0.6), torus(0.235, 0.045, M('#ffb3c6', { roughness: 0.2 }), x, y + 0.44, z + 0.6, Math.PI / 2), ball(0.19, waterMat, x, y + 0.33, z + 0.6, 1, 0.08, 1), ball(0.04, GOLD(), x, y + 1.43, z + 0.15));
  const ld = grp(p, x, y + 0.46, z + 0.34, true); ld.add(cyl(0.27, 0.27, 0.04, M('#ffc9d6', { roughness: 0.2 }), 0, 0, 0.27, 0, 0, 0, 36), mesh(new THREE.ShapeGeometry(K.heartShape(0.2)), M('#ff7f9d'), 0, 0.024, 0.27, -Math.PI / 2)); ld.rotation.x = -1.5;
  h.solid(x - 0.3, x + 0.3, z, z + 0.88, y, y + 0.5);
  p.add(cyl(0.012, 0.012, 0.2, CHROME(), x + 0.62, y + 0.75, z + 0.1, 0, 0, Math.PI / 2), cyl(0.07, 0.07, 0.14, M('#ffffff', { roughness: 1 }), x + 0.62, y + 0.75, z + 0.1, 0, 0, Math.PI / 2));
  interact({ pos: h.pos(x, y, z + 1.1), r: 1.0, label: () => 'להוריד את המים', act: () => { snd.play('flush'); let n = 0; const t = setInterval(() => { fx('drop', h.pos(x, y + 0.45, z + 0.6), 5, { size: 0.09, spread: 0.25, up: 1.8 }); if (++n > 8) clearInterval(t); }, 110); tween(0.4, k => (ld.rotation.x = -1.5 + 1.5 * ease(k)), () => setTimeout(() => tween(0.5, k => (ld.rotation.x = -1.5 * ease(k))), 1400)); } });
}
export function tub(h, lv, x, y, z) { // אמבטיה עם רגליים, בקבוקים וציפור
  const p = h.part('L' + lv), o = M('#f7a8bb', { phys: true, roughness: 0.15, clearcoat: 1 }), pts = [[0.02, 0.12], [0.3, 0.12], [0.5, 0.2], [0.6, 0.4], [0.65, 0.66], [0.72, 0.7], [0.72, 0.74], [0.62, 0.74]], inn = [[0.62, 0.74], [0.56, 0.5], [0.45, 0.3], [0.02, 0.24]];
  const a = lathe(pts, o, x, y, z, 56), b = lathe(inn, PORCELAIN(), x, y, z, 56); a.scale.x = b.scale.x = 1.5; a.scale.y = b.scale.y = 1.05; p.add(a, b); const wt = cyl(0.585, 0.585, 0.02, waterMat, x, y + 0.63, z, 0, 0, 0, 48); wt.scale.x = 1.5; wt.castShadow = false; p.add(wt);
  for (const s of [-1, 1]) for (const q of [-1, 1]) p.add(tube([[x + s * 0.5, y + 0.25, z + q * 0.25], [x + s * 0.68, y + 0.14, z + q * 0.33], [x + s * 0.62, y + 0.04, z + q * 0.36]], 0.035, GOLD(), 12, 8), ball(0.055, GOLD(), x + s * 0.62, y + 0.045, z + q * 0.37));
  { const g = grp(p, x, y + 0.48, z + 0.625); g.rotation.x = -0.2; g.add(ball(0.11, M('#ffd36e'), 0, 0, 0.02, 1.25, 0.9, 0.35), ball(0.07, M('#ffd36e'), 0.13, 0.08, 0.02, 1, 1, 0.45), ball(0.06, M('#ffb347'), -0.03, 0.02, 0.055, 1.2, 0.7, 0.3), ball(0.011, M('#22130c'), 0.15, 0.1, 0.055)); const bk = mesh(new THREE.ConeGeometry(0.022, 0.06, 8), M('#ff8a4d'), 0.215, 0.075, 0.02, 0, 0, -Math.PI / 2); g.add(bk); for (const q of [-1, 1]) g.add(ball(0.05, M('#ffb347'), -0.16, 0.03 + q * 0.03, 0.02, 1.2, 0.35, 0.3)); }
  p.add(rbox(1.7, 0.05, 0.2, 0.02, M('#fff7ea'), x, y + 0.98, z - 0.68), rbox(1.7, 0.98, 0.1, 0.03, M('#fff7ea'), x, y + 0.49, z - 0.73)); [['#a9d3ee', -0.7, 0.2], ['#ffd36e', -0.35, 0.12], ['#b9dfb5', -0.1, 0.18]].forEach(([c, dx, hh]) => p.add(cyl(0.05, 0.055, hh, M(c, { roughness: 0.2 }), x + dx, y + 1.0 + hh / 2, z - 0.68), cyl(0.025, 0.025, 0.05, WHITE(), x + dx, y + 1.03 + hh, z - 0.68)));
  const f = faucet(h, p, x + 0.5, y + 1.0, z - 0.68, { s: 1.25, drop: 0.42 }); h.solid(x - 1.05, x + 1.05, z - 0.78, z + 0.68, y, y + 0.76);
  const duck = grp(p, x - 0.35, y + 0.68, z + 0.1, true); duck.add(ball(0.09, M('#ffd84a', { roughness: 0.25 }), 0, 0, 0, 1.2, 0.8, 0.95), ball(0.06, M('#ffd84a', { roughness: 0.25 }), 0.07, 0.09, 0), mesh(new THREE.ConeGeometry(0.025, 0.05, 8), M('#ff8a3d'), 0.14, 0.085, 0, 0, 0, -Math.PI / 2)); for (const s of [-1, 1]) duck.add(ball(0.01, M('#22130c'), 0.11, 0.11, s * 0.035)); every(() => { duck.position.y = y + 0.68 + Math.sin(W.time * 2) * 0.012; duck.rotation.y = Math.sin(W.time * 0.5) * 1.2; duck.rotation.x = Math.sin(W.time * 1.7) * 0.08; });
  let t = 0; every(dt => { if ((f.on || W.bathing) && (t -= dt) < 0) { t = 0.13; fx('bubble', h.pos(x + (Math.random() - 0.5) * 1.3, y + 0.75, z), 1, { size: 0.15, life: 2.4, up: 0.7, spread: 0.6 }); } });
  interact({ pos: h.pos(x - 0.3, y, z + 1.1), r: 1.05, label: () => 'להיכנס לאמבטיה', act: () => { W.pose('bath', h.pos(x - 0.35, y + 0.5, z + 0.02), Math.PI / 2 + (h.ry || 0)); f.toggle(true); snd.play('water'); } }); interact({ pos: h.pos(x + 1.0, y, z + 1.0), r: 0.85, label: () => (f.on ? 'לסגור את המים' : 'לפתוח את המים'), act: () => f.toggle() });
}
function curtain(h, x, y, w, hh) {
  const p = h.part('back'), z = ZB + 0.2, top = y + hh + 0.28; p.add(cyl(0.035, 0.035, w + 0.9, GOLD(), x, top, z, 0, 0, Math.PI / 2), ball(0.07, GOLD(), x - w / 2 - 0.45, top, z), ball(0.07, GOLD(), x + w / 2 + 0.45, top, z));
  const cs = []; for (const s of [-1, 1]) { const g = grp(p, x + s * (w / 2 + 0.35), top, z, true), geo = new THREE.PlaneGeometry(1, hh + 0.45, 40, 8), q = geo.attributes.position; for (let i = 0; i < q.count; i++) { const u = q.getX(i) + 0.5, v = 0.5 - q.getY(i) / (hh + 0.45); q.setZ(i, 0.055 * Math.sin(u * 34) * (0.6 + v * 0.6)); q.setX(i, -s * u); q.setY(i, -v * (hh + 0.45) - (v > 0.99 ? 0.05 * Math.sin(u * 34) : 0)); } geo.computeVertexNormals(); g.add(mesh(geo, M('#ff9fb8', { side: THREE.DoubleSide, roughness: 0.9 }))); for (let i = 0; i < 5; i++) g.add(torus(0.045, 0.01, GOLD(), -s * (i + 0.5) / 5, 0, 0, 0, Math.PI / 2, 0)); cs.push(g); }
  let open = true, k = 0.45; const ap = () => cs.forEach(c => (c.scale.x = k)); ap();
  interact({ pos: h.pos(x + 1.75, LH, ZB + 0.6), obj: cs[1], r: 0.95, label: () => (open ? 'לסגור את הווילון' : 'לפתוח את הווילון'), act: () => { open = !open; snd.play('door'); const a = k, b = open ? 0.45 : 1.37; tween(0.7, t => { k = lerp(a, b, ease(t)); ap(); }); } });
}
