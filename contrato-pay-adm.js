/* Painel do Dono · ficha da empresa: botão "Contrato e cancelamento" (20/12/2026).
   Abre a ficha da empresa no Portal do Dono do NEXUM PAY, onde ficam Enviar contrato, Cancelar contrato (multa, boleto e termo),
   Reenviar quebra de contrato, Bloquear e desbloquear, Remover acessos e Excluir dados.
   Para tirar, apague a linha do script dele no index.html. */
(function () {
  'use strict';
  if (typeof detalhes !== 'function') return;
  const ICO = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/></svg>';
  const _det = detalhes;
  detalhes = function (t) {
    const r = _det.apply(this, arguments);
    setTimeout(() => {
      const s = document.getElementById('dt-s'); if (!s || document.getElementById('dt-ctpay')) return;
      const a = document.createElement('a'); a.id = 'dt-ctpay'; a.className = 'btn sec sm'; a.target = '_blank'; a.rel = 'noopener';
      a.href = 'https://pay.nexumdp.com.br/dono/#rh=' + encodeURIComponent(t.id);
      a.innerHTML = ICO + ' Contrato e cancelamento'; a.style.cssText = 'display:inline-flex;align-items:center;gap:6px';
      a.title = 'Enviar contrato, cancelar com multa e boleto, bloquear, remover acessos e excluir dados, no NEXUM PAY';
      s.insertAdjacentElement('afterend', a);
    }, 0);
    return r;
  };
})();
