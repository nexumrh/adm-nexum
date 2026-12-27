/* =====================================================================
   CRM: mudar de plano pelo link da proposta e ativar o plano na conversa
   (27/12/2026, pedido dela)
   1. Mudar de plano com link: a equipe escolhe o plano novo (com o mesmo
      limite de desconto de sempre: equipe 20%, proprietária 50%, cliente
      no Plano Fidelidade sem desconto) e o link da proposta vai na conversa.
      O cliente abre o link (vendas.nexumdp.com.br/proposta.html), confere
      e assina com nome e CPF, sem abrir o NEXUM PAY. Ao assinar, o servidor
      nexumrh muda o plano e a mensalidade da empresa na hora (o NEXUM PAY
      cobra o valor novo na próxima fatura) e avisa na conversa.
      Precisa do servidor nexumrh da COLAR-TUDO v17 (item 1). A proposta é
      gravada em propostasWeb (tipo 'mudanca') e propostasWebInt.
   2. Ativar plano: na conversa, ativa o plano (sai do teste), dá mais 7
      dias de teste ou desbloqueia. A proprietária ativa na hora; a equipe
      manda o pedido para ela aprovar em Pedidos da equipe. Conversa sem
      empresa: manda o link para o cliente criar a conta e começar o teste.
      A mensagem para o cliente fica pronta no campo, para revisar e enviar.
   Voltar: tirar a linha <script> deste arquivo do crm.html.
   ===================================================================== */
(function () {
  'use strict';
  if (typeof desenharPerfil !== 'function' || typeof C === 'undefined' || window.__crmPlano27) return;
  window.__crmPlano27 = true;
  const W = window, D = document;
  const SITE = 'https://vendas.nexumdp.com.br/proposta.html', CRIAR = 'https://rh.nexumdp.com.br/';
  const NOMES = { essencial: 'Ponto Essencial', profissional: 'Profissional', empresa: 'Empresarial' };
  const LIMITE = { essencial: 'até 10 funcionários, só ponto', profissional: 'até 50 funcionários', empresa: 'funcionários ilimitados' };
  const ORDEM = { essencial: 1, profissional: 2, empresa: 3 };
  const FIEL = { essencial: 149, profissional: 299, empresa: 539 };
  const LIM_EQUIPE = 20, LIM_DONO = 50;
  const eng = e => { try { self.__eng && __eng(e); } catch (x) { } };
  const q = (s, r) => (r || D).querySelector(s), qa = (s, r) => [...(r || D).querySelectorAll(s)];
  const tx = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const r2 = v => Math.round((+v || 0) * 100) / 100;
  const ehDono = () => { try { return dono(); } catch (e) { return false; } };
  const preco = k => { try { return +PLANOS[k][1]; } catch (e) { return { essencial: 189, profissional: 349, empresa: 589 }[k] || 0; } };
  const hojeD = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
  const isoD = d => new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
  const addD = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  const pdD = s => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(s || '')); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : new Date(0); };
  const dataBR = d => d.toLocaleDateString('pt-BR');
  const tenantDa = i => { try { return i && typeof tenantDe === 'function' ? tenantDe(i) : null; } catch (e) { return null; } };
  const fidAtiva = t => !!(t && t.fidelidade && !t.fidelidade.encerradaEm && (!t.fidelidade.fim || String(t.fidelidade.fim).slice(0, 10) >= isoD(hojeD())));
  const hex = n => [...crypto.getRandomValues(new Uint8Array(n))].map(b => b.toString(16).padStart(2, '0')).join('');
  const agoraISO = () => new Date().toISOString();
  const emailEu = () => String((C.user && C.user.email) || (FB.auth && FB.auth.currentUser && FB.auth.currentUser.email) || '').toLowerCase();
  const uidEu = () => (FB.auth && FB.auth.currentUser && FB.auth.currentUser.uid) || C.uid || (C.user && C.user.uid) || '';
  const pnome = n => String(n || '').trim().split(/\s+/)[0] || '';
  const SV = (p, n) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"${n ? ` style="width:${n}px;height:${n}px"` : ''}>${p}</svg>`;
  const IC = {
    troca: '<path d="M7 7h13l-3-3M17 17H4l3 3"/>', ativar: '<circle cx="12" cy="12" r="9"/><path d="m8.5 12.5 2.5 2.5 5-5.5"/>', seta: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    link: '<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>', ok: '<path d="M20 6 9 17l-5-5"/>', rel: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', cad: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>', pedido: '<path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/><rect x="9" y="3" width="6" height="4" rx="1"/><path d="M9 12h6M9 16h4"/>'
  };
  const usarTexto = v => { const cp = q('#cp-t'); if (!cp) { (navigator.clipboard ? navigator.clipboard.writeText(v) : Promise.reject()).then(() => toast('Mensagem copiada.')).catch(() => { }); return false; } cp.value = v; cp.style.height = 'auto'; cp.style.height = Math.min(180, cp.scrollHeight) + 'px'; cp.focus(); return true; };
  const cabecalho = (md, ic, sub) => { try { const h = md.querySelector('.md-h'); if (!h || h.querySelector('.pl27-hs')) return; md.classList.add('pl27-md'); const tt = h.querySelector('h3'); if (tt) { if (!D.documentElement.classList.contains('crm-ap')) tt.insertAdjacentHTML('afterbegin', `<span class="pl27-hi">${SV(IC[ic] || IC.troca, 18)}</span>`); tt.insertAdjacentHTML('beforeend', `<small class="pl27-hs">${tx(sub)}</small>`); } } catch (e) { eng(e); } };

  /* =================== propostas de mudança: acompanhamento =================== */
  const PW = { m: {}, vistos: {}, primeira: true, ouvindo: false };
  function ouvir() {
    if (PW.ouvindo || !FB || !FB.db || !C.user) return; PW.ouvindo = true;
    try {
      FB.db.collection('propostasWeb').where('tipo', '==', 'mudanca').limit(150).onSnapshot(s => {
        s.docs.forEach(d => {
          const x = { id: d.id, ...d.data() }, antes = PW.m[d.id]; PW.m[d.id] = x;
          const assinou = x.assinada && x.assinada.em, ja = antes && antes.assinada && antes.assinada.em;
          if (!PW.primeira && assinou && !ja && (ehDono() || x.criadoPor === C.nome)) {
            const msg = `${x.empresa || 'O cliente'} assinou a mudança para o plano ${NOMES[x.plano] || x.plano}. O plano já mudou.`;
            toast(msg); try { beep(); } catch (e) { } try { if ('Notification' in W && Notification.permission === 'granted') new Notification('Proposta assinada', { body: msg, tag: 'mud-' + d.id }); } catch (e) { }
          }
        });
        PW.primeira = false; try { if (C.sel && q('#pf')) desenharPerfil(); } catch (e) { eng(e); }
      }, e => { PW.erro = e.code || e.message; });
    } catch (e) { eng(e); }
  }
  const mudancasDe = i => ((i && i.raw && i.raw.propostas) || []).filter(p => p && p.tipo === 'mudanca' && p.tok);
  function statusMudanca(p) {
    const x = PW.m[p.tok]; if (!x) return { t: 'Link enviado', c: '' };
    if (x.assinada && x.assinada.em) return { t: `Assinada por ${x.assinada.nome || 'cliente'} em ${new Date(x.assinada.em).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })} · plano mudou`, c: 'ok', ass: true };
    const venceu = x.validade && pdD(x.validade) < hojeD();
    if (venceu) return { t: `Venceu em ${dataBR(pdD(x.validade))} sem assinatura`, c: 'bad' };
    return x.abertaEm ? { t: `Aberta ${+x.aberturas || 1}x · aguardando a assinatura`, c: 'warn' } : { t: 'Ainda não abriu o link', c: '' };
  }

  /* =================== perfil: botões e situação =================== */
  function perfil() {
    const el = q('#pf'), i = typeof atual === 'function' ? atual() : null; if (!el || !i) return; ouvir();
    if (q('#pf-pl27', el)) return;
    const t = tenantDa(i);
    /* linhas das propostas de mudança: situação do link */
    const box = q('#pf-cp21', el);
    mudancasDe(i).forEach(p => {
      const row = box && qa('.cp21-pr', box).find(r => (q('.cp21-pt b', r) || {}).textContent === p.numero); if (!row) return;
      const s = statusMudanca(p); row.classList.add('pl27-row');
      if (!q('.pl27-st', row)) row.insertAdjacentHTML('beforeend', `<span class="pl27-st ${s.c}">${SV(s.ass ? IC.ok : IC.link, 13)}${tx(s.t)}</span>`);
      if (s.ass) { const b = q('[data-cp21a]', row); if (b) b.remove(); }
    });
    if (i.canal === 'lead' && !t) return;
    const sec = D.createElement('div'); sec.id = 'pf-pl27'; sec.className = 'pl27-bt';
    sec.innerHTML = `${t ? `<button type="button" class="btn sec sm" data-pl27="mudar">${SV(IC.troca, 15)}Mudar de plano com link</button>` : ''}<button type="button" class="btn sec sm" data-pl27="ativar">${SV(IC.ativar, 15)}${t ? 'Ativar plano' : 'Ativar teste grátis'}</button>`;
    if (box) box.appendChild(sec);
    else { const s2 = D.createElement('div'); s2.className = 'pf-sec'; s2.innerHTML = '<h4>Plano</h4>'; s2.appendChild(sec); const ref = q('#pf-nt', el) || el.querySelector('.pf-top'); if (ref) ref.after(s2); else el.prepend(s2); }
    qa('[data-pl27]', sec).forEach(b => b.onclick = () => b.dataset.pl27 === 'mudar' ? mudarPlano(i) : ativarPlano(i));
  }
  { const _p = desenharPerfil; desenharPerfil = function () { const r = _p.apply(this, arguments); try { perfil(); } catch (e) { eng(e); } return r; }; }

  /* campo de mensagem: Ativar plano e Mudar de plano */
  function botoes() {
    const bar = q('#cp .cp-t'), i = typeof atual === 'function' ? atual() : null; if (!bar || !i || q('#cp-at27', bar)) return;
    const t = tenantDa(i), ref = q('#cp-cop', bar) || q('#cp-ia', bar), sp = q('.sp', bar);
    const mk = (id, ic, rot, tit, fn) => { const b = D.createElement('button'); b.type = 'button'; b.className = 'ferr'; b.id = id; b.title = tit; b.innerHTML = `${SV(IC[ic])}${rot}`; b.onclick = fn; return b; };
    const at = mk('cp-at27', 'ativar', t ? 'Ativar plano' : 'Ativar teste', t ? 'Ativar o plano, dar mais dias de teste ou desbloquear a empresa' : 'Mandar o link para o cliente criar a conta e começar o teste grátis', () => ativarPlano(i));
    const els = [at]; if (t) els.push(mk('cp-mp27', 'troca', 'Mudar de plano', 'Mudar o plano da empresa: o cliente assina pelo link e o plano muda sozinho', () => mudarPlano(i)));
    let ant = ref; els.forEach(b => { if (ant) { ant.after(b); ant = b; } else if (sp) bar.insertBefore(b, sp); else bar.appendChild(b); });
  }
  { const _c = desenharComposer; desenharComposer = function () { const r = _c.apply(this, arguments); try { botoes(); } catch (e) { eng(e); } return r; }; }

  /* =================== 1. mudar de plano com link =================== */
  /* o cliente só consegue assinar depois que o servidor nexumrh novo (rota /api/proposta/assinar) for colado */
  const SRV = 'https://nexumrh.wevellenerrera21.workers.dev';
  async function servidorOk() {
    if (W.__propSrvOk !== undefined) return W.__propSrvOk;
    try { const r = await fetch(SRV + '/saude', { cache: 'no-store' }); const j = await r.json(); W.__propSrvOk = j && j.proposta === 'PR-27-dez'; } catch (e) { return null; }
    return W.__propSrvOk;
  }
  function mudarPlano(i) {
    const t = tenantDa(i);
    if (!t) return toast('Ligue esta conversa a uma empresa cliente para mudar o plano.', true);
    const atual = t.plano || 'essencial', mAtual = r2(t.mensalidade != null ? t.mensalidade : preco(atual)), fid = fidAtiva(t);
    const lim = fid ? 0 : ehDono() ? LIM_DONO : LIM_EQUIPE;
    const outros = Object.keys(NOMES).filter(k => k !== atual), padrao = outros.find(k => ORDEM[k] > ORDEM[atual]) || outros[0];
    const podeConversa = ['wa', 'sistema'].includes(i.canal);
    let editado = false;
    modal('Mudar de plano com link', `<div class="pl27">
      <div class="pl27-cmp"><div class="pl27-c"><small>Hoje</small><b>${tx(NOMES[atual] || atual)}</b><span>${brl(mAtual)} por mês</span></div><div class="pl27-sx">${SV(IC.seta)}</div><div class="pl27-c on"><small>Plano novo</small><b id="pl27-nn">${tx(NOMES[padrao])}</b><span id="pl27-nv"></span></div></div>
      <div class="pl27-g"><div class="fld"><label for="pl27-p">Plano novo</label><select class="inp" id="pl27-p">${opts(outros.map(k => [k, `${NOMES[k]} · ${brl(preco(k))}/mês · ${LIMITE[k]}`]), padrao)}</select></div>
        <div class="fld"><label for="pl27-d">${lim ? `Desconto (até ${lim}%)` : 'Desconto'}</label><input class="inp" id="pl27-d" type="number" min="0" max="${lim}" step="1" value="0" ${lim ? '' : 'disabled'}></div>
        <div class="fld"><label for="pl27-v">O link vale por</label><select class="inp" id="pl27-v">${opts([[3, '3 dias'], [7, '7 dias'], [15, '15 dias']], 7)}</select></div></div>
      <p class="hint" style="margin:2px 0 10px">${fid ? 'Cliente no Plano Fidelidade: a proposta sai sem desconto. O NEXUM PAY continua aplicando o desconto da fidelidade sozinho.' : ehDono() ? 'A equipe dá no máximo 20%. Você pode dar até 50%.' : 'Desconto máximo da equipe: 20%.'}</p>
      <div class="pl27-res" id="pl27-r"></div>
      <div class="fld"><label for="pl27-m">Mensagem para o cliente</label><textarea class="inp" id="pl27-m" rows="6"></textarea><small class="hint">O link entra no fim da mensagem sozinho.</small></div>
      <div class="pl27-pass"><small>Quando o cliente assinar pelo link</small>
        <div><span>${SV(IC.cad)}</span><p><b>O plano muda sozinho no NEXUM RH</b>${tx(t.nome)} passa para o plano novo na hora, sem ninguém da equipe mexer e sem abrir o NEXUM PAY.</p></div>
        <div><span>${SV(IC.rel)}</span><p><b>O NEXUM PAY cobra o valor novo</b>A partir da próxima fatura em aberto. A conversa recebe o aviso da assinatura.</p></div></div>
      <div class="err" id="pl27-e" role="alert"></div></div>`,
      { largo: true, foot: `<button class="btn sec" data-close>Cancelar</button><button class="btn sec" id="pl27-so">${SV(IC.link, 15)}Só criar o link</button>${podeConversa ? `<button class="btn" id="pl27-ok">${SV(IC.link, 15)}Criar link e mandar na conversa</button>` : ''}`, onMount: m => {
        const md = m.closest('.md') || m; cabecalho(md, 'troca', 'O cliente assina pelo link e o plano muda sozinho.');
        const pl = q('#pl27-p', m), de = q('#pl27-d', m), va = q('#pl27-v', m), msg = q('#pl27-m', m);
        const calc = () => {
          const k = pl.value, d = Math.min(lim, Math.max(0, Math.round(+de.value || 0))); if (+de.value !== d) de.value = String(d);
          const lista = preco(k), mensal = r2(lista * (1 - d / 100)), dias = +va.value, val = addD(hojeD(), dias), dif = r2(mensal - mAtual);
          q('#pl27-nn', m).textContent = NOMES[k]; q('#pl27-nv', m).textContent = `${brl(mensal)} por mês${d ? ` (${d}% de desconto)` : ''}`;
          q('#pl27-r', m).innerHTML = `<div><span>Mensalidade nova</span><b>${brl(mensal)}</b></div><div><span>Diferença por mês</span><b class="${dif > 0 ? 'up' : 'down'}">${dif >= 0 ? '+ ' : '- '}${brl(Math.abs(dif))}</b></div><div><span>Link válido até</span><b>${dataBR(val)}</b></div>${fid ? `<div><span>Com a fidelidade, paga</span><b>${brl(FIEL[k])}</b></div>` : ''}`;
          if (!editado) { const ola = `Olá${pnome(t.responsavel || i.nome) ? ', ' + pnome(t.responsavel || i.nome) : ''}!`; msg.value = `${ola} Preparei a mudança do plano da ${t.nome} no NEXUM RH: do ${NOMES[atual] || atual} para o ${NOMES[k]} (${LIMITE[k]}), por ${brl(fid ? FIEL[k] : mensal)} por mês${d ? `, com ${d}% de desconto` : ''}.\n\nÉ só abrir o link, conferir e assinar com o seu nome e CPF. Assim que você assinar, o plano muda na hora, sem precisar fazer mais nada. O link vale até ${dataBR(val)}.`; }
          return { k, d, lista, mensal, dias, val };
        };
        msg.addEventListener('input', () => { editado = true; });
        [pl, de, va].forEach(x => { x.addEventListener('input', calc); x.addEventListener('change', calc); }); calc();
        const criar = async (mandar) => {
          const er = q('#pl27-e', m); er.textContent = ''; const v = calc(), b1 = q('#pl27-ok', m), b2 = q('#pl27-so', m);
          if (v.d > lim) return (er.textContent = `O desconto máximo é ${lim}%.`);
          const texto = msg.value.trim(); if (mandar && texto.length < 10) return (er.textContent = 'Escreva a mensagem para o cliente.');
          [b1, b2].forEach(b => { if (b) b.disabled = true; });
          try {
            const tok = hex(18), em = agoraISO(), dt = isoD(hojeD()).replace(/-/g, ''), numero = `MUD-${dt}-${hex(2).toUpperCase()}`, link = `${SITE}?t=${tok}`;
            await FB.db.doc(`propostasWeb/${tok}`).set({ tipo: 'mudanca', numero, empresa: String(t.nome || '').slice(0, 120), contato: String(t.responsavel || i.nome || '').slice(0, 120), plano: v.k, planoAtual: atual, mensalAtual: mAtual, rs: false, meses: 1, desconto: v.d, mensal: v.mensal, total: v.mensal, fidelidade: fid, fielMensal: fid ? FIEL[v.k] : 0, validade: isoD(v.val), obs: '', tid: t.id, criadoPor: C.nome || 'Equipe NEXUM', criadoEm: em, aberturas: 0 });
            await FB.db.doc(`propostasWebInt/${tok}`).set({ tipo: 'mudanca', conv: i.key, tid: t.id, criadoPor: C.nome || '', criadoPorEmail: emailEu(), criadoEm: em });
            try { await refDe(i).update({ propostas: firebase.firestore.FieldValue.arrayUnion({ numero, plano: v.k, mensal: v.lista, desconto: v.d, meses: 1, em, por: C.nome || '', tipo: 'mudanca', tok, link }) }); } catch (e) { eng(e); }
            if (mandar) { const corpo = `${texto}\n\nVer e assinar a mudança de plano: ${link}`; if (i.canal === 'sistema') await enviarSup(i, corpo); else await enviarWA(i, corpo); }
            else { try { await navigator.clipboard.writeText(link); } catch (e) { } }
            try { await registro(i, `Proposta ${numero} de mudança de plano criada por ${C.nome}: ${NOMES[atual] || atual} para ${NOMES[v.k]}, ${brl(v.mensal)}/mês. O plano muda quando o cliente assinar pelo link.`); } catch (e) { eng(e); }
            ouvir(); fechar(); toast(mandar ? 'Link da proposta enviado. O plano muda quando o cliente assinar.' : 'Link criado e copiado. O plano muda quando o cliente assinar.');
          } catch (e) { [b1, b2].forEach(b => { if (b) b.disabled = false; }); er.textContent = /permission|insufficient/i.test(e.code || e.message || '') ? 'Sem permissão para criar a proposta. Avise a proprietária.' : 'Não foi possível criar o link: ' + (e.code || e.message); }
        };
        const ok = q('#pl27-ok', m); if (ok) ok.onclick = () => criar(true); q('#pl27-so', m).onclick = () => criar(false);
        servidorOk().then(v => { if (v !== false || !m.isConnected) return; [q('#pl27-ok', m), q('#pl27-so', m)].forEach(b => { if (b) b.disabled = true; }); q('#pl27-e', m).textContent = 'Falta colar o servidor nexumrh novo (pacote de colar, item 1). Sem ele, o cliente não consegue assinar pelo link.'; });
      } });
  }

  /* =================== 2. ativar plano =================== */
  function situacao(t) {
    const h = isoD(hojeD());
    if (t.bloqueado) return { k: 'bloq', t: 'Bloqueada', c: 'bad' };
    if (t.suspenso) return { k: 'bloq', t: 'Só para consulta', c: 'bad' };
    if (t.trial) return { k: 'teste', t: t.expira && t.expira < h ? `Teste grátis venceu em ${fd(t.expira)}` : `Teste grátis até ${fd(t.expira)}`, c: 'warn' };
    if (t.expira && t.expira < h) return { k: 'venc', t: `Venceu em ${fd(t.expira)}`, c: 'bad' };
    return { k: 'ativo', t: `Ativa até ${fd(t.expira)}`, c: 'ok' };
  }
  function ativarPlano(i) {
    const t = tenantDa(i); if (!t) return ativarTeste(i);
    const s = situacao(t), dn = ehDono();
    const acoes = [['plano', 'Ativar o plano', s.k === 'teste' ? 'Sai do teste grátis e começa o plano pago' : 'Registra o pagamento e libera pelo período'], ...(s.k === 'teste' || s.k === 'venc' ? [['teste7', 'Dar mais 7 dias de teste', 'Para o cliente testar com calma']] : []), ...(s.k === 'bloq' ? [['reativar', 'Desbloquear o acesso', 'O acesso volta a seguir a data de vencimento']] : [])];
    const ini = acoes[0][0];
    modal('Ativar plano', `<div class="pl27">
      <div class="pl27-emp"><div><b>${tx(t.nome)}</b><span>${tx(NOMES[t.plano] || t.plano || 'Sem plano')}${t.recrutamento ? ' + Recrutamento' : ''}</span></div><span class="pl27-tag ${s.c}">${tx(s.t)}</span></div>
      <div class="pl27-op" role="radiogroup" aria-label="O que fazer">${acoes.map(([k, n, d]) => `<label class="pl27-o"><input type="radio" name="pl27-a" value="${k}" ${k === ini ? 'checked' : ''}><span><b>${tx(n)}</b><small>${tx(d)}</small></span></label>`).join('')}</div>
      <div id="pl27-fp"><div class="pl27-g">
        <div class="fld"><label for="pl27-ap">Plano</label><select class="inp" id="pl27-ap">${opts(Object.keys(NOMES).map(k => [k, `${NOMES[k]} · ${brl(preco(k))}/mês`]), t.plano || 'essencial')}</select></div>
        <div class="fld"><label for="pl27-am">Período</label><select class="inp" id="pl27-am">${opts([[1, '1 mês'], [3, '3 meses'], [6, '6 meses'], [12, '12 meses']], 1)}</select></div>
        <div class="fld"><label for="pl27-af">Forma de pagamento</label><select class="inp" id="pl27-af">${opts(['PIX', 'Cartão', 'Boleto', 'Dinheiro', 'Cortesia'].map(x => [x, x]), 'PIX')}</select></div>
        <div class="fld"><label for="pl27-av">Valor recebido (R$)</label><input class="inp" id="pl27-av" inputmode="decimal"></div></div></div>
      <div class="pl27-res" id="pl27-ar"></div>
      <label class="chk" style="display:flex;gap:8px;align-items:center;margin-top:8px"><input type="checkbox" id="pl27-ms" checked> Deixar a mensagem pronta para o cliente no campo da conversa</label>
      ${dn ? '' : '<p class="hint" style="margin:8px 0 0">O pedido vai para a proprietária aprovar em Pedidos da equipe. Quando ela aprovar, a empresa é ativada e você vê a resposta em Meus pedidos.</p>'}
      <div class="err" id="pl27-ae" role="alert"></div></div>`,
      { largo: true, foot: `<button class="btn sec" data-close>Cancelar</button><button class="btn" id="pl27-aok">${dn ? SV(IC.ativar, 15) + 'Ativar agora' : SV(IC.pedido, 15) + 'Pedir para a proprietária aprovar'}</button>`, onMount: m => {
        const md = m.closest('.md') || m; cabecalho(md, 'ativar', dn ? 'Ativa na hora e registra o pagamento.' : 'Pedido para a proprietária aprovar.');
        let valEd = false; const vI = q('#pl27-av', m); vI.addEventListener('input', () => { valEd = true; });
        q('#pl27-af', m).addEventListener('change', () => { if (q('#pl27-af', m).value === 'Cortesia') { vI.value = '0'; valEd = true; } calc(); });
        const acao = () => (qa('[name="pl27-a"]', m).find(x => x.checked) || {}).value || 'plano';
        const calc = () => {
          const a = acao(); q('#pl27-fp', m).hidden = a !== 'plano';
          const base = t.trial || pdD(t.expira) < hojeD() ? hojeD() : addD(pdD(t.expira), 1);
          let fim = null, linhas = '';
          if (a === 'plano') { const p = q('#pl27-ap', m).value, me = +q('#pl27-am', m).value; if (!valEd) vI.value = String(r2(preco(p) * me)).replace('.', ','); fim = addD(base, me * 30 - 1); linhas = `<div><span>Plano</span><b>${tx(NOMES[p])}</b></div><div><span>Vale até</span><b>${dataBR(fim)}</b></div><div><span>Valor de tabela</span><b>${brl(preco(p) * me)}</b></div>`; }
          else if (a === 'teste7') { const b7 = pdD(t.expira) >= hojeD() ? addD(pdD(t.expira), 1) : hojeD(); fim = addD(b7, 6); linhas = `<div><span>Teste grátis até</span><b>${dataBR(fim)}</b></div>`; }
          else linhas = `<div><span>Acesso</span><b>Volta a seguir o vencimento (${fd(t.expira)})</b></div>`;
          q('#pl27-ar', m).innerHTML = linhas; return { a, fim, base };
        };
        qa('[name="pl27-a"]', m).forEach(x => x.onchange = calc); ['#pl27-ap', '#pl27-am'].forEach(s => q(s, m).addEventListener('change', calc)); calc();
        q('#pl27-aok', m).onclick = async () => {
          const er = q('#pl27-ae', m), b = q('#pl27-aok', m); er.textContent = ''; const c = calc();
          const p = q('#pl27-ap', m).value, me = +q('#pl27-am', m).value, forma = q('#pl27-af', m).value, valor = r2(String(vI.value || '0').replace(/\./g, '').replace(',', '.'));
          if (c.a === 'plano' && forma !== 'Cortesia' && !(valor > 0)) return (er.textContent = 'Informe o valor recebido (ou escolha Cortesia).');
          b.disabled = true; const nm = pnome(t.responsavel || i.nome);
          try {
            let msg = '';
            if (dn) {
              const ts = d => firebase.firestore.Timestamp.fromDate(d);
              if (c.a === 'plano') {
                await FB.db.doc(`tenants/${t.id}`).update({ plano: p, trial: false, suspenso: false, bloqueado: false, expiraTs: ts(addD(c.fim, 1)) });
                await FB.db.collection('pagamentos').add({ tid: t.id, empresa: t.nome, plano: p, meses: me, valor: forma === 'Cortesia' ? 0 : valor, forma, data: isoD(hojeD()), obs: `Ativado pelo CRM na conversa com ${String(i.nome || '').slice(0, 60)}`, validadeAte: isoD(c.fim), registradoEm: agoraISO() });
                msg = `Pronto${nm ? ', ' + nm : ''}! Ativei o plano ${NOMES[p]} da ${t.nome}. Ele vale até ${dataBR(c.fim)}. Qualquer dúvida, é só chamar por aqui.`;
                try { await registro(i, `Plano ${NOMES[p]} ativado por ${C.nome} até ${dataBR(c.fim)} (${forma}${forma === 'Cortesia' ? '' : ', ' + brl(valor)})`); } catch (e) { eng(e); }
              } else if (c.a === 'teste7') {
                await FB.db.doc(`tenants/${t.id}`).update({ expiraTs: ts(addD(c.fim, 1)) });
                msg = `Pronto${nm ? ', ' + nm : ''}! Liberei mais 7 dias de teste grátis para a ${t.nome}, até ${dataBR(c.fim)}.`;
                try { await registro(i, `Mais 7 dias de teste para ${t.nome} (até ${dataBR(c.fim)}), por ${C.nome}`); } catch (e) { eng(e); }
              } else {
                await FB.db.doc(`tenants/${t.id}`).update({ bloqueado: false, suspenso: false });
                msg = `Pronto${nm ? ', ' + nm : ''}! O acesso da ${t.nome} já está liberado de novo.`;
                try { await registro(i, `Acesso de ${t.nome} desbloqueado por ${C.nome}`); } catch (e) { eng(e); }
              }
              toast(c.a === 'plano' ? `${t.nome} ativada até ${dataBR(c.fim)}.` : c.a === 'teste7' ? 'Mais 7 dias de teste liberados.' : 'Acesso desbloqueado.');
            } else {
              const acaoPed = c.a === 'plano' ? 'renovar' : c.a;
              const mot = c.a === 'plano' ? `Pedido pelo CRM (conversa com ${String(i.nome || '').slice(0, 60)}): ativar o plano ${NOMES[p]} por ${me} ${me === 1 ? 'mês' : 'meses'}, ${forma === 'Cortesia' ? 'cortesia' : `${forma}, ${brl(valor)} recebido`}.` : c.a === 'teste7' ? `Pedido pelo CRM (conversa com ${String(i.nome || '').slice(0, 60)}): mais 7 dias de teste grátis.` : `Pedido pelo CRM (conversa com ${String(i.nome || '').slice(0, 60)}): desbloquear o acesso.`;
              await FB.db.collection('pedidosEquipe').add({ tid: t.id, empresa: t.nome, acao: acaoPed, motivo: mot.slice(0, 1000), urgente: false, porUid: uidEu(), por: emailEu(), nome: C.nome || emailEu(), papel: C.papel || '', em: agoraISO(), status: 'pendente', origem: 'crm', conv: i.key, ...(c.a === 'plano' ? { plano: p, meses: me, valor: forma === 'Cortesia' ? 0 : valor, forma } : {}) });
              msg = c.a === 'plano' ? `Já pedi a ativação do plano ${NOMES[p]} da ${t.nome}. Assim que for aprovada, te aviso por aqui.` : c.a === 'teste7' ? `Já pedi mais 7 dias de teste para a ${t.nome}. Assim que for liberado, te aviso por aqui.` : `Já pedi a liberação do acesso da ${t.nome}. Assim que for feita, te aviso por aqui.`;
              try { await registro(i, `${C.nome} pediu à proprietária: ${c.a === 'plano' ? 'ativar o plano ' + NOMES[p] : c.a === 'teste7' ? 'mais 7 dias de teste' : 'desbloquear o acesso'}`); } catch (e) { eng(e); }
              toast('Pedido enviado. A proprietária aprova em Pedidos da equipe.');
            }
            const querMsg = !!(q('#pl27-ms', m) && q('#pl27-ms', m).checked);
            fechar(); if (msg && querMsg) usarTexto(msg);
          } catch (e) { b.disabled = false; er.textContent = /permission|insufficient/i.test(e.code || e.message || '') ? (dn ? 'Sem permissão para alterar a empresa.' : 'Sem permissão para mandar o pedido. Avise a proprietária.') : 'Não foi possível: ' + (e.code || e.message); }
        };
      } });
  }
  function ativarTeste(i) {
    const lead = i.canal === 'lead' ? i.raw : null, pl0 = (lead && NOMES[lead.plano] ? lead.plano : '') || 'essencial';
    modal('Ativar teste grátis', `<div class="pl27">
      <p style="margin:0 0 10px">Esta conversa ainda não está ligada a uma empresa no NEXUM RH. O teste grátis de 7 dias começa sozinho quando o cliente cria a conta pelo link.</p>
      <div class="fld"><label for="pl27-tp">Plano para testar</label><select class="inp" id="pl27-tp">${opts(Object.keys(NOMES).map(k => [k, `${NOMES[k]} · ${LIMITE[k]}`]), pl0)}</select></div>
      <p class="hint" style="margin:6px 0 0">Se a empresa já tem conta, use Ligar a uma empresa no perfil da conversa e depois Ativar plano.</p></div>`,
      { foot: `<button class="btn sec" data-close>Cancelar</button><button class="btn" id="pl27-tok">${q('#cp-t') ? 'Pôr a mensagem no campo' : 'Copiar a mensagem'}</button>`, onMount: m => {
        const md = m.closest('.md') || m; cabecalho(md, 'ativar', 'Link para o cliente criar a conta e começar o teste.');
        q('#pl27-tok', m).onclick = () => { const p = q('#pl27-tp', m).value, nm = pnome(i.nome); const txt = `${nm ? nm + ', p' : 'P'}ara ativar o seu teste grátis de 7 dias do NEXUM RH no plano ${NOMES[p]}, crie a conta da sua empresa por este link (leva uns 2 minutos):\n${CRIAR}?plano=${p}#criar\n\nAssim que criar, o teste já começa e eu te ajudo com a configuração por aqui.`; fechar(); usarTexto(txt); toast('Mensagem pronta: revise e envie.'); };
      } });
  }
  W.crmPlano27 = { mudarPlano, ativarPlano, statusMudanca, PW };

  const st = D.createElement('style'); st.id = 'crm-plano27-css'; st.textContent = `
.pl27 .i,.pl27-md .i,#pf-pl27 .i,.pl27-st .i{fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;flex:none}
.pl27-md .md-h h3{display:flex;align-items:center;gap:10px;flex-wrap:wrap}.pl27-hi{width:32px;height:32px;border-radius:10px;display:grid;place-items:center;background:var(--pri-s);color:var(--pri)}.pl27-hs{display:block;width:100%;font-size:12.5px;font-weight:500;color:var(--mut);margin-top:-4px}html:not(.crm-ap) .pl27-hs{padding-left:42px}
.pl27-cmp{display:grid;grid-template-columns:1fr 36px 1fr;gap:8px;margin-bottom:12px}.pl27-c{border:1px solid var(--line);border-radius:14px;padding:12px 14px;background:var(--soft)}.pl27-c small{display:block;font-size:11px;letter-spacing:.06em;text-transform:uppercase;font-weight:700;color:var(--mut)}.pl27-c b{display:block;font-size:16px;margin:4px 0 2px}.pl27-c span{font-size:12.5px;color:var(--mut)}.pl27-c.on{border-color:var(--pri);background:var(--pri-s)}.pl27-sx{display:grid;place-items:center;color:var(--pri)}
.pl27-g{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px}
.pl27-res{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:8px;margin:4px 0 12px}.pl27-res>div{border:1px solid var(--line2);border-radius:10px;padding:8px 10px}.pl27-res span{display:block;font-size:11.5px;color:var(--mut)}.pl27-res b{font-size:14.5px}.pl27-res b.up{color:var(--pri)}.pl27-res b.down{color:var(--ok)}
.pl27-pass{border:1px solid var(--line2);border-radius:12px;padding:10px 12px;margin-top:10px;display:grid;gap:8px}.pl27-pass>small{font-size:11px;letter-spacing:.06em;text-transform:uppercase;font-weight:700;color:var(--mut)}.pl27-pass>div{display:flex;gap:10px;align-items:flex-start}.pl27-pass>div>span{width:30px;height:30px;border-radius:9px;display:grid;place-items:center;background:var(--pri-s);color:var(--pri);flex:none}.pl27-pass p{margin:0;font-size:12.8px;color:var(--mut)}.pl27-pass p b{display:block;color:var(--txt);font-size:13.5px}
.pl27-emp{display:flex;gap:10px;align-items:center;justify-content:space-between;padding:12px 14px;border-radius:14px;background:linear-gradient(135deg,#0A1733,#16306b);color:#fff;margin-bottom:12px}.pl27-emp b{display:block;font-size:16px}.pl27-emp span{font-size:12.5px;color:#c7d2ee}
.pl27-tag{font-size:12px;font-weight:700;padding:5px 10px;border-radius:99px;background:rgba(255,255,255,.14);color:#fff!important;white-space:nowrap}.pl27-tag.ok{background:#0E8A5F}.pl27-tag.warn{background:#C9A227;color:#0A1733!important}.pl27-tag.bad{background:#C23B3B}
.pl27-op{display:grid;gap:8px;margin-bottom:12px}.pl27-o{display:flex;gap:10px;align-items:flex-start;border:1px solid var(--line);border-radius:12px;padding:10px 12px;cursor:pointer}.pl27-o:has(input:checked){border-color:var(--pri);background:var(--pri-s)}.pl27-o b{display:block;font-size:14px}.pl27-o small{color:var(--mut);font-size:12.5px}.pl27-o input{margin-top:3px}
.pl27-bt{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}.pl27-bt .btn{display:inline-flex;gap:6px;align-items:center}
.pl27-st{display:flex;gap:5px;align-items:center;width:100%;font-size:11.8px;color:var(--mut);margin-top:4px}.pl27-st.ok{color:var(--ok)}.pl27-st.warn{color:var(--warn)}.pl27-st.bad{color:var(--bad)}.pl27-row{flex-wrap:wrap}
@media (max-width:600px){.pl27-cmp{grid-template-columns:1fr}.pl27-sx{transform:rotate(90deg)}}`;
  D.head.appendChild(st);
  try { if (C.user && C.sel && q('#pf')) desenharPerfil(); if (C.user && q('#cp .cp-t')) botoes(); } catch (e) { eng(e); }
})();
