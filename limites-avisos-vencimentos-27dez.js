/* =====================================================================
   Painel do Dono (27/12/2026, pedido da Wevellen, itens 1, 3 e 10 da lista)
   Três telas no grupo PLATAFORMA, só para a proprietária:
   1) Limites dos serviços grátis ('limites'): consumo do dia de Firebase (leituras,
      gravações, exclusões), Cloudflare (pedidos aos servidores), Brevo (e-mails) e
      Groq (IA), com aviso a partir de 70%. Os números vêm do servidor nexumrh
      (POST /api/dono/consumo, só a dona) e da última leitura gravada pela rotina em
      nexConfig/dono_consumo. O que o servidor não consegue ler aparece como
      "Falta configurar", com o passo a passo, nunca com número inventado.
   2) Avisos no celular ('avisocel'): liga este aparelho (mesmo serviço de avisos do
      Painel, sw-adm.js) e escolhe quais avisos chegam com o Painel fechado: sistema
      fora do ar, pico de erros, incidente novo, pedido de acesso temporário,
      cancelamento, limites passando de 70% e vencimentos. Quem envia é a rotina do
      servidor nexumrh (Cron Trigger). Grava nexConfig/dono_avisoCel.
   3) Vencimentos da NEXUM ('vencnx'): agenda de prazos da própria empresa (domínio no
      Registro.br, DAS do Simples, certificado digital, certidões, alvará, contratos),
      com aviso 15 dias antes. Grava nexConfig/dono_vencimentos.
   Também: faixa no topo do Painel quando um serviço passa de 70% ou um prazo está a
   15 dias, número no menu e window.NXLAV para outras telas (Meu dia).
   nexConfig já é só da proprietária nas regras: nenhuma regra nova.
   Voltar: tirar a linha <script src="limites-avisos-vencimentos-27dez.js"> do index.html.
   ===================================================================== */
(function () {
  'use strict';
  if (typeof NAV === 'undefined' || typeof go !== 'function' || typeof A === 'undefined' || window.__lav27) return;
  window.__lav27 = 1;
  const W = window, D = document;
  const E = s => (typeof esc === 'function' ? esc(s) : String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])));
  const SV = (d, n) => `<svg viewBox="0 0 24 24" width="${n || 18}" height="${n || 18}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const IP = {
    lim: '<path d="M12 14l4-4"/><path d="M3.3 19a10 10 0 1 1 17.4 0"/><path d="M12 14h0"/>',
    cel: '<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/><path d="M19.5 6.5a4 4 0 0 1 0 5M21.5 4.5a7 7 0 0 1 0 9"/>',
    cal: '<rect x="3" y="4" width="18" height="17" rx="2"/><path d="M3 9h18M8 2v4M16 2v4"/><path d="M12 13v3l2 1"/>',
    atual: '<path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/>',
    banco: '<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14a9 3 0 0 0 18 0V5"/><path d="M3 12a9 3 0 0 0 18 0"/>',
    nuvem: '<path d="M17.5 19H8a6 6 0 1 1 5.7-7.9A4.5 4.5 0 1 1 17.5 19z"/>',
    mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 6-10 7L2 6"/>',
    ia: '<rect x="4" y="8" width="16" height="12" rx="2"/><path d="M12 8V4M8 14h.01M16 14h.01M9 18h6"/>',
    alerta: '<path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h0"/>',
    ok: '<path d="M20 6 9 17l-5-5"/>', mais: '<path d="M12 5v14M5 12h14"/>', lapis: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
    lixo: '<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/>', chave: '<circle cx="8" cy="15" r="4"/><path d="m10.8 12.2 9.2-9.2M18 5l3 3M15 8l2 2"/>',
    sino: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0"/>', globo: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20"/>',
    hist: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 7v5l3 2"/>', info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h0"/>'
  };
  const SRV = () => String(W.NEXUM_IA_URL || 'https://nexumrh.wevellenerrera21.workers.dev').replace(/\/+$/, '');
  const DOC = { cfg: 'nexConfig/dono_avisoCel', est: 'nexConfig/dono_avisoEstado', cons: 'nexConfig/dono_consumo', venc: 'nexConfig/dono_vencimentos' };
  const dono = () => A.papel === 'dono';
  const ok = f => { try { return f(); } catch (e) { self.__eng && __eng(e); } };
  const ST = { cons: null, consDoc: null, consErro: '', lendo: false, est: null, cfg: null, venc: null, sem: {}, fila: null };
  const n0 = n => (+n || 0).toLocaleString('pt-BR');
  const pctTxt = p => p === null || p === undefined ? '—' : String(p).replace('.', ',') + '%';
  const cls = p => p === null || p === undefined ? '' : p >= 90 ? 'bad' : p >= 70 ? 'warn' : 'ok';
  const dataH = s => { const t = Date.parse(s || ''); return isNaN(t) ? '—' : new Date(t).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }); };
  const hora = s => { const t = Date.parse(s || ''); return isNaN(t) ? '' : new Date(t).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }); };
  const quando = s => { const t = Date.parse(s || ''); if (isNaN(t)) return '—'; const m = Math.round((Date.now() - t) / 60000); if (m < 2) return 'agora'; if (m < 60) return `há ${m} min`; const h = Math.round(m / 60); return h < 24 ? `há ${h} h` : dataH(s); };
  const hojeBR = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const fdata = s => /^\d{4}-\d{2}-\d{2}$/.test(s || '') ? s.split('-').reverse().join('/') : '—';
  const diasAte = s => Math.round((Date.parse(s + 'T12:00:00') - Date.parse(hojeBR() + 'T12:00:00')) / 864e5);
  const log = (acao, txt) => ok(() => typeof logEq === 'function' && logEq(acao, txt));

  /* ---------- menu ---------- */
  const TELAS = { limites: ['Limites dos serviços', IP.lim], avisocel: ['Avisos no celular', IP.cel], vencnx: ['Vencimentos da NEXUM', IP.cal] };
  ok(() => { for (const [k, [n, i]] of Object.entries(TELAS)) { try { ICO[k] = i; } catch (e) { } if (!NAV.some(x => x[0] === k)) NAV.push([k, n]); } });
  ok(() => { const g = MENU_GRUPOS.find(x => x[0] === 'PLATAFORMA'); if (g) { let at = g[1].indexOf('stat'); for (const k of Object.keys(TELAS)) if (!g[1].includes(k)) { g[1].splice(at > -1 ? ++at : g[1].length, 0, k); } } });
  function botoesMenu() {
    ok(() => {
      const nav = D.querySelector('.side .nav'); if (!nav || !dono()) return;
      let ref = nav.querySelector('button[data-v="stat"]') || nav.querySelector('button[data-v="plat"]');
      for (const [k, [n, i]] of Object.entries(TELAS)) {
        let b = nav.querySelector(`button[data-v="${k}"]`);
        if (!b) { b = D.createElement('button'); b.dataset.v = k; b.innerHTML = `${ic(i)}<span>${n}</span>`; b.onclick = () => go(k); if (ref && ref.parentNode) ref.parentNode.insertBefore(b, ref.nextSibling); else nav.appendChild(b); }
        ref = b;
        const q = k === 'limites' ? limitesAltos().length : k === 'vencnx' ? vencProximos(15).length : 0;
        let s = b.querySelector('.lav27-n'); if (q && !s) { s = D.createElement('span'); s.className = 'lav27-n'; b.appendChild(s); }
        if (s) { if (q) s.textContent = q; else s.remove(); }
      }
    });
  }
  setInterval(botoesMenu, 1500); botoesMenu();
  { const _go = go; go = function (v) {
      if (!TELAS[v]) return _go.apply(this, arguments);
      if (!dono()) { toast('Esta tela é só da proprietária da plataforma.', true); return; }
      A.view = v; ok(() => $('#side').classList.remove('open'));
      $$('.side .nav button[data-v]').forEach(b => b.classList.toggle('on', b.dataset.v === v)); ok(() => { $('#t-view').textContent = TELAS[v][0]; });
      ok(() => { $('.content').scrollTop = 0; });
      const el = $('#view'); if (v === 'limites') telaLim(el); else if (v === 'avisocel') telaAviso(el); else telaVenc(el);
    }; }
  /* link de aviso no celular: adm.nexumdp.com.br/#ir=limites abre a tela depois do login */
  setInterval(() => ok(() => { const m = /#ir=([a-z0-9]+)/i.exec(location.hash || ''); if (!m || !A.user || !A.papel) return; history.replaceState(null, '', location.pathname + location.search); go(m[1]); }), 800);

  /* ---------- ouvir os documentos (uma leitura por mudança; só a dona) ---------- */
  function ouvir() {
    if (ST.ouvindo || !dono() || typeof FB === 'undefined' || !FB || !FB.db) return; ST.ouvindo = true;
    const un = [];
    un.push(FB.db.doc(DOC.cons).onSnapshot(s => { ST.consDoc = s.exists ? s.data() : {}; faixa(); botoesMenu(); if (A.view === 'limites' && !ST.lendo) reLim(); }, () => { }));
    un.push(FB.db.doc(DOC.venc).onSnapshot(s => { ST.venc = s.exists ? (s.data() || {}) : {}; faixa(); botoesMenu(); if (A.view === 'vencnx') reVenc(); }, () => { }));
    un.push(FB.db.doc(DOC.est).onSnapshot(s => { ST.est = s.exists ? (s.data() || {}) : {}; if (A.view === 'avisocel') reAviso(); if (A.view === 'vencnx') reVenc(); }, () => { }));
    un.push(FB.db.doc(DOC.cfg).onSnapshot(s => { ST.cfg = s.exists ? (s.data() || {}) : {}; if (A.view === 'avisocel') reAviso(); }, () => { }));
    ok(() => A.unsub.push(() => { un.forEach(u => ok(u)); ST.ouvindo = false; }));
  }
  setInterval(ouvir, 2000);
  const reLim = () => { const el = $('#view'); if (el && A.view === 'limites') telaLim(el, true); };
  const reAviso = () => { const el = $('#view'); if (el && A.view === 'avisocel' && !D.querySelector('#lav27-av :focus')) telaAviso(el); };
  const reVenc = () => { const el = $('#view'); if (el && A.view === 'vencnx') telaVenc(el); };

  /* ---------- servidor ---------- */
  async function srv(rota, corpo) {
    const u = FB && FB.auth && FB.auth.currentUser; if (!u) throw new Error('Entre de novo no Painel.');
    let r; try { r = await fetch(SRV() + rota, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + await u.getIdToken() }, body: JSON.stringify(corpo || {}) }); }
    catch (e) { throw Object.assign(new Error('O servidor nexumrh não respondeu.'), { rede: true }); }
    const j = await r.json().catch(() => ({}));
    if (r.status === 404) throw Object.assign(new Error('O servidor ainda não tem esta função.'), { semServidor: true });
    if (!r.ok) throw new Error((j.error && j.error.message) || ('Erro ' + r.status));
    return j;
  }

  /* ---------- consumo: itens de cada serviço ---------- */
  const SERV = [
    ['firebase', 'Firebase', IP.banco, 'Banco de dados de todos os sistemas'],
    ['cloudflare', 'Cloudflare', IP.nuvem, 'Servidores (workers) de todos os sistemas'],
    ['brevo', 'Brevo', IP.mail, 'E-mails automáticos'],
    ['groq', 'Groq', IP.ia, 'Inteligência artificial (OLIVIA, NAOMI, VIVI, OLY, Thaís)']
  ];
  function itensDe(c) {
    const out = [], s = (c && c.servicos) || {};
    for (const p of (s.firebase && s.firebase.projetos) || []) for (const i of p.itens || []) out.push({ ...i, sv: 'firebase', serv: 'Firebase' + (p.projeto && p.projeto !== 'nexum-30044' ? ' (' + (p.nome || p.projeto) + ')' : '') });
    for (const k of ['cloudflare', 'brevo', 'groq']) for (const i of (s[k] && s[k].itens) || []) out.push({ ...i, sv: k, serv: SERV.find(x => x[0] === k)[1] });
    return out;
  }
  const consAtual = () => ST.cons || (ST.consDoc && ST.consDoc.ultimo) || null;
  function limitesAltos() {
    const c = consAtual(); if (!c || !c.em) return [];
    if (new Date(c.em).toDateString() !== new Date().toDateString()) return [];
    return itensDe(c).filter(i => i.pct !== null && i.pct >= 70);
  }
  async function lerConsumo(forcar) {
    ST.lendo = true; ST.consErro = '';
    try { ST.cons = await srv('/api/dono/consumo', { forcar: !!forcar }); ST.sem.servidor = false; }
    catch (e) { ST.consErro = e.message; if (e.semServidor) { ST.sem.servidor = true; ST.cons = null; } }
    ST.lendo = false; faixa(); botoesMenu();
  }

  /* ---------- o que falta configurar (passo a passo) ---------- */
  const FALTA = {
    'fs-sa': ['Falta a conta de serviço do Firebase no servidor', 'No Cloudflare, abra o worker <b>nexumrh</b> &gt; Configurações &gt; Variáveis e segredos e confira se existe o segredo <b>FIREBASE_SERVICE_ACCOUNT</b> (o JSON da conta de serviço do projeto nexum-30044).'],
    'fs-papel': ['Falta permissão para ler o consumo do Firebase', 'A conta de serviço do servidor precisa do papel de leitura do Monitoring:<ol><li>Abra <a href="https://console.cloud.google.com/iam-admin/iam?project=nexum-30044" target="_blank" rel="noopener">IAM do Google Cloud (projeto nexum-30044)</a>.</li><li>Na linha da conta <b>firebase-adminsdk-…@nexum-30044.iam.gserviceaccount.com</b>, clique no lápis (Editar).</li><li>Clique em <b>Adicionar outro papel</b>, escolha <b>Leitor do Monitoring</b> (Monitoring Viewer) e salve.</li></ol>Não tem custo: só deixa o servidor ler os números do dia. Depois de alguns minutos, clique em Ler agora.'],
    'fs-api': ['Falta ligar a leitura de consumo do Google', 'Abra <a href="https://console.cloud.google.com/apis/library/monitoring.googleapis.com?project=nexum-30044" target="_blank" rel="noopener">Cloud Monitoring API</a> e clique em <b>Ativar</b>. É grátis para ler os números do dia.'],
    'cf': ['Falta o acesso de leitura da Cloudflare', 'O servidor precisa de um token só de leitura para contar os pedidos de todos os workers da conta:<ol><li>No <a href="https://dash.cloudflare.com/profile/api-tokens" target="_blank" rel="noopener">painel da Cloudflare &gt; Meu perfil &gt; Tokens de API</a>, clique em <b>Criar token</b> &gt; <b>Criar token personalizado</b>.</li><li>Em Permissões, escolha <b>Conta</b> &gt; <b>Account Analytics</b> &gt; <b>Ler</b>. Crie e copie o token.</li><li>No worker <b>nexumrh</b> &gt; Configurações &gt; Variáveis e segredos, crie o segredo <b>CF_API_TOKEN</b> com o token e a variável <b>CF_ACCOUNT_ID</b> com o ID da conta (aparece na página inicial da Cloudflare, em "ID da conta").</li></ol>O token só lê números: não muda nada na conta.'],
    'cf-token': ['A Cloudflare recusou o token', 'Confira se o segredo <b>CF_API_TOKEN</b> do worker nexumrh tem a permissão <b>Conta &gt; Account Analytics &gt; Ler</b> e se não venceu.'],
    'cf-conta': ['O ID da conta da Cloudflare não confere', 'Confira a variável <b>CF_ACCOUNT_ID</b> do worker nexumrh: é o "ID da conta" da página inicial da Cloudflare, onde estão os workers.'],
    'brevo': ['Falta a chave do Brevo no servidor', 'No <a href="https://app.brevo.com/settings/keys/api" target="_blank" rel="noopener">Brevo &gt; SMTP e API &gt; Chaves de API</a>, copie a chave (a mesma do DATACON serve) e crie o segredo <b>BREVO_API_KEY</b> no worker <b>nexumrh</b>. Ela também liga os e-mails do NEXUM RH que ainda esperam esse segredo.'],
    'brevo-chave': ['O Brevo recusou a chave', 'Confira o segredo <b>BREVO_API_KEY</b> do worker nexumrh (Brevo &gt; SMTP e API &gt; Chaves de API).'],
    'groq': ['Falta a chave da Groq no servidor', 'Crie o segredo <b>GROQ_API_KEY</b> no worker nexumrh.'],
    'servidor': ['Falta colar o servidor novo', 'A leitura do consumo e os avisos no celular rodam no servidor <b>nexumrh</b>. Cole o arquivo <b>1-NEXUM-RH-servidor.js</b> do pacote (item 1) no worker nexumrh e clique em Implantar. Até lá, esta tela mostra só a última leitura gravada.']
  };
  const ESTOURA = {
    firebase: 'Se passar de 100%, o banco recusa leituras ou gravações (conforme o que estourou) em todos os sistemas até a cota zerar.',
    cloudflare: 'Se passar de 100%, os servidores (IA, ponto pelo rosto, contratos, NEXUM PAY) respondem com erro até 21h (meia-noite em UTC).',
    brevo: 'Se passar de 100%, os e-mails automáticos (holerite, links, cobranças) ficam sem sair até o dia virar.',
    groq: 'Se passar de 100%, a IA passa para as reservas grátis (Cloudflare e, sem login, Gemini). Se elas também acabarem, a IA para até o limite voltar.'
  };
  function blocoFalta(cod, extra) {
    const f = FALTA[cod]; if (!f) return '';
    return `<div class="lav27-falta"><div class="t">${SV(IP.chave, 16)} <b>${f[0]}</b></div><div class="d">${f[1]}${extra ? `<div class="hint" style="margin-top:6px">${E(extra)}</div>` : ''}</div></div>`;
  }

  /* ---------- tela 1: limites ---------- */
  async function telaLim(el, soDesenhar) {
    if (!el) return;
    if (!soDesenhar) { el.innerHTML = '<div class="panel empty"><b>Lendo o consumo de hoje…</b></div>'; await lerConsumo(false); if (A.view !== 'limites') return; }
    const c = consAtual(), velho = !ST.cons && c, altos = limitesAltos();
    const s = (c && c.servicos) || {};
    const cards = SERV.map(([k, nome, i, desc]) => {
      const sv = s[k] || null, itens = itensDe(c).filter(x => x.sv === k);
      const faltas = []; if (!sv && ST.sem.servidor) faltas.push(['servidor']);
      if (sv) { if (k === 'firebase') for (const p of sv.projetos || []) { if (p.falta) faltas.push([p.falta, p.nome && p.projeto !== 'nexum-30044' ? 'Projeto ' + p.projeto : '']); else if (p.erro) faltas.push(['', p.erro]); }
        else if (sv.falta) faltas.push([sv.falta, sv.erro]); else if (sv.erro && !itens.length) faltas.push(['', sv.erro]); }
      const maior = itens.reduce((m, x) => Math.max(m, x.pct || 0), 0);
      let zera = '';
      if (k === 'firebase' && sv && sv.zera) zera = `Zera às ${hora(sv.zera)} (meia-noite no horário do Pacífico)`;
      if (k === 'cloudflare') zera = `Zera às ${hora(sv && sv.zera) || '21:00'} (meia-noite em UTC)`;
      if (k === 'brevo') zera = 'Zera à meia-noite';
      if (k === 'groq') { const r = itens.map(x => x.reset).filter(Boolean)[0]; zera = r ? `A Groq libera os pedidos de novo aos poucos (próximo em ${E(r)})` : 'A Groq libera os pedidos de novo aos poucos ao longo do dia'; }
      return `<section class="panel lav27-card ${cls(itens.length ? maior : null)}">
        <div class="lav27-ch"><div class="ic">${SV(i, 20)}</div><div class="tx"><h3>${nome}</h3><span>${desc}</span></div>${itens.length ? `<b class="pc ${cls(maior)}">${pctTxt(maior)}</b>` : ''}</div>
        ${itens.map(x => `<div class="lav27-it"><div class="l1"><span>${E(x.nome)}</span><b>${n0(x.usado)} <span class="hint">de ${n0(x.limite)}</span></b></div>
          <div class="lav27-bar ${cls(x.pct)}" role="progressbar" aria-valuenow="${Math.round(x.pct || 0)}" aria-valuemin="0" aria-valuemax="100" aria-label="${E(x.nome)}"><i style="width:${Math.min(100, x.pct || 0)}%"></i><em style="left:70%"></em></div>
          <div class="l2"><span class="${cls(x.pct)}">${pctTxt(x.pct)} do limite grátis de hoje</span>${x.entregues !== undefined ? `<span class="hint">${n0(x.entregues)} entregues</span>` : ''}</div></div>`).join('')}
        ${k === 'cloudflare' && sv && (sv.porServidor || []).length ? `<details class="lav27-sub"><summary>Pedidos por servidor</summary>${sv.porServidor.map(w => `<div class="lav27-wr"><span>${E(w.nome)}</span><b>${n0(w.n)}</b></div>`).join('')}</details>` : ''}
        ${faltas.map(([f, x]) => f ? blocoFalta(f, x) : `<div class="lav27-falta"><div class="t">${SV(IP.alerta, 16)} <b>Não consegui ler agora</b></div><div class="d">${E(x || '')}</div></div>`).join('')}
        ${!itens.length && !faltas.length ? '<p class="hint" style="margin:6px 0 0">Sem leitura ainda.</p>' : ''}
        <p class="lav27-zera">${zera}${zera ? '. ' : ''}${ESTOURA[k]}</p>
      </section>`;
    }).join('');
    el.innerHTML = `<div class="lav27">
      <section class="lav27-hero"><div class="ic">${SV(IP.lim, 26)}</div><div class="tx"><h2>Limites dos serviços grátis</h2><p>Consumo de hoje de cada serviço gratuito em que os sistemas rodam. A partir de 70% a tela fica amarela e, com os avisos ligados, chega um aviso no seu celular.</p></div>
        <div class="ac"><button class="btn sec" id="lav27-ler">${SV(IP.atual, 16)} Ler agora</button></div></section>
      <div class="lav27-meta">${c ? `Leitura de ${dataH(c.em)} (${quando(c.em)})${velho ? ' · última leitura gravada pelo servidor' : ''}` : 'Ainda não há leitura.'}${ST.consErro && !ST.sem.servidor ? ` · <span class="bad">${E(ST.consErro)}</span>` : ''}</div>
      ${ST.sem.servidor ? blocoFalta('servidor') : ''}
      ${altos.length ? `<section class="lav27-alto ${altos.some(x => x.pct >= 90) ? 'bad' : ''}">${SV(IP.alerta, 20)}<div><b>${altos.length === 1 ? 'Um serviço passou de 70% hoje' : altos.length + ' serviços passaram de 70% hoje'}</b><span>${altos.map(x => `${E(x.serv)}: ${E(x.nome)} ${pctTxt(x.pct)}`).join(' · ')}</span></div></section>` : ''}
      <div class="lav27-grid">${cards}</div>
      ${historico()}
      <p class="hint lav27-rod">${SV(IP.info, 14)} Os números vêm dos próprios serviços (Google Cloud Monitoring, Analytics da Cloudflare, estatísticas do Brevo e o limite que a Groq informa). Ler a Groq gasta 1 pedido de IA de cada modelo, por isso ela é lida no máximo a cada 10 minutos aqui e a cada 2 horas na rotina. A rotina do servidor grava uma leitura por hora.</p>
    </div>`;
    $('#lav27-ler', el).onclick = async e => { const b = e.currentTarget; b.disabled = true; b.innerHTML = `${SV(IP.atual, 16)} Lendo…`; await lerConsumo(true); if (A.view === 'limites') telaLim(el, true); };
  }
  function historico() {
    const dias = (ST.consDoc && ST.consDoc.dias) || {}, ks = Object.keys(dias).sort().slice(-14);
    if (!ks.length) return '';
    const cols = [['fs', 'Firebase'], ['cl', 'Cloudflare'], ['br', 'Brevo'], ['gr', 'Groq']].filter(([k]) => ks.some(d => dias[d][k] !== undefined));
    return `<section class="panel"><h3 class="lav27-h3">${SV(IP.hist, 18)} Maior consumo de cada dia</h3><div class="lav27-tw"><table class="lav27-t"><thead><tr><th>Dia</th>${cols.map(([, n]) => `<th>${n}</th>`).join('')}</tr></thead><tbody>
      ${ks.reverse().map(d => `<tr><td>${fdata(d)}</td>${cols.map(([k]) => { const p = dias[d][k]; return `<td>${p === undefined ? '<span class="hint">—</span>' : `<div class="lav27-mini ${cls(p)}"><i style="width:${Math.min(100, p)}%"></i></div><span class="${cls(p)}">${pctTxt(p)}</span>`}</td>`; }).join('')}</tr>`).join('')}
    </tbody></table></div></section>`;
  }

  /* ---------- tela 2: avisos no celular ---------- */
  const TIPOS = [
    ['fora', 'Sistema fora do ar', 'Quando o Monitor do sistema ou o teste do servidor não consegue abrir um sistema, e quando ele volta.'],
    ['erros', 'Pico de erros', 'Muitos erros de tela de uma vez nos clientes (padrão: 30 do mesmo erro desde a última conferência).'],
    ['incidente', 'Incidente novo', 'Quando um incidente (mesmo problema em várias empresas) é aberto.'],
    ['acesso', 'Pedido de acesso temporário', 'Quando alguém da equipe pede acesso ao login de um cliente e espera a sua aprovação.'],
    ['cancel', 'Cancelamento', 'Pedido de cancelamento no NEXUM RH e contrato cancelado no NEXUM PAY.'],
    ['limites', 'Limites dos serviços grátis', 'Quando o Firebase, a Cloudflare, o Brevo ou a Groq passa de 70% e de 90% no dia.'],
    ['venc', 'Vencimentos da NEXUM', 'Domínio, DAS, certificado e outros prazos: 15 dias antes, 7, 3, 1, no dia e no dia seguinte.']
  ];
  const chaveAp = async t => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)))].slice(0, 8).map(x => x.toString(16).padStart(2, '0')).join('');
  const nomeAparelho = () => { const u = navigator.userAgent; const so = /Android/.test(u) ? 'Android' : /iPhone|iPad/.test(u) ? 'iPhone' : /Windows/.test(u) ? 'Windows' : /Mac/.test(u) ? 'Mac' : /Linux/.test(u) ? 'Linux' : 'Aparelho'; const nav = /Edg\//.test(u) ? 'Edge' : /Chrome\//.test(u) ? 'Chrome' : /Firefox\//.test(u) ? 'Firefox' : /Safari\//.test(u) ? 'Safari' : 'Navegador'; return `${nav} no ${so}`; };
  async function tokenDeste(pedir) {
    if (!('Notification' in window) || !('serviceWorker' in navigator)) throw new Error('Este navegador não recebe avisos. No celular, use o Chrome (no iPhone, adicione o Painel à tela inicial primeiro).');
    if (Notification.permission !== 'granted') { if (!pedir) return ''; const p = await Notification.requestPermission(); if (p !== 'granted') throw new Error('Os avisos estão bloqueados. Libere as notificações deste site nas configurações do navegador.'); }
    const reg = await navigator.serviceWorker.register('sw-adm.js');
    if (!firebase.messaging) await new Promise((res, rej) => { const s = D.createElement('script'); s.src = 'https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js'; s.onload = res; s.onerror = () => rej(new Error('Não consegui carregar os avisos.')); D.head.appendChild(s); });
    await navigator.serviceWorker.ready;
    const app = (FB && FB.app) || firebase.app('nexum-admin'), tk = await app.messaging().getToken({ serviceWorkerRegistration: reg });
    if (!tk) throw new Error('O navegador não devolveu o código do aparelho.');
    return tk;
  }
  async function telaAviso(el) {
    if (!el) return;
    if (ST.cfg === null || ST.est === null) {
      el.innerHTML = '<div class="panel empty"><b>Lendo os avisos…</b></div>';
      try { const [a, b] = await Promise.all([FB.db.doc(DOC.cfg).get(), FB.db.doc(DOC.est).get()]); ST.cfg = a.exists ? a.data() : {}; ST.est = b.exists ? b.data() : {}; } catch (e) { ST.cfg = ST.cfg || {}; ST.est = ST.est || {}; }
      if (A.view !== 'avisocel') return;
    }
    if (ST.esteK === undefined) { ST.esteK = ''; ok(async () => { if ('Notification' in window && Notification.permission === 'granted') { const t = await tokenDeste(false).catch(() => ''); ST.esteK = t ? await chaveAp(t) : ''; ST.esteT = t; reAviso(); } }); }
    const cfg = ST.cfg || {}, est = ST.est || {}, aps = Object.entries(cfg.tokens || {}), liga = cfg.liga || {};
    const temEste = ST.esteK && (cfg.tokens || {})[ST.esteK];
    const rotOk = est.rotinaEm && Date.now() - Date.parse(est.rotinaEm) < 3 * 3600e3;
    el.innerHTML = `<div class="lav27" id="lav27-av">
      <section class="lav27-hero"><div class="ic">${SV(IP.cel, 26)}</div><div class="tx"><h2>Avisos no celular</h2><p>Os avisos graves chegam no seu celular mesmo com o Painel fechado: sistema fora do ar, pico de erros, incidente novo, pedido de acesso temporário, cancelamento, limites e vencimentos.</p></div></section>
      <div class="lav27-two">
        <section class="panel"><h3 class="lav27-h3">${SV(IP.sino, 18)} Este aparelho</h3>
          <p style="margin:0 0 10px">${temEste ? `<span class="pill ok">Avisos ligados neste aparelho</span>` : 'Os avisos ainda não estão ligados neste aparelho.'}</p>
          <div class="row" style="gap:8px;flex-wrap:wrap">${temEste ? `<button class="btn sec" id="lav27-desl">Desligar neste aparelho</button>` : `<button class="btn" id="lav27-lig">${SV(IP.sino, 16)} Ligar avisos neste aparelho</button>`}
          <button class="btn sec" id="lav27-tst" ${aps.length ? '' : 'disabled'}>Mandar um aviso de teste</button></div>
          <p class="hint" style="margin:10px 0 0">Faça isso no celular em que você quer receber. No iPhone, adicione o Painel à tela inicial antes (Compartilhar &gt; Adicionar à Tela de Início) e abra por ele.</p>
          <h4 class="lav27-g">Aparelhos ligados (${aps.length})</h4>
          ${aps.length ? aps.map(([k, t]) => `<div class="lav27-r"><div class="tx"><b>${E(t.aparelho || 'Aparelho')}</b>${k === ST.esteK ? ' <span class="pill">este</span>' : ''}<div class="hint">ligado em ${dataH(t.em)}</div></div><button class="btn ghost sm" data-tira="${E(k)}" aria-label="Tirar ${E(t.aparelho || 'aparelho')}">${SV(IP.lixo, 15)} Tirar</button></div>`).join('') : '<p class="hint" style="margin:0">Nenhum.</p>'}
        </section>
        <section class="panel"><h3 class="lav27-h3">${SV(IP.alerta, 18)} Quais avisos</h3>
          ${TIPOS.map(([k, n, d]) => `<label class="lav27-sw"><input type="checkbox" data-liga="${k}" ${liga[k] === false ? '' : 'checked'}><span><b>${n}</b><span class="hint">${d}</span></span></label>`).join('')}
          <label class="lav27-num"><span>Pico de erros: quantos erros do mesmo tipo disparam o aviso</span><input class="inp" type="number" min="5" max="5000" id="lav27-pico" value="${E(cfg.picoErros || 30)}"></label>
        </section>
      </div>
      <section class="panel"><h3 class="lav27-h3">${SV(IP.hist, 18)} Últimos avisos</h3>
        <p class="hint" style="margin:0 0 8px">${rotOk ? `A rotina do servidor conferiu pela última vez ${quando(est.rotinaEm)}.` : est.rotinaEm ? `<span class="bad">A rotina do servidor não roda desde ${dataH(est.rotinaEm)}.</span> Confira o Cron Trigger do worker nexumrh.` : 'A rotina do servidor ainda não rodou. Ela roda junto com as outras rotinas do worker nexumrh (Cron Trigger), depois que o servidor novo for colado.'}</p>
        ${(est.log || []).length ? `<div class="lav27-tw"><table class="lav27-t"><thead><tr><th>Quando</th><th>Aviso</th><th>Aparelhos</th></tr></thead><tbody>${(est.log || []).slice(0, 25).map(x => `<tr><td>${dataH(x.em)}</td><td><b>${E(x.titulo)}</b><div class="hint">${E(x.corpo)}</div></td><td>${E(x.aparelhos)}</td></tr>`).join('')}</tbody></table></div>` : '<p class="hint" style="margin:0">Nenhum aviso enviado ainda.</p>'}
      </section></div>`;
    const salvar = async (dados, msg) => { try { await FB.db.doc(DOC.cfg).set(dados, { merge: true }); if (msg) toast(msg); } catch (e) { toast('Não foi possível salvar: ' + (e.code || e.message), true); } };
    const bl = $('#lav27-lig', el); if (bl) bl.onclick = async () => {
      bl.disabled = true; bl.textContent = 'Ligando…';
      try { const t = await tokenDeste(true), k = await chaveAp(t); ST.esteK = k; ST.esteT = t;
        await FB.db.doc(DOC.cfg).set({ tokens: { [k]: { token: t, aparelho: nomeAparelho(), em: new Date().toISOString() } } }, { merge: true });
        log('aviso-cel', 'Ligou os avisos no celular em ' + nomeAparelho()); toast('Pronto. Os avisos graves vão chegar neste aparelho.');
      } catch (e) { toast(e.message || String(e), true); bl.disabled = false; bl.textContent = 'Ligar avisos neste aparelho'; }
    };
    const bd = $('#lav27-desl', el); if (bd) bd.onclick = () => tirar(ST.esteK);
    $$('[data-tira]', el).forEach(b => b.onclick = () => tirar(b.dataset.tira));
    async function tirar(k) { try { await FB.db.doc(DOC.cfg).update(new firebase.firestore.FieldPath('tokens', k), firebase.firestore.FieldValue.delete()); log('aviso-cel', 'Tirou um aparelho dos avisos no celular'); toast('Aparelho tirado dos avisos.'); } catch (e) { toast('Não foi possível: ' + (e.code || e.message), true); } }
    $('#lav27-tst', el).onclick = async e => { const b = e.currentTarget; b.disabled = true; b.textContent = 'Enviando…';
      try { const r = await srv('/api/dono/aviso', { acao: 'teste' }); toast(r.enviados ? 'Aviso de teste enviado. Ele chega em alguns segundos.' : 'Nenhum aparelho recebeu. Ligue os avisos de novo neste aparelho.', !r.enviados); }
      catch (er) { toast(er.semServidor ? 'Falta colar o servidor novo (item 1 do pacote) para mandar avisos.' : er.message, true); }
      b.disabled = false; b.textContent = 'Mandar um aviso de teste'; };
    $$('[data-liga]', el).forEach(c => c.onchange = () => salvar({ liga: { [c.dataset.liga]: c.checked } }, c.checked ? 'Aviso ligado.' : 'Aviso desligado.'));
    $('#lav27-pico', el).onchange = e => { const n = Math.max(5, Math.min(5000, Math.round(+e.target.value || 30))); e.target.value = n; salvar({ picoErros: n }, 'Limite do pico de erros salvo.'); };
  }

  /* ---------- tela 3: vencimentos da NEXUM ---------- */
  const TIPOV = [['dominio', 'Domínio'], ['das', 'Imposto (DAS)'], ['certificado', 'Certificado digital'], ['certidao', 'Certidão'], ['alvara', 'Alvará'], ['contrato', 'Contrato com fornecedor'], ['outro', 'Outro']];
  const REPETE = [['nao', 'Não repete'], ['mensal', 'Todo mês'], ['anual', 'Todo ano']];
  const novoId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const prox20 = () => { const d = new Date(); let a = d.getFullYear(), m = d.getMonth(); if (d.getDate() > 20) { m++; if (m > 11) { m = 0; a++; } } return `${a}-${String(m + 1).padStart(2, '0')}-20`; };
  const SUGERIDOS = () => [
    { tipo: 'dominio', nome: 'Domínio nexumdp.com.br (Registro.br)', dominio: 'nexumdp.com.br', repete: 'anual', vence: '', obs: 'Se o domínio vencer, todos os sistemas saem do ar. Renove no Registro.br.' },
    { tipo: 'das', nome: 'DAS do Simples Nacional', repete: 'mensal', vence: prox20(), obs: 'Guia do mês no Portal do Simples Nacional (PGDAS-D).' },
    { tipo: 'certificado', nome: 'Certificado digital da empresa', repete: 'anual', vence: '', obs: '' },
    { tipo: 'certidao', nome: 'Certidão negativa federal (Receita e PGFN)', repete: 'nao', vence: '', obs: '' },
    { tipo: 'alvara', nome: 'Alvará de funcionamento', repete: 'anual', vence: '', obs: '' },
    { tipo: 'contrato', nome: 'Contrato com fornecedor', repete: 'nao', vence: '', obs: 'Troque o nome pelo fornecedor.' }
  ];
  const itensV = () => ((ST.venc && ST.venc.itens) || []).filter(x => x && x.id && !x.arquivado);
  const venceDe = it => { const d = it.dominio && ST.est && ST.est.dominios && ST.est.dominios[it.dominio]; const v = /^\d{4}-\d{2}-\d{2}$/.test(it.vence || '') ? it.vence : ''; return d && d.vence && (!v || d.vence > v) ? d.vence : v; };
  function vencProximos(dias) { return itensV().map(it => ({ ...it, venceEf: venceDe(it) })).filter(it => it.venceEf && diasAte(it.venceEf) <= (dias === undefined ? (+it.antes || 15) : Math.max(dias, +it.antes || 15))).sort((a, b) => a.venceEf.localeCompare(b.venceEf)); }
  async function salvarItens(itens, acao, txt) {
    try { await FB.db.doc(DOC.venc).set({ itens, atualizadoEm: new Date().toISOString(), por: (A.user && A.user.email) || '' }, { merge: true }); ST.venc = { ...(ST.venc || {}), itens }; if (acao) log('venc-nexum', txt); reVenc(); faixa(); botoesMenu(); return true; }
    catch (e) { toast('Não foi possível salvar: ' + (e.code || e.message), true); return false; }
  }
  const todosItens = () => ((ST.venc && ST.venc.itens) || []).slice();
  function situV(it) {
    const v = venceDe(it); if (!v) return ['sem', 'Falta a data', 'warn', 9999];
    const d = diasAte(v), antes = +it.antes || 15;
    if (d < 0) return ['venc', `Venceu há ${-d} dia${d === -1 ? '' : 's'}`, 'bad', d];
    if (d === 0) return ['hoje', 'Vence hoje', 'bad', d];
    if (d <= antes) return ['perto', `Vence em ${d} dia${d === 1 ? '' : 's'}`, 'warn', d];
    return ['ok', `Em dia · ${d} dias`, 'ok', d];
  }
  async function telaVenc(el) {
    if (!el) return;
    if (ST.venc === null) { el.innerHTML = '<div class="panel empty"><b>Lendo os vencimentos…</b></div>'; try { const [a, b] = await Promise.all([FB.db.doc(DOC.venc).get(), FB.db.doc(DOC.est).get()]); ST.venc = a.exists ? a.data() : {}; ST.est = ST.est || (b.exists ? b.data() : {}); } catch (e) { ST.venc = {}; } if (A.view !== 'vencnx') return; }
    const l = itensV().map(it => ({ it, s: situV(it) })).sort((a, b) => a.s[3] - b.s[3] || String(a.it.nome).localeCompare(String(b.it.nome)));
    const conta = k => l.filter(x => x.s[0] === k).length;
    el.innerHTML = `<div class="lav27">
      <section class="lav27-hero"><div class="ic">${SV(IP.cal, 26)}</div><div class="tx"><h2>Vencimentos da NEXUM</h2><p>Prazos da própria empresa, cada um com aviso 15 dias antes (aqui no Painel e no seu celular, se os avisos estiverem ligados). Se o domínio vence, todos os sistemas saem do ar.</p></div>
        <div class="ac"><button class="btn sec" id="lav27-novo">${SV(IP.mais, 16)} Novo vencimento</button></div></section>
      ${l.length ? `<div class="lav27-nums"><div class="bad"><b>${conta('venc') + conta('hoje')}</b><span>Vencidos ou vencendo hoje</span></div><div class="warn"><b>${conta('perto')}</b><span>Nos próximos dias</span></div><div class="warn"><b>${conta('sem')}</b><span>Sem data</span></div><div class="ok"><b>${conta('ok')}</b><span>Em dia</span></div></div>` : ''}
      ${l.length ? `<section class="panel lav27-lista">${l.map(({ it, s }) => {
        const v = venceDe(it), dm = it.dominio && ST.est && ST.est.dominios && ST.est.dominios[it.dominio];
        return `<div class="lav27-v ${s[2]}"><div class="dt"><b>${v ? fdata(v).slice(0, 5) : '--/--'}</b><span>${v ? v.slice(0, 4) : 'sem data'}</span></div>
          <div class="tx"><b>${E(it.nome)}</b> <span class="pill ${s[2]}">${s[1]}</span>
            <div class="hint">${E((TIPOV.find(t => t[0] === it.tipo) || ['', 'Outro'])[1])} · ${E((REPETE.find(r => r[0] === (it.repete || 'nao')) || REPETE[0])[1])} · aviso ${E(it.antes || 15)} dias antes${dm ? ` · Registro.br: ${fdata(dm.vence)} (lido ${quando(dm.lidoEm)})` : ''}</div>
            ${it.obs ? `<div class="hint">${E(it.obs)}</div>` : ''}</div>
          <div class="ac">${v ? `<button class="btn sm" data-feito="${E(it.id)}">${SV(IP.ok, 15)} ${it.repete === 'nao' || !it.repete ? 'Resolvido' : 'Paguei / renovei'}</button>` : ''}${it.dominio ? `<button class="btn ghost sm" data-rdap="${E(it.id)}">${SV(IP.globo, 15)} Ler no Registro.br</button>` : ''}<button class="btn ghost sm" data-ed="${E(it.id)}" aria-label="Editar ${E(it.nome)}">${SV(IP.lapis, 15)} Editar</button></div></div>`;
      }).join('')}</section>` : `<section class="panel lav27-vazio">${SV(IP.cal, 30)}<h3>Nenhum vencimento cadastrado</h3><p>Comece com a lista sugerida (domínio, DAS do Simples, certificado digital, certidão, alvará e contrato com fornecedor) e preencha as datas que faltam.</p><button class="btn" id="lav27-sug">${SV(IP.mais, 16)} Começar com a lista sugerida</button></section>`}
      ${historicoV()}
    </div>`;
    $('#lav27-novo', el).onclick = () => editar(null);
    const bs = $('#lav27-sug', el); if (bs) bs.onclick = async () => { const its = SUGERIDOS().map(x => ({ id: novoId(), antes: 15, criadoEm: new Date().toISOString(), ...x })); if (await salvarItens([...todosItens(), ...its], 1, 'Criou a lista sugerida de vencimentos')) { toast('Lista criada. Preencha as datas que faltam.'); const d = its.find(x => x.dominio); if (d) lerRdap(d.id, true); } };
    $$('[data-ed]', el).forEach(b => b.onclick = () => editar(b.dataset.ed));
    $$('[data-feito]', el).forEach(b => b.onclick = () => feito(b.dataset.feito));
    $$('[data-rdap]', el).forEach(b => b.onclick = () => lerRdap(b.dataset.rdap));
  }
  function historicoV() {
    const h = todosItens().flatMap(it => (it.historico || []).map(x => ({ ...x, nome: it.nome }))).sort((a, b) => String(b.em).localeCompare(String(a.em))).slice(0, 12);
    if (!h.length) return '';
    return `<section class="panel"><h3 class="lav27-h3">${SV(IP.hist, 18)} Últimos registros</h3><div class="lav27-tw"><table class="lav27-t"><thead><tr><th>Quando</th><th>Vencimento</th><th>O quê</th></tr></thead><tbody>${h.map(x => `<tr><td>${dataH(x.em)}</td><td>${E(x.nome)}</td><td>${E(x.txt)}</td></tr>`).join('')}</tbody></table></div></section>`;
  }
  const somaPeriodo = (v, rep) => { const [a, m, d] = v.split('-').map(Number); const ny = rep === 'anual' ? a + 1 : a + (m === 12 ? 1 : 0), nm = rep === 'anual' ? m : (m % 12) + 1, ult = new Date(ny, nm, 0).getDate(); return `${ny}-${String(nm).padStart(2, '0')}-${String(Math.min(d, ult)).padStart(2, '0')}`; };
  const comHist = (it, txt) => ({ ...it, historico: [{ em: new Date().toISOString(), txt, por: (A.user && A.user.email) || '' }, ...(it.historico || [])].slice(0, 10) });
  async function feito(id) {
    const todos = todosItens(), i = todos.findIndex(x => x.id === id); if (i < 0) return; const it = todos[i], v = venceDe(it);
    if (it.repete === 'mensal' || it.repete === 'anual') {
      const nv = somaPeriodo(v, it.repete);
      if (!(await nxConfirm(`Marcar "${it.nome}" de ${fdata(v)} como pago ou renovado? O próximo vencimento fica em ${fdata(nv)}.`, { sim: 'Marcar' }))) return;
      todos[i] = comHist({ ...it, vence: nv }, `Pago ou renovado (${fdata(v)}). Próximo: ${fdata(nv)}`);
      if (await salvarItens(todos, 1, `Vencimento ${it.nome}: pago ou renovado, próximo ${fdata(nv)}`)) toast('Registrado. Próximo vencimento: ' + fdata(nv) + '.');
    } else {
      const r = await nxPrompt(`"${it.nome}" foi resolvido. Se tiver uma nova data de vencimento (por exemplo, a certidão nova), digite no formato dd/mm/aaaa. Deixe em branco para arquivar.`, '', { sim: 'Salvar' });
      if (r === null || r === undefined) return;
      const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(String(r).trim());
      if (String(r).trim() && !m) { toast('Use o formato dd/mm/aaaa.', true); return; }
      todos[i] = m ? comHist({ ...it, vence: `${m[3]}-${m[2]}-${m[1]}` }, `Resolvido (${fdata(v)}). Nova data: ${m[1]}/${m[2]}/${m[3]}`) : comHist({ ...it, arquivado: true }, `Resolvido e arquivado (${fdata(v)})`);
      if (await salvarItens(todos, 1, `Vencimento ${it.nome}: resolvido`)) toast(m ? 'Nova data salva.' : 'Arquivado.');
    }
  }
  async function lerRdap(id, quieto) {
    const todos = todosItens(), i = todos.findIndex(x => x.id === id); if (i < 0) return; const it = todos[i];
    let r = null, erro = '';
    try { const x = await fetch('https://rdap.registro.br/domain/' + encodeURIComponent(it.dominio), { headers: { accept: 'application/rdap+json' } }); if (x.ok) { const j = await x.json(); const ev = (j.events || []).find(e => e && e.eventAction === 'expiration'); if (ev) r = String(ev.eventDate).slice(0, 10); } } catch (e) { }
    if (!r) { try { r = (await srv('/api/dono/dominio', { dominio: it.dominio })).vence; } catch (e) { erro = e.semServidor ? 'O Registro.br não respondeu direto e o servidor novo ainda não foi colado. Digite a data em Editar.' : e.message; } }
    if (!r) { if (!quieto) toast(erro || 'Não consegui ler a data no Registro.br. Digite a data em Editar.', true); return; }
    if (r === it.vence) { if (!quieto) toast('A data já está certa: ' + fdata(r) + '.'); return; }
    todos[i] = comHist({ ...it, vence: r }, `Data lida no Registro.br: ${fdata(r)}`);
    if (await salvarItens(todos, 1, `Vencimento ${it.nome}: data do Registro.br ${fdata(r)}`)) toast('Data do Registro.br: ' + fdata(r) + '.');
  }
  function editar(id) {
    const todos = todosItens(), it = id ? todos.find(x => x.id === id) : { tipo: 'outro', repete: 'nao', antes: 15, nome: '', vence: '', obs: '', dominio: '' };
    if (!it) return;
    const m = modal(id ? 'Editar vencimento' : 'Novo vencimento', `<div class="lav27-form">
      <label>Nome<input class="inp" id="v-nome" maxlength="90" value="${E(it.nome)}" placeholder="Ex.: Certificado digital A1"></label>
      <div class="lav27-f2"><label>Tipo<select class="inp" id="v-tipo">${opts(TIPOV, it.tipo || 'outro')}</select></label><label>Vence em<input class="inp" type="date" id="v-vence" value="${E(it.vence || '')}"></label></div>
      <div class="lav27-f2"><label>Repete<select class="inp" id="v-rep">${opts(REPETE, it.repete || 'nao')}</select></label><label>Avisar quantos dias antes<input class="inp" type="number" min="1" max="120" id="v-antes" value="${E(it.antes || 15)}"></label></div>
      <label>Domínio (opcional: a data é lida no Registro.br todo dia)<input class="inp" id="v-dom" maxlength="120" value="${E(it.dominio || '')}" placeholder="nexumdp.com.br"></label>
      <label>Observação<textarea class="inp" id="v-obs" maxlength="300" rows="2" placeholder="Onde pagar ou renovar, quem cuida">${E(it.obs || '')}</textarea></label></div>`,
      { foot: `${id ? `<button class="btn ghost" id="v-del" style="margin-right:auto">${SV(IP.lixo, 15)} Apagar</button>` : ''}<button class="btn sec" data-close>Cancelar</button><button class="btn" id="v-ok">Salvar</button>` });
    $('#v-ok', m).onclick = async () => {
      const nome = $('#v-nome', m).value.trim(), vence = $('#v-vence', m).value, dom = $('#v-dom', m).value.trim().toLowerCase().replace(/^https?:\/\//, '').replace(/\/.*$/, '');
      if (nome.length < 3) { toast('Escreva o nome do vencimento.', true); return; }
      if (dom && !/^[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(dom)) { toast('Domínio inválido.', true); return; }
      const novo = { ...it, nome, tipo: $('#v-tipo', m).value, vence: vence || '', repete: $('#v-rep', m).value, antes: Math.max(1, Math.min(120, Math.round(+$('#v-antes', m).value || 15))), dominio: dom, obs: $('#v-obs', m).value.trim().slice(0, 300) };
      const lista = id ? todos.map(x => x.id === id ? comHist(novo, 'Editado' + (vence !== it.vence ? `: vence ${fdata(vence)}` : '')) : x) : [...todos, comHist({ ...novo, id: novoId(), criadoEm: new Date().toISOString() }, 'Cadastrado' + (vence ? `: vence ${fdata(vence)}` : ''))];
      if (await salvarItens(lista, 1, `Vencimento ${nome} ${id ? 'editado' : 'cadastrado'}`)) { closeModal(); toast('Salvo.'); }
    };
    const del = $('#v-del', m); if (del) del.onclick = async () => { if (!(await nxConfirm(`Apagar "${it.nome}" da agenda?`, { sim: 'Apagar', perigo: true }))) return; if (await salvarItens(todos.filter(x => x.id !== id), 1, `Vencimento ${it.nome} apagado`)) { closeModal(); toast('Apagado.'); } };
  }

  /* ---------- faixa no topo do Painel ---------- */
  function faixa() {
    ok(() => {
      const cont = D.querySelector('.content'), view = D.getElementById('view'); if (!cont || !view) return;
      let f = D.getElementById('lav27-faixa');
      if (!dono()) { if (f) f.remove(); return; }
      const altos = limitesAltos(), venc = vencProximos(15), partes = [];
      if (altos.length) { const p = altos.sort((a, b) => b.pct - a.pct)[0]; partes.push(`<button type="button" data-ir="limites" class="${p.pct >= 90 ? 'bad' : 'warn'}">${SV(IP.lim, 16)} ${E(p.serv)} em ${pctTxt(p.pct)} do limite grátis de hoje${altos.length > 1 ? ` e mais ${altos.length - 1}` : ''}</button>`); }
      if (venc.length) { const v = venc[0], d = diasAte(v.venceEf); partes.push(`<button type="button" data-ir="vencnx" class="${d <= 0 ? 'bad' : 'warn'}">${SV(IP.cal, 16)} ${E(v.nome)}: ${d < 0 ? 'venceu' : d === 0 ? 'vence hoje' : `vence em ${d} dia${d === 1 ? '' : 's'}`}${venc.length > 1 ? ` e mais ${venc.length - 1}` : ''}</button>`); }
      const ch = partes.join(''), dis = sessionStorage.getItem('lav27:fx') === ch;
      if (!ch || dis) { if (f) f.remove(); return; }
      if (!f) { f = D.createElement('div'); f.id = 'lav27-faixa'; f.setAttribute('role', 'status'); view.parentNode.insertBefore(f, view); }
      if (f.dataset.ch === ch) return; f.dataset.ch = ch;
      f.innerHTML = ch + `<button type="button" class="x" aria-label="Esconder até fechar o Painel">×</button>`;
      $$('[data-ir]', f).forEach(b => b.onclick = () => go(b.dataset.ir));
      f.querySelector('.x').onclick = () => { sessionStorage.setItem('lav27:fx', ch); f.remove(); };
    });
  }
  setInterval(faixa, 5000);

  /* ---------- estilo ---------- */
  if (!D.getElementById('lav27-css')) D.head.insertAdjacentHTML('beforeend', `<style id="lav27-css">
.lav27-hero{display:flex;gap:16px;align-items:center;flex-wrap:wrap;background:linear-gradient(150deg,#071331,#0B1D4F 60%,#10307E);color:#fff;border-radius:18px;padding:22px;margin-bottom:14px}
.lav27-hero .ic{width:50px;height:50px;border-radius:14px;display:grid;place-items:center;background:rgba(255,255,255,.12);flex:none}
.lav27-hero .tx{flex:1;min-width:240px}.lav27-hero h2{margin:0 0 4px;color:#fff;font-size:21px}.lav27-hero p{margin:0;color:#C7D4F2;font-size:14px;max-width:720px}
.lav27-hero .btn.sec{background:rgba(255,255,255,.1);color:#fff;border-color:rgba(255,255,255,.25);display:inline-flex;gap:6px;align-items:center}
.lav27-meta{font-size:13px;color:var(--mut);margin:0 0 12px}.lav27 :is(span,b,em).bad{color:var(--bad)}.lav27 :is(span,b,em).warn{color:var(--warn)}.lav27 :is(span,b,em).ok{color:var(--ok)}
.lav27-nums .bad b{color:var(--bad)}.lav27-nums .warn b{color:var(--warn)}.lav27-nums .ok b{color:var(--ok)}
.lav27-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:12px;margin-bottom:14px}
.lav27-card{margin:0;border-top:4px solid var(--line)}.lav27-card.ok{border-top-color:var(--ok)}.lav27-card.warn{border-top-color:var(--warn)}.lav27-card.bad{border-top-color:var(--bad)}
.lav27-ch{display:flex;gap:12px;align-items:center;margin-bottom:10px}.lav27-ch .ic{width:40px;height:40px;border-radius:12px;display:grid;place-items:center;background:var(--pri-s);color:var(--pri);flex:none}
.lav27-ch .tx{flex:1;min-width:0}.lav27-ch h3{margin:0;font-size:16px}.lav27-ch .tx span{font-size:12.5px;color:var(--mut)}.lav27-ch .pc{font-size:22px;letter-spacing:-.02em}
.lav27-it{padding:8px 0;border-top:1px solid var(--line2)}.lav27-it .l1,.lav27-it .l2{display:flex;justify-content:space-between;gap:8px;align-items:baseline;font-size:13.5px}.lav27-it .l2{font-size:12.5px;margin-top:4px}
.lav27-it .hint{font-weight:400}
.lav27-bar{position:relative;height:10px;border-radius:99px;background:var(--line2,#eef1f6);margin-top:6px;overflow:hidden}.lav27-bar i{position:absolute;left:0;top:0;bottom:0;border-radius:99px;background:var(--ok)}
.lav27-bar.warn i{background:var(--warn)}.lav27-bar.bad i{background:var(--bad)}.lav27-bar em{position:absolute;top:0;bottom:0;width:2px;background:rgba(0,0,0,.25)}
.lav27-zera{font-size:12.5px;color:var(--mut);margin:10px 0 0;line-height:1.45}
.lav27-sub{margin-top:8px}.lav27-sub summary{cursor:pointer;font-size:13px;font-weight:600;color:var(--mut)}.lav27-wr{display:flex;justify-content:space-between;font-size:13px;padding:4px 0;border-bottom:1px solid var(--line2)}
.lav27-falta{border:1px solid var(--warn);background:var(--warn-s);border-radius:12px;padding:10px 12px;margin-top:10px;font-size:13.5px;line-height:1.5}
.lav27-falta .t{display:flex;gap:6px;align-items:center;color:var(--warn)}.lav27-falta .t b{color:var(--txt,inherit)}.lav27-falta ol{margin:6px 0;padding-left:20px}.lav27-falta a{color:var(--pri);font-weight:600}
.lav27-alto{display:flex;gap:12px;align-items:center;border:1px solid var(--warn);background:var(--warn-s);color:var(--warn);border-radius:14px;padding:12px 14px;margin-bottom:12px}
.lav27-alto.bad{border-color:var(--bad);background:var(--bad-s);color:var(--bad)}.lav27-alto b{display:block;color:inherit}.lav27-alto span{font-size:13px;color:var(--txt,inherit)}
.lav27-h3{margin:0 0 10px;display:flex;gap:8px;align-items:center}
.lav27-tw{overflow-x:auto}.lav27-t{width:100%;border-collapse:collapse;font-size:13.5px}.lav27-t th{text-align:left;font-size:12px;color:var(--mut);font-weight:600;padding:6px 8px;border-bottom:1px solid var(--line)}
.lav27-t td{padding:8px;border-bottom:1px solid var(--line2);vertical-align:top}.lav27-t .hint{font-size:12.5px;margin-top:2px}
.lav27-mini{display:inline-block;width:70px;height:7px;border-radius:99px;background:var(--line2,#eef1f6);margin-right:6px;vertical-align:middle;overflow:hidden}.lav27-mini i{display:block;height:100%;background:var(--ok)}
.lav27-mini.warn i{background:var(--warn)}.lav27-mini.bad i{background:var(--bad)}
.lav27-rod{display:flex;gap:6px;align-items:flex-start;font-size:12.5px;margin-top:4px}
.lav27-two{display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:12px;margin-bottom:12px}.lav27-two .panel{margin:0}
.lav27-g{font-size:12px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:var(--mut);margin:16px 0 4px}
.lav27-r{display:flex;gap:10px;align-items:center;justify-content:space-between;padding:8px 0;border-top:1px solid var(--line2)}.lav27-r .tx{flex:1;min-width:0}
.lav27-r .btn,.lav27 .row .btn{display:inline-flex;gap:6px;align-items:center}
.lav27-sw{display:flex;gap:10px;align-items:flex-start;padding:8px 0;border-top:1px solid var(--line2);cursor:pointer}.lav27-sw:first-of-type{border-top:0}
.lav27-sw input{margin-top:3px;width:18px;height:18px;flex:none;accent-color:var(--pri)}.lav27-sw span{display:flex;flex-direction:column;gap:2px;font-size:14px}.lav27-sw .hint{font-size:12.5px}
.lav27-num{display:flex;gap:10px;align-items:center;justify-content:space-between;padding-top:10px;border-top:1px solid var(--line2);font-size:13.5px}.lav27-num .inp{width:100px}
.lav27-nums{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin-bottom:12px}
.lav27-nums div{background:var(--card,#fff);border:1px solid var(--line);border-radius:14px;padding:12px 14px}.lav27-nums b{display:block;font-size:24px;line-height:1.2}.lav27-nums span{font-size:12.5px;color:var(--mut)}
.lav27-lista{padding:4px 16px}.lav27-v{display:flex;gap:14px;align-items:center;padding:12px 0;border-top:1px solid var(--line2)}.lav27-v:first-child{border-top:0}
.lav27-v .dt{width:58px;flex:none;text-align:center;border-radius:12px;padding:6px 0;background:var(--ok-s,#e9f7ef);color:var(--ok)}.lav27-v.warn .dt{background:var(--warn-s);color:var(--warn)}.lav27-v.bad .dt{background:var(--bad-s);color:var(--bad)}
.lav27-v .dt b{display:block;font-size:17px}.lav27-v .dt span{font-size:11.5px}.lav27-v .tx{flex:1;min-width:0}.lav27-v .tx .pill{margin-left:4px}.lav27-v .tx .hint{font-size:12.5px;margin-top:2px}
.lav27-v .ac{display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end}.lav27-v .ac .btn{display:inline-flex;gap:5px;align-items:center}
.lav27-vazio{text-align:center;padding:28px}.lav27-vazio svg{color:var(--pri)}.lav27-vazio h3{margin:8px 0 4px}.lav27-vazio p{color:var(--mut);max-width:520px;margin:0 auto 14px}.lav27-vazio .btn{display:inline-flex;gap:6px;align-items:center}
.lav27-form{display:flex;flex-direction:column;gap:10px}.lav27-form label{display:flex;flex-direction:column;gap:4px;font-size:13px;font-weight:600}.lav27-f2{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.side .nav button .lav27-n{margin-left:auto;background:var(--warn);color:#fff;border-radius:99px;font-size:11px;font-weight:700;padding:1px 7px;line-height:1.5}
#lav27-faixa{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:0 0 12px}
#lav27-faixa button{display:inline-flex;gap:6px;align-items:center;border-radius:99px;padding:6px 12px;font-size:13px;font-weight:600;cursor:pointer;border:1px solid var(--warn);background:var(--warn-s);color:var(--warn)}
#lav27-faixa button.bad{border-color:var(--bad);background:var(--bad-s);color:var(--bad)}#lav27-faixa .x{border:0;background:transparent;color:var(--mut);font-size:18px;padding:2px 8px}
@media (max-width:640px){.lav27-v{flex-wrap:wrap}.lav27-v .ac{width:100%;justify-content:flex-start}.lav27-f2{grid-template-columns:1fr}.lav27-num{flex-direction:column;align-items:flex-start}}
</style>`);

  W.NXLAV = {
    limites: () => limitesAltos().map(x => ({ servico: x.serv, nome: x.nome, pct: x.pct, usado: x.usado, limite: x.limite })),
    vencimentos: dias => vencProximos(dias).map(x => ({ id: x.id, nome: x.nome, vence: x.venceEf, dias: diasAte(x.venceEf) })),
    abrir: v => go(v), estado: () => ST
  };
})();
