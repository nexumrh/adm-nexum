/* =====================================================================
   Painel do Dono > Ideias dos clientes: três etapas (29/12/2026, pedido da Wevellen)
   O quadro de 27/12 tinha Novas, Vamos fazer, Fazendo e Pronto. Agora são
   as mesmas três etapas que os clientes veem no NEXUM RH:
     Votação            = nova e em análise
     Em desenvolvimento = planejada e fazendo (as ideias gravadas como
                          "Vamos fazer" aparecem aqui, sem mudar nada no banco)
     Concluído          = feita
   - Passar para Em desenvolvimento grava status 'fazendo' (e fazendoEm);
     quem votou recebe o aviso no NEXUM RH (modulos/rh-ideias-etapas-29dez.js).
   - Concluir grava 'feita' e feitaEm, com a opção de publicar a novidade,
     como antes. Não será feita continua à parte.
   - Responder: a lista de etapas tem as três (mais Não será feita). Se a etapa
     não muda, o status gravado fica como está (Em análise e Vamos fazer não
     são reescritos).
   Precisa do ideias-clientes-27dez.js carregado antes (usa o estilo id27-).
   Voltar: tirar a linha <script src="ideias-etapas-29dez.js"> do index.html
   (volta o quadro de 27/12).
   ===================================================================== */
(function () {
  'use strict';
  if (window.__id29 || !window.__id27 || typeof vSugAdm !== 'function' || typeof SUG_ST === 'undefined') return;
  window.__id29 = 1;
  const W = window, D = document;
  const E = s => (typeof esc === 'function' ? esc(s) : String(s == null ? '' : s));
  const SV = (d, n) => `<svg viewBox="0 0 24 24" width="${n || 16}" height="${n || 16}" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const IP = {
    luz: '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',
    up: '<path d="m6 15 6-6 6 6"/>', ok: '<path d="M20 6 9 17l-5-5"/>', x: '<path d="M18 6 6 18M6 6l12 12"/>',
    lapis: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>', csv: '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M8 13h8M8 17h5"/>'
  };
  try {
    SUG_ST.nova = ['', 'Votação']; SUG_ST.analise = ['pri', 'Em análise'];
    SUG_ST.planejada = ['pri', 'Em desenvolvimento']; SUG_ST.fazendo = ['pri', 'Em desenvolvimento'];
    SUG_ST.feita = ['ok', 'Concluído']; SUG_ST.recusada = ['mut', 'Não será feita'];
  } catch (e) { }
  const COLS = [['nova', 'Votação', 'Novas e em análise'], ['dev', 'Em desenvolvimento', 'Escolhidas e em produção'], ['feita', 'Concluído', 'Já estão no sistema']];
  const colDe = s => (!s || s === 'analise' ? 'nova' : (s === 'planejada' || s === 'fazendo') ? 'dev' : s);
  const ST = { l: [], q: '', verRec: false, verPronto: 60 };
  const nomeT = id => { try { return (tById(id) || {}).nome || id || ''; } catch (e) { return id || ''; } };
  const dt = v => v ? new Date(v).toLocaleDateString('pt-BR') : '';

  vSugAdm = async function (el) {
    el.innerHTML = '<div class="panel empty"><b>Lendo as ideias dos clientes…</b></div>';
    try { ST.l = (await FB.db.collection('sugestoes').get()).docs.map(d => ({ id: d.id, ...d.data() })); }
    catch (e) { el.innerHTML = `<section class="panel"><p style="margin:0">Não foi possível ler as ideias (${E(e.code || e.message)}).</p></section>`; return; }
    desenhar(el);
  };
  function desenhar(el) {
    const q = ST.q.trim().toLowerCase(), l = ST.l.filter(x => !q || `${x.titulo} ${x.texto || ''} ${x.empresa || ''}`.toLowerCase().includes(q));
    const por = k => l.filter(x => colDe(x.status) === k).sort((a, b) => k === 'feita' ? (b.feitaEm || '').localeCompare(a.feitaEm || '') : (b.votos || []).length - (a.votos || []).length || (b.criadoEm || '').localeCompare(a.criadoEm || ''));
    const rec = l.filter(x => x.status === 'recusada');
    const emp = new Set(ST.l.flatMap(x => x.votos || [])).size, n = k => ST.l.filter(x => colDe(x.status) === k).length;
    el.innerHTML = `<div class="id27">
      <section class="id27-hero"><div class="ic">${SV(IP.luz, 26)}</div><div class="tx"><h2>Ideias dos clientes</h2><p>Os clientes sugerem melhorias pelo NEXUM RH e votam nas dos outros (um voto por empresa). Mova cada ideia pelas etapas Votação, Em desenvolvimento e Concluído: quem votou recebe um aviso quando ela entra em desenvolvimento e quando é concluída.</p></div>
        <div class="ac"><button class="btn sec" id="id-csv">${SV(IP.csv)} Baixar planilha</button></div></section>
      <div class="id27-nums"><div><b>${n('nova')}</b><span>em votação</span></div><div><b>${n('dev')}</b><span>em desenvolvimento</span></div><div><b>${n('feita')}</b><span>concluídas</span></div><div><b>${emp}</b><span>empresas já votaram</span></div></div>
      <div class="id27-bar"><input class="inp" id="id-q" type="search" placeholder="Procurar ideia ou empresa" value="${E(ST.q)}"></div>
      <div class="id27-board id29-board">${COLS.map(([k, nm, s]) => { const c = por(k), mostra = k === 'feita' ? c.slice(0, ST.verPronto) : c;
        return `<section class="id27-col id29-c-${k}"><header><b>${nm}</b><span class="id27-cn">${c.length}</span><small>${s}</small></header>
          ${mostra.length ? mostra.map(cartao).join('') : '<p class="hint id27-vz">Nenhuma ideia aqui.</p>'}${c.length > mostra.length ? `<button class="btn ghost sm" data-maisp>Ver mais ${c.length - mostra.length}</button>` : ''}</section>`; }).join('')}</div>
      ${rec.length ? `<details class="id27-rec" ${ST.verRec ? 'open' : ''}><summary>Não será feita (${rec.length})</summary>${rec.map(cartao).join('')}</details>` : ''}
    </div>`;
    const qi = $('#id-q', el); qi.oninput = () => { ST.q = qi.value; const p = qi.selectionStart; desenhar(el); const ni = $('#id-q', el); ni.focus(); try { ni.setSelectionRange(p, p); } catch (e) { } };
    $('#id-csv', el).onclick = () => csvBaixar();
    const mp = $('[data-maisp]', el); if (mp) mp.onclick = () => { ST.verPronto += 60; desenhar(el); };
    const dr = $('.id27-rec', el); if (dr) dr.ontoggle = () => { ST.verRec = dr.open; };
    $$('[data-mv]', el).forEach(b => b.onclick = () => mover(el, b.dataset.id, b.dataset.mv, b));
    $$('[data-ed]', el).forEach(b => b.onclick = () => editar(el, b.dataset.ed));
  }
  function cartao(x) {
    const k = x.status === 'recusada' ? 'recusada' : colDe(x.status), v = (x.votos || []).length;
    const proximos = { nova: [['fazendo', 'Passar para desenvolvimento'], ['recusada', 'Não fazer']], dev: [['feita', 'Concluir'], ['nova', 'Voltar para votação']], feita: [['fazendo', 'Reabrir']], recusada: [['nova', 'Analisar de novo']] }[k] || [];
    return `<article class="id27-card${x.oculta ? ' oc' : ''}"><div class="id27-v" title="votos">${SV(IP.up, 14)}<b>${v}</b></div><div class="id27-tx">
      <b>${E(x.titulo)}</b>${x.oculta ? ' <span class="pill mut">oculta</span>' : ''}${x.status === 'analise' ? ' <span class="pill pri">em análise</span>' : ''}
      ${x.texto ? `<p>${E(String(x.texto).slice(0, 240))}${String(x.texto).length > 240 ? '…' : ''}</p>` : ''}
      ${x.resposta ? `<div class="id27-r">${E(x.resposta)}</div>` : ''}
      <div class="hint">${E(x.empresa || nomeT(x.tid))}${x.autor ? ' · ' + E(x.autor) : ''} · ${E(dt(x.criadoEm))}${x.feitaEm && k === 'feita' ? ' · concluída ' + E(dt(x.feitaEm)) : ''}</div>
      <div class="id27-ac">${proximos.map(([s, nm], i) => `<button class="btn ${i === 0 && s !== 'nova' ? '' : 'sec'} sm" data-mv="${s}" data-id="${x.id}">${s === 'feita' ? SV(IP.ok, 14) : s === 'recusada' ? SV(IP.x, 14) : ''}${nm}</button>`).join('')}<button class="btn ghost sm" data-ed="${x.id}" aria-label="Responder ou editar">${SV(IP.lapis, 14)} Responder</button></div>
    </div></article>`;
  }
  async function mover(el, id, st, b) {
    const x = ST.l.find(y => y.id === id); if (!x) return;
    const v = (x.votos || []).length;
    if (st === 'feita') return concluir(el, x);
    if (st === 'fazendo' && x.status !== 'feita' && v && !(await nxConfirm(`Passar para Em desenvolvimento? ${v} empresa(s) que votaram recebem um aviso no NEXUM RH de que a ideia entrou em desenvolvimento.`))) return;
    if (b) b.disabled = true;
    const ag = new Date().toISOString();
    const d = { status: st, respondidaEm: ag, ...(st === 'fazendo' && !x.fazendoEm ? { fazendoEm: ag } : {}) };
    try { await FB.db.doc(`sugestoes/${id}`).update(d); Object.assign(x, d); toast(`"${x.titulo}" em ${(SUG_ST[st] || ['', st])[1]}.`); desenhar(el); }
    catch (e) { if (b) b.disabled = false; toast('Não foi possível mudar: ' + (e.code || e.message), true); }
  }
  function concluir(el, x) {
    const v = (x.votos || []).length;
    modal('Marcar como concluída', `<p style="margin-top:0"><b>${E(x.titulo)}</b></p>
      <div class="fld"><label for="pr-r">Resposta para os clientes (o que mudou e onde fica)</label><textarea class="inp" id="pr-r" maxlength="600" placeholder="Ex.: Concluído! Em Ponto > Exportar, agora sai o PDF do mês.">${E(x.resposta || '')}</textarea></div>
      <label class="row" style="gap:8px"><input type="checkbox" id="pr-n" ${A.papel === 'dono' ? 'checked' : 'disabled'}> Publicar também em Novidades do NEXUM RH${A.papel === 'dono' ? '' : ' (só a proprietária)'}</label>
      <p class="hint" style="margin:10px 0 0">${v ? `${v} empresa(s) que votaram recebem o aviso "Seu pedido foi atendido!" quando entrarem no NEXUM RH.` : 'Ninguém votou ainda além de quem sugeriu.'}</p>`,
      { size: 'sm', foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="pr-ok">Concluir</button>', onMount: m => {
        $('#pr-ok', m).onclick = async () => {
          const b = $('#pr-ok', m); b.disabled = true;
          const r = $('#pr-r', m).value.trim().slice(0, 600), ag = new Date().toISOString();
          const d = { status: 'feita', resposta: r, respondidaEm: ag, ...(x.status === 'feita' ? {} : { feitaEm: ag }) };
          try {
            await FB.db.doc(`sugestoes/${x.id}`).update(d);
            if ($('#pr-n', m).checked && x.status !== 'feita') await FB.db.collection('novidades').add({ titulo: x.titulo, texto: r || 'Ideia dos clientes que já está no sistema.', tag: 'melhoria', sistemas: ['rh'], publicado: true, em: ag, atualizadoEm: ag });
            Object.assign(x, d); closeModal(); toast(`Concluída. ${v} empresa(s) serão avisadas.`); desenhar(el);
          } catch (e) { b.disabled = false; toast('Não foi possível salvar: ' + (e.code || e.message), true); }
        };
      } });
  }
  function editar(el, id) {
    const x = ST.l.find(y => y.id === id); if (!x) return;
    const atual = x.status === 'recusada' ? 'recusada' : colDe(x.status);
    const opc = [['nova', 'Votação'], ['dev', 'Em desenvolvimento'], ['feita', 'Concluído'], ['recusada', 'Não será feita']];
    modal('Responder ideia', `<div class="grid"><div class="fld"><label for="se-s">Etapa</label><select class="inp" id="se-s">${opc.map(([k, nm]) => `<option value="${k}" ${atual === k ? 'selected' : ''}>${nm}</option>`).join('')}</select></div>
      <div class="fld"><label for="se-t">Título (pode corrigir)</label><input class="inp" id="se-t" maxlength="120" value="${E(x.titulo)}"></div></div>
      ${x.texto ? `<div class="fld"><label>O que o cliente escreveu</label><div class="id27-orig">${E(x.texto)}</div></div>` : ''}
      <div class="fld"><label for="se-r">Resposta para os clientes</label><textarea class="inp" id="se-r" maxlength="600" placeholder="Ex.: Boa ideia! Entra na próxima atualização.">${E(x.resposta || '')}</textarea></div>
      <label class="row" style="gap:8px"><input type="checkbox" id="se-o" ${x.oculta ? 'checked' : ''}> Ocultar dos clientes (repetida ou fora do assunto)</label>
      <p class="hint" style="margin:8px 0 0">${E(x.empresa || nomeT(x.tid))}${x.autor ? ' · ' + E(x.autor) : ''} · ${(x.votos || []).length} voto(s)</p>`,
      { foot: `${A.papel === 'dono' ? '<button class="btn ghost" id="se-x" style="color:var(--bad);margin-right:auto">Excluir</button>' : ''}<button class="btn sec" data-close>Cancelar</button><button class="btn" id="se-ok">Salvar</button>`, onMount: m => {
        $('#se-ok', m).onclick = async () => {
          const esc2 = $('#se-s', m).value, ag = new Date().toISOString();
          // etapa igual: o status gravado fica (Em análise e Vamos fazer não são reescritos)
          const st = esc2 === atual ? (x.status || 'nova') : (esc2 === 'dev' ? 'fazendo' : esc2);
          if (st === 'feita' && x.status !== 'feita') { closeModal(); x.titulo = $('#se-t', m).value.trim().slice(0, 120) || x.titulo; x.resposta = $('#se-r', m).value.trim().slice(0, 600); return concluir(el, x); }
          const d = { status: st, titulo: $('#se-t', m).value.trim().slice(0, 120) || x.titulo, resposta: $('#se-r', m).value.trim().slice(0, 600), oculta: $('#se-o', m).checked, respondidaEm: ag, ...(st === 'fazendo' && !x.fazendoEm ? { fazendoEm: ag } : {}) };
          try { await FB.db.doc(`sugestoes/${x.id}`).update(d); Object.assign(x, d); closeModal(); toast('Ideia atualizada.'); desenhar(el); } catch (e) { toast('Não foi possível salvar: ' + (e.code || e.message), true); }
        };
        const xb = $('#se-x', m); if (xb) xb.onclick = async () => { if (!(await nxConfirm('Excluir esta ideia de vez? Os votos somem junto.'))) return; try { await FB.db.doc(`sugestoes/${x.id}`).delete(); ST.l = ST.l.filter(y => y.id !== x.id); closeModal(); desenhar(el); } catch (e) { toast(e.code || e.message, true); } };
      } });
  }
  function csvBaixar() {
    const c = v => `"${String(v == null ? '' : v).replace(/"/g, '""')}"`;
    const linhas = [['Ideia', 'Etapa', 'Votos', 'Empresa que sugeriu', 'Criada em', 'Concluída em', 'Resposta'].map(c).join(';')]
      .concat(ST.l.slice().sort((a, b) => (b.votos || []).length - (a.votos || []).length).map(x => [x.titulo, (SUG_ST[x.status] || SUG_ST.nova)[1], (x.votos || []).length, x.empresa || nomeT(x.tid), dt(x.criadoEm), dt(x.feitaEm), x.resposta || ''].map(c).join(';')));
    if (typeof baixar === 'function') baixar('ideias-dos-clientes.csv', '\ufeff' + linhas.join('\n'), 'text/csv;charset=utf-8');
  }
  if (!D.getElementById('id29-css')) D.head.insertAdjacentHTML('beforeend', `<style id="id29-css">
.id27-board.id29-board{grid-template-columns:repeat(3,minmax(260px,1fr))}
.id29-c-dev header b{color:var(--pri)}.id29-c-feita header b{color:var(--ok,#15803D)}
@media (max-width:900px){.id27-board.id29-board{grid-template-columns:repeat(3,260px)}}
</style>`);
  W.ID29 = { estado: () => ST, colunas: COLS };
})();
