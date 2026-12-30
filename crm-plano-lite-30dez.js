/* =====================================================================
   SOLUTION: subir ou descer o plano do NEXUM RH na hora (30/12/2026, pedido dela)
   Planos: Ponto Lite, NEXUM RH Lite (verdes), Ponto Essencial, Profissional e Empresarial.
   - Na conversa ligada a uma empresa do NEXUM RH, o botão "Subir ou descer o plano" abre a troca.
   - A troca exige o motivo e fica registrada em tenants/{t}/planoTrocas (quem, quando, de, para, motivo).
   - Nenhum dado da empresa é apagado: o que sai do plano só fica escondido no RH e no Portal, e volta
     quando a empresa sobe de plano.
   - O valor cobrado no NEXUM PAY não muda por aqui (continua no "Mudar de plano com link", que o cliente assina).
   - A proprietária troca com as regras de sempre; a equipe (suporte, coordenador, comercial, financeiro)
     precisa do bloco de regras PUBLICAR-planos-lite-30-dez colado no Firebase do NEXUM RH.
   Voltar: tirar a linha <script> deste arquivo do crm.html.
   ===================================================================== */
(function () {
  'use strict';
  if (typeof desenharPerfil !== 'function' || typeof C === 'undefined' || window.__crmPlanoLite30) return;
  window.__crmPlanoLite30 = true;
  const W = window, D = document;
  const PLANOS = [
    ['pontolite', 'Ponto Lite', 'Só o ponto: celular da loja, espelho, banco de horas e o Portal só do ponto', true],
    ['rhlite', 'NEXUM RH Lite', 'Ponto Lite e o Portal do Colaborador (documentos, recados e chat). Sem folha, eSocial e recrutamento', true],
    ['essencial', 'Ponto Essencial', 'Ponto, banco de horas, atestados, chat e holerite (até 10 funcionários)', false],
    ['profissional', 'Profissional', 'Todos os recursos do NEXUM RH (até 50 funcionários)', false],
    ['empresa', 'Empresarial', 'Todos os recursos, funcionários ilimitados', false]
  ];
  const NOME = Object.fromEntries(PLANOS.map(p => [p[0], p[1]]));
  const ORDEM = { pontolite: 1, rhlite: 2, essencial: 2, profissional: 3, empresa: 4 };
  const PAPEIS = ['dono', 'suporte', 'coordenador', 'comercial', 'financeiro'];
  const eng = e => { try { self.__eng && __eng(e); } catch (x) { /* segue */ } };
  const q = (s, r) => (r || D).querySelector(s), qa = (s, r) => [...(r || D).querySelectorAll(s)];
  const tx = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const SV = (p, n) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"${n ? ` style="width:${n}px;height:${n}px"` : ''}>${p}</svg>`;
  const IC = {
    sobe: '<path d="M12 19V5M6 11l6-6 6 6"/>', desce: '<path d="M12 5v14M6 13l6 6 6-6"/>',
    troca: '<path d="M7 4v16M7 4 4 7M7 4l3 3M17 20V4M17 20l-3-3M17 20l3-3"/>', ok: '<path d="M20 6 9 17l-5-5"/>'
  };
  const podeTrocar = () => PAPEIS.includes(String(C.papel || ''));
  const tenantDa = i => { try { return i && typeof tenantDe === 'function' ? tenantDe(i) : null; } catch (e) { return null; } };
  const emailEu = () => String((C.user && C.user.email) || (FB.auth && FB.auth.currentUser && FB.auth.currentUser.email) || '').toLowerCase();
  const idNovo = () => [...crypto.getRandomValues(new Uint8Array(10))].map(b => b.toString(16).padStart(2, '0')).join('');
  const tom = k => (PLANOS.find(p => p[0] === k) || [])[3] ? 'lite' : '';

  D.head.insertAdjacentHTML('beforeend', `<style id="pl30-css">
.pl30-cmp{display:flex;gap:10px;align-items:stretch;margin:0 0 12px}
.pl30-c{flex:1;border:1px solid var(--line,#E2E1EC);border-radius:10px;padding:10px 12px;display:flex;flex-direction:column;gap:2px}
.pl30-c small{color:var(--mut,#696784);font-size:11.5px}.pl30-c b{font-size:15px}
.pl30-c.lite{border-color:#0F9D58;background:rgba(15,157,88,.07)}.pl30-c.lite b{color:#0B7D45}
.pl30-sx{display:grid;place-items:center;color:var(--mut,#696784)}
.pl30-op{display:flex;flex-direction:column;gap:6px;margin:0 0 12px}
.pl30-o{display:flex;gap:10px;align-items:flex-start;border:1px solid var(--line,#E2E1EC);border-radius:10px;padding:9px 11px;cursor:pointer;text-align:left;background:none;font:inherit;color:inherit}
.pl30-o input{margin-top:3px}.pl30-o.lite b{color:#0B7D45}.pl30-o.on{border-color:var(--pri,#1A5CFF);box-shadow:0 0 0 2px var(--pri-s,#E8F0FF)}
.pl30-o.lite.on{border-color:#0F9D58;box-shadow:0 0 0 2px rgba(15,157,88,.18)}
.pl30-o span{display:block;font-size:12.5px;color:var(--mut,#696784)}
.pl30-o[disabled]{opacity:.5;cursor:not-allowed}
.pl30-tag{display:inline-block;font-size:10.5px;font-weight:700;letter-spacing:.05em;padding:1px 6px;border-radius:99px;margin-left:6px;vertical-align:1px;background:rgba(15,157,88,.12);color:#0B7D45}
.pl30-av{font-size:12.5px;border-radius:8px;padding:8px 10px;margin:8px 0 0;background:var(--soft,#FAFAFC);border:1px solid var(--line2,#EEEDF4)}
.pl30-hist{margin:10px 0 0;font-size:12.5px;color:var(--mut,#696784)}.pl30-hist li{margin:2px 0}
</style>`);

  async function historico(tid) {
    try {
      const s = await FB.db.collection('tenants').doc(tid).collection('planoTrocas').orderBy('em', 'desc').limit(5).get();
      return s.docs.map(d => d.data());
    } catch (e) { return null; }
  }

  function abrir(i) {
    const t = tenantDa(i);
    if (!t) return toast('Ligue esta conversa a uma empresa cliente para trocar o plano.', true);
    if (!podeTrocar()) return toast('Só o SOLUTION e a proprietária trocam o plano.', true);
    const atual = t.plano || 'essencial', lim = t.completo === true;
    let escolhido = '';
    modal('Subir ou descer o plano', `<div class="pl30">
      <div class="pl30-cmp"><div class="pl30-c ${tom(atual)}"><small>Hoje</small><b>${tx(NOME[atual] || atual)}</b><span class="hint">${tx(t.nome || '')}</span></div>
        <div class="pl30-sx">${SV(IC.troca, 18)}</div><div class="pl30-c" id="pl30-nv"><small>Plano novo</small><b>Escolha abaixo</b><span class="hint">&nbsp;</span></div></div>
      <div class="pl30-op">${PLANOS.map(([k, n, d, lite]) => `<button type="button" class="pl30-o ${lite ? 'lite' : ''}" data-k="${k}" ${k === atual ? 'disabled' : ''}>
        <input type="radio" name="pl30" tabindex="-1" ${k === atual ? 'disabled' : ''}><div><b>${tx(n)}</b>${lite ? '<span class="pl30-tag">LITE</span>' : ''}${k === atual ? ' <small class="hint">(plano atual)</small>' : ''}<span>${tx(d)}</span></div></button>`).join('')}</div>
      <div class="fld"><label for="pl30-m">Motivo da troca (fica registrado)</label><textarea class="inp" id="pl30-m" rows="2" maxlength="400" placeholder="Ex.: cliente pediu pelo WhatsApp para usar só o ponto"></textarea></div>
      <p class="pl30-av">Nenhum dado da empresa é apagado. Ao descer, o que fica fora do plano some do RH e do Portal e volta igual quando a empresa subir.
      O valor cobrado no NEXUM PAY não muda por aqui: para mudar a mensalidade, use <b>Mudar de plano com link</b>, que o cliente assina.${lim ? '<br><b>Esta empresa está com acesso completo liberado</b>, então o plano novo só aparece para ela quando o acesso completo for tirado.' : ''}</p>
      <div class="pl30-hist" id="pl30-h"></div></div>`,
    { largo: true, foot: `<button class="btn sec" data-close>Cancelar</button><button class="btn" id="pl30-ok" disabled>${SV(IC.ok, 15)}Trocar o plano</button>`, onMount: m => {
      const ok = q('#pl30-ok', m), mot = q('#pl30-m', m), nv = q('#pl30-nv', m);
      const conferir = () => { ok.disabled = !escolhido || mot.value.trim().length < 5; };
      qa('.pl30-o', m).forEach(b => b.onclick = () => {
        if (b.disabled) return; escolhido = b.dataset.k;
        qa('.pl30-o', m).forEach(x => { x.classList.toggle('on', x === b); const r = q('input', x); if (r) r.checked = x === b; });
        const sobe = (ORDEM[escolhido] || 0) > (ORDEM[atual] || 0);
        nv.className = 'pl30-c ' + tom(escolhido);
        nv.innerHTML = `<small>Plano novo</small><b>${tx(NOME[escolhido])}</b><span class="hint">${SV(sobe ? IC.sobe : IC.desce, 12)} ${sobe ? 'Sobe de plano (upgrade)' : 'Desce de plano (downgrade)'}</span>`;
        ok.innerHTML = `${SV(sobe ? IC.sobe : IC.desce, 15)}${sobe ? 'Subir' : 'Descer'} para ${tx(NOME[escolhido])}`;
        conferir();
      });
      mot.oninput = conferir;
      historico(t.id).then(l => {
        const h = q('#pl30-h', m); if (!h || !l || !l.length) return;
        h.innerHTML = '<b>Últimas trocas</b><ul style="margin:4px 0 0;padding-left:18px">' + l.map(x => {
          const em = x.em && x.em.toDate ? x.em.toDate().toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: '2-digit', hour: '2-digit', minute: '2-digit' }) : '';
          return `<li>${tx(em)} · ${tx(NOME[x.de] || x.de)} para ${tx(NOME[x.para] || x.para)} · ${tx(x.porNome || x.porEmail || '')}: ${tx(x.motivo || '')}</li>`;
        }).join('') + '</ul>';
      });
      ok.onclick = async () => {
        const motivo = mot.value.trim().slice(0, 400); if (!escolhido || motivo.length < 5) return;
        ok.disabled = true;
        try { await trocar(t, atual, escolhido, motivo); fechar(); toast(`Plano de ${t.nome || 'empresa'} trocado para ${NOME[escolhido]}.`); }
        catch (e) {
          eng(e); ok.disabled = false;
          const negado = /permission|insufficient/i.test(String(e && (e.code || e.message)));
          toast(negado ? 'O Firebase recusou a troca: falta colar as regras novas dos planos Lite. Peça à proprietária.' : 'Não consegui trocar o plano. Tente de novo.', true);
        }
      };
    } });
  }

  async function trocar(t, de, para, motivo) {
    const id = idNovo(), email = emailEu(), nome = String(C.nome || email.split('@')[0] || '').slice(0, 80);
    const ts = firebase.firestore.FieldValue.serverTimestamp();
    const ref = FB.db.collection('tenants').doc(t.id), b = FB.db.batch();
    b.set(ref.collection('planoTrocas').doc(id), { id, de, para, motivo, porEmail: email, porNome: nome, papel: String(C.papel || ''), em: ts });
    b.update(ref, { plano: para, planoAlterado: { via: 'solution', id, de, para, motivo, porEmail: email, porNome: nome, em: ts } });
    await b.commit();
    try { if (typeof log === 'function') log('Plano trocado pelo SOLUTION', `${t.nome || t.id}: ${NOME[de] || de} para ${NOME[para]} · ${motivo}`); } catch (e) { eng(e); }
  }

  function perfil() {
    const el = q('#pf'), i = typeof atual === 'function' ? atual() : null; if (!el || !i || !podeTrocar() || q('#pl30-b', el)) return;
    const t = tenantDa(i); if (!t) return;
    const b = D.createElement('button'); b.type = 'button'; b.className = 'btn sec sm'; b.id = 'pl30-b';
    b.title = 'Trocar o plano do NEXUM RH desta empresa na hora (upgrade ou downgrade)';
    b.innerHTML = `${SV(IC.troca, 15)}Subir ou descer o plano`; b.onclick = () => abrir(i);
    const box = q('#pf-pl27', el);
    if (box) box.appendChild(b);
    else { const s = D.createElement('div'); s.className = 'pf-sec'; s.innerHTML = '<h4>Plano</h4>'; s.appendChild(b); const ref = q('#pf-nt', el) || el.querySelector('.pf-top'); if (ref) ref.after(s); else el.prepend(s); }
  }
  { const _p = desenharPerfil; desenharPerfil = function () { const r = _p.apply(this, arguments); try { perfil(); } catch (e) { eng(e); } return r; }; }
  W.crmPlanoLite = { abrir, PLANOS };
})();
