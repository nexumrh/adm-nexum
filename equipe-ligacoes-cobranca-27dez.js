/* =====================================================================
   Ligações de cobrança do dia (27/12/2026, pedido da Wevellen, item 22)
   Portal da Equipe (Solution) e Painel do Dono, grupo FINANCEIRO.
   - Três listas: vence hoje e não pagou; de 1 a 3 dias de atraso; cartão recusado duas vezes.
   - Cada cliente com o texto pronto: "Abrir WhatsApp" abre a conversa com o texto escrito,
     quem envia é a pessoa da equipe. "Copiar texto" e "Ligar" também.
   - "Já falei" grava quem falou, a hora e uma anotação (opcional). Quem marcou, ou a
     coordenação, pode desfazer no mesmo dia.
   Os dados vêm do servidor do NEXUM PAY (rotas ligacoesDia e ligacaoFeita, SOL-27-dez):
   para o Financeiro, o Coordenador e a proprietária.
   Voltar: tirar a linha <script src="equipe-ligacoes-cobranca-27dez.js"> do index.html.
   ===================================================================== */
(function () {
  'use strict';
  if (typeof NAV === 'undefined' || typeof go !== 'function' || window.__lc27) return;
  window.__lc27 = true;
  const W = window, D = document, X = W.EQX;
  const ok = f => { try { return f(); } catch (e) { self.__eng && __eng(e); return undefined; } };
  const E = s => (typeof esc === 'function' ? esc(s) : String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])));
  const SV = (d, n = 18) => `<svg viewBox="0 0 24 24" width="${n}" height="${n}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const IC = {
    lig: '<path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/>',
    wa: '<path d="M21 11.5a8.4 8.4 0 0 1-12.4 7.4L3 20.5l1.6-5.4A8.4 8.4 0 1 1 21 11.5z"/><path d="M8.5 9.5c.5 2.3 2.7 4.5 5 5l1.2-1.2 2 .9-.4 1.6c-3.6.4-8.3-4.3-7.9-7.9l1.6-.4.9 2z"/>',
    copiar: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1"/>',
    check: '<path d="M20 6 9 17l-5-5"/>',
    hoje: '<rect x="3" y="4.5" width="18" height="16" rx="2"/><path d="M3 9.5h18M8 2.5v4M16 2.5v4"/><circle cx="12" cy="15" r="1.6"/>',
    atraso: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    cartao: '<rect x="2.5" y="5" width="19" height="14" rx="2"/><path d="M2.5 10h19M6 15h4"/><path d="m15 14 4 4M19 14l-4 4"/>',
    desfazer: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>',
    atualizar: '<path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/>'
  };
  const st = D.createElement('style');
  st.textContent = `.lc27-hero{display:flex;gap:14px;align-items:center;flex-wrap:wrap}.lc27-hero>div{flex:1;min-width:240px}
.lc27-k{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin:12px 0}.lc27-k>div{border:1px solid var(--line,#E2E8F0);border-radius:12px;padding:12px 14px;background:var(--card,#fff)}.lc27-k b{display:block;font-size:22px}.lc27-k span{font-size:12.5px;color:var(--mut,#64748B)}
.lc27-g{margin-top:16px}.lc27-gt{display:flex;align-items:center;gap:8px;margin:0 0 8px;font-size:15px}.lc27-gt i{width:30px;height:30px;border-radius:9px;display:grid;place-items:center;background:#EEF3FF;color:#1F4FD8;font-style:normal}.lc27-gt i.a{background:#FEF3C7;color:#B45309}.lc27-gt i.c{background:#FEE2E2;color:#B91C1C}
.lc27-it{border:1px solid var(--line,#E2E8F0);border-radius:12px;padding:12px 14px;margin-bottom:8px;background:var(--card,#fff)}.lc27-it.ok{opacity:.72;background:#F0FDF4;border-color:#BBF7D0}
.lc27-l1{display:flex;gap:10px;align-items:flex-start;flex-wrap:wrap}.lc27-l1>div{flex:1;min-width:220px}.lc27-nm{font-weight:700}.lc27-sub{font-size:12.5px;color:var(--mut,#64748B)}.lc27-v{text-align:right;font-weight:700;white-space:nowrap}
.lc27-bt{display:flex;gap:6px;flex-wrap:wrap;margin-top:10px}.lc27-bt .btn{display:inline-flex;gap:6px;align-items:center}
.lc27-tx{margin-top:8px;font-size:13px;background:var(--bg2,#F8FAFC);border:1px dashed var(--line,#CBD5E1);border-radius:10px;padding:8px 10px;white-space:pre-wrap}
.lc27-fx{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-top:8px;font-size:13px;color:#166534}.lc27-vz{padding:14px;border:1px dashed var(--line,#CBD5E1);border-radius:12px;color:var(--mut,#64748B);font-size:13.5px}
@media (max-width:760px){.lc27-k{grid-template-columns:repeat(2,minmax(0,1fr))}.lc27-v{text-align:left}}`;
  D.head.appendChild(st);

  /* ---------- servidor do NEXUM PAY ---------- */
  let payUrl = '';
  async function urlPay() {
    if (payUrl) return payUrl;
    try { const x = await FB.db.doc('plataforma/publico').get(); payUrl = String((x.exists && x.data().payUrl) || '').replace(/\/+$/, ''); } catch (er) { /* segue */ }
    if (!payUrl) { try { const j = await (await fetch('https://pay.nexumdp.com.br/api.json', { cache: 'no-store' })).json(); payUrl = String(j.api || '').replace(/\/+$/, ''); } catch (er) { /* segue */ } }
    return payUrl;
  }
  async function payApi(rota, d) {
    const u = await urlPay(); if (!u) throw new Error('O servidor do NEXUM PAY ainda não foi ligado.');
    const tok = await FB.auth.currentUser.getIdToken();
    const r = await fetch(`${u}/api/dono/${rota}`, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + tok }, body: JSON.stringify(d || {}) });
    let j = {}; try { j = await r.json(); } catch (er) { /* sem corpo */ }
    if (!r.ok) throw Object.assign(new Error(r.status === 404 ? 'As ligações de cobrança precisam do servidor novo do NEXUM PAY. Falta a proprietária colar o item 3 do pacote mais novo.' : j.erro || 'O NEXUM PAY não respondeu. Tente de novo.'), { status: r.status });
    return j;
  }

  /* ---------- tela ---------- */
  const fdh = t => { try { return new Date(t).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }); } catch (e) { return ''; } };
  const brl0 = v => (typeof brl === 'function' ? brl(v) : (Number(v) || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }));
  const dBr = s => (s ? String(s).slice(0, 10).split('-').reverse().join('/') : '');
  const fone = n => { const d = String(n || '').replace(/\D/g, ''); return d.length === 11 ? `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}` : d.length === 10 ? `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}` : d; };
  const GR = [['cartao', 'Cartão recusado duas vezes', 'c', IC.cartao, 'Quem tem o débito no cartão e teve a cobrança recusada nas duas últimas tentativas.'], ['atraso', 'De 1 a 3 dias de atraso', 'a', IC.atraso, 'Ainda dá para resolver antes da régua de bloqueio.'], ['hoje', 'Vence hoje e não pagou', '', IC.hoje, 'Um lembrete gentil no dia do vencimento.']];
  let L = null, carregando = false;
  async function carregar(el) {
    if (carregando) return; carregando = true;
    try { L = await payApi('ligacoesDia', {}); L.erro = ''; } catch (e) { L = { erro: e.message, status: e.status }; }
    carregando = false; if (A.view === 'cobligar') desenhar(el || D.getElementById('view'));
  }
  function desenhar(el) {
    if (!el) return;
    if (!L) { el.innerHTML = '<section class="panel"><p class="hint" style="margin:0">Buscando as ligações de hoje no NEXUM PAY…</p></section>'; return; }
    if (L.erro) { el.innerHTML = `<section class="panel"><h2 style="margin:0 0 6px">Ligações de cobrança do dia</h2><p class="hint" style="margin:0">${E(L.erro)}</p></section>`; return; }
    const todos = [...L.grupos.cartao, ...L.grupos.atraso, ...L.grupos.hoje], valor = todos.reduce((s, x) => s + (x.valor || 0), 0);
    el.innerHTML = `<section class="panel lc27-hero"><div><h2 style="margin:0 0 4px">Ligações de cobrança do dia</h2><p class="hint" style="margin:0">Fale com cada cliente pelo WhatsApp ou por telefone. O texto já vem pronto: confira e envie você mesmo. Depois toque em "Já falei" para a equipe saber que já foi feito.</p></div><button class="btn sec sm" id="lc27-at" style="display:inline-flex;gap:6px;align-items:center">${SV(IC.atualizar, 16)}Atualizar</button></section>
      <div class="lc27-k"><div><b>${L.total}</b><span>ligações hoje</span></div><div><b>${L.faltam}</b><span>faltam</span></div><div><b>${L.feitos}</b><span>já feitas</span></div><div><b>${E(brl0(valor))}</b><span>em aberto nessas faturas</span></div></div>
      ${GR.map(([k, t, c, ic, sub]) => { const l = [...L.grupos[k]].sort((a, b) => Number(!!a.feito) - Number(!!b.feito)); return `<section class="lc27-g"><h3 class="lc27-gt"><i class="${c}">${SV(ic, 17)}</i>${E(t)} <span class="pill">${l.length}</span></h3><p class="hint" style="margin:-4px 0 8px">${E(sub)}</p>
        ${l.length ? l.map(item).join('') : '<div class="lc27-vz">Ninguém nesta lista hoje.</div>'}</section>`; }).join('')}`;
    D.getElementById('lc27-at').onclick = () => { L = null; desenhar(el); carregar(el); };
    el.querySelectorAll('[data-lc]').forEach(b => b.onclick = () => acao(b.dataset.lc, b.dataset.id, b));
  }
  function item(x) {
    const atraso = x.dias > 0 ? `${x.dias} dia(s) de atraso` : 'vence hoje';
    return `<div class="lc27-it ${x.feito ? 'ok' : ''}"><div class="lc27-l1"><div><div class="lc27-nm">${E(x.nome)}</div>
      <div class="lc27-sub">${E(x.responsavel ? x.responsavel + ' · ' : '')}${E(x.sistema)} · ${E(x.referencia)} · matrícula ${E(x.matricula)}</div>
      <div class="lc27-sub">Venceu em ${E(dBr(x.vencimento))} · ${E(atraso)}${x.outras ? ` · mais ${x.outras} fatura(s) em aberto` : ''}${x.telefone ? ' · ' + E(fone(x.telefone)) : ' · sem telefone'}${x.erroCartao ? ' · ' + E(x.erroCartao) : ''}</div></div>
      <div class="lc27-v">${E(brl0(x.valor))}</div></div>
      <details><summary class="hint" style="cursor:pointer;margin-top:6px">Ver o texto pronto</summary><div class="lc27-tx">${E(x.texto)}</div></details>
      ${x.feito ? `<div class="lc27-fx">${SV(IC.check, 16)}<span>${E(x.feito.por)} falou às ${E(fdh(x.feito.em))}${x.feito.nota ? ' · ' + E(x.feito.nota) : ''}</span><button class="btn ghost sm" data-lc="desfazer" data-id="${E(x.id)}" style="display:inline-flex;gap:6px;align-items:center">${SV(IC.desfazer, 14)}Desfazer</button></div>` : ''}
      <div class="lc27-bt">${x.whatsapp ? `<button class="btn sm" data-lc="wa" data-id="${E(x.id)}">${SV(IC.wa, 15)}Abrir WhatsApp</button>` : ''}<button class="btn sec sm" data-lc="copiar" data-id="${E(x.id)}">${SV(IC.copiar, 15)}Copiar texto</button>${x.telefone ? `<a class="btn sec sm" href="tel:+55${E(x.telefone)}" style="display:inline-flex;gap:6px;align-items:center">${SV(IC.lig, 15)}Ligar</a>` : ''}${x.feito ? '' : `<button class="btn sec sm" data-lc="falei" data-id="${E(x.id)}">${SV(IC.check, 15)}Já falei</button>`}</div></div>`;
  }
  const achar = id => [...L.grupos.cartao, ...L.grupos.atraso, ...L.grupos.hoje].find(x => x.id === id);
  async function acao(k, id, b) {
    const x = achar(id); if (!x) return;
    if (k === 'wa') { W.open(`https://wa.me/${x.whatsapp}?text=${encodeURIComponent(x.texto)}`, '_blank', 'noopener'); return; }
    if (k === 'copiar') { try { await navigator.clipboard.writeText(x.texto); toast('Texto copiado.'); } catch (e) { toast('Não deu para copiar. Abra "Ver o texto pronto" e copie.', true); } return; }
    if (k === 'falei') {
      modal('Já falei com o cliente', `<p class="hint" style="margin-top:0"><b>${E(x.nome)}</b> · ${E(x.motivoNome)}</p><div class="fld"><label for="lc27-n">Anotação (opcional)</label><input class="inp" id="lc27-n" maxlength="300" placeholder="Ex.: vai pagar hoje à tarde"></div>`,
        { foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="lc27-ok">Marcar como feito</button>', onMount: m => { const inp = m.querySelector('#lc27-n'); if (inp) inp.focus(); m.querySelector('#lc27-ok').onclick = async ev => {
          ev.currentTarget.disabled = true;
          try { const r = await payApi('ligacaoFeita', { id: x.id, fatura: x.fatura, nota: (inp && inp.value) || '' }); x.feito = r.feito; L.feitos++; L.faltam = Math.max(0, L.faltam - 1); closeModal(); toast('Marcado. A equipe já vê que você falou.'); if (typeof logEq === 'function') logEq('cobranca-ligacao', `${x.nome}: ${x.motivoNome}`); desenhar(D.getElementById('view')); }
          catch (e) { toast(e.message, true); ev.currentTarget.disabled = false; }
        }; } });
      return;
    }
    if (k === 'desfazer') {
      b.disabled = true;
      try { await payApi('ligacaoFeita', { id: x.id, desfazer: true }); x.feito = null; L.feitos = Math.max(0, L.feitos - 1); L.faltam++; desenhar(D.getElementById('view')); }
      catch (e) { toast(e.message, true); b.disabled = false; }
    }
  }

  /* ---------- menu ---------- */
  if (typeof ICO === 'object') ICO.cobligar = IC.lig;
  if (!NAV.some(n => n[0] === 'cobligar')) { let i = NAV.findIndex(n => n[0] === 'pag'); NAV.splice(i < 0 ? NAV.length : i + 1, 0, ['cobligar', 'Ligações de cobrança']); }
  if (typeof PAPEL_NX === 'object') ['financeiro', 'coordenador'].forEach(p => { const l = PAPEL_NX[p] && PAPEL_NX[p][1]; if (Array.isArray(l) && !l.includes('cobligar')) l.push('cobligar'); });
  if (typeof MENU_GRUPOS !== 'undefined') { const g = MENU_GRUPOS.find(x => x[0] === 'FINANCEIRO'); if (g && !g[1].includes('cobligar')) { const k = g[1].indexOf('pag'); g[1].splice(k < 0 ? 0 : k + 1, 0, 'cobligar'); } }
  { const _go = go; go = function (v, ms) {
    if (v !== 'cobligar') return _go.apply(this, arguments);
    A.view = 'cobligar'; D.querySelectorAll('.side .nav button[data-v]').forEach(b => b.classList.toggle('on', b.dataset.v === 'cobligar'));
    const sd = D.getElementById('side'); if (sd) sd.classList.remove('open'); const tv = D.getElementById('t-view'); if (tv) tv.textContent = 'Ligações de cobrança';
    const el = D.getElementById('view'); if (!el) return; el.innerHTML = ''; desenhar(el); if (!ms || !L) carregar(el); const c = D.querySelector('.content'); if (c && !ms) c.scrollTop = 0;
  }; }
  setTimeout(() => ok(() => { if (A.user && D.getElementById('view') && !D.querySelector('.side .nav button[data-v="cobligar"]') && typeof podeVer === 'function' && podeVer('cobligar') && typeof renderApp === 'function') renderApp(); }), 0);

  /* ---------- Minha central: atalho para quem cobra ---------- */
  if (X && Array.isArray(X.central)) X.central.push(c => {
    if (!c || c.querySelector('#lc27-c') || !(typeof podeVer === 'function' && podeVer('cobligar'))) return;
    let at = c.querySelector('.ecx-at'); const btn = `<button type="button" id="lc27-c"><span>${SV(IC.lig)}</span>Ligações de cobrança</button>`;
    if (at) at.insertAdjacentHTML('afterbegin', btn); else { const s = D.createElement('section'); s.className = 'panel'; s.innerHTML = `<div class="ecx-at">${btn}</div>`; c.appendChild(s); }
    const b = c.querySelector('#lc27-c'); if (b) b.onclick = () => go('cobligar');
  });
  W.eqLigacoesCobranca = { abrir: () => go('cobligar'), dados: () => L };
})();
