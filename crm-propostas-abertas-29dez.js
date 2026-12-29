/* =====================================================================
   CRM > Hoje: "Propostas abertas pelo cliente" separado do "Para aprovar"
   (29/12/2026, pedido da Wevellen)
   Antes, a proposta que o cliente abriu aparecia dentro do "Para aprovar"
   sem botão nenhum, e parecia que esperava aprovação. Proposta aberta é
   só um aviso: quem aceita é o cliente, pelo botão Aceitar do link.
   Agora:
   - "Para aprovar" fica só com o que espera a equipe (mensagens da
     cadência e bloqueios sugeridos). Se não sobrar nada, ele some.
   - Cartão próprio "Propostas abertas pelo cliente", com a situação
     (aceita ou ainda não), Ver proposta, Copiar link e, quando a proposta
     saiu de uma conversa, Conversa (lá fica o botão Cliente aceitou, para
     quando o cliente aceita por mensagem).
   Lê só propostasWeb e propostasWebInt (as mesmas leituras de antes).
   Nada a colar.
   Voltar: tirar a linha <script> deste arquivo do crm.html.
   ===================================================================== */
(function () {
  'use strict';
  const AR = window.__ar; if (!AR || typeof C === 'undefined' || window.__crmPA29) return; window.__crmPA29 = true;
  const W = window, D = document, { EXT } = AR;
  const SITE = 'https://rh.nexumdp.com.br/proposta.html';
  const eng = e => { try { self.__eng && __eng(e); } catch (x) { } };
  const P = { l: [], int: {}, ouvindo: false };
  const SV = p => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
  const IC = {
    doc: '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M8 13h8M8 17h5"/>',
    olho: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    copiar: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/>',
    chat: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/>',
    ok: '<path d="M20 6 9 17l-5-5"/>'
  };
  const fd = s => { const d = new Date(s); return isNaN(d) ? '' : d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }) + ' ' + d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }); };
  const ehDono = () => { try { return dono(); } catch (e) { return false; } };
  const criador = x => (P.int[x.id] || {}).criadoPorEmail || x.criadoPorEmail || '';
  const convDe = x => (P.int[x.id] || {}).conv || x.conv || '';
  const itemDe = k => { try { return k ? itens().find(i => i.key === k) : null; } catch (e) { return null; } };

  function ouvir() {
    if (P.ouvindo || typeof FB === 'undefined' || !FB || !FB.db || !C.user) return; P.ouvindo = true;
    try { FB.db.collection('propostasWebInt').orderBy('criadoEm', 'desc').limit(80).onSnapshot(s => { s.docs.forEach(d => { P.int[d.id] = d.data(); }); AR.pedirPagina(); }, eng); } catch (e) { eng(e); }
    try { FB.db.collection('propostasWeb').orderBy('criadoEm', 'desc').limit(80).onSnapshot(s => { P.l = s.docs.map(d => ({ id: d.id, ...d.data() })); AR.pedirPagina(); }, eng); } catch (e) { eng(e); }
  }
  function abertas() {
    const ag = Date.now();
    return P.l.filter(x => x.ultimaAberturaEm && ag - Date.parse(x.ultimaAberturaEm) < 864e5 && (ehDono() || criador(x) === C.user.email))
      .sort((a, b) => String(b.ultimaAberturaEm).localeCompare(String(a.ultimaAberturaEm)));
  }
  function situacao(x) {
    const a = (x.aceita && x.aceita.em && x.aceita) || (x.assinada && x.assinada.em && x.assinada);
    if (a) return { ok: true, txt: `Aceita${a.nome ? ' por ' + a.nome : ''} em ${fd(a.em)}` };
    const i = itemDe(convDe(x)), ac = i && i.raw && i.raw.propostasAceitas && i.raw.propostasAceitas[x.numero];
    if (ac) return { ok: true, txt: 'Aceita na conversa' };
    const v = Date.parse(String(x.validade || '').slice(0, 10) + 'T23:59:59-03:00');
    if (!isNaN(v) && v < Date.now()) return { ok: false, txt: 'Validade acabou' };
    return { ok: false, txt: 'Ainda não aceitou' };
  }

  /* tira o grupo de propostas do "Para aprovar" e monta o cartão próprio */
  function montar(c) {
    const sec = c.querySelector('section.ar-aprov');
    if (sec) {
      const h = [...sec.querySelectorAll('h4')].find(x => /^Propostas abertas/.test(x.textContent.trim()));
      if (h) { const n = h.nextElementSibling; if (n && n.classList.contains('ar-lis')) n.remove(); h.remove(); }
      if (!sec.querySelector('h4')) sec.remove();
    }
    if (c.querySelector('#pa29')) return;
    const l = abertas(); if (!l.length) return;
    const card = D.createElement('section'); card.className = 'ar-card pa29'; card.id = 'pa29';
    card.innerHTML = `<h3>${SV(IC.doc)}Propostas abertas pelo cliente<span>${l.length}</span></h3>
      <p class="pa29-h">O cliente abriu nas últimas 24 horas. Não precisa de aprovação: o cliente aceita pelo botão Aceitar do link. Se ele aceitar por mensagem, abra a Conversa e toque em Cliente aceitou.</p>
      <div class="ar-lis">${l.map(x => { const s = situacao(x), conv = convDe(x), temConv = !!itemDe(conv), nome = x.empresa || x.contato || 'Cliente';
        return `<div class="pa29-li" data-pa29="${esc(x.id)}"><div class="av" style="background:${cor(nome)};width:32px;height:32px;font-size:12px">${esc(ini(nome))}</div>
          <div class="ar-li-t"><b>${esc(nome)}</b><span>Proposta ${esc(x.numero || '')} · ${brl(x.total)} · aberta ${+x.aberturas || 1}x · última ${esc(fd(x.ultimaAberturaEm))}</span></div>
          <div class="pa29-d"><span class="pill ${s.ok ? 'ar-ok pa29-ok' : 'pa29-esp'}">${s.ok ? SV(IC.ok) : ''}${esc(s.txt)}</span>
            <div class="pa29-b"><button type="button" class="btn sec sm" data-pa29a="ver">${SV(IC.olho)}Ver proposta</button>${temConv ? `<button type="button" class="btn sec sm" data-pa29a="conv">${SV(IC.chat)}Conversa</button>` : ''}<button type="button" class="btn ghost sm" data-pa29a="copiar">${SV(IC.copiar)}Copiar link</button></div></div></div>`; }).join('')}</div>`;
    const g = c.querySelector('.ar-g3');
    if (g) g.parentNode.insertBefore(card, g); else (c.querySelector('.ar-pg') || c).appendChild(card);
    card.querySelectorAll('[data-pa29]').forEach(r => {
      const x = l.find(y => y.id === r.dataset.pa29); if (!x) return;
      r.querySelectorAll('[data-pa29a]').forEach(b => b.onclick = ev => {
        ev.stopPropagation(); const a = b.dataset.pa29a, u = `${SITE}?t=${x.id}`;
        if (a === 'ver') return W.open(u, '_blank', 'noopener');
        if (a === 'conv') return abrir(convDe(x));
        (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(() => toast('Link copiado.')).catch(() => prompt('Copie o link:', u));
      });
    });
  }
  EXT.hoje.push(c => { try { ouvir(); montar(c); } catch (e) { eng(e); } });
  W.crmPropAbertas29 = { abertas, situacao, montar };

  const st = D.createElement('style'); st.id = 'crm-pa29-css'; st.textContent = `
.pa29{margin-bottom:16px}.pa29 .i{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;flex:none}
.pa29 h3 .i{width:18px;height:18px}
.pa29-h{margin:-4px 0 10px;font-size:13px;color:var(--mut)}
.pa29-li{display:flex;gap:10px;align-items:center;padding:10px 6px;border-bottom:1px solid var(--line2);flex-wrap:wrap}.pa29-li:last-child{border-bottom:0}
.pa29-li .ar-li-t{flex:1;min-width:180px}
.pa29-d{display:flex;gap:8px;align-items:center;flex-wrap:wrap;justify-content:flex-end;margin-left:auto}
.pa29-b{display:flex;gap:6px;flex-wrap:wrap}.pa29-b .btn{display:inline-flex;gap:6px;align-items:center}
.pa29 .pill{display:inline-flex;gap:5px;align-items:center}.pa29-esp{background:var(--surf2);color:var(--mut)}
@media (max-width:640px){.pa29-d{width:100%;justify-content:flex-start;margin-left:42px}}`;
  D.head.appendChild(st);
})();
