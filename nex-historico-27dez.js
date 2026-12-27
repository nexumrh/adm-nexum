/* =====================================================================
   NEX dono (27/12/2026): histórico de alterações
   - Menu MEU NEX > "Histórico": tudo o que aconteceu no mês, com data, hora e quem fez: lançou, validou, recusou,
     descontou no fechamento, fechou o mês, registrou pagamento, ajuste, recibo (gerado, assinado, cancelado),
     contestação (aberta, respondida) e cada mudança de valor ou regra feita no NEX dono (produtos, metas, campanhas,
     regras de pagamento, acelerador, ficha e chave PIX, configurações), com o valor de antes e o de depois.
     Filtro por pessoa, por tipo e busca; planilha (CSV). No Fechamento, cada pessoa tem o botão Histórico.
   - Como grava: o NEX dono anota sozinho cada gravação que faz nessas coleções (antes e depois) em nexConfig,
     com id "h_..." (só a proprietária lê e grava nexConfig, pelas regras que já existem: nada para colar).
     O que a equipe faz (lançar, assinar, contestar) e o que já tem data e autor no próprio registro (validação,
     fechamento, recibos, ajustes, contestações) entram direto desses registros, também para os meses antigos.
     Mudanças de valor feitas antes de 27/12 não têm o "antes": essas não aparecem.
   Para voltar como era: tirar a linha <script src="nex-historico-27dez.js"> do nex-dono.html.
   ===================================================================== */
(function () {
  'use strict';
  if (window.__nexHist27) return; window.__nexHist27 = true;
  if (typeof VIEWS === 'undefined' || typeof MENU === 'undefined' || typeof D === 'undefined' || typeof FB === 'undefined' || !FB || !FB.db) return;
  var NB = window.NEXB; if (!NB) return;

  var e2 = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var rs = function (v) { return (+v || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }); };
  var iso = function (d) { if (!d) return ''; if (d.toDate) return d.toDate().toISOString(); var t = new Date(d); return isNaN(t) ? '' : t.toISOString(); };
  var dh = function (d) { var s = iso(d); return s ? new Date(s).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : ''; };
  var euEmail = function () { var u = FB.auth.currentUser; return String((u && u.email) || '').toLowerCase(); };

  /* ---------- 1. anotar as gravações do NEX dono ---------- */
  var DB = FB.db, C0 = DB.collection.bind(DB), D0 = DB.doc.bind(DB), B0 = DB.batch.bind(DB);
  var VIGIA = ['nexProdutos', 'nexLancamentos', 'nexPagos', 'nexAjustes', 'nexMetas', 'nexCampanhas', 'nexFechamentos', 'nexRecibos', 'nexCadastros', 'nexContratos', 'nexConfig', 'plataforma'];
  var IGN = ['atualizadoEm', 'criadoEm', 'em', 'por', 'foto', 'imagem', 'texto', 'descritor', 'assinatura', 'hash', 'hashExtrato', 'disp', 'uid', 'validadoPor', 'respondidoPor', 'mes', 'email', 'lista', 'id', 'tipo'];
  var ROT = { valor: 'Valor', nome: 'Nome', ativo: 'Ativo', pix: 'Chave PIX', cpf: 'CPF', telefone: 'Telefone', endereco: 'Endereço', cidade: 'Cidade', pct1: '% da 1ª mensalidade', pctRec: '% das mensalidades seguintes', meses: 'Meses de comissão depois da 1ª',
    vaga: 'Valor por vaga', garantia: 'Garantia da vaga (dias)', bonus: 'Bônus por meta', ptVenda: 'Pontos por venda', ptVaga: 'Pontos por vaga', ptAtend: 'Pontos por atendimento', exigirMeta: 'Só libera a comissão com a meta', ligado: 'Ligado', faixas: 'Faixas',
    modo: 'Em quais vendas', planos: 'Vale nas vendas de planos', produtos: 'Vale nos produtos com meta', forma: 'Forma', origem: 'De onde veio o valor', diaPagamento: 'Dia do pagamento', minPos: 'Mínimo para concorrer', pos: 'Prêmio por posição', diaria: 'Valor do dia de teste',
    diasTeste: 'Dias de teste', tolerancia: 'Tolerância de atraso (min)', alvo: 'Alvo', premio: 'Prêmio', inicio: 'Início', fim: 'Fim', status: 'Situação', chaveTipo: 'Tipo da chave', papel: 'Papel', motivo: 'Motivo', cliente: 'Cliente', produtoNome: 'Produto', sistema: 'Sistema',
    cancelada: 'Cancelada', cada: 'A cada', valorCada: 'Paga a cada', teto: 'Teto', pede: 'O que conferir', links: 'Links', contratante: 'Contratante', avisoDias: 'Aviso (dias)', acessos: 'Acessos liberados', empresa: 'Empresa', matricula: 'Matrícula' };
  var MASC = ['pix', 'cpf', 'telefone'];
  var vigiado = function (path) { var p = String(path || '').split('/'); if (p.length !== 2 || VIGIA.indexOf(p[0]) < 0) return false; if (p[0] === 'nexConfig' && /^h_/.test(p[1])) return false; if (p[0] === 'plataforma' && p[1] !== 'equipe') return false; return true; };
  var pathDe = function (ref) { return ref && (ref.path || (ref._delegate && ref._delegate.path) || ''); };
  async function lerAntes(ref) { try { var s = await ref.get(); return s.exists ? s.data() : null; } catch (e) { return undefined; } }
  var curto = function (v, k) {
    if (v == null || v === '') return '';
    if (MASC.indexOf(k) >= 0) { var t = String(v); return t.length > 4 ? '••••' + t.slice(-4) : '••••'; }
    if (typeof v === 'number') return String(Math.round(v * 100) / 100);
    if (typeof v === 'boolean') return v ? 'sim' : 'não';
    if (v && v.toDate) return dh(v);
    var s = typeof v === 'string' ? v : JSON.stringify(v); return s.length > 140 ? s.slice(0, 137) + '...' : s;
  };
  function fmt(v, k) {
    if (k === 'faixas' && Array.isArray(v)) return v.map(function (f) { return f.pct != null ? f.pct + '% da meta: +' + String(f.extra).replace('.', ',') + '%' : (f.pts != null ? f.pts + ' pontos: ' + rs(f.valor) : JSON.stringify(f)); }).join('; ');
    if (k === 'modo') return v === 'todas' ? 'todas as vendas do mês' : v === 'acima' ? 'só as que passam da meta' : curto(v, k);
    if (k === 'valor' || k === 'bonus' || k === 'premio' || k === 'vaga' || k === 'diaria' || k === 'valorCada' || k === 'teto') return v == null || v === '' ? '' : rs(v);
    return curto(v, k);
  }
  function aplicarMerge(base, d) { var o = Object.assign({}, base || {}); Object.keys(d || {}).forEach(function (k) { if (k.indexOf('.') >= 0) return; var v = d[k]; if (v && typeof v === 'object' && v.constructor && /FieldValue|Sentinel/.test(v.constructor.name || '')) return; o[k] = v; }); return o; }
  function diff(antes, depois) {
    var out = [], ks = {}; Object.keys(antes || {}).concat(Object.keys(depois || {})).forEach(function (k) { ks[k] = 1; });
    Object.keys(ks).forEach(function (k) {
      if (IGN.indexOf(k) >= 0) return; var a = (antes || {})[k], b = (depois || {})[k];
      if (JSON.stringify(a == null ? null : a) === JSON.stringify(b == null ? null : b)) return;
      if (k === 'itens' && Array.isArray(a || b)) return diffItens(a || [], b || []).forEach(function (x) { x.r = 'itens'; out.push(x); });
      if (k === 'membros' && typeof (a || b) === 'object') return diffMembros(a || {}, b || {}).forEach(function (x) { x.r = 'membros'; out.push(x); });
      out.push({ k: ROT[k] || k, r: k, de: fmt(a, k), para: fmt(b, k) });
    });
    return out.slice(0, 20);
  }
  function diffItens(a, b) {
    var out = [], ida = {}, idb = {}; a.forEach(function (x) { ida[x.id || x.nome] = x; }); b.forEach(function (x) { idb[x.id || x.nome] = x; });
    Object.keys(idb).forEach(function (k) { var x = idb[k], y = ida[k], nm = 'meta ' + (x.nome || k); if (!y) out.push({ k: nm, de: '', para: 'criada, alvo ' + curto(x.alvo) + (x.bonus ? ', bônus ' + curto(x.bonus) : '') });
      else ['alvo', 'bonus', 'notaMin', 'nome'].forEach(function (c) { if (JSON.stringify(x[c]) !== JSON.stringify(y[c])) out.push({ k: nm + ' (' + c + ')', de: curto(y[c]), para: curto(x[c]) }); }); });
    Object.keys(ida).forEach(function (k) { if (!idb[k]) out.push({ k: 'meta ' + (ida[k].nome || k), de: 'alvo ' + curto(ida[k].alvo), para: 'tirada' }); });
    return out;
  }
  function diffMembros(a, b) {
    var out = [];
    Object.keys(b).forEach(function (e) { var x = b[e] || {}, y = a[e]; if (!y) out.push({ k: 'equipe', de: '', para: 'entrou ' + (x.nome || e) }); else ['papel', 'ativo', 'nome'].forEach(function (c) { if (JSON.stringify(x[c]) !== JSON.stringify(y[c])) out.push({ k: (x.nome || e) + ' (' + c + ')', de: curto(y[c]), para: curto(x[c]) }); }); });
    Object.keys(a).forEach(function (e) { if (!b[e]) out.push({ k: 'equipe', de: (a[e] || {}).nome || e, para: 'saiu' }); });
    return out;
  }
  // o que já tem data e autor no próprio registro não precisa ser anotado de novo
  var STATUS_K = ['status', 'checks', 'validadoEm', 'validadoPor', 'motivo'];
  function jaRegistrado(col, id, acao, antes, depois) {
    var ks = diff(antes, depois).map(function (c) { return c.r; }), so = function (l) { return ks.every(function (k) { return l.indexOf(k) >= 0; }); };
    if (col === 'nexLancamentos' && acao === 'mudou') return so(STATUS_K) || !ks.length;
    if (col === 'nexFechamentos' && /^\d{4}-\d{2}$/.test(id)) return so(['fechado', 'mes', 'em']) || !ks.length;
    if (col === 'nexAjustes' && acao === 'criou') return true;
    if (col === 'nexRecibos' && (acao === 'criou' || so(['status', 'canceladoEm']))) return true;
    if (acao === 'mudou' && !ks.length) return true;
    return false;
  }
  var NOMES = { nexProdutos: 'Produto', nexLancamentos: 'Lançamento', nexPagos: 'Pagamento', nexAjustes: 'Ajuste', nexMetas: 'Metas', nexCampanhas: 'Campanha', nexRecibos: 'Recibo', nexCadastros: 'Ficha da pessoa', nexContratos: 'Contrato', nexConfig: 'Configurações', plataforma: 'Equipe' };
  function rotulo(col, id, x) {
    x = x || {};
    if (col === 'nexFechamentos') return id === 'regrasPagamento' ? 'Prêmios e dia do pagamento' : id === 'acelerador' ? 'Acelerador de comissão' : id === 'categoriasApp' ? 'Categorias do app' : id === 'regrasPonto' ? 'Regras do ponto' : 'Fechamento ' + id;
    if (col === 'nexProdutos') return 'Produto ' + (x.nome || id);
    if (col === 'nexCampanhas') return 'Campanha ' + (x.nome || id);
    if (col === 'nexLancamentos') return 'Lançamento ' + (x.produtoNome || '') + (x.cliente ? ' de ' + x.cliente : '');
    if (col === 'nexMetas') return 'Metas do mês' + (x.mes ? ' ' + x.mes : '');
    if (col === 'nexPagos') return 'Pagamento de ' + (x.mes ? mesNome(x.mes) : '');
    if (col === 'nexConfig') return id === 'geral' ? 'Configurações' : 'Configurações (' + id + ')';
    return (NOMES[col] || col) + (id && col !== 'plataforma' ? '' : '');
  }
  async function anotar(o) { try { var id = 'h_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); await C0('nexConfig').doc(id).set(Object.assign({ tipo: 'hist', em: new Date().toISOString(), por: euEmail() }, o)); H.cache = {}; } catch (e) { } }
  function registro(path, acao, antes, depois) {
    var p = path.split('/'), col = p[0], id = p[1], base = depois || antes || {};
    if (antes === undefined) return; // não deu para ler o antes: não inventa
    if (jaRegistrado(col, id, acao, antes, depois)) return;
    var email = String(base.email || (col === 'nexCadastros' ? base.email : '') || '').toLowerCase();
    var mes = /^\d{4}-\d{2}$/.test(base.mes || '') ? base.mes : col === 'nexFechamentos' && /^\d{4}-\d{2}$/.test(id) ? id : NB.mesBR();
    return anotar({ col: col, doc: id, acao: acao, email: email, mes: mes, rotulo: rotulo(col, id, base).slice(0, 160), campos: acao === 'apagou' ? [] : diff(antes, depois) });
  }
  function embrulhaDoc(ref) {
    if (!ref || ref.__h27) return ref; var path = pathDe(ref); if (!vigiado(path)) return ref;
    var up = ref.update.bind(ref), st = ref.set.bind(ref), dl = ref.delete.bind(ref);
    ref.update = async function (d) { var a = await lerAntes(ref); var r = await up.apply(null, arguments); registro(path, 'mudou', a, aplicarMerge(a, d)); return r; };
    ref.set = async function (d, op) { var a = await lerAntes(ref); var r = await st.apply(null, arguments); registro(path, a ? 'mudou' : 'criou', a, op && op.merge ? aplicarMerge(a, d) : aplicarMerge({}, d)); return r; };
    ref.delete = async function () { var a = await lerAntes(ref); var r = await dl.apply(null, arguments); if (a) registro(path, 'apagou', a, null); return r; };
    ref.__h27 = true; return ref;
  }
  function embrulhaCol(c) {
    if (!c || c.__h27 || VIGIA.indexOf(String(c.id || c.path || '')) < 0) return c;
    var dc = c.doc.bind(c), ad = c.add.bind(c);
    c.doc = function () { return embrulhaDoc(dc.apply(null, arguments)); };
    c.add = async function (d) { var r = await ad.apply(null, arguments); var path = pathDe(r); if (vigiado(path)) registro(path, 'criou', null, aplicarMerge({}, d)); return r; };
    c.__h27 = true; return c;
  }
  DB.collection = function () { return embrulhaCol(C0.apply(null, arguments)); };
  DB.doc = function () { return embrulhaDoc(D0.apply(null, arguments)); };
  DB.batch = function () {
    var b = B0(), ops = [], s = b.set.bind(b), u = b.update.bind(b), d = b.delete.bind(b), cm = b.commit.bind(b);
    b.set = function (ref, dd, op) { ops.push({ ref: ref, k: 'set', d: dd, op: op }); return s.apply(null, arguments); };
    b.update = function (ref, dd) { ops.push({ ref: ref, k: 'update', d: dd }); return u.apply(null, arguments); };
    b.delete = function (ref) { ops.push({ ref: ref, k: 'delete' }); return d.apply(null, arguments); };
    b.commit = async function () {
      var vs = ops.filter(function (o) { return vigiado(pathDe(o.ref)); });
      var antes = await Promise.all(vs.map(function (o) { return lerAntes(o.ref); }));
      var r = await cm.apply(null, arguments);
      vs.forEach(function (o, i) { var a = antes[i], p = pathDe(o.ref);
        if (o.k === 'delete') { if (a) registro(p, 'apagou', a, null); } else registro(p, a ? 'mudou' : 'criou', a, o.k === 'set' && !(o.op && o.op.merge) ? aplicarMerge({}, o.d) : aplicarMerge(a, o.d)); });
      return r;
    };
    return b;
  };
  // regras de comissão e metas gravadas pelo conector (sem o valor de antes: o conector não devolve)
  var F0 = window.fetch;
  window.fetch = async function (u, op) {
    var r = await F0.apply(this, arguments);
    try {
      var url = String(u && u.url || u || ''), m = url.match(/\/api\/(crm\/comissao|nex\/acao)$/);
      if (m && r.ok && op && op.body && String(op.method || '').toUpperCase() === 'POST') {
        var b = JSON.parse(op.body), ac = b.acao;
        if (ac === 'regras' || ac === 'metas' || ac === 'pagar' || ac === 'atribuir') {
          var cp = Object.keys(b).filter(function (k) { return k !== 'acao' && k !== 'metas'; }).map(function (k) { return { k: k, de: '', para: curto(b[k], k) }; });
          if (ac === 'metas' && b.metas) Object.keys(b.metas).forEach(function (e) { cp.push({ k: 'metas de ' + e, de: '', para: curto(b.metas[e]) }); });
          anotar({ col: 'conector', doc: m[1] + ':' + ac, acao: 'mudou', email: String(b.email || '').toLowerCase(), mes: /^\d{4}-\d{2}$/.test(b.mes || '') ? b.mes : NB.mesBR(),
            rotulo: ac === 'regras' ? (m[1] === 'crm/comissao' ? 'Regras de comissão das vendas' : 'Regras de vagas, metas e pontos') : ac === 'metas' ? 'Metas de vendas, vagas e atendimento' : ac === 'pagar' ? 'Comissão marcada como paga' : 'Responsável pela vaga', campos: cp.slice(0, 20) });
        }
      }
    } catch (e) { }
    return r;
  };

  /* ---------- 2. tela Histórico ---------- */
  var H = { cache: {}, f: { p: '', t: '', q: '' } };
  SV.h27 = '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 7v5l3 2"/>';
  var g1 = MENU.find(function (g) { return g[0] === 'MEU NEX'; });
  if (g1 && !g1[1].some(function (x) { return x[0] === 'hist'; })) g1[1].push(['hist', 'Histórico', 'h27']);
  var css = document.createElement('style');
  css.textContent = '.h27-l{display:grid;grid-template-columns:132px 34px minmax(0,1fr);gap:10px;padding:11px 4px;border-top:1px solid #F0F2F7;align-items:flex-start}.h27-l:first-child{border-top:0}' +
    '.h27-d{font-size:12.5px;color:var(--muted);line-height:1.35}.h27-i{width:30px;height:30px;border-radius:9px;display:grid;place-items:center}.h27-i svg{width:16px;height:16px}' +
    '.h27-t b{font-size:14px}.h27-t .un{margin-top:2px}.h27-c{margin-top:6px;display:grid;gap:3px}.h27-c div{font-size:12.5px;background:#F6F8FC;border-radius:8px;padding:5px 9px;overflow-wrap:anywhere}.h27-c s{color:#98A2B3}.h27-c em{font-style:normal;font-weight:700;color:var(--navy)}' +
    '@media(max-width:700px){.h27-l{grid-template-columns:34px minmax(0,1fr)}.h27-d{grid-column:2;order:3}}';
  document.head.appendChild(css);
  var TIPOS = { lanc: ['Lançamentos e validação', '#1A5CFF', '#EEF3FF', 'escudo'], valor: ['Valores e regras', '#B54708', '#FEF0C7', 'engrenagem'], fech: ['Fechamento e pagamento', '#0E9F5B', '#E3F6EC', 'cadeado'], doc: ['Recibos, ajustes e contestações', '#7A5AF8', '#F4EBFF', 'doc'] };
  var quem = function (em) { em = String(em || '').toLowerCase(); if (!em) return 'Sistema'; if (NB.DONO.indexOf(em) >= 0 || em === euEmail()) return 'Você'; var p = pessoa(em); return p.nome || em; };

  async function anotados(mes) {
    if (H.cache[mes]) return H.cache[mes];
    try { var s = await C0('nexConfig').where('mes', '==', mes).get(); H.cache[mes] = s.docs.map(function (d) { var o = d.data(); o.id = d.id; return o; }).filter(function (o) { return o.tipo === 'hist'; }); H.erro = null; }
    catch (e) { H.erro = e; H.cache[mes] = []; }
    return H.cache[mes];
  }
  // os eventos do mês: os anotados + os que já vêm dos registros
  async function eventos(mes) {
    var ev = [], add = function (o) { if (o.em) ev.push(o); };
    var an = await anotados(mes);
    an.forEach(function (h) {
      var t = h.col === 'nexPagos' ? 'fech' : h.col === 'nexLancamentos' ? 'lanc' : (h.col === 'nexAjustes' || h.col === 'nexRecibos') ? 'doc' : 'valor';
      var verbo = h.acao === 'criou' ? 'Criou' : h.acao === 'apagou' ? 'Apagou' : 'Mudou';
      if (h.col === 'nexPagos' && h.acao !== 'apagou') verbo = 'Registrou o pagamento';
      add({ em: h.em, por: h.por, tipo: t, email: h.email, txt: verbo + ': ' + (h.rotulo || h.col), campos: h.campos || [], k: 'h' + h.id, col: h.col, doc: h.doc });
    });
    var pagosAnot = {}; an.forEach(function (h) { if (h.col === 'nexPagos') pagosAnot[h.doc] = 1; });
    D.lanc.filter(function (l) { return l.mes === mes; }).forEach(function (l) {
      var nome = (l.produtoNome || 'produto') + (l.cliente ? ' de ' + l.cliente : ''), sit = NB.situacao(l, D.fech[mes] && D.fech[mes].fechado);
      add({ em: iso(l.criadoEm), por: l.email, tipo: 'lanc', email: l.email, txt: 'Lançou ' + nome + ', ' + rs(l.valor), k: 'lc' + l.id });
      if (l.status === 'validado') add({ em: iso(l.validadoEm), por: l.validadoPor || NB.DONO[0], tipo: 'lanc', email: l.email, txt: 'Validou ' + nome + ', ' + rs(l.valor), campos: (l.checks || []).length ? [{ k: 'conferido', de: '', para: (l.checks || []).map(function (c) { return NB.CHECKS[c] || c; }).join(', ') }] : [], k: 'lv' + l.id });
      else if (l.status === 'recusado') add({ em: iso(l.validadoEm), por: l.validadoPor || NB.DONO[0], tipo: 'lanc', email: l.email, txt: 'Recusou ' + nome + (l.motivo ? '. Motivo: ' + l.motivo : ''), k: 'lr' + l.id });
      else if (l.status === 'nao_validado') add({ em: iso(l.validadoEm), por: '', tipo: 'fech', email: l.email, txt: 'Não validado até o fechamento: ' + nome + ', ' + rs(l.valor) + ' descontado', k: 'ln' + l.id });
      else if (sit === 'nao_validado') add({ em: iso(l.criadoEm), por: '', tipo: 'fech', email: l.email, txt: 'Ficou sem validar no mês: ' + nome, k: 'lp' + l.id });
    });
    var fc = D.fech[mes]; if (fc && fc.fechado) add({ em: iso(fc.em), por: fc.por || NB.DONO[0], tipo: 'fech', email: '', txt: 'Fechou o mês de ' + mesNome(mes), k: 'fm' + mes });
    Object.keys(D.pagos || {}).forEach(function (k) { var p = D.pagos[k]; if (p.mes !== mes || pagosAnot[mes + '_' + k]) return; add({ em: iso(p.em), por: p.por, tipo: 'fech', email: p.email, txt: 'Registrou o pagamento de ' + rs(p.valor) + (p.tipo === 'total' ? ' por PIX' : ' dos produtos'), k: 'pg' + k }); });
    (D.x22aj || []).filter(function (a) { return a.mes === mes; }).forEach(function (a) { add({ em: iso(a.criadoEm), por: a.por, tipo: 'doc', email: a.email, txt: 'Ajuste de ' + rs(a.valor) + (a.motivo ? ': ' + a.motivo : '') + (a.cancelado ? ' (cancelado)' : ''), k: 'aj' + a.id }); });
    (D.x22rec || []).filter(function (r) { return r.mes === mes; }).forEach(function (r) {
      add({ em: iso(r.criadoEm), por: r.por, tipo: 'doc', email: r.email, txt: 'Gerou o recibo ' + (r.numero || '') + ': bruto ' + rs(r.bruto) + ', líquido ' + rs(r.liquido), k: 'rg' + r.id });
      if (r.status === 'assinado' && r.assinatura) add({ em: iso(r.assinatura.em), por: r.email, tipo: 'doc', email: r.email, txt: 'Assinou o recibo ' + (r.numero || '') + ' (' + rs(r.liquido) + ') como ' + (r.assinatura.nome || ''), k: 'ra' + r.id });
      if (r.status === 'cancelado') add({ em: iso(r.canceladoEm), por: NB.DONO[0], tipo: 'doc', email: r.email, txt: 'Cancelou o recibo ' + (r.numero || ''), k: 'rc' + r.id });
    });
    (D.x22c || []).filter(function (c) { return c.mes === mes; }).forEach(function (c) {
      var em = String(c.email || c.por || '').toLowerCase();
      add({ em: iso(c.em), por: em, tipo: 'doc', email: em, txt: 'Contestou: ' + (c.sobre || 'um valor') + (c.valorPedido != null ? '. Pediu ' + rs(c.valorPedido) : ''), k: 'ca' + c.id });
      if (c.respondidoEm) add({ em: iso(c.respondidoEm), por: c.respondidoPor, tipo: 'doc', email: em, txt: (c.status === 'feito' ? 'Aceitou a contestação' : 'Recusou a contestação') + (c.ajusteValor ? ', ajuste de ' + rs(c.ajusteValor) : '') + (c.resposta ? '. Resposta: ' + c.resposta : ''), k: 'cr' + c.id });
    });
    return ev.sort(function (a, b) { return String(b.em).localeCompare(String(a.em)); });
  }
  var filtra = function (ev) { var f = H.f, q = f.q.trim().toLowerCase(); return ev.filter(function (e) { return (!f.p || e.email === f.p || String(e.por).toLowerCase() === f.p) && (!f.t || e.tipo === f.t) && (!q || (e.txt + ' ' + quem(e.por) + ' ' + quem(e.email) + ' ' + (e.campos || []).map(function (c) { return c.k + ' ' + c.de + ' ' + c.para; }).join(' ')).toLowerCase().indexOf(q) >= 0); }); };
  function linhaHtml(e) {
    var t = TIPOS[e.tipo] || TIPOS.valor, alvo = e.email && String(e.email).toLowerCase() !== String(e.por || '').toLowerCase() ? ' · ' + e2(pessoa(e.email).nome || e.email) : '';
    return '<div class="h27-l"><div class="h27-d">' + e2(dh(e.em)) + '</div><span class="h27-i" style="background:' + t[2] + ';color:' + t[1] + '">' + ic(t[3]) + '</span><div class="h27-t"><b>' + e2(e.txt) + '</b><div class="un">' + e2(quem(e.por)) + alvo + '</div>' +
      ((e.campos || []).length ? '<div class="h27-c">' + e.campos.map(function (c) { return '<div>' + e2(c.k) + ': ' + (c.de ? '<s>' + e2(c.de) + '</s> para ' : '') + '<em>' + e2(c.para || 'vazio') + '</em></div>'; }).join('') + '</div>' : '') + '</div></div>';
  }
  VIEWS.hist = function (el) {
    cab('Histórico', 'Quem lançou, validou, mudou valores, fechou e pagou em ' + e2(mesNome(D.mes)) + ', com data e hora. Para resolver uma dúvida de comissão, filtre pela pessoa.');
    el.innerHTML = '<div class="sk" style="height:200px"></div>';
    var mes = D.mes;
    eventos(mes).then(function (ev) {
      if (D.view !== 'hist' || D.mes !== mes) return;
      var f = H.f, pessoas = D.pessoas.slice();
      var pinta = function () {
        var l = filtra(ev), n = function (t) { return ev.filter(function (e) { return e.tipo === t; }).length; };
        el.innerHTML = (H.erro ? '<div class="alerta wa">' + ic('alerta') + '<span>Não consegui ler as mudanças anotadas. Aparecem só os registros do mês. Toque em Atualizar.</span></div>' : '') +
          '<div class="barra"><div class="seg" role="tablist"><button role="tab" aria-selected="' + !f.t + '" class="' + (!f.t ? 'on' : '') + '" data-h27t="">Tudo (' + ev.length + ')</button>' + Object.keys(TIPOS).map(function (k) { return '<button role="tab" aria-selected="' + (f.t === k) + '" class="' + (f.t === k ? 'on' : '') + '" data-h27t="' + k + '">' + TIPOS[k][0] + ' (' + n(k) + ')</button>'; }).join('') + '</div></div>' +
          '<div class="barra"><select class="sel" id="h27p" style="width:auto" aria-label="Pessoa"><option value="">Todas as pessoas</option>' + pessoas.map(function (p) { return '<option value="' + e2(p.email) + '"' + (f.p === p.email ? ' selected' : '') + '>' + e2(p.nome || p.email) + '</option>'; }).join('') + '</select>' +
          '<input class="inp" id="h27q" type="search" placeholder="Buscar cliente, produto, valor" value="' + e2(f.q) + '" style="width:min(320px,100%)" aria-label="Buscar no histórico"><span class="sp"></span><button class="btn sec sm" id="h27csv">' + ic('doc', 15) + 'Planilha</button></div>' +
          '<section class="card" style="padding:8px 16px">' + (l.length ? l.map(linhaHtml).join('') : '<div class="vazio">Nada no histórico com estes filtros.</div>') + '</section>' +
          '<p class="un">As mudanças de valores e regras passaram a ser anotadas em 27/12/2026. Lançamentos, validações, fechamento, pagamentos, recibos, ajustes e contestações aparecem também nos meses anteriores.</p>';
        $$('[data-h27t]', el).forEach(function (b) { b.onclick = function () { f.t = b.dataset.h27t; pinta(); }; });
        $('#h27p', el).onchange = function (e) { f.p = e.target.value; pinta(); };
        var q = $('#h27q', el); q.oninput = function () { f.q = q.value; clearTimeout(H.tq); H.tq = setTimeout(function () { var pos = q.selectionStart; pinta(); var q2 = $('#h27q', el); q2.focus(); try { q2.setSelectionRange(pos, pos); } catch (x) { } }, 250); };
        $('#h27csv', el).onclick = function () { csv(l, mes); };
      };
      pinta();
    });
  };
  function csv(l, mes) {
    var c = function (v) { v = String(v == null ? '' : v); return /[;"\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
    var lin = [['Data e hora', 'Quem fez', 'Pessoa', 'Tipo', 'O que', 'Detalhes'].join(';')].concat(l.map(function (e) { return [dh(e.em), quem(e.por), e.email ? pessoa(e.email).nome || e.email : '', (TIPOS[e.tipo] || [''])[0], e.txt, (e.campos || []).map(function (x) { return x.k + ': ' + (x.de ? x.de + ' para ' : '') + x.para; }).join(' | ')].map(c).join(';'); }));
    var u = URL.createObjectURL(new Blob(['\ufeff' + lin.join('\r\n')], { type: 'text/csv;charset=utf-8' })), a = document.createElement('a'); a.href = u; a.download = 'historico-nex-' + mes + '.csv'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 60000);
  }
  // atualizar e trocar de mês leem de novo
  var _carregar = carregar;
  carregar = async function () { H.cache = {}; return _carregar.apply(this, arguments); };

  // Fechamento: botão Histórico em cada pessoa
  var _fechar = VIEWS.fechar;
  VIEWS.fechar = function (el) {
    var r = _fechar.apply(this, arguments);
    try { $$('tr[data-x22p]', el).forEach(function (tr) { var cel = tr.querySelector('td:last-child > div') || tr.querySelector('td:last-child'); if (!cel || cel.querySelector('[data-h27p]')) return;
      var b = document.createElement('button'); b.className = 'btn sec sm'; b.setAttribute('data-h27p', tr.dataset.x22p); b.innerHTML = ic('h27', 15) + 'Histórico'; b.onclick = function () { H.f = { p: tr.dataset.x22p, t: '', q: '' }; D.view = 'hist'; pintar(); scrollTo({ top: 0 }); }; cel.appendChild(b); }); } catch (e) { }
    return r;
  };
  window.NEXHIST = { eventos: eventos, diff: diff, anotados: anotados };
})();
