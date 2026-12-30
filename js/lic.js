// Licença por aparelho: o app cria um ID, e só um link assinado para esse ID libera o uso.
import { store, inteiro } from './model.js'; import { download } from './io.js'; import { arruma as instala } from './instapp.js';
const PUB = {"kty":"EC","crv":"P-256","x":"6nrUULrslkdeworcJeGHOwjhaMKZ6cDX1lfWqzW3zWY","y":"zXk-3AJHuLHXQucAqwPxloKfpL00J1HU0R1X2NPMC-0"}, AB = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', DIA = 864e5, $ = q => document.querySelector(q), esc = s => String(s).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
// suporte: recebe o ID dos aparelhos e as dúvidas
export const SUP = '(45) 99138-2405', zap = t => 'https://wa.me/55' + SUP.replace(/\D/g, '') + '?text=' + encodeURIComponent(t), ajuda = v => zap('Olá, preciso de ajuda com o Arq\'IA.\nID do aparelho: ' + (L?.id || '') + '\n' + v);
export const PLANOS = { '10d': '10 dias', '30d': '30 dias', '6m': '6 meses', '1a': '1 ano', vit: 'Vitalícia' };
const soma = s => { let n = 7; for (const c of s) n = (n * 33 + AB.indexOf(c)) % 923521; return AB[n % 31]; };
export const novoId = () => { const s = [...crypto.getRandomValues(new Uint32Array(11))].map(n => AB[n % 31]).join(''), t = s + soma(s); return 'SG-' + t.match(/.{4}/g).join('-'); };
export const idOk = id => /^SG(-[A-HJKMNP-Z2-9]{4}){3}$/.test(id) && (t => soma(t.slice(0, 11)) === t[11])(id.slice(3).replace(/-/g, ''));
const de = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
// lê o código do link; devolve os dados só se a assinatura for minha
export async function confere(cod, pub = PUB) { try { const [a, b] = cod.split('.'), k = await crypto.subtle.importKey('jwk', pub, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']); return await crypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, k, de(b), new TextEncoder().encode(a)) ? JSON.parse(new TextDecoder().decode(de(a))) : null; } catch { return null; } }
// guarda em dois lugares, para o ID não se perder se um deles for limpo
const idb = (m, f) => new Promise(ok => { try { const q = indexedDB.open('sketgo-lic', 1); q.onupgradeneeded = () => q.result.createObjectStore('l'); q.onerror = () => ok(); q.onsuccess = () => { const t = q.result.transaction('l', m), r = f(t.objectStore('l')); t.oncomplete = () => { q.result.close(); ok(r.result); }; t.onerror = () => ok(); }; } catch { ok(); } });
const ler = async () => { let a = {}; try { a = JSON.parse(localStorage.sketgoLic || '{}'); } catch { } const b = await idb('readonly', s => s.get('l')) || {}; return a.id ? { ...a, cod: a.cod || (b.id === a.id ? b.cod : ''), vis: Math.max(a.vis || 0, b.id === a.id ? b.vis || 0 : 0) } : b; };
const grava = L => { localStorage.sketgoLic = JSON.stringify(L); return idb('readwrite', s => s.put({ ...L }, 'l')); };
let L, lic; export const agora = L => Date.now() < (L.vis || 0) - 2 * DIA ? L.vis : Date.now(); // relógio atrasado não estica o prazo
const vale = () => !!lic && lic.id === L.id && (!lic.u || agora(L) < lic.u), data = t => new Date(t).toLocaleDateString('pt-BR');
export const texto = () => !L ? '' : `${esc(L.id)}<br>${!lic ? 'Sem licença neste endereço de teste.' : lic.u ? `${PLANOS[lic.p] || 'Licença'}, até ${data(lic.u)}` : 'Licença vitalícia'}`;
const acha = t => (/[A-Za-z0-9_-]{40,}\.[A-Za-z0-9_-]{80,}/.exec(t) || [])[0];
async function ativa(t) { const c = acha(t); if (!c) return 'Cole o link de ativação inteiro.'; const d = await confere(c); if (!d) return 'Esse link não é válido. Peça um novo.'; if (d.id !== L.id) return 'Esse link foi feito para outro aparelho. O ID deste é ' + L.id + '.'; if (d.u && Date.now() > d.u) return 'Essa licença venceu em ' + data(d.u) + '.'; if (lic && lic.i > d.i && vale()) return ''; lic = d; L.cod = c; L.vis = Date.now(); await grava(L); return ''; }
export async function guarda(app) {
  L = await ler(); if (!L.id) { L = { id: novoId() }; await grava(L); } if (L.cod) { lic = await confere(L.cod); if (lic?.id !== L.id) lic = null; }
  const local = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && !new URLSearchParams(location.search).has('lic'), G = document.createElement('div'); G.id = 'lic'; G.hidden = true; document.body.append(G);
  addEventListener('keydown', e => { if (!G.hidden && !G.contains(e.target)) { e.stopImmediatePropagation(); if (e.key !== 'Tab') e.preventDefault(); } }, true);
  const link = async () => { if (!location.hash.startsWith('#lic=')) return; const h = location.hash; history.replaceState(null, '', location.pathname + location.search); const antes = L.cod, e = await ativa(h); if (e) { if (!vale() && !local) tela(e); else app.toast(e, 1); } else { G.hidden = true; if (antes !== L.cod) app.toast('Licença ativada. ' + (lic.u ? 'Vale até ' + data(lic.u) + '.' : 'Vitalícia.')); } };
  const tela = erro => {
    const v = lic && !vale(), mail = G.querySelector('#lem')?.value ?? L.em ?? '';
    G.innerHTML = `<div><div class="inst" hidden></div><img src="icon.svg" alt="" width="64" height="64"><h1>${v ? 'Sua licença venceu' : 'Ative o Arq\'IA'}</h1><p>${v ? `O prazo acabou em ${data(lic.u)}. Envie o ID para renovar. Seus projetos continuam guardados.` : 'Envie o ID deste aparelho. Você recebe de volta um link que libera o uso.'}</p><p class="lid" id="lid">${L.id}</p><label for="lem">E-mail (opcional)</label><input id="lem" type="email" autocomplete="email" value="${esc(mail)}"><a class="btn pri" id="lwa" target="_blank" rel="noopener">Enviar pelo WhatsApp</a><p class="sup">A mensagem vai para o suporte, <b>${SUP}</b>.</p><button class="btn" id="lco">Copiar ID</button><hr><label for="lli">Já recebeu o link? Toque nele ou cole aqui</label><input id="lli" autocomplete="off" placeholder="Link de ativação"><button class="btn" id="lat">Ativar</button><p class="err" role="alert">${esc(erro || '')}</p><button class="lk" id="lpj" hidden>Baixar meus projetos</button></div>`; G.hidden = false; instala();
    const msg = () => 'Quero ativar o Arq\'IA.\nID do aparelho: ' + L.id + (G.querySelector('#lem').value.trim() ? '\nE-mail: ' + G.querySelector('#lem').value.trim() : ''), wa = () => { $('#lwa').href = zap(msg()); }; wa();
    $('#lem').oninput = () => { L.em = $('#lem').value.trim(); grava(L); wa(); }; $('#lco').onclick = async () => { try { await navigator.clipboard.writeText(L.id); $('#lco').textContent = 'ID copiado'; } catch { getSelection().selectAllChildren($('#lid')); } };
    $('#lat').onclick = async () => { const e = await ativa($('#lli').value); if (e) G.querySelector('.err').textContent = e; else { G.hidden = true; app.toast('Licença ativada. ' + (lic.u ? 'Vale até ' + data(lic.u) + '.' : 'Vitalícia.')); } };
    store.ids().then(l => { if (l.length) { $('#lpj').hidden = false; $('#lpj').onclick = async () => { for (const id of l) { const j = await store.get(id); if (!j) continue; download(j.name + '.arqia', JSON.stringify(inteiro(j)), 'application/json'); await new Promise(r => setTimeout(r, 400)); } }; } }).catch(() => { });
  };
  const olha = () => { const n = Date.now(); if (n > (L.vis || 0)) { L.vis = n; grava(L); } if (!local && !vale() && G.hidden) tela(); };
  await link(); olha(); setInterval(olha, 6e5); addEventListener('hashchange', link); document.addEventListener('visibilitychange', () => { if (!document.hidden) olha(); });
}
