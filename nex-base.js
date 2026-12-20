/* NEX: o que o app da equipe (nex.html + nex-app.js) e o NEX dono (nex-dono.html) usam em comum (20/12).
   Coleções no Firestore do NEXUM RH (nexum-30044):
     nexProdutos       produtos que a proprietária cadastra (cada lançamento validado soma na meta e no valor)
     nexLancamentos    lançamentos de cada pessoa (pendente > validado, recusado ou não validado no fechamento)
     nexFechamentos    meses fechados (o que ficou pendente vira "não validado" e é descontado)
     nexRostos         rosto de cada pessoa para o ponto do NEX (próprio do NEX, separado da biometria do Portal)
     nexPonto          batidas do ponto interno
     nexJustificativas justificativas de falta, atraso ou saída antes da hora
     nexRotinas / nexRotinaFeitos   rotinas da equipe e quem marcou como feita
     nexAvisos / nexCiencias        comunicados e lembretes, e quem tocou em Entendido
     nexCadastros      ficha do contratado (só a proprietária e a própria pessoa leem)
     nexConfig         configurações do NEX dono (só a proprietária)
     nexContratos      contrato de prestação de serviço (a pessoa lê e assina o dela)
   As metas por produto ficam em nexMetas (itens do tipo "produto"), junto das metas extras do Painel. */
(function () {
  'use strict';
  var SISTEMAS = {
    nexumrh: 'NEXUM RH', recrutamento: 'NEXUM Recrutamento e Seleção', datacon: 'DATACON', nexumcell: 'NexumCell',
    solution_rh: 'Solution do NEXUM RH', solution_datacon: 'Solution do DATACON', outro: 'Outro'
  };
  var TIPOS = {
    venda: 'Venda do produto', upgrade: 'Upgrade de plano', fidelidade: 'Plano Fidelidade',
    recrutamento: 'Venda do Recrutamento e Seleção', candidatos: 'Candidatos para as vagas',
    atendimento: 'Atendimento resolvido', outro: 'Outro'
  };
  // o que a proprietária confere antes de validar (cada produto escolhe os seus)
  var CHECKS = {
    contrato: 'O cliente assinou o contrato',
    pagamento: 'O cliente pagou',
    ativo: 'O plano ou o upgrade está ativo no sistema',
    candidaturas: 'As candidaturas chegaram na vaga',
    cliente: 'Confirmei com o cliente'
  };
  var CHECKS_PADRAO = {
    venda: ['contrato', 'pagamento', 'ativo'], upgrade: ['contrato', 'pagamento', 'ativo'], fidelidade: ['contrato', 'pagamento'],
    recrutamento: ['contrato', 'pagamento'], candidatos: ['candidaturas'], atendimento: ['cliente'], outro: ['cliente']
  };
  var SETORES = {
    solution_rh: 'Solution do NEXUM RH', solution_datacon: 'Solution do DATACON', comercial: 'Comercial',
    financeiro: 'Financeiro', tecnica: 'Técnica'
  };
  var STATUS = {
    pendente: ['Aguardando validação', 'wa'], validado: ['Validado', 'ok'], recusado: ['Recusado', 'bad'], nao_validado: ['Não validado no fechamento', 'bad']
  };
  var PONTO = { entrada: 'Entrada', intervalo: 'Saída para o intervalo', volta: 'Volta do intervalo', saida: 'Saída' };
  var JUST = { falta: 'Falta', atraso: 'Atraso na entrada', saida: 'Saída antes da hora' };
  // links que a proprietária pode liberar (o endereço ela confere e completa no NEX dono)
  var LINKS_PADRAO = [
    { id: 'crm_rh', nome: 'CRM do NEXUM RH', sistema: 'nexumrh', url: 'https://adm.nexumdp.com.br/crm.html' },
    { id: 'sol_rh', nome: 'Solution do NEXUM RH (Portal da Equipe)', sistema: 'solution_rh', url: 'https://adm.nexumdp.com.br/?equipe' },
    { id: 'crm_nc', nome: 'CRM da NexumCell', sistema: 'nexumcell', url: '' },
    { id: 'crm_dc', nome: 'CRM do DATACON', sistema: 'datacon', url: '' },
    { id: 'sol_dc', nome: 'Solution do DATACON', sistema: 'solution_datacon', url: '' },
    { id: 'rec', nome: 'NEXUM Recrutamento e Seleção', sistema: 'recrutamento', url: '' }
  ];
  // matrícula da equipe NEX: NEX + 7 números (todos, a proprietária também)
  var MAT = /^NEX\d{7}$/;
  function novaMat(usados) { var id; usados = usados || []; do { id = 'NEX' + (1000000 + crypto.getRandomValues(new Uint32Array(1))[0] % 9000000); } while (usados.indexOf(id) >= 0); return id; }
  var ch = function (e) { return String(e || '').toLowerCase().replace(/[^\w.-]/g, '_'); };
  // horário de Brasília (UTC-3, sem horário de verão)
  var agoraBR = function () { return new Date(Date.now() - 3 * 36e5); };
  var hojeBR = function () { return agoraBR().toISOString().slice(0, 10); };
  var mesBR = function () { return hojeBR().slice(0, 7); };
  var diaDe = function (d) { var t = d && d.toDate ? d.toDate() : new Date(d); return new Date(t.getTime() - 3 * 36e5).toISOString().slice(0, 10); };
  var horaDe = function (d) { var t = d && d.toDate ? d.toDate() : new Date(d); return new Date(t.getTime() - 3 * 36e5).toISOString().slice(11, 16); };
  var minutos = function (hhmm) { var p = String(hhmm || '').split(':'); return p.length === 2 ? (+p[0]) * 60 + (+p[1]) : null; };
  var linkOk = function (u) { return !u || /^https:\/\/[^\s"'<>]+$/i.test(String(u)); };
  // o lançamento conta na meta só quando validado; pendente de um mês já fechado (ou já passado) não conta e é descontado
  function situacao(l, fechado) { var s = l.status || 'pendente'; if (s === 'pendente' && (fechado || (l.mes && l.mes < mesBR()))) return 'nao_validado'; return s; }
  // soma o mês de uma pessoa: validados (contam e recebem), pendentes (previsão) e descontados
  function resumo(lancs, mes, fechado) {
    var o = { validados: 0, pendentes: 0, descontados: 0, recusados: 0, valorValidado: 0, valorPendente: 0, valorDescontado: 0, porProduto: {} };
    (lancs || []).forEach(function (l) {
      if (mes && l.mes !== mes) return; var s = situacao(l, fechado), v = +l.valor || 0, p = o.porProduto[l.produtoId] || (o.porProduto[l.produtoId] = { validados: 0, pendentes: 0, descontados: 0, recusados: 0 });
      if (s === 'validado') { o.validados++; o.valorValidado += v; p.validados++; }
      else if (s === 'pendente') { o.pendentes++; o.valorPendente += v; p.pendentes++; }
      else if (s === 'nao_validado') { o.descontados++; o.valorDescontado += v; p.descontados++; }
      else { o.recusados++; p.recusados++; }
    });
    return o;
  }
  // dias do período de teste trabalhados (dias com entrada no ponto a partir do início do teste)
  function diasTeste(batidas, inicio, dias) {
    var ds = {}; (batidas || []).forEach(function (b) { if (b.tipo === 'entrada' && b.dia >= (inicio || '')) ds[b.dia] = 1; });
    return Object.keys(ds).sort().slice(0, dias || 3);
  }
  window.NEXB = {
    SISTEMAS: SISTEMAS, TIPOS: TIPOS, CHECKS: CHECKS, CHECKS_PADRAO: CHECKS_PADRAO, SETORES: SETORES, STATUS: STATUS, PONTO: PONTO, JUST: JUST,
    LINKS_PADRAO: LINKS_PADRAO, MAT: MAT, novaMat: novaMat, ch: ch, agoraBR: agoraBR, hojeBR: hojeBR, mesBR: mesBR, diaDe: diaDe, horaDe: horaDe,
    minutos: minutos, linkOk: linkOk, situacao: situacao, resumo: resumo, diasTeste: diasTeste,
    DONO: ['wevellenerrera21@gmail.com']
  };
})();
