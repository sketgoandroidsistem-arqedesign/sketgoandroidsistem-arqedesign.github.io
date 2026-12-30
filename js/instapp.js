// Botão Instalar: aparece só enquanto o Arq'IA está aberto no navegador. Depois de instalado, some.
import { ic } from './ic.js';
const nav = typeof matchMedia === 'function'; // fora do navegador (testes) não faz nada
export const noApp = () => nav && (['standalone', 'fullscreen', 'minimal-ui'].some(m => matchMedia(`(display-mode: ${m})`).matches) && !document.fullscreenElement || navigator.standalone === true);
const pode = () => !noApp() && (!!window.sgInst || /Android/i.test(navigator.userAgent) && !localStorage.sgInstalado);
if (noApp()) localStorage.sgInstalado = 1;
const html = () => window.sgOk ? `<b>Arq\'IA instalado</b><span>Feche esta aba do Chrome e abra pelo ícone do Arq\'IA na tela do aparelho.</span>` : `<span class="ii">${ic('importar')}</span><span><b>Instale o Arq\'IA neste aparelho</b><small>Abre em tela cheia, com ícone próprio, e funciona sem internet.</small></span><button class="btn pri">Instalar</button>`;
const manual = `<b>Falta um toque no Chrome</b><span>Toque nos três pontinhos do Chrome e depois em <b>Instalar app</b> ou <b>Adicionar à tela inicial</b>.</span>`;
export const arruma = () => document.querySelectorAll('.inst').forEach(e => {
  const v = window.sgOk || pode(); e.hidden = !v; if (!v) return; e.innerHTML = html(); const b = e.querySelector('button'); if (!b) return;
  b.onclick = async () => { const p = window.sgInst; if (!p) { e.innerHTML = manual; return; } b.disabled = true; b.textContent = 'Instalando'; try { await p.prompt(); const r = await p.userChoice; window.sgInst = null; if (r.outcome === 'accepted') { window.sgOk = 1; localStorage.sgInstalado = 1; } } catch { window.sgInst = null; } arruma(); };
});
if (nav) addEventListener('sginst', arruma);
if (nav) addEventListener('appinstalled', () => { window.sgOk = 1; window.sgInst = null; localStorage.sgInstalado = 1; arruma(); });
