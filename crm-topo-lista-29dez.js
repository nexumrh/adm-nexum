/* =====================================================================
   Topo da lista de conversas do CRM (29/12/2026, pedido da Wevellen:
   "ficou feio aqui").
   Só muda o visual do alto da coluna de conversas; nenhuma função sai.
   - Coluna não estoura mais a tela no celular (a faixa de sistemas
     empurrava a coluna para 990px e cortava abas e números).
   - Faixa Todos / WhatsApp / NEXUM RH / ...: botões mais compactos, rola
     para o lado com setas e esmaecido na borda quando tem mais; o sistema
     escolhido aparece sempre inteiro.
   - Busca com texto que cabe na largura (o texto completo fica na dica).
   - Saudação do alto encurta a data quando não cabe.
   - Números (abertos, sem resposta, maior espera, finalizados hoje)
     alinhados, "min" menor ao lado do número e "0 min" no lugar do traço
     quando ninguém está esperando.
   Voltar: tirar a linha <script src="crm-topo-lista-29dez.js"> do crm.html.
   ===================================================================== */
(function () {
  'use strict';
  const W = window, D = document;
  if (W.__crmTopo29 || typeof desenharLista !== 'function') return;
  W.__crmTopo29 = true;
  const q = (s, r) => (r || D).querySelector(s), qa = (s, r) => [...(r || D).querySelectorAll(s)];
  const eng = e => { try { self.__eng && self.__eng(e); } catch (x) { } };
  const fx = f => { try { f(); } catch (e) { eng(e); } };
  const SETA = d => `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d === 'e' ? 'M15 6l-6 6 6 6' : 'M9 6l6 6-6 6'}"/></svg>`;
  const BUSCA = [[0, 'Buscar nome, empresa, número ou mensagem'], [0, 'Buscar nome, empresa ou mensagem'], [0, 'Buscar cliente, número ou mensagem'], [0, 'Buscar cliente ou número'], [0, 'Buscar']];
  const MES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'], DSC = ['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'];
  let rolX = 0, sisAnt = null;

  /* ---------- faixa de sistemas: setas e esmaecido ---------- */
  function marcarFaixa(w) {
    const s = q('.ss23', w); if (!s) return;
    const max = s.scrollWidth - s.clientWidth;
    w.classList.toggle('tl29-e', s.scrollLeft > 2);
    w.classList.toggle('tl29-d', max - s.scrollLeft > 2);
  }
  function faixa(h) {
    const s = q(':scope > .ss23', h); if (!s) return null;
    const w = D.createElement('div'); w.className = 'tl29-fx';
    s.replaceWith(w); w.appendChild(s);
    w.insertAdjacentHTML('afterbegin', `<button type="button" class="tl29-sa tl29-se" tabindex="-1" aria-label="Ver os sistemas anteriores" title="Ver os anteriores">${SETA('e')}</button>`);
    w.insertAdjacentHTML('beforeend', `<button type="button" class="tl29-sa tl29-sd" tabindex="-1" aria-label="Ver mais sistemas" title="Ver mais">${SETA('d')}</button>`);
    const passo = d => s.scrollBy({ left: d * Math.max(120, s.clientWidth * .7), behavior: 'smooth' });
    q('.tl29-se', w).onclick = () => passo(-1); q('.tl29-sd', w).onclick = () => passo(1);
    s.addEventListener('scroll', () => { rolX = s.scrollLeft; marcarFaixa(w); }, { passive: true });
    s.addEventListener('wheel', e => { if (Math.abs(e.deltaY) > Math.abs(e.deltaX) && s.scrollWidth > s.clientWidth) { e.preventDefault(); s.scrollLeft += e.deltaY; } }, { passive: false });
    // volta onde estava; se trocou de sistema, mostra o escolhido inteiro
    const on = q('.ss23-b.on', s), sis = on ? on.dataset.ss23 : '';
    s.scrollLeft = rolX;
    if (on) for (let v = 0; v < 2; v++) {
      marcarFaixa(w); const ini = on.getBoundingClientRect().left - s.getBoundingClientRect().left + s.scrollLeft, fim = ini + on.offsetWidth, folga = 36;
      if (sis !== sisAnt && !v && ini <= s.clientWidth - on.offsetWidth - folga) s.scrollLeft = 0;
      if (ini - folga < s.scrollLeft) s.scrollLeft = Math.max(0, ini - folga);
      else if (fim + folga > s.scrollLeft + s.clientWidth) s.scrollLeft = fim + folga - s.clientWidth;
      rolX = s.scrollLeft;
    }
    marcarFaixa(w); sisAnt = sis;
    return w;
  }

  /* ---------- busca, saudação: conforme a largura ---------- */
  function ajustar() {
    const h = q('#lst .lst-h'); if (!h) return;
    const inp = q('#ls-q', h);
    if (inp && inp.offsetWidth) {
      const cs = getComputedStyle(inp), livre = inp.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) - 4;
      const cx = ajustar.cx || (ajustar.cx = D.createElement('canvas').getContext('2d')); cx.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
      const t = BUSCA.map(x => x[1]).find(x => cx.measureText(x).width <= livre) || BUSCA[BUSCA.length - 1][1];
      if (inp.placeholder !== t) inp.placeholder = t;
      inp.title = BUSCA[0][1]; inp.setAttribute('aria-label', BUSCA[0][1]);
    }
    const h2 = q('h2', h), nv = q('#ls-nova', h);
    if (h2 && nv) { nv.setAttribute('aria-label', 'Nova conversa no WhatsApp'); h2.classList.remove('tl29-nv'); if (h2.scrollWidth > h2.clientWidth + 1) h2.classList.add('tl29-nv'); }
    const k = q('.ap-kick', h);
    if (k) {
      if (!k.dataset.tl29) k.dataset.tl29 = k.textContent;
      const longo = k.dataset.tl29;
      const pintar = t => { if (k.lastChild && k.lastChild.nodeType === 3) k.lastChild.textContent = t; };
      pintar(longo); k.classList.remove('tl29-k');
      if (k.scrollWidth > k.clientWidth + 1) {
        const d = new Date(), m = longo.match(/^(.*?) · /);
        pintar(`${m ? m[1] : longo} · ${DSC[d.getDay()]}, ${d.getDate()} ${MES[d.getMonth()]}`);
        if (k.scrollWidth > k.clientWidth + 1) { pintar(m ? m[1] : longo); k.classList.add('tl29-k'); }
      }
    }
    const w = q('.tl29-fx', h); if (w) marcarFaixa(w);
  }

  /* ---------- números do topo ---------- */
  function numeros(h) {
    const mt = q(':scope > .mt', h); if (!mt) return;
    mt.classList.add('tl29-mt');
    qa(':scope > div > b', mt).forEach((b, x) => {
      let t = b.textContent.trim();
      if (x === 2 && /^[—–-]$/.test(t)) { t = '0 min'; b.classList.add('tl29-z'); }
      const m = t.match(/^(\d+)\s*(min|h|d)$/) || t.match(/^(\d+)(h)(\d{2})$/);
      if (m && m[3]) b.innerHTML = `${m[1]}<small class="tl29-h">h</small>${m[3]}`;
      else if (m) b.innerHTML = `${m[1]}<small>${m[2]}</small>`;
      else if (t !== b.textContent.trim()) b.textContent = t;
    });
  }

  function arrumar() {
    const h = q('#lst .lst-h'); if (!h) return;
    h.classList.add('tl29');
    faixa(h); numeros(h); ajustar();
  }
  const _dl = desenharLista;
  desenharLista = function () { const r = _dl.apply(this, arguments); fx(arrumar); return r; };
  if (W.ResizeObserver) fx(() => { let t; new ResizeObserver(() => { clearTimeout(t); t = setTimeout(() => fx(ajustar), 60); }).observe(D.documentElement); });
  W.addEventListener('resize', () => fx(ajustar));

  const st = D.createElement('style'); st.id = 'tl29-css';
  st.textContent = `
.lst{min-width:0}#lst .lst-h.tl29{min-width:0;container-type:inline-size;container-name:tl29}
#lst .lst-h.tl29 h2{min-width:0}
#lst .lst-h.tl29 .ap-kick{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#lst .lst-h.tl29 .ap-kick i{display:inline-block;vertical-align:middle;margin:-2px 7px 0 0}
#lst .lst-h.tl29 .busca .inp{text-overflow:ellipsis}
#lst .lst-h.tl29 h2.tl29-nv #ls-nova{font-size:0;gap:0;padding-left:0;padding-right:0;width:40px;justify-content:center}
#lst .lst-h.tl29 h2.tl29-nv #ls-nova svg{margin:0}
.tl29-fx{display:flex;align-items:center;gap:4px;margin:10px 0 2px;min-width:0}
.tl29-fx>.ss23{flex:1;min-width:0;margin:0;padding:2px 1px 3px;scroll-behavior:auto}
.tl29-fx.tl29-d>.ss23{-webkit-mask-image:linear-gradient(to right,#000 calc(100% - 28px),transparent);mask-image:linear-gradient(to right,#000 calc(100% - 28px),transparent)}
.tl29-fx.tl29-e>.ss23{-webkit-mask-image:linear-gradient(to left,#000 calc(100% - 28px),transparent);mask-image:linear-gradient(to left,#000 calc(100% - 28px),transparent)}
.tl29-fx.tl29-e.tl29-d>.ss23{-webkit-mask-image:linear-gradient(to right,transparent,#000 28px,#000 calc(100% - 28px),transparent);mask-image:linear-gradient(to right,transparent,#000 28px,#000 calc(100% - 28px),transparent)}
.tl29-sa{flex:none;width:26px;height:26px;border-radius:50%;border:1px solid var(--line);background:var(--card);color:var(--txt);display:none;place-items:center;padding:0;cursor:pointer}
.tl29-sa:hover{color:var(--pri);border-color:var(--pri)}
.tl29-fx.tl29-e .tl29-se,.tl29-fx.tl29-d .tl29-sd{display:grid}
#lst .tl29-fx .ss23-b{padding:4px 9px 4px 5px;gap:5px;font-size:12.5px}
#lst .tl29-fx .ss23-b .ss23-i{width:20px;height:20px}
#lst .tl29-fx .ss23-b .ss23-i svg{width:12px;height:12px}
#lst .tl29-fx .ss23-r{width:30px;height:30px}
#lst .mt.tl29-mt{gap:6px;align-items:stretch}
#lst .mt.tl29-mt>div{display:flex;flex-direction:column;justify-content:flex-start;gap:3px;min-width:0;padding:8px 9px}
#lst .mt.tl29-mt b{font-size:18px;line-height:1.1;white-space:nowrap;font-variant-numeric:tabular-nums}
#lst .mt.tl29-mt b small{font-size:11px;font-weight:600;margin-left:2px;color:var(--mut)}
#lst .mt.tl29-mt b small.tl29-h{margin:0 1px;font-size:13px}
#lst .mt.tl29-mt b.tl29-z{color:var(--mut)!important}
#lst .mt.tl29-mt span{font-size:11px;line-height:1.2;min-height:2.4em;overflow-wrap:anywhere}
@container tl29 (max-width:380px){
  #lst .mt.tl29-mt{gap:5px}
  #lst .mt.tl29-mt>div{padding:7px 7px}
  #lst .mt.tl29-mt b{font-size:16px}
  #lst .mt.tl29-mt span{font-size:10.5px}
  #lst .lst-h.tl29 .tabs button{font-size:12px;padding:6px 2px}
}
@container tl29 (max-width:300px){
  #lst .mt.tl29-mt{grid-template-columns:repeat(2,1fr)}
  #lst .mt.tl29-mt span{min-height:0}
}
`;
  D.head.appendChild(st);
  fx(arrumar);
})();
