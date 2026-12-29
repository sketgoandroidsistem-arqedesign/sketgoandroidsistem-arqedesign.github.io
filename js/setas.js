// Setas do Mover e anéis do Girar: aparecem sobre o que está selecionado e podem ser arrastados.
import { V, circlePts } from './k.js'; import { trM, about, fmt } from './model.js'; import { AX } from './snap.js'; import { Matrix4, Vector3 } from '../v/three.js';
const T = 92, rot = (c, k, a) => about(c, new Matrix4().makeRotationAxis(new Vector3(...k), a).toArray()), seg = (p, a, b) => { const x = b[0] - a[0], y = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * x + (p[1] - a[1]) * y) / (x * x + y * y || 1))); return Math.hypot(p[0] - a[0] - x * t, p[1] - a[1] - y * t); };
export class Setas {
  constructor(a) { this.a = a; a.doc.subs.add(() => this.ch = null); }
  base() { // centro do que está selecionado e o tamanho que dá sempre os mesmos pontos na tela
    const a = this.a, d = a.doc, v = a.view; if (!['mover', 'girar'].includes(a.toolId) || !d.sel.size || a.tool.from || a.snap.lock || a.abt?.cur) return null; const ch = [...d.sel].join(); if (this.ch !== ch) { const b = d.selBounds(); this.ch = ch; this.c = isFinite(b[0][0]) ? V.lerp(b[0], b[1], .5) : null; } const c = this.c, q = c && v.toScreen(c); if (!q) return null; const e = v.toScreen(V.add(c, V.mul(v.axesOf().right, .01))), k = T / (Math.hypot(e[0] - q[0], e[1] - q[1]) / .01); return { c, q, k, gira: a.toolId === 'girar' };
  }
  pontas(b) { return AX.slice(0, 3).map(x => { const s = this.a.view.toScreen(V.add(b.c, V.mul(x.d, b.k))); return s && Math.hypot(s[0] - b.q[0], s[1] - b.q[1]) > 24 ? { x, s } : null; }).filter(Boolean); }
  aneis(b) { const f = this.a.view.ray(b.q[0], b.q[1]).d; return AX.slice(0, 3).filter(x => Math.abs(V.dot(f, x.d)) > .13).map(x => ({ x, P: circlePts(b.c, x.d, b.k * .92, 48) })); }
  noPlano(x, y, b, n) { const r = this.a.view.ray(x, y), k = V.dot(r.d, n); return V.sub(V.add(r.o, V.mul(r.d, V.dot(V.sub(b.c, r.o), n) / k)), b.c); }
  naReta(x, y, b, u) { const r = this.a.view.ray(x, y), w = V.sub(b.c, r.o), k = V.dot(u, r.d), D = 1 - k * k; return D < 1e-6 ? 0 : (k * V.dot(r.d, w) - V.dot(u, w)) / D; }
  agarra(x, y, R) {
    const b = this.base(); if (!b) return false; let m = null; if (b.gira) for (const o of this.aneis(b)) { const P = o.P.map(p => this.a.view.toScreen(p)); if (P.some(p => !p)) continue; let l = 1e9; P.forEach((p, i) => l = Math.min(l, seg([x, y], p, P[(i + 1) % P.length]))); if (l < R * .8 && (!m || l < m.l)) m = { l, x: o.x }; } else for (const o of this.pontas(b)) { const c = V.lerp([...b.q.slice(0, 2), 0], [o.s[0], o.s[1], 0], .35), l = seg([x, y], c, o.s); if (l < R && (!m || l < m.l)) m = { l, x: o.x }; }
    if (!m) return false; this.g = { ...b, x: m.x, v: 0, ...(b.gira ? { a: this.noPlano(x, y, b, m.x.d) } : { t: this.naReta(x, y, b, m.x.d) }) }; return true;
  }
  leva(x, y) { const g = this.g; if (!g) return; if (g.gira) { const p = this.noPlano(x, y, g, g.x.d), an = Math.atan2(V.dot(V.cross(g.a, p), g.x.d), V.dot(g.a, p)) * 180 / Math.PI, q = Math.round(an / 15) * 15; g.v = Math.abs(an - q) < 3 ? q : Math.round(an); } else { g.v = Math.round((this.naReta(x, y, g, g.x.d) - g.t) * 200) / 200; const D = this.a.tool.ima?.(V.mul(g.x.d, g.v))?.D, e = D && V.dot(D, g.x.d); if (D && V.dist(D, V.mul(g.x.d, e)) < .002) g.v = e; } /* encosta no módulo vizinho */ this.a.measure(this.txt()); this.a.view.need(); }
  txt() { const g = this.g; return g.gira ? Math.abs(g.v) + '°' : fmt(Math.abs(g.v), this.a.doc.unit); }
  solta() { const g = this.g, t = this.a.tool; this.g = null; this.ch = null; if (!g?.v) return; if (g.gira) { t.vert = t.verts = null; t.from = g.c; t.ax = g.x.d; t.b = V.add(g.c, g.a); t.rot(g.v * Math.PI / 180); } else { t.vert = t.verts = null; t.go(V.mul(g.x.d, g.v)); } }
  larga() { this.g = null; this.a.view.need(); }
  desenha(g, v) {
    const G = this.g, b = G || this.base(); if (!b) return; g.save(); g.lineCap = 'round'; g.lineJoin = 'round'; const cor = x => G ? G.x === x ? '#d9731a' : null : v.ink(x.c), t = this.a.tool;
    if (G?.v) { t.verts = null; t.ghost(G.gira ? rot(G.c, G.x.d, G.v * Math.PI / 180) : trM(V.mul(G.x.d, G.v))); } const o = G && !G.gira ? { ...b, c: V.add(b.c, V.mul(G.x.d, G.v)) } : b; if (o !== b) { o.q = v.toScreen(o.c); if (!o.q) return g.restore(); v.line(b.c, o.c, '#d9731a', 1.4, [5, 5]); }
    if (b.gira) for (const { x, P } of this.aneis(b)) { const c = cor(x), Q = P.map(p => v.toScreen(p)); if (!c || Q.some(q => !q)) continue; for (const [k, w] of [['#ffffffcc', 7], [c, 3.4]]) { g.strokeStyle = k; g.lineWidth = w; g.beginPath(); Q.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.closePath(); g.stroke(); } }
    else for (const { x, s } of this.pontas(o)) { const c = cor(x); if (!c) continue; const q = o.q, l = Math.hypot(s[0] - q[0], s[1] - q[1]), ux = (s[0] - q[0]) / l, uy = (s[1] - q[1]) / l, a = [q[0] + ux * 20, q[1] + uy * 20]; for (const [k, w] of [['#ffffffdd', 8], [c, 4]]) { g.strokeStyle = g.fillStyle = k; g.lineWidth = w; g.beginPath(); g.moveTo(...a); g.lineTo(s[0] - ux * 14, s[1] - uy * 14); g.stroke(); g.lineWidth = w - 3; g.beginPath(); g.moveTo(s[0] + ux * 4, s[1] + uy * 4); g.lineTo(s[0] - ux * 16 - uy * 9, s[1] - uy * 16 + ux * 9); g.lineTo(s[0] - ux * 16 + uy * 9, s[1] - uy * 16 - ux * 9); g.closePath(); g.fill(); g.stroke(); } }
    if (G?.v) v.tag(o.q[0], o.q[1] - 26, this.txt(), { c: 1, b: 1 }); g.restore();
  }
}
