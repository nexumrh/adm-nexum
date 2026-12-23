/* =====================================================================
   CRM: atendimentos separados por sistema (23/12/2026)
   Pedido da proprietária: separar bem os atendimentos que vêm do
   WhatsApp, do NEXUM RH, do Recrutamento e Seleção, do NEXUM PAY e do
   site de vendas, para não misturar.
   - Faixa "Sistema" no alto da lista, do kanban e do Atendimento NEXUM PAY:
     cada sistema com a sua cor, quantos estão abertos e quantos esperam resposta.
   - Grupo SISTEMAS no menu, logo abaixo da Caixa de entrada, com os mesmos números.
   - Cada atendimento mostra de que sistema veio (etiqueta colorida) e o topo
     da conversa diz "Chat do NEXUM RH" ou "Chat do Recrutamento".
   - "Resumo por sistema": abertos, sem resposta, maior espera, sem
     responsável, finalizados hoje e nota média de cada sistema.
   O filtro fica guardado (C.f.sis). Nada muda nos dados.
   Voltar: tirar a linha <script> deste arquivo do crm.html.
   ===================================================================== */
(function () {
  'use strict';
  if (typeof desenharLista !== 'function' || typeof filtrar !== 'function' || window.__crmSis23) return;
  window.__crmSis23 = true;
  const D = document, W = window;
  const eng = e => { try { self.__eng && __eng(e); } catch (x) { } };
  const fx = f => { try { return f(); } catch (e) { eng(e); } };
  const $q = (s, r) => (r || D).querySelector(s), $$q = (s, r) => [...(r || D).querySelectorAll(s)];
  const e2 = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const SV = p => `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const IC = {
    todos: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    wa: '<path d="M4 20l1.3-3.9A8 8 0 1 1 8 19z"/><path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1-1.5-2-1-1 .8a4 4 0 0 1-1.8-1.8l.8-1-1-2z"/>',
    rh: '<circle cx="9" cy="8" r="3.2"/><path d="M3 20a6 6 0 0 1 12 0"/><path d="M16 4.5a3.2 3.2 0 0 1 0 6.3M21 20a6 6 0 0 0-4-5.6"/>',
    rs: '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.3-4.3"/><path d="M8.5 11.5l1.8 1.8 3.5-3.6"/>',
    pay: '<rect x="2.5" y="5" width="19" height="14" rx="2.5"/><path d="M2.5 10h19M6.5 15h4"/>',
    site: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
    resumo: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'
  };
  const SIS = [
    ['todos', 'Todos', '#4B5578', 'Todos os sistemas'],
    ['wa', 'WhatsApp', '#1FA855', 'Conversas do WhatsApp da NEXUM'],
    ['rh', 'NEXUM RH', '#1A5CFF', 'Chat de suporte dentro do NEXUM RH e do Portal'],
    ['rs', 'Recrutamento', '#7C3AED', 'Chat de suporte dentro do Recrutamento e Seleção'],
    ['pay', 'NEXUM PAY', '#0E8A5F', 'Chamados abertos no app NEXUM PAY'],
    ['site', 'Site de vendas', '#D97706', 'Pedidos de contato do site de vendas']
  ];
  const INFO = Object.fromEntries(SIS.map(s => [s[0], s]));
  const sisDe = i => !i ? '' : i.canal === 'wa' ? 'wa' : i.canal === 'lead' ? 'site' : i.canal === 'sistema' ? (i.raw && i.raw.origem === 'recrutamento' ? 'rs' : 'rh') : '';
  W.crmSistemaDe = sisDe;
  const podePay = () => { try { return typeof podeNpay === 'function' && podeNpay(); } catch (e) { return false; } };
  const sisAtual = () => { const s = C.f.sis || 'todos'; return INFO[s] ? s : 'todos'; };
  const salvar = () => fx(() => salvarF());
  const minD = v => { const t = Date.parse(v || ''); return t ? Math.max(0, Math.round((Date.now() - t) / 6e4)) : 0; };
  const mf = m => typeof minFmt === 'function' ? minFmt(m) : (m < 60 ? m + ' min' : Math.floor(m / 60) + 'h' + String(m % 60).padStart(2, '0'));

  /* filtro: o sistema escolhido entra junto com os outros filtros da lista */
  let semSis = false;
  const _f = filtrar;
  filtrar = function (l) {
    const r = _f.apply(this, arguments), s = sisAtual();
    if (semSis || s === 'todos' || s === 'pay') return r;
    return r.filter(i => sisDe(i) === s);
  };

  /* roda com os outros filtros da lista desligados (fila, canal, busca, só os meus...): os números de cada sistema são os de verdade */
  function semFiltros(fn, manter) {
    const f = C.f, guard = { ...f }; semSis = true;
    Object.assign(f, { fila: 'todas', canal: 'todos', q: '', meus: false, risco: false, at: '', sla: false, pa: false, etapa: 'abertos' }, manter || {});
    try { return fn(); } finally { Object.keys(f).forEach(k => { if (!(k in guard)) delete f[k]; }); Object.assign(f, guard); semSis = false; }
  }
  /* filtros da lista que estão escondendo atendimentos do sistema escolhido */
  function escondidos() {
    const s = sisAtual(); if (s === 'todos' || s === 'pay') return 0;
    let total = 0; try { total = semFiltros(() => filtrar(itens(), false), { etapa: C.f.etapa }).filter(i => sisDe(i) === s).length; } catch (e) { eng(e); }
    let vis = 0; try { vis = filtrar(itens(), false).length; } catch (e) { eng(e); }
    return Math.max(0, total - vis);
  }
  const limparFiltros = () => { Object.assign(C.f, { fila: 'todas', canal: 'todos', q: '', meus: false, risco: false, at: '', sla: false, pa: false }); salvar(); desenhar(); };

  /* números de cada sistema (abertos e esperando resposta) */
  function contas() {
    const out = {}; SIS.forEach(([k]) => { out[k] = { ab: 0, esp: 0 }; });
    let base = []; try { base = semFiltros(() => filtrar(itens(), false)); } catch (e) { eng(e); }
    base.forEach(i => { const k = sisDe(i); if (!out[k]) return; out[k].ab++; out.todos.ab++; if (i.ultimaDe === 'cliente') { out[k].esp++; out.todos.esp++; } });
    try { const np = (typeof NP !== 'undefined' && Array.isArray(NP.lista)) ? NP.lista : []; out.pay.ab = np.filter(c => c.status !== 'ENCERRADO').length; out.pay.esp = +C.npayN || 0; } catch (e) { eng(e); }
    if (!podePay()) delete out.pay;
    return out;
  }

  function ir(s) {
    // escolher um sistema (ou a Caixa de entrada) mostra todos os atendimentos dele: solta os filtros que vêm de outras telas (Clientes em risco, só os meus, prazo...)
    C.f.sis = s; Object.assign(C.f, { fila: 'todas', canal: 'todos', q: '', meus: false, risco: false, at: '', sla: false, pa: false }); salvar();
    const quer = s === 'pay' ? 'npay' : (C.view === 'kanban' ? 'kanban' : 'inbox');
    if (s !== 'pay' && C.f.canal === 'npay') C.f.canal = 'todos';
    if (C.view !== quer) { if (typeof W.crmIr === 'function') W.crmIr(quer); else { C.view = quer; fx(() => localStorage.setItem('crmnx:v', quer)); desenhar(); } }
    else desenhar();
  }
  W.crmSistema = ir;

  /* faixa de sistemas */
  function faixa(ondeView) {
    const n = contas(), s = ondeView === 'npay' ? 'pay' : sisAtual();
    return `<div class="ss23" role="tablist" aria-label="Atendimentos por sistema">${SIS.filter(([k]) => n[k]).map(([k, nome, cor, dica]) => `<button type="button" role="tab" class="ss23-b${k === s ? ' on' : ''}" data-ss23="${k}" aria-selected="${k === s}" title="${e2(dica)}" style="--sc:${cor}"><span class="ss23-i">${SV(IC[k])}</span><span class="ss23-n">${e2(nome)}</span><span class="ss23-c">${n[k].ab}</span>${n[k].esp ? `<span class="ss23-e" title="${n[k].esp} esperando resposta">${n[k].esp}</span>` : ''}</button>`).join('')}<button type="button" class="ss23-r" data-ss23r title="Resumo por sistema" aria-label="Resumo por sistema">${SV(IC.resumo)}</button></div>`;
  }
  function liga(raiz) {
    $$q('[data-ss23]', raiz).forEach(b => b.onclick = () => ir(b.dataset.ss23));
    const r = $q('[data-ss23r]', raiz); if (r) r.onclick = resumo;
  }

  /* lista */
  const _l = desenharLista;
  desenharLista = function () {
    const r = _l.apply(this, arguments);
    fx(() => {
      const el = $q('#lst'); if (!el) return; const h = $q('.lst-h', el); if (!h) return;
      const s = sisAtual(), inf = INFO[s];
      h.classList.toggle('ss23-h', s !== 'todos'); h.style.setProperty('--sc', inf[2]);
      const bu = $q('.busca', h); const w = D.createElement('div'); w.innerHTML = faixa('inbox'); const fx2 = w.firstElementChild;
      if (bu) bu.insertAdjacentElement('afterend', fx2); else h.appendChild(fx2); liga(fx2);
      if (s !== 'todos') { const t = $q('h2', h); if (t) { const tn = [...t.childNodes].find(n => n.nodeType === 3 && n.textContent.trim()); if (tn) tn.textContent = tn.textContent.trim() === 'Atendimentos' ? inf[1] : `${tn.textContent.trim()} · ${inf[1]}`; } }
      // etiqueta do sistema em cada atendimento (só quando estão todos juntos)
      if (s === 'todos') $$q('.lst-b [data-it]', el).forEach(d => { const i = itens().find(x => x.key === d.dataset.it), k = sisDe(i); if (!k) return; const l3 = $q('.l3', d) || $q('.tx', d); if (!l3 || $q('.ss23-t', l3)) return; l3.insertAdjacentHTML('afterbegin', `<span class="ss23-t" style="--sc:${INFO[k][2]}">${SV(IC[k])}${e2(INFO[k][1])}</span>`); });
      const vz = $q('.lst-b .vazio div', el);
      if (vz && s !== 'todos') {
        const n = escondidos();
        if (n) { vz.innerHTML = `${n === 1 ? 'Há 1 atendimento' : `Há ${n} atendimentos`} do ${e2(inf[1])} escondido${n === 1 ? '' : 's'} por outro filtro da lista.<br><button type="button" class="btn sm ss23-lf" style="margin-top:10px">Mostrar todos do ${e2(inf[1])}</button>`; const b = $q('.ss23-lf', vz); if (b) b.onclick = limparFiltros; }
        else if (/Nenhum atendimento aqui/.test(vz.textContent)) vz.textContent = `Nenhum atendimento aberto do ${inf[1]}.`;
      }
    });
    return r;
  };

  /* kanban */
  if (typeof desenharKanban === 'function') {
    const _k = desenharKanban;
    desenharKanban = function () {
      const r = _k.apply(this, arguments);
      // o kanban tem os filtros próprios (fila, canal, responsável): ali só a etiqueta do sistema em cada cartão, sem a faixa
      fx(() => { const el = $q('#kb'); if (!el) return;
        if (sisAtual() === 'todos') $$q('[data-kc]', el).forEach(d => { const i = itens().find(x => x.key === d.dataset.kc), k = sisDe(i); if (!k || $q('.ss23-t', d)) return; d.insertAdjacentHTML('beforeend', `<span class="ss23-t" style="--sc:${INFO[k][2]}">${SV(IC[k])}${e2(INFO[k][1])}</span>`); }); });
      return r;
    };
  }

  /* Atendimento NEXUM PAY */
  if (typeof desenharNpay === 'function') {
    const _n = desenharNpay;
    desenharNpay = async function () {
      const r = await _n.apply(this, arguments);
      fx(() => { const el = $q('#np'); if (!el || $q('.ss23', el)) return; const h = $q('.np-l h2', el); if (!h) return; const w = D.createElement('div'); w.innerHTML = faixa('npay'); const f = w.firstElementChild; f.classList.add('ss23-np'); h.insertAdjacentElement('afterend', f); liga(f); });
      return r;
    };
  }

  /* menu: grupo SISTEMAS logo abaixo da Caixa de entrada */
  const _nv = desenharNav;
  desenharNav = function () {
    const r = _nv.apply(this, arguments);
    fx(() => {
      const nav = $q('#nav'); if (!nav || $q('.ss23-nav', nav)) return; const cx = $q('[data-vw="inbox"]', nav); if (!cx) return;
      const n = contas(), s = C.view === 'npay' ? 'pay' : sisAtual(), naLista = ['inbox', 'kanban', 'npay'].includes(C.view);
      const g = D.createElement('div'); g.className = 'ss23-nav'; g.setAttribute('role', 'group'); g.setAttribute('aria-label', 'Sistemas');
      g.innerHTML = SIS.filter(([k]) => k !== 'todos' && n[k]).map(([k, nome, cor]) => `<button type="button" data-ss23n="${k}" class="${naLista && k === s ? 'on' : ''}" style="--sc:${cor}"><i></i><span>${e2(nome)}</span>${n[k].esp ? `<span class="n r" title="Esperando resposta">${n[k].esp}</span>` : n[k].ab ? `<span class="n">${n[k].ab}</span>` : ''}</button>`).join('');
      cx.insertAdjacentElement('afterend', g);
      $$q('[data-ss23n]', g).forEach(b => b.onclick = () => { $q('#nav') && $q('#nav').classList.remove('aberto'); ir(b.dataset.ss23n); });
      cx.addEventListener('click', () => { C.f.sis = 'todos'; Object.assign(C.f, { fila: 'todas', canal: 'todos', q: '', meus: false, risco: false, at: '', sla: false, pa: false }); salvar(); }, true);
    });
    return r;
  };

  /* topo da conversa: de que sistema veio */
  if (typeof desenharChatTopo === 'function') {
    const _t = desenharChatTopo;
    desenharChatTopo = function () {
      const r = _t.apply(this, arguments);
      fx(() => { const i = typeof atual === 'function' ? atual() : null, k = sisDe(i); if (!i || (k !== 'rh' && k !== 'rs')) return; const sp = $q('#ch-h .nm span'); if (!sp) return;
        [...sp.childNodes].forEach(n => { if (n.nodeType === 3 && /Chat do sistema/.test(n.textContent)) n.textContent = n.textContent.replace('Chat do sistema', k === 'rs' ? 'Chat do Recrutamento' : 'Chat do NEXUM RH'); }); });
      return r;
    };
  }

  /* resumo por sistema */
  function resumo() {
    const hoje = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Sao_Paulo' });
    let todos = []; try { todos = semFiltros(() => filtrar(itens(), true)); } catch (e) { eng(e); }
    const card = k => {
      const inf = INFO[k];
      if (k === 'pay') { const np = (typeof NP !== 'undefined' && Array.isArray(NP.lista)) ? NP.lista : [], ab = np.filter(c => c.status !== 'ENCERRADO');
        return `<div class="ss23-k" style="--sc:${inf[2]}"><div class="ss23-kh"><span class="ss23-i">${SV(IC[k])}</span><b>${e2(inf[1])}</b></div><div class="ss23-kn"><div><b>${ab.length}</b><span>abertos</span></div><div><b class="${C.npayN ? 'bad' : ''}">${+C.npayN || 0}</b><span>esperando resposta</span></div><div><b>${ab.filter(c => c.status === 'BOT').length}</b><span>com a assistente</span></div></div><p class="hint">${e2(inf[3])}.${NP.lista ? '' : ' Abra o Atendimento NEXUM PAY para carregar os números.'}</p><button type="button" class="btn sec sm" data-ss23v="pay">Ver atendimentos</button></div>`; }
      const l = todos.filter(i => sisDe(i) === k), ab = l.filter(i => i.etapa !== 'fim'), esp = ab.filter(i => i.ultimaDe === 'cliente'), maior = esp.reduce((m, i) => Math.max(m, minD(i.clienteDesde || i.em)), 0);
      const fimHoje = l.filter(i => i.etapa === 'fim' && String(i.raw && (i.raw.finalizadoEm || i.raw.concluidoEm) || i.em).slice(0, 10) === hoje).length, semDono = ab.filter(i => !i.atendenteEmail).length;
      const av = l.map(i => i.raw && i.raw.avaliacao && +i.raw.avaliacao.nota).filter(Boolean), media = av.length ? (av.reduce((a, b) => a + b, 0) / av.length).toFixed(1).replace('.', ',') : '';
      return `<div class="ss23-k" style="--sc:${inf[2]}"><div class="ss23-kh"><span class="ss23-i">${SV(IC[k])}</span><b>${e2(inf[1])}</b></div><div class="ss23-kn"><div><b>${ab.length}</b><span>abertos</span></div><div><b class="${esp.length ? 'bad' : ''}">${esp.length}</b><span>sem resposta</span></div><div><b class="${maior >= 60 ? 'bad' : ''}">${esp.length ? mf(maior) : '-'}</b><span>maior espera</span></div><div><b class="${semDono ? 'warn' : ''}">${semDono}</b><span>sem responsável</span></div><div><b>${fimHoje}</b><span>finalizados hoje</span></div><div><b>${media || '-'}</b><span>nota média${av.length ? ` (${av.length})` : ''}</span></div></div><p class="hint">${e2(inf[3])}.</p><button type="button" class="btn sec sm" data-ss23v="${k}">Ver atendimentos</button></div>`;
    };
    const ks = SIS.map(s => s[0]).filter(k => k !== 'todos' && (k !== 'pay' || podePay()));
    modal('Resumo por sistema', `<p class="hint" style="margin-top:0">Cada sistema tem a sua fila. Clique em Ver atendimentos para abrir só os daquele sistema.</p><div class="ss23-g">${ks.map(card).join('')}</div>`,
      { largo: true, foot: '<button class="btn sec" data-close>Fechar</button>', onMount: m => $$q('[data-ss23v]', m).forEach(b => b.onclick = () => { fechar(); ir(b.dataset.ss23v); }) });
  }
  W.crmResumoSistemas = resumo;

  const st = D.createElement('style'); st.id = 'ss23-css';
  st.textContent = `.ss23{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;margin:10px 0 2px;padding:2px 1px 4px}.ss23::-webkit-scrollbar{display:none}
.ss23-b{flex:none;display:inline-flex;align-items:center;gap:6px;border:1.5px solid var(--line);background:var(--card);border-radius:999px;padding:5px 10px 5px 6px;font-size:13px;font-weight:600;color:var(--txt);white-space:nowrap;transition:border-color .15s,background .15s}
.ss23-b:hover{border-color:var(--sc)}.ss23-b .ss23-i{display:grid;place-items:center;width:22px;height:22px;border-radius:50%;background:color-mix(in srgb,var(--sc) 14%,transparent);color:var(--sc)}
.ss23-b .ss23-c{font-size:12px;color:var(--mut);font-weight:600}.ss23-b .ss23-e{min-width:18px;height:18px;padding:0 5px;border-radius:9px;background:var(--bad);color:#fff;font-size:11px;font-weight:700;display:inline-grid;place-items:center}
.ss23-b.on{background:var(--sc);border-color:var(--sc);color:#fff}.ss23-b.on .ss23-i{background:rgba(255,255,255,.22);color:#fff}.ss23-b.on .ss23-c{color:rgba(255,255,255,.85)}.ss23-b.on .ss23-e{background:#fff;color:var(--bad)}
.ss23-r{flex:none;display:grid;place-items:center;width:32px;height:32px;border-radius:50%;border:1.5px solid var(--line);background:var(--card);color:var(--mut)}.ss23-r:hover{color:var(--pri);border-color:var(--pri)}
.lst-h.ss23-h{box-shadow:inset 0 3px 0 var(--sc)}
.ss23-t{display:inline-flex;align-items:center;gap:4px;font-size:11.5px;font-weight:600;border-radius:999px;padding:2px 8px 2px 6px;background:color-mix(in srgb,var(--sc) 12%,transparent);color:var(--sc)}.ss23-t svg{width:12px;height:12px}
.kc .ss23-t{margin-top:6px}.kb-top+.ss23{margin:0 16px 8px}.ss23-np{margin:0 16px 8px;flex-wrap:wrap}
.ss23-nav{display:flex;flex-direction:column;margin:0 0 4px 14px;border-left:1px solid rgba(255,255,255,.12);padding-left:6px}
.ss23-nav button{display:flex;align-items:center;gap:9px;width:100%;background:none;border:0;border-radius:8px;padding:6px 10px;font-size:13.5px;color:inherit;opacity:.88;text-align:left}
.ss23-nav button:hover{background:rgba(255,255,255,.06);opacity:1}.ss23-nav button.on{background:rgba(255,255,255,.1);opacity:1}.ss23-nav i{width:9px;height:9px;border-radius:50%;background:var(--sc);flex:none;box-shadow:0 0 0 3px color-mix(in srgb,var(--sc) 25%,transparent)}
.ss23-nav span:not(.n){flex:1}.ss23-nav .n{margin-left:auto}
.ss23-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:12px}.ss23-k{border:1px solid var(--line);border-top:4px solid var(--sc);border-radius:14px;padding:14px;background:var(--card);display:flex;flex-direction:column;gap:10px}
.ss23-kh{display:flex;align-items:center;gap:8px}.ss23-kh .ss23-i{display:grid;place-items:center;width:30px;height:30px;border-radius:9px;background:color-mix(in srgb,var(--sc) 14%,transparent);color:var(--sc)}.ss23-kh b{font-size:15px}
.ss23-kn{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.ss23-kn div{background:var(--soft);border-radius:9px;padding:7px 8px}.ss23-kn b{display:block;font-size:17px}.ss23-kn b.bad{color:var(--bad)}.ss23-kn b.warn{color:var(--warn)}.ss23-kn span{font-size:11.5px;color:var(--mut)}
.ss23-k .hint{margin:0;font-size:12.5px}.ss23-k .btn{align-self:flex-start}`;
  D.head.appendChild(st);
  fx(() => { const s = sisAtual(); if (s !== 'todos' && s !== 'wa' && C.f.fila === 'triagem') { C.f.fila = 'todas'; salvar(); } });
  fx(() => { if (typeof desenhar === 'function' && C.user) desenhar(); });
})();
