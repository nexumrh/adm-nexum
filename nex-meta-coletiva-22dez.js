/* =====================================================================
   NEX (22/12/2026): Meta da equipe (meta coletiva)
   Um bônus extra para TODOS da equipe quando a soma do time bate a meta do mês, além das metas de cada um.
   - NEX dono > Campanhas: quadro "Meta da equipe" no topo, com "Nova meta da equipe" (o que conta: lançamentos
     validados de um produto ou de todos; alvo do time; prêmio para cada pessoa; período dentro do mês).
     O andamento é a soma dos lançamentos validados de toda a equipe no período.
   - NEX (app da equipe): na aba Meu mês e em Campanhas, o cartão "Meta da equipe" com a barra do time e o prêmio.
     A pessoa vê só o total do time, nunca os números de cada colega.
   Fica em nexCampanhas como uma campanha (fonte 'produto', tipo 'ALVO') com coletiva: true; o total do time é
   gravado pela proprietária (progresso) quando ela abre Campanhas no NEX dono, porque a equipe não lê os
   lançamentos dos outros. As campanhas antigas continuam iguais (a meta da equipe não aparece na lista delas).
   Nada para colar nas regras. Para voltar: tirar a linha <script src="nex-meta-coletiva-22dez.js"> do nex.html e do nex-dono.html.
   ===================================================================== */
(function () {
  'use strict';
  if (window.__nexColetiva) return; window.__nexColetiva = true;
  const esc2 = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const brl2 = (v) => (Number(v) || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  const dBR = (s) => String(s || '').slice(0, 10).split('-').reverse().join('/');
  const ICO = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="8" r="3"/><circle cx="17" cy="9" r="2.5"/><path d="M3 20a6 6 0 0 1 12 0M14 20a4.5 4.5 0 0 1 7.5-3.4"/></svg>';
  const css = document.createElement('style');
  css.textContent = `.mc22{border-radius:18px;padding:16px 18px;margin-bottom:14px;background:linear-gradient(150deg,#0B1D4F,#14307E);color:#fff;position:relative;overflow:hidden}
.mc22 h3{margin:0;font-size:16px;color:#fff;display:flex;gap:10px;align-items:center}.mc22 p{margin:4px 0 0;color:#C7D4F2;font-size:13px}
.mc22-bar{height:14px;border-radius:99px;background:rgba(255,255,255,.16);overflow:hidden;margin:12px 0 6px}.mc22-bar i{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,#F5C542,#FFE08A)}
.mc22-n{display:flex;justify-content:space-between;gap:10px;font-size:13px;color:#E2E8F8}.mc22-n b{color:#fff;font-size:15px}.mc22.ok .mc22-bar i{background:linear-gradient(90deg,#22C55E,#86EFAC)}
.mc22-ac{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}.mc22-ac .btn{background:rgba(255,255,255,.12);color:#fff;border-color:rgba(255,255,255,.3)}`;
  document.head.appendChild(css);

  function cartao(c, extra) {
    const alvo = Number(c.alvo) || 0, v = Number(c.progresso) || 0, p = alvo ? Math.min(100, Math.round((v / alvo) * 100)) : 0, ok = alvo > 0 && v >= alvo;
    return `<section class="mc22 ${ok ? 'ok' : ''}"><h3>${ICO}${esc2(c.nome || 'Meta da equipe')}${c.cancelada ? ' · cancelada' : ''}</h3>
      <p>${esc2(c.produtoNome || 'Todos os produtos')} · de ${dBR(c.inicio)} a ${dBR(c.fim)} · prêmio de <b style="color:#FFE08A">${brl2(c.premio)}</b> para cada pessoa da equipe quando o time bater a meta</p>
      <div class="mc22-bar"><i style="width:${p}%"></i></div>
      <div class="mc22-n"><span><b>${v}</b> de ${alvo} validados pelo time</span><span>${ok ? 'Meta batida!' : `faltam <b>${Math.max(0, alvo - v)}</b>`}</span></div>
      ${c.progressoEm ? `<p style="font-size:11.5px;margin-top:6px">Atualizado em ${new Date(c.progressoEm).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}</p>` : ''}${extra || ''}</section>`;
  }

  /* ================= NEX dono ================= */
  if (typeof VIEWS !== 'undefined' && typeof D !== 'undefined' && VIEWS.camp) {
    const conta = (c) => (D.lanc || []).filter((l) => l && l.status === 'validado' && (!c.produtoId || c.produtoId === 'todos' || l.produtoId === c.produtoId)
      && String(l.criadoEm || '').slice(0, 10) >= c.inicio && String(l.criadoEm || '').slice(0, 10) <= c.fim).length;
    async function atualizar(c) {
      const v = conta(c); if (v === Number(c.progresso) && c.progressoEm && Date.now() - c.progressoEm < 30 * 60e3) return;
      c.progresso = v; c.progressoEm = Date.now();
      try { await FB.db.collection('nexCampanhas').doc(c.id).set({ progresso: v, progressoEm: c.progressoEm }, { merge: true }); } catch (e) { console.warn('[meta da equipe]', e); }
    }
    function nova() {
      const mes = D.mes, ini = mes + '-01', fim = new Date(+mes.slice(0, 4), +mes.slice(5, 7), 0).toISOString().slice(0, 10);
      const prods = (D.produtos || []).filter((p) => p.ativo !== false);
      const f = document.createElement('div'); f.className = 'fm'; f.style.cssText = 'position:fixed;inset:0;background:rgba(10,20,45,.55);display:grid;place-items:center;z-index:9999;padding:16px';
      f.innerHTML = `<div class="card" style="max-width:460px;width:100%;margin:0"><h2 style="margin-top:0">Nova meta da equipe</h2>
        <p class="h">Quando a soma do time bater o alvo, cada pessoa ganha o prêmio. Conta só o que você validar.</p>
        <label class="lb">Nome<input class="in" id="mcN" maxlength="60" value="Meta da equipe de ${esc2(typeof mesNome === 'function' ? mesNome(mes) : mes)}"></label>
        <label class="lb">O que conta<select class="in" id="mcP"><option value="todos">Todos os lançamentos validados</option>${prods.map((p) => `<option value="${esc2(p.id)}">${esc2(p.nome)}</option>`).join('')}</select></label>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px"><label class="lb">Alvo do time<input class="in" id="mcA" type="number" min="1" step="1" placeholder="Ex.: 40"></label><label class="lb">Prêmio por pessoa (R$)<input class="in" id="mcV" type="number" min="1" step="1" placeholder="Ex.: 100"></label></div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px"><label class="lb">De<input class="in" id="mcI" type="date" value="${ini}" min="${ini}" max="${fim}"></label><label class="lb">Até<input class="in" id="mcF" type="date" value="${fim}" min="${ini}" max="${fim}"></label></div>
        <div style="display:flex;gap:8px;justify-content:flex-end;margin-top:12px"><button class="btn sec" id="mcX">Cancelar</button><button class="btn" id="mcOk">Criar meta</button></div></div>`;
      document.body.appendChild(f);
      f.querySelector('#mcX').onclick = () => f.remove(); f.onclick = (e) => { if (e.target === f) f.remove(); };
      f.querySelector('#mcOk').onclick = async (ev) => {
        const nome = f.querySelector('#mcN').value.trim(), pid = f.querySelector('#mcP').value, a = Math.floor(+f.querySelector('#mcA').value), v = +f.querySelector('#mcV').value, i0 = f.querySelector('#mcI').value, f0 = f.querySelector('#mcF').value;
        if (nome.length < 3 || !(a >= 1) || !(v > 0) || !i0 || !f0 || f0 < i0) return (typeof toast === 'function' ? toast('Preencha o nome, o alvo, o prêmio e o período.', true) : alert('Preencha tudo.'));
        const pr = (D.produtos || []).find((p) => p.id === pid);
        const c = { nome: nome.slice(0, 60), fonte: 'produto', produtoId: pid, produtoNome: pr ? pr.nome : 'Todos os produtos', inicio: i0, fim: f0, mes: i0.slice(0, 7), tipoPremio: 'ALVO', alvo: a, premio: v, coletiva: true, temImagem: false, cancelada: false, criadoEm: new Date().toISOString() };
        c.progresso = conta(c); c.progressoEm = Date.now();
        ev.target.disabled = true;
        try { await FB.db.collection('nexCampanhas').add(c); f.remove(); if (typeof toast === 'function') toast('Meta da equipe criada. A equipe já vê no NEX.'); if (typeof recarregar === 'function') recarregar(); }
        catch (e) { ev.target.disabled = false; (typeof toast === 'function' ? toast('Não foi possível criar: ' + (e.code || e.message), true) : alert(e.message)); }
      };
    }
    const orig = VIEWS.camp;
    VIEWS.camp = function (el) {
      const todas = D.camp || [], col = todas.filter((c) => c.coletiva);
      D.camp = todas.filter((c) => !c.coletiva);
      try { orig.call(this, el); } finally { D.camp = todas; }
      try {
        col.filter((c) => !c.cancelada).forEach(atualizar);
        const pessoas = (D.pessoas || []).length;
        const box = document.createElement('div');
        box.innerHTML = (col.length ? col.map((c) => cartao(c, `<div class="mc22-ac"><span style="font-size:12.5px;color:#C7D4F2;align-self:center">${pessoas} pessoa(s) · total do prêmio se bater: ${brl2((Number(c.premio) || 0) * pessoas)}</span>${c.cancelada ? '' : `<button class="btn sm" data-mcc="${esc2(c.id)}">Cancelar meta</button>`}</div>`)).join('') : '')
          + (D.mes >= (typeof B !== 'undefined' && B.mesBR ? B.mesBR() : D.mes) ? `<div style="margin:-4px 0 14px"><button class="btn sec" id="mcNova">${ICO.replace('22', '16').replace('22', '16')}Nova meta da equipe</button></div>` : '');
        el.prepend(box);
        const b = box.querySelector('#mcNova'); if (b) b.onclick = nova;
        box.querySelectorAll('[data-mcc]').forEach((x) => (x.onclick = async () => { if (!confirm('Cancelar esta meta da equipe? Ela deixa de aparecer no NEX.')) return; try { await FB.db.collection('nexCampanhas').doc(x.dataset.mcc).set({ cancelada: true }, { merge: true }); if (typeof recarregar === 'function') recarregar(); } catch (e) { alert(e.message); } }));
      } catch (e) { console.warn('[meta da equipe]', e); }
    };
    return;
  }

  /* ================= NEX (app da equipe) ================= */
  if (typeof campanhas === 'function' && typeof N !== 'undefined') {
    const COL = {};
    const _camp = campanhas;
    campanhas = async function (mes, forcar) {
      const l = await _camp.apply(this, arguments);
      if (!Array.isArray(l)) return l;
      COL[mes] = l.filter((c) => c.coletiva && !c.cancelada);
      return l.filter((c) => !c.coletiva);
    };
    function injetar() {
      try {
        if (!['meu', 'camp'].includes(N.tab)) return;
        const corpo = document.getElementById('corpo'); if (!corpo || corpo.querySelector('.mc22')) return;
        const mes = N.d && N.d.mes; if (!mes) return;
        const l = COL[mes];
        if (!l) { campanhas(mes).then(() => { if ((COL[mes] || []).length) injetar(); }).catch(() => { }); return; }
        if (!l.length) return;
        const box = document.createElement('div'); box.innerHTML = l.map((c) => cartao(c)).join('');
        const ref = corpo.querySelector('.card, section'); ref ? ref.before(box) : corpo.prepend(box);
      } catch (e) { console.warn('[meta da equipe]', e); }
    }
    if (typeof pintar === 'function') { const _p = pintar; pintar = function () { const r = _p.apply(this, arguments); setTimeout(injetar, 50); return r; }; }
    new MutationObserver(() => setTimeout(injetar, 80)).observe(document.body, { childList: true, subtree: false });
    setInterval(injetar, 3000);
  }
})();
