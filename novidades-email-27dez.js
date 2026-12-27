/* =====================================================================
   Painel do Dono > Novidades por e-mail (27/12/2026, pedido da Wevellen, item 14)
   Uma vez por mês, um e-mail para os clientes e os leads com as novidades do
   sistema no mês anterior (as automáticas do novidades.json e as que você
   publica em Novidades), as ideias dos clientes que ficaram prontas e uma dica
   de uso. Sai pelo Brevo, aos poucos, sem passar do limite por dia escolhido.
   - Começa DESLIGADO. Ao ligar, o primeiro envio é o do próximo dia escolhido.
   - Configuração em plataforma/novidadesEmail {ligado, dia, limiteDia, clientes,
     leads, assunto, dica{titulo,texto}, desde, por, atualizadoEm}.
   - Quem envia é o servidor do NEXUM RH (worker nexumrh, rotas /api/novidades/*,
     /saude novidadesEmail NE-27-dez). Sem o servidor colado esta tela só guarda
     a configuração e avisa. O servidor também precisa de BREVO_API_KEY e
     BREVO_REMETENTE.
   - Descadastro: link no rodapé de cada e-mail (rh.nexumdp.com.br/descadastro.html)
     e o campo "Tirar um e-mail da lista" desta tela (coleção emailSair, só servidor).
   Voltar: tirar a linha <script src="novidades-email-27dez.js"> do index.html.
   ===================================================================== */
(function () {
  'use strict';
  if (typeof NAV === 'undefined' || typeof go !== 'function' || typeof A === 'undefined' || window.__ne27) return;
  window.__ne27 = 1;
  const W = window, D = document, V = 'nvmail';
  const E = s => (typeof esc === 'function' ? esc(s) : String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])));
  const SV = (d, n) => `<svg viewBox="0 0 24 24" width="${n || 18}" height="${n || 18}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const IP = {
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
    olho: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    env: '<path d="m22 2-7 20-4-9-9-4z"/><path d="M22 2 11 13"/>', lig: '<path d="M12 3v8"/><path d="M6.3 7.3a8 8 0 1 0 11.4 0"/>',
    ok: '<path d="M20 6 9 17l-5-5"/>', alerta: '<path d="M12 9v4M12 17h0"/><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/>',
    sair: '<circle cx="12" cy="12" r="9"/><path d="M8 12h8"/>', atual: '<path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/>'
  };
  const SRV = () => String(W.NEXUM_IA_URL || 'https://nexumrh.wevellenerrera21.workers.dev').replace(/\/+$/, '');
  const ST = { cfg: null, saude: null, estado: null, erroEstado: '' };
  const dono = () => A.papel === 'dono';
  const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  const nomeMes = k => { const m = String(k || '').match(/^(\d{4})-(\d{2})$/); return m ? `${MESES[+m[2] - 1]} de ${m[1]}` : k || ''; };
  const hojeBR = () => { const d = new Date(Date.now() - 3 * 3600e3); return { dia: d.getUTCDate(), chave: d.toISOString().slice(0, 7) }; };
  const seguinte = k => { const [a, m] = k.split('-').map(Number); return m === 12 ? `${a + 1}-01` : `${a}-${String(m + 1).padStart(2, '0')}`; };

  /* ---------- menu ---------- */
  try { ICO[V] = IP.mail; } catch (e) { }
  try { if (!NAV.some(n => n[0] === V)) { const i = NAV.findIndex(n => n[0] === 'novid'); NAV.splice(i > -1 ? i + 1 : NAV.length, 0, [V, 'Novidades por e-mail']); } } catch (e) { }
  try { const g = MENU_GRUPOS.find(x => x[0] === 'VENDAS E DIVULGAÇÃO'); if (g && !g[1].includes(V)) { const i = g[1].indexOf('novid'); g[1].splice(i > -1 ? i + 1 : g[1].length, 0, V); } } catch (e) { }
  function botaoMenu() {
    try {
      const nav = D.querySelector('.side .nav'); if (!nav || !dono() || nav.querySelector(`button[data-v="${V}"]`)) return;
      const b = D.createElement('button'); b.dataset.v = V; b.innerHTML = `${ic(IP.mail)}<span>Novidades por e-mail</span>`; b.onclick = () => go(V);
      const ref = nav.querySelector('button[data-v="novid"]'); if (ref && ref.parentNode) ref.parentNode.insertBefore(b, ref.nextSibling); else nav.appendChild(b);
    } catch (e) { }
  }
  setInterval(botaoMenu, 1500); botaoMenu();
  { const _go = go; go = function (v) {
      if (v !== V) return _go.apply(this, arguments);
      if (!dono()) { toast('Esta tela é só da proprietária da plataforma.', true); return; }
      A.view = V; try { $('#side').classList.remove('open'); } catch (e) { }
      $$('.side .nav button[data-v]').forEach(b => b.classList.toggle('on', b.dataset.v === V)); $('#t-view').textContent = 'Novidades por e-mail';
      try { $('.content').scrollTop = 0; } catch (e) { }
      tela($('#view'));
    }; }

  /* ---------- servidor ---------- */
  async function api(rota, corpo) {
    const tk = await FB.auth.currentUser.getIdToken(); let r;
    try { r = await fetch(SRV() + '/api/novidades/' + rota, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + tk }, body: JSON.stringify(corpo || {}) }); }
    catch (e) { throw new Error('o servidor do NEXUM RH não respondeu'); }
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error((j.error && j.error.message) || (r.status === 404 ? 'esta parte ainda não está no servidor' : 'erro ' + r.status));
    return j;
  }
  async function carregar() {
    const p = [];
    p.push(FB.db.doc('plataforma/novidadesEmail').get().then(s => { ST.cfg = s.exists ? (s.data() || {}) : {}; }).catch(() => { ST.cfg = {}; }));
    p.push(fetch(SRV() + '/saude', { cache: 'no-store' }).then(r => r.json()).then(j => { ST.saude = j; }).catch(() => { ST.saude = null; }));
    await Promise.all(p);
    ST.estado = null; ST.erroEstado = '';
    if (ST.saude && ST.saude.novidadesEmail) { try { ST.estado = await api('estado'); } catch (e) { ST.erroEstado = e.message; } }
  }
  const temServidor = () => !!(ST.saude && ST.saude.novidadesEmail);

  /* ---------- tela ---------- */
  async function tela(el) {
    if (!el) return;
    el.innerHTML = '<div class="panel empty"><b>Lendo a configuração das novidades por e-mail…</b></div>';
    await carregar();
    if (A.view !== V) return;
    const c = ST.cfg || {}, lig = c.ligado === true, es = ST.estado, f = es && es.fila;
    const dia = Math.min(28, Math.max(1, +c.dia || 1)), lim = Math.min(280, Math.max(1, +c.limiteDia || 150));
    const prox = es && es.proximo ? es.proximo : (() => { const h = hojeBR(); return h.dia > dia ? seguinte(h.chave) : h.chave; })();
    const avisos = [];
    if (!temServidor()) avisos.push(['bad', 'O servidor do NEXUM RH ainda não tem o envio das novidades. Esta tela já guarda a configuração, e o envio começa depois que você colar o servidor do pacote (item 1).']);
    else if (es && !es.brevo) avisos.push(['bad', 'O servidor ainda não tem os segredos do Brevo (BREVO_API_KEY e BREVO_REMETENTE). Sem eles nenhum e-mail sai, nem o teste.']);
    if (ST.erroEstado) avisos.push(['warn', 'Não consegui ler o andamento: ' + ST.erroEstado]);
    el.innerHTML = `<div class="ne27">
      <section class="ne27-hero"><div class="ic">${SV(IP.mail, 26)}</div><div class="tx"><h2>Novidades por e-mail</h2><p>Uma vez por mês, um e-mail para os clientes e os leads com o que mudou no sistema no mês anterior, as ideias dos clientes que ficaram prontas e uma dica de uso. Sai pelo Brevo, aos poucos, dentro do limite por dia.</p></div>
        <div class="ac"><span class="ne27-st ${lig ? 'on' : ''}">${SV(lig ? IP.ok : IP.lig, 15)} ${lig ? 'Ligado' : 'Desligado'}</span></div></section>
      ${avisos.map(([k, t]) => `<div class="ne27-av ${k}">${SV(IP.alerta, 18)}<span>${E(t)}</span></div>`).join('')}
      <div class="ne27-nums">
        <div><b>${lig ? E(dia) : '—'}</b><span>${lig ? 'dia do mês do envio' : 'envio desligado'}</span></div>
        <div><b>${E(lim)}</b><span>e-mails por dia, no máximo</span></div>
        <div><b>${f ? `${f.enviados}/${f.total}` : '—'}</b><span>${f ? 'enviados em ' + E(nomeMes(es.mes)) : 'nenhum envio neste mês'}</span></div>
        <div><b>${es ? E(es.hoje) : '—'}</b><span>enviados hoje</span></div>
        <div><b>${es ? E((es.sair || []).length) : '—'}</b><span>pediram para não receber</span></div>
      </div>
      ${f ? `<section class="panel ne27-and"><h3>${SV(IP.env, 18)} Envio de ${E(nomeMes(es.mes))}</h3>
        ${f.vazio ? '<p class="hint" style="margin:0">Não houve novidade nem ideia pronta no mês anterior: o e-mail deste mês não saiu.</p>' : `<div class="ne27-bar"><i style="width:${f.total ? Math.round(100 * (f.pos || 0) / f.total) : 100}%"></i></div>
        <p class="hint" style="margin:6px 0 0">${f.fim ? 'Concluído' + (f.fimEm ? ' em ' + new Date(f.fimEm).toLocaleString('pt-BR') : '') : 'Em andamento: o restante sai nos próximos dias, até o limite diário.'} ${f.pulados ? `· ${f.pulados} pulado(s) por terem saído da lista` : ''} ${f.falhas ? `· ${f.falhas} não aceito(s) pelo Brevo` : ''}${f.parouPor ? ` · Parou: ${E(f.parouPor)}` : ''}</p>`}</section>` : ''}
      <div class="ne27-two">
        <section class="panel"><h3>${SV(IP.lig, 18)} Configuração</h3>
          <div class="grid" style="grid-template-columns:1fr 1fr;gap:10px">
            <div class="fld"><label for="ne-dia">Dia do envio</label><select class="inp" id="ne-dia">${Array.from({ length: 28 }, (_, i) => `<option value="${i + 1}" ${dia === i + 1 ? 'selected' : ''}>Dia ${i + 1}</option>`).join('')}</select></div>
            <div class="fld"><label for="ne-lim">E-mails por dia, no máximo</label><input class="inp" id="ne-lim" type="number" min="1" max="280" value="${lim}"></div>
          </div>
          <p class="hint" style="margin:0 0 10px">O Brevo grátis manda até 300 e-mails por dia somando tudo o que o sistema envia (acessos, códigos, avisos). Deixe uma folga: o que passar do limite sai no dia seguinte.</p>
          <div class="fld"><label>Enviar para</label><label class="row" style="gap:8px"><input type="checkbox" id="ne-cli" ${c.clientes !== false ? 'checked' : ''}> Clientes (e-mail de cada empresa)</label><label class="row" style="gap:8px;margin-top:4px"><input type="checkbox" id="ne-lea" ${c.leads !== false ? 'checked' : ''}> Leads com e-mail (CRM e demonstrações)</label></div>
          <div class="fld"><label for="ne-as">Assunto (opcional)</label><input class="inp" id="ne-as" maxlength="90" placeholder="Padrão: Novidades do NEXUM de [mês]" value="${E(c.assunto || '')}"></div>
          <div class="fld"><label for="ne-dt">Dica do mês (opcional)</label><input class="inp" id="ne-dt" maxlength="90" placeholder="Título da dica. Vazio: uma dica pronta, diferente a cada mês" value="${E((c.dica && c.dica.titulo) || '')}"></div>
          <div class="fld"><textarea class="inp" id="ne-dx" maxlength="500" placeholder="Texto da dica" style="min-height:80px">${E((c.dica && c.dica.texto) || '')}</textarea></div>
          <div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn sec" id="ne-sv">Salvar</button><button class="btn ${lig ? 'ne27-off' : ''}" id="ne-lg">${SV(IP.lig, 16)} ${lig ? 'Desligar o envio' : 'Ligar o envio'}</button></div>
          <p class="hint" style="margin:8px 0 0">${lig ? `Próximo envio: dia ${dia} de ${E(nomeMes(prox))}, com as novidades do mês anterior.` : `Se ligar agora, o primeiro envio será no dia ${dia} de ${E(nomeMes(prox))}.`}</p>
        </section>
        <section class="panel"><h3>${SV(IP.olho, 18)} Prévia e teste</h3>
          <p class="hint" style="margin:0 0 10px">Veja o próximo e-mail como o cliente e o lead vão receber, com o número de pessoas que estão na lista. O teste vai só para o seu e-mail.</p>
          <div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn sec" id="ne-pv" ${temServidor() ? '' : 'disabled'}>${SV(IP.olho, 16)} Ver o próximo e-mail</button><button class="btn sec" id="ne-ts" ${temServidor() && es && es.brevo ? '' : 'disabled'}>${SV(IP.env, 16)} Mandar um teste para mim</button></div>
          <h3 style="margin:18px 0 6px">${SV(IP.sair, 18)} Quem não recebe</h3>
          <p class="hint" style="margin:0 0 8px">Quem clica em "Não quero mais receber" no rodapé do e-mail sai da lista na hora. Você também pode tirar alguém daqui.</p>
          <div class="row" style="gap:6px"><input class="inp" id="ne-bq" type="email" placeholder="email@empresa.com.br" style="flex:1"><button class="btn sec" id="ne-bb" ${temServidor() ? '' : 'disabled'}>Tirar da lista</button></div>
          ${es && es.sair && es.sair.length ? `<ul class="ne27-sl">${es.sair.slice(0, 30).map(x => `<li><b>${E(x.mascara || 'e-mail')}</b><span>${E(x.origem === 'pedido pela NEXUM' ? 'tirado por você' : 'pelo link do e-mail')} · ${x.em ? E(new Date(x.em).toLocaleDateString('pt-BR')) : ''}</span></li>`).join('')}</ul>${es.sair.length > 30 ? `<p class="hint" style="margin:6px 0 0">E mais ${es.sair.length - 30}.</p>` : ''}` : '<p class="hint" style="margin:8px 0 0">Ninguém saiu da lista até agora.</p>'}
        </section>
      </div></div>`;
    const ler = () => ({ dia: Math.min(28, Math.max(1, +$('#ne-dia', el).value || 1)), limiteDia: Math.min(280, Math.max(1, Math.floor(+$('#ne-lim', el).value || 150))), clientes: $('#ne-cli', el).checked, leads: $('#ne-lea', el).checked,
      assunto: $('#ne-as', el).value.trim().slice(0, 90), dica: { titulo: $('#ne-dt', el).value.trim().slice(0, 90), texto: $('#ne-dx', el).value.trim().slice(0, 500) } });
    const salvar = async extra => {
      const d = { ...ler(), ...(extra || {}), atualizadoEm: new Date().toISOString(), por: String((A.user && A.user.email) || '') };
      if ((d.dica.titulo && !d.dica.texto) || (!d.dica.titulo && d.dica.texto)) { toast('Preencha o título e o texto da dica, ou deixe os dois vazios.', true); return false; }
      if (!d.clientes && !d.leads) { toast('Marque clientes, leads ou os dois.', true); return false; }
      await FB.db.doc('plataforma/novidadesEmail').set(d, { merge: true }); return true;
    };
    $('#ne-sv', el).onclick = async () => { try { if (await salvar()) { toast('Configuração salva.'); tela(el); } } catch (e) { toast('Não foi possível salvar: ' + (e.code || e.message), true); } };
    $('#ne-lg', el).onclick = async () => {
      try {
        if (lig) { if (!(await nxConfirm('Desligar o e-mail mensal de novidades? Se um envio estiver em andamento, ele para onde está.'))) return; if (await salvar({ ligado: false })) { toast('Envio desligado.'); tela(el); } return; }
        const d = ler(), h = hojeBR(), desde = h.dia > d.dia ? seguinte(h.chave) : h.chave;
        if (!(await nxConfirm(`Ligar o e-mail mensal de novidades? O primeiro sai no dia ${d.dia} de ${nomeMes(desde)}, para ${[d.clientes ? 'os clientes' : '', d.leads ? 'os leads com e-mail' : ''].filter(Boolean).join(' e ')}, até ${d.limiteDia} por dia.${temServidor() ? '' : ' Ele só sai depois que o servidor do pacote estiver colado.'}`))) return;
        if (await salvar({ ligado: true, desde })) { try { if (typeof logEq === 'function') logEq('novidades-email', 'ligou o e-mail mensal de novidades'); } catch (e) { } toast('Envio ligado.'); tela(el); }
      } catch (e) { toast('Não foi possível salvar: ' + (e.code || e.message), true); }
    };
    $('#ne-pv', el).onclick = () => previa();
    $('#ne-ts', el).onclick = async () => { const b = $('#ne-ts', el); b.disabled = true; try { const j = await api('teste'); toast('Teste enviado para ' + (j.para || 'o seu e-mail') + '.'); } catch (e) { toast('O teste não saiu: ' + e.message, true); } b.disabled = false; };
    $('#ne-bb', el).onclick = async () => { const v = $('#ne-bq', el).value.trim(); if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) return toast('Digite um e-mail válido.', true);
      try { await api('bloquear', { email: v }); toast('Esse e-mail não recebe mais as novidades.'); tela(el); } catch (e) { toast('Não foi possível: ' + e.message, true); } };
  }
  async function previa(tipo) {
    tipo = tipo || 'cliente';
    modal('Próximo e-mail de novidades', '<div class="ne27-pvw"><p class="hint">Montando a prévia…</p></div>', { size: 'ne27-lg', onMount: async m => {
      const alvo = m.querySelector('.ne27-pvw');
      try {
        const j = await api('previa', { tipo, contar: true }), d = j.destinatarios || {};
        const html = `<div class="ne27-pv-top"><div><b>${E(j.assunto)}</b><div class="hint">Sai no dia ${E(j.diaEnvio)} de ${E(nomeMes(j.mesEnvio))} · conta ${E(j.mesRef)} · ${E(j.itens)} novidade(s), ${E(j.ideias)} ideia(s) pronta(s)</div>
          <div class="hint">Lista agora: ${E(d.clientes || 0)} cliente(s), ${E(d.leads || 0)} lead(s)${d.sair ? `, ${E(d.sair)} fora (pediram para sair)` : ''}</div></div>
          <div class="tabs ne27-pt"><button type="button" data-tp="cliente" class="${tipo === 'cliente' ? 'on' : ''}">Como o cliente vê</button><button type="button" data-tp="lead" class="${tipo === 'lead' ? 'on' : ''}">Como o lead vê</button></div></div>
          ${!j.itens && !j.ideias ? '<div class="ne27-av warn">Por enquanto não há novidade nem ideia pronta nesse mês: se continuar assim, o e-mail não sai.</div>' : ''}
          <iframe class="ne27-if" title="Prévia do e-mail" sandbox=""></iframe>`;
        alvo.innerHTML = html; alvo.querySelector('iframe').srcdoc = j.html;
        $$('[data-tp]', alvo).forEach(b => b.onclick = () => { closeModal(); previa(b.dataset.tp); });
      } catch (e) { alvo.innerHTML = `<p class="hint">Não foi possível montar a prévia: ${E(e.message)}</p>`; }
    } });
  }

  /* ---------- estilo ---------- */
  if (!D.getElementById('ne27-css')) D.head.insertAdjacentHTML('beforeend', `<style id="ne27-css">
.ne27-hero{display:flex;gap:16px;align-items:center;flex-wrap:wrap;background:linear-gradient(150deg,#071331,#0B1D4F 60%,#10307E);color:#fff;border-radius:18px;padding:22px;margin-bottom:14px}
.ne27-hero .ic{width:50px;height:50px;border-radius:14px;display:grid;place-items:center;background:rgba(255,255,255,.12);flex:none}
.ne27-hero .tx{flex:1;min-width:240px}.ne27-hero h2{margin:0 0 4px;color:#fff;font-size:21px}.ne27-hero p{margin:0;color:#C7D4F2;font-size:14px;max-width:720px}
.ne27-st{display:inline-flex;gap:6px;align-items:center;border-radius:99px;padding:6px 12px;font-weight:700;font-size:13px;background:rgba(255,255,255,.12);color:#fff}.ne27-st.on{background:#16A34A}
.ne27-av{display:flex;gap:10px;align-items:flex-start;border-radius:12px;padding:12px 14px;margin-bottom:12px;font-size:14px;background:var(--warn-s,#FEF3C7);color:var(--warn,#92400E)}.ne27-av.bad{background:var(--bad-s,#FEE4E2);color:var(--bad,#B42318)}.ne27-av svg{flex:none;margin-top:1px}
.ne27-nums{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin-bottom:14px}
.ne27-nums div{background:var(--card,#fff);border:1px solid var(--line);border-radius:14px;padding:12px 14px}.ne27-nums b{display:block;font-size:22px;line-height:1.2}.ne27-nums span{font-size:12.5px;color:var(--mut)}
.ne27 h3{display:flex;gap:8px;align-items:center;margin:0 0 10px}
.ne27-two{display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:12px}.ne27-two .panel{margin:0}
.ne27-and{margin-bottom:12px}.ne27-bar{height:10px;border-radius:99px;background:var(--line);overflow:hidden}.ne27-bar i{display:block;height:100%;background:var(--pri)}
.ne27 .btn{display:inline-flex;gap:6px;align-items:center}.btn.ne27-off{background:var(--bad)!important;border-color:var(--bad)!important;color:#fff!important}
.ne27-sl{list-style:none;margin:10px 0 0;padding:0;max-height:240px;overflow:auto}.ne27-sl li{display:flex;justify-content:space-between;gap:8px;padding:7px 0;border-top:1px solid var(--line2,var(--line));font-size:13.5px}.ne27-sl span{color:var(--mut);font-size:12.5px}
.ne27-pv-top{display:flex;gap:12px;align-items:flex-start;justify-content:space-between;flex-wrap:wrap;margin-bottom:10px}.ne27-pt{margin:0}
.modal.ne27-lg{max-width:860px;width:100%}
.ne27-if{width:100%;height:62vh;border:1px solid var(--line);border-radius:12px;background:#F3F6FB}
</style>`);

  W.NE27 = { tela: () => go(V), estado: () => ST };
})();
