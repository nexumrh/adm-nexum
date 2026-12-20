/* Painel da Equipe: etiquetas nos atendimentos, chat interno com menção, escalar caso, relatório semanal
   e alerta de clientes que voltam muito. Só no Portal da Equipe (?equipe), por cima de equipe-app-adm.js.
   Para desfazer só esta parte: tirar a linha deste script no index.html. */
(function () {
  'use strict';
  const X = window.EQX; if (!X || !X.svg) return;
  const { svg, IC, ok, on, LS, minDe, tempo, iniciais, tel, primeiro, norm, D } = X;
  const ETQ = [['duvida', 'Dúvida', '#1A5CFF'], ['erro', 'Erro', '#DC2626'], ['cobranca', 'Cobrança', '#B45309'], ['pedido', 'Pedido', '#7C3AED'], ['outro', 'Outro', '#64748B']];
  const ETQ_N = Object.fromEntries(ETQ.map((e) => [e[0], e]));
  const VOLTA_MIN = 3; // atendimentos em 7 dias para o alerta
  const I2 = {
    equipe: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6 6 0 0 1 3.5 6"/>',
    subir: '<path d="M12 19V5M5 12l7-7 7 7"/>',
    descer: '<path d="M12 5v14M5 12l7 7 7-7"/>',
    etiqueta: '<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.3"/>',
    relat: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    volta: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>',
    enviar: '<path d="m22 2-7 20-4-9-9-4z"/><path d="M22 2 11 13"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    arroba: '<circle cx="12" cy="12" r="4"/><path d="M16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-4 8"/>'
  };
  const eu = () => String(ok(emailEu) || '').toLowerCase();
  const agoraIso = () => new Date().toISOString();
  const SP = 3 * 3600e3; // horário de Brasília (sem horário de verão)
  const dia = (d) => new Date(new Date(d).getTime() - SP).toISOString().slice(0, 10);
  function inicioSemana(d) { const x = new Date(d.getTime() - SP); const dw = (x.getUTCDay() + 6) % 7; x.setUTCHours(0, 0, 0, 0); x.setUTCDate(x.getUTCDate() - dw); return new Date(x.getTime() + SP); }
  const fmtD = (d) => new Date(d).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', timeZone: 'America/Sao_Paulo' });
  const hora = (s) => new Date(s).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', timeZone: 'America/Sao_Paulo' });
  const mf = (n) => n == null ? '—' : n < 60 ? Math.round(n) + ' min' : `${Math.floor(n / 60)} h ${String(Math.round(n % 60)).padStart(2, '0')}`;
  const media = (l) => l.length ? l.reduce((s, v) => s + v, 0) / l.length : null;
  const convs = () => (WA.convs || []).filter((c) => ok(() => waVisivel(c)) !== false);

  /* ---------- pessoas da equipe (para mencionar e escalar) ---------- */
  let donoLido = false;
  function pessoas() {
    if (!donoLido && ok(() => FB.db)) { donoLido = true; FB.db.doc('plataforma/equipe').get().then((s) => { const d = s.data() || {}; if (d.dono && !A.eqxDono) A.eqxDono = d.dono; if (!A.membros && d.membros) A.membros = d.membros; }).catch(() => { }); }
    const l = Object.entries(A.membros || {}).filter(([, m]) => m && m.ativo !== false).map(([e, m]) => ({ e: e.toLowerCase(), n: m.nome || e, papel: m.papel || '' }));
    (ok(() => DONO_EMAILS) || []).forEach((e) => { e = e.toLowerCase(); if (!l.some((p) => p.e === e)) l.push({ e, n: (A.eqxDono && A.eqxDono.nome) || 'Proprietária', papel: 'dono' }); });
    return l;
  }
  const nomeP = (e) => { const p = pessoas().find((x) => x.e === String(e || '').toLowerCase()); return p ? p.n : (e || ''); };
  const papelNome = (p) => p === 'dono' ? 'Proprietária' : ok(() => PAPEL_NX[p][0]) || '';

  /* ---------------- 1. etiquetas ---------------- */
  const etqTags = (l) => (l || []).map((k) => ETQ_N[k]).filter(Boolean).map(([, n, c]) => `<span class="eqx-tag eqx-etg" style="--c:${c}">${n}</span>`).join('');
  function etqHTML(l) { const s = new Set(l || []); return `<div class="eqx-etq"><span class="eqx-etl">${svg(I2.etiqueta, 14)}Assunto</span>${ETQ.map(([k, n, c]) => `<button type="button" class="eqx-etb${s.has(k) ? ' on' : ''}" style="--c:${c}" data-etq="${k}" aria-pressed="${s.has(k)}">${n}</button>`).join('')}</div>`; }
  function ligaEtq(box, ler, salvar) {
    box.querySelectorAll('[data-etq]').forEach((b) => b.onclick = async () => {
      const s = new Set(ler() || []), k = b.dataset.etq; if (s.has(k)) s.delete(k); else s.add(k);
      b.disabled = true; try { await salvar([...s]); b.classList.toggle('on', s.has(k)); b.setAttribute('aria-pressed', String(s.has(k))); } catch (e) { toast('Não foi possível salvar o assunto.', true); } b.disabled = false;
    });
  }
  X.item.push((c) => etqTags(c.etiquetas) + (c.escalado && c.escalado.para && (c.coluna || 'ia') !== 'fim' ? `<span class="eqx-tag" style="--c:#DC2626">${svg(I2.subir, 11)} Escalado: ${esc(primeiro(c.escalado.paraNome))}</span>` : ''));
  X.sig.push((c) => [(c.etiquetas || []).join(','), c.escalado && c.escalado.em].join('|'));

  /* ---------------- 2. chat interno da equipe ---------------- */
  /* fica em plataforma/presenca, na chave de cada pessoa (as regras atuais já deixam cada um mexer só na própria) */
  const CH = { msgs: [], on: false, ini: true, un: null, men: new Set(), ref: null };
  function ouvirChat() {
    if (CH.on || !ok(() => FB.db && A.uid)) return; CH.on = true;
    CH.un = FB.db.doc('plataforma/presenca').onSnapshot((s) => {
      const d = s.exists ? s.data() : {}, l = [];
      Object.entries(d).forEach(([uid, v]) => (v && Array.isArray(v.chat) ? v.chat : []).forEach((m) => { if (m && m.id && m.t) l.push({ ...m, uid }); }));
      l.sort((a, b) => String(a.em).localeCompare(String(b.em)));
      const antes = new Set(CH.msgs.map((m) => m.id)); CH.msgs = l;
      if (!CH.ini) l.filter((m) => !antes.has(m.id) && m.uid !== A.uid).forEach((m) => { if ((m.men || []).includes(eu())) { toast(`${primeiro(m.nome)} mencionou você: ${String(m.t).slice(0, 80)}`); ok(waBeep); } });
      CH.ini = false; pintaChat(); badgeChat(); ok(X.atualizaTopo);
    }, () => { CH.on = false; });
    ok(() => A.unsub.push(() => { if (CH.un) CH.un(); CH.on = false; CH.ini = true; CH.msgs = []; }));
  }
  const vistoChat = () => LS.get('nx:eqChat:' + A.uid, '');
  const naoLidas = () => CH.msgs.filter((m) => m.uid !== A.uid && String(m.em) > vistoChat());
  function badgeChat() {
    const b = D.getElementById('eqx-chb'); if (!b) return; const n = naoLidas().length, i = b.querySelector('i');
    i.hidden = !n; i.textContent = n > 99 ? '99+' : n; b.setAttribute('aria-label', n ? `Chat da equipe: ${n} mensagens novas` : 'Chat da equipe');
  }
  async function enviarChat(t, men, ref) {
    const msg = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), t: String(t).slice(0, 500), em: agoraIso(), nome: X.meuNome() || eu(), email: eu() };
    if (men && men.length) msg.men = men; if (ref) msg.ref = ref;
    const doc = FB.db.doc('plataforma/presenca'), FV = firebase.firestore.FieldValue;
    try { await doc.update({ [`${A.uid}.chat`]: FV.arrayUnion(msg) }); }
    catch (e) { if (e && e.code === 'not-found') await doc.set({ [A.uid]: { chat: [msg] } }, { merge: true }); else throw e; }
    const meus = CH.msgs.filter((x) => x.uid === A.uid);
    if (meus.length >= 60) { const ult = [...meus, msg].filter((x, i, a) => a.findIndex((y) => y.id === x.id) === i).slice(-40).map(({ uid, ...r }) => r); doc.update({ [`${A.uid}.chat`]: ult }).catch(() => { }); }
    return msg;
  }
  function textoMsg(m) {
    let h = esc(m.t); (m.men || []).forEach((e) => { const n = primeiro(nomeP(e)); if (n) h = h.split('@' + esc(n)).join(`<b class="eqx-men">@${esc(n)}</b>`); });
    return h.replace(/\n/g, '<br>');
  }
  function pintaChat() {
    const ul = D.getElementById('eqx-chl'); if (!ul) return;
    if (!CH.msgs.length) { ul.innerHTML = `<li class="eqx-vz">${svg(I2.equipe, 28)}<b>Nenhuma mensagem ainda</b><span>Combine algo com a equipe aqui. Para chamar alguém, use Mencionar: a pessoa recebe um aviso.</span></li>`; return; }
    let ult = ''; const meu = eu();
    ul.innerHTML = CH.msgs.slice(-120).map((m) => {
      const d = dia(m.em), cab = d !== ult ? `<li class="eqx-chd">${d === dia(new Date()) ? 'Hoje' : fmtD(m.em)}</li>` : ''; ult = d;
      const mim = m.uid === A.uid, men = (m.men || []).includes(meu);
      return `${cab}<li class="eqx-cm${mim ? ' eu' : ''}${men ? ' men' : ''}"><span class="eqx-cma">${esc(iniciais(m.nome))}</span><div><div class="eqx-cmh"><b>${esc(mim ? 'Você' : m.nome || '')}</b><span>${hora(m.em)}</span></div><p>${textoMsg(m)}</p>${m.ref && m.ref.id ? `<button type="button" class="eqx-cmr" data-chref="${esc(m.ref.tipo)}|${esc(m.ref.id)}">${svg(IC.chat, 13)}${esc(m.ref.rot || 'Abrir atendimento')}</button>` : ''}</div></li>`;
    }).join('');
    ul.querySelectorAll('[data-chref]').forEach((b) => b.onclick = () => { const [tp, id] = b.dataset.chref.split('|'); abrirRef(tp, id); });
    const w = ul.closest('.modal-b') || ul.parentElement; if (w) w.scrollTop = w.scrollHeight;
    if (CH.msgs.length) LS.set('nx:eqChat:' + A.uid, CH.msgs[CH.msgs.length - 1].em); badgeChat(); ok(X.atualizaTopo);
  }
  function abrirWa(id) {
    if (!(WA.convs || []).some((c) => c.id === id)) return toast('Esta conversa não está mais na lista.', true);
    if (A.view === 'crm' && ok(() => CRM.cfg)) X.abrirConv(id); else { A.eqxAbrir = id; go('crm'); }
  }
  function abrirRef(tp, id) {
    closeModal(true);
    if (tp === 'wa') abrirWa(id);
    else if (tp === 'sup') { if (!(A.sup || []).some((x) => x.protocolo === id)) return toast('Você não tem acesso a este chamado.', true); ok(() => supChat(id)); }
  }
  function abrirChat(ref, menc) {
    ouvirChat(); CH.ref = ref || null; CH.men = new Set(menc ? [menc] : []);
    const ps = pessoas().filter((p) => p.e !== eu());
    const m = modal('Chat da equipe', '<ul class="eqx-chl" id="eqx-chl"></ul>', {
      foot: `<div class="eqx-chc"><div class="eqx-chx" id="eqx-chx"></div><div class="eqx-chi"><select class="inp" id="eqx-chp" aria-label="Mencionar alguém"><option value="">Mencionar</option>${ps.map((p) => `<option value="${esc(p.e)}">${esc(p.n)}${papelNome(p.papel) ? ' · ' + esc(papelNome(p.papel)) : ''}</option>`).join('')}</select><textarea class="inp" id="eqx-cht" rows="2" maxlength="500" placeholder="Escreva para a equipe" aria-label="Mensagem para a equipe"></textarea><button class="btn" id="eqx-che">${svg(I2.enviar, 16)}<span>Enviar</span></button></div></div>`
    });
    if (!m) return; m.classList.add('eqx-chm');
    const ta = m.querySelector('#eqx-cht'), sel = m.querySelector('#eqx-chp'), chx = m.querySelector('#eqx-chx'), bt = m.querySelector('#eqx-che');
    const chips = () => { chx.innerHTML = `${CH.ref ? `<span class="eqx-chip2">${svg(IC.chat, 13)}Sobre: <b>${esc(CH.ref.rot)}</b><button type="button" data-chx="ref" aria-label="Tirar o atendimento">${svg(I2.x, 12)}</button></span>` : ''}${[...CH.men].map((e) => `<span class="eqx-chip2">${svg(I2.arroba, 13)}${esc(nomeP(e))}<button type="button" data-chx="${esc(e)}" aria-label="Tirar ${esc(nomeP(e))}">${svg(I2.x, 12)}</button></span>`).join('')}`;
      chx.querySelectorAll('[data-chx]').forEach((b) => b.onclick = () => { if (b.dataset.chx === 'ref') CH.ref = null; else CH.men.delete(b.dataset.chx); chips(); }); };
    const poeArroba = (e) => { const n = primeiro(nomeP(e)); if (n && !ta.value.includes('@' + n)) ta.value = (`@${n} ` + ta.value).trimEnd() + ' '; };
    CH.men.forEach(poeArroba); chips();
    sel.onchange = () => { if (sel.value) { CH.men.add(sel.value); poeArroba(sel.value); chips(); sel.value = ''; ta.focus(); } };
    const enviar = async () => {
      const t = ta.value.trim(); if (!t) return ta.focus();
      ps.forEach((p) => { if (t.includes('@' + primeiro(p.n))) CH.men.add(p.e); });
      bt.disabled = true;
      try { await enviarChat(t, [...CH.men], CH.ref); ta.value = ''; CH.men = new Set(); CH.ref = null; chips(); }
      catch (e) { toast('Não foi possível enviar. Confira a internet e tente de novo.', true); }
      bt.disabled = false; ta.focus();
    };
    bt.onclick = enviar; ta.onkeydown = (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); enviar(); } };
    pintaChat(); setTimeout(() => ta.focus(), 50);
  }
  X.topo.push(() => {
    if (D.getElementById('eqx-chb')) return; const s = D.getElementById('eqx-sino'); if (!s) return;
    s.insertAdjacentHTML('beforebegin', `<button type="button" class="eqx-ib" id="eqx-chb" aria-label="Chat da equipe" title="Chat da equipe (M)">${svg(I2.equipe, 19)}<i hidden></i></button>`);
    D.getElementById('eqx-chb').onclick = () => abrirChat(); ouvirChat(); badgeChat();
  });
  D.addEventListener('keydown', (e) => {
    if (!on() || e.ctrlKey || e.metaKey || e.altKey || (e.key !== 'm' && e.key !== 'M')) return;
    const t = e.target; if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
    if (D.querySelector('#modal-root .modal')) return; e.preventDefault(); abrirChat();
  });

  /* ---------------- 3. escalar o caso ---------------- */
  function escalar(alvo) {
    const ps = pessoas().filter((p) => p.e !== eu() && (alvo.tipo === 'wa' || ['suporte', 'selecao', 'dono'].includes(p.papel)));
    const grupo = (rot, l) => l.length ? `<optgroup label="${esc(rot)}">${l.map((p) => `<option value="${esc(p.e)}">${esc(p.n)}</option>`).join('')}</optgroup>` : '';
    const tec = ps.filter((p) => p.papel === 'suporte'), dn = ps.filter((p) => p.papel === 'dono'), out = ps.filter((p) => p.papel !== 'suporte' && p.papel !== 'dono');
    const m = modal('Escalar o caso', `<p class="hint" style="margin-top:0">${esc(alvo.rot)}</p>
      <div class="fld"><label for="eqx-esp">Passar para</label><select class="inp" id="eqx-esp"><option value="">Escolha quem vai receber</option>${grupo('Suporte técnico', tec)}${grupo('Proprietária', dn)}${grupo('Outras áreas', out)}</select></div>
      <div class="fld"><label for="eqx-esm">O que já foi feito e o que falta</label><textarea class="inp" id="eqx-esm" rows="4" maxlength="400" placeholder="Ex.: o cliente já refez o cadastro do rosto e o erro continua."></textarea></div>
      <p class="hint">${alvo.tipo === 'wa' ? 'Quem receber passa a ser responsável pela conversa' : 'Quem receber'} abre o mesmo atendimento, com todo o histórico, e recebe um aviso no chat da equipe.</p>`,
      { size: 'sm', foot: `<button class="btn sec" data-close>Cancelar</button><button class="btn" id="eqx-esok">${svg(I2.subir, 16)}Escalar</button>` });
    if (!m) return;
    const bt = m.querySelector('#eqx-esok');
    bt.onclick = async () => {
      const para = m.querySelector('#eqx-esp').value, mot = m.querySelector('#eqx-esm').value.trim();
      if (!para) return toast('Escolha quem vai receber o caso.', true); if (mot.length < 3) return toast('Escreva o que já foi feito.', true);
      const em = agoraIso(), pn = nomeP(para), meu = X.meuNome() || eu(), info = { para, paraNome: pn, por: eu(), porNome: meu, em, motivo: mot };
      bt.disabled = true;
      try {
        if (alvo.tipo === 'wa') { await waRef(alvo.id).set({ escalado: info, resp: { email: para, nome: pn, em } }, { merge: true }); await waRef(alvo.id).collection('msgs').add({ de: 'sistema', t: `Caso escalado por ${meu} para ${pn}: ${mot}`, em }); }
        else await FB.db.doc('suporte/' + alvo.id).update({ escalado: info });
        try { await enviarChat(`@${primeiro(pn)} escalei este caso para você: ${mot}`, [para], { tipo: alvo.tipo, id: alvo.id, rot: alvo.rot }); } catch (e) { /* o caso já foi passado; o aviso aparece pelo sino */ }
        ok(() => logEq('escalar', `${alvo.rot} para ${pn}`.slice(0, 200)));
        closeModal(true); toast(`Caso passado para ${pn}.`);
      } catch (e) { bt.disabled = false; toast(ok(() => crmErro(e)) || 'Não foi possível escalar. Tente de novo.', true); }
    };
  }
  const escTxt = (s) => s && s.para ? `<div class="eqx-escl">${svg(I2.subir, 14)}<span>Escalado por <b>${esc(s.porNome || s.por)}</b> para <b>${esc(s.paraNome || s.para)}</b> há ${tempo(minDe(s.em))}: ${esc(s.motivo || '')}</span></div>` : '';
  const vistoEsc = (id, em) => LS.get('nx:eqEsc:' + id, '') >= em;
  const marcaEsc = (id, s) => { if (s && s.para === eu()) LS.set('nx:eqEsc:' + id, s.em); };

  /* ---------------- 5. clientes que voltam muito ---------------- */
  function voltaram(ini, fim) {
    const I = ini.toISOString(), F = fim.toISOString(), di = dia(ini), df = dia(fim), g = new Map();
    const add = (k, nome, tipo, quando, ref, tid) => { if (!k) return; const x = g.get(k) || { k, nome, tid, n: 0, sup: 0, wa: 0, ult: '', ref: null }; x.n++; x[tipo]++; if (String(quando) > x.ult) { x.ult = String(quando); x.ref = ref; } g.set(k, x); };
    (A.sup || []).filter((x) => x.criadoEm && x.criadoEm >= I && x.criadoEm < F).forEach((x) => { const t = (A.tenants || []).find((y) => y.id === x.tid); add(x.tid || (x.empresa ? 'n:' + norm(x.empresa) : ''), t ? t.nome : x.empresa, 'sup', x.criadoEm, { tipo: 'sup', id: x.protocolo }, t && t.id); });
    convs().forEach((c) => {
      const dias = Object.keys(c.diasCliente || {}).filter((k) => k >= di && k < df);
      if (!dias.length && c.criadoEm && c.criadoEm >= I && c.criadoEm < F) dias.push(dia(c.criadoEm));
      if (!dias.length) return; const t = X.empresaDaConv(c);
      const k = t ? t.id : c.tid || (c.empresa ? 'n:' + norm(c.empresa) : 'w:' + c.id);
      dias.forEach((d) => add(k, t ? t.nome : c.empresa || c.nome || tel(c.numero), 'wa', d === dia(c.atualizadoEm || 0) ? c.atualizadoEm : d + 'T15:00:00.000Z', { tipo: 'wa', id: c.id }, t && t.id));
    });
    return [...g.values()].filter((x) => x.n >= VOLTA_MIN).sort((a, b) => b.n - a.n || b.ult.localeCompare(a.ult));
  }
  const alertaVoltas = () => voltaram(new Date(Date.now() - 7 * 864e5), new Date(Date.now() + 60e3));
  const contaTxt = (x) => `${x.n} atendimentos em 7 dias${x.sup && x.wa ? ` (${x.sup} no suporte, ${x.wa} no WhatsApp)` : x.sup ? ' no suporte' : ' no WhatsApp'}`;
  function voltasHTML(l) {
    return `<div class="eqx-ph"><div><h2>Clientes que voltaram muito</h2><p class="hint">Empresas com ${VOLTA_MIN} ou mais atendimentos nos últimos 7 dias. Pode ser um problema maior: vale olhar com calma.</p></div></div>
      <ul class="eqx-vl">${l.slice(0, 6).map((x) => `<li><span class="eqx-vli">${svg(I2.volta, 16)}</span><div><b>${esc(x.nome || 'Sem nome')}</b><span>${esc(contaTxt(x))}</span></div><div class="eqx-vla">${x.ref ? `<button class="btn ghost sm" data-vref="${esc(x.ref.tipo)}|${esc(x.ref.id)}">Último atendimento</button>` : ''}${x.tid ? `<button class="btn sec sm" data-vtid="${esc(x.tid)}">Ver ficha</button>` : ''}</div></li>`).join('')}</ul>`;
  }
  function ligaVoltas(box) {
    box.querySelectorAll('[data-vref]').forEach((b) => b.onclick = () => { const [tp, id] = b.dataset.vref.split('|'); abrirRef(tp, id); });
    box.querySelectorAll('[data-vtid]').forEach((b) => b.onclick = () => { const t = (A.tenants || []).find((y) => y.id === b.dataset.vtid); if (t) ok(() => detalhes(t)); });
  }
  /* guarda os dias em que o cliente escreveu no WhatsApp (uma conversa por número serve vários atendimentos) */
  const diasGravados = new Set();
  function marcaDias() {
    const lim = new Date(Date.now() - 7 * 864e5).toISOString(), velho = dia(Date.now() - 45 * 864e5), FV = firebase.firestore.FieldValue;
    let n = 0;
    (WA.convs || []).forEach((c) => {
      if (n >= 20 || c.ultimaDe !== 'cliente' || !c.atualizadoEm || c.atualizadoEm < lim) return;
      const d = dia(c.atualizadoEm), k = c.id + d; if ((c.diasCliente || {})[d] || diasGravados.has(k)) return;
      diasGravados.add(k); n++;
      const patch = { [d]: true }; Object.keys(c.diasCliente || {}).filter((x) => x < velho).forEach((x) => { patch[x] = FV.delete(); });
      waRef(c.id).set({ diasCliente: patch }, { merge: true }).catch(() => { diasGravados.delete(k); });
    });
  }

  /* ---------------- 4. relatório semanal ---------------- */
  function relatorio(ini, fim) {
    const I = ini.toISOString(), F = fim.toISOString(), dentro = (s) => !!s && String(s) >= I && String(s) < F, di = dia(ini), df = dia(fim);
    const sup = A.sup || [], wa = convs();
    const supN = sup.filter((x) => dentro(x.criadoEm));
    const waAt = wa.filter((c) => Object.keys(c.diasCliente || {}).some((k) => k >= di && k < df) || dentro(c.criadoEm) || (c.ultimaDe === 'cliente' && dentro(c.atualizadoEm)));
    const fech = sup.filter((x) => dentro(x.concluidoEm)).length + wa.filter((c) => (c.coluna || 'ia') === 'fim' && dentro(c.finalizadoEm || c.atualizadoEm)).length;
    const tr = ok(() => temposResposta(sup, I, F)) || {}, ts = Object.values(tr).reduce((a, l) => a.concat(l || []), []);
    const notas = [...sup.filter((x) => x.avaliacao && dentro(x.avaliacao.em)).map((x) => +x.avaliacao.nota), ...wa.filter((c) => c.pesquisa && c.pesquisa.nota && dentro(c.pesquisa.respondidaEm)).map((c) => +c.pesquisa.nota)].filter((n) => n > 0);
    const ass = {}; [...supN, ...waAt].forEach((x) => { const l = (x.etiquetas || []).filter((k) => ETQ_N[k]); if (!l.length) ass._ = (ass._ || 0) + 1; l.forEach((k) => { ass[k] = (ass[k] || 0) + 1; }); });
    return { ini, fim, atend: supN.length + waAt.length, sup: supN.length, wa: waAt.length, fech, tm: media(ts), nt: ts.length, nota: media(notas), nn: notas.length, ass, voltas: voltaram(ini, fim), temSup: !!A.sup };
  }
  function semanas() {
    const esta = inicioSemana(new Date()), passada = new Date(esta.getTime() - 7 * 864e5), antes = new Date(passada.getTime() - 7 * 864e5);
    return { esta, passada, antes, agora: new Date(Date.now() + 60e3) };
  }
  const chaveSemana = () => dia(semanas().passada);
  function delta(a, b, menorMelhor) {
    if (a == null || b == null || a === b) return '';
    const subiu = a > b, bom = menorMelhor == null ? null : menorMelhor ? !subiu : subiu;
    return `<span class="eqx-dl ${bom == null ? 'neu' : bom ? 'bom' : 'ruim'}">${svg(subiu ? I2.subir : I2.descer, 12)}${subiu ? 'mais' : 'menos'} que a semana anterior</span>`;
  }
  function resumoTxt(r) {
    const per = `${fmtD(r.ini)} a ${fmtD(new Date(Math.min(r.fim.getTime(), Date.now()) - 1))}`;
    const as = Object.entries(r.ass).filter(([k]) => k !== '_').sort((a, b) => b[1] - a[1]).map(([k, n]) => `${ETQ_N[k][1]} ${n}`).join(', ');
    return [`Resumo do atendimento NEXUM (${per})`, `Atendimentos: ${r.atend}${r.temSup ? ` (${r.sup} no suporte, ${r.wa} no WhatsApp)` : ''}`, `Fechados: ${r.fech}`, r.temSup ? `Tempo médio de resposta: ${mf(r.tm)}` : '', `Nota média: ${r.nota == null ? 'sem notas' : r.nota.toFixed(1).replace('.', ',') + ` (${r.nn} notas)`}`, as ? `Assuntos: ${as}` : '', r.voltas.length ? `Voltaram muito: ${r.voltas.slice(0, 3).map((x) => `${x.nome} (${x.n})`).join(', ')}` : ''].filter(Boolean).join('\n');
  }
  function relatorioHTML() {
    const s = semanas(), qual = A.eqxRel === 'esta' ? 'esta' : 'passada';
    const r = qual === 'esta' ? relatorio(s.esta, s.agora) : relatorio(s.passada, s.esta), p = qual === 'esta' ? relatorio(s.passada, new Date(s.passada.getTime() + (Date.now() - s.esta.getTime()))) : relatorio(s.antes, s.passada);
    const per = `${fmtD(r.ini)} a ${fmtD(new Date(Math.min(r.fim.getTime(), Date.now()) - 1))}`;
    const k = (rot, v, sub, d) => `<div class="eqx-rk"><span>${rot}</span><b>${v}</b>${sub ? `<small>${sub}</small>` : ''}${d || ''}</div>`;
    const tot = Object.values(r.ass).reduce((a, n) => a + n, 0), mx = Math.max(1, ...Object.values(r.ass));
    const ass = [...ETQ.map(([kk, n, c]) => [kk, n, c, r.ass[kk] || 0]), ['_', 'Sem assunto', '#CBD5E1', r.ass._ || 0]].filter((x) => x[3]).sort((a, b) => b[3] - a[3]);
    return `<div class="eqx-ph"><div><h2>Relatório da semana</h2><p class="hint">${esc(per)}. Montado sozinho com os atendimentos${r.temSup ? ' do suporte e' : ''} do WhatsApp que você vê. Toda segunda o da semana passada fica pronto.</p></div>
      <div class="eqx-rh"><div class="eqx-seg" role="tablist"><button role="tab" class="${qual === 'passada' ? 'on' : ''}" aria-selected="${qual === 'passada'}" data-rel="passada">Semana passada</button><button role="tab" class="${qual === 'esta' ? 'on' : ''}" aria-selected="${qual === 'esta'}" data-rel="esta">Esta semana</button></div><button class="btn ghost sm" id="eqx-rcp">${svg(IC.copiar, 15)}Copiar resumo</button></div></div>
      <div class="eqx-rg">${k('Atendimentos', r.atend, r.temSup ? `${r.sup} no suporte · ${r.wa} no WhatsApp` : `${r.wa} no WhatsApp`, delta(r.atend, p.atend, null))}${k('Fechados', r.fech, '', delta(r.fech, p.fech, false))}${r.temSup ? k('Tempo de resposta', mf(r.tm), r.nt ? `média de ${r.nt} respostas` : 'sem respostas no suporte', delta(r.tm, p.tm, true)) : ''}${k('Nota média', r.nota == null ? '—' : r.nota.toFixed(1).replace('.', ','), r.nn ? `${r.nn} nota${r.nn === 1 ? '' : 's'}` : 'sem notas', delta(r.nota, p.nota, false))}</div>
      <div class="eqx-rc"><div><div class="eqx-h4">Assuntos que mais apareceram</div>${tot ? `<ul class="eqx-ra">${ass.map(([, n, c, v]) => `<li><span>${esc(n)}</span><i><em style="width:${Math.round(v / mx * 100)}%;background:${c}"></em></i><b>${v}</b></li>`).join('')}</ul>${r.ass._ ? `<p class="hint">Marque o assunto em cada conversa para este quadro ficar completo.</p>` : ''}` : '<p class="hint">Nenhum atendimento no período.</p>'}</div>
      <div><div class="eqx-h4">Voltaram mais vezes</div>${r.voltas.length ? `<ul class="eqx-rv">${r.voltas.slice(0, 4).map((x) => `<li><b>${esc(x.nome || 'Sem nome')}</b><span>${x.n} atendimentos</span></li>`).join('')}</ul>` : `<p class="hint">Nenhuma empresa com ${VOLTA_MIN} ou mais atendimentos no período.</p>`}</div></div>`;
  }
  function ligaRelatorio(box) {
    box.querySelectorAll('[data-rel]').forEach((b) => b.onclick = () => { A.eqxRel = b.dataset.rel; box.innerHTML = relatorioHTML(); ligaRelatorio(box); });
    const cp = box.querySelector('#eqx-rcp'); if (cp) cp.onclick = () => { const s = semanas(), r = A.eqxRel === 'esta' ? relatorio(s.esta, s.agora) : relatorio(s.passada, s.esta); navigator.clipboard.writeText(resumoTxt(r)).then(() => toast('Resumo copiado.'), () => toast('Não foi possível copiar.', true)); };
    if ((A.eqxRel || 'passada') === 'passada') LS.set('nx:eqRel:' + A.uid, chaveSemana());
  }

  /* ---------------- Central ---------------- */
  X.central.push((c, cl, cr) => {
    const rel = D.createElement('section'); rel.className = 'panel eqx-relp'; rel.id = 'eqx-rel'; rel.innerHTML = relatorioHTML(); ligaRelatorio(rel);
    const tools = cl.querySelector('.ca-tabs'); const toolsP = tools ? tools.closest('.panel') : null;
    if (toolsP && toolsP.parentElement === cl) cl.insertBefore(rel, toolsP); else cl.appendChild(rel);
    const l = alertaVoltas();
    if (l.length) { const v = D.createElement('section'); v.className = 'panel eqx-vlp'; v.innerHTML = voltasHTML(l); ligaVoltas(v); cr.prepend(v); }
  });

  /* ---------------- notificações ---------------- */
  X.notif.push(() => {
    const l = [], me = eu();
    convs().filter((c) => c.escalado && c.escalado.para === me && (c.coluna || 'ia') !== 'fim' && !vistoEsc(c.id, c.escalado.em)).forEach((c) => l.push({ k: 'esc:' + c.id, ic: I2.subir, tit: `Caso escalado para você: ${c.empresa || c.nome || tel(c.numero)}`, sub: `${c.escalado.porNome || ''}: ${c.escalado.motivo || ''}`, desde: c.escalado.em, urg: true, abrir: () => abrirWa(c.id) }));
    (A.sup || []).filter((x) => x.escalado && x.escalado.para === me && x.status !== 'concluido' && !vistoEsc(x.protocolo, x.escalado.em)).forEach((x) => l.push({ k: 'esc:' + x.protocolo, ic: I2.subir, tit: `Chamado escalado para você: ${x.empresa || ''}`, sub: `${x.escalado.porNome || ''}: ${x.escalado.motivo || ''}`, desde: x.escalado.em, urg: true, abrir: () => ok(() => supChat(x.protocolo)) }));
    const visto = vistoChat();
    CH.msgs.filter((m) => m.uid !== A.uid && (m.men || []).includes(me) && String(m.em) > visto).forEach((m) => l.push({ k: 'men:' + m.id, ic: I2.arroba, tit: `${m.nome} mencionou você`, sub: String(m.t).slice(0, 120), desde: m.em, urg: true, abrir: () => abrirChat() }));
    const s = semanas();
    if (LS.get('nx:eqRel:' + A.uid, '') !== chaveSemana() && Date.now() - s.esta.getTime() < 7 * 864e5) l.push({ k: 'rel', ic: I2.relat, tit: 'Relatório da semana passada pronto', sub: `${fmtD(s.passada)} a ${fmtD(new Date(s.esta.getTime() - 1))}: volume, tempo de resposta, nota e assuntos`, desde: s.esta.toISOString(), abrir: () => { A.eqxRel = 'passada'; go('central'); setTimeout(() => { const r = D.getElementById('eqx-rel'); if (r) r.scrollIntoView({ block: 'start', behavior: 'smooth' }); }, 300); } });
    alertaVoltas().slice(0, 3).forEach((x) => l.push({ k: 'vol:' + x.k, ic: I2.volta, tit: `${x.nome || 'Uma empresa'} voltou ${x.n} vezes em 7 dias`, sub: 'Pode ser um problema maior. Veja o último atendimento.', desde: x.ult.length > 10 ? x.ult : '', abrir: () => { if (x.ref) abrirRef(x.ref.tipo, x.ref.id); } }));
    return l;
  });

  /* ---------------- dentro das conversas ---------------- */
  function avisoFicha(aside, k) {
    if (!aside || !k) return; const x = alertaVoltas().find((y) => y.k === k); if (!x || aside.querySelector('.eqx-fva')) return;
    aside.insertAdjacentHTML('afterbegin', `<div class="eqx-fva">${svg(I2.volta, 15)}<span><b>Voltou ${x.n} vezes em 7 dias.</b> Pode haver um problema maior por trás.</span></div>`);
  }
  function barraAcoes(rotulo) {
    return `<div class="eqx-xa"><button type="button" class="btn ghost sm" data-xcol>${svg(I2.equipe, 15)}Chamar colega</button><button type="button" class="btn ghost sm" data-xesc>${svg(I2.subir, 15)}Escalar</button><span class="hint">${esc(rotulo)}</span></div>`;
  }
  X.wa.push((dest, c, m) => {
    const rot = `${c.nome || tel(c.numero)}${c.empresa ? ' · ' + c.empresa : ''}`, alvo = { tipo: 'wa', id: c.id, rot };
    dest.insertAdjacentHTML('beforeend', `${escTxt(c.escalado && (c.coluna || 'ia') !== 'fim' ? c.escalado : null)}${etqHTML(c.etiquetas)}${barraAcoes('')}`);
    ligaEtq(dest.querySelector('.eqx-etq'), () => ((WA.convs || []).find((x) => x.id === c.id) || c).etiquetas, async (l) => { await waRef(c.id).set({ etiquetas: l }, { merge: true }); c.etiquetas = l; });
    dest.querySelector('[data-xcol]').onclick = () => abrirChat(alvo);
    dest.querySelector('[data-xesc]').onclick = () => escalar(alvo);
    marcaEsc(c.id, c.escalado);
    const t = X.empresaDaConv(c); avisoFicha(m.querySelector('.eqx-ficha'), t ? t.id : c.tid || (c.empresa ? 'n:' + norm(c.empresa) : 'w:' + c.id));
  });
  X.sup.push((conv, x, m) => {
    const rot = `Chamado ${x.protocolo}${x.empresa ? ' · ' + x.empresa : ''}`, alvo = { tipo: 'sup', id: x.protocolo, rot };
    const bar = D.createElement('div'); bar.className = 'eqx-dest eqx-sdest';
    bar.innerHTML = `${escTxt(x.status !== 'concluido' ? x.escalado : null)}${etqHTML(x.etiquetas)}${barraAcoes('')}`;
    conv.prepend(bar);
    ligaEtq(bar.querySelector('.eqx-etq'), () => ((A.sup || []).find((y) => y.protocolo === x.protocolo) || x).etiquetas, async (l) => { await FB.db.doc('suporte/' + x.protocolo).update({ etiquetas: l }); x.etiquetas = l; });
    bar.querySelector('[data-xcol]').onclick = () => abrirChat(alvo);
    bar.querySelector('[data-xesc]').onclick = () => escalar(alvo);
    marcaEsc(x.protocolo, x.escalado);
    avisoFicha(m.querySelector('.eqx-ficha'), x.tid || (x.empresa ? 'n:' + norm(x.empresa) : ''));
  });

  X.tick.push(() => { pessoas(); ouvirChat(); marcaDias(); badgeChat(); });

  const st = D.createElement('style'); st.id = 'eqx-css2';
  st.textContent = `
.eqx-etq{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-top:8px;padding-top:8px;border-top:1px solid var(--line2)}
.eqx-etl{display:inline-flex;align-items:center;gap:5px;font-size:12.5px;color:var(--mut);margin-right:2px}
.eqx-etb{min-height:30px;padding:4px 11px;border-radius:99px;border:1px solid var(--line);background:var(--card);color:var(--txt);font:600 12.5px var(--f);cursor:pointer}
.eqx-etb:hover{border-color:var(--c)}.eqx-etb.on{background:var(--c);border-color:var(--c);color:#fff}.eqx-etb:focus-visible{outline:2px solid var(--c);outline-offset:2px}
.eqx-tag.eqx-etg{font-weight:600}
.eqx-xa{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-top:8px}
.eqx-escl{display:flex;gap:8px;align-items:flex-start;margin-top:8px;padding:8px 10px;border-radius:10px;background:var(--bad-s);color:var(--txt);font-size:13px}.eqx-escl svg{color:var(--bad);flex:none;margin-top:2px}
.eqx-sdest{margin:0 0 10px}.eqx-sdest>.eqx-etq:first-child{margin-top:0;padding-top:0;border-top:0}.eqx-dl.neu{color:var(--mut)}
.eqx-fva{display:flex;gap:8px;align-items:flex-start;margin:0 0 10px;padding:10px 12px;border-radius:12px;background:var(--warn-s);color:var(--txt);font-size:13px}.eqx-fva svg{color:var(--warn);flex:none;margin-top:2px}
#eqx-chb{position:relative}
.modal.eqx-chm .modal-b{background:var(--bg)}
.eqx-chl{list-style:none;margin:0;padding:4px 0;display:flex;flex-direction:column;gap:10px}
.eqx-chd{align-self:center;font-size:11.5px;font-weight:700;color:var(--mut);background:var(--card);border:1px solid var(--line);border-radius:99px;padding:2px 10px}
.eqx-cm{display:flex;gap:8px;align-items:flex-end;max-width:88%}.eqx-cm.eu{align-self:flex-end;flex-direction:row-reverse}
.eqx-cma{width:30px;height:30px;border-radius:50%;flex:none;display:grid;place-items:center;font:700 11.5px var(--f);background:var(--pri-s);color:var(--pri-d)}
.eqx-cm>div{background:var(--card);border:1px solid var(--line);border-radius:14px 14px 14px 4px;padding:8px 11px;min-width:0}.eqx-cm.eu>div{background:var(--pri-s);border-color:transparent;border-radius:14px 14px 4px 14px}
.eqx-cm.men>div{border-color:var(--pri);box-shadow:0 0 0 1px var(--pri)}
.eqx-cmh{display:flex;gap:8px;align-items:baseline;justify-content:space-between}.eqx-cmh b{font-size:12.5px}.eqx-cmh span{font-size:11.5px;color:var(--mut)}
.eqx-cm p{margin:3px 0 0;font-size:14px;line-height:1.4;overflow-wrap:anywhere}.eqx-men{color:var(--pri-d)}
.eqx-cmr{all:unset;cursor:pointer;display:inline-flex;align-items:center;gap:5px;margin-top:6px;font-size:12.5px;font-weight:600;color:var(--pri-d);padding:4px 8px;border-radius:8px;background:var(--card);border:1px solid var(--line)}.eqx-cmr:hover{border-color:var(--pri)}
.eqx-chc{width:100%;display:flex;flex-direction:column;gap:6px}.eqx-chx{display:flex;gap:6px;flex-wrap:wrap}.eqx-chx:empty{display:none}
.eqx-chip2{display:inline-flex;align-items:center;gap:5px;font-size:12.5px;padding:3px 4px 3px 9px;border-radius:99px;background:var(--pri-s);color:var(--pri-d)}.eqx-chip2 button{all:unset;cursor:pointer;width:22px;height:22px;display:grid;place-items:center;border-radius:50%}.eqx-chip2 button:hover{background:rgba(0,0,0,.08)}
.eqx-chi{display:grid;grid-template-columns:150px 1fr auto;gap:8px;align-items:end}.eqx-chi textarea{resize:none;min-height:44px}.eqx-chi .btn{min-height:44px}
.eqx-rh{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
.eqx-rg{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin:10px 0 14px}
.eqx-rk{border:1px solid var(--line);border-radius:12px;padding:12px 14px;display:flex;flex-direction:column;gap:2px}.eqx-rk>span{font-size:12.5px;color:var(--mut)}.eqx-rk b{font-size:24px;line-height:1.2}.eqx-rk small{font-size:12px;color:var(--mut)}
.eqx-dl{display:inline-flex;align-items:center;gap:3px;font-size:11.5px;font-weight:600;margin-top:2px}.eqx-dl.bom{color:var(--ok)}.eqx-dl.ruim{color:var(--bad)}
.eqx-rc{display:grid;grid-template-columns:1.4fr 1fr;gap:16px}.eqx-rc .eqx-h4{margin:0 0 8px}
.eqx-ra{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:7px}.eqx-ra li{display:grid;grid-template-columns:96px 1fr 28px;gap:8px;align-items:center;font-size:13px}.eqx-ra i{height:9px;border-radius:99px;background:var(--line2);overflow:hidden}.eqx-ra em{display:block;height:100%;border-radius:99px}.eqx-ra b{text-align:right}
.eqx-rv{list-style:none;margin:0;padding:0}.eqx-rv li{display:flex;justify-content:space-between;gap:8px;padding:7px 0;border-bottom:1px solid var(--line2);font-size:13px}.eqx-rv li:last-child{border-bottom:0}.eqx-rv span{color:var(--mut);white-space:nowrap}
.eqx-vl{list-style:none;margin:6px 0 0;padding:0}.eqx-vl li{display:flex;gap:10px;align-items:center;padding:9px 0;border-bottom:1px solid var(--line2);flex-wrap:wrap}.eqx-vl li:last-child{border-bottom:0}
.eqx-vli{width:32px;height:32px;border-radius:10px;display:grid;place-items:center;background:var(--warn-s);color:var(--warn);flex:none}.eqx-vl li>div:nth-child(2){flex:1;min-width:150px;display:flex;flex-direction:column}.eqx-vl li>div span{font-size:12.5px;color:var(--mut)}.eqx-vla{display:flex;gap:6px}
.eqx-vlp{border-color:#F5D9A6}html[data-theme="dark"] .eqx-vlp{border-color:#5A4316}
.eqx-relp .eqx-ph>div:first-child{flex:1 1 260px;min-width:0}
@media (max-width:820px){body.eqx .eqx-cg{grid-template-columns:minmax(0,1fr)}.eqx-cl>*,.eqx-cr>*{min-width:0}.eqx-rh{width:100%}.eqx-rh .eqx-seg{flex:1}.eqx-chi{grid-template-columns:1fr auto}.eqx-chi select{grid-column:1/-1}.eqx-chi .btn span{display:none}.eqx-rc{grid-template-columns:1fr}.eqx-rg{grid-template-columns:repeat(2,minmax(0,1fr))}.eqx-rk b{font-size:20px}.eqx-cm{max-width:94%}.eqx-vla{width:100%}}
`;
  D.head.appendChild(st);
})();
