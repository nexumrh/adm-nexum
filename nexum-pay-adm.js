/* NEXUM PAY na ficha da empresa (Painel do Dono): liberar o acesso ao Nexum Pay, que manda a matrícula e a
   senha de primeiro acesso por e-mail e deixa um aviso no NEXUM RH, onde o administrador da empresa vê as duas.
   Só para a proprietária. Quem cria a senha e manda o e-mail é o servidor do Nexum Pay (rota /api/dono/liberarRh). */
(function () {
  'use strict';
  if (typeof detalhes !== 'function') return;
  const ICO_PAY = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="5" width="19" height="14" rx="2"/><path d="M2.5 10h19M6 15h4"/></svg>';
  const e = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const dh = (ms) => { if (!ms) return '—'; const d = new Date(ms); return isNaN(d) ? '—' : d.toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }); };
  const dia = (ms) => { if (!ms) return '—'; const d = new Date(ms); return isNaN(d) ? '—' : d.toLocaleDateString('pt-BR'); };
  const ehDono = () => (typeof papelAtual === 'function' ? papelAtual() === 'dono' : A.papel === 'dono');
  let payUrl = '';
  async function urlPay() {
    if (payUrl) return payUrl;
    try { const x = await FB.db.doc('plataforma/publico').get(); payUrl = String((x.exists && x.data().payUrl) || '').replace(/\/+$/, ''); } catch (er) { /* segue */ }
    if (!payUrl) { try { const j = await (await fetch('https://pay.nexumdp.com.br/api.json', { cache: 'no-store' })).json(); payUrl = String(j.api || '').replace(/\/+$/, ''); } catch (er) { /* segue */ } }
    return payUrl;
  }
  async function payApi(rota, d) {
    const u = await urlPay(); if (!u) throw new Error('O servidor do Nexum Pay ainda não foi ligado.');
    const tok = await FB.auth.currentUser.getIdToken();
    const r = await fetch(`${u}/api/dono/${rota}`, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + tok }, body: JSON.stringify(d || {}) });
    let j = {}; try { j = await r.json(); } catch (er) { /* sem corpo */ }
    if (!r.ok) throw Object.assign(new Error(j.erro || 'O Nexum Pay não respondeu. Tente de novo.'), { status: r.status, codigo: j.codigo });
    return j;
  }
  const SIT = { LIBERADO: ['Liberado', 'ok'], PENDENTE: ['Aguardando liberação', 'warn'], BLOQUEADO: ['Bloqueado', 'bad'] };

  async function desenhar(box, t) {
    box.innerHTML = `<div class="hint">Consultando o Nexum Pay…</div>`;
    let s;
    try { s = await payApi('rhStatus', { tenantId: t.id }); } catch (er) { box.innerHTML = `<div class="hint">Não foi possível consultar o Nexum Pay agora: ${e(er.message)}</div>`; return; }
    const sit = s.existe ? (SIT[s.situacaoAcesso] || [s.situacaoAcesso, '']) : ['Ainda sem matrícula', ''];
    const lib = s.existe && s.situacaoAcesso === 'LIBERADO', bloq = s.existe && s.situacaoAcesso === 'BLOQUEADO';
    const valida = lib && !s.senhaCriada && s.provisoriaExpira > Date.now();
    const linhas = [];
    if (s.existe) linhas.push(['Matrícula', `<b>${e(s.matricula)}</b>`]);
    if (lib) linhas.push(['Liberado', `${dh(s.liberadoEm)}${s.liberadoPor ? ' · ' + e(s.liberadoPor) : ''}`]);
    if (lib) linhas.push(['Senha', s.senhaCriada ? 'a empresa já criou a senha dela' : valida ? `senha de primeiro acesso vale até ${dia(s.provisoriaExpira)}` : 'senha de primeiro acesso vencida ou antiga']);
    if (s.existe && s.email) linhas.push(['E-mail do acesso', e(s.email)]);
    if (s.liberadoAuto && s.liberadoAuto.vinculo) linhas.push(['Vínculo conferido', e(s.liberadoAuto.vinculo)]);
    if (!lib && s.autoMotivo) linhas.push(['Por que espera', e(s.autoMotivo)]);
    let botao = '';
    if (bloq) botao = '<span class="hint">O acesso está bloqueado no Portal do Dono do Nexum Pay. Desbloqueie por lá para liberar de novo.</span>';
    else if (!lib) botao = '<button class="btn sm" id="np-lib">Liberar NEXUM PAY</button>';
    else if (!s.senhaCriada) botao = '<button class="btn sec sm" id="np-lib">Gerar nova senha e reenviar</button>';
    else botao = '<button class="btn ghost sm" id="np-lib">Gerar nova senha</button><span class="hint">Se a empresa esqueceu a senha, ela também pode usar Esqueci a senha no Nexum Pay.</span>';
    box.innerHTML = `<div class="row" style="align-items:center;gap:8px;margin-bottom:8px">${ICO_PAY}<b>NEXUM PAY</b><span class="pill ${sit[1]}">${e(sit[0])}</span></div>
      ${linhas.length ? `<div class="res">${linhas.map(([l, v]) => `<div><span class="hint">${l}</span><span style="text-align:right">${v}</span></div>`).join('')}</div>` : ''}
      <p class="hint" style="margin:8px 0">Ao liberar, a empresa recebe por e-mail a matrícula e uma senha de primeiro acesso só dela, que vale 7 dias. O administrador da empresa também vê as duas num aviso dentro do NEXUM RH. No primeiro acesso o Nexum Pay pede para criar a senha definitiva.</p>
      <div class="row" style="gap:8px;flex-wrap:wrap;align-items:center">${botao}</div>`;
    const b = box.querySelector('#np-lib'); if (!b) return;
    b.onclick = () => {
      const msg = !lib ? `Liberar o NEXUM PAY para <b>${e(t.nome)}</b>? A matrícula e a senha de primeiro acesso vão por e-mail e aparecem para o administrador no NEXUM RH.`
        : `Gerar uma nova senha de primeiro acesso para <b>${e(t.nome)}</b>? A senha ${s.senhaCriada ? 'que a empresa criou' : 'anterior'} deixa de valer e a nova vai por e-mail e para o NEXUM RH.`;
      const exec = async () => {
        b.disabled = true; const tx = b.textContent; b.textContent = 'Aguarde…';
        try {
          const r = await payApi('liberarRh', { tenantId: t.id });
          const em = r.email && r.email.ok ? 'E-mail enviado.' : 'O e-mail não saiu (confira o Brevo no Nexum Pay).';
          toast(`NEXUM PAY liberado · matrícula ${r.matricula}. ${em}${r.avisoRh ? ' Aviso enviado ao RH.' : ''}`);
          if (typeof detalhes === 'function') detalhes(t);
        } catch (er) { toast(er.message, true); b.disabled = false; b.textContent = tx; }
      };
      if (typeof confirmar === 'function') confirmar(msg, exec, !lib ? 'Liberar' : 'Gerar nova senha'); else if (window.confirm(msg.replace(/<[^>]+>/g, ''))) exec();
    };
  }

  const _detPay = detalhes;
  detalhes = function (t) {
    const r = _detPay.apply(this, arguments);
    try {
      if (!ehDono() || !t || !t.id || typeof FB === 'undefined' || !FB.auth || !FB.auth.currentUser) return r;
      const m = document.querySelector('#modal-root .modal'), b = m && m.querySelector('.modal-b'); if (!b || b.querySelector('.np-card')) return r;
      const box = document.createElement('div'); box.className = 'panel np-card'; box.style.cssText = 'margin:0 0 14px;padding:14px;border:1px solid var(--line, #E2E8F0);border-radius:12px';
      const tabs = b.querySelector('.t57d'), dados = tabs ? tabs.nextElementSibling : null;
      if (dados) dados.insertBefore(box, dados.firstChild); else b.insertBefore(box, b.firstChild);
      desenhar(box, t);
    } catch (er) { console.warn('nexum-pay-adm', er); }
    return r;
  };
})();
