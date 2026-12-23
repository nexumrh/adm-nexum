/* =====================================================================
   NEX (23/12/2026): Performance e Bônus por categoria
   Um arquivo só, carregado no app da equipe (nex.html) e no NEX dono (nex-dono.html).
   APP (nex.html)
   - Aba nova "Performance" no topo do grupo MEU MÊS: um cartão por categoria (meta) com o anel da tendência
     (quanto vai fechar no fim do mês no ritmo de hoje, em % da meta), a comparação com o mês passado, a tendência
     real, quantidade e valor, a barra de atingimento, o realizado e a meta. Vermelho abaixo da meta, azul acima.
     Filtros: período (mês) e tipo (vendas ou serviços); "Ver necessidade diária" mostra quanto falta por dia útil.
   - "Meu bônus" com totais (bônus das vendas, dos serviços, extra, lançamentos, total geral e metas atingidas),
     tabela por categoria (meta, realizado, % e bônus) e Exportar planilha. A conta é a mesma do Extrato
     (NEXEXT.calcular) mais a meta da equipe e menos o desconto do ponto, quando a regra está ligada.
   - Menu lateral rola sozinho e as telas usam a largura toda (as janelas não mudam).
   NEX DONO (nex-dono.html)
   - METAS > "Categorias do app": a proprietária escolhe se cada categoria aparece como Venda ou Serviço,
     se aparece no app e a ordem. As metas continuam em Metas do mês e as regras em Regras de pagamento.
     Fica em nexFechamentos/categoriasApp (a equipe já lê nexFechamentos e só a proprietária grava). Nada para colar.
   Para voltar como era: tirar a linha <script src="nex-performance-23dez.js"> do nex.html e do nex-dono.html.
   ===================================================================== */
(function () {
  'use strict';
  if (window.__nexPerf23) return; window.__nexPerf23 = true;
  var DONO_PG = typeof VIEWS !== 'undefined' && typeof MENU !== 'undefined' && typeof D !== 'undefined';
  var APP_PG = !DONO_PG && typeof N !== 'undefined' && !!window.NEX_TABS && typeof modelo === 'function';
  if (!DONO_PG && !APP_PG) return;
  var NB = window.NEXB; if (!NB) return;

  var e2 = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var rs = function (v) { return (+v || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }); };
  var nm = function (v, c) { return (+v || 0).toLocaleString('pt-BR', { maximumFractionDigits: c == null ? 1 : c }); };
  var r2 = function (v) { return Math.round((+v || 0) * 100) / 100; };
  var perm = function (e) { return /permission|insufficient/i.test((e && (e.code || e.message)) || ''); };
  var docsDe = function (s) { return s.docs.map(function (d) { var o = d.data(); o.id = d.id; return o; }); };
  var mesAnt = function (m) { var p = m.split('-').map(Number), d = new Date(Date.UTC(p[0], p[1] - 2, 15)); return d.toISOString().slice(0, 7); };
  var SVG = function (p, t) { return '<svg viewBox="0 0 24 24" width="' + (t || 16) + '" height="' + (t || 16) + '" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex:none">' + p + '</svg>'; };
  var I = {
    carrinho: '<circle cx="9" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/><path d="M3 4h2l2.4 11h11l2-8H6.3"/>',
    fone: '<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="14" width="4" height="6" rx="1.5"/><rect x="17" y="14" width="4" height="6" rx="1.5"/>',
    sobe: '<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>',
    desce: '<path d="M3 7l6 6 4-4 8 8"/><path d="M21 11v6h-6"/>',
    igual: '<path d="M5 12h14"/>',
    filtro: '<path d="M4 5h16l-6 8v5l-4 2v-7z"/>',
    tag: '<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.2"/>',
    alvo: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r=".8"/>',
    camadas: '<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 13 9 5 9-5"/>',
    baixar: '<path d="M12 4v11"/><path d="m7 10 5 5 5-5"/><path d="M5 20h14"/>',
    tela: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
    cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>',
    moeda: '<circle cx="12" cy="12" r="9"/><path d="M15 9.5c-.4-1-1.6-1.6-3-1.6-1.7 0-3 .9-3 2.1 0 2.9 6 1.4 6 4.3 0 1.2-1.3 2.1-3 2.1-1.4 0-2.6-.6-3-1.6M12 6.5v1.4M12 16.2v1.3"/>',
    estrela: '<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3 6.4 20.2l1.1-6.2L3 9.6l6.2-.9z"/>',
    trofeu: '<path d="M8 4h8v5a4 4 0 0 1-8 0zM8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8 21h8M9 17h6"/>',
    ajuste: '<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>',
    grafico: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    relogio: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
    atu2: '<path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/>',
    olho: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'
  };
  var ico = function (k, t) { return SVG(I[k] || '', t); };

  /* ---------- categorias: tipo padrão (venda ou serviço) ---------- */
  var TIPO_PROD = { venda: 'venda', upgrade: 'venda', fidelidade: 'venda', recrutamento: 'venda', candidatos: 'servico', atendimento: 'servico', outro: 'venda' };
  var TIPO_EXTRA = { valor: 'venda', recrut: 'venda', avaliacoes: 'servico', retornos: 'servico', manual: 'venda' };
  var FIXAS = [
    { k: 'vendas', nome: 'Vendas de planos', grupo: 'venda', onde: 'metas de vendas (conector)' },
    { k: 'vagas', nome: 'Vagas preenchidas', grupo: 'servico', onde: 'metas de vagas (conector)' },
    { k: 'atend', nome: 'Atendimento', grupo: 'servico', onde: 'metas de atendimento (conector)' },
    { k: 'rs', nome: 'Vendas do Recrutamento', grupo: 'venda', onde: 'comissões do Recrutamento (sem meta)' },
    { k: 'x:valor', nome: 'Valor vendido', grupo: 'venda', onde: 'meta extra de valor vendido' },
    { k: 'x:recrut', nome: 'Vendas do Recrutamento (meta)', grupo: 'venda', onde: 'meta extra do Recrutamento' },
    { k: 'x:avaliacoes', nome: 'Avaliações no CRM', grupo: 'servico', onde: 'meta extra de avaliações' },
    { k: 'x:retornos', nome: 'Retornos feitos', grupo: 'servico', onde: 'meta extra de retornos' },
    { k: 'x:manual', nome: 'Outras metas (com o nome que você der)', grupo: 'venda', onde: 'meta extra livre' }
  ];
  // configuração da proprietária (nexFechamentos/categoriasApp): itens[chave] = { grupo, oculto, ordem }
  function cfgDe(cfg, chave, padrao) {
    var c = ((cfg && cfg.itens) || {})[chave] || {};
    return { grupo: c.grupo === 'servico' || c.grupo === 'venda' ? c.grupo : padrao, oculto: c.oculto === true, ordem: c.ordem != null && c.ordem !== '' ? +c.ordem : null };
  }
  var GRUPO_TXT = { venda: 'Venda', servico: 'Serviço' };

  if (APP_PG) app(); else dono();

  /* =====================================================================
     APP DA EQUIPE
     ===================================================================== */
  function app() {
    var A = { c: {}, dRef: null, tipo: 'todos', nec: false };
    try { A.tipo = sessionStorage.getItem('nex:pf-tipo') || 'todos'; A.nec = sessionStorage.getItem('nex:pf-nec') === '1'; } catch (e) { }

    /* ----- largura das telas e rolagem do menu (todas as telas do app) ----- */
    var css = document.createElement('style');
    css.textContent = [
      '.main{max-width:none!important;min-width:0}',
      '.side{overflow-y:auto;overscroll-behavior:contain;scrollbar-width:thin;scrollbar-color:rgba(255,255,255,.18) transparent}',
      '.side::-webkit-scrollbar{width:6px}.side::-webkit-scrollbar-thumb{background:rgba(255,255,255,.18);border-radius:6px}',
      '.side .eu,.side .sair{flex:none}',
      // Performance
      '.pf-f{display:flex;gap:10px;align-items:center;flex-wrap:wrap;background:#fff;border:1px solid var(--line);border-radius:16px;padding:12px 14px;margin-bottom:16px;box-shadow:var(--sh)}',
      '.pf-f label{display:flex;align-items:center;gap:8px;font-size:12.5px;font-weight:600;color:var(--muted)}.pf-f .sel{padding:8px 11px;font-size:13.5px}',
      '.pf-ch{font-size:12.5px;color:var(--muted);background:#F6F8FC;border:1px solid var(--line);border-radius:10px;padding:7px 10px}.pf-ch b{color:var(--navy)}',
      '.pf-f>*:not(.per){margin:0!important}.pf-f .btn.sm{padding:8px 12px;height:36px}.pf-tg{height:36px}',
      '@media(max-width:900px){.pf-f{gap:8px;padding:10px}.pf-f label{flex:1 1 100%}.pf-f label .sel{flex:1}.pf-f [data-pftv]{display:none}.pf-f .per{margin-left:0;flex:1 1 100%}.pf-ch{flex:1 1 100%}}',
      '.pf-f .per{margin-left:auto;font-size:12.5px;color:var(--muted)}.pf-f .per b{color:var(--navy)}',
      '.pf-tg{display:inline-flex;align-items:center;gap:7px;border:1px solid #CFDCFF;background:#F4F7FF;color:#1E3A8A;border-radius:11px;padding:8px 12px;font-size:13px;font-weight:600;cursor:pointer}.pf-tg[aria-pressed="true"]{background:var(--azul);border-color:var(--azul);color:#fff}',
      '.pf-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:16px}',
      '.pf-c{--c:#98A2B3;background:#fff;border:1px solid var(--line);border-left:4px solid var(--c);border-radius:16px;display:flex;flex-direction:column;box-shadow:var(--sh);overflow:hidden;min-width:0}',
      '.pf-c.ab{--c:#D93A3A}.pf-c.ac{--c:#1A5CFF}',
      '.pf-h{display:flex;align-items:flex-start;gap:8px;padding:14px 14px 0}.pf-h b{flex:1;min-width:0;font-size:12.5px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:#344054;line-height:1.3}',
      '.pf-tp{display:inline-flex;align-items:center;gap:5px;font-size:10.5px;font-weight:800;letter-spacing:.05em;text-transform:uppercase;border-radius:99px;padding:3px 8px;white-space:nowrap;border:1px solid}',
      '.pf-tp.venda{color:#475467;background:#F2F4F7;border-color:#E4E7EC}.pf-tp.servico{color:#1A5CFF;background:#EEF3FF;border-color:#CFDCFF}',
      '.pf-m{display:flex;align-items:center;gap:14px;padding:12px 14px 0}',
      '.pf-r{display:flex;flex-direction:column;align-items:center;gap:4px;flex:none}.pf-r small{font-size:10px;font-weight:800;letter-spacing:.06em;color:var(--c)}',
      '.pf-ring{position:relative;width:70px;height:70px}.pf-ring svg{display:block}.pf-ring b{position:absolute;inset:0;display:grid;place-items:center;font-size:15px;font-weight:800;color:var(--c)}',
      '.pf-mm{display:flex;flex-direction:column;gap:6px;min-width:0}',
      '.pf-mo{display:inline-flex;align-items:center;gap:5px;font-size:12px;font-weight:700;border-bottom:1px dashed currentColor;padding-bottom:2px;width:max-content;max-width:100%}.pf-mo.up{color:#0E9F5B}.pf-mo.dn{color:#D93A3A}.pf-mo.eq{color:var(--muted)}',
      '.pf-mm span.u{font-size:11.5px;color:var(--muted)}',
      '.pf-tr{text-align:right;padding:8px 14px 0}.pf-tr small{display:block;font-size:10px;font-weight:800;letter-spacing:.06em;color:var(--muted)}.pf-tr b{font-size:15px;font-weight:700;color:var(--c);font-variant-numeric:tabular-nums}',
      '.pf-bx{margin:10px 14px 0;border:1px solid var(--line);border-radius:12px;background:#F8FAFD;padding:9px 11px;display:grid;gap:8px}',
      '.pf-bx>div{display:flex;justify-content:space-between;gap:10px;align-items:flex-end}.pf-bx small{display:block;font-size:10px;font-weight:800;letter-spacing:.06em;color:var(--muted);text-transform:uppercase}.pf-bx b{font-size:15px;color:var(--navy);font-variant-numeric:tabular-nums}.pf-bx .v{color:#1A5CFF;text-align:right}',
      '.pf-bx .pd{font-size:12px;color:#A86400;font-weight:600}',
      '.pf-ft{margin-top:auto;background:#F8FAFD;border-top:1px solid var(--line);padding:10px 14px 12px;margin-top:14px}',
      '.pf-mx{all:unset;cursor:pointer;display:inline-flex;align-items:center;gap:6px;font-size:11.5px;font-weight:800;letter-spacing:.05em;color:#1E3A8A;text-transform:uppercase;margin-bottom:8px}.pf-mx:hover{color:var(--azul)}.pf-mx:focus-visible{outline:2px solid var(--azul);border-radius:4px}',
      '.pf-br{display:flex;align-items:center;gap:10px}.pf-br i{flex:1;height:7px;border-radius:99px;background:#E4E7EC;overflow:hidden}.pf-br s{display:block;height:100%;border-radius:99px;background:var(--c)}.pf-br b{font-size:12.5px;font-weight:800;color:var(--c);min-width:48px;text-align:right;font-variant-numeric:tabular-nums}',
      '.pf-ln{display:flex;justify-content:space-between;align-items:baseline;margin-top:7px;font-size:11px;font-weight:700;letter-spacing:.05em;color:var(--muted);text-transform:uppercase}.pf-ln b{font-size:15px;letter-spacing:0;color:var(--navy);text-transform:none;font-variant-numeric:tabular-nums}.pf-ln .mt{color:#667085;font-weight:600}.pf-ln em{font-style:italic;font-weight:500;letter-spacing:0;text-transform:none;color:var(--muted);font-size:12.5px}',
      '.pf-nd{margin-top:8px;font-size:12.5px;color:#1E3A8A;background:#EEF3FF;border-radius:9px;padding:6px 9px}.pf-nd.ok{background:var(--ok-s);color:#067647}',
      '.pf-vz{display:flex;gap:12px;align-items:flex-start;background:#fff;border:1px solid var(--line);border-radius:16px;padding:18px}',
      '.pf-sec{display:flex;align-items:center;gap:8px;font-size:12px;font-weight:800;letter-spacing:.08em;color:var(--muted);text-transform:uppercase;margin:22px 0 10px}',
      // Bônus
      '.bn-k{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:14px;margin-bottom:18px}',
      '.bn-k>div{background:#fff;border:1px solid var(--line);border-radius:16px;padding:14px 16px;box-shadow:var(--sh);display:flex;flex-direction:column;gap:6px;min-height:118px}',
      '.bn-k .t{display:flex;justify-content:space-between;align-items:flex-start;gap:8px}.bn-k small{font-size:11px;font-weight:800;letter-spacing:.06em;color:var(--muted);text-transform:uppercase}',
      '.bn-k .ic{width:32px;height:32px;border-radius:10px;display:grid;place-items:center;flex:none}',
      '.bn-k b{font-size:23px;font-weight:800;letter-spacing:-.01em;font-variant-numeric:tabular-nums}.bn-k b em{font-style:normal;font-size:16px;color:var(--muted);font-weight:700}.bn-k span{font-size:12.5px;color:var(--muted);line-height:1.4}',
      '.bn-k .tot{border-color:#B8C8F5;background:linear-gradient(160deg,#0A1733,#13265C);color:#fff}.bn-k .tot small,.bn-k .tot span{color:#B9C6E6}.bn-k .tot .ic{background:rgba(255,255,255,.12);color:#F5C542}',
      '.bn-k .neg b{color:#B42318}',
      '.bn-tb{background:#fff;border:1px solid var(--line);border-radius:16px;box-shadow:var(--sh);overflow:hidden}',
      '.bn-tb h2{display:flex;gap:9px;align-items:center;font-size:15.5px;margin:0;padding:14px 16px;border-bottom:1px solid var(--line)}',
      '.bn-tb .tw{overflow-x:auto}.bn-tb table{width:100%;border-collapse:collapse;font-size:13.5px;min-width:760px}',
      '.bn-tb th{background:#F4F7FD;color:#1E3A8A;font-size:11px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;padding:10px 12px;text-align:left;white-space:nowrap}.bn-tb th.n,.bn-tb td.n{text-align:right;font-variant-numeric:tabular-nums}',
      '.bn-tb td{padding:11px 12px;border-top:1px solid var(--line);white-space:nowrap}.bn-tb tr.tt td{background:#F8FAFD;font-weight:800}',
      '.bn-tb .vz{color:#98A2B3}'
    ].join('');
    document.head.appendChild(css);

    /* ----- aba Performance no topo do grupo do mês ----- */
    IC.pf23 = SVG(I.grafico).replace(/ width="16" height="16"/, '').replace(' style="flex:none"', '');
    if (!ABAS.some(function (a) { return a[0] === 'perf'; })) ABAS.splice(0, 0, ['perf', 'Performance', 'pf23']);
    try { if (sessionStorage.getItem('nex:aba') === 'perf') N.tab = 'perf'; } catch (e) { }
    var _casca = casca;
    casca = function () {
      var r = _casca.apply(this, arguments);
      try {
        var b = document.querySelector('.side [data-ab2="perf"]'), meu = document.querySelector('.side [data-ab2="meu"]');
        if (b && meu && meu.previousElementSibling !== b) meu.before(b);
      } catch (e) { }
      return r;
    };

    var eu = function () { var u = FB.auth.currentUser; return { uid: u ? u.uid : '', email: String((u && u.email) || '').toLowerCase() }; };
    var alvoEmail = function () { return String(N.quem || eu().email).toLowerCase(); };
    async function ler(k, fn) { if (A.dRef !== N.d) { A.c = {}; A.dRef = N.d; } if (k in A.c) return A.c[k]; try { A.c[k] = await fn(); } catch (e) { A.c[k] = { erro: e }; } return A.c[k]; }
    var ok = function (v, pad) { return v && v.erro ? pad : v; };

    async function dados(d) {
      var em = alvoEmail(), mes = d.mes, ant = mesAnt(mes);
      var r = await Promise.all([
        ler('prod', async function () { return docsDe(await FB.db.collection('nexProdutos').get()); }),
        ler('lanc:' + em, async function () { return docsDe(await FB.db.collection('nexLancamentos').where('email', '==', em).get()); }),
        ler('cfg', async function () { var s = await FB.db.collection('nexFechamentos').doc('categoriasApp').get(); return s.exists ? s.data() : {}; }),
        ler('fech:' + mes, async function () { var s = await FB.db.collection('nexFechamentos').doc(mes).get(); return s.exists ? s.data() : {}; }),
        ler('ant:' + ant + em, async function () { return await api('/api/nex/painel', { mes: ant, email: N.quem || undefined }); })
      ]);
      var prevD = ok(r[4], null), prevX = null;
      if (prevD && window.NXMETAS && (d.extras || []).length) {
        prevX = await ler('antx:' + ant + em, async function () {
          var its = (d.extras || []).filter(function (x) { return x.tipo !== 'manual'; });
          return its.length ? await NXMETAS.medir(FB.db, ant, { email: em, uid: N.quem ? '' : eu().uid }, prevD, its) : [];
        });
        prevX = ok(prevX, null);
      }
      return { prod: ok(r[0], []), lanc: ok(r[1], []), cfg: ok(r[2], {}) || {}, fechado: !!(ok(r[3], {}) || {}).fechado, prevD: prevD, prevX: prevX, ant: ant, erroLanc: r[1] && r[1].erro };
    }

    // monta as categorias do mês (cada meta vira um cartão; produto ativo sem meta também aparece)
    function categorias(d, x) {
      var M = modelo(d), du = M.du, g = d.regras || {}, its = (d.itens || []).filter(function (i) { return i.status !== 'estornada'; });
      var vNova = window.NXMETAS ? NXMETAS.vendaNova : function () { return true; };
      var prods = {}; x.prod.forEach(function (p) { prods[p.id] = p; });
      var lMes = x.lanc.filter(function (l) { return l.mes === d.mes; }), lAnt = x.lanc.filter(function (l) { return l.mes === x.ant; });
      var conta = function (real, meta) { var tend = du.pas ? real / du.pas * du.tot : real, rest = Math.max(0, du.tot - du.pas), gap = Math.max(0, meta - real);
        return { real: real, meta: meta, tend: tend, at: meta ? real / meta * 100 : 0, tp: meta ? tend / meta * 100 : null, gap: gap, nec: rest ? gap / rest : gap, rest: rest }; };
      var prodInfo = function (pid, ls) { var v = ls.filter(function (l) { return l.produtoId === pid && NB.situacao(l, x.fechado) === 'validado'; }); return { n: v.length, valor: v.reduce(function (s, l) { return s + (+l.valor || 0); }, 0), pend: ls.filter(function (l) { return l.produtoId === pid && NB.situacao(l, x.fechado) === 'pendente'; }).length }; };
      var prodAnt = function (pid) { return lAnt.filter(function (l) { return l.produtoId === pid && NB.situacao(l, true) === 'validado'; }).length; };
      var C = [], vistos = {};
      var add = function (o) { vistos[o.k] = 1; var c = cfgDe(x.cfg, o.ck || o.k, o.grupo); if (c.oculto) return; o.grupo = c.grupo; o.ordem = c.ordem; C.push(o); };
      var pAnt = x.prevD && x.prevD.resumo;
      // 1. metas do conector: vendas de planos, vagas e atendimento
      M.ind.filter(function (i) { return !i.extra; }).forEach(function (i) {
        if (!(i.meta > 0) && !(i.real > 0)) return;
        var o = Object.assign({ k: i.k, nome: i.nome, grupo: i.k === 'vendas' ? 'venda' : 'servico', rs: false, un: i.un, fonte: 'conector', bat: i.bat }, conta(i.real, i.meta));
        o.prev = pAnt ? +pAnt[i.k] || 0 : null;
        if (i.k === 'vendas') { var vs = its.filter(function (z) { return z.tipo === 'venda' && vNova(z, g); }); o.box = [['Vendas novas', nm(o.real, 0), 'Valor vendido', rs(vs.reduce(function (s, z) { return s + (+z.base || 0); }, 0))]]; o.lista = 'venda'; }
        else if (i.k === 'vagas') { o.box = [['Vagas preenchidas', nm(o.real, 0)]]; o.lista = 'vaga'; }
        else { var nt = d.resumo && d.resumo.nota; o.box = [['Atendimentos', nm(o.real, 0), 'Nota média', nt != null ? String(nt).replace('.', ',') : '—']]; o.notaOk = i.notaOk; }
        add(o);
      });
      // 2. metas extras e metas por produto (nexMetas)
      M.ind.filter(function (i) { return i.extra; }).forEach(function (i) {
        var e = i.extra, t = e.tipo, o;
        if (t === 'produto') {
          var p = prods[e.produtoId] || {}, inf = prodInfo(e.produtoId, lMes);
          o = Object.assign({ k: 'p:' + e.produtoId, nome: e.nome || p.nome || 'Produto', grupo: TIPO_PROD[p.tipo] || 'venda', un: 'validados', fonte: 'produto', produtoId: e.produtoId, bat: i.bat, xid: e.id }, conta(+e.real || 0, +e.alvo || 0));
          o.prev = prodAnt(e.produtoId); o.box = [['Validados', nm(inf.n, 0), 'Valor ganho', rs(inf.valor)]]; o.pend = inf.pend; o.lista = 'prod';
        } else {
          var px = (x.prevX || []).find(function (z) { return z.id === e.id; });
          o = Object.assign({ k: 'x:' + e.id, ck: 'x:' + t, nome: e.nome, grupo: TIPO_EXTRA[t] || 'venda', rs: t === 'valor', un: i.un, fonte: 'extra', tipoExtra: t, bat: i.bat, xid: e.id, notaOk: i.notaOk }, conta(+e.real || 0, +e.alvo || 0));
          o.prev = px && px.ok !== false ? +px.real || 0 : null;
          if (t === 'avaliacoes') o.box = [['Avaliações', nm(o.real, 0), 'Nota média', e.media != null ? e.media.toFixed(1).replace('.', ',') : '—']];
          else if (t === 'valor') o.box = [['Valor vendido', rs(o.real)]];
          else if (t === 'manual') o.box = [['Lançado pela proprietária', nm(o.real) + (e.un ? ' ' + e.un : '')]];
          else o.box = [[e.nome, nm(o.real, 0)]];
          if (e.ok === false) o.semDados = true;
          if (t === 'recrut') o.lista = 'rs';
        }
        add(o);
      });
      // 3. produtos ativos sem meta (e produtos pausados que tiveram lançamento no mês)
      x.prod.forEach(function (p) {
        var k = 'p:' + p.id; if (vistos[k]) return;
        var inf = prodInfo(p.id, lMes); if (p.ativo === false && !inf.n && !inf.pend) return;
        var o = Object.assign({ k: k, nome: p.nome, grupo: TIPO_PROD[p.tipo] || 'venda', un: 'validados', fonte: 'produto', produtoId: p.id, bat: false }, conta(inf.n, 0));
        o.prev = prodAnt(p.id); o.box = [['Validados', nm(inf.n, 0), 'Valor ganho', rs(inf.valor)]]; o.pend = inf.pend; o.lista = 'prod';
        add(o);
      });
      // 4. comissões do Recrutamento sem meta
      if (!vistos['x:recrut'] && !C.some(function (c) { return c.tipoExtra === 'recrut'; })) {
        var rsI = its.filter(function (z) { return z.tipo === 'rs' && vNova(z, g); });
        if (rsI.length) { var o4 = Object.assign({ k: 'rs', nome: 'Vendas do Recrutamento', grupo: 'venda', un: 'vendas', fonte: 'conector', bat: false }, conta(rsI.length, 0)); o4.box = [['Vendas novas', nm(rsI.length, 0), 'Valor vendido', rs(rsI.reduce(function (s, z) { return s + (+z.base || 0); }, 0))]]; o4.lista = 'rs';
          o4.prev = x.prevD ? (x.prevD.itens || []).filter(function (z) { return z.tipo === 'rs' && z.status !== 'estornada' && vNova(z, x.prevD.regras || {}); }).length : null; add(o4); }
      }
      // ordem: a da proprietária; sem ordem, com meta primeiro
      C.forEach(function (c, i) { c.i = i; });
      C.sort(function (a, b) { var oa = a.ordem != null ? a.ordem : 999, ob = b.ordem != null ? b.ordem : 999; return oa - ob || (b.meta > 0) - (a.meta > 0) || a.i - b.i; });
      return { C: C, M: M, du: du };
    }

    var fmtV = function (c, v) { return c.rs ? rs(v) : nm(v, c.un === 'validados' || c.fonte === 'conector' ? 1 : 1); };
    function anelPf(p, vazio) {
      var t = 70, sw = 6, r = t / 2 - sw / 2 - 1, cc = 2 * Math.PI * r, f = Math.max(0, Math.min(1, (p || 0) / 100));
      return '<div class="pf-ring"><svg viewBox="0 0 ' + t + ' ' + t + '" width="' + t + '" height="' + t + '"><circle cx="35" cy="35" r="' + r + '" fill="none" stroke="#EEF0F4" stroke-width="' + sw + '"/>' + (vazio ? '' : '<circle cx="35" cy="35" r="' + r + '" fill="none" stroke="var(--c)" stroke-width="' + sw + '" stroke-linecap="round" stroke-dasharray="' + (cc * f).toFixed(1) + ' ' + cc.toFixed(1) + '" transform="rotate(-90 35 35)"/>') + '</svg><b>' + (vazio ? '—' : Math.round(p) + '%') + '</b></div>';
    }
    function momTxt(c) {
      if (c.prev == null) return '<span class="u">Sem dado do mês passado</span>';
      if (!c.prev) return c.tend > 0 ? '<span class="pf-mo up" title="No mês passado não teve nada nesta categoria">' + ico('sobe', 13) + 'Mês passado: 0</span>' : '<span class="pf-mo eq">' + ico('igual', 13) + 'vs mês passado: 0%</span>';
      var v = (c.tend / c.prev - 1) * 100, cl = v > 0.05 ? 'up' : v < -0.05 ? 'dn' : 'eq';
      return '<span class="pf-mo ' + cl + '" title="Tendência deste mês comparada com o mês passado inteiro (' + e2(fmtV(c, c.prev)) + ')">' + ico(cl === 'up' ? 'sobe' : cl === 'dn' ? 'desce' : 'igual', 13) + 'vs mês passado ' + (v > 0 ? '+' : '') + nm(v) + '%</span><span class="u">Mês passado: ' + e2(fmtV(c, c.prev)) + '</span>';
    }
    function cartaoPf(c, aberto) {
      var temMeta = c.meta > 0, cl = !temMeta ? '' : c.tp >= 100 && c.notaOk !== false ? ' ac' : ' ab';
      var box = (c.box || []).map(function (b) { return '<div><div><small>' + e2(b[0]) + '</small><b>' + e2(b[1]) + '</b></div>' + (b[2] ? '<div class="v"><small>' + e2(b[2]) + '</small><b class="v">' + e2(b[3]) + '</b></div>' : '') + '</div>'; }).join('') + (c.pend ? '<div class="pd">' + c.pend + ' aguardando validação (ainda não conta)</div>' : '') + (c.semDados ? '<div class="pd">Sem acesso a estes dados agora</div>' : '');
      var nec = '';
      if (A.nec && temMeta) nec = c.real >= c.meta ? '<div class="pf-nd ok">Meta batida</div>' : aberto && c.rest ? '<div class="pf-nd">Precisa de <b>' + e2(c.rs ? rs(c.nec) : nm(Math.ceil(c.nec * 10) / 10)) + '</b> por dia útil (' + c.rest + ' dia(s) útil(eis) até o fim do mês)</div>' : '<div class="pf-nd">Faltaram ' + e2(fmtV(c, c.gap)) + '</div>';
      return '<article class="pf-c' + cl + '" data-pf="' + e2(c.k) + '"><div class="pf-h"><b>' + e2(c.nome) + '</b><span class="pf-tp ' + c.grupo + '">' + ico(c.grupo === 'servico' ? 'fone' : 'carrinho', 12) + GRUPO_TXT[c.grupo] + '</span></div>'
        + '<div class="pf-m"><div class="pf-r">' + anelPf(c.tp, !temMeta) + '<small>TENDÊNCIA</small></div><div class="pf-mm">' + momTxt(c) + '</div></div>'
        + '<div class="pf-tr"><small>TEND. REAL.</small><b>' + e2(fmtV(c, c.tend)) + '</b></div>'
        + (box ? '<div class="pf-bx">' + box + '</div>' : '')
        + '<div class="pf-ft">' + (c.lista ? '<button type="button" class="pf-mx" data-pfmx="' + e2(c.k) + '">' + ico('camadas', 14) + 'Ver detalhes</button>' : '')
        + (temMeta ? '<div class="pf-br"><i><s style="width:' + Math.min(100, c.at).toFixed(1) + '%"></s></i><b>' + nm(c.at) + '%</b></div>' : '')
        + '<div class="pf-ln">Realizado <b>' + e2(fmtV(c, c.real)) + '</b></div>'
        + '<div class="pf-ln">Meta ' + (temMeta ? '<b class="mt">' + e2(fmtV(c, c.meta)) + '</b>' : '<em>Sem meta cadastrada</em>') + '</div>' + nec + '</div></article>';
    }
    function periodo(d) { var du = diasUteis(d.mes), n = du.n, h = hojeISO(), fim = d.mes === h.slice(0, 7) ? h : d.mes + '-' + String(n).padStart(2, '0'); var f = function (s) { return s.slice(8, 10) + '/' + s.slice(5, 7) + '/' + s.slice(0, 4); }; return f(d.mes + '-01') + ' a ' + f(fim); }
    function filtros(d, extra) {
      var meses = []; for (var k = 0; k < 12; k++) { var z = new Date(); z.setDate(15); z.setMonth(z.getMonth() - k); meses.push(z.toISOString().slice(0, 7)); } if (meses.indexOf(d.mes) < 0) meses.unshift(d.mes);
      return '<div class="pf-f" role="group" aria-label="Filtros">'
        + '<label>' + ico('tag', 15) + 'Tipo<select class="sel" data-pftipo aria-label="Tipo"><option value="todos"' + (A.tipo === 'todos' ? ' selected' : '') + '>Todos os tipos</option><option value="venda"' + (A.tipo === 'venda' ? ' selected' : '') + '>Vendas</option><option value="servico"' + (A.tipo === 'servico' ? ' selected' : '') + '>Serviços</option></select></label>'
        + (extra || '') + '<button type="button" class="btn sec sm" data-atu>' + ico('atu2', 15) + 'Atualizar</button>' + '<span class="per">Período: <b>' + e2(periodo(d)) + '</b></span></div>';
    }
    function ligarFiltros(el, repintar) {
      var ms = el.querySelector('[data-pfmes]'); if (ms) ms.onchange = function () { N.mes = ms.value; carregar(); };
      var tp = el.querySelector('[data-pftipo]'); if (tp) tp.onchange = function () { A.tipo = tp.value; try { sessionStorage.setItem('nex:pf-tipo', A.tipo); } catch (e) { } repintar(); };
    }
    var filtraTipo = function (C) { return A.tipo === 'todos' ? C : C.filter(function (c) { return c.grupo === A.tipo; }); };
    var donoAviso = function () { return N.d.todos && !N.quem ? '<section class="card" style="display:flex;gap:12px;align-items:center;flex-wrap:wrap;margin-bottom:16px"><div style="flex:1;min-width:220px"><b>As categorias, as metas e as regras ficam no NEX dono</b><div style="font-size:13px;color:var(--muted)">NEX dono &gt; Metas do mês, Categorias do app e Regras de pagamento. Para ver a performance de uma pessoa, abra a Visão da equipe e toque no nome dela.</div></div><a class="btn" href="nex-dono.html" style="text-decoration:none">Abrir o NEX dono</a></section>' : ''; };

    /* ----- Performance ----- */
    window.NEX_TABS.perf = async function (el) {
      var d = N.d, aberto = d.passou < d.diasMes;
      cabecalho('Painel de Performance', 'Cada categoria com a tendência do mês, o realizado e a meta que a proprietária definiu no NEX dono');
      var nb = '<button type="button" class="pf-tg" data-pfnec aria-pressed="' + A.nec + '">' + ico('alvo', 15) + 'Ver necessidade diária</button><button type="button" class="btn sec sm" data-pftv>' + ico('tela', 15) + 'Tela cheia</button>';
      el.innerHTML = donoAviso() + filtros(d, nb) + '<div class="pf-g">' + '<div class="sk" style="height:300px"></div>'.repeat(4) + '</div>'; ligarTopo(el);
      var x = await dados(d); if (N.tab !== 'perf' || N.d !== d || !document.querySelector('#corpo')) return;
      var R = categorias(d, x);
      var pinta = function () {
        var L = filtraTipo(R.C), cm = L.filter(function (c) { return c.meta > 0; }), noRitmo = cm.filter(function (c) { return c.tp >= 100; }).length;
        el.innerHTML = donoAviso() + filtros(d, nb + (cm.length ? '<span class="pf-ch">No ritmo <b>' + noRitmo + '</b> de ' + cm.length + ' · batidas <b>' + cm.filter(function (c) { return c.real >= c.meta; }).length + '</b></span>' : ''))
          + (x.erroLanc ? '<div class="pf-vz" style="margin-bottom:14px">' + ico('info', 18) + '<span>Não consegui ler os seus lançamentos agora. Toque em Atualizar.</span></div>' : '')
          + (L.length ? '<div class="pf-g">' + L.map(function (c) { return cartaoPf(c, aberto); }).join('') + '</div>'
            : '<div class="pf-vz">' + ico('alvo', 22) + '<div><b>' + (R.C.length ? 'Nenhuma categoria deste tipo.' : 'Nenhuma categoria em ' + e2(mesNome(d.mes)) + ' ainda.') + '</b><div style="font-size:13px;color:var(--muted);margin-top:3px">As categorias aparecem quando a proprietária cadastra os produtos e as metas no NEX dono.</div></div></div>')
          + '<p class="nota">Tendência é quanto vai fechar no fim do mês se o ritmo de hoje continuar (dias úteis de segunda a sexta). O cartão fica azul quando a tendência passa da meta e vermelho quando fica abaixo. Só conta o que já foi validado ou pago; o que aguarda validação aparece à parte. A comparação usa o mês passado inteiro.</p>';
        ligarTopo(el); ligarFiltros(el, pinta);
        var b = el.querySelector('[data-pfnec]'); if (b) b.onclick = function () { A.nec = !A.nec; try { sessionStorage.setItem('nex:pf-nec', A.nec ? '1' : ''); } catch (e) { } pinta(); };
        var tv = el.querySelector('[data-pftv]'); if (tv) tv.onclick = function () { var m = document.querySelector('#cv') || document.documentElement; if (document.fullscreenElement) document.exitFullscreen(); else if (m.requestFullscreen) m.requestFullscreen().catch(function () { toast('Este aparelho não deixa abrir em tela cheia.', true); }); };
        el.querySelectorAll('[data-pfmx]').forEach(function (bt) { bt.onclick = function () { detalhes(R.C.find(function (c) { return c.k === bt.dataset.pfmx; }), d, x); }; });
      };
      pinta();
    };
    function detalhes(c, d, x) {
      if (!c) return; var lin = [];
      if (c.lista === 'prod') {
        lin = x.lanc.filter(function (l) { return l.mes === d.mes && l.produtoId === c.produtoId; }).sort(function (a, b) { return String(b.criadoEm || '').localeCompare(String(a.criadoEm || '')); }).map(function (l) { var s = NB.situacao(l, x.fechado), st = NB.STATUS[s] || [s, 'mu'];
          return '<tr><td>' + e2(dt(l.criadoEm)) + '</td><td>' + e2(l.cliente || '') + '</td><td><span class="nxa-st ' + st[1] + '">' + e2(st[0]) + '</span></td><td class="n">' + rs(l.valor) + '</td></tr>'; });
        lin = lin.length ? '<table><thead><tr><th>Data</th><th>Cliente</th><th>Situação</th><th class="n">Valor</th></tr></thead><tbody>' + lin.join('') + '</tbody></table>' : '';
      } else {
        var its = (d.itens || []).filter(function (i) { return i.tipo === c.lista; }).sort(function (a, b) { return String(b.data || '').localeCompare(String(a.data || '')); });
        lin = its.length ? '<table><thead><tr><th>Data</th><th>Cliente</th><th>Situação</th><th class="n">Comissão</th></tr></thead><tbody>' + its.map(function (i) { return '<tr><td>' + e2(dt(i.data)) + '</td><td>' + e2(i.cliente || i.candidato || '') + '</td><td>' + e2(i.status === 'estornada' ? 'Estornada' : i.status === 'garantia' ? 'Em garantia' : 'Aprovada') + '</td><td class="n">' + rs(i.valor) + '</td></tr>'; }).join('') + '</tbody></table>' : '';
      }
      janelaNx(e2(c.nome), '<p style="margin:0 0 10px;color:var(--muted);font-size:13.5px">' + e2(mesNome(d.mes)) + (c.meta > 0 ? ' · meta ' + e2(fmtV(c, c.meta)) + ', realizado ' + e2(fmtV(c, c.real)) : ' · realizado ' + e2(fmtV(c, c.real))) + '</p>' + (lin ? '<div class="tw">' + lin + '</div>' : '<div class="vazio">Nada nesta categoria no mês.</div>'), '<button class="btn" data-x>Fechar</button>');
    }

    /* ----- Bônus ----- */
    async function dadosBonus(d) {
      var em = alvoEmail(), mes = d.mes;
      var r = await Promise.all([
        ler('camp:' + mes, async function () { return docsDe(await FB.db.collection('nexCampanhas').where('mes', '==', mes).get()); }),
        ler('prem', async function () { var s = await FB.db.collection('nexFechamentos').doc('regrasPagamento').get(); return s.exists ? s.data() : {}; }),
        ler('aj:' + em, async function () { return docsDe(await FB.db.collection('nexAjustes').where('email', '==', em).get()); }),
        N.quem || !window.NEXA_EQUIPE ? Promise.resolve(null) : ler('pt:' + mes, async function () { return await window.NEXA_EQUIPE.pontoMeu(mes); })
      ]);
      var pc = ok(r[1], {}) || {};
      return { camp: ok(r[0], []), premCfg: { faixas: (pc.faixas || []).filter(function (f) { return +f.pts > 0 && +f.valor > 0; }).sort(function (a, b) { return a.pts - b.pts; }), pos: pc.pos || {}, minPos: +pc.minPos || 1 }, ajustes: ok(r[2], []), pt: ok(r[3], null) };
    }
    function contaBonus(d, x, y, R) {
      var C = R.C, porK = {}; C.forEach(function (c) { c.com = 0; c.bon = 0; porK[c.k] = c; });
      var porX = {}; C.forEach(function (c) { if (c.xid) porX[c.xid] = c; });
      var lancId = {}; x.lanc.forEach(function (l) { lancId[l.id] = l; });
      var normais = y.camp.filter(function (c) { return !c.coletiva; }), colet = y.camp.filter(function (c) { return c.coletiva && !c.cancelada && NB.hojeBR() >= (c.inicio || ''); });
      var ext = window.NEXEXT ? NEXEXT.calcular({ mes: d.mes, d: d, lanc: x.lanc, fechado: x.fechado, camp: normais, extras: d.extras || [], premCfg: y.premCfg, ajustes: y.ajustes }) : null;
      var T = { extra: 0, lanc: 0, metas: 0, campanha: 0, premio: 0, coletiva: 0, sobra: 0 };
      var batCon = C.filter(function (c) { return c.fonte === 'conector' && c.k !== 'rs' && c.meta > 0 && c.bat; });
      (ext ? ext.linhas : []).forEach(function (l) {
        if (!l.conta) return; var v = +l.valor || 0;
        if (l.grupo === 'comissao') { var tp = l.ref && l.ref.k ? String(l.ref.k).split('|')[0] : '', alvo = tp === 'venda' ? porK.vendas : tp === 'vaga' ? porK.vagas : tp === 'rs' ? (porK.rs || C.find(function (c) { return c.tipoExtra === 'recrut'; })) : null; if (alvo) alvo.com += v; else T.sobra += v; }
        else if (l.grupo === 'bonus') { T.metas += v; if (l.id === 'bmes') { if (batCon.length) batCon.forEach(function (c) { c.bon += v / batCon.length; }); else T.sobra += v; } else { var cx = porX[String(l.id).slice(1)]; if (cx) cx.bon += v; else T.sobra += v; } }
        else if (l.grupo === 'produto') { var ll = lancId[l.ref && l.ref.id], cp = ll && porK['p:' + ll.produtoId]; if (cp) cp.com += v; else T.sobra += v; }
        else if (l.grupo === 'campanha') { T.extra += v; T.campanha += v; }
        else if (l.grupo === 'premio') { T.extra += v; T.premio += v; }
        else if (l.grupo === 'ajuste') T.lanc += v;
      });
      colet.forEach(function (c) { var alvo = +c.alvo || 0; if (alvo > 0 && (+c.progresso || 0) >= alvo) { T.extra += +c.premio || 0; T.coletiva += +c.premio || 0; } });
      T.lanc += T.sobra;
      C.forEach(function (c) { c.com = r2(c.com); c.bon = r2(c.bon); c.tot = r2(c.com + c.bon); });
      T.venda = r2(C.filter(function (c) { return c.grupo === 'venda'; }).reduce(function (s, c) { return s + c.tot; }, 0));
      T.servico = r2(C.filter(function (c) { return c.grupo === 'servico'; }).reduce(function (s, c) { return s + c.tot; }, 0));
      // as categorias que a proprietária escondeu no app continuam somando no total (vão para Lançamentos)
      var bruto = ext ? r2(ext.total + T.coletiva) : r2(T.venda + T.servico + T.extra + T.lanc);
      T.lanc = r2(bruto - T.venda - T.servico - T.extra);
      // desconto do ponto (regra ligada no NEX dono): sobre o bônus das metas, os prêmios do ranking e as campanhas
      T.desc = 0; var pt = y.pt;
      if (pt && !pt.erro && pt.ligado && (pt.pct > 0 || pt.perde) && window.NEXEQ) {
        var rg = pt.regra || {}, Q = window.NEXEQ, base = (rg.metas ? T.metas : 0) + (rg.ranking ? T.premio : 0) + (rg.campanhas ? T.campanha + T.coletiva : 0);
        T.desc = r2(base - Q.aplicar(base, pt)); T.pt = pt;
      }
      T.total = r2(bruto - T.desc); T.ext = ext;
      var cm = C.filter(function (c) { return c.meta > 0; }); T.nMetas = cm.length; T.nBat = cm.filter(function (c) { return c.bat; }).length;
      return T;
    }
    var _bonusAntigo = window.NEX_TABS.bonus;
    window.NEX_TABS.bonus = async function (el) {
      var d = N.d, aberto = d.passou < d.diasMes;
      cabecalho('Meu bônus', 'Bônus por categoria no período, com o que já foi validado ou pago (sem projeção)');
      if (!window.NEXEXT) { if (_bonusAntigo) return _bonusAntigo(el); }
      el.innerHTML = donoAviso() + filtros(d) + '<div class="bn-k">' + '<div class="sk" style="height:118px"></div>'.repeat(5) + '</div>'; ligarTopo(el);
      var r = await Promise.all([dados(d), dadosBonus(d)]); if (N.tab !== 'bonus' || N.d !== d || !document.querySelector('#corpo')) return;
      var x = r[0], y = r[1], R = categorias(d, x), T = contaBonus(d, x, y, R);
      var pinta = function () {
        var L = filtraTipo(R.C), tot = function (f) { return r2(L.reduce(function (s, c) { return s + (c[f] || 0); }, 0)); };
        var k = function (cls, ic, cor, t, v, s) { return '<div class="' + cls + '"><div class="t"><small>' + t + '</small><span class="ic" style="background:' + cor + '1A;color:' + cor + '">' + ico(ic, 17) + '</span></div><b>' + v + '</b>' + (s ? '<span>' + s + '</span>' : '') + '</div>'; };
        var linhas = L.map(function (c) {
          var tm = c.meta > 0;
          return '<tr><td><b>' + e2(c.nome) + '</b></td><td><span class="pf-tp ' + c.grupo + '">' + GRUPO_TXT[c.grupo] + '</span></td><td class="n">' + (tm ? e2(fmtV(c, c.meta)) : '<span class="vz">—</span>') + '</td><td class="n">' + e2(fmtV(c, c.real)) + '</td>'
            + '<td class="n">' + (tm ? '<b style="color:' + (c.at >= 100 ? '#1A5CFF' : '#D93A3A') + '">' + nm(c.at) + '%</b>' : '<span class="vz">—</span>') + '</td>'
            + '<td class="n">' + (c.com ? rs(c.com) : '<span class="vz">' + rs(0) + '</span>') + '</td><td class="n">' + (c.bon ? rs(c.bon) : '<span class="vz">' + rs(0) + '</span>') + '</td><td class="n"><b>' + rs(c.tot) + '</b></td></tr>';
        }).join('');
        el.innerHTML = donoAviso() + filtros(d, '<button type="button" class="btn sec sm" data-bnxls>' + ico('baixar', 15) + 'Exportar planilha</button>')
          + '<div class="bn-k">'
          + k('', 'moeda', '#1A5CFF', 'Bônus das vendas', rs(T.venda), 'Comissões, produtos validados e bônus das metas de venda')
          + k('', 'alvo', '#4F46E5', 'Bônus dos serviços', rs(T.servico), 'Vagas, atendimento e as outras metas de serviço')
          + k('', 'trofeu', '#B54708', 'Bônus extra', rs(T.extra), 'Campanhas, meta da equipe e prêmios do ranking')
          + k(T.lanc < 0 ? 'neg' : '', 'ajuste', '#B54708', 'Lançamentos', rs(T.lanc), 'Ajustes, contestações aceitas e acertos do sistema')
          + (T.desc ? k('neg', 'relogio', '#D93A3A', 'Desconto do ponto', '- ' + rs(T.desc), (T.pt.perde ? 'Perdeu ' : 'Tirou ' + String(T.pt.pct).replace('.', ',') + '% de ') + 'o que a regra do ponto alcança (' + T.pt.faltas.length + ' falta(s), ' + T.pt.atrasos.length + ' atraso(s))') : '')
          + k('tot', 'trofeu', '#F5C542', 'Total geral', rs(T.total), aberto ? 'Até agora, o mês ainda está em andamento' : 'Do mês')
          + k('', 'alvo', '#0E9F5B', 'Metas atingidas', T.nBat + '<em>/' + T.nMetas + '</em>', T.nMetas ? (T.nBat === T.nMetas ? 'Todas as metas batidas' : (T.nMetas - T.nBat) + ' para bater') : 'Sem meta neste mês')
          + '</div>'
          + '<section class="bn-tb"><h2>' + ico('grafico', 18) + 'Seu bônus por categoria</h2>' + (L.length ? '<div class="tw"><table><thead><tr><th>Categoria</th><th>Tipo</th><th class="n">Meta</th><th class="n">Realizado</th><th class="n">% ating.</th><th class="n">Comissão e produtos</th><th class="n">Bônus da meta</th><th class="n">Total</th></tr></thead><tbody>' + linhas
            + '<tr class="tt"><td colspan="5">Total das categorias' + (A.tipo !== 'todos' ? ' (' + (A.tipo === 'venda' ? 'vendas' : 'serviços') + ')' : '') + '</td><td class="n">' + rs(tot('com')) + '</td><td class="n">' + rs(tot('bon')) + '</td><td class="n">' + rs(tot('tot')) + '</td></tr></tbody></table></div>'
            : '<div class="vazio" style="padding:18px">Nenhuma categoria ' + (R.C.length ? 'deste tipo' : 'neste mês') + '.</div>') + '</section>'
          + '<div id="bcamp" style="margin-top:16px"></div>'
          + '<p class="nota">O total geral confere com o Extrato e recibo' + (T.coletiva ? ' mais a meta da equipe' : '') + (T.desc ? ', já com o desconto do ponto' : '') + '. O bônus da meta conta quando a meta é batida; o que aguarda validação, está em garantia ou foi estornado não entra. As categorias, as metas e as regras são da proprietária, no NEX dono.' + (T.ext && T.ext.travada ? ' A comissão das vendas está guardada até bater as metas do mês, como está nas regras de pagamento.' : '') + '</p>';
        ligarTopo(el); ligarFiltros(el, pinta);
        var xb = el.querySelector('[data-bnxls]'); if (xb) xb.onclick = function () { planilha(d, R.C, T); };
        if (typeof bonusCampanhas === 'function') try { bonusCampanhas(el.querySelector('#bcamp')); } catch (e) { }
      };
      pinta();
    };
    function planilha(d, C, T) {
      var n = function (v) { return (Math.round((+v || 0) * 100) / 100).toFixed(2).replace('.', ','); }, cel = function (v) { return /[;"\n]/.test(String(v)) ? '"' + String(v).replace(/"/g, '""') + '"' : String(v); };
      var l = [['Categoria', 'Tipo', 'Meta', 'Realizado', '% atingido', 'Comissão e produtos', 'Bônus da meta', 'Total']]
        .concat(C.map(function (c) { return [c.nome, GRUPO_TXT[c.grupo], c.meta > 0 ? (c.rs ? n(c.meta) : c.meta) : '', c.rs ? n(c.real) : c.real, c.meta > 0 ? n(c.at) : '', n(c.com), n(c.bon), n(c.tot)]; }))
        .concat([[], ['Bônus das vendas', '', '', '', '', '', '', n(T.venda)], ['Bônus dos serviços', '', '', '', '', '', '', n(T.servico)], ['Bônus extra', '', '', '', '', '', '', n(T.extra)], ['Lançamentos', '', '', '', '', '', '', n(T.lanc)]])
        .concat(T.desc ? [['Desconto do ponto', '', '', '', '', '', '', n(-T.desc)]] : []).concat([['Total geral', '', '', '', '', '', '', n(T.total)], ['Metas atingidas', '', '', '', '', '', '', T.nBat + ' de ' + T.nMetas]]);
      var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob(['\ufeff' + l.map(function (r) { return r.map(cel).join(';'); }).join('\r\n')], { type: 'text/csv;charset=utf-8' }));
      a.download = 'bonus-' + d.mes + '-' + String((d.eu && d.eu.nome) || 'equipe').split(' ')[0].toLowerCase() + '.csv'; document.body.appendChild(a); a.click(); a.remove();
    }
    window.NEXA_PERF = { categorias: categorias, contaBonus: contaBonus, dados: dados, dadosBonus: dadosBonus };
  }

  /* =====================================================================
     NEX DONO: METAS > Categorias do app
     ===================================================================== */
  function dono() {
    SV.pf23 = I.grafico;
    var grupo = MENU.find(function (g) { return g[0] === 'METAS'; });
    if (grupo && !grupo[1].some(function (i) { return i[0] === 'perfcat'; })) { var pos = grupo[1].findIndex(function (i) { return i[0] === 'metas'; }); grupo[1].splice(pos >= 0 ? pos + 1 : grupo[1].length, 0, ['perfcat', 'Categorias do app', 'pf23']); }
    var css = document.createElement('style');
    css.textContent = '.pc-tp{display:inline-flex;border:1px solid var(--line);border-radius:10px;overflow:hidden}.pc-tp button{all:unset;cursor:pointer;padding:6px 11px;font-size:12.5px;font-weight:600;color:#475467}.pc-tp button[aria-pressed="true"]{background:#1A5CFF;color:#fff}.pc-tp button:focus-visible{outline:2px solid #1A5CFF}'
      + '.pc-ex{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:12px;margin-bottom:16px}.pc-ex>div{background:#fff;border:1px solid var(--line);border-radius:14px;padding:12px 14px;font-size:13px;color:#475467}.pc-ex b{display:block;color:#0A1733;font-size:14px;margin-bottom:3px}';
    document.head.appendChild(css);
    var C = { cfg: null };
    async function lerCfg() { try { var s = await FB.db.collection('nexFechamentos').doc('categoriasApp').get(); C.cfg = s.exists ? s.data() : {}; C.erro = null; } catch (e) { C.cfg = {}; C.erro = e; } }
    VIEWS.perfcat = function (el) {
      cab('Categorias do app', 'Como cada categoria aparece para a equipe nas telas Performance e Meu bônus do NEX: como Venda ou Serviço, se aparece e em que ordem. As metas você cria em Metas do mês e as regras em Regras de pagamento.');
      el.innerHTML = '<div class="sk"></div>';
      lerCfg().then(function () { if (D.view === 'perfcat') desenhar(el); });
    };
    function linhas() {
      var l = [];
      D.produtos.forEach(function (p) { l.push({ k: 'p:' + p.id, nome: p.nome, onde: 'produto ' + (NB.SISTEMAS[p.sistema] || '') + (p.ativo === false ? ' (pausado)' : ''), grupo: TIPO_PROD[p.tipo] || 'venda' }); });
      FIXAS.forEach(function (f) { l.push({ k: f.k, nome: f.nome, onde: f.onde, grupo: f.grupo }); });
      return l;
    }
    function desenhar(el) {
      var L = linhas(), cfg = C.cfg || {};
      var bt = function (k, g, v, t) { return '<button type="button" data-pcg="' + e2(k) + '" data-v="' + v + '" aria-pressed="' + (g === v) + '">' + t + '</button>'; };
      el.innerHTML = (C.erro ? '<div class="alerta wa">' + ic('alerta') + '<span>Não consegui ler a configuração agora (' + e2(erroTxt(C.erro)) + ').</span></div>' : '')
        + '<div class="pc-ex"><div><b>Onde nasce cada categoria</b>Cada produto que você cadastra, as metas de vendas, vagas e atendimento e as metas extras (avaliações, valor vendido, retornos e outras) viram um cartão no app.</div>'
        + '<div><b>Venda ou Serviço</b>Separa os cartões no filtro de tipo da Performance e soma em "Bônus das vendas" ou "Bônus dos serviços" no Meu bônus.</div>'
        + '<div><b>Esconder não muda o pagamento</b>Uma categoria escondida não aparece como cartão, mas o que ela paga continua no total geral (entra em Lançamentos).</div></div>'
        + '<section class="card"><div class="barra"><b>Categorias</b><span class="sp"></span><a class="btn sec sm" href="nex.html" target="_blank" rel="noopener">Ver no app</a><button class="btn" id="pcSv">' + ic('ok', 15) + 'Salvar</button></div>'
        + '<div class="tw"><table><thead><tr><th>Categoria</th><th>De onde vem</th><th>Aparece como</th><th>No app</th><th class="n">Ordem</th></tr></thead><tbody>'
        + L.map(function (x) { var c = cfgDe(cfg, x.k, x.grupo); return '<tr data-pck="' + e2(x.k) + '"><td><b>' + e2(x.nome) + '</b></td><td class="un">' + e2(x.onde) + '</td><td><span class="pc-tp" role="group" aria-label="Tipo de ' + e2(x.nome) + '">' + bt(x.k, c.grupo, 'venda', 'Venda') + bt(x.k, c.grupo, 'servico', 'Serviço') + '</span></td>'
          + '<td><label class="chk"><input type="checkbox" data-pco' + (c.oculto ? '' : ' checked') + ' aria-label="Mostrar ' + e2(x.nome) + ' no app">Mostrar</label></td><td class="n"><input class="inp" type="number" min="1" max="99" step="1" data-pcn value="' + (c.ordem != null ? c.ordem : '') + '" placeholder="auto" style="width:80px;text-align:right" aria-label="Ordem de ' + e2(x.nome) + '"></td></tr>'; }).join('')
        + '</tbody></table></div><p class="un" style="margin:10px 0 0">Ordem vazia: primeiro o que tem meta, depois o resto. Os cartões aparecem para a pessoa só quando ela tem meta ou já fez algo na categoria no mês (produto ativo aparece sempre).</p></section>';
      el.querySelectorAll('[data-pcg]').forEach(function (b) { b.onclick = function () { el.querySelectorAll('[data-pcg="' + b.dataset.pcg.replace(/"/g, '\\"') + '"]').forEach(function (o) { o.setAttribute('aria-pressed', String(o === b)); }); }; });
      el.querySelector('#pcSv').onclick = async function () {
        var b = this; b.disabled = true; var itens = {};
        el.querySelectorAll('[data-pck]').forEach(function (tr) { var k = tr.dataset.pck, g = tr.querySelector('[data-pcg][aria-pressed="true"]'), o = tr.querySelector('[data-pco]'), n = tr.querySelector('[data-pcn]');
          var it = { grupo: g ? g.dataset.v : 'venda', oculto: !(o && o.checked) }; if (n && n.value !== '' && +n.value > 0) it.ordem = Math.min(99, Math.round(+n.value)); itens[k] = it; });
        try { await FB.db.collection('nexFechamentos').doc('categoriasApp').set({ itens: itens, atualizadoEm: agoraISO(), por: FB.auth.currentUser.email.toLowerCase() }); C.cfg = { itens: itens }; D.pcCfg = { itens: itens }; toast('Categorias salvas. A equipe já vê no NEX.'); b.disabled = false; }
        catch (e) { b.disabled = false; toast(erroTxt(e), true); }
      };
    }
  }
})();
