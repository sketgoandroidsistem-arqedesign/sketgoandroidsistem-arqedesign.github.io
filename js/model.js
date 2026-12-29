// Documento: definições (grupos/componentes), instâncias, etiquetas, materiais, cenas, desfazer e gravação.
import { Matrix4, Vector3 } from '../v/three.js';
import { Mesh, V } from './k.js';
export const I = () => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
export const M4 = a => new Matrix4().fromArray(a);
export const mulM = (a, b) => M4(a).multiply(M4(b)).toArray();
export const invM = a => M4(a).invert().toArray();
export const apM = (m, p) => { const w = 1 / (m[3] * p[0] + m[7] * p[1] + m[11] * p[2] + m[15]); return [(m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12]) * w, (m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13]) * w, (m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14]) * w]; };
export const apD = (m, p) => [m[0] * p[0] + m[4] * p[1] + m[8] * p[2], m[1] * p[0] + m[5] * p[1] + m[9] * p[2], m[2] * p[0] + m[6] * p[1] + m[10] * p[2]];
export const nrmM = (m, n) => { const v = new Vector3(...n).transformDirection(M4(m).invert().transpose()); return [v.x, v.y, v.z]; };
export const trM = v => { const m = I(); m[12] = v[0]; m[13] = v[1]; m[14] = v[2]; return m; };
export const about = (c, m) => mulM(trM(c), mulM(m, trM(V.mul(c, -1))));
export const MATS = [
  ['Branco', '#f4f3ef'], ['Gelo', '#e2e0d8'], ['Cinza claro', '#b9bbba'], ['Grafite', '#4a4d50'], ['Preto', '#1f2022'], ['Areia', '#d8c7a6'], ['Terracota', '#b8623f'], ['Verde oliva', '#6f7a4c'], ['Azul petróleo', '#28566a'], ['Mostarda', '#cf9b34'], ['Vermelho', '#a8322d'], ['Rosé', '#d3a59a'],
  ['Vidro', '#a9cdd4', { op: .35 }], ['Vidro incolor', '#e4efef', { op: .14 }], ['Espelho', '#c6d2d6', { op: .85 }], ['Carvalho', '#c39a66', { tx: 'wood', s: [.6, 2.4] }], ['Inox', '#c3c6c8', { me: .95, ro: .3 }], ['Tecido linho', '#cfc6b6', { tx: 'tecido', s: [.12, .12], ro: .95 }], ['Ripado', '#a87b4e', { tx: 'ripa', s: [.4, 2.4] }], ['Nogueira', '#7a5236', { tx: 'wood', s: [.6, 2.4] }], ['Freijó', '#a87b4e', { tx: 'wood', s: [.6, 2.4] }], ['Cinza madeirado', '#9a948b', { tx: 'wood', s: [.6, 2.4] }],
  ['Porcelanato 60', '#dcdad4', { tx: 'tile', s: [.6, .6] }], ['Porcelanato 120', '#cfcac1', { tx: 'tile', s: [1.2, 1.2] }], ['Azulejo 20', '#eef1ef', { tx: 'tile', s: [.2, .2] }], ['Tijolo', '#a5573c', { tx: 'brick', s: [.4, .32] }], ['Concreto', '#a4a29d', { tx: 'noise', s: [1.5, 1.5] }], ['Granito', '#77757a', { tx: 'speck', s: [.8, .8] }], ['Mármore', '#e6e4e1', { tx: 'marble', s: [1.6, 1.6] }], ['Grama', '#6c8b45', { tx: 'speck', s: [1, 1] }], ['Piso vinílico', '#b48d62', { tx: 'plank', s: [.72, 1.2] }], ['Carvalho natural', '#cda87c', { tx: 'wood', s: [.6, 2.4] }], ['Greige', '#cfc5b5'], ['Pedra bege', '#ddd1be', { tx: 'marble', s: [1.8, 1.8], ro: .3 }]
].map(([name, color, o]) => ({ name, color, ...(o || {}) }));
export const EXTRA = [['Aço CA-50', '#7d6a5c', { me: .55, ro: .55 }], ['Aço CA-60', '#5d6670', { me: .6, ro: .5 }], ['Concreto armado', '#b4b3ae', { tx: 'cimento', s: [1.2, 1.2], ro: .95 }], ['Concreto transparente', '#b9bcbd', { op: .24, ro: .8 }], ['Concreto magro', '#9c9a92', { tx: 'cimento', s: [1.2, 1.2], ro: .95 }], ['Aço galvanizado', '#b7bdc2', { me: .7, ro: .38 }], ['Parafuso zincado', '#8b9196', { me: .8, ro: .35 }], ['Placa cimentícia', '#c3c2bc', { tx: 'cimento', s: [1.2, 1.2], ro: .95 }], ['Placa de gesso', '#eeece7', { ro: .9 }], ['Gesso RU verde', '#b9cdb8', { ro: .9 }], ['OSB', '#c19a5f', { tx: 'noise', s: [.35, .35], ro: .85 }], ['Lã de vidro', '#e6cf7a', { tx: 'noise', s: [.3, .3], ro: 1 }], ['Branco TX', '#f6f5f2', { ro: .6 }], ['Caixa azul', '#3f7fb5', { ro: .55 }], ['Vidro fumê', '#3b4045', { op: .7, ro: .08 }], ['Placa solar', '#1d2a3a', { ro: .15 }], ['Célula solar', '#16233f', { ro: .12 }], ['Louça', '#fbfbf9', { ro: .18 }], ['Cromado', '#dfe3e6', { me: 1, ro: .12 }], ['Cinza chumbo', '#53565b'], ['Porcelanato claro', '#e4e1da', { ro: .22 }], ['Porcelanato cinza', '#a9aaa8', { ro: .3 }], ['Porcelanato grafite', '#55575a', { ro: .3 }], ['Porcelanato madeira', '#a98056', { tx: 'wood', s: [2.4, .6], rot: 90, ro: .45 }], ['Rejunte cinza', '#8f9190', { ro: .95 }], ['Rejunte claro', '#d9d6cf', { ro: .95 }], ['Rejunte escuro', '#3f4144', { ro: .95 }], ['Rejunte areia', '#b7a68c', { tx: 'noise', s: [.6, .6], ro: .95 }], ['Pedra moledo', '#d3c1a3', { tx: 'rocha', s: [.8, .8], ro: .95 }], ['Pedra mel', '#c4a680', { tx: 'rocha', s: [.8, .8], ro: .95 }], ['Pedra cinza', '#b3ada3', { tx: 'rocha', s: [.8, .8], ro: .95 }], ['Pedra escura', '#a39280', { tx: 'rocha', s: [.8, .8], ro: .95 }], ['PVC marrom', '#7b4a35', { ro: .35 }], ['CPVC bege', '#dcc79c', { ro: .35 }], ['PVC branco', '#f2f2ee', { ro: .35 }], ['PVC cinza', '#9b9fa2', { ro: .45 }], ['Eletroduto amarelo', '#f0b91c', { ro: .5 }], ['Latão', '#c9a24a', { me: 1, ro: .32 }], ['Cobre', '#c27243', { me: 1, ro: .35 }], ['Telha grafite', '#4b4e52', { tx: 'noise', s: [.5, .5], ro: .95 }], ['Telha grafite claro', '#5d6064', { tx: 'noise', s: [.5, .5], ro: .95 }], ['Telha grafite escuro', '#3c3f43', { tx: 'noise', s: [.5, .5], ro: .95 }], ['Cobre pintado amarelo', '#e9b80c', { ro: .4 }], ['Registro vermelho', '#c22f2a', { ro: .4 }], ['Fio preto', '#1c1d1f', { ro: .5 }], ['Fio vermelho', '#cf2b26', { ro: .5 }], ['Fio branco', '#f6f6f3', { ro: .5 }], ['Fio azul', '#5fa8dc', { ro: .5 }], ['Fio verde', '#2f9a4a', { ro: .5 }], ['Vidro canelado', '#d3e2e2', { op: .6, ro: .15 }], ['Alumínio', '#c4c7ca', { me: 1, ro: .38 }], ['Alumínio preto', '#2b2d30', { me: 1, ro: .45 }], ['Alumínio champanhe', '#b8a27f', { me: 1, ro: .38 }], ['Alumínio dourado', '#c49a48', { me: 1, ro: .34 }], ['Creme', '#e6ddcc', { ro: .6 }], ['Calacata', '#f0e9dd', { tx: 'marble', s: [1.8, 1.8], ro: .16 }], ['Carvão', '#2a2624', { ro: 1 }], ['Tijolo refratário', '#c79a72', { tx: 'brick', s: [.46, .28], ro: .95 }], ['Porcelanato bege', '#ddd6c9', { ro: .28 }], ['Luz acesa', '#fff1cf', { ro: 1 }], ['Fita de LED acesa', '#ffc766', { ro: 1, em: 1 }], ['Galvanizado', '#b9c0c4', { me: .8, ro: .4 }], ['Folha', '#4d6b38', { ro: .7 }], ['Folha clara', '#6f8f4c', { ro: .7 }], ['Galho', '#5b4a33', { ro: .9 }], ['Terra', '#3b2c22', { ro: 1 }], ['Cerâmica', '#bcae9c', { tx: 'noise', s: [.4, .4], ro: .8 }], ['Laranja', '#d98e2b', { ro: .55 }], ['Palha', '#b08a58', { tx: 'tecido', s: [.06, .06], ro: .95 }], ['Tapete cru', '#c9b797', { tx: 'tecido', s: [.08, .08], ro: 1 }]].map(([name, color, o]) => ({ name, color, ...(o || {}) }));
export const garante = (doc, ...n) => { for (const k of n) if (!doc.mats.some(m => m.name === k)) { const e = EXTRA.find(m => m.name === k) || MATS.find(m => m.name === k); if (e) doc.mats.push({ ...e }); } };
export class Doc {
  constructor() { this.reset(); this.subs = new Set(); }
  reset() { this.vez = (this.vez || 0) + 1; // muda a cada projeto aberto: o ímã esquece os pontos do anterior
    this.id = 'p' + Date.now().toString(36); this.name = 'Sem título'; this.nid = 1; this.defs = new Map([['root', { id: 'root', name: 'Modelo', mesh: new Mesh(), kids: [], v: 0 }]]);
    this.path = []; this.sel = new Set(); this.mats = MATS.map(m => ({ ...m })); this.tags = [{ name: 'Sem etiqueta', on: true, color: '#8a8f93' }]; this.guides = []; this.notes = []; this.scenes = []; this.cuts = []; this.obra = null; this.loc = null; this.photos = {}; this.pr = {}; this.dimSt = {};
    this.unit = 'cm'; this.past = []; this.future = []; this.ver = 0; this.snapNow();
  }
  uid(p) { return p + (this.nid++).toString(36); }
  get ctx() { return this.path.length ? this.defs.get(this.path.at(-1).def) : this.defs.get('root'); }
  get mesh() { return this.ctx.mesh; }
  get M() { return this.path.reduce((m, i) => mulM(m, i.m), I()); }
  get root() { return this.defs.get('root'); }
  addDef(name, comp) { const d = { id: this.uid('d'), name, mesh: new Mesh(), kids: [], comp: !!comp, v: 0 }; this.defs.set(d.id, d); return d; }
  addInst(def, m = I(), at = {}, into = this.ctx) { const i = { id: this.uid('i'), def: def.id, m, name: at.name || '', tag: at.tag || null, mat: at.mat || null, ...at }; into.kids.push(i); into.v++; return i; }
  inst(id) { return this.ctx.kids.find(i => i.id === id); }
  users(d) { let n = 0; for (const x of this.defs.values()) for (const k of x.kids) if (k.def === d) n++; return n; }
  label(i) { const d = this.defs.get(i.def); return i.name || d.name; }
  tagOn(t) { if (!t) return true; const x = this.tags.find(y => y.name === t); return !x || x.on; }
  // unidade própria: duplica a definição de um componente antes de mudar só uma cópia
  unique(i) { const d = this.defs.get(i.def), n = this.addDef(d.name + ' cópia', d.comp); n.act = d.act; n.at = d.at && { ...d.at }; n.par = d.par && { ...d.par }; n.mesh = Mesh.from(d.mesh.toJSON()); n.kids = d.kids.map(k => ({ ...k, id: this.uid('i'), m: [...k.m] })); i.def = n.id; return n; }
  // --- histórico ---
  ser(d) { return JSON.stringify({ id: d.id, name: d.name, comp: d.comp, act: d.act, at: d.at, par: d.par, mesh: d.mesh, kids: d.kids }); }
  meta() { return JSON.stringify({ mats: this.mats, tags: this.tags, guides: this.guides, notes: this.notes, scenes: this.scenes, cuts: this.cuts, obra: this.obra, loc: this.loc, pr: this.pr, dimSt: this.dimSt }); }
  snapNow() { this.base = new Map(); for (const d of this.defs.values()) this.base.set(d.id, { s: this.ser(d), mv: d.mesh.ver, v: d.v }); this.bmeta = this.meta(); }
  // cotas e textos presos às peças acompanham o que se move
  anchor() { for (const n of this.notes) for (const [k, r] of [['a', 'ra'], ['b', 'rb']]) { const R = n[r]; if (!R) continue; let d = this.root, M = I(), ok = true; for (const id of R.p) { const i = d.kids.find(x => x.id === id); if (!i) { ok = false; break; } M = mulM(M, i.m); d = this.defs.get(i.def); } if (!ok) continue; const v = R.v && d.mesh.verts.get(R.v); if (v) R.l = [...v]; else if (!R.p.length) continue; const q = apM(M, R.l).map(x => +x.toFixed(6)); if (V.dist(q, n[k]) < 1e-6) continue; if (k === 'a' && n.at) n.at = V.add(n.at, V.sub(q, n.a)); n[k] = q; } }
  commit(label) { this.antes?.();
    this.anchor();
    const ch = []; const used = new Set(), walk = d => { if (used.has(d)) return; used.add(d); this.defs.get(d).kids.forEach(k => walk(k.def)); }; walk('root'); for (const [id, d] of this.defs) if (!used.has(id) && !d.comp) this.defs.delete(id);
    for (const d of this.defs.values()) { const b = this.base.get(d.id); if (b && b.mv === d.mesh.ver && b.v === d.v) continue; const s = this.ser(d); if (!b || b.s !== s) ch.push([d.id, b?.s ?? null, s]); this.base.set(d.id, { s, mv: d.mesh.ver, v: d.v }); }
    for (const id of [...this.base.keys()]) if (!this.defs.has(id)) { ch.push([id, this.base.get(id).s, null]); this.base.delete(id); }
    const m = this.meta(); const mm = m !== this.bmeta ? [this.bmeta, m] : null; this.bmeta = m;
    if (ch.length || mm) { const n = ch.reduce((s, c) => s + (c[1]?.length || 0) + (c[2]?.length || 0), 0) + (mm ? mm[0].length + mm[1].length : 0); this.past.push({ label, ch, mm, n }); let T = 0; for (let i = this.past.length - 1; i >= 0; i--) { T += this.past[i].n || 0; if (T > (this.pouca ? 1.2e7 : 6e7) && i < this.past.length - 5) { this.past.splice(0, i + 1); break; } } if (this.past.length > 120) this.past.shift(); this.future = []; } this.fire(true); return ch.length > 0 || !!mm;
  }
  _put(id, s) { if (s === null) { this.defs.delete(id); this.base.delete(id); return; } const j = JSON.parse(s), o = this.defs.get(id), d = o || { id, v: 0 }; d.name = j.name; d.comp = j.comp; d.act = j.act; d.at = j.at; d.par = j.par; d.mesh = Mesh.from(j.mesh); d.mesh.ver = (o?.mesh ? o.mesh.ver : 0) + Math.random(); d.kids = j.kids; d.v++; this.defs.set(id, d); this.base.set(id, { s, mv: d.mesh.ver, v: d.v }); }
  _meta(s) { Object.assign(this, JSON.parse(s)); this.bmeta = s; }
  _go(a, b, k) { const h = a.pop(); if (!h) return false; const ids = this.path.map(p => p.id); for (const c of h.ch) this._put(c[0], c[k]); if (h.mm) this._meta(h.mm[k - 1]); b.push(h); this.path = []; for (const id of ids) { const i = this.ctx.kids.find(x => x.id === id); if (!i) break; this.path.push(i); } this.sel.clear(); this.fire(true); return h.label || true; }
  undo() { return this._go(this.past, this.future, 1); }
  redo() { return this._go(this.future, this.past, 2); }
  rollback() { let ch = false; for (const d of [...this.defs.values()]) { const b = this.base.get(d.id); if (!b) { this.defs.delete(d.id); ch = true; } else if (b.mv !== d.mesh.ver || b.v !== d.v) { this._put(d.id, b.s); ch = true; } } if (ch) { const ids = this.path.map(p => p.id); this.path = []; for (const id of ids) { const i = this.ctx.kids.find(x => x.id === id); if (!i) break; this.path.push(i); } this.fire(true); } this._meta(this.bmeta); }
  fire(geo) { if (geo) this.ver++; for (const f of this.subs) f(geo); }
  // --- arquivo ---
  leve() { const s = d => { const b = this.base.get(d.id); return b && b.mv === d.mesh.ver && b.v === d.v ? b.s : this.ser(d); }; return { prumo: 1, id: this.id, name: this.name, nid: this.nid, unit: this.unit, defs: [...this.defs.values()].map(s), meta: JSON.parse(this.meta()), photos: this.photos, when: Date.now() }; } // para o aparelho: aproveita o que já está pronto
  save() { return { prumo: 1, id: this.id, name: this.name, nid: this.nid, unit: this.unit, defs: [...this.defs.values()].map(d => JSON.parse(this.ser(d))), meta: JSON.parse(this.meta()), photos: this.photos, when: Date.now() }; }
  load(j) { // se o arquivo estiver estragado, o projeto aberto continua como estava
    const antes = {}; for (const k of Object.keys(this)) if (k !== 'subs') antes[k] = this[k]; try { this.monta(j); } catch (e) { for (const k of Object.keys(this)) if (k !== 'subs' && !(k in antes)) delete this[k]; Object.assign(this, antes); throw e; } this.snapNow(); this.fire(true);
  }
  monta(j) { if (!Array.isArray(j?.defs) || !j.defs.length) throw Error('o arquivo não tem desenho'); this.reset(); this.id = j.id || this.id; this.name = j.name; this.nid = j.nid; this.unit = j.unit || 'cm'; this.defs = new Map(); for (const s of j.defs) { const d = typeof s === 'string' ? JSON.parse(s) : s; this.defs.set(d.id, { id: d.id, name: d.name, comp: d.comp, act: d.act, at: d.at, par: d.par, mesh: Mesh.from(d.mesh), kids: d.kids, v: 0 }); } Object.assign(this, j.meta); this.photos = j.photos || {}; this.path = []; this.sel = new Set(); if (!this.root) throw Error('o arquivo está incompleto'); for (const d of this.defs.values()) d.kids = (d.kids || []).filter(k => this.defs.has(k.def)); }
  // --- seleção: 'e:id' 'f:id' 'i:id' 'g:id' 'n:id' 'c:id' ---
  ids(k) { return [...this.sel].filter(s => s[0] === k).map(s => k === 'e' || k === 'f' ? +s.slice(2) : s.slice(2)); }
  selVerts() { const m = this.mesh, s = new Set(); for (const i of this.ids('e')) { const e = m.edges.get(i); if (e) { s.add(e.a); s.add(e.b); } } for (const i of this.ids('f')) { const f = m.faces.get(i); if (f) [f.loop, ...f.holes].flat().forEach(v => s.add(v)); } return s; }
  extract(copy) { // tira (ou copia) a geometria solta selecionada para uma malha nova
    const m = this.mesh, o = new Mesh(), E = new Set(this.ids('e')), F = new Set(this.ids('f')); for (const i of F) { const f = m.faces.get(i); if (f) for (const l of [f.loop, ...f.holes]) l.forEach((v, k) => { const e = m.edgeOf(v, l[(k + 1) % l.length]); if (e) E.add(e.id); }); }
    const mp = new Map(), g = v => { if (!mp.has(v)) mp.set(v, o.vertex(m.P(v), false)); return mp.get(v); }, cv = new Map();
    for (const i of E) { const e = m.edges.get(i); if (!e) continue; const at = {}; if (e.soft) at.soft = 1; if (e.hidden) at.hidden = 1; if (e.curve) { if (!cv.has(e.curve)) cv.set(e.curve, o.nid++); at.curve = cv.get(e.curve); } o._edge(g(e.a), g(e.b), at); }
    for (const i of F) { const f = m.faces.get(i); if (f) o.addFace(f.loop.map(g), f.holes.map(h => h.map(g)), f); }
    if (!copy) { for (const i of F) m.delFace(i); for (const i of E) { const e = m.edges.get(i); if (e && !m.facesOf(e).length) m._dropEdge(e); } m.prune(); } return o;
  }
  group(comp, name) {
    const loose = this.ids('e').length + this.ids('f').length, ins = this.ids('i').map(i => this.inst(i)).filter(Boolean); if (!loose && !ins.length) return null;
    const d = this.addDef(name || (comp ? 'Componente' : 'Grupo'), comp); if (loose) d.mesh = this.extract(false);
    const c = this.ctx; c.kids = c.kids.filter(k => !ins.includes(k)); d.kids = ins; const bb = this.bounds(d), o = [bb[0][0], bb[0][1], bb[0][2]];
    if (o.every(isFinite)) { const t = V.mul(o, -1); const nm = new Mesh(); nm.merge2 = 0; for (const [i, p] of d.mesh.verts) { p[0] += t[0]; p[1] += t[1]; p[2] += t[2]; } d.mesh = Mesh.from(d.mesh.toJSON()); d.kids.forEach(k => k.m = mulM(trM(t), k.m)); }
    const i = this.addInst(d, o.every(isFinite) ? trM(o) : I()); this.sel = new Set(['i:' + i.id]); return i;
  }
  explode(i) { const d = this.defs.get(i.def), c = this.ctx; c.kids = c.kids.filter(k => k !== i); const s = new Set(); for (const k of d.kids) { const n = { ...k, id: this.uid('i'), m: mulM(i.m, k.m) }; c.kids.push(n); s.add('i:' + n.id); } const det = M4(i.m).determinant() < 0; if (i.mat) for (const f of d.mesh.faces.values()) if (!f.mat) f.mat = i.mat; c.mesh.merge(d.mesh, p => apM(i.m, p), det).forEach(e => s.add('e:' + e)); c.v++; this.sel = s; }
  bounds(d = this.root, m = I(), out = [[1 / 0, 1 / 0, 1 / 0], [-1 / 0, -1 / 0, -1 / 0]]) { for (const p of d.mesh.verts.values()) { const q = apM(m, p); for (let i = 0; i < 3; i++) { out[0][i] = Math.min(out[0][i], q[i]); out[1][i] = Math.max(out[1][i], q[i]); } } for (const k of d.kids) if (!k.hidden) this.bounds(this.defs.get(k.def), mulM(m, k.m), out); return out; }
  selBounds() { const o = [[1 / 0, 1 / 0, 1 / 0], [-1 / 0, -1 / 0, -1 / 0]], M = this.M; for (const v of this.selVerts()) { const q = apM(M, this.mesh.P(v)); for (let i = 0; i < 3; i++) { o[0][i] = Math.min(o[0][i], q[i]); o[1][i] = Math.max(o[1][i], q[i]); } } for (const id of this.ids('i')) { const k = this.inst(id); if (k) this.bounds(this.defs.get(k.def), mulM(M, k.m), o); } return o; }
  // malha achatada de uma instância (com filhos), em coordenadas do contexto
  tris(d, m, out = [], mat = null) { for (const f of d.mesh.faces.values()) { if (f.hidden) continue; for (const t of d.mesh.tris(f)) out.push({ p: t.map(v => apM(m, d.mesh.P(v))), mat: f.mat || mat }); } for (const k of d.kids) if (!k.hidden && this.tagOn(k.tag)) this.tris(this.defs.get(k.def), mulM(m, k.m), out, k.mat || mat); return out; }
}
// --- unidades -------------------------------------------------------------------
const U = { mm: 1000, cm: 100, m: 1 };
export const fmt = (x, u, nu) => { const v = x * U[u], s = v.toLocaleString('pt-BR', { maximumFractionDigits: u === 'm' ? 3 : u === 'cm' ? 1 : Math.abs(v * 10 - Math.round(v * 10)) < 1e-4 ? 1 : 0, minimumFractionDigits: u === 'm' ? 2 : 0 }); return (s === '-0' ? '0' : s) + (nu ? '' : ' ' + u); };
export function parseLen(s, u) { const m = /^\s*([-+]?[\d.,]+)\s*(mm|cm|m|")?\s*$/i.exec(s); if (!m) return null; let t = m[1]; if (t.includes(',') || ((m[2] || u).toLowerCase() !== 'm' && /^[-+]?\d{1,3}(\.\d{3})+$/.test(t))) t = t.replace(/\./g, '').replace(',', '.'); const v = parseFloat(t); if (!isFinite(v)) return null; const k = (m[2] || u).toLowerCase(); return k === '"' ? v * .0254 : v / U[k]; }
export const parseList = (s, u) => s.split(/[;x×]/i).map(x => parseLen(x, u));
// --- armazenamento local ----------------------------------------------------------
let con = null; const db = () => con ||= new Promise((ok, no) => { const r = indexedDB.open('prumo3d', 1); r.onupgradeneeded = () => r.result.createObjectStore('proj', { keyPath: 'id' }); r.onsuccess = () => { r.result.onclose = r.result.onversionchange = () => { con?.then(d => d.close()); con = null; }; ok(r.result); }; r.onerror = () => { con = null; no(r.error); }; });
const tx = async (mode, f) => { const d = await db(); return new Promise((ok, no) => { const t = d.transaction('proj', mode), r = f(t.objectStore('proj')); t.oncomplete = () => ok(r.result); t.onerror = () => no(t.error); }); };
export const inteiro = j => ({ ...j, defs: j.defs.map(d => typeof d === 'string' ? JSON.parse(d) : d) });
// lista leve da tela inicial (nome, data e miniatura), em banco separado: abrir o app não carrega mais os projetos inteiros
let conL = null; const dbL = () => conL ||= new Promise((ok, no) => { const r = indexedDB.open('prumo3d-lista', 1); r.onupgradeneeded = () => r.result.createObjectStore('f', { keyPath: 'id' }); r.onsuccess = () => { r.result.onclose = () => conL = null; ok(r.result); }; r.onerror = () => { conL = null; no(r.error); }; });
const txL = async (mode, f) => { const d = await dbL(); return new Promise((ok, no) => { const t = d.transaction('f', mode), r = f(t.objectStore('f')); t.oncomplete = () => ok(r.result); t.onerror = () => no(t.error); }); };
const ficha = j => ({ id: j.id, name: j.name, unit: j.unit, when: j.when, thumb: j.thumb || '' });
export const store = {
  put: async j => { const r = await tx('readwrite', s => s.put(j)); await txL('readwrite', s => s.put(ficha(j))).catch(() => { }); return r; }, get: id => tx('readonly', s => s.get(id)), ids: () => tx('readonly', s => s.getAllKeys()),
  del: async id => { await tx('readwrite', s => s.delete(id)); await txL('readwrite', s => s.delete(id)).catch(() => { }); },
  lista: async () => { const ids = await tx('readonly', s => s.getAllKeys()), F = new Map((await txL('readonly', s => s.getAll()).catch(() => [])).map(f => [f.id, f])), l = []; for (const id of ids) { let f = F.get(id); if (!f) { const j = await store.get(id); if (!j) continue; f = ficha(j); await txL('readwrite', s => s.put(f)).catch(() => { }); } l.push(f); } return l; }
};
