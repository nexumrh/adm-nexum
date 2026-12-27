/* =====================================================================
   NEX (27/12/2026): acelerador de comissão por faixa
   Um arquivo só, carregado no app da equipe (nex.html) e no NEX dono (nex-dono.html), depois do nex-extrato-22dez.js.
   - NEX dono > METAS > "Acelerador de comissão": a proprietária liga, cria as faixas (por exemplo, a partir de 110% da
     meta ganha +2% e a partir de 120% ganha +4%), escolhe se o percentual a mais vale só para as vendas que passam
     da meta ou para todas as vendas do mês, e onde vale: vendas de planos (comissão em %) e produtos do NEX com meta.
     Fica em nexFechamentos/acelerador (a equipe já lê nexFechamentos e só a proprietária grava). Nada para colar.
   - A conta entra no extrato do mês como uma linha a mais (NEXEXT_PLUGINS do nex-extrato-22dez.js), por isso aparece
     igual no app, no Meu bônus, no Fechamento, no recibo e na lista de PIX.
   - App: em Como eu ganho aparecem as faixas.
   Para voltar como era: tirar a linha <script src="nex-acelerador-27dez.js"> do nex.html e do nex-dono.html.
   ===================================================================== */
(function () {
  'use strict';
  if (window.__nexAcel27) return; window.__nexAcel27 = true;
  var DONO_PG = typeof VIEWS !== 'undefined' && typeof MENU !== 'undefined' && typeof D !== 'undefined';
  var APP_PG = !DONO_PG && typeof N !== 'undefined' && !!window.NEX_TABS;
  if (!DONO_PG && !APP_PG) return;
  var NB = window.NEXB; if (!NB) return;

  var e2 = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var rs = function (v) { return (+v || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }); };
  var r2 = function (v) { return Math.round((+v || 0) * 100) / 100; };
  var pc = function (v) { return (+v || 0).toLocaleString('pt-BR', { maximumFractionDigits: 2 }) + '%'; };

  /* ---------- configuração ---------- */
  var PADRAO = { ligado: false, faixas: [{ pct: 110, extra: 2 }, { pct: 120, extra: 4 }], modo: 'acima', planos: true, produtos: false };
  function normaliza(c) {
    c = c || {}; var f = (Array.isArray(c.faixas) ? c.faixas : []).map(function (x) { return { pct: Math.round(+x.pct || 0), extra: r2(+x.extra || 0) }; })
      .filter(function (x) { return x.pct > 100 && x.pct <= 1000 && x.extra > 0 && x.extra <= 100; }).sort(function (a, b) { return a.pct - b.pct; });
    var u = []; f.forEach(function (x) { if (!u.some(function (y) { return y.pct === x.pct; })) u.push(x); });
    var o = { ligado: !!c.ligado, faixas: u, modo: c.modo === 'todas' ? 'todas' : 'acima', planos: c.planos !== false, produtos: !!c.produtos, desde: /^\d{4}-\d{2}$/.test(c.desde || '') ? c.desde : '', atualizadoEm: c.atualizadoEm || '', por: c.por || '' };
    o.anteriores = (Array.isArray(c.anteriores) ? c.anteriores : []).filter(function (a) { return a && /^\d{4}-\d{2}$/.test(a.desde || ''); }).map(function (a) { var n = normaliza(Object.assign({}, a, { anteriores: [] })); delete n.anteriores; return n; }).slice(-24);
    return o;
  }
  // a configuração que vale para o mês (cada mudança vale a partir do mês escolhido; os meses de antes ficam com a regra de antes)
  function cfgDoMes(c, mes) {
    if (!c.desde || mes >= c.desde) return c;
    var a = (c.anteriores || []).filter(function (x) { return x.desde <= mes; }).sort(function (x, y) { return x.desde.localeCompare(y.desde); }).pop();
    return a || { ligado: false, faixas: [] };
  }
  var A = { cfg: normaliza({}), lido: false };
  async function carregarCfg() {
    try { var s = await FB.db.collection('nexFechamentos').doc('acelerador').get(); A.cfg = normaliza(s.exists ? s.data() : {}); A.lido = true; }
    catch (e) { A.erro = e; }
    return A.cfg;
  }
  // percentual a mais para quem chegou a "p"% da meta (a maior faixa alcançada)
  function extraDe(p, faixas) { var f = (faixas || []).filter(function (x) { return p >= x.pct; }).pop(); return f ? f : null; }

  function vendaNova(x, g) { g = g || {}; if (x.nova === true || x.parcela === 1) return true; if (x.nova === false || +x.parcela > 1) return false; return !(+g.pctRec && +g.pct1 !== +g.pctRec && x.pct != null && +x.pct === +g.pctRec); }

  /* ---------- a conta (pura, testável) ----------
     itens: [{ id, data, base, conta }] em ordem de data; meta: número; cfg: { faixas, modo }
     devolve [{ faixa, extra, itens: n, base, valor, conta }] */
  function aplicar(itens, meta, real, cfg) {
    var out = {}, fx = cfg.faixas || []; if (!(meta > 0) || !fx.length) return [];
    var todas = cfg.modo === 'todas', fTodas = todas ? extraDe((real != null ? real : itens.length) / meta * 100, fx) : null;
    itens.forEach(function (it, i) {
      var f = todas ? fTodas : extraDe((i + 1) / meta * 100, fx); if (!f) return;
      var k = f.pct + '|' + (it.conta ? 1 : 0), o = out[k] || (out[k] = { faixa: f.pct, extra: f.extra, itens: 0, base: 0, valor: 0, conta: !!it.conta });
      o.itens++; o.base = r2(o.base + (+it.base || 0)); o.valor = r2(o.valor + (+it.base || 0) * f.extra / 100);
    });
    return Object.keys(out).map(function (k) { return out[k]; }).filter(function (o) { return o.valor > 0; }).sort(function (a, b) { return a.faixa - b.faixa || b.conta - a.conta; });
  }

  // plugin do extrato: x = o mesmo objeto do NEXEXT.calcular; add(grupo, linha)
  function plugin(x, add) {
    var c = cfgDoMes(A.cfg, x.mes || NB.mesBR()); if (!c.ligado || !c.faixas.length) return;
    var faixaTxt = function (o) { return 'A partir de ' + o.faixa + '% da meta: +' + pc(o.extra); };
    // 1. vendas de planos (comissão em % do conector)
    var d = x.d;
    if (c.planos && d) {
      var r = d.resumo || {}, meta = +((r.meta || {}).vendas) || 0, g = d.regras || {};
      if (meta > 0) {
        var vs = (d.itens || []).filter(function (it) { return it.tipo === 'venda' && it.status !== 'estornada' && vendaNova(it, g) && +it.base > 0; })
          .slice().sort(function (a, b) { return String(a.data || '').localeCompare(String(b.data || '')); })
          .map(function (it, k) { return { id: k, data: it.data, base: +it.base, conta: !r.travada && it.status !== 'garantia' }; });
        var real = r.vendas != null ? +r.vendas : vs.length;
        aplicar(vs, meta, real, c).forEach(function (o, i) {
          add('comissao', { id: 'acv' + i, desc: 'Acelerador de comissão', sub: faixaTxt(o) + ' sobre ' + o.itens + ' venda(s) de ' + rs(o.base) + (c.modo === 'todas' ? ' (todas as vendas do mês)' : ' (vendas acima da meta)'),
            valor: o.valor, conta: o.conta, sit: o.conta ? ['Meta passada', 'ok'] : ['Aguardando a meta', 'wa'], ref: { tipo: 'acel', k: 'venda|acel|' + o.faixa } });
        });
      }
    }
    // 2. produtos do NEX com meta no mês (o percentual a mais é sobre o valor do produto)
    if (c.produtos) {
      (x.extras || []).filter(function (e) { return e.tipo === 'produto' && e.produtoId && +e.alvo > 0; }).forEach(function (e) {
        var ls = (x.lanc || []).filter(function (l) { return l.mes === x.mes && l.produtoId === e.produtoId && NB.situacao(l, x.fechado) === 'validado'; })
          .slice().sort(function (a, b) { return String(a.criadoEm || '').localeCompare(String(b.criadoEm || '')); });
        if (!ls.length) return;
        var its = ls.map(function (l) { return { id: l.id, data: l.criadoEm, base: +l.valor || 0, conta: true }; });
        aplicar(its, +e.alvo, ls.length, c).forEach(function (o, i) {
          add('produto', { id: 'acp' + e.produtoId + i, desc: 'Acelerador: ' + (e.nome || ls[0].produtoNome || 'produto'), sub: faixaTxt(o) + ' sobre ' + o.itens + ' validado(s) de ' + rs(o.base),
            valor: o.valor, conta: true, sit: ['Meta passada', 'ok'], ref: { tipo: 'acel', id: ls[ls.length - 1].id } });
        });
      });
    }
  }
  (window.NEXEXT_PLUGINS = window.NEXEXT_PLUGINS || []).push(plugin);
  window.NEXACEL = { aplicar: aplicar, normaliza: normaliza, cfgDoMes: cfgDoMes, extraDe: extraDe, carregar: carregarCfg, get cfg() { return A.cfg; }, set cfg(v) { A.cfg = normaliza(v); } };

  // a configuração é lida antes de cada carga (troca de mês, Atualizar)
  var _carr = carregar;
  carregar = async function () { await carregarCfg(); return _carr.apply(this, arguments); };

  function resumoTxt(c) {
    if (!c.ligado || !c.faixas.length) return '';
    var onde = [c.planos ? 'nas vendas de planos' : '', c.produtos ? 'nos produtos do NEX com meta' : ''].filter(Boolean).join(' e ');
    return 'Passou da meta, o percentual sobe: ' + c.faixas.map(function (f) { return 'a partir de ' + f.pct + '% da meta, +' + pc(f.extra); }).join('; ') + '. ' +
      (c.modo === 'todas' ? 'O percentual a mais vale para todas as vendas do mês' : 'O percentual a mais vale para cada venda que passa da meta') + (onde ? ', ' + onde : '') + '.';
  }

  if (APP_PG) app(); else dono();

  /* ===================== APP ===================== */
  function app() {
    var _reg = window.NEX_TABS.regras || (typeof tRegras === 'function' ? tRegras : null);
    if (!_reg) return;
    window.NEX_TABS.regras = function (el) {
      var r = _reg.apply(this, arguments);
      try {
        var t = resumoTxt(cfgDoMes(A.cfg, (N.d && N.d.mes) || NB.mesBR())), s = el.querySelector('#s-regras');
        if (t && s && !s.querySelector('[data-acel27]')) {
          var w = document.createElement('div'); w.className = 'regra'; w.setAttribute('data-acel27', '1'); w.innerHTML = '<b>Acelerador</b><span>' + e2(t) + '</span>';
          var ult = s.querySelector('.regra:last-of-type'); if (ult) ult.parentNode.insertBefore(w, ult); else s.appendChild(w);
        }
      } catch (e) { }
      return r;
    };
  }

  /* ===================== NEX DONO ===================== */
  function dono() {
    SV.acel = '<path d="M12 21a9 9 0 1 1 9-9"/><path d="m12 12 5-5M16 3h5v5"/>';
    var gM = MENU.find(function (g) { return g[0] === 'METAS'; });
    if (gM && !gM[1].some(function (x) { return x[0] === 'acel'; })) { var ir = gM[1].findIndex(function (x) { return x[0] === 'regras'; }); gM[1].splice(ir >= 0 ? ir + 1 : gM[1].length, 0, ['acel', 'Acelerador de comissão', 'acel']); }
    var css = document.createElement('style');
    css.textContent = [
      '.ac27-fx{display:grid;gap:8px}.ac27-l{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr) auto;gap:8px;align-items:end}',
      '.ac27-af{display:flex;align-items:stretch;border:1px solid var(--line);border-radius:10px;overflow:hidden;background:#fff}.ac27-af:focus-within{border-color:var(--azul);box-shadow:0 0 0 3px #DCE6FF}',
      '.ac27-af b{display:grid;place-items:center;padding:0 11px;background:#F6F8FC;color:var(--muted);font-size:13px;white-space:nowrap}.ac27-af input{flex:1;min-width:0;border:0;outline:0;padding:9px 11px;font-size:14.5px;font-weight:600;color:var(--navy);background:transparent}',
      '.ac27-x{all:unset;cursor:pointer;width:36px;height:38px;display:grid;place-items:center;border-radius:10px;color:var(--muted);border:1px solid var(--line)}.ac27-x:hover{background:var(--bad-s);color:var(--bad)}',
      '.ac27-op{display:grid;gap:8px}.ac27-op label{display:flex;gap:10px;align-items:flex-start;padding:11px 13px;border:1px solid var(--line);border-radius:12px;cursor:pointer;font-size:13.5px}.ac27-op label:has(input:checked){border-color:var(--azul);background:#F3F7FF}',
      '.ac27-op input{margin-top:2px;width:17px;height:17px;flex:none}.ac27-op span{color:var(--muted);font-size:12.5px;display:block;margin-top:2px}',
      '.ac27-ex{background:#F6F8FC;border-radius:12px;padding:12px 14px;font-size:13px;line-height:1.55;color:#344054}.ac27-ex table{margin-top:8px}',
      '.ac27-g{display:grid;grid-template-columns:minmax(0,1fr) 330px;gap:16px;align-items:start}@media(max-width:1100px){.ac27-g{grid-template-columns:1fr}}',
      '.ac27-sw{display:flex;gap:12px;align-items:flex-start;padding:14px;border:1px solid var(--line);border-radius:14px;cursor:pointer;position:relative;background:#fff}.ac27-sw input{position:absolute;opacity:0;width:1px;height:1px}',
      '.ac27-sw i{flex:none;width:40px;height:23px;border-radius:99px;background:#D0D5DD;position:relative;transition:background .18s;margin-top:1px}.ac27-sw i:after{content:"";position:absolute;top:3px;left:3px;width:17px;height:17px;border-radius:50%;background:#fff;box-shadow:0 1px 2px rgba(0,0,0,.2);transition:transform .18s}',
      '.ac27-sw input:checked+i{background:var(--azul)}.ac27-sw input:checked+i:after{transform:translateX(17px)}.ac27-sw input:focus-visible+i{outline:3px solid #DCE6FF}.ac27-sw b{display:block;font-size:14.5px}.ac27-sw span{display:block;color:var(--muted);font-size:13px;margin-top:2px}'
    ].join('\n');
    document.head.appendChild(css);

    // mês atual e os dois seguintes (e o mês da regra salva, se for antes)
    function mesesDesde(c) { var l = [], b = NB.mesBR(); for (var k = 0; k < 3; k++) { var p = b.split('-').map(Number), dt = new Date(Date.UTC(p[0], p[1] - 1 + k, 15)); l.push(dt.toISOString().slice(0, 7)); } return l; }
    var linhaFx = function (f, i) { return '<div class="ac27-l" data-ac27fx="' + i + '"><label class="f">A partir de<div class="ac27-af"><input type="number" min="101" max="1000" step="1" inputmode="numeric" data-ac27p value="' + (+f.pct || '') + '" aria-label="A partir de quantos por cento da meta"><b>% da meta</b></div></label>' +
      '<label class="f">O percentual sobe<div class="ac27-af"><b>+</b><input type="number" min="0.1" max="100" step="0.1" inputmode="decimal" data-ac27e value="' + (+f.extra || '') + '" aria-label="Pontos percentuais a mais"><b>%</b></div></label>' +
      '<button type="button" class="ac27-x" data-ac27xx aria-label="Tirar esta faixa">' + ic('x', 16) + '</button></div>'; };

    VIEWS.acel = function (el) {
      cab('Acelerador de comissão', 'Quem passa de 100% da meta ganha um percentual a mais por faixa. A conta entra sozinha no extrato do mês de cada pessoa, no recibo e na lista de PIX.');
      var c = A.cfg, ini = '';
      el.innerHTML = (A.erro ? '<div class="alerta wa">' + ic('alerta') + '<span>Não consegui ler o acelerador salvo. Toque em Atualizar.</span></div>' : '') +
        '<div class="ac27-g"><div>' +
        '<label class="ac27-sw card" style="margin-bottom:16px"><input type="checkbox" id="ac27on"' + (c.ligado ? ' checked' : '') + '><i aria-hidden="true"></i><div><b>Acelerador ligado</b><span>Desligado, ninguém ganha o percentual a mais. As faixas ficam guardadas.</span></div></label>' +
        '<section class="card"><h2>' + ic('acel') + 'Faixas</h2><p class="h">Vale a maior faixa alcançada. O percentual a mais é somado ao que a pessoa já ganha: com 5% de comissão e +2%, a venda passa a render 7%.</p>' +
        '<div class="ac27-fx" id="ac27fx">' + (c.faixas.length ? c.faixas : PADRAO.faixas).map(linhaFx).join('') + '</div><button type="button" class="btn sec sm" id="ac27add" style="margin-top:10px">' + ic('mais', 14) + 'Adicionar faixa</button></section>' +
        '<section class="card"><h2>' + ic('alvo') + 'Em quais vendas</h2><p class="h">Escolha se o percentual a mais vale só para o que passa da meta ou para o mês inteiro.</p><div class="ac27-op">' +
        '<label><input type="radio" name="ac27m" value="acima"' + (c.modo !== 'todas' ? ' checked' : '') + '><div><b>Só nas vendas que passam da meta</b><span>Meta de 10 vendas: da 11ª em diante cada venda ganha o percentual da faixa em que ela cai (11ª = 110%, 12ª = 120%).</span></div></label>' +
        '<label><input type="radio" name="ac27m" value="todas"' + (c.modo === 'todas' ? ' checked' : '') + '><div><b>Em todas as vendas do mês</b><span>Fechou o mês em 120% da meta: todas as vendas do mês ganham o percentual dessa faixa. Custa mais e puxa mais.</span></div></label></div></section>' +
        '<section class="card"><h2>' + ic('caixa') + 'Onde vale</h2><div class="ac27-op">' +
        '<label><input type="checkbox" id="ac27pl"' + (c.planos ? ' checked' : '') + '><div><b>Vendas de planos (NEXUM RH)</b><span>Usa a meta de vendas do mês de cada pessoa. O percentual a mais é sobre o valor da 1ª mensalidade das vendas novas. Venda estornada não conta.</span></div></label>' +
        '<label><input type="checkbox" id="ac27pr"' + (c.produtos ? ' checked' : '') + '><div><b>Produtos do NEX com meta</b><span>Para cada produto com meta em Metas do mês (NexumCell, DATACON, Plano Fidelidade, upgrades). O percentual a mais é sobre o valor do produto validado.</span></div></label></div></section>' +
        '<section class="card"><h2>' + ic('relogio') + 'A partir de quando</h2><p class="h">Os meses de antes continuam com a regra de antes, para não mudar o que já foi fechado e pago.</p><label class="f" style="max-width:320px">Vale a partir de<select class="sel" id="ac27d">' + mesesDesde(c).map(function (m) { return '<option value="' + m + '"' + (m === (c.desde && c.desde >= NB.mesBR() ? c.desde : NB.mesBR()) ? ' selected' : '') + '>' + e2(mesNome(m)) + '</option>'; }).join('') + '</select></label>' +
        (c.desde && c.desde < NB.mesBR() ? '<p class="un" style="margin:8px 0 0">A regra salva vale desde ' + e2(mesNome(c.desde)) + '.</p>' : '') + '</section>' +
        '<div style="display:flex;gap:8px;justify-content:flex-end;align-items:center;flex-wrap:wrap"><span class="un" id="ac27st"></span><button class="btn sec" id="ac27des">Desfazer</button><button class="btn" id="ac27sal">' + ic('ok', 15) + 'Salvar acelerador</button></div>' +
        '</div><aside class="card" style="position:sticky;top:16px"><h2>' + ic('moeda') + 'Simule</h2><p class="h">Veja quanto uma pessoa ganha a mais com estas faixas.</p>' +
        '<div class="fg" style="grid-template-columns:1fr 1fr"><label class="f">Meta de vendas<input class="inp" id="ac27sm" type="number" min="1" step="1" value="10"></label><label class="f">Vendas no mês<input class="inp" id="ac27sv" type="number" min="0" step="1" value="13"></label>' +
        '<label class="f">Valor de cada venda (R$)<input class="inp" id="ac27sb" type="number" min="0" step="0.01" value="189"></label><label class="f">Comissão normal (%)<input class="inp" id="ac27sp" type="number" min="0" max="100" step="0.5" value="10"></label></div>' +
        '<div class="ac27-ex" id="ac27sim" style="margin-top:12px" aria-live="polite"></div></aside></div>' +
        (c.atualizadoEm ? '<p class="un" style="margin-top:6px">Última mudança em ' + e2(quando(c.atualizadoEm)) + '.</p>' : '');
      var ler = function () {
        return normaliza({ desde: ($('#ac27d', el) || {}).value || NB.mesBR(), anteriores: c.anteriores, ligado: $('#ac27on', el).checked, modo: ($('input[name=ac27m]:checked', el) || {}).value, planos: $('#ac27pl', el).checked, produtos: $('#ac27pr', el).checked,
          faixas: $$('[data-ac27fx]', el).map(function (r) { return { pct: +$('[data-ac27p]', r).value || 0, extra: +$('[data-ac27e]', r).value || 0 }; }) });
      };
      var sim = function () {
        var o = ler(), m = Math.max(1, Math.round(+$('#ac27sm', el).value || 1)), v = Math.max(0, Math.round(+$('#ac27sv', el).value || 0)), b = +$('#ac27sb', el).value || 0, p = +$('#ac27sp', el).value || 0;
        var its = []; for (var i = 0; i < v; i++) its.push({ id: i, base: b, conta: true });
        var res = aplicar(its, m, v, o), tot = res.reduce(function (s, x) { return s + x.valor; }, 0), normal = v * b * p / 100;
        var st = $('#ac27st', el), mud = JSON.stringify(o) !== ini; st.textContent = mud ? 'Alterações não salvas' : ''; st.style.color = mud ? 'var(--warn)' : '';
        $('#ac27sim', el).innerHTML = (!o.faixas.length ? '<b>Crie pelo menos uma faixa acima de 100%.</b>' : '<div>' + v + ' venda(s) com meta de ' + m + ' = <b>' + Math.round(v / m * 100) + '% da meta</b>.</div>' +
          '<div class="tw"><table><tbody><tr><td>Comissão normal</td><td class="n">' + rs(normal) + '</td></tr>' + res.map(function (x) { return '<tr><td>+' + pc(x.extra) + ' em ' + x.itens + ' venda(s)</td><td class="n">' + rs(x.valor) + '</td></tr>'; }).join('') +
          '<tr><td><b>Total com o acelerador</b></td><td class="n"><b>' + rs(normal + tot) + '</b></td></tr></tbody></table></div>' + (res.length ? '' : '<div style="margin-top:6px">Com estes números o acelerador ainda não entra.</div>')) +
          (o.ligado ? '' : '<div style="margin-top:8px;color:var(--warn);font-weight:600">O acelerador está desligado.</div>');
      };
      var ligaX = function () { $$('[data-ac27xx]', el).forEach(function (b) { b.onclick = function () { b.closest('[data-ac27fx]').remove(); sim(); }; }); };
      $('#ac27add', el).onclick = function () { var l = ler().faixas, u = l.length ? l[l.length - 1] : { pct: 100, extra: 0 }; $('#ac27fx', el).insertAdjacentHTML('beforeend', linhaFx({ pct: u.pct + 10, extra: r2(u.extra + 2) }, Date.now())); ligaX(); sim(); };
      ini = JSON.stringify(ler()); ligaX(); el.oninput = sim; el.onchange = sim; sim();
      $('#ac27des', el).onclick = function () { VIEWS.acel(el); };
      $('#ac27sal', el).onclick = async function () {
        var o = ler(), b = this; if (o.ligado && !o.faixas.length) return toast('Crie pelo menos uma faixa acima de 100% da meta, com o percentual a mais.', true);
        if (o.ligado && !o.planos && !o.produtos) return toast('Escolha onde o acelerador vale: vendas de planos, produtos ou os dois.', true);
        var bruto = $$('[data-ac27fx]', el).length; if (bruto > o.faixas.length && !(await confirma('Algumas faixas estão vazias, repetidas ou abaixo de 101% e não serão salvas. Salvar as outras?'))) return;
        b.disabled = true;
        // a regra de antes fica guardada para os meses de antes
        var ant = (c.anteriores || []).filter(function (a) { return a.desde < o.desde; });
        if (c.desde && c.desde < o.desde && (A.lido || c.atualizadoEm)) { var v = { desde: c.desde, ligado: c.ligado, faixas: c.faixas, modo: c.modo, planos: c.planos, produtos: c.produtos }; ant = ant.filter(function (a) { return a.desde !== c.desde; }).concat([v]); }
        else if (!c.desde && c.atualizadoEm && c.ligado) ant = ant.concat([{ desde: '2000-01', ligado: c.ligado, faixas: c.faixas, modo: c.modo, planos: c.planos, produtos: c.produtos }]);
        try { var x = { desde: o.desde, anteriores: ant.slice(-24), ligado: o.ligado, faixas: o.faixas, modo: o.modo, planos: o.planos, produtos: o.produtos, atualizadoEm: agoraISO(), por: FB.auth.currentUser.email.toLowerCase() };
          await FB.db.collection('nexFechamentos').doc('acelerador').set(x); A.cfg = normaliza(x); toast(o.ligado ? 'Acelerador salvo. Já entra no extrato de quem passou da meta.' : 'Acelerador salvo e desligado.'); VIEWS.acel(el); }
        catch (e) { b.disabled = false; toast(erroTxt(e), true); }
      };
    };

    // Regras de pagamento: uma linha sobre o acelerador, com o atalho
    var _regras = VIEWS.regras;
    if (_regras) VIEWS.regras = async function (el) {
      var r = await _regras.apply(this, arguments);
      try { var res = el.querySelector('#rgRes'); if (res && !el.querySelector('[data-ac27r]')) { var li = document.createElement('li'); li.setAttribute('data-ac27r', '1'); li.innerHTML = '<span>' + (A.cfg.ligado && A.cfg.faixas.length ? e2(resumoTxt(A.cfg)) : 'Acelerador de comissão desligado.') + ' <button type="button" class="btn sec sm" data-ac27ir style="margin-left:4px">Acelerador</button></span>'; res.appendChild(li);
        var obs = new MutationObserver(function () { if (!res.querySelector('[data-ac27r]')) { res.appendChild(li); } }); obs.observe(res, { childList: true });
        li.querySelector('[data-ac27ir]').onclick = function () { obs.disconnect(); D.view = 'acel'; pintar(); scrollTo({ top: 0 }); }; } } catch (e) { }
      return r;
    };
  }
})();
