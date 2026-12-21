/* =====================================================================
   21/12: Monitor > "Por que o Portal recusa gravações"
   Lê (só lê) o login, a empresa e o cadastro de quem teve gravação recusada no Portal
   (coleção falhas, motivo "regras") e o funcionário do robô de teste, e confere uma por uma
   as condições que as regras do Firestore exigem para o funcionário gravar (ponto, chat, pedidos).
   Não grava nada. Voltar: tirar a linha <script src="diag-portal-adm.js"> do index.html.
   ===================================================================== */
(function () {
  if (typeof vMonitor !== 'function') return;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const tipo = v => v == null ? 'vazio' : (v && typeof v.toDate === 'function') ? 'data' : Array.isArray(v) ? 'lista' : typeof v === 'boolean' ? 'sim/não' : typeof v === 'number' ? 'número' : typeof v === 'string' ? 'texto' : 'objeto';
  const quando = v => { try { const d = v && v.toDate ? v.toDate() : new Date(v); return isNaN(d) ? String(v) : d.toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo' }).slice(0, 17); } catch (e) { return String(v); } };
  let ultimo = null, rodando = false;

  /* as mesmas condições das regras: membro, colab, ativa, emServico e colabId */
  function conferir(u, t, c, tid) {
    const l = [], add = (ok, txt, como) => l.push({ ok, txt, como });
    if (!u) { add(false, 'O login não tem cadastro em users', 'Liberar o Portal de novo para o funcionário no NEXUM RH.'); return l; }
    add(u.tenantId === tid, `Login ligado à empresa certa (users.tenantId = ${esc(u.tenantId || 'vazio')})`, `O login aponta para outra empresa. Libere o Portal de novo pela empresa ${esc(tid)}.`);
    add(u.ativo === true, `Login ativo (users.ativo = ${esc(String(u.ativo))}, tipo ${tipo(u.ativo)})`, u.desativadoPor ? `Desativado por ${esc(u.desativadoPor)}${u.desativadoEm ? ' em ' + quando(u.desativadoEm) : ''}.` : 'O campo precisa ser sim/não verdadeiro. Libere o Portal de novo.');
    add(u.tipo === 'colab', `Login de funcionário (users.tipo = ${esc(u.tipo || 'vazio')})`, 'O login não é de funcionário do Portal.');
    add(u.desligado !== true, 'Login não marcado como desligado (users.desligado)', 'O login está marcado como desligado.');
    add(!!u.colabId, `Login ligado a um funcionário (users.colabId = ${esc(u.colabId || 'vazio')})`, 'Libere o Portal de novo para o funcionário.');
    if (!t) { add(false, 'A empresa não existe em tenants', ''); return l; }
    const exp = t.expiraTs, ehData = exp && typeof exp.toDate === 'function', ms = ehData ? exp.toDate().getTime() : NaN, lim = t.trial === true ? ms : ms + 30 * 864e5;
    add(ehData, `Validade da licença gravada como data (expiraTs: ${tipo(exp)}${exp ? ', ' + esc(quando(exp)) : ''})`, 'A validade está gravada como texto ou vazia: o Firebase recusa tudo do Portal. Renove a licença da empresa pelo Painel do Dono para regravar a data.');
    if (ehData) add(lim > Date.now(), `Licença válida para o Portal (${t.trial === true ? 'teste grátis até ' : 'vence em '}${esc(quando(exp))}${t.trial === true ? '' : ', com 30 dias de tolerância'})`, 'A licença venceu. Renove a empresa no Painel do Dono.');
    add(t.bloqueado !== true, `Empresa não bloqueada (bloqueado = ${esc(String(t.bloqueado))}${t.bloqueadoPor ? ', por ' + esc(t.bloqueadoPor) : ''})`, 'Desbloqueie a empresa no Painel do Dono ou no Portal do Dono do NEXUM PAY.');
    add(t.suspenso !== true, `Empresa não suspensa (suspenso = ${esc(String(t.suspenso))})`, 'Tire a suspensão da empresa no Painel do Dono.');
    if (!c) add(false, `Cadastro do funcionário encontrado (tenants/${esc(tid)}/colab/${esc(u.colabId || '')})`, 'O login aponta para um funcionário que não existe. Libere o Portal de novo para ele.');
    if (c && c.id != null) add(String(c.id) === String(u.colabId || ''), `O Portal grava com o mesmo código do login (cadastro ${esc(c.id)} = login ${esc(u.colabId || 'vazio')})`, 'O cadastro do funcionário tem um código diferente do login: o Firebase recusa o que o Portal grava. Libere o Portal de novo para ele.');
    if (c) add(c.status !== 'desligado', `Funcionário não desligado (status = ${esc(c.status || 'vazio')})`, 'O funcionário está desligado: o Portal fica só para consulta.');
    return l;
  }

  async function diagnosticar() {
    const db = FB.db, ler = async p => { try { const s = await db.doc(p).get(); return s.exists ? s.data() : null; } catch (e) { return { __erro: e.code || e.message }; } };
    const casos = [];
    /* robô de teste */
    try {
      const us = await db.collection('users').where('tenantId', '==', 'robo-nexum').get();
      const co = us.docs.find(d => d.data().tipo === 'colab');
      if (co) { const u = co.data(); casos.push({ nome: 'Robô de teste (funcionário)', quando: '', tid: 'robo-nexum', uid: co.id, u, t: await ler('tenants/robo-nexum'), c: u.colabId ? await ler(`tenants/robo-nexum/colab/${u.colabId}`) : null }); }
      else casos.push({ nome: 'Robô de teste', erro: 'Não achei o login de funcionário do robô.' });
    } catch (e) { casos.push({ nome: 'Robô de teste', erro: e.code || e.message }); }
    /* últimas gravações recusadas de clientes (o conector registra quando não acha o motivo) */
    try {
      const fs = (await db.collection('falhas').where('motivo', '==', 'regras').limit(40).get()).docs.map(d => d.data())
        .sort((a, b) => String(b.em || '').localeCompare(String(a.em || '')));
      const vistos = new Set();
      for (const f of fs) {
        const k = `${f.uid}|${f.tid}`; if (!f.uid || vistos.has(k)) continue; vistos.add(k); if (vistos.size > 4) break;
        const u = await ler(`users/${f.uid}`), tid = f.tid || (u && u.tenantId) || '';
        casos.push({ nome: `${f.nome || f.email || 'Funcionário'}${f.empresa ? ' · ' + f.empresa : ''}`, quando: f.em, oque: f.col, msg: f.msg || '', tid, uid: f.uid, u, t: tid ? await ler(`tenants/${tid}`) : null,
          c: tid && u && u.colabId ? await ler(`tenants/${tid}/colab/${u.colabId}`) : null });
      }
    } catch (e) { casos.push({ nome: 'Gravações recusadas de clientes', erro: e.code || e.message }); }
    casos.forEach(x => { if (!x.erro) x.itens = conferir(x.u, x.t, x.c, x.tid); });
    return { em: new Date(), casos };
  }

  function desenhar(el) {
    let box = el.querySelector('#dg-portal');
    if (!box) { box = document.createElement('section'); box.className = 'sm-sec'; box.id = 'dg-portal'; const fb = el.querySelector('#fb42'); fb ? el.insertBefore(box, fb) : el.appendChild(box); }
    const r = ultimo;
    box.innerHTML = `<div class="hd"><h2>Por que o Portal recusa gravações</h2><button class="btn sec sm" id="dg-run">${rodando ? 'Conferindo…' : r ? 'Conferir de novo' : 'Conferir'}</button></div>
      <p class="hint" style="margin:0 0 10px">Confere, uma por uma, o que o Firebase exige para o funcionário bater ponto, mandar mensagem ou fazer pedido no Portal: no robô de teste e em quem teve gravação recusada. Só lê, não muda nada.</p>
      ${r ? r.casos.map(x => {
        if (x.erro) return `<div style="margin:10px 0"><b>${esc(x.nome)}</b><div class="hint">Não consegui ler: ${esc(x.erro)}</div></div>`;
        const ruins = x.itens.filter(i => !i.ok);
        return `<div style="margin:12px 0;padding:12px 14px;border:1px solid ${ruins.length ? 'var(--bad)' : 'var(--line)'};border-radius:12px">
          <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center"><b style="flex:1">${esc(x.nome)}</b>${x.quando ? `<span class="hint">recusado em ${esc(quando(x.quando))}${x.oque ? ' · ' + esc(x.oque) : ''}</span>` : ''}<span class="pill ${ruins.length ? 'bad' : 'ok'}">${ruins.length ? ruins.length + ' problema(s)' : 'tudo certo'}</span></div>
          <ul style="margin:8px 0 0;padding-left:18px">${x.itens.map(i => `<li style="margin:3px 0;color:${i.ok ? 'var(--mut)' : 'var(--bad)'}">${i.ok ? 'OK' : 'NÃO'} · ${i.txt}${!i.ok && i.como ? `<div class="hint" style="color:var(--txt)">${i.como}</div>` : ''}</li>`).join('')}</ul>
          ${!ruins.length ? '<div class="hint" style="margin-top:6px">Os dados conferem. Se ainda for recusado, as regras publicadas no Firebase não são as do pacote: cole o arquivo 2 do pacote mais novo.</div>' : ''}
          ${x.msg ? `<div class="hint" style="margin-top:6px">O que o aparelho registrou: ${esc(x.msg)}</div>` : ''}
          <div class="hint" style="margin-top:6px">Empresa ${esc(x.tid)} · login ${esc(x.uid)}</div></div>`;
      }).join('') + `<button class="btn ghost sm" id="dg-cp">Copiar o resultado</button>` : ''}`;
    const b = box.querySelector('#dg-run'); b.disabled = rodando;
    b.onclick = async () => { rodando = true; desenhar(el); try { ultimo = await diagnosticar(); } catch (e) { ultimo = { casos: [{ nome: 'Conferência', erro: e.message }] }; } rodando = false; desenhar(el); };
    const cp = box.querySelector('#dg-cp');
    if (cp) cp.onclick = () => { const t = ultimo.casos.map(x => x.erro ? `${x.nome}: ${x.erro}` : `${x.nome} (${x.tid}/${x.uid})${x.msg ? ' · ' + x.msg : ''}\n` + x.itens.map(i => `${i.ok ? 'OK ' : 'NÃO'} ${i.txt.replace(/<[^>]+>/g, '')}`).join('\n')).join('\n\n');
      try { navigator.clipboard.writeText(t).then(() => typeof toast === 'function' && toast('Copiado. Cole na conversa com o suporte.')); } catch (e) { } };
  }

  const _vm = vMonitor;
  vMonitor = async function (el) {
    const r = await _vm.apply(this, arguments);
    try { if (A.view === 'monitor' && (A.papel === 'dono' || !A.papel)) desenhar(el); } catch (e) { console.warn('diag portal', e); }
    return r;
  };
})();
