/* =====================================================================
   NEXUM CRM: redesign em 5 áreas, só para computador (dez/2026)
   Hoje · Conversas · Vendas · Clientes · Automações
   - O menu antigo (mais de 15 itens, filas e canais) continua sendo
     montado pelo sistema, escondido: cada função e cada permissão de
     antes segue igual. Este arquivo só reorganiza onde cada uma fica.
   - Telas de trabalho abrem na própria área (não em modal). Detalhes
     do cliente abrem num painel lateral. Modal fica para criar e confirmar.
   - Modo claro e escuro, menu recolhível, Ctrl+K, atalhos de teclado.
   ===================================================================== */
(function () {
  'use strict';
  if (typeof C === 'undefined' || typeof desenhar !== 'function' || typeof itens !== 'function' || window.__crmAreas) return;
  /* crm.html?visual=antigo abre o CRM como era antes deste redesenho */
  if (/[?&]visual=antigo\b/.test(location.search)) return;
  window.__crmAreas = true;
  const W = window, D = document;
  const LS = { get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { self.__eng && __eng(e); } } };
  const fx = (f, ...a) => { try { return f(...a); } catch (e) { self.__eng && __eng(e); } };
  const nada = () => { };

  /* ---------------- ícones novos (só os que faltam) ---------------- */
  const NOVOS = {
    sol: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    lua: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
    recolher: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16M15.5 10l-2 2 2 2"/>',
    expandir: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16M13.5 10l2 2-2 2"/>',
    funil: '<path d="M3 4h18l-7 8.5V19l-4 2v-8.5z"/>',
    baixar: '<path d="M12 3v12M7 10l5 5 5-5M4 21h16"/>',
    check: '<path d="m5 12 5 5L20 7"/>',
    maisv: '<circle cx="5" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="19" cy="12" r="1.4"/>',
    subir: '<path d="m4 16 6-6 4 4 6-6M14 8h6v6"/>',
    descer: '<path d="m4 8 6 6 4-4 6 6M14 16h6v-6"/>',
    igual: '<path d="M5 12h14"/>',
    historico: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 7v5l3 2"/>',
    salvar: '<path d="M5 3h11l3 3v15H5z"/><path d="M8 3v6h8M8 21v-7h8v7"/>',
    teclado: '<rect x="2" y="6" width="20" height="13" rx="2"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 15h10"/>',
    selecao: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><path d="m15 17 2 2 4-4"/>',
    fila: '<path d="M4 6h16M4 12h16M4 18h10"/>',
    play: '<path d="M7 4v16l13-8z"/>',
    ordenar: '<path d="M7 4v16M3 8l4-4 4 4M17 20V4M13 16l4 4 4-4"/>'
  };
  Object.keys(NOVOS).forEach(k => { if (!ICN[k]) ICN[k] = NOVOS[k]; });
  /* rótulos sem emoji (a temperatura do lead usava emoji) */
  try { if (typeof TEMP65 === 'object') { TEMP65.quente[0] = 'Quente'; TEMP65.morno[0] = 'Morno'; TEMP65.frio[0] = 'Frio'; } } catch (e) { self.__eng && __eng(e); }

  /* ---------------- configuração própria (SLA e histórico de saúde) ---------------- */
  const CFG = { sla: 60, saudeHist: {} };
  const slaMin = () => Math.max(5, +CFG.sla || 60);
  let ouvindoCfg = false;
  function ouvirCfg() {
    if (ouvindoCfg || !FB || !C.user) return; ouvindoCfg = true;
    try {
      FB.db.doc('plataforma/crm').onSnapshot(s => {
        const d = s.exists ? s.data() : {}; CFG.sla = (d.sla && +d.sla.min) || 60; CFG.saudeHist = d.saudeHist || {};
        guardarSaude(); pedirPagina();
      }, () => { });
    } catch (e) { self.__eng && __eng(e); }
  }
  /* grava a nota de saúde de cada empresa uma vez por dia (só a proprietária), para mostrar a tendência */
  let saudeGravada = '';
  function guardarSaude() {
    try {
      if (!dono() || !C.saude || !C.saude.empresas) return; const hoje = hojeISO(); if (saudeGravada === hoje || (CFG.saudeHist || {})[hoje]) return; saudeGravada = hoje;
      const dia = {}; Object.entries(C.saude.empresas).forEach(([id, x]) => { if (x && typeof x.s === 'number') dia[id] = x.s; }); if (!Object.keys(dia).length) return;
      const hist = { ...(CFG.saudeHist || {}), [hoje]: dia }; Object.keys(hist).sort().slice(0, -40).forEach(k => delete hist[k]);
      FB.db.doc('plataforma/crm').set({ saudeHist: hist }, { merge: true }).catch(nada);
    } catch (e) { self.__eng && __eng(e); }
  }
  function tendencia(tid) {
    const x = (C.saude && C.saude.empresas || {})[tid]; if (!x || typeof x.s !== 'number') return null;
    const ant = [x.ant, x.sAnt, x.s7, x.anterior].find(v => typeof v === 'number');
    let base = ant; if (base == null) { const dias = Object.keys(CFG.saudeHist || {}).sort(), lim = new Date(Date.now() - 6 * 864e5).toISOString().slice(0, 10); const k = dias.filter(d => d <= lim).pop() || dias[0]; if (k && k !== hojeISO()) base = (CFG.saudeHist[k] || {})[tid]; }
    return { s: x.s, d: typeof base === 'number' ? x.s - base : null, nivel: x.nivel || '', f: x.f || [] };
  }

  /* ---------------- regras de contagem certas ---------------- */
  /* "sem resposta" passa a contar quando a última mensagem é do assistente (robô) depois do cliente, com o atendimento numa fila humana */
  { const _iw = itemWA; itemWA = function (c) { const i = _iw.apply(this, arguments); try { if (i.etapa !== 'fim' && i.etapa !== 'novo' && i.ultimaDe === 'nos' && c.ultimaDe === 'bot' && (+c.naoLidas || 0) > 0) { i.ultimaDe = 'cliente'; i.botUltimo = true; if (i.etapa === 'aguardando') i.etapa = 'atendendo'; } } catch (e) { self.__eng && __eng(e); } return i; }; }
  { const _is = itemSup; itemSup = function (x) { const i = _is.apply(this, arguments); try { if (i.etapa !== 'fim' && i.etapa !== 'novo' && i.ultimaDe === 'nos') { const ms = x.msgs || []; for (let k = ms.length - 1; k >= 0; k--) { const d = ms[k].de; if (d === 'bot' || d === 'sistema' || d === 'nota') continue; if (d === 'rh') { i.ultimaDe = 'cliente'; i.botUltimo = true; if (i.etapa === 'aguardando') i.etapa = 'atendendo'; if (ms[k].em) i.clienteDesde = ms[k].em; } break; } } } catch (e) { self.__eng && __eng(e); } return i; }; }

  const aberto = i => i && i.etapa !== 'fim' && i.etapa !== 'oculto';
  const precisa = i => aberto(i) && i.ultimaDe === 'cliente';
  const espera = i => precisa(i) ? minDesde(i.clienteDesde || i.em) : 0;
  const foraPrazo = i => precisa(i) && espera(i) >= slaMin();
  /* 27/12: a próxima ação saiu do CRM (pedido dela): sem contagem, filtro, etiqueta ou sugestão. Voltar: PROXIMA_ACAO = true */
  const PROXIMA_ACAO = false;
  const prox = i => { if (!PROXIMA_ACAO) return null; const p = i && i.raw && i.raw.proxAcao; return p && p.quando && p.nota ? p : null; };
  const paAtrasada = i => { const p = prox(i); return aberto(i) && p && new Date(p.quando) < new Date(); };
  const leadDe = i => i.canal === 'lead' ? i.raw : i.raw && i.raw.leadId ? (C.leads || []).find(l => l.id === i.raw.leadId) : null;
  const tempDe = i => { const l = leadDe(i); return l && typeof tempLead65 === 'function' ? fx(tempLead65, l) : null; };
  const valorDe = i => { const l = leadDe(i); if (l && typeof valorLead65 === 'function') return fx(valorLead65, l) || 0; const t = fx(tenantDe, i); return t && typeof PLANOS === 'object' ? ((PLANOS[t.plano] || [0, 0])[1] + (t.recrutamento ? (typeof PRECO_RS === 'number' ? PRECO_RS : 0) : 0)) : 0; };
  const idadeDias = i => { const s = (i.raw && (i.raw.criadoEm || i.raw.em)) || i.em; return s ? Math.max(0, Math.floor((Date.now() - Date.parse(s)) / 864e5)) : 0; };
  let _rk = { t: 0, l: [] }; const empresasEmRisco = () => { if (Date.now() - _rk.t < 4000) return _rk.l; _rk = { t: Date.now(), l: (C.tenants || []).filter(t => (fx(riscoDe, { tid: t.id, tel: t.telefone, email: t.email }) || []).length) }; return _rk.l; };
  const prioridade = i => { let p = 0; if (precisa(i)) p += 1000 + Math.min(600, Math.round(espera(i) / slaMin() * 200)); if (i.naoLidas) p += 60; if (paAtrasada(i)) p += 150; if (fx(riscoDe, i) && riscoDe(i).length) p += 120; const t = tempDe(i); if (t) p += t.p; p += Math.min(80, Math.round(valorDe(i) / 10)); return p; };

  /* filtros novos: atendente, fora do prazo e próxima ação atrasada */
  { const _f = filtrar; filtrar = function (l, semEtapa) { const npc = C.f.canal === 'npay'; if (npc) C.f.canal = 'todos'; let r; try { r = _f.apply(this, arguments); } finally { if (npc) C.f.canal = 'npay'; } try { const f = C.f; if (f.at) r = r.filter(i => f.at === '-' ? !i.atendenteEmail : i.atendenteEmail === f.at); if (f.sla) r = r.filter(foraPrazo); if (f.pa) r = r.filter(paAtrasada); } catch (e) { self.__eng && __eng(e); } return r; }; }

  /* pontos de extensão para crm-mais.js */
  const EXT = { PAG: {}, vivas: [], hoje: [], ficha: [] };

  /* ---------------- telas antigas guardadas ---------------- */
  const LEG = {};
  ['abrirRetornos', 'abrirFunil', 'abrirPrevisao65', 'abrirComissoes', 'abrirPlacar62', 'abrirEsfriando', 'abrirVencidas', 'configuracoes', 'abrirBase', 'abrirEquipe', 'abrirRq65', 'conectarWhats', 'abrirFicha'].forEach(n => { if (typeof W[n] === 'function') LEG[n] = W[n]; });

  /* ---------------- telas de trabalho dentro da página (sem modal) ---------------- */
  let ALVO = null;
  const _modal = modal;
  modal = function (titulo) {
    const a = ALVO;
    if (a && !a.el.isConnected) ALVO = null;
    else if (a && (a.titulo ? a.titulo === titulo : Date.now() < a.ate)) { a.titulo = titulo; const m = _modal.apply(this, arguments); embutir(m, a.el); return m; }
    const m = _modal.apply(this, arguments);
    try { if (titulo === 'Mandar contrato para assinar') contratoEmEtapas(m); } catch (e) { self.__eng && __eng(e); }
    return m;
  };
  function embutir(m, el) {
    if (!m) return; el.innerHTML = ''; m.classList.add('ar-emb'); m.removeAttribute('style'); el.appendChild(m);
    const r = $('#mr'); if (r && !r.contains(m)) r.innerHTML = '';
    const f = m.querySelector('.md-f'); if (f && ![...f.querySelectorAll('button,a')].some(b => !b.matches('[data-close],[data-x]'))) f.remove();
  }
  function telaAntiga(el, abrir) { ALVO = { el, ate: Date.now() + 10000, titulo: '' }; try { const r = abrir(); if (r && r.then) r.catch(nada); } catch (e) { self.__eng && __eng(e); el.innerHTML = `<div class="ar-vazio">Não foi possível abrir esta tela: ${esc(e.message || e)}</div>`; } }

  /* ---------------- áreas ---------------- */
  const AREAS = [
    { k: 'hoje', n: 'Hoje', ic: 'sol', v: 'a:hoje', d: 'Pendências, retornos, metas e desempenho' },
    { k: 'conv', n: 'Conversas', ic: 'inbox', v: 'inbox', d: 'Todos os canais e filas' },
    { k: 'vend', n: 'Vendas', ic: 'barras', v: 'kanban', d: 'Pipeline, funil e previsão' },
    { k: 'cli', n: 'Clientes', ic: 'grupo', v: 'a:cl-emp', d: 'Ficha única, saúde, contratos e cobranças' },
    { k: 'auto', n: 'Automações', ic: 'robo', v: 'a:au-reg', d: 'Robô, recrutamento e ajustes' }
  ];
  const ABAS = {
    hoje: () => [['a:hoje', 'Resumo do dia'], ['a:hoje-rt', 'Agenda de retornos'], ...(dono() && W.crmAbrirTempos ? [['a:hoje-tr', 'Tempo de resposta']] : [])],
    vend: () => [['kanban', 'Pipeline'], ...(podeLeads() && LEG.abrirFunil ? [['a:vd-fun', 'Funil']] : []), ...(podeLeads() && LEG.abrirPrevisao65 ? [['a:vd-prev', 'Previsão']] : []), ...(LEG.abrirComissoes ? [['a:vd-com', 'Comissões']] : []), ...(LEG.abrirPlacar62 ? [['a:vd-plc', 'Placar do mês']] : []), ...(podeLeads() ? [['a:vd-reat', 'Reativações']] : [])],
    cli: () => [['a:cl-emp', 'Empresas'], ['a:cl-risco', 'Em risco'], ...(LEG.abrirEsfriando ? [['a:cl-esf', 'Esfriando']] : []), ['a:cl-ren', 'Renovações'], ...(podeFin() && LEG.abrirVencidas ? [['a:cl-vc', 'Cobranças vencidas']] : []), ...(W.desenharContratos ? [['ct', 'Contratos']] : [])],
    auto: () => [['a:au-reg', 'Regras'], ...(LEG.configuracoes ? [['a:au-cfg', 'Respostas e ajustes']] : []), ...(LEG.abrirBase ? [['a:au-base', 'Base de conhecimento']] : []), ...(LEG.abrirEquipe ? [['a:au-eq', 'Equipe']] : []), ...(typeof podeRq65 === 'function' && podeRq65() && LEG.abrirRq65 ? [['a:au-rq', 'Recrutamento']] : []), ...(dono() ? [['a:au-fila', 'Fila de envio']] : []), ['a:au-wa', 'WhatsApp'], ...(dono() ? [['a:au-hist', 'Histórico']] : [])],
    conv: () => []
  };
  const areaDe = v => v === 'inbox' || v === 'npay' ? 'conv' : v === 'kanban' ? 'vend' : v === 'ct' ? 'cli' : /^a:hoje/.test(v) ? 'hoje' : /^a:vd/.test(v) ? 'vend' : /^a:cl/.test(v) ? 'cli' : /^a:au/.test(v) ? 'auto' : 'conv';
  const minha = v => /^a:/.test(v);
  const ESTADO = { opt: {} };
  function ir(v, o) {
    const area = AREAS.find(a => a.k === v); if (area) v = area.k === 'vend' && LS.get('crmnx:ultVend', '') ? LS.get('crmnx:ultVend', 'kanban') : area.v;
    ESTADO.opt = o || {}; C.view = v; try { localStorage.setItem('crmnx:v', v); } catch (e) { self.__eng && __eng(e); }
    if (areaDe(v) === 'vend') LS.set('crmnx:ultVend', v);
    if ($('#mr') && $('#mr').innerHTML) fechar(); fecharGaveta(); desenhar();
  }
  W.crmIr = ir;
  /* as funções antigas passam a abrir a área certa */
  const ROTA = { abrirRetornos: 'a:hoje-rt', abrirFunil: 'a:vd-fun', abrirPrevisao65: 'a:vd-prev', abrirComissoes: 'a:vd-com', abrirPlacar62: 'a:vd-plc', abrirEsfriando: 'a:cl-esf', abrirVencidas: 'a:cl-vc', abrirBase: 'a:au-base', abrirEquipe: 'a:au-eq', abrirRq65: 'a:au-rq' };
  Object.entries(ROTA).forEach(([n, v]) => { if (LEG[n]) W[n] = function () { ir(v); }; });
  if (LEG.configuracoes) W.configuracoes = function (aba) { ir('a:au-cfg', { aba }); };
  if (LEG.conectarWhats) W.conectarWhats = function () { if (!dono()) return LEG.conectarWhats(); ir('a:au-wa'); };
  if (LEG.abrirFicha) W.abrirFicha = function (i, t) { abrirGaveta('Ficha do cliente', el => { telaAntiga(el, () => LEG.abrirFicha(i, t)); extrasFicha(el, (t || (i && fx(tenantDe, i))) || null); }); };

  /* ---------------- painel lateral (detalhes) ---------------- */
  function abrirGaveta(titulo, pintar) {
    let g = $('#ar-gv'); if (!g) { g = D.createElement('aside'); g.id = 'ar-gv'; g.className = 'ar-gv'; g.setAttribute('role', 'complementary'); D.body.appendChild(g); }
    g.innerHTML = `<div class="ar-gv-h"><b>${esc(titulo)}</b><span class="sp"></span><button class="ib" id="ar-gv-x" title="Fechar (Esc)" aria-label="Fechar">${I('x')}</button></div><div class="ar-gv-b" id="ar-gv-b"></div>`;
    g.classList.add('on'); $('#ar-gv-x', g).onclick = fecharGaveta; pintar($('#ar-gv-b', g));
  }
  function fecharGaveta() { const g = $('#ar-gv'); if (g) { g.classList.remove('on'); g.innerHTML = ''; } }
  W.crmGaveta = abrirGaveta;

  /* ---------------- casca: menu com 5 áreas ---------------- */
  const _des = desenhar;
  desenhar = function () {
    const v = C.view;
    if (v === 'inbox' || v === 'npay') { const r = _des.apply(this, arguments); marcarApp(); return r; }
    const area = areaDe(v);
    $('#root').innerHTML = `<div class="app arv"><nav class="nav" id="nav"></nav><main class="ar-m"><header class="ar-h" id="ar-h"></header><div class="ar-c" id="ar-c"></div></main></div>`;
    marcarApp(); desenharNav(); cabecalho(area, v);
    const c = $('#ar-c');
    if (v === 'kanban') { c.innerHTML = '<section class="kb" id="kb"></section>'; desenharKanban(); }
    else if (v === 'ct') { c.innerHTML = '<section class="ctw" id="ct"></section>'; if (W.desenharContratos) desenharContratos(); }
    else pagina(v, c);
  };
  function marcarApp() { const a = $('.app'); if (a) a.classList.add('ar'); D.documentElement.classList.toggle('ar-navc', !!LS.get('crmnx:navc', false)); }
  function cabecalho(area, v) {
    const h = $('#ar-h'); if (!h) return; const A = AREAS.find(a => a.k === area), abas = ABAS[area]();
    h.innerHTML = `<div class="ar-t"><h1>${esc(A.n)}</h1><span>${esc(A.d)}</span></div>${abas.length > 1 ? `<div class="ar-abas" role="tablist">${abas.map(([k, n]) => `<button role="tab" data-arv="${esc(k)}" class="${k === v ? 'on' : ''}" aria-selected="${k === v}">${esc(n)}</button>`).join('')}</div>` : ''}<span class="sp"></span><div class="ar-ha" id="ar-ha"></div>`;
    $$('[data-arv]', h).forEach(b => b.onclick = () => ir(b.dataset.arv));
  }
  const _dn = desenharNav;
  desenharNav = function () {
    const r = _dn.apply(this, arguments);
    try { menu(); } catch (e) { self.__eng && __eng(e); }
    try { avisoJuntos(); } catch (e) { self.__eng && __eng(e); }
    return r;
  };
  function contadores() {
    const l = itens(), ab = l.filter(aberto), sr = ab.filter(precisa), [nRt, atr] = typeof contaRetornos === 'function' ? contaRetornos() : [0, false];
    return { sr: sr.length, fora: sr.filter(foraPrazo).length, rt: nRt, rtAtr: atr, pa: ab.filter(paAtrasada).length, novos: podeLeads() ? (C.leads || []).filter(x => (x.status || 'novo') === 'novo').length : 0, risco: empresasEmRisco().length, npay: C.npayN || 0 };
  }
  function menu() {
    const el = $('#nav'); if (!el) return;
    const hold = D.createElement('div'); hold.id = 'nv-leg'; hold.hidden = true; while (el.firstChild) hold.appendChild(el.firstChild);
    const eu = hold.querySelector('.eu'), n = contadores(), area = areaDe(C.view), navc = !!LS.get('crmnx:navc', false);
    const badge = (v, red, tit) => v ? `<span class="n ${red ? 'r' : ''}" title="${esc(tit)}">${v}</span>` : '';
    const waOk = typeof webOn === 'function' && webOn();
    const nb = { hoje: badge(n.fora + n.rt + n.pa, n.fora || n.rtAtr || n.pa, `${n.fora} fora do prazo, ${n.rt} retornos hoje${n.pa ? `, ${n.pa} próximas ações atrasadas` : ''}`), conv: badge(n.sr + n.npay, n.sr + n.npay > 0, `${n.sr} sem resposta${n.npay ? `, ${n.npay} no Nexum Pay` : ''}`), vend: badge(n.novos, false, `${n.novos} leads novos sem contato`), cli: badge(n.risco, n.risco > 0, `${n.risco} empresa${n.risco === 1 ? '' : 's'} em risco`), auto: dono() && !waOk ? '<span class="dt" title="WhatsApp desconectado"></span>' : '' };
    el.classList.add('ar-nav');
    el.innerHTML = `<div class="brand"><img src="${LOGO}" alt="NEXUM"><span>CRM</span></div>
      <button class="ar-k" id="ar-k" title="Buscar conversa, cliente ou tela (Ctrl+K)">${I('busca')}<span>Buscar</span><kbd>Ctrl K</kbd></button>
      <div class="ar-areas">${AREAS.map((a, x) => `<button data-ara="${a.k}" class="${a.k === area ? 'on' : ''}" title="${esc(a.n)} (Alt+${x + 1})">${I(a.ic)}<span>${esc(a.n)}</span>${nb[a.k]}</button>`).join('')}</div>
      <span class="sp"></span>
      <div class="ar-pe">
        <button id="ar-not" title="Notificações no navegador">${I('sino')}<span>${notifTexto()}</span></button>
        <button id="ar-tema" title="Modo claro ou escuro">${I(temaEscuro() ? 'sol' : 'lua')}<span>${temaEscuro() ? 'Modo claro' : 'Modo escuro'}</span></button>
        <button id="ar-wa" title="${waOk ? 'WhatsApp conectado' : 'WhatsApp desconectado'}"><i class="dot" style="background:${waOk ? '#2BD576' : C.web && C.web.status === 'qr' ? '#F5B700' : '#8E8BA8'}"></i><span>${waOk ? 'WhatsApp conectado' : 'WhatsApp desconectado'}</span></button>
        <button id="ar-rec" title="${navc ? 'Abrir o menu' : 'Recolher o menu'}">${I(navc ? 'expandir' : 'recolher')}<span>Recolher menu</span></button>
      </div>`;
    if (eu) el.appendChild(eu); el.appendChild(hold);
    $$('[data-ara]', el).forEach(b => b.onclick = () => { const a = b.dataset.ara; if (a === 'conv' && !/^(inbox|npay)$/.test(C.view)) ir(C.f.canal === 'npay' ? 'npay' : 'inbox'); else if (a !== area) ir(a); });
    $('#ar-k', el).onclick = paleta; $('#ar-tema', el).onclick = () => { trocarTema(); desenharNav(); };
    $('#ar-rec', el).onclick = () => { LS.set('crmnx:navc', !LS.get('crmnx:navc', false)); marcarApp(); desenharNav(); };
    $('#ar-wa', el).onclick = () => W.conectarWhats ? conectarWhats() : null;
    $('#ar-not', el).onclick = pedirNotificacao;
  }
  const notifTexto = () => !('Notification' in W) ? 'Sem notificações' : Notification.permission === 'granted' ? 'Notificações ligadas' : Notification.permission === 'denied' ? 'Notificações bloqueadas' : 'Ligar notificações';
  function pedirNotificacao() {
    if (!('Notification' in W)) return toast('Este navegador não mostra notificações.', true);
    if (Notification.permission === 'granted') { try { new Notification('CRM NEXUM', { body: 'As notificações estão ligadas neste navegador.' }); } catch (e) { self.__eng && __eng(e); } return toast('As notificações já estão ligadas.'); }
    if (Notification.permission === 'denied') return toast('O navegador bloqueou as notificações deste site. Libere no cadeado ao lado do endereço.', true);
    Notification.requestPermission().then(() => desenharNav()).catch(nada);
  }
  /* tema claro e escuro */
  const temaEscuro = () => D.documentElement.classList.contains('ar-esc');
  function trocarTema(forcar) { const e = forcar != null ? forcar : !temaEscuro(); D.documentElement.classList.toggle('ar-esc', e); LS.set('crmnx:tema', e ? 'escuro' : 'claro'); }
  trocarTema(LS.get('crmnx:tema', 'claro') === 'escuro');

  /* atualização das páginas desta área quando os dados mudam */
  const _mu = mudou;
  mudou = function () {
    const v = C.view;
    if (minha(v)) { C.view = 'npay'; try { return _mu.apply(this, arguments); } finally { C.view = v; fx(desenharNav); pedirPagina(); } }
    const r = _mu.apply(this, arguments); return r;
  };
  let tPag = 0;
  function pedirPagina() { clearTimeout(tPag); tPag = setTimeout(() => { const v = C.view, c = $('#ar-c'); if (!c || !minha(v)) return; if (['a:hoje', 'a:cl-emp', 'a:cl-risco', 'a:cl-ren', 'a:vd-reat', ...EXT.vivas].includes(v)) fx(pagina, v, c, true); }, 500); }

  /* ---------------- páginas ---------------- */
  function pagina(v, c, refresco) {
    ouvirCfg();
    const ha = $('#ar-ha'); if (ha && !refresco) ha.innerHTML = '';
    switch (v) {
      case 'a:hoje': return paginaHoje(c);
      case 'a:hoje-rt': if (!refresco) { c.innerHTML = '<div class="ar-pg"><div class="ar-card ar-pad" style="max-width:860px"><div id="rt-lista"></div></div></div>'; fx(pintarRetornos); } return;
      case 'a:hoje-tr': return legado(c, () => W.crmAbrirTempos(30));
      case 'a:vd-fun': return legado(c, LEG.abrirFunil);
      case 'a:vd-prev': return legado(c, LEG.abrirPrevisao65);
      case 'a:vd-com': return legado(c, LEG.abrirComissoes);
      case 'a:vd-plc': return legado(c, LEG.abrirPlacar62);
      case 'a:vd-reat': return paginaReativar(c);
      case 'a:cl-emp': case 'a:cl-risco': case 'a:cl-ren': return paginaClientes(c, v, refresco);
      case 'a:cl-esf': return legado(c, LEG.abrirEsfriando);
      case 'a:cl-vc': return legado(c, LEG.abrirVencidas);
      case 'a:au-reg': return paginaRegras(c, refresco);
      case 'a:au-cfg': return legado(c, () => LEG.configuracoes(ESTADO.opt.aba));
      case 'a:au-base': return legado(c, LEG.abrirBase);
      case 'a:au-eq': return legado(c, LEG.abrirEquipe);
      case 'a:au-rq': return legado(c, LEG.abrirRq65);
      case 'a:au-fila': return paginaFila(c);
      case 'a:au-wa': return dono() ? legado(c, LEG.conectarWhats) : (c.innerHTML = `<div class="ar-pg"><div class="ar-card ar-pad">${typeof webOn === 'function' && webOn() ? `WhatsApp conectado: ${esc(fmtTel(C.web.numero))}` : 'O WhatsApp está desconectado. Só a proprietária conecta o número.'}</div></div>`);
      case 'a:au-hist': return paginaHistorico(c);
      default: if (EXT.PAG[v]) return fx(EXT.PAG[v], c, refresco); C.view = 'a:hoje'; return paginaHoje(c);
    }
  }
  function legado(c, f) { if (!f) { c.innerHTML = '<div class="ar-pg"><div class="ar-vazio">Esta tela não está disponível para o seu acesso.</div></div>'; return; } c.innerHTML = '<div class="ar-pg"><div class="ar-leg" id="ar-leg"></div></div>'; telaAntiga($('#ar-leg'), f); }
  const kpi = (n, rot, sub, alvo, tom) => `<button class="ar-kpi ${tom || ''}" data-kpi="${esc(alvo)}"><b>${n}</b><span>${esc(rot)}</span>${sub ? `<small>${esc(sub)}</small>` : ''}</button>`;
  const slaPill = i => { if (!precisa(i)) return ''; const e = espera(i), s = slaMin(); return e >= s ? `<span class="pill ar-sla bad" title="Prazo de resposta: ${s} min">${I('relogio')}Atrasado ${minFmt(e - s)}</span>` : `<span class="pill ar-sla ${e >= s * .7 ? 'warn' : 'ok'}" title="Prazo de resposta: ${s} min">${I('relogio')}Responder em ${minFmt(s - e)}</span>`; };

  /* ---------- HOJE ---------- */
  function paginaHoje(c) {
    const l = itens(), ab = l.filter(aberto), sr = ab.filter(precisa).sort((a, b) => espera(b) - espera(a)), n = contadores();
    const ag = new Date(), fimDia = new Date(); fimDia.setHours(23, 59, 59, 999);
    const rts = (typeof pendentes === 'function' ? pendentes() : []).filter(r => new Date(r.quando) <= fimDia);
    const pas = ab.filter(i => { const p = prox(i); return p && new Date(p.quando) <= fimDia; }).sort((a, b) => String(prox(a).quando).localeCompare(String(prox(b).quando)));
    const ren = renovacoes(30), vc = podeFin() && typeof vencidas === 'function' ? vencidas() : [], reat = reativacoes();
    const hoje = hojeISO(), ms = membros(), eqs = (dono() ? ms : ms.filter(m => m.email === C.user.email)).map(m => { const meus = ab.filter(i => i.atendenteEmail === m.email); return { ...m, ab: meus.length, sr: meus.filter(precisa).length, fora: meus.filter(foraPrazo).length, fim: l.filter(i => i.atendenteEmail === m.email && i.etapa === 'fim' && String(i.em).slice(0, 10) === hoje).length }; });
    const semDono = ab.filter(i => !i.atendenteEmail);
    const placar = typeof placar62 === 'function' ? fx(placar62) || [] : [];
    const pc = i => `<div class="ar-li" data-key="${esc(i.key)}" role="button" tabindex="0">${cartaoAv(i, 32)}<div class="ar-li-t"><b>${esc(i.nome)}</b><span>${esc(String(i.ultima || '').replace(/\*/g, '').slice(0, 90))}</span></div><div class="ar-li-d">${slaPill(i)}<small>${esc(i.fila ? FILAS[i.fila].nome : 'Triagem')}</small></div></div>`;
    c.innerHTML = `<div class="ar-pg">
      <div class="ar-kpis">${kpi(n.sr, 'Sem resposta', `${n.fora} fora do prazo de ${slaMin()} min`, 'conv:semresp', n.fora ? 'bad' : n.sr ? 'warn' : '')}${kpi(n.rt, 'Retornos para hoje', n.rtAtr ? 'tem retorno atrasado' : 'na sua agenda', 'a:hoje-rt', n.rtAtr ? 'bad' : '')}${PROXIMA_ACAO ? kpi(n.pa, 'Próximas ações atrasadas', 'atendimentos parados', 'conv:pa', n.pa ? 'warn' : '') : ''}${podeLeads() ? kpi(n.novos, 'Leads sem contato', 'chegaram pelo site', 'kanban', '') : ''}${kpi(ren.length, 'Renovações em 30 dias', 'licenças vencendo', 'a:cl-ren', ren.length ? 'warn' : '')}${podeFin() ? kpi(vc.length, 'Cobranças vencidas', 'para cobrar', 'a:cl-vc', vc.length ? 'bad' : '') : ''}</div>
      <div class="ar-g3">
        <section class="ar-card"><h3>${I('chatl')}Para responder agora<span>${sr.length}</span></h3><div class="ar-lis">${sr.length ? sr.slice(0, 10).map(pc).join('') : '<div class="ar-vazio">Ninguém esperando resposta.</div>'}</div>${sr.length > 10 ? `<button class="btn ghost sm" data-kpi="conv:semresp">Ver todas (${sr.length})</button>` : ''}
          ${semDono.length ? `<h3 style="margin-top:14px">${I('assumir')}Sem responsável<span>${semDono.length}</span></h3><div class="ar-lis">${semDono.slice(0, 5).map(pc).join('')}</div>` : ''}</section>
        <section class="ar-card"><h3>${I('calendario')}Agenda de hoje<span>${rts.length + pas.length}</span></h3>
          <div id="ar-rt">${rts.length ? rts.map(cartaoRetorno).join('') : '<div class="ar-vazio">Nenhum retorno para hoje.</div>'}</div>
          ${pas.length ? `<h4 class="rt-g">Próximas ações de hoje</h4><div class="ar-lis">${pas.map(i => { const p = prox(i), at = new Date(p.quando) < ag; return `<div class="ar-li" data-key="${esc(i.key)}" role="button" tabindex="0">${cartaoAv(i, 32)}<div class="ar-li-t"><b>${esc(i.nome)}</b><span>${esc(p.nota)}</span></div><div class="ar-li-d"><span class="pill ${at ? 'risco' : ''}">${at ? 'Atrasada ' : ''}${new Date(p.quando).toLocaleTimeString('pt-BR').slice(0, 5)}</span></div></div>`; }).join('')}</div>` : ''}
          ${reat.length ? `<h4 class="rt-g">Leads para reativar<span>${reat.length}</span></h4><div class="ar-lis">${reat.slice(0, 5).map(x => `<div class="ar-li" data-reat="${esc(x.id)}" role="button" tabindex="0"><div class="av" style="background:${cor(x.nome)};width:32px;height:32px;font-size:12px">${esc(ini(x.nome))}</div><div class="ar-li-t"><b>${esc(x.nome)}</b><span>Perdido: ${esc(x.motivoPerda || 'sem motivo')}</span></div><div class="ar-li-d"><small>${fd(x.reativarEm)}</small></div></div>`).join('')}</div>` : ''}</section>
        <section class="ar-card"><h3>${I('grupo')}${dono() ? 'Equipe agora' : 'Meu dia'}</h3>
          <table class="ar-tb ar-tb-s"><thead><tr><th>Atendente</th><th class="n" title="Conversas abertas com a pessoa">Abertos</th><th class="n" title="Esperando resposta">Sem resp.</th><th class="n" title="Passaram do prazo de resposta">Atrasados</th><th class="n" title="Finalizados hoje">Feitos hoje</th></tr></thead><tbody>${eqs.map(m => `<tr data-at="${esc(m.email)}" role="button" tabindex="0" title="Ver as conversas de ${esc(m.nome)}"><td><i class="ar-st" style="background:${PRES[m.st] ? PRES[m.st][1] : '#94A3B8'}"></i><b>${esc(m.nome)}</b><small>${esc(PAPEL_NOME[m.papel] || '')}</small></td><td class="n">${m.ab}</td><td class="n ${m.sr ? 'warn' : ''}">${m.sr}</td><td class="n ${m.fora ? 'bad' : ''}">${m.fora}</td><td class="n ok">${m.fim}</td></tr>`).join('')}${dono() && semDono.length ? `<tr data-at="-" role="button" tabindex="0"><td><i class="ar-st" style="background:#94A3B8"></i><b>Sem responsável</b></td><td class="n">${semDono.length}</td><td class="n">${semDono.filter(precisa).length}</td><td class="n">${semDono.filter(foraPrazo).length}</td><td class="n">—</td></tr>` : ''}</tbody></table>
          <h3 style="margin-top:16px">${I('estrela')}Metas do mês</h3>
          ${placar.length ? `<div class="ar-plc">${placar.slice(0, 5).map((p, x) => `<div><span>${x + 1}</span><b>${esc(p.nome)}</b><em>${p.n} venda${p.n === 1 ? '' : 's'}</em></div>`).join('')}</div>` : '<div class="ar-vazio" style="padding:10px 0">Nenhuma venda fechada no mês ainda.</div>'}
          <div class="row" style="margin-top:10px;gap:6px;flex-wrap:wrap">${LEG.abrirPlacar62 ? '<button class="btn sec sm" data-kpi="a:vd-plc">Placar completo</button>' : ''}${LEG.abrirComissoes ? '<button class="btn sec sm" data-kpi="a:vd-com">Comissões</button>' : ''}<a class="btn sec sm" href="https://adm.nexumdp.com.br/nex.html" target="_blank" rel="noopener">${I('estrela')}NEX: minhas metas</a></div></section>
      </div></div>`;
    EXT.hoje.forEach(f => fx(f, c));
    ligarListas(c);
    $$('[data-rt]', c).forEach(x => $$('[data-rta]', x).forEach(b => b.onclick = () => fx(mexerRetorno, x.dataset.rt, b.dataset.rta)));
    $$('[data-at]', c).forEach(r => { const go = () => { C.f = { ...C.f, at: r.dataset.at, etapa: 'abertos', fila: 'todas', canal: 'todos', meus: false, risco: false, sla: false, pa: false }; salvarF(); ir('inbox'); }; r.onclick = go; r.onkeydown = e => { if (e.key === 'Enter') go(); }; });
    $$('[data-reat]', c).forEach(r => r.onclick = () => ir('a:vd-reat'));
  }
  function ligarListas(c) {
    $$('[data-key]', c).forEach(d => { const go = () => abrir(d.dataset.key); d.onclick = go; d.onkeydown = e => { if (e.key === 'Enter') go(); }; });
    $$('[data-kpi]', c).forEach(b => b.onclick = () => irKpi(b.dataset.kpi));
  }
  function irKpi(k) {
    if (k.startsWith('conv:')) { const t = k.slice(5); C.f = { ...C.f, fila: 'todas', canal: C.f.canal === 'npay' ? 'todos' : C.f.canal, meus: false, risco: false, at: '', sla: false, pa: false, etapa: 'abertos' }; if (t === 'semresp') C.f.etapa = 'semresp'; if (t === 'pa') C.f.pa = true; if (t === 'sla') { C.f.etapa = 'semresp'; C.f.sla = true; } salvarF(); return ir('inbox'); }
    ir(k);
  }
  const renovacoes = dias => { const h = hojeISO(), lim = new Date(Date.now() + dias * 864e5).toISOString().slice(0, 10); return (C.tenants || []).filter(t => t.expira && t.expira >= h && t.expira <= lim && !t.bloqueado).sort((a, b) => a.expira.localeCompare(b.expira)); };
  const reativacoes = () => (C.leads || []).filter(l => l.status === 'perdido' && l.reativarEm && l.reativarEm <= hojeISO()).sort((a, b) => String(a.reativarEm).localeCompare(b.reativarEm));

  /* ---------- CONVERSAS: filas e canais viram filtros ---------- */
  const _dl = desenharLista;
  desenharLista = function () {
    const r = _dl.apply(this, arguments);
    try { filtrosConversa(); } catch (e) { self.__eng && __eng(e); }
    return r;
  };
  function contagem(fn) { const ab = itens().filter(aberto).filter(fn); return [ab.length, ab.filter(precisa).length]; }
  const rotN = (nome, [n, r]) => `${nome} · ${n} aberto${n === 1 ? '' : 's'}${r ? `, ${r} sem resposta` : ''}`;
  function filtrosConversa(npay) {
    const el = npay ? $('#np') : $('#lst'); if (!el) return; const h = npay ? $('.np-l', el) : $('.lst-h', el); if (!h || h.querySelector('.ar-fl')) return;
    const f = C.f, canais = [['todos', 'Todos os canais'], ...Object.entries(CANAIS).filter(([k]) => (k !== 'sistema' || podeSup()) && (k !== 'lead' || podeLeads())).map(([k, [n]]) => [k, n]), ...(podeNpay() ? [['npay', 'Nexum Pay']] : [])];
    const filas = [['todas', rotN('Todas as filas', contagem(() => true))], ['triagem', rotN('Triagem', contagem(i => !i.fila))], ...filasMinhas().map(k => [k, rotN(FILAS[k].nome, contagem(i => i.fila === k))])];
    const ats = dono() ? [['', 'Todos os responsáveis'], ['-', 'Sem responsável'], ...membros().map(m => [m.email, m.nome])] : null;
    const vis = LS.get('crmnx:visoes', []), ord = LS.get('crmnx:ord', 'prio');
    const nR = itens().filter(aberto).filter(i => fx(riscoDe, i) && riscoDe(i).length).length, nF = itens().filter(foraPrazo).length;
    const box = D.createElement('div'); box.className = 'ar-fl';
    box.innerHTML = `<label class="ar-sel" title="Fila">${I('camadas')}<select id="ar-ffila" aria-label="Fila">${opts(filas, f.fila)}</select></label><div class="ar-fl-r"><label class="ar-sel" title="Canal">${I('chatl')}<select id="ar-fcanal" aria-label="Canal">${opts(canais, npay ? 'npay' : f.canal)}</select></label>${!npay && ats ? `<label class="ar-sel" title="Responsável">${I('user')}<select id="ar-fat" aria-label="Responsável">${opts(ats, f.at || '')}</select></label>` : ''}</div>
      ${npay ? '' : `
      <div class="ar-chips"><button data-fc="meus" class="${f.meus ? 'on' : ''}">Meus</button><button data-fc="sla" class="${f.sla ? 'on' : ''}">Fora do prazo${nF ? ` <i>${nF}</i>` : ''}</button><button data-fc="risco" class="${f.risco ? 'on' : ''}">Em risco${nR ? ` <i>${nR}</i>` : ''}</button>${PROXIMA_ACAO ? `<button data-fc="pa" class="${f.pa ? 'on' : ''}">Ação atrasada</button>` : ''}</div>`}`;
    const ref = npay ? h.querySelector('h2') : h.querySelector('h2'); if (ref) ref.insertAdjacentElement('afterend', box); else h.prepend(box);
    const t = h.querySelector('h2'); if (t && !npay) { const sp = t.childNodes; for (const nd of sp) if (nd.nodeType === 3 && nd.textContent.trim()) { nd.textContent = 'Conversas'; break; }
      const nova = t.querySelector('#ls-nova'); if (nova) { nova.insertAdjacentHTML('beforebegin', `<button class="ar-ic ${ord === 'prio' ? 'on' : ''}" id="ar-ford" title="${ord === 'prio' ? 'Ordem: prioridade (prazo, valor e risco). Clique para mais recentes' : 'Ordem: mais recentes. Clique para prioridade'}">${I('ordenar')}</button><button class="ar-ic" id="ar-vis" title="Visões salvas">${I('salvar')}</button><button class="ar-ic ${LOTE.on ? 'on' : ''}" id="ar-lote" title="Selecionar várias (ações em lote)">${I('selecao')}</button><button class="ar-ic" id="ar-csv" title="Exportar a lista (CSV)">${I('baixar')}</button>`); } }
    $('#ar-ffila', box).onchange = e => { C.f.fila = e.target.value; if (C.f.canal === 'npay') C.f.canal = 'todos'; salvarF(); if (C.view !== 'inbox') ir('inbox'); else desenhar(); };
    $('#ar-fcanal', box).onchange = e => { const v = e.target.value; if (v === 'npay') { C.f.canal = 'npay'; salvarF(); return ir('npay'); } C.f.canal = v; salvarF(); if (C.view !== 'inbox') ir('inbox'); else desenhar(); };
    if (npay) return;
    const at = $('#ar-fat', box); if (at) at.onchange = e => { C.f.at = e.target.value; salvarF(); desenharLista(); };
    $('#ar-ford', h).onclick = () => { LS.set('crmnx:ord', ord === 'prio' ? 'rec' : 'prio'); desenharLista(); toast(ord === 'prio' ? 'Lista por mais recentes.' : 'Lista por prioridade: prazo, valor e risco.'); };
    $$('[data-fc]', box).forEach(b => b.onclick = () => { const k = b.dataset.fc; C.f[k] = !C.f[k]; if (k === 'sla' && C.f.sla) C.f.etapa = 'semresp'; salvarF(); desenharLista(); });
    $('#ar-vis', h).onclick = e => menuVisoes(e.currentTarget);
    $('#ar-lote', h).onclick = () => { LOTE.on = !LOTE.on; LOTE.sel.clear(); desenharLista(); };
    $('#ar-csv', h).onclick = () => csv('conversas', ['Nome', 'Empresa', 'Canal', 'Fila', 'Situação', 'Responsável', 'Esperando (min)', 'Última mensagem', 'Atualizado'], ordenar(filtrar(itens())).map(i => [i.nome, i.empresa, CANAIS[i.canal][0], i.fila ? FILAS[i.fila].nome : 'Triagem', (ETAPAS.find(x => x[0] === i.etapa) || ['', i.etapa])[1], i.atendente, precisa(i) ? espera(i) : '', String(i.ultima || '').replace(/\s+/g, ' ').slice(0, 200), i.em ? new Date(i.em).toLocaleString('pt-BR') : '']));
    /* ordem por prioridade, prazo e marcas de cada linha */
    const lb = $('.lst-b', el); if (!lb) return; const mapa = new Map(itens().map(i => [i.key, i]));
    const linhas = $$('.it[data-it]', lb);
    if (ord === 'prio') linhas.map(d => [d, prioridade(mapa.get(d.dataset.it) || {})]).sort((a, b) => b[1] - a[1]).forEach(([d]) => lb.appendChild(d));
    linhas.forEach(d => { const i = mapa.get(d.dataset.it); if (!i) return; const l3 = d.querySelector('.l3') || d.querySelector('.tx'); const s = slaPill(i); if (s && l3) { $$('.pill', l3).forEach(p => { if (/^Esperando /.test(p.textContent)) p.remove(); }); l3.insertAdjacentHTML('afterbegin', s); } if (i.botUltimo && l3) l3.insertAdjacentHTML('beforeend', '<span class="pill" title="O assistente respondeu, mas o pedido continua com a equipe">Assistente respondeu</span>');
      if (LOTE.on) { d.classList.add('ar-lt'); d.insertAdjacentHTML('afterbegin', `<input type="checkbox" class="ar-ck" aria-label="Selecionar ${esc(i.nome)}" ${LOTE.sel.has(i.key) ? 'checked' : ''}>`); const ck = d.querySelector('.ar-ck'); ck.onclick = e => { e.stopPropagation(); if (ck.checked) LOTE.sel.add(i.key); else LOTE.sel.delete(i.key); barraLote(); }; } });
    if (LOTE.on) barraLote();
  }
  /* visões salvas */
  function menuVisoes(btn) {
    const vis = LS.get('crmnx:visoes', []), d = popover(btn, `<div class="ar-pop-h">Visões salvas</div>${vis.length ? vis.map((v, x) => `<div class="ar-pop-i"><button data-vi="${x}">${I('funil')}${esc(v.nome)}</button><button class="ar-ic" data-vx="${x}" title="Apagar" aria-label="Apagar a visão ${esc(v.nome)}">${I('lixo')}</button></div>`).join('') : '<p class="hint" style="margin:4px 8px">Nenhuma visão salva.</p>'}<div class="ar-pop-s"></div><button class="ar-pop-b" id="ar-vsalvar">${I('mais')}Salvar os filtros atuais</button>`);
    $$('[data-vi]', d).forEach(b => b.onclick = () => { const v = vis[+b.dataset.vi]; d.remove(); C.f = { ...C.f, ...v.f, q: '' }; salvarF(); desenhar(); });
    $$('[data-vx]', d).forEach(b => b.onclick = () => { vis.splice(+b.dataset.vx, 1); LS.set('crmnx:visoes', vis); d.remove(); toast('Visão apagada.'); });
    $('#ar-vsalvar', d).onclick = async () => { d.remove(); const nome = W.nxPrompt ? await nxPrompt('Nome da visão', '', { titulo: 'Salvar visão' }) : prompt('Nome da visão'); if (!nome || !String(nome).trim()) return; const { q, ...f } = C.f; vis.push({ nome: String(nome).trim().slice(0, 40), f }); LS.set('crmnx:visoes', vis.slice(-12)); toast('Visão salva.'); };
  }
  /* ações em lote */
  const LOTE = { on: false, sel: new Set() };
  function barraLote() {
    let b = $('#ar-lb'); const lst = $('#lst'); if (!lst) return; if (!b) { b = D.createElement('div'); b.id = 'ar-lb'; b.className = 'ar-lb'; lst.appendChild(b); }
    const n = LOTE.sel.size;
    b.innerHTML = `<b>${n} selecionada${n === 1 ? '' : 's'}</b><span class="sp"></span><button class="btn sec sm" data-lt="todas">Todas</button><button class="btn sm" data-lt="assumir" ${n ? '' : 'disabled'}>${I('assumir')}Atribuir a mim</button><button class="btn sec sm" data-lt="etiqueta" ${n ? '' : 'disabled'}>${I('tag')}Etiqueta</button>${filasMinhas().length > 1 ? `<button class="btn sec sm" data-lt="fila" ${n ? '' : 'disabled'}>${I('camadas')}Fila</button>` : ''}`;
    $$('[data-lt]', b).forEach(x => x.onclick = () => acaoLote(x.dataset.lt, x));
  }
  async function acaoLote(a, btn) {
    if (a === 'todas') { $$('#lst .it[data-it]').forEach(d => LOTE.sel.add(d.dataset.it)); return desenharLista(); }
    const l = itens().filter(i => LOTE.sel.has(i.key)); if (!l.length) return;
    if (a === 'assumir') { if (!(await confirmar(`Atribuir ${l.length} conversa${l.length === 1 ? '' : 's'} a você?`))) return; btn.disabled = true; let ok = 0; for (const i of l) { try { await atualizar(i, { atendente: C.nome, atendenteEmail: C.user.email }); await registro(i, `${C.nome} assumiu o atendimento`); ok++; } catch (e) { self.__eng && __eng(e); } } toast(`${ok} conversa${ok === 1 ? '' : 's'} atribuída${ok === 1 ? '' : 's'} a você.`); }
    else if (a === 'etiqueta') { const t = W.nxPrompt ? await nxPrompt(`Etiqueta para ${l.length} conversa${l.length === 1 ? '' : 's'}`, '', { titulo: 'Adicionar etiqueta' }) : prompt('Etiqueta'); const v = String(t || '').trim().slice(0, 24); if (!v) return; let ok = 0; for (const i of l) { try { await atualizar(i, { etiquetas: [...new Set([...(i.tags || []), v])] }); ok++; } catch (e) { self.__eng && __eng(e); } } toast(`Etiqueta "${v}" em ${ok} conversa${ok === 1 ? '' : 's'}.`); }
    else if (a === 'fila') {
      const wa = l.filter(i => i.canal === 'wa'); if (!wa.length) return toast('A troca de fila em lote vale para conversas do WhatsApp.', true);
      const d = popover(btn, `<div class="ar-pop-h">Mover ${wa.length} conversa${wa.length === 1 ? '' : 's'} do WhatsApp para</div>${filasMinhas().map(k => `<button class="ar-pop-b" data-lf="${k}"><i class="dot" style="background:${FILAS[k].cor}"></i>${esc(FILAS[k].nome)}</button>`).join('')}<p class="hint" style="margin:6px 8px">O cliente não recebe aviso. O histórico vai junto.</p>`);
      $$('[data-lf]', d).forEach(b => b.onclick = async () => { d.remove(); const k = b.dataset.lf; let ok = 0; for (const i of wa) { try { await atualizar(i, { coluna: k, fila: k, etapa: 'fila', transferidoEm: agora() }); await registro(i, `Transferido para ${FILAS[k].nome} por ${C.nome} (em lote)`); ok++; } catch (e) { self.__eng && __eng(e); } } toast(`${ok} conversa${ok === 1 ? '' : 's'} movida${ok === 1 ? '' : 's'} para ${FILAS[k].nome}.`); });
      return;
    }
    LOTE.sel.clear(); desenharLista();
  }
  const confirmar = (msg, o) => W.nxConfirm ? nxConfirm(msg, o) : Promise.resolve(confirm(msg));
  function popover(btn, html) {
    $$('.ar-pop').forEach(x => x.remove());
    const r = btn.getBoundingClientRect(), d = D.createElement('div'); d.className = 'ar-pop'; d.setAttribute('role', 'menu'); d.innerHTML = html; D.body.appendChild(d);
    const w = d.offsetWidth, hgt = d.offsetHeight; d.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left)) + 'px'; d.style.top = (r.bottom + 6 + hgt > innerHeight ? Math.max(8, r.top - hgt - 6) : r.bottom + 6) + 'px';
    const fora = e => { if (!d.contains(e.target) && e.target !== btn && !btn.contains(e.target)) { d.remove(); D.removeEventListener('mousedown', fora, true); } };
    setTimeout(() => D.addEventListener('mousedown', fora, true), 0); return d;
  }
  /* Nexum Pay como canal dentro de Conversas */
  if (typeof desenharNpay === 'function') { const _np = desenharNpay; desenharNpay = async function () { const p = _np.apply(this, arguments); try { filtrosConversa(true); } catch (e) { self.__eng && __eng(e); } try { await p; } catch (e) { self.__eng && __eng(e); } try { filtrosConversa(true); } catch (e) { self.__eng && __eng(e); } return p; }; }

  /* compositor: menos botões à vista, o resto no "Mais" */
  const _dc = desenharComposer;
  desenharComposer = function () {
    const r = _dc.apply(this, arguments);
    try { compositor(); } catch (e) { self.__eng && __eng(e); }
    return r;
  };
  function compositor() {
    const t = $('#cp .cp-t'); if (!t || t.querySelector('#ar-mais')) return;
    const fica = x => x.querySelector('#cp-r') || ['cp-ia', 'cp-ax', 'cp-n'].includes(x.id) || x.matches('input,.sp');
    const vao = [...t.children].filter(x => !fica(x) && (x.matches('.ferr,button,label')));
    if (!vao.length) return;
    const caixa = D.createElement('div'); caixa.className = 'ar-mais-c'; caixa.hidden = true; vao.forEach(x => caixa.appendChild(x));
    const b = D.createElement('button'); b.type = 'button'; b.className = 'ferr'; b.id = 'ar-mais'; b.innerHTML = `${I('maisv')}Mais`; b.title = 'Mais ferramentas: links, cobrança, resumo, proposta e outras'; b.setAttribute('aria-label', 'Mais ferramentas'); b.setAttribute('aria-haspopup', 'menu');
    const sp = t.querySelector('.sp'); if (sp) t.insertBefore(b, sp); else t.appendChild(b); t.appendChild(caixa);
    b.onclick = () => { const aberto = !caixa.hidden; caixa.hidden = aberto; b.classList.toggle('on', !aberto); };
    D.addEventListener('mousedown', function fora(e) { if (!caixa.isConnected) return D.removeEventListener('mousedown', fora, true); if (!caixa.contains(e.target) && !b.contains(e.target)) { caixa.hidden = true; b.classList.remove('on'); } }, true);
    caixa.addEventListener('click', e => { if (e.target.closest('button') && !e.target.closest('label')) { caixa.hidden = true; b.classList.remove('on'); } });
    /* IA: tom da resposta e próxima ação */
    const ia = $('#cp-ia', t); if (ia) { ia.onclick = e => { e.preventDefault(); menuIA(ia); }; }
  }
  let TOM = '';
  const TONS = [['', 'Cordial (padrão)'], ['formal e respeitoso', 'Formal'], ['curto e direto, no máximo duas frases', 'Curto e direto'], ['empático e acolhedor, reconhecendo o incômodo do cliente', 'Empático'], ['animado e comercial, convidando a fechar', 'Comercial']];
  if (typeof groq === 'function') { const _g = groq; groq = function (messages, max) { try { if (TOM && Array.isArray(messages) && messages[0] && messages[0].role === 'system') messages = [{ ...messages[0], content: messages[0].content + `\n\nTom da resposta pedido pela equipe: ${TOM}.` }, ...messages.slice(1)]; } catch (e) { self.__eng && __eng(e); } return _g.call(this, messages, max); }; }
  function menuIA(btn) {
    const i = atual(); if (!i) return; const tom = LS.get('crmnx:tom', '');
    const d = popover(btn, `<div class="ar-pop-h">Inteligência artificial</div><div class="ar-pop-f"><label for="ar-tom">Tom da resposta</label><select class="inp" id="ar-tom">${opts(TONS, tom)}</select></div><button class="ar-pop-b" id="ar-ia-r">${I('ia')}Sugerir resposta</button>${PROXIMA_ACAO ? `<button class="ar-pop-b" id="ar-ia-p">${I('calendario')}Sugerir a próxima ação</button>` : ''}<p class="hint" style="margin:6px 8px 2px">A IA só sugere: revise antes de enviar ou salvar.</p>`);
    $('#ar-tom', d).onchange = e => LS.set('crmnx:tom', e.target.value);
    $('#ar-ia-r', d).onclick = () => { const v = $('#ar-tom', d).value; LS.set('crmnx:tom', v); d.remove(); TOM = v; try { const p = sugerirIA(i, btn); TOM = ''; if (p && p.then) p.then(() => { btn.innerHTML = I('ia') + 'Sugerir com IA'; }); } catch (e) { TOM = ''; self.__eng && __eng(e); } };
    if ($('#ar-ia-p', d)) $('#ar-ia-p', d).onclick = () => { d.remove(); proximaIA(i, btn); };
  }
  async function proximaIA(i, btn) {
    const l = typeof linhasConversa === 'function' ? fx(linhasConversa, i, 14) : ''; const txt = Array.isArray(l) ? l.join('\n') : String(l || ''); if (!txt.trim()) return toast('Ainda não há mensagens para a IA ler.', true);
    btn.disabled = true; const ant = btn.innerHTML; btn.innerHTML = I('ia') + 'Pensando…';
    try {
      const r = await groq([{ role: 'system', content: 'Você ajuda a equipe comercial e de suporte da NEXUM a decidir o próximo passo de um atendimento. Leia a conversa e responda só com JSON no formato {"acao":"frase curta no infinitivo dizendo o que a equipe deve fazer","dias":número de dias úteis até fazer (0 a 10)}. Português do Brasil. Não invente fatos.' }, { role: 'user', content: txt.slice(-6000) }], 160);
      const m = /\{[\s\S]*\}/.exec(r || ''); const j = m ? JSON.parse(m[0]) : null; if (!j || !j.acao) throw new Error('A IA não respondeu.');
      if (typeof W.crmPedirProxima !== 'function') { toast('Próxima ação sugerida: ' + j.acao); return; }
      W.crmPedirProxima(i, false);
      setTimeout(() => { const n = $('#pa-n'), q = $('#pa-q'); if (n) { n.value = String(j.acao).slice(0, 300); n.dispatchEvent(new Event('input', { bubbles: true })); } if (q) { const d = new Date(); let k = Math.max(0, Math.min(10, +j.dias || 1)); while (k > 0) { d.setDate(d.getDate() + 1); if (d.getDay() !== 0 && d.getDay() !== 6) k--; } if (+j.dias === 0) d.setHours(d.getHours() + 2, 0, 0, 0); else d.setHours(10, 0, 0, 0); q.value = new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 16); } toast('Próxima ação sugerida pela IA: revise e salve.'); }, 60);
    } catch (e) { toast('Não foi possível sugerir: ' + (e.message || e), true); }
    btn.disabled = false; btn.innerHTML = ant;
  }

  /* dois atendentes na mesma conversa */
  if (typeof batePresenca === 'function') {
    batePresenca = async function (st) {
      if (!C.user) return; if (st) { C.meuStatus = st; try { localStorage.setItem('crmnx:st', st); } catch (e) { self.__eng && __eng(e); } }
      try { await FB.db.doc('plataforma/presenca').set({ [C.uid]: { nome: C.nome, email: C.user.email, papel: C.papel, status: C.meuStatus, vivoEm: agora(), vendo: C.view === 'inbox' ? (C.sel || '') : '', vendoEm: agora() } }, { merge: true }); } catch (e) { self.__eng && __eng(e); }
    };
  }
  { const _ab = abrir; abrir = function (key) { fecharGaveta(); const r = _ab.apply(this, arguments); clearTimeout(abrir.__t); abrir.__t = setTimeout(() => fx(batePresenca), 600); return r; }; }
  function avisoJuntos() {
    const h = $('#ch-h'), ch = $('#ch'); if (!ch) return; let b = $('#ar-jt');
    const outros = C.sel && C.view === 'inbox' ? Object.entries(C.pres || {}).filter(([uid, p]) => uid !== C.uid && p && p.vendo === C.sel && p.vivoEm && Date.now() - Date.parse(p.vivoEm) < 3 * 60e3).map(([, p]) => p.nome || p.email) : [];
    if (!outros.length || !h) { if (b) b.remove(); return; }
    if (!b) { b = D.createElement('div'); b.id = 'ar-jt'; b.className = 'ar-jt'; h.insertAdjacentElement('afterend', b); }
    b.innerHTML = `${I('grupo')}<span><b>${esc(outros.join(', '))}</b> também ${outros.length > 1 ? 'estão' : 'está'} nesta conversa agora. Combine antes de responder para o cliente não receber duas respostas.</span>`;
  }
  if (typeof desenharChatTopo === 'function') { const _ct = desenharChatTopo; desenharChatTopo = function () { const r = _ct.apply(this, arguments); fx(avisoJuntos); return r; }; }

  /* prazo de resposta: aviso e escalonamento */
  const avisados = new Set(); let slaPrimeira = true;
  setInterval(() => {
    try {
      if (!C.user || C.meuStatus === 'ausente') return; const s = slaMin(), quieto = slaPrimeira; slaPrimeira = false;
      itens().filter(foraPrazo).forEach(i => {
        const e = espera(i), nivel = e >= s * 2 ? 2 : 1, k = i.key + '|' + (i.clienteDesde || i.em) + '|' + nivel; if (avisados.has(k)) return;
        const meu = i.atendenteEmail === C.user.email, livre = !i.atendenteEmail && (dono() || !i.fila || filasMinhas().includes(i.fila));
        if (!(meu || livre || (nivel === 2 && dono()))) return; avisados.add(k); if (quieto) return;
        if (D.visibilityState === 'visible') toast(`${nivel === 2 ? 'Escalonado' : 'Fora do prazo'}: ${i.nome} espera há ${minFmt(e)}`, nivel === 2);
        try { if ('Notification' in W && Notification.permission === 'granted' && D.hidden) new Notification(nivel === 2 ? 'Atendimento escalonado' : 'Passou do prazo de resposta', { body: `${i.nome}: esperando há ${minFmt(e)}`, tag: 'sla-' + i.key }); } catch (er) { self.__eng && __eng(er); }
      });
    } catch (e) { self.__eng && __eng(e); }
  }, 60000);

  /* ---------- VENDAS: pipeline com filtros comuns e cartões completos ---------- */
  const VF = () => ({ fila: podeLeads() ? 'vendas' : 'todas', canal: 'todos', etapa: 'abertos', meus: false, risco: false, at: '', sla: false, pa: false, ...LS.get('crmnx:vf', {}) });
  const _dk = desenharKanban;
  desenharKanban = function () {
    const f0 = C.f, v = VF(); C.f = Object.assign({}, f0, v, { q: f0.q });
    try { _dk.apply(this, arguments); } finally { C.f = f0; }
    try { kanbanNovo(v); } catch (e) { self.__eng && __eng(e); }
  };
  function kanbanNovo(v) {
    const el = $('#kb'); if (!el) return; const top = $('.kb-top', el), mapa = new Map(itens().map(i => [i.key, i]));
    if (top) {
      const h2 = top.querySelector('h2'); if (h2) h2.remove(); const mm = top.querySelector('.menu-m'); if (mm) mm.remove();
      const fl = D.createElement('div'); fl.className = 'ar-kf';
      const ats = dono() ? [['', 'Todos os responsáveis'], ['-', 'Sem responsável'], ...membros().map(m => [m.email, m.nome])] : null;
      fl.innerHTML = `<label class="ar-sel">${I('camadas')}<select data-vf="fila" aria-label="Fila">${opts([['todas', 'Todas as filas'], ...filasMinhas().map(k => [k, FILAS[k].nome])], v.fila)}</select></label><label class="ar-sel">${I('chatl')}<select data-vf="canal" aria-label="Canal">${opts([['todos', 'Todos os canais'], ...Object.entries(CANAIS).filter(([k]) => (k !== 'sistema' || podeSup()) && (k !== 'lead' || podeLeads())).map(([k, [n]]) => [k, n])], v.canal)}</select></label>${ats ? `<label class="ar-sel">${I('user')}<select data-vf="at" aria-label="Responsável">${opts(ats, v.at)}</select></label>` : ''}<button class="ar-chip ${v.meus ? 'on' : ''}" data-vt="meus">${I('assumir')}Só meus</button><button class="ar-ic" id="ar-kcsv" title="Exportar o pipeline (CSV)">${I('baixar')}</button>`;
      top.prepend(fl);
      $$('[data-vf]', fl).forEach(s => s.onchange = () => { LS.set('crmnx:vf', { ...LS.get('crmnx:vf', {}), [s.dataset.vf]: s.value }); desenharKanban(); });
      $$('[data-vt]', fl).forEach(b => b.onclick = () => { const k = b.dataset.vt; LS.set('crmnx:vf', { ...LS.get('crmnx:vf', {}), [k]: !VF()[k] }); desenharKanban(); });
      $('#ar-kcsv', fl).onclick = () => csv('pipeline', ['Nome', 'Empresa', 'Etapa', 'Fila', 'Responsável', 'Valor mensal', 'Idade (dias)', 'Pontuação', 'Próxima ação', 'Quando'], $$('.kc[data-kc]', el).map(d => mapa.get(d.dataset.kc)).filter(Boolean).map(i => { const t = tempDe(i), p = prox(i); return [i.nome, i.empresa, (ETAPAS.find(x => x[0] === i.etapa) || ['', i.etapa])[1], i.fila ? FILAS[i.fila].nome : 'Triagem', i.atendente, valorDe(i), idadeDias(i), t ? t.p : '', p ? p.nota : '', p ? new Date(p.quando).toLocaleString('pt-BR') : '']; }));
    }
    $$('.col', el).forEach(col => {
      let soma = 0; $$('.kc[data-kc]', col).forEach(d => {
        const i = mapa.get(d.dataset.kc); if (!i) return; const val = valorDe(i), t = tempDe(i), p = prox(i), id = idadeDias(i); soma += val;
        const pa = aberto(i) && i.etapa !== 'novo' ? (p ? `<span class="${new Date(p.quando) < new Date() ? 'bad' : ''}" title="${esc(p.nota)}">${I('calendario')}${esc(p.nota.slice(0, 40))}${p.nota.length > 40 ? '…' : ''} · ${dataHora(p.quando)}</span>` : PROXIMA_ACAO ? `<span class="warn">${I('calendario')}Sem próxima ação</span>` : '') : '';
        d.insertAdjacentHTML('beforeend', `<div class="ar-kx"><div class="ar-kn">${val ? `<b>${brl(val)}<small>/mês</small></b>` : '<b class="mut">sem valor</b>'}<span title="Dias desde que chegou">${id} dia${id === 1 ? '' : 's'}</span>${t ? `<span class="ar-sc ${t.k}" title="${esc(t.motivos.join(' · ') || 'Pontuação do lead')}">${t.p} pts</span>` : ''}</div>${t && t.motivos.length ? `<p class="ar-mot">${esc(t.motivos.slice(0, 2).join(' · '))}</p>` : ''}${pa ? `<div class="ar-pa">${pa}</div>` : ''}${slaPill(i)}</div>`);
      });
      const h = col.querySelector('.col-h'); if (h && soma) h.insertAdjacentHTML('beforeend', `<em class="ar-soma" title="Soma do valor mensal dos cartões">${brl(soma)}</em>`);
    });
  }
  /* motivo de perda e reativação programada */
  if (typeof pedirMotivoPerda === 'function') {
    const _pm = pedirMotivoPerda;
    pedirMotivoPerda = function () {
      let dias = 0; const p = _pm.apply(this, arguments);
      setTimeout(() => { const b = $('#mr .md-b'); if (!b || b.querySelector('#ar-reat')) return; b.insertAdjacentHTML('beforeend', `<div class="fld" style="margin-top:10px"><label for="ar-reat">Reativar este lead depois</label><select class="inp" id="ar-reat">${opts([['0', 'Não reativar'], ['30', 'Em 30 dias'], ['60', 'Em 60 dias'], ['90', 'Em 90 dias'], ['180', 'Em 6 meses']], '0')}</select><p class="hint" style="margin:4px 0 0">Na data, o lead aparece em Hoje e em Vendas > Reativações.</p></div>`); $('#ar-reat', b).onchange = e => { dias = +e.target.value || 0; }; }, 0);
      return p.then(r => { if (r && dias) r.reativarEm = new Date(Date.now() + dias * 864e5).toISOString().slice(0, 10); return r; });
    };
  }
  function paginaReativar(c) {
    const l = (C.leads || []).filter(x => x.status === 'perdido' && x.reativarEm).sort((a, b) => String(a.reativarEm).localeCompare(b.reativarEm)), h = hojeISO();
    c.innerHTML = `<div class="ar-pg"><div class="ar-card"><h3>${I('repetir')}Leads perdidos com reativação marcada<span>${l.length}</span></h3><p class="hint" style="margin-top:0">Ao marcar um lead como perdido, escolha quando voltar a falar com ele. No dia, ele aparece aqui e em Hoje.</p>
      ${l.length ? `<table class="ar-tb"><thead><tr><th>Lead</th><th>Motivo da perda</th><th>Perdido em</th><th>Reativar em</th><th></th></tr></thead><tbody>${l.map(x => `<tr><td><b>${esc(x.nome)}</b><small>${esc(x.empresa || '')}</small></td><td>${esc(x.motivoPerda || 'Sem motivo')}${x.motivoPerdaDetalhe ? `<small>${esc(x.motivoPerdaDetalhe)}</small>` : ''}</td><td>${fd(String(x.perdidoEm || '').slice(0, 10))}</td><td class="${x.reativarEm <= h ? 'bad' : ''}">${fd(x.reativarEm)}${x.reativarEm <= h ? ' (hoje ou antes)' : ''}</td><td class="n"><button class="btn sm" data-ra="${esc(x.id)}">${I('repetir')}Reativar</button> <button class="btn ghost sm" data-rn="${esc(x.id)}">Não reativar</button></td></tr>`).join('')}</tbody></table>` : '<div class="ar-vazio">Nenhum lead com reativação marcada.</div>'}</div></div>`;
    $$('[data-ra]', c).forEach(b => b.onclick = async () => { const x = l.find(y => y.id === b.dataset.ra); if (!x || !(await confirmar(`Reativar ${x.nome}? O lead volta para "Novos" no pipeline de vendas.`, { titulo: 'Reativar lead', sim: 'Reativar' }))) return; try { await FB.db.doc(`leads/${x.id}`).update({ status: 'novo', reativarEm: firebase.firestore.FieldValue.delete(), reativadoEm: agora(), reativadoPor: C.nome, atualizadoEm: agora() }); toast('Lead reativado.'); } catch (e) { toast(e.code || e.message, true); } });
    $$('[data-rn]', c).forEach(b => b.onclick = async () => { try { await FB.db.doc(`leads/${b.dataset.rn}`).update({ reativarEm: firebase.firestore.FieldValue.delete() }); toast('Reativação desmarcada.'); } catch (e) { toast(e.code || e.message, true); } });
  }

  /* ---------- CLIENTES ---------- */
  const SIT = t => { const h = hojeISO(); return t.bloqueado ? ['Bloqueado', 'bad'] : t.suspenso ? ['Suspenso', 'bad'] : t.trial ? ['Teste grátis', 'warn'] : t.expira && t.expira < h ? ['Vencido', 'bad'] : ['Ativo', 'ok']; };
  const mensal = t => typeof PLANOS === 'object' ? ((PLANOS[t.plano] || [0, 0])[1] + (t.recrutamento && typeof PRECO_RS === 'number' ? PRECO_RS : 0)) : 0;
  const planoN = t => (typeof PLANOS === 'object' && PLANOS[t.plano] ? PLANOS[t.plano][0] : t.plano || '—') + (t.recrutamento ? ' + Recrutamento' : '');
  const riscoT = t => fx(riscoDe, { tid: t.id, tel: t.telefone, email: t.email }) || [];
  const setaT = tr => !tr || tr.d == null ? '' : tr.d > 2 ? `<i class="ar-tr ok" title="Subiu ${tr.d} pontos em 7 dias">${I('subir')}</i>` : tr.d < -2 ? `<i class="ar-tr bad" title="Caiu ${-tr.d} pontos em 7 dias">${I('descer')}</i>` : `<i class="ar-tr" title="Estável nos últimos 7 dias">${I('igual')}</i>`;
  const CL = { q: '', ord: LS.get('crmnx:clord', ['nome', 1]) };
  function paginaClientes(c, v, refresco) {
    const h = hojeISO();
    let l = (C.tenants || []).slice(); if (v === 'a:cl-risco') l = l.filter(t => riscoT(t).length); if (v === 'a:cl-ren') { const lim = new Date(Date.now() + 30 * 864e5).toISOString().slice(0, 10); l = l.filter(t => t.expira && t.expira >= h && t.expira <= lim && !t.bloqueado); }
    const q = CL.q.trim().toLowerCase(), qd = q.replace(/\D/g, ''); if (q) l = l.filter(t => `${t.nome} ${t.id} ${t.responsavel || ''} ${t.email || ''}`.toLowerCase().includes(q) || (qd.length >= 3 && soD(t.cnpj).includes(qd)));
    const linhas = l.map(t => { const tr = tendencia(t.id), rk = riscoT(t), ca = t.cobrancaAberta; return { t, tr, rk, nome: String(t.nome || ''), plano: planoN(t), sit: SIT(t), saude: tr ? tr.s : -1, vence: t.expira || '', cob: ca ? (ca.vencimento < h ? 2 : 1) : 0, mens: mensal(t) }; });
    const [ck, cd] = CL.ord; linhas.sort((a, b) => { const x = a[ck], y = b[ck]; return (typeof x === 'number' ? x - y : String(x).localeCompare(String(y))) * cd; });
    const th = (k, n, cls) => `<th class="${cls || ''} ar-so ${ck === k ? 'on' : ''}" data-so="${k}" role="button" tabindex="0">${n}${ck === k ? (cd > 0 ? ' ▴' : ' ▾') : ''}</th>`;
    const corpo = linhas.length ? linhas.map(o => { const t = o.t, ca = t.cobrancaAberta, dd = t.expira ? diasEntre(h, t.expira) : null; return `<tr data-tid="${esc(t.id)}" role="button" tabindex="0"><td><div class="ar-cl"><div class="av" style="background:${cor(t.nome)};width:32px;height:32px;font-size:12px">${esc(ini(t.nome))}</div><div><b>${esc(t.nome || t.id)}</b><small>${esc(t.responsavel || '')}${t.responsavel ? ' · ' : ''}código ${esc(t.id)}</small></div></div></td>
        <td>${esc(o.plano)}</td><td><span class="pill ar-${o.sit[1]}">${o.sit[0]}</span></td>
        <td>${o.tr ? `<span class="ar-sd ${o.tr.s < 40 ? 'bad' : o.tr.s < 70 ? 'warn' : 'ok'}">${o.tr.s}</span>${setaT(o.tr)}` : '<span class="hint">—</span>'}${o.rk.length ? `<span class="pill risco" title="${esc(o.rk.map(x => x[0]).join(' · '))}">${I('alerta')}${o.rk.length}</span>` : ''}</td>
        <td>${t.expira ? `${fd(t.expira)}<small class="${dd != null && dd < 0 ? 'bad' : dd != null && dd <= 15 ? 'warn' : ''}">${dd == null ? '' : dd < 0 ? `venceu há ${-dd} dia${dd === -1 ? '' : 's'}` : dd === 0 ? 'vence hoje' : `em ${dd} dia${dd === 1 ? '' : 's'}`}</small>` : '—'}</td>
        <td>${ca ? `<span class="${ca.vencimento < h ? 'bad' : ''}">${brl(ca.valor)}</span><small>${ca.vencimento < h ? 'vencida em ' : 'vence '}${fd(ca.vencimento)}</small>` : '<span class="hint">em dia</span>'}</td><td class="n">${o.mens ? brl(o.mens) : '—'}</td></tr>`; }).join('') : `<tr><td colspan="7"><div class="ar-vazio">${q ? 'Nada encontrado com essa busca.' : v === 'a:cl-risco' ? 'Nenhuma empresa em risco agora.' : v === 'a:cl-ren' ? 'Nenhuma licença vence nos próximos 30 dias.' : 'Nenhuma empresa cadastrada.'}</div></td></tr>`;
    if (refresco && $('#ar-clb')) { $('#ar-clb').innerHTML = corpo; ligarClientes(c, linhas); const nn = $('#ar-cln'); if (nn) nn.textContent = linhas.length; return; }
    const tit = { 'a:cl-emp': 'Empresas clientes', 'a:cl-risco': 'Empresas em risco', 'a:cl-ren': 'Renovações nos próximos 30 dias' }[v];
    c.innerHTML = `<div class="ar-pg"><div class="ar-card ar-tbw"><div class="ar-tbh"><h3>${I(v === 'a:cl-risco' ? 'alerta' : v === 'a:cl-ren' ? 'relogio' : 'predio')}${tit}<span id="ar-cln">${linhas.length}</span></h3><span class="sp"></span><div class="busca" style="width:min(320px,100%)">${I('busca')}<input class="inp" id="ar-clq" placeholder="Buscar nome, código, CNPJ ou e-mail" value="${esc(CL.q)}" autocomplete="off"></div>${W.ctNovoContrato ? `<button class="btn sec sm" id="ar-clct">${I('doc')}Mandar contrato</button>` : ''}<button class="btn sec sm" id="ar-clcsv">${I('baixar')}Exportar</button></div>
      ${v === 'a:cl-risco' ? '<p class="hint" style="margin:0 0 10px">Cada empresa conta uma vez, mesmo com várias conversas abertas. Os motivos aparecem ao passar o mouse no alerta e na ficha.</p>' : ''}
      <div class="ar-tbs"><table class="ar-tb"><thead><tr>${th('nome', 'Empresa')}${th('plano', 'Plano')}${th('sit', 'Situação')}${th('saude', 'Saúde')}${th('vence', 'Licença até')}${th('cob', 'Cobrança')}${th('mens', 'Mensalidade', 'n')}</tr></thead><tbody id="ar-clb">${corpo}</tbody></table></div></div></div>`;
    let tq; $('#ar-clq', c).oninput = e => { clearTimeout(tq); tq = setTimeout(() => { CL.q = e.target.value; paginaClientes(c, v, true); }, 200); };
    $$('[data-so]', c).forEach(x => { const go = () => { const k = x.dataset.so; CL.ord = [k, CL.ord[0] === k ? -CL.ord[1] : 1]; LS.set('crmnx:clord', CL.ord); paginaClientes(c, v); }; x.onclick = go; x.onkeydown = e => { if (e.key === 'Enter') go(); }; });
    $('#ar-clcsv', c).onclick = () => csv('clientes', ['Empresa', 'Código', 'CNPJ', 'Responsável', 'E-mail', 'Telefone', 'Plano', 'Situação', 'Saúde', 'Tendência 7 dias', 'Licença até', 'Cobrança aberta', 'Vencimento da cobrança', 'Mensalidade', 'Riscos'], linhas.map(o => [o.t.nome, o.t.id, o.t.cnpj || '', o.t.responsavel || '', o.t.email || '', o.t.telefone || '', o.plano, o.sit[0], o.tr ? o.tr.s : '', o.tr && o.tr.d != null ? o.tr.d : '', o.t.expira ? fd(o.t.expira) : '', o.t.cobrancaAberta ? o.t.cobrancaAberta.valor : '', o.t.cobrancaAberta ? fd(o.t.cobrancaAberta.vencimento) : '', o.mens, o.rk.map(x => x[0]).join(' | ')]));
    const ct = $('#ar-clct', c); if (ct) ct.onclick = () => W.ctNovoContrato();
    ligarClientes(c, linhas);
  }
  function ligarClientes(c, linhas) { $$('[data-tid]', c).forEach(r => { const go = () => { const t = (C.tenants || []).find(x => x.id === r.dataset.tid); if (t) { $$('[data-tid]', c).forEach(x => x.classList.toggle('on', x === r)); W.abrirFicha(null, t); } }; r.onclick = go; r.onkeydown = e => { if (e.key === 'Enter') go(); }; }); }
  /* extras da ficha no painel lateral: saúde com tendência, plano de ação, contrato e cobrança */
  function extrasFicha(el, t) {
    if (!t) return; const box = D.createElement('div'); box.className = 'ar-fx';
    const tr = tendencia(t.id), rk = riscoT(t), h = hojeISO(), ca = t.cobrancaAberta, dd = t.expira ? diasEntre(h, t.expira) : null;
    const plano = [];
    if (ca && ca.vencimento < h) plano.push(['Cobrar a mensalidade vencida', 'cobrar']);
    if (dd != null && dd >= 0 && dd <= 30) plano.push([`Falar da renovação: a licença vence em ${dd} dia${dd === 1 ? '' : 's'}`, 'retorno']);
    if (tr && (tr.s < 40 || (tr.d != null && tr.d < -5))) plano.push(['Ligar para entender a queda no uso e oferecer ajuda', 'retorno']);
    if (rk.some(x => /avalia/i.test(x[0]))) plano.push(['Retomar contato depois da avaliação baixa do atendimento', 'retorno']);
    if (rk.some(x => /chamados/i.test(x[0]))) plano.push(['Agendar um treinamento rápido: muitos chamados no mês', 'retorno']);
    const conv = itens().filter(x => x.tid === t.id || fx(tenantDe, x) === t).sort((a, b) => String(b.em).localeCompare(String(a.em)))[0];
    box.innerHTML = `<section class="ar-card"><h3>${I('alerta')}Saúde do cliente</h3>${tr ? `<div class="ar-sdg"><b class="${tr.s < 40 ? 'bad' : tr.s < 70 ? 'warn' : 'ok'}">${tr.s}<small>/100</small></b><span>${tr.d == null ? 'Sem histórico para a tendência ainda.' : tr.d > 2 ? `Subiu ${tr.d} pontos em 7 dias` : tr.d < -2 ? `Caiu ${-tr.d} pontos em 7 dias` : 'Estável nos últimos 7 dias'}${setaT(tr)}</span></div>${tr.f.length ? `<p class="hint" style="margin:6px 0 0">${tr.f.map(esc).join(' · ')}</p>` : ''}` : '<p class="hint" style="margin:0">A nota de uso ainda não foi medida para esta empresa.</p>'}
        <h4 class="rt-g">Plano de ação</h4>${plano.length ? `<ol class="ar-pl">${plano.map(([x, a]) => `<li><span>${esc(x)}</span><button class="btn sec sm" data-pl="${a}">${a === 'cobrar' ? 'Ver cobrança' : 'Agendar'}</button></li>`).join('')}</ol>` : '<p class="hint" style="margin:0">Nada a fazer agora: cliente sem alertas.</p>'}</section>
      <section class="ar-card"><h3>${I('doc')}Contrato e cobrança</h3><div class="ar-kv"><span>Plano</span><b>${esc(planoN(t))}</b><span>Mensalidade</span><b>${brl(mensal(t))}</b><span>Licença até</span><b class="${dd != null && dd < 0 ? 'bad' : ''}">${t.expira ? fd(t.expira) : '—'}</b><span>Cobrança aberta</span><b class="${ca && ca.vencimento < h ? 'bad' : ''}">${ca ? `${brl(ca.valor)} · vence ${fd(ca.vencimento)}` : 'Nenhuma'}</b></div>
        <div class="row" style="gap:6px;flex-wrap:wrap;margin-top:10px">${W.ctNovoContrato ? `<button class="btn sm" id="ar-fxct">${I('doc')}Mandar contrato</button>` : ''}${W.desenharContratos ? `<button class="btn sec sm" id="ar-fxcts">Ver contratos</button>` : ''}${conv ? `<button class="btn sec sm" id="ar-fxcv">${I('chatl')}Abrir conversa</button>` : ''}</div></section>
      ${cartaoSistema(t)}`;
    const ref = el.querySelector('.fx-a') || el.querySelector('.sd') || el.querySelector('.fx-k'); if (ref) ref.insertAdjacentElement('afterend', box); else el.prepend(box);
    const pre = () => ({ sistema: 'rh', nome: t.razaoSocial || t.razao || t.nome || '', doc: t.cnpj || t.cpf || '', responsavel: t.responsavel || '', email: t.email || '', whatsapp: t.telefone ? fmtTel(t.telefone) : '', plano: planoN(t) });
    const b1 = $('#ar-fxct', box); if (b1) b1.onclick = () => W.ctNovoContrato(pre());
    const b2 = $('#ar-fxcts', box); if (b2) b2.onclick = () => ir('ct');
    const b3 = $('#ar-fxcv', box); if (b3) b3.onclick = () => { fecharGaveta(); abrir(conv.key); };
    ligarSistema(box, t);
    EXT.ficha.forEach(f => fx(f, box, t));
    $$('[data-pl]', box).forEach(b => b.onclick = () => { if (b.dataset.pl === 'cobrar') return podeFin() ? ir('a:cl-vc') : toast('Peça ao financeiro para cobrar.', true); fx(agendarRetorno, conv || { key: 'cl:' + t.id, empresa: t.nome, nome: t.responsavel || t.nome, tid: t.id, tel: t.telefone || '' }); setTimeout(() => { const n = $('#rt-n'); if (n && !n.value) n.value = b.previousElementSibling.textContent; }, 50); });
  }
  /* ---------- sistema do cliente: análise, resetar e bloqueio ---------- */
  const fdh2 = s => s ? new Date(s).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }).replace(',', '') : '';
  function cartaoSistema(t) {
    const r = t.resetSistema || {}, bq = !!t.bloqueado;
    return `<section class="ar-card" id="ar-sis"><h3>${I('servidor')}Sistema do cliente${bq ? '<span class="pill ar-bad" style="margin-left:auto">Bloqueado</span>' : ''}</h3>
      <div class="ar-sis-a">
        <button class="ar-sis-b" data-sis="analise">${I('resumo')}<span><b>Analisar o sistema</b><small>Licença, uso, erros e falhas do Portal</small></span></button>
        <button class="ar-sis-b" data-sis="rh">${I('repetir')}<span><b>Resetar o sistema do RH</b><small>${r.rh ? `Último: ${fdh2(r.rh)}${r.rhPor ? ' por ' + esc(r.rhPor) : ''}` : 'Recarrega do zero no aparelho de cada usuário'}</small></span></button>
        <button class="ar-sis-b" data-sis="portal">${I('repetir')}<span><b>Resetar o Portal do Colaborador</b><small>${r.portal ? `Último: ${fdh2(r.portal)}${r.portalPor ? ' por ' + esc(r.portalPor) : ''}` : 'Recarrega do zero no celular de cada funcionário'}</small></span></button>
        <button class="ar-sis-b ${bq ? '' : 'perigo'}" data-sis="bloqueio">${I(bq ? 'okc' : 'cadeado')}<span><b>${bq ? 'Desbloquear a empresa' : 'Bloquear a empresa'}</b><small>${bq ? `Bloqueada${t.bloqueadoEm ? ' em ' + fdh2(t.bloqueadoEm) : ''}${t.bloqueioMotivo ? ': ' + esc(t.bloqueioMotivo) : ''}` : 'RH e Portal ficam bloqueados até desbloquear'}</small></span></button>
      </div><div id="ar-sis-r"></div>${dono() ? '' : '<p class="hint" style="margin:8px 0 0">Resetar e bloquear são feitos pela proprietária.</p>'}</section>`;
  }
  function ligarSistema(box, t) {
    $$('[data-sis]', box).forEach(b => b.onclick = () => {
      const a = b.dataset.sis, atual = (C.tenants || []).find(x => x.id === t.id) || t;
      if (a === 'analise') return analisar(atual, $('#ar-sis-r', box));
      if (!dono()) return toast('Só a proprietária pode fazer isso. Peça a ela pela ficha do cliente.', true);
      if (a === 'bloqueio') return bloquear(atual, box);
      resetar(atual, a, box);
    });
  }
  async function resetar(t, qual, box) {
    const nome = qual === 'rh' ? 'o sistema do RH' : 'o Portal do Colaborador';
    const ok = await confirmar(`Resetar ${nome} da ${t.nome}? Na próxima vez que cada pessoa abrir (ou em até 10 minutos, se já estiver aberto), o aparelho limpa as cópias guardadas e carrega a versão mais nova. Nenhum dado da empresa é apagado e ninguém precisa entrar de novo.`, { titulo: `Resetar ${nome}`, sim: 'Resetar', perigo: false });
    if (!ok) return;
    const em = agora();
    try {
      await FB.db.doc(`tenants/${t.id}`).update({ [`resetSistema.${qual}`]: em, [`resetSistema.${qual}Por`]: C.nome });
      await registrarLog(`Resetou ${nome} da ${t.nome}`);
      toast(`Pronto: ${nome} da ${t.nome} vai recarregar do zero.`);
      const sec = $('#ar-sis', box); if (sec) { sec.outerHTML = cartaoSistema({ ...t, resetSistema: { ...(t.resetSistema || {}), [qual]: em, [qual + 'Por']: C.nome } }); ligarSistema(box, t); }
    } catch (e) { toast(e.code === 'permission-denied' ? 'Sem permissão para alterar esta empresa.' : 'Não foi possível resetar: ' + (e.code || e.message), true); }
  }
  async function bloquear(t, box) {
    let motivo = '';
    if (t.bloqueado) { if (!(await confirmar(`Desbloquear a ${t.nome}? O acesso ao RH e ao Portal volta a seguir a data de vencimento da licença.`, { titulo: 'Desbloquear a empresa', sim: 'Desbloquear', perigo: false }))) return; }
    else {
      motivo = W.nxPrompt ? await nxPrompt(`Bloquear a ${t.nome} agora? O sistema do RH e o Portal do Colaborador ficam bloqueados até você desbloquear. O administrador ainda consegue baixar o backup, como manda a lei.\n\nMotivo (opcional):`, '', { titulo: 'Bloquear a empresa', sim: 'Bloquear', perigo: true }) : prompt('Motivo do bloqueio (opcional)');
      if (motivo === null || motivo === undefined) return; motivo = String(motivo).trim().slice(0, 200);
    }
    const d = t.bloqueado ? { bloqueado: false, desbloqueadoEm: agora(), desbloqueadoPor: C.nome } : { bloqueado: true, bloqueadoEm: agora(), bloqueadoPor: C.nome, bloqueioMotivo: motivo };
    try {
      await FB.db.doc(`tenants/${t.id}`).update(d);
      await registrarLog(`${t.bloqueado ? 'Desbloqueou' : 'Bloqueou'} a empresa ${t.nome}${motivo ? ': ' + motivo : ''}`);
      toast(t.bloqueado ? 'Empresa desbloqueada.' : 'Empresa bloqueada.');
      const sec = $('#ar-sis', box); if (sec) { sec.outerHTML = cartaoSistema({ ...t, ...d }); ligarSistema(box, { ...t, ...d }); }
    } catch (e) { toast(e.code === 'permission-denied' ? 'Sem permissão para alterar esta empresa.' : 'Não foi possível salvar: ' + (e.code || e.message), true); }
  }
  async function analisar(t, out) {
    if (!out) return; out.innerHTML = `<div class="ar-an"><p class="hint" style="margin:0">Analisando…</p></div>`;
    const h = hojeISO(), itensA = [], add = (nivel, txt, acao) => itensA.push([nivel, txt, acao]);
    /* licença */
    if (t.bloqueado) add('bad', `Empresa bloqueada${t.bloqueioMotivo ? ': ' + t.bloqueioMotivo : ''}. Ninguém entra no RH nem no Portal.`, 'bloqueio');
    else if (t.suspenso) add('bad', 'Empresa suspensa.', '');
    else if (t.expira && t.expira < h) add('bad', `Licença vencida desde ${fd(t.expira)}: o sistema fica só para consulta.`, '');
    else if (t.trial) add('warn', `Em teste grátis até ${fd(t.expira)}.`, '');
    else if (t.expira) add('ok', `Licença ativa até ${fd(t.expira)}.`, '');
    const ca = t.cobrancaAberta; if (ca && ca.vencimento < h) add('bad', `Cobrança de ${brl(ca.valor)} vencida em ${fd(ca.vencimento)}.`, 'cobrar');
    /* uso */
    const tr = tendencia(t.id); if (tr) add(tr.s < 40 ? 'bad' : tr.s < 70 ? 'warn' : 'ok', `Nota de uso ${tr.s} de 100${tr.d != null ? (tr.d < -2 ? `, caiu ${-tr.d} em 7 dias` : tr.d > 2 ? `, subiu ${tr.d} em 7 dias` : ', estável') : ''}${tr.f.length ? ': ' + tr.f.join(' · ') : ''}.`, ''); else add('warn', 'A nota de uso ainda não foi medida.', '');
    /* funcionários e Portal */
    if (dono()) { try { const s = await FB.db.collection(`tenants/${t.id}/colab`).get(); const l = s.docs.map(d => d.data()).filter(x => x.status !== 'desligado'), comPortal = l.filter(x => x.portal && x.portal.ativo).length;
      add(l.length ? 'ok' : 'warn', `${l.length} funcionário${l.length === 1 ? '' : 's'} ativo${l.length === 1 ? '' : 's'}, ${comPortal} com o Portal liberado.`, ''); if (l.length && comPortal < l.length) add('warn', `${l.length - comPortal} funcionário${l.length - comPortal === 1 ? '' : 's'} sem acesso ao Portal.`, ''); } catch (e) { add('warn', 'Não foi possível contar os funcionários.', ''); } }
    /* falhas do Portal nos últimos 7 dias */
    try { const lim = new Date(Date.now() - 7 * 864e5).toISOString(), s = await FB.db.collection('falhas').where('tid', '==', t.id).get(); const l = s.docs.map(d => d.data()).filter(x => (x.em || '') >= lim && !x.resolvido);
      if (l.length) { const m = {}; l.forEach(x => { const k = x.motivo || 'outro'; m[k] = (m[k] || 0) + 1; }); const nomes = { regras: 'gravação recusada', licenca: 'licença', desligado: 'funcionário desligado', cadastro: 'cadastro incompleto' };
        add('bad', `${l.length} falha${l.length === 1 ? '' : 's'} no Portal em 7 dias (${Object.entries(m).map(([k, v]) => `${v} de ${nomes[k] || k}`).join(', ')}).`, m.regras ? 'portal' : ''); } else add('ok', 'Nenhuma falha do Portal em 7 dias.', '');
    } catch (e) { add('warn', 'Não foi possível ler as falhas do Portal.', ''); }
    /* erros de tela */
    try { const lim = new Date(Date.now() - 7 * 864e5).toISOString().slice(0, 10), s = await FB.db.collection('errosTela').where('dia', '>=', lim).get();
      const l = s.docs.map(d => d.data()).filter(x => !x.resolvido && ([x.empresa, ...(x.empresas || [])].some(e => e && (e === t.id || String(e).toLowerCase() === String(t.nome || '').toLowerCase()))));
      const n = l.reduce((a, x) => a + (+x.n || 1), 0); if (n) add('warn', `${n} erro${n === 1 ? '' : 's'} de tela em 7 dias (${[...new Set(l.map(x => x.sistema).filter(Boolean))].join(', ') || 'sistema'}). Resetar costuma resolver erro de versão antiga.`, /portal/i.test(l.map(x => x.sistema).join(' ')) ? 'portal' : 'rh'); else add('ok', 'Nenhum erro de tela em 7 dias.', '');
    } catch (e) { add('warn', 'Não foi possível ler os erros de tela.', ''); }
    /* atendimento */
    const ch = (C.sup || []).filter(x => x.tid === t.id && String(x.criadoEm || '') >= new Date(Date.now() - 30 * 864e5).toISOString()).length; if (ch >= 3) add('warn', `${ch} chamados de suporte em 30 dias.`, ''); else add('ok', `${ch} chamado${ch === 1 ? '' : 's'} de suporte em 30 dias.`, '');
    const r = t.resetSistema || {}; if (r.rh || r.portal) add('ok', `Último reset: ${[r.rh ? 'RH ' + fdh2(r.rh) : '', r.portal ? 'Portal ' + fdh2(r.portal) : ''].filter(Boolean).join(' · ')}.`, '');
    const ruim = itensA.filter(x => x[0] === 'bad').length, at = itensA.filter(x => x[0] === 'warn').length;
    const rot = { portal: 'Resetar o Portal', rh: 'Resetar o RH', cobrar: 'Ver cobrança', bloqueio: 'Desbloquear' };
    out.innerHTML = `<div class="ar-an"><div class="ar-an-h ${ruim ? 'bad' : at ? 'warn' : 'ok'}">${I(ruim ? 'alerta' : at ? 'info' : 'okc')}<b>${ruim ? `${ruim} problema${ruim === 1 ? '' : 's'} para resolver` : at ? `${at} ponto${at === 1 ? '' : 's'} de atenção` : 'Sistema funcionando bem'}</b><small>analisado agora</small></div>
      <ul>${itensA.map(([n, x, a], k) => `<li class="${n}"><i></i><span>${esc(x)}</span>${a && rot[a] && (a === 'cobrar' || dono()) && itensA.findIndex(y => y[2] === a) === k ? `<button class="btn ghost sm" data-ana="${a}">${rot[a]}</button>` : ''}</li>`).join('')}</ul></div>`;
    $$('[data-ana]', out).forEach(b => b.onclick = () => { const a = b.dataset.ana, box = out.closest('.ar-fx') || out.parentNode; if (a === 'cobrar') return podeFin() ? ir('a:cl-vc') : toast('Peça ao financeiro para cobrar.', true); const atual = (C.tenants || []).find(x => x.id === t.id) || t; if (a === 'bloqueio') return bloquear(atual, box); resetar(atual, a, box); });
  }

  /* contrato em 3 etapas, preenchido pelo cadastro */
  function contratoEmEtapas(m) {
    const b = m.querySelector('.md-b'), f = m.querySelector('.md-f'); if (!b || !f || b.querySelector('.ar-et')) return;
    const fld = id => { const x = b.querySelector(id); return x ? x.closest('.fld') || x.closest('label') : null; };
    const g = [[fld('#ct-s'), fld('#ct-n'), fld('#ct-d')], [fld('#ct-r'), fld('#ct-e'), fld('#ct-w'), fld('#ct-p')], [fld('#ct-dd'), fld('#ct-wa')]];
    if (g.flat().some(x => !x)) return;
    const nav = D.createElement('div'); nav.className = 'ar-et'; nav.innerHTML = ['Empresa', 'Contato e plano', 'Envio'].map((n, k) => `<button type="button" data-et="${k}"><i>${k + 1}</i>${n}</button>`).join('');
    const pick = D.createElement('div'); pick.className = 'fld'; pick.innerHTML = `<label for="ar-ctt">Preencher pelo cadastro</label><select class="inp" id="ar-ctt"><option value="">Escolha um cliente (opcional)</option>${(C.tenants || []).slice().sort((a, x) => String(a.nome).localeCompare(x.nome)).map(t => `<option value="${esc(t.id)}">${esc(t.nome)}</option>`).join('')}</select>`;
    const passos = g.map((l, k) => { const d = D.createElement('div'); d.className = 'ar-ps'; d.dataset.ps = k; if (k === 0) d.appendChild(pick); l.forEach(x => d.appendChild(x)); return d; });
    const intro = b.querySelector('p.hint'); b.innerHTML = ''; if (intro) b.appendChild(intro); b.appendChild(nav); passos.forEach(p => b.appendChild(p));
    const res = D.createElement('div'); res.className = 'ar-res'; passos[2].appendChild(res);
    const criar = f.querySelector('#ct-cr'), volta = D.createElement('button'), seg = D.createElement('button'); volta.type = seg.type = 'button'; volta.className = 'btn sec cl'; volta.textContent = 'Anterior'; seg.className = 'btn cl'; seg.textContent = 'Próximo'; f.insertBefore(volta, criar); f.insertBefore(seg, criar);
    let k = 0; const v = id => (b.querySelector(id) || {}).value || '';
    const ir2 = n => { k = Math.max(0, Math.min(2, n)); passos.forEach((p, x) => p.hidden = x !== k); $$('[data-et]', nav).forEach((x, i) => { x.classList.toggle('on', i === k); x.classList.toggle('ok', i < k); }); volta.style.display = k === 0 ? 'none' : ''; seg.style.display = k === 2 ? 'none' : ''; criar.style.display = k !== 2 ? 'none' : '';
      if (k === 2) res.innerHTML = `<div class="ar-kv"><span>Contratante</span><b>${esc(v('#ct-n') || '—')}</b><span>CNPJ ou CPF</span><b>${esc(v('#ct-d') || '—')}</b><span>Responsável</span><b>${esc(v('#ct-r') || '—')}</b><span>E-mail</span><b>${esc(v('#ct-e') || '—')}</b><span>Plano</span><b>${esc(v('#ct-p') || '—')}</b></div>`; };
    const valido = () => { if (k === 0 && v('#ct-n').trim().length < 2) { toast('Informe a razão social ou o nome.', true); return false; } if (k === 1 && !/^\S+@\S+\.\S+$/.test(v('#ct-e').trim())) { toast('Informe o e-mail para receber o contrato.', true); return false; } return true; };
    seg.onclick = () => { if (valido()) ir2(k + 1); }; volta.onclick = () => ir2(k - 1); $$('[data-et]', nav).forEach((x, i) => x.onclick = () => { if (i <= k || valido()) ir2(i); });
    $('#ar-ctt', b).onchange = e => { const t = (C.tenants || []).find(x => x.id === e.target.value); if (!t) return; const set = (id, val) => { const x = b.querySelector(id); if (x && val) { x.value = val; x.dispatchEvent(new Event('input', { bubbles: true })); } };
      set('#ct-n', t.razaoSocial || t.razao || t.nome); set('#ct-d', t.cnpj || t.cpf); set('#ct-r', t.responsavel); set('#ct-e', t.email); set('#ct-w', t.telefone ? fmtTel(t.telefone) : ''); set('#ct-p', planoN(t)); toast('Dados do cadastro preenchidos: confira.'); };
    ir2(0);
  }

  /* ---------- AUTOMAÇÕES ---------- */
  function paginaRegras(c, refresco) {
    const fu = C.followup || {}, rec = C.recuperacao || {}, pq = typeof pesquisaCfg === 'function' ? fx(pesquisaCfg) || {} : C.pesquisa || {};
    const R = [
      ['followup', 'O cliente não respondeu à equipe', 'Mandar lembretes automáticos no WhatsApp (até 3)', fu.ativo, dono()],
      ['cobranca', 'Uma cobrança venceu e não foi paga', 'Mandar o lembrete com o link de pagamento, abrir a conversa no Financeiro e marcar como Inadimplente', rec.ativo, dono()],
      ['teste', 'Alguém começou o teste grátis', 'Acompanhar pelo WhatsApp nos dias do teste', null, dono()],
      ['lead', 'Um lead deixou o WhatsApp no site', 'Mandar a primeira mensagem em até 1 minuto e pôr na fila de Vendas', null, dono()],
      ['pesquisa', 'Um atendimento do WhatsApp foi finalizado', 'Pedir a nota de 1 a 5; nota 1 ou 2 marca o cliente em risco', pq.ativo !== false, dono()],
      ['sla', `Um cliente espera mais de ${slaMin()} min por resposta`, 'Avisar quem atende; com o dobro do prazo, escalonar para a proprietária', true, dono()],
      ['atalhos', 'Alguém digita / no campo de mensagem', 'Mostrar as respostas rápidas da equipe', true, true]
    ];
    c.innerHTML = `<div class="ar-pg"><div class="ar-g2r"><section class="ar-card"><h3>${I('robo')}Central de regras<span>${R.length}</span></h3><p class="hint" style="margin-top:0">Cada automação no formato "quando acontecer, fazer". Use Testar para ver a mensagem com os dados de uma conversa real antes de ligar: nada é enviado no teste.</p>
      <div class="ar-rgs">${R.map(([k, q, a, on, pode]) => `<div class="ar-rg"><div class="ar-rg-t"><span class="ar-rg-q"><em>Quando</em>${esc(q)}</span><span class="ar-rg-a"><em>Fazer</em>${esc(a)}</span></div><span class="pill ${on === true ? 'ar-ok' : on === false ? '' : 'ar-warn'}">${on === true ? 'Ligada' : on === false ? 'Desligada' : 'Ver ajuste'}</span><div class="ar-rg-b">${['followup', 'cobranca', 'lead', 'teste', 'pesquisa'].includes(k) ? `<button class="btn ghost sm" data-rt="${k}">${I('play')}Testar</button>` : ''}${pode ? `<button class="btn sec sm" data-rc="${k}">Configurar</button>` : ''}</div></div>`).join('')}</div></section>
      <section class="ar-card" id="ar-cfgw"><div id="ar-cfgx"><div class="ar-vazio">${I('engrenagem')}<div>Escolha uma regra para configurar ou testar.</div></div></div></section></div></div>`;
    $$('[data-rc]', c).forEach(b => b.onclick = () => { const k = b.dataset.rc, x = $('#ar-cfgx'); if (k === 'sla') return cfgSla(x); telaAntiga(x, () => LEG.configuracoes(k)); setTimeout(() => { const t = x.querySelector(`[data-cab="${k}"]`); if (t && !t.classList.contains('on')) t.click(); }, 30); });
    $$('[data-rt]', c).forEach(b => b.onclick = () => testarRegra(b.dataset.rt, $('#ar-cfgx')));
  }
  function cfgSla(el) {
    el.innerHTML = `<h3>${I('relogio')}Prazo de resposta (SLA)</h3><p class="hint" style="margin-top:0">Conta do momento em que o cliente escreve até a resposta da equipe. Respostas do assistente não contam. Ao passar do prazo, quem atende recebe aviso; com o dobro do prazo, a proprietária também.</p><div class="fld"><label for="ar-slam">Prazo em minutos</label><input class="inp" type="number" id="ar-slam" min="5" max="1440" value="${slaMin()}" style="max-width:160px"></div><button class="btn" id="ar-slas">Salvar prazo</button>`;
    $('#ar-slas', el).onclick = async () => { const v = Math.round(+$('#ar-slam', el).value); if (!(v >= 5 && v <= 1440)) return toast('Use de 5 a 1440 minutos.', true); try { await FB.db.doc('plataforma/crm').set({ sla: { min: v, em: agora(), por: C.nome } }, { merge: true }); CFG.sla = v; await registrarLog(`Mudou o prazo de resposta do CRM para ${v} min`); toast('Prazo salvo.'); } catch (e) { toast(e.code || e.message, true); } };
  }
  function testarRegra(k, el) {
    const l = itens().filter(i => i.canal === 'wa' || k === 'cobranca').slice(0, 40), cand = k === 'cobranca' ? (C.tenants || []).slice(0, 40) : l;
    el.innerHTML = `<h3>${I('play')}Testar: ${esc({ followup: 'follow-up', cobranca: 'cobrança automática', lead: 'mensagem do lead do site', teste: 'acompanhamento do teste grátis', pesquisa: 'pesquisa de satisfação' }[k])}</h3><p class="hint" style="margin-top:0">Escolha ${k === 'cobranca' ? 'um cliente' : 'uma conversa'} para ver como a mensagem chega. Nada é enviado.</p><div class="fld"><select class="inp" id="ar-tsel">${cand.map((x, n) => `<option value="${n}">${esc(x.nome || x.id)}</option>`).join('')}</select></div><div id="ar-tres"></div>`;
    const pinta = async () => {
      const x = cand[+$('#ar-tsel', el).value] || null, out = $('#ar-tres', el); let msgs = [];
      try {
        const i = k === 'cobranca' ? { nome: (x && (x.responsavel || x.nome)) || 'Cliente', empresa: x ? x.nome : '', tid: x ? x.id : '', canal: 'wa', raw: {} } : x || { nome: 'Cliente', empresa: '', canal: 'wa', raw: {} };
        if (k === 'followup') { const f = { ...(typeof FU_PADRAO === 'object' ? FU_PADRAO : {}), ...(C.followup || {}) }; msgs = (f.regras && f.regras.length ? f.regras : (FU_PADRAO || {}).regras || []).slice(0, 3).map((r, n) => [`Lembrete ${n + 1}${r.horas ? ` · depois de ${r.horas} h` : r.dias ? ` · depois de ${r.dias} dia(s)` : ''}`, r.texto || r.msg || r.t || '']); }
        else if (k === 'cobranca') { const r = { ...(typeof REC_PADRAO === 'object' ? REC_PADRAO : {}), ...(C.recuperacao || {}) }; msgs = [['Lembrete de cobrança', r.texto || r.msg || (typeof textoCobranca === 'function' && x ? fx(textoCobranca, { t: x, ca: x.cobrancaAberta || { valor: mensal(x), vencimento: hojeISO() } }) : '')]]; }
        else if (k === 'pesquisa') { const p = typeof pesquisaCfg === 'function' ? fx(pesquisaCfg) || {} : {}; msgs = [['Pergunta enviada ao finalizar', p.pergunta || '']]; }
        else { const s = await FB.db.doc('plataforma/crm').get(), d = s.exists ? s.data() : {}; if (k === 'lead') msgs = [['Primeira mensagem', (d.leadWa || {}).texto || (d.leadWa || {}).msg || '']]; else msgs = ((d.teste || {}).passos || (typeof TESTE_PADRAO === 'object' ? TESTE_PADRAO : [])).slice(0, 4).map((p, n) => [`Passo ${n + 1}${p.dia != null ? ` · dia ${p.dia}` : ''}`, p.texto || p.msg || p.t || '']); }
        msgs = msgs.filter(m => m[1]).map(([t, m]) => [t, typeof preencher === 'function' ? fx(preencher, m, i) || m : m]);
        out.innerHTML = msgs.length ? msgs.map(([t, m]) => `<div class="ar-tst"><small>${esc(t)}</small><div class="m">${esc(m)}</div></div>`).join('') : '<div class="ar-vazio">Esta regra ainda não tem mensagem configurada. Use Configurar.</div>';
      } catch (e) { out.innerHTML = `<div class="ar-vazio">Não foi possível montar o teste: ${esc(e.message || e)}</div>`; }
    };
    $('#ar-tsel', el).onchange = pinta; pinta();
  }
  async function registrarLog(txt) { try { await FB.db.collection('logEquipe').add({ uid: C.uid, email: C.user.email, nome: C.nome, papel: C.papel, acao: 'crm-ajuste', txt: String(txt).slice(0, 300), em: agora() }); } catch (e) { self.__eng && __eng(e); } }
  async function paginaFila(c) {
    c.innerHTML = `<div class="ar-pg"><div class="ar-card"><h3>${I('fila')}Fila de envio do WhatsApp<span id="ar-fn">…</span></h3><p class="hint" style="margin-top:0">Mensagens esperando o programa NEXUM WhatsApp mandar. Se o programa está ligado, a fila esvazia sozinha em segundos.</p><div id="ar-fl">Carregando…</div></div></div>`;
    try {
      const s = await FB.db.collection('wa_fila').limit(200).get(), l = s.docs.map(d => ({ id: d.id, ...d.data() })).sort((a, b) => String(a.em).localeCompare(String(b.em))), box = $('#ar-fl'); if (!box) return; $('#ar-fn').textContent = l.length;
      const conv = id => (C.wa || []).find(x => x.id === id);
      box.innerHTML = l.length ? `<table class="ar-tb"><thead><tr><th>Para</th><th>Mensagem</th><th>Por</th><th>Na fila há</th><th></th></tr></thead><tbody>${l.map(x => { const cv = conv(x.conv); return `<tr><td><b>${esc(cv ? cv.nome || fmtTel(cv.numero) : x.conv || '—')}</b></td><td>${x.anexo ? '<span class="pill">Anexo</span> ' : ''}${esc(String(x.texto || '').slice(0, 140))}</td><td>${esc(String(x.por || '').split('@')[0])}</td><td class="${minDesde(x.em) > 10 ? 'bad' : ''}">${minFmt(minDesde(x.em))}</td><td class="n"><button class="btn ghost sm" data-fx="${esc(x.id)}">${I('lixo')}Tirar da fila</button></td></tr>`; }).join('')}</tbody></table>` : '<div class="ar-vazio">A fila está vazia: tudo foi enviado.</div>';
      $$('[data-fx]', box).forEach(b => b.onclick = async () => { if (!(await confirmar('Tirar esta mensagem da fila? Ela não será enviada ao cliente.', { titulo: 'Tirar da fila', sim: 'Tirar da fila', perigo: true }))) return; try { await FB.db.doc('wa_fila/' + b.dataset.fx).delete(); await registrarLog('Tirou uma mensagem da fila de envio do WhatsApp'); toast('Mensagem tirada da fila.'); paginaFila(c); } catch (e) { toast(e.code || e.message, true); } });
    } catch (e) { const box = $('#ar-fl'); if (box) box.innerHTML = `<div class="ar-vazio">Não foi possível ler a fila: ${esc(e.code || e.message)}</div>`; }
  }
  async function paginaHistorico(c) {
    c.innerHTML = `<div class="ar-pg"><div class="ar-card"><div class="ar-tbh"><h3>${I('historico')}Histórico de alterações da equipe</h3><span class="sp"></span><button class="btn sec sm" id="ar-hcsv">${I('baixar')}Exportar</button></div><div id="ar-hl">Carregando…</div></div></div>`;
    let l = [];
    try { const s = await FB.db.collection('logEquipe').orderBy('em', 'desc').limit(200).get(); l = s.docs.map(d => d.data()); } catch (e) { const b = $('#ar-hl'); if (b) b.innerHTML = `<div class="ar-vazio">Não foi possível ler o histórico: ${esc(e.code || e.message)}</div>`; return; }
    const b = $('#ar-hl'); if (!b) return;
    b.innerHTML = l.length ? `<table class="ar-tb"><thead><tr><th>Quando</th><th>Quem</th><th>O que</th></tr></thead><tbody>${l.map(x => `<tr><td>${x.em ? new Date(x.em).toLocaleString('pt-BR').slice(0, 17) : ''}</td><td><b>${esc(x.nome || x.email || '')}</b><small>${esc(PAPEL_NOME[x.papel] || x.papel || '')}</small></td><td>${esc(x.txt || x.acao || '')}</td></tr>`).join('')}</tbody></table>` : '<div class="ar-vazio">Nada registrado ainda.</div>';
    $('#ar-hcsv', c).onclick = () => csv('historico', ['Quando', 'Quem', 'Papel', 'O que'], l.map(x => [x.em ? new Date(x.em).toLocaleString('pt-BR') : '', x.nome || x.email || '', x.papel || '', x.txt || x.acao || '']));
  }

  /* ---------------- exportar (CSV para Excel) ---------------- */
  function csv(nome, cab, linhas) {
    const q = v => { const s = String(v == null ? '' : v); return /[";\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
    const txt = '\ufeff' + [cab, ...linhas].map(l => l.map(q).join(';')).join('\r\n');
    const a = D.createElement('a'); a.href = URL.createObjectURL(new Blob([txt], { type: 'text/csv;charset=utf-8' })); a.download = `crm-${nome}-${hojeISO()}.csv`; D.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 20000);
    toast(`Arquivo exportado: ${linhas.length} linha${linhas.length === 1 ? '' : 's'}.`);
  }

  /* ---------------- Ctrl+K: buscar e ir para ---------------- */
  function paleta() {
    if ($('#ar-pk')) return; const ov = D.createElement('div'); ov.id = 'ar-pk'; ov.className = 'ar-pk-ov';
    ov.innerHTML = `<div class="ar-pk" role="dialog" aria-label="Buscar e ir para"><div class="ar-pk-i">${I('busca')}<input id="ar-pkq" placeholder="Busque conversa, cliente, tela ou ação" autocomplete="off" aria-label="Buscar"><kbd>Esc</kbd></div><div class="ar-pk-l" id="ar-pkl" role="listbox"></div><div class="ar-pk-r"><span><kbd>↑</kbd><kbd>↓</kbd> escolher</span><span><kbd>Enter</kbd> abrir</span><span><kbd>Alt</kbd>+<kbd>1</kbd>…<kbd>5</kbd> áreas</span></div></div>`;
    D.body.appendChild(ov);
    const telas = []; AREAS.forEach(a => { telas.push({ g: 'Áreas', t: a.n, s: a.d, ic: a.ic, go: () => ir(a.k) }); ABAS[a.k]().forEach(([v, n]) => telas.push({ g: 'Telas', t: `${a.n}: ${n}`, ic: a.ic, go: () => ir(v) })); });
    const acoes = [{ g: 'Ações', t: 'Nova conversa no WhatsApp', ic: 'mais', go: () => fx(novaConversa) }, ...(W.ctNovoContrato ? [{ g: 'Ações', t: 'Mandar contrato para assinar', ic: 'doc', go: () => W.ctNovoContrato() }] : []), { g: 'Ações', t: temaEscuro() ? 'Mudar para o modo claro' : 'Mudar para o modo escuro', ic: 'lua', go: () => { trocarTema(); desenharNav(); } }, { g: 'Ações', t: 'Ligar notificações do navegador', ic: 'sino', go: pedirNotificacao }, { g: 'Ações', t: 'Atalhos de teclado', ic: 'teclado', go: atalhosAjuda }];
    let sel = 0, lista = [];
    const pinta = () => {
      const q = $('#ar-pkq').value.trim().toLowerCase(), qd = q.replace(/\D/g, '');
      const bate = s => !q || String(s).toLowerCase().includes(q);
      const convs = q ? itens().filter(i => bate(`${i.nome} ${i.empresa} ${i.sub}`) || (qd.length >= 4 && soD(i.tel).includes(qd))).slice(0, 8).map(i => ({ g: 'Conversas', t: i.nome, s: `${CANAIS[i.canal][0]}${i.empresa ? ' · ' + i.empresa : ''}`, av: i, go: () => abrir(i.key) })) : [];
      const clis = q ? (C.tenants || []).filter(t => bate(`${t.nome} ${t.id} ${t.responsavel || ''}`) || (qd.length >= 4 && soD(t.cnpj).includes(qd))).slice(0, 6).map(t => ({ g: 'Clientes', t: t.nome, s: `código ${t.id}`, ic: 'predio', go: () => { if (!minha(C.view) || areaDe(C.view) !== 'cli') ir('a:cl-emp'); setTimeout(() => W.abrirFicha(null, t), 30); } })) : [];
      lista = [...convs, ...clis, ...telas.filter(x => bate(x.t)), ...acoes.filter(x => bate(x.t))].slice(0, 30); sel = Math.min(sel, Math.max(0, lista.length - 1));
      let g0 = ''; $('#ar-pkl').innerHTML = lista.length ? lista.map((x, n) => { const h = x.g !== g0 ? `<div class="ar-pk-g">${esc(x.g)}</div>` : ''; g0 = x.g; return `${h}<div class="ar-pk-o ${n === sel ? 'on' : ''}" data-pk="${n}" role="option" aria-selected="${n === sel}">${x.av ? cartaoAv(x.av, 26) : I(x.ic || 'seta')}<b>${esc(x.t)}</b>${x.s ? `<span>${esc(x.s)}</span>` : ''}</div>`; }).join('') : '<div class="ar-vazio">Nada encontrado.</div>';
      $$('[data-pk]', ov).forEach(o => { o.onmousemove = () => { if (sel !== +o.dataset.pk) { sel = +o.dataset.pk; marca(); } }; o.onclick = () => usar(+o.dataset.pk); });
    };
    const marca = () => $$('[data-pk]', ov).forEach(o => { const on = +o.dataset.pk === sel; o.classList.toggle('on', on); o.setAttribute('aria-selected', on); if (on) o.scrollIntoView({ block: 'nearest' }); });
    const sai = () => ov.remove();
    const usar = n => { const x = lista[n]; sai(); if (x) setTimeout(x.go, 0); };
    const inp = $('#ar-pkq'); inp.oninput = () => { sel = 0; pinta(); };
    inp.onkeydown = e => { if (e.key === 'ArrowDown') { e.preventDefault(); sel = Math.min(lista.length - 1, sel + 1); marca(); } else if (e.key === 'ArrowUp') { e.preventDefault(); sel = Math.max(0, sel - 1); marca(); } else if (e.key === 'Enter') { e.preventDefault(); usar(sel); } else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); sai(); } };
    ov.addEventListener('mousedown', e => { if (e.target === ov) sai(); });
    pinta(); inp.focus();
  }
  function atalhosAjuda() {
    _modal('Atalhos de teclado', `<table class="ar-tb ar-tb-s"><tbody>${[['Ctrl + K', 'Buscar conversa, cliente, tela ou ação'], ['Alt + 1 a 5', 'Ir para Hoje, Conversas, Vendas, Clientes ou Automações'], ['Alt + ↑ / Alt + ↓', 'Conversa anterior ou próxima da lista'], ['Alt + B', 'Recolher ou abrir o menu'], ['Esc', 'Fechar o painel lateral ou a janela'], ['Enter', 'Enviar a mensagem (Shift + Enter quebra a linha)'], ['/ no campo de mensagem', 'Respostas rápidas']].map(([k, d]) => `<tr><td style="white-space:nowrap"><kbd>${esc(k)}</kbd></td><td>${esc(d)}</td></tr>`).join('')}</tbody></table>`, { foot: '<button class="btn sec" data-close>Fechar</button>' });
  }
  D.addEventListener('keydown', e => {
    if (!C.user) return;
    if ((e.ctrlKey || e.metaKey) && !e.shiftKey && (e.key === 'k' || e.key === 'K')) { e.preventDefault(); return paleta(); }
    if (e.altKey && !e.ctrlKey && /^[1-5]$/.test(e.key)) { e.preventDefault(); const a = AREAS[+e.key - 1]; if (a) { if (a.k === 'conv') ir('inbox'); else ir(a.k); } return; }
    if (e.altKey && (e.key === 'b' || e.key === 'B')) { e.preventDefault(); LS.set('crmnx:navc', !LS.get('crmnx:navc', false)); marcarApp(); desenharNav(); return; }
    if (e.altKey && (e.key === 'ArrowDown' || e.key === 'ArrowUp') && C.view === 'inbox') { const l = $$('#lst .it[data-it]').map(d => d.dataset.it); if (!l.length) return; e.preventDefault(); const k = l.indexOf(C.sel), n = e.key === 'ArrowDown' ? Math.min(l.length - 1, k + 1) : Math.max(0, k - 1); abrir(l[k < 0 ? 0 : n]); return; }
    if (e.key === 'Escape' && $('#ar-gv.on') && !($('#mr') && $('#mr').innerHTML) && !$('#ar-pk') && !W.__nxDlg) { fecharGaveta(); }
  });

  /* ---------------- estilos ---------------- */
  const css = `
:root{--navw:224px;--bg:#F4F5F9;--surf:#fff;--surf2:#FAFAFC}html.ar-navc{--navw:68px}
.app.ar{grid-template-columns:var(--navw) minmax(300px,360px) minmax(0,1fr) 312px!important}
.app.ar.sem-pf{grid-template-columns:var(--navw) minmax(300px,360px) minmax(0,1fr) 0!important}
@media (max-width:1280px){.app.ar{grid-template-columns:var(--navw) minmax(280px,330px) minmax(0,1fr)!important}}
.app.ar.npv,.app.ar.arv{grid-template-columns:var(--navw) minmax(0,1fr)!important}
.app.ar .kb{grid-column:auto}
/* menu */
.nav.ar-nav{padding:16px 10px 12px;gap:2px}.nav.ar-nav .brand{padding:2px 8px 14px}
.ar-k{display:flex!important;align-items:center;gap:9px;width:100%;border:1px solid rgba(255,255,255,.12)!important;background:rgba(255,255,255,.05)!important;color:rgba(255,255,255,.7)!important;border-radius:9px!important;padding:8px 10px!important;margin:0 0 12px;font-size:13px!important}
.ar-k:hover{background:rgba(255,255,255,.1)!important}.ar-k kbd{margin-left:auto;white-space:nowrap;font:600 10.5px/1 inherit;background:rgba(255,255,255,.12);border-radius:5px;padding:3px 5px;color:rgba(255,255,255,.75)}
.ar-areas{display:grid;gap:3px}.ar-areas button{padding:10px 10px!important;font-size:14.5px!important;font-weight:600!important;position:relative}.ar-areas button.on{background:var(--pri)!important;color:#fff!important;box-shadow:0 6px 18px rgba(26,92,255,.35)}
.ar-areas button svg.i{width:19px;height:19px}.ar-areas .n.r{background:#E11D48!important}.ar-areas button.on .n{background:rgba(255,255,255,.25)!important}
.nav.ar-nav .dt{width:8px;height:8px;border-radius:50%;background:#F5B700;margin-left:auto}
.ar-pe{display:grid;gap:1px;margin:10px 0 6px;padding-top:10px;border-top:1px solid rgba(255,255,255,.1)}.ar-pe button{font-size:13px!important;padding:7px 10px!important;color:rgba(255,255,255,.62)!important}.ar-pe button svg.i{width:17px;height:17px}.ar-pe .dot{width:8px;height:8px;border-radius:50%;margin:0 5px;flex:none}
.nav.ar-nav .eu{margin-top:0}
html.ar-navc .nav.ar-nav{padding-left:8px;padding-right:8px;align-items:center}html.ar-navc .nav.ar-nav .brand span,html.ar-navc .nav.ar-nav button>span:not(.n),html.ar-navc .ar-k kbd,html.ar-navc .nav.ar-nav .eu>div,html.ar-navc .nav.ar-nav .eu>button{display:none!important}
html.ar-navc .nav.ar-nav button{justify-content:center;padding:10px 0!important}html.ar-navc .ar-areas .n{position:absolute;top:2px;right:4px;font-size:10px!important;min-width:16px!important;line-height:16px!important;padding:0 4px!important}html.ar-navc .nav.ar-nav .brand{padding:2px 0 14px;justify-content:center}html.ar-navc .nav.ar-nav .brand img{height:20px}html.ar-navc .ar-k{justify-content:center}html.ar-navc .nav.ar-nav .eu{justify-content:center;padding:12px 0 2px}
/* páginas */
.ar-m{display:flex;flex-direction:column;min-width:0;min-height:0;height:100vh;height:100dvh;background:var(--bg)}
.ar-h{display:flex;align-items:center;gap:18px;padding:14px 24px;background:var(--surf);border-bottom:1px solid var(--line);min-height:64px;flex-wrap:wrap}
.ar-t h1{margin:0;font-size:20px;letter-spacing:-.02em;line-height:1.15}.ar-t span{font-size:12.5px;color:var(--mut)}
.ar-abas{display:flex;gap:2px;background:#F0EFF5;border-radius:10px;padding:3px}.ar-abas button{border:0;background:none;padding:7px 13px;border-radius:8px;font-size:13px;font-weight:600;color:var(--mut);white-space:nowrap}.ar-abas button:hover{color:var(--txt)}.ar-abas button.on{background:var(--surf);color:var(--txt);box-shadow:var(--sh)}
.ar-c{flex:1;min-height:0;overflow:auto;display:flex;flex-direction:column}.ar-c>.kb{flex:1;min-height:0}.ar-c>.ctw{height:auto;min-height:0;flex:1}
.ar-pg{padding:18px 24px 40px;display:flex;flex-direction:column;gap:16px;max-width:1720px;width:100%}
.ar-card{background:var(--surf);border:1px solid var(--line);border-radius:14px;padding:16px 18px;min-width:0}.ar-pad{padding:18px 20px}
.ar-card h3{display:flex;align-items:center;gap:8px;margin:0 0 12px;font-size:15px;letter-spacing:-.01em}.ar-card h3 svg.i{color:var(--pri);width:18px;height:18px}.ar-card h3>span{margin-left:auto;font-size:12px;font-weight:700;background:var(--line2);color:var(--mut);border-radius:99px;padding:1px 9px}
.ar-vazio{color:var(--mut);text-align:center;padding:22px 10px;font-size:13.5px;display:flex;flex-direction:column;align-items:center;gap:6px}.ar-vazio svg.i{width:28px;height:28px;color:#B9B7CC}
.ar-kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px}
.ar-kpi{text-align:left;border:1px solid var(--line);background:var(--surf);border-radius:14px;padding:14px 16px;display:flex;flex-direction:column;gap:2px;transition:border-color .15s,box-shadow .15s,transform .15s}.ar-kpi:hover{border-color:#C9D8FF;box-shadow:0 8px 24px rgba(10,23,51,.07);transform:translateY(-1px)}
.ar-kpi b{font-size:28px;letter-spacing:-.03em;line-height:1.1}.ar-kpi span{font-weight:600;font-size:13.5px}.ar-kpi small{font-size:12px;color:var(--mut)}.ar-kpi.bad b{color:var(--bad)}.ar-kpi.warn b{color:var(--warn)}.ar-kpi.bad{border-left:4px solid var(--bad)}.ar-kpi.warn{border-left:4px solid #E8A33B}
.ar-g3{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr) minmax(0,1.1fr);gap:16px;align-items:start}@media (max-width:1440px){.ar-g3{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}.ar-g3>section:last-child{grid-column:1/-1}}
.ar-g2r{display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,1fr);gap:16px;align-items:start}
.ar-lis{display:flex;flex-direction:column}.ar-li{display:flex;gap:10px;align-items:center;padding:9px 6px;border-bottom:1px solid var(--line2);cursor:pointer;border-radius:8px}.ar-li:last-child{border-bottom:0}.ar-li:hover{background:var(--hover)}
.ar-li-t{flex:1;min-width:0}.ar-li-t b{display:block;font-size:13.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.ar-li-t span{display:block;font-size:12.5px;color:var(--mut);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ar-li-d{display:flex;flex-direction:column;align-items:flex-end;gap:3px;flex:none}.ar-li-d small{font-size:11px;color:var(--mut)}
.pill.ar-sla svg.i{width:11px;height:11px}.pill.ar-sla.ok{background:var(--ok-s);color:var(--ok)}.pill.ar-sla.warn{background:var(--warn-s);color:var(--warn)}.pill.ar-sla.bad{background:var(--bad-s);color:var(--bad)}
.pill.ar-ok{background:var(--ok-s);color:var(--ok)}.pill.ar-warn{background:var(--warn-s);color:var(--warn)}.pill.ar-bad{background:var(--bad-s);color:var(--bad)}
.ar-tb{width:100%;border-collapse:separate;border-spacing:0;font-size:13.5px}.ar-tb th{text-align:left;font-size:11.5px;letter-spacing:.06em;text-transform:uppercase;color:var(--mut);font-weight:700;padding:9px 10px;border-bottom:1px solid var(--line);background:var(--surf);position:sticky;top:0;z-index:1;white-space:nowrap}
.ar-tb td{padding:10px 10px;border-bottom:1px solid var(--line2);vertical-align:middle}.ar-tb td small{display:block;font-size:11.5px;color:var(--mut)}.ar-tb .n{text-align:right}.ar-tb td.bad,.ar-tb .bad:not(.btn){color:var(--bad)}.ar-tb td.warn,.ar-tb small.warn{color:var(--warn)}.ar-tb td.ok{color:var(--ok)}
.ar-tb tbody tr[role=button]{cursor:pointer}.ar-tb tbody tr[role=button]:hover td{background:var(--hover)}.ar-tb tbody tr.on td{background:var(--pri-s)}
.ar-tb-s td,.ar-tb-s th{padding:7px 8px}.ar-tb-s th{font-size:10.5px;letter-spacing:.04em}.ar-tb-s td:first-child{min-width:130px}.ar-tb-s td:first-child b{white-space:nowrap}.ar-g3 .rt-c{flex-wrap:wrap}.ar-g3 .rt-t{min-width:150px}.ar-g3 .rt-a{margin-left:auto}.ar-tb td b{font-weight:600}
.ar-so{cursor:pointer;user-select:none}.ar-so:hover,.ar-so.on{color:var(--pri)!important}
.ar-st{display:inline-block;width:8px;height:8px;border-radius:50%;margin-right:7px;vertical-align:1px}
.ar-tbw{padding:0;overflow:hidden}.ar-tbh{display:flex;align-items:center;gap:10px;padding:14px 18px;flex-wrap:wrap}.ar-tbh h3{margin:0}.ar-tbs{max-height:calc(100vh - 230px);overflow:auto}.ar-tbw .ar-tb th:first-child,.ar-tbw .ar-tb td:first-child{padding-left:18px}.ar-tbw .ar-tb th:last-child,.ar-tbw .ar-tb td:last-child{padding-right:18px}.ar-tbw>p.hint{padding:0 18px}
.ar-cl{display:flex;gap:10px;align-items:center}.ar-cl small{display:block}
.ar-sd{display:inline-block;min-width:34px;text-align:center;font-weight:700;border-radius:8px;padding:2px 6px}.ar-sd.ok{background:var(--ok-s);color:var(--ok)}.ar-sd.warn{background:var(--warn-s);color:var(--warn)}.ar-sd.bad{background:var(--bad-s);color:var(--bad)}
.ar-tr{display:inline-flex;vertical-align:-3px;margin:0 6px 0 4px;color:var(--mut)}.ar-tr svg.i{width:15px;height:15px}.ar-tr.ok{color:var(--ok)}.ar-tr.bad{color:var(--bad)}
.ar-plc{display:grid;gap:6px}.ar-plc div{display:flex;gap:10px;align-items:center;font-size:13.5px}.ar-plc span{width:22px;height:22px;border-radius:50%;background:var(--pri-s);color:var(--pri);font-weight:700;font-size:12px;display:flex;align-items:center;justify-content:center}.ar-plc b{flex:1}.ar-plc em{font-style:normal;color:var(--mut);font-size:12.5px}
/* telas antigas dentro da página */
.ar-leg{min-width:0}.md.ar-emb{max-width:none!important;width:100%!important;max-height:none!important;box-shadow:none!important;border:1px solid var(--line);border-radius:14px!important;animation:none!important;background:var(--surf)}
.md.ar-emb .md-h{display:none}.md.ar-emb .md-b{overflow:visible!important;padding:18px 20px}.md.ar-emb .md-f{position:static!important;border-radius:0 0 14px 14px}.md.ar-emb [data-close],.md.ar-emb [data-x]{display:none!important}.md.ar-emb .nx-alca{display:none}
#ar-cfgx .md.ar-emb{border:0}#ar-cfgx .md.ar-emb .md-b{padding:0}
/* conversas */
.ar-fl{display:flex;flex-direction:column;gap:6px;margin:0 0 10px}.ar-fl-r:has(>:only-child){grid-template-columns:1fr}.lst-h h2 .ar-ic{flex:none}.ar-fl-r{display:grid;grid-template-columns:1fr 1fr;gap:6px}.np-l .ar-fl{padding:0 16px}
.ar-sel{position:relative;display:flex;align-items:center;gap:6px;border:1px solid var(--line);border-radius:9px;padding:0 8px;background:var(--surf2);min-width:0;height:34px}.ar-sel svg.i{width:15px;height:15px;color:var(--mut);flex:none}.ar-sel select{border:0;background:none;outline:none;font-size:12.5px;font-weight:600;min-width:0;width:100%;cursor:pointer;color:var(--txt);-webkit-appearance:none;appearance:none}.ar-sel:focus-within{border-color:var(--pri);box-shadow:0 0 0 3px var(--pri-s)}
.ar-chips{display:flex;gap:4px;align-items:center;flex-wrap:wrap}.lst-h h2 .ar-ic{width:30px;height:30px}.lst-h h2{gap:4px!important}.lst-h h2 #ls-nova{padding:5px 10px}#cp-ax,#ar-mais{font-size:0;gap:0;padding:5px 9px}#cp-ax svg.i,#ar-mais svg.i{margin:0}.ar-chips>button[data-fc],.ar-chip{display:inline-flex;align-items:center;gap:5px;border:1px solid var(--line);background:var(--surf);border-radius:99px;padding:4px 9px;font-size:12px;font-weight:600;color:var(--mut)}.ar-chips svg.i,.ar-chip svg.i{width:13px;height:13px}.ar-chips>button.on,.ar-chip.on{background:var(--pri-s);border-color:#C9D8FF;color:var(--pri-d)}.ar-chips i{font-style:normal;background:var(--bad);color:#fff;border-radius:99px;padding:0 6px;font-size:11px;line-height:17px}
.ar-ic{width:30px;height:30px;border:1px solid var(--line);background:var(--surf);border-radius:8px;display:inline-flex;align-items:center;justify-content:center;color:var(--mut);flex:none}.ar-ic:hover{color:var(--txt);background:var(--hover)}.ar-ic.on{background:var(--pri-s);color:var(--pri);border-color:#C9D8FF}.ar-ic svg.i{width:15px;height:15px}
.it.ar-lt{padding-left:10px}.ar-ck{width:16px;height:16px;margin:12px 2px 0 0;flex:none;accent-color:var(--pri)}
.ar-lb{position:sticky;bottom:0;display:flex;gap:6px;align-items:center;padding:10px 12px;background:var(--surf);border-top:1px solid var(--line);box-shadow:0 -8px 24px rgba(10,23,51,.06);flex-wrap:wrap}.ar-lb b{font-size:13px}
.ar-jt{display:flex;gap:8px;align-items:center;padding:8px 16px;background:var(--warn-s);color:#7A5200;font-size:13px;border-bottom:1px solid #F0D9A8}.ar-jt svg.i{width:16px;height:16px;flex:none}
.ar-mais-c{position:absolute;left:16px;bottom:calc(100% - 4px);z-index:25;background:var(--surf);border:1px solid var(--line);border-radius:12px;box-shadow:0 18px 50px rgba(10,23,51,.18);padding:6px;display:flex;flex-direction:column;gap:2px;min-width:220px}.ar-mais-c[hidden]{display:none}
.cp-t .ferr{padding:5px 10px;font-size:12.5px}.ar-mais-c .ferr{border:0;border-radius:8px;justify-content:flex-start;width:100%;padding:8px 10px;font-size:13px}.cp-t{position:relative}
/* popover */
.ar-pop{position:fixed;z-index:90;background:var(--surf);border:1px solid var(--line);border-radius:12px;box-shadow:0 18px 50px rgba(10,23,51,.2);padding:6px;min-width:240px;max-width:340px;animation:fd .12s}
.ar-pop-h{font-size:11px;font-weight:700;letter-spacing:.07em;text-transform:uppercase;color:var(--mut);padding:6px 8px 4px}.ar-pop-b,.ar-pop-i>button:first-child{display:flex;align-items:center;gap:8px;width:100%;border:0;background:none;padding:8px 9px;border-radius:8px;font-size:13px;font-weight:600;text-align:left;color:var(--txt)}.ar-pop-b:hover,.ar-pop-i>button:first-child:hover{background:var(--hover)}.ar-pop-b svg.i,.ar-pop-i svg.i{width:16px;height:16px;color:var(--mut)}
.ar-pop-i{display:flex;align-items:center;gap:4px}.ar-pop-s{height:1px;background:var(--line2);margin:4px 0}.ar-pop-f{padding:4px 8px 6px}.ar-pop-f label{display:block;font-size:12px;font-weight:600;margin-bottom:4px}.ar-pop .dot{width:8px;height:8px;border-radius:50%}
/* vendas */
.ar-kf{display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin-right:auto}.ar-kf .ar-sel{min-width:170px}
.kc .ar-kx{margin-top:8px;padding-top:8px;border-top:1px dashed var(--line2);display:grid;gap:5px}
.ar-kn{display:flex;gap:8px;align-items:center;font-size:12px;color:var(--mut)}.ar-kn b{color:var(--txt);font-size:13.5px}.ar-kn b small{font-weight:500;color:var(--mut);font-size:11px}.ar-kn b.mut{color:var(--mut);font-weight:600;font-size:12px}
.ar-sc{margin-left:auto;font-weight:700;border-radius:99px;padding:1px 8px;font-size:11.5px}.ar-sc.quente{background:#FBE7E7;color:#B42318}.ar-sc.morno{background:#FBF1DF;color:#A86A12}.ar-sc.frio{background:#E8F0FF;color:#0B47D6}
.ar-mot{margin:0!important;font-size:11.5px!important;color:var(--mut)}.ar-pa span{display:flex;gap:5px;align-items:center;font-size:12px;color:var(--txt)}.ar-pa svg.i{width:13px;height:13px;color:var(--mut)}.ar-pa .bad:not(.btn){color:var(--bad)}.ar-pa .warn{color:var(--warn)}
.ar-soma{font-style:normal;font-size:11.5px;color:var(--mut);font-weight:600;margin-left:6px}
/* painel lateral */
.ar-gv{position:fixed;top:0;right:0;bottom:0;width:min(560px,94vw);z-index:45;background:var(--bg);border-left:1px solid var(--line);box-shadow:-18px 0 50px rgba(10,23,51,.16);display:flex;flex-direction:column;transform:translateX(105%);transition:transform .22s ease}.ar-gv.on{transform:none}
.ar-gv-h{display:flex;align-items:center;gap:8px;padding:12px 16px;background:var(--surf);border-bottom:1px solid var(--line);min-height:58px}.ar-gv-h b{font-size:16px}.ar-gv-b{flex:1;overflow:auto;padding:14px;display:flex;flex-direction:column;gap:12px}
.ar-gv-b .ar-fx{display:flex;flex-direction:column;gap:12px;margin:14px 0}.ar-gv .fx-k{grid-template-columns:repeat(3,minmax(0,1fr))!important}.ar-gv .ar-fx .ar-card{background:var(--surf2)}.ar-sdg{display:flex;gap:14px;align-items:center}.ar-sdg b{font-size:32px;letter-spacing:-.03em}.ar-sdg b small{font-size:13px;color:var(--mut);font-weight:600}.ar-sdg b.ok{color:var(--ok)}.ar-sdg b.warn{color:var(--warn)}.ar-sdg b.bad{color:var(--bad)}.ar-sdg span{font-size:13.5px;display:flex;align-items:center}
.ar-pl{margin:0;padding-left:18px;display:grid;gap:8px}.ar-pl li{font-size:13.5px}.ar-pl li{display:list-item}.ar-pl li span{margin-right:8px}
.ar-kv{display:grid;grid-template-columns:auto 1fr;gap:7px 14px;font-size:13.5px}.ar-kv span{color:var(--mut)}.ar-kv b{text-align:right;font-weight:600}.ar-kv b.bad{color:var(--bad)}
/* contrato em etapas */
.ar-et{display:flex;gap:6px;margin:0 0 14px}.ar-et button{flex:1;display:flex;gap:8px;align-items:center;border:1px solid var(--line);background:var(--surf);border-radius:10px;padding:8px 10px;font-size:13px;font-weight:600;color:var(--mut)}.ar-et i{font-style:normal;width:22px;height:22px;border-radius:50%;background:var(--line2);display:flex;align-items:center;justify-content:center;font-size:12px}.ar-et button.on{border-color:var(--pri);color:var(--pri-d);background:var(--pri-s)}.ar-et button.on i,.ar-et button.ok i{background:var(--pri);color:#fff}
.ar-sis-a{display:grid;grid-template-columns:1fr 1fr;gap:8px}.ar-sis-b{display:flex;gap:10px;align-items:flex-start;text-align:left;border:1px solid var(--line);background:var(--surf);border-radius:12px;padding:10px 12px;color:var(--txt)}.ar-sis-b:hover{border-color:#C9D8FF;background:var(--hover)}.ar-sis-b svg.i{color:var(--pri);margin-top:2px}.ar-sis-b b{display:block;font-size:13.5px}.ar-sis-b small{display:block;font-size:12px;color:var(--mut);margin-top:2px}.ar-sis-b.perigo svg.i{color:var(--bad)}
.ar-an{margin-top:12px;border:1px solid var(--line2);border-radius:12px;overflow:hidden}.ar-an-h{display:flex;gap:8px;align-items:center;padding:10px 12px;font-size:14px}.ar-an-h small{margin-left:auto;color:var(--mut);font-size:11.5px}.ar-an-h.ok{background:var(--ok-s);color:var(--ok)}.ar-an-h.warn{background:var(--warn-s);color:var(--warn)}.ar-an-h.bad{background:var(--bad-s);color:var(--bad)}.ar-an-h b{color:inherit}
.ar-an ul{list-style:none;margin:0;padding:6px 12px 10px}.ar-an li{display:flex;gap:9px;align-items:center;padding:6px 0;border-bottom:1px solid var(--line2);font-size:13px}.ar-an li:last-child{border:0}.ar-an li i{width:8px;height:8px;border-radius:50%;flex:none;background:var(--ok)}.ar-an li.warn i{background:#E8A33B}.ar-an li.bad i{background:var(--bad)}.ar-an li span{flex:1}
.ar-res{margin-top:12px;background:var(--surf2);border:1px solid var(--line2);border-radius:10px;padding:12px}
/* automações */
.ar-rgs{display:grid;gap:8px}.ar-rg{display:flex;gap:12px;align-items:center;border:1px solid var(--line2);border-radius:12px;padding:11px 12px}.ar-rg-t{flex:1;min-width:0;display:grid;gap:3px}.ar-rg-t span{font-size:13.5px}.ar-rg-t em{font-style:normal;display:inline-block;min-width:58px;font-size:11px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--pri);margin-right:6px}.ar-rg-a em{color:var(--ok)!important}.ar-rg-b{display:flex;gap:4px}
.ar-tst{margin-bottom:10px}.ar-tst small{display:block;font-size:11.5px;color:var(--mut);font-weight:600;margin-bottom:4px}.ar-tst .m{max-width:100%;margin:0;background:#E7F7EE}
/* Ctrl+K */
.ar-pk-ov{position:fixed;inset:0;z-index:2147483001;background:rgba(6,14,36,.45);display:flex;justify-content:center;padding-top:12vh;animation:fd .12s}
.ar-pk{width:min(640px,92vw);max-height:70vh;background:var(--surf);border-radius:16px;box-shadow:0 30px 80px rgba(6,14,36,.35);display:flex;flex-direction:column;overflow:hidden;border:1px solid var(--line)}
.ar-pk-i{display:flex;align-items:center;gap:10px;padding:14px 16px;border-bottom:1px solid var(--line)}.ar-pk-i svg.i{color:var(--mut)}.ar-pk-i input{flex:1;border:0;outline:none;background:none;font-size:16px}.ar-pk kbd,.ar-pk-r kbd,.ar-tb kbd{font:600 11px/1 inherit;border:1px solid var(--line);border-bottom-width:2px;border-radius:5px;padding:3px 6px;color:var(--mut);background:var(--surf2)}
.ar-pk-l{overflow:auto;padding:6px}.ar-pk-g{font-size:11px;font-weight:700;letter-spacing:.07em;text-transform:uppercase;color:var(--mut);padding:8px 10px 4px}
.ar-pk-o{display:flex;align-items:center;gap:10px;padding:9px 10px;border-radius:9px;cursor:pointer}.ar-pk-o.on{background:var(--pri-s)}.ar-pk-o b{font-weight:600;font-size:14px}.ar-pk-o span{margin-left:auto;font-size:12px;color:var(--mut);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:45%}.ar-pk-o>svg.i{color:var(--mut)}.ar-pk-o .av .cn{display:none}
.ar-pk-r{display:flex;gap:16px;padding:9px 16px;border-top:1px solid var(--line);font-size:12px;color:var(--mut)}
/* modo escuro */
html.ar-esc{--bg:#0B1226;--surf:#111A33;--surf2:#0E1630;--card:#111A33;--line:#24304F;--line2:#1C2744;--txt:#E6ECFA;--mut:#93A0C2;--hover:#17223F;--soft:#0E1630;--pri-s:#16295A;--ok-s:#0F2E25;--warn-s:#33270F;--bad-s:#3A1620;color-scheme:dark}
html.ar-esc body{background:var(--bg);color:var(--txt)}
html.ar-esc .lst,html.ar-esc .ch-h,html.ar-esc .cp,html.ar-esc .pf,html.ar-esc .md,html.ar-esc .kb-top,html.ar-esc .kc,html.ar-esc .np-l,html.ar-esc .np-h,html.ar-esc .np-f,html.ar-esc .np-pr,html.ar-esc .np-p,html.ar-esc .np-bb.cliente,html.ar-esc .sug,html.ar-esc .lbr-c,html.ar-esc .st-menu,html.ar-esc .rt-c,html.ar-esc .ct-sec,html.ar-esc .ct-i,html.ar-esc .dia span,html.ar-esc .semsel .ic{background:var(--surf)!important;color:var(--txt);border-color:var(--line)!important}
html.ar-esc .inp,html.ar-esc .btn.sec,html.ar-esc .ib,html.ar-esc .ferr,html.ar-esc .tabs button.on,html.ar-esc .chk,html.ar-esc select,html.ar-esc textarea,html.ar-esc input{background-color:var(--surf2);color:var(--txt);border-color:var(--line)}
html.ar-esc .tabs,html.ar-esc .ar-abas{background:var(--surf2)}html.ar-esc .ar-abas button.on,html.ar-esc .tabs button.on{background:var(--hover)!important}
html.ar-esc .ch-b{background-color:#0A1124!important;background-image:radial-gradient(rgba(120,150,255,.06) 1px,transparent 1px)!important}html.ar-esc .ch{background:var(--bg)}
html.ar-esc .m{background:#16213F;color:var(--txt)}html.ar-esc .m.bot{background:#1B2752}html.ar-esc .m.nota{background:#2E2710;border-color:#6B5A1E}html.ar-esc .m.sis{background:rgba(22,33,63,.9)}html.ar-esc .m .ax,html.ar-esc .m .pg{background:var(--surf2);color:var(--txt)}
html.ar-esc .col{background:#0E1630}html.ar-esc .col-h span{background:var(--surf);color:var(--mut)}html.ar-esc .mt div{background:var(--surf2);border-color:var(--line2)}
html.ar-esc .md-f{background:var(--surf2)}html.ar-esc .it.on{background:var(--pri-s)}html.ar-esc .cp-r{background:var(--surf2)}html.ar-esc .cp.nt .cp-r{background:#2E2710}html.ar-esc .aviso{background:var(--warn-s);color:#F3D28A}html.ar-esc .ar-jt{color:#F3D28A;border-color:#4A3A15}
html.ar-esc .pill{background:#1C2744;color:var(--mut)}html.ar-esc .ar-tst .m{background:#123326}
html.ar-esc .nxd{background:#111A33!important;color:var(--txt)!important}html.ar-esc .nxd p{color:var(--mut)!important}html.ar-esc .nxd input{background:var(--surf2)!important;color:var(--txt)!important;border-color:var(--line)!important}html.ar-esc .nxd-b .nao{color:var(--txt)!important;border-color:var(--line)!important}
html.ar-esc .lgx-c,html.ar-esc .lgx{color:#fff}html.ar-esc .ar-sc.quente{background:#3A1620}html.ar-esc .ar-sc.morno{background:#33270F}html.ar-esc .ar-sc.frio{background:#16295A}
html.ar-esc [style*="background:#fff"],html.ar-esc [style*="background: #fff"],html.ar-esc [style*="background:#FFF"]{background:var(--surf)!important}
html.ar-esc table th{background:var(--surf)}html.ar-esc .ar-tb tbody tr[role=button]:hover td{background:var(--hover)}
`;
  const st = D.createElement('style'); st.id = 'crm-areas-css'; st.textContent = css; D.head.appendChild(st);

  window.__ar = { EXT, AREAS, ABAS, ir, telaAntiga, abrirGaveta, fecharGaveta, tendencia, bloquear: (t, box) => bloquear(t, box || D.createElement('div')), confirmar, popover, csv, registrarLog, kpi, ligarListas, slaPill, prox, aberto, precisa, valorDe, mensal, planoN, SIT, riscoT, LS, fx, fdh2, pedirPagina: () => pedirPagina() };

  /* se o sistema já está aberto quando este arquivo chega, redesenha */
  try { if (C.user && $('#root .app')) desenhar(); } catch (e) { self.__eng && __eng(e); }
})();
