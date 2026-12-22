/* =====================================================================
   Painel do Dono (22/12/2026): Funil do teste grátis + Roteiro do teste
   Menu CLIENTES > Funil do teste.
   - Funil: das empresas que se cadastraram no período, quantas cadastraram funcionário, bateram o primeiro
     ponto e pagaram. Mostra em que passo as empresas desistem.
   - Roteiro de hoje: cada empresa em teste, o dia do teste, o que já fez e o contato do dia
     (boas-vindas, ajuda no 3º dia ou teste acabando), com o WhatsApp de texto pronto e "Já falei".
   - Ao abrir, mede o uso das empresas dos últimos 120 dias e guarda só os números em plataforma/funilTeste,
     para o CRM mostrar o mesmo roteiro para a equipe (a equipe não lê os dados das empresas).
   Depende de roteiro-teste-22dez.js. Nada para colar nas regras.
   Para voltar como era: apague as linhas <script src="roteiro-teste-22dez.js"> e <script src="funil-teste-dono-22dez.js">.
   ===================================================================== */
(function () {
  'use strict';
  if (typeof NAV === 'undefined' || typeof go !== 'function' || typeof A === 'undefined' || !window.nxRoteiro) return;
  const R = window.nxRoteiro;
  const icone = '<path d="M3 4h18l-7 8v6l-4 2v-8z"/>';
  const I = (d) => `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const IC = { whats: '<path d="M4 20l1.3-3.9A8 8 0 1 1 8 19z"/><path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1.2-1.4-1.9-1-.9.8a4 4 0 0 1-2.3-2.3l.8-.9-1-1.9z"/>', ok: '<path d="m5 12 5 5 9-10"/>', copiar: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/>', sim: '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>', nao: '<circle cx="12" cy="12" r="9"/><path d="M9 12h6"/>' };
  const ST = { uso: {}, medidoEm: 0, marcas: {}, periodo: 30, medindo: false };

  /* ---------- menu (mesmo jeito das outras telas novas) ---------- */
  try { ICO.funil = icone; } catch (e) { }
  try { if (!NAV.some((n) => n[0] === 'funil')) { const i = NAV.findIndex((n) => n[0] === 'impl'); NAV.splice(i > -1 ? i + 1 : NAV.length, 0, ['funil', 'Funil do teste']); } } catch (e) { }
  try { const g = MENU_GRUPOS.find((x) => x[0] === 'CLIENTES'); if (g && !g[1].includes('funil')) g[1].push('funil'); } catch (e) { }
  function botaoMenu() {
    try {
      const nav = document.querySelector('.side .nav'); if (!nav || nav.querySelector('button[data-v="funil"]') || A.papel !== 'dono') return;
      const b = document.createElement('button'); b.dataset.v = 'funil'; b.innerHTML = `${ic(icone)}<span>Funil do teste</span><span class="bdg" id="bdg-funil"></span>`; b.onclick = () => go('funil');
      const ref = nav.querySelector('button[data-v="impl"]') || nav.querySelector('button[data-v="canc"]') || nav.querySelector('button[data-v="empresas"]');
      if (ref && ref.parentNode) ref.parentNode.insertBefore(b, ref.nextSibling); else nav.appendChild(b);
    } catch (e) { }
  }
  setInterval(botaoMenu, 1500); botaoMenu();
  { const _go = go; go = function (v) { if (v !== 'funil') return _go.apply(this, arguments); A.view = 'funil'; try { $('#side').classList.remove('open'); } catch (e) { }
      $$('.side .nav button[data-v]').forEach((b) => b.classList.toggle('on', b.dataset.v === 'funil')); $('#t-view').textContent = 'Funil do teste';
      const el = $('#view'); try { $('.content').scrollTop = 0; } catch (e) { } tela(el); }; }

  /* ---------- dados ---------- */
  try { FB.db.doc('plataforma/crm').onSnapshot((s) => { ST.marcas = (s.exists && s.data().roteiroTeste) || {}; if (A.view === 'funil') tela($('#view'), true); atualizarBadge(); }, () => { }); } catch (e) { }
  try { FB.db.doc('plataforma/funilTeste').get().then((s) => { if (s.exists) { ST.uso = s.data().uso || {}; ST.medidoEm = s.data().em || 0; } }).catch(() => { }); } catch (e) { }

  async function medir() {
    if (ST.medindo || A.papel !== 'dono') return; ST.medindo = true;
    const desde = new Date(Date.now() - 120 * 864e5).toISOString().slice(0, 10);
    const alvo = (A.tenants || []).filter((t) => R.dataDe(t.criadoEm) >= desde);
    const uso = { ...ST.uso };
    await Promise.all(alvo.map(async (t) => {
      try {
        const [c, p] = await Promise.all([FB.db.collection(`tenants/${t.id}/colab`).get(), FB.db.collection(`tenants/${t.id}/ponto`).limit(1).get()]);
        uso[t.id] = { colab: c.docs.filter((d) => d.data().status !== 'desligado').length, ponto: !p.empty };
      } catch (e) { /* sem acesso a esta empresa */ }
    }));
    ST.uso = uso; ST.medidoEm = Date.now(); ST.medindo = false;
    try { await FB.db.doc('plataforma/funilTeste').set({ uso, em: ST.medidoEm }); } catch (e) { self.__eng && __eng(e); }
    if (A.view === 'funil') tela($('#view'), true);
    atualizarBadge();
  }
  function atualizarBadge() { const b = document.getElementById('bdg-funil'); if (b) b.textContent = R.calcular(A.tenants, ST.uso, ST.marcas).filter((x) => x._passo && !x._feito).length || ''; }
  async function marcar(tid, passo, desfazer) {
    const por = (A.user && (A.user.displayName || A.user.email)) || 'Dono';
    try { await FB.db.doc('plataforma/crm').set({ roteiroTeste: { [tid]: { [passo]: desfazer ? firebase.firestore.FieldValue.delete() : { em: Date.now(), por } } } }, { merge: true }); toast(desfazer ? 'Desmarcado.' : 'Marcado como feito.'); } catch (e) { toast('Não foi possível marcar: ' + e.message, true); }
  }

  /* ---------- tela ---------- */
  if (!document.getElementById('ft22-css')) document.head.insertAdjacentHTML('beforeend', `<style id="ft22-css">
.ft22-f{display:grid;gap:10px}.ft22-b{display:grid;grid-template-columns:200px 1fr 110px;gap:12px;align-items:center;font-size:14px}
.ft22-bar{height:30px;border-radius:9px;background:var(--bg2,#EEF2F8);overflow:hidden}.ft22-bar i{display:block;height:100%;border-radius:9px;background:linear-gradient(90deg,#1A5CFF,#4F8BFF)}
.ft22-b small{color:var(--mut,#6B7590)}.ft22-perda{font-size:12.5px;color:#B45309;margin:-4px 0 4px 212px}
.ft22-top{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:12px}.ft22-top .sp{flex:1}
.ft22-r{display:grid;grid-template-columns:1.3fr .9fr 1.6fr auto;gap:12px;align-items:center;padding:12px 0;border-bottom:1px solid var(--line,#E3E8F2)}.ft22-r:last-child{border-bottom:0}
.ft22-st{display:flex;gap:10px;flex-wrap:wrap;font-size:12.5px}.ft22-st span{display:inline-flex;gap:4px;align-items:center}.ft22-st .s{color:#15803D}.ft22-st .n{color:var(--mut,#94A3B8)}
.ft22-pill{display:inline-block;padding:3px 10px;border-radius:99px;font-size:12px;font-weight:700;background:#E0E7FF;color:#3730A3}.ft22-pill.ok{background:#DCFCE7;color:#166534}.ft22-pill.warn{background:#FEF3C7;color:#92400E}
.ft22-msg{font-size:12.5px;color:var(--mut,#6B7590);margin-top:4px;line-height:1.45}.ft22-ac{display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end}
@media (max-width:900px){.ft22-b{grid-template-columns:1fr}.ft22-perda{margin-left:0}.ft22-r{grid-template-columns:1fr}.ft22-ac{justify-content:flex-start}}</style>`);

  function tela(el, rapido) {
    if (!el) return;
    if (!rapido && Date.now() - ST.medidoEm > 10 * 60e3) medir();
    const desde = new Date(Date.now() - ST.periodo * 864e5).toISOString().slice(0, 10);
    const f = R.funil(A.tenants, ST.uso, desde), topo = f.passos[0][1] || 0;
    const barras = f.passos.map(([rot, n], i) => {
      const pct = topo ? Math.round((n / topo) * 100) : 0, ant = i ? f.passos[i - 1][1] : 0, perda = i && ant > n ? ant - n : 0;
      return `${perda ? `<div class="ft22-perda">${perda} empresa(s) pararam antes deste passo</div>` : ''}<div class="ft22-b"><b>${rot}</b><div class="ft22-bar"><i style="width:${Math.max(pct, n ? 3 : 0)}%"></i></div><div><b>${n}</b> <small>${pct}%</small></div></div>`;
    }).join('');
    const rot = R.calcular(A.tenants, ST.uso, ST.marcas), pend = rot.filter((x) => x._passo && !x._feito);
    const linhas = rot.length ? rot.map((x) => {
      const u = x._uso, P = R.PASSOS[x._passo];
      const st = `<div class="ft22-st"><span class="${u && u.colab ? 's' : 'n'}">${I(u && u.colab ? IC.sim : IC.nao)}${u && u.colab ? u.colab + ' funcionário(s)' : 'sem funcionário'}</span><span class="${u && u.ponto ? 's' : 'n'}">${I(u && u.ponto ? IC.sim : IC.nao)}${u && u.ponto ? 'já bateu ponto' : 'sem ponto'}</span>${u ? '' : '<span class="n">uso ainda não medido</span>'}</div>`;
      const passo = P ? `<span class="ft22-pill ${x._feito ? 'ok' : 'warn'}">${esc(P.rot)}${x._feito ? ' · feito' : ''}</span><div class="ft22-msg">${esc(x._texto)}</div>` : '<span class="ft22-pill ok">Sem contato hoje</span>';
      const ac = P ? `${x._wa ? `<a class="btn sec sm" href="${x._wa}" target="_blank" rel="noopener">${I(IC.whats)} WhatsApp</a>` : ''}<button class="btn sec sm" data-ftc="${esc(x.id)}">${I(IC.copiar)} Copiar</button>${x._feito ? `<button class="btn sec sm" data-ftd="${esc(x.id)}" data-p="${x._passo}">Desfazer</button>` : `<button class="btn sm" data-ftm="${esc(x.id)}" data-p="${x._passo}">${I(IC.ok)} Já falei</button>`}` : '';
      return `<div class="ft22-r"><div><b>${esc(x.nome)}</b><div class="ft22-msg">Dia ${Math.min(x._dia, x._diasTeste)} de ${x._diasTeste}${x._dia > x._diasTeste ? ' · teste terminou' : ''}${x.telefone ? ' · ' + esc(x.telefone) : ''}</div></div>${st}<div>${passo}</div><div class="ft22-ac">${ac}</div></div>`;
    }).join('') : '<div class="empty" style="padding:18px 0">Nenhuma empresa em teste grátis agora.</div>';
    el.innerHTML = `<div class="ft22-top"><h2 style="margin:0">Funil do teste grátis</h2><span class="sp"></span>
        <select class="inp" id="ft-per" style="width:auto">${[[30, 'Últimos 30 dias'], [60, 'Últimos 60 dias'], [90, 'Últimos 90 dias'], [120, 'Últimos 120 dias']].map(([v, l]) => `<option value="${v}" ${ST.periodo === v ? 'selected' : ''}>${l}</option>`).join('')}</select>
        <button class="btn sec" id="ft-med">${ST.medindo ? 'Medindo…' : 'Medir agora'}</button></div>
      <section class="panel"><div class="ft22-f">${topo ? barras : '<div class="empty">Nenhuma empresa se cadastrou neste período.</div>'}</div>
        <p class="hint" style="margin:12px 0 0">Uso medido ${ST.medidoEm ? 'em ' + new Date(ST.medidoEm).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : 'agora'}. "Pagaram" conta as empresas que saíram do teste.</p></section>
      <section class="panel" style="margin-top:14px"><div class="ft22-top"><h3 style="margin:0">Roteiro de hoje</h3><span class="hint">${pend.length ? pend.length + ' contato(s) para fazer' : 'nenhum contato pendente'}</span></div>${linhas}</section>`;
    const sel = el.querySelector('#ft-per'); sel.onchange = () => { ST.periodo = Number(sel.value); tela(el, true); };
    el.querySelector('#ft-med').onclick = () => { medir(); tela(el, true); };
    el.querySelectorAll('[data-ftm]').forEach((b) => (b.onclick = () => marcar(b.dataset.ftm, b.dataset.p)));
    el.querySelectorAll('[data-ftd]').forEach((b) => (b.onclick = () => marcar(b.dataset.ftd, b.dataset.p, true)));
    el.querySelectorAll('[data-ftc]').forEach((b) => (b.onclick = async () => { const x = rot.find((r) => r.id === b.dataset.ftc); try { await navigator.clipboard.writeText(x._texto); toast('Mensagem copiada.'); } catch (e) { toast('Não foi possível copiar.', true); } }));
  }
  setTimeout(atualizarBadge, 4000);
})();
