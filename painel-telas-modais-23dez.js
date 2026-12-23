/* =====================================================================
   Painel do Dono · telas e janelas no padrão alto + metas só no NEX dono (23/12/2026)
   Pedido dela: "arrume todos esses modais e pq tem metas no painel do dono e somente
   no nex dono" e "o nex dono cria as metas e as regras".
   1) Telas no mesmo visual das outras (faixa azul-marinho com fio dourado):
      - Empresas, Implantação e NPS: as abas entram na faixa (antes ficavam soltas em
        cima e apareciam cortadas ao rolar);
      - Cupons: faixa com os números (criados, ativos, usos, pausados ou vencidos);
      - Oportunidades de upgrade: a faixa volta para o topo da tela (ficava no meio,
        abaixo das Propostas automáticas);
      - Equipe da NEXUM: faixa igual às outras telas, com os números e Adicionar pessoa.
   2) Janelas (Renovar, Novo cupom, Adicionar pessoa e as outras janelas destas telas):
      cabeçalho azul-marinho com ícone, campos maiores, opções em cartões e rodapé claro.
      A janela Detalhes da empresa já tinha visual próprio e continua igual.
   3) Metas: saem do Painel do Dono. "Metas da equipe" (NEX) e "Metas e ranking" agora
      ficam no NEX dono (Metas de vendas e atendimento, Meta comercial e ranking). No
      menu fica um atalho "NEX dono: metas e regras". Nenhum dado é apagado.
   Só aparência e menu: nenhum cálculo, cobrança, regra do Firestore ou servidor muda; os
   botões e campos são os mesmos, com os mesmos comandos.
   Para voltar: tirar a linha <script src="painel-telas-modais-23dez.js"> do index.html.
   ===================================================================== */
(function () {
  'use strict';
  if (window.__pt23 || typeof go !== 'function' || typeof A === 'undefined') return;
  window.__pt23 = true;
  const D = document, NEXD = 'nex-dono.html';
  const q = (s, r) => (r || D).querySelector(s), qa = (s, r) => Array.from((r || D).querySelectorAll(s));
  const E = (v) => String(v == null ? '' : v).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const eng = (e) => { try { self.__eng && __eng(e); } catch (x) { } };
  const SVGP = {
    alvo: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
    trofeu: '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/>',
    externo: '<path d="M14 4h6v6M20 4l-9 9"/><path d="M19 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h5"/>',
    cupom: '<path d="M3 9V6a1 1 0 0 1 1-1h16a1 1 0 0 1 1 1v3a3 3 0 0 0 0 6v3a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-3a3 3 0 0 0 0-6z"/><path d="M9 9h.01M15 15h.01M15 9l-6 6"/>',
    pessoas: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>',
    renovar: '<path d="M21 12a9 9 0 1 1-3-6.7L21 8M21 3v5h-5"/>',
    dinheiro: '<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6 12h.01M18 12h.01"/>',
    predio: '<path d="M3 21h18M5 21V7l7-4 7 4v14M9 9h1M14 9h1M9 13h1M14 13h1M10 21v-4h4v4"/>',
    lapis: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
    alerta: '<path d="M12 3 2 21h20L12 3Z"/><path d="M12 10v5M12 18h.01"/>',
    doc: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5Z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>',
    seta: '<path d="M12 19V5M5 12l7-7 7 7"/>', carta: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
    chave: '<circle cx="8" cy="15" r="4"/><path d="m11 12 9-9M17 6l3 3M14 9l2 2"/>', lista: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
    calendario: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>', estrela: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9Z"/>',
    ok: '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>', pausa: '<circle cx="12" cy="12" r="9"/><path d="M10 9v6M14 9v6"/>'
  };
  const sv = (k, t) => `<svg viewBox="0 0 24 24" width="${t || 18}" height="${t || 18}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${SVGP[k] || SVGP.lista}</svg>`;

  /* ================= 3) menu: metas só no NEX dono ================= */
  try {
    ['nexm', 'metas'].forEach((k) => { const i = NAV.findIndex((n) => n[0] === k); if (i >= 0) NAV.splice(i, 1); });
    MENU_GRUPOS.forEach((g) => { g[1] = g[1].filter((k) => k !== 'nexm' && k !== 'metas'); });
    let g = MENU_GRUPOS.find((x) => x[0] === 'NEX (EQUIPE)');
    if (!g) { g = ['NEX (EQUIPE)', []]; MENU_GRUPOS.splice(1, 0, g); }
    if (!g[1].includes('nexdono')) g[1].unshift('nexdono');
    if (!NAV.some((n) => n[0] === 'nexdono')) { const j = NAV.findIndex((n) => n[0] === 'gest'); NAV.splice(j >= 0 ? j : NAV.length, 0, ['nexdono', 'NEX dono: metas e regras']); }
    ICO.nexdono = SVGP.alvo;
  } catch (e) { eng(e); }
  try { if (A.user && D.querySelector('.side .nav button[data-v="nexm"], .side .nav button[data-v="metas"]')) renderApp(); } catch (e) { eng(e); }

  const abrirNexDono = (tela) => { try { window.open(NEXD + (tela ? '#' + tela : ''), '_blank', 'noopener'); } catch (e) { location.href = NEXD; } };
  /* o atalho abre o NEX dono numa aba nova; as telas antigas mostram onde as metas estão agora */
  { const _goPt = go; go = function (v) {
    if (v === 'nexdono') { abrirNexDono('metaseq'); return; }
    if (v === 'nexm' || v === 'metas') { telaMudou(v); return; }
    return _goPt.apply(this, arguments);
  }; }
  function telaMudou(v) {
    A.view = v; try { $$('.side .nav button[data-v]').forEach((b) => b.classList.remove('on')); $('#side').classList.remove('open'); } catch (e) { }
    const t = q('#t-view'); if (t) t.textContent = v === 'metas' ? 'Metas e ranking' : 'Metas da equipe';
    const el = q('#view'); if (!el) return;
    const tela = v === 'metas' ? 'comercial' : 'metaseq', nome = v === 'metas' ? 'Meta comercial e ranking' : 'Metas de vendas e atendimento';
    el.innerHTML = `<section class="pt23-mov"><div class="pt23-eye"><i></i><span>NEX · metas e regras</span></div><span class="pt23-ic">${sv(v === 'metas' ? 'trofeu' : 'alvo', 26)}</span>
      <h2>As metas agora ficam no NEX dono</h2><p>Metas, regras de pagamento, comissões e ranking da equipe são criados num lugar só: o NEX dono. Esta tela está lá como <b>${E(nome)}</b>, com os mesmos números e os mesmos botões. Nada foi apagado.</p>
      <div class="pt23-acts"><button class="btn" id="pt23-ab">${sv('externo', 16)}Abrir no NEX dono</button></div></section>`;
    q('#pt23-ab', el).onclick = () => abrirNexDono(tela);
    try { q('.content').scrollTop = 0; } catch (e) { }
  }

  /* Equipe da NEXUM: o atalho "Metas do mês" vai para o NEX dono */
  if (typeof vEquipeNx === 'function') {
    const _vq = vEquipeNx;
    vEquipeNx = async function (el) {
      const r = await _vq.apply(this, arguments);
      try {
        const b = q('#eq-mt', el);
        if (b) { b.textContent = 'Metas e regras'; b.onclick = () => abrirNexDono('metaseq'); }
        qa('.hint, .eqn-t span', el).forEach((s) => { if (/Metas do mês" \(aqui no Painel\)/.test(s.innerHTML)) s.innerHTML = s.innerHTML.replace(/Em "Metas do mês" \(aqui no Painel\) você coloca a meta de cada um\./, 'As metas e as regras de cada um você cria no NEX dono.'); });
        qa('b', el).forEach((t) => { if (t.textContent === 'NEX: metas e comissões da equipe') t.textContent = 'NEX: app da equipe, metas e regras'; });
      } catch (e) { eng(e); }
      return r;
    };
    try { window.vEquipeNx = vEquipeNx; } catch (e) { }
  }

  /* ================= 1) telas no visual alto ================= */
  const X = window.APD22;
  const CSS = `
/* aviso das telas que foram para o NEX dono */
.pt23-mov{position:relative;overflow:hidden;border-radius:20px;padding:30px 30px 28px;color:#fff;max-width:760px;margin:24px auto;text-align:center;isolation:isolate;
  background:radial-gradient(120% 140% at 100% 0%,rgba(46,147,255,.30) 0%,rgba(46,147,255,0) 46%),linear-gradient(135deg,#071230 0%,#0C1D45 45%,#123073 100%);box-shadow:0 18px 40px -22px rgba(7,18,48,.65)}
.pt23-mov::after{content:"";position:absolute;left:26px;right:26px;top:0;height:1px;background:linear-gradient(90deg,transparent,rgba(201,164,92,.85),transparent)}
.pt23-eye{display:flex;justify-content:center;align-items:center;gap:10px;font-size:11.5px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:#E6CF9E}.pt23-eye i{width:6px;height:6px;border-radius:50%;background:#C9A45C;box-shadow:0 0 0 4px rgba(201,164,92,.18)}
.pt23-ic{display:grid;place-items:center;width:58px;height:58px;border-radius:16px;margin:18px auto 14px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.14);color:#E6CF9E}
.pt23-mov h2{color:#fff;margin:0 0 8px;font-size:22px;letter-spacing:-.02em}.pt23-mov p{margin:0 auto;color:rgba(235,241,255,.82);font-size:14px;line-height:1.6;max-width:560px}.pt23-mov p b{color:#fff}
.pt23-acts{margin-top:20px;display:flex;justify-content:center}.pt23-mov .btn{background:#fff!important;color:#0A1733!important;border:0!important;min-height:44px;border-radius:12px;display:inline-flex;gap:8px;align-items:center;padding:10px 20px;font-weight:650}

/* abas dentro da faixa (Empresas, Implantação, NPS) */
#view.apd22 .apd-hero>.tabs{margin:0 0 16px!important;background:rgba(255,255,255,.06)!important;border:1px solid rgba(255,255,255,.14)!important;box-shadow:none!important}
#view.apd22 .apd-hero>.tabs button{color:rgba(225,234,252,.78)!important}
#view.apd22 .apd-hero>.tabs button:hover{background:rgba(255,255,255,.08)!important;color:#fff!important}
#view.apd22 .apd-hero>.tabs button.on{background:#fff!important;color:#0A1733!important;box-shadow:0 6px 16px -8px rgba(0,0,0,.6)!important}
#view.apd22 .apd-hero>.apd-eye+.tabs{margin-top:4px!important}
/* cinco números numa linha só em tela larga (Empresas) */
@media (min-width:1560px){#view.apd22 .apd-hero .kpis:has(>.kpi:nth-child(5):last-child){grid-template-columns:repeat(5,minmax(0,1fr))!important}}
/* upgrade: o resumo vira um selo */
#view.apd22 .apd-hero #up36-p{display:inline-flex;align-items:center;gap:8px;margin:14px 0 0!important;padding:6px 12px;border-radius:99px;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.14);color:#fff!important;font-weight:600;font-size:13px}
#view.apd22 .apd-hero #up36-p b{color:#E6CF9E}
/* cupons */
#view.apd22[data-apd="cupons"] td code{display:inline-block;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:13.5px!important;font-weight:700;letter-spacing:.06em;padding:5px 10px;border-radius:9px;background:var(--pri-s);color:var(--pri-d,var(--pri));border:1px dashed rgba(26,92,255,.35)}
#view.apd22[data-apd="cupons"] td .btn.ghost{min-height:34px;border-radius:10px;padding:6px 12px;border:1px solid var(--line)!important;background:var(--card)!important}
#view.apd22[data-apd="cupons"] td .btn.ghost:hover{background:var(--hover)!important}
#view.apd22 .pt23-vz{display:flex;flex-direction:column;align-items:center;gap:10px;text-align:center;padding:34px 16px;color:var(--mut)}
#view.apd22 .pt23-vz .ic{width:52px;height:52px;border-radius:15px;display:grid;place-items:center;background:var(--pri-s);color:var(--pri)}
#view.apd22 .pt23-vz b{color:var(--txt);font-size:15px}
/* equipe */
#view.apd22[data-apd="equipe"] .eqn-at{margin-bottom:20px;gap:14px}
#view.apd22[data-apd="equipe"] .eqn-t{border-radius:18px;padding:18px 20px;box-shadow:var(--apd-sh)}
#view.apd22[data-apd="equipe"] .eqn-t .ic{width:42px;height:42px;border-radius:12px}
#view.apd22[data-apd="equipe"] .eqn-c{border-radius:18px;box-shadow:0 1px 2px rgba(10,23,51,.04)}
#view.apd22[data-apd="equipe"] .eqn-av{background:linear-gradient(135deg,#0F2557,#1D4ED8);border-radius:13px}
#view.apd22[data-apd="equipe"] .eqn-ac .btn{min-height:36px}
#view.apd22[data-apd="equipe"] .apd-hero #eq-n svg{color:inherit}

/* ================= 2) janelas ================= */
.modal.apdm:not(.pd-emp):not(.pdx){border:0;border-radius:20px;overflow:hidden;box-shadow:0 30px 70px -20px rgba(7,18,48,.55)}
.modal.apdm:not(.pd-emp):not(.pdx)>.modal-h{position:relative;gap:14px;padding:20px 24px;border:0;color:#fff;isolation:isolate;
  background:radial-gradient(120% 160% at 100% 0%,rgba(46,147,255,.32) 0%,rgba(46,147,255,0) 55%),linear-gradient(135deg,#071230 0%,#0C1D45 50%,#123073 100%)}
.modal.apdm:not(.pd-emp):not(.pdx)>.modal-h::after{content:"";position:absolute;left:24px;right:24px;bottom:0;height:1px;background:linear-gradient(90deg,transparent,rgba(201,164,92,.85),transparent)}
.modal.apdm>.modal-h .pt23-mi{flex:none;width:38px;height:38px;border-radius:11px;display:grid;place-items:center;background:rgba(255,255,255,.10);border:1px solid rgba(255,255,255,.16);color:#E6CF9E}
.modal.apdm:not(.pd-emp):not(.pdx)>.modal-h h3{color:#fff;font-size:18px;font-weight:700;letter-spacing:-.015em;flex:1;min-width:0}
.modal.apdm:not(.pd-emp):not(.pdx)>.modal-h .x{color:#fff;background:rgba(255,255,255,.10);border:1px solid rgba(255,255,255,.18);border-radius:10px;width:34px;height:34px;display:grid;place-items:center;font-size:20px;line-height:1}
.modal.apdm:not(.pd-emp):not(.pdx)>.modal-h .x:hover{background:rgba(255,255,255,.2)}
.modal.apdm:not(.pd-emp):not(.pdx)>.modal-b{padding:22px 24px}
.modal.apdm:not(.pd-emp):not(.pdx) .grid{gap:14px 16px}
.modal.apdm:not(.pd-emp):not(.pdx) .fld>label:not(.eqn-fo):not(.row),.modal.apdm:not(.pd-emp):not(.pdx) .lbl{font-size:12.5px;font-weight:650;color:var(--txt);opacity:.85;letter-spacing:.01em;margin-bottom:6px;display:block}
.modal.apdm:not(.pd-emp):not(.pdx) .inp{min-height:44px;border-radius:12px;border:1px solid var(--line);padding:9px 13px;transition:border-color .15s,box-shadow .15s}
.modal.apdm:not(.pd-emp):not(.pdx) textarea.inp{min-height:110px}
.modal.apdm:not(.pd-emp):not(.pdx) .inp:hover{border-color:#C9CEE0}
.modal.apdm:not(.pd-emp):not(.pdx) .inp:focus{outline:none;border-color:var(--pri);box-shadow:0 0 0 4px rgba(26,92,255,.14)}
.modal.apdm:not(.pd-emp):not(.pdx) .hint{font-size:12.5px}
/* caixas de marcar viram opções em cartão */
.modal.apdm:not(.pd-emp):not(.pdx) label.row:has(>input[type=checkbox]),.modal.apdm:not(.pd-emp):not(.pdx) label.row:has(>input[type=radio]){border:1px solid var(--line);border-radius:12px;padding:9px 12px;background:var(--card);cursor:pointer;transition:border-color .15s,background .15s;font-size:13.5px;font-weight:550;color:var(--txt)}
.modal.apdm:not(.pd-emp):not(.pdx) label.row:has(>input:checked){border-color:var(--pri);background:var(--pri-s)}
.modal.apdm:not(.pd-emp):not(.pdx) label.row>input[type=checkbox],.modal.apdm:not(.pd-emp):not(.pdx) label.row>input[type=radio]{width:17px;height:17px;accent-color:var(--pri)}
/* resumo (nova validade, valor de tabela...) */
.modal.apdm:not(.pd-emp):not(.pdx) .res{border:1px solid var(--line);border-radius:14px;background:var(--soft,var(--bg));overflow:hidden}
.modal.apdm:not(.pd-emp):not(.pdx) .res>div{padding:12px 16px}
.modal.apdm:not(.pd-emp):not(.pdx) .res>div+div{border-top:1px solid var(--line)}
.modal.apdm:not(.pd-emp):not(.pdx) .res b{font-size:15.5px;letter-spacing:-.01em}
.modal.apdm:not(.pd-emp):not(.pdx) p.note,.modal.apdm:not(.pd-emp):not(.pdx) .note{border-radius:12px}
/* rodapé */
.modal.apdm:not(.pd-emp):not(.pdx)>.modal-f{padding:14px 24px;background:var(--soft,var(--bg));border-top:1px solid var(--line);gap:10px}
.modal.apdm:not(.pd-emp):not(.pdx)>.modal-f .btn{min-height:44px;border-radius:12px;padding:10px 20px;font-weight:650}
.modal.apdm:not(.pd-emp):not(.pdx)>.modal-f .btn:not(.sec):not(.ghost):not(.danger){background:linear-gradient(180deg,#2B6BFF 0%,#1A5CFF 55%,#1450E6 100%);border-color:#1450E6;color:#fff;box-shadow:0 1px 0 rgba(255,255,255,.25) inset,0 8px 18px -10px rgba(26,92,255,.8)}
.modal.apdm:not(.pd-emp):not(.pdx)>.modal-f .btn.sec{background:var(--card)}
/* Adicionar pessoa: o cabeçalho já tem o ícone */
.modal.apdm .eqn-mh .ic{display:none}.modal.apdm .eqn-mh{padding:12px 14px;border-radius:12px;background:var(--pri-s);margin:0 0 18px}
.modal.apdm .eqn-mh p{color:var(--txt)}
html[data-theme="dark"] .modal.apdm:not(.pd-emp):not(.pdx) .inp:hover{border-color:#36507F}
@media (max-width:720px){.modal.apdm:not(.pd-emp):not(.pdx)>.modal-h{padding:16px 18px}.modal.apdm:not(.pd-emp):not(.pdx)>.modal-b{padding:18px}.modal.apdm:not(.pd-emp):not(.pdx)>.modal-f{padding:12px 18px}.pt23-mov{padding:24px 18px;margin:12px 0}}
`;
  const st = D.createElement('style'); st.id = 'pt23-css'; st.textContent = CSS; D.head.appendChild(st);

  if (X) {
    X.CFG.cupons = { olho: 'Financeiro', ic: 'cupom' };
    X.CFG.equipe = { olho: 'Plataforma', ic: 'pessoas' };
    X.LIG.add('cupons'); X.LIG.add('equipe');

    /* as abas sobem para dentro da faixa */
    const abasNaFaixa = (el, h) => {
      if (!h) return; const raiz = q(':scope > #v57', el) || el, tabs = q(':scope > .tabs', el) || q(':scope > .tabs', raiz);
      if (!tabs || q(':scope > .pt23-abas', h)) return;
      /* uma cópia das abas dentro da faixa (a tela redesenha a faixa sozinha); cada botão chama a mesma troca de aba */
      const c = tabs.cloneNode(true); c.classList.add('pt23-abas'); c.classList.remove('t57');
      qa('button', c).forEach((b, i) => { b.onclick = () => { const o = qa('button', tabs)[i]; if (o) o.click(); }; });
      const eye = q(':scope > .apd-eye', h); h.insertBefore(c, eye ? eye.nextSibling : h.firstChild);
      tabs.classList.add('apd-oculto');
    };
    const emb = (orig) => function (el, h) { if (orig) { try { orig(el, h); } catch (e) { eng(e); } } try { abasNaFaixa(el, h); } catch (e) { eng(e); } };
    X.POR_TELA.empresas = emb(X.POR_TELA.empresas);
    X.POR_TELA.impl = emb(X.POR_TELA.impl);
    X.POR_TELA.nps = emb(X.POR_TELA.nps);

    /* upgrade: a faixa volta para o topo (as Propostas automáticas entram depois, por cima) */
    const _up = X.POR_TELA.upgrade;
    X.POR_TELA.upgrade = function (el, h) {
      if (_up) { try { _up(el, h); } catch (e) { eng(e); } }
      const raiz = q(':scope > #v57', el) || el;
      if (h && raiz.firstElementChild !== h && h.parentElement === raiz) raiz.insertBefore(h, raiz.firstChild);
    };

    /* cupons: números contados da tabela já desenhada (nada é gravado) */
    X.POR_TELA.cupons = function (el, h) {
      const raiz = q(':scope > #v57', el) || el;
      const vazio = qa(':scope > section.panel > p.hint', raiz).find((p) => /Nenhum cupom/.test(p.textContent));
      if (vazio && !vazio.dataset.pt23) { vazio.dataset.pt23 = '1'; vazio.outerHTML = `<div class="pt23-vz"><span class="ic">${sv('cupom', 24)}</span><b>Nenhum cupom ainda</b><span>Crie um para campanhas, para os contadores parceiros ou para fechar uma venda. O cliente digita o código no site ou abre o link do cupom.</span></div>`; }
      if (!h || q('.kpis', h)) return;
      const linhas = qa('table tbody tr', raiz), st = linhas.map((tr) => (q('.pill', tr) || {}).textContent || '');
      const usos = linhas.reduce((s, tr) => { const c = tr.children[4]; return s + (c ? parseInt(c.textContent, 10) || 0 : 0); }, 0);
      const it = [[linhas.length, 'cupons criados'], [st.filter((s) => s === 'Ativo').length, 'ativos'], [usos, 'usos no total'], [st.filter((s) => s && s !== 'Ativo').length, 'pausados, vencidos ou esgotados']];
      const k = D.createElement('div'); k.className = 'kpis apd-calc';
      k.innerHTML = it.map(([a, b], i) => `<div class="kpi"><b${i === 3 && a ? ' style="color:var(--warn)"' : ''}>${E(a)}</b><span>${E(b)}</span></div>`).join('');
      h.appendChild(k); X.vestirKpis(k);
      qa('.kpi', k).forEach((kp, i) => { const ki = q('.apd-ki', kp); if (ki) ki.innerHTML = X.svg(X.I[['cupom', 'ok', 'grafico', 'relogio'][i]]); kp.classList.remove('t-ok', 't-warn', 't-gold', 't-bad'); const tom = ['t-gold', 't-ok', '', 't-warn'][i]; if (tom) kp.classList.add(tom); });
    };

    /* equipe: a faixa da equipe passa a ser igual às outras telas */
    X.POR_TELA.equipe = function (el) {
      const raiz = q(':scope > #v57', el) || el, eh = q(':scope > .eqn-hero', raiz);
      if (!eh || eh.classList.contains('apd-hero')) return;
      const tx = eh.firstElementChild, kp = q('.eqn-kp', eh), add = q('#eq-n', eh);
      eh.className = 'apd-hero'; eh.innerHTML = '';
      eh.insertAdjacentHTML('beforeend', `<div class="apd-eye"><i></i><span>Plataforma</span><span class="apd-eic">${X.svg(X.I.pessoas)}</span></div><div class="apd-top"><div class="apd-tx"></div><div class="apd-acts"></div></div>`);
      if (tx) { tx.removeAttribute('style'); q('.apd-tx', eh).appendChild(tx); }
      if (add) q('.apd-acts', eh).appendChild(add);
      if (kp) {
        const k = D.createElement('div'); k.className = 'kpis apd-calc';
        k.innerHTML = qa(':scope > div', kp).map((d, i) => `<div class="kpi"><b${i === 2 && (parseInt((q('b', d) || {}).textContent, 10) || 0) ? ' style="color:var(--warn)"' : ''}>${E((q('b', d) || {}).textContent)}</b><span>${E((q('span', d) || {}).textContent)}</span></div>`).join('');
        eh.appendChild(k); X.vestirKpis(k);
        qa('.kpi', k).forEach((x, i) => { const ki = q('.apd-ki', x); if (ki) ki.innerHTML = X.svg(X.I[['pessoas', 'ok', 'escudo'][i] || 'pessoas']); if (i === 1) x.classList.add('t-ok'); });
      }
    };
  }

  /* ================= 2) janelas: cabeçalho com ícone nas telas acima ================= */
  const TELAS_M = new Set(['empresas', 'impl', 'nps', 'cupons', 'upgrade', 'equipe', 'saude', 'falhas', 'x5x2', 'pag', 'asaas', 'nf', 'fid', 'npay', 'rst', 'novid', 'plat']);
  const iconeJanela = (t) => {
    const s = String(t || '').toLowerCase();
    return /renov|pagamento|registrar/.test(s) ? 'renovar' : /cupom/.test(s) ? 'cupom' : /pessoa|equipe|acesso/.test(s) ? 'pessoas' : /senha|chave/.test(s) ? 'chave' : /meta|ranking/.test(s) ? 'alvo'
      : /cobran|valor|pix|fatura|nota/.test(s) ? 'dinheiro' : /empresa|cliente/.test(s) ? 'predio' : /e-mail|mensagem|whatsapp/.test(s) ? 'carta' : /editar|publica/.test(s) ? 'lapis'
      : /excluir|remover|cancel|bloque|confirmar/.test(s) ? 'alerta' : /contrato|termo|document/.test(s) ? 'doc' : /upgrade|proposta|plano/.test(s) ? 'seta' : /reuni|agend|data/.test(s) ? 'calendario' : /nps|avalia/.test(s) ? 'estrela' : 'lista';
  };
  if (typeof modal === 'function') {
    const _modalPt = modal;
    modal = function (titulo) {
      const m = _modalPt.apply(this, arguments);
      try {
        const v = A.view;
        if (m && TELAS_M.has(v) && !/[?&]visual=antigo\b/.test(location.search) && !m.classList.contains('pd-emp') && !m.classList.contains('pdx')) {
          m.classList.add('apdm');
          const h = q(':scope > .modal-h', m), h3 = h && q('h3', h);
          if (h && h3 && !q('.pt23-mi', h)) { const i = D.createElement('span'); i.className = 'pt23-mi'; i.innerHTML = sv(iconeJanela(titulo), 19); h.insertBefore(i, h3); }
        }
      } catch (e) { eng(e); }
      return m;
    };
    try { window.modal = modal; } catch (e) { }
  }
})();
