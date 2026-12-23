/* =====================================================================
   CRM: dois consertos (23/12/2026, pedido da Wevellen).
   1. "Atribuídos a mim": mostrava a lista vazia quando havia uma fila, um
      canal ou a aba Finalizados escolhidos (o filtro somava tudo). Agora,
      ao ligar, mostra todas as filas e canais abertos atribuídos a você;
      ao desligar, volta a fila e o canal que estavam. Também compara o
      e-mail sem diferença de maiúsculas, e a lista mostra o filtro ligado.
   2. Menu: ao clicar num item lá embaixo, o menu voltava para o topo
      (ele é redesenhado). Agora fica parado onde você clicou.
   Voltar: tirar a linha <script src="crm-consertos-23dez.js"> do crm.html.
   ===================================================================== */
(function () {
  'use strict';
  const W = window, D = document;
  if (typeof C === 'undefined' || typeof desenharNav !== 'function' || W.__crmCons23) return;
  W.__crmCons23 = true;
  const eng = e => { try { self.__eng && self.__eng(e); } catch (x) { } };
  const low = s => String(s || '').trim().toLowerCase();
  const meu = i => { const e = low(C.user && C.user.email); return !!e && (low(i.atendenteEmail) === e || (!i.atendenteEmail && i.atendente && i.atendente === C.nome)); };

  /* 1. filtro Atribuídos a mim */
  if (typeof filtrar === 'function') {
    const _f = filtrar;
    filtrar = function (l, semEtapa) {
      if (!C.f || !C.f.meus) return _f.apply(this, arguments);
      const m = C.f.meus; C.f.meus = false;
      try { return _f.call(this, l, semEtapa).filter(meu); } finally { C.f.meus = m; }
    };
  }
  let antes = null;
  function alternarMeus() {
    const on = !C.f.meus;
    if (on) { antes = { fila: C.f.fila, canal: C.f.canal, etapa: C.f.etapa }; C.f.meus = true; C.f.fila = 'todas'; C.f.canal = 'todos'; if (C.f.etapa === 'fim') C.f.etapa = 'abertos'; C.f.q = ''; }
    else { C.f.meus = false; if (antes) { C.f.fila = antes.fila; C.f.canal = antes.canal; C.f.etapa = antes.etapa; } antes = null; }
    try { salvarF(); } catch (e) { eng(e); }
    const n = D.querySelector('#nav'); if (n) n.classList.remove('aberto');
    desenhar();
    let k = 0; try { k = filtrar(itens()).length; } catch (e) { eng(e); }
    toast(on ? (k ? `Mostrando ${k} atendimento${k === 1 ? '' : 's'} atribuído${k === 1 ? '' : 's'} a você.` : 'Nenhum atendimento aberto atribuído a você agora.') : 'Mostrando todos os atendimentos.');
  }
  W.crmAlternarMeus = alternarMeus;

  /* 2. menu parado onde foi clicado */
  let navSc = 0;
  function navDepois() {
    const el = D.querySelector('#nav'); if (!el || el.closest('#cl-win')) return;
    if (!el.__sc23) { el.__sc23 = 1; el.addEventListener('scroll', () => { navSc = el.scrollTop; }, { passive: true });
      el.addEventListener('pointerdown', () => { navSc = el.scrollTop; }, true); }
    if (navSc) el.scrollTop = navSc;
    const b = D.querySelector('#nv-meus', el);
    if (b && !b.__m23) { b.__m23 = 1; b.onclick = alternarMeus; b.title = C.f.meus ? 'Mostrar todos os atendimentos' : 'Mostrar só os atendimentos atribuídos a você'; }
  }
  { const _dn = desenharNav; desenharNav = function () { const el = D.querySelector('#nav'); if (el && !el.closest('#cl-win') && el.__sc23) navSc = el.scrollTop; const r = _dn.apply(this, arguments); try { navDepois(); } catch (e) { eng(e); } return r; }; }

  /* faixa na lista quando o filtro está ligado */
  if (typeof desenharLista === 'function') {
    const _dl = desenharLista;
    desenharLista = function () {
      const r = _dl.apply(this, arguments);
      try {
        const h = D.querySelector('#lst .lst-h'); if (h && C.f.meus && !D.querySelector('#cs-meus', h)) {
          const tabs = D.querySelector('.tabs', h) || D.querySelector('h2', h);
          tabs.insertAdjacentHTML('afterend', `<div id="cs-meus" style="display:flex;align-items:center;gap:8px;margin:8px 0 0;padding:7px 10px;border-radius:10px;background:var(--pri-s);color:var(--pri);font-size:12.5px;font-weight:600"><span style="flex:1">Mostrando só os atribuídos a você</span><button type="button" style="border:0;background:none;color:var(--pri);font:700 12.5px var(--f);text-decoration:underline;cursor:pointer">Ver todos</button></div>`);
          D.querySelector('#cs-meus button', h).onclick = alternarMeus;
        }
      } catch (e) { eng(e); }
      return r;
    };
  }
  try { if (D.querySelector('#nav')) desenharNav(); } catch (e) { eng(e); }
})();
