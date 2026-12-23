/* =====================================================================
   Central de solução do Portal da Equipe (23/12/2026, pedido da Wevellen:
   "adicione mais modais e ferramentas para ajudar a equipe a solucionar os problemas")
   - Item "Central de solução" no menu (grupo Atendimento), para todas as funções da equipe.
   - Janelas novas:
     Diagnóstico da empresa: licença, atraso, bloqueio, plano, uso, falhas do Portal,
       erros de tela, chamados, conversas e o sistema agora, cada item com o que fazer.
     Guia por problema: perguntas, passos para marcar, mensagem pronta com o nome do
       cliente, quando passar adiante e o registro do atendimento.
     Linha do tempo do cliente: chamados, WhatsApp, pagamentos, bloqueios, resets, erros.
     Enviar link para trocar a senha (e-mail do próprio Firebase, com motivo).
     Pedir reset do sistema (a proprietária aprova em Pedidos da equipe).
     Erros de tela recentes, com "Marcar como resolvido" (com motivo).
   - Atalhos na ficha da empresa, no chat do suporte, no WhatsApp, na Minha central e no Ctrl K.
   Toda ação grava quem fez, o motivo e quando em logEquipe (a proprietária vê).
   Nada aqui apaga dado de cliente nem mexe em cobrança, plano ou validade: isso continua
   sendo pedido à proprietária.
   Voltar: tirar a linha <script src="equipe-solucao-23dez.js"> do index.html.
   ===================================================================== */
(function () {
  'use strict';
  if (typeof NAV === 'undefined' || typeof go !== 'function' || typeof modal !== 'function' || window.__eqSol) return;
  window.__eqSol = true;
  const W = window, D = document, X = W.EQX;
  const ok = f => { try { return f(); } catch (e) { self.__eng && __eng(e); return undefined; } };
  const E = s => (typeof esc === 'function' ? esc(s) : String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])));
  const SV = (d, w) => `<svg viewBox="0 0 24 24" width="${w || 18}" height="${w || 18}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const IC = {
    sol: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4z"/>',
    diag: '<path d="M3 12h4l3-7 4 14 3-7h4"/>',
    tempo: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 7v5l3 2"/>',
    guia: '<path d="M4 4h11l5 5v11H4z"/><path d="M15 4v5h5M8 13h8M8 17h5"/>',
    chave: '<circle cx="8" cy="15" r="4"/><path d="m11 12 9-9M17 6l3 3M15 8l2 2"/>',
    reset: '<path d="M3 12a9 9 0 0 1 15.5-6.3L21 8"/><path d="M21 3v5h-5M21 12a9 9 0 0 1-15.5 6.3L3 16"/><path d="M3 21v-5h5"/>',
    erro: '<rect x="3" y="4" width="18" height="14" rx="2"/><path d="M8 21h8M12 8v4M12 15h.01"/>',
    megafone: '<path d="M3 11v2a1 1 0 0 0 1 1h2l5 4V6L6 10H4a1 1 0 0 0-1 1z"/><path d="M15 9a3 3 0 0 1 0 6M18 6a7 7 0 0 1 0 12"/>',
    pedir: '<path d="M9 5h6M9 3h6v4H9z"/><path d="M7 5H5v16h14V5h-2"/><path d="m9 14 2 2 4-4"/>',
    proto: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h5"/><path d="M14 2v6h6v3"/><circle cx="16.5" cy="16.5" r="3.5"/><path d="m21 21-2-2"/>',
    busca: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    copiar: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1"/>',
    ok: '<path d="m5 12 5 5 9-10"/>', alerta: '<path d="M12 3 2 20h20z"/><path d="M12 10v4M12 17h.01"/>', info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
    voltar: '<path d="M15 18 9 12l6-6"/>', predio: '<path d="M4 21V5a1 1 0 0 1 1-1h9a1 1 0 0 1 1 1v16M15 9h4a1 1 0 0 1 1 1v11M3 21h18M8 8h3M8 12h3M8 16h3"/>',
    entrar: '<path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4M10 17l5-5-5-5M15 12H3"/>', pessoa: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    rosto: '<path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3"/><path d="M9 10h.01M15 10h.01M9.5 15a3.5 3.5 0 0 0 5 0"/>',
    cadeado: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>', dinheiro: '<rect x="2.5" y="6" width="19" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6 9v.01M18 15v.01"/>',
    lento: '<path d="M12 13 16 9"/><path d="M3.5 18a9 9 0 1 1 17 0"/>', wa: '<path d="M21 11.5a8.4 8.4 0 0 1-12.3 7.4L3 21l2-5.4A8.4 8.4 0 1 1 21 11.5z"/>',
    folha: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/>', vaga: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M3 13h18"/>',
    sair: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>', escudo: '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/><path d="M12 9v4M12 16h.01"/>'
  };
  const STATUS_PUB = 'https://rh.nexumdp.com.br/status.html';
  const agora = () => new Date().toISOString();
  const tsMs = v => { if (!v) return null; if (typeof v === 'number') return v; if (v.toDate) return v.toDate().getTime(); if (v.seconds) return v.seconds * 1000; const t = Date.parse(v); return isNaN(t) ? null : t; };
  const fdh = v => { const t = tsMs(v); return t ? new Date(t).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }).replace(',', '') : '—'; };
  const fdia = v => { const t = tsMs(v); return t ? new Date(t).toLocaleDateString('pt-BR') : '—'; };
  const ha = v => { const t = tsMs(v); if (!t) return ''; const m = Math.round((Date.now() - t) / 6e4); return m < 1 ? 'agora' : m < 60 ? `há ${m} min` : m < 1440 ? `há ${Math.round(m / 60)} h` : `há ${Math.round(m / 1440)} dia${Math.round(m / 1440) > 1 ? 's' : ''}`; };
  const norm = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  const papel = () => ok(() => papelAtual()) || 'suporte';
  const dono = () => ok(() => A.papel === 'dono' && papelAtual() === 'dono');
  const meuNome = () => ok(() => (A.membro && A.membro.nome) || nomeEu()) || '';
  const tenants = () => ok(() => A.tenants) || [];
  const tPorId = id => tenants().find(t => t.id === id);
  const copiar = (txt, msg) => navigator.clipboard.writeText(txt).then(() => toast(msg || 'Copiado.'), () => toast('Não foi possível copiar. Selecione o texto e copie.', true));
  const log = (acao, txt) => ok(() => typeof logEq === 'function' && logEq(acao, String(txt || '').slice(0, 300)));
  const plNome = k => ok(() => (PLANOS[k] || {}).nome) || k || '—';
  const telFmt = n => { const d = String(n || '').replace(/\D/g, '').replace(/^55(?=\d{10,11}$)/, ''); return d.length === 11 ? `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}` : d.length === 10 ? `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}` : d; };
  const primeiro = s => String(s || '').trim().split(/\s+/)[0] || '';
  /* volta ao chamado, à conversa ou à ficha de onde a janela foi aberta */
  const voltaBtn = () => SOL.volta ? `<button class="btn sec" id="sol-vt">${SV(IC.voltar)}${E(SOL.volta[0])}</button>` : '';
  const ligaVolta = m => { const b = m && m.querySelector('#sol-vt'); if (b && SOL.volta) { const f = SOL.volta[1]; b.onclick = () => { closeModal(true); f(); }; } };

  /* pedidos novos que a proprietária aprova em Pedidos da equipe (pedidos-chat-equipe-23dez.js já faz o reset ao aprovar) */
  ok(() => { if (typeof PE_ACOES === 'object') { PE_ACOES.resetrh = PE_ACOES.resetrh || 'Resetar o sistema do RH (limpar versão antiga)'; PE_ACOES.resetportal = PE_ACOES.resetportal || 'Resetar o Portal do Colaborador (limpar versão antiga)'; } });

  /* ---------------- sistema agora (mesma conta da Minha central, com o Monitor parado tratado como aviso) ---------------- */
  const SIS = { mon: null, st: null, lido: 0 };
  async function lerSistema(forcar) {
    if (!forcar && SIS.lido && Date.now() - SIS.lido < 60e3) return SIS;
    try { const [m, s] = await Promise.all([FB.db.doc('plataforma/monitor').get(), FB.db.doc('plataforma/status').get()]); SIS.mon = m.exists ? m.data() : {}; SIS.st = s.exists ? s.data() : {}; SIS.lido = Date.now(); }
    catch (e) { SIS.mon = SIS.mon || {}; SIS.st = SIS.st || {}; }
    return SIS;
  }
  const NOME_PARTE = { rh: 'NEXUM RH', portal: 'Portal do Colaborador', ponto: 'Ponto pelo rosto', rs: 'Recrutamento e Seleção', whats: 'Avisos pelo WhatsApp', pag: 'Pagamentos (Pix e boleto)', site: 'Site da NEXUM', pay: 'NEXUM PAY', vagas: 'NEXUM Vagas', nex: 'NEX' };
  function sistemaAgora() {
    const mon = SIS.mon || {}, st = SIS.st || {}, ch = mon.checks || [], em = tsMs(mon.em), velho = !!em && Date.now() - em > 30 * 60e3;
    const fora = velho ? [] : ch.filter(c => !c.ok).map(c => c.nome).filter(Boolean), antes = velho ? ch.filter(c => !c.ok).map(c => c.nome).filter(Boolean) : [];
    const man = Object.entries(st.partes || {}).filter(([, v]) => ['fora', 'lento', 'manut'].includes(v)).map(([k, v]) => [NOME_PARTE[k] || k, v]);
    const abertas = (st.incidentes || []).filter(i => !i.resolvidoEm);
    const nomes = [...new Set([...fora, ...man.map(x => x[0]), ...abertas.flatMap(i => (i.partes || []).map(k => NOME_PARTE[k] || k))])];
    if (SIS.mon == null) return { n: 'nd', tit: 'Verificando o sistema…', sub: '', nomes: [] };
    if (fora.length || man.some(x => x[1] === 'fora') || abertas.some(i => i.nivel === 'fora')) return { n: 'bad', tit: `Falha agora: ${nomes.join(', ') || 'uma parte do sistema'}`, sub: 'Vários clientes podem chamar pelo mesmo motivo. Use a mensagem de falha geral e avise que já estamos resolvendo.', nomes };
    if (man.length || abertas.length) return { n: 'warn', tit: `Atenção: ${nomes.join(', ')}`, sub: man.some(x => x[1] === 'manut') ? 'Manutenção avisada na página de status.' : 'Pode haver lentidão nessas partes.', nomes };
    if (velho) return { n: 'warn', tit: 'Monitor sem verificar há ' + ha(em).replace('há ', ''), sub: (antes.length ? `Na última verificação, ${antes.join(', ')} estava com problema, mas pode já ter voltado. ` : '') + 'A página pública de status continua testando sozinha. Se vários clientes reclamarem da mesma coisa, avise a proprietária.', nomes: [], antes };
    return { n: 'ok', tit: 'Sistemas funcionando', sub: em ? `Última verificação do Monitor ${ha(em)}.` : 'Nenhuma falha registrada.', nomes: [] };
  }
  const msgFalha = s => `Olá! Estamos com instabilidade em ${(s.nomes && s.nomes.length ? s.nomes : s.antes && s.antes.length ? s.antes : ['parte do sistema']).join(', ')}. Nossa equipe já está resolvendo e avisamos assim que normalizar. Você pode acompanhar aqui: ${STATUS_PUB}`;
  function partesFora(re) { const s = sistemaAgora(); return [...(s.nomes || []), ...(s.antes || [])].filter(n => re.test(norm(n))); }

  /* ---------------- dados da empresa ---------------- */
  const CACHE = {};
  async function dadosEmpresa(t, forcar) {
    const c = CACHE[t.id]; if (c && !forcar && Date.now() - c.em < 60e3) return c;
    const r = { em: Date.now(), raw: {}, falhas: null, erros: null, saude: null };
    await Promise.all([
      FB.db.doc(`tenants/${t.id}`).get().then(s => { r.raw = s.exists ? s.data() : {}; }).catch(() => {}),
      FB.db.collection('falhas').where('tid', '==', t.id).get().then(s => { r.falhas = s.docs.map(d => ({ id: d.id, ...d.data() })); }).catch(() => { r.falhas = null; }),
      FB.db.collection('errosTela').where('dia', '>=', new Date(Date.now() - 14 * 864e5).toISOString().slice(0, 10)).get().then(s => { r.erros = s.docs.map(d => ({ id: d.id, ...d.data() })).filter(x => [x.empresa, ...(x.empresas || [])].some(e => e && (e === t.id || norm(e) === norm(t.nome)))); }).catch(() => { r.erros = null; }),
      FB.db.doc('plataforma/saude').get().then(s => { r.saude = ((s.exists && s.data().empresas) || {})[t.id] || null; }).catch(() => {}),
      lerSistema()
    ]);
    CACHE[t.id] = r; return r;
  }
  const chamadosDe = t => (ok(() => A.sup) || []).filter(x => x.tid === t.id || (!x.tid && norm(x.empresa) === norm(t.nome)));
  const conversasDe = t => ((typeof WA === 'object' && WA && WA.convs) || []).filter(c => c.tid === t.id || (!c.tid && c.empresa && norm(c.empresa) === norm(t.nome)));
  const pedidosDe = t => (ok(() => A.pe) || []).filter(x => x.tid === t.id);
  const atrasoDias = t => ok(() => W.__nxEmpAtraso && W.__nxEmpAtraso.atraso(t)) || 0;
  const diasBloq = () => ok(() => W.__nxEmpAtraso && W.__nxEmpAtraso.dias()) || 7;

  /* cada item: [nível ok|warn|bad, título, detalhe, ações[[id, rótulo]]] */
  function diagnostico(t, d) {
    const L = [], add = (n, tit, det, ac) => L.push([n, tit, det || '', ac || []]);
    const s = ok(() => situacao(t)) || { k: 'ativo', rot: 'Ativa', d: 0 }, raw = d.raw || {}, at = atrasoDias(t), lim = diasBloq();
    /* 1. acesso e licença */
    if (t.bloqueado) add('bad', 'Empresa bloqueada pela proprietária', `${raw.bloqueioMotivo ? 'Motivo: ' + raw.bloqueioMotivo + '. ' : ''}Ninguém entra no RH nem no Portal até ela desbloquear.`, [['pedir:reativar', 'Pedir para desbloquear']]);
    else if (t.suspenso) add('bad', 'Empresa em somente leitura', 'O cliente consegue ver, mas não consegue salvar nada.', [['pedir:reativar', 'Pedir para reativar']]);
    else if (s.k === 'vencido') add(s.cls === 'warn' ? 'warn' : 'bad', `Licença vencida em ${fd(t.expira)}`, `${s.rot}. Com ${lim} dias de atraso o RH bloqueia; continuam funcionando o ponto, o suporte e o pagamento.`, [['guia:bloqueado', 'Abrir o guia'], ['pedir:liberar5', 'Pedir mais 5 dias']]);
    else if (at > 0) add(at >= lim ? 'bad' : 'warn', `Mensalidade em atraso há ${at} dia${at === 1 ? '' : 's'}`, at >= lim ? 'O NEXUM RH está bloqueado; só o ponto, o suporte e o pagamento continuam. Quem resolve é o Financeiro.' : `Bloqueia com ${lim} dias de atraso. Vale avisar o cliente com educação e passar ao Financeiro.`, [['guia:pagamento', 'Abrir o guia']]);
    else if (t.trial) add('warn', `Em teste grátis até ${fd(t.expira)}`, 'Dúvidas de contratação são com o Comercial.');
    else add('ok', `Licença ativa até ${fd(t.expira)}`, 'Acesso liberado normalmente.');
    /* 2. plano e cobrança */
    const fid = raw.fidelidade && !raw.fidelidade.encerradaEm ? ` · Plano Fidelidade até ${fdia(raw.fidelidade.fim)}` : '';
    add('ok', `Plano ${plNome(t.plano)}${raw.mensalidade ? ' · ' + brl(raw.mensalidade) + ' por mês' : ''}${fid}`, t.recrutamento ? 'Com o Recrutamento e Seleção.' : '');
    const ca = raw.cobrancaAberta; if (ca && ca.vencimento) add(ca.vencimento < (ok(() => iso(hoje())) || '') ? 'bad' : 'warn', `Cobrança de ${brl(ca.valor)} com vencimento em ${fd(ca.vencimento)}`, 'Pagamento, boleto e segunda via são com o Financeiro.', [['copiar:fin', 'Copiar recado ao Financeiro']]);
    if (t.pagoEm) add('ok', `Último pagamento ou liberação: ${fdia(t.pagoEm)}`, '');
    /* 3. sistema agora */
    const sa = sistemaAgora();
    if (sa.n === 'bad') add('bad', sa.tit, 'Pode não ser só desta empresa.', [['falha', 'Copiar mensagem de falha']]);
    else if (sa.n === 'warn') add('warn', sa.tit, sa.sub, sa.antes && sa.antes.length ? [['falha', 'Copiar mensagem de falha']] : []);
    /* 4. uso */
    const u = d.saude; if (u && typeof u.s === 'number') add(u.s < 40 ? 'bad' : u.s < 70 ? 'warn' : 'ok', `Nota de uso ${u.s} de 100`, (u.f || []).join(' · ') || (u.s < 40 ? 'A empresa quase não está usando: vale oferecer um treinamento.' : ''));
    /* 5. falhas do Portal e erros de tela */
    if (d.falhas == null) add('warn', 'Não foi possível ler as falhas do Portal', '');
    else { const l = d.falhas.filter(x => (tsMs(x.em) || 0) > Date.now() - 7 * 864e5 && !x.resolvido);
      if (l.length) { const m = {}; l.forEach(x => { const k = x.motivo || 'outro'; m[k] = (m[k] || 0) + 1; }); const nm = { regras: 'gravação recusada', licenca: 'licença', desligado: 'funcionário desligado', cadastro: 'cadastro incompleto' };
        add('bad', `${l.length} falha${l.length === 1 ? '' : 's'} no Portal em 7 dias`, Object.entries(m).map(([k, v]) => `${v} de ${nm[k] || k}`).join(', ') + (m.regras ? '. Gravação recusada costuma ser cadastro do funcionário ou licença: confira antes de pedir reset.' : '.'), [['guia:portal', 'Abrir o guia']]); }
      else add('ok', 'Nenhuma falha do Portal em 7 dias', ''); }
    if (d.erros == null) add('warn', 'Não foi possível ler os erros de tela', '');
    else { const l = d.erros.filter(x => !x.resolvido), n = l.reduce((a, x) => a + (+x.n || 1), 0);
      if (n) { const sis = [...new Set(l.map(x => x.sistema).filter(Boolean))], portal = /portal/i.test(sis.join(' '));
        add('warn', `${n} erro${n === 1 ? '' : 's'} de tela em 14 dias`, `${sis.join(', ') || 'Sistema'}: ${String(l[0].msg || '').slice(0, 90)}. Resetar costuma resolver erro de versão antiga.`, [[portal ? 'pedir:resetportal' : 'pedir:resetrh', portal ? 'Pedir reset do Portal' : 'Pedir reset do RH'], ['erros', 'Ver os erros']]); }
      else add('ok', 'Nenhum erro de tela em 14 dias', ''); }
    const r = raw.resetSistema || {}; if (r.rh || r.portal) add('ok', 'Último reset do sistema', [r.rh ? 'RH ' + fdh(r.rh) : '', r.portal ? 'Portal ' + fdh(r.portal) : ''].filter(Boolean).join(' · '));
    /* 6. atendimento */
    const ch = chamadosDe(t), abertos = ch.filter(x => !['concluido', 'cancelado'].includes(x.status)), c30 = ch.filter(x => (tsMs(x.criadoEm) || 0) > Date.now() - 30 * 864e5).length;
    if (abertos.length) add('warn', `${abertos.length} chamado${abertos.length === 1 ? '' : 's'} em aberto`, abertos.slice(0, 3).map(x => `Protocolo ${x.protocolo}`).join(', '), abertos.slice(0, 2).map(x => ['sup:' + x.protocolo, 'Abrir ' + x.protocolo]));
    if (c30 >= 3) add('warn', `${c30} chamados em 30 dias`, 'Cliente chamando muito: vale ligar e entender o que está difícil.');
    else if (!abertos.length) add('ok', `${c30} chamado${c30 === 1 ? '' : 's'} em 30 dias`, '');
    const cv = conversasDe(t).filter(c => c.coluna !== 'fim'); if (cv.length) add('warn', `${cv.length} conversa${cv.length === 1 ? '' : 's'} no WhatsApp em andamento`, cv.slice(0, 2).map(c => `${c.nome || telFmt(c.numero)}: ${String(c.ultimaMsg || '').slice(0, 60)}`).join(' · '));
    const pp = pedidosDe(t).filter(x => x.status === 'pendente'); if (pp.length) add('warn', `${pp.length} pedido${pp.length === 1 ? '' : 's'} seu${pp.length === 1 ? '' : 's'} esperando a proprietária`, pp.map(x => ok(() => PE_ACOES[x.acao]) || x.acao).join(', '));
    return L;
  }
  function resumoTexto(t, L) {
    const s = ok(() => situacao(t)) || {};
    return [`Diagnóstico de ${t.nome} (${fdh(Date.now())})`, `Situação: ${s.rot || '—'} · Plano ${plNome(t.plano)} · válido até ${fd(t.expira)}`,
      ...L.filter(x => x[0] !== 'ok').map(x => `- ${x[1]}${x[2] ? ': ' + String(x[2]).replace(/<[^>]+>/g, '') : ''}`), `Feito por ${meuNome() || '—'}`].join('\n');
  }

  /* ---------------- escolher a empresa ---------------- */
  function seletorEmpresa(id, valor) {
    return `<div class="sol-esc"><span class="sol-ei">${SV(IC.busca)}</span><input class="inp" id="${id}" autocomplete="off" placeholder="Nome, CNPJ, e-mail, telefone ou código da empresa" value="${E(valor || '')}" aria-label="Procurar empresa"><div class="sol-lst" id="${id}-l" role="listbox" hidden></div></div>`;
  }
  function achaEmpresas(q) {
    const n = norm(q), dg = String(q || '').replace(/\D/g, ''); if (n.length < 2) return [];
    return tenants().filter(t => norm(t.nome).includes(n) || norm(t.email).includes(n) || t.id.toLowerCase() === n || (dg.length >= 4 && (String(t.cnpj || '').replace(/\D/g, '').includes(dg) || String(t.telefone || '').replace(/\D/g, '').includes(dg)))).slice(0, 8);
  }
  function ligarSeletor(raiz, id, escolher) {
    const inp = raiz.querySelector('#' + id), lst = raiz.querySelector('#' + id + '-l'); if (!inp || !lst) return;
    let res = [], sel = -1;
    const pinta = () => { res = achaEmpresas(inp.value); sel = res.length ? 0 : -1; lst.hidden = !inp.value.trim();
      lst.innerHTML = res.length ? res.map((t, i) => { const s = ok(() => situacao(t)) || {}; return `<button type="button" role="option" class="sol-op${i === sel ? ' on' : ''}" data-i="${i}"><b>${E(t.nome)}</b><span>${E(plNome(t.plano))} · <i class="sol-d ${s.cls || ''}"></i>${E(s.rot || '')}</span></button>`; }).join('') : `<div class="sol-vz">Nenhuma empresa encontrada.</div>`;
      lst.querySelectorAll('[data-i]').forEach(b => b.onmousedown = e => { e.preventDefault(); lst.hidden = true; escolher(res[+b.dataset.i]); }); };
    inp.addEventListener('input', pinta);
    inp.addEventListener('keydown', e => { if (lst.hidden || !res.length) return; if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + res.length) % res.length; lst.querySelectorAll('.sol-op').forEach((b, i) => b.classList.toggle('on', i === sel)); } if (e.key === 'Enter' && sel >= 0) { e.preventDefault(); lst.hidden = true; escolher(res[sel]); } if (e.key === 'Escape') { lst.hidden = true; e.stopPropagation(); } });
    inp.addEventListener('blur', () => setTimeout(() => { lst.hidden = true; }, 120));
  }
  function pedirEmpresa(titulo, depois) {
    modal(titulo, `<p class="hint" style="margin-top:0">De qual empresa é o cliente?</p>${seletorEmpresa('sol-pe')}`, { size: 'lg', foot: '<button class="btn sec" data-close>Cancelar</button>', onMount: m => { m.classList.add('sol-md'); ligarSeletor(m, 'sol-pe', t => depois(t)); } });
  }
  const comEmpresa = (t, titulo, f) => t ? f(t) : pedirEmpresa(titulo, f);

  /* ---------------- janela: Diagnóstico da empresa ---------------- */
  const NIVEL_IC = { ok: IC.ok, warn: IC.info, bad: IC.alerta };
  async function abrirDiagnostico(t, forcar) {
    if (!t) return pedirEmpresa('Diagnóstico da empresa', abrirDiagnostico);
    SOL.t = t.id;
    modal(`Diagnóstico · ${t.nome}`, `<div class="sol-carr">${SV(IC.diag)} Conferindo licença, pagamento, falhas e atendimentos…</div>`, { size: 'lg', foot: '<button class="btn sec" data-close>Fechar</button>', onMount: m => m.classList.add('sol-md') });
    const d = await dadosEmpresa(t, forcar), m = D.querySelector('#modal-root .modal.sol-md'); if (!m || !m.isConnected) return;
    const L = diagnostico(t, d), ruim = L.filter(x => x[0] === 'bad').length, at = L.filter(x => x[0] === 'warn').length, s = ok(() => situacao(t)) || {};
    const cab = `<div class="sol-dh ${ruim ? 'bad' : at ? 'warn' : 'ok'}"><span class="sol-dhi">${SV(ruim ? IC.alerta : at ? IC.info : IC.ok, 22)}</span><div><b>${ruim ? `${ruim} problema${ruim === 1 ? '' : 's'} para resolver` : at ? `${at} ponto${at === 1 ? '' : 's'} de atenção` : 'Tudo certo com esta empresa'}</b><span>${E(plNome(t.plano))} · ${E(s.rot || '')} · conferido agora</span></div></div>`;
    const ficha = `<div class="sol-kv"><span>Código</span><b>${E(t.id)}</b><span>E-mail do dono</span><b>${E(t.email || '—')}</b><span>WhatsApp</span><b>${E(telFmt(t.telefone) || '—')}</b><span>Cliente desde</span><b>${E(fdia(t.criadoEm))}</b></div>`;
    const lista = `<ul class="sol-dl">${L.map(([n, tit, det, ac]) => `<li class="${n}"><span class="sol-dli">${SV(NIVEL_IC[n], 16)}</span><div><b>${E(tit)}</b>${det ? `<p>${E(det)}</p>` : ''}${ac.length ? `<div class="sol-dla">${ac.map(([a, r]) => `<button type="button" class="btn ghost sm" data-sa="${E(a)}">${E(r)}</button>`).join('')}</div>` : ''}</div></li>`).join('')}</ul>`;
    m.querySelector('.modal-b').innerHTML = cab + ficha + lista + `<p class="hint" style="margin:12px 0 0">Só leitura: o diagnóstico não muda nada na empresa. Bloquear, liberar prazo, renovar e trocar o plano são pedidos à proprietária.</p>`;
    m.querySelector('.modal-f').innerHTML = `${voltaBtn() || '<button class="btn sec" data-close>Fechar</button>'}<button class="btn sec" id="sol-dr">${SV(IC.reset)}Conferir de novo</button><button class="btn sec" id="sol-dt">${SV(IC.tempo)}Linha do tempo</button><button class="btn" id="sol-dc">${SV(IC.copiar)}Copiar resumo</button>`;
    ligaVolta(m); m.querySelector('#sol-dr').onclick = () => abrirDiagnostico(t, true);
    m.querySelector('#sol-dt').onclick = () => abrirLinhaTempo(t);
    m.querySelector('#sol-dc').onclick = () => copiar(resumoTexto(t, L), 'Resumo copiado. Cole no chamado ou no pedido à proprietária.');
    m.querySelectorAll('[data-sa]').forEach(b => b.onclick = () => acao(b.dataset.sa, t));
  }
  function acao(a, t) {
    if (a.startsWith('pedir:')) return pedirAdm(t, a.slice(6));
    if (a.startsWith('guia:')) return abrirGuia(a.slice(5), t);
    if (a.startsWith('sup:')) { closeModal(true); return ok(() => supChat(a.slice(4))); }
    if (a === 'falha') return copiar(msgFalha(sistemaAgora()), 'Mensagem de falha copiada. Cole no chat do cliente.');
    if (a === 'copiar:fin') return copiar(`Financeiro: ${t.nome} (código ${t.id}) está com cobrança em aberto e falou com o suporte. Pode conferir e falar com o cliente? WhatsApp ${telFmt(t.telefone) || '—'}.`, 'Recado copiado. Mande no Chat interno ou no WhatsApp do Financeiro.');
    if (a === 'erros') return abrirErros(t);
    if (a === 'senha') return abrirSenha(t);
  }
  function pedirAdm(t, acao0) {
    if (typeof pedirAoAdm !== 'function') return toast('Pedidos à proprietária não estão disponíveis agora.', true);
    pedirAoAdm(t, acao0);
    const m = D.querySelector('#modal-root .modal'), tx = m && m.querySelector('#pe-m');
    const sug = { resetrh: 'O cliente está com erro de tela ou versão antiga no sistema do RH. Já pedi para atualizar a página (Ctrl+Shift+R) e não resolveu.', resetportal: 'Funcionários com erro ou versão antiga no Portal do Colaborador. Já pedi para fechar e abrir o app e não resolveu.', liberar5: 'Cliente informou o pagamento e pediu para liberar enquanto o Financeiro confere.', reativar: '' }[acao0];
    if (tx && sug && !tx.value) tx.value = sug;
  }

  /* ---------------- janela: Guia por problema ---------------- */
  const GUIAS = [
    { id: 'login', ic: IC.entrar, t: 'Não consegue entrar no RH', area: 'Suporte',
      perg: ['Qual e-mail a pessoa está usando para entrar?', 'Qual mensagem aparece na tela? Peça um print.', 'É o dono da empresa ou outro usuário do RH?'],
      passos: ['Confira no diagnóstico se a empresa está ativa e sem bloqueio.', 'Compare o e-mail com o e-mail do dono na ficha (pode ter sido criada com outro e-mail).', '"E-mail ou senha incorretos": mande o link para trocar a senha (botão abaixo) ou peça para usar "Esqueceu sua senha?".', 'Código de duas etapas que não chega: peça para olhar o spam e esperar 1 minuto antes de pedir outro.', 'Tela branca ou travada: peça Ctrl+Shift+R no computador ou para fechar e abrir o app no celular.', 'Outro usuário do RH sem acesso: quem libera é o administrador da empresa em Configurações > Usuários.'],
      msg: 'Olá, {nome}! Vamos resolver o seu acesso. Na tela de entrada, toque em "Esqueceu sua senha?" e digite o e-mail {email}. O link chega em alguns minutos (confira também o spam). Se preferir, posso enviar o link para o seu e-mail agora.',
      adiante: 'Empresa bloqueada ou vencida: Financeiro. E-mail errado no cadastro da empresa: peça à proprietária (Corrigir dados).', acoes: [['senha', 'Enviar link para trocar a senha'], ['diag', 'Ver o diagnóstico']] },
    { id: 'portal', ic: IC.pessoa, t: 'Funcionário não entra no Portal', area: 'Suporte',
      perg: ['Qual o nome e o CPF do funcionário?', 'O que aparece na tela? Peça um print.', 'Ele já entrou alguma vez ou é o primeiro acesso?'],
      passos: ['Confira o código da empresa: é {codigo} (também aparece embaixo da logo do menu do RH).', '"Este CPF não tem acesso liberado": o RH da empresa libera em Portal do Colaborador.', 'Esqueceu a senha: o funcionário não troca sozinho; o RH gera uma nova senha no Portal do Colaborador e manda pelo WhatsApp dele.', 'Funcionário desligado não entra, e isso é o esperado.', 'Empresa bloqueada por atraso: no Portal só o ponto continua.', 'Versão antiga ou erro de tela: peça para fechar e abrir o app. Se continuar, peça o reset do Portal.'],
      msg: 'Olá, {nome}! Para o funcionário entrar no Portal, ele usa o código da empresa {codigo}, o CPF e a senha que o RH liberou. Se aparecer "CPF sem acesso liberado", é só liberar em Comunicação > Portal do Colaborador e gerar a senha. Posso te ajudar a fazer agora?',
      adiante: 'Muitas falhas de gravação no Portal ou erro que não some com o reset: proprietária.', acoes: [['diag', 'Ver o diagnóstico'], ['pedir:resetportal', 'Pedir reset do Portal']] },
    { id: 'ponto', ic: IC.rosto, t: 'Ponto pelo rosto não registra', area: 'Suporte', parte: /rosto|ponto|\bia\b/,
      perg: ['É no app NEXUM Ponto, no Portal ou no celular da loja?', 'Aparece alguma mensagem? Peça um print.', 'Acontece com todos os funcionários ou com um só?'],
      passos: ['Confira se o Ponto pelo rosto está funcionando na situação do sistema.', 'Peça para liberar a câmera e a localização no celular.', 'Confira se a pessoa está dentro do raio da loja (Configurações > Lojas no RH).', 'O rosto precisa estar cadastrado e aprovado em Ponto Biométrico IA > Biometria.', 'Sem internet o app guarda a batida e envia quando a conexão voltar: peça para não bater de novo.', 'Se for com todos ao mesmo tempo, provavelmente é falha geral: use a mensagem de falha.'],
      msg: 'Olá, {nome}! Vamos conferir o ponto: no celular do funcionário, libere a câmera e a localização para o app, e confira se ele está dentro do raio da loja. O rosto também precisa estar aprovado em Ponto Biométrico IA > Biometria. Se mesmo assim não registrar, me mande um print da mensagem.',
      adiante: 'Ponto não registra para todos ao mesmo tempo: avise a proprietária (pode ser o servidor ou a IA do rosto).', acoes: [['diag', 'Ver o diagnóstico'], ['falha', 'Copiar mensagem de falha']] },
    { id: 'bloqueado', ic: IC.cadeado, t: 'Sistema bloqueado ou só para consulta', area: 'Financeiro',
      perg: ['O que aparece na tela?', 'O cliente já pagou? Tem o comprovante?'],
      passos: ['Veja no diagnóstico se é licença vencida, mensalidade em atraso ou bloqueio feito pela proprietária.', 'Com {dias} dias de atraso o RH bloqueia; o ponto, o suporte e o pagamento continuam funcionando.', 'Nenhum dado é perdido no bloqueio: tudo volta quando o pagamento é confirmado.', 'Pagou: peça o comprovante e passe ao Financeiro. Se for urgente, peça "Liberar mais 5 dias" à proprietária.', 'Bloqueio feito pela proprietária: só ela desbloqueia. Não prometa prazo.'],
      msg: 'Olá, {nome}! O sistema ficou só para consulta porque a mensalidade está em aberto. Nenhum dado foi perdido e o ponto continua funcionando. Assim que o pagamento for confirmado, tudo volta ao normal. Se você já pagou, me manda o comprovante que eu passo para o Financeiro agora.',
      adiante: 'Pagamento, boleto e segunda via: Financeiro. Liberação de prazo: proprietária.', acoes: [['diag', 'Ver o diagnóstico'], ['pedir:liberar5', 'Pedir mais 5 dias']] },
    { id: 'pagamento', ic: IC.dinheiro, t: 'Pagou e não liberou', area: 'Financeiro',
      perg: ['Quando e como pagou (Pix, boleto ou cartão)?', 'Pode mandar o comprovante?'],
      passos: ['Confira no diagnóstico a data do último pagamento ou liberação.', 'Pix e cartão costumam confirmar em minutos; boleto pode levar até 3 dias úteis.', 'Peça o comprovante e passe ao Financeiro com o protocolo.', 'Depois de confirmado, peça para o cliente atualizar a página.'],
      msg: 'Olá, {nome}! Agradeço o aviso. Pode me mandar o comprovante do pagamento? Vou passar agora para o Financeiro conferir e te aviso assim que a licença for liberada.',
      adiante: 'Quem confirma pagamento e renova é o Financeiro ou a proprietária. Não confirme pagamento sem ver no banco.', acoes: [['diag', 'Ver o diagnóstico'], ['copiar:fin', 'Copiar recado ao Financeiro']] },
    { id: 'lento', ic: IC.lento, t: 'Sistema lento ou com erro na tela', area: 'Suporte',
      perg: ['Em qual tela acontece?', 'Qual mensagem aparece? Peça um print.', 'Acontece no computador, no celular ou nos dois?'],
      passos: ['Confira a situação do sistema: se há falha, use a mensagem de falha geral.', 'Peça Ctrl+Shift+R no computador ou para fechar e abrir o app no celular.', 'Peça para testar em outro navegador (Chrome atualizado).', 'Veja no diagnóstico se há erros de tela desta empresa.', 'Se o erro continuar, peça o reset do sistema à proprietária (não apaga nada).'],
      msg: 'Olá, {nome}! Vamos resolver. Faça um teste: aperte Ctrl+Shift+R no computador (ou feche e abra o aplicativo no celular) para carregar a versão mais nova, e tente de novo. Se continuar, me mande um print da tela.',
      adiante: 'Erro que volta depois do reset ou que acontece com vários clientes: proprietária, com o print e o resumo do diagnóstico.', acoes: [['diag', 'Ver o diagnóstico'], ['pedir:resetrh', 'Pedir reset do RH']] },
    { id: 'whats', ic: IC.wa, t: 'Avisos pelo WhatsApp não chegam', area: 'Suporte', parte: /whats/,
      perg: ['Qual aviso não chegou e para quem?', 'O número do funcionário está com DDD no cadastro?'],
      passos: ['Confira se os Avisos pelo WhatsApp estão funcionando na situação do sistema.', 'O número precisa estar com DDD no cadastro do funcionário.', 'Se os avisos estão fora para todos, é falha geral: use a mensagem de falha e avise a proprietária.', 'Enquanto isso, o funcionário vê tudo pelo Portal.'],
      msg: 'Olá, {nome}! Os avisos pelo WhatsApp estão com instabilidade e a nossa equipe já está cuidando disso. Enquanto isso, os funcionários veem holerites, recados e o ponto normalmente pelo Portal do Colaborador.',
      adiante: 'Programa de WhatsApp fora do ar: proprietária.', acoes: [['diag', 'Ver o diagnóstico'], ['falha', 'Copiar mensagem de falha']] },
    { id: 'folha', ic: IC.folha, t: 'Folha ou holerite com valor diferente', area: 'Suporte',
      perg: ['Qual o mês e qual funcionário?', 'Qual valor aparece e qual o cliente esperava?', 'Pode mandar um print do holerite?'],
      passos: ['Confira se o ponto do mês foi importado em Financeiro > Folha mensal > Importar do ponto.', 'Confira a escala e o salário do funcionário no cadastro.', 'Faltas, atrasos e abonos mudam o valor: veja o Cartão Ponto do mês.', 'Se a folha já foi fechada, o RH precisa reabrir para corrigir.', 'Se a conta parecer errada mesmo com tudo certo, junte os prints e passe à proprietária.'],
      msg: 'Olá, {nome}! Vou conferir com você. Me confirma o mês, o nome do funcionário e um print do holerite? Enquanto isso, veja se o ponto do mês foi importado em Financeiro > Folha mensal > Importar do ponto.',
      adiante: 'Cálculo que parece errado com o cadastro e o ponto certos: proprietária, com os prints.', acoes: [['diag', 'Ver o diagnóstico']] },
    { id: 'recrut', ic: IC.vaga, t: 'Recrutamento: acesso ou vaga', area: 'Suporte',
      perg: ['É o recrutador da empresa ou um candidato?', 'Qual mensagem aparece?'],
      passos: ['O acesso ao Recrutamento é separado do RH: recrutamento.nexumdp.com.br com o e-mail cadastrado para a empresa.', 'Veja no diagnóstico se a empresa tem o Recrutamento contratado.', 'Vaga nova: Vagas > Nova vaga, depois "Link da vaga" para divulgar.', 'Candidato com dúvida: ele usa o link da vaga; uma candidatura em andamento por vez.'],
      msg: 'Olá, {nome}! O Recrutamento tem acesso próprio: entre em recrutamento.nexumdp.com.br com o e-mail e a senha cadastrados para a sua empresa. Se esqueceu a senha, use "Esqueceu sua senha?" na tela de entrada.',
      adiante: 'Contratar o Recrutamento: Comercial. Seleção terceirizada: equipe de Seleção.', acoes: [['diag', 'Ver o diagnóstico']] },
    { id: 'cancelar', ic: IC.sair, t: 'Cliente quer cancelar', area: 'Comercial',
      perg: ['Qual o motivo?', 'Tem algo que a gente possa resolver agora?'],
      passos: ['Escute o motivo e ofereça ajuda (treinamento, ajuste, falar com o Comercial).', 'Veja no diagnóstico se a empresa está no Plano Fidelidade: não prometa nada sobre multa ou devolução.', 'Se ele mantiver, registre o motivo e peça à proprietária pelo pedido "Outro pedido".', 'Lembre que ele pode baixar o backup dos dados em Ferramentas > Backup.'],
      msg: 'Olá, {nome}! Sinto muito que esteja pensando em cancelar. Pode me contar o que não está funcionando para você? Muitas vezes a gente resolve com um ajuste ou um treinamento rápido.',
      adiante: 'Cancelamento, multa e devolução: proprietária. Nunca cancele nem prometa valores.', acoes: [['diag', 'Ver o diagnóstico'], ['pedir:outro', 'Pedir à proprietária']] },
    { id: 'permissao', ic: IC.escudo, t: 'Erro "Sem permissão" ao salvar', area: 'Suporte',
      perg: ['Em qual tela e qual ação?', 'Qual usuário (RH, gestor, leitura)?'],
      passos: ['Usuário de leitura ou gestor não salva tudo: o administrador da empresa muda o papel em Configurações > Usuários.', 'Empresa vencida ou bloqueada também recusa gravação: veja no diagnóstico.', 'Funcionário desligado não grava no Portal.', 'Se o administrador da empresa também recebe "Sem permissão", passe à proprietária com o print.'],
      msg: 'Olá, {nome}! Esse aviso aparece quando o seu usuário não tem permissão para essa ação. Quem pode liberar é o administrador da empresa, em Configurações > Usuários. Se você já é administrador, me manda um print que eu verifico.',
      adiante: 'Administrador da empresa recebendo "Sem permissão": proprietária.', acoes: [['diag', 'Ver o diagnóstico']] }
  ];
  const RESULTADOS = [['resolvido', 'Resolvido'], ['cliente', 'Aguardando o cliente'], ['financeiro', 'Passado ao Financeiro'], ['comercial', 'Passado ao Comercial'], ['proprietaria', 'Passado à proprietária'], ['naoresolvido', 'Não resolvido']];
  function preencher(txt, t, nome) {
    return String(txt || '').replace(/\{nome\}/g, primeiro(nome) || 'tudo bem').replace(/\{email\}/g, (t && t.email) || 'cadastrado').replace(/\{codigo\}/g, (t && t.id) || '(código da empresa)').replace(/\{dias\}/g, diasBloq());
  }
  async function abrirGuia(id, t, ctx) {
    const g = GUIAS.find(x => x.id === id); if (!g) return;
    ctx = ctx || SOL.ctx || {}; if (t) SOL.t = t.id;
    await lerSistema();
    const nome = ctx.nome || (t && (ok(() => (chamadosDe(t)[0] || {}).nome) || '')) || '';
    const fp = g.parte ? partesFora(g.parte) : [], sa = sistemaAgora(), s = t ? ok(() => situacao(t)) : null, at = t ? atrasoDias(t) : 0;
    const alertas = [];
    if (fp.length) alertas.push(['bad', `${fp.join(', ')} com problema na situação do sistema. Pode ser falha geral: use a mensagem de falha.`]);
    else if (sa.n === 'bad') alertas.push(['warn', sa.tit]);
    if (t && (t.bloqueado || t.suspenso || (s && s.k === 'vencido') || at > 0)) alertas.push(['bad', `${t.nome}: ${t.bloqueado ? 'bloqueada pela proprietária' : t.suspenso ? 'em somente leitura' : at > 0 ? `mensalidade em atraso há ${at} dia${at === 1 ? '' : 's'}` : s.rot}. Isso pode ser a causa.`]);
    const guiaHTML = `<div class="sol-gh"><span class="sol-gi">${SV(g.ic, 22)}</span><div><b>${E(g.t)}</b><span>Quem resolve: ${E(g.area)}${t ? ' · ' + E(t.nome) : ''}</span></div>${t ? '' : '<button type="button" class="btn ghost sm" id="sol-ge">Escolher empresa</button>'}</div>
      ${alertas.map(([n, x]) => `<div class="sol-al ${n}">${SV(n === 'bad' ? IC.alerta : IC.info, 16)}<span>${E(x)}</span></div>`).join('')}
      <h4 class="sol-h4">1. Pergunte ao cliente</h4><ul class="sol-pg">${g.perg.map(x => `<li>${E(x)}</li>`).join('')}</ul>
      <h4 class="sol-h4">2. Siga os passos <span class="hint" id="sol-gn">0 de ${g.passos.length}</span></h4><ol class="sol-ps">${g.passos.map((x, i) => `<li><label><input type="checkbox" data-gp="${i}"><span>${E(preencher(x, t, nome))}</span></label></li>`).join('')}</ol>
      <h4 class="sol-h4">3. Mensagem pronta</h4><div class="fld" style="margin:0 0 6px"><label for="sol-gnm">Nome do cliente</label><input class="inp" id="sol-gnm" value="${E(nome)}" placeholder="Para trocar {nome} na mensagem"></div>
      <textarea class="inp" id="sol-gm" rows="4">${E(preencher(g.msg, t, nome))}</textarea><div class="sol-ga"><button type="button" class="btn sec sm" id="sol-gc">${SV(IC.copiar, 15)}Copiar mensagem</button>${g.acoes.map(([a, r]) => `<button type="button" class="btn ghost sm" data-ga="${E(a)}">${E(r)}</button>`).join('')}</div>
      <h4 class="sol-h4">4. Quando passar adiante</h4><p class="sol-ad">${E(g.adiante)}</p>
      <h4 class="sol-h4">5. Registrar o atendimento</h4><div class="sol-rg"><select class="inp" id="sol-gr" aria-label="Resultado">${RESULTADOS.map(([k, r]) => `<option value="${k}">${E(r)}</option>`).join('')}</select><input class="inp" id="sol-go" maxlength="160" placeholder="O que foi feito (opcional)" aria-label="O que foi feito"></div>`;
    modal(`Guia · ${g.t}`, guiaHTML, { size: 'lg', foot: `${voltaBtn()}<button class="btn sec" id="sol-gv">${SV(IC.voltar)}Outros problemas</button><button class="btn sec" id="sol-gcr">${SV(IC.copiar)}Copiar resumo</button><button class="btn" id="sol-gs">${SV(IC.ok)}Registrar</button>`, onMount: m => {
      m.classList.add('sol-md'); ligaVolta(m);
      const conta = () => { const n = m.querySelectorAll('[data-gp]:checked').length; m.querySelector('#sol-gn').textContent = `${n} de ${g.passos.length}`; };
      m.querySelectorAll('[data-gp]').forEach(c => c.onchange = conta);
      const nm = m.querySelector('#sol-gnm'), ta = m.querySelector('#sol-gm');
      nm.oninput = () => { ta.value = preencher(g.msg, t, nm.value); };
      m.querySelector('#sol-gc').onclick = () => copiar(ta.value, 'Mensagem copiada. Cole no chat do cliente.');
      m.querySelectorAll('[data-ga]').forEach(b => b.onclick = () => { const a = b.dataset.ga; if (a === 'diag') return comEmpresa(t, 'Diagnóstico da empresa', abrirDiagnostico); if (a === 'senha') return comEmpresa(t, 'Link para trocar a senha', abrirSenha); if (a === 'falha' || a === 'copiar:fin') return t || a === 'falha' ? acao(a, t) : pedirEmpresa('Recado ao Financeiro', x => acao(a, x)); if (a.startsWith('pedir:')) return comEmpresa(t, 'Pedido à proprietária', x => pedirAdm(x, a.slice(6))); });
      const ge = m.querySelector('#sol-ge'); if (ge) ge.onclick = () => pedirEmpresa('Guia · ' + g.t, x => abrirGuia(id, x, { nome: nm.value }));
      m.querySelector('#sol-gv').onclick = () => abrirGuias(t);
      const resumo = () => { const feitos = [...m.querySelectorAll('[data-gp]')].filter(c => c.checked).map(c => g.passos[+c.dataset.gp]); const r = RESULTADOS.find(x => x[0] === m.querySelector('#sol-gr').value)[1], o = m.querySelector('#sol-go').value.trim();
        return [`Atendimento: ${g.t}${t ? ' · ' + t.nome + ' (código ' + t.id + ')' : ''}`, nm.value ? `Cliente: ${nm.value}` : '', ctx.prot ? `Protocolo: ${ctx.prot}` : '', feitos.length ? 'Conferido:\n' + feitos.map(x => '- ' + preencher(x, t, nm.value)).join('\n') : '', `Resultado: ${r}${o ? ' · ' + o : ''}`, `Por ${meuNome() || '—'} em ${fdh(Date.now())}`].filter(Boolean).join('\n'); };
      m.querySelector('#sol-gcr').onclick = () => copiar(resumo(), 'Resumo copiado.');
      m.querySelector('#sol-gs').onclick = () => { const r = RESULTADOS.find(x => x[0] === m.querySelector('#sol-gr').value)[1], o = m.querySelector('#sol-go').value.trim();
        log('solucao', `${g.t}${t ? ' · ' + t.nome : ''}${ctx.prot ? ' · protocolo ' + ctx.prot : ''} · ${r}${o ? ': ' + o : ''}`); toast('Atendimento registrado. A proprietária vê no histórico da equipe.'); closeModal(true); };
    } });
  }
  function abrirGuias(t, ctx) {
    if (ctx) SOL.ctx = ctx;
    modal('Qual é o problema?', `<p class="hint" style="margin-top:0">Escolha o que o cliente está vivendo. O guia mostra o que perguntar, os passos, a mensagem pronta e quando passar adiante.${t ? ' Empresa: <b>' + E(t.nome) + '</b>.' : ''}</p><div class="sol-gg">${GUIAS.map(g => `<button type="button" class="sol-gc" data-g="${g.id}"><span class="sol-gi">${SV(g.ic, 20)}</span><b>${E(g.t)}</b><small>${E(g.area)}</small></button>`).join('')}</div>`,
      { size: 'lg', foot: voltaBtn() || '<button class="btn sec" data-close>Fechar</button>', onMount: m => { m.classList.add('sol-md'); ligaVolta(m); m.querySelectorAll('[data-g]').forEach(b => b.onclick = () => abrirGuia(b.dataset.g, t, ctx)); } });
  }

  /* ---------------- janela: Linha do tempo do cliente ---------------- */
  const TIPOS = { sup: ['Suporte', IC.proto], wa: ['WhatsApp', IC.wa], pag: ['Pagamento', IC.dinheiro], sis: ['Sistema', IC.reset], ped: ['Pedidos', IC.pedir], erro: ['Erros', IC.erro], conta: ['Conta', IC.predio] };
  async function abrirLinhaTempo(t) {
    if (!t) return pedirEmpresa('Linha do tempo do cliente', abrirLinhaTempo);
    SOL.t = t.id;
    modal(`Linha do tempo · ${t.nome}`, `<div class="sol-carr">${SV(IC.tempo)} Juntando chamados, conversas e acontecimentos…</div>`, { size: 'lg', foot: '<button class="btn sec" data-close>Fechar</button>', onMount: m => m.classList.add('sol-md') });
    const d = await dadosEmpresa(t), m = D.querySelector('#modal-root .modal.sol-md'); if (!m) return;
    const ev = [], add = (tipo, em, tit, det, abrir) => { const ms = tsMs(em); if (ms) ev.push({ tipo, ms, tit, det: det || '', abrir }); };
    const raw = d.raw || {};
    add('conta', raw.criadoEm || t.criadoEm, 'Empresa cadastrada', `Plano ${plNome(t.plano)}${raw.origem ? ' · origem: ' + raw.origem : ''}`);
    if (raw.fidelidade && raw.fidelidade.inicio) add('conta', raw.fidelidade.inicio, 'Entrou no Plano Fidelidade', raw.fidelidade.fim ? 'Até ' + fdia(raw.fidelidade.fim) : '');
    if (raw.planoAlterado && raw.planoAlterado.em) add('conta', raw.planoAlterado.em, `Plano trocado para ${plNome(raw.planoAlterado.para)}`, raw.planoAlterado.por || raw.planoAlterado.porEmail || '');
    if (raw.bloqueadoEm) add('sis', raw.bloqueadoEm, 'Empresa bloqueada', raw.bloqueioMotivo || '');
    if (raw.desbloqueadoEm) add('sis', raw.desbloqueadoEm, 'Empresa desbloqueada', raw.desbloqueadoPor || '');
    const r = raw.resetSistema || {}; if (r.rh) add('sis', r.rh, 'Reset do sistema do RH', r.rhPor || ''); if (r.portal) add('sis', r.portal, 'Reset do Portal do Colaborador', r.portalPor || '');
    if (t.pagoEm) add('pag', t.pagoEm, 'Pagamento ou liberação registrada', '');
    const ca = raw.cobrancaAberta; if (ca && ca.vencimento) add('pag', ca.vencimento + 'T12:00:00', `Vencimento da cobrança de ${brl(ca.valor)}`, 'Em aberto');
    if (t.expiraDate) add('conta', t.expiraDate, (t.expiraDate.getTime ? t.expiraDate.getTime() : 0) > Date.now() ? 'Licença vence' : 'Licença venceu', plNome(t.plano));
    chamadosDe(t).forEach(x => { add('sup', x.criadoEm, `Chamado ${x.protocolo} aberto`, `${x.nome || ''}${x.msgs && x.msgs[0] ? ': ' + String(x.msgs[0].t || '').slice(0, 90) : ''}`, 'sup:' + x.protocolo); if (['concluido', 'cancelado'].includes(x.status)) add('sup', x.atualizadoEm, `Chamado ${x.protocolo} ${x.status === 'concluido' ? 'concluído' : 'cancelado'}`, x.atendente || '', 'sup:' + x.protocolo); });
    conversasDe(t).forEach(c => { add('wa', c.criadoEm, 'Conversa no WhatsApp', `${c.nome || telFmt(c.numero)}${c.protocolo ? ' · protocolo ' + c.protocolo : ''}`); if (c.ultimaDoCliente) add('wa', c.ultimaDoCliente, 'Última mensagem do cliente no WhatsApp', String(c.ultimaMsg || '').slice(0, 90)); });
    pedidosDe(t).forEach(x => { add('ped', x.em, `Pedido: ${ok(() => PE_ACOES[x.acao]) || x.acao}`, `${x.nome || ''} · ${String(x.motivo || '').slice(0, 80)}`); if (x.respondidoEm) add('ped', x.respondidoEm, `Pedido ${x.status === 'feito' ? 'feito' : 'recusado'}: ${ok(() => PE_ACOES[x.acao]) || x.acao}`, x.resposta || ''); });
    (d.erros || []).forEach(x => add('erro', x.ultimoEm || (x.dia + 'T12:00:00'), `${+x.n || 1} erro${(+x.n || 1) === 1 ? '' : 's'} de tela no ${x.sistema || 'sistema'}`, String(x.msg || '').slice(0, 90) + (x.resolvido ? ' · resolvido' : '')));
    (d.falhas || []).forEach(x => add('erro', x.em, 'Falha de gravação no Portal', ({ regras: 'gravação recusada', licenca: 'licença', desligado: 'funcionário desligado', cadastro: 'cadastro incompleto' })[x.motivo] || x.motivo || ''));
    ev.sort((a, b) => b.ms - a.ms);
    let filtro = 'todos';
    const pinta = () => { const l = ev.filter(e => filtro === 'todos' || e.tipo === filtro).slice(0, 80), corpo = m.querySelector('#sol-tl');
      corpo.innerHTML = l.length ? l.map((e, i) => `<li class="${e.ms > Date.now() ? 'fut' : ''}"><span class="sol-tli">${SV(TIPOS[e.tipo][1], 15)}</span><div><small>${E(fdh(e.ms))} · ${E(TIPOS[e.tipo][0])}</small><b>${E(e.tit)}</b>${e.det ? `<p>${E(e.det)}</p>` : ''}${e.abrir ? `<button type="button" class="btn ghost sm" data-tla="${i}">Abrir</button>` : ''}</div></li>`).join('') : '<li class="vz">Nada registrado neste filtro.</li>';
      corpo.querySelectorAll('[data-tla]').forEach(b => b.onclick = () => acao(l[+b.dataset.tla].abrir, t)); };
    const usados = Object.keys(TIPOS).filter(k => ev.some(e => e.tipo === k));
    m.querySelector('.modal-b').innerHTML = `<div class="sol-tf" role="tablist">${[['todos', 'Tudo', ev.length], ...usados.map(k => [k, TIPOS[k][0], ev.filter(e => e.tipo === k).length])].map(([k, r, n]) => `<button type="button" role="tab" class="${k === 'todos' ? 'on' : ''}" data-tf="${k}">${E(r)} <span>${n}</span></button>`).join('')}</div><ol class="sol-tl" id="sol-tl"></ol>`;
    m.querySelector('.modal-f').innerHTML = `${voltaBtn() || '<button class="btn sec" data-close>Fechar</button>'}<button class="btn" id="sol-td">${SV(IC.diag)}Diagnóstico</button>`;
    ligaVolta(m); m.querySelector('#sol-td').onclick = () => abrirDiagnostico(t);
    m.querySelectorAll('[data-tf]').forEach(b => b.onclick = () => { filtro = b.dataset.tf; m.querySelectorAll('[data-tf]').forEach(x => x.classList.toggle('on', x === b)); pinta(); });
    pinta();
  }

  /* ---------------- janela: link para trocar a senha ---------------- */
  function abrirSenha(t) {
    if (!t) return pedirEmpresa('Link para trocar a senha', abrirSenha);
    modal(`Link para trocar a senha · ${t.nome}`, `<p class="hint" style="margin-top:0">O próprio sistema manda ao e-mail um link para a pessoa criar uma senha nova. Você não vê nem escolhe a senha, e nada muda até a pessoa abrir o link.</p>
      <div class="fld"><label for="sol-se">E-mail de quem vai receber</label><input class="inp" id="sol-se" type="email" value="${E(t.email || '')}" autocomplete="off"><span class="hint">É o e-mail que a pessoa usa para entrar no NEXUM RH. O do dono da empresa já vem preenchido.</span></div>
      <div class="fld"><label for="sol-sm">Motivo</label><input class="inp" id="sol-sm" maxlength="160" placeholder="Ex.: protocolo 2612230012, esqueceu a senha"></div>
      <label class="sol-ck"><input type="checkbox" id="sol-sc"> Confirmei com a pessoa que este e-mail é dela</label>`,
      { size: 'lg', foot: `<button class="btn sec" data-close>Cancelar</button><button class="btn" id="sol-sok">${SV(IC.chave)}Enviar o link</button>`, onMount: m => { m.classList.add('sol-md');
        m.querySelector('#sol-sok').onclick = async () => {
          const em = m.querySelector('#sol-se').value.trim().toLowerCase(), mot = m.querySelector('#sol-sm').value.trim(), b = m.querySelector('#sol-sok');
          if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) return toast('Confira o e-mail.', true);
          if (mot.length < 5) return toast('Escreva o motivo (fica registrado).', true);
          if (!m.querySelector('#sol-sc').checked) return toast('Confirme com a pessoa que o e-mail é dela antes de enviar.', true);
          b.disabled = true;
          try { await FB.auth.sendPasswordResetEmail(em); log('senha-link', `Link de troca de senha para ${em} · ${t.nome}: ${mot}`); closeModal(true);
            modal('Link enviado', `<p style="margin-top:0">Se <b>${E(em)}</b> tiver acesso ao NEXUM RH, o link chega em alguns minutos.</p><p class="hint">Peça para a pessoa olhar também o spam. O link vale por pouco tempo: se passar, é só enviar de novo.</p>`, { size: 'sm', foot: `<button class="btn sec" id="sol-scp">${SV(IC.copiar, 15)}Copiar aviso ao cliente</button><button class="btn" data-close>Fechar</button>`, onMount: m2 => { m2.querySelector('#sol-scp').onclick = () => copiar(`Pronto! Enviei para ${em} um link para criar uma senha nova. Abra o e-mail (confira também o spam), toque no link e crie a senha. Depois é só entrar normalmente.`, 'Aviso copiado.'); } }); }
          catch (e) { b.disabled = false; toast(/too-many|quota/i.test(e.code || '') ? 'Muitos envios seguidos. Espere alguns minutos.' : /invalid-email/.test(e.code || '') ? 'E-mail inválido.' : 'Não foi possível enviar: ' + (e.code || e.message), true); }
        }; } });
  }

  /* ---------------- janela: erros de tela recentes ---------------- */
  async function abrirErros(t) {
    modal(t ? `Erros de tela · ${t.nome}` : 'Erros de tela recentes', `<div class="sol-carr">${SV(IC.erro)} Carregando…</div>`, { size: 'lg', foot: '<button class="btn sec" data-close>Fechar</button>', onMount: m => m.classList.add('sol-md') });
    let l = [];
    try { const s = await FB.db.collection('errosTela').where('dia', '>=', new Date(Date.now() - 7 * 864e5).toISOString().slice(0, 10)).get(); l = s.docs.map(d => ({ id: d.id, ...d.data() })); }
    catch (e) { const m = D.querySelector('#modal-root .modal.sol-md'); if (m) m.querySelector('.modal-b').innerHTML = `<p class="hint">Não foi possível ler os erros: ${E(e.code || e.message)}</p>`; return; }
    if (t) l = l.filter(x => [x.empresa, ...(x.empresas || [])].some(e => e && (e === t.id || norm(e) === norm(t.nome))));
    const g = {}; l.forEach(x => { const k = x.chave || (x.sistema + '|' + x.msg); const a = g[k] = g[k] || { k, sistema: x.sistema, tela: x.tela, msg: x.msg, n: 0, ids: [], emp: new Set(), ult: 0, res: true }; a.n += +x.n || 1; a.ids.push(x.id); [x.empresa, ...(x.empresas || [])].filter(Boolean).forEach(e => a.emp.add(e)); a.ult = Math.max(a.ult, tsMs(x.ultimoEm) || tsMs(x.dia + 'T12:00:00') || 0); if (!x.resolvido) a.res = false; });
    const gs = Object.values(g).sort((a, b) => (a.res - b.res) || (b.ult - a.ult));
    const m = D.querySelector('#modal-root .modal.sol-md'); if (!m) return;
    const nomeEmp = e => (tPorId(e) || {}).nome || e;
    m.querySelector('.modal-b').innerHTML = `<p class="hint" style="margin-top:0">Erros que apareceram na tela dos clientes nos últimos 7 dias. Erro de versão antiga costuma sumir com Ctrl+Shift+R ou com o reset do sistema. Marque como resolvido só depois de conferir com o cliente.</p>${gs.length ? `<ul class="sol-er">${gs.map((a, i) => `<li class="${a.res ? 'res' : ''}"><div class="sol-erh"><b>${E(a.sistema || 'Sistema')}${a.tela ? ' · ' + E(a.tela) : ''}</b><span class="sol-tag ${a.res ? 'ok' : 'warn'}">${a.res ? 'Resolvido' : a.n + ' vez' + (a.n === 1 ? '' : 'es')}</span></div><code>${E(String(a.msg || '').slice(0, 220))}</code><p class="hint">${E([...a.emp].map(nomeEmp).slice(0, 4).join(', ') || 'Empresa não informada')} · ${E(ha(a.ult))}</p>${a.res ? '' : `<button type="button" class="btn ghost sm" data-erres="${i}">${SV(IC.ok, 14)}Marcar como resolvido</button>`}</li>`).join('')}</ul>` : '<div class="sol-vz2">Nenhum erro de tela nos últimos 7 dias.</div>'}`;
    m.querySelectorAll('[data-erres]').forEach(b => b.onclick = async () => {
      const a = gs[+b.dataset.erres]; const mot = await nxPrompt('O que resolveu? (fica registrado)', 'Cliente atualizou a página e não voltou a acontecer', { titulo: 'Marcar como resolvido', sim: 'Marcar' }); if (mot == null) return;
      if (String(mot).trim().length < 5) return toast('Escreva o que resolveu.', true);
      try { const bt = FB.db.batch(), em = agora(), por = String((FB.auth.currentUser || {}).email || ''); a.ids.forEach(id => bt.update(FB.db.doc(`errosTela/${id}`), { resolvido: true, resolvidoEm: em, resolvidoPor: por })); await bt.commit();
        log('erro-resolvido', `${a.sistema || 'Sistema'}: ${String(a.msg || '').slice(0, 80)} · ${String(mot).trim()}`); toast('Marcado como resolvido.'); abrirErros(t); }
      catch (e) { toast(e.code === 'permission-denied' ? 'Sem permissão para marcar este erro.' : 'Não foi possível salvar: ' + (e.code || e.message), true); }
    });
  }

  /* ---------------- tela: Central de solução ---------------- */
  const SOL = W.EQSOL = { t: null, ctx: null, diagnostico: abrirDiagnostico, guia: abrirGuia, guias: abrirGuias, linhaTempo: abrirLinhaTempo, senha: abrirSenha, erros: abrirErros };
  const FERR = [
    ['diag', IC.diag, 'Diagnóstico da empresa', 'Licença, atraso, falhas e chamados com o que fazer'],
    ['tempo', IC.tempo, 'Linha do tempo do cliente', 'Tudo o que aconteceu com a empresa, em ordem'],
    ['guias', IC.guia, 'Guia por problema', 'Perguntas, passos e mensagem pronta'],
    ['senha', IC.chave, 'Link para trocar a senha', 'O sistema manda ao e-mail da pessoa'],
    ['reset', IC.reset, 'Pedir reset do sistema', 'Limpa a versão antiga sem apagar dados'],
    ['erros', IC.erro, 'Erros de tela recentes', 'O que deu erro na tela dos clientes'],
    ['falha', IC.megafone, 'Mensagem de falha geral', 'Para quando vários clientes chamam'],
    ['pedir', IC.pedir, 'Pedir à proprietária', 'Bloqueio, prazo, plano e dados'],
    ['proto', IC.proto, 'Procurar protocolo', 'Chamados e conversas pelo número']
  ];
  async function vResolver(el) {
    SOL.volta = null; SOL.ctx = null;
    const t = SOL.t ? tPorId(SOL.t) : null, s0 = t ? ok(() => situacao(t)) : null;
    el.innerHTML = `<section class="panel sol-hero"><div class="sol-ht"><span class="sol-hi">${SV(IC.sol, 24)}</span><div><h2>Central de solução</h2><p>Escolha a empresa e o problema: as ferramentas mostram a causa provável, o que dizer ao cliente e quando passar adiante.</p></div></div>
      <div class="sol-hs">${seletorEmpresa('sol-q', '')}${t ? `<div class="sol-sel"><span class="sol-gi">${SV(IC.predio, 18)}</span><div><b>${E(t.nome)}</b><span>${E(plNome(t.plano))} · <i class="sol-d ${s0 && s0.cls || ''}"></i>${E(s0 ? s0.rot : '')}</span></div><button type="button" class="btn ghost sm" id="sol-tx" aria-label="Tirar a empresa escolhida">Trocar</button></div>` : '<p class="hint sol-hint">Nenhuma empresa escolhida. Sem empresa, as ferramentas perguntam antes de abrir.</p>'}</div></section>
      <section class="panel sol-sis" id="sol-sis"><div class="sol-carr">${SV(IC.diag)} Conferindo o sistema…</div></section>
      <section class="panel"><h2 class="sol-t2">Qual é o problema?</h2><div class="sol-gg">${GUIAS.map(g => `<button type="button" class="sol-gc" data-g="${g.id}"><span class="sol-gi">${SV(g.ic, 20)}</span><b>${E(g.t)}</b><small>${E(g.area)}</small></button>`).join('')}</div></section>
      <section class="panel"><h2 class="sol-t2">Ferramentas</h2><div class="sol-fg">${FERR.map(([k, ic, tit, sub]) => `<button type="button" class="sol-fc" data-f="${k}"><span class="sol-fi">${SV(ic, 20)}</span><span><b>${E(tit)}</b><small>${E(sub)}</small></span></button>`).join('')}</div>
      <p class="hint" style="margin:12px 0 0">Tudo o que você faz aqui fica registrado com o seu nome e o motivo. Nada apaga dados do cliente nem muda cobrança: bloqueio, prazo, plano e renovação continuam com a proprietária.</p></section>`;
    ligarSeletor(el, 'sol-q', x => { SOL.t = x.id; go('resolver', true); });
    const tx = el.querySelector('#sol-tx'); if (tx) tx.onclick = () => { SOL.t = null; go('resolver', true); };
    el.querySelectorAll('[data-g]').forEach(b => b.onclick = () => abrirGuia(b.dataset.g, t));
    el.querySelectorAll('[data-f]').forEach(b => b.onclick = () => ferramenta(b.dataset.f, t));
    await lerSistema(true); const box = el.querySelector('#sol-sis'); if (!box || !box.isConnected) return;
    const s = sistemaAgora();
    box.className = 'panel sol-sis ' + s.n;
    box.innerHTML = `<span class="sol-si">${SV(s.n === 'ok' ? IC.ok : IC.alerta, 20)}</span><div><b>${E(s.tit)}</b><span>${E(s.sub)}</span></div><div class="sol-sa">${s.n !== 'ok' ? `<button type="button" class="btn sec sm" id="sol-sf">${SV(IC.copiar, 14)}Mensagem de falha</button>` : ''}<a class="btn ghost sm" href="${STATUS_PUB}" target="_blank" rel="noopener">Página de status</a></div>`;
    const sf = box.querySelector('#sol-sf'); if (sf) sf.onclick = () => copiar(msgFalha(s), 'Mensagem de falha copiada.');
  }
  function ferramenta(k, t) {
    if (k === 'diag') return abrirDiagnostico(t);
    if (k === 'tempo') return abrirLinhaTempo(t);
    if (k === 'guias') return abrirGuias(t);
    if (k === 'senha') return abrirSenha(t);
    if (k === 'erros') return abrirErros(t);
    if (k === 'falha') return lerSistema(true).then(() => { const s = sistemaAgora(); modal('Mensagem de falha geral', `<p class="hint" style="margin-top:0">Use quando vários clientes chamam pelo mesmo motivo. Situação agora: <b>${E(s.tit)}</b>.</p><textarea class="inp" id="sol-fm" rows="5">${E(msgFalha(s))}</textarea>`, { size: 'lg', foot: `<button class="btn sec" data-close>Fechar</button><button class="btn" id="sol-fc2">${SV(IC.copiar)}Copiar</button>`, onMount: m => { m.classList.add('sol-md'); m.querySelector('#sol-fc2').onclick = () => copiar(m.querySelector('#sol-fm').value, 'Mensagem copiada.'); } }); });
    if (k === 'reset') return comEmpresa(t, 'Pedir reset do sistema', x => modal(`Pedir reset · ${x.nome}`, `<p class="hint" style="margin-top:0">O reset faz o aparelho de cada pessoa carregar a versão mais nova do sistema na próxima vez que abrir. Nenhum dado é apagado e ninguém precisa entrar de novo. Antes, peça ao cliente para atualizar a página (Ctrl+Shift+R) ou fechar e abrir o app.</p><div class="sol-rs"><button type="button" class="sol-fc" data-rs="resetrh"><span class="sol-fi">${SV(IC.predio, 20)}</span><span><b>Sistema do RH</b><small>Quem usa o NEXUM RH no computador ou celular</small></span></button><button type="button" class="sol-fc" data-rs="resetportal"><span class="sol-fi">${SV(IC.pessoa, 20)}</span><span><b>Portal do Colaborador</b><small>Os funcionários no app ou no navegador</small></span></button></div>`, { size: 'lg', foot: '<button class="btn sec" data-close>Cancelar</button>', onMount: m => { m.classList.add('sol-md'); m.querySelectorAll('[data-rs]').forEach(b => b.onclick = () => pedirAdm(x, b.dataset.rs)); } }));
    if (k === 'pedir') return comEmpresa(t, 'Pedir à proprietária', x => pedirAdm(x));
    if (k === 'proto') return typeof W.eqProcurarProtocolo === 'function' ? W.eqProcurarProtocolo() : go('proto');
  }

  /* ---------------- menu ---------------- */
  if (typeof ICO === 'object') ICO.resolver = IC.sol;
  if (!NAV.some(n => n[0] === 'resolver')) { let i = NAV.findIndex(n => n[0] === 'proto'); if (i < 0) i = NAV.findIndex(n => n[0] === 'sup'); NAV.splice(i < 0 ? NAV.length : i + 1, 0, ['resolver', 'Central de solução']); }
  if (typeof PAPEL_NX === 'object') Object.values(PAPEL_NX).forEach(p => { const l = p && p[1]; if (Array.isArray(l) && !l.includes('resolver')) l.push('resolver'); });
  if (typeof MENU_GRUPOS !== 'undefined') { const g = MENU_GRUPOS.find(x => x[0] === 'ATENDIMENTO'); if (g && !g[1].includes('resolver')) { let k = g[1].indexOf('proto'); if (k < 0) k = g[1].indexOf('crm'); g[1].splice(k < 0 ? g[1].length : k + 1, 0, 'resolver'); } }
  { const _go = go; go = function (v, ms) {
    if (v !== 'resolver') return _go.apply(this, arguments);
    A.view = 'resolver'; D.querySelectorAll('.side .nav button[data-v]').forEach(b => b.classList.toggle('on', b.dataset.v === 'resolver'));
    const sd = D.getElementById('side'); if (sd) sd.classList.remove('open'); const tv = D.getElementById('t-view'); if (tv) tv.textContent = 'Central de solução';
    const el = D.getElementById('view'); if (!el) return; el.innerHTML = ''; vResolver(el); const c = D.querySelector('.content'); if (c && !ms) c.scrollTop = 0;
  }; }

  /* o menu pode ter sido montado antes deste arquivo carregar: monta de novo com o item novo */
  setTimeout(() => ok(() => { if (A.user && D.getElementById('view') && !D.querySelector('.side .nav button[data-v="resolver"]') && podeVer('resolver') && typeof renderApp === 'function') renderApp(); }), 0);

  /* ---------------- atalhos nos outros lugares ---------------- */
  /* Minha central: botão nos Atalhos e cartões repetidos de "Chamados atribuídos a mim" */
  if (X && Array.isArray(X.central)) X.central.push(c => {
    if (!c) return;
    const vistos = new Set(); c.querySelectorAll('.eq-kpis .eq-k').forEach(k => { const r = (k.querySelector('span') || {}).textContent || ''; if (/atribu[ií]dos a mim/i.test(r)) { if (vistos.has(r)) k.remove(); else vistos.add(r); } });
    if (c.querySelector('#sol-at')) return;
    let at = c.querySelector('.ecx-at'); const btn = `<button type="button" id="sol-at"><span>${SV(IC.sol)}</span>Central de solução</button>`;
    if (at) at.insertAdjacentHTML('afterbegin', btn); else { const s = D.createElement('section'); s.className = 'panel'; s.innerHTML = `<div class="ecx-at">${btn}</div>`; c.appendChild(s); }
    const b = c.querySelector('#sol-at'); if (b) b.onclick = () => go('resolver');
  });
  /* cartão repetido também quando a Minha central redesenha sem passar pelo gancho */
  setInterval(() => ok(() => { if (A.view !== 'central') return; const vistos = new Set(); D.querySelectorAll('#view .eq-kpis .eq-k').forEach(k => { const r = (k.querySelector('span') || {}).textContent || ''; if (/atribu[ií]dos a mim/i.test(r)) { if (vistos.has(r)) k.remove(); else vistos.add(r); } }); }), 1500);
  /* bloco "Resolver" na ficha do chat do suporte e do WhatsApp */
  function blocoFicha(m, t, ctx, volta) {
    const f = m && m.querySelector('aside.eqx-ficha'); if (!f || f.querySelector('.sol-fx')) return;
    f.insertAdjacentHTML('afterbegin', `<section class="sol-fx"><b>Resolver</b><div><button type="button" class="btn sec sm" data-fx="guias">${SV(IC.guia, 14)}Guia do problema</button>${t ? `<button type="button" class="btn sec sm" data-fx="diag">${SV(IC.diag, 14)}Diagnóstico</button><button type="button" class="btn sec sm" data-fx="tempo">${SV(IC.tempo, 14)}Linha do tempo</button>` : ''}</div></section>`);
    f.querySelectorAll('[data-fx]').forEach(b => b.onclick = () => { SOL.volta = volta || null; const k = b.dataset.fx; if (k === 'guias') return abrirGuias(t, ctx); if (k === 'diag') return abrirDiagnostico(t); abrirLinhaTempo(t); });
  }
  if (X && Array.isArray(X.sup)) X.sup.push((conv, x, m) => { const t = tPorId(x.tid) || tenants().find(y => norm(y.nome) === norm(x.empresa)); blocoFicha(m, t, { nome: x.nome, prot: x.protocolo }, ['Voltar ao chamado', () => ok(() => supChat(x.protocolo))]); });
  if (X && Array.isArray(X.wa)) X.wa.push((dest, c, m) => { const t = tPorId(c.tid) || (c.empresa ? tenants().find(y => norm(y.nome) === norm(c.empresa)) : null); blocoFicha(m, t, { nome: c.nome, prot: c.protocolo || c.protocoloCrm }, ['Voltar à conversa', () => ok(() => waChat(c.id))]); });
  /* ficha da empresa (Detalhes): botões no rodapé */
  if (typeof detalhes === 'function') { const _det = detalhes; detalhes = function (t) {
    const r = _det.apply(this, arguments);
    ok(() => { const m = D.querySelector('#modal-root .modal'), pf = m && m.querySelector('.modal-f'); if (!pf || pf.querySelector('#sol-dd') || !t) return;
      pf.insertAdjacentHTML('afterbegin', `<button class="btn sec" id="sol-dd">${SV(IC.diag, 16)}Diagnóstico</button><button class="btn sec" id="sol-dlt">${SV(IC.tempo, 16)}Linha do tempo</button>`);
      const vf = ['Voltar à ficha', () => detalhes(t)]; pf.querySelector('#sol-dd').onclick = () => { SOL.volta = vf; abrirDiagnostico(t); }; pf.querySelector('#sol-dlt').onclick = () => { SOL.volta = vf; abrirLinhaTempo(t); }; });
    return r;
  }; }
  /* busca do topo (Ctrl K): ferramentas pelo nome */
  { const _modal = modal; modal = function (title, body, o) {
    const m = _modal.apply(this, arguments);
    if (o && o.size === 'eqx-busca' && m) ok(() => {
      const inp = m.querySelector('#eqx-bi'), box = m.querySelector('#eqx-br'); if (!inp || !box) return;
      const itens = [['resolver', 'Central de solução'], ...FERR.filter(f => f[0] !== 'proto').map(f => [f[0], f[2]]), ...GUIAS.map(g => ['g:' + g.id, 'Guia: ' + g.t])];
      const extra = () => { const q = norm(inp.value), ant = box.querySelector('.sol-bg'); if (ant) ant.remove(); if (q.length < 3) return;
        const l = itens.filter(([, r]) => norm(r).includes(q)).slice(0, 4); if (!l.length) return; const vz = box.querySelector('.eqx-vz'); if (vz) vz.remove();
        const g = D.createElement('div'); g.className = 'sol-bg'; g.innerHTML = `<div class="eqx-h4">Resolver</div>${l.map(([k, r]) => `<button type="button" class="eqx-bi" data-solb="${k}"><span class="eqx-nic">${SV(IC.sol)}</span><span class="eqx-nt"><b>${E(r)}</b><span>Central de solução</span></span></button>`).join('')}`;
        box.appendChild(g); g.querySelectorAll('[data-solb]').forEach(b => b.onclick = () => { const k = b.dataset.solb, t = SOL.t ? tPorId(SOL.t) : null; closeModal(true); if (k === 'resolver') return go('resolver'); if (k.startsWith('g:')) return abrirGuia(k.slice(2), t); ferramenta(k, t); }); };
      inp.addEventListener('input', () => setTimeout(extra, 0)); setTimeout(extra, 0);
    });
    return m;
  }; }

  /* ---------------- estilos ---------------- */
  const st = D.createElement('style'); st.id = 'equipe-solucao-23dez-css';
  st.textContent = `
.sol-md{max-width:760px}.sol-md .btn{display:inline-flex;align-items:center;gap:6px}.sol-md .btn svg{flex:none}
.sol-carr{display:flex;align-items:center;gap:10px;color:var(--mut);padding:18px 4px;font-size:14px}.sol-carr svg{color:var(--pri,#1F5FE8)}
.sol-hero{background:linear-gradient(120deg,#0B1E4A,#1A3F9A);color:#fff;border:0;display:grid;grid-template-columns:1.1fr 1fr;gap:20px;align-items:center}
.sol-ht{display:flex;gap:14px;align-items:flex-start}.sol-ht h2{margin:0 0 4px;color:#fff}.sol-ht p{margin:0;color:#C9D6F2;font-size:14px;line-height:1.5;max-width:56ch}
.sol-hi{width:46px;height:46px;border-radius:12px;background:rgba(255,255,255,.12);display:grid;place-items:center;flex:none}
.sol-hs{display:flex;flex-direction:column;gap:10px}.sol-hint{color:#C9D6F2!important;margin:0}
.sol-esc{position:relative}.sol-esc .inp{width:100%;padding-left:38px;height:44px;font-size:15px}.sol-ei{position:absolute;left:12px;top:13px;color:var(--mut);pointer-events:none}
.sol-hero .sol-esc .inp{background:#fff;color:#0E1A4A;border-color:transparent}
.sol-lst{position:absolute;z-index:30;left:0;right:0;top:calc(100% + 4px);background:var(--card,#fff);border:1px solid var(--line);border-radius:12px;box-shadow:0 12px 32px rgba(11,30,74,.18);padding:4px;max-height:320px;overflow:auto}
.sol-op{all:unset;box-sizing:border-box;cursor:pointer;display:flex;flex-direction:column;gap:2px;width:100%;padding:9px 12px;border-radius:9px;color:var(--txt,#0E1A4A)}.sol-op b{font-size:14px}.sol-op span{font-size:12.5px;color:var(--mut);display:flex;align-items:center;gap:6px}.sol-op.on,.sol-op:hover{background:var(--soft,#F1F4FB)}
.sol-vz{padding:12px;color:var(--mut);font-size:13.5px}
.sol-d{display:inline-block;width:8px;height:8px;border-radius:50%;background:#16A34A}.sol-d.warn{background:#D97706}.sol-d.bad{background:#DC2626}
.sol-sel{display:flex;align-items:center;gap:10px;background:rgba(255,255,255,.1);border-radius:12px;padding:10px 12px}.sol-sel b{display:block;color:#fff}.sol-sel span{font-size:12.5px;color:#C9D6F2;display:flex;align-items:center;gap:6px}.sol-sel>div{flex:1;min-width:0}.sol-sel .btn{color:#fff;border-color:rgba(255,255,255,.35)}
.sol-sis{display:flex;align-items:center;gap:14px;flex-wrap:wrap}.sol-sis>div:nth-child(2){flex:1;min-width:220px}.sol-sis b{display:block}.sol-sis span{color:var(--mut);font-size:13.5px}
.sol-si{width:40px;height:40px;border-radius:12px;display:grid;place-items:center;background:#E3F4EC;color:#0E7A52;flex:none}.sol-sis.warn .sol-si{background:#FBF1DF;color:#9A5F0E}.sol-sis.bad .sol-si{background:#FDE8E8;color:#C81E1E}.sol-sis.bad{border-color:#FCA5A5}
.sol-sa{display:flex;gap:8px;flex-wrap:wrap}.sol-sa .btn{display:inline-flex;align-items:center;gap:6px}
.sol-t2{margin:0 0 12px;font-size:16px}
.sol-gg{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:10px}
.sol-gc{all:unset;box-sizing:border-box;cursor:pointer;display:flex;flex-direction:column;gap:6px;border:1px solid var(--line);border-radius:12px;padding:14px;background:var(--card,#fff);transition:border-color .15s,box-shadow .15s}.sol-gc b{font-size:14px;line-height:1.3}.sol-gc small{color:var(--mut);font-size:12px}
.sol-gc:hover,.sol-fc:hover{border-color:var(--pri,#1F5FE8);box-shadow:0 4px 14px rgba(31,95,232,.10)}.sol-gc:focus-visible,.sol-fc:focus-visible{outline:2px solid var(--pri,#1F5FE8);outline-offset:2px}
.sol-gi{width:36px;height:36px;border-radius:10px;background:#E8F0FF;color:#1F4FD8;display:grid;place-items:center;flex:none}
.sol-fg{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:10px}
.sol-fc{all:unset;box-sizing:border-box;cursor:pointer;display:flex;gap:12px;align-items:center;border:1px solid var(--line);border-radius:12px;padding:12px 14px;background:var(--card,#fff)}.sol-fc b{display:block;font-size:14px}.sol-fc small{display:block;color:var(--mut);font-size:12.5px;margin-top:2px}
.sol-fi{width:40px;height:40px;border-radius:11px;background:#0B1E4A;color:#fff;display:grid;place-items:center;flex:none}
.sol-dh{display:flex;gap:12px;align-items:center;border-radius:12px;padding:12px 14px;margin-bottom:12px;background:#E3F4EC}.sol-dh b{display:block;font-size:15px}.sol-dh span{font-size:12.5px;color:var(--mut)}
.sol-dh.warn{background:#FBF1DF}.sol-dh.bad{background:#FDE8E8}.sol-dhi{color:#0E7A52}.sol-dh.warn .sol-dhi{color:#9A5F0E}.sol-dh.bad .sol-dhi{color:#C81E1E}
.sol-kv{display:grid;grid-template-columns:auto 1fr auto 1fr;gap:5px 14px;font-size:13px;margin-bottom:12px}.sol-kv span{color:var(--mut)}.sol-kv b{font-weight:600;word-break:break-word}
.sol-dl{list-style:none;margin:0;padding:0;display:grid;gap:8px}.sol-dl li{display:flex;gap:10px;border:1px solid var(--line);border-radius:12px;padding:10px 12px}.sol-dl li b{font-size:14px}.sol-dl li p{margin:3px 0 0;font-size:13px;color:var(--mut);line-height:1.45}
.sol-dli{width:26px;height:26px;border-radius:8px;display:grid;place-items:center;flex:none;background:#E3F4EC;color:#0E7A52}.sol-dl li.warn .sol-dli{background:#FBF1DF;color:#9A5F0E}.sol-dl li.bad .sol-dli{background:#FDE8E8;color:#C81E1E}.sol-dl li.bad{border-color:#F7C1C1}
.sol-dla{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}
.sol-gh{display:flex;align-items:center;gap:12px;margin-bottom:10px}.sol-gh>div{flex:1}.sol-gh b{display:block;font-size:15px}.sol-gh span{font-size:12.5px;color:var(--mut)}
.sol-al{display:flex;gap:8px;align-items:flex-start;border-radius:10px;padding:9px 12px;margin-bottom:8px;font-size:13.5px;background:#FBF1DF;color:#7A4A07}.sol-al.bad{background:#FDE8E8;color:#9B1C1C}.sol-al svg{flex:none;margin-top:1px}
.sol-h4{margin:16px 0 8px;font-size:13px;text-transform:uppercase;letter-spacing:.04em;color:var(--mut);display:flex;gap:8px;align-items:baseline}.sol-h4 .hint{text-transform:none;letter-spacing:0;font-weight:500}
.sol-pg{margin:0;padding-left:20px;line-height:1.7;font-size:14px}
.sol-ps{margin:0;padding:0;list-style:none;display:grid;gap:6px;counter-reset:p}.sol-ps li label{display:flex;gap:10px;align-items:flex-start;border:1px solid var(--line);border-radius:10px;padding:9px 12px;cursor:pointer;font-size:14px;line-height:1.45}.sol-ps input{margin-top:3px;width:16px;height:16px;flex:none}.sol-ps li label:has(input:checked){background:#F0F7F3;border-color:#BFE3CF}.sol-ps li label:has(input:checked) span{color:var(--mut)}
.sol-ga{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}.sol-ad{margin:0;font-size:14px;line-height:1.5;background:var(--soft,#F6F7FB);border-radius:10px;padding:10px 12px}
.sol-rg{display:grid;grid-template-columns:220px 1fr;gap:8px}
.sol-tf{display:flex;gap:6px;flex-wrap:wrap;margin-bottom:12px}.sol-tf button{all:unset;cursor:pointer;border:1px solid var(--line);border-radius:99px;padding:5px 12px;font-size:13px;font-weight:600;color:var(--mut)}.sol-tf button span{font-weight:500;opacity:.75;margin-left:2px}.sol-tf button.on{background:#0B1E4A;color:#fff;border-color:#0B1E4A}
.sol-tl{list-style:none;margin:0;padding:0 0 0 6px;position:relative}.sol-tl:before{content:'';position:absolute;left:19px;top:6px;bottom:6px;width:2px;background:var(--line)}
.sol-tl li{display:flex;gap:12px;padding:8px 0;position:relative}.sol-tl li.vz{color:var(--mut);padding-left:40px}.sol-tli{width:28px;height:28px;border-radius:50%;background:var(--card,#fff);border:2px solid var(--line);display:grid;place-items:center;color:var(--pri,#1F5FE8);flex:none;z-index:1}
.sol-tl li.fut .sol-tli{border-style:dashed;color:var(--mut)}.sol-tl small{display:block;font-size:11.5px;color:var(--mut)}.sol-tl b{font-size:14px}.sol-tl p{margin:2px 0 0;font-size:13px;color:var(--mut)}.sol-tl .btn{margin-top:6px}
.sol-ck{display:flex;gap:8px;align-items:center;font-size:14px;margin-top:4px}
.sol-er{list-style:none;margin:0;padding:0;display:grid;gap:8px}.sol-er li{border:1px solid var(--line);border-radius:12px;padding:10px 12px}.sol-er li.res{opacity:.7}.sol-erh{display:flex;justify-content:space-between;gap:8px;align-items:center}.sol-er code{display:block;margin:6px 0;font-size:12.5px;background:var(--soft,#F6F7FB);border-radius:8px;padding:6px 8px;white-space:pre-wrap;word-break:break-word}.sol-er p{margin:0 0 6px}
.sol-tag{font-size:11.5px;font-weight:700;border-radius:99px;padding:2px 9px;background:#E3F4EC;color:#0E7A52}.sol-tag.warn{background:#FBF1DF;color:#9A5F0E}
.sol-vz2{text-align:center;color:var(--mut);padding:22px}
.sol-rs{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.sol-fx{border:1px solid var(--line);border-radius:12px;padding:10px 12px;margin-bottom:10px}.sol-fx>b{display:block;font-size:12.5px;text-transform:uppercase;letter-spacing:.04em;color:var(--mut);margin-bottom:6px}.sol-fx>div{display:flex;flex-wrap:wrap;gap:6px}.sol-fx .btn{display:inline-flex;align-items:center;gap:5px}
@media(max-width:560px){.sol-gg{grid-template-columns:1fr 1fr}.sol-gc{padding:12px}}
@media(max-width:900px){.sol-hero{grid-template-columns:1fr}.sol-kv{grid-template-columns:auto 1fr}.sol-rg,.sol-rs{grid-template-columns:1fr}}
html[data-theme=dark] .sol-gc,html[data-theme=dark] .sol-fc,html[data-theme=dark] .sol-lst{background:var(--card)}html[data-theme=dark] .sol-gi{background:#16295A;color:#9DB8FF}html[data-theme=dark] .sol-fi{background:#24304F}
html[data-theme=dark] .sol-dh{background:#0F2E25}html[data-theme=dark] .sol-dh.warn,html[data-theme=dark] .sol-al{background:#33270F;color:#F3C46B}html[data-theme=dark] .sol-dh.bad,html[data-theme=dark] .sol-al.bad{background:#3A1616;color:#F8A5A5}
html[data-theme=dark] .sol-dli,html[data-theme=dark] .sol-si,html[data-theme=dark] .sol-tag{background:#0F2E25;color:#5FD4A4}html[data-theme=dark] .sol-dl li.warn .sol-dli,html[data-theme=dark] .sol-sis.warn .sol-si,html[data-theme=dark] .sol-tag.warn{background:#33270F;color:#F3C46B}html[data-theme=dark] .sol-dl li.bad .sol-dli,html[data-theme=dark] .sol-sis.bad .sol-si{background:#3A1616;color:#F8A5A5}
html[data-theme=dark] .sol-dl li.bad{border-color:#5B2323}html[data-theme=dark] .sol-sis.bad{border-color:#5B2323}
html[data-theme=dark] .sol-ps li label:has(input:checked){background:#0F2E25;border-color:#1F5B45}html[data-theme=dark] .sol-tf button.on{background:#9DB8FF;color:#0B1E4A;border-color:#9DB8FF}
`;
  D.head.appendChild(st);
})();
