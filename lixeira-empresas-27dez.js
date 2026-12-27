/* =====================================================================
   Painel do Dono (27/12/2026): Lixeira das empresas
   O NEXUM RH guarda por 30 dias tudo o que cada empresa apaga (funcionário,
   ponto, batida, documento, férias e ocorrências) em tenants/{empresa}/lixeira
   (nexum-rh: modulos/rh-lixeira-27dez.js). Esta tela abre a lixeira de
   qualquer cliente e restaura com 1 clique, direto do atendimento.
   - Menu ATENDIMENTO > Lixeira das empresas, e o botão "Lixeira" na ficha
     da empresa (Empresas > Detalhes). Só a conta dona da plataforma.
   - Cada restauração fica nos Logs de Auditoria da empresa ("pelo atendimento
     NEXUM", com o nome de quem fez) e no histórico da equipe (logEquipe).
   - O que passou de 30 dias é apagado de vez quando a lista abre.
   - Para outras telas: window.nxLixeiraDono.guardar(tid, col, itens, {resumo})
     guarda registros na lixeira da empresa antes de apagar (ex.: reparos).
   Regras do Firestore: as atuais já deixam a conta dona ler e gravar. Nada a colar.
   Voltar: tirar a linha <script src="lixeira-empresas-27dez.js"> do index.html.
   ===================================================================== */
(function () {
  'use strict';
  if (window.__lxe27) return; window.__lxe27 = 1;
  if (typeof NAV === 'undefined' || typeof go !== 'function' || typeof A === 'undefined') return;
  const D = document, V = 'lixemp', TIT = 'Lixeira das empresas', DIAS = 30;
  const COLS = { colab: 'Funcionário', ponto: 'Ponto', docs: 'Documento', ferias: 'Férias', ocorr: 'Ocorrência' };
  const PLURAL = { colab: 'funcionários', ponto: 'dias de ponto', docs: 'documentos', ferias: 'registros de férias', ocorr: 'ocorrências' };
  const FILTROS = [['', 'Tudo'], ['colab', 'Funcionários'], ['ponto', 'Ponto e batidas'], ['docs', 'Documentos'], ['ferias', 'Férias'], ['ocorr', 'Ocorrências']];
  const SV = (p, s) => `<svg width="${s || 18}" height="${s || 18}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const I = {
    lixo: '<path d="M4 7h16"/><path d="M10 11v6M14 11v6"/><path d="M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12"/><path d="M9 7V4h6v3"/>',
    colab: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    ponto: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    docs: '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M8 13h8M8 17h5"/>',
    ferias: '<path d="M12 3v2M12 19v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M3 12h2M19 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4"/><circle cx="12" cy="12" r="4"/>',
    ocorr: '<path d="M12 3.5 21.5 20h-19z"/><path d="M12 10v4.5M12 17.2h.01"/>',
    volta: '<path d="M4 12a8 8 0 1 0 2.4-5.7"/><path d="M4 4v4.5h4.5"/>',
    busca: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
    rec: '<path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/>',
  };
  const E = s => (typeof esc === 'function' ? esc(s) : String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])));
  const dono = () => A.papel === 'dono' || !A.papel;
  const ten = tid => (A.tenants || []).find(t => t.id === tid) || { id: tid, nome: tid };
  const fh = s => { try { return new Date(s).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }); } catch (e) { return ''; } };
  const restam = e => Math.max(0, Math.ceil((new Date(e.expiraEm) - new Date()) / 864e5));
  const novoId = () => 'lx' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  const uidRH = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const clone = o => (o == null ? o : JSON.parse(JSON.stringify(o)));
  const marcs = r => (r && Array.isArray(r.marc) ? r.marc.filter(Boolean) : []);
  function quem() {
    const em = String((A.user && A.user.email) || '').toLowerCase();
    const nome = (A.membros && A.membros[em] && A.membros[em].nome) || (A.papel === 'dono' || !A.papel ? 'Proprietária' : em);
    return { email: em, nome };
  }

  /* ---------- mesmo formato do NEXUM RH (FB.enc / FB.dec) ---------- */
  const aa = a => Array.isArray(a) ? a.some(x => Array.isArray(x) || aa(x)) : !!(a && typeof a === 'object') && Object.values(a).some(aa);
  const srv = a => { if (a === '__SRV__') return firebase.firestore.FieldValue.serverTimestamp(); if (Array.isArray(a)) return a; if (a && typeof a === 'object') { const e = {}; for (const k in a) e[k] = srv(a[k]); return e; } return a; };
  function enc(a) { const e = {}; for (const k in a) { const v = a[k]; if (v !== undefined) e[k] = aa(v) ? '\x01J' + JSON.stringify(v) : v; } return srv(JSON.parse(JSON.stringify(e))); }
  const ts = a => { if (a && typeof a.toDate === 'function') return a.toDate().toISOString(); if (Array.isArray(a)) return a.map(ts); if (a && typeof a === 'object') { const e = {}; for (const k in a) e[k] = ts(a[k]); return e; } return a; };
  function dec(a) { const e = {}; for (const k in a) { const v = a[k]; e[k] = typeof v === 'string' && v.startsWith('\x01J') ? JSON.parse(v.slice(2)) : ts(v); } return e; }
  const col = (tid, c) => FB.db.collection('tenants').doc(tid).collection(c);

  /* ---------- lixeira de uma empresa ---------- */
  async function listar(tid) {
    const s = await col(tid, 'lixeira').orderBy('apagadoEm', 'desc').limit(300).get();
    return s.docs.map(x => { const d = x.data(); delete d.expira; return { ...d, id: x.id, tid }; });
  }
  async function guardar(tid, c, itens, o) {
    o = o || {}; itens = (itens || []).filter(Boolean); if (!itens.length) return null;
    const agora = new Date(), q = quem();
    const ent = { id: novoId(), col: c, tipo: o.tipo || 'registro', origem: 'painel', qtd: itens.length, resumo: String(o.resumo || `${itens.length} ${PLURAL[c] || 'registros'}`).slice(0, 500), resumos: (o.resumos || []).slice(0, 50),
      colabIds: [...new Set(itens.map(d => (c === 'colab' ? d.id : d.colabId)).filter(Boolean))].slice(0, 50), itens: JSON.stringify(itens),
      apagadoEm: agora.toISOString(), apagadoPor: `Atendimento NEXUM (${q.nome})`, apagadoPorUid: A.uid || '', papel: 'nexum', expiraEm: new Date(agora.getTime() + DIAS * 864e5).toISOString() };
    try { ent.expira = firebase.firestore.Timestamp.fromDate(new Date(ent.expiraEm)); } catch (e) { }
    await col(tid, 'lixeira').doc(ent.id).set(ent);
    return ent.id;
  }
  async function registroAtual(tid, c, id, colabId, data) {
    const s = await col(tid, c).doc(String(id)).get();
    if (s.exists) return { id: s.id, d: dec(s.data()) };
    if (c === 'ponto' && colabId && data) {
      const q = await col(tid, 'ponto').where('colabId', '==', colabId).where('data', '==', data).limit(1).get();
      if (!q.empty) return { id: q.docs[0].id, d: dec(q.docs[0].data()), outro: true };
    }
    return null;
  }
  const junta = (r, ms, ev) => { r.marc = [...new Set([...marcs(r), ...ms])].sort(); if (ev && Object.keys(ev).length) { r.ev = { ...(r.ev || {}) }; Object.keys(ev).forEach(m => { r.ev[m] = ev[m]; }); } return r; };
  async function restaurar(tid, ent) {
    const c = ent.col; if (!COLS[c]) throw new Error('Tipo de registro desconhecido.');
    const itens = typeof ent.itens === 'string' ? JSON.parse(ent.itens) : ent.itens || [];
    const grav = []; let pulados = 0;
    if (ent.tipo === 'batida') {
      for (const b of itens) {
        const at = await registroAtual(tid, 'ponto', b.docId, b.colabId, b.data);
        grav.push(at ? junta(at.d.id ? at.d : { ...at.d, id: at.id }, b.marcs, b.ev) : junta({ id: b.docId, colabId: b.colabId, data: b.data, marc: [] }, b.marcs, b.ev));
      }
    } else {
      for (const d of itens) {
        if (!d || d.id == null) continue;
        const at = await registroAtual(tid, c, d.id, c === 'ponto' ? d.colabId : null, c === 'ponto' ? d.data : null);
        if (at && !at.outro) { pulados++; continue; }
        grav.push(at ? junta(at.d.id ? at.d : { ...at.d, id: at.id }, marcs(d), d.ev) : clone(d));
      }
    }
    for (let i = 0; i < grav.length; i += 400) { const bt = FB.db.batch(); grav.slice(i, i + 400).forEach(r => bt.set(col(tid, c).doc(String(r.id)), enc(r))); await bt.commit(); }
    await col(tid, 'lixeira').doc(ent.id).delete();
    const q = quem(), txt = String(ent.resumo || '').slice(0, 180);
    try { const id = uidRH(); await col(tid, 'audit').doc(id).set(enc({ id, em: new Date().toISOString(), por: `Atendimento NEXUM (${q.nome})`, acao: `Restaurou da Lixeira pelo atendimento NEXUM: ${txt}` })); } catch (e) { console.warn('[NEXUM] auditoria da lixeira', e); }
    try { if (typeof logEq === 'function') logEq('lixeira', `${ten(tid).nome}: restaurou ${txt}`); } catch (e) { }
    return { gravados: grav.length, pulados };
  }
  async function apagarDeVez(tid, ent, motivo) {
    await col(tid, 'lixeira').doc(ent.id).delete();
    const q = quem(), txt = String(ent.resumo || '').slice(0, 160);
    try { const id = uidRH(); await col(tid, 'audit').doc(id).set(enc({ id, em: new Date().toISOString(), por: `Atendimento NEXUM (${q.nome})`, acao: `Apagou de vez da Lixeira pelo atendimento NEXUM: ${txt}${motivo ? ' (motivo: ' + motivo + ')' : ''}` })); } catch (e) { }
    try { if (typeof logEq === 'function') logEq('lixeira', `${ten(tid).nome}: apagou de vez ${txt}`); } catch (e) { }
  }
  async function limparVencidas(lista) {
    const agora = new Date().toISOString(); let n = 0;
    for (const e of lista.filter(x => x.expiraEm && x.expiraEm < agora)) { try { await col(e.tid, 'lixeira').doc(e.id).delete(); n++; } catch (er) { break; } }
    return n;
  }
  window.nxLixeiraDono = { guardar, restaurar, listar, DIAS };

  /* ---------- menu ---------- */
  try { ICO[V] = I.lixo; } catch (e) { }
  try { if (!NAV.some(n => n[0] === V)) { const i = NAV.findIndex(n => n[0] === 'sup'); NAV.splice(i > -1 ? i + 1 : NAV.length, 0, [V, TIT]); } } catch (e) { }
  try { const g = MENU_GRUPOS.find(x => x[0] === 'ATENDIMENTO'); if (g && !g[1].includes(V)) { const i = g[1].indexOf('sup'); g[1].splice(i > -1 ? i + 1 : g[1].length, 0, V); } } catch (e) { }
  function botaoMenu() {
    try {
      const nav = D.querySelector('.side .nav'); if (!nav || nav.querySelector(`button[data-v="${V}"]`) || !dono()) return;
      const b = D.createElement('button'); b.dataset.v = V; b.innerHTML = `${ic(I.lixo)}<span>${TIT}</span>`; b.onclick = () => go(V);
      const ref = nav.querySelector('button[data-v="sup"]'); if (ref && ref.parentNode) ref.parentNode.insertBefore(b, ref.nextSibling); else nav.appendChild(b);
      if (typeof agruparMenu === 'function' && !ref) agruparMenu();
    } catch (e) { }
  }
  setInterval(botaoMenu, 1500); botaoMenu();
  { const _go = go; go = function (v) {
      if (v !== V) return _go.apply(this, arguments);
      A.view = V; try { $('#side').classList.remove('open'); } catch (e) { }
      $$('.side .nav button[data-v]').forEach(b => b.classList.toggle('on', b.dataset.v === V)); try { $('#t-view').textContent = TIT; } catch (e) { }
      const el = $('#view'); try { $('.content').scrollTop = 0; } catch (e) { } tela(el, true);
    }; }

  /* ---------- tela ---------- */
  const st = () => (A.lxe = A.lxe || { tid: '', f: '', q: '', lista: null, em: 0 });
  async function carregar() {
    const s = st(), ts = (A.tenants || []).filter(t => !t.robo && (!s.tid || t.id === s.tid));
    const res = await Promise.all(ts.map(t => listar(t.id).then(l => ({ ok: true, l }), e => ({ ok: false, t, e }))));
    const negado = res.filter(r => !r.ok);
    let lista = res.filter(r => r.ok).flatMap(r => r.l);
    const venc = await limparVencidas(lista);
    if (venc) { const ag = new Date().toISOString(); lista = lista.filter(e => !(e.expiraEm && e.expiraEm < ag)); }
    lista.sort((a, b) => String(b.apagadoEm || '').localeCompare(String(a.apagadoEm || '')));
    s.lista = lista; s.em = Date.now(); s.negado = negado.length ? negado[0].e : null; s.chaveTid = s.tid;
  }
  async function tela(el, recarregar) {
    if (!dono()) { el.innerHTML = '<div class="panel empty"><b>Só a conta dona da plataforma</b>A lixeira das empresas mostra dados dos clientes e fica só com a proprietária.</div>'; return; }
    const s = st();
    if (recarregar || !s.lista || s.chaveTid !== s.tid) {
      el.innerHTML = `<div class="lxe27"><div class="panel empty"><b>Abrindo a lixeira ${s.tid ? 'de ' + E(ten(s.tid).nome) : 'das empresas'}…</b></div></div>`;
      try { await carregar(); } catch (e) { el.innerHTML = `<div class="panel empty"><b>Não foi possível abrir a lixeira</b>${E((e && (e.code || e.message)) || '')}</div>`; return; }
      if (A.view !== V) return;
    }
    desenhar(el);
  }
  function desenhar(el) {
    const s = st(), lista = s.lista || [], q = String(s.q || '').trim().toLowerCase();
    const cont = {}; lista.forEach(e => { cont[e.col] = (cont[e.col] || 0) + 1; });
    const vis = lista.filter(e => (!s.f || e.col === s.f) && (!q || (String(e.resumo || '') + ' ' + (e.apagadoPor || '') + ' ' + ten(e.tid).nome).toLowerCase().includes(q)));
    const emp = new Set(lista.map(e => e.tid)).size;
    const ts = (A.tenants || []).filter(t => !t.robo).slice().sort((a, b) => String(a.nome || '').localeCompare(String(b.nome || ''), 'pt-BR'));
    const icoDe = e => (e.tipo === 'batida' ? I.ponto : I[e.col] || I.lixo);
    el.innerHTML = `<div class="lxe27">
  <section class="lxe27-hero"><div class="lxe27-hi">${SV(I.lixo, 26)}</div>
    <div class="lxe27-ht"><h2>${TIT}</h2><p>Tudo o que os clientes apagam no NEXUM RH fica ${DIAS} dias aqui. Restaurar devolve o registro para a empresa e fica nos Logs de Auditoria dela com o seu nome.</p></div>
    <div class="lxe27-hn"><div><b>${lista.length}</b><span>na lixeira</span></div><div><b>${s.tid ? 1 : emp}</b><span>${s.tid ? 'empresa' : emp === 1 ? 'empresa' : 'empresas'}</span></div></div>
  </section>
  ${s.negado ? `<section class="panel lxe27-av">${SV(I.info, 18)}<span>Uma ou mais empresas não abriram (${E(s.negado.code || s.negado.message || 'erro')}). Só a conta dona da plataforma lê a lixeira dos clientes.</span></section>` : ''}
  <div class="lxe27-bar">
    <label class="lxe27-emp"><span>Empresa</span><select class="inp" id="lxe-t"><option value="">Todas as empresas</option>${ts.map(t => `<option value="${E(t.id)}" ${s.tid === t.id ? 'selected' : ''}>${E(t.nome || t.id)}</option>`).join('')}</select></label>
    <label class="lxe27-q">${SV(I.busca, 16)}<input class="inp" id="lxe-q" type="search" placeholder="Buscar por nome, empresa ou quem apagou" value="${E(s.q)}"></label>
    <button class="btn sec" type="button" id="lxe-r">${SV(I.rec, 16)}Atualizar</button>
  </div>
  <div class="lxe27-ch" role="tablist" aria-label="Filtrar por tipo">${FILTROS.map(([k, t]) => `<button type="button" role="tab" aria-selected="${s.f === k}" class="${s.f === k ? 'on' : ''}" data-lxef="${k}">${E(t)}<i>${k ? cont[k] || 0 : lista.length}</i></button>`).join('')}</div>
  ${vis.length ? `<ul class="lxe27-l">${vis.map(e => { const d = restam(e); return `<li class="lxe27-i lxe27-c-${E(e.tipo === 'batida' ? 'batida' : e.col)}">
    <div class="lxe27-ic">${SV(icoDe(e), 20)}</div>
    <div class="lxe27-tx"><div class="lxe27-t">${E(e.resumo)}</div>
      <div class="lxe27-m"><span class="lxe27-emp-n">${E(ten(e.tid).nome)}</span><span class="lxe27-tag">${E(e.tipo === 'batida' ? 'Batida' : COLS[e.col] || 'Registro')}${e.qtd > 1 ? ' · ' + e.qtd : ''}</span>Apagado ${e.apagadoPor ? 'por ' + E(e.apagadoPor) + ' ' : ''}em ${E(fh(e.apagadoEm))}</div></div>
    <div class="lxe27-dd ${d <= 5 ? 'lxe27-urg' : ''}">${d <= 0 ? 'Some hoje' : d === 1 ? 'Some amanhã' : 'Some em ' + d + ' dias'}</div>
    <div class="lxe27-ac"><button type="button" class="btn ghost sm" data-lxed="${E(e.tid + '|' + e.id)}">Detalhes</button><button type="button" class="btn sm" data-lxer="${E(e.tid + '|' + e.id)}">${SV(I.volta, 15)}Restaurar</button></div>
  </li>`; }).join('')}</ul>` : `<div class="panel empty lxe27-vz">${SV(I.lixo, 34)}<b>${lista.length ? 'Nada com esse filtro' : s.tid ? 'A lixeira desta empresa está vazia' : 'Nenhuma empresa tem itens na lixeira'}</b>${lista.length ? 'Troque o filtro ou a busca.' : 'Quando um cliente apagar um funcionário, uma batida, um documento, férias ou uma ocorrência, aparece aqui por ' + DIAS + ' dias.'}</div>`}
</div>`;
    $('#lxe-t', el).onchange = ev => { s.tid = ev.target.value; tela(el, true); };
    $('#lxe-r', el).onclick = () => tela(el, true);
    const qi = $('#lxe-q', el); qi.oninput = () => { s.q = qi.value; const p = qi.selectionStart; desenhar(el); const n = $('#lxe-q', el); if (n) { n.focus(); try { n.setSelectionRange(p, p); } catch (e) { } } };
    $$('[data-lxef]', el).forEach(b => b.onclick = () => { s.f = b.dataset.lxef; desenhar(el); });
    $$('[data-lxer]', el).forEach(b => b.onclick = () => acaoRestaurar(el, b.dataset.lxer, b));
    $$('[data-lxed]', el).forEach(b => b.onclick = () => detalhe(el, b.dataset.lxed));
  }
  const achar = k => { const [tid, id] = String(k).split('|'); return (st().lista || []).find(e => e.tid === tid && e.id === id); };
  function erro(e) { const c = (e && (e.code || e.message)) || ''; toast(/permission/i.test(c) ? 'O Firebase não deixou. Só a conta dona da plataforma restaura a lixeira dos clientes.' : 'Não foi possível: ' + c, true); }
  async function acaoRestaurar(el, k, b) {
    const e = achar(k); if (!e) return;
    const ok = await (typeof nxConfirm === 'function' ? nxConfirm(`${e.resumo}\n\nVolta para o NEXUM RH da ${ten(e.tid).nome} e fica nos Logs de Auditoria da empresa com o seu nome.`, { titulo: 'Restaurar para o cliente?', sim: 'Restaurar', nao: 'Cancelar', perigo: false }) : Promise.resolve(confirm('Restaurar para o cliente?')));
    if (!ok) return;
    if (b) b.disabled = true;
    try {
      const r = await restaurar(e.tid, e);
      toast(r.pulados && !r.gravados ? 'Já estava no sistema do cliente. Saiu da lixeira.' : `Pronto: voltou para ${ten(e.tid).nome}.${r.pulados ? ' ' + r.pulados + ' já estava' + (r.pulados > 1 ? 'm' : '') + ' no sistema.' : ''}`);
      st().lista = (st().lista || []).filter(x => !(x.tid === e.tid && x.id === e.id)); desenhar(el);
    } catch (er) { if (b) b.disabled = false; erro(er); }
  }
  function linhas(e) {
    let it = []; try { it = JSON.parse(e.itens || '[]'); } catch (er) { }
    if (e.tipo === 'batida') return it.map(b => `<li>${E((b.marcs || []).join(', '))} em ${E(b.data || '')}<small>Batidas do dia antes: ${E((b.antes || []).join(', ') || '—')}</small></li>`).join('');
    const rs = e.resumos && e.resumos.length === it.length ? e.resumos : null;
    return it.slice(0, 200).map((d, i) => `<li>${E(rs ? rs[i] : (d.nome || d.titulo || d.tipo || d.data || d.id))}${e.col === 'colab' && (d.cpf || d.admissao) ? `<small>${E([d.cpf ? 'CPF ' + d.cpf : '', d.admissao ? 'admissão ' + d.admissao : ''].filter(Boolean).join(' · '))}</small>` : ''}</li>`).join('') + (it.length > 200 ? `<li>e mais ${it.length - 200}</li>` : '');
  }
  function detalhe(el, k) {
    const e = achar(k); if (!e) return;
    modal('Na lixeira de ' + (ten(e.tid).nome || 'empresa'), `<div class="lxe27-det"><p style="margin:0 0 10px"><b>${E(e.resumo)}</b></p>
      <div class="res"><div><span class="hint">Empresa</span><span>${E(ten(e.tid).nome)} (${E(e.tid)})</span></div><div><span class="hint">Apagado por</span><span>${E(e.apagadoPor || '—')}</span></div><div><span class="hint">Quando</span><span>${E(fh(e.apagadoEm))}</span></div><div><span class="hint">Apagado de vez em</span><span>${E(fh(e.expiraEm))}</span></div></div>
      <h4>O que volta ao restaurar</h4><ul class="lxe27-dl">${linhas(e)}</ul></div>`,
    { size: 'sm', foot: '<button class="btn ghost" id="lxe-del" style="color:var(--bad)">Apagar de vez</button><span class="sp"></span><button class="btn sec" data-close>Fechar</button><button class="btn" id="lxe-res">Restaurar</button>', onMount: m => {
      $('#lxe-res', m).onclick = () => { closeModal(true); acaoRestaurar(el, k); };
      $('#lxe-del', m).onclick = async () => {
        const mot = typeof nxPrompt === 'function' ? await nxPrompt('Por que apagar de vez? Fica nos Logs de Auditoria da empresa. Depois disso não dá mais para restaurar.', '', { titulo: 'Apagar de vez', sim: 'Apagar de vez', perigo: true }) : prompt('Motivo (fica registrado):');
        if (mot == null) return; if (String(mot).trim().length < 3) { toast('Escreva o motivo.', true); return; }
        try { await apagarDeVez(e.tid, e, String(mot).trim().slice(0, 200)); closeModal(true); toast('Apagado de vez.'); st().lista = (st().lista || []).filter(x => !(x.tid === e.tid && x.id === e.id)); desenhar(el); }
        catch (er) { erro(er); }
      };
    } });
  }

  /* ---------- botão na ficha da empresa ---------- */
  function botaoFicha(t) {
    let n = 0; const tenta = () => {
      const m = D.querySelector('#modal-root .modal'), pf = m && m.querySelector('.modal-f');
      if (!pf) { if (++n < 10) setTimeout(tenta, 60); return; }
      if (pf.querySelector('#lxe-dt') || !t || !dono()) return;
      pf.insertAdjacentHTML('afterbegin', `<button class="btn sec" id="lxe-dt" type="button">${SV(I.lixo, 16)}Lixeira</button>`);
      pf.querySelector('#lxe-dt').onclick = () => { closeModal(true); st().tid = t.id; st().f = ''; st().q = ''; go(V); };
    }; setTimeout(tenta, 30);
  }
  function ligarFicha() {
    if (typeof detalhes !== 'function' || detalhes.__lxe) return;
    const _d = detalhes; const novo = function (t) { const r = _d.apply(this, arguments); try { botaoFicha(t); } catch (e) { } return r; }; novo.__lxe = true;
    Object.keys(_d).forEach(k => { try { novo[k] = _d[k]; } catch (e) { } });
    detalhes = novo; try { window.detalhes = novo; } catch (e) { }
  }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', () => setTimeout(ligarFicha, 0)); else setTimeout(ligarFicha, 0);
  setInterval(ligarFicha, 3000);

  /* ---------- estilo ---------- */
  if (!D.getElementById('lxe27-css')) D.head.insertAdjacentHTML('beforeend', `<style id="lxe27-css">
.lxe27{max-width:1150px}
.lxe27-hero{position:relative;overflow:hidden;display:flex;gap:18px;align-items:center;flex-wrap:wrap;background:radial-gradient(700px 260px at 90% -20%,#2453D8 0%,rgba(36,83,216,0) 60%),linear-gradient(150deg,#071331,#0B1D4F 60%,#10307E);color:#fff;border-radius:20px;padding:22px 24px;margin-bottom:16px}
.lxe27-hi{width:50px;height:50px;border-radius:15px;display:grid;place-items:center;background:rgba(255,255,255,.12);flex:none}
.lxe27-ht{flex:1;min-width:240px}.lxe27-ht h2{margin:0 0 4px;color:#fff;font-size:21px}.lxe27-ht p{margin:0;color:#C7D4F2;font-size:13.5px;line-height:1.5;max-width:640px}
.lxe27-hn{display:flex;gap:10px}.lxe27-hn div{background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.16);border-radius:13px;padding:10px 14px;min-width:100px}.lxe27-hn b{display:block;font-size:22px;line-height:1.15}.lxe27-hn span{font-size:12px;color:#C7D4F2}
.lxe27-av{display:flex;gap:10px;align-items:center;border-color:var(--bad,#C62D46);color:var(--bad,#C62D46);padding:12px 16px}
.lxe27-bar{display:flex;gap:12px;align-items:flex-end;flex-wrap:wrap;margin-bottom:12px}.lxe27-bar .btn{display:inline-flex;gap:6px;align-items:center}
.lxe27-emp{display:flex;flex-direction:column;gap:4px;font-size:12.5px;color:var(--mut,#6B7590);min-width:240px}.lxe27-emp .inp{width:100%}
.lxe27-q{position:relative;display:flex;align-items:center;flex:1;min-width:240px}.lxe27-q svg{position:absolute;left:11px;color:var(--mut,#6B7590)}.lxe27-q .inp{padding-left:34px!important;width:100%}
.lxe27-ch{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:14px}.lxe27-ch button{all:unset;cursor:pointer;display:inline-flex;gap:7px;align-items:center;padding:7px 12px;border-radius:999px;border:1px solid var(--line,#E3E8F2);background:var(--card,#fff);color:var(--txt,#0F1B33);font-size:13px;font-weight:600}
.lxe27-ch button i{font-style:normal;font-size:11.5px;background:rgba(0,0,0,.05);color:var(--mut,#6B7590);border-radius:999px;padding:1px 7px}.lxe27-ch button.on{background:var(--pri,#1A5CFF);border-color:var(--pri,#1A5CFF);color:#fff}.lxe27-ch button.on i{background:rgba(255,255,255,.22);color:#fff}
.lxe27-ch button:focus-visible{outline:2px solid var(--pri,#1A5CFF);outline-offset:2px}
.lxe27-l{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:8px}
.lxe27-i{display:grid;grid-template-columns:auto 1fr auto auto;gap:14px;align-items:center;background:var(--card,#fff);border:1px solid var(--line,#E3E8F2);border-radius:14px;padding:12px 14px}
.lxe27-ic{width:40px;height:40px;border-radius:12px;display:grid;place-items:center;background:#EAF1FF;color:#1F5BD8}
.lxe27-c-ponto .lxe27-ic,.lxe27-c-batida .lxe27-ic{background:#E9F7F0;color:#178A55}.lxe27-c-docs .lxe27-ic{background:#F2EEFF;color:#6A45D8}.lxe27-c-ferias .lxe27-ic{background:#FFF5E6;color:#C07A10}.lxe27-c-ocorr .lxe27-ic{background:#FDECEF;color:#C62D46}
.lxe27-tx{min-width:0}.lxe27-t{font-weight:600;font-size:14.5px;line-height:1.4;word-break:break-word}.lxe27-m{font-size:12.5px;color:var(--mut,#6B7590);margin-top:3px;display:flex;gap:8px;flex-wrap:wrap;align-items:center}
.lxe27-emp-n{font-weight:700;color:var(--txt,#0F1B33)}.lxe27-tag{font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.03em;color:var(--txt,#0F1B33);background:rgba(0,0,0,.05);border-radius:6px;padding:2px 7px}
.lxe27-dd{font-size:12.5px;color:var(--mut,#6B7590);white-space:nowrap}.lxe27-urg{color:var(--bad,#C62D46);font-weight:600}
.lxe27-ac{display:flex;gap:6px}.lxe27-ac .btn{display:inline-flex;gap:6px;align-items:center;white-space:nowrap}
.lxe27-vz svg{display:block;margin:0 auto 10px;color:var(--mut,#6B7590)}
.lxe27-det h4{margin:16px 0 6px;font-size:13px}.lxe27-dl{margin:0;padding-left:18px;max-height:260px;overflow:auto;font-size:13.5px;line-height:1.5}.lxe27-dl small{display:block;color:var(--mut,#6B7590);font-size:12px}
#lxe-dt{display:inline-flex;gap:6px;align-items:center}
@media(max-width:760px){.lxe27-i{grid-template-columns:auto 1fr;gap:10px}.lxe27-dd{grid-column:2}.lxe27-ac{grid-column:1/-1;justify-content:flex-end}.lxe27-hn{width:100%}.lxe27-hn div{flex:1}.lxe27-emp,.lxe27-q{min-width:0;width:100%}}
</style>`);
})();
