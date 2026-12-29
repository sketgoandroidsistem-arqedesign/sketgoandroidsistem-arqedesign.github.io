// Furo da cuba na bancada: corta ao inserir, acompanha quando a cuba muda de lugar e fecha quando ela sai.
import { V } from './k.js'; import { apM, invM, mulM } from './model.js'; import { acha, cortaLivre } from './aberturas.js'; import { furos, dados } from './loucas.js';
export function abre(doc, m, par) { // m: matriz da cuba no mundo; corta a bancada e o que estiver encostado embaixo, até a fundura da cuba
  const L = [], c = dados(par), n = furos(par).length; let e = 0; furos(par).forEach((K, i) => { let z = 0; const tor = c.t && i === n - 1, lim = c.sob || tor ? .06 : c.h; for (let v = 0; v < 4 && z <= lim; v++) { const P = K.map(p => apM(m, [p[0], p[1], p[2] - z])), f = acha(doc, P); if (!f || f.dir[2] > -.9) break; const t = f.t; if (t > .3) break; const alvo = f.path.map(q => q.id); if (!cortaLivre(doc, f, t)) break; let M = null, d = doc.root; for (const id of alvo) { const k = d.kids.find(q => q.id === id); M = M ? mulM(M, k.m) : k.m; d = doc.defs.get(k.def); } const iM = M && invM(M); L.push({ p: alvo, P: iM ? f.P.map(q => apM(iM, q)) : f.P }); if (!i && !z) e = t; z += t; } }); return { L, e };
}
export function fecha(doc, L) { // devolve a chapa inteira
  for (const f of L) { let d = doc.root, ok = 1; for (const id of f.p) { const k = d?.kids.find(q => q.id === id); if (!k) { ok = 0; break; } if (doc.users(k.def) > 1) { const n = doc.defs.get(k.def).name; doc.unique(k).name = n; } d.v++; d = doc.defs.get(k.def); } if (!ok || !d) continue; const m = d.mesh, I = f.P.map(p => m.find(p)); if (I.some(i => !i)) continue; const T = new Set(I), igual = (h, S) => h.length === S.size && h.every(i => S.has(i)), lados = [...m.faces.values()].filter(q => !q.holes.some(h => igual(h, T)) && q.loop.filter(i => T.has(i)).length > 1), B = new Set(lados.flatMap(q => q.loop).filter(i => !T.has(i))); let n = 0; for (const q of m.faces.values()) for (const S of [T, B]) { const k = q.holes.length; q.holes = q.holes.filter(h => !igual(h, S)); n += k - q.holes.length; } if (n < 2) continue; for (const q of lados) m.delFace(q); for (const v of [...T, ...B]) for (const i of [...(m.ve.get(v) || [])]) m._dropEdge(m.edges.get(i)); m.prune(); m.touch(); d.v++; }
}
const igualM = (a, b) => a.every((x, i) => Math.abs(x - b[i]) < 1e-6);
export function* cubas(doc) { for (const i of doc.root.kids) { const p = i.fu && doc.defs.get(i.def)?.par; if (p?.tipo === 'cuba') yield [i, p]; } }
export function refura(doc, i) { const p = doc.defs.get(i.def).par, h = i.hidden; if (i.fu) fecha(doc, i.fu.L); i.hidden = true; const r = abre(doc, i.m, p); if (h) i.hidden = h; else delete i.hidden; i.fu = { L: r.L, m: [...i.m], k: chave(p) }; doc.root.v++; return r; }
export const chave = p => [p.mod, p.w, p.p, p.h, p.t].join();
let viu = new Map(), dono = null;
export function guarda(doc) { viu = new Map([...cubas(doc)].map(([i]) => [i.id, i.fu.L])); dono = doc; }
export function segue(doc) { // antes de gravar o passo no histórico
  const vivos = new Set(); for (const d of doc.defs.values()) for (const k of d.kids) vivos.add(k.id); if (dono === doc) for (const [id, L] of viu) if (!vivos.has(id)) fecha(doc, L); for (const [i, p] of cubas(doc)) if (!igualM(i.m, i.fu.m) || i.fu.k !== chave(p)) refura(doc, i);
}
export function deFrente(doc, s, olho) { // gira a cuba para ficar paralela à borda da bancada, com a torneira longe de quem olha
  const h = s.hit; let a = 0; if (h?.part && h.fid !== undefined) { const m = h.part.d.mesh, f = m.faces.get(h.fid); if (f) { const P = m.pts(f.loop).map(p => apM(h.part.m, p)); let L = 0; P.forEach((p, i) => { const q = P[(i + 1) % P.length], l = V.dist(p, q); if (l > L) { L = l; a = Math.atan2(q[1] - p[1], q[0] - p[0]); } }); } } let me = null; for (let k = 0; k < 4; k++) { const b = a + k * Math.PI / 2, v = Math.sin(b) * (olho[0] - s.p[0]) - Math.cos(b) * (olho[1] - s.p[1]) + (k % 2 ? 0 : .3); if (!me || v > me.v + 1e-6) me = { v, b }; } return me.b;
}
