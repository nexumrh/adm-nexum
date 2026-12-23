/* =====================================================================
   CRM: melhorias de 23/12/2026 (pedido da Wevellen), cada uma separada.
   1. Comissões só no NEX dono: saem do menu, de Todas as funções e da
      tela de Vendas; se alguém abrir pelo caminho antigo, o CRM leva ao
      NEX dono (Metas de vendas e atendimento > Comissões e pagamento).
   2. Clientes esfriando: números do topo, ordem, nota com barra, motivos,
      plano, mensalidade e renovação de cada empresa, e as ações Chamar no
      WhatsApp, Agendar retorno, Já falei com o cliente e Ficha.
   3. Mensagens do Recrutamento vira "Avisos aos candidatos", com a
      explicação de para que serve e como funciona, em 3 passos.
   4. Configurações do CRM: central com todas as configurações em cartões,
      cada uma na sua janela, e as novas Prazo de resposta, Avisos e som
      e Padrões das ofertas.
   Voltar: tirar a linha <script src="crm-melhorias-23dez.js"> do crm.html.
   ===================================================================== */
(function () {
  'use strict';
  const W = window, D = document, H = D.documentElement;
  if (typeof C === 'undefined' || typeof modal !== 'function' || W.__crmMelh23) return;
  W.__crmMelh23 = true;
  const q = (s, r) => (r || D).querySelector(s), qa = (s, r) => [...(r || D).querySelectorAll(s)];
  const eng = e => { try { self.__eng && self.__eng(e); } catch (x) { } };
  const fx = (f, ...a) => { try { return f(...a); } catch (e) { eng(e); } };
  const tx = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const LS = { get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { eng(e); } } };
  const ehDono = () => { try { return dono(); } catch (e) { return false; } };
  const real = v => { try { return brl(v); } catch (e) { return 'R$ ' + (+v || 0).toFixed(2).replace('.', ','); } };
  const dataBR = v => { try { return new Date(v).toLocaleDateString('pt-BR'); } catch (e) { return ''; } };
  const NEX_COM = 'nex-dono.html#metaseq';
  const CSS = [];

  /* ======================= 1. Comissões só no NEX dono ======================= */
  W.abrirComissoes = function () {
    modal('Comissões ficam no NEX dono', `<p style="margin:0 0 10px">As comissões da equipe agora ficam só no <b>NEX dono</b>, em <b>Metas de vendas e atendimento</b>, no quadro <b>Comissões e pagamento</b>. Lá você vê quanto cada pessoa ganhou, marca como paga e ajusta as regras.</p><p class="hint" style="margin:0">O cálculo continua o mesmo: nada foi apagado.</p>`,
      { foot: `<button class="btn sec" data-close>Fechar</button><a class="btn" href="${NEX_COM}" target="_blank" rel="noopener" id="mh-nex">Abrir no NEX dono</a>`, onMount: m => { const a = q('#mh-nex', m.closest('.md') || m); if (a) a.onclick = () => setTimeout(fechar, 50); } });
  };
  CSS.push('#nv-com,[data-arv="a:vd-com"],[data-kpi="a:vd-com"],.ap-fw:has(>[data-clf="a:vd-com"]),.cl-fb[data-clf="a:vd-com"],[data-apn="a:vd-com"],[data-apfx="a:vd-com"]{display:none!important}');
  try { const l = LS.get('crmnx:apfav', []); if (Array.isArray(l) && l.some(f => f && f.k === 'a:vd-com')) LS.set('crmnx:apfav', l.filter(f => f && f.k !== 'a:vd-com')); } catch (e) { eng(e); }

  /* ======================= 2. Clientes esfriando ======================= */
  const venceMs = t => { if (!t) return null; if (t.expira) { const v = Date.parse(String(t.expira).slice(0, 10) + 'T12:00:00'); if (!isNaN(v)) return v; } const e = t.expiraTs; if (!e) return null; if (typeof e.toMillis === 'function') return e.toMillis(); if (e.seconds) return e.seconds * 1000; if (e.__ts) return +e.__ts; const v = Date.parse(e); return isNaN(v) ? null : v; };
  const mensalDe = t => { if (!t) return 0; if (+t.mensalidade > 0) return +t.mensalidade; let v = 0; try { v = ((PLANOS[t.plano] || [])[1] || 0) + (t.recrutamento && typeof PRECO_RS !== 'undefined' ? PRECO_RS : 0); } catch (e) { eng(e); } return v; };
  const planoNome = t => { try { return (PLANOS[t.plano] || [])[0] || ({ essencial: 'Ponto Essencial', profissional: 'Profissional', empresa: 'Empresarial' }[t.plano]) || t.plano || ''; } catch (e) { return t && t.plano || ''; } };
  let TRAT = {};
  (function ouvirTrat() { let n = 0; const tm = setInterval(() => { if (++n > 120) return clearInterval(tm); if (!W.FB || !FB.db || !C.user) return; clearInterval(tm); try { FB.db.doc('plataforma/crm').onSnapshot(s => { TRAT = (s.exists && s.data().saudeTratados) || {}; }, () => { }); } catch (e) { eng(e); } }, 1000); })();
  let ORDEM = 'nota';
  function listaEsf() {
    const S = C.saude || {}, hoje = Date.now();
    return (S.esfriando || []).map(id => ({ id, ...((S.empresas || {})[id] || {}) })).filter(x => x.nome).map(x => {
      const t = (C.tenants || []).find(y => y.id === x.id) || null, v = venceMs(t);
      return { ...x, t, mensal: mensalDe(t), dias: v ? Math.ceil((v - hoje) / 864e5) : null, trat: TRAT[x.id] || null };
    });
  }
  function abrirEsfriando2() {
    const S = C.saude || {}, l = listaEsf();
    const ord = { nota: (a, b) => (a.s || 0) - (b.s || 0), renova: (a, b) => (a.dias == null ? 1e9 : a.dias) - (b.dias == null ? 1e9 : b.dias), tempo: (a, b) => String(a.desde || '9').localeCompare(String(b.desde || '9')), valor: (a, b) => b.mensal - a.mensal };
    l.sort(ord[ORDEM] || ord.nota);
    const media = l.length ? Math.round(l.reduce((s, x) => s + (+x.s || 0), 0) / l.length) : 0;
    const renova30 = l.filter(x => x.dias != null && x.dias <= 30).length, risco = l.reduce((s, x) => s + x.mensal, 0), semContato = l.filter(x => !x.trat).length;
    const cor = s => s < 25 ? 'var(--bad)' : s < 40 ? 'var(--warn)' : '#B08900';
    const card = x => { const tel = typeof soD === 'function' ? soD(x.telefone || (x.t && x.t.telefone)) : String(x.telefone || '').replace(/\D/g, '');
      return `<div class="mh-e" data-mhe="${tx(x.id)}"><div class="mh-e1"><div class="mh-sc" style="--c:${cor(+x.s || 0)}"><b>${+x.s || 0}</b><small>de 100</small></div><div class="mh-et"><div class="mh-en"><b>${tx(x.nome)}</b>${x.t ? `<span class="pill">${tx(planoNome(x.t))}</span>` : ''}${x.trat ? `<span class="pill mh-ok" title="${tx(x.trat.nota || '')}">Contato feito ${dataBR(x.trat.em)}</span>` : ''}</div>
        <div class="mh-bar"><i style="width:${Math.max(3, Math.min(100, +x.s || 0))}%;background:${cor(+x.s || 0)}"></i></div>
        <div class="mh-mt">${(x.f || []).map(m => `<span>${tx(m)}</span>`).join('')}</div>
        <div class="mh-kv">${x.mensal ? `<span>Mensalidade <b>${real(x.mensal)}</b></span>` : ''}${x.dias != null ? `<span class="${x.dias <= 15 ? 'mh-bad' : ''}">${x.dias < 0 ? 'Licença vencida' : `Renova em <b>${x.dias} dia${x.dias === 1 ? '' : 's'}</b>`}</span>` : ''}${x.desde ? `<span>Esfriando desde <b>${dataBR(String(x.desde).slice(0, 10) + 'T12:00:00')}</b></span>` : ''}</div></div></div>
        <div class="mh-ac">${tel.length >= 10 ? `<button class="btn sm" data-mha="wa">${I('wa')}Chamar no WhatsApp</button>` : '<span class="hint">Sem telefone</span>'}<button class="btn sec sm" data-mha="rt">${I('calendario')}Agendar retorno</button><button class="btn sec sm" data-mha="ok">${I('ok')}Já falei</button>${x.t ? `<button class="btn ghost sm" data-mha="fx">${I('ficha')}Ficha</button>` : ''}</div></div>`; };
    modal('Clientes esfriando', `<div class="mh-k"><div><b>${l.length}</b><span>empresas esfriando</span></div><div><b style="color:${media < 25 ? 'var(--bad)' : 'var(--warn)'}">${l.length ? media : '—'}</b><span>nota média de uso</span></div><div><b style="color:${renova30 ? 'var(--bad)' : 'inherit'}">${renova30}</b><span>renovam em até 30 dias</span></div><div><b>${real(risco)}</b><span>por mês em jogo</span></div></div>
      <div class="mh-tp"><p class="hint" style="margin:0;flex:1">Nota de uso medida ${S.em ? new Date(S.em).toLocaleString('pt-BR').slice(0, 17) : 'todo dia'}. Quem para de usar costuma cancelar na renovação. ${semContato ? `<b>${semContato}</b> ainda sem contato.` : 'Todas já tiveram contato.'}</p>
      <label class="mh-or">Ordem <select class="inp" id="mh-ord">${[['nota', 'Menor nota'], ['renova', 'Renova antes'], ['tempo', 'Esfriando há mais tempo'], ['valor', 'Maior mensalidade']].map(([k, n]) => `<option value="${k}" ${k === ORDEM ? 'selected' : ''}>${n}</option>`).join('')}</select></label></div>
      ${l.length ? `<div class="mh-el">${l.map(card).join('')}</div>` : '<div class="mh-vz">Nenhum cliente esfriando agora. Bom sinal!</div>'}`,
      { largo: true, foot: '<button class="btn sec" data-close>Fechar</button>', onMount: m => { const md = m.closest('.md') || m; md.classList.add('mh-md');
        q('#mh-ord', md).onchange = e => { ORDEM = e.target.value; abrirEsfriando2(); };
        qa('[data-mhe]', md).forEach(c => { const x = l.find(y => y.id === c.dataset.mhe); qa('[data-mha]', c).forEach(b => b.onclick = () => acaoEsf(b.dataset.mha, x, b)); });
      } });
  }
  async function acaoEsf(a, x, b) {
    if (a === 'wa') {
      // usa o mesmo caminho de antes (conversa criada com a etiqueta Esfriando e mensagem pronta)
      try { const orig = W.__mhEsfOrig; if (orig) { orig(); const bt = q(`#mr [data-esf="${CSS_ESC(x.id)}"]`); if (bt) { bt.click(); return; } } } catch (e) { eng(e); }
      return toast('Não consegui abrir a conversa. Tente pelo botão Nova.', true); }
    if (a === 'fx') { fechar(); return W.abrirFicha ? W.abrirFicha(null, x.t) : null; }
    if (a === 'rt') return agendarRet(x);
    if (a === 'ok') return jaFalei(x);
  }
  const CSS_ESC = s => (W.CSS && W.CSS.escape ? W.CSS.escape(s) : String(s).replace(/"/g, '\\"'));
  function agendarRet(x) {
    const d = new Date(Date.now() + 864e5); d.setHours(10, 0, 0, 0); const v = new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 16);
    modal(`Agendar retorno: ${x.nome}`, `<div class="fld"><label for="mh-rq">Quando</label><input class="inp" type="datetime-local" id="mh-rq" value="${v}"></div><div class="fld"><label for="mh-rn">O que fazer</label><textarea class="inp" id="mh-rn" rows="3">Ligar sobre o uso do sistema (nota ${+x.s || 0} de 100)${(x.f || [])[0] ? ': ' + tx(x.f[0]) : ''}</textarea></div><p class="hint" style="margin:0">Na hora marcada o CRM avisa com som e notificação. Fica em Retornos, no menu.</p>`,
      { foot: '<button class="btn sec" id="mh-rv">Voltar</button><button class="btn" id="mh-rok">Agendar</button>', onMount: m => { const md = m.closest('.md') || m;
        q('#mh-rv', md).onclick = abrirEsfriando2;
        q('#mh-rok', md).onclick = async () => { const qd = q('#mh-rq', md).value; if (!qd) return toast('Escolha a data.', true);
          try { await FB.db.collection('retornos').add({ uid: C.uid, email: C.user.email, nome: C.nome, papel: C.papel, empresa: String(x.nome).slice(0, 120), tid: x.id || '', tel: typeof soD === 'function' ? soD(x.telefone || (x.t && x.t.telefone)) : '', quando: new Date(qd).toISOString(), nota: q('#mh-rn', md).value.trim().slice(0, 500), feito: false, criadoEm: agora(), origemCrm: '' }); toast('Retorno agendado.'); abrirEsfriando2(); } catch (e) { toast(e.code || e.message, true); } }; } });
  }
  function jaFalei(x) {
    modal(`Já falei com o cliente: ${x.nome}`, `<div class="fld"><label for="mh-jn">Como foi a conversa</label><textarea class="inp" id="mh-jn" rows="3" placeholder="Ex.: falei com a Carla, vão cadastrar os funcionários esta semana"></textarea></div><p class="hint" style="margin:0">Fica registrado para a equipe não repetir o contato. O aviso volta se a nota cair mais 10 pontos.</p>`,
      { foot: '<button class="btn sec" id="mh-jv">Voltar</button><button class="btn" id="mh-jok">Guardar</button>', onMount: m => { const md = m.closest('.md') || m;
        q('#mh-jv', md).onclick = abrirEsfriando2;
        q('#mh-jok', md).onclick = async () => { const nota = q('#mh-jn', md).value.trim(); if (nota.length < 3) return toast('Conte em poucas palavras como foi.', true);
          try { await FB.db.doc('plataforma/crm').set({ saudeTratados: { [x.id]: { em: agora(), por: C.nome || C.user.email, n: +x.s || null, nota: nota.slice(0, 300) } } }, { merge: true }); TRAT[x.id] = { em: agora(), por: C.nome, nota }; toast('Guardado.'); abrirEsfriando2(); } catch (e) { toast(e.code || e.message, true); } }; } });
  }
  if (typeof abrirEsfriando === 'function') { W.__mhEsfOrig = abrirEsfriando; abrirEsfriando = abrirEsfriando2; W.abrirEsfriando = abrirEsfriando2; }
  CSS.push(`.mh-k{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-bottom:14px}
.mh-k>div{border:1px solid var(--line);border-radius:14px;padding:12px 14px;background:var(--card)}
.mh-k b{display:block;font-size:22px;letter-spacing:-.02em}.mh-k span{font-size:12px;color:var(--mut)}
.mh-tp{display:flex;gap:12px;align-items:center;margin-bottom:12px}.mh-or{display:flex;gap:8px;align-items:center;font-size:12.5px;color:var(--mut);white-space:nowrap}.mh-or .inp{width:auto;height:36px}
.mh-el{display:grid;gap:10px}.mh-e{border:1px solid var(--line);border-radius:16px;padding:14px;background:var(--card)}
.mh-e1{display:flex;gap:14px;align-items:flex-start}.mh-sc{width:58px;height:58px;border-radius:14px;flex:none;display:flex;flex-direction:column;align-items:center;justify-content:center;border:2px solid var(--c);color:var(--c)}
.mh-sc b{font-size:20px;line-height:1}.mh-sc small{font-size:10px;color:var(--mut)}
.mh-et{flex:1;min-width:0}.mh-en{display:flex;gap:6px;align-items:center;flex-wrap:wrap}.mh-en b{font-size:15px}
.pill.mh-ok{background:var(--ok-s);color:var(--ok)}
.mh-bar{height:6px;border-radius:9px;background:var(--line2);margin:8px 0;overflow:hidden}.mh-bar i{display:block;height:100%;border-radius:9px}
.mh-mt{display:flex;gap:6px;flex-wrap:wrap}.mh-mt span{font-size:12px;padding:3px 8px;border-radius:99px;background:var(--bad-s);color:var(--bad)}
.mh-kv{display:flex;gap:14px;flex-wrap:wrap;margin-top:8px;font-size:12.5px;color:var(--mut)}.mh-kv b{color:var(--txt)}.mh-kv .mh-bad,.mh-kv .mh-bad b{color:var(--bad)}
.mh-ac{display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end;margin-top:12px;padding-top:10px;border-top:1px solid var(--line2)}
.mh-vz{text-align:center;padding:30px 0;color:var(--ok);font-weight:600}
@media (max-width:640px){.mh-k{grid-template-columns:1fr 1fr}.mh-tp{flex-direction:column;align-items:flex-start}.mh-ac{justify-content:flex-start}}`);

  /* ======================= 3. Avisos aos candidatos ======================= */
  function decorarRq() {
    qa('#mr .md').forEach(md => { const h3 = q('.md-h h3', md); if (!h3 || h3.dataset.mh || !/^Mensagens do Recrutamento/.test(h3.textContent)) return;
      h3.dataset.mh = '1'; h3.textContent = 'Avisos aos candidatos (WhatsApp)';
      const ms = q('.ap-ms', md); if (ms) ms.textContent = 'Mensagens do NEXUM Recrutamento para os candidatos, que saem pelo WhatsApp da NEXUM.';
      const b = q('.md-b', md), p = b && q('p.hint', b);
      const box = `<div class="mh-rq"><b>Para que serve</b><p>Quando um candidato muda de etapa no <b>NEXUM Recrutamento</b> (por exemplo: chamado para entrevista, aprovado ou reprovado), o Recrutamento escreve o aviso para ele. Este quadro é a fila desses avisos: o CRM é quem manda pelo WhatsApp da NEXUM.</p>
        <ol><li><span>1</span><div><b>O RH muda a etapa do candidato</b><small>No NEXUM Recrutamento, com o envio ligado em Configurações &gt; Automação de lá.</small></div></li><li><span>2</span><div><b>O aviso aparece aqui</b><small>Em "Esperando envio", com o nome, a vaga e o texto.</small></div></li><li><span>3</span><div><b>O CRM manda pelo WhatsApp</b><small>Sozinho, se a opção abaixo estiver marcada, ou quando você clicar em Enviar.</small></div></li></ol>
        <p class="hint" style="margin:8px 0 0">As conversas do Recrutamento com os candidatos continuam na Caixa de entrada, na fila Suporte do Recrutamento.</p></div>`;
      if (p) { p.insertAdjacentHTML('beforebegin', box); p.innerHTML = '<b>Como sai:</b> ' + p.innerHTML; } else if (b) b.insertAdjacentHTML('afterbegin', box);
    });
  }
  const mr = q('#mr'); if (mr) new MutationObserver(() => fx(decorarRq)).observe(mr, { childList: true, subtree: true });
  function navRq() { const b = q('#nav #nv-rq65'); if (b) { const s = q('span', b); if (s && s.textContent !== 'Avisos aos candidatos') s.textContent = 'Avisos aos candidatos'; b.title = 'Avisos do NEXUM Recrutamento para os candidatos, pelo WhatsApp'; } }
  CSS.push(`.mh-rq{border:1px solid #D7E2FB;background:var(--pri-s);border-radius:14px;padding:14px 16px;margin-bottom:14px}.mh-rq>b{font-size:14px}.mh-rq p{margin:6px 0 0;font-size:13px;line-height:1.5}
.mh-rq ol{list-style:none;padding:0;margin:12px 0 0;display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.mh-rq li{display:flex;gap:10px;background:var(--card);border-radius:12px;padding:10px}
.mh-rq li>span{width:24px;height:24px;border-radius:50%;background:#0A1733;color:#E9CF7A;display:grid;place-items:center;font-weight:700;font-size:12px;flex:none}
.mh-rq li b{display:block;font-size:13px}.mh-rq li small{display:block;color:var(--mut);font-size:12px;margin-top:2px}
html.ar-esc .mh-rq{border-color:var(--line)}
@media (max-width:640px){.mh-rq ol{grid-template-columns:1fr}}`);

  /* ======================= 4. Central de configurações ======================= */
  const ORIG_CFG = typeof configuracoes === 'function' ? configuracoes : null;
  const AV = Object.assign({ som: true, aviso: true }, LS.get('crmnx:mhav', {}) || {});
  if (typeof beep === 'function') { const _b = beep; beep = function () { if (AV.som === false) return; return _b.apply(this, arguments); }; }
  function central() {
    const d = ehDono();
    const G = [
      ['Atendimento', 'Como a equipe responde os clientes', [
        ['atalhos', 'raio', 'Respostas rápidas', 'Atalhos com / no campo de mensagem', true],
        ['sla', 'relogio', 'Prazo de resposta', 'Minutos até o atendimento atrasar', d],
        ['base', 'livro', 'Base de conhecimento', 'Artigos de ajuda para o cliente', true],
        ['equipe', 'grupo', 'Equipe', 'Quem atende e quem está disponível', true]]],
      ['Automações', 'O que o CRM faz sozinho', [
        ['followup', 'repetir', 'Follow-up', 'Lembrete quando o cliente some', d],
        ['cobranca', 'moeda', 'Cobrança automática', 'Aviso de mensalidade vencida', d],
        ['teste', 'play', 'Teste grátis', 'Mensagens de quem está no teste', d],
        ['lead', 'lead', 'Lead do site', 'Primeira resposta a quem chega pelo site', d],
        ['pesquisa', 'estrela', 'Pesquisa de satisfação', 'Nota de 1 a 5 ao finalizar', d],
        ['regras', 'robo', 'Central de regras', 'Todas as automações num lugar', true],
        ['cadencias', 'repetir', 'Cadências', 'Sequências de acompanhamento', true]]],
      ['Canais e ofertas', 'WhatsApp e o que vai para o cliente', [
        ['wa', 'qr', 'WhatsApp', 'Conectar ou ver a conexão', true],
        ['rq', 'chatl', 'Avisos aos candidatos', 'Envio dos avisos do Recrutamento', true],
        ['ofertas', 'doc', 'Padrões das ofertas', 'Validade e texto das propostas', d],
        ['comissoes', 'moeda', 'Comissões', 'Ficam no NEX dono', d]]],
      ['Meu CRM', 'Vale só para este computador', [
        ['avisos', 'sino', 'Avisos e som', 'Som e notificação de mensagem nova', true],
        ['aparencia', 'ap_pincel', 'Aparência e atalhos', 'Tema, lista compacta e teclas', true]]]
    ];
    modal('Configurações do CRM', `<div class="mh-cf">${G.map(([t, s, l]) => { const v = l.filter(x => x[4]); if (!v.length) return ''; return `<section><h4>${tx(t)}<small>${tx(s)}</small></h4><div class="mh-cg">${v.map(([k, ic, n, ds]) => `<button type="button" class="mh-cb" data-mhc="${k}"><span class="mh-ci">${I(ICN[ic] ? ic : 'engrenagem')}</span><span><b>${tx(n)}</b><small>${tx(ds)}</small></span>${I('seta')}</button>`).join('')}</div></section>`; }).join('')}
      ${d ? '' : '<p class="hint" style="margin:6px 0 0">Algumas configurações só a proprietária muda.</p>'}</div>`,
      { largo: true, foot: '<button class="btn sec" data-close>Fechar</button>', onMount: m => { const md = m.closest('.md') || m; md.classList.add('mh-cfm');
        setTimeout(() => { const ms = q('.ap-ms', md); if (ms) ms.textContent = 'Tudo o que dá para ajustar no CRM, por assunto. Clique num cartão para abrir.'; }, 0);
        qa('[data-mhc]', md).forEach(b => b.onclick = () => abrirCfg(b.dataset.mhc)); } });
  }
  const voltarBtn = '<button class="btn sec" id="mh-cv">Voltar às configurações</button>';
  const ligarVoltar = m => { const b = q('#mh-cv', m.closest('.md') || m); if (b) b.onclick = central; };
  function abrirCfg(k) {
    if (['atalhos', 'followup', 'cobranca', 'teste', 'lead', 'pesquisa'].includes(k) && ORIG_CFG) { ORIG_CFG(k); const md = q('#mr .md'), f = md && q('.md-f', md); if (f && !q('#mh-cv', f)) { f.insertAdjacentHTML('afterbegin', voltarBtn); ligarVoltar(f); } return; }
    if (k === 'sla') return cfgSla();
    if (k === 'base') return fx(abrirBase);
    if (k === 'equipe') return fx(abrirEquipe);
    if (k === 'regras') { fechar(); return W.crmClIr && W.crmClIr('a:au-reg'); }
    if (k === 'cadencias') { fechar(); return W.crmClIr && W.crmClIr('a:au-cad'); }
    if (k === 'wa') return fx(conectarWhats);
    if (k === 'rq') return fx(abrirRq65);
    if (k === 'comissoes') return W.abrirComissoes();
    if (k === 'aparencia') return W.crmAparencia ? W.crmAparencia() : null;
    if (k === 'avisos') return cfgAvisos();
    if (k === 'ofertas') return cfgOfertas();
  }
  function cfgSla() {
    let atual = 60; fx(() => { atual = (C.crmCfg && C.crmCfg.sla && +C.crmCfg.sla.min) || 60; });
    FB.db.doc('plataforma/crm').get().then(s => { const v = s.exists && s.data().sla && +s.data().sla.min; const i = q('#mh-sl'); if (v && i && !i.dataset.mexeu) i.value = v; }).catch(() => { });
    modal('Prazo de resposta', `<p class="hint" style="margin-top:0">Conta do momento em que o cliente escreve até a resposta da equipe. Respostas do assistente não contam. Ao passar do prazo, quem atende recebe aviso; com o dobro do prazo, a proprietária também.</p>
      <div class="fld"><label for="mh-sl">Prazo em minutos</label><input class="inp" type="number" id="mh-sl" min="5" max="1440" value="${atual}" style="max-width:160px"></div>
      <div class="mh-chips">${[15, 30, 60, 120].map(n => `<button type="button" class="btn sec sm" data-mhs="${n}">${n} min</button>`).join('')}</div>`,
      { foot: voltarBtn + '<button class="btn" id="mh-sok">Salvar prazo</button>', onMount: m => { const md = m.closest('.md') || m; ligarVoltar(md);
        const i = q('#mh-sl', md); i.oninput = () => { i.dataset.mexeu = 1; };
        qa('[data-mhs]', md).forEach(b => b.onclick = () => { i.value = b.dataset.mhs; i.dataset.mexeu = 1; });
        q('#mh-sok', md).onclick = async () => { const v = Math.round(+i.value); if (!(v >= 5 && v <= 1440)) return toast('Use de 5 a 1440 minutos.', true);
          try { await FB.db.doc('plataforma/crm').set({ sla: { min: v, em: agora(), por: C.nome } }, { merge: true }); toast('Prazo salvo. Vale para toda a equipe.'); central(); } catch (e) { toast(e.code || e.message, true); } }; } });
  }
  function cfgAvisos() {
    const perm = 'Notification' in W ? Notification.permission : 'indisponivel';
    const ptx = { granted: 'Ligadas neste navegador.', denied: 'Bloqueadas neste navegador. Para ligar, clique no cadeado ao lado do endereço do site e permita as notificações.', default: 'Ainda não liberadas.', indisponivel: 'Este navegador não mostra notificações.' }[perm];
    modal('Avisos e som', `<div class="mh-sws">
      <label class="ap-sw"><input type="checkbox" id="mh-som" ${AV.som !== false ? 'checked' : ''}><i></i><span><b>Som de mensagem nova e de retorno</b><small>Um bipe curto quando chega mensagem ou um retorno marcado vence.</small></span></label>
      <div class="mh-row"><div><b>Notificações do navegador</b><small>${tx(ptx)}</small></div>${perm === 'default' ? '<button class="btn sec sm" id="mh-perm">Liberar notificações</button>' : ''}</div>
      <div class="mh-row"><div><b>Testar</b><small>Toque o som para conferir o volume.</small></div><button class="btn sec sm" id="mh-teste">Tocar o som</button></div></div>`,
      { foot: voltarBtn + '<button class="btn" data-close>Pronto</button>', onMount: m => { const md = m.closest('.md') || m; ligarVoltar(md);
        q('#mh-som', md).onchange = e => { AV.som = e.target.checked; LS.set('crmnx:mhav', AV); toast(AV.som ? 'Som ligado.' : 'Som desligado.'); };
        q('#mh-teste', md).onclick = () => { const s = AV.som; AV.som = true; fx(beep); AV.som = s; };
        const p = q('#mh-perm', md); if (p) p.onclick = async () => { try { await Notification.requestPermission(); } catch (e) { eng(e); } cfgAvisos(); }; } });
  }
  function cfgOfertas() {
    FB.db.doc('plataforma/crm').get().then(s => { const o = (s.exists && s.data().ofertas) || {}; const v = q('#mh-ov'), t = q('#mh-ot'), d = q('#mh-od'); if (v && o.validadeDias) v.value = o.validadeDias; if (t && o.assinatura) t.value = o.assinatura; if (d && o.descontoPadrao != null) d.value = o.descontoPadrao; }).catch(() => { });
    modal('Padrões das ofertas', `<p class="hint" style="margin-top:0">Valem para as ofertas da ficha do cliente (fidelidade, upgrade e proposta com link). Cada oferta ainda pode ser ajustada antes de enviar.</p>
      <div class="mh-g2"><div class="fld"><label for="mh-ov">Validade da oferta (dias)</label><input class="inp" type="number" id="mh-ov" min="1" max="90" value="7"></div>
      <div class="fld"><label for="mh-od">Desconto padrão da proposta (%)</label><input class="inp" type="number" id="mh-od" min="0" max="20" value="0"></div></div>
      <div class="fld"><label for="mh-ot">Fecho das mensagens</label><input class="inp" id="mh-ot" maxlength="120" value="Qualquer dúvida, é só responder. Equipe NEXUM"></div>`,
      { foot: voltarBtn + '<button class="btn" id="mh-ook">Salvar</button>', onMount: m => { const md = m.closest('.md') || m; ligarVoltar(md);
        q('#mh-ook', md).onclick = async () => { const v = Math.round(+q('#mh-ov', md).value), dd = Math.round(+q('#mh-od', md).value), t = q('#mh-ot', md).value.trim();
          if (!(v >= 1 && v <= 90)) return toast('Validade de 1 a 90 dias.', true); if (!(dd >= 0 && dd <= 20)) return toast('Desconto de 0 a 20%.', true);
          try { await FB.db.doc('plataforma/crm').set({ ofertas: { validadeDias: v, descontoPadrao: dd, assinatura: t.slice(0, 120), em: agora(), por: C.nome } }, { merge: true }); toast('Padrões salvos.'); central(); } catch (e) { toast(e.code || e.message, true); } }; } });
  }
  if (ORIG_CFG) { configuracoes = function (aba) { if (aba && aba !== 'central') return ORIG_CFG(aba); return central(); }; W.configuracoes = configuracoes; }
  W.crmConfiguracoes = central;
  CSS.push(`.mh-cf section{margin-bottom:16px}.mh-cf h4{margin:0 0 8px;font-size:14px;display:flex;gap:8px;align-items:baseline}.mh-cf h4 small{font-weight:400;color:var(--mut);font-size:12px}
.mh-cg{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.mh-cb{display:flex;gap:10px;align-items:center;text-align:left;border:1px solid var(--line);background:var(--card);border-radius:14px;padding:12px;cursor:pointer;font:inherit;color:var(--txt);transition:border-color .12s,box-shadow .12s,transform .12s}
.mh-cb:hover{border-color:#C9D6F5;box-shadow:0 6px 16px rgba(10,23,51,.07);transform:translateY(-1px)}
.mh-ci{width:36px;height:36px;border-radius:10px;display:grid;place-items:center;flex:none;background:var(--pri-s);color:var(--pri)}
.mh-cb>span:nth-child(2){flex:1;min-width:0}.mh-cb b{display:block;font-size:13.5px}.mh-cb small{display:block;color:var(--mut);font-size:12px;margin-top:2px}.mh-cb>.i:last-child{color:var(--mut);width:14px;height:14px}
.mh-cfm .nx-et{display:none!important}
.mh-chips{display:flex;gap:6px;flex-wrap:wrap}.mh-g2{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.mh-sws{display:grid;gap:10px}.mh-row{display:flex;justify-content:space-between;align-items:center;gap:12px;border:1px solid var(--line);border-radius:14px;padding:12px 14px}.mh-row b{display:block;font-size:14px}.mh-row small{display:block;color:var(--mut);font-size:12.5px;margin-top:2px}
@media (max-width:760px){.mh-cg{grid-template-columns:1fr}.mh-g2{grid-template-columns:1fr}}`);

  /* ---------------- menu ---------------- */
  let navUlt = 0, navTrava = 0;
  const navGuarda = e => { const n = e.target && e.target.closest ? e.target.closest('#nav') : null; if (n && Date.now() > navTrava) navUlt = n.scrollTop; };
  D.addEventListener('scroll', e => { if (e.target && e.target.id === 'nav' && Date.now() > navTrava) navUlt = e.target.scrollTop; }, true);
  D.addEventListener('pointerdown', navGuarda, true);
  { const _dn = desenharNav; desenharNav = function () { const nv = q('#nav'), sc = Math.max(nv ? nv.scrollTop : 0, navUlt); navTrava = Date.now() + 150; const r = _dn.apply(this, arguments); try { navRq(); } catch (e) { eng(e); } fx(navRq); const volta = () => { const n2 = q('#nav'); if (n2 && sc && n2 === nv && !n2.closest('#cl-win') && Math.abs(n2.scrollTop - sc) > 2 && n2.scrollHeight - n2.clientHeight >= sc - 2) n2.scrollTop = sc; }; volta(); requestAnimationFrame(volta); setTimeout(volta, 60); const c = q('#nav #nv-cfg'); if (c && !c.__mh) { c.__mh = 1; c.onclick = () => central(); } return r; }; }

  const st = D.createElement('style'); st.id = 'crm-melh-css'; st.textContent = CSS.join('\n'); D.head.appendChild(st);
  fx(desenharNav);
})();
