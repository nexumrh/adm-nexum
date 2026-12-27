/* =====================================================================
   NEX (27/12): o que o app da equipe e o NEX dono usam em comum para
   1. Avisar ausência: a pessoa avisa pelo app que vai faltar (ou que está doente), com o motivo e os dias.
      Coleção nexAusencias. Só a pessoa e a proprietária leem. Motivo de saúde aparece só como "Saúde":
      o app não pede diagnóstico nem atestado.
      Quando a proprietária marca "Não conta como falta", o dia sai da conta das faltas no bônus (se a regra estiver ligada).
   2. Indicar cliente: a pessoa indica uma empresa interessada no NEXUM RH, NexumCell ou DATACON.
      A indicação vira um lead no CRM (coleção leads, origem 'equipe-nex', mesmo código) e fica em nexIndicacoes,
      onde a pessoa acompanha a situação. O bônus por indicação que fechou fica em nexFechamentos/regrasIndicacao
      (a proprietária define no NEX dono). É só cálculo: o pagamento é feito à parte.
      Não se mistura com as indicações dos clientes do NEXUM RH (coleção indicacoes, prêmio em plataforma/publico).
   Para voltar como era: tirar as linhas <script src="nex-aus-ind-base-27dez.js">, "nex-app-aus-ind-27dez.js"
   (nex.html) e "nex-dono-aus-ind-27dez.js" (nex-dono.html).
   ===================================================================== */
(function () {
  'use strict';
  if (window.NEXAI) return;
  var MOTIVOS = { saude: 'Saúde', pessoal: 'Assunto pessoal', familia: 'Família', transporte: 'Transporte', outro: 'Outro motivo' };
  var AUS_ST = { avisada: ['Avisada', 'wa'], ciente: ['Vista pela proprietária', 'ok'], abonada: ['Não conta como falta', 'ok'], cancelada: ['Cancelada', 'mu'] };
  var SISTEMAS = { rh: 'NEXUM RH', cell: 'NexumCell', datacon: 'DATACON' };
  var IND_ST = { nova: ['Nova', 'wa'], contato: ['Em contato', ''], fechou: ['Fechou', 'ok'], perdida: ['Não fechou', 'mu'] };
  var REGRA_IND = { ligado: false, rh: 0, cell: 0, datacon: 0, texto: '' };
  var dBR = function (d) { return d ? String(d).slice(8, 10) + '/' + String(d).slice(5, 7) + '/' + String(d).slice(0, 4) : ''; };
  var ddmm = function (d) { return d ? String(d).slice(8, 10) + '/' + String(d).slice(5, 7) : ''; };
  var DIA = /^\d{4}-\d{2}-\d{2}$/;
  function somaDia(dia, n) { var t = new Date(dia + 'T12:00:00Z'); t.setUTCDate(t.getUTCDate() + n); return t.toISOString().slice(0, 10); }
  function diasEntre(a, b) { var l = [], d = a, i = 0; while (d <= b && i < 400) { l.push(d); d = somaDia(d, 1); i++; } return l; }
  var ativa = function (a) { return a && a.status !== 'cancelada' && DIA.test(a.dia || ''); };
  var cobre = function (a, dia) { return ativa(a) && a.dia <= dia && (a.ate || a.dia) >= dia; };
  function ausTxt(a) { return a.ate && a.ate !== a.dia ? 'De ' + dBR(a.dia) + ' a ' + dBR(a.ate) : 'Dia ' + dBR(a.dia); }
  function nDias(a) { return diasEntre(a.dia, a.ate || a.dia).length; }
  function regraInd(o) { var r = {}, k; o = o || {}; for (k in REGRA_IND) r[k] = o[k] != null ? o[k] : REGRA_IND[k]; r.ligado = r.ligado === true; ['rh', 'cell', 'datacon'].forEach(function (s) { r[s] = Math.max(0, Math.round((+r[s] || 0) * 100) / 100); }); r.texto = String(r.texto || '').slice(0, 300); return r; }
  // bônus de uma indicação: o valor gravado na indicação (quando a proprietária aprovou) vale mais que a regra de hoje
  function bonusDe(ind, r) { if (ind && ind.bonus != null && ind.bonusSt) return +ind.bonus || 0; r = regraInd(r); return r.ligado ? (+r[ind && ind.sistema] || 0) : 0; }
  var soD = function (v) { return String(v || '').replace(/\D/g, ''); };

  /* ausências que a proprietária marcou como "não conta como falta" viram dias de folga na conta das faltas do bônus.
     Os módulos põem aqui as ausências que conhecem (a pessoa: as dela; a proprietária: todas). */
  var CACHE = { porEmail: {} };
  function guardar(lista) { CACHE.porEmail = {}; (lista || []).forEach(function (a) { if (!a || !a.email) return; (CACHE.porEmail[a.email] = CACHE.porEmail[a.email] || []).push(a); }); }
  function emailDoOp(op) {
    if (op.email) return op.email; if (op.cad && op.cad.email) return String(op.cad.email).toLowerCase();
    var l = [].concat(op.batidas || [], op.justs || [], op.pedidos || []); for (var i = 0; i < l.length; i++) if (l[i] && l[i].email) return l[i].email;
    return CACHE.eu || '';
  }
  function ligarPonto() {
    var Q = window.NEXEQ; if (!Q || Q.__ausLigado || typeof Q.pontoMes !== 'function') return; Q.__ausLigado = true;
    var orig = Q.pontoMes;
    Q.pontoMes = function (op) {
      try {
        var em = emailDoOp(op || {}), aus = (CACHE.porEmail[em] || []).filter(function (a) { return a.status === 'abonada'; });
        if (aus.length) op = Object.assign({}, op, { pedidos: (op.pedidos || []).concat(aus.map(function (a) { return { tipo: 'folga', status: 'aprovado', dia: a.dia, ate: a.ate || a.dia, email: a.email, deAusencia: true }; })) });
      } catch (e) { }
      return orig.call(this, op);
    };
  }
  ligarPonto(); setTimeout(ligarPonto, 0);

  window.NEXAI = { MOTIVOS: MOTIVOS, AUS_ST: AUS_ST, SISTEMAS: SISTEMAS, IND_ST: IND_ST, REGRA_IND: REGRA_IND, regraInd: regraInd, bonusDe: bonusDe,
    dBR: dBR, ddmm: ddmm, somaDia: somaDia, diasEntre: diasEntre, ativa: ativa, cobre: cobre, ausTxt: ausTxt, nDias: nDias, soD: soD,
    guardar: guardar, cache: CACHE, ligarPonto: ligarPonto };
})();
