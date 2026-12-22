/* =====================================================================
   NEX (22/12): o que o app da equipe e o NEX dono usam em comum para
   1. Faltas e atrasos no bônus: a regra fica em nexFechamentos/regrasPonto (a proprietária muda no
      NEX dono > Regras de pagamento; a equipe lê). Vem DESLIGADA. A conta é feita na tela, com o ponto do NEX,
      as justificativas aceitas e as folgas e trocas de horário aprovadas.
   2. Treinamento: o conteúdo e as perguntas ficam em nexTrilha/atual (sem as respostas certas);
      as respostas certas ficam em nexConfig/trilha (só a proprietária) e as regras do Firestore conferem a nota.
      O resultado de cada pessoa fica em nexTreino/<chave do e-mail>.
   3. Pedidos da equipe (adiantamento, folga e troca de horário): nexPedidos.
   Para voltar como era: tirar as linhas <script src="nex-equipe-base-22dez.js">, "nex-app-equipe-22dez.js"
   (nex.html) e "nex-dono-equipe-22dez.js" (nex-dono.html).
   ===================================================================== */
(function () {
  'use strict';
  var B = window.NEXB; if (!B) return;
  var MAXP = 15; // perguntas da prova (as regras do Firestore conferem até 15)
  var REGRA_PADRAO = { ligado: false, desde: '', pctFalta: 10, pctAtraso: 2, maxFaltas: 3, maxAtrasos: 0, tolerancia: 10, metas: true, ranking: true, campanhas: true, feriados: [] };
  function regraDe(o) {
    var r = {}, k; o = o || {};
    for (k in REGRA_PADRAO) r[k] = o[k] != null ? o[k] : REGRA_PADRAO[k];
    r.ligado = r.ligado === true; r.pctFalta = Math.max(0, Math.min(100, +r.pctFalta || 0)); r.pctAtraso = Math.max(0, Math.min(100, +r.pctAtraso || 0));
    r.maxFaltas = Math.max(0, Math.round(+r.maxFaltas || 0)); r.maxAtrasos = Math.max(0, Math.round(+r.maxAtrasos || 0)); r.tolerancia = Math.max(0, Math.round(+r.tolerancia || 0));
    r.metas = r.metas !== false; r.ranking = r.ranking !== false; r.campanhas = r.campanhas !== false;
    r.feriados = (Array.isArray(r.feriados) ? r.feriados : []).filter(function (d) { return /^\d{4}-\d{2}-\d{2}$/.test(d); });
    r.desde = /^\d{4}-\d{2}-\d{2}$/.test(r.desde || '') ? r.desde : '';
    return r;
  }
  function diasDoMes(mes) { var a = +mes.slice(0, 4), m = +mes.slice(5, 7), n = new Date(Date.UTC(a, m, 0)).getUTCDate(), l = []; for (var i = 1; i <= n; i++) l.push(mes + '-' + (i < 10 ? '0' : '') + i); return l; }
  var wdDe = function (dia) { return new Date(dia + 'T12:00:00Z').getUTCDay(); };
  var emSeg = function (b) { return (b.em && (b.em.seconds || (b.em.toDate && b.em.toDate().getTime() / 1000))) || 0; };
  // folga aprovada cobre o dia? (de "dia" até "ate")
  function folgaEm(peds, dia) { return (peds || []).some(function (p) { return p.tipo === 'folga' && p.status === 'aprovado' && p.dia <= dia && (p.ate || p.dia) >= dia; }); }
  function trocaEm(peds, dia) { return (peds || []).filter(function (p) { return p.tipo === 'horario' && p.status === 'aprovado' && p.dia === dia; }).pop() || null; }
  /* faltas e atrasos de uma pessoa no mês, e quanto isso tira do bônus
     op: { mes, batidas, justs, cad, regra, pedidos, hoje } (só as coisas dessa pessoa) */
  function pontoMes(op) {
    var r = regraDe(op.regra), cad = op.cad || {}, hoje = op.hoje || B.hojeBR(), mes = op.mes, dias = Array.isArray(cad.dias) && cad.dias.length ? cad.dias : [1, 2, 3, 4, 5];
    var ini = [mes + '-01', r.desde || '', cad.inicio || cad.inicioTeste || ''].sort().pop();
    var o = { faltas: [], atrasos: [], abonados: [], aguardando: [], pct: 0, perde: false, ligado: r.ligado, regra: r, desde: ini };
    if (!r.ligado || cad.situacao === 'encerrado') return o;
    var bat = {}; (op.batidas || []).forEach(function (b) { if (b && b.dia && b.dia.slice(0, 7) === mes && b.tipo === 'entrada' && emSeg(b)) { if (!bat[b.dia] || emSeg(b) < emSeg(bat[b.dia])) bat[b.dia] = b; } });
    var just = {}; (op.justs || []).forEach(function (j) { if (j.status !== 'recusada') (just[j.dia] = just[j.dia] || []).push(j); });
    diasDoMes(mes).forEach(function (dia) {
      if (dia < ini || dia > hoje) return;
      if (dias.indexOf(wdDe(dia)) < 0 || r.feriados.indexOf(dia) >= 0 || folgaEm(op.pedidos, dia)) return;
      var js = just[dia] || [], aceita = js.some(function (j) { return j.status === 'aceita'; }), pend = js.some(function (j) { return j.status === 'pendente'; });
      var ent = bat[dia], tr = trocaEm(op.pedidos, dia), he = (tr && tr.entrada) || cad.horaEntrada || '';
      var ev = null;
      if (!ent) { if (dia < hoje) ev = { dia: dia, tipo: 'falta' }; }
      else if (he) { var at = B.minutos(B.horaDe(ent.em)) - B.minutos(he); if (at > r.tolerancia) ev = { dia: dia, tipo: 'atraso', min: at }; }
      if (!ev) return;
      if (aceita) { o.abonados.push(ev); return; }
      if (pend) ev.aguardando = true;
      (ev.tipo === 'falta' ? o.faltas : o.atrasos).push(ev);
    });
    var nf = o.faltas.length, na = o.atrasos.length;
    o.perde = (r.maxFaltas > 0 && nf >= r.maxFaltas) || (r.maxAtrasos > 0 && na >= r.maxAtrasos);
    o.pct = o.perde ? 100 : Math.min(100, Math.round((nf * r.pctFalta + na * r.pctAtraso) * 10) / 10);
    o.aguardando = o.faltas.concat(o.atrasos).filter(function (e) { return e.aguardando; });
    return o;
  }
  // o que a regra alcança, em palavras
  function alcanceTxt(r) { var l = []; if (r.metas) l.push('o bônus das metas'); if (r.ranking) l.push('os prêmios do ranking'); if (r.campanhas) l.push('os prêmios de campanha'); return l.length ? l.join(', ').replace(/, ([^,]*)$/, ' e $1') : 'nada'; }
  function alcanceDe(r) { var l = []; if (r.metas) l.push('do bônus das metas'); if (r.ranking) l.push('dos prêmios do ranking'); if (r.campanhas) l.push('dos prêmios de campanha'); return l.length ? l.join(', ').replace(/, ([^,]*)$/, ' e $1') : 'de nada'; }
  function regraTxt(r) {
    r = regraDe(r); if (!r.ligado) return '';
    var t = 'Cada falta sem justificativa aceita tira ' + String(r.pctFalta).replace('.', ',') + '%' + (r.pctAtraso ? ' e cada atraso de mais de ' + r.tolerancia + ' minutos tira ' + String(r.pctAtraso).replace('.', ',') + '%' : '') + ' ' + alcanceDe(r) + '.';
    if (r.maxFaltas) t += ' Com ' + r.maxFaltas + ' falta(s) no mês, perde tudo isso.';
    if (r.maxAtrasos) t += ' Com ' + r.maxAtrasos + ' atraso(s) no mês, perde tudo isso.';
    return t + ' Folga aprovada, feriado e justificativa aceita não contam.';
  }
  // valor depois do desconto do ponto
  var aplicar = function (valor, p) { return p && p.ligado ? Math.round((+valor || 0) * (100 - p.pct)) / 100 : +valor || 0; };

  /* ---------- pedidos ---------- */
  var PEDIDOS = { adiantamento: 'Adiantamento', folga: 'Folga', horario: 'Troca de horário' };
  var PED_ST = { pendente: ['Aguardando', 'wa'], aprovado: ['Aprovado', 'ok'], recusado: ['Recusado', 'bad'], cancelado: ['Cancelado', 'mu'] };
  var dBR = function (d) { return d ? String(d).slice(8, 10) + '/' + String(d).slice(5, 7) + '/' + String(d).slice(0, 4) : ''; };
  var brl = function (v) { return (+v || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }); };
  function pedidoTxt(p) {
    if (p.tipo === 'adiantamento') return brl(p.valor) + (p.dia ? ' para ' + dBR(p.dia) : '');
    if (p.tipo === 'folga') return p.ate && p.ate !== p.dia ? 'De ' + dBR(p.dia) + ' a ' + dBR(p.ate) : 'Dia ' + dBR(p.dia);
    if (p.tipo === 'horario') return 'Dia ' + dBR(p.dia) + ': das ' + (p.entrada || '') + ' às ' + (p.saida || '');
    return '';
  }

  /* ---------- treinamento ---------- */
  // quem precisa fazer: "novos" (início na ficha a partir da data da trilha) ou "todos"; a proprietária também exige ou dispensa uma pessoa
  function precisaTreino(t, chave, cad) {
    if (!t || t.ativa === false || !(t.perguntas || []).length) return false;
    if ((t.dispensados || []).indexOf(chave) >= 0) return false;
    if ((t.exigidos || []).indexOf(chave) >= 0 || t.exigir === 'todos') return true;
    var ini = (cad && (cad.inicio || cad.inicioTeste)) || '';
    return !!(ini && t.desde && ini >= t.desde);
  }
  var aprovadoEm = function (tr) { return !!(tr && tr.status === 'aprovado'); };
  // respostas sempre com 15 posições (as regras conferem posição por posição); -1 = sem pergunta
  function preencher(l) { var r = []; for (var i = 0; i < MAXP; i++) r.push(l && l[i] != null && l[i] !== '' ? +l[i] : -1); return r; }
  function codigoCert(tr) { var s = String((tr && (tr.email + '|' + ((tr.em && tr.em.seconds) || '') + '|' + tr.versao)) || ''), h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return 'NEX-' + h.toString(36).toUpperCase().padStart(7, '0'); }
  var escH = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  function certificadoHTML(tr, trilha) {
    var em = tr.em && tr.em.toDate ? tr.em.toDate() : new Date((tr.em && tr.em.seconds ? tr.em.seconds * 1000 : Date.now()));
    return '<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><title>Certificado</title><style>@page{size:A4 landscape;margin:14mm}body{font-family:Georgia,serif;color:#0A1733;margin:0}'
      + '.c{border:3px solid #0A1733;outline:1px solid #C9A227;outline-offset:-12px;padding:52px 60px;text-align:center;min-height:150mm;display:flex;flex-direction:column;justify-content:center}'
      + 'h1{font-size:40px;letter-spacing:.12em;margin:0 0 8px}h2{font-weight:400;font-size:17px;margin:0 0 34px;color:#475467;letter-spacing:.06em}.n{font-size:32px;font-weight:700;border-bottom:1px solid #C9A227;display:inline-block;padding:0 30px 6px;margin:6px 0 22px}'
      + 'p{font-size:16px;line-height:1.7;margin:0}.f{display:flex;justify-content:space-between;margin-top:46px;font-size:13px;color:#475467;font-family:Arial,sans-serif}</style></head><body><div class="c">'
      + '<h1>CERTIFICADO</h1><h2>EQUIPE NEXUM</h2><p>Certificamos que</p><div class="n">' + escH(tr.nome || tr.email) + '</div>'
      + '<p>concluiu o treinamento <b>' + escH((trilha && trilha.titulo) || 'de entrada na equipe') + '</b> e foi aprovado(a) na prova, com ' + (+tr.acertos || 0) + ' acerto(s) em ' + (+tr.total || 0) + ' pergunta(s).</p>'
      + '<div class="f"><span>Emitido em ' + em.toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' }) + '</span><span>Código ' + codigoCert(tr) + '</span><span>NEXUM</span></div></div><script>setTimeout(function(){print()},300)<\/script></body></html>';
  }
  function imprimirCert(tr, trilha) { var w = window.open('', '_blank'); if (!w) return false; w.document.write(certificadoHTML(tr, trilha)); w.document.close(); return true; }
  // vídeo do módulo: link do YouTube vira vídeo na tela; os outros (como a página de aulas do NEXUM RH) abrem em outra aba
  function ytId(u) { var m = String(u || '').match(/^https:\/\/(?:www\.|m\.)?(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})/); return m ? m[1] : ''; }

  window.NEXEQ = { MAXP: MAXP, REGRA_PADRAO: REGRA_PADRAO, regraDe: regraDe, pontoMes: pontoMes, regraTxt: regraTxt, alcanceTxt: alcanceTxt, alcanceDe: alcanceDe, aplicar: aplicar, folgaEm: folgaEm,
    PEDIDOS: PEDIDOS, PED_ST: PED_ST, pedidoTxt: pedidoTxt, dBR: dBR, precisaTreino: precisaTreino, aprovado: aprovadoEm, preencher: preencher, codigoCert: codigoCert, imprimirCert: imprimirCert, ytId: ytId };
})();
