/* =====================================================================
   CRM > Ficha do cliente: ofertas para a empresa (23/12/2026, pedido da
   Wevellen). Três botões na ficha:
   - Oferecer fidelidade: plano com o preço da fidelidade (link do NEXUM PAY
     para escolher e assinar).
   - Oferecer upgrade: plano maior, com proposta online (link para contratar).
   - Oferecer proposta com link: plano, meses e desconto (até 20% para a
     equipe), com proposta online.
   Cada oferta vai, à escolha de quem envia:
   - para o NEXUM PAY da empresa (aparece quando ela entra com a matrícula),
   - para os Avisos do NEXUM RH da empresa (sino, só o administrador vê),
   - por e-mail (pelo conector; se ele não mandar, abre o e-mail pronto).
   Grava em tenants/{empresa}/ofertasNexum (precisa das regras novas, v16).
   A proposta online usa a mesma coleção de sempre (propostasWeb).
   Voltar: tirar a linha <script src="crm-ofertas-23dez.js"> do crm.html.
   ===================================================================== */
(function () {
  'use strict';
  const W = window, D = document;
  if (typeof C === 'undefined' || typeof modal !== 'function' || W.__crmOf23) return;
  W.__crmOf23 = true;
  const q = (s, r) => (r || D).querySelector(s), qa = (s, r) => [...(r || D).querySelectorAll(s)];
  const eng = e => { try { self.__eng && self.__eng(e); } catch (x) { } };
  const fx = (f, ...a) => { try { return f(...a); } catch (e) { eng(e); } };
  const tx = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const real = v => { try { return brl(v); } catch (e) { return 'R$ ' + (+v || 0).toFixed(2).replace('.', ','); } };
  const r2 = v => Math.round((+v || 0) * 100) / 100;
  const ehDono = () => { try { return dono(); } catch (e) { return false; } };
  const agoraISO = () => { try { return agora(); } catch (e) { return new Date().toISOString(); } };
  const dia = n => { const d = new Date(Date.now() + n * 864e5); return new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); };
  const dataBR = s => { try { return new Date(String(s).slice(0, 10) + 'T12:00:00').toLocaleDateString('pt-BR'); } catch (e) { return s; } };
  const pnome = s => String(s || '').trim().split(/\s+/)[0] || '';
  const PAY = 'https://pay.nexumdp.com.br/', SITE = 'https://rh.nexumdp.com.br/proposta.html';
  const ORDEM = ['essencial', 'profissional', 'empresa'];
  const NOMES = { essencial: 'Ponto Essencial', profissional: 'Profissional', empresa: 'Empresarial' };
  const LIM = { essencial: 'até 10 funcionários', profissional: 'até 50 funcionários', empresa: 'funcionários ilimitados' };
  const PRECO = k => { try { return +((PLANOS[k] || [])[1]) || { essencial: 189, profissional: 349, empresa: 589 }[k] || 0; } catch (e) { return { essencial: 189, profissional: 349, empresa: 589 }[k] || 0; } };
  const FID_PADRAO = { meses: 12, planos: [{ k: 'essencial', nome: 'Ponto Essencial', cheio: 189, fiel: 149 }, { k: 'profissional', nome: 'Profissional', cheio: 349, fiel: 299 }, { k: 'empresa', nome: 'Empresarial', cheio: 589, fiel: 539 }] };
  const TIPOS = { fidelidade: ['Oferecer fidelidade', 'escudo', 'Plano Fidelidade'], upgrade: ['Oferecer upgrade', 'subir', 'Upgrade de plano'], proposta: ['Oferecer proposta com link', 'doc', 'Proposta'] };
  let CFG = { validadeDias: 7, descontoPadrao: 0, assinatura: 'Qualquer dúvida, é só responder. Equipe NEXUM' };
  const carregarCfg = () => FB.db.doc('plataforma/crm').get().then(s => { const o = (s.exists && s.data().ofertas) || {}; CFG = { ...CFG, ...o }; }).catch(() => { });
  let payApi = '', fidCache = null;
  async function precosFid() {
    if (fidCache && Date.now() - fidCache.em < 300000) return fidCache.d;
    let d = null;
    try { if (!payApi) { const j = await (await fetch(PAY + 'api.json', { cache: 'no-store' })).json(); payApi = String(j.api || '').replace(/\/+$/, ''); }
      if (payApi) { const r = await fetch(payApi + '/api/fidelidadePrecos', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ origem: 'NEXUM_RH' }) }); if (r.ok) d = await r.json(); } } catch (e) { d = null; }
    if (!d || !Array.isArray(d.planos) || !d.planos.length) d = { ...FID_PADRAO, padrao: true };
    fidCache = { em: Date.now(), d }; return d;
  }
  const fidAtiva = t => !!(t && t.fidelidade && !t.fidelidade.encerradaEm);
  const tenantPorId = id => (C.tenants || []).find(t => t.id === id) || null;

  /* ---------------- bloco na ficha ---------------- */
  function decorarFichas() {
    qa('.fx-a:not([data-of])').forEach(a => {
      a.dataset.of = '1';
      const root = a.closest('.md-b') || a.closest('#ar-gv') || a.parentNode, hint = q('.fx-h .hint', root) || q('.fx-h p', root);
      const m = hint && /código\s+([^\s·]+)/.exec(hint.textContent || ''), t = m && tenantPorId(m[1]);
      if (!t) return;
      const box = D.createElement('section'); box.className = 'of-bx'; box.dataset.tid = t.id;
      box.innerHTML = `<div class="of-h"><b>${I('presente')}Ofertas para o cliente</b><small>Vão para o NEXUM PAY, para os Avisos do NEXUM RH e por e-mail</small></div>
        <div class="of-bs">${Object.entries(TIPOS).map(([k, [n, ic]]) => `<button type="button" class="of-b" data-of="${k}"><span>${I(ICN[ic] ? ic : 'doc')}</span><b>${n}</b><small>${k === 'fidelidade' ? (fidAtiva(t) ? 'Já está na fidelidade' : 'Desconto em troca de permanência') : k === 'upgrade' ? (t.plano === 'empresa' ? 'Já está no maior plano' : 'Plano maior, com link para contratar') : 'Plano, meses e desconto, com link'}</small></button>`).join('')}</div>
        <div class="of-ls" id="of-ls-${tx(t.id)}"></div>`;
      a.after(box);
      qa('[data-of]', box).forEach(b => b.onclick = () => compor(b.dataset.of, t));
      listarEnviadas(t, q('.of-ls', box));
    });
  }
  new MutationObserver(() => { if (D.querySelector('.fx-a:not([data-of])')) fx(decorarFichas); }).observe(D.body, { childList: true, subtree: true });
  async function listarEnviadas(t, el) {
    if (!el) return;
    try { const s = await FB.db.collection(`tenants/${t.id}/ofertasNexum`).orderBy('criadoEm', 'desc').limit(5).get();
      const l = s.docs.map(d => ({ id: d.id, ...d.data() })); if (!l.length) return;
      el.innerHTML = `<h5>Ofertas enviadas</h5>${l.map(o => { const vis = [o.vistoPayEm ? 'vista no PAY ' + new Date(o.vistoPayEm).toLocaleDateString('pt-BR') : '', o.vistoRhEm ? 'vista no RH ' + new Date(o.vistoRhEm).toLocaleDateString('pt-BR') : ''].filter(Boolean).join(' · ');
        return `<div class="of-li"><span class="of-st ${o.status === 'cancelada' ? 'x' : vis ? 'ok' : ''}"></span><div><b>${tx(o.titulo || TIPOS[o.tipo] && TIPOS[o.tipo][2] || 'Oferta')}</b><small>${new Date(o.criadoEm).toLocaleDateString('pt-BR')} · ${tx(o.por || '')}${o.validade ? ' · vale até ' + dataBR(o.validade) : ''}${o.status === 'cancelada' ? ' · cancelada' : vis ? ' · ' + tx(vis) : ' · ainda não vista'}</small></div>${o.link ? `<a class="btn ghost sm" href="${tx(o.link)}" target="_blank" rel="noopener">Ver</a>` : ''}${o.status === 'enviada' ? `<button type="button" class="btn ghost sm" data-ofc="${tx(o.id)}" title="O cliente deixa de ver esta oferta">Cancelar</button>` : ''}</div>`; }).join('')}`;
      qa('[data-ofc]', el).forEach(b => b.onclick = async () => {
        if (!(await (typeof nxConfirm === 'function' ? nxConfirm : (m) => confirm(m))('A oferta some do NEXUM PAY e dos Avisos do NEXUM RH do cliente. O link da proposta online continua abrindo até a validade.', { titulo: 'Cancelar esta oferta?', sim: 'Cancelar a oferta', nao: 'Manter' }))) return;
        b.disabled = true;
        try { await FB.db.doc(`tenants/${t.id}/ofertasNexum/${b.dataset.ofc}`).update({ status: 'cancelada', canceladaEm: agoraISO(), canceladaPor: C.user.email });
          try { W.__ar && W.__ar.registrarLog && W.__ar.registrarLog('Cancelou uma oferta para a ' + (t.nome || t.id)); } catch (x) { eng(x); }
          toast('Oferta cancelada.'); listarEnviadas(t, el);
        } catch (e) { b.disabled = false; toast(/permission/i.test(e && (e.code || e.message) || '') ? 'Falta colar as regras novas do banco (pacote v16, item 2).' : 'Não foi possível cancelar agora.', true); }
      });
    } catch (e) { /* sem as regras novas a lista fica escondida */ }
  }

  /* ---------------- montar a oferta ---------------- */
  async function compor(tipo, t) {
    await carregarCfg();
    const atual = t.plano || 'essencial', acima = ORDEM.slice(ORDEM.indexOf(atual) + 1), validade = dia(+CFG.validadeDias || 7);
    if (tipo === 'upgrade' && !acima.length) return toast('Esta empresa já está no maior plano.', true);
    if (tipo === 'fidelidade' && fidAtiva(t)) return toast('Esta empresa já está no Plano Fidelidade.', true);
    const fid = tipo === 'fidelidade' ? await precosFid() : null;
    const planos = tipo === 'upgrade' ? acima : ORDEM;
    const plano0 = tipo === 'upgrade' ? acima[0] : atual;
    const lim = ehDono() ? 50 : 20;
    const email = String(t.email || '').trim(), contato = pnome(t.responsavel) || '';
    const campos = tipo === 'fidelidade'
      ? `<div class="fld"><label for="of-pl">Plano na fidelidade</label><select class="inp" id="of-pl">${(fid.planos || []).map(p => `<option value="${tx(p.k)}" ${p.k === atual ? 'selected' : ''}>${tx(p.nome)}: de ${real(p.cheio)} por ${real(p.fiel)} por mês</option>`).join('')}</select></div><p class="hint" style="margin:-4px 0 12px">Permanência de ${+fid.meses || 12} meses. A empresa escolhe e assina no NEXUM PAY com a matrícula; o contrato vai em PDF por e-mail.${fid.padrao ? ' Preços padrão (o NEXUM PAY não respondeu agora).' : ''}</p>`
      : `<div class="of-g"><div class="fld"><label for="of-pl">${tipo === 'upgrade' ? 'Novo plano' : 'Plano'}</label><select class="inp" id="of-pl">${planos.map(k => `<option value="${k}" ${k === plano0 ? 'selected' : ''}>${NOMES[k]} (${LIM[k]}): ${real(PRECO(k))}</option>`).join('')}</select></div>
        <div class="fld"><label for="of-me">Meses</label><select class="inp" id="of-me">${[1, 3, 6, 12].map(n => `<option value="${n}">${n} ${n === 1 ? 'mês' : 'meses'}</option>`).join('')}</select></div>
        <div class="fld"><label for="of-de">Desconto (%)</label><input class="inp" type="number" id="of-de" min="0" max="${lim}" value="${tipo === 'upgrade' ? 0 : Math.min(lim, +CFG.descontoPadrao || 0)}"></div>
        <div class="fld"><label for="of-va">Vale até</label><input class="inp" type="date" id="of-va" value="${validade}"></div></div>
        <div class="of-res" id="of-res"></div>`;
    modal(TIPOS[tipo][0], `<div class="of-emp"><b>${tx(t.nome)}</b><span>${tx(NOMES[atual] || atual)} hoje${fidAtiva(t) ? ' · na fidelidade' : ''}${t.responsavel ? ' · ' + tx(t.responsavel) : ''}</span></div>
      ${campos}
      <div class="fld"><label for="of-tx">Mensagem para a empresa</label><textarea class="inp" id="of-tx" rows="7"></textarea><small class="hint">O link entra no fim da mensagem sozinho.</small></div>
      <div class="fld"><label>Enviar para</label><div class="of-ch">
        <label><input type="checkbox" id="of-cpay" checked><span><b>NEXUM PAY</b><small>Aparece quando a empresa entra com a matrícula</small></span></label>
        <label><input type="checkbox" id="of-crh" checked><span><b>Avisos do NEXUM RH</b><small>No sino do sistema, para o administrador</small></span></label>
        <label><input type="checkbox" id="of-cem" ${email ? 'checked' : ''}><span><b>E-mail</b><input class="inp" id="of-em" type="email" value="${tx(email)}" placeholder="e-mail da empresa"></span></label></div></div>`,
      { largo: true, foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="of-ok">Enviar oferta</button>', onMount: m => { const md = m.closest('.md') || m; md.classList.add('of-md'); cabecalho(md, TIPOS[tipo][1], tipo === 'fidelidade' ? 'A empresa escolhe e assina o Plano Fidelidade no NEXUM PAY.' : tipo === 'upgrade' ? 'Plano maior para a empresa, com link para ver e contratar.' : 'Proposta com plano, meses e desconto, com link para ver e contratar.');
        const v = id => q('#' + id, md);
        const dados = () => {
          const k = v('of-pl').value;
          if (tipo === 'fidelidade') { const p = (fid.planos || []).find(x => x.k === k) || {}; return { plano: k, mensal: r2(p.fiel), cheio: r2(p.cheio), meses: +fid.meses || 12, total: r2(p.fiel), desconto: 0, validade };
          }
          const meses = +v('of-me').value || 1, des = Math.max(0, Math.min(lim, +v('of-de').value || 0)), cheio = PRECO(k), mensal = r2(cheio * (1 - des / 100));
          return { plano: k, meses, desconto: des, cheio, mensal, total: r2(mensal * meses), validade: v('of-va').value || validade };
        };
        const textoPadrao = () => { const d = dados(), ola = `Olá${contato ? ', ' + contato : ''}!`;
          if (tipo === 'fidelidade') return `${ola} Preparamos para a ${t.nome} o Plano Fidelidade do NEXUM RH: o ${NOMES[d.plano]} sai de ${real(d.cheio)} por ${real(d.mensal)} por mês, por ${d.meses} meses de permanência.\n\nPara escolher e assinar, é só entrar no NEXUM PAY com a sua matrícula. O desconto já vale nas próximas faturas e o contrato chega em PDF por e-mail.\n\nA oferta vale até ${dataBR(d.validade)}. ${CFG.assinatura || ''}`.trim();
          if (tipo === 'upgrade') return `${ola} A ${t.nome} está crescendo no NEXUM RH. O plano ${NOMES[d.plano]} (${LIM[d.plano]}) sai por ${real(d.mensal)} por mês${d.desconto ? ` (com ${d.desconto}% de desconto)` : ''} e libera mais recursos para a sua equipe.\n\nVeja a proposta e aceite pelo link abaixo. A oferta vale até ${dataBR(d.validade)}. ${CFG.assinatura || ''}`.trim();
          return `${ola} Segue a proposta da NEXUM para a ${t.nome}: plano ${NOMES[d.plano]} (${LIM[d.plano]}) por ${real(d.mensal)} por mês${d.meses > 1 ? `, ${d.meses} meses, total de ${real(d.total)}` : ''}${d.desconto ? `, com ${d.desconto}% de desconto` : ''}.\n\nVeja e aceite pelo link abaixo. A proposta vale até ${dataBR(d.validade)}. ${CFG.assinatura || ''}`.trim(); };
        let editou = false;
        const atualizar = () => { const d = dados(), r = v('of-res'); if (r) r.innerHTML = `<div><span>Mensalidade</span><b>${real(d.mensal)}</b></div>${d.meses > 1 ? `<div><span>Total em ${d.meses} meses</span><b>${real(d.total)}</b></div>` : ''}${d.desconto ? `<div><span>Desconto</span><b>${d.desconto}%</b></div>` : ''}<div><span>Hoje paga</span><b>${real(+t.mensalidade > 0 ? +t.mensalidade : PRECO(atual) + (t.recrutamento && typeof PRECO_RS !== 'undefined' ? PRECO_RS : 0))}</b></div>`; if (!editou) v('of-tx').value = textoPadrao(); };
        v('of-tx').oninput = () => { editou = true; };
        qa('select,input[type=number],input[type=date]', md).forEach(x => x.addEventListener('input', atualizar));
        const de = v('of-de'); if (de) de.addEventListener('change', () => { if (+de.value > lim) { de.value = lim; toast(`O desconto máximo é ${lim}%.`, true); atualizar(); } });
        atualizar();
        v('of-ok').onclick = async () => {
          const d = dados(), cPay = v('of-cpay').checked, cRh = v('of-crh').checked, cEm = v('of-cem').checked, para = v('of-em').value.trim();
          if (!cPay && !cRh && !cEm) return toast('Escolha pelo menos um lugar para enviar.', true);
          if (cEm && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(para)) return toast('Confira o e-mail.', true);
          if (tipo !== 'fidelidade' && d.validade < dia(0)) return toast('A data de validade já passou.', true);
          const bt = v('of-ok'); bt.disabled = true; bt.textContent = 'Enviando…';
          try { await enviarOferta(tipo, t, d, v('of-tx').value.trim(), { cPay, cRh, cEm, para }); }
          catch (e) { toast(e.message || String(e), true); }
          finally { if (bt.isConnected) { bt.disabled = false; bt.textContent = 'Enviar oferta'; } }
        };
      } });
  }

  function cabecalho(md, ic, sub) { setTimeout(() => { const mi = q('.ap-mi', md); if (mi && ICN[ic]) mi.innerHTML = I(ic); const tx2 = q('.ap-mtx', md); if (tx2 && !q('.ap-ms', tx2)) { const p = D.createElement('p'); p.className = 'ap-ms'; p.textContent = sub; tx2.appendChild(p); } }, 0); }
  async function criarPropostaWeb(t, d, titulo) {
    const tok = [...crypto.getRandomValues(new Uint8Array(18))].map(b => b.toString(16).padStart(2, '0')).join('');
    const hoje = new Date().toISOString().slice(0, 10).replace(/-/g, ''), numero = `PRP-${hoje}-${tok.slice(0, 4).toUpperCase()}`;
    /* 29/12: a proposta da oferta é do tipo 'nova' (a página tem o botão Aceitar e o servidor só registra o aceite, sem mudar
       o plano). Quem mandou conclui no CRM (crm-ofertas-aceite-29dez.js): o plano muda e a venda entra no NEX dessa pessoa. */
    const meses = Math.max(1, +d.meses || 1), mes0 = new Date(), cada = [];
    for (let k = 0; k < Math.min(meses, 24); k++) { const m = new Date(mes0.getFullYear(), mes0.getMonth() + k, 1); cada.push({ m: `${m.getFullYear()}-${String(m.getMonth() + 1).padStart(2, '0')}`, v: d.mensal, x: 0, t: d.mensal }); }
    const atual = t.plano || '', mensAtual = +t.mensalidade > 0 ? +t.mensalidade : PRECO(atual);
    const itens = [{ n: `NEXUM RH · Plano ${NOMES[d.plano] || d.plano}`, d: `${LIM[d.plano] || ''}${d.desconto ? `, com ${d.desconto}% de desconto (de ${real(d.cheio)} por ${real(d.mensal)})` : ''}`.slice(0, 200), tipo: 'mensal', v: d.mensal }];
    await FB.db.doc(`propostasWeb/${tok}`).set({ tipo: 'nova', origem: 'oferta', ofertaTipo: titulo.indexOf('Upgrade') === 0 ? 'upgrade' : 'proposta', numero, empresa: String(t.nome || '').slice(0, 120), contato: String(t.responsavel || '').slice(0, 120),
      plano: d.plano, planoAtual: atual, mensalAtual: r2(mensAtual), rs: !!t.recrutamento, fidelidade: false, meses, desconto: d.desconto, descMeses: 0, mensal: d.mensal, mensalDepois: d.mensal, mensalCheio: d.cheio || d.mensal, unicos: 0, total: d.total,
      economia: r2(Math.max(0, ((d.cheio || d.mensal) - d.mensal) * meses)), itens, cada, validade: d.validade, obs: '', criadoPor: C.nome, criadoEm: agoraISO(), aberturas: 0 });
    await FB.db.doc(`propostasWebInt/${tok}`).set({ tipo: 'nova', origem: 'oferta', tid: t.id, conv: 'tenant:' + t.id, criadoPor: C.nome, criadoPorEmail: String(C.user.email || '').toLowerCase(), criadoEm: agoraISO() }).catch(eng);
    return { link: `${SITE}?t=${tok}`, numero };
  }

  async function enviarOferta(tipo, t, d, texto, ch) {
    const titulo = tipo === 'fidelidade' ? `Plano Fidelidade: ${NOMES[d.plano]} por ${real(d.mensal)} por mês` : tipo === 'upgrade' ? `Upgrade para o plano ${NOMES[d.plano]}` : `Proposta: plano ${NOMES[d.plano]} por ${real(d.mensal)} por mês`;
    const R = [];
    let link = '', numero = '';
    if (tipo === 'fidelidade') link = `${PAY}?fidelidade=1&sistema=NEXUM_RH&plano=${encodeURIComponent(d.plano)}`;
    else { try { const p = await criarPropostaWeb(t, d, titulo); link = p.link; numero = p.numero; } catch (e) { throw new Error('Não consegui criar a proposta online: ' + (e.code || e.message)); } }
    const corpo = `${texto}\n\n${tipo === 'fidelidade' ? 'Escolher e assinar' : 'Ver e aceitar a proposta'}: ${link}`;
    if (ch.cPay || ch.cRh) {
      try { await FB.db.collection(`tenants/${t.id}/ofertasNexum`).add({ tipo, titulo: titulo.slice(0, 140), texto: texto.slice(0, 1500), link, numero, plano: d.plano, mensal: d.mensal, cheio: d.cheio, meses: d.meses, desconto: d.desconto, total: d.total, validade: d.validade, status: 'enviada', canais: { pay: !!ch.cPay, rh: !!ch.cRh, email: ch.cEm ? ch.para : '' }, por: C.nome, porEmail: C.user.email, criadoEm: agoraISO() });
        if (ch.cPay) R.push(['ok', 'NEXUM PAY', 'Aparece quando a empresa entrar com a matrícula.']);
        if (ch.cRh) R.push(['ok', 'Avisos do NEXUM RH', 'Aparece no sino quando o administrador abrir o sistema.']);
      } catch (e) { const msg = /permission/i.test(String(e.code || e.message)) ? 'Falta colar as regras novas do banco (pacote v16, item 2).' : (e.code || e.message);
        if (ch.cPay) R.push(['x', 'NEXUM PAY', msg]); if (ch.cRh) R.push(['x', 'Avisos do NEXUM RH', msg]); }
    }
    let mailto = '';
    if (ch.cEm) {
      const assunto = `${TIPOS[tipo][2]} NEXUM RH: ${t.nome}`.slice(0, 120);
      mailto = `mailto:${encodeURIComponent(ch.para)}?subject=${encodeURIComponent(assunto)}&body=${encodeURIComponent(corpo)}`;
      try { if (typeof conector !== 'function') throw new Error('sem conector');
        const j = await conector('/api/nx/email', { tid: t.id, para: ch.para, nome: t.nome, assunto, titulo: TIPOS[tipo][2], texto: corpo });
        if (j && j.erro) throw new Error(j.erro);
        R.push(['ok', 'E-mail', `Enviado para ${ch.para}.`]); mailto = '';
      } catch (e) { R.push(['warn', 'E-mail', 'O envio automático não respondeu. Use o botão abaixo para mandar pelo seu e-mail, com o texto pronto.']); }
    }
    try { const L = W.__ar && W.__ar.registrarLog; if (L) await L(`Mandou oferta (${TIPOS[tipo][2]}) para a ${t.nome}: ${titulo}`); } catch (e) { eng(e); }
    modal('Oferta enviada', `<div class="of-rs">${R.map(([s, n, d]) => `<div class="${s}"><span>${I(s === 'ok' ? 'okc' : 'alerta')}</span><div><b>${tx(n)}</b><small>${tx(d)}</small></div></div>`).join('')}</div>
      <div class="of-lk"><span>Link da oferta${numero ? ' · ' + tx(numero) : ''}</span><a href="${tx(link)}" target="_blank" rel="noopener">${tx(link)}</a></div>`,
      { foot: `${mailto ? `<a class="btn sec" href="${tx(mailto)}" id="of-mt">Abrir no meu e-mail</a>` : ''}<button class="btn sec" id="of-cp">Copiar mensagem</button><button class="btn" data-close>Pronto</button>`, onMount: m => { const md = m.closest('.md') || m; cabecalho(md, 'okc', 'Veja onde a oferta chegou e o link para acompanhar.');
        q('#of-cp', md).onclick = async () => { try { await navigator.clipboard.writeText(corpo); toast('Mensagem copiada.'); } catch (e) { toast('Não consegui copiar.', true); } }; } });
  }
  W.crmOferta = (tipo, tid) => { const t = tenantPorId(tid); if (t) compor(tipo, t); };

  const css = `.of-bx{margin:14px 0;border:1px solid #EEDDA6;border-radius:16px;padding:14px;background:linear-gradient(180deg,#FBF4DF,var(--card) 60%)}
.of-h{display:flex;flex-direction:column;gap:2px;margin-bottom:10px}.of-h b{display:flex;gap:8px;align-items:center;font-size:14.5px}.of-h b .i{color:#9A7B1C}.of-h small{color:var(--mut);font-size:12px}
.of-bs{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.of-b{display:flex;flex-direction:column;gap:3px;align-items:flex-start;text-align:left;border:1px solid var(--line);background:var(--card);border-radius:12px;padding:10px 12px;cursor:pointer;font:inherit;color:var(--txt)}
.of-b:hover{border-color:#C9D6F5;box-shadow:0 6px 16px rgba(10,23,51,.07)}.of-b>span{width:30px;height:30px;border-radius:9px;display:grid;place-items:center;background:#0A1733;color:#E9CF7A;margin-bottom:4px}.of-b>span .i{width:16px;height:16px}
.of-b b{font-size:13px}.of-b small{font-size:11.5px;color:var(--mut)}
.of-ls h5{margin:12px 0 6px;font-size:11px;letter-spacing:.1em;text-transform:uppercase;color:#8A6A12}.of-li{display:flex;gap:10px;align-items:center;padding:7px 0;border-top:1px solid var(--line2)}.of-li>div{flex:1;min-width:0}.of-li b{display:block;font-size:13px}.of-li small{color:var(--mut);font-size:12px}
.of-st{width:8px;height:8px;border-radius:50%;background:#D4AF37;flex:none}.of-st.ok{background:var(--ok)}.of-st.x{background:#B9BCCB}
.of-emp{display:flex;flex-direction:column;gap:2px;padding:10px 12px;border-radius:12px;background:var(--soft);border:1px solid var(--line2);margin-bottom:14px}.of-emp span{font-size:12.5px;color:var(--mut)}
.of-g{display:grid;grid-template-columns:2fr 1fr 1fr 1.2fr;gap:10px}
.of-res{display:flex;gap:8px;flex-wrap:wrap;margin:-2px 0 12px}.of-res>div{flex:1;min-width:120px;border:1px solid var(--line);border-radius:12px;padding:8px 12px}.of-res span{display:block;font-size:11.5px;color:var(--mut)}.of-res b{font-size:16px}
.of-ch{display:grid;gap:8px}.of-ch label{display:flex;gap:10px;align-items:flex-start;border:1px solid var(--line);border-radius:12px;padding:10px 12px;cursor:pointer}.of-ch input[type=checkbox]{margin-top:3px}.of-ch b{display:block;font-size:13.5px}.of-ch small{display:block;color:var(--mut);font-size:12px}.of-ch span{flex:1}.of-ch .inp{margin-top:6px}
.of-rs{display:grid;gap:8px}.of-rs>div{display:flex;gap:10px;align-items:flex-start;padding:10px 12px;border-radius:12px;border:1px solid var(--line)}.of-rs .ok{background:var(--ok-s);border-color:transparent}.of-rs .ok>span{color:var(--ok)}.of-rs .x{background:var(--bad-s);border-color:transparent}.of-rs .x>span{color:var(--bad)}.of-rs .warn{background:var(--warn-s);border-color:transparent}.of-rs .warn>span{color:var(--warn)}
.of-rs b{display:block;font-size:13.5px}.of-rs small{color:var(--txt);opacity:.8;font-size:12.5px}
.of-lk{margin-top:12px;padding:10px 12px;border-radius:12px;background:var(--soft);border:1px solid var(--line2);font-size:12.5px;word-break:break-all}.of-lk span{display:block;color:var(--mut);margin-bottom:3px}
html.ar-esc .of-bx{background:linear-gradient(180deg,#2A2312,var(--card) 60%);border-color:#5C4A1A}
@media (max-width:760px){.of-bs{grid-template-columns:1fr}.of-g{grid-template-columns:1fr 1fr}}`;
  const st = D.createElement('style'); st.id = 'crm-of-css'; st.textContent = css; D.head.appendChild(st);
  fx(decorarFichas);
})();
