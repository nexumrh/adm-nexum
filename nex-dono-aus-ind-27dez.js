/* =====================================================================
   NEX dono (27/12): Ausências e escala + Indicações da equipe
   1. ROTINA > Ausências e escala: calendário do mês com quem está fora em cada dia (ausências avisadas pelo app
      e folgas aprovadas) e quantos estão escalados, aviso quando muita gente falta no mesmo dia, e as ausências
      para você dar ciência ("Vi" ou "Não conta como falta", com recado opcional). Saúde aparece só como "Saúde".
      O limite do aviso fica em nexConfig/geral (ausLimite, ausMinimo).
   2. METAS > Indicações da equipe: as empresas que a equipe indicou pelo app (nexIndicacoes), com a situação
      tirada do lead no CRM (mesmo código), o bônus por sistema (nexFechamentos/regrasIndicacao), aprovar,
      sem bônus e marcar como pago. O bônus é só cálculo: você paga à parte.
   Usa nex-aus-ind-base-27dez.js. Para voltar como era: tirar a linha <script src="nex-dono-aus-ind-27dez.js">.
   ===================================================================== */
(function () {
  'use strict';
  if (typeof VIEWS === 'undefined' || typeof MENU === 'undefined' || typeof D === 'undefined' || !window.NEXAI || window.__nxdAusInd) return;
  window.__nxdAusInd = true;
  const A = window.NEXAI;
  SV.ausencia = '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18M10 14l4 4M14 14l-4 4"/>';
  SV.indicar = '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M19 8v6M22 11h-6"/>';
  SV.predio = '<path d="M4 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16M16 9h2a2 2 0 0 1 2 2v10M8 7h4M8 11h4M8 15h4M2 21h20"/>';
  SV.presente2 = '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13M19 12v9H5v-9M7.5 8a2.5 2.5 0 0 1 0-5C10 3 12 8 12 8s2-5 4.5-5a2.5 2.5 0 0 1 0 5"/>';
  SV.esq = '<path d="m15 18-6-6 6-6"/>'; SV.dir = '<path d="m9 18 6-6-6-6"/>';

  const gR = MENU.find(g => g[0] === 'ROTINA'); if (gR && !gR[1].some(x => x[0] === 'ausencias')) { const i = gR[1].findIndex(x => x[0] === 'ponto'); gR[1].splice(i >= 0 ? i + 1 : gR[1].length, 0, ['ausencias', 'Ausências e escala', 'ausencia']); }
  const gM = MENU.find(g => g[0] === 'METAS'); if (gM && !gM[1].some(x => x[0] === 'indic')) gM[1].push(['indic', 'Indicações da equipe', 'indicar']);

  const css = document.createElement('style');
  css.textContent = `
.ai27-cal{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:6px}.ai27-cal .wd{font-size:11px;font-weight:700;letter-spacing:.06em;color:var(--muted);text-transform:uppercase;text-align:center;padding:2px 0}
.ai27-d{all:unset;box-sizing:border-box;cursor:pointer;min-height:92px;border:1px solid var(--line);border-radius:12px;background:#fff;padding:7px 8px;display:flex;flex-direction:column;gap:4px;font-size:12px}
.ai27-d:hover{border-color:#B8C8F5}.ai27-d:focus-visible{outline:3px solid #DCE6FF}.ai27-d.vz{visibility:hidden}.ai27-d.hj{box-shadow:inset 0 0 0 2px #1A5CFF}.ai27-d.fds{background:#FAFBFE}
.ai27-d.al{background:#FFF5F5;border-color:#F3C3C3}.ai27-d .n{display:flex;justify-content:space-between;align-items:center;font-weight:700;font-size:13px;color:var(--navy)}.ai27-d .n small{font-weight:600;font-size:10.5px;color:var(--muted)}
.ai27-d .p{display:block;border-radius:7px;padding:2px 6px;font-weight:600;font-size:11px;background:#FDE8E8;color:#B42318;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.ai27-d .p.fg{background:#EEF3FF;color:#1E3A8A}.ai27-d .p.mais{background:#F1F3F8;color:#475467}
.ai27-top{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:12px}.ai27-top h2{flex:1;margin:0}
.ai27-leg{display:flex;gap:12px;flex-wrap:wrap;font-size:12px;color:var(--muted);margin-top:10px}.ai27-leg i{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:5px;vertical-align:-1px}
.ai27-cfg{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px;align-items:end}
.ai27-ln{display:flex;gap:12px;align-items:flex-start;padding:12px 0;border-top:1px solid var(--line)}.ai27-ln:first-child{border-top:0}.ai27-ln .t{flex:1;min-width:0}.ai27-ln .u{font-size:12.5px;color:var(--muted)}.ai27-ln .ac{display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end}
@media(max-width:760px){.ai27-cal{gap:3px}.ai27-d{min-height:64px;padding:5px}.ai27-d .p{font-size:10px;padding:1px 4px}.ai27-ln{flex-wrap:wrap}.ai27-ln .ac{width:100%;justify-content:flex-start}}
`;
  document.head.appendChild(css);

  const RG = 'COLAR-TUDO-27-dez-v30';
  const semRegra = e => /permission|insufficient/i.test((e && (e.code || e.message)) || '');
  const avisoQ = e => semRegra(e) ? `<div class="alerta wa">${ic('alerta')}<span>Esta parte ainda não tem permissão no banco. Cole as regras do Firestore da pasta <b>${RG}</b> (item 2) e toque em Atualizar.</span></div>` : e ? `<div class="alerta wa">${ic('alerta')}<span>Não foi possível carregar agora. Toque em Atualizar.</span></div>` : '';
  const erroQ = e => semRegra(e) ? `Sem permissão no banco. Cole as regras do Firestore da pasta ${RG} (item 2).` : (e && e.message) || 'Não foi possível salvar.';
  const quem = () => (D.eq.dono && D.eq.dono.nome) || 'Proprietária';
  const pnome = n => String(n || '').trim().split(/\s+/)[0] || '';
  const nomeDe = email => { const p = pessoa(email); return (p && p.nome && p.nome !== email) ? p.nome : ((cadDe(email) || {}).nome || email); };

  /* ---------- dados ---------- */
  D.aus = null; D.ind = null; D.leadsInd = {}; D.rInd = A.regraInd({}); D.errosAI = {};
  let carregando = null;
  async function carregarAI() {
    const pega = async (k, fn) => { try { const v = await fn(); D.errosAI[k] = null; return v; } catch (e) { D.errosAI[k] = e; return null; } };
    const [aus, ind, ri, peds, leads] = await Promise.all([
      pega('aus', async () => (await FB.db.collection('nexAusencias').get()).docs.map(d => ({ id: d.id, ...d.data() }))),
      pega('ind', async () => (await FB.db.collection('nexIndicacoes').get()).docs.map(d => ({ id: d.id, ...d.data() }))),
      pega('rind', async () => { const s = await FB.db.doc('nexFechamentos/regrasIndicacao').get(); return s.exists ? s.data() : {}; }),
      Array.isArray(D.ped) ? Promise.resolve(null) : pega('ped', async () => (await FB.db.collection('nexPedidos').get()).docs.map(d => ({ id: d.id, ...d.data() }))),
      pega('leads', async () => (await FB.db.collection('leads').where('origem', '==', 'equipe-nex').get()).docs.map(d => ({ id: d.id, ...d.data() })))]);
    D.aus = (aus || []).sort((a, b) => String(b.criadoEm || '').localeCompare(String(a.criadoEm || '')));
    D.ind = (ind || []).sort((a, b) => String(b.criadoEm || '').localeCompare(String(a.criadoEm || '')));
    D.rInd = A.regraInd(ri || {}); if (peds) D.pedAI = peds;
    D.leadsInd = {}; (leads || []).forEach(l => D.leadsInd[l.id] = l);
    A.guardar(D.aus);
    await sincronizar();
  }
  const pedidos = () => Array.isArray(D.ped) ? D.ped : (D.pedAI || []);
  function garantir() { if (D.aus && D.ind) return Promise.resolve(); if (!carregando) carregando = carregarAI().finally(() => { carregando = null; }); return carregando; }
  const _carregar = carregar;
  carregar = async function () { const r = await _carregar.apply(this, arguments); await carregarAI(); return r; };
  const _cont = contagens;
  contagens = function () { const n = _cont.apply(this, arguments); n.ausencias = (D.aus || []).filter(a => a.status === 'avisada').length; n.indic = (D.ind || []).filter(i => i.status === 'nova' || (i.status === 'fechou' && !i.bonusSt)).length; return n; };

  /* situação da indicação a partir do lead do CRM (só avança; a escolha manual da proprietária fica) */
  const ORDEM = { nova: 0, contato: 1, fechou: 2, perdida: 2 };
  const DO_LEAD = { novo: 'nova', contato: 'contato', ganho: 'fechou', perdido: 'perdida' };
  async function sincronizar() {
    const muda = [];
    (D.ind || []).forEach(i => {
      if (i.manual) return; const l = D.leadsInd[i.leadId || i.id]; if (!l) return;
      const st = DO_LEAD[l.status || 'novo'] || 'nova';
      if (st === i.status || (ORDEM[st] < ORDEM[i.status] && st !== 'nova')) return;
      if (st === 'nova' && i.status !== 'nova') return;
      const o = { status: st, situacaoEm: agoraISO(), situacaoPor: 'CRM' }; if (st === 'perdida' && l.motivoPerda) o.motivo = String(l.motivoPerda).slice(0, 200); if (st === 'fechou') o.fechouEm = String(l.ganhoEm || agoraISO());
      muda.push([i, o]);
    });
    for (const [i, o] of muda) { try { await FB.db.doc('nexIndicacoes/' + i.id).update(o); Object.assign(i, o); } catch (e) { D.errosAI.sync = e; break; } }
  }

  /* ---------- 1. Ausências e escala ---------- */
  const regraAus = () => ({ limite: Math.max(1, Math.round(+((D.cfg || {}).ausLimite) || 2)), minimo: Math.max(0, Math.round(+((D.cfg || {}).ausMinimo) || 0)) });
  const ativos = () => D.pessoas.filter(p => p.ativo !== false && ((cadDe(p.email) || {}).situacao !== 'encerrado'));
  const wd = dia => new Date(dia + 'T12:00:00Z').getUTCDay();
  function escalaDo(dia) {
    const r = regraAus(), fora = [], folga = [], esc = [];
    ativos().forEach(p => {
      const c = cadDe(p.email) || {}, dias = Array.isArray(c.dias) && c.dias.length ? c.dias : [1, 2, 3, 4, 5];
      const a = (D.aus || []).find(x => x.email === p.email && A.cobre(x, dia)), fg = pedidos().find(x => x.email === p.email && x.tipo === 'folga' && x.status === 'aprovado' && x.dia <= dia && (x.ate || x.dia) >= dia);
      const escalado = dias.indexOf(wd(dia)) >= 0 && !(c.inicio && c.inicio > dia && (!c.inicioTeste || c.inicioTeste > dia));
      if (a) fora.push({ p, a }); else if (fg) folga.push({ p, fg }); else if (escalado) esc.push(p);
    });
    const nFora = fora.length + folga.length, alerta = nFora >= r.limite || (r.minimo > 0 && esc.length < r.minimo && (fora.length + folga.length) > 0);
    return { dia, fora, folga, esc, nFora, alerta };
  }
  function diasDoMes(mes) { const [a, m] = mes.split('-').map(Number), n = new Date(Date.UTC(a, m, 0)).getUTCDate(); const l = []; for (let i = 1; i <= n; i++) l.push(mes + '-' + String(i).padStart(2, '0')); return l; }
  const motivoTag = a => `<span class="pill ${a.motivo === 'saude' ? '' : 'mu'}">${esc(A.MOTIVOS[a.motivo] || 'Ausência')}</span>`;
  const stAus = s => { const x = A.AUS_ST[s] || [s, 'mu']; return `<span class="pill ${x[1]}">${esc(x[0])}</span>`; };

  VIEWS.ausencias = async el => {
    cab('Ausências e escala', 'Quem avisou que vai faltar pelo app, as folgas aprovadas e quantas pessoas trabalham em cada dia. Saúde aparece só como "Saúde": o app não pede diagnóstico. Só você vê esta tela.');
    if (!D.aus) { el.innerHTML = '<div class="sk"></div>'; await garantir(); if (D.view !== 'ausencias') return; }
    const hoje = B.hojeBR(), r = regraAus(), pend = (D.aus || []).filter(a => a.status === 'avisada').sort((a, b) => a.dia.localeCompare(b.dia));
    const prox = []; for (let i = 0; i < 30; i++) { const e = escalaDo(A.somaDia(hoje, i)); if (e.alerta) prox.push(e); }
    const dias = diasDoMes(D.mes), pad = wd(dias[0]), cal = dias.map(escalaDo), mesAus = (D.aus || []).filter(a => A.ativa(a) && a.dia <= dias[dias.length - 1] && (a.ate || a.dia) >= dias[0]);
    const hj = escalaDo(hoje);
    el.innerHTML = avisoQ(D.errosAI.aus) + `<div class="kpis">
      <div class="kpi"><span class="ic" style="background:#FDE8E8;color:#B42318">${ic('ausencia')}</span><div><b>${hj.nFora}</b><span>fora hoje${hj.nFora ? ': ' + esc(hj.fora.concat(hj.folga).map(x => pnome(nomeDe(x.p.email))).join(', ')) : ''}</span></div></div>
      <div class="kpi"><span class="ic" style="background:#E3F6EC;color:#0E9F5B">${ic('grupo')}</span><div><b>${hj.esc.length}</b><span>escalados trabalhando hoje</span></div></div>
      <div class="kpi"><span class="ic" style="background:#FFF1DA;color:#B54708">${ic('sino')}</span><div><b>${pend.length}</b><span>avisos para você ver</span></div></div>
      <div class="kpi"><span class="ic" style="background:${prox.length ? '#FDE8E8' : '#EEF3FF'};color:${prox.length ? '#B42318' : '#1A5CFF'}">${ic('alerta')}</span><div><b>${prox.length}</b><span>dia(s) com muita gente fora nos próximos 30 dias</span></div></div></div>
      ${prox.length ? `<div class="alerta bad">${ic('alerta')}<span><b>Muita gente fora:</b> ${prox.slice(0, 8).map(e => `${esc(A.ddmm(e.dia))} (${e.nFora} fora, ${e.esc.length} trabalhando)`).join(', ')}${prox.length > 8 ? ` e mais ${prox.length - 8}` : ''}. O aviso dispara com ${r.limite} ou mais pessoas fora${r.minimo ? ` ou menos de ${r.minimo} trabalhando` : ''}.</span></div>` : ''}
      ${pend.length ? `<section class="card"><h2>${ic('sino')}Avisos para você ver (${pend.length})</h2><p class="h">Marque "Vi" para a pessoa saber que você recebeu. "Não conta como falta" tira esses dias da conta das faltas no bônus, se a regra estiver ligada.</p>
        ${pend.map(a => `<div class="ai27-ln"><span class="av" style="background:${corDe(nomeDe(a.email))}">${esc(ini(nomeDe(a.email)))}</span><div class="t"><b>${esc(nomeDe(a.email))}</b> ${motivoTag(a)}<div class="u">${esc(A.ausTxt(a))} · ${A.nDias(a)} dia(s) · avisado em ${esc(quando(a.criadoEm))}</div>${a.obs ? `<div class="u">${esc(a.obs)}</div>` : ''}</div>
          <div class="ac"><button class="btn sec sm" data-aur="${esc(a.id)}">Responder</button><button class="btn sec sm" data-auv="${esc(a.id)}">${ic('ok', 15)}Vi</button><button class="btn sm" data-aua="${esc(a.id)}">Não conta como falta</button></div></div>`).join('')}</section>` : ''}
      <section class="card"><div class="ai27-top"><h2>${ic('ausencia')}${esc(mesNome(D.mes))}</h2><button class="btn sec sm" data-mm="-1" aria-label="Mês anterior">${ic('esq', 15)}</button><button class="btn sec sm" data-mm="1" aria-label="Próximo mês">${ic('dir', 15)}</button></div>
        <div class="ai27-cal" role="grid" aria-label="Calendário de ausências">${['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'].map(x => `<div class="wd">${x}</div>`).join('')}${'<div class="ai27-d vz" aria-hidden="true"></div>'.repeat(pad)}
        ${cal.map(e => { const gente = e.fora.map(x => `<span class="p" title="${esc(nomeDe(x.p.email))}: ${esc(A.MOTIVOS[x.a.motivo] || 'Ausência')}">${esc(pnome(nomeDe(x.p.email)))}</span>`).concat(e.folga.map(x => `<span class="p fg" title="${esc(nomeDe(x.p.email))}: folga aprovada">${esc(pnome(nomeDe(x.p.email)))}</span>`)), w = wd(e.dia);
          return `<button class="ai27-d${e.alerta ? ' al' : ''}${e.dia === hoje ? ' hj' : ''}${w === 0 || w === 6 ? ' fds' : ''}" data-dia="${e.dia}" aria-label="${esc(A.dBR(e.dia))}: ${e.nFora} fora, ${e.esc.length} trabalhando"><span class="n">${+e.dia.slice(8)}<small>${e.esc.length} trab.</small></span>${gente.slice(0, 3).join('')}${gente.length > 3 ? `<span class="p mais">+${gente.length - 3}</span>` : ''}</button>`; }).join('')}</div>
        <div class="ai27-leg"><span><i style="background:#FDE8E8"></i>Ausência avisada</span><span><i style="background:#EEF3FF"></i>Folga aprovada</span><span><i style="background:#FFF5F5;border:1px solid #F3C3C3"></i>Dia com aviso de muita gente fora</span><span>"trab." = escalados que trabalham no dia (dias da ficha de cada um)</span></div></section>
      <section class="card"><h2>${ic('lista')}Ausências de ${esc(mesNome(D.mes))} (${mesAus.length})</h2>
        ${mesAus.map(a => `<div class="ai27-ln"><span class="av" style="background:${corDe(nomeDe(a.email))}">${esc(ini(nomeDe(a.email)))}</span><div class="t"><b>${esc(nomeDe(a.email))}</b> ${motivoTag(a)}<div class="u">${esc(A.ausTxt(a))} · ${A.nDias(a)} dia(s)</div>${a.obs ? `<div class="u">${esc(a.obs)}</div>` : ''}${a.resposta ? `<div class="u"><b>Seu recado:</b> ${esc(a.resposta)}</div>` : ''}</div><div class="ac">${stAus(a.status)}${a.status !== 'avisada' ? `<button class="btn sec sm" data-aur="${esc(a.id)}">Mudar</button>` : ''}</div></div>`).join('') || '<div class="vazio">Ninguém avisou ausência neste mês.</div>'}</section>
      <section class="card"><h2>${ic('engrenagem')}Aviso de muita gente fora</h2><p class="h">Conta as ausências avisadas e as folgas aprovadas. Quem trabalha em cada dia vem dos dias marcados na ficha de cada pessoa (Contratados e acessos).</p>
        <div class="ai27-cfg"><label class="f">Avisar com quantas pessoas fora no mesmo dia<input class="inp" id="auLim" type="number" min="1" max="50" value="${r.limite}"></label><label class="f">Avisar quando trabalharem menos de (0 = não usar)<input class="inp" id="auMin" type="number" min="0" max="50" value="${r.minimo}"></label><div><button class="btn" id="auSv">Salvar</button></div></div></section>`;
    $$('[data-mm]', el).forEach(b => b.onclick = async () => { const [a, m] = D.mes.split('-').map(Number), x = new Date(Date.UTC(a, m - 1 + (+b.dataset.mm), 15)); D.mes = x.toISOString().slice(0, 7); await recarregar(); });
    $$('[data-dia]', el).forEach(b => b.onclick = () => verDia(b.dataset.dia));
    $$('[data-auv]', el).forEach(b => b.onclick = () => responder(b.dataset.auv, 'ciente', '', b));
    $$('[data-aua]', el).forEach(b => b.onclick = () => responder(b.dataset.aua, 'abonada', '', b));
    $$('[data-aur]', el).forEach(b => b.onclick = () => janelaResposta(b.dataset.aur));
    $('#auSv', el).onclick = async e => { const lim = Math.max(1, Math.min(50, Math.round(+$('#auLim', el).value || 2))), min = Math.max(0, Math.min(50, Math.round(+$('#auMin', el).value || 0))); e.target.disabled = true;
      try { await FB.db.doc('nexConfig/geral').set({ ausLimite: lim, ausMinimo: min }, { merge: true }); D.cfg = { ...(D.cfg || {}), ausLimite: lim, ausMinimo: min }; toast('Aviso salvo.'); pintar(); } catch (er) { e.target.disabled = false; toast(erroTxt(er), true); } };
  };
  async function responder(id, status, resposta, bt) {
    const a = (D.aus || []).find(x => x.id === id); if (!a) return; if (bt) bt.disabled = true;
    const o = { status, respondidaEm: agoraISO(), resposta: String(resposta || a.resposta || '').slice(0, 300) };
    try { await FB.db.doc('nexAusencias/' + id).update(o); Object.assign(a, o); A.guardar(D.aus); toast(status === 'abonada' ? 'Marcado: não conta como falta.' : 'Marcado como visto.'); pintar(); }
    catch (e) { if (bt) bt.disabled = false; toast(erroQ(e), true); }
  }
  function janelaResposta(id) {
    const a = (D.aus || []).find(x => x.id === id); if (!a) return;
    janela(`Ausência de ${nomeDe(a.email)}`, `<p style="margin:0 0 10px;font-size:14px">${esc(A.MOTIVOS[a.motivo] || 'Ausência')} · ${esc(A.ausTxt(a))}${a.obs ? `<br><span style="color:var(--muted)">${esc(a.obs)}</span>` : ''}</p>
      <div class="fg"><label class="f w">Situação<select class="sel" id="arS"><option value="ciente"${a.status === 'ciente' ? ' selected' : ''}>Vi (conta como falta se a regra estiver ligada)</option><option value="abonada"${a.status === 'abonada' ? ' selected' : ''}>Não conta como falta</option></select></label>
      <label class="f w">Recado para a pessoa (opcional)<textarea class="inp" id="arR" maxlength="300" rows="3" placeholder="Por exemplo: melhoras, combinamos a reposição depois">${esc(a.resposta || '')}</textarea></label></div>${a.motivo === 'saude' ? '<p class="h" style="margin:8px 0 0;font-size:12.5px;color:var(--muted)">Não peça diagnóstico pelo recado. Se precisar de atestado, combine fora do app.</p>' : ''}`,
      '<button class="btn sec" data-x>Cancelar</button><button class="btn" data-ok>Salvar</button>', async (m, fe) => { await responder(id, $('#arS', m).value, $('#arR', m).value.trim()); fe(); });
  }
  function verDia(dia) {
    const e = escalaDo(dia);
    janela(`${A.dBR(dia)} · ${['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'][wd(dia)]}`, `${e.alerta ? `<div class="alerta bad">${ic('alerta')}<span>Muita gente fora neste dia.</span></div>` : ''}
      <h4 style="margin:6px 0">Fora (${e.nFora})</h4>${e.fora.map(x => `<div class="ai27-ln"><div class="t"><b>${esc(nomeDe(x.p.email))}</b> ${motivoTag(x.a)}<div class="u">${esc(A.ausTxt(x.a))}${x.a.obs ? ' · ' + esc(x.a.obs) : ''}</div></div>${stAus(x.a.status)}</div>`).join('')}${e.folga.map(x => `<div class="ai27-ln"><div class="t"><b>${esc(nomeDe(x.p.email))}</b> <span class="pill">Folga aprovada</span>${x.fg.motivo ? `<div class="u">${esc(x.fg.motivo)}</div>` : ''}</div></div>`).join('') || '<div class="vazio" style="padding:10px">Ninguém fora.</div>'}
      <h4 style="margin:14px 0 6px">Trabalhando (${e.esc.length})</h4><div style="display:flex;flex-wrap:wrap;gap:6px">${e.esc.map(p => `<span class="pill ok">${esc(nomeDe(p.email))}</span>`).join('') || '<span class="h" style="color:var(--muted);font-size:13px">Ninguém escalado neste dia.</span>'}</div>`,
      '<button class="btn" data-x>Fechar</button>');
  }

  /* ---------- 2. Indicações da equipe ---------- */
  const stInd = s => { const x = A.IND_ST[s] || [s, 'mu']; return `<span class="pill ${x[1] || ''}">${esc(x[0])}</span>`; };
  const BON = { aprovado: ['Aprovado, a pagar', 'wa'], pago: ['Pago', 'ok'], negado: ['Sem bônus', 'mu'] };
  VIEWS.indic = async el => {
    cab('Indicações da equipe', 'Empresas que a equipe indicou pelo app. Cada uma entra no CRM como lead (Leads do site, com "Indicação de" no resumo) e a situação vem de lá. O bônus é só cálculo: você paga à parte. Não se mistura com as indicações dos clientes do NEXUM RH.');
    if (!D.ind) { el.innerHTML = '<div class="sk"></div>'; await garantir(); if (D.view !== 'indic') return; }
    const r = D.rInd, l = D.ind || [], fech = l.filter(i => i.status === 'fechou'), aAprovar = fech.filter(i => !i.bonusSt), aPagar = fech.filter(i => i.bonusSt === 'aprovado');
    const f = D.filtroInd || (D.filtroInd = { st: 'todas', p: '' }), lst = l.filter(i => (f.st === 'todas' || i.status === f.st || (f.st === 'bonus' && i.status === 'fechou' && i.bonusSt !== 'pago' && i.bonusSt !== 'negado')) && (!f.p || i.email === f.p));
    const pessoasInd = [...new Set(l.map(i => i.email))];
    const valCampo = (id, s) => `<label class="f">${esc(A.SISTEMAS[s])}<input class="inp" id="${id}" type="number" min="0" step="1" inputmode="decimal" value="${+r[s] || 0}"></label>`;
    el.innerHTML = avisoQ(D.errosAI.ind) + (D.errosAI.leads && !semRegra(D.errosAI.ind) ? `<div class="alerta wa">${ic('alerta')}<span>Não foi possível ler os leads do CRM agora: a situação não foi atualizada. Toque em Atualizar.</span></div>` : '') + `<div class="kpis">
      <div class="kpi"><span class="ic" style="background:#EEF3FF;color:#1A5CFF">${ic('indicar')}</span><div><b>${l.length}</b><span>indicações (${l.filter(i => String(i.criadoEm || '').slice(0, 7) === D.mes).length} em ${esc(mesNome(D.mes).split(' ')[0])})</span></div></div>
      <div class="kpi"><span class="ic" style="background:#E3F6EC;color:#0E9F5B">${ic('ok')}</span><div><b>${fech.length}</b><span>fecharam</span></div></div>
      <button class="kpi" data-fst="bonus"><span class="ic" style="background:#FFF1DA;color:#B54708">${ic('presente2')}</span><div><b>${aAprovar.length}</b><span>bônus para conferir</span></div></button>
      <div class="kpi"><span class="ic" style="background:#F4EBFF;color:#7A5AF8">${ic('moeda')}</span><div><b>${brl(aPagar.reduce((s, i) => s + A.bonusDe(i, r), 0))}</b><span>aprovado, a pagar à parte</span></div></div></div>
      <section class="card"><h2>${ic('presente2')}Bônus por indicação que fechar</h2><p class="h">O valor por empresa que fechou, por sistema. A equipe vê no app. Quando você aprova, o valor fica gravado na indicação (mudar aqui depois não muda o que já foi aprovado).</p>
        <label style="display:flex;gap:10px;align-items:flex-start;margin-bottom:12px"><input type="checkbox" id="riL"${r.ligado ? ' checked' : ''} style="width:18px;height:18px;margin-top:2px"><div><b>Pagar bônus por indicação</b><div class="h" style="margin:0">Desligado, a equipe indica do mesmo jeito, sem valor de bônus.</div></div></label>
        <div class="ai27-cfg">${valCampo('riR', 'rh')}${valCampo('riC', 'cell')}${valCampo('riD', 'datacon')}</div>
        <label class="f" style="margin-top:12px">Regra em uma frase (opcional, aparece no app)<input class="inp" id="riT" maxlength="300" value="${esc(r.texto)}" placeholder="Por exemplo: pago junto com o fechamento do mês em que o cliente pagar a 1ª mensalidade"></label>
        <div style="display:flex;justify-content:flex-end;margin-top:12px"><button class="btn" id="riS">Salvar bônus</button></div></section>
      <section class="card"><div class="ai27-top"><h2>${ic('lista')}Indicações</h2>
        <select class="sel" id="fiS" style="width:auto" aria-label="Situação">${[['todas', 'Todas'], ['nova', 'Novas'], ['contato', 'Em contato'], ['fechou', 'Fecharam'], ['perdida', 'Não fecharam'], ['bonus', 'Bônus em aberto']].map(([k, t]) => `<option value="${k}"${f.st === k ? ' selected' : ''}>${t}</option>`).join('')}</select>
        <select class="sel" id="fiP" style="width:auto" aria-label="Pessoa"><option value="">Toda a equipe</option>${pessoasInd.map(e => `<option value="${esc(e)}"${f.p === e ? ' selected' : ''}>${esc(nomeDe(e))}</option>`).join('')}</select></div>
        ${lst.map(i => { const ld = D.leadsInd[i.leadId || i.id], b = A.bonusDe(i, r), bs = BON[i.bonusSt];
          return `<div class="ai27-ln"><span class="av" style="background:#EEF3FF;color:#1A5CFF">${ic('predio', 16)}</span><div class="t"><b>${esc(i.empresa)}</b> ${stInd(i.status)} <span class="pill mu">${esc(A.SISTEMAS[i.sistema] || '')}</span>
            <div class="u">Indicada por <b>${esc(nomeDe(i.email))}</b> em ${esc(quando(i.criadoEm))} · ${esc(i.contato)} · ${esc(i.whatsapp)}${i.cidade ? ' · ' + esc(i.cidade) : ''}${i.funcionarios ? ' · ' + esc(i.funcionarios) + ' funcionários' : ''}</div>
            ${i.obs ? `<div class="u">${esc(i.obs)}</div>` : ''}<div class="u">${ld ? `No CRM: ${esc({ novo: 'novo', contato: 'em contato', ganho: 'virou cliente', perdido: 'perdido' }[ld.status || 'novo'] || ld.status)}${ld.atendente ? ', com ' + esc(ld.atendente) : ''}` : 'Lead não encontrado no CRM'}${i.manual ? ' · situação escolhida por você' : ''}${i.motivo ? ' · ' + esc(i.motivo) : ''}</div>
            ${i.status === 'fechou' ? `<div class="u">Bônus: <b>${brl(b)}</b> ${bs ? `<span class="pill ${bs[1]}">${bs[0]}</span>` : '<span class="pill wa">Para conferir</span>'}${i.pagoEm ? ' em ' + esc(dataBR(String(i.pagoEm).slice(0, 10))) : ''}</div>` : ''}</div>
            <div class="ac"><button class="btn sec sm" data-ism="${esc(i.id)}">Situação</button>${i.status === 'fechou' && !i.bonusSt ? `<button class="btn sec sm" data-ibn="${esc(i.id)}">Sem bônus</button><button class="btn sm" data-iba="${esc(i.id)}">Aprovar ${brl(b)}</button>` : ''}${i.bonusSt === 'aprovado' ? `<button class="btn ok sm" data-ibp="${esc(i.id)}">Marcar pago</button>` : ''}</div></div>`; }).join('') || '<div class="vazio">Nenhuma indicação aqui.</div>'}</section>`;
    $$('[data-fst]', el).forEach(b => b.onclick = () => { f.st = b.dataset.fst; pintar(); });
    $('#fiS', el).onchange = e => { f.st = e.target.value; pintar(); }; $('#fiP', el).onchange = e => { f.p = e.target.value; pintar(); };
    $('#riS', el).onclick = async e => { const o = A.regraInd({ ligado: $('#riL', el).checked, rh: +$('#riR', el).value, cell: +$('#riC', el).value, datacon: +$('#riD', el).value, texto: $('#riT', el).value.trim() }); e.target.disabled = true;
      try { await FB.db.doc('nexFechamentos/regrasIndicacao').set({ ...o, atualizadoEm: agoraISO() }); D.rInd = o; toast('Bônus salvo.'); pintar(); } catch (er) { e.target.disabled = false; toast(erroTxt(er), true); } };
    const upd = async (id, o, msg, bt) => { if (bt) bt.disabled = true; try { await FB.db.doc('nexIndicacoes/' + id).update(o); Object.assign((D.ind || []).find(x => x.id === id) || {}, o); toast(msg); pintar(); } catch (e) { if (bt) bt.disabled = false; toast(erroQ(e), true); } };
    $$('[data-iba]', el).forEach(b => b.onclick = () => { const i = l.find(x => x.id === b.dataset.iba); upd(i.id, { bonusSt: 'aprovado', bonus: A.bonusDe(i, r), bonusEm: agoraISO(), bonusPor: quem() }, 'Bônus aprovado. Pague à parte e marque como pago.', b); });
    $$('[data-ibp]', el).forEach(b => b.onclick = async () => { const i = l.find(x => x.id === b.dataset.ibp); if (!(await confirma(`Marcar o bônus de ${brl(A.bonusDe(i, r))} de ${esc(nomeDe(i.email))} como pago?`))) return; upd(i.id, { bonusSt: 'pago', pagoEm: agoraISO() }, 'Marcado como pago.', b); });
    $$('[data-ibn]', el).forEach(b => b.onclick = () => { const i = l.find(x => x.id === b.dataset.ibn);
      janela('Sem bônus', `<label class="f">Motivo (a pessoa vê no app)<input class="inp" id="ibM" maxlength="200" placeholder="Por exemplo: a empresa já era cliente"></label>`, '<button class="btn sec" data-x>Cancelar</button><button class="btn" data-ok>Salvar</button>', async (m, fe) => { const mo = $('#ibM', m).value.trim(); if (mo.length < 3) throw new Error('Escreva o motivo.'); await FB.db.doc('nexIndicacoes/' + i.id).update({ bonusSt: 'negado', bonus: 0, motivo: mo.slice(0, 200), bonusEm: agoraISO(), bonusPor: quem() }).catch(e => { throw new Error(erroQ(e)); }); Object.assign(i, { bonusSt: 'negado', bonus: 0, motivo: mo }); fe(); toast('Salvo.'); pintar(); }); });
    $$('[data-ism]', el).forEach(b => b.onclick = () => { const i = l.find(x => x.id === b.dataset.ism);
      janela(`Situação de ${i.empresa}`, `<div class="fg"><label class="f w">Situação<select class="sel" id="isS">${Object.keys(A.IND_ST).map(k => `<option value="${k}"${i.status === k ? ' selected' : ''}>${esc(A.IND_ST[k][0])}</option>`).join('')}</select></label><label class="f w">Observação (opcional, a pessoa vê)<input class="inp" id="isM" maxlength="200" value="${esc(i.motivo || '')}"></label>
        <label class="f w" style="flex-direction:row;gap:8px;align-items:center;color:var(--navy)"><input type="checkbox" id="isA"${i.manual ? '' : ' checked'} style="width:18px;height:18px"> Seguir o CRM (a situação muda sozinha quando a equipe atualiza o lead)</label></div>`,
        '<button class="btn sec" data-x>Cancelar</button><button class="btn" data-ok>Salvar</button>', async (m, fe) => { const o = { status: $('#isS', m).value, motivo: $('#isM', m).value.trim().slice(0, 200), manual: !$('#isA', m).checked, situacaoEm: agoraISO(), situacaoPor: quem() }; if (o.status === 'fechou' && !i.fechouEm) o.fechouEm = agoraISO();
          await FB.db.doc('nexIndicacoes/' + i.id).update(o).catch(e => { throw new Error(erroQ(e)); }); Object.assign(i, o); fe(); toast('Situação salva.'); pintar(); }); });
  };

  /* ---------- aviso na Visão da equipe ---------- */
  const _geral = VIEWS.geral;
  VIEWS.geral = el => {
    _geral(el); if (!D.aus) return;
    const hoje = B.hojeBR(), dias = []; for (let i = 0; i < 14; i++) { const e = escalaDo(A.somaDia(hoje, i)); if (e.alerta) dias.push(e); }
    const pend = (D.aus || []).filter(a => a.status === 'avisada').length; if (!dias.length && !pend) return;
    const d = document.createElement('div'); d.className = 'alerta ' + (dias.length ? 'bad' : 'wa'); d.setAttribute('data-ai27', '1'); d.style.cursor = 'pointer';
    d.innerHTML = `${ic('ausencia')}<span>${dias.length ? `<b>Muita gente fora</b> em ${dias.map(e => esc(A.ddmm(e.dia))).slice(0, 5).join(', ')}${dias.length > 5 ? '…' : ''}. ` : ''}${pend ? `${pend} aviso(s) de ausência para você ver. ` : ''}Toque para abrir Ausências e escala.</span>`;
    d.onclick = () => { D.view = 'ausencias'; pintar(); scrollTo({ top: 0 }); };
    const k = el.querySelector('.kpis'); if (k) k.after(d); else el.prepend(d);
  };

  window.NEXD_AUSIND = { carregar: carregarAI, escalaDo, sincronizar };
  // o arquivo pode chegar depois da 1ª pintura: carrega e redesenha
  setTimeout(() => { if (typeof FB !== 'undefined' && FB && FB.auth && FB.auth.currentUser && !D.aus) garantir().then(() => { if ($('#corpo')) pintar(); }).catch(() => { }); }, 0);
})();
