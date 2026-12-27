/* =====================================================================
   Painel do Dono e Portal da Equipe (23/12/2026): pedidos da equipe com aprovação e chat interno
   Pedido dela: o "Pedir ao administrador" não tinha um lugar no Painel do Dono para aprovar, e não havia
   chat interno entre a equipe e a proprietária.
   1) PEDIDOS DA EQUIPE (Painel do Dono > Plataforma > Pedidos da equipe)
      - A equipe pede no botão "Pedir ao administrador" da empresa ou em "Meus pedidos" > Novo pedido:
        escolhe a ação (bloquear, somente leitura, desbloquear, +5 dias, +7 dias de teste, renovar, trocar plano,
        corrigir WhatsApp, excluir, outro) e escreve o motivo. Fica em pedidosEquipe, a mesma coleção de antes.
      - A proprietária aprova ou recusa com resposta. Aprovar faz a ação na hora, com as mesmas gravações dos
        botões da ficha da empresa (atualizarTenant). Renovar e excluir abrem o formulário dela: nada de dinheiro
        ou cobrança acontece só com o pedido; o pedido só fica "Aprovado" quando ela registra o pagamento
        (ou termina a exclusão). Contestação de comissão do NEX continua no NEX dono > Contestados.
      - Auditoria: cada resposta grava quem aprovou, quando, o que foi feito (feitoAcao) e o histórico (hist)
        no próprio pedido, e entra no Histórico de ações da equipe (logEquipe).
      - A pessoa da equipe é avisada no Portal (aviso na tela, sino e "Meus pedidos").
      Nada para colar nas regras para esta parte (as regras atuais já deixam a proprietária responder).
   2) CHAT INTERNO (Painel do Dono > Chat da equipe; Portal da Equipe > Chat interno)
      - Conversa de cada pessoa da equipe com a proprietária e a conversa "Toda a equipe".
      - Coleção chatEquipe/{e-mail ou "todos"}/msgs. Aviso de mensagem nova (contador no menu e aviso na tela),
        "Visto" nas conversas individuais.
      - Só funciona depois de colar as regras novas (pacote COLAR-TUDO-23-dez-v15, item 2).
   Para voltar como era: apague a linha <script src="pedidos-chat-equipe-23dez.js"> do index.html.
   ===================================================================== */
(function () {
  'use strict';
  if (typeof A === 'undefined' || typeof go !== 'function' || typeof NAV === 'undefined' || typeof FB === 'undefined') return;
  const W = window;
  const FV = () => firebase.firestore.FieldValue;
  const agoraISO = () => new Date().toISOString();
  const dono = () => A.papel === 'dono';
  const euEmail = () => String((A.user && A.user.email) || '').toLowerCase();
  const euNome = () => (typeof nomeEu === 'function' ? nomeEu() : (A.membro && A.membro.nome) || euEmail());
  const papelNome = p => (p === 'dono' ? 'Proprietária' : ((typeof PAPEL_NX !== 'undefined' && PAPEL_NX[p]) || [p === 'coordenador' ? 'Coordenador' : p || 'Equipe'])[0]);
  const quando = s => { if (!s) return ''; const d = new Date(s); if (isNaN(d)) return ''; const h = new Date(), mesmo = d.toDateString() === h.toDateString(), ont = new Date(h - 864e5).toDateString() === d.toDateString(), hr = d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }); return mesmo ? hr : ont ? 'ontem ' + hr : d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }) + ' ' + hr; };
  const iniciais = n => String(n || '?').trim().split(/\s+/).slice(0, 2).map(x => x[0] || '').join('').toUpperCase() || '?';
  const lsG = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } };
  const lsS = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { } };
  const vis = () => document.visibilityState !== 'hidden';
  const semModal = () => { const r = document.getElementById('modal-root'); return !r || !r.innerHTML; };

  /* ---------------- ícones (sem emoji) ---------------- */
  const SV = (d, s) => `<svg viewBox="0 0 24 24" width="${s || 18}" height="${s || 18}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const IC = {
    pedido: '<path d="M9 4h6v3H9z"/><path d="M7 5H5v16h14V5h-2"/><path d="m9 14 2 2 4-4"/>',
    chat: '<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9h8M8 12h5"/>',
    ok: '<path d="M20 6 9 17l-5-5"/>', x: '<path d="M18 6 6 18M6 6l12 12"/>',
    predio: '<rect x="4" y="3" width="16" height="18" rx="1.5"/><path d="M9 7h1M14 7h1M9 11h1M14 11h1M9 15h1M14 15h1M10 21v-3h4v3"/>',
    enviar: '<path d="M4 12 20 4l-6 16-3-7z"/><path d="m11 13 9-9"/>', grupo: '<circle cx="9" cy="8" r="3.2"/><path d="M3.5 19a5.5 5.5 0 0 1 11 0M16 11.5a2.7 2.7 0 1 0 0-5.4M17.5 19h3a4.5 4.5 0 0 0-3.5-4.4"/>',
    alerta: '<path d="M12 4 2.5 20h19z"/><path d="M12 10v4M12 17v.01"/>', relogio: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    cadeado: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>', leitura: '<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>',
    abrir: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 7.5-2"/>', cal: '<rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4M12 13v5M9.5 15.5h5"/>',
    dinheiro: '<rect x="2.5" y="6" width="19" height="12" rx="2"/><circle cx="12" cy="12" r="2.6"/><path d="M6 9.5v5M18 9.5v5"/>', troca: '<path d="M4 8h13l-3-3M20 16H7l3 3"/>',
    lapis: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>', lixo: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
    mais: '<path d="M12 5v14M5 12h14"/>', voltar: '<path d="M15 5 8 12l7 7"/>', nex: '<path d="M5 19V5l14 14V5"/>', visto: '<path d="M2 13l4 4 9-10M10 15l2 2 9-10"/>',
    escudo: '<path d="M12 3 4.5 6v5.5c0 4.6 3.2 8.4 7.5 9.5 4.3-1.1 7.5-4.9 7.5-9.5V6z"/><path d="m9 12 2 2 4-4"/>', pessoa: '<circle cx="12" cy="8" r="3.6"/><path d="M5 20a7 7 0 0 1 14 0"/>'
  };

  /* ---------------- ações que a equipe pode pedir ---------------- */
  const ACOES = {
    bloquear: { n: 'Bloquear o acesso', ic: 'cadeado', tipo: 'direto' },
    suspender: { n: 'Colocar em somente leitura', ic: 'leitura', tipo: 'direto' },
    reativar: { n: 'Desbloquear / reativar o acesso', ic: 'abrir', tipo: 'direto' },
    liberar5: { n: 'Liberar mais 5 dias', ic: 'cal', tipo: 'direto' },
    teste7: { n: 'Dar mais 7 dias de teste', ic: 'cal', tipo: 'direto' },
    renovar: { n: 'Renovar / registrar pagamento', ic: 'dinheiro', tipo: 'form' },
    plano: { n: 'Trocar o plano', ic: 'troca', tipo: 'direto' },
    dados: { n: 'Corrigir dados da empresa', ic: 'lapis', tipo: 'direto' },
    excluir: { n: 'Excluir a empresa', ic: 'lixo', tipo: 'form' },
    resetrh: { n: 'Resetar o sistema do RH (limpar versão antiga)', ic: 'pedido', tipo: 'direto' },
    resetportal: { n: 'Resetar o Portal do Colaborador (limpar versão antiga)', ic: 'pedido', tipo: 'direto' },
    outro: { n: 'Outro pedido', ic: 'pedido', tipo: 'manual' },
    comissao: { n: 'Contestação de comissão (NEX)', ic: 'nex', tipo: 'nex' }
  };
  const acaoDe = k => ACOES[k] || { n: (typeof PE_ACOES !== 'undefined' && PE_ACOES[k]) || k || 'Pedido', ic: 'pedido', tipo: 'manual' };
  try { if (typeof PE_ST !== 'undefined') PE_ST.feito = ['Aprovado', 'ok']; } catch (e) { }
  try { if (typeof PE_ACOES !== 'undefined') PE_ACOES.dados = 'Corrigir dados da empresa'; } catch (e) { }
  const stDe = x => x.status === 'pendente' ? (x.aprovEm ? ['warn', 'Aprovado, falta você concluir'] : ['warn', 'Aguardando']) : x.status === 'recusado' ? ['bad', 'Recusado'] : ['ok', 'Aprovado'];

  /* o que a aprovação faz, em palavras, e a gravação que faz */
  const planoNome = k => ((typeof PLANOS !== 'undefined' && PLANOS[k]) || {}).nome || k || '';
  function efeito(x, t) {
    const a = x.acao;
    if (!t && a !== 'comissao' && a !== 'outro') return { erro: 'A empresa não foi encontrada (pode ter sido excluída).' };
    const ts = d => firebase.firestore.Timestamp.fromDate(d);
    switch (a) {
      case 'bloquear': return t.bloqueado ? { erro: 'A empresa já está bloqueada.' } : { txt: `O NEXUM RH e o Portal do Colaborador de ${t.nome} ficam bloqueados até você desbloquear.`, dados: { bloqueado: true }, ok: 'Empresa bloqueada.' };
      case 'suspender': return t.suspenso ? { erro: 'A empresa já está em somente leitura.' } : { txt: `O RH e o Portal de ${t.nome} ficam só para leitura até você reativar.`, dados: { suspenso: true }, ok: 'Empresa em somente leitura.' };
      case 'reativar': return !t.bloqueado && !t.suspenso ? { txt: `${t.nome} não está bloqueada nem em somente leitura. Aprovar só confirma o pedido.`, dados: null, ok: 'Nada para mudar.' } : { txt: `O acesso de ${t.nome} volta a seguir a data de vencimento${t.bloqueado ? ' (sai do bloqueio)' : ''}${t.suspenso ? ' (sai da somente leitura)' : ''}.`, dados: { bloqueado: false, suspenso: false }, ok: 'Acesso reativado.' };
      case 'liberar5': { if (pd(t.expira) >= addD(hoje(), 5)) return { erro: `A licença já vale até ${fd(t.expira)}, mais de 5 dias.` }; const fim = addD(hoje(), 6); return { txt: `${t.nome} fica liberada até ${addD(fim, -1).toLocaleDateString('pt-BR')} e sai do bloqueio.`, dados: { expiraTs: ts(fim), bloqueado: false }, ok: 'Liberado por mais 5 dias.' }; }
      case 'teste7': { const base = pd(t.expira) >= hoje() ? addD(pd(t.expira), 1) : hoje(), fim = addD(base, 7); return { txt: `A validade de ${t.nome} passa de ${fd(t.expira)} para ${addD(fim, -1).toLocaleDateString('pt-BR')}.`, dados: { expiraTs: ts(fim) }, ok: 'Mais 7 dias liberados.' }; }
      case 'plano': { const p = x.plano; if (!p || typeof PLANOS === 'undefined' || !PLANOS[p]) return { txt: 'O pedido não disse qual plano. Abra a empresa para trocar e depois marque como feito.', manual: true }; if (p === t.plano) return { erro: `${t.nome} já está no ${planoNome(p)}.` }; return { txt: `O plano de ${t.nome} muda de ${planoNome(t.plano)} (${brl((PLANOS[t.plano] || {}).preco || 0)}/mês) para ${planoNome(p)} (${brl(PLANOS[p].preco || 0)}/mês). Cobrança e NEXUM PAY não mudam sozinhos.`, dados: { plano: p }, ok: 'Plano trocado.' }; }
      case 'dados': { const tel = String((x.dados && x.dados.telefone) || '').replace(/\D/g, ''); if (tel.length >= 10) return { txt: `O WhatsApp de ${t.nome} muda de ${t.telefone || 'vazio'} para ${tel}.`, dados: { telefone: tel }, ok: 'WhatsApp corrigido.' }; return { txt: 'Abra a empresa, corrija o que o pedido diz e depois marque como feito.', manual: true }; }
      case 'renovar': return { txt: `Abre o formulário de renovação de ${t.nome}. Você confere o valor e a forma de pagamento e confirma. O pedido fica aprovado quando o pagamento for registrado.`, form: 'renovar' };
      case 'excluir': return { txt: `Abre a exclusão de ${t.nome}, que apaga todos os dados e pede o código da empresa para confirmar. O pedido fica aprovado quando a exclusão terminar.`, form: 'excluir' };
      case 'comissao': return { txt: 'Contestação de comissão: responda no NEX dono, em Contestados.', nex: true };
      /* [23/12] pedido da Central de solução: limpar a versão antiga guardada no aparelho (o mesmo "Resetar" do CRM) */
      case 'resetrh': case 'resetportal': { const q = a === 'resetrh' ? 'rh' : 'portal', nm = q === 'rh' ? 'O sistema do RH' : 'O Portal do Colaborador'; return { txt: `${nm} de ${t.nome} carrega a versão mais nova na próxima vez que cada pessoa abrir (ou em até 10 minutos, se já estiver aberto). Nenhum dado é apagado e ninguém precisa entrar de novo.`, dados: { ['resetSistema.' + q]: agoraISO(), ['resetSistema.' + q + 'Por']: 'Proprietária (pedido de ' + (x.nome || x.por || 'equipe') + ')' }, ok: 'Reset feito.' }; }
      default: return { txt: 'Faça o que o pedido diz e marque como feito.', manual: true };
    }
  }

  /* ---------------- gravação da resposta (auditoria) ---------------- */
  async function responder(x, status, resposta, feito, extra) {
    const em = agoraISO(), por = euEmail();
    const up = Object.assign({ status, resposta: String(resposta || '').slice(0, 500), respondidoEm: em, respondidoPor: por, respondidoNome: euNome(),
      hist: FV().arrayUnion({ em, por, o: status === 'recusado' ? 'recusou' : 'aprovou', t: String(feito || resposta || '').slice(0, 200) }) }, feito ? { feitoAcao: { acao: x.acao, resultado: String(feito).slice(0, 300), em } } : {}, extra || {});
    await FB.db.doc(`pedidosEquipe/${x.id}`).update(up);
    try { logEq('pedido-resp', `${status === 'recusado' ? 'Recusado' : 'Aprovado'}: ${acaoDe(x.acao).n} · ${x.empresa || ''}${feito ? ' · ' + feito : ''}`); } catch (e) { }
  }
  async function marcarAndamento(x, form) {
    try { await FB.db.doc(`pedidosEquipe/${x.id}`).update({ aprovEm: agoraISO(), aprovPor: euEmail(), aprovForm: form, hist: FV().arrayUnion({ em: agoraISO(), por: euEmail(), o: 'abriu', t: form === 'renovar' ? 'Abriu a renovação' : 'Abriu a exclusão' }) }); } catch (e) { }
  }

  /* pedidos com formulário aberto: conclui sozinho quando o pagamento é registrado ou a empresa some */
  const ANDA = {};
  setInterval(() => {
    try { if (!dono() || !FB_ON) return; (A.pe || []).filter(x => x.status === 'pendente' && x.aprovEm && x.aprovForm).forEach(x => {
      if (ANDA[x.id]) return;
      if (x.aprovForm === 'renovar') { const p = (A.pag || []).find(p => p.tid === x.tid && (p.registradoEm || '') >= x.aprovEm); if (p) { ANDA[x.id] = 1; responder(x, 'feito', 'Renovação registrada.', `Renovada até ${fd(p.validadeAte)} · ${brl(+p.valor || 0)} ${p.forma || ''}`).then(() => toast(`Pedido da equipe aprovado: ${x.empresa} renovada.`)).catch(() => { delete ANDA[x.id]; }); } }
      if (x.aprovForm === 'excluir' && A.carregado && !tById(x.tid)) { ANDA[x.id] = 1; responder(x, 'feito', 'Empresa excluída.', 'Empresa excluída').catch(() => { delete ANDA[x.id]; }); }
    }); } catch (e) { }
  }, 2500);

  /* ---------------- aprovar / recusar ---------------- */
  function aprovar(id) {
    const x = (A.pe || []).find(y => y.id === id); if (!x) return toast('Pedido não encontrado.', true);
    const t = x.tid ? tById(x.tid) : null, ef = efeito(x, t), a = acaoDe(x.acao);
    if (ef.nex) { W.open('nex-dono.html', '_blank', 'noopener'); return; }
    if (ef.erro) return modal('Não dá para aprovar assim', `<p style="margin-top:0">${esc(ef.erro)}</p><p class="hint" style="margin:0">Você pode recusar com uma resposta para ${esc(x.nome || 'a pessoa')} ou marcar como feito se já resolveu de outro jeito.</p>`,
      { size: 'sm', foot: `<button class="btn sec" data-close>Fechar</button><button class="btn sec" id="pq-mf">Marcar como feito</button>`, onMount: m => { $('#pq-mf', m).onclick = () => { closeModal(true); concluirManual(x); }; } });
    const botao = ef.form === 'renovar' ? 'Aprovar e abrir a renovação' : ef.form === 'excluir' ? 'Aprovar e abrir a exclusão' : ef.manual ? 'Abrir a empresa' : 'Aprovar e fazer agora';
    modal('Aprovar pedido da equipe', `<div class="pq23-ap"><span class="pq23-ic">${SV(IC[a.ic], 20)}</span><div><b>${esc(a.n)}</b><span>${esc(x.empresa || '')} · pedido de ${esc(x.nome || x.por || '')}</span></div></div>
      <div class="pq23-mot"><span class="hint">Motivo</span><p>${esc(x.motivo || '')}</p></div>
      <div class="pq23-ef ${ef.form ? 'din' : ''}"><b>Ao aprovar</b><p>${esc(ef.txt)}</p></div>
      ${ef.manual || ef.form ? '' : `<div class="fld" style="margin-top:12px"><label for="pq-rc">Recado para ${esc(x.nome || 'a pessoa')} (opcional)</label><input class="inp" id="pq-rc" value="Feito!" maxlength="500"></div>`}`,
      { foot: `<button class="btn sec" data-close>Cancelar</button><button class="btn" id="pq-go">${esc(botao)}</button>`, onMount: m => {
        $('#pq-go', m).onclick = async () => {
          const b = $('#pq-go', m); b.disabled = true;
          if (ef.manual) { closeModal(true); if (t) detalhes(t); toast('Depois de corrigir, volte em Pedidos da equipe e marque como feito.'); return; }
          if (ef.form) { await marcarAndamento(x, ef.form); closeModal(true); if (ef.form === 'renovar') renovar(t); else excluirEmpresa(t); return; }
          const rc = ($('#pq-rc', m) || {}).value || 'Feito!';
          try { if (ef.dados) await atualizarTenant(t, ef.dados); await responder(x, 'feito', rc, ef.ok + ' ' + ef.txt); closeModal(true); toast(`Aprovado e feito: ${a.n} · ${x.empresa}.`); redesenharPq(); }
          catch (e) { b.disabled = false; toast('Não foi possível concluir: ' + (e.code || e.message || e), true); }
        };
      } });
  }
  function concluirManual(x) {
    modal('Marcar como feito', `<p class="hint" style="margin-top:0">${esc(acaoDe(x.acao).n)} · ${esc(x.empresa || '')}. Use quando você já resolveu o pedido. ${esc(x.nome || 'A pessoa')} recebe o recado no Portal da Equipe.</p>
      <div class="fld"><label for="pq-mr">Recado</label><input class="inp" id="pq-mr" value="Feito!" maxlength="500"></div><div class="fld"><label for="pq-mo">O que foi feito (fica no histórico)</label><input class="inp" id="pq-mo" maxlength="300" placeholder="Ex.: troquei o e-mail do dono para o novo"></div>`,
      { size: 'sm', foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="pq-mok">Marcar como feito</button>', onMount: m => { $('#pq-mok', m).onclick = async () => { const b = $('#pq-mok', m); b.disabled = true;
        try { await responder(x, 'feito', $('#pq-mr', m).value.trim() || 'Feito!', $('#pq-mo', m).value.trim() || 'Resolvido pela proprietária'); closeModal(true); toast('Pedido marcado como feito.'); redesenharPq(); } catch (e) { b.disabled = false; toast('Não foi possível salvar: ' + (e.code || e.message), true); } }; } });
  }
  function recusar(id) {
    const x = (A.pe || []).find(y => y.id === id); if (!x) return;
    modal('Recusar pedido', `<p class="hint" style="margin-top:0">${esc(acaoDe(x.acao).n)} · ${esc(x.empresa || '')}. ${esc(x.nome || 'A pessoa')} vê a sua resposta no Portal da Equipe.</p><div class="fld"><label for="pq-rr">Motivo da recusa</label><textarea class="inp" id="pq-rr" rows="3" maxlength="500" placeholder="Ex.: o PIX ainda não caiu, peça o comprovante para o cliente"></textarea></div>`,
      { size: 'sm', foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="pq-rok" style="background:var(--bad);border-color:var(--bad)">Recusar pedido</button>', onMount: m => { $('#pq-rok', m).onclick = async () => { const r = $('#pq-rr', m).value.trim(); if (r.length < 3) return toast('Escreva o motivo da recusa.', true); const b = $('#pq-rok', m); b.disabled = true;
        try { await responder(x, 'recusado', r); closeModal(true); toast('Pedido recusado.'); redesenharPq(); } catch (e) { b.disabled = false; toast('Não foi possível recusar: ' + (e.code || e.message), true); } }; } });
  }

  /* ---------------- tela: Pedidos da equipe (proprietária) ---------------- */
  const PQ = { aba: 'pend', f: '' };
  function cartao(x, eq) {
    const a = acaoDe(x.acao), st = stDe(x), t = x.tid ? tById(x.tid) : null;
    const extra = x.acao === 'plano' && x.plano ? `<span class="pq23-tag">${SV(IC.troca, 13)} De ${esc(planoNome(t ? t.plano : ''))} para <b>${esc(planoNome(x.plano))}</b></span>` : x.acao === 'dados' && x.dados && x.dados.telefone ? `<span class="pq23-tag">${SV(IC.lapis, 13)} WhatsApp novo: <b>${esc(x.dados.telefone)}</b></span>` : '';
    const sit = t && typeof situacao === 'function' ? (() => { const s = situacao(t); return `<span class="pq23-tag">${SV(IC.predio, 13)} ${esc(planoNome(t.plano))} · ${esc(s.rot)}</span>`; })() : '';
    const acoes = eq ? '' : x.status === 'pendente'
      ? (a.tipo === 'nex' ? `<button class="btn sm" data-pqnex="${x.id}">${SV(IC.nex, 15)} Responder no NEX</button>` : `${t ? `<button class="btn ghost sm" data-pqab="${x.id}">${SV(IC.predio, 15)} Abrir empresa</button>` : ''}<button class="btn ghost sm" data-pqch="${esc(x.por || '')}">${SV(IC.chat, 15)} Conversar</button><span class="sp"></span><button class="btn sec sm pq23-rc" data-pqrc="${x.id}">${SV(IC.x, 15)} Recusar</button>${x.aprovEm ? `<button class="btn sec sm" data-pqmf="${x.id}">Marcar como feito</button>` : ''}<button class="btn sm" data-pqok="${x.id}">${SV(IC.ok, 15)} ${x.aprovEm ? 'Abrir de novo' : 'Aprovar'}</button>`)
      : '';
    const resp = x.status !== 'pendente' ? `<div class="pq23-resp ${st[0]}"><b>${x.status === 'recusado' ? 'Recusado' : 'Aprovado'}${x.respondidoNome || x.respondidoPor ? ' por ' + esc(x.respondidoNome || x.respondidoPor) : ''}${x.respondidoEm ? ' · ' + esc(quando(x.respondidoEm)) : ''}</b>${x.resposta ? `<span>Resposta: ${esc(x.resposta)}</span>` : ''}${x.feitoAcao && x.feitoAcao.resultado && !eq ? `<span class="hint">Feito: ${esc(x.feitoAcao.resultado)}</span>` : ''}</div>` : x.aprovEm ? `<div class="pq23-resp warn"><b>Você abriu ${x.aprovForm === 'renovar' ? 'a renovação' : 'a exclusão'} em ${esc(quando(x.aprovEm))}</b><span>O pedido fica aprovado quando ${x.aprovForm === 'renovar' ? 'o pagamento for registrado' : 'a exclusão terminar'}.</span></div>` : '';
    return `<article class="pq23-c ${x.status === 'pendente' ? 'ab' : ''} ${x.urgente && x.status === 'pendente' ? 'urg' : ''}"><div class="pq23-h"><span class="pq23-ic">${SV(IC[a.ic], 19)}</span><div class="pq23-ti"><b>${esc(a.n)}</b><span>${esc(x.empresa || '')}</span></div>${x.urgente && x.status === 'pendente' ? `<span class="pq23-st bad">${SV(IC.alerta, 12)} Urgente</span>` : ''}<span class="pq23-st ${st[0]}">${esc(st[1])}</span></div>
      <p class="pq23-m">${esc(x.motivo || '')}</p>${extra || sit ? `<div class="pq23-tags">${extra}${sit}</div>` : ''}
      <div class="pq23-q">${eq ? '' : `<span class="pq23-av">${esc(iniciais(x.nome || x.por))}</span><span>${esc(x.nome || x.por || '')} · ${esc(papelNome(x.papel))}</span><span class="pq23-dot"></span>`}<span>${SV(IC.relogio, 13)} ${esc(quando(x.em))}</span></div>${resp}${acoes ? `<div class="pq23-ac">${acoes}</div>` : ''}</article>`;
  }
  function telaPedidos(el) {
    if (!dono()) return telaMeusPedidos(el);
    const l = (A.pe || []).slice(), pend = l.filter(x => x.status === 'pendente'), hojeS = new Date().toISOString().slice(0, 7);
    const urg = pend.filter(x => x.urgente).length, mesAp = l.filter(x => x.status === 'feito' && (x.respondidoEm || '').slice(0, 7) === hojeS).length, mesRc = l.filter(x => x.status === 'recusado' && (x.respondidoEm || '').slice(0, 7) === hojeS).length;
    let vis = PQ.aba === 'pend' ? pend : PQ.aba === 'resp' ? l.filter(x => x.status !== 'pendente') : l;
    const f = PQ.f.trim().toLowerCase(); if (f) vis = vis.filter(x => [x.empresa, x.nome, x.por, x.motivo, acaoDe(x.acao).n].join(' ').toLowerCase().includes(f));
    if (PQ.aba === 'pend') vis.sort((a, b) => (b.urgente ? 1 : 0) - (a.urgente ? 1 : 0) || (a.em || '').localeCompare(b.em || ''));
    el.innerHTML = `<div class="pq23"><section class="pq23-hero"><span class="pq23-hi">${SV(IC.pedido, 26)}</span><div><h2>Pedidos da equipe</h2><p>O que a equipe pede em "Pedir ao administrador" chega aqui. Aprovar faz a ação na hora, como se você clicasse na ficha da empresa. Renovação e exclusão abrem o seu formulário: nada de cobrança acontece só com o pedido.</p></div><div class="pq23-ha"><button class="btn sec" id="pq-chat">${SV(IC.chat, 16)} Chat da equipe</button></div></section>
      <div class="pq23-n"><div class="${pend.length ? 'at' : ''}"><b>${pend.length}</b><span>aguardando você</span></div><div class="${urg ? 'urg' : ''}"><b>${urg}</b><span>urgentes</span></div><div><b>${mesAp}</b><span>aprovados no mês</span></div><div><b>${mesRc}</b><span>recusados no mês</span></div></div>
      <section class="panel pq23-p"><div class="pq23-bar"><div class="ca-tabs" role="tablist">${[['pend', `Aguardando (${pend.length})`], ['resp', 'Respondidos'], ['todos', 'Todos']].map(([k, n]) => `<button role="tab" aria-selected="${k === PQ.aba}" class="${k === PQ.aba ? 'on' : ''}" data-pqa="${k}">${n}</button>`).join('')}</div><input class="inp" id="pq-f" placeholder="Buscar empresa, pessoa ou motivo" value="${esc(PQ.f)}"></div>
      ${vis.length ? `<div class="pq23-l">${vis.slice(0, 80).map(x => cartao(x)).join('')}</div>` : `<div class="pq23-vz">${SV(IC.escudo, 34)}<b>${PQ.aba === 'pend' ? 'Nenhum pedido aguardando você' : 'Nenhum pedido aqui'}</b><span>${PQ.aba === 'pend' ? 'Quando alguém da equipe pedir para bloquear, liberar prazo, renovar ou trocar o plano, aparece aqui e no aviso do topo.' : 'Os pedidos respondidos ficam guardados com quem aprovou, quando e o que foi feito.'}</span></div>`}</section></div>`;
    ligarCartoes(el);
    $$('[data-pqa]', el).forEach(b => b.onclick = () => { PQ.aba = b.dataset.pqa; telaPedidos(el); });
    const fi = $('#pq-f', el); fi.oninput = () => { PQ.f = fi.value; const pos = fi.selectionStart; telaPedidos(el); const n = $('#pq-f', el); n.focus(); try { n.setSelectionRange(pos, pos); } catch (e) { } };
    $('#pq-chat', el).onclick = () => go('chatx');
    vistoPe();
  }
  function ligarCartoes(el) {
    $$('[data-pqok]', el).forEach(b => b.onclick = () => aprovar(b.dataset.pqok));
    $$('[data-pqrc]', el).forEach(b => b.onclick = () => recusar(b.dataset.pqrc));
    $$('[data-pqmf]', el).forEach(b => b.onclick = () => { const x = (A.pe || []).find(y => y.id === b.dataset.pqmf); if (x) concluirManual(x); });
    $$('[data-pqnex]', el).forEach(b => b.onclick = () => W.open('nex-dono.html', '_blank', 'noopener'));
    $$('[data-pqab]', el).forEach(b => b.onclick = () => { const x = (A.pe || []).find(y => y.id === b.dataset.pqab), t = x && tById(x.tid); if (!t) return toast('Empresa não encontrada.', true); detalhes(t); });
    $$('[data-pqch]', el).forEach(b => b.onclick = () => { CH.abrir = String(b.dataset.pqch || '').toLowerCase(); go('chatx'); });
  }

  /* ---------------- tela: Meus pedidos (equipe) ---------------- */
  function telaMeusPedidos(el) {
    const l = (A.pe || []).filter(x => x.porUid === A.uid || dono()), pend = l.filter(x => x.status === 'pendente');
    el.innerHTML = `<div class="pq23"><section class="pq23-hero"><span class="pq23-hi">${SV(IC.pedido, 26)}</span><div><h2>Meus pedidos à proprietária</h2><p>Bloquear, colocar em somente leitura, liberar prazo, renovar, trocar o plano ou excluir uma empresa é com a proprietária. Peça aqui ou no botão "Pedir ao administrador" da empresa. Quando ela responder, você recebe o aviso na tela.</p></div><div class="pq23-ha"><button class="btn" id="pq-novo">${SV(IC.mais, 16)} Novo pedido</button><button class="btn sec" id="pq-chat">${SV(IC.chat, 16)} Chat interno</button></div></section>
      <div class="pq23-n"><div class="${pend.length ? 'at' : ''}"><b>${pend.length}</b><span>aguardando a proprietária</span></div><div><b>${l.filter(x => x.status === 'feito').length}</b><span>aprovados</span></div><div><b>${l.filter(x => x.status === 'recusado').length}</b><span>recusados</span></div></div>
      <section class="panel pq23-p">${l.length ? `<div class="pq23-l">${l.slice(0, 60).map(x => cartao(x, true)).join('')}</div>` : `<div class="pq23-vz">${SV(IC.pedido, 34)}<b>Você ainda não fez pedidos</b><span>Use "Novo pedido" ou o botão "Pedir ao administrador" na ficha da empresa.</span></div>`}</section></div>`;
    $('#pq-novo', el).onclick = () => pedirNovo(null);
    $('#pq-chat', el).onclick = () => go('eqchat');
    lsS('nx:peVisto:' + A.uid, agoraISO()); badges();
  }

  /* ---------------- formulário de pedido (equipe) ---------------- */
  function pedirNovo(t, acao0) {
    const emp = (A.tenants || []).slice().sort((a, b) => String(a.nome).localeCompare(String(b.nome)));
    const planos = typeof PLANOS !== 'undefined' ? Object.entries(PLANOS).map(([k, p]) => [k, `${p.nome} (${brl(p.preco || 0)}/mês)`]) : [];
    const acs = Object.entries(ACOES).filter(([k]) => k !== 'comissao').map(([k, v]) => [k, v.n]);
    modal(t ? `Pedir ao administrador · ${t.nome}` : 'Novo pedido à proprietária', `<p class="hint" style="margin-top:0">Quem bloqueia, suspende, libera prazo, renova ou troca o plano é a proprietária. O pedido chega para ela na hora, em Pedidos da equipe, e ela aprova ou recusa. Você acompanha em Meus pedidos.</p>
      ${t ? '' : `<div class="fld"><label for="pe-t">Empresa</label><select class="inp" id="pe-t"><option value="">Escolha a empresa</option>${emp.map(e => `<option value="${esc(e.id)}">${esc(e.nome)}</option>`).join('')}</select></div>`}
      <div class="fld"><label for="pe-a">O que precisa ser feito</label><select class="inp" id="pe-a">${opts(acs, acao0 || 'bloquear')}</select></div>
      <div class="fld" id="pe-xp" style="display:none"><label for="pe-p">Plano novo</label><select class="inp" id="pe-p">${opts(planos, '')}</select></div>
      <div class="fld" id="pe-xd" style="display:none"><label for="pe-tel">WhatsApp novo da empresa (se for isso)</label><input class="inp" id="pe-tel" inputmode="tel" placeholder="Só números, com DDD"></div>
      <div class="fld"><label for="pe-m">Motivo e detalhes</label><textarea class="inp" id="pe-m" rows="4" maxlength="1000" placeholder="Ex.: cliente pediu para suspender até o dia 20; comprovante do PIX enviado no chat do protocolo 2610…"></textarea></div>
      <label class="row" style="gap:8px"><input type="checkbox" id="pe-u"> É urgente</label>`,
      { foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="pe-ok">Enviar pedido</button>', onMount: m => {
        const sel = $('#pe-a', m), mostra = () => { $('#pe-xp', m).style.display = sel.value === 'plano' ? '' : 'none'; $('#pe-xd', m).style.display = sel.value === 'dados' ? '' : 'none'; }; sel.onchange = mostra; mostra();
        setTimeout(() => { try { const mm = m.closest('.modal') || document; mm.querySelectorAll('.modal-h *').forEach(e => { if (e.children.length === 0 && /sua central/.test(e.textContent)) e.textContent = 'A proprietária recebe o pedido na hora e você acompanha a resposta em Meus pedidos.'; }); } catch (e) { } }, 60);
        if (t && $('#pe-p', m)) { const o = [...$('#pe-p', m).options].find(o => o.value !== t.plano); if (o) $('#pe-p', m).value = o.value; }
        $('#pe-ok', m).onclick = async () => {
          const tt = t || tById(($('#pe-t', m) || {}).value || ''); if (!tt) return toast('Escolha a empresa.', true);
          const motivo = $('#pe-m', m).value.trim(); if (motivo.length < 5) return toast('Explique o motivo do pedido.', true);
          const acao = sel.value, d = { tid: tt.id, empresa: tt.nome, acao, motivo: motivo.slice(0, 1000), urgente: $('#pe-u', m).checked, porUid: A.uid, por: A.user.email, nome: (A.membro && A.membro.nome) || A.user.email, papel: papelAtual(), em: agoraISO(), status: 'pendente' };
          if (acao === 'plano') { const p = $('#pe-p', m).value; if (p === tt.plano) return toast('A empresa já está nesse plano.', true); d.plano = p; }
          if (acao === 'dados') { const tel = $('#pe-tel', m).value.replace(/\D/g, ''); if (tel) { if (tel.length < 10) return toast('WhatsApp com DDD, só números.', true); d.dados = { telefone: tel }; } }
          const b = $('#pe-ok', m); b.disabled = true;
          try { await FB.db.collection('pedidosEquipe').add(d); closeModal(true); toast('Pedido enviado. A proprietária responde e você vê em Meus pedidos.'); try { logEq('pedido', `${acaoDe(acao).n} · ${tt.nome}`); } catch (e) { } }
          catch (e) { b.disabled = false; toast(e.code === 'permission-denied' ? 'Sem permissão para enviar com este login. Fale com a proprietária.' : 'Não foi possível enviar: ' + (e.code || e.message), true); }
        };
      } });
  }
  try { pedirAoAdm = function (t, acao0) { return pedirNovo(t, acao0); }; } catch (e) { }
  try { pedidosEquipeModal = function () { go('peqx'); }; } catch (e) { }

  /* faixa do topo (proprietária): sem emoji e levando para a tela */
  try { peAviso = function () {
    const pend = dono() ? (A.pe || []).filter(x => x.status === 'pendente') : [], n = pend.length; let bar = $('#pe-alerta'); const main = $('.main');
    if (!n || !main || modoEq() || A.view === 'peqx') { if (bar) bar.remove(); return; }
    const urg = pend.some(x => x.urgente), tx = `<span class="pq23-bi">${SV(urg ? IC.alerta : IC.pedido, 16)}</span><b>${n} pedido${n > 1 ? 's' : ''} da equipe aguardando você${urg ? ' (urgente)' : ''}</b><span style="flex:1;font-size:13px">${esc(pend.slice(0, 2).map(x => `${acaoDe(x.acao).n} · ${x.empresa}`).join(' | '))}</span><button class="btn sm" id="pe-ver">Ver pedidos</button>`;
    if (!bar) { const sa = $('#sup-alerta'); (sa || main.firstElementChild).insertAdjacentHTML(sa ? 'afterend' : 'beforebegin', `<div id="pe-alerta" role="status">${tx}</div>`); bar = $('#pe-alerta'); } else if (bar.dataset.k !== n + '|' + urg) bar.innerHTML = tx;
    bar.dataset.k = n + '|' + urg; bar.dataset.n = n; const v = $('#pe-ver'); if (v) v.onclick = () => go('peqx');
  }; } catch (e) { }

  /* ===================== CHAT INTERNO ===================== */
  const CH = { convs: {}, todosEq: null, meuEq: null, aberta: null, msgs: [], unMsg: null, erro: '', membros: null, abrir: '', ouvindo: false, visto: {}, lista: !matchMedia('(max-width:820px)').matches };
  const convNome = c => c === 'todos' ? 'Toda a equipe' : ((CH.membros && CH.membros[c] && CH.membros[c].nome) || (CH.convs[c] && CH.convs[c].nome) || c);
  const minhaConv = () => euEmail();
  function ouvirChat() {
    if (CH.ouvindo || !FB_ON || !A.user) return; CH.ouvindo = true; let ini = true;
    const erro = e => { CH.erro = (e && e.code) || 'erro'; badges(); if (A.view === 'chatx' || A.view === 'eqchat') rerenderChat(); };
    const avisaNova = (c, d) => { if (!d || !d.ultimaEm || ini) return; const seu = String(d.ultimaPorEmail || '').toLowerCase() === euEmail(); if (seu) return;
      if ((A.view === 'chatx' || A.view === 'eqchat') && CH.aberta === c && vis()) return; if (CH.visto[c] === d.ultimaEm) return; CH.visto[c] = d.ultimaEm;
      toast(`Mensagem de ${d.ultimaPor || 'alguém'}${c === 'todos' ? ' (Toda a equipe)' : ''}: ${String(d.ultima || '').slice(0, 70)}`); };
    let un;
    if (dono()) un = FB.db.collection('chatEquipe').onSnapshot(s => { CH.erro = ''; const novo = {}; s.docs.forEach(x => { novo[x.id] = { id: x.id, ...x.data() }; }); Object.keys(novo).forEach(k => { const a = CH.convs[k], b = novo[k]; if (!a || a.ultimaEm !== b.ultimaEm) avisaNova(k, b); }); CH.convs = novo; ini = false; badges(); if (A.view === 'chatx') rerenderChat(true); }, erro);
    else { const u1 = FB.db.doc(`chatEquipe/${minhaConv()}`).onSnapshot(s => { CH.erro = ''; const d = s.exists ? { id: s.id, ...s.data() } : null; if (d && (!CH.convs[s.id] || CH.convs[s.id].ultimaEm !== d.ultimaEm)) avisaNova(s.id, d); if (d) CH.convs[s.id] = d; badges(); if (A.view === 'eqchat') rerenderChat(true); }, erro);
      const u2 = FB.db.doc('chatEquipe/todos').onSnapshot(s => { const d = s.exists ? { id: s.id, ...s.data() } : null; if (d && (!CH.convs.todos || CH.convs.todos.ultimaEm !== d.ultimaEm)) avisaNova('todos', d); if (d) CH.convs.todos = d; ini = false; badges(); if (A.view === 'eqchat') rerenderChat(true); }, erro);
      un = () => { u1(); u2(); }; setTimeout(() => { ini = false; }, 2500); }
    A.unsub.push(() => { try { un(); } catch (e) { } CH.ouvindo = false; CH.convs = {}; pararMsgs(); });
  }
  const naoLidas = c => { const d = CH.convs[c]; if (!d || !d.ultimaEm) return 0; if (String(d.ultimaPorEmail || '').toLowerCase() === euEmail()) return 0;
    if (c === 'todos') return (lsG('nx:chatLido:todos:' + euEmail(), '') < d.ultimaEm) ? Math.max(1, dono() ? +d.naoLidoDono || 1 : 1) : 0;
    return dono() ? (+d.naoLidoDono || 0) : (+d.naoLidoEq || 0); };
  const totalNaoLidas = () => Object.keys(CH.convs).reduce((s, c) => s + naoLidas(c), 0);
  function pararMsgs() { if (CH.unMsg) { try { CH.unMsg(); } catch (e) { } CH.unMsg = null; } CH.msgs = []; }
  function abrirConv(c) {
    if (CH.aberta === c && CH.unMsg) return; pararMsgs(); CH.aberta = c; CH.msgsOk = false;
    CH.unMsg = FB.db.collection(`chatEquipe/${c}/msgs`).orderBy('em', 'desc').limit(150).onSnapshot(s => { CH.msgs = s.docs.map(d => ({ id: d.id, ...d.data() })).reverse(); CH.msgsOk = true; CH.erroMsg = ''; desenharMsgs(); marcarLida(c); }, e => { CH.erroMsg = (e && e.code) || 'erro'; CH.msgsOk = true; desenharMsgs(); });
  }
  function marcarLida(c) {
    if (!vis() || CH.aberta !== c || !(A.view === 'chatx' || A.view === 'eqchat')) return; const d = CH.convs[c];
    if (c === 'todos') { if (d && d.ultimaEm) lsS('nx:chatLido:todos:' + euEmail(), d.ultimaEm); if (dono() && d && +d.naoLidoDono) FB.db.doc('chatEquipe/todos').set({ naoLidoDono: 0, lidoDonoEm: agoraISO() }, { merge: true }).catch(() => { }); badges(); return; }
    if (!d) return; const campo = dono() ? 'naoLidoDono' : 'naoLidoEq', lido = dono() ? 'lidoDonoEm' : 'lidoEqEm';
    if (+d[campo] || !d[lido] || d[lido] < (d.ultimaEm || '')) FB.db.doc(`chatEquipe/${c}`).set({ [campo]: 0, [lido]: agoraISO() }, { merge: true }).catch(() => { });
    badges();
  }
  document.addEventListener('visibilitychange', () => { if (vis() && CH.aberta) marcarLida(CH.aberta); });
  async function enviar(c, texto) {
    const t = String(texto || '').trim().slice(0, 2000); if (!t) return false;
    const em = agoraISO(), de = dono() ? 'dono' : 'equipe', nome = dono() ? ((A.membro && A.membro.nome) || 'Proprietária') : euNome();
    const msg = { t, de, uid: A.uid, email: euEmail(), nome, papel: dono() ? 'dono' : papelAtual(), em };
    const conv = { ultima: t.slice(0, 140), ultimaEm: em, ultimaDe: de, ultimaPor: nome, ultimaPorEmail: euEmail() };
    if (c === 'todos') conv.nome = 'Toda a equipe'; else if (!dono()) Object.assign(conv, { email: euEmail(), nome, papel: papelAtual() }); else { const mb = (CH.membros || {})[c]; Object.assign(conv, { email: c, nome: (mb && mb.nome) || convNome(c), papel: (mb && mb.papel) || '' }); }
    if (de === 'dono') conv.naoLidoEq = FV().increment(1); else conv.naoLidoDono = FV().increment(1);
    try { await FB.db.collection(`chatEquipe/${c}/msgs`).add(msg); await FB.db.doc(`chatEquipe/${c}`).set(conv, { merge: true }); return true; }
    catch (e) { toast(e.code === 'permission-denied' ? 'O chat ainda não está liberado: falta colar as regras novas do Firebase (pacote v15).' : 'Não foi possível enviar: ' + (e.code || e.message), true); return false; }
  }
  async function carregarMembros() {
    if (CH.membros || !dono()) return; CH.membros = {};
    try { const s = await FB.db.doc('plataforma/equipe').get(); const m = (s.exists && s.data().membros) || {}; Object.entries(m).forEach(([e, x]) => { if (x && x.ativo !== false) CH.membros[String(e).toLowerCase()] = { nome: x.nome || e, papel: x.papel || '' }; }); } catch (e) { }
  }
  function listaConvs() {
    if (!dono()) return ['__dono', 'todos'];
    const ks = new Set(['todos', ...Object.keys(CH.membros || {}), ...Object.keys(CH.convs).filter(k => k !== 'todos')]);
    return [...ks].sort((a, b) => a === 'todos' ? -1 : b === 'todos' ? 1 : ((CH.convs[b] || {}).ultimaEm || '').localeCompare((CH.convs[a] || {}).ultimaEm || '') || convNome(a).localeCompare(convNome(b)));
  }
  const idConv = k => k === '__dono' ? minhaConv() : k;
  function itemConv(k) {
    const c = idConv(k), d = CH.convs[c] || {}, n = naoLidas(c), nome = k === '__dono' ? 'Proprietária' : convNome(c), sub = k === '__dono' ? 'Conversa só entre você e a proprietária' : c === 'todos' ? 'Recados para todo mundo' : papelNome((CH.membros && CH.membros[c] && CH.membros[c].papel) || d.papel);
    return `<button class="ch23-i ${CH.aberta === c ? 'on' : ''} ${n ? 'nl' : ''}" data-chc="${esc(k)}"><span class="ch23-av ${c === 'todos' ? 'g' : k === '__dono' ? 'd' : ''}">${c === 'todos' ? SV(IC.grupo, 18) : k === '__dono' ? SV(IC.escudo, 18) : esc(iniciais(nome))}</span><span class="ch23-it"><b>${esc(nome)}</b><span>${d.ultima ? esc((String(d.ultimaPorEmail || '').toLowerCase() === euEmail() ? 'Você: ' : '') + d.ultima) : esc(sub)}</span></span><span class="ch23-im">${d.ultimaEm ? `<span>${esc(quando(d.ultimaEm))}</span>` : ''}${n ? `<b class="ch23-n">${n > 99 ? '99+' : n}</b>` : ''}</span></button>`;
  }
  function telaChat(el) {
    ouvirChat();
    const ks = listaConvs();
    if (CH.abrir) { const a = CH.abrir; CH.abrir = ''; if (ks.includes(a) || dono()) { CH.aberta = null; abrirConv(a); CH.lista = false; } }
    if (!CH.aberta || (!dono() && ![minhaConv(), 'todos'].includes(CH.aberta))) abrirConv(idConv(ks[0])); else if (!CH.unMsg) { const a = CH.aberta; CH.aberta = null; abrirConv(a); }
    const c = CH.aberta;
    const aviso = CH.erro === 'permission-denied' ? `<div class="ch23-av-r">${SV(IC.alerta, 16)}<span><b>O chat ainda não está liberado.</b> Falta colar as regras novas do Firebase (pacote COLAR-TUDO-23-dez-v15, item 2). Depois disso as mensagens aparecem aqui.</span></div>` : '';
    el.innerHTML = `<div class="ch23 ${CH.lista ? 'ls' : 'th'}"><section class="pq23-hero ch23-hero"><span class="pq23-hi">${SV(IC.chat, 26)}</span><div><h2>${dono() ? 'Chat da equipe' : 'Chat interno'}</h2><p>${dono() ? 'Converse com cada pessoa da equipe ou com todo mundo de uma vez. As mensagens ficam guardadas e quem recebe vê o aviso na tela.' : 'Fale com a proprietária sem sair do Portal. Para bloquear, liberar prazo, renovar ou trocar o plano de uma empresa, use Meus pedidos.'}</p></div><div class="pq23-ha">${dono() ? `<button class="btn sec" id="ch-pq">${SV(IC.pedido, 16)} Pedidos da equipe</button>` : `<button class="btn sec" id="ch-pq">${SV(IC.pedido, 16)} Meus pedidos</button>`}</div></section>${aviso}
      <div class="ch23-box"><aside class="ch23-l"><div class="ch23-lh">Conversas</div><div class="ch23-ll">${ks.map(itemConv).join('')}</div></aside>
      <section class="ch23-t"><header class="ch23-th"><button class="ch23-vt" id="ch-vt" aria-label="Voltar para as conversas">${SV(IC.voltar, 18)}</button><span class="ch23-av ${c === 'todos' ? 'g' : !dono() ? 'd' : ''}">${c === 'todos' ? SV(IC.grupo, 18) : !dono() ? SV(IC.escudo, 18) : esc(iniciais(convNome(c)))}</span><div><b>${esc(!dono() && c !== 'todos' ? 'Proprietária' : convNome(c))}</b><span>${c === 'todos' ? 'Todos da equipe e a proprietária leem' : dono() ? esc(c) : 'Só você e a proprietária leem'}</span></div></header>
        <div class="ch23-ms" id="ch-ms" aria-live="polite"></div>
        <form class="ch23-f" id="ch-f"><textarea class="inp" id="ch-tx" rows="1" maxlength="2000" placeholder="Escreva uma mensagem"></textarea><button class="btn" id="ch-ok" aria-label="Enviar">${SV(IC.enviar, 17)}<span>Enviar</span></button></form><p class="ch23-dica">Enter envia. Shift + Enter pula linha.</p></section></div></div>`;
    $$('[data-chc]', el).forEach(b => b.onclick = () => { abrirConv(idConv(b.dataset.chc)); CH.lista = false; telaChat(el); setTimeout(() => { const t = $('#ch-tx'); if (t && !matchMedia('(max-width:820px)').matches) t.focus(); }, 30); });
    $('#ch-vt', el).onclick = () => { CH.lista = true; telaChat(el); };
    $('#ch-pq', el).onclick = () => go(dono() ? 'peqx' : 'meusp');
    const tx = $('#ch-tx', el), f = $('#ch-f', el);
    if (CH.rasc && CH.rasc[c]) tx.value = CH.rasc[c];
    const cresce = () => { tx.style.height = 'auto'; tx.style.height = Math.min(140, tx.scrollHeight) + 'px'; };
    tx.oninput = () => { (CH.rasc = CH.rasc || {})[c] = tx.value; cresce(); };
    tx.onkeydown = e => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); f.requestSubmit(); } };
    f.onsubmit = async e => { e.preventDefault(); const v = tx.value; if (!v.trim()) return; const b = $('#ch-ok', el); b.disabled = true; const ok = await enviar(c, v); b.disabled = false; if (ok) { tx.value = ''; (CH.rasc || {})[c] = ''; cresce(); tx.focus(); } };
    desenharMsgs(); marcarLida(c);
  }
  function desenharMsgs() {
    const box = document.getElementById('ch-ms'); if (!box) return; const c = CH.aberta, d = CH.convs[c] || {};
    if (!CH.msgsOk) { box.innerHTML = '<div class="ch23-vz"><span>Carregando…</span></div>'; return; }
    if (CH.erroMsg === 'permission-denied' || (!CH.msgs.length && CH.erro === 'permission-denied')) { box.innerHTML = `<div class="ch23-vz">${SV(IC.cadeado, 30)}<b>Chat ainda não liberado</b><span>Depois de colar as regras novas do Firebase, as mensagens aparecem aqui.</span></div>`; return; }
    if (!CH.msgs.length) { box.innerHTML = `<div class="ch23-vz">${SV(IC.chat, 30)}<b>Nenhuma mensagem ainda</b><span>${c === 'todos' ? 'Escreva um recado para toda a equipe.' : dono() ? 'Escreva a primeira mensagem para ' + esc(convNome(c)) + '.' : 'Escreva a primeira mensagem para a proprietária.'}</span></div>`; return; }
    const perto = box.scrollHeight - box.scrollTop - box.clientHeight < 80 || !box.dataset.ok; let dia = '';
    const lidoOutro = c === 'todos' ? '' : dono() ? (d.lidoEqEm || '') : (d.lidoDonoEm || '');
    const ultMinha = [...CH.msgs].reverse().find(m => String(m.email || '').toLowerCase() === euEmail());
    box.innerHTML = CH.msgs.map(m => { const minha = String(m.email || '').toLowerCase() === euEmail(), dd = new Date(m.em), dk = isNaN(dd) ? '' : dd.toDateString(); let sep = '';
      if (dk && dk !== dia) { dia = dk; const h = new Date(); sep = `<div class="ch23-dia"><span>${dk === h.toDateString() ? 'Hoje' : dk === new Date(h - 864e5).toDateString() ? 'Ontem' : dd.toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'long' })}</span></div>`; }
      const visto = minha && ultMinha && ultMinha.id === m.id && lidoOutro && lidoOutro >= m.em;
      return `${sep}<div class="ch23-m ${minha ? 'eu' : ''} ${m.de === 'dono' ? 'dn' : ''}">${!minha ? `<span class="ch23-mq">${esc(m.de === 'dono' ? (m.nome && m.nome !== 'Proprietária' ? m.nome + ' · Proprietária' : 'Proprietária') : (m.nome || m.email || '') + ' · ' + papelNome(m.papel))}</span>` : ''}<div class="ch23-b">${esc(m.t).replace(/\n/g, '<br>')}</div><span class="ch23-mt">${esc(isNaN(dd) ? '' : dd.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }))}${visto ? ` · <span class="ch23-vs">${SV(IC.visto, 13)} Visto</span>` : ''}</span></div>`; }).join('');
    box.dataset.ok = 1; if (perto) box.scrollTop = box.scrollHeight;
  }
  function rerenderChat(soLista) {
    const el = document.getElementById('view'); if (!el) return; if (!el.querySelector('.ch23')) return;
    if (soLista) { const ll = el.querySelector('.ch23-ll'); if (ll) { const ks = listaConvs(); ll.innerHTML = ks.map(itemConv).join(''); $$('[data-chc]', el).forEach(b => b.onclick = () => { abrirConv(idConv(b.dataset.chc)); CH.lista = false; telaChat(el); }); } desenharMsgs(); if (CH.aberta) marcarLida(CH.aberta); return; }
    telaChat(el);
  }

  /* ===================== menu, telas e contadores ===================== */
  const TELAS = { peqx: ['Pedidos da equipe', IC.pedido], chatx: ['Chat da equipe', IC.chat], meusp: ['Meus pedidos', IC.pedido], eqchat: ['Chat interno', IC.chat] };
  try { ICO.peqx = IC.pedido; ICO.chatx = IC.chat; } catch (e) { }
  try { const g = MENU_GRUPOS.find(x => x[0] === 'PLATAFORMA'); if (g) { ['chatx', 'peqx'].forEach(k => { if (!g[1].includes(k)) { const i = g[1].indexOf('equipe'); g[1].splice(i > -1 ? i + 1 : 0, 0, k); } }); } } catch (e) { }
  function botoes() {
    try {
      const nav = document.querySelector('.side .nav'); if (!nav || !A.user) return;
      const meus = modoEq() ? ['meusp', 'eqchat'] : dono() ? ['peqx', 'chatx'] : [];
      const sobrou = [...nav.querySelectorAll('button[data-v="peqx"],button[data-v="chatx"],button[data-v="meusp"],button[data-v="eqchat"]')].filter(b => !meus.includes(b.dataset.v)); sobrou.forEach(b => b.remove());
      let novo = false;
      meus.forEach((k, i) => { if (nav.querySelector(`button[data-v="${k}"]`)) return; novo = true;
        const b = document.createElement('button'); b.dataset.v = k; b.innerHTML = `${ic(TELAS[k][1])}<span>${TELAS[k][0]}</span><span class="bdg" id="bdg-${k}"></span>`; b.onclick = () => go(k); if (A.view === k) b.classList.add('on');
        if (modoEq()) { const ref = nav.querySelector(`button[data-v="${meus[i - 1]}"]`) || nav.querySelector('button[data-v="central"]'); if (ref) ref.after(b); else nav.prepend(b); }
        else { const ref = nav.querySelector(`button[data-v="${meus[i - 1]}"]`) || nav.querySelector('button[data-v="equipe"]'); if (ref) ref.after(b); else nav.appendChild(b); } });
      if (novo && !modoEq() && typeof agruparMenu === 'function') agruparMenu();
      badges();
    } catch (e) { self.__eng && __eng(e); }
  }
  function badges() {
    try {
      const pe = dono() && !modoEq() ? (A.pe || []).filter(x => x.status === 'pendente').length : 0;
      const visto = lsG('nx:peVisto:' + A.uid, ''), resp = !dono() || modoEq() ? (A.pe || []).filter(x => x.porUid === A.uid && x.status !== 'pendente' && (x.respondidoEm || '') > visto).length : 0;
      const ch = totalNaoLidas();
      const set = (k, n) => { const b = document.getElementById('bdg-' + k); if (b && b.textContent !== (n ? String(n) : '')) b.textContent = n ? String(n) : ''; };
      set('peqx', pe); set('chatx', ch); set('meusp', resp); set('eqchat', ch);
      if (typeof menuBadges === 'function') menuBadges();
    } catch (e) { }
  }
  function vistoPe() { lsS('nx:peVisto:' + A.uid, agoraISO()); badges(); }
  { const _go = go; go = function (v, ms) {
    if (!TELAS[v]) { if (v !== A.view) { /* sai do chat: para de ouvir as mensagens da conversa */ if (A.view === 'chatx' || A.view === 'eqchat') pararMsgs(); } return _go.apply(this, arguments); }
    if (v === 'chatx' && modoEq()) v = 'eqchat'; if (v === 'eqchat' && !modoEq()) v = 'chatx'; if (v === 'peqx' && modoEq()) v = 'meusp'; if (v === 'meusp' && !modoEq()) v = 'peqx';
    const el = $('#view'); if (!el) return;
    if (ms && A.view === v && (v === 'chatx' || v === 'eqchat') && el.querySelector('.ch23')) { rerenderChat(true); return; }
    const sc = $('.content') ? $('.content').scrollTop : 0;
    A.view = v; try { $('#side').classList.remove('open'); } catch (e) { }
    $$('.side .nav button[data-v]').forEach(b => b.classList.toggle('on', b.dataset.v === v)); const tv = $('#t-view'); if (tv) tv.textContent = TELAS[v][0];
    try { if (typeof abrirGrupoMenu === 'function' && typeof menuGrupoDe === 'function' && menuGrupoDe(v)) abrirGrupoMenu(menuGrupoDe(v), true); } catch (e) { }
    el.innerHTML = '';
    if (v === 'chatx' || v === 'eqchat') { carregarMembros().then(() => { if (A.view === v) { telaChat(el); } }); telaChat(el); }
    else if (v === 'peqx') telaPedidos(el); else telaMeusPedidos(el);
    try { $('.content').scrollTop = ms ? sc : 0; } catch (e) { }
    try { peAviso(); } catch (e) { }
  }; }
  function redesenharPq() { const el = $('#view'); if (!el || !semModal()) return; if (A.view === 'peqx') { const sc = $('.content').scrollTop; telaPedidos(el); $('.content').scrollTop = sc; } else if (A.view === 'meusp') { const sc = $('.content').scrollTop; telaMeusPedidos(el); $('.content').scrollTop = sc; } }
  /* [27/12] o Meu dia do Painel do Dono aprova e recusa daqui (meu-dia-27dez.js) */
  W.nxPedEq = { aprovar, recusar, feito: id => { const x = (A.pe || []).find(y => y.id === id); if (x) concluirManual(x); }, acaoDe, efeito };
  /* quando os pedidos mudam, atualiza a tela aberta */
  let ultPe = null; setInterval(() => { try { if (A.pe !== ultPe) { ultPe = A.pe; badges(); const fi = document.activeElement && document.activeElement.id === 'pq-f'; if (!fi) redesenharPq(); } } catch (e) { } }, 1000);
  setInterval(() => { try { if (A.user && FB_ON) { botoes(); ouvirChat(); } } catch (e) { } }, 1500);
  { const _ra = renderApp; renderApp = function () { const r = _ra.apply(this, arguments); try { botoes(); } catch (e) { } return r; }; }

  /* ---------------- estilo ---------------- */
  if (!document.getElementById('pq23-css')) document.head.insertAdjacentHTML('beforeend', `<style id="pq23-css">
#pe-alerta .pq23-bi{display:inline-grid;place-items:center;width:28px;height:28px;border-radius:9px;background:#FDE7C2;color:#8A4B00;flex:none}
.pq23-hero{position:relative;overflow:hidden;display:flex;gap:18px;align-items:center;flex-wrap:wrap;background:radial-gradient(700px 260px at 90% -20%,#2453D8 0%,rgba(36,83,216,0) 60%),linear-gradient(150deg,#071331,#0B1D4F 60%,#10307E);color:#fff;border-radius:20px;padding:22px 24px;margin-bottom:16px}
.pq23-hero:before{content:"";position:absolute;inset:0;background-image:radial-gradient(rgba(255,255,255,.08) 1px,transparent 1px);background-size:20px 20px;pointer-events:none;mask-image:linear-gradient(90deg,transparent,#000)}
.pq23-hero>*{position:relative}.pq23-hero h2{margin:0 0 6px;color:#fff;font-size:21px}.pq23-hero p{margin:0;color:#C7D4F2;font-size:13.5px;max-width:660px;line-height:1.5}
.pq23-hi{width:50px;height:50px;border-radius:15px;display:grid;place-items:center;background:rgba(255,255,255,.12);flex:none}
.pq23-ha{display:flex;gap:8px;flex-wrap:wrap;margin-left:auto}.pq23-hero .btn.sec{background:rgba(255,255,255,.1);color:#fff;border-color:rgba(255,255,255,.28)}.pq23-hero .btn svg,.pq23-ac .btn svg,.ch23 .btn svg{vertical-align:-3px;margin-right:4px}
.pq23-n{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin-bottom:16px}.pq23-n div{background:var(--card,#fff);border:1px solid var(--line,#E3E8F2);border-radius:16px;padding:14px 16px}.pq23-n b{display:block;font-size:24px;line-height:1.2}.pq23-n span{font-size:12.5px;color:var(--mut,#6B7590)}
.pq23-n .at{border-color:#F5C77A;background:var(--warn-s,#FFF7E6)}.pq23-n .at b{color:#B26A00}.pq23-n .urg{border-color:#F3B0B0;background:var(--bad-s,#FFF3F3)}.pq23-n .urg b{color:var(--bad,#D92D20)}
.pq23-bar{display:flex;gap:12px;align-items:center;flex-wrap:wrap;margin-bottom:14px}.pq23-bar .ca-tabs{margin:0}.pq23-bar #pq-f{max-width:300px;margin-left:auto}
.pq23-l{display:grid;gap:12px}
.pq23-c{border:1px solid var(--line,#E3E8F2);border-radius:16px;padding:16px 18px;background:var(--card,#fff)}.pq23-c.ab{border-left:4px solid #F2A93B}.pq23-c.urg{border-left-color:var(--bad,#D92D20)}
.pq23-h{display:flex;gap:12px;align-items:center;flex-wrap:wrap}.pq23-ic{width:40px;height:40px;border-radius:12px;display:grid;place-items:center;background:var(--pri-s,#EEF3FF);color:var(--pri,#1A5CFF);flex:none}
.pq23-ti{flex:1;min-width:180px;display:flex;flex-direction:column}.pq23-ti b{font-size:15px}.pq23-ti span{font-size:13px;color:var(--mut,#6B7590)}
.pq23-st{display:inline-flex;align-items:center;gap:4px;font-size:12px;font-weight:700;padding:4px 10px;border-radius:99px;background:var(--soft,#F1F4FA)}.pq23-st.warn{background:var(--warn-s,#FFF4E5);color:#9A5B00}.pq23-st.ok{background:var(--ok-s,#E8F7EF);color:#0F7A4A}.pq23-st.bad{background:var(--bad-s,#FDECEC);color:var(--bad,#C62828)}
.pq23-m{margin:12px 0 8px;white-space:pre-wrap;font-size:14px;line-height:1.5}
.pq23-tags{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:8px}.pq23-tag{display:inline-flex;gap:6px;align-items:center;font-size:12.5px;padding:5px 10px;border-radius:10px;background:var(--soft,#F4F6FB);color:var(--txt,#0A1733)}
.pq23-q{display:flex;gap:8px;align-items:center;flex-wrap:wrap;font-size:12.5px;color:var(--mut,#6B7590)}.pq23-q svg{vertical-align:-2px}.pq23-av{width:24px;height:24px;border-radius:8px;display:grid;place-items:center;background:#0B1D4F;color:#fff;font-size:10.5px;font-weight:800}.pq23-dot{width:3px;height:3px;border-radius:9px;background:currentColor;opacity:.5}
.pq23-resp{margin-top:10px;padding:10px 12px;border-radius:12px;display:flex;flex-direction:column;gap:2px;font-size:13px}.pq23-resp.ok{background:var(--ok-s,#EAF8F0)}.pq23-resp.bad{background:var(--bad-s,#FDF0F0)}.pq23-resp.warn{background:var(--warn-s,#FFF6E8)}
.pq23-ac{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-top:12px;padding-top:12px;border-top:1px solid var(--line2,#EEF0F5)}.pq23-ac .pq23-rc{color:var(--bad,#C62828)}
.pq23-vz{display:flex;flex-direction:column;align-items:center;text-align:center;gap:6px;padding:40px 16px;color:var(--mut,#6B7590)}.pq23-vz svg{color:var(--pri,#1A5CFF);opacity:.8}.pq23-vz b{color:var(--txt,#0A1733);font-size:15px}.pq23-vz span{max-width:440px;font-size:13.5px}
.pq23-ap{display:flex;gap:12px;align-items:center;margin-bottom:12px}.pq23-ap div{display:flex;flex-direction:column}.pq23-ap span:not(.pq23-ic){font-size:13px;color:var(--mut,#6B7590)}
.pq23-mot{padding:10px 12px;border-radius:12px;background:var(--soft,#F4F6FB);margin-bottom:10px}.pq23-mot p{margin:4px 0 0;white-space:pre-wrap}
.pq23-ef{padding:12px 14px;border-radius:12px;border:1px solid #BFD3FF;background:var(--pri-s,#EEF3FF)}.pq23-ef p{margin:4px 0 0;font-size:13.5px;line-height:1.5}.pq23-ef.din{border-color:#F5C77A;background:var(--warn-s,#FFF7E6)}
/* chat */
.ch23-av-r{display:flex;gap:10px;align-items:flex-start;padding:12px 14px;border-radius:14px;background:var(--warn-s,#FFF7E6);border:1px solid #F5C77A;color:#7A4500;margin-bottom:14px;font-size:13.5px}.ch23-av-r svg{flex:none;margin-top:1px}
.ch23-box{display:grid;grid-template-columns:300px 1fr;border:1px solid var(--line,#E3E8F2);border-radius:18px;overflow:hidden;background:var(--card,#fff);height:calc(100vh - 330px);min-height:440px}
.ch23-l{border-right:1px solid var(--line,#E3E8F2);display:flex;flex-direction:column;min-height:0}.ch23-lh{padding:14px 16px;font-size:12px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:var(--mut,#6B7590);border-bottom:1px solid var(--line2,#EEF0F5)}.ch23-ll{overflow:auto;flex:1}
.ch23-i{all:unset;box-sizing:border-box;cursor:pointer;display:flex;gap:10px;align-items:center;width:100%;padding:12px 14px;border-bottom:1px solid var(--line2,#EEF0F5)}.ch23-i:hover{background:var(--hover,#F6F8FC)}.ch23-i.on{background:var(--pri-s,#EEF3FF)}.ch23-i:focus-visible{outline:2px solid var(--pri,#1A5CFF);outline-offset:-2px}
.ch23-av{width:38px;height:38px;border-radius:12px;display:grid;place-items:center;background:#0B1D4F;color:#fff;font-size:13px;font-weight:800;flex:none}.ch23-av.g{background:#1A5CFF}.ch23-av.d{background:linear-gradient(140deg,#0B1D4F,#1A5CFF)}
.ch23-it{flex:1;min-width:0;display:flex;flex-direction:column}.ch23-it b{font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.ch23-it span{font-size:12.5px;color:var(--mut,#6B7590);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.ch23-i.nl .ch23-it span{color:var(--txt,#0A1733);font-weight:600}
.ch23-im{display:flex;flex-direction:column;align-items:flex-end;gap:4px;font-size:11px;color:var(--mut,#6B7590)}.ch23-n{min-width:20px;height:20px;padding:0 6px;border-radius:99px;background:#E5484D;color:#fff;font-size:11px;display:grid;place-items:center}
.ch23-t{display:flex;flex-direction:column;min-height:0;min-width:0}.ch23-th{display:flex;gap:10px;align-items:center;padding:12px 16px;border-bottom:1px solid var(--line2,#EEF0F5)}.ch23-th div{display:flex;flex-direction:column;min-width:0}.ch23-th div span{font-size:12px;color:var(--mut,#6B7590)}
.ch23-vt{all:unset;cursor:pointer;display:none;width:34px;height:34px;border-radius:10px;place-items:center}.ch23-vt:hover{background:var(--hover,#F2F4F8)}
.ch23-ms{flex:1;overflow:auto;padding:16px 18px;display:flex;flex-direction:column;gap:8px;background:var(--bg,#F6F8FC)}
.ch23-dia{text-align:center;margin:6px 0}.ch23-dia span{font-size:11.5px;font-weight:700;color:var(--mut,#6B7590);background:var(--card,#fff);border:1px solid var(--line,#E3E8F2);padding:3px 10px;border-radius:99px;text-transform:capitalize}
.ch23-m{max-width:min(560px,78%);display:flex;flex-direction:column;align-items:flex-start;gap:3px}.ch23-m.eu{align-self:flex-end;align-items:flex-end}
.ch23-mq{font-size:11.5px;font-weight:700;color:var(--mut,#6B7590);padding:0 4px}.ch23-m.dn .ch23-mq{color:#1F4FD8}
.ch23-b{padding:9px 13px;border-radius:14px 14px 14px 4px;background:var(--card,#fff);border:1px solid var(--line,#E3E8F2);font-size:14px;line-height:1.45;white-space:normal;word-break:break-word}.ch23-m.eu .ch23-b{background:#1A5CFF;border-color:#1A5CFF;color:#fff;border-radius:14px 14px 4px 14px}
.ch23-mt{font-size:11px;color:var(--mut,#6B7590);padding:0 4px}.ch23-vs{color:#0F9F6E;font-weight:700}.ch23-vs svg{vertical-align:-3px}
.ch23-vz{margin:auto;display:flex;flex-direction:column;align-items:center;text-align:center;gap:6px;color:var(--mut,#6B7590);max-width:340px}.ch23-vz svg{color:var(--pri,#1A5CFF);opacity:.8}.ch23-vz b{color:var(--txt,#0A1733)}
.ch23-f{display:flex;gap:8px;align-items:flex-end;padding:12px 14px 4px;border-top:1px solid var(--line2,#EEF0F5)}.ch23-f textarea{flex:1;resize:none;min-height:42px;max-height:140px;line-height:1.4}.ch23-f .btn{height:42px;display:inline-flex;align-items:center}
.ch23-dica{margin:0;padding:0 16px 10px;font-size:11px;color:var(--mut,#6B7590)}
html[data-theme=dark] .ch23-m.eu .ch23-b{background:#2F6BFF;border-color:#2F6BFF}html[data-theme=dark] .pq23-av,html[data-theme=dark] .ch23-av{background:#1B3366}
@media (max-width:820px){.ch23-box{grid-template-columns:1fr;height:calc(100vh - 190px);height:calc(100dvh - 190px);min-height:360px}.ch23-hero{display:none}.ch23.ls .ch23-t{display:none}.ch23.th .ch23-l{display:none}.ch23-vt{display:grid}.ch23-hero p{display:none}.pq23-bar #pq-f{max-width:none;margin-left:0;width:100%}.ch23-f .btn span{display:none}.ch23-f .btn svg{margin:0}}
</style>`);
  botoes();
})();
