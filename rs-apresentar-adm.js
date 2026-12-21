/* =====================================================================
   Painel do Dono (21/12): Apresentar candidato puxando do Recrutamento
   Em Seleção terceirizada, o "+ Apresentar candidato" abre a lista dos candidatos da NEXUM Seleção no
   Recrutamento (recrutamento.nexumdp.com.br), com as vagas em que cada um se inscreveu, as áreas de
   interesse, a etapa e a nota da OLY. Escolha um ou mais, confira a vaga e o parecer e apresente.
   A opção de digitar à mão continua na aba "Digitar à mão".
   A lista vem do servidor do NEXUM RH (rota /api/rs/candidatos), que só responde para a proprietária e
   para a equipe de RH. No pedido fica o mesmo que antes (nome, contato, vaga e parecer): a empresa
   cliente não vê a cidade nem a nota da OLY (o parecer pronto não leva nenhuma das duas).
   Para voltar como era: apague a linha <script src="rs-apresentar-adm.js..."> do index.html.
   ===================================================================== */
(function () {
  'use strict';
  if (typeof vRst !== 'function' || typeof modal !== 'function' || typeof FB === 'undefined') return;
  const ETAPA = { inscrito: 'Inscrito', triagem: 'Triagem', teste: 'Teste', entrevista: 'Entrevista', aprovado: 'Aprovado', reprovado: 'Reprovado', desistiu: 'Desistiu' };
  const ORDEM = { aprovado: 5, entrevista: 4, teste: 3, triagem: 2, inscrito: 1, reprovado: 0, desistiu: 0 };
  const FIM = ['reprovado', 'desistiu'];
  const norm = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\(a\)|\(o\)/g, '').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim();
  const soDig2 = s => String(s || '').replace(/\D/g, '');
  const base = () => (typeof IA68 === 'function' ? IA68() : String(window.NEXUM_IA_URL || 'https://nexumrh.wevellenerrera21.workers.dev').replace(/\/+$/, ''));
  let cache = null; // { em, dados }

  async function buscar(forcar) {
    if (!forcar && cache && Date.now() - cache.em < 120000) return cache.dados;
    const tk = await FB.auth.currentUser.getIdToken(); let r;
    try { r = await fetch(base() + '/api/rs/candidatos', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + tk }, body: '{}' }); }
    catch (e) { throw new Error('O servidor do NEXUM RH não respondeu. Confira a internet e tente de novo.'); }
    const j = await r.json().catch(() => ({}));
    if (!r.ok) {
      const msg = (j.error && j.error.message) || '';
      if (r.status === 404 || r.status === 405) throw new Error('O servidor do NEXUM RH ainda não tem esta função. Cole o servidor novo (pacote COLAR-TUDO-21-dez-v4, item 1).');
      if (/RS_SERVICE_ACCOUNT/.test(msg)) throw new Error('Falta o segredo RS_SERVICE_ACCOUNT no servidor do NEXUM RH (conta de serviço do Recrutamento). O passo a passo está no pacote COLAR-TUDO-21-dez-v4.');
      throw new Error(msg || 'Erro ' + r.status + ' ao buscar os candidatos.');
    }
    cache = { em: Date.now(), dados: j }; return j;
  }

  /* ---------- quais vagas do Recrutamento são deste pedido ---------- */
  function vagasDoPedido(p, d) {
    const cls = new Set((d.clientes || []).filter(c => c.pedidoId === p.id).map(c => c.id));
    const cargos = (p.vagas || []).map(v => norm(v.cargo)).filter(Boolean);
    const casa = t => { const n = norm(t); return !!n && cargos.some(c => c && (n.includes(c) || c.includes(n))); };
    return new Set((d.vagas || []).filter(v => (v.clienteId && cls.has(v.clienteId)) || (!cls.size && casa(v.titulo))).map(v => v.id));
  }
  // vaga do pedido que mais combina com a vaga do Recrutamento
  function vagaPedidoPara(p, titulo) {
    const ls = (p.vagas || []).map(v => [v.cargo + (v.loja ? ' · ' + v.loja : ''), norm(v.cargo)]); if (!ls.length) return 'Outra';
    const n = norm(titulo); const ach = n && ls.find(x => x[1] && (n.includes(x[1]) || x[1].includes(n)));
    if (ach) return ach[0];
    const pal = new Set(n.split(' ').filter(w => w.length > 3)); let melhor = null, pts = 0;
    ls.forEach(x => { const k = x[1].split(' ').filter(w => pal.has(w)).length; if (k > pts) { pts = k; melhor = x[0]; } });
    return melhor || ls[0][0];
  }
  function jaApresentado(p, c) {
    const ids = new Set(c.apps.map(a => a.appId)), tel = soDig2(c.telefone), em = String(c.email || '').toLowerCase(), nm = norm(c.nome);
    return (p.candidatos || []).some(x => (x.appId && ids.has(x.appId)) || (em && String(x.email || '').toLowerCase() === em) || (tel.length >= 10 && soDig2(x.telefone) === tel) || (!x.appId && nm && norm(x.nome) === nm));
  }
  function parecerPronto(c, ap) {
    const partes = [];
    // sem cidade, contato e nota da OLY: o parecer é o que a empresa cliente vê
    if (c.cargo) partes.push(`Última experiência: ${c.cargo}.`);
    if (ap && ap.resumoOly) partes.push(ap.resumoOly.replace(/\s+$/, '') + (/[.!?]$/.test(ap.resumoOly.trim()) ? '' : '.'));
    else if (c.resumo) partes.push(c.resumo.replace(/\s+$/, '') + (/[.!?]$/.test(c.resumo.trim()) ? '' : '.'));
    if ((c.habilidades || []).length) partes.push(`Habilidades: ${c.habilidades.slice(0, 5).join(', ')}.`);
    if ((c.interesses || []).length) partes.push(`Áreas de interesse: ${c.interesses.join(', ')}.`);
    return partes.join(' ').slice(0, 600);
  }

  const CSS = `.rsap{max-width:880px}.rsap .modal-b{max-height:calc(100vh - 210px);overflow:auto}
  .rsap-tabs{display:flex;gap:6px;margin:0 0 14px;border-bottom:1px solid var(--line)}.rsap-tabs button{background:none;border:0;border-bottom:2px solid transparent;padding:8px 12px;font:inherit;font-weight:600;color:var(--mut);cursor:pointer}.rsap-tabs button.on{color:var(--pri);border-bottom-color:var(--pri)}
  .rsap-f{display:grid;grid-template-columns:1fr 240px;gap:8px;margin-bottom:6px}@media(max-width:640px){.rsap-f{grid-template-columns:1fr}}
  .rsap-ls{display:flex;flex-direction:column;gap:8px;margin-top:10px}
  .rsap-c{display:flex;gap:10px;align-items:flex-start;border:1px solid var(--line);border-radius:12px;padding:10px 12px;cursor:pointer;background:var(--card)}.rsap-c:hover{border-color:var(--pri)}.rsap-c.sel{border-color:var(--pri);background:var(--pri-s)}.rsap-c.off{opacity:.55;cursor:default}
  .rsap-c input{margin-top:4px;flex:none;width:16px;height:16px}.rsap-c .t{flex:1;min-width:0}.rsap-c .nm{font-weight:700}.rsap-c .ln{font-size:12.5px;color:var(--mut);margin-top:2px}
  .rsap-c .pp{display:flex;flex-wrap:wrap;gap:4px;margin-top:6px;align-items:center}.rsap-c .pp>span.l{font-size:11.5px;color:var(--mut);margin-right:2px}
  .rsap-p{display:inline-flex;gap:4px;align-items:center;font-size:12px;padding:2px 8px;border-radius:999px;background:var(--line2);color:var(--txt)}.rsap-p b{font-weight:700}.rsap-p.v{background:var(--pri-s);color:var(--pri-d)}
  .rsap-n{flex:none;text-align:right;line-height:1.1}.rsap-n b{display:block;font-size:18px}.rsap-n span{font-size:11px;color:var(--mut)}
  .rsap-s{border-top:1px solid var(--line);margin-top:14px;padding-top:12px}.rsap-s h4{margin:0 0 8px;font-size:14px}
  .rsap-i{border:1px solid var(--line);border-radius:12px;padding:10px 12px;margin-bottom:8px}.rsap-i .row{gap:8px}
  .rsap-vz{padding:18px;text-align:center;color:var(--mut);border:1px dashed var(--line);border-radius:12px}
  .rsap-av{padding:10px 12px;border-radius:10px;background:var(--warn-s);color:var(--txt);font-size:13px;margin:0 0 10px}`;
  if (!document.getElementById('rsap-css')) { const st = document.createElement('style'); st.id = 'rsap-css'; st.textContent = CSS; document.head.appendChild(st); }

  /* ---------- gravar no pedido (lê de novo para não perder o que outra pessoa gravou) ---------- */
  async function gravar(p, novos, el) {
    const ref = FB.db.doc(`rsTerceirizado/${p.id}`);
    const s = await ref.get(); const at = s.exists ? (s.data() || {}) : p;
    const st = (at.status || 'novo') === 'novo' ? 'andamento' : at.status;
    await ref.update({ candidatos: [...(at.candidatos || []), ...novos], status: st, atualizadoEm: new Date().toISOString() });
    vRst(el);
  }
  const quemSou = () => ({ porEmail: String((A.user && A.user.email) || '').toLowerCase(), porNome: (A.membros && A.user && (A.membros[String(A.user.email).toLowerCase()] || {}).nome) || (A.papel === 'dono' ? 'Proprietária' : String((A.user && A.user.email) || '')) });
  const novoId = () => Math.random().toString(36).slice(2, 10);
  const opVagas = (p, sel) => opts((p.vagas || []).map(v => [v.cargo + (v.loja ? ' · ' + v.loja : ''), v.cargo + (v.loja ? ' · ' + v.loja : '')]).concat([['Outra', 'Outra']]), sel || '');

  async function apresentar(p, el) {
    const c = await cfgRst();
    const S = { aba: 'rec', d: null, erro: '', q: '', filtro: 'pedido', todos: false, sel: new Map() };
    const m = modal(`Apresentar candidato · ${p.empresa || ''}`, '<div id="rsap"></div>', {
      size: 'rsap', foot: '<span class="hint" id="rsap-tot" style="margin-right:auto"></span><button class="btn sec" data-close>Cancelar</button><button class="btn" id="rsap-ok">Apresentar</button>',
    });
    const box = $('#rsap', m), btn = $('#rsap-ok', m), tot = $('#rsap-tot', m);
    const rodape = () => {
      const n = S.aba === 'rec' ? S.sel.size : 1;
      btn.textContent = S.aba === 'rec' && n > 1 ? `Apresentar ${n}` : 'Apresentar'; btn.disabled = S.aba === 'rec' && !n;
      tot.textContent = S.aba === 'rec' ? (n ? `${n} candidato(s) = ${brl(n * c.porCandidato)} na cobrança` : 'Escolha um ou mais candidatos') : `Conta ${brl(c.porCandidato)} na cobrança`;
    };
    const abas = () => `<div class="rsap-tabs" role="tablist"><button type="button" role="tab" data-aba="rec" class="${S.aba === 'rec' ? 'on' : ''}">Do Recrutamento</button><button type="button" role="tab" data-aba="mao" class="${S.aba === 'mao' ? 'on' : ''}">Digitar à mão</button></div>`;
    function ligarAbas() { $$('[data-aba]', box).forEach(b => b.onclick = () => { S.aba = b.dataset.aba; desenhar(); }); }

    function maoHTML() {
      return `${abas()}<div class="grid"><div class="fld full"><label for="ra-n">Nome do candidato</label><input class="inp" id="ra-n"></div><div class="fld"><label for="ra-t">WhatsApp</label><input class="inp" id="ra-t" type="tel"></div><div class="fld"><label for="ra-e">E-mail</label><input class="inp" id="ra-e" type="email"></div>
      <div class="fld full"><label for="ra-v">Vaga</label><select class="inp" id="ra-v">${opVagas(p, '')}</select></div>
      <div class="fld full"><label for="ra-p">Parecer da NEXUM (a empresa vê)</label><textarea class="inp" id="ra-p" maxlength="600" placeholder="Ex.: 2 anos em loja de celular, boa comunicação, disponível aos sábados."></textarea></div></div><p class="hint">Use esta aba para quem não se inscreveu pelo Recrutamento. ${p.tid ? 'O candidato aparece para o RH da empresa em Recrutamento, para aprovar ou não.' : 'Este cliente não usa o NEXUM RH: envie o perfil pelo WhatsApp.'}</p>`;
    }
    function listaFiltrada() {
      const d = S.d, ids = vagasDoPedido(p, d), q = norm(S.q);
      let l = (d.candidatos || []).map(x => {
        const apsP = x.apps.filter(a => ids.has(a.vagaId));
        const aps = S.filtro === 'pedido' ? apsP : S.filtro === 'todos' ? x.apps : x.apps.filter(a => a.vagaId === S.filtro);
        return { x, aps, apsP };
      }).filter(o => o.aps.length);
      if (!S.todos) l = l.filter(o => o.aps.some(a => !FIM.includes(a.etapa)));
      if (q) l = l.filter(o => norm([o.x.nome, o.x.cidade, o.x.cargo, ...(o.x.interesses || []), ...o.x.apps.map(a => a.vaga)].join(' ')).includes(q));
      const melhor = o => { const v = o.aps.filter(a => !FIM.includes(a.etapa)); const r = v.length ? v : o.aps; return r.reduce((b, a) => (a.compat ?? -1) > (b.compat ?? -1) ? a : b, r[0]); };
      l.forEach(o => { o.m = melhor(o); o.ja = jaApresentado(p, o.x); });
      l.sort((a, b) => (a.ja - b.ja) || ((b.m.compat ?? -1) - (a.m.compat ?? -1)) || ((ORDEM[b.m.etapa] || 0) - (ORDEM[a.m.etapa] || 0)) || String(b.x.atualizadoEm).localeCompare(String(a.x.atualizadoEm)));
      return { l, ids };
    }
    function cartao(o) {
      const x = o.x, on = S.sel.has(x.id), dis = o.ja;
      const vagas = x.apps.slice(0, 6).map(a => `<span class="rsap-p ${a.vagaId && S.idsPedido.has(a.vagaId) ? 'v' : ''}">${esc(a.vaga || 'Vaga')} · ${esc(ETAPA[a.etapa] || a.etapa)}${a.compat != null ? ` · <b>${a.compat}%</b>` : ''}</span>`).join('') + (x.apps.length > 6 ? `<span class="hint">+${x.apps.length - 6}</span>` : '');
      const ints = (x.interesses || []).map(t => `<span class="rsap-p">${esc(t)}</span>`).join('');
      return `<label class="rsap-c ${on ? 'sel' : ''} ${dis ? 'off' : ''}"><input type="checkbox" data-rc="${esc(x.id)}" ${on ? 'checked' : ''} ${dis ? 'disabled' : ''}><div class="t"><div class="nm">${esc(x.nome)}${dis ? ' <span class="pill">Já apresentado neste pedido</span>' : ''}</div>
        <div class="ln">${[x.cidade, x.cargo].filter(Boolean).map(esc).join(' · ') || 'Sem cidade informada'}</div>
        <div class="pp"><span class="l">Vagas em que se inscreveu:</span>${vagas}</div>${ints ? `<div class="pp"><span class="l">Áreas de interesse:</span>${ints}</div>` : ''}</div>
        ${o.m && o.m.compat != null ? `<div class="rsap-n"><b>${o.m.compat}%</b><span>OLY</span></div>` : ''}</label>`;
    }
    function selHTML() {
      if (!S.sel.size) return '';
      return `<div class="rsap-s"><h4>Vai para o pedido (${S.sel.size})</h4><p class="hint" style="margin:0 0 8px">Confira a vaga e o parecer. ${p.tid ? 'A empresa vê o nome, a vaga e o parecer no NEXUM RH.' : 'Este cliente não usa o NEXUM RH: mande o perfil pelo WhatsApp.'} O parecer vem pronto do perfil e da análise da OLY (sem a nota): confira antes, porque é o texto que a empresa vê. Cidade e nota da OLY ficam só com a NEXUM.</p>
        ${[...S.sel.values()].map(s => `<div class="rsap-i"><div class="row" style="flex-wrap:wrap;align-items:center"><b style="flex:1;min-width:160px">${esc(s.x.nome)}</b><button type="button" class="btn ghost sm" data-rx="${esc(s.x.id)}">Tirar</button></div>
          <div class="grid" style="margin-top:6px"><div class="fld full"><label for="rv-${esc(s.x.id)}">Vaga</label><select class="inp" id="rv-${esc(s.x.id)}" data-sv="${esc(s.x.id)}">${opVagas(p, s.vaga)}</select></div>
          <div class="fld full"><label for="rp-${esc(s.x.id)}">Parecer da NEXUM (a empresa vê)</label><textarea class="inp" id="rp-${esc(s.x.id)}" data-sp="${esc(s.x.id)}" maxlength="600" rows="3">${esc(s.parecer)}</textarea></div></div></div>`).join('')}</div>`;
    }
    function recHTML() {
      if (S.erro) return `${abas()}<div class="rsap-av">${esc(S.erro)}</div><p class="hint">Enquanto isso, use a aba "Digitar à mão".</p><div class="row end"><button type="button" class="btn sec sm" id="rsap-tn">Tentar de novo</button></div>`;
      if (!S.d) return `${abas()}<div class="rsap-vz">Buscando os candidatos no Recrutamento…</div>`;
      const { l, ids } = listaFiltrada(); S.idsPedido = ids;
      const vs = (S.d.vagas || []).slice().sort((a, b) => (a.status === 'aberta' ? 0 : 1) - (b.status === 'aberta' ? 0 : 1) || String(a.titulo).localeCompare(String(b.titulo)));
      const semVagaPedido = !ids.size;
      return `${abas()}${semVagaPedido && S.filtro === 'pedido' ? '<div class="rsap-av">Ainda não há vaga deste pedido no Recrutamento. Crie a vaga no Recrutamento (Seleção terceirizada da NEXUM > Criar a vaga) ou escolha "Todos os candidatos" no filtro.</div>' : ''}
        <div class="rsap-f"><input class="inp" id="rsap-q" type="search" placeholder="Buscar por nome, cidade, vaga ou área" value="${esc(S.q)}" aria-label="Buscar candidato"><select class="inp" id="rsap-fv" aria-label="Filtrar por vaga"><option value="pedido" ${S.filtro === 'pedido' ? 'selected' : ''}>Vagas deste pedido (${ids.size})</option><option value="todos" ${S.filtro === 'todos' ? 'selected' : ''}>Todos os candidatos</option>${vs.length ? `<optgroup label="Uma vaga do Recrutamento">${vs.map(v => `<option value="${esc(v.id)}" ${S.filtro === v.id ? 'selected' : ''}>${esc(v.titulo)}${v.status && v.status !== 'aberta' ? ' (' + esc(v.status) + ')' : ''}</option>`).join('')}</optgroup>` : ''}</select></div>
        <div class="row" style="gap:12px;flex-wrap:wrap;align-items:center"><label class="row hint" style="gap:6px"><input type="checkbox" id="rsap-td" ${S.todos ? 'checked' : ''}> Mostrar reprovados e desistentes</label><span class="sp"></span><span class="hint">${l.length} candidato(s)</span><button type="button" class="btn ghost sm" id="rsap-at">Atualizar</button></div>
        <div class="rsap-ls">${l.length ? l.slice(0, 150).map(cartao).join('') + (l.length > 150 ? `<p class="hint">Mostrando 150 de ${l.length}. Use a busca para achar os outros.</p>` : '') : `<div class="rsap-vz">${S.d.candidatos && S.d.candidatos.length ? 'Nenhum candidato com esse filtro.' : 'Ainda não há candidatos na NEXUM Seleção do Recrutamento.'}</div>`}</div>${selHTML()}`;
    }
    function lembrar() { // guarda o que foi digitado nos selecionados antes de redesenhar
      $$('[data-sp]', box).forEach(t => { const s = S.sel.get(t.dataset.sp); if (s) s.parecer = t.value; });
      $$('[data-sv]', box).forEach(t => { const s = S.sel.get(t.dataset.sv); if (s) s.vaga = t.value; });
    }
    function desenhar(foco) {
      lembrar();
      box.innerHTML = S.aba === 'mao' ? maoHTML() : recHTML(); ligarAbas(); rodape();
      if (S.aba !== 'rec') return;
      const tn = $('#rsap-tn', box); if (tn) tn.onclick = () => carregar(true);
      const q = $('#rsap-q', box); if (q) { q.oninput = () => { S.q = q.value; clearTimeout(S.tq); S.tq = setTimeout(() => desenhar('q'), 200); }; if (foco === 'q') { q.focus(); q.setSelectionRange(q.value.length, q.value.length); } }
      const fv = $('#rsap-fv', box); if (fv) fv.onchange = () => { S.filtro = fv.value; desenhar(); };
      const td = $('#rsap-td', box); if (td) td.onchange = () => { S.todos = td.checked; desenhar(); };
      const at = $('#rsap-at', box); if (at) at.onclick = () => carregar(true);
      $$('[data-rc]', box).forEach(i => i.onchange = () => {
        const x = S.d.candidatos.find(y => y.id === i.dataset.rc); if (!x) return;
        if (i.checked) { const ids = S.idsPedido || new Set(); const ap = x.apps.filter(a => ids.has(a.vagaId) && !FIM.includes(a.etapa))[0] || x.apps.filter(a => !FIM.includes(a.etapa))[0] || x.apps[0];
          S.sel.set(x.id, { x, ap, vaga: vagaPedidoPara(p, ap && ap.vaga), parecer: parecerPronto(x, ap) }); }
        else S.sel.delete(x.id);
        desenhar();
      });
      $$('[data-rx]', box).forEach(b => b.onclick = () => { S.sel.delete(b.dataset.rx); desenhar(); });
    }
    async function carregar(forcar) {
      S.erro = ''; if (forcar) { S.d = null; desenhar(); }
      try { S.d = await buscar(forcar); if (S.filtro === 'pedido' && !vagasDoPedido(p, S.d).size) S.filtro = 'todos'; }
      catch (e) { S.erro = e.message || String(e); }
      if (document.body.contains(box)) desenhar();
    }

    btn.onclick = async () => {
      const eu = quemSou(), agora = new Date().toISOString();
      if (S.aba === 'mao') {
        const n = $('#ra-n', box).value.trim(); if (n.length < 3) return toast('Informe o nome.', true);
        const x = { id: novoId(), nome: n.slice(0, 120), telefone: $('#ra-t', box).value.trim().slice(0, 30), email: $('#ra-e', box).value.trim().slice(0, 120), vaga: $('#ra-v', box).value.slice(0, 160), parecer: $('#ra-p', box).value.trim().slice(0, 600), status: 'apresentado', em: agora, ...eu };
        btn.disabled = true;
        try { await gravar(p, [x], el); closeModal(); toast(`${n} apresentado.`); } catch (e) { btn.disabled = false; toast('Não foi possível salvar: ' + (e.code || e.message), true); }
        return;
      }
      lembrar(); if (!S.sel.size) return toast('Escolha pelo menos um candidato.', true);
      const curto = [...S.sel.values()].find(s => String(s.parecer || '').trim().length < 10);
      if (curto) return toast(`Escreva um parecer para ${curto.x.nome} (pelo menos 10 letras).`, true);
      const novos = [...S.sel.values()].map(s => ({ id: novoId(), appId: (s.ap && s.ap.appId) || '', origem: 'recrutamento', nome: String(s.x.nome).slice(0, 120), telefone: String(s.x.telefone || '').slice(0, 30), email: String(s.x.email || '').slice(0, 120), vaga: String(s.vaga || '').slice(0, 160), parecer: String(s.parecer).trim().slice(0, 600), status: 'apresentado', em: agora, ...eu }));
      btn.disabled = true;
      try { await gravar(p, novos, el); closeModal(); toast(novos.length > 1 ? `${novos.length} candidatos apresentados.` : `${novos[0].nome} apresentado.`); }
      catch (e) { btn.disabled = false; toast('Não foi possível salvar: ' + (e.code || e.message), true); }
    };
    desenhar(); carregar(false);
  }

  /* ---------- troca o clique do "+ Apresentar candidato" ---------- */
  const _vr = vRst;
  vRst = async function (el) {
    await _vr.apply(this, arguments);
    $$('[data-rsa]', el).forEach(b => b.onclick = async () => {
      try { const s = await FB.db.doc(`rsTerceirizado/${b.dataset.rsa}`).get(); if (!s.exists) return toast('Pedido não encontrado.', true); await apresentar({ id: s.id, ...s.data() }, el); }
      catch (e) { toast('Não foi possível abrir: ' + (e.code || e.message), true); }
    });
  };
  window.rsApresentarAdm = { apresentar, vagasDoPedido, vagaPedidoPara, parecerPronto, jaApresentado };
})();
