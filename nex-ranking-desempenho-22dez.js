/* =====================================================================
   NEX dono (22/12): Ranking ao vivo e Desempenho por pessoa
   1. Ranking ao vivo: quem está mais perto de bater as metas do mês (só conta o que já foi validado
      ou o que o sistema já mediu), com o ritmo esperado para hoje e os pontos do ranking.
      Atualiza sozinho a cada minuto. "Tela para a equipe" abre uma tela cheia escura para a TV
      (sem valores em dinheiro). Abrir direto: nex-dono.html?tv=1
   2. Desempenho por pessoa: uma linha por contratado e uma ficha com vendas, validados, atendimentos
      resolvidos, tempo de resposta do suporte, nota dos clientes, NPS das empresas que a pessoa vendeu,
      presença no ponto, metas e pontos. Usa só o que o sistema já guarda; o que não existe aparece como "—".
   Fontes: conector /api/nex/painel (vendas, vagas, atendimentos, metas do Painel, pontos),
   nexMetas e nexLancamentos (metas por produto e metas extras), suporte, wa_conversas, nps, tenants,
   nexPonto, nexJustificativas e nexCadastros. Só lê: não grava nada.
   Para voltar como era: tirar a linha <script src="nex-ranking-desempenho-22dez.js"> do nex-dono.html.
   ===================================================================== */
(function () {
  'use strict';
  if (typeof VIEWS === 'undefined' || typeof MENU === 'undefined' || typeof D === 'undefined') return;

  /* ---------- ícones ---------- */
  SV.trofeu = SV.trofeu || '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4z"/><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/>';
  SV.grafico = SV.grafico || '<path d="M3 3v18h18"/><path d="m7 15 4-4 3 3 5-6"/>';
  SV.tv = '<rect x="2" y="4" width="20" height="13" rx="2"/><path d="M8 21h8M12 17v4"/>';
  SV.cheia = '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>';
  SV.estrela = '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>';
  SV.raio = '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>';
  SV.chat = '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z"/>';

  /* ---------- menu: logo abaixo de Visão da equipe ---------- */
  const g0 = MENU.find(g => g[0] === 'MEU NEX');
  if (g0 && !g0[1].some(x => x[0] === 'rank')) { const i = g0[1].findIndex(x => x[0] === 'geral') + 1; g0[1].splice(i, 0, ['rank', 'Ranking ao vivo', 'trofeu'], ['desemp', 'Desempenho por pessoa', 'grafico']); }

  const css = document.createElement('style');
  css.textContent = `
.rk-bar{display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-bottom:14px}.rk-bar .sp{flex:1}
.rk-vivo{display:inline-flex;align-items:center;gap:7px;font-size:12.5px;color:var(--muted);font-weight:600}.rk-vivo i{width:8px;height:8px;border-radius:50%;background:#0E9F5B;box-shadow:0 0 0 0 rgba(14,159,91,.5);animation:rkPul 2s infinite}
@keyframes rkPul{0%{box-shadow:0 0 0 0 rgba(14,159,91,.45)}70%{box-shadow:0 0 0 8px rgba(14,159,91,0)}100%{box-shadow:0 0 0 0 rgba(14,159,91,0)}}
.rk-pod{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin-bottom:16px}
.rk-pc{position:relative;background:#fff;border:1px solid var(--line);border-radius:18px;padding:18px 16px 16px;text-align:center;overflow:hidden}
.rk-pc:before{content:"";position:absolute;left:0;right:0;top:0;height:4px;background:var(--rkc,#1A5CFF)}
.rk-pc.p1{--rkc:linear-gradient(90deg,#E0A100,#FFD35C);box-shadow:0 10px 30px rgba(224,161,0,.14)}.rk-pc.p2{--rkc:linear-gradient(90deg,#8A96AD,#C9D1E0)}.rk-pc.p3{--rkc:linear-gradient(90deg,#B4672F,#E3A06E)}
.rk-pos{position:absolute;top:12px;left:12px;font-size:12px;font-weight:800;color:var(--muted);background:#F2F4FA;border-radius:99px;padding:3px 9px}
.rk-av{width:58px;height:58px;border-radius:50%;display:grid;place-items:center;margin:6px auto 8px;color:#fff;font-weight:800;font-size:19px;position:relative}
.rk-pc.p1 .rk-av:after{content:"";position:absolute;inset:-4px;border-radius:50%;border:2px solid #E0A100}
.rk-pc b.n{display:block;font-size:15.5px}.rk-pc .un{margin-top:2px}
.rk-big{font-size:30px;font-weight:800;letter-spacing:-.02em;margin:8px 0 2px;line-height:1}
.rk-ring{width:100%;height:9px;background:#EEF1F7;border-radius:99px;overflow:hidden;margin:8px 0 6px}.rk-ring s{display:block;height:100%;border-radius:99px}
.rk-l{display:grid;grid-template-columns:44px minmax(160px,1.3fr) minmax(170px,1.4fr) minmax(110px,.8fr) minmax(130px,1fr) 70px;gap:12px;align-items:center;padding:12px 14px;border-top:1px solid var(--line)}
.rk-l:first-child{border-top:0}.rk-l .ps{font-size:16px;font-weight:800;color:var(--muted);text-align:center}.rk-l .nm{display:flex;gap:10px;align-items:center;min-width:0}.rk-l .nm b{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.rk-l .pt{text-align:right;font-weight:800}.rk-l .pt small{display:block;font-weight:600;color:var(--muted);font-size:11px}
.rk-h{font-size:11px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--muted);background:#F7F9FD}
.rk-list{background:#fff;border:1px solid var(--line);border-radius:16px;overflow:hidden}
.rk-falta{font-size:12.5px;color:var(--muted)}.rk-falta b{color:var(--navy)}
.rk-mk{display:flex;gap:5px;flex-wrap:wrap;margin-top:4px}.rk-mk span{width:9px;height:9px;border-radius:3px;background:#E3E7F1}.rk-mk span.ok{background:#0E9F5B}.rk-mk span.qs{background:#E08A00}
@media(max-width:900px){.rk-pod{grid-template-columns:1fr}.rk-l{grid-template-columns:34px minmax(0,1fr) 70px}.rk-l .c3,.rk-l .c4,.rk-l .c5{grid-column:2/4}.rk-h{display:none}}
/* tela para a equipe (TV) */
#rk-tv{position:fixed;inset:0;z-index:90;background:radial-gradient(90% 60% at 10% 0%,rgba(26,92,255,.35),transparent 60%),radial-gradient(70% 50% at 100% 100%,rgba(224,161,0,.12),transparent 60%),#071026;color:#fff;overflow:auto;padding:28px 40px;font-feature-settings:"tnum" 1}
#rk-tv .tv-top{display:flex;align-items:center;gap:16px;flex-wrap:wrap;margin-bottom:22px}#rk-tv .tv-top h1{margin:0;font-size:30px;font-weight:800;letter-spacing:-.02em}#rk-tv .tv-top p{margin:2px 0 0;color:#9FB1DA;font-size:15px}
#rk-tv .tv-r{margin-left:auto;display:flex;align-items:center;gap:12px}#rk-tv .tv-hora{font-size:34px;font-weight:800;letter-spacing:-.02em}
#rk-tv .tv-b{all:unset;cursor:pointer;width:44px;height:44px;border-radius:12px;display:grid;place-items:center;background:rgba(255,255,255,.08);color:#C3CFEC;border:1px solid rgba(255,255,255,.14)}#rk-tv .tv-b:hover{background:rgba(255,255,255,.16);color:#fff}#rk-tv .tv-b svg{width:22px;height:22px}
#rk-tv .tv-pod{display:grid;grid-template-columns:1fr 1.15fr 1fr;gap:18px;align-items:end;margin-bottom:22px}
#rk-tv .tv-pc{background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.12);border-radius:22px;padding:22px 18px;text-align:center;position:relative}
#rk-tv .tv-pc.p1{background:linear-gradient(180deg,rgba(224,161,0,.22),rgba(255,255,255,.06));border-color:rgba(255,211,92,.5);padding-top:30px}
#rk-tv .tv-pc .md{font-size:15px;font-weight:800;color:#FFD35C;letter-spacing:.08em}#rk-tv .tv-pc.p2 .md{color:#D5DCEA}#rk-tv .tv-pc.p3 .md{color:#E3A06E}
#rk-tv .tv-av{width:84px;height:84px;border-radius:50%;display:grid;place-items:center;margin:10px auto;font-size:28px;font-weight:800;color:#fff}
#rk-tv .tv-pc b.n{display:block;font-size:22px}#rk-tv .tv-pct{font-size:52px;font-weight:800;letter-spacing:-.03em;line-height:1;margin:10px 0 4px}#rk-tv .tv-s{color:#9FB1DA;font-size:15px}
#rk-tv .tv-bar{height:12px;border-radius:99px;background:rgba(255,255,255,.12);overflow:hidden;margin:12px 0 4px}#rk-tv .tv-bar s{display:block;height:100%;border-radius:99px}
#rk-tv .tv-ls{display:grid;gap:10px}#rk-tv .tv-li{display:grid;grid-template-columns:56px minmax(0,1.4fr) minmax(0,2fr) 140px 110px;gap:16px;align-items:center;background:rgba(255,255,255,.05);border:1px solid rgba(255,255,255,.08);border-radius:16px;padding:12px 18px;font-size:19px}
#rk-tv .tv-li .ps{font-size:24px;font-weight:800;color:#8EA2D3;text-align:center}#rk-tv .tv-li .r{text-align:right;font-weight:800}#rk-tv .tv-li small{display:block;color:#8EA2D3;font-size:13px;font-weight:600}
#rk-tv .tv-pill{display:inline-block;font-size:14px;font-weight:700;border-radius:99px;padding:4px 11px}.tv-pill.ok{background:rgba(14,159,91,.22);color:#6CE2A6}.tv-pill.wa{background:rgba(224,138,0,.22);color:#FFC46B}.tv-pill.bad{background:rgba(217,58,58,.22);color:#FF9C9C}.tv-pill.mu{background:rgba(255,255,255,.1);color:#C3CFEC}
#rk-tv .tv-ft{margin-top:20px;color:#8EA2D3;font-size:14px;display:flex;gap:16px;flex-wrap:wrap}
@media(max-width:900px){#rk-tv{padding:18px}#rk-tv .tv-pod{grid-template-columns:1fr}#rk-tv .tv-li{grid-template-columns:40px minmax(0,1fr) 90px;font-size:16px}#rk-tv .tv-li .c3,#rk-tv .tv-li .c4{display:none}}
/* desempenho */
.dp-k{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;margin-bottom:16px}
.dp-row{cursor:pointer}.dp-row:hover td{background:#FAFBFE}
.dp-n{font-weight:700;white-space:nowrap}.dp-tab th,.dp-tab td{white-space:nowrap}.dp-tab td:first-child{min-width:210px}.dp-s{display:block;color:var(--muted);font-size:11.5px;font-weight:500}
.dp-med td{background:#F7F9FD;font-weight:600}
.dp-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin-bottom:14px}
.dp-c{border:1px solid var(--line);border-radius:14px;padding:12px 14px;background:#FBFCFE}.dp-c span{display:flex;gap:6px;align-items:center;font-size:11.5px;font-weight:700;letter-spacing:.04em;text-transform:uppercase;color:var(--muted)}.dp-c span svg{width:14px;height:14px}
.dp-c b{display:block;font-size:22px;margin-top:6px;line-height:1.1}.dp-c small{display:block;color:var(--muted);font-size:12px;margin-top:3px}.dp-c small.up{color:#0B6B3E}.dp-c small.dn{color:var(--bad)}
.dp-sec{margin:14px 0 8px;font-size:13px;font-weight:800;letter-spacing:.04em;text-transform:uppercase;color:var(--muted)}
.dp-mt{display:grid;grid-template-columns:minmax(0,1.4fr) 90px minmax(120px,1fr);gap:10px;align-items:center;padding:8px 0;border-top:1px solid #F0F2F7;font-size:13.5px}.dp-mt:first-child{border-top:0}
.dp-nt{font-size:12.5px;color:var(--muted);margin-top:10px;line-height:1.5}`;
  document.head.appendChild(css);

  /* ---------- leituras ---------- */
  const Q = { url: '', painel: null, painelMes: '', painelEm: 0, painelErro: '', extras: {}, ops: {}, opsMes: '', opsErro: {}, timer: null, ordem: 'meta', tv: false, lidoEm: null };
  const low = s => String(s || '').toLowerCase();
  const PAP = { suporte: 'Suporte', comercial: 'Comercial', financeiro: 'Financeiro', selecao: 'Seleção terceirizada', coordenador: 'Coordenação' };
  const setorDe = p => B.SETORES[(cadDe(p.email) || {}).setor] || PAP[p.papel] || '';
  async function conectorUrl() {
    if (Q.url) return Q.url; let u = '';
    try { const s = await FB.db.doc('plataforma/publico').get(); u = (s.exists && s.data().asaasUrl) || ''; } catch (e) { }
    if (!u) try { const s = await FB.db.doc('plataforma/asaas').get(); u = (s.exists && s.data().conector) || ''; } catch (e) { }
    Q.url = String(u || '').replace(/\/+$/, ''); return Q.url;
  }
  async function painel(forcar) {
    if (!forcar && Q.painel && Q.painelMes === D.mes && Date.now() - Q.painelEm < 55e3) return Q.painel;
    Q.painelErro = '';
    try {
      const u = await conectorUrl(); if (!u) throw new Error('o conector do Asaas não está configurado no Painel do Dono');
      const tk = await FB.auth.currentUser.getIdToken();
      const r = await fetch(u + '/api/nex/painel', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + tk }, body: JSON.stringify({ mes: D.mes }) });
      const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.erro || 'erro ' + r.status);
      Q.painel = j; Q.painelMes = D.mes; Q.painelEm = Date.now();
    } catch (e) { Q.painelErro = e.message || 'sem resposta'; if (Q.painelMes !== D.mes) Q.painel = null; }
    return Q.painel;
  }
  const eqDe = (d, email) => ((d && d.equipe) || []).find(x => low(x.email) === low(email)) || null;
  const metaDocDe = email => D.metas[email] || D.metas[low(email)] || null;
  // metas extras que o sistema mede sozinho (avaliações, retornos e, se o conector mandar os itens, valor e Recrutamento)
  async function medirExtras(d) {
    if (!window.NXMETAS) return; const k = D.mes, ex = Q.extras[k] = Q.extras[k] || {};
    await Promise.all(D.pessoas.map(async p => {
      const its = ((metaDocDe(p.email) || {}).itens || []).filter(x => +x.alvo > 0 && x.tipo !== 'produto' && x.tipo !== 'manual'), e = eqDe(d, p.email);
      const ok = its.filter(x => (x.tipo !== 'valor' && x.tipo !== 'recrut') || (e && Array.isArray(e.itens)));
      if (!ok.length) { ex[p.email] = []; return; }
      try { ex[p.email] = await NXMETAS.medir(FB.db, k, { email: p.email, uid: e && e.uid }, e ? { regras: d.regras, itens: e.itens || [] } : {}, ok); } catch (er) { ex[p.email] = []; }
    }));
  }
  async function recarregarAoVivo() {
    const m = D.mes, [lanc, metas] = await Promise.all([col('nexLancamentos'), col('nexMetas', c => c.where('mes', '==', m))]);
    if (D.mes !== m) return;
    D.lanc = lanc.sort((a, b) => String(b.criadoEm || '').localeCompare(String(a.criadoEm || ''))); D.metas = {}; metas.forEach(x => D.metas[x.email] = x);
    const d = await painel(true); await medirExtras(d); Q.lidoEm = new Date();
  }

  /* ---------- conta de cada pessoa ---------- */
  function diasUteis(mes) {
    const [a, mm] = mes.split('-').map(Number), tot = new Date(a, mm, 0).getDate(), hoje = B.hojeBR(); let n = 0, pass = 0;
    for (let d = 1; d <= tot; d++) { const iso = mes + '-' + String(d).padStart(2, '0'), wd = new Date(iso + 'T12:00:00').getDay(); if (wd === 0 || wd === 6) continue; n++; if (iso <= hoje) pass++; }
    return { n, pass: mes < B.mesBR() ? n : mes > B.mesBR() ? 0 : pass };
  }
  function metasDe(p, d) {
    const out = [], e = eqDe(d, p.email), mc = (d && d.metas && d.metas[B.ch(p.email)]) || {};
    if (e) [['vendas', 'Vendas de planos', 'vendas'], ['vagas', 'Vagas preenchidas', 'vagas'], ['atend', 'Atendimentos', 'atendimentos']].forEach(([k, n, un]) => {
      if (+mc[k] > 0) { const x = { nome: n, un, real: +e[k] || 0, alvo: +mc[k] }; if (k === 'atend' && +mc.nota) { x.notaMin = +mc.nota; x.media = e.nota != null ? +e.nota : null; } out.push(x); } });
    const r = B.resumo(D.lanc.filter(l => low(l.email) === low(p.email)), D.mes, fechado()), med = (Q.extras[D.mes] || {})[p.email] || [];
    ((metaDocDe(p.email) || {}).itens || []).forEach(it => {
      if (!(+it.alvo > 0)) return;
      if (it.tipo === 'produto') { const q = r.porProduto[it.produtoId] || {}; out.push({ nome: it.nome || 'Produto', un: 'validados', real: q.validados || 0, alvo: +it.alvo, pend: q.pendentes || 0 }); }
      else if (it.tipo === 'manual') out.push({ nome: it.nome || 'Outra meta', un: it.un || '', real: +it.feito || 0, alvo: +it.alvo });
      else { const m = med.find(x => x.id === it.id); if (m && m.ok !== false) out.push({ nome: (NXMETAS.TIPOS[it.tipo] || {}).nome || it.nome, un: (NXMETAS.TIPOS[it.tipo] || {}).un || '', real: +m.real || 0, alvo: +it.alvo, rs: it.tipo === 'valor', notaMin: +it.notaMin || 0, media: m.media }); }
    });
    out.forEach(x => { x.bat = x.real >= x.alvo && (!x.notaMin || (x.media != null && x.media >= x.notaMin)); x.pct = Math.min(1, x.alvo ? x.real / x.alvo : 0); if (x.notaMin && x.real >= x.alvo && !x.bat) x.pct = Math.min(x.pct, .95); });
    return out;
  }
  function linhasRanking(d) {
    const du = diasUteis(D.mes), esp = du.n ? du.pass / du.n : 0, pts = {};
    try { (window.NEXD_REGRAS ? NEXD_REGRAS.rankingDe(d) : []).forEach(x => pts[low(x.email)] = x); } catch (e) { }
    const l = D.pessoas.filter(p => p.ativo !== false && (cadDe(p.email) || {}).situacao !== 'encerrado').map(p => {
      const mt = metasDe(p, d), n = mt.length, geral = n ? mt.reduce((s, x) => s + x.pct, 0) / n : 0, bat = mt.filter(x => x.bat).length;
      const falta = mt.filter(x => !x.bat).sort((a, b) => a.pct - b.pct)[0] || null, pk = pts[low(p.email)] || {};
      let rit; if (!n) rit = ['mu', 'Sem meta no mês']; else if (bat === n) rit = ['ok', 'Bateu todas']; else if (geral + 1e-9 >= esp) rit = ['ok', 'No ritmo']; else if (geral >= esp - .15) rit = ['wa', 'Um pouco atrás']; else rit = ['bad', 'Atrás do ritmo'];
      return { p, mt, n, geral, bat, falta, pts: +pk.pts || 0, rit };
    });
    if (Q.ordem === 'pts') l.sort((a, b) => b.pts - a.pts || b.geral - a.geral); else l.sort((a, b) => (b.n > 0) - (a.n > 0) || b.geral - a.geral || b.bat - a.bat || b.pts - a.pts);
    l.forEach((x, i) => { const v = Q.ordem === 'pts' ? x.pts : Math.round(x.geral * 1000), pv = i && (Q.ordem === 'pts' ? l[i - 1].pts : Math.round(l[i - 1].geral * 1000)); x.pos = i && pv === v && (Q.ordem === 'pts' || l[i - 1].n) ? l[i - 1].pos : i + 1; });
    return { l, esp, du };
  }
  const pctTxt = v => Math.round(v * 100) + '%';
  const corPct = v => v >= 1 ? '#0E9F5B' : v >= .8 ? '#E08A00' : '#1A5CFF';
  const faltaTxt = x => { if (!x.falta) return x.n ? 'Bateu todas as metas do mês' : 'Sem meta neste mês'; const f = x.falta, q = Math.max(0, f.alvo - f.real);
    if (q <= 0 && f.notaMin) return `${esc(f.nome)}: nota ${f.media != null ? f.media.toFixed(1).replace('.', ',') : '—'} (mínima ${String(f.notaMin).replace('.', ',')})`;
    return `Faltam <b>${f.rs ? brl(q) : num(q)}</b> em ${esc(f.nome)}`; };
  const marcas = mt => `<div class="rk-mk" aria-hidden="true">${mt.map(x => `<span class="${x.bat ? 'ok' : x.pct >= .8 ? 'qs' : ''}" title="${esc(x.nome)}"></span>`).join('')}</div>`;
  const hora = t => t ? t.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) : '';

  /* ---------- 1. Ranking ao vivo ---------- */
  function ligarRelogio() {
    if (Q.timer) return;
    Q.timer = setInterval(async () => {
      if (D.view !== 'rank' && !Q.tv) { clearInterval(Q.timer); Q.timer = null; return; }
      if (document.hidden) return;
      try { await recarregarAoVivo(); } catch (e) { }
      if (Q.tv) pintarTV(); if (D.view === 'rank' && !document.querySelector('.modal')) { const el = $('#corpo'); if (el) desenharRank(el); }
    }, 60e3);
  }
  VIEWS.rank = async el => {
    cab('Ranking ao vivo', `Quem está mais perto de bater as metas de ${esc(mesNome(D.mes))}. Conta só o que você já validou e o que o sistema já mediu. Atualiza sozinho a cada minuto.`);
    el.innerHTML = avisoRegras() + '<div class="sk" style="height:260px"></div>';
    const v = D.view, d = await painel(); await medirExtras(d); if (D.view !== v) return; Q.lidoEm = Q.lidoEm || new Date();
    desenharRank(el); ligarRelogio();
  };
  function desenharRank(el) {
    const d = Q.painelMes === D.mes ? Q.painel : null, { l, esp, du } = linhasRanking(d), com = l.filter(x => x.n), noRit = com.filter(x => x.rit[0] === 'ok').length;
    const pod = l.filter(x => x.n || Q.ordem === 'pts').slice(0, 3);
    const big = x => Q.ordem === 'pts' ? `${x.pts.toLocaleString('pt-BR')}<span style="font-size:14px;color:var(--muted);font-weight:700"> pts</span>` : pctTxt(x.geral);
    el.innerHTML = avisoRegras() + (Q.painelErro ? `<div class="alerta wa">${ic('alerta')}<span>Vendas, vagas, atendimentos e pontos não vieram do conector agora (${esc(Q.painelErro)}). O ranking usa só as metas por produto e as metas extras até ele responder.</span></div>` : '')
      + `<div class="rk-bar"><div class="seg" role="tablist" aria-label="Ordem do ranking"><button role="tab" aria-selected="${Q.ordem === 'meta'}" class="${Q.ordem === 'meta' ? 'on' : ''}" data-ord="meta">Perto da meta</button><button role="tab" aria-selected="${Q.ordem === 'pts'}" class="${Q.ordem === 'pts' ? 'on' : ''}" data-ord="pts">Pontos</button></div>
      <span class="rk-vivo" aria-live="polite"><i></i>${D.mes === B.mesBR() ? 'Ao vivo' : 'Mês ' + (D.mes < B.mesBR() ? 'encerrado' : 'futuro')} · atualizado às ${esc(hora(Q.lidoEm))}</span><span class="sp"></span>
      <button class="btn" id="rkTv">${ic('tv', 16)}Tela para a equipe</button></div>
      <div class="kpis"><div class="kpi"><span class="ic" style="background:#E3F6EC;color:#0E9F5B">${ic('raio')}</span><div><b>${noRit} de ${com.length}</b><span>no ritmo ou à frente</span></div></div>
      <div class="kpi"><span class="ic" style="background:#EEF3FF;color:#1A5CFF">${ic('alvo')}</span><div><b>${com.reduce((s, x) => s + x.bat, 0)} de ${com.reduce((s, x) => s + x.n, 0)}</b><span>metas batidas pela equipe</span></div></div>
      <div class="kpi"><span class="ic" style="background:#FFF1DA;color:#B54708">${ic('relogio')}</span><div><b>${pctTxt(esp)}</b><span>ritmo esperado hoje · ${du.n - du.pass === 1 ? 'falta 1 dia útil' : `faltam ${du.n - du.pass} dias úteis`}</span></div></div>
      <div class="kpi"><span class="ic" style="background:#F4EBFF;color:#7A5AF8">${ic('trofeu')}</span><div><b>${pod[0] ? esc(String(pod[0].p.nome || pod[0].p.email).split(' ').slice(0, 2).join(' ')) : '—'}</b><span>em 1º lugar agora</span></div></div></div>
      ${pod.length ? `<div class="rk-pod">${pod.map(x => `<div class="rk-pc p${x.pos}"><span class="rk-pos">${x.pos}º</span><span class="rk-av" style="background:${corDe(x.p.nome || x.p.email)}">${esc(ini(x.p.nome || x.p.email))}</span><b class="n">${esc(x.p.nome || x.p.email)}</b><div class="un">${esc(setorDe(x.p))}</div>
        <div class="rk-big">${big(x)}</div><div class="rk-ring"><s style="width:${Math.round(x.geral * 100)}%;background:${corPct(x.geral)}"></s></div><div class="un">${x.n ? `${x.bat} de ${x.n} metas batidas` : 'sem meta no mês'} · <span class="pill ${x.rit[0]}" style="font-size:11px">${esc(x.rit[1])}</span></div></div>`).join('')}</div>` : ''}
      <div class="rk-list"><div class="rk-l rk-h"><span>#</span><span>Pessoa</span><span class="c3">Perto da meta</span><span class="c4">Ritmo</span><span class="c5">O que falta</span><span style="text-align:right">Pontos</span></div>
      ${l.map(x => `<div class="rk-l"><span class="ps">${x.n || Q.ordem === 'pts' ? x.pos + 'º' : '—'}</span><div class="nm"><span class="av" style="background:${corDe(x.p.nome || x.p.email)}">${esc(ini(x.p.nome || x.p.email))}</span><div style="min-width:0"><b>${esc(x.p.nome || x.p.email)}</b><div class="un">${esc(x.p.matricula || '')}</div></div></div>
        <div class="c3">${x.n ? bar(x.geral, 1) + marcas(x.mt) : '<span class="un">sem meta no mês</span>'}</div><div class="c4"><span class="pill ${x.rit[0]}">${esc(x.rit[1])}</span>${x.n ? `<div class="un" style="margin-top:3px">${x.bat} de ${x.n} batidas</div>` : ''}</div>
        <div class="c5 rk-falta">${faltaTxt(x)}</div><div class="pt">${x.pts.toLocaleString('pt-BR')}<small>pontos</small></div></div>`).join('') || '<div class="vazio">Ninguém na equipe ainda. Cadastre em Contratados e acessos.</div>'}</div>
      <p class="un" style="margin:12px 0 0">"Perto da meta" é a média do quanto cada pessoa já fez de cada meta do mês (cada meta vale até 100%). O ritmo compara com os dias úteis que já passaram. Metas por produto contam só o validado; pendente não entra. As metas vêm de Metas do mês e do Painel do Dono (NEX &gt; Metas da equipe). Os pontos seguem as Regras de pagamento.</p>`;
    $$('[data-ord]', el).forEach(b => b.onclick = () => { Q.ordem = b.dataset.ord; desenharRank(el); if (Q.tv) pintarTV(); });
    $('#rkTv', el).onclick = abrirTV;
  }

  /* ---------- tela para a equipe (TV) ---------- */
  function abrirTV() {
    if ($('#rk-tv')) return; Q.tv = true;
    const dv = document.createElement('div'); dv.id = 'rk-tv'; dv.setAttribute('role', 'dialog'); dv.setAttribute('aria-modal', 'true'); dv.setAttribute('aria-label', 'Ranking da equipe'); document.body.appendChild(dv);
    const tecla = e => { if (e.key === 'Escape' && !document.fullscreenElement) fecharTV(); }; Q.tvTecla = tecla; addEventListener('keydown', tecla);
    Q.tvRel = setInterval(() => { const h = $('#rk-tv .tv-hora'); if (h) h.textContent = hora(new Date()); }, 15e3);
    pintarTV(); ligarRelogio();
  }
  function fecharTV() {
    const dv = $('#rk-tv'); if (dv) dv.remove(); Q.tv = false; clearInterval(Q.tvRel); if (Q.tvTecla) removeEventListener('keydown', Q.tvTecla);
    if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen().catch(() => { });
  }
  function pintarTV() {
    const dv = $('#rk-tv'); if (!dv) return; const d = Q.painelMes === D.mes ? Q.painel : null, { l, esp, du } = linhasRanking(d);
    const vis = l.filter(x => x.n || Q.ordem === 'pts'), pod = vis.slice(0, 3), resto = vis.slice(3, 15), ordemPod = pod.length === 3 ? [pod[1], pod[0], pod[2]] : pod;
    const val = x => Q.ordem === 'pts' ? x.pts.toLocaleString('pt-BR') + '<span style="font-size:20px;color:#9FB1DA"> pts</span>' : pctTxt(x.geral);
    const md = ['', '1º LUGAR', '2º LUGAR', '3º LUGAR'];
    dv.innerHTML = `<div class="tv-top"><img src="nex-marca.webp" alt="NEX" style="height:40px;width:auto"><div><h1>Ranking da equipe</h1><p>${esc(mesNome(D.mes))} · ${Q.ordem === 'pts' ? 'pontos do mês' : 'quem está mais perto de bater as metas'}</p></div>
      <div class="tv-r"><div style="text-align:right"><div class="tv-hora">${esc(hora(new Date()))}</div><div style="color:#9FB1DA;font-size:13px">atualizado às ${esc(hora(Q.lidoEm))}</div></div>
      <button class="tv-b" id="tvOrd" title="Trocar entre meta e pontos" aria-label="Trocar entre meta e pontos">${ic(Q.ordem === 'pts' ? 'alvo' : 'trofeu')}</button><button class="tv-b" id="tvFull" title="Tela cheia" aria-label="Tela cheia">${ic('cheia')}</button><button class="tv-b" id="tvX" title="Fechar" aria-label="Fechar">${ic('x')}</button></div></div>
      ${pod.length ? `<div class="tv-pod">${ordemPod.map(x => `<div class="tv-pc p${x.pos}"><div class="md">${md[x.pos] || x.pos + 'º'}</div><div class="tv-av" style="background:${corDe(x.p.nome || x.p.email)}">${esc(ini(x.p.nome || x.p.email))}</div><b class="n">${esc(String(x.p.nome || x.p.email).split(' ').slice(0, 2).join(' '))}</b>
        <div class="tv-pct">${val(x)}</div><div class="tv-bar"><s style="width:${Math.round(x.geral * 100)}%;background:${corPct(x.geral)}"></s></div><div class="tv-s">${x.n ? `${x.bat} de ${x.n} metas batidas` : 'sem meta no mês'}</div></div>`).join('')}</div>` : '<div style="font-size:22px;color:#9FB1DA;margin:40px 0">Ninguém com meta neste mês ainda.</div>'}
      ${resto.length ? `<div class="tv-ls">${resto.map(x => `<div class="tv-li"><span class="ps">${x.pos}º</span><b>${esc(String(x.p.nome || x.p.email).split(' ').slice(0, 2).join(' '))}</b><div class="c3"><div class="tv-bar" style="margin:0"><s style="width:${Math.round(x.geral * 100)}%;background:${corPct(x.geral)}"></s></div></div><span class="c4"><span class="tv-pill ${x.rit[0]}">${esc(x.rit[1])}</span></span><span class="r">${val(x)}<small>${x.bat} de ${x.n} batidas</small></span></div>`).join('')}</div>` : ''}
      <div class="tv-ft"><span>Ritmo esperado hoje: ${pctTxt(esp)}</span><span>${du.n - du.pass === 1 ? 'Falta 1 dia útil' : `Faltam ${du.n - du.pass} dias úteis`} no mês</span><span>Conta só o que já foi validado</span></div>`;
    $('#tvX', dv).onclick = fecharTV;
    $('#tvOrd', dv).onclick = () => { Q.ordem = Q.ordem === 'pts' ? 'meta' : 'pts'; pintarTV(); const el = $('#corpo'); if (D.view === 'rank' && el) desenharRank(el); };
    $('#tvFull', dv).onclick = () => { const f = document.fullscreenElement; if (f) { document.exitFullscreen().catch(() => { }); return; } (dv.requestFullscreen ? dv.requestFullscreen() : Promise.reject()).catch(() => toast('Use F11 para tela cheia neste navegador.')); };
  }
  // nex-dono.html?tv=1 abre direto na tela da equipe depois de entrar
  // se a tela já foi desenhada antes deste arquivo carregar (entrada já guardada no navegador), desenha de novo para o menu novo aparecer
  const jaPintou = !!document.querySelector('#root .app');
  const tvDireto = () => { D.view = 'rank'; painel().then(d => medirExtras(d)).then(() => { Q.lidoEm = new Date(); abrirTV(); }); };
  if (/[?&]tv=1\b/.test(location.search)) {
    if (jaPintou) { tvDireto(); pintar(); }
    else { const _p = pintar; let feito = false; pintar = function () { if (!feito) { feito = true; tvDireto(); } return _p.apply(this, arguments); }; }
  } else if (jaPintou) pintar();

  /* ---------- 2. Desempenho por pessoa ---------- */
  const mesIni = m => m + '-01T03:00:00.000Z', mesFim = m => { const [a, b] = m.split('-').map(Number), x = new Date(Date.UTC(a, b, 1, 3)); return x.toISOString(); };
  async function lerOps(forcar) {
    if (!forcar && Q.opsMes === D.mes && Q.ops.sup) return Q.ops;
    const um = async (nome) => { try { const s = await FB.db.collection(nome).get(); Q.opsErro[nome] = null; return s.docs.map(x => ({ id: x.id, ...x.data() })); } catch (e) { Q.opsErro[nome] = e.code || e.message || 'erro'; return null; } };
    const [sup, wa, nps, ten] = await Promise.all([um('suporte'), um('wa_conversas'), um('nps'), D.tenants ? Promise.resolve(D.tenants) : um('tenants')]);
    Q.ops = { sup, wa, nps, ten: ten ? ten.filter(t => !t.robo) : null }; Q.opsMes = D.mes; return Q.ops;
  }
  function desempenhoDe(p, d, ops, rk) {
    const e = low(p.email), I = mesIni(D.mes), F = mesFim(D.mes), no = s => !!s && String(s) >= I && String(s) < F, eqp = eqDe(d, p.email) || null;
    const r = B.resumo(D.lanc.filter(l => low(l.email) === e), D.mes, fechado());
    const o = { vendas: eqp ? +eqp.vendas || 0 : null, vagas: eqp ? +eqp.vagas || 0 : null, atendMeta: eqp ? +eqp.atend || 0 : null, validados: r.validados, pendentes: r.pendentes, valorVal: r.valorValidado, recusados: r.recusados + r.descontados };
    // atendimentos resolvidos: suporte concluído pela pessoa + conversas do WhatsApp finalizadas por ela
    o.supConc = ops.sup ? ops.sup.filter(x => low(x.concluidoPor) === e && no(x.concluidoEm)).length : null;
    o.waFim = ops.wa ? ops.wa.filter(c => (c.coluna || 'ia') === 'fim' && c.resp && low(c.resp.email) === e && no(c.finalizadoEm || c.atualizadoEm)).length : null;
    o.resolvidos = o.supConc == null && o.waFim == null ? null : (o.supConc || 0) + (o.waFim || 0);
    // tempo de resposta (chat de suporte): do cliente escrever até a pessoa responder, mesma conta do Painel
    o.tempos = []; (ops.sup || []).forEach(x => { let t0 = null; (x.msgs || []).forEach(m => { if (m.de === 'rh') { if (!t0) t0 = m.em; } else if (m.de === 'dono' && t0) { if (low(m.porEmail) === e && no(m.em)) { const v = (new Date(m.em) - new Date(t0)) / 6e4; if (v >= 0 && isFinite(v)) o.tempos.push(v); } t0 = null; } }); });
    o.tm = ops.sup ? (o.tempos.length ? o.tempos.reduce((s, v) => s + v, 0) / o.tempos.length : null) : undefined;
    // nota dos clientes (1 a 5): avaliação do suporte e pesquisa do WhatsApp
    o.notas = [...(ops.sup || []).filter(x => x.avaliacao && +x.avaliacao.nota && no(x.avaliacao.em) && [x.concluidoPor, x.atendenteEmail].map(low).includes(e)).map(x => ({ n: +x.avaliacao.nota, em: x.avaliacao.em, c: x.avaliacao.comentario || '', de: 'Suporte' })),
      ...(ops.wa || []).filter(c => c.pesquisa && +c.pesquisa.nota && no(c.pesquisa.respondidaEm) && [c.pesquisa.por, c.resp && c.resp.email].map(low).includes(e)).map(c => ({ n: +c.pesquisa.nota, em: c.pesquisa.respondidaEm, c: '', de: 'WhatsApp' }))].filter(x => x.n > 0 && x.n <= 5);
    o.nota = o.notas.length ? o.notas.reduce((s, x) => s + x.n, 0) / o.notas.length : (ops.sup || ops.wa ? null : undefined);
    // NPS das empresas que a pessoa vendeu (lançamentos validados do NEXUM RH ligados à empresa pelo CNPJ ou pelo nome)
    o.npsN = 0; o.nps = null;
    if (ops.nps && ops.ten) {
      const dg = s => String(s || '').replace(/\D/g, ''), tids = new Set();
      D.lanc.filter(l => low(l.email) === e && l.status === 'validado' && ['nexumrh', 'recrutamento', 'solution_rh'].includes(l.sistema)).forEach(l => { const d1 = dg(l.doc), nm = low(String(l.cliente || '').trim()); const t = ops.ten.find(t => (d1 && dg(t.cnpj) === d1) || (nm && low(String(t.nome || '').trim()) === nm)); if (t) tids.add(t.id); });
      const ult = {}; ops.nps.filter(x => tids.has(x.tid) && x.nota != null).forEach(x => { if (!ult[x.tid] || String(x.trimestre) > String(ult[x.tid].trimestre)) ult[x.tid] = x; });
      const ns = Object.values(ult).map(x => +x.nota); o.npsN = ns.length; o.empresas = tids.size;
      if (ns.length) o.nps = Math.round((ns.filter(n => n >= 9).length - ns.filter(n => n <= 6).length) / ns.length * 100);
    }
    // presença no ponto do NEX
    const c = cadDe(p.email) || {}, tol = +(D.cfg.tolerancia != null ? D.cfg.tolerancia : 10), dias = c.dias || [1, 2, 3, 4, 5], hoje = B.hojeBR();
    const bs = D.ponto.filter(b => low(b.email) === e && String(b.dia || '').slice(0, 7) === D.mes), ents = {};
    bs.filter(b => b.tipo === 'entrada').forEach(b => { if (!ents[b.dia]) ents[b.dia] = b; });
    o.diasPonto = Object.keys(ents).length; o.atrasos = c.horaEntrada ? Object.values(ents).filter(b => B.minutos(B.horaDe(b.em)) - B.minutos(c.horaEntrada) > tol).length : 0;
    // conta os dias sem entrada só a partir da 1ª batida do mês (antes disso a pessoa podia ainda não usar o ponto do NEX)
    const prim = Object.keys(ents).sort()[0] || '9999', ini0 = c.inicio || c.inicioTeste || '', desde = ini0 > prim ? ini0 : prim;
    const [a0, m0] = D.mes.split('-').map(Number), tot = new Date(a0, m0, 0).getDate(); let prev = 0, faltas = 0;
    for (let k = 1; k <= tot; k++) { const iso = D.mes + '-' + String(k).padStart(2, '0'); if (iso >= hoje || (desde && iso < desde)) continue; if (!dias.includes(new Date(iso + 'T12:00:00').getDay())) continue; prev++; if (!ents[iso] && !D.just.some(j => low(j.email) === e && j.dia === iso && j.status === 'aceita')) faltas++; }
    o.diasPrev = prev; o.faltas = faltas; o.usaPonto = bs.length > 0 || D.rostos.some(x => low(x.email) === e);
    // metas e ranking
    const lk = rk.find(x => low(x.p.email) === e); o.metas = lk ? lk.mt : []; o.geral = lk ? lk.geral : 0; o.bat = lk ? lk.bat : 0; o.pts = lk ? lk.pts : 0; o.rit = lk ? lk.rit : ['mu', '']; o.lanc = D.lanc.filter(l => low(l.email) === e && l.mes === D.mes).slice(0, 6);
    return o;
  }
  const minTxt = n => n == null ? '—' : n < 1 ? 'menos de 1 min' : n < 60 ? Math.round(n) + ' min' : `${Math.floor(n / 60)} h ${String(Math.round(n % 60)).padStart(2, '0')}`;
  const notaTxt = (v, n) => v == null ? '—' : `${v.toFixed(1).replace('.', ',')}${n != null ? ` <span class="un">(${n})</span>` : ''}`;
  const media = (l, k) => { const v = l.map(x => x[k]).filter(x => x != null && isFinite(x)); return v.length ? v.reduce((s, x) => s + x, 0) / v.length : null; };

  VIEWS.desemp = async el => {
    cab('Desempenho por pessoa', `${esc(mesNome(D.mes))}: vendas, validados, atendimentos resolvidos, tempo de resposta, nota dos clientes, presença e metas de cada contratado num lugar só. Toque numa pessoa para ver a ficha.`);
    el.innerHTML = avisoRegras() + '<div class="sk" style="height:300px"></div>';
    const v = D.view, [d, ops] = await Promise.all([painel(), lerOps()]); await medirExtras(d); if (D.view !== v) return;
    const { l: rk } = linhasRanking(d), lin = rk.map(x => ({ p: x.p, o: desempenhoDe(x.p, d, ops, rk) })).sort((a, b) => String(a.p.nome || a.p.email).localeCompare(String(b.p.nome || b.p.email)));
    Q.lin = lin; Q.dOps = { d, ops };
    const os = lin.map(x => x.o), soma = k => os.reduce((s, o) => s + (+o[k] || 0), 0), todosT = os.flatMap(o => o.tempos), todasN = os.flatMap(o => o.notas);
    const falt = [Q.painelErro ? `vendas, vagas e pontos (conector: ${esc(Q.painelErro)})` : '', ops.sup ? '' : 'suporte', ops.wa ? '' : 'WhatsApp do CRM', ops.nps ? '' : 'NPS'].filter(Boolean);
    el.innerHTML = avisoRegras() + (falt.length ? `<div class="alerta wa">${ic('alerta')}<span>Não consegui ler agora: ${falt.join(', ')}. Essas colunas aparecem como "—". Toque em Atualizar para tentar de novo.</span></div>` : '')
      + `<div class="dp-k"><div class="kpi"><span class="ic" style="background:#E3F6EC;color:#0E9F5B">${ic('grafico')}</span><div><b>${Q.painelErro ? '—' : soma('vendas')}</b><span>vendas de planos no mês</span></div></div>
      <div class="kpi"><span class="ic" style="background:#EEF3FF;color:#1A5CFF">${ic('escudo')}</span><div><b>${soma('validados')}</b><span>lançamentos validados no NEX</span></div></div>
      <div class="kpi"><span class="ic" style="background:#E0F2FE;color:#0B7BB5">${ic('chat')}</span><div><b>${ops.sup || ops.wa ? soma('resolvidos') : '—'}</b><span>atendimentos resolvidos</span></div></div>
      <div class="kpi"><span class="ic" style="background:#FFF1DA;color:#B54708">${ic('relogio')}</span><div><b>${ops.sup ? minTxt(todosT.length ? todosT.reduce((s, x) => s + x, 0) / todosT.length : null) : '—'}</b><span>tempo médio de resposta no suporte</span></div></div>
      <div class="kpi"><span class="ic" style="background:#FEF3C7;color:#D97706">${ic('estrela')}</span><div><b>${todasN.length ? (todasN.reduce((s, x) => s + x.n, 0) / todasN.length).toFixed(1).replace('.', ',') : '—'}</b><span>nota dos clientes (${todasN.length} avaliações)</span></div></div></div>
      <section class="card"><h2>${ic('grupo')}Cada contratado em ${esc(mesNome(D.mes))}</h2><p class="h">Toque numa linha para abrir a ficha com o detalhe e a comparação com a média da equipe.</p>
      <div class="tw"><table class="dp-tab"><thead><tr><th>Pessoa</th><th class="n">Vendas</th><th class="n">Vagas</th><th class="n" title="Lançamentos validados no NEX">Validados</th><th class="n" title="Atendimentos resolvidos no suporte e no WhatsApp">Resolvidos</th><th class="n" title="Tempo médio de resposta no suporte">Resposta</th><th class="n" title="Nota dos clientes, de 1 a 5">Nota</th><th class="n">Presença</th><th style="min-width:150px">Metas</th></tr></thead><tbody>
      ${lin.map((x, i) => { const o = x.o; return `<tr class="dp-row" data-dp="${i}" tabindex="0" aria-label="Abrir a ficha de ${esc(x.p.nome || x.p.email)}"><td><div style="display:flex;gap:10px;align-items:center"><span class="av" style="background:${corDe(x.p.nome || x.p.email)}">${esc(ini(x.p.nome || x.p.email))}</span><div><span class="dp-n">${esc(x.p.nome || x.p.email)}</span><span class="dp-s">${esc(setorDe(x.p))}</span></div></div></td>
        <td class="n">${o.vendas == null ? '—' : o.vendas}</td><td class="n">${o.vagas == null ? '—' : o.vagas}</td><td class="n"><b>${o.validados}</b>${o.pendentes ? `<span class="dp-s">+${o.pendentes} pendente(s)</span>` : ''}</td>
        <td class="n">${o.resolvidos == null ? '—' : o.resolvidos}</td><td class="n"${o.tm != null && o.tm > 60 ? ' style="color:var(--bad);font-weight:700"' : ''}>${o.tm === undefined ? '—' : minTxt(o.tm)}</td><td class="n">${o.nota === undefined ? '—' : notaTxt(o.nota, o.notas.length || null)}</td>
        <td class="n">${o.usaPonto || o.diasPonto ? `${o.diasPonto} dia(s)${o.atrasos ? `<span class="dp-s" style="color:var(--warn)">${o.atrasos} atraso(s)</span>` : ''}${o.faltas ? `<span class="dp-s" style="color:var(--bad)">${o.faltas} sem entrada</span>` : ''}` : '<span class="un">não usa o ponto</span>'}</td>
        <td>${o.metas.length ? bar(o.geral, 1) + `<div class="un">${o.bat} de ${o.metas.length} batidas</div>` : '<span class="un">sem meta</span>'}</td></tr>`; }).join('') || '<tr><td colspan="9" class="vazio">Ninguém na equipe ainda.</td></tr>'}
      ${lin.length > 1 ? `<tr class="dp-med"><td>Média da equipe</td><td class="n">${Q.painelErro ? '—' : num(media(os, 'vendas'))}</td><td class="n">${Q.painelErro ? '—' : num(media(os, 'vagas'))}</td><td class="n">${num(media(os, 'validados'))}</td><td class="n">${ops.sup || ops.wa ? num(media(os, 'resolvidos')) : '—'}</td><td class="n">${ops.sup ? minTxt(media(os, 'tm')) : '—'}</td><td class="n">${notaTxt(media(os, 'nota'))}</td><td class="n">${num(media(os, 'diasPonto'))} dia(s)</td><td>${bar(media(os.filter(o => o.metas.length), 'geral') || 0, 1)}</td></tr>` : ''}</tbody></table></div>
      <p class="dp-nt">Vendas e vagas vêm do conector (as mesmas das metas do Painel). Atendimentos resolvidos = chamados do suporte concluídos pela pessoa + conversas do WhatsApp do CRM finalizadas por ela. Tempo de resposta: do cliente escrever no chat de suporte até a pessoa responder (o WhatsApp não guarda esse tempo por pessoa). Nota dos clientes: avaliações de 1 a 5 do suporte e do WhatsApp. Presença: dias com entrada no ponto do NEX.</p></section>`;
    const abrir = i => fichaDesempenho(lin[+i], os);
    $$('[data-dp]', el).forEach(r => { r.onclick = () => abrir(r.dataset.dp); r.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); abrir(r.dataset.dp); } }; });
  };
  function fichaDesempenho(x, os) {
    if (!x) return; const o = x.o, p = x.p, c = cadDe(p.email) || {}, ops = Q.dOps.ops;
    const cmp = (v, m, maior, fmt) => { if (v == null || m == null || !isFinite(v) || !isFinite(m) || os.length < 2) return ''; const dlt = v - m; if (Math.abs(dlt) < 1e-9) return '<small>igual à média da equipe</small>'; const bom = maior ? dlt > 0 : dlt < 0; return `<small class="${bom ? 'up' : 'dn'}">${dlt > 0 ? 'acima' : 'abaixo'} da média (${fmt(m)})</small>`; };
    const cartao = (icn, rot, val, sub) => `<div class="dp-c"><span>${ic(icn, 14)}${rot}</span><b>${val}</b>${sub || ''}</div>`;
    const nf = v => num(v), mf = v => minTxt(v), ntf = v => v.toFixed(1).replace('.', ',');
    const corpo = `<div style="display:flex;gap:12px;align-items:center;margin-bottom:14px"><span class="av" style="width:48px;height:48px;font-size:16px;background:${corDe(p.nome || p.email)}">${esc(ini(p.nome || p.email))}</span><div style="flex:1;min-width:0"><b style="font-size:16px">${esc(p.nome || p.email)}</b><div class="un">${esc(p.matricula || '')} · ${esc(setorDe(p) || 'sem setor')}${c.situacao === 'teste' ? ' · em teste' : ''}</div></div>${o.metas.length ? `<span class="pill ${o.rit[0]}">${esc(o.rit[1])}</span>` : ''}</div>
      <div class="dp-sec">Vendas e resultados</div><div class="dp-grid">
      ${cartao('grafico', 'Vendas de planos', o.vendas == null ? '—' : o.vendas, cmp(o.vendas, media(os, 'vendas'), true, nf))}${cartao('caixa', 'Vagas preenchidas', o.vagas == null ? '—' : o.vagas, cmp(o.vagas, media(os, 'vagas'), true, nf))}
      ${cartao('escudo', 'Validados no NEX', o.validados, `<small>${brl(o.valorVal)}${o.pendentes ? ` · ${o.pendentes} aguardando` : ''}${o.recusados ? ` · ${o.recusados} recusado(s) ou descontado(s)` : ''}</small>`)}${cartao('trofeu', 'Pontos do ranking', o.pts.toLocaleString('pt-BR'), '')}</div>
      <div class="dp-sec">Atendimento</div><div class="dp-grid">
      ${cartao('chat', 'Resolvidos', o.resolvidos == null ? '—' : o.resolvidos, o.resolvidos == null ? '' : `<small>${o.supConc || 0} no suporte · ${o.waFim || 0} no WhatsApp</small>` + cmp(o.resolvidos, media(os, 'resolvidos'), true, nf))}
      ${cartao('relogio', 'Tempo de resposta', o.tm === undefined ? '—' : minTxt(o.tm), o.tempos.length ? `<small>média de ${o.tempos.length} resposta(s) no suporte</small>` + cmp(o.tm, media(os, 'tm'), false, mf) : '<small>sem respostas no suporte no mês</small>')}
      ${cartao('estrela', 'Nota dos clientes', o.nota == null ? '—' : ntf(o.nota), o.notas.length ? `<small>${o.notas.length} avaliação(ões) de 1 a 5</small>` + cmp(o.nota, media(os, 'nota'), true, ntf) : '<small>nenhuma avaliação no mês</small>')}
      ${cartao('rosto', 'NPS das empresas que vendeu', o.nps == null ? '—' : o.nps, o.npsN ? `<small>${o.npsN} empresa(s) responderam</small>` : `<small>${ops.nps ? (o.empresas ? 'as empresas ainda não responderam' : 'nenhuma empresa do NEXUM RH ligada às vendas') : 'NPS indisponível agora'}</small>`)}
      ${o.atendMeta != null ? cartao('lista', 'Atendimentos (meta)', o.atendMeta, '<small>conversas atendidas, conta do conector</small>') : ''}</div>
      <div class="dp-sec">Presença no ponto do NEX</div><div class="dp-grid">
      ${cartao('relogio', 'Dias com entrada', o.diasPonto, o.diasPrev ? `<small>de ${o.diasPrev} dia(s) combinados, contando da 1ª batida do mês até ontem</small>` : '')}${cartao('alerta', 'Atrasos', o.atrasos, c.horaEntrada ? `<small>entrada combinada ${esc(c.horaEntrada)}</small>` : '<small>sem horário na ficha</small>')}${cartao('x', 'Dias sem entrada', o.faltas, '<small>desde a 1ª batida do mês, sem justificativa aceita</small>')}</div>
      <div class="dp-sec">Metas do mês</div>${o.metas.length ? `<div>${o.metas.map(m => `<div class="dp-mt"><div><b>${esc(m.nome)}</b>${m.pend ? `<div class="un">${m.pend} aguardando validação</div>` : ''}${m.notaMin ? `<div class="un">nota mínima ${String(m.notaMin).replace('.', ',')}${m.media != null ? ', atual ' + ntf(m.media) : ''}</div>` : ''}</div><div class="un" style="text-align:right"><b style="color:var(--navy)">${m.rs ? brl(m.real) : num(m.real)}</b> de ${m.rs ? brl(m.alvo) : num(m.alvo)}</div><div>${bar(m.real, m.alvo)}</div></div>`).join('')}</div>` : '<div class="un">Sem meta neste mês. Defina em Metas do mês.</div>'}
      ${o.notas.length ? `<div class="dp-sec">Últimas avaliações</div>${o.notas.slice().sort((a, b) => String(b.em).localeCompare(String(a.em))).slice(0, 4).map(n => `<div class="dp-mt" style="grid-template-columns:70px 90px minmax(0,1fr)"><b style="color:#D97706">${n.n} de 5</b><span class="un">${esc(n.de)}</span><span class="un">${esc(quando(n.em))}${n.c ? ' · ' + esc(String(n.c).slice(0, 140)) : ''}</span></div>`).join('')}` : ''}
      ${o.lanc.length ? `<div class="dp-sec">Lançamentos do mês</div>${o.lanc.map(l => `<div class="dp-mt" style="grid-template-columns:minmax(0,1fr) auto"><span><b>${esc(l.produtoNome || '')}</b> <span class="un">· ${esc(l.cliente || '')}</span></span>${pill(B.situacao(l, fechado()))}</div>`).join('')}` : ''}
      <p class="dp-nt">Só leitura: nada aqui muda o que a pessoa recebe. ${o.tm === undefined ? 'O suporte não pôde ser lido agora. ' : ''}O NPS conta a última nota de cada empresa do NEXUM RH que a pessoa vendeu (pelo CNPJ ou pelo nome do lançamento validado).</p>`;
    janela(`Desempenho de ${p.nome || p.email}`, corpo, '<button class="btn sec" data-x>Fechar</button>', null, null, true);
    try { const mh = [...document.querySelectorAll('.modal')].pop().querySelector('.mh'), ix = mh.querySelector('.nxd-ic'); if (ix) ix.innerHTML = ic('grafico', 21);
      const tt = mh.querySelector('.nxd-tt'); if (tt && !tt.querySelector('.nxd-sub')) tt.insertAdjacentHTML('beforeend', `<p class="nxd-sub">${esc(mesNome(D.mes))}, comparado com a média da equipe. Só leitura.</p>`); } catch (e) { }
  }

  // Atualizar (no topo) lê tudo de novo, o conector também
  const _rec = recarregar;
  recarregar = async function () { Q.painelEm = 0; Q.opsMes = ''; Q.extras = {}; Q.lidoEm = new Date(); return _rec.apply(this, arguments); };

  window.NEXD_RANK = { linhasRanking, desempenhoDe, abrirTV, fecharTV, recarregarAoVivo };
})();
