/* =====================================================================
   Asaas · cobranças (23/12/2026): aviso quando os valores que o conector
   do Asaas usa estão diferentes dos preços dos planos.
   O conector calcula a cobrança (pedido do site, renovação do RH) a partir
   de plataforma/asaas.precos. Se lá ficou um preço antigo (ou nada salvo),
   a cobrança sai com um valor diferente do contrato. O aviso mostra a
   diferença e o botão grava os preços dos planos com um toque da dona.
   Voltar: tirar a linha <script src="asaas-precos-23dez.js"> do index.html.
   ===================================================================== */
(function () {
  if (window.__asp23) return; window.__asp23 = 1;
  function nome(k) { return k === 'recrutamento' ? 'Recrutamento e Seleção' : (typeof PLANOS !== 'undefined' && PLANOS[k] ? PLANOS[k].nome : k); }
  function diferentes() {
    if (typeof A === 'undefined' || typeof ASAAS_PRECO === 'undefined' || !A.asaasCfg) return null;
    var sal = A.asaasCfg.precos || {};
    return Object.keys(ASAAS_PRECO).filter(function (k) { return Math.abs((+sal[k] || 0) - ASAAS_PRECO[k]) > 0.009; })
      .map(function (k) { return { k: k, salvo: +sal[k] || 0, plano: ASAAS_PRECO[k] }; });
  }
  function marcar() {
    var bt = document.getElementById('as-ps'); if (!bt) return;
    var sec = bt.closest('section'); if (!sec) return;
    var box = sec.querySelector('.asp23-av'), dif = diferentes();
    if (!dif || !dif.length) { if (box) box.remove(); return; }
    var chave = JSON.stringify(dif); if (box && box.getAttribute('data-k') === chave) return;
    var html = '<b style="display:block;margin-bottom:4px">O Asaas está cobrando valores diferentes dos preços dos planos</b>'
      + '<span>Por isso o pedido do site e a renovação podem sair com outro valor que o do contrato. Valores que o conector usa hoje:</span>'
      + '<ul style="margin:6px 0 8px 18px;padding:0">' + dif.map(function (d) { return '<li>' + esc(nome(d.k)) + ': ' + (d.salvo ? '<b>' + brl(d.salvo) + '</b>' : '<b>nada salvo</b> (o conector usa o valor próprio dele)') + ', e o plano é ' + brl(d.plano) + '</li>'; }).join('') + '</ul>'
      + '<button class="btn sm" type="button" data-asp23="usar">Cobrar os preços dos planos</button>';
    if (!box) { box = document.createElement('div'); box.className = 'asp23-av'; box.setAttribute('role', 'alert'); box.style.cssText = 'border:1px solid #F2C46D;background:#FFF7E6;color:#5A3A00;border-radius:12px;padding:12px 14px;margin:8px 0 12px;font-size:14px;line-height:1.5'; var g = sec.querySelector('.grid'); if (g) sec.insertBefore(box, g); else sec.appendChild(box); }
    box.setAttribute('data-k', chave); box.innerHTML = html;
    box.querySelector('[data-asp23]').onclick = async function () {
      var b = this; b.disabled = true; var p = {}; Object.keys(ASAAS_PRECO).forEach(function (k) { p[k] = ASAAS_PRECO[k]; });
      try {
        await FB.db.doc('plataforma/asaas').set({ precos: p }, { merge: true });
        A.asaasCfg = Object.assign({}, A.asaasCfg || {}, { precos: p });
        toast('Valores salvos. As próximas cobranças saem com os preços dos planos.');
        if (A.view === 'asaas' && typeof go === 'function') go('asaas', true);
      } catch (e) { b.disabled = false; toast('Não foi possível salvar: ' + (e.code || e.message), true); }
    };
  }
  new MutationObserver(function () { try { marcar(); } catch (e) { } }).observe(document.documentElement, { childList: true, subtree: true });
  setInterval(function () { try { marcar(); } catch (e) { } }, 2000);
})();
