// Fundo opcional: chão (grama ou base lisa) e céu (azul ou com nuvens), pintados atrás do modelo. Não vira objeto e não entra nas medidas.
import * as T from '../v/three.js';
export const CHAO = { '': 'Sem chão', grama: 'Grama', base: 'Base verdinha' }, CEU = { '': 'Sem céu', azul: 'Azul', nuvens: 'Com nuvens' }, COR = { grama: '#7fa650', base: '#a9d08c' }, TRANSP = { grama: 0, base: 45 };
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);
// ruído que se repete sem emenda: R nuvens, G capim, B manchas largas
function ruido() {
  const N = 256, D = new Uint8Array(N * N * 4), L = (P, q) => { let s = q; const g = new Float32Array(P * P); for (let i = 0; i < g.length; i++) { s = s * 16807 % 2147483647; g[i] = s / 2147483647; } return (x, y) => { const X = x * P, Y = y * P, i = X | 0, j = Y | 0, f = X - i, k = Y - j, u = f * f * (3 - 2 * f), v = k * k * (3 - 2 * k), a = i % P, b = (i + 1) % P, c = j % P * P, d = (j + 1) % P * P; return (g[a + c] * (1 - u) + g[b + c] * u) * (1 - v) + (g[a + d] * (1 - u) + g[b + d] * u) * v; }; };
  const nu = [4, 8, 16, 32, 64].map((p, i) => [L(p, 11 + i), .5 ** (i + 1)]), ca = [[L(128, 31), .6], [L(64, 32), .4]], ma = [[L(4, 41), .6], [L(8, 42), .4]], S = (l, x, y) => l.reduce((s, [f, w]) => s + f(x, y) * w, 0);
  for (let j = 0, o = 0; j < N; j++) for (let i = 0; i < N; i++, o += 4) { const x = i / N, y = j / N; D[o] = S(nu, x, y) / .96875 * 255; D[o + 1] = S(ca, x, y) * 255; D[o + 2] = S(ma, x, y) * 255; D[o + 3] = 255; }
  const t = new T.DataTexture(D, N, N); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
}
const FR = `varying vec2 n; uniform mat4 pi, mw; uniform bool orto; uniform float alt, chao, ceu, ca; uniform vec3 bg, cc; uniform sampler2D tx;
void main(){ vec4 q = pi*vec4(n,0.,1.); vec3 v = q.xyz/q.w, o, d; if(orto){ o = (mw*vec4(v.xy,0.,1.)).xyz; d = normalize(-mw[2].xyz); } else { o = mw[3].xyz; d = normalize(mat3(mw)*v); }
  float h = d.z; bool lado = orto && abs(d.z) < .02; if(lado) h = o.z/alt;
  vec3 hz = vec3(.875,.925,.96), c = bg;
  if(ceu > .5){ float a = clamp(h,0.,1.); c = mix(hz, vec3(.36,.59,.87), pow(a,.6)); if(ceu > 1.5 && h > 0.){ vec2 p = lado ? vec2(dot(o.xy,mw[0].xy),o.z*1.8)/alt*.45 : d.xy/(d.z+.16)*.17; float k = texture2D(tx,p).r*.68+texture2D(tx,p*3.1+.37).r*.32; k = smoothstep(.43,.6,k)*smoothstep(.0,.16,h); c = mix(c, mix(vec3(.86,.89,.93),vec3(1.),smoothstep(.5,.72,texture2D(tx,p+vec2(.012,.02)).r+.12)), k*.92); } if(h < 0.) c = mix(hz, bg, smoothstep(0.,.25,-h)); }
  if(chao > .5 && h < 0.){ vec3 g = cc; float ok = 1.; if(lado) ok = 1.; else { float t = -o.z/d.z; if(!orto && t <= 0.) ok = 0.; else if(chao < 1.5){ vec2 p = (o+d*t).xy; float w = texture2D(tx,p*.42).g*.6+texture2D(tx,p*1.7).g*.4; g = cc*(.62+.62*w)*(.84+.32*texture2D(tx,p*.021).b); } } vec3 b = ceu > .5 ? hz : bg; g = mix(b, g, lado ? 1. : smoothstep(0.,.09,-h)*.85+.15); c = mix(c, g, ca*ok); }
  gl_FragColor = vec4(c,1.); }`;
export class Fundo {
  constructor(cena) { const u = v => ({ value: v }); this.u = { pi: u(new T.Matrix4()), mw: u(new T.Matrix4()), orto: u(false), alt: u(1), chao: u(0), ceu: u(0), ca: u(1), bg: u(new T.Vector3()), cc: u(new T.Vector3()), tx: u(null) }; const m = this.m = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ uniforms: this.u, vertexShader: 'varying vec2 n; void main(){ n = position.xy; gl_Position = vec4(position.xy,0.,1.); }', fragmentShader: FR, depthTest: false, depthWrite: false, toneMapped: false })); m.frustumCulled = false; m.renderOrder = -1000; m.visible = false; cena.add(m); }
  ajusta(s, bg, cam) { if (!(this.m.visible = !!(s.chao || s.ceu))) return; const u = this.u; u.tx.value ||= ruido(); u.pi.value.copy(cam.projectionMatrixInverse); u.mw.value.copy(cam.matrixWorld); u.orto.value = !!cam.isOrthographicCamera; u.alt.value = Math.max(.1, (cam.top || 1) * 1.6); u.chao.value = s.chao === 'grama' ? 1 : s.chao ? 2 : 0; u.ceu.value = s.ceu === 'nuvens' ? 2 : s.ceu ? 1 : 0; u.ca.value = 1 - (s.chaoT || 0) / 100; u.bg.value.set(...rgb(bg)); u.cc.value.set(...rgb(s.chaoCol || COR[s.chao] || COR.base)); }
}
