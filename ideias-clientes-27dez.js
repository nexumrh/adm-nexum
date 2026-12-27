/* =====================================================================
   Painel do Dono > Ideias dos clientes (27/12/2026, pedido da Wevellen, item 13)
   A tela "Sugestões dos clientes" já existia (os clientes sugerem pelo NEXUM RH
   e votam, um voto por empresa). Aqui ela vira um quadro com as etapas:
   Novas, Vamos fazer, Fazendo, Pronto e Não será feita.
   - Um clique muda a etapa. Pronto grava feitaEm e pode publicar a novidade
     (coleção novidades, como antes). Fazendo grava fazendoEm.
   - Aviso: as empresas que votaram recebem no NEXUM RH um aviso quando a ideia
     passa para Fazendo e quando fica Pronto (modulos/rh-ideias-27dez.js no
     nexum-rh e o aviso de "feita" que já existia).
   - Responder: situação, título, resposta aos clientes, ocultar e excluir
     (excluir só a proprietária), como na janela de antes.
   Sem regra nova (sugestoes: superadmin e suporte já gravam).
   Voltar: tirar a linha <script src="ideias-clientes-27dez.js"> do index.html.
   ===================================================================== */
(function () {
  'use strict';
  if (typeof vSugAdm !== 'function' || typeof SUG_ST === 'undefined' || window.__id27) return;
  window.__id27 = 1;
  const W = window, D = document;
  const E = s => (typeof esc === 'function' ? esc(s) : String(s == null ? '' : s));
  const SV = (d, n) => `<svg viewBox="0 0 24 24" width="${n || 16}" height="${n || 16}" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const IP = {
    luz: '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',
    up: '<path d="m6 15 6-6 6 6"/>', seta: '<path d="M5 12h14M13 6l6 6-6 6"/>', ok: '<path d="M20 6 9 17l-5-5"/>', x: '<path d="M18 6 6 18M6 6l12 12"/>',
    lapis: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>', csv: '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M8 13h8M8 17h5"/>'
  };
  try {
    SUG_ST.analise = ['pri', 'Em análise']; SUG_ST.planejada = ['warn', 'Vamos fazer']; SUG_ST.fazendo = ['pri', 'Fazendo'];
    SUG_ST.feita = ['ok', 'Pronto']; SUG_ST.recusada = ['mut', 'Não será feita'];
  } catch (e) { }
  try { const n = NAV.find(x => x[0] === 'sug'); if (n) n[1] = 'Ideias dos clientes'; } catch (e) { }
  try { ICO.sug = IP.luz; } catch (e) { }
  const COLS = [['nova', 'Novas', 'Esperando a sua análise'], ['planejada', 'Vamos fazer', 'Escolhidas para a fila'], ['fazendo', 'Fazendo', 'Em produção agora'], ['feita', 'Pronto', 'Já estão no sistema']];
  const colDe = s => (s === 'analise' || !s ? 'nova' : s);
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
    const emp = new Set(ST.l.flatMap(x => x.votos || [])).size;
    el.innerHTML = `<div class="id27">
      <section class="id27-hero"><div class="ic">${SV(IP.luz, 26)}</div><div class="tx"><h2>Ideias dos clientes</h2><p>Os clientes sugerem melhorias pelo NEXUM RH e votam nas dos outros (um voto por empresa). Mova cada ideia pelas etapas: quem votou recebe um aviso quando ela começa a ser feita e quando fica pronta.</p></div>
        <div class="ac"><button class="btn sec" id="id-csv">${SV(IP.csv)} Baixar planilha</button></div></section>
      <div class="id27-nums"><div><b>${ST.l.filter(x => colDe(x.status) === 'nova').length}</b><span>novas para analisar</span></div><div><b>${ST.l.filter(x => x.status === 'planejada').length}</b><span>vamos fazer</span></div><div><b>${ST.l.filter(x => x.status === 'fazendo').length}</b><span>fazendo</span></div><div><b>${ST.l.filter(x => x.status === 'feita').length}</b><span>prontas</span></div><div><b>${emp}</b><span>empresas já votaram</span></div></div>
      <div class="id27-bar"><input class="inp" id="id-q" type="search" placeholder="Procurar ideia ou empresa" value="${E(ST.q)}"></div>
      <div class="id27-board">${COLS.map(([k, n, s]) => { const c = por(k), mostra = k === 'feita' ? c.slice(0, ST.verPronto) : c;
        return `<section class="id27-col id27-c-${k}"><header><b>${n}</b><span class="id27-cn">${c.length}</span><small>${s}</small></header>
          ${mostra.length ? mostra.map(cartao).join('') : '<p class="hint id27-vz">Nenhuma ideia aqui.</p>'}${c.length > mostra.length ? `<button class="btn ghost sm" data-maisp>Ver mais ${c.length - mostra.length}</button>` : ''}</section>`; }).join('')}</div>
      ${rec.length ? `<details class="id27-rec" ${ST.verRec ? 'open' : ''}><summary>Não será feita (${rec.length})</summary>${rec.map(cartao).join('')}</details>` : ''}
    </div>`;
    const qi = $('#id-q', el); qi.oninput = () => { ST.q = qi.value; const p = qi.selectionStart; desenhar(el); const n = $('#id-q', el); n.focus(); try { n.setSelectionRange(p, p); } catch (e) { } };
    $('#id-csv', el).onclick = () => csvBaixar();
    const mp = $('[data-maisp]', el); if (mp) mp.onclick = () => { ST.verPronto += 60; desenhar(el); };
    const dr = $('.id27-rec', el); if (dr) dr.ontoggle = () => { ST.verRec = dr.open; };
    $$('[data-mv]', el).forEach(b => b.onclick = () => mover(el, b.dataset.id, b.dataset.mv, b));
    $$('[data-ed]', el).forEach(b => b.onclick = () => editar(el, b.dataset.ed));
  }
  function cartao(x) {
    const k = colDe(x.status), v = (x.votos || []).length;
    const proximos = { nova: [['planejada', 'Vamos fazer'], ['recusada', 'Não fazer']], planejada: [['fazendo', 'Começar a fazer'], ['nova', 'Voltar']], fazendo: [['feita', 'Marcar pronto'], ['planejada', 'Voltar']], feita: [['fazendo', 'Reabrir']], recusada: [['nova', 'Analisar de novo']] }[x.status === 'recusada' ? 'recusada' : k] || [];
    return `<article class="id27-card${x.oculta ? ' oc' : ''}"><div class="id27-v" title="votos">${SV(IP.up, 14)}<b>${v}</b></div><div class="id27-tx">
      <b>${E(x.titulo)}</b>${x.oculta ? ' <span class="pill mut">oculta</span>' : ''}${x.status === 'analise' ? ' <span class="pill pri">em análise</span>' : ''}
      ${x.texto ? `<p>${E(String(x.texto).slice(0, 240))}${String(x.texto).length > 240 ? '…' : ''}</p>` : ''}
      ${x.resposta ? `<div class="id27-r">${E(x.resposta)}</div>` : ''}
      <div class="hint">${E(x.empresa || nomeT(x.tid))}${x.autor ? ' · ' + E(x.autor) : ''} · ${E(dt(x.criadoEm))}${x.feitaEm && k === 'feita' ? ' · pronta ' + E(dt(x.feitaEm)) : ''}</div>
      <div class="id27-ac">${proximos.map(([s, n], i) => `<button class="btn ${i === 0 && s !== 'nova' ? '' : 'sec'} sm" data-mv="${s}" data-id="${x.id}">${s === 'feita' ? SV(IP.ok, 14) : s === 'recusada' ? SV(IP.x, 14) : ''}${n}</button>`).join('')}<button class="btn ghost sm" data-ed="${x.id}" aria-label="Responder ou editar">${SV(IP.lapis, 14)} Responder</button></div>
    </div></article>`;
  }
  async function mover(el, id, st, b) {
    const x = ST.l.find(y => y.id === id); if (!x) return;
    const v = (x.votos || []).length;
    if (st === 'feita') return pronto(el, x);
    if (st === 'fazendo' && v && !(await nxConfirm(`Passar para Fazendo? ${v} empresa(s) que votaram recebem um aviso no NEXUM RH de que a ideia começou a ser feita.`))) return;
    if (b) b.disabled = true;
    const d = { status: st, respondidaEm: new Date().toISOString(), ...(st === 'fazendo' ? { fazendoEm: new Date().toISOString() } : {}), ...(st === 'planejada' ? { planejadaEm: new Date().toISOString() } : {}) };
    try { await FB.db.doc(`sugestoes/${id}`).update(d); Object.assign(x, d); toast(`"${x.titulo}" em ${(SUG_ST[st] || ['', st])[1]}.`); desenhar(el); }
    catch (e) { if (b) b.disabled = false; toast('Não foi possível mudar: ' + (e.code || e.message), true); }
  }
  function pronto(el, x) {
    const v = (x.votos || []).length;
    modal('Marcar como pronto', `<p style="margin-top:0"><b>${E(x.titulo)}</b></p>
      <div class="fld"><label for="pr-r">Resposta para os clientes (o que mudou e onde fica)</label><textarea class="inp" id="pr-r" maxlength="600" placeholder="Ex.: Pronto! Em Ponto > Exportar, agora sai o PDF do mês.">${E(x.resposta || '')}</textarea></div>
      <label class="row" style="gap:8px"><input type="checkbox" id="pr-n" ${A.papel === 'dono' ? 'checked' : 'disabled'}> Publicar também em Novidades do NEXUM RH${A.papel === 'dono' ? '' : ' (só a proprietária)'}</label>
      <p class="hint" style="margin:10px 0 0">${v ? `${v} empresa(s) que votaram recebem o aviso "Seu pedido foi atendido!" quando entrarem no NEXUM RH.` : 'Ninguém votou ainda além de quem sugeriu.'}</p>`,
      { size: 'sm', foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="pr-ok">Marcar pronto</button>', onMount: m => {
        $('#pr-ok', m).onclick = async () => {
          const b = $('#pr-ok', m); b.disabled = true;
          const r = $('#pr-r', m).value.trim().slice(0, 600), ag = new Date().toISOString();
          const d = { status: 'feita', resposta: r, respondidaEm: ag, ...(x.status === 'feita' ? {} : { feitaEm: ag }) };
          try {
            await FB.db.doc(`sugestoes/${x.id}`).update(d);
            if ($('#pr-n', m).checked && x.status !== 'feita') await FB.db.collection('novidades').add({ titulo: x.titulo, texto: r || 'Ideia dos clientes que já está no sistema.', tag: 'melhoria', sistemas: ['rh'], publicado: true, em: ag, atualizadoEm: ag });
            Object.assign(x, d); closeModal(); toast(`Pronto. ${v} empresa(s) serão avisadas.`); desenhar(el);
          } catch (e) { b.disabled = false; toast('Não foi possível salvar: ' + (e.code || e.message), true); }
        };
      } });
  }
  function editar(el, id) {
    const x = ST.l.find(y => y.id === id); if (!x) return;
    const opc = [['nova', 'Nova'], ['analise', 'Em análise'], ['planejada', 'Vamos fazer'], ['fazendo', 'Fazendo'], ['feita', 'Pronto'], ['recusada', 'Não será feita']];
    modal('Responder ideia', `<div class="grid"><div class="fld"><label for="se-s">Etapa</label><select class="inp" id="se-s">${opc.map(([k, n]) => `<option value="${k}" ${(x.status || 'nova') === k ? 'selected' : ''}>${n}</option>`).join('')}</select></div>
      <div class="fld"><label for="se-t">Título (pode corrigir)</label><input class="inp" id="se-t" maxlength="120" value="${E(x.titulo)}"></div></div>
      ${x.texto ? `<div class="fld"><label>O que o cliente escreveu</label><div class="id27-orig">${E(x.texto)}</div></div>` : ''}
      <div class="fld"><label for="se-r">Resposta para os clientes</label><textarea class="inp" id="se-r" maxlength="600" placeholder="Ex.: Boa ideia! Entra na próxima atualização.">${E(x.resposta || '')}</textarea></div>
      <label class="row" style="gap:8px"><input type="checkbox" id="se-o" ${x.oculta ? 'checked' : ''}> Ocultar dos clientes (repetida ou fora do assunto)</label>
      <p class="hint" style="margin:8px 0 0">${E(x.empresa || nomeT(x.tid))}${x.autor ? ' · ' + E(x.autor) : ''} · ${(x.votos || []).length} voto(s)</p>`,
      { foot: `${A.papel === 'dono' ? '<button class="btn ghost" id="se-x" style="color:var(--bad);margin-right:auto">Excluir</button>' : ''}<button class="btn sec" data-close>Cancelar</button><button class="btn" id="se-ok">Salvar</button>`, onMount: m => {
        $('#se-ok', m).onclick = async () => {
          const st = $('#se-s', m).value, ag = new Date().toISOString();
          if (st === 'feita' && x.status !== 'feita') { closeModal(); x.titulo = $('#se-t', m).value.trim().slice(0, 120) || x.titulo; x.resposta = $('#se-r', m).value.trim().slice(0, 600); return pronto(el, x); }
          const d = { status: st, titulo: $('#se-t', m).value.trim().slice(0, 120) || x.titulo, resposta: $('#se-r', m).value.trim().slice(0, 600), oculta: $('#se-o', m).checked, respondidaEm: ag, ...(st === 'fazendo' && x.status !== 'fazendo' ? { fazendoEm: ag } : {}) };
          try { await FB.db.doc(`sugestoes/${x.id}`).update(d); Object.assign(x, d); closeModal(); toast('Ideia atualizada.'); desenhar(el); } catch (e) { toast('Não foi possível salvar: ' + (e.code || e.message), true); }
        };
        const xb = $('#se-x', m); if (xb) xb.onclick = async () => { if (!(await nxConfirm('Excluir esta ideia de vez? Os votos somem junto.'))) return; try { await FB.db.doc(`sugestoes/${x.id}`).delete(); ST.l = ST.l.filter(y => y.id !== x.id); closeModal(); desenhar(el); } catch (e) { toast(e.code || e.message, true); } };
      } });
  }
  function csvBaixar() {
    const c = v => `"${String(v == null ? '' : v).replace(/"/g, '""')}"`;
    const linhas = [['Ideia', 'Etapa', 'Votos', 'Empresa que sugeriu', 'Criada em', 'Pronta em', 'Resposta'].map(c).join(';')]
      .concat(ST.l.slice().sort((a, b) => (b.votos || []).length - (a.votos || []).length).map(x => [x.titulo, (SUG_ST[x.status] || SUG_ST.nova)[1], (x.votos || []).length, x.empresa || nomeT(x.tid), dt(x.criadoEm), dt(x.feitaEm), x.resposta || ''].map(c).join(';')));
    if (typeof baixar === 'function') baixar('ideias-dos-clientes.csv', '\ufeff' + linhas.join('\n'), 'text/csv;charset=utf-8');
  }
  if (!D.getElementById('id27-css')) D.head.insertAdjacentHTML('beforeend', `<style id="id27-css">
.id27-hero{display:flex;gap:16px;align-items:center;flex-wrap:wrap;background:linear-gradient(150deg,#071331,#0B1D4F 60%,#10307E);color:#fff;border-radius:18px;padding:22px;margin-bottom:14px}
.id27-hero .ic{width:50px;height:50px;border-radius:14px;display:grid;place-items:center;background:rgba(255,255,255,.12);flex:none}
.id27-hero .tx{flex:1;min-width:240px}.id27-hero h2{margin:0 0 4px;color:#fff;font-size:21px}.id27-hero p{margin:0;color:#C7D4F2;font-size:14px;max-width:720px}
.id27-hero .btn.sec{background:rgba(255,255,255,.1);color:#fff;border-color:rgba(255,255,255,.25)}
.id27 .btn{display:inline-flex;gap:5px;align-items:center}
.id27-nums{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px;margin-bottom:12px}
.id27-nums div{background:var(--card,#fff);border:1px solid var(--line);border-radius:14px;padding:12px 14px}.id27-nums b{display:block;font-size:22px;line-height:1.2}.id27-nums span{font-size:12.5px;color:var(--mut)}
.id27-bar{margin-bottom:12px}.id27-bar .inp{max-width:360px}
.id27-board{display:grid;grid-template-columns:repeat(4,minmax(240px,1fr));gap:12px;overflow-x:auto;padding-bottom:4px}
.id27-col{background:var(--bg2,#F3F6FB);border:1px solid var(--line);border-radius:16px;padding:10px;min-width:240px}
.id27-col header{display:flex;flex-wrap:wrap;align-items:center;gap:6px;padding:4px 4px 10px}.id27-col header small{flex-basis:100%;color:var(--mut);font-size:12px}
.id27-cn{background:var(--line);border-radius:99px;padding:0 8px;font-size:12px;font-weight:700;line-height:20px}
.id27-c-planejada header b{color:var(--warn,#B45309)}.id27-c-fazendo header b{color:var(--pri)}.id27-c-feita header b{color:var(--ok,#15803D)}
.id27-card{display:flex;gap:10px;background:var(--card,#fff);border:1px solid var(--line);border-radius:12px;padding:10px;margin-bottom:8px}.id27-card.oc{opacity:.6}
.id27-v{display:flex;flex-direction:column;align-items:center;justify-content:flex-start;min-width:34px;color:var(--pri);font-size:13px}.id27-v b{font-size:15px}
.id27-tx{flex:1;min-width:0}.id27-tx>b{font-size:14px}.id27-tx p{margin:4px 0;font-size:13px;color:var(--txt2,#33415F);white-space:pre-wrap}
.id27-r{font-size:12.5px;background:var(--pri-s,#EEF3FF);border-radius:8px;padding:6px 8px;margin:4px 0}.id27-tx .hint{font-size:12px;margin:4px 0}
.id27-ac{display:flex;flex-wrap:wrap;gap:5px;margin-top:6px}
.id27-vz{margin:6px 4px}.id27-orig{white-space:pre-wrap;font-size:13.5px;background:var(--bg2,#F3F6FB);border-radius:10px;padding:8px 10px;max-height:180px;overflow:auto}
.id27-rec{margin-top:14px}.id27-rec summary{cursor:pointer;font-weight:600;color:var(--mut);margin-bottom:8px}.id27-rec .id27-card{max-width:520px}
@media (max-width:900px){.id27-board{grid-template-columns:repeat(4,260px)}}
</style>`);
  W.ID27 = { estado: () => ST };
})();
