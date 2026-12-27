/* =====================================================================
   NEX dono (27/12): quiz no fim de cada módulo do treinamento (EQUIPE > Treinamento > Quiz dos módulos)
   A proprietária monta até 5 perguntas por módulo (2 a 4 respostas, marca a certa). No NEX, o módulo com quiz
   só conta como concluído quando a pessoa acerta todas; a prova final só abre com todos os módulos concluídos
   e o certificado só sai com todos os quizzes acertados.
   Banco: nexTrilha/quiz (perguntas, sem as respostas certas, a equipe lê), nexConfig/trilhaQuiz (respostas
   certas, só a proprietária), nexTreinoMod/<chave>_<id do quiz> (resultado, conferido pelas regras do
   Firestore: bloco nexTreinoMod da COLAR-TUDO v19 ou seguinte). Trocar as perguntas de um módulo gera um quiz
   novo: quem já tinha acertado o antigo faz o novo.
   O quiz fica ligado ao módulo pelo título: se mudar o título do módulo em Editar a trilha, ligue o quiz de novo.
   Para voltar como era: tirar a linha <script src="nex-dono-quiz-27dez.js"> do nex-dono.html.
   ===================================================================== */
(function () {
  'use strict';
  if (typeof VIEWS === 'undefined' || !VIEWS.treino || !window.NEXEQ) return;
  const Q = window.NEXEQ, NQ = 5, RG = 'COLAR-TUDO-27-dez-v19 (ou a mais nova)';
  SV.quiz = SV.quiz || '<circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14M12 17.5h.01"/>';
  const css = document.createElement('style');
  css.textContent = `.qz27d{display:grid;gap:8px}.qz27d-l{display:flex;gap:12px;align-items:center;border:1px solid var(--line);border-radius:12px;padding:10px 12px;background:#fff}.qz27d-l .t{flex:1;min-width:0}.qz27d-l .t b{font-size:13.5px;display:block}.qz27d-l .t span{font-size:12.5px;color:var(--muted)}
.qz27d-n{width:28px;height:28px;border-radius:50%;display:grid;place-items:center;background:#EEF3FF;color:#1A5CFF;font-weight:700;font-size:12.5px;flex:none}.qz27d-sm{font-size:12px;color:var(--muted);margin-top:3px}`;
  document.head.appendChild(css);
  const semRegra = e => /permission|insufficient/i.test((e && (e.code || e.message)) || '');
  // a mesma chave do NEX app: o título do módulo sem acento, em minúsculas
  const mkDe = t => { const s = String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim(); let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return 'm' + h.toString(36); };
  const novoQid = () => 'q' + Date.now().toString(36) + Array.from(crypto.getRandomValues(new Uint8Array(4))).map(x => x.toString(36)).join('').slice(0, 5);

  D.quiz = {}; D.quizGab = {}; D.quizRes = []; D.quizErro = {};
  const _carregar = carregar;
  carregar = async function () {
    const r = await _carregar.apply(this, arguments);
    const pega = async (k, fn) => { try { const v = await fn(); D.quizErro[k] = null; return v; } catch (e) { D.quizErro[k] = e; return null; } };
    const [q, g, res, ver] = await Promise.all([
      pega('quiz', async () => { const s = await FB.db.doc('nexTrilha/quiz').get(); return s.exists ? (s.data().mods || {}) : {}; }),
      pega('gab', async () => { const s = await FB.db.doc('nexConfig/trilhaQuiz').get(); return s.exists ? (s.data().q || {}) : {}; }),
      pega('res', async () => (await FB.db.collection('nexTreinoMod').get()).docs.filter(d => d.id !== 'sonda').map(d => ({ id: d.id, ...d.data() }))),
      pega('versao', async () => { if (D.quizSonda) return true; await FB.db.doc('nexTreinoMod/sonda').set({ em: agoraISO() }); D.quizSonda = true; return true; })]);
    D.quiz = q || {}; D.quizGab = g || {}; D.quizRes = res || [];
    return r;
  };
  const modsComQuiz = () => ((D.trilha && D.trilha.modulos) || []).map((m, i) => ({ m, i, q: D.quiz[mkDe(m.titulo)] || null })).filter(x => x.q && x.q.qid && (x.q.perguntas || []).length);
  // quizzes que a pessoa acertou (só os quizzes que valem hoje)
  const acertos = email => { const qs = modsComQuiz(), mine = D.quizRes.filter(r => r.email === email && r.status === 'aprovado').map(r => r.qid); return { feitos: qs.filter(x => mine.includes(x.q.qid)).length, total: qs.length }; };
  const orfaos = () => { const ks = ((D.trilha && D.trilha.modulos) || []).map(m => mkDe(m.titulo)); return Object.entries(D.quiz).filter(([k, q]) => !ks.includes(k) && q && (q.perguntas || []).length).map(([k, q]) => ({ k, q })); };

  const _treino = VIEWS.treino;
  VIEWS.treino = el => {
    _treino(el);
    if (window.NEXD_EQUIPE && window.NEXD_EQUIPE.editor) return; // editando a trilha
    if (!D.trilha) return;
    const mods = (D.trilha.modulos || []), com = modsComQuiz(), orf = orfaos(), semReg = semRegra(D.quizErro.res) || semRegra(D.quizErro.gab) || semRegra(D.quizErro.quiz) || semRegra(D.quizErro.versao); // a proprietária só grava nexTreinoMod/sonda com o bloco nexTreinoMod colado
    const sec = document.createElement('section'); sec.className = 'card'; sec.id = 'qz27';
    sec.innerHTML = `<h2>${ic('quiz')}Quiz dos módulos</h2><p class="h">Um quiz curto no fim do módulo: a pessoa só conclui o módulo quando acerta todas as perguntas. A prova final só abre com todos os módulos concluídos, e o certificado só sai com todos os quizzes acertados. Módulo sem quiz continua com "Marcar como lido".</p>
      ${semReg ? `<div class="alerta wa">${ic('alerta')}<span>O quiz ainda não tem permissão no banco. Cole as regras do Firestore da pasta <b>${esc(RG)}</b> (item 2) e toque em Atualizar. Até lá, o NEX da equipe continua com "Marcar como lido".</span></div>` : ''}
      <div class="qz27d">${mods.map((m, i) => { const q = D.quiz[mkDe(m.titulo)], n = q && (q.perguntas || []).length, nok = n ? D.quizRes.filter(r => r.qid === q.qid && r.status === 'aprovado').length : 0;
        return `<div class="qz27d-l"><span class="qz27d-n">${i + 1}</span><div class="t"><b>${esc(m.titulo)}</b><span>${n ? `${n} pergunta(s) · ${nok} pessoa(s) acertaram` : 'Sem quiz: conta com "Marcar como lido"'}</span></div><button class="btn ${n ? 'sec ' : ''}sm" data-qzm="${i}">${n ? 'Editar o quiz' : 'Montar o quiz'}</button></div>`; }).join('')}</div>
      ${orf.length ? `<div class="alerta wa" style="margin-top:10px">${ic('alerta')}<span>${orf.length} quiz(zes) ficaram sem módulo porque o título do módulo mudou: ${orf.map(o => `<b>${esc(o.q.titulo || 'sem título')}</b>`).join(', ')}. <button class="btn sec sm" data-qzorf>Ligar a um módulo</button></span></div>` : ''}`;
    const barra = el.querySelector('.barra'); if (barra) barra.after(sec); else el.appendChild(sec);
    $$('[data-qzm]', sec).forEach(b => b.onclick = () => editarQuiz(+b.dataset.qzm));
    const bo = $('[data-qzorf]', sec); if (bo) bo.onclick = () => ligarOrfao(orf);
    // coluna do resultado: quizzes acertados
    if (com.length) $$('tbody tr', el).forEach(tr => { const bt = tr.querySelector('[data-tdi],[data-tex]'); if (!bt) return; const k = bt.dataset.tdi || bt.dataset.tex, p = D.pessoas.find(x => B.ch(x.email) === k); if (!p) return;
      const a = acertos(p.email), td = tr.children[2]; if (td) td.insertAdjacentHTML('beforeend', `<div class="qz27d-sm">Quiz dos módulos: ${a.feitos} de ${a.total}</div>`);
      const cb = tr.querySelector('[data-tce]'); if (cb && a.feitos < a.total) { cb.disabled = true; cb.title = 'O certificado sai quando a pessoa acertar o quiz de todos os módulos'; } });
  };

  function editarQuiz(i) {
    const m = D.trilha.modulos[i], k = mkDe(m.titulo), q = D.quiz[k], g = q ? D.quizGab[q.qid] : null;
    let ps = q ? (q.perguntas || []).map((x, j) => ({ p: x.p, op: [0, 1, 2, 3].map(z => (x.op || [])[z] || ''), c: g && g.gab ? +g.gab[j] : -1 })) : [{ p: '', op: ['', '', '', ''], c: 0 }];
    const pergH = (x, j) => `<div class="nq-mod" data-zq="${j}"><div class="nq-mod-h"><b>Pergunta ${j + 1}</b><button type="button" class="nq-ib" data-zx aria-label="Tirar esta pergunta">${ic('lixo')}</button></div>
      <label class="f">Pergunta<input class="inp" data-zp maxlength="200" value="${esc(x.p)}"></label><div class="f">Respostas (marque a certa)<div style="display:grid;gap:6px">${[0, 1, 2, 3].map(z => `<label class="nq-op"><input type="radio" name="zc${j}" data-zc="${z}"${+x.c === z ? ' checked' : ''} aria-label="Resposta ${z + 1} é a certa"><input class="inp" data-zo="${z}" maxlength="120" placeholder="${z < 2 ? 'Resposta ' + (z + 1) : 'Resposta ' + (z + 1) + ' (opcional)'}" value="${esc(x.op[z] || '')}"></label>`).join('')}</div></div></div>`;
    const ler = mm => $$('[data-zq]', mm).map(d => { const op = [0, 1, 2, 3].map(z => $(`[data-zo="${z}"]`, d).value.trim().slice(0, 120)), sel = $$('[data-zc]', d).find(r => r.checked); return { p: $('[data-zp]', d).value.trim().slice(0, 200), op, c: sel ? +sel.dataset.zc : -1 }; });
    const pintarQ = mm => { $('#zqL', mm).innerHTML = ps.map(pergH).join(''); $$('[data-zx]', mm).forEach(b => b.onclick = () => { ps = ler(mm); ps.splice(+b.closest('[data-zq]').dataset.zq, 1); pintarQ(mm); }); $('#zqA', mm).disabled = ps.length >= NQ; };
    janela(`Quiz do módulo ${i + 1}: ${m.titulo}`, `<p class="un" style="margin:0 0 10px">Até ${NQ} perguntas curtas sobre o que o módulo ensina. A pessoa precisa acertar todas para concluir o módulo e pode tentar de novo depois de 1 minuto. Ela vê quantas acertou, não quais.${q ? ' Mudar as perguntas cria um quiz novo: quem já tinha acertado faz de novo.' : ''}</p>
      <div id="zqL"></div><button type="button" class="btn sec sm" id="zqA">${ic('mais', 14)}Adicionar pergunta</button>`,
      `${q ? '<button class="btn sec" id="zqT" style="margin-right:auto;color:var(--bad)">Tirar o quiz</button>' : ''}<button class="btn sec" data-x>Cancelar</button><button class="btn" data-ok>Salvar o quiz</button>`, async (mm, fe) => {
        const l = ler(mm).filter(x => x.p || x.op.some(Boolean)).map(x => { const op = x.op.filter(Boolean), c = x.op[x.c] ? op.indexOf(x.op[x.c]) : -1; return { p: x.p, op, c }; });
        const erro = !l.length ? 'Coloque pelo menos uma pergunta (ou use Tirar o quiz).' : l.some(x => !x.p) ? 'Toda pergunta precisa do texto.' : l.some(x => x.op.length < 2) ? 'Toda pergunta precisa de pelo menos 2 respostas.' : l.some(x => x.c < 0) ? 'Marque a resposta certa de cada pergunta.' : '';
        if (erro) throw new Error(erro);
        const igual = q && g && JSON.stringify(l.map(x => [x.p, x.op])) === JSON.stringify((q.perguntas || []).map(x => [x.p, x.op || []])) && l.every((x, j) => +g.gab[j] === x.c);
        if (igual) { fe(); toast('Nada mudou no quiz.'); return; }
        const qid = novoQid(), gab = []; for (let j = 0; j < NQ; j++) gab.push(l[j] ? l[j].c : -1);
        const lote = FB.db.batch();
        lote.set(FB.db.doc('nexTrilha/quiz'), { mods: { [k]: { qid, titulo: m.titulo, perguntas: l.map(x => ({ p: x.p, op: x.op })), em: agoraISO() } }, atualizadoEm: agoraISO() }, { merge: true });
        lote.set(FB.db.doc('nexConfig/trilhaQuiz'), { q: { [qid]: { gab, total: l.length, titulo: m.titulo, em: agoraISO() } }, atualizadoEm: agoraISO() }, { merge: true });
        try { await lote.commit(); } catch (e) { throw new Error(semRegra(e) ? 'Sem permissão no banco. Confira se entrou com a conta da proprietária.' : (e.message || 'Não foi possível salvar.')); }
        fe(); toast(q ? 'Quiz salvo. Quem já tinha acertado o anterior faz este novo.' : 'Quiz salvo. O módulo agora só conta depois de acertar.'); await carregar(); pintar();
      }, mm => {
        pintarQ(mm);
        $('#zqA', mm).onclick = () => { ps = ler(mm); if (ps.length >= NQ) return; ps.push({ p: '', op: ['', '', '', ''], c: 0 }); pintarQ(mm); };
        const tb = $('#zqT', mm); if (tb) tb.onclick = async () => { if (!(await confirma(`Tirar o quiz do módulo <b>${esc(m.titulo)}</b>? Ele volta a contar com "Marcar como lido".`))) return;
          try { await FB.db.doc('nexTrilha/quiz').update(new firebase.firestore.FieldPath('mods', k), firebase.firestore.FieldValue.delete()); mm.remove(); toast('Quiz tirado.'); await carregar(); pintar(); } catch (e) { toast(e.message || 'Não foi possível tirar agora.', true); } };
      }, true);
  }
  function ligarOrfao(orf) {
    const mods = (D.trilha.modulos || []).map((m, i) => ({ m, i, k: mkDe(m.titulo) })).filter(x => !D.quiz[x.k]);
    if (!mods.length) return toast('Todos os módulos já têm quiz. Tire o quiz de um módulo antes de ligar outro.', true);
    janela('Ligar quiz a um módulo', `<p class="un" style="margin:0 0 10px">O título do módulo mudou e o quiz ficou solto. Escolha o módulo de cada quiz (as respostas certas e quem já acertou continuam valendo).</p>
      ${orf.map((o, j) => `<label class="f" style="margin-bottom:10px">${esc(o.q.titulo || 'Quiz sem título')} (${(o.q.perguntas || []).length} pergunta(s))<select class="sel" data-zo2="${j}"><option value="">Deixar solto</option><option value="__x">Apagar este quiz</option>${mods.map(x => `<option value="${x.i}">Módulo ${x.i + 1}: ${esc(x.m.titulo)}</option>`).join('')}</select></label>`).join('')}`,
      '<button class="btn sec" data-x>Cancelar</button><button class="btn" data-ok>Salvar</button>', async (mm, fe) => {
        const ref = FB.db.doc('nexTrilha/quiz'), up = {}, usados = [];
        orf.forEach((o, j) => { const v = $(`[data-zo2="${j}"]`, mm).value; if (!v) return; if (v === '__x') { up[o.k] = null; return; } const x = mods.find(y => String(y.i) === v); if (!x || usados.includes(x.k)) return; usados.push(x.k); up[o.k] = null; up[x.k] = { ...o.q, titulo: x.m.titulo }; });
        if (!Object.keys(up).length) { fe(); return; }
        const args = []; Object.entries(up).forEach(([k, v]) => { args.push(new firebase.firestore.FieldPath('mods', k), v === null ? firebase.firestore.FieldValue.delete() : v); });
        await ref.update(...args); fe(); toast('Quizzes ligados.'); await carregar(); pintar();
      });
  }
  // certificado: diz quantos módulos tiveram o quiz acertado
  const _cert = Q.imprimirCert;
  Q.imprimirCert = (tr, t) => { let x = t; try { const a = tr && tr.email ? acertos(tr.email) : null; if (a && a.total && a.feitos >= a.total && t && t.titulo) x = { ...t, titulo: `${t.titulo} (${a.total} módulo${a.total > 1 ? 's' : ''} com quiz acertado)` }; } catch (e) { } return _cert(tr, x); };
  window.NEXD_QUIZ = { mkDe, acertos, modsComQuiz };
})();
