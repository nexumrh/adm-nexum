/* =====================================================================
   NEX dono (27/12): Feedbacks e planos de ação + Avaliação do período de teste
   1. EQUIPE > Feedbacks e planos: no mês escolhido, quem já recebeu o feedback, quem deu ciência e os planos
      de ação (vencendo, atrasados, feitos para confirmar). "Dar feedback" registra pontos fortes, o que melhorar,
      o combinado para o próximo mês e até 8 ações com prazo. A pessoa lê na aba Feedback do NEX, dá ciência e
      marca cada ação como feita; aqui você confirma.
      Banco (sem regra nova): nexAvisos/fb_<mês>_<chave> (tipo 'feedback', só para a pessoa), nexCiencias (ciência),
      nexRotinaFeitos com rotinaId 'plano-<id>-<n>' (a pessoa marcou a ação como feita). Depois da ciência, o texto
      do feedback não muda: dá para escrever o acompanhamento e confirmar as ações.
   2. EQUIPE > Período de teste: no fim dos dias pagos de teste, um checklist (pontualidade, aprendizado,
      atendimento, postura) com a decisão de seguir ou não e o motivo. Fica guardado na ficha (nexConfig/avalTeste,
      só a proprietária lê) e aparece em Contratados e acessos. Pode mudar a situação da ficha junto.
   Para voltar como era: tirar a linha <script src="nex-dono-feedback-27dez.js"> do nex-dono.html.
   ===================================================================== */
(function () {
  'use strict';
  if (typeof VIEWS === 'undefined' || typeof MENU === 'undefined') return;
  SV.fala = SV.fala || '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 21l1.9-5.4A8 8 0 1 1 21 12z"/><path d="M8.5 11h7M8.5 14h4"/>';
  SV.checklist = SV.checklist || '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M9 3v3h6V3M8 11l1.5 1.5L12 10M8 16l1.5 1.5L12 15M14 11.5h3M14 16.5h3"/>';
  SV.estrela = SV.estrela || '<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2L3 9.6l6.2-.9z"/>';
  if (!SV.lixo) SV.lixo = '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>';
  const gEq = MENU.find(g => g[0] === 'EQUIPE');
  if (gEq && !gEq[1].some(x => x[0] === 'feedback')) { const i = gEq[1].findIndex(x => x[0] === 'treino'); gEq[1].splice(i >= 0 ? i + 1 : gEq[1].length, 0, ['feedback', 'Feedbacks e planos', 'fala'], ['avalteste', 'Período de teste', 'checklist']); }
  const css = document.createElement('style');
  css.textContent = `.fb27k{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;margin-bottom:16px}.fb27k>div{background:#fff;border:1px solid var(--line);border-radius:14px;padding:14px 16px}.fb27k small{display:block;font-size:11px;font-weight:700;letter-spacing:.08em;color:var(--muted);text-transform:uppercase}.fb27k b{display:block;font-size:22px;margin-top:3px}.fb27k span{font-size:12.5px;color:var(--muted)}
.fb27-pl{display:grid;gap:8px}.fb27-pi{display:grid;grid-template-columns:1fr 150px auto;gap:8px;align-items:center}@media(max-width:620px){.fb27-pi{grid-template-columns:1fr}}
.fb27-num{display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:8px;background:#F7F9FD;border-radius:12px;padding:10px 12px;margin-bottom:12px}.fb27-num small{display:block;font-size:10.5px;font-weight:700;letter-spacing:.06em;color:var(--muted);text-transform:uppercase}.fb27-num b{font-size:15px}
.fb27-ro{border-radius:12px;padding:10px 12px;background:#F7F9FD;margin-bottom:8px}.fb27-ro h4{margin:0 0 4px;font-size:12px;letter-spacing:.06em;text-transform:uppercase;color:var(--muted)}.fb27-ro p{margin:0;white-space:pre-wrap;font-size:14px}
.at27-cr{display:grid;grid-template-columns:150px 1fr;gap:10px;align-items:start;padding:10px 0;border-bottom:1px solid var(--line)}.at27-cr:last-child{border-bottom:0}@media(max-width:620px){.at27-cr{grid-template-columns:1fr}}
.at27-op{display:inline-flex;background:#E8EDF8;border-radius:11px;padding:3px;gap:2px;flex-wrap:wrap}.at27-op label{cursor:pointer;padding:6px 11px;border-radius:9px;font-size:13px;font-weight:600;color:#475467;display:inline-flex;gap:6px;align-items:center}.at27-op input{position:absolute;opacity:0;pointer-events:none}.at27-op label:has(input:checked){background:#fff;color:var(--navy);box-shadow:0 1px 2px rgba(16,24,40,.08)}.at27-op label:has(input:focus-visible){outline:2px solid #1A5CFF}
.at27-dec{display:grid;grid-template-columns:1fr 1fr;gap:10px}.at27-dec label{border:1.5px solid var(--line);border-radius:14px;padding:12px 14px;cursor:pointer;display:flex;gap:10px;align-items:flex-start;font-size:14px}.at27-dec label:has(input:checked){border-color:#1A5CFF;background:#F3F6FF}.at27-dec input{margin-top:2px;accent-color:#1A5CFF}
.at27-dica{font-size:12.5px;color:#1E3A8A;background:#EEF3FF;border-radius:9px;padding:6px 9px;margin-top:6px}`;
  document.head.appendChild(css);

  const RG = 'COLAR-TUDO mais nova';
  const semRegra = e => /permission|insufficient/i.test((e && (e.code || e.message)) || '');
  const meuEmail = () => FB.auth.currentUser.email.toLowerCase();
  const hoje = () => B.hojeBR();
  const diasAte = d => Math.round((new Date(d + 'T12:00:00') - new Date(hoje() + 'T12:00:00')) / 864e5);
  const fbId = (mes, email) => 'fb_' + mes + '_' + B.ch(email);
  const planoId = (f, i) => 'plano-' + f.id + '-' + i;

  /* ---------- dados ---------- */
  D.fbFeitos = []; D.aval = {}; D.pontoTeste = []; D.fbErro = {};
  const _carregar = carregar;
  carregar = async function () {
    const r = await _carregar.apply(this, arguments);
    const pega = async (k, fn) => { try { const v = await fn(); D.fbErro[k] = null; return v; } catch (e) { D.fbErro[k] = e; return null; } };
    const inis = D.pessoas.map(p => (cadDe(p.email) || {})).filter(c => c.situacao === 'teste' && c.inicioTeste).map(c => c.inicioTeste).sort();
    const [fe, av, pt] = await Promise.all([
      pega('feitos', async () => (await FB.db.collection('nexRotinaFeitos').where('rotinaId', '>=', 'plano-').where('rotinaId', '<', 'plano.').get()).docs.map(d => ({ id: d.id, ...d.data() }))),
      pega('aval', async () => { const s = await FB.db.doc('nexConfig/avalTeste').get(); return s.exists ? (s.data().itens || {}) : {}; }),
      inis.length ? pega('ponto', async () => (await FB.db.collection('nexPonto').where('dia', '>=', inis[0]).get()).docs.map(d => ({ id: d.id, ...d.data() }))) : Promise.resolve([])]);
    D.fbFeitos = fe || []; D.aval = av || {}; D.pontoTeste = pt || [];
    return r;
  };
  const feedbacks = () => D.avisos.filter(a => a.tipo === 'feedback' && !a.arquivado);
  const fbDe = (mes, email) => feedbacks().find(a => a.id === fbId(mes, email)) || null;
  const cienciaDe = f => { const c = D.cienc.find(x => x.avisoId === f.id); return c ? (c.em || true) : null; };
  const feitoDe = (f, i) => D.fbFeitos.find(x => x.rotinaId === planoId(f, i)) || null;
  function estado(f, it, i) {
    if (it.ok) return ['ok', 'Concluída'];
    const fz = feitoDe(f, i); if (fz) return ['conf', 'Feita, para confirmar'];
    if (!it.prazo) return ['ab', 'Sem prazo'];
    const n = diasAte(it.prazo); if (n < 0) return ['at', 'Atrasada']; if (n <= 7) return ['vc', n === 0 ? 'Vence hoje' : `Vence em ${n} dia(s)`]; return ['ab', 'No prazo'];
  }
  const PILL = { ok: 'ok', conf: 'wa', at: 'bad', vc: 'wa', ab: 'mu' };
  const todasAcoes = () => { const l = []; feedbacks().forEach(f => (f.plano || []).forEach((it, i) => { const [st, txt] = estado(f, it, i); l.push({ f, it, i, st, txt }); })); return l; };

  /* ---------- 2. período de teste (contas) ---------- */
  const diasTesteCfg = () => +(D.cfg.diasTeste || 3);
  const batidasTeste = email => [...D.pontoTeste, ...D.ponto].filter((b, i, a) => b.email === email && a.findIndex(x => x.id === b.id) === i);
  function testeDe(p) {
    const c = cadDe(p.email) || {}, av = D.aval[B.ch(p.email)] || null, n = diasTesteCfg();
    if (!c.inicioTeste && !av) return null;
    const bs = batidasTeste(p.email), ds = B.diasTeste(bs, c.inicioTeste, n);
    const valido = av && (!c.inicioTeste || (av.inicioTeste || '') === c.inicioTeste);
    return { p, c, av: valido ? av : null, avAntiga: av && !valido ? av : null, dias: ds, n, terminou: ds.length >= n, emTeste: c.situacao === 'teste' };
  }
  const testes = () => D.pessoas.map(testeDe).filter(Boolean);
  const aAvaliar = () => testes().filter(t => t.emTeste && t.terminou && !t.av);

  const _cont = contagens;
  contagens = function () { const n = _cont.apply(this, arguments); try { const a = todasAcoes(); n.feedback = a.filter(x => x.st === 'conf' || x.st === 'at').length; n.avalteste = aAvaliar().length; } catch (e) { } return n; };

  /* ---------- comunicados: feedback não entra na lista ---------- */
  const _avisos = VIEWS.avisos;
  if (_avisos) VIEWS.avisos = el => { const all = D.avisos; D.avisos = all.filter(a => a.tipo !== 'feedback'); try { _avisos(el); } finally { D.avisos = all; } };

  /* ---------- 1. Feedbacks e planos ---------- */
  VIEWS.feedback = el => {
    cab('Feedbacks e planos', 'O feedback do mês de cada pessoa: pontos fortes, o que melhorar, o combinado e o plano de ação com prazo. A pessoa lê no NEX, dá ciência e marca as ações feitas; você confirma.');
    const mes = D.mes, ativos = D.pessoas.filter(p => p.ativo !== false && (cadDe(p.email) || {}).situacao !== 'encerrado');
    const lin = ativos.map(p => { const f = fbDe(mes, p.email); return { p, f, ci: f ? cienciaDe(f) : null }; });
    const acoes = todasAcoes(), conf = acoes.filter(x => x.st === 'conf'), atr = acoes.filter(x => x.st === 'at'), vc = acoes.filter(x => x.st === 'vc');
    const erro = semRegra(D.fbErro.feitos) ? `<div class="alerta wa">${ic('alerta')}<span>Não foi possível ler as ações que a equipe marcou como feitas. Confira se entrou com a conta da proprietária e toque em Atualizar.</span></div>` : '';
    const linhaAcao = x => `<tr><td><b>${esc(pessoa(x.f.email).nome || x.f.email)}</b><div class="un">feedback de ${esc(mesNome(x.f.mes))}</div></td><td>${esc(x.it.acao)}</td><td>${x.it.prazo ? esc(dataBR(x.it.prazo)) : '—'}</td><td><span class="pill ${PILL[x.st]}">${esc(x.txt)}</span>${x.st === 'conf' ? `<div class="un">marcada em ${esc(dataBR(feitoDe(x.f, x.i).dia))}</div>` : ''}</td>
      <td class="n" style="white-space:nowrap">${x.it.ok ? `<button class="btn sec sm" data-fbdes="${esc(x.f.id)}" data-i="${x.i}">Desfazer</button>` : `<button class="btn ${x.st === 'conf' ? '' : 'sec '}sm" data-fbok="${esc(x.f.id)}" data-i="${x.i}">Confirmar feita</button>`}</td></tr>`;
    el.innerHTML = erro + `<div class="fb27k"><div><small>Feedback de ${esc(mesNome(mes))}</small><b>${lin.filter(x => x.f).length} de ${lin.length}</b><span>pessoas já receberam</span></div><div><small>Ciência</small><b>${lin.filter(x => x.ci).length} de ${lin.filter(x => x.f).length}</b><span>leram e deram ciência</span></div><div><small>Para confirmar</small><b>${conf.length}</b><span>ações marcadas como feitas</span></div><div><small>Vencendo e atrasadas</small><b>${vc.length + atr.length}</b><span>${atr.length} atrasada(s), ${vc.length} em até 7 dias</span></div></div>
      <section class="card"><h2>${ic('fala')}Feedback de ${esc(mesNome(mes))}</h2><p class="h">Troque o mês no alto da tela para ver outro mês. Depois que a pessoa dá ciência, o texto fica como foi lido; você ainda pode escrever o acompanhamento e confirmar as ações.</p>
      <div class="tw"><table><thead><tr><th>Pessoa</th><th>Feedback</th><th>Ciência</th><th>Plano de ação</th><th></th></tr></thead><tbody>
      ${lin.map(x => { const pl = x.f ? (x.f.plano || []) : [], st = pl.map((it, i) => estado(x.f, it, i)[0]);
        return `<tr><td><b>${esc(x.p.nome || x.p.email)}</b><div class="un">${esc(x.p.matricula || '')}</div></td>
          <td>${x.f ? `<span class="pill ok">Enviado</span><div class="un">${esc(quando(x.f.enviadoEm || x.f.criadoEm))}</div>` : '<span class="pill mu">Não enviado</span>'}</td>
          <td>${!x.f ? '<span class="un">—</span>' : x.ci ? `<span class="pill ok">Deu ciência</span><div class="un">${esc(typeof x.ci === 'string' ? quando(x.ci) : '')}</div>` : '<span class="pill wa">Aguardando</span>'}</td>
          <td>${!x.f ? '<span class="un">—</span>' : pl.length ? `${st.filter(s => s === 'ok').length} de ${pl.length} concluída(s)${st.includes('at') ? ` · <b style="color:var(--bad)">${st.filter(s => s === 'at').length} atrasada(s)</b>` : ''}${st.includes('conf') ? ` · ${st.filter(s => s === 'conf').length} para confirmar` : ''}` : '<span class="un">sem ações</span>'}</td>
          <td class="n" style="white-space:nowrap">${x.f ? `<button class="btn sec sm" data-fbab="${esc(x.p.email)}">${x.ci ? 'Ver e acompanhar' : 'Ver e editar'}</button>` : `<button class="btn sm" data-fbab="${esc(x.p.email)}">Dar feedback</button>`}</td></tr>`; }).join('') || '<tr><td colspan="5" class="vazio">Ninguém ativo na equipe.</td></tr>'}</tbody></table></div></section>
      <section class="card"><h2>${ic('lista')}Planos de ação para acompanhar</h2><p class="h">Ações feitas para confirmar, atrasadas e as que vencem nos próximos 7 dias, de todos os meses.</p>
      ${conf.length + atr.length + vc.length ? `<div class="tw"><table><thead><tr><th>Pessoa</th><th>Ação</th><th>Prazo</th><th>Situação</th><th></th></tr></thead><tbody>${[...conf, ...atr, ...vc].map(linhaAcao).join('')}</tbody></table></div>` : '<div class="vazio" style="padding:14px">Nada para acompanhar agora.</div>'}</section>`;
    $$('[data-fbab]', el).forEach(b => b.onclick = () => abrirFeedback(pessoa(b.dataset.fbab), mes));
    $$('[data-fbok],[data-fbdes]', el).forEach(b => b.onclick = async () => { const f = feedbacks().find(x => x.id === (b.dataset.fbok || b.dataset.fbdes)); await marcarAcao(f, +b.dataset.i, !!b.dataset.fbok); });
  };
  async function marcarAcao(f, i, ok) {
    if (!f) return; const pl = (f.plano || []).map((x, j) => j === i ? { ...x, ok, okEm: ok ? agoraISO() : null } : x);
    try { await FB.db.collection('nexAvisos').doc(f.id).set({ plano: pl, atualizadoEm: agoraISO() }, { merge: true }); f.plano = pl; toast(ok ? 'Ação confirmada como concluída.' : 'Confirmação desfeita.'); pintar(); } catch (e) { toast(erroTxt(e), true); }
  }
  function numerosHtml(p, mes) {
    const r = B.resumo(D.lanc.filter(l => l.email === p.email), mes, D.fech[mes] && D.fech[mes].fechado);
    const dias = new Set(D.ponto.filter(b => b.email === p.email && b.tipo === 'entrada' && String(b.dia || '').slice(0, 7) === mes).map(b => b.dia)).size;
    let pt = ''; try { if (window.NEXD_EQUIPE && NEXD_EQUIPE.pontoDe && mes === D.mes) { const x = NEXD_EQUIPE.pontoDe(p); if (x.ligado) pt = `<div><small>Faltas e atrasos</small><b>${x.faltas.length} e ${x.atrasos.length}</b></div>`; } } catch (e) { }
    return `<div class="fb27-num"><div><small>Validados no mês</small><b>${r.validados}</b></div><div><small>Valor validado</small><b>${brl(r.valorValidado)}</b></div><div><small>Aguardando validação</small><b>${r.pendentes}</b></div><div><small>Dias com ponto</small><b>${dias}</b></div>${pt}</div>`;
  }
  const textoResumo = o => {
    const pl = (o.plano || []).map(x => `- ${x.acao}${x.prazo ? ` (até ${dataBR(x.prazo)})` : ''}`).join('\n');
    return [o.fortes && 'Pontos fortes: ' + o.fortes, o.melhorar && 'O que melhorar: ' + o.melhorar, o.combinado && 'Combinado para o próximo mês: ' + o.combinado, pl && 'Plano de ação:\n' + pl, 'Abra a aba Feedback no NEX para ler e dar ciência.'].filter(Boolean).join('\n\n').slice(0, 2000);
  };
  function abrirFeedback(p, mes) {
    const f = fbDe(mes, p.email), ci = f ? cienciaDe(f) : null, nome = p.nome || p.email;
    let pl = f ? (f.plano || []).map(x => ({ ...x })) : [{ acao: '', prazo: '' }];
    if (ci) { // depois da ciência: só leitura + acompanhamento
      const ro = (t, v) => v ? `<div class="fb27-ro"><h4>${t}</h4><p>${esc(v)}</p></div>` : '';
      janela(`Feedback de ${nome}: ${mesNome(mes)}`, `<div class="alerta" style="background:#ECFDF3;color:#067647;margin-bottom:10px">${ic('ok')}<span>${esc(nome)} deu ciência${typeof ci === 'string' ? ' em ' + esc(quando(ci)) : ''}. O texto fica como foi lido.</span></div>
        ${ro('Pontos fortes', f.fortes)}${ro('O que melhorar', f.melhorar)}${ro('Combinado para o próximo mês', f.combinado)}
        ${(f.plano || []).length ? `<div class="fb27-ro"><h4>Plano de ação</h4>${f.plano.map((it, i) => { const [st, txt] = estado(f, it, i); return `<div style="display:flex;gap:8px;align-items:center;padding:6px 0"><span style="flex:1"><b>${esc(it.acao)}</b>${it.prazo ? ` · até ${esc(dataBR(it.prazo))}` : ''}</span><span class="pill ${PILL[st]}">${esc(txt)}</span></div>`; }).join('')}</div>` : ''}
        <label class="f">Acompanhamento (a pessoa vê no NEX)<textarea class="inp" id="fbAc" maxlength="1000" rows="3" placeholder="Ex.: conversamos no dia 10, a meta de películas já melhorou.">${esc(f.acompanhamento || '')}</textarea></label>`,
        '<button class="btn sec" data-x>Fechar</button><button class="btn" data-ok>Salvar o acompanhamento</button>', async (m, fe) => {
          await FB.db.collection('nexAvisos').doc(f.id).set({ acompanhamento: $('#fbAc', m).value.trim().slice(0, 1000), atualizadoEm: agoraISO() }, { merge: true }); fe(); toast('Acompanhamento salvo.'); await carregar(); pintar();
        }, null, true);
      return;
    }
    const acaoH = (x, i) => `<div class="fb27-pi" data-pi="${i}"><input class="inp" data-pa maxlength="200" placeholder="O que fazer (ex.: oferecer película em toda venda de celular)" value="${esc(x.acao || '')}" aria-label="Ação ${i + 1}"><input class="inp" data-pp type="date" min="${hoje()}" value="${esc(x.prazo || '')}" aria-label="Prazo da ação ${i + 1}"><button type="button" class="nq-ib" data-px aria-label="Tirar esta ação">${ic('lixo')}</button></div>`;
    const lerPl = m => $$('[data-pi]', m).map(d => ({ acao: $('[data-pa]', d).value.trim().slice(0, 200), prazo: $('[data-pp]', d).value }));
    const pintarPl = m => { $('#fbPl', m).innerHTML = pl.map(acaoH).join(''); $$('[data-px]', m).forEach(b => b.onclick = () => { pl = lerPl(m); pl.splice(+b.closest('[data-pi]').dataset.pi, 1); pintarPl(m); }); $('#fbPa', m).disabled = pl.length >= 8; };
    janela(`${f ? 'Editar o feedback' : 'Dar feedback'}: ${nome}`, `<p class="un" style="margin:0 0 10px">Feedback de <b>${esc(mesNome(mes))}</b>. Só ${esc(nome)} vê no NEX. Escreva de um jeito que a pessoa entenda o que fazer.</p>${numerosHtml(p, mes)}
      <div class="fg"><label class="f w">Pontos fortes<textarea class="inp" id="fbF" maxlength="1000" rows="3" placeholder="O que a pessoa fez bem no mês">${esc(f ? f.fortes : '')}</textarea></label>
      <label class="f w">O que melhorar<textarea class="inp" id="fbM" maxlength="1000" rows="3" placeholder="O que precisa mudar, com exemplos">${esc(f ? f.melhorar : '')}</textarea></label>
      <label class="f w">Combinado para o próximo mês<textarea class="inp" id="fbC" maxlength="1000" rows="2" placeholder="O que vocês combinaram">${esc(f ? f.combinado : '')}</textarea></label></div>
      <div class="f" style="margin-top:6px">Plano de ação (até 8 ações, cada uma com prazo)<div class="fb27-pl" id="fbPl"></div><div><button type="button" class="btn sec sm" id="fbPa" style="margin-top:6px">${ic('mais', 14)}Adicionar ação</button></div></div>`,
      `${f ? '<button class="btn sec" id="fbArq" style="margin-right:auto;color:var(--bad)">Retirar o feedback</button>' : ''}<button class="btn sec" data-x>Cancelar</button><button class="btn" data-ok>${f ? 'Salvar e reenviar' : 'Enviar para ' + esc(String(nome).split(' ')[0])}</button>`, async (m, fe) => {
        const o = { fortes: $('#fbF', m).value.trim().slice(0, 1000), melhorar: $('#fbM', m).value.trim().slice(0, 1000), combinado: $('#fbC', m).value.trim().slice(0, 1000), plano: lerPl(m).filter(x => x.acao || x.prazo) };
        if (!o.fortes && !o.melhorar && !o.combinado) throw new Error('Escreva pelo menos os pontos fortes, o que melhorar ou o combinado.');
        if (o.plano.some(x => !x.acao)) throw new Error('Toda ação do plano precisa da descrição.');
        if (o.plano.some(x => !/^\d{4}-\d{2}-\d{2}$/.test(x.prazo || ''))) throw new Error('Escolha o prazo de cada ação.');
        o.plano = o.plano.map((x, i) => { const ant = f && (f.plano || [])[i]; return { acao: x.acao, prazo: x.prazo, ok: !!(ant && ant.ok && ant.acao === x.acao), okEm: ant && ant.ok && ant.acao === x.acao ? ant.okEm || null : null }; });
        const doc = { tipo: 'feedback', titulo: ('Feedback do mês: ' + mesNome(mes)).slice(0, 80), texto: textoResumo(o), alvos: [B.ch(p.email)], email: p.email, nome: String(nome).slice(0, 120), mes, ...o, arquivado: false, criadoEm: (f && f.criadoEm) || agoraISO(), enviadoEm: agoraISO(), por: meuEmail() };
        await FB.db.collection('nexAvisos').doc(fbId(mes, p.email)).set(doc);
        fe(); toast(f ? 'Feedback atualizado. A pessoa vê a versão nova no NEX.' : 'Feedback enviado. A pessoa vê no NEX ao entrar e dá ciência na aba Feedback.'); await carregar(); pintar();
      }, m => {
        pintarPl(m);
        $('#fbPa', m).onclick = () => { pl = lerPl(m); if (pl.length >= 8) return; pl.push({ acao: '', prazo: '' }); pintarPl(m); };
        const ba = $('#fbArq', m); if (ba) ba.onclick = async () => { if (!(await confirma(`Retirar o feedback de ${esc(mesNome(mes))} de ${esc(nome)}? Ele some do NEX da pessoa.`))) return;
          try { await FB.db.collection('nexAvisos').doc(f.id).set({ arquivado: true, atualizadoEm: agoraISO() }, { merge: true }); m.remove(); toast('Feedback retirado.'); await carregar(); pintar(); } catch (e) { toast(erroTxt(e), true); } };
      }, true);
  }

  /* ---------- 2. Período de teste ---------- */
  const CRIT = [['pontualidade', 'Pontualidade', 'Chegou no horário, avisou quando precisou'], ['aprendizado', 'Aprendizado', 'Entendeu os sistemas e os processos, fez perguntas'], ['atendimento', 'Atendimento', 'Tratou bem o cliente, resolveu ou encaminhou certo'], ['postura', 'Postura', 'Respeito, cuidado com a equipe e com as regras']];
  const NOTAS = [['bom', 'Bom'], ['regular', 'Regular'], ['melhorar', 'Precisa melhorar']];
  const notaTxt = k => (NOTAS.find(x => x[0] === k) || ['', '—'])[1];
  // atrasos nos dias de teste, pelo horário combinado na ficha
  function dicaPonto(t) {
    const he = t.c.horaEntrada, ent = {}; batidasTeste(t.p.email).forEach(b => { if (b.tipo === 'entrada' && t.dias.includes(b.dia)) { const s = b.em && (b.em.seconds || (b.em.toDate && b.em.toDate().getTime() / 1000)); if (!ent[b.dia] || s < ent[b.dia].s) ent[b.dia] = { s, b }; } });
    if (!t.dias.length) return 'Nenhum dia de teste com ponto ainda.';
    if (!he) return `${t.dias.length} dia(s) com ponto. Sem horário de entrada na ficha para conferir atrasos.`;
    const at = Object.values(ent).map(x => ({ dia: x.b.dia, min: B.minutos(B.horaDe(x.b.em)) - B.minutos(he) })).filter(x => x.min > (+D.cfg.tolerancia || 10));
    return `${t.dias.length} dia(s) com ponto. ${at.length ? at.map(x => `Atraso de ${x.min} min em ${dataBR(x.dia)}`).join('; ') + '.' : 'Nenhum atraso pelo horário combinado (' + he + ').'}`;
  }
  VIEWS.avalteste = el => {
    cab('Período de teste', `Avaliação no fim dos ${diasTesteCfg()} dias pagos de teste: pontualidade, aprendizado, atendimento e postura, com a decisão de seguir ou não e o motivo. Fica guardada na ficha da pessoa.`);
    const l = testes().sort((a, b) => (b.emTeste && b.terminou && !b.av) - (a.emTeste && a.terminou && !a.av) || (b.emTeste - a.emTeste)), pend = aAvaliar();
    const erro = semRegra(D.fbErro.aval) ? `<div class="alerta wa">${ic('alerta')}<span>Não foi possível ler as avaliações. Confira se entrou com a conta da proprietária e toque em Atualizar.</span></div>` : '';
    el.innerHTML = erro + (pend.length ? `<div class="alerta wa" style="margin-bottom:12px">${ic('checklist')}<span><b>${pend.length} pessoa(s)</b> terminaram o período de teste e esperam a sua avaliação: ${pend.map(t => esc(t.p.nome || t.p.email)).join(', ')}.</span></div>` : '')
      + `<section class="card"><h2>${ic('checklist')}Quem está ou esteve em teste</h2><div class="tw"><table><thead><tr><th>Pessoa</th><th>Teste</th><th>Situação na ficha</th><th>Avaliação</th><th></th></tr></thead><tbody>
      ${l.map(t => `<tr><td><b>${esc(t.p.nome || t.p.email)}</b><div class="un">${esc(t.p.matricula || '')}</div></td>
        <td>${t.c.inicioTeste ? `início ${esc(dataBR(t.c.inicioTeste))}` : '—'}<div class="un">${t.dias.length} de ${t.n} dia(s) com ponto · ${brl(t.dias.length * (+D.cfg.diaria || 100))}</div></td>
        <td>${t.c.situacao === 'teste' ? '<span class="pill wa">Em teste</span>' : t.c.situacao === 'ativo' ? '<span class="pill ok">Ativo</span>' : t.c.situacao === 'encerrado' ? '<span class="pill mu">Encerrado</span>' : '<span class="pill mu">Sem ficha</span>'}</td>
        <td>${t.av ? `<span class="pill ${t.av.decisao === 'seguir' ? 'ok' : 'bad'}">${t.av.decisao === 'seguir' ? 'Segue na equipe' : 'Não segue'}</span><div class="un">${esc(quando(t.av.em))}</div>` : t.emTeste && t.terminou ? '<span class="pill wa">Avaliar agora</span>' : t.emTeste ? '<span class="un">quando terminar o teste</span>' : '<span class="un">sem avaliação</span>'}</td>
        <td class="n" style="white-space:nowrap">${t.av ? `<button class="btn sec sm" data-atv="${esc(t.p.email)}">Ver</button> ` : ''}<button class="btn ${t.emTeste && t.terminou && !t.av ? '' : 'sec '}sm" data-ata="${esc(t.p.email)}">${t.av ? 'Avaliar de novo' : 'Avaliar'}</button></td></tr>`).join('') || '<tr><td colspan="5" class="vazio">Ninguém em teste. A data de início do teste fica na ficha, em Contratados e acessos.</td></tr>'}</tbody></table></div>
      <p class="un" style="margin:10px 0 0">Os dias de teste contam pelas entradas no ponto do NEX a partir do início do teste na ficha. O número de dias e o valor por dia ficam em Configurações.</p></section>`;
    $$('[data-ata]', el).forEach(b => b.onclick = () => avaliar(testeDe(pessoa(b.dataset.ata))));
    $$('[data-atv]', el).forEach(b => b.onclick = () => verAval(testeDe(pessoa(b.dataset.atv))));
  };
  function avaliar(t) {
    if (!t) return; const nome = t.p.nome || t.p.email, ant = t.av || t.avAntiga || {};
    janela(`Avaliação do período de teste: ${nome}`, `<div class="fb27-num"><div><small>Início do teste</small><b>${esc(dataBR(t.c.inicioTeste) || '—')}</b></div><div><small>Dias com ponto</small><b>${t.dias.length} de ${t.n}</b></div><div><small>Valor dos dias</small><b>${brl(t.dias.length * (+D.cfg.diaria || 100))}</b></div></div>
      ${!t.terminou ? `<div class="alerta wa" style="margin-bottom:10px">${ic('alerta')}<span>O teste ainda não terminou (${t.dias.length} de ${t.n} dias). Você pode avaliar mesmo assim.</span></div>` : ''}
      <div>${CRIT.map(([k, n, d]) => `<div class="at27-cr"><div><b>${n}</b><div class="un">${d}</div></div><div><div class="at27-op" role="radiogroup" aria-label="${n}">${NOTAS.map(([v, tx]) => `<label><input type="radio" name="at${k}" value="${v}"${(ant.criterios && ant.criterios[k] && ant.criterios[k].nota) === v ? ' checked' : ''}>${tx}</label>`).join('')}</div>
        <input class="inp" data-ato="${k}" maxlength="300" placeholder="Observação (opcional)" style="margin-top:6px" value="${esc((ant.criterios && ant.criterios[k] && ant.criterios[k].obs) || '')}">${k === 'pontualidade' ? `<div class="at27-dica">No ponto: ${esc(dicaPonto(t))}</div>` : ''}</div></div>`).join('')}</div>
      <div class="f" style="margin-top:12px">Decisão<div class="at27-dec"><label><input type="radio" name="atDec" value="seguir"${ant.decisao === 'seguir' ? ' checked' : ''}><span><b>Seguir na equipe</b><span class="un" style="display:block">A pessoa continua como contratada.</span></span></label><label><input type="radio" name="atDec" value="nao"${ant.decisao === 'nao' ? ' checked' : ''}><span><b>Não seguir</b><span class="un" style="display:block">O teste termina aqui, com os dias pagos.</span></span></label></div></div>
      <label class="f" style="margin-top:10px">Motivo da decisão<textarea class="inp" id="atMot" maxlength="1000" rows="3" placeholder="Explique a decisão (fica guardado na ficha)">${esc(ant.motivo || '')}</textarea></label>
      <label class="chk" style="margin-top:10px"><input type="checkbox" id="atFi" checked><span><b id="atFiT">Atualizar a ficha</b><span class="un" style="display:block" id="atFiD">Escolha a decisão para ver o que muda na ficha.</span></span></label>`,
      '<button class="btn sec" data-x>Cancelar</button><button class="btn" data-ok>Salvar a avaliação</button>', async (m, fe) => {
        const crit = {}; for (const [k, n] of CRIT) { const s = m.querySelector(`input[name="at${k}"]:checked`); if (!s) throw new Error(`Escolha a nota de ${n}.`); crit[k] = { nota: s.value, obs: $(`[data-ato="${k}"]`, m).value.trim().slice(0, 300) }; }
        const dec = (m.querySelector('input[name="atDec"]:checked') || {}).value, mot = $('#atMot', m).value.trim();
        if (!dec) throw new Error('Escolha a decisão: seguir ou não seguir.');
        if (mot.length < 10) throw new Error('Explique o motivo da decisão (pelo menos 10 letras).');
        const k = B.ch(t.p.email), anteriores = [...((D.aval[k] && D.aval[k].anteriores) || [])]; if (D.aval[k]) { const { anteriores: _, ...velha } = D.aval[k]; anteriores.unshift(velha); }
        const av = { email: t.p.email, nome: String(nome).slice(0, 120), inicioTeste: t.c.inicioTeste || '', dias: t.dias, diasTeste: t.n, valorDias: t.dias.length * (+D.cfg.diaria || 100), criterios: crit, decisao: dec, motivo: mot.slice(0, 1000), em: agoraISO(), por: meuEmail(), anteriores: anteriores.slice(0, 5) };
        await FB.db.doc('nexConfig/avalTeste').set({ itens: { [k]: av }, atualizadoEm: agoraISO() }, { merge: true });
        let extra = '';
        if ($('#atFi', m).checked) { const mud = dec === 'seguir' ? { situacao: 'ativo', inicio: t.c.inicio || hoje() } : { situacao: 'encerrado', encerradoEm: hoje() };
          try { await FB.db.collection('nexCadastros').doc(k).set({ ...mud, atualizadoEm: agoraISO() }, { merge: true }); extra = dec === 'seguir' ? ' A ficha mudou para Ativo.' : ' A ficha mudou para Encerrado.'; } catch (e) { extra = ' A ficha não foi atualizada: ' + erroTxt(e); } }
        fe(); toast('Avaliação salva na ficha.' + extra + (dec === 'seguir' && !D.contratos.some(c => c.email === t.p.email && c.status !== 'cancelado') ? ' Gere o contrato em Contratos.' : '')); await carregar(); pintar();
      }, m => {
        const at = () => { const d = (m.querySelector('input[name="atDec"]:checked') || {}).value; $('#atFiT', m).textContent = d === 'seguir' ? 'Mudar a ficha para Ativo' : d === 'nao' ? 'Mudar a ficha para Encerrado' : 'Atualizar a ficha';
          $('#atFiD', m).textContent = d === 'seguir' ? `A situação vira Ativo${t.c.inicio ? '' : ' e o início como contratado fica ' + dataBR(hoje())}.` : d === 'nao' ? 'A situação vira Encerrado. O acesso ao NEX você bloqueia em Ficha e acessos, se quiser.' : 'Escolha a decisão para ver o que muda na ficha.'; };
        $$('input[name="atDec"]', m).forEach(r => r.onchange = at); at();
      }, true);
  }
  function verAval(t) {
    if (!t || !t.av) return; const a = t.av, nome = t.p.nome || t.p.email;
    janela(`Avaliação do teste: ${nome}`, avalHtml(a), '<button class="btn sec" id="atImp">' + ic('imprimir', 15) + 'Imprimir</button><button class="btn" data-x>Fechar</button>', null, m => { $('#atImp', m).onclick = () => imprimir(a); }, true);
  }
  const avalHtml = a => `<div class="fb27-num"><div><small>Decisão</small><b>${a.decisao === 'seguir' ? 'Segue na equipe' : 'Não segue'}</b></div><div><small>Início do teste</small><b>${esc(dataBR(a.inicioTeste) || '—')}</b></div><div><small>Dias com ponto</small><b>${(a.dias || []).length} de ${a.diasTeste || 3}</b></div><div><small>Avaliado em</small><b>${esc(quando(a.em))}</b></div></div>
    ${CRIT.map(([k, n]) => { const c = (a.criterios || {})[k] || {}; return `<div class="at27-cr"><b>${n}</b><div><span class="pill ${c.nota === 'bom' ? 'ok' : c.nota === 'regular' ? 'wa' : 'bad'}">${esc(notaTxt(c.nota))}</span>${c.obs ? `<div style="margin-top:4px;font-size:13.5px">${esc(c.obs)}</div>` : ''}</div></div>`; }).join('')}
    <div class="fb27-ro" style="margin-top:10px"><h4>Motivo</h4><p>${esc(a.motivo)}</p></div>${(a.anteriores || []).length ? `<p class="un">Avaliado ${(a.anteriores || []).length + 1} vezes; esta é a mais recente.</p>` : ''}`;
  function imprimir(a) {
    const w = window.open('', '_blank'); if (!w) return toast('Libere as janelas do navegador para imprimir.', true);
    w.document.write(`<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><title>Avaliação do período de teste</title><style>body{font-family:Arial,sans-serif;color:#0A1733;margin:28px;font-size:14px}h1{font-size:20px;margin:0 0 4px}.s{color:#475467;margin:0 0 18px}table{width:100%;border-collapse:collapse;margin:10px 0}td,th{border:1px solid #D0D5DD;padding:8px;text-align:left;vertical-align:top}th{background:#F2F4F7}.m{border:1px solid #D0D5DD;padding:10px;white-space:pre-wrap}</style></head><body>
      <h1>Avaliação do período de teste</h1><p class="s">${esc(a.nome)} · teste a partir de ${esc(dataBR(a.inicioTeste) || '—')} · ${(a.dias || []).length} de ${a.diasTeste || 3} dia(s) com ponto · avaliado em ${esc(quando(a.em))}</p>
      <table><tr><th>Critério</th><th>Nota</th><th>Observação</th></tr>${CRIT.map(([k, n]) => { const c = (a.criterios || {})[k] || {}; return `<tr><td>${n}</td><td>${esc(notaTxt(c.nota))}</td><td>${esc(c.obs || '')}</td></tr>`; }).join('')}</table>
      <p><b>Decisão:</b> ${a.decisao === 'seguir' ? 'seguir na equipe' : 'não seguir'}</p><div class="m">${esc(a.motivo)}</div><script>setTimeout(function(){print()},300)<\/script></body></html>`);
    w.document.close();
  }
  // Contratados e acessos: avaliação na linha da pessoa e aviso de quem espera avaliação
  const _equipe = VIEWS.equipe;
  if (_equipe) VIEWS.equipe = el => {
    _equipe(el);
    try {
      $$('[data-ef]', el).forEach(b => { const t = testeDe(pessoa(b.dataset.ef)), td = b.closest('tr') && b.closest('tr').children[3]; if (!t || !td) return;
        if (t.av) td.insertAdjacentHTML('beforeend', `<div class="un"><button class="btn sec sm" data-atv2="${esc(t.p.email)}" style="margin-top:4px">Teste: ${t.av.decisao === 'seguir' ? 'segue' : 'não segue'}</button></div>`);
        else if (t.emTeste && t.terminou) td.insertAdjacentHTML('beforeend', `<div><button class="btn sm" data-ata2="${esc(t.p.email)}" style="margin-top:4px">Avaliar o teste</button></div>`); });
      $$('[data-atv2]', el).forEach(b => b.onclick = () => verAval(testeDe(pessoa(b.dataset.atv2))));
      $$('[data-ata2]', el).forEach(b => b.onclick = () => avaliar(testeDe(pessoa(b.dataset.ata2))));
    } catch (e) { }
  };
  window.NEXD_FEEDBACK = { feedbacks, fbDe, cienciaDe, todasAcoes, testes, aAvaliar, abrirFeedback, avaliar };
})();
