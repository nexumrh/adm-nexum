/* =====================================================================
   Procurar protocolo no Painel da Equipe e no Painel do Dono (22/12/2026, pedido da Wevellen)
   - Item "Procurar protocolo" no menu, no grupo Atendimento (logo depois do
     Atendimento WhatsApp), para quem atende.
   - Botão "Procurar protocolo" nos Atalhos da Minha central.
   - Busca do topo (Ctrl K): com 4 números ou mais, mostra os atendimentos com
     esse protocolo e a opção de abrir a consulta completa.
   A consulta procura nos chamados do suporte (chat do sistema do NEXUM RH,
   Recrutamento e NEXUM PAY) e nas conversas do WhatsApp que têm protocolo;
   o chamado antigo que não está na lista é lido direto pelo número.
   Só lê: não grava nada no banco.
   Voltar: tirar a linha <script src="equipe-protocolo-22dez.js"> do index.html.
   ===================================================================== */
(function () {
  'use strict';
  if (typeof NAV === 'undefined' || typeof go !== 'function' || typeof modal !== 'function' || window.__eqProto) return;
  window.__eqProto = true;
  const W = window, D = document, X = W.EQX;
  const ok = f => { try { return f(); } catch (e) { self.__eng && __eng(e); return undefined; } };
  const E = s => (typeof esc === 'function' ? esc(s) : String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])));
  const SV = d => `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const IP = {
    proto: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h5"/><path d="M14 2v6h6v3"/><path d="M8 9h2M8 13h4"/><circle cx="16.5" cy="16.5" r="3.5"/><path d="m21 21-2-2"/>',
    abrir: '<path d="M14 4h6v6M20 4l-9 9"/><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
    hist: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 7v5l3 2"/>',
    copiar: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1"/>',
    busca: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    voltar: '<path d="M15 18 9 12l6-6"/>'
  };

  /* ---------- menu: item no grupo Atendimento ---------- */
  if (typeof ICO === 'object') ICO.proto = IP.proto;
  if (!NAV.some(n => n[0] === 'proto')) { let i = NAV.findIndex(n => n[0] === 'crm'); if (i < 0) i = NAV.findIndex(n => n[0] === 'sup'); NAV.splice(i < 0 ? NAV.length : i + 1, 0, ['proto', 'Procurar protocolo']); }
  if (typeof PAPEL_NX === 'object') Object.values(PAPEL_NX).forEach(p => { const l = p && p[1]; if (Array.isArray(l) && !l.includes('proto') && ['sup', 'crm', 'crmnx'].some(v => l.includes(v))) l.push('proto'); });
  if (typeof MENU_GRUPOS !== 'undefined') { const g = MENU_GRUPOS.find(x => x[0] === 'ATENDIMENTO'); if (g && !g[1].includes('proto')) { const k = g[1].indexOf('crm'); g[1].splice(k < 0 ? g[1].length : k + 1, 0, 'proto'); } }
  { const _go = go; go = function (v, ms) { if (v === 'proto') { const s = D.getElementById('side'); if (s) s.classList.remove('open'); return procurarProtocolo(); } return _go.apply(this, arguments); }; }
  /* o botão do menu já pode ter sido montado com outro clique: garante que abre a consulta */
  D.addEventListener('click', e => { const b = e.target.closest && e.target.closest('.side .nav button[data-v="proto"]'); if (!b) return; e.preventDefault(); e.stopImmediatePropagation(); const s = D.getElementById('side'); if (s) s.classList.remove('open'); procurarProtocolo(); }, true);

  /* ---------- Minha central: botão nos Atalhos ---------- */
  if (X && Array.isArray(X.central)) X.central.push(c => {
    if (!c || c.querySelector('#eqp-at')) return;
    let at = c.querySelector('.ecx-at');
    const btn = `<button type="button" id="eqp-at"><span>${SV(IP.proto)}</span>Procurar protocolo</button>`;
    if (at) at.insertAdjacentHTML('afterbegin', btn);
    else { const s = D.createElement('section'); s.className = 'panel'; s.innerHTML = `<div class="ecx-at">${btn}</div>`; c.appendChild(s); at = s; }
    const b = c.querySelector('#eqp-at'); if (b) b.onclick = () => procurarProtocolo();
  });

  /* ---------- busca do topo (Ctrl K) ---------- */
  const _modal = modal;
  modal = function (title, body, o) {
    const m = _modal.apply(this, arguments);
    if (o && o.size === 'eqx-busca' && m) ok(() => ligarBusca(m));
    return m;
  };
  function ligarBusca(m) {
    const inp = m.querySelector('#eqx-bi'), box = m.querySelector('#eqx-br'); if (!inp || !box) return;
    const extra = () => {
      const q = inp.value.replace(/\D/g, ''); const ant = box.querySelector('.eqp-bg'); if (ant) ant.remove();
      if (q.length < 4) return;
      const l = achar(q).filter(r => r.t !== 'sup').slice(0, 4);
      const vz = box.querySelector('.eqx-vz'); if (vz) vz.remove();
      const g = D.createElement('div'); g.className = 'eqp-bg';
      g.innerHTML = `<div class="eqx-h4">Protocolo</div>${l.map((r, i) => `<button type="button" class="eqx-bi" data-eqpb="${i}"><span class="eqx-nic">${SV(IP.proto)}</span><span class="eqx-nt"><b>Protocolo ${E(r.p)} · ${E(r.nome)}</b><span>${E(r.canal)}${r.emp ? ' · ' + E(r.emp) : ''} · ${E(r.sit)}</span></span></button>`).join('')}<button type="button" class="eqx-bi" data-eqpb="-"><span class="eqx-nic">${SV(IP.busca)}</span><span class="eqx-nt"><b>Procurar o protocolo ${E(q)}</b><span>Abre a consulta com a situação, o histórico e o botão para abrir o atendimento</span></span></button>`;
      box.appendChild(g);
      g.querySelectorAll('[data-eqpb]').forEach(b => b.onclick = () => { const k = b.dataset.eqpb; closeModal(true); if (k === '-') return procurarProtocolo(q); abrirResultado(l[+k]); });
    };
    inp.addEventListener('input', () => setTimeout(extra, 0));
    inp.addEventListener('keydown', e => { if (e.key !== 'Enter') return; const q = inp.value.replace(/\D/g, ''); if (q.length >= 4 && !box.querySelector('.eqx-bi.on')) { e.preventDefault(); e.stopImmediatePropagation(); closeModal(true); procurarProtocolo(q); } }, true);
    setTimeout(extra, 0);
  }

  /* ---------- consulta ---------- */
  const SIT = { bot: 'Com a assistente virtual', analise: 'Em análise (com a equipe)', atendendo: 'Em atendimento', aguardando: 'Aguardando o cliente', concluido: 'Concluído', cancelado: 'Cancelado' };
  const ORIG = { rh: 'NEXUM RH', recrutamento: 'Recrutamento e Seleção', pay: 'NEXUM PAY', datacon: 'DATACON', nexumcell: 'NexumCell', site: 'Site' };
  const COL = { ia: 'Com a assistente', vendas: 'Vendas', rh: 'Suporte do RH', rs: 'Suporte do Recrutamento', atend: 'Atendimento', fim: 'Finalizado' };
  const fdh = s => { try { return s ? new Date(s).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }).replace(',', '') : '—'; } catch (e) { return '—'; } };
  const fone = n => { const d = String(n || '').replace(/\D/g, '').replace(/^55(?=\d{10,11}$)/, ''); return d.length === 11 ? `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}` : d.length === 10 ? `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}` : d; };
  function achar(q) {
    const r = [], vistos = new Set();
    (A.sup || []).forEach(x => { const p = String(x.protocolo || ''); if (p && p.includes(q) && !vistos.has(p)) { vistos.add(p); const ms = x.msgs || [];
      r.push({ t: 'sup', p, x, nome: x.nome || x.empresa || 'Cliente', emp: x.empresa || '', canal: 'Chat do sistema' + (ORIG[x.origem] ? ' · ' + ORIG[x.origem] : ''), sit: SIT[x.status] || x.status || '—', fim: ['concluido', 'cancelado'].includes(x.status), aberto: x.criadoEm, resp: x.atendente || '', ult: (ms[ms.length - 1] || {}).t || '' }); } });
    ((typeof WA === 'object' && WA.convs) || []).forEach(c => { const p = String(c.protocolo || c.protocoloCrm || ''); if (p && p.includes(q) && !vistos.has(p)) { vistos.add(p);
      r.push({ t: 'wa', p, c, nome: c.nome || fone(c.numero) || 'Contato', emp: c.empresa || '', canal: 'WhatsApp · ' + fone(c.numero), sit: COL[c.coluna] || c.coluna || '—', fim: c.coluna === 'fim', aberto: c.criadoEm, resp: (c.resp && (c.resp.nome || c.resp.email)) || c.atendente || '', ult: c.ultimaMsg || '' }); } });
    return r.sort((a, b) => (b.p === q) - (a.p === q));
  }
  let ultima = '';
  function procurarProtocolo(q0) {
    const v = q0 != null ? String(q0) : ultima;
    modal('Procurar protocolo', `<form id="eqp-f" autocomplete="off"><label class="eqp-l" for="eqp-q">Número do protocolo</label><div class="eqp-r"><div class="eqp-in">${SV(IP.busca)}<input class="inp" id="eqp-q" inputmode="numeric" maxlength="24" placeholder="Ex.: 2612222449" value="${E(v)}"></div><button class="btn" id="eqp-b">Procurar</button></div>
      <p class="hint" style="margin:6px 0 0">Vale para os chamados do chat do sistema (NEXUM RH, Recrutamento e NEXUM PAY) e para as conversas do WhatsApp. Pode digitar só uma parte do número.</p></form><div id="eqp-res" class="eqp-res" aria-live="polite"></div>`,
      { size: 'lg', foot: '<button class="btn sec" data-close>Fechar</button>', onMount: m => { m.classList.add('eqp-md');
        const inp = m.querySelector('#eqp-q'); m.querySelector('#eqp-f').onsubmit = e => { e.preventDefault(); buscar(inp.value, m); };
        setTimeout(() => { inp.focus(); inp.select(); }, 40); if (v.replace(/\D/g, '').length >= 4) buscar(v, m); } });
  }
  W.eqProcurarProtocolo = procurarProtocolo;
  async function buscar(txt, m) {
    const q = String(txt || '').replace(/\D/g, ''), box = m.querySelector('#eqp-res'); if (!box) return;
    if (q.length < 4) { box.innerHTML = '<div class="eqp-vz">Digite pelo menos 4 números do protocolo.</div>'; return; }
    ultima = q; box.innerHTML = '<div class="eqp-vz">Procurando…</div>';
    const res = achar(q);
    if (!res.some(r => r.p === q) && q.length >= 6 && typeof FB === 'object' && FB && FB.db) {
      try { const s = await FB.db.doc(`suporte/${q}`).get(); if (s.exists && s.data().protocolo) { const x = s.data(), ms = x.msgs || []; res.unshift({ t: 'sup', p: q, x, antigo: true, nome: x.nome || x.empresa || 'Cliente', emp: x.empresa || '', canal: 'Chat do sistema' + (ORIG[x.origem] ? ' · ' + ORIG[x.origem] : ''), sit: SIT[x.status] || x.status || '—', fim: ['concluido', 'cancelado'].includes(x.status), aberto: x.criadoEm, resp: x.atendente || '', ult: (ms[ms.length - 1] || {}).t || '' }); } } catch (e) { /* sem permissão para ler o chamado: segue com a lista */ }
    }
    if (!box.isConnected) return;
    if (!res.length) { box.innerHTML = `<div class="eqp-vz">${SV(IP.proto)}<b>Nenhum atendimento com o protocolo ${E(q)}.</b><span>Confira o número com o cliente. Os protocolos do chat do sistema têm 10 números (ano, mês, dia e sequência).</span></div>`; return; }
    box.innerHTML = `<p class="eqp-n">${res.length} atendimento${res.length === 1 ? '' : 's'} encontrado${res.length === 1 ? '' : 's'}</p>` + res.slice(0, 20).map((r, i) => cartao(r, i)).join('');
    box.querySelectorAll('[data-eqp]').forEach(b => b.onclick = () => acao(res[+b.dataset.eqp], b.dataset.eqpa));
  }
  function cartao(r, i) {
    const podeAbrir = (r.t === 'sup' && (A.sup || []).some(y => y.protocolo === r.p) && typeof supChat === 'function') || (r.t === 'wa' && ok(() => podeVer('crm')));
    return `<article class="eqp-c"><div class="eqp-ch"><div><b>Protocolo ${E(r.p)}</b><span class="eqp-st ${r.fim ? 'ok' : 'warn'}">${E(r.sit)}</span>${r.antigo ? '<span class="eqp-st">Atendimento antigo</span>' : ''}</div><button type="button" class="btn ghost sm" data-eqp="${i}" data-eqpa="copiar" title="Copiar o número" aria-label="Copiar o número do protocolo">${SV(IP.copiar)}</button></div>
      <div class="eqp-kv"><span>Cliente</span><b>${E(r.nome)}</b>${r.emp ? `<span>Empresa</span><b>${E(r.emp)}</b>` : ''}<span>Canal</span><b>${E(r.canal)}</b><span>Aberto em</span><b>${E(fdh(r.aberto))}</b><span>Responsável</span><b>${E(r.resp || '—')}</b></div>
      ${r.ult ? `<p class="eqp-u">${E(String(r.ult).slice(0, 160))}</p>` : ''}
      <div class="eqp-a">${podeAbrir ? `<button type="button" class="btn sm" data-eqp="${i}" data-eqpa="abrir">${SV(IP.abrir)}Abrir o atendimento</button>` : ''}${r.t === 'sup' ? `<button type="button" class="btn sec sm" data-eqp="${i}" data-eqpa="hist">${SV(IP.hist)}Ver o histórico</button>` : ''}</div></article>`;
  }
  async function acao(r, a) {
    if (!r) return;
    if (a === 'copiar') { try { await navigator.clipboard.writeText(r.p); toast('Número copiado.'); } catch (e) { toast('Não foi possível copiar.'); } return; }
    if (a === 'hist') return historico(r);
    abrirResultado(r);
  }
  function abrirResultado(r) {
    closeModal(true);
    if (r.t === 'sup') { if ((A.sup || []).some(y => y.protocolo === r.p) && typeof supChat === 'function') return supChat(r.p); return historico(r); }
    if (r.t === 'wa') { A.eqxAbrir = r.c.id; go('crm'); }
  }
  function historico(r) {
    const s = r.x || {}, ms = s.msgs || [], de = x => x.de === 'rh' ? (s.nome || 'Cliente') : x.de === 'bot' ? 'Assistente virtual' : x.de === 'sis' ? 'Sistema' : (x.por || 'Equipe NEXUM');
    const podeAbrir = (A.sup || []).some(y => y.protocolo === r.p) && typeof supChat === 'function';
    modal(`Protocolo ${r.p}`, `<div class="eqp-kv" style="margin-bottom:12px"><span>Cliente</span><b>${E(s.nome || '—')}</b><span>Empresa</span><b>${E(s.empresa || '—')}</b><span>Sistema</span><b>${E(ORIG[s.origem] || s.origem || '—')}</b><span>Situação</span><b>${E(SIT[s.status] || s.status || '—')}</b><span>Aberto em</span><b>${E(fdh(s.criadoEm))}</b><span>Última mudança</span><b>${E(fdh(s.atualizadoEm))}</b><span>Responsável</span><b>${E(s.atendente || '—')}</b></div>
      <div class="eqp-hm">${ms.length ? ms.map(x => `<div class="eqp-hi ${x.de === 'rh' ? 'cli' : 'eq'}"><small>${E(de(x))} · ${E(fdh(x.em))}</small><p>${E(x.t || x.txt || (x.arquivo ? 'Arquivo: ' + (x.arquivo.nome || '') : ''))}</p></div>`).join('') : '<p class="hint">Sem mensagens.</p>'}</div>`,
      { size: 'lg', foot: `<button class="btn sec" id="eqp-hv">${SV(IP.voltar)}Voltar à consulta</button>${podeAbrir ? `<button class="btn" id="eqp-ha">${SV(IP.abrir)}Abrir o atendimento</button>` : ''}`, onMount: m => { m.classList.add('eqp-md');
        m.querySelector('#eqp-hv').onclick = () => procurarProtocolo(ultima || r.p);
        const ab = m.querySelector('#eqp-ha'); if (ab) ab.onclick = () => { closeModal(true); supChat(r.p); };
        const hm = m.querySelector('.eqp-hm'); if (hm) hm.scrollTop = hm.scrollHeight; } });
  }

  /* ---------- estilos ---------- */
  const st = D.createElement('style'); st.id = 'equipe-protocolo-22dez-css';
  st.textContent = `
.eqp-md{max-width:720px}.eqp-md .btn svg{flex:none}
.eqp-l{display:block;font-size:12.5px;font-weight:600;margin-bottom:6px}.eqp-r{display:flex;gap:8px;align-items:stretch}.eqp-in{position:relative;flex:1;display:flex;align-items:center}.eqp-in svg{position:absolute;left:10px;color:var(--mut)}.eqp-in .inp{padding-left:36px;width:100%;font-size:16px;letter-spacing:.04em}
.eqp-res{margin-top:14px;display:grid;gap:10px}.eqp-n{margin:0;font-size:12.5px;color:var(--mut);font-weight:600}
.eqp-vz{display:flex;flex-direction:column;align-items:center;gap:6px;text-align:center;color:var(--mut);padding:18px 10px;font-size:13.5px}.eqp-vz svg{width:28px;height:28px;opacity:.6}.eqp-vz b{color:var(--txt,inherit)}
.eqp-c{border:1px solid var(--line);border-radius:12px;padding:12px 14px;background:var(--card,#fff)}.eqp-ch{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px}.eqp-ch>div{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.eqp-ch b{font-size:15px}
.eqp-st{font-size:11.5px;font-weight:700;border-radius:99px;padding:2px 9px;background:var(--soft,#F1F3F8);color:var(--mut)}.eqp-st.ok{background:#E3F4EC;color:#0E7A52}.eqp-st.warn{background:#FBF1DF;color:#9A5F0E}
.eqp-kv{display:grid;grid-template-columns:auto 1fr;gap:5px 14px;font-size:13px}.eqp-kv span{color:var(--mut)}.eqp-kv b{font-weight:600}
.eqp-u{margin:8px 0 0;font-size:12.5px;color:var(--mut);background:var(--soft,#F6F7FB);border-radius:8px;padding:7px 9px}.eqp-a{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}.eqp-a .btn,.eqp-md .modal-f .btn{display:inline-flex;align-items:center;gap:6px}
.eqp-hm{display:flex;flex-direction:column;gap:8px;max-height:52vh;overflow:auto;padding:10px;background:var(--soft,#F6F7FB);border-radius:12px;border:1px solid var(--line)}
.eqp-hi{max-width:82%;border-radius:12px;padding:8px 10px;background:var(--card,#fff);border:1px solid var(--line)}.eqp-hi.eq{align-self:flex-end;background:#E8F0FF;border-color:#D5E2FF}.eqp-hi small{display:block;font-size:11px;color:var(--mut);margin-bottom:2px}.eqp-hi p{margin:0;font-size:13px;white-space:pre-wrap;word-break:break-word}
html[data-theme=dark] .eqp-c,html[data-theme=dark] .eqp-hi{background:var(--card)}html[data-theme=dark] .eqp-hi.eq{background:#16295A;border-color:#24304F}html[data-theme=dark] .eqp-st.ok{background:#0F2E25;color:#5FD4A4}html[data-theme=dark] .eqp-st.warn{background:#33270F;color:#F3C46B}
`;
  D.head.appendChild(st);
})();
