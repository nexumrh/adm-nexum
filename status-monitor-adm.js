/* =====================================================================
   STATUS E MONITOR (Painel do Dono) — 15/12/2026
   - Página de status: automática. Mostra a mesma página pública (ao vivo, testando
     cada parte a cada 30 s) e registra sozinha no histórico as quedas que o Monitor
     do sistema encontra (plataforma/monitor -> plataforma/status.incidentes).
     A marcação manual vira opcional: recado no topo e manutenção.
   - Monitor do sistema: visual novo (resumo, números, itens por grupo com tempo de
     resposta, linha do tempo das quedas com duração, resumo do dia). Mesmos botões
     de antes: Verificar agora, Rodar o robô de teste, Firebase: bloqueio e regras.
   ===================================================================== */
(function () {
  if (typeof FB === 'undefined' || typeof go !== 'function') return;
  const STATUS_PUB = 'https://rh.nexumdp.com.br/status.html';
  const PARTES = [['rh', 'NEXUM RH'], ['portal', 'Portal do Colaborador'], ['ponto', 'Ponto pelo rosto'], ['rs', 'Recrutamento e Seleção'], ['whats', 'Avisos pelo WhatsApp'], ['pag', 'Pagamentos (Pix e boleto)'],
    ['site', 'Site da NEXUM'], ['pay', 'NEXUM PAY'], ['vagas', 'NEXUM Vagas'], ['nex', 'NEX']];
  const NOME = Object.fromEntries(PARTES);
  const MANUAL = { lento: ['Instável', 'warn'], fora: ['Fora do ar', 'bad'], manut: ['Em manutenção', 'warn'] };
  const FRESCO_MS = 30 * 60e3;
  const h = s => (typeof esc === 'function' ? esc(s) : String(s == null ? '' : s));
  const ic = p => `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const I = {
    ok: '<path d="M22 11.1V12a10 10 0 1 1-5.9-9.1"/><path d="m22 4-10 10-3-3"/>', bad: '<circle cx="12" cy="12" r="10"/><path d="m15 9-6 6M9 9l6 6"/>',
    warn: '<path d="m10.3 3.9-8.2 14A2 2 0 0 0 3.8 21h16.4a2 2 0 0 0 1.7-3.1l-8.2-14a2 2 0 0 0-3.4 0z"/><path d="M12 9v4M12 17h.01"/>', vendo: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    girar: '<path d="M21 12a9 9 0 1 1-2.6-6.4L21 8"/><path d="M21 3v5h-5"/>', robo: '<rect x="4" y="8" width="16" height="12" rx="2"/><path d="M12 8V4M8 14h.01M16 14h.01M9 18h6"/>',
    link: '<path d="M15 3h6v6M10 14 21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>', copia: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
    globo: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20"/>', serv: '<rect x="2" y="2" width="20" height="8" rx="2"/><rect x="2" y="14" width="20" height="8" rx="2"/><path d="M6 6h.01M6 18h.01"/>',
    banco: '<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14a9 3 0 0 0 18 0V5"/><path d="M3 12a9 3 0 0 0 18 0"/>', app: '<path d="M12 2 2 7l10 5 10-5-10-5z"/><path d="m2 17 10 5 10-5M2 12l10 5 10-5"/>',
    raio: '<path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z"/>', msg: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>', auto: '<path d="M12 2v4M12 18v4M4.9 4.9l2.8 2.8M16.3 16.3l2.8 2.8M2 12h4M18 12h4M4.9 19.1l2.8-2.8M16.3 7.7l2.8-2.8"/>',
    lixo: '<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/>', check: '<path d="m20 6-11 11-5-5"/>'
  };
  const tempo = ms => { const m = Math.max(1, Math.round(ms / 60e3)); if (m < 60) return `${m} min`; const hh = Math.floor(m / 60), r = m % 60; if (hh < 24) return r ? `${hh} h ${r} min` : `${hh} h`; const d = Math.floor(hh / 24); return `${d} dia${d > 1 ? 's' : ''}${hh % 24 ? ` e ${hh % 24} h` : ''}`; };
  const quando = s => { if (!s) return '—'; const m = Math.round((Date.now() - Date.parse(s)) / 60e3); return m < 1 ? 'agora' : m < 60 ? `há ${m} min` : m < 1440 ? `há ${tempo(m * 60e3)}` : new Date(s).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }); };
  const dataHora = s => new Date(s).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: '2-digit', hour: '2-digit', minute: '2-digit' });
  const temaEscuro = () => document.documentElement.getAttribute('data-theme') === 'dark';

  /* ---------- estilo ---------- */
  const css = document.createElement('style');
  css.textContent = `
.sm-hero{position:relative;overflow:hidden;border-radius:16px;padding:22px 24px;margin-bottom:20px;color:#fff;background:radial-gradient(900px 260px at 10% -30%,#1d4fb8 0,transparent 60%),linear-gradient(135deg,#0b1f3a,#132c52)}
.sm-hero.ok{background:radial-gradient(900px 260px at 10% -30%,#14805a 0,transparent 60%),linear-gradient(135deg,#0b1f3a,#123a3a)}
.sm-hero.bad{background:radial-gradient(900px 260px at 10% -30%,#b42a43 0,transparent 60%),linear-gradient(135deg,#2a0f1a,#3a1424)}
.sm-hero.warn{background:radial-gradient(900px 260px at 10% -30%,#a86a12 0,transparent 60%),linear-gradient(135deg,#1f1a0b,#3a2c10)}
.sm-hero .in{display:flex;gap:16px;align-items:center;flex-wrap:wrap}
.sm-ico{width:52px;height:52px;border-radius:14px;display:grid;place-items:center;background:rgba(255,255,255,.14);flex:none}
.sm-ico svg{width:28px;height:28px}
.sm-hero.ok .sm-ico{animation:smPulse 2.4s ease-in-out infinite}
@keyframes smPulse{0%,100%{box-shadow:0 0 0 0 rgba(59,212,140,.45)}50%{box-shadow:0 0 0 10px rgba(59,212,140,0)}}
.sm-hero h2{margin:0;font-size:22px;letter-spacing:-.01em;color:#fff}
.sm-hero p{margin:4px 0 0;opacity:.82;font-size:13.5px}
.sm-hero .acts{margin-left:auto;display:flex;gap:8px;flex-wrap:wrap}
.sm-hero .btn.sec{background:rgba(255,255,255,.1);color:#fff;border-color:rgba(255,255,255,.25)}
.sm-hero .btn.sec:hover{background:rgba(255,255,255,.18)}
.sm-hero .btn:not(.sec){background:#fff;color:#0b1f3a}
.sm-hero .btn:not(.sec):hover{background:#e8f0ff}
.sm-chips{display:flex;gap:8px;flex-wrap:wrap;margin-top:14px}
.sm-chip{display:inline-flex;align-items:center;gap:6px;font-size:12.5px;font-weight:600;padding:5px 11px;border-radius:99px;background:rgba(255,255,255,.12);color:#fff}
.sm-chip i{width:8px;height:8px;border-radius:50%;background:#3BD48C;display:inline-block}
.sm-chip.atraso i{background:#F2B34A}
.sm-kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;margin-bottom:20px}
.sm-kpi{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:16px 18px;display:flex;gap:12px;align-items:center}
.sm-kpi .k{width:38px;height:38px;border-radius:10px;display:grid;place-items:center;background:var(--pri-s);color:var(--pri-d);flex:none}
.sm-kpi .k.ok{background:var(--ok-s);color:var(--ok)}.sm-kpi .k.bad{background:var(--bad-s);color:var(--bad)}.sm-kpi .k.warn{background:var(--warn-s);color:var(--warn)}
.sm-kpi b{display:block;font-size:22px;font-weight:700;letter-spacing:-.02em;line-height:1.1}
.sm-kpi span{font-size:12.5px;color:var(--mut)}
.sm-sec{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:18px 20px;margin-bottom:20px}
.sm-sec .hd{display:flex;align-items:center;gap:10px;margin-bottom:12px;flex-wrap:wrap}
.sm-sec .hd h2{margin:0;font-size:16px;flex:1}
.sm-grupo{margin-top:6px}
.sm-grupo+.sm-grupo{margin-top:18px}
.sm-grupo h3{font-size:12px;text-transform:uppercase;letter-spacing:.06em;color:var(--mut);margin:0 0 8px;font-weight:700;display:flex;align-items:center;gap:6px}
.sm-itens{display:grid;grid-template-columns:repeat(auto-fill,minmax(270px,1fr));gap:10px}
.sm-item{border:1px solid var(--line);border-radius:12px;padding:12px 14px;display:flex;flex-direction:column;gap:8px;background:var(--card)}
.sm-item.bad{border-color:var(--bad);background:var(--bad-s)}
.sm-item.warn{border-color:var(--warn);background:var(--warn-s)}
.sm-item .l1{display:flex;align-items:center;gap:8px}
.sm-dot{width:10px;height:10px;border-radius:50%;background:var(--ok);flex:none;box-shadow:0 0 0 3px var(--ok-s)}
.sm-dot.bad{background:var(--bad);box-shadow:0 0 0 3px var(--bad-s)}.sm-dot.warn{background:var(--warn);box-shadow:0 0 0 3px var(--warn-s)}.sm-dot.mut{background:var(--mut);box-shadow:0 0 0 3px var(--line2)}
.sm-item .nm{font-weight:600;flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.sm-item .est{font-size:12px;font-weight:700}
.sm-item .est.ok{color:var(--ok)}.sm-item .est.bad{color:var(--bad)}.sm-item .est.warn{color:var(--warn)}
.sm-item .url{font-size:12px;color:var(--mut);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.sm-item .det{font-size:12.5px;color:var(--mut)}
.sm-bar{display:flex;align-items:center;gap:8px;font-size:12px;color:var(--mut)}
.sm-bar .tr{flex:1;height:6px;border-radius:99px;background:var(--line2);overflow:hidden}
.sm-bar .tr i{display:block;height:100%;border-radius:99px;background:var(--ok)}
.sm-bar .tr i.warn{background:var(--warn)}.sm-bar .tr i.bad{background:var(--bad)}
.sm-tl{list-style:none;margin:0;padding:0;position:relative}
.sm-tl li{position:relative;padding:0 0 16px 26px}
.sm-tl li:before{content:"";position:absolute;left:6px;top:14px;bottom:-2px;width:2px;background:var(--line)}
.sm-tl li:last-child:before{display:none}
.sm-tl li .pt{position:absolute;left:0;top:4px;width:14px;height:14px;border-radius:50%;background:var(--card);border:3px solid var(--ok)}
.sm-tl li .pt.bad{border-color:var(--bad)}.sm-tl li .pt.warn{border-color:var(--warn)}
.sm-tl .tt{display:flex;gap:8px;align-items:center;flex-wrap:wrap}
.sm-tl .tt b{font-size:14px}
.sm-tl .dd{font-size:12.5px;color:var(--mut);margin-top:2px}
.sm-tl .acs{margin-left:auto;display:flex;gap:4px}
.sm-vazio{display:flex;gap:10px;align-items:center;color:var(--mut);font-size:13.5px;padding:6px 0}
.sm-vazio svg{color:var(--ok)}
.sm-frame{width:100%;border:0;display:block;min-height:420px;border-radius:12px;background:transparent}
.sm-manual{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:8px 14px}
.sm-manual label{display:flex;align-items:center;gap:10px;border:1px solid var(--line);border-radius:10px;padding:8px 10px;font-weight:600;font-size:13.5px}
.sm-manual label span{flex:1}
.sm-manual select{width:auto;min-height:32px;padding:4px 8px}
.sm-manual label.on{border-color:var(--warn);background:var(--warn-s)}
.sm-sync{display:flex;align-items:center;gap:8px;font-size:12.5px;color:var(--mut);margin-top:10px;flex-wrap:wrap}
.sm-sync svg{width:15px;height:15px}
details.sm-fb summary{cursor:pointer;list-style:none;display:flex;align-items:center;gap:10px}
details.sm-fb summary::-webkit-details-marker{display:none}
details.sm-fb summary h2{margin:0;font-size:16px;flex:1}
details.sm-fb[open] summary{margin-bottom:12px}
@media (max-width:640px){.sm-hero{padding:18px}.sm-hero .acts{margin-left:0;width:100%}.sm-hero .acts .btn{flex:1}.sm-hero h2{font-size:19px}}
@media (prefers-reduced-motion:reduce){.sm-hero.ok .sm-ico{animation:none}}`;
  document.head.appendChild(css);

  /* ---------- de qual parte da página pública é cada item do monitor ---------- */
  function partesDoItem(c) {
    const s = `${c.nome || ''} ${c.url || ''}`.toLowerCase();
    if (/whats/.test(s)) return ['whats'];
    if (/banco|firebase|firestore/.test(s)) return ['rh', 'portal', 'ponto'];
    if (/asaas|pagament|cobran|boleto|\bpix\b/.test(s)) return ['pag'];
    if (/nexum pay|pay\.nexumdp|paynexum|nexumpay/.test(s)) return ['pay'];
    if (/vagas/.test(s)) return ['vagas'];
    if (/recrut/.test(s)) return ['rs'];
    if (/portal/.test(s)) return ['portal'];
    if (/ponto|rosto|biometr/.test(s)) return ['ponto'];
    if (/\bnex\b(?!um)|nex\.html|campanha|metas/.test(s)) return ['nex'];
    if (/site|vendas/.test(s)) return ['site'];
    if (/servidor|worker|\bia\b|groq/.test(s)) return ['portal', 'ponto'];
    if (/nexum rh|rh\.nexumdp/.test(s)) return ['rh'];
    return [];
  }

  /* [21/12] testes internos da NEXUM (robô de teste e rotina de cobrança) ficam só no Monitor */
  const INTERNO = /^(Robô|Cobrança automática)/;
  /* ---------- quedas do monitor viram ocorrências da página pública ---------- */
  function ocorrenciasDoMonitor(mon) {
    const fresco = mon.em && Date.now() - Date.parse(mon.em) < FRESCO_MS;
    const agora = {}; (mon.checks || []).forEach(c => { agora[c.nome] = c; });
    const ev = (mon.historico || []).filter(x => x && x.nome && x.em && (x.ev === 'caiu' || x.ev === 'voltou')).slice().sort((a, b) => a.em.localeCompare(b.em));
    const abertas = {}, out = [];
    ev.forEach(x => {
      if (x.ev === 'caiu') { if (!abertas[x.nome]) abertas[x.nome] = x; return; }
      const a = abertas[x.nome]; if (!a) return; delete abertas[x.nome];
      out.push({ a, fim: x.em });
    });
    Object.values(abertas).forEach(a => {
      const c = agora[a.nome];
      if (c && c.ok) out.push({ a, fim: mon.em || new Date().toISOString() }); /* voltou e o evento não ficou guardado */
      else if (fresco && c && !c.ok) out.push({ a, fim: null });          /* continua fora: em andamento */
      /* monitor parado: sem certeza, não registra */
    });
    return out.map(({ a, fim }) => {
      if (INTERNO.test(a.nome)) return null; /* robô de teste e rotina de cobrança: só no Monitor, não são queda para o cliente */
      const partes = partesDoItem({ nome: a.nome, url: (agora[a.nome] || {}).url }); if (!partes.length) return null;
      const o = { id: `m:${a.nome}|${a.em}`, titulo: `${partes.length > 1 ? a.nome : NOME[partes[0]]} fora do ar`, em: a.em, partes, nivel: 'fora', auto: true };
      if (fim) o.resolvidoEm = fim; return o;
    }).filter(Boolean);
  }
  let ultimaSync = null, syncRodando = false;
  async function sincronizar(forcar) {
    if (syncRodando) return null; syncRodando = true;
    try {
      const [ms, ss] = await Promise.all([FB.db.doc('plataforma/monitor').get(), FB.db.doc('plataforma/status').get()]);
      const mon = ms.exists ? ms.data() : {}, st = ss.exists ? ss.data() : {};
      const novas = ocorrenciasDoMonitor(mon), porId = Object.fromEntries(novas.map(o => [o.id, o]));
      const antes = st.incidentes || [], lista = [];
      antes.forEach(i => {
        if (!i.auto) { lista.push(i); return; }
        if (INTERNO.test(String(i.id || '').replace(/^m:/, ''))) return; /* tira do histórico público as quedas do robô registradas antes */
        const n = porId[i.id];
        if (n) { lista.push(Object.assign({}, i, n)); delete porId[i.id]; return; }
        /* saiu do histórico do monitor: mantém; se estava aberta, fecha na última verificação */
        lista.push(i.resolvidoEm ? i : Object.assign({}, i, { resolvidoEm: mon.em || new Date().toISOString() }));
      });
      Object.values(porId).forEach(o => lista.push(o));
      lista.sort((a, b) => String(a.em).localeCompare(String(b.em)));
      const final = lista.slice(-80);
      ultimaSync = { em: new Date().toISOString(), monitorEm: mon.em || null, fresco: !!(mon.em && Date.now() - Date.parse(mon.em) < FRESCO_MS), auto: final.filter(i => i.auto).length };
      if (JSON.stringify(final) !== JSON.stringify(antes) || forcar) await FB.db.doc('plataforma/status').set({ incidentes: final, atualizado: new Date().toISOString() }, { merge: true });
      return ultimaSync;
    } catch (e) { return null; } finally { syncRodando = false; }
  }
  const podeSync = () => A && A.user && (A.papel === 'dono' || !A.papel || (typeof podeVer === 'function' && podeVer('stat')));
  setTimeout(function loop() { if (podeSync() && !document.hidden) sincronizar(); setTimeout(loop, 5 * 60e3); }, 8000);

  /* ---------- Página de status (automática) ---------- */
  let ouvinte = null;
  vStat = async function (el) {
    el.innerHTML = '<div class="panel"><p class="hint">Carregando…</p></div>';
    await sincronizar();
    let d = {}; try { const s = await FB.db.doc('plataforma/status').get(); d = s.exists ? s.data() : {}; } catch (e) { el.innerHTML = `<div class="panel empty"><b>Não foi possível ler o status</b>${h(e.code || e.message)}</div>`; return; }
    if (A.view !== 'stat') return;
    const p = d.partes || {}, inc = (d.incidentes || []).slice(), abertas = inc.filter(i => !i.resolvidoEm), sy = ultimaSync;
    const marcadas = PARTES.filter(([k]) => MANUAL[p[k]]);
    const src = `${STATUS_PUB}?painel=1&tema=${temaEscuro() ? 'escuro' : 'claro'}`;
    el.innerHTML = `
      <section class="sm-sec"><div class="hd"><h2>Página pública de status</h2><span class="pill ok">${ic(I.auto)} Automática</span>
        <a class="btn sec sm" href="${STATUS_PUB}" target="_blank" rel="noopener">${ic(I.link)} Abrir a página</a><button class="btn ghost sm" id="st-cp">${ic(I.copia)} Copiar link</button></div>
        <p class="hint" style="margin:0">A página testa sozinha cada parte a cada 30 segundos, e as quedas que o Monitor do sistema encontra entram sozinhas no histórico de 90 dias. Você só precisa mexer aqui para avisar uma manutenção ou deixar um recado no topo.</p>
        <div class="sm-sync">${ic(I.girar)}${sy ? `Histórico sincronizado com o Monitor ${quando(sy.em)} · ${sy.auto} queda(s) registrada(s) automaticamente${sy.monitorEm ? ` · última verificação do Monitor ${quando(sy.monitorEm)}` : ''}${sy.monitorEm && !sy.fresco ? ' <b style="color:var(--warn)">(o Monitor está atrasado: quedas novas só entram quando ele voltar a verificar)</b>' + (A.papel === 'dono' ? '<br><span class="hint">O Monitor roda sozinho a cada 10 minutos no conector nexum-asaas. Para tentar agora: Monitor do sistema &gt; Verificar agora. Se ele continuar parado, confira no Cloudflare: Workers &gt; nexum-asaas &gt; Configurações &gt; Gatilhos (Cron) e os Logs.</span>' : '') : ''}` : 'Não foi possível ler o Monitor agora. A página pública continua testando tudo sozinha.'}</div></section>
      <section class="sm-sec" style="padding:12px"><iframe class="sm-frame" id="st-fr" title="Página pública de status" src="${h(src)}" loading="lazy"></iframe></section>
      <section class="sm-sec"><div class="hd"><h2>Recado e manutenção</h2>${marcadas.length || d.aviso ? '<span class="pill warn">Marcação manual ligada</span>' : '<span class="pill mut">Opcional</span>'}</div>
        <p class="hint" style="margin:0 0 12px">Deixe em Automático para a página decidir sozinha. Escolha outro estado só para avisar algo que os testes não veem, como uma manutenção programada.</p>
        <div class="sm-manual">${PARTES.map(([k, n]) => `<label class="${MANUAL[p[k]] ? 'on' : ''}"><span>${n}</span><select class="inp" data-sp="${k}"><option value="">Automático</option>${Object.entries(MANUAL).map(([v, [l]]) => `<option value="${v}" ${p[k] === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label>`).join('')}</div>
        <div class="fld" style="margin-top:12px"><label for="st-m">Recado no topo da página (deixe vazio quando estiver tudo bem)</label><textarea class="inp" id="st-m" rows="2" placeholder="Ex.: Manutenção programada hoje das 22h às 23h. O ponto pode ficar lento.">${h(d.aviso || '')}</textarea></div>
        <div class="row end"><button class="btn sec" id="st-lp">Voltar tudo para Automático</button><button class="btn" id="st-ok">Publicar</button></div></section>
      <section class="sm-sec"><div class="hd"><h2>Histórico de ocorrências</h2>${abertas.length ? `<span class="pill bad">${abertas.length} em andamento</span>` : '<span class="pill ok">Nenhuma em andamento</span>'}</div>
        ${inc.length ? `<ul class="sm-tl">${inc.slice().reverse().slice(0, 40).map(x => { const nv = x.nivel === 'manut' ? 'warn' : x.nivel === 'fora' ? 'bad' : 'warn', fim = x.resolvidoEm;
          const ps = (x.partes || (x.parte ? [x.parte] : [])).map(k => NOME[k] || k).join(', ');
          return `<li><span class="pt ${fim ? '' : nv}"></span><div class="tt"><b>${h(x.titulo || 'Ocorrência')}</b>${fim ? '<span class="pill ok">Resolvida</span>' : `<span class="pill ${nv}">Em andamento</span>`}${x.auto ? '<span class="pill mut">Registrada pelo Monitor</span>' : ''}
            <span class="acs">${fim ? '' : `<button class="btn ghost sm" data-res="${h(x.em)}" title="Marcar como resolvida">${ic(I.check)} Resolver</button>`}<button class="btn ghost sm" data-del="${h(x.em)}" title="Apagar do histórico">${ic(I.lixo)}</button></span></div>
            <div class="dd">${dataHora(x.em)}${fim ? ` até ${dataHora(fim)} · durou ${tempo(Date.parse(fim) - Date.parse(x.em))}` : ` · há ${tempo(Date.now() - Date.parse(x.em))}`}${ps ? ` · ${h(ps)}` : ''}</div></li>`; }).join('')}</ul>`
          : `<div class="sm-vazio">${ic(I.ok)} Nenhuma ocorrência registrada.</div>`}</section>`;
    $('#st-cp', el).onclick = () => navigator.clipboard.writeText(STATUS_PUB).then(() => toast('Link copiado.'));
    const fr = $('#st-fr', el);
    if (ouvinte) window.removeEventListener('message', ouvinte);
    ouvinte = ev => { if (ev.origin !== 'https://rh.nexumdp.com.br' || !ev.data || typeof ev.data.nxStatusAltura !== 'number' || !fr.isConnected) return; fr.style.height = Math.min(Math.max(ev.data.nxStatusAltura, 300), 6000) + 'px'; };
    window.addEventListener('message', ouvinte);
    $$('[data-sp]', el).forEach(s => s.onchange = () => s.closest('label').classList.toggle('on', !!s.value));
    $('#st-lp', el).onclick = () => { $$('[data-sp]', el).forEach(s => { s.value = ''; s.closest('label').classList.remove('on'); }); $('#st-m', el).value = ''; };
    const gravar = async (dados, msg) => { try { await FB.db.doc('plataforma/status').set(dados, { merge: true }); toast(msg); vStat(el); } catch (e) { toast('Não foi possível: ' + (e.code || e.message), true); } };
    $('#st-ok', el).onclick = async () => {
      const partes = {}; $$('[data-sp]', el).forEach(s => { if (s.value) partes[s.dataset.sp] = s.value; });
      const aviso = $('#st-m', el).value.trim(), agora = new Date().toISOString(), ruim = Object.entries(partes);
      let lista = inc.slice(); const aberta = lista.find(x => !x.resolvidoEm && !x.auto);
      if (ruim.length && !aberta) lista.push({ titulo: aviso || ruim.map(([k, v]) => `${NOME[k]}: ${MANUAL[v][0].toLowerCase()}`).join(', '), em: agora, partes: ruim.map(([k]) => k), nivel: ruim.some(([, v]) => v === 'fora') ? 'fora' : ruim.every(([, v]) => v === 'manut') ? 'manut' : 'lento' });
      if (!ruim.length && aberta) lista = lista.map(x => x === aberta ? Object.assign({}, x, { resolvidoEm: agora }) : x);
      try { await FB.db.doc('plataforma/status').update({ partes, aviso, atualizado: agora, incidentes: lista.slice(-80) }); toast('Publicado. A página pública já mostra.'); vStat(el); }
      catch (e) { if (e && e.code === 'not-found') return gravar({ partes, aviso, atualizado: agora, incidentes: lista }, 'Publicado.'); toast('Não foi possível: ' + (e.code || e.message), true); }
    };
    $$('[data-res]', el).forEach(b => b.onclick = () => gravar({ incidentes: inc.map(x => x.em === b.dataset.res && !x.resolvidoEm ? Object.assign({}, x, { resolvidoEm: new Date().toISOString() }) : x) }, 'Ocorrência resolvida.'));
    $$('[data-del]', el).forEach(b => b.onclick = async () => { if (typeof nxConfirm === 'function' && !(await nxConfirm('Apagar esta ocorrência do histórico? Ela some também da página pública.'))) return; gravar({ incidentes: inc.filter(x => x.em !== b.dataset.del) }, 'Ocorrência apagada.'); });
  };

  /* ---------- Monitor do sistema ---------- */
  function grupoDo(c) {
    const s = `${c.nome || ''} ${c.url || ''}`.toLowerCase();
    if (/banco|firebase|firestore/.test(s)) return 'banco';
    if (/servidor|worker|conector|\bapi\b|\bia\b|groq|asaas/.test(s)) return 'serv';
    if (c.url || /site|portal|página|pagina|tela/.test(s)) return 'site';
    return 'app';
  }
  const GRUPOS = [['site', 'Sites e telas', I.globo], ['serv', 'Servidores e conectores', I.serv], ['banco', 'Banco de dados', I.banco], ['app', 'Programas e integrações', I.app]];
  const barra = ms => { if (ms == null) return ''; const cls = ms > 2000 ? 'bad' : ms > 800 ? 'warn' : '', pct = Math.max(4, Math.min(100, Math.round(ms / 25))); return `<div class="sm-bar"><div class="tr"><i class="${cls}" style="width:${pct}%"></i></div><span>${ms} ms</span></div>`; };
  function quedas(hist) {
    const ev = (hist || []).filter(x => x && x.nome && x.em).slice().sort((a, b) => a.em.localeCompare(b.em)), ab = {}, out = [];
    ev.forEach(x => { if (x.ev === 'caiu') { if (!ab[x.nome]) ab[x.nome] = x; } else if (x.ev === 'voltou' && ab[x.nome]) { out.push({ nome: x.nome, em: ab[x.nome].em, fim: x.em, detalhe: ab[x.nome].detalhe }); delete ab[x.nome]; } });
    Object.values(ab).forEach(a => out.push({ nome: a.nome, em: a.em, fim: null, detalhe: a.detalhe }));
    return out.sort((a, b) => b.em.localeCompare(a.em));
  }
  let timer = null;
  vMonitor = async function (el, quieto) {
    if (!quieto) el.innerHTML = '<div class="panel empty">Carregando…</div>';
    let d = {}; try { const s = await FB.db.doc('plataforma/monitor').get(); d = s.exists ? s.data() : {}; } catch (e) { el.innerHTML = `<div class="panel empty"><b>Não foi possível ler o monitor</b>${h(e.message || e)}</div>`; return; }
    if (A.view !== 'monitor') return;
    const ch = d.checks || [], caidos = ch.filter(c => !c.ok), rs = d.resumoDiario, velho = d.em && Date.now() - Date.parse(d.em) > FRESCO_MS;
    const comMs = ch.filter(c => c.ok && typeof c.ms === 'number'), media = comMs.length ? Math.round(comMs.reduce((s, c) => s + c.ms, 0) / comMs.length) : null;
    const qs = quedas(d.historico), sem7 = qs.filter(q => Date.now() - Date.parse(q.em) < 7 * 864e5).length;
    const cls = !ch.length ? '' : caidos.length ? 'bad' : velho ? 'warn' : 'ok';
    const titulo = !ch.length ? 'O monitor ainda não rodou' : caidos.length ? `${caidos.length} ${caidos.length === 1 ? 'item com problema' : 'itens com problema'}` : velho ? 'Sem verificação recente' : 'Tudo funcionando';
    const sub = !ch.length ? 'Depois de atualizar o conector, a primeira verificação acontece em até 10 minutos. Ou toque em Verificar agora.'
      : caidos.length ? `Com problema: ${caidos.map(c => h(c.nome)).join(', ')}.${velho ? ' A última verificação tem mais de 30 minutos: confira se o conector do Asaas está no ar.' : ''}` : velho ? 'O conector do Asaas faz a verificação a cada 10 minutos e não verifica há mais de 30. Confira se ele está no ar.' : `Os ${ch.length} itens responderam normalmente na última verificação.`;
    const prox = d.em ? Math.max(0, Math.round((Date.parse(d.em) + 10 * 60e3 - Date.now()) / 60e3)) : null;
    const porG = {}; ch.forEach(c => { (porG[grupoDo(c)] = porG[grupoDo(c)] || []).push(c); });
    Object.values(porG).forEach(l => l.sort((a, b) => (a.ok - b.ok) || String(a.nome).localeCompare(String(b.nome))));
    const kpi = (cl, icon, v, t) => `<div class="sm-kpi"><div class="k ${cl}">${ic(icon)}</div><div><b>${v}</b><span>${t}</span></div></div>`;
    el.innerHTML = `
      <section class="sm-hero ${cls}"><div class="in"><div class="sm-ico">${ic(cls === 'ok' ? I.ok : cls === 'bad' ? I.bad : cls === 'warn' ? I.warn : I.vendo)}</div>
        <div style="flex:1;min-width:220px"><h2>${titulo}</h2><p>${sub}</p></div>
        <div class="acts"><button class="btn sec" id="mo-robo" title="O robô entra como RH, funcionário e candidato de teste e confere se tudo grava">${ic(I.robo)} Rodar o robô de teste</button><button class="btn" id="mo-run">${ic(I.girar)} Verificar agora</button></div></div>
        <div class="sm-chips">${d.em ? `<span class="sm-chip ${velho ? 'atraso' : ''}"><i></i>Última verificação ${quando(d.em)}</span>` : ''}${d.em && !velho ? `<span class="sm-chip">Próxima em ${prox ? `cerca de ${prox} min` : 'instantes'}</span>` : ''}<span class="sm-chip">O conector confere tudo a cada 10 minutos</span></div></section>
      ${ch.length ? `<div class="sm-kpis">${kpi('ok', I.ok, `${ch.length - caidos.length}/${ch.length}`, 'itens no ar')}${kpi(caidos.length ? 'bad' : 'ok', caidos.length ? I.bad : I.check, caidos.length, 'com problema agora')}${kpi(media != null && media > 800 ? 'warn' : '', I.raio, media != null ? `${media} ms` : '—', 'tempo médio de resposta')}${kpi(sem7 ? 'warn' : 'ok', I.vendo, sem7, 'quedas nos últimos 7 dias')}</div>` : ''}
      ${ch.length ? `<section class="sm-sec"><div class="hd"><h2>O que é verificado</h2><span class="hint">Verde até 800 ms, amarelo até 2 s</span></div>
        ${GRUPOS.filter(([g]) => porG[g]).map(([g, n, gi]) => `<div class="sm-grupo"><h3>${ic(gi)} ${n}</h3><div class="sm-itens">${porG[g].map(c => `<div class="sm-item ${c.ok ? '' : INTERNO.test(c.nome) ? 'warn' : 'bad'}"><div class="l1"><span class="sm-dot ${c.ok ? '' : INTERNO.test(c.nome) ? 'warn' : 'bad'}"></span><span class="nm" title="${h(c.nome)}">${h(c.nome)}</span><span class="est ${c.ok ? 'ok' : INTERNO.test(c.nome) ? 'warn' : 'bad'}">${c.ok ? 'No ar' : INTERNO.test(c.nome) ? 'Aviso' : 'Problema'}</span></div>
          ${c.url ? `<div class="url">${h(String(c.url).replace(/^https?:\/\//, ''))}</div>` : ''}${c.detalhe ? `<div class="det">${h(c.detalhe)}</div>` : ''}${c.ok ? barra(c.ms) : ''}</div>`).join('')}</div></div>`).join('')}</section>` : ''}
      <section class="sm-sec"><div class="hd"><h2>Quedas recentes</h2>${qs.some(q => !q.fim && caidos.some(c => c.nome === q.nome)) ? '<span class="pill bad">Em andamento</span>' : ''}<span class="hint">Também entram sozinhas na página pública de status</span></div>
        ${qs.length ? `<ul class="sm-tl">${qs.slice(0, 15).map(q => { const fora = !q.fim && caidos.some(c => c.nome === q.nome);
          return `<li><span class="pt ${fora ? 'bad' : ''}"></span><div class="tt"><b>${h(q.nome)}</b>${q.fim ? '<span class="pill ok">Voltou</span>' : fora ? '<span class="pill bad">Fora do ar</span>' : '<span class="pill mut">Voltou</span>'}</div>
          <div class="dd">${dataHora(q.em)}${q.fim ? ` até ${dataHora(q.fim)} · ficou fora ${tempo(Date.parse(q.fim) - Date.parse(q.em))}` : fora ? ` · fora há ${tempo(Date.now() - Date.parse(q.em))}` : ' · o horário da volta não ficou registrado'}${q.detalhe ? ` · ${h(q.detalhe)}` : ''}</div></li>`; }).join('')}</ul>`
          : `<div class="sm-vazio">${ic(I.ok)} Nenhuma queda registrada.</div>`}</section>
      <section class="sm-sec"><div class="hd"><h2>Resumo do dia para os clientes</h2><button class="btn sec sm" id="mo-rs">${ic(I.msg)} Enviar o resumo agora</button></div>
        <p class="hint" style="margin:0 0 8px">Todo dia às 9h, o dono de cada empresa recebe no celular quem bateu o ponto ontem, faltas, atrasos e pedidos esperando.</p>
        ${rs ? `<div class="sm-kpis" style="margin:0"><div class="sm-kpi"><div><b>${rs.enviados || 0}</b><span>aviso(s) enviados</span></div></div><div class="sm-kpi"><div><b>${rs.empresas || 0}</b><span>empresa(s)</span></div></div><div class="sm-kpi"><div><b style="font-size:16px">${quando(rs.em)}</b><span>último envio</span></div></div>${(rs.erros || []).length ? `<div class="sm-kpi"><div class="k bad">${ic(I.warn)}</div><div><b>${rs.erros.length}</b><span>erro(s) no envio</span></div></div>` : ''}</div>` : '<p class="hint" style="margin:0">Ainda não enviado.</p>'}</section>`;

    $('#mo-run', el).onclick = async () => { const b = $('#mo-run', el); b.disabled = true; b.lastChild.textContent = ' Verificando…'; try { await asaasCall('/api/monitor', {}); toast('Verificação concluída.'); vMonitor(el, true); } catch (e) { toast(e.message, true); b.disabled = false; b.lastChild.textContent = ' Verificar agora'; } };
    $('#mo-robo', el).onclick = async () => { const b = $('#mo-robo', el); b.disabled = true; b.lastChild.textContent = ' Robô testando…'; try { const x = await asaasCall('/api/robo', {}); await asaasCall('/api/monitor', {}); const ruins = (x.testes || []).filter(t => !t.ok); toast(ruins.length ? `${ruins.length} teste(s) do robô falharam: ${ruins[0].nome}.` : `Robô: ${(x.testes || []).length} testes, tudo funcionando.`, !!ruins.length); vMonitor(el, true); } catch (e) { toast(e.message, true); b.disabled = false; b.lastChild.textContent = ' Rodar o robô de teste'; } };
    $('#mo-rs', el).onclick = async () => { const b = $('#mo-rs', el); b.disabled = true; try { const r = await asaasCall('/api/resumo', {}); toast(`${r.enviados || 0} aviso(s) para ${r.empresas || 0} empresa(s).`); vMonitor(el, true); } catch (e) { toast(e.message, true); b.disabled = false; } };

    /* Firebase: bloqueio e regras (só o dono), agora recolhido no fim */
    if (A.papel === 'dono' && typeof fb42 === 'function') {
      el.insertAdjacentHTML('beforeend', `<details class="sm-sec sm-fb" id="fb42"><summary>${ic(I.banco)}<h2>Firebase: bloqueio e regras</h2><span class="hint">Abra se o ponto ou o chat do Portal forem recusados</span></summary>
        <p class="hint" style="margin:0 0 10px">"Consertar" desliga o bloqueio do App Check e publica as regras certas.</p><div class="row"><button class="btn sec" id="fb42-v">Verificar</button><button class="btn sec" id="fb42-f">Verificar a fundo</button><button class="btn" id="fb42-c">Consertar</button></div><div id="fb42-r"></div></details>`);
      $('#fb42-v', el).onclick = () => fb42(el, false); $('#fb42-f', el).onclick = () => fb42(el, false, true); $('#fb42-c', el).onclick = () => fb42Consertar(el);
    }
    if (timer) clearInterval(timer);
    timer = setInterval(() => { if (A.view !== 'monitor' || !el.isConnected) { clearInterval(timer); timer = null; return; } if (!document.hidden && !el.querySelector('button:disabled') && !el.querySelector('#fb42[open]')) vMonitor(el, true); }, 60e3);
    sincronizar();
  };
})();
