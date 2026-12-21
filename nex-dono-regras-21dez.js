/* =====================================================================
   NEX dono (21/12): regras de pagamento, dados da empresa e imagens
   1. Regras de pagamento: uma tela só, em linguagem simples, com tudo o que a equipe pode ganhar.
      Só a proprietária muda, e só aqui (o CRM, o Painel do Dono e o NEX passam a só mostrar):
      - comissão das vendas de planos (conector: /api/crm/comissao, acao regras)
      - vagas, bônus por meta batida, pontos do ranking e "só libera com a meta" (conector: /api/nex/acao, acao regras)
      - prêmios por pontos e por posição no ranking (Firestore: nexFechamentos/regrasPagamento; pagos à parte)
      - dia do pagamento (nexConfig/geral.diaPagamento)
   2. Dados da empresa: o contrato usa os dados do Painel do Dono > Dados da plataforma (NEXUM RH, NexumCell
      ou DATACON, conforme a empresa escolhida na ficha da pessoa). O representante continua nas Configurações.
   3. Imagem anexada nas campanhas de produto e nos comunicados e lembretes (nexCampanhaImagens).
   Para voltar como era: tirar a linha <script src="nex-dono-regras-21dez.js"> do nex-dono.html.
   ===================================================================== */
(function () {
  'use strict';
  if (typeof VIEWS === 'undefined' || typeof MENU === 'undefined') return;

  /* ---------- ícones novos ---------- */
  SV.imagem = '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5-9 9"/>';
  SV.predio = '<path d="M4 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16M16 9h2a2 2 0 0 1 2 2v10M8 7h4M8 11h4M8 15h4M3 21h18"/>';
  SV.trofeu = '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4z"/><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/>';
  SV.vaga = '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 13h18"/>';
  SV.grafico = '<path d="M3 3v18h18"/><path d="m7 15 4-4 3 3 5-6"/>';
  SV.calc = '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 11h.01M12 11h.01M16 11h.01M8 15h.01M12 15h.01M16 15h.01M8 18h8"/>';
  SV.lixo = '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>';

  /* ---------- menu: Regras de pagamento logo abaixo de Campanhas ---------- */
  const gMetas = MENU.find(g => g[0] === 'METAS');
  if (gMetas && !gMetas[1].some(x => x[0] === 'regras')) gMetas[1].push(['regras', 'Regras de pagamento', 'moeda']);

  const css = document.createElement('style');
  css.textContent = `
.rg-grid{display:grid;grid-template-columns:minmax(0,1fr) 340px;gap:16px;align-items:start}@media(max-width:1100px){.rg-grid{grid-template-columns:1fr}}
.rg-res{background:linear-gradient(135deg,#0A1733,#123A9C);color:#fff;border-radius:18px;padding:20px 22px;margin-bottom:16px}.rg-res h2{margin:0 0 4px;font-size:17px;color:#fff}.rg-res p{margin:0 0 12px;color:#C3D2F5;font-size:13.5px}
.rg-res ol{margin:0;padding:0;list-style:none;display:grid;gap:8px;counter-reset:r}.rg-res li{display:flex;gap:10px;align-items:flex-start;font-size:14px;line-height:1.5;counter-increment:r}.rg-res li:before{content:counter(r);flex:none;width:22px;height:22px;border-radius:50%;background:rgba(255,255,255,.16);display:grid;place-items:center;font-size:12px;font-weight:700;margin-top:1px}
.rg-sec{background:#fff;border:1px solid var(--line);border-radius:16px;margin-bottom:14px;overflow:hidden}.rg-sh{display:flex;gap:12px;align-items:flex-start;padding:16px 18px 12px}.rg-sh .ic{width:38px;height:38px;border-radius:11px;display:grid;place-items:center;flex:none}.rg-sh .ic svg{width:19px;height:19px}
.rg-sh h3{margin:0;font-size:15.5px}.rg-sh p{margin:3px 0 0;color:var(--muted);font-size:13px;line-height:1.5}.rg-sb{padding:0 18px 16px;display:grid;gap:12px}
.rg-cps{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px}.rg-f{display:flex;flex-direction:column;gap:5px}.rg-f>span{font-size:12.5px;font-weight:600;color:#344054}
.rg-af{display:flex;align-items:stretch;border:1px solid var(--line);border-radius:10px;overflow:hidden;background:#fff}.rg-af:focus-within{border-color:var(--azul);box-shadow:0 0 0 3px #DCE6FF}.rg-af b{display:grid;place-items:center;padding:0 11px;background:#F6F8FC;color:var(--muted);font-size:13px;white-space:nowrap}.rg-af input{flex:1;min-width:0;border:0;outline:0;padding:9px 11px;font-size:14.5px;font-weight:600;color:var(--navy);background:transparent}
.rg-ex{background:#F6F8FC;border-radius:12px;padding:10px 12px;font-size:13px;color:#344054;line-height:1.5}.rg-ex b{color:var(--navy)}
.rg-sw{display:flex;gap:12px;align-items:flex-start;padding:12px 14px;border:1px solid var(--line);border-radius:12px;cursor:pointer;position:relative}.rg-sw input{position:absolute;opacity:0;width:1px;height:1px}.rg-sw i{flex:none;width:40px;height:23px;border-radius:99px;background:#D0D5DD;position:relative;transition:background .18s;margin-top:1px}.rg-sw i:after{content:"";position:absolute;top:3px;left:3px;width:17px;height:17px;border-radius:50%;background:#fff;box-shadow:0 1px 2px rgba(0,0,0,.2);transition:transform .18s}.rg-sw input:checked+i{background:var(--azul)}.rg-sw input:checked+i:after{transform:translateX(17px)}.rg-sw input:focus-visible+i{outline:2px solid var(--azul);outline-offset:2px}.rg-sw b{display:block;font-size:13.5px}.rg-sw span{font-size:12.5px;color:var(--muted)}
.rg-fx{display:grid;gap:8px}.rg-fxl{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr) auto;gap:8px;align-items:end}.rg-x{all:unset;cursor:pointer;width:36px;height:38px;display:grid;place-items:center;border-radius:10px;color:var(--muted);border:1px solid var(--line)}.rg-x:hover{background:var(--bad-s);color:var(--bad);border-color:#F3C3C3}.rg-x svg{width:16px;height:16px}
.rg-pr{display:flex;justify-content:space-between;gap:10px;padding:8px 0;border-top:1px solid #F0F2F7;font-size:13.5px}.rg-pr:first-child{border-top:0}
.rg-sim{position:sticky;top:16px;background:#fff;border:1px solid var(--line);border-radius:16px;padding:16px 18px}.rg-sim h3{margin:0 0 4px;font-size:15.5px;display:flex;gap:8px;align-items:center}.rg-sim p{margin:0 0 12px;font-size:12.5px;color:var(--muted)}
.rg-sim .rg-f{margin-bottom:9px}.rg-tot{margin-top:12px;border-top:1px solid var(--line);padding-top:10px}.rg-tot .rg-pr b{white-space:nowrap}.rg-big{display:flex;justify-content:space-between;align-items:baseline;margin-top:8px;padding:12px 14px;border-radius:12px;background:#EEF3FF}.rg-big span{font-size:13px;font-weight:600;color:#1E3A8A}.rg-big b{font-size:21px;color:var(--navy)}
.rg-bar{position:sticky;bottom:0;z-index:6;margin-top:4px;background:rgba(255,255,255,.96);backdrop-filter:blur(6px);border:1px solid var(--line);border-radius:14px;padding:12px 14px;display:flex;gap:10px;align-items:center;flex-wrap:wrap;box-shadow:0 -6px 20px rgba(10,23,51,.06)}.rg-st{flex:1;display:flex;gap:8px;align-items:center;font-size:13px;color:var(--muted)}.rg-st i{width:8px;height:8px;border-radius:50%;background:#98A2B3}.rg-st.mud{color:var(--warn);font-weight:600}.rg-st.mud i{background:#E08A00}
.rg-tab{width:100%;border-collapse:collapse}.rg-tab td,.rg-tab th{padding:8px 10px;font-size:13px}
.em-cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px}.em-c{border:1px solid var(--line);border-radius:14px;padding:14px;background:#FBFCFE}.em-c b{display:block;font-size:14.5px;margin-bottom:6px}.em-c div{font-size:12.5px;color:var(--muted);line-height:1.6}.em-c .fal{color:var(--warn);font-weight:600}
.im-pick{display:flex;gap:12px;align-items:center;flex-wrap:wrap;border:1.5px dashed #C9D4EE;border-radius:14px;padding:12px;background:#FAFBFE}.im-pick img{width:120px;height:80px;object-fit:cover;border-radius:10px;border:1px solid var(--line);background:#fff}.im-pick .t{flex:1;min-width:160px;font-size:12.5px;color:var(--muted)}.im-pick .t b{display:block;color:var(--navy);font-size:13.5px}
.im-card{border-radius:12px;overflow:hidden;margin:8px 0;background:#F2F4F7;max-width:520px;cursor:zoom-in}.im-card img{display:block;width:100%;max-height:260px;object-fit:cover}`;
  document.head.appendChild(css);

  /* ---------- estado e leituras ---------- */
  const R = { url: '', pub: null, painel: null, painelMes: '', painelErro: '' };
  const num0 = v => Math.max(0, +v || 0);
  async function conectorUrl() {
    if (R.url) return R.url;
    let u = '';
    try { const s = await FB.db.doc('plataforma/publico').get(); u = (s.exists && s.data().asaasUrl) || ''; } catch (e) { }
    if (!u) try { const s = await FB.db.doc('plataforma/asaas').get(); u = (s.exists && s.data().conector) || ''; } catch (e) { }
    R.url = String(u || '').replace(/\/+$/, ''); return R.url;
  }
  async function api(rota, body) {
    const u = await conectorUrl(); if (!u) throw new Error('O conector do Asaas ainda não foi configurado no Painel do Dono.');
    const tk = await FB.auth.currentUser.getIdToken(); let r;
    try { r = await fetch(u + rota, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + tk }, body: JSON.stringify(body || {}) }); } catch (e) { throw new Error('Sem conexão com o conector. Confira a internet.'); }
    const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.erro || 'Erro ' + r.status); return j;
  }
  function lerPainel(forcar) {
    if (!forcar && R.painel && R.painelMes === D.mes) return R.painel;
    R.painelMes = D.mes; R.painelErro = '';
    R.painel = api('/api/nex/painel', { mes: D.mes }).catch(e => { R.painelErro = e.message; return null; });
    return R.painel;
  }
  async function lerPublico() { try { const s = await FB.db.doc('plataforma/publico').get(); R.pub = s.exists ? s.data() : {}; } catch (e) { R.pub = R.pub || {}; } return R.pub; }
  const _carregar = carregar;
  carregar = async function () { const r = await _carregar.apply(this, arguments); await lerPublico(); lerPainel(true); return r; };
  const premiosCfg = () => { const p = (D.fech && D.fech.regrasPagamento) || {}; return { faixas: (p.faixas || []).filter(f => +f.pts > 0 && +f.valor > 0).sort((a, b) => a.pts - b.pts), pos: p.pos || {}, minPos: +p.minPos || 1 }; };

  /* ---------- pontos e prêmios (a mesma conta do NEX) ---------- */
  function rankingDe(d) {
    const g = (d && d.regras) || {}, eq = (d && d.equipe) || [];
    const l = eq.map(p => ({ email: p.email, nome: p.nome, pts: p.pts != null ? +p.pts : (+p.vendas || 0) * (+g.ptVenda || 0) + (+p.vagas || 0) * (+g.ptVaga || 0) + (+p.atend || 0) * (+g.ptAtend || 0) })).sort((a, b) => b.pts - a.pts);
    l.forEach((x, i) => { x.pos = i && l[i - 1].pts === x.pts ? l[i - 1].pos : i + 1; }); return l;
  }
  function premioDe(x, cfg) {
    const fx = cfg.faixas.filter(f => x.pts >= +f.pts).pop(), vp = x.pts >= cfg.minPos && x.pos <= 3 ? +(cfg.pos[x.pos] || 0) : 0;
    return { faixa: fx ? +fx.valor : 0, fxPts: fx ? +fx.pts : 0, pos: vp, total: (fx ? +fx.valor : 0) + vp };
  }

  /* ---------- 1. Regras de pagamento ---------- */
  const campo = (id, rot, val, pre, suf, step, max) => `<label class="rg-f"><span>${rot}</span><div class="rg-af">${pre ? `<b>${pre}</b>` : ''}<input id="${id}" type="number" min="0"${max ? ` max="${max}"` : ''} step="${step || 1}" inputmode="decimal" value="${+val || 0}">${suf ? `<b>${suf}</b>` : ''}</div></label>`;
  const sec = (cor, fundo, icone, tit, sub, corpo) => `<section class="rg-sec"><div class="rg-sh"><span class="ic" style="background:${fundo};color:${cor}">${ic(icone)}</span><div><h3>${tit}</h3><p>${sub}</p></div></div><div class="rg-sb">${corpo}</div></section>`;
  VIEWS.regras = async el => {
    cab('Regras de pagamento', 'Tudo o que a equipe pode ganhar, num lugar só. Só você muda estas regras, e só aqui. Cada pessoa vê a versão dela na aba Como eu ganho do NEX.');
    el.innerHTML = avisoRegras() + '<div class="sk" style="height:220px"></div>';
    const d = await lerPainel(); if (D.view !== 'regras') return;
    if (!d) { el.innerHTML = avisoRegras() + `<div class="card"><h2>${ic('alerta')}Não consegui ler as regras agora</h2><p class="h" style="margin:0">${esc(R.painelErro || 'O conector não respondeu.')} Toque em Atualizar para tentar de novo.</p></div>`; return; }
    const g = d.regras || {}, pc = premiosCfg(), cfg = D.cfg || {}, prods = D.produtos.filter(p => p.ativo !== false);
    const ini0 = { pct1: +g.pct1 || 0, pctRec: +g.pctRec || 0, meses: +g.meses || 0, vaga: +g.vaga || 0, garantia: +g.garantia || 0, bonus: +g.bonus || 0, ptVenda: +g.ptVenda || 0, ptVaga: +g.ptVaga || 0, ptAtend: +g.ptAtend || 0, exigirMeta: !!g.exigirMeta, faixas: JSON.stringify(pc.faixas.map(f => [+f.pts, +f.valor])), p1: +(pc.pos[1] || 0), p2: +(pc.pos[2] || 0), p3: +(pc.pos[3] || 0), minPos: pc.minPos, diaPg: +(cfg.diaPagamento || 10) };
    const fxLinha = (f, i) => `<div class="rg-fxl" data-fx="${i}"><label class="rg-f"><span>A partir de</span><div class="rg-af"><input type="number" min="1" step="1" data-fp value="${+f.pts || ''}"><b>pontos</b></div></label><label class="rg-f"><span>Ganha</span><div class="rg-af"><b>R$</b><input type="number" min="0" step="0.01" data-fv value="${+f.valor || ''}"></div></label><button type="button" class="rg-x" data-fxx aria-label="Tirar esta faixa">${ic('lixo', 16)}</button></div>`;
    el.innerHTML = avisoRegras() + `<div class="rg-res" aria-live="polite"><h2>Como a equipe ganha, em poucas palavras</h2><p>Atualiza enquanto você muda os valores abaixo.</p><ol id="rgRes"></ol></div>
    <div class="rg-grid"><div>
    ${sec('#0E9F5B', '#E3F6EC', 'grafico', 'Vendas de planos (NEXUM RH e Recrutamento)', 'Comissão sobre o que o cliente paga. Só conta pagamento confirmado. Vale para quem fechou a venda no CRM ou foi vinculado ao cliente.',
      `<div class="rg-cps">${campo('rPct1', '% da 1ª mensalidade', ini0.pct1, '', '%', 0.5, 100)}${campo('rPctRec', '% das mensalidades seguintes', ini0.pctRec, '', '%', 0.5, 100)}${campo('rMeses', 'Por quantos meses depois da 1ª', ini0.meses, '', 'meses', 1, 36)}</div><div class="rg-ex" id="rgExV"></div>`)}
    ${sec('#1A5CFF', '#EEF3FF', 'caixa', 'Produtos do NEX', 'Cada lançamento que você valida paga o valor do produto. É aqui que entram o Plano Fidelidade, os upgrades e as vendas da NexumCell e do DATACON.',
      `${prods.length ? `<div class="tw"><table class="rg-tab"><thead><tr><th>Produto</th><th>Sistema</th><th class="n">Paga por validado</th></tr></thead><tbody>${prods.map(p => `<tr><td><b>${esc(p.nome)}</b></td><td class="un">${esc(B.SISTEMAS[p.sistema] || '')}</td><td class="n"><b>${brl(p.valor)}</b></td></tr>`).join('')}</tbody></table></div>` : '<div class="rg-ex">Nenhum produto ativo ainda.</div>'}<div><button type="button" class="btn sec sm" data-ir="produtos">${ic('caixa', 15)}Mudar os produtos e valores</button></div>`)}
    ${sec('#0B7BB5', '#E0F2FE', 'vaga', 'Vagas preenchidas (Seleção para clientes)', 'Valor por pessoa contratada pela seleção da NEXUM. Fica guardado durante a garantia e é liberado se o candidato continuar na empresa.',
      `<div class="rg-cps">${campo('rVaga', 'Valor por vaga preenchida', ini0.vaga, 'R$', '', 0.01)}${campo('rGar', 'Garantia da vaga', ini0.garantia, '', 'dias')}</div>`)}
    ${sec('#B54708', '#FEF0C7', 'alvo', 'Metas do mês', 'Bônus para cada meta batida (vendas, vagas e atendimento). As metas por produto e as metas extras têm o bônus que você põe em cada uma, em Metas do mês.',
      `<div class="rg-cps">${campo('rBonus', 'Bônus por meta batida', ini0.bonus, 'R$', '', 0.01)}</div>
      <label class="rg-sw"><input type="checkbox" id="rExig"${ini0.exigirMeta ? ' checked' : ''}><i aria-hidden="true"></i><div><b>Só liberar a comissão para quem bater as metas</b><span>Ligado, a comissão do mês fica aguardando até a pessoa bater as metas de vendas, vagas e atendimento.</span></div></label>`)}
    ${sec('#7A5AF8', '#F4EBFF', 'trofeu', 'Pontos e prêmios do ranking', 'Cada resultado vale pontos. Com os prêmios, quem passa de uma faixa de pontos ou termina entre os três primeiros ganha um valor no fechamento do mês, pago à parte.',
      `<div class="rg-cps">${campo('rPtV', 'Cada venda de plano vale', ini0.ptVenda, '', 'pts')}${campo('rPtG', 'Cada vaga preenchida vale', ini0.ptVaga, '', 'pts')}${campo('rPtA', 'Cada atendimento vale', ini0.ptAtend, '', 'pts')}</div>
      <div><b style="font-size:13.5px">Prêmio por faixa de pontos</b><div class="un" style="margin:2px 0 8px">Vale a maior faixa alcançada no mês (não soma as faixas).</div><div class="rg-fx" id="rgFx">${pc.faixas.map(fxLinha).join('')}</div><button type="button" class="btn sec sm" id="rgFxAdd" style="margin-top:8px">${ic('mais', 14)}Adicionar faixa</button></div>
      <div><b style="font-size:13.5px">Prêmio por posição no ranking</b><div class="un" style="margin:2px 0 8px">Empate divide a mesma posição e cada um ganha o prêmio dela. Deixe zero para não ter.</div><div class="rg-cps">${campo('rP1', '1º lugar', ini0.p1, 'R$', '', 0.01)}${campo('rP2', '2º lugar', ini0.p2, 'R$', '', 0.01)}${campo('rP3', '3º lugar', ini0.p3, 'R$', '', 0.01)}${campo('rMinPos', 'Mínimo para concorrer', ini0.minPos, '', 'pts')}</div></div>`)}
    ${sec('#344054', '#F1F3F8', 'calc', 'Quando e como é pago', 'Você confere e valida durante o mês. No fechamento, o que não foi validado é descontado. O NEX não movimenta dinheiro: você paga por PIX e marca como pago.',
      `<div class="rg-cps">${campo('rDia', 'Dia do pagamento (mês seguinte)', ini0.diaPg, 'dia', '', 1, 28)}</div>`)}
    <div class="rg-bar"><span class="rg-st" id="rgSt"><i></i><span>Sem alterações</span></span><button class="btn sec" id="rgDes" disabled>Desfazer</button><button class="btn" id="rgSal" disabled>${ic('ok', 15)}Salvar regras</button></div>
    </div>
    <aside class="rg-sim" aria-label="Simulador"><h3>${ic('calc')}Simule um mês</h3><p>Veja quanto uma pessoa ganharia com estas regras.</p>
      ${campo('sV', 'Vendas de planos no mês', 2)}${campo('sM', 'Mensalidade do plano vendido', 189, 'R$', '', 0.01)}${campo('sG', 'Vagas preenchidas', 1)}${campo('sA', 'Atendimentos', 40)}${campo('sB', 'Metas batidas (das 3)', 2, '', '', 1, 3)}${campo('sPos', 'Posição no ranking', 1, '', 'º', 1)}
      <div class="rg-tot" id="rgSim"></div></aside></div>`;
    const v = id => +($('#' + id, el) || {}).value || 0;
    const ler = () => ({ pct1: Math.min(100, v('rPct1')), pctRec: Math.min(100, v('rPctRec')), meses: Math.min(36, Math.round(v('rMeses'))), vaga: v('rVaga'), garantia: Math.round(v('rGar')), bonus: v('rBonus'), ptVenda: Math.round(v('rPtV')), ptVaga: Math.round(v('rPtG')), ptAtend: Math.round(v('rPtA')), exigirMeta: $('#rExig', el).checked,
      faixas: JSON.stringify($$('[data-fx]', el).map(r => [Math.round(+$('[data-fp]', r).value || 0), +$('[data-fv]', r).value || 0]).filter(x => x[0] > 0 && x[1] > 0).sort((a, b) => a[0] - b[0])),
      p1: v('rP1'), p2: v('rP2'), p3: v('rP3'), minPos: Math.max(1, Math.round(v('rMinPos'))), diaPg: Math.max(1, Math.min(28, Math.round(v('rDia')) || 10)) });
    const CNX = ['vaga', 'garantia', 'bonus', 'ptVenda', 'ptVaga', 'ptAtend', 'exigirMeta'], CCRM = ['pct1', 'pctRec', 'meses'], CPR = ['faixas', 'p1', 'p2', 'p3', 'minPos'];
    const mudou = (o, ks) => ks.some(k => o[k] !== ini0[k]);
    const pinta = () => {
      const o = ler(), fx = JSON.parse(o.faixas), m = mudou(o, Object.keys(ini0));
      const st = $('#rgSt', el); st.classList.toggle('mud', m); st.querySelector('span').textContent = m ? 'Alterações não salvas' : 'Sem alterações'; $('#rgSal', el).disabled = !m; $('#rgDes', el).disabled = !m;
      const mens = v('sM') || 189;
      $('#rgExV', el).innerHTML = `Exemplo: um plano de <b>${brl(mens)}</b> rende <b>${brl(mens * o.pct1 / 100)}</b> quando o cliente paga a 1ª mensalidade${o.pctRec && o.meses ? `, e mais <b>${brl(mens * o.pctRec / 100)}</b> em cada uma das ${o.meses} seguintes (até ${brl(mens * o.pctRec / 100 * o.meses)} a mais)` : ''}.`;
      const it = [`Vende um plano: ganha <b>${o.pct1}%</b> da 1ª mensalidade${o.pctRec && o.meses ? ` e <b>${o.pctRec}%</b> das ${o.meses} seguintes` : ''}, quando o cliente paga.`];
      if (prods.length) it.push(`Lança um produto e você valida: ganha o valor do produto (de ${brl(Math.min(...prods.map(p => +p.valor || 0)))} a ${brl(Math.max(...prods.map(p => +p.valor || 0)))}).`);
      if (o.vaga) it.push(`Preenche uma vaga: ganha <b>${brl(o.vaga)}</b>${o.garantia ? `, liberado depois de ${o.garantia} dias de garantia` : ''}.`);
      if (o.bonus) it.push(`Bate uma meta do mês: ganha <b>${brl(o.bonus)}</b> por meta.${o.exigirMeta ? ' Sem bater as metas, a comissão fica guardada.' : ''}`);
      it.push(`Ranking: venda vale ${o.ptVenda}, vaga ${o.ptVaga} e atendimento ${o.ptAtend} pontos.${fx.length ? ` Prêmio a partir de ${fx[0][0]} pontos (${brl(fx[0][1])})${fx.length > 1 ? `, até ${brl(fx[fx.length - 1][1])} com ${fx[fx.length - 1][0]} pontos` : ''}.` : ''}${o.p1 || o.p2 || o.p3 ? ` Prêmio por posição: ${[o.p1, o.p2, o.p3].map((x, i) => x ? `${i + 1}º lugar ${brl(x)}` : '').filter(Boolean).join(', ')}.` : ''}`);
      it.push(`Recebe até o dia <b>${o.diaPg}</b> do mês seguinte, por PIX, só o que foi validado.`);
      $('#rgRes', el).innerHTML = it.map(x => `<li><span>${x}</span></li>`).join('');
      const vd = v('sV'), vg = v('sG'), at = v('sA'), bt = Math.min(3, v('sB')), pos = Math.max(1, Math.round(v('sPos')) || 1), pts = vd * o.ptVenda + vg * o.ptVaga + at * o.ptAtend;
      const com = vd * mens * o.pct1 / 100, vgs = vg * o.vaga, bon = bt * o.bonus, prc = premioDe({ pts, pos }, { faixas: fx.map(x => ({ pts: x[0], valor: x[1] })), pos: { 1: o.p1, 2: o.p2, 3: o.p3 }, minPos: o.minPos });
      const trava = o.exigirMeta && bt < 3, tot = (trava ? 0 : com) + vgs + bon + prc.total;
      $('#rgSim', el).innerHTML = `<div class="rg-pr"><span>Comissão das vendas</span><b>${brl(com)}${trava ? ' (guardada)' : ''}</b></div><div class="rg-pr"><span>Vagas</span><b>${brl(vgs)}</b></div><div class="rg-pr"><span>Bônus das metas</span><b>${brl(bon)}</b></div><div class="rg-pr"><span>Pontos no mês</span><b>${pts.toLocaleString('pt-BR')} pts</b></div><div class="rg-pr"><span>Prêmios do ranking</span><b>${brl(prc.total)}</b></div>
        <div class="rg-big"><span>Total no mês</span><b>${brl(tot)}</b></div><p class="un" style="margin:8px 0 0">Sem contar os produtos do NEX e as campanhas.${trava ? ' Com a meta obrigatória ligada, a comissão só sai quando bater as 3 metas.' : ''}</p>`;
    };
    const ligarFx = () => $$('[data-fxx]', el).forEach(b => b.onclick = () => { b.closest('[data-fx]').remove(); pinta(); });
    $('#rgFxAdd', el).onclick = () => { $('#rgFx', el).insertAdjacentHTML('beforeend', fxLinha({}, Date.now())); ligarFx(); const i = $$('[data-fp]', el).pop(); if (i) i.focus(); pinta(); };
    ligarFx();
    el.oninput = pinta; el.onchange = pinta;
    $$('[data-ir]', el).forEach(b => b.onclick = () => { D.view = b.dataset.ir; pintar(); scrollTo({ top: 0 }); });
    $('#rgDes', el).onclick = () => VIEWS.regras(el);
    $('#rgSal', el).onclick = async () => {
      const o = ler(), b = $('#rgSal', el), feitos = [], erros = []; b.disabled = true; b.textContent = 'Salvando…';
      if (mudou(o, CCRM)) { try { await api('/api/crm/comissao', { acao: 'regras', pct1: o.pct1, pctRec: o.pctRec, meses: o.meses }); feitos.push('comissão das vendas'); } catch (e) { erros.push('Comissão das vendas: ' + e.message); } }
      if (mudou(o, CNX)) { const x = { acao: 'regras' }; CNX.forEach(k => x[k] = o[k]); try { await api('/api/nex/acao', x); feitos.push('vagas, metas e pontos'); } catch (e) { erros.push('Vagas, metas e pontos: ' + e.message); } }
      if (mudou(o, CPR) || o.diaPg !== ini0.diaPg) { try { await FB.db.collection('nexFechamentos').doc('regrasPagamento').set({ diaPagamento: o.diaPg, faixas: JSON.parse(o.faixas).map(x => ({ pts: x[0], valor: x[1] })), pos: { 1: o.p1, 2: o.p2, 3: o.p3 }, minPos: o.minPos, atualizadoEm: agoraISO(), por: FB.auth.currentUser.email.toLowerCase() }); feitos.push('prêmios do ranking'); } catch (e) { erros.push('Prêmios do ranking: ' + erroTxt(e)); } }
      if (o.diaPg !== ini0.diaPg) { try { await FB.db.doc('nexConfig/geral').set({ diaPagamento: o.diaPg, atualizadoEm: agoraISO() }, { merge: true }); feitos.push('dia do pagamento'); } catch (e) { erros.push('Dia do pagamento: ' + erroTxt(e)); } }
      if (erros.length) toast(erros.join(' '), true); else toast('Regras salvas. A equipe já vê no NEX, na aba Como eu ganho.');
      await carregar(); lerPainel(true); if (D.view === 'regras') pintar();
    };
    pinta();
  };

  /* Fechamento: prêmios do ranking calculados com as regras acima (pagos à parte) */
  const _fechar = VIEWS.fechar;
  VIEWS.fechar = el => {
    _fechar(el); const pc = premiosCfg(); if (!pc.faixas.length && !+pc.pos[1] && !+pc.pos[2] && !+pc.pos[3]) return;
    const box = document.createElement('section'); box.className = 'card'; box.innerHTML = `<h2>${ic('trofeu')}Prêmios do ranking em ${esc(mesNome(D.mes))}</h2><p class="h">Calculados com as regras de pagamento. Pagos à parte, por PIX.</p><div class="sk" style="height:80px"></div>`;
    el.appendChild(box);
    lerPainel().then(d => { if (!d) { box.querySelector('.sk').outerHTML = `<div class="un">${esc(R.painelErro || 'O conector não respondeu.')}</div>`; return; }
      const rk = rankingDe(d).map(x => ({ ...x, pr: premioDe(x, pc) }));
      box.querySelector('.sk').outerHTML = `<div class="tw"><table><thead><tr><th>Pessoa</th><th class="n">Pontos</th><th class="n">Posição</th><th class="n">Faixa</th><th class="n">Posição (R$)</th><th class="n">Prêmio</th></tr></thead><tbody>${rk.map(x => `<tr><td><b>${esc(x.nome || x.email)}</b></td><td class="n">${x.pts.toLocaleString('pt-BR')}</td><td class="n">${x.pos}º</td><td class="n">${x.pr.faixa ? brl(x.pr.faixa) + `<div class="un">${x.pr.fxPts} pts</div>` : '—'}</td><td class="n">${x.pr.pos ? brl(x.pr.pos) : '—'}</td><td class="n"><b>${brl(x.pr.total)}</b></td></tr>`).join('') || '<tr><td colspan="6" class="vazio">Ninguém pontuou neste mês.</td></tr>'}</tbody></table></div>${D.mes === B.mesBR() ? '<p class="un" style="margin:10px 0 0">O mês ainda está correndo: os valores mudam até o fim do mês.</p>' : ''}`; });
  };

  /* ---------- 2. Dados da empresa (do Painel do Dono) ---------- */
  const EMP = { nexumrh: ['NEXUM RH', ''], nexumcell: ['NexumCell', 'nc'], datacon: ['DATACON', 'dc'] };
  const campoPub = (pre, k) => pre ? pre + k.charAt(0).toUpperCase() + k.slice(1) : k;
  function empresaDados(k) {
    const [nome, pre] = EMP[k] || EMP.nexumrh, p = R.pub || {}, ct = (D.cfg && D.cfg.contratante) || {}, x = {};
    ['razao', 'cnpj', 'endereco', 'foro'].forEach(c => { x[c] = String(p[campoPub(pre, c)] || '').trim(); });
    if (!pre) ['razao', 'cnpj', 'endereco', 'foro'].forEach(c => { if (!x[c] && ct[c]) x[c] = String(ct[c]).trim(); });
    x.nome = nome; x.falta = ['endereco', 'foro'].filter(c => !x[c]).map(c => c === 'endereco' ? 'endereço da sede' : 'foro');
    if (!x.cnpj) x.falta.unshift('CNPJ'); return x;
  }
  const empDe = c => (c && EMP[c.empresa]) ? c.empresa : 'nexumrh';
  const _campoFicha = campoFicha;
  campoFicha = function (c) {
    const e = empDe(c), html = _campoFicha.apply(this, arguments);
    return `<label class="f">Empresa que contrata<select class="sel" id="fEmp">${Object.entries(EMP).map(([k, [n]]) => `<option value="${k}"${k === e ? ' selected' : ''}>${n}</option>`).join('')}</select></label><span class="un" style="align-self:end;padding-bottom:10px">Os dados da empresa vêm do Painel do Dono e entram no contrato.</span>` + html;
  };
  const _lerFicha = lerFicha;
  lerFicha = function (m) { const o = _lerFicha.apply(this, arguments), s = $('#fEmp', m); if (s) o.empresa = EMP[s.value] ? s.value : 'nexumrh'; return o; };
  const _contratoTexto = contratoTexto;
  contratoTexto = function (p, c, cfg) {
    const e = empresaDados(empDe(c)), rep = ((cfg && cfg.contratante) || {}).representante || '';
    const t = _contratoTexto.call(this, p, c, { ...cfg, contratante: { razao: e.razao || e.nome, cnpj: e.cnpj || '[CNPJ]', endereco: e.endereco, foro: e.foro, representante: rep } });
    return t;
  };
  const _contratos = VIEWS.contratos;
  VIEWS.contratos = el => {
    _contratos(el);
    const av = [...el.querySelectorAll('.alerta.wa')].find(a => /contratante/.test(a.textContent)); if (av) av.remove();
    const usadas = [...new Set(D.pessoas.map(p => empDe(cadDe(p.email))))], faltam = usadas.map(k => empresaDados(k)).filter(x => x.falta.length);
    const rep = ((D.cfg || {}).contratante || {}).representante;
    const msg = [...faltam.map(x => `<b>${esc(x.nome)}</b>: falta ${esc(x.falta.join(', '))}`), ...(rep ? [] : ['falta o nome do representante (em Configurações)'])];
    if (msg.length) el.insertAdjacentHTML('afterbegin', `<div class="alerta wa">${ic('alerta')}<span>Os dados da empresa vêm do Painel do Dono &gt; Dados da plataforma. ${msg.join('; ')}. Sem eles, o contrato sai com espaços para preencher.</span></div>`);
    const linhas = el.querySelectorAll('tbody tr'); D.pessoas.forEach((p, i) => { const td = linhas[i] && linhas[i].querySelector('td'); if (td && !td.querySelector('.emp')) td.insertAdjacentHTML('beforeend', `<div class="un emp">${esc(EMP[empDe(cadDe(p.email))][0])}</div>`); });
  };
  const _config = VIEWS.config;
  VIEWS.config = el => {
    _config(el);
    const cr = $('#cR', el), card = cr && cr.closest('.card'); if (!card) return;
    const ct = (D.cfg && D.cfg.contratante) || {}, rh = empresaDados('nexumrh');
    card.innerHTML = `<h2>${ic('predio')}Empresas que contratam (vão no contrato)</h2><p class="h">Estes dados vêm do Painel do Dono &gt; Dados da plataforma. Para mudar, mude lá: o NEX usa sempre o que está salvo no Painel. Em cada ficha você escolhe a empresa que contrata a pessoa.</p>
      <div class="em-cards">${Object.keys(EMP).map(k => { const x = empresaDados(k); return `<div class="em-c"><b>${esc(x.nome)}</b><div>${esc(x.razao || 'Razão social não informada')}<br>CNPJ ${esc(x.cnpj || 'não informado')}<br>${esc(x.endereco || 'Endereço não informado')}<br>Foro: ${esc(x.foro || 'não informado')}</div>${x.falta.length ? `<div class="fal">Falta: ${esc(x.falta.join(', '))}</div>` : ''}</div>`; }).join('')}</div>
      <div class="fg" style="margin-top:12px"><label class="f">Representante (quem assina pela empresa)<input class="inp" id="cRe" maxlength="120" value="${esc(ct.representante || '')}"></label></div>
      <input type="hidden" id="cR" value="${esc(rh.razao || 'NEXUM RH')}"><input type="hidden" id="cC" value="${esc(rh.cnpj || '')}"><input type="hidden" id="cE" value="${esc(rh.endereco || '')}"><input type="hidden" id="cF" value="${esc(rh.foro || '')}">`;
  };

  /* ---------- 3. Imagem nas campanhas e nos comunicados e lembretes ---------- */
  function comprimir(file) { return new Promise((ok, no) => { if (!/^image\//.test(file.type || '')) return no(new Error('Escolha uma imagem (JPG, PNG ou WEBP).'));
    const url = URL.createObjectURL(file), im = new Image();
    im.onload = () => { URL.revokeObjectURL(url); let lado = 1280, q = .82;
      for (let t = 0; t < 10; t++) { const k = Math.min(1, lado / Math.max(im.width, im.height)), cv = document.createElement('canvas'); cv.width = Math.max(1, Math.round(im.width * k)); cv.height = Math.max(1, Math.round(im.height * k));
        const cx = cv.getContext('2d'); cx.fillStyle = '#fff'; cx.fillRect(0, 0, cv.width, cv.height); cx.drawImage(im, 0, 0, cv.width, cv.height); const out = cv.toDataURL('image/jpeg', q);
        if (out.length <= 480000) return ok(out); if (q > .56) q -= .1; else lado = Math.round(lado * .8); }
      no(new Error('A imagem ficou grande demais. Escolha uma imagem menor.')); };
    im.onerror = () => { URL.revokeObjectURL(url); no(new Error('Não consegui abrir esta imagem. Escolha um JPG ou PNG.')); }; im.src = url; }); }
  const imgOk = s => /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(String(s || ''));
  const IMG = {};
  async function imagem(id) { if (id in IMG) return IMG[id]; try { const s = await FB.db.collection('nexCampanhaImagens').doc(id).get(); IMG[id] = s.exists && imgOk(s.data().imagem) ? s.data().imagem : null; } catch (e) { IMG[id] = null; } return IMG[id]; }
  const pickHtml = (atual) => `<div class="f w">Imagem (opcional)<div class="im-pick"><img id="imPrev" alt="Prévia da imagem" ${atual ? `src="${atual}"` : 'hidden'}><div class="t"><b id="imNome">${atual ? 'Imagem escolhida' : 'Nenhuma imagem'}</b>JPG, PNG ou WEBP. Diminui sozinha para caber. A equipe vê ao abrir o NEX.</div><label class="btn sec sm" style="margin:0">${ic('imagem', 15)}${atual ? 'Trocar' : 'Escolher imagem'}<input type="file" accept="image/*" id="imArq" hidden></label><button type="button" class="btn sec sm" id="imTirar"${atual ? '' : ' hidden'}>Tirar</button></div></div>`;
  function ligarPick(m, st) {
    $('#imArq', m).onchange = async e => { const f = e.target.files[0]; if (!f) return; try { st.img = await comprimir(f); $('#imPrev', m).src = st.img; $('#imPrev', m).hidden = false; $('#imNome', m).textContent = f.name.slice(0, 60); $('#imTirar', m).hidden = false; } catch (er) { e.target.value = ''; toast(er.message, true); } };
    $('#imTirar', m).onclick = () => { st.img = null; st.tirar = true; $('#imPrev', m).hidden = true; $('#imPrev', m).removeAttribute('src'); $('#imNome', m).textContent = 'Nenhuma imagem'; $('#imTirar', m).hidden = true; $('#imArq', m).value = ''; };
  }
  async function gravarImagem(id, st, colecao) {
    if (st.img) { await FB.db.collection('nexCampanhaImagens').doc(id).set({ imagem: st.img, em: agoraISO() }); IMG[id] = st.img; }
    else if (st.tirar) { await FB.db.collection('nexCampanhaImagens').doc(id).delete().catch(() => { }); delete IMG[id]; }
    if (st.img || st.tirar) await FB.db.collection(colecao).doc(colecao === 'nexAvisos' ? id.replace(/^aviso_/, '') : id).set({ temImagem: !!st.img }, { merge: true });
  }
  function mostrarImagens(el) {
    $$('[data-imgid]', el).forEach(async box => { const s = await imagem(box.dataset.imgid); if (!s) { box.remove(); return; } box.innerHTML = `<img alt="Imagem" src="${s}">`; box.onclick = () => verFoto(s); });
  }
  // verFoto do NEX dono aceita só data:image; serve para ampliar a imagem

  // Campanhas de produto: mesma tela, com imagem ao criar e para pôr, trocar ou tirar depois
  const _camp = VIEWS.camp;
  VIEWS.camp = el => {
    _camp(el);
    const camp = D.camp.slice().sort((a, b) => String(a.inicio).localeCompare(String(b.inicio)));
    $$('section.card', el).forEach((s, i) => { const c = camp[i]; if (!c) return; const h = s.querySelector('h2');
      if (c.temImagem && h) h.insertAdjacentHTML('afterend', `<div class="im-card" data-imgid="${esc(c.id)}"><div class="sk" style="height:120px"></div></div>`);
      if (!c.cancelada && c.fim >= B.hojeBR()) s.insertAdjacentHTML('beforeend', `<div style="display:flex;gap:6px;justify-content:flex-end;margin-top:8px"><button class="btn sec sm" data-cimg="${esc(c.id)}">${ic('imagem', 14)}${c.temImagem ? 'Trocar imagem' : 'Pôr imagem'}</button></div>`); });
    mostrarImagens(el);
    $$('[data-cimg]', el).forEach(b => b.onclick = async () => { const c = D.camp.find(x => x.id === b.dataset.cimg), st = {}, atual = c.temImagem ? await imagem(c.id) : null;
      janela(`Imagem da campanha ${c.nome}`, `<div class="fg">${pickHtml(atual)}</div>`, '<button class="btn sec" data-x>Cancelar</button><button class="btn" data-ok>Salvar</button>', async (m, fe) => { await gravarImagem(c.id, st, 'nexCampanhas'); fe(); toast('Imagem salva. A equipe vê na campanha.'); recarregar(); }, m => ligarPick(m, st)); });
    const nv = $('#cNova', el); if (!nv) return;
    nv.onclick = () => {
      const h = B.hojeBR(), m = D.mes > h.slice(0, 7) ? D.mes : h.slice(0, 7), ult = m + '-' + String(new Date(+m.slice(0, 4), +m.slice(5, 7), 0).getDate()).padStart(2, '0'), st = {};
      janela('Campanha de produto', `<div class="fg"><label class="f w">Nome<input class="inp" id="cN" maxlength="60" placeholder="Ex.: Semana do upgrade"></label>
        <label class="f w">Produto<select class="sel" id="cP">${D.produtos.filter(p => p.ativo !== false).map(p => `<option value="${esc(p.id)}">${esc(p.nome)}</option>`).join('')}</select></label>
        <label class="f">Começa em<input class="inp" id="cI" type="date" value="${m === h.slice(0, 7) ? h : m + '-01'}" min="${m}-01" max="${ult}"></label><label class="f">Termina em<input class="inp" id="cF" type="date" value="${ult}" min="${m}-01" max="${ult}"></label>
        <label class="f">Como paga<select class="sel" id="cT"><option value="ALVO">Prêmio ao bater o alvo</option><option value="CADA">A cada quantidade</option></select></label><span></span>
        <label class="f">Alvo ou "a cada"<input class="inp" id="cA" type="number" min="1" step="1"></label><label class="f">Prêmio ou valor (R$)<input class="inp" id="cV" type="number" min="0" step="0.01"></label>
        <label class="f w">Limite por pessoa (R$, só no "a cada", opcional)<input class="inp" id="cL" type="number" min="0" step="0.01"></label>${pickHtml(null)}</div><p class="un" style="margin:10px 0 0">Conta só o que você validar, lançado dentro do período. O prêmio é pago à parte. Com imagem, a equipe vê a campanha ao entrar no NEX, até tocar em Entendido.</p>`,
        '<button class="btn sec" data-x>Cancelar</button><button class="btn" data-ok>Criar campanha</button>', async (mm, fe) => {
          const nome = $('#cN', mm).value.trim(), pr = D.produtos.find(p => p.id === $('#cP', mm).value), i0 = $('#cI', mm).value, f0 = $('#cF', mm).value, cada = $('#cT', mm).value === 'CADA', a = +$('#cA', mm).value || 0, v = +$('#cV', mm).value || 0;
          if (nome.length < 3) throw new Error('Dê um nome para a campanha.'); if (!pr) throw new Error('Escolha o produto.'); if (!i0 || !f0 || f0 < i0 || i0.slice(0, 7) !== f0.slice(0, 7)) throw new Error('Confira as datas: a campanha começa e termina no mesmo mês.'); if (!(a > 0 && v > 0)) throw new Error('Preencha o alvo e o prêmio.');
          const ref = await FB.db.collection('nexCampanhas').add({ nome: nome.slice(0, 60), fonte: 'produto', produtoId: pr.id, produtoNome: pr.nome, inicio: i0, fim: f0, mes: i0.slice(0, 7), tipoPremio: cada ? 'CADA' : 'ALVO', ...(cada ? { cada: a, valorCada: v, teto: +$('#cL', mm).value || 0 } : { alvo: a, premio: v }), temImagem: false, cancelada: false, criadaEm: agoraISO(), por: FB.auth.currentUser.email.toLowerCase() });
          let aviso = ''; if (st.img) { try { await gravarImagem(ref.id, st, 'nexCampanhas'); } catch (e) { aviso = ' A imagem não foi salva: ' + erroTxt(e); } }
          fe(); toast('Campanha criada. A equipe já vê no NEX.' + aviso, !!aviso); recarregar(); }, mm => ligarPick(mm, st));
    };
  };

  // Comunicados e lembretes: imagem ao enviar, e a imagem aparece no cartão
  const _avisos = VIEWS.avisos;
  VIEWS.avisos = el => {
    _avisos(el);
    $$('section.card', el).forEach((s, i) => { const a = D.avisos[i]; if (!a) return; const p = s.querySelector('p'); if (a.temImagem && p) p.insertAdjacentHTML('afterend', `<div class="im-card" data-imgid="aviso_${esc(a.id)}"><div class="sk" style="height:120px"></div></div>`);
      if (!a.arquivado) { const ar = s.querySelector('[data-arq]'); if (ar) ar.insertAdjacentHTML('beforebegin', `<button class="btn sec sm" data-aimg="${esc(a.id)}" style="margin-right:6px;vertical-align:middle">${ic('imagem', 14)}${a.temImagem ? 'Trocar imagem' : 'Pôr imagem'}</button>`); } });
    mostrarImagens(el);
    $$('[data-aimg]', el).forEach(b => b.onclick = async () => { const a = D.avisos.find(x => x.id === b.dataset.aimg), st = {}, atual = a.temImagem ? await imagem('aviso_' + a.id) : null;
      janela(`Imagem de ${a.titulo}`, `<div class="fg">${pickHtml(atual)}</div>`, '<button class="btn sec" data-x>Cancelar</button><button class="btn" data-ok>Salvar</button>', async (m, fe) => { await gravarImagem('aviso_' + a.id, st, 'nexAvisos'); fe(); toast('Imagem salva.'); recarregar(); }, m => ligarPick(m, st)); });
    const novo = tipo => { const st = {};
      janela(tipo === 'lembrete' ? 'Novo lembrete' : 'Novo comunicado', `<div class="fg"><label class="f w">Título<input class="inp" id="aT" maxlength="80"></label><label class="f w">Mensagem<textarea class="inp" id="aX" maxlength="2000"></textarea></label>
        ${tipo === 'lembrete' ? '<label class="f w">Aparece a partir de<input class="inp" id="aQ" type="datetime-local"></label>' : ''}${pickHtml(null)}${escolherPara(['todos'])}</div>`,
        '<button class="btn sec" data-x>Cancelar</button><button class="btn" data-ok>Enviar</button>', async (m, fe) => {
          const o = { tipo, titulo: $('#aT', m).value.trim().slice(0, 80), texto: $('#aX', m).value.trim().slice(0, 2000), alvos: lerPara(m), criadoEm: agoraISO(), arquivado: false, por: FB.auth.currentUser.email.toLowerCase(), temImagem: false };
          if (tipo === 'lembrete') { const q = $('#aQ', m).value; o.quando = q ? new Date(q).toISOString() : agoraISO(); }
          if (o.titulo.length < 3 || o.texto.length < 3) throw new Error('Preencha o título e a mensagem.');
          const ref = await FB.db.collection('nexAvisos').add(o);
          let aviso = ''; if (st.img) { try { await gravarImagem('aviso_' + ref.id, st, 'nexAvisos'); } catch (e) { aviso = ' A imagem não foi salva: ' + erroTxt(e); } }
          fe(); toast('Enviado. A equipe vê ao entrar no NEX.' + aviso, !!aviso); recarregar(); }, m => ligarPick(m, st));
    };
    const bc = $('#aC', el), bl = $('#aL', el); if (bc) bc.onclick = () => novo('comunicado'); if (bl) bl.onclick = () => novo('lembrete');
  };

  /* ---------- função Coordenador na ficha ---------- */
  try { if (typeof PAPEIS === 'object' && !PAPEIS.coordenador) PAPEIS.coordenador = 'Coordenador (todas as áreas)'; } catch (e) { }

  window.NEXD_REGRAS = { rankingDe, premioDe, empresaDados };
})();
