/* =====================================================================
   NEX dono (27/12): Reunião da equipe pronta (ROTINA > Reunião da equipe)
   Com 1 clique sai a pauta da semana: o resultado de cada meta (da equipe e de cada pessoa), quem está
   abaixo do ritmo e o que falta, o desafio da semana e os avisos (comunicados da semana, lembretes que vêm aí
   e o que está esperando você). No fim, você marca a presença e registra o combinado; dá para imprimir a pauta
   e mandar o combinado para a equipe como comunicado do NEX.
   Os números vêm das mesmas contas do Ranking ao vivo (NEXD_RANK). O desafio vem do NEX dono > ENGAJAMENTO > Desafio da semana
   (nexFechamentos/desafios, de nex-engaja-27dez.js), com quanto cada pessoa já fez.
   Banco (sem regra nova): nexConfig/reuniao_<AAAA-MM-DD> (só a proprietária lê). A pauta fica guardada como
   estava no dia, para consultar depois.
   Para voltar como era: tirar a linha <script src="nex-dono-reuniao-27dez.js"> do nex-dono.html.
   ===================================================================== */
(function () {
  'use strict';
  if (typeof VIEWS === 'undefined' || typeof MENU === 'undefined') return;
  SV.reuniao = SV.reuniao || '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4M7 9h4M7 12h7"/>';
  SV.trofeu = SV.trofeu || '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM17 6h3v2a3 3 0 0 1-3 3M7 6H4v2a3 3 0 0 0 3 3"/>';
  SV.desce = SV.desce || '<path d="M3 7l6 6 4-4 8 8M14 17h7v-7"/>';
  const gR = MENU.find(g => g[0] === 'ROTINA');
  if (gR && !gR[1].some(x => x[0] === 'reuniao')) gR[1].push(['reuniao', 'Reunião da equipe', 'reuniao']);
  const css = document.createElement('style');
  css.textContent = `.re27-top{display:flex;gap:14px;align-items:center;flex-wrap:wrap;background:linear-gradient(135deg,#0A1733,#123A9C);color:#fff;border-radius:18px;padding:18px 20px;margin-bottom:16px}.re27-top .ic{width:48px;height:48px;border-radius:14px;background:rgba(255,255,255,.14);display:grid;place-items:center}.re27-top .t{flex:1;min-width:220px}.re27-top b{font-size:17px;display:block}.re27-top small{color:#C3D2F5;font-size:13px}.re27-top .btn{background:#fff;color:#0A1733}
.re27-sec{counter-increment:re27}.re27-sec h2::before{content:counter(re27) ". ";color:#1A5CFF}.re27-wrap{counter-reset:re27}
.re27-mt{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px;margin-bottom:12px}.re27-mt>div{border:1px solid var(--line);border-radius:12px;padding:12px}.re27-mt small{display:block;font-size:12px;color:var(--muted);font-weight:600}.re27-mt b{font-size:18px}
.re27-pr{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:8px}.re27-pr label{display:flex;gap:10px;align-items:center;border:1px solid var(--line);border-radius:12px;padding:10px 12px;cursor:pointer;font-size:14px;background:#fff}.re27-pr label:has(input:checked){border-color:#0E9F5B;background:#ECFDF3}.re27-pr input{width:18px;height:18px;accent-color:#0E9F5B}
.re27-li{display:flex;gap:10px;align-items:flex-start;padding:9px 0;border-bottom:1px dashed var(--line);font-size:14px}.re27-li:last-child{border-bottom:0}.re27-li svg{flex:none;margin-top:2px}
.re27-h{display:flex;gap:10px;align-items:center;padding:10px 0;border-bottom:1px solid var(--line)}.re27-h:last-child{border-bottom:0}.re27-h .t{flex:1}`;
  document.head.appendChild(css);

  const semRegra = e => /permission|insufficient/i.test((e && (e.code || e.message)) || '');
  const meuEmail = () => FB.auth.currentUser.email.toLowerCase();
  const hoje = () => B.hojeBR();
  const segunda = d => { const x = new Date(d + 'T12:00:00Z'), w = (x.getUTCDay() + 6) % 7; x.setUTCDate(x.getUTCDate() - w); return x.toISOString().slice(0, 10); };
  const somaDias = (d, n) => { const x = new Date(d + 'T12:00:00Z'); x.setUTCDate(x.getUTCDate() + n); return x.toISOString().slice(0, 10); };
  const pct = v => Math.round((+v || 0) * 100) + '%';
  const valTxt = (x, v) => x.rs ? brl(v) : num(v);

  /* ---------- dados ---------- */
  const R = { lista: null, erro: null, atual: null, montando: false };
  async function lerReunioes() {
    try { const s = await FB.db.collection('nexConfig').where(firebase.firestore.FieldPath.documentId(), '>=', 'reuniao_').where(firebase.firestore.FieldPath.documentId(), '<', 'reuniao`').get();
      R.lista = s.docs.map(d => ({ id: d.id, ...d.data() })).sort((a, b) => String(b.data || '').localeCompare(String(a.data || ''))); R.erro = null; }
    catch (e) { R.erro = e; R.lista = []; }
  }
  async function conectorUrl() {
    let u = ''; try { const s = await FB.db.doc('plataforma/publico').get(); u = (s.exists && s.data().asaasUrl) || ''; } catch (e) { }
    if (!u) try { const s = await FB.db.doc('plataforma/asaas').get(); u = (s.exists && s.data().conector) || ''; } catch (e) { }
    return String(u || '').replace(/\/+$/, '');
  }
  async function painel() {
    try { const u = await conectorUrl(); if (!u) return null; const tk = await FB.auth.currentUser.getIdToken();
      const r = await fetch(u + '/api/nex/painel', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + tk }, body: JSON.stringify({ mes: D.mes }) });
      const j = await r.json().catch(() => ({})); return r.ok ? j : null; } catch (e) { return null; }
  }
  // desafio da semana: o do NEX dono > ENGAJAMENTO (nexFechamentos/desafios, de nex-engaja-27dez.js) ou o que NEXD_DESAFIO.daSemana() der
  const diaLanc = l => { try { return l.criadoEm ? B.diaDe(l.criadoEm) : l.em ? B.diaDe(l.em) : ''; } catch (e) { return ''; } };
  async function desafios(ini, fim) {
    try {
      if (window.NEXD_DESAFIO && typeof NEXD_DESAFIO.daSemana === 'function') { const l = await NEXD_DESAFIO.daSemana(ini, fim); return { tem: true, l: (Array.isArray(l) ? l : l ? [l] : []).slice(0, 6) }; }
      const doc = (D.fech && D.fech.desafios) || null; if (!doc || !Array.isArray(doc.lista)) return { tem: !!doc, l: [] };
      const l = doc.lista.filter(d => d && !d.cancelado && d.inicio <= fim && d.fim >= ini).slice(0, 6).map(d => {
        const alvo = +d.alvo || 0, un = d.fonte === 'vendas' ? 'venda(s) de planos' : d.fonte === 'vagas' ? 'vaga(s) preenchida(s)' : d.fonte === 'prod' ? (d.produtoNome || 'lançamento(s)') : 'lançamento(s) validado(s)';
        const quem = D.pessoas.filter(p => p.ativo !== false && ((d.alvos || ['todos']).includes('todos') || (d.alvos || []).includes(B.ch(p.email))));
        const progresso = d.fonte === 'prod' || d.fonte === 'lanc' ? quem.map(p => ({ email: p.email, nome: p.nome || p.email, feito: D.lanc.filter(x => x.email === p.email && (d.fonte === 'lanc' || x.produtoId === d.produtoId) && (x.status || 'pendente') === 'validado' && diaLanc(x) >= d.inicio && diaLanc(x) <= d.fim).length, alvo })).sort((a, b) => b.feito - a.feito) : [];
        const venc = Object.keys(d.ganhadores || {}).filter(k => (d.ganhadores || {})[k]).map(k => (D.pessoas.find(p => B.ch(p.email) === k) || { email: k }).email);
        return { titulo: d.titulo || 'Desafio da semana', texto: `${num(alvo)} ${un}`, premio: +d.premio || 0, ini: d.inicio, fim: d.fim, progresso, vencedores: venc };
      });
      return { tem: true, l };
    } catch (e) { return { tem: true, l: [], erro: true }; }
  }
  // monta a pauta com os números de agora (a pauta fica guardada como está)
  async function montarPauta() {
    if (D.mes !== B.mesBR()) { D.mes = B.mesBR(); await carregar(); }
    let d = null; try { if (window.NEXD_RANK) { await NEXD_RANK.recarregarAoVivo(); d = await painel(); } } catch (e) { }
    const rk = window.NEXD_RANK ? NEXD_RANK.linhasRanking(d) : { l: [], esp: 0, du: { n: 0, pass: 0 } };
    const metas = {}; rk.l.forEach(x => x.mt.forEach(m => { const k = m.nome + '|' + (m.un || ''); const a = metas[k] = metas[k] || { nome: m.nome, un: m.un || '', rs: !!m.rs, real: 0, alvo: 0, pessoas: 0, bat: 0 }; a.real += +m.real || 0; a.alvo += +m.alvo || 0; a.pessoas++; if (m.bat) a.bat++; }));
    const pessoas = rk.l.filter(x => x.n).map(x => ({ email: x.p.email, nome: x.p.nome || x.p.email, geral: x.geral, bat: x.bat, n: x.n, rit: x.rit, metas: x.mt.map(m => ({ nome: m.nome, un: m.un || '', rs: !!m.rs, real: +m.real || 0, alvo: +m.alvo || 0, bat: !!m.bat })) }));
    const abaixo = rk.l.filter(x => x.n && (x.rit[0] === 'bad' || x.rit[0] === 'wa')).map(x => ({ email: x.p.email, nome: x.p.nome || x.p.email, geral: x.geral, rit: x.rit[1], falta: x.falta ? { nome: x.falta.nome, rs: !!x.falta.rs, q: Math.max(0, x.falta.alvo - x.falta.real) } : null }));
    const ini = segunda(hoje()), fim = somaDias(ini, 6), dz = await desafios(ini, fim), sete = somaDias(hoje(), -7), mais7 = somaDias(hoje(), 7);
    const avisos = D.avisos.filter(a => a.tipo !== 'feedback' && !a.arquivado && ((a.tipo !== 'lembrete' && String(a.criadoEm || '').slice(0, 10) >= sete) || (a.tipo === 'lembrete' && String(a.quando || '').slice(0, 10) >= hoje() && String(a.quando || '').slice(0, 10) <= mais7))).slice(0, 8).map(a => ({ tipo: a.tipo, titulo: a.titulo, quando: a.quando || a.criadoEm }));
    const pend = [];
    const nl = D.lanc.filter(l => (l.status || 'pendente') === 'pendente').length; if (nl) pend.push(`${nl} lançamento(s) esperando validação`);
    const np = (D.ped || []).filter(p => p.status === 'pendente').length; if (np) pend.push(`${np} pedido(s) da equipe para responder`);
    const nj = (D.just || []).filter(j => j.status === 'pendente').length; if (nj) pend.push(`${nj} justificativa(s) de ponto para responder`);
    try { if (window.NEXD_FEEDBACK) { const at = NEXD_FEEDBACK.todasAcoes().filter(x => x.st === 'at').length; if (at) pend.push(`${at} ação(ões) de plano de ação atrasada(s)`); const ta = NEXD_FEEDBACK.aAvaliar().length; if (ta) pend.push(`${ta} período(s) de teste para avaliar`); } } catch (e) { }
    return { mes: D.mes, esp: rk.esp, du: rk.du, conector: !!d, metas: Object.values(metas), pessoas, abaixo, desafio: dz, avisos, pend, ini, fim, montadaEm: agoraISO() };
  }

  /* ---------- tela ---------- */
  VIEWS.reuniao = el => {
    cab('Reunião da equipe', 'A pauta da semana com 1 clique: o resultado de cada meta, quem está abaixo do ritmo, o desafio da semana e os avisos. No fim, marque a presença e registre o combinado.');
    if (!R.lista) { el.innerHTML = '<div class="sk" style="height:200px"></div>'; lerReunioes().then(() => { if (D.view === 'reuniao') pintar(); }); return; }
    const abertas = R.lista.filter(r => r.status !== 'encerrada'), hojeR = R.lista.find(r => r.data === hoje());
    if (!R.atual) R.atual = (hojeR && hojeR.id) || (abertas[0] && abertas[0].id) || null;
    const r = R.lista.find(x => x.id === R.atual) || null;
    el.innerHTML = (semRegra(R.erro) ? `<div class="alerta wa">${ic('alerta')}<span>Não foi possível ler as reuniões. Confira se entrou com a conta da proprietária e toque em Atualizar.</span></div>` : '')
      + `<div class="re27-top"><span class="ic">${ic('reuniao', 24, '#F5C451')}</span><div class="t"><b>${r ? (r.status === 'encerrada' ? 'Reunião de ' + esc(dataBR(r.data)) + ' encerrada' : 'Reunião de ' + esc(dataBR(r.data)) + ' em andamento') : 'Reunião da semana'}</b><small>${r ? `Pauta montada em ${esc(quando(r.pauta && r.pauta.montadaEm))}` : 'A pauta junta as metas, o ritmo de cada um, o desafio e os avisos.'}</small></div>
        <button class="btn" id="reMon">${ic('reuniao', 15)}${hojeR ? 'Atualizar os números da pauta' : 'Montar a pauta desta semana'}</button></div>`
      + (r ? pautaHtml(r) : `<div class="card vazio">Toque em Montar a pauta desta semana para começar.</div>`)
      + `<section class="card"><h2>${ic('relogio')}Reuniões anteriores</h2>${R.lista.length ? R.lista.slice(0, 20).map(x => `<div class="re27-h"><div class="t"><b>${esc(dataBR(x.data))}</b><div class="un">${x.status === 'encerrada' ? `${(x.presentes || []).length} presente(s)${x.combinado ? ' · combinado registrado' : ''}` : 'em andamento'}</div></div>${x.id === R.atual ? '<span class="pill">Aberta aqui</span>' : `<button class="btn sec sm" data-reab="${esc(x.id)}">Abrir</button>`}</div>`).join('') : '<div class="vazio" style="padding:14px">Nenhuma reunião ainda.</div>'}</section>`;
    $('#reMon', el).onclick = async () => { const b = $('#reMon', el); if (R.montando) return; R.montando = true; b.disabled = true; b.textContent = 'Montando a pauta…';
      try { const p = await montarPauta(), id = 'reuniao_' + hoje(), ant = R.lista.find(x => x.id === id);
        const o = { data: hoje(), semana: p.ini, pauta: JSON.parse(JSON.stringify(p)), status: ant && ant.status === 'encerrada' ? 'encerrada' : 'aberta', atualizadaEm: agoraISO(), por: meuEmail(), ...(ant ? {} : { criadaEm: agoraISO(), presentes: [], combinado: '', avisosExtra: '' }) };
        await FB.db.doc('nexConfig/' + id).set(o, { merge: true }); R.atual = id; await lerReunioes(); toast(ant ? 'Números da pauta atualizados.' : 'Pauta pronta.'); }
      catch (e) { toast(erroTxt(e), true); } finally { R.montando = false; pintar(); } };
    $$('[data-reab]', el).forEach(b => b.onclick = () => { R.atual = b.dataset.reab; pintar(); scrollTo({ top: 0 }); });
    if (r) ligarPauta(el, r);
  };
  function pautaHtml(r) {
    const p = r.pauta || {}, enc = r.status === 'encerrada', pres = r.presentes || [];
    const time = D.pessoas.filter(x => x.ativo !== false && (cadDe(x.email) || {}).situacao !== 'encerrado');
    const metasH = (p.metas || []).length ? `<div class="re27-mt">${p.metas.map(m => `<div><small>${esc(m.nome)}</small><b>${valTxt(m, m.real)}</b> <span class="un">de ${valTxt(m, m.alvo)}${m.un && !m.rs ? ' ' + esc(m.un) : ''}</span>${bar(m.real, m.alvo)}<div class="un">${m.bat} de ${m.pessoas} bateram</div></div>`).join('')}</div>
      <div class="tw"><table><thead><tr><th>Pessoa</th><th>Perto da meta</th><th>Metas batidas</th><th>Ritmo</th></tr></thead><tbody>${p.pessoas.map(x => `<tr><td><b>${esc(x.nome)}</b><div class="un">${x.metas.map(m => `${esc(m.nome)}: ${valTxt(m, m.real)} de ${valTxt(m, m.alvo)}`).join(' · ')}</div></td><td>${pct(x.geral)}</td><td>${x.bat} de ${x.n}</td><td><span class="pill ${x.rit[0]}">${esc(x.rit[1])}</span></td></tr>`).join('')}</tbody></table></div>`
      : '<p class="un" style="margin:0">Nenhuma meta definida para o mês. As metas ficam em Metas do mês.</p>';
    const ab = (p.abaixo || []).length ? p.abaixo.map(x => `<div class="re27-li">${ic('desce', 18, '#B42318')}<span><b>${esc(x.nome)}</b> está ${esc(String(x.rit).toLowerCase())} (${pct(x.geral)} das metas, o esperado hoje é ${pct(p.esp)})${x.falta ? `: faltam <b>${x.falta.rs ? brl(x.falta.q) : num(x.falta.q)}</b> em ${esc(x.falta.nome)}` : ''}.</span></div>`).join('') : '<p class="un" style="margin:0">Ninguém abaixo do ritmo. Bom momento para reconhecer a equipe.</p>';
    const dz = p.desafio || {}, dzH = !dz.tem ? '<p class="un" style="margin:0">Nenhum desafio criado ainda. Crie em ENGAJAMENTO > Desafio da semana e ele entra aqui sozinho.</p>'
      : !(dz.l || []).length ? '<p class="un" style="margin:0">Nenhum desafio nesta semana.</p>'
      : dz.l.map(x => `<div class="re27-li">${ic('trofeu', 18, '#B54708')}<span><b>${esc(x.titulo || 'Desafio')}</b>${x.texto ? ' · ' + esc(x.texto) : ''}${x.premio ? ` · prêmio: <b>${esc(typeof x.premio === 'number' ? brl(x.premio) : x.premio)}</b>` : ''}${x.ini ? ` · de ${esc(dataBR(x.ini))} a ${esc(dataBR(x.fim))}` : ''}${(x.progresso || []).length ? `<div class="un">${x.progresso.slice(0, 12).map(y => `${esc(y.nome || y.email)}: ${num(y.feito)}${y.alvo ? ' de ' + num(y.alvo) : ''}`).join(' · ')}</div>` : ''}${(x.vencedores || []).length ? `<div class="un">Já venceram: ${x.vencedores.map(e => esc(pessoa(e).nome || e)).join(', ')}</div>` : ''}</span></div>`).join('');
    const av = (p.avisos || []).map(a => `<div class="re27-li">${ic(a.tipo === 'lembrete' ? 'relogio' : 'sino', 18, '#1A5CFF')}<span>${a.tipo === 'lembrete' ? 'Lembrete' : 'Comunicado'}: <b>${esc(a.titulo)}</b> · ${esc(quando(a.quando))}</span></div>`).join('') + (p.pend || []).map(t => `<div class="re27-li">${ic('alerta', 18, '#B54708')}<span>Para você: ${esc(t)}</span></div>`).join('');
    return `<div class="re27-wrap">
      ${!p.conector ? `<div class="alerta wa" style="margin-bottom:12px">${ic('alerta')}<span>O conector não respondeu quando a pauta foi montada: entram só as metas por produto e as que o NEX mede sozinho.</span></div>` : ''}
      <section class="card re27-sec"><h2>Resultado de cada meta</h2><p class="h">${esc(mesNome(p.mes || D.mes))} · ${p.du ? `${p.du.pass} de ${p.du.n} dias úteis` : ''} · ritmo esperado hoje ${pct(p.esp)}</p>${metasH}</section>
      <section class="card re27-sec"><h2>Quem está abaixo do ritmo</h2>${ab}</section>
      <section class="card re27-sec"><h2>Desafio da semana</h2>${dzH}</section>
      <section class="card re27-sec"><h2>Avisos</h2>${av || '<p class="un" style="margin:0 0 8px">Nenhum comunicado nesta semana.</p>'}<label class="f" style="margin-top:10px">Outros avisos para a reunião<textarea class="inp" id="reAv" maxlength="1500" rows="3" placeholder="O que você quer falar além disso"${enc ? ' disabled' : ''}>${esc(r.avisosExtra || '')}</textarea></label></section>
      <section class="card re27-sec"><h2>Presença e combinado</h2><p class="h">Marque quem participou e registre o que ficou combinado.</p>
        <div class="re27-pr">${time.map(x => `<label><input type="checkbox" data-rep="${esc(B.ch(x.email))}"${pres.includes(B.ch(x.email)) ? ' checked' : ''}${enc ? ' disabled' : ''}>${esc(x.nome || x.email)}</label>`).join('') || '<span class="un">Ninguém ativo na equipe.</span>'}</div>
        <label class="f" style="margin-top:12px">Combinado<textarea class="inp" id="reCb" maxlength="2000" rows="4" placeholder="O que a equipe combinou para a semana"${enc ? ' disabled' : ''}>${esc(r.combinado || '')}</textarea></label>
        <div class="nq-bar" style="margin-top:12px;display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end">${enc ? `<span class="un" style="margin-right:auto">Encerrada em ${esc(quando(r.encerradaEm))}${r.enviadoEm ? ' · combinado enviado à equipe' : ''}</span><button class="btn sec" id="reRe">Reabrir</button>` : '<button class="btn sec" id="reSv">Salvar e continuar depois</button>'}<button class="btn sec" id="reImp">${ic('imprimir', 15)}Imprimir a pauta</button>${enc ? `<button class="btn" id="reEnv"${r.combinado ? '' : ' disabled title="Sem combinado registrado"'}>${ic('sino', 15)}${r.enviadoEm ? 'Enviar de novo à equipe' : 'Enviar o combinado à equipe'}</button>` : `<button class="btn" id="reEnc">${ic('ok', 15)}Encerrar a reunião</button>`}</div></section></div>`;
  }
  function ligarPauta(el, r) {
    const ler = () => ({ presentes: $$('[data-rep]', el).filter(c => c.checked).map(c => c.dataset.rep), combinado: ($('#reCb', el) || {}).value ? $('#reCb', el).value.trim().slice(0, 2000) : '', avisosExtra: ($('#reAv', el) || {}).value ? $('#reAv', el).value.trim().slice(0, 1500) : '' });
    const gravar = async (o, msg) => { try { await FB.db.doc('nexConfig/' + r.id).set({ ...o, atualizadaEm: agoraISO() }, { merge: true }); await lerReunioes(); toast(msg); pintar(); } catch (e) { toast(erroTxt(e), true); } };
    const sv = $('#reSv', el); if (sv) sv.onclick = () => gravar(ler(), 'Reunião salva.');
    const en = $('#reEnc', el); if (en) en.onclick = async () => { const o = ler(); if (!o.presentes.length) return toast('Marque quem participou da reunião.', true);
      if (!o.combinado && !(await confirma('Encerrar sem registrar o combinado?'))) return;
      const time = D.pessoas.filter(x => x.ativo !== false && (cadDe(x.email) || {}).situacao !== 'encerrado').map(x => B.ch(x.email));
      gravar({ ...o, ausentes: time.filter(k => !o.presentes.includes(k)), status: 'encerrada', encerradaEm: agoraISO() }, 'Reunião encerrada e guardada.'); };
    const re = $('#reRe', el); if (re) re.onclick = () => gravar({ status: 'aberta' }, 'Reunião reaberta.');
    const im = $('#reImp', el); if (im) im.onclick = () => imprimir(r, ler());
    const ev = $('#reEnv', el); if (ev) ev.onclick = async () => {
      if (!(await confirma(`Mandar o combinado da reunião de ${esc(dataBR(r.data))} para toda a equipe como comunicado do NEX? A equipe vê ao entrar no NEX.`))) return;
      try { await FB.db.collection('nexAvisos').add({ tipo: 'comunicado', titulo: ('Combinado da reunião de ' + dataBR(r.data)).slice(0, 80), texto: String(r.combinado || '').slice(0, 2000), alvos: ['todos'], criadoEm: agoraISO(), arquivado: false, por: meuEmail(), reuniao: r.id });
        await FB.db.doc('nexConfig/' + r.id).set({ enviadoEm: agoraISO() }, { merge: true }); await lerReunioes(); await carregar(); toast('Combinado enviado. A equipe vê no NEX.'); pintar(); }
      catch (e) { toast(erroTxt(e), true); } };
  }
  function imprimir(r, o) {
    const p = r.pauta || {}, w = window.open('', '_blank'); if (!w) return toast('Libere as janelas do navegador para imprimir.', true);
    const pres = (o.presentes || []).map(k => { const x = D.pessoas.find(y => B.ch(y.email) === k); return x ? x.nome || x.email : k; });
    w.document.write(`<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><title>Pauta da reunião</title><style>body{font-family:Arial,sans-serif;color:#0A1733;margin:26px;font-size:13.5px}h1{font-size:20px;margin:0}h2{font-size:15px;margin:20px 0 6px;border-bottom:2px solid #0A1733;padding-bottom:4px}table{width:100%;border-collapse:collapse}td,th{border:1px solid #D0D5DD;padding:6px 8px;text-align:left}th{background:#F2F4F7}.m{white-space:pre-wrap;border:1px solid #D0D5DD;padding:10px;min-height:60px}p{margin:4px 0}</style></head><body>
      <h1>Reunião da equipe NEXUM</h1><p>${esc(dataBR(r.data))} · ${esc(mesNome(p.mes || D.mes))} · ritmo esperado hoje ${pct(p.esp)}</p>
      <h2>1. Resultado de cada meta</h2>${(p.metas || []).length ? `<table><tr><th>Meta</th><th>Feito</th><th>Meta</th><th>Bateram</th></tr>${p.metas.map(m => `<tr><td>${esc(m.nome)}</td><td>${valTxt(m, m.real)}</td><td>${valTxt(m, m.alvo)}</td><td>${m.bat} de ${m.pessoas}</td></tr>`).join('')}</table><table style="margin-top:8px"><tr><th>Pessoa</th><th>Perto da meta</th><th>Metas batidas</th><th>Ritmo</th></tr>${p.pessoas.map(x => `<tr><td>${esc(x.nome)}</td><td>${pct(x.geral)}</td><td>${x.bat} de ${x.n}</td><td>${esc(x.rit[1])}</td></tr>`).join('')}</table>` : '<p>Nenhuma meta definida para o mês.</p>'}
      <h2>2. Quem está abaixo do ritmo</h2>${(p.abaixo || []).length ? p.abaixo.map(x => `<p>${esc(x.nome)}: ${pct(x.geral)}${x.falta ? `, faltam ${x.falta.rs ? brl(x.falta.q) : num(x.falta.q)} em ${esc(x.falta.nome)}` : ''}</p>`).join('') : '<p>Ninguém abaixo do ritmo.</p>'}
      <h2>3. Desafio da semana</h2>${p.desafio && (p.desafio.l || []).length ? p.desafio.l.map(x => `<p><b>${esc(x.titulo || 'Desafio')}</b>${x.texto ? ': ' + esc(x.texto) : ''}${x.premio ? ' · prêmio ' + esc(typeof x.premio === 'number' ? brl(x.premio) : x.premio) : ''}</p>`).join('') : '<p>Nenhum desafio nesta semana.</p>'}
      <h2>4. Avisos</h2>${(p.avisos || []).map(a => `<p>${a.tipo === 'lembrete' ? 'Lembrete' : 'Comunicado'}: ${esc(a.titulo)}</p>`).join('')}${o.avisosExtra ? `<div class="m">${esc(o.avisosExtra)}</div>` : (p.avisos || []).length ? '' : '<p>Nenhum.</p>'}
      <h2>5. Presença e combinado</h2><p>Presentes: ${pres.length ? esc(pres.join(', ')) : '________________'}</p><div class="m">${esc(o.combinado || '')}</div><script>setTimeout(function(){print()},300)<\/script></body></html>`);
    w.document.close();
  }
  const _rec = recarregar; recarregar = async function () { R.lista = null; return _rec.apply(this, arguments); };
  window.NEXD_REUNIAO = { montarPauta, lerReunioes };
})();
