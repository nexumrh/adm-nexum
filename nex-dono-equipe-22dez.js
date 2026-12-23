/* =====================================================================
   NEX dono (22/12): faltas e atrasos no bônus, treinamento com prova e pedidos da equipe
   1. Regras de pagamento > "Faltas e atrasos no bônus": regra editável (vem desligada), com a prévia do mês.
      Fechamento do mês mostra quanto o ponto tira de cada pessoa e os adiantamentos aprovados para descontar.
   2. Treinamento (EQUIPE > Treinamento): módulos (texto e vídeo), prova de até 15 perguntas com nota mínima,
      quem precisa fazer (novos ou todos, exigir ou dispensar uma pessoa), resultado e certificado de cada um.
      Quem precisa e não passou usa só o Treinamento, o Ponto e o Meu contrato no NEX até passar.
   3. Pedidos da equipe (EQUIPE > Pedidos da equipe): adiantamento, folga e troca de horário, com aprovar ou recusar.
      A pessoa vê a resposta no NEX. Folga aprovada não conta como falta; troca de horário muda o horário daquele dia.
   Usa nex-equipe-base-22dez.js. Para voltar como era: tirar a linha <script src="nex-dono-equipe-22dez.js">.
   ===================================================================== */
(function () {
  'use strict';
  if (typeof VIEWS === 'undefined' || typeof MENU === 'undefined' || !window.NEXEQ) return;
  const Q = window.NEXEQ;
  SV.pedido = '<path d="M4 4h16v12H8l-4 4z"/><path d="M8 9h8M8 12h5"/>';
  SV.capelo = '<path d="m2 9 10-5 10 5-10 5z"/><path d="M6 11v5c0 1.5 2.7 3 6 3s6-1.5 6-3v-5M22 9v6"/>';
  SV.ponto2 = '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9 2h6"/>';
  SV.cert = '<circle cx="12" cy="9" r="6"/><path d="m8.5 14-1.5 7 5-3 5 3-1.5-7"/>';
  SV.video = '<rect x="3" y="5" width="14" height="14" rx="2"/><path d="m17 10 4-2v8l-4-2"/>';
  SV.subir = '<path d="m6 15 6-6 6 6"/>'; SV.descer = '<path d="m6 9 6 6 6-6"/>';
  if (!SV.lixo) SV.lixo = '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>';

  const gEq = MENU.find(g => g[0] === 'EQUIPE');
  if (gEq && !gEq[1].some(x => x[0] === 'pedidos')) gEq[1].splice(1, 0, ['pedidos', 'Pedidos da equipe', 'pedido'], ['treino', 'Treinamento', 'capelo']);

  const css = document.createElement('style');
  css.textContent = `
.nq-k{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;margin-bottom:16px}.nq-k>div{background:#fff;border:1px solid var(--line);border-radius:14px;padding:14px 16px}.nq-k small{display:block;font-size:11px;font-weight:700;letter-spacing:.08em;color:var(--muted);text-transform:uppercase}.nq-k b{display:block;font-size:22px;margin-top:3px}.nq-k span{font-size:12.5px;color:var(--muted)}
.nq-pv{border:1px solid var(--line);border-radius:12px;padding:12px 14px;background:#FAFBFE}.nq-pv h4{margin:0 0 8px;font-size:13.5px}
.nq-mod{border:1px solid var(--line);border-radius:14px;padding:14px;background:#fff;display:grid;gap:10px;margin-bottom:10px}.nq-mod-h{display:flex;gap:8px;align-items:center}.nq-mod-h b{flex:1;font-size:13.5px}
.nq-ib{all:unset;cursor:pointer;width:32px;height:32px;border-radius:9px;border:1px solid var(--line);display:grid;place-items:center;color:var(--muted);background:#fff}.nq-ib:hover{color:var(--navy);background:#F1F3F8}.nq-ib svg{width:16px;height:16px}
.nq-op{display:grid;grid-template-columns:auto 1fr;gap:8px;align-items:center}.nq-op input[type=radio]{width:18px;height:18px;accent-color:#0E9F5B}
.nq-tabs{display:inline-flex;background:#E8EDF8;border-radius:11px;padding:3px;gap:2px;flex-wrap:wrap}.nq-tabs button{all:unset;cursor:pointer;padding:7px 12px;border-radius:9px;font-size:13px;font-weight:600;color:#475467}.nq-tabs button.on{background:#fff;color:var(--navy);box-shadow:0 1px 2px rgba(16,24,40,.08)}
.nq-dias{display:flex;flex-wrap:wrap;gap:4px;margin-top:4px}.nq-dias span{font-size:11.5px;font-weight:600;border-radius:7px;padding:2px 7px;background:#FDE8E8;color:#B42318}.nq-dias span.at{background:#FEF0C7;color:#93370D}.nq-dias span.ag{outline:1px dashed #98A2B3}
.nq-bar{display:flex;gap:10px;align-items:center;justify-content:flex-end;flex-wrap:wrap;padding-top:4px}.nq-st{font-size:12.5px;color:var(--muted);margin-right:auto}
`;
  document.head.appendChild(css);

  const RG = 'COLAR-TUDO-22-dez-v14';
  const semRegra = e => /permission|insufficient/i.test((e && (e.code || e.message)) || '');
  const erroQ = e => semRegra(e) ? `Sem permissão no banco. Cole as regras do Firestore da pasta ${RG} (item 2).` : (e && e.message) || 'Não foi possível salvar.';
  const meuEmail = () => FB.auth.currentUser.email.toLowerCase();

  /* ---------- dados ---------- */
  D.ped = []; D.treino = {}; D.trilha = null; D.trilhaGab = null; D.errosQ = {};
  const _carregar = carregar;
  carregar = async function () {
    const r = await _carregar.apply(this, arguments);
    const pega = async (k, fn) => { try { const v = await fn(); D.errosQ[k] = null; return v; } catch (e) { D.errosQ[k] = e; return null; } };
    const [ped, tre, tri, gab] = await Promise.all([
      pega('nexPedidos', async () => (await FB.db.collection('nexPedidos').get()).docs.map(d => ({ id: d.id, ...d.data() }))),
      pega('nexTreino', async () => (await FB.db.collection('nexTreino').get()).docs.map(d => ({ id: d.id, ...d.data() }))),
      pega('nexTrilha', async () => { const s = await FB.db.doc('nexTrilha/atual').get(); return s.exists ? s.data() : null; }),
      pega('trilhaGab', async () => { const s = await FB.db.doc('nexConfig/trilha').get(); return s.exists ? s.data() : null; })]);
    D.ped = (ped || []).sort((a, b) => String(b.criadoEm || '').localeCompare(String(a.criadoEm || '')));
    D.treino = {}; (tre || []).forEach(t => D.treino[t.id] = t); D.trilha = tri; D.trilhaGab = gab;
    return r;
  };
  const _cont = contagens;
  contagens = function () { const n = _cont.apply(this, arguments); n.pedidos = (D.ped || []).filter(p => p.status === 'pendente').length; return n; };
  const avisoQ = (...ks) => ks.some(k => semRegra(D.errosQ[k])) ? `<div class="alerta wa">${ic('alerta')}<span>Esta parte ainda não tem permissão no banco. Cole as regras do Firestore da pasta <b>${RG}</b> (item 2) e toque em Atualizar.</span></div>` : '';
  const regraPonto = () => Q.regraDe((D.fech && D.fech.regrasPonto) || {});
  const pontoDe = (p, regra) => Q.pontoMes({ mes: D.mes, batidas: D.ponto.filter(b => b.email === p.email), justs: D.just.filter(j => j.email === p.email), cad: cadDe(p.email) || {}, regra: regra || regraPonto(), pedidos: (D.ped || []).filter(x => x.email === p.email) });
  const diasHtml = pt => pt.faltas.length + pt.atrasos.length ? `<div class="nq-dias">${pt.faltas.map(f => `<span class="${f.aguardando ? 'ag' : ''}" title="Falta${f.aguardando ? ', justificativa aguardando resposta' : ''}">Falta ${esc(f.dia.slice(8, 10))}/${esc(f.dia.slice(5, 7))}</span>`).join('')}${pt.atrasos.map(f => `<span class="at${f.aguardando ? ' ag' : ''}" title="Atraso de ${f.min} min${f.aguardando ? ', justificativa aguardando resposta' : ''}">Atraso ${esc(f.dia.slice(8, 10))}/${esc(f.dia.slice(5, 7))} · ${f.min} min</span>`).join('')}</div>` : '';
  window.NEXD_EQUIPE = { pontoDe, regraPonto };

  /* ---------- 1. Regras de pagamento: faltas e atrasos ---------- */
  const _regras = VIEWS.regras;
  VIEWS.regras = async el => {
    await _regras(el); if (D.view !== 'regras') return;
    const r0 = regraPonto(), tolCfg = D.cfg && D.cfg.tolerancia != null ? +D.cfg.tolerancia : 10, r = { ...r0, tolerancia: (D.fech && D.fech.regrasPonto && D.fech.regrasPonto.tolerancia != null) ? r0.tolerancia : tolCfg };
    const fer = r.feriados.map(d => Q.dBR(d)).join(', ');
    const num = (id, rot, val, suf, step, max) => `<label class="rg-f"><span>${rot}</span><div class="rg-af"><input id="${id}" type="number" min="0"${max ? ` max="${max}"` : ''} step="${step || 1}" inputmode="decimal" value="${+val || 0}">${suf ? `<b>${suf}</b>` : ''}</div></label>`;
    const sec = document.createElement('section'); sec.className = 'rg-sec'; sec.id = 'nqPonto';
    sec.innerHTML = `<div class="rg-sh"><span class="ic" style="background:#FDE8E8;color:#B42318">${ic('ponto2')}</span><div><h3>Faltas e atrasos no bônus</h3><p>Usa o ponto do NEX. Falta é dia combinado sem entrada; atraso é entrada depois da tolerância. Justificativa aceita, folga aprovada e feriado não contam. Não mexe na comissão das vendas nem no valor dos produtos.</p></div></div>
      <div class="rg-sb">
        <label class="rg-sw"><input type="checkbox" id="nqLig"${r.ligado ? ' checked' : ''}><i aria-hidden="true"></i><div><b>Ligar faltas e atrasos no bônus</b><span>Desligado, o ponto não muda nada no que a equipe ganha.</span></div></label>
        <div class="rg-cps">${num('nqPF', 'Cada falta tira', r.pctFalta, '%', 0.5, 100)}${num('nqPA', 'Cada atraso tira', r.pctAtraso, '%', 0.5, 100)}${num('nqTol', 'Tolerância do atraso', r.tolerancia, 'min', 1, 120)}</div>
        <div class="rg-cps">${num('nqMF', 'Perde tudo com quantas faltas', r.maxFaltas, 'faltas', 1, 31)}${num('nqMA', 'Perde tudo com quantos atrasos', r.maxAtrasos, 'atrasos', 1, 31)}<label class="rg-f"><span>Contar a partir de</span><input class="inp" id="nqDes" type="date" value="${esc(r.desde || B.hojeBR())}"></label></div>
        <div class="un" style="margin-top:-4px">Zero em "perde tudo" quer dizer que nunca perde tudo, só o desconto de cada vez. Os dias antes da data de início não contam.</div>
        <div><b style="font-size:13.5px">O desconto vale para</b><div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:6px"><label class="chk"><input type="checkbox" id="nqAM"${r.metas ? ' checked' : ''}>Bônus das metas</label><label class="chk"><input type="checkbox" id="nqAR"${r.ranking ? ' checked' : ''}>Prêmios do ranking</label><label class="chk"><input type="checkbox" id="nqAC"${r.campanhas ? ' checked' : ''}>Prêmios de campanha</label></div></div>
        <label class="rg-f"><span>Feriados e dias sem expediente (não contam falta)</span><textarea class="inp" id="nqFer" rows="2" placeholder="Ex.: 25/12/2026, 01/01/2027">${esc(fer)}</textarea></label>
        <div class="nq-pv" id="nqPrev"></div>
      </div>`;
    const alvo = $$('.rg-grid > div > .rg-sec', el).pop();
    if (alvo) alvo.parentNode.insertBefore(sec, alvo); else el.appendChild(sec);
    const v = id => +($('#' + id, sec) || {}).value || 0;
    const lerFer = () => String($('#nqFer', sec).value || '').split(/[\s,;]+/).map(s => { const m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/); return m ? `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}` : /^\d{4}-\d{2}-\d{2}$/.test(s) ? s : ''; }).filter(Boolean).slice(0, 60);
    const ler = () => Q.regraDe({ ligado: $('#nqLig', sec).checked, desde: $('#nqDes', sec).value || B.hojeBR(), pctFalta: v('nqPF'), pctAtraso: v('nqPA'), tolerancia: v('nqTol'), maxFaltas: v('nqMF'), maxAtrasos: v('nqMA'), metas: $('#nqAM', sec).checked, ranking: $('#nqAR', sec).checked, campanhas: $('#nqAC', sec).checked, feriados: lerFer() });
    const ini = JSON.stringify({ ...r, desde: r.desde || B.hojeBR() });
    const sal = $('#rgSal', el), stx = $('#rgSt', el), sujo = () => JSON.stringify(ler()) !== ini;
    // o botão "Salvar regras" da tela também salva esta parte (um botão só)
    const marca = () => { if (!sal || !sujo()) return; sal.disabled = false; const d0 = $('#rgDes', el); if (d0) d0.disabled = false; if (stx) { stx.classList.add('mud'); stx.querySelector('span').textContent = 'Alterações não salvas'; } };
    const pinta = () => {
      const o = ler();
      const ativos = D.pessoas.filter(p => p.ativo !== false), lin = ativos.map(p => ({ p, pt: pontoDe(p, { ...o, ligado: true }) }));
      $('#nqPrev', sec).innerHTML = `<h4>${o.ligado ? 'Como fica' : 'Se ligar, como ficaria'} ${esc(mesNome(D.mes))} até hoje</h4>${lin.length ? `<div class="tw"><table><thead><tr><th>Pessoa</th><th class="n">Faltas</th><th class="n">Atrasos</th><th class="n">Desconto</th></tr></thead><tbody>${lin.map(x => `<tr><td><b>${esc(x.p.nome || x.p.email)}</b>${diasHtml(x.pt)}</td><td class="n">${x.pt.faltas.length}</td><td class="n">${x.pt.atrasos.length}</td><td class="n">${x.pt.perde ? '<span class="pill bad">Perde tudo</span>' : x.pt.pct ? `<b>${String(x.pt.pct).replace('.', ',')}%</b>` : '<span class="un">nenhum</span>'}</td></tr>`).join('')}</tbody></table></div>` : '<div class="un">Ninguém na equipe ainda.</div>'}<div class="un" style="margin-top:8px">${esc(Q.regraTxt({ ...o, ligado: true }))} Dia com justificativa ainda sem resposta aparece com borda tracejada: responda em Ponto e presença.</div>`;
      marca();
    };
    sec.oninput = sec.onchange = e => { e.stopPropagation(); pinta(); };
    el.addEventListener('input', marca); el.addEventListener('change', marca);
    const salvar = async () => {
      const o = ler();
      await FB.db.collection('nexFechamentos').doc('regrasPonto').set({ ...o, atualizadoEm: agoraISO(), por: meuEmail() });
      if (o.tolerancia !== tolCfg) await FB.db.doc('nexConfig/geral').set({ tolerancia: o.tolerancia, atualizadoEm: agoraISO() }, { merge: true }).catch(() => { });
    };
    if (sal) { const orig = sal.onclick; sal.onclick = async () => { if (sujo()) { try { await salvar(); } catch (e) { toast('Faltas e atrasos: ' + erroTxt(e), true); return; } }
      if (orig) return orig(); toast('Regras salvas.'); await carregar(); if (D.view === 'regras') pintar(); }; }
    else { const b = document.createElement('div'); b.className = 'nq-bar'; b.innerHTML = `<button class="btn" id="nqSal">${ic('ok', 15)}Salvar faltas e atrasos</button>`; $('.rg-sb', sec).appendChild(b);
      $('#nqSal', sec).onclick = async () => { try { await salvar(); toast('Regra salva.'); await carregar(); if (D.view === 'regras') pintar(); } catch (e) { toast(erroTxt(e), true); } }; }
    pinta();
  };

  /* Fechamento: o que o ponto tira e os adiantamentos aprovados do mês */
  const _fechar = VIEWS.fechar;
  VIEWS.fechar = el => {
    _fechar(el);
    const rg = regraPonto(), ad = (D.ped || []).filter(p => p.tipo === 'adiantamento' && p.status === 'aprovado' && String(p.dia || p.criadoEm || '').slice(0, 7) === D.mes);
    if (!rg.ligado && !ad.length) return;
    const lin = D.pessoas.map(p => ({ p, pt: pontoDe(p, rg), ad: ad.filter(x => x.email === p.email) })).filter(x => (rg.ligado && (x.pt.faltas.length || x.pt.atrasos.length || x.pt.abonados.length)) || x.ad.length);
    const box = document.createElement('section'); box.className = 'card';
    box.innerHTML = `<h2>${ic('ponto2')}Ponto e adiantamentos de ${esc(mesNome(D.mes))}</h2><p class="h">${rg.ligado ? `Desconto pelo ponto: ${esc(Q.regraTxt(rg))} ` : ''}${ad.length ? 'Adiantamento aprovado é descontado do que a pessoa recebe no mês. ' : ''}O NEX não movimenta dinheiro: aplique os valores quando pagar por PIX.</p>
      <div class="tw"><table><thead><tr><th>Pessoa</th>${rg.ligado ? '<th class="n">Faltas</th><th class="n">Atrasos</th><th class="n">Desconto no bônus</th>' : ''}<th class="n">Adiantamentos</th></tr></thead><tbody>
      ${lin.map(x => `<tr><td><b>${esc(x.p.nome || x.p.email)}</b>${rg.ligado ? diasHtml(x.pt) : ''}${x.pt.aguardando.length ? `<div class="un">${x.pt.aguardando.length} justificativa(s) sem resposta</div>` : ''}</td>${rg.ligado ? `<td class="n">${x.pt.faltas.length}</td><td class="n">${x.pt.atrasos.length}</td><td class="n">${x.pt.perde ? '<span class="pill bad">Perde o bônus</span>' : x.pt.pct ? `<b>${String(x.pt.pct).replace('.', ',')}%</b>` : '—'}</td>` : ''}<td class="n">${x.ad.length ? `<b>${brl(x.ad.reduce((s, a) => s + (+a.valor || 0), 0))}</b><div class="un">${x.ad.map(a => a.pagoEm ? 'pago' : 'a pagar').join(', ')}</div>` : '—'}</td></tr>`).join('') || `<tr><td colspan="${rg.ligado ? 5 : 2}" class="vazio">Ninguém com falta, atraso ou adiantamento neste mês.</td></tr>`}</tbody></table></div>`;
    el.appendChild(box);
  };

  /* ---------- 3. Pedidos da equipe ---------- */
  let FP = 'pendente';
  VIEWS.pedidos = el => {
    cab('Pedidos da equipe', 'Adiantamento, folga e troca de horário que a equipe pede pelo NEX. A pessoa vê a sua resposta no app. Folga aprovada não conta como falta, e a troca de horário muda o horário daquele dia no ponto.');
    const l = (D.ped || []).filter(p => FP === 'todos' || p.status === FP), n = k => (D.ped || []).filter(p => p.status === k).length;
    const ad = (D.ped || []).filter(p => p.tipo === 'adiantamento' && p.status === 'aprovado' && !p.pagoEm);
    el.innerHTML = avisoQ('nexPedidos') + `<div class="nq-k"><div><small>Aguardando</small><b>${n('pendente')}</b><span>pedidos para responder</span></div><div><small>Aprovados</small><b>${n('aprovado')}</b><span>no total</span></div><div><small>Adiantamentos a pagar</small><b>${brl(ad.reduce((s, a) => s + (+a.valor || 0), 0))}</b><span>${ad.length} aprovado(s) ainda sem pagamento</span></div></div>
      <div class="barra"><div class="nq-tabs" role="tablist">${[['pendente', 'Aguardando'], ['aprovado', 'Aprovados'], ['recusado', 'Recusados'], ['todos', 'Todos']].map(([k, t]) => `<button role="tab" data-fp="${k}" class="${FP === k ? 'on' : ''}" aria-selected="${FP === k}">${t}</button>`).join('')}</div></div>
      ${l.map(p => { const ps = pessoa(p.email), st = Q.PED_ST[p.status] || [p.status, 'mu'], outros = p.tipo === 'folga' ? (D.ped || []).filter(x => x !== p && x.tipo === 'folga' && x.status === 'aprovado' && x.email !== p.email && x.dia <= (p.ate || p.dia) && (x.ate || x.dia) >= p.dia).map(x => pessoa(x.email).nome || x.email) : [];
        return `<div class="lc"><div class="lc-h"><span class="av" style="background:${corDe(ps.nome || p.email)}">${esc(ini(ps.nome || p.email))}</span><div class="t" style="flex:1;min-width:200px"><b>${esc(ps.nome || p.email)}</b> <span class="pill ${st[1]}">${esc(st[0])}</span><div class="un">${esc(Q.PEDIDOS[p.tipo] || p.tipo)} · pedido em ${esc(quando(p.criadoEm))}</div></div>
          ${p.status === 'pendente' ? `<button class="btn bad sm" data-pr="${esc(p.id)}">Recusar</button><button class="btn ok sm" data-pa="${esc(p.id)}">Aprovar</button>` : p.tipo === 'adiantamento' && p.status === 'aprovado' ? (p.pagoEm ? `<span class="pill ok">Pago em ${esc(quando(p.pagoEm))}</span>` : `<button class="btn sec sm" data-pg="${esc(p.id)}">Marcar como pago</button>`) : ''}</div>
          <div class="lc-d"><div><span>${p.tipo === 'adiantamento' ? 'Valor' : 'Quando'}</span><b>${esc(Q.pedidoTxt(p))}</b></div>${p.tipo === 'adiantamento' && (cadDe(p.email) || {}).pix ? `<div><span>PIX da ficha</span><b>${esc(cadDe(p.email).pix)}</b></div>` : ''}${p.tipo === 'horario' && (cadDe(p.email) || {}).horaEntrada ? `<div><span>Horário combinado</span><b>${esc(cadDe(p.email).horaEntrada)} às ${esc(cadDe(p.email).horaSaida || '')}</b></div>` : ''}</div>
          <p style="margin:6px 0 0;font-size:14px">${esc(p.motivo)}</p>${outros.length ? `<div class="alerta wa">${ic('alerta')}<span>Já tem folga aprovada nesse período: ${esc(outros.join(', '))}.</span></div>` : ''}${p.resposta ? `<div class="un" style="margin-top:6px">Sua resposta: ${esc(p.resposta)}</div>` : ''}</div>`; }).join('') || `<div class="card vazio">${FP === 'pendente' ? 'Nenhum pedido aguardando resposta.' : 'Nenhum pedido aqui.'}</div>`}`;
    $$('[data-fp]', el).forEach(b => b.onclick = () => { FP = b.dataset.fp; VIEWS.pedidos(el); });
    const responder = (id, ok) => { const p = D.ped.find(x => x.id === id); if (!p) return;
      janela(ok ? 'Aprovar pedido' : 'Recusar pedido', `<p style="margin:0 0 10px;font-size:14px"><b>${esc(pessoa(p.email).nome || p.email)}</b> · ${esc(Q.PEDIDOS[p.tipo])} · ${esc(Q.pedidoTxt(p))}</p><label class="f w">${ok ? 'Recado para a pessoa (opcional)' : 'Motivo (a pessoa vê no NEX)'}<textarea class="inp" id="pqR" maxlength="300"></textarea></label>${ok && p.tipo === 'adiantamento' ? '<p class="un" style="margin:10px 0 0">Aprovar não faz o PIX: depois de pagar, toque em Marcar como pago. O valor aparece no Fechamento do mês para descontar.</p>' : ''}`,
        `<button class="btn sec" data-x>Voltar</button><button class="btn ${ok ? 'ok' : 'bad'}" data-ok>${ok ? 'Aprovar' : 'Recusar'}</button>`, async (m, fe) => {
          const t = $('#pqR', m).value.trim(); if (!ok && t.length < 3) throw new Error('Escreva o motivo.');
          const o = { status: ok ? 'aprovado' : 'recusado', resposta: t.slice(0, 300), respondidoEm: agoraISO(), respondidoPor: meuEmail() };
          try { await FB.db.collection('nexPedidos').doc(id).update(o); } catch (e) { throw new Error(erroQ(e)); }
          Object.assign(p, o); fe(); toast(ok ? 'Pedido aprovado. A pessoa vê no NEX.' : 'Pedido recusado. A pessoa vê o motivo no NEX.'); pintar(); }); };
    $$('[data-pa]', el).forEach(b => b.onclick = () => responder(b.dataset.pa, true));
    $$('[data-pr]', el).forEach(b => b.onclick = () => responder(b.dataset.pr, false));
    $$('[data-pg]', el).forEach(b => b.onclick = async () => { const p = D.ped.find(x => x.id === b.dataset.pg); if (!p || !(await confirma(`Registrar que você pagou o adiantamento de ${brl(p.valor)} para ${esc(pessoa(p.email).nome || p.email)}?`))) return;
      try { const em = agoraISO(); await FB.db.collection('nexPedidos').doc(p.id).update({ pagoEm: em }); p.pagoEm = em; toast('Adiantamento marcado como pago.'); pintar(); } catch (e) { toast(erroQ(e), true); } });
  };

  /* ---------- 2. Treinamento ---------- */
  const MODELO = {
    titulo: 'Boas-vindas à equipe NEXUM',
    intro: 'Antes de começar, leia os módulos abaixo e faça a prova. Com a nota mínima, o NEX libera tudo para você.',
    modulos: [
      { titulo: 'O que é a NEXUM e o que vendemos', texto: 'A NEXUM tem o NEXUM RH (sistema de RH e ponto para empresas), o NEXUM Recrutamento e Seleção, a NexumCell e o DATACON. Você atende e vende para empresas, sempre com educação e sem prometer o que o sistema não faz.', video: '' },
      { titulo: 'Como funciona o NEX', texto: 'No NEX você lança cada venda, upgrade ou candidato que conseguiu. Só conta depois que a proprietária valida. Lance só o que realmente aconteceu: lançamento falso ou repetido é recusado e pode encerrar o contrato.', video: '' },
      { titulo: 'Ponto, faltas e pedidos', texto: 'Bata a entrada, o intervalo e a saída com o seu rosto. Se faltar ou atrasar, mande a justificativa no NEX no mesmo dia. Folga, troca de horário e adiantamento você pede na aba Pedidos e espera a resposta.', video: '' },
      { titulo: 'Sigilo e dados dos clientes (LGPD)', texto: 'Os dados dos clientes e dos funcionários deles são sigilosos. Não tire print, não mande para fora e não use para nada além do atendimento. Senha é pessoal: nunca passe a sua para ninguém.', video: '' }
    ],
    perguntas: [
      { p: 'Quando um lançamento conta na sua meta?', op: ['Assim que eu lanço', 'Depois que a proprietária valida', 'No fim do mês, sempre', 'Quando o cliente me responde'], c: 1 },
      { p: 'Você faltou por motivo de saúde. O que fazer?', op: ['Nada, a falta some sozinha', 'Mandar a justificativa no NEX, com o comprovante se tiver', 'Bater o ponto no dia seguinte duas vezes', 'Pedir para um colega bater o ponto'], c: 1 },
      { p: 'Um cliente pede a lista de funcionários de outra empresa. Você:', op: ['Manda, se ele for educado', 'Manda só o nome', 'Não manda: os dados são sigilosos', 'Manda por e-mail pessoal'], c: 2 },
      { p: 'Como pedir uma folga?', op: ['Pela aba Pedidos do NEX e esperar a resposta', 'Avisar no grupo e não vir', 'Faltar e justificar depois', 'Combinar com um colega'], c: 0 },
      { p: 'Um colega pede a sua senha para acessar o CRM. Você:', op: ['Passa, porque é colega', 'Não passa: a senha é pessoal', 'Passa só por hoje', 'Anota num papel para ele'], c: 1 }
    ],
    minimo: 4, exigir: 'novos', ativa: false
  };
  const trilhaAtual = () => {
    const t = D.trilha, g = D.trilhaGab;
    if (!t) return null;
    return { ...t, perguntas: (t.perguntas || []).map((q, i) => ({ p: q.p, op: q.op || [], c: g && g.gabarito ? +g.gabarito[i] : -1 })), minimo: (g && g.minimo) || t.minimo || 1 };
  };
  let MODO = 'acomp', RASC = null;
  VIEWS.treino = el => {
    cab('Treinamento', 'Trilha obrigatória com prova para quem entra na equipe. Quem precisa e ainda não passou usa só o Treinamento, o Ponto e o Meu contrato no NEX. Ao passar, o resto do NEX abre na hora e sai o certificado.');
    window.NEXD_EQUIPE.editor = null;
    if (MODO === 'editar') return editor(el);
    const t = trilhaAtual();
    const lin = D.pessoas.map(p => { const k = B.ch(p.email), c = cadDe(p.email) || {}, tr = D.treino[k], prec = Q.precisaTreino(D.trilha, k, c); return { p, k, c, tr, prec }; });
    const nP = lin.filter(x => x.prec && !Q.aprovado(x.tr)).length;
    el.innerHTML = avisoQ('nexTrilha', 'nexTreino', 'trilhaGab') + (!t ? `<section class="card"><h2>${ic('capelo')}Nenhuma trilha ainda</h2><p class="h">Monte os módulos (texto e vídeo) e a prova. Para começar mais rápido, use o modelo pronto e ajuste do seu jeito. Ela só passa a valer quando você ligar.</p><div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn" id="tqMod">${ic('capelo', 15)}Começar com o modelo</button><button class="btn sec" id="tqNova">Começar em branco</button></div></section>`
      : `<div class="nq-k"><div><small>Trilha</small><b style="font-size:17px">${t.ativa === false ? 'Desligada' : 'Valendo'}</b><span>${esc(t.titulo || '')}</span></div><div><small>Conteúdo</small><b>${(t.modulos || []).length} módulo(s)</b><span>${t.perguntas.length} pergunta(s), nota mínima ${t.minimo}</span></div><div><small>Quem precisa</small><b style="font-size:17px">${t.exigir === 'todos' ? 'Toda a equipe' : 'Quem entrar'}</b><span>${t.exigir === 'todos' ? 'menos quem você dispensar' : `com início na ficha a partir de ${esc(dataBR(t.desde))}`}</span></div><div><small>Faltam passar</small><b>${nP}</b><span>de quem precisa</span></div></div>
        <div class="barra"><button class="btn" id="tqEd">${ic('doc', 15)}Editar a trilha</button><span class="sp"></span>${D.trilhaGab ? '' : '<span class="pill wa">As respostas certas não foram salvas: abra Editar a trilha e salve</span>'}</div>
        <section class="card"><h2>${ic('grupo')}Quem fez e quem falta</h2><p class="h">"Exigir" coloca a pessoa na trilha mesmo que ela já esteja na equipe; "Dispensar" tira. "Pedir para refazer" apaga o resultado, e a pessoa volta a usar só o Treinamento até passar de novo.</p>
        <div class="tw"><table><thead><tr><th>Pessoa</th><th>Precisa fazer?</th><th>Resultado</th><th></th></tr></thead><tbody>
        ${lin.map(x => { const tr = x.tr, ex = (D.trilha.exigidos || []).includes(x.k), di = (D.trilha.dispensados || []).includes(x.k);
          return `<tr><td><b>${esc(x.p.nome || x.p.email)}</b><div class="un">${x.c.inicio ? 'início ' + esc(dataBR(x.c.inicio)) : x.c.inicioTeste ? 'teste desde ' + esc(dataBR(x.c.inicioTeste)) : 'sem data de início na ficha'}</div></td>
            <td>${x.prec ? `<span class="pill wa">Sim</span>${ex ? '<div class="un">exigido por você</div>' : ''}` : `<span class="pill mu">Não</span>${di ? '<div class="un">dispensado por você</div>' : ''}`}</td>
            <td>${tr ? (tr.status === 'aprovado' ? `<span class="pill ok">Aprovado</span><div class="un">${+tr.acertos || 0} de ${+tr.total || 0} · ${esc(quando(tr.em))}</div>` : `<span class="pill bad">Não passou</span><div class="un">${+tr.acertos || 0} de ${+tr.total || 0} · ${+tr.tentativas || 1} tentativa(s)</div>`) : '<span class="un">não fez</span>'}</td>
            <td class="n" style="white-space:nowrap">${x.prec ? `<button class="btn sec sm" data-tdi="${esc(x.k)}">Dispensar</button>` : `<button class="btn sec sm" data-tex="${esc(x.k)}">Exigir</button>`} ${tr ? `<button class="btn sec sm" data-trf="${esc(x.k)}">Pedir para refazer</button>` : ''} ${Q.aprovado(tr) ? `<button class="btn sec sm" data-tce="${esc(x.k)}">${ic('cert', 14)}Certificado</button>` : ''}</td></tr>`; }).join('') || '<tr><td colspan="4" class="vazio">Ninguém na equipe ainda.</td></tr>'}</tbody></table></div></section>`);
    const ab = m => { RASC = m; MODO = 'editar'; VIEWS.treino(el); };
    window.NEXD_EQUIPE.abrirEditor = () => ab(t ? JSON.parse(JSON.stringify(t)) : { titulo: 'Treinamento da equipe NEXUM', intro: '', modulos: [], perguntas: [], minimo: 1, exigir: 'novos', ativa: false });
    const nv = { titulo: '', intro: '', modulos: [{ titulo: '', texto: '', video: '' }], perguntas: [{ p: '', op: ['', ''], c: 0 }], minimo: 1, exigir: 'novos', ativa: false };
    if ($('#tqMod', el)) $('#tqMod', el).onclick = () => ab(JSON.parse(JSON.stringify(MODELO)));
    if ($('#tqNova', el)) $('#tqNova', el).onclick = () => ab(nv);
    if ($('#tqEd', el)) $('#tqEd', el).onclick = () => ab(JSON.parse(JSON.stringify(t)));
    const lista = async (campo, k, add) => { const l = (D.trilha[campo] || []).filter(x => x !== k), outro = campo === 'exigidos' ? 'dispensados' : 'exigidos', l2 = (D.trilha[outro] || []).filter(x => x !== k);
      if (add) l.push(k); try { await FB.db.doc('nexTrilha/atual').set({ [campo]: l.slice(0, 200), [outro]: l2, atualizadoEm: agoraISO() }, { merge: true }); D.trilha[campo] = l; D.trilha[outro] = l2; pintar(); } catch (e) { toast(erroQ(e), true); } };
    $$('[data-tex]', el).forEach(b => b.onclick = () => lista('exigidos', b.dataset.tex, true));
    $$('[data-tdi]', el).forEach(b => b.onclick = () => lista('dispensados', b.dataset.tdi, true));
    $$('[data-trf]', el).forEach(b => b.onclick = async () => { const x = lin.find(y => y.k === b.dataset.trf); if (!(await confirma(`Apagar o resultado de ${esc(x.p.nome || x.p.email)}? A pessoa faz a prova de novo e, até passar, usa só o Treinamento, o Ponto e o Meu contrato no NEX.`))) return;
      try { await FB.db.collection('nexTreino').doc(x.k).delete(); delete D.treino[x.k]; if (!x.prec) await lista('exigidos', x.k, true); else pintar(); toast('Resultado apagado. A pessoa faz a prova de novo.'); } catch (e) { toast(erroQ(e), true); } });
    $$('[data-tce]', el).forEach(b => b.onclick = () => { if (!Q.imprimirCert(D.treino[b.dataset.tce], D.trilha)) toast('Libere as janelas do navegador para abrir o certificado.', true); });
  };
  function editor(el) {
    const t = RASC;
    const modH = (m, i) => `<div class="nq-mod" data-mi="${i}"><div class="nq-mod-h"><b>Módulo ${i + 1}</b><button type="button" class="nq-ib" data-mup aria-label="Subir">${ic('subir')}</button><button type="button" class="nq-ib" data-mdn aria-label="Descer">${ic('descer')}</button><button type="button" class="nq-ib" data-mx aria-label="Tirar este módulo">${ic('lixo')}</button></div>
      <label class="f">Título<input class="inp" data-mt maxlength="80" value="${esc(m.titulo)}"></label><label class="f">Texto<textarea class="inp" data-mtx maxlength="3000" rows="4">${esc(m.texto)}</textarea></label><label class="f">Link do vídeo (opcional)<input class="inp" data-mv maxlength="300" placeholder="https:// (YouTube ou a página de aulas do NEXUM RH)" value="${esc(m.video || '')}"></label></div>`;
    const pergH = (q, i) => `<div class="nq-mod" data-qi="${i}"><div class="nq-mod-h"><b>Pergunta ${i + 1}</b><button type="button" class="nq-ib" data-qx aria-label="Tirar esta pergunta">${ic('lixo')}</button></div>
      <label class="f">Pergunta<input class="inp" data-qp maxlength="200" value="${esc(q.p)}"></label><div class="f">Respostas (marque a certa)<div style="display:grid;gap:6px">${[0, 1, 2, 3].map(j => `<label class="nq-op"><input type="radio" name="qc${i}" data-qc="${j}"${+q.c === j ? ' checked' : ''} aria-label="Resposta ${j + 1} é a certa"><input class="inp" data-qo="${j}" maxlength="120" placeholder="${j < 2 ? 'Resposta ' + (j + 1) : 'Resposta ' + (j + 1) + ' (opcional)'}" value="${esc(q.op[j] || '')}"></label>`).join('')}</div></div></div>`;
    el.innerHTML = avisoQ('nexTrilha', 'trilhaGab') + `<section class="card"><h2>${ic('capelo')}Trilha</h2><div class="fg"><label class="f w">Título<input class="inp" id="teT" maxlength="80" value="${esc(t.titulo || '')}"></label><label class="f w">Texto de boas-vindas<textarea class="inp" id="teI" maxlength="600" rows="2">${esc(t.intro || '')}</textarea></label>
      <label class="f">Quem precisa fazer<select class="sel" id="teE"><option value="novos"${t.exigir !== 'todos' ? ' selected' : ''}>Só quem entrar a partir de agora</option><option value="todos"${t.exigir === 'todos' ? ' selected' : ''}>Toda a equipe, inclusive quem já está</option></select></label>
      <label class="f">Nota mínima (acertos)<input class="inp" id="teM" type="number" min="1" step="1" value="${+t.minimo || 1}"></label>
      <label class="chk" style="grid-column:1/-1"><input type="checkbox" id="teA"${t.ativa !== false ? ' checked' : ''}><span><b>Trilha valendo</b><span class="un" style="display:block">Desligada, ninguém precisa fazer e o NEX não bloqueia nada.</span></span></label></div></section>
      <section class="card"><h2>${ic('video')}Módulos</h2><p class="h">Texto e, se quiser, um vídeo. O link do YouTube aparece como vídeo no NEX; outro link (como a página de aulas do NEXUM RH) abre em outra aba.</p><div id="teMods">${(t.modulos || []).map(modH).join('')}</div><button type="button" class="btn sec sm" id="teMA">${ic('mais', 14)}Adicionar módulo</button></section>
      <section class="card"><h2>${ic('lista')}Prova</h2><p class="h">Até ${Q.MAXP} perguntas, de 2 a 4 respostas cada. A pessoa não vê qual errou, só quantas acertou. Pode tentar de novo depois de 5 minutos.</p><div id="teQs">${(t.perguntas || []).map(pergH).join('')}</div><button type="button" class="btn sec sm" id="teQA">${ic('mais', 14)}Adicionar pergunta</button></section>
      <div class="nq-bar" style="position:sticky;bottom:0;background:var(--bg,#F4F6FB);padding:12px 0"><span class="nq-st" id="teSt"></span><button class="btn sec" id="teV">Voltar sem salvar</button><button class="btn" id="teS">${ic('ok', 15)}Salvar a trilha</button></div>`;
    const lerTudo = () => ({ titulo: $('#teT', el).value.trim().slice(0, 80), intro: $('#teI', el).value.trim().slice(0, 600), exigir: $('#teE', el).value, minimo: Math.max(1, Math.round(+$('#teM', el).value || 1)), ativa: $('#teA', el).checked,
      modulos: $$('[data-mi]', el).map(d => ({ titulo: $('[data-mt]', d).value.trim().slice(0, 80), texto: $('[data-mtx]', d).value.trim().slice(0, 3000), video: $('[data-mv]', d).value.trim().slice(0, 300) })),
      perguntas: $$('[data-qi]', el).map(d => { const op = [0, 1, 2, 3].map(j => $(`[data-qo="${j}"]`, d).value.trim().slice(0, 120)), sel = $$('[data-qc]', d).find(r => r.checked); return { p: $('[data-qp]', d).value.trim().slice(0, 200), op, c: sel ? +sel.dataset.qc : -1 }; }) });
    const re = () => { RASC = lerTudo(); editor(el); };
    // para outros arquivos acrescentarem módulos sem perder o que já foi digitado (ex.: nex-dono-videos-23dez.js)
    window.NEXD_EQUIPE.editor = { ler: lerTudo, por: o => { RASC = o; editor(el); } };
    $('#teMA', el).onclick = () => { const o = lerTudo(); if (o.modulos.length >= 20) return toast('No máximo 20 módulos.', true); o.modulos.push({ titulo: '', texto: '', video: '' }); RASC = o; editor(el); };
    $('#teQA', el).onclick = () => { const o = lerTudo(); if (o.perguntas.length >= Q.MAXP) return toast(`No máximo ${Q.MAXP} perguntas.`, true); o.perguntas.push({ p: '', op: ['', '', '', ''], c: 0 }); RASC = o; editor(el); };
    $$('[data-mx]', el).forEach(b => b.onclick = () => { b.closest('[data-mi]').remove(); re(); });
    $$('[data-qx]', el).forEach(b => b.onclick = () => { b.closest('[data-qi]').remove(); re(); });
    $$('[data-mup],[data-mdn]', el).forEach(b => b.onclick = () => { const o = lerTudo(), i = +b.closest('[data-mi]').dataset.mi, j = b.hasAttribute('data-mup') ? i - 1 : i + 1; if (j < 0 || j >= o.modulos.length) return; [o.modulos[i], o.modulos[j]] = [o.modulos[j], o.modulos[i]]; RASC = o; editor(el); });
    $('#teV', el).onclick = () => { MODO = 'acomp'; RASC = null; VIEWS.treino(el); };
    $('#teS', el).onclick = async () => {
      const o = lerTudo(), st = $('#teSt', el), b = $('#teS', el); st.textContent = '';
      const mods = o.modulos.filter(m => m.titulo || m.texto || m.video), qs = o.perguntas.map(q => { const op = q.op.filter(Boolean), c = q.op[q.c] ? op.indexOf(q.op[q.c]) : -1; return { p: q.p, op, c }; });
      const erro = !o.titulo ? 'Dê um título para a trilha.' : !mods.length ? 'Coloque pelo menos um módulo.' : mods.some(m => !m.titulo) ? 'Todo módulo precisa de um título.' : mods.some(m => m.video && !B.linkOk(m.video)) ? 'O link do vídeo precisa começar com https://' : !qs.length ? 'Coloque pelo menos uma pergunta.' : qs.some(q => !q.p) ? 'Toda pergunta precisa do texto.' : qs.some(q => q.op.length < 2) ? 'Toda pergunta precisa de pelo menos 2 respostas.' : qs.some(q => q.c < 0) ? 'Marque a resposta certa de cada pergunta.' : o.minimo > qs.length ? `A nota mínima não pode passar de ${qs.length} (o número de perguntas).` : '';
      if (erro) { st.innerHTML = `<b style="color:var(--bad)">${esc(erro)}</b>`; return; }
      b.disabled = true; b.textContent = 'Salvando…';
      const ant = D.trilha || {}, versao = (+ant.versao || 0) + 1;
      const pub = { titulo: o.titulo, intro: o.intro, exigir: o.exigir, ativa: o.ativa, minimo: o.minimo, total: qs.length, versao, modulos: mods, perguntas: qs.map(q => ({ p: q.p, op: q.op })),
        desde: o.exigir === 'novos' ? (ant.exigir === 'novos' && ant.desde ? ant.desde : B.hojeBR()) : (ant.desde || B.hojeBR()), exigidos: ant.exigidos || [], dispensados: ant.dispensados || [], atualizadoEm: agoraISO(), por: meuEmail() };
      try { const lote = FB.db.batch(); lote.set(FB.db.doc('nexTrilha/atual'), pub); lote.set(FB.db.doc('nexConfig/trilha'), { gabarito: Q.preencher(qs.map(q => q.c)), minimo: o.minimo, total: qs.length, versao, atualizadoEm: agoraISO() }); await lote.commit();
        MODO = 'acomp'; RASC = null; toast(o.ativa ? 'Trilha salva e valendo.' : 'Trilha salva. Ela está desligada: ligue quando quiser que valha.'); await carregar(); if (D.view === 'treino') pintar();
      } catch (e) { b.disabled = false; b.innerHTML = `${ic('ok', 15)}Salvar a trilha`; st.innerHTML = `<b style="color:var(--bad)">${esc(erroQ(e))}</b>`; }
    };
  }

  /* Ponto e presença: folga e troca de horário aprovadas aparecem no dia */
  const _ponto = VIEWS.ponto;
  VIEWS.ponto = el => {
    _ponto(el); const dia = D.diaPonto, l = (D.ped || []).filter(p => p.status === 'aprovado' && ((p.tipo === 'folga' && p.dia <= dia && (p.ate || p.dia) >= dia) || (p.tipo === 'horario' && p.dia === dia)));
    if (!l.length) return; const box = document.createElement('div'); box.className = 'alerta'; box.style.cssText = 'background:#EEF3FF;color:#1E3A8A;margin-bottom:12px';
    box.innerHTML = `${ic('pedido')}<span>Pedidos aprovados para ${esc(dataBR(dia))}: ${l.map(p => `<b>${esc(pessoa(p.email).nome || p.email)}</b> ${p.tipo === 'folga' ? 'de folga' : `com horário das ${esc(p.entrada)} às ${esc(p.saida)}`}`).join('; ')}.</span>`;
    const sec = $$('section.card', el).pop(); if (sec) sec.parentNode.insertBefore(box, sec); else el.prepend(box);
  };
})();
