/* =====================================================================
   Sessões e acessos (27/12/2026, pedido da Wevellen, itens 12 e 13)
   - Desconectar todas as sessões de um usuário: um clique derruba o login dele em todos os aparelhos
     (celular roubado, senha vazada, funcionário que saiu). Exige motivo e fica registrado.
   - Acesso temporário com aprovação: quando a pessoa do RH perdeu o acesso ao e-mail da verificação em
     duas etapas, a equipe pede e só a proprietária aprova. O link vale 1 hora, uma entrada só, só para
     aquele login, e a pessoa ainda precisa da própria senha.
   Quem faz o trabalho é o servidor do Nexum Pay (rotas /api/dono/seg*, pacote COLAR-TUDO-27-dez-v18, item 3),
   que já tem o acesso de administrador do Firebase. Sem o item 3 colado, a tela avisa e nada muda.
   Item 'segacesso' no menu (Atendimento): proprietária, Suporte e Coordenação.
   Voltar: tirar a linha <script src="seguranca-sessoes-27dez.js"> do index.html.
   ===================================================================== */
(function () {
  'use strict';
  if (typeof NAV === 'undefined' || typeof go !== 'function' || typeof modal !== 'function' || window.__segAc27) return;
  window.__segAc27 = true;
  const W = window, D = document, V = 'segacesso', TIT = 'Sessões e acessos';
  const ok = (f) => { try { return f(); } catch (e) { self.__eng && __eng(e); return undefined; } };
  const E = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const SV = (d, w) => `<svg viewBox="0 0 24 24" width="${w || 18}" height="${w || 18}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const IC = {
    escudo: '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/><path d="m9 12 2 2 4-4"/>',
    sair: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
    chave: '<circle cx="8" cy="15" r="4"/><path d="m11 12 9-9M17 6l3 3M15 8l2 2"/>',
    busca: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    copiar: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1"/>',
    ok: '<path d="m5 12 5 5 9-10"/>', x: '<path d="M18 6 6 18M6 6l12 12"/>', relogio: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    alerta: '<path d="M12 3 2 20h20z"/><path d="M12 10v4M12 17h.01"/>', lista: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>'
  };
  const dh = (ms) => (ms ? new Date(ms).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }).replace(',', '') : '—');
  const TIPO = (x) => x.tipo === 'rh' ? ({ admin: 'RH · administrador', rh: 'RH', gestor: 'RH · gestor', leitura: 'RH · só leitura' }[x.role] || 'RH') : x.tipo === 'colab' ? 'Funcionário (Portal)' : x.tipo === 'ponto' ? 'Só ponto (celular da loja)' : 'Outro login';
  const ST = { pendente: ['Aguardando a proprietária', 'warn'], aprovado: ['Link aprovado (1 hora)', 'ok'], usado: ['Usado', ''], recusado: ['Recusado', 'bad'], cancelado: ['Cancelado', ''], vencido: ['Vencido', ''], bloqueado: ['Bloqueado (tentativas erradas)', 'bad'] };
  const ACAO = { desconectar: 'Desconectou de todos os aparelhos', 'temp-pedido': 'Pediu acesso temporário', 'temp-aprovado': 'Aprovou acesso temporário', 'temp-recusado': 'Recusou acesso temporário', 'temp-link-desfeito': 'Desfez o link aprovado', 'temp-cancelado': 'Cancelou o pedido', 'temp-usado': 'Entrou com o link', 'temp-outro-login': 'Tentou usar o link com outro login', 'temp-bloqueado': 'Link bloqueado por tentativas erradas' };
  const ehDono = () => ok(() => A.papel === 'dono' && (typeof papelAtual !== 'function' || papelAtual() === 'dono'));

  /* ---------------- servidor do Nexum Pay ---------------- */
  let payUrl = '';
  async function urlPay() {
    if (payUrl) return payUrl;
    try { const x = await FB.db.doc('plataforma/publico').get(); payUrl = String((x.exists && x.data().payUrl) || '').replace(/\/+$/, ''); } catch (er) { /* segue */ }
    if (!payUrl) { try { const j = await (await fetch('https://pay.nexumdp.com.br/api.json', { cache: 'no-store' })).json(); payUrl = String(j.api || '').replace(/\/+$/, ''); } catch (er) { /* segue */ } }
    return payUrl;
  }
  let semServidor = false;
  async function api(rota, d) {
    const u = await urlPay(); if (!u) throw new Error('O servidor do Nexum Pay ainda não foi ligado.');
    const tok = await FB.auth.currentUser.getIdToken();
    let r;
    try { r = await fetch(`${u}/api/dono/${rota}`, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + tok }, body: JSON.stringify(d || {}) }); }
    catch (er) { throw new Error('Sem conexão com o servidor do Nexum Pay. Tente de novo.'); }
    let j = {}; try { j = await r.json(); } catch (er) { /* sem corpo */ }
    if (r.status === 404 && /Rota não existe/i.test(j.erro || '')) { semServidor = true; throw new Error('Falta colar o servidor novo do Nexum Pay (pacote COLAR-TUDO-27-dez-v18, item 3). Sem ele estas ferramentas não funcionam.'); }
    if (!r.ok) throw Object.assign(new Error(j.erro || 'O servidor não respondeu. Tente de novo.'), { status: r.status, codigo: j.codigo });
    return j;
  }
  W.SEG27 = { api };

  /* ---------------- estilo (prefixo sg27-) ---------------- */
  if (!D.getElementById('sg27-css')) D.head.insertAdjacentHTML('beforeend', `<style id="sg27-css">
.sg27 .sg27-hd{display:flex;gap:14px;align-items:flex-start;background:linear-gradient(120deg,#0B1E4A,#123A8C);color:#fff;border-radius:14px;padding:18px 20px;margin-bottom:16px}
.sg27 .sg27-hd .i{width:44px;height:44px;border-radius:12px;background:rgba(255,255,255,.12);display:flex;align-items:center;justify-content:center;flex:none}
.sg27 .sg27-hd h2{margin:0 0 4px;font-size:19px;color:#fff}.sg27 .sg27-hd p{margin:0;opacity:.85;font-size:13.5px;line-height:1.5}
.sg27 .panel h3{display:flex;gap:8px;align-items:center;margin:0 0 6px;font-size:16px}
.sg27 .sg27-f{display:flex;gap:10px;flex-wrap:wrap;align-items:flex-end;margin:12px 0}.sg27 .sg27-f label{font-size:12.5px;color:#5B6B8C;display:block;margin-bottom:4px}
.sg27 .sg27-f .inp{min-width:220px}
.sg27 table{width:100%;border-collapse:collapse;font-size:13.5px}.sg27 th,.sg27 td{text-align:left;padding:8px 10px;border-bottom:1px solid #E6EBF5;vertical-align:middle}
.sg27 th{font-size:12px;color:#5B6B8C;font-weight:600;text-transform:uppercase;letter-spacing:.03em}
.sg27 td .sg27-s{font-size:12px;color:#5B6B8C}.sg27 .sg27-ac{display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end}
.sg27 .pill.ok{background:#E6F6EE;color:#137A4B}.sg27 .pill.warn{background:#FFF4E0;color:#9A5B00}.sg27 .pill.bad{background:#FDECEF;color:#B4233C}
.sg27 .sg27-vz{padding:14px;color:#5B6B8C;font-size:13.5px}.sg27 .sg27-av{background:#FFF8E8;border:1px solid #F3D9A4;color:#6B4A00;border-radius:10px;padding:10px 12px;font-size:13px;margin:10px 0}
.sg27m .sg27-lk{display:flex;gap:8px}.sg27m .sg27-lk input{flex:1;font-family:ui-monospace,Menlo,monospace;font-size:12.5px}
.sg27m ul{margin:8px 0 0 18px;padding:0;font-size:13.5px;line-height:1.55}.sg27m .sg27-al{background:#FDECEF;color:#7A1426;border-radius:10px;padding:10px 12px;font-size:13px;margin:10px 0}
.sg27m textarea{width:100%}
</style>`);

  /* ---------------- tela ---------------- */
  const EST = { busca: null, empresa: '', q: '', tenant: '', pedidos: null, eu: null };
  function opcoesEmpresas() { return ok(() => (A.tenants || []).slice().sort((a, b) => String(a.nome).localeCompare(String(b.nome))).map((t) => `<option value="${E(t.id)}" ${t.id === EST.tenant ? 'selected' : ''}>${E(t.nome)}${t.cnpj ? ' · ' + E(t.cnpj) : ''}</option>`).join('')) || ''; }

  async function vSeg(el) {
    el.innerHTML = `<div class="sg27">
<div class="sg27-hd"><div class="i">${SV(IC.escudo, 24)}</div><div><h2>${TIT}</h2><p>Derrube o login de alguém em todos os aparelhos ou libere uma entrada de uso único para quem perdeu o acesso ao e-mail da verificação em duas etapas. Toda ação pede motivo e fica registrada, e a empresa vê na auditoria dela.</p></div></div>
<div id="sg27-sv"></div>
<section class="panel"><h3>${SV(IC.busca)}Procurar o login</h3>
<p class="hint" style="margin:0">Escolha a empresa para ver todos os logins dela (RH, celular de ponto e funcionários do Portal) ou digite o e-mail do login.</p>
<form class="sg27-f" id="sg27-bf"><span><label for="sg27-emp">Empresa</label><select class="inp" id="sg27-emp"><option value="">Escolha a empresa</option>${opcoesEmpresas()}</select></span>
<span><label for="sg27-q">ou e-mail do login</label><input class="inp" id="sg27-q" type="email" autocomplete="off" placeholder="nome@empresa.com.br" value="${E(EST.q)}"></span>
<button class="btn" type="submit">${SV(IC.busca)}Procurar</button></form>
<div id="sg27-res"></div></section>
<section class="panel"><h3>${SV(IC.chave)}Acesso temporário (verificação em duas etapas)</h3>
<p class="hint" style="margin:0">Use quando a pessoa do RH não consegue receber o código porque perdeu o celular ou o acesso ao e-mail. Procure o login acima e toque em "Pedir acesso temporário". ${ehDono() ? 'Você aprova aqui e recebe um link de uso único que vale 1 hora.' : 'A proprietária aprova e manda o link para a pessoa.'}</p>
<div id="sg27-ped" style="margin-top:12px"><div class="sg27-vz">Carregando os pedidos…</div></div></section>
${ehDono() ? `<section class="panel"><h3>${SV(IC.lista)}Histórico</h3><p class="hint" style="margin:0">As últimas 100 ações destas ferramentas.</p><div id="sg27-hist" style="margin-top:10px"><button class="btn sec sm" id="sg27-vh">Ver o histórico</button></div></section>` : ''}
</div>`;
    const f = el.querySelector('#sg27-bf');
    f.onsubmit = (ev) => { ev.preventDefault(); EST.tenant = el.querySelector('#sg27-emp').value; EST.q = el.querySelector('#sg27-q').value.trim(); procurar(el); };
    el.querySelector('#sg27-emp').onchange = (ev) => { EST.tenant = ev.target.value; EST.q = ''; el.querySelector('#sg27-q').value = ''; if (EST.tenant) procurar(el); };
    const vh = el.querySelector('#sg27-vh'); if (vh) vh.onclick = () => historico(el);
    if (EST.busca) desenharBusca(el); else if (EST.tenant || EST.q) procurar(el);
    pedidos(el);
  }

  async function procurar(el) {
    const box = el.querySelector('#sg27-res'); if (!box) return;
    if (!EST.tenant && !EST.q) { box.innerHTML = '<div class="sg27-vz">Escolha a empresa ou digite o e-mail.</div>'; return; }
    box.innerHTML = '<div class="sg27-vz">Procurando…</div>';
    try { EST.busca = await api('segBuscar', EST.q ? { q: EST.q } : { tenantId: EST.tenant }); desenharBusca(el); }
    catch (er) { EST.busca = null; box.innerHTML = `<div class="sg27-av">${SV(IC.alerta, 16)} ${E(er.message)}</div>`; }
  }

  function desenharBusca(el) {
    const box = el.querySelector('#sg27-res'); if (!box || !EST.busca) return;
    const l = EST.busca.itens || [];
    if (!l.length) { box.innerHTML = '<div class="sg27-vz">Nenhum login encontrado.</div>'; return; }
    box.innerHTML = `<div style="overflow-x:auto"><table><thead><tr><th>Login</th><th>Tipo</th><th>Empresa</th><th></th></tr></thead><tbody>${l.map((x, i) => `<tr>
<td><b>${E(x.nome || x.email || x.uid)}</b>${x.nome && x.email ? `<div class="sg27-s">${E(x.email)}</div>` : ''}${x.ativo === false ? '<div class="sg27-s">Login desativado na empresa</div>' : ''}${x.sairAntes ? `<div class="sg27-s">Desconectado em ${dh(x.sairAntes)}</div>` : ''}</td>
<td>${E(TIPO(x))}${x.exige2 ? '<div class="sg27-s">Pede o código do e-mail</div>' : ''}</td><td>${E(x.empresa || '—')}</td>
<td><div class="sg27-ac"><button class="btn danger sm" data-sgd="${i}">${SV(IC.sair, 16)}Desconectar</button>${x.tipo === 'rh' && x.exige2 && x.ativo !== false ? `<button class="btn sec sm" data-sgt="${i}">${SV(IC.chave, 16)}Pedir acesso temporário</button>` : ''}</div></td></tr>`).join('')}</tbody></table></div>`;
    box.querySelectorAll('[data-sgd]').forEach((b) => (b.onclick = () => desconectar(el, l[+b.dataset.sgd])));
    box.querySelectorAll('[data-sgt]').forEach((b) => (b.onclick = () => pedirTemp(el, l[+b.dataset.sgt])));
  }

  function desconectar(el, x) {
    const nome = x.nome || x.email || 'este login';
    modal('Desconectar de todos os aparelhos', `<p style="margin-top:0"><b>${E(nome)}</b>${x.email && x.nome ? ` (${E(x.email)})` : ''}${x.empresa ? ` · ${E(x.empresa)}` : ''}</p>
<ul><li>O login sai na hora do NEXUM RH e do Portal que estiverem abertos.</li><li>Em qualquer outro lugar, o login para de funcionar em até 1 hora e não renova.</li><li>A senha não muda. Se ela vazou, mande o link de troca de senha pela Central de solução depois de desconectar.</li><li>Funcionário que saiu: peça também ao RH da empresa para desativar o login dele.</li></ul>
<label class="hint" for="sg27-mo" style="display:block;margin:12px 0 4px">Motivo (fica registrado e aparece na auditoria da empresa)</label>
<textarea class="inp" id="sg27-mo" rows="3" maxlength="300" placeholder="Ex.: celular roubado, cliente pediu por telefone às 14h"></textarea>
<p id="sg27-er" role="alert" style="color:#B4233C;margin:8px 0 0;min-height:1em"></p>`, { size: 'lg', foot: `<button class="btn sec" data-close>Cancelar</button><button class="btn danger" id="sg27-ok">${SV(IC.sair, 16)}Desconectar de todos os aparelhos</button>`, onMount: (m) => {
      m.classList.add('sg27m');
      const b = m.querySelector('#sg27-ok'), er = (t) => (m.querySelector('#sg27-er').textContent = t || '');
      b.onclick = async () => {
        const mo = m.querySelector('#sg27-mo').value.trim();
        if (mo.length < 10) return er('Escreva o motivo com pelo menos 10 letras.');
        b.disabled = true; er('');
        try { await api('segDesconectar', { uid: x.uid, motivo: mo }); closeModal(true); toast(`${nome} foi desconectado de todos os aparelhos.`); ok(() => typeof logEq === 'function' && logEq('seg-desconectar-tela', `${nome}: ${mo}`)); if (EST.tenant || EST.q) procurar(el); }
        catch (e2) { er(e2.message); b.disabled = false; }
      };
    } });
  }

  function pedirTemp(el, x) {
    const nome = x.nome || x.email;
    modal('Pedir acesso temporário', `<p style="margin-top:0"><b>${E(nome)}</b>${x.email && x.nome ? ` (${E(x.email)})` : ''}${x.empresa ? ` · ${E(x.empresa)}` : ''}</p>
<ul><li>${ehDono() ? 'Depois de pedir, você aprova na lista de pedidos.' : 'A proprietária recebe o pedido e aprova ou recusa.'}</li><li>Aprovado, sai um link que vale 1 hora e uma entrada só, só para este login.</li><li>A pessoa ainda precisa da própria senha. O link só pula o código do e-mail naquela entrada.</li><li>Confirme antes que quem pediu é mesmo a pessoa do login (por exemplo, ligando para o telefone da empresa).</li></ul>
<label class="hint" for="sg27-mt" style="display:block;margin:12px 0 4px">Motivo e como você confirmou quem é a pessoa</label>
<textarea class="inp" id="sg27-mt" rows="3" maxlength="300" placeholder="Ex.: perdeu o celular onde lia o e-mail; confirmei ligando para o telefone da empresa"></textarea>
<p id="sg27-er2" role="alert" style="color:#B4233C;margin:8px 0 0;min-height:1em"></p>`, { size: 'lg', foot: `<button class="btn sec" data-close>Cancelar</button><button class="btn" id="sg27-tok">${SV(IC.chave, 16)}Pedir acesso</button>`, onMount: (m) => {
      m.classList.add('sg27m');
      const b = m.querySelector('#sg27-tok'), er = (t) => (m.querySelector('#sg27-er2').textContent = t || '');
      b.onclick = async () => {
        const mo = m.querySelector('#sg27-mt').value.trim();
        if (mo.length < 10) return er('Escreva o motivo com pelo menos 10 letras.');
        b.disabled = true; er('');
        try { await api('segTempPedir', { uid: x.uid, motivo: mo }); closeModal(true); toast(ehDono() ? 'Pedido criado. Aprove na lista de pedidos.' : 'Pedido enviado à proprietária.'); pedidos(el); atualizarBadge(); }
        catch (e2) { er(e2.message); b.disabled = false; }
      };
    } });
  }

  async function pedidos(el) {
    const box = el.querySelector('#sg27-ped'); if (!box) return;
    let r;
    try { r = await api('segTempLista', {}); } catch (er) { box.innerHTML = `<div class="sg27-av">${SV(IC.alerta, 16)} ${E(er.message)}</div>`; const sv = el.querySelector('#sg27-sv'); if (sv && semServidor) sv.innerHTML = `<div class="sg27-av">${SV(IC.alerta, 16)} ${E(er.message)}</div>`; return; }
    const l = r.itens || [], dona = !!r.dona;
    if (!l.length) { box.innerHTML = '<div class="sg27-vz">Nenhum pedido ainda.</div>'; return; }
    box.innerHTML = `<div style="overflow-x:auto"><table><thead><tr><th>Login</th><th>Pedido</th><th>Situação</th><th></th></tr></thead><tbody>${l.map((x, i) => {
      const st = ST[x.status] || [x.status, ''], a = x.alvo || {};
      const det = x.status === 'aprovado' ? `vale até ${dh(x.expira)}` : x.status === 'usado' ? `entrou em ${dh(x.usadoEm)}` : x.status === 'recusado' ? `${E(x.recusaMotivo)}` : '';
      const bts = [];
      if (dona && x.status === 'pendente') bts.push(`<button class="btn sm" data-sga="${i}">${SV(IC.ok, 16)}Aprovar</button>`, `<button class="btn sec sm" data-sgr="${i}">${SV(IC.x, 16)}Recusar</button>`);
      if (dona && x.status === 'aprovado') bts.push(`<button class="btn sec sm" data-sgr="${i}">${SV(IC.x, 16)}Desfazer o link</button>`);
      if (!dona && ['pendente', 'aprovado'].includes(x.status)) bts.push(`<button class="btn sec sm" data-sgc="${i}">Cancelar</button>`);
      return `<tr><td><b>${E(a.nome || a.email)}</b>${a.nome && a.email ? `<div class="sg27-s">${E(a.email)}</div>` : ''}${a.empresa ? `<div class="sg27-s">${E(a.empresa)}</div>` : ''}</td>
<td>${E(x.motivo)}<div class="sg27-s">${E((x.pedidoPor || {}).nome || '')} · ${dh(x.pedidoEm)}</div></td>
<td><span class="pill ${st[1]}">${E(st[0])}</span>${det ? `<div class="sg27-s">${det}</div>` : ''}</td><td><div class="sg27-ac">${bts.join('')}</div></td></tr>`;
    }).join('')}</tbody></table></div>`;
    box.querySelectorAll('[data-sga]').forEach((b) => (b.onclick = () => aprovar(el, l[+b.dataset.sga], b)));
    box.querySelectorAll('[data-sgr]').forEach((b) => (b.onclick = () => recusar(el, l[+b.dataset.sgr])));
    box.querySelectorAll('[data-sgc]').forEach((b) => (b.onclick = async () => { b.disabled = true; try { await api('segTempCancelar', { id: l[+b.dataset.sgc].id }); toast('Pedido cancelado.'); pedidos(el); } catch (er) { toast(er.message, true); b.disabled = false; } }));
  }

  async function aprovar(el, x, btn) {
    const a = x.alvo || {};
    const sim = await new Promise((res) => { if (typeof confirmar !== 'function') return res(W.confirm('Aprovar o acesso temporário?')); confirmar(`Aprovar uma entrada de uso único, por 1 hora, para <b>${E(a.nome || a.email)}</b>${a.empresa ? ' (' + E(a.empresa) + ')' : ''}?<br><br>Motivo da equipe: ${E(x.motivo)}`, () => res(true), 'Aprovar', false); setTimeout(() => { const ov = D.querySelector('#modal-root .ov'); if (ov) { const obs = new MutationObserver(() => { if (!D.body.contains(ov)) { obs.disconnect(); res(false); } }); obs.observe(D.getElementById('modal-root'), { childList: true }); } }, 0); });
    if (!sim) return;
    btn.disabled = true;
    let r; try { r = await api('segTempAprovar', { id: x.id }); } catch (er) { toast(er.message, true); btn.disabled = false; return; }
    pedidos(el); atualizarBadge();
    modal('Link de acesso temporário', `<div class="sg27-al">${SV(IC.alerta, 16)} Este link aparece só agora e não fica guardado em lugar nenhum. Copie e mande direto para ${E(a.nome || a.email)}.</div>
<div class="sg27-lk"><input class="inp" id="sg27-lk" readonly value="${E(r.link)}" aria-label="Link de acesso temporário"><button class="btn" id="sg27-cp">${SV(IC.copiar, 16)}Copiar</button></div>
<ul><li>Vale até <b>${dh(r.expira)}</b> e serve para uma entrada só.</li><li>Só funciona com o login <b>${E(a.email)}</b>: a pessoa abre o link, entra com o e-mail e a senha dela, e o sistema não pede o código desta vez.</li><li>Nas próximas entradas o código volta a ser pedido. Se o e-mail mudou de vez, o administrador da empresa troca o e-mail do login ou desliga a verificação para ela.</li><li>Se mandou para a pessoa errada, toque em "Desfazer o link" na lista.</li></ul>`, { size: 'lg', foot: '<button class="btn sec" data-close>Fechar</button>', onMount: (m) => {
      m.classList.add('sg27m');
      const inp = m.querySelector('#sg27-lk');
      m.querySelector('#sg27-cp').onclick = () => navigator.clipboard.writeText(inp.value).then(() => toast('Link copiado.'), () => { inp.select(); toast('Selecione o link e copie.', true); });
    }, onClose: () => { /* o link não volta a aparecer */ } });
  }

  function recusar(el, x) {
    const desfazer = x.status === 'aprovado', a = x.alvo || {};
    modal(desfazer ? 'Desfazer o link aprovado' : 'Recusar o pedido', `<p style="margin-top:0">${E(a.nome || a.email)}${a.empresa ? ' · ' + E(a.empresa) : ''}</p>
<label class="hint" for="sg27-rm" style="display:block;margin:0 0 4px">Motivo (a equipe vê)</label><textarea class="inp" id="sg27-rm" rows="3" maxlength="300"></textarea>
<p id="sg27-er3" role="alert" style="color:#B4233C;margin:8px 0 0;min-height:1em"></p>`, { size: 'sm', foot: `<button class="btn sec" data-close>Voltar</button><button class="btn danger" id="sg27-rok">${desfazer ? 'Desfazer o link' : 'Recusar'}</button>`, onMount: (m) => {
      m.classList.add('sg27m');
      const b = m.querySelector('#sg27-rok'), er = (t) => (m.querySelector('#sg27-er3').textContent = t || '');
      b.onclick = async () => {
        const mo = m.querySelector('#sg27-rm').value.trim();
        if (mo.length < 10) return er('Escreva o motivo com pelo menos 10 letras.');
        b.disabled = true;
        try { await api('segTempRecusar', { id: x.id, motivo: mo }); closeModal(true); toast(desfazer ? 'Link desfeito: ele não funciona mais.' : 'Pedido recusado.'); pedidos(el); atualizarBadge(); }
        catch (e2) { er(e2.message); b.disabled = false; }
      };
    } });
  }

  async function historico(el) {
    const box = el.querySelector('#sg27-hist'); if (!box) return;
    box.innerHTML = '<div class="sg27-vz">Carregando…</div>';
    try {
      const r = await api('segHistorico', {}), l = r.itens || [];
      box.innerHTML = l.length ? `<div style="overflow-x:auto"><table><thead><tr><th>Quando</th><th>Quem</th><th>O quê</th><th>Login</th><th>Motivo</th></tr></thead><tbody>${l.map((x) => `<tr><td>${dh(x.em)}</td><td>${E((x.por || {}).nome || (x.por || {}).email || '')}</td><td>${E(ACAO[x.acao] || x.acao)}</td><td>${E((x.alvo || {}).nome || (x.alvo || {}).email || '')}${(x.alvo || {}).empresa ? `<div class="sg27-s">${E(x.alvo.empresa)}</div>` : ''}</td><td>${E(x.motivo || x.det || '')}</td></tr>`).join('')}</tbody></table></div>` : '<div class="sg27-vz">Nada registrado ainda.</div>';
    } catch (er) { box.innerHTML = `<div class="sg27-av">${E(er.message)}</div>`; }
  }

  /* ---------------- contador de pedidos no menu (só a proprietária) ---------------- */
  async function atualizarBadge() {
    if (!ok(() => FB_ON && A.user && ehDono()) || semServidor) return;
    const b = D.querySelector(`.side .nav button[data-v="${V}"]`); if (!b) return;
    let n = 0; try { n = (await api('segEu', {})).pendentes || 0; } catch (er) { return; }
    let s = b.querySelector('.bdg'); if (!s) { b.insertAdjacentHTML('beforeend', '<span class="bdg"></span>'); s = b.querySelector('.bdg'); }
    s.textContent = n || '';
  }
  setTimeout(atualizarBadge, 8000); setInterval(atualizarBadge, 180000);

  /* ---------------- menu ---------------- */
  if (typeof ICO === 'object') ICO[V] = IC.escudo;
  if (!NAV.some((n) => n[0] === V)) { let i = NAV.findIndex((n) => n[0] === 'resolver'); if (i < 0) i = NAV.findIndex((n) => n[0] === 'sup'); NAV.splice(i < 0 ? NAV.length : i + 1, 0, [V, TIT]); }
  if (typeof PAPEL_NX === 'object') ['suporte', 'coordenador'].forEach((k) => { const l = PAPEL_NX[k] && PAPEL_NX[k][1]; if (Array.isArray(l) && !l.includes(V)) l.push(V); });
  if (typeof MENU_GRUPOS !== 'undefined') { const g = MENU_GRUPOS.find((x) => x[0] === 'ATENDIMENTO'); if (g && !g[1].includes(V)) { let k = g[1].indexOf('resolver'); if (k < 0) k = g[1].indexOf('sup'); g[1].splice(k < 0 ? g[1].length : k + 1, 0, V); } }
  { const _go = go; go = function (v, ms) {
    if (v !== V) return _go.apply(this, arguments);
    if (typeof podeVer === 'function' && !podeVer(V)) return _go.apply(this, arguments);
    A.view = V; D.querySelectorAll('.side .nav button[data-v]').forEach((b) => b.classList.toggle('on', b.dataset.v === V));
    const sd = D.getElementById('side'); if (sd) sd.classList.remove('open'); const tv = D.getElementById('t-view'); if (tv) tv.textContent = TIT;
    const el = D.getElementById('view'); if (!el) return; el.innerHTML = ''; vSeg(el); const c = D.querySelector('.content'); if (c && !ms) c.scrollTop = 0;
  }; }
  setTimeout(() => ok(() => { if (A.user && D.getElementById('view') && !D.querySelector(`.side .nav button[data-v="${V}"]`) && (typeof podeVer !== 'function' || podeVer(V)) && typeof renderApp === 'function') renderApp(); }), 0);
})();
