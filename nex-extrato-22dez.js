/* =====================================================================
   NEX (22/12): extrato do mês, recibo de pagamento e contestações
   Um arquivo só, carregado no app da equipe (nex.html) e no NEX dono (nex-dono.html).
   1. Extrato do mês, item por item: comissões das vendas e vagas (conector), bônus das metas, produtos
      validados no NEX dono, campanhas, prêmios do ranking e ajustes; o que foi descontado aparece à parte.
      A conta é a mesma nos dois lugares (a pessoa vê a dela; a proprietária vê a de cada um no Fechamento).
   2. Recibo do mês (RPA ou recibo simples): a proprietária gera no Fechamento com o mês fechado, preenche
      as retenções quando houver (o NEX não calcula imposto) e envia; a pessoa assina no app (coleção nexRecibos).
   3. Contestações: a pessoa contesta qualquer linha do extrato (pedidosEquipe, acao 'comissao', as mesmas que
      já vinham da aba Comissões). No NEX dono, menu Contestados: aceitar corrige (valida o lançamento e/ou grava
      um ajuste em nexAjustes) ou recusar com resposta; a pessoa recebe um comunicado no NEX.
   Precisa das regras da pasta COLAR-TUDO-22-dez-v13 (nexAjustes e nexRecibos). Sem elas, o extrato aparece
   sem ajustes e o recibo avisa que falta colar as regras.
   Para voltar como era: tirar a linha <script src="nex-extrato-22dez.js"> do nex.html e do nex-dono.html.
   ===================================================================== */
(function () {
  'use strict';
  var DONO_PG = typeof VIEWS !== 'undefined' && typeof MENU !== 'undefined' && typeof D !== 'undefined';
  var APP_PG = !DONO_PG && typeof N !== 'undefined' && !!window.NEX_TABS;
  if (!DONO_PG && !APP_PG) return;
  var NB = window.NEXB; if (!NB) return;

  /* ---------- utilidades (próprias, para servir às duas páginas) ---------- */
  var esc2 = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var rs = function (v) { return (+v || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }); };
  var r2 = function (v) { return Math.round((+v || 0) * 100) / 100; };
  var mesTxt = function (m) { var p = String(m || '').split('-').map(Number); return p.length === 2 ? new Date(p[0], p[1] - 1, 15).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' }) : String(m || ''); };
  var dia = function (d) { if (!d) return ''; var s = String(d); if (/^\d{4}-\d{2}-\d{2}/.test(s)) return s.slice(8, 10) + '/' + s.slice(5, 7); var t = d.toDate ? d.toDate() : new Date(d); return isNaN(t) ? '' : t.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }); };
  var dataHora = function (d) { if (!d) return ''; var t = d.toDate ? d.toDate() : new Date(d); return isNaN(t) ? '' : t.toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }); };
  var perm = function (e) { return /permission|insufficient/i.test((e && (e.code || e.message)) || ''); };
  var docs = function (s) { return s.docs.map(function (d) { var o = d.data(); o.id = d.id; return o; }); };
  var agora = function () { return new Date().toISOString(); };
  var q1 = function (s, el) { return (el || document).querySelector(s); };
  var qa = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  var REGRAS_MSG = 'Falta colar as regras novas do Firestore (pasta COLAR-TUDO-22-dez-v13, item 2).';
  async function sha(t) { try { var b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)); return Array.prototype.map.call(new Uint8Array(b), function (x) { return x.toString(16).padStart(2, '0'); }).join(''); } catch (e) { return ''; } }
  var P = function (d) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>'; };
  var I = {
    extrato: P('<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>'),
    recibo: P('<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6M9 16h3"/>'),
    duvida: P('<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.7M12 17h.01"/>'),
    ok: P('<path d="M20 6 9 17l-5-5"/>'), x: P('<path d="M6 6l12 12M18 6 6 18"/>'), imprimir: P('<path d="M6 9V3h12v6M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="7"/>'),
    moeda: P('<circle cx="12" cy="12" r="9"/><path d="M12 7v10M15 9.5c0-1.4-1.3-2-3-2s-3 .8-3 2 1.3 1.8 3 2.2 3 1 3 2.3-1.3 2-3 2-3-.7-3-2"/>'),
    caneta: P('<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13 7l4 4"/>'), relogio: P('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
    alerta: P('<path d="M12 3 2 21h20z"/><path d="M12 10v5M12 18h.01"/>'), balao: P('<path d="M4 5h16v11H8l-4 4z"/><path d="M8 9h8M8 12h5"/>')
  };
  var ico = function (k, t) { return I[k].replace('<svg', '<svg width="' + (t || 18) + '" height="' + (t || 18) + '"'); };

  var css = document.createElement('style');
  css.textContent = [
    '.x22-hero{position:relative;overflow:hidden;border-radius:20px;padding:20px 22px;margin-bottom:16px;color:#fff;background:radial-gradient(120% 140% at 0% 0%,#1450E6 0%,#0F2557 45%,#0A1733 100%);box-shadow:0 10px 30px rgba(10,23,51,.18)}',
    '.x22-hero:after{content:"";position:absolute;left:22px;right:22px;top:0;height:1px;background:linear-gradient(90deg,transparent,rgba(201,164,92,.85),transparent)}',
    '.x22-hero h2{margin:0 0 4px;font-size:20px;color:#fff;letter-spacing:-.01em;display:flex;gap:8px;align-items:center}.x22-hero p{margin:0;color:rgba(235,241,255,.8);font-size:13.5px;line-height:1.5}',
    '.x22-nums{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px;margin-top:14px}.x22-nums div{background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.12);border-radius:14px;padding:10px 12px}',
    '.x22-nums small{display:block;font-size:11px;font-weight:700;letter-spacing:.08em;color:#BFD5FF;text-transform:uppercase}.x22-nums b{display:block;font-size:19px;margin-top:3px;color:#fff}.x22-nums .tot{background:rgba(201,164,92,.16);border-color:rgba(230,207,158,.5)}.x22-nums .tot small{color:#E6CF9E}',
    '.x22-acoes{display:flex;gap:8px;flex-wrap:wrap;margin-top:14px}.x22-acoes .btn{display:inline-flex;gap:6px;align-items:center}.x22-hero .btn.sec{background:rgba(255,255,255,.1);color:#fff;border:1px solid rgba(255,255,255,.25)}',
    '.x22-g{background:#fff;border:1px solid var(--line);border-radius:16px;margin-bottom:12px;overflow:hidden}.x22-gh{display:flex;gap:10px;align-items:center;padding:12px 16px;border-bottom:1px solid var(--line);background:#FAFBFE}',
    '.x22-gh b{flex:1;font-size:14.5px}.x22-gh span{font-weight:800;font-size:14.5px;white-space:nowrap}.x22-gh i{width:10px;height:10px;border-radius:50%;flex:none}',
    '.x22-l{display:flex;gap:12px;align-items:flex-start;padding:10px 16px;border-top:1px solid #F0F2F7;font-size:13.5px}.x22-l:first-of-type{border-top:0}.x22-l .t{flex:1;min-width:0}.x22-l .t small{display:block;color:var(--muted);font-size:12.5px;margin-top:1px}',
    '.x22-l .v{font-weight:700;white-space:nowrap;text-align:right}.x22-l .v.fora{color:var(--muted);text-decoration:line-through;font-weight:500}.x22-l .v.neg{color:var(--bad,#D93A3A)}.x22-l .d{color:var(--muted);font-size:12.5px;min-width:42px}',
    '.x22-s{display:inline-block;font-size:11px;font-weight:700;padding:2px 8px;border-radius:99px;margin-top:4px;background:#EEF0F6;color:var(--muted)}.x22-s.ok{background:#E3F6EC;color:#0B6B3E}.x22-s.wa{background:#FFF1DA;color:#9A5200}.x22-s.bad{background:#FDE8E8;color:#B42318}',
    '.x22-nota{display:flex;gap:9px;align-items:flex-start;background:#F3F7FF;border-radius:12px;padding:11px 13px;font-size:13px;color:#1E3A8A;margin:0 0 12px;line-height:1.5}.x22-nota svg{flex:none;margin-top:1px}.x22-nota.wa{background:#FFF7E8;color:#7A3E00}.x22-nota.ok{background:#E9FBF2;color:#0B5F38}',
    '.x22-ct{border:1px solid var(--line);border-radius:14px;padding:12px 14px;margin-bottom:10px;background:#fff}.x22-ct .h{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.x22-ct .h b{flex:1;min-width:180px}.x22-ct p{margin:6px 0 0;font-size:13px;color:#344054;white-space:pre-wrap}',
    '.x22-rec{white-space:pre-wrap;font-family:Georgia,serif;font-size:13.5px;line-height:1.6;background:#FBFCFE;border:1px solid var(--line);border-radius:14px;padding:16px;max-height:52vh;overflow:auto}',
    '.x22-ass{border:1px dashed #9FB1DA;border-radius:14px;background:#fff;touch-action:none;width:100%;height:150px;display:block}',
    '.x22-f{display:flex;flex-direction:column;gap:5px;font-size:12.5px;font-weight:600;color:var(--muted)}.x22-fg{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}.x22-fg .w{grid-column:1/-1}@media(max-width:700px){.x22-fg{grid-template-columns:1fr}}',
    '.x22-tot{display:flex;justify-content:space-between;align-items:baseline;padding:12px 14px;border-radius:12px;background:#EEF3FF;margin-top:10px}.x22-tot span{font-size:13px;font-weight:600;color:#1E3A8A}.x22-tot b{font-size:20px}',
    '.x22-tb{width:100%;border-collapse:collapse;font-size:13.5px}.x22-tb th{background:#F7F9FD;text-align:left;font-size:11.5px;letter-spacing:.04em;text-transform:uppercase;color:var(--muted);font-weight:700;padding:10px 12px;white-space:nowrap}.x22-tb td{padding:10px 12px;border-top:1px solid var(--line);vertical-align:top}.x22-tb .n{text-align:right;white-space:nowrap}',
    '.x22-wrap{overflow:auto;border:1px solid var(--line);border-radius:12px;background:#fff}',
    '.x22-seg{display:inline-flex;background:#E8EDF8;border-radius:11px;padding:3px;gap:2px;flex-wrap:wrap;margin-bottom:14px}.x22-seg button{all:unset;cursor:pointer;padding:7px 12px;border-radius:9px;font-size:13px;font-weight:600;color:var(--muted)}.x22-seg button.on{background:#fff;color:var(--navy,#0A1733);box-shadow:0 1px 2px rgba(16,24,40,.1)}',
    '[data-theme="dark"] .x22-g,[data-theme="dark"] .x22-ct,[data-theme="dark"] .x22-wrap{background:#101B33}'
  ].join('\n');
  document.head.appendChild(css);

  /* ---------- a conta do mês (igual nas duas páginas) ---------- */
  var GRUPOS = {
    comissao: ['Comissões das vendas e vagas', '#1A5CFF'], bonus: ['Bônus das metas', '#B54708'], produto: ['Produtos do NEX', '#0E9F5B'],
    campanha: ['Campanhas', '#7A5AF8'], premio: ['Prêmios do ranking', '#C9A45C'], ajuste: ['Ajustes', '#0891B2'], desconto: ['Descontados (não entram no total)', '#D93A3A']
  };
  var ORDEM = ['comissao', 'bonus', 'produto', 'campanha', 'premio', 'ajuste', 'desconto'];
  function vendaNova(x, g) { g = g || {}; if (x.nova === true || x.parcela === 1) return true; if (x.nova === false || +x.parcela > 1) return false; return !(+g.pctRec && +g.pct1 !== +g.pctRec && x.pct != null && +x.pct === +g.pctRec); }
  function cpFeito(c, d, lanc) {
    if (c.fonte === 'produto') return (lanc || []).filter(function (l) { var x = String(l.criadoEm || '').slice(0, 10); return l.produtoId === c.produtoId && l.status === 'validado' && x >= c.inicio && x <= c.fim; }).length;
    if (!d) return null; var g = d.regras || {}, r = d.resumo || {}, its = (d.itens || []).filter(function (x) { var y = String(x.data || '').slice(0, 10); return x.status !== 'estornada' && y >= c.inicio && y <= c.fim; });
    if (c.fonte === 'vagas') return Math.min(its.filter(function (x) { return x.tipo === 'vaga'; }).length, +r.vagas || Infinity);
    if (c.fonte === 'recrut') return its.filter(function (x) { return x.tipo === 'rs' && vendaNova(x, g); }).length;
    if (c.fonte === 'valor') return its.filter(function (x) { return (x.tipo === 'venda' || x.tipo === 'rs') && vendaNova(x, g); }).reduce(function (s, x) { return s + (+x.base || 0); }, 0);
    return Math.min(its.filter(function (x) { return x.tipo === 'venda' && vendaNova(x, g); }).length, r.vendas != null ? +r.vendas : Infinity);
  }
  function cpGanho(c, v) {
    if (v == null) return 0;
    if (c.tipoPremio === 'CADA') { var n = +c.cada || 0, pg = n > 0 ? Math.floor(v / n) : 0, teto = +c.teto > 0 ? +c.teto : Infinity; return Math.min(pg * (+c.valorCada || 0), teto); }
    return v >= (+c.alvo || 0) && +c.alvo > 0 ? (+c.premio || 0) : 0;
  }
  function premioDe(d, cfg) {
    if (!cfg || !d) return null; var rk = d.ranking || [], i = rk.findIndex(function (x) { return x.eu; }); if (i < 0) return null;
    var pts = +rk[i].pts || 0, pos = 1 + rk.filter(function (x) { return (+x.pts || 0) > pts; }).length;
    var fx = (cfg.faixas || []).filter(function (f) { return pts >= +f.pts; }).pop(), vp = pts >= (+cfg.minPos || 1) && pos <= 3 ? +((cfg.pos || {})[pos] || 0) : 0;
    return { pts: pts, pos: pos, faixa: fx ? +fx.valor : 0, fxPts: fx ? +fx.pts : 0, posValor: vp };
  }
  // x: { mes, d (painel do conector da pessoa), lanc (lançamentos da pessoa), fechado, camp, extras, premCfg, ajustes }
  function calcular(x) {
    var L = [], d = x.d, r = (d && d.resumo) || {}, mes = x.mes;
    var add = function (g, o) { L.push(Object.assign({ grupo: g, conta: true, valor: 0 }, o)); };
    // 1. comissões do conector (vendas de planos, Recrutamento e vagas)
    var soma = 0;
    ((d && d.itens) || []).forEach(function (it, k) {
      var v = r2(it.valor), est = it.status === 'estornada', gar = it.status === 'garantia', esp = !!r.travada && !est;
      var sit = est ? ['Estornada', 'bad'] : esp ? ['Aguardando a meta', 'wa'] : gar ? ['Em garantia' + (it.garantiaAte ? ' até ' + dia(it.garantiaAte) : ''), 'wa'] : r.pago ? ['Paga', 'ok'] : ['Aprovada', 'ok'];
      var conta = !est && !esp && !gar; if (conta) soma += v;
      add(est ? 'desconto' : 'comissao', { id: 'c' + k, data: it.data, desc: it.oque || 'Comissão', sub: [it.cliente, it.pct ? it.pct + '% de ' + rs(it.base) : it.candidato || ''].filter(Boolean).join(' · '), valor: v, conta: conta, sit: sit, ref: { tipo: 'comissao', k: [it.tipo, String(it.data || '').slice(0, 10), it.cliente, it.valor].join('|') } });
    });
    if (d) {
      var bon = r2(r.bonus), totSrv = r.total != null ? r2(+r.total - bon) : null;
      if (totSrv != null && Math.abs(totSrv - r2(soma)) > 0.009) add('comissao', { id: 'cdif', desc: 'Acerto do sistema de comissões', sub: 'Diferença entre os itens e o total que o sistema de comissões calculou para o mês', valor: r2(totSrv - soma), sit: ['Conforme o sistema', 'mu'] });
      if (bon > 0) add('bonus', { id: 'bmes', desc: 'Bônus das metas do mês', sub: 'Vendas de planos, vagas e atendimento', valor: bon, sit: ['Meta batida', 'ok'] });
    }
    // 2. metas extras e metas por produto com bônus
    (x.extras || []).forEach(function (e) {
      var bat = e.alvo > 0 && e.real >= e.alvo && (!e.notaMin || (e.media != null && e.media >= e.notaMin));
      if (bat && +e.bonus > 0) add('bonus', { id: 'x' + e.id, desc: 'Meta: ' + (e.nome || 'meta do mês'), sub: 'Feito ' + (+e.real || 0).toLocaleString('pt-BR') + ' de ' + (+e.alvo).toLocaleString('pt-BR'), valor: r2(e.bonus), sit: ['Meta batida', 'ok'] });
    });
    // 3. produtos lançados no NEX
    (x.lanc || []).filter(function (l) { return l.mes === mes; }).forEach(function (l) {
      var s = NB.situacao(l, x.fechado), v = r2(l.valor), sub = [l.cliente, NB.SISTEMAS[l.sistema] || ''].filter(Boolean).join(' · ');
      var ref = { tipo: 'lanc', id: l.id };
      if (s === 'validado') add('produto', { id: 'l' + l.id, data: l.criadoEm, desc: l.produtoNome || 'Produto', sub: sub, valor: v, sit: ['Validado', 'ok'], ref: ref });
      else if (s === 'pendente') add('produto', { id: 'l' + l.id, data: l.criadoEm, desc: l.produtoNome || 'Produto', sub: sub, valor: v, conta: false, sit: ['Aguardando validação', 'wa'], ref: ref });
      else add('desconto', { id: 'l' + l.id, data: l.criadoEm, desc: l.produtoNome || 'Produto', sub: sub + (l.motivo ? ' · Motivo: ' + l.motivo : ''), valor: v, conta: false, sit: [s === 'recusado' ? 'Recusado' : 'Não validado no fechamento', 'bad'], ref: ref });
    });
    // 4. campanhas
    (x.camp || []).forEach(function (c) {
      var h = NB.hojeBR(); if (c.cancelada || h < c.inicio) return;
      var g = cpGanho(c, cpFeito(c, d, x.lanc)); if (g > 0) add('campanha', { id: 'p' + c.id, desc: c.nome, sub: 'De ' + dia(c.inicio) + ' a ' + dia(c.fim) + (h > c.fim ? ' · encerrada' : ' · em andamento'), valor: r2(g), sit: h > c.fim ? ['Ganhou', 'ok'] : ['Até agora', 'wa'] });
    });
    // 5. prêmios do ranking
    var pr = premioDe(d, x.premCfg);
    if (pr && pr.faixa > 0) add('premio', { id: 'rf', desc: 'Prêmio por pontos', sub: pr.pts.toLocaleString('pt-BR') + ' pontos (faixa de ' + pr.fxPts.toLocaleString('pt-BR') + ')', valor: r2(pr.faixa), sit: ['Faixa alcançada', 'ok'] });
    if (pr && pr.posValor > 0) add('premio', { id: 'rp', desc: 'Prêmio pela posição no ranking', sub: pr.pos + 'º lugar', valor: r2(pr.posValor), sit: ['Posição', 'ok'] });
    // 6. ajustes (contestações aceitas e correções da proprietária)
    (x.ajustes || []).filter(function (a) { return a.mes === mes && !a.cancelado; }).forEach(function (a) { add('ajuste', { id: 'a' + a.id, data: a.criadoEm, desc: a.motivo || 'Ajuste', sub: a.contestacaoId ? 'Contestação aceita' : 'Correção da proprietária', valor: r2(a.valor), sit: [+a.valor < 0 ? 'Desconto' : 'Acréscimo', +a.valor < 0 ? 'bad' : 'ok'] }); });
    // 7. extensões (27/12: acelerador de comissão) — cada uma acrescenta linhas com add(grupo, linha)
    (window.NEXEXT_PLUGINS || []).forEach(function (f) { try { f(x, add); } catch (e) { console.error(e); } });
    var grupos = {}; ORDEM.forEach(function (g) { grupos[g] = { linhas: [], total: 0 }; });
    L.forEach(function (l) { grupos[l.grupo].linhas.push(l); if (l.conta) grupos[l.grupo].total = r2(grupos[l.grupo].total + l.valor); });
    var total = r2(L.reduce(function (s, l) { return s + (l.conta ? l.valor : 0); }, 0));
    var prev = r2(L.filter(function (l) { return !l.conta && l.grupo !== 'desconto' && l.grupo !== 'comissao'; }).reduce(function (s, l) { return s + l.valor; }, 0));
    var desc = r2(grupos.desconto.linhas.reduce(function (s, l) { return s + l.valor; }, 0));
    return { mes: mes, linhas: L, grupos: grupos, total: total, aguardando: prev, descontado: desc, travada: !!r.travada, pagoCom: r.pago || null, semConector: !d };
  }
  function conteudo(ext, email) { return JSON.stringify({ mes: ext.mes, email: email, l: ext.linhas.map(function (l) { return [l.grupo, l.id, l.desc, l.valor, l.conta]; }), t: ext.total }); }

  /* ---------- desenho do extrato (HTML) ---------- */
  function htmlGrupos(ext, op) {
    op = op || {};
    return ORDEM.filter(function (g) { return ext.grupos[g].linhas.length; }).map(function (g) {
      var G = ext.grupos[g], nm = GRUPOS[g];
      return '<section class="x22-g" data-grupo="' + g + '"><div class="x22-gh"><i style="background:' + nm[1] + '"></i><b>' + esc2(nm[0]) + '</b><span>' + (g === 'desconto' ? rs(ext.descontado) : rs(G.total)) + '</span></div>' +
        G.linhas.map(function (l) {
          var cls = !l.conta ? 'fora' : l.valor < 0 ? 'neg' : '';
          return '<div class="x22-l" data-linha="' + esc2(l.id) + '"><span class="d">' + esc2(dia(l.data)) + '</span><div class="t"><b>' + esc2(l.desc) + '</b>' + (l.sub ? '<small>' + esc2(l.sub) + '</small>' : '') + (l.sit ? '<span class="x22-s ' + l.sit[1] + '">' + esc2(l.sit[0]) + '</span>' : '') + '</div><span class="v ' + cls + '">' + rs(l.valor) + '</span>' +
            (op.contestar ? '<button type="button" class="btn sec sm" data-x22ct="' + esc2(l.id) + '" aria-label="Contestar ' + esc2(l.desc) + '" title="Contestar este valor" style="padding:5px 8px">' + ico('duvida', 15) + '</button>' : '') + '</div>';
        }).join('') + '</section>';
    }).join('') || '<div class="card" style="text-align:center;color:var(--muted);padding:26px">Nada no extrato de ' + esc2(mesTxt(ext.mes)) + ' ainda.</div>';
  }
  function htmlHero(ext, titulo, sub, acoes) {
    return '<div class="x22-hero"><h2>' + ico('extrato', 20) + esc2(titulo) + '</h2><p>' + sub + '</p><div class="x22-nums">' +
      '<div class="tot"><small>Total do mês</small><b data-x22tot>' + rs(ext.total) + '</b></div>' +
      '<div><small>Comissões</small><b>' + rs(ext.grupos.comissao.total) + '</b></div>' +
      '<div><small>Produtos validados</small><b>' + rs(ext.grupos.produto.total) + '</b></div>' +
      '<div><small>Bônus, campanhas e prêmios</small><b>' + rs(ext.grupos.bonus.total + ext.grupos.campanha.total + ext.grupos.premio.total) + '</b></div>' +
      (ext.grupos.ajuste.linhas.length ? '<div><small>Ajustes</small><b>' + rs(ext.grupos.ajuste.total) + '</b></div>' : '') +
      (ext.aguardando ? '<div><small>Aguardando validação</small><b>' + rs(ext.aguardando) + '</b></div>' : '') +
      '</div>' + (acoes ? '<div class="x22-acoes">' + acoes + '</div>' : '') + '</div>';
  }
  // extrato para imprimir ou salvar em PDF
  async function imprimirExtrato(ext, p) {
    var h = await sha(conteudo(ext, p.email));
    var linhas = ORDEM.filter(function (g) { return ext.grupos[g].linhas.length; }).map(function (g) {
      return '<tr class="g"><td colspan="4">' + esc2(GRUPOS[g][0]) + '</td><td class="n">' + rs(g === 'desconto' ? ext.descontado : ext.grupos[g].total) + '</td></tr>' + ext.grupos[g].linhas.map(function (l) { return '<tr><td>' + esc2(dia(l.data)) + '</td><td>' + esc2(l.desc) + '</td><td>' + esc2(l.sub || '') + '</td><td>' + esc2(l.sit ? l.sit[0] : '') + '</td><td class="n' + (l.conta ? '' : ' f') + '">' + rs(l.valor) + '</td></tr>'; }).join('');
    }).join('');
    var html = '<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>Extrato ' + esc2(mesTxt(ext.mes)) + ' - ' + esc2(p.nome) + '</title><style>@page{size:A4;margin:14mm}body{font-family:Arial,Helvetica,sans-serif;color:#0A1733;font-size:12px;margin:24px}h1{font-size:18px;margin:0}' +
      '.cab{display:flex;justify-content:space-between;gap:12px;border-bottom:3px solid #0A1733;padding-bottom:10px;margin-bottom:12px}table{width:100%;border-collapse:collapse}td,th{border:1px solid #D5DBEA;padding:5px 7px;text-align:left;vertical-align:top}th{background:#EEF3FB}.n{text-align:right;white-space:nowrap}.f{color:#8A94A8;text-decoration:line-through}tr.g td{background:#F4F6FB;font-weight:700}' +
      '.tot{margin-top:12px;border:2px solid #0A1733;border-radius:8px;padding:10px;display:flex;justify-content:space-between;font-size:15px}.rod{margin-top:16px;font-size:10px;color:#5B6B8C;word-break:break-all}</style></head><body>' +
      '<div class="cab"><div><h1>Extrato do mês</h1><div>' + esc2(mesTxt(ext.mes)) + '</div></div><div style="text-align:right"><b>NEXUM</b><br>Equipe NEXUM · NEX</div></div>' +
      '<table><tr><th style="width:28%">Contratado(a)</th><td>' + esc2(p.nome) + '</td></tr>' + (p.matricula ? '<tr><th>Matrícula</th><td>' + esc2(p.matricula) + '</td></tr>' : '') + '</table><br>' +
      '<table><thead><tr><th style="width:9%">Data</th><th>Item</th><th>Detalhe</th><th style="width:16%">Situação</th><th class="n" style="width:13%">Valor</th></tr></thead><tbody>' + (linhas || '<tr><td colspan="5">Nada no extrato.</td></tr>') + '</tbody></table>' +
      '<div class="tot"><span>Total do mês</span><b>' + rs(ext.total) + '</b></div>' + (ext.aguardando ? '<p>Aguardando validação: ' + rs(ext.aguardando) + ' (entra no total só se for validado).</p>' : '') +
      '<p>Valores riscados não entram no total. O pagamento é feito por PIX, conforme o contrato de prestação de serviços.</p>' +
      '<div class="rod">Código de conferência (SHA-256): ' + esc2(h || 'indisponível') + '<br>Emitido em ' + esc2(new Date().toLocaleString('pt-BR')) + '.</div><script>window.onload=function(){setTimeout(function(){window.print()},350)}<\/script></body></html>';
    abrirHtml(html);
  }
  function abrirHtml(html) {
    try { var u = URL.createObjectURL(new Blob([html], { type: 'text/html;charset=utf-8' })), a = document.createElement('a'); a.href = u; a.target = '_blank'; a.rel = 'noopener'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 180000); }
    catch (e) { toast('Não foi possível abrir. Permita janelas do navegador.', true); }
  }

  /* ---------- recibo: texto ---------- */
  var UN = ['', 'um', 'dois', 'três', 'quatro', 'cinco', 'seis', 'sete', 'oito', 'nove', 'dez', 'onze', 'doze', 'treze', 'quatorze', 'quinze', 'dezesseis', 'dezessete', 'dezoito', 'dezenove'];
  var DZ = ['', '', 'vinte', 'trinta', 'quarenta', 'cinquenta', 'sessenta', 'setenta', 'oitenta', 'noventa'];
  var CT = ['', 'cento', 'duzentos', 'trezentos', 'quatrocentos', 'quinhentos', 'seiscentos', 'setecentos', 'oitocentos', 'novecentos'];
  function ate999(n) { if (n === 100) return 'cem'; var c = Math.floor(n / 100), r = n % 100, p = []; if (c) p.push(CT[c]); if (r) p.push(r < 20 ? UN[r] : DZ[Math.floor(r / 10)] + (r % 10 ? ' e ' + UN[r % 10] : '')); return p.join(' e '); }
  function inteiro(n) {
    if (!n) return 'zero'; var mi = Math.floor(n / 1e6), mil = Math.floor(n % 1e6 / 1000), r = n % 1000, p = [];
    if (mi) p.push(mi === 1 ? 'um milhão' : ate999(mi) + ' milhões'); if (mil) p.push(mil === 1 ? 'mil' : ate999(mil) + ' mil'); if (r) p.push(ate999(r));
    if (p.length > 1 && r && (r < 100 || r % 100 === 0)) return p.slice(0, -1).join(' ') + ' e ' + p[p.length - 1]; return p.join(' ');
  }
  function extenso(v) {
    v = Math.round(Math.abs(+v || 0) * 100); var re = Math.floor(v / 100), ce = v % 100, t = [];
    if (re) t.push(inteiro(re) + (re === 1 ? ' real' : (re % 1e6 === 0 ? ' de reais' : ' reais'))); if (ce) t.push(inteiro(ce) + (ce === 1 ? ' centavo' : ' centavos'));
    return t.join(' e ') || 'zero real';
  }
  function textoRecibo(o) {
    var rpa = o.tipo !== 'simples', ds = o.descontos || {}, linhaD = function (n, v) { return +v ? '   - ' + n + ': ' + rs(v) + '\n' : ''; };
    var descTxt = linhaD('INSS (contribuinte individual)', ds.inss) + linhaD('IRRF', ds.irrf) + linhaD('ISS', ds.iss) + linhaD(ds.outrosDesc || 'Outros descontos', ds.outros);
    return (rpa ? 'RECIBO DE PAGAMENTO A AUTÔNOMO (RPA)' : 'RECIBO DE PAGAMENTO') + '\nNº ' + o.numero + '\n\n' +
      'CONTRATANTE (fonte pagadora): ' + o.contratante.razao + ', CNPJ ' + o.contratante.cnpj + (o.contratante.endereco ? ', com sede em ' + o.contratante.endereco : '') + '.\n\n' +
      'CONTRATADO(A) (prestador de serviço autônomo): ' + o.nome + ', CPF ' + (o.cpf || '[CPF]') + (o.matricula ? ', matrícula ' + o.matricula : '') + (o.endereco ? ', residente em ' + o.endereco : '') + '.\n\n' +
      'REFERÊNCIA: serviços autônomos prestados em ' + mesTxt(o.mes) + ', conforme o contrato de prestação de serviços e o extrato do mês no NEX (código do extrato ' + String(o.hashExtrato || '').slice(0, 16) + ').\n\n' +
      'DISCRIMINAÇÃO\n' + o.itens.map(function (i) { return '   - ' + i.rotulo + ': ' + rs(i.valor); }).join('\n') + '\n\n' +
      'VALOR BRUTO: ' + rs(o.bruto) + '\n' + (descTxt ? 'DESCONTOS E RETENÇÕES\n' + descTxt : 'DESCONTOS E RETENÇÕES: não há.\n') +
      'VALOR LÍQUIDO: ' + rs(o.liquido) + ' (' + extenso(o.liquido) + ').\n\n' +
      'FORMA DE PAGAMENTO: PIX' + (o.pix ? ', chave ' + o.pix : '') + '.\n\n' +
      'Declaro que recebi da CONTRATANTE a importância líquida acima, referente aos serviços descritos, prestados com autonomia e sem vínculo empregatício, dando quitação deste valor.' + (o.obs ? '\n\nObservação: ' + o.obs : '') + '\n\n' +
      'ASSINATURA ELETRÔNICA\nEste recibo é assinado eletronicamente no NEX, com o registro do nome, da data e da hora da assinatura, nos termos da Medida Provisória nº 2.200-2/2001 (art. 10, § 2º) e da Lei nº 14.063/2020.';
  }
  function imprimirRecibo(rc) {
    var a = rc.assinatura || {}, ass = rc.status === 'assinado';
    abrirHtml('<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><title>Recibo ' + esc2(mesTxt(rc.mes)) + '</title><style>body{font-family:Georgia,serif;max-width:760px;margin:30px auto;padding:0 20px;line-height:1.6;font-size:14px}pre{white-space:pre-wrap;font-family:inherit}img{max-height:90px}.c{font-size:12px;color:#5B6B8C;word-break:break-all}</style></head><body><pre>' + esc2(rc.texto) + '</pre>' +
      (ass ? (a.imagem && /^data:image\/png;base64,/.test(a.imagem) ? '<img src="' + a.imagem + '" alt="Assinatura">' : '') + '<p>Assinado eletronicamente por <b>' + esc2(a.nome) + '</b> em ' + esc2(dataHora(a.em)) + '.</p>' : '<p><b>Aguardando a assinatura do(a) contratado(a) no NEX.</b></p>') +
      '<p class="c">Código do documento (SHA-256): ' + esc2(rc.hash || '') + '</p><script>setTimeout(function(){print()},300)<\/script></body></html>');
  }
  window.NEXEXT = { calcular: calcular, GRUPOS: GRUPOS, extenso: extenso, textoRecibo: textoRecibo, premioDe: premioDe, cpFeito: cpFeito, cpGanho: cpGanho };

  if (APP_PG) app(); else dono();

  /* =====================================================================
     APP DA EQUIPE (nex.html): aba "Extrato e recibo"
     ===================================================================== */
  function app() {
    var A = { c: {} };
    IC.x22 = I.extrato;
    var pos = ABAS.findIndex(function (a) { return a[0] === 'com'; });
    if (!ABAS.some(function (a) { return a[0] === 'extrato'; })) ABAS.splice(pos >= 0 ? pos + 1 : ABAS.length, 0, ['extrato', 'Extrato e recibo', 'x22']);
    try { if (sessionStorage.getItem('nex:aba') === 'extrato') N.tab = 'extrato'; } catch (e) { }
    // no menu do computador, o Extrato fica no grupo do mês, logo depois de Comissões
    var _casca = casca;
    casca = function () { var r = _casca.apply(this, arguments); try { var b = q1('.side [data-ab2="extrato"]'), c = q1('.side [data-ab2="com"]'); if (b && c && c.nextElementSibling !== b) c.after(b); } catch (e) { } return r; };
    var eu = function () { var u = FB.auth.currentUser; return { uid: u ? u.uid : '', email: String((u && u.email) || '').toLowerCase() }; };
    var alvoEmail = function () { return String(N.quem || eu().email).toLowerCase(); };
    async function ler(k, fn) { if (k in A.c) return A.c[k]; try { A.c[k] = await fn(); } catch (e) { A.c[k] = { erro: e }; } return A.c[k]; }
    var limpar = function () { A.c = {}; };
    async function dados(d) {
      var em = alvoEmail(), mes = d.mes;
      var r = await Promise.all([
        ler('lanc:' + em, async function () { return docs(await FB.db.collection('nexLancamentos').where('email', '==', em).get()); }),
        ler('fech:' + mes, async function () { var s = await FB.db.collection('nexFechamentos').doc(mes).get(); return s.exists ? s.data() : {}; }),
        ler('camp:' + mes, async function () { return docs(await FB.db.collection('nexCampanhas').where('mes', '==', mes).get()); }),
        ler('prem', async function () { var s = await FB.db.collection('nexFechamentos').doc('regrasPagamento').get(); return s.exists ? s.data() : {}; }),
        ler('aj:' + em, async function () { return docs(await FB.db.collection('nexAjustes').where('email', '==', em).get()); }),
        ler('rec:' + em, async function () { return docs(await FB.db.collection('nexRecibos').where('email', '==', em).get()); }),
        ler('pg:' + mes + em, async function () { var s = await FB.db.collection('nexPagos').doc(mes + '_' + NB.ch(em)).get(); return s.exists ? s.data() : null; }),
        N.quem ? Promise.resolve([]) : ler('ct', async function () { return docs(await FB.db.collection('pedidosEquipe').where('porUid', '==', eu().uid).get()).filter(function (o) { return o.acao === 'comissao'; }); })
      ]);
      var ok = function (v, pad) { return v && v.erro ? pad : v; };
      var pc = ok(r[3], {}) || {};
      return {
        lanc: ok(r[0], []), fechado: !!(ok(r[1], {}) || {}).fechado, camp: ok(r[2], []), premCfg: { faixas: (pc.faixas || []).filter(function (f) { return +f.pts > 0 && +f.valor > 0; }).sort(function (a, b) { return a.pts - b.pts; }), pos: pc.pos || {}, minPos: +pc.minPos || 1 },
        ajustes: ok(r[4], []), recibos: ok(r[5], []).filter(function (x) { return x.mes === mes && x.status !== 'cancelado'; }).sort(function (a, b) { return String(b.criadoEm || '').localeCompare(String(a.criadoEm || '')); }),
        pago: ok(r[6], null), contest: ok(r[7], []).filter(function (o) { return !o.mes || o.mes === mes; }).sort(function (a, b) { return String(b.em).localeCompare(String(a.em)); }),
        semRegras: !!((r[4] && r[4].erro && perm(r[4].erro)) || (r[5] && r[5].erro && perm(r[5].erro))), erroLanc: r[0] && r[0].erro
      };
    }
    window.NEX_TABS.extrato = async function (el) {
      var d = N.d; cabecalho('Extrato e recibo', N.quem ? 'O que esta pessoa ganhou no mês, item por item.' : 'O que você ganhou no mês, item por item, e o recibo para assinar.');
      if (d.todos && !N.quem) { el.innerHTML = barraTopo() + '<section class="card"><b style="font-size:16px">Os extratos e os recibos da equipe você vê no NEX dono</b><p style="color:var(--muted);font-size:13.5px;margin:6px 0 14px">No NEX dono, em Fechamento do mês, cada pessoa tem o extrato, o recibo e as contestações.</p><a class="btn" href="nex-dono.html">Abrir o NEX dono</a></section>'; return ligarTopo(el); }
      el.innerHTML = barraTopo() + '<div class="sk" style="height:220px"></div>'; ligarTopo(el);
      var x = await dados(d); if (N.tab !== 'extrato' || N.d !== d || !q1('#corpo')) return;
      var ext = calcular({ mes: d.mes, d: d, lanc: x.lanc, fechado: x.fechado, camp: x.camp, extras: d.extras || [], premCfg: x.premCfg, ajustes: x.ajustes });
      A.ext = ext; A.x = x;
      var nome = (d.eu && d.eu.nome) || '', rc = x.recibos[0], podeAgir = !N.quem;
      var pagos = [x.pago ? (x.pago.tipo === 'total' ? 'PIX ' : 'produtos ') + rs(x.pago.valor) + ' em ' + dia(x.pago.em) : '', ext.pagoCom ? 'comissões ' + rs(ext.pagoCom.valor) + ' em ' + dia(ext.pagoCom.em) : ''].filter(Boolean);
      var sub = esc2(mesTxt(d.mes)) + (x.fechado ? ' · mês fechado' : ' · mês em andamento, os valores ainda podem mudar') + (pagos.length ? '. Pagamento registrado: ' + esc2(pagos.join('; ')) + '.' : '.');
      var acoes = '<button class="btn sec sm" id="x22pdf">' + ico('imprimir', 15) + ' Extrato em PDF</button>' + (podeAgir ? '<button class="btn sec sm" id="x22ct">' + ico('duvida', 15) + ' Contestar um valor</button>' : '');
      el.innerHTML = barraTopo() + htmlHero(ext, 'Extrato de ' + mesTxt(d.mes), sub, acoes) +
        (x.semRegras ? '<div class="x22-nota wa">' + ico('alerta', 17) + '<span>Os ajustes e o recibo aparecem aqui assim que a proprietária terminar uma configuração do sistema.</span></div>' : '') +
        (x.erroLanc ? '<div class="x22-nota wa">' + ico('alerta', 17) + '<span>Não consegui ler os seus lançamentos agora. Toque em Atualizar.</span></div>' : '') +
        (ext.travada ? '<div class="x22-nota wa">' + ico('relogio', 17) + '<span>A comissão das vendas está guardada até bater as metas do mês, como está nas regras de pagamento.</span></div>' : '') +
        reciboCard(rc, podeAgir) + htmlGrupos(ext, { contestar: podeAgir }) +
        '<div class="x22-nota">' + ico('moeda', 17) + '<span>Valores riscados não entram no total: aguardando validação, em garantia, estornados ou descontados. O total confere com o Fechamento do mês do NEX dono.</span></div>' +
        (podeAgir ? contestCard(x.contest) : '');
      ligarTopo(el);
      q1('#x22pdf', el).onclick = function () { imprimirExtrato(ext, { nome: nome, email: alvoEmail(), matricula: d.eu && d.eu.matricula }); };
      var cb = q1('#x22ct', el); if (cb) cb.onclick = function () { contestar(null); };
      qa('[data-x22ct]', el).forEach(function (b) { b.onclick = function () { contestar(ext.linhas.find(function (l) { return l.id === b.dataset.x22ct; })); }; });
      var rb = q1('#x22rv', el); if (rb) rb.onclick = function () { verRecibo(rc, el); };
    };
    function reciboCard(rc, podeAgir) {
      if (!rc) return '';
      var ass = rc.status === 'assinado';
      return '<section class="card" style="margin-bottom:14px;display:flex;gap:14px;align-items:center;flex-wrap:wrap" id="x22rc"><span style="width:44px;height:44px;border-radius:14px;display:grid;place-items:center;background:' + (ass ? '#E3F6EC;color:#0E9F5B' : '#FFF1DA;color:#B54708') + ';flex:none">' + ico('recibo', 22) + '</span>' +
        '<div style="flex:1;min-width:200px"><b style="font-size:15px">Recibo de ' + esc2(mesTxt(rc.mes)) + ': ' + rs(rc.liquido) + ' líquido</b><div style="color:var(--muted);font-size:13px">' + (ass ? 'Assinado em ' + esc2(dataHora((rc.assinatura || {}).em)) + '.' : podeAgir ? 'A proprietária enviou o recibo do mês. Confira e assine quando receber o PIX.' : 'Aguardando a assinatura.') + '</div></div>' +
        '<button class="btn' + (ass ? ' sec' : '') + '" id="x22rv">' + (ass ? 'Ver o recibo' : podeAgir ? 'Conferir e assinar' : 'Ver o recibo') + '</button></section>';
    }
    function contestCard(l) {
      if (!l || !l.length) return '';
      var ST = { pendente: ['wa', 'aguardando a proprietária'], feito: ['ok', 'aceita'], recusado: ['bad', 'não aceita'] };
      return '<section class="card" style="margin-top:6px"><h2 style="display:flex;gap:8px;align-items:center;font-size:16px;margin:0 0 8px">' + ico('balao') + ' Minhas contestações</h2>' + l.slice(0, 8).map(function (c) {
        var s = ST[c.status] || ST.pendente;
        return '<div class="x22-ct"><div class="h"><b>' + esc2(c.sobre || c.empresa) + '</b><span class="x22-s ' + s[0] + '">' + s[1] + '</span></div><p>' + esc2(String(c.motivo || '').split('\n').slice(1).join('\n') || c.motivo || '') + '</p>' +
          (c.resposta ? '<p><b>Resposta:</b> ' + esc2(c.resposta) + (c.valorCorrigido != null ? ' (valor corrigido: ' + rs(c.valorCorrigido) + ')' : '') + '</p>' : '') + '<p style="color:var(--muted);font-size:12px">Enviada em ' + esc2(dataHora(c.em)) + '</p></div>';
      }).join('') + '</section>';
    }
    function contestar(linha) {
      var ext = A.ext, d = N.d, op = ext.linhas.filter(function (l) { return l.grupo !== 'desconto' || l.ref; });
      janelaNx('Contestar um valor', '<div class="x22-fg"><label class="x22-f w">Sobre o quê<select class="inp" id="x22ci"><option value="">Algo que não apareceu no extrato</option>' + op.map(function (l) { return '<option value="' + esc2(l.id) + '"' + (linha && linha.id === l.id ? ' selected' : '') + '>' + esc2(GRUPOS[l.grupo][0] + ': ' + l.desc + (l.sub ? ' · ' + l.sub : '') + ' · ' + rs(l.valor)).slice(0, 160) + '</option>'; }).join('') + '</select></label>' +
        '<label class="x22-f">Valor que você acha certo (R$)<input class="inp" id="x22cv" type="number" min="0" step="0.01" inputmode="decimal" placeholder="opcional"></label><div></div>' +
        '<label class="x22-f w">O que está errado<textarea class="inp" id="x22ct2" maxlength="800" placeholder="Ex.: a venda da empresa tal foi paga no dia 10 e não entrou." style="min-height:96px"></textarea></label></div>' +
        '<p style="color:var(--muted);font-size:12.5px;margin:10px 0 0">A contestação vai para a proprietária, no NEX dono. A resposta aparece aqui e num comunicado do NEX.</p><div id="cpErr" class="err" role="alert" style="color:var(--bad,#D93A3A);font-size:13px"></div>',
        '<button class="btn sec" data-x>Cancelar</button><button class="btn" data-ok>Enviar contestação</button>', async function (m, fechar) {
          var t = q1('#x22ct2', m).value.trim(), id = q1('#x22ci', m).value, l = id ? ext.linhas.find(function (y) { return y.id === id; }) : null, u = eu(), vs = q1('#x22cv', m).value;
          if (t.length < 10) throw new Error('Conte em poucas palavras o que está errado.');
          var sobre = l ? (GRUPOS[l.grupo][0] + ': ' + l.desc + (l.sub ? ' · ' + l.sub : '') + ' · ' + rs(l.valor)) : 'Algo que não apareceu no extrato';
          var o = { acao: 'comissao', origem: 'extrato', empresa: 'NEX · ' + mesTxt(d.mes), mes: d.mes, sobre: sobre.slice(0, 200), motivo: (sobre + '\n' + t).slice(0, 1000), urgente: false, porUid: u.uid, por: u.email, email: u.email, nome: ((d.eu || {}).nome || '').slice(0, 120), papel: (d.eu || {}).papel || '', em: agora(), status: 'pendente',
            grupo: l ? l.grupo : 'fora', valor: l ? l.valor : 0, contou: l ? !!l.conta : false, ref: l && l.ref ? l.ref : null };
          if (vs !== '' && !isNaN(+vs)) o.valorPedido = r2(+vs);
          try { await FB.db.collection('pedidosEquipe').add(o); } catch (e) { throw new Error(perm(e) ? 'Não foi possível enviar com este login. Fale com a proprietária.' : 'Não foi possível enviar agora. Tente de novo.'); }
          fechar(); toast('Contestação enviada para a proprietária.'); delete A.c.ct; window.NEX_TABS.extrato(q1('#corpo'));
        });
    }
    function verRecibo(rc, el) {
      var a = rc.assinatura || {}, ass = rc.status === 'assinado', pode = !ass && !N.quem;
      janelaNx('Recibo de ' + esc2(mesTxt(rc.mes)), (ass ? '<div class="x22-nota ok">' + ico('ok', 17) + '<span>Assinado por <b>' + esc2(a.nome) + '</b> em ' + esc2(dataHora(a.em)) + '.</span></div>' : pode ? '<div class="x22-nota">' + ico('caneta', 17) + '<span>Confira os valores. Assine quando receber o PIX: a assinatura confirma que você recebeu. Se algo estiver errado, não assine e use Contestar um valor.</span></div>' : '') +
        '<div class="x22-rec">' + esc2(rc.texto) + '</div><p style="color:var(--muted);font-size:12px">Código do documento: ' + esc2(String(rc.hash || '').slice(0, 16)) + '…</p>' +
        (pode ? '<div class="x22-fg" style="margin-top:10px"><label class="x22-f w">Seu nome completo<input class="inp" id="x22rn" maxlength="120" autocomplete="name"></label><div class="x22-f w">Sua assinatura<canvas class="x22-ass" id="x22rcv" aria-label="Quadro para assinar com o dedo ou o mouse"></canvas><button class="btn sec sm" id="x22rl" type="button" style="align-self:flex-start">Limpar</button></div><label class="x22-f w" style="flex-direction:row;gap:9px;align-items:flex-start;color:var(--navy,#0A1733);font-size:14px;font-weight:500"><input type="checkbox" id="x22rok" style="width:18px;height:18px;margin-top:2px">Recebi o valor líquido deste recibo e confiro os dados.</label></div>' : '') +
        '<div id="cpErr" class="err" role="alert" style="color:var(--bad,#D93A3A);font-size:13px"></div>',
        '<button class="btn sec" data-x>Fechar</button><button class="btn sec" type="button" id="x22rp">' + ico('imprimir', 15) + ' Imprimir ou PDF</button>' + (pode ? '<button class="btn" data-ok>Assinar o recibo</button>' : ''),
        pode ? async function (m, fechar) {
          var nome = q1('#x22rn', m).value.trim(); if (nome.split(/\s+/).length < 2) throw new Error('Escreva o seu nome completo.'); if (!m.__riscou) throw new Error('Faça a sua assinatura no quadro.'); if (!q1('#x22rok', m).checked) throw new Error('Marque que recebeu o valor e confere os dados.');
          var cv = q1('#x22rcv', m), img = cv.toDataURL('image/png'); if (img.length > 90000) { var c2 = document.createElement('canvas'); c2.width = 400; c2.height = 150; c2.getContext('2d').drawImage(cv, 0, 0, 400, 150); img = c2.toDataURL('image/png'); }
          try { await FB.db.collection('nexRecibos').doc(rc.id).update({ status: 'assinado', assinatura: { nome: nome.slice(0, 120), em: firebase.firestore.FieldValue.serverTimestamp(), imagem: img, disp: String(navigator.userAgent || '').slice(0, 200), aceite: true } }); }
          catch (e) { throw new Error(perm(e) ? 'Não foi possível assinar agora. Avise a proprietária.' : e.message); }
          fechar(); toast('Recibo assinado. A proprietária já vê.'); delete A.c['rec:' + alvoEmail()]; window.NEX_TABS.extrato(el);
        } : null,
        function (m) {
          q1('#x22rp', m).onclick = function () { imprimirRecibo(rc); };
          var cv = q1('#x22rcv', m); if (!cv) return; var g = cv.getContext('2d'), des = false;
          var ajusta = function () { var r = cv.getBoundingClientRect(), k = window.devicePixelRatio || 1; cv.width = r.width * k; cv.height = r.height * k; g.scale(k, k); g.lineWidth = 2.2; g.lineCap = 'round'; g.strokeStyle = '#0A1733'; }; setTimeout(ajusta, 40);
          var pt = function (e) { var r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
          cv.onpointerdown = function (e) { des = true; m.__riscou = true; try { cv.setPointerCapture(e.pointerId); } catch (x) { } var p = pt(e); g.beginPath(); g.moveTo(p[0], p[1]); };
          cv.onpointermove = function (e) { if (!des) return; var p = pt(e); g.lineTo(p[0], p[1]); g.stroke(); };
          cv.onpointerup = cv.onpointercancel = function () { des = false; };
          q1('#x22rl', m).onclick = function () { g.clearRect(0, 0, cv.width, cv.height); m.__riscou = false; };
        });
    }
    // troca de mês ou Atualizar: lê tudo de novo
    var _carr = carregar;
    carregar = async function () { limpar(); return _carr.apply(this, arguments); };
  }

  /* =====================================================================
     NEX DONO (nex-dono.html): extrato e recibo por pessoa no Fechamento; menu Contestados
     ===================================================================== */
  function dono() {
    var E = { url: '', painel: {}, pub: null, erros: {} };
    SV.x22ex = '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>';
    SV.x22ct = '<path d="M4 5h16v11H8l-4 4z"/><path d="M8 9h8M8 12h5"/>';
    SV.x22rc = '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6M9 16h3"/>';
    var g1 = MENU.find(function (g) { return g[0] === 'MEU NEX'; });
    if (g1 && !g1[1].some(function (x) { return x[0] === 'contest'; })) { var iv = g1[1].findIndex(function (x) { return x[0] === 'validar'; }); g1[1].splice(iv >= 0 ? iv + 1 : g1[1].length, 0, ['contest', 'Contestados', 'x22ct']); }
    var _cont = contagens;
    contagens = function () { var n = _cont.apply(this, arguments); n.contest = (D.x22c || []).filter(function (c) { return (c.status || 'pendente') === 'pendente'; }).length; return n; };
    async function col2(k, q) { try { var s = await q.get(); E.erros[k] = null; return docs(s); } catch (e) { E.erros[k] = e; return []; } }
    var _carregar = carregar;
    carregar = async function () {
      var r = await _carregar.apply(this, arguments); E.painel = {};
      var x = await Promise.all([col2('contest', FB.db.collection('pedidosEquipe').where('acao', '==', 'comissao')), col2('aj', FB.db.collection('nexAjustes').where('mes', '==', D.mes)), col2('rec', FB.db.collection('nexRecibos').where('mes', '==', D.mes)),
        FB.db.doc('plataforma/publico').get().then(function (s) { return s.exists ? s.data() : {}; }).catch(function () { return {}; })]);
      D.x22c = x[0].sort(function (a, b) { return String(b.em || '').localeCompare(String(a.em || '')); }); D.x22aj = x[1]; D.x22rec = x[2].sort(function (a, b) { return String(b.criadoEm || '').localeCompare(String(a.criadoEm || '')); }); E.pub = x[3];
      return r;
    };
    var semRegras = function () { return ['aj', 'rec'].some(function (k) { return E.erros[k] && perm(E.erros[k]); }); };
    var avisoX = function () { return semRegras() ? '<div class="alerta wa">' + ic('alerta') + '<span>Os ajustes e os recibos precisam das regras novas do Firestore: cole a pasta <b>COLAR-TUDO-22-dez-v13</b> (item 2) no Firebase do NEXUM RH e toque em Atualizar.</span></div>' : ''; };
    var erroX = function (e) { return perm(e) ? REGRAS_MSG : (e && e.message) || 'Não foi possível salvar.'; };
    async function conector() {
      if (E.url) return E.url; var u = (E.pub && E.pub.asaasUrl) || '';
      if (!u) try { var s = await FB.db.doc('plataforma/asaas').get(); u = (s.exists && s.data().conector) || ''; } catch (e) { }
      E.url = String(u || '').replace(/\/+$/, ''); return E.url;
    }
    async function painelDe(email) {
      var k = D.mes + '|' + email; if (E.painel[k]) return E.painel[k];
      E.painel[k] = (async function () {
        var u = await conector(); if (!u) throw new Error('O conector do Asaas ainda não foi configurado no Painel do Dono.');
        var tk = await FB.auth.currentUser.getIdToken(), r = await fetch(u + '/api/nex/painel', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + tk }, body: JSON.stringify({ mes: D.mes, email: email }) });
        var j = await r.json().catch(function () { return {}; }); if (!r.ok) throw new Error(j.erro || 'Erro ' + r.status); return j;
      })().catch(function (e) { delete E.painel[k]; return { erro: e }; });
      return E.painel[k];
    }
    var premCfg = function () { var p = (D.fech && D.fech.regrasPagamento) || {}; return { faixas: (p.faixas || []).filter(function (f) { return +f.pts > 0 && +f.valor > 0; }).sort(function (a, b) { return a.pts - b.pts; }), pos: p.pos || {}, minPos: +p.minPos || 1 }; };
    // extrato de uma pessoa (a mesma conta do app)
    async function extratoDe(email) {
      var d = await painelDe(email), erro = d && d.erro; if (erro) d = null;
      var extras = [], mt = D.metas[email];
      if (mt && mt.itens && mt.itens.length && window.NXMETAS) { try { extras = await NXMETAS.medir(FB.db, D.mes, { email: email, uid: '' }, d, mt.itens); } catch (e) { extras = []; } }
      var ext = calcular({ mes: D.mes, d: d, lanc: D.lanc.filter(function (l) { return l.email === email; }), fechado: !!(D.fech[D.mes] && D.fech[D.mes].fechado), camp: D.camp, extras: extras, premCfg: premCfg(), ajustes: (D.x22aj || []).filter(function (a) { return a.email === email; }) });
      ext.erroConector = erro ? erro.message : ''; return ext;
    }
    var reciboDe = function (email) { return (D.x22rec || []).find(function (r) { return r.email === email && r.status !== 'cancelado'; }) || null; };
    var fechadoMes = function () { return !!(D.fech[D.mes] && D.fech[D.mes].fechado); };
    // 27/12: outras telas do NEX dono (lista de PIX, informe anual) usam a mesma conta
    window.NEXEXT.dono = { extratoDe: extratoDe, reciboDe: reciboDe, contratante: contratante, imprimirRecibo: imprimirRecibo, abrirHtml: abrirHtml };

    /* ----- Fechamento: extrato e recibo de cada pessoa ----- */
    var _fechar = VIEWS.fechar;
    VIEWS.fechar = function (el) {
      _fechar(el);
      var pend = (D.x22c || []).filter(function (c) { return (c.status || 'pendente') === 'pendente' && (!c.mes || c.mes === D.mes); }).length;
      var box = document.createElement('section'); box.className = 'card'; box.id = 'x22fe';
      var ativos = D.pessoas.filter(function (p) { return p.ativo !== false || D.lanc.some(function (l) { return l.email === p.email && l.mes === D.mes; }); });
      box.innerHTML = '<h2>' + ic('x22ex') + 'Extrato e recibo de cada pessoa</h2><p class="h">O total soma tudo o que a pessoa ganhou em ' + esc(mesNome(D.mes)) + ': comissões, produtos validados, bônus, campanhas, prêmios e ajustes. É o mesmo extrato que ela vê no NEX. O recibo sai com o mês fechado e a pessoa assina pelo app.</p>' + avisoX() +
        (pend ? '<div class="alerta wa">' + ic('alerta') + '<span>' + pend + ' contestação(ões) de ' + esc(mesNome(D.mes)) + ' esperam a sua resposta. <button class="btn sec sm" data-x22ir="contest" style="margin-left:6px">Ver Contestados</button></span></div>' : '') +
        '<div class="tw"><table><thead><tr><th>Pessoa</th><th class="n">Produtos</th><th class="n">Total do mês</th><th>Recibo</th><th></th></tr></thead><tbody>' +
        (ativos.map(function (p) {
          var rc = reciboDe(p.email), rr = NB.resumo(D.lanc.filter(function (l) { return l.email === p.email; }), D.mes, fechadoMes());
          return '<tr data-x22p="' + esc(p.email) + '"><td><b>' + esc(p.nome || p.email) + '</b><div class="un">' + esc(p.matricula || '') + '</div></td><td class="n">' + brl(rr.valorValidado) + '</td><td class="n"><b data-x22t>…</b></td>' +
            '<td>' + (rc ? (rc.status === 'assinado' ? '<span class="pill ok">Assinado</span><div class="un">' + esc(quando((rc.assinatura || {}).em)) + '</div>' : '<span class="pill wa">Enviado</span><div class="un">aguardando a assinatura</div>') : '<span class="un">' + (fechadoMes() ? 'não gerado' : 'feche o mês antes') + '</span>') + '</td>' +
            '<td class="n"><div style="display:flex;gap:6px;justify-content:flex-end;flex-wrap:wrap"><button class="btn sec sm" data-x22e="' + esc(p.email) + '">' + ic('x22ex', 15) + 'Extrato</button>' + (rc ? '<button class="btn sec sm" data-x22v="' + esc(p.email) + '">' + ic('x22rc', 15) + 'Ver recibo</button>' : fechadoMes() ? '<button class="btn sm" data-x22g="' + esc(p.email) + '">' + ic('x22rc', 15) + 'Gerar recibo</button>' : '') + '</div></td></tr>';
        }).join('') || '<tr><td colspan="5" class="vazio">Ninguém na equipe.</td></tr>') + '</tbody></table></div>';
      var sec = qa('section.card', el)[1]; if (sec) sec.after(box); else el.appendChild(box);
      qa('[data-x22ir]', box).forEach(function (b) { b.onclick = function () { D.view = b.dataset.x22ir; pintar(); scrollTo({ top: 0 }); }; });
      qa('[data-x22e]', box).forEach(function (b) { b.onclick = function () { janelaExtrato(b.dataset.x22e); }; });
      qa('[data-x22g]', box).forEach(function (b) { b.onclick = function () { gerarRecibo(b.dataset.x22g); }; });
      qa('[data-x22v]', box).forEach(function (b) { b.onclick = function () { verReciboDono(reciboDe(b.dataset.x22v)); }; });
      var mes = D.mes;
      ativos.forEach(function (p) { extratoDe(p.email).then(function (ext) { if (D.view !== 'fechar' || D.mes !== mes) return; var t = q1('tr[data-x22p="' + CSS.escape(p.email) + '"] [data-x22t]', box); if (t) { t.textContent = brl(ext.total); if (ext.erroConector) t.insertAdjacentHTML('afterend', '<div class="un">sem as comissões</div>'); } }); });
    };
    function janelaExtrato(email) {
      var p = pessoa(email);
      janela('Extrato de ' + (p.nome || email), '<div class="sk" style="height:180px" id="x22jx"></div>', '<button class="btn sec" data-x>Fechar</button><button class="btn sec" id="x22jp" disabled>' + ic('imprimir', 15) + 'Extrato em PDF</button>', null, function (m) {
        extratoDe(email).then(function (ext) {
          var box = q1('#x22jx', m); if (!box) return; box.className = ''; box.style.height = '';
          box.innerHTML = htmlHero(ext, mesTxt(D.mes), esc2(p.nome || email) + (fechadoMes() ? ' · mês fechado' : ' · mês em andamento'), '') + (ext.erroConector ? '<div class="alerta wa">' + ic('alerta') + '<span>As comissões do conector não vieram: ' + esc(ext.erroConector) + '</span></div>' : '') + htmlGrupos(ext);
          var b = q1('#x22jp', m); b.disabled = false; b.onclick = function () { imprimirExtrato(ext, { nome: p.nome || email, email: email, matricula: p.matricula }); };
        });
      }, true);
    }
    var EMP = { nexumrh: ['NEXUM RH', ''], nexumcell: ['NexumCell', 'nc'], datacon: ['DATACON', 'dc'] };
    function contratante(c) {
      var e = EMP[(c && c.empresa)] ? c.empresa : 'nexumrh', pre = EMP[e][1], pub = E.pub || {}, ct = (D.cfg && D.cfg.contratante) || {};
      var k = function (n) { return pre ? pre + n.charAt(0).toUpperCase() + n.slice(1) : n; }, v = function (n) { return String(pub[k(n)] || (!pre ? ct[n] || '' : '')).trim(); };
      return { razao: v('razao') || EMP[e][0], cnpj: v('cnpj') || (!pre ? '67.160.084/0001-00' : '[CNPJ]'), endereco: v('endereco') };
    }
    function gerarRecibo(email) {
      var p = pessoa(email), c = cadDe(email) || {};
      janela('Recibo de ' + (p.nome || email), '<div class="sk" style="height:200px" id="x22gx"></div>', '<button class="btn sec" data-x>Cancelar</button><button class="btn" data-ok disabled>' + ic('ok', 15) + 'Enviar para assinar</button>', async function (m, fe) {
        var o = m.__rec; if (!o) throw new Error('Aguarde o extrato carregar.');
        ler(m, o); if (o.bruto <= 0) throw new Error('O valor bruto precisa ser maior que zero.'); if (o.liquido < 0) throw new Error('Os descontos passam do valor bruto.');
        if (!(await confirma('Enviar o recibo de ' + esc(mesNome(D.mes)) + ' para ' + esc(p.nome || email) + ' assinar, com ' + brl(o.liquido) + ' líquido?'))) { throw new Error('Envio cancelado.'); }
        o.texto = textoRecibo(o); o.hash = await sha(o.texto);
        var doc = { mes: D.mes, email: email, nome: String(o.nome).slice(0, 120), cpf: String(o.cpf || '').slice(0, 20), matricula: o.matricula || '', tipo: o.tipo, numero: o.numero, itens: o.itens, bruto: o.bruto, descontos: o.descontos, liquido: o.liquido, pix: o.pix || '', obs: o.obs || '', hashExtrato: o.hashExtrato, texto: o.texto, hash: o.hash, status: 'enviado', criadoEm: agoraISO(), por: FB.auth.currentUser.email.toLowerCase() };
        try { await FB.db.collection('nexRecibos').add(doc); } catch (e) { throw new Error(erroX(e)); }
        try { await FB.db.collection('nexAvisos').add({ tipo: 'comunicado', titulo: ('Recibo de ' + mesTxt(D.mes) + ' para assinar').slice(0, 80), texto: 'O recibo do seu pagamento de ' + mesTxt(D.mes) + ' está no NEX, em Extrato e recibo. Valor líquido: ' + rs(o.liquido) + '. Confira e assine quando receber o PIX.', alvos: [NB.ch(email)], criadoEm: agoraISO(), arquivado: false, por: FB.auth.currentUser.email.toLowerCase() }); } catch (e) { }
        fe(); toast('Recibo enviado. A pessoa vê no NEX e recebe um comunicado.'); recarregar();
      }, function (m) {
        extratoDe(email).then(async function (ext) {
          var box = q1('#x22gx', m); if (!box) return; box.className = ''; box.style.height = '';
          var ct = contratante(c), hx = await sha(conteudo(ext, email)), itens = ORDEM.filter(function (g) { return g !== 'desconto' && ext.grupos[g].linhas.some(function (l) { return l.conta; }); }).map(function (g) { return { rotulo: GRUPOS[g][0], valor: ext.grupos[g].total }; });
          m.__rec = { tipo: 'rpa', mes: D.mes, numero: D.mes.replace('-', '') + '-' + (p.matricula || NB.ch(email).slice(0, 8)).replace(/^NEX/, ''), nome: c.nome || p.nome || email, cpf: c.cpf || '', matricula: p.matricula || '', endereco: [c.endereco, c.cidade].filter(Boolean).join(', '), pix: c.pix || '', contratante: ct, itens: itens, bruto: ext.total, descontos: { inss: 0, irrf: 0, iss: 0, outros: 0, outrosDesc: '' }, liquido: ext.total, hashExtrato: hx };
          var falta = [!c.cpf ? 'o CPF' : '', !c.pix ? 'a chave PIX' : '', !ct.endereco ? 'o endereço da empresa' : ''].filter(Boolean);
          var campo = function (id, rot, v) { return '<label class="x22-f">' + rot + '<input class="inp" id="' + id + '" type="number" min="0" step="0.01" inputmode="decimal" value="' + (+v || 0) + '"></label>'; };
          box.innerHTML = (ext.erroConector ? '<div class="alerta wa">' + ic('alerta') + '<span>As comissões do conector não vieram (' + esc(ext.erroConector) + '). O total abaixo está sem elas: toque em Cancelar e tente de novo.</span></div>' : '') +
            (falta.length ? '<div class="alerta wa">' + ic('alerta') + '<span>Falta ' + falta.join(', ') + ' na ficha da pessoa ou nos Dados da plataforma. O recibo sai com um espaço para isso.</span></div>' : '') +
            '<div class="x22-fg"><label class="x22-f">Tipo<select class="sel" id="x22gt"><option value="rpa">Recibo de pagamento a autônomo (RPA)</option><option value="simples">Recibo simples</option></select></label>' +
            '<label class="x22-f">Valor bruto do mês (R$)<input class="inp" id="x22gb" type="number" min="0" step="0.01" value="' + ext.total + '"></label>' +
            '<div class="x22-f w" style="color:var(--navy);font-weight:500">' + itens.map(function (i) { return '<div style="display:flex;justify-content:space-between;border-top:1px solid var(--line);padding:6px 0;font-size:13.5px"><span>' + esc(i.rotulo) + '</span><b>' + brl(i.valor) + '</b></div>'; }).join('') + '</div>' +
            '<div class="x22-f w"><div class="alerta in" style="margin:0">' + ic('alerta') + '<span>O NEX não calcula imposto. Se houver retenção (INSS, IRRF ou ISS), preencha os valores conforme a lei ou o seu contador. Deixe zero quando não houver.</span></div></div>' +
            campo('x22gi', 'INSS retido (R$)', 0) + campo('x22gr', 'IRRF retido (R$)', 0) + campo('x22gs', 'ISS retido (R$)', 0) + campo('x22go', 'Outros descontos (R$)', 0) +
            '<label class="x22-f w">Descrição dos outros descontos<input class="inp" id="x22god" maxlength="80" placeholder="Ex.: adiantamento do dia 15"></label>' +
            '<label class="x22-f w">Observação no recibo (opcional)<input class="inp" id="x22gob" maxlength="200"></label></div>' +
            '<div class="x22-tot"><span>Valor líquido</span><b id="x22gl">' + brl(ext.total) + '</b></div>';
          var atu = function () { ler(m, m.__rec); q1('#x22gl', m).textContent = brl(m.__rec.liquido); };
          qa('input,select', box).forEach(function (i) { i.oninput = atu; i.onchange = atu; });
          q1('[data-ok]', m).disabled = false;
        });
      }, true);
      function ler(m, o) {
        var v = function (id) { var e = q1('#' + id, m); return e ? Math.max(0, r2(+e.value || 0)) : 0; };
        o.tipo = q1('#x22gt', m).value === 'simples' ? 'simples' : 'rpa'; o.bruto = v('x22gb');
        o.descontos = { inss: v('x22gi'), irrf: v('x22gr'), iss: v('x22gs'), outros: v('x22go'), outrosDesc: String((q1('#x22god', m) || {}).value || '').trim().slice(0, 80) };
        o.obs = String((q1('#x22gob', m) || {}).value || '').trim().slice(0, 200);
        o.liquido = r2(o.bruto - o.descontos.inss - o.descontos.irrf - o.descontos.iss - o.descontos.outros);
        var base = o.itens.filter(function (i) { return i.rotulo !== 'Ajuste manual no recibo'; }), dif = r2(o.bruto - base.reduce(function (s, i) { return s + i.valor; }, 0));
        o.itens = dif ? base.concat([{ rotulo: 'Ajuste manual no recibo', valor: dif }]) : base;
      }
    }
    function verReciboDono(rc) {
      if (!rc) return; var ass = rc.status === 'assinado', a = rc.assinatura || {};
      janela('Recibo de ' + (rc.nome || rc.email), (ass ? '<div class="alerta ok">' + ic('ok') + '<span>Assinado por <b>' + esc(a.nome) + '</b> em ' + esc(quando(a.em)) + '.</span></div>' : '<div class="alerta wa">' + ic('relogio') + '<span>Enviado em ' + esc(quando(rc.criadoEm)) + '. Aguardando a assinatura no NEX.</span></div>') + '<div class="x22-rec">' + esc(rc.texto) + '</div>',
        '<button class="btn sec" data-x>Fechar</button>' + (!ass ? '<button class="btn bad" id="x22rcx">' + ic('x', 15) + 'Cancelar o recibo</button>' : '') + '<button class="btn" id="x22rpp">' + ic('imprimir', 15) + 'Imprimir ou PDF</button>', null, function (m) {
          q1('#x22rpp', m).onclick = function () { imprimirRecibo(rc); };
          var cx = q1('#x22rcx', m); if (cx) cx.onclick = async function () {
            if (!(await confirma('Cancelar este recibo? A pessoa deixa de ver. Depois você pode gerar outro com os valores certos.'))) return;
            try { await FB.db.collection('nexRecibos').doc(rc.id).update({ status: 'cancelado', canceladoEm: agoraISO() }); toast('Recibo cancelado.'); m.remove(); recarregar(); } catch (e) { toast(erroX(e), true); }
          };
        }, true);
    }

    /* ----- Contestados ----- */
    D.x22f = D.x22f || 'pendente';
    VIEWS.contest = function (el) {
      cab('Contestados', 'Valores que a equipe contestou no extrato ou nas comissões do NEX. Aceite para corrigir (o valor entra como ajuste no extrato do mês) ou recuse com uma resposta. A pessoa recebe um comunicado no NEX.');
      var f = D.x22f, todos = D.x22c || [], l = todos.filter(function (c) { var s = c.status || 'pendente'; return f === 'todos' || s === f; });
      var n = function (s) { return todos.filter(function (c) { return (c.status || 'pendente') === s; }).length; };
      el.innerHTML = avisoX() + (E.erros.contest ? '<div class="alerta wa">' + ic('alerta') + '<span>Não consegui ler as contestações agora. Toque em Atualizar.</span></div>' : '') +
        '<div class="barra"><div class="seg" role="tablist">' + [['pendente', 'Abertas', n('pendente')], ['feito', 'Aceitas', n('feito')], ['recusado', 'Recusadas', n('recusado')], ['todos', 'Todas', todos.length]].map(function (t) { return '<button role="tab" aria-selected="' + (f === t[0]) + '" class="' + (f === t[0] ? 'on' : '') + '" data-x22f="' + t[0] + '">' + t[1] + ' (' + t[2] + ')</button>'; }).join('') + '</div></div>' +
        (l.map(function (c) {
          var s = c.status || 'pendente', p = pessoa(c.email || c.por), pl = s === 'pendente' ? '<span class="pill wa">Aberta</span>' : s === 'feito' ? '<span class="pill ok">Aceita</span>' : '<span class="pill bad">Recusada</span>';
          var txt = String(c.motivo || '').split('\n'); txt = txt.length > 1 ? txt.slice(1).join('\n') : txt[0];
          return '<div class="lc" data-x22c="' + esc(c.id) + '"><div class="lc-h"><span class="av" style="background:' + corDe(c.nome || c.por || '?') + '">' + esc(ini(c.nome || c.por)) + '</span><div class="t"><b>' + esc(c.sobre || 'Contestação') + '</b> ' + pl + '<div class="un">' + esc(c.nome || p.nome || c.por) + ' · ' + esc(c.mes ? mesNome(c.mes) : c.empresa || '') + ' · enviada em ' + esc(quando(c.em)) + (c.origem === 'extrato' ? '' : ' · pela aba Comissões') + '</div></div>' + (c.valor != null && c.origem === 'extrato' ? '<b style="font-size:15px">' + brl(c.valor) + '</b>' : '') + '</div>' +
            '<div class="lc-d"><div style="grid-column:1/-1"><span>O que a pessoa escreveu</span>' + esc(txt) + '</div>' + (c.valorPedido != null ? '<div><span>Valor que ela acha certo</span>' + brl(c.valorPedido) + '</div>' : '') + (c.resposta ? '<div style="grid-column:1/-1"><span>Sua resposta</span>' + esc(c.resposta) + (c.valorCorrigido != null ? ' · valor corrigido ' + brl(c.valorCorrigido) : '') + (c.ajusteValor ? ' · ajuste de ' + brl(c.ajusteValor) + ' no extrato' : '') + '</div>' : '') + '</div>' +
            '<div style="display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap">' + (c.email || c.por ? '<button class="btn sec sm" data-x22ce="' + esc(c.id) + '">' + ic('x22ex', 15) + 'Ver o extrato</button>' : '') + (s === 'pendente' ? '<button class="btn bad sm" data-x22cr="' + esc(c.id) + '">' + ic('x', 15) + 'Recusar</button><button class="btn ok sm" data-x22ca="' + esc(c.id) + '">' + ic('ok', 15) + 'Aceitar e corrigir</button>' : '') + '</div></div>';
        }).join('') || '<div class="card vazio">' + (f === 'pendente' ? 'Nenhuma contestação esperando resposta.' : 'Nenhuma contestação aqui.') + '</div>');
      qa('[data-x22f]', el).forEach(function (b) { b.onclick = function () { D.x22f = b.dataset.x22f; VIEWS.contest(el); }; });
      var acha = function (id) { return todos.find(function (c) { return c.id === id; }); };
      qa('[data-x22ce]', el).forEach(function (b) { b.onclick = async function () { var c = acha(b.dataset.x22ce); if (c.mes && c.mes !== D.mes) { D.mes = c.mes; await recarregar(); D.view = 'contest'; pintar(); } janelaExtrato(String(c.email || c.por).toLowerCase()); }; });
      qa('[data-x22ca]', el).forEach(function (b) { b.onclick = function () { aceitar(acha(b.dataset.x22ca)); }; });
      qa('[data-x22cr]', el).forEach(function (b) { b.onclick = function () { recusar(acha(b.dataset.x22cr)); }; });
    };
    async function avisar(c, titulo, texto) {
      var em = String(c.email || c.por || '').toLowerCase(); if (!em) return;
      try { await FB.db.collection('nexAvisos').add({ tipo: 'comunicado', titulo: titulo.slice(0, 80), texto: texto.slice(0, 2000), alvos: [NB.ch(em)], criadoEm: agoraISO(), arquivado: false, por: FB.auth.currentUser.email.toLowerCase() }); } catch (e) { }
    }
    function aceitar(c) {
      var lanc = c.ref && c.ref.tipo === 'lanc' ? D.lanc.find(function (l) { return l.id === c.ref.id; }) : null;
      var naoVal = lanc && lanc.status !== 'validado', temValor = c.origem === 'extrato' && c.grupo !== 'fora';
      var contou = function (validar) { return lanc ? (lanc.status === 'validado' || validar ? +lanc.valor || 0 : 0) : temValor && c.contou ? +c.valor || 0 : 0; };
      var mes = c.mes || D.mes, rc = (D.x22rec || []).find(function (r) { return r.mes === mes && r.email === String(c.email || c.por).toLowerCase() && r.status !== 'cancelado'; });
      janela('Aceitar a contestação', '<p style="margin:0 0 10px;font-size:14px"><b>' + esc(c.sobre || '') + '</b></p>' +
        (lanc && naoVal ? '<label class="chk"><input type="checkbox" id="x22av" checked>Validar o lançamento de ' + esc(lanc.produtoNome) + ' (' + brl(lanc.valor) + '). Ele passa a contar na meta e no pagamento.</label>' : '') +
        '<div class="fg" style="margin-top:10px">' + (temValor || lanc ? '<label class="f">Valor certo deste item (R$)<input class="inp" id="x22aval" type="number" min="0" step="0.01" value="' + (c.valorPedido != null ? c.valorPedido : lanc ? +lanc.valor || 0 : +c.valor || 0) + '"></label><div class="f"><span>Entra no extrato</span><b id="x22adif" style="font-size:18px;color:var(--navy)"></b></div>'
          : '<label class="f w">Valor a acrescentar no mês (R$; use menos para descontar)<input class="inp" id="x22aval" type="number" step="0.01" value="' + (c.valorPedido != null ? c.valorPedido : 0) + '"></label>') +
        '<label class="f w">Resposta para a pessoa<textarea class="inp" id="x22ares" maxlength="500" placeholder="Ex.: conferi o pagamento do cliente e corrigi o valor."></textarea></label></div>' +
        '<p class="un" style="margin:10px 0 0">O acerto entra como ajuste no extrato de ' + esc(mesNome(mes)) + '.' + (rc ? ' <b>O recibo deste mês já foi gerado: cancele e gere de novo para incluir o ajuste.</b>' : '') + '</p>',
        '<button class="btn sec" data-x>Voltar</button><button class="btn ok" data-ok>Aceitar</button>', async function (m, fe) {
          var validar = !!(q1('#x22av', m) && q1('#x22av', m).checked), val = r2(+q1('#x22aval', m).value || 0), res = q1('#x22ares', m).value.trim();
          var dif = temValor || lanc ? r2(val - contou(validar)) : val;
          if (res.length < 3) throw new Error('Escreva a resposta para a pessoa.');
          var em = String(c.email || c.por || '').toLowerCase(), por = FB.auth.currentUser.email.toLowerCase(), ajId = '';
          if (validar && lanc) await FB.db.collection('nexLancamentos').doc(lanc.id).update({ status: 'validado', checks: lanc.checks || [], validadoEm: agoraISO(), validadoPor: por, motivo: '' });
          if (dif) { try { var r = await FB.db.collection('nexAjustes').add({ mes: mes, email: em, nome: String(c.nome || '').slice(0, 120), valor: dif, motivo: ('Contestação aceita: ' + (c.sobre || '')).slice(0, 300), contestacaoId: c.id, criadoEm: agoraISO(), por: por }); ajId = r.id; } catch (e) { throw new Error(erroX(e)); } }
          var up = { status: 'feito', resposta: res.slice(0, 500), respondidoEm: agoraISO(), respondidoPor: por, ajusteValor: dif || 0 }; if (ajId) up.ajusteId = ajId; if (temValor || lanc) up.valorCorrigido = val; if (validar) up.validouLancamento = true;
          await FB.db.collection('pedidosEquipe').doc(c.id).update(up);
          await avisar(c, 'Sua contestação foi aceita', 'Sobre: ' + (c.sobre || '') + '\n' + (dif ? 'Ajuste de ' + rs(dif) + ' no extrato de ' + mesTxt(mes) + '.\n' : validar ? 'O lançamento foi validado.\n' : '') + 'Resposta: ' + res);
          fe(); toast('Contestação aceita. A pessoa recebe um comunicado no NEX.'); recarregar();
        }, function (m) {
          var dx = q1('#x22adif', m); if (!dx) return;
          var at = function () { var v = r2(+q1('#x22aval', m).value || 0), ck = q1('#x22av', m), d0 = r2(v - contou(ck && ck.checked)); dx.textContent = (d0 > 0 ? '+ ' : '') + brl(d0) + (d0 ? ' de ajuste' : ', sem ajuste'); };
          qa('input', m).forEach(function (i) { i.oninput = at; i.onchange = at; }); at();
        });
    }
    function recusar(c) {
      janela('Recusar a contestação', '<p style="margin:0 0 10px;font-size:14px"><b>' + esc(c.sobre || '') + '</b></p><label class="f w">Resposta para a pessoa (ela vê no NEX)<textarea class="inp" id="x22rres" maxlength="500" placeholder="Ex.: o cliente ainda não pagou a primeira mensalidade."></textarea></label>',
        '<button class="btn sec" data-x>Voltar</button><button class="btn bad" data-ok>Recusar</button>', async function (m, fe) {
          var res = q1('#x22rres', m).value.trim(); if (res.length < 3) throw new Error('Escreva o motivo para a pessoa.');
          await FB.db.collection('pedidosEquipe').doc(c.id).update({ status: 'recusado', resposta: res.slice(0, 500), respondidoEm: agoraISO(), respondidoPor: FB.auth.currentUser.email.toLowerCase() });
          await avisar(c, 'Sua contestação não foi aceita', 'Sobre: ' + (c.sobre || '') + '\nResposta: ' + res);
          fe(); toast('Contestação recusada. A pessoa recebe a resposta no NEX.'); recarregar();
        });
    }
  }
})();
