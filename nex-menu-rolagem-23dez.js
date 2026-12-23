/* =====================================================================
   NEX e NEX dono (23/12/2026): o menu lateral guarda a rolagem ao trocar de tela.
   Antes, cada troca de tela redesenhava o menu inteiro e ele voltava para o topo, escondendo o item
   que a pessoa acabou de tocar. Agora a rolagem do menu é guardada antes de redesenhar e devolvida depois;
   se o item ativo ficar fora da vista, o menu rola só o necessário para mostrá-lo.
   Serve para o NEX dono (nex-dono.html) e para o app da equipe (nex.html). Nada para colar.
   Para voltar como era: tirar a linha <script src="nex-menu-rolagem-23dez.js"> do nex.html e do nex-dono.html.
   ===================================================================== */
(function () {
  'use strict';
  if (window.__nexMenuRol23 || typeof casca !== 'function') return; window.__nexMenuRol23 = true;
  var guardado = 0;
  var lado = function () { return document.querySelector('.app .side'); };
  // guarda a rolagem também enquanto a pessoa rola (o redesenho pode vir de outro lugar, como Atualizar)
  document.addEventListener('scroll', function (e) { var s = lado(); if (s && e.target === s) guardado = s.scrollTop; }, true);
  var _casca = casca;
  casca = function () {
    var s0 = lado(); if (s0) guardado = s0.scrollTop;
    var r = _casca.apply(this, arguments);
    try {
      var s = lado(); if (!s) return r;
      s.scrollTop = guardado;
      var on = s.querySelector('.on[data-v],.on[data-ab2],[aria-current="page"]');
      if (on) {
        var a = on.getBoundingClientRect(), b = s.getBoundingClientRect();
        if (a.top < b.top + 8) s.scrollTop -= (b.top + 8 - a.top);
        else if (a.bottom > b.bottom - 8) s.scrollTop += (a.bottom - b.bottom + 8);
      }
      guardado = s.scrollTop;
    } catch (e) { }
    return r;
  };
})();
