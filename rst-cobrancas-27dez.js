/* =====================================================================
   Cobranças da seleção terceirizada (27/12/2026, pedido da Wevellen, item 5 do Recrutamento)
   Portal da Equipe (Solution) e Painel do Dono, grupo FINANCEIRO > "Cobranças da seleção".
   - Cada candidato que a NEXUM apresenta a um cliente (R$ 200) e cada contratado (R$ 400) vira sozinho
     uma cobrança esperando aprovação, uma só por pessoa no pedido. Quem cria é o servidor do NEXUM PAY
     (de hora em hora e quando esta tela abre), lendo os pedidos da Seleção terceirizada.
   - "Aprovar e enviar": confere o cliente do NEXUM PAY (achado pela empresa do NEXUM RH ou pelo CNPJ;
     sem cadastro, informe a matrícula), cria uma fatura avulsa com boleto e PIX, manda o e-mail ao
     cliente e deixa o texto pronto do WhatsApp para quem aprovou enviar.
   - "Sem cobrança": pede o motivo (cortesia, desistência). Só a proprietária volta para pendente.
   - Na tela Seleção terceirizada: cada candidato mostra a situação da cobrança e o "Link Asaas" e o
     "Registrar pagamento" antigos pedem confirmação quando o pedido já tem cobrança pelo NEXUM PAY.
   Servidor: rotas rstFila, rstAprovar, rstRecusar, rstVoltar (NEXUM PAY, /saude rst RST-27-dez):
   para o Financeiro, o Coordenador e a proprietária.
   Voltar: tirar a linha <script src="rst-cobrancas-27dez.js"> do index.html.
   ===================================================================== */
(function () {
  'use strict';
  if (typeof NAV === 'undefined' || typeof go !== 'function' || window.__rp27) return;
  window.__rp27 = true;
  const W = window, D = document, X = W.EQX, V = 'rstpay';
  const ok = f => { try { return f(); } catch (e) { self.__eng && __eng(e); return undefined; } };
  const E = s => (typeof esc === 'function' ? esc(s) : String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])));
  const SV = (d, n = 18) => `<svg viewBox="0 0 24 24" width="${n}" height="${n}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const IC = {
    sel: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 11h6M19 8v6"/>',
    check: '<path d="M20 6 9 17l-5-5"/>', nao: '<circle cx="12" cy="12" r="9"/><path d="m5.6 5.6 12.8 12.8"/>',
    wa: '<path d="M21 11.5a8.4 8.4 0 0 1-12.4 7.4L3 20.5l1.6-5.4A8.4 8.4 0 1 1 21 11.5z"/><path d="M8.5 9.5c.5 2.3 2.7 4.5 5 5l1.2-1.2 2 .9-.4 1.6c-3.6.4-8.3-4.3-7.9-7.9l1.6-.4.9 2z"/>',
    copiar: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1"/>',
    atualizar: '<path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/>', voltar: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>',
    aviso: '<path d="M12 3 2 21h20z"/><path d="M12 10v5M12 18h.01"/>', link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
    predio: '<rect x="4" y="3" width="16" height="18" rx="1.5"/><path d="M9 7h1M14 7h1M9 11h1M14 11h1M9 15h1M14 15h1M10 21v-3h4v3"/>'
  };
  const st = D.createElement('style');
  st.textContent = `.rp27-hero{display:flex;gap:14px;align-items:center;flex-wrap:wrap}.rp27-hero>div{flex:1;min-width:240px}
.rp27-k{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin:12px 0}.rp27-k>div{border:1px solid var(--line,#E2E8F0);border-radius:12px;padding:12px 14px;background:var(--card,#fff)}.rp27-k b{display:block;font-size:22px}.rp27-k span{font-size:12.5px;color:var(--mut,#64748B)}
.rp27-f{display:flex;gap:8px;flex-wrap:wrap;margin:6px 0 12px}.rp27-f button{padding:7px 14px;border-radius:999px;border:1px solid var(--line,#E2E8F0);background:var(--card,#fff);font-weight:600;cursor:pointer;color:inherit}.rp27-f button.on{background:#0B1F4D;color:#fff;border-color:#0B1F4D}
.rp27-p{border:1px solid var(--line,#E2E8F0);border-radius:14px;padding:14px 16px;margin-bottom:12px;background:var(--card,#fff)}.rp27-ph{display:flex;gap:10px;flex-wrap:wrap;align-items:flex-start}.rp27-ph>div{flex:1;min-width:240px}.rp27-ph h3{margin:0;font-size:16px}
.rp27-s{font-size:12.5px;color:var(--mut,#64748B)}.rp27-cl{display:flex;gap:8px;align-items:center;margin-top:8px;font-size:13px;padding:8px 10px;border-radius:10px;background:#EEF3FF;color:#1E3A8A}.rp27-cl.sem{background:#FEF3C7;color:#92400E}
.rp27-it{display:flex;gap:10px;align-items:flex-start;padding:9px 0;border-top:1px solid var(--line,#EEF2F7)}.rp27-it:first-of-type{border-top:0}.rp27-it>div{flex:1;min-width:0}.rp27-it input{margin-top:4px;width:18px;height:18px}
.rp27-v{font-weight:700;white-space:nowrap}.rp27-av{display:flex;gap:6px;align-items:flex-start;margin-top:4px;font-size:12.5px;color:#92400E}.rp27-bt{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}.rp27-bt .btn,.rp27-ac .btn{display:inline-flex;gap:6px;align-items:center}
.rp27-tl{margin:10px 0 0;padding:10px 12px;border-radius:10px;background:var(--bg2,#F8FAFC);font-size:13.5px}.rp27-tl table{width:100%;border-collapse:collapse}.rp27-tl td{padding:3px 0}.rp27-tl td.n{text-align:right;font-weight:600}
.rp27-tx{margin-top:8px;font-size:13px;background:var(--bg2,#F8FAFC);border:1px dashed var(--line,#CBD5E1);border-radius:10px;padding:8px 10px;white-space:pre-wrap}.rp27-vz{padding:14px;border:1px dashed var(--line,#CBD5E1);border-radius:12px;color:var(--mut,#64748B);font-size:13.5px}
.rp27-ac{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}.rp27-pl{display:inline-block;margin-top:4px;padding:2px 8px;border-radius:999px;font-size:11.5px;font-weight:600;background:#EEF2F7;color:#334155}.rp27-pl.PENDENTE{background:#FEF3C7;color:#92400E}.rp27-pl.COBRADO{background:#DCFCE7;color:#166534}.rp27-pl.RECUSADO{background:#F1F5F9;color:#64748B}
.rp27-bn{display:flex;gap:10px;align-items:flex-start;padding:10px 14px;border-radius:12px;background:#EEF3FF;color:#1E3A8A;font-size:13.5px;margin-bottom:12px}.rp27-bn .btn{margin-left:auto}
@media (max-width:760px){.rp27-k{grid-template-columns:repeat(2,minmax(0,1fr))}}`;
  D.head.appendChild(st);

  /* ---------- servidor do NEXUM PAY ---------- */
  let payUrl = '';
  async function urlPay() {
    if (payUrl) return payUrl;
    try { const x = await FB.db.doc('plataforma/publico').get(); payUrl = String((x.exists && x.data().payUrl) || '').replace(/\/+$/, ''); } catch (er) { /* segue */ }
    if (!payUrl) { try { const j = await (await fetch('https://pay.nexumdp.com.br/api.json', { cache: 'no-store' })).json(); payUrl = String(j.api || '').replace(/\/+$/, ''); } catch (er) { /* segue */ } }
    return payUrl;
  }
  async function payApi(rota, d) {
    const u = await urlPay(); if (!u) throw new Error('O servidor do NEXUM PAY ainda não foi ligado.');
    const tok = await FB.auth.currentUser.getIdToken();
    const r = await fetch(`${u}/api/dono/${rota}`, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + tok }, body: JSON.stringify(d || {}) });
    let j = {}; try { j = await r.json(); } catch (er) { /* sem corpo */ }
    if (!r.ok) throw Object.assign(new Error(r.status === 404 ? 'As cobranças da seleção terceirizada precisam do servidor novo do NEXUM PAY. Falta a proprietária colar o item 3 do pacote mais novo.' : j.erro || 'O NEXUM PAY não respondeu. Tente de novo.'), { status: r.status, codigo: j.codigo });
    return j;
  }

  /* ---------- tela ---------- */
  const brl0 = v => (typeof brl === 'function' ? brl(v) : (Number(v) || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }));
  const dBr = s => (s ? String(s).slice(0, 10).split('-').reverse().join('/') : '');
  const hoje0 = () => new Date(Date.now() - 3 * 3600e3).toISOString().slice(0, 10);
  const mais = n => { const d = new Date(hoje0() + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
  let L = null, carregando = false, filtro = 'pendentes';
  const marcados = new Set();
  async function carregar(el, atualizar) {
    if (carregando) return; carregando = true;
    try { L = await payApi('rstFila', atualizar ? { atualizar: true } : {}); L.erro = ''; } catch (e) { L = { erro: e.message, status: e.status }; }
    carregando = false; if (A.view === V) desenhar(el || D.getElementById('view'));
  }
  const preco = t => (L && L.precos && L.precos[t] ? L.precos[t].preco : 0);
  function desenhar(el) {
    if (!el) return;
    if (!L) { el.innerHTML = '<section class="panel"><p class="hint" style="margin:0">Buscando as cobranças da seleção terceirizada no NEXUM PAY…</p></section>'; return; }
    if (L.erro) { el.innerHTML = `<section class="panel"><h2 style="margin:0 0 6px">Cobranças da seleção terceirizada</h2><p class="hint" style="margin:0">${E(L.erro)}</p></section>`; return; }
    const R = L.resumo, ps = L.pedidos.filter(p => filtro === 'todas' || p.pendentes);
    el.innerHTML = `<section class="panel rp27-hero"><div><h2 style="margin:0 0 4px">Cobranças da seleção terceirizada</h2><p class="hint" style="margin:0">Cada candidato que a NEXUM apresenta a um cliente (${E(brl0(preco('candidato')))}) e cada contratado (${E(brl0(preco('contratado')))}) aparece aqui sozinho, uma vez por pessoa. Nada é cobrado do cliente antes de alguém aprovar.</p></div><div style="display:flex;gap:8px;flex-wrap:wrap">${L.podeVoltar ? '<button class="btn ghost" id="rp27-cfg">Ajustes</button>' : ''}<button class="btn sec" id="rp27-at" style="display:inline-flex;gap:6px;align-items:center">${SV(IC.atualizar, 16)}Atualizar</button></div></section>
      <div class="rp27-k"><div><b>${R.pendentes}</b><span>esperando aprovação</span></div><div><b>${E(brl0(R.valorPendente))}</b><span>a cobrar se aprovar tudo</span></div><div><b>${R.cobradosMes}</b><span>cobradas neste mês (${E(brl0(R.valorCobradoMes))})</span></div><div><b>${R.semCobranca}</b><span>marcadas sem cobrança</span></div></div>
      ${L.config && L.config.ligado === false ? '<div class="rp27-bn">' + SV(IC.aviso, 18) + '<span>A criação das cobranças está desligada no NEXUM PAY. Candidatos novos não entram aqui.</span></div>' : ''}
      <div class="rp27-f" role="toolbar" aria-label="Filtrar"><button type="button" data-rpf="pendentes" class="${filtro === 'pendentes' ? 'on' : ''}" aria-pressed="${filtro === 'pendentes'}">Esperando aprovação</button><button type="button" data-rpf="todas" class="${filtro === 'todas' ? 'on' : ''}" aria-pressed="${filtro === 'todas'}">Todos os pedidos</button></div>
      ${ps.length ? ps.map(pedido).join('') : `<div class="rp27-vz">${filtro === 'pendentes' ? 'Nenhuma cobrança esperando aprovação. Quando a NEXUM apresentar um candidato ou a empresa contratar alguém, a cobrança aparece aqui.' : 'Nenhuma cobrança da seleção terceirizada ainda.'}</div>`}`;
    D.getElementById('rp27-at').onclick = () => { L = null; desenhar(el); carregar(el, true); };
    const cfgb = D.getElementById('rp27-cfg'); if (cfgb) cfgb.onclick = ajustes;
    el.querySelectorAll('[data-rpf]').forEach(b => b.onclick = () => { filtro = b.dataset.rpf; desenhar(el); });
    el.querySelectorAll('input[data-rpc]').forEach(c => c.onchange = () => { c.checked ? marcados.add(c.dataset.rpc) : marcados.delete(c.dataset.rpc); desenharBotoes(el, c.dataset.ped); });
    el.querySelectorAll('[data-rpa]').forEach(b => b.onclick = () => aprovar(b.dataset.rpa));
    el.querySelectorAll('[data-rpn]').forEach(b => b.onclick = () => semCobranca(b.dataset.rpn));
    el.querySelectorAll('[data-rpv]').forEach(b => b.onclick = () => voltar(b.dataset.rpv, b));
    L.pedidos.forEach(p => desenharBotoes(el, p.pedidoId));
  }
  const escolhidos = p => p.itens.filter(x => x.situacao === 'PENDENTE' && marcados.has(x.id));
  function desenharBotoes(el, pid) {
    const p = L.pedidos.find(x => x.pedidoId === pid), b = el.querySelector(`[data-rpb="${CSS.escape(pid)}"]`); if (!p || !b) return;
    const sel = escolhidos(p), v = sel.reduce((s, x) => s + preco(x.tipo), 0);
    b.innerHTML = p.pendentes ? `<button class="btn" data-rpa="${E(pid)}" ${sel.length ? '' : 'disabled'}>${SV(IC.check, 16)}Aprovar e enviar${sel.length ? ` ${sel.length} (${E(brl0(v))})` : ''}</button><button class="btn sec" data-rpn="${E(pid)}" ${sel.length ? '' : 'disabled'}>${SV(IC.nao, 16)}Sem cobrança</button>` : '';
    b.querySelectorAll('[data-rpa]').forEach(x => x.onclick = () => aprovar(pid));
    b.querySelectorAll('[data-rpn]').forEach(x => x.onclick = () => semCobranca(pid));
  }
  function pedido(p) {
    const pend = p.itens.filter(x => x.situacao === 'PENDENTE');
    pend.forEach(x => { if (!marcados.has(x.id) && !marcados.has('v:' + x.id)) { marcados.add(x.id); marcados.add('v:' + x.id); } });
    const cl = p.cliente;
    return `<article class="rp27-p"><div class="rp27-ph"><div><h3>${E(p.empresa || 'Empresa')}</h3><div class="rp27-s">Pedido ${E(p.numero || '')}${p.responsavel ? ' · ' + E(p.responsavel) : ''}${p.cnpj ? ' · CNPJ ' + E(p.cnpj) : ''}</div></div>${p.pendentes ? `<span class="pill warn">${p.pendentes} esperando</span>` : '<span class="pill ok">Tudo decidido</span>'}</div>
      <div class="rp27-cl ${cl ? '' : 'sem'}">${SV(IC.predio, 16)}<span>${cl ? `Cobra de <b>${E(cl.nome)}</b> · matrícula ${E(cl.matricula)} <span class="rp27-s">(${E(cl.por)})</span>` : 'Esta empresa ainda não tem cadastro no NEXUM PAY. Para cobrar, a proprietária cadastra a empresa em Clientes (Avulso) e você informa a matrícula ao aprovar.'}</span></div>
      <div style="margin-top:8px">${p.itens.map(x => item(p, x)).join('')}</div>
      <div class="rp27-bt" data-rpb="${E(p.pedidoId)}"></div></article>`;
  }
  function item(p, x) {
    const pend = x.situacao === 'PENDENTE', v = pend ? preco(x.tipo) : x.valor;
    const info = x.situacao === 'COBRADO' ? `Cobrada por ${E(x.decididoPor)} na fatura ${E(x.fatura)}` : x.situacao === 'RECUSADO' ? `Sem cobrança: ${E(x.motivo)} (${E(x.decididoPor)})` : '';
    return `<div class="rp27-it">${pend ? `<input type="checkbox" data-rpc="${E(x.id)}" data-ped="${E(p.pedidoId)}" ${marcados.has(x.id) ? 'checked' : ''} aria-label="Escolher ${E(x.tipoNome)} ${E(x.candidato.nome)}">` : '<span style="width:18px"></span>'}
      <div><b>${E(x.candidato.nome || 'Candidato')}</b> <span class="rp27-s">· ${E(x.tipoNome)}${x.candidato.vaga ? ' · ' + E(x.candidato.vaga) : ''}${x.origemEm ? ' · ' + E(dBr(x.origemEm)) : ''}</span>
        <div><span class="rp27-pl ${E(x.situacao)}">${E(x.situacaoNome)}</span>${x.repetido ? ` <span class="rp27-s">enviado de novo ${x.repetido} vez(es), sem cobrar de novo</span>` : ''}</div>
        ${info ? `<div class="rp27-s" style="margin-top:3px">${info}</div>` : ''}${x.aviso ? `<div class="rp27-av">${SV(IC.aviso, 15)}<span>${E(x.aviso)}</span></div>` : ''}
        ${x.situacao === 'RECUSADO' && L.podeVoltar ? `<div class="rp27-ac"><button class="btn ghost sm" data-rpv="${E(x.id)}">${SV(IC.voltar, 14)}Voltar para aprovação</button></div>` : ''}</div>
      <div class="rp27-v">${v ? E(brl0(v)) : ''}</div></div>`;
  }
  async function aprovar(pid) {
    const p = L.pedidos.find(x => x.pedidoId === pid), sel = p ? escolhidos(p) : []; if (!sel.length) return toast('Marque as cobranças que vai aprovar.', true);
    const ids = sel.map(x => x.id), m0 = (p.cliente && p.cliente.matricula) || '';
    const m = modal('Aprovar e enviar a cobrança', `<p class="hint" style="margin-top:0"><b>${E(p.empresa)}</b> · pedido ${E(p.numero || '')}</p>
      <div class="grid"><div class="fld"><label for="rp27-m">Matrícula do cliente no NEXUM PAY</label><input class="inp" id="rp27-m" value="${E(m0)}" placeholder="M1234567" autocomplete="off"></div><div class="fld"><label for="rp27-d">Vencimento</label><input class="inp" type="date" id="rp27-d" min="${hoje0()}" value="${mais((L.config && L.config.venceDias) || 5)}"></div>
      <div class="fld full"><label for="rp27-o">Observação na fatura (opcional)</label><input class="inp" id="rp27-o" maxlength="80"></div></div>
      <div id="rp27-cf" class="rp27-tl">Conferindo…</div>
      <label class="row" style="gap:8px;margin-top:10px"><input type="checkbox" id="rp27-e" checked> Mandar o e-mail da cobrança ao cliente</label>`,
      { foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="rp27-ok" disabled>Aprovar e enviar</button>' });
    const cf = m.querySelector('#rp27-cf'), okb = m.querySelector('#rp27-ok'), mi = m.querySelector('#rp27-m'), di = m.querySelector('#rp27-d');
    let seq = 0;
    const conferir = async () => {
      const k = ++seq; okb.disabled = true; cf.textContent = 'Conferindo…';
      try { const r = await payApi('rstAprovar', { ids, matricula: mi.value.trim(), vencimento: di.value, conferir: true }); if (k !== seq) return;
        cf.innerHTML = `<div>Cliente: <b>${E(r.cliente)}</b> · ${E(r.sistema)} · ${E(r.matricula)}${r.email ? ' · ' + E(r.email) : ' · sem e-mail cadastrado'}</div><table style="margin-top:6px">${r.linhas.map(l => `<tr><td>${l.quantidade} x ${E(l.nome)}</td><td class="n">${E(brl0(l.valor))}</td></tr>`).join('')}<tr><td><b>Total</b>, vence em ${E(dBr(r.vencimento))}</td><td class="n">${E(brl0(r.total))}</td></tr></table>`;
        okb.textContent = `Cobrar ${brl0(r.total)} de ${r.cliente}`; okb.disabled = false; }
      catch (e) { if (k !== seq) return; cf.innerHTML = `<span style="color:var(--bad,#B91C1C)">${E(e.message)}</span>`; okb.textContent = 'Aprovar e enviar'; }
    };
    let tm; mi.oninput = () => { clearTimeout(tm); tm = setTimeout(conferir, 450); }; di.onchange = conferir; conferir();
    okb.onclick = async () => {
      okb.disabled = true; okb.textContent = 'Cobrando…';
      try {
        const r = await payApi('rstAprovar', { ids, matricula: mi.value.trim(), vencimento: di.value, obs: m.querySelector('#rp27-o').value, enviarEmail: m.querySelector('#rp27-e').checked });
        ids.forEach(i => marcados.delete(i));
        if (typeof logEq === 'function') ok(() => logEq('rst-cobranca', `${p.empresa}: ${ids.length} cobrança(s) aprovada(s), ${brl0(r.valor)}`));
        resultado(r); carregar(D.getElementById('view'));
      } catch (e) { toast(e.message, true); okb.disabled = false; okb.textContent = 'Aprovar e enviar'; if (e.status === 409) { closeModal(); carregar(D.getElementById('view')); } }
    };
  }
  function resultado(r) {
    const em = r.envio && r.envio.email ? (r.envio.email.ok ? 'O e-mail da cobrança foi enviado ao cliente.' : 'O e-mail não foi enviado: ' + (r.envio.email.motivo || 'não marcado.')) : '';
    const m = modal('Cobrança criada', `<p style="margin-top:0"><b>${E(brl0(r.valor))}</b> para <b>${E(r.cliente)}</b>, vence em ${E(dBr(r.vencimento))}. Fatura ${E(r.fatura)}${r.boleto ? ', com boleto e PIX' : ''}.</p>
      ${r.erroBoleto ? `<p class="hint" style="color:var(--bad,#B91C1C)">O boleto não saiu: ${E(r.erroBoleto)}. O cliente ainda paga pelo link do Nexum Pay.</p>` : ''}<p class="hint">${E(em)}</p>
      <p class="hint" style="margin-bottom:4px">Texto pronto para o WhatsApp do cliente (confira e envie você):</p><div class="rp27-tx">${E(r.whatsapp.texto)}</div>`,
      { foot: `<button class="btn sec" id="rp27-cl">${SV(IC.link, 15)} Copiar link</button><button class="btn sec" id="rp27-ct">${SV(IC.copiar, 15)} Copiar texto</button>${r.whatsapp.numero ? `<button class="btn" id="rp27-wa">${SV(IC.wa, 15)} Abrir WhatsApp</button>` : ''}` });
    const cp = async (t, msg) => { try { await navigator.clipboard.writeText(t); toast(msg); } catch (e) { toast('Não deu para copiar. Selecione o texto e copie.', true); } };
    m.querySelector('#rp27-cl').onclick = () => cp(r.link, 'Link copiado.');
    m.querySelector('#rp27-ct').onclick = () => cp(r.whatsapp.texto, 'Texto copiado.');
    const wa = m.querySelector('#rp27-wa'); if (wa) wa.onclick = () => W.open(`https://wa.me/${r.whatsapp.numero}?text=${encodeURIComponent(r.whatsapp.texto)}`, '_blank', 'noopener');
  }
  function semCobranca(pid) {
    const p = L.pedidos.find(x => x.pedidoId === pid), sel = p ? escolhidos(p) : []; if (!sel.length) return toast('Marque o que não vai ser cobrado.', true);
    modal('Sem cobrança', `<p class="hint" style="margin-top:0">${sel.map(x => `${E(x.candidato.nome)} (${E(x.tipoNome)})`).join(', ')}</p><div class="fld"><label for="rp27-mt">Motivo</label><textarea class="inp" id="rp27-mt" maxlength="200" placeholder="Ex.: cortesia combinada com o cliente; candidato desistiu no primeiro dia"></textarea></div>`,
      { foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="rp27-nk">Confirmar sem cobrança</button>', onMount: mm => { mm.querySelector('#rp27-nk').onclick = async ev => {
        const mt = mm.querySelector('#rp27-mt').value.trim(); if (mt.length < 5) return toast('Escreva o motivo.', true); ev.currentTarget.disabled = true;
        try { await payApi('rstRecusar', { ids: sel.map(x => x.id), motivo: mt }); sel.forEach(x => marcados.delete(x.id)); closeModal(); toast('Marcado sem cobrança.'); if (typeof logEq === 'function') ok(() => logEq('rst-cobranca', `${p.empresa}: ${sel.length} sem cobrança (${mt})`)); carregar(D.getElementById('view')); }
        catch (e) { toast(e.message, true); ev.currentTarget.disabled = false; }
      }; } });
  }
  function ajustes() {
    const c = L.config || {};
    modal('Ajustes das cobranças da seleção', `<label class="row" style="gap:8px"><input type="checkbox" id="rp27-lg" ${c.ligado !== false ? 'checked' : ''}> Criar as cobranças sozinho quando a NEXUM apresentar ou a empresa contratar</label>
      <div class="grid" style="margin-top:10px"><div class="fld"><label for="rp27-ds">Contar candidatos apresentados a partir de</label><input class="inp" type="date" id="rp27-ds" value="${E(c.desde || '2026-12-27')}"></div><div class="fld"><label for="rp27-vd">Vencimento padrão (dias depois de aprovar)</label><input class="inp" type="number" min="1" max="30" id="rp27-vd" value="${E(c.venceDias || 5)}"></div></div>
      <p class="hint">Antes dessa data nada entra, para não cobrar de novo o que já foi cobrado à mão na tela Seleção terceirizada. Os preços vêm do catálogo de Serviços extras do NEXUM PAY.</p>`,
      { foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="rp27-sv">Salvar</button>', onMount: mm => { mm.querySelector('#rp27-sv').onclick = async ev => {
        ev.currentTarget.disabled = true;
        try { await payApi('rstConfig', { ligado: mm.querySelector('#rp27-lg').checked, desde: mm.querySelector('#rp27-ds').value, venceDias: Number(mm.querySelector('#rp27-vd').value) || 5 }); closeModal(); toast('Ajustes salvos.'); carregar(D.getElementById('view'), true); }
        catch (e) { toast(e.message, true); ev.currentTarget.disabled = false; }
      }; } });
  }
  async function voltar(id, b) { b.disabled = true; try { await payApi('rstVoltar', { ids: [id] }); toast('Voltou para esperar aprovação.'); carregar(D.getElementById('view')); } catch (e) { toast(e.message, true); b.disabled = false; } }

  /* ---------- menu ---------- */
  if (typeof ICO === 'object') ICO[V] = IC.sel;
  if (!NAV.some(n => n[0] === V)) { let i = NAV.findIndex(n => n[0] === 'cobligar'); if (i < 0) i = NAV.findIndex(n => n[0] === 'pag'); NAV.splice(i < 0 ? NAV.length : i + 1, 0, [V, 'Cobranças da seleção']); }
  if (typeof PAPEL_NX === 'object') ['financeiro', 'coordenador'].forEach(p => { const l = PAPEL_NX[p] && PAPEL_NX[p][1]; if (Array.isArray(l) && !l.includes(V)) l.push(V); });
  if (typeof MENU_GRUPOS !== 'undefined') { const g = MENU_GRUPOS.find(x => x[0] === 'FINANCEIRO'); if (g && !g[1].includes(V)) { let k = g[1].indexOf('cobligar'); if (k < 0) k = g[1].indexOf('pag'); g[1].splice(k < 0 ? g[1].length : k + 1, 0, V); } }
  { const _go = go; go = function (v, ms) {
    if (v !== V) return _go.apply(this, arguments);
    A.view = V; D.querySelectorAll('.side .nav button[data-v]').forEach(b => b.classList.toggle('on', b.dataset.v === V));
    const sd = D.getElementById('side'); if (sd) sd.classList.remove('open'); const tv = D.getElementById('t-view'); if (tv) tv.textContent = 'Cobranças da seleção';
    const el = D.getElementById('view'); if (!el) return; el.innerHTML = ''; desenhar(el); if (!ms || !L) carregar(el); const c = D.querySelector('.content'); if (c && !ms) c.scrollTop = 0;
  }; }
  setTimeout(() => ok(() => { if (A.user && D.getElementById('view') && !D.querySelector(`.side .nav button[data-v="${V}"]`) && typeof podeVer === 'function' && podeVer(V) && typeof renderApp === 'function') renderApp(); }), 0);

  /* ---------- Minha central: atalho com o número esperando ---------- */
  if (X && Array.isArray(X.central)) X.central.push(c => {
    if (!c || c.querySelector('#rp27-c') || !(typeof podeVer === 'function' && podeVer(V))) return;
    let at = c.querySelector('.ecx-at'); const btn = `<button type="button" id="rp27-c"><span>${SV(IC.sel)}</span>Cobranças da seleção</button>`;
    if (at) at.insertAdjacentHTML('beforeend', btn); else { const s = D.createElement('section'); s.className = 'panel'; s.innerHTML = `<div class="ecx-at">${btn}</div>`; c.appendChild(s); }
    const b = c.querySelector('#rp27-c'); if (b) b.onclick = () => go(V);
  });

  /* ---------- tela Seleção terceirizada (rst): situação da cobrança de cada candidato ---------- */
  const NOME = { PENDENTE: 'esperando aprovação', PROCESSANDO: 'sendo cobrada', COBRADO: 'cobrada', RECUSADO: 'sem cobrança' };
  if (typeof vRst === 'function') { const _vr = vRst; vRst = async function (el) {
    await _vr.apply(this, arguments);
    try { await (async () => {
      if (!el || el.querySelector('#rp27-bn')) return;
      const peds = new Map(); try { (await FB.db.collection('rsTerceirizado').get()).docs.forEach(d => peds.set(d.id, d.data())); } catch (e) { return; }
      const pode = typeof podeVer === 'function' && podeVer(V);
      el.insertAdjacentHTML('afterbegin', `<div class="rp27-bn" id="rp27-bn">${SV(IC.sel, 18)}<span>Cada candidato apresentado (${E(brl0(200))}) e cada contratado (${E(brl0(400))}) vira sozinho uma cobrança no NEXUM PAY do cliente, que só sai depois da aprovação em <b>Cobranças da seleção</b>. Os botões de link e de pagamento desta tela continuam para os pedidos antigos.</span>${pode ? '<button class="btn sm" id="rp27-ir">Abrir</button>' : ''}</div>`);
      const ir = el.querySelector('#rp27-ir'); if (ir) ir.onclick = () => go(V);
      el.querySelectorAll('[data-rsc]').forEach(s => { const [pid, cid] = s.dataset.rsc.split('|'), pc = ((peds.get(pid) || {}).payCobranca || {})[cid]; if (!pc) return;
        const t = [pc.candidato ? 'apresentado: ' + (NOME[pc.candidato] || pc.candidato) : '', pc.contratado ? 'contratado: ' + (NOME[pc.contratado] || pc.contratado) : ''].filter(Boolean).join(' · ');
        s.insertAdjacentHTML('afterend', `<div class="hint rp27-pc">Cobrança no NEXUM PAY, ${E(t)}</div>`); });
      // link e pagamento antigos: confirmação quando o pedido já tem cobrança pelo NEXUM PAY (evita cobrar duas vezes)
      el.addEventListener('click', async ev => {
        const b = ev.target.closest('[data-rsas],[data-rsp]'); if (!b || b.dataset.rp27ok) return;
        const pid = b.dataset.rsas || b.dataset.rsp, pc = (peds.get(pid) || {}).payCobranca || {};
        if (!Object.keys(pc).length) return;
        ev.stopImmediatePropagation(); ev.preventDefault();
        const sim = typeof nxConfirm === 'function' ? await nxConfirm('Este pedido já tem cobranças pelo NEXUM PAY (Cobranças da seleção). Gerar outro link ou registrar pagamento aqui pode cobrar o cliente duas vezes. Continuar mesmo assim?') : confirm('Este pedido já tem cobranças pelo NEXUM PAY. Continuar mesmo assim?');
        if (sim) { b.dataset.rp27ok = '1'; b.click(); delete b.dataset.rp27ok; }
      }, true);
    })(); } catch (e) { self.__eng && __eng(e); }
  }; }
  W.eqRstCobrancas = { abrir: () => go(V), dados: () => L };
})();
