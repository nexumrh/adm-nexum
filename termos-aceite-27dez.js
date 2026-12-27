/* =====================================================================
   Painel do Dono (27/12/2026): Aceite dos termos por versão
   Pedido da Wevellen (lista de 27/12, item 8): quando o contrato, os termos
   de uso ou a política de privacidade mudam, ver quais empresas já aceitaram
   a versão nova e mandar um lembrete para as que faltam.
   - Menu CLIENTES > Aceite dos termos. Só a proprietária.
   - Versão em vigor: lida do próprio NEXUM RH (modulos/rh-termos.js, VERSAO
     e PUBLICADA). Se não der para ler, usa a última conhecida (2.0).
   - Aceite de cada empresa: tenants/{empresa}/meta/config.aceiteTermos e o
     histórico aceiteTermosHist (quem aceitou, quando e o e-mail), gravados
     pelo administrador da empresa no RH; e tenants/{empresa}.aceiteTermos
     quando a conta nasceu no site já com a versão nova.
   - Lembrete: grava tenants/{empresa}.lembreteTermos {versao, em, por, n}.
     No RH (modulos/rh-termos-lembrete-27dez.js) a janela do aceite abre
     sozinha para o administrador uma vez por dia até ele aceitar.
     WhatsApp e e-mail abrem com o texto pronto para você revisar e enviar.
   - Cada lembrete entra no histórico da equipe (logEquipe).
   Nada a colar no Firebase (a conta dona já grava no documento da empresa).
   Voltar: tirar a linha <script src="termos-aceite-27dez.js"> do index.html.
   ===================================================================== */
(function () {
  'use strict';
  if (window.__term27) return;
  if (typeof NAV === 'undefined' || typeof go !== 'function' || typeof modal !== 'function' || typeof A === 'undefined') return;
  window.__term27 = 1;
  const W = window, D = document, V = 'termosv', TIT = 'Aceite dos termos';
  const RH = 'https://rh.nexumdp.com.br';
  const ok = f => { try { return f(); } catch (e) { self.__eng && __eng(e); return undefined; } };
  const E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const SV = (d, w) => `<svg viewBox="0 0 24 24" width="${w || 18}" height="${w || 18}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const IC = {
    termos: '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/><path d="m9 12 2 2 4-4"/>',
    sino: '<path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0"/>',
    whats: '<path d="M21 12a9 9 0 0 1-13.3 7.9L3 21l1.2-4.5A9 9 0 1 1 21 12z"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
    hist: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 7v5l3 2"/>',
    medir: '<path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/>',
    ok: '<path d="m5 12 5 5 9-10"/>', relog: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>'
  };
  const dono = () => ok(() => A.papel === 'dono' && (typeof papelAtual !== 'function' || papelAtual() === 'dono')) === true;
  const num = v => { const [a, b] = String(v || '0').split('.').map(x => Number(x) || 0); return a + b / 100; };
  const decV = v => { if (typeof v === 'string' && v.startsWith('\u0001J')) { try { return JSON.parse(v.slice(2)); } catch (e) { return v; } } if (v && typeof v.toDate === 'function') return v.toDate().toISOString(); return v; };
  const fdh = v => { const t = typeof v === 'number' ? v : Date.parse(v || ''); return t ? new Date(t).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }).replace(',', '') : '—'; };
  const fdia = v => { const t = Date.parse(v || ''); return t ? new Date(t).toLocaleDateString('pt-BR') : '—'; };
  const plural = (n, s, p) => `${n} ${n === 1 ? s : (p || s + 's')}`;
  const soD = s => String(s || '').replace(/\D/g, '');
  const ehTeste = t => !!t && (!!t.robo || /^TESTE\s*[·-]/i.test(String(t.nome || '')) || !!(W.nxTenantsTeste27 && W.nxTenantsTeste27.has && W.nxTenantsTeste27.has(t.id)));
  const tenants = () => (ok(() => A.tenants) || []).filter(t => t && t.id && !ehTeste(t)).slice().sort((a, b) => String(a.nome || '').localeCompare(String(b.nome || ''), 'pt-BR'));
  const log = (acao, txt) => ok(() => { if (typeof logEq === 'function') logEq(acao, txt); });
  const nomeEu0 = () => ok(() => nomeEu()) || 'Proprietária';

  const T = { versao: '', publicada: '', fonte: '', linhas: {}, em: 0, lendo: false, filtro: 'faltam', busca: '' };

  async function lerVersao() {
    try {
      const r = await fetch(`${RH}/modulos/rh-termos.js?nc=${Date.now()}`, { cache: 'no-store' });
      const s = r.ok ? await r.text() : '';
      const v = /VERSAO\s*=\s*'([\d.]+)'/.exec(s), p = /PUBLICADA\s*=\s*'([^']+)'/.exec(s);
      if (v) { T.versao = v[1]; T.publicada = p ? p[1] : ''; T.fonte = 'rh'; return; }
    } catch (e) { /* usa a conhecida */ }
    T.versao = '2.0'; T.publicada = '20/12/2026'; T.fonte = 'padrao';
  }
  function situacao(l) {
    if (!l) return { k: 'nd', rot: 'Não lido', cls: 'mut' };
    if (l.falhou) return { k: 'nd', rot: 'Não deu para ler', cls: 'mut' };
    const a = l.ultimo;
    if (a && num(a.versao) >= num(T.versao)) return { k: 'ok', rot: `Aceitou a ${a.versao}`, cls: 'ok' };
    if (a) return { k: 'falta', rot: `Aceitou só a ${a.versao}`, cls: 'warn' };
    return { k: 'falta', rot: 'Nunca aceitou', cls: 'bad' };
  }
  async function ler() {
    if (T.lendo || !dono()) return;
    T.lendo = true; pintar();
    try {
      await lerVersao();
      const raw = {};
      (await FB.db.collection('tenants').get()).docs.forEach(d => { raw[d.id] = d.data(); });
      const ts = tenants(), fila = ts.slice();
      const trab = async () => { while (fila.length) { const t = fila.shift(); try {
        const s = await FB.db.doc(`tenants/${t.id}/meta/config`).get(); const c = s.exists ? s.data() : {};
        const ac = decV(c.aceiteTermos) || null, hist = (decV(c.aceiteTermosHist) || []).filter(x => x && x.versao);
        const tr = raw[t.id] || {}, site = tr.aceiteTermos ? { ...decV(tr.aceiteTermos), origem: 'site' } : null;
        const todos = [...hist, ...(ac && !hist.some(h => h.em === ac.em) ? [ac] : []), ...(site ? [site] : [])].sort((a, b) => String(a.em || '').localeCompare(String(b.em || '')));
        const ultimo = todos.slice().sort((a, b) => num(b.versao) - num(a.versao) || String(b.em || '').localeCompare(String(a.em || '')))[0] || null;
        T.linhas[t.id] = { tid: t.id, todos, ultimo, lembrete: decV(tr.lembreteTermos) || null };
      } catch (e) { T.linhas[t.id] = { tid: t.id, falhou: String(e.code || e.message || e) }; } } };
      await Promise.all([trab(), trab(), trab(), trab()]);
      T.em = Date.now();
    } catch (e) { toast('Não foi possível ler os aceites: ' + (e.code || e.message), true); }
    finally { T.lendo = false; pintar(); }
  }

  async function lembrar(ids) {
    const ts = ids.map(id => tenants().find(t => t.id === id)).filter(Boolean);
    if (!ts.length) return 0;
    const em = new Date().toISOString(), por = nomeEu0();
    const novo = t => { const l = T.linhas[t.id] || {}; return { versao: T.versao, em, por, n: ((l.lembrete && l.lembrete.versao === T.versao && +l.lembrete.n) || 0) + 1 }; };
    let n = 0;
    for (let i = 0; i < ts.length; i += 400) {
      const parte = ts.slice(i, i + 400), lote = FB.db.batch(), nv = parte.map(novo);
      parte.forEach((t, k) => lote.update(FB.db.doc(`tenants/${t.id}`), { lembreteTermos: nv[k] }));
      await lote.commit(); n += parte.length;
      parte.forEach((t, k) => { T.linhas[t.id] = Object.assign(T.linhas[t.id] || { tid: t.id }, { lembrete: nv[k] }); });
    }
    log('termos-lembrete', ts.length === 1 ? `Lembrou a ${ts[0].nome} de aceitar os termos ${T.versao}` : `Lembrou ${ts.length} empresas de aceitar os termos ${T.versao}`);
    return n;
  }
  const textoLembrete = t => `Olá! Aqui é da NEXUM RH. Atualizamos o contrato, os termos de uso e a política de privacidade (versão ${T.versao}${T.publicada ? ', publicada em ' + T.publicada : ''}). Para a ${t.nome}, falta o administrador ler e aceitar: basta entrar no NEXUM RH e tocar em "Ler e aceitar" no aviso do alto da tela. O sistema continua funcionando normalmente. Obrigada!`;

  /* ---------- tela ---------- */
  function abrir() {
    A.view = V; D.querySelectorAll('.side .nav button[data-v]').forEach(b => b.classList.toggle('on', b.dataset.v === V));
    const sd = D.getElementById('side'); if (sd) sd.classList.remove('open');
    const tv = D.getElementById('t-view'); if (tv) tv.textContent = TIT;
    pintar();
    if (dono() && !T.lendo && (!T.em || Date.now() - T.em > 10 * 60000)) ler();
  }
  function linhas() {
    const b = T.busca.trim().toLowerCase();
    return tenants().map(t => ({ t, l: T.linhas[t.id], s: situacao(T.linhas[t.id]) }))
      .filter(x => !b || String(x.t.nome || '').toLowerCase().includes(b))
      .filter(x => T.filtro === 'todas' || x.s.k === (T.filtro === 'faltam' ? 'falta' : 'ok'));
  }
  function pintar() {
    if (A.view !== V) return;
    const el = D.getElementById('view'); if (!el) return;
    if (!dono()) { el.innerHTML = `<section class="panel"><h2>${TIT}</h2><p class="hint" style="margin:0">Só a proprietária da plataforma abre esta tela.</p></section>`; return; }
    const todas = tenants().map(t => situacao(T.linhas[t.id])), nOk = todas.filter(s => s.k === 'ok').length, nF = todas.filter(s => s.k === 'falta').length;
    const lst = linhas(), faltamVis = lst.filter(x => x.s.k === 'falta');
    const pct = nOk + nF ? Math.round(nOk / (nOk + nF) * 100) : 0;
    el.innerHTML = `<section class="panel tv27-hero"><div class="tv27-ht"><span class="tv27-hi">${SV(IC.termos, 24)}</span><div>
        <h2>${TIT}</h2><p>Quem já aceitou a versão em vigor do contrato, dos termos de uso e da política de privacidade do NEXUM RH, e lembrete para quem falta.</p></div>
        <button class="btn sec" id="tv27-l" ${T.lendo ? 'disabled' : ''}>${SV(IC.medir, 16)} ${T.lendo ? 'Lendo…' : 'Ler de novo'}</button></div>
        <div class="tv27-v"><div><small>Versão em vigor</small><b>${E(T.versao || '…')}</b><span>${T.publicada ? 'publicada em ' + E(T.publicada) : ''}${T.fonte === 'padrao' ? ' (não deu para ler do RH agora)' : ''}</span></div>
          <div><small>Já aceitaram</small><b>${nOk}</b><span>${pct}% das empresas</span></div>
          <div><small>Faltam aceitar</small><b>${nF}</b><span>${T.em ? 'lido em ' + fdh(T.em) : T.lendo ? 'lendo…' : ''}</span></div>
          <div class="tv27-bar" aria-label="${pct}% aceitaram"><i style="width:${pct}%"></i></div></div></section>
      <section class="panel"><div class="tv27-fh"><div class="tabs" role="tablist">${[['faltam', `Faltam (${nF})`], ['aceitas', `Aceitaram (${nOk})`], ['todas', 'Todas']].map(([k, r]) => `<button type="button" data-tf="${k}" class="${T.filtro === k ? 'on' : ''}" role="tab" aria-selected="${T.filtro === k}">${r}</button>`).join('')}</div>
        <input class="inp" id="tv27-b" placeholder="Procurar empresa" aria-label="Procurar empresa" value="${E(T.busca)}">
        ${faltamVis.length ? `<button class="btn" id="tv27-all">${SV(IC.sino, 16)} Lembrar ${faltamVis.length === 1 ? 'a empresa' : 'as ' + faltamVis.length + ' empresas'} que faltam</button>` : ''}</div>
      ${lst.length ? `<div class="tv27-tw"><table class="tv27-t"><thead><tr><th>Empresa</th><th>Situação</th><th>Último aceite</th><th>Lembrete</th><th></th></tr></thead><tbody>${lst.map(linha).join('')}</tbody></table></div>`
        : `<p class="hint" style="margin:8px 0 0">${T.lendo ? 'Lendo os aceites…' : T.filtro === 'faltam' ? 'Todas as empresas já aceitaram a versão em vigor.' : 'Nenhuma empresa neste filtro.'}</p>`}</section>`;
    el.querySelector('#tv27-l').onclick = () => ler();
    el.querySelectorAll('[data-tf]').forEach(b => b.onclick = () => { T.filtro = b.dataset.tf; pintar(); });
    const bi = el.querySelector('#tv27-b'); bi.oninput = () => { T.busca = bi.value; const p = bi.selectionStart; pintar(); const n = D.getElementById('tv27-b'); if (n) { n.focus(); n.setSelectionRange(p, p); } };
    const ba = el.querySelector('#tv27-all'); if (ba) ba.onclick = () => confirmarLembrete(faltamVis.map(x => x.t.id));
    el.querySelectorAll('[data-tl]').forEach(b => b.onclick = () => confirmarLembrete([b.dataset.tl]));
    el.querySelectorAll('[data-th]').forEach(b => b.onclick = () => historico(b.dataset.th));
  }
  function linha({ t, l, s }) {
    const u = l && l.ultimo, lb = l && l.lembrete && l.lembrete.versao === T.versao ? l.lembrete : null;
    return `<tr><td><b>${E(t.nome)}</b>${t.trial ? '<small>em teste</small>' : ''}</td>
      <td><span class="pill ${s.cls}">${E(s.rot)}</span></td>
      <td>${u ? `${fdh(u.em)}<small>${E(u.nome || '')}${u.email ? ' · ' + E(u.email) : ''}${u.origem === 'site' ? ' · no cadastro pelo site' : ''}</small>` : '<span class="hint">—</span>'}</td>
      <td>${lb ? `${fdia(lb.em)}<small>${lb.n > 1 ? lb.n + ' lembretes' : '1 lembrete'}${s.k === 'ok' ? ' · aceitou depois' : ''}</small>` : '<span class="hint">—</span>'}</td>
      <td class="tv27-ac">${s.k === 'falta' ? `<button class="btn sm" data-tl="${E(t.id)}">${SV(IC.sino, 14)} Lembrar</button>` : ''}<button class="btn sec sm" data-th="${E(t.id)}">${SV(IC.hist, 14)} Histórico</button></td></tr>`;
  }
  function confirmarLembrete(ids) {
    const ts = ids.map(id => tenants().find(t => t.id === id)).filter(Boolean); if (!ts.length) return;
    const um = ts.length === 1 ? ts[0] : null, tel = um ? soD(um.telefone) : '', email = um ? String(um.email || '') : '';
    modal(um ? `Lembrar a ${um.nome}` : `Lembrar ${ts.length} empresas`, `
      <p style="margin-top:0">${um ? 'O administrador da empresa' : 'O administrador de cada empresa'} vai ver a janela do contrato, dos termos e da privacidade, versão ${E(T.versao)}, abrir sozinha no NEXUM RH uma vez por dia até aceitar. O sistema continua funcionando normalmente.</p>
      ${um ? `<p class="hint">Se quiser avisar também por mensagem, os botões abaixo abrem o WhatsApp ou o e-mail com o texto pronto para você revisar e enviar.</p><div class="tv27-msg">${E(textoLembrete(um))}</div>` : `<p class="hint">${E(ts.slice(0, 8).map(t => t.nome).join(', '))}${ts.length > 8 ? ` e mais ${ts.length - 8}` : ''}.</p>`}`, {
      foot: `<button class="btn sec" data-close>Cancelar</button>${um && tel.length >= 10 ? `<button class="btn sec" id="tv27-wa">${SV(IC.whats, 15)} WhatsApp</button>` : ''}${um && email ? `<button class="btn sec" id="tv27-em">${SV(IC.mail, 15)} E-mail</button>` : ''}<button class="btn" id="tv27-ok">${SV(IC.sino, 15)} Mandar o lembrete no sistema</button>`,
      onMount: m => {
        m.querySelector('#tv27-ok').onclick = async function () {
          this.disabled = true;
          try { const n = await lembrar(ts.map(t => t.id)); closeModal(true); toast(n === 1 ? 'Lembrete enviado: a janela do aceite abre sozinha no RH.' : `Lembrete enviado para ${n} empresas.`); pintar(); }
          catch (e) { this.disabled = false; toast('Não foi possível mandar o lembrete: ' + (e.code || e.message), true); }
        };
        const w = m.querySelector('#tv27-wa'); if (w) w.onclick = () => { W.open(`https://wa.me/${tel.length <= 11 ? '55' + tel : tel}?text=${encodeURIComponent(textoLembrete(um))}`, '_blank', 'noopener'); log('termos-lembrete', `Abriu o WhatsApp para lembrar a ${um.nome} dos termos ${T.versao}`); };
        const em = m.querySelector('#tv27-em'); if (em) em.onclick = () => { W.open(`mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent('NEXUM RH: aceite dos termos versão ' + T.versao)}&body=${encodeURIComponent(textoLembrete(um))}`, '_blank'); log('termos-lembrete', `Abriu o e-mail para lembrar a ${um.nome} dos termos ${T.versao}`); };
      }
    });
  }
  function historico(tid) {
    const t = tenants().find(x => x.id === tid) || { nome: tid }, l = T.linhas[tid] || {};
    const h = (l.todos || []).slice().reverse();
    modal(`Aceites · ${t.nome}`, h.length ? `<table class="tv27-t"><thead><tr><th>Versão</th><th>Quando</th><th>Quem</th></tr></thead><tbody>${h.map(a => `<tr><td><b>${E(a.versao)}</b></td><td>${fdh(a.em)}</td><td>${E(a.nome || '—')}<small>${E(a.email || '')}${a.origem === 'site' ? ' · no cadastro pelo site' : ''}</small></td></tr>`).join('')}</tbody></table>`
      + (l.lembrete ? `<p class="hint" style="margin:12px 0 0">Último lembrete: versão ${E(l.lembrete.versao)} em ${fdh(l.lembrete.em)}${l.lembrete.por ? ' por ' + E(l.lembrete.por) : ''}.</p>` : '')
      : '<p style="margin:0">Esta empresa ainda não aceitou nenhuma versão dos termos.</p>', { foot: '<button class="btn sec" data-close>Fechar</button>' });
  }

  /* ---------- menu e rota ---------- */
  if (typeof ICO === 'object') ICO[V] = IC.termos;
  if (!NAV.some(x => x[0] === V)) { let i = NAV.findIndex(x => x[0] === 'usorec'); if (i < 0) i = NAV.findIndex(x => x[0] === 'empresas'); NAV.splice(i < 0 ? NAV.length : i + 1, 0, [V, TIT]); }
  if (typeof MENU_GRUPOS !== 'undefined') { const g = MENU_GRUPOS.find(x => x[0] === 'CLIENTES'); if (g && !g[1].includes(V)) g[1].push(V); }
  { const _go = go; go = function (v, ms) {
    if (v === V && ms && A.view === V && D.getElementById('tv27-b')) return;
    if (v === V) return abrir();
    return _go.apply(this, arguments);
  }; }
  setTimeout(() => ok(() => { if (A.user && D.getElementById('view') && !D.querySelector(`.side .nav button[data-v="${V}"]`) && typeof podeVer === 'function' && podeVer(V) && typeof renderApp === 'function') renderApp(); }), 0);
  W.nxTermosAceite27 = { ler, lembrar, faltam: () => tenants().filter(t => situacao(T.linhas[t.id]).k === 'falta').map(t => ({ id: t.id, nome: t.nome })), _T: T };

  const st = D.createElement('style');
  st.textContent = `.tv27-hero .tv27-ht{display:flex;gap:14px;align-items:flex-start}.tv27-ht>div{flex:1;min-width:0}.tv27-hero h2{margin:0 0 4px}.tv27-hero p{margin:0;color:var(--mut)}
  .tv27-hi{width:44px;height:44px;border-radius:12px;background:var(--pri-s,#EAF1FF);color:var(--pri,#1F5FE8);display:flex;align-items:center;justify-content:center;flex:none}
  .tv27-v{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin-top:16px}.tv27-v>div{border:1px solid var(--line);border-radius:12px;padding:12px 14px;background:var(--soft,#F4F7FD)}
  .tv27-v small{display:block;color:var(--mut);font-size:12.5px}.tv27-v b{display:block;font-size:24px;line-height:1.2}.tv27-v span{display:block;color:var(--mut);font-size:12.5px}
  .tv27-v .tv27-bar{grid-column:1/-1;height:8px;border-radius:8px;background:var(--line);padding:0;border:0;overflow:hidden}.tv27-bar i{display:block;height:100%;background:var(--ok,#1E9E61)}
  .tv27-fh{display:flex;gap:12px;align-items:center;flex-wrap:wrap;margin-bottom:10px}.tv27-fh .tabs{margin:0}.tv27-fh .inp{max-width:280px;flex:1}
  .tv27-tw{overflow:auto}.tv27-t{width:100%;border-collapse:collapse;font-size:13.5px}.tv27-t th,.tv27-t td{padding:9px 8px;border-bottom:1px solid var(--line);text-align:left;vertical-align:middle}.tv27-t th{font-size:12.5px;color:var(--mut);font-weight:600}
  .tv27-t td small{display:block;color:var(--mut);font-size:12px;margin-top:2px}.tv27-ac{white-space:nowrap;text-align:right}.tv27-ac .btn{margin-left:6px}
  .tv27-msg{background:var(--soft,#F4F7FD);border:1px solid var(--line);border-radius:10px;padding:10px 12px;font-size:13.5px;white-space:pre-wrap}
  @media (max-width:760px){.tv27-v{grid-template-columns:1fr}.tv27-hero .tv27-ht{flex-wrap:wrap}}`;
  D.head.appendChild(st);
})();
