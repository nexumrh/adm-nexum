/* =====================================================================
   Painel do Dono > Aparelhos e recursos (27/12/2026, pedido da Wevellen)
   Três abas, só para a proprietária:
   1) Versões dos aparelhos: o NEXUM RH e o Portal do Colaborador informam a
      versão carregada, o navegador, o sistema, se estão instalados como app
      e o último acesso (coleção aparelhos, gravada por modulos/nx-aparelho-
      27dez.js do nexum-rh). A versão é comparada com o arquivo que está no ar
      em rh.nexumdp.com.br: Em dia, Presa na versão antiga (abriu depois da
      publicação e continua na antiga) ou Antiga (não abriu desde então).
   2) Forçar atualização: para todas as empresas ou uma. Os aparelhos apagam
      o cache das páginas e dos módulos e recarregam quando a pessoa não está
      digitando nem com a câmera ligada.
   3) Liga e desliga de recursos: desliga na hora um módulo (visual novo,
      tela) do RH ou do Portal, para todas as empresas ou uma, sem publicar.
      Ponto, biometria, rosto, escala, banco de horas, suporte, segurança e
      bloqueio nunca aparecem aqui (e o próprio RH/Portal recusa desligá-los).
   Os pedidos ficam em plataforma/recursos (sem e-mail nem nome de empresa:
   cada empresa vira um código sha-256). Quem fez, quando e o motivo ficam no
   histórico da equipe (logEquipe, acoes rec-forcar, rec-desligar, rec-ligar).
   Voltar: tirar a linha <script src="aparelhos-recursos-27dez.js"> do index.html.
   ===================================================================== */
(function () {
  'use strict';
  if (typeof NAV === 'undefined' || typeof go !== 'function' || typeof A === 'undefined' || window.__ap27) return;
  window.__ap27 = 1;
  const W = window, D = document, RH = 'https://rh.nexumdp.com.br/';
  const E = s => (typeof esc === 'function' ? esc(s) : String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])));
  const SV = (d, n) => `<svg viewBox="0 0 24 24" width="${n || 18}" height="${n || 18}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const IP = {
    apar: '<rect x="2" y="4" width="13" height="10" rx="1.5"/><path d="M6 18h5M8.5 14v4"/><rect x="17" y="7" width="5" height="12" rx="1.2"/><path d="M19.5 16.5h0"/>',
    atual: '<path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/>',
    lig: '<path d="M12 3v8"/><path d="M6.3 7.3a8 8 0 1 0 11.4 0"/>',
    ok: '<path d="M20 6 9 17l-5-5"/>', alerta: '<path d="M12 9v4M12 17h0"/><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/>',
    escudo: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>', hist: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 7v5l3 2"/>',
    cel: '<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>', pc: '<rect x="3" y="4" width="18" height="12" rx="1.5"/><path d="M8 20h8M12 16v4"/>'
  };
  /* mesma lista do modulos/nx-aparelho-27dez.js do nexum-rh: nunca oferecer estes */
  const PROTEGIDO = /ponto|bio|face|rosto|camera|camara|escala|folga|(^|-)bh(-|$)|abono|atestado|aparelho|nx-base|nx-reset|lgpd|privacidade|termos|seguranca|licenca|bloqueio|mensalidade|falha|totem|cerca|suporte|olivia|vercomo|contador|portal-app|portal-menu|lixeira|pesq-resp/i;
  /* arquivos do sistema que não entram em "Outros arquivos" (pagamento, contrato, cadastro, telas retiradas, base visual) */
  const NAO_LISTAR = /pay|fidelidade|cancelar|cadastro|proposta|modulos-16dez|visual-16dez|copiar|avisos-imagens|painel-rh-nome|ofertas/i;
  const APPS = { rh: 'NEXUM RH', portal: 'Portal do Colaborador' };
  const ST = { aba: 'ver', lista: null, erroLista: '', atual: {}, cat: null, rec: {}, h2t: {}, t2h: {}, f: { emp: '', app: '', sit: '', q: '', dias: 30 }, hist: null };
  const dono = () => A.papel === 'dono';
  const ok = f => { try { return f(); } catch (e) { self.__eng && __eng(e); } };

  /* ---------- menu ---------- */
  try { ICO.apar = IP.apar; } catch (e) { }
  try { if (!NAV.some(n => n[0] === 'apar')) NAV.push(['apar', 'Aparelhos e recursos']); } catch (e) { }
  try { const g = MENU_GRUPOS.find(x => x[0] === 'PLATAFORMA'); if (g && !g[1].includes('apar')) { const i = g[1].indexOf('stat'); g[1].splice(i > -1 ? i + 1 : g[1].length, 0, 'apar'); } } catch (e) { }
  function botaoMenu() {
    try {
      const nav = D.querySelector('.side .nav'); if (!nav || !dono() || nav.querySelector('button[data-v="apar"]')) return;
      const b = D.createElement('button'); b.dataset.v = 'apar'; b.innerHTML = `${ic(IP.apar)}<span>Aparelhos e recursos</span>`; b.onclick = () => go('apar');
      const ref = nav.querySelector('button[data-v="stat"]') || nav.querySelector('button[data-v="plat"]');
      if (ref && ref.parentNode) ref.parentNode.insertBefore(b, ref.nextSibling); else nav.appendChild(b);
    } catch (e) { }
  }
  setInterval(botaoMenu, 1500); botaoMenu();
  { const _go = go; go = function (v) {
      if (v !== 'apar') return _go.apply(this, arguments);
      if (!dono()) { toast('Esta tela é só da proprietária da plataforma.', true); return; }
      A.view = 'apar'; try { $('#side').classList.remove('open'); } catch (e) { }
      $$('.side .nav button[data-v]').forEach(b => b.classList.toggle('on', b.dataset.v === 'apar')); $('#t-view').textContent = 'Aparelhos e recursos';
      try { $('.content').scrollTop = 0; } catch (e) { }
      tela($('#view'));
    }; }

  /* ---------- leitura ---------- */
  const hex = (b, n) => [...new Uint8Array(b)].slice(0, n).map(x => x.toString(16).padStart(2, '0')).join('');
  const dig = async (alg, t, n) => hex(await crypto.subtle.digest(alg, new TextEncoder().encode(t)), n);
  const rotuloDe = t => { let m, mx = ''; const r = /modulos\/[\w.-]+\.js\?v=(\d{8}[a-z]?)/g; while ((m = r.exec(t))) if (m[1] > mx) mx = m[1]; return mx; };
  const modulosDe = t => { const l = []; let m; const r = /<script src="modulos\/([\w.-]+)\.js/g; while ((m = r.exec(t))) if (!l.includes(m[1])) l.push(m[1]); return l; };
  const rot = r => r ? `${r.slice(6, 8)}/${r.slice(4, 6)}${r.length > 8 ? ' ' + r.slice(8) : ''}` : '—';
  async function lerAtual() {
    const arq = { rh: 'index.html', portal: 'nexum_portal.html' };
    await Promise.all(Object.keys(arq).map(async a => {
      try { const r = await fetch(RH + arq[a] + '?nxv=' + Date.now(), { cache: 'no-store' }); if (!r.ok) throw new Error(r.status); const t = await r.text();
        ST.atual[a] = { h: await dig('SHA-1', t, 8), rot: rotuloDe(t), mods: modulosDe(t), em: ST.atual[a] && ST.atual[a].em }; } catch (e) { ST.atual[a] = { erro: String(e.message || e) }; }
      try { const g = await fetch('https://api.github.com/repos/nexumrh/nexum-rh/commits?per_page=1&path=' + arq[a]); if (g.ok) { const j = await g.json(); const d = j && j[0] && j[0].commit && j[0].commit.committer && j[0].commit.committer.date; if (d && ST.atual[a]) ST.atual[a].em = new Date(d).getTime(); } } catch (e) { }
    }));
  }
  async function lerCat() { try { const r = await fetch(RH + 'recursos.json?nxv=' + Date.now(), { cache: 'no-store' }); ST.cat = r.ok ? await r.json() : { itens: [] }; } catch (e) { ST.cat = { itens: [], erro: 1 }; } }
  async function lerHashes() { for (const t of (A.tenants || [])) if (!ST.t2h[t.id]) { const h = await dig('SHA-256', 'nx:' + t.id, 8); ST.t2h[t.id] = h; ST.h2t[h] = t; } }
  async function lerRec() { try { const s = await FB.db.doc('plataforma/recursos').get(); ST.rec = s.exists ? (s.data() || {}) : {}; } catch (e) { ST.rec = {}; } }
  const ms = v => v && typeof v.toDate === 'function' ? v.toDate().getTime() : (typeof v === 'number' ? v : (v ? new Date(v).getTime() : 0));
  async function lerLista() {
    try { const s = await FB.db.collection('aparelhos').orderBy('ultimo', 'desc').limit(3000).get();
      ST.lista = s.docs.map(d => { const x = d.data() || {}; return { id: d.id, ...x, ult: ms(x.ultimo), pri: ms(x.primeiro) }; }); ST.erroLista = ''; }
    catch (e) { ST.lista = []; ST.erroLista = e.code || e.message || 'erro'; }
  }
  async function lerHist() {
    try { const s = await FB.db.collection('logEquipe').where('acao', 'in', ['rec-forcar', 'rec-desligar', 'rec-ligar']).get();
      ST.hist = s.docs.map(d => d.data()).sort((a, b) => String(b.em || '').localeCompare(String(a.em || ''))).slice(0, 40); } catch (e) { ST.hist = []; }
  }
  async function carregar(tudo) {
    const p = [lerHashes(), lerRec()]; if (tudo || !ST.cat) p.push(lerAtual(), lerCat()); if (tudo || !ST.lista) p.push(lerLista()); if (tudo || !ST.hist) p.push(lerHist());
    await Promise.all(p);
  }

  /* ---------- situação de cada aparelho ---------- */
  function situ(x) {
    const at = ST.atual[x.app] || {};
    if (!x.versao || !at.h) return ['sem', 'Sem informação', ''];
    if (x.versao === at.h) return ['dia', 'Em dia', 'ok'];
    if (at.em && x.ult > at.em + 10 * 60000) return ['presa', 'Presa na versão antiga', 'bad'];
    return ['antiga', 'Antiga (não abriu desde a versão nova)', 'warn'];
  }
  const quando = t => { if (!t) return '—'; const d = Date.now() - t, m = Math.round(d / 60000); if (m < 2) return 'agora'; if (m < 60) return m + ' min atrás'; const h = Math.round(m / 60); if (h < 24) return h + ' h atrás'; const dd = Math.round(h / 24); if (dd < 31) return dd + (dd === 1 ? ' dia atrás' : ' dias atrás'); return new Date(t).toLocaleDateString('pt-BR'); };
  const dataH = t => t ? new Date(t).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—';
  const nomeEmp = tid => { const t = (A.tenants || []).find(x => x.id === tid); return t ? t.nome : tid; };
  const quem = () => { const em = String((A.user && A.user.email) || '').toLowerCase(); return { email: em, nome: (typeof nomeEu === 'function' ? nomeEu() : 'Proprietária') }; };
  const log = (acao, txt) => { try { if (typeof logEq === 'function') logEq(acao, txt); else FB.db.collection('logEquipe').add({ uid: A.uid, email: quem().email, nome: quem().nome, papel: 'dono', acao, txt: String(txt || '').slice(0, 300), em: new Date().toISOString() }); } catch (e) { } };

  /* ---------- tela ---------- */
  async function tela(el, recarregar) {
    if (!el) return;
    el.innerHTML = '<div class="panel empty"><b>Lendo os aparelhos e os recursos…</b></div>';
    await carregar(recarregar);
    if (A.view !== 'apar') return;
    const abas = [['ver', 'Versões dos aparelhos', IP.cel], ['forcar', 'Forçar atualização', IP.atual], ['rec', 'Liga e desliga de recursos', IP.lig]];
    el.innerHTML = `<div class="ap27">
      <section class="ap27-hero"><div class="ic">${SV(IP.apar, 26)}</div><div class="tx"><h2>Aparelhos e recursos</h2><p>Veja a versão que cada aparelho do NEXUM RH e do Portal está usando, mande todos atualizarem e desligue na hora um recurso que deu defeito, sem publicar nada.</p></div>
        <div class="ac"><button class="btn sec" id="ap27-rl">${SV(IP.atual, 16)} Ler de novo</button></div></section>
      <div class="tabs ap27-tabs">${abas.map(([k, l, i]) => `<button type="button" data-ab="${k}" class="${ST.aba === k ? 'on' : ''}">${SV(i, 16)} ${l}</button>`).join('')}</div>
      <div id="ap27-c"></div></div>`;
    $('#ap27-rl', el).onclick = () => tela(el, true);
    $$('[data-ab]', el).forEach(b => b.onclick = () => { ST.aba = b.dataset.ab; tela(el); });
    const c = $('#ap27-c', el);
    if (ST.aba === 'ver') abaVer(c); else if (ST.aba === 'forcar') abaForcar(c); else abaRec(c);
  }
  const recarregar = () => { const el = D.getElementById('view'); if (el && A.view === 'apar') tela(el); };

  /* ---------- aba 1: versões ---------- */
  function abaVer(c) {
    const f = ST.f, lim = Date.now() - f.dias * 864e5;
    const todos = (ST.lista || []).filter(x => !f.dias || x.ult >= lim);
    const comS = todos.map(x => ({ x, s: situ(x) }));
    const conta = k => comS.filter(o => o.s[0] === k).length;
    const at = a => { const v = ST.atual[a] || {}; return v.erro ? `<span class="pill bad">não consegui ler (${E(v.erro)})</span>` : `<b>${E(rot(v.rot))}</b> <span class="hint">código ${E((v.h || '').slice(0, 8))}${v.em ? ' · publicado ' + E(dataH(v.em)) : ''}</span>`; };
    let l = comS.filter(o => (!f.emp || o.x.tid === f.emp) && (!f.app || o.x.app === f.app) && (!f.sit || o.s[0] === f.sit));
    const q = f.q.trim().toLowerCase(); if (q) l = l.filter(o => [o.x.nome, o.x.empresa, o.x.navegador, o.x.sistema, o.x.perfil].join(' ').toLowerCase().includes(q));
    const emps = [...new Set(todos.map(x => x.tid))].map(t => [t, nomeEmp(t)]).sort((a, b) => String(a[1]).localeCompare(String(b[1])));
    const grupos = {}; l.forEach(o => (grupos[o.x.tid] = grupos[o.x.tid] || []).push(o));
    const ordem = Object.keys(grupos).sort((a, b) => { const p = k => grupos[k].filter(o => o.s[0] === 'presa').length; return p(b) - p(a) || String(nomeEmp(a)).localeCompare(String(nomeEmp(b))); });
    let n = 0;
    const linhas = ordem.map(tid => {
      const g = grupos[tid], presos = g.filter(o => o.s[0] !== 'dia').length;
      const rows = g.map(o => { if (n++ >= 600) return ''; const x = o.x;
        return `<tr><td><b>${E(x.nome || '—')}</b><div class="hint">${E(x.perfil || '')}</div></td><td>${E(APPS[x.app] || x.app)}</td>
          <td><span class="ap27-dv">${SV(x.tipo === 'computador' ? IP.pc : IP.cel, 15)} ${E(x.tipo || '')}</span><div class="hint">${E(x.navegador || '')} · ${E(x.sistema || '')}${x.instalado ? ' · app instalado' : ''}</div></td>
          <td><span class="pill ${o.s[2]}">${E(o.s[1])}</span><div class="hint">${E(rot(x.rotulo))} · ${E(String(x.versao || '').slice(0, 8))}</div>${(x.desligados || []).length ? `<div class="hint">Desligado aqui: ${E(x.desligados.join(', '))}</div>` : ''}</td>
          <td title="${E(dataH(x.ult))}">${E(quando(x.ult))}</td></tr>`; }).join('');
      return `<section class="panel ap27-emp"><div class="ap27-eh"><div><h3>${E(nomeEmp(tid))}</h3><span class="hint">${g.length} aparelho${g.length === 1 ? '' : 's'}${presos ? ' · ' + presos + ' fora da versão atual' : ' · todos em dia'}</span></div>
        <button class="btn sec sm" data-fz="${E(tid)}">${SV(IP.atual, 15)} Forçar atualização desta empresa</button></div>
        <div class="ap27-tw"><table class="ap27-t"><thead><tr><th>Pessoa</th><th>Sistema</th><th>Aparelho</th><th>Versão</th><th>Último acesso</th></tr></thead><tbody>${rows}</tbody></table></div></section>`;
    }).join('');
    c.innerHTML = `<div class="ap27-nums"><div><b>${todos.length}</b><span>aparelhos com acesso ${f.dias ? 'nos últimos ' + f.dias + ' dias' : ''}</span></div><div class="ok"><b>${conta('dia')}</b><span>em dia</span></div>
        <div class="bad"><b>${conta('presa')}</b><span>presos na versão antiga</span></div><div class="warn"><b>${conta('antiga')}</b><span>antigos, sem abrir desde a versão nova</span></div></div>
      <section class="panel ap27-vers"><div><span class="hint">No ar agora · NEXUM RH</span><div>${at('rh')}</div></div><div><span class="hint">No ar agora · Portal do Colaborador</span><div>${at('portal')}</div></div>
        <p class="hint" style="margin:0;grid-column:1/-1">"Presa na versão antiga" é o aparelho que abriu o sistema depois da última publicação e continuou na versão de antes, a causa mais comum de "a novidade não apareceu para mim". Para esses, use Forçar atualização.</p></section>
      <section class="panel ap27-fil"><select class="inp" id="ap27-fe"><option value="">Todas as empresas</option>${emps.map(([t, nm]) => `<option value="${E(t)}" ${t === f.emp ? 'selected' : ''}>${E(nm)}</option>`).join('')}</select>
        <select class="inp" id="ap27-fa"><option value="">RH e Portal</option><option value="rh" ${f.app === 'rh' ? 'selected' : ''}>Só NEXUM RH</option><option value="portal" ${f.app === 'portal' ? 'selected' : ''}>Só Portal</option></select>
        <select class="inp" id="ap27-fs"><option value="">Todas as situações</option><option value="presa" ${f.sit === 'presa' ? 'selected' : ''}>Presos na versão antiga</option><option value="antiga" ${f.sit === 'antiga' ? 'selected' : ''}>Antigos sem abrir</option><option value="dia" ${f.sit === 'dia' ? 'selected' : ''}>Em dia</option></select>
        <select class="inp" id="ap27-fd"><option value="7" ${f.dias === 7 ? 'selected' : ''}>Últimos 7 dias</option><option value="30" ${f.dias === 30 ? 'selected' : ''}>Últimos 30 dias</option><option value="0" ${!f.dias ? 'selected' : ''}>Todo o período</option></select>
        <input class="inp" id="ap27-fq" placeholder="Procurar pessoa, empresa ou navegador" value="${E(f.q)}"></section>
      ${ST.erroLista ? `<section class="panel"><p style="margin:0" class="hint">Não consegui ler os aparelhos (${E(ST.erroLista)}).</p></section>` : ''}
      ${!(ST.lista || []).length && !ST.erroLista ? `<section class="panel empty"><b>Nenhum aparelho informou a versão ainda.</b><p class="hint" style="margin:6px 0 0">Os aparelhos aparecem aqui quando alguém abre o NEXUM RH ou o Portal depois que as regras novas do banco forem coladas (pacote COLAR-TUDO, item 2, bloco aparelhos). Forçar atualização e o liga e desliga já funcionam sem isso.</p></section>` : ''}
      ${l.length || !(ST.lista || []).length ? linhas : '<section class="panel empty"><b>Nenhum aparelho com esses filtros.</b></section>'}
      ${n > 600 ? `<p class="hint">Mostrando os primeiros 600 aparelhos. Use os filtros para ver os outros.</p>` : ''}`;
    const set = (k, v) => { ST.f[k] = v; abaVer(c); };
    $('#ap27-fe', c).onchange = e => set('emp', e.target.value); $('#ap27-fa', c).onchange = e => set('app', e.target.value);
    $('#ap27-fs', c).onchange = e => set('sit', e.target.value); $('#ap27-fd', c).onchange = e => set('dias', +e.target.value);
    let tq; $('#ap27-fq', c).oninput = e => { clearTimeout(tq); const v = e.target.value; tq = setTimeout(() => { ST.f.q = v; abaVer(c); const i = $('#ap27-fq', c); if (i) { i.focus(); i.setSelectionRange(v.length, v.length); } }, 300); };
    $$('[data-fz]', c).forEach(b => b.onclick = () => forcar(b.dataset.fz));
  }

  /* ---------- aba 2: forçar atualização ---------- */
  function aplicados(ts, tid) { const l = (ST.lista || []).filter(x => (!tid || x.tid === tid) && x.ult >= ts - 60000); return [l.filter(x => (+x.forca || 0) >= ts).length, l.length]; }
  function abaForcar(c) {
    const fz = ST.rec.forcar || {}, emp = fz.emp || {};
    const ultTodas = +fz.todas || 0;
    const porEmp = Object.keys(emp).map(h => ({ h, t: ST.h2t[h], em: +emp[h] || 0 })).sort((a, b) => b.em - a.em);
    const ts = (A.tenants || []).slice().sort((a, b) => String(a.nome).localeCompare(String(b.nome)));
    c.innerHTML = `<section class="panel"><h3 style="margin:0 0 6px">Como funciona</h3>
        <p class="hint" style="margin:0">Os aparelhos da empresa apagam o cache das páginas e dos módulos e abrem a versão nova. Quem está com o sistema aberto vê um aviso e o sistema recarrega sozinho quando a pessoa termina o que está fazendo (não recarrega no meio de um formulário, de uma janela aberta ou com a câmera ligada). Quem está com o sistema fechado atualiza ao abrir. Os arquivos do reconhecimento facial e do Firebase continuam guardados, e as notificações no celular não mudam.</p></section>
      <div class="ap27-two"><section class="panel ap27-card"><div class="ap27-ci">${SV(IP.atual, 22)}</div><h3>Todas as empresas</h3>
          <p class="hint">${ultTodas ? 'Último pedido: ' + E(dataH(ultTodas)) + ' · ' + aplicados(ultTodas)[0] + ' de ' + aplicados(ultTodas)[1] + ' aparelhos com acesso depois já atualizaram' : 'Nenhum pedido feito ainda.'}</p>
          <button class="btn" id="ap27-ft">Forçar atualização em todas</button></section>
        <section class="panel ap27-card"><div class="ap27-ci">${SV(IP.apar, 22)}</div><h3>Uma empresa</h3>
          <select class="inp" id="ap27-fse"><option value="">Escolha a empresa</option>${ts.map(t => `<option value="${E(t.id)}">${E(t.nome)}</option>`).join('')}</select>
          <button class="btn" id="ap27-fem" style="margin-top:10px">Forçar atualização nesta empresa</button></section></div>
      ${porEmp.length ? `<section class="panel"><h3 style="margin:0 0 8px">Pedidos por empresa</h3><div class="ap27-tw"><table class="ap27-t"><thead><tr><th>Empresa</th><th>Pedido em</th><th>Aparelhos que já atualizaram</th></tr></thead><tbody>
        ${porEmp.map(o => { const a = o.t ? aplicados(o.em, o.t.id) : [0, 0]; return `<tr><td>${E(o.t ? o.t.nome : 'Empresa removida')}</td><td>${E(dataH(o.em))}</td><td>${a[1] ? a[0] + ' de ' + a[1] : '<span class="hint">ninguém abriu o sistema desde o pedido</span>'}</td></tr>`; }).join('')}</tbody></table></div></section>` : ''}
      ${historico()}`;
    $('#ap27-ft', c).onclick = () => forcar('');
    $('#ap27-fem', c).onclick = () => { const v = $('#ap27-fse', c).value; if (!v) return toast('Escolha a empresa.', true); forcar(v); };
  }
  async function forcar(tid) {
    const alvo = tid ? 'os aparelhos da ' + nomeEmp(tid) : 'os aparelhos de todas as empresas';
    const sim = await nxConfirm(`Vou pedir para ${alvo} apagarem o cache e abrirem a versão nova do NEXUM RH e do Portal. Quem estiver no meio de alguma coisa termina antes; o sistema recarrega sozinho depois.`, { titulo: 'Forçar atualização?', sim: 'Forçar atualização', nao: 'Cancelar', perigo: false });
    if (!sim) return;
    const agora = Date.now();
    try {
      await lerHashes();
      const d = tid ? { forcar: { emp: { [ST.t2h[tid]]: agora } } } : { forcar: { todas: agora } };
      await FB.db.doc('plataforma/recursos').set(d, { merge: true });
      log('rec-forcar', (tid ? nomeEmp(tid) + ' (' + tid + ')' : 'todas as empresas'));
      toast('Pedido enviado. Os aparelhos atualizam assim que estiverem livres.'); ST.hist = null; recarregar();
    } catch (e) { toast(/permission/i.test(e.code || '') ? 'Sem permissão: só a conta dona da plataforma pode forçar a atualização.' : 'Não foi possível enviar: ' + (e.code || e.message), true); }
  }

  /* ---------- aba 3: liga e desliga ---------- */
  function itensDe(app) {
    const cat = (ST.cat && ST.cat.itens) || [], noAr = (ST.atual[app] && ST.atual[app].mods) || null;
    const l = cat.filter(i => i.app === app && !PROTEGIDO.test(i.arquivo)).map(i => ({ ...i, existe: !noAr || noAr.includes(i.arquivo) }));
    if (noAr) noAr.filter(m => !PROTEGIDO.test(m) && !NAO_LISTAR.test(m) && !l.some(i => i.arquivo === m)).forEach(m => l.push({ app, arquivo: m, nome: m, grupo: 'Outros arquivos no ar', texto: 'Arquivo sem descrição no catálogo (recursos.json do nexum-rh).', existe: true }));
    /* desligados que não estão mais no catálogo nem no ar continuam aparecendo para poder religar */
    const ds = ST.rec.desligados || {}, ks = new Set(Object.keys(ds.todas || {})); Object.values(ds.emp || {}).forEach(m => Object.keys(m || {}).forEach(k => ks.add(k)));
    ks.forEach(k => { const [a, f] = k.split(':'); if (a === app && f && !l.some(i => i.arquivo === f)) l.push({ app, arquivo: f, nome: f, grupo: 'Fora do sistema', texto: 'Este arquivo não está mais no sistema.', existe: false }); });
    return l;
  }
  function estado(app, arq) {
    const k = app + ':' + arq, ds = ST.rec.desligados || {}, t = (ds.todas || {})[k];
    const emps = Object.entries(ds.emp || {}).filter(([, m]) => m && m[k]).map(([h, m]) => ({ h, t: ST.h2t[h], em: +(m[k].em || 0) }));
    return { k, todas: t ? +(t.em || 0) || 1 : 0, emps };
  }
  function abaRec(c) {
    const bloco = app => {
      const l = itensDe(app), grupos = {}; l.forEach(i => (grupos[i.grupo || 'Outros'] = grupos[i.grupo || 'Outros'] || []).push(i));
      const linha = i => {
        const s = estado(app, i.arquivo);
        const st = s.todas ? '<span class="pill bad">Desligado para todas</span>' : s.emps.length ? `<span class="pill warn">Desligado em ${s.emps.length} empresa${s.emps.length === 1 ? '' : 's'}</span>` : '<span class="pill ok">Ligado</span>';
        return `<div class="ap27-r"><div class="tx"><b>${E(i.nome)}</b> ${st}${i.existe ? '' : ' <span class="pill">não está mais no sistema</span>'}<div class="hint">${E(i.texto || '')}</div><div class="hint ap27-arq">${E(i.arquivo)}.js${s.todas ? ' · desligado em ' + E(dataH(s.todas)) : ''}</div>
            ${s.emps.length ? `<div class="ap27-es">${s.emps.map(o => `<span class="ap27-e">${E(o.t ? o.t.nome : 'Empresa removida')}<button type="button" class="btn ghost sm" data-lg="${E(s.k)}" data-h="${E(o.h)}">Ligar</button></span>`).join('')}</div>` : ''}</div>
          <div class="ac">${s.todas ? `<button class="btn sm" data-lg="${E(s.k)}" data-h="">Ligar para todas</button>` : `<button class="btn sec sm" data-dl="${E(s.k)}" data-um="1">Desligar numa empresa</button><button class="btn sm ap27-off" data-dl="${E(s.k)}" data-um="">Desligar para todas</button>`}</div></div>`;
      };
      const desl = i => { const s = estado(app, i.arquivo); return s.todas || s.emps.length; };
      const fora = (grupos['Outros arquivos no ar'] || []).filter(i => !desl(i));
      return `<section class="panel"><h3 style="margin:0 0 4px">${E(APPS[app])}</h3>${Object.keys(grupos).map(g => {
        const l2 = g === 'Outros arquivos no ar' ? grupos[g].filter(desl) : grupos[g];
        return l2.length ? `<div class="ap27-g">${E(g)}</div>` + l2.map(linha).join('') : '';
      }).join('')}${fora.length ? `<details class="ap27-mais"><summary>Outros arquivos do sistema, com o nome técnico (${fora.length})</summary>${fora.map(linha).join('')}</details>` : ''}</section>`;
    };
    c.innerHTML = `<section class="panel ap27-prot"><div class="ap27-ci">${SV(IP.escudo, 22)}</div><div><h3 style="margin:0 0 4px">O que dá para desligar</h3>
        <p class="hint" style="margin:0">Cada item é um arquivo do sistema (um visual novo ou uma tela). Desligado, o arquivo deixa de rodar nos aparelhos daquela empresa (ou de todas) e a tela volta a ser como era antes dele. Vale na hora para quem está com o sistema aberto (a página recarrega quando a pessoa termina o que está fazendo) e na próxima vez que os outros abrirem. Nada é apagado e nada é publicado: depois do conserto, ligue de novo.</p>
        <p class="hint" style="margin:6px 0 0">Ponto, biometria, reconhecimento do rosto, escala, banco de horas, atestados, suporte, segurança e bloqueio nunca aparecem aqui, e o próprio RH e o Portal recusam desligá-los.</p></div></section>
      ${ST.cat && ST.cat.erro ? '<section class="panel"><p class="hint" style="margin:0">Não consegui ler o catálogo de recursos (recursos.json). Os arquivos aparecem com o nome técnico.</p></section>' : ''}
      ${bloco('rh')}${bloco('portal')}${historico()}`;
    $$('[data-dl]', c).forEach(b => b.onclick = () => desligar(b.dataset.dl, !!b.dataset.um));
    $$('[data-lg]', c).forEach(b => b.onclick = () => ligar(b.dataset.lg, b.dataset.h));
  }
  function nomeRec(k) { const [a, f] = k.split(':'); const i = ((ST.cat && ST.cat.itens) || []).find(x => x.app === a && x.arquivo === f); return (i ? i.nome : f) + ' (' + (APPS[a] || a) + ')'; }
  function desligar(k, umaEmpresa) {
    const [, arq] = k.split(':'); if (!arq || PROTEGIDO.test(arq)) return toast('Este recurso não pode ser desligado.', true);
    const ts = (A.tenants || []).slice().sort((a, b) => String(a.nome).localeCompare(String(b.nome)));
    modal(umaEmpresa ? 'Desligar numa empresa' : 'Desligar para todas as empresas', `<p style="margin:0 0 10px"><b>${E(nomeRec(k))}</b> deixa de rodar ${umaEmpresa ? 'nos aparelhos da empresa escolhida' : 'nos aparelhos de todas as empresas'}. A tela volta a ser como era antes deste arquivo.</p>
      ${umaEmpresa ? `<div class="fld"><label for="ap27-de">Empresa</label><select class="inp" id="ap27-de"><option value="">Escolha a empresa</option>${ts.map(t => `<option value="${E(t.id)}">${E(t.nome)}</option>`).join('')}</select></div>` : ''}
      <div class="fld"><label for="ap27-dm">Motivo (fica no histórico)</label><textarea class="inp" id="ap27-dm" rows="3" maxlength="300" placeholder="Ex.: visual novo quebrou a tela de férias no celular"></textarea></div>`,
      { size: 'sm', foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn ap27-off" id="ap27-dok">Desligar</button>', onMount: m => {
        $('#ap27-dok', m).onclick = async function () {
          const mo = $('#ap27-dm', m).value.trim(), tid = umaEmpresa ? $('#ap27-de', m).value : '';
          if (umaEmpresa && !tid) return toast('Escolha a empresa.', true);
          if (mo.length < 5) { $('#ap27-dm', m).focus(); return toast('Escreva o motivo.', true); }
          this.disabled = true;
          try {
            await lerHashes();
            const val = { em: Date.now() };
            const d = tid ? { desligados: { emp: { [ST.t2h[tid]]: { [k]: val } } } } : { desligados: { todas: { [k]: val } } };
            await FB.db.doc('plataforma/recursos').set(d, { merge: true });
            log('rec-desligar', nomeRec(k) + ' · ' + (tid ? nomeEmp(tid) : 'todas as empresas') + ' · ' + mo);
            closeModal(true); toast('Desligado. Os aparelhos aplicam assim que estiverem livres.'); await lerRec(); ST.hist = null; recarregar();
          } catch (e) { this.disabled = false; toast(/permission/i.test(e.code || '') ? 'Sem permissão: só a conta dona da plataforma pode desligar recursos.' : 'Não foi possível salvar: ' + (e.code || e.message), true); }
        };
      } });
  }
  async function ligar(k, h) {
    const t = h ? ST.h2t[h] : null;
    const sim = await nxConfirm(`${nomeRec(k)} volta a rodar ${h ? 'nos aparelhos da ' + (t ? t.nome : 'empresa') : 'nos aparelhos de todas as empresas'}.`, { titulo: 'Ligar de novo?', sim: 'Ligar', nao: 'Cancelar', perigo: false });
    if (!sim) return;
    try {
      const FP = firebase.firestore.FieldPath, FV = firebase.firestore.FieldValue;
      await FB.db.doc('plataforma/recursos').update(h ? new FP('desligados', 'emp', h, k) : new FP('desligados', 'todas', k), FV.delete());
      log('rec-ligar', nomeRec(k) + ' · ' + (h ? (t ? t.nome : 'empresa ' + h) : 'todas as empresas'));
      toast('Ligado de novo.'); await lerRec(); ST.hist = null; recarregar();
    } catch (e) { toast('Não foi possível salvar: ' + (e.code || e.message), true); }
  }

  /* ---------- histórico (quem fez) ---------- */
  function historico() {
    const l = ST.hist || [], rot = { 'rec-forcar': 'Forçou a atualização', 'rec-desligar': 'Desligou', 'rec-ligar': 'Ligou de novo' };
    return `<section class="panel"><h3 style="margin:0 0 8px;display:flex;gap:8px;align-items:center">${SV(IP.hist, 18)} Histórico</h3>
      ${l.length ? `<div class="ap27-tw"><table class="ap27-t"><thead><tr><th>Quando</th><th>Quem</th><th>O quê</th></tr></thead><tbody>${l.map(x => `<tr><td>${E(dataH(new Date(x.em).getTime()))}</td><td>${E(x.nome || x.email || '')}</td><td><b>${E(rot[x.acao] || x.acao)}</b>: ${E(x.txt || '')}</td></tr>`).join('')}</tbody></table></div>` : '<p class="hint" style="margin:0">Nada feito ainda.</p>'}</section>`;
  }

  /* ---------- estilo ---------- */
  if (!D.getElementById('ap27-css')) D.head.insertAdjacentHTML('beforeend', `<style id="ap27-css">
.ap27-hero{display:flex;gap:16px;align-items:center;flex-wrap:wrap;background:linear-gradient(150deg,#071331,#0B1D4F 60%,#10307E);color:#fff;border-radius:18px;padding:22px;margin-bottom:14px}
.ap27-hero .ic{width:50px;height:50px;border-radius:14px;display:grid;place-items:center;background:rgba(255,255,255,.12);flex:none}
.ap27-hero .tx{flex:1;min-width:240px}.ap27-hero h2{margin:0 0 4px;color:#fff;font-size:21px}.ap27-hero p{margin:0;color:#C7D4F2;font-size:14px;max-width:700px}
.ap27-hero .btn.sec{background:rgba(255,255,255,.1);color:#fff;border-color:rgba(255,255,255,.25);display:inline-flex;gap:6px;align-items:center}
.ap27-tabs button{display:inline-flex;gap:6px;align-items:center}
.ap27-nums{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:10px;margin-bottom:14px}
.ap27-nums div{background:var(--card,#fff);border:1px solid var(--line);border-radius:14px;padding:12px 14px}.ap27-nums b{display:block;font-size:24px;line-height:1.2}.ap27-nums span{font-size:12.5px;color:var(--mut)}
.ap27-nums .ok b{color:var(--ok)}.ap27-nums .bad b{color:var(--bad)}.ap27-nums .warn b{color:var(--warn)}
.ap27-vers{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:10px 18px}
.ap27-fil{display:flex;gap:8px;flex-wrap:wrap}.ap27-fil .inp{flex:1 1 170px;width:auto}
.ap27-eh{display:flex;gap:10px;align-items:center;justify-content:space-between;flex-wrap:wrap;margin-bottom:8px}.ap27-eh h3{margin:0}
.ap27-eh .btn,.ap27-card .btn{display:inline-flex;gap:6px;align-items:center}
.ap27-tw{overflow-x:auto}.ap27-t{width:100%;border-collapse:collapse;font-size:13.5px}.ap27-t th{text-align:left;font-size:12px;color:var(--mut);font-weight:600;padding:6px 8px;border-bottom:1px solid var(--line)}
.ap27-t td{padding:8px;border-bottom:1px solid var(--line2);vertical-align:top}.ap27-t .hint{font-size:12px;margin:2px 0 0}
.ap27-dv{display:inline-flex;gap:5px;align-items:center;text-transform:capitalize}
.ap27-two{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:12px}.ap27-card h3{margin:8px 0 4px}
.ap27-ci{width:40px;height:40px;border-radius:12px;display:grid;place-items:center;background:var(--pri-s);color:var(--pri);flex:none}
.ap27-prot{display:flex;gap:14px;align-items:flex-start}
.ap27-g{font-size:12px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:var(--mut);margin:14px 0 4px}
.ap27-r{display:flex;gap:12px;align-items:flex-start;justify-content:space-between;padding:10px 0;border-top:1px solid var(--line2)}
.ap27-r .tx{flex:1;min-width:0}.ap27-r .tx b{margin-right:6px}.ap27-r .ac{display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end;flex:none}
.ap27-arq{font-family:ui-monospace,Menlo,monospace;font-size:11.5px}
.ap27-es{display:flex;gap:6px;flex-wrap:wrap;margin-top:6px}.ap27-e{display:inline-flex;gap:4px;align-items:center;background:var(--warn-s);color:var(--warn);border-radius:99px;padding:2px 4px 2px 10px;font-size:12.5px;font-weight:600}
.btn.ap27-off,#view .btn.ap27-off,.modal .btn.ap27-off{background:var(--bad)!important;border-color:var(--bad)!important;color:#fff!important}
.ap27-mais{margin-top:12px}.ap27-mais summary{cursor:pointer;font-weight:600;color:var(--mut);font-size:13.5px}
@media (max-width:640px){.ap27-r{flex-direction:column}.ap27-r .ac{justify-content:flex-start}}
</style>`);

  W.APAR27 = { tela: () => go('apar'), estado: () => ST };
})();
