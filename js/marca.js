// Marcas da trena (guias) vistas do plano de uma parede: é nelas que portas, janelas e pontos encaixam.
import { V } from './k.js';
// c: origem; A e B: eixos do plano; N: normal; r0 e r1: quanto a marca pode estar atrás ou à frente. Devolve [{ a?, b?, p }]
export function marcas(doc, c, A, B, N, r0 = -.3, r1 = .3) {
  const R = [], ve = p => { const v = V.sub(p, c); return [V.dot(v, A), V.dot(v, B), V.dot(v, N)]; }, perto = f => f > r0 && f < r1;
  for (const g of doc.guides) {
    if (!g.d) { for (const p of [g.p, g.a]) if (p) { const [a, b, f] = ve(p); if (perto(f)) R.push({ a, b, p }); } continue; }
    const [a, b, f] = ve(g.p), x = Math.abs(V.dot(g.d, A)), y = Math.abs(V.dot(g.d, B)), z = Math.abs(V.dot(g.d, N));
    if (z > .999) R.push({ a, b, p: V.sub(g.p, V.mul(N, f)) }); else if (perto(f)) { if (y > .999) R.push({ a, p: g.p }); else if (x > .999) R.push({ b, p: g.p }); }
    if (g.a) { const [a, b, f] = ve(g.a); if (perto(f)) R.push({ a, b, p: g.a }); }
  }
  return R;
}
// quantos metros valem px pontos da tela nesse lugar e nessa direção
export function folga(v, p, d, px) { const a = v.toScreen(p), b = v.toScreen(V.add(p, V.mul(d, .1))), k = a && b ? Math.hypot(b[0] - a[0], b[1] - a[1]) * 10 : 0; return k > 1 ? Math.max(.012, Math.min(.12, px / k)) : .03; }
// vals: [[posição, nome]]; devolve o menor ajuste { d, m, k } que encosta um deles em uma marca
export function gruda(M, e, vals, tol) { let r = null; for (const m of M) if (m[e] !== undefined) for (const [x, k] of vals) { const d = m[e] - x; if (Math.abs(d) <= tol && (!r || Math.abs(d) < Math.abs(r.d) - 1e-6)) r = { d, m, k }; } return r; }
export function pinta(v, g, L) { // mostra em qual marca encaixou
  let t = 0; for (const l of L) { if (!l) continue; const q = v.toScreen(l.m.p); if (l.ate) v.line(l.m.p, l.ate, '#c9630f', 1.4, [5, 4]); if (!q) continue; g.fillStyle = '#c9630f'; g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.rect(q[0] - 6, q[1] - 6, 12, 12); g.fill(); g.stroke(); if (!t++) v.tag(q[0] + 14, q[1] - 24, 'Na marca da trena', { bg: '#c9630f', sz: 12 }); }
}
