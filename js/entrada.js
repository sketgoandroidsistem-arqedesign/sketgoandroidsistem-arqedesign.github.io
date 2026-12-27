// Entrada do app: abertura completa na primeira vez do dia e uma das três curtas nas outras, enquanto o projeto carrega por baixo.
import * as T from '../v/three.js'; import { Abertura } from './abertura.js';
export function entrada(a, pula) {
  const cobre = document.getElementById('abre0'), B = document.body.classList; if (!pula && document.hidden) { document.addEventListener('visibilitychange', () => entrada(a, !cobre?.isConnected), { once: true }); return; } // abriu em segundo plano: espera aparecer
  if (pula || matchMedia('(prefers-reduced-motion: reduce)').matches || new URLSearchParams(location.search).has('sem')) { cobre?.remove(); return; }
  let ab; const fim = () => { B.add('fim'); a.view.pausa = false; a.view.need(); setTimeout(() => { B.remove('abrindo', 'vem', 'fim'); try { ab?.fecha(); } catch { } a.entrou = ab = null; }, 420); };
  try {
    const hoje = new Date().toLocaleDateString('sv'), nova = localStorage.sgAbre !== hoje; let modo = null; if (!nova) { const n = (+localStorage.sgAbreN || 0) % 3; modo = 'ABC'[n]; localStorage.sgAbreN = n + 1; } B.add('abrindo'); a.view.pausa = true;
    ab = new Abertura(T, { get alvo() { const g = document.getElementById('lic'); return g && !g.hidden ? null : document.querySelector('#ini:not([hidden]) header img'); }, aoRevelar: () => B.add('vem'), aoFim: () => { if (nova) localStorage.sgAbre = hoje; fim(); }, aoErro: e => a.anota('abertura', e) });
    ab.el.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); ab?.pular?.(); }); addEventListener('keydown', function k(e) { if (!B.contains('abrindo')) return removeEventListener('keydown', k, true); e.stopImmediatePropagation(); if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') ab?.pular?.(); }, true);
    if (nova) { const d = document.createElement('div'); d.className = 'pula'; d.textContent = 'Toque para pular'; ab.el.insertBefore(d, ab.el.firstChild.nextSibling); } ab.toca(1, modo); cobre?.remove(); a.entrou = ab;
  } catch (e) { a.anota('abertura', e); cobre?.remove(); try { ab?.el.remove(); } catch { } a.view.pausa = false; B.remove('abrindo', 'vem'); }
}
