/* =====================================================================
   Tela Suporte (lista de chamados e Central de ajuda): visual novo e novidades (21/12/2026).
   Novidades: números do dia no topo, tempo de espera e prazo de resposta em cada chamado,
   prioridade, filtros por sistema e responsável, busca, assumir com um clique,
   prévia da última mensagem inteira, atalhos de teclado e busca na Central de ajuda.
   Os dados e o que cada botão faz são os mesmos; "Assumir" grava o mesmo responsável
   que a primeira resposta já gravava.
   Para voltar à tela anterior: tire a linha <script src="suporte-lista-adm-21dez.js"> do index.html
   (ou abra com ?supvisual=antigo no endereço).
===================================================================== */
(function () {
  'use strict';
  if (typeof vSup !== 'function') return;
  if (/supvisual=antigo/.test(location.search)) return;
  const D = document;
  const ok = (f) => { try { return f(); } catch (e) { return undefined; } };
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const svg = (d, w) => `<svg viewBox="0 0 24 24" width="${w || 18}" height="${w || 18}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const EMO = /[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{FE0F}\u{200D}]/gu;
  const semEmoji = (t) => String(t || '').replace(EMO, '').replace(/[ \t]{2,}/g, ' ').trim();
  const IC = {
    busca: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    relogio: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    alerta: '<path d="M12 3 2 21h20z"/><path d="M12 10v4M12 17.5v.5"/>',
    pessoa: '<circle cx="12" cy="8" r="3.5"/><path d="M5 20a7 7 0 0 1 14 0"/>',
    sem: '<circle cx="12" cy="8" r="3.5"/><path d="M5 20a7 7 0 0 1 14 0"/><path d="m3 3 18 18"/>',
    raio: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
    estrela: '<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2L3 9.6l6.2-.9z"/>',
    ok: '<path d="M20 6 9 17l-5-5"/>',
    seta: '<path d="m9 6 6 6-6 6"/>',
    mao: '<path d="M7 11V6a2 2 0 0 1 4 0v5"/><path d="M11 10V4a2 2 0 0 1 4 0v6"/><path d="M15 10V6a2 2 0 0 1 4 0v8a7 7 0 0 1-7 7h-1a6 6 0 0 1-5-2.7L3 14a2 2 0 0 1 3.3-2.3L7 13"/>',
    teclado: '<rect x="2.5" y="6" width="19" height="12" rx="2"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 14h10"/>',
    chat: '<path d="M4 5h16v11H8l-4 4z"/>',
    copiar: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
    abrir: '<path d="M14 4h6v6"/><path d="M20 4 10 14"/><path d="M19 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h5"/>',
    vazio: '<path d="M4 13h4l2 3h4l2-3h4"/><path d="M5 13 7 5h10l2 8v6H5z"/>'
  };
  const PRAZO = 30; /* minutos para responder, contando só o horário de atendimento */
  const ST = { bot: 'Com a OLIVIA', analise: 'Em análise', concluido: 'Concluído', cancelado: 'Cancelado' };
  const SIS = (x) => x.origem === 'recrutamento' ? 'Recrutamento' : x.origem === 'pay' ? 'NEXUM PAY' : 'NEXUM RH';
  const SIS_K = (x) => x.origem === 'recrutamento' ? 'rec' : x.origem === 'pay' ? 'pay' : 'rh';
  const ETQ_N = { duvida: 'Dúvida', erro: 'Erro', cobranca: 'Cobrança', pedido: 'Pedido', outro: 'Outro' };
  const eu = () => ok(() => emailEu()) || '';
  const meuNome = () => ok(() => nomeEu()) || 'Equipe';
  const iniciais = (s) => String(s || '?').trim().split(/\s+/).slice(0, 2).map((p) => p[0] || '').join('').toUpperCase() || '?';
  const noHorario = (d) => ok(() => emHorarioBR(new Date(d))) !== false;
  function proximaAbertura(d) { let t = new Date(d).getTime(); t = Math.ceil(t / 9e5) * 9e5; for (let i = 0; i < 4 * 24 * 4; i++, t += 9e5) if (ok(() => emHorarioBR(new Date(t))) !== false) return t; return new Date(d).getTime(); }
  const inicioPrazo = (d) => noHorario(d) ? new Date(d).getTime() : proximaAbertura(d);
  function tempo(min) {
    if (min < 1) return 'agora'; if (min < 60) return `${Math.round(min)} min`;
    const h = Math.floor(min / 60); if (h < 24) { const m = Math.round(min % 60); return m && h < 6 ? `${h} h ${m} min` : `${h} h`; }
    const d = Math.floor(h / 24); return `${d} dia${d > 1 ? 's' : ''}`;
  }
  /* quanto tempo o cliente espera: desde a primeira mensagem dele depois da última resposta da equipe */
  function espera(x) {
    if (!['analise', 'bot'].includes(x.status)) return null;
    const ms = x.msgs || []; let i = ms.length - 1; while (i >= 0 && ms[i].de !== 'dono') i--;
    const rest = ms.slice(i + 1).filter((m) => m.de === 'rh' || m.de === 'cliente'); if (!rest.length) return null;
    if (x.status === 'bot' && i < 0) return null; /* ainda com a OLIVIA, ninguém pediu atendente */
    const desde = rest[0].em; if (!desde) return null;
    const ini = inicioPrazo(desde), agora = Date.now(), min = Math.max(0, (agora - ini) / 6e4), total = (agora - new Date(desde).getTime()) / 6e4;
    return { desde, min, total, fora: ini > new Date(desde).getTime() + 6e4, ainda: ini > agora };
  }
  function prioridade(x, e) {
    const et = x.etiquetas || [];
    if ((x.escalado && x.escalado.para && x.status !== 'concluido') || (e && !e.ainda && e.min > PRAZO * 2)) return ['alta', 'Alta'];
    if ((e && !e.ainda && e.min > PRAZO) || et.includes('erro') || et.includes('cobranca') || x.cobranca) return ['media', 'Média'];
    return ['normal', 'Normal'];
  }
  function quem(x, m) {
    if (m.de === 'dono') return m.porEmail && m.porEmail === eu() ? 'Você' : (m.por || 'Equipe');
    if (m.de === 'bot') return x.origem === 'recrutamento' ? 'OLY' : 'OLIVIA';
    return m.por || String(x.nome || 'Cliente').split(' ')[0];
  }
  const atendenteDe = (x) => x.atendente || (x.atendenteEmail ? (ok(() => nomeDe(x.atendenteEmail)) || x.atendenteEmail) : '');

  const S = () => (A.svl = A.svl || { aba: A.supF && A.supF !== 'rec' ? A.supF : 'analise', sis: A.supF === 'rec' ? 'rec' : '', resp: '', q: '', ord: 'espera', max: 40, sel: '' });
  const ABAS = [['analise', 'Em análise'], ['bot', 'Com a OLIVIA'], ['meus', 'Meus'], ['semresp', 'Sem responsável'], ['concluido', 'Concluídos'], ['cancelado', 'Cancelados'], ['todos', 'Todos']];
  const abertos = (x) => x.status === 'analise' || x.status === 'bot';
  function naAba(x, k) {
    if (k === 'todos') return true; if (k === 'meus') return abertos(x) && !!x.atendenteEmail && x.atendenteEmail === eu();
    if (k === 'semresp') return x.status === 'analise' && !x.atendenteEmail && !x.atendente; return x.status === k;
  }
  function casa(x, q) {
    if (!q) return true; const n = (s) => ok(() => norm(s)) || String(s || '').toLowerCase(); const t = n(q);
    return [x.protocolo, x.empresa, x.nome, x.email, x.tid, atendenteDe(x)].some((v) => n(v).includes(t)) || (x.msgs || []).some((m) => n(m.t).includes(t));
  }

  function kpis(l) {
    const agora = Date.now(), hoje = new Date(); hoje.setHours(0, 0, 0, 0);
    const esp = l.map((x) => ({ x, e: espera(x) })).filter((y) => y.e && y.x.status === 'analise');
    const fora = esp.filter((y) => !y.e.ainda && y.e.min > PRAZO).length;
    const velho = esp.reduce((a, y) => Math.max(a, y.e.ainda ? 0 : y.e.min), 0);
    const semResp = l.filter((x) => naAba(x, 'semresp')).length;
    const sete = agora - 7 * 864e5, tempos = [];
    l.forEach((x) => { if (!x.criadoEm || new Date(x.criadoEm).getTime() < sete) return; const ms = x.msgs || []; const c = ms.find((m) => m.de === 'rh' || m.de === 'cliente'), r = ms.find((m) => m.de === 'dono' && c && m.em > c.em);
      const pediu = ms.findIndex((m) => m.de === 'bot' && /atendente/i.test(m.t || '')); const base = pediu >= 0 ? ms[pediu].em : c && c.em; if (base && r) tempos.push(Math.max(0, (new Date(r.em).getTime() - inicioPrazo(base)) / 6e4)); });
    const media = tempos.length ? tempos.reduce((a, b) => a + b, 0) / tempos.length : null;
    const concl = l.filter((x) => x.status === 'concluido' && x.concluidoEm && new Date(x.concluidoEm) >= hoje).length;
    const av = l.filter((x) => x.avaliacao && x.avaliacao.nota && x.avaliacao.em ? new Date(x.avaliacao.em).getTime() > agora - 30 * 864e5 : x.avaliacao && x.avaliacao.nota);
    const nota = av.length ? av.reduce((a, x) => a + (+x.avaliacao.nota || 0), 0) / av.length : null;
    const card = (cls, ic, n, t, s, aba) => `<button type="button" class="svl-k ${cls}" ${aba ? `data-svk="${aba}"` : 'disabled'}><span class="svl-ki">${svg(ic, 18)}</span><b>${n}</b><span>${t}</span>${s ? `<small>${s}</small>` : ''}</button>`;
    return `<div class="svl-ks">
      ${card(fora ? 'bad' : esp.length ? 'warn' : 'ok', IC.relogio, esp.length, 'Esperando resposta', esp.length ? (fora ? `${fora} fora do prazo de ${PRAZO} min` : `o mais antigo há ${tempo(velho)}`) : 'Ninguém esperando', 'analise')}
      ${card(semResp ? 'warn' : 'ok', IC.sem, semResp, 'Sem responsável', semResp ? 'Assuma com um clique' : 'Todos com alguém', 'semresp')}
      ${card('pri', IC.raio, media == null ? '—' : tempo(media), '1ª resposta, em média', 'últimos 7 dias, no horário', '')}
      ${card('ok', IC.ok, concl, 'Concluídos hoje', nota == null ? 'sem avaliações ainda' : `nota média ${nota.toFixed(1).replace('.', ',')} de 5`, 'concluido')}
    </div>`;
  }

  function linha(x, s) {
    const ms = x.msgs || [], u = ms[ms.length - 1] || {}, e = espera(x), [pk, pn] = prioridade(x, e), at = atendenteDe(x);
    const prev = semEmoji(u.t || '').replace(/\s+/g, ' ');
    const espTxt = e ? (e.ainda ? `Chegou fora do horário · prazo começa ${new Date(inicioPrazo(e.desde)).toLocaleString('pt-BR', { weekday: 'short', hour: '2-digit', minute: '2-digit' })}` : `Esperando há ${tempo(e.min)}${e.fora ? ' · chegou fora do horário' : ''}`) : '';
    const espCls = !e ? '' : e.ainda ? 'neu' : e.min > PRAZO ? 'bad' : e.min > PRAZO / 2 ? 'warn' : 'ok';
    const barra = e && !e.ainda ? Math.min(100, Math.round(e.min / PRAZO * 100)) : 0;
    const quando = u.em ? new Date(u.em) : null;
    const quandoTxt = quando ? (Date.now() - quando.getTime() < 864e5 && new Date().toDateString() === quando.toDateString() ? quando.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) : quando.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })) : '';
    return `<li class="svl-r${x.naoLidoDono ? ' nova' : ''}${s.sel === x.protocolo ? ' sel' : ''}" data-svp="${esc(x.protocolo)}" tabindex="-1">
      <span class="svl-av ${SIS_K(x)}" aria-hidden="true">${esc(iniciais(x.empresa || x.nome))}</span>
      <div class="svl-m">
        <div class="svl-l1"><b class="svl-emp">${esc(x.empresa || 'Cliente')}</b><span class="svl-sis ${SIS_K(x)}">${SIS(x)}</span>${x.naoLidoDono ? '<span class="svl-nv">Nova mensagem</span>' : ''}<span class="svl-hr">${esc(quandoTxt)}</span></div>
        <div class="svl-l2"><span>${esc(x.nome || '')}</span><span class="svl-dotsep">·</span><span class="svl-pr">Protocolo ${esc(x.protocolo)}</span>${(x.etiquetas || []).map((k) => `<span class="svl-tg">${esc(ETQ_N[k] || k)}</span>`).join('')}</div>
        <p class="svl-pv" title="${esc(prev)}"><b>${esc(quem(x, u))}:</b> ${esc(prev) || '<i>sem texto</i>'}</p>
        ${e ? `<div class="svl-esp ${espCls}">${svg(IC.relogio, 13)}<span>${esc(espTxt)}</span>${barra ? `<i class="svl-bar" aria-hidden="true"><i style="width:${barra}%"></i></i>` : ''}</div>` : ''}
      </div>
      <div class="svl-d">
        <span class="svl-st ${x.status}">${ST[x.status] || x.status}</span>
        ${abertos(x) ? `<span class="svl-pri ${pk}" title="Prioridade ${pn}">${pk === 'alta' ? svg(IC.alerta, 12) : ''}Prioridade ${pn.toLowerCase()}</span>` : ''}
        ${at ? `<span class="svl-resp" title="Responsável">${svg(IC.pessoa, 13)}${esc(at)}</span>` : abertos(x) ? `<button type="button" class="btn sec sm svl-as" data-sva="${esc(x.protocolo)}" title="Ficar como responsável (A)">${svg(IC.mao, 14)}Assumir</button>` : ''}
      </div>
    </li>`;
  }

  let ultimoEl = null;
  function vSupNovo(el) { el.innerHTML = '<div class="svl-root"></div>'; render(el.firstChild); }
  function render(el) {
    ultimoEl = el; const s = S();
    const foco = D.activeElement && D.activeElement.id === 'svl-q' ? [D.activeElement.selectionStart, D.activeElement.selectionEnd] : null;
    const all = (A.sup || []).slice();
    const base = all.filter((x) => (!s.sis || SIS_K(x) === s.sis) && (!s.resp || (s.resp === '-' ? !x.atendenteEmail && !x.atendente : (x.atendenteEmail || x.atendente) === s.resp)) && casa(x, s.q));
    const cont = (k) => base.filter((x) => naAba(x, k)).length;
    let vis = base.filter((x) => naAba(x, s.aba));
    const ord = s.ord;
    vis.sort((a, b) => {
      if (ord === 'recentes') return (b.atualizadoEm || '').localeCompare(a.atualizadoEm || '');
      if (ord === 'prioridade') { const r = { alta: 0, media: 1, normal: 2 }; const d = r[prioridade(a, espera(a))[0]] - r[prioridade(b, espera(b))[0]]; if (d) return d; }
      const ea = espera(a), eb = espera(b); if (ea && !eb) return -1; if (eb && !ea) return 1; if (ea && eb) return (ea.ainda - eb.ainda) || (eb.min - ea.min);
      return ((b.naoLidoDono ? 1 : 0) - (a.naoLidoDono ? 1 : 0)) || (b.atualizadoEm || '').localeCompare(a.atualizadoEm || '');
    });
    const total = vis.length; vis = vis.slice(0, s.max);
    const resps = [...new Map(all.filter((x) => x.atendenteEmail || x.atendente).map((x) => [x.atendenteEmail || x.atendente, atendenteDe(x)])).entries()].sort((a, b) => String(a[1]).localeCompare(String(b[1])));
    const opt = (v, t, cur) => `<option value="${esc(v)}"${v === cur ? ' selected' : ''}>${esc(t)}</option>`;
    el.innerHTML = `<section class="svl" aria-label="Chamados do suporte">
      ${kpis(all)}
      <div class="svl-p">
        <div class="svl-top">
          <div class="svl-tabs" role="tablist" aria-label="Situação">${ABAS.map(([k, t], i) => `<button type="button" role="tab" aria-selected="${s.aba === k}" class="${s.aba === k ? 'on' : ''}" data-svt="${k}" title="${t} (${i + 1})">${t}<i>${cont(k)}</i></button>`).join('')}</div>
        </div>
        <div class="svl-f">
          <label class="svl-q">${svg(IC.busca, 16)}<input id="svl-q" type="search" placeholder="Buscar protocolo, empresa, pessoa ou mensagem" value="${esc(s.q)}" aria-label="Buscar chamados" autocomplete="off"><kbd>/</kbd></label>
          <select class="inp svl-sel" id="svl-sis" aria-label="Sistema">${opt('', 'Todos os sistemas', s.sis)}${opt('rh', 'NEXUM RH', s.sis)}${opt('rec', 'Recrutamento', s.sis)}${opt('pay', 'NEXUM PAY', s.sis)}</select>
          <select class="inp svl-sel" id="svl-resp" aria-label="Responsável">${opt('', 'Todos os responsáveis', s.resp)}${opt('-', 'Sem responsável', s.resp)}${resps.map(([k, n]) => opt(k, k === eu() ? `${n} (você)` : n, s.resp)).join('')}</select>
          <select class="inp svl-sel" id="svl-ord" aria-label="Ordenar">${opt('espera', 'Quem espera há mais tempo', s.ord)}${opt('prioridade', 'Prioridade', s.ord)}${opt('recentes', 'Mais recentes', s.ord)}</select>
        </div>
        ${A.supErro ? '<p class="svl-err">Não foi possível ler os atendimentos. Publique o firestore.rules mais recente.</p>' : ''}
        ${vis.length ? `<ul class="svl-l" role="list">${vis.map((x) => linha(x, s)).join('')}</ul>${total > vis.length ? `<button type="button" class="btn sec svl-mais" data-svm>Mostrar mais ${Math.min(40, total - vis.length)} de ${total - vis.length}</button>` : ''}`
          : `<div class="svl-vz">${svg(IC.vazio, 30)}<b>${s.q || s.sis || s.resp ? 'Nenhum chamado com esses filtros' : s.aba === 'analise' ? 'Nenhum chamado em análise' : 'Nenhum chamado aqui'}</b><span>${s.q || s.sis || s.resp ? 'Limpe a busca ou troque os filtros.' : 'Quando um cliente pedir atendente, o chamado aparece aqui.'}</span>${s.q || s.sis || s.resp ? '<button type="button" class="btn sec sm" data-svlimpa>Limpar filtros</button>' : ''}</div>`}
        <div class="svl-kb">${svg(IC.teclado, 14)}<span>Atalhos: <kbd>/</kbd> buscar · <kbd>J</kbd> <kbd>K</kbd> descer e subir · <kbd>Enter</kbd> abrir · <kbd>A</kbd> assumir · <kbd>1</kbd> a <kbd>7</kbd> abas</span><span class="svl-pz">${svg(IC.relogio, 13)} Prazo de resposta: ${PRAZO} min no horário de atendimento</span></div>
      </div>
    </section>`;
    const q = el.querySelector('#svl-q'); let tq;
    q.oninput = () => { clearTimeout(tq); tq = setTimeout(() => { s.q = q.value; s.max = 40; render(el); }, 180); };
    q.onkeydown = (e) => { if (e.key === 'Escape') { if (q.value) { q.value = ''; s.q = ''; render(el); } else q.blur(); } if (e.key === 'ArrowDown' || e.key === 'Enter') { e.preventDefault(); q.blur(); mover(1); } };
    if (foco) { q.focus(); ok(() => q.setSelectionRange(foco[0], foco[1])); }
    el.querySelector('#svl-sis').onchange = (e) => { s.sis = e.target.value; s.max = 40; render(el); };
    el.querySelector('#svl-resp').onchange = (e) => { s.resp = e.target.value; s.max = 40; render(el); };
    el.querySelector('#svl-ord').onchange = (e) => { s.ord = e.target.value; render(el); };
    el.querySelectorAll('[data-svt]').forEach((b) => b.onclick = () => { s.aba = b.dataset.svt; s.max = 40; s.sel = ''; if (['analise', 'bot', 'concluido', 'cancelado', 'todos'].includes(s.aba)) A.supF = s.aba; render(el); });
    el.querySelectorAll('[data-svk]').forEach((b) => b.onclick = () => { s.aba = b.dataset.svk; s.resp = ''; s.max = 40; render(el); });
    el.querySelectorAll('[data-svp]').forEach((li) => li.onclick = (e) => { if (e.target.closest('[data-sva]')) return; s.sel = li.dataset.svp; supChat(li.dataset.svp); });
    el.querySelectorAll('[data-sva]').forEach((b) => b.onclick = (e) => { e.stopPropagation(); assumir(b.dataset.sva, b); });
    const mm = el.querySelector('[data-svm]'); if (mm) mm.onclick = () => { s.max += 40; render(el); };
    const lp = el.querySelector('[data-svlimpa]'); if (lp) lp.onclick = () => { s.q = ''; s.sis = ''; s.resp = ''; render(el); };
  }
  async function assumir(prot, b) {
    const x = (A.sup || []).find((y) => y.protocolo === prot); if (!x) return;
    if (b) { b.disabled = true; b.innerHTML = 'Assumindo…'; }
    try {
      await FB.db.doc(`suporte/${prot}`).update({ atendente: meuNome(), atendenteEmail: eu() });
      x.atendente = meuNome(); x.atendenteEmail = eu(); ok(() => toast(`Você é o responsável pelo protocolo ${prot}.`)); ok(() => logEq('sup-assumir', `Assumiu o protocolo ${prot} · ${x.empresa || ''}`));
      if (ultimoEl && ultimoEl.isConnected) render(ultimoEl);
    } catch (e) { ok(() => toast('Não foi possível assumir: ' + (e.code || e.message), true)); if (b) { b.disabled = false; b.innerHTML = svg(IC.mao, 14) + 'Assumir'; } }
  }
  function linhas() { return ultimoEl && ultimoEl.isConnected ? [...ultimoEl.querySelectorAll('[data-svp]')] : []; }
  function mover(d) {
    const l = linhas(); if (!l.length) return; let i = l.findIndex((x) => x.classList.contains('sel')); i = i < 0 ? (d > 0 ? 0 : l.length - 1) : Math.max(0, Math.min(l.length - 1, i + d));
    l.forEach((x) => x.classList.remove('sel')); l[i].classList.add('sel'); S().sel = l[i].dataset.svp; l[i].focus({ preventScroll: true }); l[i].scrollIntoView({ block: 'nearest' });
  }
  window.addEventListener('keydown', (e) => {
    if (!ultimoEl || !ultimoEl.isConnected || A.view !== 'sup') return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const t = e.target; if (t && (t.closest('input,textarea,select,[contenteditable="true"]'))) return;
    const mr = D.getElementById('modal-root'); if (mr && mr.innerHTML.trim()) return;
    const k = e.key;
    if (k === '/') { e.preventDefault(); e.stopImmediatePropagation(); const q = ultimoEl.querySelector('#svl-q'); if (q) q.focus(); return; }
    if (k === 'j' || k === 'J' || k === 'ArrowDown') { if (k === 'ArrowDown' && !ultimoEl.querySelector('.svl-r.sel')) return; e.preventDefault(); mover(1); return; }
    if (k === 'k' || k === 'K' || (k === 'ArrowUp' && ultimoEl.querySelector('.svl-r.sel'))) { e.preventDefault(); mover(-1); return; }
    const sel = ultimoEl.querySelector('.svl-r.sel');
    if (k === 'Enter' && sel) { e.preventDefault(); supChat(sel.dataset.svp); return; }
    if ((k === 'a' || k === 'A') && sel) { const b = sel.querySelector('[data-sva]'); if (b) { e.preventDefault(); assumir(sel.dataset.svp, b); } return; }
    if (/^[1-7]$/.test(k)) { const ab = ABAS[+k - 1]; if (ab) { e.preventDefault(); const s = S(); s.aba = ab[0]; s.max = 40; render(ultimoEl); } }
  }, true);
  setInterval(() => { if (ultimoEl && ultimoEl.isConnected && A.view === 'sup' && !(D.activeElement && D.activeElement.id === 'svl-q')) ok(() => render(ultimoEl)); }, 60000);

  vSup = vSupNovo;

  /* Central de ajuda: busca e visual */
  if (typeof centralAjuda === 'function') {
    const _ca = centralAjuda;
    centralAjuda = function (el) {
      const r = _ca.apply(this, arguments);
      ok(() => {
        const p = el.querySelector('#ca-p'); if (!p || p.querySelector('.svl-cq')) return;
        p.classList.add('svl-ca');
        const h2 = p.querySelector('h2'); if (h2) h2.insertAdjacentHTML('afterend', `<label class="svl-q svl-cq">${svg(IC.busca, 16)}<input type="search" placeholder="Buscar link, guia ou resposta pronta" aria-label="Buscar na Central de ajuda" value="${esc(A.svlCa || '')}"></label>`);
        const inp = p.querySelector('.svl-cq input');
        const filtra = () => { const t = (ok(() => norm(inp.value)) || inp.value.toLowerCase()).trim(); A.svlCa = inp.value; let n = 0;
          p.querySelectorAll('.ca-l, .ca-d, .ca-b li').forEach((it) => { const v = !t || (ok(() => norm(it.textContent)) || it.textContent.toLowerCase()).includes(t); it.hidden = !v; if (v) n++; });
          p.querySelectorAll('.ca-h').forEach((h) => { const ul = h.nextElementSibling; if (ul && ul.tagName === 'UL') h.hidden = ![...ul.children].some((c) => !c.hidden); });
          let vz = p.querySelector('.svl-cvz'); if (t && !n) { if (!vz) p.querySelector('.ca-b').insertAdjacentHTML('beforeend', '<p class="svl-cvz">Nada encontrado nesta aba. Tente outra palavra ou outra aba.</p>'); } else if (vz) vz.remove(); };
        inp.oninput = filtra; if (inp.value) filtra();
        const foco = A.svlCaFoco; if (foco) { A.svlCaFoco = 0; inp.focus(); }
        p.querySelectorAll('[data-ca]').forEach((b) => b.addEventListener('click', () => { A.svlCaFoco = D.activeElement === inp ? 1 : 0; }, true));
        /* botões Abrir e Copiar com ícone */
        p.querySelectorAll('.ca-l .btn').forEach((b) => { if (b.querySelector('svg')) return; const t = b.textContent.trim(); if (/^copiar$/i.test(t)) b.innerHTML = svg(IC.copiar, 14) + '<span>Copiar</span>'; else if (/^abrir$/i.test(t)) b.innerHTML = svg(IC.abrir, 14) + '<span>Abrir</span>'; });
      });
      return r;
    };
  }

  const css = D.createElement('style'); css.id = 'svl-css';
  css.textContent = `
.svl{display:flex;flex-direction:column;gap:16px;margin-bottom:16px}
.svl-ks{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}
.svl-k{all:unset;box-sizing:border-box;position:relative;display:grid;grid-template-columns:auto 1fr;grid-template-rows:auto auto auto;column-gap:12px;align-items:center;padding:14px 16px;border:1px solid var(--line);border-radius:14px;background:var(--card);cursor:pointer;transition:border-color .15s,transform .15s,box-shadow .15s;min-width:0}
.svl-k:disabled{cursor:default}
.svl-k:not(:disabled):hover{border-color:var(--kc);box-shadow:0 6px 18px rgba(15,23,42,.06);transform:translateY(-1px)}
.svl-k:focus-visible{outline:2px solid var(--pri,#1F5FE8);outline-offset:2px}
.svl-k{--kc:var(--pri,#1F5FE8)}.svl-k.ok{--kc:#16A34A}.svl-k.warn{--kc:#D97706}.svl-k.bad{--kc:#DC2626}
.svl-ki{grid-row:1/4;display:grid;place-items:center;width:40px;height:40px;border-radius:12px;color:var(--kc);background:color-mix(in srgb,var(--kc) 12%,transparent)}
.svl-k b{font-size:24px;line-height:1.1;font-weight:700;letter-spacing:-.02em;color:var(--txt)}
.svl-k>span:not(.svl-ki){font-size:13px;font-weight:600;color:var(--txt)}
.svl-k small{font-size:12px;color:var(--mut);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.svl-k.bad small{color:var(--bad,#DC2626);font-weight:600}
.svl-p{border:1px solid var(--line);border-radius:18px;background:var(--card);padding:18px 18px 12px;box-shadow:var(--sh1,0 1px 2px rgba(15,23,42,.05))}
.svl-tabs{display:flex;gap:4px;padding:4px;border-radius:12px;background:var(--soft);overflow-x:auto;scrollbar-width:none}
.svl-tabs::-webkit-scrollbar{display:none}
.svl-tabs button{all:unset;flex:none;display:inline-flex;align-items:center;gap:7px;padding:8px 13px;border-radius:9px;font-size:13.5px;font-weight:600;color:var(--mut);cursor:pointer;white-space:nowrap}
.svl-tabs button i{font-style:normal;min-width:20px;padding:0 6px;border-radius:99px;background:color-mix(in srgb,var(--mut) 14%,transparent);font-size:11.5px;line-height:19px;text-align:center}
.svl-tabs button:hover{color:var(--txt)}
.svl-tabs button.on{background:var(--card);color:var(--txt);box-shadow:0 1px 3px rgba(15,23,42,.12)}
.svl-tabs button.on i{background:var(--pri,#1F5FE8);color:#fff}
.svl-tabs button:focus-visible{outline:2px solid var(--pri,#1F5FE8)}
.svl-f{display:flex;gap:8px;flex-wrap:wrap;margin:14px 0 6px}
.svl-q{position:relative;flex:1 1 280px;display:flex;align-items:center;min-width:0}
.svl-q>svg{position:absolute;left:12px;color:var(--mut);pointer-events:none}
.svl-q input{width:100%;min-height:40px;padding:8px 40px 8px 38px;border:1px solid var(--line);border-radius:11px;background:var(--card);color:var(--txt);font:500 14px var(--f,inherit);box-sizing:border-box}
.svl-q input:focus{outline:0;border-color:var(--pri,#1F5FE8);box-shadow:0 0 0 3px color-mix(in srgb,var(--pri,#1F5FE8) 15%,transparent)}
.svl-q kbd{position:absolute;right:10px;font:600 11px var(--f,inherit);color:var(--mut);border:1px solid var(--line);border-radius:6px;padding:1px 6px;background:var(--soft)}
.svl-sel{width:auto!important;min-height:40px;border-radius:11px!important;font-size:13.5px!important;flex:0 1 auto;max-width:100%}
.svl-l{list-style:none;margin:6px 0 0;padding:0;display:flex;flex-direction:column}
.svl-r{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:14px;align-items:start;padding:14px 12px;border-radius:12px;cursor:pointer;border:1px solid transparent;position:relative;outline:0}
.svl-r+.svl-r{margin-top:2px}
.svl-r::after{content:"";position:absolute;left:12px;right:12px;bottom:-2px;height:1px;background:var(--line)}
.svl-r:last-child::after{display:none}
.svl-r:hover{background:var(--soft)}
.svl-r.sel{border-color:var(--pri,#1F5FE8);background:color-mix(in srgb,var(--pri,#1F5FE8) 5%,var(--card))}
.svl-r.nova::before{content:"";position:absolute;left:2px;top:22px;width:7px;height:7px;border-radius:50%;background:var(--pri,#1F5FE8)}
.svl-av{display:grid;place-items:center;width:40px;height:40px;border-radius:12px;font-weight:700;font-size:13.5px;color:#1F5FE8;background:#E8F0FF}
.svl-av.rec{color:#B45309;background:#FEF3E2}.svl-av.pay{color:#047857;background:#E3F7EE}
html[data-theme="dark"] .svl-av{background:#15294F;color:#8FB4FF}html[data-theme="dark"] .svl-av.rec{background:#3A2C10;color:#F2B34A}html[data-theme="dark"] .svl-av.pay{background:#123326;color:#3BD48C}
.svl-m{min-width:0;display:flex;flex-direction:column;gap:3px}
.svl-l1{display:flex;align-items:center;gap:8px;min-width:0}
.svl-emp{font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:var(--txt)}
.svl-sis{flex:none;font-size:11px;font-weight:700;letter-spacing:.02em;padding:2px 8px;border-radius:99px;color:#1F5FE8;background:#E8F0FF}
.svl-sis.rec{color:#B45309;background:#FEF3E2}.svl-sis.pay{color:#047857;background:#E3F7EE}
html[data-theme="dark"] .svl-sis{background:#15294F;color:#8FB4FF}html[data-theme="dark"] .svl-sis.rec{background:#3A2C10;color:#F2B34A}html[data-theme="dark"] .svl-sis.pay{background:#123326;color:#3BD48C}
.svl-nv{flex:none;font-size:11px;font-weight:700;color:#fff;background:var(--pri,#1F5FE8);padding:2px 8px;border-radius:99px}
.svl-l1 .svl-hr{margin-left:auto;font-size:12px;color:var(--mut);font-weight:500;flex:none}
.svl-l2{display:flex;align-items:center;gap:6px;flex-wrap:wrap;font-size:12.5px;color:var(--mut)}
.svl-dotsep{opacity:.6}
.svl-tg{font-size:11px;font-weight:600;padding:1px 8px;border-radius:99px;border:1px solid var(--line);color:var(--txt);background:var(--card)}
.svl-pv{margin:4px 0 0;font-size:13.5px;line-height:1.45;color:var(--txt);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;overflow-wrap:anywhere}
.svl-pv b{font-weight:600;color:var(--mut)}
.svl-esp{display:flex;align-items:center;gap:6px;margin-top:6px;font-size:12px;font-weight:600;--ec:#16A34A;color:var(--ec)}
.svl-esp.warn{--ec:#D97706}.svl-esp.bad{--ec:#DC2626}.svl-esp.neu{--ec:var(--mut)}
.svl-bar{display:inline-block;width:70px;height:5px;border-radius:99px;background:color-mix(in srgb,var(--ec) 18%,transparent);overflow:hidden}
.svl-bar i{display:block;height:100%;background:var(--ec);border-radius:99px}
.svl-d{display:flex;flex-direction:column;align-items:flex-end;gap:6px;min-width:150px}
.svl-st{font-size:12px;font-weight:600;padding:3px 10px;border-radius:99px;display:inline-flex;align-items:center;gap:6px;white-space:nowrap}
.svl-st::before{content:"";width:7px;height:7px;border-radius:50%;background:currentColor}
.svl-st.analise{color:#B45309;background:#FEF3E2}.svl-st.bot{color:#4F46E5;background:#EEF0FF}.svl-st.concluido{color:#15803D;background:#E5F6EC}.svl-st.cancelado{color:#B91C1C;background:#FDECEC}
html[data-theme="dark"] .svl-st.analise{background:#3A2C10;color:#F2B34A}html[data-theme="dark"] .svl-st.bot{background:#1E2450;color:#A5B4FC}html[data-theme="dark"] .svl-st.concluido{background:#123326;color:#3BD48C}html[data-theme="dark"] .svl-st.cancelado{background:#3D1717;color:#FF7A7A}
.svl-pri{display:inline-flex;align-items:center;gap:4px;font-size:11.5px;font-weight:600;color:var(--mut);white-space:nowrap}
.svl-pri.alta{color:#DC2626}.svl-pri.media{color:#D97706}
.svl-resp{display:inline-flex;align-items:center;gap:5px;font-size:12.5px;color:var(--mut);max-width:170px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.svl-as{display:inline-flex;align-items:center;gap:6px;min-height:32px;padding:4px 12px;border-radius:9px;font-size:12.5px}
.svl-mais{display:block;margin:10px auto 4px}
.svl-vz{display:flex;flex-direction:column;align-items:center;gap:6px;padding:36px 16px;text-align:center;color:var(--mut)}
.svl-vz b{color:var(--txt);font-size:15px}.svl-vz span{font-size:13px}.svl-vz svg{color:var(--mut);opacity:.7}
.svl-err{color:var(--bad,#DC2626);font-size:13px}
.svl-kb{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-top:10px;padding-top:10px;border-top:1px solid var(--line);font-size:12px;color:var(--mut)}
.svl-kb kbd{font:600 11px var(--f,inherit);border:1px solid var(--line);border-bottom-width:2px;border-radius:5px;padding:0 5px;background:var(--soft);color:var(--txt)}
.svl-pz{margin-left:auto;display:inline-flex;align-items:center;gap:5px}
/* Central de ajuda */
#ca-p.svl-ca{border-radius:18px}#ca-p.svl-ca .ca-g{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}#ca-p.svl-ca .ca-g>*{min-width:0}
#ca-p.svl-ca .svl-cq{margin:0 0 12px;flex:none;max-width:520px}
#ca-p.svl-ca .ca-tabs{border-bottom:0;gap:4px;padding:4px;border-radius:12px;background:var(--soft);display:inline-flex;max-width:100%}
#ca-p.svl-ca .ca-tabs button{border:0;border-radius:9px;padding:8px 13px;font-size:13.5px}
#ca-p.svl-ca .ca-tabs button.on{background:var(--card);color:var(--txt);box-shadow:0 1px 3px rgba(15,23,42,.12)}
#ca-p.svl-ca .ca-l{padding:10px 12px;border:1px solid var(--line);border-radius:12px;margin-bottom:8px;background:var(--card);transition:border-color .15s}
#ca-p.svl-ca .ca-l:hover{border-color:color-mix(in srgb,var(--pri,#1F5FE8) 45%,var(--line))}
#ca-p.svl-ca .ca-l:last-child{border-bottom:1px solid var(--line)}
#ca-p.svl-ca .ca-l .btn{display:inline-flex;align-items:center;gap:5px;min-height:32px;border-radius:9px}
#ca-p.svl-ca .ca-d{border-radius:12px;padding:10px 14px}
#ca-p.svl-ca .ca-h{margin:8px 0 8px}
.svl-cvz{color:var(--mut);font-size:13px;margin:8px 0}
@media (max-width:1100px){.svl-ks{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media (max-width:720px){
  .svl-p{padding:12px 10px 10px;border-radius:14px}
  .svl-k{padding:12px}.svl-ki{width:34px;height:34px}.svl-k b{font-size:20px}.svl-k small{white-space:normal}
  .svl-f{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}.svl-f .svl-q{grid-column:1/-1}.svl-f .svl-sel{width:100%!important;min-width:0;font-size:12.5px!important;padding-left:8px!important;padding-right:22px!important;text-overflow:ellipsis}
  .svl-r{grid-template-columns:auto minmax(0,1fr);gap:10px;padding:12px 8px}
  .svl-d{grid-column:2;flex-direction:row;flex-wrap:wrap;align-items:center;justify-content:flex-start;min-width:0}
  .svl-av{width:36px;height:36px}
  .svl-kb{display:none}
}
@media (max-width:420px){.svl-ks{gap:8px}.svl-k{grid-template-columns:1fr}.svl-ki{display:none}}
`;
  D.head.appendChild(css);
})();
