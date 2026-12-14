/* NEXUM - novidades do Painel do Dono (lista 2, 14/12) */
(function () {
  'use strict';
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  window.nxEscAdm = esc;
  // Plano anual com desconto no site de vendas: desligado até o dono escolher o desconto
  window.painelAnual = async function (el) {
    try {
      if (typeof A === 'undefined' || A.papel !== 'dono' || typeof FB === 'undefined' || !FB || !FB.db) return;
      const s = await FB.db.doc('plataforma/publico').get();
      const atual = String((s.exists && s.data().anualDesconto) || '').trim();
      const box = document.createElement('section'); box.className = 'panel'; box.id = 'anual-p';
      box.innerHTML = `<h2 style="margin:0 0 6px">Plano anual no site de vendas</h2>
<p class="hint" style="margin:0 0 8px">Com um desconto aqui, o site mostra o preço anual em cada plano e aplica o desconto quando o cliente escolhe 12 meses. Vazio ou zero deixa desligado. Antes de ligar, confira se a cobrança de 12 meses sai com o valor com desconto.</p>
<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><label class="hint" for="anual-v">Desconto do plano anual (%)</label>
<input class="inp" id="anual-v" type="number" min="0" max="50" step="1" value="${esc(atual)}" placeholder="desligado" style="width:120px">
<button class="btn sm" id="anual-ok">Salvar</button><span class="hint">${+atual > 0 ? 'Ligado: ' + esc(atual) + '% no plano anual' : 'Desligado'}</span></div>
<p id="anual-e" role="alert" style="color:#C62D46;margin:6px 0 0"></p>`;
      el.appendChild(box);
      box.querySelector('#anual-ok').onclick = async () => {
        const er = box.querySelector('#anual-e'); er.textContent = '';
        const raw = box.querySelector('#anual-v').value.trim();
        const v = raw === '' ? 0 : Math.round(+raw);
        if (!(v >= 0 && v <= 50)) { er.textContent = 'Use um desconto de 0 a 50%.'; return; }
        try {
          await FB.db.doc('plataforma/publico').set({ anualDesconto: v > 0 ? String(v) : '' }, { merge: true });
          if (typeof toast === 'function') toast(v > 0 ? `Plano anual ligado no site com ${v}% de desconto.` : 'Plano anual desligado no site.');
          box.remove(); window.painelAnual(el);
        } catch (e) { er.textContent = 'Não foi possível salvar: ' + (e.message || e.code); }
      };
    } catch (e) { console.warn('[NEXUM] plano anual', e); }
  };
})();
