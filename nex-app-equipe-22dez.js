/* =====================================================================
   NEX app (22/12): faltas e atrasos no bônus, treinamento com prova e pedidos da equipe
   - Meu bônus: quanto o ponto do mês tira do bônus, pela regra que a proprietária liga no NEX dono
     (nexFechamentos/regrasPonto). Como eu ganho mostra a regra.
   - Treinamento: módulos e prova. Quem precisa e ainda não passou usa só o Treinamento, o Ponto e o Meu contrato;
     ao passar, o resto do NEX abre e sai o certificado. As regras do Firestore conferem a nota.
   - Pedidos: adiantamento, folga e troca de horário, com a resposta da proprietária e um aviso quando ela responde.
   Usa nex-equipe-base-22dez.js e as leituras do nex-app.js (NEXA_PONTO).
   Para voltar como era: tirar a linha <script src="nex-app-equipe-22dez.js"> do nex.html.
   ===================================================================== */
(function () {
  'use strict';
  if (typeof N === 'undefined' || !window.NEX_TABS || !window.NEXEQ || !window.NEXA_PONTO) return;
  var Q = window.NEXEQ, P = window.NEXA_PONTO, B = window.NEXB, NA = P.NA;
  var EQ = { bloq: false, trilha: null, treino: null };
  var svg = function (p) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + p + '</svg>'; };
  Object.assign(IC, {
    pedido: svg('<path d="M4 4h16v12H8l-4 4z"/><path d="M8 9h8M8 12h5"/>'),
    capelo: svg('<path d="m2 9 10-5 10 5-10 5z"/><path d="M6 11v5c0 1.5 2.7 3 6 3s6-1.5 6-3v-5M22 9v6"/>'),
    cert: svg('<circle cx="12" cy="9" r="6"/><path d="m8.5 14-1.5 7 5-3 5 3-1.5-7"/>'),
    video: svg('<rect x="3" y="5" width="14" height="14" rx="2"/><path d="m17 10 4-2v8l-4-2"/>'),
    prova: svg('<path d="M9 6h11M9 12h11M9 18h11"/><path d="m4 6 1 1 2-2M4 12l1 1 2-2M4 18l1 1 2-2"/>')
  });
  var css = document.createElement('style');
  css.textContent = [
    '.nq-pt{display:grid;grid-template-columns:auto 1fr;gap:14px;align-items:center}.nq-pt .ic{width:44px;height:44px;border-radius:14px;display:grid;place-items:center;background:#FDE8E8;color:#B42318}.nq-pt .ic.ok{background:var(--ok-s);color:var(--ok)}.nq-pt .ic svg{width:22px;height:22px}',
    '.nq-pt b.big{font-size:20px;display:block}.nq-dias{display:flex;flex-wrap:wrap;gap:5px;margin-top:10px}.nq-dias span{font-size:12px;font-weight:600;border-radius:8px;padding:3px 8px;background:#FDE8E8;color:#B42318}.nq-dias span.at{background:var(--warn-s);color:#93370D}',
    '.nq-vals{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin-top:12px}.nq-vals>div{background:#F7F9FD;border-radius:14px;padding:12px}.nq-vals small{display:block;font-size:11px;font-weight:700;letter-spacing:.06em;color:var(--muted);text-transform:uppercase}.nq-vals b{font-size:18px}',
    '.nq-mod{border:1px solid var(--line);border-radius:16px;margin-bottom:10px;overflow:hidden;background:#fff}.nq-mod>button{all:unset;cursor:pointer;display:flex;gap:12px;align-items:center;width:100%;box-sizing:border-box;padding:14px 16px}',
    '.nq-mod .n{width:30px;height:30px;border-radius:50%;display:grid;place-items:center;background:#EEF3FF;color:#1A5CFF;font-weight:700;font-size:13px;flex:none}.nq-mod .n.ok{background:var(--ok-s);color:var(--ok)}.nq-mod .n svg{width:16px;height:16px}.nq-mod .tt{flex:1;font-weight:700;font-size:14.5px}',
    '.nq-mod .cp{padding:0 16px 16px 58px;font-size:14px;line-height:1.6;white-space:pre-wrap}.nq-yt{position:relative;padding-top:56.25%;border-radius:14px;overflow:hidden;background:#0A1733;margin-top:10px}.nq-yt iframe{position:absolute;inset:0;width:100%;height:100%;border:0}',
    '.nq-q{border:1px solid var(--line);border-radius:16px;padding:14px 16px;margin-bottom:10px;background:#fff}.nq-q>b{display:block;margin-bottom:8px;font-size:14.5px}.nq-q label{display:flex;gap:10px;align-items:flex-start;padding:9px 10px;border-radius:11px;cursor:pointer;font-size:14px}.nq-q label:hover{background:#F5F7FC}.nq-q input{width:18px;height:18px;margin-top:1px;flex:none;accent-color:var(--azul)}',
    '.nq-prog{height:8px;border-radius:99px;background:#EEF1F7;overflow:hidden;margin:8px 0 4px}.nq-prog i{display:block;height:100%;background:linear-gradient(90deg,#1A5CFF,#4F86FF);border-radius:99px}',
    '.nq-cert{display:flex;gap:14px;align-items:center;flex-wrap:wrap;background:linear-gradient(135deg,#0A1733,#123A9C);color:#fff;border-radius:20px;padding:20px}.nq-cert .ic{width:52px;height:52px;border-radius:16px;background:rgba(255,255,255,.14);display:grid;place-items:center}.nq-cert .ic svg{width:26px;height:26px;color:#F5C451}.nq-cert div.t{flex:1;min-width:200px}.nq-cert small{color:#C3D2F5}',
    '.nq-fg{display:grid;grid-template-columns:1fr 1fr;gap:12px}.nq-fg .w{grid-column:1/-1}.nq-fg label{display:flex;flex-direction:column;gap:5px;font-size:12.5px;font-weight:600;color:var(--muted)}@media(max-width:600px){.nq-fg{grid-template-columns:1fr}}',
    '.nq-tipos{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.nq-tipos button{all:unset;cursor:pointer;border:1.5px solid var(--line);border-radius:14px;padding:12px 8px;text-align:center;font-size:13px;font-weight:600;color:var(--navy);display:flex;flex-direction:column;align-items:center;gap:6px}.nq-tipos button svg{width:22px;height:22px;color:#1A5CFF}.nq-tipos button.on{border-color:#1A5CFF;background:#F3F6FF}'
  ].join('');
  document.head.appendChild(css);

  var eu = P.eu, dono = P.dono, perm = P.perm;
  var docs = function (s) { return s.docs.map(function (d) { var o = d.data(); o.id = d.id; return o; }); };
  async function ler(k, fn) { if (k in NA.c) return NA.c[k]; try { NA.c[k] = await fn(); } catch (e) { NA.c[k] = { erro: e }; } return NA.c[k]; }
  var regra = function () { return ler('eq:regra', async function () { var s = await FB.db.collection('nexFechamentos').doc('regrasPonto').get(); return Q.regraDe(s.exists ? s.data() : {}); }); };
  var meusPed = function () { return ler('eq:ped', async function () { return docs(await FB.db.collection('nexPedidos').where('email', '==', eu().email).get()).sort(function (a, b) { return String(b.criadoEm || '').localeCompare(String(a.criadoEm || '')); }); }); };
  var trilha = function () { return ler('eq:tri', async function () { var s = await FB.db.collection('nexTrilha').doc('atual').get(); return s.exists ? s.data() : null; }); };
  var meuTreino = function () { return ler('eq:tre', async function () { var s = await FB.db.collection('nexTreino').doc(B.ch(eu().email)).get(); return s.exists ? s.data() : null; }); };
  var ok = function (x) { return x && !x.erro; };
  var LIVRES = ['treino', 'ponto', 'contrato'];

  /* ---------- abas ---------- */
  var iC = ABAS.findIndex(function (a) { return a[0] === 'contrato'; });
  ABAS.splice(iC >= 0 ? iC + 1 : ABAS.length, 0, ['pedidos', 'Pedidos', 'pedido'], ['treino', 'Treinamento', 'capelo']);
  try { var t0 = sessionStorage.getItem('nex:aba'); if (t0 === 'pedidos' || t0 === 'treino') N.tab = t0; } catch (e) { }

  // bloqueio do treinamento: lido junto com o painel, antes de pintar
  async function calcBloq() {
    EQ.bloq = false; if (!FB.auth.currentUser || dono() || N.quem) return;
    var r = await Promise.all([trilha(), meuTreino(), P.meuCad()]);
    if (!ok(r[0]) || !r[0]) return; EQ.trilha = r[0]; EQ.treino = ok(r[1]) ? r[1] : null;
    if (r[1] && r[1].erro) return; // sem as regras novas o NEX não bloqueia ninguém
    EQ.bloq = Q.precisaTreino(r[0], B.ch(eu().email), ok(r[2]) ? r[2] : {}) && !Q.aprovado(EQ.treino);
  }
  if (typeof extrasCarregar === 'function') { var _ex = extrasCarregar; extrasCarregar = async function (d) { await _ex.apply(this, arguments); try { await calcBloq(); } catch (e) { EQ.bloq = false; } }; }

  var _casca = casca;
  casca = function () {
    if (EQ.bloq && LIVRES.indexOf(N.tab) < 0) N.tab = 'treino';
    _casca.apply(this, arguments);
    var side = $('.side'), ct = side && side.querySelector('[data-ab2="contrato"]');
    if (ct) ['treino', 'pedidos'].forEach(function (k) { var b = side.querySelector('.nv[data-ab2="' + k + '"]'); if (b) ct.after(b); });
    if (EQ.bloq) {
      $$('[data-ab2]').forEach(function (b) { if (LIVRES.indexOf(b.dataset.ab2) < 0) b.remove(); });
      if (side) { $$('.gr', side).forEach(function (g) { var n = g.nextElementSibling; if (!n || !n.classList.contains('nv')) g.remove(); }); }
      var bn = $('.bnav'); if (bn) { var m = $('#bmais'); bn.innerHTML = ''; [['treino', 'Treinamento', 'capelo'], ['ponto', 'Ponto', 'relogio'], ['contrato', 'Contrato', 'doc']].forEach(function (x) { var b = document.createElement('button'); b.dataset.ab2 = x[0]; b.className = N.tab === x[0] ? 'on' : ''; b.innerHTML = (IC[x[2]] || '') + x[1]; b.onclick = function () { irAba(x[0]); }; bn.appendChild(b); }); if (m) { m.classList.remove('on'); bn.appendChild(m); } }
      var sel = $('#mes'); if (sel) sel.style.display = 'none';
    } else {
      // pedido respondido e ainda não visto: número na aba
      var n = novidades().length; if (n) $$('[data-ab2="pedidos"]').forEach(function (b) { if (!b.querySelector('.bd2')) b.insertAdjacentHTML('beforeend', '<span class="bd2">' + n + '</span>'); });
    }
  };

  /* ---------- 1. Meu bônus e Como eu ganho ---------- */
  async function pontoMeu(mes) {
    var r = await Promise.all([regra(), P.minhasBatidas(), P.minhasJust(), P.meuCad(), meusPed()]);
    if (!ok(r[0]) || !r[0].ligado) return null; if (r.slice(1).some(function (x) { return !ok(x); })) return { erro: true };
    return Q.pontoMes({ mes: mes, batidas: r[1], justs: r[2], cad: r[3], regra: r[0], pedidos: r[4] });
  }
  var _bonus = window.NEX_TABS.bonus || tBonus;
  window.NEX_TABS.bonus = function (el) {
    _bonus(el); if (dono() || N.quem) return;
    var mes = N.d.mes; pontoMeu(mes).then(function (pt) {
      if (!pt || pt.erro || N.tab !== 'bonus' || N.d.mes !== mes || el.querySelector('[data-nqpt]')) return;
      var M = typeof modelo === 'function' ? modelo(N.d) : null, r = pt.regra, temDesc = pt.pct > 0, aberto = N.d.passou < N.d.diasMes;
      var dias = pt.faltas.map(function (f) { return '<span>Falta ' + ddmm(f.dia) + (f.aguardando ? ' (justificativa aguardando)' : '') + '</span>'; }).concat(pt.atrasos.map(function (f) { return '<span class="at">Atraso ' + ddmm(f.dia) + ' · ' + f.min + ' min' + (f.aguardando ? ' (aguardando)' : '') + '</span>'; })).join('');
      var vals = M && r.metas && temDesc ? '<div class="nq-vals"><div><small>Bônus das metas agora</small><b>' + brl(Q.aplicar(M.bAt, pt)) + '</b><div class="u" style="font-size:12px;color:var(--muted)">era ' + brl(M.bAt) + '</div></div>' + (aberto ? '<div><small>No ritmo, com o desconto</small><b>' + brl(Q.aplicar(M.bPr, pt)) + '</b><div style="font-size:12px;color:var(--muted)">era ' + brl(M.bPr) + '</div></div>' : '') + '</div>' : '';
      var sec = document.createElement('section'); sec.className = 'card'; sec.setAttribute('data-nqpt', '1'); sec.style.marginTop = '16px';
      sec.innerHTML = '<div class="nq-pt"><span class="ic' + (temDesc ? '' : ' ok') + '">' + svgI('relogio', 'currentColor', 22) + '</span><div><small style="font-size:11.5px;font-weight:700;letter-spacing:.06em;color:var(--muted);text-transform:uppercase">Ponto e bônus</small><b class="big">'
        + (pt.perde ? 'Você perde ' + esc(Q.alcanceTxt(r)) + ' deste mês' : temDesc ? 'Desconto de ' + String(pt.pct).replace('.', ',') + '%' : 'Nenhum desconto pelo ponto') + '</b><span style="font-size:13px;color:var(--muted)">' + pt.faltas.length + ' falta(s) e ' + pt.atrasos.length + ' atraso(s) em ' + esc(mesNome(mes)) + (temDesc && !pt.perde ? ', tirados ' + esc(Q.alcanceDe(r)) : '') + '.</span></div></div>'
        + (dias ? '<div class="nq-dias">' + dias + '</div>' : '') + vals
        + '<p class="nota">' + esc(Q.regraTxt(r)) + (pt.faltas.length + pt.atrasos.length ? ' Faltou ou atrasou com motivo? Mande a justificativa na aba Ponto: se a proprietária aceitar, o dia sai da conta.' : '') + '</p>';
      var nota = el.querySelector('.nota'); if (nota) nota.parentNode.insertBefore(sec, nota); else el.appendChild(sec);
    });
  };
  var _regras = window.NEX_TABS.regras || tRegras;
  window.NEX_TABS.regras = function (el) {
    _regras(el); regra().then(function (r) { if (!ok(r) || !r.ligado || N.tab !== 'regras') return; var s = el.querySelector('#s-regras') || el.querySelector('.card'); if (!s || s.querySelector('[data-nqrg]')) return;
      var d = document.createElement('div'); d.className = 'regra'; d.setAttribute('data-nqrg', '1'); d.innerHTML = '<b>Faltas e atrasos</b><span>' + esc(Q.regraTxt(r)) + '</span>'; s.appendChild(d); });
  };

  /* ---------- 2. Pedidos ---------- */
  var vistoK = function (p) { return 'nex:ped:' + p.id + ':' + p.status; };
  var visto = function (p) { try { return !!localStorage.getItem(vistoK(p)); } catch (e) { return true; } };
  var marcarVisto = function (l) { try { l.forEach(function (p) { localStorage.setItem(vistoK(p), '1'); }); } catch (e) { } };
  function novidades() { var l = NA.c['eq:ped']; return ok(l) && Array.isArray(l) ? l.filter(function (p) { return (p.status === 'aprovado' || p.status === 'recusado') && !visto(p); }) : []; }
  var stP = function (s) { var x = Q.PED_ST[s] || [s, 'mu']; return '<span class="nxa-st ' + x[1] + '">' + esc(x[0]) + '</span>'; };
  async function tPedidos(el) {
    cabecalho('Pedidos', 'Peça adiantamento, folga ou troca de horário. A proprietária responde no NEX dono e você vê a resposta aqui.');
    if (dono() && !N.quem) { el.innerHTML = P.donoCard('Os pedidos da equipe você responde no NEX dono, em Pedidos da equipe'); return ligarTopo(el); }
    if (N.quem) { el.innerHTML = barraTopo() + '<div class="card vazio">Os pedidos de cada pessoa ficam no NEX dono.</div>'; return ligarTopo(el); }
    el.innerHTML = barraTopo() + '<div class="sk" style="height:180px"></div>'; ligarTopo(el);
    var l = await meusPed(); if (N.tab !== 'pedidos' || !$('#corpo')) return;
    if (!ok(l)) { el.innerHTML = barraTopo() + (perm(l.erro) ? '<div class="card vazio">Os pedidos pelo NEX ainda não foram liberados. Avise a proprietária.</div>' : '<div class="card vazio">Não foi possível carregar agora. Toque em Atualizar.</div>'); return ligarTopo(el); }
    var pend = l.filter(function (p) { return p.status === 'pendente'; }).length;
    el.innerHTML = barraTopo('<button class="btn sm" id="pqN">' + svgI('lanc', '#fff', 15) + 'Novo pedido</button>')
      + '<div class="nxa-k"><div><small>Aguardando</small><b>' + pend + '</b><span>a proprietária responde</span></div><div><small>Aprovados</small><b>' + l.filter(function (p) { return p.status === 'aprovado'; }).length + '</b><span>no total</span></div><div><small>Recusados</small><b>' + l.filter(function (p) { return p.status === 'recusado'; }).length + '</b><span>no total</span></div></div>'
      + '<section class="card"><div class="sec" style="margin-top:0">' + svgI('pedido', '#1A5CFF') + ' Meus pedidos</div>'
      + (l.map(function (p) { var novo = (p.status === 'aprovado' || p.status === 'recusado') && !visto(p); return '<div class="nxa-l"><div class="t"><b>' + esc(Q.PEDIDOS[p.tipo] || p.tipo) + (novo ? ' <span class="nxa-st wa">Resposta nova</span>' : '') + '</b><div class="u">' + esc(Q.pedidoTxt(p)) + ' · pedido em ' + esc(ddmm(String(p.criadoEm || '').slice(0, 10))) + '</div><div class="u">' + esc(p.motivo) + '</div>' + (p.resposta ? '<div class="u" style="color:var(--navy)"><b>Resposta:</b> ' + esc(p.resposta) + '</div>' : '') + (p.tipo === 'adiantamento' && p.status === 'aprovado' ? '<div class="u">' + (p.pagoEm ? 'A proprietária marcou como pago.' : 'Aprovado: a proprietária faz o PIX e desconta no pagamento do mês.') + '</div>' : '') + '</div><div style="text-align:right">' + stP(p.status) + (p.status === 'pendente' ? '<div><button class="btn sec sm" data-pqx="' + esc(p.id) + '" style="margin-top:6px">Cancelar</button></div>' : '') + '</div></div>'; }).join('') || '<div class="vazio" style="padding:14px">Você ainda não fez nenhum pedido.</div>')
      + '</section><p class="nota">Folga aprovada não conta como falta, e a troca de horário muda o horário daquele dia no ponto. O adiantamento é descontado do que você recebe no mês.</p>';
    ligarTopo(el); marcarVisto(novidades()); $$('[data-ab2="pedidos"] .bd2').forEach(function (x) { x.remove(); });
    $('#pqN', el).onclick = function () { novoPedido(function () { delete NA.c['eq:ped']; tPedidos(el); }); };
    $$('[data-pqx]', el).forEach(function (b) { b.onclick = async function () { if (!confirm('Cancelar este pedido?')) return; b.disabled = true; try { await FB.db.collection('nexPedidos').doc(b.dataset.pqx).update({ status: 'cancelado', canceladoEm: new Date().toISOString() }); delete NA.c['eq:ped']; toast('Pedido cancelado.'); tPedidos(el); } catch (e) { b.disabled = false; toast('Não foi possível cancelar agora.', true); } }; });
  }
  function novoPedido(depois) {
    var hoje = B.hojeBR(), tipo = 'folga';
    janelaNx('Novo pedido', '<div class="nq-tipos" role="radiogroup" aria-label="O que você quer pedir">' + [['folga', 'Folga', 'cal'], ['horario', 'Troca de horário', 'relogio'], ['adiantamento', 'Adiantamento', 'moeda']].map(function (x) { return '<button type="button" role="radio" data-tp="' + x[0] + '" aria-checked="' + (x[0] === tipo) + '" class="' + (x[0] === tipo ? 'on' : '') + '">' + IC[x[2]] + x[1] + '</button>'; }).join('') + '</div>'
      + '<div class="nq-fg" style="margin-top:14px" id="pqF"></div><label class="f w" style="display:flex;flex-direction:column;gap:5px;font-size:12.5px;font-weight:600;color:var(--muted);margin-top:12px">Motivo<textarea class="inp" id="pqM" maxlength="500" rows="3" placeholder="Explique o motivo do pedido"></textarea></label><div class="err" id="cpErr"></div>',
      '<button class="btn sec" data-x>Cancelar</button><button class="btn" data-ok>Enviar pedido</button>', async function (m, fechar) {
        var u = eu(), mot = $('#pqM', m).value.trim(), g = function (id) { var x = $('#' + id, m); return x ? x.value.trim() : ''; };
        var o = { email: u.email, uid: u.uid, nome: String((N.d.eu && N.d.eu.nome) || '').slice(0, 120), tipo: tipo, dia: g('pqD'), motivo: mot.slice(0, 500), status: 'pendente', criadoEm: new Date().toISOString(), em: firebase.firestore.FieldValue.serverTimestamp() };
        if (!/^\d{4}-\d{2}-\d{2}$/.test(o.dia)) throw new Error('Escolha o dia.');
        if (tipo !== 'adiantamento' && o.dia < hoje) throw new Error('Escolha hoje ou um dia que ainda vai chegar.');
        if (tipo === 'folga') { var ate = g('pqA') || o.dia; if (ate < o.dia) throw new Error('O último dia não pode ser antes do primeiro.'); if ((new Date(ate + 'T12:00:00') - new Date(o.dia + 'T12:00:00')) / 864e5 > 30) throw new Error('Peça no máximo 31 dias de cada vez.'); o.ate = ate; }
        if (tipo === 'horario') { o.entrada = g('pqE'); o.saida = g('pqS'); if (!/^\d{2}:\d{2}$/.test(o.entrada) || !/^\d{2}:\d{2}$/.test(o.saida)) throw new Error('Informe a entrada e a saída.'); if (o.saida <= o.entrada) throw new Error('A saída precisa ser depois da entrada.'); }
        if (tipo === 'adiantamento') { o.valor = Math.round((+String(g('pqV')).replace(/\./g, '').replace(',', '.') || 0) * 100) / 100; if (!(o.valor > 0)) throw new Error('Informe o valor.'); if (o.valor > 100000) throw new Error('Valor alto demais.'); }
        if (mot.length < 5) throw new Error('Explique o motivo do pedido.');
        try { await FB.db.collection('nexPedidos').add(o); } catch (e) { if (perm(e)) throw new Error('Não foi possível enviar. Os pedidos pelo NEX ainda não foram liberados: avise a proprietária.'); throw e; }
        fechar(); toast('Pedido enviado. Você vê a resposta aqui, na aba Pedidos.'); depois();
      }, function (m) {
        var campos = function () {
          var f = $('#pqF', m);
          f.innerHTML = tipo === 'folga' ? '<label>Primeiro dia<input class="inp" id="pqD" type="date" min="' + hoje + '" value="' + hoje + '"></label><label>Último dia<input class="inp" id="pqA" type="date" min="' + hoje + '" value="' + hoje + '"></label>'
            : tipo === 'horario' ? '<label class="w">Dia<input class="inp" id="pqD" type="date" min="' + hoje + '" value="' + hoje + '"></label><label>Entrar às<input class="inp" id="pqE" type="time"></label><label>Sair às<input class="inp" id="pqS" type="time"></label>'
            : '<label>Valor<input class="inp" id="pqV" inputmode="decimal" placeholder="R$ 0,00"></label><label>Para quando<input class="inp" id="pqD" type="date" min="' + hoje + '" value="' + hoje + '"></label><p class="nota w" style="margin:0">O adiantamento é descontado do que você recebe no mês. A proprietária faz o PIX se aprovar.</p>';
        };
        $$('[data-tp]', m).forEach(function (b) { b.onclick = function () { tipo = b.dataset.tp; $$('[data-tp]', m).forEach(function (x) { x.classList.toggle('on', x === b); x.setAttribute('aria-checked', String(x === b)); }); campos(); }; });
        campos();
      });
  }
  // aviso quando a proprietária responde um pedido (uma vez por resposta)
  async function avisoPedidos() {
    if (dono() || N.quem || !FB.auth.currentUser || EQ.bloq || N.tab === 'pedidos' || N.tab === 'treino') return;
    var l = await meusPed(); if (!ok(l) || N.tab === 'pedidos' || N.tab === 'treino' || EQ.bloq) return; var nv = novidades(); if (!nv.length) return;
    if (document.querySelector('.modal')) { setTimeout(avisoPedidos, 2500); return; }
    janelaNx(svgI('pedido', 'var(--azul)') + ' Resposta da proprietária', nv.slice(0, 5).map(function (p) { return '<div class="nxa-l"><div class="t"><b>' + esc(Q.PEDIDOS[p.tipo]) + ' · ' + esc(Q.pedidoTxt(p)) + '</b>' + (p.resposta ? '<div class="u">' + esc(p.resposta) + '</div>' : '') + '</div>' + stP(p.status) + '</div>'; }).join(''),
      '<button class="btn sec" data-ver>Ver meus pedidos</button><button class="btn" data-ok>Entendi</button>', async function (m, fe) { marcarVisto(nv); fe(); $$('[data-ab2="pedidos"] .bd2').forEach(function (x) { x.remove(); }); },
      function (m) { $('[data-ver]', m).onclick = function () { marcarVisto(nv); m.remove(); irAba('pedidos'); }; });
  }

  /* ---------- 3. Treinamento ---------- */
  var lidoK = function (t, i) { return 'nex:treino:' + (t.versao || 1) + ':' + i; };
  var lido = function (t, i) { try { return !!localStorage.getItem(lidoK(t, i)); } catch (e) { return false; } };
  var segs = function (x) { return (x && x.em && (x.em.seconds || (x.em.toDate && x.em.toDate().getTime() / 1000))) || 0; };
  var ESPERA = 300; // segundos entre uma tentativa e outra (as regras do Firestore conferem)
  async function tTreino(el) {
    cabecalho('Treinamento', 'Leia os módulos e faça a prova. Com a nota mínima, você recebe o certificado.');
    if (dono() && !N.quem) { el.innerHTML = P.donoCard('A trilha e a prova você monta no NEX dono, em Treinamento'); return ligarTopo(el); }
    if (N.quem) { el.innerHTML = barraTopo() + '<div class="card vazio">O treinamento de cada pessoa fica no NEX dono.</div>'; return ligarTopo(el); }
    el.innerHTML = barraTopo() + '<div class="sk" style="height:200px"></div>'; ligarTopo(el);
    var r = await Promise.all([trilha(), meuTreino()]); if (N.tab !== 'treino' || !$('#corpo')) return;
    var t = r[0], tr = ok(r[1]) ? r[1] : null;
    if (!ok(t)) { el.innerHTML = barraTopo() + (perm(t.erro) ? '<div class="card vazio">O treinamento ainda não foi liberado no NEX. Avise a proprietária.</div>' : '<div class="card vazio">Não foi possível carregar agora. Toque em Atualizar.</div>'); return ligarTopo(el); }
    if (!t || t.ativa === false || !(t.perguntas || []).length) { el.innerHTML = barraTopo() + '<div class="card vazio">Nenhum treinamento para você agora.</div>'; return ligarTopo(el); }
    var mods = t.modulos || [], nLidos = mods.filter(function (m, i) { return lido(t, i); }).length, tudo = nLidos >= mods.length, aprov = Q.aprovado(tr);
    var falta = tr && !aprov ? Math.max(0, segs(tr) + ESPERA - Date.now() / 1000) : 0;
    el.innerHTML = barraTopo()
      + (EQ.bloq ? '<div class="nxa-av">' + svgI('cadeado', 'currentColor') + '<span>Para usar o resto do NEX, conclua este treinamento e passe na prova. Enquanto isso, o Ponto e o Meu contrato continuam abertos.</span></div>' : '')
      + (aprov ? '<div class="nq-cert" style="margin-bottom:16px"><span class="ic">' + IC.cert + '</span><div class="t"><b style="font-size:17px">Você foi aprovado(a)</b><div><small>' + (+tr.acertos || 0) + ' acerto(s) em ' + (+tr.total || 0) + ' · código ' + esc(Q.codigoCert(tr)) + '</small></div></div><button class="btn" id="tqC" style="background:#fff;color:var(--navy)">Baixar o certificado</button></div>' : '')
      + '<section class="card"><h2>' + svgI('capelo', '#1A5CFF') + ' ' + esc(t.titulo || 'Treinamento') + '</h2>' + (t.intro ? '<p class="h" style="font-size:13.5px">' + esc(t.intro) + '</p>' : '')
      + '<div style="font-size:12.5px;color:var(--muted)">' + nLidos + ' de ' + mods.length + ' módulo(s) lido(s)</div><div class="nq-prog"><i style="width:' + (mods.length ? Math.round(nLidos / mods.length * 100) : 100) + '%"></i></div></section>'
      + mods.map(function (m, i) { var l = lido(t, i), yt = Q.ytId(m.video); return '<div class="nq-mod" data-mi="' + i + '"><button type="button" aria-expanded="false" data-ma><span class="n' + (l ? ' ok' : '') + '">' + (l ? IC.ok2 : i + 1) + '</span><span class="tt">' + esc(m.titulo) + '</span>' + (m.video ? svgI('video', 'var(--muted)') : '') + '</button><div class="cp" hidden>' + esc(m.texto)
        + (yt ? '<div class="nq-yt"><iframe src="https://www.youtube-nocookie.com/embed/' + yt + '" title="' + esc(m.titulo) + '" allow="encrypted-media; picture-in-picture" allowfullscreen loading="lazy"></iframe></div>' : m.video && B.linkOk(m.video) ? '<div style="margin-top:10px"><a class="btn sec sm" href="' + esc(m.video) + '" target="_blank" rel="noopener noreferrer">' + svgI('video', 'currentColor', 15) + 'Assistir ao vídeo</a></div>' : '')
        + (l ? '' : '<div style="margin-top:12px"><button class="btn sm" data-ml="' + i + '">Marcar como lido</button></div>') + '</div></div>'; }).join('')
      + '<section class="card" style="margin-top:6px"><h2>' + svgI('prova', '#1A5CFF') + ' Prova</h2>'
      + (aprov ? '<p class="h" style="margin:0">Você já passou na prova. Pode reler os módulos quando quiser.</p>'
        : !tudo ? '<p class="h" style="margin:0">Leia todos os módulos para liberar a prova. São ' + t.perguntas.length + ' pergunta(s) e você precisa acertar ' + (+t.minimo || 1) + '.</p>'
        : falta > 0 ? '<p class="h" style="margin:0">Você acertou ' + (+tr.acertos || 0) + ' de ' + (+tr.total || 0) + '. Precisa de ' + (+t.minimo || 1) + '. Releia os módulos e tente de novo a partir das ' + new Date(Date.now() + falta * 1000).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) + '.</p>'
        : (tr ? '<p class="h">Na última tentativa você acertou ' + (+tr.acertos || 0) + ' de ' + (+tr.total || 0) + '. Precisa de ' + (+t.minimo || 1) + '.</p>' : '<p class="h">' + t.perguntas.length + ' pergunta(s). Para passar, acerte ' + (+t.minimo || 1) + '. Você vê quantas acertou, não quais.</p>')
          + t.perguntas.map(function (q, i) { return '<div class="nq-q" role="radiogroup" aria-label="Pergunta ' + (i + 1) + '"><b>' + (i + 1) + '. ' + esc(q.p) + '</b>' + (q.op || []).map(function (o, j) { return '<label><input type="radio" name="tq' + i + '" value="' + j + '">' + esc(o) + '</label>'; }).join('') + '</div>'; }).join('')
          + '<div class="err" id="tqE" role="alert" style="color:var(--bad);font-size:13.5px;min-height:18px"></div><div style="display:flex;justify-content:flex-end"><button class="btn" id="tqEnv">Enviar respostas</button></div>')
      + '</section>';
    ligarTopo(el);
    $$('[data-ma]', el).forEach(function (b) { b.onclick = function () { var c = b.nextElementSibling, ab = c.hidden; c.hidden = !ab; b.setAttribute('aria-expanded', String(ab)); }; });
    $$('[data-ml]', el).forEach(function (b) { b.onclick = function () { try { localStorage.setItem(lidoK(t, +b.dataset.ml), '1'); } catch (e) { } var i = +b.dataset.ml; tTreino(el).then(function () { var mm = el.querySelector('[data-mi="' + (i + 1) + '"] [data-ma]'); if (mm) mm.click(); }); }; });
    var cb = $('#tqC', el); if (cb) cb.onclick = function () { if (!Q.imprimirCert(tr, t)) toast('Libere as janelas do navegador para baixar o certificado.', true); };
    var env = $('#tqEnv', el); if (env) env.onclick = async function () {
      var er = $('#tqE', el), resp = t.perguntas.map(function (q, i) { var x = el.querySelector('input[name="tq' + i + '"]:checked'); return x ? +x.value : null; });
      if (resp.some(function (x) { return x == null; })) { er.textContent = 'Responda todas as perguntas.'; return; }
      env.disabled = true; env.textContent = 'Corrigindo…'; er.textContent = '';
      var u = eu(), tot = t.perguntas.length, min = +t.minimo || 1, base = { email: u.email, uid: u.uid, nome: String((N.d.eu && N.d.eu.nome) || '').slice(0, 120), respostas: Q.preencher(resp), total: tot, versao: +t.versao || 1, tentativas: ((tr && +tr.tentativas) || 0) + 1 };
      var ref = FB.db.collection('nexTreino').doc(B.ch(u.email)), achou = null;
      // a nota é conferida pelas regras do Firestore: só grava com o número certo de acertos
      for (var n = tot; n >= 0 && achou == null; n--) { try { await ref.set(Object.assign({}, base, { acertos: n, status: n >= min ? 'aprovado' : 'reprovado', em: firebase.firestore.FieldValue.serverTimestamp() })); achou = n; } catch (e) { if (!perm(e)) { env.disabled = false; env.textContent = 'Enviar respostas'; er.textContent = 'Sem conexão. Confira a internet e tente de novo.'; return; } } }
      delete NA.c['eq:tre'];
      if (achou == null) { env.disabled = false; env.textContent = 'Enviar respostas'; er.textContent = 'Não foi possível corrigir agora. Se você tentou há pouco, espere 5 minutos. Se continuar, avise a proprietária.'; return; }
      if (achou >= min) { toast('Parabéns! Você passou com ' + achou + ' de ' + tot + '.'); var era = EQ.bloq; await calcBloq(); if (era && !EQ.bloq) { N.tab = 'treino'; pintar(); } else tTreino(el); }
      else { toast('Você acertou ' + achou + ' de ' + tot + '. Precisa de ' + min + '.', true); tTreino(el); }
    };
  }

  window.NEX_TABS.pedidos = tPedidos;
  window.NEX_TABS.treino = tTreino;
  var _pm = pintarMeu;
  pintarMeu = function () {
    if (EQ.bloq && LIVRES.indexOf(N.tab) < 0) { N.tab = 'treino'; return pintar(); }
    _pm.apply(this, arguments);
    if (!EQ.bloq && !dono() && !N.quem) setTimeout(avisoPedidos, 1200);
  };
  window.NEXA_EQUIPE = { EQ: EQ, pontoMeu: pontoMeu, calcBloq: calcBloq };
})();
