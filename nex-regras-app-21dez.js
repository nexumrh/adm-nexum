/* =====================================================================
   NEX app (21/12): prêmios do ranking e imagem nos comunicados
   - Como eu ganho: mostra os prêmios por faixa de pontos e por posição, e o dia do pagamento,
     que a proprietária define no NEX dono > Regras de pagamento (nexFechamentos/regrasPagamento).
   - Ranking: quanto falta para o próximo prêmio.
   - Comunicados e lembretes com imagem (nexCampanhaImagens/aviso_<id>).
   Para voltar como era: tirar a linha <script src="nex-regras-app-21dez.js"> do nex.html.
   ===================================================================== */
(function () {
  'use strict';
  if (typeof N === 'undefined' || !window.NEX_TABS) return;
  var PR = { cfg: null, em: 0 }, IMG = {};
  var imgOk = function (s) { return /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(String(s || '')); };
  async function premios() {
    if (PR.cfg && Date.now() - PR.em < 120000) return PR.cfg;
    try { var s = await FB.db.collection('nexFechamentos').doc('regrasPagamento').get(); var p = s.exists ? s.data() : {};
      PR.cfg = { faixas: (p.faixas || []).filter(function (f) { return +f.pts > 0 && +f.valor > 0; }).sort(function (a, b) { return a.pts - b.pts; }), pos: p.pos || {}, minPos: +p.minPos || 1, dia: +p.diaPagamento || 0 }; }
    catch (e) { PR.cfg = { faixas: [], pos: {}, minPos: 1, dia: 0 }; }
    PR.em = Date.now(); return PR.cfg;
  }
  var temPremio = function (c) { return c && (c.faixas.length || +c.pos[1] || +c.pos[2] || +c.pos[3]); };
  var linha = function (t, x) { return '<div class="regra"><b>' + t + '</b><span>' + x + '</span></div>'; };

  // Como eu ganho
  var _regras = window.NEX_TABS.regras || tRegras;
  window.NEX_TABS.regras = function (el) {
    _regras(el);
    premios().then(function (c) { if (N.tab !== 'regras') return; var s = el.querySelector('#s-regras'); if (!s) return;
      var h = s.querySelector('.regra:last-of-type');
      var add = '';
      if (c.faixas.length) add += linha('Prêmio por pontos', 'No fim do mês, quem chega a ' + c.faixas.map(function (f) { return f.pts.toLocaleString('pt-BR') + ' pontos ganha ' + brl(f.valor); }).join('; ') + '. Vale a maior faixa alcançada. Pago à parte.');
      if (+c.pos[1] || +c.pos[2] || +c.pos[3]) add += linha('Prêmio do ranking', 'Os três primeiros do mês ganham ' + [1, 2, 3].map(function (k) { return k + 'º ' + brl(+c.pos[k] || 0); }).join(', ') + (c.minPos > 1 ? ', com pelo menos ' + c.minPos.toLocaleString('pt-BR') + ' pontos' : '') + '. Empate divide a posição. Pago à parte.');
      if (c.dia) add += linha('Dia do pagamento', 'Até o dia ' + c.dia + ' do mês seguinte, por PIX, só o que foi validado.');
      if (add && !s.querySelector('[data-rgp]')) { var w = document.createElement('div'); w.setAttribute('data-rgp', '1'); w.innerHTML = add; if (h) h.parentNode.insertBefore(w, h); else s.appendChild(w); }
    });
  };

  // Ranking: próximo prêmio
  var _rank = window.NEX_TABS.rank || tRank;
  window.NEX_TABS.rank = function (el) {
    _rank(el);
    var d = N.d, rk = (d && d.ranking) || [], i = rk.findIndex(function (x) { return x.eu; }); if (i < 0 || (d.todos && !N.quem)) return;
    premios().then(function (c) { if (N.tab !== 'rank' || !temPremio(c) || el.querySelector('[data-rgp]')) return;
      var pts = +rk[i].pts || 0, prox = c.faixas.find(function (f) { return f.pts > pts; }), atual = c.faixas.filter(function (f) { return pts >= f.pts; }).pop();
      var t = (atual ? 'Você já garantiu <b>' + brl(atual.valor) + '</b> no prêmio por pontos. ' : '') + (prox ? 'Faltam <b>' + (prox.pts - pts).toLocaleString('pt-BR') + ' pontos</b> para o prêmio de ' + brl(prox.valor) + '.' : atual ? 'Você está na maior faixa de prêmio.' : '');
      if (+c.pos[1]) t += ' O 1º lugar do mês ganha ' + brl(c.pos[1]) + '.';
      if (!t.trim()) return;
      var card = el.querySelector('.card'); var dv = document.createElement('div'); dv.className = 'pr'; dv.setAttribute('data-rgp', '1'); dv.style.marginTop = '12px'; dv.innerHTML = svgI('trofeu', 'var(--azul)') + '<span>' + t.trim() + '</span>';
      if (card) card.appendChild(dv); else el.appendChild(dv);
    });
  };

  // imagem nos comunicados e lembretes (lista e janela ao entrar)
  async function imagem(id) { if (id in IMG) return IMG[id]; try { var s = await FB.db.collection('nexCampanhaImagens').doc(id).get(); IMG[id] = s.exists && imgOk(s.data().imagem) ? s.data().imagem : null; } catch (e) { IMG[id] = null; } return IMG[id]; }
  function pintarImagens(raiz) {
    $$('[data-avimg]', raiz).forEach(async function (b) { var s = await imagem('aviso_' + b.dataset.avimg); if (!s) { b.remove(); return; } b.innerHTML = '<img alt="Imagem do comunicado" src="' + s + '">'; b.onclick = function () { if (typeof verImagem === 'function') verImagem(s); }; });
  }
  window.NEXA_AVISO_IMG = { imagem: imagem, pintar: pintarImagens };
})();
