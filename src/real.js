// חומרים מצולמים (CC0, Poly Haven) - פרטי משטח לכל מה שבמשחק, בלי צורך ב-UV
import { shrink } from './lite.js';
import * as THREE from 'three';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';
import plaster from '../assets/real/d_plaster.jpg'; import stucco from '../assets/real/d_stucco.jpg'; import wood from '../assets/real/d_wood.jpg'; import linen from '../assets/real/d_linen.jpg'; import knit from '../assets/real/d_knit.jpg'; import denim from '../assets/real/d_denim.jpg'; import teddy from '../assets/real/d_teddy.jpg'; import terry from '../assets/real/d_terry.jpg'; import bark from '../assets/real/d_bark.jpg'; import asphalt from '../assets/real/d_asphalt.jpg'; import jersey from '../assets/real/d_jersey.jpg';
import floorA from '../assets/real/d_floor.jpg'; import floorB from '../assets/real/d_parquet.jpg'; import floorC from '../assets/real/d_lam.jpg';
import grass from '../assets/real/grass.jpg'; import grassN from '../assets/real/grass_n.jpg'; import sky from '../assets/real/sky.jpg'; import env from '../assets/real/env.hdr'; import leaf from '../assets/real/leaf.webp'; import blossom from '../assets/real/blossom.webp'; import flowers from '../assets/real/flowers.webp';

export const R = {};
export const bytes = async u => (u.startsWith('data:') ? Uint8Array.from(atob(u.slice(u.indexOf(',') + 1)), c => c.charCodeAt(0)).buffer : (await fetch(u)).arrayBuffer());
const SRC = { plaster, stucco, wood, linen, knit, denim, teddy, terry, bark, asphalt, jersey, floorA, floorB, floorC, grass, grassN, sky, leaf, blossom, flowers }, SRGB = ['grass', 'sky', 'leaf', 'blossom', 'flowers'];
export async function loadReal(tick = () => {}) {
  await Promise.all(Object.entries(SRC).map(async ([k, url]) => { const im = new Image(); im.src = url; await im.decode(); const t = R[k] = new THREE.Texture(shrink(im, k === 'sky' ? 2048 : 512)); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; t.colorSpace = SRGB.includes(k) ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.needsUpdate = true; tick(1 / Object.keys(SRC).length); }));
  R.leaf.wrapS = R.leaf.wrapT = R.blossom.wrapS = R.blossom.wrapT = THREE.ClampToEdgeWrapping; R.sky.generateMipmaps = false; R.sky.minFilter = THREE.LinearFilter; R.sky.anisotropy = 1;
  { const d = new RGBELoader().parse(await bytes(env)), t = (R.env = new THREE.DataTexture(d.data, d.width, d.height, THREE.RGBAFormat, d.type)); t.colorSpace = THREE.LinearSRGBColorSpace; t.minFilter = t.magFilter = THREE.LinearFilter; t.generateMipmaps = false; t.flipY = true; t.needsUpdate = true; } R.env.mapping = THREE.EquirectangularReflectionMapping;
}
// סוג: [טקסטורה, גודל במטרים, עוצמת גוון, עוצמת בליטות, שינוי ברק]
export const SURF = {
  plaster: ['plaster', 1.9, 0.75, 0.5, 0.3], stucco: ['stucco', 1.5, 0.6, 0.75, 0.2], wood: ['wood', 1.1, 0.95, 0.4, 0.8], paint: ['wood', 1.0, 0.16, 0.16, 0.5], linen: ['linen', 0.42, 0.75, 0.9, 0], knit: ['knit', 0.3, 0.9, 1.1, 0], jersey: ['jersey', 0.22, 0.8, 0.8, 0], denim: ['denim', 0.34, 1, 0.9, 0], teddy: ['teddy', 0.32, 1, 1.3, 0], terry: ['terry', 0.4, 0.9, 1.1, 0], bark: ['bark', 1.0, 1.1, 1.4, 0], asphalt: ['asphalt', 2.2, 1, 1, 0.3], stone: ['stucco', 0.8, 1.1, 1.1, 0.2],
};
export function surf(m, kind, over = {}) {
  const [t, sc, lum, bump, ro] = SURF[kind];
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { uD: { value: R[t] }, uP: { value: new THREE.Vector4(1 / (over.scale || sc), over.lum ?? lum, over.bump ?? bump, ro) } });
    s.vertexShader = 'varying vec3 vSP,vSN;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n{vec4 sp=vec4(position,1.);vec3 sn=normal;\n#ifdef USE_INSTANCING\nsp=instanceMatrix*sp;sn=mat3(instanceMatrix)*sn;\n#endif\nvSP=sp.xyz;vSN=sn;}');
    s.fragmentShader = 'varying vec3 vSP,vSN;uniform sampler2D uD;uniform vec4 uP;uniform mat3 normalMatrix;\n' + s.fragmentShader
      .replace('#include <map_fragment>', '#include <map_fragment>\nvec3 bw=pow(abs(normalize(vSN)),vec3(5.));bw/=bw.x+bw.y+bw.z;vec3 sq=vSP*uP.x;vec3 tx=texture2D(uD,sq.zy).rgb,ty=texture2D(uD,sq.xz).rgb,tz=texture2D(uD,sq.xy).rgb;float dl=dot(vec3(tx.b,ty.b,tz.b),bw)*2.;diffuseColor.rgb*=mix(1.,dl,uP.y);')
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n' + (over.vr ? 'roughnessFactor=vColor.a;' : '') + 'roughnessFactor=clamp(roughnessFactor*(1.+(1.-dl)*uP.w),.04,1.);')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n{tx=tx*2.-1.;ty=ty*2.-1.;tz=tz*2.-1.;vec3 pt=bw.x*vec3(0.,tx.y,tx.x)+bw.y*vec3(ty.x,0.,ty.y)+bw.z*vec3(tz.x,tz.y,0.);normal=normalize(normal+normalMatrix*pt*uP.z*faceDirection);}');
    over.also?.(s);
  };
  m.customProgramCacheKey = () => 'surf' + (over.key || '');
  const base = Object.getPrototypeOf(m).clone; m.clone = function () { return surf(base.call(this), kind, over); }; return m;
}
export const WRAP = (s, w) => { // אור רך שחודר דרך עלים ועור
  const a = 'reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );'; s.fragmentShader = s.fragmentShader.replace('#include <lights_physical_pars_fragment>', THREE.ShaderChunk.lights_physical_pars_fragment.replace(a, `vec3 wr=vec3(${w.map(x => x.toFixed(3)).join(',')});reflectedLight.directDiffuse+=saturate((vec3(dot(geometryNormal,directLight.direction))+wr)/(1.+wr))*directLight.color*BRDF_Lambert(material.diffuseColor);`)); };

// דמויות לא מטילות צל על עצמן: בזווית משיקה הוא נדלק ונכבה בכל צעד. צל של קירות ועצים כן נופל עליהן
export const noSelfShadow = root => root.traverse(o => { for (const m of [o.material].flat()) { if (!m?.isMeshStandardMaterial || m.userData.nss) continue; m.userData.nss = 1; const cloth = !m.isMeshPhysicalMaterial && m.metalness < 0.3, f = m.onBeforeCompile, k = m.customProgramCacheKey; m.onBeforeCompile = function (s, r) { f.call(this, s, r); const a = 'shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias', c = THREE.ShaderChunk.shadowmap_vertex; if (!c.includes(a)) throw Error('shadow chunk'); s.vertexShader = s.vertexShader.replace('#include <shadowmap_vertex>', c.replace(a, a + ' + vec3(0.1175, 0.2203, 0.1664)')); if (cloth) s.fragmentShader = s.fragmentShader.replace('#include <lights_fragment_begin>', '{vec3 wn=inverseTransformDirection(normal,viewMatrix);wn.y=wn.y*(.32+.68*smoothstep(.9,1.,abs(wn.y)))+.1;normal=normalize((viewMatrix*vec4(wn,0.)).xyz);}\n#include <lights_fragment_begin>'); }; m.customProgramCacheKey = function () { return k.call(this) + '|nss' + (cloth ? 'c' : ''); }; } });
