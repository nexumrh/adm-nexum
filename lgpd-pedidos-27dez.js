/* =====================================================================
   Painel do Dono (27/12/2026): Pedidos de LGPD
   Pedido da Wevellen (lista de 27/12, item 6): quando um funcionário de um
   cliente ou um candidato pede uma cópia dos dados dele ou a exclusão, o
   pedido entra numa fila com prazo de 15 dias e fica registrado do começo
   ao fim.
   - Menu ATENDIMENTO > Pedidos de LGPD. Só a proprietária.
   - De onde vêm:
     1) Portal do Colaborador > Meus dados > Fazer um pedido: grava em
        tenants/{empresa}/solic com tipo 'lgpd' (já existia; o RH da empresa
        também vê em Pedidos). O andamento fica no próprio pedido, no campo
        lgpdNx {etapa, prazo, hist}, e a resposta aparece para o funcionário
        no Portal ("Respondido").
     2) Portal do candidato do Recrutamento > Conta e privacidade > Pedido
        sobre meus dados (rs-lgpd-cand-27dez.js) e pedidos que chegam por
        e-mail ou WhatsApp, registrados aqui: coleção lgpdPedidos. Esta só
        funciona depois de colar a regra (PARTES-27-dez-uso-lgpd-teste-termos,
        item 2); antes disso a tela avisa e mostra só os do Portal.
   - Prazo: 15 dias corridos desde o pedido (LGPD, art. 19, II).
   - Registro do começo ao fim: cada passo (abriu, assumiu, gerou a cópia,
     entregou, respondeu, apagou, recusou, anotou) entra no histórico do
     pedido, no histórico da equipe (logEquipe) e, nos pedidos do Portal,
     nos Logs de Auditoria da empresa ("Atendimento NEXUM").
   - Exclusão: nunca apaga sozinha. Mostra o que pode ser apagado e o que a
     lei manda guardar; você marca, escreve o motivo e confirma. Antes de
     apagar, cada registro vai para a Lixeira da empresa
     (window.nxLixeiraDono.guardar). O rosto do ponto (biometria) não é
     tocado aqui: o funcionário retira no Portal ou o RH no Ponto Biométrico.
   - Cópia: junta tudo o que a empresa tem do funcionário (sem fotos,
     biometria e arquivos) num arquivo para entregar a ele.
   - window.nxLgpd27 = { abertos(), carregar() } para o "Meu dia".
   Voltar: tirar a linha <script src="lgpd-pedidos-27dez.js"> do index.html.
   ===================================================================== */
(function () {
  'use strict';
  if (window.__lgpd27) return;
  if (typeof NAV === 'undefined' || typeof go !== 'function' || typeof modal !== 'function' || typeof A === 'undefined') return;
  window.__lgpd27 = 1;
  const W = window, D = document, V = 'lgpd27', TIT = 'Pedidos de LGPD', PRAZO = 15;
  const ok = f => { try { return f(); } catch (e) { self.__eng && __eng(e); return undefined; } };
  const E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const SV = (d, w) => `<svg viewBox="0 0 24 24" width="${w || 18}" height="${w || 18}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const IC = {
    lgpd: '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/><rect x="9" y="11" width="6" height="5" rx="1"/><path d="M10 11V9a2 2 0 0 1 4 0v2"/>',
    copia: '<path d="M12 3v12M7 10l5 5 5-5"/><path d="M5 21h14"/>',
    lixo: '<path d="M4 7h16"/><path d="M10 11v6M14 11v6"/><path d="M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12"/><path d="M9 7V4h6v3"/>',
    relog: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', ok: '<path d="m5 12 5 5 9-10"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>',
    nota: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13 7 4 4"/>', mais: '<path d="M12 5v14M5 12h14"/>', hist: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 7v5l3 2"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>', pessoa: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    alerta: '<path d="M12 3 2 20h20z"/><path d="M12 10v4M12 17h.01"/>', medir: '<path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/>'
  };
  const TIPOS = {
    copia: 'Cópia dos dados', eliminacao: 'Exclusão dos dados', exclusao: 'Exclusão dos dados', correcao: 'Correção de dado',
    informacao: 'Com quem os dados são compartilhados', revogacao: 'Retirar uma autorização', outro: 'Outro pedido'
  };
  const ETAPAS = { novo: ['Novo', 'warn'], andamento: ['Em andamento', 'pri'], concluido: ['Atendido', 'ok'], recusado: ['Recusado', 'mut'] };
  const dono = () => ok(() => A.papel === 'dono' && (typeof papelAtual !== 'function' || papelAtual() === 'dono')) === true;
  const agora = () => new Date().toISOString();
  const tsMs = v => { if (!v) return null; if (typeof v === 'number') return v; if (v.toDate) return v.toDate().getTime(); if (v.seconds) return v.seconds * 1000; const t = Date.parse(v); return isNaN(t) ? null : t; };
  const fdh = v => { const t = tsMs(v); return t ? new Date(t).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }).replace(',', '') : '—'; };
  const fdia = v => { const t = tsMs(v); return t ? new Date(t).toLocaleDateString('pt-BR') : '—'; };
  const plural = (n, s, p) => `${n} ${n === 1 ? s : (p || s + 's')}`;
  const emailEu0 = () => ok(() => emailEu()) || String((FB.auth.currentUser || {}).email || '').toLowerCase();
  const nomeEu0 = () => ok(() => nomeEu()) || 'Proprietária';
  const ehTeste = t => !!t && (!!t.robo || /^TESTE\s*[·-]/i.test(String(t.nome || '')) || !!(W.nxTenantsTeste27 && W.nxTenantsTeste27.has && W.nxTenantsTeste27.has(t.id)));
  const tenants = () => (ok(() => A.tenants) || []).filter(t => t && t.id && !ehTeste(t));
  const tPorId = id => (ok(() => A.tenants) || []).find(t => t.id === id) || null;
  const temArr = v => Array.isArray(v) ? v.some(x => Array.isArray(x) || temArr(x)) : !!(v && typeof v === 'object') && Object.values(v).some(temArr);
  const encV = v => temArr(v) ? '\u0001J' + JSON.stringify(v) : v;
  const enc = o => { const r = {}; Object.keys(o || {}).forEach(k => { if (o[k] !== undefined) r[k] = encV(o[k]); }); return JSON.parse(JSON.stringify(r)); };
  const decV = v => { if (typeof v === 'string' && v.startsWith('\u0001J')) { try { return JSON.parse(v.slice(2)); } catch (e) { return v; } } if (v && typeof v.toDate === 'function') return v.toDate().toISOString(); return v; };
  const dec = o => { const r = {}; Object.keys(o || {}).forEach(k => { r[k] = decV(o[k]); }); return r; };
  const uidRH = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const erroTxt = e => { const c = (e && (e.code || e.message)) || String(e || ''); return /permission/i.test(c) ? 'o Firebase recusou (só a conta dona da plataforma pode)' : c; };
  const prazoDe = criado => { const t = tsMs(criado); return t ? new Date(t + PRAZO * 864e5).toISOString() : null; };
  const diasAte = iso => { const t = tsMs(iso); return t == null ? null : Math.ceil((t - Date.now()) / 864e5); };
  const log = (acao, txt, extra) => ok(() => { if (typeof logEq === 'function') logEq(acao, txt); else FB.db.collection('logEquipe').add(Object.assign({ uid: A.uid, email: emailEu0(), nome: nomeEu0(), papel: 'dono', acao, txt: String(txt).slice(0, 300), em: agora() }, extra || {})); });

  /* =====================================================================
     dados
     ===================================================================== */
  const L = { itens: [], em: 0, lendo: false, colOk: null, filtro: 'abertos', busca: '', nomes: {} };
  /* nome do funcionário: lido só para mostrar na fila (não fica guardado) */
  async function nomeColab(tid, cid) {
    const k = tid + '/' + cid; if (k in L.nomes) return L.nomes[k];
    try { const s = await FB.db.doc(`tenants/${tid}/colab/${cid}`).get(); L.nomes[k] = s.exists ? String((dec(s.data()) || {}).nome || '') : ''; } catch (e) { L.nomes[k] = ''; }
    return L.nomes[k];
  }
  function deSolic(t, d) {
    const x = dec(d.data()), nx = x.lgpdNx && typeof x.lgpdNx === 'object' ? x.lgpdNx : {};
    const dados = x.dados || {}, statusRh = x.status || 'pendente';
    let etapa = nx.etapa || 'novo';
    if (!nx.etapa && statusRh !== 'pendente') etapa = statusRh === 'recusada' ? 'recusado' : 'concluido';
    return { fonte: 'portal', id: d.id, tid: t.id, empresa: t.nome, colabId: x.colabId || '', tipo: dados.pedido || 'outro', tipoTxt: dados.pedidoTxt || '', texto: dados.texto || '',
      criadoEm: x.criadoEm || '', prazo: nx.prazo || prazoDe(x.criadoEm), etapa, hist: Array.isArray(nx.hist) ? nx.hist : [], statusRh, resposta: x.resposta || '', decididoPor: x.decididoPor || '', decididoEm: x.decididoEm || '' };
  }
  function dePedido(d) {
    const x = d.data(), criado = x.criadoEm || (x.recebidoEm && x.recebidoEm.toDate ? x.recebidoEm.toDate().toISOString() : '');
    return { fonte: x.origem === 'recrutamento' ? 'recrutamento' : 'manual', id: d.id, tid: x.tid || '', empresa: x.empresaNome || '', nome: x.nome || '', email: x.email || '', telefone: x.telefone || '', canal: x.canal || '',
      tipo: x.tipo || 'outro', tipoTxt: TIPOS[x.tipo] || '', texto: x.texto || '', criadoEm: criado, prazo: x.prazo || prazoDe(criado), etapa: x.etapa || 'novo', hist: Array.isArray(x.hist) ? x.hist : [], resposta: x.resposta || '', protocolo: x.protocolo || d.id.slice(0, 8).toUpperCase() };
  }
  async function carregar() {
    if (L.lendo || !dono()) return L.itens;
    L.lendo = true; pintar();
    const itens = [];
    try {
      const ts = tenants(), fila = ts.slice();
      const trab = async () => { while (fila.length) { const t = fila.shift(); try { const s = await FB.db.collection(`tenants/${t.id}/solic`).where('tipo', '==', 'lgpd').get(); s.docs.forEach(d => itens.push(deSolic(t, d))); } catch (e) { /* empresa sem leitura */ } } };
      await Promise.all([trab(), trab(), trab(), trab()]);
      try { const s = await FB.db.collection('lgpdPedidos').get(); s.docs.forEach(d => itens.push(dePedido(d))); L.colOk = true; }
      catch (e) { L.colOk = /permission/i.test(String(e.code || e.message || '')) ? false : null; }
      await Promise.all(itens.filter(i => i.fonte === 'portal' && i.colabId).map(async i => { i.nome = await nomeColab(i.tid, i.colabId); }));
      itens.sort((a, b) => String(a.prazo || '').localeCompare(String(b.prazo || '')));
      L.itens = itens; L.nT = ts.length; L.em = ts.length ? Date.now() : 0; /* 29/12: lido antes das empresas chegarem (Meu dia na entrada) não vale como lido */
    } finally { L.lendo = false; pintar(); }
    return L.itens;
  }
  const aberto = i => i.etapa === 'novo' || i.etapa === 'andamento';
  const refDe = i => i.fonte === 'portal' ? FB.db.doc(`tenants/${i.tid}/solic/${i.id}`) : FB.db.doc(`lgpdPedidos/${i.id}`);

  /* registra um passo no pedido, no logEquipe e (Portal) na auditoria da empresa */
  async function passo(i, acao, txt, extra) {
    const h = { em: agora(), por: nomeEu0(), email: emailEu0(), acao, txt: String(txt || '').slice(0, 400) };
    const hist = [...(i.hist || []), h].slice(-80);
    const novo = Object.assign({ etapa: i.etapa, prazo: i.prazo, hist }, extra && extra.nx || {});
    if (i.fonte === 'portal') {
      const upd = { lgpdNx: novo };
      if (extra && extra.solic) Object.assign(upd, extra.solic);
      await refDe(i).update(upd);
      if (acao !== 'abriu') try { const id = uidRH(); await FB.db.doc(`tenants/${i.tid}/audit/${id}`).set(enc({ id, em: h.em, por: `Atendimento NEXUM (${h.por})`, acao: `Pedido de LGPD${i.nome ? ' de ' + i.nome : ''}: ${h.txt}`.slice(0, 300) })); } catch (e) { /* auditoria é extra */ }
    } else {
      await refDe(i).update(Object.assign({ etapa: novo.etapa, hist, prazo: novo.prazo }, extra && extra.ped || {}));
    }
    Object.assign(i, { hist, etapa: novo.etapa });
    if (extra && extra.solic) { if (extra.solic.resposta) i.resposta = extra.solic.resposta; if (extra.solic.status) i.statusRh = extra.solic.status; }
    if (extra && extra.ped && extra.ped.resposta) i.resposta = extra.ped.resposta;
    log('lgpd-' + acao, `${quemDe(i)} (${i.empresa || 'Recrutamento'}): ${h.txt}`.slice(0, 300), { tid: i.tid || '', pedido: i.id });
  }
  const quemDe = i => i.nome || (i.fonte === 'portal' ? 'Funcionário' : 'Candidato');

  /* =====================================================================
     cópia dos dados do funcionário (pedido pelo Portal)
     ===================================================================== */
  const COLS_COPIA = ['ponto', 'ferias', 'holerites', 'docs', 'solic', 'ocorr', 'assin', 'chat', 'atend', 'bh', 'adiant', 'comissoes', 'saidas', 'consentimentos', 'acessos', 'logins', 'reunioes', 'avaliacoes', 'desempenho', 'compras', 'consig', 'quebras', 'onb', 'admis'];
  const FORA = /^(foto|fotoB64|fotos|img|imagem|selfie|rosto|face|faces|faceRef|descritor|descriptor|descs|vetor|assinaturaImg|anexo|anexos|arquivo|b64|pdf|html|print)$/i;
  function limpar(v, k) {
    if (k && FORA.test(k)) return v ? '[arquivo ou imagem omitido: fica com a empresa e pode ser pedido em separado]' : v;
    if (typeof v === 'string' && v.startsWith('data:')) return '[arquivo omitido]';
    if (Array.isArray(v)) return v.map(x => limpar(x));
    if (v && typeof v === 'object') { const r = {}; Object.keys(v).forEach(c => { r[c] = limpar(v[c], c); }); return r; }
    return v;
  }
  async function montarCopia(i) {
    const s = await FB.db.doc(`tenants/${i.tid}/colab/${i.colabId}`).get();
    if (!s.exists) throw new Error('o cadastro deste funcionário não existe mais na empresa');
    const cad = dec(s.data()); delete cad.portal; delete cad.faceRef; delete cad.senha;
    const out = { titular: cad.nome || '', empresa: i.empresa, geradoEm: agora(), geradoPor: 'NEXUM RH (operadora dos dados), a pedido do titular', pedido: { tipo: TIPOS[i.tipo] || i.tipoTxt, feitoEm: i.criadoEm },
      aviso: 'Fotos, rosto do ponto (biometria) e arquivos anexados não entram neste arquivo. Se quiser uma cópia deles, peça à empresa.', cadastro: limpar(cad), registros: {} };
    for (const c of COLS_COPIA) {
      try { const q = await FB.db.collection(`tenants/${i.tid}/${c}`).where('colabId', '==', i.colabId).get(); if (q.size) out.registros[c] = q.docs.map(d => limpar(dec(d.data()))); } catch (e) { out.registros[c] = '[não foi possível ler]'; }
    }
    for (const [c, nome] of [['emergencia', 'contatosEmergencia'], ['fotoPerfil', 'fotoPerfil'], ['comport', 'questionarioComportamental']]) {
      try { const d = await FB.db.doc(`tenants/${i.tid}/${c}/${i.colabId}`).get(); if (d.exists) out.registros[nome] = limpar(dec(d.data())); } catch (e) { /* ok */ }
    }
    try { const f = await FB.db.doc(`tenants/${i.tid}/faces/${i.colabId}`).get(); out.biometria = f.exists ? 'Há um cadastro do rosto para o ponto. O desenho do rosto não é entregue por ser um dado técnico; o funcionário pode retirar o consentimento no Portal.' : 'Sem cadastro do rosto.'; } catch (e) { /* ok */ }
    return out;
  }
  function baixar(nome, obj) {
    const b = new Blob([JSON.stringify(obj, null, 2)], { type: 'application/json' }), a = D.createElement('a');
    a.href = URL.createObjectURL(b); a.download = nome; D.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
  }
  const resumoCopia = o => Object.entries(o.registros).map(([k, v]) => `${k}: ${Array.isArray(v) ? v.length : 1}`).join(', ');

  /* =====================================================================
     exclusão (pedido pelo Portal): o que pode apagar e o que a lei manda guardar
     ===================================================================== */
  const APAGAVEIS = [
    { col: 'fotoPerfil', doc: true, nome: 'Foto do perfil escolhida no Portal', marcado: true },
    { col: 'emergencia', doc: true, nome: 'Contatos de emergência', marcado: true },
    { col: 'pushTokens', doc: true, nome: 'Aparelho cadastrado para notificações', marcado: true },
    { col: 'comport', doc: true, nome: 'Questionário comportamental', marcado: true },
    { col: 'elogios', campo: 'de', nome: 'Elogios que ele publicou no mural', marcado: true },
    { col: 'mural', campo: 'de', nome: 'Anúncios de troca de dia no mural', marcado: true },
    { col: 'chat', campo: 'colabId', nome: 'Mensagens do chat com o RH', marcado: false, aviso: 'Podem servir de prova em uma reclamação trabalhista. Só apague se a empresa concordar.' },
    { col: 'dispositivos', doc: true, nome: 'Celulares liberados para bater ponto', marcado: false, aviso: 'Fazem parte do controle do ponto. Só apague se ele não trabalha mais na empresa.' }
  ];
  const GUARDADOS = [
    ['Cadastro, contrato e documentos assinados', 'CLT, eSocial e contrato de trabalho: guardados por 5 anos após o fim do contrato (prazo para reclamar na Justiça do Trabalho).'],
    ['Marcações de ponto e banco de horas', 'Portaria 671/2021 e CLT, art. 74: guardados por 5 anos.'],
    ['Holerites, folha, férias e 13º', 'INSS, FGTS e Imposto de Renda: guardados por pelo menos 5 anos.'],
    ['Atestados, ASO e ocorrências', 'Saúde e segurança do trabalho (NR-7): os registros dos exames ficam por pelo menos 20 anos após o desligamento.'],
    ['Pedidos feitos pelo Portal e assinaturas', 'Prova do que foi pedido, aprovado e assinado.']
  ];
  async function levantar(i) {
    const lista = [];
    for (const a of APAGAVEIS) {
      try {
        if (a.doc) { const s = await FB.db.doc(`tenants/${i.tid}/${a.col}/${i.colabId}`).get(); if (s.exists) lista.push({ ...a, ids: [s.id], docs: [{ ...dec(s.data()), id: (dec(s.data()) || {}).id || s.id }] }); }
        else { const q = await FB.db.collection(`tenants/${i.tid}/${a.col}`).where(a.campo, '==', i.colabId).get(); if (q.size) lista.push({ ...a, ids: q.docs.map(d => d.id), docs: q.docs.map(d => ({ ...dec(d.data()), id: (dec(d.data()) || {}).id || d.id })) }); }
      } catch (e) { lista.push({ ...a, erro: erroTxt(e), ids: [], docs: [] }); }
    }
    let face = null; try { face = (await FB.db.doc(`tenants/${i.tid}/faces/${i.colabId}`).get()).exists; } catch (e) { face = null; }
    return { lista, face };
  }
  async function apagar(i, escolhidos, motivo) {
    const lix = W.nxLixeiraDono && W.nxLixeiraDono.guardar;
    if (typeof lix !== 'function') throw new Error('a Lixeira das empresas não carregou; recarregue o Painel antes de apagar');
    const feitos = [];
    for (const a of escolhidos) {
      if (!a.ids.length) continue;
      await lix(i.tid, a.col, a.docs, { resumo: `${a.nome} de ${quemDe(i)} (pedido de LGPD: ${motivo})`.slice(0, 480) });
      for (let k = 0; k < a.ids.length; k += 400) { const b = FB.db.batch(); a.ids.slice(k, k + 400).forEach(id => b.delete(FB.db.doc(`tenants/${i.tid}/${a.col}/${id}`))); await b.commit(); }
      feitos.push(`${a.nome} (${a.ids.length})`);
    }
    return feitos;
  }

  /* =====================================================================
     tela
     ===================================================================== */
  function abrir() {
    A.view = V; D.querySelectorAll('.side .nav button[data-v]').forEach(b => b.classList.toggle('on', b.dataset.v === V));
    const sd = D.getElementById('side'); if (sd) sd.classList.remove('open');
    const tv = D.getElementById('t-view'); if (tv) tv.textContent = TIT;
    pintar();
    if (dono() && !L.lendo && (!L.em || Date.now() - L.em > 3 * 60000 || L.nT !== tenants().length)) carregar();
  }
  function filtrados() {
    const b = L.busca.trim().toLowerCase();
    return L.itens.filter(i => L.filtro === 'todos' || (L.filtro === 'abertos' ? aberto(i) : L.filtro === 'vencidos' ? aberto(i) && diasAte(i.prazo) < 0 : !aberto(i)))
      .filter(i => !b || [i.nome, i.empresa, i.email, i.texto, i.protocolo].join(' ').toLowerCase().includes(b));
  }
  function prazoTxt(i) {
    if (!aberto(i)) return `<span class="hint">${i.etapa === 'recusado' ? 'Recusado' : 'Atendido'}${i.hist.length ? ' em ' + fdia(i.hist[i.hist.length - 1].em) : i.decididoEm ? ' em ' + fdia(i.decididoEm) : ''}</span>`;
    const d = diasAte(i.prazo);
    if (d == null) return '<span class="hint">—</span>';
    return d < 0 ? `<span class="pill bad">Venceu há ${plural(-d, 'dia')}</span>` : d <= 3 ? `<span class="pill warn">${d === 0 ? 'Vence hoje' : 'Faltam ' + plural(d, 'dia')}</span>` : `<span class="pill mut">Faltam ${plural(d, 'dia')}</span>`;
  }
  function pintar() {
    if (A.view !== V) return;
    const el = D.getElementById('view'); if (!el) return;
    if (!dono()) { el.innerHTML = `<section class="panel"><h2>${TIT}</h2><p class="hint" style="margin:0">Só a proprietária da plataforma abre esta tela.</p></section>`; return; }
    const ab = L.itens.filter(aberto), venc = ab.filter(i => diasAte(i.prazo) < 0), perto = ab.filter(i => { const d = diasAte(i.prazo); return d >= 0 && d <= 3; });
    const l = filtrados();
    el.innerHTML = `<section class="panel lg27-hero"><div class="lg27-ht"><span class="lg27-hi">${SV(IC.lgpd, 24)}</span><div><h2>${TIT}</h2>
        <p>Pedidos de cópia, exclusão ou correção de dados feitos por funcionários dos clientes (Portal) e por candidatos (Recrutamento). Prazo de 15 dias. Cada passo fica registrado.</p></div>
        <div class="lg27-acts"><button class="btn sec" id="lg27-r" ${L.lendo ? 'disabled' : ''}>${SV(IC.medir, 16)} ${L.lendo ? 'Lendo…' : 'Atualizar'}</button><button class="btn" id="lg27-n">${SV(IC.mais, 16)} Registrar pedido</button></div></div>
        ${L.colOk === false ? `<div class="lg27-av">${SV(IC.alerta, 16)}<div><b>Pedidos dos candidatos e os registrados aqui ainda não aparecem</b><span>Falta colar a regra do Firebase (item 2 da pasta PARTES-27-dez-uso-lgpd-teste-termos). Os pedidos do Portal do Colaborador já aparecem.</span></div></div>` : ''}
        <div class="lg27-n"><div><b>${ab.length}</b><small>em aberto</small></div><div class="${perto.length ? 'warn' : ''}"><b>${perto.length}</b><small>vencem em até 3 dias</small></div><div class="${venc.length ? 'bad' : ''}"><b>${venc.length}</b><small>com prazo vencido</small></div><div><b>${L.itens.length - ab.length}</b><small>atendidos ou recusados</small></div></div></section>
      <section class="panel"><div class="lg27-fh"><div class="tabs" role="tablist">${[['abertos', 'Em aberto'], ['vencidos', 'Vencidos'], ['fechados', 'Atendidos'], ['todos', 'Todos']].map(([k, r]) => `<button type="button" data-lf="${k}" class="${L.filtro === k ? 'on' : ''}" role="tab" aria-selected="${L.filtro === k}">${r}</button>`).join('')}</div>
        <input class="inp" id="lg27-b" placeholder="Procurar por nome, empresa ou protocolo" aria-label="Procurar" value="${E(L.busca)}"></div>
      ${l.length ? `<div class="lg27-tw"><table class="lg27-t"><thead><tr><th>Pedido</th><th>Quem pediu</th><th>Origem</th><th>Etapa</th><th>Prazo</th><th></th></tr></thead><tbody>${l.map(linha).join('')}</tbody></table></div>`
        : `<p class="hint" style="margin:8px 0 0">${L.lendo ? 'Lendo os pedidos…' : L.filtro === 'abertos' ? 'Nenhum pedido de LGPD em aberto.' : 'Nenhum pedido neste filtro.'}</p>`}</section>`;
    el.querySelector('#lg27-r').onclick = () => carregar();
    el.querySelector('#lg27-n').onclick = () => registrarNovo();
    el.querySelectorAll('[data-lf]').forEach(b => b.onclick = () => { L.filtro = b.dataset.lf; pintar(); });
    const bi = el.querySelector('#lg27-b'); bi.oninput = () => { L.busca = bi.value; const p = bi.selectionStart; pintar(); const n = D.getElementById('lg27-b'); if (n) { n.focus(); n.setSelectionRange(p, p); } };
    el.querySelectorAll('[data-li]').forEach(b => b.onclick = () => { const i = L.itens.find(x => x.fonte + ':' + x.id === b.dataset.li); if (i) ficha(i); });
  }
  function linha(i) {
    const et = ETAPAS[i.etapa] || ETAPAS.novo, origem = i.fonte === 'portal' ? `Portal · ${E(i.empresa)}` : i.fonte === 'recrutamento' ? `Recrutamento${i.empresa ? ' · ' + E(i.empresa) : ''}` : `Registrado aqui${i.canal ? ' · ' + E(i.canal) : ''}`;
    return `<tr><td><b>${E(TIPOS[i.tipo] || i.tipoTxt || 'Pedido')}</b><small>${E(String(i.texto || '').slice(0, 90))}</small></td><td>${E(quemDe(i))}<small>${fdh(i.criadoEm)}</small></td><td>${origem}</td>
      <td><span class="pill ${et[1] === 'pri' ? '' : et[1]}">${et[0]}</span></td><td>${prazoTxt(i)}</td><td><button class="btn sec sm" data-li="${E(i.fonte + ':' + i.id)}">Abrir</button></td></tr>`;
  }

  /* ---------- ficha do pedido ---------- */
  function ficha(i) {
    const et = ETAPAS[i.etapa] || ETAPAS.novo, ehPortal = i.fonte === 'portal', ehExc = /^(eliminacao|exclusao)$/.test(i.tipo), ehCop = i.tipo === 'copia' || i.tipo === 'informacao';
    if (!(i.hist || []).some(h => h.acao === 'abriu')) ok(() => passo(i, 'abriu', 'Abriu o pedido no Painel do Dono').catch(() => {}));
    const instrRs = i.fonte !== 'portal' ? `<div class="lg27-box">${SV(IC.pessoa, 16)}<div><b>Como atender no Recrutamento</b><span>${ehExc ? 'O candidato pode excluir a conta sozinho em Meu perfil > Conta e privacidade. Para apagar o que a empresa registrou (avaliações, entrevistas e anotações), abra o Recrutamento da empresa, procure o candidato pelo e-mail e exclua a ficha. Depois marque como atendido aqui, dizendo o que foi apagado.' : ehCop ? 'O candidato baixa o perfil e as candidaturas sozinho em Meu perfil > Baixar meus dados. Se ele pediu também o que a empresa registrou, abra a ficha do candidato no Recrutamento e envie a ele por e-mail.' : 'Faça a correção ou responda no Recrutamento e marque como atendido aqui.'}</span></div></div>` : '';
    const contato = i.email ? `<a href="mailto:${E(i.email)}?subject=${encodeURIComponent('Seu pedido sobre dados pessoais (protocolo ' + (i.protocolo || '') + ')')}">${E(i.email)}</a>` : '';
    modal(`${TIPOS[i.tipo] || i.tipoTxt || 'Pedido de LGPD'}`, `
      <div class="lg27-ft">
        <div class="lg27-kv"><div><small>Quem pediu</small><b>${E(quemDe(i))}</b>${contato ? `<span>${contato}${i.telefone ? ' · ' + E(i.telefone) : ''}</span>` : ''}</div>
          <div><small>${ehPortal ? 'Empresa' : 'Origem'}</small><b>${E(i.empresa || (i.fonte === 'recrutamento' ? 'Recrutamento' : 'Registrado no Painel'))}</b><span>${ehPortal ? 'Portal do Colaborador' : i.fonte === 'recrutamento' ? 'Portal do candidato' : E(i.canal || '')}${i.protocolo ? ' · protocolo ' + E(i.protocolo) : ''}</span></div>
          <div><small>Pedido em</small><b>${fdh(i.criadoEm)}</b><span>Prazo: ${fdia(i.prazo)}</span></div>
          <div><small>Etapa</small><b>${et[0]}</b><span>${aberto(i) ? (diasAte(i.prazo) < 0 ? 'prazo vencido' : 'faltam ' + plural(Math.max(0, diasAte(i.prazo)), 'dia')) : ''}</span></div></div>
        <div class="lg27-txt"><small>O que a pessoa escreveu</small><p>${E(i.texto || '—')}</p></div>
        ${i.resposta ? `<div class="lg27-txt"><small>Resposta${i.decididoPor ? ' (' + E(i.decididoPor) + ')' : ''}</small><p>${E(i.resposta)}</p></div>` : ''}
        ${instrRs}
        ${ehPortal && ehExc && aberto(i) ? `<div class="lg27-box">${SV(IC.lixo, 16)}<div><b>Exclusão: nada é apagado sozinho</b><span>"Ver o que pode ser apagado" mostra cada item. Você marca, escreve o motivo e confirma. Tudo vai antes para a Lixeira da empresa (30 dias).</span></div></div>` : ''}
        <h4>${SV(IC.hist, 15)} Registro do pedido</h4>
        <ol class="lg27-hl"><li><b>${fdh(i.criadoEm)}</b><span>Pedido feito ${ehPortal ? 'pelo funcionário no Portal' : i.fonte === 'recrutamento' ? 'pelo candidato no Recrutamento' : 'e registrado no Painel'}</span></li>${(i.hist || []).map(h => `<li><b>${fdh(h.em)}</b><span>${E(h.txt)} <em>${E(h.por || '')}</em></span></li>`).join('')}${i.decididoEm && !(i.hist || []).some(h => /^(entregou|respondeu|apagou|recusou)$/.test(h.acao)) ? `<li><b>${fdh(i.decididoEm)}</b><span>${i.statusRh === 'recusada' ? 'Recusado' : 'Marcado como atendido'} pelo RH da empresa <em>${E(i.decididoPor || '')}</em></span></li>` : ''}</ol>
      </div>`, {
      size: 'lg',
      foot: `<button class="btn sec" data-close>Fechar</button><button class="btn sec" id="lg27-nt">${SV(IC.nota, 15)} Anotar</button>${aberto(i) ? `${i.etapa === 'novo' ? `<button class="btn sec" id="lg27-as">${SV(IC.pessoa, 15)} Assumir</button>` : ''}<button class="btn sec" id="lg27-rc">${SV(IC.x, 15)} Recusar</button>${ehPortal && ehCop ? `<button class="btn sec" id="lg27-cp">${SV(IC.copia, 15)} Gerar a cópia</button>` : ''}${ehPortal && ehExc ? `<button class="btn danger" id="lg27-ex">${SV(IC.lixo, 15)} Ver o que pode ser apagado</button>` : ''}<button class="btn" id="lg27-ok">${SV(IC.ok, 15)} Marcar como atendido</button>` : ''}`,
      onMount: m => {
        const re = () => { closeModal(true); pintar(); ficha(i); };
        m.querySelector('#lg27-nt').onclick = () => pedirTexto('Anotar no pedido', 'Anotação', '', async t => { await passo(i, 'nota', 'Anotação: ' + t); re(); });
        const as = m.querySelector('#lg27-as'); if (as) as.onclick = async () => { as.disabled = true; try { i.etapa = 'andamento'; await passo(i, 'assumiu', `Assumiu o pedido (${nomeEu0()})`, { nx: { etapa: 'andamento' } }); re(); } catch (e) { as.disabled = false; toast('Não foi possível: ' + erroTxt(e), true); } };
        const rc = m.querySelector('#lg27-rc'); if (rc) rc.onclick = () => pedirTexto('Recusar o pedido', 'Motivo (a pessoa vê esta resposta)', 'Os dados pedidos são guardados por obrigação legal (art. 16, I, da LGPD) e não podem ser apagados agora.', async t => {
          i.etapa = 'recusado';
          await passo(i, 'recusou', 'Recusou: ' + t, { nx: { etapa: 'recusado' }, solic: { status: 'recusada', resposta: t, decididoEm: agora(), decididoPor: 'NEXUM (atendimento LGPD)' }, ped: { resposta: t, etapa: 'recusado' } }); re();
        });
        const cp = m.querySelector('#lg27-cp'); if (cp) cp.onclick = () => gerarCopia(i, re);
        const ex = m.querySelector('#lg27-ex'); if (ex) ex.onclick = () => verExclusao(i, re);
        const okb = m.querySelector('#lg27-ok'); if (okb) okb.onclick = () => pedirTexto('Marcar como atendido', ehPortal ? 'Resposta (o funcionário vê no Portal)' : 'O que foi feito (fica no registro)', ehCop ? 'A cópia dos seus dados foi entregue.' : '', async t => {
          i.etapa = 'concluido';
          await passo(i, 'respondeu', 'Atendido: ' + t, { nx: { etapa: 'concluido' }, solic: { status: 'aprovada', resposta: t, decididoEm: agora(), decididoPor: 'NEXUM (atendimento LGPD)' }, ped: { resposta: t, etapa: 'concluido' } }); re();
        });
      }
    });
  }
  function pedirTexto(titulo, rot, padrao, fn) {
    modal(titulo, `<div class="fld"><label for="lg27-tx">${E(rot)}</label><textarea class="inp" id="lg27-tx" rows="4" maxlength="400">${E(padrao || '')}</textarea></div>`, {
      size: 'sm', foot: `<button class="btn sec" data-close>Cancelar</button><button class="btn" id="lg27-tok">Salvar</button>`,
      onMount: m => { m.querySelector('#lg27-tok').onclick = async function () { const t = m.querySelector('#lg27-tx').value.trim(); if (t.length < 5) { toast('Escreva um pouco mais.', true); return; } this.disabled = true; try { await fn(t); toast('Registrado.'); } catch (e) { this.disabled = false; toast('Não foi possível: ' + erroTxt(e), true); } }; }
    });
  }
  async function gerarCopia(i, re) {
    toast('Juntando os dados…');
    try {
      const o = await montarCopia(i);
      const nome = `dados-${String(o.titular || 'funcionario').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9]+/g, '-').toLowerCase()}-${new Date().toISOString().slice(0, 10)}.json`;
      baixar(nome, o);
      if (i.etapa === 'novo') i.etapa = 'andamento';
      await passo(i, 'copia', `Gerou a cópia dos dados (${resumoCopia(o) || 'só o cadastro'})`, { nx: { etapa: i.etapa } });
      modal('Cópia gerada', `<p style="margin-top:0">O arquivo <b>${E(nome)}</b> foi baixado neste computador. Ele tem o cadastro e os registros da empresa sobre ${E(o.titular || 'o funcionário')}, sem fotos, biometria e arquivos.</p>
        <div class="fld"><label for="lg27-fm">Como vai entregar?</label><select class="inp" id="lg27-fm"><option value="e-mail">Por e-mail</option><option value="em mãos pelo RH da empresa">Em mãos, pelo RH da empresa</option><option value="pelo WhatsApp">Pelo WhatsApp</option></select></div>
        <p class="hint">Quando entregar, marque aqui: o pedido fica como atendido e o funcionário vê a resposta no Portal.</p>`, {
        size: 'sm', foot: '<button class="btn sec" data-close>Entrego depois</button><button class="btn" id="lg27-ent">Já entreguei</button>',
        onClose: re,
        onMount: m => { m.querySelector('#lg27-ent').onclick = async function () { this.disabled = true; const f = m.querySelector('#lg27-fm').value, t = `A cópia dos seus dados foi entregue ${f} em ${new Date().toLocaleDateString('pt-BR')}.`; try { i.etapa = 'concluido'; await passo(i, 'entregou', `Entregou a cópia ${f}`, { nx: { etapa: 'concluido' }, solic: { status: 'aprovada', resposta: t, decididoEm: agora(), decididoPor: 'NEXUM (atendimento LGPD)' } }); toast('Pedido atendido.'); closeModal(true); re(); } catch (e) { this.disabled = false; toast('Não foi possível: ' + erroTxt(e), true); } }; }
      });
    } catch (e) { toast('Não foi possível gerar a cópia: ' + erroTxt(e), true); }
  }
  async function verExclusao(i, re) {
    toast('Procurando o que pode ser apagado…');
    let lev; try { lev = await levantar(i); } catch (e) { return toast('Não foi possível ler: ' + erroTxt(e), true); }
    const tem = lev.lista.filter(a => a.ids.length);
    modal(`Exclusão dos dados de ${quemDe(i)}`, `
      <h4 class="lg27-h4">${SV(IC.lixo, 15)} Pode ser apagado</h4>
      ${tem.length ? `<ul class="lg27-ex">${tem.map((a, k) => `<li><label><input type="checkbox" data-ek="${k}" ${a.marcado ? 'checked' : ''}><span><b>${E(a.nome)}</b> <small>${plural(a.ids.length, 'registro')}</small>${a.aviso ? `<em>${E(a.aviso)}</em>` : ''}</span></label></li>`).join('')}</ul>` : '<p class="hint">Não há dados opcionais guardados deste funcionário.</p>'}
      ${lev.lista.filter(a => a.erro).length ? `<p class="hint">Não deu para ler: ${E(lev.lista.filter(a => a.erro).map(a => a.nome).join(', '))}.</p>` : ''}
      <h4 class="lg27-h4">${SV(IC.lgpd, 15)} Fica guardado por obrigação legal</h4>
      <ul class="lg27-gd">${GUARDADOS.map(([a, b]) => `<li><b>${E(a)}</b><span>${E(b)}</span></li>`).join('')}</ul>
      <p class="hint">${lev.face ? 'Há um cadastro do rosto para o ponto. Esta tela não mexe na biometria: o funcionário retira o consentimento no Portal (Biometria) e o cadastro some, ou o RH apaga no Ponto Biométrico IA.' : 'Não há cadastro do rosto para o ponto.'}</p>
      ${tem.length ? `<div class="fld"><label for="lg27-mo">Motivo (fica no registro e na Lixeira)</label><input class="inp" id="lg27-mo" maxlength="200" value="Pedido de exclusão do titular pelo Portal"></div>` : ''}`, {
      size: 'lg',
      foot: `<button class="btn sec" data-close>Cancelar</button>${tem.length ? `<button class="btn danger" id="lg27-ap">${SV(IC.lixo, 15)} Apagar os marcados</button>` : ''}`,
      onMount: m => {
        const b = m.querySelector('#lg27-ap'); if (!b) return;
        b.onclick = async function () {
          const esc = [...m.querySelectorAll('[data-ek]')].filter(x => x.checked).map(x => tem[+x.dataset.ek]);
          const mo = m.querySelector('#lg27-mo').value.trim();
          if (!esc.length) return toast('Marque o que quer apagar.', true);
          if (mo.length < 5) return toast('Escreva o motivo.', true);
          this.disabled = true;
          try {
            const feitos = await apagar(i, esc, mo);
            if (i.etapa === 'novo') i.etapa = 'andamento';
            await passo(i, 'apagou', `Apagou (foi antes para a Lixeira da empresa): ${feitos.join(', ')}. Motivo: ${mo}`, { nx: { etapa: i.etapa } });
            closeModal(true);
            pedirTexto('Responder ao funcionário', 'Resposta (o funcionário vê no Portal)', `Apagamos os dados opcionais que pediu (${feitos.map(f => f.replace(/ \(\d+\)$/, '').toLowerCase()).join(', ')}). Os dados exigidos por lei (cadastro, ponto, folha, férias e documentos) ficam guardados pelo prazo legal.`, async t => {
              i.etapa = 'concluido';
              await passo(i, 'respondeu', 'Atendido: ' + t, { nx: { etapa: 'concluido' }, solic: { status: 'aprovada', resposta: t, decididoEm: agora(), decididoPor: 'NEXUM (atendimento LGPD)' } }); closeModal(true); re();
            });
          } catch (e) { this.disabled = false; toast('Não foi possível apagar: ' + erroTxt(e), true); }
        };
      }
    });
  }

  /* ---------- registrar um pedido que chegou por e-mail, WhatsApp ou telefone ---------- */
  function registrarNovo() {
    if (L.colOk === false) return toast('Para registrar aqui, cole antes a regra do item 2 da pasta PARTES-27-dez-uso-lgpd-teste-termos.', true);
    const ts = tenants().slice().sort((a, b) => String(a.nome || '').localeCompare(String(b.nome || ''), 'pt-BR'));
    modal('Registrar pedido de LGPD', `
      <div class="lg27-g2"><div class="fld"><label for="lg27-nn">Nome de quem pediu</label><input class="inp" id="lg27-nn" maxlength="120"></div>
        <div class="fld"><label for="lg27-ne">E-mail</label><input class="inp" id="lg27-ne" type="email" maxlength="160"></div></div>
      <div class="lg27-g2"><div class="fld"><label for="lg27-nt2">O que pediu</label><select class="inp" id="lg27-nt2">${Object.entries({ copia: TIPOS.copia, exclusao: TIPOS.exclusao, correcao: TIPOS.correcao, informacao: TIPOS.informacao, revogacao: TIPOS.revogacao, outro: TIPOS.outro }).map(([k, v]) => `<option value="${k}">${E(v)}</option>`).join('')}</select></div>
        <div class="fld"><label for="lg27-nc">Chegou por</label><select class="inp" id="lg27-nc"><option>E-mail</option><option>WhatsApp</option><option>Telefone</option><option>Carta</option><option>Outro</option></select></div></div>
      <div class="lg27-g2"><div class="fld"><label for="lg27-nem">Empresa (se for funcionário ou candidato de um cliente)</label><select class="inp" id="lg27-nem"><option value="">Não se aplica</option>${ts.map(t => `<option value="${E(t.id)}">${E(t.nome)}</option>`).join('')}</select></div>
        <div class="fld"><label for="lg27-nd">Data do pedido</label><input class="inp" id="lg27-nd" type="date" value="${new Date(Date.now() - 3 * 3600e3).toISOString().slice(0, 10)}"></div></div>
      <div class="fld"><label for="lg27-nx">O que a pessoa escreveu</label><textarea class="inp" id="lg27-nx" rows="3" maxlength="1000"></textarea></div>
      <p class="hint">O prazo de 15 dias conta a partir da data do pedido.</p>`, {
      foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="lg27-ns">Registrar</button>',
      onMount: m => { m.querySelector('#lg27-ns').onclick = async function () {
        const g = id => m.querySelector(id).value.trim();
        const nome = g('#lg27-nn'), texto = g('#lg27-nx'), dia = g('#lg27-nd');
        if (nome.length < 3) return toast('Escreva o nome de quem pediu.', true);
        if (texto.length < 5) return toast('Escreva o que a pessoa pediu.', true);
        const tid = g('#lg27-nem'), t = tid ? tPorId(tid) : null, criadoEm = dia ? new Date(dia + 'T12:00:00-03:00').toISOString() : agora();
        const ref = FB.db.collection('lgpdPedidos').doc(), protocolo = ref.id.slice(0, 8).toUpperCase();
        const d = { id: ref.id, origem: 'manual', canal: g('#lg27-nc'), tipo: g('#lg27-nt2'), nome: nome.slice(0, 120), email: g('#lg27-ne').slice(0, 160), texto: texto.slice(0, 1000), tid: tid || '', empresaNome: t ? t.nome : '',
          status: 'novo', etapa: 'novo', criadoEm, prazo: prazoDe(criadoEm), protocolo, hist: [{ em: agora(), por: nomeEu0(), email: emailEu0(), acao: 'registrou', txt: `Registrou o pedido recebido por ${g('#lg27-nc')}` }] };
        this.disabled = true;
        try { await ref.set(d); log('lgpd-registrou', `Registrou pedido de LGPD de ${d.nome} (${TIPOS[d.tipo]}), protocolo ${protocolo}`); closeModal(true); toast(`Pedido registrado, protocolo ${protocolo}.`); await carregar(); }
        catch (e) { this.disabled = false; toast('Não foi possível registrar: ' + erroTxt(e), true); }
      }; }
    });
  }

  /* ---------- menu e rota ---------- */
  if (typeof ICO === 'object') ICO[V] = IC.lgpd;
  if (!NAV.some(x => x[0] === V)) { let i = NAV.findIndex(x => x[0] === 'sup'); NAV.splice(i < 0 ? NAV.length : i + 1, 0, [V, TIT]); }
  if (typeof MENU_GRUPOS !== 'undefined') { const g = MENU_GRUPOS.find(x => x[0] === 'ATENDIMENTO'); if (g && !g[1].includes(V)) g[1].push(V); }
  { const _go = go; go = function (v, ms) {
    if (v === V && ms && A.view === V && D.getElementById('lg27-b')) return;
    if (v === V) return abrir();
    return _go.apply(this, arguments);
  }; }
  setTimeout(() => ok(() => { if (A.user && D.getElementById('view') && !D.querySelector(`.side .nav button[data-v="${V}"]`) && typeof podeVer === 'function' && podeVer(V) && typeof renderApp === 'function') renderApp(); }), 0);
  W.nxLgpd27 = {
    carregar,
    abertos: () => L.itens.filter(aberto).map(i => ({ id: i.id, fonte: i.fonte, tid: i.tid, empresa: i.empresa, nome: quemDe(i), tipo: TIPOS[i.tipo] || i.tipoTxt, prazo: i.prazo, diasAte: diasAte(i.prazo) })),
    abrir: () => go(V), _L: L
  };

  const st = D.createElement('style');
  st.textContent = `.lg27-hero .lg27-ht{display:flex;gap:14px;align-items:flex-start}.lg27-ht>div:not(.lg27-acts){flex:1;min-width:0}.lg27-hero h2{margin:0 0 4px}.lg27-hero p{margin:0;color:var(--mut)}.lg27-acts{display:flex;gap:8px;flex-wrap:wrap}
  .lg27-hi{width:44px;height:44px;border-radius:12px;background:var(--pri-s,#EAF1FF);color:var(--pri,#1F5FE8);display:flex;align-items:center;justify-content:center;flex:none}
  .lg27-n{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin-top:16px}.lg27-n>div{border:1px solid var(--line);border-radius:12px;padding:12px 14px;background:var(--soft,#F4F7FD)}.lg27-n b{display:block;font-size:24px;line-height:1.2}.lg27-n small{color:var(--mut);font-size:12.5px}
  .lg27-n .warn{background:var(--warn-s,#FFF6E5);border-color:#F1D39A}.lg27-n .bad{background:#FDECEF;border-color:#F3B8C2}
  .lg27-av,.lg27-box{display:flex;gap:10px;align-items:flex-start;border:1px solid var(--line);border-radius:10px;padding:10px 12px;margin:12px 0 0}.lg27-av{background:var(--warn-s,#FFF6E5);border-color:#F1D39A}.lg27-av>svg{color:var(--warn,#C98A12);flex:none;margin-top:2px}.lg27-box{background:var(--soft,#F4F7FD)}.lg27-box>svg{color:var(--pri,#1F5FE8);flex:none;margin-top:2px}
  .lg27-av b,.lg27-box b{display:block}.lg27-av span,.lg27-box span{display:block;color:var(--mut);font-size:13px;margin-top:2px}
  .lg27-fh{display:flex;gap:12px;align-items:center;flex-wrap:wrap;margin-bottom:10px}.lg27-fh .tabs{margin:0}.lg27-fh .inp{max-width:320px;flex:1}
  .lg27-tw{overflow:auto}.lg27-t{width:100%;border-collapse:collapse;font-size:13.5px}.lg27-t th,.lg27-t td{padding:9px 8px;border-bottom:1px solid var(--line);text-align:left;vertical-align:middle}.lg27-t th{font-size:12.5px;color:var(--mut);font-weight:600}.lg27-t td small{display:block;color:var(--mut);font-size:12px;margin-top:2px}
  .lg27-kv{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}.lg27-kv>div{border:1px solid var(--line);border-radius:10px;padding:10px 12px}.lg27-kv small,.lg27-txt small{display:block;color:var(--mut);font-size:12px}.lg27-kv b{display:block;margin:2px 0}.lg27-kv span{display:block;color:var(--mut);font-size:12.5px;word-break:break-word}
  .lg27-txt{margin-top:12px}.lg27-txt p{margin:4px 0 0;white-space:pre-wrap;background:var(--soft,#F4F7FD);border-radius:8px;padding:8px 10px}
  .lg27-ft h4,.lg27-h4{display:flex;gap:6px;align-items:center;margin:16px 0 6px;font-size:14px}
  .lg27-hl{list-style:none;margin:0;padding:0;border-left:2px solid var(--line)}.lg27-hl li{padding:4px 0 8px 12px;position:relative;font-size:13.5px}.lg27-hl li:before{content:"";position:absolute;left:-6px;top:9px;width:10px;height:10px;border-radius:50%;background:var(--pri,#1F5FE8)}
  .lg27-hl b{display:block;font-size:12.5px;color:var(--mut);font-weight:600}.lg27-hl em{font-style:normal;color:var(--mut);font-size:12.5px}
  .lg27-ex,.lg27-gd{list-style:none;margin:0;padding:0}.lg27-ex li{border-bottom:1px solid var(--line);padding:8px 0}.lg27-ex label{display:flex;gap:10px;align-items:flex-start;cursor:pointer}.lg27-ex small{color:var(--mut)}.lg27-ex em{display:block;font-style:normal;color:var(--warn,#C98A12);font-size:12.5px;margin-top:2px}
  .lg27-gd li{border-bottom:1px solid var(--line);padding:7px 0;font-size:13.5px}.lg27-gd b{display:block}.lg27-gd span{color:var(--mut);font-size:12.5px}
  .lg27-g2{display:grid;grid-template-columns:1fr 1fr;gap:12px}
  @media (max-width:760px){.lg27-n,.lg27-kv,.lg27-g2{grid-template-columns:1fr 1fr}.lg27-hero .lg27-ht{flex-wrap:wrap}}`;
  D.head.appendChild(st);
})();
