/* =====================================================================
   Treinamento dos clientes (27/12/2026): duas opções por empresa.
   - Liberar sem treinamento: o NEXUM RH da empresa deixa de travar no
     treinamento (motivo obrigatório; grava quem liberou e quando). A aba
     Treinamento continua aparecendo para fazerem depois. Dá para desfazer.
   - Treinamento novamente: zera as aulas assistidas da empresa. Com
     "travar o sistema" marcado, o RH só libera de novo quando terminarem.
   Tudo fica em tenants/{tid}/meta/treinamento: liberado, refazer, rodada
   e historico (cada ação com quem fez, quando, motivo e como estava antes).
   O NEXUM RH lê esses campos (modulos/treino-liberar-27dez.js no nexum-rh).
   Voltar: tirar a linha <script src="treino-liberar-27dez.js"> do index.html.
   ===================================================================== */
(function () {
  if (window.__trl27) return; window.__trl27 = 1;
  if (typeof vTrein !== 'function') return;
  var D = document;
  function pode() { return typeof A !== 'undefined' && (A.papel === 'dono' || !A.papel); }
  function quem() {
    var em = String((A.user && A.user.email) || '').toLowerCase();
    var nome = (A.membros && A.membros[em] && A.membros[em].nome) || (A.papel === 'dono' ? 'Proprietária' : em);
    return { email: em, nome: nome };
  }
  function dt(s) { try { return new Date(s).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }); } catch (e) { return ''; } }
  function FV() { return firebase.firestore.FieldValue; }
  function ref(tid) { return FB.db.doc('tenants/' + tid + '/meta/treinamento'); }
  function antes(d) { d = d || {}; return { feitas: d.feitas || 0, total: d.total || 0, pct: d.pct || 0, concluidoEm: d.concluidoEm || '', liberado: !!d.liberado }; }
  function tenant(tid) { return (A.tenants || []).find(function (t) { return t.id === tid; }) || { id: tid, nome: tid }; }
  function recarregar() { A.treinCache = null; var el = D.getElementById('view'); if (el && A.view === 'trein') vTrein(el); }
  function erro(e) { var c = e && (e.code || e.message) || ''; toast(/permission/i.test(c) ? 'Sem permissão para mudar o treinamento desta empresa. Só a conta dona da plataforma pode.' : 'Não foi possível salvar: ' + c, true); }

  /* ---------- Liberar sem treinamento ---------- */
  function liberar(tid) {
    var t = tenant(tid);
    modal('Liberar sem treinamento', '<p style="margin:0 0 10px">O NEXUM RH da <b>' + esc(t.nome || '') + '</b> deixa de pedir o treinamento para liberar as telas. A aba Treinamento continua lá para fazerem quando puderem.</p>'
      + '<div class="fld"><label for="trl-mo">Motivo (fica registrado)</label><textarea class="inp" id="trl-mo" rows="3" maxlength="500" placeholder="Ex.: cliente já usava o sistema antes e pediu para começar agora; treinamento marcado em reunião"></textarea></div>'
      + '<p class="hint" style="margin:8px 0 0">Fica registrado quem liberou e quando. Vale no próximo acesso de cada pessoa do RH da empresa (quem já está com o sistema aberto precisa recarregar a página).</p>',
      { size: 'sm', foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="trl-ok">Liberar o sistema</button>', onMount: function (m) {
        $('#trl-ok', m).onclick = async function () {
          var mo = $('#trl-mo', m).value.trim(); if (mo.length < 5) { toast('Escreva o motivo da liberação.', true); $('#trl-mo', m).focus(); return; }
          var b = this; b.disabled = true; var q = quem(), agora = new Date().toISOString(), d = (A.treinCache && A.treinCache.m[tid]) || {};
          try {
            await ref(tid).set({ liberado: { em: agora, por: q.email, porNome: q.nome, motivo: mo.slice(0, 500) }, mostrar: true,
              historico: FV().arrayUnion({ tipo: 'liberou', em: agora, por: q.email, porNome: q.nome, motivo: mo.slice(0, 500), antes: antes(d) }) }, { merge: true });
            closeModal(true); toast('Pronto: o NEXUM RH da ' + (t.nome || 'empresa') + ' está liberado sem o treinamento.'); recarregar();
          } catch (e) { b.disabled = false; erro(e); }
        };
      } });
  }
  async function desfazer(tid) {
    var t = tenant(tid);
    var ok = await nxConfirm('O NEXUM RH da ' + (t.nome || 'empresa') + ' volta a pedir o treinamento antes de liberar as telas (a partir do próximo acesso). As aulas já assistidas continuam contando.', { titulo: 'Desfazer a liberação?', sim: 'Voltar a pedir o treinamento', nao: 'Manter liberado', perigo: false });
    if (!ok) return;
    var q = quem(), agora = new Date().toISOString(), d = (A.treinCache && A.treinCache.m[tid]) || {};
    try {
      await ref(tid).set({ liberado: FV().delete(), historico: FV().arrayUnion({ tipo: 'desfez_liberacao', em: agora, por: q.email, porNome: q.nome, motivo: '', antes: antes(d) }) }, { merge: true });
      toast('Liberação desfeita.'); recarregar();
    } catch (e) { erro(e); }
  }

  /* ---------- Treinamento novamente ---------- */
  function refazer(tid) {
    var t = tenant(tid), d = (A.treinCache && A.treinCache.m[tid]) || {}, temEmail = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(t.email || ''));
    modal('Treinamento novamente', '<p style="margin:0 0 10px">As aulas assistidas pela <b>' + esc(t.nome || '') + '</b> voltam para zero' + (d.feitas ? ' (hoje: ' + d.feitas + ' de ' + (d.total || '?') + ')' : '') + ' e cada pessoa do RH começa o treinamento do início. O progresso de antes fica guardado no histórico.</p>'
      + '<label style="display:flex;gap:8px;align-items:flex-start;font-weight:400;margin:0 0 8px"><input type="checkbox" id="trl-tv" checked style="margin-top:3px"><span><b>Travar o sistema até terminarem</b><br><span class="hint">Desmarcado, o treinamento aparece de novo, mas o sistema continua liberado.</span></span></label>'
      + (temEmail ? '<label style="display:flex;gap:8px;align-items:flex-start;font-weight:400;margin:0 0 8px"><input type="checkbox" id="trl-em" checked style="margin-top:3px"><span>Avisar a empresa por e-mail (' + esc(t.email) + ')</span></label>' : '')
      + '<div class="fld"><label for="trl-mr">Motivo (fica registrado)</label><textarea class="inp" id="trl-mr" rows="3" maxlength="500" placeholder="Ex.: trocou a pessoa do RH; muitas dúvidas no suporte"></textarea></div>'
      + '<p class="hint" style="margin:8px 0 0">Vale no próximo acesso de cada pessoa do RH da empresa.</p>',
      { size: 'sm', foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="trl-rok">Mandar o treinamento de novo</button>', onMount: function (m) {
        $('#trl-rok', m).onclick = async function () {
          var mo = $('#trl-mr', m).value.trim(); if (mo.length < 5) { toast('Escreva o motivo.', true); $('#trl-mr', m).focus(); return; }
          var trava = $('#trl-tv', m).checked, avisa = !!($('#trl-em', m) && $('#trl-em', m).checked);
          var b = this; b.disabled = true; var q = quem(), agora = new Date().toISOString();
          var info = { em: agora, por: q.email, porNome: q.nome, motivo: mo.slice(0, 500), trava: trava };
          var dados = { rodada: FV().increment(1), refazer: info, users: {}, feitas: 0, pct: 0, concluido: false, ultimaAula: '', quem: '', mostrar: true,
            historico: FV().arrayUnion({ tipo: 'refazer', em: agora, por: q.email, porNome: q.nome, motivo: mo.slice(0, 500), trava: trava, antes: antes(d) }) };
          if (trava) { dados.concluidoEm = FV().delete(); dados.liberado = FV().delete(); dados.iniciadoEm = FV().delete(); }
          try {
            var r = ref(tid), s = await r.get();
            if (s.exists) await r.update(dados); else { delete dados.concluidoEm; delete dados.liberado; delete dados.iniciadoEm; await r.set(dados, { merge: true }); }
            closeModal(true);
            var msg = 'Pronto: o treinamento da ' + (t.nome || 'empresa') + ' recomeçou' + (trava ? ' e o sistema fica travado até terminarem.' : '.');
            if (avisa && typeof emailEquipe === 'function') {
              try { var x = await emailEquipe([{ para: t.email, nome: t.nome, assunto: 'Treinamento do NEXUM RH liberado de novo', titulo: 'Seu treinamento foi liberado de novo',
                texto: 'A NEXUM liberou de novo o treinamento em vídeo do NEXUM RH para a ' + t.nome + '. São aulas curtas, com voz, mostrando cada tela. É só entrar no sistema e abrir o menu Treinamento.' + (trava ? ' As telas do sistema voltam a funcionar assim que o treinamento terminar.' : ''),
                url: 'https://rh.nexumdp.com.br/', botao: 'Abrir o treinamento' }]);
                msg += x && x.enviados ? ' Aviso enviado por e-mail.' : ' O e-mail não saiu (veja o e-mail em Dados da plataforma).'; }
              catch (e) { msg += ' O e-mail não saiu: ' + (e.message || e); }
            }
            toast(msg); recarregar();
          } catch (e) { b.disabled = false; erro(e); }
        };
      } });
  }

  /* ---------- histórico ---------- */
  var NOME = { liberou: 'Liberou sem treinamento', desfez_liberacao: 'Desfez a liberação', refazer: 'Mandou o treinamento de novo' };
  function historico(tid) {
    var t = tenant(tid), d = (A.treinCache && A.treinCache.m[tid]) || {}, h = (d.historico || []).slice().sort(function (a, b) { return String(b.em || '').localeCompare(String(a.em || '')); });
    modal('Histórico do treinamento', '<p class="hint" style="margin:0 0 10px">' + esc(t.nome || '') + '</p>' + (h.length ? '<ul class="list">' + h.map(function (x) {
      var a = x.antes || {};
      return '<li style="align-items:flex-start"><div class="t" style="flex:1;min-width:0"><div><b>' + esc(NOME[x.tipo] || x.tipo) + '</b>' + (x.tipo === 'refazer' ? (x.trava ? ' <span class="pill warn">travando o sistema</span>' : ' <span class="pill">sem travar</span>') : '') + '</div>'
        + '<div>' + esc(dt(x.em)) + ' · ' + esc(x.porNome || x.por || '') + '</div>' + (x.motivo ? '<div style="white-space:pre-wrap">Motivo: ' + esc(x.motivo) + '</div>' : '')
        + '<div class="hint" style="font-size:12px">Antes: ' + (a.concluidoEm ? 'tinha concluído em ' + esc(new Date(a.concluidoEm).toLocaleDateString('pt-BR')) : (a.feitas || 0) + ' de ' + (a.total || 0) + ' aulas') + (a.liberado ? ' · estava liberado sem treinamento' : '') + '</div></div></li>';
    }).join('') + '</ul>' : '<div class="empty">Nenhuma liberação ou recomeço registrado.</div>'), { size: 'sm', foot: '<button class="btn sec" data-close>Fechar</button>' });
  }

  /* ---------- na lista de empresas ---------- */
  function marcar(el) {
    if (!el || A.view !== 'trein' || !A.treinCache) return;
    var m = A.treinCache.m || {};
    el.querySelectorAll('li[data-trtid]').forEach(function (li) {
      if (li.querySelector('.trl27')) return;
      var tid = li.getAttribute('data-trtid'), d = m[tid] || {}, lib = d.liberado, ok = d.concluido || d.concluidoEm, rf = d.refazer;
      var t = li.querySelector('.t'); if (!t) return;
      var nome = t.querySelector('b');
      if (lib && nome) nome.insertAdjacentHTML('afterend', ' <span class="pill trl27-p">Liberado sem treinamento</span>');
      if (rf && !ok && nome) nome.insertAdjacentHTML('afterend', ' <span class="pill trl27-p">Treinamento de novo' + (rf.trava && !lib ? ', sistema travado' : '') + '</span>');
      var linhas = '';
      if (lib) linhas += '<div class="trl27-i">Liberado sem treinamento em ' + esc(dt(lib.em)) + ' por ' + esc(lib.porNome || lib.por || '') + (lib.motivo ? ': ' + esc(lib.motivo) : '') + '</div>';
      if (rf) linhas += '<div class="trl27-i">Treinamento mandado de novo em ' + esc(dt(rf.em)) + ' por ' + esc(rf.porNome || rf.por || '') + (rf.motivo ? ': ' + esc(rf.motivo) : '') + '</div>';
      var bts = '';
      if (!pode()) { if (linhas) t.insertAdjacentHTML('beforeend', '<div class="trl27">' + linhas + '</div>'); return; }
      if (!ok && !lib) bts += '<button class="btn sm" type="button" data-trl="lib" data-tid="' + esc(tid) + '">Liberar sem treinamento</button>';
      if (lib) bts += '<button class="btn ghost sm" type="button" data-trl="des" data-tid="' + esc(tid) + '">Desfazer a liberação</button>';
      bts += '<button class="btn sec sm" type="button" data-trl="ref" data-tid="' + esc(tid) + '">Treinamento novamente</button>';
      if ((d.historico || []).length) bts += '<button class="btn ghost sm" type="button" data-trl="his" data-tid="' + esc(tid) + '">Histórico</button>';
      t.insertAdjacentHTML('beforeend', '<div class="trl27">' + linhas + '<div class="trl27-b">' + bts + '</div></div>');
    });
    el.querySelectorAll('[data-trl]').forEach(function (b) {
      if (b.__trl) return; b.__trl = 1;
      b.onclick = function () { var k = b.getAttribute('data-trl'), tid = b.getAttribute('data-tid');
        if (k === 'lib') liberar(tid); else if (k === 'des') desfazer(tid); else if (k === 'ref') refazer(tid); else historico(tid); };
    });
  }
  var _vt = vTrein;
  vTrein = async function (el) { var r = await _vt.apply(this, arguments); try { marcar(el); } catch (e) { console.warn(e); } return r; };
  var st = D.createElement('style');
  st.textContent = '.trl27{margin-top:6px}.trl27-i{font-size:12.5px;color:var(--muted,#5b6785);margin:2px 0}.trl27-b{display:flex;gap:6px;flex-wrap:wrap;margin-top:6px}.pill.trl27-p{background:#EAF1FF;color:#14306E;border:1px solid #C9D6F2}'
    + '[data-theme="dark"] .pill.trl27-p{background:rgba(31,107,255,.18);color:#CFE0FF;border-color:#233A6E}';
  D.head.appendChild(st);
})();
