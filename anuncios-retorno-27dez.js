/* =====================================================================
   Painel do Dono > VENDAS E DIVULGAÇÃO > Anúncios e retorno (27/12/2026, pedido da Wevellen)
   Só para a proprietária. Ela lança quanto gastou em cada canal (Instagram,
   Facebook, Google, TikTok...) e a tela cruza com:
   - os leads (coleção leads) que chegaram por esse canal;
   - as empresas que se cadastraram (tenants e clientes do NEXUM PAY de outros
     sistemas) e as que viraram clientes (primeiro pagamento no período);
   - a receita dessas empresas no período.
   Mostra custo por lead, custo por cliente novo e retorno de cada canal.
   De onde vem o canal:
   - lead: campo canal (escolhido aqui), ou "Veio por: ..." que o site põe no
     resumo (canal-27dez.js do nexum-vendas lê o utm e o clique do anúncio),
     ou indicação;
   - empresa: o que você escolher aqui (nexConfig/finDono.canaisEmp), o canal
     gravado no cadastro pelo site (tenants.canal), contador parceiro,
     indicação ou o lead com o mesmo WhatsApp.
   Os gastos são despesas da categoria Anúncios do Lucro do mês (mesmo lugar,
   nexConfig/finDono): lançar aqui conta no lucro e vice-versa. Nada a colar.
   Depende de lucro-mes-27dez.js (window.NXFIN27).
   Voltar: tirar a linha <script src="anuncios-retorno-27dez.js"> do index.html.
   ===================================================================== */
(function () {
  'use strict';
  if (typeof NAV === 'undefined' || typeof go !== 'function' || typeof A === 'undefined' || !window.NXFIN27 || window.__an27) return;
  window.__an27 = 1;
  const W = window, D = document, NF = W.NXFIN27, SV = NF.svg;
  const E = s => (typeof esc === 'function' ? esc(s) : String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])));
  const R = v => (+v || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  const r2 = v => Math.round((+v || 0) * 100) / 100;
  const dono = () => A.papel === 'dono';
  const eng = e => { try { self.__eng && __eng(e); } catch (x) { } };
  const IP = {
    an: '<path d="M3 11v2a1 1 0 0 0 1 1h2l5 4V6L6 10H4a1 1 0 0 0-1 1z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/>',
    mais: '<path d="M12 5v14M5 12h14"/>', atual: '<path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/>', link: '<path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1 1"/><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1-1"/>',
    alvo: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>', pessoa: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    predio: '<rect x="4" y="3" width="16" height="18" rx="1.5"/><path d="M9 7h2M13 7h2M9 11h2M13 11h2M9 15h2M13 15h2"/>', moeda: '<circle cx="12" cy="12" r="9"/><path d="M15 9.5c-.6-1-1.7-1.5-3-1.5-1.7 0-3 .9-3 2.2 0 3 6 1.6 6 4.6 0 1.3-1.3 2.2-3 2.2-1.4 0-2.6-.6-3.1-1.6M12 6v2M12 16v2"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>', copiar: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/>'
  };
  /* canais pagos (os mesmos do Lucro do mês) e os que não têm gasto */
  const CANAIS = NF.CANAIS.concat([['busca', 'Busca no Google (sem anúncio)'], ['site', 'Site, acesso direto'], ['indicacao', 'Indicação'], ['contador', 'Contador parceiro'], ['whatsapp', 'WhatsApp, sem anúncio'], ['outros', 'Outro (sem gasto)'], ['sem', 'Sem canal']]);
  const CN = Object.fromEntries(CANAIS), PAGOS = new Set(NF.CANAIS.map(c => c[0]));
  const deTexto = t => { t = String(t || '').toLowerCase(); if (/outro site|link de/.test(t)) return 'outros';
    if (/insta/.test(t)) return 'instagram'; if (/face|\bfb\b|meta/.test(t)) return 'facebook'; if (/tik ?tok/.test(t)) return 'tiktok'; if (/you ?tube/.test(t)) return 'youtube'; if (/linked/.test(t)) return 'linkedin';
    if (/busca|org[aâ]nic|bing/.test(t)) return 'busca'; if (/google|adwords|gads/.test(t)) return 'google'; if (/indica/.test(t)) return 'indicacao'; if (/contador|revend/.test(t)) return 'contador'; if (/whats/.test(t)) return 'whatsapp';
    if (/direto|site/.test(t)) return 'site'; if (/an[uú]ncio|pago|outro/.test(t)) return 'outro'; return ''; };
  const norm = c => CN[c] ? c : (deTexto(c) || 'outros');
  const tel8 = v => String(v || '').replace(/\D/g, '').slice(-8);

  /* ---------- menu ---------- */
  try { ICO.anunc = IP.an; } catch (e) { }
  try { if (!NAV.some(n => n[0] === 'anunc')) NAV.push(['anunc', 'Anúncios e retorno']); } catch (e) { }
  try { const g = MENU_GRUPOS.find(x => x[0] === 'VENDAS E DIVULGAÇÃO'); if (g && !g[1].includes('anunc')) { const i = g[1].indexOf('leads'); g[1].splice(i > -1 ? i + 1 : g[1].length, 0, 'anunc'); } } catch (e) { }
  setTimeout(() => { try { if (A.user && D.getElementById('view') && dono() && !D.querySelector('.side .nav button[data-v="anunc"]')) renderApp(); } catch (e) { eng(e); } }, 0);
  { const _go = go; go = function (v, manter) {
      if (v !== 'anunc') return _go.apply(this, arguments);
      if (!dono()) { toast('Esta tela é só da proprietária da plataforma.', true); return _go.call(this, 'geral'); }
      if (manter && A.view === 'anunc' && D.querySelector('#view .fn27[data-t="anunc"]')) return;
      A.view = 'anunc'; try { $('#side').classList.remove('open'); } catch (e) { }
      $$('.side .nav button[data-v]').forEach(b => b.classList.toggle('on', b.dataset.v === 'anunc')); $('#t-view').textContent = 'Anúncios e retorno';
      try { $('.content').scrollTop = 0; } catch (e) { }
      tela($('#view'));
    }; }

  /* ---------- dados ---------- */
  const X = { leads: null, tenants: null, em: 0, erros: {} };
  async function ler(forcar) {
    const p = [NF.lerDoc(forcar), NF.lerFontes(forcar)];
    if (forcar || !X.leads || Date.now() - X.em > 5 * 60e3) p.push((async () => {
      const [l, t] = await Promise.all([
        FB.db.collection('leads').get().then(s => s.docs.map(d => ({ id: d.id, ...d.data() }))).catch(e => { X.erros.leads = e.code || e.message; return null; }),
        FB.db.collection('tenants').get().then(s => s.docs.map(d => ({ id: d.id, ...d.data() })).filter(x => !x.robo)).catch(e => { X.erros.tenants = e.code || e.message; return null; })]);
      if (l) { X.leads = l; delete X.erros.leads; } else X.leads = X.leads || [];
      if (t) { X.tenants = t; delete X.erros.tenants; } else X.tenants = X.tenants || (A.tenants || []);
      X.em = Date.now(); })());
    await Promise.all(p);
  }
  const diaLead = l => NF.dataBR(l.em || l.criadoEm || '');
  function canalLead(l) {
    if (l.canal) return norm(l.canal);
    const m = /Veio por:\s*([^·|\n]+)/i.exec(String(l.resumo || '')); if (m) { const c = deTexto(m[1].split('(')[0]); if (c) return c; }
    if (l.indicadoPor || /indica|equipe-nex/i.test(String(l.origem || ''))) return 'indicacao';
    return 'sem';
  }
  /* empresas: as do NEXUM RH e as do NEXUM PAY de outros sistemas (NexumCell, DATACON, avulso) */
  function empresas() {
    const doc = NF.doc() || {}, man = doc.canaisEmp || {}, porTel = {};
    (X.leads || []).forEach(l => { const k = tel8(l.whatsapp); if (k.length === 8) { const c = canalLead(l); if (c !== 'sem' && !porTel[k]) porTel[k] = c; } });
    const out = [];
    (X.tenants || []).forEach(t => {
      const k = 't:' + t.id, cad = t.canal ? norm(typeof t.canal === 'object' ? (t.canal.c || t.canal.fonte || '') : t.canal) : '';
      const c = man[k] ? norm(man[k]) : cad || (t.revenda ? 'contador' : '') || (t.indicadoPor ? 'indicacao' : '') || porTel[tel8(t.telefone)] || 'sem';
      out.push({ k, nome: t.nome || t.id, sistema: 'NEXUM RH', dia: NF.dataBR(t.criadoEm), tel: t.telefone || '', c, manual: !!man[k], camp: t.canal && typeof t.canal === 'object' ? (t.canal.camp || '') : '' });
    });
    const fo = NF.fontes() || {}, sis = { NEXUMCELL: 'NexumCell', DATACON: 'DATACON', AVULSO: 'Avulso' };
    (fo.clientesPay || []).forEach(p => { if (p.origem === 'NEXUM_RH') return; const k = 'p:' + p.id;
      out.push({ k, nome: p.nome || p.id, sistema: sis[p.origem] || p.origem || 'NEXUM PAY', dia: NF.dataBR(p.criadoEm), tel: p.telefone || '', c: man[k] ? norm(man[k]) : porTel[tel8(p.telefone)] || 'sem', manual: !!man[k] }); });
    return out;
  }
  /* empresa de cada recebimento: o NEXUM RH pela empresa (tid), os outros pela matrícula do NEXUM PAY */
  function chaveRec(r) { if (r.tid) return 't:' + r.tid; if (r.pay) return 'p:' + r.pay; return ''; }
  function calcular(ini, fim) {
    const dentro = d => d && d.slice(0, 7) >= ini && d.slice(0, 7) <= fim;
    const meses = []; for (let m = ini; m <= fim; m = NF.addMes(m, 1)) meses.push(m);
    const gastos = meses.flatMap(m => NF.despesasMes(m).filter(d => d.cat === 'anuncios').map(d => ({ ...d, mesConta: m })));
    const emp = empresas(), porK = Object.fromEntries(emp.map(e => [e.k, e]));
    const rec = NF.recebimentos().filter(r => !r.fora), prim = {};
    rec.forEach(r => { const k = chaveRec(r); if (k && (!prim[k] || r.dia < prim[k])) prim[k] = r.dia; });
    const L = {}, linha = c => L[c] = L[c] || { c, gasto: 0, leads: 0, emp: 0, cli: 0, receita: 0, nomesCli: [] };
    gastos.forEach(g => { linha(norm(g.canal || 'outro')).gasto += g.valor; });
    (X.leads || []).forEach(l => { if (dentro(diaLead(l))) linha(canalLead(l)).leads++; });
    emp.forEach(e => { if (dentro(e.dia)) linha(e.c).emp++; if (dentro(prim[e.k])) { const x = linha(e.c); x.cli++; x.nomesCli.push(e.nome); } });
    rec.forEach(r => { if (!dentro(r.dia)) return; const e = porK[chaveRec(r)]; linha(e ? e.c : 'sem').receita += r.valor; });
    const lin = Object.values(L).map(x => ({ ...x, gasto: r2(x.gasto), receita: r2(x.receita), cpl: x.gasto && x.leads ? r2(x.gasto / x.leads) : null, cpc: x.gasto && x.cli ? r2(x.gasto / x.cli) : null, ret: x.gasto ? Math.round(x.receita / x.gasto * 100) / 100 : null }));
    lin.sort((a, b) => ((a.c === 'sem') - (b.c === 'sem')) || (PAGOS.has(b.c) - PAGOS.has(a.c)) || b.gasto - a.gasto || b.cli - a.cli || b.leads - a.leads);
    return { meses, gastos, lin, emp, prim };
  }

  /* ---------- tela ---------- */
  const ST = { per: '0' };
  function periodo() { const fim = NF.mesAtual(), p = ST.per;
    if (p === '0') return [fim, fim]; if (p === '1') { const a = NF.addMes(fim, -1); return [a, a]; } return [NF.addMes(fim, -(+p - 1)), fim]; }
  async function tela(el, forcar) {
    if (!el) return;
    if (!el.querySelector('.fn27[data-t="anunc"]')) el.innerHTML = '<div class="fn27" data-t="anunc"><div class="panel empty"><b>Cruzando gastos, leads e clientes…</b></div></div>';
    await ler(forcar);
    if (A.view !== 'anunc') return;
    desenhar(el);
  }
  const vezes = v => v == null ? '—' : String(v).replace('.', ',') + 'x';
  function desenhar(el) {
    const [ini, fim] = periodo(), r = calcular(ini, fim), pagos = r.lin.filter(x => PAGOS.has(x.c));
    const tot = k => r2(r.lin.reduce((s, x) => s + (x[k] || 0), 0));
    const gastoT = tot('gasto'), cliPagos = pagos.reduce((s, x) => s + x.cli, 0), recPagos = r2(pagos.reduce((s, x) => s + x.receita, 0));
    const melhor = pagos.filter(x => x.cli > 0 && x.gasto > 0).sort((a, b) => a.cpc - b.cpc)[0];
    const perTxt = ini === fim ? NF.mesTxt(ini) : `${NF.mesTxt(ini)} a ${NF.mesTxt(fim)}`;
    const semLead = (X.leads || []).filter(l => canalLead(l) === 'sem' && l.status !== 'perdido').sort((a, b) => String(diaLead(b)).localeCompare(String(diaLead(a)))).slice(0, 15);
    const semEmp = r.emp.filter(e => e.c === 'sem').sort((a, b) => String(b.dia).localeCompare(String(a.dia))).slice(0, 15);
    const erros = Object.keys(X.erros).concat(Object.keys(NF.erros()).filter(k => k !== 'doc'));
    const selC = (id, atual) => `<select class="inp" data-${id} style="width:auto;min-width:180px;min-height:34px;padding:5px 8px"><option value="">Escolher o canal</option>${CANAIS.filter(c => c[0] !== 'sem').map(([k, n]) => `<option value="${k}" ${k === atual ? 'selected' : ''}>${E(n)}</option>`).join('')}</select>`;
    el.innerHTML = `<div class="fn27" data-t="anunc">
      <section class="fn-hero"><div class="fn-eye"><i></i>Vendas e divulgação</div><h2>Anúncios e retorno</h2>
        <p>${gastoT ? `Em ${E(perTxt)} você investiu <b>${R(gastoT)}</b> em anúncios, que trouxeram <b>${cliPagos}</b> cliente(s) novo(s)${melhor ? `. O canal que trouxe cliente mais barato foi <b>${E(CN[melhor.c])}</b>: ${R(melhor.cpc)} por cliente` : ''}.` : `Lance quanto gastou em cada canal. A tela cruza com os leads e as empresas que chegaram por ele e mostra quanto custou cada cliente novo.`}</p>
        <div class="fn-hb"><select class="inp" id="an-p" aria-label="Período">${[['0', 'Este mês'], ['1', 'Mês passado'], ['3', 'Últimos 3 meses'], ['6', 'Últimos 6 meses'], ['12', 'Últimos 12 meses']].map(([k, n]) => `<option value="${k}" ${k === ST.per ? 'selected' : ''}>${n}</option>`).join('')}</select>
          <button class="btn" id="an-novo">${SV(IP.mais, 16)}Lançar gasto com anúncio</button><button class="btn sec" id="an-link">${SV(IP.link, 16)}Link para o anúncio</button><button class="btn sec" id="an-at">${SV(IP.atual, 16)}Atualizar</button></div></section>
      ${erros.length ? `<div class="fn-aviso">${SV(IP.info)}<div>Parte dos dados não foi lida (${E(erros.join(', '))}). Toque em Atualizar para tentar de novo.</div></div>` : ''}
      <div class="fn-k">
        <div><small>${SV(IP.moeda, 15)}Investido em anúncios</small><b>${R(gastoT)}</b><span>${r.gastos.length} lançamento(s) no período</span></div>
        <div><small>${SV(IP.pessoa, 15)}Leads dos anúncios</small><b>${pagos.reduce((s, x) => s + x.leads, 0)}</b><span>de ${tot('leads')} lead(s) no período</span></div>
        <div><small>${SV(IP.predio, 15)}Clientes novos dos anúncios</small><b>${cliPagos}</b><span>${gastoT && cliPagos ? `${R(gastoT / cliPagos)} cada, em média` : 'primeiro pagamento no período'}</span></div>
        <div class="lz"><small>${SV(IP.alvo, 15)}Retorno dos anúncios</small><b>${gastoT ? vezes(Math.round(recPagos / gastoT * 100) / 100) : '—'}</b><span>${R(recPagos)} recebidos dos clientes que vieram por anúncio</span></div>
      </div>
      <section class="fn-p"><div class="fn-ph"><h3><span class="ic">${SV(IP.alvo, 17)}</span>Cada canal em ${E(perTxt)}</h3></div>
        ${r.lin.length ? `<div class="tbl-wrap"><table class="fn-t"><thead><tr><th>Canal</th><th class="n">Gasto</th><th class="n">Leads</th><th class="n">Custo por lead</th><th class="n">Empresas novas</th><th class="n">Clientes novos</th><th class="n">Custo por cliente</th><th class="n">Receita</th><th class="n">Retorno</th></tr></thead><tbody>
          ${r.lin.map(x => `<tr${PAGOS.has(x.c) ? '' : ' style="color:var(--mut)"'}><td><b>${E(CN[x.c] || x.c)}</b>${x.nomesCli.length ? `<small>${E(x.nomesCli.slice(0, 3).join(', '))}${x.nomesCli.length > 3 ? ' e mais ' + (x.nomesCli.length - 3) : ''}</small>` : ''}</td><td class="n">${x.gasto ? R(x.gasto) : '—'}</td><td class="n">${x.leads}</td><td class="n">${x.cpl == null ? '—' : R(x.cpl)}</td><td class="n">${x.emp}</td><td class="n"><b>${x.cli}</b></td><td class="n">${x.cpc == null ? (x.gasto && !x.cli ? '<span class="fn-dn">nenhum ainda</span>' : '—') : `<b>${R(x.cpc)}</b>`}</td><td class="n">${R(x.receita)}</td><td class="n">${x.ret == null ? '—' : `<b class="${x.ret >= 1 ? 'fn-up' : 'fn-dn'}">${vezes(x.ret)}</b>`}</td></tr>`).join('')}
          </tbody><tfoot><tr><td>Total</td><td class="n">${R(gastoT)}</td><td class="n">${tot('leads')}</td><td class="n">${gastoT && tot('leads') ? R(gastoT / tot('leads')) : '—'}</td><td class="n">${tot('emp')}</td><td class="n">${tot('cli')}</td><td class="n"></td><td class="n">${R(tot('receita'))}</td><td class="n"></td></tr></tfoot></table></div>
          <p class="hint" style="margin:10px 0 0">Cliente novo é a empresa com o primeiro pagamento no período. Receita é o que as empresas de cada canal pagaram no período. Retorno = receita dividida pelo gasto: acima de 1x o canal já se pagou. Os canais em cinza não têm gasto.</p>`
          : '<div class="fn-vazio">Nenhum gasto, lead ou empresa no período.</div>'}</section>
      <div class="fn-g2">
        <section class="fn-p"><div class="fn-ph"><h3><span class="ic">${SV(IP.moeda, 17)}</span>Gastos lançados <em>${R(gastoT)}</em></h3></div>
          ${r.gastos.length ? `<ul class="fn-l">${r.gastos.map(g => `<li><div><b>${E(CN[norm(g.canal || 'outro')])}${g.campanha ? ' · ' + E(g.campanha) : ''}</b><small>${E(NF.mesTxt(g.mesConta))}${g.freq ? ' · repete ' + (g.freq === 'mensal' ? 'todo mês' : 'todo ano') : ''}${g.desc ? ' · ' + E(g.desc) : ''}</small></div><span class="v">${R(g.valor)}</span></li>`).join('')}</ul>` : '<div class="fn-vazio">Nenhum gasto com anúncio lançado no período.</div>'}
          <p class="hint" style="margin:10px 0 0">Para editar ou apagar um gasto, abra o Lucro do mês: os anúncios ficam nas despesas, na categoria Anúncios.</p></section>
        <section class="fn-p"><div class="fn-ph"><h3><span class="ic">${SV(IP.info, 17)}</span>Como o canal é marcado</h3></div>
          <ul class="fn-l"><li><div><b>Pelo site, sozinho</b><small>Quem chega ao site por um anúncio (Instagram, Facebook, Google e TikTok mandam o código do clique) ou por um link com utm_source leva o canal para o lead do chat, da demonstração e para o cadastro do teste grátis.</small></div></li>
            <li><div><b>Pelo WhatsApp ou pela equipe</b><small>Lead que chegou direto no WhatsApp não passa pelo site: escolha o canal abaixo. A empresa com o mesmo WhatsApp de um lead herda o canal dele.</small></div></li>
            <li><div><b>Contador e indicação</b><small>Empresas que vieram por um contador parceiro ou por indicação entram nesses canais sozinhas.</small></div></li></ul></section>
      </div>
      <section class="fn-p"><div class="fn-ph"><h3><span class="ic">${SV(IP.pessoa, 17)}</span>Leads sem canal <em>${semLead.length}</em></h3></div>
        ${semLead.length ? `<ul class="fn-l">${semLead.map(l => `<li><div><b>${E(l.nome || 'Sem nome')}${l.empresa ? ' · ' + E(l.empresa) : ''}</b><small>${E((diaLead(l) || '').split('-').reverse().join('/'))} · ${E(l.origem || 'site')}</small></div>${selC('ld="' + E(l.id) + '"', '')}</li>`).join('')}</ul>` : '<div class="fn-vazio">Todos os leads têm canal.</div>'}</section>
      <section class="fn-p"><div class="fn-ph"><h3><span class="ic">${SV(IP.predio, 17)}</span>Empresas sem canal <em>${semEmp.length}</em></h3></div>
        ${semEmp.length ? `<ul class="fn-l">${semEmp.map(e => `<li><div><b>${E(e.nome)}</b><small>${E(e.sistema)}${e.dia ? ' · cadastro em ' + E(e.dia.split('-').reverse().join('/')) : ''}</small></div>${selC('ek="' + E(e.k) + '"', '')}</li>`).join('')}</ul>` : '<div class="fn-vazio">Todas as empresas têm canal.</div>'}</section>
    </div>`;
    $('#an-p', el).onchange = e => { ST.per = e.target.value; desenhar(el); };
    $('#an-at', el).onclick = () => tela(el, true);
    $('#an-novo', el).onclick = () => NF.formDespesa(null, () => desenhar(el), { cat: 'anuncios', canal: 'instagram', desc: 'Anúncio' });
    $('#an-link', el).onclick = linkAnuncio;
    $$('[data-ld]', el).forEach(s => s.onchange = async () => { if (!s.value) return; s.disabled = true;
      try { await FB.db.doc(`leads/${s.dataset.ld}`).update({ canal: s.value }); const l = X.leads.find(x => x.id === s.dataset.ld); if (l) l.canal = s.value; toast('Canal do lead salvo.'); desenhar(el); } catch (e) { s.disabled = false; toast(e.code || e.message, true); } });
    $$('[data-ek]', el).forEach(s => s.onchange = async () => { if (!s.value) return; s.disabled = true;
      try { await NF.salvarDoc(doc => { doc.canaisEmp = { ...(doc.canaisEmp || {}), [s.dataset.ek]: s.value }; return doc; }); toast('Canal da empresa salvo.'); desenhar(el); } catch (e) { s.disabled = false; toast(e.code || e.message, true); } });
  }

  /* ---------- link com utm para pôr no anúncio ---------- */
  function linkAnuncio() {
    const PAGS = [['https://vendas.nexumdp.com.br/', 'Página inicial do site'], ['https://vendas.nexumdp.com.br/demo.html', 'Agendar demonstração'], ['https://vendas.nexumdp.com.br/comparativo.html', 'Comparativo']];
    modal('Link para o anúncio', `<p class="hint" style="margin-top:0">Use este link no botão do anúncio. Quem entrar por ele leva o canal e a campanha para o lead e para o cadastro do teste grátis.</p>
      <div class="grid"><div class="fld"><label for="la-c">Canal</label><select class="inp" id="la-c">${opts(NF.CANAIS, 'instagram')}</select></div><div class="fld"><label for="la-p">Página</label><select class="inp" id="la-p">${opts(PAGS, PAGS[0][0])}</select></div></div>
      <div class="fld"><label for="la-n">Nome da campanha</label><input class="inp" id="la-n" maxlength="40" placeholder="Ex.: escala-5x2-janeiro"></div>
      <div class="fld"><label for="la-u">Link</label><input class="inp" id="la-u" readonly></div>`,
      { foot: `<button class="btn sec" data-close>Fechar</button><button class="btn" id="la-cp">${SV(IP.copiar, 16)}Copiar link</button>`, onMount: m => {
        const fz = () => { const camp = $('#la-n', m).value.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
          const u = new URL($('#la-p', m).value); u.searchParams.set('utm_source', $('#la-c', m).value); u.searchParams.set('utm_medium', 'anuncio'); if (camp) u.searchParams.set('utm_campaign', camp); $('#la-u', m).value = u.toString(); };
        $$('select,input', m).forEach(x => x.addEventListener('input', fz)); fz();
        $('#la-cp', m).onclick = () => { const v = $('#la-u', m).value; (navigator.clipboard ? navigator.clipboard.writeText(v) : Promise.reject()).then(() => toast('Link copiado.')).catch(() => { $('#la-u', m).select(); toast('Selecione e copie o link.'); }); };
      } });
  }
  W.NXAN27 = { calcular, canalLead, empresas, ler };
})();
