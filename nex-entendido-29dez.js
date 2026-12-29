/* =====================================================================
   NEX (29/12): campanhas e avisos na tela ao abrir, com "Marcar como entendido"
   App da equipe (nex.html): ao abrir o NEX, cada pessoa vê, um de cada vez:
     1. as campanhas do mês em andamento ou que vão começar (com a imagem);
     2. os comunicados e lembretes da proprietária que ela ainda não marcou;
     3. os recados do mural dos últimos 21 dias que ela ainda não marcou;
     4. por último, o convite para ler o feedback do mês, se houver (a ciência continua na aba Feedback).
   Depois de "Marcar como entendido" não aparece de novo. A campanha volta a aparecer se a proprietária
   mudar o nome, as datas, a regra ou a imagem (cada mudança vira uma versão nova).
   Quem marcou fica no banco, na coleção que já existe (nexCiencias, a mesma do "Entendido" dos comunicados):
     nexCiencias/cp_<campanha>_<versão>_<chave>   campanha
     nexCiencias/<aviso>_<chave>                  comunicado ou lembrete (igual a antes)
     nexCiencias/mu_<recado>_<chave>              recado do mural
   Sem regra nova do Firestore.
   Proprietária: na aba Campanhas do NEX e no NEX dono (Campanhas, Comunicados e lembretes, Mural da equipe)
   aparece quem já marcou como entendido e quem ainda não. Botão "Ver como a equipe vê" mostra a janela.
   As janelas antigas (campanha só neste aparelho e comunicado um por vez) ficam desligadas por este arquivo.
   Para voltar como era: tirar a linha <script src="nex-entendido-29dez.js"> do nex.html e do nex-dono.html.
   ===================================================================== */
(function () {
  'use strict';
  if (typeof N === 'undefined' && typeof VIEWS === 'undefined') return;
  var B = window.NEXB; if (!B) return;
  var $q = function (s, r) { return (r || document).querySelector(s); }, $a = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc2 = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var hojeBR = function () { return B.hojeBR(); };
  var ddmm = function (d) { return d ? String(d).slice(8, 10) + '/' + String(d).slice(5, 7) : ''; };
  var brl2 = function (v) { return (+v || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }); };
  var num2 = function (v) { return (+v || 0).toLocaleString('pt-BR', { maximumFractionDigits: 1 }); };
  var docs = function (s) { return s.docs.map(function (d) { var o = d.data(); o.id = d.id; return o; }); };
  var permErr = function (e) { return /permission|insufficient/i.test(String((e && (e.code || e.message)) || '')); };

  // versão da campanha: muda quando muda o que a pessoa vê (nome, datas, regra ou imagem)
  function hash(s) { var h = 5381; for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) >>> 0; return h.toString(36); }
  function versaoCamp(c, imgEm) { return hash([c.nome, c.fonte, c.produtoId || '', c.inicio, c.fim, c.tipoPremio, +c.cada || 0, +c.valorCada || 0, +c.teto || 0, +c.alvo || 0, +c.premio || 0, c.temImagem ? 1 : 0, c.temImagem ? (imgEm || '') : ''].join('|')); }
  var idCamp = function (c, v) { return 'cp_' + c.id + '_' + v; };
  var idMural = function (r) { return 'mu_' + r.id; };
  var IMG = {};
  async function imgDoc(id) {
    if (id in IMG) return IMG[id];
    try { var s = await FB.db.collection('nexCampanhaImagens').doc(id).get(), d = s.exists ? s.data() : null; IMG[id] = d && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(String(d.imagem || '')) ? { src: d.imagem, em: String(d.em || '') } : null; }
    catch (e) { IMG[id] = null; }
    return IMG[id];
  }
  async function versaoDe(c) { var im = c.temImagem ? await imgDoc(c.id) : null; return { v: versaoCamp(c, im && im.em), img: im && im.src }; }
  var FONTE = { vendas: 'Vendas de planos', recrut: 'Recrutamento', vagas: 'Vagas preenchidas', valor: 'Valor vendido', produto: 'Produto lançado no NEX (validado)' };
  var fonteTxt = function (c) { return (typeof CP_FONTE !== 'undefined' && CP_FONTE[c.fonte] && CP_FONTE[c.fonte][0]) || (c.fonte === 'produto' && c.produtoNome ? 'Produto: ' + c.produtoNome : FONTE[c.fonte] || ''); };
  var ehRs = function (c) { return c.fonte === 'valor'; };
  var valTxt = function (c, v) { return ehRs(c) ? brl2(v) : num2(v); };
  var sitCamp = function (c) { var h = hojeBR(); return c.cancelada ? 'CANCELADA' : h < c.inicio ? 'AGENDADA' : h > c.fim ? 'ENCERRADA' : 'EM_ANDAMENTO'; };

  var css = document.createElement('style');
  css.textContent = [
    '.en29 .mb{max-width:600px}.en29 .mc{padding:20px 22px}.en29 .mf{justify-content:space-between;align-items:center;flex-wrap:wrap}',
    '.en29-n{font-size:12.5px;color:#667085;font-weight:600}.en29-tp{font-size:12.5px;font-weight:700;color:#1A5CFF;display:flex;gap:6px;align-items:center;text-transform:uppercase;letter-spacing:.04em}',
    '.en29-tp svg{width:15px;height:15px}.en29 h3.en29-h{margin:6px 0 12px;font-size:20px;line-height:1.3}.en29-img{display:block;width:100%;max-height:52vh;object-fit:contain;border-radius:14px;background:#F2F4F7;margin-bottom:14px;cursor:zoom-in}',
    '.en29-f{display:grid;grid-template-columns:1fr 1fr;gap:10px}.en29-f div{background:#F7F9FD;border-radius:12px;padding:10px 12px}.en29-f small{display:block;color:#667085;font-size:12px}.en29-f b{font-size:14.5px}',
    '.en29-tx{white-space:pre-wrap;font-size:14.5px;line-height:1.55}.en29-q{font-size:12.5px;color:#667085;margin-top:10px}.en29-er{color:#B42318;font-size:13px;min-height:0;margin-top:8px}',
    '.en29-bt{display:flex;gap:8px;flex-wrap:wrap;margin-left:auto}.en29-bt .btn{display:inline-flex;gap:6px;align-items:center}.en29-bt svg{width:16px;height:16px}',
    '.en29-pv{border:1px solid #E4E7EC;border-radius:14px;padding:12px 14px;margin-top:12px;background:#FCFCFD}.en29-pv>b{display:flex;gap:6px;align-items:center;font-size:13.5px;margin-bottom:8px}.en29-pv>b svg{width:16px;height:16px;color:#1A5CFF}',
    '.en29-ch{display:flex;gap:6px;flex-wrap:wrap}.en29-ch span{font-size:12.5px;font-weight:600;border-radius:999px;padding:4px 10px;background:#F2F4F7;color:#475467;display:inline-flex;gap:5px;align-items:center}.en29-ch span svg{width:13px;height:13px}',
    '.en29-ch span.ok{background:#ECFDF3;color:#067647}.en29-ch span.ant{background:#FFF6E5;color:#93370D}.en29-rs{font-size:12.5px;color:#667085;margin:8px 0 0;display:flex;gap:10px;flex-wrap:wrap;align-items:center;justify-content:space-between}',
    '@media(max-width:560px){.en29-f{grid-template-columns:1fr}.en29 .mf .btn{flex:1}}'
  ].join('');
  document.head.appendChild(css);
  var I = {
    ok: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>',
    relogio: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    bandeira: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 21V4M5 4h11l-2 4 2 4H5"/></svg>',
    sino: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.9 1.9 0 0 0 3.4 0"/></svg>',
    mural: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 11v2a1 1 0 0 0 1 1h2l5 4V6L6 10H4a1 1 0 0 0-1 1z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>',
    fala: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a8 8 0 0 1-11.6 7.1L4 21l1.9-5.4A8 8 0 1 1 21 12z"/></svg>',
    olho: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',
    vistos: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12 7 17 17 7M12 16l1 1 9-9"/></svg>'
  };

  // a janela (a mesma para a equipe e para a prévia da proprietária)
  function corpoItem(it) {
    if (it.tipo === 'camp') {
      var c = it.c, cada = c.tipoPremio === 'CADA';
      return (it.img ? '<img class="en29-img" alt="Imagem da campanha" src="' + it.img + '" data-en29z>' : '')
        + '<div class="en29-tp">' + I.bandeira + (sitCamp(c) === 'AGENDADA' ? 'Campanha que vai começar' : 'Campanha em andamento') + '</div><h3 class="en29-h">' + esc2(c.nome) + '</h3>'
        + '<div class="en29-f"><div><small>Período</small><b>' + ddmm(c.inicio) + ' a ' + ddmm(c.fim) + '</b></div><div><small>O que conta</small><b>' + esc2(fonteTxt(c)) + '</b></div>'
        + (cada ? '<div><small>A cada</small><b>' + valTxt(c, c.cada) + '</b></div><div><small>Paga</small><b>' + brl2(c.valorCada) + (+c.teto > 0 ? ' (até ' + brl2(c.teto) + ')' : '') + '</b></div>'
          : '<div><small>Alvo por pessoa</small><b>' + valTxt(c, c.alvo) + '</b></div><div><small>Prêmio de quem bater</small><b>' + brl2(c.premio) + '</b></div>') + '</div>'
        + '<p class="en29-q">O prêmio da campanha fica à parte da comissão e do bônus das metas. Acompanhe na aba Campanhas.</p>';
    }
    if (it.tipo === 'aviso') {
      var a = it.a;
      return (it.img ? '<img class="en29-img" alt="Imagem do comunicado" src="' + it.img + '" data-en29z>' : '')
        + '<div class="en29-tp">' + (a.tipo === 'lembrete' ? I.relogio + 'Lembrete' : I.sino + 'Comunicado') + '</div><h3 class="en29-h">' + esc2(a.titulo) + '</h3><div class="en29-tx">' + esc2(a.texto) + '</div>'
        + '<p class="en29-q">Enviado pela proprietária' + (a.criadoEm ? ' em ' + esc2(ddmm(String(a.criadoEm).slice(0, 10))) : '') + '.</p>';
    }
    if (it.tipo === 'mural') {
      var r = it.r;
      return '<div class="en29-tp">' + I.mural + 'Recado no mural da equipe</div><div class="en29-tx" style="margin-top:10px;font-size:15.5px">' + esc2(r.texto) + '</div>'
        + '<p class="en29-q">Publicado pela proprietária' + (r.em ? ' em ' + esc2(ddmm(String(r.em).slice(0, 10))) : '') + '. Fica também na aba Mural da equipe.</p>';
    }
    return '<div class="en29-tp">' + I.fala + 'Feedback do mês</div><h3 class="en29-h">Você recebeu um feedback</h3><div class="en29-tx">A proprietária registrou o seu feedback do mês, com o plano de ação. Abra para ler e dar ciência.</div>';
  }
  function abrir(it, n, tot, prev, depois) {
    var fb = it.tipo === 'feedback';
    var bts = '<span class="en29-n">' + (tot > 1 ? (n + ' de ' + tot) : '') + '</span><span class="en29-bt">'
      + (prev ? '<button class="btn" data-x>Fechar a prévia</button>' : fb ? '<button class="btn sec" data-x>Depois</button><button class="btn" data-ok>Ler o feedback</button>' : '<button class="btn" data-ok>' + I.ok + 'Marcar como entendido</button>') + '</span>';
    var dv = document.createElement('div'); dv.className = 'modal en29';
    dv.innerHTML = '<div class="mb" role="dialog" aria-modal="true" aria-label="' + (it.tipo === 'camp' ? 'Campanha' : it.tipo === 'mural' ? 'Recado do mural' : fb ? 'Feedback' : 'Comunicado') + '"><div class="mc">' + corpoItem(it) + '<div class="en29-er" role="alert"></div></div><div class="mf">' + bts + '</div></div>';
    document.body.appendChild(dv);
    var fechar = function () { dv.remove(); if (depois) depois(); };
    $a('[data-x]', dv).forEach(function (b) { b.onclick = fechar; });
    var z = $q('[data-en29z]', dv); if (z) z.onclick = function () { if (typeof verImagem === 'function') verImagem(z.src); };
    var ok = $q('[data-ok]', dv);
    if (ok) { setTimeout(function () { ok.focus(); }, 30); ok.onclick = async function () {
      if (fb) { dv.remove(); if (typeof irAba === 'function') irAba('feedback'); return; }
      ok.disabled = true; var er = $q('.en29-er', dv); er.textContent = '';
      try { await marcar(it.cid); fechar(); }
      catch (e) { ok.disabled = false; er.innerHTML = 'Não foi possível marcar agora. ' + (permErr(e) ? 'Avise a proprietária.' : 'Confira a internet e toque de novo.') + ' <button type="button" class="btn sec sm" data-x2>Fechar por agora</button>'; $q('[data-x2]', dv).onclick = fechar; }
    }; }
    if (prev) { var xb = $q('[data-x]', dv); if (xb) setTimeout(function () { xb.focus(); }, 30); dv.onclick = function (e) { if (e.target === dv) fechar(); }; }
    return dv;
  }
  async function marcar(cid) {
    var u = FB.auth.currentUser, email = String((u && u.email) || '').toLowerCase();
    await FB.db.collection('nexCiencias').doc(cid + '_' + B.ch(email)).set({ avisoId: cid, email: email, em: new Date().toISOString() });
    var P = window.NEXA_PONTO; if (P && P.NA && P.NA.c) { delete P.NA.c.cienc; delete P.NA.c['fb27:c']; }
    APP.marcados[cid] = 1;
  }
  var APP = { feito: false, marcados: {}, tentou: 0 };
  window.NEX_ENTENDIDO = { versaoCamp: versaoCamp, versaoDe: versaoDe, idCamp: idCamp, idMural: idMural, prever: function (it) { return abrir(it, 1, 1, true); }, APP: APP };

  /* ===================== App da equipe (nex.html) ===================== */
  if (typeof pintarMeu === 'function' && typeof N !== 'undefined') {
    var P = window.NEXA_PONTO;
    // desliga as janelas antigas (a campanha ficava só neste aparelho e o comunicado aparecia um por vez)
    try { if (typeof CP !== 'undefined') CP.avisou = 1; } catch (e) { }
    if (P && P.NA) P.NA.popup = true;
    var ehDono = function () { return !!(N.d && N.d.todos); };
    async function montarFila() {
      var u = FB.auth.currentUser, email = String(u.email || '').toLowerCase(), k = B.ch(email), fila = [];
      var r = await Promise.all([
        FB.db.collection('nexCiencias').where('email', '==', email).get().then(docs).catch(function (e) { return { erro: e }; }),
        typeof campanhas === 'function' && typeof mesAtual === 'function' ? campanhas(mesAtual()).catch(function () { return null; }) : null,
        Promise.all([FB.db.collection('nexAvisos').where('alvos', 'array-contains', 'todos').get(), FB.db.collection('nexAvisos').where('alvos', 'array-contains', k).get()]).then(function (x) { var v = {}, l = []; x.forEach(function (s) { docs(s).forEach(function (a) { if (!v[a.id]) { v[a.id] = 1; l.push(a); } }); }); return l; }).catch(function () { return []; }),
        FB.db.collection('nexFechamentos').doc('mural').get().then(function (s) { return s.exists ? s.data() : {}; }).catch(function () { return {}; })
      ]);
      if (r[0] && r[0].erro) return null; // sem ler o que já foi marcado, não mostra nada (para não repetir)
      var lidos = {}; r[0].forEach(function (c) { lidos[c.avisoId] = 1; }); Object.keys(APP.marcados).forEach(function (x) { lidos[x] = 1; });
      var agora = new Date().toISOString();
      // 1. campanhas em andamento ou que vão começar neste mês
      var camps = (r[1] || []).filter(function (c) { var s = sitCamp(c); return s === 'EM_ANDAMENTO' || s === 'AGENDADA'; });
      for (var i = 0; i < camps.length; i++) { var c = camps[i], vv = await versaoDe(c), cid = idCamp(c, vv.v); if (!lidos[cid]) fila.push({ tipo: 'camp', c: c, img: vv.img, cid: cid }); }
      // 2. comunicados e lembretes (o feedback vai para o fim, como convite)
      var av = (r[2] || []).filter(function (a) { return !a.arquivado && (a.tipo !== 'lembrete' || !a.quando || a.quando <= agora); }).sort(function (a, b) { return String(a.criadoEm || '').localeCompare(String(b.criadoEm || '')); });
      var fbs = av.filter(function (a) { return a.tipo === 'feedback' && !lidos[a.id]; });
      for (var j = 0; j < av.length; j++) { var a = av[j]; if (a.tipo === 'feedback' || lidos[a.id]) continue; var im = a.temImagem ? await imgDoc('aviso_' + a.id) : null; fila.push({ tipo: 'aviso', a: a, img: im && im.src, cid: a.id }); }
      // 3. recados do mural dos últimos 21 dias
      var lim = new Date(Date.now() - 21 * 864e5).toISOString();
      ((r[3] && r[3].recados) || []).filter(function (x) { return x && x.id && String(x.em || '') >= lim && !lidos[idMural(x)]; }).sort(function (a, b) { return String(a.em).localeCompare(String(b.em)); })
        .forEach(function (x) { fila.push({ tipo: 'mural', r: x, cid: idMural(x) }); });
      if (fbs.length) fila.push({ tipo: 'feedback' });
      return fila;
    }
    async function mostrar() {
      if (APP.feito || !FB.auth.currentUser || !N.d || ehDono() || N.quem) return;
      if ($q('.modal')) { if (++APP.tentou < 20) setTimeout(mostrar, 1500); return; } // espera outra janela (treinamento, pedido) fechar
      APP.feito = true;
      var fila = await montarFila(); if (!fila || !fila.length) return;
      var tot = fila.length, n = 0;
      var prox = function () { var it = fila.shift(); if (!it) { if (N.tab === 'avisos' && window.NEX_TABS && NEX_TABS.avisos && $q('#corpo')) NEX_TABS.avisos($q('#corpo')); return; } n++; abrir(it, n, tot, false, prox); };
      prox();
    }
    var _pm = pintarMeu;
    pintarMeu = function () { var r = _pm.apply(this, arguments); if (!APP.feito) setTimeout(mostrar, 700); return r; };
    // na aba Avisos e rotinas o botão também diz "Marcar como entendido"
    var trocarTextos = function () { if (N.tab !== 'avisos') return; $a('#corpo [data-ci]').forEach(function (b) { if (b.textContent !== 'Marcar como entendido') b.textContent = 'Marcar como entendido'; }); $a('#corpo .nxa-st.ok').forEach(function (s) { if (s.textContent === 'Lido') s.textContent = 'Entendido'; }); };
    var raiz = document.getElementById('root') || document.body; new MutationObserver(trocarTextos).observe(raiz, { childList: true, subtree: true });

    /* ---------- proprietária na aba Campanhas do NEX: quem já marcou ---------- */
    if (typeof tCamp === 'function') {
      var _tCamp = tCamp;
      var novoTCamp = async function (el) {
        var r = await _tCamp.apply(this, arguments);
        try { await quemViuNoApp(el); } catch (e) { }
        return r;
      };
      try { tCamp = novoTCamp; } catch (e) { }
      if (window.NEX_TABS) window.NEX_TABS.camp = novoTCamp;
    }
    async function quemViuNoApp(el) {
      if (!ehDono() || N.quem || N.tab !== 'camp' || typeof CP === 'undefined') return;
      var l = (CP.lista && CP.lista[N.d.mes]) || [], eq = (N.d.equipe || []).filter(function (p) { return p.email; });
      var pessoas = eq.length ? eq.map(function (p) { return { email: String(p.email).toLowerCase(), nome: p.nome || p.email }; }) : await pessoasEquipe();
      $a('#corpo p.nota').forEach(function (p) { p.innerHTML = p.innerHTML.replace('até tocar em Entendido', 'até marcar como entendido'); });
      for (var i = 0; i < l.length; i++) {
        var c = l[i], sec = $q('[data-cp="' + c.id + '"]', el); if (!sec || sec.querySelector('.en29-pv') || c.cancelada) continue;
        var vv = await versaoDe(c), ci = await cienciasCamp(c.id);
        sec.insertAdjacentHTML('beforeend', blocoQuem(pessoas, ci, idCamp(c, vv.v), true, sitCamp(c) === 'ENCERRADA'));
        var pb = sec.querySelector('[data-en29prev]'); if (pb) (function (c, vv) { pb.onclick = function () { abrir({ tipo: 'camp', c: c, img: vv.img }, 1, 1, true); }; })(c, vv);
      }
    }
  }

  /* ===================== comum: quem marcou ===================== */
  async function pessoasEquipe() {
    try { var s = await FB.db.doc('plataforma/equipe').get(), m = (s.exists && s.data().membros) || {}; return Object.keys(m).filter(function (e) { return m[e] && m[e].papel !== 'dono' && m[e].ativo !== false; }).map(function (e) { return { email: e.toLowerCase(), nome: m[e].nome || e }; }); } catch (e) { return []; }
  }
  async function cienciasCamp(cid) {
    try { var p = 'cp_' + cid + '_'; return docs(await FB.db.collection('nexCiencias').where('avisoId', '>=', p).where('avisoId', '<=', p + '\uf8ff').get()); } catch (e) { return null; }
  }
  // ci: lista de nexCiencias; atual: avisoId da versão de agora
  function blocoQuem(pessoas, ci, atual, comPrevia, encerrada) {
    if (ci === null) return '<div class="en29-pv"><b>' + I.vistos + 'Quem marcou como entendido</b><span class="un">Não foi possível ler agora.</span></div>';
    var ok = [], ant = [], nao = [];
    pessoas.forEach(function (p) {
      var meus = ci.filter(function (c) { return String(c.email || '').toLowerCase() === p.email; });
      if (meus.some(function (c) { return c.avisoId === atual; })) ok.push(p); else if (meus.length) ant.push(p); else nao.push(p);
    });
    var nm = function (p) { return esc2(String(p.nome || p.email).split(' ')[0]); };
    var chips = ok.map(function (p) { return '<span class="ok">' + I.ok + nm(p) + '</span>'; }).concat(ant.map(function (p) { return '<span class="ant" title="Marcou antes de a campanha mudar">' + nm(p) + ' · versão antiga</span>'; }), nao.map(function (p) { return '<span>' + nm(p) + ' · ainda não</span>'; })).join('');
    return '<div class="en29-pv"><b>' + I.vistos + 'Quem marcou como entendido</b><div class="en29-ch">' + (chips || '<span>Ninguém na equipe ainda.</span>') + '</div>'
      + '<div class="en29-rs"><span>' + ok.length + ' de ' + pessoas.length + ' marcaram' + (ant.length ? ' · ' + ant.length + (ant.length > 1 ? ' viram a versão antiga e vão ver de novo' : ' viu a versão antiga e vai ver de novo') : '') + (encerrada ? '' : nao.length || ant.length ? '. Quem falta vê a janela ao abrir o NEX.' : '.') + '</span>'
      + (comPrevia ? '<button type="button" class="btn sec sm" data-en29prev>' + I.olho + 'Ver como a equipe vê</button>' : '') + '</div></div>';
  }
  function blocoSimples(pessoas, ci, cid, alvo) {
    var lst = pessoas.filter(function (p) { return !alvo || alvo(p); }), ok = lst.filter(function (p) { return ci.some(function (c) { return c.avisoId === cid && String(c.email || '').toLowerCase() === p.email; }); });
    var nm = function (p) { return esc2(String(p.nome || p.email).split(' ')[0]); };
    return '<div class="en29-ch">' + lst.map(function (p) { var s = ok.indexOf(p) >= 0; return '<span class="' + (s ? 'ok' : '') + '">' + (s ? I.ok : '') + nm(p) + (s ? '' : ' · ainda não') + '</span>'; }).join('') + '</div><p class="en29-rs" style="margin-top:6px"><span>' + ok.length + ' de ' + lst.length + ' marcaram como entendido</span></p>';
  }

  /* ===================== NEX dono (nex-dono.html) ===================== */
  if (typeof VIEWS === 'object' && typeof D !== 'undefined') {
    var pesD = function () { return (D.pessoas || []).filter(function (p) { return p.ativo !== false; }).map(function (p) { return { email: String(p.email).toLowerCase(), nome: p.nome || p.email }; }); };
    // Campanhas
    if (VIEWS.camp) {
      var _vc = VIEWS.camp;
      VIEWS.camp = function (el) {
        var r = _vc.apply(this, arguments);
        var camp = (D.camp || []).slice().sort(function (a, b) { return String(a.inicio).localeCompare(String(b.inicio)); });
        $a('section.card', el).forEach(function (s, i) {
          var c = camp[i]; if (!c || c.cancelada || s.querySelector('.en29-pv')) return;
          versaoDe(c).then(function (vv) {
            if (!document.body.contains(s) || s.querySelector('.en29-pv')) return;
            s.insertAdjacentHTML('beforeend', blocoQuem(pesD(), (D.cienc || []).filter(function (x) { return String(x.avisoId || '').indexOf('cp_' + c.id + '_') === 0; }), idCamp(c, vv.v), true, sitCamp(c) === 'ENCERRADA'));
            var pb = s.querySelector('[data-en29prev]'); if (pb) pb.onclick = function () { abrir({ tipo: 'camp', c: c, img: vv.img }, 1, 1, true); };
          });
        });
        return r;
      };
    }
    // Comunicados e lembretes: a lista de quem leu passa a dizer "entendido" e ganha o total
    if (VIEWS.avisos) {
      var _va = VIEWS.avisos;
      VIEWS.avisos = function (el) {
        var r = _va.apply(this, arguments);
        var lst = (D.avisos || []);
        $a('section.card', el).forEach(function (s, i) {
          var arq = s.querySelector('[data-arq]'), h = s.querySelector('h2'), ht = h ? h.textContent.trim() : '';
          var a = (arq && lst.find(function (x) { return x.id === arq.dataset.arq; })) || lst.find(function (x) { return x.titulo && ht.indexOf(x.titulo) === 0; }) || lst[i];
          if (!a || s.querySelector('.en29-rs')) return;
          var alvo = function (p) { return (a.alvos || []).indexOf('todos') >= 0 || (a.alvos || []).indexOf(B.ch(p.email)) >= 0; };
          var box = $a('div', s).find(function (d) { return d.style.flexWrap === 'wrap' && d.style.marginTop === '8px' && !d.querySelector('button'); });
          var html = blocoSimples(pesD(), D.cienc || [], a.id, alvo);
          if (box) box.outerHTML = html; else { var u = s.querySelector('.un'); if (u) u.insertAdjacentHTML('afterend', html); }
        });
        return r;
      };
    }
    // Mural da equipe: quem marcou cada recado
    if (VIEWS.mural) {
      var _vm = VIEWS.mural;
      VIEWS.mural = async function (el) {
        var r = await _vm.apply(this, arguments);
        if (D.view !== 'mural') return r;
        var rec = ((D.fech && D.fech.mural && D.fech.mural.recados) || []);
        $a('[data-mrx]', el).forEach(function (b) {
          var x = rec.find(function (y) { return y.id === b.dataset.mrx; }), it = b.closest('.eg27-it'), t = it && it.querySelector('.t'); if (!x || !t || t.querySelector('.en29-ch')) return;
          t.insertAdjacentHTML('beforeend', blocoSimples(pesD(), D.cienc || [], idMural(x)));
        });
        return r;
      };
    }
  }
})();
