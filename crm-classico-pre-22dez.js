/* =====================================================================
   CRM com o visual de antes (22/12/2026), parte 1 de 2.
   Guarda a casca antiga do CRM (menu comprido, lista e telas em janela)
   antes do redesenho em 5 áreas (crm-areas.js) carregar. Quem usa é o
   crm-classico-22dez.js, carregado no fim. Sozinho, este arquivo não muda nada.
   Para voltar ao visual de 5 áreas: tirar as duas linhas <script> dos
   arquivos crm-classico-* do crm.html (ou abrir crm.html?visual=novo).
   ===================================================================== */
(function () {
  'use strict';
  if (typeof C === 'undefined' || typeof desenhar !== 'function' || window.__crmCl) return;
  const W = window, leg = {};
  ['abrirRetornos', 'abrirFunil', 'abrirPrevisao65', 'abrirComissoes', 'abrirPlacar62', 'abrirEsfriando', 'abrirVencidas', 'configuracoes', 'abrirBase', 'abrirEquipe', 'abrirRq65', 'conectarWhats']
    .forEach(n => { if (typeof W[n] === 'function') leg[n] = W[n]; });
  W.__crmCl = { orig: { desenhar, desenharNav, desenharLista }, leg };
})();
