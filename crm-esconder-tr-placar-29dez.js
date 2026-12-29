/* =====================================================================
   CRM: esconder Tempo de resposta e Placar de vendas (29/12/2026, pedido da Wevellen)
   Tira do menu, da janela Hoje, de Todas as funções e de Vendas o
   "Tempo de resposta" e o "Placar do mês". Nada é apagado: o código e os
   dados continuam, só os botões somem.
   A comemoração quando alguém fecha uma venda (som, confete e aviso)
   continua igual; só o botão "Ver o placar" do aviso some.
   Voltar: tirar a linha <script> deste arquivo do crm.html.
   ===================================================================== */
(function () {
  'use strict';
  if (window.__crmEsconderTrPlc29) return; window.__crmEsconderTrPlc29 = true;
  const ROTAS = ['a:hoje-tr', 'a:vd-plc'];
  const sel = ['#nv-tr', '#nv-plc', '.vd62 [data-p]'];
  ROTAS.forEach(r => ['data-arv', 'data-clf', 'data-kpi', 'data-vw', 'data-k', 'data-ir'].forEach(a => sel.push(`[${a}="${r}"]`)));
  const st = document.createElement('style'); st.id = 'crm-esconder-tr-plc-29';
  /* o :has fica numa regra separada: navegador antigo que não conhece :has ignora só essa */
  st.textContent = sel.join(',') + '{display:none!important}' + ROTAS.map(r => `.ap-fw:has(> [data-clf="${r}"]){display:none!important}`).join('');
  document.head.appendChild(st);
  window.crmEscondidos29 = ROTAS.slice();
})();
