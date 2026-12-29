// SketGo - motor de geometria: vértices, arestas e faces que se colam, dividem e extrudam.
// Unidade interna: metro. Z para cima.
import { ShapeUtils, Vector2 } from '../v/three.js';
export const TOL = 2e-5, PTOL = 1e-4, CELL = 1e-3;
export const V = {
  add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  mul: (a, s) => [a[0] * s, a[1] * s, a[2] * s], dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  len: a => Math.hypot(a[0], a[1], a[2]), dist: (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]),
  norm: a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; },
  lerp: (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t],
  rot(v, k, a) { const c = Math.cos(a), s = Math.sin(a), d = V.dot(v, k) * (1 - c), x = V.cross(k, v); return [v[0] * c + x[0] * s + k[0] * d, v[1] * c + x[1] * s + k[1] * d, v[2] * c + x[2] * s + k[2] * d]; }
};
export function basis(n) { // eixos u,v no plano de normal n (u horizontal sempre que possível)
  const u = Math.abs(n[2]) > 0.999 ? [1, 0, 0] : V.norm(V.cross([0, 0, 1], n));
  return [u, V.cross(n, u)];
}
export function newell(p) {
  let x = 0, y = 0, z = 0;
  for (let i = 0, n = p.length; i < n; i++) { const a = p[i], b = p[(i + 1) % n]; x += (a[1] - b[1]) * (a[2] + b[2]); y += (a[2] - b[2]) * (a[0] + b[0]); z += (a[0] - b[0]) * (a[1] + b[1]); }
  return [x / 2, y / 2, z / 2];
}
export const area2 = p => { let s = 0; for (let i = 0, n = p.length; i < n; i++) { const a = p[i], b = p[(i + 1) % n]; s += a[0] * b[1] - b[0] * a[1]; } return s / 2; };
export function inPoly(p, poly) {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const a = poly[i], b = poly[j]; if ((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1]) + a[0]) c = !c; }
  return c;
}
const inRegion = (p, r) => inPoly(p, r.outer) && !r.holes.some(h => inPoly(p, h));
export function tri2(outer, holes) {
  const v = a => a.map(p => new Vector2(p[0], p[1]));
  return ShapeUtils.triangulateShape(v(outer), holes.map(v));
}
function samplePoint(outer, holes) {
  const pts = [...outer, ...holes.flat()]; let best = null, ba = 0;
  for (const [a, b, c] of tri2(outer, holes)) { const A = Math.abs(area2([pts[a], pts[b], pts[c]])); if (A > ba) { ba = A; best = [0, 1].map(i => pts[a][i] * .4137 + pts[b][i] * .3291 + pts[c][i] * .2572); } }
  return best;
}
export function onSeg(p, a, b, tol = TOL) { // parâmetro t se p está no interior do segmento
  const d = V.sub(b, a), L = V.len(d); if (L < tol) return null;
  const t = V.dot(V.sub(p, a), d) / (L * L); if (t * L < tol || (1 - t) * L < tol) return null;
  return V.dist(p, V.lerp(a, b, t)) < tol * 2 ? t : null;
}
export function lineLine(p, u, q, v) { // pontos mais próximos entre as retas p+su e q+tv
  const w = V.sub(p, q), a = V.dot(u, u), b = V.dot(u, v), c = V.dot(v, v), d = V.dot(u, w), e = V.dot(v, w), D = a * c - b * b;
  if (D < 1e-12 * a * c) return null;
  const s = (b * e - c * d) / D, t = (a * e - b * d) / D;
  return { s, t, p: V.add(p, V.mul(u, s)), q: V.add(q, V.mul(v, t)) };
}

export class Mesh {
  constructor() { this.verts = new Map(); this.edges = new Map(); this.faces = new Map(); this.nid = 1; this.grid = new Map(); this.ve = new Map(); this.ver = 0; this._ef = null; }
  touch() { this.ver++; this._ef = null; }
  P(id) { return this.verts.get(id); }
  pts(l) { return l.map(i => this.verts.get(i)); }
  _k(p) { return Math.round(p[0] / CELL) + ',' + Math.round(p[1] / CELL) + ',' + Math.round(p[2] / CELL); }
  find(p) {
    const c = p.map(x => x / CELL), r = c.map(Math.round), al = r.map((x, i) => { const f = c[i] - x; return f > 0.45 ? [x, x + 1] : f < -0.45 ? [x, x - 1] : [x]; });
    for (const x of al[0]) for (const y of al[1]) for (const z of al[2]) for (const id of this.grid.get(x + ',' + y + ',' + z) || []) if (V.dist(this.verts.get(id), p) < TOL) return id;
    return null;
  }
  _reg(id) { const k = this._k(this.verts.get(id)); const a = this.grid.get(k); a ? a.push(id) : this.grid.set(k, [id]); }
  _unreg(id) { const k = this._k(this.verts.get(id)), a = this.grid.get(k); if (a) { const i = a.indexOf(id); if (i >= 0) a.splice(i, 1); if (!a.length) this.grid.delete(k); } }
  vertex(p, split = true) {
    let id = this.find(p); if (id) return id;
    id = this.nid++; this.verts.set(id, [p[0], p[1], p[2]]); this._reg(id); this.ve.set(id, new Set());
    if (split) for (const e of [...this.edges.values()]) if (onSeg(p, this.P(e.a), this.P(e.b)) !== null) this._splitAt(e, id);
    this.touch(); return id;
  }
  edgeOf(a, b) { const s = this.ve.get(a); if (s) for (const i of s) { const e = this.edges.get(i); if (e.a === b || e.b === b) return e; } return null; }
  _edge(a, b, at) {
    if (a === b) return null; let e = this.edgeOf(a, b); if (e) return e;
    e = { id: this.nid++, a, b, ...(at || {}) }; this.edges.set(e.id, e); this.ve.get(a).add(e.id); this.ve.get(b).add(e.id); this.touch(); return e;
  }
  _dropEdge(e) { this.edges.delete(e.id); for (const v of [e.a, e.b]) { const s = this.ve.get(v); if (s) { s.delete(e.id); } } this.touch(); }
  _splitAt(e, v) {
    const { a, b } = e, at = {}; for (const k of ['soft', 'hidden', 'curve']) if (e[k]) at[k] = e[k];
    this._dropEdge(e); const r = [this._edge(a, v, at), this._edge(v, b, at)];
    for (const f of this.faces.values()) for (const l of [f.loop, ...f.holes]) for (let i = 0; i < l.length; i++) { const p = l[i], q = l[(i + 1) % l.length]; if ((p === a && q === b) || (p === b && q === a)) { l.splice(i + 1, 0, v); i++; } }
    return r;
  }
  segment(p, q, at) { // insere um segmento, dividindo o que cruzar; devolve ids das arestas ao longo dele
    if (V.dist(p, q) < TOL) return [];
    const va = this.vertex(p), vb = this.vertex(q); p = this.P(va); q = this.P(vb); if (va === vb) return [];
    const d = V.sub(q, p), L2 = V.dot(d, d), L = Math.sqrt(L2), lo = [0, 1, 2].map(i => Math.min(p[i], q[i]) - TOL), hi = [0, 1, 2].map(i => Math.max(p[i], q[i]) + TOL);
    for (const e of [...this.edges.values()]) {
      const a = this.P(e.a), b = this.P(e.b); let out = false;
      for (let i = 0; i < 3; i++) if (Math.max(a[i], b[i]) < lo[i] || Math.min(a[i], b[i]) > hi[i]) { out = true; break; }
      if (out) continue;
      const r = lineLine(p, d, a, V.sub(b, a)); if (!r || V.dist(r.p, r.q) > TOL * 2) continue;
      const Lb = V.dist(a, b); if (r.s * L < -TOL || (r.s - 1) * L > TOL || r.t * Lb < -TOL || (r.t - 1) * Lb > TOL) continue;
      this.vertex(r.q);
    }
    const on = [[0, va], [1, vb]];
    for (const [id, x] of this.verts) { if (id === va || id === vb || x[0] < lo[0] || x[0] > hi[0] || x[1] < lo[1] || x[1] > hi[1] || x[2] < lo[2] || x[2] > hi[2]) continue; const t = onSeg(x, p, q); if (t !== null) on.push([t, id]); }
    on.sort((a, b) => a[0] - b[0]);
    const out = []; for (let i = 0; i + 1 < on.length; i++) { const e = this._edge(on[i][1], on[i + 1][1], at); if (e) out.push(e.id); } return out;
  }
  normal(f) { return V.norm(newell(this.pts(f.loop))); }
  area(f) { return V.len(newell(this.pts(f.loop))) - f.holes.reduce((s, h) => s + V.len(newell(this.pts(h))), 0); }
  edgeFaces() {
    if (this._ef) return this._ef; const m = new Map();
    for (const f of this.faces.values()) for (const l of [f.loop, ...f.holes]) for (let i = 0; i < l.length; i++) { const e = this.edgeOf(l[i], l[(i + 1) % l.length]); if (e) { const a = m.get(e.id); a ? a.push(f) : m.set(e.id, [f]); } }
    return this._ef = m;
  }
  facesOf(e) { return this.edgeFaces().get(e.id || e) || []; }
  tris(f) { // triângulos (ids) orientados pela normal
    const n = this.normal(f), [u, v] = basis(n), pr = l => this.pts(l).map(p => [V.dot(p, u), V.dot(p, v)]), all = [...f.loop, ...f.holes.flat()], o = pr(f.loop), h = f.holes.map(pr), q = [...o, ...h.flat()];
    return tri2(o, h).map(([a, b, c]) => area2([q[a], q[b], q[c]]) < 0 ? [all[a], all[c], all[b]] : [all[a], all[b], all[c]]);
  }
  addFace(loop, holes = [], at = {}) { const f = { id: this.nid++, loop, holes, mat: at.mat || null, back: at.back || null }; if (at.hidden) f.hidden = 1; this.faces.set(f.id, f); this.touch(); return f; }
  rawFace(pts, holes = [], at = {}, eat) { // cria bordas e face direto, sem procurar ciclos
    const walk = l => { const o = []; for (let i = 0; i < l.length; i++) { const es = this.segment(l[i], l[(i + 1) % l.length], eat); let c = this.find(l[i]); for (const id of es) { o.push(c); const e = this.edges.get(id); c = e.a === c ? e.b : e.a; } } return o; };
    pts.concat(...holes).forEach(p => this.vertex(p)); const h = holes.map(walk), l = walk(pts); return l.length > 2 ? this.addFace(l, h, at) : null;
  }
  delFace(f) { this.faces.delete(f.id || f); this.touch(); }
  // --- arranjo planar -------------------------------------------------------
  cells(n, d) {
    const [u, v] = basis(n), on = new Map();
    for (const [id, p] of this.verts) if (Math.abs(V.dot(p, n) - d) < PTOL) on.set(id, [V.dot(p, u), V.dot(p, v)]);
    const adj = new Map();
    for (const e of this.edges.values()) if (on.has(e.a) && on.has(e.b)) { (adj.get(e.a) || adj.set(e.a, new Set()).get(e.a)).add(e.b); (adj.get(e.b) || adj.set(e.b, new Set()).get(e.b)).add(e.a); }
    const prune = q => { while (q.length) { const x = q.pop(), s = adj.get(x); if (!s) continue; if (s.size === 0) adj.delete(x); else if (s.size === 1) { const [y] = s; adj.delete(x); adj.get(y).delete(x); q.push(y); } } };
    prune([...adj.keys()]);
    let cyc;
    for (;;) {
      const nx = new Map();
      for (const [x, s] of adj) { const c = on.get(x), a = [...s].map(y => [Math.atan2(on.get(y)[1] - c[1], on.get(y)[0] - c[0]), y]).sort((p, q) => p[0] - q[0]); a.forEach((z, i) => nx.set(z[1] + '>' + x, a[(i + a.length - 1) % a.length][1])); }
      cyc = []; const seen = new Set(), bridges = [];
      for (const [x, s] of adj) for (const y of s) {
        if (seen.has(x + '>' + y)) continue; const w = [], here = new Set(); let a = x, b = y;
        while (!seen.has(a + '>' + b)) { seen.add(a + '>' + b); here.add(a + '>' + b); if (here.has(b + '>' + a)) bridges.push([a, b]); w.push(a); const c = nx.get(a + '>' + b); a = b; b = c; }
        cyc.push(w);
      }
      if (!bridges.length) break;
      const q = []; for (const [a, b] of bridges) { adj.get(a)?.delete(b); adj.get(b)?.delete(a); q.push(a, b); } prune(q);
    }
    const comp = new Map(); let nc = 0;
    for (const x of adj.keys()) if (!comp.has(x)) { nc++; const q = [x]; comp.set(x, nc); while (q.length) for (const y of adj.get(q.pop())) if (!comp.has(y)) { comp.set(y, nc); q.push(y); } }
    const cells = [], neg = [];
    for (const w of cyc) {
      const subs = [], st = [], at = new Map();
      for (const x of w) { if (at.has(x)) { const i = at.get(x), l = st.splice(i); l.forEach(y => at.delete(y)); subs.push(l); } at.set(x, st.length); st.push(x); }
      if (st.length) subs.push(st);
      const g = subs.filter(l => l.length > 2).map(l => ({ l, p: l.map(i => on.get(i)) })).map(o => ({ ...o, A: area2(o.p) })).filter(o => Math.abs(o.A) > 1e-10);
      const pos = g.filter(o => o.A > 0), ng = g.filter(o => o.A < 0);
      if (pos.length) { pos.sort((a, b) => b.A - a.A); for (const o of pos) cells.push({ loop: o.l, outer: o.p, A: o.A, c: comp.get(o.l[0]), hl: o === pos[0] ? ng.map(z => z.l) : [], holes: o === pos[0] ? ng.map(z => z.p) : [] }); }
      else for (const o of ng) neg.push({ ...o, c: comp.get(o.l[0]) });
    }
    for (const o of neg) { let best = null; for (const c of cells) if (c.c !== o.c && c.A > -o.A && (!best || c.A < best.A) && inPoly(o.p[0], c.outer)) best = c; if (best) { best.hl.push(o.l); best.holes.push(o.p); } }
    return { cells, u, v };
  }
  // Refaz as faces de um plano. polys: regiões [{pts,holes,at,n}] combinadas por 'xor' ou 'or'; fresh: arestas novas que podem fechar faces.
  plane(n, d, { polys = [], mode = 'or', fresh = null, at = {} } = {}) {
    const { cells, u, v } = this.cells(n, d), pr = l => l.map(p => [V.dot(p, u), V.dot(p, v)]), old = [];
    for (const f of this.faces.values()) { if (f.loop.some(i => Math.abs(V.dot(this.P(i), n) - d) > PTOL)) continue; const fn = this.normal(f); if (Math.abs(V.dot(fn, n)) < 0.99) continue; old.push({ f, up: V.dot(fn, n) > 0, outer: pr(this.pts(f.loop)), holes: f.holes.map(h => pr(this.pts(h))) }); }
    const add = polys.map(p => ({ at: p.at || {}, up: p.n ? V.dot(p.n, n) > 0 : true, outer: pr(p.pts), holes: (p.holes || []).map(pr) })), made = [], keep = new Set(), todo = [];
    for (const c of cells) {
      const s = samplePoint(c.outer, c.holes); if (!s) continue;
      const o = old.find(r => inRegion(s, r)), a = add.filter(r => inRegion(s, r)); let src = null;
      if (mode === 'xor') { if (!!o !== (a.length % 2 === 1)) src = o || a[0]; } else src = o || a[0];
      if (!src && fresh && !a.length) for (let i = 0; i < c.loop.length; i++) { const e = this.edgeOf(c.loop[i], c.loop[(i + 1) % c.loop.length]); if (e && fresh.has(e.id)) { src = { at, up: true, isNew: 1 }; break; } }
      if (!src) continue;
      if (src.f && !keep.has(src.f.id) && src.f.loop.length === c.loop.length && src.f.holes.length === c.hl.length && src.f.loop.every(i => c.loop.includes(i)) && src.f.holes.flat().every(i => c.hl.some(h => h.includes(i)))) { keep.add(src.f.id); continue; }
      todo.push([c, src]);
    }
    for (const r of old) if (!keep.has(r.f.id)) this.faces.delete(r.f.id);
    for (const [c, s] of todo) made.push(this.addFace(s.up ? c.loop : [...c.loop].reverse(), c.hl, s.f || s.at));
    this.touch(); return made;
  }
  // fecha faces em todos os planos que as arestas novas formam
  heal(ids, at) {
    const fresh = new Set(ids), planes = [], made = [];
    const push = (n, p) => { let d = V.dot(n, p); if (n[2] < -1e-6 || (Math.abs(n[2]) <= 1e-6 && (n[1] > 1e-6 || (Math.abs(n[1]) <= 1e-6 && n[0] < 0)))) { n = V.mul(n, -1); d = -d; } if (!planes.some(q => V.dot(q.n, n) > 1 - 1e-7 && Math.abs(q.d - d) < PTOL)) planes.push({ n, d }); };
    for (const id of ids) {
      const e = this.edges.get(id); if (!e) continue; const a = this.P(e.a), dir = V.norm(V.sub(this.P(e.b), a));
      for (const v of [e.a, e.b]) for (const j of this.ve.get(v)) { if (j === id) continue; const g = this.edges.get(j), c = V.cross(dir, V.norm(V.sub(this.P(g.b), this.P(g.a)))); if (V.len(c) > 1e-4) push(V.norm(c), a); }
      for (const f of this.faces.values()) { const n = this.normal(f), d = V.dot(n, this.P(f.loop[0])); if (Math.abs(V.dot(a, n) - d) < PTOL && Math.abs(V.dot(this.P(e.b), n) - d) < PTOL) push(n, a); }
    }
    for (const p of planes) made.push(...this.plane(p.n, p.d, { fresh, at })); return made;
  }
  draw(pts, { closed = false, curve = false, at = null } = {}) { // polilinha que cola e fecha faces
    const ids = [], a = curve ? { curve: this.nid++ } : undefined, before = new Set(this.edges.keys());
    for (let i = 0; i + 1 < pts.length + (closed ? 1 : 0); i++) ids.push(...this.segment(pts[i], pts[(i + 1) % pts.length], a));
    const live = ids.filter(i => this.edges.has(i)); return { edges: live, faces: this.heal(live, at || {}), fresh: live.filter(i => !before.has(i)) };
  }
  // --- empurrar / puxar ------------------------------------------------------
  inside(p, n) { // raios só para o lado de n, longe da face testada
    let yes = 0; const [u, v] = basis(n);
    for (const [a, b] of [[0.137, 0.291], [-0.353, 0.119], [0.211, -0.413]]) { const dir = V.norm(V.add(n, V.add(V.mul(u, a), V.mul(v, b)))); let c = 0; for (const f of this.faces.values()) if (this.rayFace(p, dir, f) !== null) c++; if (c % 2) yes++; } return yes >= 2;
  }
  rayFace(o, dir, f) {
    const n = this.normal(f), k = V.dot(n, dir); if (Math.abs(k) < 1e-9) return null; const t = V.dot(V.sub(this.P(f.loop[0]), o), n) / k; if (t < 1e-9) return null;
    const [u, v] = basis(n), h = V.add(o, V.mul(dir, t)), pr = l => this.pts(l).map(p => [V.dot(p, u), V.dot(p, v)]); return inRegion([V.dot(h, u), V.dot(h, v)], { outer: pr(f.loop), holes: f.holes.map(pr) }) ? t : null;
  }
  push(fid, dist, copy = false) {
    const f = this.faces.get(fid); if (!f || Math.abs(dist) < TOL) return null;
    let n = this.normal(f); const [u, v] = basis(n), pr = l => this.pts(l).map(p => [V.dot(p, u), V.dot(p, v)]);
    const s = samplePoint(pr(f.loop), f.holes.map(pr)); if (!s) return null;
    const c = V.add(V.add(V.mul(u, s[0]), V.mul(v, s[1])), V.mul(n, V.dot(n, this.P(f.loop[0])))), up = this.inside(V.add(c, V.mul(n, 2e-4)), n), dn = this.inside(V.sub(c, V.mul(n, 2e-4)), V.mul(n, -1));
    let solid = up !== dn; const ef = this.edgeFaces();
    if (!solid && !up) { const all = [...f.loop.map((x, i) => this.edgeOf(x, f.loop[(i + 1) % f.loop.length]))]; solid = all.length > 0 && all.every(e => (ef.get(e.id) || []).some(g => g !== f && Math.abs(V.dot(this.normal(g), n)) < 0.999)); }
    if (copy) solid = false;
    const out = up && solid ? -1 : 1, sg = Math.sign(dist), off = V.mul(n, dist), loops = [f.loop, ...f.holes].map(l => { const P = this.pts(l).map(p => [...p]), E = l.map((x, i) => this.edgeOf(x, l[(i + 1) % l.length])); return { P, E: E.map(e => ({ id: e.id, curve: e.curve })) }; });
    const at = { mat: f.mat, back: f.back }, adds = sg * out > 0;
    if (solid) this.delFace(f); else if (!copy && sg > 0) { f.loop.reverse(); f.holes.forEach(h => h.reverse()); this.touch(); }
    const capE = [], vertE = [], cmap = new Map(), quads = [];
    const base = this.normalOf(loops[0].P);
    loops.forEach(({ P, E }) => {
      const Q = P.map(p => V.add(p, off)), k = P.length;
      for (let i = 0; i < k; i++) {
        const j = (i + 1) % k, cv = E[i].curve; if (cv && !cmap.has(cv)) cmap.set(cv, this.nid++);
        capE.push(...this.segment(Q[i], Q[j], cv ? { curve: cmap.get(cv) } : undefined));
        const pc = E[(i + k - 1) % k].curve; vertE.push(...this.segment(P[i], Q[i], pc && pc === cv ? { soft: 1 } : undefined));
      }
      for (let i = 0; i < k; i++) { const j = (i + 1) % k; let o = V.norm(V.cross(V.sub(P[j], P[i]), base)); if (solid && !adds) o = V.mul(o, -1); quads.push({ pts: [P[i], P[j], Q[j], Q[i]], n: o, at }); }
    });
    // buracos rodam ao contrário, então a normal já sai para o lado certo
    const groups = []; for (const q of quads) { const d = V.dot(q.n, q.pts[0]), g = groups.find(g => Math.abs(V.dot(g.n, q.n)) > 1 - 1e-7 && Math.abs(V.dot(g.n, q.pts[0]) - g.d) < PTOL); g ? g.q.push(q) : groups.push({ n: q.n, d, q: [q] }); }
    const mode = solid ? 'xor' : 'or'; for (const g of groups) this.plane(g.n, g.d, { polys: g.q, mode });
    const cn = solid ? V.mul(n, out) : V.mul(n, sg), cd = V.dot(cn, V.add(loops[0].P[0], off));
    this.plane(cn, cd, { polys: [{ pts: loops[0].P.map(p => V.add(p, off)), holes: loops.slice(1).map(l => l.P.map(p => V.add(p, off))), at, n: cn }], mode });
    const baseE = loops.flatMap(l => l.E.map(e => e.id));
    this.tidy([...baseE, ...vertE, ...capE], [...loops.flatMap(l => l.P), ...loops.flatMap(l => l.P.map(p => V.add(p, off)))], new Set(baseE));
    const q = V.add(c, off); for (const g of this.faces.values()) { const gn = this.normal(g); if (Math.abs(V.dot(gn, n)) > 0.999 && Math.abs(V.dot(gn, V.sub(this.P(g.loop[0]), q))) < PTOL) { const pq = l => this.pts(l).map(p => [V.dot(p, u), V.dot(p, v)]); if (inRegion(s, { outer: pq(g.loop), holes: g.holes.map(pq) })) return g.id; } } return null;
  }
  normalOf(p) { return V.norm(newell(p)); }
  coplanar(f, g) { const n = this.normal(f); if (Math.abs(V.dot(n, this.normal(g))) < 0.999999) return false; const d = V.dot(n, this.P(f.loop[0])); return g.loop.every(i => Math.abs(V.dot(this.P(i), n) - d) < PTOL); }
  tidy(ids, pts = [], merge = null) { // remove arestas soltas, funde faces coplanares e junta trechos colineares
    for (const id of new Set(ids)) { const e = this.edges.get(id); if (!e) continue; const fs = this.facesOf(e); if (!fs.length) this._dropEdge(e); else if (fs.length === 2 && (!merge || merge.has(id)) && fs[0] !== fs[1] && fs[0].mat === fs[1].mat && this.coplanar(fs[0], fs[1])) this.dissolve(e); }
    for (const p of pts) { const v = this.find(p); if (v) this.straighten(v); } this.prune();
  }
  straighten(v) {
    const s = this.ve.get(v); if (!s || s.size !== 2) return; const [e, g] = [...s].map(i => this.edges.get(i)), a = e.a === v ? e.b : e.a, b = g.a === v ? g.b : g.a; if (a === b || this.edgeOf(a, b) || e.curve !== g.curve || !!e.soft !== !!g.soft || onSeg(this.P(v), this.P(a), this.P(b)) === null) return;
    const at = {}; for (const k of ['soft', 'hidden', 'curve']) if (e[k]) at[k] = e[k]; this._dropEdge(e); this._dropEdge(g); this._edge(a, b, at);
    for (const f of this.faces.values()) for (const l of [f.loop, ...f.holes]) { const i = l.indexOf(v); if (i >= 0) l.splice(i, 1); } this.touch();
  }
  dissolve(e) { const fs = this.facesOf(e), n = this.normal(fs[0]), d = V.dot(n, this.P(fs[0].loop[0])); this._dropEdge(e); this.plane(n, d); }
  delEdge(id) {
    const e = this.edges.get(id); if (!e) return; const fs = [...new Set(this.facesOf(e))], ends = [e.a, e.b];
    if (fs.length === 2 && this.coplanar(fs[0], fs[1])) this.dissolve(e); else { fs.forEach(f => this.delFace(f)); this._dropEdge(e); }
    ends.forEach(v => this.straighten(v));
  }
  prune() { for (const [v, s] of [...this.ve]) if (!s.size) { this._unreg(v); this.verts.delete(v); this.ve.delete(v); } this.touch(); }
  // --- mover vértices com dobra automática -------------------------------------
  transform(vs, fn) {
    vs = [...vs].filter(v => this.verts.has(v)); const set = new Set(vs); vs.forEach(v => this._unreg(v));
    const next = vs.map(v => fn(this.P(v)));
    vs.forEach((v, i) => { const p = this.P(v); p[0] = next[i][0]; p[1] = next[i][1]; p[2] = next[i][2]; });
    for (const v of vs) { const t = this.find(this.P(v)); if (t && t !== v) this._weld(t, v); else this._reg(v); }
    for (const v of vs) if (this.verts.has(v)) for (const e of [...this.edges.values()]) if (e.a !== v && e.b !== v && onSeg(this.P(v), this.P(e.a), this.P(e.b)) !== null) this._splitAt(e, v);
    this.clean(); for (const f of [...this.faces.values()]) if ([f.loop, ...f.holes].some(l => l.some(i => set.has(i)))) this.fold(f); this.prune();
  }
  _weld(k, x) {
    for (const i of [...this.ve.get(x)]) { const e = this.edges.get(i), o = e.a === x ? e.b : e.a, at = {}; for (const q of ['soft', 'hidden', 'curve']) if (e[q]) at[q] = e[q]; this._dropEdge(e); if (o !== k) this._edge(k, o, at); }
    for (const f of this.faces.values()) for (const l of [f.loop, ...f.holes]) for (let i = 0; i < l.length; i++) if (l[i] === x) l[i] = k; this.verts.delete(x); this.ve.delete(x); this.touch();
  }
  clean() {
    const seen = new Set(), fix = l => { let ch = true; while (ch && l.length) { ch = false; for (let i = 0; i < l.length; i++) { const n = l.length; if (l[i] === l[(i + 1) % n]) { l.splice(i, 1); ch = true; break; } if (n > 2 && l[i] === l[(i + 2) % n]) { const j = (i + 1) % n; l.splice(Math.max(j, i), 1); ch = true; break; } } } };
    for (const f of [...this.faces.values()]) { [f.loop, ...f.holes].forEach(fix); f.holes = f.holes.filter(h => h.length > 2); const k = [...f.loop].sort((a, b) => a - b).join() + '|' + f.holes.length; if (f.loop.length < 3 || V.len(newell(this.pts(f.loop))) < 1e-10 || seen.has(k)) this.faces.delete(f.id); seen.add(k); } this.touch();
  }
  fold(f) {
    const n = this.normal(f), d = V.dot(n, this.P(f.loop[0])), all = [...f.loop, ...f.holes.flat()]; if (all.every(i => Math.abs(V.dot(this.P(i), n) - d) < PTOL)) return;
    const T = this.tris(f); this.delFace(f); for (const t of T) { for (let i = 0; i < 3; i++) if (!this.edgeOf(t[i], t[(i + 1) % 3])) this._edge(t[i], t[(i + 1) % 3], { soft: 1 }); this.addFace(t, [], f); }
  }
  // --- utilidades --------------------------------------------------------------
  smooth(fid) { const out = new Set([fid]), q = [fid], ef = this.edgeFaces(); while (q.length) { const f = this.faces.get(q.pop()); for (const l of [f.loop, ...f.holes]) l.forEach((x, i) => { const e = this.edgeOf(x, l[(i + 1) % l.length]); if (e && e.soft) for (const g of ef.get(e.id) || []) if (!out.has(g.id)) { out.add(g.id); q.push(g.id); } }); } return out; }
  curve(id) { const e = this.edges.get(id); return e?.curve ? [...this.edges.values()].filter(x => x.curve === e.curve).map(x => x.id) : [id]; }
  connected(vs) { const out = new Set(vs), q = [...vs], h = new Map(); for (const f of this.faces.values()) if (f.holes.length) { const l = [f.loop[0], ...f.holes.map(x => x[0])]; for (const v of [f.loop, ...f.holes].flat()) (h.get(v) || h.set(v, []).get(v)).push(l); } while (q.length) { const c = q.pop(); for (const l of h.get(c) || []) for (const v of l) if (!out.has(v)) { out.add(v); q.push(v); } for (const i of this.ve.get(c) || []) { const e = this.edges.get(i); for (const v of [e.a, e.b]) if (!out.has(v)) { out.add(v); q.push(v); } } } return out; }
  closed() { if (!this.faces.size) return false; const ef = this.edgeFaces(); for (const e of this.edges.values()) if ((ef.get(e.id) || []).length !== 2) return false; return true; }
  volume() { let s = 0; for (const f of this.faces.values()) for (const [a, b, c] of this.tris(f)) s += V.dot(this.P(a), V.cross(this.P(b), this.P(c))); return s / 6; }
  orient() { // normais coerentes e para fora
    /* furo sempre no sentido contrário do contorno, senão as faces de dentro dele saem viradas */ for (const f of this.faces.values()) if (f.holes.length) { const n = newell(this.pts(f.loop)); for (const h of f.holes) if (V.dot(n, newell(this.pts(h))) > 0) h.reverse(); } const ef = this.edgeFaces(), done = new Set(), dir = (f, a, b) => { for (const l of [f.loop, ...f.holes]) for (let i = 0; i < l.length; i++) if (l[i] === a && l[(i + 1) % l.length] === b) return 1; return -1; };
    for (const s of this.faces.values()) { if (done.has(s.id)) continue; const q = [s], g = [s]; done.add(s.id); while (q.length) { const f = q.pop(); for (const l of [f.loop, ...f.holes]) for (let i = 0; i < l.length; i++) { const a = l[i], b = l[(i + 1) % l.length], e = this.edgeOf(a, b), fs = e ? ef.get(e.id) || [] : []; if (fs.length !== 2) continue; for (const h of fs) if (!done.has(h.id)) { if (dir(h, a, b) === 1) { h.loop.reverse(); h.holes.forEach(x => x.reverse()); } done.add(h.id); q.push(h); g.push(h); } } }
      let v = 0; for (const f of g) for (const [a, b, c] of this.tris(f)) v += V.dot(this.P(a), V.cross(this.P(b), this.P(c))); if (v < 0) for (const f of g) { f.loop.reverse(); f.holes.forEach(x => x.reverse()); } } this.touch();
  }
  fromTris(tris, at = {}, merge = true) { // [[p,q,r],...] -> faces limpas
    const m = new Mesh(), T = []; for (const t of tris) { const i = t.map(p => m.vertex(p, false)); if (i[0] !== i[1] && i[1] !== i[2] && i[2] !== i[0] && V.len(newell(m.pts(i))) > 1e-12) T.push(i); }
    const by = new Map(), k = (a, b) => a < b ? a + '_' + b : b + '_' + a, N = T.map(t => V.norm(newell(m.pts(t))));
    T.forEach((t, i) => t.forEach((a, j) => { const q = k(a, t[(j + 1) % 3]); by.has(q) ? by.get(q).push(i) : by.set(q, [i]); }));
    const flat = q => { const l = by.get(q); return l.length === 2 && V.dot(N[l[0]], N[l[1]]) > 1 - 1e-6; }, bent = q => { const l = by.get(q); return l.length === 2 && V.dot(N[l[0]], N[l[1]]) > 0.88; };
    if (!merge) { T.forEach(t => { const l = t.map(i => this.vertex(m.P(i), false)); if (new Set(l).size < 3) return; t.forEach((a, j) => { const q = k(a, t[(j + 1) % 3]); this._edge(l[j], l[(j + 1) % 3], bent(q) ? { soft: 1 } : undefined); }); this.addFace(l, [], at); }); return; }
    const seen = new Set(), planes = [];
    T.forEach((t, i) => { if (seen.has(i)) return; const q = [i], g = []; seen.add(i); while (q.length) { const x = q.pop(); g.push(x); T[x].forEach((a, j) => { const w = k(a, T[x][(j + 1) % 3]); if (flat(w)) for (const y of by.get(w)) if (!seen.has(y)) { seen.add(y); q.push(y); } }); } planes.push({ n: N[i], g }); });
    for (const p of planes) for (const x of p.g) T[x].forEach((a, j) => { const b = T[x][(j + 1) % 3], w = k(a, b); if (!flat(w)) this.segment(m.P(a), m.P(b), bent(w) ? { soft: 1 } : undefined); });
    for (const p of planes) this.plane(p.n, V.dot(p.n, m.P(T[p.g[0]][0])), { polys: p.g.map(x => ({ pts: m.pts(T[x]), at, n: p.n })) });
    for (const v of [...this.verts.keys()]) this.straighten(v); this.prune();
  }
  merge(o, fn = p => p, flip = false) { // cola outra malha nesta
    const mp = new Map(), out = []; for (const [i, p] of o.verts) mp.set(i, fn(p)); const cv = new Map();
    for (const e of o.edges.values()) { const at = {}; if (e.soft) at.soft = 1; if (e.hidden) at.hidden = 1; if (e.curve) { if (!cv.has(e.curve)) cv.set(e.curve, this.nid++); at.curve = cv.get(e.curve); } out.push(...this.segment(mp.get(e.a), mp.get(e.b), at)); }
    for (const f of o.faces.values()) { const w = l => { const r = l.map(i => mp.get(i)); return flip ? r.reverse() : r; }; const g = this.rawFace(w(f.loop), f.holes.map(w), f); if (g) { const n = this.normal(g), d = V.dot(n, this.P(g.loop[0])); let hit = false; for (const h of this.faces.values()) if (h !== g && this.coplanar(g, h)) { hit = true; break; } if (hit) this.plane(n, d); } }
    return out;
  }
  bbox() { const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity]; for (const p of this.verts.values()) for (let i = 0; i < 3; i++) { if (p[i] < lo[i]) lo[i] = p[i]; if (p[i] > hi[i]) hi[i] = p[i]; } return [lo, hi]; }
  toJSON() { return { n: this.nid, v: [...this.verts].map(([i, p]) => [i, ...p.map(x => +x.toFixed(7))]), e: [...this.edges.values()].map(e => [e.id, e.a, e.b, (e.soft ? 1 : 0) | (e.hidden ? 2 : 0) | (e.fina ? 4 : 0) | (e.oc ? 8 : 0), e.curve || 0]), f: [...this.faces.values()].map(f => [f.id, f.loop, f.holes, f.mat, f.back, f.hidden ? 1 : 0, ...(f.uv ? [f.uv] : [])]) }; }
  static from(j) {
    const m = new Mesh(); m.nid = j.n; for (const [i, x, y, z] of j.v) { m.verts.set(i, [x, y, z]); m.ve.set(i, new Set()); m._reg(i); }
    for (const [id, a, b, s, c] of j.e) { const e = { id, a, b }; if (s & 1) e.soft = 1; if (s & 2) e.hidden = 1; if (s & 4) e.fina = 1; if (s & 8) e.oc = 1; if (c) e.curve = c; m.edges.set(id, e); m.ve.get(a).add(id); m.ve.get(b).add(id); }
    for (const [id, loop, holes, mat, back, h, uv] of j.f) m.faces.set(id, { id, loop: [...loop], holes: holes.map(x => [...x]), mat, back, ...(h ? { hidden: 1 } : {}), ...(uv ? { uv } : {}) }); return m;
  }
}
// --- formas ----------------------------------------------------------------------
export function circlePts(c, n, r, seg, start) { const u = start ? V.norm(start) : basis(n)[0], v = V.cross(n, u), o = []; for (let i = 0; i < seg; i++) { const a = i / seg * 2 * Math.PI; o.push(V.add(c, V.add(V.mul(u, r * Math.cos(a)), V.mul(v, r * Math.sin(a))))); } return o; }
export function arcPts(a, b, m, seg = 16) { // arco por a, m, b
  const ab = V.sub(m, a), ac = V.sub(b, a), n = V.cross(ab, ac), L = V.dot(n, n); if (L < 1e-16) return [a, b];
  const c = V.add(a, V.mul(V.add(V.mul(V.cross(n, ab), V.dot(ac, ac)), V.mul(V.cross(ac, n), V.dot(ab, ab))), 1 / (2 * L))), k = V.norm(n), r = V.sub(a, c), e = V.sub(b, c); let t = Math.atan2(V.dot(V.cross(r, e), k), V.dot(r, e)); if (t <= 1e-9) t += 2 * Math.PI;
  const o = []; for (let i = 0; i <= seg; i++) o.push(i === 0 ? a : i === seg ? b : V.add(c, V.rot(r, k, t * i / seg))); return o;
}
export function offsetLoop(P, n, d) { // d>0 para fora (laço anti-horário em torno de n)
  const k = P.length, L = P.map((p, i) => { const e = V.norm(V.sub(P[(i + 1) % k], p)), o = V.cross(e, n); return { p: V.add(p, V.mul(o, d)), e }; });
  return P.map((p, i) => { const a = L[(i + k - 1) % k], b = L[i], r = lineLine(a.p, a.e, b.p, b.e); return r && V.len(V.cross(a.e, b.e)) > 1e-5 ? r.q : b.p; });
}
export function sweep(mesh, prof, holes, path, closed, at) { // siga-me: prof (pontos) ao longo de path
  const n = path.length, dir = i => V.norm(V.sub(path[(i + 1) % n], path[i])), segs = closed ? n : n - 1, all = [prof, ...holes];
  const pl = i => { if (!closed && i === 0) return dir(0); if (!closed && i === n - 1) return dir(n - 2); const t = V.add(dir((i + n - 1) % n), dir(i % n)); return V.len(t) < 1e-6 ? dir(i % n) : V.norm(t); };
  const proj = (p, d, q, m) => V.add(p, V.mul(d, V.dot(V.sub(q, p), m) / V.dot(d, m))); const rings = [all.map(l => l.map(p => proj(p, dir(0), path[0], pl(0))))];
  for (let i = 0; i < segs; i++) { const q = path[(i + 1) % n], m = pl((i + 1) % n); if (Math.abs(V.dot(dir(i), m)) < 1e-3) throw Error('Curva fechada demais para o perfil'); rings.push(i === segs - 1 && closed ? rings[0] : rings[i].map(l => l.map(p => proj(p, dir(i), q, m)))); }
  const out = new Mesh(); for (let i = 0; i < segs; i++) { const soft = V.dot(dir(i), dir((i + 1) % n)) > 0.8 && V.dot(dir(i), dir((i + 1) % n)) < 0.99999; rings[i].forEach((l, h) => l.forEach((p, j) => { const k = (j + 1) % l.length, R = rings[i + 1][h]; out.rawFace([p, l[k], R[k], R[j]], [], at); if (soft) { const e = out.edgeOf(out.find(R[j]), out.find(R[k])); if (e) e.soft = 1; } })); }
  if (!closed) { out.rawFace([...rings[0][0]].reverse(), rings[0].slice(1), at); const z = rings.at(-1); out.rawFace(z[0], z.slice(1), at); } out.orient(); mesh.merge(out); return out;
}
