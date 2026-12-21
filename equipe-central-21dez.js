/* =====================================================================
   NEXUM · Portal da Equipe: Minha central com cara de empresa grande (21/12/2026)
   - Topo novo: iniciais de quem está logado, saudação, função, plantão e um resumo do
     dia em três números (na fila agora, retornos para hoje, empresas que pedem atenção).
   - Novidades da NEXUM: os avisos publicados em Novidades (coleção novidades, só os
     publicados) e as novidades automáticas dos sistemas (rh.nexumdp.com.br/novidades.json),
     em cartões com etiqueta (Novidade, Melhoria, Correção) e sistema. Cada cartão abre uma
     janela com o texto inteiro e o botão Copiar para o cliente. "Ver todas" abre a lista
     com filtro por sistema. Marca o que é novo desde a última vez que a pessoa abriu.
   - Na semana: empresas novas, renovações nos próximos 7 dias e testes terminando, para
     quem pode ver Empresas.
   - Atalhos: as telas mais usadas, só as que a função da pessoa pode abrir.
   - Dica do dia: uma dica de atendimento por dia.
   Só lê dados que o Painel já lê. Não grava nada no Firebase (o "visto" fica no aparelho).
   Voltar: tirar a linha deste arquivo no index.html.
   ===================================================================== */
(function () {
  'use strict';
  const D = document;
  const X = window.EQX;
  if (!X || !Array.isArray(X.central)) return;
  const ok = (f, d) => { try { const r = f(); return r === undefined ? d : r; } catch (e) { return d; } };
  const E = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const svg = (d, w) => `<svg viewBox="0 0 24 24" width="${w || 18}" height="${w || 18}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const IC = {
    estrela: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.5 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
    novo: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M5.6 18.4l2.8-2.8M15.6 8.4l2.8-2.8"/>',
    seta: '<path d="M9 6l6 6-6 6"/>',
    copiar: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/>',
    fila: '<path d="M4 6h16M4 12h16M4 18h10"/>',
    relogio: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    predio: '<path d="M4 21V5a1 1 0 0 1 1-1h9a1 1 0 0 1 1 1v16M15 9h4a1 1 0 0 1 1 1v11M8 8h3M8 12h3M8 16h3M3 21h18"/>',
    mais: '<path d="M12 5v14M5 12h14"/>',
    renova: '<path d="M21 12a9 9 0 0 1-15.5 6.2L3 16M3 12a9 9 0 0 1 15.5-6.2L21 8"/><path d="M21 3v5h-5M3 21v-5h5"/>',
    teste: '<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.7 3h10.6a2 2 0 0 0 1.7-3l-5-9V3"/>',
    chat: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.4-5A8 8 0 1 1 21 12z"/>',
    wa: '<path d="M3 21l1.6-4.7A8.5 8.5 0 1 1 8 19.6z"/><path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1-1.5-2-1-1 1c-1-.5-1.8-1.3-2.3-2.3l1-1-1-2z"/>',
    livro: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/>',
    video: '<rect x="3" y="6" width="13" height="12" rx="2"/><path d="m16 10 5-3v10l-5-3"/>',
    agenda: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    status: '<path d="M3 12h4l3 8 4-16 3 8h4"/>',
    lampada: '<path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z"/>',
    lista: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
  };
  const TAG = { novidade: ['Novidade', 'nv'], melhoria: ['Melhoria', 'mh'], correcao: ['Correção', 'cr'] };
  const SIS = { rh: 'NEXUM RH', portal: 'Portal do Colaborador', recrutamento: 'Recrutamento', pay: 'NEXUM PAY', nexumcell: 'NexumCell', datacon: 'DATACON', ponto: 'App de ponto' };
  const uid = () => ok(() => A.uid, 'x');
  const LS = { get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* sem espaço */ } } };
  const pode = (v) => ok(() => podeVer(v), false);
  const nav = (v) => ok(() => go(v));
  const quando = (iso) => {
    if (!iso) return '';
    const d = new Date(iso); if (isNaN(d)) return '';
    const h = Math.floor((Date.now() - d.getTime()) / 36e5);
    if (h < 1) return 'agora há pouco'; if (h < 24) return `há ${h} h`;
    const dias = Math.floor(h / 24); if (dias === 1) return 'ontem'; if (dias < 7) return `há ${dias} dias`;
    return d.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' }).replace('.', '');
  };

  /* ---------- novidades (lidas uma vez por sessão) ---------- */
  const NOV = { lista: null, carregando: null };
  function carregarNovidades() {
    if (NOV.carregando) return NOV.carregando;
    NOV.carregando = (async () => {
      const l = [];
      try {
        const s = await FB.db.collection('novidades').get();
        s.docs.forEach((d) => { const x = d.data() || {}; if (x.publicado !== false) l.push({ id: 'p:' + d.id, ...x }); });
      } catch (e) { /* sem leitura: segue com as automáticas */ }
      try {
        const r = await fetch('https://rh.nexumdp.com.br/novidades.json?v=' + Math.floor(Date.now() / 36e5), { cache: 'no-store' });
        const j = await r.json(); let oc = [];
        try { const s = await FB.db.doc('plataforma/novidadesOcultas').get(); oc = s.exists ? (s.data().ids || []) : []; } catch (e) { oc = []; }
        (j.itens || []).forEach((x) => { if (x && x.id && !oc.includes(x.id)) l.push({ ...x, id: 'a:' + x.id }); });
      } catch (e) { /* sem internet */ }
      const vistos = new Set();
      NOV.lista = l.filter((x) => x.titulo && !vistos.has(x.titulo) && vistos.add(x.titulo))
        .sort((a, b) => String(b.em || '').localeCompare(String(a.em || '')));
      return NOV.lista;
    })();
    return NOV.carregando;
  }
  const chaveVisto = () => 'nx:eqNovVisto:' + uid();
  const novo = (x) => { const em = String(x.em || ''); return em > LS.get(chaveVisto(), '') && Date.parse(em) > Date.now() - 14 * 864e5; };
  const sisTxt = (x) => (x.sistemas || []).map((s) => SIS[s] || s).join(' · ');
  const tagHTML = (x) => { const t = TAG[x.tag] || TAG.novidade; return `<span class="ecx-tag ${t[1]}">${t[0]}</span>`; };
  function cartao(x) {
    return `<button type="button" class="ecx-nc" data-nov="${E(x.id)}">${novo(x) ? '<i class="ecx-dot" title="Nova para você"></i>' : ''}
      <div class="ecx-nct">${tagHTML(x)}<span class="ecx-sis">${E(sisTxt(x))}</span></div>
      <b>${E(x.titulo)}</b><span class="ecx-ntx">${E(String(x.texto || '').slice(0, 150))}</span>
      <span class="ecx-nq">${E(quando(x.em))}${svg(IC.seta, 14)}</span></button>`;
  }
  function textoCliente(x) { return `${x.titulo}\n\n${x.texto || ''}`.trim(); }
  function abrirNovidade(id) {
    const x = (NOV.lista || []).find((y) => y.id === id); if (!x) return;
    modal(x.titulo, `<div class="ecx-nm"><div class="ecx-nct">${tagHTML(x)}<span class="ecx-sis">${E(sisTxt(x))}</span><span class="ecx-sis">${E(x.em ? new Date(x.em).toLocaleDateString('pt-BR') : '')}</span></div>
      <p>${E(x.texto || '').replace(/\n/g, '<br>')}</p>
      <div class="ecx-dica">${svg(IC.chat, 16)}<span>Se um cliente perguntar sobre isso, você pode copiar o texto e mandar no chat ou no WhatsApp.</span></div></div>`,
    { foot: '<button class="btn sec" data-close>Fechar</button><button class="btn" id="ecx-cp">' + svg(IC.copiar, 16) + ' Copiar para o cliente</button>',
      onMount: (m) => { m.querySelector('#ecx-cp').onclick = () => navigator.clipboard.writeText(textoCliente(x)).then(() => toast('Texto copiado.'), () => toast('Selecione e copie o texto.', true)); } });
  }
  function abrirTodas() {
    const l = NOV.lista || [];
    const sis = [...new Set(l.flatMap((x) => x.sistemas || []))];
    let filtro = '';
    modal('Novidades da NEXUM', `<div class="ecx-tf" role="tablist"><button type="button" class="on" data-tf="">Todas (${l.length})</button>${sis.map((s) => `<button type="button" data-tf="${E(s)}">${E(SIS[s] || s)}</button>`).join('')}</div><ul class="ecx-tl"></ul>`, {
      size: 'lg',
      onMount: (m) => {
        const ul = m.querySelector('.ecx-tl');
        const desenha = () => {
          const v = l.filter((x) => !filtro || (x.sistemas || []).includes(filtro)).slice(0, 80);
          ul.innerHTML = v.map((x) => `<li><button type="button" data-nov="${E(x.id)}"><div class="ecx-nct">${tagHTML(x)}<span class="ecx-sis">${E(sisTxt(x))}</span>${novo(x) ? '<i class="ecx-dot in"></i>' : ''}</div><b>${E(x.titulo)}</b><span>${E(String(x.texto || '').slice(0, 180))}</span><small>${E(quando(x.em))}</small></button></li>`).join('') || '<li class="ecx-vz">Nenhuma novidade neste sistema.</li>';
          ul.querySelectorAll('[data-nov]').forEach((b) => b.onclick = () => abrirNovidade(b.dataset.nov));
        };
        m.querySelectorAll('[data-tf]').forEach((b) => b.onclick = () => { filtro = b.dataset.tf; m.querySelectorAll('[data-tf]').forEach((y) => y.classList.toggle('on', y === b)); desenha(); });
        desenha();
        if (l[0]) LS.set(chaveVisto(), String(l[0].em || ''));
      },
      onClose: () => { const s = D.querySelector('.ecx-nov'); if (s) desenharNovidades(s); },
    });
  }
  function desenharNovidades(sec) {
    const l = NOV.lista;
    if (!l) { sec.innerHTML = `<div class="ecx-ph"><div><h2>${svg(IC.novo, 18)} Novidades da NEXUM</h2><p class="hint">Carregando as novidades…</p></div></div><div class="ecx-ng">${'<div class="ecx-nc sk"></div>'.repeat(3)}</div>`; return; }
    const n = l.filter(novo).length;
    sec.innerHTML = `<div class="ecx-ph"><div><h2>${svg(IC.novo, 18)} Novidades da NEXUM ${n ? `<span class="ecx-cnt">${n} nova${n > 1 ? 's' : ''}</span>` : ''}</h2><p class="hint">O que mudou nos sistemas. Fique por dentro antes de o cliente perguntar.</p></div>${l.length ? '<button type="button" class="btn sec sm" id="ecx-todas">Ver todas</button>' : ''}</div>
      ${l.length ? `<div class="ecx-ng">${l.slice(0, 4).map(cartao).join('')}</div>` : '<div class="ecx-vz">Nenhuma novidade publicada ainda.</div>'}`;
    sec.querySelectorAll('[data-nov]').forEach((b) => b.onclick = () => abrirNovidade(b.dataset.nov));
    const t = sec.querySelector('#ecx-todas'); if (t) t.onclick = abrirTodas;
  }

  /* ---------- na semana (empresas) ---------- */
  function semanaHTML() {
    const ts = ok(() => A.tenants, []) || [];
    const sit = (t) => ok(() => situacao(t), { k: '', d: 99 });
    const semana = new Date(Date.now() - 7 * 864e5).toISOString();
    const novas = ts.filter((t) => t.criadoEm && String(t.criadoEm) >= semana);
    const renov = ts.filter((t) => { const s = sit(t); return s.k === 'ativo' && s.d >= 0 && s.d <= 7; });
    const teste = ts.filter((t) => { const s = sit(t); return s.k === 'teste' && s.d >= 0 && s.d <= 3; });
    const lin = (ic, cls, n, tit, l, sub) => `<button type="button" class="ecx-sm ${cls}" data-ecgo="empresas"><span class="ic">${svg(ic, 19)}</span><span class="tx"><b>${n}</b><span>${tit}</span><small>${E(l.slice(0, 2).map((t) => t.nome).join(', ') || sub)}${l.length > 2 ? ` e mais ${l.length - 2}` : ''}</small></span>${svg(IC.seta, 16)}</button>`;
    return `<div class="ecx-ph"><div><h2>${svg(IC.predio, 18)} Na semana</h2><p class="hint">Empresas que pedem um olhar seu</p></div></div>
      <div class="ecx-sw">${lin(IC.mais, 'az', novas.length, novas.length === 1 ? 'empresa nova' : 'empresas novas', novas, 'Nenhuma nos últimos 7 dias')}${lin(IC.renova, 'am', renov.length, renov.length === 1 ? 'renovação em 7 dias' : 'renovações em 7 dias', renov, 'Nenhuma vencendo')}${lin(IC.teste, 'rx', teste.length, teste.length === 1 ? 'teste terminando' : 'testes terminando', teste, 'Nenhum teste no fim')}</div>`;
  }

  /* ---------- atalhos ---------- */
  const ATALHOS = [
    ['sup', 'Suporte', IC.chat], ['crm', 'Atendimento WhatsApp', IC.wa], ['empresas', 'Empresas', IC.predio],
    ['trein', 'Treinamento', IC.video], ['reun', 'Reuniões', IC.agenda], ['status', 'Página de status', IC.status],
    ['sug', 'Sugestões', IC.lampada], ['novid', 'Novidades', IC.novo],
  ];
  function atalhosHTML() {
    const l = ATALHOS.filter(([v]) => pode(v) && D.querySelector(`.side .nav button[data-v="${v}"]`));
    if (!l.length) return '';
    return `<div class="ecx-ph"><div><h2>${svg(IC.lista, 18)} Atalhos</h2><p class="hint">As telas que você mais usa</p></div></div><div class="ecx-at">${l.map(([v, t, ic]) => `<button type="button" data-ecgo="${v}"><span>${svg(ic, 20)}</span>${t}</button>`).join('')}</div>`;
  }

  /* ---------- dica do dia ---------- */
  const DICAS = [
    ['Responda primeiro, resolva depois', 'Uma resposta rápida, mesmo que seja "já estou olhando", acalma o cliente. O prazo de 30 minutos é para a primeira resposta.'],
    ['Chame pelo nome', 'Use o nome da pessoa na primeira mensagem. As mensagens prontas já trocam o {nome} sozinhas.'],
    ['Confirme o que entendeu', 'Antes de explicar, repita o problema em uma frase. Evita idas e voltas e mostra que você ouviu.'],
    ['Um passo por mensagem', 'Passos curtos e numerados funcionam melhor no celular do que um texto longo.'],
    ['Feche o atendimento', 'Antes de concluir, pergunte se ficou alguma dúvida. Cliente que volta três vezes na semana aparece em Clientes que voltaram muito.'],
    ['Registre o retorno', 'Prometeu chamar depois? Agende o retorno na hora. O Painel avisa quando chegar o horário.'],
    ['Escale com contexto', 'Ao chamar um colega ou escalar, escreva o que já foi tentado. Quem recebe não precisa perguntar tudo de novo.'],
    ['Erro em vários clientes', 'Se o mesmo erro aparecer em mais de uma empresa, confira a Página de status e use a mensagem pronta de falha.'],
    ['Valor e prazo sempre por escrito', 'Proposta, desconto e prazo vão por escrito no chat. Evita mal-entendido na hora da cobrança.'],
    ['Linguagem simples', 'Troque termos técnicos por palavras do dia a dia: "o ponto não salvou" é melhor que "falha de sincronização".'],
    ['Aproveite as novidades', 'Leia as novidades da semana. Muitas dúvidas dos clientes são sobre o que acabou de mudar.'],
    ['Cuide do tom', 'Cliente irritado quer ser ouvido. Agradeça a paciência, peça desculpas pelo transtorno e diga o próximo passo.'],
  ];
  function dicaHTML() {
    const i = Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / 864e5) % DICAS.length;
    const [t, x] = DICAS[i];
    return `<div class="ecx-dd"><span class="ic">${svg(IC.lampada, 20)}</span><div><small>Dica do dia</small><b>${E(t)}</b><p>${E(x)}</p></div></div>`;
  }

  /* ---------- topo ---------- */
  function topo(c) {
    const h = c.querySelector('.eqx-hello'); if (!h || h.dataset.ecx) return;
    h.dataset.ecx = '1';
    const nome = ok(() => (A.membro && A.membro.nome) || A.user.displayName || (A.user.email || '').split('@')[0], '') || '';
    const ini = String(nome).split(/[\s.]+/).filter(Boolean).slice(0, 2).map((x) => x[0].toUpperCase()).join('') || 'N';
    const k = [...c.querySelectorAll('.eq-kpis .eq-k b')].map((b) => parseInt(b.textContent, 10) || 0);
    const ret = ok(() => (A.ret || []).filter((r) => r.uid === A.uid && !r.feito && new Date(r.quando).toDateString() === new Date().toDateString()).length, 0);
    const atenc = ok(() => (A.tenants || []).filter((t) => { const s = situacao(t); return (s.k === 'ativo' && s.d <= 7) || (s.k === 'teste' && s.d <= 3) || (s.k === 'vencido' && s.d >= -30); }).length, 0);
    const pri = h.firstElementChild;
    if (pri) pri.insertAdjacentHTML('afterbegin', `<span class="ecx-av" aria-hidden="true">${E(ini)}</span>`);
    h.insertAdjacentHTML('beforeend', `<div class="ecx-hn"><div><b>${k[0] || 0}</b><span>na fila agora</span></div><div><b>${ret}</b><span>${ret === 1 ? 'retorno hoje' : 'retornos hoje'}</span></div>${pode('empresas') ? `<div><b>${atenc}</b><span>${atenc === 1 ? 'empresa pede atenção' : 'empresas pedem atenção'}</span></div>` : ''}</div>`);
  }

  /* ---------- montar na Minha central ---------- */
  X.central.push((c, cl, cr) => {
    topo(c);
    const sec = D.createElement('section'); sec.className = 'panel ecx-nov';
    const kp = c.querySelector('.eqx-kpw');
    (kp || c.querySelector('.eqx-cg')).insertAdjacentElement(kp ? 'afterend' : 'beforebegin', sec);
    desenharNovidades(sec);
    carregarNovidades().then(() => { if (sec.isConnected) desenharNovidades(sec); });
    const dica = D.createElement('section'); dica.className = 'panel ecx-dicap'; dica.innerHTML = dicaHTML();
    cr.prepend(dica);
    const at = atalhosHTML();
    if (at) { const a = D.createElement('section'); a.className = 'panel ecx-atp'; a.innerHTML = at; dica.after(a); }
    if (pode('empresas')) { const s = D.createElement('section'); s.className = 'panel ecx-semp'; s.innerHTML = semanaHTML(); const f = cl.querySelector('.eqx-fila'); if (f) f.after(s); else cl.appendChild(s); }
    c.querySelectorAll('[data-ecgo]').forEach((b) => b.onclick = () => nav(b.dataset.ecgo));
  });

  /* ---------- estilos ---------- */
  const st = D.createElement('style'); st.id = 'ecx-css';
  st.textContent = `
  body.eqx .eqx-hello{position:relative;overflow:hidden;padding:28px 30px;border-radius:22px;background:radial-gradient(80% 140% at 100% 0%,rgba(79,134,255,.45),transparent 60%),linear-gradient(125deg,#071230 0%,#0E2560 55%,#173C93 100%);box-shadow:0 18px 44px rgba(7,18,48,.25)}
  body.eqx .eqx-hello::after{content:"";position:absolute;inset:0;pointer-events:none;opacity:.5;background:repeating-radial-gradient(circle at 100% 0,rgba(255,255,255,.05) 0 1px,transparent 1px 10px)}
  body.eqx .eqx-hello>*{position:relative;z-index:1}
  .ecx-av{float:left;width:58px;height:58px;margin:2px 16px 0 0;border-radius:18px;display:grid;place-items:center;font-size:21px;font-weight:800;color:#0E2560;background:linear-gradient(135deg,#fff,#DCE6FF);box-shadow:0 8px 20px rgba(0,0,0,.25)}
  .ecx-hn{flex-basis:100%;display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:1px;margin-top:6px;border-radius:14px;overflow:hidden;background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.14)}
  .ecx-hn div{background:rgba(5,14,40,.45);padding:12px 16px}
  .ecx-hn b{display:block;font-size:24px;line-height:1.1;color:#fff}
  .ecx-hn span{font-size:12.5px;color:#C9D6F2}
  .ecx-ph{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;margin:0 0 14px}
  .ecx-ph h2{display:flex;align-items:center;gap:8px;margin:0;font-size:17px}
  .ecx-ph h2 svg{color:var(--pri)}
  .ecx-ph .hint{margin:3px 0 0}
  .ecx-cnt{font-size:11.5px;font-weight:700;color:#fff;background:var(--pri);border-radius:999px;padding:2px 9px}
  .ecx-nov{margin-bottom:18px}
  .ecx-ng{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:12px}
  .ecx-nc{position:relative;display:flex;flex-direction:column;gap:6px;text-align:left;font:inherit;color:var(--txt);background:var(--card);border:1px solid var(--line);border-radius:16px;padding:14px 16px;cursor:pointer;min-height:168px;transition:border-color .15s,box-shadow .15s,transform .15s}
  .ecx-nc:hover{border-color:var(--pri);box-shadow:0 10px 26px rgba(26,92,255,.12);transform:translateY(-1px)}
  .ecx-nc b{font-size:14.5px;line-height:1.3}
  .ecx-ntx{font-size:13px;color:var(--mut);line-height:1.45;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}
  .ecx-nq{margin-top:auto;display:flex;align-items:center;justify-content:space-between;font-size:12px;color:var(--mut)}
  .ecx-nc.sk{cursor:default;background:linear-gradient(90deg,var(--soft) 25%,var(--hover) 50%,var(--soft) 75%);background-size:200% 100%;animation:ecxsk 1.2s infinite}
  @keyframes ecxsk{to{background-position:-200% 0}}
  .ecx-nct{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
  .ecx-tag{font-size:11px;font-weight:700;letter-spacing:.03em;border-radius:999px;padding:2px 9px}
  .ecx-tag.nv{background:var(--pri-s);color:var(--pri-d)}.ecx-tag.mh{background:var(--ok-s);color:var(--ok)}.ecx-tag.cr{background:var(--warn-s);color:var(--warn)}
  .ecx-sis{font-size:11.5px;color:var(--mut)}
  .ecx-dot{position:absolute;top:14px;right:14px;width:9px;height:9px;border-radius:50%;background:var(--pri);box-shadow:0 0 0 4px var(--pri-s)}
  .ecx-dot.in{position:static;box-shadow:none;display:inline-block}
  .ecx-nm p{font-size:15px;line-height:1.6;margin:14px 0}
  .ecx-dica{display:flex;gap:10px;align-items:flex-start;font-size:13px;color:var(--mut);background:var(--soft);border:1px solid var(--line);border-radius:12px;padding:10px 12px}
  .ecx-dica svg{color:var(--pri);flex:none;margin-top:1px}
  .ecx-tf{display:flex;gap:6px;flex-wrap:wrap;margin:0 0 12px}
  .ecx-tf button{font:inherit;font-size:13px;border:1px solid var(--line);background:var(--card);color:var(--txt);border-radius:999px;padding:5px 12px;cursor:pointer}
  .ecx-tf button.on{background:var(--ink);color:#fff;border-color:var(--ink)}
  .ecx-tl{list-style:none;margin:0;padding:0;display:grid;gap:8px;max-height:60vh;overflow:auto}
  .ecx-tl button{width:100%;display:flex;flex-direction:column;gap:4px;text-align:left;font:inherit;color:var(--txt);background:var(--card);border:1px solid var(--line);border-radius:12px;padding:12px 14px;cursor:pointer}
  .ecx-tl button:hover{border-color:var(--pri)}
  .ecx-tl span{font-size:13px;color:var(--mut)}.ecx-tl small{font-size:12px;color:var(--mut)}
  .ecx-vz{color:var(--mut);font-size:14px;padding:10px 0}
  .ecx-sw{display:grid;gap:8px}
  .ecx-sm{display:flex;align-items:center;gap:14px;width:100%;text-align:left;font:inherit;color:var(--txt);background:var(--card);border:1px solid var(--line);border-radius:14px;padding:12px 14px;cursor:pointer}
  .ecx-sm:hover{border-color:var(--pri)}
  .ecx-sm .ic{width:42px;height:42px;border-radius:12px;display:grid;place-items:center;flex:none}
  .ecx-sm.az .ic{background:var(--pri-s);color:var(--pri)}.ecx-sm.am .ic{background:var(--warn-s);color:var(--warn)}.ecx-sm.rx .ic{background:#F1E9FF;color:#6D3BD8}
  html[data-theme="dark"] .ecx-sm.rx .ic{background:#2A1F4A;color:#C4A8FF}
  .ecx-sm .tx{flex:1;min-width:0;display:grid;grid-template-columns:auto 1fr;column-gap:8px;align-items:baseline}
  .ecx-sm .tx b{font-size:22px;line-height:1.1}.ecx-sm .tx span{font-size:14px;font-weight:600}
  .ecx-sm .tx small{grid-column:1/-1;font-size:12.5px;color:var(--mut);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .ecx-sm>svg{color:var(--mut);flex:none}
  .ecx-at{display:grid;grid-template-columns:repeat(auto-fill,minmax(118px,1fr));gap:8px}
  .ecx-at button{display:flex;flex-direction:column;align-items:center;gap:8px;text-align:center;font:inherit;font-size:12.5px;font-weight:600;color:var(--txt);background:var(--soft);border:1px solid var(--line);border-radius:14px;padding:14px 8px;cursor:pointer;line-height:1.25}
  .ecx-at button span{width:40px;height:40px;border-radius:12px;display:grid;place-items:center;background:var(--card);color:var(--pri);box-shadow:0 2px 8px rgba(10,23,51,.06)}
  .ecx-at button:hover{border-color:var(--pri);background:var(--pri-s)}
  .ecx-dicap{background:linear-gradient(135deg,var(--card),var(--soft))}
  .ecx-dd{display:flex;gap:14px;align-items:flex-start}
  .ecx-dd .ic{width:44px;height:44px;border-radius:14px;display:grid;place-items:center;flex:none;background:#FFF4D6;color:#A86A12}
  html[data-theme="dark"] .ecx-dd .ic{background:#3A2C10;color:#F2B34A}
  .ecx-dd small{display:block;font-size:11.5px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--mut)}
  .ecx-dd b{display:block;font-size:15.5px;margin:2px 0 4px}
  .ecx-dd p{margin:0;font-size:13.5px;color:var(--mut);line-height:1.5}
  @media (max-width:640px){body.eqx .eqx-hello{padding:22px 18px}.ecx-av{width:48px;height:48px;font-size:18px;border-radius:15px}.ecx-hn b{font-size:20px}.ecx-hn div{padding:10px 10px}.ecx-hn span{font-size:11.5px;line-height:1.3;display:block}.ecx-ng{grid-template-columns:1fr}.ecx-nc{min-height:0}}
  `;
  D.head.appendChild(st);
})();
