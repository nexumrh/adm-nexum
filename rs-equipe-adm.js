/* =====================================================================
   Painel do Dono (20/12): Equipe de RH (Recrutamento)
   A proprietária cadastra quem faz o recrutamento e a seleção terceirizada da NEXUM. A pessoa entra na
   Equipe da NEXUM com a função "Seleção terceirizada", ganha a matrícula NEX + 7 números e recebe por e-mail
   a matrícula e a senha provisória 123456. No primeiro acesso ao Recrutamento ela é obrigada a criar a senha
   dela. O servidor do NEXUM RH cria o cadastro dela no Recrutamento (empresa NEXUM Seleção).
   Também: quem entrar no Portal da Equipe com a senha 123456 tem de criar a senha dele antes de continuar.
   Para voltar como era: apague a linha <script src="rs-equipe-adm.js..."> do index.html.
   ===================================================================== */
(function () {
  'use strict';
  if (typeof NAV === 'undefined' || typeof go !== 'function' || typeof A === 'undefined') return;
  const URL_RS = 'https://recrutamento.nexumdp.com.br/?equipe', PROV = '123456';
  const FUN = { recrutador: ['Recrutador(a)', 'Abre vagas, faz a triagem e as entrevistas e apresenta os candidatos aos clientes.'], admin: ['Coordenação', 'Tudo do recrutador, mais cancelar pedidos e ver o registro de atividades.'], avaliador: ['Avaliador(a)', 'Só entrevista e avalia os candidatos, sem mexer nas etapas.'] };
  const ehRH = x => !!x && (x.papel === 'selecao' || !!x.rs);
  const funDe = x => (x && x.rs && FUN[x.rs.papel]) ? x.rs.papel : 'recrutador';
  const icone = '<rect x="4" y="3" width="16" height="18" rx="2"/><circle cx="12" cy="10" r="3"/><path d="M8 17a4 4 0 0 1 8 0"/>';

  /* ---------- menu ---------- */
  try { ICO.rseq = icone; } catch (e) { }
  try { if (!NAV.some(n => n[0] === 'rseq')) { const i = NAV.findIndex(n => n[0] === 'equipe'); NAV.splice(i > -1 ? i + 1 : NAV.length, 0, ['rseq', 'Equipe de RH (Recrutamento)']); } } catch (e) { }
  try { const g = MENU_GRUPOS.find(x => x[0] === 'PLATAFORMA'); if (g && !g[1].includes('rseq')) { const i = g[1].indexOf('equipe'); g[1].splice(i > -1 ? i + 1 : 0, 0, 'rseq'); } } catch (e) { }
  function botaoMenu() {
    try { const nav = document.querySelector('.side .nav'); if (!nav || nav.querySelector('button[data-v="rseq"]') || (typeof podeVer === 'function' && !podeVer('rseq'))) return;
      const b = document.createElement('button'); b.dataset.v = 'rseq'; b.innerHTML = `${ic(icone)}<span>Equipe de RH (Recrutamento)</span>`; b.onclick = () => go('rseq');
      const eq = nav.querySelector('button[data-v="equipe"]'); if (eq && eq.parentNode) eq.parentNode.insertBefore(b, eq.nextSibling); else nav.appendChild(b);
      if (typeof agruparMenu === 'function' && !eq) agruparMenu(); } catch (e) { }
  }
  botaoMenu();
  { const _go = go; go = function (v) { if (v !== 'rseq') return _go.apply(this, arguments); A.view = 'rseq'; try { $('#side').classList.remove('open'); } catch (e) { }
      $$('.side .nav button[data-v]').forEach(b => b.classList.toggle('on', b.dataset.v === 'rseq')); $('#t-view').textContent = 'Equipe de RH (Recrutamento)';
      const el = $('#view'); el.innerHTML = '<div class="panel empty"><b>Carregando…</b></div>'; vRsEq(el); }; }

  /* ---------- servidor ---------- */
  async function srvRs(corpo) {
    const tk = await FB.auth.currentUser.getIdToken(); let r;
    try { r = await fetch(IA68() + '/api/rs/equipe/acesso', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + tk }, body: JSON.stringify(corpo) }); }
    catch (e) { throw new Error('o servidor do NEXUM RH não respondeu'); }
    const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error((j.error && j.error.message) || (r.status === 404 ? 'o servidor ainda não tem a Equipe de RH: cole o servidor novo' : 'erro ' + r.status)); return j;
  }
  const sincronizar = email => srvRs({ email, acao: 'sincronizar' }).catch(e => console.warn('sincronizar', e));
  async function lerEquipe() { const s = await FB.db.doc('plataforma/equipe').get(); return (s.exists ? s.data() : {}).membros || {}; }

  /* ---------- tela ---------- */
  if (!document.getElementById('rse-css')) document.head.insertAdjacentHTML('beforeend', `<style id="rse-css">
.rse-hero{display:flex;gap:16px;align-items:center;flex-wrap:wrap;background:linear-gradient(125deg,#071431,#0E2361 55%,#1A4BD6);color:#fff;border-radius:18px;padding:20px 22px;margin-bottom:14px}
.rse-hero h2{margin:0 0 4px;color:#fff}.rse-hero p{margin:0;color:#C9D6F2;font-size:13.5px;max-width:680px}.rse-hero .ic{width:46px;height:46px;border-radius:14px;display:grid;place-items:center;background:rgba(255,255,255,.12);flex:none}.rse-hero .ic svg{width:24px;height:24px}
.rse-hero .btn.sec{background:rgba(255,255,255,.12);color:#fff;border-color:rgba(255,255,255,.25)}
.rse-passos{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px;margin-bottom:14px}
.rse-passos div{border:1px solid var(--line);border-radius:14px;padding:14px;background:var(--card,#fff);font-size:13.5px}.rse-passos b{display:block;margin-bottom:4px;font-size:14px}.rse-passos i{font-style:normal;display:inline-grid;place-items:center;width:24px;height:24px;border-radius:50%;background:#EEF3FF;color:#1A5CFF;font-weight:700;font-size:12.5px;margin-right:6px}
.rse-lk{display:flex;gap:10px;align-items:center;flex-wrap:wrap;padding:12px 14px;border:1px solid var(--line);border-radius:12px;margin-bottom:14px;background:var(--card,#fff)}.rse-lk span{flex:1;min-width:220px}
.rse-fn{font-size:12.5px;color:var(--mut,#667085)}
.rse-res{display:grid;gap:8px;margin:10px 0}.rse-res div{display:flex;justify-content:space-between;gap:10px;padding:10px 12px;border:1px solid var(--line);border-radius:10px}.rse-res b{font-size:15px}
.rse-ok{color:#0E8A5F}.rse-av{color:#B54708}
.rse-cap{position:fixed;inset:0;z-index:9999;background:rgba(7,20,49,.72);display:grid;place-items:center;padding:16px}
.rse-cap form{width:min(420px,100%);background:var(--card,#fff);color:var(--ink,#0E1A4A);border-radius:18px;padding:22px;box-shadow:0 20px 60px rgba(0,0,0,.3)}
.rse-cap h2{margin:0 0 6px}.rse-cap p{margin:0 0 14px;font-size:14px;color:var(--mut,#667085)}.rse-cap .inp{width:100%;margin-bottom:10px}
</style>`);
  async function vRsEq(el) {
    if (A.papel !== 'dono') { el.innerHTML = '<div class="panel empty"><b>Acesso só da proprietária</b></div>'; return; }
    let m = {}; try { m = await lerEquipe(); } catch (e) { el.innerHTML = `<section class="panel"><p style="margin:0">Não foi possível ler a equipe (${esc(e.code || e.message)}).</p></section>`; return; }
    if (A.view !== 'rseq') return;
    const l = Object.entries(m).filter(([, x]) => ehRH(x)).sort((a, b) => String(a[1].nome || a[0]).localeCompare(String(b[1].nome || b[0])));
    el.innerHTML = `<div class="rse-hero"><span class="ic">${ic(icone)}</span><div style="flex:1;min-width:240px"><h2>Equipe de RH (Recrutamento)</h2><p>Quem faz o recrutamento e a seleção terceirizada da NEXUM. Cada pessoa recebe a matrícula e a senha provisória ${PROV} por e-mail e entra no Recrutamento, na área da NEXUM, onde chegam os pedidos do site de vendas, do NEXUM RH e do Recrutamento.</p></div><button class="btn" id="rse-n">Cadastrar pessoa de RH</button></div>
      <div class="rse-passos"><div><i>1</i><b>Você cadastra aqui</b>Nome, e-mail e função. Sai a matrícula NEX e o e-mail com a senha provisória ${PROV}.</div><div><i>2</i><b>A pessoa entra com a matrícula</b>No Recrutamento, em "Equipe NEXUM: entrar com a matrícula". No primeiro acesso ela cria a senha dela.</div><div><i>3</i><b>Faz as seleções</b>Assume os pedidos, abre o cliente e as vagas e apresenta os candidatos. A cobrança continua com você em Seleção terceirizada.</div></div>
      <div class="rse-lk"><span><b>Link de entrada da equipe</b><br><span class="hint">${esc(URL_RS)}</span></span><a class="btn sec sm" href="${esc(URL_RS)}" target="_blank" rel="noopener">Abrir</a><button class="btn sm" id="rse-cp">Copiar link</button></div>
      <section class="panel">${l.length ? `<div class="tbl-wrap"><table><thead><tr><th>Pessoa</th><th>Matrícula</th><th>Função no Recrutamento</th><th>Situação</th><th></th></tr></thead><tbody>${l.map(([e, x]) => `<tr><td><b>${esc(x.nome || e)}</b><div class="hint">${esc(e)}</div></td><td style="white-space:nowrap"><b>${esc(nxMat68(x) || 'sem matrícula')}</b></td>
        <td><select class="inp" data-rsf="${esc(e)}" style="width:auto" aria-label="Função de ${esc(x.nome || e)}">${opts(Object.entries(FUN).map(([k, v]) => [k, v[0]]), funDe(x))}</select><div class="rse-fn">${esc(FUN[funDe(x)][1])}</div></td>
        <td><span class="pill ${x.ativo === false ? 'bad' : 'ok'}">${x.ativo === false ? 'Bloqueada' : 'Ativa'}</span></td>
        <td class="n" style="white-space:nowrap"><button class="btn ghost sm" data-rsm="${esc(e)}">Mandar acesso</button><button class="btn ghost sm" data-rsa="${esc(e)}">${x.ativo === false ? 'Reativar' : 'Bloquear'}</button><button class="btn ghost sm" data-rsx="${esc(e)}" style="color:var(--bad)">Remover</button></td></tr>`).join('')}</tbody></table></div>`
        : `<div class="empty" style="padding:26px 10px;text-align:center"><b>Ninguém na equipe de RH ainda</b><p class="hint" style="margin:6px 0 0">Cadastre quem vai fazer as seleções. Cada pessoa recebe a matrícula por e-mail.</p></div>`}
      <p class="note" style="margin-top:12px">A senha provisória ${PROV} é igual para todos, por isso o Recrutamento obriga a pessoa a criar a senha dela no primeiro acesso, e o NEX e o Portal da Equipe não deixam continuar com ela. A mesma matrícula e a mesma senha também abrem o NEX (metas) e o Portal da Equipe (Seleção terceirizada).</p></section>`;
    $('#rse-cp', el).onclick = () => navigator.clipboard.writeText(URL_RS).then(() => toast('Link copiado.'), () => toast('Copie o link manualmente.', true));
    $('#rse-n', el).onclick = () => cadastrar(m, el);
    const grava = async (nm, email, msg) => { try { await nxEqGrava68(nm); await sincronizar(email); if (msg) toast(msg); } catch (e) { toast('Não foi possível salvar: ' + (e.code || e.message), true); } vRsEq(el); };
    $$('[data-rsf]', el).forEach(s => s.onchange = () => { const e = s.dataset.rsf, x = m[e]; grava({ ...m, [e]: { ...x, papel: 'selecao', rs: { ...(x.rs || {}), papel: s.value, desde: (x.rs && x.rs.desde) || new Date().toISOString() } } }, e, `Função de ${x.nome || e}: ${FUN[s.value][0]}.`); });
    $$('[data-rsa]', el).forEach(b => b.onclick = () => { const e = b.dataset.rsa, x = m[e]; grava({ ...m, [e]: { ...x, ativo: x.ativo === false } }, e, x.ativo === false ? 'Acesso reativado.' : 'Acesso bloqueado no Recrutamento, no NEX e no Portal da Equipe.'); });
    $$('[data-rsx]', el).forEach(b => b.onclick = async () => { const e = b.dataset.rsx; if (!(await nxConfirm(`Remover ${m[e].nome || e} da equipe? O acesso ao Recrutamento, ao NEX e ao Portal da Equipe para na hora.`))) return; const nm = { ...m }; delete nm[e]; grava(nm, e, 'Pessoa removida da equipe.'); });
    $$('[data-rsm]', el).forEach(b => b.onclick = () => mandarAcesso(b.dataset.rsm, m[b.dataset.rsm]));
  }
  function resultado(email, x, provisoria, j, erro) {
    const nome = String(x.nome || '').split(' ')[0], mat = nxMat68(x);
    const txt = `Olá${nome ? ', ' + nome : ''}! Você agora faz parte da equipe de RH da NEXUM.\n\n1) Abra: ${URL_RS}\n2) Toque em "Equipe NEXUM: entrar com a matrícula"\n3) Matrícula: ${mat}\n   Senha: ${provisoria ? PROV + ' (provisória: no primeiro acesso você cria a sua)' : 'a que você já usa'}`;
    const semConta = j && j.recrutamento && j.recrutamento !== 'ok';
    modal(erro ? 'Cadastro feito, e-mail não enviado' : 'Acesso enviado', `${erro ? `<p class="hint" style="margin-top:0">Não foi possível mandar o e-mail (${esc(erro)}). Passe os dados abaixo para a pessoa.</p>` : `<p style="margin-top:0">Mandei para <b>${esc(email)}</b> a matrícula${provisoria ? ' e a senha provisória' : ''} por e-mail.</p>`}
      <div class="rse-res"><div><span class="hint">Matrícula</span><b>${esc(mat)}</b></div><div><span class="hint">Senha</span><b>${provisoria ? PROV + ' (provisória)' : 'a que a pessoa já usa'}</b></div><div><span class="hint">Entrada</span><b>${esc(URL_RS.replace('https://', ''))}</b></div></div>
      ${semConta ? `<p class="rse-av" style="font-size:13.5px">O servidor ainda não tem a conta de serviço do Recrutamento (segredo RS_SERVICE_ACCOUNT). A pessoa só consegue entrar depois que você colocar esse segredo no worker nexumrh.</p>` : ''}<textarea class="inp" id="rse-t" rows="6" style="width:100%">${esc(txt)}</textarea>`,
      { size: 'sm', foot: '<button class="btn sec" id="rse-c">Copiar mensagem</button><button class="btn sec" id="rse-w">Mandar pelo WhatsApp</button><button class="btn" data-close>Pronto</button>', onMount: md => {
        $('#rse-c', md).onclick = () => navigator.clipboard.writeText($('#rse-t', md).value).then(() => toast('Mensagem copiada.'), () => toast('Copie manualmente.', true));
        $('#rse-w', md).onclick = () => window.open('https://wa.me/?text=' + encodeURIComponent($('#rse-t', md).value), '_blank', 'noopener'); } });
  }
  async function enviar(email, x, provisoria) { let j = null, erro = ''; try { j = await srvRs({ email, acao: 'enviar', provisoria }); } catch (e) { erro = e.message; } resultado(email, x, provisoria, j, erro); }
  function mandarAcesso(email, x) {
    modal(`Mandar acesso · ${esc(x.nome || email)}`, `<p class="hint" style="margin-top:0">Vai para ${esc(email)} com a matrícula <b>${esc(nxMat68(x))}</b> e o link do Recrutamento.</p>
      <div style="display:grid;gap:10px"><button class="btn" id="rsm-p">Com a senha provisória ${PROV}</button><p class="hint" style="margin:-4px 0 4px">Use quando a pessoa esqueceu a senha. A senha atual para de valer e ela cria outra no próximo acesso.</p><button class="btn sec" id="rsm-s">Só a matrícula e o link</button></div>`,
      { size: 'sm', foot: '<button class="btn sec" data-close>Cancelar</button>', onMount: md => {
        $('#rsm-s', md).onclick = async () => { closeModal(); await enviar(email, x, false); };
        $('#rsm-p', md).onclick = async () => { const b = $('#rsm-p', md); b.disabled = true; b.textContent = 'Trocando a senha…'; try { await trocaSenha68(email, PROV); } catch (e) { b.disabled = false; b.textContent = `Com a senha provisória ${PROV}`; return toast('Não foi possível trocar a senha: ' + e.message, true); } closeModal(); await enviar(email, x, true); }; } });
  }
  function cadastrar(m, el) {
    modal('Cadastrar pessoa de RH', `<div class="grid"><div class="fld"><label for="rsn-n">Nome</label><input class="inp" id="rsn-n" autocomplete="off"></div><div class="fld"><label for="rsn-e">E-mail</label><input class="inp" type="email" id="rsn-e" autocomplete="off"></div>
      <div class="fld full"><label for="rsn-f">Função no Recrutamento</label><select class="inp" id="rsn-f">${opts(Object.entries(FUN).map(([k, v]) => [k, v[0]]), 'recrutador')}</select><p class="hint" id="rsn-fd" style="margin:4px 0 0">${esc(FUN.recrutador[1])}</p></div></div>
      <p class="hint">A matrícula sai sozinha (NEX + 7 números) e vai por e-mail com a senha provisória <b>${PROV}</b>. No primeiro acesso a pessoa cria a senha dela.</p>`,
      { foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="rsn-ok">Cadastrar e mandar o e-mail</button>', onMount: md => {
        $('#rsn-f', md).onchange = () => { $('#rsn-fd', md).textContent = FUN[$('#rsn-f', md).value][1]; };
        $('#rsn-ok', md).onclick = async () => {
          const e = $('#rsn-e', md).value.trim().toLowerCase(), nm = $('#rsn-n', md).value.trim(), fn = $('#rsn-f', md).value;
          if (nm.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e)) return toast('Informe nome e e-mail válidos.', true);
          if ((typeof DONO_EMAILS !== 'undefined' ? DONO_EMAILS : []).map(x => x.toLowerCase()).includes(e)) return toast('Este e-mail é da proprietária. Você entra no Recrutamento com a sua própria matrícula.', true);
          const ant = m[e] || {};
          if (m[e] && !ehRH(ant) && !(await nxConfirm(`${ant.nome || e} já está na Equipe da NEXUM como ${((PAPEL_NX[ant.papel] || [ant.papel])[0]) || 'outra função'}. Passar para Seleção terceirizada (Recrutamento)? A pessoa deixa de ver a área antiga no Portal da Equipe.`))) return;
          const b = $('#rsn-ok', md); b.disabled = true; b.textContent = 'Cadastrando…'; let criado = false;
          try {
            const aux = firebase.initializeApp(FIREBASE_CONFIG, 'rs-eq-' + Date.now()).auth(); await aux.setPersistence(firebase.auth.Auth.Persistence.NONE);
            try { await aux.createUserWithEmailAndPassword(e, PROV); criado = true; } catch (er) { if (er.code !== 'auth/email-already-in-use') throw er; }
            await aux.signOut().catch(() => { });
            const nid = nxMat68(ant) || nxId68(Object.values(m).map(x => nxMat68(x)).filter(Boolean)), agora = new Date().toISOString();
            const novo = { ...ant, nome: nm, papel: 'selecao', ativo: true, desde: ant.desde || agora, id: nid, matricula: nid, rs: { papel: fn, desde: agora } };
            if (ant.id && ant.id !== nid && !ant.idAntigo) novo.idAntigo = ant.id;
            await nxEqGrava68({ ...m, [e]: novo }); closeModal();
            await enviar(e, novo, criado); vRsEq(el);
          } catch (er) { b.disabled = false; b.textContent = 'Cadastrar e mandar o e-mail'; toast('Não foi possível cadastrar: ' + (er.code || er.message), true); }
        }; } });
  }

  /* ---------- Equipe da NEXUM: bloquear ou remover alguém de RH lá também vale no Recrutamento ---------- */
  let antes = null;
  if (typeof vEquipeNx === 'function') { const _ve = vEquipeNx; vEquipeNx = async function (el) { const r = await _ve.apply(this, arguments);
      try { if (A.papel !== 'dono') return r; const m = await lerEquipe(), ag = {}; Object.entries(m).forEach(([e, x]) => { if (ehRH(x)) ag[e] = [x.ativo !== false, funDe(x), x.papel]; });
        if (antes) { const mud = new Set([...Object.keys(antes), ...Object.keys(ag)].filter(e => JSON.stringify(antes[e]) !== JSON.stringify(ag[e]))); mud.forEach(sincronizar); }
        antes = ag; } catch (e) { }
      return r; }; }

  /* ---------- Portal da Equipe: senha provisória 123456 obriga a criar outra ---------- */
  document.addEventListener('submit', ev => { try { if (ev.target && ev.target.id === 'f-lg') { const s = $('#a-senha'); if (s && s.value === PROV) sessionStorage.setItem('nx:prov', '1'); else sessionStorage.removeItem('nx:prov'); } } catch (e) { } }, true);
  function exigirSenha() {
    if (sessionStorage.getItem('nx:prov') !== '1' || !FB_ON || !FB.auth.currentUser || document.querySelector('.rse-cap')) return;
    document.body.insertAdjacentHTML('beforeend', `<div class="rse-cap" role="dialog" aria-modal="true" aria-labelledby="rse-ct"><form id="rse-f" novalidate><h2 id="rse-ct">Crie a sua senha</h2><p>Você entrou com a senha provisória ${PROV}. Ela é igual para todos, então crie uma senha só sua para continuar.</p>
      <label class="vh" for="rse-n1">Senha nova</label><input class="inp" id="rse-n1" type="password" placeholder="Senha nova (mínimo 6)" autocomplete="new-password"><label class="vh" for="rse-n2">Repita a senha</label><input class="inp" id="rse-n2" type="password" placeholder="Repita a senha nova" autocomplete="new-password">
      <div class="row" style="gap:8px;justify-content:flex-end;margin-top:6px"><button type="button" class="btn sec" id="rse-sair">Sair</button><button class="btn" id="rse-ok">Salvar senha</button></div></form></div>`);
    setTimeout(() => { const i = $('#rse-n1'); if (i) i.focus(); }, 50);
    $('#rse-sair').onclick = () => { sessionStorage.removeItem('nx:prov'); document.querySelector('.rse-cap').remove(); FB.auth.signOut(); };
    $('#rse-f').onsubmit = async ev => { ev.preventDefault(); const a = $('#rse-n1').value, b2 = $('#rse-n2').value;
      if (a.length < 6) return toast('A senha precisa ter pelo menos 6 caracteres.', true); if (a === PROV) return toast('Escolha uma senha diferente da provisória.', true); if (a !== b2) return toast('As duas senhas não estão iguais.', true);
      const bt = $('#rse-ok'); bt.disabled = true;
      try { await FB.auth.currentUser.updatePassword(a); sessionStorage.removeItem('nx:prov'); document.querySelector('.rse-cap').remove(); toast('Senha criada. Use esta senha daqui em diante, também no Recrutamento e no NEX.'); }
      catch (e) { bt.disabled = false; toast('Não foi possível salvar: ' + (e.code === 'auth/requires-recent-login' ? 'entre de novo e tente outra vez.' : (e.code || e.message)), true); } };
  }
  setInterval(() => { exigirSenha(); botaoMenu(); }, 800);
})();
