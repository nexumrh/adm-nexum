/* =====================================================================
   NEXUM CRM: Saúde do cliente (20/12)
   Nota de 0 a 100 para cada empresa cliente do NEXUM RH:
     Uso do sistema   até 50  (acessos do RH, funcionários, batidas de ponto, portal)
     Pagamentos       até 30  (mensalidade em dia, atrasos no ano, licença)
     Chamados         até 20  (chamados e conversas no mês, avaliações baixas)
   Avisos antes de cancelar: nota abaixo de 40, queda de 15 pontos em 7 dias,
   renovação em até 30 dias com nota abaixo de 70 e teste grátis acabando sem uso.
   - A proprietária mede (ela é quem lê os dados de uso e de pagamento). A medida
     fica em plataforma/saudeCli e a equipe só lê.
   - "Já falei com o cliente" fica em plataforma/crm.saudeTratados.
   - A nota nova aparece também na coluna Saúde de Empresas, na ficha e no
     Em risco (substitui a nota de uso quando há medida).
   Nada aqui manda mensagem, cobra ou bloqueia: o WhatsApp abre com o texto
   pronto para a pessoa revisar e enviar.
   Para voltar: tirar a linha <script src="crm-saude.js"> do crm.html.
   ===================================================================== */
(function () {
  'use strict';
  const AR = window.__ar; if (!AR || typeof C === 'undefined' || window.__crmSaude) return; window.__crmSaude = true;
  const W = window, D = document, { EXT, ABAS, ir, confirmar, csv, registrarLog, LS, fx } = AR;
  const nada = () => { };
  const PESO = { u: 50, p: 30, c: 20 };
  const VALIDADE = 6 * 3600e3; // mede de novo depois de 6 horas
  const iso30 = () => new Date(Date.now() - 30 * 864e5).toISOString(), isoD = n => new Date(Date.now() - n * 864e5 - 3 * 3600e3).toISOString().slice(0, 10);
  const dias = s => s ? Math.max(0, Math.floor((Date.now() - Date.parse(String(s).length <= 10 ? s + 'T12:00:00' : s)) / 864e5)) : null;
  const pnome = n => String(n || '').trim().split(/\s+/)[0] || '';
  const tenantPorId = id => (C.tenants || []).find(t => t.id === id) || null;
  const nivelDe = n => n >= 70 ? ['ok', 'Saudável'] : n >= 40 ? ['warn', 'Atenção'] : ['bad', 'Risco de cancelar'];
  Object.assign(ICN, {
    coracao: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 1 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8z"/><path d="M3 12h4l2-3 3 6 2-3h7"/>',
    medir: '<path d="M3 3v18h18"/><path d="m7 15 4-4 3 3 5-6"/>',
    feito: '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>'
  });

  /* ---------- dados guardados ---------- */
  const SC = { em: 0, empresas: {}, hist: {}, por: '' }; let TRAT = {}; let ouvindo = false, medindo = false;
  function ouvir() {
    if (ouvindo || typeof FB === 'undefined' || !FB || !FB.db || !C.user) return; ouvindo = true;
    FB.db.doc('plataforma/saudeCli').onSnapshot(s => { const d = s.exists ? s.data() : {}; SC.em = d.em || 0; SC.empresas = d.empresas || {}; SC.hist = d.hist || {}; SC.por = d.por || ''; injetar(true); }, nada);
    FB.db.doc('plataforma/crm').onSnapshot(s => { TRAT = (s.exists && s.data().saudeTratados) || {}; redesenhar(); }, nada);
  }
  const vivo = setInterval(() => { if (!C.user) return; ouvir(); if (ouvindo) { injetar(); auto(); } }, 1500);
  W.addEventListener('beforeunload', () => clearInterval(vivo));

  /* nota de 7 dias atrás (para a tendência e a queda) */
  function antes(tid, d = 7) { const lim = isoD(d), ks = Object.keys(SC.hist).sort().filter(k => k <= lim); const k = ks.pop(); return k ? (SC.hist[k] || {})[tid] : undefined; }

  /* a nota nova passa a ser a "saúde" das telas que já existiam (coluna Saúde, ficha, tendência, Em risco) */
  let injetado = -1;
  function injetar(forcar) {
    try {
      if (!SC.em || !C.saude) return; if (!forcar && injetado === SC.em && C.saude.__sc === SC.em) return;
      const e = C.saude.empresas = C.saude.empresas || {};
      Object.entries(SC.empresas).forEach(([tid, x]) => { if (!x || typeof x.n !== 'number') return; const o = e[tid] || {}; const a = antes(tid);
        e[tid] = { ...o, usoConector: typeof o.usoConector === 'number' ? o.usoConector : (typeof o.s === 'number' && o.__sc == null ? o.s : undefined), s: x.n, f: x.f || [], ant: typeof a === 'number' ? a : undefined, nome: o.nome || (tenantPorId(tid) || {}).nome, __sc: SC.em }; });
      C.saude.__sc = SC.em; injetado = SC.em; redesenhar();
    } catch (er) { self.__eng && __eng(er); }
  }
  let tRed = 0; function redesenhar() { clearTimeout(tRed); tRed = setTimeout(() => { try { fx(desenharNav); AR.pedirPagina(); } catch (e) { self.__eng && __eng(e); } }, 300); }

  /* ---------- medida (só a proprietária) ---------- */
  async function medirUso(t) {
    const [lg, pt, co] = await Promise.all([
      FB.db.collection(`tenants/${t.id}/logins`).where('em', '>=', iso30()).get().catch(() => null),
      FB.db.collection(`tenants/${t.id}/ponto`).where('data', '>=', isoD(7)).get().catch(() => null),
      FB.db.collection(`tenants/${t.id}/colab`).get().catch(() => null)]);
    if (!lg && !pt && !co) { const cx = (C.saude && C.saude.empresas || {})[t.id]; const v = cx && (typeof cx.usoConector === 'number' ? cx.usoConector : cx.__sc == null ? cx.s : null); return typeof v === 'number' ? { pts: Math.round(v / 100 * PESO.u), f: (cx.f || []).slice(0, 2) } : { pts: 0, f: ['Não foi possível medir o uso'] }; }
    const logins = lg ? lg.docs.map(d => d.data()) : [], rh = logins.filter(x => x.tipo === 'rh'), ultRh = rh.map(x => x.em).sort().pop() || '';
    const colab = co ? co.docs.map(d => d.data()).filter(c => c.status !== 'desligado') : [], portal = colab.filter(c => c.portal && c.portal.ativo !== false).length, batidas = pt ? pt.docs.reduce((s, d) => s + ((d.data().marc || []).length), 0) : 0;
    const dd = ultRh ? Math.floor((Date.now() - new Date(ultRh)) / 864e5) : 999, f = []; let s = 0;
    if (dd <= 2) s += 35; else if (dd <= 7) { s += 25; f.push(`O RH entrou há ${dd} dias`); } else if (dd <= 14) { s += 10; f.push(`O RH está sem entrar há ${dd} dias`); } else f.push(ultRh ? `O RH está sem entrar há ${dd} dias` : 'O RH nunca entrou no sistema');
    if (rh.length >= 12) s += 15; else if (rh.length >= 4) s += 8; else f.push('Pouco uso pelo RH no mês');
    if (colab.length >= 3) s += 15; else if (colab.length) { s += 7; f.push('Poucos funcionários cadastrados'); } else f.push('Nenhum funcionário cadastrado');
    const esperado = Math.max(1, colab.length * 5 * 2), uso = Math.min(1, batidas / esperado); s += Math.round(uso * 25); if (colab.length && uso < .3) f.push(batidas ? 'Pouca batida de ponto na semana' : 'Nenhuma batida de ponto na semana');
    if (colab.length && portal / colab.length >= .5) s += 10; else if (colab.length) f.push('Portal liberado para poucos funcionários');
    return { pts: Math.round(Math.min(100, s) / 100 * PESO.u), f, colab: colab.length, batidas, rh: rh.length, ultRh };
  }
  function medirPag(t, pags) {
    const h = hojeISO(), f = []; let p = PESO.p;
    if (t.bloqueado || t.suspenso) return { pts: 0, f: ['Conta bloqueada ou suspensa'] };
    if (t.trial) { p = 22; f.push(t.expira && t.expira < h ? 'O teste grátis acabou sem contratar' : 'Em teste grátis: ainda não pagou'); if (t.expira && t.expira < h) p = 5; }
    else if (t.expira && t.expira < h) return { pts: 0, f: [`Licença vencida desde ${fd(t.expira)}`] };
    const ca = t.cobrancaAberta;
    if (ca && ca.vencimento && ca.vencimento < h) { const at = diasEntre(ca.vencimento, h); p = Math.min(p, at <= 5 ? 18 : at <= 15 ? 8 : 0); f.push(`Mensalidade de ${brl(ca.valor)} atrasada há ${at} dia${at === 1 ? '' : 's'}`); }
    /* atrasos no último ano: pagamento registrado depois do fim da validade anterior */
    const l = (pags || []).filter(x => x.tid === t.id && x.data).sort((a, b) => String(a.data).localeCompare(String(b.data))), ano = isoD(365); let atr = 0;
    for (let k = 1; k < l.length; k++) { const prev = l[k - 1].validadeAte; if (prev && l[k].data >= ano && diasEntre(prev, l[k].data) > 3) atr++; }
    if (atr) { p = Math.max(0, p - 5 * atr); f.push(`Pagou com atraso ${atr} vez${atr === 1 ? '' : 'es'} no último ano`); }
    return { pts: p, f, atrasos: atr };
  }
  function medirCham(t, canc) {
    const d30 = iso30(), d90 = new Date(Date.now() - 90 * 864e5).toISOString(), tel9 = soD(t.telefone).slice(-9), f = []; let c = PESO.c;
    const sup = (C.sup || []).filter(x => x.tid === t.id), wa = (C.wa || []).filter(x => (x.tid === t.id || (tel9.length === 9 && soD(x.numero).slice(-9) === tel9)) && x.origem !== 'equipe');
    const n = sup.filter(x => String(x.criadoEm || '') >= d30).length + wa.filter(x => String(x.criadoEm || x.atualizadoEm || '') >= d30).length;
    if (n >= 5) { c -= 12; f.push(`${n} chamados e conversas nos últimos 30 dias`); } else if (n >= 3) { c -= 7; f.push(`${n} chamados e conversas nos últimos 30 dias`); } else if (n === 2) c -= 3;
    const ruins = [...sup, ...wa].filter(x => x.avaliacao && +x.avaliacao.nota <= 2 && String(x.avaliacao.em || x.concluidoEm || x.atualizadoEm || '') >= d90).length;
    if (ruins) { c -= Math.min(12, 6 * ruins); f.push(ruins > 1 ? `${ruins} avaliações baixas do atendimento` : 'Avaliou o atendimento com nota baixa'); }
    const parado = sup.filter(x => ['bot', 'analise'].includes(x.status) && dias(x.criadoEm) >= 3).length; if (parado) { c -= 4; f.push(`${parado} chamado${parado === 1 ? '' : 's'} aberto${parado === 1 ? '' : 's'} há 3 dias ou mais`); }
    const pedido = (canc || []).some(x => x.tid === t.id && x.status === 'pedido');
    return { pts: Math.max(0, c), f, n, pedido };
  }
  async function medirTudo(manual) {
    if (medindo || !dono()) return; medindo = true; const bt = $('#sc-med'); if (bt) { bt.disabled = true; bt.innerHTML = I('repetir') + 'Medindo…'; }
    try {
      const ts = (C.tenants || []).filter(t => t && t.id);
      const [pg, cn] = await Promise.all([FB.db.collection('pagamentos').get().then(s => s.docs.map(d => d.data())).catch(() => []), FB.db.collection('cancelamentos').get().then(s => s.docs.map(d => d.data())).catch(() => [])]);
      const emp = {};
      for (const t of ts) {
        try {
          const u = await medirUso(t), p = medirPag(t, pg), c = medirCham(t, cn); let n = u.pts + p.pts + c.pts; const f = [];
          if (c.pedido) { n = Math.min(n, 25); f.push('Pediu cancelamento'); }
          /* motivos na ordem do que mais pesou */
          const cat = [[PESO.p - p.pts, p.f], [PESO.u - u.pts, u.f], [PESO.c - c.pts, c.f]].sort((a, b) => b[0] - a[0]);
          cat.forEach(([, l]) => { if (l[0]) f.push(l[0]); }); cat.forEach(([, l]) => f.push(...l.slice(1))); /* primeiro o principal de cada parte, depois o resto */
          emp[t.id] = { n: Math.max(0, Math.min(100, Math.round(n))), u: u.pts, p: p.pts, c: c.pts, f: f.slice(0, 6), ...(u.ultRh ? { ur: u.ultRh } : {}) }; /* ur: último acesso do RH (27/12, usado no grupo Sem uso da mensagem para grupo) */
        } catch (e) { self.__eng && __eng(e); }
      }
      const hoje = hojeISO(), hist = { ...SC.hist, [hoje]: Object.fromEntries(Object.entries(emp).map(([k, v]) => [k, v.n])) }; Object.keys(hist).sort().slice(0, -35).forEach(k => delete hist[k]);
      const em = Date.now(); await FB.db.doc('plataforma/saudeCli').set({ em, por: C.nome || '', v: 1, empresas: emp, hist });
      if (manual) { toast(`Saúde medida em ${Object.keys(emp).length} empresa${Object.keys(emp).length === 1 ? '' : 's'}.`); fx(registrarLog, 'Mediu a saúde dos clientes'); }
    } catch (e) { if (manual) toast('Não foi possível medir: ' + (e.code || e.message), true); self.__eng && __eng(e); }
    finally { medindo = false; const b2 = $('#sc-med'); if (b2) { b2.disabled = false; b2.innerHTML = I('medir') + 'Medir agora'; } }
  }
  let autoFeito = false;
  function auto() { if (autoFeito || !dono() || !(C.tenants || []).length) return; autoFeito = true; if (Date.now() - (SC.em || 0) > VALIDADE) setTimeout(() => medirTudo(false), 4000); }

  /* ---------- avisos antes de cancelar ---------- */
  function avisosDe(t) {
    const x = SC.empresas[t.id]; if (!x || t.bloqueado) return [];
    const r = [], h = hojeISO(), a = antes(t.id), dd = t.expira ? diasEntre(h, t.expira) : null;
    if (x.n < 40) r.push({ k: 'baixa', txt: `Nota ${x.n} de 100: risco de cancelar`, tom: 'bad' });
    if (typeof a === 'number' && a - x.n >= 15) r.push({ k: 'queda', txt: `Caiu ${a - x.n} pontos em 7 dias (era ${a})`, tom: 'bad' });
    if (!t.trial && dd != null && dd >= 0 && dd <= 30 && x.n < 70) r.push({ k: 'renova', txt: `Renova em ${dd} dia${dd === 1 ? '' : 's'} com nota ${x.n}`, tom: 'warn' });
    if (t.trial && dd != null && dd >= 0 && dd <= 3 && x.u < PESO.u / 2) r.push({ k: 'teste', txt: `O teste acaba em ${dd} dia${dd === 1 ? '' : 's'} e a empresa quase não usou`, tom: 'warn' });
    return r;
  }
  /* "Já falei com o cliente" segura o aviso por 14 dias, a não ser que a nota caia mais 10 pontos */
  function tratado(t) { const z = TRAT[t.id], x = SC.empresas[t.id]; if (!z || !x) return null; if (dias(z.em) > 14) return null; if (typeof z.n === 'number' && z.n - x.n >= 10) return null; return z; }
  function listaAvisos(comTratados) {
    return (C.tenants || []).map(t => ({ t, x: SC.empresas[t.id], av: avisosDe(t), tr: tratado(t) })).filter(o => o.av.length && (comTratados || !o.tr))
      .sort((a, b) => (a.tr ? 1 : 0) - (b.tr ? 1 : 0) || a.x.n - b.x.n);
  }
  W.crmAvisosSaude = () => listaAvisos(false);

  /* entra no "Em risco" e no contador da área Clientes */
  if (typeof riscoDe === 'function') { const _rd = riscoDe; riscoDe = function (i) { const r = _rd.apply(this, arguments); try { const t = tenantDe(i); if (t) { const x = SC.empresas[t.id]; if (x && x.n < 40 && !r.some(y => /Nota de saúde/.test(y[0]))) r.push([`Nota de saúde ${x.n} de 100${(x.f || [])[0] ? ': ' + x.f[0] : ''}`, 'alta']); const q = avisosDe(t).find(a => a.k === 'queda'); if (q && !r.some(y => /Caiu .* pontos/.test(y[0]))) r.push([q.txt, 'media']); } } catch (e) { self.__eng && __eng(e); } return r; }; }

  /* ---------- ações ---------- */
  function textoContato(t, x) {
    const p = pnome(t.responsavel), m = (x && x.f || [])[0] || '', h = hojeISO(), dd = t.expira ? diasEntre(h, t.expira) : null;
    let ped = ' Tem alguma coisa em que eu possa te ajudar?';
    if (/atrasad|vencida/i.test(m)) ped = ' Vi que ficou uma mensalidade em aberto. Se precisar de outra data ou de outra forma de pagamento, me fala que eu te ajudo.';
    else if (/ponto/i.test(m)) ped = ' Vi que o ponto pelo celular está pouco usado. Posso te ajudar a liberar para a equipe em poucos minutos?';
    else if (/nunca entrou|sem entrar|entrou há/i.test(m)) ped = ' Notei que faz alguns dias que vocês não acessam. Quer que eu te mostre o caminho mais rápido para o fechamento do mês?';
    else if (/funcion/i.test(m)) ped = ' Posso te ajudar a importar os funcionários de uma planilha?';
    else if (/chamado|avalia/i.test(m)) ped = ' Vi que vocês precisaram do suporte algumas vezes. Quero entender o que aconteceu e resolver de vez.';
    else if (t.trial && dd != null && dd <= 3) ped = ` O teste grátis termina em ${dd} dia${dd === 1 ? '' : 's'}. Quer que eu te ajude a configurar o essencial antes disso?`;
    return `Olá${p ? ', ' + p : ''}! Aqui é da NEXUM. Passando para saber como está o NEXUM RH na ${t.nome}.${ped}`;
  }
  async function whatsCom({ tel, nome, tid, empresa, texto, etiqueta }) {
    const d = soD(tel); if (d.length < 10) return toast('Sem WhatsApp cadastrado para este cliente.', true);
    const numero = d.length <= 11 ? '55' + d : d, id = 'n_' + numero, ref = FB.db.collection('wa_conversas').doc(id);
    try {
      const s = await ref.get(), c = s.exists ? s.data() : null, livre = !c || ['fim', 'ia'].includes(c.coluna || 'ia') || c.oculto;
      await ref.set({ numero, nome: (c && c.nome) || nome || empresa || 'Cliente', ...(tid ? { tid, empresa: empresa || '' } : {}), etiquetas: [...new Set([...((c && c.etiquetas) || []), ...(etiqueta ? [etiqueta] : [])])], ...(livre ? { coluna: 'rh', fila: 'rh', etapa: 'fila', oculto: false, atendente: C.nome, atendenteEmail: C.user.email } : {}), ...(c ? {} : { origem: 'equipe', criadoEm: agora(), atualizadoEm: agora(), naoLidas: 0, ultimaMsg: 'Contato da equipe', ultimaDe: 'sistema' }) }, { merge: true });
      C.preTexto = { sel: 'wa:' + id, t: texto, ate: Date.now() + 30000 };
      for (let k = 0; k < 30 && !(C.wa || []).some(x => x.id === id); k++) await new Promise(r => setTimeout(r, 100));
      C.f.canal = 'todos'; C.f.etapa = 'abertos'; ir('inbox'); abrir('wa:' + id);
      setTimeout(() => { const t = $('#cp-t'); if (t && !t.value) { t.value = texto; t.dispatchEvent(new Event('input', { bubbles: true })); } if (t) t.focus(); toast('Mensagem pronta: revise e envie.'); }, 450);
    } catch (e) { toast(e.code || e.message, true); }
  }
  function falar(t) { const x = SC.empresas[t.id]; whatsCom({ tel: t.telefone, nome: t.responsavel || t.nome, tid: t.id, empresa: t.nome, etiqueta: 'Saúde do cliente', texto: textoContato(t, x) }); }
  function retorno(t) { const x = SC.empresas[t.id]; fx(agendarRetorno, { key: 'cl:' + t.id, empresa: t.nome, nome: t.responsavel || t.nome, tid: t.id, tel: t.telefone || '' }); setTimeout(() => { const n = $('#rt-n'); if (n && !n.value) n.value = `Saúde ${x ? x.n : '—'}/100: ${(avisosDe(t)[0] || {}).txt || 'falar com o cliente'}`; }, 60); }
  function marcarTratado(t, depois) {
    const x = SC.empresas[t.id];
    modal(`Já falei com o cliente: ${t.nome}`, `<p class="hint" style="margin-top:0">O aviso some por 14 dias. Ele volta antes se a nota cair mais 10 pontos.</p><div class="fld"><label for="sc-tn">O que foi combinado</label><textarea class="inp" id="sc-tn" rows="3" maxlength="300" placeholder="Ex.: liguei, vai liberar o portal para a equipe até sexta"></textarea></div>`,
      { foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="sc-tok">Guardar</button>', onMount: m => { $('#sc-tok', m).onclick = async () => {
        const nota = $('#sc-tn', m).value.trim(); if (nota.length < 4) return toast('Escreva em poucas palavras o que foi combinado.', true);
        try { await FB.db.doc('plataforma/crm').set({ saudeTratados: { [t.id]: { em: agora(), por: C.nome || C.user.email, n: x ? x.n : null, nota: nota.slice(0, 300) } } }, { merge: true }); await fx(registrarLog, `Tratou o aviso de saúde da ${t.nome}: ${nota.slice(0, 120)}`); fechar(); toast('Guardado.'); depois && depois(); } catch (e) { toast(e.code || e.message, true); } }; } });
  }

  /* ---------- telas ---------- */
  D.head.insertAdjacentHTML('beforeend', `<style id="sc-css">
    .sc-n{display:inline-flex;align-items:center;justify-content:center;min-width:42px;height:28px;padding:0 8px;border-radius:9px;font-weight:700;font-size:14px}
    .sc-n.ok{background:#E7F6EE;color:#13734A}.sc-n.warn{background:#FFF4DC;color:#8A5A00}.sc-n.bad{background:#FDECEC;color:#B3261E}
    .sc-pt{display:grid;grid-template-columns:repeat(3,minmax(78px,1fr));gap:6px 12px;min-width:260px}.sc-pt div{display:grid;gap:3px}.sc-pt small{font-size:11px;color:var(--mut,#6B7280);white-space:nowrap}
    .sc-b{height:6px;border-radius:6px;background:var(--line,#E5E7EB);overflow:hidden}.sc-b i{display:block;height:100%;border-radius:6px;background:#2E6BE6}.sc-b i.bad{background:#D93A3A}.sc-b i.warn{background:#E2A21A}
    .sc-av{display:grid;gap:8px}.sc-avi{display:flex;gap:12px;align-items:center;padding:12px;border:1px solid var(--line,#E5E7EB);border-radius:12px;flex-wrap:wrap}.sc-avi.tr{opacity:.62}
    .sc-avi .t{flex:1;min-width:200px}.sc-avi .t b{display:block}.sc-avi .t small{display:block;color:var(--mut,#6B7280)}
    .sc-chip{display:inline-flex;align-items:center;gap:6px;font-size:12px;font-weight:600;padding:3px 9px;border-radius:999px;margin:2px 4px 2px 0}.sc-chip.bad{background:#FDECEC;color:#B3261E}.sc-chip.warn{background:#FFF4DC;color:#8A5A00}
    .sc-chip svg{width:12px;height:12px}
    .sc-fx{margin-top:10px;display:grid;gap:8px}.sc-fx .sc-pt{grid-template-columns:repeat(3,1fr)}
    .sc-como{display:grid;gap:6px;margin:4px 8px 8px;font-size:13px}.sc-como b{font-weight:600}
    .sc-flt{display:flex;gap:6px;flex-wrap:wrap}.sc-flt button{border:1px solid var(--line,#E5E7EB);background:transparent;border-radius:999px;padding:5px 12px;font:inherit;font-size:13px;cursor:pointer;color:inherit}.sc-flt button.on{background:#1F3A93;border-color:#1F3A93;color:#fff}
  </style>`);
  const barra = (v, max) => { const p = Math.round(v / max * 100); return `<div class="sc-b" title="${v} de ${max}"><i class="${p < 40 ? 'bad' : p < 70 ? 'warn' : ''}" style="width:${p}%"></i></div>`; };
  const partes = x => `<div class="sc-pt"><div><small>Uso ${x.u}/${PESO.u}</small>${barra(x.u, PESO.u)}</div><div><small>Pagamentos ${x.p}/${PESO.p}</small>${barra(x.p, PESO.p)}</div><div><small>Chamados ${x.c}/${PESO.c}</small>${barra(x.c, PESO.c)}</div></div>`;
  const notaPill = n => `<span class="sc-n ${nivelDe(n)[0]}">${n}</span>`;
  const seta = (tid, n) => { const a = antes(tid); if (typeof a !== 'number') return ''; const d = n - a; return d > 2 ? `<small style="color:#13734A">subiu ${d} em 7 dias</small>` : d < -2 ? `<small style="color:#B3261E">caiu ${-d} em 7 dias</small>` : '<small>estável em 7 dias</small>'; };
  const medidoEm = () => SC.em ? `Medida em ${new Date(SC.em).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }).replace(',', ' às')}` : 'Ainda não medida';
  function comoFeita(btn) {
    AR.popover(btn, `<div class="ar-pop-h">Como a nota é feita</div><div class="sc-como">
      <div><b>Uso do sistema, até 50:</b> acessos do RH no mês, funcionários cadastrados, batidas de ponto na semana e portal liberado.</div>
      <div><b>Pagamentos, até 30:</b> mensalidade em dia; perde pontos com atraso, com pagamentos atrasados no último ano e com a licença vencida.</div>
      <div><b>Chamados, até 20:</b> perde pontos com muitos chamados e conversas no mês, avaliações baixas e chamado parado.</div>
      <div>70 ou mais é saudável, de 40 a 69 pede atenção e abaixo de 40 é risco de cancelar. Quem pediu cancelamento fica com no máximo 25.</div>
      <div>O aviso aparece com nota abaixo de 40, queda de 15 pontos em 7 dias, renovação em até 30 dias com nota abaixo de 70 e teste grátis acabando quase sem uso.</div></div>`);
  }
  let filtro = LS.get('crmnx:scf', 'todas'), busca = '';
  async function pagina(c, refresco) {
    ouvir();
    const ts = (C.tenants || []).filter(t => !t.bloqueado || SC.empresas[t.id]), med = ts.filter(t => SC.empresas[t.id]), notas = med.map(t => SC.empresas[t.id].n);
    const nv = k => med.filter(t => nivelDe(SC.empresas[t.id].n)[0] === k).length, avs = listaAvisos(true), abertos = avs.filter(o => !o.tr);
    const sem = !SC.em ? `<div class="ar-card ar-vazio">${dono() ? 'A saúde ainda não foi medida. Clique em Medir agora: leva alguns segundos por empresa.' : 'A saúde é medida quando a proprietária abre o CRM. Ainda não há medida.'}</div>` : '';
    const linhas = med.filter(t => filtro === 'todas' || nivelDe(SC.empresas[t.id].n)[0] === filtro).filter(t => !busca || (String(t.nome || '') + ' ' + t.id + ' ' + (t.responsavel || '')).toLowerCase().includes(busca)).sort((a, b) => SC.empresas[a.id].n - SC.empresas[b.id].n);
    const scroll = c.scrollTop;
    c.innerHTML = `<div class="ar-pg">
      <div class="ar-kpis">${AR.kpi(notas.length ? Math.round(notas.reduce((s, n) => s + n, 0) / notas.length) : '—', 'Nota média', `${med.length} empresa${med.length === 1 ? '' : 's'} medida${med.length === 1 ? '' : 's'}`, 'sc:todas', '')}${AR.kpi(nv('ok'), 'Saudáveis', '70 ou mais', 'sc:ok', '')}${AR.kpi(nv('warn'), 'Atenção', 'de 40 a 69', 'sc:warn', nv('warn') ? 'warn' : '')}${AR.kpi(nv('bad'), 'Risco de cancelar', 'abaixo de 40', 'sc:bad', nv('bad') ? 'bad' : '')}${AR.kpi(abertos.length, 'Avisos para tratar', 'antes de cancelar', 'sc:av', abertos.length ? 'bad' : '')}</div>
      ${sem}
      <div class="ar-card" id="sc-avc"><div class="ar-tbh"><h3>${I('alerta')}Avisos antes de cancelar<span>${abertos.length}</span></h3><span class="sp"></span><span class="hint">${esc(medidoEm())}</span><button class="btn ghost sm" id="sc-como">${I('info')}Como a nota é feita</button>${dono() ? `<button class="btn sec sm" id="sc-med">${I('medir')}Medir agora</button>` : ''}</div>
        <p class="hint" style="margin-top:0">Fale com o cliente antes de ele decidir cancelar. O WhatsApp abre com o texto pronto para você revisar e enviar.</p>
        <div class="sc-av">${avs.length ? avs.map((o, k) => `<div class="sc-avi ${o.tr ? 'tr' : ''}" data-sca="${esc(o.t.id)}">${notaPill(o.x.n)}<div class="t"><b>${esc(o.t.nome)}</b><div>${o.av.map(a => `<span class="sc-chip ${a.tom}">${I('alerta')}${esc(a.txt)}</span>`).join('')}</div><small>${esc((o.x.f || []).slice(0, 3).join(' · '))}${o.t.expira ? ` · licença até ${fd(o.t.expira)}` : ''}</small>${o.tr ? `<small>${I('feito')} ${esc(o.tr.por || '')} falou em ${fd(String(o.tr.em).slice(0, 10))}: ${esc(o.tr.nota || '')}</small>` : ''}</div>
          <div class="row" style="gap:6px;flex-wrap:wrap">${o.t.telefone ? `<button class="btn sec sm" data-sa="wa">${I('wa')}Chamar no WhatsApp</button>` : ''}<button class="btn ghost sm" data-sa="rt">${I('calendario')}Agendar retorno</button>${o.tr ? '' : `<button class="btn ghost sm" data-sa="ok">${I('feito')}Já falei</button>`}<button class="btn ghost sm" data-sa="ficha">Ficha</button></div></div>`).join('') : `<div class="ar-vazio">${SC.em ? 'Nenhum aviso agora: nenhuma empresa perto de cancelar.' : 'Sem medida ainda.'}</div>`}</div></div>
      <div class="ar-card ar-tbw"><div class="ar-tbh"><h3>${I('coracao')}Saúde de cada empresa<span>${linhas.length}</span></h3><span class="sp"></span><div class="sc-flt">${[['todas', 'Todas'], ['bad', 'Risco'], ['warn', 'Atenção'], ['ok', 'Saudáveis']].map(([k, n]) => `<button data-scf="${k}" class="${filtro === k ? 'on' : ''}">${n}</button>`).join('')}</div><div class="busca" style="width:min(260px,100%)">${I('busca')}<input class="inp" id="sc-q" placeholder="Buscar empresa" value="${esc(busca)}" autocomplete="off"></div><button class="btn sec sm" id="sc-csv">${I('baixar')}Exportar</button></div>
        <div class="ar-tbs"><table class="ar-tb"><thead><tr><th>Empresa</th><th>Nota</th><th>Uso, pagamentos e chamados</th><th>O que mais pesou</th><th>Licença até</th><th></th></tr></thead><tbody>${linhas.length ? linhas.map(t => { const x = SC.empresas[t.id]; return `<tr data-tid2="${esc(t.id)}"><td><b>${esc(t.nome)}</b><small>${t.trial ? 'teste grátis' : esc(fx(AR.planoN, t) || '')}</small></td><td>${notaPill(x.n)}${seta(t.id, x.n)}</td><td>${partes(x)}</td><td><small style="white-space:normal">${esc((x.f || []).slice(0, 2).join(' · ') || 'Tudo certo')}</small></td><td>${t.expira ? fd(t.expira) : '—'}</td><td class="n"><button class="btn ghost sm" data-scfi="${esc(t.id)}">Ficha</button></td></tr>`; }).join('') : `<tr><td colspan="6"><div class="ar-vazio">${busca ? 'Nada encontrado com essa busca.' : 'Nenhuma empresa neste filtro.'}</div></td></tr>`}</tbody></table></div></div></div>`;
    if (refresco) c.scrollTop = scroll;
    $('#sc-como', c).onclick = e => comoFeita(e.currentTarget);
    const md = $('#sc-med', c); if (md) md.onclick = () => medirTudo(true);
    $$('[data-kpi]', c).forEach(b => b.onclick = () => { const k = b.dataset.kpi.slice(3); if (k === 'av') return $('#sc-avc', c).scrollIntoView({ behavior: 'smooth' }); filtro = k; LS.set('crmnx:scf', k); pagina(c); });
    $$('[data-scf]', c).forEach(b => b.onclick = () => { filtro = b.dataset.scf; LS.set('crmnx:scf', filtro); pagina(c); });
    const q = $('#sc-q', c); q.oninput = () => { busca = q.value.trim().toLowerCase(); clearTimeout(q._t); q._t = setTimeout(() => { pagina(c); const n = $('#sc-q', c); if (n) { n.focus(); n.setSelectionRange(n.value.length, n.value.length); } }, 250); };
    $$('[data-sca]', c).forEach(el => { const t = tenantPorId(el.dataset.sca); if (!t) return; $$('[data-sa]', el).forEach(b => b.onclick = () => { const a = b.dataset.sa; if (a === 'wa') return falar(t); if (a === 'rt') return retorno(t); if (a === 'ok') return marcarTratado(t, () => pagina(c, true)); W.abrirFicha(null, t); }); });
    $$('[data-scfi]', c).forEach(b => b.onclick = () => { const t = tenantPorId(b.dataset.scfi); if (t) W.abrirFicha(null, t); });
    $('#sc-csv', c).onclick = () => csv('saude-clientes', ['Empresa', 'Código', 'Nota', 'Situação', 'Uso (até 50)', 'Pagamentos (até 30)', 'Chamados (até 20)', 'Nota 7 dias atrás', 'Motivos', 'Avisos', 'Licença até'], med.map(t => { const x = SC.empresas[t.id], a = antes(t.id); return [t.nome, t.id, x.n, nivelDe(x.n)[1], x.u, x.p, x.c, typeof a === 'number' ? a : '', (x.f || []).join(' | '), avisosDe(t).map(v => v.txt).join(' | '), t.expira ? fd(t.expira) : '']; }));
  }

  /* aba em Clientes */
  { const a = ABAS.cli; ABAS.cli = () => { const l = a(); const i = l.findIndex(x => x[0] === 'a:cl-emp'); l.splice(i + 1, 0, ['a:cl-saude', 'Saúde do cliente']); return l; }; }
  EXT.PAG['a:cl-saude'] = pagina; EXT.vivas.push('a:cl-saude');

  /* Hoje: os avisos que ainda ninguém tratou */
  EXT.hoje.push(c => {
    const l = listaAvisos(false); if (!l.length || $('#sc-hoje', c)) return; const ref = $('.ar-kpis', c); if (!ref) return;
    ref.insertAdjacentHTML('afterend', `<div class="ar-card" id="sc-hoje"><div class="ar-tbh"><h3>${I('alerta')}Avisos antes de cancelar<span>${l.length}</span></h3><span class="sp"></span><button class="btn sec sm" id="sc-hv">Ver todos</button></div>
      <div class="sc-av">${l.slice(0, 4).map(o => `<div class="sc-avi" data-sch="${esc(o.t.id)}" role="button" tabindex="0">${notaPill(o.x.n)}<div class="t"><b>${esc(o.t.nome)}</b><small>${esc(o.av.map(a => a.txt).join(' · '))}</small></div></div>`).join('')}</div></div>`);
    $('#sc-hv', c).onclick = () => ir('a:cl-saude');
    $$('[data-sch]', c).forEach(el => { const go = () => ir('a:cl-saude'); el.onclick = go; el.onkeydown = e => { if (e.key === 'Enter') go(); }; });
  });

  /* ficha: as três partes da nota e o aviso */
  EXT.ficha.push((box, t) => {
    const x = SC.empresas[t.id]; if (!x) return; const card = box.querySelector('.ar-card'); if (!card || card.querySelector('.sc-fx')) return;
    const av = avisosDe(t), tr = tratado(t);
    const sdg = card.querySelector('.ar-sdg'); if (sdg) sdg.insertAdjacentHTML('afterend', `<div class="sc-fx">${partes(x)}${av.length ? `<div>${av.map(a => `<span class="sc-chip ${a.tom}">${I('alerta')}${esc(a.txt)}</span>`).join('')}</div>` : ''}${tr ? `<small class="hint">${esc(tr.por || '')} falou com o cliente em ${fd(String(tr.em).slice(0, 10))}: ${esc(tr.nota || '')}</small>` : av.length ? `<div class="row" style="gap:6px;flex-wrap:wrap">${t.telefone ? `<button class="btn sec sm" data-sfx="wa">${I('wa')}Chamar no WhatsApp</button>` : ''}<button class="btn ghost sm" data-sfx="ok">${I('feito')}Já falei</button></div>` : ''}</div>`);
    $$('[data-sfx]', card).forEach(b => b.onclick = () => b.dataset.sfx === 'wa' ? falar(t) : marcarTratado(t, () => W.abrirFicha(null, t)));
  });

  /* aviso na tela quando aparece empresa nova perto de cancelar (uma vez por empresa e por dia, neste navegador) */
  setInterval(() => {
    try { if (!C.user || !SC.em || document.hidden) return; const vistos = LS.get('crmnx:scvistos', {}), h = hojeISO(); const novos = listaAvisos(false).filter(o => vistos[o.t.id] !== h);
      if (!novos.length) return; novos.forEach(o => { vistos[o.t.id] = h; }); Object.keys(vistos).forEach(k => { if (vistos[k] !== h) delete vistos[k]; }); LS.set('crmnx:scvistos', vistos);
      toast(novos.length === 1 ? `Aviso de saúde: ${novos[0].t.nome} está perto de cancelar.` : `Aviso de saúde: ${novos.length} empresas perto de cancelar.`);
    } catch (e) { self.__eng && __eng(e); }
  }, 20000);
})();
