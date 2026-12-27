/* =====================================================================
   NEX app (27/12): Avisar ausência e Indicar cliente
   - Avisar ausência: quem vai faltar ou está doente avisa pela aba "Avisar ausência", com o motivo e os dias.
     Saúde aparece só como "Saúde": o app não pede diagnóstico. A pessoa cancela enquanto a ausência não começou.
     A proprietária vê tudo no NEX dono, em Ausências e escala.
   - Indicar cliente: a pessoa indica uma empresa interessada no NEXUM RH, NexumCell ou DATACON.
     A indicação vai para o CRM como lead (mesmo código) e a pessoa acompanha a situação e o bônus aqui.
   Usa nex-aus-ind-base-27dez.js. Para voltar como era: tirar a linha <script src="nex-app-aus-ind-27dez.js"> do nex.html.
   ===================================================================== */
(function () {
  'use strict';
  if (typeof N === 'undefined' || !window.NEX_TABS || !window.NEXAI || !window.NEXA_PONTO || window.__nexAppAusInd) return;
  window.__nexAppAusInd = true;
  var A = window.NEXAI, P = window.NEXA_PONTO, B = window.NEXB, NA = P.NA, eu = P.eu, dono = P.dono, perm = P.perm;
  var svg = function (p) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + p + '</svg>'; };
  Object.assign(IC, {
    ausencia: svg('<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18M10 14l4 4M14 14l-4 4"/>'),
    indicar: svg('<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M19 8v6M22 11h-6"/>'),
    predio: svg('<path d="M4 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16M16 9h2a2 2 0 0 1 2 2v10M8 7h4M8 11h4M8 15h4M2 21h20"/>'),
    coracao: svg('<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1-1.1a5.5 5.5 0 0 0-7.8 7.8l1 1.1L12 21l7.8-7.5 1-1.1a5.5 5.5 0 0 0 0-7.8z"/>'),
    casa2: svg('<path d="M3 12l9-8 9 8M5 10v10h14V10"/>'),
    familia: svg('<circle cx="9" cy="7" r="3"/><circle cx="17" cy="9" r="2"/><path d="M3 21c0-3.3 2.7-6 6-6s6 2.7 6 6M15 21c0-2 1-3.5 2-4s4 .5 4 4"/>'),
    onibus: svg('<rect x="4" y="3" width="16" height="15" rx="3"/><path d="M4 11h16M8 21v-3M16 21v-3M8 15h.01M16 15h.01"/>'),
    pontos: svg('<circle cx="5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/>')
  });
  var ICM = { saude: 'coracao', pessoal: 'casa2', familia: 'familia', transporte: 'onibus', outro: 'pontos' };
  var css = document.createElement('style');
  css.textContent = [
    '.ai27-tipos{display:grid;grid-template-columns:repeat(auto-fit,minmax(104px,1fr));gap:8px}.ai27-tipos button{all:unset;cursor:pointer;border:1.5px solid var(--line);border-radius:14px;padding:12px 8px;text-align:center;font-size:13px;font-weight:600;color:var(--navy);display:flex;flex-direction:column;align-items:center;gap:6px}',
    '.ai27-tipos button svg{width:22px;height:22px;color:#1A5CFF}.ai27-tipos button.on{border-color:#1A5CFF;background:#F3F6FF}.ai27-tipos button:focus-visible{outline:2px solid #1A5CFF;outline-offset:2px}',
    '.ai27-fg{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:14px}.ai27-fg .w{grid-column:1/-1}.ai27-fg label{display:flex;flex-direction:column;gap:5px;font-size:12.5px;font-weight:600;color:var(--muted)}@media(max-width:600px){.ai27-fg{grid-template-columns:1fr}}',
    '.ai27-dica{font-size:12.5px;color:var(--muted);margin:6px 0 0;line-height:1.5}.ai27-dica.saude{background:#F3F6FF;border-radius:12px;padding:10px 12px;color:#1E3A8A}',
    '.ai27-bon{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin-top:10px}.ai27-bon>div{background:#F7F9FD;border-radius:14px;padding:12px}.ai27-bon small{display:block;font-size:11px;font-weight:700;letter-spacing:.06em;color:var(--muted);text-transform:uppercase}.ai27-bon b{font-size:18px}',
    '.ai27-ic{width:40px;height:40px;border-radius:12px;display:grid;place-items:center;background:#EEF3FF;color:#1A5CFF;flex:none}.ai27-ic svg{width:20px;height:20px}',
    '.ai27-hero{display:flex;gap:14px;align-items:center;flex-wrap:wrap;background:linear-gradient(135deg,#0A1733,#123A9C);color:#fff;border-radius:20px;padding:18px 20px;margin-bottom:16px}.ai27-hero .t{flex:1;min-width:220px}.ai27-hero small{color:#C3D2F5;font-size:13px;display:block;margin-top:2px}',
    '.ai27-hero .btn{background:#fff;color:var(--navy)}'
  ].join('');
  document.head.appendChild(css);

  var docs = function (s) { return s.docs.map(function (d) { var o = d.data(); o.id = d.id; return o; }); };
  async function ler(k, fn) { if (k in NA.c) return NA.c[k]; try { NA.c[k] = await fn(); } catch (e) { NA.c[k] = { erro: e }; } return NA.c[k]; }
  var ok = function (x) { return x && !x.erro; };
  var porData = function (a, b) { return String(b.criadoEm || '').localeCompare(String(a.criadoEm || '')); };
  var minhasAus = function () { return ler('ai:aus', async function () { var l = docs(await FB.db.collection('nexAusencias').where('email', '==', eu().email).get()).sort(porData); A.cache.eu = eu().email; A.guardar(l); return l; }); };
  var minhasInd = function () { return ler('ai:ind', async function () { return docs(await FB.db.collection('nexIndicacoes').where('email', '==', eu().email).get()).sort(porData); }); };
  var regraInd = function () { return ler('ai:rind', async function () { var s = await FB.db.collection('nexFechamentos').doc('regrasIndicacao').get(); return A.regraInd(s.exists ? s.data() : {}); }); };
  var stA = function (s) { var x = A.AUS_ST[s] || [s, 'mu']; return '<span class="nxa-st ' + x[1] + '">' + esc(x[0]) + '</span>'; };
  var stI = function (s) { var x = A.IND_ST[s] || [s, 'mu']; return '<span class="nxa-st ' + (x[1] || 'wa') + '">' + esc(x[0]) + '</span>'; };
  var semRegras = function (o) { return '<div class="card vazio">' + o + ' pelo NEX ainda não foi liberado. Avise a proprietária.</div>'; };

  /* ---------- abas: logo depois de Pedidos ---------- */
  var iP = ABAS.findIndex(function (a) { return a[0] === 'pedidos'; }); if (iP < 0) iP = ABAS.findIndex(function (a) { return a[0] === 'contrato'; });
  ABAS.splice(iP >= 0 ? iP + 1 : ABAS.length, 0, ['ausencia', 'Avisar ausência', 'ausencia'], ['indicar', 'Indicar cliente', 'indicar']);
  try { var t0 = sessionStorage.getItem('nex:aba'); if (t0 === 'ausencia' || t0 === 'indicar') N.tab = t0; } catch (e) { }
  var _casca = casca;
  casca = function () {
    _casca.apply(this, arguments);
    var side = $('.side'); if (!side) return;
    var ref = side.querySelector('.nv[data-ab2="pedidos"]') || side.querySelector('.nv[data-ab2="contrato"]');
    if (ref) ['indicar', 'ausencia'].forEach(function (k) { var b = side.querySelector('.nv[data-ab2="' + k + '"]'); if (b) ref.after(b); });
    var n = respostasNovas().length; if (n) $$('[data-ab2="ausencia"]').forEach(function (b) { if (!b.querySelector('.bd2')) b.insertAdjacentHTML('beforeend', '<span class="bd2">' + n + '</span>'); });
  };
  // a ausência carrega com o painel: assim a conta das faltas do bônus já sabe dos dias que a proprietária abonou
  if (typeof extrasCarregar === 'function') { var _ex = extrasCarregar; extrasCarregar = async function () { await _ex.apply(this, arguments); try { if (FB.auth.currentUser && !dono() && !N.quem) await minhasAus(); } catch (e) { } }; }

  /* ---------- 1. Avisar ausência ---------- */
  var vistoK = function (a) { return 'nex:aus:' + a.id + ':' + a.status; };
  var visto = function (a) { try { return !!localStorage.getItem(vistoK(a)); } catch (e) { return true; } };
  function respostasNovas() { var l = NA.c['ai:aus']; return ok(l) && Array.isArray(l) ? l.filter(function (a) { return (a.status === 'ciente' || a.status === 'abonada') && !visto(a); }) : []; }
  var marcarVisto = function (l) { try { l.forEach(function (a) { localStorage.setItem(vistoK(a), '1'); }); } catch (e) { } };

  async function tAusencia(el) {
    cabecalho('Avisar ausência', 'Vai faltar ou está doente? Avise aqui, com o motivo e os dias. A proprietária vê no NEX dono.');
    if (dono() && !N.quem) { el.innerHTML = P.donoCard('As ausências da equipe você vê no NEX dono, em Ausências e escala'); return ligarTopo(el); }
    if (N.quem) { el.innerHTML = barraTopo() + '<div class="card vazio">As ausências de cada pessoa ficam no NEX dono.</div>'; return ligarTopo(el); }
    el.innerHTML = barraTopo() + '<div class="sk" style="height:180px"></div>'; ligarTopo(el);
    var l = await minhasAus(); if (N.tab !== 'ausencia' || !$('#corpo')) return;
    if (!ok(l)) { el.innerHTML = barraTopo() + (perm(l.erro) ? semRegras('O aviso de ausência') : '<div class="card vazio">Não foi possível carregar agora. Toque em Atualizar.</div>'); return ligarTopo(el); }
    var hoje = B.hojeBR(), prox = l.filter(function (a) { return A.ativa(a) && (a.ate || a.dia) >= hoje; }), pass = l.filter(function (a) { return prox.indexOf(a) < 0; });
    var linha = function (a) {
      var novo = (a.status === 'ciente' || a.status === 'abonada') && !visto(a), pode = a.status === 'avisada' && a.dia > hoje;
      return '<div class="nxa-l"><span class="ai27-ic">' + IC[ICM[a.motivo] || 'pontos'] + '</span><div class="t"><b>' + esc(A.MOTIVOS[a.motivo] || 'Ausência') + (novo ? ' <span class="nxa-st wa">Resposta nova</span>' : '') + '</b><div class="u">' + esc(A.ausTxt(a)) + ' · ' + A.nDias(a) + ' dia(s) · avisado em ' + esc(A.ddmm(String(a.criadoEm || '').slice(0, 10))) + '</div>'
        + (a.obs ? '<div class="u">' + esc(a.obs) + '</div>' : '') + (a.resposta ? '<div class="u" style="color:var(--navy)"><b>Recado da proprietária:</b> ' + esc(a.resposta) + '</div>' : '') + '</div><div style="text-align:right">' + stA(a.status) + (pode ? '<div><button class="btn sec sm" data-aux="' + esc(a.id) + '" style="margin-top:6px">Cancelar</button></div>' : '') + '</div></div>';
    };
    el.innerHTML = barraTopo('<button class="btn sm" id="auN">' + svgI('ausencia', '#fff', 15) + 'Avisar ausência</button>')
      + '<div class="ai27-hero"><span class="ai27-ic" style="background:rgba(255,255,255,.14);color:#F5C451">' + IC.ausencia + '</span><div class="t"><b style="font-size:16px">Avise o quanto antes</b><small>Assim a proprietária organiza a escala do dia. Doente? Não precisa dizer o que tem.</small></div><button class="btn" id="auN2">Avisar ausência</button></div>'
      + '<section class="card"><div class="sec" style="margin-top:0">' + svgI('ausencia', '#1A5CFF') + ' Próximas ausências</div>' + (prox.map(linha).join('') || '<div class="vazio" style="padding:14px">Nenhuma ausência avisada para os próximos dias.</div>') + '</section>'
      + (pass.length ? '<section class="card" style="margin-top:16px"><div class="sec" style="margin-top:0">' + svgI('relogio', '#1A5CFF') + ' Já passaram ou canceladas</div>' + pass.slice(0, 30).map(linha).join('') + '</section>' : '')
      + '<p class="nota">Avisar a ausência não é o mesmo que pedir folga: a folga você pede na aba Pedidos. Se a regra de faltas no bônus estiver ligada, a ausência só sai da conta quando a proprietária marcar que ela não conta como falta.</p>';
    ligarTopo(el); marcarVisto(respostasNovas()); $$('[data-ab2="ausencia"] .bd2').forEach(function (x) { x.remove(); });
    var novo = function () { avisar(function () { delete NA.c['ai:aus']; tAusencia(el); }); };
    $('#auN', el).onclick = novo; $('#auN2', el).onclick = novo;
    $$('[data-aux]', el).forEach(function (b) { b.onclick = async function () { if (!confirm('Cancelar este aviso de ausência?')) return; b.disabled = true; try { await FB.db.collection('nexAusencias').doc(b.dataset.aux).update({ status: 'cancelada', canceladaEm: new Date().toISOString() }); delete NA.c['ai:aus']; toast('Aviso cancelado.'); tAusencia(el); } catch (e) { b.disabled = false; toast('Não foi possível cancelar agora.', true); } }; });
  }
  function avisar(depois) {
    var hoje = B.hojeBR(), min = A.somaDia(hoje, -7), max = A.somaDia(hoje, 90), mot = '';
    janelaNx(svgI('ausencia', 'var(--azul)') + ' Avisar ausência',
      '<div class="ai27-tipos" role="radiogroup" aria-label="Motivo da ausência">' + Object.keys(A.MOTIVOS).map(function (k) { return '<button type="button" role="radio" aria-checked="false" data-mt="' + k + '">' + IC[ICM[k]] + esc(A.MOTIVOS[k]) + '</button>'; }).join('') + '</div>'
      + '<div class="ai27-fg"><label>Primeiro dia<input class="inp" id="auD" type="date" min="' + min + '" max="' + max + '" value="' + hoje + '"></label><label>Último dia<input class="inp" id="auA" type="date" min="' + min + '" max="' + max + '" value="' + hoje + '"></label>'
      + '<label class="w"><span id="auOL">Observação (opcional)</span><textarea class="inp" id="auO" maxlength="300" rows="3" placeholder="Por exemplo: volto na quarta pela manhã"></textarea></label></div>'
      + '<p class="ai27-dica" id="auDc">Escolha o motivo. Pode avisar até 7 dias depois (se esqueceu de avisar quando faltou) e até 90 dias antes.</p><div class="err" id="cpErr"></div>',
      '<button class="btn sec" data-x>Cancelar</button><button class="btn" data-ok>Avisar a proprietária</button>', async function (m, fechar) {
        var u = eu(), d = $('#auD', m).value, at = $('#auA', m).value || d, obs = $('#auO', m).value.trim();
        if (!mot) throw new Error('Escolha o motivo.');
        if (!/^\d{4}-\d{2}-\d{2}$/.test(d)) throw new Error('Escolha o primeiro dia.');
        if (d < min) throw new Error('Dá para avisar no máximo 7 dias depois.'); if (at > max || d > max) throw new Error('Dá para avisar com no máximo 90 dias de antecedência.');
        if (at < d) throw new Error('O último dia não pode ser antes do primeiro.');
        if (A.diasEntre(d, at).length > 31) throw new Error('Avise no máximo 31 dias de cada vez.');
        if (mot === 'outro' && obs.length < 3) throw new Error('Conte em poucas palavras o motivo.');
        var o = { email: u.email, uid: u.uid, nome: String((N.d.eu && N.d.eu.nome) || '').slice(0, 120), motivo: mot, dia: d, ate: at, obs: obs.slice(0, 300), status: 'avisada', criadoEm: new Date().toISOString(), em: firebase.firestore.FieldValue.serverTimestamp() };
        try { await FB.db.collection('nexAusencias').add(o); } catch (e) { if (perm(e)) throw new Error('Não foi possível enviar. O aviso de ausência pelo NEX ainda não foi liberado: avise a proprietária.'); throw e; }
        fechar(); toast('Ausência avisada. A proprietária vê no NEX dono.'); depois();
      }, function (m) {
        $$('[data-mt]', m).forEach(function (b) { b.onclick = function () { mot = b.dataset.mt; $$('[data-mt]', m).forEach(function (x) { x.classList.toggle('on', x === b); x.setAttribute('aria-checked', String(x === b)); });
          var dc = $('#auDc', m), ol = $('#auOL', m), ta = $('#auO', m);
          if (mot === 'saude') { dc.className = 'ai27-dica saude'; dc.textContent = 'Não precisa dizer o que você tem nem mandar atestado aqui. Melhoras! Só a proprietária vê este aviso.'; ol.textContent = 'Observação (opcional, sem diagnóstico)'; ta.placeholder = 'Por exemplo: acho que volto amanhã'; }
          else { dc.className = 'ai27-dica'; dc.textContent = mot === 'outro' ? 'Conte em poucas palavras o motivo. Só a proprietária vê este aviso.' : 'Só a proprietária vê este aviso.'; ol.textContent = mot === 'outro' ? 'Motivo' : 'Observação (opcional)'; ta.placeholder = 'Por exemplo: volto na quarta pela manhã'; }
        }; });
        var d = $('#auD', m), a = $('#auA', m); d.onchange = function () { if (a.value < d.value) a.value = d.value; a.min = d.value; };
      });
  }
  // aviso quando a proprietária vê a ausência (uma vez por resposta)
  async function avisoResposta() {
    if (dono() || N.quem || !FB.auth.currentUser || N.tab === 'ausencia' || N.tab === 'treino') return;
    var l = await minhasAus(); if (!ok(l) || N.tab === 'ausencia') return; var nv = respostasNovas(); if (!nv.length) return;
    if (document.querySelector('.modal')) { setTimeout(avisoResposta, 3000); return; }
    janelaNx(svgI('ausencia', 'var(--azul)') + ' A proprietária viu a sua ausência', nv.slice(0, 5).map(function (a) { return '<div class="nxa-l"><div class="t"><b>' + esc(A.MOTIVOS[a.motivo] || 'Ausência') + ' · ' + esc(A.ausTxt(a)) + '</b>' + (a.resposta ? '<div class="u">' + esc(a.resposta) + '</div>' : '') + '</div>' + stA(a.status) + '</div>'; }).join(''),
      '<button class="btn" data-ok>Entendi</button>', async function (m, fe) { marcarVisto(nv); fe(); $$('[data-ab2="ausencia"] .bd2').forEach(function (x) { x.remove(); }); });
  }

  /* ---------- 2. Indicar cliente ---------- */
  async function tIndicar(el) {
    cabecalho('Indicar cliente', 'Conhece uma empresa que pode usar o NEXUM RH, a NexumCell ou o DATACON? Indique aqui: a equipe de vendas entra em contato e você acompanha.');
    if (dono() && !N.quem) { el.innerHTML = P.donoCard('As indicações da equipe você acompanha no NEX dono, em Indicações da equipe'); return ligarTopo(el); }
    if (N.quem) { el.innerHTML = barraTopo() + '<div class="card vazio">As indicações de cada pessoa ficam no NEX dono.</div>'; return ligarTopo(el); }
    el.innerHTML = barraTopo() + '<div class="sk" style="height:180px"></div>'; ligarTopo(el);
    var r = await Promise.all([minhasInd(), regraInd()]); if (N.tab !== 'indicar' || !$('#corpo')) return;
    var l = r[0], rg = ok(r[1]) ? r[1] : A.regraInd({});
    if (!ok(l)) { el.innerHTML = barraTopo() + (perm(l.erro) ? semRegras('Indicar cliente') : '<div class="card vazio">Não foi possível carregar agora. Toque em Atualizar.</div>'); return ligarTopo(el); }
    var fech = l.filter(function (i) { return i.status === 'fechou' && i.bonusSt !== 'negado'; }), aRec = fech.filter(function (i) { return i.bonusSt !== 'pago'; }), pagos = fech.filter(function (i) { return i.bonusSt === 'pago'; });
    var soma = function (x) { return x.reduce(function (s, i) { return s + A.bonusDe(i, rg); }, 0); };
    var temBonus = rg.ligado && (rg.rh || rg.cell || rg.datacon);
    var bonusTxt = temBonus ? '<div class="ai27-bon">' + ['rh', 'cell', 'datacon'].filter(function (s) { return rg[s] > 0; }).map(function (s) { return '<div><small>' + esc(A.SISTEMAS[s]) + '</small><b>' + brl(rg[s]) + '</b><div style="font-size:12px;color:var(--muted)">por empresa que fechar</div></div>'; }).join('') + '</div>' : '';
    el.innerHTML = barraTopo('<button class="btn sm" id="inN">' + svgI('indicar', '#fff', 15) + 'Indicar empresa</button>')
      + '<div class="nxa-k"><div><small>Indicadas</small><b>' + l.length + '</b><span>no total</span></div><div><small>Fecharam</small><b>' + fech.length + '</b><span>viraram clientes</span></div><div><small>Bônus a receber</small><b>' + brl(soma(aRec)) + '</b><span>pago à parte</span></div><div><small>Bônus recebido</small><b>' + brl(soma(pagos)) + '</b><span>' + pagos.length + ' indicação(ões)</span></div></div>'
      + '<section class="card"><h2>' + svgI('presente', '#1A5CFF') + ' Como funciona o bônus</h2><p class="h" style="font-size:13.5px;margin:0">' + (temBonus ? 'Se a empresa que você indicou fechar, você ganha o bônus abaixo. A proprietária confere e paga à parte, fora da comissão.' : 'Se a empresa que você indicou fechar, você ganha um bônus. O valor a proprietária define no NEX dono e aparece aqui.') + (rg.texto ? ' ' + esc(rg.texto) : '') + '</p>' + bonusTxt + '</section>'
      + '<section class="card" style="margin-top:16px"><div class="sec" style="margin-top:0">' + svgI('indicar', '#1A5CFF') + ' Minhas indicações</div>'
      + (l.map(function (i) {
        var b = i.status === 'fechou' ? (i.bonusSt === 'pago' ? 'Bônus de ' + brl(A.bonusDe(i, rg)) + ' pago' + (i.pagoEm ? ' em ' + A.ddmm(String(i.pagoEm).slice(0, 10)) : '') : i.bonusSt === 'negado' ? 'Sem bônus' + (i.motivo ? ': ' + i.motivo : '') : A.bonusDe(i, rg) > 0 ? 'Bônus de ' + brl(A.bonusDe(i, rg)) + (i.bonusSt === 'aprovado' ? ' aprovado, a receber' : ', a proprietária confere') : 'A proprietária confere o bônus') : '';
        return '<div class="nxa-l"><span class="ai27-ic">' + IC.predio + '</span><div class="t"><b>' + esc(i.empresa) + '</b><div class="u">' + esc(A.SISTEMAS[i.sistema] || '') + ' · ' + esc(i.contato) + ' · indicada em ' + esc(A.ddmm(String(i.criadoEm || '').slice(0, 10))) + '</div>' + (b ? '<div class="u" style="color:var(--navy)"><b>' + esc(b) + '</b></div>' : '') + (i.status === 'perdida' && i.motivo ? '<div class="u">' + esc(i.motivo) + '</div>' : '') + '</div>' + stI(i.status) + '</div>';
      }).join('') || '<div class="vazio" style="padding:14px">Você ainda não indicou nenhuma empresa.</div>')
      + '</section><p class="nota">A situação muda quando a equipe de vendas atualiza o atendimento no CRM. Indique só empresas que concordaram em receber o contato da NEXUM.</p>';
    ligarTopo(el);
    $('#inN', el).onclick = function () { indicar(l, function () { delete NA.c['ai:ind']; tIndicar(el); }); };
  }
  function indicar(meus, depois) {
    var sis = '';
    janelaNx(svgI('indicar', 'var(--azul)') + ' Indicar empresa',
      '<div class="ai27-tipos" role="radiogroup" aria-label="Sistema de interesse">' + Object.keys(A.SISTEMAS).map(function (k) { return '<button type="button" role="radio" aria-checked="false" data-ss="' + k + '">' + IC.predio + esc(A.SISTEMAS[k]) + '</button>'; }).join('') + '</div>'
      + '<div class="ai27-fg"><label class="w">Nome da empresa<input class="inp" id="inE" maxlength="120" autocomplete="off"></label><label>Nome de quem atende<input class="inp" id="inC" maxlength="120" autocomplete="off"></label><label>WhatsApp com DDD<input class="inp" id="inW" inputmode="tel" maxlength="20" placeholder="(45) 99999-9999" autocomplete="off"></label>'
      + '<label>E-mail (opcional)<input class="inp" id="inM" type="email" maxlength="120" autocomplete="off"></label><label>Cidade (opcional)<input class="inp" id="inCi" maxlength="80" autocomplete="off"></label>'
      + '<label id="inFL">Quantos funcionários (opcional)<input class="inp" id="inF" inputmode="numeric" maxlength="6"></label><label class="w">O que a empresa procura (opcional)<textarea class="inp" id="inO" maxlength="300" rows="3" placeholder="Por exemplo: tem 3 lojas e controla o ponto no papel"></textarea></label>'
      + '<label class="nxa-chk w" style="flex-direction:row;color:var(--navy)"><input type="checkbox" id="inK"> <span>A pessoa da empresa sabe que a NEXUM vai entrar em contato e concordou.</span></label></div><div class="err" id="cpErr"></div>',
      '<button class="btn sec" data-x>Cancelar</button><button class="btn" data-ok>Enviar indicação</button>', async function (m, fechar) {
        var u = eu(), g = function (id) { return $('#' + id, m).value.trim(); }, wa = A.soD(g('inW')).replace(/^55(?=\d{10,11}$)/, ''), em = g('inM').toLowerCase();
        if (!sis) throw new Error('Escolha o sistema que a empresa procura.');
        if (g('inE').length < 2) throw new Error('Informe o nome da empresa.');
        if (g('inC').length < 2) throw new Error('Informe o nome de quem atende.');
        if (wa.length < 10 || wa.length > 11) throw new Error('Informe o WhatsApp com DDD.');
        if (em && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) throw new Error('Confira o e-mail.');
        if (!$('#inK', m).checked) throw new Error('Confirme que a pessoa concordou em receber o contato.');
        if ((meus || []).some(function (i) { return A.soD(i.whatsapp).slice(-8) === wa.slice(-8) && i.status !== 'perdida'; })) throw new Error('Você já indicou uma empresa com este WhatsApp.');
        var ref = FB.db.collection('nexIndicacoes').doc(), id = ref.id, agora = new Date().toISOString(), nome = String((N.d.eu && N.d.eu.nome) || '').slice(0, 120), fu = A.soD(g('inF')).slice(0, 6), obs = g('inO').slice(0, 300), ci = g('inCi').slice(0, 80);
        var ind = { email: u.email, uid: u.uid, nome: nome, sistema: sis, empresa: g('inE').slice(0, 120), contato: g('inC').slice(0, 120), whatsapp: wa, emailEmp: em.slice(0, 120), cidade: ci, funcionarios: fu, obs: obs, consentimento: true, status: 'nova', leadId: id, criadoEm: agora, em: firebase.firestore.FieldValue.serverTimestamp() };
        var resumo = ('Indicação de ' + (nome || 'alguém da equipe') + ' (equipe NEXUM). Interesse: ' + A.SISTEMAS[sis] + '.' + (ci ? ' Cidade: ' + ci + '.' : '') + (em ? ' E-mail: ' + em + '.' : '') + (obs ? ' Procura: ' + obs : '')).slice(0, 490);
        var lead = { nome: ind.contato, whatsapp: wa, empresa: ind.empresa, funcionarios: fu, resumo: resumo, plano: 'indefinido', status: 'novo', origem: 'equipe-nex', em: agora, conversa: [] };
        // as duas gravações vão juntas: sem as regras novas, nada é gravado (nem o lead)
        var bt = FB.db.batch(); bt.set(ref, ind); bt.set(FB.db.collection('leads').doc(id), lead);
        try { await bt.commit(); } catch (e) { if (perm(e)) throw new Error('Não foi possível enviar. Indicar cliente pelo NEX ainda não foi liberado: avise a proprietária.'); throw e; }
        fechar(); toast('Indicação enviada. A equipe de vendas entra em contato e você acompanha aqui.'); depois();
      }, function (m) {
        $$('[data-ss]', m).forEach(function (b) { b.onclick = function () { sis = b.dataset.ss; $$('[data-ss]', m).forEach(function (x) { x.classList.toggle('on', x === b); x.setAttribute('aria-checked', String(x === b)); }); }; });
      });
  }

  window.NEX_TABS.ausencia = tAusencia;
  window.NEX_TABS.indicar = tIndicar;
  window.NEXA_AUSIND = { minhasAus: minhasAus, minhasInd: minhasInd, avisar: function () { avisar(function () { delete NA.c['ai:aus']; if (N.tab === 'ausencia') irAba('ausencia'); }); } };
  // depois de cada pintura: aviso de resposta (sem atrapalhar o treinamento nem outras janelas)
  if (typeof pintarMeu === 'function') { var _pm = pintarMeu; pintarMeu = function () { var r = _pm.apply(this, arguments); setTimeout(function () { avisoResposta().catch(function () { }); }, 1800); return r; }; }
})();
