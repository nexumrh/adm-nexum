/* =====================================================================
   CRM de alto padrão (23/12/2026, pedido da Wevellen).
   Fica por cima do CRM clássico (menu comprido) e não tira nenhuma função.
   - Visual: menu azul-marinho com detalhe dourado, lista e conversa mais limpas,
     janelas com cabeçalho azul-marinho, ícone e uma linha explicando para que
     a janela serve. Funciona no modo escuro e no celular.
   - Funções novas (só neste navegador, nada novo no banco):
     1. Rascunho guardado por conversa (troca de conversa e o texto continua lá).
     2. Atender o próximo: abre quem espera há mais tempo (Alt + R).
     3. Modo foco: esconde o menu e a ficha para dar espaço à conversa (Alt + F).
     4. Todas as funções com busca, explicação e estrela para fixar no menu.
     5. Aparência e atalhos: tema, lista compacta, explicações e teclas.
     6. Números do topo da lista clicáveis (abertos, sem resposta, maior espera,
        finalizados hoje).
   Voltar: tirar a linha <script src="crm-alto-padrao-23dez.js"> do crm.html,
   ou abrir crm.html?visual=classico.
   ===================================================================== */
(function () {
  'use strict';
  const W = window, D = document, H = D.documentElement;
  if (typeof C === 'undefined' || !W.__crmClOn || W.__crmAp) return;
  if (/[?&]visual=classico\b/.test(location.search)) return;
  W.__crmAp = true;
  H.classList.add('crm-ap');

  const q = (s, r) => (r || D).querySelector(s), qa = (s, r) => [...(r || D).querySelectorAll(s)];
  const eng = e => { try { self.__eng && self.__eng(e); } catch (x) { } };
  const fx = (f, ...a) => { try { return f(...a); } catch (e) { eng(e); } };
  const LS = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { eng(e); } },
    del(k) { try { localStorage.removeItem(k); } catch (e) { eng(e); } }
  };
  const tx = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const sa = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const digitando = el => !!el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName));

  /* ---------------- ícones ---------------- */
  Object.assign(ICN, {
    ap_foco: '<path d="M4 9V5a1 1 0 0 1 1-1h4M15 4h4a1 1 0 0 1 1 1v4M20 15v4a1 1 0 0 1-1 1h-4M9 20H5a1 1 0 0 1-1-1v-4"/>',
    ap_sairfoco: '<path d="M9 4v4a1 1 0 0 1-1 1H4M20 9h-4a1 1 0 0 1-1-1V4M15 20v-4a1 1 0 0 1 1-1h4M4 15h4a1 1 0 0 1 1 1v4"/>',
    ap_estrela: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
    ap_pincel: '<path d="M12 3a9 9 0 1 0 0 18c1.1 0 1.6-.8 1.6-1.6 0-.5-.2-.9-.5-1.2-.3-.3-.5-.7-.5-1.2 0-.9.7-1.6 1.6-1.6H16a5 5 0 0 0 5-5c0-4.2-4-7.4-9-7.4z"/><circle cx="7.5" cy="11.5" r="1"/><circle cx="10.5" cy="7.5" r="1"/><circle cx="15.5" cy="8.5" r="1"/>',
    ap_teclas: '<rect x="2.5" y="6" width="19" height="12" rx="2"/><path d="M6.5 10h.01M10 10h.01M13.5 10h.01M17 10h.01M7 14h10"/>',
    ap_prox: '<path d="M5 12h12M13 6l6 6-6 6"/><path d="M3 5v14"/>',
    ap_lapis: '<path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>',
    ap_janela: '<rect x="3" y="4" width="18" height="16" rx="2.5"/><path d="M3 9h18"/>',
    ap_novo: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M18.4 5.6l-2.8 2.8M8.4 15.6l-2.8 2.8"/>'
  });
  const Ic = n => I(ICN[n] ? n : 'ap_janela');

  /* ---------------- preferências ---------------- */
  const P = Object.assign({ dens: 'conf', dica: true, rasc: true, foco: false }, LS.get('crmnx:ap', {}) || {});
  const salvarP = () => LS.set('crmnx:ap', P);
  function aplicarP() {
    H.classList.toggle('ap-compacto', P.dens === 'comp');
    H.classList.toggle('ap-semdica', !P.dica);
    H.classList.toggle('ap-foco', !!P.foco);
    const b = q('#ap-foco'); if (b) { b.classList.toggle('on', !!P.foco); b.innerHTML = Ic(P.foco ? 'ap_sairfoco' : 'ap_foco'); b.title = P.foco ? 'Sair do modo foco (Alt + F)' : 'Modo foco: esconde o menu e a ficha (Alt + F)'; }
  }
  function alternarFoco(v) { P.foco = v === undefined ? !P.foco : !!v; salvarP(); aplicarP(); toast(P.foco ? 'Modo foco ligado. Alt + F volta ao normal.' : 'Modo foco desligado.'); }
  function alternarTema(v) { const e = v === undefined ? !H.classList.contains('ar-esc') : v === 'escuro'; H.classList.toggle('ar-esc', e); LS.set('crmnx:tema', e ? 'escuro' : 'claro'); }

  /* ---------------- explicações das janelas ---------------- */
  const DICAS = [
    [/^Configurações do CRM/, 'engrenagem', 'Respostas rápidas, follow-up, cobrança automática, teste grátis, lead do site e pesquisa de satisfação.'],
    [/^Consultar protocolo/, 'cl_proto', 'Digite o número que o cliente recebeu para achar o atendimento e ver o histórico.'],
    [/^Protocolo /, 'cl_proto', 'Histórico completo deste atendimento, do começo ao fim.'],
    [/^Todas as funções/, 'cl_grade', 'Tudo o que o CRM faz, por assunto. Busque pelo nome ou marque a estrela para fixar no menu.'],
    [/^Opções da lista/, 'filtro', 'Escolha o que aparece na lista, salve visões e selecione várias conversas de uma vez.'],
    [/^Aparência e atalhos/, 'ap_pincel', 'Deixe o CRM do seu jeito. Vale só para este computador.'],
    [/^Novidades do CRM/, 'ap_novo', 'O que mudou no CRM para o seu dia render mais.'],
    [/^Nova conversa no WhatsApp/, 'wa', 'Comece uma conversa com um cliente ou lead pelo número do WhatsApp.'],
    [/^Finalizar atendimento/, 'okc', 'Encerre o atendimento. O cliente pode receber a pesquisa de satisfação.'],
    [/^Agendar retorno/, 'calendario', 'Marque dia e hora para voltar a falar com o cliente. O CRM avisa na hora marcada.'],
    [/^Agenda de retornos/, 'calendario', 'Seus retornos marcados: atrasados, de hoje e dos próximos dias.'],
    [/^Etiquetas/, 'tag', 'Marque a conversa com palavras para achar e organizar depois.'],
    [/^Transferir para|^Mover .*conversa/, 'camadas', 'Passe a conversa para outra fila ou pessoa. O histórico vai junto.'],
    [/^Resumo da conversa/, 'resumo', 'Resumo feito pela IA: o que o cliente pediu e o que já foi feito.'],
    [/^Proposta comercial/, 'doc', 'Monte a proposta em PDF com plano, prazo e valor para mandar ao cliente.'],
    [/^Enviar para o cliente analisar/, 'doc', 'Mande um link da proposta. O CRM mostra quando o cliente abrir.'],
    [/^Proposta aceita/, 'okc', 'Registre o aceite do cliente e o que muda no plano dele.'],
    [/^Link de pagamento/, 'cartao', 'Gere a cobrança e mande o link de pagamento ao cliente.'],
    [/^Mandar contrato|^Link de assinatura|^Reenviar contrato/, 'contrato', 'O cliente lê e assina o contrato pelo celular, sem imprimir nada.'],
    [/^Mandar o Plano Fidelidade/, 'escudo', 'Ofereça o desconto do Plano Fidelidade em troca de permanência.'],
    [/^Mandar aulas em vídeo/, 'play', 'Mande ao cliente os links das aulas em vídeo do sistema.'],
    [/^Convidar para o treinamento/, 'agenda', 'Convite com dia, hora e link do treinamento ao vivo.'],
    [/^Regras da comissão/, 'moeda', 'Quanto cada venda paga de comissão e quando ela conta.'],
    [/^Comissões/, 'moeda', 'Quanto cada vendedor ganhou com as vendas do mês.'],
    [/^Funil de vendas/, 'funil', 'Quantos leads estão em cada etapa e quantos viraram clientes.'],
    [/^Previsão de vendas/, 'subir', 'Quanto deve entrar no mês com as negociações em andamento.'],
    [/^Placar de vendas/, 'barras', 'Ranking de vendas da equipe no mês.'],
    [/^Clientes esfriando/, 'alerta', 'Clientes usando menos o sistema. Vale chamar antes que pensem em cancelar.'],
    [/^Cobranças vencidas/, 'moeda', 'Mensalidades vencidas para cobrar, com valor e dias de atraso.'],
    [/^Base de conhecimento/, 'livro', 'Artigos de ajuda para consultar ou mandar ao cliente.'],
    [/^Equipe$/, 'grupo', 'Quem está disponível agora e o que cada um está atendendo.'],
    [/^Conectar o WhatsApp/, 'qr', 'Leia o QR code com o celular da NEXUM para ligar o WhatsApp ao CRM.'],
    [/^Tempo de resposta/, 'relogio', 'Quanto tempo cada atendente leva para responder o cliente.'],
    [/^Ficha do cliente/, 'ficha', 'Tudo sobre o cliente: empresa, plano, conversas, pagamentos e contratos.'],
    [/^Ligar a uma empresa/, 'predio', 'Ligue esta conversa à empresa cliente certa.'],
    [/^Vincular cliente/, 'user', 'Escolha o vendedor responsável por este cliente.'],
    [/^Por que o lead foi perdido/, 'alerta', 'Conte o motivo. Isso ajuda a equipe a vender melhor.'],
    [/^Concluir lead/, 'okc', 'Diga como terminou a negociação com este lead.'],
    [/^Mensagens do Recrutamento/, 'chatl', 'Mensagens prontas do atendimento do Recrutamento pelo WhatsApp.'],
    [/^Começar cadência/, 'repetir', 'Mensagens de acompanhamento em dias marcados, até o cliente responder.'],
    [/^Registrar cancelamento/, 'sair', 'Registre o pedido de cancelamento e o motivo do cliente.'],
    [/^Já falei com o cliente/, 'fone', 'Anote o contato feito para a equipe não repetir.'],
    [/^Editar antes de aprovar/, 'ap_lapis', 'Ajuste o texto antes de aprovar o envio.'],
    [/^Prêmio entregue/, 'presente', 'Registre a entrega do prêmio da indicação.'],
    [/^Atalhos de teclado/, 'ap_teclas', 'Teclas que deixam o atendimento mais rápido.']
  ];
  function decorarModais() {
    qa('#mr .md').forEach(md => {
      const h = q('.md-h', md), h3 = h && q('h3', h); if (!h3 || h3.closest('.ap-mt')) return;
      md.classList.add('ap-md');
      const t = h3.textContent.trim(), d = DICAS.find(([r]) => r.test(t));
      const w = D.createElement('div'); w.className = 'ap-mt';
      w.innerHTML = `<span class="ap-mi" aria-hidden="true">${Ic(d ? d[1] : 'ap_janela')}</span><div class="ap-mtx"></div>`;
      h.insertBefore(w, h3); q('.ap-mtx', w).appendChild(h3);
      if (d && d[2]) q('.ap-mtx', w).insertAdjacentHTML('beforeend', `<p class="ap-ms">${tx(d[2])}</p>`);
      if (md.classList.contains('cl-md-g')) fx(melhorarTodas, md);
    });
  }
  const mr = q('#mr'); if (mr) new MutationObserver(() => fx(decorarModais)).observe(mr, { childList: true, subtree: true });

  /* ---------------- todas as funções: busca, explicação e fixar ---------------- */
  const DESC = {
    '-proto': 'Achar um atendimento pelo número', inbox: 'Todas as conversas em um lugar', npay: 'Clientes do Nexum Pay', '-tema': 'Claro ou escuro',
    '-prox': 'Abre quem espera há mais tempo', '-ap': 'Tema, lista compacta e teclas',
    'a:hoje': 'Pendências e números do dia', 'a:hoje-rt': 'Retornos marcados com clientes', 'a:hoje-tr': 'Velocidade de resposta da equipe',
    kanban: 'Negociações por etapa', 'a:vd-fun': 'Leads em cada etapa', 'a:vd-prev': 'Quanto deve entrar no mês', 'a:vd-com': 'Ganhos de cada vendedor',
    'a:vd-plc': 'Ranking de vendas do mês', 'a:vd-reat': 'Leads perdidos para chamar de novo', 'a:vd-up': 'Clientes prontos para plano maior',
    'a:vd-prop': 'Propostas enviadas e abertas', 'a:vd-ind': 'Clientes que indicaram outros', 'a:vd-teste': 'Contatos de quem está no teste grátis',
    'a:cl-emp': 'Ficha de cada empresa cliente', 'a:cl-saude': 'Nota de uso de cada cliente', 'a:cl-impl': 'Quanto cada cliente já configurou',
    'a:cl-risco': 'Clientes com risco de cancelar', 'a:cl-canc': 'Pedidos de cancelamento', 'a:cl-esf': 'Clientes usando menos o sistema',
    'a:cl-ren': 'Licenças vencendo', 'a:cl-cob': 'Cobranças e prazo de carência', 'a:cl-vc': 'Mensalidades atrasadas', ct: 'Contratos enviados e assinados',
    'a:au-reg': 'O que o CRM faz sozinho', 'a:au-cad': 'Sequências de acompanhamento', 'a:au-cfg': 'Respostas rápidas e ajustes',
    'a:au-base': 'Artigos de ajuda', 'a:au-eq': 'Quem está disponível', 'a:au-rq': 'Mensagens do Recrutamento', 'a:au-fila': 'Mensagens esperando envio',
    'a:au-wa': 'Ligar o WhatsApp ao CRM', 'a:au-hist': 'Tudo o que a equipe fez'
  };
  const ICK = { '-proto': 'cl_proto', inbox: 'inbox', npay: 'cartao', '-tema': 'lua', '-prox': 'ap_prox', '-ap': 'ap_pincel', 'a:hoje': 'sol', 'a:hoje-rt': 'calendario', 'a:hoje-tr': 'relogio', kanban: 'kanban', 'a:vd-fun': 'funil', 'a:vd-prev': 'subir', 'a:vd-com': 'moeda', 'a:vd-plc': 'barras', 'a:vd-reat': 'historico', 'a:vd-up': 'subir', 'a:vd-prop': 'doc', 'a:vd-ind': 'grupo', 'a:vd-teste': 'cl_grade', 'a:cl-emp': 'grupo', 'a:cl-saude': 'alerta', 'a:cl-risco': 'alerta', 'a:cl-impl': 'implanta', 'a:cl-canc': 'sair', 'a:cl-cob': 'moeda', 'a:cl-esf': 'alerta', 'a:cl-ren': 'calendario', 'a:cl-vc': 'moeda', ct: 'doc', 'a:au-reg': 'robo', 'a:au-cad': 'repetir', 'a:au-cfg': 'engrenagem', 'a:au-base': 'livro', 'a:au-eq': 'grupo', 'a:au-rq': 'chatl', 'a:au-fila': 'fila', 'a:au-wa': 'qr', 'a:au-hist': 'historico' };
  const favs = () => { const l = LS.get('crmnx:apfav', []); return Array.isArray(l) ? l.filter(x => x && typeof x.k === 'string').slice(0, 12) : []; };
  function irFuncao(k) {
    if (k === '-proto') return W.crmConsultarProtocolo && W.crmConsultarProtocolo();
    if (k === '-tema') { fechar(); return alternarTema(); }
    if (k === '-prox') { fechar(); return atenderProximo(); }
    if (k === '-ap') return aparencia();
    if (W.crmClIr) W.crmClIr(k);
  }
  function melhorarTodas(md) {
    const b = q('.md-b', md); if (!b || q('.ap-fb', b)) return;
    const prim = q('.cl-fg', b);
    if (prim) prim.insertAdjacentHTML('beforeend', `<button type="button" class="cl-fb" data-clf="-prox">${Ic('ap_prox')}<span>Atender o próximo</span></button><button type="button" class="cl-fb" data-clf="-ap">${Ic('ap_pincel')}<span>Aparência e atalhos</span></button>`);
    qa('[data-clf="-prox"],[data-clf="-ap"]', b).forEach(x => x.onclick = () => irFuncao(x.dataset.clf));
    b.insertAdjacentHTML('afterbegin', `<div class="ap-fb">${I('busca')}<input class="inp" id="ap-fq" placeholder="Buscar função: proposta, cobrança, retorno, contrato..." autocomplete="off" aria-label="Buscar função"></div><section class="cl-fs ap-fav-s" id="ap-favs"></section><p class="ap-fnd" id="ap-fnd" hidden>Nenhuma função com esse nome. Tente outra palavra.</p>`);
    const fl = new Set(favs().map(f => f.k));
    qa('.cl-fb[data-clf]', b).forEach(bt => {
      const k = bt.dataset.clf, sp = q('span', bt);
      if (DESC[k] && sp && !q('small', bt)) { sp.innerHTML = `${tx(sp.textContent)}<small>${tx(DESC[k])}</small>`; }
      if (k === '-tema') return;
      const w = D.createElement('div'); w.className = 'ap-fw'; bt.parentNode.insertBefore(w, bt); w.appendChild(bt);
      w.insertAdjacentHTML('beforeend', `<button type="button" class="ap-st ${fl.has(k) ? 'on' : ''}" data-apst="${tx(k)}" title="${fl.has(k) ? 'Tirar do menu' : 'Fixar no menu'}" aria-label="${fl.has(k) ? 'Tirar do menu' : 'Fixar no menu'}: ${tx(sp ? sp.firstChild.textContent : k)}" aria-pressed="${fl.has(k)}">${Ic('ap_estrela')}</button>`);
    });
    qa('[data-apst]', b).forEach(s => s.onclick = e => {
      e.stopPropagation(); const k = s.dataset.apst, bt = q(`.cl-fb[data-clf="${CSS.escape(k)}"]`, b), nome = bt ? q('span', bt).firstChild.textContent.trim() : k;
      let l = favs(); const tem = l.some(f => f.k === k);
      l = tem ? l.filter(f => f.k !== k) : [...l, { k, n: nome }].slice(-12); LS.set('crmnx:apfav', l);
      s.classList.toggle('on', !tem); s.setAttribute('aria-pressed', String(!tem)); s.title = tem ? 'Fixar no menu' : 'Tirar do menu';
      toast(tem ? `${nome} saiu do menu.` : `${nome} fixado no menu, em Fixados.`); pintarFavs(b); fx(desenharNav);
    });
    pintarFavs(b);
    const inp = q('#ap-fq', b);
    inp.oninput = () => {
      const t = sa(inp.value.trim()); let n = 0;
      qa('.cl-fs', b).forEach(sec => { if (sec.id === 'ap-favs') { sec.hidden = !!t || !favs().length; return; }
        let vis = 0; qa('.cl-fb', sec).forEach(bt => { const ok = !t || sa(bt.textContent).includes(t); (bt.closest('.ap-fw') || bt).hidden = !ok; if (ok) vis++; });
        sec.hidden = !vis; n += vis; });
      q('#ap-fnd', b).hidden = n > 0;
    };
    inp.onkeydown = e => { if (e.key !== 'Enter') return; e.preventDefault(); const f = qa('.cl-fs:not([hidden]):not(#ap-favs) .cl-fb', b).find(x => !(x.closest('.ap-fw') || x).hidden); if (f) f.click(); };
    setTimeout(() => { try { inp.focus(); } catch (e) { eng(e); } }, 40);
  }
  function pintarFavs(b) {
    const s = q('#ap-favs', b); if (!s) return; const l = favs();
    s.hidden = !l.length || !!(q('#ap-fq', b) && q('#ap-fq', b).value.trim());
    s.innerHTML = l.length ? `<h4>Fixados no menu<small>Clique na estrela de qualquer função para fixar ou tirar</small></h4><div class="cl-fg">${l.map(f => `<button type="button" class="cl-fb ap-fx" data-apfx="${tx(f.k)}">${Ic(ICK[f.k] || 'cl_grade')}<span>${tx(f.n)}</span></button>`).join('')}</div>` : '';
    qa('[data-apfx]', s).forEach(x => x.onclick = () => { const o = q(`.cl-fb[data-clf="${CSS.escape(x.dataset.apfx)}"]`, b); if (o) o.click(); else irFuncao(x.dataset.apfx); });
  }

  /* ---------------- menu: Fixados ---------------- */
  function navFixados() {
    const el = q('#nav'); if (!el || el.closest('#cl-win')) return;
    const old = q('#ap-nfx', el); if (old) old.remove();
    const l = favs(); if (!l.length) return;
    const g = D.createElement('div'); g.id = 'ap-nfx'; g.className = 'cl-gst ap-nfx';
    g.innerHTML = `<h6>Fixados</h6>${l.map(f => `<button type="button" data-apn="${tx(f.k)}">${Ic(ICK[f.k] || 'cl_grade')}<span>${tx(f.n)}</span></button>`).join('')}`;
    const gst = q('#cl-gst', el), h6 = qa('h6', el)[0];
    if (gst) gst.before(g); else if (h6) h6.before(g); else el.appendChild(g);
    qa('[data-apn]', g).forEach(b => b.onclick = () => { el.classList.remove('aberto'); irFuncao(b.dataset.apn); });
  }
  { const _dn = desenharNav; desenharNav = function () { const r = _dn.apply(this, arguments); fx(navFixados); return r; }; }

  /* ---------------- lista: faixa do topo, números clicáveis e rascunhos ---------------- */
  const DIAS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
  function listaAp() {
    const el = q('#lst'), h = el && q('.lst-h', el); if (!h) return;
    if (!q('.ap-kick', h)) {
      const d = new Date(), hr = d.getHours(), sd = hr < 12 ? 'Bom dia' : hr < 18 ? 'Boa tarde' : 'Boa noite';
      const nome = String(C.nome || '').trim().split(/\s+/)[0];
      h.insertAdjacentHTML('afterbegin', `<div class="ap-kick"><i></i>${tx(sd)}${nome ? ', ' + tx(nome) : ''} · ${DIAS[d.getDay()]}, ${d.toLocaleDateString('pt-BR', { day: 'numeric', month: 'long' })}</div>`);
    }
    const mt = q('.mt', h);
    if (mt && !mt.dataset.ap) { mt.dataset.ap = '1';
      const acoes = [['abertos', 'Ver os abertos'], ['semresp', 'Ver quem está sem resposta'], ['-prox', 'Abrir quem espera há mais tempo (Alt + R)'], ['fim', 'Ver os finalizados']];
      [...mt.children].forEach((c, x) => { const a = acoes[x]; if (!a) return; c.classList.add('ap-mtc'); c.setAttribute('role', 'button'); c.tabIndex = 0; c.title = a[1];
        const ir = () => { if (a[0] === '-prox') return atenderProximo(); C.f.etapa = a[0]; fx(salvarF); desenharLista(); };
        c.onclick = ir; c.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); ir(); } }; });
      const et = C.f.etapa; const ix = { abertos: 0, semresp: 1, fim: 3 }[et]; if (ix != null && mt.children[ix]) mt.children[ix].classList.add('ap-on');
    }
    if (P.rasc) { const ks = new Set(); try { for (let x = 0; x < localStorage.length; x++) { const k = localStorage.key(x); if (k && k.indexOf('crmnx:rasc:') === 0) ks.add(k.slice(11)); } } catch (e) { eng(e); }
      if (ks.size) qa('.it[data-it]', el).forEach(d => { if (!ks.has(d.dataset.it) || d.dataset.it === C.sel || q('.ap-rp', d)) return; const l3 = q('.l3', d) || q('.tx', d); if (l3) l3.insertAdjacentHTML('afterbegin', `<span class="pill ap-rp" title="Você começou a escrever e não enviou">${Ic('ap_lapis')}Rascunho</span>`); }); }
  }
  { const _dl = desenharLista; desenharLista = function () { const r = _dl.apply(this, arguments); fx(listaAp); return r; }; }

  /* ---------------- atender o próximo ---------------- */
  function atenderProximo() {
    let l = []; fx(() => { l = filtrar(itens()).filter(i => i.etapa !== 'fim' && i.etapa !== 'oculto' && i.ultimaDe === 'cliente'); });
    if (!l.length) fx(() => { l = itens().filter(i => i.etapa !== 'fim' && i.etapa !== 'oculto' && i.ultimaDe === 'cliente'); });
    l = l.filter(i => i.key !== C.sel || l.length === 1);
    if (!l.length) return toast('Ninguém esperando resposta agora.');
    const t = i => { const v = Date.parse(i.clienteDesde || i.em || ''); return isNaN(v) ? Date.now() : v; };
    l.sort((a, b) => t(a) - t(b));
    const i = l[0]; fx(fechar); if (W.crmFecharJanela) fx(W.crmFecharJanela);
    abrir(i.key); toast(`Abrindo ${i.nome}: esperando há ${fx(minFmt, fx(minDesde, i.clienteDesde || i.em)) || 'um tempo'}.`);
  }
  W.crmAtenderProximo = atenderProximo;

  /* ---------------- conversa: modo foco e tela vazia ---------------- */
  function topoAp() {
    const a = q('#ch-h .ch-acoes'); if (!a || q('#ap-foco', a)) return;
    const f = q('#ch-fim', a), b = D.createElement('button'); b.type = 'button'; b.className = 'ib ap-fc'; b.id = 'ap-foco';
    if (f) a.insertBefore(b, f); else a.appendChild(b);
    b.onclick = () => alternarFoco(); aplicarP();
  }
  { const _dt = desenharChatTopo; desenharChatTopo = function () { const r = _dt.apply(this, arguments); fx(topoAp); return r; }; }
  function vazioAp() {
    const s = q('#ch .semsel'); if (!s || q('.ap-vz', s)) return;
    let n = 0; fx(() => { n = itens().filter(i => i.etapa !== 'fim' && i.etapa !== 'oculto' && i.ultimaDe === 'cliente').length; });
    s.insertAdjacentHTML('beforeend', `<div class="ap-vz">${n ? `<button type="button" class="btn" id="ap-vzp">${Ic('ap_prox')}Atender o próximo (${n} esperando)</button>` : '<span class="ap-vzok">Ninguém esperando resposta agora.</span>'}
      <div class="ap-vzt"><span><kbd>Alt</kbd> + <kbd>R</kbd> próximo</span><span><kbd>Ctrl</kbd> + <kbd>K</kbd> buscar</span><span><kbd>?</kbd> atalhos</span></div></div>`);
    const b = q('#ap-vzp', s); if (b) b.onclick = atenderProximo;
  }
  { const _dc = desenharChat; desenharChat = function () { const r = _dc.apply(this, arguments); fx(vazioAp); return r; }; }

  /* ---------------- rascunho por conversa ---------------- */
  const RK = k => 'crmnx:rasc:' + k;
  function ligarRascunho() {
    const t = q('#cp-t'); if (!t || t.__ap) return; t.__ap = 1;
    const k = C.sel; if (!k || C.nota || !P.rasc) return;
    const r = LS.get(RK(k), null);
    if (r && r.t && !t.value) {
      if (Date.now() - (+r.em || 0) > 14 * 864e5) LS.del(RK(k));
      else { t.value = r.t; fx(() => t.dispatchEvent(new Event('input', { bubbles: true })));
        const cp = q('#cp'); if (cp && !q('.ap-rb', cp)) { cp.insertAdjacentHTML('afterbegin', `<div class="ap-rb">${Ic('ap_lapis')}<span>Rascunho guardado: o texto que você começou continua no campo.</span><button type="button" id="ap-rbx">Apagar rascunho</button></div>`);
          q('#ap-rbx', cp).onclick = () => { LS.del(RK(k)); t.value = ''; fx(() => t.dispatchEvent(new Event('input', { bubbles: true }))); const x = q('.ap-rb', cp); if (x) x.remove(); t.focus(); }; } }
    }
    let tm = 0;
    const gravar = () => { if (C.sel !== k || C.nota) return; const v = t.value; if (v.trim()) LS.set(RK(k), { t: v.slice(0, 4000), em: Date.now() }); else LS.del(RK(k)); };
    t.addEventListener('input', () => { clearTimeout(tm); tm = setTimeout(gravar, 350); });
    const depois = () => setTimeout(() => { if (!t.isConnected || !t.value.trim()) { LS.del(RK(k)); const x = q('.ap-rb'); if (x) x.remove(); } }, 600);
    t.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.shiftKey && !e.ctrlKey && !e.altKey) depois(); });
    const e = q('#cp-e'); if (e) e.addEventListener('click', depois);
  }
  { const _dc = desenharComposer; desenharComposer = function () { const r = _dc.apply(this, arguments); fx(ligarRascunho); return r; }; }

  /* ---------------- aparência e atalhos ---------------- */
  const TECLAS = [['Alt + R', 'Atender o próximo (quem espera há mais tempo)'], ['Alt + ↑ / Alt + ↓', 'Conversa anterior ou próxima da lista'], ['Alt + F', 'Ligar ou desligar o modo foco'], ['Alt + P', 'Consultar protocolo'], ['Alt + N', 'Nova conversa no WhatsApp'], ['Alt + T', 'Todas as funções'], ['Ctrl + K', 'Buscar conversa, cliente, tela ou ação'], ['/ no campo de mensagem', 'Respostas rápidas'], ['Enter', 'Enviar (Shift + Enter quebra a linha)'], ['Esc', 'Fechar a janela'], ['?', 'Abrir esta janela']];
  function aparencia() {
    const esc2 = H.classList.contains('ar-esc');
    const seg = (id, l, v) => `<div class="ap-seg" role="radiogroup" id="${id}">${l.map(([k, n]) => `<button type="button" role="radio" data-v="${k}" aria-checked="${k === v}" class="${k === v ? 'on' : ''}">${n}</button>`).join('')}</div>`;
    const sw = (id, on, t, d) => `<label class="ap-sw"><input type="checkbox" id="${id}" ${on ? 'checked' : ''}><i></i><span><b>${t}</b><small>${d}</small></span></label>`;
    modal('Aparência e atalhos', `<div class="ap-cfg">
      <div class="ap-row"><div><b>Tema</b><small>Escuro cansa menos a vista à noite.</small></div>${seg('ap-tema', [['claro', 'Claro'], ['escuro', 'Escuro']], esc2 ? 'escuro' : 'claro')}</div>
      <div class="ap-row"><div><b>Lista de atendimentos</b><small>Compacta mostra mais conversas na tela.</small></div>${seg('ap-dens', [['conf', 'Confortável'], ['comp', 'Compacta']], P.dens)}</div>
      ${sw('ap-sfoco', P.foco, 'Modo foco', 'Esconde o menu e a ficha do cliente para dar espaço à conversa.')}
      ${sw('ap-sdica', P.dica, 'Explicação nas janelas', 'Mostra uma linha embaixo do título dizendo para que a janela serve.')}
      ${sw('ap-srasc', P.rasc, 'Guardar rascunho', 'O texto que você começou a escrever fica guardado em cada conversa.')}
      <h5>Teclas de atalho</h5><div class="ap-tk">${TECLAS.map(([k, d]) => `<div><span>${k.split(' / ').map(p => p.split(' + ').map(x => `<kbd>${tx(x)}</kbd>`).join(' + ')).join(' <em>ou</em> ')}</span><small>${tx(d)}</small></div>`).join('')}</div></div>`,
      { largo: true, foot: '<button class="btn" data-close>Pronto</button>', onMount: m => { const md = m.closest('.md') || m;
        qa('#ap-tema button', md).forEach(b => b.onclick = () => { alternarTema(b.dataset.v); qa('#ap-tema button', md).forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-checked', String(x === b)); }); });
        qa('#ap-dens button', md).forEach(b => b.onclick = () => { P.dens = b.dataset.v; salvarP(); aplicarP(); qa('#ap-dens button', md).forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-checked', String(x === b)); }); });
        q('#ap-sfoco', md).onchange = e => { P.foco = e.target.checked; salvarP(); aplicarP(); };
        q('#ap-sdica', md).onchange = e => { P.dica = e.target.checked; salvarP(); aplicarP(); };
        q('#ap-srasc', md).onchange = e => { P.rasc = e.target.checked; salvarP(); if (!P.rasc) { try { Object.keys(localStorage).filter(k => k.indexOf('crmnx:rasc:') === 0).forEach(k => localStorage.removeItem(k)); } catch (x) { eng(x); } } fx(desenharLista); };
      } });
  }
  W.crmAparencia = aparencia;

  D.addEventListener('keydown', e => {
    if (!C.user || W.__nxDlg) return;
    const t = e.target, k = (e.key || '').toLowerCase();
    if (e.altKey && !e.ctrlKey && !e.metaKey && !e.shiftKey) {
      if (k === 'r') { e.preventDefault(); return atenderProximo(); }
      if (k === 'f') { e.preventDefault(); return alternarFoco(); }
      if (k === 'p') { e.preventDefault(); fx(fechar); return W.crmConsultarProtocolo && W.crmConsultarProtocolo(); }
      if (k === 't') { e.preventDefault(); return W.crmTodasFuncoes && W.crmTodasFuncoes(); }
      if (k === 'n') { const b = q('#ls-nova'); if (b) { e.preventDefault(); fx(fechar); b.click(); } return; }
    }
    if (e.key === '?' && !e.ctrlKey && !e.altKey && !e.metaKey && !digitando(t) && !(q('#mr') && q('#mr').innerHTML)) { e.preventDefault(); aparencia(); }
  });

  /* ---------------- novidades (uma vez por navegador) ---------------- */
  function novidades(forcar) {
    if (!forcar && (LS.get('crmnx:apnov', '') === '23dez' || (q('#mr') && q('#mr').innerHTML))) return;
    LS.set('crmnx:apnov', '23dez');
    const L = [['ap_pincel', 'Visual novo', 'Menu azul-marinho, janelas com explicação e tudo mais fácil de ler.'], ['ap_lapis', 'Rascunho guardado', 'Trocou de conversa no meio da resposta? O texto continua lá.'], ['ap_prox', 'Atender o próximo', 'Um clique (ou Alt + R) abre quem espera há mais tempo.'], ['ap_foco', 'Modo foco', 'Esconde o menu e a ficha para dar espaço à conversa (Alt + F).'], ['ap_estrela', 'Fixar no menu', 'Em Todas as funções, a estrela coloca a função em Fixados, no topo do menu.'], ['busca', 'Busca nas funções', 'Digite o que procura em Todas as funções e vá direto.']];
    modal('Novidades do CRM', `<div class="ap-nov">${L.map(([i, t, d]) => `<div><span>${Ic(i)}</span><p><b>${t}</b>${d}</p></div>`).join('')}</div><p class="hint" style="margin:12px 0 0">Todas as funções de antes continuam nos mesmos lugares. Tecla <kbd>?</kbd> mostra os atalhos.</p>`,
      { largo: true, foot: '<button class="btn sec" id="ap-nova">Aparência e atalhos</button><button class="btn" data-close>Começar</button>', onMount: m => { const b = q('#ap-nova', m.closest('.md') || m); if (b) b.onclick = aparencia; } });
  }
  W.crmNovidadesAp = () => novidades(true);
  setTimeout(function esperar() { if (!C.user) return setTimeout(esperar, 1500); setTimeout(() => fx(novidades), 1200); }, 1500);

  /* ---------------- estilos ---------------- */
  const css = `
html.crm-ap{--ap-n1:#081329;--ap-n2:#0C1D42;--ap-n3:#16306B;--ap-g:#D4AF37;--ap-g2:#E9CF7A;--ap-gs:#FBF4DF}
/* menu */
html.crm-ap .nav{background:linear-gradient(180deg,#0C1C3F 0%,#081329 62%,#060F22 100%);box-shadow:inset -1px 0 0 rgba(255,255,255,.06)}
html.crm-ap .nav .brand{position:relative;padding-bottom:20px;margin-bottom:6px}
html.crm-ap .nav .brand::after{content:"";position:absolute;left:8px;right:8px;bottom:8px;height:1px;background:linear-gradient(90deg,rgba(212,175,55,.55),rgba(212,175,55,0))}
html.crm-ap .nav .brand span{color:var(--ap-g2)!important;letter-spacing:.14em}
html.crm-ap .nav h6{color:rgba(233,207,122,.72);letter-spacing:.14em;font-size:10px;margin-top:16px}
html.crm-ap .nav button{border-radius:10px;transition:background .15s,color .15s,box-shadow .15s}
html.crm-ap .nav button:hover{background:rgba(255,255,255,.06);color:#fff}
html.crm-ap .nav button.on{background:linear-gradient(90deg,rgba(212,175,55,.18),rgba(255,255,255,.05));color:#fff;box-shadow:inset 3px 0 0 var(--ap-g)}
html.crm-ap .nav button.on .i{color:var(--ap-g2)}
html.crm-ap .nav button .n{background:rgba(255,255,255,.1)}
html.crm-ap .nav button .n.r{background:#E11D48;box-shadow:0 0 0 2px rgba(225,29,72,.18)}
html.crm-ap .nav .tools button{border:1px solid rgba(255,255,255,.08);background:rgba(255,255,255,.03)}
html.crm-ap .nav .wa-st{border-color:rgba(212,175,55,.22);background:rgba(212,175,55,.05)}
html.crm-ap .nav .eu{border-top-color:rgba(212,175,55,.2)}
html.crm-ap .nav .eu .av{box-shadow:0 0 0 2px rgba(212,175,55,.55)}
html.crm-ap .ap-nfx h6{color:var(--ap-g2)}
/* lista */
html.crm-ap .lst{background:var(--card);box-shadow:1px 0 0 var(--line)}
html.crm-ap .lst-h{padding-top:14px}
html.crm-ap .ap-kick{display:flex;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;align-items:center;gap:7px;font-size:10.5px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:#9A7B1C;margin:0 0 6px}
html.crm-ap .ap-kick i{width:6px;height:6px;border-radius:50%;background:var(--ap-g);box-shadow:0 0 0 3px rgba(212,175,55,.2)}
html.crm-ap .lst-h h2{letter-spacing:-.015em}
html.crm-ap .lst-h .busca .inp{border-radius:12px;background:var(--soft)}
html.crm-ap .lst-h .busca .inp:focus{background:var(--card);border-color:var(--pri);box-shadow:0 0 0 3px rgba(26,92,255,.12)}
html.crm-ap .lst-h .tabs{border-radius:12px}
html.crm-ap .mt>div.ap-mtc{cursor:pointer;border-radius:12px;transition:transform .12s,box-shadow .12s,border-color .12s;position:relative}
html.crm-ap .mt>div.ap-mtc:hover{transform:translateY(-1px);box-shadow:0 6px 16px rgba(10,23,51,.08);border-color:#C9D6F5}
html.crm-ap .mt>div.ap-mtc:focus-visible{outline:2px solid var(--pri);outline-offset:2px}
html.crm-ap .mt>div.ap-on{border-color:var(--ap-g);box-shadow:inset 0 -2px 0 var(--ap-g)}
html.crm-ap .it{transition:background .12s}
html.crm-ap .it.on,html.crm-ap .it.sel,html.crm-ap .it[aria-current="true"]{box-shadow:inset 3px 0 0 var(--ap-g)}
html.crm-ap .pill.ap-rp{background:var(--ap-gs);color:#8A6A12;gap:4px}
html.crm-ap .pill.ap-rp .i{width:12px;height:12px}
html.crm-ap.ap-compacto .lst .it{padding-top:8px;padding-bottom:8px}
html.crm-ap.ap-compacto .lst .it .av{width:34px;height:34px;font-size:12.5px}
html.crm-ap.ap-compacto .lst .it .l3{margin-top:3px}
html.crm-ap.ap-compacto .lst .mt{display:none}
/* conversa */
html.crm-ap .ch-h{box-shadow:0 1px 0 var(--line),0 6px 18px rgba(10,23,51,.04);position:relative;z-index:2}
html.crm-ap .ch-h .nm b{letter-spacing:-.01em}
html.crm-ap .ib.ap-fc.on{background:var(--ap-gs);color:#8A6A12;border-color:#E8D49A}
html.crm-ap .cp{box-shadow:0 -6px 18px rgba(10,23,51,.04)}
html.crm-ap .cp .ferr{border-radius:999px;transition:background .12s,border-color .12s,color .12s}
html.crm-ap .cp .ferr:hover{border-color:#C9D6F5;color:var(--pri)}
html.crm-ap #cp-t{border-radius:14px}
html.crm-ap #cp-e{border-radius:12px;background:linear-gradient(135deg,#1A5CFF,#0B47D6);box-shadow:0 6px 16px rgba(26,92,255,.28)}
html.crm-ap .ap-rb{display:flex;align-items:center;gap:8px;margin:0 0 8px;padding:7px 10px;border-radius:10px;background:var(--ap-gs);color:#7A5C0E;font-size:12.5px;border:1px solid #EEDDA6}
html.crm-ap .ap-rb .i{width:15px;height:15px;flex:none}
html.crm-ap .ap-rb span{flex:1}
html.crm-ap .ap-rb button{border:0;background:none;color:#7A5C0E;font-weight:700;text-decoration:underline;cursor:pointer;font-size:12.5px;padding:2px 4px}
html.crm-ap .semsel .ic{background:linear-gradient(135deg,#0C1D42,#16306B)!important;color:var(--ap-g2)!important;box-shadow:0 12px 30px rgba(10,23,51,.25)}
html.crm-ap .ap-vz{display:flex;flex-direction:column;align-items:center;gap:12px;margin-top:16px}
html.crm-ap .ap-vzok{font-size:13px;color:var(--ok);font-weight:600}
html.crm-ap .ap-vzt{display:flex;gap:14px;flex-wrap:wrap;justify-content:center;font-size:12px;color:var(--mut)}
html.crm-ap kbd{display:inline-block;min-width:20px;padding:1px 6px;border-radius:6px;border:1px solid var(--line);border-bottom-width:2px;background:var(--card);font:600 11px/18px var(--f);color:var(--txt);text-align:center}
/* ficha */
html.crm-ap .pf-top{background:linear-gradient(180deg,rgba(212,175,55,.08),transparent 70%)}
html.crm-ap .pf-sec h4{color:#8A6A12;letter-spacing:.12em}
/* modo foco */
@media (min-width:981px){
html.crm-ap.ap-foco .app:not(.npv):not(.ctv)>#nav,html.crm-ap.ap-foco .app:not(.npv):not(.ctv)>#pf,html.crm-ap.ap-foco .app:not(.npv):not(.ctv)>#pf-aba{display:none!important}
html.crm-ap.ap-foco .app:not(.npv):not(.ctv):has(>#ch){grid-template-columns:minmax(300px,360px) minmax(0,1fr)!important}
html.crm-ap.ap-foco .app:not(.npv):not(.ctv):has(>#kb){grid-template-columns:minmax(0,1fr)!important}}
/* janelas */
html.crm-ap .ov{background:rgba(6,15,34,.56);backdrop-filter:blur(3px);-webkit-backdrop-filter:blur(3px)}
html.crm-ap .md.ap-md{border-radius:20px;overflow:hidden;box-shadow:0 40px 90px rgba(6,15,34,.42),0 0 0 1px rgba(10,23,51,.06);animation:apin .18s ease-out}
@keyframes apin{from{opacity:0;transform:translateY(8px) scale(.985)}to{opacity:1;transform:none}}
html.crm-ap .md.ap-md>.md-h{background:linear-gradient(135deg,#0A1733 0%,#12285A 60%,#16306B 100%);color:#fff;border-bottom:0;padding:16px 20px;position:relative;align-items:center}
html.crm-ap .md.ap-md>.md-h::after{content:"";position:absolute;left:0;right:0;bottom:0;height:2px;background:linear-gradient(90deg,rgba(212,175,55,0),var(--ap-g) 30%,var(--ap-g2) 70%,rgba(212,175,55,0))}
html.crm-ap .ap-mt{display:flex;align-items:center;gap:12px;flex:1;min-width:0}
html.crm-ap .ap-mi{width:38px;height:38px;border-radius:11px;display:grid;place-items:center;flex:none;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.16);color:var(--ap-g2)}
html.crm-ap .ap-mi .i{width:19px;height:19px}
html.crm-ap .ap-mtx{min-width:0}
html.crm-ap .md.ap-md>.md-h h3{color:#fff;margin:0;font-size:16.5px;letter-spacing:-.01em;line-height:1.25}
html.crm-ap .ap-ms{margin:3px 0 0;font-size:12.5px;line-height:1.4;color:rgba(255,255,255,.72);font-weight:400}
html.crm-ap.ap-semdica .ap-ms{display:none}
html.crm-ap .md.ap-md>.md-h>button[data-x]{color:#fff;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.16);border-radius:10px;width:34px;height:34px;display:grid;place-items:center;flex:none;margin-left:auto}
html.crm-ap .md.ap-md>.md-h>button[data-x]:hover{background:rgba(255,255,255,.16)}
html.crm-ap .md.ap-md>.md-b{padding:20px 22px}
html.crm-ap .md.ap-md>.md-f{padding:14px 22px;background:var(--soft);border-top:1px solid var(--line2);border-radius:0}
html.crm-ap .md.ap-md .fld label,html.crm-ap .md.ap-md .md-b>label{font-weight:600}
html.crm-ap .md.ap-md .inp:focus,html.crm-ap .md.ap-md select:focus,html.crm-ap .md.ap-md textarea:focus{border-color:var(--pri);box-shadow:0 0 0 3px rgba(26,92,255,.12);outline:0}
html.crm-ap .md.ap-md .md-f .btn:not(.sec){box-shadow:0 6px 16px rgba(26,92,255,.24)}
/* telas de gestão em janela */
html.crm-ap .cl-win .cl-wb{border-radius:20px;overflow:hidden;box-shadow:0 40px 90px rgba(6,15,34,.42)}
html.crm-ap .cl-win #ar-h,html.crm-ap .cl-win .ar-h{background:linear-gradient(135deg,#0A1733 0%,#12285A 60%,#16306B 100%);border-bottom:0;position:relative}
html.crm-ap .cl-win .ar-h::after{content:"";position:absolute;left:0;right:0;bottom:0;height:2px;background:linear-gradient(90deg,rgba(212,175,55,0),var(--ap-g) 30%,var(--ap-g2) 70%,rgba(212,175,55,0))}
html.crm-ap .cl-win .ar-h h1{color:#fff}
html.crm-ap .cl-win .ar-h .ar-t span{color:rgba(255,255,255,.7)}
html.crm-ap .cl-win .ar-h .ar-abas{background:rgba(255,255,255,.08)!important;border:1px solid rgba(255,255,255,.12)}
html.crm-ap .cl-win .ar-h .ar-abas button{color:rgba(255,255,255,.78)}
html.crm-ap .cl-win .ar-h .ar-abas button.on{background:#fff!important;color:#0A1733!important}
html.crm-ap .cl-win .ar-h .ib,html.crm-ap .cl-win .ar-h .btn.sec{background:rgba(255,255,255,.08);border-color:rgba(255,255,255,.18);color:#fff}
/* todas as funções */
html.crm-ap .ap-fb{position:sticky;top:-20px;z-index:3;display:flex;align-items:center;gap:8px;margin:-20px -22px 14px;padding:14px 22px;background:var(--card);border-bottom:1px solid var(--line2)}
html.crm-ap .ap-fb>.i{position:absolute;left:34px;color:var(--mut);width:17px;height:17px}
html.crm-ap .ap-fb .inp{padding-left:38px;border-radius:12px;height:42px}
html.crm-ap .cl-md-g .nx-et{display:none!important}
html.crm-ap .ap-fnd{text-align:center;color:var(--mut);padding:18px 0}
html.crm-ap .ap-fw{position:relative;display:grid}
html.crm-ap .ap-fw[hidden],html.crm-ap .cl-fs[hidden]{display:none!important}
html.crm-ap .cl-md-g .cl-fb{border-radius:12px;align-items:flex-start;padding-right:34px;transition:border-color .12s,box-shadow .12s,transform .12s}
html.crm-ap .cl-md-g .cl-fb:hover{border-color:#C9D6F5;box-shadow:0 6px 16px rgba(10,23,51,.07);transform:translateY(-1px)}
html.crm-ap .cl-md-g .cl-fb>.i{margin-top:2px;color:var(--pri)}
html.crm-ap .cl-md-g .cl-fb span{display:flex;flex-direction:column;gap:2px;text-align:left}
html.crm-ap .cl-md-g .cl-fb small{font-size:11.5px;color:var(--mut);font-weight:400;line-height:1.3}
html.crm-ap .ap-st{position:absolute;top:6px;right:6px;width:26px;height:26px;border-radius:8px;border:0;background:none;color:#B9BCCB;display:grid;place-items:center;cursor:pointer}
html.crm-ap .ap-st .i{width:15px;height:15px}
html.crm-ap .ap-st:hover{color:#9A7B1C;background:var(--ap-gs)}
html.crm-ap .ap-st.on{color:var(--ap-g)}
html.crm-ap .ap-st.on .i{fill:currentColor}
html.crm-ap .cl-fb.ap-fx{border-color:#EEDDA6;background:linear-gradient(180deg,var(--ap-gs),var(--card))}
html.crm-ap .cl-fb.ap-fx>.i{color:#9A7B1C}
/* aparência */
html.crm-ap .ap-cfg{display:grid;gap:12px}
html.crm-ap .ap-row{display:flex;align-items:center;justify-content:space-between;gap:16px;padding:12px 14px;border:1px solid var(--line);border-radius:14px}
html.crm-ap .ap-row b,html.crm-ap .ap-sw b{display:block;font-size:14px}
html.crm-ap .ap-row small,html.crm-ap .ap-sw small{display:block;color:var(--mut);font-size:12.5px;margin-top:2px}
html.crm-ap .ap-seg{display:inline-flex;padding:3px;border-radius:11px;background:var(--soft);border:1px solid var(--line);flex:none}
html.crm-ap .ap-seg button{border:0;background:none;padding:7px 14px;border-radius:8px;font:600 13px var(--f);color:var(--mut);cursor:pointer}
html.crm-ap .ap-seg button.on{background:#0A1733;color:#fff;box-shadow:0 4px 10px rgba(10,23,51,.2)}
html.crm-ap .ap-sw{display:flex;align-items:flex-start;gap:12px;padding:12px 14px;border:1px solid var(--line);border-radius:14px;cursor:pointer}
html.crm-ap .ap-sw input{position:absolute;opacity:0;pointer-events:none}
html.crm-ap .ap-sw i{width:38px;height:22px;border-radius:99px;background:#CBD0DD;position:relative;flex:none;margin-top:1px;transition:background .15s}
html.crm-ap .ap-sw i::after{content:"";position:absolute;top:3px;left:3px;width:16px;height:16px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.25);transition:transform .15s}
html.crm-ap .ap-sw input:checked+i{background:var(--pri)}
html.crm-ap .ap-sw input:checked+i::after{transform:translateX(16px)}
html.crm-ap .ap-sw input:focus-visible+i{outline:2px solid var(--pri);outline-offset:2px}
html.crm-ap .ap-cfg h5{margin:8px 0 0;font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:#8A6A12}
html.crm-ap .ap-tk{display:grid;grid-template-columns:1fr 1fr;gap:8px}
html.crm-ap .ap-tk>div{display:flex;flex-direction:column;gap:4px;padding:10px 12px;border-radius:12px;background:var(--soft);border:1px solid var(--line2)}
html.crm-ap .ap-tk small{color:var(--mut);font-size:12.5px}
html.crm-ap .ap-tk em{font-style:normal;color:var(--mut);font-size:12px}
/* novidades */
html.crm-ap .ap-nov{display:grid;grid-template-columns:1fr 1fr;gap:10px}
html.crm-ap .ap-nov>div{display:flex;gap:12px;padding:14px;border-radius:14px;border:1px solid var(--line);background:var(--card)}
html.crm-ap .ap-nov span{width:36px;height:36px;border-radius:10px;display:grid;place-items:center;flex:none;background:linear-gradient(135deg,#0C1D42,#16306B);color:var(--ap-g2)}
html.crm-ap .ap-nov span .i{width:18px;height:18px}
html.crm-ap .ap-nov p{margin:0;font-size:13px;color:var(--mut);line-height:1.4}
html.crm-ap .ap-nov b{display:block;color:var(--txt);font-size:14px;margin-bottom:2px}
/* modo escuro */
html.crm-ap.ar-esc .ap-kick{color:var(--ap-g2)}
html.crm-ap.ar-esc .pill.ap-rp,html.crm-ap.ar-esc .ap-rb{background:#33270F;color:#F1D98B;border-color:#5C4A1A}
html.crm-ap.ar-esc .ap-rb button{color:#F1D98B}
html.crm-ap.ar-esc .ap-seg button.on{background:#E6ECFA;color:#0A1733}
html.crm-ap.ar-esc kbd{background:var(--surf2);border-color:var(--line)}
html.crm-ap.ar-esc .ap-fb{background:var(--card)}
html.crm-ap.ar-esc .cl-fb.ap-fx{background:linear-gradient(180deg,#2A2312,var(--card));border-color:#5C4A1A}
html.crm-ap.ar-esc .pf-sec h4,html.crm-ap.ar-esc .ap-cfg h5{color:#E9CF7A}
html.crm-ap.ar-esc .ap-sw i{background:#3A4566}
/* celular */
@media (max-width:980px){html.crm-ap #ap-foco{display:none}}
@media (max-width:640px){
html.crm-ap .md.ap-md{position:relative}
html.crm-ap .md.ap-md>.nx-alca{position:absolute;left:50%;top:0;transform:translateX(-50%);z-index:3;background:rgba(255,255,255,.4)!important}
html.crm-ap .md.ap-md>.md-h{padding-top:20px}
html.crm-ap .ov{align-items:flex-end;padding:0}
html.crm-ap .md.ap-md{border-radius:20px 20px 0 0;max-height:94vh;max-width:100%!important;animation:apsob .22s ease-out}
@keyframes apsob{from{transform:translateY(24px);opacity:.6}to{transform:none;opacity:1}}
html.crm-ap .md.ap-md>.md-h{padding:14px 16px}
html.crm-ap .ap-mi{width:34px;height:34px}
html.crm-ap .md.ap-md>.md-b{padding:16px}
html.crm-ap .ap-fb{margin:-16px -16px 12px;padding:12px 16px;top:-16px}
html.crm-ap .ap-fb>.i{left:28px}
html.crm-ap .md.ap-md>.md-f{padding:12px 16px calc(12px + env(safe-area-inset-bottom))}
html.crm-ap .ap-tk,html.crm-ap .ap-nov{grid-template-columns:1fr}
html.crm-ap .ap-row{flex-direction:column;align-items:flex-start;gap:10px}
html.crm-ap .ap-vzt{display:none}}
`;
  const st = D.createElement('style'); st.id = 'crm-ap-css'; st.textContent = css; D.head.appendChild(st);

  aplicarP();
  fx(desenharNav);
  if (q('#lst')) fx(listaAp);
  if (q('#ch .semsel')) fx(vazioAp);
  if (q('#ch-h')) fx(topoAp);
  if (q('#cp-t')) fx(ligarRascunho);
})();
