/* =====================================================================
   NEX dono · metas que estavam no Painel do Dono (23/12/2026)
   Pedido dela: as metas e as regras ficam só no NEX dono. Duas telas novas em METAS:
   - "Metas de vendas e atendimento": a meta do mês de cada pessoa (vendas de planos,
     vagas preenchidas, atendimentos com nota mínima), as metas extras (avaliações no
     CRM, valor vendido, vendas do Recrutamento, retornos e meta livre), as comissões
     do mês com "Marcar como paga" e as vagas preenchidas sem responsável.
     É a mesma tela que estava no Painel (NEX > Metas da equipe), com as mesmas contas:
     o mesmo conector (/api/nex/painel e /api/nex/acao) e a mesma coleção nexMetas.
   - "Meta comercial e ranking": a meta de vendas novas do mês, o ranking comercial e a
     comissão da equipe sobre as vendas novas (só mostrada, como no Painel). Lê
     cobrancas e pagamentos e grava a meta em plataforma/metasVendas, como no Painel.
   Nada muda nas regras do Firestore nem no servidor: é a mesma proprietária, as mesmas
   rotas e as mesmas coleções.
   Para voltar: tirar a linha <script src="nex-dono-metas-painel-23dez.js"> do nex-dono.html
   (e o atalho do Painel, em painel-telas-modais-23dez.js).
   ===================================================================== */
(function () {
  'use strict';
  if (typeof VIEWS === 'undefined' || typeof MENU === 'undefined' || typeof D === 'undefined' || window.__nxdMetas23) return;
  window.__nxdMetas23 = true;

  SV.trofeu = SV.trofeu || '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4z"/><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/>';
  SV.grafico = SV.grafico || '<path d="M3 3v18h18"/><path d="m7 15 4-4 3 3 5-6"/>';
  SV.pessoas = '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6M16 4.5a3.5 3.5 0 0 1 0 7M21.5 20c0-2.6-1.4-4.6-3.6-5.5"/>';
  SV.renov = '<path d="M21 12a9 9 0 1 1-3-6.7L21 8M21 3v5h-5"/>';
  SV.copiar = '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1"/>';

  /* ---------- menu: as duas telas logo depois de Metas do mês ---------- */
  const gM = MENU.find(g => g[0] === 'METAS');
  if (gM) {
    const i = gM[1].findIndex(x => x[0] === 'metas');
    const novos = [['metaseq', 'Metas de vendas e atendimento', 'alvo'], ['comercial', 'Meta comercial e ranking', 'trofeu']].filter(n => !gM[1].some(x => x[0] === n[0]));
    gM[1].splice(i >= 0 ? i + 1 : gM[1].length, 0, ...novos);
  }
  /* atalho do Painel do Dono: nex-dono.html#metaseq ou #comercial abre direto a tela */
  try { const h = String(location.hash || '').replace('#', ''); if (h === 'metaseq' || h === 'comercial') D.view = h; } catch (e) { }

  /* Metas do mês (por produto): o texto apontava para o Painel do Dono */
  const _vm = VIEWS.metas;
  if (_vm) VIEWS.metas = function (el) {
    const r = _vm.apply(this, arguments);
    try { const ts = $('#ts'); if (ts) ts.innerHTML = ts.innerHTML.replace('continuam no Painel do Dono', 'ficam em Metas de vendas e atendimento'); $$('.un', el).forEach(p => { if (/metas extras do Painel/.test(p.textContent)) p.textContent = p.textContent.replace('metas extras do Painel', 'metas extras de Metas de vendas e atendimento'); }); } catch (e) { }
    return r;
  };

  /* ---------- conector (o mesmo do Painel e das Regras de pagamento) ---------- */
  const R = { url: '' };
  async function conectorUrl() {
    if (R.url) return R.url;
    let u = '';
    try { const s = await FB.db.doc('plataforma/publico').get(); u = (s.exists && s.data().asaasUrl) || ''; } catch (e) { }
    if (!u) try { const s = await FB.db.doc('plataforma/asaas').get(); u = (s.exists && s.data().conector) || ''; } catch (e) { }
    R.url = String(u || '').replace(/\/+$/, ''); return R.url;
  }
  async function api(rota, body) {
    const u = await conectorUrl(); if (!u) throw new Error('O conector do Asaas ainda não foi configurado no Painel do Dono.');
    const tk = await FB.auth.currentUser.getIdToken(); let r;
    try { r = await fetch(u + rota, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + tk }, body: JSON.stringify(body || {}) }); } catch (e) { throw new Error('Sem conexão com o conector. Confira a internet.'); }
    const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.erro || 'Erro ' + r.status); return j;
  }

  const css = document.createElement('style');
  css.textContent = `.nxm-p{border:1px solid var(--line,#E3E7F1);border-radius:16px;padding:16px;margin-top:12px;background:var(--card,#fff)}
  .nxm-h{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:10px}.nxm-h b{font-size:15.5px}.nxm-av{width:34px;height:34px;border-radius:50%;display:grid;place-items:center;color:#fff;font-weight:700;font-size:13px;background:#1A5CFF;flex:none}
  .nxm-t{width:100%;border-collapse:collapse}.nxm-t th{font-size:11.5px;font-weight:600;color:var(--mut,#667085);text-align:left;padding:6px 8px;border-bottom:1px solid var(--line,#E3E7F1);white-space:nowrap}
  .nxm-t td{padding:7px 8px;border-bottom:1px solid var(--line2,#F0F2F7);vertical-align:middle;font-size:13.5px}.nxm-t tr:last-child td{border-bottom:0}.nxm-t .inp{width:96px;padding:6px 8px}.nxm-t .inp.w{width:170px}
  .nxm-bar{display:flex;align-items:center;gap:8px;min-width:120px}.nxm-bar i{flex:1;height:7px;border-radius:9px;background:#EEF1F6;overflow:hidden;display:block}.nxm-bar s{display:block;height:100%;border-radius:9px;background:#1A5CFF}.nxm-bar b{font-size:12px;min-width:36px;text-align:right}
  .nxm-tp{font-size:11.5px;color:var(--mut,#667085)}.nxm-x{border:0;background:none;color:var(--mut,#667085);cursor:pointer;padding:4px;border-radius:8px}.nxm-x:hover{background:#FEE4E2;color:#B42318}
  .nxm-add{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-top:10px}.nxm-ok{position:sticky;bottom:0;z-index:5;background:var(--card,#fff);border-top:1px solid var(--line,#E3E7F1);margin:14px -16px -16px;padding:12px 16px;border-radius:0 0 16px 16px;display:flex;gap:10px;align-items:center;flex-wrap:wrap}
  .nxm-sc{overflow-x:auto}.nxm-hero{background:linear-gradient(125deg,#071431,#0E2361 55%,#1A4BD6);color:#fff;border-radius:18px;padding:18px 20px;display:flex;gap:16px;align-items:center;flex-wrap:wrap;margin-bottom:14px}
  .nxm-hero h2{margin:0 0 4px;color:#fff}.nxm-hero p{margin:0;color:#C9D6F2;font-size:13.5px;max-width:640px}.nxm-hero .btn.sec{background:rgba(255,255,255,.12);color:#fff;border-color:rgba(255,255,255,.25)}
  .nxm-mes{display:flex;align-items:center;gap:6px;flex:none}.nxm-mes>label{font-size:12px;font-weight:600;color:#C9D6F2;margin-right:2px}
  .nxm-mes select{appearance:none;-webkit-appearance:none;min-width:168px;min-height:38px;padding:7px 30px 7px 12px;border-radius:10px;border:1px solid rgba(255,255,255,.3);background:rgba(255,255,255,.12) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%23fff' stroke-width='2.4' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E") no-repeat right 10px center;color:#fff;font:inherit;font-size:13.5px;font-weight:600;cursor:pointer}
  .nxm-mes select:hover{border-color:rgba(255,255,255,.5)}.nxm-mes select:focus-visible{outline:2px solid #fff;outline-offset:2px}.nxm-mes option{color:#101828;background:#fff}
  .nxm-mes button{width:34px;height:38px;display:grid;place-items:center;border-radius:10px;border:1px solid rgba(255,255,255,.25);background:rgba(255,255,255,.12);color:#fff;cursor:pointer;padding:0}
  .nxm-mes button:hover:not(:disabled){background:rgba(255,255,255,.22)}.nxm-mes button:disabled{opacity:.35;cursor:default}.nxm-mes button svg{width:16px;height:16px}
  .nxm-rg{border:1px solid var(--line,#E3E7F1);border-radius:18px;background:var(--card,#fff);margin-top:16px;overflow:hidden;box-shadow:0 1px 2px rgba(16,24,40,.04)}
  .nxm-rg-h{display:flex;gap:14px;align-items:flex-start;padding:20px 22px 16px;border-bottom:1px solid var(--line,#E3E7F1);flex-wrap:wrap}
  .nxm-rg-h h2{margin:0 0 3px;font-size:17px}.nxm-rg-h p{margin:0;color:var(--mut,#667085);font-size:13.5px;max-width:620px}
  .nxm-ic{width:40px;height:40px;border-radius:12px;display:grid;place-items:center;flex:none;background:#EEF3FF;color:#1A5CFF}.nxm-ic svg{width:20px;height:20px}
  .nxm-rg-b{padding:18px 22px;display:grid;gap:14px}
  .nxm-base{display:flex;gap:12px;align-items:center;padding:12px 14px;border-radius:14px;background:#F6F8FC;border:1px solid var(--line,#E3E7F1);font-size:13.5px;flex-wrap:wrap}
  .nxm-base b{font-size:15px}.nxm-base .nxm-ic{width:34px;height:34px;border-radius:10px;background:#E7F8EF;color:#0E9F5B}.nxm-base .nxm-ic svg{width:18px;height:18px}
  .nxm-g{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}@media(max-width:1100px){.nxm-g{grid-template-columns:1fr 1fr}}@media(max-width:720px){.nxm-g{grid-template-columns:1fr}}
  .nxm-c{border:1px solid var(--line,#E3E7F1);border-radius:16px;padding:16px;display:flex;flex-direction:column;gap:12px;transition:border-color .15s,box-shadow .15s}.nxm-c:focus-within{border-color:#1A5CFF;box-shadow:0 0 0 3px rgba(26,92,255,.10)}
  .nxm-c-h{display:flex;gap:10px;align-items:center}.nxm-c-h b{font-size:14.5px;display:block}.nxm-c-h span{font-size:12px;color:var(--mut,#667085)}.nxm-c .nxm-ic{width:34px;height:34px;border-radius:10px}.nxm-c .nxm-ic svg{width:18px;height:18px}
  .nxm-f label{display:block;font-size:12.5px;font-weight:600;color:var(--txt,#344054);margin-bottom:5px}
  .nxm-af{display:flex;align-items:stretch;border:1px solid var(--line,#D0D5DD);border-radius:10px;overflow:hidden;background:#fff;transition:border-color .15s}.nxm-af:focus-within{border-color:#1A5CFF}
  .nxm-af span{display:grid;place-items:center;padding:0 11px;background:#F6F8FC;color:var(--mut,#667085);font-size:13px;font-weight:600;white-space:nowrap}
  .nxm-af input{flex:1;min-width:0;border:0;outline:0;padding:9px 11px;font:inherit;font-size:14.5px;font-weight:600;background:transparent;color:var(--ink,#101828)}
  .nxm-pt{display:grid;grid-template-columns:1fr 108px;gap:8px;align-items:center;font-size:13.5px}.nxm-pt+.nxm-pt{border-top:1px dashed var(--line,#E3E7F1);padding-top:8px;margin-top:8px}
  .nxm-c small{font-size:12px;color:var(--mut,#667085);line-height:1.45;margin-top:auto}
  .nxm-sw{display:flex;gap:14px;align-items:flex-start;padding:14px 16px;border:1px solid var(--line,#E3E7F1);border-radius:14px;cursor:pointer;position:relative}
  .nxm-sw input{position:absolute;opacity:0;width:1px;height:1px}.nxm-sw i{flex:none;width:42px;height:24px;border-radius:99px;background:#D0D5DD;position:relative;transition:background .18s;margin-top:1px}
  .nxm-sw i:after{content:"";position:absolute;top:3px;left:3px;width:18px;height:18px;border-radius:50%;background:#fff;box-shadow:0 1px 2px rgba(0,0,0,.2);transition:transform .18s}
  .nxm-sw input:checked+i{background:#1A5CFF}.nxm-sw input:checked+i:after{transform:translateX(18px)}.nxm-sw input:focus-visible+i{outline:2px solid #1A5CFF;outline-offset:2px}
  .nxm-sw b{display:block;font-size:14px}.nxm-sw span{font-size:12.5px;color:var(--mut,#667085)}
  .nxm-ex{display:flex;gap:12px;align-items:flex-start;padding:12px 14px;border-radius:14px;background:#F5F3FF;color:#3B2A7A;font-size:13.5px;line-height:1.5}.nxm-ex .nxm-ic{width:30px;height:30px;border-radius:9px;background:#fff;color:#7A5AF8}.nxm-ex .nxm-ic svg{width:16px;height:16px}
  .nxm-rg-f{display:flex;gap:10px;align-items:center;flex-wrap:wrap;padding:14px 22px;border-top:1px solid var(--line,#E3E7F1);background:#FAFBFD}.nxm-st{flex:1;font-size:13px;color:var(--mut,#667085);display:flex;align-items:center;gap:8px}
  .nxm-st i{width:8px;height:8px;border-radius:50%;background:#98A2B3}.nxm-st.mud i{background:#E08A00}.nxm-st.mud{color:#B54708;font-weight:600}
  .mq-hero{position:relative;overflow:hidden;border-radius:20px;padding:22px 24px;margin-bottom:16px;color:#fff;isolation:isolate;
    background:radial-gradient(120% 140% at 100% 0%,rgba(46,147,255,.30) 0%,rgba(46,147,255,0) 46%),linear-gradient(135deg,#071230 0%,#0C1D45 45%,#123073 100%);box-shadow:0 18px 40px -22px rgba(7,18,48,.65)}
  .mq-hero::after{content:"";position:absolute;left:24px;right:24px;top:0;height:1px;background:linear-gradient(90deg,transparent,rgba(201,164,92,.85),transparent)}
  .mq-eye{display:flex;align-items:center;gap:10px;margin:0 0 8px;font-size:11.5px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:#E6CF9E}.mq-eye i{width:6px;height:6px;border-radius:50%;background:#C9A45C;box-shadow:0 0 0 4px rgba(201,164,92,.18)}
  .mq-top{display:flex;gap:16px;align-items:flex-start;flex-wrap:wrap}.mq-top h2{margin:0 0 6px;font-size:21px;color:#fff;letter-spacing:-.02em}.mq-top p{margin:0;color:rgba(235,241,255,.8);font-size:13.5px;line-height:1.55;max-width:720px}
  .mq-top .tx{flex:1;min-width:240px}.mq-acts{display:flex;gap:8px;flex-wrap:wrap}.mq-hero .btn{background:#fff;color:#0A1733}.mq-hero .btn.sec{background:rgba(255,255,255,.08);color:#fff;border:1px solid rgba(255,255,255,.22)}
  .mq-k{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:12px;margin-top:18px}
  .mq-k>div{display:flex;gap:12px;align-items:center;padding:14px 16px;border-radius:14px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.10);min-width:0}
  .mq-k .ic{flex:none;width:40px;height:40px;border-radius:12px;display:grid;place-items:center;background:rgba(255,255,255,.10);color:#BFD5FF}.mq-k .ic svg{width:20px;height:20px}
  .mq-k .ic.ok{background:rgba(59,212,140,.16);color:#7BE7B5}.mq-k .ic.wa{background:rgba(242,179,74,.16);color:#F6CC7E}.mq-k .ic.ou{background:rgba(201,164,92,.18);color:#E6CF9E}
  .mq-k b{display:block;font-size:21px;line-height:1.15;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.mq-k b small{font-size:13px;font-weight:600;color:rgba(214,226,250,.72)}
  .mq-k span{display:block;font-size:11.5px;font-weight:600;letter-spacing:.03em;text-transform:uppercase;color:rgba(214,226,250,.72);margin-top:3px}
  .mq-k .mq-g{flex-direction:column;align-items:stretch;gap:6px}.mq-g em{font-style:normal;font-size:12.5px;color:rgba(214,226,250,.8)}
  .mq-br{height:8px;border-radius:99px;background:rgba(255,255,255,.12);position:relative;overflow:visible}.mq-br i{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,#C9A45C,#E6CF9E)}.mq-br u{position:absolute;top:-3px;width:2px;height:14px;background:#fff;opacity:.85}
  .mq-hero .wa b{color:#F8D595}
  .mq-pod{display:flex;gap:10px;align-items:flex-end;justify-content:center;margin:4px 0 16px}.mq-pod div{flex:0 1 160px;text-align:center;border-radius:14px 14px 0 0;padding:12px 8px;background:#F6F8FC;border:1px solid var(--line)}.mq-pod div.p1{background:linear-gradient(180deg,#FBF3E2,#F6F8FC);border-color:#E9D7AE}
  .mq-pod b{display:block;font-size:15px}.mq-pod span{font-size:12.5px;color:var(--muted)}
  .mq-lst{list-style:none;margin:0;padding:0}.mq-lst li{display:flex;gap:12px;align-items:center;padding:11px 4px;border-top:1px solid var(--line)}.mq-lst li:first-child{border-top:0}.mq-lst .t{flex:1;min-width:0}.mq-lst .t div:last-child{font-size:12.5px;color:var(--muted)}
  .mq-card-h{display:flex;gap:12px;align-items:center;margin-bottom:12px}.mq-card-h .ic{width:36px;height:36px;border-radius:11px;display:grid;place-items:center;background:#EEF3FF;color:var(--azul);flex:none}.mq-card-h .ic svg{width:18px;height:18px}.mq-card-h h2{margin:0;font-size:16.5px}.mq-card-h p{margin:2px 0 0;color:var(--muted);font-size:13px}
  .nxm-p{border-radius:16px}.nxm-ok{margin:14px -18px -18px}
  @media(max-width:720px){.mq-hero{padding:18px 16px}.mq-k{grid-template-columns:1fr 1fr}.mq-k .ic{display:none}.mq-k b{font-size:17px}}`;
  document.head.appendChild(css);

  const hero = (olho, tit, txt, acts, kpis) => `<section class="mq-hero"><div class="mq-eye"><i></i><span>${esc(olho)}</span></div><div class="mq-top"><div class="tx"><h2>${esc(tit)}</h2><p>${txt}</p></div>${acts ? `<div class="mq-acts">${acts}</div>` : ''}</div>${kpis ? `<div class="mq-k">${kpis}</div>` : ''}</section>`;
  const kpi = (icone, tom, val, rot) => `<div><span class="ic ${tom || ''}">${ic(icone, 20)}</span><div style="min-width:0"><b>${val}</b><span>${rot}</span></div></div>`;
  const cardH = (icone, tit, sub) => `<div class="mq-card-h"><span class="ic">${ic(icone, 18)}</span><div style="flex:1;min-width:0"><h2>${tit}</h2>${sub ? `<p>${sub}</p>` : ''}</div></div>`;

  /* =================== Metas de vendas e atendimento =================== */
  const X = { pessoas: [], d: null };
  const P = { suporte: 'Atendimento', comercial: 'Vendas', financeiro: 'Financeiro', selecao: 'Recrutamento' };
  const nm = m => { const [a, b] = m.split('-').map(Number); return new Date(a, b - 1, 15).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' }); };
  const n2 = v => String(v).replace('.', ',');
  const iniX = s => String(s || '?').trim().split(/\s+/).map(w => w[0]).slice(0, 2).join('').toUpperCase();
  const T = () => NXMETAS.TIPOS;
  const fmt = (tipo, v) => tipo === 'valor' ? brl(v) : (+v || 0).toLocaleString('pt-BR', { maximumFractionDigits: 1 });
  const barra = (real, alvo, ok) => { const p = alvo ? Math.min(100, real / alvo * 100) : 0; return alvo ? `<div class="nxm-bar"><i><s style="width:${p}%;background:${ok ? '#0E9F5B' : p >= 80 ? '#E08A00' : '#1A5CFF'}"></s></i><b>${Math.round(alvo ? real / alvo * 100 : 0)}%</b></div>` : '<span class="nxm-tp">sem meta</span>'; };
  const ICX = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';


  async function medirPessoa(x) {
    x.medidos = [];
    if (!x.extras.length) return;
    const precisaD = x.extras.some(e => e.tipo === 'valor' || e.tipo === 'recrut');
    let dd = null; if (precisaD) { try { dd = await api('/api/nex/painel', { mes: D.mes, email: x.p.email }); } catch (e) { dd = null; } }
    try { x.medidos = await NXMETAS.medir(FB.db, D.mes, { email: x.p.email }, dd || { itens: [], regras: X.d.regras }, x.extras); } catch (e) { x.medidos = []; }
  }
  // lê o que está digitado na tela para o estado (antes de redesenhar uma pessoa ou salvar)
  function lerTela(el) {
    X.pessoas.forEach((x, i) => { const card = el.querySelector(`[data-nxp="${i}"]`); if (!card) return;
      card.querySelectorAll('[data-k]').forEach(inp => x.meta[inp.dataset.k] = +inp.value || 0);
      x.extras = [...card.querySelectorAll('[data-ex]')].map(tr => { const e = x.extras.find(y => y.id === tr.dataset.ex) || { id: tr.dataset.ex }, o = { ...e };
        tr.querySelectorAll('[data-f]').forEach(inp => { o[inp.dataset.f] = inp.type === 'number' ? (+inp.value || 0) : inp.value; }); return o; });
    });
  }
  function linhaExtra(x, e) {
    const t = T()[e.tipo] || T().manual, m = (x.medidos || []).find(y => y.id === e.id), real = e.tipo === 'manual' ? (+e.feito || 0) : m ? m.real : null;
    const ok = m ? NXMETAS.batida({ ...m, alvo: +e.alvo || 0, notaMin: +e.notaMin || 0, real: real }) : false;
    const feito = e.tipo === 'manual' ? `<input class="inp" type="number" min="0" step="any" data-f="feito" value="${+e.feito || 0}" aria-label="Quanto ${esc(x.p.nome)} já fez em ${esc(e.nome || t.nome)}">`
      : real == null ? '<span class="nxm-tp">salve para medir</span>' : m && m.ok === false ? '<span class="nxm-tp">sem acesso</span>' : `<b>${fmt(e.tipo, real)}</b>${e.tipo === 'avaliacoes' && m.media != null ? `<div class="nxm-tp">nota ${m.media.toFixed(1).replace('.', ',')}</div>` : ''}`;
    return `<tr data-ex="${esc(e.id)}"><td>${e.tipo === 'manual' ? `<input class="inp w" data-f="nome" maxlength="50" placeholder="Nome da meta" value="${esc(e.nome && e.nome !== t.nome ? e.nome : '')}" aria-label="Nome da meta">` : `<b>${esc(e.tipo === 'produto' ? (e.nome || t.nome) : t.nome)}</b>`}<div class="nxm-tp" title="${esc(t.desc)}">${e.tipo === 'manual' ? 'meta livre, você lança quanto fez' : esc(t.desc.split('.')[0])}</div></td>
      <td>${feito}</td>
      <td><input class="inp" type="number" min="0" step="${e.tipo === 'valor' ? '0.01' : '1'}" data-f="alvo" value="${+e.alvo || 0}" aria-label="Meta de ${esc(e.nome || t.nome)}">${e.tipo === 'avaliacoes' ? `<div class="nxm-tp" style="margin-top:4px">nota mínima <input class="inp" style="width:64px;padding:4px 6px" type="number" min="0" max="5" step="0.1" data-f="notaMin" value="${+e.notaMin || 0}" aria-label="Nota mínima"></div>` : ''}</td>
      <td><input class="inp" type="number" min="0" step="0.01" data-f="bonus" value="${+e.bonus || 0}" aria-label="Bônus de ${esc(e.nome || t.nome)}"></td>
      <td>${real == null ? '' : barra(real, +e.alvo || 0, ok)}</td>
      <td><button class="nxm-x" data-rm="${esc(e.id)}" title="Tirar esta meta" aria-label="Tirar esta meta">${ICX}</button></td></tr>`;
  }
  function cardPessoa(x, i) {
    const p = x.p, mt = x.meta, base = [['vendas', 'Vendas de planos', 'empresas novas (venda do sistema)', p.vendas], ['vagas', 'Vagas preenchidas', 'contratações pela Seleção', p.vagas], ['atend', 'Atendimentos', 'conversas atendidas', p.atend]];
    const batB = base.filter(([k, , , v]) => +mt[k] && v >= +mt[k] && (k !== 'atend' || !+mt.nota || (p.nota != null && p.nota >= +mt.nota))).length;
    const batX = x.extras.filter(e => { const m = (x.medidos || []).find(y => y.id === e.id); return m && NXMETAS.batida({ ...m, alvo: +e.alvo || 0, notaMin: +e.notaMin || 0, real: e.tipo === 'manual' ? +e.feito || 0 : m.real }); }).length;
    const tot = base.filter(([k]) => +mt[k]).length + x.extras.filter(e => +e.alvo).length;
    return `<div class="nxm-p" data-nxp="${i}"><div class="nxm-h"><span class="nxm-av">${esc(iniX(p.nome))}</span><div style="flex:1;min-width:0"><b>${esc(p.nome)}</b><div class="nxm-tp">${esc(P[p.papel] || '')}${p.email ? ' · ' + esc(p.email) : ''}</div></div>${tot ? `<span class="pill ${batB + batX === tot ? 'ok' : ''}">${batB + batX} de ${tot} metas batidas</span>` : '<span class="pill warn">sem meta neste mês</span>'}</div>
      <div class="nxm-sc"><table class="nxm-t"><thead><tr><th>Meta</th><th>Já fez</th><th>Meta do mês</th><th>Bônus (R$)</th><th>Progresso</th><th></th></tr></thead><tbody>
      ${base.map(([k, t, sub, v]) => `<tr><td><b>${t}</b><div class="nxm-tp">${sub}</div></td><td><b>${(+v || 0).toLocaleString('pt-BR')}</b>${k === 'atend' && p.nota != null ? `<div class="nxm-tp">nota ${n2(p.nota)}</div>` : ''}</td><td><input class="inp" type="number" min="0" step="1" data-k="${k}" value="${+mt[k] || 0}" aria-label="${t} de ${esc(p.nome)}">${k === 'atend' ? `<div class="nxm-tp" style="margin-top:4px">nota mínima <input class="inp" style="width:64px;padding:4px 6px" type="number" min="0" max="5" step="0.1" data-k="nota" value="${+mt.nota || 0}" aria-label="Nota mínima do atendimento"></div>` : ''}</td><td><span class="nxm-tp">${brl(X.d.regras.bonus)} (regra geral)</span></td><td>${barra(+v || 0, +mt[k] || 0, +mt[k] && v >= +mt[k])}</td><td></td></tr>`).join('')}
      ${x.extras.map(e => linhaExtra(x, e)).join('')}</tbody></table></div>
      <div class="nxm-add"><select class="inp" data-addt style="width:auto" aria-label="Tipo de meta para adicionar"><option value="">Adicionar outra meta…</option>${Object.entries(T()).filter(([k, t]) => !t.oculto).filter(([k]) => k === 'manual' || !x.extras.some(e => e.tipo === k)).map(([k, t]) => `<option value="${k}">${esc(t.nome)}</option>`).join('')}</select><span class="nxm-tp">Avaliações no CRM, valor vendido, vendas do Recrutamento, retornos feitos ou uma meta livre. As metas por produto ficam em Metas do mês.</span></div></div>`;
  }


  async function telaEq(el) {
    cab('Metas de vendas e atendimento', `A meta de ${esc(mesNome(D.mes))} de cada pessoa da equipe em vendas de planos, vagas e atendimento, as metas extras e as comissões do mês. Ao salvar, aparece na hora no NEX da pessoa.`);
    if (!window.NXMETAS) { el.innerHTML = '<div class="card vazio">Recarregue a página para abrir as metas.</div>'; return; }
    const vez = X.vez = (X.vez || 0) + 1, mes = D.mes, saiu = () => vez !== X.vez || D.view !== 'metaseq' || D.mes !== mes;
    el.innerHTML = '<div class="sk"></div>';
    let d; try { d = await api('/api/nex/painel', { mes }); } catch (e) { if (saiu()) return; el.innerHTML = `<div class="card"><h2>${ic('alerta')}Não consegui carregar as metas</h2><p class="h" style="margin:0">${esc(e.message)} Toque em Atualizar para tentar de novo.</p></div>`; return; }
    if (saiu()) return;
    X.d = d; d.mes = d.mes || mes; d.regras = d.regras || {};
    const eq = d.equipe || [], mt = d.metas || {}; let erroFs = '';
    const pessoas = await Promise.all(eq.map(async p => { let doc = null; try { doc = await NXMETAS.ler(FB.db, d.mes, p.email); } catch (e) { erroFs = e.code || e.message || 'erro'; }
      return { p, meta: { ...(mt[NXMETAS.ch(p.email)] || {}) }, extras: ((doc && doc.itens) || []).map(x => ({ ...x })), medidos: [] }; }));
    await Promise.all(pessoas.map(medirPessoa));
    if (saiu()) return;
    X.d = d; X.pessoas = pessoas;
    desenhar(el, erroFs);
  }

  function desenhar(el, erroFs) {
    const d = X.d, eq = d.equipe || [], tot = eq.reduce((s, p) => s + p.total, 0), apagar = eq.filter(p => !p.pago && p.total > 0);
    const bonusX = x => x.extras.reduce((s, e) => { const m = (x.medidos || []).find(y => y.id === e.id); return s + (m && +e.bonus && NXMETAS.batida({ ...m, alvo: +e.alvo || 0, notaMin: +e.notaMin || 0, real: e.tipo === 'manual' ? +e.feito || 0 : m.real }) ? +e.bonus : 0); }, 0);
    const semMeta = X.pessoas.filter(x => !['vendas', 'vagas', 'atend'].some(k => +x.meta[k]) && !x.extras.some(e => +e.alvo)).length;
    el.innerHTML = avisoRegras() + hero('Metas e comissões', 'Metas da equipe em ' + mesNome(d.mes), 'Defina a meta do mês de cada pessoa. Ao salvar, ela aparece na hora no app NEX da pessoa, com quanto falta e quanto precisa por dia útil. As regras de comissão, bônus e pontos ficam em Regras de pagamento.',
        `<button class="btn sec sm" id="mqRg">${ic('moeda', 15)}Regras de pagamento</button>`,
        kpi('moeda', 'ou', brl(tot), 'total da equipe no mês') + `<div class="${apagar.length ? 'wa' : ''}"><span class="ic ${apagar.length ? 'wa' : ''}">${ic('relogio', 20)}</span><div style="min-width:0"><b>${brl(apagar.reduce((s, p) => s + p.total, 0))}</b><span>a pagar (${apagar.length})</span></div></div>`
        + `<div class="${semMeta ? 'wa' : ''}"><span class="ic ${semMeta ? 'wa' : ''}">${ic('alvo', 20)}</span><div style="min-width:0"><b>${semMeta}</b><span>sem meta em ${esc(mesNome(d.mes))}</span></div></div>` + kpi('ok', 'ok', `${eq.filter(p => p.pago).length} de ${eq.length}`, 'pagos'))
      + (erroFs ? `<div class="alerta wa">${ic('alerta')}<span><b>As metas extras precisam das regras novas do Firestore.</b> Vendas, vagas e atendimento já funcionam. Para avaliações no CRM, valor vendido e as outras, cole as regras da pasta COLAR-nex-metas-15-dez.</span></div>` : '')
      + `<section class="card" id="nm-metas">${cardH('alvo', `Metas de ${esc(mesNome(d.mes))}`, `Deixe 0 para não ter meta naquele item. ${d.regras.exigirMeta ? 'A comissão só é liberada para quem bater as metas de vendas, vagas e atendimento.' : ''} O bônus das metas extras é pago por você à parte.`)}
        <div class="barra" style="margin:0"><span class="sp"></span><button class="btn sec sm" id="nm-cp">${ic('copiar', 15)}Copiar as metas do mês passado</button></div>
        ${X.pessoas.map(cardPessoa).join('') || '<div class="vazio"><b>Ninguém na equipe ainda.</b><br>Cadastre a equipe em Contratados e acessos.</div>'}
        ${X.pessoas.length ? `<div class="nxm-ok"><label class="chk" style="border:0;padding:0"><input type="checkbox" id="nm-pd"> Usar vendas, vagas e atendimento também nos próximos meses</label><span style="flex:1"></span><button class="btn" id="nm-ms">${ic('ok', 15)}Salvar metas e mandar para o NEX</button></div>` : ''}</section>
      <section class="card">${cardH('moeda', 'Comissões e pagamento', 'Comissão das vendas de planos e das vagas, e o bônus por meta batida, calculados pelo conector.')}<div class="tw"><table><thead><tr><th>Pessoa</th><th class="n">Comissão</th><th class="n">Bônus</th><th class="n">Total</th><th class="n">Metas extras</th><th></th></tr></thead><tbody>
        ${eq.map(p => { const x = X.pessoas.find(y => y.p.email === p.email), bx = x ? bonusX(x) : 0; return `<tr><td><b>${esc(p.nome)}</b><div class="un">${esc(P[p.papel] || '')}</div></td><td class="n">${brl(p.comissao)}</td><td class="n">${brl(p.bonus)}</td><td class="n"><b>${brl(p.total)}</b></td><td class="n">${bx ? `${brl(bx)}<div class="un">pagar à parte</div>` : '—'}</td><td class="n">${p.pago ? `<span class="pill ok">paga ${new Date(p.pago.em).toLocaleDateString('pt-BR')}</span>` : p.travada ? `<span class="pill wa" title="${brl(p.comissao)} esperando a meta">aguardando a meta</span>` : p.total > 0 ? `<button class="btn sm" data-nmp="${esc(p.email)}">Marcar como paga</button>` : ''}</td></tr>`; }).join('') || '<tr><td colspan="6" class="vazio">Ninguém na equipe ainda.</td></tr>'}</tbody></table></div></section>
      ${d.semResp && d.semResp.length ? `<section class="card">${cardH('vaga', `Vagas preenchidas sem responsável (${d.semResp.length})`, 'Escolha quem da equipe fez a seleção para a comissão entrar.')}<ul class="mq-lst">${d.semResp.map(x => `<li><div class="t"><div><b>${esc(x.oque)}</b></div><div>${esc(x.cliente)}${x.candidato ? ' · ' + esc(x.candidato) : ''} · ${new Date(x.data + 'T12:00').toLocaleDateString('pt-BR')}</div></div><select class="sel" data-nma="${esc(x.id)}" style="width:auto"><option value="">Quem fez a seleção?</option>${eq.map(p => `<option value="${esc(p.email)}">${esc(p.nome)}</option>`).join('')}</select></li>`).join('')}</ul></section>` : ''}`;
    ligar(el);
  }

  function ligar(el) {
    const d = X.d, eq = d.equipe || [], rec = () => telaEq(el), acao = async (b, ok) => { try { await api('/api/nex/acao', b); toast(ok); rec(); } catch (e) { toast(e.message, true); } };
    const rg = $('#mqRg', el); if (rg) rg.onclick = () => { D.view = 'regras'; pintar(); scrollTo({ top: 0 }); };
    $$('[data-nmp]', el).forEach(b => b.onclick = async () => { const p = eq.find(x => x.email === b.dataset.nmp); if (!(await confirma(`Marcar ${esc(brl(p.total))} como pago para ${esc(p.nome)}?`))) return; b.disabled = true; acao({ acao: 'pagar', mes: d.mes, email: p.email, valor: p.total, vendas: p.vendasValor || 0 }, 'Marcado como pago.'); });
    $$('[data-nma]', el).forEach(s2 => s2.onchange = () => { if (s2.value) acao({ acao: 'atribuir', id: s2.dataset.nma, email: s2.value }, 'Responsável salvo.'); });
    $$('[data-nxp]', el).forEach(card => ligarCard(el, card));
    const cp = $('#nm-cp', el); if (cp) cp.onclick = async () => {
      const x0 = new Date(d.mes + '-15T12:00:00'); x0.setMonth(x0.getMonth() - 1); const ant = x0.toISOString().slice(0, 7); cp.disabled = true;
      try { const da = await api('/api/nex/painel', { mes: ant }), ma = da.metas || {}; let n = 0;
        lerTela(el);
        for (const x of X.pessoas) { const m0 = ma[NXMETAS.ch(x.p.email)]; if (m0) { x.meta = { ...m0 }; n++; } let doc = null; try { doc = await NXMETAS.ler(FB.db, ant, x.p.email); } catch (e) { }
          if (doc && doc.itens && doc.itens.length) { x.extras = doc.itens.map(e => ({ ...e, feito: e.tipo === 'manual' ? 0 : e.feito })); n++; } }
        desenhar(el); toast(n ? `Metas de ${mesNome(ant)} copiadas. Confira e toque em Salvar metas.` : `Não achei metas em ${mesNome(ant)}.`, !n);
      } catch (e) { cp.disabled = false; toast(e.message, true); }
    };
    const sv = $('#nm-ms', el); if (sv) sv.onclick = async () => {
      lerTela(el); sv.disabled = true; const txt = sv.innerHTML; sv.textContent = 'Salvando…';
      const metas = {}; X.pessoas.forEach(x => { metas[x.p.email] = { vendas: +x.meta.vendas || 0, vagas: +x.meta.vagas || 0, atend: +x.meta.atend || 0, nota: +x.meta.nota || 0 }; });
      let erro = '';
      try { await api('/api/nex/acao', { acao: 'metas', mes: d.mes, metas, padrao: $('#nm-pd', el).checked }); } catch (e) { erro = 'Vendas, vagas e atendimento: ' + e.message; }
      const por = (FB.auth.currentUser && FB.auth.currentUser.email) || '';
      for (const x of X.pessoas) { try { await NXMETAS.salvar(FB.db, d.mes, x.p.email, x.p.nome, x.extras, por); } catch (e) { if (x.extras.length) erro = erro || (/permission|insufficient/i.test(e.code || e.message || '') ? 'As metas extras precisam das regras novas do Firestore (pasta COLAR-nex-metas-15-dez).' : e.message); } }
      if (erro) { toast(erro, true); sv.disabled = false; sv.innerHTML = txt; return; }
      toast('Metas salvas. A equipe já vê no NEX.'); recarregar();
    };
  }
  function ligarCard(el, card) {
    const i = +card.dataset.nxp, x = X.pessoas[i];
    const add = card.querySelector('[data-addt]'); if (add) add.onchange = () => { if (!add.value) return; lerTela(el); const t = T()[add.value];
      x.extras.push({ id: Math.random().toString(36).slice(2, 9), tipo: add.value, nome: add.value === 'manual' ? '' : t.nome, alvo: 0, bonus: 0 }); redesenhar(el, card, i); const nv = el.querySelector(`[data-nxp="${i}"] tr[data-ex]:last-of-type [data-f="${add.value === 'manual' ? 'nome' : 'alvo'}"]`); if (nv) nv.focus(); };
    card.querySelectorAll('[data-rm]').forEach(b => b.onclick = () => { lerTela(el); x.extras = x.extras.filter(e => e.id !== b.dataset.rm); redesenhar(el, card, i); });
  }
  function redesenhar(el, card, i) { const tmp = document.createElement('div'); tmp.innerHTML = cardPessoa(X.pessoas[i], i); const novo = tmp.firstElementChild; card.replaceWith(novo); ligarCard(el, novo); }


  VIEWS.metaseq = el => { telaEq(el).catch(e => { el.innerHTML = `<div class="card vazio">Algo deu errado nesta tela: ${esc(e.message)}</div>`; }); };

  /* =================== Meta comercial e ranking (vinha do Painel: Metas e ranking) =================== */
  const PL = { essencial: 'Ponto Essencial', profissional: 'Profissional', empresa: 'Empresarial', recrutamento: 'Recrutamento' };
  const C = { cob: null, pag: null };
  const m36Mes = d => (d || new Date().toISOString()).slice(0, 7), m36Pago = c => ['RECEIVED', 'CONFIRMED'].includes(c.status) && c.pagoEm;
  const nomeDe = e => { const k = String(e || '').toLowerCase(); if (k === 'dono' || (B.DONO || []).includes(k)) return 'Proprietária'; const m = (D.eq && D.eq.membros) || {}; return (m[k] || m[e] || {}).nome || e; };
  const m36Nome = e => !e || e === 'site' ? 'Site (automático)' : nomeDe(String(e).toLowerCase());
  /* venda nova = primeiro pagamento da empresa; os seguintes são renovação (mesma conta do Painel) */
  function m36Vendas(cob, mes) {
    const pagas = cob.filter(m36Pago).sort((a, b) => String(a.pagoEm).localeCompare(String(b.pagoEm))), prim = {};
    (C.pag || []).forEach(p => { if (p.tid && !/^asaas_/.test(p.id) && p.data) prim[p.tid] = !prim[p.tid] || p.data < prim[p.tid] ? p.data : prim[p.tid]; });
    const out = []; pagas.forEach(c => { const tid = c.tid || ''; const nova = !!tid && !(prim[tid] && prim[tid] < c.pagoEm); if (tid && (!prim[tid] || c.pagoEm < prim[tid])) prim[tid] = c.pagoEm; if (String(c.pagoEm).slice(0, 7) === mes) out.push({ ...c, nova: nova && !(c.tipo === 'ass' && c.assinatura && pagas.some(x => x !== c && x.assinatura === c.assinatura && x.pagoEm < c.pagoEm)), quem: c.tipo === 'ass' && !c.por ? 'site' : (c.por || 'site') }); });
    return out;
  }
  async function telaCom(el) {
    cab('Meta comercial e ranking', `Vendas novas de ${esc(mesNome(D.mes))} (primeiro pagamento de uma empresa), quem vendeu e a comissão da equipe sobre elas. O que entra sozinho pelo site fica à parte.`);
    const mes = D.mes, vez = C.vez = (C.vez || 0) + 1, saiu = () => vez !== C.vez || D.view !== 'comercial' || D.mes !== mes;
    el.innerHTML = '<div class="sk"></div>';
    let cfgAll = {};
    try {
      const [cs, ps, cf] = await Promise.all([C.cob ? null : FB.db.collection('cobrancas').get(), C.pag ? null : FB.db.collection('pagamentos').get(), FB.db.doc('plataforma/metasVendas').get().catch(() => null)]);
      if (cs) C.cob = cs.docs.map(d => ({ id: d.id, ...d.data() })); if (ps) C.pag = ps.docs.map(d => ({ id: d.id, ...d.data() }));
      cfgAll = (cf && cf.exists && cf.data()) || {};
    } catch (e) { if (saiu()) return; el.innerHTML = `<div class="card"><h2>${ic('alerta')}Não consegui ler as cobranças</h2><p class="h" style="margin:0">${esc(erroTxt(e))}</p></div>`; return; }
    if (saiu()) return;
    const meta = cfgAll[mes] || cfgAll.padrao || { qtd: 10, valor: 3000, pct: 10 };
    const v = m36Vendas(C.cob, mes), novas = v.filter(x => x.nova), renov = v.filter(x => !x.nova), soma = l => l.reduce((s, x) => s + (+x.valor || 0), 0), [ano, mm] = mes.split('-').map(Number);
    const diasMes = new Date(ano, mm, 0).getDate(), hojeMes = m36Mes() === mes ? new Date().getDate() : diasMes, proj = hojeMes ? Math.round(novas.length / hojeMes * diasMes) : novas.length, pctQ = meta.qtd ? Math.min(100, Math.round(novas.length / meta.qtd * 100)) : 0, pctV = meta.valor ? Math.min(100, Math.round(soma(novas) / meta.valor * 100)) : 0, marcador = Math.round(hojeMes / diasMes * 100);
    const por = {}; v.forEach(x => { const k = x.quem === 'site' ? 'site' : String(x.quem).toLowerCase(); const p = por[k] = por[k] || { k, nome: m36Nome(k), qtd: 0, valor: 0, renov: 0, renovV: 0 }; if (x.nova) { p.qtd++; p.valor += +x.valor || 0; } else { p.renov++; p.renovV += +x.valor || 0; } });
    const pess = Object.values(por).filter(p => p.k !== 'site').sort((a, b) => b.qtd - a.qtd || b.valor - a.valor), site = por.site, pct = +meta.pct || 0, top = pess.filter(p => p.qtd).slice(0, 3);
    const agora = m36Mes() === mes, mk = agora ? `<u style="left:${marcador}%" title="Onde deveria estar hoje"></u>` : '';
    el.innerHTML = hero('Vendas e crescimento', 'Meta de vendas e ranking comercial', 'Vendas novas = primeiro pagamento de uma empresa. Quem gerou o link de pagamento no CRM ou no Painel leva a venda; o que entra sozinho pelo site fica à parte.',
        `<button class="btn sm" id="mcCfg">${ic('alvo', 15)}Definir meta</button>`,
        `<div class="mq-g"><span>Vendas novas</span><b>${novas.length} <small>de ${meta.qtd || '—'}</small></b><div class="mq-br"><i style="width:${pctQ}%"></i>${mk}</div><em>${pctQ}% da meta${agora ? ` · no ritmo atual, fecha o mês com <b style="display:inline;font-size:inherit">${proj}</b>` : ''}</em></div>
         <div class="mq-g"><span>Valor em vendas novas</span><b>${brl(soma(novas))}</b><div class="mq-br"><i style="width:${pctV}%"></i>${mk}</div><em>${pctV}% de ${brl(meta.valor || 0)}</em></div>
         <div class="mq-g"><span>Renovações recebidas</span><b>${brl(soma(renov))}</b><em>${renov.length} pagamento(s) de quem já era cliente</em></div>`)
      + `<section class="card">${cardH('trofeu', 'Ranking do mês', pct ? `Comissão da equipe: ${String(pct).replace('.', ',')}% do valor de cada venda nova (só mostrada aqui; o pagamento segue as Regras de pagamento).` : '')}
        ${top.length ? `<div class="mq-pod">${[top[1], top[0], top[2]].map((p, i) => p ? `<div class="${i === 1 ? 'p1' : ''}" style="height:${[70, 96, 56][i]}px"><b>${['2º', '1º', '3º'][i]} ${esc(String(p.nome).split(' ')[0])}</b><span>${p.qtd} venda(s)</span></div>` : '').join('')}</div>` : ''}
        ${pess.length || site ? `<div class="tw"><table><thead><tr><th>#</th><th>Pessoa</th><th class="n">Vendas novas</th><th class="n">Valor</th><th class="n">Renovações</th>${pct ? `<th class="n">Comissão (${pct}% das vendas novas)</th>` : ''}</tr></thead><tbody>${pess.map((p, i) => `<tr><td>${i + 1}</td><td><b>${esc(p.nome)}</b></td><td class="n">${p.qtd}</td><td class="n">${brl(p.valor)}</td><td class="n">${p.renov ? `${p.renov} · ${brl(p.renovV)}` : '—'}</td>${pct ? `<td class="n"><b>${brl(p.valor * pct / 100)}</b></td>` : ''}</tr>`).join('')}
          ${site ? `<tr style="opacity:.75"><td>—</td><td>Site (automático)</td><td class="n">${site.qtd}</td><td class="n">${brl(site.valor)}</td><td class="n">${site.renov ? `${site.renov} · ${brl(site.renovV)}` : '—'}</td>${pct ? '<td class="n">—</td>' : ''}</tr>` : ''}</tbody></table></div>` : '<div class="vazio">Nenhuma venda paga neste mês ainda.</div>'}</section>
      <section class="card">${cardH('grafico', 'Vendas novas do mês', '')}${novas.length ? `<ul class="mq-lst">${novas.slice().reverse().map(x => `<li><div class="t"><div><b>${esc(x.empresa || x.nome || x.tid)}</b> · ${esc(PL[x.plano] || x.plano || '')}</div><div>${new Date(x.pagoEm).toLocaleDateString('pt-BR')} · ${esc(m36Nome(x.quem))} · ${esc(x.forma || '')}</div></div><b>${brl(x.valor)}</b></li>`).join('')}</ul>` : '<div class="vazio">Nenhuma ainda.</div>'}</section>`;
    $('#mcCfg', el).onclick = () => janela(`Meta de ${mesNome(mes)}`, `<div class="fg"><label class="f">Vendas novas<input class="inp" type="number" min="0" id="m36-q" value="${meta.qtd || 0}"></label><label class="f">Valor em vendas novas (R$)<input class="inp" type="number" min="0" id="m36-v" value="${meta.valor || 0}"></label>
        <label class="f w">Comissão da equipe sobre o valor da venda nova (%)<input class="inp" type="number" min="0" max="100" step="0.5" id="m36-p" value="${meta.pct || 0}"><span class="un">0 = não mostrar comissão.</span></label></div><label class="chk" style="margin-top:12px"><input type="checkbox" id="m36-pd" checked> Usar também nos próximos meses</label>`,
      '<button class="btn sec" data-x>Cancelar</button><button class="btn" data-ok>Salvar meta</button>', async (m, fe) => {
        const d = { qtd: +$('#m36-q', m).value || 0, valor: +$('#m36-v', m).value || 0, pct: +$('#m36-p', m).value || 0 };
        await FB.db.doc('plataforma/metasVendas').set({ [mes]: d, ...($('#m36-pd', m).checked ? { padrao: d } : {}) }, { merge: true }); fe(); toast('Meta salva.'); telaCom(el); });
  }
  VIEWS.comercial = el => { telaCom(el).catch(e => { el.innerHTML = `<div class="card vazio">Algo deu errado nesta tela: ${esc(e.message)}</div>`; }); };
  /* Atualizar relê as cobranças */
  try { if (typeof recarregar === 'function') { const r0 = recarregar; recarregar = async function () { C.cob = null; C.pag = null; return r0.apply(this, arguments); }; } } catch (e) { }
  /* se a página abriu direto numa destas telas, desenha de novo com o menu certo */
  try { if ((D.view === 'metaseq' || D.view === 'comercial') && $('#corpo')) pintar(); } catch (e) { }
})();
