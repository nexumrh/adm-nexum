/* =====================================================================
   CRM: oferta aceita pelo cliente, concluída por quem mandou (29/12/2026, pedido da Wevellen)
   "Não tem a opção de aceitar a proposta nem no app nem no link" e "fidelidade e up só se faz
   pelo SOLUTION para eles ganharem a meta". Escolha dela (29/12 17:56): o aceite cai para a
   pessoa que mandou a oferta concluir, e a meta fica com ela.
   Como funciona:
   - A oferta de upgrade ou de proposta (crm-ofertas-23dez.js) grava a proposta como tipo 'nova',
     origem 'oferta'. O cliente aceita pelo link (rh.nexumdp.com.br/proposta.html) ou pelo botão
     Aceitar do NEXUM PAY. O aceite só fica registrado (servidor nexumrh, rota de antes): o plano
     não muda sozinho.
   - Aqui: cartão "Ofertas aceitas para concluir" no Hoje (e na ficha da empresa), só para quem
     mandou (a proprietária vê todas). Aviso na tela quando chega um aceite novo.
   - Concluir: muda o plano e a mensalidade da empresa (tenants, como o "Cliente aceitou") e lança
     o upgrade ou a venda no NEX de quem concluiu (status pendente, a proprietária valida).
     Grava propostasWebInt/{tok}.concluida (quem, quando, plano, mensalidade, NEX).
   Lê propostasWeb e propostasWebInt (origem 'oferta'); grava tenants, nexLancamentos e
   propostasWebInt (regras de antes). Nada a colar. Classes oa29-, window.crmOfertasAceite29.
   Voltar: tirar a linha <script> deste arquivo do crm.html.
   ===================================================================== */
(function () {
  'use strict';
  const AR = window.__ar; if (!AR || typeof C === 'undefined' || typeof modal !== 'function' || window.__crmOA29) return; window.__crmOA29 = true;
  const W = window, D = document, { EXT } = AR;
  const SITE = 'https://rh.nexumdp.com.br/proposta.html';
  const NOMES = { essencial: 'Ponto Essencial', profissional: 'Profissional', empresa: 'Empresarial' };
  const LIMITE = { essencial: 'até 10 funcionários', profissional: 'até 50 funcionários', empresa: 'funcionários ilimitados' };
  const ORDEM = { essencial: 1, profissional: 2, empresa: 3 };
  const eng = e => { try { self.__eng && __eng(e); } catch (x) { } };
  const E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const R = v => { try { return brl(v); } catch (e) { return 'R$ ' + (+v || 0).toFixed(2).replace('.', ','); } };
  const r2 = v => Math.round((+v || 0) * 100) / 100;
  const fd = s => { const d = new Date(s); return isNaN(d) ? '' : d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }) + ' às ' + d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }); };
  const ehDono = () => { try { return dono(); } catch (e) { return false; } };
  const euEmail = () => String((C.user && C.user.email) || (FB.auth && FB.auth.currentUser && FB.auth.currentUser.email) || '').toLowerCase();
  const mesBR = () => new Date().toLocaleDateString('en-CA', { timeZone: 'America/Sao_Paulo' }).slice(0, 7);
  const SV = p => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
  const IC = {
    ok: '<path d="M20 6 9 17l-5-5"/>', feito: '<circle cx="12" cy="12" r="10"/><path d="m8 12 3 3 5-6"/>',
    olho: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    seta: '<path d="M5 12h14M13 6l6 6-6 6"/>', subir: '<path d="M12 19V5M5 12l7-7 7 7"/>',
    cad: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 9h10M7 13h6"/>', nex: '<path d="M4 20V4l16 16V4"/>',
    pay: '<rect x="2.5" y="5.5" width="19" height="13" rx="2.5"/><path d="M2.5 10h19"/>'
  };
  const P = { l: [], int: {}, ouvindo: false, avisados: null };

  function ouvir() {
    if (P.ouvindo || typeof FB === 'undefined' || !FB || !FB.db || !C.user) return; P.ouvindo = true;
    try { P.avisados = new Set(JSON.parse(localStorage.getItem('crm:oa29:vistos') || '[]')); } catch (e) { P.avisados = new Set(); }
    try { FB.db.collection('propostasWebInt').where('origem', '==', 'oferta').onSnapshot(s => { s.docs.forEach(d => { P.int[d.id] = d.data(); }); avisar(); AR.pedirPagina(); }, eng); } catch (e) { eng(e); }
    try { FB.db.collection('propostasWeb').where('origem', '==', 'oferta').onSnapshot(s => { P.l = s.docs.map(d => ({ id: d.id, ...d.data() })); avisar(); AR.pedirPagina(); }, eng); } catch (e) { eng(e); }
  }
  const criador = x => String((P.int[x.id] || {}).criadoPorEmail || '').toLowerCase();
  const minha = x => ehDono() || criador(x) === euEmail();
  /* aceitas pelo cliente e ainda não concluídas pela equipe */
  function pendentes(tid) {
    return P.l.filter(x => x.aceita && x.aceita.em && !(P.int[x.id] || {}).concluida && minha(x) && (!tid || (P.int[x.id] || {}).tid === tid))
      .sort((a, b) => String(b.aceita.em).localeCompare(String(a.aceita.em)));
  }
  function avisar() {
    if (!P.avisados) return;
    const novos = pendentes().filter(x => !P.avisados.has(x.id) && criador(x) === euEmail());
    if (!novos.length) return;
    novos.forEach(x => P.avisados.add(x.id));
    try { localStorage.setItem('crm:oa29:vistos', JSON.stringify([...P.avisados].slice(-200))); } catch (e) { }
    const x = novos[0], msg = `${x.empresa || 'O cliente'} aceitou a proposta ${x.numero || ''}. Abra Hoje e toque em Concluir para mudar o plano e lançar no seu NEX.`;
    try { toast(msg); } catch (e) { }
    try { if ('Notification' in W && Notification.permission === 'granted') new Notification('Proposta aceita pelo cliente', { body: msg, tag: 'oa29-' + x.id }); } catch (e) { }
  }

  function linha(x) {
    const nome = x.empresa || x.contato || 'Cliente', de = NOMES[x.planoAtual] || x.planoAtual || '', para = NOMES[x.plano] || x.plano;
    return `<div class="oa29-li" data-oa29="${E(x.id)}"><span class="oa29-ic">${SV(IC.feito)}</span>
      <div class="oa29-t"><b>${E(nome)}</b><span>Aceitou ${E(fd(x.aceita.em))}${x.aceita.nome ? ' · ' + E(x.aceita.nome) : ''} · ${de ? E(de) + ' para ' : ''}${E(para)} por ${R(x.mensal)}/mês${ehDono() && P.int[x.id] && P.int[x.id].criadoPor ? ' · mandada por ' + E(P.int[x.id].criadoPor) : ''}</span></div>
      <div class="oa29-b"><button type="button" class="btn sec sm" data-oa29a="ver">${SV(IC.olho)}Ver</button><button type="button" class="btn sm" data-oa29a="ok">${SV(IC.ok)}Concluir</button></div></div>`;
  }
  function cartao(l, onde) {
    const card = D.createElement('section'); card.className = 'ar-card oa29'; card.id = onde === 'hoje' ? 'oa29' : 'oa29f';
    card.innerHTML = `<h3>${SV(IC.feito)}Ofertas aceitas para concluir<span>${l.length}</span></h3>
      <p class="oa29-h">O cliente aceitou pelo link ou pelo NEXUM PAY. O plano ainda não mudou: toque em Concluir para mudar o plano e lançar a venda no seu NEX.</p>
      <div class="ar-lis">${l.map(linha).join('')}</div>`;
    card.querySelectorAll('[data-oa29]').forEach(r => {
      const x = l.find(y => y.id === r.dataset.oa29); if (!x) return;
      r.querySelectorAll('[data-oa29a]').forEach(b => b.onclick = ev => { ev.stopPropagation(); if (b.dataset.oa29a === 'ver') return W.open(`${SITE}?t=${x.id}`, '_blank', 'noopener'); concluir(x); });
    });
    return card;
  }
  function montarHoje(c) {
    if (c.querySelector('#oa29')) return;
    const l = pendentes(); if (!l.length) return;
    const card = cartao(l, 'hoje'), ref = c.querySelector('#pa29') || c.querySelector('section.ar-aprov') || c.querySelector('.ar-g3');
    if (ref) ref.parentNode.insertBefore(card, ref); else (c.querySelector('.ar-pg') || c).prepend(card);
  }
  function montarFicha(box, t) {
    if (!t || !t.id || box.querySelector('#oa29f')) return;
    const l = pendentes(t.id); if (!l.length) return;
    box.prepend(cartao(l, 'ficha'));
  }

  /* ---------- NEX: o mesmo lançamento do "Cliente aceitou" (crm-propostas-21dez.js) ---------- */
  async function lancarNex({ tipo, cliente, doc, obs }) {
    if (ehDono()) return { pulou: 'dono' };
    const au = (FB.auth && FB.auth.currentUser) || C.user || {}, em = euEmail(), uid = au.uid || (C.user && C.user.uid);
    if (!em || !uid) return { erro: 'sem login' };
    let prods = [];
    try { prods = (await FB.db.collection('nexProdutos').get()).docs.map(d => ({ id: d.id, ...d.data() })).filter(p => p.ativo !== false && p.sistema === 'nexumrh'); } catch (e) { return { erro: 'Você ainda não tem acesso ao NEX (avise a proprietária).' }; }
    const p = prods.find(x => x.tipo === tipo) || (tipo === 'upgrade' ? null : prods.find(x => x.tipo === 'venda'));
    if (!p) return { erro: `Falta a proprietária cadastrar no NEX dono > Produtos um produto do NEXUM RH do tipo "${tipo === 'upgrade' ? 'Upgrade de plano' : 'Venda do produto'}".` };
    const o = { email: em, uid, nome: String(C.nome || '').slice(0, 120), mes: mesBR(), produtoId: p.id, produtoNome: String(p.nome || '').slice(0, 60), sistema: 'nexumrh', tipo: p.tipo, valor: +p.valor || 0,
      cliente: String(cliente || 'Cliente').trim().slice(0, 120), doc: String(doc || '').slice(0, 20), contato: '', prova: '', obs: String(obs || '').slice(0, 500), status: 'pendente', criadoEm: new Date().toISOString() };
    try { const r = await FB.db.collection('nexLancamentos').add(o); return { id: r.id, produto: p.nome, valor: p.valor }; }
    catch (e) { return { erro: /permission|insufficient/i.test(e.code || e.message) ? 'O NEX não aceitou o lançamento (mês fechado ou acesso ao NEX desligado).' : (e.code || e.message) }; }
  }

  async function concluir(x) {
    const int = P.int[x.id] || {}, tid = int.tid;
    if (!tid) return toast('Esta proposta não está ligada a uma empresa. Use o Cliente aceitou na conversa.', true);
    let t = null;
    try { const s = await FB.db.doc(`tenants/${tid}`).get(); if (s.exists) t = { id: s.id, ...s.data() }; } catch (e) { eng(e); }
    if (!t) return toast('Não achei a empresa desta proposta.', true);
    const atual = t.plano || '', novo = x.plano, tipo = atual && ORDEM[novo] > ORDEM[atual] ? 'upgrade' : 'venda', v = r2(x.mensal);
    const mensAtual = r2(t.mensalidade != null ? t.mensalidade : (x.mensalAtual || 0));
    /* o mesmo upgrade pedido e aprovado pelo NEXUM PAY já mudou o plano e entra na fila Vendas para efetivar: não lança no NEX de novo */
    const viaPay = atual === novo && t.planoAlterado && t.planoAlterado.via === 'nexum-pay';
    modal('Concluir oferta aceita', `<div class="oa29-m">
      <div class="oa29-top"><span class="oa29-ic">${SV(IC.feito)}</span><div><b>${E(t.nome || x.empresa || 'Empresa')}</b><span>Proposta ${E(x.numero || '')} · aceita por ${E(x.aceita.nome || 'cliente')} em ${E(fd(x.aceita.em))}</span></div></div>
      <div class="oa29-cmp"><div class="c"><small>Hoje</small><b>${E(NOMES[atual] || atual || 'Sem plano')}</b><span>${mensAtual ? R(mensAtual) + ' por mês' : ''}</span></div><div class="sx">${SV(IC.seta)}</div><div class="c on"><small>Com a proposta</small><b>${E(NOMES[novo] || novo)}</b><span>${R(v)} por mês · ${E(LIMITE[novo] || '')}</span></div></div>
      ${viaPay ? '<p class="oa29-av">A empresa já mudou para este plano pelo NEXUM PAY, e essa venda já está na fila Vendas para efetivar do SOLUTION. Concluir aqui só marca a oferta como concluída, sem lançar no NEX de novo.</p>' : atual === novo ? '<p class="oa29-av">A empresa já está neste plano. Concluir só ajusta a mensalidade e lança no NEX.</p>' : ''}
      <div class="oa29-pass"><small>Ao concluir</small>
        <label class="oa29-p"><input type="checkbox" id="oa29-pl" ${viaPay ? '' : 'checked'}><span>${SV(IC.cad)}</span><div><b>O plano muda no NEXUM RH</b><em>${E(t.nome || 'A empresa')} passa para o ${E(NOMES[novo] || novo)} por ${R(v)} por mês agora.</em></div></label>
        <div class="oa29-p"><span>${SV(IC.pay)}</span><div><b>O NEXUM PAY cobra o valor novo</b><em>A partir da próxima fatura em aberto.</em></div></div>
        ${ehDono() ? '' : `<label class="oa29-p"><input type="checkbox" id="oa29-nx" ${viaPay ? '' : 'checked'}><span>${SV(IC.nex)}</span><div><b>Lançamento no seu NEX</b><em>${tipo === 'upgrade' ? 'Upgrade de plano' : 'Venda do produto'} no seu nome, aguardando a validação da proprietária.</em></div></label>`}
      </div><div class="err" id="oa29-e" role="alert"></div></div>`,
      { foot: `<button class="btn sec" data-close>Cancelar</button><button class="btn" id="oa29-ok">${SV(IC.ok)}Concluir</button>`, onMount: m => {
        const q = s => m.querySelector(s);
        q('#oa29-ok').onclick = async () => {
          const er = q('#oa29-e'), b = q('#oa29-ok'); er.textContent = ''; b.disabled = true; b.textContent = 'Concluindo…';
          const em = new Date().toISOString(), reg = { em, por: C.nome || '', porEmail: euEmail(), plano: novo, mensalidade: v, de: atual, tid };
          const feito = [], avisos = [];
          try {
            if (q('#oa29-pl') && q('#oa29-pl').checked) {
              try { await FB.db.doc(`tenants/${tid}`).update({ plano: novo, mensalidade: v, planoAlterado: { por: reg.por, porEmail: reg.porEmail, em, de: atual, para: novo, mensalidade: v, proposta: x.numero || '', via: 'oferta-aceita' } }); reg.aplicado = true; feito.push(`plano ${NOMES[novo] || novo} por ${R(v)}`); }
              catch (e) { avisos.push(/permission|insufficient/i.test(e.code || e.message) ? 'O plano não mudou: o seu usuário não pode mudar o plano da empresa (avise a proprietária).' : 'O plano não mudou: ' + (e.code || e.message)); }
            }
            if (q('#oa29-nx') && q('#oa29-nx').checked) {
              const r = await lancarNex({ tipo, cliente: t.nome || x.empresa, doc: t.cnpj || '', obs: `Lançado pelo CRM: oferta ${x.numero || ''} aceita pelo cliente (${NOMES[novo] || novo}, ${R(v)} por mês).` });
              if (r.id) { reg.nex = r.id; feito.push('lançado no seu NEX'); } else if (r.erro) avisos.push(r.erro);
            }
            if (!reg.aplicado && !reg.nex && avisos.length) throw new Error(avisos.join(' '));
            if (viaPay) reg.viaPay = true;
            await FB.db.doc(`propostasWebInt/${x.id}`).set({ concluida: reg }, { merge: true });
            P.int[x.id] = { ...(P.int[x.id] || {}), concluida: reg };
            fechar(); toast(avisos.length ? `Concluída com aviso: ${avisos.join(' ')}` : `Pronto: ${feito.join(' e ') || 'oferta concluída'}.`, !!avisos.length);
            D.querySelectorAll(`[data-oa29="${x.id}"]`).forEach(r => { const card = r.closest('.oa29'); r.remove(); if (card && !card.querySelector('[data-oa29]')) card.remove(); });
            AR.pedirPagina();
          } catch (e) { b.disabled = false; b.innerHTML = SV(IC.ok) + 'Concluir'; er.textContent = e.message || e.code || String(e); }
        };
      } });
  }

  EXT.hoje.push(c => { try { ouvir(); montarHoje(c); } catch (e) { eng(e); } });
  EXT.ficha.push((box, t) => { try { ouvir(); montarFicha(box, t); } catch (e) { eng(e); } });
  setTimeout(() => { try { ouvir(); } catch (e) { eng(e); } }, 4000);
  W.crmOfertasAceite29 = { pendentes, concluir, ouvir, _P: P };

  const st = D.createElement('style'); st.id = 'crm-oa29-css'; st.textContent = `
.oa29{margin-bottom:16px;border-color:#BBF7D0}.oa29 .i,.oa29-m .i{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;flex:none}
.oa29 h3 .i{width:18px;height:18px;color:#15803D}
.oa29-h{margin:-4px 0 10px;font-size:13px;color:var(--mut)}
.oa29-li{display:flex;gap:10px;align-items:center;padding:10px 6px;border-bottom:1px solid var(--line2);flex-wrap:wrap}.oa29-li:last-child{border-bottom:0}
.oa29-ic{width:32px;height:32px;border-radius:50%;display:grid;place-items:center;background:#DCFCE7;color:#15803D;flex:none}
.oa29-t{flex:1;min-width:200px}.oa29-t b{display:block}.oa29-t span{font-size:12.5px;color:var(--mut)}
.oa29-b{display:flex;gap:6px;margin-left:auto}.oa29-b .btn{display:inline-flex;gap:6px;align-items:center}
.oa29-m .oa29-top{display:flex;gap:10px;align-items:center;margin-bottom:12px}.oa29-m .oa29-top b{display:block}.oa29-m .oa29-top span{font-size:12.5px;color:var(--mut)}
.oa29-cmp{display:grid;grid-template-columns:1fr auto 1fr;gap:10px;align-items:stretch;margin-bottom:12px}.oa29-cmp .c{border:1px solid var(--line);border-radius:12px;padding:10px 12px}.oa29-cmp .c.on{border:2px solid var(--pri,#1F5FE8)}
.oa29-cmp small{display:block;font-size:11px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--mut)}.oa29-cmp b{display:block;font-size:15px}.oa29-cmp span{font-size:12.5px;color:var(--mut)}.oa29-cmp .sx{display:grid;place-items:center;color:var(--mut)}
.oa29-av{font-size:13px;color:#92400E;background:#FEF3C7;border-radius:10px;padding:8px 10px;margin:0 0 10px}
.oa29-pass>small{display:block;font-size:11px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--mut);margin-bottom:6px}
.oa29-p{display:flex;gap:10px;align-items:flex-start;padding:8px 0;border-top:1px solid var(--line2)}.oa29-p>span{color:var(--mut);margin-top:2px}.oa29-p b{display:block;font-size:13.5px}.oa29-p em{font-style:normal;font-size:12.5px;color:var(--mut)}.oa29-p input{margin-top:3px}
@media (max-width:640px){.oa29-b{width:100%;margin-left:42px}.oa29-cmp{grid-template-columns:1fr}.oa29-cmp .sx{transform:rotate(90deg)}}`;
  D.head.appendChild(st);
})();
