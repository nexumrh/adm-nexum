/* =====================================================================
   NEXUM CRM: funções novas (20/12), em cima do redesenho em 5 áreas
   1 Cobrança com carência: parcela atrasada (NEXUM RH e NEXUM PAY), dias de
     carência e só então o bloqueio sugerido, que a proprietária aprova.
   2 Implantação do cliente novo: passos por empresa e onde travou.
   3 Risco de cancelamento: uso caindo, pedido de cancelamento, saiu sem
     motivo; registrar cancelamento pede o motivo (obrigatório).
   4 Oportunidade de upgrade: perto do limite de funcionários do plano.
   5 Proposta online com aviso de abertura e cadência de acompanhamento
     em que cada mensagem só sai depois da aprovação de alguém da equipe.
   Nada aqui cobra, muda valor ou manda mensagem sozinho.
   ===================================================================== */
(function () {
  'use strict';
  const AR = window.__ar; if (!AR || typeof C === 'undefined' || window.__crmMais) return; window.__crmMais = true;
  const W = window, D = document, { EXT, ABAS, ir, confirmar, csv, registrarLog, LS, fx, fdh2 } = AR;
  const nada = () => { };
  const dias = s => s ? Math.max(0, Math.floor((Date.now() - Date.parse(String(s).length <= 10 ? s + 'T12:00:00' : s)) / 864e5)) : null;
  Object.assign(ICN, {
    implanta: '<path d="M4 20h16M6 16l4-4 3 3 5-6"/><circle cx="18" cy="9" r="1.6"/>',
    subir2: '<path d="M12 19V5M6 11l6-6 6 6"/>',
    aviao: '<path d="m22 2-7 20-4-9-9-4z"/><path d="M22 2 11 13"/>'
  });

  /* ---------- abas novas ---------- */
  { const a = ABAS.cli; ABAS.cli = () => { const l = a(); const i = l.findIndex(x => x[0] === 'a:cl-risco'); l.splice(i + 1, 0, ['a:cl-canc', 'Cancelamento']); l.splice(1, 0, ['a:cl-impl', 'Implantação']); const k = l.findIndex(x => x[0] === 'a:cl-vc'); l.splice(k >= 0 ? k : l.length - 1, 0, ['a:cl-cob', 'Cobrança e carência']); return l; }; }
  { const a = ABAS.vend; ABAS.vend = () => { const l = a(); l.push(['a:vd-up', 'Upgrade'], ['a:vd-prop', 'Propostas']); return l; }; }
  { const a = ABAS.auto; ABAS.auto = () => { const l = a(); l.splice(1, 0, ['a:au-cad', 'Cadências']); return l; }; }
  EXT.vivas.push('a:cl-impl', 'a:cl-canc', 'a:vd-prop');

  /* ---------- WhatsApp com texto pronto (a pessoa revisa e envia) ---------- */
  async function whatsCom({ tel, nome, tid, empresa, texto, etiqueta, fila }) {
    const d = soD(tel); if (d.length < 10) return toast('Sem WhatsApp cadastrado para este cliente.', true);
    const numero = d.length <= 11 ? '55' + d : d, id = 'n_' + numero, ref = FB.db.collection('wa_conversas').doc(id);
    try {
      const s = await ref.get(), c = s.exists ? s.data() : null, livre = !c || ['fim', 'ia'].includes(c.coluna || 'ia') || c.oculto, f = fila || 'atend';
      await ref.set({ numero, nome: (c && c.nome) || nome || empresa || 'Cliente', ...(tid ? { tid, empresa: empresa || '' } : {}), etiquetas: [...new Set([...((c && c.etiquetas) || []), ...(etiqueta ? [etiqueta] : [])])], ...(livre ? { coluna: f, fila: f, etapa: 'fila', oculto: false, atendente: C.nome, atendenteEmail: C.user.email } : {}), ...(c ? {} : { origem: 'equipe', criadoEm: agora(), atualizadoEm: agora(), naoLidas: 0, ultimaMsg: 'Contato da equipe', ultimaDe: 'sistema' }) }, { merge: true });
      C.preTexto = { sel: 'wa:' + id, t: texto, ate: Date.now() + 30000 };
      for (let k = 0; k < 30 && !(C.wa || []).some(x => x.id === id); k++) await new Promise(r => setTimeout(r, 100));
      C.f.canal = 'todos'; C.f.etapa = 'abertos'; ir('inbox'); abrir('wa:' + id);
      setTimeout(() => { const t = $('#cp-t'); if (t && !t.value) { t.value = texto; t.dispatchEvent(new Event('input', { bubbles: true })); } if (t) t.focus(); toast('Mensagem pronta: revise e envie.'); }, 450);
    } catch (e) { toast(e.code || e.message, true); }
  }
  const pnome = n => String(n || '').trim().split(/\s+/)[0] || '';
  const tenantPorId = id => (C.tenants || []).find(t => t.id === id) || null;

  /* =================== 1. COBRANÇA COM CARÊNCIA =================== */
  const COB = { carencia: 10, pay: null, payEm: 0, payErro: '' };
  try { FB && FB.db; } catch (e) { self.__eng && __eng(e); }
  let ouvCob = false;
  function ouvirCob() { if (ouvCob || !FB || !C.user) return; ouvCob = true; FB.db.doc('plataforma/crm').onSnapshot(s => { const d = s.exists ? s.data() : {}; COB.carencia = Math.max(1, +((d.cobrancaCrm || {}).carencia) || 10); CAD.modelos = Array.isArray(d.cadencias) && d.cadencias.length ? d.cadencias : CAD_PADRAO; }, nada); }
  async function lerPay(forcar) {
    if (!C.payUrl || !(typeof podeNpay === 'function' && podeNpay())) return [];
    if (COB.pay && !forcar && Date.now() - COB.payEm < 5 * 60e3) return COB.pay;
    try {
      const r = await npApi('faturas', { situacao: 'ABERTA' }), h = hojeISO(), g = {};
      (r.itens || []).filter(f => f.vencimento && f.vencimento < h).forEach(f => { const o = g[f.matricula] = g[f.matricula] || { matricula: f.matricula, nome: f.clienteNome || f.matricula, origem: f.origem || '', valor: 0, venc: f.vencimento, n: 0 }; o.valor += +f.valor || 0; o.n++; if (f.vencimento < o.venc) o.venc = f.vencimento; });
      const l = Object.values(g);
      await Promise.all(l.slice(0, 40).map(async o => { try { const c = await npApi('cliente', { matricula: o.matricula }), cl = c.cliente || c; o.tel = cl.telefone || ''; o.resp = cl.responsavel || ''; o.tid = cl.origem === 'NEXUM_RH' || o.origem === 'NEXUM_RH' ? (cl.origemId || '') : ''; } catch (e) { /* segue sem detalhe */ } }));
      l.forEach(o => { if (o.origem === 'NEXUM_RH' && !o.tid) { const t = (C.tenants || []).find(t => String(t.nome || '').toLowerCase() === String(o.nome).toLowerCase()); if (t) o.tid = t.id; } });
      COB.pay = l; COB.payEm = Date.now(); COB.payErro = ''; return l;
    } catch (e) { COB.payErro = e.message || String(e); COB.pay = []; COB.payEm = Date.now(); return []; }
  }
  const ORIG = { NEXUM_RH: 'NEXUM RH', NEXUMCELL: 'NexumCell', DATACON: 'DATACON', AVULSO: 'Avulso' };
  function linhasCob(pay) {
    const h = hojeISO(), m = new Map();
    (typeof vencidas === 'function' && podeFin() ? vencidas() : []).filter(x => x.ca).forEach(x => m.set('t:' + x.t.id, { k: 't:' + x.t.id, t: x.t, nome: x.t.nome, origem: 'NEXUM RH', fonte: 'Licença', valor: +x.ca.valor || 0, venc: x.ca.vencimento, x, tel: x.t.telefone, resp: x.t.responsavel }));
    (pay || []).forEach(o => { const t = o.tid ? tenantPorId(o.tid) : null, k = t ? 't:' + t.id : 'p:' + o.matricula, ant = m.get(k);
      if (ant) { ant.fonte = 'Licença e NEXUM PAY'; ant.valor = Math.max(ant.valor, o.valor); if (o.venc < ant.venc) ant.venc = o.venc; ant.mat = o.matricula; return; }
      m.set(k, { k, t, nome: t ? t.nome : o.nome, origem: ORIG[o.origem] || o.origem || 'NEXUM PAY', fonte: `NEXUM PAY · ${o.n} parcela${o.n === 1 ? '' : 's'}`, valor: o.valor, venc: o.venc, mat: o.matricula, tel: o.tel || (t && t.telefone), resp: o.resp || (t && t.responsavel) }); });
    return [...m.values()].map(r => { const atraso = diasEntre(r.venc, h), extra = r.t && r.t.carenciaAte && r.t.carenciaAte >= h ? diasEntre(h, r.t.carenciaAte) : 0, limite = COB.carencia + (r.t && r.t.carenciaAte ? Math.max(0, diasEntre(r.venc, r.t.carenciaAte) - COB.carencia) : 0);
      const fase = r.t && r.t.bloqueado ? 'bloq' : atraso > limite && !extra ? (r.t ? 'sug' : 'fora') : 'car'; return { ...r, atraso, falta: Math.max(0, limite - atraso), fase }; }).sort((a, b) => ({ sug: 0, car: 1, fora: 2, bloq: 3 }[a.fase] - { sug: 0, car: 1, fora: 2, bloq: 3 }[b.fase]) || b.atraso - a.atraso);
  }
  function textoAviso(r) {
    const p = pnome(r.resp);
    return `Olá${p ? ', ' + p : ''}! Aqui é do financeiro da NEXUM. Consta em aberto ${brl(r.valor)} da ${r.nome}, com vencimento em ${fd(r.venc)}. Você pode pagar pelo app NEXUM PAY com PIX, boleto ou cartão. Se já pagou, me manda o comprovante por aqui que eu confiro. Obrigado!`;
  }
  async function paginaCob(c, refresco) {
    ouvirCob();
    if (!podeFin()) { c.innerHTML = '<div class="ar-pg"><div class="ar-card ar-vazio">A cobrança é vista pela proprietária e pelo financeiro.</div></div>'; return; }
    if (!refresco || !$('#cb-b', c)) c.innerHTML = `<div class="ar-pg"><div class="ar-kpis" id="cb-k"></div><div class="ar-card ar-tbw"><div class="ar-tbh"><h3>${I('moeda')}Parcelas atrasadas<span id="cb-n">…</span></h3><span class="sp"></span><span class="hint" id="cb-av"></span><button class="btn sec sm" id="cb-cfg">${I('engrenagem')}Carência e avisos</button><button class="btn sec sm" id="cb-at">${I('repetir')}Atualizar</button><button class="btn sec sm" id="cb-csv">${I('baixar')}Exportar</button></div>
      <p class="hint">Junta as cobranças vencidas das licenças do NEXUM RH e as parcelas atrasadas do NEXUM PAY. Durante a carência, o cliente recebe aviso; depois dela, o bloqueio aparece como sugestão e só acontece se a proprietária aprovar.</p><div class="ar-tbs"><table class="ar-tb"><thead><tr><th>Cliente</th><th>Origem</th><th class="n">Em aberto</th><th>Venceu</th><th>Situação</th><th></th></tr></thead><tbody id="cb-b"><tr><td colspan="6"><div class="ar-vazio">Carregando…</div></td></tr></tbody></table></div></div></div>`;
    $('#cb-at', c).onclick = () => { COB.pay = null; paginaCob(c); }; $('#cb-cfg', c).onclick = e => cfgCarencia(e.currentTarget, c);
    const rec = C.recuperacao || {}; $('#cb-av', c).innerHTML = `Avisos automáticos pelo WhatsApp: <b>${rec.ativo ? 'ligados' : 'desligados'}</b>`;
    const pay = await lerPay(); const l = linhasCob(pay), b = $('#cb-b', c); if (!b) return;
    const sug = l.filter(r => r.fase === 'sug'), car = l.filter(r => r.fase === 'car');
    $('#cb-n', c).textContent = l.length;
    $('#cb-k', c).innerHTML = AR.kpi(sug.length, 'Bloqueios para aprovar', `carência de ${COB.carencia} dias acabou`, 'a:cl-cob', sug.length ? 'bad' : '') + AR.kpi(car.length, 'Em carência', 'recebendo aviso', 'a:cl-cob', car.length ? 'warn' : '') + AR.kpi(brl(l.reduce((s, r) => s + r.valor, 0)), 'Em aberto', 'licenças e NEXUM PAY', 'a:cl-cob', '') + (COB.payErro ? AR.kpi('—', 'NEXUM PAY fora', COB.payErro.slice(0, 60), 'a:cl-cob', 'warn') : '');
    b.innerHTML = l.length ? l.map(r => `<tr data-cb="${esc(r.k)}"><td><b>${esc(r.nome)}</b><small>${esc(r.fonte)}</small></td><td>${esc(r.origem)}</td><td class="n">${brl(r.valor)}</td><td>${fd(r.venc)}<small>${r.atraso} dia${r.atraso === 1 ? '' : 's'} de atraso</small></td>
      <td>${r.fase === 'sug' ? '<span class="pill ar-bad">Bloqueio sugerido</span>' : r.fase === 'bloq' ? '<span class="pill ar-bad">Bloqueada</span>' : r.fase === 'fora' ? '<span class="pill ar-warn">Carência acabou</span><small>bloqueio pelo sistema de origem</small>' : `<span class="pill ar-warn">Em carência</span><small>faltam ${r.falta} dia${r.falta === 1 ? '' : 's'}</small>`}</td>
      <td class="n" style="white-space:nowrap">${r.tel ? `<button class="btn sec sm" data-cba="avisar">${I('wa')}Avisar</button> ` : ''}${r.t && r.fase === 'sug' && dono() ? `<button class="btn sm bad" data-cba="bloquear">${I('cadeado')}Aprovar bloqueio</button> <button class="btn ghost sm" data-cba="prazo">+7 dias</button>` : ''}${r.t && r.fase === 'bloq' && dono() ? `<button class="btn ghost sm" data-cba="desbloq">Desbloquear</button>` : ''}${r.t ? ` <button class="btn ghost sm" data-cba="ficha">Ficha</button>` : ''}</td></tr>`).join('') : '<tr><td colspan="6"><div class="ar-vazio">Nenhuma parcela atrasada.</div></td></tr>';
    $$('[data-cb]', b).forEach(tr => { const r = l.find(x => x.k === tr.dataset.cb); $$('[data-cba]', tr).forEach(bt => bt.onclick = async () => {
      const a = bt.dataset.cba;
      if (a === 'avisar') return r.x && typeof cobrarWhats === 'function' ? cobrarWhats(r.x) : whatsCom({ tel: r.tel, nome: r.resp || r.nome, tid: r.t && r.t.id, empresa: r.nome, texto: textoAviso(r), etiqueta: 'Inadimplente' });
      if (a === 'ficha') return W.abrirFicha(null, r.t);
      if (a === 'bloquear' || a === 'desbloq') { await AR.bloquear(tenantPorId(r.t.id) || r.t); return paginaCob(c, true); }
      if (a === 'prazo') { const ate = new Date(Date.now() + 7 * 864e5).toISOString().slice(0, 10); if (!(await confirmar(`Dar mais 7 dias para a ${r.nome} pagar? A sugestão de bloqueio some até ${fd(ate)}.`, { titulo: 'Mais prazo', sim: 'Dar 7 dias', perigo: false }))) return;
        try { await FB.db.doc(`tenants/${r.t.id}`).update({ carenciaAte: ate, carenciaPor: C.nome }); await registrarLog(`Deu mais prazo (até ${fd(ate)}) para a ${r.nome} pagar`); toast('Prazo estendido.'); r.t.carenciaAte = ate; paginaCob(c, true); } catch (e) { toast(e.code || e.message, true); } }
    }); });
    $('#cb-csv', c).onclick = () => csv('cobranca', ['Cliente', 'Origem', 'Fonte', 'Em aberto', 'Vencimento', 'Dias de atraso', 'Situação'], l.map(r => [r.nome, r.origem, r.fonte, r.valor, fd(r.venc), r.atraso, { sug: 'Bloqueio sugerido', car: 'Em carência', fora: 'Carência acabou', bloq: 'Bloqueada' }[r.fase]]));
    $$('[data-kpi]', c).forEach(x => x.onclick = () => { });
  }
  function cfgCarencia(btn, c) {
    const rec = C.recuperacao || {};
    const d = AR.popover(btn, `<div class="ar-pop-h">Carência e avisos</div><div class="ar-pop-f"><label for="cb-dias">Dias de carência depois do vencimento</label><input class="inp" type="number" id="cb-dias" min="1" max="60" value="${COB.carencia}" ${dono() ? '' : 'disabled'}></div>
      <p class="hint" style="margin:2px 8px 6px">Avisos automáticos pelo WhatsApp: <b>${rec.ativo ? 'ligados' : 'desligados'}</b>. Eles saem nos dias escolhidos em Automações e param quando o pagamento cai. O NEXUM PAY também manda os lembretes dele.</p>
      ${dono() ? '<button class="ar-pop-b" id="cb-salva">' + I('check') + 'Salvar carência</button>' : ''}<button class="ar-pop-b" id="cb-auto">${I('engrenagem')}Ligar ou desligar os avisos</button>`);
    const sv = $('#cb-salva', d); if (sv) sv.onclick = async () => { const v = Math.round(+$('#cb-dias', d).value); if (!(v >= 1 && v <= 60)) return toast('Use de 1 a 60 dias.', true); try { await FB.db.doc('plataforma/crm').set({ cobrancaCrm: { carencia: v, em: agora(), por: C.nome } }, { merge: true }); COB.carencia = v; await registrarLog(`Mudou a carência da cobrança para ${v} dias`); d.remove(); toast('Carência salva.'); paginaCob(c, true); } catch (e) { toast(e.code || e.message, true); } };
    $('#cb-auto', d).onclick = () => { d.remove(); ir('a:au-cfg', { aba: 'cobranca' }); };
  }
  EXT.PAG['a:cl-cob'] = paginaCob;

  /* =================== 2. IMPLANTAÇÃO =================== */
  const IMPL = [['empresa', 'Dados da empresa', 'Completar os dados da empresa (CNPJ e cidade) em Configurações > Empresa: eles saem nos contratos e holerites.'], ['colab', 'Funcionários', 'Cadastrar os funcionários: dá para importar a planilha do Excel de uma vez.'], ['loja', 'Loja no mapa', 'Cadastrar a loja no mapa, para o ponto conferir se foi batido no local de trabalho.'], ['portal', 'Portal liberado', 'Liberar o Portal: cada funcionário recebe a senha e já bate o ponto pelo celular.'], ['ponto', 'Primeiro ponto', 'Fazer a equipe bater o primeiro ponto pelo celular.'], ['folha', 'Primeira folha', 'Gerar a primeira folha: o sistema puxa o ponto e calcula tudo sozinho.'], ['holerite', 'Holerite no Portal', 'Publicar os holerites no Portal, para a equipe assinar pelo celular.']];
  const MED = {};
  async function medir(t) {
    const c = p => FB.db.collection(p), lim = p => c(p).limit(1).get().then(s => !s.empty).catch(() => false);
    const [cfg, co, pt, fo, ho] = await Promise.all([FB.db.doc(`tenants/${t.id}/meta/config`).get().catch(() => null), c(`tenants/${t.id}/colab`).get().catch(() => null), lim(`tenants/${t.id}/ponto`), lim(`tenants/${t.id}/folhas`), lim(`tenants/${t.id}/holerites`)]);
    let cf = cfg && cfg.exists ? cfg.data() : {}; if (typeof cf.v === 'string') { try { cf = JSON.parse(cf.v); } catch (e) { cf = {}; } }
    const e = cf.empresa || {}, cols = co ? co.docs.map(d => d.data()).filter(x => x.status !== 'desligado') : [];
    const ok = { empresa: !!(e.cnpj && e.cidade), colab: cols.length > 0, loja: (cf.lojas || []).length > 0, portal: cols.some(x => x.portal && x.portal.ativo), ponto: pt, folha: fo, holerite: ho };
    const feitos = IMPL.filter(p => ok[p[0]]).map(p => p[0]); return { feitos, pct: Math.round(feitos.length / IMPL.length * 100), colab: cols.length, em: Date.now() };
  }
  async function paginaImpl(c, refresco) {
    const ts = (C.tenants || []).filter(t => !t.bloqueado && (!(t.implantacao && t.implantacao.pct === 100) || dias(t.criadoEm) <= 30));
    const filtro = LS.get('crmnx:implf', 'and');
    const pinta = () => {
      const l = ts.map(t => { const m = MED[t.id] || (t.implantacao ? { feitos: t.implantacao.feitos || [], pct: t.implantacao.pct || 0 } : null); const parado = dias((t.implantacao || {}).mudouEm || t.criadoEm); return { t, m, parado, prox: m ? IMPL.find(p => !m.feitos.includes(p[0])) : null }; })
        .filter(x => filtro === 'todas' || (filtro === 'trav' ? x.m && x.m.pct < 100 && x.parado >= 5 : !x.m || x.m.pct < 100)).sort((a, b) => (a.m ? a.m.pct : -1) - (b.m ? b.m.pct : -1) || (b.parado || 0) - (a.parado || 0));
      const b = $('#im-b', c); if (!b) return; $('#im-n', c).textContent = l.length;
      b.innerHTML = l.length ? l.map(({ t, m, parado, prox }) => `<tr data-im="${esc(t.id)}"><td><b>${esc(t.nome)}</b><small>${t.trial ? 'teste grátis · ' : ''}criada em ${fd(String(t.criadoEm || '').slice(0, 10))}</small></td>
        <td><div class="ar-imp">${IMPL.map(([k, n]) => `<i class="${m && m.feitos.includes(k) ? 'ok' : prox && prox[0] === k ? 'at' : ''}" title="${esc(n)}${m && m.feitos.includes(k) ? ': feito' : ''}"></i>`).join('')}</div><small>${m ? m.pct + '%' : 'não medido'}${m && m.colab != null ? ` · ${m.colab} funcionário${m.colab === 1 ? '' : 's'}` : ''}</small></td>
        <td>${prox ? `<b>${esc(prox[1])}</b><small>${esc(prox[2])}</small>` : m ? '<span class="pill ar-ok">Concluída</span>' : '—'}</td><td class="${parado >= 5 && m && m.pct < 100 ? 'bad' : ''}">${parado == null ? '—' : parado + ' dia' + (parado === 1 ? '' : 's')}</td>
        <td class="n" style="white-space:nowrap">${prox && t.telefone ? `<button class="btn sec sm" data-ima="wa">${I('wa')}Ajudar</button> ` : ''}<button class="btn ghost sm" data-ima="ficha">Ficha</button></td></tr>`).join('') : `<tr><td colspan="5"><div class="ar-vazio">${filtro === 'trav' ? 'Nenhuma empresa travada.' : 'Nenhuma empresa em implantação.'}</div></td></tr>`;
      $$('[data-im]', b).forEach(tr => { const t = tenantPorId(tr.dataset.im), x = l.find(y => y.t.id === tr.dataset.im); $$('[data-ima]', tr).forEach(bt => bt.onclick = () => bt.dataset.ima === 'ficha' ? W.abrirFicha(null, t) : whatsCom({ tel: t.telefone, nome: t.responsavel || t.nome, tid: t.id, empresa: t.nome, fila: 'rh', etiqueta: 'Implantação', texto: `Olá${pnome(t.responsavel) ? ', ' + pnome(t.responsavel) : ''}! Aqui é da NEXUM. Vi que a ${t.nome} já começou no NEXUM RH. O próximo passo é: ${x.prox[2]} Quer que eu te ajude agora? Leva poucos minutos.` })); });
    };
    if (!refresco || !$('#im-b', c)) {
      c.innerHTML = `<div class="ar-pg"><div class="ar-card ar-tbw"><div class="ar-tbh"><h3>${I('implanta')}Implantação dos clientes<span id="im-n">…</span></h3><span class="sp"></span><label class="ar-sel" style="width:240px">${I('funil')}<select id="im-f">${opts([['and', 'Em implantação'], ['trav', 'Travadas (5 dias ou mais paradas)'], ['todas', 'Todas as recentes']], filtro)}</select></label>${dono() ? `<button class="btn sec sm" id="im-med">${I('repetir')}Medir agora</button>` : ''}</div>
        <p class="hint">Os 7 passos de cada empresa: ${IMPL.map(x => x[1]).join(', ')}. Quem trava na implantação costuma cancelar no fim do teste: ajude quem está parado.</p><div class="ar-tbs"><table class="ar-tb"><thead><tr><th>Empresa</th><th>Passos</th><th>Onde travou</th><th>Parada há</th><th></th></tr></thead><tbody id="im-b"></tbody></table></div></div></div>`;
      $('#im-f', c).onchange = e => { LS.set('crmnx:implf', e.target.value); paginaImpl(c); };
      const md = $('#im-med', c); if (md) md.onclick = async () => { md.disabled = true; md.textContent = 'Medindo…'; for (const t of ts) { try { MED[t.id] = await medir(t); } catch (e) { self.__eng && __eng(e); } pinta(); } md.disabled = false; md.innerHTML = I('repetir') + 'Medir agora'; toast('Implantação medida.'); };
    }
    pinta();
    if (dono() && !refresco) for (const t of ts.filter(t => !MED[t.id] && !t.implantacao).slice(0, 15)) { try { MED[t.id] = await medir(t); pinta(); } catch (e) { self.__eng && __eng(e); } }
  }
  EXT.PAG['a:cl-impl'] = paginaImpl;

  /* =================== 3. RISCO DE CANCELAMENTO =================== */
  const MOT_CANC = ['Preço', 'Parou de usar', 'Fechou a empresa', 'Foi para outro sistema', 'Faltou um recurso', 'Problema no sistema', 'Atendimento', 'Outro'];
  let CANC = { l: null, em: 0 };
  async function lerCanc() { if (!dono()) return []; if (CANC.l && Date.now() - CANC.em < 60e3) return CANC.l; try { CANC = { l: (await FB.db.collection('cancelamentos').get()).docs.map(d => ({ id: d.id, ...d.data() })), em: Date.now() }; } catch (e) { CANC = { l: [], em: Date.now() }; } return CANC.l; }
  async function paginaCanc(c) {
    const canc = await lerCanc(), h = hojeISO(), sa = C.saude || {}, rows = [], ja = new Set();
    const add = (t, tipo, txt, nivel) => { if (!t) return; const k = t.id + tipo; if (ja.has(k)) return; ja.add(k); rows.push({ t, tipo, txt, nivel }); };
    canc.filter(x => x.status === 'pedido').forEach(x => add(tenantPorId(x.tid) || { id: x.tid, nome: x.empresa || x.tid }, 'pedido', `Pediu cancelamento${x.motivo ? ': ' + x.motivo : ''}${x.em ? ' em ' + fd(String(x.em).slice(0, 10)) : ''}`, 'bad'));
    (sa.esfriando || []).forEach(id => { const x = (sa.empresas || {})[id] || {}; add(tenantPorId(id), 'uso', `Parou de usar: nota ${x.s ?? '—'} de 100${(x.f || [])[0] ? ' · ' + x.f[0] : ''}`, 'bad'); });
    (C.tenants || []).forEach(t => { const tr = AR.tendencia(t.id); if (tr && tr.d != null && tr.d <= -10) add(t, 'queda', `Nota de saúde caiu ${-tr.d} pontos em 7 dias (agora ${tr.s})`, 'warn'); });
    if (dono()) (C.tenants || []).filter(t => !t.trial && !t.bloqueado && t.expira && diasEntre(t.expira, h) >= 15 && !canc.some(x => x.tid === t.id)).forEach(t => add(t, 'saiu', `Licença vencida há ${diasEntre(t.expira, h)} dias e sem motivo registrado`, 'warn'));
    rows.sort((a, b) => (a.nivel === 'bad' ? 0 : 1) - (b.nivel === 'bad' ? 0 : 1));
    const nomesT = { pedido: 'Pedido', uso: 'Parou de usar', queda: 'Nota caindo', saiu: 'Saiu sem motivo' };
    c.innerHTML = `<div class="ar-pg"><div class="ar-kpis">${['pedido', 'uso', 'queda', 'saiu'].map(k => AR.kpi(rows.filter(r => r.tipo === k).length, nomesT[k], { pedido: 'pediram para cancelar', uso: 'nota de uso abaixo de 40', queda: '10 pontos ou mais em 7 dias', saiu: 'vencidas há 15 dias ou mais' }[k], 'a:cl-canc', rows.some(r => r.tipo === k) ? (k === 'pedido' || k === 'uso' ? 'bad' : 'warn') : '')).join('')}</div>
      <div class="ar-card ar-tbw"><div class="ar-tbh"><h3>${I('alerta')}Risco de cancelamento<span>${rows.length}</span></h3></div><p class="hint">Ligue antes da renovação. Ao registrar um cancelamento, o motivo é obrigatório: ele mostra onde a NEXUM está perdendo clientes.</p>
      <div class="ar-tbs"><table class="ar-tb"><thead><tr><th>Empresa</th><th>Alerta</th><th>Licença até</th><th></th></tr></thead><tbody>${rows.length ? rows.map((r, n) => `<tr data-cn="${n}"><td><b>${esc(r.t.nome || r.t.id)}</b><small>${esc(r.t.responsavel || '')}</small></td><td><span class="pill ${r.nivel === 'bad' ? 'ar-bad' : 'ar-warn'}">${nomesT[r.tipo]}</span><small>${esc(r.txt)}</small></td><td>${r.t.expira ? fd(r.t.expira) : '—'}</td>
        <td class="n" style="white-space:nowrap">${r.t.telefone ? `<button class="btn sec sm" data-cna="wa">${I('wa')}Ligar no WhatsApp</button> ` : ''}${dono() ? `<button class="btn ghost sm" data-cna="reg">Registrar cancelamento</button> ` : ''}<button class="btn ghost sm" data-cna="ficha">Ficha</button></td></tr>`).join('') : '<tr><td colspan="4"><div class="ar-vazio">Nenhum alerta de cancelamento agora.</div></td></tr>'}</tbody></table></div></div>
      ${dono() ? `<div class="ar-card"><h3>${I('barras')}Motivos registrados</h3><div id="cn-mot"></div></div>` : ''}</div>`;
    $$('[data-cn]', c).forEach(tr => { const r = rows[+tr.dataset.cn]; $$('[data-cna]', tr).forEach(b => b.onclick = () => { const a = b.dataset.cna, t = tenantPorId(r.t.id) || r.t;
      if (a === 'ficha') return tenantPorId(r.t.id) ? W.abrirFicha(null, t) : toast('Empresa não encontrada.', true);
      if (a === 'reg') return registrarCanc(t, () => { CANC.em = 0; paginaCanc(c); });
      const x = (sa.empresas || {})[t.id]; whatsCom({ tel: t.telefone, nome: t.responsavel || t.nome, tid: t.id, empresa: t.nome, fila: 'rh', etiqueta: 'Risco de cancelamento', texto: r.tipo === 'uso' && typeof msgEsfriando === 'function' && x ? msgEsfriando({ ...x, nome: t.nome }, t.responsavel) : `Olá${pnome(t.responsavel) ? ', ' + pnome(t.responsavel) : ''}! Aqui é da NEXUM. Passando para saber como está o uso do NEXUM RH na ${t.nome} e se posso te ajudar em alguma coisa.` }); }); });
    const mt = $('#cn-mot', c); if (mt) { const g = {}; canc.filter(x => x.status !== 'desistiu' && x.motivo).forEach(x => { g[x.motivo] = (g[x.motivo] || 0) + 1; }); const l = Object.entries(g).sort((a, b) => b[1] - a[1]), mx = Math.max(1, ...l.map(x => x[1]));
      mt.innerHTML = l.length ? `<div class="fn-m">${l.map(([k, v]) => `<div><span>${esc(k)}</span><div class="fn-mb"><i style="width:${v / mx * 100}%"></i></div><b>${v}</b></div>`).join('')}</div>` : '<p class="hint" style="margin:0">Nenhum cancelamento registrado ainda.</p>'; }
  }
  function registrarCanc(t, depois) {
    if (!dono()) return toast('Só a proprietária registra cancelamentos.', true);
    modal(`Registrar cancelamento: ${t.nome}`, `<p class="hint" style="margin-top:0">O motivo é obrigatório. Registrar não bloqueia nem apaga nada: só guarda o motivo para o relatório.</p><div class="mp-g">${MOT_CANC.map(m => `<label class="mp-o"><input type="radio" name="cn-m" value="${esc(m)}"><span>${esc(m)}</span></label>`).join('')}</div>
      <div class="fld" style="margin-top:10px"><label for="cn-d">Detalhe</label><textarea class="inp" id="cn-d" rows="2" maxlength="300" placeholder="Ex.: achou caro para 6 funcionários"></textarea></div>`,
      { foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn bad cl" id="cn-ok">Registrar cancelamento</button>', onMount: m => { $('#cn-ok', m).onclick = async () => {
        const r = m.querySelector('input[name=cn-m]:checked'); if (!r) return toast('Escolha o motivo do cancelamento.', true); const det = $('#cn-d', m).value.trim(); if (r.value === 'Outro' && det.length < 4) return toast('Explique o motivo no detalhe.', true);
        try { await FB.db.doc(`cancelamentos/${t.id}`).set({ tid: t.id, empresa: t.nome || '', motivo: r.value, detalhe: det.slice(0, 300), status: 'cancelado', canceladoEm: agora(), canceladoPor: C.nome, em: agora(), por: C.user.email }, { merge: true }); await registrarLog(`Registrou o cancelamento da ${t.nome}: ${r.value}`); fechar(); toast('Cancelamento registrado.'); depois && depois(); } catch (e) { toast(e.code || e.message, true); } }; } });
  }
  EXT.PAG['a:cl-canc'] = paginaCanc;
  EXT.ficha.push((box, t) => { if (!dono()) return; const s = box.querySelector('#ar-sis .ar-sis-a'); if (!s || s.querySelector('[data-canc]')) return; s.insertAdjacentHTML('beforeend', `<button class="ar-sis-b" data-canc="1">${I('sair')}<span><b>Registrar cancelamento</b><small>Com o motivo, obrigatório</small></span></button>`); s.querySelector('[data-canc]').onclick = () => registrarCanc(tenantPorId(t.id) || t); });

  /* =================== 4. UPGRADE =================== */
  const LIMITE = { essencial: 10, profissional: 50 }, PROX = { essencial: 'profissional', profissional: 'empresa' };
  const UP = { m: {}, em: 0 };
  async function paginaUp(c) {
    c.innerHTML = `<div class="ar-pg"><div class="ar-card ar-tbw"><div class="ar-tbh"><h3>${I('subir2')}Oportunidades de upgrade<span id="up-n">…</span></h3><span class="sp"></span>${dono() ? `<button class="btn sec sm" id="up-at">${I('repetir')}Atualizar</button>` : ''}</div><p class="hint">Empresas com 80% ou mais do limite de funcionários do plano, e empresas no Ponto Essencial que já usam a folha. Mande a oferta antes de travar no limite.</p>
      <div class="ar-tbs"><table class="ar-tb"><thead><tr><th>Empresa</th><th>Plano</th><th>Funcionários</th><th>Sugestão</th><th class="n">Mensalidade</th><th></th></tr></thead><tbody id="up-b"><tr><td colspan="6"><div class="ar-vazio">${dono() ? 'Contando os funcionários…' : 'Só a proprietária vê a contagem de funcionários.'}</div></td></tr></tbody></table></div></div></div>`;
    if (!dono()) return; const at = $('#up-at', c); if (at) at.onclick = () => { UP.em = 0; paginaUp(c); };
    const ts = (C.tenants || []).filter(t => !t.bloqueado && LIMITE[t.plano]);
    if (Date.now() - UP.em > 10 * 60e3) { UP.m = {}; await Promise.all(ts.map(async t => { try { const [co, fo] = await Promise.all([FB.db.collection(`tenants/${t.id}/colab`).get(), t.plano === 'essencial' ? FB.db.collection(`tenants/${t.id}/folhas`).limit(1).get().then(s => !s.empty).catch(() => false) : false]); UP.m[t.id] = { n: co.docs.filter(d => d.data().status !== 'desligado').length, folha: fo }; } catch (e) { self.__eng && __eng(e); } })); UP.em = Date.now(); }
    const l = ts.map(t => ({ t, ...(UP.m[t.id] || { n: 0 }), lim: LIMITE[t.plano] })).filter(x => x.n >= x.lim * .8 || x.folha).sort((a, b) => b.n / b.lim - a.n / a.lim);
    const b = $('#up-b', c); if (!b) return; $('#up-n', c).textContent = l.length;
    b.innerHTML = l.length ? l.map(x => { const nv = PROX[x.t.plano], pct = Math.round(x.n / x.lim * 100); return `<tr data-up="${esc(x.t.id)}"><td><b>${esc(x.t.nome)}</b><small>${esc(x.t.responsavel || '')}</small></td><td>${esc(PLANOS[x.t.plano][0])}</td><td><b class="${pct >= 100 ? 'bad' : 'warn'}">${x.n} de ${x.lim}</b><small>${pct}% do limite${x.folha ? ' · já usa a folha' : ''}</small></td><td>${esc(PLANOS[nv][0])}<small>${esc(PLANOS[nv][2])}</small></td><td class="n">${brl(PLANOS[x.t.plano][1])}<small>para ${brl(PLANOS[nv][1])}</small></td><td class="n" style="white-space:nowrap">${x.t.telefone ? `<button class="btn sec sm" data-upa="wa">${I('wa')}Oferecer</button> ` : ''}<button class="btn ghost sm" data-upa="ficha">Ficha</button></td></tr>`; }).join('') : '<tr><td colspan="6"><div class="ar-vazio">Nenhuma empresa perto do limite agora.</div></td></tr>';
    $$('[data-up]', b).forEach(tr => { const x = l.find(y => y.t.id === tr.dataset.up), t = x.t, nv = PROX[t.plano]; $$('[data-upa]', tr).forEach(bt => bt.onclick = () => bt.dataset.upa === 'ficha' ? W.abrirFicha(null, t) : whatsCom({ tel: t.telefone, nome: t.responsavel || t.nome, tid: t.id, empresa: t.nome, fila: 'vendas', etiqueta: 'Upgrade', texto: `Olá${pnome(t.responsavel) ? ', ' + pnome(t.responsavel) : ''}! Aqui é da NEXUM. A ${t.nome} já tem ${x.n} funcionários no NEXUM RH${x.folha && t.plano === 'essencial' ? ' e já está usando a folha' : ''}. O plano ${PLANOS[nv][0]} (${PLANOS[nv][2]}) sai por ${brl(PLANOS[nv][1])} por mês e evita travar no limite do plano atual. Quer que eu te mande a proposta?` })); });
  }
  EXT.PAG['a:vd-up'] = paginaUp;

  /* =================== 5a. PROPOSTA ONLINE COM AVISO DE ABERTURA =================== */
  const PROP = { ult: null, l: [], int: {}, visto: {}, primeira: true, erro: '' };
  const SITE = 'https://vendas.nexumdp.com.br/proposta.html';
  if (typeof gerarPdfProposta === 'function') { const _g = gerarPdfProposta; gerarPdfProposta = async function (p) { try { PROP.ult = { p: { ...p }, c: typeof calcProposta === 'function' ? calcProposta(p) : null, em: Date.now() }; } catch (e) { self.__eng && __eng(e); } return _g.apply(this, arguments); }; }
  async function criarLink(i) {
    const u = PROP.ult; if (!u || Date.now() - u.em > 120e3) return '';
    if (u.link && u.key === (i && i.key)) return u.link;
    const tok = [...crypto.getRandomValues(new Uint8Array(18))].map(b => b.toString(16).padStart(2, '0')).join(''), p = u.p, c = u.c || {};
    try {
      await FB.db.doc(`propostasWeb/${tok}`).set({ numero: p.numero || '', empresa: String(p.empresa || '').slice(0, 120), contato: String(p.contato || '').slice(0, 120), plano: p.soRs ? 'recrutamento' : p.plano || '', rs: !!p.rs, meses: +p.meses || 1, desconto: +p.desconto || 0, mensal: +c.mensal || 0, total: +c.total || 0, validade: p.validade || '', obs: String(p.obs || p.observacoes || '').slice(0, 600), criadoPor: C.nome, criadoEm: agora(), aberturas: 0 });
      await FB.db.doc(`propostasWebInt/${tok}`).set({ conv: (i && i.key) || '', criadoPor: C.nome, criadoPorEmail: C.user.email, criadoEm: agora() }).catch(e => { self.__eng && __eng(e); });
      u.link = `${SITE}?t=${tok}`; u.key = i && i.key; return u.link;
    } catch (e) { PROP.erro = e.code || e.message; if (!PROP.avisou) { PROP.avisou = true; toast('A proposta foi sem o link online: falta publicar as regras novas do banco de dados.', true); } return ''; }
  }
  const PROP_RX = /^Segue a proposta da NEXUM/;
  if (typeof anexarWA === 'function') { const _a = anexarWA; anexarWA = async function (i, f, leg) { if (typeof leg === 'string' && PROP_RX.test(leg)) { const l = await criarLink(i); if (l) leg += `\n\nVer a proposta online e contratar: ${l}`; } return _a.call(this, i, f, leg); }; }
  { const _e = enviarSup; enviarSup = async function (i, t, extra) { if (typeof t === 'string' && PROP_RX.test(t)) { const l = await criarLink(i); if (l) t += `\n\nVer a proposta online e contratar: ${l}`; } return _e.call(this, i, t, extra); }; }
  let ouvProp = false;
  function ouvirProp() {
    if (ouvProp || !FB || !C.user) return; ouvProp = true;
    try { FB.db.collection('propostasWebInt').orderBy('criadoEm', 'desc').limit(80).onSnapshot(s => { s.docs.forEach(d => { PROP.int[d.id] = d.data(); }); PROP.l.forEach(x => { const n = PROP.int[x.id]; if (n) Object.assign(x, { conv: n.conv, criadoPorEmail: n.criadoPorEmail }); }); }, e => { self.__eng && __eng(e); }); } catch (e) { self.__eng && __eng(e); }
    try { FB.db.collection('propostasWeb').orderBy('criadoEm', 'desc').limit(80).onSnapshot(s => {
      PROP.l = s.docs.map(d => { const n = PROP.int[d.id] || {}; return { id: d.id, ...d.data(), conv: n.conv || d.data().conv, criadoPorEmail: n.criadoPorEmail || d.data().criadoPorEmail }; });
      PROP.l.forEach(x => { const a = +x.aberturas || 0, ant = PROP.visto[x.id]; if (!PROP.primeira && ant !== undefined && a > ant && (((PROP.int[x.id] || {}).criadoPorEmail || x.criadoPorEmail) === C.user.email || dono())) { const msg = `${x.empresa || x.contato || 'O cliente'} abriu a proposta ${x.numero || ''}`.trim(); toast(msg); try { if ('Notification' in W && Notification.permission === 'granted') new Notification('Proposta aberta', { body: msg, tag: 'prop-' + x.id }); } catch (e) { self.__eng && __eng(e); } try { beep(); } catch (e) { self.__eng && __eng(e); } } PROP.visto[x.id] = a; });
      PROP.primeira = false; AR.pedirPagina(); if (C.sel && $('#pf')) fx(desenharPerfil); if (C.view === 'kanban') fx(desenharKanban);
    }, e => { PROP.erro = e.code || e.message; }); } catch (e) { self.__eng && __eng(e); }
  }
  const propDe = key => PROP.l.filter(x => x.conv === key);
  function paginaProp(c) {
    ouvirProp(); const l = PROP.l;
    c.innerHTML = `<div class="ar-pg"><div class="ar-card ar-tbw"><div class="ar-tbh"><h3>${I('doc')}Propostas online<span>${l.length}</span></h3></div><p class="hint">Quando a proposta sai pelo botão Proposta da conversa, ela vai com um link. Assim que o cliente abre, quem mandou recebe o aviso.${PROP.erro ? ` <b style="color:var(--bad)">Falta publicar as regras novas do banco de dados (${esc(PROP.erro)}).</b>` : ''}</p>
      <div class="ar-tbs"><table class="ar-tb"><thead><tr><th>Proposta</th><th>Cliente</th><th class="n">Total</th><th>Enviada</th><th>Abertura</th><th></th></tr></thead><tbody>${l.length ? l.map(x => `<tr data-pw="${esc(x.id)}"><td><b>${esc(x.numero || '—')}</b><small>${esc(x.plano ? (PLANOS[x.plano] ? PLANOS[x.plano][0] : x.plano) : '')}${x.meses > 1 ? ` · ${x.meses} meses` : ''}</small></td><td><b>${esc(x.empresa || '—')}</b><small>${esc(x.contato || '')}</small></td><td class="n">${brl(x.total)}</td><td>${fdh2(x.criadoEm)}<small>${esc(x.criadoPor || '')}</small></td><td>${x.abertaEm ? `<span class="pill ar-ok">Aberta ${+x.aberturas || 1}x</span><small>última ${fdh2(x.ultimaAberturaEm || x.abertaEm)}</small>` : '<span class="pill">Ainda não abriu</span>'}</td><td class="n">${x.conv && itens().some(i => i.key === x.conv) ? '<button class="btn ghost sm" data-pwa="conv">Conversa</button> ' : ''}<button class="btn ghost sm" data-pwa="copiar">Copiar link</button></td></tr>`).join('') : '<tr><td colspan="6"><div class="ar-vazio">Nenhuma proposta online ainda.</div></td></tr>'}</tbody></table></div></div></div>`;
    $$('[data-pw]', c).forEach(tr => { const x = l.find(y => y.id === tr.dataset.pw); $$('[data-pwa]', tr).forEach(b => b.onclick = () => { if (b.dataset.pwa === 'conv') return abrir(x.conv); const u = `${SITE}?t=${x.id}`; (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(() => toast('Link copiado.')).catch(() => prompt('Copie o link:', u)); }); });
  }
  EXT.PAG['a:vd-prop'] = paginaProp;

  /* =================== 5b. CADÊNCIA COM APROVAÇÃO =================== */
  const CAD_PADRAO = [
    { nome: 'Lead que parou de responder', passos: [{ dia: 1, texto: 'Oi, {nome}! Aqui é {atendente}, da NEXUM. Conseguiu ver a minha última mensagem? Fico à disposição para tirar qualquer dúvida.' }, { dia: 3, texto: 'Oi, {nome}! Separei um vídeo rápido de como o NEXUM RH resolve o ponto e a folha pelo celular. Quer que eu te mande ou prefere uma demonstração de 15 minutos?' }, { dia: 7, texto: 'Oi, {nome}! Vou deixar seu atendimento em aberto por aqui. Quando fizer sentido para a {empresa}, é só me chamar que eu retomo de onde paramos.' }] },
    { nome: 'Depois da proposta', passos: [{ dia: 2, texto: 'Oi, {nome}! Conseguiu olhar a proposta que te mandei? Se quiser, ajusto o plano ou o período.' }, { dia: 5, texto: 'Oi, {nome}! A proposta da NEXUM continua valendo. Posso te ajudar a decidir? Dá para começar com o teste grátis de 7 dias.' }] }
  ];
  const CAD = { modelos: CAD_PADRAO };
  const cadDe = i => i && i.canal === 'wa' && i.raw && i.raw.cadencia && i.raw.cadencia.ativa ? i.raw.cadencia : null;
  const respondeu = (i, cd) => i.ultimaDe === 'cliente' && String(i.clienteDesde || i.raw.ultimaDoCliente || '') > String(cd.inicio);
  function devidos() {
    const ag = Date.now(), out = [];
    itens().forEach(i => { const cd = cadDe(i); if (!cd || i.etapa === 'fim') return; if (!dono() && i.atendenteEmail && i.atendenteEmail !== C.user.email && cd.porEmail !== C.user.email) return;
      const k = (cd.passos || []).findIndex(p => p.st === 'pendente'); if (k < 0) return; const p = cd.passos[k], quando = Date.parse(cd.inicio) + p.dia * 864e5; if (quando <= ag) out.push({ i, cd, k, p, quando, resp: respondeu(i, cd) }); });
    return out.sort((a, b) => a.quando - b.quando);
  }
  async function salvarCad(i, cd) { await atualizar(i, { cadencia: cd }); }
  async function iniciarCad(i) {
    const ms = CAD.modelos;
    modal('Começar cadência de acompanhamento', `<p class="hint" style="margin-top:0">Cada mensagem fica pronta no dia certo e só sai depois que alguém da equipe aprova. Se o cliente responder, a cadência para.</p><div class="fld"><label for="cd-m">Cadência</label><select class="inp" id="cd-m">${opts(ms.map((m, k) => [k, `${m.nome} · ${m.passos.length} mensagens`]), 0)}</select></div><div id="cd-pv"></div>`,
      { foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="cd-ok">Começar</button>', onMount: m => {
        const pv = () => { const md = ms[+$('#cd-m', m).value]; $('#cd-pv', m).innerHTML = md.passos.map(p => `<div class="ar-tst"><small>Dia ${p.dia}</small><div class="m">${esc(preencher(p.texto, i))}</div></div>`).join(''); };
        $('#cd-m', m).onchange = pv; pv();
        $('#cd-ok', m).onclick = async () => { const md = ms[+$('#cd-m', m).value]; try { await salvarCad(i, { nome: md.nome, inicio: agora(), ativa: true, por: C.nome, porEmail: C.user.email, passos: md.passos.map(p => ({ dia: +p.dia || 1, texto: p.texto, st: 'pendente' })) }); await registro(i, `Cadência "${md.nome}" começada por ${C.nome}`); fechar(); toast('Cadência começada.'); } catch (e) { toast(e.code || e.message, true); } };
      } });
  }
  async function pararCad(i, motivo) { const cd = cadDe(i); if (!cd) return; try { await salvarCad(i, { ...cd, ativa: false, paradaEm: agora(), paradaPor: C.nome, motivoParada: motivo || '' }); await registro(i, `Cadência parada por ${C.nome}${motivo ? ' (' + motivo + ')' : ''}`); toast('Cadência parada.'); } catch (e) { toast(e.code || e.message, true); } }
  async function aprovarPasso(x, texto) {
    const i = itens().find(y => y.key === x.i.key) || x.i, cd = cadDe(i); if (!cd) return;
    const t = texto || preencher(x.p.texto, i);
    if (!(await confirmar(`Enviar esta mensagem agora para ${i.nome} pelo WhatsApp?\n\n${t}`, { titulo: 'Aprovar e enviar', sim: 'Enviar', perigo: false }))) return;
    try { await enviarWA(i, t); const ps = cd.passos.map((p, k) => k === x.k ? { ...p, st: 'enviado', em: agora(), por: C.nome, texto: t } : p); await salvarCad(i, { ...cd, passos: ps, ativa: ps.some(p => p.st === 'pendente') }); toast('Mensagem enviada.'); } catch (e) { toast(e.message || e.code, true); }
  }
  async function pularPasso(x) { const i = itens().find(y => y.key === x.i.key) || x.i, cd = cadDe(i); if (!cd) return; const ps = cd.passos.map((p, k) => k === x.k ? { ...p, st: 'pulado', em: agora(), por: C.nome } : p); try { await salvarCad(i, { ...cd, passos: ps, ativa: ps.some(p => p.st === 'pendente') }); toast('Mensagem pulada.'); } catch (e) { toast(e.code || e.message, true); } }
  function editarPasso(x) {
    const i = itens().find(y => y.key === x.i.key) || x.i;
    modal('Editar antes de aprovar', `<div class="fld"><label for="cd-t">Mensagem para ${esc(i.nome)}</label><textarea class="inp" id="cd-t" rows="5" maxlength="1500">${esc(preencher(x.p.texto, i))}</textarea></div>`, { foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="cd-e">Aprovar e enviar</button>', onMount: m => { $('#cd-e', m).onclick = () => { const t = $('#cd-t', m).value.trim(); if (!t) return toast('Escreva a mensagem.', true); fechar(); aprovarPasso(x, t); }; } });
  }
  function cardCad(c) {
    const l = devidos(), pw = PROP.l.filter(x => x.ultimaAberturaEm && Date.now() - Date.parse(x.ultimaAberturaEm) < 864e5 && (dono() || x.criadoPorEmail === C.user.email));
    const sug = dono() && podeFin() && COB.pay !== undefined ? linhasCob(COB.pay || []).filter(r => r.fase === 'sug') : [];
    if (!l.length && !pw.length && !sug.length) return;
    const g = $('.ar-g3', c); if (!g) return;
    const sec = D.createElement('section'); sec.className = 'ar-card ar-aprov';
    sec.innerHTML = `<h3>${I('check')}Para aprovar<span>${l.length + sug.length}</span></h3>
      ${sug.length ? `<h4 class="rt-g">Bloqueios sugeridos<span>${sug.length}</span></h4><div class="ar-lis">${sug.map(r => `<div class="ar-li" data-sg="${esc(r.k)}" role="button" tabindex="0"><div class="av" style="background:${cor(r.nome)};width:32px;height:32px;font-size:12px">${esc(ini(r.nome))}</div><div class="ar-li-t"><b>${esc(r.nome)}</b><span>${brl(r.valor)} em atraso há ${r.atraso} dias: a carência acabou</span></div><div class="ar-li-d"><span class="pill ar-bad">Ver</span></div></div>`).join('')}</div>` : ''}
      ${l.length ? `<h4 class="rt-g">Mensagens da cadência<span>${l.length}</span></h4>${l.slice(0, 8).map((x, n) => `<div class="ar-cd" data-cd="${n}"><div class="ar-cd-h">${cartaoAv(x.i, 28)}<b>${esc(x.i.nome)}</b><small>${esc(x.cd.nome)} · mensagem ${x.k + 1} de ${x.cd.passos.length}</small></div>${x.resp ? '<p class="ar-cd-w">O cliente respondeu depois que a cadência começou. Confira a conversa antes de enviar.</p>' : ''}<p class="ar-cd-t">${esc(preencher(x.p.texto, x.i))}</p><div class="row" style="gap:6px;flex-wrap:wrap"><button class="btn sm" data-cda="ok">${I('enviar')}Aprovar e enviar</button><button class="btn sec sm" data-cda="ed">Editar</button><button class="btn ghost sm" data-cda="pula">Pular</button><button class="btn ghost sm" data-cda="conv">Conversa</button>${x.resp ? '<button class="btn ghost sm" data-cda="parar">Parar cadência</button>' : ''}</div></div>`).join('')}` : ''}
      ${pw.length ? `<h4 class="rt-g">Propostas abertas nas últimas 24 horas<span>${pw.length}</span></h4><div class="ar-lis">${pw.map(x => `<div class="ar-li" ${x.conv ? `data-key="${esc(x.conv)}"` : ''} role="button" tabindex="0"><div class="av" style="background:${cor(x.empresa)};width:32px;height:32px;font-size:12px">${esc(ini(x.empresa || x.contato))}</div><div class="ar-li-t"><b>${esc(x.empresa || x.contato)}</b><span>Proposta ${esc(x.numero)} · ${brl(x.total)} · aberta ${+x.aberturas || 1}x</span></div><div class="ar-li-d"><small>${fdh2(x.ultimaAberturaEm)}</small></div></div>`).join('')}</div>` : ''}`;
    g.parentNode.insertBefore(sec, g);
    $$('[data-cd]', sec).forEach(d => { const x = l[+d.dataset.cd]; $$('[data-cda]', d).forEach(b => b.onclick = () => { const a = b.dataset.cda; if (a === 'ok') return aprovarPasso(x); if (a === 'ed') return editarPasso(x); if (a === 'pula') return pularPasso(x); if (a === 'parar') return pararCad(x.i, 'cliente respondeu'); abrir(x.i.key); }); });
    $$('[data-sg]', sec).forEach(d => d.onclick = () => ir('a:cl-cob'));
  }
  EXT.hoje.push(c => { ouvirProp(); ouvirCob(); if (dono() && podeFin() && !COB.pay) lerPay().then(() => AR.pedirPagina()).catch(nada); cardCad(c); });
  /* perfil da conversa: cadência e propostas */
  { const _p = desenharPerfil; desenharPerfil = function () { const r = _p.apply(this, arguments); try { perfilExtra(); } catch (e) { self.__eng && __eng(e); } return r; }; }
  function perfilExtra() {
    const el = $('#pf'), i = atual(); if (!el || !i || $('#pf-cd', el)) return; ouvirProp();
    const cd = i.raw && i.raw.cadencia, ps = propDe(i.key), s = D.createElement('div'); s.className = 'pf-sec'; s.id = 'pf-cd';
    const ref = $('#pf-pa', el) || el.querySelector('.pf-top');
    let h = '';
    if (i.canal === 'wa') {
      if (cd && cd.ativa) { const k = cd.passos.findIndex(p => p.st === 'pendente'), p = cd.passos[k]; h += `<h4>Cadência</h4><p style="margin:0 0 4px"><b>${esc(cd.nome)}</b></p><p class="hint" style="margin:0 0 8px">${cd.passos.filter(p => p.st === 'enviado').length} de ${cd.passos.length} enviadas${p ? ` · próxima em ${fdh2(new Date(Date.parse(cd.inicio) + p.dia * 864e5).toISOString())}, com aprovação` : ''}${respondeu(i, cd) ? ' · o cliente respondeu' : ''}</p><button class="btn sec sm" id="pf-cd-x">Parar cadência</button>`; }
      else if (i.etapa !== 'fim') h += `<h4>Cadência</h4><p class="hint" style="margin:0 0 8px">Mensagens de acompanhamento que só saem depois da sua aprovação.</p><button class="btn sec sm" id="pf-cd-n">${I('repetir')}Começar cadência</button>`;
    }
    if (ps.length) h += `<h4 style="margin-top:${h ? 14 : 0}px">Propostas online</h4>${ps.slice(0, 3).map(x => `<p style="margin:0 0 4px;font-size:13px"><b>${esc(x.numero)}</b> · ${brl(x.total)}<br><span class="${x.abertaEm ? '' : 'hint'}" style="${x.abertaEm ? 'color:var(--ok);font-weight:600' : ''}">${x.abertaEm ? `Aberta ${+x.aberturas || 1}x · última ${fdh2(x.ultimaAberturaEm || x.abertaEm)}` : 'Ainda não abriu'}</span></p>`).join('')}`;
    if (!h) return; s.innerHTML = h; if (ref) ref.insertAdjacentElement('afterend', s); else el.prepend(s);
    const n = $('#pf-cd-n', s); if (n) n.onclick = () => iniciarCad(i); const x = $('#pf-cd-x', s); if (x) x.onclick = async () => { if (await confirmar(`Parar a cadência de ${i.nome}? As mensagens que faltam não saem.`, { titulo: 'Parar cadência', sim: 'Parar', perigo: false })) pararCad(i); };
  }
  /* kanban: marca de proposta aberta e cadência */
  { const _k = desenharKanban; desenharKanban = function () { const r = _k.apply(this, arguments); try { ouvirProp(); $$('#kb .kc[data-kc]').forEach(d => { const key = d.dataset.kc, ps = propDe(key), i = itens().find(x => x.key === key), cd = i && cadDe(i), kx = d.querySelector('.ar-kx'); if (!kx) return; if (ps.some(x => x.abertaEm)) kx.insertAdjacentHTML('beforeend', `<span class="pill ar-ok" title="O cliente abriu a proposta">${I('doc')}Proposta aberta</span>`); else if (ps.length) kx.insertAdjacentHTML('beforeend', `<span class="pill" title="Proposta enviada, ainda não aberta">${I('doc')}Proposta não aberta</span>`); if (cd) kx.insertAdjacentHTML('beforeend', `<span class="pill" title="Cadência de acompanhamento">${I('repetir')}${esc(cd.nome)}</span>`); }); } catch (e) { self.__eng && __eng(e); } return r; }; }
  /* Automações > Cadências: modelos editáveis */
  function paginaCad(c) {
    ouvirCob(); const ms = JSON.parse(JSON.stringify(CAD.modelos));
    const pinta = () => { c.innerHTML = `<div class="ar-pg"><div class="ar-card"><h3>${I('repetir')}Cadências de acompanhamento<span>${ms.length}</span></h3><p class="hint" style="margin-top:0">Quando: uma cadência começa numa conversa do WhatsApp (perfil do cliente). Fazer: no dia de cada passo, a mensagem aparece em Hoje > Para aprovar e só sai depois que alguém aprova. Se o cliente responder, a cadência avisa e pode ser parada. Use {nome}, {empresa} e {atendente}.</p>
      ${ms.map((m, k) => `<div class="ar-cm" data-cm="${k}"><div class="row" style="gap:8px"><input class="inp" data-f="nome" value="${esc(m.nome)}" maxlength="60" aria-label="Nome da cadência"><button class="ar-ic" data-cmx title="Apagar a cadência" aria-label="Apagar a cadência">${I('lixo')}</button></div>${m.passos.map((p, j) => `<div class="ar-cp" data-cp="${j}"><label>Dia<input class="inp" type="number" min="0" max="60" data-f="dia" value="${+p.dia}"></label><textarea class="inp" rows="2" data-f="texto" maxlength="1000" aria-label="Mensagem do dia ${+p.dia}">${esc(p.texto)}</textarea><button class="ar-ic" data-cpx title="Tirar este passo" aria-label="Tirar este passo">${I('x')}</button></div>`).join('')}<button class="btn ghost sm" data-cpa>${I('mais')}Mais um passo</button></div>`).join('')}
      <div class="row" style="gap:8px;margin-top:12px"><button class="btn sec sm" id="cm-n">${I('mais')}Nova cadência</button><span class="sp"></span><button class="btn sec sm" id="cm-pad">Voltar ao padrão</button><button class="btn sm" id="cm-s">${I('check')}Salvar cadências</button></div></div></div>`;
      const ler = () => $$('[data-cm]', c).forEach(b => { const m = ms[+b.dataset.cm]; m.nome = $('[data-f=nome]', b).value.trim() || 'Cadência'; m.passos = $$('[data-cp]', b).map(p => ({ dia: Math.max(0, Math.min(60, +$('[data-f=dia]', p).value || 0)), texto: $('[data-f=texto]', p).value.trim() })).filter(p => p.texto); });
      $$('[data-cm]', c).forEach(b => { const k = +b.dataset.cm; $('[data-cmx]', b).onclick = () => { ler(); ms.splice(k, 1); pinta(); }; $('[data-cpa]', b).onclick = () => { ler(); const ps = ms[k].passos; ps.push({ dia: (ps.length ? ps[ps.length - 1].dia : 0) + 2, texto: '' }); pinta(); }; $$('[data-cpx]', b).forEach(x => x.onclick = () => { ler(); ms[k].passos.splice(+x.closest('[data-cp]').dataset.cp, 1); pinta(); }); });
      $('#cm-n', c).onclick = () => { ler(); ms.push({ nome: 'Nova cadência', passos: [{ dia: 1, texto: 'Oi, {nome}! ' }] }); pinta(); };
      $('#cm-pad', c).onclick = () => { ms.splice(0, ms.length, ...JSON.parse(JSON.stringify(CAD_PADRAO))); pinta(); };
      $('#cm-s', c).onclick = async () => { ler(); const ok = ms.filter(m => m.passos.length); try { await FB.db.doc('plataforma/crm').set({ cadencias: ok.map(m => ({ nome: m.nome, passos: m.passos.sort((a, b) => a.dia - b.dia) })) }, { merge: true }); CAD.modelos = ok.length ? ok : CAD_PADRAO; await registrarLog('Mudou as cadências de acompanhamento do CRM'); toast('Cadências salvas.'); } catch (e) { toast(e.code || e.message, true); } };
    };
    pinta();
  }
  EXT.PAG['a:au-cad'] = paginaCad;

  /* estilos */
  const st = D.createElement('style'); st.id = 'crm-mais-css'; st.textContent = `
.ar-imp{display:flex;gap:4px;margin-bottom:3px}.ar-imp i{width:18px;height:8px;border-radius:4px;background:var(--line)}.ar-imp i.ok{background:var(--ok)}.ar-imp i.at{background:#E8A33B}
.ar-aprov{border-left:4px solid var(--pri)}.ar-cd{border:1px solid var(--line2);border-radius:12px;padding:10px 12px;margin-bottom:8px}.ar-cd-h{display:flex;gap:8px;align-items:center;margin-bottom:6px}.ar-cd-h small{margin-left:auto;color:var(--mut);font-size:12px}.ar-cd-t{margin:0 0 8px;font-size:13.5px;white-space:pre-wrap;background:var(--surf2);border-radius:10px;padding:8px 10px}.ar-cd-w{margin:0 0 6px;font-size:12.5px;color:var(--warn);font-weight:600}
.ar-cm{border:1px solid var(--line2);border-radius:12px;padding:12px;margin-bottom:10px;display:grid;gap:8px}.ar-cp{display:grid;grid-template-columns:90px 1fr 30px;gap:8px;align-items:start}.ar-cp label{font-size:12px;font-weight:600;color:var(--mut)}.ar-cp label .inp{margin-top:3px}
.btn.bad{background:var(--bad)}.btn.bad:hover{background:#A52F2F}.ar-tb td b.bad{color:var(--bad)}.ar-tb td b.warn{color:var(--warn)}`;
  D.head.appendChild(st);
  try { if (C.user && $('#root .app')) desenhar(); } catch (e) { self.__eng && __eng(e); }
})();
