/* =====================================================================
   Relatório do mês por e-mail (27/12/2026, pedido da Wevellen, item 4 da lista do Painel do Dono)
   - Todo dia 1, a partir das 7h (Brasília), o servidor nexumrh manda à proprietária o resumo do mês que acabou:
     receita e comparação com o mês anterior, empresas novas, testes que viraram clientes, cancelamentos com o
     motivo, chamados, incidentes e o tempo com os sistemas no ar.
   - Tela Financeiro > Relatório do mês: prévia de qualquer mês (as mesmas contas do e-mail, núcleo em
     relatorio-mes-nucleo-27dez.js), "Mandar agora por e-mail", quem recebe, ligar/desligar e os envios feitos.
   - Configuração em nexConfig/relatorioMes { ligado, para: [e-mails], envios: { 'AAAA-MM': {em, ok, para, erro, por} } }
     (só a proprietária lê e grava; o servidor grava os envios). Nada novo nas regras.
   - O envio (automático ou "Mandar agora") só funciona depois de colar o servidor nexumrh desta parte e com os
     segredos BREVO_API_KEY e BREVO_REMETENTE no worker nexumrh. A prévia funciona já.
   Voltar: tirar as linhas <script src="relatorio-mes-nucleo-27dez.js"> e <script src="relatorio-mes-27dez.js"> do index.html.
   ===================================================================== */
(function () {
  'use strict';
  if (typeof NAV === 'undefined' || typeof go !== 'function' || typeof modal !== 'function' || !window.NXRM || window.__rm27) return;
  window.__rm27 = 1;
  const W = window, D = document, R0 = W.NXRM, V = 'relmes', TIT = 'Relatório do mês';
  const ok = f => { try { return f(); } catch (e) { self.__eng && __eng(e); return undefined; } };
  const E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const SV = (d, w) => `<svg viewBox="0 0 24 24" width="${w || 18}" height="${w || 18}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const IC = { rel: '<path d="M4 4h16v16H4z"/><path d="m4 7 8 6 8-6"/>', enviar: '<path d="m22 2-7 20-4-9-9-4z"/><path d="M22 2 11 13"/>', ok: '<path d="m5 12 5 5 9-10"/>', inc: '<path d="M12 3 2 20h20z"/><path d="M12 10v4M12 17h.01"/>', atual: '<path d="M21 12a9 9 0 1 1-2.6-6.4L21 8"/><path d="M21 3v5h-5"/>' };
  const dono = () => ok(() => A.papel === 'dono' && (typeof papelAtual !== 'function' || papelAtual() === 'dono')) === true;
  const SRV = () => String(W.NEXUM_IA_URL || 'https://nexumrh.wevellenerrera21.workers.dev').replace(/\/+$/, '');
  const mesHoje = () => R0.dia(Date.now()).slice(0, 7);
  const ST = { mes: R0.mesAnterior(mesHoje()), dados: null, em: 0, cfg: null, carregando: false };
  const fdh = v => { const t = R0.ms(v); return t ? new Date(t).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }).replace(',', '') : '—'; };

  async function lerTudo(forcar) {
    if (ST.dados && !forcar && Date.now() - ST.em < 120e3) return ST.dados;
    const col = async c => { try { return (await FB.db.collection(c).get()).docs.map(d => Object.assign({ id: d.id }, d.data())); } catch (e) { return []; } };
    const [pagamentos, faturas, clientesPay, cobrancas, tenants, cancelamentos, suporte, incidentes, tecFila] = await Promise.all(['pagamentos', 'pay_faturas', 'pay_clientes', 'cobrancas', 'tenants', 'cancelamentos', 'suporte', 'incidentes', 'tecFila'].map(col));
    const doc = async c => { try { const s = await FB.db.doc(c).get(); return s.exists ? s.data() : {}; } catch (e) { return {}; } };
    const [status, fin] = await Promise.all([doc('plataforma/status'), doc('nexConfig/finDono')]);
    ST.dados = { pagamentos, faturas, clientesPay: clientesPay.map(c => ({ id: c.id, origem: c.origem, origemId: c.origemId })), cobrancas, tenants, cancelamentos, suporte, incidentes, tecFila, status, finCfg: fin.cfg || {} }; ST.em = Date.now();
    return ST.dados;
  }
  async function lerCfg() { try { const s = await FB.db.doc('nexConfig/relatorioMes').get(); ST.cfg = s.exists ? s.data() : {}; } catch (e) { ST.cfg = { erro: e.code || e.message }; } return ST.cfg; }
  const paraDe = c => (Array.isArray(c.para) && c.para.length ? c.para : [String((A.user && A.user.email) || '').toLowerCase()]).filter(Boolean);

  async function mandar(mes, btn) {
    btn.disabled = true; const t0 = btn.innerHTML; btn.innerHTML = 'Mandando…';
    try {
      const tok = await FB.auth.currentUser.getIdToken();
      let r; try { r = await fetch(SRV() + '/api/dono/relatorioMes', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + tok }, body: JSON.stringify({ mes, enviar: true }) }); }
      catch (e) { throw new Error('Sem conexão com o servidor do NEXUM RH. Tente de novo.'); }
      const j = await r.json().catch(() => ({}));
      if (r.status === 404) throw new Error('Falta colar o servidor nexumrh novo (pasta PARTES-27-dez-meu-dia-tarefas-relatorio, item 1). Até lá o e-mail não sai; a prévia abaixo já vale.');
      if (!r.ok) throw new Error(j.erro || 'O servidor não conseguiu mandar agora. Tente de novo.');
      toast(`Relatório de ${R0.nomeMes(mes)} enviado para ${(j.para || []).join(', ')}.`); ok(() => logEq('relatorio-mes', `Mandou o relatório de ${mes} por e-mail`)); await lerCfg(); desenhar(D.getElementById('view'), true);
    } catch (e) { modal('O e-mail não saiu', `<p style="margin:0">${E(e.message)}</p>`, { size: 'sm', foot: '<button class="btn" data-close>Entendi</button>' }); }
    finally { if (btn.isConnected) { btn.disabled = false; btn.innerHTML = t0; } }
  }
  function configurar() {
    const c = ST.cfg || {};
    modal('Quem recebe o relatório', `<label class="rm27-sw"><input type="checkbox" id="rm27-lg" ${c.ligado === false ? '' : 'checked'}> Mandar sozinho todo dia 1</label>
      <div class="fld" style="margin-top:12px"><label for="rm27-pa">E-mails (separe com vírgula)</label><input class="inp" id="rm27-pa" value="${E(paraDe(c).join(', '))}" maxlength="400"></div>
      <p class="hint" style="margin:6px 0 0">Até 5 e-mails. O relatório tem números do negócio: mande só para quem pode ver.</p><p class="rm27-er" id="rm27-er" role="alert"></p>`,
      { size: 'sm', foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="rm27-sv">Salvar</button>', onMount: m => {
        m.querySelector('#rm27-sv').onclick = async ev => {
          const l = m.querySelector('#rm27-pa').value.split(/[,;\s]+/).map(s => s.trim().toLowerCase()).filter(Boolean);
          if (!l.length || l.some(x => !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(x))) return (m.querySelector('#rm27-er').textContent = 'Confira os e-mails.');
          if (l.length > 5) return (m.querySelector('#rm27-er').textContent = 'No máximo 5 e-mails.');
          ev.currentTarget.disabled = true;
          try { await FB.db.doc('nexConfig/relatorioMes').set({ ligado: m.querySelector('#rm27-lg').checked, para: [...new Set(l)], atualizadoEm: new Date().toISOString() }, { merge: true }); closeModal(true); toast('Salvo.'); await lerCfg(); desenhar(D.getElementById('view'), true); }
          catch (e) { ev.currentTarget.disabled = false; m.querySelector('#rm27-er').textContent = 'Não foi possível salvar: ' + (e.code || e.message); }
        };
      } });
  }

  async function desenhar(el, rapido) {
    if (!el || A.view !== V) return;
    const meses = Array.from({ length: 13 }, (_, i) => { let m = mesHoje(); for (let k = 0; k < i; k++) m = R0.mesAnterior(m); return m; });
    if (!rapido) el.innerHTML = '<div class="panel empty">Montando o relatório…</div>';
    const [dados, cfg] = await Promise.all([lerTudo(!rapido && !ST.dados), ST.cfg && rapido ? ST.cfg : lerCfg()]);
    if (A.view !== V) return;
    const R = R0.montar(dados, ST.mes, Date.now()), envios = Object.entries((cfg && cfg.envios) || {}).sort((a, b) => b[0].localeCompare(a[0])).slice(0, 6);
    const ult = (cfg.envios || {})[R0.mesAnterior(mesHoje())];
    el.innerHTML = `<div class="rm27">
      <section class="rm27-hero"><span class="rm27-hi">${SV(IC.rel, 26)}</span><div><h2>Relatório do mês</h2><p>Todo dia 1 chega no seu e-mail o resumo do mês que acabou. Aqui você vê a prévia de qualquer mês e pode mandar agora.</p></div></section>
      <section class="panel rm27-bar"><label for="rm27-m" class="hint">Mês</label><select class="inp" id="rm27-m">${meses.map(m => `<option value="${m}"${m === ST.mes ? ' selected' : ''}>${E(R0.nomeMes(m))}${m === mesHoje() ? ' (até agora)' : ''}</option>`).join('')}</select>
        <span class="rm27-sp"></span><button class="btn ghost sm" id="rm27-at">${SV(IC.atual, 15)} Atualizar números</button><button class="btn sec sm" id="rm27-cf">Quem recebe</button><button class="btn sm" id="rm27-env">${SV(IC.enviar, 15)} Mandar agora por e-mail</button></section>
      <section class="panel rm27-st">${cfg.erro ? `<div class="rm27-av">${SV(IC.inc, 16)} Não consegui ler a configuração: ${E(cfg.erro)}</div>` : `<div class="rm27-sti"><b>${cfg.ligado === false ? 'Envio automático desligado' : 'Envio automático ligado'}</b><span>${cfg.ligado === false ? 'Ligue em "Quem recebe".' : `Dia 1, a partir das 7h, para ${E(paraDe(cfg).join(', '))}.`}</span></div>
        <div class="rm27-sti"><b>${ult ? (ult.ok ? 'Último enviado' : 'Último não saiu') : 'Ainda não enviado'}</b><span>${ult ? `${E(R0.nomeMes(R0.mesAnterior(mesHoje())))} · ${fdh(ult.em)}${ult.erro ? ' · ' + E(ult.erro) : ''}` : 'O primeiro envio sai depois que o servidor nexumrh novo for colado, com o Brevo configurado.'}</span></div>`}
        ${envios.length ? `<details><summary class="hint">Envios anteriores</summary><ul class="rm27-env">${envios.map(([m, x]) => `<li><b>${E(R0.nomeMes(m))}</b> · ${x.ok ? 'enviado' : 'não saiu'} ${fdh(x.em)}${x.por === 'manual' ? ' (mandado na hora)' : ''}${x.erro ? ' · ' + E(x.erro) : ''}</li>`).join('')}</ul></details>` : ''}</section>
      <section class="panel rm27-pv"><div class="rm27-pvh"><b>Prévia do e-mail</b><span class="hint">${E(R0.assunto(R))}</span></div><div class="rm27-mail" id="rm27-mail"></div></section></div>`;
    /* o e-mail é uma página inteira: mostra dentro de um quadro isolado para o estilo dele não mexer no Painel */
    const fr = D.createElement('iframe'); fr.title = 'Prévia do e-mail do relatório'; fr.setAttribute('sandbox', 'allow-same-origin'); fr.className = 'rm27-fr';
    el.querySelector('#rm27-mail').appendChild(fr); fr.srcdoc = R0.html(R, { rodape: 'Prévia no Painel do Dono.' });
    fr.onload = () => ok(() => { fr.style.height = (fr.contentDocument.documentElement.scrollHeight + 10) + 'px'; });
    el.querySelector('#rm27-m').onchange = e => { ST.mes = e.target.value; desenhar(el, true); };
    el.querySelector('#rm27-at').onclick = () => { ST.dados = null; desenhar(el); };
    el.querySelector('#rm27-cf').onclick = configurar;
    el.querySelector('#rm27-env').onclick = e => mandar(ST.mes, e.currentTarget);
    W.__rm27R = R;
  }

  /* menu: Financeiro, logo depois de Números do negócio */
  if (typeof ICO === 'object') ICO[V] = IC.rel;
  if (!NAV.some(n => n[0] === V)) { const i = NAV.findIndex(n => n[0] === 'num'); NAV.splice(i < 0 ? NAV.length : i + 1, 0, [V, TIT]); }
  if (typeof MENU_GRUPOS !== 'undefined') { const g = MENU_GRUPOS.find(x => x[0] === 'FINANCEIRO'); if (g && !g[1].includes(V)) { const k = g[1].indexOf('num'); g[1].splice(k < 0 ? g[1].length : k + 1, 0, V); } }
  { const _go = go; go = function (v, ms) {
    if (v !== V) return _go.apply(this, arguments);
    if (ms && A.view === V && D.querySelector('#view .rm27')) return;
    A.view = V; D.querySelectorAll('.side .nav button[data-v]').forEach(b => b.classList.toggle('on', b.dataset.v === V));
    const sd = D.getElementById('side'); if (sd) sd.classList.remove('open'); const tv = D.getElementById('t-view'); if (tv) tv.textContent = TIT;
    const el = D.getElementById('view'); if (!el) return; el.innerHTML = ''; const c = D.querySelector('.content'); if (c) c.scrollTop = 0;
    if (!dono()) { el.innerHTML = `<section class="panel"><h2>${TIT}</h2><p class="hint" style="margin:0">Só a proprietária da plataforma abre esta tela.</p></section>`; return; }
    desenhar(el);
  }; }
  setTimeout(() => ok(() => { if (A.user && D.getElementById('view') && dono() && !D.querySelector(`.side .nav button[data-v="${V}"]`)) renderApp(); }), 0);

  const st = D.createElement('style'); st.id = 'rm27-css';
  st.textContent = `.rm27{display:flex;flex-direction:column;gap:14px}.rm27 .panel{margin:0}
.rm27-hero{display:flex;gap:16px;align-items:flex-start;background:linear-gradient(125deg,#0B1D4F,#1A4FD8);color:#fff;border-radius:18px;padding:20px 22px}.rm27-hero h2{margin:0 0 4px;color:#fff}.rm27-hero p{margin:0;color:#D6E2FF;font-size:14px;max-width:720px}
.rm27-hi{width:48px;height:48px;border-radius:14px;background:rgba(255,255,255,.14);display:grid;place-items:center;flex:none}
.rm27-bar{display:flex;gap:8px;align-items:center;flex-wrap:wrap;padding:12px 16px}.rm27-bar select{width:auto;min-width:200px}.rm27-sp{flex:1}
.rm27-st{display:flex;flex-wrap:wrap;gap:10px 28px;padding:14px 16px}.rm27-sti{display:flex;flex-direction:column;gap:2px;min-width:240px;flex:1}.rm27-sti b{font-size:14px}.rm27-sti span{font-size:13px;color:var(--mut,#6B7590)}.rm27-st details{flex-basis:100%}.rm27-env{margin:6px 0 0;padding-left:18px;font-size:13px}
.rm27-pv{padding:14px 16px}.rm27-pvh{display:flex;gap:10px;align-items:baseline;flex-wrap:wrap;margin-bottom:10px}.rm27-fr{width:100%;border:0;min-height:600px;border-radius:12px;background:#EEF2F9}
.rm27-av{display:flex;gap:8px;align-items:flex-start;padding:10px 12px;border-radius:12px;background:var(--warn-s,#FFF6E8);border:1px solid #F5C77A;color:#7A4500;font-size:13.5px}
.rm27-sw{display:flex;gap:8px;align-items:center;font-weight:600}.rm27-er{color:var(--bad,#C62828);margin:6px 0 0;min-height:1em;font-size:13.5px}
@media (max-width:760px){.rm27-bar select{width:100%}.rm27-sp{display:none}.rm27-hero{padding:16px}}`;
  D.head.appendChild(st);
})();
