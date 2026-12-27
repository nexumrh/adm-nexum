/* =====================================================================
   Painel do Dono > Parceiros contadores (27/12/2026, pedido da Wevellen, item 12)
   O programa de revenda já existia (index.html: carregarRevenda, registrarComissao,
   vRevenda): o contador cria o acesso em rh.nexumdp.com.br/?contador=1, ganha um
   código NX + 6 e o link vendas.nexumdp.com.br/?rev=CÓDIGO. Quem compra ou começa o
   teste pelo link fica com tenants.revenda = código, e cada pagamento confirmado
   gera a comissão (revendaComissoes). Esta tela troca a de antes e completa:
   - Configuração em plataforma/revenda: ligado (padrão: ligado, como já era),
     pct (% do valor pago, padrão 20) e meses (0 = enquanto o cliente pagar).
     Com a comissão desligada ou depois dos meses escolhidos, o pagamento entra
     normalmente e a comissão não é registrada.
   - Para cada parceiro: link para copiar, empresas ligadas com a situação,
     quanto gerou (soma dos pagamentos), comissão a pagar e paga, leads que
     chegaram pelo link (leads.revenda, gravado pelo site depois de colar a regra).
   - Ligar ou tirar uma empresa de um parceiro à mão (tenants.revenda e
     revendaClientes, origem 'manual'), com sugestão quando um lead do link
     virou empresa (mesmo telefone ou e-mail).
   - Registrar pagamento: só marca as comissões como pagas. O PIX é feito por você.
   Sem regra nova para esta tela (revendaClientes e revendaComissoes: superadmin).
   Voltar: tirar a linha <script src="parceiros-contadores-27dez.js"> do index.html.
   ===================================================================== */
(function () {
  'use strict';
  if (typeof vRevenda !== 'function' || typeof REV === 'undefined' || typeof registrarComissao !== 'function' || window.__pc27) return;
  window.__pc27 = 1;
  const W = window, D = document;
  const E = s => (typeof esc === 'function' ? esc(s) : String(s == null ? '' : s));
  const SV = (d, n) => `<svg viewBox="0 0 24 24" width="${n || 16}" height="${n || 16}" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const IP = {
    parc: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 11l2 2 4-4"/>',
    link: '<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>',
    copiar: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1"/>',
    olho: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    pago: '<path d="M20 6 9 17l-5-5"/>', mais: '<path d="M12 5v14M5 12h14"/>', csv: '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M8 13h8M8 17h5"/>',
    zap: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/>', alerta: '<path d="M12 9v4M12 17h0"/><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/>'
  };
  const SITE = 'https://vendas.nexumdp.com.br/?rev=', CADASTRO = 'https://rh.nexumdp.com.br/?contador=1';
  const ST = { leads: null, q: '' };
  try { const n = NAV.find(x => x[0] === 'rev'); if (n) n[1] = 'Parceiros contadores'; } catch (e) { }
  try { ICO.rev = IP.parc; } catch (e) { }
  const cfg = () => REV.cfg || {};
  const ligado = () => cfg().ligado !== false;
  const meses = () => Math.max(0, Math.floor(+cfg().meses || 0));
  const mesesEntre = (a, b) => { const x = new Date(a), y = new Date(b); return (y.getFullYear() - x.getFullYear()) * 12 + (y.getMonth() - x.getMonth()) - (y.getDate() < x.getDate() ? 1 : 0); };

  /* a leitura de antes passa a guardar a configuração inteira */
  { const orig = carregarRevenda; carregarRevenda = async function () { await orig.apply(this, arguments); try { const s = await FB.db.doc('plataforma/revenda').get(); REV.cfg = s.exists ? (s.data() || {}) : {}; } catch (e) { REV.cfg = REV.cfg || {}; } }; }
  /* comissão desligada ou passou do prazo: o pagamento segue, a comissão não é registrada */
  { const orig = registrarComissao; registrarComissao = async function (cod, t, valor) {
      try { if (!REV.ok || !REV.cfg) await carregarRevenda(); } catch (e) { }
      if (cod && +valor > 0) {
        if (!ligado()) { toast('Comissão de parceiro desligada: o pagamento entrou, a comissão não foi registrada.'); return; }
        const m = meses(), cli = t && (REV.cli || []).find(x => x.id === t.id);
        if (m && cli && cli.desde && mesesEntre(cli.desde, new Date()) >= m) { toast(`A empresa passou de ${m} meses com o parceiro: comissão não registrada.`); return; }
      }
      return orig.apply(this, arguments);
    }; }

  const sitT = t => !t ? ['mut', 'Empresa apagada'] : t.trial ? ['warn', 'Em teste'] : t.bloqueado ? ['bad', 'Bloqueada'] : t.suspenso ? ['bad', 'Suspensa'] : ['ok', 'Cliente'];
  const doParc = c => (A.tenants || []).filter(t => t.revenda && t.revenda === c.revCodigo);
  const comDe = c => (REV.com || []).filter(x => x.contadorUid === c.id);
  const soma = (l, campo, st) => l.filter(x => !st || x.status === st).reduce((s, x) => s + (+x[campo] || 0), 0);
  const leadsDe = c => (ST.leads || []).filter(l => String(l.revenda || '').toUpperCase() === c.revCodigo);
  const d8 = v => soDig(v).slice(-8);
  async function lerLeads() {
    if (Array.isArray(A.leads)) { ST.leads = A.leads.filter(l => l.revenda); return; }
    try { ST.leads = (await FB.db.collection('leads').where('revenda', '>=', 'NX').get()).docs.map(d => ({ id: d.id, ...d.data() })); } catch (e) { ST.leads = []; }
  }
  /* lead do link que virou empresa sem o código (pelo telefone ou e-mail) */
  function sugestoes() {
    const out = [];
    (ST.leads || []).forEach(l => {
      const c = typeof contadorDoCodigo === 'function' ? contadorDoCodigo(l.revenda) : null; if (!c) return;
      const t = (A.tenants || []).find(x => !x.revenda && ((l.whatsapp && d8(l.whatsapp).length === 8 && d8(x.telefone) === d8(l.whatsapp)) || (l.email && String(x.email || '').toLowerCase() === String(l.email).toLowerCase())));
      if (t && !out.some(o => o.t.id === t.id)) out.push({ t, c, l });
    });
    return out;
  }
  const copiar = async (txt, msg) => { try { await navigator.clipboard.writeText(txt); toast(msg || 'Copiado.'); } catch (e) { prompt('Copie:', txt); } };

  vRevenda = async function (el) {
    el.innerHTML = '<div class="panel empty"><b>Lendo os parceiros contadores…</b></div>';
    try { await Promise.all([carregarRevenda(), lerLeads()]); }
    catch (e) { el.innerHTML = `<section class="panel"><p style="margin:0">Não foi possível ler os parceiros (${E(e.code || e.message)}).</p></section>`; return; }
    desenhar(el);
  };
  function desenhar(el) {
    const ps = REV.contadores || [], dup = {};
    ps.forEach(c => { dup[c.revCodigo] = (dup[c.revCodigo] || 0) + 1; });
    const emp = (A.tenants || []).filter(t => t.revenda), pag = emp.filter(t => sitT(t)[1] === 'Cliente');
    const semCom = emp.filter(t => !(REV.cli || []).some(x => x.id === t.id));
    const sug = sugestoes(), q = ST.q.trim().toLowerCase();
    const l = ps.filter(c => !q || `${c.nome} ${c.escritorio || ''} ${c.email || ''} ${c.revCodigo} ${c.cidade || ''}`.toLowerCase().includes(q))
      .map(c => ({ c, emp: doParc(c), cm: comDe(c) })).sort((a, b) => soma(b.cm, 'comissao', 'a_pagar') - soma(a.cm, 'comissao', 'a_pagar') || soma(b.cm, 'valor') - soma(a.cm, 'valor') || (a.c.nome || '').localeCompare(b.c.nome || ''));
    const pct = REV.pct != null ? REV.pct : 20, m = meses();
    el.innerHTML = `<div class="pc27">
      <section class="pc27-hero"><div class="ic">${SV(IP.parc, 26)}</div><div class="tx"><h2>Parceiros contadores</h2><p>Cada escritório de contabilidade tem um link próprio. As empresas que chegam por ele ficam ligadas ao parceiro, e cada pagamento delas gera a comissão aqui. O sistema só calcula: o pagamento ao contador é feito por você.</p></div>
        <div class="ac"><button class="btn sec" id="pc-cad">${SV(IP.link)} Link de cadastro do contador</button><button class="btn sec" id="pc-csv">${SV(IP.csv)} Planilha do que pagar</button></div></section>
      <div class="pc27-nums">
        <div><b>${ps.filter(c => c.ativo !== false).length}</b><span>parceiros ativos</span></div>
        <div><b>${emp.length}</b><span>empresas ligadas (${pag.length} ${pag.length === 1 ? 'cliente' : 'clientes'})</span></div>
        <div><b>${E(brl(soma(REV.com || [], 'valor')))}</b><span>gerado em pagamentos</span></div>
        <div class="warn"><b>${E(brl(soma(REV.com || [], 'comissao', 'a_pagar')))}</b><span>comissão a pagar</span></div>
        <div class="ok"><b>${E(brl(soma(REV.com || [], 'comissao', 'pago')))}</b><span>comissão já paga</span></div>
      </div>
      <section class="panel pc27-cfg"><div class="pc27-cfgl"><h3>Regra da comissão</h3><p class="hint" style="margin:0">${ligado() ? `Ligada: ${String(pct).replace('.', ',')}% de cada pagamento confirmado, ${m ? `durante os primeiros ${m} meses de cada empresa` : 'enquanto o cliente pagar'}.` : 'Desligada: os pagamentos entram, mas nenhuma comissão é registrada.'}</p></div>
        <div class="pc27-cfgf"><label class="row" style="gap:8px"><input type="checkbox" id="pc-lig" ${ligado() ? 'checked' : ''}> Comissão ligada</label>
          <div class="fld" style="margin:0"><label for="pc-pct">% do valor pago</label><input class="inp" id="pc-pct" inputmode="decimal" value="${E(String(pct).replace('.', ','))}" style="width:90px"></div>
          <div class="fld" style="margin:0"><label for="pc-mes">Por quanto tempo</label><select class="inp" id="pc-mes">${[[0, 'Enquanto o cliente pagar'], [6, 'Primeiros 6 meses'], [12, 'Primeiros 12 meses'], [24, 'Primeiros 24 meses']].map(([v, n]) => `<option value="${v}" ${m === v ? 'selected' : ''}>${n}</option>`).join('')}</select></div>
          <button class="btn sec" id="pc-sv">Salvar</button></div></section>
      ${sug.length ? `<section class="panel pc27-al"><h3>${SV(IP.alerta, 18)} Leads do link que viraram empresa</h3><p class="hint" style="margin:0 0 8px">Estas empresas têm o mesmo telefone ou e-mail de um lead que chegou pelo link de um parceiro, mas ainda não estão ligadas a ele.</p>
        ${sug.map(s => `<div class="pc27-ln"><div><b>${E(s.t.nome)}</b><div class="hint">Lead ${E(s.l.nome || '')} pelo link de ${E(s.c.escritorio || s.c.nome)} (${E(s.c.revCodigo)})</div></div><button class="btn sm" data-lg="${E(s.t.id)}" data-pc="${E(s.c.id)}">Ligar ao parceiro</button></div>`).join('')}</section>` : ''}
      ${semCom.length ? `<section class="panel pc27-al"><h3>${SV(IP.alerta, 18)} Empresas ligadas sem comissão ainda</h3><p class="hint" style="margin:0 0 8px">A comissão entra quando você confirmar o primeiro pagamento delas (pedido do site, renovação ou pagamento pelo Asaas).</p>
        ${semCom.map(t => { const c = typeof contadorDoCodigo === 'function' ? contadorDoCodigo(t.revenda) : null, s = sitT(t); return `<div class="pc27-ln"><div><b>${E(t.nome)}</b> <span class="pill ${s[0]}">${s[1]}</span><div class="hint">${c ? 'Parceiro: ' + E(c.escritorio || c.nome) : 'Código ' + E(t.revenda) + ' não encontrado'}</div></div></div>`; }).join('')}</section>` : ''}
      <section class="panel"><div class="pc27-eh"><h3>Parceiros</h3><input class="inp" id="pc-q" type="search" placeholder="Procurar escritório, código ou cidade" value="${E(ST.q)}"></div>
      ${l.length ? `<div class="pc27-tw"><table class="pc27-t"><thead><tr><th>Escritório</th><th>Link</th><th class="n">Empresas</th><th class="n">Gerou</th><th class="n">A pagar</th><th class="n">Pago</th><th></th></tr></thead><tbody>${l.map(({ c, emp: e2, cm }) => {
        const ap = soma(cm, 'comissao', 'a_pagar'), cli = e2.filter(t => sitT(t)[1] === 'Cliente').length, tes = e2.filter(t => t.trial).length, ld = leadsDe(c).length;
        return `<tr><td><b>${E(c.escritorio || c.nome || '')}</b>${c.ativo === false ? ' <span class="pill bad">bloqueado</span>' : ''}<div class="hint">${E(c.nome || '')}${c.crc ? ' · CRC ' + E(c.crc) : ''}${c.cidade ? ' · ' + E(c.cidade) : ''}</div></td>
          <td><button class="btn ghost sm pc27-cod" data-cp="${E(c.revCodigo)}" title="Copiar o link">${SV(IP.copiar, 14)} ${E(c.revCodigo || '')}</button>${dup[c.revCodigo] > 1 ? ' <span class="pill bad">código repetido</span>' : ''}</td>
          <td class="n">${e2.length}<div class="hint">${cli} cliente(s)${tes ? `, ${tes} em teste` : ''}${ld ? `, ${ld} lead(s)` : ''}</div></td><td class="n">${E(brl(soma(cm, 'valor')))}</td><td class="n"><b>${E(brl(ap))}</b></td><td class="n">${E(brl(soma(cm, 'comissao', 'pago')))}</td>
          <td class="n pc27-ac"><button class="btn sec sm" data-ver="${E(c.id)}">${SV(IP.olho, 14)} Ver</button>${ap > 0 ? `<button class="btn sm" data-pg="${E(c.id)}">${SV(IP.pago, 14)} Registrar pagamento</button>` : ''}</td></tr>`; }).join('')}</tbody></table></div>`
        : `<p class="hint" style="margin:0">${ps.length ? 'Nenhum parceiro com esse nome.' : 'Nenhum parceiro ainda. Mande o link de cadastro para escritórios de contabilidade: eles criam o acesso, recebem o código e já podem divulgar o link próprio.'}</p>`}</section>
    </div>`;
    $('#pc-cad', el).onclick = () => copiar(CADASTRO, 'Link de cadastro do contador copiado.');
    $('#pc-csv', el).onclick = () => planilha();
    const qi = $('#pc-q', el); qi.oninput = () => { ST.q = qi.value; const p = qi.selectionStart; desenhar(el); const n = $('#pc-q', el); n.focus(); try { n.setSelectionRange(p, p); } catch (e) { } };
    $('#pc-sv', el).onclick = async () => {
      const p = Math.max(0, Math.min(90, num($('#pc-pct', el).value))), mm = +$('#pc-mes', el).value || 0, lg = $('#pc-lig', el).checked;
      try { await FB.db.doc('plataforma/revenda').set({ pct: p, meses: mm, ligado: lg, atualizadoEm: new Date().toISOString() }, { merge: true }); REV.pct = p; REV.cfg = { ...(REV.cfg || {}), pct: p, meses: mm, ligado: lg }; toast('Regra da comissão salva para os próximos pagamentos.'); desenhar(el); }
      catch (e) { toast('Não foi possível salvar: ' + (e.code || e.message), true); }
    };
    $$('[data-cp]', el).forEach(b => b.onclick = () => copiar(SITE + b.dataset.cp, 'Link do parceiro copiado.'));
    $$('[data-ver]', el).forEach(b => b.onclick = () => ficha(el, b.dataset.ver));
    $$('[data-pg]', el).forEach(b => b.onclick = () => pagar(el, b.dataset.pg));
    $$('[data-lg]', el).forEach(b => b.onclick = () => ligar(el, b.dataset.lg, b.dataset.pc));
  }
  async function pagar(el, id) {
    const c = (REV.contadores || []).find(x => x.id === id), l2 = comDe(c).filter(x => x.status === 'a_pagar'), tot = soma(l2, 'comissao');
    if (!l2.length) return;
    if (!(await nxConfirm(`Registrar que você pagou ${brl(tot)} para ${c.escritorio || c.nome}${c.pix ? ` (PIX ${c.pix})` : ''}? O sistema só marca as ${l2.length} comissão(ões) como pagas: o PIX é feito por você.`))) return;
    try { const b = FB.db.batch(), ag = new Date().toISOString(); l2.forEach(x => b.update(FB.db.doc(`revendaComissoes/${x.id}`), { status: 'pago', pagoEm: ag })); await b.commit(); l2.forEach(x => { x.status = 'pago'; x.pagoEm = ag; }); toast('Comissões marcadas como pagas.'); closeModal(true); desenhar(el); }
    catch (e) { toast('Não foi possível: ' + (e.code || e.message), true); }
  }
  async function ligar(el, tid, cid) {
    const t = (A.tenants || []).find(x => x.id === tid), c = (REV.contadores || []).find(x => x.id === cid);
    if (!t || !c) return;
    if (t.revenda && t.revenda !== c.revCodigo && !(await nxConfirm(`${t.nome} já está ligada ao código ${t.revenda}. Trocar para ${c.escritorio || c.nome}?`))) return;
    const ag = new Date().toISOString();
    try {
      await FB.db.doc(`tenants/${t.id}`).update({ revenda: c.revCodigo });
      await FB.db.doc(`revendaClientes/${t.id}`).set({ codigo: c.revCodigo, contadorUid: c.id, tid: t.id, empresa: t.nome, plano: t.plano || '', desde: ag, atualizadoEm: ag, origem: 'manual' });
      t.revenda = c.revCodigo; REV.cli = (REV.cli || []).filter(x => x.id !== t.id).concat([{ id: t.id, contadorUid: c.id, empresa: t.nome, desde: ag }]);
      try { if (typeof logEq === 'function') logEq('parceiro-ligar', `${t.nome} ligada a ${c.escritorio || c.nome} (${c.revCodigo})`); } catch (e) { }
      toast(`${t.nome} agora conta para ${c.escritorio || c.nome}.`); closeModal(true); desenhar(el);
    } catch (e) { toast('Não foi possível ligar: ' + (e.code || e.message), true); }
  }
  async function desligar(el, tid) {
    const t = (A.tenants || []).find(x => x.id === tid); if (!t) return;
    if (!(await nxConfirm(`Tirar ${t.nome} do parceiro? Os próximos pagamentos dela não geram comissão. As comissões já registradas continuam.`))) return;
    try {
      await FB.db.doc(`tenants/${t.id}`).update({ revenda: '' });
      await FB.db.doc(`revendaClientes/${t.id}`).delete().catch(() => null);
      t.revenda = ''; REV.cli = (REV.cli || []).filter(x => x.id !== t.id);
      try { if (typeof logEq === 'function') logEq('parceiro-tirar', `${t.nome} tirada do parceiro`); } catch (e) { }
      toast('Empresa tirada do parceiro.'); closeModal(true); desenhar(el);
    } catch (e) { toast('Não foi possível: ' + (e.code || e.message), true); }
  }
  function ficha(el, id) {
    const c = (REV.contadores || []).find(x => x.id === id); if (!c) return;
    const e2 = doParc(c), cm = comDe(c).slice().sort((a, b) => String(b.em || '').localeCompare(String(a.em || ''))), ld = leadsDe(c), ap = soma(cm, 'comissao', 'a_pagar');
    const livres = (A.tenants || []).filter(t => !t.revenda && !/^nexumtrabalhe/.test(t.id)).sort((a, b) => (a.nome || '').localeCompare(b.nome || ''));
    modal(c.escritorio || c.nome || 'Parceiro', `<div class="pc27-f">
      <div class="pc27-fl"><div><span class="hint">Contato</span><b>${E(c.nome || '')}</b><span class="hint">${E(c.email || '')}${c.telefone ? ' · ' + E(c.telefone) : ''}</span></div>
        <div><span class="hint">Link próprio</span><b class="pc27-mono">${E(SITE + c.revCodigo)}</b><span><button class="btn ghost sm" id="pf-cp">${SV(IP.copiar, 14)} Copiar</button>${soDig(c.telefone).length >= 10 ? ` <a class="btn ghost sm" target="_blank" rel="noopener" href="https://wa.me/55${soDig(c.telefone)}">${SV(IP.zap, 14)} WhatsApp</a>` : ''}</span></div>
        <div><span class="hint">PIX para a comissão</span><b>${E(c.pix || 'não informado')}</b><span class="hint">${c.crc ? 'CRC ' + E(c.crc) : ''}${c.cidade ? ' · ' + E(c.cidade) : ''}</span></div></div>
      <div class="pc27-nums sm"><div><b>${e2.length}</b><span>empresas</span></div><div><b>${E(brl(soma(cm, 'valor')))}</b><span>gerou em pagamentos</span></div><div class="warn"><b>${E(brl(ap))}</b><span>a pagar</span></div><div class="ok"><b>${E(brl(soma(cm, 'comissao', 'pago')))}</b><span>pago</span></div></div>
      <h4>Empresas ligadas</h4>${e2.length ? `<div class="pc27-tw"><table class="pc27-t"><thead><tr><th>Empresa</th><th>Situação</th><th>Desde</th><th class="n">Gerou</th><th class="n">Comissão</th><th></th></tr></thead><tbody>${e2.map(t => { const s = sitT(t), k = (REV.cli || []).find(x => x.id === t.id), ct = cm.filter(x => x.tid === t.id);
        return `<tr><td><b>${E(t.nome)}</b><div class="hint">${E(t.plano || '')}</div></td><td><span class="pill ${s[0]}">${s[1]}</span></td><td>${k && k.desde ? E(new Date(k.desde).toLocaleDateString('pt-BR')) : '—'}</td><td class="n">${E(brl(soma(ct, 'valor')))}</td><td class="n">${E(brl(soma(ct, 'comissao')))}</td><td class="n"><button class="btn ghost sm" data-tira="${E(t.id)}">Tirar</button></td></tr>`; }).join('')}</tbody></table></div>` : '<p class="hint">Nenhuma empresa ligada ainda.</p>'}
      <div class="pc27-lig"><select class="inp" id="pf-t"><option value="">Ligar uma empresa a este parceiro…</option>${livres.map(t => `<option value="${E(t.id)}">${E(t.nome)}</option>`).join('')}</select><button class="btn sec" id="pf-lg">${SV(IP.mais, 14)} Ligar</button></div>
      ${ld.length ? `<h4>Leads que chegaram pelo link</h4><ul class="pc27-ul">${ld.map(l => `<li><b>${E(l.empresa || l.nome || '')}</b><span class="hint">${E(l.nome || '')} · ${E(l.origem || '')} · ${l.em ? E(new Date(l.em).toLocaleDateString('pt-BR')) : ''} · ${E(l.status || 'novo')}</span></li>`).join('')}</ul>` : ''}
      <h4>Comissões</h4>${cm.length ? `<div class="pc27-tw"><table class="pc27-t"><thead><tr><th>Data</th><th>Empresa</th><th class="n">Pago pelo cliente</th><th class="n">%</th><th class="n">Comissão</th><th>Situação</th></tr></thead><tbody>${cm.slice(0, 120).map(x => `<tr><td>${x.em ? E(new Date(x.em).toLocaleDateString('pt-BR')) : ''}</td><td>${E(x.empresa || '')}<div class="hint">${E(x.obs || '')}</div></td><td class="n">${E(brl(+x.valor || 0))}</td><td class="n">${E(String(x.pct).replace('.', ','))}</td><td class="n"><b>${E(brl(+x.comissao || 0))}</b></td><td>${x.status === 'pago' ? `<span class="pill ok">Paga ${x.pagoEm ? E(new Date(x.pagoEm).toLocaleDateString('pt-BR')) : ''}</span>` : '<span class="pill warn">A pagar</span>'}</td></tr>`).join('')}</tbody></table></div>` : '<p class="hint">As comissões aparecem quando você confirma um pagamento de uma empresa ligada.</p>'}
    </div>`, { size: 'pc27-lg', foot: `<button class="btn ghost" id="pf-bl" style="margin-right:auto">${c.ativo === false ? 'Reativar parceiro' : 'Bloquear parceiro'}</button><button class="btn sec" data-close>Fechar</button>${ap > 0 ? `<button class="btn" id="pf-pg">${SV(IP.pago, 14)} Registrar pagamento de ${E(brl(ap))}</button>` : ''}`, onMount: m => {
        $('#pf-cp', m).onclick = () => copiar(SITE + c.revCodigo, 'Link do parceiro copiado.');
        $('#pf-lg', m).onclick = () => { const v = $('#pf-t', m).value; if (!v) return toast('Escolha a empresa.', true); ligar(el, v, c.id); };
        $$('[data-tira]', m).forEach(b => b.onclick = () => desligar(el, b.dataset.tira));
        const pg = $('#pf-pg', m); if (pg) pg.onclick = () => pagar(el, c.id);
        $('#pf-bl', m).onclick = async () => { try { await FB.db.doc(`users/${c.id}`).update({ ativo: c.ativo === false }); c.ativo = c.ativo === false; toast(c.ativo ? 'Parceiro reativado.' : 'Parceiro bloqueado.'); closeModal(true); desenhar(el); } catch (e) { toast(e.code || e.message, true); } };
      } });
  }
  function planilha() {
    const c = v => `"${String(v == null ? '' : v).replace(/"/g, '""')}"`, linhas = [['Escritório', 'Contato', 'Código', 'PIX', 'Empresas', 'Gerou', 'A pagar', 'Pago'].map(c).join(';')];
    (REV.contadores || []).forEach(p => { const cm = comDe(p); linhas.push([p.escritorio || '', p.nome || '', p.revCodigo || '', p.pix || '', doParc(p).length, soma(cm, 'valor').toFixed(2).replace('.', ','), soma(cm, 'comissao', 'a_pagar').toFixed(2).replace('.', ','), soma(cm, 'comissao', 'pago').toFixed(2).replace('.', ',')].map(c).join(';')); });
    if (typeof baixar === 'function') baixar('parceiros-contadores.csv', '\ufeff' + linhas.join('\n'), 'text/csv;charset=utf-8');
  }
  if (!D.getElementById('pc27-css')) D.head.insertAdjacentHTML('beforeend', `<style id="pc27-css">
.pc27-hero{display:flex;gap:16px;align-items:center;flex-wrap:wrap;background:linear-gradient(150deg,#071331,#0B1D4F 60%,#10307E);color:#fff;border-radius:18px;padding:22px;margin-bottom:14px}
.pc27-hero .ic{width:50px;height:50px;border-radius:14px;display:grid;place-items:center;background:rgba(255,255,255,.12);flex:none}
.pc27-hero .tx{flex:1;min-width:240px}.pc27-hero h2{margin:0 0 4px;color:#fff;font-size:21px}.pc27-hero p{margin:0;color:#C7D4F2;font-size:14px;max-width:720px}
.pc27-hero .ac{display:flex;gap:8px;flex-wrap:wrap}.pc27-hero .btn.sec{background:rgba(255,255,255,.1);color:#fff;border-color:rgba(255,255,255,.25)}
.pc27 .btn,.pc27-f .btn,.modal-f .btn{display:inline-flex;gap:5px;align-items:center}
.pc27-nums{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin-bottom:14px}
.pc27-nums div{background:var(--card,#fff);border:1px solid var(--line);border-radius:14px;padding:12px 14px}.pc27-nums b{display:block;font-size:21px;line-height:1.2}.pc27-nums span{font-size:12.5px;color:var(--mut)}
.pc27-nums .ok b{color:var(--ok)}.pc27-nums .warn b{color:var(--warn)}.pc27-nums.sm b{font-size:17px}
.pc27 h3{margin:0 0 6px;display:flex;gap:8px;align-items:center}
.pc27-cfg{display:flex;gap:16px;flex-wrap:wrap;align-items:flex-end;justify-content:space-between}.pc27-cfgl{flex:1;min-width:240px}.pc27-cfgf{display:flex;gap:12px;flex-wrap:wrap;align-items:flex-end}
.pc27 .panel.pc27-al{display:block;background:var(--card,#fff);border-left:4px solid var(--warn,#B45309)}.pc27-al h3{color:var(--warn)}.pc27-ln{display:flex;gap:10px;align-items:center;justify-content:space-between;padding:8px 0;border-top:1px solid var(--line2,var(--line))}
.pc27-eh{display:flex;gap:10px;flex-wrap:wrap;align-items:center;justify-content:space-between;margin-bottom:10px}.pc27-eh h3{margin:0}.pc27-eh .inp{max-width:300px}
.pc27-tw{overflow-x:auto}.pc27-t{width:100%;border-collapse:collapse;font-size:13.5px}.pc27-t th{text-align:left;font-size:12px;color:var(--mut);font-weight:600;padding:6px 8px;border-bottom:1px solid var(--line)}
.pc27-t td{padding:8px;border-bottom:1px solid var(--line2,var(--line));vertical-align:top}.pc27-t .n{text-align:right}.pc27-t .hint{font-size:12px;margin:2px 0 0}
.pc27-ac{white-space:nowrap}.pc27-ac .btn{margin-left:4px}.pc27-cod{font-family:ui-monospace,Menlo,monospace;font-size:12.5px}
.modal.pc27-lg{max-width:900px;width:100%}.pc27-f h4{margin:16px 0 8px}
.pc27-fl{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px;margin-bottom:12px}.pc27-fl>div{display:flex;flex-direction:column;gap:3px;background:var(--bg2,#F3F6FB);border-radius:12px;padding:10px 12px}
.pc27-mono{font-family:ui-monospace,Menlo,monospace;font-size:12.5px;word-break:break-all}
.pc27-lig{display:flex;gap:8px;margin-top:10px}.pc27-lig .inp{flex:1}
.pc27-ul{list-style:none;margin:0;padding:0}.pc27-ul li{display:flex;flex-direction:column;padding:6px 0;border-top:1px solid var(--line2,var(--line))}
</style>`);
  W.PC27 = { estado: () => ST, sugestoes };
})();
