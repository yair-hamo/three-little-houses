// ריכוך עדין: הילדה חדה, והעולם מתרכך לאט עם המרחק כמו בצילום
import * as THREE from 'three';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
const frag = n => `varying vec2 v;uniform sampler2D c,d;uniform vec2 px;uniform vec4 f;uniform float nr,fr,vig;
float lz(float q){return nr*fr/(fr-q*(fr-nr));}
void main(){float z=lz(texture2D(d,v).r),b=smoothstep(f.x,f.x+f.y,z);float r=f.z+f.w*b;vec3 s=min(texture2D(c,v).rgb,vec3(6.));float w=1.;
for(int i=0;i<${n};i++){float a=float(i)*2.39996+.6,q=sqrt((float(i)+.7)/${n}.)*r;vec2 u=v+vec2(cos(a),sin(a))*q*px;float k=smoothstep(-1.6-z*.05,-.4,lz(texture2D(d,u).r)-z);k=max(k,.12);s+=min(texture2D(c,u).rgb,vec3(6.))*k;w+=k;}
s/=w;vec2 e=v-.5;s*=1.-dot(e,e)*vig;gl_FragColor=vec4(s,1.);}`;
export function makeSoft(n = 8) {
  const u = { c: { value: null }, d: { value: null }, px: { value: new THREE.Vector2() }, f: { value: new THREE.Vector4(12, 26, 0.6, 2) }, nr: { value: 0.12 }, fr: { value: 420 }, vig: { value: 0 } };
  const m = new THREE.ShaderMaterial({ uniforms: u, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: frag(n), depthTest: false, depthWrite: false, toneMapped: false }), q = new FullScreenQuad(m);
  return { u, draw(r, color, depth, w, h) { u.c.value = color; u.d.value = depth; u.px.value.set(1 / w, 1 / h); q.render(r); }, dispose() { m.dispose(); q.dispose(); } };
}
export const depthTex = () => new THREE.DepthTexture(4, 4, THREE.UnsignedIntType);
// משטח ציור שמתנהג כמו המסך עצמו (צבעים סופיים), כדי שהריכוך יהיה זול
export function flatTarget(samples) { const t = new THREE.WebGLRenderTarget(4, 4, { samples, depthTexture: depthTex() }); t.texture.colorSpace = THREE.SRGBColorSpace; t.texture.internalFormat = 'RGBA8'; t.isXRRenderTarget = true; return t; }
