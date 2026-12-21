/* =====================================================================
   Equipe da NEXUM (21/12): função Coordenador
   Quem é Coordenador vê todas as áreas das outras funções (Suporte, Seleção terceirizada, Comercial e
   Financeiro) no Portal da Equipe e no CRM, com as mensagens, links e guias de todas.
   No banco, as regras do Firestore precisam aceitar o papel 'coordenador' (pacote COLAR-TUDO-21-dez-v7).
   Para voltar como era: tirar a linha <script src="equipe-coord-21dez.js"> do index.html.
   ===================================================================== */
(function () {
  'use strict';
  if (typeof PAPEL_NX === 'undefined') return;
  const outras = () => Object.keys(PAPEL_NX).filter(k => k !== 'coordenador');
  function montar() {
    const todas = []; outras().forEach(k => (PAPEL_NX[k][1] || []).forEach(v => { if (!todas.includes(v)) todas.push(v); }));
    if (todas.includes('crmnx')) { todas.splice(todas.indexOf('crmnx'), 1); todas.unshift('crmnx'); }
    if (!PAPEL_NX.coordenador) PAPEL_NX.coordenador = ['Coordenador', todas];
    else { const l = PAPEL_NX.coordenador[1]; todas.forEach(v => { if (!l.includes(v)) l.push(v); }); }
    try { if (typeof EQ_LINKS !== 'undefined') { const u = []; outras().forEach(k => (EQ_LINKS[k] || []).forEach(i => { if (!u.includes(i)) u.push(i); })); EQ_LINKS.coordenador = u; } } catch (e) { }
  }
  montar();
  try {
    if (typeof EQ !== 'undefined' && !EQ.coordenador) {
      const de = k => EQ[k] || {}, ks = ['suporte', 'comercial', 'financeiro', 'selecao'];
      EQ.coordenador = {
        desc: 'Você coordena a equipe da NEXUM e vê todas as áreas: suporte, vendas, financeiro e seleção terceirizada. Acompanhe as filas, ajude quem está atendendo e resolva o que ficar parado.',
        kpis: () => ks.flatMap(k => { try { return (de(k).kpis ? de(k).kpis() : []).slice(0, 2); } catch (e) { return []; } }),
        msgs: () => ks.flatMap(k => { try { return de(k).msgs ? de(k).msgs() : []; } catch (e) { return []; } }),
        guias: () => ks.flatMap(k => { try { return de(k).guias ? de(k).guias() : []; } catch (e) { return []; } }),
        roteiro: ['Comece o dia pela fila: quem está esperando resposta há mais tempo.', 'Confira se cada conversa tem um responsável e se o prazo está dentro de 30 minutos.', 'Ajude quem travou: assuma a conversa ou transfira para a área certa.', 'Olhe os pedidos aguardando pagamento e os leads novos do site.', 'Feche o dia conferindo o que ficou aberto e combine os retornos.']
      };
    }
  } catch (e) { }
  // módulos carregados depois deste podem acrescentar telas às funções: junta de novo quando a página termina de abrir
  window.addEventListener('load', montar);
  setTimeout(montar, 2000);
})();
