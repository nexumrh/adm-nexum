/* =====================================================================
   NEXUM · Portal da Equipe em formato de app (20/12/2026)
   Vale só para o Portal da Equipe (adm.nexumdp.com.br/?equipe e quem é da equipe).
   O Painel do Dono continua igual.
   - Menu lateral que recolhe (fica só com os ícones) e barra inferior no celular
     (Central, Suporte, WhatsApp, Empresas e Mais)
   - Janelas viram painel lateral no computador e painel de baixo no celular,
     com título, resumo, rolagem e o botão principal sempre à vista
   - Busca geral (empresa, conversa, chamado e telas), central de notificações,
     atalhos de teclado e modo escuro
   - Minha central: saudação com o nome, fila do dia pelo tempo de espera com o
     prazo de resposta, indicadores que abrem a tela certa e agenda de retornos
   - Mensagens prontas com busca, categorias, favoritas e prévia com o nome
   - Atendimento WhatsApp como caixa de entrada: lista, conversa e ficha do cliente,
     com não lidas, espera, responsável e filtros (o quadro antigo continua disponível)
   - Empresas: alerta de renovação, ordem por validade e plano escrito sem confusão
   - Sem internet, carregando e telas vazias com explicação
   Nada muda nos dados, nas regras do Firebase nem nas permissões de cada função.
   ===================================================================== */
(function () {
  'use strict';
  const D = document;
  /* ganchos para módulos extras (equipe-extra-adm.js): cada um pode sair sozinho */
  const X = window.EQX = window.EQX || { notif: [], central: [], wa: [], sup: [], item: [], sig: [], tick: [], topo: [] };
  const SLA = 30; // prazo de resposta (minutos) no suporte e no WhatsApp
  const LS = { get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* sem espaço */ } } };
  const ok = (f) => { try { return f(); } catch (e) { return undefined; } };
  const on = () => ok(() => !!(A && A.user) && modoEq()) || false;
  const pode = (v) => ok(() => podeVer(v)) || false;
  const temBtn = (v) => !!D.querySelector(`.side .nav button[data-v="${v}"]`);
  const svg = (d, w) => `<svg viewBox="0 0 24 24" width="${w || 18}" height="${w || 18}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const IC = {
    busca: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    sino: '<path d="M6 8a6 6 0 1 1 12 0c0 7 3 8 3 8H3s3-1 3-8"/><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0"/>',
    lua: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>',
    sol: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    recolher: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16M15 10l-2 2 2 2"/>',
    abrir: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16M13 10l2 2-2 2"/>',
    mais: '<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>',
    chat: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.4-5A8 8 0 1 1 21 12z"/>',
    wa: '<path d="M21 11.5a8.4 8.4 0 0 1-12.3 7.4L3 21l2-5.4A8.4 8.4 0 1 1 21 11.5z"/><path d="M9 9.5c.3 2 2.5 4.3 4.5 4.8l1.3-1.2 1.7.8c-.2 1-1 1.8-2 1.8-3.4 0-7-3.6-7-7 0-1 .8-1.8 1.8-2l.8 1.7z"/>',
    relogio: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    predio: '<path d="M4 21V5a1 1 0 0 1 1-1h9a1 1 0 0 1 1 1v16M15 9h4a1 1 0 0 1 1 1v11M3 21h18M8 8h3M8 12h3M8 16h3"/>',
    recado: '<path d="M4 5h16v11H8l-4 4z"/><path d="M8 9h8M8 12h5"/>',
    pedido: '<path d="M9 5h6M9 3h6v4H9z"/><path d="M7 5H5v16h14V5h-2"/><path d="m9 14 2 2 4-4"/>',
    alerta: '<path d="M12 3 2 20h20z"/><path d="M12 10v4M12 17h.01"/>',
    seta: '<path d="M9 6l6 6-6 6"/>',
    estrela: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
    copiar: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/>',
    fixo: '<path d="M9 4h6l-1 6 3 3H7l3-3z"/><path d="M12 13v7"/>',
    pessoa: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    ok: '<path d="m5 12 5 5 9-10"/>',
    teclado: '<rect x="2" y="6" width="20" height="12" rx="2"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 14h10"/>',
    offline: '<path d="M2 8.8a15 15 0 0 1 4.2-2.6M22 8.8A15 15 0 0 0 11 5M5 12.6a10 10 0 0 1 3.4-2M19 12.6a10 10 0 0 0-3.2-2M8.5 16.4a5 5 0 0 1 7 0M12 20h.01M3 3l18 18"/>',
    sair: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
    lista: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
    quadro: '<rect x="3" y="4" width="5" height="16" rx="1"/><rect x="10" y="4" width="5" height="10" rx="1"/><rect x="17" y="4" width="4" height="13" rx="1"/>'
  };
  const minDe = (s) => { const t = new Date(s).getTime(); return isNaN(t) ? null : Math.max(0, (Date.now() - t) / 60e3); };
  const tempo = (m) => m == null ? '' : m < 1 ? 'agora' : m < 60 ? Math.round(m) + ' min' : m < 1440 ? `${Math.floor(m / 60)} h${Math.round(m % 60) ? ' ' + String(Math.round(m % 60)).padStart(2, '0') + ' min' : ''}` : `${Math.floor(m / 1440)} dia${Math.floor(m / 1440) > 1 ? 's' : ''}`;
  const iniciais = (n) => String(n || '?').trim().split(/\s+/).filter(Boolean).slice(0, 2).map((x) => x[0]).join('').toUpperCase() || '?';
  const tel = (n) => { const d = String(n || '').replace(/\D/g, '').replace(/^55(?=\d{10,11}$)/, ''); return ok(() => fmtTel(d)) || d; };
  const primeiro = (n) => String(n || '').trim().split(/\s+/)[0] || '';
  const norm = (s) => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const EMOJI = /\p{Extended_Pictographic}\uFE0F?/gu;

  /* ---------------- tema ---------------- */
  const temaEscuro = () => { const t = LS.get('nx:eqTema', 'auto'); return t === 'escuro' || (t === 'auto' && ok(() => matchMedia('(prefers-color-scheme: dark)').matches)); };
  function aplicaTema() { if (!on()) { if (D.documentElement.dataset.eqx) { delete D.documentElement.dataset.theme; delete D.documentElement.dataset.eqx; } return; } D.documentElement.dataset.eqx = '1'; D.documentElement.dataset.theme = temaEscuro() ? 'dark' : 'light'; const b = D.getElementById('eqx-tema'); if (b) { b.innerHTML = svg(temaEscuro() ? IC.sol : IC.lua, 19); b.title = temaEscuro() ? 'Modo claro (D)' : 'Modo escuro (D)'; b.setAttribute('aria-label', b.title); } }
  function trocaTema() { LS.set('nx:eqTema', temaEscuro() ? 'claro' : 'escuro'); aplicaTema(); }
  ok(() => matchMedia('(prefers-color-scheme: dark)').addEventListener('change', aplicaTema));

  /* ---------------- quem está usando ---------------- */
  function meuNome() {
    const m = ok(() => A.membro && A.membro.nome) || ok(() => A.eqxDono && A.eqxDono.nome) || '';
    if (m) return m;
    if (!A._eqxDonoLido && ok(() => A.papel === 'dono') && ok(() => FB.db)) { A._eqxDonoLido = true; FB.db.doc('plataforma/equipe').get().then((s) => { A.eqxDono = (s.data() || {}).dono || null; if (A.eqxDono && A.eqxDono.nome && A.view === 'central') ok(redesenhar); }).catch(() => { }); }
    return '';
  }
  function saudacao() { const h = +new Intl.DateTimeFormat('pt-BR', { timeZone: 'America/Sao_Paulo', hour: 'numeric', hour12: false }).format(new Date()) % 24; return h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite'; }

  /* ---------------- fila do dia (suporte, WhatsApp, retornos, pedidos) ---------------- */
  function fila() {
    const l = [], agora = new Date().toISOString();
    if (pode('sup')) ok(() => supPend()).forEach && supPend().forEach((x) => {
      const cli = (x.msgs || []).filter((m) => m.de === 'rh'), ult = cli.slice(-1)[0] || (x.msgs || []).slice(-1)[0] || {}, desde = ult.em || x.atualizadoEm || x.criadoEm;
      l.push({ k: 'sup:' + x.protocolo, canal: 'sup', ic: IC.chat, tit: `${x.empresa || 'Cliente'}${x.nome ? ' · ' + x.nome : ''}`, sub: `Chamado ${x.protocolo} · ${String(ult.txt || ult.t || 'Nova mensagem').slice(0, 90)}`, desde, resp: x.atendente || '', abrir: () => supChat(x.protocolo) });
    });
    if (pode('crm') && ok(() => WA.convs)) WA.convs.filter((c) => ok(() => waVisivel(c)) && (c.coluna || 'ia') !== 'fim' && c.ultimaDe === 'cliente').forEach((c) => {
      l.push({ k: 'wa:' + c.id, canal: 'wa', ic: IC.wa, tit: c.nome || tel(c.numero) || 'Contato', sub: `WhatsApp · ${ok(() => WA_NOME_COL[c.coluna || 'ia']) || ''} · ${String(c.ultimaMsg || '').slice(0, 80)}`, desde: c.atualizadoEm, resp: c.resp && c.resp.nome || '', nl: +c.naoLidas || 0, abrir: () => { A.eqxAbrir = c.id; go('crm'); } });
    });
    const fimDia = new Date(); fimDia.setHours(23, 59, 59, 999);
    (A.ret || []).filter((r) => r.uid === A.uid && !r.feito && new Date(r.quando) <= fimDia).forEach((r) => {
      l.push({ k: 'ret:' + r.id, canal: 'ret', ic: IC.relogio, tit: `Retornar para ${r.empresa}`, sub: r.nota || 'Retorno agendado', quando: r.quando, atrasado: r.quando < agora, abrir: () => { if (r.tel) window.open(crmWa(r.tel, ''), '_blank', 'noopener'); else ok(() => novoRetorno({ empresa: r.empresa })); } });
    });
    if (['comercial', 'financeiro', 'coordenador'].includes(ok(papelAtual))) (A.ped || []).filter((x) => x.status === 'aguardando_pagamento').forEach((x) => l.push({ k: 'ped:' + x.id, canal: 'ped', ic: IC.pedido, tit: `Pedido aguardando pagamento · ${x.empresa || x.nome || ''}`, sub: `${x.planoNome || x.plano || ''}${x.valor ? ' · ' + brl(+x.valor) : ''}`, desde: x.criadoEm || x.em, abrir: () => go('ped') }));
    if (['comercial', 'coordenador'].includes(ok(papelAtual))) (A.leads || []).filter((x) => (x.status || 'novo') === 'novo').forEach((x) => l.push({ k: 'ld:' + (x.id || x.em), canal: 'lead', ic: IC.pessoa, tit: `Lead do site · ${x.nome || x.empresa || ''}`, sub: String(x.mensagem || x.empresa || '').slice(0, 80), desde: x.em || x.criadoEm, abrir: () => go('leads') }));
    l.forEach((x) => { if (x.canal === 'sup' || x.canal === 'wa') x.fora = foraH(x.desde); });
    const peso = (x) => x.canal === 'ret' ? (x.atrasado ? 1e6 - new Date(x.quando).getTime() / 1e8 : -new Date(x.quando).getTime() / 1e9) : (minDe(x.desde) || 0);
    return l.sort((a, b) => peso(b) - peso(a));
  }
  function prazoHTML(x) {
    if (x.canal === 'ret') { const hr = new Date(x.quando).toLocaleTimeString('pt-BR').slice(0, 5); return x.atrasado ? `<span class="eqx-sla bad" data-eqx-q="${esc(x.quando)}">Atrasado ${tempo(minDe(x.quando))}</span>` : `<span class="eqx-sla">Hoje às ${hr}</span>`; }
    if (x.canal === 'ped' || x.canal === 'lead') return x.desde ? `<span class="eqx-sla">há ${tempo(minDe(x.desde))}</span>` : '';
    return `<span class="eqx-sla ${slaCls(x.desde)}" data-eqx-d="${esc(x.desde || '')}">${slaTxt(x.desde)}</span>`;
  }
  function slaTxt(desde) { if (!desde) return ''; const s = inicioSla(desde); if (s > new Date()) return `Responder na abertura (${aberturaTxt(s)})`; const r = SLA - minDe(s); return r > 0 ? `Responder em ${Math.ceil(r)} min` : `Atrasado ${tempo(-r)}`; }
  function slaCls(desde) { if (!desde) return ''; const s = inicioSla(desde); if (s > new Date()) return 'mut'; const r = SLA - minDe(s); return r <= 0 ? 'bad' : r <= 10 ? 'warn' : 'ok'; }
  function slaVivo() {
    D.querySelectorAll('[data-eqx-d]').forEach((e) => { const d = e.dataset.eqxD; if (!d) return; e.textContent = slaTxt(d); e.className = 'eqx-sla ' + slaCls(d); });
    D.querySelectorAll('[data-eqx-esp]').forEach((e) => { e.textContent = tempo(minDe(e.dataset.eqxEsp)); });
  }

  /* ---------------- notificações ---------------- */
  function notifs() {
    const l = [], visto = LS.get('nx:recVisto:' + A.uid, ''), sy = situacaoSistema();
    if (sy.n === 'bad') l.push({ k: 'sys', ic: IC.alerta, tit: sy.tit, sub: 'Use a mensagem pronta na Minha central para responder os clientes.', urg: true, abrir: () => go('central') });
    fila().forEach((x) => { if (x.canal === 'sup' || x.canal === 'wa' || (x.canal === 'ret' && x.atrasado)) l.push({ ...x, urg: x.canal !== 'ret' || x.atrasado }); });
    (A.rec || []).filter((x) => ok(() => recParaMim(x)) && x.em > visto && x.autorUid !== A.uid).forEach((x) => l.push({ k: 'rec:' + x.id, ic: IC.recado, tit: `Recado de ${x.autor}`, sub: String(x.texto || '').slice(0, 120), desde: x.em, urg: true, abrir: () => { ok(recadosVisto); go('central'); } }));
    if (ok(() => A.papel !== 'dono')) (A.pe || []).filter((x) => x.status !== 'pendente' && minDe(x.respondidoEm || x.em) < 4320).forEach((x) => l.push({ k: 'pe:' + x.id, ic: IC.pedido, tit: `Pedido ${ok(() => PE_ST[x.status][0]) || x.status}: ${ok(() => PE_ACOES[x.acao]) || x.acao}`, sub: `${x.empresa}${x.resposta ? ' · ' + x.resposta : ''}`, desde: x.respondidoEm || x.em, abrir: () => go('central') }));
    if (pode('empresas')) (A.tenants || []).map((t) => ({ t, s: situacao(t) })).filter((x) => (x.s.k === 'ativo' || x.s.k === 'teste') && x.s.d <= 3).forEach((x) => l.push({ k: 'ren:' + x.t.id, ic: IC.predio, tit: `${x.t.nome} ${x.s.d === 0 ? 'vence hoje' : `vence em ${x.s.d} dia${x.s.d === 1 ? '' : 's'}`}`, sub: x.s.k === 'teste' ? 'Fim do teste grátis' : 'Assinatura para renovar', abrir: () => detalhes(x.t) }));
    X.notif.forEach((f) => ok(() => l.push(...(f() || []))));
    return l;
  }
  function abrirNotifs() {
    const l = notifs(), urg = l.filter((x) => x.urg), resto = l.filter((x) => !x.urg);
    const it = (x, i) => `<li><button type="button" class="eqx-ni${x.urg ? ' urg' : ''}" data-eqxn="${i}"><span class="eqx-nic">${svg(x.ic, 17)}</span><span class="eqx-nt"><b>${esc(x.tit)}</b><span>${esc(x.sub || '')}</span></span><span class="eqx-nq">${x.desde ? 'há ' + tempo(minDe(x.desde)) : ''}</span></button></li>`;
    const todas = [...urg, ...resto];
    const m = modal('Notificações', l.length ? `${urg.length ? `<div class="eqx-h4">Precisam de você (${urg.length})</div><ul class="eqx-nl">${urg.map((x) => it(x, todas.indexOf(x))).join('')}</ul>` : ''}${resto.length ? `<div class="eqx-h4">Para acompanhar</div><ul class="eqx-nl">${resto.map((x) => it(x, todas.indexOf(x))).join('')}</ul>` : ''}`
      : '<div class="eqx-vz">' + svg(IC.ok, 28) + '<b>Tudo em dia</b><span>Quando um cliente escrever, um retorno chegar na hora ou a proprietária mandar um recado, aparece aqui.</span></div>',
      { foot: `${(A.rec || []).some((x) => ok(() => recParaMim(x))) ? '<button class="btn sec" id="eqx-nlv">Marcar recados como lidos</button>' : ''}<button class="btn" data-close>Fechar</button>` });
    if (!m) return; m.classList.add('eqx-notif');
    m.querySelectorAll('[data-eqxn]').forEach((b) => b.onclick = () => { const x = todas[+b.dataset.eqxn]; closeModal(true); if (x && x.abrir) x.abrir(); });
    const lv = m.querySelector('#eqx-nlv'); if (lv) lv.onclick = () => { ok(recadosVisto); closeModal(true); toast('Recados marcados como lidos.'); atualizaTopo(); };
  }

  /* ---------------- busca geral ---------------- */
  function abrirBusca(q0) {
    const m = modal('Buscar', `<div class="eqx-bq">${svg(IC.busca, 19)}<input class="inp" id="eqx-bi" placeholder="Empresa, CNPJ, telefone, conversa, protocolo ou tela" autocomplete="off" value="${esc(q0 || '')}" aria-label="Buscar"><kbd>Esc</kbd></div><div id="eqx-br" class="eqx-br" role="listbox"></div>`, { size: 'eqx-busca' });
    if (!m) return; m.closest('.ov').classList.add('eqx-busca-ov');
    const inp = m.querySelector('#eqx-bi'), box = m.querySelector('#eqx-br'); let res = [], sel = 0;
    const desenha = () => {
      const q = norm(inp.value.trim()), dq = inp.value.replace(/\D/g, ''); res = [];
      const tem = (s) => norm(s).includes(q), temD = (s) => dq.length >= 3 && String(s || '').replace(/\D/g, '').includes(dq);
      if (q) {
        D.querySelectorAll('.side .nav button[data-v]').forEach((b) => { const t = b.querySelector('span') ? b.querySelector('span').textContent : b.textContent; if (tem(t)) res.push({ g: 'Telas', tit: t.trim(), sub: 'Abrir a tela', ic: IC.seta, fn: () => go(b.dataset.v) }); });
        if (pode('empresas') || true) (A.tenants || []).filter((t) => tem(t.nome) || tem(t.id) || tem(t.email) || temD(t.cnpj) || temD(t.telefone)).slice(0, 6).forEach((t) => { const s = situacao(t); res.push({ g: 'Empresas', tit: t.nome, sub: `${s.rot} · válida até ${fd(t.expira)}`, ic: IC.predio, fn: () => detalhes(t) }); });
        if (pode('crm') && ok(() => WA.convs)) WA.convs.filter((c) => ok(() => waVisivel(c)) && (tem(c.nome) || tem(c.empresa) || tem(c.ultimaMsg) || temD(c.numero))).slice(0, 6).forEach((c) => res.push({ g: 'Conversas no WhatsApp', tit: c.nome || tel(c.numero), sub: `${tel(c.numero)}${c.empresa ? ' · ' + c.empresa : ''} · ${String(c.ultimaMsg || '').slice(0, 60)}`, ic: IC.wa, fn: () => { A.eqxAbrir = c.id; go('crm'); } }));
        if (pode('sup')) (A.sup || []).filter((x) => tem(x.protocolo) || tem(x.empresa) || tem(x.nome) || (x.msgs || []).some((y) => tem(y.t || y.txt))).slice(0, 6).forEach((x) => res.push({ g: 'Chamados do suporte', tit: `Chamado ${x.protocolo} · ${x.empresa || ''}`, sub: `${x.nome || ''} · ${ok(() => ({ analise: 'Em análise', bot: 'Com a OLIVIA', concluido: 'Concluído', cancelado: 'Cancelado' })[x.status]) || x.status || ''}`, ic: IC.chat, fn: () => supChat(x.protocolo) }));
      }
      sel = Math.min(sel, Math.max(0, res.length - 1));
      if (!q) { box.innerHTML = '<p class="eqx-bdica">Digite para procurar em empresas, conversas do WhatsApp, chamados do suporte e telas. Use as setas e Enter para abrir.</p>'; return; }
      if (!res.length) { box.innerHTML = `<div class="eqx-vz">${svg(IC.busca, 26)}<b>Nada encontrado para "${esc(inp.value.trim())}"</b><span>Confira a grafia ou procure pelo CNPJ, telefone ou protocolo.</span></div>`; return; }
      let g = '', h = '';
      res.forEach((r, i) => { if (r.g !== g) { g = r.g; h += `<div class="eqx-h4">${esc(g)}</div>`; } h += `<button type="button" class="eqx-bi${i === sel ? ' on' : ''}" role="option" aria-selected="${i === sel}" data-eqxb="${i}"><span class="eqx-nic">${svg(r.ic, 16)}</span><span class="eqx-nt"><b>${esc(r.tit)}</b><span>${esc(r.sub)}</span></span></button>`; });
      box.innerHTML = h; box.querySelectorAll('[data-eqxb]').forEach((b) => b.onclick = () => abre(+b.dataset.eqxb));
    };
    const abre = (i) => { const r = res[i]; if (!r) return; closeModal(true); r.fn(); };
    inp.oninput = () => { sel = 0; desenha(); };
    inp.onkeydown = (e) => { if (e.key === 'ArrowDown') { e.preventDefault(); sel = Math.min(res.length - 1, sel + 1); desenha(); } else if (e.key === 'ArrowUp') { e.preventDefault(); sel = Math.max(0, sel - 1); desenha(); } else if (e.key === 'Enter') { e.preventDefault(); abre(sel); } };
    desenha(); setTimeout(() => { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }, 40);
  }

  /* ---------------- atalhos ---------------- */
  const ATALHOS = [['Ctrl + K ou /', 'Buscar'], ['N', 'Notificações'], ['G e depois C', 'Minha central'], ['G e depois S', 'Suporte'], ['G e depois W', 'Atendimento WhatsApp'], ['G e depois E', 'Empresas'], ['D', 'Modo escuro ou claro'], ['[', 'Recolher ou abrir o menu'], ['Esc', 'Fechar o painel aberto'], ['?', 'Ver os atalhos']];
  function abrirAtalhos() { const m = modal('Atalhos de teclado', `<ul class="eqx-at">${ATALHOS.map(([k, t]) => `<li><span>${esc(t)}</span><kbd>${esc(k)}</kbd></li>`).join('')}</ul><p class="hint" style="margin:12px 0 0">Os atalhos não funcionam enquanto você digita num campo.</p>`, { size: 'sm', foot: '<button class="btn" data-close>Entendi</button>' }); }
  let gEsperando = 0;
  D.addEventListener('keydown', (e) => {
    if (!on()) return;
    const alvo = e.target, digitando = alvo && (alvo.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(alvo.tagName)), aberto = !!(D.getElementById('modal-root') || {}).innerHTML;
    if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) { e.preventDefault(); abrirBusca(); return; }
    if (digitando || aberto || e.ctrlKey || e.metaKey || e.altKey) return;
    const k = e.key;
    if (gEsperando && Date.now() - gEsperando < 1200) { gEsperando = 0; const v = { c: 'central', s: 'sup', w: 'crm', e: 'empresas' }[k.toLowerCase()]; if (v && (v === 'central' || pode(v))) { e.preventDefault(); go(v); } return; }
    if (k === '/') { e.preventDefault(); abrirBusca(); }
    else if (k === 'g' || k === 'G') gEsperando = Date.now();
    else if (k === 'n' || k === 'N') { e.preventDefault(); abrirNotifs(); }
    else if (k === 'd' || k === 'D') trocaTema();
    else if (k === '[') miniTroca();
    else if (k === '?') abrirAtalhos();
  });

  /* ---------------- menu recolhível ---------------- */
  function miniTroca() { const v = LS.get('nx:eqMini', '0') === '1' ? '0' : '1'; LS.set('nx:eqMini', v); D.body.classList.toggle('eqx-mini', v === '1'); miniBtn(); setTimeout(dock, 260); }
  function miniBtn() { const b = D.getElementById('eqx-mini'); if (!b) return; const mini = D.body.classList.contains('eqx-mini'); b.innerHTML = svg(mini ? IC.abrir : IC.recolher, 18) + '<span>Recolher menu</span>'; b.title = mini ? 'Abrir o menu ([)' : 'Recolher o menu ([)'; b.setAttribute('aria-label', b.title); b.setAttribute('aria-expanded', String(!mini)); D.querySelectorAll('.side .nav button[data-v]').forEach((x) => { const s = x.querySelector('span'); if (s) x.title = mini ? s.textContent.trim() : ''; }); }

  /* ---------------- barra inferior (celular) ---------------- */
  const CURTO = { central: 'Central', sup: 'Suporte', crm: 'WhatsApp', empresas: 'Empresas', leads: 'Leads', ped: 'Pedidos', pag: 'Pagamentos', num: 'Números', nf: 'Notas', rst: 'Seleção', crmnx: 'CRM', sug: 'Sugestões' };
  const PAI = { impl: 'empresas', nps: 'empresas', falhas: 'saude' };
  function bottomNav() {
    let bn = D.getElementById('eqx-bn'); const app = D.querySelector('.app');
    if (!app || !on()) { if (bn) bn.remove(); return; }
    const vis = [...D.querySelectorAll('.side .nav button[data-v]')].map((b) => b.dataset.v), ks = ['central', 'sup', 'crm', 'empresas'].filter((k) => vis.includes(k));
    vis.forEach((k) => { if (ks.length < 4 && !ks.includes(k)) ks.push(k); });
    const sig = ks.join(',');
    if (!bn || bn.dataset.sig !== sig) {
      if (bn) bn.remove(); bn = D.createElement('nav'); bn.id = 'eqx-bn'; bn.dataset.sig = sig; bn.setAttribute('aria-label', 'Navegação principal');
      bn.innerHTML = ks.map((k) => `<button type="button" data-bn="${k}">${ok(() => ic(ICO[k] || ICO.central)) || ''}<span>${esc(CURTO[k] || ((NAV.find((n) => n[0] === k) || [])[1] || k).split(' ')[0])}</span><i class="eqx-bb" hidden></i></button>`).join('') + `<button type="button" data-bn="mais">${svg(IC.mais, 22)}<span>Mais</span><i class="eqx-bb" hidden></i></button>`;
      D.body.appendChild(bn);
      bn.querySelectorAll('[data-bn]').forEach((b) => b.onclick = () => b.dataset.bn === 'mais' ? abrirMais() : go(b.dataset.bn));
    }
    const atual = PAI[A.view] || A.view;
    bn.querySelectorAll('[data-bn]').forEach((b) => { const k = b.dataset.bn, sb = D.querySelector(`.side .nav button[data-v="${k}"]`); b.classList.toggle('on', k === atual || (k === 'mais' && !ks.includes(atual))); b.setAttribute('aria-current', k === atual ? 'page' : 'false');
      const n = k === 'mais' ? [...D.querySelectorAll('.side .nav button[data-v]')].filter((x) => !ks.includes(x.dataset.v)).reduce((s, x) => s + contaBadge(x), 0) : sb ? contaBadge(sb) : 0;
      const i = b.querySelector('.eqx-bb'); i.hidden = !n; i.textContent = n > 99 ? '99+' : n || ''; });
  }
  const contaBadge = (b) => [...b.querySelectorAll('.bdg,.sup-dot')].reduce((s, x) => s + (x.hidden ? 0 : parseInt(x.textContent) || 0), 0);
  function abrirMais() {
    const secs = [], soltos = [];
    D.querySelectorAll('.side .nav > button[data-v], .side .nav > .nav-sec').forEach((x) => { if (x.matches('button')) soltos.push(x); else { const bs = [...x.querySelectorAll('button[data-v]')]; if (bs.length) secs.push([x.dataset.g, bs]); } });
    const btn = (b) => { const s = b.querySelector('span'), n = contaBadge(b); return `<button type="button" class="eqx-mi" data-mv="${b.dataset.v}">${b.querySelector('svg') ? b.querySelector('svg').outerHTML : ''}<span>${esc(s ? s.textContent.trim() : b.textContent.trim())}</span>${n ? `<i class="eqx-mb">${n}</i>` : ''}</button>`; };
    const m = modal('Mais opções', `${soltos.length ? `<div class="eqx-mg">${soltos.map(btn).join('')}</div>` : ''}${secs.map(([g, bs]) => `<div class="eqx-h4">${esc(g.charAt(0) + g.slice(1).toLowerCase())}</div><div class="eqx-mg">${bs.map(btn).join('')}</div>`).join('')}
      <div class="eqx-h4">Preferências</div><div class="eqx-mg"><button type="button" class="eqx-mi" id="eqx-mt">${svg(temaEscuro() ? IC.sol : IC.lua)}<span>${temaEscuro() ? 'Modo claro' : 'Modo escuro'}</span></button><button type="button" class="eqx-mi" id="eqx-mbsc">${svg(IC.busca)}<span>Buscar</span></button><button type="button" class="eqx-mi" id="eqx-ms">${svg(IC.sair)}<span>Sair</span></button></div>
      <p class="hint" style="margin:14px 0 0">${esc(meuNome() || A.user.email)} · ${esc(ok(() => PAPEL_NX[papelAtual()][0]) || '')}</p>`);
    if (!m) return;
    m.querySelectorAll('[data-mv]').forEach((b) => b.onclick = () => { closeModal(true); go(b.dataset.mv); });
    m.querySelector('#eqx-mt').onclick = () => { trocaTema(); closeModal(true); };
    m.querySelector('#eqx-mbsc').onclick = () => { closeModal(true); abrirBusca(); };
    m.querySelector('#eqx-ms').onclick = () => { closeModal(true); const s = D.getElementById('b-sair'); if (s) s.click(); };
  }

  /* ---------------- topo e moldura ---------------- */
  function atualizaTopo() {
    const b = D.getElementById('eqx-sino'); if (!b) return; const n = notifs().filter((x) => x.urg).length, i = b.querySelector('i');
    i.hidden = !n; i.textContent = n > 99 ? '99+' : n; b.setAttribute('aria-label', n ? `Notificações: ${n} precisam de você` : 'Notificações');
  }
  function moldura() {
    const ativo = on(); D.body.classList.toggle('eqx', ativo); aplicaTema();
    if (!ativo) { D.body.classList.remove('eqx-mini', 'eqx-dock'); const bn = D.getElementById('eqx-bn'); if (bn) bn.remove(); return; }
    D.body.classList.toggle('eqx-mini', LS.get('nx:eqMini', '0') === '1');
    const pe = D.querySelector('.side .side-foot');
    if (pe && !D.getElementById('eqx-mini')) { pe.insertAdjacentHTML('beforebegin', '<button type="button" class="eqx-minib" id="eqx-mini"></button>'); D.getElementById('eqx-mini').onclick = miniTroca; }
    miniBtn();
    const top = D.querySelector('header.top'), h1 = top && top.querySelector('h1');
    if (top && !D.getElementById('eqx-busca')) {
      h1.insertAdjacentHTML('afterend', `<button type="button" class="eqx-bus" id="eqx-busca" aria-label="Buscar (Ctrl+K)">${svg(IC.busca, 17)}<span>Buscar empresa, conversa ou chamado</span><kbd>Ctrl K</kbd></button>`);
      const sp = top.querySelector('.sp'); (sp || h1).insertAdjacentHTML('afterend', `<button type="button" class="eqx-ib" id="eqx-sino" aria-label="Notificações" title="Notificações (N)">${svg(IC.sino, 19)}<i hidden></i></button><button type="button" class="eqx-ib" id="eqx-tema"></button><button type="button" class="eqx-ib eqx-atb" id="eqx-atl" aria-label="Atalhos de teclado" title="Atalhos de teclado (?)">${svg(IC.teclado, 19)}</button>`);
      D.getElementById('eqx-busca').onclick = () => abrirBusca(); D.getElementById('eqx-sino').onclick = abrirNotifs; D.getElementById('eqx-tema').onclick = trocaTema; D.getElementById('eqx-atl').onclick = abrirAtalhos;
      aplicaTema();
    }
    const chip = D.getElementById('eq-chip'); if (chip) chip.classList.add('eqx-chip');
    const who = D.querySelector('.side-foot .who'), nm = meuNome(); if (who && nm && who.textContent !== nm) who.textContent = nm;
    if (top) X.topo.forEach((f) => ok(() => f(top)));
    bottomNav(); atualizaTopo(); offline();
  }
  function offline() {
    const main = D.querySelector('.main'); if (!main) return; let b = D.getElementById('eqx-off');
    if (navigator.onLine === false) { if (!b) { main.insertAdjacentHTML('afterbegin', `<div id="eqx-off" role="status">${svg(IC.offline, 18)}<span><b>Sem internet.</b> Você está vendo os últimos dados carregados. O que enviar sai quando a conexão voltar.</span></div>`); } }
    else if (b) b.remove();
  }
  addEventListener('offline', () => { if (on()) offline(); });
  addEventListener('online', () => { if (!on()) return; offline(); toast('A conexão voltou.'); });

  /* ---------------- janelas: painel lateral / painel de baixo ---------------- */
  const RESUMO = {
    'Agendar retorno': 'O sistema avisa você na hora marcada, aqui e no celular.',
    'Recado para a proprietária': 'Ela recebe na hora, na central dela.',
    'Nova conversa': 'A conversa entra na fila escolhida. A mensagem sai pelo WhatsApp da empresa.',
    'Assistente e mensagens prontas': 'Textos que a assistente e a equipe usam no WhatsApp. Use {nome}, {empresa}, {atendente} e {horario}.',
    'Agendar reunião': 'A empresa recebe o convite e o link da reunião.',
    'Pedir ao administrador': 'A proprietária recebe o pedido na hora e você acompanha a resposta na sua central.'
  };
  if (typeof modal === 'function') {
    const _modal = modal;
    modal = function (titulo, corpo, o) {
      const m = _modal.apply(this, arguments);
      try {
        if (on() && m) {
          const ov = m.closest('.ov'), size = (o && o.size) || '';
          if (ov && !/\bsm\b|eqx-busca/.test(size)) ov.classList.add('eqx-dw');
          if (ov && /\bsm\b/.test(size)) ov.classList.add('eqx-cf');
          const r = Object.keys(RESUMO).find((k) => String(titulo || '').startsWith(k)), h = m.querySelector('.modal-h');
          if (r && h && !h.querySelector('.eqx-res')) { const h3 = h.querySelector('h3'); const w = D.createElement('div'); w.className = 'eqx-ht'; h3.before(w); w.appendChild(h3); w.insertAdjacentHTML('beforeend', `<p class="eqx-res">${esc(RESUMO[r])}</p>`); }
        }
      } catch (e) { console.warn(e); }
      return m;
    };
  }
  if (typeof toast === 'function') { const _t = toast; toast = function (msg, bad) { return _t.call(this, on() ? String(msg == null ? '' : msg).replace(EMOJI, '').replace(/\s{2,}/g, ' ').trim() : msg, bad); }; }
  /* tira emojis do texto da tela (troca por ícones quando faz sentido) */
  function semEmoji(raiz) {
    if (!raiz) return; const w = D.createTreeWalker(raiz, NodeFilter.SHOW_TEXT), l = [];
    while (w.nextNode()) { const n = w.currentNode; if (EMOJI.test(n.nodeValue)) l.push(n); EMOJI.lastIndex = 0; }
    l.forEach((n) => { const fix = /\u{1F4CC}/u.test(n.nodeValue), verde = /\u{1F7E2}/u.test(n.nodeValue); n.nodeValue = n.nodeValue.replace(EMOJI, '').replace(/^\s+/, ''); if (fix) n.before(Object.assign(D.createElement('span'), { className: 'eqx-pin', innerHTML: svg(IC.fixo, 14), title: 'Fixado' })); if (verde) n.before(Object.assign(D.createElement('i'), { className: 'eqx-dot' })); });
  }

  /* ---------------- Minha central ---------------- */
  function filaHTML() {
    const l = fila(), max = 8, ret = l.filter((x) => x.canal === 'ret').length, resp = l.length - ret;
    const it = (x) => `<li><button type="button" class="eqx-fi" data-fk="${esc(x.k)}"><span class="eqx-fc ${x.canal}">${svg(x.ic, 17)}</span><span class="eqx-ft"><b>${esc(x.tit)}${x.nl ? ` <i class="eqx-nlb">${x.nl}</i>` : ''}</b><span>${esc(x.sub || '')}</span>${x.resp ? `<small>${svg(IC.pessoa, 12)} ${esc(x.resp)}</small>` : ''}</span>${prazoHTML(x)}${svg(IC.seta, 16)}</button></li>`;
    return `<section class="panel eqx-fila"><div class="eqx-ph"><div><h2>Fila do dia</h2><p class="hint">${l.length ? `${resp ? `${resp} aguardando resposta` : 'Ninguém aguardando resposta'}${ret ? ` · ${ret} retorno${ret > 1 ? 's' : ''} para hoje` : ''} · quem espera há mais tempo aparece primeiro` : 'Clientes aguardando você, em ordem de espera'}</p></div><span class="eqx-pz" title="Prazo para a primeira resposta">${svg(IC.relogio, 14)} Prazo de resposta: ${SLA} min</span></div>
      ${l.length ? `${(() => { const dent = l.filter((x) => !x.fora), fo = l.filter((x) => x.fora); return `${dent.length ? `<ul class="eqx-fl">${dent.slice(0, max).map(it).join('')}</ul>` : ''}${fo.length ? `<div class="eqx-h4 eqx-foh">${svg(IC.relogio, 13)} Chegaram fora do horário (${fo.length}) · o prazo conta a partir da abertura</div><ul class="eqx-fl">${fo.slice(0, max).map(it).join('')}</ul>` : ''}`; })()}${l.length > max ? `<p class="hint" style="margin:10px 0 0">Mais ${l.length - max} na fila. Abra o ${pode('sup') ? '<button type="button" class="eqx-lk" data-eqgo2="sup">Suporte</button>' : ''}${pode('sup') && pode('crm') ? ' ou o ' : ''}${pode('crm') ? '<button type="button" class="eqx-lk" data-eqgo2="crm">WhatsApp</button>' : ''} para ver tudo.</p>` : ''}`
        : `<div class="eqx-vz">${svg(IC.ok, 28)}<b>Ninguém esperando agora</b><span>Quando um cliente escrever no suporte ou no WhatsApp, ele entra aqui com o tempo de espera. Aproveite para conferir os retornos e as renovações.</span>${pode('empresas') ? '<button type="button" class="btn sec sm" data-eqgo2="empresas">Ver renovações</button>' : ''}</div>`}</section>`;
  }
  function agendaHTML() {
    const meus = (A.ret || []).filter((r) => r.uid === A.uid && !r.feito).sort((a, b) => a.quando.localeCompare(b.quando)), agora = new Date().toISOString(), hj = new Date(); hj.setHours(23, 59, 59, 999);
    const grupos = [['Atrasados', meus.filter((r) => r.quando < agora)], ['Hoje', meus.filter((r) => r.quando >= agora && new Date(r.quando) <= hj)], ['Próximos dias', meus.filter((r) => new Date(r.quando) > hj).slice(0, 6)]].filter((g) => g[1].length);
    const it = (r) => `<li class="${r.quando < agora ? 'atr' : ''}"><span class="eqx-ah">${new Date(r.quando) <= hj ? new Date(r.quando).toLocaleTimeString('pt-BR').slice(0, 5) : new Date(r.quando).toLocaleDateString('pt-BR').slice(0, 5)}</span><div class="eqx-at2"><b>${esc(r.empresa)}</b>${r.nota ? `<span>${esc(r.nota)}</span>` : ''}<div class="eqx-aa">${r.tel ? `<a class="btn ghost sm" href="${esc(crmWa(r.tel, ''))}" target="_blank" rel="noopener">WhatsApp</a>` : ''}<button class="btn ghost sm" data-rtad="${r.id}">Adiar 1 dia</button><button class="btn sm" data-rtok="${r.id}">Feito</button></div></div></li>`;
    return `<div class="eqx-ph"><div><h2>Agenda de retornos</h2><p class="hint">Clientes que você combinou de chamar</p></div><button class="btn sm" id="eq-rt">Agendar retorno</button></div>${grupos.length ? grupos.map(([g, l]) => `<div class="eqx-h4">${g} (${l.length})</div><ul class="eqx-ag">${l.map(it).join('')}</ul>`).join('') : '<div class="eqx-vz sm"><b>Nenhum retorno pendente</b><span>Agende um retorno para não esquecer de chamar um cliente. O sistema avisa na hora.</span></div>'}`;
  }
  function centralNova(el) {
    const hero = el.querySelector('.eq-hero'); if (!hero || el.querySelector('.eqx-c')) return;
    const pa = ok(papelAtual) || 'suporte', E = ok(() => EQ[pa]) || {}, nome = primeiro(meuNome());
    const pl = ok(plantaoHoje) || [], eu = pl.includes(ok(emailEu));
    const painel = (sel) => { const x = el.querySelector(sel); return x ? x.closest('.panel') || x : null; };
    const recados = painel('#eq-rc'), retornos = painel('#eq-rt'), tools = painel('.ca-tabs'), conta = painel('#eq-senha'), kp = el.querySelector('.eq-kpis'), plx = el.querySelector('.eq-pl');
    const outros = [...el.children].filter((x) => ![hero, recados, retornos, tools, conta, kp, plx].includes(x));
    const hoje = new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'America/Sao_Paulo' });
    const c = D.createElement('div'); c.className = 'eqx-c';
    c.innerHTML = `<section class="eqx-hello"><div><p class="eqx-dt">${esc(hoje.charAt(0).toUpperCase() + hoje.slice(1))}</p><h2>${saudacao()}${nome ? ', ' + esc(nome) : ''}</h2><p>${esc(E.desc || '')}</p></div><div class="eqx-hs"><span class="eqx-role">${esc(ok(() => PAPEL_NX[pa][0]) || '')}</span><span class="eqx-plt ${eu ? 'eu' : ''}"><i></i>${eu ? 'Você está de plantão hoje' : pl.length ? 'Plantão hoje: ' + esc(pl.map((x) => ok(() => nomeDe(x)) || x).join(', ')) : 'Ninguém de plantão hoje'}</span><span class="eqx-hr">Atendimento humano: ${esc(ok(() => CRM_HORARIO) || '')}</span></div></section>
      ${statusHTML()}<div class="eqx-kpw"></div><div class="eqx-cg"><div class="eqx-cl"></div><aside class="eqx-cr"></aside></div>`;
    const kw = c.querySelector('.eqx-kpw'), cl = c.querySelector('.eqx-cl'), cr = c.querySelector('.eqx-cr');
    if (kp) { kp.querySelectorAll('.eq-k').forEach((k, i) => { k.classList.toggle('alerta', i === 0 && parseInt(k.querySelector('b').textContent) > 0); if (!k.querySelector('.eqx-ks')) k.insertAdjacentHTML('beforeend', `<span class="eqx-ks">${svg(IC.seta, 15)}</span>`); }); kw.appendChild(kp); }
    cl.insertAdjacentHTML('beforeend', filaHTML());
    if (tools) cl.appendChild(tools);
    if (retornos) { retornos.innerHTML = agendaHTML(); retornos.classList.add('eqx-agp'); cr.appendChild(retornos); }
    if (recados) { recados.classList.add('eqx-recp'); cr.appendChild(recados); }
    outros.forEach((x) => cr.appendChild(x));
    const dsp = D.createElement('section'); dsp.className = 'panel eqx-dspp'; dsp.innerHTML = desempenhoHTML(); cr.appendChild(dsp);
    if (conta) cr.appendChild(conta);
    X.central.forEach((f) => ok(() => f(c, cl, cr)));
    hero.remove(); if (plx) plx.remove();
    el.prepend(c);
    c.querySelectorAll('[data-fk]').forEach((b) => b.onclick = () => { const x = fila().find((y) => y.k === b.dataset.fk); if (x) x.abrir(); });
    c.querySelectorAll('[data-eqgo2]').forEach((b) => b.onclick = () => go(b.dataset.eqgo2));
    if (retornos) { const r2 = retornos.querySelector('#eq-rt'); if (r2) r2.onclick = () => novoRetorno(); ok(() => ligarRetornos(retornos)); }
    ligaStatus(c);
    if (tools && pode('crm')) { const tb = tools.querySelector('.ca-tabs'); if (tb && !tb.querySelector('[data-eqxbase]')) { (tb.firstElementChild || tb).insertAdjacentHTML(tb.firstElementChild ? 'afterend' : 'beforeend', `<button role="tab" aria-selected="${A.eqAba === 'base'}" class="${A.eqAba === 'base' ? 'on' : ''}" data-eqxbase>Base de respostas</button>`); tb.querySelector('[data-eqxbase]').onclick = () => { A.eqAba = 'base'; go('central', true); }; }
      if (A.eqAba === 'base') { tb.querySelectorAll('button').forEach((x) => { const on2 = x.hasAttribute('data-eqxbase'); x.classList.toggle('on', on2); x.setAttribute('aria-selected', String(on2)); }); baseCentral(tb.nextElementSibling); } }
    if (tools && (A.eqAba || 'msgs') === 'msgs') mensagensProntas(tools);
    semEmoji(el);
  }
  function mensagensProntas(tools) {
    const corpo = tools.querySelector('.ca-tabs') && tools.querySelector('.ca-tabs').nextElementSibling; if (!corpo) return;
    const pa = ok(papelAtual) || 'suporte', grupos = ok(() => EQ[pa].msgs()) || [], favK = 'nx:eqFav:' + A.uid;
    const favs = () => { try { return JSON.parse(LS.get(favK, '[]')) || []; } catch (e) { return []; } };
    const itens = []; grupos.forEach(([g, l]) => (l || []).forEach(([t, x]) => itens.push({ id: g + '|' + t, g, t, x })));
    const cats = ['Todas', 'Favoritas', ...grupos.map((g) => g[0])];
    const desenha = () => {
      const q = norm(A.eqxMpQ || ''), cat = A.eqxMpG || 'Todas', fv = favs();
      const vis = itens.filter((i) => (cat === 'Todas' || (cat === 'Favoritas' ? fv.includes(i.id) : i.g === cat)) && (!q || norm(i.t + ' ' + i.x).includes(q)));
      if (!vis.some((i) => i.id === A.eqxMpSel)) A.eqxMpSel = (vis[0] || {}).id || '';
      const s = itens.find((i) => i.id === A.eqxMpSel), cli = A.eqCli || '', txt = s ? eqTxt(s.x, primeiro(cli)) : '';
      corpo.innerHTML = `<div class="eqx-mp"><div class="eqx-mpl"><div class="eqx-mps">${svg(IC.busca, 16)}<input class="inp" id="eqx-mpq" placeholder="Buscar mensagem" value="${esc(A.eqxMpQ || '')}" aria-label="Buscar mensagem pronta"></div>
        <div class="eqx-chips" role="tablist">${cats.map((c) => `<button type="button" role="tab" aria-selected="${c === cat}" class="eqx-chip2${c === cat ? ' on' : ''}" data-mpg="${esc(c)}">${c === 'Favoritas' ? svg(IC.estrela, 13) : ''}${esc(c)}${c === 'Favoritas' ? ` (${fv.length})` : ''}</button>`).join('')}</div>
        <ul class="eqx-mpi">${vis.length ? vis.map((i) => `<li><button type="button" class="eqx-mpb${i.id === A.eqxMpSel ? ' on' : ''}" data-mps="${esc(i.id)}"><b>${esc(i.t)}</b><span>${esc(i.x.slice(0, 90))}</span></button><button type="button" class="eqx-fav${fv.includes(i.id) ? ' on' : ''}" data-mpf="${esc(i.id)}" aria-pressed="${fv.includes(i.id)}" aria-label="${fv.includes(i.id) ? 'Tirar das favoritas' : 'Marcar como favorita'}">${svg(IC.estrela, 16)}</button></li>`).join('') : `<li class="eqx-vz sm"><b>${cat === 'Favoritas' ? 'Nenhuma favorita ainda' : 'Nenhuma mensagem encontrada'}</b><span>${cat === 'Favoritas' ? 'Toque na estrela de uma mensagem para guardar aqui as que você mais usa.' : 'Tente outra palavra ou outra categoria.'}</span></li>`}</ul></div>
        <div class="eqx-mpp">${s ? `<p class="eqx-mpg">${esc(s.g)}</p><h3>${esc(s.t)}</h3><div class="fld"><label for="eqx-mpn">Nome do cliente</label><input class="inp" id="eqx-mpn" value="${esc(cli)}" placeholder="Troca o {nome} da mensagem"></div><div class="fld"><label for="eqx-mpw">WhatsApp do cliente (opcional)</label><input class="inp" id="eqx-mpw" inputmode="tel" value="${esc(A.eqxMpW || '')}" placeholder="(45) 99999-9999"></div>
          <div class="eqx-mpt" id="eqx-mpt">${esc(txt)}</div><div class="eqx-mpa"><button type="button" class="btn sec" id="eqx-mpc">${svg(IC.copiar, 16)}Copiar</button><a class="btn" id="eqx-mpz" href="#" target="_blank" rel="noopener">${svg(IC.wa, 16)}Abrir no WhatsApp</a></div><p class="hint" style="margin:8px 0 0">Confira o nome e o texto antes de enviar.</p>` : '<div class="eqx-vz sm"><b>Escolha uma mensagem</b><span>A prévia aparece aqui com o nome do cliente preenchido.</span></div>'}</div></div>`;
      const qi = corpo.querySelector('#eqx-mpq'); let tq; qi.oninput = () => { clearTimeout(tq); tq = setTimeout(() => { A.eqxMpQ = qi.value; const p = qi.selectionStart; desenha(); const n = corpo.querySelector('#eqx-mpq'); n.focus(); n.setSelectionRange(p, p); }, 200); };
      corpo.querySelectorAll('[data-mpg]').forEach((b) => b.onclick = () => { A.eqxMpG = b.dataset.mpg; desenha(); });
      corpo.querySelectorAll('[data-mps]').forEach((b) => b.onclick = () => { A.eqxMpSel = b.dataset.mps; desenha(); const p = corpo.querySelector('.eqx-mpp'); if (p && innerWidth < 900) p.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
      corpo.querySelectorAll('[data-mpf]').forEach((b) => b.onclick = () => { const f = favs(), id = b.dataset.mpf, n = f.includes(id) ? f.filter((x) => x !== id) : [...f, id]; LS.set(favK, JSON.stringify(n)); desenha(); });
      if (!s) return;
      const ni = corpo.querySelector('#eqx-mpn'), wi = corpo.querySelector('#eqx-mpw'), pt = corpo.querySelector('#eqx-mpt'), z = corpo.querySelector('#eqx-mpz');
      const atual = () => eqTxt(s.x, primeiro(ni.value));
      const liga = () => { const t = atual(); pt.textContent = t; const d = wi.value.replace(/\D/g, ''); z.href = d.length >= 10 ? crmWa(d, t) : 'https://wa.me/?text=' + encodeURIComponent(t); };
      liga(); ni.oninput = () => { A.eqCli = ni.value.trim(); liga(); }; wi.oninput = () => { A.eqxMpW = wi.value; liga(); };
      corpo.querySelector('#eqx-mpc').onclick = () => navigator.clipboard.writeText(atual()).then(() => toast('Mensagem copiada.'), () => toast('Selecione e copie o texto.', true));
    };
    desenha();
  }

  /* ---------------- Atendimento WhatsApp: caixa de entrada ---------------- */
  const WF = [['todas', 'Todas'], ['naolidas', 'Não lidas'], ['espera', 'Aguardando resposta'], ['fora', 'Fora do horário'], ['minhas', 'Minhas'], ['fim', 'Finalizadas']];
  const espera = (c) => (c.coluna || 'ia') !== 'fim' && c.ultimaDe === 'cliente';
  const minha = (c) => (c.resp && c.resp.email === ok(emailEu)) || false;
  function convsFiltradas() {
    const f = A.eqxWf || 'todas', q = norm(A.eqxWq || ''), dq = String(A.eqxWq || '').replace(/\D/g, ''), col = A.eqxWcol || '', semana = new Date(Date.now() - 7 * 864e5).toISOString();
    return (WA.convs || []).filter((c) => ok(() => waVisivel(c))).filter((c) => {
      const k = c.coluna || 'ia';
      if (f === 'fim' ? k !== 'fim' : k === 'fim' && (f !== 'todas' || (c.atualizadoEm || '') < semana)) return false;
      if (f === 'naolidas' && !((+c.naoLidas || 0) > 0)) return false;
      if (f === 'espera' && !espera(c)) return false;
      if (f === 'minhas' && !minha(c)) return false;
      if (f === 'fora' && !(espera(c) && foraH(c.atualizadoEm))) return false;
      if (col && k !== col) return false;
      if (q && !(norm(`${c.nome} ${c.empresa} ${c.ultimaMsg}`).includes(q) || (dq.length >= 3 && String(c.numero || '').includes(dq)))) return false;
      return true;
    }).sort((a, b) => (espera(b) - espera(a)) || (espera(a) ? String(a.atualizadoEm || '').localeCompare(String(b.atualizadoEm || '')) : String(b.atualizadoEm || '').localeCompare(String(a.atualizadoEm || ''))));
  }
  function itemConv(c) {
    const k = c.coluna || 'ia', cor = ok(() => (WA_COLS.find((x) => x[0] === k) || [])[2]) || '#64748B', nl = +c.naoLidas || 0, esp = espera(c), sem = !String(c.nome || '').trim();
    const quem = { bot: 'Assistente: ', equipe: 'Você: ', celular: 'Celular: ' }[c.ultimaDe] || '';
    return `<li><button type="button" class="eqx-wi${WA.aberto === c.id ? ' on' : ''}${nl ? ' nl' : ''}" data-wc="${esc(c.id)}"><span class="eqx-wav" style="--c:${esc(cor)}">${sem ? svg(IC.pessoa, 17) : esc(iniciais(c.nome))}</span>
      <span class="eqx-wt"><span class="eqx-wl1"><b>${esc(sem ? tel(c.numero) || 'Contato sem número' : c.nome)}</b><span class="eqx-wq">${esc(ok(() => waAgo(c.atualizadoEm)) || '')}</span></span>
      <span class="eqx-wl2">${esc(sem ? 'Sem nome · confira o contato' : tel(c.numero) || 'Número oculto')}${c.empresa ? ' · ' + esc(c.empresa) : ''}</span>
      <span class="eqx-wl3">${esc(quem + String(c.ultimaMsg || ''))}</span>
      <span class="eqx-wl4"><span class="eqx-tag" style="--c:${esc(cor)}">${esc(ok(() => WA_NOME_COL[k]) || k)}</span>${esp ? `<span class="eqx-sla ${slaCls(c.atualizadoEm)}" data-eqx-d="${esc(c.atualizadoEm || '')}">${slaTxt(c.atualizadoEm)}</span>` : ''}${esp && foraH(c.atualizadoEm) ? '<span class="eqx-tag" style="--c:#7C3AED">Fora do horário</span>' : ''}${c.pesquisa && c.pesquisa.nota ? `<span class="eqx-wr">Nota ${estrelas(c.pesquisa.nota)}</span>` : ''}${X.item.map((f) => ok(() => f(c)) || '').join('')}<span class="eqx-wr">${c.resp && c.resp.nome ? svg(IC.pessoa, 12) + ' ' + esc(primeiro(c.resp.nome)) : 'Sem responsável'}</span>${nl ? `<i class="eqx-nlb">${nl}</i>` : ''}</span></span></button></li>`;
  }
  function desenhaLista() {
    const ul = D.getElementById('eqx-wl'); if (!ul) return; const l = convsFiltradas(), todas = (WA.convs || []).filter((c) => ok(() => waVisivel(c)));
    const cont = { todas: todas.filter((c) => (c.coluna || 'ia') !== 'fim').length, naolidas: todas.filter((c) => (+c.naoLidas || 0) > 0 && (c.coluna || 'ia') !== 'fim').length, espera: todas.filter(espera).length, minhas: todas.filter((c) => minha(c) && (c.coluna || 'ia') !== 'fim').length, fora: todas.filter((c) => espera(c) && foraH(c.atualizadoEm)).length, fim: todas.filter((c) => (c.coluna || 'ia') === 'fim').length };
    D.querySelectorAll('[data-wf]').forEach((b) => { const k = b.dataset.wf; b.querySelector('i').textContent = cont[k] || ''; b.classList.toggle('on', (A.eqxWf || 'todas') === k); b.setAttribute('aria-selected', String((A.eqxWf || 'todas') === k)); });
    ul.innerHTML = l.length ? l.map(itemConv).join('') : `<li class="eqx-vz sm">${svg(IC.wa, 26)}<b>${(WA.convs || []).length ? 'Nenhuma conversa neste filtro' : 'Nenhuma conversa ainda'}</b><span>${(WA.convs || []).length ? 'Mude o filtro ou a busca.' : 'Quando um cliente chamar no WhatsApp da empresa, a conversa aparece aqui. Você também pode começar uma.'}</span>${(WA.convs || []).length ? '' : '<button type="button" class="btn sm" data-wnova>Nova conversa</button>'}</li>`;
    ul.querySelectorAll('[data-wc]').forEach((b) => b.onclick = () => abrirConv(b.dataset.wc));
    const nb = ul.querySelector('[data-wnova]'); if (nb) nb.onclick = () => waNova();
    ul.dataset.sig = assinatura();
  }
  const assinatura = () => JSON.stringify([A.eqxWf, A.eqxWq, A.eqxWcol, WA.aberto, BASE.foraAuto, (WA.convs || []).map((c) => [c.id, c.atualizadoEm, c.naoLidas, c.coluna, c.nome, c.resp && c.resp.email, c.oculto, c.pesquisa && c.pesquisa.nota, ...X.sig.map((f) => ok(() => f(c)))])]);
  function abrirConv(id) {
    if (WA.aberto && D.getElementById('modal-root').innerHTML) closeModal();
    WA.aberto = id; waChat(id); dock(); const ul = D.getElementById('eqx-wl'); if (ul) ul.querySelectorAll('[data-wc]').forEach((b) => b.classList.toggle('on', b.dataset.wc === id));
  }
  async function caixaEntrada(el) {
    ok(waOuvir); await ok(carregarPlat); await ok(crmCfg); if (A.view !== 'crm') return;
    const cols = ok(waColsVis) || [];
    el.innerHTML = `<div class="eqx-wa"><div class="eqx-wh"><div class="eqx-wht"><h2>Atendimento WhatsApp</h2>${ok(waStatusHTML) || ''}</div><div class="eqx-wha"><div class="eqx-seg" role="group" aria-label="Forma de ver"><button type="button" class="on" aria-pressed="true">${svg(IC.lista, 16)}Caixa de entrada</button><button type="button" data-wmodo="quadro" aria-pressed="false">${svg(IC.quadro, 16)}Quadro</button></div>${foraBtn()}<button class="btn sec" id="wa-cfg">Robô e mensagens</button><button class="btn" id="wa-nova">Nova conversa</button></div></div>
      <div class="eqx-wb"><div class="eqx-wlist"><div class="eqx-wf"><div class="eqx-mps">${svg(IC.busca, 16)}<input class="inp" id="eqx-wq" placeholder="Buscar nome, número ou mensagem" value="${esc(A.eqxWq || '')}" aria-label="Buscar conversa"></div>
        <div class="eqx-chips" role="tablist">${WF.map(([k, t]) => `<button type="button" role="tab" class="eqx-chip2" data-wf="${k}">${t} <i></i></button>`).join('')}</div>
        <select class="inp" id="eqx-wcol" aria-label="Fila">${[['', 'Todas as filas'], ...cols.map(([k, n]) => [k, n])].map(([k, n]) => `<option value="${esc(k)}" ${k === (A.eqxWcol || '') ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select></div>
        <ul class="eqx-wls" id="eqx-wl" aria-label="Conversas"></ul><p class="hint eqx-wpz">${svg(IC.relogio, 13)} Prazo para responder: ${SLA} min. Atendimento humano: ${esc(ok(() => CRM_HORARIO) || '')}.</p></div>
        <div class="eqx-wv" id="eqx-wv"><div class="eqx-vz">${svg(IC.wa, 34)}<b>Escolha uma conversa</b><span>A conversa abre aqui, com a ficha do cliente ao lado. As mensagens saem pelo WhatsApp da empresa.</span></div></div></div></div>`;
    ok(waLigarStatus); ligaForaBtn();
    el.querySelector('#wa-cfg').onclick = () => waConfig(); el.querySelector('#wa-nova').onclick = () => waNova();
    el.querySelector('[data-wmodo]').onclick = () => { A.eqxWa = 'quadro'; LS.set('nx:eqWa', 'quadro'); go('crm'); };
    el.querySelectorAll('[data-wf]').forEach((b) => b.onclick = () => { A.eqxWf = b.dataset.wf; desenhaLista(); });
    el.querySelector('#eqx-wcol').onchange = (e) => { A.eqxWcol = e.target.value; desenhaLista(); };
    let tq; el.querySelector('#eqx-wq').oninput = (e) => { clearTimeout(tq); tq = setTimeout(() => { A.eqxWq = e.target.value; desenhaLista(); }, 200); };
    desenhaLista(); dock();
    const abrir = A.eqxAbrir; A.eqxAbrir = null;
    if (abrir && WA.convs.some((c) => c.id === abrir)) abrirConv(abrir);
    else if (WA.aberto && WA.convs.some((c) => c.id === WA.aberto) && !D.getElementById('modal-root').innerHTML && innerWidth >= 1100) abrirConv(WA.aberto);
  }
  /* conversa: destinatário conferido, responsável e ficha do cliente */
  function empresaDaConv(c) {
    const ts = A.tenants || [], d = String(c.numero || '').replace(/\D/g, '').slice(-8);
    return (c.tid && ts.find((t) => t.id === c.tid)) || (d.length === 8 && ts.find((t) => String(t.telefone || '').replace(/\D/g, '').endsWith(d))) || (c.empresa && ts.find((t) => norm(t.nome) === norm(c.empresa))) || null;
  }
  function fichaHTML(c) {
    return fichaEmpresa(empresaDaConv(c), c);
  }
  function fichaEmpresa(t, c) {
    c = c || {};
    if (!t) return `<div class="eqx-h4">Ficha do cliente</div><div class="eqx-vz sm"><b>Sem empresa ligada</b><span>${c.empresa ? `O contato diz ser de ${esc(c.empresa)}, mas não achei essa empresa entre os clientes.` : 'Este contato ainda não é cliente ou o número não está na ficha de nenhuma empresa.'}</span></div>`;
    const s = situacao(t), pl = PLANOS[t.plano] || {}, ch = (A.sup || []).filter((x) => x.tid === t.id), abertos = ch.filter((x) => !['concluido', 'cancelado'].includes(x.status));
    const tr = ok(() => A.treinCache && A.treinCache.m && A.treinCache.m[t.id]), rets = (A.ret || []).filter((r) => !r.feito && (r.tid === t.id || norm(r.empresa) === norm(t.nome)));
    return `<div class="eqx-h4">Ficha do cliente</div><div class="eqx-fe"><span class="eqx-wav">${esc(iniciais(t.nome))}</span><div><b>${esc(t.nome)}</b><span>${esc(t.id)}</span></div></div>
      <dl class="eqx-dl"><dt>Plano</dt><dd>${esc(pl.nome || t.plano)}${planoNota(t) ? `<small>${esc(planoNota(t))}</small>` : ''}</dd><dt>Situação</dt><dd><span class="pill ${s.cls}">${esc(s.rot)}</span></dd><dt>Validade</dt><dd>${fd(t.expira)}<small>${validadeTxt(s.d)}</small></dd>${t.telefone ? `<dt>WhatsApp da ficha</dt><dd>${esc(tel(t.telefone))}</dd>` : ''}
      <dt>Chamados</dt><dd>${abertos.length ? `${abertos.length} em aberto` : 'Nenhum em aberto'}<small>${ch.length} no total</small></dd>${tr ? `<dt>Treinamento</dt><dd>${tr.concluido ? 'Assistiu tudo' : (tr.feitas || 0) > 0 ? `${tr.feitas} aula${tr.feitas > 1 ? 's' : ''} assistida${tr.feitas > 1 ? 's' : ''}` : 'Não começou'}</dd>` : ''}${rets.length ? `<dt>Retorno marcado</dt><dd>${new Date(rets[0].quando).toLocaleString('pt-BR').slice(0, 17)}</dd>` : ''}</dl>
      ${abertos.length ? `<ul class="eqx-fch">${abertos.slice(0, 4).map((x) => `<li><button type="button" class="eqx-lk" data-fsup="${esc(x.protocolo)}">Chamado ${esc(x.protocolo)}</button> <span class="hint">${esc(String(((x.msgs || []).slice(-1)[0] || {}).txt || '').slice(0, 50))}</span></li>`).join('')}</ul>` : ''}
      <button type="button" class="btn sec sm eqx-fb" data-fdt="${esc(t.id)}">Abrir a ficha completa</button>`;
  }
  async function conferirDestinatario(m, c) {
    try {
      const s = await waRef(c.id).collection('msgs').orderBy('em', 'desc').limit(40).get(), ns = new Set();
      s.docs.map((d) => d.data()).filter((x) => x.de === 'bot' || x.de === 'equipe').forEach((x) => { const r = String(x.t || '').match(/(?:ol[aá]|oi|bom dia|boa tarde|boa noite|obrigad[oa]),?\s+\*?([A-ZÀ-Ý][a-zà-ÿ]{1,})/i); if (r && !/^(tudo|eu|aqui|sou|a|o|bem|voc[eê])$/i.test(r[1])) ns.add(r[1]); });
      const card = norm(primeiro(c.nome)), dif = [...ns].filter((n) => card && norm(n) !== card);
      const box = m.querySelector('.eqx-dest'); if (!box || !dif.length) return;
      box.insertAdjacentHTML('beforeend', `<div class="eqx-dw2" role="alert">${svg(IC.alerta, 16)}<span><b>Confira o destinatário.</b> O cartão está como <b>${esc(c.nome)}</b>, mas a conversa chamou de <b>${esc(dif[0])}</b>. Confirme o número ${esc(tel(c.numero))} antes de enviar.</span><button type="button" class="btn ghost sm" data-dnm>Corrigir nome</button></div>`);
      const b = box.querySelector('[data-dnm]'); if (b) b.onclick = () => { const x = m.querySelector('#wc-nm'); if (x) x.click(); };
    } catch (e) { /* sem acesso às mensagens: segue sem conferir */ }
  }
  if (typeof waChat === 'function') {
    const _wc = waChat;
    waChat = function (id) {
      const r = _wc.apply(this, arguments);
      try {
        if (!on()) return r; const m = D.querySelector('#modal-root .modal'), c = (WA.convs || []).find((x) => x.id === id); if (!m || !c) return r;
        m.classList.add('eqx-chat'); const b = m.querySelector('.modal-b'); if (!b || b.querySelector('.eqx-conv')) return r;
        const conv = D.createElement('div'); conv.className = 'eqx-conv'; while (b.firstChild) conv.appendChild(b.firstChild);
        const head = conv.querySelector('.row'); if (head) head.classList.add('eqx-chh');
        const dest = D.createElement('div'); dest.className = 'eqx-dest';
        const resp = c.resp && c.resp.nome ? `Responsável: <b>${esc(c.resp.nome)}</b>` : 'Ninguém assumiu ainda';
        dest.innerHTML = `<div class="eqx-dl1"><div><span>Enviando para</span><b>${esc(tel(c.numero) || 'número oculto')}${c.empresa ? ` <small>· ${esc(c.empresa)}</small>` : ''}</b></div><span class="eqx-rsp">${resp}</span>${minha(c) ? '' : '<button type="button" class="btn sec sm" data-assumir>Assumir conversa</button>'}</div><div class="eqx-pqw">${pesquisaHTML(c)}</div>`;
        conv.prepend(dest);
        if (head) { const hs = head.querySelector(':scope > span.hint'); if (hs) hs.remove(); const lb = head.querySelector('label[for="wc-col"]'); if (lb) lb.textContent = 'Fila'; dest.appendChild(head); }
        const ficha = D.createElement('aside'); ficha.className = 'eqx-ficha'; ficha.innerHTML = fichaHTML(c);
        b.append(conv, ficha); b.classList.add('eqx-cb');
        const notas = conv.querySelector('details'); if (notas && (c.notas || []).length) notas.open = true;
        const sug = conv.querySelector('#wc-sug'); if (sug) { new MutationObserver(() => { if (EMOJI.test(sug.textContent)) sug.textContent = sug.textContent.replace(EMOJI, '').trim(); EMOJI.lastIndex = 0; }).observe(sug, { childList: true, characterData: true, subtree: true });
          const av = conv.querySelector('#wc-av'); if (av && !conv.querySelector('.eqx-iah')) av.insertAdjacentHTML('afterend', '<span class="hint eqx-iah">A sugestão da IA vai para o campo de texto: revise antes de enviar.</span>'); }
        const as = dest.querySelector('[data-assumir]'); if (as) as.onclick = async () => { as.disabled = true; const agora = new Date().toISOString(), nm = meuNome() || ok(emailEu);
          try { await waRef(c.id).set({ resp: { email: ok(emailEu), nome: nm, em: agora } }, { merge: true }); await waRef(c.id).collection('msgs').add({ de: 'sistema', t: `Conversa assumida por ${nm}`, em: agora }); c.resp = { email: ok(emailEu), nome: nm }; dest.querySelector('.eqx-rsp').innerHTML = `Responsável: <b>${esc(nm)}</b>`; as.remove(); toast('Você assumiu esta conversa.'); }
          catch (e) { as.disabled = false; toast(ok(() => crmErro(e)) || 'Não foi possível salvar.', true); } };
        ficha.querySelectorAll('[data-fsup]').forEach((x) => x.onclick = () => { closeModal(); supChat(x.dataset.fsup); });
        ficha.querySelectorAll('[data-fdt]').forEach((x) => x.onclick = () => { const t = (A.tenants || []).find((y) => y.id === x.dataset.fdt); closeModal(); if (t) detalhes(t); });
        const ta = conv.querySelector('#wc-t'); if (ta) ta.rows = 2;
        ligaPesquisa(dest.querySelector('.eqx-pqw'), c); baseNoChat(conv, ta, c.nome);
        setTimeout(() => { conv.scrollTop = 0; b.scrollTop = 0; }, 350);
        conferirDestinatario(m, c);
        X.wa.forEach((f) => ok(() => f(dest, c, m, conv)));
      } catch (e) { console.warn(e); }
      return r;
    };
  }
  if (typeof supChat === 'function') {
    const _sc = supChat;
    supChat = function (prot) {
      const r = _sc.apply(this, arguments);
      try {
        if (!on()) return r; const m = D.querySelector('#modal-root .modal'), x = (A.sup || []).find((y) => y.protocolo === prot); if (!m || !x) return r;
        const b = m.querySelector('.modal-b'); if (!b || b.querySelector('.eqx-conv')) return r; m.classList.add('eqx-chat');
        const conv = D.createElement('div'); conv.className = 'eqx-conv'; while (b.firstChild) conv.appendChild(b.firstChild);
        const t = (A.tenants || []).find((y) => y.id === x.tid) || (A.tenants || []).find((y) => norm(y.nome) === norm(x.empresa));
        const ficha = D.createElement('aside'); ficha.className = 'eqx-ficha'; ficha.innerHTML = fichaEmpresa(t, { empresa: x.empresa });
        b.append(conv, ficha); b.classList.add('eqx-cb');
        baseNoChat(conv, conv.querySelector('#sc-t'), x.nome);
        conv.querySelectorAll('button').forEach((y) => { const tx = y.textContent.trim(); if (tx && !tx.replace(EMOJI, '').trim()) { y.innerHTML = svg(/\u{1F4B3}/u.test(tx) ? '<rect x="2.5" y="5" width="19" height="14" rx="2"/><path d="M2.5 10h19M6 15h4"/>' : IC.mais, 18); if (!y.getAttribute('aria-label')) y.setAttribute('aria-label', y.title || 'Opção'); } EMOJI.lastIndex = 0; });
        ficha.querySelectorAll('[data-fsup]').forEach((y) => { if (y.dataset.fsup === prot) y.closest('li').remove(); else y.onclick = () => { closeModal(); supChat(y.dataset.fsup); }; });
        ficha.querySelectorAll('[data-fdt]').forEach((y) => y.onclick = () => { const tt = (A.tenants || []).find((z) => z.id === y.dataset.fdt); closeModal(); if (tt) detalhes(tt); });
        X.sup.forEach((f) => ok(() => f(conv, x, m)));
      } catch (e) { console.warn(e); }
      return r;
    };
  }
  /* posição do painel de conversa ao lado da lista (computador) */
  function dock() {
    const ativo = on() && A.view === 'crm' && A.eqxWa !== 'quadro' && innerWidth >= 1100 && !!D.getElementById('eqx-wl');
    D.body.classList.toggle('eqx-dock', ativo); if (!ativo) return;
    const l = D.querySelector('.eqx-wlist'); if (!l) return;
    const r = l.getBoundingClientRect(); D.body.style.setProperty('--eqx-dl', Math.round(r.right) + 'px'); D.body.style.setProperty('--eqx-dt', Math.round(r.top) + 'px');
  }
  addEventListener('resize', () => { if (on()) { dock(); bottomNav(); } });

  /* ---------------- Empresas ---------------- */
  const validadeTxt = (d) => d < 0 ? `venceu há ${-d} dia${d === -1 ? '' : 's'}` : d === 0 ? 'vence hoje' : `vence em ${d} dia${d === 1 ? '' : 's'}`;
  const planoNota = (t) => t.plano === 'essencial' ? (t.completo ? 'Plano antigo: continua com todos os recursos' : 'Só o ponto') : '';
  const EF = [['todos', 'Todas'], ['renovar', 'Renovar em 15 dias'], ['ativo', 'Ativas'], ['teste', 'Em teste'], ['vencido', 'Vencidas'], ['suspenso', 'Suspensas']];
  function empresasNova(el) {
    if (!A.carregado) { el.innerHTML = `<div class="eqx-sk">${'<div class="eqx-skl"></div>'.repeat(6)}</div><p class="hint" style="text-align:center">Carregando empresas…</p>`; return; }
    const sts = (A.tenants || []).map((t) => ({ t, s: situacao(t) })), f = A.eqxEf || 'todos', ord = A.eqxEo || 'validade', q = norm(A.q || ''), dq = String(A.q || '').replace(/\D/g, '');
    const renova = (x) => ((x.s.k === 'ativo' || x.s.k === 'teste') && x.s.d <= 15) || (x.s.k === 'vencido' && x.s.d >= -15);
    const cont = (k) => k === 'todos' ? sts.length : k === 'renovar' ? sts.filter(renova).length : sts.filter((x) => x.s.k === k).length;
    const l = sts.filter((x) => (f === 'todos' || (f === 'renovar' ? renova(x) : x.s.k === f)) && (!q || norm([x.t.nome, x.t.id, x.t.email].join(' ')).includes(q) || (dq.length >= 3 && (String(x.t.cnpj).replace(/\D/g, '').includes(dq) || String(x.t.telefone).replace(/\D/g, '').includes(dq)))))
      .sort((a, b) => ord === 'nome' ? a.t.nome.localeCompare(b.t.nome) : ord === 'criada' ? String(b.t.criadoEm).localeCompare(String(a.t.criadoEm)) : a.s.d - b.s.d);
    const alerta = sts.filter(renova).sort((a, b) => a.s.d - b.s.d), eq = ok(() => A.papel !== 'dono') !== false || ok(papelAtual) !== 'dono';
    const vcls = (s) => s.d < 0 || s.d <= 3 ? 'bad' : s.d <= 15 ? 'warn' : 'mut';
    const acoes = (t) => `<button class="btn ghost sm" data-w="${esc(t.id)}">WhatsApp</button><span class="eqx-chev" aria-hidden="true">${svg(IC.seta, 16)}</span>`;
    el.innerHTML = `${alerta.length ? `<section class="panel eqx-ren"><div class="eqx-ph"><div><h2>${svg(IC.alerta, 18)} ${alerta.length} empresa${alerta.length > 1 ? 's precisam' : ' precisa'} renovar</h2><p class="hint">Vencem nos próximos 15 dias ou venceram há pouco. Avise o cliente antes que o sistema fique só para consulta.</p></div>${f !== 'renovar' ? '<button class="btn sec sm" data-ef="renovar">Ver só estas</button>' : ''}</div>
        <ul class="eqx-rl">${alerta.slice(0, 5).map(({ t, s }) => `<li><span class="eqx-wav">${esc(iniciais(t.nome))}</span><div class="eqx-rt"><b>${esc(t.nome)}</b><span class="${vcls(s)}">${esc(validadeTxt(s.d))} · ${fd(t.expira)}${s.k === 'teste' ? ' · fim do teste' : ''}</span></div><div class="eqx-ra"><button class="btn sm" data-w="${esc(t.id)}">Avisar no WhatsApp</button>${eq && typeof pedirAoAdm === 'function' ? `<button class="btn ghost sm" data-ren="${esc(t.id)}">Pedir renovação</button>` : ''}<button class="btn ghost sm" data-rret="${esc(t.id)}">Agendar retorno</button></div></li>`).join('')}</ul>${alerta.length > 5 ? `<p class="hint" style="margin:8px 0 0">E mais ${alerta.length - 5}. Use o filtro "Renovar em 15 dias".</p>` : ''}</section>` : ''}
      <div class="eqx-ef"><div class="eqx-mps">${svg(IC.busca, 16)}<input class="inp" id="e-q" placeholder="Buscar por nome, código, CNPJ, telefone ou e-mail" value="${esc(A.q || '')}" aria-label="Buscar empresa"></div>
        <div class="eqx-chips" role="tablist">${EF.map(([k, t]) => `<button type="button" role="tab" aria-selected="${k === f}" class="eqx-chip2${k === f ? ' on' : ''}" data-ef="${k}">${t} <i>${cont(k)}</i></button>`).join('')}</div>
        <label class="eqx-ord">Ordenar<select class="inp" id="eqx-eo">${[['validade', 'Vence primeiro'], ['nome', 'Nome'], ['criada', 'Mais novas']].map(([k, t]) => `<option value="${k}" ${k === ord ? 'selected' : ''}>${t}</option>`).join('')}</select></label><button class="btn sec sm" id="e-csv">Exportar CSV</button></div>
      ${l.length ? `<div class="tbl-wrap eqx-et"><table><thead><tr><th>Empresa</th><th>Plano</th><th>Situação</th><th>Validade</th><th class="n">Funcionários</th><th>Cliente desde</th><th></th></tr></thead><tbody>${l.map(({ t, s }) => `<tr class="${renova({ s }) ? 'eqx-rn' : ''}" data-row="${esc(t.id)}" tabindex="0"><td><div class="name-cell"><span class="eqx-wav">${esc(iniciais(t.nome))}</span><div><b>${esc(t.nome)}</b><small>${esc(t.id)}${t.telefone ? ' · ' + esc(tel(t.telefone)) : ''}</small></div></div></td>
          <td>${esc((PLANOS[t.plano] || {}).nome || t.plano)}${planoNota(t) ? `<small class="eqx-pn">${esc(planoNota(t))}</small>` : ''}</td><td><span class="pill ${s.cls}">${esc(s.rot)}</span></td><td>${fd(t.expira)}<small class="eqx-v ${vcls(s)}">${esc(validadeTxt(s.d))}</small></td><td class="n">${A.colab && A.colab[t.id] != null ? A.colab[t.id] : '—'}</td><td>${fd(t.criadoEm)}</td><td class="n eqx-ea">${acoes(t)}</td></tr>`).join('')}</tbody></table></div>
        <ul class="eqx-ec">${l.map(({ t, s }) => `<li class="${renova({ s }) ? 'eqx-rn' : ''}"><button type="button" class="eqx-ecb" data-dt="${esc(t.id)}"><span class="eqx-wav">${esc(iniciais(t.nome))}</span><span class="eqx-ect"><b>${esc(t.nome)}</b><span>${esc((PLANOS[t.plano] || {}).nome || t.plano)}${planoNota(t) ? ' · ' + esc(planoNota(t)) : ''}</span><span><span class="pill ${s.cls}">${esc(s.rot)}</span> <small class="eqx-v ${vcls(s)}">${esc(validadeTxt(s.d))}</small></span></span>${svg(IC.seta, 16)}</button><button class="btn ghost sm" data-w="${esc(t.id)}">WhatsApp</button></li>`).join('')}</ul>`
        : `<div class="panel eqx-vz">${svg(IC.predio, 28)}<b>${A.tenants.length ? 'Nenhuma empresa neste filtro' : 'Nenhuma empresa ainda'}</b><span>${A.tenants.length ? 'Mude o filtro ou a busca.' : 'Quando um cliente criar a empresa pelo sistema, ela aparece aqui na hora.'}</span>${A.tenants.length ? '<button class="btn sec sm" data-ef="todos">Ver todas</button>' : ''}</div>`}`;
    const i = el.querySelector('#e-q'); let tq; i.oninput = () => { clearTimeout(tq); tq = setTimeout(() => { A.q = i.value; const p = i.selectionStart; empresasNova(el); const n = el.querySelector('#e-q'); n.focus(); n.setSelectionRange(p, p); }, 200); };
    el.querySelectorAll('[data-ef]').forEach((b) => b.onclick = () => { A.eqxEf = b.dataset.ef; empresasNova(el); });
    el.querySelector('#eqx-eo').onchange = (e) => { A.eqxEo = e.target.value; empresasNova(el); };
    el.querySelector('#e-csv').onclick = () => baixar(`nexum_empresas_${iso(hoje())}.csv`, '\ufeffCódigo;Empresa;CNPJ;E-mail;WhatsApp;Plano;Recursos;Situação;Válida até;Criada em\n' + l.map(({ t, s }) => [t.id, t.nome, t.cnpj, t.email, t.telefone, (PLANOS[t.plano] || {}).nome, planoNota(t), s.rot, fd(t.expira), fd(t.criadoEm)].map((x) => `"${String(x == null ? '' : x).replace(/"/g, '""')}"`).join(';')).join('\n'), 'text/csv;charset=utf-8');
    const tb = (id) => (A.tenants || []).find((t) => t.id === id);
    el.querySelectorAll('[data-w]').forEach((b) => b.onclick = (e) => { e.stopPropagation(); cobrar(tb(b.dataset.w)); });
    el.querySelectorAll('[data-dt]').forEach((b) => b.onclick = (e) => { e.stopPropagation(); detalhes(tb(b.dataset.dt)); });
    el.querySelectorAll('[data-ren]').forEach((b) => b.onclick = () => pedirAoAdm(tb(b.dataset.ren), 'renovar'));
    el.querySelectorAll('[data-rret]').forEach((b) => b.onclick = () => { const t = tb(b.dataset.rret); novoRetorno({ empresa: t.nome, tid: t.id, tel: t.telefone }); });
    el.querySelectorAll('tr[data-row]').forEach((r) => { r.__pd = true; r.setAttribute('aria-label', 'Abrir a ficha de ' + (tb(r.dataset.row) || {}).nome); r.onclick = () => detalhes(tb(r.dataset.row)); r.onkeydown = (e) => { if (e.key === 'Enter') detalhes(tb(r.dataset.row)); }; });
  }

  /* =================== PARTE 2 (20/12): status, nota, desempenho, base, fora do horário e outras telas =================== */
  const STATUS_PUB = 'https://rh.nexumdp.com.br/status.html';
  const NOME_PARTE = { rh: 'NEXUM RH', portal: 'Portal do Colaborador', ponto: 'Ponto pelo rosto', rs: 'Recrutamento e Seleção', whats: 'Avisos pelo WhatsApp', pag: 'Pagamentos (Pix e boleto)', site: 'Site da NEXUM', pay: 'NEXUM PAY', vagas: 'NEXUM Vagas', nex: 'NEX' };
  /* ---------- horário de atendimento ---------- */
  const noHorario = (d) => ok(() => emHorarioBR(new Date(d))) !== false;
  function proximaAbertura(d) { let t = new Date(d).getTime(); t = Math.ceil(t / 9e5) * 9e5; for (let i = 0; i < 4 * 24 * 4; i++, t += 9e5) if (ok(() => emHorarioBR(new Date(t)))) return new Date(t); return new Date(d); }
  const foraH = (desde) => !!desde && !noHorario(desde);
  const inicioSla = (desde) => foraH(desde) ? proximaAbertura(desde) : new Date(desde);
  const aberturaTxt = (d) => d.toLocaleString('pt-BR', { weekday: 'short', hour: '2-digit', minute: '2-digit', timeZone: 'America/Sao_Paulo' }).replace(',', ' às');

  /* ---------- status do sistema ---------- */
  const STS = { mon: null, st: null, on: false };
  function ouvirStatus() {
    if (STS.on || !ok(() => FB.db)) return; STS.on = true;
    const u1 = FB.db.doc('plataforma/monitor').onSnapshot((s) => { STS.mon = s.exists ? s.data() : {}; }, () => { STS.mon = STS.mon || {}; });
    const u2 = FB.db.doc('plataforma/status').onSnapshot((s) => { STS.st = s.exists ? s.data() : {}; }, () => { STS.st = STS.st || {}; });
    A.unsub.push(() => { u1(); u2(); STS.on = false; });
  }
  function situacaoSistema() {
    const mon = STS.mon || {}, st = STS.st || {}, ch = mon.checks || [];
    const velho = !!mon.em && Date.now() - Date.parse(mon.em) > 30 * 60e3;
    /* [23/12] com o Monitor parado, a falha da última verificação não é mais "agora": vira aviso de verificação atrasada */
    const caidos = velho ? [] : ch.filter((c) => !c.ok), caidosAntes = velho ? ch.filter((c) => !c.ok).map((c) => c.nome).filter(Boolean) : [];
    const man = Object.entries(st.partes || {}).filter(([, v]) => ['fora', 'lento', 'manut'].includes(v));
    const abertas = (st.incidentes || []).filter((i) => !i.resolvidoEm);
    const nomes = [...new Set([...caidos.map((c) => c.nome), ...man.map(([k]) => NOME_PARTE[k] || k), ...abertas.flatMap((i) => (i.partes || []).map((k) => NOME_PARTE[k] || k))].filter(Boolean))];
    if (STS.mon == null && STS.st == null) return { n: 'nd', tit: 'Verificando o sistema…', sub: '' };
    if (caidos.length || man.some(([, v]) => v === 'fora') || abertas.some((i) => i.nivel === 'fora')) return { n: 'bad', tit: `Falha no sistema: ${nomes.join(', ') || 'uma parte fora do ar'}`, sub: 'Vários clientes podem chamar pelo mesmo motivo. Use a mensagem pronta e avise que já estamos resolvendo.', nomes, aviso: st.aviso };
    if (man.length || abertas.length) return { n: 'warn', tit: `Atenção: ${nomes.join(', ')}`, sub: man.some(([, v]) => v === 'manut') ? 'Manutenção avisada na página de status.' : 'Pode haver lentidão. Confira antes de investigar caso a caso.', nomes, aviso: st.aviso };
    if (velho) return { n: 'warn', tit: 'Sem verificação recente do sistema', sub: `O monitor não verifica há ${tempo(minDe(mon.em))}.${caidosAntes.length ? ` Na última verificação, ${caidosAntes.join(', ')} estava com problema, mas pode já ter voltado.` : ''} Se vários clientes reclamarem da mesma coisa, avise a proprietária.`, nomes: [], aviso: st.aviso };
    if (st.aviso) return { n: 'warn', tit: 'Recado na página de status', sub: st.aviso, nomes: [] };
    return { n: 'ok', tit: 'Sistemas funcionando', sub: mon.em ? `Última verificação ${tempo(minDe(mon.em)) === 'agora' ? 'agora' : 'há ' + tempo(minDe(mon.em))}.` : 'Nenhuma falha registrada.', nomes: [] };
  }
  function statusHTML() {
    const s = situacaoSistema(), ico = s.n === 'ok' ? IC.ok : s.n === 'nd' ? IC.relogio : IC.alerta;
    return `<section class="eqx-sys ${s.n}" id="eqx-sys"><span class="eqx-syi">${svg(ico, 20)}</span><div><b>${esc(s.tit)}</b><span>${esc(s.sub || '')}${s.aviso && s.n !== 'warn' ? ' · ' + esc(s.aviso) : ''}</span></div>
      <div class="eqx-sya">${s.n === 'bad' || (s.n === 'warn' && (s.nomes || []).length) ? '<button type="button" class="btn sm" id="eqx-sym">Mensagem pronta para clientes</button>' : ''}<a class="btn ghost sm" href="${STATUS_PUB}" target="_blank" rel="noopener">Página de status</a></div></section>`;
  }
  function msgFalha() { const s = situacaoSistema(); return `Olá! Estamos com instabilidade em ${(s.nomes || []).join(', ') || 'parte do sistema'}. Nossa equipe já está resolvendo e avisamos assim que normalizar. Você pode acompanhar aqui: ${STATUS_PUB}`; }
  function ligaStatus(raiz) { const b = raiz.querySelector('#eqx-sym'); if (b) b.onclick = () => navigator.clipboard.writeText(msgFalha()).then(() => toast('Mensagem copiada. Cole no chat do cliente.'), () => toast('Não foi possível copiar.', true)); }
  function statusVivo() { const box = D.getElementById('eqx-sys'); if (!box) return; const sig = JSON.stringify(situacaoSistema()); if (box.dataset.sig === sig) return; const t = D.createElement('div'); t.innerHTML = statusHTML(); const n = t.firstElementChild; n.dataset.sig = sig; box.replaceWith(n); ligaStatus(n.parentNode || D); }

  /* ---------- nota de 1 a 5 no WhatsApp ---------- */
  const PESQ = 'Antes de encerrar, {nome}: de 1 a 5, que nota você dá para este atendimento? Responda só com o número (1 = ruim, 5 = ótimo).';
  const estrelas = (n) => '<span class="eqx-est" aria-label="Nota ' + n + ' de 5">' + [1, 2, 3, 4, 5].map((i) => svg(IC.estrela, 13).replace('fill="none"', i <= n ? 'fill="currentColor"' : 'fill="none"')).join('') + '</span>';
  async function gravaNota(c, n, como) {
    const agora = new Date().toISOString(), p = { ...(c.pesquisa || {}), nota: n, respondidaEm: agora, como };
    await waRef(c.id).set({ pesquisa: p }, { merge: true }); c.pesquisa = p;
    await waRef(c.id).collection('msgs').add({ de: 'sistema', t: `Nota do cliente: ${n} de 5${como === 'manual' ? ` (registrada por ${meuNome() || ok(emailEu)})` : ''}`, em: agora });
  }
  const feitasNota = new Set();
  function capturaNotas() {
    if (!pode('crm')) return;
    (WA.convs || []).forEach((c) => { const p = c.pesquisa; if (!p || p.nota || !p.pedidaEm || feitasNota.has(c.id)) return;
      if (c.ultimaDe !== 'cliente' || String(c.atualizadoEm || '') <= p.pedidaEm) return; const m = String(c.ultimaMsg || '').trim().match(/^([1-5])(?:\s*(?:estrelas?|de 5|\/5))?[\s.!]*$/i); if (!m) return;
      feitasNota.add(c.id); gravaNota(c, +m[1], 'cliente').catch(() => feitasNota.delete(c.id)); });
  }
  function pesquisaHTML(c) {
    const p = c.pesquisa || {};
    if (p.nota) return `<span class="eqx-pq">Nota do cliente ${estrelas(p.nota)}</span>`;
    if (p.pedidaEm) return `<span class="eqx-pq">Aguardando a nota do cliente · registrar: ${[1, 2, 3, 4, 5].map((n) => `<button type="button" class="eqx-nb" data-nota="${n}" aria-label="Registrar nota ${n}">${n}</button>`).join('')}</span>`;
    return (c.coluna || 'ia') === 'fim' ? '' : '<button type="button" class="btn ghost sm" data-pnota>Pedir nota de 1 a 5</button>';
  }
  function ligaPesquisa(box, c) {
    const pn = box.querySelector('[data-pnota]'); if (pn) pn.onclick = async () => { pn.disabled = true; try { if (await waEnviar(c, ok(() => crmTexto(PESQ, c)) || PESQ)) { const p = { pedidaEm: new Date().toISOString(), por: ok(emailEu), porNome: meuNome() }; await waRef(c.id).set({ pesquisa: p }, { merge: true }); c.pesquisa = p; refazPesquisa(box, c); toast('Pedido de nota enviado. Quando o cliente responder com um número, a nota entra sozinha.'); } else pn.disabled = false; } catch (e) { pn.disabled = false; toast(ok(() => crmErro(e)) || 'Não foi possível.', true); } };
    box.querySelectorAll('[data-nota]').forEach((b) => b.onclick = async () => { try { await gravaNota(c, +b.dataset.nota, 'manual'); refazPesquisa(box, c); toast('Nota registrada.'); } catch (e) { toast(ok(() => crmErro(e)) || 'Não foi possível.', true); } });
  }
  function refazPesquisa(box, c) { const w = box.querySelector('.eqx-pqw'); if (!w) return; w.innerHTML = pesquisaHTML(c); ligaPesquisa(w, c); }

  /* ---------- desempenho por atendente ---------- */
  function desempenho() {
    const d = new Date(), ini = new Date(d.getFullYear(), d.getMonth(), 1).toISOString(), fim = new Date(d.getFullYear(), d.getMonth() + 1, 1).toISOString();
    const noMes = (s) => !!s && s >= ini && s < fim, tr = ok(() => temposResposta(A.sup || [], ini, fim)) || {}, donoE = ok(() => DONO_EMAILS.map((x) => x.toLowerCase())) || [];
    const pessoas = [...Object.entries(A.membros || {}).filter(([, m]) => m && m.ativo !== false).map(([e, m]) => [e.toLowerCase(), m.nome || e]), ...donoE.map((e) => [e, (A.eqxDono && A.eqxDono.nome) || 'Proprietária'])];
    const de = (e) => {
      const t = tr[e] || [], conc = (A.sup || []).filter((x) => String(x.concluidoPor || '').toLowerCase() === e && noMes(x.concluidoEm)).length;
      const waF = (WA.convs || []).filter((c) => (c.coluna || 'ia') === 'fim' && c.resp && String(c.resp.email || '').toLowerCase() === e && noMes(c.finalizadoEm || c.atualizadoEm)).length;
      const ns = [...(A.sup || []).filter((x) => x.avaliacao && noMes(x.avaliacao.em) && [x.concluidoPor, x.atendenteEmail].map((y) => String(y || '').toLowerCase()).includes(e)).map((x) => +x.avaliacao.nota),
        ...(WA.convs || []).filter((c) => c.pesquisa && c.pesquisa.nota && noMes(c.pesquisa.respondidaEm) && [c.pesquisa.por, c.resp && c.resp.email].map((y) => String(y || '').toLowerCase()).includes(e)).map((c) => +c.pesquisa.nota)].filter((n) => n > 0);
      return { tm: t.length ? t.reduce((s, v) => s + v, 0) / t.length : null, nt: t.length, fech: conc + waF, conc, waF, nota: ns.length ? ns.reduce((s, v) => s + v, 0) / ns.length : null, nn: ns.length };
    };
    return { pessoas: pessoas.map(([e, n]) => ({ e, n, ...de(e) })), mes: d.toLocaleDateString('pt-BR', { month: 'long' }) };
  }
  function desempenhoHTML() {
    const { pessoas, mes } = desempenho(), eu = String(ok(emailEu) || '').toLowerCase(), dono = ok(() => A.papel === 'dono');
    const mf = (n) => n == null ? '—' : n < 60 ? Math.round(n) + ' min' : `${Math.floor(n / 60)} h ${String(Math.round(n % 60)).padStart(2, '0')}`;
    const ativos = pessoas.filter((p) => p.nt || p.fech || p.nn), med = (k) => { const l = ativos.map((p) => p[k]).filter((v) => v != null); return l.length ? l.reduce((s, v) => s + v, 0) / l.length : null; };
    const linha = (p, rot) => `<tr${p.e === eu ? ' class="eu"' : ''}><td><b>${esc(rot || p.n)}</b></td><td class="n${p.tm != null && p.tm > SLA ? ' bad' : ''}">${mf(p.tm)}</td><td class="n">${p.fech == null ? '—' : p.fech}</td><td class="n">${p.nota == null ? '—' : p.nota.toFixed(1).replace('.', ',') + ` <small>(${p.nn})</small>`}</td></tr>`;
    const minhas = pessoas.find((p) => p.e === eu) || { e: eu, n: meuNome() || 'Você', tm: null, fech: 0, nota: null, nn: 0 };
    const linhas = dono ? pessoas.slice().sort((a, b) => (b.fech || 0) - (a.fech || 0)).map((p) => linha(p)).join('') : linha(minhas, 'Você') + linha({ tm: med('tm'), fech: ativos.length ? Math.round(ativos.reduce((s, p) => s + p.fech, 0) / ativos.length) : null, nota: med('nota'), nn: ativos.reduce((s, p) => s + p.nn, 0) }, 'Média da equipe');
    return `<div class="eqx-ph"><div><h2>Desempenho em ${esc(mes)}</h2><p class="hint">${dono ? 'Cada atendente no mês.' : 'Seus números e a média da equipe no mês.'} Tempo de resposta do suporte; atendimentos fechados no suporte e no WhatsApp; nota dada pelos clientes.</p></div></div>
      <div class="tbl-wrap eqx-dsp"><table><thead><tr><th>${dono ? 'Atendente' : ''}</th><th class="n">Tempo de resposta</th><th class="n">Fechados</th><th class="n">Nota média</th></tr></thead><tbody>${linhas}</tbody></table></div>`;
  }

  /* ---------- base de respostas ---------- */
  const BASE_PADRAO = [
    ['Ponto não reconhece o rosto', 'ponto biometria rosto facial', 'Peça foto do erro. Confira se a licença está ativa. Oriente lugar claro, sem boné ou óculos escuros. Se continuar, refazer o cadastro do rosto em Equipe > Biometria facial.', 'Olá, {nome}! Para o ponto reconhecer melhor: fique num lugar bem iluminado, sem boné ou óculos escuros, com o rosto inteiro na tela. Se continuar, refaça o cadastro do rosto em Equipe > Biometria facial e me avise o resultado.'],
    ['Liberar o Portal do Colaborador', 'portal acesso funcionário senha', 'No RH: Equipe > Portal do colaborador > Liberar acesso no funcionário. A senha vai pelo WhatsApp dele.', 'Para liberar o Portal: no NEXUM RH, vá em Equipe > Portal do colaborador e clique em "Liberar acesso" no funcionário. Ele recebe a senha no WhatsApp e entra em https://rh.nexumdp.com.br/nexum_portal.html'],
    ['Esqueceu a senha', 'senha login entrar acesso', 'Na tela de entrada, "Esqueci a senha" manda o link para o e-mail. Se o e-mail não chega, pedir para olhar o spam.', 'Na tela de entrada, toque em "Esqueci minha senha" e informe o seu e-mail: o link para criar uma senha nova chega em alguns minutos. Se não aparecer, olhe a caixa de spam.'],
    ['Tela desatualizada ou travada', 'atualizar erro travou versão', 'Pedir Ctrl+Shift+R no computador ou fechar e abrir o app no celular.', 'Faça um teste: aperte Ctrl+Shift+R no computador (ou feche e abra o aplicativo no celular) para carregar a versão mais nova e tente de novo.'],
    ['Onde fica a nota fiscal', 'nota fiscal nfse boleto', 'Configurações > Plano > Notas fiscais, no sistema do RH. Se não estiver lá, transferir para o Financeiro.', 'A nota fiscal de cada pagamento fica no NEXUM RH, em Configurações > Plano > Notas fiscais. Se não encontrar, me avise que eu verifico com o financeiro.'],
    ['Sistema só para consulta (vencido)', 'vencido bloqueado somente leitura pagamento', 'Até o 5º dia após o vencimento funciona com aviso; do 6º ao 15º só consulta; depois bloqueia. Transferir para o Financeiro para o PIX.', 'O sistema está em modo de consulta porque a assinatura venceu. Assim que o pagamento for confirmado, tudo volta ao normal na hora. Vou te passar para o financeiro enviar o PIX.'],
    ['Cadastrar funcionários', 'funcionário cadastrar admissão planilha', 'Equipe > Novo funcionário, ou importar pela planilha modelo.', 'Para cadastrar: no NEXUM RH, vá em Equipe > Novo funcionário. Se forem muitos, use a importação pela planilha modelo, na mesma tela.'],
    ['Fechar a folha e mandar ao contador', 'folha contador holerite fechamento', 'Folha > Fechar o mês. O contador recebe os arquivos pelo acesso dele.', 'Para fechar a folha: vá em Folha, confira os valores e clique em "Fechar o mês". O contador recebe os arquivos pelo acesso dele, e os holerites aparecem no Portal de cada funcionário.'],
    ['Abrir vaga no Recrutamento', 'vaga recrutamento candidatos divulgar', 'Recrutamento > Vagas > Nova vaga. O link aparece em Divulgar.', 'Para abrir uma vaga: no Recrutamento, vá em Vagas > Nova vaga, preencha cargo, loja e requisitos e clique em "Publicar". O link de candidatura aparece no botão "Divulgar".'],
    ['Cliente quer cancelar', 'cancelar cancelamento desistir', 'Entender o motivo, oferecer ajuda ou treinamento. Se mantiver, avisar a proprietária pelo recado.', 'Entendo, {nome}. Antes de cancelar, posso entender o que não está funcionando para você? Muitas vezes resolvemos em uma conversa rápida ou com um treinamento.']
  ].map(([titulo, tags, passos, resposta], i) => ({ id: 'p' + i, titulo, tags, passos, resposta }));
  const BASE = { lista: null, foraAuto: false, on: false };
  function ouvirCrm() {
    if (BASE.on || !ok(() => FB.db) || !pode('crm')) return; BASE.on = true;
    const u = FB.db.doc('plataforma/crm').onSnapshot((s) => { const d = s.exists ? s.data() : {}; BASE.lista = Array.isArray(d.base) && d.base.length ? d.base : null; BASE.foraAuto = d.foraAuto === true; }, () => { });
    A.unsub.push(() => { u(); BASE.on = false; });
  }
  const artigos = () => BASE.lista || BASE_PADRAO;
  const buscaArt = (q) => { if (window.nxBuscaSentido) { const l = artigos().map((a) => ({ ...a, tags: Array.isArray(a.tags) ? a.tags.join(' ') : a.tags })); const r = window.nxBuscaSentido(q, l); return r.map((x) => artigos().find((y) => y.id === x.id) || x); } const n = norm(q).split(/\s+/).filter(Boolean); return artigos().filter((a) => n.every((w) => norm(`${a.titulo} ${a.tags} ${a.passos} ${a.resposta}`).includes(w))); }; // [22/12] busca por sentido (busca-sentido-22dez.js), com a busca antiga de reserva
  async function salvaBase(lista) { await FB.db.doc('plataforma/crm').set({ base: lista.slice(0, 200), baseEm: new Date().toISOString(), basePor: ok(emailEu) }, { merge: true }); BASE.lista = lista; }
  function editarArtigo(a, depois) {
    const novo = !a; a = a || { id: 'a' + Date.now().toString(36), titulo: '', tags: '', passos: '', resposta: '' };
    const m = modal(novo ? 'Novo artigo da base' : 'Editar artigo', `<div class="fld"><label for="ba-t">Problema</label><input class="inp" id="ba-t" maxlength="100" value="${esc(a.titulo)}" placeholder="Ex.: Ponto não reconhece o rosto"></div>
      <div class="fld"><label for="ba-g">Palavras para a busca</label><input class="inp" id="ba-g" maxlength="160" value="${esc(a.tags)}" placeholder="Ex.: ponto rosto biometria"></div>
      <div class="fld"><label for="ba-p">Como resolver (para a equipe)</label><textarea class="inp" id="ba-p" rows="4" maxlength="1200">${esc(a.passos)}</textarea></div>
      <div class="fld"><label for="ba-r">Resposta para o cliente</label><textarea class="inp" id="ba-r" rows="5" maxlength="1500" placeholder="Use {nome} para o nome do cliente">${esc(a.resposta)}</textarea></div>`,
      { foot: `${novo ? '' : '<button class="btn ghost" id="ba-x" style="color:var(--bad);margin-right:auto">Excluir</button>'}<button class="btn sec" data-close>Cancelar</button><button class="btn" id="ba-ok">Salvar</button>` });
    if (!m) return;
    m.querySelector('#ba-ok').onclick = async () => { const x = { id: a.id, titulo: m.querySelector('#ba-t').value.trim(), tags: m.querySelector('#ba-g').value.trim(), passos: m.querySelector('#ba-p').value.trim(), resposta: m.querySelector('#ba-r').value.trim() };
      if (x.titulo.length < 4 || x.resposta.length < 10) return toast('Escreva o problema e a resposta para o cliente.', true);
      const l = artigos().slice(), i = l.findIndex((y) => y.id === x.id); if (i > -1) l[i] = x; else l.unshift(x);
      try { await salvaBase(l); closeModal(); toast('Artigo salvo na base.'); if (depois) depois(); } catch (e) { toast(ok(() => crmErro(e)) || 'Não foi possível salvar.', true); } };
    const bx = m.querySelector('#ba-x'); if (bx) bx.onclick = async () => { if (!(await ok(() => nxConfirm('Excluir este artigo da base?')))) return; try { await salvaBase(artigos().filter((y) => y.id !== a.id)); closeModal(); toast('Artigo excluído.'); if (depois) depois(); } catch (e) { toast('Não foi possível excluir.', true); } };
  }
  function baseCentral(corpo) {
    const desenha = () => {
      const q = A.eqxBq || '', l = q ? buscaArt(q) : artigos(), ab = A.eqxBa || '';
      corpo.innerHTML = `<div class="eqx-kbh"><div class="eqx-mps">${svg(IC.busca, 16)}<input class="inp" id="eqx-bq2" placeholder="Buscar problema (ex.: rosto, senha, nota fiscal)" value="${esc(q)}" aria-label="Buscar na base de respostas"></div><button class="btn sec" id="eqx-bn2">Novo artigo</button></div>
        <p class="hint" style="margin:8px 0 10px">Artigos curtos de como resolver os problemas mais comuns. A mesma base aparece dentro do chat, no botão "Base de respostas".${BASE.lista ? '' : ' Estes são os artigos iniciais: edite ou acrescente os seus.'}</p>
        <ul class="eqx-kbl">${l.length ? l.map((a) => `<li class="${a.id === ab ? 'ab' : ''}"><button type="button" class="eqx-kbt" data-ba="${esc(a.id)}" aria-expanded="${a.id === ab}"><b>${esc(a.titulo)}</b><span>${esc(a.tags || '')}</span>${svg(IC.seta, 16)}</button>${a.id === ab ? `<div class="eqx-kbc"><div class="eqx-h4">Como resolver</div><p>${esc(a.passos || '—')}</p><div class="eqx-h4">Resposta para o cliente</div><div class="eqx-mpt">${esc(a.resposta)}</div><div class="eqx-mpa"><button type="button" class="btn sec sm" data-bc="${esc(a.id)}">${svg(IC.copiar, 15)}Copiar resposta</button><button type="button" class="btn ghost sm" data-be="${esc(a.id)}">Editar</button></div></div>` : ''}</li>`).join('') : `<li class="eqx-vz sm"><b>Nada na base sobre "${esc(q)}"</b><span>Escreva o artigo agora: a próxima pessoa já encontra.</span></li>`}</ul>`;
      const qi = corpo.querySelector('#eqx-bq2'); let tq; qi.oninput = () => { clearTimeout(tq); tq = setTimeout(() => { A.eqxBq = qi.value; const p = qi.selectionStart; desenha(); const n = corpo.querySelector('#eqx-bq2'); n.focus(); n.setSelectionRange(p, p); }, 200); };
      corpo.querySelector('#eqx-bn2').onclick = () => editarArtigo(null, desenha);
      corpo.querySelectorAll('[data-ba]').forEach((b) => b.onclick = () => { A.eqxBa = A.eqxBa === b.dataset.ba ? '' : b.dataset.ba; desenha(); });
      corpo.querySelectorAll('[data-bc]').forEach((b) => b.onclick = () => { const a = artigos().find((y) => y.id === b.dataset.bc); navigator.clipboard.writeText(eqTxt(a.resposta, primeiro(A.eqCli || ''))).then(() => toast('Resposta copiada.')); });
      corpo.querySelectorAll('[data-be]').forEach((b) => b.onclick = () => editarArtigo(artigos().find((y) => y.id === b.dataset.be), desenha));
    };
    desenha();
  }
  /* dentro do chat: botão e painel de busca */
  function baseNoChat(conv, ta, nomeCli) {
    if (!ta || conv.querySelector('.eqx-kbb')) return;
    const bt = D.createElement('button'); bt.type = 'button'; bt.className = 'btn sec sm eqx-kbb'; bt.innerHTML = svg('<path d="M4 5a2 2 0 0 1 2-2h12v18H6a2 2 0 0 1-2-2z"/><path d="M8 7h6M8 11h6"/>', 15) + 'Base de respostas';
    const pn = D.createElement('div'); pn.className = 'eqx-kbp'; pn.hidden = true;
    const linha = ta.closest('.row') || ta; linha.before(pn);
    const lugar = conv.querySelector('#wc-hor') || conv.querySelector('#sc-rp'); if (lugar && lugar.id === 'sc-rp') lugar.after(bt); else if (lugar) lugar.after(bt); else pn.before(bt);
    const desenha = (q) => { const l = (q ? buscaArt(q) : artigos()).slice(0, 6);
      pn.querySelector('ul').innerHTML = l.length ? l.map((a) => `<li><div><b>${esc(a.titulo)}</b><span>${esc(String(a.passos || '').slice(0, 110))}</span></div><button type="button" class="btn sm" data-bu="${esc(a.id)}">Usar resposta</button></li>`).join('') : `<li class="eqx-vz sm"><b>Nada encontrado</b><span>Tente outra palavra. Artigos novos entram pela Minha central.</span></li>`;
      pn.querySelectorAll('[data-bu]').forEach((b) => b.onclick = () => { const a = artigos().find((y) => y.id === b.dataset.bu); const t = String(a.resposta).replace(/\{nome\}/g, primeiro(nomeCli) || 'tudo bem').replace(/,?\s*tudo bem!/, '!'); ta.value = (ta.value.trim() ? ta.value.trim() + '\n\n' : '') + t; ta.focus(); pn.hidden = true; toast('Resposta colocada no campo: revise antes de enviar.'); }); };
    pn.innerHTML = `<div class="eqx-mps">${svg(IC.busca, 15)}<input class="inp" placeholder="Buscar na base (ex.: rosto, senha)" aria-label="Buscar na base de respostas"></div><ul></ul>`;
    const inp = pn.querySelector('input'); inp.oninput = () => desenha(inp.value);
    bt.onclick = () => { pn.hidden = !pn.hidden; if (!pn.hidden) { desenha(inp.value); inp.focus(); } };
  }

  /* ---------- fora do horário: resposta automática (WhatsApp oficial) ---------- */
  const respondendoFora = new Set();
  function foraAutomatico() {
    if (!BASE.foraAuto || !ok(waApiOn) || noHorario(new Date())) return;
    (WA.convs || []).forEach(async (c) => {
      if (respondendoFora.has(c.id) || c.ultimaDe !== 'cliente' || (c.coluna || 'ia') === 'fim' || !ok(() => waVisivel(c)) || noHorario(c.atualizadoEm)) return;
      if (c.foraRespEm && c.foraRespEm >= c.atualizadoEm.slice(0, 10)) return; respondendoFora.add(c.id);
      try {
        const ganhou = await FB.db.runTransaction(async (tx) => { const s = await tx.get(waRef(c.id)), d = s.data() || {}; if (d.foraRespEm && d.foraRespEm >= String(d.atualizadoEm || '').slice(0, 10)) return false; tx.update(waRef(c.id), { foraRespEm: new Date().toISOString() }); return true; });
        if (ganhou) { const cfg = await ok(crmCfg); await waEnviar(c, ok(() => waTxt(cfg.robo.foraHorario, c)) || 'Nosso atendimento humano está fechado agora. Sua mensagem já está na fila e respondemos assim que abrirmos.'); }
      } catch (e) { /* outra pessoa respondeu */ }
    });
  }
  function abrirForaHorario() {
    const api = ok(waApiOn), txt = ok(() => waTxt(CRM.cfg.robo.foraHorario, {})) || '';
    const m = modal('Fora do horário', `<p style="margin-top:0">Atendimento humano: <b>${esc(ok(() => CRM_HORARIO) || '')}</b>. Quem escreve fora desse horário entra na fila "Fora do horário" e o prazo de resposta só começa a contar na abertura.</p>
      <label class="eqx-sw"><input type="checkbox" id="fh-on" ${BASE.foraAuto ? 'checked' : ''}><span></span><b>Responder sozinho quem escrever fora do horário</b></label>
      <p class="hint">${api ? 'Com o WhatsApp oficial conectado, o painel manda a mensagem abaixo uma vez por conversa, enquanto alguém da equipe estiver com o painel aberto.' : 'O WhatsApp oficial não está conectado, então o painel não consegue mandar sozinho. Use a mensagem de ausência do WhatsApp Business: o passo a passo está em "Configurar o WhatsApp Business".'} Para responder mesmo com o painel fechado, deixe também a mensagem de ausência ligada no WhatsApp Business.</p>
      <div class="eqx-h4">Mensagem que vai para o cliente</div><div class="eqx-mpt">${esc(txt)}</div><p class="hint">Para mudar o texto, use "Robô e mensagens".</p>`,
      { foot: '<button class="btn sec" data-close>Fechar</button><button class="btn" id="fh-ok">Salvar</button>' });
    if (!m) return;
    m.querySelector('#fh-ok').onclick = async () => { const v = m.querySelector('#fh-on').checked; try { await FB.db.doc('plataforma/crm').set({ foraAuto: v }, { merge: true }); BASE.foraAuto = v; closeModal(); toast(v ? 'Resposta fora do horário ligada.' : 'Resposta fora do horário desligada.'); desenhaLista(); const b = D.getElementById('eqx-fhb'); if (b) b.outerHTML = foraBtn(); ligaForaBtn(); } catch (e) { toast(ok(() => crmErro(e)) || 'Não foi possível salvar.', true); } };
  }
  const foraBtn = () => `<button type="button" class="btn ghost sm" id="eqx-fhb">${svg(IC.relogio, 15)}Fora do horário: ${BASE.foraAuto ? 'resposta ligada' : 'resposta desligada'}</button>`;
  function ligaForaBtn() { const b = D.getElementById('eqx-fhb'); if (b) b.onclick = abrirForaHorario; }

  /* ---------- Sugestões dos clientes em quadro ---------- */
  const SUGC = [['nova', 'Nova'], ['analise', 'Em análise'], ['planejada', 'Planejada'], ['feita', 'Feita']];
  async function sugestoesNova(el) {
    el.innerHTML = `<div class="eqx-sk">${'<div class="eqx-skl"></div>'.repeat(3)}</div>`;
    let l = []; try { l = (await FB.db.collection('sugestoes').get()).docs.map((d) => ({ id: d.id, ...d.data() })); } catch (e) { el.innerHTML = `<div class="panel eqx-vz">${svg(IC.alerta, 26)}<b>Não foi possível ler as sugestões</b><span>${esc(e.code || e.message)}. Confira a internet e tente de novo.</span><button class="btn sec sm" id="sg-re">Tentar de novo</button></div>`; el.querySelector('#sg-re').onclick = () => sugestoesNova(el); return; }
    if (A.view !== 'sug') return;
    const nomeT = (id) => ((A.tenants || []).find((t) => t.id === id) || {}).nome || id, conv = 'Tem alguma ideia para deixar o NEXUM RH melhor? No sistema, abra o menu Sugestões e conte para a gente. As outras empresas também votam, e quando a ideia entrar no sistema você recebe um aviso.';
    const card = (x) => `<button type="button" class="eqx-sgc" data-sg="${esc(x.id)}"><span class="eqx-sgv">${svg('<path d="m6 15 6-6 6 6"/>', 14)}${(x.votos || []).length}</span><b>${esc(x.titulo)}</b><span>${esc(x.empresa || nomeT(x.tid))} · ${x.criadoEm ? new Date(x.criadoEm).toLocaleDateString('pt-BR') : ''}</span>${x.resposta ? `<small>Resposta: ${esc(String(x.resposta).slice(0, 80))}</small>` : ''}${x.oculta ? '<small>Oculta para os clientes</small>' : ''}</button>`;
    const porV = (a, b) => (b.votos || []).length - (a.votos || []).length || String(b.criadoEm || '').localeCompare(String(a.criadoEm || ''));
    const rec = l.filter((x) => x.status === 'recusada');
    el.innerHTML = `<section class="panel"><div class="eqx-ph"><div><h2>Sugestões dos clientes</h2><p class="hint">Os clientes sugerem melhorias e votam (um voto por empresa). Quando você marca como Feita, as empresas que votaram recebem um aviso ao entrar.</p></div><button class="btn sec sm" id="sg-cv">${svg(IC.copiar, 15)}Copiar convite para os clientes</button></div>
      ${l.length ? `<div class="eqx-sgb">${SUGC.map(([k, n]) => { const c = l.filter((x) => (x.status || 'nova') === k).sort(porV); return `<div class="eqx-sgk"><div class="eqx-sgh"><b>${n}</b><i>${c.length}</i></div>${c.map(card).join('') || `<p class="eqx-sge">${k === 'nova' ? 'Nenhuma sugestão nova para responder.' : k === 'feita' ? 'As sugestões que entram no sistema aparecem aqui.' : 'Nada aqui por enquanto.'}</p>`}</div>`; }).join('')}</div>
        ${rec.length ? `<details class="eqx-sgr"><summary>Não serão feitas (${rec.length})</summary><div>${rec.sort(porV).map(card).join('')}</div></details>` : ''}`
        : `<div class="eqx-vz">${svg('<path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z"/>', 30)}<b>Nenhuma sugestão ainda</b><span>Quando um cliente sugerir uma melhoria no sistema do RH, ela aparece aqui para você responder. Mande o convite para os clientes começarem a participar.</span><button class="btn sm" id="sg-cv2">Copiar convite para os clientes</button></div>`}</section>`;
    const cp = () => navigator.clipboard.writeText(conv).then(() => toast('Convite copiado. Cole no WhatsApp dos clientes.'));
    el.querySelectorAll('#sg-cv,#sg-cv2').forEach((b) => b.onclick = cp);
    el.querySelectorAll('[data-sg]').forEach((b) => b.onclick = () => { const x = l.find((y) => y.id === b.dataset.sg); if (x) responderSug(x, () => sugestoesNova(el)); });
  }
  function responderSug(x, depois) {
    const ST = ok(() => SUG_ST) || {}, dono = ok(() => A.papel === 'dono');
    const m = modal('Responder sugestão', `<p style="margin-top:0"><b>${esc(x.titulo)}</b></p>${x.texto ? `<p class="eqx-mpt" style="margin-top:0">${esc(x.texto)}</p>` : ''}<p class="hint">${(x.votos || []).length} empresa(s) votaram${x.autor ? ` · sugerida por ${esc(x.autor)}` : ''}.</p>
      <div class="grid"><div class="fld"><label for="se-s">Situação</label><select class="inp" id="se-s">${Object.entries(ST).map(([k, v]) => `<option value="${k}" ${k === x.status ? 'selected' : ''}>${esc(v[1])}</option>`).join('')}</select></div><div class="fld"><label for="se-t">Título (pode corrigir)</label><input class="inp" id="se-t" maxlength="120" value="${esc(x.titulo)}"></div></div>
      <div class="fld"><label for="se-r">Resposta para os clientes</label><textarea class="inp" id="se-r" maxlength="600" placeholder="Ex.: Boa ideia! Entra na próxima atualização.">${esc(x.resposta || '')}</textarea></div>
      <label class="row" style="gap:8px"><input type="checkbox" id="se-o" ${x.oculta ? 'checked' : ''}> Ocultar dos clientes (duplicada ou fora do assunto)</label>
      ${dono ? '<label class="row" style="gap:8px;margin-top:6px" id="se-nw"><input type="checkbox" id="se-n"> Publicar também em Novidades do sistema do RH</label>' : ''}`,
      { foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="se-ok">Salvar</button>' });
    if (!m) return; const nw = m.querySelector('#se-nw'), sel = m.querySelector('#se-s'); const vnw = () => { if (nw) nw.hidden = sel.value !== 'feita' || x.status === 'feita'; }; sel.onchange = vnw; vnw();
    m.querySelector('#se-ok').onclick = async () => { const st = sel.value, d = { status: st, titulo: m.querySelector('#se-t').value.trim().slice(0, 120) || x.titulo, resposta: m.querySelector('#se-r').value.trim().slice(0, 600), oculta: m.querySelector('#se-o').checked, respondidaEm: new Date().toISOString(), ...(st === 'feita' && x.status !== 'feita' ? { feitaEm: new Date().toISOString() } : {}) };
      try { await FB.db.doc(`sugestoes/${x.id}`).update(d);
        if (nw && !nw.hidden && m.querySelector('#se-n').checked) await FB.db.collection('novidades').add({ titulo: d.titulo, texto: d.resposta || 'Sugestão dos clientes que já está no sistema.', tag: 'melhoria', sistemas: ['rh'], publicado: true, em: new Date().toISOString(), atualizadoEm: new Date().toISOString() });
        closeModal(); toast(st === 'feita' && x.status !== 'feita' ? `Marcada como feita. ${(x.votos || []).length} empresa(s) serão avisadas.` : 'Sugestão atualizada.'); if (depois) depois(); } catch (e) { toast('Não foi possível salvar: ' + (e.code || e.message), true); } };
  }

  /* ---------- Treinamento: links compactos, barra coerente, lembrete em lote ---------- */
  function linksCompactos() {
    const L = ok(() => TREIN_LINKS) || [], q = norm(A.eqxTlq || '');
    const vis = L.map((l, k) => ({ l, k })).filter(({ l }) => !q || norm(`${l[1]} ${l[2]}`).includes(q));
    return `<details class="tl-box eqx-tl"${A.treinLinksAberto === false ? '' : ' open'}><summary><b>Links prontos de treinamento</b><span class="hint">Abre direto nas aulas, sem cadastro. Escolha o público e toque em Compartilhar.</span></summary>
      <div class="eqx-mps" style="margin:10px 0 6px">${svg(IC.busca, 15)}<input class="inp" id="eqx-tlq" placeholder="Buscar por público (ex.: RH, colaborador, candidato)" value="${esc(A.eqxTlq || '')}" aria-label="Buscar link de treinamento"></div>
      <ul class="eqx-tll">${vis.map(({ l, k }) => `<li><span class="tl-ic">${ok(() => ic(l[3])) || ''}</span><div><b>${esc(l[1])}</b><span>${esc(l[2])}</span></div><button type="button" class="btn sec sm" data-tls="${k}">Compartilhar</button></li>`).join('') || '<li class="hint">Nenhum link para essa busca.</li>'}</ul></details>`;
  }
  function compartilharLink(k) {
    const l = (ok(() => TREIN_LINKS) || [])[k]; if (!l) return; const u = ok(() => treinUrl(l[0])) || '', txt = `${l[1]} da NEXUM, em vídeo com narração: ${u}`;
    const m = modal(`Compartilhar: ${l[1]}`, `<p class="hint" style="margin-top:0">${esc(l[2])}</p><div class="eqx-mpt">${esc(u)}</div><div class="eqx-mg"><button type="button" class="eqx-mi" id="tls-c">${svg(IC.copiar)}<span>Copiar link</span></button><a class="eqx-mi" id="tls-w" href="https://wa.me/?text=${encodeURIComponent(txt)}" target="_blank" rel="noopener">${svg(IC.wa)}<span>Mandar no WhatsApp</span></a><a class="eqx-mi" href="${esc(u)}" target="_blank" rel="noopener">${svg(IC.seta)}<span>Abrir as aulas</span></a></div>`, { size: 'sm', foot: '<button class="btn sec" data-close>Fechar</button>' });
    if (m) m.querySelector('#tls-c').onclick = () => navigator.clipboard.writeText(u).then(() => { closeModal(); toast('Link copiado.'); });
  }
  function ajustaTreinamento(el) {
    el.querySelectorAll('li').forEach((li) => { const ok2 = li.querySelector('.pill.ok'), bar = li.querySelector('.tr-bar i'); if (ok2 && bar && /Assistiu tudo/.test(ok2.textContent)) { bar.style.width = '100%'; bar.style.background = '#16A34A'; } });
    const lista = el.querySelector('.panel .list'); if (lista && !el.querySelector('.eqx-trl')) lista.insertAdjacentHTML('beforebegin', `<p class="hint eqx-trl"><span class="eqx-lg ok"></span>Assistiu tudo (barra cheia, mesmo se depois entraram aulas novas) <span class="eqx-lg and"></span>Parou no meio <span class="eqx-lg nao"></span>Não começou. A barra mostra as aulas da pessoa da empresa que mais avançou.</p>`);
    const pend = [...el.querySelectorAll('.panel .list > li')].filter((li) => li.querySelector('a[href^="https://wa.me/"]'));
    const at = el.querySelector('#tr-at'); if (at && pend.length && !el.querySelector('#eqx-lote')) { at.insertAdjacentHTML('afterend', `<button class="btn sm" id="eqx-lote">Lembrar em lote (${pend.length})</button>`);
      el.querySelector('#eqx-lote').onclick = () => { const it = pend.map((li) => ({ nome: (li.querySelector('.t b') || {}).textContent || '', st: (li.querySelector('.pill') || {}).textContent || '', href: li.querySelector('a[href^="https://wa.me/"]').href }));
        const m = modal(`Lembrar ${it.length} empresas`, `<p class="hint" style="margin-top:0">Cada botão abre o WhatsApp com a mensagem pronta para a empresa. Vá marcando: os já abertos ficam verdes.</p><ul class="eqx-lt">${it.map((x, i) => `<li><div><b>${esc(x.nome)}</b><span>${esc(x.st)}</span></div><a class="btn sm" data-lt="${i}" href="${esc(x.href)}" target="_blank" rel="noopener">Abrir WhatsApp</a></li>`).join('')}</ul>`, { foot: '<button class="btn" data-close>Pronto</button>' });
        if (m) m.querySelectorAll('[data-lt]').forEach((a) => a.addEventListener('click', () => { a.classList.add('sec'); a.textContent = 'Aberto'; })); }; }
    const q = el.querySelector('#eqx-tlq'); if (q) { let tq; q.oninput = () => { clearTimeout(tq); tq = setTimeout(() => { A.eqxTlq = q.value; const box = el.querySelector('.eqx-tl'); if (box) { const t = D.createElement('div'); t.innerHTML = linksCompactos(); box.replaceWith(t.firstElementChild); ajustaTreinamento(el); const n = el.querySelector('#eqx-tlq'); n.focus(); n.setSelectionRange(n.value.length, n.value.length); } }, 200); }; }
    el.querySelectorAll('[data-tls]').forEach((b) => b.onclick = () => compartilharLink(+b.dataset.tls));
    const d = el.querySelector('.eqx-tl'); if (d) d.ontoggle = () => { A.treinLinksAberto = d.open; };
  }
  async function treinoCancelNovo(el) {
    if (!el || el.querySelector('#tc-p') || !A.treinCache) return;
    let saude = {}, canc = []; try { const s = await FB.db.doc('plataforma/saude').get(); saude = s.exists ? s.data() : {}; } catch (e) { /* segue */ }
    try { canc = (await FB.db.collection('cancelamentos').get()).docs.map((d) => d.data()); } catch (e) { /* segue */ }
    const esfr = new Set((saude.esfriando || []).map((x) => x.tid || x.id || x)), pediu = new Set(canc.map((c) => c.tid || c.id)), hj = iso(hoje());
    const motivo = (t) => pediu.has(t.id) ? 'pediu cancelamento' : esfr.has(t.id) ? 'uso caindo' : t.bloqueado ? 'bloqueada' : (!t.trial && t.expira < hj) ? 'vencida' : '';
    const todas = (A.tenants || []), ts = todas.filter((t) => !t.trial || t.expira < hj), fora = todas.length - ts.length, mm = A.treinCache.m;
    const grupo = (t) => { const d = mm[t.id] || {}; return d.concluido || d.concluidoEm ? 'ok' : (d.feitas || 0) > 0 ? 'and' : 'nao'; };
    const G = [['ok', 'Assistiram tudo', '#16A34A'], ['and', 'Pararam no meio', '#D97706'], ['nao', 'Não começaram', '#DC2626']].map(([k, n, c]) => { const l = ts.filter((t) => grupo(t) === k), r = l.filter(motivo); return { k, n, c, tot: l.length, r, pct: l.length ? Math.round(r.length / l.length * 100) : 0 }; });
    const risco = G.flatMap((g) => g.r.map((t) => ({ t, g }))).filter((x) => x.g.k !== 'ok');
    const sec = D.createElement('section'); sec.className = 'panel'; sec.id = 'tc-p';
    sec.innerHTML = `<div class="eqx-ph"><div><h2>Treinamento x cancelamento</h2><p class="hint">Empresas que já passaram do teste (${ts.length}), em risco quando pediram cancelamento, o uso está caindo, venceram ou foram bloqueadas.${fora ? ` ${fora} em teste ficaram de fora da comparação.` : ''}</p></div></div>
      <div class="eqx-tcg">${G.map((g) => `<div class="eqx-tcb"><span>${esc(g.n)}</span><div class="eqx-tcr"><i style="width:${g.pct}%;background:${g.c}"></i></div><b>${g.pct}% em risco</b><small>${g.r.length} de ${g.tot} empresa${g.tot === 1 ? '' : 's'}</small></div>`).join('')}</div>
      ${ts.length < 10 ? `<p class="hint">Amostra pequena (${ts.length} empresas): use como pista, não como conclusão.</p>` : G[0].tot && G[2].tot && G[2].pct > G[0].pct ? `<p><b>Quem não começa o treinamento tem mais risco de cancelar.</b> Lembre quem não começou.</p>` : ''}
      ${risco.length ? `<div class="eqx-h4">Em risco sem ter terminado o treinamento (${risco.length})</div><ul class="eqx-lt">${risco.slice(0, 12).map(({ t, g }) => `<li><div><b>${esc(t.nome)}</b><span>${esc(g.n)} · ${esc(motivo(t))}</span></div><button class="btn ghost sm" data-tcw="${esc(t.id)}">WhatsApp</button><button class="btn ghost sm" data-tcd="${esc(t.id)}">Ficha</button></li>`).join('')}</ul>` : ''}`;
    el.appendChild(sec);
    sec.querySelectorAll('[data-tcw]').forEach((b) => b.onclick = () => cobrar((A.tenants || []).find((t) => t.id === b.dataset.tcw)));
    sec.querySelectorAll('[data-tcd]').forEach((b) => b.onclick = () => detalhes((A.tenants || []).find((t) => t.id === b.dataset.tcd)));
  }

  /* ---------- Reuniões: situação das passadas, menu único e calendário ---------- */
  function ajustaReunioes(el) {
    const L = A.reun || [], agora = Date.now();
    el.querySelectorAll('[data-rvr]').forEach((b) => { const r = L.find((x) => x.id === b.dataset.rvr), li = b.closest('li'); if (!r || !li || li.dataset.eqx) return; li.dataset.eqx = 1;
      const fimR = new Date(r.quando).getTime() + (r.duracao || 60) * 6e4, passou = fimR < agora && r.status === 'agendada', acs = b.parentElement;
      const pill = li.querySelector('.pill'); if (pill) { if (passou) { pill.className = 'pill warn'; pill.textContent = 'Já passou: registre como foi'; } else if (r.status === 'encerrada') { pill.className = 'pill ' + (r.resultado === 'sem_presenca' ? 'bad' : 'ok'); pill.textContent = r.resultado === 'sem_presenca' ? 'Sem presença' : 'Realizada'; } }
      if (passou) acs.querySelectorAll('[data-rap],[data-red],[data-rwa],[data-rcp]').forEach((x) => x.remove());
      const btns = [...acs.children]; if (!btns.length) return;
      const menu = D.createElement('details'); menu.className = 'eqx-am'; menu.innerHTML = `<summary class="btn sec sm">Ações ${svg('<path d="m6 9 6 6 6-6"/>', 14)}</summary><div class="eqx-amd"></div>`;
      const box = menu.querySelector('.eqx-amd'); btns.forEach((x) => { x.classList.remove('sm'); box.appendChild(x); });
      if (passou) box.insertAdjacentHTML('afterbegin', `<button type="button" class="btn" data-rres="realizada">Marcar como realizada</button><button type="button" class="btn ghost" data-rres="sem_presenca">Ninguém compareceu</button><button type="button" class="btn ghost" data-rres="cancelada">Foi cancelada</button>`);
      box.querySelectorAll('[data-rres]').forEach((x) => x.onclick = async () => { const v = x.dataset.rres; try { await FB.db.doc(`reunioesTreino/${r.id}`).update({ status: v === 'cancelada' ? 'cancelada' : 'encerrada', resultado: v, registradoEm: new Date().toISOString(), registradoPor: ok(emailEu) }); toast('Reunião atualizada.'); go('reun'); } catch (e) { toast('Não foi possível salvar: ' + (e.code || e.message), true); } });
      const ap = btns.find((x) => x.matches('[data-rap]')); acs.innerHTML = ''; if (ap) { ap.classList.add('sm'); acs.appendChild(ap); } acs.appendChild(menu);
      menu.addEventListener('toggle', () => { if (menu.open) el.querySelectorAll('.eqx-am[open]').forEach((o) => { if (o !== menu) o.open = false; }); });
    });
    const p1 = el.querySelector('.panel'); if (!p1 || el.querySelector('.eqx-cal')) return;
    const hj = new Date(), ini = new Date(hj.getFullYear(), hj.getMonth(), 1), dias = new Date(hj.getFullYear(), hj.getMonth() + 1, 0).getDate(), off = ini.getDay();
    const porDia = {}; L.forEach((r) => { const d = new Date(r.quando); if (d.getMonth() === hj.getMonth() && d.getFullYear() === hj.getFullYear()) (porDia[d.getDate()] = porDia[d.getDate()] || []).push(r); });
    const cal = `<div class="eqx-cal"><div class="eqx-calh">${esc(hj.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' }))}</div><div class="eqx-calg">${['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map((x) => `<span class="eqx-cdw">${x}</span>`).join('')}${'<span></span>'.repeat(off)}${Array.from({ length: dias }, (_, i) => i + 1).map((d) => { const rs = porDia[d] || []; return `<span class="eqx-cd${d === hj.getDate() ? ' hj' : ''}${rs.length ? ' tem' : ''}" title="${esc(rs.map((r) => `${new Date(r.quando).toLocaleTimeString('pt-BR').slice(0, 5)} ${r.titulo}`).join('\n'))}">${d}${rs.length ? `<i>${rs.length}</i>` : ''}</span>`; }).join('')}</div></div>`;
    const hint = p1.querySelector('p.hint'); if (hint) hint.insertAdjacentHTML('afterend', cal);
  }

  /* ---------------- ligações com as telas ---------------- */
  if (typeof vCentral === 'function') { const _vc = vCentral; vCentral = async function (el) { if (on() && !A.carregado && el && !el.innerHTML) el.innerHTML = `<div class="eqx-sk">${'<div class="eqx-skl"></div>'.repeat(4)}</div>`; const r = await _vc.apply(this, arguments); try { if (on()) { el.querySelectorAll('.eqx-sk').forEach((x) => x.remove()); centralNova(el); } } catch (e) { console.warn(e); } return r; }; }
  if (typeof vCrm === 'function') { const _vcrm = vCrm; vCrm = async function (el) {
    if (on() && (A.eqxWa || LS.get('nx:eqWa', 'caixa')) !== 'quadro') { A.eqxWa = 'caixa'; return caixaEntrada(el); }
    const r = await _vcrm.apply(this, arguments);
    try { if (on() && !el.querySelector('.eqx-seg')) { const p = el.querySelector('.panel .row'); if (p) { p.insertAdjacentHTML('afterbegin', `<div class="eqx-seg" role="group" aria-label="Forma de ver" style="width:100%"><button type="button" data-wmodo="caixa" aria-pressed="false">${svg(IC.lista, 16)}Caixa de entrada</button><button type="button" class="on" aria-pressed="true">${svg(IC.quadro, 16)}Quadro</button></div>`); el.querySelector('[data-wmodo]').onclick = () => { A.eqxWa = 'caixa'; LS.set('nx:eqWa', 'caixa'); go('crm'); }; } } } catch (e) { console.warn(e); }
    return r; }; }
  if (typeof vEmpresas === 'function') { const _ve = vEmpresas; vEmpresas = function (el) { if (on() && ok(papelAtual) !== 'dono' && !(A.erro && !(A.tenants || []).length)) return empresasNova(el); return _ve.apply(this, arguments); }; }
  if (typeof vSugAdm === 'function') { const _vs = vSugAdm; vSugAdm = function (el) { if (on()) return sugestoesNova(el); return _vs.apply(this, arguments); }; }
  if (typeof treinLinksHtml === 'function') { const _tl = treinLinksHtml; treinLinksHtml = function () { return on() ? linksCompactos() : _tl.apply(this, arguments); }; }
  if (typeof painelTreinoCancel === 'function') { const _ptc = painelTreinoCancel; painelTreinoCancel = function (el) { return on() ? treinoCancelNovo(el) : _ptc.apply(this, arguments); }; }
  if (typeof vTrein === 'function') { const _vt = vTrein; vTrein = async function (el) { const r = await _vt.apply(this, arguments); try { if (on()) ajustaTreinamento(el); } catch (e) { console.warn(e); } return r; }; }
  if (typeof vReun === 'function') { const _vr = vReun; vReun = async function (el) { const r = await _vr.apply(this, arguments); try { if (on()) ajustaReunioes(el); } catch (e) { console.warn(e); } return r; }; }
  if (typeof vStat === 'function') { const _vst = vStat; vStat = async function (el) { const r = await _vst.apply(this, arguments); try { if (on() && el && !el.querySelector('#eqx-sys')) { el.insertAdjacentHTML('afterbegin', statusHTML()); ligaStatus(el); } } catch (e) { console.warn(e); } return r; }; }
  if (typeof renderApp === 'function') { const _ra = renderApp; renderApp = function () { const r = _ra.apply(this, arguments); try { moldura(); } catch (e) { console.warn(e); } return r; }; }
  if (typeof go === 'function') { const _go = go; go = function (v) { const r = _go.apply(this, arguments); try { if (on()) { dock(); bottomNav(); const c = D.querySelector('.content'); if (c) c.classList.toggle('eqx-full', A.view === 'crm' && A.eqxWa !== 'quadro'); } } catch (e) { console.warn(e); } return r; }; }
  /* a lista do WhatsApp continua viva com a conversa aberta */
  setInterval(() => { try { if (!on()) return; ouvirStatus(); ouvirCrm(); capturaNotas(); foraAutomatico(); statusVivo(); moldura(); slaVivo(); X.tick.forEach((f) => ok(f)); const ul = D.getElementById('eqx-wl'); if (ul && A.view === 'crm' && ul.dataset.sig !== assinatura()) desenhaLista(); } catch (e) { /* segue */ } }, 1500);
  setTimeout(() => { try { if (on()) { moldura(); if (A.view === 'central' || A.view === 'crm' || A.view === 'empresas') go(A.view, true); } } catch (e) { /* segue */ } }, 0);

  Object.assign(X, { svg, IC, ok, on, pode, LS, minDe, tempo, iniciais, tel, primeiro, norm, meuNome, desempenho, empresaDaConv, fichaEmpresa, abrirConv, atualizaTopo, situacaoSistema, SLA, D });
  if (X.pronto) ok(X.pronto);

  /* ---------------- estilo ---------------- */
  const st = D.createElement('style'); st.id = 'eqx-css';
  st.textContent = `
html[data-eqx]:not([data-theme="dark"]) body.eqx{--bg:#F4F5F9;--ink:#0A1733;--ink2:#13244D;--ink3:#1B3366;--pri:#1A5CFF;--pri-d:#0B47D6;--pri-s:#E8F0FF;--line:#E3E6EF;--line2:#EEF0F5}
html[data-theme="dark"] body.eqx{--pri:#4F82FF;--pri-d:#8FB4FF;color-scheme:dark}
body.eqx .content{scroll-behavior:smooth}
body.eqx #sup-alerta{display:none!important}
body.eqx .top{gap:10px;min-height:64px}
body.eqx .top h1{font-size:19px;white-space:nowrap}
.eqx-bus{display:flex;align-items:center;gap:10px;flex:1;max-width:420px;margin-left:18px;height:40px;padding:0 12px;border:1px solid var(--line);border-radius:10px;background:var(--bg);color:var(--mut);cursor:pointer;font-size:14px;text-align:left}
.eqx-bus span{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.eqx-bus:hover{border-color:var(--pri);color:var(--txt)}
kbd{font:600 11px/1 var(--f);padding:4px 6px;border-radius:6px;border:1px solid var(--line);background:var(--card);color:var(--mut);white-space:nowrap}
.eqx-ib{position:relative;width:40px;height:40px;display:inline-grid;place-items:center;border:1px solid transparent;border-radius:10px;background:none;color:var(--mut);cursor:pointer;flex:none}
.eqx-ib:hover{background:var(--hover);color:var(--txt)}
.eqx-ib i{position:absolute;top:3px;right:2px;min-width:18px;height:18px;padding:0 5px;border-radius:99px;background:#E11D48;color:#fff;font:700 11px/18px var(--f);font-style:normal;text-align:center}.eqx-ib i[hidden]{display:none}
.eqx-chip{background:var(--pri-s)!important;color:var(--pri-d)!important}
#eqx-off{display:flex;align-items:center;gap:10px;padding:10px clamp(16px,3vw,32px);background:#FFF6E5;color:#7A4A00;border-bottom:1px solid #F5D9A6;font-size:14px}
html[data-theme="dark"] #eqx-off{background:#3A2C10;color:#F7D38C;border-color:#5A4316}
/* menu lateral */
.eqx-minib{display:flex;align-items:center;gap:12px;width:100%;border:0;background:none;color:rgba(255,255,255,.55);padding:9px 12px;border-radius:8px;cursor:pointer;font:500 13.5px var(--f);margin:8px 0 6px}.eqx-minib:hover{background:rgba(255,255,255,.07);color:#fff}
body.eqx .eqx-minib{margin-top:auto}body.eqx .side-foot{margin-top:0}
body.eqx.eqx-mini .eqx-minib{justify-content:center;padding:10px 0}body.eqx.eqx-mini .eqx-minib span{display:none}
body.eqx .app{transition:grid-template-columns .22s ease}
body.eqx.eqx-mini .app{grid-template-columns:76px 1fr}
body.eqx.eqx-mini .side{padding:16px 10px;overflow-x:hidden}
body.eqx.eqx-mini .side .brand{justify-content:center;padding:2px 0 16px}
body.eqx.eqx-mini .side .brand .marca{width:38px;height:30px;object-fit:cover;object-position:left center}
body.eqx.eqx-mini .side .brand-sub,body.eqx.eqx-mini .side-foot .who,body.eqx.eqx-mini .side-foot .role,body.eqx.eqx-mini .side-foot label{display:none}
body.eqx.eqx-mini .side .nav button{justify-content:center;padding:11px 0;position:relative}
body.eqx.eqx-mini .side .nav button[data-v]>svg+span,body.eqx.eqx-mini .side .nav #b-sair span{display:none}
body.eqx.eqx-mini .side .nav button .bdg,body.eqx.eqx-mini .side .nav button .sup-dot{position:absolute;top:3px;right:6px;margin:0;min-width:18px;height:18px;font-size:10.5px}
body.eqx.eqx-mini .side .nav .nav-g{height:1px;padding:0;margin:10px 8px;background:rgba(255,255,255,.12);overflow:hidden}
body.eqx.eqx-mini .side .nav .nav-g *{display:none}
body.eqx.eqx-mini .side .nav-itens{grid-template-rows:1fr!important}
body.eqx.eqx-mini .side .nav button.nav-sup{margin:4px 0}
/* barra inferior */
#eqx-bn{display:none}
@media (max-width:820px){
  body.eqx #eqx-bn{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;position:fixed;left:0;right:0;bottom:0;z-index:45;background:var(--card);border-top:1px solid var(--line);padding:6px 4px calc(6px + env(safe-area-inset-bottom,0px));box-shadow:0 -6px 20px rgba(10,23,51,.08)}
  #eqx-bn button{position:relative;display:flex;flex-direction:column;align-items:center;gap:3px;border:0;background:none;color:var(--mut);font:600 11.5px/1.1 var(--f);padding:6px 2px;border-radius:10px;cursor:pointer;min-height:52px}
  #eqx-bn button svg{width:22px;height:22px}
  #eqx-bn button.on{color:var(--pri)}#eqx-bn button.on::before{content:'';position:absolute;top:-6px;left:30%;right:30%;height:3px;border-radius:0 0 3px 3px;background:var(--pri)}
  #eqx-bn .eqx-bb{position:absolute;top:2px;left:calc(50% + 6px);min-width:18px;height:18px;padding:0 5px;border-radius:99px;background:#E11D48;color:#fff;font:700 10.5px/18px var(--f);font-style:normal}#eqx-bn .eqx-bb[hidden]{display:none}
  body.eqx .content{padding-bottom:calc(92px + env(safe-area-inset-bottom,0px))}
  body.eqx .menu-btn{display:none!important}
  body.eqx .top{padding:10px 14px;min-height:56px}
  body.eqx .top h1{font-size:17px;flex:1;overflow:hidden;text-overflow:ellipsis}
  .eqx-bus{flex:none;width:40px;margin:0;padding:0;justify-content:center;border:0;background:none}.eqx-bus span,.eqx-bus kbd,.eqx-atb,body.eqx .top .sync,body.eqx .top .eqx-chip{display:none!important}
  body.eqx .top .sp{display:none}
}
/* janelas como painel lateral */
body.eqx #modal-root .ov.eqx-dw{align-items:stretch;justify-content:flex-end;padding:0;overflow:hidden}
body.eqx #modal-root .ov.eqx-dw .modal{--w:580px;width:min(var(--w),100vw);max-width:none;height:100%;max-height:100dvh;margin:0;border-radius:18px 0 0 18px;display:flex;flex-direction:column;animation:eqxIn .22s cubic-bezier(.2,.8,.2,1);border:0}
body.eqx #modal-root .ov.eqx-dw .modal.lg{--w:780px}body.eqx #modal-root .ov.eqx-dw .modal.pd-emp{--w:1000px}body.eqx #modal-root .ov.eqx-dw .modal.eqx-chat{--w:980px}
body.eqx #modal-root .ov.eqx-dw .modal-h{flex:none;border-radius:18px 0 0 0;position:relative}
body.eqx #modal-root .ov.eqx-dw .modal-b{flex:1;min-height:0;overflow:auto;overscroll-behavior:contain}
body.eqx #modal-root .ov.eqx-dw .modal-f{flex:none;border-radius:0 0 0 18px;box-shadow:0 -8px 18px rgba(10,23,51,.06)}
.eqx-ht{flex:1;min-width:0}.eqx-ht h3{margin:0}.eqx-res{margin:3px 0 0;font-size:13px;color:var(--mut);font-weight:400}
@keyframes eqxIn{from{transform:translateX(40px);opacity:0}to{transform:none;opacity:1}}
@keyframes eqxUp{from{transform:translateY(60px);opacity:0}to{transform:none;opacity:1}}
body.eqx.eqx-dock #modal-root .ov.eqx-dw{left:var(--eqx-dl,600px);top:var(--eqx-dt,64px);background:transparent;backdrop-filter:none;-webkit-backdrop-filter:none}
body.eqx.eqx-dock #modal-root .ov.eqx-dw .modal{width:100%;border-radius:0;box-shadow:none;border-left:1px solid var(--line);animation:none}
body.eqx.eqx-dock #modal-root .ov.eqx-dw .modal-h,body.eqx.eqx-dock #modal-root .ov.eqx-dw .modal-f{border-radius:0}
@media (max-width:760px){
  body.eqx #modal-root .ov,body.eqx #modal-root .ov.eqx-dw{align-items:flex-end;justify-content:center;padding:0;overflow:hidden}
  body.eqx #modal-root .ov .modal,body.eqx #modal-root .ov.eqx-dw .modal{width:100%;max-width:none;height:auto;max-height:94dvh;border-radius:20px 20px 0 0;display:flex;flex-direction:column;animation:eqxUp .24s cubic-bezier(.2,.8,.2,1)}
  body.eqx #modal-root .ov .modal-h{flex:none;padding-top:22px;border-radius:20px 20px 0 0!important}
  body.eqx #modal-root .ov .modal-h::before{content:'';position:absolute;top:8px;left:50%;width:40px;height:4px;border-radius:2px;background:var(--line);transform:translateX(-50%)}
  body.eqx #modal-root .ov .modal-b{flex:1;min-height:0;overflow:auto}
  body.eqx #modal-root .ov .modal-f{flex:none;border-radius:0!important;padding-bottom:calc(14px + env(safe-area-inset-bottom,0px))}
  body.eqx #modal-root .ov .modal-f .btn{flex:1}
  body.eqx #modal-root .ov .modal.eqx-chat{height:100dvh;max-height:100dvh;border-radius:0}
}
/* busca */
body.eqx #modal-root .ov.eqx-busca-ov{align-items:flex-start;padding-top:10vh}
body.eqx .modal.eqx-busca{max-width:640px}body.eqx .modal.eqx-busca .modal-h{display:none}body.eqx .modal.eqx-busca .modal-b{padding:0}
.eqx-bq{display:flex;align-items:center;gap:10px;padding:12px 16px;border-bottom:1px solid var(--line);color:var(--mut)}.eqx-bq .inp{border:0;box-shadow:none!important;font-size:16px;padding:6px 0;background:none}
.eqx-br{max-height:min(60vh,520px);overflow:auto;padding:6px 8px 12px}.eqx-bdica{color:var(--mut);font-size:13.5px;padding:14px 10px;margin:0}
.eqx-bi,.eqx-ni{all:unset;box-sizing:border-box;display:flex;align-items:center;gap:12px;width:100%;padding:10px;border-radius:10px;cursor:pointer}
.eqx-bi:hover,.eqx-bi.on,.eqx-ni:hover{background:var(--hover)}.eqx-bi.on{box-shadow:inset 0 0 0 1px var(--pri)}
.eqx-bi:focus-visible,.eqx-ni:focus-visible{outline:2px solid var(--pri)}
.eqx-nic{width:34px;height:34px;border-radius:10px;display:grid;place-items:center;background:var(--pri-s);color:var(--pri-d);flex:none}
.eqx-nt{flex:1;min-width:0;display:flex;flex-direction:column}.eqx-nt b{font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.eqx-nt span{font-size:12.5px;color:var(--mut);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.eqx-h4{font-size:11.5px;letter-spacing:.06em;text-transform:uppercase;color:var(--mut);margin:14px 6px 6px;font-weight:700}
.eqx-nl{list-style:none;margin:0;padding:0}.eqx-ni.urg .eqx-nic{background:#FFE4E8;color:#BE123C}html[data-theme="dark"] .eqx-ni.urg .eqx-nic{background:#3D1717;color:#FF8A8A}.eqx-nq{font-size:12px;color:var(--mut);white-space:nowrap}
.eqx-at{list-style:none;margin:0;padding:0}.eqx-at li{display:flex;justify-content:space-between;align-items:center;padding:9px 0;border-bottom:1px solid var(--line2)}
/* vazio e carregando */
.eqx-vz{display:flex;flex-direction:column;align-items:center;gap:6px;text-align:center;padding:28px 16px;color:var(--mut);font-size:13.5px;list-style:none}.eqx-vz svg{color:var(--pri);opacity:.8}.eqx-vz b{color:var(--txt);font-size:15px}.eqx-vz span{max-width:46ch}.eqx-vz .btn{margin-top:6px}.eqx-vz.sm{padding:16px 10px}
.eqx-sk{display:grid;gap:12px}.eqx-skl{height:64px;border-radius:14px;background:linear-gradient(90deg,var(--line2),var(--card),var(--line2));background-size:200% 100%;animation:eqxSk 1.2s infinite}
@keyframes eqxSk{to{background-position:-200% 0}}
/* central */
.eqx-c{display:flex;flex-direction:column;gap:18px}
.eqx-hello{display:flex;gap:20px;justify-content:space-between;align-items:flex-end;flex-wrap:wrap;padding:24px 26px;border-radius:18px;background:linear-gradient(120deg,#0A1733 0%,#13306F 60%,#1A5CFF 140%);color:#fff}
.eqx-hello h2{font-size:26px;margin:2px 0 6px;letter-spacing:-.02em}.eqx-hello p{margin:0;color:#C9D6F2;max-width:62ch;font-size:14px}.eqx-hello .eqx-dt{color:#9FB6E8;font-size:13px;font-weight:600}
.eqx-hello>div:first-child{flex:1 1 380px}.eqx-hs{display:flex;flex-direction:column;align-items:flex-end;text-align:right;gap:6px;font-size:12.5px;max-width:300px}.eqx-role{background:rgba(255,255,255,.14);padding:4px 12px;border-radius:99px;font-weight:700}
.eqx-plt{display:inline-flex;align-items:center;gap:7px;color:#DCE6FA}.eqx-plt i{width:8px;height:8px;border-radius:50%;background:#94A3B8}.eqx-plt.eu i{background:#34D399;box-shadow:0 0 0 4px rgba(52,211,153,.25)}.eqx-hr{color:#9FB6E8}
.eqx-kpw .eq-kpis{margin:0}
body.eqx .eq-k{position:relative;border-radius:14px;padding:16px 18px;transition:border-color .15s,transform .15s}body.eqx .eq-k:hover{transform:translateY(-1px)}
body.eqx .eq-k .eqx-ks{position:absolute;right:12px;top:14px;color:var(--mut);opacity:.6}
body.eqx .eq-k.alerta{border-color:#FCA5A5;background:#FFF5F5}html[data-theme="dark"] body.eqx .eq-k.alerta{background:#3D1717;border-color:#7F2B2B}html[data-theme="dark"] body.eqx .eq-k.alerta b{color:#FF8A8A}
.eqx-cg{display:grid;grid-template-columns:minmax(0,1.6fr) minmax(300px,1fr);gap:18px;align-items:start}.eqx-cl>.panel,.eqx-cr>.panel{margin-bottom:18px}
@media (max-width:1100px){.eqx-cg{grid-template-columns:1fr}}
.eqx-ph{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;margin-bottom:12px;flex-wrap:wrap}.eqx-ph h2{margin:0!important;display:flex;align-items:center;gap:8px}.eqx-ph .hint{margin:3px 0 0}
.eqx-pz{display:inline-flex;align-items:center;gap:6px;font-size:12px;color:var(--mut);background:var(--bg);padding:5px 10px;border-radius:99px}
.eqx-fl{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:8px}
.eqx-fi{all:unset;box-sizing:border-box;width:100%;display:flex;align-items:center;gap:12px;padding:12px 14px;border:1px solid var(--line);border-radius:12px;cursor:pointer;background:var(--card)}
.eqx-fi:hover{border-color:var(--pri);background:var(--hover)}.eqx-fi:focus-visible{outline:2px solid var(--pri)}.eqx-fi>svg{color:var(--mut);flex:none}
.eqx-fc{width:38px;height:38px;border-radius:11px;display:grid;place-items:center;flex:none;background:var(--pri-s);color:var(--pri-d)}.eqx-fc.wa{background:#DCF5E7;color:#15803D}.eqx-fc.ret{background:#FEF3C7;color:#92400E}
html[data-theme="dark"] .eqx-fc.wa{background:#123326;color:#3BD48C}html[data-theme="dark"] .eqx-fc.ret{background:#3A2C10;color:#F2B34A}
.eqx-ft{flex:1;min-width:0;display:flex;flex-direction:column;gap:1px}.eqx-ft b{font-size:14.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.eqx-ft span{font-size:13px;color:var(--mut);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.eqx-ft small{font-size:12px;color:var(--mut);display:inline-flex;gap:4px;align-items:center}
.eqx-sla{font-size:12px;font-weight:700;padding:4px 9px;border-radius:99px;white-space:nowrap;background:var(--line2);color:var(--mut)}.eqx-sla.ok{background:var(--ok-s);color:var(--ok)}.eqx-sla.warn{background:var(--warn-s);color:var(--warn)}.eqx-sla.bad{background:var(--bad-s);color:var(--bad)}
.eqx-nlb{display:inline-grid;place-items:center;min-width:20px;height:20px;padding:0 6px;border-radius:99px;background:#16A34A;color:#fff;font:700 11.5px/1 var(--f);font-style:normal;vertical-align:1px}
.eqx-lk{all:unset;color:var(--pri);font-weight:600;cursor:pointer;text-decoration:underline;text-underline-offset:3px}
.eqx-ag{list-style:none;margin:0 0 6px;padding:0}.eqx-ag li{display:flex;gap:12px;padding:10px 0;border-bottom:1px solid var(--line2)}.eqx-ag li:last-child{border-bottom:0}
.eqx-ah{font-weight:700;font-size:13px;min-width:46px;color:var(--pri-d);padding-top:2px}.eqx-ag li.atr .eqx-ah{color:var(--bad)}
.eqx-at2{flex:1;min-width:0;display:flex;flex-direction:column}.eqx-at2>span{font-size:13px;color:var(--mut)}.eqx-aa{display:flex;gap:4px;flex-wrap:wrap;margin-top:6px}
.eqx-pin{color:var(--pri);vertical-align:-2px;margin-right:4px}.eqx-dot{display:inline-block;width:8px;height:8px;border-radius:50%;background:#16A34A;margin-right:6px}
/* mensagens prontas */
.eqx-mp{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:16px}@media (max-width:900px){.eqx-mp{grid-template-columns:1fr}}
.eqx-mps{position:relative;display:flex;align-items:center}.eqx-mps svg{position:absolute;left:12px;color:var(--mut);pointer-events:none}.eqx-mps .inp{padding-left:36px}
.eqx-chips{display:flex;gap:6px;flex-wrap:wrap;margin:10px 0}
.eqx-chip2{display:inline-flex;align-items:center;gap:5px;border:1px solid var(--line);background:var(--card);color:var(--txt);border-radius:99px;padding:6px 12px;font:600 13px/1.2 var(--f);cursor:pointer}
.eqx-chip2:hover{border-color:var(--pri)}.eqx-chip2.on{background:var(--pri);border-color:var(--pri);color:#fff}.eqx-chip2 i{font-style:normal;opacity:.7;font-weight:700}.eqx-chip2 i:empty{display:none}
.eqx-mpi{list-style:none;margin:0;padding:0;max-height:380px;overflow:auto;border:1px solid var(--line);border-radius:12px}
.eqx-mpi li{display:flex;align-items:stretch;border-bottom:1px solid var(--line2)}.eqx-mpi li:last-child{border-bottom:0}
.eqx-mpb{all:unset;box-sizing:border-box;flex:1;min-width:0;padding:10px 12px;cursor:pointer;display:flex;flex-direction:column}.eqx-mpb b{font-size:14px}.eqx-mpb span{font-size:12.5px;color:var(--mut);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.eqx-mpb:hover{background:var(--hover)}.eqx-mpb.on{background:var(--pri-s);box-shadow:inset 3px 0 0 var(--pri)}.eqx-mpb:focus-visible{outline:2px solid var(--pri);outline-offset:-2px}
.eqx-fav{border:0;background:none;padding:0 12px;color:var(--mut);cursor:pointer}.eqx-fav.on{color:#D97706}.eqx-fav.on svg{fill:currentColor}
.eqx-mpp{border:1px solid var(--line);border-radius:12px;padding:16px;background:var(--soft)}.eqx-mpp h3{font-size:16px;margin:0 0 12px}.eqx-mpg{margin:0;font-size:12px;color:var(--mut);font-weight:700;text-transform:uppercase;letter-spacing:.05em}
.eqx-mpt{white-space:pre-wrap;background:var(--card);border:1px solid var(--line);border-radius:12px 12px 12px 4px;padding:12px 14px;font-size:14px;margin-bottom:12px}
.eqx-mpa{display:flex;gap:8px;flex-wrap:wrap}
/* WhatsApp */
.content.eqx-full .wrap{max-width:none}
body.eqx.eqx-dock .content.eqx-full{padding:0;overflow:hidden}
.eqx-wa{display:flex;flex-direction:column;height:100%}
.eqx-wh{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;padding:14px 0 14px}.eqx-wht{display:flex;align-items:center;gap:14px;flex-wrap:wrap}.eqx-wht h2{font-size:18px;margin:0}.eqx-wha{display:flex;gap:8px;flex-wrap:wrap;align-items:center}
body.eqx.eqx-dock .eqx-wh{padding:12px 20px;border-bottom:1px solid var(--line);background:var(--card)}
.eqx-seg{display:inline-flex;background:var(--bg);border:1px solid var(--line);border-radius:10px;padding:3px;gap:2px}.eqx-seg button{display:inline-flex;align-items:center;gap:6px;border:0;background:none;padding:6px 12px;border-radius:7px;font:600 13px var(--f);color:var(--mut);cursor:pointer}.eqx-seg button.on{background:var(--card);color:var(--txt);box-shadow:0 1px 2px rgba(10,23,51,.12)}
.eqx-wb{display:grid;grid-template-columns:minmax(0,1fr);gap:0;min-height:0;flex:1}
body.eqx.eqx-dock .eqx-wb{grid-template-columns:380px minmax(0,1fr)}
.eqx-wlist{display:flex;flex-direction:column;min-height:0;background:var(--card);border:1px solid var(--line);border-radius:14px;overflow:hidden}
body.eqx.eqx-dock .eqx-wlist{border-radius:0;border-width:0 1px 0 0}
.eqx-wf{padding:12px 12px 0;border-bottom:1px solid var(--line)}.eqx-wf select{margin-bottom:12px}.eqx-wf .eqx-chips{margin:10px 0;flex-wrap:nowrap;overflow-x:auto;scrollbar-width:thin;padding-bottom:4px}.eqx-wf .eqx-chip2{white-space:nowrap;flex:none}
body.eqx.eqx-dock .eqx-wht h2{display:none}
.eqx-wls{list-style:none;margin:0;padding:6px;overflow:auto;flex:1;min-height:0}
body.eqx:not(.eqx-dock) .eqx-wls{max-height:none}
.eqx-wi{all:unset;box-sizing:border-box;width:100%;display:flex;gap:10px;padding:10px;border-radius:12px;cursor:pointer;position:relative}
.eqx-wi:hover{background:var(--hover)}.eqx-wi.on{background:var(--pri-s)}.eqx-wi:focus-visible{outline:2px solid var(--pri);outline-offset:-2px}
.eqx-wi.nl .eqx-wl1 b{font-weight:800}
.eqx-wav{width:38px;height:38px;border-radius:12px;display:grid;place-items:center;flex:none;font:700 13px var(--f);background:color-mix(in srgb,var(--c,#1A5CFF) 14%,var(--card));color:var(--c,var(--pri-d))}
.eqx-wt{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}
.eqx-wl1{display:flex;justify-content:space-between;gap:8px}.eqx-wl1 b{font-size:14.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.eqx-wq{font-size:12px;color:var(--mut);white-space:nowrap}
.eqx-wl2{font-size:12.5px;color:var(--mut);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.eqx-wl3{font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.eqx-wl4{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-top:4px}.eqx-wl4 .eqx-nlb{margin-left:auto}
.eqx-tag{font-size:11.5px;font-weight:700;padding:2px 8px;border-radius:99px;background:color-mix(in srgb,var(--c) 13%,transparent);color:var(--c)}
html[data-theme="dark"] .eqx-tag{color:color-mix(in srgb,var(--c) 55%,#fff)}
.eqx-wr{font-size:12px;color:var(--mut);display:inline-flex;align-items:center;gap:3px}
.eqx-wpz{display:flex;align-items:center;gap:6px;margin:0;padding:10px 12px;border-top:1px solid var(--line)}
.eqx-wv{display:none}
body.eqx.eqx-dock .eqx-wv{display:grid;place-items:center;background:var(--bg)}
body.eqx.eqx-dock .eqx-wa{height:calc(100dvh - 65px)}
body.eqx:not(.eqx-dock) .eqx-wls{max-height:70vh}
/* conversa */
.modal.eqx-chat .modal-b.eqx-cb{display:grid;grid-template-columns:minmax(0,1fr) 270px;gap:0;padding:0;overflow:hidden}
.eqx-conv{padding:14px 20px;display:flex;flex-direction:column;min-width:0;min-height:0;overflow:auto}
.eqx-conv .wc-m{flex:1 1 auto;min-height:200px;height:auto;overflow:auto}
.eqx-ficha{border-left:1px solid var(--line);padding:6px 16px 16px;background:var(--soft);overflow:auto;min-height:0}
@container (max-width:760px){.modal.eqx-chat .modal-b.eqx-cb{grid-template-columns:1fr}.eqx-ficha{border-left:0;border-top:1px solid var(--line)}}
@media (max-width:900px){.modal.eqx-chat .modal-b.eqx-cb{grid-template-columns:1fr}.eqx-ficha{border-left:0;border-top:1px solid var(--line)}}
.eqx-dest{margin:-4px 0 10px;padding:10px 12px;border:1px solid var(--line);border-radius:12px;background:var(--card)}
.eqx-dl1{display:flex;align-items:center;gap:10px;flex-wrap:wrap}.eqx-dl1>div{flex:1;min-width:160px;display:flex;flex-direction:column}.eqx-dl1>div b{font-size:15px}.eqx-dl1>div b small{font-weight:500;color:var(--mut);font-size:13px}.eqx-dl1>div span{font-size:12px;color:var(--mut)}
.eqx-rsp{font-size:12.5px;color:var(--mut)}.eqx-dest .eqx-chh{margin:8px 0 0!important;padding-top:8px;border-top:1px solid var(--line2);justify-content:flex-start}.eqx-dest .eqx-chh select{min-height:34px}
.eqx-dw2{display:flex;gap:10px;align-items:flex-start;margin-top:10px;padding:10px 12px;border-radius:10px;background:#FFF6E5;color:#7A4A00;font-size:13.5px}.eqx-dw2 svg{flex:none;margin-top:2px}.eqx-dw2 span{flex:1}
html[data-theme="dark"] .eqx-dw2{background:#3A2C10;color:#F7D38C}
.eqx-iah{display:block;width:100%}
.eqx-fe{display:flex;gap:10px;align-items:center;margin:4px 0 10px}.eqx-fe>div{display:flex;flex-direction:column;min-width:0}.eqx-fe>div span{font-size:12px;color:var(--mut)}
.eqx-dl{margin:0;display:grid;grid-template-columns:auto 1fr;gap:6px 10px;font-size:13px}.eqx-dl dt{color:var(--mut)}.eqx-dl dd{margin:0;text-align:right;font-weight:600}.eqx-dl small{display:block;font-weight:400;color:var(--mut);font-size:12px}
.eqx-fch{list-style:none;margin:10px 0 0;padding:0;font-size:13px}.eqx-fch li{padding:4px 0}
.eqx-fb{margin-top:14px;width:100%}
/* empresas */
.eqx-ren{border-color:#F5D9A6;background:linear-gradient(180deg,#FFFBF2,var(--card))}html[data-theme="dark"] .eqx-ren{background:var(--card);border-color:#5A4316}
.eqx-ren h2 svg{color:#D97706}
.eqx-rl{list-style:none;margin:0;padding:0}.eqx-rl li{display:flex;align-items:center;gap:12px;padding:10px 0;border-top:1px solid var(--line2);flex-wrap:wrap}
.eqx-rt{flex:1;min-width:180px;display:flex;flex-direction:column}.eqx-rt span{font-size:13px}.eqx-rt .bad,.eqx-v.bad{color:var(--bad)}.eqx-rt .warn,.eqx-v.warn{color:var(--warn)}.eqx-v.mut{color:var(--mut)}
.eqx-ra{display:flex;gap:4px;flex-wrap:wrap}
.eqx-ef{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:14px}.eqx-ef .eqx-mps{flex:1;min-width:240px;max-width:380px}.eqx-ef .eqx-chips{margin:0}
.eqx-ord{display:inline-flex;align-items:center;gap:6px;font-size:13px;color:var(--mut)}.eqx-ord .inp{width:auto;min-height:36px;padding:5px 8px}
.eqx-et small{display:block;font-size:12px;color:var(--mut)}.eqx-et .name-cell .eqx-wav{width:34px;height:34px;border-radius:10px;font-size:12px}
.eqx-et tbody tr{cursor:pointer}.eqx-et tr.eqx-rn td:first-child{box-shadow:inset 3px 0 0 #F59E0B}
.eqx-pn{color:var(--mut)!important}.eqx-ea{white-space:nowrap}.eqx-chev{color:var(--mut);vertical-align:middle;margin-left:4px}.eqx-et td:first-child{min-width:240px}
.eqx-ec{display:none;list-style:none;margin:0;padding:0}
@media (max-width:820px){
  .eqx-et{display:none}.eqx-ec{display:flex;flex-direction:column;gap:8px}
  .eqx-ec li{display:flex;align-items:center;gap:6px;background:var(--card);border:1px solid var(--line);border-radius:14px;padding:4px 6px 4px 4px}.eqx-ec li.eqx-rn{border-left:4px solid #F59E0B}
  .eqx-ecb{all:unset;box-sizing:border-box;flex:1;min-width:0;display:flex;align-items:center;gap:10px;padding:8px;cursor:pointer}.eqx-ecb>svg{color:var(--mut)}
  .eqx-ect{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}.eqx-ect>span{font-size:12.5px;color:var(--mut)}
  .eqx-ef .eqx-mps{max-width:none;flex-basis:100%}.eqx-ef .eqx-chips{flex-wrap:nowrap;overflow:auto;width:100%;padding-bottom:2px}.eqx-chip2{white-space:nowrap}
  .eqx-hello{padding:18px}.eqx-hello h2{font-size:21px}.eqx-hs{align-items:flex-start}
  .eqx-fi{padding:10px;flex-wrap:wrap;row-gap:6px}.eqx-fi .eqx-ft{flex:1 1 calc(100% - 80px);min-width:0}.eqx-fi>svg:last-child{display:none}.eqx-fi>svg{display:none}
  .eqx-ra .btn{flex:1}
}
/* menu Mais (celular) */
.eqx-mg{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
.eqx-mi{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;min-height:78px;padding:10px 6px;border:1px solid var(--line);border-radius:14px;background:var(--card);color:var(--txt);font:600 12.5px/1.2 var(--f);text-align:center;cursor:pointer}
.eqx-mi svg{width:22px;height:22px;color:var(--pri)}.eqx-mi:hover{border-color:var(--pri)}
.eqx-mb{position:absolute;top:6px;right:8px;min-width:18px;height:18px;padding:0 5px;border-radius:99px;background:#E11D48;color:#fff;font:700 10.5px/18px var(--f);font-style:normal}
/* conversa no modo escuro */
.modal.eqx-chat #sc-c{flex:1 1 auto;min-height:220px}
html[data-theme="dark"] body.eqx #sc-c{background:#0C1629!important}html[data-theme="dark"] body.eqx #sc-c div[style*="#E4EDFF"]{background:#15294F!important}html[data-theme="dark"] body.eqx #sc-c div[style*="#EEF0F4"]{background:#172642!important}
html[data-theme="dark"] body.eqx .wc-m{background:#0C1629}
html[data-theme="dark"] body.eqx .wm{background:#172642;color:var(--txt);box-shadow:none}html[data-theme="dark"] body.eqx .wm.eu{background:#11402B}html[data-theme="dark"] body.eqx .wm.bot{background:#15294F}
html[data-theme="dark"] body.eqx .wm span{color:var(--mut)}html[data-theme="dark"] body.eqx .wm-s{background:#3A2C10;color:#F7D38C}html[data-theme="dark"] body.eqx .wq-a{background:var(--soft)}
@media (max-width:820px){
  body.eqx .eq-kpis{grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}body.eqx .eq-k{padding:12px 14px}body.eqx .eq-k b{font-size:22px}body.eqx .eq-k span{font-size:12.5px}
  body.eqx .eqx-wht h2{display:none}.eqx-wh{padding:4px 0 12px}.eqx-wha{width:100%}.eqx-wha .btn{flex:1}.eqx-seg{width:100%}.eqx-seg button{flex:1;justify-content:center}
  .modal.eqx-chat .modal-b.eqx-cb{display:block;overflow:auto}.modal.eqx-chat .eqx-conv{overflow:visible;padding:12px 14px}.modal.eqx-chat .eqx-conv .wc-m{height:50dvh;flex:none}
  .eqx-ficha{border-top:1px solid var(--line)}
  body.eqx #modal-root .modal.eqx-chat .modal-f{gap:6px}body.eqx #modal-root .modal.eqx-chat .modal-f .btn{flex:1 1 auto;min-height:40px;padding:8px 10px;font-size:13.5px}
}
/* parte 2 */
.eqx-sys{display:flex;align-items:center;gap:14px;padding:14px 18px;border-radius:14px;border:1px solid var(--line);background:var(--card);flex-wrap:wrap}
.eqx-sys>div:nth-child(2){flex:1;min-width:220px;display:flex;flex-direction:column}.eqx-sys b{font-size:14.5px}.eqx-sys>div>span{font-size:13px;color:var(--mut)}
.eqx-syi{width:38px;height:38px;border-radius:11px;display:grid;place-items:center;flex:none;background:var(--ok-s);color:var(--ok)}
.eqx-sys.warn{border-color:#F5D9A6;background:#FFFBF2}.eqx-sys.warn .eqx-syi{background:var(--warn-s);color:var(--warn)}
.eqx-sys.bad{border-color:#FCA5A5;background:#FFF5F5}.eqx-sys.bad .eqx-syi{background:var(--bad-s);color:var(--bad)}.eqx-sys.bad b{color:var(--bad)}
.eqx-sys.nd .eqx-syi{background:var(--line2);color:var(--mut)}
html[data-theme="dark"] .eqx-sys.warn{background:#2A2210;border-color:#5A4316}html[data-theme="dark"] .eqx-sys.bad{background:#2A1212;border-color:#7F2B2B}
.eqx-sya{display:flex;gap:6px;flex-wrap:wrap}
.eqx-foh{display:flex;align-items:center;gap:6px;margin:14px 2px 8px;color:#6D28D9}html[data-theme="dark"] .eqx-foh{color:#C4B5FD}
.eqx-sla.mut{background:#EDE9FE;color:#6D28D9}html[data-theme="dark"] .eqx-sla.mut{background:#2E1F55;color:#C4B5FD}
.eqx-est{display:inline-flex;gap:1px;color:#D97706;vertical-align:-2px}
.eqx-pqw{margin-top:8px;padding-top:8px;border-top:1px solid var(--line2);font-size:13px;color:var(--mut)}.eqx-pqw:empty{display:none}.eqx-pq{display:inline-flex;align-items:center;gap:6px;flex-wrap:wrap}
.eqx-nb{min-width:30px;height:30px;border-radius:8px;border:1px solid var(--line);background:var(--card);color:var(--txt);font-weight:700;cursor:pointer}.eqx-nb:hover{border-color:var(--pri);color:var(--pri)}
.eqx-dsp table{font-size:13px}.eqx-dsp th,.eqx-dsp td{padding:8px 8px;white-space:normal}.eqx-dsp th{font-size:11.5px}.eqx-dsp td.bad{color:var(--bad);font-weight:700}.eqx-dsp tr.eu td{background:var(--pri-s)}.eqx-dsp small{color:var(--mut)}
.eqx-kbh{display:flex;gap:8px;align-items:center}.eqx-kbh .eqx-mps{flex:1}
.eqx-kbl{list-style:none;margin:0;padding:0;border:1px solid var(--line);border-radius:12px;overflow:hidden}.eqx-kbl>li{border-bottom:1px solid var(--line2)}.eqx-kbl>li:last-child{border-bottom:0}
.eqx-kbt{all:unset;box-sizing:border-box;width:100%;display:flex;align-items:center;gap:10px;padding:11px 14px;cursor:pointer}.eqx-kbt b{flex:none;font-size:14px}.eqx-kbt span{flex:1;font-size:12.5px;color:var(--mut);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.eqx-kbt svg{color:var(--mut);transition:transform .15s}.eqx-kbt:hover{background:var(--hover)}
.eqx-kbl li.ab .eqx-kbt svg{transform:rotate(90deg)}.eqx-kbc{padding:0 14px 14px}.eqx-kbc p{margin:0 0 6px;font-size:13.5px}.eqx-kbc .eqx-h4{margin:10px 0 6px}
.eqx-kbb{margin-left:0}.eqx-kbp{border:1px solid var(--line);border-radius:12px;padding:10px;margin:8px 0;background:var(--soft)}.eqx-kbp ul{list-style:none;margin:8px 0 0;padding:0;max-height:220px;overflow:auto}
.eqx-kbp li{display:flex;gap:10px;align-items:center;padding:8px 4px;border-bottom:1px solid var(--line2)}.eqx-kbp li:last-child{border-bottom:0}.eqx-kbp li>div{flex:1;min-width:0;display:flex;flex-direction:column}.eqx-kbp li>div span{font-size:12.5px;color:var(--mut)}
.eqx-sw{display:flex;align-items:center;gap:12px;cursor:pointer;margin:12px 0}.eqx-sw input{position:absolute;opacity:0}.eqx-sw span{width:44px;height:26px;border-radius:99px;background:var(--line);position:relative;flex:none;transition:background .15s}
.eqx-sw span::after{content:'';position:absolute;top:3px;left:3px;width:20px;height:20px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.2);transition:transform .15s}.eqx-sw input:checked+span{background:var(--pri)}.eqx-sw input:checked+span::after{transform:translateX(18px)}.eqx-sw input:focus-visible+span{outline:2px solid var(--pri);outline-offset:2px}
.eqx-sgb{display:grid;grid-template-columns:repeat(4,minmax(220px,1fr));gap:12px;overflow-x:auto;padding-bottom:4px}
.eqx-sgk{background:var(--bg);border-radius:14px;padding:10px;display:flex;flex-direction:column;gap:8px;min-height:160px}.eqx-sgh{display:flex;justify-content:space-between;align-items:center;padding:2px 4px}.eqx-sgh i{font-style:normal;font-weight:700;color:var(--mut)}
.eqx-sgc{all:unset;box-sizing:border-box;display:flex;flex-direction:column;gap:4px;padding:12px;border-radius:12px;background:var(--card);border:1px solid var(--line);cursor:pointer;position:relative}.eqx-sgc:hover{border-color:var(--pri)}.eqx-sgc:focus-visible{outline:2px solid var(--pri)}
.eqx-sgc b{font-size:14px;padding-right:48px}.eqx-sgc span{font-size:12.5px;color:var(--mut)}.eqx-sgc small{font-size:12px;color:var(--mut)}.eqx-sgv{position:absolute;top:10px;right:10px;display:inline-flex;align-items:center;gap:2px;font:700 12px var(--f);color:var(--pri-d)!important;background:var(--pri-s);padding:2px 8px;border-radius:99px}
.eqx-sge{font-size:12.5px;color:var(--mut);margin:4px}.eqx-sgr{margin-top:12px}.eqx-sgr summary{cursor:pointer;font-weight:600}.eqx-sgr>div{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:8px;margin-top:8px}
.eqx-tll{list-style:none;margin:6px 0 0;padding:0}.eqx-tll li{display:flex;align-items:center;gap:12px;padding:8px 4px;border-bottom:1px solid var(--line2)}.eqx-tll li:last-child{border-bottom:0}.eqx-tll li>div{flex:1;min-width:0;display:flex;flex-direction:column}.eqx-tll li>div span{font-size:12.5px;color:var(--mut)}
.eqx-trl{display:flex;align-items:center;gap:6px;flex-wrap:wrap}.eqx-lg{display:inline-block;width:18px;height:6px;border-radius:3px}.eqx-lg.ok{background:#16A34A}.eqx-lg.and{background:linear-gradient(90deg,#1f5eff,#f26a1b)}.eqx-lg.nao{background:var(--line)}
.eqx-lt{list-style:none;margin:0;padding:0}.eqx-lt li{display:flex;gap:8px;align-items:center;padding:9px 0;border-bottom:1px solid var(--line2)}.eqx-lt li>div{flex:1;min-width:0;display:flex;flex-direction:column}.eqx-lt li>div span{font-size:12.5px;color:var(--mut)}
.eqx-tcg{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px;margin-bottom:10px}.eqx-tcb{border:1px solid var(--line);border-radius:12px;padding:12px;display:flex;flex-direction:column;gap:6px}.eqx-tcb>span{font-weight:600;font-size:13.5px}.eqx-tcb small{color:var(--mut)}
.eqx-tcr{height:10px;border-radius:99px;background:var(--line2);overflow:hidden}.eqx-tcr i{display:block;height:100%;border-radius:99px}
.eqx-am{position:relative}.eqx-am summary{list-style:none;display:inline-flex;gap:4px}.eqx-am summary::-webkit-details-marker{display:none}
.eqx-amd{position:absolute;right:0;top:calc(100% + 6px);z-index:30;min-width:230px;display:flex;flex-direction:column;gap:2px;padding:6px;background:var(--card);border:1px solid var(--line);border-radius:12px;box-shadow:0 12px 32px rgba(10,23,51,.16)}
.eqx-amd .btn{justify-content:flex-start;width:100%}.eqx-amd .btn:not(.ghost):not(.sec){margin-bottom:4px}
.eqx-cal{border:1px solid var(--line);border-radius:12px;padding:10px 12px;margin:0 0 14px;max-width:360px}.eqx-calh{font-weight:700;margin-bottom:6px}.eqx-calh::first-letter{text-transform:uppercase}
.eqx-calg{display:grid;grid-template-columns:repeat(7,1fr);gap:3px;text-align:center;font-size:12.5px}.eqx-cdw{color:var(--mut);font-weight:700;font-size:11px}
.eqx-cd{position:relative;padding:5px 0;border-radius:8px}.eqx-cd.hj{box-shadow:inset 0 0 0 1px var(--pri);font-weight:700}.eqx-cd.tem{background:var(--pri-s);color:var(--pri-d);font-weight:700}.eqx-cd i{position:absolute;top:-3px;right:-2px;min-width:14px;height:14px;border-radius:99px;background:var(--pri);color:#fff;font:700 9.5px/14px var(--f);font-style:normal}
@media (max-width:820px){body.eqx .list li:has(.eqx-am){flex-wrap:wrap}body.eqx .list li:has(.eqx-am)>div:last-child{width:100%;justify-content:flex-start!important}.eqx-amd{right:auto;left:0}.eqx-sgb{grid-template-columns:repeat(4,240px)}.eqx-kbh{flex-wrap:wrap}.eqx-sys .eqx-sya{width:100%}.eqx-sys .eqx-sya .btn{flex:1}}
@media (prefers-reduced-motion:reduce){body.eqx *{animation:none!important;transition:none!important}}
`;
  D.head.appendChild(st);
})();
