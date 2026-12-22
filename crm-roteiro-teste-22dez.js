/* =====================================================================
   NEXUM CRM: Roteiro do teste grátis (22/12/2026)
   Vendas > Roteiro do teste: cada empresa em teste grátis, o dia do teste, o que já fez e o contato do dia
   (boas-vindas no 1º dia, ajuda no 3º dia conforme o uso, teste acabando no 6º dia), com o WhatsApp de texto
   pronto e "Já falei". No Hoje aparece quantos contatos do roteiro faltam.
   O uso (funcionários e ponto) vem de plataforma/funilTeste, medido pela proprietária no Painel do Dono
   (Funil do teste). "Já falei" grava em plataforma/crm.roteiroTeste. Nada manda mensagem sozinho.
   Depende de roteiro-teste-22dez.js. Para voltar: tirar as duas linhas <script> do crm.html.
   ===================================================================== */
(function () {
  'use strict';
  const AR = window.__ar; if (!AR || typeof C === 'undefined' || window.__crmRot || !window.nxRoteiro) return; window.__crmRot = true;
  const W = window, D = document, R = window.nxRoteiro, { EXT, ABAS, ir, fx } = AR;
  const S = { uso: {}, em: 0, marcas: {}, ouvindo: false };
  const pode = () => (typeof dono === 'function' && dono()) || ['comercial', 'coordenador', 'suporte'].includes(C.papel);
  const ICW = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20l1.3-3.9A8 8 0 1 1 8 19z"/><path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1.2-1.4-1.9-1-.9.8a4 4 0 0 1-2.3-2.3l.8-.9-1-1.9z"/></svg>';
  const ICOK = '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12 5 5 9-10"/></svg>';
  function ouvir() {
    if (S.ouvindo) return; S.ouvindo = true;
    try { FB.db.doc('plataforma/funilTeste').onSnapshot((s) => { S.uso = (s.exists && s.data().uso) || {}; S.em = (s.exists && s.data().em) || 0; fx(AR.pedirPagina); }, () => { }); } catch (e) { }
    try { FB.db.doc('plataforma/crm').onSnapshot((s) => { S.marcas = (s.exists && s.data().roteiroTeste) || {}; fx(AR.pedirPagina); }, () => { }); } catch (e) { }
  }
  const lista = () => R.calcular((C.tenants || []).map((t) => ({ ...t, responsavel: t.responsavel || t.respNome || '' })), S.uso, S.marcas);
  async function marcar(tid, passo, desfazer) {
    try {
      await FB.db.doc('plataforma/crm').set({ roteiroTeste: { [tid]: { [passo]: desfazer ? firebase.firestore.FieldValue.delete() : { em: Date.now(), por: C.nome || '' } } } }, { merge: true });
      if (!desfazer) fx(AR.registrarLog, `Roteiro do teste: ${R.PASSOS[passo].rot} · ${((C.tenants || []).find((t) => t.id === tid) || {}).nome || tid}`);
      toast(desfazer ? 'Desmarcado.' : 'Marcado como feito.');
    } catch (e) { toast(e.code || e.message, true); }
  }
  D.head.insertAdjacentHTML('beforeend', `<style id="rt22-css">.rt22-st{display:flex;gap:8px;flex-wrap:wrap;font-size:12px;margin-top:3px}.rt22-st span{padding:1px 8px;border-radius:99px;background:#F3F4F6;color:#4B5563}.rt22-st span.s{background:#DCFCE7;color:#166534}
.rt22-msg{font-size:12.5px;color:var(--mut,#6B7280);margin-top:4px;line-height:1.45;max-width:520px}</style>`);

  function pagina(c, refresco) {
    ouvir();
    if (!pode()) { c.innerHTML = '<div class="ar-pg"><div class="ar-card ar-vazio">O roteiro do teste é visto pela proprietária, pelo comercial, pela coordenação e pelo suporte.</div></div>'; return; }
    const l = lista(), pend = l.filter((x) => x._passo && !x._feito), semUso = l.filter((x) => !x._uso).length;
    const scroll = c.scrollTop;
    c.innerHTML = `<div class="ar-pg">
      <div class="ar-kpis">${AR.kpi(l.length, 'Em teste grátis', 'empresas no roteiro', '', '')}${AR.kpi(pend.length, 'Contatos hoje', 'ainda não feitos', '', pend.length ? 'warn' : '')}${AR.kpi(l.filter((x) => x._uso && !x._uso.colab).length, 'Sem funcionário', 'precisam de ajuda', '', '')}</div>
      ${semUso ? `<div class="ar-card" style="border-color:#F1D58A"><b>${semUso} empresa(s) ainda sem medida de uso.</b><p class="hint" style="margin:4px 0 0">A proprietária mede no Painel do Dono, em Funil do teste${S.em ? ` (última medida: ${new Date(S.em).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })})` : ''}. Sem a medida, o texto do 3º dia sai como "ainda sem funcionários".</p></div>` : ''}
      <div class="ar-card ar-tbw"><div class="ar-tbh"><h3>Roteiro do teste<span>${l.length}</span></h3></div>
        <p class="hint" style="margin-top:0">Dia 1: boas-vindas. Dia 3: ajuda conforme o uso. Dia 6: o teste está acabando. O WhatsApp abre com o texto pronto para você revisar antes de enviar.</p>
        <div class="ar-tbs"><table class="ar-tb"><thead><tr><th>Empresa</th><th>Dia</th><th>Contato de hoje</th><th></th></tr></thead><tbody>${l.length ? l.map((x) => {
          const P = R.PASSOS[x._passo], u = x._uso;
          return `<tr data-rt="${esc(x.id)}"><td><b>${esc(x.nome)}</b><div class="rt22-st"><span class="${u && u.colab ? 's' : ''}">${u && u.colab ? u.colab + ' funcionário(s)' : 'sem funcionário'}</span><span class="${u && u.ponto ? 's' : ''}">${u && u.ponto ? 'já bateu ponto' : 'sem ponto'}</span></div></td>
            <td>${Math.min(x._dia, x._diasTeste)} de ${x._diasTeste}${x._dia > x._diasTeste ? '<small>teste terminou</small>' : ''}</td>
            <td>${P ? `<span class="pill ${x._feito ? 'ar-ok' : 'ar-warn'}">${esc(P.rot)}${x._feito ? ' · feito' : ''}</span><div class="rt22-msg">${esc(x._texto)}</div>` : '<span class="hint">—</span>'}</td>
            <td class="n" style="white-space:nowrap">${P ? `${x._wa ? `<a class="btn sec sm" href="${x._wa}" target="_blank" rel="noopener">${ICW}WhatsApp</a> ` : ''}${x._feito ? `<button class="btn ghost sm" data-rta="desf" data-p="${x._passo}">Desfazer</button>` : `<button class="btn sm" data-rta="ok" data-p="${x._passo}">${ICOK}Já falei</button>`}` : ''}${typeof W.abrirFicha === 'function' ? ' <button class="btn ghost sm" data-rta="ficha">Ficha</button>' : ''}</td></tr>`;
        }).join('') : '<tr><td colspan="4"><div class="ar-vazio">Nenhuma empresa em teste grátis agora.</div></td></tr>'}</tbody></table></div></div></div>`;
    if (refresco) c.scrollTop = scroll;
    $$('[data-rt]', c).forEach((tr) => { const x = l.find((y) => y.id === tr.dataset.rt); if (!x) return;
      $$('[data-rta]', tr).forEach((b) => (b.onclick = () => { const a = b.dataset.rta; if (a === 'ficha') return W.abrirFicha(null, (C.tenants || []).find((t) => t.id === x.id)); marcar(x.id, b.dataset.p, a === 'desf'); })); });
  }
  { const a = ABAS.vend; ABAS.vend = () => { const l = a(); if (pode()) l.push(['a:vd-teste', 'Roteiro do teste']); return l; }; }
  EXT.PAG['a:vd-teste'] = pagina; EXT.vivas.push('a:vd-teste');
  EXT.hoje.push((c) => { if (!pode()) return; ouvir(); const n = lista().filter((x) => x._passo && !x._feito).length; if (!n || $('#rt-hoje', c)) return; const ref = $('.ar-kpis', c); if (!ref) return;
    ref.insertAdjacentHTML('beforeend', `<button class="ar-kpi warn" id="rt-hoje"><b>${n}</b><span>Roteiro do teste</span><small>contatos para fazer hoje</small></button>`); $('#rt-hoje', c).onclick = () => ir('a:vd-teste'); });
})();
