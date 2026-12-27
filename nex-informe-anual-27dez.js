/* =====================================================================
   NEX (27/12/2026): informe anual de rendimentos (para o Imposto de Renda de quem não é CLT)
   Um arquivo só, carregado no app da equipe (nex.html) e no NEX dono (nex-dono.html), depois do nex-extrato-22dez.js.
   - Junta os recibos do NEX (nexRecibos, os não cancelados) de um ano e faz um PDF por pessoa e por fonte pagadora:
     dados da fonte pagadora (do próprio recibo), da pessoa, e mês a mês o valor bruto, o INSS, o IRRF, o ISS e os
     outros descontos que estão em cada recibo, o líquido e a data do pagamento. Totais do ano e código de conferência.
   - O recibo entra pelo ano da data do pagamento (pagamento registrado no NEX dono ou, sem ele, a assinatura do
     recibo); sem nenhuma das duas, pelo mês de referência do recibo. As duas datas aparecem no PDF.
   - O informe só resume os recibos. Não calcula imposto e não diz como declarar: o texto orienta a conferir com o contador.
   - NEX dono: EQUIPE > "Informe de rendimentos" (ano, pessoas, PDF de cada um e aviso no app).
   - App: em Extrato e recibo, botão "Informe anual" (cada pessoa só lê os recibos dela). Nada para colar.
   Para voltar como era: tirar a linha <script src="nex-informe-anual-27dez.js"> do nex.html e do nex-dono.html.
   ===================================================================== */
(function () {
  'use strict';
  if (window.__nexInf27) return; window.__nexInf27 = true;
  var DONO_PG = typeof VIEWS !== 'undefined' && typeof MENU !== 'undefined' && typeof D !== 'undefined';
  var APP_PG = !DONO_PG && typeof N !== 'undefined' && !!window.NEX_TABS;
  if (!DONO_PG && !APP_PG) return;
  var NB = window.NEXB; if (!NB) return;

  var e2 = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var rs = function (v) { return (+v || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }); };
  var r2 = function (v) { return Math.round((+v || 0) * 100) / 100; };
  var docs = function (s) { return s.docs.map(function (d) { var o = d.data(); o.id = d.id; return o; }); };
  var iso = function (d) { if (!d) return ''; if (d.toDate) return d.toDate().toISOString(); var t = new Date(d); return isNaN(t) ? '' : t.toISOString(); };
  var diaBR = function (d) { var s = iso(d); if (!s) return ''; var t = new Date(new Date(s).getTime() - 3 * 36e5).toISOString(); return t.slice(8, 10) + '/' + t.slice(5, 7) + '/' + t.slice(0, 4); };
  var anoBR = function (d) { var s = iso(d); return s ? new Date(new Date(s).getTime() - 3 * 36e5).toISOString().slice(0, 4) : ''; };
  var mesTxt = function (m) { var p = String(m || '').split('-').map(Number); return p.length === 2 ? new Date(p[0], p[1] - 1, 15).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' }) : String(m || ''); };
  async function sha(t) { try { var b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)); return Array.prototype.map.call(new Uint8Array(b), function (x) { return x.toString(16).padStart(2, '0'); }).join(''); } catch (e) { return ''; } }
  // ano padrão: até maio, o ano anterior (é o que vai na declaração); depois, o ano corrente
  var anoPadrao = function () { var h = NB.hojeBR(); return +h.slice(5, 7) <= 5 ? String(+h.slice(0, 4) - 1) : h.slice(0, 4); };
  function anos() { var a = +NB.hojeBR().slice(0, 4), l = []; for (var i = a; i >= Math.max(2026, a - 5); i--) l.push(String(i)); if (l.indexOf(anoPadrao()) < 0) l.push(anoPadrao()); return l; }

  // fonte pagadora gravada no texto do recibo (o texto é o que a pessoa assinou)
  function fonteDe(rc, padrao) {
    var t = String(rc.texto || ''), m = t.match(/CONTRATANTE \(fonte pagadora\): (.*?), CNPJ ([\d./-]+|\[CNPJ\])(?:, com sede em ([^\n]*?))?\.\n/);
    if (m) return { razao: m[1].trim(), cnpj: m[2].trim(), endereco: (m[3] || '').trim() };
    return padrao || { razao: 'NEXUM RH', cnpj: '67.160.084/0001-00', endereco: '' };
  }
  // monta o informe: recibos de uma pessoa (não cancelados) + pagamentos registrados
  function montar(ano, recibos, pagos, padrao) {
    var pgDe = {}; (pagos || []).forEach(function (p) { pgDe[p.mes] = p; });
    var linhas = (recibos || []).filter(function (r) { return r.status !== 'cancelado'; }).map(function (r) {
      var pg = pgDe[r.mes], dPg = pg && pg.em ? pg.em : r.status === 'assinado' && r.assinatura ? r.assinatura.em : null, ds = r.descontos || {};
      var anoRef = dPg ? anoBR(dPg) : String(r.mes || '').slice(0, 4);
      return { mes: r.mes, numero: r.numero || '', fonte: fonteDe(r, padrao), dataPg: dPg ? diaBR(dPg) : '', origemData: pg && pg.em ? 'pagamento registrado' : dPg ? 'assinatura do recibo' : 'mês de referência', ano: anoRef,
        bruto: r2(r.bruto), inss: r2(ds.inss), irrf: r2(ds.irrf), iss: r2(ds.iss), outros: r2(ds.outros), liquido: r2(r.liquido), assinado: r.status === 'assinado', tipo: r.tipo === 'simples' ? 'Recibo simples' : 'RPA', nome: r.nome, cpf: r.cpf, matricula: r.matricula, criadoEm: r.criadoEm };
    }).filter(function (l) { return l.ano === String(ano); }).sort(function (a, b) { return String(a.mes).localeCompare(String(b.mes)); });
    var porFonte = {}; linhas.forEach(function (l) { var k = l.fonte.cnpj + '|' + l.fonte.razao; (porFonte[k] = porFonte[k] || { fonte: l.fonte, linhas: [] }).linhas.push(l); });
    return Object.keys(porFonte).map(function (k) {
      var g = porFonte[k], t = { bruto: 0, inss: 0, irrf: 0, iss: 0, outros: 0, liquido: 0 };
      g.linhas.forEach(function (l) { Object.keys(t).forEach(function (c) { t[c] = r2(t[c] + l[c]); }); }); g.tot = t; g.pendentes = g.linhas.filter(function (l) { return !l.assinado; }).length; return g;
    });
  }
  var totalGeral = function (gs) { var t = { bruto: 0, inss: 0, irrf: 0, iss: 0, outros: 0, liquido: 0, n: 0 }; gs.forEach(function (g) { Object.keys(g.tot).forEach(function (c) { t[c] = r2(t[c] + g.tot[c]); }); t.n += g.linhas.length; }); return t; };

  async function htmlInforme(ano, pessoa, gs) {
    var corpo = gs.map(function (g, i) {
      var f = g.fonte, t = g.tot;
      return '<section' + (i ? ' style="page-break-before:always"' : '') + '><div class="cab"><div><h1>Informe anual de rendimentos</h1><div>Ano-calendário ' + e2(ano) + '</div></div><div style="text-align:right"><b>NEX</b><br>Equipe NEXUM</div></div>' +
        '<h2>1. Fonte pagadora</h2><table><tr><th style="width:28%">Nome empresarial</th><td>' + e2(f.razao) + '</td></tr><tr><th>CNPJ</th><td>' + e2(f.cnpj) + '</td></tr>' + (f.endereco ? '<tr><th>Endereço</th><td>' + e2(f.endereco) + '</td></tr>' : '') + '</table>' +
        '<h2>2. Pessoa física que recebeu</h2><table><tr><th style="width:28%">Nome</th><td>' + e2(pessoa.nome) + '</td></tr><tr><th>CPF</th><td>' + e2(pessoa.cpf || 'não informado no recibo') + '</td></tr>' + (pessoa.matricula ? '<tr><th>Matrícula NEX</th><td>' + e2(pessoa.matricula) + '</td></tr>' : '') +
        '<tr><th>Natureza</th><td>Serviços prestados como autônomo, sem vínculo empregatício, conforme o contrato de prestação de serviços</td></tr></table>' +
        '<h2>3. Valores do ano, mês a mês</h2><table class="v"><thead><tr><th>Referência</th><th>Recibo</th><th>Pagamento</th><th class="n">Bruto</th><th class="n">INSS retido</th><th class="n">IRRF retido</th><th class="n">ISS retido</th><th class="n">Outros descontos</th><th class="n">Líquido</th></tr></thead><tbody>' +
        g.linhas.map(function (l) { return '<tr><td>' + e2(mesTxt(l.mes)) + '</td><td>' + e2(l.tipo + ' ' + l.numero) + (l.assinado ? '' : '<div class="p">aguardando assinatura</div>') + '</td><td>' + e2(l.dataPg || '—') + '<div class="p">' + e2(l.origemData) + '</div></td><td class="n">' + rs(l.bruto) + '</td><td class="n">' + rs(l.inss) + '</td><td class="n">' + rs(l.irrf) + '</td><td class="n">' + rs(l.iss) + '</td><td class="n">' + rs(l.outros) + '</td><td class="n">' + rs(l.liquido) + '</td></tr>'; }).join('') +
        '</tbody><tfoot><tr><th colspan="3">Total do ano</th><th class="n">' + rs(t.bruto) + '</th><th class="n">' + rs(t.inss) + '</th><th class="n">' + rs(t.irrf) + '</th><th class="n">' + rs(t.iss) + '</th><th class="n">' + rs(t.outros) + '</th><th class="n">' + rs(t.liquido) + '</th></tr></tfoot></table>' +
        '<h2>4. Resumo</h2><table><tr><th style="width:52%">Total bruto pago no ano</th><td class="n"><b>' + rs(t.bruto) + '</b></td></tr><tr><th>Contribuição ao INSS retida</th><td class="n">' + rs(t.inss) + '</td></tr><tr><th>Imposto de Renda retido na fonte (IRRF)</th><td class="n">' + rs(t.irrf) + '</td></tr><tr><th>ISS retido</th><td class="n">' + rs(t.iss) + '</td></tr><tr><th>Outros descontos</th><td class="n">' + rs(t.outros) + '</td></tr><tr><th>Total líquido recebido</th><td class="n"><b>' + rs(t.liquido) + '</b></td></tr></table>' +
        '<h2>5. Observações</h2><p>Este informe resume os recibos de pagamento emitidos pela fonte pagadora no NEX em ' + e2(ano) + '. Os valores retidos são os que constam em cada recibo. Cada recibo entra pelo ano da data do pagamento registrado ou, sem ela, da assinatura do recibo; sem nenhuma das duas, pelo mês de referência.' +
        (g.pendentes ? ' ' + g.pendentes + ' recibo(s) ainda estão aguardando a assinatura de quem recebeu.' : '') + '</p><p>O NEX não calcula imposto. Para a declaração do Imposto de Renda, confira com um contador como informar estes rendimentos. Este resumo não substitui documentos que a lei exija da fonte pagadora.</p>' +
        '<p>Emitido em ' + e2(new Date().toLocaleString('pt-BR')) + '.</p></section>';
    }).join('');
    var h = await sha(JSON.stringify({ ano: ano, p: [pessoa.nome, pessoa.cpf], g: gs.map(function (g) { return [g.fonte.cnpj, g.tot, g.linhas.map(function (l) { return [l.mes, l.numero, l.bruto, l.liquido]; })]; }) }));
    return '<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>Informe de rendimentos ' + e2(ano) + ' - ' + e2(pessoa.nome) + '</title><style>@page{size:A4;margin:14mm}body{font-family:Arial,Helvetica,sans-serif;color:#0A1733;font-size:11.5px;margin:22px}h1{font-size:18px;margin:0}h2{font-size:12.5px;margin:16px 0 6px;text-transform:uppercase;letter-spacing:.04em}' +
      '.cab{display:flex;justify-content:space-between;gap:12px;border-bottom:3px solid #0A1733;padding-bottom:10px;margin-bottom:6px}table{width:100%;border-collapse:collapse}td,th{border:1px solid #D5DBEA;padding:5px 7px;text-align:left;vertical-align:top}th{background:#EEF3FB;font-weight:700}.n{text-align:right;white-space:nowrap}.v td,.v th{font-size:10.5px}tfoot th{background:#E2E9F7}.p{color:#5B6B8C;font-size:9.5px}p{line-height:1.5;margin:6px 0}.rod{margin-top:14px;font-size:9.5px;color:#5B6B8C;word-break:break-all}</style></head><body>' +
      corpo + '<div class="rod">Código de conferência (SHA-256): ' + e2(h || 'indisponível') + '</div><script>window.onload=function(){setTimeout(function(){window.print()},350)}<\/script></body></html>';
  }
  function abrirHtml(html) {
    try { var u = URL.createObjectURL(new Blob([html], { type: 'text/html;charset=utf-8' })), a = document.createElement('a'); a.href = u; a.target = '_blank'; a.rel = 'noopener'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 180000); }
    catch (e) { toast('Não foi possível abrir. Permita janelas do navegador.', true); }
  }
  window.NEXINF = { montar: montar, fonteDe: fonteDe, htmlInforme: htmlInforme, totalGeral: totalGeral, anoPadrao: anoPadrao };

  if (APP_PG) app(); else dono();

  /* ===================== APP ===================== */
  function app() {
    var _ext = window.NEX_TABS.extrato; if (!_ext) return;
    var eu = function () { var u = FB.auth.currentUser; return String((u && u.email) || '').toLowerCase(); };
    window.NEX_TABS.extrato = async function (el) {
      var r = await _ext.apply(this, arguments);
      try {
        var ac = el.querySelector('.x22-acoes'); if (!ac || ac.querySelector('#inf27')) return r;
        var b = document.createElement('button'); b.className = 'btn sec sm'; b.id = 'inf27'; b.type = 'button';
        b.innerHTML = '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/></svg> Informe anual';
        b.onclick = abrir; ac.appendChild(b);
      } catch (e) { }
      return r;
    };
    async function dados(em, ano) {
      var rec = docs(await FB.db.collection('nexRecibos').where('email', '==', em).get()), pg = [];
      try { pg = docs(await FB.db.collection('nexPagos').where('email', '==', em).get()); }
      catch (e) { var ms = []; for (var m = 1; m <= 12; m++) ms.push(ano + '-' + String(m).padStart(2, '0'), (+ano - 1) + '-12'); ms = ms.filter(function (x, i) { return ms.indexOf(x) === i; });
        pg = (await Promise.all(ms.map(function (m) { return FB.db.collection('nexPagos').doc(m + '_' + NB.ch(em)).get().then(function (s) { return s.exists ? s.data() : null; }).catch(function () { return null; }); }))).filter(Boolean); }
      return { rec: rec, pg: pg };
    }
    function abrir() {
      var em = String(N.quem || eu()).toLowerCase(), d = N.d || {}, ano = anoPadrao();
      var corpo = function () { return '<label class="f" style="display:flex;flex-direction:column;gap:5px;font-size:12.5px;font-weight:600;color:var(--muted)">Ano<select class="inp" id="inf27a">' + anos().map(function (a) { return '<option' + (a === ano ? ' selected' : '') + '>' + a + '</option>'; }).join('') + '</select></label><div id="inf27b" style="margin-top:12px"><div class="sk" style="height:120px"></div></div>'; };
      janelaNx('Informe anual de rendimentos', corpo(), '<button class="btn sec" data-x>Fechar</button><button class="btn" id="inf27p" disabled>Gerar o PDF</button>', null, function (m) {
        var G = null, pes = null;
        var pinta = async function () {
          var box = m.querySelector('#inf27b'), bt = m.querySelector('#inf27p'); box.innerHTML = '<div class="sk" style="height:120px"></div>'; bt.disabled = true;
          try {
            var x = await dados(em, ano); G = montar(ano, x.rec, x.pg); var t = totalGeral(G), r0 = (G[0] && G[0].linhas[0]) || {};
            pes = { nome: r0.nome || (d.eu && d.eu.nome) || em, cpf: r0.cpf || '', matricula: r0.matricula || (d.eu && d.eu.matricula) || '' };
            box.innerHTML = G.length ? '<div class="x22-nota">' + '<span>Em ' + e2(ano) + ': <b>' + t.n + ' recibo(s)</b>, ' + rs(t.bruto) + ' bruto, ' + rs(t.inss + t.irrf + t.iss) + ' retido e <b>' + rs(t.liquido) + ' líquido</b>.' + (G.length > 1 ? ' São ' + G.length + ' fontes pagadoras, uma página para cada.' : '') + '</span></div><p style="color:var(--muted);font-size:12.5px;margin:8px 0 0">O informe resume os seus recibos do NEX. Para declarar no Imposto de Renda, confira com um contador.</p>'
              : '<div class="x22-nota wa"><span>Nenhum recibo seu em ' + e2(ano) + '. O informe sai a partir dos recibos que a proprietária envia no fechamento de cada mês.</span></div>';
            bt.disabled = !G.length;
          } catch (e) { box.innerHTML = '<div class="x22-nota wa"><span>Não consegui ler os seus recibos agora. Tente de novo em instantes.</span></div>'; }
        };
        m.querySelector('#inf27a').onchange = function (e) { ano = e.target.value; pinta(); };
        m.querySelector('#inf27p').onclick = async function () { if (!G || !G.length) return; abrirHtml(await htmlInforme(ano, pes, G)); };
        pinta();
      });
    }
  }

  /* ===================== NEX DONO ===================== */
  function dono() {
    SV.inf27 = '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h2M9 17h6M14 13h1"/>';
    var gE = MENU.find(function (g) { return g[0] === 'EQUIPE'; });
    if (gE && !gE[1].some(function (x) { return x[0] === 'informe'; })) { var ic2 = gE[1].findIndex(function (x) { return x[0] === 'contratos'; }); gE[1].splice(ic2 >= 0 ? ic2 + 1 : gE[1].length, 0, ['informe', 'Informe de rendimentos', 'inf27']); }
    var I = { ano: anoPadrao(), cache: {} };
    async function ler(ano) {
      if (I.cache[ano]) return I.cache[ano];
      var r = await Promise.all([FB.db.collection('nexRecibos').get().then(docs), FB.db.collection('nexPagos').get().then(docs).catch(function () { return []; })]);
      return (I.cache[ano] = { rec: r[0], pg: r[1] });
    }
    var _carregar = carregar; carregar = async function () { I.cache = {}; return _carregar.apply(this, arguments); };
    var padrao = function (email) { try { return NEXEXT.dono.contratante(cadDe(email) || {}); } catch (e) { return null; } };
    function porPessoa(x, ano) {
      var emails = {}; x.rec.forEach(function (r) { if (r.email) emails[String(r.email).toLowerCase()] = 1; });
      return Object.keys(emails).map(function (em) {
        var gs = montar(ano, x.rec.filter(function (r) { return String(r.email).toLowerCase() === em; }), x.pg.filter(function (p) { return String(p.email).toLowerCase() === em; }), padrao(em));
        var p = pessoa(em), c = cadDe(em) || {}, r0 = (gs[0] && gs[0].linhas[0]) || {};
        return { email: em, nome: r0.nome || c.nome || p.nome || em, cpf: r0.cpf || c.cpf || '', matricula: r0.matricula || p.matricula || '', gs: gs, t: totalGeral(gs) };
      }).filter(function (o) { return o.t.n > 0; }).sort(function (a, b) { return String(a.nome).localeCompare(String(b.nome)); });
    }
    VIEWS.informe = function (el) {
      cab('Informe de rendimentos', 'O total que cada pessoa recebeu no ano, a partir dos recibos do NEX, em PDF para o Imposto de Renda. A equipe não é CLT: cada pessoa declara o que recebeu como autônoma.');
      el.innerHTML = '<div class="sk" style="height:200px"></div>'; var ano = I.ano;
      ler(ano).then(function (x) {
        if (D.view !== 'informe' || I.ano !== ano) return;
        var L = porPessoa(x, ano), t = { bruto: 0, ret: 0, liq: 0 }; L.forEach(function (o) { t.bruto += o.t.bruto; t.ret += o.t.inss + o.t.irrf + o.t.iss; t.liq += o.t.liquido; });
        el.innerHTML = '<div class="barra"><label class="f" style="flex-direction:row;align-items:center;gap:8px">Ano<select class="sel" id="inf27a" style="width:auto">' + anos().map(function (a) { return '<option' + (a === ano ? ' selected' : '') + '>' + a + '</option>'; }).join('') + '</select></label><span class="sp"></span></div>' +
          '<div class="alerta in">' + ic('alerta') + '<span>O informe só resume os recibos enviados no Fechamento do mês (os cancelados ficam fora). Ele não calcula imposto: as retenções são as que você pôs em cada recibo. A declaração em ' + (+ano + 1) + ' é de cada pessoa, com o contador dela.</span></div>' +
          '<div class="kpis"><div class="kpi"><span class="ic" style="background:#EEF3FF;color:#1A5CFF">' + ic('grupo') + '</span><div><b>' + L.length + '</b><span>pessoa(s) com recibo em ' + ano + '</span></div></div><div class="kpi"><span class="ic" style="background:#E3F6EC;color:#0E9F5B">' + ic('moeda') + '</span><div><b>' + brl(t.bruto) + '</b><span>bruto no ano</span></div></div><div class="kpi"><span class="ic" style="background:#FEF0C7;color:#B54708">' + ic('doc') + '</span><div><b>' + brl(t.ret) + '</b><span>retido (INSS, IRRF, ISS)</span></div></div></div>' +
          '<section class="card"><h2>' + ic('inf27') + 'Pessoas</h2>' + (L.length ? '<div class="tw"><table><thead><tr><th>Pessoa</th><th class="n">Recibos</th><th class="n">Bruto</th><th class="n">Retido</th><th class="n">Líquido</th><th></th></tr></thead><tbody>' +
          L.map(function (o, i) { var pend = o.gs.reduce(function (s, g) { return s + g.pendentes; }, 0);
            return '<tr><td><b>' + e2(o.nome) + '</b><div class="un">' + e2([o.matricula, o.cpf ? 'CPF ' + o.cpf : 'sem CPF no recibo', o.gs.length > 1 ? o.gs.length + ' fontes pagadoras' : ''].filter(Boolean).join(' · ')) + '</div>' + (pend ? '<div class="un" style="color:var(--warn)">' + pend + ' recibo(s) sem assinatura</div>' : '') + '</td><td class="n">' + o.t.n + '</td><td class="n">' + brl(o.t.bruto) + '</td><td class="n">' + brl(o.t.inss + o.t.irrf + o.t.iss) + '</td><td class="n"><b>' + brl(o.t.liquido) + '</b></td>' +
              '<td class="n"><div style="display:flex;gap:6px;justify-content:flex-end;flex-wrap:wrap"><button class="btn sec sm" data-inf27p="' + i + '">' + ic('imprimir', 15) + 'PDF</button><button class="btn sec sm" data-inf27v="' + i + '">' + ic('sino', 15) + 'Avisar no app</button></div></td></tr>'; }).join('') +
          '</tbody></table></div>' : '<div class="vazio">Nenhum recibo em ' + ano + '. O informe sai a partir dos recibos que você envia no Fechamento do mês.</div>') + '</section>';
        $('#inf27a', el).onchange = function (e) { I.ano = e.target.value; VIEWS.informe(el); };
        $$('[data-inf27p]', el).forEach(function (b) { b.onclick = async function () { var o = L[+b.dataset.inf27p]; abrirHtml(await htmlInforme(ano, o, o.gs)); }; });
        $$('[data-inf27v]', el).forEach(function (b) { b.onclick = async function () { var o = L[+b.dataset.inf27v];
          if (!(await confirma('Mandar um comunicado no NEX para ' + e2(o.nome) + ' avisando que o informe de rendimentos de ' + ano + ' está no app?'))) return; b.disabled = true;
          try { await FB.db.collection('nexAvisos').add({ tipo: 'comunicado', titulo: ('Informe de rendimentos ' + ano).slice(0, 80), texto: 'O seu informe de rendimentos de ' + ano + ' está no NEX, em Extrato e recibo > Informe anual. Ele soma os recibos do ano (' + rs(o.t.bruto) + ' bruto, ' + rs(o.t.liquido) + ' líquido). Para declarar no Imposto de Renda, confira com um contador.', alvos: [NB.ch(o.email)], criadoEm: agoraISO(), arquivado: false, por: FB.auth.currentUser.email.toLowerCase() });
            toast('Comunicado enviado no NEX.'); b.textContent = 'Avisado'; } catch (e) { b.disabled = false; toast(erroTxt(e), true); } }; });
      }).catch(function (e) { el.innerHTML = '<div class="card vazio">Não consegui ler os recibos: ' + e2(e.message || '') + '. Toque em Atualizar.</div>'; });
    };
  }
})();
