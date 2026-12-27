/* =====================================================================
   NEX (27/12/2026): Evolução de 12 meses, Retorno de cada pessoa e Quanto vou pagar este mês
   Um arquivo só, carregado no app da equipe (nex.html) e no NEX dono (nex-dono.html).
   A conta de cada mês é a mesma do Extrato e do Fechamento (NEXEXT.calcular): comissões e bônus do
   conector, metas extras e por produto (NXMETAS.medir), produtos validados, campanhas, prêmios e ajustes.
   APP (nex.html)
   - Aba "Minha evolução" no grupo MEU MÊS: 12 meses com o realizado contra a meta (em % da meta ou por
     categoria) e quanto a pessoa ganhou em cada mês, com o melhor mês em destaque. Cada pessoa vê só o dela
     (o conector só devolve os números do próprio e-mail; a proprietária vê de quem ela abrir).
   NEX DONO (nex-dono.html), grupo MEU NEX
   - "Evolução da equipe": os 12 meses de todos juntos e de cada pessoa, com quem está crescendo ou caindo.
   - "Retorno de cada pessoa": o custo do mês (o total do extrato + as diárias do período de teste) contra
     as vendas e a receita que a pessoa gerou (mensalidades e serviços pagos pelos clientes dela no mês).
   - "Quanto vou pagar este mês": a previsão do que será pago no fim do mês no ritmo de hoje, pessoa por
     pessoa e por tipo, com um teto opcional (nexConfig/geral.tetoPagamento, que só a proprietária lê).
     Outras telas podem somar itens à previsão por window.NEX_PREV_EXTRA (lista de funções que recebem
     { email, mes, d, ext, du, fator, lanc, pessoa } e devolvem [{ grupo, desc, atual, previsto }]).
   Só lê, menos o teto. Nada para colar.
   Para voltar como era: tirar a linha <script src="nex-evolucao-27dez.js"> do nex.html e do nex-dono.html.
   ===================================================================== */
(function () {
  'use strict';
  if (window.__nexEvo27) return; window.__nexEvo27 = true;
  var DONO_PG = typeof VIEWS !== 'undefined' && typeof MENU !== 'undefined' && typeof D !== 'undefined';
  var APP_PG = !DONO_PG && typeof N !== 'undefined' && !!window.NEX_TABS && typeof ABAS !== 'undefined';
  if (!DONO_PG && !APP_PG) return;
  var NB = window.NEXB, X = window.NEXEXT; if (!NB || !X) return;
  window.NEX_PREV_EXTRA = window.NEX_PREV_EXTRA || [];

  /* ---------- utilidades ---------- */
  var e2 = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var rs = function (v) { return (+v || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }); };
  var rs0 = function (v) { return (+v || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 }); };
  var nm = function (v, c) { return (+v || 0).toLocaleString('pt-BR', { maximumFractionDigits: c == null ? 1 : c }); };
  var r2 = function (v) { return Math.round((+v || 0) * 100) / 100; };
  var low = function (s) { return String(s || '').toLowerCase(); };
  var perm = function (e) { return /permission|insufficient/i.test((e && (e.code || e.message)) || ''); };
  var docsDe = function (s) { return s.docs.map(function (d) { var o = d.data(); o.id = d.id; return o; }); };
  var MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
  var mesCurto = function (m) { var p = m.split('-'); return MESES[+p[1] - 1] + (p[1] === '01' ? '/' + p[0].slice(2) : ''); };
  var mesLongo = function (m) { var p = m.split('-').map(Number); return new Date(p[0], p[1] - 1, 15).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' }); };
  var mesMais = function (m, k) { var p = m.split('-').map(Number), d = new Date(Date.UTC(p[0], p[1] - 1 + k, 15)); return d.toISOString().slice(0, 7); };
  var mesesAte = function (m, n) { var l = []; for (var k = n - 1; k >= 0; k--) l.push(mesMais(m, -k)); return l; };
  var P = function (d) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>'; };
  var I = {
    evo: '<path d="M3 3v18h18"/><path d="M7 16V11M12 16V7M17 16v-3"/>',
    retorno: '<path d="M3 17l6-6 4 4 8-8"/><path d="M14 7h7v7"/>',
    previsao: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18M8 15h3l2-2 3 3"/>',
    estrela: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
    sobe: '<path d="M7 17 17 7M9 7h8v8"/>', desce: '<path d="M7 7l10 10M17 9v8H9"/>', igual: '<path d="M5 12h14"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 16v-4M12 8h.01"/>', alerta: '<path d="M12 3 2 21h20z"/><path d="M12 10v5M12 18h.01"/>',
    tabela: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M9 4v16"/>', moeda: '<circle cx="12" cy="12" r="9"/><path d="M12 7v10M15 9.5c0-1.4-1.3-2-3-2s-3 .8-3 2 1.3 1.8 3 2.2 3 1 3 2.3-1.3 2-3 2-3-.7-3-2"/>',
    teto: '<path d="M4 12h16"/><path d="M8 8l4-4 4 4M12 4v8"/><rect x="5" y="15" width="14" height="5" rx="1.5"/>',
    pessoa: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/>', relogio: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'
  };
  var ico = function (k, t) { return P(I[k] || '').replace('<svg ', '<svg width="' + (t || 16) + '" height="' + (t || 16) + '" style="flex:none" '); };

  /* ---------- estilo (prefixo ev27-) ---------- */
  var css = document.createElement('style');
  css.textContent = [
    '.ev27-k{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px;margin-bottom:16px}',
    '.ev27-c{background:#fff;border:1px solid var(--line);border-radius:16px;padding:14px 16px;box-shadow:0 1px 2px rgba(10,23,51,.04);min-width:0}',
    '.ev27-c small{display:flex;align-items:center;gap:6px;font-size:11px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:var(--muted)}',
    '.ev27-c b{display:block;font-size:22px;font-weight:800;letter-spacing:-.01em;margin-top:6px;font-variant-numeric:tabular-nums;color:var(--navy)}',
    '.ev27-c span{display:block;font-size:12.5px;color:var(--muted);margin-top:3px;line-height:1.4}',
    '.ev27-c.dest{background:linear-gradient(160deg,#0A1733,#13265C);border-color:#13265C}.ev27-c.dest small,.ev27-c.dest span{color:#B9C6E6}.ev27-c.dest b{color:#fff}.ev27-c.dest small svg{color:#E3BC6A}',
    '.ev27-c.bad{border-color:#F4C7C7;background:#FFF8F8}.ev27-c.bad b{color:#B42318}',
    '.ev27-cd{background:#fff;border:1px solid var(--line);border-radius:16px;padding:16px;margin-bottom:16px;box-shadow:0 1px 2px rgba(10,23,51,.04)}',
    '.ev27-cd h2{display:flex;align-items:center;gap:8px;font-size:15.5px;margin:0 0 4px}.ev27-cd .h{margin:0 0 12px;font-size:13px;color:var(--muted);line-height:1.5}',
    '.ev27-f{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:14px}.ev27-f label{display:flex;align-items:center;gap:8px;font-size:12.5px;font-weight:600;color:var(--muted)}',
    '.ev27-f .sp{flex:1}',
    '.ev27-g{position:relative}.ev27-g svg{display:block;width:100%;height:auto;overflow:visible}',
    '.ev27-g .gl{stroke:#E8ECF4;stroke-width:1}.ev27-g .ax{fill:var(--muted);font-size:11px;font-family:inherit}.ev27-g .vl{fill:var(--navy);font-size:11.5px;font-weight:700;font-family:inherit}',
    '.ev27-g .hit{fill:transparent;cursor:pointer}.ev27-g .hit:hover+.hl,.ev27-g .hl.on{opacity:1}.ev27-g .hl{fill:#1A5CFF;opacity:0;fill-opacity:.06;pointer-events:none}',
    '.ev27-tip{position:absolute;z-index:5;pointer-events:none;background:#0A1733;color:#fff;border-radius:10px;padding:8px 10px;font-size:12.5px;line-height:1.45;box-shadow:0 8px 24px rgba(10,23,51,.25);white-space:nowrap;transform:translate(-50%,-100%);display:none}',
    '.ev27-tip b{color:#fff}.ev27-tip small{color:#B9C6E6}',
    '.ev27-lg{display:flex;gap:14px;flex-wrap:wrap;font-size:12.5px;color:var(--muted);margin:2px 0 8px}.ev27-lg span{display:inline-flex;align-items:center;gap:6px}.ev27-lg i{display:inline-block;width:12px;height:12px;border-radius:3px}.ev27-lg i.tk{height:3px;border-radius:2px;width:14px}.ev27-lg i.dsh{height:0;border-top:2px dashed #0A1733;border-radius:0;width:16px}',
    '.ev27-tb{width:100%;border-collapse:collapse;font-size:13px}.ev27-tb th{background:#F7F9FD;text-align:left;font-size:11px;letter-spacing:.05em;text-transform:uppercase;color:var(--muted);font-weight:700;padding:9px 10px;white-space:nowrap}',
    '.ev27-tb td{padding:9px 10px;border-top:1px solid var(--line);white-space:nowrap;font-variant-numeric:tabular-nums}.ev27-tb .n{text-align:right}.ev27-tb tr.tt td{background:#F7F9FD;font-weight:800}.ev27-tb tr.sel td{background:#EEF3FF}',
    '.ev27-tb tr[data-ev27p]{cursor:pointer}.ev27-tb tr[data-ev27p]:hover td{background:#FAFBFE}',
    '.ev27-w{overflow-x:auto;border:1px solid var(--line);border-radius:12px;background:#fff}',
    '.ev27-dt{margin-top:10px}.ev27-dt summary{cursor:pointer;display:inline-flex;align-items:center;gap:6px;font-size:13px;font-weight:600;color:#1E3A8A}.ev27-dt[open] summary{margin-bottom:10px}',
    '.ev27-tr{display:inline-flex;align-items:center;gap:4px;font-size:12px;font-weight:700;border-radius:99px;padding:3px 9px}.ev27-tr.up{background:#E3F6EC;color:#0B6B3E}.ev27-tr.dn{background:#FDE8E8;color:#B42318}.ev27-tr.eq{background:#EEF0F6;color:var(--muted)}',
    '.ev27-nt{display:flex;gap:9px;align-items:flex-start;background:#F3F7FF;border-radius:12px;padding:11px 13px;font-size:13px;color:#1E3A8A;margin:0 0 12px;line-height:1.5}.ev27-nt svg{margin-top:2px}.ev27-nt.wa{background:#FFF7E8;color:#7A3E00}.ev27-nt.bad{background:#FDECEC;color:#8A1C1C}',
    '.ev27-pg{height:6px;border-radius:99px;background:#E8ECF4;overflow:hidden;margin:8px 0 4px}.ev27-pg s{display:block;height:100%;background:#1A5CFF;border-radius:99px;transition:width .3s}',
    '.ev27-bar{position:relative;height:12px;border-radius:99px;background:#E8ECF4;overflow:hidden;margin:10px 0 6px}.ev27-bar s{position:absolute;left:0;top:0;bottom:0;border-radius:99px}.ev27-bar s.at{background:#1A5CFF}.ev27-bar s.pr{background:#1A5CFF;opacity:.3}.ev27-bar s.ex{background:#D93A3A}',
    '.ev27-sm{font-size:12px;color:var(--muted)}.ev27-av{width:28px;height:28px;border-radius:50%;display:inline-grid;place-items:center;color:#fff;font-weight:800;font-size:11px;flex:none}',
    '.ev27-nm{display:flex;gap:9px;align-items:center}.ev27-nm b{display:block}',
    '.ev27-vz{display:flex;gap:12px;align-items:flex-start;background:#fff;border:1px solid var(--line);border-radius:16px;padding:18px;margin-bottom:16px}',
    '.ev27-tt{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.ev27-tt .inp{width:160px}',
    '@media(max-width:700px){.ev27-c b{font-size:19px}.ev27-tb{font-size:12.5px}}',
    '[data-theme="dark"] .ev27-c,[data-theme="dark"] .ev27-cd,[data-theme="dark"] .ev27-w,[data-theme="dark"] .ev27-vz{background:#101B33}'
  ].join('\n');
  document.head.appendChild(css);

  /* ---------- a conta de um mês (a mesma do Extrato) ---------- */
  var NOVOS = ['venda', 'upgrade', 'fidelidade', 'recrutamento'];
  function chaveMeta(e) { return e.tipo === 'produto' ? 'p:' + e.produtoId : e.tipo === 'manual' ? 'm:' + low(e.nome) : 't:' + e.tipo; }
  function metasDe(d, extras) {
    var r = (d && d.resumo) || {}, m = r.meta || {}, out = [];
    [['vendas', 'Vendas de planos', 'vendas'], ['vagas', 'Vagas preenchidas', 'vagas'], ['atend', 'Atendimentos', 'atendimentos']].forEach(function (a) {
      var k = a[0]; if (!(+m[k] > 0)) return; var real = +r[k] || 0, alvo = +m[k], bat = real >= alvo;
      if (k === 'atend' && +m.nota) bat = bat && r.nota != null && +r.nota >= +m.nota;
      out.push({ k: 'c:' + k, nome: a[1], un: a[2], real: real, alvo: alvo, bat: bat });
    });
    var T = (window.NXMETAS && NXMETAS.TIPOS) || {};
    (extras || []).forEach(function (e) {
      if (!(+e.alvo > 0) || e.ok === false) return; var t = T[e.tipo] || {};
      out.push({ k: chaveMeta(e), nome: e.nome || t.nome || 'Meta', un: e.tipo === 'manual' ? (e.un || '') : (t.un || ''), rs: !!t.rs, real: +e.real || 0, alvo: +e.alvo, bat: window.NXMETAS ? NXMETAS.batida(e) : +e.real >= +e.alvo, bonus: +e.bonus || 0, notaMin: +e.notaMin || 0, media: e.media });
    });
    return out;
  }
  // x: { mes, d, lanc, fechado, camp, extras, premCfg, ajustes }
  function resumoMes(x) {
    var ext = X.calcular(x), d = x.d, g = (d && d.regras) || {}, its = ((d && d.itens) || []).filter(function (i) { return i.status !== 'estornada'; });
    var vNova = window.NXMETAS ? NXMETAS.vendaNova : function () { return true; };
    var novas = its.filter(function (i) { return (i.tipo === 'venda' || i.tipo === 'rs') && vNova(i, g); });
    var lv = (x.lanc || []).filter(function (l) { return l.mes === x.mes && NB.situacao(l, x.fechado) === 'validado'; });
    var metas = metasDe(d, x.extras), comMeta = metas.filter(function (m) { return m.alvo > 0; });
    var pct = comMeta.length ? comMeta.reduce(function (s, m) { return s + Math.min(2, m.real / m.alvo); }, 0) / comMeta.length * 100 : null;
    var gr = {}; Object.keys(ext.grupos).forEach(function (k) { gr[k] = ext.grupos[k].total; });
    return {
      mes: x.mes, total: ext.total, grupos: gr, aguardando: ext.aguardando, descontado: ext.descontado, metas: metas, pct: pct,
      nBat: comMeta.filter(function (m) { return m.bat; }).length, nMeta: comMeta.length,
      vendas: novas.length + lv.filter(function (l) { return NOVOS.indexOf(l.tipo) >= 0; }).length, produtos: lv.length,
      valorNovo: r2(novas.reduce(function (s, i) { return s + (+i.base || 0); }, 0)),
      receita: r2(its.reduce(function (s, i) { return s + (+i.base || 0); }, 0)),
      vagas: +((d && d.resumo) || {}).vagas || 0, atend: +((d && d.resumo) || {}).atend || 0, conector: { 'c:vendas': +((d && d.resumo) || {}).vendas || 0, 'c:vagas': +((d && d.resumo) || {}).vagas || 0, 'c:atend': +((d && d.resumo) || {}).atend || 0 },
      semConector: !d, ext: ext
    };
  }

  /* ---------- previsão do mês no ritmo de hoje ---------- */
  function diasUteisMes(m) {
    var p = m.split('-').map(Number), n = new Date(p[0], p[1], 0).getDate(), h = NB.hojeBR(), tot = 0, pas = 0;
    for (var d = 1; d <= n; d++) { var iso = m + '-' + String(d).padStart(2, '0'), w = new Date(iso + 'T12:00:00').getDay(); if (w === 0 || w === 6) continue; tot++; if (iso <= h) pas++; }
    if (m < h.slice(0, 7)) pas = tot; if (m > h.slice(0, 7)) pas = 0;
    return { tot: tot, pas: pas };
  }
  // ctx: { mes, d, lanc, fechado, camp, extras, premCfg, ajustes, email, pessoa, diarias: { feitas, previstas, valor } }
  function previsao(ctx) {
    var rm = resumoMes(ctx), ext = rm.ext, d = ctx.d, r = (d && d.resumo) || {}, g = (d && d.regras) || {}, du = diasUteisMes(ctx.mes);
    var fator = du.pas > 0 ? du.tot / du.pas : 1, aberto = ctx.mes === NB.mesBR() && !ctx.fechado;
    if (!aberto) fator = 1;
    var vNova = window.NXMETAS ? NXMETAS.vendaNova : function () { return true; };
    var G = {}, add = function (k, at, pr) { G[k] = G[k] || { atual: 0, previsto: 0 }; G[k].atual = r2(G[k].atual + at); G[k].previsto = r2(G[k].previsto + Math.max(at, pr)); };
    // comissões: vendas novas e vagas seguem o ritmo; mensalidades seguintes ficam como estão; em garantia contam
    var metasConector = metasDe(d, []), conectorBate = metasConector.length > 0 && metasConector.every(function (m) { return m.bat || (m.real * fator >= m.alvo); });
    var cAt = 0, cPr = 0;
    ((d && d.itens) || []).forEach(function (it) {
      if (it.status === 'estornada') return; var v = +it.valor || 0, travada = !!r.travada, gar = it.status === 'garantia';
      var conta = !travada && !gar, ritmo = it.tipo === 'vaga' || ((it.tipo === 'venda' || it.tipo === 'rs') && vNova(it, g));
      if (conta) cAt += v;
      if (travada && !conectorBate) return;
      cPr += ritmo ? v * fator : v;
    });
    if (d && r.total != null) { var dif = r2((+r.total - (+r.bonus || 0)) - cAt); if (Math.abs(dif) > 0.009) { cAt += dif; cPr += dif; } }
    add('comissao', cAt, cPr);
    // bônus: metas do conector e metas extras que batem no ritmo de hoje
    var bonUn = +g.bonus || 0, bonAt = +r.bonus || 0, bonPr = Math.max(bonAt, metasConector.filter(function (m) { return m.bat || m.real * fator >= m.alvo; }).length * bonUn);
    var exAt = 0, exPr = 0;
    (ctx.extras || []).forEach(function (e) {
      if (!(+e.alvo > 0) || !(+e.bonus > 0)) return; var notaOk = !e.notaMin || (e.media != null && e.media >= e.notaMin);
      var bat = e.real >= e.alvo && notaOk, proj = e.tipo === 'manual' ? e.real : e.real * fator;
      if (bat) exAt += +e.bonus; if (bat || (proj >= e.alvo && notaOk)) exPr += +e.bonus;
    });
    add('bonus', bonAt + exAt, bonPr + exPr);
    // produtos: validados e aguardando validação, no ritmo
    var lm = (ctx.lanc || []).filter(function (l) { return l.mes === ctx.mes; }), pAt = 0, pPr = 0;
    lm.forEach(function (l) { var s = NB.situacao(l, ctx.fechado), v = +l.valor || 0; if (s === 'validado') { pAt += v; pPr += v; } else if (s === 'pendente') pPr += v; });
    add('produto', pAt, aberto ? pPr * fator : pAt);
    // campanhas: o que já foi feito, esticado até o fim de cada campanha
    var caAt = 0, caPr = 0, h = NB.hojeBR();
    (ctx.camp || []).forEach(function (c) {
      if (c.cancelada || h < c.inicio) return; var feito = X.cpFeito(c, d, ctx.lanc); if (feito == null) return;
      var at = X.cpGanho(c, feito), pr = at;
      if (aberto && h < c.fim) { var ms = function (s) { return Date.parse(s + 'T12:00:00Z'); }, tot = (ms(c.fim) - ms(c.inicio)) / 864e5 + 1, pas = (ms(h) - ms(c.inicio)) / 864e5 + 1; pr = X.cpGanho(c, pas > 0 ? feito * tot / pas : feito); }
      caAt += at; caPr += pr;
    });
    add('campanha', caAt, caPr);
    // grupos que outros arquivos põem no extrato (acelerador de comissão, desafio da semana): o acelerador segue o ritmo
    Object.keys(ext.grupos).forEach(function (k) { if (['comissao', 'bonus', 'produto', 'campanha', 'premio', 'ajuste', 'desconto'].indexOf(k) >= 0) return; var t = +ext.grupos[k].total || 0; if (t) add(k, t, aberto && k === 'acelerador' ? t * fator : t); });
    add('premio', ext.grupos.premio.total, ext.grupos.premio.total);
    add('ajuste', ext.grupos.ajuste.total, ext.grupos.ajuste.total);
    var dz = ctx.diarias || { feitas: 0, previstas: 0, valor: 0 };
    if (dz.feitas || dz.previstas) add('diaria', dz.feitas * dz.valor, (dz.feitas + (aberto ? dz.previstas : 0)) * dz.valor);
    // itens de outras telas (desafio da semana, acelerador de comissão e o que vier)
    var outros = [];
    (window.NEX_PREV_EXTRA || []).forEach(function (fn) {
      try { (fn({ email: ctx.email, mes: ctx.mes, d: d, ext: ext, du: du, fator: fator, lanc: ctx.lanc, pessoa: ctx.pessoa, aberto: aberto }) || []).forEach(function (o) { if (!o) return; var k = o.grupo && /^[a-z]{2,20}$/.test(o.grupo) ? o.grupo : 'outro'; add(k, +o.atual || 0, o.previsto != null ? +o.previsto : +o.atual || 0); outros.push(o); }); } catch (e) { }
    });
    var atual = 0, prev = 0; Object.keys(G).forEach(function (k) { atual += G[k].atual; prev += G[k].previsto; });
    return { resumo: rm, grupos: G, atual: r2(atual), previsto: r2(prev), fator: fator, du: du, aberto: aberto, outros: outros };
  }
  var grRot = function (k) { return GR_PREV[k] ? GR_PREV[k][0] : X.GRUPOS[k] ? X.GRUPOS[k][0] : k; }, grCor = function (k) { return GR_PREV[k] ? GR_PREV[k][1] : X.GRUPOS[k] ? X.GRUPOS[k][1] : '#98A2B3'; };
  var GR_PREV = {
    comissao: ['Comissões', '#1A5CFF'], bonus: ['Bônus das metas', '#B54708'], produto: ['Produtos do NEX', '#0E9F5B'], campanha: ['Campanhas', '#7A5AF8'],
    desafio: ['Desafios da semana', '#0891B2'], acelerador: ['Acelerador de comissão', '#2E6BFF'], premio: ['Prêmios do ranking', '#C9A45C'],
    diaria: ['Diárias do período de teste', '#475467'], ajuste: ['Ajustes', '#667085'], outro: ['Outros', '#98A2B3']
  };

  /* ---------- gráfico de barras (SVG próprio, com dica ao passar o dedo ou o mouse) ---------- */
  function niceMax(v) { if (!(v > 0)) return 1; var e = Math.pow(10, Math.floor(Math.log10(v))), f = v / e; return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * e; }
  function barra(x, y, w, h, r) { if (h <= 0) return ''; r = Math.min(r, h, w / 2); return 'M' + x + ' ' + (y + h) + 'V' + (y + r) + 'Q' + x + ' ' + y + ' ' + (x + r) + ' ' + y + 'H' + (x + w - r) + 'Q' + (x + w) + ' ' + y + ' ' + (x + w) + ' ' + (y + r) + 'V' + (y + h) + 'Z'; }
  // op: { meses, v: [números ou null], alvo: [números ou null], ref, refRot, fmt, fmtEixo, cor, destaque (índice), rotDestaque, tips: [html] }
  function grafico(op) {
    var nar = !!(window.matchMedia && matchMedia('(max-width: 700px)').matches), W = nar ? 380 : 720, H = nar ? 220 : 230, L = 52, R = 10, T = 18, Bm = 28, n = op.meses.length, slot = (W - L - R) / n, bw = Math.min(34, slot * .56);
    var vals = op.v.filter(function (v) { return v != null; }).concat((op.alvo || []).filter(function (v) { return v != null; })); if (op.ref != null) vals.push(op.ref);
    var mx = niceMax(Math.max.apply(null, vals.concat([0])) * 1.08), y = function (v) { return T + (H - T - Bm) * (1 - Math.max(0, v) / mx); };
    var fe = op.fmtEixo || op.fmt, s = '';
    for (var k = 0; k <= 4; k++) { var gv = mx * k / 4, gy = y(gv); s += '<line class="gl" x1="' + L + '" x2="' + (W - R) + '" y1="' + gy + '" y2="' + gy + '"/><text class="ax" x="' + (L - 8) + '" y="' + (gy + 4) + '" text-anchor="end">' + e2(fe(gv)) + '</text>'; }
    op.meses.forEach(function (m, i) {
      var cx = L + slot * i + slot / 2, v = op.v[i], a = op.alvo ? op.alvo[i] : null, hl = i === op.destaque;
      s += '<rect class="hit" data-i="' + i + '" x="' + (L + slot * i) + '" y="' + T + '" width="' + slot + '" height="' + (H - T - Bm + 6) + '"/><rect class="hl" x="' + (L + slot * i + 2) + '" y="' + T + '" width="' + (slot - 4) + '" height="' + (H - T - Bm) + '" rx="6"/>';
      if (v != null && v > 0) s += '<path d="' + barra(cx - bw / 2, y(v), bw, y(0) - y(v), 4) + '" fill="' + (hl ? '#C9A45C' : op.cor || '#1A5CFF') + '" pointer-events="none"/>';
      if (v == null) s += '<text class="ax" x="' + cx + '" y="' + (y(0) - 6) + '" text-anchor="middle">' + (nar ? '—' : 'sem dados') + '</text>';
      if (a != null && a > 0) s += '<line x1="' + (cx - bw / 2 - 4) + '" x2="' + (cx + bw / 2 + 4) + '" y1="' + y(a) + '" y2="' + y(a) + '" stroke="#0A1733" stroke-width="2.5" stroke-linecap="round" pointer-events="none"/>';
      if (hl && v != null) s += '<text class="vl" x="' + cx + '" y="' + (y(v) - 7) + '" text-anchor="middle">' + e2(op.fmt(v)) + '</text>';
      if (!nar || n <= 6 || hl || i % 2 === (n - 1) % 2) s += '<text class="ax" x="' + cx + '" y="' + (H - 9) + '" text-anchor="middle"' + (hl ? ' style="font-weight:800;fill:#0A1733"' : '') + '>' + e2(mesCurto(m)) + '</text>';
    });
    if (op.ref != null) { var ry = y(op.ref); s += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + ry + '" y2="' + ry + '" stroke="#0A1733" stroke-width="1.5" stroke-dasharray="5 4" pointer-events="none"/><text class="ax" x="' + (W - R) + '" y="' + (ry - 5) + '" text-anchor="end" style="font-weight:700;fill:#0A1733">' + e2(op.refRot || '') + '</text>'; }
    s += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + y(0) + '" y2="' + y(0) + '" stroke="#C9D1E0" stroke-width="1"/>';
    return '<div class="ev27-g" data-ev27g><svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + e2(op.aria || 'Gráfico dos 12 meses') + '">' + s + '</svg><div class="ev27-tip" role="status"></div></div>';
  }
  function ligarGrafico(box, tips) {
    if (!box) return; var tip = box.querySelector('.ev27-tip'), svg = box.querySelector('svg');
    var mostra = function (r) { var i = +r.dataset.i; if (!tips[i]) return; tip.innerHTML = tips[i]; tip.style.display = 'block'; var bb = r.getBoundingClientRect(), b0 = box.getBoundingClientRect(); var x = bb.left - b0.left + bb.width / 2; x = Math.max(80, Math.min(b0.width - 80, x)); tip.style.left = x + 'px'; tip.style.top = (bb.top - b0.top + 8) + 'px'; box.querySelectorAll('.hl').forEach(function (h, k) { h.classList.toggle('on', k === i); }); };
    var some = function () { tip.style.display = 'none'; box.querySelectorAll('.hl').forEach(function (h) { h.classList.remove('on'); }); };
    box.querySelectorAll('.hit').forEach(function (r) { r.addEventListener('pointerenter', function () { mostra(r); }); r.addEventListener('pointerdown', function () { mostra(r); }); });
    svg.addEventListener('pointerleave', some);
  }
  var tendencia = function (serie) {
    var v = serie.filter(function (x) { return x != null; }); if (v.length < 4) return null;
    var a = v.slice(-3), b = v.slice(-6, -3); if (!b.length) return null;
    var ma = a.reduce(function (s, x) { return s + x; }, 0) / a.length, mb = b.reduce(function (s, x) { return s + x; }, 0) / b.length;
    if (mb <= 0 && ma <= 0) return { t: 'eq', p: 0 }; if (mb <= 0) return { t: 'novo', p: null };
    var p = (ma - mb) / mb * 100; return { t: p > 10 ? 'up' : p < -10 ? 'dn' : 'eq', p: p };
  };
  var tendTxt = function (t) { if (!t) return '<span class="ev27-tr eq">' + ico('igual', 13) + 'Pouco histórico</span>'; var pp = t.p == null ? '' : ' ' + (t.p > 0 ? '+' : '') + nm(t.p, 0) + '%'; return t.t === 'novo' ? '<span class="ev27-tr eq">' + ico('sobe', 13) + 'Começou agora</span>' : t.t === 'up' ? '<span class="ev27-tr up">' + ico('sobe', 13) + 'Crescendo' + pp + '</span>' : t.t === 'dn' ? '<span class="ev27-tr dn">' + ico('desce', 13) + 'Caindo' + pp + '</span>' : '<span class="ev27-tr eq">' + ico('igual', 13) + 'Estável' + pp + '</span>'; };

  /* ---------- bloco "realizado x meta" + "quanto ganhou" (o mesmo no app e no NEX dono) ---------- */
  function categoriasDe(lista) {
    var cats = {}; lista.forEach(function (rm) { if (rm) rm.metas.forEach(function (m) { if (!cats[m.k]) cats[m.k] = { k: m.k, nome: m.nome, un: m.un, rs: m.rs }; }); });
    return Object.keys(cats).map(function (k) { return cats[k]; });
  }
  // lista: resumos na ordem dos meses (null = sem dados). Devolve { html, ligar(el) }
  function blocoEvolucao(meses, lista, op) {
    op = op || {}; var cat = op.cat || 'todas', cats = categoriasDe(lista), c = cats.find(function (x) { return x.k === cat; }); if (!c) cat = 'todas';
    var tot = lista.map(function (rm) { return rm ? rm.total : null; }), melhor = -1, mv = -Infinity;
    tot.forEach(function (v, i) { if (v != null && v > mv && v > 0) { mv = v; melhor = i; } });
    var g1, tips1, leg1;
    if (cat === 'todas') {
      var pv = lista.map(function (rm) { return rm && rm.pct != null ? Math.round(rm.pct) : null; });
      tips1 = lista.map(function (rm, i) { if (!rm) return '<b>' + e2(mesLongo(meses[i])) + '</b><br><small>Sem dados deste mês</small>'; return '<b>' + e2(mesLongo(meses[i])) + '</b><br>' + (rm.pct == null ? '<small>Sem meta neste mês</small>' : 'Realizado: <b>' + nm(rm.pct, 0) + '% da meta</b><br><small>Metas batidas: ' + rm.nBat + ' de ' + rm.nMeta + '</small>'); });
      g1 = grafico({ meses: meses, v: pv.map(function (v, i) { return lista[i] ? (v == null ? 0 : v) : null; }), ref: 100, refRot: 'Meta 100%', fmt: function (v) { return nm(v, 0) + '%'; }, cor: '#1A5CFF', aria: 'Realizado em % da meta, mês a mês' });
      leg1 = '<div class="ev27-lg"><span><i style="background:#1A5CFF"></i>Realizado (média das metas, em %)</span><span><i class="dsh"></i>Meta (100%)</span></div>';
    } else {
      var f = function (v) { return c.rs ? rs0(v) : nm(v); };
      var serie = lista.map(function (rm) { if (!rm) return null; var m = rm.metas.find(function (x) { return x.k === cat; }); return m || { real: (rm.conector && rm.conector[cat]) || 0, alvo: 0, semMeta: true }; });
      tips1 = serie.map(function (m, i) { if (!m) return '<b>' + e2(mesLongo(meses[i])) + '</b><br><small>Sem dados deste mês</small>'; if (m.semMeta) return '<b>' + e2(mesLongo(meses[i])) + '</b><br>' + (m.real ? 'Realizado: <b>' + e2(f(m.real)) + '</b><br>' : '') + '<small>Sem esta meta neste mês</small>'; return '<b>' + e2(mesLongo(meses[i])) + '</b><br>Realizado: <b>' + e2(f(m.real)) + '</b><br>Meta: <b>' + e2(f(m.alvo)) + '</b>' + (m.bat ? '<br><small>Meta batida</small>' : ''); });
      g1 = grafico({ meses: meses, v: serie.map(function (m) { return m ? m.real : null; }), alvo: serie.map(function (m) { return m && !m.semMeta ? m.alvo : null; }), fmt: f, cor: '#1A5CFF', aria: 'Realizado e meta de ' + c.nome + ', mês a mês' });
      leg1 = '<div class="ev27-lg"><span><i style="background:#1A5CFF"></i>Realizado' + (c.un ? ' (' + e2(c.un) + ')' : '') + '</span><span><i class="tk" style="background:#0A1733"></i>Meta do mês</span></div>';
    }
    var tips2 = lista.map(function (rm, i) {
      if (!rm) return '<b>' + e2(mesLongo(meses[i])) + '</b><br><small>Sem dados deste mês</small>';
      var gs = Object.keys(rm.grupos).filter(function (k) { return k !== 'desconto' && rm.grupos[k]; }).map(function (k) { return '<small>' + e2(X.GRUPOS[k] ? X.GRUPOS[k][0] : grRot(k)) + ': ' + rs(rm.grupos[k]) + '</small>'; }).join('<br>');
      return '<b>' + e2(mesLongo(meses[i])) + (i === melhor ? ' · melhor mês' : '') + '</b><br>Total: <b>' + rs(rm.total) + '</b>' + (gs ? '<br>' + gs : '') + (rm.semConector ? '<br><small>Sem as comissões do conector</small>' : '');
    });
    var g2 = grafico({ meses: meses, v: tot, fmt: rs0, fmtEixo: function (v) { return v >= 1000 ? 'R$ ' + nm(v / 1000, 1) + ' mil' : rs0(v); }, cor: '#1A5CFF', destaque: melhor >= 0 ? melhor : null, aria: (op.rotGanho || 'Quanto ganhou') + ', mês a mês' });
    var sel = '<label>' + ico('evo', 15) + 'Mostrar<select class="sel" data-ev27cat aria-label="Qual meta mostrar"><option value="todas">Todas as metas (% da meta)</option>' + cats.map(function (x) { return '<option value="' + e2(x.k) + '"' + (x.k === cat ? ' selected' : '') + '>' + e2(x.nome) + '</option>'; }).join('') + '</select></label>';
    var tabela = '<details class="ev27-dt"><summary>' + ico('tabela', 15) + 'Ver os números em tabela</summary><div class="ev27-w"><table class="ev27-tb"><thead><tr><th>Mês</th><th class="n">% da meta</th><th class="n">Metas batidas</th><th class="n">Vendas</th><th class="n">' + e2(op.rotGanho || 'Ganhou') + '</th></tr></thead><tbody>' +
      meses.map(function (m, i) { var rm = lista[i]; return '<tr' + (i === melhor ? ' class="sel"' : '') + '><td>' + e2(mesLongo(m)) + (i === melhor ? ' ' + ico('estrela', 13) : '') + '</td>' + (rm ? '<td class="n">' + (rm.pct == null ? '—' : nm(rm.pct, 0) + '%') + '</td><td class="n">' + (rm.nMeta ? rm.nBat + ' de ' + rm.nMeta : '—') + '</td><td class="n">' + rm.vendas + '</td><td class="n"><b>' + rs(rm.total) + '</b></td>' : '<td class="n" colspan="4">sem dados</td>') + '</tr>'; }).join('') + '</tbody></table></div></details>';
    var html = '<section class="ev27-cd"><div class="ev27-f"><div><h2>' + ico('evo', 18) + 'Realizado e meta</h2><p class="h" style="margin:0">' + (cat === 'todas' ? 'A barra é a média das metas do mês (cada meta conta até 200%). A linha tracejada é a meta.' : 'A barra é o que foi feito e o traço escuro é a meta daquele mês.') + '</p></div><span class="sp"></span>' + (cats.length ? sel : '') + '</div>' + leg1 + '<div data-ev27g1>' + g1 + '</div></section>' +
      '<section class="ev27-cd"><h2>' + ico('moeda', 18) + e2(op.tituloGanho || 'Quanto ganhou em cada mês') + '</h2><p class="h">' + e2(op.subGanho || 'O total do extrato: comissões, bônus, produtos validados, campanhas, prêmios e ajustes. O melhor mês fica em dourado.') + '</p><div data-ev27g2>' + g2 + '</div>' + tabela + '</section>';
    return { html: html, melhor: melhor, ligar: function (el, mudou) { ligarGrafico(el.querySelector('[data-ev27g1] [data-ev27g]'), tips1); ligarGrafico(el.querySelector('[data-ev27g2] [data-ev27g]'), tips2); var s = el.querySelector('[data-ev27cat]'); if (s) s.onchange = function () { mudou(s.value); }; } };
  }
  function cartoesTopo(meses, lista, quem) {
    var tot = lista.map(function (rm) { return rm ? rm.total : null; }), ok = tot.filter(function (v) { return v != null; }), melhor = -1, mv = -Infinity;
    tot.forEach(function (v, i) { if (v != null && v > mv && v > 0) { mv = v; melhor = i; } });
    var media = ok.length ? ok.reduce(function (s, v) { return s + v; }, 0) / ok.length : 0, soma = ok.reduce(function (s, v) { return s + v; }, 0);
    var atual = lista[lista.length - 1], ant = lista[lista.length - 2];
    var nb = lista.reduce(function (s, rm) { return s + (rm ? rm.nBat : 0); }, 0), nm2 = lista.reduce(function (s, rm) { return s + (rm ? rm.nMeta : 0); }, 0);
    var pctM = lista.filter(function (rm) { return rm && rm.pct != null; }), bestPct = pctM.length ? pctM.reduce(function (a, b) { return b.pct > a.pct ? b : a; }) : null;
    var dif = atual && ant && ant.total > 0 ? (atual.total - ant.total) / ant.total * 100 : null;
    return '<div class="ev27-k">' +
      '<div class="ev27-c dest"><small>' + ico('estrela', 14) + 'Melhor mês</small><b>' + (melhor >= 0 ? e2(mesLongo(meses[melhor])) : '—') + '</b><span>' + (melhor >= 0 ? rs(tot[melhor]) + (lista[melhor].pct != null ? ' · ' + nm(lista[melhor].pct, 0) + '% da meta' : '') : 'Ainda sem ganhos nestes 12 meses') + '</span></div>' +
      '<div class="ev27-c"><small>' + ico('moeda', 14) + 'Média por mês</small><b>' + rs(media) + '</b><span>' + rs(soma) + ' em ' + ok.length + ' mês(es)' + (quem ? ' ' + e2(quem) : '') + '</span></div>' +
      '<div class="ev27-c"><small>' + ico('evo', 14) + e2(mesLongo(meses[meses.length - 1])) + '</small><b>' + (atual ? rs(atual.total) : '—') + '</b><span>' + (dif == null ? 'Sem o mês anterior para comparar' : (dif >= 0 ? '+' : '') + nm(dif, 0) + '% sobre ' + e2(mesLongo(meses[meses.length - 2])) + (atual && atual.mes === NB.mesBR() ? ' (mês em andamento)' : '')) + '</span></div>' +
      '<div class="ev27-c"><small>' + ico('sobe', 14) + 'Metas batidas</small><b>' + nb + ' de ' + nm2 + '</b><span>' + (bestPct ? 'Melhor resultado: ' + nm(bestPct.pct, 0) + '% em ' + e2(mesLongo(bestPct.mes)) : 'Sem metas nestes 12 meses') + '</span></div></div>';
  }

  /* ---------- fila com limite (não derruba o conector) ---------- */
  function fila(tarefas, lim, cada) {
    var i = 0, feitas = 0, out = new Array(tarefas.length);
    return new Promise(function (ok) {
      if (!tarefas.length) return ok(out);
      var vai = function () {
        if (i >= tarefas.length) return; var k = i++;
        Promise.resolve().then(tarefas[k]).then(function (v) { out[k] = v; }, function () { out[k] = null; }).then(function () { feitas++; if (cada) cada(feitas, tarefas.length); if (feitas === tarefas.length) ok(out); else vai(); });
      };
      for (var j = 0; j < Math.min(lim, tarefas.length); j++) vai();
    });
  }
  var progresso = function (f, t, txt) { return '<div class="ev27-vz">' + ico('relogio', 22) + '<div style="flex:1"><b>' + e2(txt || 'Lendo os meses') + '</b><div class="ev27-pg"><s style="width:' + (t ? Math.round(f / t * 100) : 0) + '%"></s></div><span class="ev27-sm">' + f + ' de ' + t + '</span></div></div>'; };

  window.NEXEVO = { resumoMes: resumoMes, previsao: previsao, metasDe: metasDe, grafico: grafico, mesesAte: mesesAte, GR_PREV: GR_PREV };

  if (APP_PG) app(); else dono();

  /* =====================================================================
     APP DA EQUIPE (nex.html): aba "Minha evolução"
     ===================================================================== */
  function app() {
    var A = { c: {}, cat: 'todas' };
    IC.ev27 = P(I.evo);
    var pos = ABAS.findIndex(function (a) { return a[0] === 'bonus'; });
    if (!ABAS.some(function (a) { return a[0] === 'evo'; })) ABAS.splice(pos >= 0 ? pos + 1 : ABAS.length, 0, ['evo', 'Minha evolução', 'ev27']);
    try { if (sessionStorage.getItem('nex:aba') === 'evo') N.tab = 'evo'; } catch (e) { }
    var _casca = casca;
    casca = function () { var r = _casca.apply(this, arguments); try { var b = document.querySelector('.side [data-ab2="evo"]'), c = document.querySelector('.side [data-ab2="bonus"]'); if (b && c && c.nextElementSibling !== b) c.after(b); } catch (e) { } return r; };
    var eu = function () { var u = FB.auth.currentUser; return { uid: u ? u.uid : '', email: low(u && u.email) }; };
    var alvo = function () { return low(N.quem || eu().email); };
    async function ler(k, fn) { if (k in A.c) return A.c[k]; var p = fn().catch(function (e) { return { erro: e }; }); A.c[k] = p; return p; }
    var ok = function (v, pad) { return v && v.erro ? pad : v; };
    async function comuns(em) {
      var r = await Promise.all([
        ler('lanc:' + em, async function () { return docsDe(await FB.db.collection('nexLancamentos').where('email', '==', em).get()); }),
        ler('prem', async function () { var s = await FB.db.collection('nexFechamentos').doc('regrasPagamento').get(); return s.exists ? s.data() : {}; }),
        ler('aj:' + em, async function () { return docsDe(await FB.db.collection('nexAjustes').where('email', '==', em).get()); })
      ]);
      var pc = ok(r[1], {}) || {};
      return { lanc: ok(r[0], []), premCfg: { faixas: (pc.faixas || []).filter(function (f) { return +f.pts > 0 && +f.valor > 0; }).sort(function (a, b) { return a.pts - b.pts; }), pos: pc.pos || {}, minPos: +pc.minPos || 1 }, ajustes: ok(r[2], []) };
    }
    async function mesDe(m, em, base) {
      var k = 'mes:' + m + ':' + em; if (m === N.d.mes) k += ':' + (N.d.__ev27 || (N.d.__ev27 = Math.random()));
      return ler(k, async function () {
        var d = m === N.d.mes ? N.d : await api('/api/nex/painel', { mes: m, email: N.quem || undefined });
        var r = await Promise.all([
          FB.db.collection('nexFechamentos').doc(m).get().then(function (s) { return s.exists ? s.data() : {}; }).catch(function () { return {}; }),
          FB.db.collection('nexCampanhas').where('mes', '==', m).get().then(docsDe).catch(function () { return []; }),
          m === N.d.mes ? Promise.resolve(N.d.extras || []) : (window.NXMETAS ? NXMETAS.ler(FB.db, m, em).then(function (doc) { return doc && doc.itens && doc.itens.length ? NXMETAS.medir(FB.db, m, { email: em, uid: N.quem ? '' : eu().uid }, d, doc.itens) : []; }).catch(function () { return []; }) : Promise.resolve([]))
        ]);
        return resumoMes({ mes: m, d: d, lanc: base.lanc, fechado: !!r[0].fechado, camp: r[1], extras: r[2], premCfg: base.premCfg, ajustes: base.ajustes });
      });
    }
    window.NEX_TABS.evo = async function (el) {
      var d = N.d; cabecalho('Minha evolução', N.quem ? 'Os últimos 12 meses desta pessoa: o realizado, a meta e quanto ganhou em cada mês.' : 'Os seus últimos 12 meses: o realizado, a meta e quanto você ganhou em cada mês.');
      if (d.todos && !N.quem) { el.innerHTML = barraTopo() + '<section class="card"><b style="font-size:16px">A evolução da equipe toda fica no NEX dono</b><p style="color:var(--muted);font-size:13.5px;margin:6px 0 14px">No NEX dono, em Evolução da equipe, você vê os 12 meses de todos juntos e de cada pessoa. Para ver como uma pessoa vê, abra a Visão da equipe e toque no nome dela.</p><a class="btn" href="nex-dono.html#evolucao">Abrir o NEX dono</a></section>'; return ligarTopo(el); }
      var meses = mesesAte(d.mes, 12), em = alvo();
      el.innerHTML = barraTopo() + progresso(0, 12); ligarTopo(el);
      var base = await comuns(em);
      var lista = await fila(meses.map(function (m) { return function () { return mesDe(m, em, base); }; }), 3, function (f, t) { if (N.tab === 'evo' && N.d === d && el.querySelector('.ev27-pg')) el.innerHTML = barraTopo() + progresso(f, t); ligarTopo(el); });
      lista = lista.map(function (x) { return x && !x.erro ? x : null; });
      if (N.tab !== 'evo' || N.d !== d || !document.querySelector('#corpo')) return;
      var pinta = function () {
        var b = blocoEvolucao(meses, lista, { cat: A.cat, tituloGanho: N.quem ? 'Quanto ganhou em cada mês' : 'Quanto você ganhou em cada mês' });
        var falta = lista.filter(function (x) { return !x; }).length;
        el.innerHTML = barraTopo() + cartoesTopo(meses, lista) + (falta ? '<div class="ev27-nt wa">' + ico('alerta', 16) + '<span>' + falta + ' mês(es) não vieram agora (aparecem como "sem dados"). Toque em Atualizar para tentar de novo.</span></div>' : '') + b.html +
          '<p class="nota">Os meses fechados mostram o que foi validado e pago, a mesma conta do Extrato. ' + (d.mes === mesAtual() ? 'O mês atual mostra o que já entrou até hoje e ainda pode mudar. ' : '') + 'Só você e a proprietária veem estes números.</p>';
        ligarTopo(el); b.ligar(el, function (v) { A.cat = v; pinta(); });
      };
      pinta();
    };
    // Atualizar: começa a leitura do zero
    var _carregar = carregar;
    carregar = function () { A.c = {}; return _carregar.apply(this, arguments); };
  }

  /* =====================================================================
     NEX DONO (nex-dono.html): Evolução da equipe, Retorno de cada pessoa e Quanto vou pagar
     ===================================================================== */
  function dono() {
    SV.ev27e = I.evo; SV.ev27r = I.retorno; SV.ev27p = I.previsao;
    var g0 = MENU.find(function (g) { return g[0] === 'MEU NEX'; });
    if (g0) {
      if (!g0[1].some(function (x) { return x[0] === 'previsao'; })) { var ifc = g0[1].findIndex(function (x) { return x[0] === 'fechar'; }); g0[1].splice(ifc >= 0 ? ifc + 1 : g0[1].length, 0, ['previsao', 'Quanto vou pagar', 'ev27p']); }
      if (!g0[1].some(function (x) { return x[0] === 'evolucao'; })) { var idp = g0[1].findIndex(function (x) { return x[0] === 'desemp'; }); if (idp < 0) idp = g0[1].findIndex(function (x) { return x[0] === 'geral'; }); g0[1].splice(idp + 1, 0, ['evolucao', 'Evolução da equipe', 'ev27e'], ['retorno', 'Retorno de cada pessoa', 'ev27r']); }
    }
    try { var hs = location.hash.replace('#', ''); if (['evolucao', 'retorno', 'previsao'].indexOf(hs) >= 0) D.view = hs; } catch (e) { }
    var E = { url: '', c: {}, sel: '', cat: 'todas', ver: 0 };
    async function conector() {
      if (E.url) return E.url; var u = '';
      try { var s = await FB.db.doc('plataforma/publico').get(); u = (s.exists && s.data().asaasUrl) || ''; } catch (e) { }
      if (!u) try { var s2 = await FB.db.doc('plataforma/asaas').get(); u = (s2.exists && s2.data().conector) || ''; } catch (e) { }
      E.url = String(u || '').replace(/\/+$/, ''); return E.url;
    }
    // guarda os meses que já passaram durante a sessão (o mês atual relê a cada 2 minutos)
    function guardado(k, fn, vivo) {
      var x = E.c[k]; if (x && (!vivo || Date.now() - x.em < 12e4)) return x.p;
      var p = fn().catch(function (e) { delete E.c[k]; throw e; }); E.c[k] = { p: p, em: Date.now() }; return p;
    }
    var painelDe = function (email, mes) {
      return guardado('pn|' + mes + '|' + email, async function () {
        var u = await conector(); if (!u) throw new Error('O conector do Asaas ainda não foi configurado no Painel do Dono.');
        var tk = await FB.auth.currentUser.getIdToken(), r = await fetch(u + '/api/nex/painel', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + tk }, body: JSON.stringify({ mes: mes, email: email }) });
        var j = await r.json().catch(function () { return {}; }); if (!r.ok) throw new Error(j.erro || 'Erro ' + r.status); return j;
      }, mes === NB.mesBR());
    };
    var porMes = function (nome, mes, q) { return guardado(nome + '|' + mes, function () { return q.get().then(docsDe); }, mes === NB.mesBR()).catch(function () { return []; }); };
    var premCfg = function () { var p = (D.fech && D.fech.regrasPagamento) || {}; return { faixas: (p.faixas || []).filter(function (f) { return +f.pts > 0 && +f.valor > 0; }).sort(function (a, b) { return a.pts - b.pts; }), pos: p.pos || {}, minPos: +p.minPos || 1 }; };
    var fechadoDe = function (m) { return !!(D.fech[m] && D.fech[m].fechado); };
    // contexto completo de uma pessoa num mês (o mesmo que o Extrato monta)
    async function ctxDe(email, mes) {
      var r = await Promise.all([
        painelDe(email, mes).then(function (d) { return { d: d }; }, function (e) { return { d: null, erro: e }; }),
        porMes('metas', mes, FB.db.collection('nexMetas').where('mes', '==', mes)),
        porMes('camp', mes, FB.db.collection('nexCampanhas').where('mes', '==', mes)),
        porMes('aj', mes, FB.db.collection('nexAjustes').where('mes', '==', mes))
      ]);
      var d = r[0].d, mt = r[1].find(function (x) { return low(x.email) === low(email); }), extras = [];
      if (mt && mt.itens && mt.itens.length && window.NXMETAS) { try { extras = await guardado('ex|' + mes + '|' + email, function () { return NXMETAS.medir(FB.db, mes, { email: email, uid: '' }, d, mt.itens); }, mes === NB.mesBR()); } catch (e) { extras = []; } }
      return { mes: mes, d: d, erro: r[0].erro, email: email, pessoa: pessoa(email), lanc: D.lanc.filter(function (l) { return low(l.email) === low(email); }), fechado: fechadoDe(mes), camp: r[2], extras: extras, premCfg: premCfg(), ajustes: r[3].filter(function (a) { return low(a.email) === low(email); }) };
    }
    // diárias do período de teste (dias com entrada no ponto a partir do início do teste, até o limite de dias)
    async function diariasDe(email, mes) {
      var c = cadDe(email) || {}, ini = c.inicioTeste, dias = +(D.cfg.diasTeste || 3), valor = +(D.cfg.diaria || 100);
      if (!ini) return { feitas: 0, previstas: 0, valor: valor, dias: [] };
      var fim = new Date(Date.parse(String(ini).slice(0, 10) + 'T12:00:00Z') + 45 * 864e5).toISOString().slice(0, 10);
      var bat = await guardado('pt|' + email + '|' + ini, function () { return FB.db.collection('nexPonto').where('dia', '>=', String(ini).slice(0, 10)).where('dia', '<=', fim).get().then(docsDe); }, true).catch(function () { return []; });
      var ds = NB.diasTeste(bat.filter(function (b) { return low(b.email) === low(email); }), String(ini).slice(0, 10), dias), noMes = ds.filter(function (x) { return x.slice(0, 7) === mes; }).length;
      var previstas = c.situacao === 'teste' && mes === NB.mesBR() ? Math.max(0, dias - ds.length) : 0;
      return { feitas: noMes, previstas: previstas, valor: valor, dias: ds };
    }
    var ativos = function () { return D.pessoas.filter(function (p) { return p.ativo !== false && (cadDe(p.email) || {}).situacao !== 'encerrado'; }); };
    var pessoasDoPeriodo = function (meses) { return D.pessoas.filter(function (p) { return (p.ativo !== false && (cadDe(p.email) || {}).situacao !== 'encerrado') || D.lanc.some(function (l) { return low(l.email) === low(p.email) && meses.indexOf(l.mes) >= 0; }); }); };
    var nomeDe = function (p) { return p.nome || p.email; };
    var av = function (p) { return '<span class="ev27-av" style="background:' + corDe(nomeDe(p)) + '">' + esc(ini(nomeDe(p))) + '</span>'; };
    var semConector = function (n) { return n ? '<div class="ev27-nt wa">' + ico('alerta', 16) + '<span>As comissões do conector não vieram para ' + n + ' pessoa(s) ou mês(es). Esses meses contam só o que está no NEX (produtos, campanhas e ajustes). Toque em Atualizar para tentar de novo.</span></div>' : ''; };
    var guarda = function (v) { return function () { return D.view === v && document.querySelector('#corpo'); }; };

    // Atualizar relê tudo
    var _rec = recarregar;
    recarregar = async function () { E.c = {}; return _rec.apply(this, arguments); };

    /* ----- Evolução da equipe (item 14) ----- */
    VIEWS.evolucao = function (el) {
      var meses = mesesAte(D.mes, 12), ps = pessoasDoPeriodo(meses), ver = ++E.ver, vivo = guarda('evolucao');
      cab('Evolução da equipe', 'Os 12 meses até ' + esc(mesNome(D.mes)) + ': o realizado contra a meta e quanto foi pago, da equipe toda e de cada pessoa.');
      if (!ps.length) { el.innerHTML = '<div class="ev27-vz">' + ico('pessoa', 22) + '<div><b>Ninguém na equipe ainda.</b><div class="ev27-sm">Cadastre as pessoas em Contratados e acessos.</div></div></div>'; return; }
      var tarefas = [], idx = [];
      ps.forEach(function (p) { meses.forEach(function (m) { idx.push([p.email, m]); tarefas.push(function () { return ctxDe(p.email, m).then(function (c) { var rm = resumoMes(c); rm.erro = !!c.erro; return rm; }); }); }); });
      el.innerHTML = progresso(0, tarefas.length, 'Lendo os 12 meses de ' + ps.length + ' pessoa(s)');
      fila(tarefas, 4, function (f, t) { if (vivo() && ver === E.ver) el.innerHTML = progresso(f, t, 'Lendo os 12 meses de ' + ps.length + ' pessoa(s)'); }).then(function (res) {
        if (!vivo() || ver !== E.ver) return;
        var M = {}; idx.forEach(function (x, i) { (M[x[0]] = M[x[0]] || {})[x[1]] = res[i]; });
        var erros = res.filter(function (r) { return !r || r.erro; }).length;
        var equipe = meses.map(function (m) {
          var rs_ = ps.map(function (p) { return M[p.email][m]; }).filter(Boolean); if (!rs_.length) return null;
          var comMeta = rs_.filter(function (r) { return r.pct != null; }), soma = function (k) { return rs_.reduce(function (s, r) { return s + (+r[k] || 0); }, 0); };
          var gr = {}; rs_.forEach(function (r) { Object.keys(r.grupos).forEach(function (k) { gr[k] = r2((gr[k] || 0) + r.grupos[k]); }); });
          return { mes: m, total: r2(soma('total')), grupos: gr, pct: comMeta.length ? comMeta.reduce(function (s, r) { return s + r.pct; }, 0) / comMeta.length : null, nBat: soma('nBat'), nMeta: soma('nMeta'), vendas: soma('vendas'), metas: [], semConector: rs_.some(function (r) { return r.semConector; }) };
        });
        var pinta = function () {
          var p = E.sel ? ps.find(function (x) { return x.email === E.sel; }) : null, lista = p ? meses.map(function (m) { return M[p.email][m]; }) : equipe;
          var b = blocoEvolucao(meses, lista, p ? { cat: E.cat, tituloGanho: 'Quanto ' + nomeDe(p) + ' ganhou em cada mês' } : { tituloGanho: 'Quanto a equipe custou em cada mês', subGanho: 'A soma dos extratos de todos: comissões, bônus, produtos validados, campanhas, prêmios e ajustes. O melhor mês fica em dourado.', rotGanho: 'Total da equipe' });
          var linhas = ps.map(function (q) {
            var serie = meses.map(function (m) { var r = M[q.email][m]; return r ? r.total : null; }), pcts = meses.map(function (m) { var r = M[q.email][m]; return r && r.pct != null ? r.pct : null; });
            var ok = serie.filter(function (v) { return v != null; }), melhor = -1, mv = -Infinity; serie.forEach(function (v, i) { if (v != null && v > mv && v > 0) { mv = v; melhor = i; } });
            var ultPct = pcts.filter(function (v) { return v != null; }).slice(-3), mPct = ultPct.length ? ultPct.reduce(function (s, v) { return s + v; }, 0) / ultPct.length : null;
            return { p: q, t: tendencia(serie), soma: ok.reduce(function (s, v) { return s + v; }, 0), media: ok.length ? ok.reduce(function (s, v) { return s + v; }, 0) / ok.length : 0, melhor: melhor, mv: mv, mPct: mPct, atual: serie[serie.length - 1] };
          }).sort(function (a, b) { return (b.t ? (b.t.p == null ? 999 : b.t.p) : -999) - (a.t ? (a.t.p == null ? 999 : a.t.p) : -999); });
          var cresc = linhas.filter(function (l) { return l.t && l.t.t === 'up'; }).length, caindo = linhas.filter(function (l) { return l.t && l.t.t === 'dn'; }).length;
          el.innerHTML = semConector(erros) +
            '<div class="ev27-f"><label>' + ico('pessoa', 15) + 'Ver<select class="sel" id="ev27sel" aria-label="De quem ver a evolução"><option value="">Equipe toda</option>' + ps.map(function (q) { return '<option value="' + esc(q.email) + '"' + (q.email === E.sel ? ' selected' : '') + '>' + esc(nomeDe(q)) + '</option>'; }).join('') + '</select></label><span class="sp"></span><span class="ev27-sm">' + cresc + ' crescendo · ' + caindo + ' caindo (últimos 3 meses contra os 3 anteriores)</span></div>' +
            cartoesTopo(meses, lista, p ? '' : 'pela equipe') + b.html +
            '<section class="ev27-cd"><h2>' + ico('pessoa', 18) + 'Quem está crescendo ou caindo</h2><p class="h">Compara a média do que cada um ganhou nos últimos 3 meses com os 3 meses antes. Toque na pessoa para ver os 12 meses dela.</p><div class="ev27-w"><table class="ev27-tb"><thead><tr><th>Pessoa</th><th>Tendência</th><th class="n">' + esc(mesNome(D.mes).split(' ')[0]) + '</th><th class="n">Média por mês</th><th class="n">% da meta (3 meses)</th><th>Melhor mês</th></tr></thead><tbody>' +
            linhas.map(function (l) { return '<tr data-ev27p="' + esc(l.p.email) + '"' + (l.p.email === E.sel ? ' class="sel"' : '') + '><td><div class="ev27-nm">' + av(l.p) + '<div><b>' + esc(nomeDe(l.p)) + '</b><span class="ev27-sm">' + esc(l.p.matricula || '') + '</span></div></div></td><td>' + tendTxt(l.t) + '</td><td class="n">' + (l.atual == null ? '—' : brl(l.atual)) + '</td><td class="n">' + brl(l.media) + '</td><td class="n">' + (l.mPct == null ? '—' : nm(l.mPct, 0) + '%') + '</td><td>' + (l.melhor >= 0 ? esc(mesLongo(meses[l.melhor])) + ' · ' + brl(l.mv) : '—') + '</td></tr>'; }).join('') + '</tbody></table></div></section>' +
            '<p class="un" style="margin:4px 0 0">A conta de cada mês é a mesma do Extrato no Fechamento. O mês em andamento ainda pode mudar. Só lê: nada é gravado.</p>';
          b.ligar(el, function (v) { E.cat = v; pinta(); });
          var s = el.querySelector('#ev27sel'); if (s) s.onchange = function () { E.sel = s.value; E.cat = 'todas'; pinta(); };
          el.querySelectorAll('[data-ev27p]').forEach(function (tr) { tr.onclick = function () { E.sel = tr.dataset.ev27p; E.cat = 'todas'; pinta(); scrollTo({ top: 0, behavior: 'smooth' }); }; });
        };
        pinta();
      });
    };

    /* ----- Retorno de cada pessoa (item 13) ----- */
    VIEWS.retorno = function (el) {
      var mes = D.mes, ps = pessoasDoPeriodo([mes]), ver = ++E.ver, vivo = guarda('retorno');
      cab('Retorno de cada pessoa', 'Quanto cada um custou em ' + esc(mesNome(mes)) + ' (o total do extrato mais as diárias do período de teste) contra as vendas e a receita que gerou.');
      if (!ps.length) { el.innerHTML = '<div class="ev27-vz">' + ico('pessoa', 22) + '<div><b>Ninguém na equipe neste mês.</b></div></div>'; return; }
      el.innerHTML = progresso(0, ps.length, 'Lendo o mês de cada pessoa');
      fila(ps.map(function (p) { return function () { return Promise.all([ctxDe(p.email, mes), diariasDe(p.email, mes)]).then(function (x) { var rm = resumoMes(x[0]); rm.erro = !!x[0].erro; return { p: p, rm: rm, dz: x[1] }; }); }; }), 4, function (f, t) { if (vivo() && ver === E.ver) el.innerHTML = progresso(f, t, 'Lendo o mês de cada pessoa'); }).then(function (res) {
        if (!vivo() || ver !== E.ver) return;
        var L = res.filter(Boolean).map(function (x) {
          var dia = r2(x.dz.feitas * x.dz.valor), custo = r2(x.rm.total + dia), rec = x.rm.receita;
          return { p: x.p, rm: x.rm, dia: dia, custo: custo, rec: rec, saldo: r2(rec - custo), ret: custo > 0 ? rec / custo : null, vende: x.rm.vendas > 0 || rec > 0, dz: x.dz };
        }).sort(function (a, b) { var v = function (x) { return !(x.rec > 0) ? -1 : x.ret == null ? 1e9 : x.ret; }; return v(b) - v(a) || b.rec - a.rec; });
        var tc = L.reduce(function (s, x) { return s + x.custo; }, 0), tr = L.reduce(function (s, x) { return s + x.rec; }, 0), tv = L.reduce(function (s, x) { return s + x.rm.vendas; }, 0), td = L.reduce(function (s, x) { return s + x.dia; }, 0);
        var melhor = L.filter(function (x) { return x.ret != null && x.rec > 0; })[0];
        var retTxt = function (x) { return !(x.rec > 0) ? '—' : x.ret == null ? 'sem custo' : nm(x.ret, 1) + 'x'; };
        el.innerHTML = semConector(res.filter(function (x) { return x && x.rm.erro; }).length) +
          '<div class="ev27-k"><div class="ev27-c"><small>' + ico('moeda', 14) + 'Custo da equipe</small><b>' + brl(tc) + '</b><span>' + (td ? brl(td) + ' de diárias do teste' : 'Comissões, bônus, produtos, campanhas e prêmios') + '</span></div>' +
          '<div class="ev27-c"><small>' + ico('retorno', 14) + 'Receita gerada</small><b>' + brl(tr) + '</b><span>' + tv + ' venda(s) no mês</span></div>' +
          '<div class="ev27-c' + (tr - tc < 0 ? ' bad' : '') + '"><small>' + ico('evo', 14) + 'Retorno da equipe</small><b>' + (tc > 0 ? nm(tr / tc, 1) + 'x' : '—') + '</b><span>' + (tc > 0 ? 'Cada R$ 1,00 pago trouxe ' + brl(tr / tc) + ' · saldo ' + brl(tr - tc) : 'Sem custo no mês') + '</span></div>' +
          '<div class="ev27-c dest"><small>' + ico('estrela', 14) + 'Maior retorno</small><b>' + (melhor ? esc(nomeDe(melhor.p)) : '—') + '</b><span>' + (melhor ? retTxt(melhor) + ' · ' + brl(melhor.rec) + ' de receita' : 'Ninguém com receita no mês') + '</span></div></div>' +
          '<section class="ev27-cd"><h2>' + ico('retorno', 18) + 'Pessoa por pessoa</h2><p class="h">Custo = o total do extrato do mês (o mesmo do Fechamento) + as diárias do período de teste trabalhadas no mês. Receita = o que os clientes das vendas da pessoa pagaram no mês (primeira mensalidade, mensalidades seguintes e serviços), pelo conector. Retorno = receita dividida pelo custo.</p>' +
          '<div class="ev27-w"><table class="ev27-tb"><thead><tr><th>Pessoa</th><th class="n">Comissão e bônus</th><th class="n">Diárias do teste</th><th class="n">Custo</th><th class="n">Vendas</th><th class="n">Receita gerada</th><th class="n">Retorno</th><th class="n">Saldo</th></tr></thead><tbody>' +
          L.map(function (x) {
            var sub = x.vende ? (x.rm.valorNovo ? brl(x.rm.valorNovo) + ' em vendas novas' : '') : (x.rm.atend ? nm(x.rm.atend, 0) + ' atendimento(s)' + (x.custo > 0 ? ' · ' + brl(x.custo / x.rm.atend) + ' cada' : '') : x.rm.vagas ? nm(x.rm.vagas, 0) + ' vaga(s) preenchida(s)' : 'Não vende: mede pelo atendimento');
            return '<tr><td><div class="ev27-nm">' + av(x.p) + '<div><b>' + esc(nomeDe(x.p)) + '</b><span class="ev27-sm">' + esc(sub) + '</span></div></div></td><td class="n">' + brl(x.rm.total) + '</td><td class="n">' + (x.dia ? brl(x.dia) + '<div class="ev27-sm">' + x.dz.feitas + ' dia(s)</div>' : '—') + '</td><td class="n"><b>' + brl(x.custo) + '</b></td><td class="n">' + x.rm.vendas + (x.rm.produtos ? '<div class="ev27-sm">' + x.rm.produtos + ' produto(s)</div>' : '') + '</td><td class="n">' + brl(x.rec) + '</td><td class="n"><b>' + retTxt(x) + '</b></td><td class="n" style="color:' + (x.saldo < 0 ? 'var(--bad)' : '#0B6B3E') + '">' + brl(x.saldo) + '</td></tr>';
          }).join('') + '<tr class="tt"><td>Equipe</td><td class="n">' + brl(tc - td) + '</td><td class="n">' + brl(td) + '</td><td class="n">' + brl(tc) + '</td><td class="n">' + tv + '</td><td class="n">' + brl(tr) + '</td><td class="n">' + (tc > 0 ? nm(tr / tc, 1) + 'x' : '—') + '</td><td class="n">' + brl(tr - tc) + '</td></tr></tbody></table></div></section>' +
          '<div class="ev27-nt">' + ico('info', 16) + '<span>Quem faz atendimento ou seleção quase não gera receita direta: compare essas pessoas pelo custo por atendimento ou por vaga, que aparece embaixo do nome. Os produtos lançados no NEX entram em Vendas, mas não em Receita, porque o NEX não guarda quanto o cliente pagou neles.</span></div>';
      });
    };

    /* ----- Quanto vou pagar este mês ----- */
    VIEWS.previsao = function (el) {
      var mes = D.mes, atual = mes === NB.mesBR(), ps = pessoasDoPeriodo([mes]), ver = ++E.ver, vivo = guarda('previsao'), teto = +(D.cfg.tetoPagamento || 0);
      cab('Quanto vou pagar', atual ? 'A previsão de tudo o que será pago no fim de ' + esc(mesNome(mes)) + ', no ritmo de hoje, para planejar o caixa.' : 'O que foi pago em ' + esc(mesNome(mes)) + '. A previsão no ritmo de hoje vale para o mês em andamento.');
      if (!ps.length) { el.innerHTML = '<div class="ev27-vz">' + ico('pessoa', 22) + '<div><b>Ninguém na equipe neste mês.</b></div></div>'; return; }
      el.innerHTML = progresso(0, ps.length, 'Calculando a previsão de cada pessoa');
      fila(ps.map(function (p) { return function () { return Promise.all([ctxDe(p.email, mes), diariasDe(p.email, mes)]).then(function (x) { var c = x[0]; c.diarias = x[1]; var pv = previsao(c); pv.erro = !!c.erro; return { p: p, pv: pv }; }); }; }), 4, function (f, t) { if (vivo() && ver === E.ver) el.innerHTML = progresso(f, t, 'Calculando a previsão de cada pessoa'); }).then(function (res) {
        if (!vivo() || ver !== E.ver) return;
        var L = res.filter(Boolean).sort(function (a, b) { return b.pv.previsto - a.pv.previsto; });
        var tA = r2(L.reduce(function (s, x) { return s + x.pv.atual; }, 0)), tP = r2(L.reduce(function (s, x) { return s + x.pv.previsto; }, 0));
        var G = {}; L.forEach(function (x) { Object.keys(x.pv.grupos).forEach(function (k) { G[k] = G[k] || { atual: 0, previsto: 0 }; G[k].atual = r2(G[k].atual + x.pv.grupos[k].atual); G[k].previsto = r2(G[k].previsto + x.pv.grupos[k].previsto); }); });
        var du = L.length ? L[0].pv.du : diasUteisMes(mes), passa = teto > 0 && tP > teto, base = Math.max(tP, teto, 1);
        var ordem = Object.keys(GR_PREV).concat(Object.keys(G).filter(function (k) { return !GR_PREV[k]; })).filter(function (k) { return G[k] && (G[k].atual || G[k].previsto); });
        el.innerHTML = semConector(L.filter(function (x) { return x.pv.erro; }).length) +
          (passa ? '<div class="ev27-nt bad">' + ico('alerta', 16) + '<span>No ritmo de hoje, o mês fecha em ' + brl(tP) + ', ' + brl(tP - teto) + ' acima do teto de ' + brl(teto) + '. Veja abaixo quem e o que puxa o valor para cima.</span></div>' : '') +
          '<div class="ev27-k"><div class="ev27-c"><small>' + ico('moeda', 14) + 'Já garantido até hoje</small><b>' + brl(tA) + '</b><span>O que já conta no extrato de todos</span></div>' +
          '<div class="ev27-c dest"><small>' + ico('previsao', 14) + (atual ? 'Previsão para o fim do mês' : 'Total do mês') + '</small><b>' + brl(atual ? tP : tA) + '</b><span>' + (atual ? 'Dia útil ' + du.pas + ' de ' + du.tot + ' · ' + brl(tP - tA) + ' ainda podem entrar' : 'Mês ' + (fechadoDe(mes) ? 'fechado' : 'passado, ainda não fechado')) + '</span></div>' +
          '<div class="ev27-c' + (passa ? ' bad' : '') + '"><small>' + ico('teto', 14) + 'Teto do mês</small><b>' + (teto > 0 ? brl(teto) : 'Sem teto') + '</b><span>' + (teto > 0 ? (passa ? 'Passa em ' + brl(tP - teto) : 'Sobram ' + brl(teto - (atual ? tP : tA))) : 'Defina um teto abaixo, se quiser') + '</span></div>' +
          '<div class="ev27-c"><small>' + ico('pessoa', 14) + 'Pessoas</small><b>' + L.length + '</b><span>Média de ' + brl(L.length ? (atual ? tP : tA) / L.length : 0) + ' por pessoa</span></div></div>' +
          '<section class="ev27-cd"><h2>' + ico('teto', 18) + 'Teto opcional</h2><p class="h">Um limite para o total do mês. Serve só de aviso: o NEX não corta nenhum pagamento. Só você vê.</p>' +
          '<div class="ev27-bar" role="img" aria-label="Garantido ' + brl(tA) + ', previsão ' + brl(tP) + (teto > 0 ? ', teto ' + brl(teto) : '') + '"><s class="pr" style="width:' + Math.min(100, tP / base * 100) + '%"></s><s class="at" style="width:' + Math.min(100, tA / base * 100) + '%"></s>' + (passa ? '<s class="ex" style="left:' + (teto / base * 100) + '%;width:' + ((tP - teto) / base * 100) + '%"></s>' : '') + '</div>' +
          '<div class="ev27-lg"><span><i style="background:#1A5CFF"></i>Garantido ' + brl(tA) + '</span><span><i style="background:#1A5CFF;opacity:.3"></i>Previsão ' + brl(tP) + '</span>' + (passa ? '<span><i style="background:#D93A3A"></i>Acima do teto</span>' : '') + '</div>' +
          '<div class="ev27-tt"><input class="inp" id="ev27teto" type="number" min="0" step="50" inputmode="decimal" placeholder="Sem teto" value="' + (teto > 0 ? teto : '') + '" aria-label="Teto do mês em reais"><button class="btn sm" id="ev27salva">Salvar teto</button>' + (teto > 0 ? '<button class="btn sec sm" id="ev27tira">Tirar o teto</button>' : '') + '</div></section>' +
          '<section class="ev27-cd"><h2>' + ico('moeda', 18) + 'Por tipo</h2><p class="h">' + (atual ? 'Vendas novas, vagas, produtos e campanhas seguem o ritmo dos dias úteis até hoje. As mensalidades seguintes ficam como estão. O bônus entra quando a meta bate no ritmo de hoje.' : 'O que cada tipo somou no mês.') + '</p><div class="ev27-w"><table class="ev27-tb"><thead><tr><th>Tipo</th><th class="n">Garantido</th>' + (atual ? '<th class="n">Previsão</th><th class="n">Pode entrar</th>' : '') + '</tr></thead><tbody>' +
          ordem.map(function (k) { return '<tr><td><span style="display:inline-block;width:10px;height:10px;border-radius:3px;background:' + grCor(k) + ';margin-right:8px"></span>' + esc(grRot(k)) + '</td><td class="n">' + brl(G[k].atual) + '</td>' + (atual ? '<td class="n"><b>' + brl(G[k].previsto) + '</b></td><td class="n">' + brl(G[k].previsto - G[k].atual) + '</td>' : '') + '</tr>'; }).join('') +
          '<tr class="tt"><td>Total</td><td class="n">' + brl(tA) + '</td>' + (atual ? '<td class="n">' + brl(tP) + '</td><td class="n">' + brl(tP - tA) + '</td>' : '') + '</tr></tbody></table></div></section>' +
          '<section class="ev27-cd"><h2>' + ico('pessoa', 18) + 'Por pessoa</h2><p class="h">' + (atual ? 'Do maior para o menor valor previsto.' : 'O total do extrato de cada pessoa.') + '</p><div class="ev27-w"><table class="ev27-tb"><thead><tr><th>Pessoa</th><th class="n">Garantido</th>' + (atual ? '<th class="n">Previsão</th>' : '') + '<th>O que mais pesa</th><th>PIX</th></tr></thead><tbody>' +
          L.map(function (x) {
            var gk = Object.keys(x.pv.grupos).filter(function (k) { return x.pv.grupos[k].previsto; }).sort(function (a, b) { return x.pv.grupos[b].previsto - x.pv.grupos[a].previsto; }).slice(0, 2).map(function (k) { return esc(grRot(k)) + ' ' + brl(x.pv.grupos[k][atual ? 'previsto' : 'atual']); }).join(' · ');
            return '<tr><td><div class="ev27-nm">' + av(x.p) + '<div><b>' + esc(nomeDe(x.p)) + '</b><span class="ev27-sm">' + esc(x.p.matricula || '') + ((cadDe(x.p.email) || {}).situacao === 'teste' ? ' · em teste' : '') + '</span></div></div></td><td class="n">' + brl(x.pv.atual) + '</td>' + (atual ? '<td class="n"><b>' + brl(x.pv.previsto) + '</b></td>' : '') + '<td class="ev27-sm">' + (gk || '—') + '</td><td class="ev27-sm">' + esc((cadDe(x.p.email) || {}).pix || '—') + '</td></tr>';
          }).join('') + '</tbody></table></div></section>' +
          '<p class="un" style="margin:4px 0 0">A conta parte do Extrato de cada pessoa (o mesmo do Fechamento). É uma estimativa: o que for recusado, estornado ou não validado até o fechamento sai do valor. O NEX não movimenta dinheiro.</p>';
        var salva = async function (v) {
          try { await FB.db.doc('nexConfig/geral').set({ tetoPagamento: v, atualizadoEm: agoraISO() }, { merge: true }); D.cfg.tetoPagamento = v; toast(v > 0 ? 'Teto salvo.' : 'Teto tirado.'); VIEWS.previsao(el); }
          catch (e) { toast(erroTxt(e), true); }
        };
        var bs = el.querySelector('#ev27salva'); if (bs) bs.onclick = function () { var v = Math.max(0, Math.round((+el.querySelector('#ev27teto').value || 0) * 100) / 100); salva(v); };
        var bt = el.querySelector('#ev27tira'); if (bt) bt.onclick = function () { salva(0); };
      });
    };

    // os arquivos do NEX dono podem carregar depois da 1ª pintura: redesenha se a tela aberta é uma destas
    try { if (document.querySelector('#root .app')) pintar(); } catch (e) { }
  }
})();
