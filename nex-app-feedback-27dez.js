/* =====================================================================
   NEX app (27/12): Feedback do mês
   A proprietária registra no NEX dono os pontos fortes, o que melhorar, o combinado para o próximo mês
   e um plano de ação com prazos. A pessoa lê na aba Feedback, dá ciência e marca cada ação como feita.
   Onde fica no banco (sem regra nova do Firestore, usa as que já existem):
     nexAvisos/fb_<mês>_<chave>   o feedback (tipo 'feedback', alvos = [chave da pessoa]); só ela e a proprietária leem
     nexCiencias/<id>_<chave>     a ciência (a mesma do "Entendido" dos comunicados)
     nexRotinaFeitos               "fiz esta ação": rotinaId = 'plano-<id do feedback>-<número da ação>'
   O aviso de comunicado novo, ao entrar no NEX, troca o texto pelo convite para abrir a aba Feedback
   (a ciência é dada lá, depois de ler). Os feedbacks não aparecem na lista de Comunicados.
   Para voltar como era: tirar a linha <script src="nex-app-feedback-27dez.js"> do nex.html.
   ===================================================================== */
(function () {
  'use strict';
  if (typeof N === 'undefined' || !window.NEX_TABS || !window.NEXA_PONTO || !window.NEXB) return;
  var P = window.NEXA_PONTO, B = window.NEXB, NA = P.NA;
  var svg = function (p) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + p + '</svg>'; };
  IC.fala = IC.fala || svg('<path d="M21 12a8 8 0 0 1-11.6 7.1L4 21l1.9-5.4A8 8 0 1 1 21 12z"/><path d="M8.5 11h7M8.5 14h4"/>');
  IC.plano = IC.plano || svg('<path d="M9 5h11M9 12h11M9 19h11"/><path d="m3.5 5 1.5 1.5L7.5 4M3.5 12l1.5 1.5L7.5 11M3.5 19l1.5 1.5L7.5 18"/>');
  IC.estrela = IC.estrela || svg('<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2L3 9.6l6.2-.9z"/>');
  IC.subir2 = IC.subir2 || svg('<path d="M4 18 10 12l4 4 6-8"/><path d="M15 8h5v5"/>');
  IC.aperto = IC.aperto || svg('<path d="M3 12h4l3-3 4 4 3-3h4"/><path d="M7 12l3 3M14 13l2 2"/>');
  var css = document.createElement('style');
  css.textContent = [
    '.fb27{border:1px solid var(--line);border-radius:20px;background:#fff;padding:18px;margin-bottom:14px}',
    '.fb27-h{display:flex;gap:12px;align-items:center;flex-wrap:wrap;margin-bottom:12px}.fb27-h .ic{width:44px;height:44px;border-radius:14px;display:grid;place-items:center;background:#EEF3FF;color:#1A5CFF;flex:none}.fb27-h .ic svg{width:22px;height:22px}.fb27-h .t{flex:1;min-width:180px}.fb27-h b{font-size:16.5px;display:block}.fb27-h small{font-size:12.5px;color:var(--muted)}',
    '.fb27-g{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px;margin-bottom:12px}.fb27-b{border-radius:14px;padding:12px 14px;background:#F7F9FD}.fb27-b h4{margin:0 0 6px;font-size:12px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--muted);display:flex;gap:6px;align-items:center}.fb27-b h4 svg{width:15px;height:15px}.fb27-b p{margin:0;font-size:14px;line-height:1.55;white-space:pre-wrap}',
    '.fb27-b.f{background:#ECFDF3}.fb27-b.f h4{color:#067647}.fb27-b.m{background:#FFF6E5}.fb27-b.m h4{color:#93370D}.fb27-b.c{background:#EEF3FF}.fb27-b.c h4{color:#1E3A8A}',
    '.fb27-pl{border-top:1px solid var(--line);padding-top:12px}.fb27-pl>b{display:flex;gap:6px;align-items:center;font-size:14px;margin-bottom:6px}.fb27-pl>b svg{width:17px;height:17px;color:#1A5CFF}',
    '.fb27-i{display:flex;gap:10px;align-items:center;padding:10px 0;border-bottom:1px dashed var(--line)}.fb27-i:last-child{border-bottom:0}.fb27-i .tx{flex:1;min-width:0}.fb27-i .tx div{font-size:14px;font-weight:600}.fb27-i .tx span{font-size:12.5px;color:var(--muted)}',
    '.fb27-ci{display:flex;gap:10px;align-items:center;flex-wrap:wrap;justify-content:space-between;background:#F7F9FD;border-radius:14px;padding:12px 14px;margin-top:12px;font-size:13.5px}',
    '.fb27-ac{background:#F9FAFB;border-left:3px solid #1A5CFF;border-radius:10px;padding:10px 12px;margin-top:10px;font-size:13.5px;white-space:pre-wrap}'
  ].join('');
  document.head.appendChild(css);

  var eu = P.eu, dono = P.dono, perm = P.perm;
  var ok = function (x) { return x && !x.erro; };
  var docs = function (s) { return s.docs.map(function (d) { var o = d.data(); o.id = d.id; return o; }); };
  async function ler(k, fn) { if (k in NA.c) return NA.c[k]; try { NA.c[k] = await fn(); } catch (e) { NA.c[k] = { erro: e }; } return NA.c[k]; }
  var hoje = function () { return B.hojeBR(); };
  var dBR = function (d) { return d ? String(d).slice(8, 10) + '/' + String(d).slice(5, 7) + '/' + String(d).slice(0, 4) : ''; };
  var diasAte = function (d) { return Math.round((new Date(d + 'T12:00:00') - new Date(hoje() + 'T12:00:00')) / 864e5); };
  var planoId = function (f, i) { return 'plano-' + f.id + '-' + i; };

  var meusFb = function () { return ler('fb27:l', async function () { var k = B.ch(eu().email); return docs(await FB.db.collection('nexAvisos').where('alvos', 'array-contains', k).get()).filter(function (a) { return a.tipo === 'feedback' && !a.arquivado; }).sort(function (a, b) { return String(b.mes || '').localeCompare(String(a.mes || '')); }); }); };
  var minhasCi = function () { return ler('fb27:c', async function () { var m = {}; docs(await FB.db.collection('nexCiencias').where('email', '==', eu().email).get()).forEach(function (c) { m[c.avisoId] = c.em || true; }); return m; }); };
  var meusFeitos = function () { return ler('fb27:f', async function () { var m = {}; docs(await FB.db.collection('nexRotinaFeitos').where('email', '==', eu().email).get()).forEach(function (f) { if (/^plano-/.test(f.rotinaId || '')) m[f.rotinaId] = f.dia || true; }); return m; }); };
  var limpar = function () { ['fb27:l', 'fb27:c', 'fb27:f', 'cienc'].forEach(function (k) { delete NA.c[k]; }); };
  function semCiencia() { var l = NA.c['fb27:l'], c = NA.c['fb27:c']; return ok(l) && Array.isArray(l) && ok(c) && c ? l.filter(function (f) { return !c[f.id]; }) : []; }

  // situação de cada ação do plano
  function estado(f, it, i, feitos) {
    if (it.ok) return { st: 'ok', txt: 'Concluída' + (it.okEm ? ' · confirmada pela proprietária em ' + dBR(String(it.okEm).slice(0, 10)) : '') };
    var fz = feitos[planoId(f, i)]; if (fz) return { st: 'feito', txt: 'Você marcou como feita' + (typeof fz === 'string' ? ' em ' + dBR(fz) : '') + ' · aguardando a proprietária confirmar' };
    if (!it.prazo) return { st: 'ab', txt: 'Sem prazo' };
    var n = diasAte(it.prazo);
    if (n < 0) return { st: 'at', txt: 'Atrasada: o prazo era ' + dBR(it.prazo) };
    return { st: 'ab', txt: 'Prazo ' + dBR(it.prazo) + (n === 0 ? ' (hoje)' : n === 1 ? ' (amanhã)' : ' (faltam ' + n + ' dias)') };
  }
  var pillDe = function (st) { return { ok: '<span class="nxa-st ok">Concluída</span>', feito: '<span class="nxa-st ok">Feita</span>', at: '<span class="nxa-st bad">Atrasada</span>', ab: '<span class="nxa-st wa">No prazo</span>' }[st] || ''; };

  /* ---------- aba ---------- */
  var iT = ABAS.findIndex(function (a) { return a[0] === 'treino' || a[0] === 'pedidos'; });
  if (!ABAS.some(function (a) { return a[0] === 'feedback'; })) ABAS.splice(iT >= 0 ? iT + 1 : ABAS.length, 0, ['feedback', 'Feedback', 'fala']);
  try { if (sessionStorage.getItem('nex:aba') === 'feedback') N.tab = 'feedback'; } catch (e) { }

  var _casca = casca;
  casca = function () {
    _casca.apply(this, arguments);
    var side = document.querySelector('.side'); if (!side) return;
    var b = side.querySelector('.nv[data-ab2="feedback"]'), ref = side.querySelector('.nv[data-ab2="pedidos"]') || side.querySelector('.nv[data-ab2="treino"]');
    if (b && ref && ref.nextElementSibling !== b) ref.after(b);
    var n = semCiencia().length; if (n) $$('[data-ab2="feedback"]').forEach(function (x) { if (!x.querySelector('.bd2')) x.insertAdjacentHTML('beforeend', '<span class="bd2">' + n + '</span>'); });
  };

  async function tFeedback(el) {
    cabecalho('Feedback', 'O retorno da proprietária sobre o seu mês: pontos fortes, o que melhorar, o combinado e o plano de ação com prazo.');
    if (dono() && !N.quem) { el.innerHTML = P.donoCard('Os feedbacks da equipe você registra no NEX dono, em Feedbacks e planos'); return ligarTopo(el); }
    if (N.quem) { el.innerHTML = barraTopo() + '<div class="card vazio">O feedback de cada pessoa fica no NEX dono.</div>'; return ligarTopo(el); }
    el.innerHTML = barraTopo() + '<div class="sk" style="height:220px"></div>'; ligarTopo(el);
    var r = await Promise.all([meusFb(), minhasCi(), meusFeitos()]); if (N.tab !== 'feedback' || !$('#corpo')) return;
    if (!ok(r[0]) || !ok(r[1])) { var e = (r.find(function (x) { return x && x.erro; }) || {}).erro; el.innerHTML = barraTopo() + (perm(e) ? '<div class="card vazio">O feedback pelo NEX ainda não foi liberado. Avise a proprietária.</div>' : '<div class="card vazio">Não foi possível carregar agora. Toque em Atualizar.</div>'); return ligarTopo(el); }
    var l = r[0], ci = r[1], fe = ok(r[2]) ? r[2] : {};
    var pend = l.filter(function (f) { return !ci[f.id]; }).length, acoes = 0, atr = 0, feitas = 0;
    l.forEach(function (f) { (f.plano || []).forEach(function (it, i) { var s = estado(f, it, i, fe).st; acoes++; if (s === 'at') atr++; if (s === 'ok' || s === 'feito') feitas++; }); });
    el.innerHTML = barraTopo()
      + '<div class="nxa-k"><div><small>Aguardando ciência</small><b>' + pend + '</b><span>feedback(s) para ler</span></div><div><small>Plano de ação</small><b>' + feitas + ' de ' + acoes + '</b><span>ações feitas</span></div><div><small>Atrasadas</small><b>' + atr + '</b><span>ações fora do prazo</span></div></div>'
      + (l.map(function (f) { return cartao(f, ci[f.id], fe); }).join('') || '<div class="card vazio">Você ainda não recebeu feedback. Quando a proprietária registrar o do mês, ele aparece aqui.</div>')
      + '<p class="nota">Dar ciência é confirmar que você leu o feedback e o plano de ação. Quando fizer uma ação, toque em Marcar como feita: a proprietária confere e confirma.</p>';
    ligarTopo(el);
    $$('[data-fbci]', el).forEach(function (b) { b.onclick = function () { darCiencia(l.find(function (f) { return f.id === b.dataset.fbci; }), el); }; });
    $$('[data-fbfz]', el).forEach(function (b) { b.onclick = async function () {
      var f = l.find(function (x) { return x.id === b.dataset.fbfz; }), i = +b.dataset.i, u = eu(), rid = planoId(f, i);
      b.disabled = true;
      try { await FB.db.collection('nexRotinaFeitos').doc(rid + '_' + B.ch(u.email) + '_' + hoje()).set({ rotinaId: rid, email: u.email, dia: hoje(), em: new Date().toISOString() }); limpar(); toast('Ação marcada como feita. A proprietária confere e confirma.'); tFeedback(el); }
      catch (e) { b.disabled = false; toast(perm(e) ? 'Não foi possível marcar. Avise a proprietária.' : 'Sem conexão. Tente de novo.', true); }
    }; });
  }
  function cartao(f, ciEm, fe) {
    var pl = f.plano || [];
    return '<section class="fb27" data-fb="' + esc(f.id) + '"><div class="fb27-h"><span class="ic">' + IC.fala + '</span><div class="t"><b>Feedback de ' + esc(mesNome(f.mes || hoje().slice(0, 7))) + '</b><small>Enviado em ' + esc(dBR(String(f.enviadoEm || f.criadoEm || '').slice(0, 10))) + '</small></div>'
      + (ciEm ? '<span class="nxa-st ok">Ciência dada</span>' : '<span class="nxa-st wa">Aguardando sua ciência</span>') + '</div>'
      + '<div class="fb27-g">' + (f.fortes ? '<div class="fb27-b f"><h4>' + IC.estrela + 'Pontos fortes</h4><p>' + esc(f.fortes) + '</p></div>' : '') + (f.melhorar ? '<div class="fb27-b m"><h4>' + IC.subir2 + 'O que melhorar</h4><p>' + esc(f.melhorar) + '</p></div>' : '') + (f.combinado ? '<div class="fb27-b c"><h4>' + IC.aperto + 'Combinado para o próximo mês</h4><p>' + esc(f.combinado) + '</p></div>' : '') + '</div>'
      + (pl.length ? '<div class="fb27-pl"><b>' + IC.plano + 'Plano de ação</b>' + pl.map(function (it, i) { var s = estado(f, it, i, fe); return '<div class="fb27-i"><div class="tx"><div>' + esc(it.acao) + '</div><span>' + esc(s.txt) + '</span></div>' + pillDe(s.st) + (s.st === 'ab' || s.st === 'at' ? '<button class="btn sec sm" data-fbfz="' + esc(f.id) + '" data-i="' + i + '">Marcar como feita</button>' : '') + '</div>'; }).join('') + '</div>' : '')
      + (f.acompanhamento ? '<div class="fb27-ac"><b>Acompanhamento da proprietária:</b> ' + esc(f.acompanhamento) + '</div>' : '')
      + '<div class="fb27-ci">' + (ciEm ? '<span>Você deu ciência' + (typeof ciEm === 'string' ? ' em ' + esc(dBR(ciEm.slice(0, 10))) : '') + '.</span>' : '<span>Leu tudo? Dê ciência para a proprietária saber que você recebeu.</span><button class="btn sm" data-fbci="' + esc(f.id) + '">Li e dou ciência</button>') + '</div></section>';
  }
  function darCiencia(f, el) {
    if (!f) return;
    janelaNx(svgI('fala', 'var(--azul)') + ' Dar ciência', '<p style="margin:0 0 10px;font-size:14.5px;line-height:1.55">Ao dar ciência você confirma que leu o feedback de <b>' + esc(mesNome(f.mes)) + '</b> e o plano de ação com os prazos. Ciência não quer dizer que concorda com tudo: se quiser conversar, fale com a proprietária.</p><div class="err" id="cpErr"></div>',
      '<button class="btn sec" data-x>Voltar</button><button class="btn" data-ok>Dou ciência</button>', async function (m, fechar) {
        var u = eu();
        try { await FB.db.collection('nexCiencias').doc(f.id + '_' + B.ch(u.email)).set({ avisoId: f.id, email: u.email, em: new Date().toISOString() }); }
        catch (e) { throw new Error(perm(e) ? 'Não foi possível registrar agora. Se você já deu ciência antes, toque em Atualizar.' : 'Sem conexão. Confira a internet e tente de novo.'); }
        fechar(); limpar(); toast('Ciência registrada. Obrigado!'); tFeedback(el); casca2();
      });
  }
  function casca2() { $$('[data-ab2="feedback"] .bd2').forEach(function (x) { var n = semCiencia().length; if (n) x.textContent = n; else x.remove(); }); }
  window.NEX_TABS.feedback = tFeedback;

  /* ---------- comunicados: o feedback não entra na lista; o aviso ao entrar leva para a aba Feedback ---------- */
  var MARCA = /^Feedback do mês:/;
  function tirarDaLista() { if (N.tab !== 'avisos') return; $$('#corpo .nxa-l').forEach(function (r) { var b = r.querySelector('.t > b'); if (b && MARCA.test(b.textContent.trim())) r.remove(); }); }
  var obs = new MutationObserver(function () { if (N.tab === 'avisos') tirarDaLista(); });
  var root = document.getElementById('root'); if (root) obs.observe(root, { childList: true, subtree: true });
  if (typeof janelaNx === 'function') {
    var _jn = janelaNx;
    janelaNx = function (titulo, corpo) {
      if ((titulo === 'Comunicado' || titulo === 'Lembrete') && typeof corpo === 'string' && /Feedback do mês:/.test(corpo.slice(0, 300))) {
        return _jn.call(this, svgI('fala', 'var(--azul)') + ' Você recebeu um feedback', '<p style="margin:0;font-size:14.5px;line-height:1.55">A proprietária registrou o seu feedback do mês, com o plano de ação. Abra para ler e dar ciência.</p>',
          '<button class="btn sec" data-x>Depois</button><button class="btn" data-ok>Ler o feedback</button>', async function (m, fechar) { fechar(); irAba('feedback'); });
      }
      return _jn.apply(this, arguments);
    };
  }
  // lê os feedbacks depois do painel, para o número na aba
  if (typeof extrasCarregar === 'function') { var _ex = extrasCarregar; extrasCarregar = async function () { await _ex.apply(this, arguments); try { if (FB.auth.currentUser && !dono() && !N.quem) { limpar(); await Promise.all([meusFb(), minhasCi()]); } } catch (e) { } }; }
  window.NEXA_FEEDBACK = { meusFb: meusFb, semCiencia: semCiencia };
})();
