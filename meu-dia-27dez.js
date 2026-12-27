/* =====================================================================
   Meu dia e Tarefas do dono (27/12/2026, pedido da Wevellen, itens 2 e 11 da lista do Painel do Dono)

   MEU DIA (primeira tela do Painel do Dono, só a proprietária)
   - Junta numa tela o que só ela decide hoje, cada item com o botão para resolver ali mesmo:
     pedidos da equipe para aprovar (cortesia, dias a mais, renovação, troca de plano...), acordos e pedidos
     dos clientes do NEXUM PAY esperando decisão, acessos temporários pendentes, incidentes abertos, chamados
     técnicos graves (sistema parado ou prazo vencido), cancelamentos novos, regras do banco desatualizadas e
     as tarefas do dono que vencem hoje ou estão atrasadas.
   - "Ver amanhã" esconde um item até o dia seguinte (nexConfig/donoMeuDia.ocultos).
   - Também: limites dos serviços (70%+) e vencimentos em 15 dias (window.NXLAV) e pedidos de LGPD com prazo em até
     5 dias (window.nxLgpd27), quando esses módulos estão no Painel.
   - De onde vem cada coisa: pedidosEquipe (A.pe), servidor do NEXUM PAY (pedidosFila e segTempLista; sem o
     servidor colado o item avisa), incidentes, tecFila (NXTEC.FILA), cancelamentos, falhas (motivo regras) e
     um teste de gravação nas coleções mais novas das regras (apaga um documento que não existe; só passa se o
     bloco daquela versão estiver colado).

   PARA OUTROS MÓDULOS ACRESCENTAREM ITENS NO MEU DIA (sem mexer neste arquivo):
     (window.MEUDIA = window.MEUDIA || {}).fontes = (window.MEUDIA.fontes || []);
     window.MEUDIA.fontes.push(async () => [{
       k: 'meumodulo:id',            // chave única (o "Ver amanhã" usa ela)
       sec: 'Limites dos serviços',  // nome do grupo na tela (itens com o mesmo nome ficam juntos)
       ic: '<path d="..."/>',        // ícone SVG 24x24 (só o miolo), sem emoji
       tit: 'Firebase em 82% das leituras', sub: 'texto curto', urg: true, desde: '2026-12-27T10:00:00Z',
       acoes: [{ rot: 'Abrir', prim: true, fn: () => go('minhatela') }]
     }]);
     window.MEUDIA.atualizar && window.MEUDIA.atualizar();
   Teste de regra novo: window.MEUDIA.sondas.push({ col: 'colecaoNova', desde: 'v40' }) (coleção em que as
   regras deixam a proprietária apagar; o teste apaga nexConfig-like "_sondaMeuDia", que não existe).

   TAREFAS DO DONO (menu Tarefas do dono)
   - Lista com prazo e prioridade, ligada (opcional) a uma empresa, chamado do suporte, chamado técnico ou
     incidente. Concluir, adiar, editar, excluir. As que vencem hoje e as atrasadas aparecem no Meu dia.
   - Ficam em nexConfig/donoTarefas (só a proprietária lê e grava: as regras de hoje já permitem, nada a colar).
   - Botão "Criar tarefa" na ficha da empresa. Outros módulos: window.nxTarefas.nova({ tipo: 'empresa'|'suporte'|
     'tec'|'incidente', id, nome }, 'título sugerido').

   Voltar: tirar a linha <script src="meu-dia-27dez.js"> do index.html (o Painel volta a abrir na Visão geral).
   ===================================================================== */
(function () {
  'use strict';
  if (typeof NAV === 'undefined' || typeof go !== 'function' || typeof modal !== 'function' || typeof A === 'undefined' || window.__md27) return;
  window.__md27 = 1;
  const W = window, D = document;
  const ok = f => { try { return f(); } catch (e) { self.__eng && __eng(e); return undefined; } };
  const E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const SV = (d, w) => `<svg viewBox="0 0 24 24" width="${w || 18}" height="${w || 18}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const IC = {
    sol: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    tarefa: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="m8 11 2 2 4-4M8 17h8"/>',
    pedido: '<path d="M16 3H8a2 2 0 0 0-2 2v16l6-3 6 3V5a2 2 0 0 0-2-2z"/>',
    acordo: '<path d="m11 17 2 2a1.4 1.4 0 0 0 2-2"/><path d="m14 14 2.5 2.5a1.4 1.4 0 0 0 2-2l-3-3"/><path d="m21 3-6.5 6.5-3-3a2 2 0 0 0-2.8 0L3 12.2"/><path d="m3 21 6-6"/>',
    chave: '<circle cx="8" cy="15" r="4"/><path d="m11 12 9-9M17 6l3 3M15 8l2 2"/>',
    inc: '<path d="M12 3 2 20h20z"/><path d="M12 10v4M12 17h.01"/>',
    tec: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4z"/>',
    sair: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
    banco: '<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14a9 3 0 0 0 18 0V5"/><path d="M3 12a9 3 0 0 0 18 0"/>',
    ok: '<path d="m5 12 5 5 9-10"/>', x: '<path d="M18 6 6 18M6 6l12 12"/>', mais: '<path d="M12 5v14M5 12h14"/>',
    relogio: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', atual: '<path d="M21 12a9 9 0 1 1-2.6-6.4L21 8"/><path d="M21 3v5h-5"/>',
    olhoX: '<path d="M3 3l18 18M10.6 6.1A10 10 0 0 1 12 6c6.5 0 10 6 10 6a17 17 0 0 1-3.2 3.9M6.6 6.6A17 17 0 0 0 2 12s3.5 6 10 6a9.6 9.6 0 0 0 4.4-1"/>',
    predio: '<path d="M4 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16M16 9h2a2 2 0 0 1 2 2v10M8 7h4M8 11h4M8 15h4M3 21h18"/>',
    chat: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>', lapis: '<path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
    lixo: '<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/>', cal: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    seta: '<path d="M5 12h14M13 6l6 6-6 6"/>', zap: '<path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z"/>', link: '<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>'
  };
  const MD = W.MEUDIA = W.MEUDIA || {}; MD.fontes = MD.fontes || []; MD.sondas = MD.sondas || [];
  /* testes das regras: coleção em que só o bloco daquela versão deixa a proprietária apagar (mais nova primeiro) */
  [{ col: 'nexTreinoMod', desde: 'v32' }, { col: 'nexAusencias', desde: 'v30' }, { col: 'incidentes', desde: 'v27' }, { col: 'tecAlertas', desde: 'v22' }].forEach(s => { if (!MD.sondas.some(x => x.col === s.col)) MD.sondas.push(s); });

  const dono = () => ok(() => A.papel === 'dono' && (typeof papelAtual !== 'function' || papelAtual() === 'dono')) === true;
  const agora = () => new Date().toISOString();
  const tsMs = v => { if (!v) return null; if (typeof v === 'number') return v; if (v.toDate) return v.toDate().getTime(); if (v.seconds) return v.seconds * 1000; const t = Date.parse(v); return isNaN(t) ? null : t; };
  const diaBR = (d = new Date()) => new Date(d.getTime() - 3 * 36e5).toISOString().slice(0, 10); // dia em Brasília
  const somaDia = (s, n) => { const d = new Date(s + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
  const fdia = s => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(s || '')); return m ? `${m[3]}/${m[2]}` : ''; };
  const ha = v => { const t = tsMs(v); if (!t) return ''; const m = Math.round((Date.now() - t) / 6e4); if (m < 1) return 'agora'; if (m < 60) return `há ${m} min`; const h = Math.round(m / 60); if (h < 24) return `há ${h} h`; const d = Math.round(h / 24); return d === 1 ? 'ontem' : `há ${d} dias`; };
  const emailEu0 = () => ok(() => emailEu()) || String(((FB.auth || {}).currentUser || {}).email || '').toLowerCase();
  const tById0 = id => ok(() => tById(id)) || (A.tenants || []).find(t => t.id === id) || null;
  const log0 = (a, t) => ok(() => logEq(a, t));
  const semModal = () => { const r = D.getElementById('modal-root'); return !r || !r.innerHTML.trim(); };
  const erroTxt = e => (e && e.code === 'permission-denied') ? 'O Firebase recusou (regras).' : String((e && (e.message || e.code)) || e || 'erro');

  /* =====================================================================
     TAREFAS DO DONO: dados (nexConfig/donoTarefas)
     ===================================================================== */
  const PRI = { alta: ['Alta', 'bad'], media: ['Média', 'warn'], baixa: ['Baixa', ''] };
  const LIG = { empresa: ['Empresa', IC.predio], suporte: ['Chamado do suporte', IC.chat], tec: ['Chamado técnico', IC.tec], incidente: ['Incidente', IC.inc] };
  const T = { lista: [], ouvindo: false, erro: '', carregado: false, aba: 'abertas', q: '' };
  const refT = () => FB.db.doc('nexConfig/donoTarefas');
  function ouvirTarefas() {
    if (T.ouvindo || !dono() || typeof FB === 'undefined' || !FB.db) return; T.ouvindo = true;
    const u = refT().onSnapshot(s => { T.lista = ((s.exists && s.data().lista) || []).filter(x => x && x.id); T.carregado = true; T.erro = ''; mudou(); },
      e => { T.erro = erroTxt(e); T.carregado = true; T.ouvindo = false; mudou(); });
    ok(() => A.unsub.push(() => { u(); T.ouvindo = false; }));
  }
  /* grava a lista inteira lendo a versão mais nova antes (transação quando o Firebase tem) */
  async function mexer(fn) {
    const aplicar = l => { l = (l || []).slice(); const r = fn(l) || l; const lim = Date.now() - 120 * 864e5; return r.filter(x => !x.feita || (tsMs(x.feitaEm) || Date.now()) > lim).slice(-600); };
    if (FB.db.runTransaction) return FB.db.runTransaction(async tr => { const s = await tr.get(refT()); const l = aplicar((s.exists && s.data().lista) || []); tr.set(refT(), { lista: l, atualizadoEm: agora() }, { merge: true }); T.lista = l; });
    const s = await refT().get(); const l = aplicar((s.exists && s.data().lista) || []); await refT().set({ lista: l, atualizadoEm: agora() }, { merge: true }); T.lista = l;
  }
  const novaId = () => 't' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const abertas = () => T.lista.filter(x => !x.feita);
  const hojeS = () => diaBR();
  const situ = x => { if (x.feita) return 'feita'; if (!x.prazo) return 'sem'; const h = hojeS(); return x.prazo < h ? 'atrasada' : x.prazo === h ? 'hoje' : x.prazo === somaDia(h, 1) ? 'amanha' : x.prazo <= somaDia(h, 7) ? 'semana' : 'depois'; };
  const SIT = { atrasada: 'Atrasadas', hoje: 'Hoje', amanha: 'Amanhã', semana: 'Próximos 7 dias', depois: 'Mais para frente', sem: 'Sem prazo', feita: 'Concluídas' };
  const ordPri = { alta: 0, media: 1, baixa: 2 };
  const ordenar = l => l.slice().sort((a, b) => (a.prazo || '9999') .localeCompare(b.prazo || '9999') || (ordPri[a.pri] ?? 1) - (ordPri[b.pri] ?? 1) || String(a.criadaEm || '').localeCompare(String(b.criadaEm || '')));

  async function concluir(id, feita = true) {
    const x = T.lista.find(y => y.id === id); if (!x) return;
    try { await mexer(l => l.map(y => y.id === id ? { ...y, feita, feitaEm: feita ? agora() : null } : y)); toast(feita ? 'Tarefa concluída.' : 'Tarefa reaberta.'); log0(feita ? 'tarefa-feita' : 'tarefa-reaberta', x.titulo); mudou(); }
    catch (e) { toast('Não foi possível salvar: ' + erroTxt(e), true); }
  }
  async function adiar(id, dias) {
    const x = T.lista.find(y => y.id === id); if (!x) return;
    const base = x.prazo && x.prazo > hojeS() ? x.prazo : hojeS(), p = somaDia(base, dias);
    try { await mexer(l => l.map(y => y.id === id ? { ...y, prazo: p, adiada: (y.adiada || 0) + 1 } : y)); toast(`Tarefa para ${fdia(p)}.`); mudou(); } catch (e) { toast('Não foi possível salvar: ' + erroTxt(e), true); }
  }
  function abrirLigado(lg) {
    if (!lg || !lg.tipo) return;
    if (lg.tipo === 'empresa') { const t = tById0(lg.id); return t ? detalhes(t) : toast('Empresa não encontrada (pode ter sido excluída).', true); }
    if (lg.tipo === 'suporte') return typeof supChat === 'function' && (A.sup || []).some(s => s.protocolo === lg.id) ? supChat(lg.id) : go('sup');
    if (lg.tipo === 'tec') { const N = W.NXTEC; return N && N.detalheFila && ((N.FILA || {}).l || []).some(c => c.id === lg.id) ? N.detalheFila(lg.id) : go('tecfila'); }
    if (lg.tipo === 'incidente') return go('incid');
  }
  const ligadoTxt = lg => lg && lg.tipo && LIG[lg.tipo] ? `${LIG[lg.tipo][0]}: ${lg.nome || lg.id}` : '';

  /* opções para ligar a tarefa */
  function opcoesLigar(tipo) {
    if (tipo === 'empresa') return (A.tenants || []).filter(t => !t.robo).slice().sort((a, b) => String(a.nome || '').localeCompare(String(b.nome || ''), 'pt-BR')).map(t => [t.id, t.nome || t.id]);
    if (tipo === 'suporte') return (A.sup || []).filter(s => s.protocolo).slice().sort((a, b) => ((a.status === 'concluido' || a.status === 'cancelado') - (b.status === 'concluido' || b.status === 'cancelado')) || String(tsMs(b.criadoEm) || '').localeCompare(String(tsMs(a.criadoEm) || ''))).slice(0, 250).map(s => [s.protocolo, `${s.protocolo} · ${s.empresa || ''}${s.status === 'concluido' ? ' (concluído)' : ''}`]);
    if (tipo === 'tec') return (((W.NXTEC || {}).FILA || {}).l || []).slice(0, 250).map(c => [c.id, `${c.titulo || 'Chamado'}${c.empresa ? ' · ' + c.empresa : ''}`]);
    if (tipo === 'incidente') return INC.l.slice(0, 200).map(i => [i.id, `${i.motivo || 'Incidente'}${i.status && i.status !== 'aberto' ? ' (' + i.status + ')' : ''}`]);
    return [];
  }
  function form(x, pre) {
    x = x || {}; pre = pre || {};
    const lg = x.ligado || pre.ligado || null, ed = !!x.id;
    const op = (l, v) => l.map(([k, n]) => `<option value="${E(k)}"${k === v ? ' selected' : ''}>${E(n)}</option>`).join('');
    modal(ed ? 'Editar tarefa' : 'Nova tarefa', `<div class="md27-f">
      <div class="fld"><label for="md27-t">O que fazer</label><input class="inp" id="md27-t" maxlength="200" value="${E(x.titulo || pre.titulo || '')}" placeholder="Ex.: ligar para a Loja X sobre o upgrade"></div>
      <div class="md27-g2"><div class="fld"><label for="md27-p">Prazo</label><input class="inp" type="date" id="md27-p" value="${E(x.id ? (x.prazo || '') : (pre.prazo || hojeS()))}"></div>
        <div class="fld"><label for="md27-pr">Prioridade</label><select class="inp" id="md27-pr">${op(Object.entries(PRI).map(([k, v]) => [k, v[0]]), x.pri || pre.pri || 'media')}</select></div></div>
      <div class="md27-g2"><div class="fld"><label for="md27-lt">Ligar a</label><select class="inp" id="md27-lt"><option value="">Nada</option>${op(Object.entries(LIG).map(([k, v]) => [k, v[0]]), lg ? lg.tipo : '')}</select></div>
        <div class="fld" id="md27-lw"><label for="md27-li">Qual</label><select class="inp" id="md27-li"></select></div></div>
      <div class="fld"><label for="md27-n">Anotação (opcional)</label><textarea class="inp" id="md27-n" rows="3" maxlength="1000">${E(x.nota || pre.nota || '')}</textarea></div>
      <p class="md27-er" id="md27-er" role="alert"></p></div>`,
      { foot: `${ed ? `<button class="btn ghost" id="md27-x" style="color:var(--bad);margin-right:auto">${SV(IC.lixo, 16)} Excluir</button>` : ''}<button class="btn sec" data-close>Cancelar</button><button class="btn" id="md27-ok">${ed ? 'Salvar' : 'Criar tarefa'}</button>`,
        onMount: m => {
          m.classList.add('md27m');
          const q = s => m.querySelector(s), lt = q('#md27-lt'), li = q('#md27-li');
          const enchar = () => { const t = lt.value, l = opcoesLigar(t); q('#md27-lw').style.display = t ? '' : 'none';
            const atual = lg && lg.tipo === t ? lg.id : '', tem = l.some(o => o[0] === atual);
            li.innerHTML = (t && !l.length ? '<option value="">Nada nesta lista agora</option>' : '') + (atual && !tem ? `<option value="${E(atual)}" selected>${E(lg.nome || atual)}</option>` : '') + op(l, atual); };
          lt.onchange = enchar; enchar(); setTimeout(() => q('#md27-t').focus(), 30);
          const x0 = q('#md27-x'); if (x0) x0.onclick = () => confirmar('Excluir esta tarefa? Ela some da lista.', async () => { try { await mexer(l => l.filter(y => y.id !== x.id)); toast('Tarefa excluída.'); log0('tarefa-excluida', x.titulo); mudou(); } catch (e) { toast(erroTxt(e), true); } }, 'Excluir', true);
          q('#md27-ok').onclick = async ev => {
            const b = ev.currentTarget, tit = q('#md27-t').value.trim(), er = s => (q('#md27-er').textContent = s || '');
            if (tit.length < 3) return er('Escreva o que fazer (pelo menos 3 letras).');
            const tipo = lt.value, idL = tipo ? li.value : '';
            if (tipo && !idL) return er('Escolha a qual ' + LIG[tipo][0].toLowerCase() + ' a tarefa fica ligada, ou deixe "Nada".');
            const nomeL = tipo ? ((opcoesLigar(tipo).find(o => o[0] === idL) || [])[1] || (lg && lg.id === idL ? lg.nome : idL)) : '';
            const dados = { titulo: tit.slice(0, 200), prazo: q('#md27-p').value || '', pri: q('#md27-pr').value, nota: q('#md27-n').value.trim().slice(0, 1000), ligado: tipo ? { tipo, id: String(idL).slice(0, 120), nome: String(nomeL).slice(0, 160) } : null };
            b.disabled = true; er('');
            try {
              if (ed) await mexer(l => l.map(y => y.id === x.id ? { ...y, ...dados, editadaEm: agora() } : y));
              else await mexer(l => l.concat([{ id: novaId(), ...dados, feita: false, criadaEm: agora(), por: emailEu0() }]));
              closeModal(true); toast(ed ? 'Tarefa salva.' : 'Tarefa criada.'); if (!ed) log0('tarefa-nova', dados.titulo); mudou();
            } catch (e) { b.disabled = false; er('Não foi possível salvar: ' + erroTxt(e)); }
          };
        } });
  }
  W.nxTarefas = { nova: (ligado, titulo, extra) => form(null, Object.assign({ ligado: ligado || null, titulo: titulo || '' }, extra || {})), lista: () => T.lista.slice(), abrir: () => go('tarefas') };

  function linhaTarefa(x, curta) {
    const s = situ(x), p = PRI[x.pri] || PRI.media, lg = ligadoTxt(x.ligado);
    return `<div class="md27-tr ${x.feita ? 'ft' : ''} ${s === 'atrasada' ? 'atr' : ''}">
      <button class="md27-ck" data-tfeita="${E(x.id)}" aria-label="${x.feita ? 'Reabrir' : 'Concluir'}: ${E(x.titulo)}" title="${x.feita ? 'Reabrir' : 'Concluir'}">${x.feita ? SV(IC.ok, 15) : ''}</button>
      <div class="md27-tx"><b>${E(x.titulo)}</b><span>${[x.prazo ? (s === 'atrasada' ? `Venceu em ${fdia(x.prazo)}` : s === 'hoje' ? 'Vence hoje' : `Prazo ${fdia(x.prazo)}`) : 'Sem prazo', x.feita && x.feitaEm ? 'concluída ' + ha(x.feitaEm) : ''].filter(Boolean).map(E).join(' · ')}</span>
        ${lg ? `<button class="md27-lg" data-tlig="${E(x.id)}">${SV((LIG[x.ligado.tipo] || [])[1] || IC.link, 13)} ${E(lg)}</button>` : ''}${x.nota && !curta ? `<p>${E(x.nota)}</p>` : ''}</div>
      <span class="pill ${p[1]}">${p[0]}</span>
      <div class="md27-ac">${x.feita ? '' : `<button class="btn ghost sm" data-tad="${E(x.id)}" title="Passar para amanhã">${SV(IC.cal, 15)} Amanhã</button>`}${curta ? '' : `<button class="btn ghost sm" data-ted="${E(x.id)}" aria-label="Editar ${E(x.titulo)}">${SV(IC.lapis, 15)}</button>`}</div></div>`;
  }
  function ligarTarefas(el) {
    el.querySelectorAll('[data-tfeita]').forEach(b => b.onclick = () => { const x = T.lista.find(y => y.id === b.dataset.tfeita); if (x) concluir(x.id, !x.feita); });
    el.querySelectorAll('[data-tad]').forEach(b => b.onclick = () => { const x = T.lista.find(y => y.id === b.dataset.tad); if (x) adiar(x.id, 1); });
    el.querySelectorAll('[data-ted]').forEach(b => b.onclick = () => { const x = T.lista.find(y => y.id === b.dataset.ted); if (x) form(x); });
    el.querySelectorAll('[data-tlig]').forEach(b => b.onclick = () => { const x = T.lista.find(y => y.id === b.dataset.tlig); if (x) abrirLigado(x.ligado); });
  }

  function vTarefas(el) {
    ouvirTarefas();
    if (!T.carregado) { el.innerHTML = '<div class="panel empty">Carregando as tarefas…</div>'; return; }
    const ab = abertas(), h = hojeS(), mes = h.slice(0, 7);
    const n = k => ab.filter(x => situ(x) === k).length, feitasMes = T.lista.filter(x => x.feita && diaBR(new Date(tsMs(x.feitaEm) || 0)).slice(0, 7) === mes).length;
    const qq = T.q.trim().toLowerCase(), filtra = l => qq ? l.filter(x => [x.titulo, x.nota, ligadoTxt(x.ligado)].join(' ').toLowerCase().includes(qq)) : l;
    let corpo = '';
    if (T.aba === 'abertas') {
      const grupos = ['atrasada', 'hoje', 'amanha', 'semana', 'depois', 'sem'].map(k => [k, ordenar(filtra(ab.filter(x => situ(x) === k)))]).filter(g => g[1].length);
      corpo = grupos.length ? grupos.map(([k, l]) => `<section class="md27-gr ${k}"><h3>${SIT[k]} <span>${l.length}</span></h3>${l.map(x => linhaTarefa(x)).join('')}</section>`).join('')
        : `<div class="md27-vz">${SV(IC.tarefa, 34)}<b>${qq ? 'Nenhuma tarefa com essa busca' : 'Nenhuma tarefa aberta'}</b><span>Anote aqui o que só você vai fazer, com prazo. As que vencem hoje aparecem no Meu dia.</span></div>`;
    } else {
      const l = filtra(T.lista.filter(x => x.feita)).sort((a, b) => String(tsMs(b.feitaEm) || '').localeCompare(String(tsMs(a.feitaEm) || '')));
      corpo = l.length ? `<section class="md27-gr">${l.slice(0, 150).map(x => linhaTarefa(x)).join('')}</section>` : `<div class="md27-vz">${SV(IC.ok, 34)}<b>Nenhuma tarefa concluída ainda</b></div>`;
    }
    el.innerHTML = `<div class="md27">
      <section class="md27-hero sm"><span class="md27-hi">${SV(IC.tarefa, 26)}</span><div><h2>Tarefas do dono</h2><p>O que só você vai fazer, com prazo e prioridade. Ligue a tarefa a uma empresa, a um chamado ou a um incidente para abrir com um toque.</p></div>
        <button class="btn" id="md27-nova">${SV(IC.mais, 16)} Nova tarefa</button></section>
      ${T.erro ? `<div class="md27-av">${SV(IC.inc, 16)} Não consegui ler as tarefas: ${E(T.erro)}</div>` : ''}
      <div class="md27-k"><div class="${n('atrasada') ? 'bad' : ''}"><b>${n('atrasada')}</b><span>atrasadas</span></div><div class="${n('hoje') ? 'at' : ''}"><b>${n('hoje')}</b><span>para hoje</span></div><div><b>${n('amanha') + n('semana')}</b><span>nos próximos 7 dias</span></div><div><b>${feitasMes}</b><span>concluídas no mês</span></div></div>
      <section class="panel md27-p"><div class="md27-bar"><div class="ca-tabs md27-tabs" role="tablist">${[['abertas', `Abertas (${ab.length})`], ['feitas', 'Concluídas']].map(([k, t]) => `<button role="tab" aria-selected="${T.aba === k}" class="${T.aba === k ? 'on' : ''}" data-tab="${k}">${t}</button>`).join('')}</div>
        <input class="inp" id="md27-q" placeholder="Procurar tarefa" value="${E(T.q)}" aria-label="Procurar tarefa"></div>${corpo}</section></div>`;
    el.querySelector('#md27-nova').onclick = () => form();
    el.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { T.aba = b.dataset.tab; vTarefas(el); });
    const qi = el.querySelector('#md27-q'); qi.oninput = () => { T.q = qi.value; const p = qi.selectionStart; vTarefas(el); const n2 = el.querySelector('#md27-q'); n2.focus(); try { n2.setSelectionRange(p, p); } catch (e) { } };
    ligarTarefas(el);
  }

  /* =====================================================================
     MEU DIA: fontes
     ===================================================================== */
  const INC = { l: [], ouvindo: false, erro: '' };
  function ouvirInc() {
    if (INC.ouvindo || !dono() || typeof FB === 'undefined' || !FB.db) return; INC.ouvindo = true;
    const u = FB.db.collection('incidentes').onSnapshot(s => { INC.l = s.docs.map(d => ({ id: d.id, ...d.data() })).filter(x => x.id.charAt(0) !== '_').sort((a, b) => String(tsMs(b.criadoEm) || '').localeCompare(String(tsMs(a.criadoEm) || ''))); INC.erro = ''; mudou(); },
      e => { INC.erro = erroTxt(e); INC.ouvindo = false; });
    ok(() => A.unsub.push(() => { u(); INC.ouvindo = false; }));
  }
  const OC = { ocultos: {}, ouvindo: false };
  function ouvirOcultos() {
    if (OC.ouvindo || !dono()) return; OC.ouvindo = true;
    const u = FB.db.doc('nexConfig/donoMeuDia').onSnapshot(s => { OC.ocultos = (s.exists && s.data().ocultos) || {}; mudou(); }, () => { OC.ouvindo = false; });
    ok(() => A.unsub.push(() => { u(); OC.ouvindo = false; }));
  }
  const oculto = k => { const a = OC.ocultos[String(k).replace(/[.~*/\[\]]/g, '_')]; return a && a > hojeS(); };
  async function ocultar(k) {
    const ch = String(k).replace(/[.~*/\[\]]/g, '_'), h = hojeS(), limpos = {};
    Object.entries(OC.ocultos).forEach(([a, b]) => { if (b > h) limpos[a] = b; }); limpos[ch] = somaDia(h, 1);
    OC.ocultos = limpos; mudou();
    try { await FB.db.doc('nexConfig/donoMeuDia').set({ ocultos: limpos, em: agora() }); } catch (e) { toast('Não foi possível guardar: ' + erroTxt(e), true); }
  }

  /* cache das fontes que precisam ir buscar (servidor do PAY, cancelamentos, falhas, regras) */
  const CA = {};
  async function cache(k, ms, fn) {
    const c = CA[k]; if (c && Date.now() - c.em < ms) return c.v;
    if (c && c.p) return c.p;
    const p = (async () => { try { const v = await fn(); CA[k] = { v, em: Date.now() }; return v; } catch (e) { const v = { erro: e && e.message ? e.message : String(e) }; CA[k] = { v, em: Date.now() }; return v; } })();
    CA[k] = Object.assign(CA[k] || {}, { p }); return p;
  }
  const limparCache = () => Object.keys(CA).forEach(k => delete CA[k]);

  const PEQ_IC = { liberar5: IC.cal, teste7: IC.cal, renovar: IC.acordo, plano: IC.seta, bloquear: IC.chave, suspender: IC.chave, reativar: IC.chave, excluir: IC.lixo };
  function fonteEquipe() {
    return (A.pe || []).filter(x => x.status === 'pendente' && x.acao !== 'comissao').map(x => {
      const P = W.nxPedEq, n = P ? P.acaoDe(x.acao).n : (x.acao || 'Pedido'), aberto = !!x.aprovEm;
      const cortesia = /cortesia/i.test(x.motivo || '');
      return { k: 'peq:' + x.id, sec: 'equipe', ic: PEQ_IC[x.acao] || IC.pedido, urg: !!x.urgente,
        tit: `${cortesia ? 'Cortesia: ' : ''}${n} · ${x.empresa || ''}`, sub: `${x.nome || x.por || 'Equipe'}: ${String(x.motivo || '').slice(0, 180)}${aberto ? ' · você já abriu o formulário, falta concluir' : ''}`, desde: x.em,
        acoes: P ? [{ rot: aberto ? 'Concluir' : 'Aprovar', prim: true, fn: () => P.aprovar(x.id) }, { rot: 'Recusar', fn: () => P.recusar(x.id) }].concat(x.tid && tById0(x.tid) ? [{ rot: 'Empresa', fn: () => detalhes(tById0(x.tid)) }] : [])
          : [{ rot: 'Abrir pedidos', prim: true, fn: () => go('peqx') }] };
    });
  }
  async function fonteClientes() {
    const P = W.nxPedidosClientes; if (!P || !P.payApi) return [];
    const r = await cache('pay', 60e3, () => P.payApi('pedidosFila', { filtro: 'abertos', tipo: '' }));
    if (r.erro) return [{ k: 'pay:erro', sec: 'clientes', ic: IC.acordo, aviso: true, tit: 'Não consegui conferir os pedidos dos clientes', sub: r.erro, acoes: [{ rot: 'Abrir a fila', fn: () => go('pedpay') }] }];
    return (r.itens || []).filter(p => ['ABERTO', 'EM_ANALISE'].includes(p.status) && (p.tipo === 'acordo' || p.atrasado)).map(p => ({
      k: 'pay:' + p.id, sec: 'clientes', ic: IC.acordo, urg: !!p.atrasado, desde: p.criadoEm,
      tit: `${p.tipoNome || 'Pedido'} · ${p.clienteNome || ''}`, sub: [p.sistema, p.numero, p.resumo, p.atrasado ? 'prazo vencido' : '', p.responsavel ? 'com ' + p.responsavel.nome : 'sem responsável'].filter(Boolean).join(' · '),
      acoes: [{ rot: 'Resolver', prim: true, fn: () => P.abrir(p.id, () => { delete CA.pay; mudou(); }) }]
    }));
  }
  async function fonteAcessos() {
    const S = W.SEG27; if (!S || !S.api) return [];
    const r = await cache('seg', 60e3, () => S.api('segTempLista', {}));
    if (r.erro) return /colar|Rota/.test(r.erro) ? [{ k: 'seg:erro', sec: 'acesso', ic: IC.chave, aviso: true, tit: 'Não consegui conferir os acessos temporários', sub: r.erro, acoes: [] }] : [];
    return (r.itens || []).filter(x => x.status === 'pendente').map(x => { const a = x.alvo || {}; return {
      k: 'seg:' + x.id, sec: 'acesso', ic: IC.chave, urg: true, desde: x.pedidoEm,
      tit: `Acesso temporário · ${a.nome || a.email || ''}${a.empresa ? ' (' + a.empresa + ')' : ''}`, sub: `${(x.pedidoPor || {}).nome || 'Equipe'}: ${x.motivo || ''}`,
      acoes: [{ rot: 'Aprovar', prim: true, fn: () => aprovarAcesso(x) }, { rot: 'Recusar', fn: () => recusarAcesso(x) }] }; });
  }
  async function aprovarAcesso(x) {
    const a = x.alvo || {};
    confirmar(`Aprovar uma entrada de uso único, por 1 hora, para <b>${E(a.nome || a.email)}</b>${a.empresa ? ' (' + E(a.empresa) + ')' : ''}?<br><br>Motivo da equipe: ${E(x.motivo)}`, async () => {
      let r; try { r = await W.SEG27.api('segTempAprovar', { id: x.id }); } catch (e) { return toast(e.message, true); }
      delete CA.seg; mudou(); log0('meudia-acesso', `Aprovou acesso temporário de ${a.email || ''}`);
      setTimeout(() => modal('Link de acesso temporário', `<div class="md27-av">${SV(IC.inc, 16)} Este link aparece só agora e não fica guardado. Copie e mande direto para ${E(a.nome || a.email)}.</div>
        <div class="md27-lk"><input class="inp" id="md27-lk" readonly value="${E(r.link || '')}" aria-label="Link de acesso temporário"><button class="btn" id="md27-cp">Copiar</button></div>
        <p class="hint" style="margin:10px 0 0">Vale por 1 hora e serve para uma entrada só, com o login ${E(a.email || '')} e a senha da pessoa.</p>`,
        { foot: '<button class="btn sec" data-close>Fechar</button>', onMount: m => { const i = m.querySelector('#md27-lk'); m.querySelector('#md27-cp').onclick = () => navigator.clipboard.writeText(i.value).then(() => toast('Link copiado.'), () => { i.select(); toast('Selecione o link e copie.', true); }); } }), 60);
    }, 'Aprovar', false);
  }
  function recusarAcesso(x) {
    const a = x.alvo || {};
    modal('Recusar o acesso temporário', `<p style="margin-top:0">${E(a.nome || a.email)}${a.empresa ? ' · ' + E(a.empresa) : ''}</p><div class="fld"><label for="md27-rm">Motivo (a equipe vê)</label><textarea class="inp" id="md27-rm" rows="3" maxlength="300"></textarea></div><p class="md27-er" id="md27-er2" role="alert"></p>`,
      { size: 'sm', foot: '<button class="btn sec" data-close>Voltar</button><button class="btn danger" id="md27-rok">Recusar</button>', onMount: m => {
        m.querySelector('#md27-rok').onclick = async ev => { const mo = m.querySelector('#md27-rm').value.trim(), b = ev.currentTarget; if (mo.length < 10) return (m.querySelector('#md27-er2').textContent = 'Escreva o motivo com pelo menos 10 letras.');
          b.disabled = true; try { await W.SEG27.api('segTempRecusar', { id: x.id, motivo: mo }); closeModal(true); toast('Pedido recusado.'); delete CA.seg; mudou(); } catch (e) { b.disabled = false; m.querySelector('#md27-er2').textContent = e.message; } };
      } });
  }
  function fonteIncidentes() {
    ouvirInc();
    return INC.l.filter(i => (i.status || 'aberto') === 'aberto').map(i => ({
      k: 'inc:' + i.id, sec: 'incid', ic: IC.inc, urg: true, desde: i.criadoEm,
      tit: `Incidente · ${i.motivo || 'mesmo problema em várias empresas'}`, sub: `${(i.empresas || []).length} empresa${(i.empresas || []).length === 1 ? '' : 's'} · ${(i.protocolos || []).length} chamado${(i.protocolos || []).length === 1 ? '' : 's'}${(i.respostas || []).length ? ' · ' + i.respostas.length + ' resposta(s) enviada(s)' : ' · nenhuma resposta enviada ainda'}`,
      acoes: [{ rot: 'Responder', prim: true, fn: () => go('incid') }, { rot: 'Tarefa', fn: () => form(null, { ligado: { tipo: 'incidente', id: i.id, nome: i.motivo || 'Incidente' }, titulo: 'Resolver o incidente: ' + (i.motivo || '').slice(0, 120), pri: 'alta' }) }]
    }));
  }
  function fonteTec() {
    const N = W.NXTEC; if (!N || !N.FILA) return [];
    const aberto = c => ['novo', 'analise', 'correcao'].includes(c.etapa || 'novo');
    return (N.FILA.l || []).filter(c => aberto(c) && (c.gravidade === 'parado' || (tsMs(c.prazoEm) && Date.now() > tsMs(c.prazoEm)))).slice(0, 12).map(c => {
      const atr = tsMs(c.prazoEm) && Date.now() > tsMs(c.prazoEm), g = (N.GRAV || {})[c.gravidade] || {};
      return { k: 'tec:' + c.id, sec: 'tec', ic: IC.tec, urg: true, desde: c.criadoEm,
        tit: `${g.rot || 'Chamado técnico'} · ${c.titulo || ''}`, sub: [c.empresa, atr ? 'prazo vencido' : '', c.resp ? 'com ' + (c.resp.nome || c.resp.email) : 'sem responsável', N.etapaRot ? N.etapaRot(c.etapa || 'novo') : ''].filter(Boolean).join(' · '),
        acoes: [{ rot: 'Abrir', prim: true, fn: () => N.detalheFila ? N.detalheFila(c.id) : go('tecfila') }, { rot: 'Tarefa', fn: () => form(null, { ligado: { tipo: 'tec', id: c.id, nome: c.titulo || 'Chamado técnico' }, titulo: 'Acompanhar: ' + String(c.titulo || '').slice(0, 120), pri: 'alta' }) }] };
    });
  }
  async function fonteCanc() {
    const r = await cache('canc', 90e3, async () => (await FB.db.collection('cancelamentos').get()).docs.map(d => ({ id: d.id, ...d.data() })));
    if (r.erro) return [];
    const lim = Date.now() - 30 * 864e5;
    return r.filter(c => (c.status === 'pedido' || (c.status === 'oferta' && !c.ofertaFeitaEm)) && (tsMs(c.status === 'oferta' ? (c.ofertaEm || c.em) : c.em) || 0) > lim).map(c => {
      const t = tById0(c.tid || c.id) || {}, tel = String(t.telefone || '').replace(/\D/g, ''), of = c.status === 'oferta';
      const ac = [];
      if (of) ac.push({ rot: 'Oferta cumprida', prim: true, fn: async () => { try { await FB.db.doc(`cancelamentos/${c.id}`).set({ status: 'retido', ofertaFeitaEm: agora(), ofertaFeitaPor: emailEu0() }, { merge: true }); toast('Marcado como feito.'); delete CA.canc; mudou(); } catch (e) { toast(erroTxt(e), true); } } });
      if (tel.length >= 10) ac.push({ rot: 'WhatsApp', prim: !of, href: `https://wa.me/55${tel}?text=${encodeURIComponent(of ? `Olá! Aqui é da NEXUM. Que bom que vocês vão continuar! Sobre o combinado (${(c.oferta || {}).titulo || ''}), qual o melhor horário para você?` : `Olá! Aqui é da NEXUM. Vi o pedido de cancelamento da ${c.empresa || t.nome || ''}. Posso entender o que aconteceu e ver se dá para resolver?`)}` });
      ac.push({ rot: 'Cancelamentos', fn: () => go('canc') });
      return { k: 'canc:' + c.id + ':' + c.status, sec: 'canc', ic: IC.sair, urg: !of, desde: of ? (c.ofertaEm || c.em) : c.em,
        tit: `${of ? 'Aceitou a oferta para ficar' : 'Pediu cancelamento'} · ${c.empresa || t.nome || c.id}`, sub: [`Motivo: ${c.motivo || 'não informado'}`, c.detalhe, of ? (c.oferta || {}).titulo : (c.expira || t.expira ? 'usa até ' + fdia(c.expira || t.expira) : '')].filter(Boolean).join(' · '), acoes: ac };
    });
  }
  async function fonteRegras() {
    const r = await cache('regras', 20 * 6e4, async () => {
      let faltou = null;
      for (const s of MD.sondas) { try { await FB.db.doc(`${s.col}/_sondaMeuDia`).delete(); break; } catch (e) { if (e && e.code === 'permission-denied') { faltou = s; continue; } break; } }
      let recusas = 0; try { const lim = new Date(Date.now() - 2 * 864e5).toISOString(); recusas = (await FB.db.collection('falhas').where('em', '>=', lim).get()).docs.map(d => d.data()).filter(x => x.motivo === 'regras' && !x.resolvido).length; } catch (e) { }
      return { faltou, recusas };
    });
    if (r.erro || (!r.faltou && !r.recusas)) return [];
    return [{ k: 'regras:' + (r.faltou ? r.faltou.desde : 'falhas'), sec: 'regras', ic: IC.banco, urg: true,
      tit: 'Regras do banco desatualizadas', sub: r.faltou ? `As regras coladas no Firebase são de antes da ${r.faltou.desde}. Recursos novos não gravam até colar o item 2 do pacote mais novo.${r.recusas ? ` Os clientes tiveram ${r.recusas} recusa(s) nas últimas 48 h.` : ''}` : `Os clientes tiveram ${r.recusas} gravação(ões) recusada(s) pelas regras nas últimas 48 h.`,
      acoes: [{ rot: 'Como resolver', prim: true, fn: () => modal('Regras do banco desatualizadas', `<ol style="margin:0;padding-left:20px;line-height:1.7"><li>Abra o pacote de colar mais novo que eu mandei e pegue o arquivo <b>2 · regras do NEXUM RH</b>.</li><li>No Console do Firebase (projeto nexum-30044), abra <b>Firestore Database</b> &gt; <b>Regras</b>.</li><li>Apague tudo, cole o arquivo inteiro e clique em <b>Publicar</b>.</li><li>Espere 1 minuto e toque em <b>Testar de novo</b> aqui.</li></ol><p class="hint" style="margin:12px 0 0">Não use o botão "Consertar" da tela Firebase: ele cola regras antigas.</p>`, { foot: '<button class="btn" data-close>Entendi</button>' }) },
        { rot: 'Testar de novo', fn: () => { delete CA.regras; mudou(); } }].concat(r.recusas ? [{ rot: 'Falhas', fn: () => go('falhas') }] : []) }];
  }
  /* limites dos serviços grátis (70% ou mais) e vencimentos da NEXUM em até 15 dias, da tela do outro módulo (window.NXLAV) */
  function fonteLav() {
    const L = W.NXLAV; if (!L) return [];
    const lim = (ok(() => L.limites()) || []).filter(x => x && x.pct >= 70).map(x => ({ k: 'lim:' + x.servico + ':' + (x.nome || ''), sec: 'servicos', ic: IC.zap, urg: x.pct >= 90,
      tit: `${x.servico ? x.servico + ': ' : ''}${x.nome || 'limite'} em ${Math.round(x.pct)}%`, sub: x.limite ? `${x.usado} de ${x.limite} hoje. Se passar do limite, os clientes param até o dia virar.` : 'Perto do limite grátis de hoje.', acoes: [{ rot: 'Ver limites', prim: true, fn: () => L.abrir('limites') }] }));
    const ven = (ok(() => L.vencimentos(15)) || []).filter(x => x && x.dias != null && x.dias <= 15).map(x => ({ k: 'venc:' + x.id + ':' + x.vence, sec: 'servicos', ic: IC.cal, urg: x.dias <= 3,
      tit: `${x.nome} ${x.dias < 0 ? 'venceu' : x.dias === 0 ? 'vence hoje' : `vence em ${x.dias} dia${x.dias === 1 ? '' : 's'}`}`, sub: x.vence ? 'Prazo ' + fdia(x.vence) + '/' + String(x.vence).slice(0, 4) : '', acoes: [{ rot: 'Ver vencimentos', prim: true, fn: () => L.abrir('vencnx') }, { rot: 'Tarefa', fn: () => form(null, { titulo: 'Renovar: ' + x.nome, prazo: x.vence && x.vence > hojeS() ? somaDia(x.vence, -1) : hojeS(), pri: 'alta' }) }] }));
    return lim.concat(ven);
  }
  /* pedidos de LGPD (prazo de 15 dias) que vencem em até 5 dias, da tela de LGPD do outro módulo (window.nxLgpd27) */
  async function fonteLgpd() {
    const G = W.nxLgpd27; if (!G || !G.abertos) return [];
    await cache('lgpd', 5 * 6e4, async () => { if (G.carregar) await G.carregar(); return 1; });
    return (ok(() => G.abertos()) || []).filter(x => x && x.diasAte != null && x.diasAte <= 5).map(x => ({ k: 'lgpd:' + x.id, sec: 'lgpd', ic: IC.chave, urg: x.diasAte <= 2,
      tit: `${x.tipo || 'Pedido de LGPD'} · ${x.nome || ''}${x.empresa ? ' (' + x.empresa + ')' : ''}`, sub: x.diasAte < 0 ? `Prazo venceu há ${-x.diasAte} dia${x.diasAte === -1 ? '' : 's'}` : x.diasAte === 0 ? 'O prazo vence hoje' : `O prazo vence em ${x.diasAte} dia${x.diasAte === 1 ? '' : 's'}`,
      acoes: [{ rot: 'Atender', prim: true, fn: () => G.abrir ? G.abrir() : go('lgpd27') }] }));
  }
  function fonteTarefas() {
    ouvirTarefas();
    return ordenar(abertas().filter(x => ['atrasada', 'hoje'].includes(situ(x)))).map(x => ({ k: 'tar:' + x.id, sec: 'tarefas', tarefa: x, semOcultar: true }));
  }

  const SECS = { equipe: ['Pedidos da equipe para aprovar', IC.pedido], clientes: ['Acordos e pedidos dos clientes', IC.acordo], acesso: ['Acessos temporários', IC.chave], incid: ['Incidentes abertos', IC.inc], tec: ['Chamados técnicos graves', IC.tec], canc: ['Cancelamentos novos', IC.sair], regras: ['Regras do banco', IC.banco], servicos: ['Limites e vencimentos da NEXUM', IC.zap], lgpd: ['Pedidos de LGPD perto do prazo', IC.chave], tarefas: ['Suas tarefas de hoje', IC.tarefa] };
  const ORDEM = ['tec', 'incid', 'regras', 'servicos', 'acesso', 'equipe', 'clientes', 'lgpd', 'canc', 'tarefas'];

  /* =====================================================================
     MEU DIA: tela
     ===================================================================== */
  const M = { itens: [], carregando: false, acoesMap: {}, assinatura: '', extrasErro: [] };
  async function juntar() {
    const sync = [].concat(ok(fonteEquipe) || [], ok(fonteIncidentes) || [], ok(fonteTec) || [], ok(fonteLav) || [], ok(fonteTarefas) || []);
    const as = await Promise.all([fonteClientes, fonteAcessos, fonteCanc, fonteRegras, fonteLgpd].map(f => f().catch(e => { self.__eng && __eng(e); return []; })));
    const ext = await Promise.all(MD.fontes.map(f => Promise.resolve().then(f).then(l => (Array.isArray(l) ? l : []).map(x => Object.assign({ sec: x.sec || 'Outros' }, x, { ext: true }))).catch(e => { self.__eng && __eng(e); return []; })));
    return sync.concat(...as, ...ext).filter(x => x && x.k && (x.semOcultar || x.aviso || !oculto(x.k)));
  }
  function cartao(x) {
    if (x.tarefa) return `<div class="md27-i tar">${linhaTarefa(x.tarefa, true)}</div>`;
    const id = 'a' + Object.keys(M.acoesMap).length;
    const bts = (x.acoes || []).map((a, i) => { const kk = id + '_' + i; M.acoesMap[kk] = a;
      return a.href ? `<a class="btn ${a.prim ? '' : 'sec'} sm" target="_blank" rel="noopener" href="${E(a.href)}">${E(a.rot)}</a>` : `<button class="btn ${a.prim ? '' : 'sec'} sm" data-mda="${kk}">${E(a.rot)}</button>`; }).join('');
    return `<div class="md27-i ${x.urg ? 'urg' : ''} ${x.aviso ? 'av' : ''}"><span class="md27-ii">${SV(x.ic || IC.pedido, 18)}</span>
      <div class="md27-it"><b>${E(x.tit)}</b>${x.sub ? `<span>${E(x.sub)}</span>` : ''}${x.desde ? `<small>${SV(IC.relogio, 12)} ${E(ha(x.desde))}</small>` : ''}</div>
      <div class="md27-ia">${bts}${x.aviso || x.semOcultar ? '' : `<button class="btn ghost sm md27-oc" data-mdo="${E(x.k)}" title="Esconder até amanhã">${SV(IC.olhoX, 15)} Ver amanhã</button>`}</div></div>`;
  }
  const slug = k => String(k).normalize('NFD').replace(/[^A-Za-z0-9]+/g, '-').toLowerCase();
  function saudacao() { const h = +new Date(Date.now() - 3 * 36e5).toISOString().slice(11, 13); return h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite'; }
  function desenhar(el) {
    if (!el || A.view !== 'meudia') return;
    M.acoesMap = {};
    const it = M.itens, decidir = it.filter(x => !x.aviso), porSec = {};
    it.forEach(x => (porSec[x.sec] = porSec[x.sec] || []).push(x));
    const secs = ORDEM.filter(k => porSec[k]).concat(Object.keys(porSec).filter(k => !ORDEM.includes(k)));
    const dataTxt = new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'America/Sao_Paulo' });
    const urg = decidir.filter(x => x.urg || (x.tarefa && situ(x.tarefa) === 'atrasada')).length;
    el.innerHTML = `<div class="md27">
      <section class="md27-hero"><span class="md27-hi">${SV(IC.sol, 26)}</span><div><span class="md27-dt">${E(dataTxt)}</span><h2>${saudacao()}! ${M.carregando && !it.length ? 'Conferindo o que é seu hoje…' : decidir.length ? `${decidir.length} ${decidir.length === 1 ? 'coisa só você decide' : 'coisas só você decide'} hoje` : 'Nada esperando por você agora'}</h2>
        <p>${decidir.length ? `${urg ? `${urg} ${urg === 1 ? 'é urgente' : 'são urgentes'}. ` : ''}Cada item tem o botão para resolver aqui mesmo.` : 'Pedidos da equipe, acessos, incidentes, chamados graves, cancelamentos, regras do banco e suas tarefas aparecem aqui quando precisarem de você.'}</p></div>
        <div class="md27-hb"><button class="btn" id="md27-nt">${SV(IC.mais, 16)} Nova tarefa</button><button class="btn ghost" id="md27-at" aria-label="Atualizar">${SV(IC.atual, 16)}${M.carregando ? ' Conferindo…' : ' Atualizar'}</button></div></section>
      ${secs.length ? `<nav class="md27-ch" aria-label="Grupos">${secs.map(k => { const s = SECS[k] || [k, IC.pedido], n = porSec[k].filter(x => !x.aviso).length; return `<a href="#md27-s-${slug(k)}" data-mds="${slug(k)}">${SV(s[1], 14)} ${E(s[0])}${n ? ` <b>${n}</b>` : ''}</a>`; }).join('')}</nav>` : ''}
      ${secs.map(k => { const s = SECS[k] || [k, IC.pedido], l = porSec[k]; return `<section class="panel md27-s" id="md27-s-${slug(k)}"><h3>${SV(s[1], 17)} ${E(s[0])} <span>${l.filter(x => !x.aviso).length || ''}</span>${k === 'tarefas' ? '<button class="btn ghost sm" id="md27-vt">Ver todas</button>' : ''}</h3>${l.map(cartao).join('')}</section>`; }).join('')}
      ${!secs.length && !M.carregando ? `<div class="md27-vz grande">${SV(IC.ok, 40)}<b>Tudo em dia</b><span>Nenhum pedido, acesso, incidente, chamado grave, cancelamento ou tarefa esperando você.</span><button class="btn sec" id="md27-vt2">Abrir as tarefas</button></div>` : ''}
    </div>`;
    el.querySelector('#md27-nt').onclick = () => form();
    el.querySelector('#md27-at').onclick = () => { limparCache(); carregar(true); };
    const vt = el.querySelector('#md27-vt') || el.querySelector('#md27-vt2'); if (vt) vt.onclick = () => go('tarefas');
    el.querySelectorAll('[data-mds]').forEach(a => a.onclick = ev => { ev.preventDefault(); const s = el.querySelector('#md27-s-' + a.dataset.mds); if (s) s.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
    el.querySelectorAll('[data-mda]').forEach(b => b.onclick = () => { const a = M.acoesMap[b.dataset.mda]; if (a && a.fn) ok(() => a.fn()); });
    el.querySelectorAll('[data-mdo]').forEach(b => b.onclick = () => ocultar(b.dataset.mdo));
    ligarTarefas(el);
  }
  let carregarN = 0;
  async function carregar(forcar) {
    if (!dono()) return; const n = ++carregarN; M.carregando = true;
    const el = D.getElementById('view'); if (forcar && A.view === 'meudia') desenhar(el);
    let l = []; try { l = await juntar(); } catch (e) { self.__eng && __eng(e); }
    if (n !== carregarN) return;
    M.itens = l; M.carregando = false; badge();
    const sig = JSON.stringify(l.map(x => [x.k, x.tit, x.sub, x.tarefa && [x.tarefa.titulo, x.tarefa.prazo, x.tarefa.feita, x.tarefa.pri]]));
    if (A.view === 'meudia' && (forcar || sig !== M.assinatura || !D.querySelector('#view .md27-hero')) && semModal()) { M.assinatura = sig; desenhar(D.getElementById('view')); }
    else if (A.view === 'meudia') M.assinatura = M.assinatura || sig;
  }
  /* dado novo (tarefas, incidentes, pedidos): recalcula sem apagar a tela */
  let tMud = 0;
  function mudou() {
    clearTimeout(tMud); tMud = setTimeout(() => ok(() => {
      if (A.view === 'tarefas') { const el = D.getElementById('view'); const fo = D.activeElement && D.activeElement.id === 'md27-q'; if (el && semModal() && !fo) { const sc = (D.querySelector('.content') || {}).scrollTop; vTarefas(el); const c = D.querySelector('.content'); if (c) c.scrollTop = sc; } }
      carregar(false);
    }), 250);
  }
  MD.atualizar = () => { limparCache(); carregar(true); };
  function badge() {
    const b = D.querySelector('.side .nav button[data-v="meudia"]'); if (!b) return;
    let s = b.querySelector('.bdg'); if (!s) { b.insertAdjacentHTML('beforeend', '<span class="bdg"></span>'); s = b.querySelector('.bdg'); }
    s.textContent = M.itens.filter(x => !x.aviso).length || '';
    const bt = D.querySelector('.side .nav button[data-v="tarefas"]'); if (bt) { let s2 = bt.querySelector('.bdg'); if (!s2) { bt.insertAdjacentHTML('beforeend', '<span class="bdg"></span>'); s2 = bt.querySelector('.bdg'); } s2.textContent = abertas().filter(x => ['atrasada', 'hoje'].includes(situ(x))).length || ''; }
  }
  /* pedidos da equipe e fila técnica mudam fora daqui: confere a cada 2 s se algo mudou */
  let ultPe = null, ultTec = null;
  setInterval(() => ok(() => { if (!A.user || !dono()) return; ouvirTarefas(); ouvirOcultos(); ouvirInc(); const tl = ((W.NXTEC || {}).FILA || {}).l; if (A.pe !== ultPe || tl !== ultTec) { ultPe = A.pe; ultTec = tl; mudou(); } }), 2000);
  setInterval(() => ok(() => { if (A.user && dono() && !D.hidden) { delete CA.pay; delete CA.seg; delete CA.canc; carregar(false); } }), 3 * 6e4);

  /* =====================================================================
     menu, rotas e primeira tela
     ===================================================================== */
  if (typeof ICO === 'object') { ICO.meudia = IC.sol; ICO.tarefas = IC.tarefa; }
  if (!NAV.some(n => n[0] === 'meudia')) NAV.unshift(['meudia', 'Meu dia']);
  if (!NAV.some(n => n[0] === 'tarefas')) NAV.splice(NAV.findIndex(n => n[0] === 'meudia') + 1, 0, ['tarefas', 'Tarefas do dono']);
  function abrirTela(v, titulo, fn) {
    A.view = v; D.querySelectorAll('.side .nav button[data-v]').forEach(b => b.classList.toggle('on', b.dataset.v === v));
    const sd = D.getElementById('side'); if (sd) sd.classList.remove('open');
    const tv = D.getElementById('t-view'); if (tv) tv.textContent = titulo;
    const el = D.getElementById('view'); if (!el) return; el.innerHTML = '';
    const c = D.querySelector('.content'); if (c) c.scrollTop = 0;
    if (!dono()) { el.innerHTML = `<section class="panel"><h2>${E(titulo)}</h2><p class="hint" style="margin:0">Só a proprietária da plataforma abre esta tela.</p></section>`; return; }
    fn(el);
  }
  { const _go = go; go = function (v, ms) {
    if (v === 'meudia') { if (ms && A.view === 'meudia' && D.querySelector('#view .md27-hero')) return; abrirTela('meudia', 'Meu dia', el => { desenhar(el); carregar(true); }); return; }
    if (v === 'tarefas') { if (ms && A.view === 'tarefas' && D.querySelector('#view .md27')) return; abrirTela('tarefas', 'Tarefas do dono', vTarefas); return; }
    return _go.apply(this, arguments);
  }; }
  /* a proprietária entra direto no Meu dia (a equipe continua na Minha central) */
  { const _ra = renderApp; renderApp = function () {
    ok(() => { if (!A.__md27ini && A.user && A.papel === 'dono' && !(typeof modoEq === 'function' && modoEq()) && (A.view === 'geral' || !A.view)) { A.__md27ini = 1; A.view = 'meudia'; } });
    const r = _ra.apply(this, arguments); ok(badge); return r;
  }; }
  setTimeout(() => ok(() => { if (A.user && D.getElementById('view') && dono() && !D.querySelector('.side .nav button[data-v="meudia"]')) renderApp(); }), 0);

  /* botão Criar tarefa na ficha da empresa */
  if (typeof detalhes === 'function') { const _det = detalhes; detalhes = function (t) {
    const r = _det.apply(this, arguments);
    ok(() => { if (!dono() || !t) return; const f = D.querySelector('#modal-root .modal-f'); if (!f || f.querySelector('#md27-dt')) return;
      f.insertAdjacentHTML('afterbegin', `<button class="btn ghost" id="md27-dt">${SV(IC.tarefa, 16)} Criar tarefa</button>`);
      f.querySelector('#md27-dt').onclick = () => { closeModal(true); form(null, { ligado: { tipo: 'empresa', id: t.id, nome: t.nome || t.id } }); }; });
    return r;
  }; }

  /* ---------------- estilo (prefixo md27-) ---------------- */
  const st = D.createElement('style'); st.id = 'md27-css';
  st.textContent = `
.md27{display:flex;flex-direction:column;gap:14px}
.md27-hero{display:flex;gap:16px;align-items:flex-start;background:linear-gradient(125deg,#0B1D4F,#1A4FD8);color:#fff;border-radius:18px;padding:22px 24px}
.md27-hero.sm{padding:18px 22px}.md27-hero>div:not(.md27-hb){flex:1;min-width:0}.md27 .panel{margin:0}.md27-hero h2{margin:2px 0 6px;font-size:22px;color:#fff}.md27-hero p{margin:0;color:#D6E2FF;font-size:14px;max-width:720px}
.md27-hi{width:48px;height:48px;border-radius:14px;background:rgba(255,255,255,.14);display:grid;place-items:center;flex:none}
.md27-dt{font-size:12.5px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:#AFC4F5}
.md27-hb{display:flex;gap:8px;flex-wrap:wrap;align-items:center}#view .md27-hero .btn{background:#fff;color:#0B1D4F;border-color:#fff}#view .md27-hero .btn.ghost{background:rgba(255,255,255,.12);color:#fff;border-color:rgba(255,255,255,.3)}
.md27-ch{display:flex;gap:8px;flex-wrap:wrap}.md27-ch a{display:inline-flex;gap:6px;align-items:center;padding:6px 12px;border-radius:99px;border:1px solid var(--line,#E3E8F2);background:var(--card,#fff);color:var(--txt,#0A1733);font-size:13px;font-weight:600;text-decoration:none}
.md27-ch a b{background:#E5484D;color:#fff;border-radius:99px;padding:0 7px;font-size:11.5px;line-height:18px}.md27-ch a:hover{border-color:var(--pri,#1A5CFF)}
.md27-s{padding:14px 16px 6px}.md27-s h3{display:flex;gap:8px;align-items:center;margin:0 0 8px;font-size:15px}.md27-s h3 svg{color:var(--pri,#1A5CFF)}.md27-s h3>span{color:var(--mut,#6B7590);font-size:13px;font-weight:600}.md27-s h3 .btn{margin-left:auto}
.md27-i{display:flex;gap:12px;align-items:flex-start;padding:12px 0;border-top:1px solid var(--line2,#EEF0F5)}.md27-s h3+.md27-i{border-top:0}
.md27-i.tar{display:block;padding:0}.md27-ii{width:36px;height:36px;border-radius:10px;background:var(--pri-s,#EEF3FF);color:var(--pri,#1A5CFF);display:grid;place-items:center;flex:none}
.md27-i.urg .md27-ii{background:#FDECEC;color:#C81E1E}.md27-i.av .md27-ii{background:var(--soft,#F4F6FB);color:var(--mut,#6B7590)}
.md27-it{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}.md27-it b{font-size:14.5px}.md27-it span{font-size:13px;color:var(--mut,#6B7590);overflow-wrap:anywhere}.md27-it small{font-size:12px;color:var(--mut,#6B7590);display:flex;gap:4px;align-items:center}
.md27-ia{display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end;align-items:center;max-width:46%}.md27-oc{color:var(--mut,#6B7590)}
.md27-tr{display:flex;gap:12px;align-items:flex-start;padding:11px 0;border-top:1px solid var(--line2,#EEF0F5)}.md27-gr h3+.md27-tr,.md27-i.tar .md27-tr{border-top:0}.md27-s .md27-i.tar+.md27-i.tar .md27-tr{border-top:1px solid var(--line2,#EEF0F5)}
.md27-ck{all:unset;cursor:pointer;box-sizing:border-box;width:22px;height:22px;border-radius:7px;border:2px solid #B8C3DA;display:grid;place-items:center;flex:none;margin-top:1px;color:#fff}.md27-ck:hover{border-color:var(--pri,#1A5CFF)}.md27-ck:focus-visible{outline:2px solid var(--pri,#1A5CFF);outline-offset:2px}
.md27-tr.ft .md27-ck{background:#0F9F6E;border-color:#0F9F6E}.md27-tr.ft .md27-tx b{text-decoration:line-through;color:var(--mut,#6B7590)}
.md27-tx{flex:1;min-width:0;display:flex;flex-direction:column;gap:3px}.md27-tx b{font-size:14.5px}.md27-tx>span{font-size:12.5px;color:var(--mut,#6B7590)}.md27-tr.atr .md27-tx>span{color:#C81E1E;font-weight:600}.md27-tx p{margin:2px 0 0;font-size:13px;white-space:pre-wrap;color:var(--txt,#0A1733)}
.md27-lg{all:unset;cursor:pointer;align-self:flex-start;display:inline-flex;gap:5px;align-items:center;font-size:12.5px;font-weight:600;color:var(--pri,#1A5CFF);background:var(--pri-s,#EEF3FF);border-radius:99px;padding:2px 10px}.md27-lg:hover{text-decoration:underline}
.md27-ac{display:flex;gap:4px}
.md27-k{display:grid;grid-template-columns:repeat(4,1fr);gap:10px}.md27-k>div{background:var(--card,#fff);border:1px solid var(--line,#E3E8F2);border-radius:14px;padding:12px 16px;display:flex;flex-direction:column}.md27-k b{font-size:24px}.md27-k span{font-size:12.5px;color:var(--mut,#6B7590)}.md27-k .bad{border-color:#F7C1C1;background:#FFF6F6}.md27-k .bad b{color:#C81E1E}.md27-k .at b{color:#B45309}
.md27-p{padding:14px 16px}.md27-bar{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:6px}.md27-bar #md27-q{max-width:280px;margin-left:auto}
.md27-tabs{display:flex;gap:6px}.md27-tabs button{all:unset;cursor:pointer;padding:7px 14px;border-radius:99px;font-size:13.5px;font-weight:600;color:var(--mut,#6B7590);border:1px solid var(--line,#E3E8F2)}.md27-tabs button.on{background:#0B1D4F;color:#fff;border-color:#0B1D4F}.md27-tabs button:focus-visible{outline:2px solid var(--pri,#1A5CFF)}
.md27-gr{margin-top:10px}.md27-gr h3{margin:6px 0 2px;font-size:12.5px;letter-spacing:.06em;text-transform:uppercase;color:var(--mut,#6B7590);display:flex;gap:6px}.md27-gr.atrasada h3{color:#C81E1E}.md27-gr h3 span{font-weight:700}
.md27-vz{display:flex;flex-direction:column;align-items:center;text-align:center;gap:6px;padding:36px 16px;color:var(--mut,#6B7590)}.md27-vz svg{color:var(--pri,#1A5CFF);opacity:.85}.md27-vz b{color:var(--txt,#0A1733);font-size:15px}.md27-vz span{max-width:440px;font-size:13.5px}.md27-vz.grande{background:var(--card,#fff);border:1px solid var(--line,#E3E8F2);border-radius:18px;padding:48px 16px}.md27-vz .btn{margin-top:8px}
.md27-av{display:flex;gap:8px;align-items:flex-start;padding:10px 12px;border-radius:12px;background:var(--warn-s,#FFF6E8);border:1px solid #F5C77A;color:#7A4500;font-size:13.5px}.md27-av svg{flex:none;margin-top:1px}
.md27-g2{display:grid;grid-template-columns:1fr 1fr;gap:12px}.md27-er{color:var(--bad,#C62828);margin:6px 0 0;min-height:1em;font-size:13.5px}
.md27-lk{display:flex;gap:8px;margin-top:12px}.md27-lk .inp{flex:1}
html[data-theme=dark] .md27-k .bad{background:#3A1717}html[data-theme=dark] .md27-i.urg .md27-ii{background:#3A1717;color:#FF8A8A}
@media (max-width:760px){.md27-hero{flex-wrap:wrap;padding:18px}.md27-hero>div:not(.md27-hb){flex-basis:calc(100% - 64px)}.md27-hero h2{font-size:19px}.md27-ch{flex-wrap:nowrap;overflow-x:auto;padding-bottom:4px}.md27-ch a{flex:none}.md27-hb{width:100%}.md27-i{flex-wrap:wrap}.md27-ia{max-width:none;width:100%;justify-content:flex-start;padding-left:48px}.md27-k{grid-template-columns:1fr 1fr}.md27-g2{grid-template-columns:1fr}.md27-bar #md27-q{max-width:none;margin-left:0;width:100%}}
`;
  D.head.appendChild(st);
})();
