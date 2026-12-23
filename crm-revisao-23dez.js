/* =====================================================================
   CRM: consertos da revisão completa de 23/12/2026
   1. Filtros que estavam escondidos: o alto da lista mostra cada filtro
      ligado (fila, canal, só os meus, clientes em risco, responsável,
      fora do prazo, próxima ação atrasada), com um X para tirar e
      "Limpar filtros". Foi o que escondeu o chamado do NEXUM RH hoje.
   2. Transferir um chat do suporte (NEXUM RH ou Recrutamento) para outra
      fila (Vendas, Financeiro...) gravava, mas a conversa continuava na
      fila antiga. Agora ela aparece na fila escolhida.
   3. Menu sem repetição: sai o grupo CANAIS (o grupo de sistemas, logo
      abaixo da Caixa de entrada, já separa WhatsApp, NEXUM RH,
      Recrutamento, NEXUM PAY e Site), sai o item repetido "Atendimento
      Nexum Pay" e sai "Comissões", que só abria um aviso (fica no NEX dono).
      Tudo continua em "Todas as funções".
   4. Celular: os botões do campo de mensagem ficam numa linha que rola
      para o lado, e a conversa ganha espaço.
   Voltar: tirar a linha <script> deste arquivo do crm.html.
   ===================================================================== */
(function () {
  'use strict';
  if (typeof desenharLista !== 'function' || window.__crmRev23) return;
  window.__crmRev23 = true;
  const D = document, W = window;
  const eng = e => { try { self.__eng && __eng(e); } catch (x) { } };
  const fx = f => { try { return f(); } catch (e) { eng(e); } };
  const $q = (s, r) => (r || D).querySelector(s), $$q = (s, r) => [...(r || D).querySelectorAll(s)];
  const e2 = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const X = '<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';
  const FIL = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 5h18l-7 8v6l-4-2v-4z"/></svg>';
  const salvar = () => fx(() => salvarF());

  /* 2. chat do suporte transferido para outra fila */
  if (typeof itemSup === 'function') {
    const _i = itemSup;
    itemSup = function (x) { const r = _i.apply(this, arguments); try { const f = x && x.filaCrm; if (f && typeof FILAS !== 'undefined' && FILAS[f]) r.fila = f; } catch (e) { eng(e); } return r; };
  }

  /* 1. filtros ligados, à vista no alto da lista */
  function ativos() {
    const f = C.f, l = [];
    const nomeFila = k => k === 'triagem' ? 'Triagem' : (typeof FILAS !== 'undefined' && FILAS[k] ? FILAS[k].nome : k);
    const nomeCanal = { wa: 'WhatsApp', sistema: 'Chat do sistema', lead: 'Lead do site', npay: 'NEXUM PAY' };
    if (f.fila && f.fila !== 'todas') l.push(['fila', 'Fila: ' + nomeFila(f.fila)]);
    if (f.canal && f.canal !== 'todos') l.push(['canal', 'Canal: ' + (nomeCanal[f.canal] || f.canal)]);
    if (f.meus) l.push(['meus', 'Só os meus']);
    if (f.risco) l.push(['risco', 'Clientes em risco']);
    if (f.at) { let n = f.at === '-' ? 'Sem responsável' : f.at; fx(() => { if (f.at !== '-' && typeof membros === 'function') { const m = membros().find(x => x.email === f.at); if (m) n = 'Responsável: ' + m.nome; } }); l.push(['at', n]); }
    if (f.sla) l.push(['sla', 'Fora do prazo']);
    if (f.pa) l.push(['pa', 'Próxima ação atrasada']);
    return l;
  }
  function tirar(k) {
    const f = C.f;
    if (k === 'tudo') { Object.assign(f, { fila: 'todas', canal: 'todos', meus: false, risco: false, at: '', sla: false, pa: false }); }
    else if (k === 'fila') f.fila = 'todas'; else if (k === 'canal') f.canal = 'todos'; else if (k === 'at') f.at = ''; else f[k] = false;
    salvar(); fx(() => desenharNav()); desenhar();
  }
  const _l = desenharLista;
  desenharLista = function () {
    const r = _l.apply(this, arguments);
    fx(() => {
      const h = $q('#lst .lst-h'); if (!h || $q('.rv23-f', h)) return;
      const l = ativos(); if (!l.length) return;
      const box = D.createElement('div'); box.className = 'rv23-f'; box.setAttribute('role', 'group'); box.setAttribute('aria-label', 'Filtros ligados');
      box.innerHTML = `<span class="rv23-fl">${FIL}Filtrando por</span>${l.map(([k, n]) => `<span class="rv23-c">${e2(n)}<button type="button" data-rv23="${k}" aria-label="Tirar o filtro ${e2(n)}" title="Tirar este filtro">${X}</button></span>`).join('')}${l.length > 1 ? '<button type="button" class="rv23-lp" data-rv23="tudo">Limpar filtros</button>' : ''}`;
      const ref = $q('.ss23', h) || $q('.busca', h); if (ref) ref.insertAdjacentElement('afterend', box); else h.appendChild(box);
      $$q('[data-rv23]', box).forEach(b => b.onclick = () => tirar(b.dataset.rv23));
    });
    return r;
  };

  /* 3. menu sem itens repetidos ou sem saída */
  const _nv = desenharNav;
  desenharNav = function () {
    const r = _nv.apply(this, arguments);
    fx(() => {
      const nav = $q('#nav'); if (!nav) return;
      const com = $q('#nv-com', nav); if (com) com.remove();
      if ($q('.ss23-nav [data-ss23n="pay"]', nav)) { const np = $q('[data-vw="npay"]', nav); if (np) np.remove(); }
      if ($q('.ss23-nav', nav)) {
        const cs = $$q('[data-canal]', nav); if (cs.length) { const h = cs[0].previousElementSibling; if (h && h.tagName === 'H6') h.remove(); cs.forEach(b => b.remove()); }
      }
    });
    return r;
  };

  /* 4. filtros que vêm de outras telas (Clientes em risco, Fora do prazo, Próxima ação atrasada) não ficam guardados:
        valem só enquanto a pessoa está nesta tela; ao trocar de tela ou abrir o CRM de novo, a lista volta a mostrar tudo */
  const SOLTOS = { risco: false, sla: false, pa: false };
  const soltar = () => { if (C.f.risco || C.f.sla || C.f.pa) { Object.assign(C.f, SOLTOS); fx(() => salvarF()); return true; } return false; };
  soltar();
  if (typeof W.crmIr === 'function') {
    const _ir = W.crmIr;
    W.crmIr = function (v) { if (v !== C.view) soltar(); return _ir.apply(this, arguments); };
  }

  /* 5. números do topo (abertos, sem resposta, maior espera): contam todos os atendimentos do sistema escolhido,
        mesmo com um filtro ligado; quando o filtro esconde algum, aparece quantos estão na lista */
  if (typeof metricas === 'function') {
    const _mt = metricas;
    const EXTRAS = { fila: 'todas', canal: 'todos', q: '', meus: false, risco: false, at: '', sla: false, pa: false };
    metricas = function (l) {
      let tudo = null;
      fx(() => { const f = C.f, g = { ...f }; Object.assign(f, EXTRAS); try { tudo = filtrar(itens(), true); } finally { Object.assign(f, g); } });
      if (!Array.isArray(tudo) || tudo.length <= (l || []).length) return _mt.apply(this, arguments);
      const ab = x => x.filter(i => i.etapa !== 'fim').length, nl = ab(l || []), nt = ab(tudo);
      const h = _mt.call(this, tudo);
      return nl === nt ? h : h.replace(/<\/div>$/, `</div><p class="rv23-ml">${nl} de ${nt} abertos aparecem na lista por causa do filtro ligado.</p>`);
    };
  }

  const st = D.createElement('style'); st.id = 'rv23-css';
  st.textContent = `.rv23-f{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin:8px 0 2px;padding:7px 9px;border-radius:10px;background:var(--warn-s);border:1px solid color-mix(in srgb,var(--warn) 30%,transparent)}
.rv23-fl{display:inline-flex;align-items:center;gap:5px;font-size:12px;font-weight:600;color:var(--warn)}
.rv23-c{display:inline-flex;align-items:center;gap:4px;background:var(--card);border:1px solid var(--line);border-radius:999px;padding:2px 4px 2px 9px;font-size:12.5px;font-weight:600}
.rv23-c button{display:grid;place-items:center;width:20px;height:20px;border:0;border-radius:50%;background:none;color:var(--mut)}.rv23-c button:hover{background:var(--hover);color:var(--bad)}
.rv23-ml{margin:6px 2px 0;font-size:12px;color:var(--warn);font-weight:600}
.rv23-lp{margin-left:auto;border:0;background:none;color:var(--pri);font-size:12.5px;font-weight:600;padding:2px 4px}.rv23-lp:hover{text-decoration:underline}
@media (max-width:700px){#cp .cp-t{flex-wrap:nowrap!important;overflow-x:auto;scrollbar-width:none;padding-bottom:2px}#cp .cp-t::-webkit-scrollbar{display:none}#cp .cp-t>*{flex:none}}`;
  D.head.appendChild(st);
  fx(() => { if (typeof desenhar === 'function' && C.user) desenhar(); });
})();
