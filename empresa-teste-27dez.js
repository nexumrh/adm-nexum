/* =====================================================================
   Painel do Dono (27/12/2026): Empresa de teste com cópia sem nomes
   Pedido da Wevellen (lista de 27/12, item 7): copiar os dados de uma
   empresa para uma empresa de teste com nomes, CPFs e salários trocados,
   para a equipe técnica reproduzir o problema sem mexer no cliente.
   - Menu CLIENTES > Empresa de teste. Só a proprietária.
   - Empresa de teste: criada aqui (tenants/{id} com teste: true e o nome
     começando por "TESTE ·"), com um login próprio de administrador
     (e-mail @teste.nexum.app e senha mostrada uma vez). A equipe técnica
     entra no NEXUM RH com esse login. Só empresa criada aqui recebe cópia.
   - A cópia só LÊ a empresa de origem. Toda gravação passa por gravar(),
     que recusa qualquer caminho fora de tenants/{empresa de teste} e confere
     no banco, logo antes de gravar, que o destino tem teste: true e não é a
     origem. Nada é registrado na origem.
   - O que vai: cadastro dos funcionários, ficha de ponto, batidas do período
     escolhido, férias, ocorrências, banco de horas, folhas e holerites (6
     meses) e as configurações. Nunca vai: documentos, assinaturas, rosto e
     fotos (biometria), chat, atendimentos, denúncias, pesquisas, acessos,
     aparelhos, usuários, chaves e integrações.
   - Troca antes de gravar: nome (nomes inventados, o mesmo funcionário fica
     com o mesmo nome em todo lugar), CPF (novo e válido), PIS, RG e outros
     documentos, e-mail, telefone, endereço e nascimento (deslocado); conta e
     PIX são apagados; salários e valores multiplicados por um fator de 0,85
     a 1,15 por funcionário; geolocalização e dados do aparelho do ponto
     saem; nomes e CPFs que aparecem em textos livres são trocados também.
   - Mostra antes quantas gravações a cópia vai fazer (o plano grátis do
     Firebase permite 20.000 por dia somando tudo) e recusa acima de 15.000.
   - Registro: logEquipe (quem copiou, de onde, para onde e quanto) e
     tenants/{teste}.ultimaCopia; nos Logs de Auditoria só da empresa de teste.
   - window.nxTenantsTeste27 (Set) com os ids das empresas de teste, para as
     outras telas deixarem de fora.
   Nada a colar no Firebase.
   Voltar: tirar a linha <script src="empresa-teste-27dez.js"> do index.html.
   ===================================================================== */
(function () {
  'use strict';
  if (window.__tst27) return;
  if (typeof NAV === 'undefined' || typeof go !== 'function' || typeof modal !== 'function' || typeof A === 'undefined') return;
  window.__tst27 = 1;
  const W = window, D = document, V = 'tstcopia', TIT = 'Empresa de teste';
  const ok = f => { try { return f(); } catch (e) { self.__eng && __eng(e); return undefined; } };
  const E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const SV = (d, w) => `<svg viewBox="0 0 24 24" width="${w || 18}" height="${w || 18}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const IC = {
    tubo: '<path d="M9 3h6M10 3v6L4 19a2 2 0 0 0 2 3h12a2 2 0 0 0 2-3l-6-10V3"/><path d="M7 15h10"/>',
    copiar: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/>', mais: '<path d="M12 5v14M5 12h14"/>',
    chave: '<circle cx="8" cy="15" r="4"/><path d="m11 12 9-9M17 6l3 3M15 8l2 2"/>', escudo: '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/><path d="m9 12 2 2 4-4"/>',
    ok: '<path d="m5 12 5 5 9-10"/>', alerta: '<path d="M12 3 2 20h20z"/><path d="M12 10v4M12 17h.01"/>', medir: '<path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/>'
  };
  const PROJ = 'nexum-30044', LIMITE_GRAV = 15000, PREFIXO = 'TESTE · ';
  const CFG_FB = { apiKey: 'AIzaSyDdcLJdO2qnmiGsR1EsKFu-uJfs4FRNvA4', authDomain: 'nexum-30044.firebaseapp.com', projectId: PROJ, storageBucket: 'nexum-30044.firebasestorage.app', messagingSenderId: '988792881104', appId: '1:988792881104:web:c0517c2b62b6e9f14603d5' };
  const dono = () => ok(() => A.papel === 'dono' && (typeof papelAtual !== 'function' || papelAtual() === 'dono')) === true;
  const agora = () => new Date().toISOString();
  const isoD = n => new Date(Date.now() - n * 864e5 - 3 * 3600e3).toISOString().slice(0, 10);
  const ymAtras = m => { const d = new Date(Date.now() - 3 * 3600e3); d.setUTCDate(1); d.setUTCMonth(d.getUTCMonth() - m); return d.toISOString().slice(0, 7); };
  const fdh = v => { const t = typeof v === 'number' ? v : Date.parse(v || ''); return t ? new Date(t).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }).replace(',', '') : '—'; };
  const plural = (n, s, p) => `${n} ${n === 1 ? s : (p || s + 's')}`;
  const emailEu0 = () => ok(() => emailEu()) || String((FB.auth.currentUser || {}).email || '').toLowerCase();
  const nomeEu0 = () => ok(() => nomeEu()) || 'Proprietária';
  const erroTxt = e => { const c = (e && (e.code || e.message)) || String(e || ''); return /permission/i.test(c) ? 'o Firebase recusou (só a conta dona da plataforma pode)' : c; };
  const log = (acao, txt) => ok(() => { if (typeof logEq === 'function') logEq(acao, txt); });
  const temArr = v => Array.isArray(v) ? v.some(x => Array.isArray(x) || temArr(x)) : !!(v && typeof v === 'object') && Object.values(v).some(temArr);
  const encV = v => temArr(v) ? '\u0001J' + JSON.stringify(v) : v;
  const enc = o => { const r = {}; Object.keys(o || {}).forEach(k => { if (o[k] !== undefined) r[k] = encV(o[k]); }); return JSON.parse(JSON.stringify(r)); };
  const decV = v => { if (typeof v === 'string' && v.startsWith('\u0001J')) { try { return JSON.parse(v.slice(2)); } catch (e) { return v; } } if (v && typeof v.toDate === 'function') return v.toDate().toISOString(); return v; };
  const dec = o => { const r = {}; Object.keys(o || {}).forEach(k => { r[k] = decV(o[k]); }); return r; };
  const decDeep = v => { if (v && typeof v.toDate === 'function') return v.toDate().toISOString(); if (Array.isArray(v)) return v.map(decDeep); if (v && typeof v === 'object') { const r = {}; Object.keys(v).forEach(k => { r[k] = decDeep(v[k]); }); return r; } return decV(v); };

  /* ---------- empresas de teste ---------- */
  const TST = { lista: [], lido: 0, lendo: false };
  const SET = W.nxTenantsTeste27 = W.nxTenantsTeste27 || new Set();
  async function lerTestes() {
    if (TST.lendo) return; TST.lendo = true;
    try {
      const s = await FB.db.collection('tenants').where('teste', '==', true).get();
      TST.lista = s.docs.map(d => ({ id: d.id, ...d.data() })).sort((a, b) => String(b.criadoEm || '').localeCompare(String(a.criadoEm || '')));
      SET.clear(); TST.lista.forEach(t => SET.add(t.id)); TST.lido = Date.now();
    } catch (e) { /* sem leitura */ } finally { TST.lendo = false; }
  }
  const origens = () => (ok(() => A.tenants) || []).filter(t => t && t.id && !t.robo && !SET.has(t.id) && !String(t.nome || '').startsWith('TESTE')).slice().sort((a, b) => String(a.nome || '').localeCompare(String(b.nome || ''), 'pt-BR'));

  /* ---------- trava: só grava na empresa de teste ---------- */
  let DESTINO = null, ORIGEM = null;
  async function conferirDestino(destId, origemId) {
    if (!destId || !origemId || destId === origemId) throw new Error('a empresa de teste não pode ser a mesma de origem');
    const s = await FB.db.doc(`tenants/${destId}`).get();
    if (!s.exists || s.data().teste !== true || !String(s.data().nome || '').startsWith('TESTE')) throw new Error('o destino não é uma empresa de teste criada por esta tela');
    if (SET.has(origemId)) throw new Error('a origem é uma empresa de teste');
    DESTINO = destId; ORIGEM = origemId;
  }
  function refDest(caminho) {
    if (!DESTINO || DESTINO === ORIGEM || !caminho.startsWith(`tenants/${DESTINO}/`) || caminho.startsWith(`tenants/${ORIGEM}/`)) throw new Error('Gravação recusada fora da empresa de teste: ' + caminho);
    return FB.db.doc(caminho);
  }
  async function gravarLote(ops) { /* ops: [{c, d}] (set) ou [{c, del: true}] */
    for (let i = 0; i < ops.length; i += 400) {
      const b = FB.db.batch();
      ops.slice(i, i + 400).forEach(o => { const r = refDest(o.c); if (o.del) b.delete(r); else b.set(r, o.d); });
      await b.commit();
    }
  }

  /* ---------- troca dos dados pessoais ---------- */
  const PRIM = ['Ana', 'Bruno', 'Carla', 'Diego', 'Elisa', 'Fábio', 'Gabriela', 'Hugo', 'Isabela', 'João', 'Karen', 'Lucas', 'Marina', 'Nelson', 'Olívia', 'Paulo', 'Quésia', 'Rafael', 'Sabrina', 'Tiago', 'Úrsula', 'Vinícius', 'Wanda', 'Yuri', 'Zélia', 'Aline', 'Caio', 'Débora', 'Enzo', 'Flávia', 'Gustavo', 'Helena', 'Igor', 'Júlia', 'Leandro', 'Mirela', 'Nádia', 'Otávio', 'Priscila', 'Renan'];
  const SOBR = ['Almeida', 'Barros', 'Campos', 'Duarte', 'Esteves', 'Fontes', 'Guerra', 'Horta', 'Lacerda', 'Moraes', 'Nogueira', 'Pacheco', 'Queiroz', 'Rezende', 'Sampaio', 'Teixeira', 'Vasconcelos', 'Xavier', 'Bastos', 'Cordeiro'];
  const hash = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  function cpfFalso(n) {
    const b = String(100000000 + (hash('cpf' + n) % 899999999)).slice(0, 9).split('').map(Number);
    if (b.every(x => x === b[0])) b[8] = (b[8] + 1) % 10;
    const dv = arr => { const s = arr.reduce((a, x, i) => a + x * (arr.length + 1 - i), 0) % 11; return s < 2 ? 0 : 11 - s; };
    const d1 = dv(b), d2 = dv([...b, d1]), t = [...b, d1, d2].join('');
    return `${t.slice(0, 3)}.${t.slice(3, 6)}.${t.slice(6, 9)}-${t.slice(9)}`;
  }
  const digFalso = (orig, sem) => { const s = String(orig || ''); let k = 0; return s.replace(/\d/g, () => String(hash(sem + ':' + (k++)) % 10)); };
  const NOME_K = /^(nome|nomeCompleto|nomeSocial|apelido|mae|nomeMae|pai|nomePai|conjuge|nomeConjuge|responsavel|nomeContato|contatoNome|testemunha|testemunha1|testemunha2|indicadoPor|paraNome|deNome|colabNome|nomeColab|por|porNome|aprovadoPor|decididoPor|autor)$/i;
  const CPF_K = /^(cpf|cpfMae|cpfConjuge|cpfResp)$/i;
  const DOC_K = /^(rg|orgaoRg|pis|pispasep|nis|ctps|ctpsNum|ctpsSerie|cnh|titulo|tituloEleitor|zona|secao|reservista|passaporte|cartaoSus|cns|matriculaEsocial|cracha)$/i;
  const EMAIL_K = /^(email|emailPessoal|emailCorp)$/i, TEL_K = /^(telefone|celular|fone|whatsapp|tel|telefone2|contatoTel)$/i;
  const END_K = /^(endereco|logradouro|rua|bairro|complemento|cep)$/i;
  const FORA_K = /^(banco|agencia|conta|contaCorrente|digito|pix|chavePix|tipoConta|foto|fotoB64|fotos|img|imagem|selfie|rosto|face|faces|faceRef|descritor|descriptor|descs|vetor|assinatura|assinaturaImg|anexo|anexos|arquivo|b64|pdf|html|print|senha|hash|token|tokens|uid|portal|login|chave|chaves|segredo|secret|apiKey|geo|lat|lng|lon|latitude|longitude|precisao|ip|aparelho|dev|ua|navegador|idAparelho|integ|integracoes|whatsappApi)$/i;
  const VAL_K = /^(sal|salario|salarioBase|valor|bruto|liq|liquido|base|inss|irrf|fgts|desc|adic|adicFix|vale|pensao|comissao|premio|bonus|he50|he100|not|dsr|faltas|atraso|dsrFalta|salFam|benDesc|contrib|descExtra|afastV|total|valorHora|vtDia|insalubridade|periculosidade|gratificacao|ajudaCusto|liquidoPagar|totalProventos|totalDescontos|valorPago)$/i;
  function novoCtx(colabs, empresaNome) {
    const ctx = { porId: {}, troca: [], nomesVistos: {}, n: 0, empresa: empresaNome };
    colabs.forEach((c, i) => {
      const nome = `${PRIM[i % PRIM.length]} ${SOBR[Math.floor(i / PRIM.length + i * 7) % SOBR.length]}${i >= PRIM.length * SOBR.length ? ' ' + (i + 1) : ''}`;
      const f = 0.85 + (hash('f' + c.id) % 3001) / 10000;
      ctx.porId[c.id] = { nome, cpf: cpfFalso(c.id), f, email: `func${String(i + 1).padStart(3, '0')}@teste.nexum.app`, tel: `(45) 90000-${String(1000 + i).slice(-4)}` };
      const real = String(c.nome || '').trim();
      if (real.length >= 3) { ctx.troca.push([real, nome]); const p = real.split(/\s+/)[0]; if (p.length >= 4) ctx.troca.push([p, nome.split(' ')[0]]); }
      if (c.cpf) ctx.troca.push([String(c.cpf).replace(/\D/g, ''), ctx.porId[c.id].cpf.replace(/\D/g, '')], [String(c.cpf), ctx.porId[c.id].cpf]);
    });
    if (empresaNome && empresaNome.length >= 3) ctx.troca.push([empresaNome, 'Empresa de teste']);
    ctx.troca.sort((a, b) => b[0].length - a[0].length);
    ctx.re = ctx.troca.length ? new RegExp(ctx.troca.map(([a]) => a.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|'), 'gi') : null;
    ctx.mapa = new Map(ctx.troca.map(([a, b]) => [a.toLowerCase(), b]));
    return ctx;
  }
  function nomeFalso(ctx, real) { const k = String(real || '').trim().toLowerCase(); if (!k) return real; if (!ctx.nomesVistos[k]) { const i = ++ctx.n; ctx.nomesVistos[k] = `${PRIM[(i * 7) % PRIM.length]} ${SOBR[(i * 3) % SOBR.length]} (contato)`; } return ctx.nomesVistos[k]; }
  function texto(ctx, s) {
    if (typeof s !== 'string' || !s) return s;
    if (s.startsWith('data:')) return undefined;
    let r = ctx.re ? s.replace(ctx.re, m => ctx.mapa.get(m.toLowerCase()) || m) : s;
    r = r.replace(/\b\d{3}\.?\d{3}\.?\d{3}-?\d{2}\b/g, m => cpfFalso('t' + m))
      .replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, 'pessoa@teste.nexum.app')
      .replace(/\(?\b\d{2}\)?\s?9?\d{4}-?\d{4}\b/g, '(45) 90000-0000');
    return r;
  }
  /* anonimiza um valor; cid = funcionário dono do registro (para o nome e o fator do salário) */
  function anon(ctx, v, k, cid, o) {
    o = o || {};
    if (v == null) return v;
    if (k && FORA_K.test(k)) return undefined;
    if (Array.isArray(v)) return v.map(x => anon(ctx, x, null, cid, o)).filter(x => x !== undefined);
    if (typeof v === 'object') {
      const meu = v.colabId && ctx.porId[v.colabId] ? v.colabId : cid, r = {};
      Object.keys(v).forEach(c => { const x = anon(ctx, v[c], c, c === 'min' ? null : meu, Object.assign({}, o, c === 'min' ? { semValor: true } : {})); if (x !== undefined) r[c] = x; });
      return r;
    }
    const p = cid && ctx.porId[cid];
    if (k && typeof v === 'number' && VAL_K.test(k) && !o.semValor && o.valores) return Math.round(v * (p ? p.f : 1.07) * 100) / 100;
    if (typeof v !== 'string') return v;
    if (k && CPF_K.test(k)) return k.toLowerCase() === 'cpf' && p && o.ehColab ? p.cpf : cpfFalso((cid || '') + k + v);
    if (k && DOC_K.test(k)) return digFalso(v, (cid || '') + k);
    if (k && EMAIL_K.test(k)) return p && o.ehColab ? p.email : 'pessoa@teste.nexum.app';
    if (k && TEL_K.test(k)) return p && o.ehColab ? p.tel : '(45) 90000-0000';
    if (k && END_K.test(k)) return k.toLowerCase() === 'cep' ? '85850-000' : k.toLowerCase() === 'bairro' ? 'Centro' : 'Rua de Teste, 100';
    if (k && NOME_K.test(k) && !o.semNome) {
      const lk = k.toLowerCase();
      if (lk === 'nome' && p && (o.ehColab || v.trim().toLowerCase() === String(p.real || '').toLowerCase())) return p.nome;
      const t = ctx.mapa.get(v.trim().toLowerCase()); if (t) return t;
      return /^(por|porNome|aprovadoPor|decididoPor|autor)$/i.test(k) ? 'RH (teste)' : nomeFalso(ctx, v);
    }
    if (k && /^(nascimento|dataNascimento|nasc)$/i.test(k) && /^\d{4}-\d{2}-\d{2}/.test(v)) { const d = new Date(v.slice(0, 10) + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + ((hash(cid + v) % 241) - 120)); return d.toISOString().slice(0, 10); }
    return texto(ctx, v);
  }
  function anonConfig(ctx, c) {
    const x = decDeep(c);
    ['integ', 'integracoes', 'whatsapp', 'contabil', 'pix', 'chaves', 'tokens', 'mural', 'aceiteTermos', 'aceiteTermosHist', 'logo', 'logos', 'assinaturaEmpresa', 'certificado', 'smtp', 'email', 'push', 'webhook'].forEach(k => delete x[k]);
    const r = anon(ctx, x, null, null, { semNome: true, valores: false });
    r.empresa = Object.assign({}, r.empresa || {}, { nome: 'Empresa de teste (cópia sem nomes)', razao: 'Empresa de teste', fantasia: 'Empresa de teste', cnpj: '00.000.000/0001-91', endereco: 'Rua de Teste, 100', cidade: 'Foz do Iguaçu/PR', responsavel: 'RH (teste)', telefone: '(45) 90000-0000', email: 'rh@teste.nexum.app' });
    delete r.empresa.logo;
    if (Array.isArray(r.clube)) r.clube.forEach(p => { delete p.logo; });
    r.passosOcultos = true;
    /* aceite marcado como da equipe técnica, para o aviso dos termos não aparecer na empresa de teste */
    r.aceiteTermos = { versao: '9.9', em: agora(), nome: 'Equipe técnica NEXUM', origem: 'teste' };
    return r;
  }

  /* ---------- o que copiar ---------- */
  const GRUPOS = [
    { k: 'colab', nome: 'Cadastro dos funcionários', col: 'colab', sempre: true },
    { k: 'pontoCad', nome: 'Ficha de ponto (sem salário)', col: 'pontoCad', marcado: true },
    { k: 'ponto', nome: 'Batidas de ponto do período', col: 'ponto', campo: 'data', periodo: true, marcado: true },
    { k: 'ferias', nome: 'Férias do último ano', col: 'ferias', campo: 'inicio', dias: 365, marcado: true },
    { k: 'ocorr', nome: 'Ocorrências e atestados do último ano (sem anexos)', col: 'ocorr', campo: 'data', dias: 365, marcado: true },
    { k: 'bh', nome: 'Banco de horas do último ano', col: 'bh', campo: 'data', dias: 365, marcado: true },
    { k: 'folhas', nome: 'Folhas dos últimos 6 meses', col: 'folhas', campo: 'comp', meses: 6, marcado: true, valores: true },
    { k: 'holerites', nome: 'Holerites dos últimos 6 meses', col: 'holerites', campo: 'comp', meses: 6, marcado: true, valores: true }
  ];
  const desdeDe = (g, dias) => g.meses ? ymAtras(g.meses) : isoD(g.periodo ? dias : g.dias);
  async function contar(tid, g, dias) {
    const sq = { from: [{ collectionId: g.col }] };
    if (g.campo) sq.where = { fieldFilter: { field: { fieldPath: g.campo }, op: 'GREATER_THAN_OR_EQUAL', value: { stringValue: desdeDe(g, dias) } } };
    const tk = await FB.auth.currentUser.getIdToken();
    const r = await fetch(`https://firestore.googleapis.com/v1/projects/${PROJ}/databases/(default)/documents/tenants/${encodeURIComponent(tid)}:runAggregationQuery`, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + tk }, body: JSON.stringify({ structuredAggregationQuery: { structuredQuery: sq, aggregations: [{ alias: 'n', count: {} }] } }) });
    if (!r.ok) throw new Error('contagem falhou (' + r.status + ')');
    const j = await r.json(), x = (Array.isArray(j) ? j : [j]).find(y => y && y.result);
    return +((((x || {}).result || {}).aggregateFields || {}).n || {}).integerValue || 0;
  }
  async function lerOrigem(tid, g, dias) {
    let q = FB.db.collection(`tenants/${tid}/${g.col}`);
    if (g.campo) q = q.where(g.campo, '>=', desdeDe(g, dias));
    return (await q.get()).docs.map(d => ({ _id: d.id, ...dec(d.data()) }));
  }

  /* ---------- criar a empresa de teste ---------- */
  const senhaNova = () => { const a = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789'; const v = new Uint32Array(14); crypto.getRandomValues(v); return [...v].map(x => a[x % a.length]).join(''); };
  async function criarTeste(rotulo) {
    const ap = firebase.apps.find(a => a.name === 'nexum-teste27') || firebase.initializeApp(CFG_FB, 'nexum-teste27');
    const au = ap.auth(); try { await au.setPersistence(firebase.auth.Auth.Persistence.NONE); } catch (e) { /* ok */ }
    const suf = Math.random().toString(36).slice(2, 7), email = `tecnica.${suf}@teste.nexum.app`, senha = senhaNova();
    const cred = await au.createUserWithEmailAndPassword(email, senha), uid = cred.user.uid, db = ap.firestore();
    const tid = 'teste' + suf, nome = PREFIXO + (String(rotulo || '').trim() || 'cópia sem nomes').slice(0, 60), hojeI = new Date(Date.now() - 3 * 3600e3).toISOString().slice(0, 10);
    try {
      const b = db.batch();
      b.set(db.doc(`tenants/${tid}`), { nome, cnpj: '', telefone: '', email: '', plano: 'empresa', trial: true, criadoEm: hojeI, ownerUid: uid, teste: true, expiraTs: firebase.firestore.Timestamp.fromDate(new Date(Date.now() + 14 * 864e5)) });
      b.set(db.doc(`users/${uid}`), { tenantId: tid, tipo: 'rh', role: 'admin', nome: 'Equipe técnica NEXUM (teste)', email, ativo: true });
      await b.commit();
    } finally { try { await au.signOut(); } catch (e) { /* ok */ } }
    /* a conta dona completa: usuário do RH, configurações e validade */
    DESTINO = tid; ORIGEM = '__nenhuma__';
    await gravarLote([
      { c: `tenants/${tid}/users/${uid}`, d: { id: uid, nome: 'Equipe técnica NEXUM (teste)', email, role: 'admin', ativo: true } },
      { c: `tenants/${tid}/meta/config`, d: enc({ empresa: { nome: 'Empresa de teste (cópia sem nomes)', cnpj: '00.000.000/0001-91', cidade: 'Foz do Iguaçu/PR', endereco: 'Rua de Teste, 100', responsavel: 'RH (teste)' }, jornada: 44, passosOcultos: true, aceiteTermos: { versao: '9.9', em: agora(), nome: 'Equipe técnica NEXUM', email, origem: 'teste' } }) }
    ]);
    DESTINO = null; ORIGEM = null;
    await FB.db.doc(`tenants/${tid}`).update({ teste: true, testeCriadoPor: emailEu0(), testeCriadoEm: agora(), testeLogin: email, obs: 'Empresa de teste da equipe técnica (cópia sem nomes). Não cobrar.', expiraTs: firebase.firestore.Timestamp.fromDate(new Date(Date.now() + 365 * 864e5)) });
    log('empresa-teste', `Criou a empresa de teste ${nome} (${tid}), login ${email}`);
    await lerTestes();
    return { tid, nome, email, senha };
  }

  /* ---------- a cópia ---------- */
  async function copiar(origemId, destId, escolha, dias, prog) {
    await conferirDestino(destId, origemId);
    const org = (ok(() => A.tenants) || []).find(t => t.id === origemId) || { nome: origemId };
    try {
      prog('Lendo o cadastro da origem…');
      const colabs = await lerOrigem(origemId, GRUPOS[0], dias);
      const ctx = novoCtx(colabs, org.nome);
      colabs.forEach(c => { if (ctx.porId[c.id]) ctx.porId[c.id].real = String(c.nome || ''); });
      const grupos = GRUPOS.filter(g => g.sempre || escolha.includes(g.k));
      /* 1) apaga o que havia na empresa de teste nesses grupos (só a de teste) */
      prog('Limpando a empresa de teste…');
      for (const g of grupos) {
        const s = await FB.db.collection(`tenants/${destId}/${g.col}`).get();
        await gravarLote(s.docs.map(d => ({ c: `tenants/${destId}/${g.col}/${d.id}`, del: true })));
      }
      /* 2) lê, troca os dados pessoais e grava */
      const cont = {};
      for (const g of grupos) {
        prog(`Copiando: ${g.nome.toLowerCase()}…`);
        const docs = g.k === 'colab' ? colabs : await lerOrigem(origemId, g, dias);
        const ops = docs.map(d => {
          const id = d._id; delete d._id;
          const cid = g.k === 'colab' ? (d.id || id) : d.colabId;
          const x = anon(ctx, d, null, cid, { ehColab: g.k === 'colab' || g.k === 'pontoCad', valores: g.k === 'colab' || !!g.valores });
          if (g.k === 'colab' && ctx.porId[cid]) { x.nome = ctx.porId[cid].nome; x.cpf = ctx.porId[cid].cpf; }
          if (g.k === 'pontoCad' && ctx.porId[cid]) { if ('nome' in x) x.nome = ctx.porId[cid].nome; if ('cpf' in x) x.cpf = ctx.porId[cid].cpf; }
          return { c: `tenants/${destId}/${g.col}/${id}`, d: enc(x) };
        });
        await gravarLote(ops); cont[g.k] = ops.length;
      }
      prog('Copiando as configurações…');
      const cs = await FB.db.doc(`tenants/${origemId}/meta/config`).get();
      if (cs.exists) await gravarLote([{ c: `tenants/${destId}/meta/config`, d: enc(anonConfig(ctx, cs.data())) }]);
      const resumo = Object.entries(cont).map(([k, n]) => `${(GRUPOS.find(g => g.k === k) || {}).nome || k}: ${n}`).join('; ');
      const idA = Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
      await gravarLote([{ c: `tenants/${destId}/audit/${idA}`, d: enc({ id: idA, em: agora(), por: `Atendimento NEXUM (${nomeEu0()})`, acao: `Recebeu cópia sem nomes (${resumo})`.slice(0, 300) }) }]);
      await FB.db.doc(`tenants/${destId}`).update({ ultimaCopia: { de: origemId, deNome: org.nome || '', em: agora(), por: emailEu0(), dias, cont } });
      log('empresa-teste-copia', `Copiou sem nomes de ${org.nome} (${origemId}) para a empresa de teste ${destId}: ${resumo}`.slice(0, 300));
      return { cont, resumo };
    } finally { DESTINO = null; ORIGEM = null; }
  }

  /* ---------- tela ---------- */
  async function abrir() {
    A.view = V; D.querySelectorAll('.side .nav button[data-v]').forEach(b => b.classList.toggle('on', b.dataset.v === V));
    const sd = D.getElementById('side'); if (sd) sd.classList.remove('open');
    const tv = D.getElementById('t-view'); if (tv) tv.textContent = TIT;
    pintar();
    if (dono()) { await lerTestes(); pintar(); }
  }
  function pintar() {
    if (A.view !== V) return;
    const el = D.getElementById('view'); if (!el) return;
    if (!dono()) { el.innerHTML = `<section class="panel"><h2>${TIT}</h2><p class="hint" style="margin:0">Só a proprietária da plataforma abre esta tela.</p></section>`; return; }
    el.innerHTML = `<section class="panel et27-hero"><div class="et27-ht"><span class="et27-hi">${SV(IC.tubo, 24)}</span><div><h2>${TIT}</h2>
        <p>Copia os dados de um cliente para uma empresa de teste com nomes, CPFs e salários trocados. A equipe técnica reproduz o problema lá, sem tocar no cliente.</p></div>
        <button class="btn" id="et27-nv">${SV(IC.mais, 16)} Criar empresa de teste</button></div>
        <div class="et27-reg">${SV(IC.escudo, 16)}<span>A empresa de origem só é lida: nada é gravado nela. Não copia documentos, assinaturas, rosto, fotos, chat, acessos, usuários nem chaves.</span></div></section>
      <section class="panel"><h3 style="margin:0 0 10px">Empresas de teste</h3>
      ${TST.lendo && !TST.lista.length ? '<p class="hint">Lendo…</p>' : TST.lista.length ? `<div class="et27-tw"><table class="et27-t"><thead><tr><th>Empresa de teste</th><th>Login da equipe técnica</th><th>Última cópia</th><th></th></tr></thead><tbody>${TST.lista.map(t => `<tr>
        <td><b>${E(t.nome)}</b><small>Código ${E(t.id)} · criada em ${E(t.testeCriadoEm ? fdh(t.testeCriadoEm) : t.criadoEm || '')}</small></td>
        <td>${E(t.testeLogin || '—')}<small>entra em rh.nexumdp.com.br</small></td>
        <td>${t.ultimaCopia ? `${fdh(t.ultimaCopia.em)}<small>de ${E(t.ultimaCopia.deNome || t.ultimaCopia.de)} · ${t.ultimaCopia.dias || ''} dias de ponto</small>` : '<span class="hint">ainda vazia</span>'}</td>
        <td><button class="btn sm" data-ec="${E(t.id)}">${SV(IC.copiar, 14)} Copiar dados para ela</button></td></tr>`).join('')}</tbody></table></div>`
        : '<p class="hint" style="margin:0">Nenhuma empresa de teste ainda. Crie uma para começar.</p>'}</section>`;
    el.querySelector('#et27-nv').onclick = novaTeste;
    el.querySelectorAll('[data-ec]').forEach(b => b.onclick = () => telaCopia(b.dataset.ec));
  }
  function novaTeste() {
    modal('Criar empresa de teste', `<p style="margin-top:0">Cria uma empresa vazia marcada como teste, com um login de administrador só para a equipe técnica. O nome começa com "TESTE ·" e ela não entra nas outras telas do Painel.</p>
      <div class="fld"><label for="et27-ro">Nome para reconhecer (opcional)</label><input class="inp" id="et27-ro" maxlength="60" placeholder="Ex.: problema do ponto da loja"></div>`, {
      size: 'sm', foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="et27-cr">Criar</button>',
      onMount: m => { m.querySelector('#et27-cr').onclick = async function () {
        this.disabled = true; this.textContent = 'Criando…';
        try {
          const r = await criarTeste(m.querySelector('#et27-ro').value);
          closeModal(true);
          modal('Empresa de teste criada', `<p style="margin-top:0"><b>${E(r.nome)}</b> (código ${E(r.tid)}) está pronta.</p>
            <div class="et27-cred">${SV(IC.chave, 16)}<div><small>Login da equipe técnica em rh.nexumdp.com.br</small><b>${E(r.email)}</b><small>Senha</small><b class="et27-sen">${E(r.senha)}</b></div></div>
            <p class="hint">A senha aparece só agora. Guarde num lugar seguro antes de fechar. Se perder, crie outra empresa de teste.</p>`, {
            size: 'sm', foot: `<button class="btn sec" id="et27-cp">${SV(IC.copiar, 15)} Copiar login e senha</button><button class="btn" data-close>Já guardei</button>`,
            onMount: m2 => { m2.querySelector('#et27-cp').onclick = async () => { try { await navigator.clipboard.writeText(`${r.email}\n${r.senha}`); toast('Copiado.'); } catch (e) { toast('Não deu para copiar: selecione e copie à mão.', true); } }; },
            onClose: () => pintar()
          });
        } catch (e) { this.disabled = false; this.textContent = 'Criar'; toast('Não foi possível criar: ' + erroTxt(e), true); }
      }; }
    });
  }
  function telaCopia(destId) {
    const dest = TST.lista.find(t => t.id === destId); if (!dest) return;
    const ors = origens();
    modal(`Copiar para ${dest.nome}`, `
      <div class="fld"><label for="et27-or">Empresa de origem (só leitura)</label><select class="inp" id="et27-or"><option value="">Escolha a empresa</option>${ors.map(t => `<option value="${E(t.id)}">${E(t.nome)}</option>`).join('')}</select></div>
      <div class="fld"><label for="et27-di">Batidas de ponto dos últimos</label><select class="inp" id="et27-di"><option value="30">30 dias</option><option value="60" selected>60 dias</option><option value="90">90 dias</option><option value="180">180 dias</option></select></div>
      <fieldset class="et27-fs"><legend>O que copiar</legend>${GRUPOS.map(g => `<label><input type="checkbox" data-eg="${g.k}" ${g.sempre || g.marcado ? 'checked' : ''} ${g.sempre ? 'disabled' : ''}> ${E(g.nome)}</label>`).join('')}</fieldset>
      <div id="et27-est" class="et27-est hint">Escolha a origem para ver quantas gravações a cópia faz.</div>
      <p class="hint">Tudo o que já está na empresa de teste nesses grupos é apagado antes (só nela). Nomes, CPFs, documentos, contatos, endereço e salários são trocados; conta, PIX, fotos, rosto e localização não vão.</p>`, {
      size: 'lg', foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="et27-go" disabled>Copiar sem nomes</button>',
      onMount: m => {
        const est = m.querySelector('#et27-est'), bgo = m.querySelector('#et27-go');
        const escolha = () => [...m.querySelectorAll('[data-eg]')].filter(x => x.checked).map(x => x.dataset.eg);
        let total = 0, seq = 0;
        const estimar = async () => {
          const o = m.querySelector('#et27-or').value, dias = +m.querySelector('#et27-di').value, s = ++seq; bgo.disabled = true;
          if (!o) { est.textContent = 'Escolha a origem para ver quantas gravações a cópia faz.'; return; }
          est.textContent = 'Contando…';
          try {
            const gs = GRUPOS.filter(g => g.sempre || escolha().includes(g.k)), ns = await Promise.all(gs.map(g => contar(o, g, dias)));
            if (s !== seq) return;
            total = ns.reduce((a, b) => a + b, 0) + 2;
            const linhas = gs.map((g, i) => `${E(g.nome)}: ${ns[i]}`).join(' · ');
            est.innerHTML = `<b>${total.toLocaleString('pt-BR')} gravações</b> (mais as leituras dos mesmos registros). ${linhas}.${total > LIMITE_GRAV ? `<br><span class="et27-bad">Passa de ${LIMITE_GRAV.toLocaleString('pt-BR')}: diminua o período do ponto ou tire grupos, para não gastar o limite diário do Firebase.</span>` : ''}`;
            bgo.disabled = total > LIMITE_GRAV;
          } catch (e) { est.textContent = 'Não foi possível contar: ' + erroTxt(e); }
        };
        m.querySelector('#et27-or').onchange = estimar; m.querySelector('#et27-di').onchange = estimar; m.querySelectorAll('[data-eg]').forEach(x => x.onchange = estimar);
        bgo.onclick = async function () {
          const o = m.querySelector('#et27-or').value, dias = +m.querySelector('#et27-di').value;
          if (!o) return toast('Escolha a empresa de origem.', true);
          if (o === destId) return toast('A origem não pode ser a empresa de teste.', true);
          this.disabled = true; m.querySelectorAll('select,input').forEach(x => x.disabled = true);
          const prog = t => { est.innerHTML = `<span class="et27-run">${E(t)}</span>`; };
          try {
            const r = await copiar(o, destId, escolha(), dias, prog);
            closeModal(true); toast('Cópia sem nomes pronta.');
            await lerTestes(); pintar();
            modal('Cópia pronta', `<p style="margin-top:0">${E(r.resumo)}.</p><p class="hint">A equipe técnica entra em rh.nexumdp.com.br com o login da empresa de teste (${E(dest.testeLogin || '')}).</p>`, { size: 'sm', foot: '<button class="btn" data-close>Fechar</button>' });
          } catch (e) { toast('A cópia parou: ' + erroTxt(e), true); est.textContent = 'A cópia parou: ' + erroTxt(e) + '. A origem não foi alterada; a empresa de teste pode ter ficado pela metade. Copie de novo.'; m.querySelectorAll('select,input:not([disabled])').forEach(x => x.disabled = false); this.disabled = false; }
        };
      }
    });
  }

  /* ---------- menu e rota ---------- */
  if (typeof ICO === 'object') ICO[V] = IC.tubo;
  if (!NAV.some(x => x[0] === V)) { let i = NAV.findIndex(x => x[0] === 'repar'); if (i < 0) i = NAV.findIndex(x => x[0] === 'empresas'); NAV.splice(i < 0 ? NAV.length : i + 1, 0, [V, TIT]); }
  if (typeof MENU_GRUPOS !== 'undefined') { const g = MENU_GRUPOS.find(x => x[0] === 'CLIENTES'); if (g && !g[1].includes(V)) g[1].push(V); }
  { const _go = go; go = function (v, ms) {
    if (v === V && ms && A.view === V && D.querySelector('.et27-hero')) return;
    if (v === V) return abrir();
    return _go.apply(this, arguments);
  }; }
  setTimeout(() => ok(() => { if (A.user && D.getElementById('view') && !D.querySelector(`.side .nav button[data-v="${V}"]`) && typeof podeVer === 'function' && podeVer(V) && typeof renderApp === 'function') renderApp(); }), 0);
  /* lê a lista de empresas de teste logo que a dona entra, para as outras telas deixarem de fora */
  { let tent = 0; const t = setInterval(() => { tent++; if (tent > 30) return clearInterval(t); if (ok(() => A.user && FB.db) && dono()) { clearInterval(t); lerTestes(); } }, 2000); }
  W.nxEmpresaTeste27 = { lerTestes, _anon: anon, _novoCtx: novoCtx, _cpf: cpfFalso, _refDest: refDest, _conferir: conferirDestino, _TST: TST };

  const st = D.createElement('style');
  st.textContent = `.et27-hero .et27-ht{display:flex;gap:14px;align-items:flex-start}.et27-ht>div{flex:1;min-width:0}.et27-hero h2{margin:0 0 4px}.et27-hero p{margin:0;color:var(--mut)}
  .et27-hi{width:44px;height:44px;border-radius:12px;background:var(--pri-s,#EAF1FF);color:var(--pri,#1F5FE8);display:flex;align-items:center;justify-content:center;flex:none}
  .et27-reg{display:flex;gap:8px;align-items:flex-start;margin-top:14px;padding:10px 12px;border-radius:10px;background:var(--soft,#F4F7FD);border:1px solid var(--line);font-size:13px;color:var(--mut)}.et27-reg svg{color:var(--ok,#1E9E61);flex:none;margin-top:1px}
  .et27-tw{overflow:auto}.et27-t{width:100%;border-collapse:collapse;font-size:13.5px}.et27-t th,.et27-t td{padding:9px 8px;border-bottom:1px solid var(--line);text-align:left;vertical-align:middle}.et27-t th{font-size:12.5px;color:var(--mut);font-weight:600}.et27-t td small{display:block;color:var(--mut);font-size:12px;margin-top:2px}
  .et27-fs{border:1px solid var(--line);border-radius:10px;padding:8px 12px 10px;margin:0 0 12px}.et27-fs legend{font-size:13px;font-weight:600;padding:0 4px}.et27-fs label{display:flex;gap:8px;align-items:center;padding:4px 0;font-size:13.5px}
  .et27-est{background:var(--soft,#F4F7FD);border:1px solid var(--line);border-radius:10px;padding:10px 12px;font-size:13px}.et27-bad{color:var(--bad,#C62D46)}.et27-run{color:var(--pri,#1F5FE8);font-weight:600}
  .et27-cred{display:flex;gap:10px;align-items:flex-start;border:1px solid var(--line);border-radius:10px;padding:12px;background:var(--soft,#F4F7FD)}.et27-cred svg{color:var(--pri,#1F5FE8);flex:none;margin-top:2px}.et27-cred small{display:block;color:var(--mut);font-size:12px;margin-top:6px}.et27-cred small:first-child{margin-top:0}.et27-cred b{display:block;word-break:break-all}.et27-sen{font-family:ui-monospace,Consolas,monospace;font-size:15px;letter-spacing:.04em}`;
  D.head.appendChild(st);
})();
