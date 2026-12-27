/* =====================================================================
   NEX app (27/12): quiz no fim de cada módulo do treinamento
   O módulo que tem quiz só conta como concluído depois de acertar todas as perguntas dele (no lugar de
   "Marcar como lido"). A prova final só abre com todos os módulos concluídos, e o certificado só sai com
   todos os quizzes acertados. O módulo sem quiz continua com "Marcar como lido".
   Banco: perguntas em nexTrilha/quiz (sem as respostas certas); respostas certas em nexConfig/trilhaQuiz
   (só a proprietária lê); resultado de cada pessoa em nexTreinoMod/<chave>_<id do quiz>, conferido pelas
   regras do Firestore (bloco nexTreinoMod da COLAR-TUDO v19 ou seguinte). Sem esse bloco colado, o NEX
   continua como antes ("Marcar como lido") e nada trava.
   Para voltar como era: tirar a linha <script src="nex-app-quiz-27dez.js"> do nex.html.
   ===================================================================== */
(function () {
  'use strict';
  if (typeof N === 'undefined' || !window.NEX_TABS || !window.NEXA_PONTO || !window.NEXB || !window.NEXEQ) return;
  var P = window.NEXA_PONTO, B = window.NEXB, Q = window.NEXEQ, NA = P.NA;
  var NQ = 5, ESPERA = 60; // até 5 perguntas por módulo; nova tentativa 1 minuto depois (as regras conferem)
  var css = document.createElement('style');
  css.textContent = [
    '.qz27{margin-top:12px;border:1px solid #DCE6FF;background:#F7F9FF;border-radius:14px;padding:12px 14px}.qz27 h5{margin:0 0 4px;font-size:13.5px;display:flex;gap:6px;align-items:center;color:#1E3A8A}.qz27 h5 svg{width:16px;height:16px}',
    '.qz27 p{margin:0 0 8px;font-size:13px;color:var(--muted);white-space:normal}.qz27 .nq-q{background:#fff}.qz27-ok{display:inline-flex;gap:6px;align-items:center;font-size:13px;font-weight:700;color:var(--ok);margin-top:12px}.qz27-ok svg{width:16px;height:16px}',
    '.qz27-tag{font-size:11px;font-weight:700;border-radius:99px;padding:2px 8px;background:#EEF3FF;color:#1A5CFF;margin-left:6px;flex:none}.qz27-tag.ok{background:var(--ok-s);color:var(--ok)}'
  ].join('');
  document.head.appendChild(css);
  var IQ = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14M12 17.5h.01"/></svg>';
  var IOK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>';

  var eu = P.eu, dono = P.dono, perm = P.perm;
  var ok = function (x) { return x && !x.erro; };
  async function ler(k, fn) { if (k in NA.c) return NA.c[k]; try { NA.c[k] = await fn(); } catch (e) { NA.c[k] = { erro: e }; } return NA.c[k]; }
  // chave do módulo pelo título (a mesma do NEX dono): o quiz acompanha o módulo mesmo se a ordem mudar
  function mkDe(t) { var s = String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim(), h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return 'm' + h.toString(36); }
  var trilha = function () { return ler('eq:tri', async function () { var s = await FB.db.collection('nexTrilha').doc('atual').get(); return s.exists ? s.data() : null; }); };
  var quiz = function () { return ler('qz27:q', async function () { var s = await FB.db.collection('nexTrilha').doc('quiz').get(); return s.exists ? (s.data().mods || {}) : {}; }); };
  var meus = function () { return ler('qz27:r', async function () { var m = {}; (await FB.db.collection('nexTreinoMod').where('email', '==', eu().email).get()).docs.forEach(function (d) { var o = d.data(); m[o.qid] = o; }); return m; }); };
  var lidoK = function (t, i) { return 'nex:treino:' + (t.versao || 1) + ':' + i; };
  var segs = function (x) { return (x && x.em && (x.em.seconds || (x.em.toDate && x.em.toDate().getTime() / 1000))) || 0; };

  // estado do quiz de cada módulo da trilha: null = sem quiz (ou regras ainda não coladas)
  async function estado() {
    if (!FB.auth.currentUser || dono() || N.quem) return null;
    var r = await Promise.all([trilha(), quiz(), meus()]);
    if (!ok(r[0]) || !r[0] || !ok(r[1]) || !ok(r[2])) return null; // sem as regras novas: como antes
    var t = r[0], qz = r[1], res = r[2];
    var mods = (t.modulos || []).map(function (m, i) { var q = qz[mkDe(m.titulo)]; if (!q || !q.qid || !(q.perguntas || []).length) return null; var x = res[q.qid] || null; return { i: i, q: q, res: x, ok: !!(x && x.status === 'aprovado') }; });
    return { t: t, mods: mods, com: mods.filter(Boolean), todos: mods.filter(Boolean).every(function (m) { return m.ok; }) };
  }
  // o NEX conta o módulo como lido pela marca no aparelho: para módulo com quiz, a marca segue o quiz
  function sincronizar(E) { try { E.mods.forEach(function (m) { if (!m) return; if (m.ok) localStorage.setItem(lidoK(E.t, m.i), '1'); else localStorage.removeItem(lidoK(E.t, m.i)); }); } catch (e) { } }

  var E = null, EL = null, ocupado = false;
  function decorar() {
    if (!E || !EL || N.tab !== 'treino' || ocupado) return; ocupado = true;
    try {
      E.mods.forEach(function (m) {
        if (!m) return; var box = EL.querySelector('.nq-mod[data-mi="' + m.i + '"]'); if (!box) return;
        var tt = box.querySelector('.tt'); if (tt && !box.querySelector('.qz27-tag')) tt.insertAdjacentHTML('afterend', '<span class="qz27-tag' + (m.ok ? ' ok' : '') + '">' + (m.ok ? 'Quiz acertado' : 'Quiz') + '</span>');
        var cp = box.querySelector('.cp'); if (!cp || cp.querySelector('.qz27,.qz27-ok')) return;
        var bl = cp.querySelector('[data-ml]'); if (bl) bl.parentNode.remove();
        if (m.ok) { cp.insertAdjacentHTML('beforeend', '<div class="qz27-ok">' + IOK + 'Quiz acertado: módulo concluído</div>'); return; }
        var falta = m.res ? Math.max(0, segs(m.res) + ESPERA - Date.now() / 1000) : 0, n = m.q.perguntas.length;
        cp.insertAdjacentHTML('beforeend', '<div class="qz27" data-qz="' + m.i + '"><h5>' + IQ + 'Quiz do módulo</h5><p>' + n + ' pergunta(s). O módulo só conta como concluído quando você acertar todas.' + (m.res ? ' Na última tentativa você acertou ' + (+m.res.acertos || 0) + ' de ' + (+m.res.total || n) + '.' : '') + '</p>'
          + m.q.perguntas.map(function (q, j) { return '<div class="nq-q" role="radiogroup" aria-label="Pergunta ' + (j + 1) + ' do quiz"><b>' + (j + 1) + '. ' + esc(q.p) + '</b>' + (q.op || []).map(function (o, k) { return '<label><input type="radio" name="qz' + m.i + '_' + j + '" value="' + k + '">' + esc(o) + '</label>'; }).join('') + '</div>'; }).join('')
          + '<div class="err" role="alert" style="color:var(--bad);font-size:13.5px;min-height:18px" data-qze></div><div style="display:flex;justify-content:flex-end"><button class="btn sm" data-qzenv="' + m.i + '"' + (falta > 0 ? ' disabled' : '') + '>' + (falta > 0 ? 'Tente de novo às ' + new Date(Date.now() + falta * 1000).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) : 'Enviar o quiz') + '</button></div></div>');
        if (falta > 0) setTimeout(function () { var b = EL && EL.querySelector('[data-qzenv="' + m.i + '"]'); if (b) { b.disabled = false; b.textContent = 'Enviar o quiz'; } }, falta * 1000 + 300);
        cp.querySelector('[data-qzenv]').onclick = function () { enviar(m, cp); };
      });
      // textos do progresso, da prova e do certificado
      $$('section.card div', EL).forEach(function (x) { if (!x.children.length && /módulo\(s\) lido\(s\)$/.test(x.textContent)) x.textContent = x.textContent.replace('lido(s)', 'concluído(s)'); });
      $$('section.card', EL).forEach(function (s) { var p = s.querySelector('p.h'); if (p && /^Leia todos os módulos para liberar a prova/.test(p.textContent)) p.textContent = p.textContent.replace('Leia todos os módulos para liberar a prova', 'Conclua todos os módulos para liberar a prova (os módulos com quiz contam quando você acerta o quiz)'); });
      var cb = EL.querySelector('#tqC');
      if (cb && !E.todos && !EL.querySelector('[data-qzcert]')) { cb.style.display = 'none'; cb.insertAdjacentHTML('afterend', '<small data-qzcert style="color:#F5C451;max-width:260px">O certificado sai quando você acertar o quiz de todos os módulos (' + E.com.filter(function (m) { return m.ok; }).length + ' de ' + E.com.length + ').</small>'); }
    } finally { ocupado = false; }
  }
  async function enviar(m, cp) {
    var b = cp.querySelector('[data-qzenv]'), er = cp.querySelector('[data-qze]'), n = m.q.perguntas.length;
    var resp = m.q.perguntas.map(function (q, j) { var x = cp.querySelector('input[name="qz' + m.i + '_' + j + '"]:checked'); return x ? +x.value : null; });
    if (resp.some(function (x) { return x == null; })) { er.textContent = 'Responda todas as perguntas do quiz.'; return; }
    b.disabled = true; b.textContent = 'Corrigindo…'; er.textContent = '';
    var u = eu(), base = { email: u.email, uid: u.uid, nome: String((N.d.eu && N.d.eu.nome) || '').slice(0, 120), qid: m.q.qid, modulo: String(E.t.modulos[m.i].titulo || '').slice(0, 80), respostas: [], total: n, tentativas: ((m.res && +m.res.tentativas) || 0) + 1 };
    for (var k = 0; k < NQ; k++) base.respostas.push(resp[k] != null ? resp[k] : -1);
    var ref = FB.db.collection('nexTreinoMod').doc(B.ch(u.email) + '_' + m.q.qid), achou = null;
    // as regras do Firestore conferem a nota: só grava com o número certo de acertos
    for (var a = n; a >= 0 && achou == null; a--) { try { await ref.set(Object.assign({}, base, { acertos: a, status: a >= n ? 'aprovado' : 'reprovado', em: firebase.firestore.FieldValue.serverTimestamp() })); achou = a; } catch (e) { if (!perm(e)) { b.disabled = false; b.textContent = 'Enviar o quiz'; er.textContent = 'Sem conexão. Confira a internet e tente de novo.'; return; } } }
    delete NA.c['qz27:r'];
    if (achou == null) { b.disabled = false; b.textContent = 'Enviar o quiz'; er.textContent = 'Não foi possível corrigir agora. Se você tentou há pouco, espere 1 minuto. Se continuar, avise a proprietária.'; return; }
    if (achou >= n) { toast('Você acertou o quiz. Módulo concluído!'); await abrir(m.i + 1); }
    else { toast('Você acertou ' + achou + ' de ' + n + '. Releia o módulo e tente de novo em 1 minuto.', true); await abrir(m.i); }
  }
  async function abrir(i) { await tela(EL); var mm = EL && EL.querySelector('.nq-mod[data-mi="' + i + '"] [data-ma]'); if (mm && mm.getAttribute('aria-expanded') !== 'true') mm.click(); }

  var _treino = window.NEX_TABS.treino;
  async function tela(el) {
    EL = el; E = null;
    try { E = await estado(); } catch (e) { E = null; }
    if (E) sincronizar(E);
    await _treino(el);
    decorar();
  }
  if (_treino) window.NEX_TABS.treino = tela;
  // a tela do treinamento se redesenha sozinha (marcar como lido, prova): decora de novo
  var obs = new MutationObserver(function () { if (E && N.tab === 'treino' && EL && document.body.contains(EL)) decorar(); });
  var root = document.getElementById('root'); if (root) obs.observe(root, { childList: true, subtree: true });

  // certificado: diz quantos módulos tiveram o quiz acertado
  var _cert = Q.imprimirCert;
  Q.imprimirCert = function (tr, t) {
    var x = t; try { if (E && E.com.length && E.todos && t && t.titulo) x = Object.assign({}, t, { titulo: t.titulo + ' (' + E.com.length + ' módulo' + (E.com.length > 1 ? 's' : '') + ' com quiz acertado)' }); } catch (e) { }
    return _cert(tr, x);
  };
  window.NEXA_QUIZ = { estado: estado, mkDe: mkDe };
})();
