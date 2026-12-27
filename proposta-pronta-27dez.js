/* =====================================================================
   Painel do Dono > VENDAS E DIVULGAÇÃO > Proposta pronta (27/12/2026, pedido da Wevellen)
   Só para a proprietária. Ela escolhe o plano, o número de funcionários, a
   contratação (mensal ou Plano Fidelidade de 12 meses), o desconto (e por
   quantos meses) e os serviços extras. Sai:
   - o PDF da proposta com a marca da NEXUM, a tabela com o valor de cada mês
     e o link para aceitar;
   - o link vendas.nexumdp.com.br/proposta.html?t=... (propostasWeb, tipo
     'nova'), que mostra a proposta e tem o botão Aceitar (nome, CPF, cargo).
   Aceitar não cobra nada e não muda o plano de ninguém: só registra o aceite
   (pelo servidor nexumrh, rota /api/proposta/assinar, que precisa do item 1
   do pacote PARTES-27-dez-lucro-anuncios-proposta). Sem o servidor novo, o
   cliente vê o botão para avisar pelo WhatsApp que aceitou.
   A lista "Propostas feitas aqui" mostra quando o cliente abriu e aceitou.
   Preços: os do Painel (189, 349, 589), fidelidade pelos preços do NEXUM PAY
   (padrão 149, 299, 539), Recrutamento e Seleção 289 por mês; serviços do
   NEXUM PAY (pay_config/geral.servicos) quando houver preço.
   Grava só propostasWeb e propostasWebInt (regras de antes). Nada a colar
   para criar o link; o aceite pelo link precisa do item 1.
   Voltar: tirar a linha <script src="proposta-pronta-27dez.js"> do index.html.
   ===================================================================== */
(function () {
  'use strict';
  if (typeof NAV === 'undefined' || typeof go !== 'function' || typeof A === 'undefined' || window.__pp27) return;
  window.__pp27 = 1;
  const W = window, D = document;
  const E = s => (typeof esc === 'function' ? esc(s) : String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])));
  const R = v => (+v || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  const r2 = v => Math.round((+v || 0) * 100) / 100;
  const SV = (d, n) => `<svg viewBox="0 0 24 24" width="${n || 18}" height="${n || 18}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const IP = {
    doc: '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M8 13h8M8 17h5"/>',
    baixar: '<path d="M12 3v12m0 0-5-5m5 5 5-5M4 21h16"/>', link: '<path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1 1"/><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1-1"/>',
    wa: '<path d="M3.5 20.5 5 16a8.5 8.5 0 1 1 3.2 3.1z"/><path d="M9 8.5c0 3.5 3 6.5 6.5 6.5l1-1.6-2-1-1 .8a5 5 0 0 1-2.7-2.7l.8-1-1-2z"/>',
    ok: '<path d="M20 6 9 17l-5-5"/>', olho: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>', relogio: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    novo: '<path d="M12 5v14M5 12h14"/>', info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>', lixo: '<path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/>'
  };
  const PL = { essencial: ['Ponto Essencial', 189, 10, 'até 10 funcionários, só ponto'], profissional: ['Profissional', 349, 50, 'até 50 funcionários'], empresa: ['Empresarial', 589, 1e9, 'funcionários ilimitados'] };
  const FIEL_PADRAO = { essencial: 149, profissional: 299, empresa: 539 }, PRECO_RS = 289, SITE = 'https://vendas.nexumdp.com.br/proposta.html', SRV = 'https://nexumrh.wevellenerrera21.workers.dev';
  const MES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
  const mesCurto = m => { const [a, n] = String(m).split('-').map(Number); return `${MES[n - 1]}/${a}`; };
  const addMes = (m, k) => { const [a, n] = String(m).split('-').map(Number); return new Date(Date.UTC(a, n - 1 + k, 1)).toISOString().slice(0, 7); };
  const hojeBR = () => new Date(Date.now() - 3 * 3600e3).toISOString().slice(0, 10);
  const dBR = s => String(s || '').slice(0, 10).split('-').reverse().join('/');
  const soD = s => String(s || '').replace(/\D/g, '');
  const dono = () => A.papel === 'dono';
  const eng = e => { try { self.__eng && __eng(e); } catch (x) { } };
  const nomeEu = () => { try { const n = typeof nomeDe === 'function' && A.user ? nomeDe(A.user.email) : ''; return n && n !== A.user.email && n !== 'Proprietária' ? n : 'Wevellen'; } catch (e) { return 'Wevellen'; } };
  const telFmt = v => { const d = soD(v).replace(/^55(?=\d{10,11}$)/, ''); return d.length === 11 ? `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}` : d.length === 10 ? `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}` : String(v || ''); };

  /* ---------- menu ---------- */
  try { ICO.propnx = IP.doc; } catch (e) { }
  try { if (!NAV.some(n => n[0] === 'propnx')) NAV.push(['propnx', 'Proposta pronta']); } catch (e) { }
  try { const g = MENU_GRUPOS.find(x => x[0] === 'VENDAS E DIVULGAÇÃO'); if (g && !g[1].includes('propnx')) { const i = g[1].indexOf('leads'); g[1].splice(i > -1 ? i + 1 : g[1].length, 0, 'propnx'); } } catch (e) { }
  setTimeout(() => { try { if (A.user && D.getElementById('view') && dono() && !D.querySelector('.side .nav button[data-v="propnx"]')) renderApp(); } catch (e) { eng(e); } }, 0);
  { const _go = go; go = function (v, manter) {
      if (v !== 'propnx') return _go.apply(this, arguments);
      if (!dono()) { toast('Esta tela é só da proprietária da plataforma.', true); return _go.call(this, 'geral'); }
      if (manter && A.view === 'propnx' && D.querySelector('#view .pp27')) return; /* não apagar o que ela está digitando */
      A.view = 'propnx'; try { $('#side').classList.remove('open'); } catch (e) { }
      $$('.side .nav button[data-v]').forEach(b => b.classList.toggle('on', b.dataset.v === 'propnx')); $('#t-view').textContent = 'Proposta pronta';
      try { $('.content').scrollTop = 0; } catch (e) { }
      tela($('#view'));
    }; }

  /* ---------- estilo ---------- */
  const CSS = `
.pp27{--pp-gold:#C9A45C}
.pp27 .pp-hero{position:relative;overflow:hidden;border-radius:20px;padding:24px 26px 22px;margin:0 0 20px;color:#fff;isolation:isolate;background:radial-gradient(120% 140% at 100% 0%,rgba(46,147,255,.30) 0%,rgba(46,147,255,0) 46%),linear-gradient(135deg,#071230 0%,#0C1D45 45%,#123073 100%);box-shadow:0 18px 40px -22px rgba(7,18,48,.65)}
.pp27 .pp-hero::after{content:"";position:absolute;left:26px;right:26px;top:0;height:1px;background:linear-gradient(90deg,transparent,rgba(201,164,92,.85),transparent)}
.pp27 .pp-eye{display:flex;align-items:center;gap:10px;margin:0 0 10px;font-size:11.5px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:#E6CF9E}.pp27 .pp-eye i{width:6px;height:6px;border-radius:50%;background:var(--pp-gold);box-shadow:0 0 0 4px rgba(201,164,92,.18)}
.pp27 .pp-hero h2{color:#fff;font-size:23px;font-weight:700;margin:0 0 6px;letter-spacing:-.02em}.pp27 .pp-hero p{color:rgba(235,241,255,.82);font-size:14px;margin:0;max-width:820px;line-height:1.55}
.pp27 .pp-g{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,.85fr);gap:20px;align-items:start}@media (max-width:1100px){.pp27 .pp-g{grid-template-columns:1fr}}
.pp27 .pp-p{background:var(--card);border:1px solid var(--line);border-radius:18px;padding:20px 22px;margin:0 0 20px;box-shadow:0 1px 2px rgba(10,23,51,.04)}
.pp27 .pp-p h3{display:flex;align-items:center;gap:9px;font-size:16px;margin:0 0 14px}.pp27 .pp-p h3 .ic{width:30px;height:30px;border-radius:9px;display:grid;place-items:center;background:var(--pri-s,#EAF1FF);color:var(--pri,#1F5FE8)}
.pp27 .pp-sec{font-size:11.5px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--mut);margin:16px 0 8px;padding-top:14px;border-top:1px solid var(--line2,#EEEDF4)}
.pp27 .pp-sec:first-of-type{border-top:0;padding-top:0;margin-top:0}
.pp27 .pp-seg{display:flex;gap:8px;flex-wrap:wrap}.pp27 .pp-seg label{flex:1;min-width:150px;display:flex;gap:10px;align-items:flex-start;border:1.5px solid var(--line);border-radius:12px;padding:11px 12px;cursor:pointer;background:var(--card)}
.pp27 .pp-seg label:has(input:checked){border-color:var(--pri,#1F5FE8);background:var(--pri-s,#EAF1FF)}.pp27 .pp-seg input{margin-top:3px}.pp27 .pp-seg b{display:block;font-size:14px}.pp27 .pp-seg small{display:block;color:var(--mut);font-size:12.5px}
.pp27 .pp-x{display:grid;gap:8px}.pp27 .pp-x>label{display:flex;gap:10px;align-items:center;border:1px solid var(--line);border-radius:12px;padding:9px 12px;flex-wrap:wrap}.pp27 .pp-x>label>span{flex:1;min-width:180px}.pp27 .pp-x>label small{display:block;color:var(--mut);font-size:12.5px}
.pp27 .pp-x .inp{width:110px;min-height:34px;padding:5px 8px}
.pp27 .pp-res{position:sticky;top:12px}
.pp27 .pp-tot{border-radius:16px;padding:16px 18px;background:linear-gradient(135deg,#0B2F86,#1663F0);color:#fff;margin:0 0 14px}.pp27 .pp-tot small{display:block;color:#CFE0FF;font-size:12.5px;font-weight:600}.pp27 .pp-tot b{display:block;font-size:28px;font-weight:800;letter-spacing:-.02em}.pp27 .pp-tot span{font-size:12.5px;color:#CFE0FF}
.pp27 .pp-tot .l2{display:flex;gap:18px;margin-top:10px;padding-top:10px;border-top:1px solid rgba(255,255,255,.18)}.pp27 .pp-tot .l2 b{font-size:17px}
.pp27 table.pp-t{width:100%;border-collapse:collapse;font-size:13.5px}.pp27 .pp-t th{text-align:left;font-size:11px;letter-spacing:.06em;text-transform:uppercase;color:var(--mut);padding:6px 8px;border-bottom:1px solid var(--line)}.pp27 .pp-t td{padding:7px 8px;border-bottom:1px solid var(--line2,#EEEDF4)}.pp27 .pp-t .n{text-align:right;white-space:nowrap}.pp27 .pp-t tfoot td{font-weight:800;border:0}
.pp27 .pp-it{list-style:none;margin:0 0 12px;padding:0}.pp27 .pp-it li{display:flex;gap:10px;padding:7px 0;border-bottom:1px solid var(--line2,#EEEDF4);font-size:13.5px}.pp27 .pp-it li span{flex:1}.pp27 .pp-it li small{display:block;color:var(--mut);font-size:12px}.pp27 .pp-it li b{white-space:nowrap}
.pp27 .pp-ac{display:grid;gap:8px;margin-top:14px}.pp27 .pp-ac .btn{width:100%}
.pp27 .pp-av{display:flex;gap:10px;align-items:flex-start;background:var(--warn-s);color:var(--warn);border-radius:12px;padding:10px 12px;font-size:13px;margin:10px 0 0}.pp27 .pp-av svg{flex:none;margin-top:1px}
.pp27 .pp-ln{display:flex;gap:8px;align-items:center;margin-top:10px}.pp27 .pp-ln .inp{flex:1;font-size:12.5px}
.pp27 .pp-st{display:inline-flex;align-items:center;gap:5px;font-size:12px;font-weight:700;padding:3px 9px;border-radius:99px;white-space:nowrap}
.pp27 .pp-st.env{background:var(--line2,#EEEDF4);color:var(--mut)}.pp27 .pp-st.ab{background:var(--pri-s,#EAF1FF);color:var(--pri-d,#1F4FC0)}.pp27 .pp-st.ac{background:var(--ok-s);color:var(--ok)}.pp27 .pp-st.ve{background:var(--warn-s);color:var(--warn)}
.pp27 .pp-ib{display:inline-grid;place-items:center;width:32px;height:32px;border-radius:9px;border:1px solid var(--line);background:var(--card);color:var(--mut);cursor:pointer}.pp27 .pp-ib:hover{color:var(--pri,#1F5FE8);border-color:var(--pri,#1F5FE8)}
.pp27 .pp-vz{padding:14px;text-align:center;color:var(--mut);font-size:14px}
`;
  if (!D.getElementById('pp27-css')) { const st = D.createElement('style'); st.id = 'pp27-css'; st.textContent = CSS; D.head.appendChild(st); }

  /* ---------- preços e dados de apoio ---------- */
  const P = { fiel: { ...FIEL_PADRAO }, fielMeses: 12, servicos: null, pub: null, leads: null, carregado: false, lista: [], int: {}, ouvindo: false, visto: {}, srv: null };
  async function carregar() {
    if (P.carregado) return; P.carregado = true;
    const t = [];
    t.push((async () => { try { const j = await (await fetch('https://pay.nexumdp.com.br/api.json', { cache: 'no-store' })).json(), api = String((j && j.api) || '').replace(/\/+$/, '');
      if (api) { const r = await fetch(api + '/api/fidelidadePrecos', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ origem: 'NEXUM_RH' }) });
        if (r.ok) { const d = await r.json(); if (d && Array.isArray(d.planos)) d.planos.forEach(p => { if (p && PL[p.k] && +p.fiel > 0) P.fiel[p.k] = +p.fiel; }); if (+d.meses > 0) P.fielMeses = +d.meses; } } } catch (e) { } })());
    t.push((async () => { try { const s = await FB.db.doc('pay_config/geral').get(); const sv = s.exists && (s.data() || {}).servicos; if (Array.isArray(sv)) P.servicos = sv; } catch (e) { } })());
    t.push((async () => { try { const s = await FB.db.doc('plataforma/publico').get(); P.pub = s.exists ? s.data() : {}; } catch (e) { P.pub = (A.plat && A.plat.publico) || {}; } })());
    t.push((async () => { try { const s = await FB.db.collection('leads').orderBy('em', 'desc').limit(60).get(); P.leads = s.docs.map(d => ({ id: d.id, ...d.data() })); } catch (e) { P.leads = []; } })());
    t.push((async () => { try { const j = await (await fetch(SRV + '/saude', { cache: 'no-store' })).json(); P.srv = j && j.propostaNova === 'PN-27-dez'; } catch (e) { P.srv = null; } })());
    await Promise.all(t);
  }
  const servPreco = (id, padrao) => { const s = (P.servicos || []).find(x => x && x.id === id && x.ativo !== false); return s && +s.preco > 0 ? +s.preco : padrao; };
  function ouvir() {
    if (P.ouvindo) return; P.ouvindo = true;
    try { FB.db.collection('propostasWeb').where('tipo', '==', 'nova').onSnapshot(s => {
      const novo = s.docs.map(d => ({ id: d.id, ...d.data() })).sort((a, b) => String(b.criadoEm || '').localeCompare(String(a.criadoEm || '')));
      novo.forEach(x => { const a = P.visto[x.id]; const ac = !!(x.aceita && x.aceita.em);
        if (a && !a.ac && ac) { const msg = `${x.empresa || x.contato || 'O cliente'} aceitou a proposta ${x.numero || ''}`; toast(msg); try { if ('Notification' in W && Notification.permission === 'granted') new Notification('Proposta aceita', { body: msg, tag: 'pp27-' + x.id }); } catch (e) { } }
        else if (a && (+x.aberturas || 0) > a.ab) toast(`${x.empresa || x.contato || 'O cliente'} abriu a proposta ${x.numero || ''}`);
        P.visto[x.id] = { ac, ab: +x.aberturas || 0 }; });
      P.lista = novo; const el = D.querySelector('#pp-lista'); if (el && A.view === 'propnx') desenharLista(el);
    }, e => { P.erroLista = e.code || e.message; }); } catch (e) { eng(e); }
  }

  /* ---------- cálculo ---------- */
  function calc(f) {
    const pl = PL[f.plano] || PL.profissional, fid = !!f.fid, base = fid ? (P.fiel[f.plano] || pl[1]) : pl[1];
    const itens = [[`NEXUM RH · Plano ${pl[0]}`, `${pl[3]}${fid ? `, no Plano Fidelidade de ${P.fielMeses} meses (de ${R(pl[1])} por ${R(base)})` : ''}`, 'mensal', base]];
    if (f.rs) itens.push(['NEXUM Recrutamento e Seleção', 'vagas, candidatos, entrevistas e admissão', 'mensal', PRECO_RS]);
    if (f.outroM > 0) itens.push([f.outroMN || 'Serviço mensal', 'por mês', 'mensal', f.outroM]);
    if (f.impl > 0) itens.push(['Implantação', 'configuração inicial, cadastro das lojas e dos funcionários e acompanhamento do começo do uso', 'unico', f.impl]);
    if (f.treinoH > 0 && f.treinoV > 0) itens.push(['Treinamento extra da equipe', `${f.treinoH} hora(s) de ${R(f.treinoV)}`, 'unico', r2(f.treinoH * f.treinoV)]);
    if (f.outroU > 0) itens.push([f.outroUN || 'Serviço extra', 'uma vez, no primeiro mês', 'unico', f.outroU]);
    if (f.rsTerc) itens.push(['Recrutamento terceirizado pela NEXUM', `${R(servPreco('rs_candidato', 200))} por candidato apresentado e ${R(servPreco('rs_contratado', 400))} por contratado, só quando acontecer`, 'demanda', 0]);
    const mensal = r2(itens.filter(i => i[2] === 'mensal').reduce((s, i) => s + i[3], 0)), unicos = r2(itens.filter(i => i[2] === 'unico').reduce((s, i) => s + i[3], 0));
    const d = Math.min(50, Math.max(0, +f.desc || 0)), dm = Math.max(0, Math.floor(+f.descMeses || 0)), n = fid ? P.fielMeses : 12;
    const cada = Array.from({ length: n }, (_, i) => { const comDesc = d > 0 && (!dm || i < dm), m = r2(comDesc ? mensal * (1 - d / 100) : mensal), x = i === 0 ? unicos : 0; return { m: addMes(f.inicio, i), mensal: m, extra: x, total: r2(m + x), desc: comDesc }; });
    const total = r2(cada.reduce((s, c) => s + c.total, 0)), economia = r2(mensal * n + unicos - total);
    return { pl, base, itens, mensal, unicos, d, dm, n, cada, total, economia, mensal1: cada[0] ? cada[0].mensal : mensal };
  }

  /* ---------- tela ---------- */
  const F0 = () => ({ vinc: '', empresa: '', contato: '', whatsapp: '', email: '', funcs: 10, plano: 'profissional', fid: false, desc: 0, descMeses: 0, rs: false, impl: 0, implOn: false, treinoH: 0, treinoV: servPreco('treinamento', 0), outroMN: '', outroM: 0, outroUN: '', outroU: 0, rsTerc: false, inicio: hojeBR().slice(0, 7), validade: new Date(Date.now() + 7 * 864e5 - 3 * 3600e3).toISOString().slice(0, 10), obs: '', tid: '', leadId: '', cnpj: '' });
  let FM = null, ULT = { chave: '', tok: '' };
  async function tela(el) {
    if (!el) return;
    el.innerHTML = '<div class="pp27"><div class="panel empty"><b>Abrindo a proposta…</b></div></div>';
    await carregar(); ouvir();
    if (A.view !== 'propnx') return;
    FM = FM || F0();
    el.innerHTML = `<div class="pp27">
      <section class="pp-hero"><div class="pp-eye"><i></i>Vendas</div><h2>Proposta pronta</h2><p>Escolha o plano, os funcionários, a contratação, o desconto e os extras. Sai o PDF com a marca da NEXUM, o valor de cada mês e o link para o cliente aceitar. Aceitar não cobra nada: depois do aceite você manda o contrato e o link de pagamento.</p></section>
      <div class="pp-g"><section class="pp-p" id="pp-f"></section><aside class="pp-res"><section class="pp-p" id="pp-r"></section></aside></div>
      <section class="pp-p"><h3><span class="ic">${SV(IP.doc, 17)}</span>Propostas feitas aqui</h3><div id="pp-lista"></div></section></div>`;
    formulario($('#pp-f', el)); resumo(); desenharLista($('#pp-lista', el));
  }
  function formulario(c) {
    const f = FM, ts = (A.tenants || []).slice().sort((a, b) => String(a.nome).localeCompare(String(b.nome)));
    c.innerHTML = `<h3><span class="ic">${SV(IP.doc, 17)}</span>Montar a proposta</h3>
      <div class="pp-sec">Cliente</div>
      <div class="fld"><label for="pf-v">Já é cliente ou lead?</label><select class="inp" id="pf-v"><option value="">Cliente novo (preencher abaixo)</option>${ts.length ? `<optgroup label="Empresas no NEXUM RH">${ts.map(t => `<option value="t:${E(t.id)}" ${f.vinc === 't:' + t.id ? 'selected' : ''}>${E(t.nome)}</option>`).join('')}</optgroup>` : ''}${(P.leads || []).length ? `<optgroup label="Leads recentes">${P.leads.map(l => `<option value="l:${E(l.id)}" ${f.vinc === 'l:' + l.id ? 'selected' : ''}>${E(l.nome || 'Lead')}${l.empresa ? ' · ' + E(l.empresa) : ''}</option>`).join('')}</optgroup>` : ''}</select></div>
      <div class="grid"><div class="fld"><label for="pf-e">Empresa</label><input class="inp" id="pf-e" maxlength="120" value="${E(f.empresa)}"></div><div class="fld"><label for="pf-c">Contato</label><input class="inp" id="pf-c" maxlength="120" value="${E(f.contato)}"></div>
        <div class="fld"><label for="pf-w">WhatsApp</label><input class="inp" id="pf-w" inputmode="tel" maxlength="20" value="${E(f.whatsapp)}" placeholder="(45) 99999-9999"></div><div class="fld"><label for="pf-m">E-mail (opcional)</label><input class="inp" id="pf-m" maxlength="120" value="${E(f.email)}"></div></div>
      <div class="pp-sec">Plano</div>
      <div class="grid"><div class="fld"><label for="pf-n">Funcionários</label><input class="inp" id="pf-n" type="number" min="1" max="99999" value="${E(f.funcs)}"></div>
        <div class="fld"><label for="pf-p">Plano</label><select class="inp" id="pf-p">${Object.entries(PL).map(([k, p]) => `<option value="${k}" ${k === f.plano ? 'selected' : ''}>${E(p[0])} · ${R(p[1])} por mês · ${E(p[3])}</option>`).join('')}</select></div></div>
      <div id="pf-lim"></div>
      <div class="pp-seg" role="radiogroup" aria-label="Contratação"><label><input type="radio" name="pf-fid" value="0" ${f.fid ? '' : 'checked'}><span><b>Mensal</b><small>preço normal do plano</small></span></label><label><input type="radio" name="pf-fid" value="1" ${f.fid ? 'checked' : ''}><span><b>Plano Fidelidade</b><small>${P.fielMeses} meses com o preço menor do NEXUM PAY</small></span></label></div>
      <div class="pp-sec">Desconto</div>
      <div class="grid"><div class="fld"><label for="pf-d">Desconto na mensalidade (%)</label><input class="inp" id="pf-d" type="number" min="0" max="50" step="0.5" value="${E(f.desc)}"></div>
        <div class="fld"><label for="pf-dm">Vale por</label><select class="inp" id="pf-dm">${[[0, 'Todos os meses'], [1, 'O primeiro mês'], [2, 'Os 2 primeiros meses'], [3, 'Os 3 primeiros meses'], [6, 'Os 6 primeiros meses']].map(([k, n]) => `<option value="${k}" ${+f.descMeses === k ? 'selected' : ''}>${n}</option>`).join('')}</select></div></div>
      <div id="pf-dav"></div>
      <div class="pp-sec">Serviços extras</div>
      <div class="pp-x">
        <label><input type="checkbox" id="pf-rs" ${f.rs ? 'checked' : ''}><span><b>Recrutamento e Seleção</b><small>${R(PRECO_RS)} por mês, junto com o plano</small></span></label>
        <label><input type="checkbox" id="pf-io" ${f.implOn ? 'checked' : ''}><span><b>Implantação</b><small>valor único, no primeiro mês</small></span><input class="inp" id="pf-i" inputmode="decimal" placeholder="R$" value="${f.impl ? E(String(f.impl).replace('.', ',')) : ''}" aria-label="Valor da implantação"></label>
        <label><input type="checkbox" id="pf-to" ${f.treinoH > 0 ? 'checked' : ''}><span><b>Treinamento extra</b><small>horas × valor da hora, no primeiro mês</small></span><input class="inp" id="pf-th" type="number" min="0" max="200" placeholder="horas" value="${f.treinoH || ''}" aria-label="Horas de treinamento"><input class="inp" id="pf-tv" inputmode="decimal" placeholder="R$ por hora" value="${f.treinoV ? E(String(f.treinoV).replace('.', ',')) : ''}" aria-label="Valor da hora"></label>
        <label><input type="checkbox" id="pf-rt" ${f.rsTerc ? 'checked' : ''}><span><b>Recrutamento terceirizado</b><small>${R(servPreco('rs_candidato', 200))} por candidato e ${R(servPreco('rs_contratado', 400))} por contratado, só quando acontecer</small></span></label>
        <label><span><b>Outro serviço por mês</b><small>opcional</small></span><input class="inp" id="pf-omn" style="width:170px" maxlength="60" placeholder="Nome" value="${E(f.outroMN)}"><input class="inp" id="pf-om" inputmode="decimal" placeholder="R$ por mês" value="${f.outroM ? E(String(f.outroM).replace('.', ',')) : ''}" aria-label="Valor por mês"></label>
        <label><span><b>Outro serviço único</b><small>opcional, no primeiro mês</small></span><input class="inp" id="pf-oun" style="width:170px" maxlength="60" placeholder="Nome" value="${E(f.outroUN)}"><input class="inp" id="pf-ou" inputmode="decimal" placeholder="R$" value="${f.outroU ? E(String(f.outroU).replace('.', ',')) : ''}" aria-label="Valor único"></label>
      </div>
      <div class="pp-sec">Datas e observações</div>
      <div class="grid"><div class="fld"><label for="pf-ini">Primeira mensalidade</label><input class="inp" id="pf-ini" type="month" value="${E(f.inicio)}"></div><div class="fld"><label for="pf-val">Proposta válida até</label><input class="inp" id="pf-val" type="date" value="${E(f.validade)}"></div></div>
      <div class="fld"><label for="pf-o">Observações (opcional)</label><textarea class="inp" id="pf-o" rows="2" maxlength="600" placeholder="Ex.: implantação assistida na primeira semana">${E(f.obs)}</textarea></div>`;
    const ler = () => { const n = v => r2(typeof num === 'function' ? num(v) : parseFloat(String(v).replace(/\./g, '').replace(',', '.')) || 0);
      Object.assign(FM, { empresa: $('#pf-e', c).value.trim(), contato: $('#pf-c', c).value.trim(), whatsapp: $('#pf-w', c).value.trim(), email: $('#pf-m', c).value.trim(), funcs: Math.max(1, Math.floor(+$('#pf-n', c).value || 1)), plano: $('#pf-p', c).value,
        fid: (c.querySelector('[name="pf-fid"]:checked') || {}).value === '1', desc: Math.min(50, Math.max(0, +$('#pf-d', c).value || 0)), descMeses: +$('#pf-dm', c).value || 0, rs: $('#pf-rs', c).checked,
        implOn: $('#pf-io', c).checked, impl: $('#pf-io', c).checked ? n($('#pf-i', c).value) : 0, treinoH: $('#pf-to', c).checked ? Math.max(0, +$('#pf-th', c).value || 0) : 0, treinoV: n($('#pf-tv', c).value), rsTerc: $('#pf-rt', c).checked,
        outroMN: $('#pf-omn', c).value.trim(), outroM: n($('#pf-om', c).value), outroUN: $('#pf-oun', c).value.trim(), outroU: n($('#pf-ou', c).value), inicio: $('#pf-ini', c).value || hojeBR().slice(0, 7), validade: $('#pf-val', c).value, obs: $('#pf-o', c).value.trim() });
      const lim = PL[FM.plano][2]; $('#pf-lim', c).innerHTML = FM.funcs > lim ? `<div class="pp-av">${SV(IP.info, 16)}<div>${FM.funcs} funcionários passam do limite do plano ${E(PL[FM.plano][0])} (${E(PL[FM.plano][3])}). <button class="btn sec sm" id="pf-sug" type="button">Usar o plano certo</button></div></div>` : '';
      const sug = $('#pf-sug', c); if (sug) sug.onclick = () => { $('#pf-p', c).value = FM.funcs <= 10 ? 'essencial' : FM.funcs <= 50 ? 'profissional' : 'empresa'; ler(); };
      $('#pf-dav', c).innerHTML = FM.fid && FM.desc > 0 ? `<div class="pp-av">${SV(IP.info, 16)}<div>O Plano Fidelidade já tem desconto. Este desconto a mais não é aplicado sozinho pelo NEXUM PAY: depois do aceite, ajuste a mensalidade da empresa.</div></div>` : '';
      resumo(); };
    $$('input,select,textarea', c).forEach(x => x.addEventListener('input', ler));
    $$('input[type=radio],input[type=checkbox],select', c).forEach(x => x.addEventListener('change', ler));
    $('#pf-v', c).onchange = e => { const v = e.target.value; FM.vinc = v; FM.tid = ''; FM.leadId = ''; FM.cnpj = '';
      if (v.startsWith('t:')) { const t = (A.tenants || []).find(x => x.id === v.slice(2)); if (t) { FM.tid = t.id; FM.cnpj = t.cnpj || ''; $('#pf-e', c).value = t.nome || ''; $('#pf-w', c).value = t.telefone || ''; $('#pf-m', c).value = t.email || ''; if (PL[t.plano]) $('#pf-p', c).value = t.plano;
          const n = A.colab && A.colab[t.id]; if (+n > 0) $('#pf-n', c).value = typeof n === 'object' ? (n.n || n.total || 10) : n; } }
      else if (v.startsWith('l:')) { const l = (P.leads || []).find(x => x.id === v.slice(2)); if (l) { FM.leadId = l.id; $('#pf-c', c).value = l.nome || ''; $('#pf-e', c).value = l.empresa || ''; $('#pf-w', c).value = l.whatsapp || ''; if (+l.funcionarios > 0) { $('#pf-n', c).value = +l.funcionarios; const k = +l.funcionarios <= 10 ? 'essencial' : +l.funcionarios <= 50 ? 'profissional' : 'empresa'; $('#pf-p', c).value = k; } } }
      ler(); };
    ler();
  }
  function resumo() {
    const c = D.getElementById('pp-r'); if (!c || !FM) return;
    const k = calc(FM), mostra = k.cada.length > 12 ? k.cada.slice(0, 12) : k.cada;
    c.innerHTML = `<h3><span class="ic">${SV(IP.olho, 17)}</span>Como fica</h3>
      <div class="pp-tot"><small>Mensalidade${k.d && k.dm ? ` nos ${k.dm === 1 ? 'primeiro mês' : k.dm + ' primeiros meses'}` : ''}</small><b>${R(k.mensal1)}</b><span>${k.d ? `com ${String(k.d).replace('.', ',')}% de desconto${k.dm ? `, depois ${R(k.mensal)}` : ''}` : 'por mês'}${k.unicos ? ` · ${R(k.unicos)} a mais no primeiro mês` : ''}</span>
        <div class="l2"><div><small>Primeiro mês</small><b>${R(k.cada[0] ? k.cada[0].total : 0)}</b></div><div><small>Total em ${k.n} meses</small><b>${R(k.total)}</b></div></div></div>
      <ul class="pp-it">${k.itens.map(i => `<li><span><b style="white-space:normal">${E(i[0])}</b><small>${E(i[1])}</small></span><b>${i[2] === 'demanda' ? 'sob demanda' : R(i[3]) + (i[2] === 'mensal' ? '/mês' : '')}</b></li>`).join('')}</ul>
      <table class="pp-t"><thead><tr><th>Mês</th><th class="n">Mensalidade</th><th class="n">Extras</th><th class="n">Total</th></tr></thead><tbody>${mostra.map(x => `<tr><td>${E(mesCurto(x.m))}</td><td class="n">${R(x.mensal)}</td><td class="n">${x.extra ? R(x.extra) : '—'}</td><td class="n"><b>${R(x.total)}</b></td></tr>`).join('')}</tbody><tfoot><tr><td>Total</td><td></td><td></td><td class="n">${R(k.total)}</td></tr></tfoot></table>
      ${k.economia > 0 ? `<p class="hint" style="margin:8px 0 0">O cliente economiza ${R(k.economia)} com o desconto.</p>` : ''}
      <div class="pp-ac"><button class="btn" id="pp-pdf">${SV(IP.baixar, 16)}Baixar o PDF com o link</button><button class="btn sec" id="pp-wa">${SV(IP.wa, 16)}Mandar o link no WhatsApp</button><button class="btn sec" id="pp-lk">${SV(IP.link, 16)}Copiar o link para aceitar</button><button class="btn sec" id="pp-novo" type="button">${SV(IP.novo, 16)}Começar outra proposta</button></div>
      <div id="pp-lkv"></div>
      ${P.srv === false ? `<div class="pp-av">${SV(IP.info, 16)}<div>O aceite pelo link ainda não está ligado no servidor. Até você colar o item 1 do pacote PARTES-27-dez-lucro-anuncios-proposta, o cliente vê a proposta e um botão para avisar pelo WhatsApp que aceitou.</div></div>` : ''}`;
    $('#pp-pdf', c).onclick = () => acao('pdf'); $('#pp-wa', c).onclick = () => acao('wa'); $('#pp-lk', c).onclick = () => acao('link');
    $('#pp-novo', c).onclick = () => { FM = F0(); ULT = { chave: '', tok: '' }; const f = D.getElementById('pp-f'); if (f) formulario(f); };
    if (ULT.tok && ULT.chave === chaveForm()) mostrarLink(`${SITE}?t=${ULT.tok}`);
  }
  const chaveForm = () => JSON.stringify(FM);
  function valida() {
    if (!FM.empresa && !FM.contato) return 'Informe a empresa ou o nome do contato.';
    if (!/^\d{4}-\d{2}-\d{2}$/.test(FM.validade || '') || FM.validade < hojeBR()) return 'A validade precisa ser hoje ou depois.';
    if (!/^\d{4}-\d{2}$/.test(FM.inicio || '')) return 'Informe o mês da primeira mensalidade.';
    if (FM.implOn && !(FM.impl > 0)) return 'Informe o valor da implantação ou desmarque.';
    return '';
  }
  async function criarLink() {
    const ch = chaveForm(); if (ULT.tok && ULT.chave === ch) return ULT;
    const k = calc(FM), tok = [...crypto.getRandomValues(new Uint8Array(18))].map(b => b.toString(16).padStart(2, '0')).join(''), em = new Date().toISOString();
    const numero = `PRP-${hojeBR().replace(/-/g, '')}-${tok.slice(0, 4).toUpperCase()}`;
    const pub = { tipo: 'nova', origem: 'painel', numero, empresa: FM.empresa.slice(0, 120), contato: FM.contato.slice(0, 120), plano: FM.plano, funcionarios: FM.funcs, fidelidade: !!FM.fid, fielMeses: FM.fid ? P.fielMeses : 0, rs: !!FM.rs,
      meses: k.n, desconto: k.d, descMeses: k.dm, mensal: k.mensal1, mensalDepois: k.mensal, mensalCheio: r2(k.pl[1] + (FM.rs ? PRECO_RS : 0)), unicos: k.unicos, total: k.total, economia: k.economia,
      itens: k.itens.map(i => ({ n: String(i[0]).slice(0, 80), d: String(i[1]).slice(0, 200), tipo: i[2], v: i[3] })), cada: k.cada.map(c => ({ m: c.m, v: c.mensal, x: c.extra, t: c.total })),
      inicio: FM.inicio, validade: FM.validade, obs: FM.obs.slice(0, 600), criadoPor: nomeEu(), criadoEm: em, aberturas: 0 };
    await FB.db.doc(`propostasWeb/${tok}`).set(pub);
    await FB.db.doc(`propostasWebInt/${tok}`).set({ tipo: 'nova', origem: 'painel', tid: FM.tid || '', leadId: FM.leadId || '', whatsapp: soD(FM.whatsapp), email: FM.email.slice(0, 120), cnpj: FM.cnpj || '', criadoPor: nomeEu(), criadoPorEmail: String((A.user && A.user.email) || '').toLowerCase(), criadoEm: em }).catch(eng);
    ULT = { chave: ch, tok, numero, pub }; return ULT;
  }
  function mostrarLink(u) { const c = D.getElementById('pp-lkv'); if (c) c.innerHTML = `<div class="pp-ln"><input class="inp" readonly value="${E(u)}" aria-label="Link da proposta"><a class="pp-ib" href="${E(u)}" target="_blank" rel="noopener" title="Abrir" aria-label="Abrir a proposta">${SV(IP.olho, 15)}</a></div>`; }
  async function acao(qual) {
    const er = valida(); if (er) return toast(er, true);
    const b = D.getElementById(qual === 'pdf' ? 'pp-pdf' : qual === 'wa' ? 'pp-wa' : 'pp-lk'); if (b) b.disabled = true;
    let wj = null; if (qual === 'wa') wj = W.open('', '_blank'); /* abre já, senão o navegador bloqueia a janela */
    try {
      const u = await criarLink(), link = `${SITE}?t=${u.tok}`; mostrarLink(link);
      if (qual === 'pdf') { const doc = await pdf(u.pub, link); doc.save(`Proposta NEXUM ${u.numero} - ${(u.pub.empresa || u.pub.contato || 'cliente').replace(/[\\/:*?"<>|]+/g, '').slice(0, 40)}.pdf`); toast('PDF baixado. O link já está nele.'); }
      else if (qual === 'link') { (navigator.clipboard ? navigator.clipboard.writeText(link) : Promise.reject()).then(() => toast('Link copiado.')).catch(() => toast('Selecione e copie o link abaixo.')); }
      else { const t = soD(FM.whatsapp), k = calc(FM), msg = `Olá${FM.contato ? ', ' + FM.contato.split(' ')[0] : ''}! Aqui é ${nomeEu()}, da NEXUM. Segue a proposta${FM.empresa ? ' para a ' + FM.empresa : ''}: plano ${PL[FM.plano][0]}, ${R(k.mensal1)} por mês${k.unicos ? ` e ${R(k.unicos)} no primeiro mês` : ''}. Você vê o valor de cada mês e aceita por este link: ${link}`;
        const url = `https://wa.me/${t.length >= 10 ? (t.length <= 11 ? '55' + t : t) : ''}?text=${encodeURIComponent(msg)}`; if (wj) wj.location = url; else W.open(url, '_blank'); }
    } catch (e) { if (wj) try { wj.close(); } catch (x) { } toast(/permission/i.test(e.code || e.message) ? 'O banco recusou gravar a proposta. Confira se entrou com a conta da proprietária.' : (e.code || e.message), true); }
    if (b) b.disabled = false;
  }

  /* ---------- PDF ---------- */
  async function jsPDFc() { if (W.jspdf) return W.jspdf.jsPDF; await new Promise((ok, er) => { const s = D.createElement('script'); s.src = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js'; s.onload = ok; s.onerror = () => er(new Error('Não consegui carregar o gerador de PDF. Confira a internet.')); D.head.appendChild(s); }); return W.jspdf.jsPDF; }
  let _lg = null;
  function logo() { if (_lg) return Promise.resolve(_lg); const src = typeof LOGO_MARCA !== 'undefined' ? LOGO_MARCA : ''; if (!src) return Promise.resolve(null);
    return new Promise(ok => { const im = new Image(); im.onload = () => { const c = D.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; const g = c.getContext('2d'); g.fillStyle = '#0A1733'; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0); _lg = { data: c.toDataURL('image/jpeg', .92), w: c.width, h: c.height }; ok(_lg); }; im.onerror = () => ok(null); im.src = src; }); }
  async function pdf(p, link) {
    const J = await jsPDFc(), doc = new J({ unit: 'mm', format: 'a4', compress: true }), lg = await logo(), pub = P.pub || {};
    const Wd = 210, M = 16, azul = [26, 92, 255], tinta = [10, 23, 51], cinza = [100, 108, 130], linha = [228, 232, 240], ouro = [201, 164, 92], verde = [15, 138, 95];
    const topo = () => { doc.setFillColor(...tinta); doc.rect(0, 0, Wd, 38, 'F'); doc.setFillColor(...ouro); doc.rect(0, 38, Wd, .8, 'F');
      if (lg) { const h = 11, w = h * lg.w / lg.h; doc.addImage(lg.data, 'JPEG', M, 13.5, w, h); } else { doc.setTextColor(255); doc.setFont('helvetica', 'bold'); doc.setFontSize(20); doc.text('NEXUM', M, 22); }
      doc.setTextColor(255); doc.setFont('helvetica', 'bold'); doc.setFontSize(13); doc.text('PROPOSTA COMERCIAL', Wd - M, 18, { align: 'right' });
      doc.setFont('helvetica', 'normal'); doc.setFontSize(9); doc.setTextColor(190, 200, 225); doc.text(`Nº ${p.numero}  ·  ${dBR(p.criadoEm.slice(0, 10))}`, Wd - M, 24.5, { align: 'right' }); };
    let y = 0; const novaPag = () => { doc.addPage(); topo(); y = 50; }, precisa = h => { if (y + h > 270) novaPag(); };
    topo(); y = 52;
    doc.setFont('helvetica', 'normal'); doc.setFontSize(8); doc.setTextColor(...cinza); doc.text('PREPARADA PARA', M, y); doc.text('VÁLIDA ATÉ', 150, y);
    doc.setFont('helvetica', 'bold'); doc.setFontSize(15); doc.setTextColor(...tinta); doc.text(doc.splitTextToSize(p.empresa || p.contato || 'Cliente', 125)[0], M, y + 7); doc.setFontSize(11.5); doc.text(dBR(p.validade), 150, y + 7);
    doc.setFont('helvetica', 'normal'); doc.setFontSize(9.5); doc.setTextColor(...cinza); doc.text([p.contato, FM && telFmt(FM.whatsapp), FM && FM.email].filter(Boolean).join('  ·  ') || ' ', M, y + 13); doc.text(`Atendimento: ${p.criadoPor}`, 150, y + 13);
    y += 22;
    /* quatro caixas de resumo */
    const k4 = [['PLANO', PL[p.plano][0], `${p.funcionarios} funcionário(s)`], ['CONTRATAÇÃO', p.fidelidade ? 'Plano Fidelidade' : 'Mensal', p.fidelidade ? `${p.fielMeses} meses` : 'renova todo mês'], ['MENSALIDADE', R(p.mensal), p.desconto ? `${String(p.desconto).replace('.', ',')}% de desconto${p.descMeses ? ` por ${p.descMeses} ${p.descMeses === 1 ? 'mês' : 'meses'}` : ''}` : 'por mês'], [`TOTAL EM ${p.meses} MESES`, R(p.total), p.unicos ? `inclui ${R(p.unicos)} de extras` : 'todas as mensalidades']];
    const bw = (Wd - 2 * M - 9) / 4;
    k4.forEach(([r, v, d], i) => { const x = M + i * (bw + 3), on = i === 3; doc.setFillColor(...(on ? azul : [246, 248, 252])); doc.setDrawColor(...(on ? azul : linha)); doc.roundedRect(x, y, bw, 25, 2.5, 2.5, 'FD');
      doc.setFont('helvetica', 'normal'); doc.setFontSize(7); doc.setTextColor(...(on ? [215, 228, 255] : cinza)); doc.text(r, x + 4, y + 6.5);
      doc.setFont('helvetica', 'bold'); doc.setFontSize(12); doc.setTextColor(...(on ? [255, 255, 255] : tinta)); doc.text(doc.splitTextToSize(v, bw - 6)[0], x + 4, y + 14);
      doc.setFont('helvetica', 'normal'); doc.setFontSize(7.5); doc.setTextColor(...(on ? [215, 228, 255] : cinza)); doc.text(doc.splitTextToSize(d, bw - 6)[0], x + 4, y + 20.5); });
    y += 34;
    /* o que está na proposta */
    doc.setFont('helvetica', 'bold'); doc.setFontSize(11.5); doc.setTextColor(...tinta); doc.text('O que está na proposta', M, y); y += 4;
    doc.setFillColor(243, 246, 252); doc.rect(M, y, Wd - 2 * M, 8, 'F'); doc.setFontSize(8); doc.setTextColor(...cinza); doc.text('ITEM', M + 3, y + 5.5); doc.text('COBRANÇA', 142, y + 5.5); doc.text('VALOR', Wd - M - 3, y + 5.5, { align: 'right' }); y += 8;
    p.itens.forEach(i => { const ds = doc.splitTextToSize(i.d, 118); precisa(9 + ds.length * 4);
      doc.setFont('helvetica', 'bold'); doc.setFontSize(10); doc.setTextColor(...tinta); doc.text(doc.splitTextToSize(i.n, 118)[0], M + 3, y + 6);
      doc.setFont('helvetica', 'normal'); doc.setFontSize(8.3); doc.setTextColor(...cinza); doc.text(ds, M + 3, y + 10.5);
      doc.setFontSize(9.5); doc.setTextColor(...tinta); doc.text(i.tipo === 'mensal' ? 'por mês' : i.tipo === 'unico' ? 'uma vez' : 'sob demanda', 142, y + 6); doc.text(i.tipo === 'demanda' ? '—' : R(i.v), Wd - M - 3, y + 6, { align: 'right' });
      y += 8 + ds.length * 4; doc.setDrawColor(...linha); doc.line(M, y, Wd - M, y); });
    if (p.desconto) { y += 6; doc.setFont('helvetica', 'normal'); doc.setFontSize(9.5); doc.setTextColor(...verde); doc.text(`Desconto de ${String(p.desconto).replace('.', ',')}% na mensalidade${p.descMeses ? ` nos ${p.descMeses === 1 ? 'primeiro mês' : p.descMeses + ' primeiros meses'}` : ' em todos os meses'}${p.economia > 0 ? `: economia de ${R(p.economia)}` : ''}.`, M, y); y += 2; }
    y += 8;
    /* valor de cada mês */
    precisa(20 + Math.ceil(p.cada.length / 2) * 6.4);
    doc.setFont('helvetica', 'bold'); doc.setFontSize(11.5); doc.setTextColor(...tinta); doc.text('Valor de cada mês', M, y); y += 4;
    const metade = Math.ceil(p.cada.length / 2), cw = (Wd - 2 * M - 6) / 2;
    [0, 1].forEach(col => { const x0 = M + col * (cw + 6); let yy = y; doc.setFillColor(243, 246, 252); doc.rect(x0, yy, cw, 7, 'F'); doc.setFont('helvetica', 'normal'); doc.setFontSize(7.5); doc.setTextColor(...cinza); doc.text('MÊS', x0 + 2.5, yy + 4.8); doc.text('MENSALIDADE', x0 + 30, yy + 4.8); doc.text('TOTAL', x0 + cw - 2.5, yy + 4.8, { align: 'right' }); yy += 7;
      p.cada.slice(col * metade, (col + 1) * metade).forEach(c => { doc.setFontSize(9); doc.setTextColor(...tinta); doc.text(mesCurto(c.m), x0 + 2.5, yy + 4.6); doc.text(R(c.v) + (c.x ? ` + ${R(c.x)}` : ''), x0 + 30, yy + 4.6); doc.setFont('helvetica', 'bold'); doc.text(R(c.t), x0 + cw - 2.5, yy + 4.6, { align: 'right' }); doc.setFont('helvetica', 'normal'); yy += 6.4; doc.setDrawColor(...linha); doc.line(x0, yy, x0 + cw, yy); }); });
    y += 7 + metade * 6.4 + 4;
    doc.setFont('helvetica', 'bold'); doc.setFontSize(10.5); doc.setTextColor(...tinta); doc.text(`Total em ${p.meses} meses: ${R(p.total)}`, Wd - M, y, { align: 'right' }); y += 10;
    /* o que o plano tem e condições */
    const bul = (t, l) => { doc.setFontSize(9.2); precisa(9 + l.reduce((h, x) => h + doc.splitTextToSize(x, Wd - 2 * M - 6).length * 4.4 + 1.6, 0)); doc.setFont('helvetica', 'bold'); doc.setFontSize(11.5); doc.setTextColor(...tinta); doc.text(t, M, y); y += 6.5; doc.setFont('helvetica', 'normal'); doc.setFontSize(9.2);
      l.forEach(x => { const ls = doc.splitTextToSize(x, Wd - 2 * M - 6); precisa(ls.length * 4.4 + 1.6); doc.setFillColor(...azul); doc.circle(M + 1.2, y - 1.1, .9, 'F'); doc.setTextColor(55, 62, 85); doc.text(ls, M + 4.5, y); y += ls.length * 4.4 + 1.6; }); y += 3; };
    bul('O que está incluído no NEXUM RH', ['Ponto pelo rosto com prova de vida e localização da loja', 'Espelho de ponto, banco de horas e escalas', 'Folha com INSS, IRRF e FGTS e holerite assinado pelo celular', 'Portal do Colaborador e admissão digital com documentos por foto', 'Modelos de contratos e termos da CLT, várias lojas e gerentes', 'Arquivos AFD e AEJ da Portaria 671 e suporte pelo chat e pelo WhatsApp']);
    bul('Condições', [`Pagamento pelo NEXUM PAY, por PIX, boleto ou cartão. A primeira mensalidade é de ${mesCurto(p.inicio)}.`,
      p.fidelidade ? `Plano Fidelidade de ${p.fielMeses} meses: sair antes do fim do prazo gera multa igual às mensalidades que faltam, como no contrato do Plano Fidelidade.` : 'Contratação mensal, nas condições do contrato de uso do NEXUM RH.',
      p.unicos ? 'Os serviços únicos são cobrados junto com a primeira mensalidade.' : '', 'Aceitar esta proposta não gera cobrança. Depois do aceite, a NEXUM envia o contrato e o link de pagamento.', `Proposta válida até ${dBR(p.validade)}.`].filter(Boolean));
    if (p.obs) { precisa(14); doc.setFont('helvetica', 'bold'); doc.setFontSize(11.5); doc.setTextColor(...tinta); doc.text('Observações', M, y); y += 6; doc.setFont('helvetica', 'normal'); doc.setFontSize(9.5); doc.setTextColor(55, 62, 85); const t = doc.splitTextToSize(p.obs, Wd - 2 * M).slice(0, 10); doc.text(t, M, y); y += t.length * 4.6 + 4; }
    /* aceitar */
    precisa(26); doc.setFillColor(236, 242, 255); doc.setDrawColor(...azul); doc.roundedRect(M, y, Wd - 2 * M, 22, 2.5, 2.5, 'FD');
    doc.setFont('helvetica', 'bold'); doc.setFontSize(10.5); doc.setTextColor(...tinta); doc.text('Para aceitar, abra o link e toque em Aceitar a proposta:', M + 5, y + 8);
    doc.setFont('helvetica', 'normal'); doc.setFontSize(8.6); doc.setTextColor(...azul); doc.textWithLink(link.replace('https://', ''), M + 5, y + 15, { url: link });
    y += 28;
    const n = doc.getNumberOfPages(); for (let i = 1; i <= n; i++) { doc.setPage(i); doc.setDrawColor(...linha); doc.line(M, 284, Wd - M, 284); doc.setFont('helvetica', 'normal'); doc.setFontSize(7.5); doc.setTextColor(...cinza);
      doc.text([pub.razao || 'NEXUM', pub.cnpj ? 'CNPJ ' + pub.cnpj : '', pub.whatsapp ? 'WhatsApp ' + pub.whatsapp : '', 'vendas.nexumdp.com.br'].filter(Boolean).join('  ·  '), M, 289); doc.text(`Página ${i} de ${n}`, Wd - M, 289, { align: 'right' }); }
    return doc;
  }
  W.NXPP27 = { calc, pdf: (p, l) => pdf(p, l), form: () => FM };

  /* ---------- lista das propostas feitas aqui ---------- */
  function situ(x) { if (x.aceita && x.aceita.em) return ['ac', 'Aceita', IP.ok]; const v = Date.parse(String(x.validade || '').slice(0, 10) + 'T23:59:59-03:00'); if (!isNaN(v) && v < Date.now()) return ['ve', 'Vencida', IP.relogio]; if (+x.aberturas > 0) return ['ab', `Aberta ${x.aberturas}x`, IP.olho]; return ['env', 'Ainda não abriu', IP.relogio]; }
  function desenharLista(el) {
    if (!el) return; const l = P.lista || [];
    el.innerHTML = P.erroLista && !l.length ? `<div class="pp-vz">Não consegui ler as propostas (${E(P.erroLista)}).</div>` : !l.length ? '<div class="pp-vz">Nenhuma proposta feita por aqui ainda.</div>'
      : `<div class="tbl-wrap"><table class="pp-t"><thead><tr><th>Proposta</th><th>Cliente</th><th class="n">Mensalidade</th><th>Situação</th><th class="n"></th></tr></thead><tbody>${l.map(x => { const s = situ(x); return `<tr><td><b>${E(x.numero || '—')}</b><small style="display:block;color:var(--mut)">${E((PL[x.plano] || [x.plano])[0])}${x.fidelidade ? ' · Fidelidade' : ''} · ${E(dBR(String(x.criadoEm || '').slice(0, 10)))}</small></td><td><b>${E(x.empresa || '—')}</b><small style="display:block;color:var(--mut)">${E(x.contato || '')}</small></td><td class="n">${R(x.mensal)}</td><td><span class="pp-st ${s[0]}">${SV(s[2], 13)}${E(s[1])}</span>${x.aceita && x.aceita.em ? `<small style="display:block;color:var(--mut);margin-top:3px">por ${E(x.aceita.nome || '')} em ${E(new Date(x.aceita.em).toLocaleString('pt-BR').slice(0, 17))}</small>` : x.ultimaAberturaEm ? `<small style="display:block;color:var(--mut);margin-top:3px">última vez em ${E(new Date(x.ultimaAberturaEm).toLocaleString('pt-BR').slice(0, 17))}</small>` : ''}</td>
        <td class="n"><button class="pp-ib" data-cp="${E(x.id)}" title="Copiar o link" aria-label="Copiar o link">${SV(IP.link, 15)}</button> <button class="pp-ib" data-pd="${E(x.id)}" title="Baixar o PDF" aria-label="Baixar o PDF">${SV(IP.baixar, 15)}</button> <a class="pp-ib" href="${SITE}?t=${E(x.id)}" target="_blank" rel="noopener" title="Ver como o cliente vê" aria-label="Ver como o cliente vê">${SV(IP.olho, 15)}</a></td></tr>`; }).join('')}</tbody></table></div>`;
    $$('[data-cp]', el).forEach(b => b.onclick = () => { const u = `${SITE}?t=${b.dataset.cp}`; (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(() => toast('Link copiado.')).catch(() => toast(u)); });
    $$('[data-pd]', el).forEach(b => b.onclick = async () => { const x = l.find(y => y.id === b.dataset.pd); if (!x || !Array.isArray(x.itens)) return; b.disabled = true; try { const ant = FM; FM = { ...(FM || {}), whatsapp: '', email: '' }; const d = await pdf(x, `${SITE}?t=${x.id}`); FM = ant; d.save(`Proposta NEXUM ${x.numero}.pdf`); } catch (e) { toast(e.message, true); } b.disabled = false; });
  }
})();
