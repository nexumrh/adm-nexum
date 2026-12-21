/* =====================================================================
   Janela do chamado do Suporte: visual novo (21/12/2026).
   Só aparência: move os mesmos botões e campos para um layout de chat,
   sem trocar o que cada um faz nem os dados.
   Para voltar ao visual anterior: tire a linha <script src="suporte-visual-adm-21dez.js"> do index.html.
===================================================================== */
(function () {
  'use strict';
  if (typeof supChat !== 'function') return;
  const D = document;
  const ok = (f) => { try { return f(); } catch (e) { return undefined; } };
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const svg = (d, w) => `<svg viewBox="0 0 24 24" width="${w || 18}" height="${w || 18}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const IC = {
    resp: '<path d="M4 5h16v11H8l-4 4z"/><path d="M8 9h8M8 12h5"/>',
    link: '<path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1.2 1.2"/><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1.2-1.2"/>',
    base: '<path d="M4 5a2 2 0 0 1 2-2h12v18H6a2 2 0 0 1-2-2z"/><path d="M8 7h6M8 11h6"/>',
    clipe: '<path d="m21 11-8.6 8.6a5 5 0 0 1-7-7l8.6-8.6a3.3 3.3 0 0 1 4.7 4.7l-8.6 8.6a1.7 1.7 0 0 1-2.4-2.4l7.9-7.9"/>',
    mais: '<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>',
    enviar: '<path d="M4 12 20 4l-6 16-3-7z"/><path d="m11 13 9-9"/>',
    salvar: '<path d="M6 3h10l4 4v14H6z"/><path d="M9 3v5h6"/><path d="M9 21v-6h6v6"/>',
    video: '<rect x="3" y="6" width="13" height="12" rx="2"/><path d="m16 10 5-3v10l-5-3"/>',
    reuniao: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    ficha: '<circle cx="12" cy="8" r="3.5"/><path d="M5 20a7 7 0 0 1 14 0"/>',
    chat: '<path d="M4 5h16v11H8l-4 4z"/>',
    pessoa: '<circle cx="12" cy="8" r="3.5"/><path d="M5 20a7 7 0 0 1 14 0"/>',
    seta: '<path d="m6 9 6 6 6-6"/>',
    cartao: '<rect x="2.5" y="5" width="19" height="14" rx="2"/><path d="M2.5 10h19M6 15h4"/>'
  };
  const ORIGEM = (x) => x.origem === 'recrutamento' ? 'Recrutamento' : x.origem === 'pay' ? 'NEXUM PAY' : 'NEXUM RH';
  const ST_CLS = { bot: 'svx-s-bot', analise: 'svx-s-an', concluido: 'svx-s-ok', cancelado: 'svx-s-bad' };

  function arrumar(m, x) {
    const b = m.querySelector('.modal-b'); if (!b) return;
    m.classList.add('svx');
    /* a coluna da conversa (no modo equipe ela já existe) */
    let conv = b.querySelector(':scope > .eqx-conv') || b.querySelector(':scope > .svx-conv');
    if (!conv) { conv = D.createElement('div'); conv.className = 'svx-conv'; while (b.firstChild) conv.appendChild(b.firstChild); b.appendChild(conv); }
    conv.classList.add('svx-col');
    const ficha = b.querySelector(':scope > .eqx-ficha'); m.classList.toggle('svx-tem-ficha', !!ficha);

    /* cabeçalho: nome da empresa, protocolo, situação e ações */
    const h = m.querySelector('.modal-h'), h3 = h && h.querySelector('h3');
    if (h3 && !h3.querySelector('.svx-t1')) h3.innerHTML = `<span class="svx-t1">${esc(x.empresa || x.nome || 'Cliente')}</span><span class="svx-t2">Protocolo ${esc(x.protocolo)} · ${esc(ORIGEM(x))}</span>`;
    let acoes = h && h.querySelector('.svx-hd');
    if (h && !acoes) { acoes = D.createElement('div'); acoes.className = 'svx-hd'; const fx = h.querySelector('.x'); if (fx) h.insertBefore(acoes, fx); else h.appendChild(acoes); }
    const st = m.querySelector('#sc-st');
    if (st && acoes && !acoes.contains(st)) {
      const old = st.closest('.row'); const w = D.createElement('label'); w.className = 'svx-st'; w.title = 'Situação do chamado';
      w.innerHTML = `<span class="svx-vh">Situação</span><i class="svx-dot" aria-hidden="true"></i>`; w.appendChild(st); w.insertAdjacentHTML('beforeend', svg(IC.seta, 14));
      acoes.appendChild(w); if (old && !old.querySelector('select,input,button,textarea')) old.remove();
      st.addEventListener('change', () => corSt(m));
    }
    [['[data-xcol]', 'Chamar colega'], ['[data-xesc]', 'Escalar']].forEach(([s, t]) => { const bt = m.querySelector('.modal-b ' + s); if (bt && acoes) { bt.className = 'btn sec sm svx-hb'; bt.title = t; acoes.insertBefore(bt, acoes.querySelector('.svx-st')); } });
    if (ficha && acoes && !acoes.querySelector('.svx-ftg')) {
      const fb = D.createElement('button'); fb.type = 'button'; fb.className = 'btn sec sm svx-hb svx-ftg'; fb.setAttribute('aria-pressed', 'false');
      fb.innerHTML = svg(IC.ficha, 16) + '<span>Ficha</span>'; fb.title = 'Ver a ficha do cliente';
      fb.onclick = () => { const a = m.classList.toggle('svx-fopen'); fb.setAttribute('aria-pressed', String(a)); fb.innerHTML = svg(a ? IC.chat : IC.ficha, 16) + `<span>${a ? 'Conversa' : 'Ficha'}</span>`; fb.title = a ? 'Voltar para a conversa' : 'Ver a ficha do cliente'; };
      acoes.appendChild(fb);
    }
    corSt(m);

    /* faixa de cima: quem abriu, atendente, assunto e aviso de escalado */
    let info = conv.querySelector(':scope > .svx-info');
    if (!info) { info = D.createElement('div'); info.className = 'svx-info'; conv.prepend(info); }
    const who = conv.querySelector('p.hint:not(.svx-who)');
    if (who && !info.contains(who)) { who.classList.add('svx-who'); who.insertAdjacentHTML('afterbegin', `<span class="svx-av" aria-hidden="true">${svg(IC.pessoa, 14)}</span>`); info.prepend(who); }
    const etq = conv.querySelector('.eqx-etq'); if (etq && !info.contains(etq)) info.appendChild(etq);
    const escl = conv.querySelector('.eqx-escl'); if (escl && !info.contains(escl)) info.appendChild(escl);
    conv.querySelectorAll('.eqx-sdest').forEach((d) => { d.querySelectorAll('.eqx-xa').forEach((a) => { if (!a.querySelector('button')) a.remove(); }); if (!d.children.length) d.remove(); });

    /* conversa */
    const cc = conv.querySelector('#sc-c');
    let chat = conv.querySelector(':scope > .svx-chat');
    if (cc && !chat) { chat = D.createElement('div'); chat.className = 'svx-chat'; info.after(chat); }
    if (cc) tirarEmojis(cc);
    if (cc && chat) { const ct = conv.querySelector('#ct64-b'); if (ct && ct.parentNode !== chat) chat.appendChild(ct); if (cc.parentNode !== chat) chat.appendChild(cc); else if (ct && ct.nextElementSibling !== cc) chat.appendChild(cc); }

    /* caixa de resposta: campo, barra de ferramentas e Enviar */
    const ta = conv.querySelector('#sc-t'), env = conv.querySelector('#sc-env'); if (!ta || !env) return;
    let comp = conv.querySelector(':scope > .svx-comp');
    if (!comp) {
      comp = D.createElement('div'); comp.className = 'svx-comp';
      comp.innerHTML = '<div class="svx-box"></div><div class="svx-bar row"><div class="svx-tools"></div><div class="svx-send"></div></div>';
      conv.appendChild(comp);
    }
    const box = comp.querySelector('.svx-box'), tools = comp.querySelector('.svx-tools'), send = comp.querySelector('.svx-send');
    const kbp = conv.querySelector('.eqx-kbp'); if (kbp && kbp.parentNode !== comp) comp.insertBefore(kbp, box);
    const rowTa = ta.parentNode !== box ? ta.closest('.row') : null;
    if (ta.parentNode !== box) { ta.rows = 3; box.appendChild(ta); }
    if (env.parentNode !== send) { env.classList.add('svx-env'); if (!env.querySelector('svg')) env.insertAdjacentHTML('beforeend', svg(IC.enviar, 16)); send.appendChild(env); }
    const fi = conv.querySelector('#sc-file'); if (fi && fi.parentNode !== comp) comp.appendChild(fi);
    /* menus de respostas e links, com ícone */
    [['#sc-rsel', IC.resp, 'Respostas prontas'], ['#sc-lsel', IC.link, 'Inserir link']].forEach(([s, ic, t]) => {
      const sel = conv.querySelector(s); if (!sel || sel.closest('.svx-sel')) return;
      const w = D.createElement('span'); w.className = 'svx-sel'; w.title = t; w.innerHTML = svg(ic, 16); sel.parentNode.insertBefore(w, sel); w.appendChild(sel); w.insertAdjacentHTML('beforeend', `<span class="svx-sel-t" aria-hidden="true">${t}</span>` + svg(IC.seta, 13));
    });
    const rp = conv.querySelector('#sc-rp');
    if (rp && rp.parentNode !== tools) { rp.classList.add('svx-rp'); rp.removeAttribute('style'); tools.prepend(rp); }
    const kbb = conv.querySelector('.eqx-kbb'); if (kbb && kbb.parentNode !== tools) { kbb.className = 'btn sec sm svx-tb eqx-kbb'; kbb.innerHTML = svg(IC.base, 16) + '<span>Base</span>'; kbb.title = 'Base de respostas'; kbb.setAttribute('aria-label', 'Base de respostas'); tools.appendChild(kbb); }
    const anx = conv.querySelector('#sc-anx');
    if (anx) { if (anx.parentNode !== tools) { anx.className = 'btn sec sm svx-tb svx-ic'; tools.appendChild(anx); } if (!anx.querySelector('svg') && anx.textContent.trim() !== '…') anx.innerHTML = svg(IC.clipe, 17); }
    const pag = conv.querySelector('#sc-pag');
    if (pag) { if (pag.parentNode !== tools) { pag.className = 'btn sec sm svx-tb svx-ic'; tools.appendChild(pag); } if (!pag.querySelector('svg')) pag.innerHTML = svg(IC.cartao, 17); }
    /* menu Mais: salvar resposta, aulas e convite */
    let mais = tools.querySelector('.svx-mais');
    if (!mais) {
      mais = D.createElement('details'); mais.className = 'svx-mais';
      mais.innerHTML = `<summary class="btn sec sm svx-tb svx-ic" title="Mais opções" aria-label="Mais opções">${svg(IC.mais, 17)}</summary><div class="svx-menu" role="menu"></div>`;
      tools.appendChild(mais);
      D.addEventListener('click', (e) => { if (mais.open && !mais.contains(e.target)) mais.open = false; });
      mais.querySelector('.svx-menu').addEventListener('click', (e) => { if (e.target.closest('button')) setTimeout(() => { mais.open = false; }, 0); });
    }
    const menu = mais.querySelector('.svx-menu');
    [['#sc-rps', IC.salvar, 'Salvar como resposta pronta'], ['#sc-aula', IC.video, 'Aulas em vídeo'], ['#sc-reun', IC.reuniao, 'Convite da reunião ao vivo']].forEach(([s, ic, t]) => {
      const bt = conv.querySelector(s + ':not(.svx-mi)') || conv.querySelector(s); if (!bt || bt.parentNode === menu) return;
      menu.querySelectorAll(s).forEach((v) => v.remove());
      const velho = bt.parentNode; bt.className = 'svx-mi'; bt.removeAttribute('style'); bt.setAttribute('role', 'menuitem'); bt.innerHTML = svg(ic, 16) + `<span>${t}</span>`; menu.appendChild(bt);
      if (velho && velho !== conv && velho.id !== 'sc-rp' && !velho.children.length) velho.remove();
    });
    mais.hidden = !menu.children.length;
    if (tools.lastElementChild !== mais) tools.appendChild(mais);
        if (rowTa && rowTa !== comp && !rowTa.querySelector('select,input,button,textarea')) rowTa.remove();
    conv.querySelectorAll(':scope > .row').forEach((r) => { if (!r.querySelector('select,input,button,textarea')) r.remove(); });

    /* ficha do cliente */
    if (ficha && !ficha.classList.contains('svx-ficha')) {
      ficha.classList.add('svx-ficha');
      const ul = ficha.querySelector('.eqx-fch'); if (ul && !ul.previousElementSibling?.classList.contains('svx-fh')) ul.insertAdjacentHTML('beforebegin', '<div class="svx-fh">Outros chamados em aberto</div>');
    }
    if (ficha) { const ul = ficha.querySelector('.eqx-fch'), fh = ficha.querySelector('.svx-fh'); if (fh) fh.hidden = !(ul && ul.children.length); }
  }
  /* emojis das mensagens automáticas e antigas não aparecem na conversa (só na tela; o texto guardado não muda) */
  const EMO = /[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{FE0F}\u{200D}]/u, EMOg = new RegExp(EMO.source, 'gu');
  function tirarEmojis(c) {
    const w = D.createTreeWalker(c, NodeFilter.SHOW_TEXT); const l = []; while (w.nextNode()) if (EMO.test(w.currentNode.nodeValue)) l.push(w.currentNode);
    l.forEach((n) => { n.nodeValue = n.nodeValue.replace(EMOg, '').replace(/[ \t]{2,}/g, ' ').replace(/^ +| +$/gm, ''); });
  }
  function corSt(m) {
    const st = m.querySelector('#sc-st'), w = st && st.closest('.svx-st'); if (!w) return;
    Object.values(ST_CLS).forEach((c) => w.classList.remove(c)); w.classList.add(ST_CLS[st.value] || 'svx-s-bot');
  }

  const _sv = supChat;
  supChat = function (prot) {
    const r = _sv.apply(this, arguments);
    try {
      const m = D.querySelector('#modal-root .modal'), x = ((typeof A !== 'undefined' && A.sup) || []).find((y) => y.protocolo === prot);
      if (!m || !x || !m.querySelector('#sc-t')) return r;
      arrumar(m, x);
      const ant = A.supAberto; if (ant && !ant.__svx) { const f = function () { ant.apply(this, arguments); ok(() => corSt(m)); }; f.__svx = 1; A.supAberto = f; }
      /* partes que outros trechos acrescentam depois (aulas, convite, cobrança contestada, anexo) */
      let pend = false; const mo = new MutationObserver(() => {
        if (!m.isConnected) return mo.disconnect(); if (pend) return; pend = true;
        requestAnimationFrame(() => { pend = false; mo.disconnect(); ok(() => arrumar(m, (A.sup || []).find((y) => y.protocolo === prot) || x)); if (m.isConnected) mo.observe(m, { childList: true, subtree: true, characterData: true }); });
      });
      mo.observe(m, { childList: true, subtree: true, characterData: true });
      setTimeout(() => { const c = m.querySelector('#sc-c'); if (c) c.scrollTop = c.scrollHeight; }, 260);
    } catch (e) { console.warn(e); }
    return r;
  };

  const css = D.createElement('style'); css.id = 'svx-css';
  css.textContent = `
#modal-root .modal.svx{--svx-ficha:300px}
body.eqx #modal-root .ov.eqx-dw .modal.eqx-chat.svx{--w:1060px}
#modal-root .modal.svx:not(.eqx-chat){max-width:1000px;height:min(860px,calc(100dvh - 48px));display:flex;flex-direction:column}
#modal-root .modal.svx .modal-h{display:flex;align-items:center;gap:12px;padding:14px 18px 14px 22px;border-bottom:1px solid var(--line)}
#modal-root .modal.svx .modal-h h3{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px;margin:0}
.svx .svx-t1{font-size:18px;font-weight:700;letter-spacing:-.01em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-transform:none}
.svx .svx-t2{font-size:12.5px;font-weight:500;color:var(--mut);letter-spacing:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.svx .svx-hd{display:flex;align-items:center;gap:8px;flex:none}
.svx .svx-hb{display:inline-flex;align-items:center;gap:6px;min-height:36px;padding:6px 12px;border-radius:10px;font-size:13px;white-space:nowrap}
.svx .svx-hb svg{flex:none}.svx .svx-ftg{display:none}
.svx .svx-st{position:relative;display:inline-flex;align-items:center;min-height:36px;border-radius:99px;border:1px solid var(--line);background:var(--card);cursor:pointer;--sc:#64748B}
.svx .svx-st select{all:unset;cursor:pointer;padding:7px 30px 7px 28px;font:600 13px var(--f,inherit);color:var(--txt);border-radius:99px}
.svx .svx-st select:focus-visible{outline:2px solid var(--pri,#1F5FE8);outline-offset:2px}
.svx .svx-st select option{color:#0F172A;background:#fff}
.svx .svx-st .svx-dot{position:absolute;left:12px;top:50%;width:8px;height:8px;margin-top:-4px;border-radius:50%;background:var(--sc);pointer-events:none}
.svx .svx-st>svg{position:absolute;right:10px;top:50%;margin-top:-7px;color:var(--mut);pointer-events:none}
.svx .svx-st.svx-s-an{--sc:#D97706;background:color-mix(in srgb,#D97706 10%,var(--card));border-color:color-mix(in srgb,#D97706 35%,var(--line))}
.svx .svx-st.svx-s-ok{--sc:#16A34A;background:color-mix(in srgb,#16A34A 10%,var(--card));border-color:color-mix(in srgb,#16A34A 35%,var(--line))}
.svx .svx-st.svx-s-bad{--sc:#DC2626;background:color-mix(in srgb,#DC2626 9%,var(--card));border-color:color-mix(in srgb,#DC2626 35%,var(--line))}
.svx .svx-st.svx-s-bot{--sc:#6366F1;background:color-mix(in srgb,#6366F1 9%,var(--card));border-color:color-mix(in srgb,#6366F1 30%,var(--line))}
.svx-vh{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
/* corpo: conversa e ficha */
#modal-root .modal.svx .modal-b{padding:0!important;display:grid!important;grid-template-columns:minmax(0,1fr);gap:0;overflow:hidden!important;flex:1 1 auto;min-height:0}
#modal-root .modal.svx.svx-tem-ficha .modal-b{grid-template-columns:minmax(0,1fr) var(--svx-ficha)!important}
#modal-root .modal.svx .svx-col{display:flex!important;flex-direction:column;min-width:0;min-height:0;padding:0!important;overflow:hidden!important}
.svx .svx-info{display:flex;flex-direction:column;gap:8px;padding:12px 20px;border-bottom:1px solid var(--line);background:var(--card)}
.svx .svx-info:empty{display:none}
.svx .svx-who{display:flex;align-items:center;flex-wrap:wrap;gap:4px 6px;margin:0!important;font-size:13px;color:var(--mut);line-height:1.5}
.svx .svx-who b{color:var(--txt)}
.svx .svx-av{display:inline-grid;place-items:center;width:22px;height:22px;border-radius:50%;background:var(--soft);color:var(--mut);flex:none}
.svx .svx-info .eqx-etq{margin:0!important;padding:0!important;border:0!important;gap:6px}
.svx .svx-info .eqx-etb{min-height:28px;padding:3px 11px;font-size:12.5px}
.svx .svx-info .eqx-escl{margin:0}
.svx .svx-chat{flex:1 1 auto;min-height:0;display:flex;flex-direction:column;background:var(--soft)}
.svx .svx-chat #ct64-b{margin:12px 20px 0!important}
#modal-root .modal.svx #sc-c{flex:1 1 auto!important;height:auto!important;min-height:160px!important;overflow-y:auto;overflow-x:hidden;background:transparent!important;border-radius:0!important;padding:14px 20px!important;scroll-behavior:smooth}
#modal-root .modal.svx #sc-c>div{margin:10px 0!important}
#modal-root .modal.svx #sc-c>div>div{max-width:min(78%,560px)!important;padding:10px 14px!important;border-radius:16px!important;font-size:14px!important;line-height:1.5!important;overflow-wrap:anywhere;box-shadow:0 1px 2px rgba(15,23,42,.06)}
#modal-root .modal.svx #sc-c>div>div>b:first-child{display:block;font-size:11.5px!important;font-weight:600;opacity:.75;margin-bottom:3px;letter-spacing:.01em}
#modal-root .modal.svx #sc-c>div>div[style*="#1F5FE8"]{background:var(--pri,#1F5FE8)!important;color:#fff!important;border-bottom-right-radius:6px!important}
#modal-root .modal.svx #sc-c>div>div[style*="#E4EDFF"]{background:var(--card)!important;color:var(--txt)!important;border:1px solid var(--line);border-bottom-left-radius:6px!important}
#modal-root .modal.svx #sc-c>div>div[style*="#EEF0F4"]{background:color-mix(in srgb,#6366F1 8%,var(--card))!important;color:var(--txt)!important;border:1px solid color-mix(in srgb,#6366F1 18%,var(--line));border-bottom-left-radius:6px!important}
#modal-root .modal.svx #sc-c .sc-pg .pill{background:var(--card)!important}
/* caixa de resposta */
.svx .svx-comp{flex:none;padding:12px 16px 14px;border-top:1px solid var(--line);background:var(--card)}
.svx .svx-comp .eqx-kbp{margin:0 0 10px}
.svx .svx-box{border:1px solid var(--line);border-radius:14px;background:var(--card);transition:border-color .15s,box-shadow .15s}
.svx .svx-box:focus-within{border-color:var(--pri,#1F5FE8);box-shadow:0 0 0 3px color-mix(in srgb,var(--pri,#1F5FE8) 16%,transparent)}
#modal-root .modal.svx #sc-t{display:block;width:100%;border:0!important;outline:0!important;box-shadow:none!important;background:transparent!important;resize:none;min-height:64px;max-height:200px;padding:11px 14px;font-size:14px;line-height:1.5}
.svx .svx-bar{display:flex;align-items:center;gap:8px;margin-top:10px}
.svx .svx-tools{flex:1;min-width:0;display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.svx .svx-send{flex:none}
.svx .svx-tb{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:36px;padding:6px 11px;border-radius:10px;font-size:13px;white-space:nowrap;margin:0}
.svx .svx-tb.svx-ic{width:36px;padding:0}
.svx .svx-env{display:inline-flex;align-items:center;gap:8px;min-height:38px;padding:8px 18px;border-radius:10px;font-weight:600}
.svx .svx-sel{position:relative;display:inline-flex;align-items:center;min-height:36px;border:1px solid var(--line);border-radius:10px;background:var(--card);color:var(--txt);max-width:220px}
.svx .svx-sel:hover{border-color:var(--pri,#1F5FE8)}
.svx .svx-sel>svg:first-child{position:absolute;left:10px;color:var(--mut);pointer-events:none}
.svx .svx-sel>svg:last-child{position:absolute;right:9px;color:var(--mut);pointer-events:none}
.svx .svx-sel select{all:unset;box-sizing:border-box;display:block;height:34px;line-height:20px;cursor:pointer;width:100%!important;max-width:none!important;padding:7px 28px 7px 34px;font:600 13px var(--f,inherit);color:transparent;min-height:34px}
.svx .svx-sel select:focus-visible{outline:2px solid var(--pri,#1F5FE8);outline-offset:2px;border-radius:10px}
.svx .svx-sel select option,.svx .svx-sel select optgroup{color:#0F172A;background:#fff}
.svx .svx-sel-t{position:absolute;left:34px;right:26px;font:600 13px var(--f,inherit);color:var(--txt);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;pointer-events:none}
.svx .svx-sel{width:170px}
.svx #sc-rp.svx-rp{display:contents!important}
.svx .svx-mais{position:relative}
.svx .svx-mais>summary{list-style:none;cursor:pointer}.svx .svx-mais>summary::-webkit-details-marker{display:none}
.svx .svx-menu{position:absolute;bottom:calc(100% + 8px);right:0;z-index:5;min-width:250px;padding:6px;border:1px solid var(--line);border-radius:12px;background:var(--card);box-shadow:0 12px 32px rgba(15,23,42,.18)}
.svx .svx-mi{all:unset;box-sizing:border-box;display:flex;align-items:center;gap:10px;width:100%;padding:9px 10px;border-radius:8px;cursor:pointer;font:500 13.5px var(--f,inherit);color:var(--txt)}
.svx .svx-mi svg{color:var(--mut);flex:none}
.svx .svx-mi:hover,.svx .svx-mi:focus-visible{background:var(--soft)}
/* ficha do cliente */
#modal-root .modal.svx .svx-ficha{border-left:1px solid var(--line);border-top:0;padding:16px 18px 18px;background:var(--card);overflow-y:auto;overflow-x:hidden;min-width:0}
.svx .svx-ficha .eqx-fva{border-radius:12px}
.svx .svx-ficha .eqx-h4{font-size:11.5px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--mut);margin:2px 0 10px}
.svx .svx-ficha .eqx-fe{display:flex;gap:10px;align-items:center;margin:0 0 14px}
.svx .svx-ficha .eqx-fe b{font-size:15px;line-height:1.3;overflow-wrap:anywhere}
.svx .svx-ficha dl.eqx-dl{display:grid!important;grid-template-columns:auto minmax(0,1fr)!important;gap:0!important;margin:0 0 4px!important;font-size:13px!important;font-weight:400!important;align-items:start}
.svx .svx-ficha dl.eqx-dl dt{padding:9px 10px 9px 0;color:var(--mut);border-top:1px solid var(--line);max-width:118px;line-height:1.4}
.svx .svx-ficha dl.eqx-dl dd{margin:0;padding:9px 0;text-align:right;font-weight:600;color:var(--txt);border-top:1px solid var(--line);min-width:0;overflow-wrap:anywhere}
.svx .svx-ficha dl.eqx-dl dd small{display:block;margin-top:2px;font-weight:400;font-size:12px;color:var(--mut);line-height:1.4}
.svx .svx-ficha dl.eqx-dl dd .pill{margin:0;white-space:normal;text-align:left;display:inline-flex;max-width:100%;line-height:1.35}
.svx .svx-fh{font-size:11.5px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--mut);margin:16px 0 8px}
.svx .svx-ficha .eqx-fch{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:6px}
.svx .svx-ficha .eqx-fch li{display:flex;flex-direction:column;gap:2px;padding:9px 11px;border:1px solid var(--line);border-radius:10px;background:var(--soft)}
.svx .svx-ficha .eqx-fch li .eqx-lk{font-weight:600;font-size:13px;text-decoration:none}
.svx .svx-ficha .eqx-fch li .eqx-lk:hover{text-decoration:underline}
.svx .svx-ficha .eqx-fch li .hint:empty{display:none}
.svx .svx-ficha .eqx-fb{margin-top:16px;width:100%;min-height:38px}
html[data-theme="dark"] #modal-root .modal.svx #sc-c>div>div[style*="#E4EDFF"],html[data-theme="dark"] #modal-root .modal.svx #sc-c>div>div[style*="#EEF0F4"]{box-shadow:none}
html[data-theme="dark"] .svx .svx-chat{background:#0C1629}
/* telas menores */
@media (max-width:1100px){#modal-root .modal.svx{--svx-ficha:270px}.svx .svx-hb>span,.svx [data-xcol],.svx [data-xesc]{font-size:12.5px}}
@media (max-width:900px){
  #modal-root .modal.svx.svx-tem-ficha .modal-b{grid-template-columns:minmax(0,1fr)!important}
  #modal-root .modal.svx .svx-ficha{display:none;border-left:0}
  #modal-root .modal.svx.svx-fopen .svx-ficha{display:block}
  #modal-root .modal.svx.svx-fopen .svx-col{display:none!important}
  .svx .svx-ftg{display:inline-flex}
}
@media (max-width:820px){
  body.eqx #modal-root .ov .modal.svx,#modal-root .modal.svx:not(.eqx-chat){height:94dvh;max-height:94dvh}
  #modal-root .modal.svx .modal-h{flex-wrap:wrap;padding:12px 14px;gap:8px}
  #modal-root .modal.svx .modal-h h3{flex:1 1 calc(100% - 52px);order:1}
  #modal-root .modal.svx .modal-h .x{order:2}
  .svx .svx-hd{order:3;flex:1 1 100%;flex-wrap:wrap;gap:6px}
  .svx .svx-hd .svx-st{margin-left:auto}
  .svx .svx-hb{min-height:34px;padding:5px 10px}
  .svx .svx-info{padding:10px 14px}
  #modal-root .modal.svx #sc-c{padding:10px 12px!important}
  #modal-root .modal.svx #sc-c>div>div{max-width:88%!important}
  .svx .svx-comp{padding:10px 12px 12px}
  .svx .svx-sel{width:40px;min-width:40px}
  .svx .svx-sel-t,.svx .svx-sel>svg:last-child{display:none}
  .svx .svx-sel select{padding:7px 0 7px 38px}
  .svx .svx-tb>span{display:none}.svx .svx-tb{width:38px;padding:0}
  .svx .svx-env{padding:8px 14px}
  .svx .svx-menu{right:auto;left:-60px}
}
@media (max-width:420px){.svx [data-xcol],.svx [data-xesc]{flex:1 1 auto;justify-content:center}.svx .svx-hd .svx-st{margin-left:0}}
`;
  D.head.appendChild(css);
})();
