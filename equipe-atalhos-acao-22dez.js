/* =====================================================================
   Painel da Equipe (Solution) e Painel do Dono (22/12/2026): Atalhos com ação no chamado do suporte
   Na janela do protocolo, uma barra "Atalhos" faz a ação e já deixa a resposta pronta para o cliente:
     - Reenviar senha: manda o link de nova senha para o e-mail do chamado (o do login no NEXUM).
     - Pedir mais dias: abre o pedido à proprietária já marcado (equipe) ou a ficha da empresa (dono).
     - Enviar tutorial: escolhe o vídeo e põe o link na resposta.
     - Status do sistema: põe o link da página de status na resposta.
   A resposta fica na caixa de texto para revisar e enviar; nada vai sozinho para o cliente.
   Para voltar: tirar a linha <script src="equipe-atalhos-acao-22dez.js"> do index.html.
   ===================================================================== */
(function () {
  'use strict';
  if (typeof A === 'undefined' || typeof modal !== 'function' || window.__eqAtalhos) return; window.__eqAtalhos = true;
  const RH = 'https://rh.nexumdp.com.br';
  const TUT = [
    ['Primeiros passos no NEXUM RH', RH + '/aula.html'],
    ['Cadastrar funcionários', RH + '/aula.html'],
    ['Ponto pelo rosto', RH + '/aula.html'],
    ['Portal do Colaborador', RH + '/aula.html'],
    ['Fechamento do mês e holerite', RH + '/aula.html'],
  ];
  const I = (d) => `<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const IC = {
    chave: '<circle cx="8" cy="15" r="4"/><path d="m11 12 9-9M17 6l3 3M14 9l2 2"/>', cal: '<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M3 9h18M8 2v4M16 2v4M12 13v5M9.5 15.5h5"/>',
    play: '<circle cx="12" cy="12" r="9"/><path d="m10 8 6 4-6 4z"/>', status: '<path d="M3 12h4l3-8 4 16 3-8h4"/>', raio: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
  };
  const primeiro = (n) => String(n || '').trim().split(/\s+/)[0] || '';
  const ehDono = () => (typeof papelAtual === 'function' ? papelAtual() === 'dono' : A.papel === 'dono');
  if (!document.getElementById('ata22-css')) document.head.insertAdjacentHTML('beforeend', `<style id="ata22-css">
#ata22{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-top:8px;padding:8px 10px;border:1px dashed var(--line,#D6DEEC);border-radius:10px}
#ata22 .lb{display:inline-flex;gap:5px;align-items:center;font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:.04em;color:var(--mut,#64748B);margin-right:4px}
#ata22 button{display:inline-flex;gap:5px;align-items:center}.ata22-pop{display:grid;gap:6px;margin-top:8px}.ata22-pop button{justify-content:flex-start}</style>`);

  function chamadoDaJanela(m) {
    const h = m.querySelector('.modal-h h3, h3'); const tx = h ? h.textContent : '';
    const p = /Protocolo\s+(\S+)/.exec(tx); if (!p) return null;
    return (A.sup || []).find((y) => String(y.protocolo) === p[1]) || null;
  }
  function responder(m, texto) {
    const ta = m.querySelector('#sc-t'); if (!ta) return;
    ta.value = (ta.value.trim() ? ta.value.trim() + '\n\n' : '') + texto; ta.focus(); ta.dispatchEvent(new Event('input', { bubbles: true }));
  }
  function montar(m) {
    const rp = m.querySelector('#sc-rp'); if (!rp || m.querySelector('#ata22')) return;
    const x = chamadoDaJanela(m); if (!x) return;
    const nome = primeiro(x.nome) || 'tudo bem', t = (A.tenants || []).find((y) => y.id === x.tid) || null;
    const bar = document.createElement('div'); bar.id = 'ata22';
    bar.innerHTML = `<span class="lb">${I(IC.raio)}Atalhos</span>
      ${x.email && x.origem !== 'recrutamento' ? `<button type="button" class="btn sec sm" data-at="senha">${I(IC.chave)}Reenviar senha</button>` : ''}
      ${t ? `<button type="button" class="btn sec sm" data-at="dias">${I(IC.cal)}${ehDono() ? 'Dar mais dias' : 'Pedir mais dias'}</button>` : ''}
      <button type="button" class="btn sec sm" data-at="tut">${I(IC.play)}Enviar tutorial</button>
      <button type="button" class="btn sec sm" data-at="status">${I(IC.status)}Status do sistema</button><div class="ata22-pop" hidden></div>`;
    rp.after(bar);
    const pop = bar.querySelector('.ata22-pop');
    bar.querySelectorAll('[data-at]').forEach((b) => (b.onclick = async () => {
      const a = b.dataset.at;
      if (a === 'senha') {
        if (!confirm(`Mandar agora o link de nova senha para ${x.email}?`)) return;
        b.disabled = true;
        try {
          await firebase.auth().sendPasswordResetEmail(x.email);
          responder(m, `Olá, ${nome}! Acabei de enviar um link para ${x.email} para você criar uma nova senha. Confira também a caixa de spam. O link vale por 1 hora.`);
          toast('Link de nova senha enviado.');
        } catch (e) { toast(e.code === 'auth/user-not-found' ? 'Esse e-mail não tem login no NEXUM.' : 'Não foi possível enviar: ' + (e.code || e.message), true); }
        b.disabled = false; return;
      }
      if (a === 'dias') {
        if (ehDono()) { try { closeModal(); go('empresas'); setTimeout(() => { if (typeof detalhes === 'function') detalhes(t); }, 300); } catch (e) { } return; }
        if (typeof pedirAoAdm === 'function') { closeModal(); pedirAoAdm(t, t.trial ? 'teste7' : 'liberar5'); toast('Escreva o motivo e envie o pedido. A proprietária responde na sua central.'); }
        return;
      }
      if (a === 'tut') {
        pop.hidden = !pop.hidden;
        pop.innerHTML = TUT.map(([n, u], i) => `<button type="button" class="btn ghost sm" data-tu="${i}">${I(IC.play)}${n}</button>`).join('');
        pop.querySelectorAll('[data-tu]').forEach((y) => (y.onclick = () => { const [n, u] = TUT[+y.dataset.tu]; responder(m, `Olá, ${nome}! Nos treinamentos em vídeo do NEXUM RH tem o passo a passo de "${n}":\n${u}\nÉ só abrir o vídeo com esse nome. Se ficar qualquer dúvida, me chama aqui.`); pop.hidden = true; }));
        return;
      }
      if (a === 'status') responder(m, `Olá, ${nome}! Você pode acompanhar a situação dos sistemas da NEXUM, ao vivo, nesta página: ${RH}/status.html`);
    }));
  }
  const raiz = document.getElementById('modal-root') || document.body;
  new MutationObserver(() => { const m = (document.getElementById('modal-root') || document).querySelector('.modal'); if (m && m.querySelector('#sc-rp')) montar(m); }).observe(raiz, { childList: true, subtree: true });
})();
