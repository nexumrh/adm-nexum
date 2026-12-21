/* =====================================================================
   Reuniões de treinamento e Demonstrações agendadas: visual novo (21/12)
   Só aparência e organização: os dados, os convites, o Meet, a presença,
   o modo apresentador e os botões continuam os mesmos de antes.
   - Reuniões: resumo no topo, próximas em cartões com data, calendário do
     mês, "registre como foi" para as que já passaram e anteriores em lista.
   - Agendar/Editar reunião: o mesmo formulário, separado em etapas.
   - Demonstrações: resumo, cartões com o lead e os botões de WhatsApp,
     horários disponíveis num quadro próprio.
   Voltar: tirar a linha <script> deste arquivo do index.html
   (ou abrir com ?reunvisual=antigo).
   ===================================================================== */
(function () {
  'use strict';
  if (window.__rdv21 || /[?&]reunvisual=antigo\b/.test(location.search)) return;
  if (typeof vReun !== 'function' || typeof reunCarregar !== 'function') return;
  window.__rdv21 = true;
  const D = document, TZ = 'America/Sao_Paulo';
  const q = (s, r) => (r || D).querySelector(s), qa = (s, r) => [...(r || D).querySelectorAll(s)];
  const eng = e => { try { self.__eng && __eng(e); } catch (x) { } };
  const S = p => `<svg class="rdv-i" viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
  const IC = {
    cal: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>', mais: '<path d="M12 5v14M5 12h14"/>', video: '<rect x="2" y="6" width="14" height="12" rx="2"/><path d="m16 10 6-3v10l-6-3z"/>',
    wa: '<path d="M21 11.5a8.4 8.4 0 0 1-12.4 7.4L3 21l2.1-5.4A8.4 8.4 0 1 1 21 11.5z"/>', copiar: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1"/>',
    olho: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>', pessoas: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>',
    lapis: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>', play: '<polygon points="6 4 20 12 6 20 6 4"/>', relogio: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    ok: '<path d="M20 6 9 17l-5-5"/>', x: '<path d="M18 6 6 18M6 6l12 12"/>', estrela: '<path d="M12 3l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.4 6.8 19.1l1-5.8L3.5 9.2l5.9-.9z"/>', alerta: '<path d="M12 9v4M12 17h.01"/><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/>',
    pontos: '<circle cx="5" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="19" cy="12" r="1.4"/>', link: '<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>',
    sino: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/>', empresa: '<path d="M3 21h18M5 21V7l8-4v18M19 21V11l-6-4"/>', fone: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/>',
    livro: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z"/><path d="M4 19.5V21h16"/>'
  };
  const dia = s => new Date(s).toLocaleDateString('pt-BR', { timeZone: TZ, day: '2-digit' });
  const mesC = s => new Date(s).toLocaleDateString('pt-BR', { timeZone: TZ, month: 'short' }).replace('.', '');
  const semC = s => new Date(s).toLocaleDateString('pt-BR', { timeZone: TZ, weekday: 'short' }).replace('.', '');
  const hora = s => new Date(s).toLocaleTimeString('pt-BR', { timeZone: TZ, hour: '2-digit', minute: '2-digit' });
  const chaveDia = s => new Date(s).toLocaleDateString('en-CA', { timeZone: TZ });
  function falta(ms) {
    const agora = Date.now(), d = ms - agora, hojeK = chaveDia(agora), k = chaveDia(ms);
    if (d < 0) return { t: 'Começou', c: 'live' };
    if (d < 36e5) return { t: `Em ${Math.max(1, Math.round(d / 6e4))} min`, c: 'live' };
    if (k === hojeK) return { t: 'Hoje', c: 'hoje' };
    if (k === chaveDia(agora + 864e5)) return { t: 'Amanhã', c: 'perto' };
    const dd = Math.round((new Date(k + 'T12:00:00Z') - new Date(hojeK + 'T12:00:00Z')) / 864e5); return { t: `Em ${dd} dias`, c: dd <= 7 ? 'perto' : '' };
  }
  const empresaNome = tid => ((A.tenants || []).find(x => x.id === tid) || {}).nome;
  const fecharMenus = (el, exceto) => qa('.rdv-mn[open]', el).forEach(o => { if (o !== exceto) o.open = false; });

  function calendario(itens, campoQuando, rotulo) {
    const hj = new Date(), base = new Date(hj.toLocaleDateString('en-CA', { timeZone: TZ }) + 'T12:00:00');
    const ano = base.getFullYear(), mes = base.getMonth(), ini = new Date(ano, mes, 1), dias = new Date(ano, mes + 1, 0).getDate(), off = ini.getDay(), hojeD = base.getDate();
    const por = {}; itens.forEach(r => { const k = chaveDia(r[campoQuando]); if (k.slice(0, 7) === `${ano}-${String(mes + 1).padStart(2, '0')}`) (por[+k.slice(8)] = por[+k.slice(8)] || []).push(r); });
    const nome = base.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
    return `<div class="rdv-cal"><div class="rdv-calh"><b>${esc(nome.charAt(0).toUpperCase() + nome.slice(1))}</b><span>${itens.filter(r => chaveDia(r[campoQuando]).slice(0, 7) === `${ano}-${String(mes + 1).padStart(2, '0')}`).length} ${rotulo}</span></div>
      <div class="rdv-calg">${['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map(x => `<span class="w">${x}</span>`).join('')}${'<span></span>'.repeat(off)}${Array.from({ length: dias }, (_, i) => i + 1).map(d => { const rs = por[d] || []; return `<span class="d${d === hojeD ? ' hj' : ''}${rs.length ? ' tem' : ''}${d < hojeD ? ' rdv-pas2' : ''}" title="${rs.length ? esc(rs.map(r => hora(r[campoQuando]) + ' ' + (r.titulo || r.nome || '')).join(' · ')) : ''}">${d}${rs.length ? `<i>${rs.length > 1 ? rs.length : ''}</i>` : ''}</span>`; }).join('')}</div></div>`;
  }

  /* ======================= Reuniões ======================= */
  vReun = async function (el) {
    el.innerHTML = `<div class="rdv"><div class="rdv-sk"><i></i><i></i><i></i></div></div>`;
    try { await meetPadrao(); } catch (e) { eng(e); }
    try { await reunCarregar(); } catch (e) { el.innerHTML = `<div class="panel empty"><b>Não foi possível ler as reuniões</b><p class="hint">${esc(e.code || e.message)}. Publique as regras novas do Firebase.</p></div>`; return; }
    if (A.view !== 'reun') return;
    const ag = Date.now(), fimDe = r => new Date(r.quando).getTime() + (r.duracao || 60) * 6e4;
    const ativas = A.reun.filter(r => r.status === 'agendada');
    const fut = ativas.filter(r => fimDe(r) > ag - 36e5).sort((a, b) => String(a.quando).localeCompare(String(b.quando)));
    const pend = ativas.filter(r => fimDe(r) <= ag - 36e5).sort((a, b) => String(b.quando).localeCompare(String(a.quando)));
    const pas = A.reun.filter(r => r.status !== 'agendada').sort((a, b) => String(b.quando).localeCompare(String(a.quando)));
    const semana = fut.filter(r => new Date(r.quando).getTime() - ag < 7 * 864e5).length;
    const confFut = fut.reduce((s, r) => s + reunResumo(r).conf.length, 0);
    const avs = A.reun.flatMap(r => reunResumo(r).av), media = avs.length ? avs.reduce((s, x) => s + (x.nota || 0), 0) / avs.length : 0;
    const R = id => A.reun.find(x => x.id === id);
    const chipsEmp = r => { const ns = (r.tids || []).map(empresaNome).filter(Boolean); return ns.length ? `<div class="rdv-chips">${ns.slice(0, 3).map(n => `<span>${S(IC.empresa)}${esc(n)}</span>`).join('')}${ns.length > 3 ? `<span class="m">+${ns.length - 3}</span>` : ''}</div>` : '<div class="rdv-chips"><span class="v">Sem empresas marcadas: mande o convite pelo link</span></div>'; };
    const cartao = r => { const s = reunResumo(r), f = falta(new Date(r.quando).getTime()), conv = (r.tids || []).length;
      return `<article class="rdv-card" data-rdvr="${esc(r.id)}"><div class="rdv-dt"><small>${esc(semC(r.quando))}</small><b>${esc(dia(r.quando))}</b><small>${esc(mesC(r.quando))}</small></div>
        <div class="rdv-bd"><div class="rdv-tt"><h3>${esc(r.titulo || 'Treinamento')}</h3><span class="rdv-ct ${f.c}">${S(IC.relogio)}${esc(f.t)}</span></div>
          <p class="rdv-mt">${S(IC.relogio)}${esc(hora(r.quando))} · ${r.duracao || 60} min${r.apresentador ? ` · com ${esc(r.apresentador)}` : ''}${r.meet ? '' : ` · <b class="rdv-bad">${S(IC.alerta)}Falta o link do Meet</b>`}</p>
          ${chipsEmp(r)}
          <div class="rdv-st"><span><b>${s.conf.length}</b> confirmaram${conv ? ` de ${conv} empresa${conv === 1 ? '' : 's'}` : ''}</span><span><b>${s.entr.length}</b> entraram</span>${conv ? `<div class="rdv-br"><i style="width:${Math.min(100, Math.round(new Set(s.conf.map(x => x.tid).filter(Boolean)).size / conv * 100))}%"></i></div>` : ''}</div></div>
        <div class="rdv-ac"><button class="btn sm" data-ra="ap">${S(IC.play)}Apresentar</button><button class="btn sec sm" data-ra="wa">${S(IC.wa)}WhatsApp</button>
          <details class="rdv-mn"><summary class="btn ghost sm" aria-label="Mais ações">${S(IC.pontos)}</summary><div><button data-ra="cp">${S(IC.copiar)}Copiar convite</button><a href="${REUN_URL}${esc(r.id)}" target="_blank" rel="noopener">${S(IC.olho)}Ver convite</a><button data-ra="pr">${S(IC.pessoas)}Presença</button><button data-ra="ed">${S(IC.lapis)}Editar</button></div></details></div></article>`; };
    const pendente = r => { const s = reunResumo(r); return `<article class="rdv-card rdv-pend" data-rdvr="${esc(r.id)}"><div class="rdv-dt"><small>${esc(semC(r.quando))}</small><b>${esc(dia(r.quando))}</b><small>${esc(mesC(r.quando))}</small></div>
        <div class="rdv-bd"><div class="rdv-tt"><h3>${esc(r.titulo || 'Treinamento')}</h3><span class="rdv-ct warn">${S(IC.alerta)}Registre como foi</span></div><p class="rdv-mt">${esc(hora(r.quando))} · ${s.conf.length} confirmaram · ${s.entr.length} entraram</p>${chipsEmp(r)}</div>
        <div class="rdv-ac"><button class="btn sm" data-rres="realizada">${S(IC.ok)}Realizada</button><button class="btn sec sm" data-rres="sem_presenca">Ninguém veio</button><button class="btn ghost sm" data-rres="cancelada">Cancelada</button></div></article>`; };
    const linhaPas = r => { const s = reunResumo(r), st = r.status === 'cancelada' ? ['bad', 'Cancelada'] : r.resultado === 'sem_presenca' ? ['bad', 'Sem presença'] : ['ok', 'Realizada'];
      return `<tr data-rdvr="${esc(r.id)}"><td><b>${esc(dia(r.quando))} ${esc(mesC(r.quando))}</b><small>${esc(hora(r.quando))}</small></td><td><b>${esc(r.titulo || 'Treinamento')}</b><small>${esc(((r.tids || []).map(empresaNome).filter(Boolean)).slice(0, 2).join(', ') || 'sem empresas marcadas')}</small></td><td><span class="rdv-pill ${st[0]}">${st[1]}</span></td><td class="n">${s.entr.length}<small>entraram</small></td><td class="n">${s.av.length ? s.media.toFixed(1).replace('.', ',') : '—'}<small>${s.av.length ? 'nota' : 'sem nota'}</small></td>
        <td class="n"><button class="btn ghost sm" data-ra="pr">${S(IC.pessoas)}Presença</button>${r.status === 'encerrada' ? `<button class="btn ghost sm" data-ra="ed">${S(IC.livro)}${r.gravacao ? 'Gravação' : 'Pôr gravação'}</button>` : ''}</td></tr>`; };
    el.innerHTML = `<div class="rdv">
      <header class="rdv-hero"><div class="rdv-ht"><span class="rdv-hi">${S(IC.video)}</span><div><h2>Reuniões de treinamento ao vivo</h2><p>Treinamento pelo Google Meet para o RH dos clientes. O convite tem contagem regressiva, botões de agenda, confirmação de presença e libera a entrada 10 minutos antes.</p></div><button class="btn rdv-nova" id="rn-nova">${S(IC.mais)}Agendar reunião</button></div>
        <div class="rdv-k"><div><b>${fut.length}</b><span>próximas</span></div><div><b>${semana}</b><span>nos próximos 7 dias</span></div><div><b>${confFut}</b><span>confirmações nas próximas</span></div><div><b>${avs.length ? media.toFixed(1).replace('.', ',') : '—'}</b><span>${avs.length ? `nota média (${avs.length} avaliações)` : 'nota média'}</span></div></div></header>
      <div class="rdv-g"><section class="rdv-col">
        ${pend.length ? `<div class="rdv-sh"><h3>${S(IC.alerta)}Já passaram, falta registrar</h3><span>${pend.length}</span></div>${pend.map(pendente).join('')}` : ''}
        <div class="rdv-sh"><h3>${S(IC.cal)}Próximas</h3><span>${fut.length}</span></div>
        ${fut.length ? fut.map(cartao).join('') : `<div class="rdv-vz"><span>${S(IC.cal)}</span><b>Nenhuma reunião agendada</b><p>Agende um treinamento e mande o convite para os clientes novos.</p><button class="btn sec sm" id="rn-nova2">${S(IC.mais)}Agendar reunião</button></div>`}
      </section><aside class="rdv-lado">${calendario(A.reun.filter(r => r.status !== 'cancelada'), 'quando', 'no mês')}
        <div class="rdv-box"><b>${S(IC.link)}Sala fixa do Meet</b><p>${A.meetPadrao ? `<a href="${esc(A.meetPadrao)}" target="_blank" rel="noopener">${esc(String(A.meetPadrao).replace('https://', ''))}</a>` : 'Nenhuma sala fixa.'}</p><small>Muda em Dados da plataforma. Cada reunião pode ter uma sala própria.</small></div>
        <div class="rdv-box"><b>${S(IC.sino)}Como funciona</b><ol><li>Agende e marque as empresas.</li><li>Mande o convite no WhatsApp ou copie o link.</li><li>Na hora, use Apresentar: o roteiro e a presença ficam na tela.</li><li>Depois, registre como foi e coloque a gravação.</li></ol></div></aside></div>
      ${pas.length ? `<section class="rdv-pas"><div class="rdv-sh"><h3>${S(IC.livro)}Anteriores</h3><span>${pas.length}</span></div><div class="rdv-tw"><table class="rdv-tb"><thead><tr><th>Data</th><th>Reunião</th><th>Situação</th><th class="n">Presença</th><th class="n">Avaliação</th><th></th></tr></thead><tbody>${pas.slice(0, 20).map(linhaPas).join('')}</tbody></table></div></section>` : ''}
    </div>`;
    const nova = () => reunEditar(null, el); q('#rn-nova', el).onclick = nova; const n2 = q('#rn-nova2', el); if (n2) n2.onclick = nova;
    qa('[data-rdvr]', el).forEach(c => { const r = R(c.dataset.rdvr); if (!r) return;
      qa('[data-ra]', c).forEach(b => b.onclick = () => { fecharMenus(el); const a = b.dataset.ra;
        if (a === 'ap') return reunApresentar(r); if (a === 'wa') return reunMandarWa(r); if (a === 'pr') return reunPresenca(r); if (a === 'ed') return reunEditar(r, el);
        if (a === 'cp') (navigator.clipboard ? navigator.clipboard.writeText(reunTexto(r, '', '')) : Promise.reject()).then(() => toast('Convite copiado. Cole no WhatsApp ou no e-mail.')).catch(() => toast(REUN_URL + r.id)); });
      qa('[data-rres]', c).forEach(b => b.onclick = async () => { const v = b.dataset.rres; b.disabled = true;
        try { await FB.db.doc(`reunioesTreino/${r.id}`).update({ status: v === 'cancelada' ? 'cancelada' : 'encerrada', resultado: v, registradoEm: new Date().toISOString(), registradoPor: (A.user && A.user.email) || '' }); toast('Reunião atualizada.'); vReun(el); }
        catch (e) { b.disabled = false; toast('Não foi possível salvar: ' + (e.code || e.message), true); } });
      qa('.rdv-mn', c).forEach(m => m.addEventListener('toggle', () => { if (m.open) fecharMenus(el, m); })); });
  };

  /* ======================= Agendar / Editar reunião: em etapas ======================= */
  if (typeof reunEditar === 'function') {
    const _re = reunEditar;
    reunEditar = function (r) {
      const out = _re.apply(this, arguments);
      setTimeout(() => { try { etapas(!r); } catch (e) { eng(e); } }, 0);
      return out;
    };
  }
  function etapas(novo) {
    const t = q('#rn-t'); if (!t) return; const corpo = t.closest('.fld') && t.closest('.fld').parentElement; if (!corpo || corpo.dataset.rdv) return; corpo.dataset.rdv = '1'; corpo.classList.add('rdv-fm');
    const fld = id => { const e = q('#' + id, corpo); return e ? e.closest('.fld') : null; };
    const grade = q('#rn-d', corpo) && q('#rn-d', corpo).closest('.fld') && q('#rn-d', corpo).closest('.fld').parentElement;
    const sec = (ic, tit, sub, els, aberto) => { const s = D.createElement(aberto === undefined ? 'section' : 'details'); s.className = 'rdv-fs'; if (aberto) s.open = true;
      const h = `<span class="rdv-fi">${S(ic)}</span><div><b>${tit}</b><small>${sub}</small></div>`;
      s.innerHTML = aberto === undefined ? `<header>${h}</header><div class="rdv-fb"></div>` : `<summary>${h}<i class="rdv-fc">${S('<path d="m6 9 6 6 6-6"/>')}</i></summary><div class="rdv-fb"></div>`;
      const b = q('.rdv-fb', s); els.filter(Boolean).forEach(e => b.appendChild(e)); return s; };
    const s1 = sec(IC.cal, 'Quando e onde', 'Título, dia, hora e a sala do Google Meet', [fld('rn-t'), grade, fld('rn-m')]);
    const s2 = sec(IC.pessoas, 'Empresas convidadas', 'O RH de cada empresa marcada vê o convite no NEXUM RH', [fld('rn-q')]);
    const s3 = sec(IC.livro, 'Convite e roteiro', 'O que aparece no convite e a ordem da apresentação', [fld('rn-ds'), fld('rn-ap'), fld('rn-p')], !novo);
    const s4 = sec(IC.video, 'Depois do treinamento', 'Gravação e materiais aparecem no mesmo convite, junto com a avaliação', [fld('rn-gv'), fld('rn-mt')], !novo && false);
    corpo.prepend(s1, s2, s3, s4);
    /* empresas: contagem, marcar as que aparecem na busca, e visual de lista */
    const lista = q('#rn-ts', corpo); if (lista) { lista.removeAttribute('style'); lista.classList.add('rdv-emp');
      const bar = D.createElement('div'); bar.className = 'rdv-eb'; bar.innerHTML = `<span id="rdv-en"></span><button type="button" class="btn ghost sm" id="rdv-et">Marcar as da lista</button><button type="button" class="btn ghost sm" id="rdv-el">Limpar</button>`;
      lista.insertAdjacentElement('beforebegin', bar);
      const conta = () => { const n = qa('input:checked', lista).length; q('#rdv-en', bar).textContent = n ? `${n} empresa${n === 1 ? '' : 's'} marcada${n === 1 ? '' : 's'}` : 'Nenhuma empresa marcada'; };
      lista.addEventListener('change', conta); conta();
      q('#rdv-et', bar).onclick = () => { qa('label[data-tn]', lista).filter(l => !l.hidden).forEach(l => { q('input', l).checked = true; }); conta(); };
      q('#rdv-el', bar).onclick = () => { qa('input', lista).forEach(i => { i.checked = false; }); conta(); };
      const qq = q('#rn-q', corpo); if (qq) { qq.style.marginBottom = '0'; qq.placeholder = 'Buscar empresa pelo nome'; } }
    qa('#rn-m', corpo).forEach(m => { const p = m.closest('.fld').querySelector('p.hint'); if (p) p.classList.add('rdv-hp'); });
  }

  /* ======================= Demonstrações agendadas ======================= */
  if (typeof vDemo === 'function') vDemo = async function (el) {
    el.innerHTML = `<div class="rdv"><div class="rdv-sk"><i></i><i></i><i></i></div></div>`;
    let cfg = {}, ds = [];
    try { const c = await FB.db.doc('plataforma/demoAgenda').get(); cfg = c.exists ? c.data() : {}; } catch (e) { eng(e); }
    try { ds = (await FB.db.collection('demos').get()).docs.map(d => ({ id: d.id, ...d.data() })).sort((a, b) => String(a.quando || '').localeCompare(String(b.quando || ''))); } catch (e) { eng(e); }
    if (A.view !== 'demo') return;
    const ag = Date.now(), fut = ds.filter(d => d.status !== 'cancelada' && (!d.status || d.status === 'agendada') && new Date(d.quando).getTime() > ag - 2 * 36e5);
    const pend = ds.filter(d => (!d.status || d.status === 'agendada') && new Date(d.quando).getTime() <= ag - 2 * 36e5).reverse();
    const pas = ds.filter(d => d.status && d.status !== 'agendada').reverse().slice(0, 30);
    const quando = s => { const d = new Date(s); return d.toLocaleDateString('pt-BR', { timeZone: TZ, weekday: 'short', day: '2-digit', month: '2-digit' }) + ' às ' + d.toLocaleTimeString('pt-BR', { timeZone: TZ, hour: '2-digit', minute: '2-digit' }); };
    const wa = (d, txt) => { const t = String(d.whatsapp || '').replace(/\D/g, ''); return t.length >= 10 ? `https://wa.me/${t.length <= 11 ? '55' : ''}${t}?text=${encodeURIComponent(txt)}` : ''; };
    let meet = cfg.meet || ''; if (!meet) { try { meet = await meetPadrao(); } catch (e) { meet = ''; } }
    const feitas = ds.filter(d => d.status === 'feita').length, faltas = ds.filter(d => d.status === 'faltou').length, compar = feitas + faltas ? Math.round(feitas / (feitas + faltas) * 100) : null;
    const prox24 = fut.filter(d => new Date(d.quando).getTime() - ag < 864e5).length;
    const fone = t => { const x = String(t || '').replace(/\D/g, '').replace(/^55(?=\d{10,11}$)/, ''); return x.length === 11 ? `(${x.slice(0, 2)}) ${x.slice(2, 7)}-${x.slice(7)}` : x.length === 10 ? `(${x.slice(0, 2)}) ${x.slice(2, 6)}-${x.slice(6)}` : String(t || ''); };
    const cartao = (d, modo) => { const p1 = String(d.nome || '').split(' ')[0], f = falta(new Date(d.quando).getTime());
      const conf = wa(d, `Olá, ${p1}! Aqui é da NEXUM. Confirmando a sua demonstração do NEXUM RH ${quando(d.quando)} (horário de Brasília), pelo Google Meet: ${meet}\nPosso confirmar?`), lemb = wa(d, `Olá, ${p1}! Daqui a pouco, ${quando(d.quando)}, é a sua demonstração do NEXUM RH. Entre por aqui: ${meet}`), remar = wa(d, `Olá, ${p1}! Sentimos sua falta na demonstração do NEXUM RH. Quer marcar outro horário? É só escolher aqui: ${DEMO_URL}`);
      const st = d.status === 'feita' ? ['ok', 'Aconteceu'] : d.status === 'faltou' ? ['bad', 'Não apareceu'] : d.status === 'cancelada' ? ['', 'Cancelada'] : null;
      return `<article class="rdv-card${modo === 'pend' ? ' rdv-pend' : ''}${modo === 'pas' ? ' rdv-pas2' : ''}"><div class="rdv-dt"><small>${esc(semC(d.quando))}</small><b>${esc(dia(d.quando))}</b><small>${esc(mesC(d.quando))}</small></div>
        <div class="rdv-bd"><div class="rdv-tt"><h3>${esc(d.nome || 'Lead')}${d.empresa ? ` <em>· ${esc(d.empresa)}</em>` : ''}</h3>${st ? `<span class="rdv-pill ${st[0]}">${st[1]}</span>` : modo === 'pend' ? `<span class="rdv-ct warn">${S(IC.alerta)}Registre como foi</span>` : `<span class="rdv-ct ${f.c}">${S(IC.relogio)}${esc(f.t)}</span>`}</div>
          <p class="rdv-mt">${S(IC.relogio)}${esc(hora(d.quando))} · ${cfg.duracao || 30} min${d.whatsapp ? ` · ${S(IC.fone)}${esc(fone(d.whatsapp))}` : ''}${d.funcionarios ? ` · ${S(IC.pessoas)}${esc(d.funcionarios)} funcionários` : ''}</p>${d.obs ? `<p class="rdv-ob">${esc(d.obs)}</p>` : ''}</div>
        <div class="rdv-ac">${modo === 'fut' ? `${meet ? `<a class="btn sm" target="_blank" rel="noopener" href="${esc(meet)}">${S(IC.video)}Abrir o Meet</a>` : ''}${conf ? `<a class="btn sec sm" target="_blank" rel="noopener" href="${conf}" title="Mande na véspera">${S(IC.wa)}Confirmar</a>` : ''}${lemb ? `<a class="btn sec sm" target="_blank" rel="noopener" href="${lemb}" title="Mande uma hora antes">${S(IC.sino)}Lembrar</a>` : ''}<details class="rdv-mn"><summary class="btn ghost sm" aria-label="Registrar como foi">${S(IC.pontos)}</summary><div><button data-df="${esc(d.id)}|feita">${S(IC.ok)}Aconteceu</button><button data-df="${esc(d.id)}|faltou">${S(IC.x)}Não apareceu</button></div></details>` : ''}
          ${modo === 'pend' ? `<button class="btn sm" data-df="${esc(d.id)}|feita">${S(IC.ok)}Aconteceu</button><button class="btn sec sm" data-df="${esc(d.id)}|faltou">Não apareceu</button>` : ''}
          ${modo === 'pas' && d.status === 'faltou' && remar ? `<a class="btn sec sm" target="_blank" rel="noopener" href="${remar}">${S(IC.wa)}Remarcar</a>` : ''}</div></article>`; };
    const dias = cfg.dias || [1, 2, 3, 4, 5], horas = (cfg.horas || ['10:00', '14:00', '16:00']).join(', ');
    el.innerHTML = `<div class="rdv">
      <header class="rdv-hero"><div class="rdv-ht"><span class="rdv-hi">${S(IC.cal)}</span><div><h2>Demonstrações agendadas</h2><p>O lead escolhe o dia e a hora na página de agendar e recebe a confirmação com a sala e o botão de agenda. Confirme na véspera e lembre uma hora antes.</p></div><div class="rdv-hb"><a class="btn rdv-nova" href="${DEMO_URL}" target="_blank" rel="noopener">${S(IC.olho)}Página de agendar</a><button class="btn rdv-sec2" id="dm-cp">${S(IC.copiar)}Copiar link</button></div></div>
        <div class="rdv-k"><div><b>${fut.length}</b><span>marcadas</span></div><div><b>${prox24}</b><span>nas próximas 24 horas</span></div><div><b>${feitas}</b><span>aconteceram</span></div><div><b>${compar == null ? '—' : compar + '%'}</b><span>de comparecimento</span></div></div></header>
      <div class="rdv-g"><section class="rdv-col">
        ${pend.length ? `<div class="rdv-sh"><h3>${S(IC.alerta)}Já passaram, falta registrar</h3><span>${pend.length}</span></div>${pend.map(d => cartao(d, 'pend')).join('')}` : ''}
        <div class="rdv-sh"><h3>${S(IC.cal)}Próximas</h3><span>${fut.length}</span></div>
        ${fut.length ? fut.map(d => cartao(d, 'fut')).join('') : `<div class="rdv-vz"><span>${S(IC.cal)}</span><b>Nenhuma demonstração marcada</b><p>Mande a página de agendar para os leads: o horário escolhido aparece aqui.</p></div>`}
        ${pas.length ? `<div class="rdv-sh"><h3>${S(IC.livro)}Anteriores</h3><span>${pas.length}</span></div>${pas.map(d => cartao(d, 'pas')).join('')}` : ''}
      </section><aside class="rdv-lado">${calendario(ds.filter(d => d.status !== 'cancelada'), 'quando', 'no mês')}
        <div class="rdv-box rdv-hr"><b>${S(IC.relogio)}Horários disponíveis</b>
          <div class="fld"><label>Dias da semana</label><div class="rdv-dw">${['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'].map((n, i) => `<label><input type="checkbox" data-dd="${i}" ${dias.includes(i) ? 'checked' : ''}><span>${n}</span></label>`).join('')}</div></div>
          <div class="fld"><label for="dm-h">Horários (separados por vírgula)</label><input class="inp" id="dm-h" value="${esc(horas)}"></div>
          <div class="fld"><label for="dm-m">Sala fixa do Google Meet</label><input class="inp" id="dm-m" placeholder="https://meet.google.com/..." value="${esc(meet)}"></div>
          <div class="fld"><label for="dm-du">Duração (min)</label><input class="inp" type="number" id="dm-du" min="15" max="120" value="${cfg.duracao || 30}"></div>
          <button class="btn" id="dm-ok" style="width:100%">${S(IC.ok)}Salvar horários</button></div></aside></div></div>`;
    q('#dm-cp', el).onclick = () => (navigator.clipboard ? navigator.clipboard.writeText(DEMO_URL) : Promise.reject()).then(() => toast('Link copiado.')).catch(() => toast(DEMO_URL));
    q('#dm-ok', el).onclick = async () => { const hs = q('#dm-h', el).value.split(',').map(x => x.trim()).filter(x => /^\d{1,2}:\d\d$/.test(x)).map(x => x.padStart(5, '0')), m = q('#dm-m', el).value.trim();
      if (m && !/^https:\/\/meet\.google\.com\//.test(m)) return toast('Cole o link da sala do Meet (https://meet.google.com/...).', true);
      try { await FB.db.doc('plataforma/demoAgenda').set({ dias: qa('[data-dd]', el).filter(c => c.checked).map(c => +c.dataset.dd), horas: hs, meet: m, duracao: +q('#dm-du', el).value || 30 }); toast('Horários salvos.'); vDemo(el); } catch (e) { toast(e.code || e.message, true); } };
    qa('[data-df]', el).forEach(b => b.onclick = async () => { const [id, st] = b.dataset.df.split('|'); b.disabled = true; try { await FB.db.doc(`demos/${id}`).update({ status: st, statusEm: new Date().toISOString() }); vDemo(el); } catch (e) { b.disabled = false; toast(e.code || e.message, true); } });
    qa('.rdv-mn', el).forEach(m => m.addEventListener('toggle', () => { if (m.open) fecharMenus(el, m); }));
  };

  /* ======================= estilos ======================= */
  const st = D.createElement('style'); st.id = 'rdv21-css'; st.textContent = `
.rdv{display:grid;grid-template-columns:minmax(0,1fr);gap:16px;min-width:0}.rdv>*{min-width:0}.rdv-i{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;flex:none;vertical-align:-3px}
.rdv-sk{display:grid;gap:12px}.rdv-sk i{display:block;height:110px;border-radius:16px;background:linear-gradient(90deg,var(--line,#e8ecf3) 0%,var(--bg,#f4f6fa) 50%,var(--line,#e8ecf3) 100%);background-size:200% 100%;animation:rdvsk 1.2s infinite}@keyframes rdvsk{to{background-position:-200% 0}}
.rdv-hero{border-radius:20px;padding:22px 24px;background:radial-gradient(120% 140% at 100% 0,#1d3f8f 0,#0A1733 55%);color:#fff;box-shadow:0 14px 40px rgba(10,23,51,.18)}
.rdv-ht{display:flex;gap:16px;align-items:flex-start;flex-wrap:wrap}.rdv-ht>div:nth-child(2){flex:1;min-width:240px}.rdv-ht h2{margin:0 0 6px;font-size:21px;color:#fff;letter-spacing:-.01em}.rdv-ht p{margin:0;color:#c3cde6;font-size:13.5px;line-height:1.5;max-width:640px}
.rdv-hi{width:46px;height:46px;border-radius:14px;display:grid;place-items:center;background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.16)}.rdv-hi .rdv-i{width:22px;height:22px}
.rdv-nova{background:#fff!important;color:#0A1733!important;border:0!important;font-weight:700;display:inline-flex;gap:6px;align-items:center;text-decoration:none}.rdv-nova:hover{background:#e9efff!important}
.rdv-sec2{background:rgba(255,255,255,.1)!important;color:#fff!important;border:1px solid rgba(255,255,255,.2)!important;display:inline-flex;gap:6px;align-items:center}.rdv-hb{display:flex;gap:8px;flex-wrap:wrap}
.rdv-k{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-top:18px}.rdv-k>div{background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.12);border-radius:14px;padding:12px 14px}.rdv-k b{display:block;font-size:22px;line-height:1.1}.rdv-k span{font-size:12px;color:#b7c3e2}
.rdv-g{display:grid;grid-template-columns:minmax(0,1fr) 300px;gap:16px;align-items:start}.rdv-col{display:grid;gap:10px;min-width:0}.rdv-lado{display:grid;gap:12px;position:sticky;top:12px}
.rdv-sh{display:flex;align-items:center;gap:8px;margin:6px 2px 0}.rdv-sh h3{margin:0;font-size:14px;display:flex;gap:7px;align-items:center;color:inherit}.rdv-sh>span{font-size:12px;font-weight:700;background:var(--line,#e8ecf3);color:var(--mut);border-radius:99px;padding:2px 9px}
.rdv-card{display:grid;grid-template-columns:64px minmax(0,1fr) auto;gap:14px;align-items:center;background:var(--card,#fff);border:1px solid var(--line,#e5e9f1);border-radius:16px;padding:14px 16px;box-shadow:0 1px 2px rgba(10,23,51,.04);transition:box-shadow .15s,border-color .15s}
.rdv-card:hover{box-shadow:0 8px 24px rgba(10,23,51,.08);border-color:var(--line2,#d6dce8)}.rdv-card.rdv-pend{border-color:rgba(214,145,0,.45);background:linear-gradient(0deg,rgba(214,145,0,.05),rgba(214,145,0,.05)),var(--card,#fff)}.rdv-card.rdv-pas2{opacity:.92}
.rdv-dt{width:64px;border-radius:14px;overflow:hidden;text-align:center;border:1px solid var(--line,#e5e9f1);background:var(--card,#fff)}.rdv-dt small{display:block;font-size:10.5px;font-weight:700;text-transform:uppercase;letter-spacing:.06em;color:var(--mut);padding:3px 0}.rdv-dt small:first-child{background:#1A5CFF;color:#fff}.rdv-dt b{display:block;font-size:24px;line-height:1.15;color:var(--ink,#0A1733)}
.rdv-bd{min-width:0}.rdv-tt{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.rdv-tt h3{margin:0;font-size:15.5px;color:var(--ink,#0A1733)}.rdv-tt h3 em{font-style:normal;font-weight:500;color:var(--mut)}
.rdv-ct{display:inline-flex;gap:5px;align-items:center;font-size:11.5px;font-weight:700;padding:3px 9px;border-radius:99px;background:var(--line,#edf1f7);color:var(--mut)}.rdv-ct .rdv-i{width:13px;height:13px}
.rdv-ct.perto{background:rgba(26,92,255,.1);color:#1A5CFF}.rdv-ct.hoje{background:#1A5CFF;color:#fff}.rdv-ct.live{background:#0f8a5f;color:#fff}.rdv-ct.warn{background:rgba(214,145,0,.15);color:#9a6700}
.rdv-mt{margin:5px 0 0;font-size:13px;color:var(--mut);display:flex;gap:4px;align-items:center;flex-wrap:wrap}.rdv-mt .rdv-i{width:14px;height:14px}.rdv-bad{color:var(--bad,#c62d46);display:inline-flex;gap:4px;align-items:center}.rdv-ob{margin:6px 0 0;font-size:12.5px;color:var(--mut);font-style:italic}
.rdv-chips{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}.rdv-chips span{display:inline-flex;gap:5px;align-items:center;font-size:12px;padding:3px 9px;border-radius:8px;background:var(--bg,#f4f6fa);border:1px solid var(--line,#e5e9f1)}.rdv-chips .rdv-i{width:13px;height:13px;color:var(--mut)}.rdv-chips .m{font-weight:700}.rdv-chips .v{color:var(--mut);background:none;border-style:dashed}
.rdv-st{display:flex;gap:14px;align-items:center;margin-top:9px;font-size:12.5px;color:var(--mut);flex-wrap:wrap}.rdv-st b{color:var(--ink,#0A1733);font-size:13.5px}.rdv-br{flex:1;min-width:80px;max-width:180px;height:6px;border-radius:99px;background:var(--line,#e8ecf3);overflow:hidden}.rdv-br i{display:block;height:100%;background:linear-gradient(90deg,#1A5CFF,#4f86ff)}
.rdv-ac{display:flex;gap:6px;align-items:center;flex-wrap:wrap;justify-content:flex-end}.rdv-ac .btn{display:inline-flex;gap:6px;align-items:center;text-decoration:none}
.rdv-mn{position:relative}.rdv-mn summary{list-style:none;cursor:pointer}.rdv-mn summary::-webkit-details-marker{display:none}.rdv-mn>div{position:absolute;right:0;top:calc(100% + 6px);z-index:30;min-width:200px;background:var(--card,#fff);border:1px solid var(--line,#e5e9f1);border-radius:12px;box-shadow:0 18px 40px rgba(10,23,51,.16);padding:6px;display:grid}
.rdv-mn>div>*{display:flex;gap:9px;align-items:center;padding:9px 10px;border-radius:8px;border:0;background:none;font:inherit;font-size:13.5px;color:inherit;cursor:pointer;text-decoration:none;text-align:left}.rdv-mn>div>*:hover{background:var(--hover,var(--bg,#f4f6fa))}
.rdv-vz{text-align:center;padding:34px 20px;border:1.5px dashed var(--line2,#d6dce8);border-radius:16px;background:var(--card,#fff)}.rdv-vz>span{display:inline-grid;place-items:center;width:52px;height:52px;border-radius:16px;background:rgba(26,92,255,.08);color:#1A5CFF;margin-bottom:10px}.rdv-vz>span .rdv-i{width:24px;height:24px}.rdv-vz b{display:block;font-size:15px}.rdv-vz p{margin:4px 0 12px;color:var(--mut);font-size:13px}.rdv-vz .btn{display:inline-flex;gap:6px;align-items:center}
.rdv-cal,.rdv-box{background:var(--card,#fff);border:1px solid var(--line,#e5e9f1);border-radius:16px;padding:14px}.rdv-calh{display:flex;justify-content:space-between;align-items:baseline;margin-bottom:10px}.rdv-calh b{font-size:14px}.rdv-calh span{font-size:12px;color:var(--mut)}
.rdv-calg{display:grid;grid-template-columns:repeat(7,1fr);gap:3px;text-align:center}.rdv-calg .w{font-size:10.5px;font-weight:700;color:var(--mut);padding-bottom:4px}.rdv-calg .d{position:relative;font-size:12.5px;padding:6px 0;border-radius:9px}.rdv-calg .d.pas{color:var(--mut);opacity:.6}
.rdv-calg .d.hj{outline:1.5px solid #1A5CFF;font-weight:700;color:#1A5CFF}.rdv-calg .d.tem{background:rgba(26,92,255,.1);font-weight:700;color:var(--ink,#0A1733)}.rdv-calg .d.tem i{position:absolute;right:3px;top:2px;min-width:6px;height:6px;border-radius:99px;background:#1A5CFF;font-size:8px;font-style:normal;color:#fff;line-height:6px}
.rdv-box b{display:flex;gap:7px;align-items:center;font-size:13.5px;margin-bottom:6px}.rdv-box p{margin:0 0 4px;font-size:13px;word-break:break-all}.rdv-box small{font-size:12px;color:var(--mut)}.rdv-box ol{margin:4px 0 0;padding-left:18px;font-size:12.5px;color:var(--mut);display:grid;gap:4px}
.rdv-hr .fld{margin-bottom:10px}.rdv-dw{display:flex;flex-wrap:wrap;gap:5px}.rdv-dw label{cursor:pointer;font-weight:400}.rdv-dw input{position:absolute;opacity:0}.rdv-dw span{display:inline-block;padding:5px 9px;border-radius:8px;border:1px solid var(--line,#e5e9f1);font-size:12.5px}.rdv-dw input:checked+span{background:#1A5CFF;border-color:#1A5CFF;color:#fff}.rdv-dw input:focus-visible+span{outline:2px solid #1A5CFF;outline-offset:2px}
.rdv-pas{background:var(--card,#fff);border:1px solid var(--line,#e5e9f1);border-radius:16px;padding:12px 14px}.rdv-tw{overflow:auto;margin-top:8px}.rdv-tb{width:100%;border-collapse:collapse;font-size:13px}.rdv-tb th{text-align:left;font-size:11px;letter-spacing:.06em;text-transform:uppercase;color:var(--mut);padding:8px;border-bottom:1px solid var(--line,#e5e9f1)}
.rdv-tb td{padding:10px 8px;border-bottom:1px solid var(--line,#eef1f6);vertical-align:middle}.rdv-tb td small{display:block;font-size:11.5px;color:var(--mut)}.rdv-tb .n{text-align:right;white-space:nowrap}.rdv-tb .btn{display:inline-flex;gap:5px;align-items:center;margin-left:4px}
.rdv-pill{display:inline-block;font-size:11.5px;font-weight:700;padding:3px 9px;border-radius:99px;background:var(--line,#edf1f7);color:var(--mut)}.rdv-pill.ok{background:rgba(15,138,95,.12);color:#0f8a5f}.rdv-pill.bad{background:rgba(198,45,70,.1);color:#c62d46}
.rdv-fm{display:block!important}.rdv-fm>.rdv-fs{margin-bottom:12px}.rdv-fs{flex:none;min-height:min-content;border:1px solid var(--line,#e5e9f1);border-radius:14px;background:var(--card,#fff);overflow:hidden}.rdv-fs>header,.rdv-fs>summary{display:flex;gap:12px;align-items:center;padding:12px 14px;background:var(--bg,#f7f9fc);border-bottom:1px solid var(--line,#e5e9f1);list-style:none;cursor:default}
.rdv-fs>summary{cursor:pointer}.rdv-fs>summary::-webkit-details-marker{display:none}.rdv-fs:not([open])>summary{border-bottom:0}.rdv-fs>header>div,.rdv-fs>summary>div{flex:1}.rdv-fs b{display:block;font-size:14px}.rdv-fs small{font-size:12px;color:var(--mut)}
.rdv-fi{width:32px;height:32px;border-radius:10px;display:grid;place-items:center;background:#1A5CFF;color:#fff;flex:none}.rdv-fc{color:var(--mut);transition:transform .15s}.rdv-fs[open] .rdv-fc{transform:rotate(180deg)}.rdv-fb{padding:12px 14px 4px}
.rdv-eb{display:flex;gap:6px;align-items:center;margin:8px 0 6px}.rdv-eb span{flex:1;font-size:12.5px;font-weight:600;color:var(--mut)}
.rdv-emp{max-height:240px;overflow:auto;border:1px solid var(--line,#e5e9f1);border-radius:12px;display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:0}.rdv-emp label{padding:8px 10px!important;border-bottom:1px solid var(--line,#eef1f6);cursor:pointer;margin:0}.rdv-emp label:hover{background:var(--bg,#f7f9fc)}.rdv-emp label:has(input:checked){background:rgba(26,92,255,.07)}
.rdv-hp{font-size:12px!important}
@media (max-width:980px){.rdv-g{grid-template-columns:1fr}.rdv-lado{position:static}.rdv-k{grid-template-columns:repeat(2,1fr)}}
@media (max-width:640px){.rdv-card{grid-template-columns:54px minmax(0,1fr)}.rdv-dt{width:54px}.rdv-ac{grid-column:1/-1;justify-content:flex-start}.rdv-hero{padding:18px}.rdv-ht h2{font-size:18px}}
[data-theme="dark"] .rdv-sh h3,[data-theme="dark"] .rdv-calh b,[data-theme="dark"] .rdv-box b,[data-theme="dark"] .rdv-dt b,[data-theme="dark"] .rdv-tt h3,[data-theme="dark"] .rdv-st b{color:var(--txt,#e8edf7)}[data-theme="dark"] .rdv-ct.warn{color:#f0b429}`;
  D.head.appendChild(st);
  try { if (A && A.user && A.view === 'reun' && q('#view')) vReun(q('#view')); else if (A && A.user && A.view === 'demo' && q('#view')) vDemo(q('#view')); } catch (e) { eng(e); }
})();
