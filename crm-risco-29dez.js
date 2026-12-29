/* 29/12/2026 Clientes em risco (menu do CRM)
   Antes: o item só ligava um filtro escondido na lista de conversas. Sem conversa aberta de cliente em risco
   a lista ficava vazia, e em Kanban, Contratos ou numa janela nada mudava na tela.
   Agora: abre a lista "Empresas em risco" (cada empresa uma vez, com os motivos), o número do menu conta empresas
   e, dentro da lista, "Ver só as conversas destes clientes" liga o filtro de antes.
   Voltar = tirar a linha <script> deste arquivo do crm.html. */
(function () {
  'use strict';
  const W = window, D = document;
  const eng = e => { try { self.__eng && __eng(e); } catch (_) {} };
  if (typeof desenharNav !== 'function' || typeof riscoDe !== 'function') return;
  const q1 = (s, r) => (r || D).querySelector(s), qa = (s, r) => [...(r || D).querySelectorAll(s)];
  const e2 = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const VIEW = 'a:cl-risco';

  /* empresas com algum motivo de risco (o mesmo cálculo da lista e da ficha) */
  const motivos = t => { try { return riscoDe({ tid: t.id, tel: t.telefone, email: t.email }) || []; } catch (e) { eng(e); return []; } };
  const empresas = () => (C.tenants || []).filter(t => motivos(t).length);
  W.crmEmpresasEmRisco = () => { return empresas().map(t => ({ id: t.id, nome: t.nome, motivos: motivos(t).map(x => x[0]) })); };

  function abrirLista() {
    try {
      if (typeof W.crmClIr === 'function') return W.crmClIr(VIEW);
      if (typeof W.crmIr === 'function') return W.crmIr(VIEW);
    } catch (e) { eng(e); }
  }
  W.crmAbrirRisco = abrirLista;

  /* "Ver só as conversas destes clientes": volta para a caixa de entrada com o filtro ligado */
  function verConversas() {
    try {
      if (typeof W.crmFecharJanela === 'function') W.crmFecharJanela();
      if (C.view !== 'inbox') { if (typeof W.crmIr === 'function') W.crmIr('inbox'); else { C.view = 'inbox'; } }
      if (C.f.sis && C.f.sis !== 'todos') C.f.sis = 'todos';
      C.f.risco = true; try { salvarF(); } catch (e) { eng(e); }
      desenhar();
    } catch (e) { eng(e); }
  }

  /* menu: o item abre a lista e conta empresas */
  const _dn = desenharNav;
  desenharNav = function () {
    const r = _dn.apply(this, arguments);
    try {
      const el = q1('#nav'), b = el && q1('#nv-risco', el); if (!b) return r;
      const n = empresas().length;
      let c = q1('.n', b);
      if (n) { if (!c) { c = D.createElement('span'); c.className = 'n r'; b.appendChild(c); } c.textContent = n; } else if (c) c.remove();
      b.classList.toggle('on', C.view === VIEW);
      b.title = n ? `${n} empresa${n === 1 ? '' : 's'} com risco de cancelar` : 'Nenhuma empresa em risco agora';
      b.onclick = () => { el.classList.remove('aberto'); abrirLista(); };
    } catch (e) { eng(e); }
    return r;
  };

  /* lista Empresas em risco: motivos à vista e botão para as conversas */
  function enfeitar() {
    try {
      if (C.view !== VIEW) return;
      const c = q1('#ar-c'); if (!c) return;
      const h = q1('.ar-tbh', c);
      if (h && !q1('#rk29-cv', h)) {
        const bt = D.createElement('button'); bt.type = 'button'; bt.id = 'rk29-cv'; bt.className = 'btn sec sm';
        bt.textContent = 'Ver só as conversas destes clientes'; bt.title = 'Mostra na caixa de entrada só os atendimentos das empresas em risco';
        bt.onclick = verConversas; const ex = q1('#ar-clcsv', h); if (ex) ex.before(bt); else h.appendChild(bt);
      }
      const ab = q1('.ar-abas [aria-selected="true"]'), fa = ab && ab.parentElement;
      if (ab && !ab.dataset.rk29 && fa.scrollWidth > fa.clientWidth) { ab.dataset.rk29 = '1'; fa.scrollLeft = Math.max(0, ab.offsetLeft - (fa.clientWidth - ab.offsetWidth) / 2); }
      qa('p.hint', c).forEach(x => { if (/passar o mouse/.test(x.textContent)) x.textContent = 'Cada empresa conta uma vez, mesmo com várias conversas abertas. Clique na empresa para ver a ficha e falar com ela.'; });
      qa('tr[data-tid]', c).forEach(tr => {
        if (q1('.rk29-m', tr)) return;
        const t = (C.tenants || []).find(x => x.id === tr.dataset.tid); if (!t) return;
        const m = motivos(t); if (!m.length) return;
        const alvo = q1('td .ar-cl > div:last-child', tr) || q1('td', tr); if (!alvo) return;
        const d = D.createElement('div'); d.className = 'rk29-m';
        d.innerHTML = m.slice(0, 3).map(([x, n]) => `<span class="${n === 'alta' ? 'alta' : ''}">${e2(x)}</span>`).join('') + (m.length > 3 ? `<span>mais ${m.length - 3}</span>` : '');
        alvo.appendChild(d);
      });
    } catch (e) { eng(e); }
  }
  let pend = false;
  new MutationObserver(() => { if (pend || C.view !== VIEW) return; pend = true; requestAnimationFrame(() => { pend = false; enfeitar(); }); }).observe(D.body, { childList: true, subtree: true });

  const st = D.createElement('style'); st.id = 'rk29-css';
  st.textContent = `.rk29-m{display:flex;flex-wrap:wrap;gap:4px;margin-top:5px}.rk29-m span{font-size:11.5px;font-weight:600;line-height:1.3;padding:2px 7px;border-radius:8px;max-width:100%;box-sizing:border-box;background:var(--warn-s,#FFF4E0);color:var(--warn,#9A5B00)}.rk29-m span.alta{background:var(--bad-s,#FDECEC);color:var(--bad,#B3261E)}@media (max-width:700px){#ar-c td:has(.rk29-m){min-width:230px}.ar-abas>button{flex:none}}`;
  D.head.appendChild(st);
  try { if (C.user) desenharNav(); } catch (e) { eng(e); }
})();
