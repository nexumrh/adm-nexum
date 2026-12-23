/* =====================================================================
   CRM > Proposta comercial: opção "Plano Fidelidade" (23/12/2026)
   Na janela Proposta comercial, a equipe escolhe entre Mensal e
   Plano Fidelidade (12 meses). Na fidelidade:
   - o período fica em 12 meses e o desconto em 0 (o preço já tem desconto);
   - o preço de cada plano é o da fidelidade do NEXUM PAY
     (padrão: Ponto Essencial 149, Profissional 299, Empresarial 539);
   - o resumo e o PDF mostram o preço normal, o da fidelidade e a economia,
     com a multa por cancelar antes no lugar de "cancelamento sem multa";
   - a mensagem que vai com o PDF leva o link para aderir no NEXUM PAY.
   A proposta fica registrada com o preço normal do plano (fidelidade: true),
   para "Cliente aceitou" não aplicar o desconto duas vezes: quem aplica o
   preço da fidelidade é o NEXUM PAY, quando o cliente assina.
   Voltar: tirar a linha <script> deste arquivo do crm.html.
   ===================================================================== */
(function () {
  'use strict';
  if (typeof proposta !== 'function' || window.__crmPropFid23) return;
  window.__crmPropFid23 = true;
  const D = document, PAY = 'https://pay.nexumdp.com.br/';
  const PADRAO = { meses: 12, planos: { essencial: [189, 149], profissional: [349, 299], empresa: [589, 539] } };
  const NOMES = { essencial: 'Ponto Essencial', profissional: 'Profissional', empresa: 'Empresarial' };
  const $q = (s, r) => (r || D).querySelector(s);
  const brlF = v => (Number(v) || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  const r2 = v => Math.round((+v || 0) * 100) / 100;
  const eng = e => { try { self.__eng && __eng(e); } catch (x) { } };
  const hoje = () => new Date().toLocaleDateString('en-CA', { timeZone: 'America/Sao_Paulo' });
  const SVG = p => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
  const IC = { cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>', sel: '<circle cx="12" cy="9" r="6"/><path d="m8.5 14-1.5 7 5-2.6 5 2.6-1.5-7"/>' };

  /* preços da fidelidade: os do NEXUM PAY, com o padrão se não responder */
  const F = { on: false, aberta: false, meses: 12, planos: { ...PADRAO.planos }, carregado: false };
  async function carregar() {
    if (F.carregado) return;
    try {
      const j = await (await fetch(PAY + 'api.json', { cache: 'no-store' })).json(), api = String(j.api || '').replace(/\/+$/, '');
      if (api) {
        const r = await fetch(api + '/api/fidelidadePrecos', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ origem: 'NEXUM_RH' }) });
        if (r.ok) { const d = await r.json(); if (d && Array.isArray(d.planos)) { d.planos.forEach(p => { if (p && PADRAO.planos[p.k] && +p.fiel > 0) F.planos[p.k] = [+p.cheio || PADRAO.planos[p.k][0], +p.fiel]; }); if (+d.meses > 0) F.meses = +d.meses; } }
      }
    } catch (e) { /* fica com o padrão */ }
    F.carregado = true;
  }
  const ativo = () => F.on && F.aberta && !!$q('#pp-p');
  const fidAtiva = t => !!(t && t.fidelidade && !t.fidelidade.encerradaEm && (!t.fidelidade.fim || String(t.fidelidade.fim).slice(0, 10) >= hoje()));

  /* cálculo: na fidelidade, 12 meses sem desconto, com o preço da fidelidade */
  function calcFid(p, base) {
    const k = PADRAO.planos[p.plano] ? p.plano : 'essencial', [cheio, fiel] = F.planos[k];
    const itens = base.itens.map(x => /^NEXUM RH/.test(x[0]) ? [`NEXUM RH · Plano ${NOMES[k]} · Fidelidade`, `de ${brlF(cheio)} por ${brlF(fiel)} por mês, por ${F.meses} meses`, fiel] : x);
    const mensalFiel = itens.reduce((s, x) => s + x[2], 0), bruto = r2(mensalFiel * F.meses);
    return { itens, mensal: base.mensal, mensalFiel, bruto, desc: 0, total: bruto, economia: r2((cheio - fiel) * F.meses), cheio, fiel, fidelidade: true };
  }
  if (typeof calcProposta === 'function') {
    const _c = calcProposta;
    calcProposta = function (p) {
      if (!ativo() || !p || p.soRs) return _c.apply(this, arguments);
      return calcFid(p, _c.call(this, { ...p, desconto: 0, meses: F.meses }));
    };
  }

  /* PDF: troca os textos da proposta mensal pelos da fidelidade */
  if (typeof carregarJsPDF === 'function' && typeof gerarPdfProposta === 'function') {
    let pdfFid = null;
    const _l = carregarJsPDF;
    carregarJsPDF = async function () {
      const J = await _l.apply(this, arguments);
      if (J.__pf23) return J;
      const troca = t => {
        if (!pdfFid || typeof t !== 'string') return t;
        if (t === 'PROPOSTA COMERCIAL') return 'PROPOSTA · PLANO FIDELIDADE';
        if (t === 'Cancelamento a qualquer momento, sem multa') return `Fidelidade de ${F.meses} meses; cancelar antes gera multa`;
        if (t === 'Para contratar, é só responder esta proposta ou acessar:') return 'Para aderir, é só responder esta proposta ou entrar no NEXUM PAY:';
        if (/^equivale a /.test(t) && pdfFid.c) return `${brlF(pdfFid.c.mensalFiel)} por mês · economia de ${brlF(pdfFid.c.economia)}`;
        if (/^vendas\.nexumdp\.com\.br\/\?comprar=/.test(t)) return pdfFid.link.replace('https://', '');
        return t;
      };
      // o jsPDF põe os métodos na própria instância, então a troca é feita no construtor
      class J2 extends J {
        constructor(...a) {
          super(...a);
          const tx = this.text, tl = this.textWithLink;
          this.text = function (t, ...r) { return tx.call(this, Array.isArray(t) ? t.map(troca) : troca(t), ...r); };
          this.textWithLink = function (t, x, y, o) { const tt = troca(t); return tl.call(this, tt, x, y, pdfFid && tt !== t ? { ...(o || {}), url: pdfFid.link } : o); };
        }
      }
      J2.__pf23 = true; return J2;
    };
    const _g = gerarPdfProposta;
    gerarPdfProposta = async function (p) {
      if (!ativo() || !p || p.soRs) return _g.apply(this, arguments);
      const c = calcProposta(p); pdfFid = { link: `${PAY}?fidelidade=1&sistema=NEXUM_RH&plano=${encodeURIComponent(p.plano)}` };
      try {
        pdfFid.c = c;
        return await _g.call(this, { ...p, desconto: 0, meses: F.meses });
      } finally { pdfFid = null; }
    };
  }

  /* mensagem que vai com o PDF: leva o link para aderir */
  const comLink = leg => {
    if (!ativo() || typeof leg !== 'string' || !/^Segue a proposta da NEXUM/.test(leg)) return leg;
    const k = $q('#pp-p') && $q('#pp-p').value, pr = F.planos[k]; if (!pr) return leg;
    return `${leg}\n\nÉ o Plano Fidelidade de ${F.meses} meses: ${brlF(pr[1])} por mês no lugar de ${brlF(pr[0])}. Para aderir, entre no NEXUM PAY com a matrícula da empresa: ${PAY}?fidelidade=1&sistema=NEXUM_RH&plano=${encodeURIComponent(k)}`;
  };
  if (typeof anexarWA === 'function') { const _a = anexarWA; anexarWA = function (i, f, leg) { return _a.call(this, i, f, comLink(leg)); }; }
  if (typeof enviarSup === 'function') { const _e = enviarSup; enviarSup = function (i, t, x) { return _e.call(this, i, comLink(t), x); }; }

  /* registro da proposta: marca fidelidade, com o preço normal no campo mensal (o PAY aplica o da fidelidade) */
  try {
    const FV = firebase.firestore.FieldValue, _u = FV.arrayUnion;
    FV.arrayUnion = function (...xs) {
      if (ativo() && xs.length === 1 && xs[0] && xs[0].numero && /^PRP-/.test(xs[0].numero) && xs[0].plano !== 'recrutamento')
        xs = [{ ...xs[0], fidelidade: true, meses: F.meses, desconto: 0, mensalFiel: r2((+xs[0].total || 0) / F.meses) }];
      return _u.apply(this, xs);
    };
  } catch (e) { eng(e); }

  /* janela: escolha Mensal / Plano Fidelidade */
  const CSS = `.pf23{display:flex;gap:8px;margin:0 0 12px;flex-wrap:wrap}.pf23 button{flex:1;min-width:200px;display:flex;align-items:center;gap:10px;text-align:left;border:1.5px solid var(--line);background:var(--card);border-radius:12px;padding:10px 12px;color:var(--txt)}
.pf23 button .i{flex:none;color:var(--mut)}.pf23 button b{display:block;font-size:14px}.pf23 button small{display:block;color:var(--mut);font-size:12px;margin-top:1px}
.pf23 button[aria-pressed="true"]{border-color:var(--pri);background:var(--pri-s)}.pf23 button[aria-pressed="true"] .i{color:var(--pri)}.pf23 button:disabled{opacity:.55;cursor:not-allowed}
.pf23-h{margin:-4px 0 10px;font-size:12.5px;color:var(--mut)}.pp-r .pf23-eco b{color:var(--ok)}.pp-r .pf23-de{display:block;font-size:11.5px;color:var(--mut);text-decoration:line-through;text-transform:none;letter-spacing:0}`;
  function css() { if ($q('#pf23-css')) return; const s = D.createElement('style'); s.id = 'pf23-css'; s.textContent = CSS; D.head.appendChild(s); }

  const _p = proposta;
  proposta = function (i) {
    F.on = false; F.aberta = true;
    const r = _p.apply(this, arguments);
    setTimeout(() => {
      try {
        const sel = $q('#pp-p'); if (!sel || sel.dataset.pf23) return; sel.dataset.pf23 = '1'; css();
        const m = sel.closest('.mbox, .modal, [role="dialog"]') || D;
        const t = (() => { try { return i && typeof tenantDe === 'function' ? tenantDe(i) : null; } catch (e) { return null; } })(), ja = fidAtiva(t);
        const caixa = D.createElement('div'); caixa.className = 'pf23'; caixa.setAttribute('role', 'group'); caixa.setAttribute('aria-label', 'Tipo de contrato');
        caixa.innerHTML = `<button type="button" data-pf23="mensal" aria-pressed="true">${SVG(IC.cal)}<span><b>Mensal</b><small>Preço normal, período e desconto à escolha</small></span></button>
          <button type="button" data-pf23="fid" aria-pressed="false" ${ja ? 'disabled' : ''}>${SVG(IC.sel)}<span><b>Plano Fidelidade</b><small>${ja ? 'Este cliente já está no Plano Fidelidade' : `${F.meses} meses com o preço menor, sem desconto extra`}</small></span></button>`;
        const linha = sel.closest('.row'); linha.parentNode.insertBefore(caixa, linha);
        const hint = D.createElement('p'); hint.className = 'pf23-h'; hint.hidden = true; linha.parentNode.insertBefore(hint, linha);
        const per = $q('#pp-m'), desc = $q('#pp-d'), rs = $q('#pp-rs'), res = $q('#pp-r');
        const rotulosOrig = [...sel.options].map(o => o.textContent);
        let descAntes = desc ? desc.value : '0', perAntes = per ? per.value : '1', descDis = desc ? desc.disabled : false;
        const pinta = () => {
          [...caixa.querySelectorAll('button')].forEach(b => b.setAttribute('aria-pressed', String((b.dataset.pf23 === 'fid') === F.on)));
          [...sel.options].forEach((o, k) => { const pr = F.planos[o.value]; o.textContent = F.on && pr ? `${NOMES[o.value]} · ${brlF(pr[1])}/mês (de ${brlF(pr[0])})` : rotulosOrig[k]; if (o.value === 'rs') o.disabled = F.on; });
          hint.hidden = !F.on; hint.textContent = `Fidelidade de ${F.meses} meses: o cliente adere e assina no NEXUM PAY. O preço já tem desconto, então a proposta sai sem desconto extra. O Recrutamento e Seleção fica no preço normal.`;
          if (per) { if (F.on) { if (![...per.options].some(o => o.value === String(F.meses))) per.add(new Option(`${F.meses} meses`, String(F.meses))); per.value = String(F.meses); per.disabled = true; } else { per.disabled = false; per.value = perAntes; } }
          if (desc) { if (F.on) { desc.value = '0'; desc.disabled = true; } else { desc.value = descAntes; desc.disabled = descDis; } }
          const lab = $q('label[for="pp-d"]'), dh = desc && desc.closest('.fld') && desc.closest('.fld').querySelector('.cp21-h');
          if (lab) { if (!lab.dataset.pf23) lab.dataset.pf23 = lab.textContent; lab.textContent = F.on ? 'Desconto' : lab.dataset.pf23; }
          if (dh) { if (!dh.dataset.pf23) dh.dataset.pf23 = dh.textContent; dh.textContent = F.on ? 'No Plano Fidelidade o preço já tem desconto.' : dh.dataset.pf23; }
          (per || sel).dispatchEvent(new Event('input', { bubbles: true }));
        };
        const resumo = () => {
          if (!F.on || !res) return;
          const k = sel.value, pr = F.planos[k]; if (!pr) return;
          const mensalFiel = pr[1] + (rs && rs.checked ? (typeof PRECO_RS !== 'undefined' ? PRECO_RS : 289) : 0), cheioM = pr[0] + (rs && rs.checked ? (typeof PRECO_RS !== 'undefined' ? PRECO_RS : 289) : 0);
          res.innerHTML = `<div><span>Mensal na fidelidade</span><b>${brlF(mensalFiel)}</b><span class="pf23-de">${brlF(cheioM)} no mensal</span></div><div><span>${F.meses} meses</span><b>${brlF(mensalFiel * F.meses)}</b></div><div class="pf23-eco"><span>Economia</span><b>${brlF((pr[0] - pr[1]) * F.meses)}</b></div><div class="tt"><span>Total</span><b>${brlF(mensalFiel * F.meses)}</b></div>`;
        };
        [sel, per, desc, rs].filter(Boolean).forEach(x => x.addEventListener('input', () => setTimeout(resumo, 0)));
        if (rs) rs.addEventListener('change', () => setTimeout(resumo, 0));
        caixa.addEventListener('click', e => {
          const b = e.target.closest('[data-pf23]'); if (!b || b.disabled) return;
          const quer = b.dataset.pf23 === 'fid'; if (quer === F.on) return;
          if (quer) { if (sel.value === 'rs') sel.value = (t && PADRAO.planos[t.plano]) ? t.plano : 'profissional'; descAntes = desc ? desc.value : '0'; perAntes = per ? per.value : '1'; descDis = desc ? desc.disabled : false; }
          F.on = quer; pinta();
        });
        carregar().then(() => { if (F.on) pinta(); else caixa.querySelector('[data-pf23="fid"] small').textContent = ja ? 'Este cliente já está no Plano Fidelidade' : `${F.meses} meses com o preço menor, sem desconto extra`; });
        // fecha: volta ao normal
        const obs = new MutationObserver(() => { if (!D.body.contains(sel)) { F.aberta = false; F.on = false; obs.disconnect(); } });
        obs.observe(D.body, { childList: true, subtree: true });
        void m;
      } catch (e) { eng(e); }
    }, 0);
    return r;
  };
  window.CRM_PROPFID = { estado: F, calcFid };
})();
