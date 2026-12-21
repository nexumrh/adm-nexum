/* =====================================================================
   NEXUM CRM: Indicações (20/12)
   O cliente indica outra empresa pelo próprio NEXUM RH (formulário em
   Início > Indique o NEXUM) e a equipe acompanha cada uma aqui, em
   Vendas > Indicações. Entram também as indicações pelo link de
   indicação que já existia (leads e empresas com indicadoPor).
   - Cada indicação feita pelo sistema vira um lead (mesmo código) no funil.
   - Situação: Nova, Em contato, Demonstração, Em teste, Virou cliente,
     Não fechou. Quando a empresa indicada aparece entre os clientes
     (mesmo telefone, e-mail ou CNPJ), a situação muda sozinha.
   - Prêmio: texto e liga/desliga em "Prêmio" (plataforma/publico.indicacao).
     Aqui só se registra que o prêmio foi entregue. Nada dá desconto,
     estende licença ou paga sozinho.
   Para voltar: tirar a linha <script src="crm-indicacoes.js"> do crm.html.
   ===================================================================== */
(function () {
  'use strict';
  const AR = window.__ar; if (!AR || typeof C === 'undefined' || window.__crmInd) return; window.__crmInd = true;
  const W = window, D = document, { EXT, ABAS, ir, confirmar, csv, registrarLog, LS, fx } = AR;
  const nada = () => { };
  const ST = [['nova', 'Nova'], ['contato', 'Em contato'], ['demo', 'Demonstração'], ['teste', 'Em teste'], ['cliente', 'Virou cliente'], ['perdida', 'Não fechou']];
  const STN = Object.fromEntries(ST), STC = { nova: 'warn', contato: '', demo: '', teste: '', cliente: 'ok', perdida: 'bad' };
  /* o que o NEXUM RH já mostrava antes desta tela (1 mês grátis): vale até a proprietária salvar outra coisa */
  const PREMIO_PADRAO = { premioAtivo: true, premio: '1 mês grátis na sua assinatura', regra: 'Lançado na sua licença quando o pagamento da empresa indicada for confirmado.', padrao: true };
  Object.assign(ICN, { indicar: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M19 8v6M22 11h-6"/>', presente: '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13M19 12v9H5v-9M7.5 8a2.5 2.5 0 0 1 0-5C10 3 12 8 12 8s2-5 4.5-5a2.5 2.5 0 0 1 0 5"/>' });
  const pode = () => dono() || (typeof podeLeads === 'function' && podeLeads()) || C.papel === 'suporte' || C.papel === 'coordenador';
  const podeMudar = () => dono() || C.papel === 'comercial' || C.papel === 'coordenador';
  const pnome = n => String(n || '').trim().split(/\s+/)[0] || '';
  const tenantPorId = id => (C.tenants || []).find(t => t.id === id) || null;
  const nomeT = id => (tenantPorId(id) || {}).nome || id || '—';
  const d8 = v => soD(v).slice(-8);

  /* ---------- dados ---------- */
  const IND = { l: [], ok: false, cfg: null }; let ouvindo = false;
  function ouvir() {
    if (ouvindo || typeof FB === 'undefined' || !FB || !FB.db || !C.user || !pode()) return; ouvindo = true;
    FB.db.collection('indicacoes').orderBy('criadoEm', 'desc').limit(500).onSnapshot(s => { IND.l = s.docs.map(d => ({ id: d.id, ...d.data() })); IND.ok = true; vivas(); }, e => { IND.ok = true; IND.erro = e.code || e.message; vivas(); });
    FB.db.doc('plataforma/publico').onSnapshot(s => { const d = s.exists ? s.data() : {}; IND.cfg = d.indicacao ? { ...d.indicacao } : { ...PREMIO_PADRAO }; vivas(); }, nada);
  }
  const vivo = setInterval(() => { if (C.user) ouvir(); }, 1500);
  W.addEventListener('beforeunload', () => clearInterval(vivo));
  let tV = 0; function vivas() { clearTimeout(tV); tV = setTimeout(() => { try { auto(); if (C.view === 'a:vd-ind') AR.pedirPagina(); } catch (e) { self.__eng && __eng(e); } }, 300); }
  const cfg = () => IND.cfg || PREMIO_PADRAO;

  /* empresa indicada que já virou cliente (ou está em teste) */
  function achar(r) {
    const ts = C.tenants || [];
    return ts.find(t => r.tenantId && t.id === r.tenantId)
      || ts.find(t => t.id !== r.tid && ((r.whatsapp && d8(r.whatsapp).length === 8 && d8(t.telefone) === d8(r.whatsapp)) || (r.email && String(t.email || '').toLowerCase() === String(r.email).toLowerCase()) || (r.cnpj && soD(t.cnpj) && soD(t.cnpj) === soD(r.cnpj))))
      || null;
  }
  const sitDe = t => !t ? '' : t.trial ? 'teste' : (!t.bloqueado ? 'cliente' : '');
  function linhas() {
    const out = [], usados = new Set();
    IND.l.forEach(x => { const t = achar(x); usados.add(x.id); if (t) usados.add('t:' + t.id); out.push({ k: 'i:' + x.id, fonte: 'sistema', x, id: x.id, tid: x.tid, quem: x.empresaIndicante || nomeT(x.tid), autor: x.autor || '', empresa: x.empresa, contato: x.contato, tel: x.whatsapp, email: x.email || '', em: x.criadoEm, obs: x.obs || '', t, st: (t && sitDe(t) && !['perdida'].includes(x.status) && ST.findIndex(s => s[0] === sitDe(t)) > ST.findIndex(s => s[0] === x.status)) ? sitDe(t) : (x.status || 'nova'), premio: x.premio || null, leadId: x.leadId }); });
    (C.leads || []).filter(l => l.indicadoPor && !usados.has(l.id)).forEach(l => { const r = { whatsapp: l.whatsapp, tid: l.indicadoPor }; const t = (C.tenants || []).find(y => y.indicadoPor === l.indicadoPor && d8(y.telefone) === d8(l.whatsapp)) || achar(r); if (t) usados.add('t:' + t.id);
      out.push({ k: 'l:' + l.id, fonte: 'link', id: l.id, tid: l.indicadoPor, quem: nomeT(l.indicadoPor), empresa: l.empresa || l.nome, contato: l.nome, tel: l.whatsapp, em: l.em, obs: '', t, st: t ? sitDe(t) || 'nova' : ({ contato: 'contato', ganho: 'cliente', perdido: 'perdida' }[l.status] || 'nova'), premio: t && t.indicBonusEm ? { entregueEm: t.indicBonusEm, por: 'Painel do Dono', nota: 'Mês grátis' } : null, leadId: l.id }); });
    (C.tenants || []).filter(t => t.indicadoPor && !usados.has('t:' + t.id)).forEach(t => out.push({ k: 't:' + t.id, fonte: 'link', id: t.id, tid: t.indicadoPor, quem: nomeT(t.indicadoPor), empresa: t.nome, contato: t.responsavel || '', tel: t.telefone, email: t.email || '', em: t.criadoEm, obs: '', t, st: sitDe(t) || 'perdida', premio: t.indicBonusEm ? { entregueEm: t.indicBonusEm, por: 'Painel do Dono', nota: 'Mês grátis' } : null }));
    return out.sort((a, b) => String(b.em || '').localeCompare(String(a.em || '')));
  }
  /* a situação muda sozinha quando a empresa indicada entra (só quem pode mudar grava, uma vez) */
  const gravando = new Set();
  function auto() {
    if (!podeMudar() || !IND.l.length || !(C.tenants || []).length) return;
    linhas().filter(r => r.fonte === 'sistema' && r.st !== (r.x.status || 'nova') && r.t && !gravando.has(r.id)).forEach(r => { gravando.add(r.id);
      FB.db.doc(`indicacoes/${r.id}`).update({ status: r.st, tenantId: r.t.id, tenantNome: r.t.nome || '', atualizadoEm: agora(), hist: firebase.firestore.FieldValue.arrayUnion({ em: agora(), por: 'CRM (automático)', status: r.st }) }).catch(nada); });
  }

  /* ---------- ações ---------- */
  async function whatsCom({ tel, nome, empresa, texto, etiqueta }) {
    const d = soD(tel); if (d.length < 10) return toast('Sem WhatsApp nesta indicação.', true);
    const numero = d.length <= 11 ? '55' + d : d, id = 'n_' + numero, ref = FB.db.collection('wa_conversas').doc(id);
    try {
      const s = await ref.get(), c = s.exists ? s.data() : null, livre = !c || ['fim', 'ia'].includes(c.coluna || 'ia') || c.oculto;
      await ref.set({ numero, nome: (c && c.nome) || nome || empresa || 'Contato', etiquetas: [...new Set([...((c && c.etiquetas) || []), ...(etiqueta ? [etiqueta] : [])])], ...(livre ? { coluna: 'vendas', fila: 'vendas', etapa: 'fila', oculto: false, atendente: C.nome, atendenteEmail: C.user.email } : {}), ...(c ? {} : { origem: 'equipe', criadoEm: agora(), atualizadoEm: agora(), naoLidas: 0, ultimaMsg: 'Contato da equipe', ultimaDe: 'sistema' }) }, { merge: true });
      C.preTexto = { sel: 'wa:' + id, t: texto, ate: Date.now() + 30000 };
      for (let k = 0; k < 30 && !(C.wa || []).some(x => x.id === id); k++) await new Promise(r => setTimeout(r, 100));
      C.f.canal = 'todos'; C.f.etapa = 'abertos'; ir('inbox'); abrir('wa:' + id);
      setTimeout(() => { const t = $('#cp-t'); if (t && !t.value) { t.value = texto; t.dispatchEvent(new Event('input', { bubbles: true })); } if (t) t.focus(); toast('Mensagem pronta: revise e envie.'); }, 450);
    } catch (e) { toast(e.code || e.message, true); }
  }
  const textoContato = r => `Olá${pnome(r.contato) ? ', ' + pnome(r.contato) : ''}! Aqui é da NEXUM. A ${r.quem} indicou a ${r.empresa || 'sua empresa'} para conhecer o NEXUM RH, o sistema de ponto pelo rosto, folha e portal do funcionário que eles usam. Posso te mostrar em 15 minutos como funciona? O teste é grátis.`;
  async function mudar(r, st) {
    if (r.fonte !== 'sistema' || !podeMudar()) return;
    try { await FB.db.doc(`indicacoes/${r.id}`).update({ status: st, atualizadoEm: agora(), hist: firebase.firestore.FieldValue.arrayUnion({ em: agora(), por: C.nome || C.user.email, status: st }) }); await fx(registrarLog, `Indicação da ${r.empresa}: ${STN[st]}`); toast('Situação guardada. O cliente que indicou vê a mudança no NEXUM RH.'); } catch (e) { toast(e.code || e.message, true); }
  }
  function premioEntregue(r) {
    if (!podeMudar()) return toast('Peça à proprietária ou ao comercial.', true);
    const c = cfg();
    modal(`Prêmio entregue: ${r.quem}`, `<p class="hint" style="margin-top:0">Isto só registra a entrega. O CRM não dá desconto, não muda a licença e não paga nada: faça a entrega antes, pelo caminho de sempre${c.premio ? ` (${esc(c.premio)})` : ''}.</p><div class="fld"><label for="ip-n">Como foi entregue</label><input class="inp" id="ip-n" maxlength="160" placeholder="Ex.: mês grátis lançado na licença em 20/12"></div>`,
      { foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="ip-ok">Registrar entrega</button>', onMount: m => { $('#ip-ok', m).onclick = async () => { const n = $('#ip-n', m).value.trim(); if (n.length < 3) return toast('Escreva como foi entregue.', true);
        try { await FB.db.doc(`indicacoes/${r.id}`).update({ premio: { entregueEm: agora(), por: C.nome || C.user.email, nota: n.slice(0, 160) }, atualizadoEm: agora() }); await fx(registrarLog, `Registrou o prêmio da indicação para ${r.quem}: ${n.slice(0, 100)}`); fechar(); toast('Entrega registrada.'); } catch (e) { toast(e.code || e.message, true); } }; } });
  }
  function configPremio(btn) {
    if (!dono()) return toast('Só a proprietária muda o prêmio.', true);
    const c = cfg();
    const d = AR.popover(btn, `<div class="ar-pop-h">Prêmio da indicação</div>
      <p class="hint" style="margin:2px 8px 8px">É o que o cliente lê no NEXUM RH, em Indique o NEXUM. ${c.padrao ? 'Hoje aparece o texto que já estava no sistema.' : ''} O CRM não entrega nada sozinho.</p>
      <label class="row" style="gap:8px;margin:0 8px 8px"><input type="checkbox" id="ic-on" ${c.premioAtivo ? 'checked' : ''}> Mostrar o prêmio para os clientes</label>
      <div class="ar-pop-f"><label for="ic-p">Prêmio</label><input class="inp" id="ic-p" maxlength="80" value="${esc(c.premio || '')}" placeholder="Ex.: 1 mês grátis na sua assinatura"></div>
      <div class="ar-pop-f"><label for="ic-r">Quando é entregue</label><textarea class="inp" id="ic-r" rows="2" maxlength="200" placeholder="Ex.: quando a empresa indicada pagar a primeira mensalidade">${esc(c.regra || '')}</textarea></div>
      <button class="ar-pop-b" id="ic-ok">${I('check')}Salvar</button>`);
    $('#ic-ok', d).onclick = async () => { const on = $('#ic-on', d).checked, p = $('#ic-p', d).value.trim(), rg = $('#ic-r', d).value.trim(); if (on && p.length < 3) return toast('Escreva o prêmio ou desligue.', true);
      try { await FB.db.doc('plataforma/publico').set({ indicacao: { premioAtivo: on, premio: p.slice(0, 80), regra: rg.slice(0, 200), em: agora(), por: C.nome || '' } }, { merge: true }); await fx(registrarLog, on ? `Prêmio da indicação: ${p}` : 'Desligou o prêmio da indicação'); d.remove(); toast(on ? 'Prêmio salvo. Os clientes já veem no NEXUM RH.' : 'Prêmio desligado. Os clientes continuam podendo indicar.'); } catch (e) { toast(e.code || e.message, true); } };
  }

  /* ---------- tela ---------- */
  D.head.insertAdjacentHTML('beforeend', `<style id="in-css">.in-st{font:inherit;font-size:13px;padding:4px 8px;border-radius:8px;border:1px solid var(--line,#E5E7EB);background:transparent;color:inherit}
    .in-tag{display:inline-block;font-size:11px;font-weight:600;padding:2px 8px;border-radius:999px;background:#EEF3FB;color:#1F3A93;margin-top:3px}.in-tag.l{background:#F3F4F6;color:#4B5563}
    .in-top{display:grid;gap:8px}.in-top div{display:flex;gap:10px;align-items:center}.in-top i{flex:1;height:8px;border-radius:8px;background:var(--line,#E5E7EB);overflow:hidden;font-style:normal}.in-top i b{display:block;height:100%;background:#2E6BE6;border-radius:8px}
    .in-top span{min-width:160px;max-width:260px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.in-pr{display:flex;gap:10px;align-items:center;padding:10px 12px;border-radius:12px;background:#FFF8E6;border:1px solid #F1D58A;margin-bottom:10px;font-size:13.5px}.in-pr.off{background:#F3F4F6;border-color:#E5E7EB}
    .in-pr svg{width:20px;height:20px;flex:none}</style>`);
  let filtro = LS.get('crmnx:indf', 'todas');
  function pagina(c, refresco) {
    ouvir();
    if (!pode()) { c.innerHTML = '<div class="ar-pg"><div class="ar-card ar-vazio">As indicações são vistas pela proprietária, pelo comercial e pelo suporte.</div></div>'; return; }
    const l = linhas(), cf = cfg(), andamento = l.filter(r => ['nova', 'contato', 'demo', 'teste'].includes(r.st)), clientes = l.filter(r => r.st === 'cliente'), aEntregar = cf.premioAtivo ? clientes.filter(r => !r.premio) : [];
    const vis = l.filter(r => filtro === 'todas' || (filtro === 'and' ? ['nova', 'contato', 'demo', 'teste'].includes(r.st) : filtro === 'premio' ? cf.premioAtivo && r.st === 'cliente' && !r.premio : r.st === filtro));
    const quem = {}; l.forEach(r => { const k = r.tid || r.quem; quem[k] = quem[k] || { nome: (tenantPorId(r.tid) || {}).nome || r.quem, n: 0, cli: 0 }; quem[k].n++; if (r.st === 'cliente') quem[k].cli++; }); const top = Object.values(quem).sort((a, b) => b.n - a.n || b.cli - a.cli).slice(0, 6), mx = Math.max(1, ...top.map(x => x.n));
    const scroll = c.scrollTop;
    c.innerHTML = `<div class="ar-pg">
      <div class="ar-kpis">${AR.kpi(l.length, 'Indicações', 'pelo sistema e pelo link', 'in:todas', '')}${AR.kpi(andamento.length, 'Em andamento', 'nova, contato, demonstração ou teste', 'in:and', andamento.some(r => r.st === 'nova') ? 'warn' : '')}${AR.kpi(clientes.length, 'Viraram clientes', l.length ? Math.round(clientes.length / l.length * 100) + '% das indicações' : '', 'in:cliente', '')}${cf.premioAtivo ? AR.kpi(aEntregar.length, 'Prêmios a entregar', 'de quem indicou cliente', 'in:premio', aEntregar.length ? 'warn' : '') : ''}</div>
      <div class="in-pr ${cf.premioAtivo ? '' : 'off'}">${I('presente')}<div style="flex:1">${cf.premioAtivo ? `<b>Prêmio que os clientes veem: ${esc(cf.premio)}</b>${cf.regra ? `<div class="hint">${esc(cf.regra)}</div>` : ''}` : '<b>Prêmio desligado.</b> Os clientes continuam podendo indicar, sem prêmio.'}</div>${dono() ? `<button class="btn sec sm" id="in-cfg">${I('engrenagem')}Prêmio</button>` : ''}</div>
      ${IND.erro ? `<div class="ar-card" style="border-color:#F1D58A"><b>As indicações feitas pelo sistema ainda não aparecem.</b><p class="hint" style="margin:4px 0 0">Falta publicar as regras novas do Firestore (pasta COLAR, arquivo 2). Abaixo, só as indicações pelo link.</p></div>` : ''}
      <div class="ar-card ar-tbw"><div class="ar-tbh"><h3>${I('indicar')}Indicações<span>${vis.length}</span></h3><span class="sp"></span><label class="ar-sel" style="width:230px">${I('funil')}<select id="in-f">${opts([['todas', 'Todas'], ['and', 'Em andamento'], ...ST, ...(cf.premioAtivo ? [['premio', 'Prêmio a entregar']] : [])], filtro)}</select></label><button class="btn sec sm" id="in-csv">${I('baixar')}Exportar</button></div>
        <p class="hint" style="margin-top:0">O cliente indica pelo NEXUM RH (Início, Indique o NEXUM) ou manda o link dele. Cada indicação pelo sistema também entra no funil como lead. Quando a empresa indicada assina, a situação muda sozinha para Em teste ou Virou cliente.</p>
        <div class="ar-tbs"><table class="ar-tb"><thead><tr><th>Empresa indicada</th><th>Quem indicou</th><th>Situação</th>${cf.premioAtivo ? '<th>Prêmio</th>' : ''}<th></th></tr></thead><tbody>${vis.length ? vis.map(r => `<tr data-in="${esc(r.k)}"><td><b>${esc(r.empresa || '—')}</b><small>${esc(r.contato || '')}${r.tel ? ' · ' + esc(typeof fmtTel === "function" ? fmtTel(r.tel) : r.tel) : ''}${r.email ? ' · ' + esc(r.email) : ''}</small>${r.obs ? `<small>${esc(r.obs)}</small>` : ''}<span class="in-tag ${r.fonte === 'link' ? 'l' : ''}">${r.fonte === 'sistema' ? 'Pelo NEXUM RH' : 'Pelo link'}</span></td>
          <td><b>${esc(r.quem)}</b><small>${r.autor ? esc(r.autor) + ' · ' : ''}${r.em ? fd(String(r.em).slice(0, 10)) : ''}</small></td>
          <td>${r.fonte === 'sistema' && podeMudar() ? `<select class="in-st" data-ins aria-label="Situação">${opts(ST, r.st)}</select>` : `<span class="pill ${STC[r.st] ? 'ar-' + STC[r.st] : ''}">${STN[r.st] || r.st}</span>`}${r.t ? `<small>${r.st === 'teste' ? 'em teste' : 'empresa'}: ${esc(r.t.nome)}</small>` : ''}</td>
          ${cf.premioAtivo ? `<td>${r.premio ? `<span class="pill ar-ok">Entregue</span><small>${fd(String(r.premio.entregueEm).slice(0, 10))}${r.premio.nota ? ' · ' + esc(r.premio.nota) : ''}</small>` : r.st === 'cliente' ? (r.fonte === 'sistema' ? `<span class="pill ar-warn">A entregar</span>${podeMudar() ? ' <button class="btn ghost sm" data-ina="pr">Registrar entrega</button>' : ''}` : '<span class="pill ar-warn">A entregar</span><small>pelo link: Painel do Dono, Indicações</small>') : '<span class="hint">—</span>'}</td>` : ''}
          <td class="n" style="white-space:nowrap">${r.tel && !r.t && r.st !== 'perdida' ? `<button class="btn sec sm" data-ina="wa">${I('wa')}Chamar</button> ` : ''}${r.t ? '<button class="btn ghost sm" data-ina="ficha">Ficha</button>' : ''}</td></tr>`).join('') : `<tr><td colspan="${cf.premioAtivo ? 5 : 4}"><div class="ar-vazio">${l.length ? 'Nenhuma indicação neste filtro.' : 'Nenhuma indicação ainda. Os clientes indicam pelo NEXUM RH, na tela de início.'}</div></td></tr>`}</tbody></table></div></div>
      <div class="ar-card"><h3>${I('estrela')}Quem mais indica</h3>${top.length ? `<div class="in-top">${top.map(x => `<div><span title="${esc(x.nome)}">${esc(x.nome)}</span><i><b style="width:${x.n / mx * 100}%"></b></i><small>${x.n} indicaç${x.n === 1 ? 'ão' : 'ões'} · ${x.cli} cliente${x.cli === 1 ? '' : 's'}</small></div>`).join('')}</div>` : '<p class="hint" style="margin:0">Ninguém indicou ainda.</p>'}</div></div>`;
    if (refresco) c.scrollTop = scroll;
    const bc = $('#in-cfg', c); if (bc) bc.onclick = e => configPremio(e.currentTarget);
    $('#in-f', c).onchange = e => { filtro = e.target.value; LS.set('crmnx:indf', filtro); pagina(c); };
    $$('[data-kpi]', c).forEach(b => b.onclick = () => { filtro = b.dataset.kpi.slice(3); LS.set('crmnx:indf', filtro); pagina(c); });
    $$('[data-in]', c).forEach(tr => { const r = vis.find(y => y.k === tr.dataset.in); if (!r) return;
      const s = tr.querySelector('[data-ins]'); if (s) s.onchange = async () => { const v = s.value; if (v === 'perdida' && !(await confirmar(`Marcar a indicação da ${r.empresa} como Não fechou? O cliente que indicou vê essa situação.`, { titulo: 'Não fechou', sim: 'Marcar', perigo: false }))) { s.value = r.st; return; } mudar(r, v); };
      $$('[data-ina]', tr).forEach(b => b.onclick = () => { const a = b.dataset.ina; if (a === 'pr') return premioEntregue(r); if (a === 'ficha') return W.abrirFicha(null, r.t); whatsCom({ tel: r.tel, nome: r.contato, empresa: r.empresa, etiqueta: 'Indicação', texto: textoContato(r) }); }); });
    $('#in-csv', c).onclick = () => csv('indicacoes', ['Empresa indicada', 'Contato', 'WhatsApp', 'E-mail', 'Quem indicou', 'Código de quem indicou', 'Quem preencheu', 'Como', 'Data', 'Situação', 'Empresa cliente', 'Prêmio entregue em', 'Como foi entregue', 'Observação'], l.map(r => [r.empresa, r.contato, r.tel, r.email, r.quem, r.tid, r.autor || '', r.fonte === 'sistema' ? 'NEXUM RH' : 'Link', r.em ? fd(String(r.em).slice(0, 10)) : '', STN[r.st] || r.st, r.t ? r.t.nome : '', r.premio ? fd(String(r.premio.entregueEm).slice(0, 10)) : '', r.premio ? r.premio.nota || '' : '', r.obs]));
  }
  { const a = ABAS.vend; ABAS.vend = () => { const l = a(); if (pode()) l.push(['a:vd-ind', 'Indicações']); return l; }; }
  EXT.PAG['a:vd-ind'] = pagina; EXT.vivas.push('a:vd-ind');

  /* Hoje: indicações novas sem contato */
  EXT.hoje.push(c => { if (!podeMudar()) return; const n = linhas().filter(r => r.fonte === 'sistema' && r.st === 'nova').length; if (!n || $('#in-hoje', c)) return; const ref = $('.ar-kpis', c); if (!ref) return;
    ref.insertAdjacentHTML('beforeend', `<button class="ar-kpi warn" id="in-hoje"><b>${n}</b><span>Indicações novas</span><small>clientes indicaram empresas</small></button>`); $('#in-hoje', c).onclick = () => { filtro = 'nova'; LS.set('crmnx:indf', 'nova'); ir('a:vd-ind'); }; });
})();
