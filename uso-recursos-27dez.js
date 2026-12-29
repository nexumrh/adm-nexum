/* =====================================================================
   Painel do Dono (27/12/2026): Uso dos recursos por empresa
   Pedido da Wevellen (lista de 27/12, item 5): para cada cliente, os recursos
   que ele usa (ponto, holerite, férias, documentos, Portal) e os que nunca
   usou. Mostra quem treinar, quem está perto de cancelar por usar pouco e
   para quem oferecer o plano acima.
   - Menu CLIENTES > Uso dos recursos. Só a proprietária (as regras só deixam
     a conta dona ler os dados das empresas).
   - Mede pelos dados de cada empresa, contando no servidor do Firebase
     (contagem não baixa os registros: uma leitura a cada 1.000 contados).
     Nenhum nome, CPF ou salário é lido ou guardado: só quantidades.
   - As telas do RH vêm do nexum-rh (modulos/rh-uso-telas-27dez.js), que
     registra em tenants/{empresa}/meta/uso o nome de cada tela aberta.
     A contagem das telas começa quando esse arquivo vai ao ar.
   - O resultado fica guardado só neste navegador (nx:uso27:res).
   - window.nxUsoRecursos27 = { medir, resultado } para outras telas.
   Nada a colar no Firebase.
   Voltar: tirar a linha <script src="uso-recursos-27dez.js"> do index.html.
   ===================================================================== */
(function () {
  'use strict';
  if (window.__uso27) return;
  if (typeof NAV === 'undefined' || typeof go !== 'function' || typeof modal !== 'function' || typeof A === 'undefined') return;
  window.__uso27 = 1;
  const W = window, D = document, V = 'usorec', TIT = 'Uso dos recursos';
  const ok = f => { try { return f(); } catch (e) { self.__eng && __eng(e); return undefined; } };
  const E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const SV = (d, w) => `<svg viewBox="0 0 24 24" width="${w || 18}" height="${w || 18}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const IC = {
    uso: '<path d="M3 3v18h18"/><path d="M7 15l3-4 3 2 5-7"/>',
    ponto: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    holerite: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>',
    ferias: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    docs: '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M8 13h8M8 17h5"/>',
    portal: '<rect x="6" y="2" width="12" height="20" rx="2"/><path d="M11 18h2"/>',
    treinar: '<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c2 2 10 2 12 0v-5"/>',
    risco: '<path d="M12 3 2 20h20z"/><path d="M12 10v4M12 17h.01"/>',
    subir: '<path d="M12 19V5M5 12l7-7 7 7"/>',
    medir: '<path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/>',
    whats: '<path d="M21 12a9 9 0 0 1-13.3 7.9L3 21l1.2-4.5A9 9 0 1 1 21 12z"/>',
    tela: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
    ok: '<path d="m5 12 5 5 9-10"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>', info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>'
  };
  const PROJ = 'nexum-30044';
  const LIMITE = { essencial: 10, profissional: 50, empresa: Infinity };
  const PLANO_NOME = { essencial: 'Essencial', profissional: 'Profissional', empresa: 'Empresarial' };
  const ACIMA = { essencial: 'Profissional', profissional: 'Empresarial' };
  /* recursos principais (os que ela pediu) e extras; campo de data e janela de tempo de cada um */
  const PRINC = [
    { k: 'ponto', nome: 'Ponto', col: 'ponto', campo: 'data', dias: 30, quando: 'batidas nos últimos 30 dias', ic: 'ponto', telas: ['ponto', 'bio', 'tempo'] },
    { k: 'holerite', nome: 'Holerite', col: 'holerites', campo: 'comp', meses: 2, quando: 'holerites publicados nos últimos 2 meses', ic: 'holerite', telas: ['folha'] },
    { k: 'ferias', nome: 'Férias', col: 'ferias', campo: 'inicio', dias: 365, quando: 'férias lançadas com início no último ano ou à frente', ic: 'ferias', telas: ['ferias', 'planfer'] },
    { k: 'docs', nome: 'Documentos', col: 'docs', campo: 'enviadoEm', dias: 90, quando: 'documentos enviados nos últimos 90 dias', ic: 'docs', telas: ['docs'] },
    { k: 'portal', nome: 'Portal', col: 'acessos', campo: 'ultimoAcesso', dias: 30, quando: 'funcionários que entraram no Portal nos últimos 30 dias', ic: 'portal', telas: ['portal'] }
  ];
  const EXTRAS = [
    { k: 'solic', nome: 'Pedidos pelo Portal', col: 'solic', campo: 'criadoEm', dias: 30 },
    { k: 'chat', nome: 'Chat com o RH', col: 'chat', campo: 'em', dias: 30 },
    { k: 'ocorr', nome: 'Ocorrências e atestados', col: 'ocorr', campo: 'data', dias: 90 },
    { k: 'bh', nome: 'Banco de horas', col: 'bh', campo: 'data', dias: 90 },
    { k: 'bio', nome: 'Rostos cadastrados (ponto pelo rosto)', col: 'faces', campo: null },
    { k: 'admis', nome: 'Admissões', col: 'admis', campo: null }
  ];
  /* telas principais do NEXUM RH (para "nunca abriu"); nomes iguais ao menu do RH */
  const TELAS_RH = [['dash', 'Dashboard'], ['colab', 'Funcionários'], ['docs', 'Contratos e documentos'], ['ponto', 'Cartão Ponto'], ['bio', 'Ponto Biométrico IA'], ['atest', 'Atestados'], ['ferias', 'Férias'], ['bh', 'Banco de Horas'], ['escala', 'Escalas'], ['desemp', 'Avaliação de desempenho'], ['venc', 'Vencimentos'], ['sst', 'Saúde e segurança'], ['adv', 'Advertências'], ['com', 'Comunicados'], ['atend', 'Atendimentos do portal'], ['chat', 'Chat Colaboradores'], ['portal', 'Portal do Colaborador'], ['fin', 'Financeiro'], ['adiant', 'Adiantamentos & Vales'], ['folha', 'Holerite'], ['obrig', 'Obrigações e eSocial'], ['adm', 'Admissão'], ['resc', 'Demissão'], ['relat', 'Relatórios'], ['config', 'Configurações']];

  const dono = () => ok(() => A.papel === 'dono' && (typeof papelAtual !== 'function' || papelAtual() === 'dono')) === true;
  const isoD = n => new Date(Date.now() - n * 864e5 - 3 * 3600e3).toISOString().slice(0, 10);
  const isoDT = n => new Date(Date.now() - n * 864e5).toISOString();
  const ymAtras = m => { const d = new Date(Date.now() - 3 * 3600e3); d.setUTCDate(1); d.setUTCMonth(d.getUTCMonth() - m); return d.toISOString().slice(0, 7); };
  const fdh = v => { const t = typeof v === 'number' ? v : Date.parse(v || ''); return t ? new Date(t).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }).replace(',', '') : '—'; };
  const fdia = v => { const t = Date.parse(v || ''); return t ? new Date(t).toLocaleDateString('pt-BR') : '—'; };
  const plural = (n, s, p) => `${n} ${n === 1 ? s : (p || s + 's')}`;
  const soD = s => String(s || '').replace(/\D/g, '');
  const ehTeste = t => !!t && (!!t.robo || /^TESTE\s*[·-]/i.test(String(t.nome || '')) || !!(W.nxTenantsTeste27 && W.nxTenantsTeste27.has && W.nxTenantsTeste27.has(t.id)));
  const tenants = () => (ok(() => A.tenants) || []).filter(t => t && t.id && !ehTeste(t)).slice().sort((a, b) => String(a.nome || '').localeCompare(String(b.nome || ''), 'pt-BR'));
  const log = (acao, txt) => ok(() => { if (typeof logEq === 'function') logEq(acao, txt); });

  /* ---------- contagem no servidor do Firebase (não baixa os registros) ----------
     29/12/2026: a medição ficava presa em "Medindo 0 de N" quando um pedido ao
     Firebase não respondia (nada tinha tempo limite). Agora cada pedido tem
     tempo limite, no máximo 6 vão ao mesmo tempo, os documentos têm uma
     segunda via pela internet (REST) e cada empresa tem 90 segundos no total.
     Se uma empresa não responde, a linha dela mostra o motivo e as outras seguem. */
  const T_PEDIDO = 20000, T_LOGIN = 15000, T_DOC = 8000, T_EMPRESA = 90000, MAX_JUNTOS = 6;
  class Demorou extends Error {}
  const comTempo = (p, ms, msg) => { let h; return Promise.race([Promise.resolve(p).finally(() => clearTimeout(h)), new Promise((_, er) => { h = setTimeout(() => er(new Demorou(msg)), ms); })]); };
  let tok = { v: '', ate: 0 };
  async function token() {
    if (tok.v && Date.now() < tok.ate) return tok.v;
    const u = ok(() => FB.auth.currentUser); if (!u) throw new Error('o login do Painel saiu; entre de novo');
    const v = await comTempo(u.getIdToken(), T_LOGIN, 'o login do Painel não respondeu em 15 segundos; entre de novo');
    tok = { v, ate: Date.now() + 4 * 60e3 }; return v;
  }
  /* fila: no máximo MAX_JUNTOS pedidos ao Firebase ao mesmo tempo */
  let juntos = 0; const espera = [];
  const vez = () => juntos < MAX_JUNTOS ? (juntos++, Promise.resolve()) : new Promise(r => espera.push(r));
  const solta = () => { const n = espera.shift(); if (n) n(); else juntos--; };
  async function pedir(url, init) {
    await vez();
    const ac = typeof AbortController === 'function' ? new AbortController() : null;
    try {
      const h = { ...(init.headers || {}), Authorization: 'Bearer ' + await token() };
      const ida = fetch(url, { ...init, headers: h, signal: ac ? ac.signal : undefined });
      const r = await comTempo(ida, T_PEDIDO, 'o Firebase não respondeu em 20 segundos').catch(e => { if (ac) ok(() => ac.abort()); throw e instanceof Demorou ? e : new Error('sem conexão com o Firebase'); });
      if (!r.ok) {
        let m = ''; try { const j = await comTempo(r.json(), 5000, ''); m = String(((Array.isArray(j) ? j[0] : j) || {}).error ? ((Array.isArray(j) ? j[0] : j).error.message || '') : ''); } catch (e) { /* sem texto */ }
        if (r.status === 401) tok = { v: '', ate: 0 };
        const e = new Error(r.status === 403 || r.status === 401 ? 'o Firebase recusou a leitura' + (/app ?check/i.test(m) ? ' (App Check)' : '') : r.status === 429 ? 'o Firebase pediu para esperar (muitas leituras)' : 'o Firebase respondeu com erro ' + r.status);
        e.status = r.status; e.det = m.slice(0, 160); throw e;
      }
      return await comTempo(r.json(), T_PEDIDO, 'o Firebase não terminou de responder em 20 segundos');
    } finally { solta(); }
  }
  async function contar(tid, col, campo, desde, op) {
    const sq = { from: [{ collectionId: col }] };
    if (campo) sq.where = { fieldFilter: { field: { fieldPath: campo }, op: op || 'GREATER_THAN_OR_EQUAL', value: { stringValue: desde } } };
    const j = await pedir(`https://firestore.googleapis.com/v1/projects/${PROJ}/databases/(default)/documents/tenants/${encodeURIComponent(tid)}:runAggregationQuery`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ structuredAggregationQuery: { structuredQuery: sq, aggregations: [{ alias: 'n', count: {} }] } })
    });
    const x = (Array.isArray(j) ? j : [j]).find(y => y && y.result);
    if (!x) throw new Error('o Firebase não mandou a contagem');
    return +((((x || {}).result || {}).aggregateFields || {}).n || {}).integerValue || 0;
  }
  /* valor do Firestore pela internet (REST) para objeto comum */
  const valor = v => { if (!v || typeof v !== 'object') return null; if ('stringValue' in v) return v.stringValue; if ('integerValue' in v) return +v.integerValue; if ('doubleValue' in v) return +v.doubleValue; if ('booleanValue' in v) return !!v.booleanValue; if ('timestampValue' in v) return v.timestampValue; if ('nullValue' in v) return null;
    if ('mapValue' in v) { const o = {}; Object.entries((v.mapValue || {}).fields || {}).forEach(([k, x]) => { o[k] = valor(x); }); return o; } if ('arrayValue' in v) return ((v.arrayValue || {}).values || []).map(valor); return null; };
  /* lê um documento: primeiro pelo Firebase do Painel (8 s); se não responder, pela internet (REST) */
  async function lerDoc(caminho) {
    try { const s = await comTempo(FB.db.doc(caminho).get(), T_DOC, 'demorou'); return s.exists ? (s.data() || {}) : null; }
    catch (e) {
      try { const j = await pedir(`https://firestore.googleapis.com/v1/projects/${PROJ}/databases/(default)/documents/${caminho.split('/').map(encodeURIComponent).join('/')}`, { method: 'GET', headers: {} }); return valor({ mapValue: { fields: j.fields || {} } }); }
      catch (e2) { if (e2.status === 404) return null; throw e2; }
    }
  }
  const desdeDe = f => f.meses ? ymAtras(f.meses) : f.campo === 'enviadoEm' || f.campo === 'criadoEm' || f.campo === 'em' || f.campo === 'ultimoAcesso' ? isoDT(f.dias) : isoD(f.dias);

  /* ---------- medida de uma empresa ---------- */
  async function medirUma(t, saude) {
    const r = { tid: t.id, nome: t.nome, plano: t.plano || 'essencial', em: Date.now(), p: {}, x: {}, erros: 0 };
    const tarefas = [], motivos = [], err = e => { const m = String((e && e.message) || e || 'erro'); motivos.push(m); return m; };
    PRINC.forEach(f => tarefas.push(contar(t.id, f.col, f.campo, desdeDe(f)).then(n => { r.p[f.k] = n; }, e => { r.p[f.k] = null; r.erros++; err(e); })));
    EXTRAS.forEach(f => tarefas.push(contar(t.id, f.col, f.campo, f.campo ? desdeDe(f) : '').then(n => { r.x[f.k] = n; }, e => { r.x[f.k] = null; r.erros++; err(e); })));
    tarefas.push(contar(t.id, 'colab', null).then(n => { r.colabTotal = n; }, e => { r.colabTotal = null; err(e); }));
    tarefas.push(contar(t.id, 'acessos', null).then(n => { r.portalLiberado = n; }, e => { r.portalLiberado = null; err(e); }));
    tarefas.push(contar(t.id, 'logins', 'em', isoDT(30)).then(n => { r.logins30 = n; }, e => { r.logins30 = null; err(e); }));
    tarefas.push(contar(t.id, 'colab', 'status', 'ativo', 'EQUAL').then(n => { r.ativos = n; }, e => { r.ativos = null; err(e); }));
    tarefas.push(lerDoc(`tenants/${t.id}/meta/uso`).then(d0 => { const d = d0 || {}; r.telas = {}; Object.entries(d.telas || {}).forEach(([k, v]) => { if (v && typeof v === 'object') r.telas[k] = { n: +v.n || 0, ult: String(v.ult || ''), nome: String(v.nome || '').slice(0, 60) }; }); r.telasDesde = d.em ? String(d.em) : ''; }, () => { r.telas = null; }));
    await comTempo(Promise.all(tarefas), T_EMPRESA, 'a empresa não terminou de responder em 90 segundos');
    /* nada contado: não é "não usa nada", é falha da medida */
    if (PRINC.every(f => r.p[f.k] == null)) throw new Error(motivoMais(motivos) || 'nada pôde ser contado');
    if (r.erros) r.aviso = motivoMais(motivos);
    const s = (saude && saude[t.id]) || {}; r.ultRh = s.ur || '';
    return classificar(r, t);
  }
  const motivoMais = l => { const c = {}; l.forEach(m => { c[m] = (c[m] || 0) + 1; }); return Object.keys(c).sort((a, b) => c[b] - c[a])[0] || ''; };
  /* ---------- quem treinar, quem está em risco, para quem oferecer o plano acima ---------- */
  function classificar(r, t) {
    const usa = PRINC.filter(f => (r.p[f.k] || 0) > 0).map(f => f.k), nao = PRINC.filter(f => r.p[f.k] === 0).map(f => f.k);
    r.usa = usa; r.nao = nao;
    const ativos = r.ativos != null ? r.ativos : (r.colabTotal || 0), lim = LIMITE[r.plano] || Infinity;
    const diasRh = r.ultRh ? Math.floor((Date.now() - Date.parse(r.ultRh)) / 864e5) : null;
    const telas30 = r.telas ? Object.values(r.telas).filter(x => x.ult && Date.parse(x.ult) >= Date.now() - 30 * 864e5).length : null;
    r.telas30 = telas30;
    const motivosRisco = [];
    if (!ativos) motivosRisco.push('Nenhum funcionário ativo cadastrado');
    if (usa.length <= 1) motivosRisco.push(usa.length ? 'Usa só 1 dos 5 recursos principais' : 'Não usa nenhum dos 5 recursos principais');
    else if (usa.length === 2) motivosRisco.push('Usa só 2 dos 5 recursos principais');
    if (diasRh != null && diasRh >= 14) motivosRisco.push(`O RH está sem entrar há ${diasRh} dias`);
    if (r.logins30 === 0) motivosRisco.push('Ninguém entrou no RH nem no Portal em 30 dias');
    r.risco = motivosRisco;
    r.treinar = nao.length && ativos ? nao.slice() : [];
    const motivosUp = [];
    if (lim !== Infinity && ativos >= Math.ceil(lim * 0.8)) motivosUp.push(ativos >= lim ? `Chegou ao limite do plano (${ativos} de ${lim} funcionários)` : `Perto do limite do plano (${ativos} de ${lim} funcionários)`);
    if (ACIMA[r.plano] && usa.length >= 4 && (r.x.solic || 0) + (r.x.chat || 0) >= 10) motivosUp.push('Usa quase todos os recursos e o Portal com frequência');
    r.upgrade = ACIMA[r.plano] ? motivosUp : [];
    r.planoAcima = ACIMA[r.plano] || '';
    r.limite = lim === Infinity ? null : lim;
    r.trial = !!t.trial;
    return r;
  }

  /* ---------- guardado neste navegador ---------- */
  const U = { res: {}, em: 0, rodando: false, inicio: 0, run: 0, falhas: [], feitos: 0, total: 0, filtro: 'todas', busca: '' };
  ok(() => { const c = JSON.parse(localStorage.getItem('nx:uso27:res') || 'null'); if (c && c.res) { U.res = c.res; U.em = c.em || 0; } });
  const salvarCache = () => ok(() => localStorage.setItem('nx:uso27:res', JSON.stringify({ em: U.em, res: U.res })));

  async function medir(ids) {
    if (!dono()) return;
    if (U.rodando && Date.now() - U.inicio < 4 * 60e3) return;
    const run = (U.run || 0) + 1; U.run = run; U.rodando = true; U.inicio = Date.now(); U.falhas = [];
    const meu = () => U.run === run;
    try {
      const ts = tenants().filter(t => !ids || ids.includes(t.id));
      U.total = ts.length; U.feitos = 0; ok(pintar);
      let saude = {};
      try { const d = await lerDoc('plataforma/saudeCli'); saude = (d && d.empresas) || {}; } catch (e) { /* sem medida de saúde: segue sem "RH sem entrar" */ }
      const fila = ts.slice(), trab = async () => {
        while (fila.length && meu()) {
          const t = fila.shift();
          try { const r = await medirUma(t, saude); if (meu()) U.res[t.id] = r; }
          catch (e) {
            if (!meu()) return;
            const msg = String((e && e.message) || e || 'erro'), ant = U.res[t.id];
            U.falhas.push({ tid: t.id, nome: t.nome, msg });
            U.res[t.id] = ant && !ant.falhou && !ant.semMedida ? { ...ant, ultFalha: { msg, em: Date.now() } } : { tid: t.id, nome: t.nome, plano: t.plano, falhou: msg, em: Date.now() };
          }
          if (!meu()) return;
          U.feitos++; pintarProgresso();
        }
      };
      await Promise.all([trab(), trab(), trab()]);
      if (!meu()) return;
      if (U.falhas.length < ts.length) U.em = Date.now();
      salvarCache();
      log('uso-recursos', `Mediu o uso dos recursos de ${plural(ts.length, 'empresa')}` + (U.falhas.length ? `; não deu em ${U.falhas.length}: ${U.falhas[0].msg}` : ''));
    } finally { if (meu()) { U.rodando = false; ok(pintar); } }
  }

  /* ---------- tela ---------- */
  function abrir(v) {
    A.view = v; D.querySelectorAll('.side .nav button[data-v]').forEach(b => b.classList.toggle('on', b.dataset.v === v));
    const sd = D.getElementById('side'); if (sd) sd.classList.remove('open');
    const tv = D.getElementById('t-view'); if (tv) tv.textContent = TIT;
    pintar();
    if (dono() && !U.rodando && (!U.em || Date.now() - U.em > 6 * 3600e3) && tenants().length) medir();
    else if (U.rodando) pintarProgresso();
  }
  function pintarProgresso() { const p = D.getElementById('ur27-prog'); if (p) p.innerHTML = progresso(); }
  const progresso = () => U.rodando ? `<div class="ur27-prog" role="status"><span class="ur27-bar"><i style="width:${U.total ? Math.round(U.feitos / U.total * 100) : 0}%"></i></span><span>Medindo ${U.feitos} de ${U.total} empresas…</span></div>` : '';
  function lista() {
    const ts = tenants(), b = U.busca.trim().toLowerCase();
    return ts.map(t => U.res[t.id] || { tid: t.id, nome: t.nome, plano: t.plano, semMedida: true })
      .filter(r => !b || String(r.nome || '').toLowerCase().includes(b))
      .filter(r => U.filtro === 'todas' || (U.filtro === 'treinar' && (r.treinar || []).length) || (U.filtro === 'risco' && (r.risco || []).length) || (U.filtro === 'upgrade' && (r.upgrade || []).length));
  }
  function pintar() {
    if (A.view !== V) return;
    const el = D.getElementById('view'); if (!el) return;
    if (!dono()) { el.innerHTML = `<section class="panel"><h2>${TIT}</h2><p class="hint" style="margin:0">Só a proprietária da plataforma abre esta tela.</p></section>`; return; }
    const todos = tenants().map(t => U.res[t.id]).filter(r => r && !r.falhou);
    const nT = todos.filter(r => r.treinar.length).length, nR = todos.filter(r => r.risco.length).length, nU = todos.filter(r => r.upgrade.length).length;
    const l = lista();
    el.innerHTML = `<section class="panel ur27-hero"><div class="ur27-ht"><span class="ur27-hi">${SV(IC.uso, 24)}</span><div><h2>${TIT}</h2>
        <p>O que cada empresa usa de ponto, holerite, férias, documentos e Portal, e o que nunca usou. Só quantidades: nenhum nome, CPF ou salário.</p></div>
        <button class="btn" id="ur27-med" ${U.rodando ? 'disabled' : ''}>${SV(IC.medir, 16)} ${U.rodando ? 'Medindo…' : 'Medir agora'}</button></div>
        <div id="ur27-prog">${progresso()}</div>
        <p class="hint ur27-q">${U.em ? `Medido em ${fdh(U.em)}.` : 'Ainda não medido neste navegador.'} As telas do RH contam a partir de 27/12/2026.</p>${!U.rodando && U.falhas.length ? resumoFalhas() : ''}</section>
      <div class="ur27-cards">
        ${card('todas', IC.uso, 'Empresas medidas', todos.length, 'Clientes ativos e em teste')}
        ${card('treinar', IC.treinar, 'Para treinar', nT, 'Têm recurso principal que nunca usaram')}
        ${card('risco', IC.risco, 'Perto de cancelar por usar pouco', nR, 'Usam 2 recursos ou menos, ou o RH não entra')}
        ${card('upgrade', IC.subir, 'Para oferecer o plano acima', nU, 'Perto do limite ou usam quase tudo')}
      </div>
      <section class="panel"><div class="ur27-fh"><input class="inp" id="ur27-b" placeholder="Procurar empresa" aria-label="Procurar empresa" value="${E(U.busca)}"><span class="hint">${plural(l.length, 'empresa')}</span></div>
      ${l.length ? `<div class="ur27-tw"><table class="ur27-t"><thead><tr><th>Empresa</th>${PRINC.map(f => `<th class="c">${SV(IC[f.ic], 15)}<span>${f.nome}</span></th>`).join('')}<th>Telas do RH em 30 dias</th><th>O que fazer</th><th></th></tr></thead>
        <tbody>${l.map(linha).join('')}</tbody></table></div>` : `<p class="hint" style="margin:8px 0 0">${tenants().length ? 'Nenhuma empresa neste filtro.' : 'Nenhuma empresa cadastrada.'}</p>`}</section>`;
    el.querySelector('#ur27-med').onclick = () => medir();
    const rf = el.querySelector('#ur27-rf'); if (rf) rf.onclick = () => medir(U.falhas.map(f => f.tid));
    el.querySelectorAll('[data-uf]').forEach(b => b.onclick = () => { U.filtro = b.dataset.uf; pintar(); });
    const bi = el.querySelector('#ur27-b'); bi.oninput = () => { U.busca = bi.value; const p = bi.selectionStart; pintar(); const n = D.getElementById('ur27-b'); if (n) { n.focus(); n.setSelectionRange(p, p); } };
    el.querySelectorAll('[data-ud]').forEach(b => b.onclick = () => detalhes(b.dataset.ud));
    el.querySelectorAll('[data-ur]').forEach(b => b.onclick = () => medir([b.dataset.ur]));
  }
  function resumoFalhas() {
    const f = U.falhas, todas = f.length >= U.total, m = motivoMais(f.map(x => x.msg));
    return `<div class="ur27-box bad ur27-fal" role="alert">${SV(IC.risco, 16)}<div><b>${todas ? (f.length === 1 ? 'Não foi possível medir a empresa' : `Não foi possível medir nenhuma das ${f.length} empresas`) : `Não foi possível medir ${plural(f.length, 'empresa')} de ${U.total}`}</b>
      <span>${new Set(f.map(x => x.msg)).size === 1 ? `Motivo: ${E(m)}. ${f.length > 1 ? 'Empresas' : 'Empresa'}: ${E(f.map(x => x.nome).join(', '))}.` : f.map(x => `${E(x.nome)}: ${E(x.msg)}.`).join(' ')} ${f.some(x => /recusou/.test(x.msg)) ? 'Onde o Firebase recusou, confira se entrou no Painel com a conta da proprietária.' : ''} ${f.some(x => !/recusou/.test(x.msg)) ? 'Onde não respondeu, confira a internet e tente de novo.' : ''}${f.some(x => (U.res[x.tid] || {}).ultFalha) ? ' Onde já havia medida, a tabela mostra a anterior.' : ''}</span>
      <button class="btn sec sm" id="ur27-rf" style="margin-top:8px">${SV(IC.medir, 14)} Tentar de novo ${f.length === 1 ? 'essa' : 'essas'}</button></div></div>`;
  }
  const card = (k, ic, t, n, s) => `<button class="ur27-card ${U.filtro === k ? 'on' : ''} ${k !== 'todas' && n ? 'tem' : ''}" data-uf="${k}" aria-pressed="${U.filtro === k}"><span class="ur27-ci">${SV(ic, 20)}</span><span><b>${n}</b><small>${t}</small><em>${s}</em></span></button>`;
  function linha(r) {
    if (r.semMedida) return `<tr><td><b>${E(r.nome)}</b><small>${E(PLANO_NOME[r.plano] || r.plano || '')}</small></td><td colspan="${PRINC.length + 2}" class="hint">Ainda não medida.</td><td></td></tr>`;
    if (r.falhou) return `<tr class="ur27-fl"><td><b>${E(r.nome)}</b><small>${E(PLANO_NOME[r.plano] || r.plano || '')}</small></td><td colspan="${PRINC.length + 2}"><span class="ur27-n" style="flex-direction:row;gap:6px">${SV(IC.x, 14)} Não foi possível medir: ${E(r.falhou)}.</span></td><td><button class="btn sec sm" data-ur="${E(r.tid)}">Tentar de novo</button></td></tr>`;
    const tags = [];
    if (r.risco.length) tags.push(`<span class="pill bad" title="${E(r.risco.join('. '))}">Risco por pouco uso</span>`);
    if (r.treinar.length) tags.push(`<span class="pill warn" title="Nunca usou: ${E(r.treinar.map(k => PRINC.find(f => f.k === k).nome).join(', '))}">Treinar ${r.treinar.length === 1 ? PRINC.find(f => f.k === r.treinar[0]).nome.toLowerCase() : r.treinar.length + ' recursos'}</span>`);
    if (r.upgrade.length) tags.push(`<span class="pill ok" title="${E(r.upgrade.join('. '))}">Oferecer ${E(r.planoAcima)}</span>`);
    if (!tags.length) tags.push('<span class="pill mut">Usa bem</span>');
    const lim = r.limite ? ` de ${r.limite}` : '';
    const nota = r.ultFalha ? `<small class="ur27-av">A medida de ${E(fdh(r.ultFalha.em))} falhou (${E(r.ultFalha.msg)}). Mostrando a de ${E(fdh(r.em))}.</small>` : r.aviso ? `<small class="ur27-av" title="${E(r.aviso)}">Parte não foi contada (?): ${E(r.aviso)}.</small>` : '';
    return `<tr><td><b>${E(r.nome)}</b><small>${E(PLANO_NOME[r.plano] || r.plano)}${r.trial ? ' · em teste' : ''} · ${r.ativos != null ? r.ativos : '?'}${lim} ativos</small>${nota}</td>
      ${PRINC.map(f => { const n = r.p[f.k]; return `<td class="c">${n == null ? '<span class="ur27-nd" title="Não deu para contar">?</span>' : n > 0 ? `<span class="ur27-s" title="${E(n + ' ' + f.quando)}">${SV(IC.ok, 14)}<small>${n > 999 ? '999+' : n}</small></span>` : `<span class="ur27-n" title="Nenhum: ${E(f.quando)}">${SV(IC.x, 14)}</span>`}</td>`; }).join('')}
      <td>${r.telas == null ? '<span class="hint">—</span>' : r.telas30 ? plural(r.telas30, 'tela') : '<span class="hint">nenhuma ainda</span>'}</td>
      <td class="ur27-tags">${tags.join(' ')}</td><td><button class="btn sec sm" data-ud="${E(r.tid)}">Detalhes</button></td></tr>`;
  }

  function textoTreino(r, t) {
    const nomes = r.treinar.map(k => PRINC.find(f => f.k === k).nome.toLowerCase());
    const lista = nomes.length > 1 ? nomes.slice(0, -1).join(', ') + ' e ' + nomes[nomes.length - 1] : nomes[0] || '';
    return `Olá! Aqui é da NEXUM RH. Vi que a ${t.nome} ainda não está usando ${lista} no sistema. Posso marcar um treinamento rápido, sem custo, para a sua equipe começar a usar? Qual o melhor dia e horário?`;
  }
  function detalhes(tid) {
    const r = U.res[tid], t = tenants().find(x => x.id === tid) || { id: tid, nome: (r || {}).nome || tid };
    if (!r || r.falhou || r.semMedida) return toast('Meça esta empresa antes.', true);
    const telas = r.telas || {}, usadas = Object.entries(telas).sort((a, b) => String(b[1].ult).localeCompare(String(a[1].ult)));
    const nunca = TELAS_RH.filter(([k]) => !telas[k]);
    const tel = soD(t.telefone);
    modal(`Uso dos recursos · ${t.nome}`, `
      <div class="ur27-det">
        <h4>Recursos principais</h4>
        <ul class="ur27-ul">${PRINC.map(f => { const n = r.p[f.k]; return `<li><span class="${n > 0 ? 'ur27-s' : 'ur27-n'}">${SV(n > 0 ? IC.ok : IC.x, 15)}</span><b>${f.nome}</b><span>${n == null ? 'Não deu para contar' : n > 0 ? `${n} ${f.quando}` : `Nenhum: ${f.quando}`}</span></li>`; }).join('')}</ul>
        <h4>Outros recursos</h4>
        <ul class="ur27-ul">${EXTRAS.map(f => { const n = r.x[f.k]; return `<li><span class="${n > 0 ? 'ur27-s' : 'ur27-n'}">${SV(n > 0 ? IC.ok : IC.x, 15)}</span><b>${f.nome}</b><span>${n == null ? 'Não deu para contar' : f.campo ? `${n} nos últimos ${f.dias} dias` : `${n} no total`}</span></li>`; }).join('')}
          <li><span class="ur27-s">${SV(IC.portal, 15)}</span><b>Portal liberado</b><span>${r.portalLiberado != null ? plural(r.portalLiberado, 'funcionário') + ' com acesso' : '—'}</span></li>
          <li><span class="ur27-s">${SV(IC.info, 15)}</span><b>Entradas no RH e no Portal</b><span>${r.logins30 != null ? `${r.logins30} nos últimos 30 dias` : '—'}${r.ultRh ? ` · RH entrou por último em ${fdia(r.ultRh)}` : ''}</span></li></ul>
        ${r.risco.length ? `<div class="ur27-box bad">${SV(IC.risco, 16)}<div><b>Perto de cancelar por usar pouco</b><span>${E(r.risco.join('. '))}.</span></div></div>` : ''}
        ${r.treinar.length ? `<div class="ur27-box warn">${SV(IC.treinar, 16)}<div><b>Treinar</b><span>Nunca usou: ${E(r.treinar.map(k => PRINC.find(f => f.k === k).nome).join(', '))}.</span></div></div>` : ''}
        ${r.upgrade.length ? `<div class="ur27-box ok">${SV(IC.subir, 16)}<div><b>Oferecer o plano ${E(r.planoAcima)}</b><span>${E(r.upgrade.join('. '))}.</span></div></div>` : ''}
        <h4>Telas do RH</h4>
        ${r.telas == null ? '<p class="hint">Não deu para ler as telas.</p>' : !usadas.length ? '<p class="hint">Nenhuma tela registrada ainda. A contagem começou em 27/12/2026: aparece assim que alguém do RH (administrador, RH ou gestor) abrir o sistema.</p>' : `
          <table class="ur27-tt"><thead><tr><th>Tela</th><th>Dias de uso</th><th>Última vez</th></tr></thead><tbody>${usadas.map(([k, v]) => `<tr><td>${E(v.nome || (TELAS_RH.find(x => x[0] === k) || [])[1] || k)}</td><td>${v.n}</td><td>${fdh(v.ult)}</td></tr>`).join('')}</tbody></table>
          ${nunca.length ? `<p class="hint" style="margin:10px 0 4px"><b>Nunca abriu desde 27/12:</b> ${E(nunca.map(x => x[1]).join(', '))}.</p>` : ''}`}
        ${r.ultFalha ? `<div class="ur27-box bad">${SV(IC.risco, 16)}<div><b>A última medida falhou</b><span>${E(fdh(r.ultFalha.em))}: ${E(r.ultFalha.msg)}. Esta janela mostra a medida anterior.</span></div></div>` : ''}
        <p class="hint" style="margin-top:12px">Medido em ${fdh(r.em)}. Dias de uso = número de dias, somando as pessoas, em que a tela foi aberta.</p>
      </div>`, {
      size: 'lg',
      foot: `<button class="btn sec" data-close>Fechar</button>${r.upgrade.length ? `<button class="btn sec" id="ur27-up">${SV(IC.subir, 15)} Oportunidades de upgrade</button>` : ''}${r.treinar.length ? `<button class="btn sec" id="ur27-tr">${SV(IC.treinar, 15)} Treinamento dos clientes</button>` : ''}${r.treinar.length && tel.length >= 10 ? `<button class="btn" id="ur27-wa">${SV(IC.whats, 15)} Oferecer treino pelo WhatsApp</button>` : ''}<button class="btn sec" id="ur27-re">${SV(IC.medir, 15)} Medir de novo</button>`,
      onMount: m => {
        const b1 = m.querySelector('#ur27-up'); if (b1) b1.onclick = () => { closeModal(true); go('upgrade'); };
        const b2 = m.querySelector('#ur27-tr'); if (b2) b2.onclick = () => { closeModal(true); go('trein'); };
        const b3 = m.querySelector('#ur27-wa'); if (b3) b3.onclick = () => { const txt = textoTreino(r, t); W.open(`https://wa.me/${tel.length <= 11 ? '55' + tel : tel}?text=${encodeURIComponent(txt)}`, '_blank', 'noopener'); log('uso-recursos', `Abriu o WhatsApp para oferecer treino à ${t.nome}`); };
        m.querySelector('#ur27-re').onclick = async function () { if (U.rodando) return toast('Espere a medição que está rodando terminar.', true); this.disabled = true; this.textContent = 'Medindo…'; await medir([tid]); closeModal(true); const n = U.res[tid]; if (n && n.falhou) toast('Não foi possível medir: ' + n.falhou, true); else detalhes(tid); };
      }
    });
  }

  /* ---------- menu e rota ---------- */
  if (typeof ICO === 'object') ICO[V] = IC.uso;
  if (!NAV.some(x => x[0] === V)) { let i = NAV.findIndex(x => x[0] === 'saude'); if (i < 0) i = NAV.findIndex(x => x[0] === 'empresas'); NAV.splice(i < 0 ? NAV.length : i + 1, 0, [V, TIT]); }
  if (typeof MENU_GRUPOS !== 'undefined') { const g = MENU_GRUPOS.find(x => x[0] === 'CLIENTES'); if (g && !g[1].includes(V)) { const i = g[1].indexOf('saude'); g[1].splice(i < 0 ? g[1].length : i + 1, 0, V); } }
  { const _go = go; go = function (v, ms) {
    if (v === V && ms && A.view === V && D.getElementById('ur27-b')) return; /* não redesenha por dado novo: perderia a busca */
    if (v === V) return abrir(V);
    return _go.apply(this, arguments);
  }; }
  setTimeout(() => ok(() => { if (A.user && D.getElementById('view') && !D.querySelector(`.side .nav button[data-v="${V}"]`) && typeof podeVer === 'function' && podeVer(V) && typeof renderApp === 'function') renderApp(); }), 0);
  W.nxUsoRecursos27 = { medir, resultado: () => JSON.parse(JSON.stringify(U.res)), _U: U, contar, lerDoc };

  const st = D.createElement('style');
  st.textContent = `.ur27-hero .ur27-ht{display:flex;gap:14px;align-items:flex-start}.ur27-ht>div{flex:1;min-width:0}.ur27-hero h2{margin:0 0 4px}.ur27-hero p{margin:0;color:var(--mut)}
  .ur27-hi{width:44px;height:44px;border-radius:12px;background:var(--pri-s,#EAF1FF);color:var(--pri,#1F5FE8);display:flex;align-items:center;justify-content:center;flex:none}
  .ur27-q{margin:10px 0 0!important;font-size:13px}.ur27-prog{display:flex;gap:10px;align-items:center;margin-top:12px;font-size:13px;color:var(--mut)}.ur27-bar{flex:0 0 220px;height:8px;border-radius:8px;background:var(--line);overflow:hidden}.ur27-bar i{display:block;height:100%;background:var(--pri,#1F5FE8);transition:width .3s}
  .ur27-cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:12px;margin:0 0 14px}
  .ur27-card{display:flex;gap:12px;align-items:flex-start;text-align:left;border:1px solid var(--line);border-radius:12px;padding:14px;background:var(--card);cursor:pointer;font:inherit;color:inherit}
  .ur27-card.on{border-color:var(--pri,#1F5FE8);box-shadow:0 0 0 2px var(--pri-s,#EAF1FF)}.ur27-card b{display:block;font-size:22px;line-height:1.1}.ur27-card small{display:block;font-weight:600;margin-top:2px}.ur27-card em{display:block;font-style:normal;color:var(--mut);font-size:12.5px;margin-top:3px}
  .ur27-ci{width:38px;height:38px;border-radius:10px;background:var(--soft,#F4F7FD);color:var(--pri,#1F5FE8);display:flex;align-items:center;justify-content:center;flex:none}.ur27-card.tem .ur27-ci{background:var(--warn-s,#FFF6E5);color:var(--warn,#C98A12)}
  .ur27-fh{display:flex;gap:12px;align-items:center;justify-content:space-between;margin-bottom:10px}.ur27-fh .inp{max-width:320px}
  .ur27-tw{overflow:auto}.ur27-t{width:100%;border-collapse:collapse;font-size:13.5px}.ur27-t th,.ur27-t td{padding:9px 8px;border-bottom:1px solid var(--line);text-align:left;vertical-align:middle}.ur27-t th{font-size:12.5px;color:var(--mut);font-weight:600;white-space:nowrap}
  .ur27-t th.c,.ur27-t td.c{text-align:center}.ur27-t th.c svg{display:block;margin:0 auto 2px}.ur27-t td b{display:block}.ur27-t td small{display:block;color:var(--mut);font-size:12px;margin-top:2px}
  .ur27-s,.ur27-n,.ur27-nd{display:inline-flex;flex-direction:column;align-items:center;gap:1px}.ur27-s{color:var(--ok,#1E9E61)}.ur27-s small{font-size:11px;color:var(--mut)}.ur27-n{color:var(--bad,#C62D46)}.ur27-nd{color:var(--mut)}
  .ur27-av{color:var(--bad,#C62D46)!important}.ur27-fal{margin-top:12px}
  .ur27-tags .pill{margin:2px 2px 2px 0;white-space:nowrap}
  .ur27-det h4{margin:14px 0 6px;font-size:14px}.ur27-det h4:first-child{margin-top:0}.ur27-ul{list-style:none;margin:0;padding:0}.ur27-ul li{display:grid;grid-template-columns:22px minmax(140px,220px) 1fr;gap:8px;align-items:center;padding:6px 0;border-bottom:1px solid var(--line);font-size:13.5px}.ur27-ul li>span:last-child{color:var(--mut)}
  .ur27-box{display:flex;gap:10px;align-items:flex-start;border:1px solid var(--line);border-radius:10px;padding:10px 12px;margin:10px 0}.ur27-box b{display:block}.ur27-box span{display:block;color:var(--mut);font-size:13px;margin-top:2px}
  .ur27-box.bad{background:#FDECEF;border-color:#F3B8C2}.ur27-box.bad>svg{color:var(--bad,#C62D46)}.ur27-box.warn{background:var(--warn-s,#FFF6E5);border-color:#F1D39A}.ur27-box.warn>svg{color:var(--warn,#C98A12)}.ur27-box.ok{background:#E9F7EF;border-color:#B6E2C8}.ur27-box.ok>svg{color:var(--ok,#1E9E61)}
  .ur27-tt{width:100%;border-collapse:collapse;font-size:13px}.ur27-tt th,.ur27-tt td{padding:6px 8px;border-bottom:1px solid var(--line);text-align:left}.ur27-tt th{color:var(--mut);font-weight:600}
  @media (max-width:760px){.ur27-hero .ur27-ht{flex-wrap:wrap}.ur27-ul li{grid-template-columns:22px 1fr}.ur27-ul li>span:last-child{grid-column:2}}`;
  D.head.appendChild(st);
})();
