/* =====================================================================
   CRM com o visual de antes (22/12/2026), parte 2 de 2 (pedido da Wevellen).
   - Volta a casca de antes do redesenho de 20/12: menu comprido com todas as
     funções à vista, lista de atendimentos e barra de ferramentas da conversa
     com todos os botões à mostra.
   - Nenhuma função some: as telas novas (Resumo do dia, Empresas, Saúde do
     cliente, Implantação, Cancelamento, Renovações, Upgrade, Propostas,
     Indicações, Reativações, Automações, Cadências, Fila de envio, Histórico)
     ficam no grupo "Gestão" do menu e em "Todas as funções", e abrem numa
     JANELA por cima do CRM. Respostas rápidas novas, Imagens e Documentos
     continuam no campo de mensagem. A ficha do cliente continua no painel lateral.
   - Consultar protocolo: acha o atendimento pelo número (chat do sistema,
     WhatsApp e Nexum Pay), mostra a situação e abre a conversa ou o histórico.
   - Opções da lista (responsável, fora do prazo, ação atrasada, visões salvas,
     selecionar várias e exportar) numa janela.
   Não grava nada novo no banco além do que as funções antigas já gravavam.
   Voltar ao visual de 5 áreas: tirar as duas linhas <script> crm-classico-* do
   crm.html, ou abrir crm.html?visual=novo.
   ===================================================================== */
(function () {
  'use strict';
  const W = window, D = document, H = D.documentElement, CL = W.__crmCl, AR = W.__ar;
  if (!CL || !AR || typeof C === 'undefined' || W.__crmClOn) return;
  if (/[?&]visual=(novo|antigo)\b/.test(location.search)) return;
  W.__crmClOn = true;
  const O = CL.orig, { LS, fx, ABAS, AREAS } = AR, nada = () => { };
  H.classList.add('crm-cl'); H.classList.remove('cv2');

  Object.assign(ICN, {
    cl_proto: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h5"/><path d="M14 2v6h6v3"/><path d="M8 9h2M8 13h4"/><circle cx="16.5" cy="16.5" r="3.5"/><path d="m21 21-2-2"/>',
    cl_grade: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
    cl_opc: '<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>',
    cl_x: '<path d="M18 6 6 18M6 6l12 12"/>',
    cl_hist: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 7v5l3 2"/>',
    cl_abrir: '<path d="M14 4h6v6M20 4l-9 9"/><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
    cl_copiar: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1"/>'
  });
  const Ic = n => I(ICN[n] ? n : 'cl_grade');

  /* as telas antigas voltam a abrir como antes, em janela (modal) */
  Object.keys(CL.leg).forEach(n => { W[n] = CL.leg[n]; });

  /* ---------------- vistas ---------------- */
  const LEGV = v => ['inbox', 'kanban', 'npay', 'ct'].includes(v);
  const JAN = { on: false, base: LEGV(C.view) ? C.view : 'inbox' };
  if (!LEGV(C.view)) { C.view = 'inbox'; try { localStorage.setItem('crmnx:v', 'inbox'); } catch (e) { self.__eng && __eng(e); } }
  const AR_DES = desenhar;

  desenhar = function () {
    const v = C.view;
    if (!LEGV(v)) return abrirJanela();
    if (JAN.on) fecharJanela(true);
    JAN.base = v;
    return O.desenhar.apply(this, arguments);
  };
  desenharNav = function () {
    const v = C.view; if (!LEGV(v)) C.view = JAN.base;
    try { O.desenharNav.apply(this, arguments); } finally { C.view = v; }
    fx(navExtra);
  };
  desenharLista = function () { const r = O.desenharLista.apply(this, arguments); fx(listaExtra); return r; };
  { const _dc = desenharComposer; desenharComposer = function () { const r = _dc.apply(this, arguments); fx(semMais); return r; }; }

  /* campo de mensagem: todos os botões à mostra (o redesenho guardava metade num "Mais") */
  function semMais() {
    const t = $('#cp .cp-t'), b = t && $('#ar-mais', t), cx = t && $('.ar-mais-c', t); if (!b || !cx) return;
    [...cx.children].forEach(x => t.insertBefore(x, b)); b.remove(); cx.remove();
  }

  /* ---------------- janela das telas de gestão ---------------- */
  function abrirJanela() {
    let w = $('#cl-win');
    if (!w) {
      w = D.createElement('div'); w.id = 'cl-win'; w.className = 'cl-win';
      w.innerHTML = '<div class="cl-wb" role="dialog" aria-modal="true" aria-label="Tela do CRM"><div id="cl-wc"></div></div>';
      D.body.appendChild(w); w.addEventListener('mousedown', e => { if (e.target === w) fecharJanela(); });
    }
    JAN.on = true; H.classList.add('cl-jan');
    if (!$('#root .app')) { const v = C.view; C.view = JAN.base; try { O.desenhar(); } finally { C.view = v; } }
    const root = $('#root'), nav = $('#nav'), wc = $('#cl-wc');
    root.id = 'root-cl'; if (nav) nav.id = 'nav-cl'; wc.id = 'root';
    try { AR_DES(); } catch (e) { self.__eng && __eng(e); } finally { wc.id = 'cl-wc'; root.id = 'root'; if (nav) nav.id = 'nav'; }
    const wn = $('.nav', wc); if (wn) wn.remove();
    const h = $('#ar-h', wc);
    if (h && !$('#cl-wx', h)) { h.insertAdjacentHTML('beforeend', `<button type="button" class="ib cl-wx" id="cl-wx" title="Fechar (Esc)" aria-label="Fechar">${Ic('cl_x')}</button>`); $('#cl-wx', h).onclick = () => fecharJanela(); }
    fx(desenharNav);
  }
  function fecharJanela(semDesenhar) {
    const w = $('#cl-win'); if (w) w.remove();
    JAN.on = false; H.classList.remove('cl-jan');
    if (!LEGV(C.view)) { C.view = JAN.base; try { localStorage.setItem('crmnx:v', C.view); } catch (e) { self.__eng && __eng(e); } }
    if (!semDesenhar) desenhar();
  }
  W.crmFecharJanela = () => { if (JAN.on) fecharJanela(); };
  D.addEventListener('keydown', e => {
    if (e.key !== 'Escape' || !JAN.on) return;
    if (($('#mr') && $('#mr').innerHTML) || $('#ar-gv.on') || $('#ar-pk') || $('.ar-pop') || W.__nxDlg) return;
    fecharJanela();
  }, true);

  /* funções antigas que já tinham janela própria: abrem a janela de antes */
  const VELHAS = { 'a:hoje-rt': 'abrirRetornos', 'a:vd-fun': 'abrirFunil', 'a:vd-prev': 'abrirPrevisao65', 'a:vd-com': 'abrirComissoes', 'a:vd-plc': 'abrirPlacar62', 'a:cl-esf': 'abrirEsfriando', 'a:cl-vc': 'abrirVencidas', 'a:au-cfg': 'configuracoes', 'a:au-base': 'abrirBase', 'a:au-eq': 'abrirEquipe', 'a:au-rq': 'abrirRq65', 'a:au-wa': 'conectarWhats' };
  function irPara(k) {
    fechar();
    if (k === 'a:hoje-tr' && W.crmAbrirTempos) return W.crmAbrirTempos(30);
    if (VELHAS[k] && typeof W[VELHAS[k]] === 'function') return W[VELHAS[k]]();
    if (LEGV(k)) { C.view = k; try { localStorage.setItem('crmnx:v', k); } catch (e) { self.__eng && __eng(e); } return desenhar(); }
    AR.ir(k);
  }
  W.crmClIr = irPara;

  /* ---------------- menu: grupo Gestão, Consultar protocolo e Todas as funções ---------------- */
  const GESTAO = [['a:hoje', 'Resumo do dia', 'sol'], ['a:cl-emp', 'Empresas', 'grupo'], ['a:cl-saude', 'Saúde do cliente', 'alerta'], ['a:vd-prop', 'Propostas', 'doc'], ['a:au-reg', 'Automações', 'robo']];
  const todasAbas = () => { const m = new Map(); AREAS.forEach(a => { if (a.k === 'conv') return; fx(() => ABAS[a.k]().forEach(([k, n]) => { if (!m.has(k)) m.set(k, n); })); }); return m; };
  function navExtra() {
    const el = $('#nav'); if (!el || $('#cl-gst', el) || el.closest('#cl-win')) return;
    const ct = $('[data-vw="ct"]', el) || $('[data-vw="npay"]', el) || $('[data-vw="kanban"]', el);
    const bp = D.createElement('button'); bp.id = 'nv-proto'; bp.type = 'button'; bp.innerHTML = `${Ic('cl_proto')}<span>Consultar protocolo</span>`; bp.title = 'Achar um atendimento pelo número do protocolo';
    if (ct) ct.after(bp); else el.appendChild(bp);
    bp.onclick = () => { el.classList.remove('aberto'); consultarProtocolo(); };
    const abas = todasAbas(), itensG = GESTAO.filter(([k]) => abas.has(k));
    const fl = [...el.children].find(x => x.tagName === 'H6');
    const g = D.createElement('div'); g.id = 'cl-gst'; g.className = 'cl-gst';
    g.innerHTML = `<h6>Gestão</h6>${itensG.map(([k, n, ic]) => `<button type="button" data-clg="${esc(k)}" class="${C.view === k ? 'on' : ''}">${I(ic)}<span>${esc(n)}</span></button>`).join('')}<button type="button" data-clg="-todas">${Ic('cl_grade')}<span>Todas as funções</span></button>`;
    if (fl) fl.before(g); else el.appendChild(g);
    $$('[data-clg]', g).forEach(b => b.onclick = () => { el.classList.remove('aberto'); const k = b.dataset.clg; if (k === '-todas') return todasFuncoes(); irPara(k); });
  }

  /* janela com todas as funções, por assunto */
  const ICK = { 'a:hoje': 'sol', 'a:hoje-rt': 'calendario', 'a:hoje-tr': 'relogio', kanban: 'kanban', 'a:vd-fun': 'funil', 'a:vd-prev': 'subir', 'a:vd-com': 'moeda', 'a:vd-plc': 'barras', 'a:vd-reat': 'historico', 'a:vd-up': 'subir', 'a:vd-prop': 'doc', 'a:vd-ind': 'grupo', 'a:cl-emp': 'grupo', 'a:cl-saude': 'alerta', 'a:cl-risco': 'alerta', 'a:cl-impl': 'implanta', 'a:cl-canc': 'sair', 'a:cl-cob': 'moeda', 'a:cl-esf': 'alerta', 'a:cl-ren': 'calendario', 'a:cl-vc': 'moeda', ct: 'doc', 'a:au-reg': 'robo', 'a:au-cad': 'repetir', 'a:au-cfg': 'engrenagem', 'a:au-base': 'livro', 'a:au-eq': 'grupo', 'a:au-rq': 'chatl', 'a:au-fila': 'fila', 'a:au-wa': 'qr', 'a:au-hist': 'historico' };
  function todasFuncoes() {
    const esc2 = s => esc(s), tema = H.classList.contains('ar-esc');
    const sec = AREAS.filter(a => a.k !== 'conv').map(a => { let l = []; fx(() => { l = ABAS[a.k](); }); if (!l.length) return '';
      return `<section class="cl-fs"><h4>${esc2(a.n)}<small>${esc2(a.d)}</small></h4><div class="cl-fg">${l.map(([k, n]) => `<button type="button" class="cl-fb" data-clf="${esc2(k)}">${I(ICK[k] && ICN[ICK[k]] ? ICK[k] : 'cl_grade')}<span>${esc2(n)}</span></button>`).join('')}</div></section>`; }).join('');
    modal('Todas as funções do CRM', `<div class="cl-fs"><div class="cl-fg"><button type="button" class="cl-fb" data-clf="-proto">${Ic('cl_proto')}<span>Consultar protocolo</span></button><button type="button" class="cl-fb" data-clf="inbox">${I('inbox')}<span>Caixa de entrada</span></button>${podeNpay() ? `<button type="button" class="cl-fb" data-clf="npay">${I('cartao')}<span>Atendimento Nexum Pay</span></button>` : ''}<button type="button" class="cl-fb" data-clf="-tema">${I(tema ? 'sol' : 'lua')}<span>${tema ? 'Modo claro' : 'Modo escuro'}</span></button></div></div>${sec}`,
      { largo: true, foot: '<button class="btn sec" data-close>Fechar</button>', onMount: m => { const md = m.closest('.md'); if (md) md.classList.add('cl-md-g');
        $$('[data-clf]', m).forEach(b => b.onclick = () => { const k = b.dataset.clf; if (k === '-proto') { fechar(); return consultarProtocolo(); } if (k === '-tema') { const e = !H.classList.contains('ar-esc'); H.classList.toggle('ar-esc', e); LS.set('crmnx:tema', e ? 'escuro' : 'claro'); fechar(); return; } irPara(k); }); } });
  }
  W.crmTodasFuncoes = todasFuncoes;

  /* ---------------- lista de atendimentos ---------------- */
  const LT = { on: false, sel: new Set() };
  const aberto = i => i && i.etapa !== 'fim' && i.etapa !== 'oculto';
  function listaExtra() {
    const el = $('#lst'), h = el && $('.lst-h', el), h2 = h && $('h2', h); if (!h2 || $('#cl-opc', h2)) return;
    const nova = $('#ls-nova', h2), at = ativos();
    const bts = `<button type="button" class="ib cl-lb" id="cl-lproto" title="Consultar protocolo" aria-label="Consultar protocolo">${Ic('cl_proto')}</button><button type="button" class="ib cl-lb ${at.length || LT.on ? 'on' : ''}" id="cl-opc" title="Opções da lista: responsável, fora do prazo, visões salvas, selecionar várias e exportar" aria-label="Opções da lista">${Ic('cl_opc')}${at.length ? `<i>${at.length}</i>` : ''}</button>`;
    if (nova) nova.insertAdjacentHTML('beforebegin', bts); else h2.insertAdjacentHTML('beforeend', bts);
    $('#cl-lproto', h2).onclick = () => consultarProtocolo();
    $('#cl-opc', h2).onclick = () => opcoesLista();
    if (at.length) {
      const tabs = $('.tabs', h); const c = D.createElement('div'); c.className = 'cl-chips';
      c.innerHTML = at.map(([k, n]) => `<span>${esc(n)}<button type="button" data-clx="${k}" aria-label="Tirar o filtro ${esc(n)}">${Ic('cl_x')}</button></span>`).join('');
      (tabs || h2).after(c);
      $$('[data-clx]', c).forEach(b => b.onclick = () => { const k = b.dataset.clx; C.f[k] = k === 'at' ? '' : false; salvarF(); desenharLista(); });
    }
    /* prazo de resposta em cada atendimento e seleção de vários */
    const lb = $('.lst-b', el) || el, mapa = new Map(itens().map(i => [i.key, i]));
    $$('.it[data-it]', lb).forEach(d => { const i = mapa.get(d.dataset.it); if (!i) return; const l3 = d.querySelector('.l3') || d.querySelector('.tx'); const s = fx(AR.slaPill, i);
      if (s && l3) { $$('.pill', l3).forEach(p => { if (/^Esperando /.test(p.textContent)) p.remove(); }); l3.insertAdjacentHTML('afterbegin', s); }
      if (LT.on) { d.classList.add('ar-lt'); d.insertAdjacentHTML('afterbegin', `<input type="checkbox" class="ar-ck" aria-label="Selecionar ${esc(i.nome)}" ${LT.sel.has(i.key) ? 'checked' : ''}>`); const ck = d.querySelector('.ar-ck'); ck.onclick = e => { e.stopPropagation(); if (ck.checked) LT.sel.add(i.key); else LT.sel.delete(i.key); barraLote(); }; } });
    if (LT.on) barraLote();
  }
  function ativos() {
    const f = C.f, l = [];
    if (f.at) l.push(['at', f.at === '-' ? 'Sem responsável' : ((C.membros || {})[f.at] || {}).nome || f.at]);
    if (f.sla) l.push(['sla', 'Fora do prazo']); if (f.pa) l.push(['pa', 'Ação atrasada']);
    return l;
  }
  function opcoesLista() {
    const f = C.f, vis = LS.get('crmnx:visoes', []), ats = dono() || coord() ? [['', 'Todos os responsáveis'], ['-', 'Sem responsável'], ...membros().map(m => [m.email, m.nome])] : null;
    const nF = itens().filter(i => aberto(i) && AR.precisa(i) && fx(AR.slaPill, i) && /Atrasado/.test(AR.slaPill(i))).length;
    modal('Opções da lista', `${ats ? `<div class="fld"><label for="cl-oat">Responsável</label><select class="inp" id="cl-oat">${opts(ats, f.at || '')}</select></div>` : ''}
      <div class="fld"><label>Mostrar só</label><div class="cl-ck">
        <label><input type="checkbox" id="cl-omeus" ${f.meus ? 'checked' : ''}> Atribuídos a mim</label>
        <label><input type="checkbox" id="cl-osla" ${f.sla ? 'checked' : ''}> Fora do prazo de resposta${nF ? ` (${nF})` : ''}</label>
        ${f.pa ? `<label><input type="checkbox" id="cl-opa" checked> Próxima ação atrasada</label>` : ''}
        <label><input type="checkbox" id="cl-orisco" ${f.risco ? 'checked' : ''}> Clientes em risco</label></div></div>
      <div class="fld"><label>Visões salvas</label>${vis.length ? `<div class="cl-vis">${vis.map((v, x) => `<div><button type="button" class="btn sec sm" data-clv="${x}">${I('funil')}${esc(v.nome)}</button><button type="button" class="ib" data-clvx="${x}" title="Apagar" aria-label="Apagar a visão ${esc(v.nome)}">${I('lixo')}</button></div>`).join('')}</div>` : '<p class="hint" style="margin:0 0 6px">Nenhuma visão salva.</p>'}
        <div style="display:flex;gap:8px;margin-top:6px"><input class="inp" id="cl-ovn" maxlength="40" placeholder="Nome para os filtros atuais"><button type="button" class="btn sec sm" id="cl-ovs">${I('salvar')}Salvar</button></div></div>
      <div class="fld"><label>Ações</label><div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn sec sm" id="cl-olt">${I('selecao')}${LT.on ? 'Parar de selecionar' : 'Selecionar várias'}</button><button type="button" class="btn sec sm" id="cl-ocsv">${I('baixar')}Exportar a lista (CSV)</button></div></div>`,
      { foot: '<button class="btn sec" data-close>Fechar</button><button class="btn" id="cl-oap">Aplicar</button>', onMount: m => {
        const md = m.closest('.md') || m;
        $('#cl-oap', md).onclick = () => { const a = $('#cl-oat', md); if (a) C.f.at = a.value; C.f.meus = $('#cl-omeus', md).checked; C.f.sla = $('#cl-osla', md).checked; C.f.pa = !!($('#cl-opa', md) && $('#cl-opa', md).checked); C.f.risco = $('#cl-orisco', md).checked; if (C.f.sla) C.f.etapa = 'semresp'; salvarF(); fechar(); desenhar(); };
        $$('[data-clv]', md).forEach(b => b.onclick = () => { const v = vis[+b.dataset.clv]; if (!v) return; C.f = { ...C.f, ...v.f, q: '' }; salvarF(); fechar(); desenhar(); toast(`Visão "${v.nome}" aplicada.`); });
        $$('[data-clvx]', md).forEach(b => b.onclick = () => { vis.splice(+b.dataset.clvx, 1); LS.set('crmnx:visoes', vis); toast('Visão apagada.'); opcoesLista(); });
        $('#cl-ovs', md).onclick = () => { const n = $('#cl-ovn', md).value.trim(); if (!n) return toast('Digite um nome para a visão.', true); const { q, ...ff } = C.f; vis.push({ nome: n.slice(0, 40), f: ff }); LS.set('crmnx:visoes', vis.slice(-12)); toast('Visão salva.'); opcoesLista(); };
        $('#cl-olt', md).onclick = () => { LT.on = !LT.on; LT.sel.clear(); const b = $('#cl-lt'); if (b && !LT.on) b.remove(); fechar(); desenharLista(); };
        $('#cl-ocsv', md).onclick = () => { fx(AR.csv, 'conversas', ['Nome', 'Empresa', 'Canal', 'Fila', 'Situação', 'Responsável', 'Protocolo', 'Última mensagem', 'Atualizado'], ordenar(filtrar(itens())).map(i => [i.nome, i.empresa || '', CANAIS[i.canal][0], i.fila ? FILAS[i.fila].nome : 'Triagem', (ETAPAS.find(x => x[0] === i.etapa) || ['', i.etapa])[1], i.atendente || '', protoDe(i), String(i.ultima || '').replace(/\s+/g, ' ').slice(0, 200), i.em ? new Date(i.em).toLocaleString('pt-BR') : ''])); };
      } });
  }
  function barraLote() {
    let b = $('#cl-lt'); const lst = $('#lst'); if (!lst) return; if (!b) { b = D.createElement('div'); b.id = 'cl-lt'; b.className = 'ar-lb'; lst.appendChild(b); }
    const n = LT.sel.size;
    b.innerHTML = `<b>${n} selecionada${n === 1 ? '' : 's'}</b><span class="sp"></span><button class="btn sec sm" data-cll="todas">Todas</button><button class="btn sm" data-cll="assumir" ${n ? '' : 'disabled'}>${I('assumir')}Atribuir a mim</button><button class="btn sec sm" data-cll="etiqueta" ${n ? '' : 'disabled'}>${I('tag')}Etiqueta</button>${filasMinhas().length > 1 ? `<button class="btn sec sm" data-cll="fila" ${n ? '' : 'disabled'}>${I('camadas')}Fila</button>` : ''}<button class="ib" data-cll="sair" title="Parar de selecionar" aria-label="Parar de selecionar">${Ic('cl_x')}</button>`;
    $$('[data-cll]', b).forEach(x => x.onclick = () => acaoLote(x.dataset.cll, x));
  }
  async function acaoLote(a, btn) {
    if (a === 'sair') { LT.on = false; LT.sel.clear(); const b = $('#cl-lt'); if (b) b.remove(); return desenharLista(); }
    if (a === 'todas') { $$('#lst .it[data-it]').forEach(d => LT.sel.add(d.dataset.it)); return desenharLista(); }
    const l = itens().filter(i => LT.sel.has(i.key)); if (!l.length) return;
    const confirmar = AR.confirmar;
    if (a === 'assumir') { if (!(await confirmar(`Atribuir ${l.length} conversa${l.length === 1 ? '' : 's'} a você?`))) return; btn.disabled = true; let ok = 0; for (const i of l) { try { await atualizar(i, { atendente: C.nome, atendenteEmail: C.user.email }); await registro(i, `${C.nome} assumiu o atendimento`); ok++; } catch (e) { self.__eng && __eng(e); } } toast(`${ok} conversa${ok === 1 ? '' : 's'} atribuída${ok === 1 ? '' : 's'} a você.`); }
    else if (a === 'etiqueta') { const t = W.nxPrompt ? await nxPrompt(`Etiqueta para ${l.length} conversa${l.length === 1 ? '' : 's'}`, '', { titulo: 'Adicionar etiqueta' }) : prompt('Etiqueta'); const v = String(t || '').trim().slice(0, 24); if (!v) return; let ok = 0; for (const i of l) { try { await atualizar(i, { etiquetas: [...new Set([...(i.tags || []), v])] }); ok++; } catch (e) { self.__eng && __eng(e); } } toast(`Etiqueta "${v}" em ${ok} conversa${ok === 1 ? '' : 's'}.`); }
    else if (a === 'fila') {
      const wa = l.filter(i => i.canal === 'wa'); if (!wa.length) return toast('A troca de fila em lote vale para conversas do WhatsApp.', true);
      return modal(`Mover ${wa.length} conversa${wa.length === 1 ? '' : 's'} do WhatsApp`, `<div class="cl-ck">${filasMinhas().map(k => `<button type="button" class="btn sec" data-clfl="${k}" style="justify-content:flex-start"><i class="dot" style="background:${FILAS[k].cor}"></i>${esc(FILAS[k].nome)}</button>`).join('')}</div><p class="hint">O cliente não recebe aviso. O histórico vai junto.</p>`,
        { foot: '<button class="btn sec" data-close>Cancelar</button>', onMount: m => $$('[data-clfl]', m.closest('.md') || m).forEach(b => b.onclick = async () => { fechar(); const k = b.dataset.clfl; let ok = 0; for (const i of wa) { try { await atualizar(i, { coluna: k, fila: k, etapa: 'fila', transferidoEm: agora() }); await registro(i, `Transferido para ${FILAS[k].nome} por ${C.nome} (em lote)`); ok++; } catch (e) { self.__eng && __eng(e); } } toast(`${ok} conversa${ok === 1 ? '' : 's'} movida${ok === 1 ? '' : 's'} para ${FILAS[k].nome}.`); LT.sel.clear(); desenharLista(); }) });
    }
    LT.sel.clear(); desenharLista();
  }

  /* ---------------- consultar protocolo ---------------- */
  const protoDe = i => !i ? '' : i.canal === 'sistema' ? String(i.id) : String((i.raw && (i.raw.protocolo || i.raw.protocoloCrm)) || '');
  const SIT_SUP = { bot: 'Com o assistente virtual', analise: 'Em análise (com a equipe)', atendendo: 'Em atendimento', aguardando: 'Aguardando o cliente', concluido: 'Concluído', cancelado: 'Cancelado' };
  const ORIG_SUP = { rh: 'NEXUM RH', recrutamento: 'Recrutamento e Seleção', datacon: 'DATACON', nexumcell: 'NexumCell', site: 'Site' };
  const fdh = s => { try { return s ? new Date(s).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }).replace(',', '') : '—'; } catch (e) { return '—'; } };
  let ultimaBusca = '';
  function consultarProtocolo(q) {
    if (JAN.on) fecharJanela(true);
    modal('Consultar protocolo', `<form class="cl-pf" id="cl-pfm" autocomplete="off"><label for="cl-pq">Número do protocolo</label><div class="cl-pr"><div class="busca" style="flex:1">${I('busca')}<input class="inp" id="cl-pq" inputmode="numeric" maxlength="24" placeholder="Ex.: 2612222449" value="${esc(q != null ? q : ultimaBusca)}"></div><button class="btn" id="cl-pb">${I('busca')}Consultar</button></div>
      <p class="hint" style="margin:6px 0 0">Vale para o chat do sistema (NEXUM RH e Recrutamento), o WhatsApp e o Nexum Pay. Pode digitar só uma parte do número.</p></form><div id="cl-pres" class="cl-pres" aria-live="polite"></div>`,
      { largo: true, foot: '<button class="btn sec" data-close>Fechar</button>', onMount: m => { const md = m.closest('.md') || m; md.classList.add('cl-md-p');
        const inp = $('#cl-pq', md); $('#cl-pfm', md).onsubmit = e => { e.preventDefault(); buscarProtocolo(inp.value, md); };
        setTimeout(() => { inp.focus(); inp.select(); }, 30); if (inp.value.replace(/\D/g, '').length >= 4) buscarProtocolo(inp.value, md); } });
  }
  W.crmConsultarProtocolo = consultarProtocolo;
  async function buscarProtocolo(txt, md) {
    const q = String(txt || '').replace(/\D/g, ''), box = $('#cl-pres', md); if (!box) return;
    if (q.length < 4) { box.innerHTML = '<div class="cl-pv">Digite pelo menos 4 números do protocolo.</div>'; return; }
    ultimaBusca = q; box.innerHTML = '<div class="cl-pv">Procurando…</div>';
    const res = [], vistos = new Set();
    itens().forEach(i => { const p = protoDe(i); if (p && p.includes(q)) { res.push({ t: 'item', p, i }); vistos.add(p); } });
    (C.sup || []).forEach(x => { const p = String(x.protocolo || ''); if (p.includes(q) && !vistos.has(p)) { res.push({ t: 'sup', p, x }); vistos.add(p); } });
    if (podeNpay()) { try { if (!NP.lista && typeof npayBadge === 'function') await npayBadge(); } catch (e) { self.__eng && __eng(e); } (NP.lista || []).forEach(c => { const p = String(c.protocolo || ''); if (p.includes(q)) res.push({ t: 'np', p, c }); }); }
    if (!vistos.has(q) && podeSup() && q.length >= 6 && FB && FB.db) { try { const s = await FB.db.doc(`suporte/${q}`).get(); if (s.exists && s.data().protocolo) res.push({ t: 'sup', p: q, x: s.data(), antigo: true }); } catch (e) { self.__eng && __eng(e); } }
    if (!box.isConnected) return;
    res.sort((a, b) => (b.p === q) - (a.p === q));
    if (!res.length) { box.innerHTML = `<div class="cl-pv">${Ic('cl_proto')}<b>Nenhum atendimento com o protocolo ${esc(q)}.</b><span>Confira o número com o cliente. Os protocolos do chat do sistema têm 10 números (ano, mês, dia e sequência).</span></div>`; return; }
    box.innerHTML = `<p class="cl-pn">${res.length} atendimento${res.length === 1 ? '' : 's'} encontrado${res.length === 1 ? '' : 's'}</p>` + res.slice(0, 20).map((r, x) => cartaoProtocolo(r, x)).join('');
    $$('[data-clp]', box).forEach(b => b.onclick = () => acaoProtocolo(res[+b.dataset.clp], b.dataset.cla));
  }
  function cartaoProtocolo(r, x) {
    let nome, emp, canal, sit, tom = '', aberto = '', atend = '', ult = '', sis = '';
    if (r.t === 'item') { const i = r.i; nome = i.nome; emp = i.empresa || ''; canal = CANAIS[i.canal][0]; sit = (ETAPAS.find(e => e[0] === i.etapa) || ['', i.etapa])[1]; if (i.canal === 'sistema' && SIT_SUP[i.raw.status]) sit = SIT_SUP[i.raw.status]; tom = i.etapa === 'fim' ? 'ok' : i.ultimaDe === 'cliente' ? 'bad' : 'warn'; aberto = (i.raw && (i.raw.criadoEm || i.raw.em)) || ''; atend = i.atendente; ult = i.ultima; sis = i.canal === 'sistema' ? (ORIG_SUP[i.raw.origem] || '') : i.fila && FILAS[i.fila] ? FILAS[i.fila].nome : ''; }
    else if (r.t === 'sup') { const s = r.x, ms = s.msgs || []; nome = s.nome || s.empresa || 'Cliente'; emp = s.empresa || ''; canal = 'Chat do sistema'; sit = SIT_SUP[s.status] || s.status || ''; tom = ['concluido', 'cancelado'].includes(s.status) ? 'ok' : 'warn'; aberto = s.criadoEm; atend = s.atendente; ult = (ms[ms.length - 1] || {}).t || ''; sis = ORIG_SUP[s.origem] || ''; }
    else { const c = r.c; nome = c.nome; emp = ''; canal = 'Nexum Pay'; sit = (typeof NP_ST === 'object' && NP_ST[c.status]) || c.status; tom = c.status === 'ENCERRADO' ? 'ok' : 'warn'; aberto = c.criadoEm || ''; atend = c.atendente || ''; ult = c.ultimaMsg || ''; sis = (typeof NP_ORG === 'object' && NP_ORG[c.origem]) || ''; }
    const podeAbrir = r.t === 'item' || r.t === 'np' || (r.t === 'sup' && itens().some(i => i.key === 'sp:' + r.p));
    const podeHist = r.t === 'sup' || (r.t === 'item' && r.i.canal === 'sistema');
    return `<article class="cl-pc"><div class="cl-pch"><div><b>Protocolo ${esc(r.p)}</b><span class="pill cl-${tom}">${esc(sit || '—')}</span>${r.antigo ? '<span class="pill">Atendimento antigo</span>' : ''}</div><button type="button" class="ib" data-clp="${x}" data-cla="copiar" title="Copiar o número" aria-label="Copiar o número do protocolo">${Ic('cl_copiar')}</button></div>
      <div class="cl-kv"><span>Cliente</span><b>${esc(nome || '—')}</b>${emp ? `<span>Empresa</span><b>${esc(emp)}</b>` : ''}<span>Canal</span><b>${esc(canal)}${sis ? ' · ' + esc(sis) : ''}</b><span>Aberto em</span><b>${esc(fdh(aberto))}</b><span>Responsável</span><b>${esc(atend || '—')}</b></div>
      ${ult ? `<p class="cl-pu" title="Última mensagem">${esc(String(ult).slice(0, 160))}</p>` : ''}
      <div class="cl-pa">${podeAbrir ? `<button type="button" class="btn sm" data-clp="${x}" data-cla="abrir">${Ic('cl_abrir')}${r.t === 'np' ? 'Abrir no Nexum Pay' : 'Abrir a conversa'}</button>` : ''}${podeHist ? `<button type="button" class="btn sec sm" data-clp="${x}" data-cla="hist">${Ic('cl_hist')}Ver o histórico</button>` : ''}</div></article>`;
  }
  async function acaoProtocolo(r, a) {
    if (!r) return;
    if (a === 'copiar') { try { await navigator.clipboard.writeText(r.p); toast('Número copiado.'); } catch (e) { toast('Não foi possível copiar.', true); } return; }
    if (a === 'hist') return historicoProtocolo(r);
    fechar();
    if (r.t === 'np') { NP.sel = r.c.id; C.view = 'npay'; try { localStorage.setItem('crmnx:v', 'npay'); } catch (e) { self.__eng && __eng(e); } return desenhar(); }
    const key = r.t === 'item' ? r.i.key : 'sp:' + r.p, i = itens().find(x => x.key === key); if (!i) return toast('Este atendimento não está mais na lista.', true);
    C.f = { ...C.f, fila: 'todas', canal: 'todos', meus: false, risco: false, at: '', sla: false, pa: false, q: '', etapa: i.etapa === 'fim' ? 'fim' : 'abertos' }; salvarF();
    if (C.view !== 'inbox') { C.view = 'inbox'; try { localStorage.setItem('crmnx:v', 'inbox'); } catch (e) { self.__eng && __eng(e); } desenhar(); }
    abrir(key);
  }
  async function historicoProtocolo(r) {
    let s = r.t === 'sup' ? r.x : r.i.raw;
    if (!s || !s.msgs) { try { const d = await FB.db.doc(`suporte/${r.p}`).get(); if (d.exists) s = d.data(); } catch (e) { self.__eng && __eng(e); } }
    if (!s) return toast('Não foi possível ler este atendimento.', true);
    const ms = s.msgs || [], de = m => m.de === 'rh' ? (s.nome || 'Cliente') : m.de === 'bot' ? 'Assistente virtual' : m.de === 'sis' ? 'Sistema' : (m.por || 'Equipe NEXUM');
    const temConv = itens().some(i => i.key === 'sp:' + r.p);
    modal(`Protocolo ${r.p}`, `<div class="cl-kv" style="margin-bottom:12px"><span>Cliente</span><b>${esc(s.nome || '—')}</b><span>Empresa</span><b>${esc(s.empresa || '—')}</b><span>Sistema</span><b>${esc(ORIG_SUP[s.origem] || s.origem || '—')}</b><span>Situação</span><b>${esc(SIT_SUP[s.status] || s.status || '—')}</b><span>Aberto em</span><b>${esc(fdh(s.criadoEm))}</b><span>Última mudança</span><b>${esc(fdh(s.atualizadoEm))}</b><span>Responsável</span><b>${esc(s.atendente || '—')}</b>${s.avaliacao && +s.avaliacao.nota ? `<span>Avaliação</span><b>${+s.avaliacao.nota} de 5</b>` : ''}</div>
      <div class="cl-hm">${ms.length ? ms.map(m => `<div class="cl-hmi ${m.de === 'rh' ? 'cli' : m.de === 'bot' ? 'bot' : 'eq'}"><small>${esc(de(m))} · ${esc(fdh(m.em))}${m.interna || m.nota ? ' · nota interna' : ''}</small><p>${esc(m.t || (m.arquivo ? 'Arquivo: ' + (m.arquivo.nome || '') : ''))}</p></div>`).join('') : '<p class="hint">Sem mensagens.</p>'}</div>`,
      { largo: true, foot: `<button class="btn sec" id="cl-hv">${I('voltar')}Voltar à consulta</button>${temConv ? `<button class="btn" id="cl-ha">${Ic('cl_abrir')}Abrir a conversa</button>` : ''}`, onMount: m => { const md = m.closest('.md') || m; md.classList.add('cl-md-p');
        $('#cl-hv', md).onclick = () => consultarProtocolo(ultimaBusca);
        const ab = $('#cl-ha', md); if (ab) ab.onclick = () => acaoProtocolo({ t: 'sup', p: r.p, x: s }, 'abrir');
        const hm = $('.cl-hm', md); if (hm) hm.scrollTop = hm.scrollHeight; } });
  }

  /* ---------------- estilos ---------------- */
  const css = `
html.crm-cl #np .ar-fl{display:none}
html.crm-cl .cp-t .cv-esc{display:none!important}
.cl-gst{display:contents}
.nav #nv-proto svg.i{color:#7FA8FF}
.lst-h h2 .cl-lb{position:relative;width:32px;height:32px;margin-right:4px;flex:none}.lst-h h2 .cl-lb.on{background:var(--pri-s);color:var(--pri)}.lst-h h2 .cl-lb i{position:absolute;top:-4px;right:-4px;font-style:normal;font-size:10px;font-weight:700;background:var(--pri);color:#fff;border-radius:99px;min-width:16px;line-height:16px;padding:0 4px}
.cl-chips{display:flex;gap:6px;flex-wrap:wrap;margin:0 0 8px}.cl-chips span{display:inline-flex;align-items:center;gap:4px;background:var(--pri-s);color:var(--pri-d);border-radius:99px;padding:2px 4px 2px 10px;font-size:12px;font-weight:600}.cl-chips button{border:0;background:none;color:inherit;display:inline-flex;padding:2px;border-radius:50%;cursor:pointer}.cl-chips svg.i{width:12px;height:12px}
.cl-ck{display:grid;gap:8px}.cl-ck label{display:flex;gap:8px;align-items:center;font-size:13.5px;font-weight:500}.cl-ck input{width:16px;height:16px;accent-color:var(--pri)}
.cl-vis{display:grid;gap:6px}.cl-vis>div{display:flex;gap:6px;align-items:center}.cl-vis .btn{flex:1;justify-content:flex-start}
/* janela das telas */
.cl-win{position:fixed;inset:0;z-index:40;background:rgba(10,23,51,.48);display:flex;align-items:center;justify-content:center;padding:22px;animation:fd .15s}
.cl-wb{width:min(1360px,100%);height:min(920px,100%);background:var(--bg);border-radius:16px;box-shadow:0 30px 80px rgba(6,14,36,.35);overflow:hidden;display:flex;flex-direction:column}
#cl-wc{flex:1;min-height:0;display:flex;flex-direction:column}#cl-wc>.app{display:flex!important;flex-direction:column;flex:1;min-height:0;height:auto!important;width:100%}
#cl-wc .ar-m{height:auto!important;flex:1;min-height:0}#cl-wc .ar-h{position:relative;padding:12px 64px 12px 18px;min-height:58px}#cl-wc .cl-wx{position:absolute;top:12px;right:14px}#cl-wc .ar-abas{max-width:100%;overflow-x:auto;scrollbar-width:thin}#cl-wc .ar-tbs{max-height:calc(min(920px,100vh - 44px) - 200px)}
@media (max-width:900px){.cl-win{padding:0}.cl-wb{border-radius:0;height:100%}#cl-wc .ar-h{padding:10px 12px}}
/* todas as funções */
.cl-md-g{max-width:860px!important}.cl-fs{margin:0 0 16px}.cl-fs h4{margin:0 0 8px;font-size:14px;display:flex;align-items:baseline;gap:8px}.cl-fs h4 small{font-weight:500;color:var(--mut);font-size:12px}
.cl-fg{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:8px}
.cl-fb{display:flex;gap:10px;align-items:center;text-align:left;border:1px solid var(--line);background:var(--card,#fff);border-radius:12px;padding:10px 12px;font-size:13.5px;font-weight:600;color:var(--txt);cursor:pointer;min-height:46px}.cl-fb:hover{border-color:#C9D8FF;background:var(--hover)}.cl-fb svg.i{width:18px;height:18px;color:var(--pri);flex:none}
/* protocolo */
.cl-md-p{max-width:720px!important}.cl-pf label{display:block;font-size:12.5px;font-weight:600;margin-bottom:6px}.cl-pr{display:flex;gap:8px;align-items:stretch}.cl-pr .busca{position:relative;display:flex;align-items:center}.cl-pr .busca svg.i{position:absolute;left:10px;width:16px;height:16px;color:var(--mut)}.cl-pr .busca .inp{padding-left:34px;width:100%;font-size:16px;letter-spacing:.04em}
.cl-pres{margin-top:14px;display:grid;gap:10px}.cl-pn{margin:0;font-size:12.5px;color:var(--mut);font-weight:600}
.cl-pv{display:flex;flex-direction:column;align-items:center;gap:6px;text-align:center;color:var(--mut);padding:18px 10px;font-size:13.5px}.cl-pv svg.i{width:28px;height:28px;color:#B9B7CC}.cl-pv b{color:var(--txt)}
.cl-pc{border:1px solid var(--line);border-radius:12px;padding:12px 14px;background:var(--card,#fff)}.cl-pch{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px}.cl-pch>div{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.cl-pch b{font-size:15px;letter-spacing:.01em}
.cl-kv{display:grid;grid-template-columns:auto 1fr;gap:5px 14px;font-size:13px}.cl-kv span{color:var(--mut)}.cl-kv b{font-weight:600}
.cl-pu{margin:8px 0 0;font-size:12.5px;color:var(--mut);background:var(--soft);border-radius:8px;padding:7px 9px}.cl-pa{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}
.pill.cl-ok{background:var(--ok-s);color:var(--ok)}.pill.cl-warn{background:var(--warn-s);color:var(--warn)}.pill.cl-bad{background:var(--bad-s);color:var(--bad)}
.cl-hm{display:flex;flex-direction:column;gap:8px;max-height:52vh;overflow:auto;padding:10px;background:var(--soft);border-radius:12px;border:1px solid var(--line2)}
.cl-hmi{max-width:82%;border-radius:12px;padding:8px 10px;background:var(--card,#fff);border:1px solid var(--line2)}.cl-hmi.cli{align-self:flex-start}.cl-hmi.bot,.cl-hmi.eq{align-self:flex-end;background:var(--pri-s);border-color:#D5E2FF}.cl-hmi small{display:block;font-size:11px;color:var(--mut);margin-bottom:2px}.cl-hmi p{margin:0;font-size:13px;white-space:pre-wrap;word-break:break-word}
html.ar-esc .cl-fb,html.ar-esc .cl-pc,html.ar-esc .cl-hmi{background:var(--surf);border-color:var(--line)}html.ar-esc .cl-hmi.bot,html.ar-esc .cl-hmi.eq{background:var(--pri-s)}html.ar-esc .cl-wb{background:var(--bg)}
`;
  const st = D.createElement('style'); st.id = 'crm-classico-22dez-css'; st.textContent = css; D.head.appendChild(st);

  /* se o CRM já está aberto quando este arquivo chega, redesenha na casca de antes */
  try { if (C.user && $('#root .app')) desenhar(); } catch (e) { self.__eng && __eng(e); }
})();
