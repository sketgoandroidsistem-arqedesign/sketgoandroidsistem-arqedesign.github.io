// Construtores rápidos de malha: peles entre anéis, tubos, peças torneadas e caixas. Tudo em metro.
import { Mesh, V, newell } from './k.js'; import { trM } from './model.js';
export const G = 4e-4; // folga entre sólidos vizinhos da mesma malha
export function face(m, P, mat) { // face com arestas; se não for plana, vira triângulos
  let l = P.map(p => m.vertex(p, false)); l = l.filter((v, i) => v !== l[(i + 1) % l.length]); if (l.length < 3 || new Set(l).size < l.length) return; const Q = m.pts(l), n = V.norm(newell(Q));
  const poe = q => { q.forEach((a, i) => m._edge(a, q[(i + 1) % q.length])); m.addFace(q, [], { mat }); };
  if (l.length === 3 || Q.every(p => Math.abs(V.dot(n, V.sub(p, Q[0]))) < 1e-5)) return poe(l); for (let i = 1; i + 1 < l.length; i++) poe([l[0], l[i], l[i + 1]]);
}
export function pele(m, R, mat, o = {}) { // R: anéis com o mesmo número de pontos; fecha as pontas ou emenda o fim no começo
  const n = R[0].length, k = R.length; for (let i = 0; i + (o.anel ? 0 : 1) < k; i++) { const a = R[i], b = R[(i + 1) % k]; for (let j = 0; j < n; j++) { const q = (j + 1) % n; face(m, [a[j], a[q], b[q], b[j]], mat); } } if (!o.anel) { if (o.ini !== false) face(m, [...R[0]].reverse(), mat); if (o.fim !== false) face(m, R[k - 1], mat); }
}
export const circ = (c, u, v, r, n = 16) => Array.from({ length: n }, (_, i) => { const a = i / n * 2 * Math.PI; return V.add(c, V.add(V.mul(u, r * Math.cos(a)), V.mul(v, r * Math.sin(a)))); });
export const oval = (w, h, n = 32, hf = h) => Array.from({ length: n }, (_, i) => { const a = i / n * 2 * Math.PI, s = Math.sin(a); return [w / 2 * Math.cos(a), (s < 0 ? hf : h) / 2 * s]; }); // hf: comprimento da metade da frente
export function arred(w, h, r, n = 32) { // retângulo de cantos redondos com n pontos (múltiplo de 4)
  const k = n / 4, P = []; r = Math.max(1e-3, Math.min(r, w / 2 - 1e-4, h / 2 - 1e-4)); for (let q = 0; q < 4; q++) { const cx = (q === 0 || q === 3 ? 1 : -1) * (w / 2 - r), cy = (q < 2 ? 1 : -1) * (h / 2 - r); for (let i = 0; i < k; i++) { const a = (q + i / (k - 1)) * Math.PI / 2; P.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); } } return P;
}
export const noZ = (P, z, dx = 0, dy = 0) => P.map(p => [p[0] + dx, p[1] + dy, z]);
export const noY = (P, y, dx = 0, dz = 0) => P.map(p => [p[0] + dx, y, p[1] + dz]);
export function quadroDe(d) { const u = V.norm(Math.abs(d[2]) > .9 ? V.cross([0, 1, 0], d) : V.cross([0, 0, 1], d)); return [u, V.cross(d, u)]; }
export function aneis(path, r, n = 12) { // anéis de um tubo ao longo do caminho; r pode variar por ponto
  const D = path.slice(1).map((p, i) => V.norm(V.sub(p, path[i]))); let [u] = quadroDe(D[0]); return path.map((p, i) => { const a = D[Math.max(0, i - 1)], b = D[Math.min(D.length - 1, i)], t = V.norm(V.add(a, b)), d = V.norm(V.sub(u, V.mul(a, V.dot(u, a)))), v = V.cross(a, d), R = typeof r === 'function' ? r(i, path.length) : r, k = V.dot(a, t) || 1; const C = circ([0, 0, 0], d, v, R, n).map(q => V.add(p, V.sub(q, V.mul(a, V.dot(q, t) / k)))); const e = V.sub(d, V.mul(b, V.dot(d, b))); u = V.len(e) > .05 ? V.norm(V.sub(d, V.mul(V.add(a, b), V.dot(d, b) / (1 + V.dot(a, b))))) : quadroDe(b)[0]; return C; });
}
export const tubo = (m, path, r, mat, n = 12) => pele(m, aneis(path, r, n), mat);
export function torno(m, c, d, prof, mat, n = 20) { // prof: [raio, avanço ao longo de d]
  const [u, v] = quadroDe(d); pele(m, prof.map(([r, t]) => circ(V.add(c, V.mul(d, t)), u, v, Math.max(r, 1e-3), n)), mat);
}
export function arco(c, a, b, ang, n = 8, r = 1) { return Array.from({ length: n + 1 }, (_, i) => { const t = ang * i / n; return V.add(c, V.add(V.mul(a, r * Math.cos(t)), V.mul(b, r * Math.sin(t)))); }); }
export function caixa(m, x0, x1, y0, y1, z0, z1, mat) { if (x1 - x0 < 5e-4 || y1 - y0 < 5e-4 || z1 - z0 < 5e-4) return; const a = [[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0]]; pele(m, [a, a.map(p => [p[0], p[1], z1])], mat); }
export function prisma(m, P, y0, y1, mat, eixo = 'y') { const f = y => P.map(p => eixo === 'y' ? [p[0], y, p[1]] : eixo === 'x' ? [y, p[0], p[1]] : [p[0], p[1], y]); pele(m, [f(y0), f(y1)], mat); }
export function macia(m, cos = .8) { const ef = m.edgeFaces(), N = new Map(); const nor = f => N.get(f) || N.set(f, V.norm(m.normal(f))).get(f); for (const e of m.edges.values()) { const l = ef.get(e.id) || []; if (l.length === 2 && l[0].mat === l[1].mat && V.dot(nor(l[0]), nor(l[1])) > cos) e.soft = 1; } }
export const some = (m, mat) => { const F = m.edgeFaces(); for (const e of m.edges.values()) if ((F.get(e.id) || []).every(f => !mat || f.mat === mat)) e.soft = e.hidden = true; }; // linha preta esconderia a cor de peça fina
export function peca(doc, pai, nome, faz, o = {}) { // cria a peça com sólido orientado e quinas macias
  const d = doc.addDef(nome), m = new Mesh(); faz(m); m.orient(); if (o.liso !== false) macia(m); d.mesh = m; if (o.act) d.act = { ...o.act }; if (o.at) d.at = o.at; doc.addInst(d, trM(o.em || [0, 0, 0]), {}, pai); return d;
}
