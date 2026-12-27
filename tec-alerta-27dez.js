/* =====================================================================
   Alerta de pico de erros (27/12/2026, item 15 da lista da Wevellen).
   Os erros de tela dos clientes chegam em errosTela (o conector grava, com n = quantas
   vezes no dia). Enquanto alguém da equipe técnica está com o Painel aberto, este
   arquivo acompanha quanto cada erro cresce: quando o mesmo erro passa do limite
   (padrão 30 vezes em 10 minutos), grava tecAlertas/{id} e todos da equipe técnica
   veem a faixa vermelha no topo, com o sistema, a tela, as empresas afetadas e a
   publicação que veio logo antes (a versão no ar).
   Limite: sem ninguém da equipe técnica com o Painel aberto, o pico só aparece quando
   alguém abrir (a lista de erros continua em Central de solução > Erros de tela).
   Tela nova: Suporte técnico > Alertas de erros (limite, minutos, testar o alerta).
   Voltar: tirar a linha <script src="tec-alerta-27dez.js"> do index.html.
   ===================================================================== */
(function () {
  'use strict';
  const T = window.NXTEC; if (!T || T.__alerta) return; T.__alerta = true;
  const { ok, E, SV, IC, agora, tsMs, fdh, fdc, ha, norm, dono, ehTec, meuEmail, meuNome, log, tenants, tPorId, erroTxt, LIM, repoDoSistema, repoNome, PUB, publicacoes, pubAntes, pubTitulo, CFG, lerCfg } = T;
  const D = document, X = window.EQX;
  const AL = T.ALERTA = { abertos: [], todos: [], ouvindo: false, obs: false, prev: null, ev: [], tocados: new Set(), lsk: 'nx:tec:al' };

  const hash = s => { let h = 5381; s = String(s); for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0; return h.toString(36); };
  const chaveDe = x => x.chave || ((x.sistema || '') + '|' + (x.msg || ''));
  const nomeEmp = e => (tPorId(e) || {}).nome || e;

  /* ---------------- acompanhar os erros (só equipe técnica) ---------------- */
  function carregarLS() { const s = ok(() => JSON.parse(localStorage.getItem(AL.lsk))); if (s && s.em && Date.now() - s.em < (CFG.alerta.minutos || 10) * 60e3) { AL.prev = s.prev || null; AL.ev = (s.ev || []).filter(e => Date.now() - e.t < 60 * 60e3); } }
  function salvarLS() { ok(() => localStorage.setItem(AL.lsk, JSON.stringify({ em: Date.now(), prev: AL.prev, ev: AL.ev.slice(-400) }))); }
  function observar() {
    if (AL.obs || !ehTec() || typeof FB === 'undefined' || !FB.db || !A.user) return; AL.obs = true;
    lerCfg().then(carregarLS);
    const desde = new Date(Date.now() - 864e5).toISOString().slice(0, 10);
    const u = FB.db.collection('errosTela').where('dia', '>=', desde).onSnapshot(s => ok(() => processar(s.docs.map(d => ({ id: d.id, ...d.data() })))), () => { AL.obs = false; });
    ok(() => A.unsub.push(() => { u(); AL.obs = false; }));
  }
  function processar(docs) {
    const agoraMs = Date.now(), atual = {}, info = {};
    docs.forEach(x => { if (x.resolvido) return; atual[x.id] = +x.n || 1; info[x.id] = x; });
    if (AL.prev) Object.entries(atual).forEach(([id, n]) => { const d = n - (AL.prev[id] || 0); if (d > 0) { const x = info[id]; AL.ev.push({ t: agoraMs, k: chaveDe(x), d, id }); } });
    AL.prev = atual;
    const jan = (CFG.alerta.minutos || 10) * 60e3; AL.ev = AL.ev.filter(e => agoraMs - e.t < Math.max(jan, 30 * 60e3));
    salvarLS();
    if (CFG.alerta.ligado === false) return;
    const soma = {}; AL.ev.filter(e => agoraMs - e.t < jan).forEach(e => { const s = soma[e.k] = soma[e.k] || { n: 0, ids: new Set(), ini: e.t }; s.n += e.d; s.ids.add(e.id); s.ini = Math.min(s.ini, e.t); });
    Object.entries(soma).forEach(([k, s]) => { if (s.n >= (CFG.alerta.limite || 30)) disparar(k, s, [...s.ids].map(i => info[i]).filter(Boolean)); });
  }
  async function disparar(k, s, docs, teste) {
    const x = docs[0] || {}, emp = [...new Set(docs.flatMap(d => [d.empresa, ...(d.empresas || [])]).filter(Boolean))].slice(0, 40);
    const bloco = Math.floor(Date.now() / (30 * 60e3)), id = `${teste ? 't' : 'p'}_${new Date().toISOString().slice(0, 10)}_${hash(k)}_${bloco}`;
    await publicacoes().catch(() => {});
    const repo = repoDoSistema(x.sistema + ' ' + (x.tela || '')), p = pubAntes(repo, new Date(s.ini).toISOString(), 3);
    const ref = FB.db.doc('tecAlertas/' + id);
    try {
      const at = await ref.get();
      if (at.exists) { if ((at.data().n || 0) < s.n) await ref.update({ n: s.n, atualizadoEm: agora() }); return id; }
      await ref.set({ tipo: 'pico', teste: !!teste, chave: LIM(k, 400), sistema: LIM(x.sistema, 60), tela: LIM(x.tela, 120), msg: LIM(x.msg, 300), n: s.n, janelaMin: CFG.alerta.minutos || 10, limite: CFG.alerta.limite || 30,
        empresas: emp, inicioEm: new Date(s.ini).toISOString(), detectadoEm: agora(), por: meuEmail(), status: 'aberto',
        versao: LIM(x.versao || (p ? `${repoNome(p.repo)} ${p.sha.slice(0, 7)} de ${fdh(p.em)}` : ''), 120), pub: p ? { id: p.id, repo: p.repo, sha: p.sha, em: p.em, titulo: LIM(pubTitulo(p), 160), url: p.url } : null });
      log('tec-alerta', `${teste ? 'Teste: ' : ''}${s.n} erros em ${CFG.alerta.minutos || 10} min · ${x.sistema || ''} ${x.tela || ''}`);
    } catch (e) { /* sem as regras novas o alerta fica só na tela de quem viu */ AL.local = { id, chave: k, sistema: x.sistema, tela: x.tela, msg: x.msg, n: s.n, empresas: emp, inicioEm: new Date(s.ini).toISOString(), detectadoEm: agora(), status: 'aberto', pub: p ? { id: p.id, repo: p.repo, em: p.em, titulo: pubTitulo(p), url: p.url } : null, local: true, teste: !!teste }; faixa(); }
    return id;
  }

  /* ---------------- alertas gravados ---------------- */
  function ouvir() {
    if (AL.ouvindo || !ehTec() || typeof FB === 'undefined' || !FB.db || !A.user) return; AL.ouvindo = true;
    const u = FB.db.collection('tecAlertas').orderBy('detectadoEm', 'desc').limit(60).onSnapshot(s => {
      AL.todos = s.docs.map(d => ({ id: d.id, ...d.data() })).filter(a => a.tipo); AL.abertos = AL.todos.filter(a => a.status === 'aberto');
      AL.abertos.forEach(a => { if (!AL.tocados.has(a.id)) { AL.tocados.add(a.id); if (Date.now() - (tsMs(a.detectadoEm) || 0) < 15 * 60e3) avisar(a); } });
      faixa(); if (A.view === 'tecalert') { const el = D.getElementById('view'); if (el && !D.querySelector('#modal-root .modal')) desenhar(el); }
    }, () => { AL.ouvindo = false; });
    ok(() => A.unsub.push(() => { u(); AL.ouvindo = false; }));
  }
  setInterval(() => ok(() => { if (A.user && FB_ON && ehTec()) { observar(); ouvir(); faixa(); } }), 3000);

  function avisar(a) {
    ok(() => { const c = new (window.AudioContext || window.webkitAudioContext)(); [0, .25].forEach(t => { const o = c.createOscillator(), g = c.createGain(); o.frequency.value = 880; g.gain.value = .08; o.connect(g); g.connect(c.destination); o.start(c.currentTime + t); o.stop(c.currentTime + t + .15); }); });
    ok(() => { if ('Notification' in window && Notification.permission === 'granted') new Notification('Pico de erros no ' + (a.sistema || 'sistema'), { body: `${a.n} erros em ${a.janelaMin || 10} min${a.tela ? ' · ' + a.tela : ''}`, tag: a.id }); });
  }
  const resumoA = a => `${a.n} erro${a.n === 1 ? '' : 's'} em ${a.janelaMin || 10} min · ${[a.sistema, a.tela].filter(Boolean).join(' · ') || 'sistema'}${a.empresas && a.empresas.length ? ` · ${a.empresas.length} empresa${a.empresas.length > 1 ? 's' : ''}` : ''}`;
  function faixa() {
    const cont = D.querySelector('.main .content'); if (!cont) return;
    let f = D.getElementById('tec-faixa'); const l = (AL.local ? [AL.local] : []).concat(AL.abertos);
    if (!ehTec() || !l.length) { if (f) f.remove(); return; }
    const a = l[0], sig = a.id + a.n + l.length;
    if (f && f.dataset.sig === sig) return;
    if (!f) { f = D.createElement('div'); f.id = 'tec-faixa'; cont.prepend(f); }
    f.dataset.sig = sig; f.className = 'tec-faixa' + (a.teste ? ' teste' : '');
    f.innerHTML = `<span class="tfa-i">${SV(IC.alerta, 20)}</span><div><b>${a.teste ? 'Teste do alerta: ' : ''}Pico de erros agora</b><span>${E(resumoA(a))}${a.pub ? ` · começou depois da publicação de ${E(fdc(a.pub.em))}` : ''}${l.length > 1 ? ` · mais ${l.length - 1} alerta${l.length > 2 ? 's' : ''}` : ''}</span></div><button class="btn sm" data-fa="ver">Ver</button>${a.tecId ? '' : `<button class="btn sm sec" data-fa="tec">Abrir chamado técnico</button>`}<button class="btn sm sec" data-fa="visto">Visto</button>`;
    f.querySelector('[data-fa=ver]').onclick = () => detalhe(a);
    const tb = f.querySelector('[data-fa=tec]'); if (tb) tb.onclick = () => abrirTec(a);
    f.querySelector('[data-fa=visto]').onclick = () => marcar(a, 'visto');
  }
  async function marcar(a, status, txt) {
    if (a.local) { AL.local = null; faixa(); return; }
    try { await FB.db.doc('tecAlertas/' + a.id).update({ status, [status + 'Em']: agora(), [status + 'Por']: meuEmail(), ...(txt ? { nota: LIM(txt, 300) } : {}) }); log('tec-alerta-' + status, resumoA(a)); toast(status === 'resolvido' ? 'Alerta resolvido.' : 'Marcado como visto. Continua na lista de alertas.'); }
    catch (e) { toast(erroTxt(e), true); }
  }
  async function abrirTec(a) {
    try {
      const id = await T.novo({ origem: 'alerta', gravidade: a.n >= (a.limite || 30) * 3 ? 'parado' : 'quebrada', titulo: `Pico de erros em ${String(a.tela || a.sistema || 'uma tela').slice(0, 120)}${a.tela && a.sistema ? ' (' + a.sistema + ')' : ''}`, sistema: a.sistema, tela: a.tela, erros: [a.msg].filter(Boolean),
        descricao: `${resumoA(a)}.\nComeçou ${fdh(a.inicioEm)}.${a.empresas && a.empresas.length ? '\nEmpresas: ' + a.empresas.map(nomeEmp).join(', ') : ''}`, empresas: a.empresas, versao: a.versao, alertaId: a.local ? '' : a.id, pubId: a.pub ? a.pub.id : '' });
      if (!a.local) await FB.db.doc('tecAlertas/' + a.id).update({ tecId: id, status: 'visto', vistoEm: agora(), vistoPor: meuEmail() }).catch(() => {});
      else { AL.local = null; faixa(); }
      toast('Chamado aberto na fila técnica.'); if (T.detalheFila) setTimeout(() => T.detalheFila(id), 700);
    } catch (e) { toast(erroTxt(e), true); }
  }
  function detalhe(a) {
    modal(`${a.teste ? 'Teste do alerta · ' : ''}Pico de erros`, `<div class="tec-al bad">${SV(IC.alerta)}<span><b>${E(resumoA(a))}</b>. Começou ${E(fdh(a.inicioEm))}, visto ${E(ha(a.detectadoEm))}.</span></div>
      <div class="tec-kv"><span>Sistema</span><b>${E(a.sistema || '—')}</b><span>Tela</span><b>${E(a.tela || '—')}</b><span>Versão no ar</span><b>${E(a.versao || '—')}</b><span>Situação</span><b>${E(a.status === 'aberto' ? 'Aberto' : a.status === 'visto' ? 'Visto por ' + (a.vistoPor || '') : 'Resolvido')}</b></div>
      <div class="tec-h4">Erro</div><code class="tec-pre">${E(a.msg || '')}</code>
      <div class="tec-h4">Empresas afetadas</div><p style="margin:0">${a.empresas && a.empresas.length ? a.empresas.map(e => E(nomeEmp(e))).join(', ') : 'O erro não informou a empresa.'}</p>
      ${a.pub ? `<div class="tec-h4">Publicação logo antes</div><div class="tec-al info">${SV(IC.pub)}<span>${E(fdh(a.pub.em))} · ${E(repoNome(a.pub.repo))}: ${E(a.pub.titulo)} <button type="button" class="btn ghost sm" id="ta-pub">Ver e como voltar</button></span></div>` : '<p class="hint">Nenhuma publicação do mesmo sistema nos 3 dias antes.</p>'}
      ${a.nota ? `<div class="tec-h4">Anotação</div><p>${E(a.nota)}</p>` : ''}`,
      { size: 'lg', foot: `<button class="btn sec" data-close>Fechar</button>${a.tecId ? `<button class="btn sec" id="ta-vt">${SV(IC.fila)}Ver chamado técnico</button>` : `<button class="btn sec" id="ta-tec">${SV(IC.fila)}Abrir chamado técnico</button>`}${a.status !== 'resolvido' ? `<button class="btn" id="ta-res">${SV(IC.ok)}Resolvido</button>` : ''}`,
        onMount: m => { m.classList.add('tec-md');
          const pb = m.querySelector('#ta-pub'); if (pb) pb.onclick = () => T.abrirPublicacao ? T.abrirPublicacao(a.pub.id) : window.open(a.pub.url, '_blank', 'noopener');
          const vt = m.querySelector('#ta-vt'); if (vt) vt.onclick = () => { closeModal(true); T.detalheFila && T.detalheFila(a.tecId); };
          const tc = m.querySelector('#ta-tec'); if (tc) tc.onclick = () => { closeModal(true); abrirTec(a); };
          const rs = m.querySelector('#ta-res'); if (rs) rs.onclick = async () => { const t = await nxPrompt('O que resolveu? (fica registrado)', '', { titulo: 'Marcar como resolvido', sim: 'Resolvido' }); if (t == null) return; if (String(t).trim().length < 5) return toast('Escreva o que resolveu.', true); closeModal(true); marcar(a, 'resolvido', t); };
        } });
  }

  /* ---------------- tela: Alertas de erros ---------------- */
  function desenhar(el) {
    ouvir();
    el.innerHTML = `<div class="tec-v">
      <section class="panel tec-hero"><div style="display:flex;gap:14px;align-items:flex-start"><span class="tec-hi">${SV(IC.sino, 24)}</span><div><h2>Alertas de erros</h2><p>Quando o mesmo erro aparece ${E(CFG.alerta.limite || 30)} vezes em ${E(CFG.alerta.minutos || 10)} minutos na tela dos clientes, a equipe técnica recebe uma faixa vermelha no topo do Painel, com som. Funciona enquanto alguém da equipe técnica está com o Painel aberto.</p></div></div>
        <div class="tec-ac"><button class="btn sec" id="ta-cfg">Limite e minutos</button><button class="btn sec" id="ta-not">Avisar no computador</button><button class="btn sec" id="ta-tst">Testar o alerta</button></div></section>
      ${CFG.alerta.ligado === false ? '<div class="tec-al">O alerta está desligado. Ligue em Limite e minutos.</div>' : ''}
      <section class="panel"><h3 style="margin:0 0 10px">Últimos alertas</h3>${AL.todos.length ? `<ul class="ta-l">${AL.todos.map((a, i) => `<li class="${a.status}"><button type="button" data-ta="${i}"><span class="tec-chip ${a.status === 'aberto' ? 'bad' : a.status === 'visto' ? 'warn' : 'ok'}">${a.teste ? 'Teste · ' : ''}${a.status === 'aberto' ? 'Aberto' : a.status === 'visto' ? 'Visto' : 'Resolvido'}</span><b>${E(resumoA(a))}</b><small>${E(fdh(a.detectadoEm))}${a.pub ? ' · depois da publicação de ' + E(fdc(a.pub.em)) : ''}${a.tecId ? ' · com chamado técnico' : ''}</small></button></li>`).join('')}</ul>` : '<p class="hint">Nenhum alerta até agora.</p>'}</section></div>`;
    el.querySelector('#ta-cfg').onclick = abrirCfg;
    el.querySelector('#ta-not').onclick = () => { if (!('Notification' in window)) return toast('Este navegador não mostra avisos.', true); Notification.requestPermission().then(p => toast(p === 'granted' ? 'Pronto: o computador avisa mesmo com o Painel em outra aba.' : 'O navegador não deixou. Libere as notificações do site nas configurações dele.', p !== 'granted')); };
    el.querySelector('#ta-tst').onclick = async () => { const id = await disparar('teste|' + meuEmail(), { n: CFG.alerta.limite || 30, ini: Date.now() - 4 * 60e3 }, [{ sistema: 'NEXUM RH', tela: 'Teste do alerta', msg: 'Este é um alerta de teste criado por ' + meuNome() + '. Pode marcar como resolvido.', empresas: [] }], true); toast(id ? 'Alerta de teste criado. Veja a faixa no topo.' : 'Não foi possível criar o teste.'); };
    el.querySelectorAll('[data-ta]').forEach(b => b.onclick = () => detalhe(AL.todos[+b.dataset.ta]));
  }
  async function abrirCfg() {
    await lerCfg(); const c = CFG.alerta;
    modal('Limite do alerta', `<div class="tec-fg"><label>Quantas vezes o mesmo erro<input class="inp" type="number" min="3" max="1000" id="tc-l" value="${E(c.limite || 30)}"></label><label>Em quantos minutos<input class="inp" type="number" min="1" max="120" id="tc-m" value="${E(c.minutos || 10)}"></label><label class="full" style="flex-direction:row;align-items:center;gap:8px"><input type="checkbox" id="tc-on" ${c.ligado === false ? '' : 'checked'}>Alerta ligado</label></div>`,
      { foot: `<button class="btn sec" data-close>Cancelar</button><button class="btn" id="tc-ok">Salvar</button>`, onMount: m => { m.classList.add('tec-md'); m.querySelector('#tc-ok').onclick = async () => {
        const l = Math.round(+m.querySelector('#tc-l').value), mi = Math.round(+m.querySelector('#tc-m').value); if (!(l >= 3 && l <= 1000) || !(mi >= 1 && mi <= 120)) return toast('Use de 3 a 1000 vezes e de 1 a 120 minutos.', true);
        const al = { limite: l, minutos: mi, ligado: m.querySelector('#tc-on').checked };
        try { await FB.db.doc('tecAlertas/_config').set({ alerta: al, prazos: CFG.prazos || {} }, { merge: true }); CFG.alerta = al; log('tec-alerta-config', JSON.stringify(al)); closeModal(true); toast('Salvo.'); go('tecalert', true); } catch (e) { toast(erroTxt(e), true); }
      }; } });
  }

  /* ---------------- sino ---------------- */
  if (X && Array.isArray(X.notif)) X.notif.push(() => ehTec() ? AL.abertos.slice(0, 3).map(a => ({ k: 'tal:' + a.id, ic: IC.alerta, tit: `${a.teste ? 'Teste: ' : ''}Pico de erros · ${a.sistema || 'sistema'}`, sub: resumoA(a), desde: a.detectadoEm, urg: true, abrir: () => detalhe(a) })) : []);

  T.processarErros = processar; T.dispararAlerta = disparar;
  T.view('tecalert', 'Alertas de erros', IC.sino, el => desenhar(el), { soTec: true });

  const st = D.createElement('style'); st.id = 'tec-alerta-27dez-css';
  st.textContent = `
.tec-faixa{display:flex;gap:12px;align-items:center;flex-wrap:wrap;background:#B91C1C;color:#fff;padding:10px 18px;position:sticky;top:0;z-index:20}.tec-faixa.teste{background:#9A5F0E}
.tec-faixa>div{flex:1;min-width:220px}.tec-faixa b{display:block;font-size:14px}.tec-faixa span{font-size:13px;color:#FDE2E2}.tec-faixa.teste span{color:#FCE9C8}.tfa-i{display:grid;place-items:center}
.tec-faixa .btn,.tec-faixa .btn.sm{background:#fff!important;color:#8B1414!important;border-color:#fff!important}.tec-faixa .btn.sec,.tec-faixa .btn.sm.sec{background:transparent!important;color:#fff!important;border-color:rgba(255,255,255,.55)!important}
.ta-l{list-style:none;margin:0;padding:0;display:grid;gap:8px}.ta-l button{all:unset;box-sizing:border-box;cursor:pointer;width:100%;display:flex;flex-direction:column;gap:4px;align-items:flex-start;border:1px solid var(--line);border-radius:12px;padding:10px 12px}.ta-l button:hover{border-color:var(--pri,#1F5FE8)}.ta-l li.aberto button{border-color:#F7C1C1;background:#FFF7F7}.ta-l b{font-size:14px}.ta-l small{color:var(--mut);font-size:12.5px}
html[data-theme=dark] .ta-l li.aberto button{background:#3A1616;border-color:#5B2323}
`;
  D.head.appendChild(st);
})();
