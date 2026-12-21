/* Painel do Dono · Régua de cobrança: "Dias para bloquear" (21/12/2026)
   Pedido dela: com 7 dias de atraso o NEXUM RH do cliente fica bloqueado; só o suporte, o pagamento e o registro de ponto continuam.
   - Os dois campos antigos ("Dias do bloqueio suave" e "Bloqueio total") viram um só: "Dias para bloquear" (padrão 7, de 1 a 29).
   - Grava em plataforma/regua.bloqueio, junto com os lembretes. O NEXUM RH e o Portal leem esse número (modulos/rh-bloqueio-7dias-21dez.js).
   - Depois de 30 dias de licença vencida, o bloqueio total (inclusive o ponto) continua como antes: é a regra do banco de dados.
   Para voltar: tirar a linha <script src="regua-bloqueio-adm-21dez.js"> do index.html. */
(function () {
  'use strict';
  if (typeof extras58 !== 'function') return;
  const PADRAO = 7;
  const cad = '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="vertical-align:-3px"><rect x="4.5" y="10.5" width="15" height="10" rx="2"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/></svg>';
  const quando = (d) => (d < 0 ? `${-d} dia${d === -1 ? '' : 's'} antes` : d === 0 ? 'No dia' : `${d} dia${d === 1 ? '' : 's'} depois`);

  const orig = extras58;
  extras58 = async function (el) {
    const r = await orig.apply(this, arguments);
    try { await ajustar(el); } catch (e) { console.warn('[NEXUM régua 7 dias]', e); }
    return r;
  };

  async function ajustar(el) {
    const sec = el.querySelector('#rg58'); if (!sec || sec.dataset.bq7) return;
    sec.dataset.bq7 = '1';
    let n = PADRAO;
    try { const x = await FB.db.doc('plataforma/regua').get(); const v = x.exists ? parseInt(x.data().bloqueio, 10) : NaN; if (Number.isFinite(v)) n = Math.max(1, Math.min(29, v)); } catch (e) { /* padrão */ }
    const s = sec.querySelector('#rg-s'), t = sec.querySelector('#rg-t');
    if (!s || !t) return;
    // troca os dois campos por um
    const ls = sec.querySelector('label[for="rg-s"]'), lt = sec.querySelector('label[for="rg-t"]');
    if (lt) lt.remove(); t.remove();
    if (ls) { ls.setAttribute('for', 'rg-b'); ls.textContent = 'Dias para bloquear'; }
    s.id = 'rg-b'; s.min = '1'; s.max = '29'; s.value = String(n); s.title = 'Dias de atraso que bloqueiam o NEXUM RH do cliente';
    const hint = s.closest('.row') && s.closest('.row').nextElementSibling;
    if (hint && hint.classList.contains('hint')) hint.innerHTML = 'Número negativo é antes do vencimento (−3 = 3 dias antes). Com os dias de atraso escolhidos em <b>Dias para bloquear</b>, o NEXUM RH do cliente fica bloqueado: só o registro de ponto dos funcionários continua, e o administrador vê a tela de pagamento e o suporte. Ao pagar, o acesso volta sozinho. Com 30 dias de licença vencida, o ponto também para.';
    // a coluna "No NEXUM RH" e o rótulo de cada lembrete passam a mostrar o bloqueio
    const tb = sec.querySelector('tbody');
    const marcar = () => {
      const b = Math.max(1, Math.min(29, parseInt(s.value, 10) || PADRAO));
      tb.querySelectorAll('tr[data-rgl]').forEach((tr) => {
        const i = tr.querySelector('[data-rgd]'), d = parseInt(i && i.value, 10); if (!Number.isFinite(d)) return;
        const lab = i.nextElementSibling; if (lab && lab.classList.contains('hint')) lab.innerHTML = quando(d) + (d >= b ? ' <span class="pill bad">bloqueio</span>' : '');
        const c = tr.children[4]; if (c) c.innerHTML = d >= b ? cad + ' bloqueio' : d >= -3 ? 'aviso' : '—';
      });
    };
    marcar();
    s.addEventListener('input', marcar);
    tb.addEventListener('input', (e) => { if (e.target.matches('[data-rgd]')) marcar(); });
    // salvar: mesmos lembretes de antes e o número novo
    const bt = sec.querySelector('#rg-salvar');
    if (bt) bt.onclick = async () => {
      const b = Math.max(1, Math.min(29, parseInt(s.value, 10) || PADRAO)), vistos = {};
      const passos = [...tb.querySelectorAll('[data-rgl]')].map((tr) => ({ d: parseInt(tr.querySelector('[data-rgd]').value, 10), email: tr.querySelector('[data-rgk="email"]').checked, whats: tr.querySelector('[data-rgk="whats"]').checked, push: tr.querySelector('[data-rgk="push"]').checked }))
        .filter((p) => Number.isFinite(p.d) && p.d >= -15 && p.d <= 60 && !vistos[p.d] && (vistos[p.d] = 1)).sort((a, z) => a.d - z.d).slice(0, 12);
      if (!passos.length) return toast('Deixe pelo menos um lembrete.', true);
      try {
        await FB.db.doc('plataforma/regua').set({ bloqueio: b, passos, atualizadoEm: new Date().toISOString(), por: (typeof A !== 'undefined' && A.user && A.user.email) || '' });
        toast(`Régua salva. O NEXUM RH bloqueia com ${b} dia${b === 1 ? '' : 's'} de atraso.`); go('npay', true);
      } catch (e) { toast('Não foi possível salvar: ' + (e.code || e.message), true); }
    };
  }
})();
