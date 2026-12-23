/* NEX app da equipe (20/12): o portal de cada pessoa da equipe NEXUM.
   Abas novas no nex.html: Lançar (produtos que a proprietária cadastra), Ponto (com o rosto, próprio do NEX),
   Avisos e rotinas (comunicados, lembretes, rotinas do dia), Meus acessos (sistemas e links liberados) e Meu contrato.
   Cada pessoa só vê o que é dela: os lançamentos, as metas, o ponto e o contrato de outra pessoa não chegam ao aparelho
   (as regras do Firestore barram). A validação, o fechamento e o resto ficam no NEX dono (nex-dono.html). */
(function () {
  'use strict';
  if (typeof ABAS === 'undefined' || typeof pintarMeu !== 'function' || !window.NEXB) return;
  var B = window.NEXB;
  var NA = { c: {}, popup: false };
  var css = document.createElement('style');
  css.textContent = [
    '.nxa-k{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;margin-bottom:16px}',
    '.nxa-k>div{background:#fff;border:1px solid var(--line);border-radius:16px;padding:14px}.nxa-k small{display:block;font-size:11.5px;font-weight:700;letter-spacing:.06em;color:var(--muted);text-transform:uppercase}.nxa-k b{display:block;font-size:22px;margin-top:4px}.nxa-k span{font-size:12.5px;color:var(--muted)}',
    '.nxa-st{display:inline-block;font-size:11.5px;font-weight:700;padding:3px 9px;border-radius:99px;white-space:nowrap}.nxa-st.ok{background:var(--ok-s);color:var(--ok)}.nxa-st.wa{background:var(--warn-s);color:#A86400}.nxa-st.bad{background:#FDE8E8;color:#B42318}.nxa-st.mu{background:#EEF0F6;color:var(--muted)}',
    '.nxa-l{display:flex;gap:12px;align-items:flex-start;padding:12px 0;border-top:1px solid var(--line)}.nxa-l:first-child{border-top:0}.nxa-l .t{flex:1;min-width:0}.nxa-l .t b{display:block}.nxa-l .u{font-size:12.5px;color:var(--muted)}',
    '.nxa-cam{position:relative;border-radius:18px;overflow:hidden;background:#0A1733;aspect-ratio:3/4;max-height:56vh;margin:0 auto}.nxa-cam video{width:100%;height:100%;object-fit:cover;transform:scaleX(-1)}',
    '.nxa-cam i{position:absolute;inset:14% 18%;border:3px solid rgba(255,255,255,.75);border-radius:50%}.nxa-msg{text-align:center;font-size:14px;margin:10px 0 0;min-height:20px}',
    '.nxa-bt{display:flex;flex-direction:column;align-items:center;gap:6px;padding:22px;border-radius:20px;background:linear-gradient(135deg,#1A5CFF,#4F86FF);color:#fff;border:0;width:100%;font-weight:700;font-size:17px}.nxa-bt svg{width:34px;height:34px}.nxa-bt small{font-weight:500;font-size:13px;opacity:.9}',
    '.nxa-ln{display:flex;gap:12px;align-items:center;padding:14px;border:1px solid var(--line);border-radius:16px;background:#fff;text-decoration:none;color:var(--navy);margin-bottom:10px}.nxa-ln:hover{border-color:#B8C8F5}.nxa-ln .ic{width:42px;height:42px;border-radius:12px;background:#EEF3FF;color:#1A5CFF;display:grid;place-items:center;flex:none}',
    '.nxa-ct{white-space:pre-wrap;font-family:Georgia,serif;font-size:14px;line-height:1.6;background:#FBFCFE;border:1px solid var(--line);border-radius:14px;padding:16px;max-height:60vh;overflow:auto}',
    '.nxa-ass{border:1px dashed #9FB1DA;border-radius:14px;background:#fff;touch-action:none;width:100%;height:150px;display:block}',
    '.nxa-chk{display:flex;gap:9px;align-items:flex-start;font-size:14px;font-weight:500;color:var(--navy)}.nxa-chk input{width:18px;height:18px;margin-top:2px;flex:none}',
    '.nxa-av{display:flex;gap:10px;align-items:flex-start;background:#EEF3FF;border:1px solid #CFDCFF;color:#1E3A8A;border-radius:14px;padding:12px 14px;margin-bottom:14px;font-size:14px}'
  ].join('');
  document.head.appendChild(css);
  var svg = function (p) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + p + '</svg>'; };
  Object.assign(IC, {
    lanc: svg('<path d="M12 5v14M5 12h14"/><rect x="3" y="3" width="18" height="18" rx="4"/>'),
    sino: svg('<path d="M6 8a6 6 0 1 1 12 0c0 7 3 8 3 8H3s3-1 3-8M10.3 21a1.9 1.9 0 0 0 3.4 0"/>'),
    link: svg('<path d="M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1"/><path d="M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1"/>'),
    doc: svg('<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>'),
    rosto: svg('<path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2"/><path d="M9 10h.01M15 10h.01M9 15c.8.7 1.8 1 3 1s2.2-.3 3-1"/>'),
    ok2: svg('<path d="M20 6 9 17l-5-5"/>')
  });
  // abas novas: Lançar logo depois do painel; o dia a dia (ponto, avisos, acessos, contrato) num grupo próprio
  ABAS.splice(1, 0, ['lanc', 'Lançar', 'lanc']);
  ABAS.splice(5, 0, ['ponto', 'Ponto', 'relogio'], ['avisos', 'Avisos e rotinas', 'sino'], ['acessos', 'Meus acessos', 'link'], ['contrato', 'Meu contrato', 'doc']);
  try { var t0 = sessionStorage.getItem('nex:aba'); if (ABAS.some(function (a) { return a[0] === t0; })) N.tab = t0; } catch (e) { }

  var eu = function () { var u = FB.auth.currentUser; return { uid: u ? u.uid : '', email: String((u && u.email) || '').toLowerCase() }; };
  var dono = function () { return !!(N.d && N.d.todos); };
  var perm = function (e) { return /permission|insufficient/i.test((e && (e.code || e.message)) || ''); };
  var semPerm = '<div class="card vazio">Esta parte do NEX ainda não foi liberada. Avise a proprietária.</div>';
  var stt = function (s) { var x = B.STATUS[s] || [s, 'mu']; return '<span class="nxa-st ' + x[1] + '">' + esc(x[0]) + '</span>'; };
  var quando = function (iso) { if (!iso) return ''; var t = iso.toDate ? iso.toDate() : new Date(iso); return isNaN(t) ? '' : t.toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }); };
  var donoCard = function (o) { return barraTopo() + '<section class="card"><b style="font-size:16px">' + o + '</b><p style="color:var(--muted);font-size:13.5px;margin:6px 0 14px">Isso você gerencia no NEX dono: produtos, validação dos lançamentos, ponto, rotinas, comunicados, contratos e acessos da equipe. Cada pessoa vê aqui só o que é dela.</p><a class="btn" href="nex-dono.html" style="text-decoration:none">Abrir o NEX dono</a></section>'; };
  async function ler(chave, fn) { if (chave in NA.c) return NA.c[chave]; try { NA.c[chave] = await fn(); } catch (e) { NA.c[chave] = { erro: e }; } return NA.c[chave]; }
  var docs = function (s) { return s.docs.map(function (d) { var o = d.data(); o.id = d.id; return o; }); };
  var produtos = function () { return ler('prod', async function () { return docs(await FB.db.collection('nexProdutos').get()).filter(function (p) { return p.ativo !== false; }).sort(function (a, b) { return String(a.nome).localeCompare(String(b.nome)); }); }); };
  var meusLanc = function () { return ler('lanc', async function () { return docs(await FB.db.collection('nexLancamentos').where('email', '==', eu().email).get()).sort(function (a, b) { return String(b.criadoEm || '').localeCompare(String(a.criadoEm || '')); }); }); };
  var fechamento = function (mes) { return ler('fech:' + mes, async function () { var s = await FB.db.collection('nexFechamentos').doc(mes).get(); return s.exists ? s.data() : {}; }); };
  var meuCad = function () { return ler('cad', async function () { var s = await FB.db.collection('nexCadastros').doc(B.ch(eu().email)).get(); return s.exists ? s.data() : {}; }); };

  /* ---------- Lançar ---------- */
  async function tLanc(el) {
    var d = N.d; cabecalho('Lançar', 'Lance aqui cada venda, upgrade, fidelidade, venda do Recrutamento ou candidato que você conseguiu. Só conta na meta depois que a proprietária validar.');
    if (dono() && !N.quem) { el.innerHTML = donoCard('Os lançamentos da equipe você valida no NEX dono'); return ligarTopo(el); }
    el.innerHTML = barraTopo() + '<div class="sk" style="height:180px"></div>'; ligarTopo(el);
    var r = await Promise.all([produtos(), meusLanc(), fechamento(d.mes)]); if (N.tab !== 'lanc' || !$('#corpo')) return;
    var prods = r[0], lanc = r[1], fc = r[2];
    if (prods.erro || lanc.erro) { el.innerHTML = barraTopo() + (perm(prods.erro || lanc.erro) ? semPerm : '<div class="card vazio">Não foi possível carregar agora. Toque em Atualizar.</div>'); return ligarTopo(el); }
    var fechado = !!(fc && fc.fechado), podeLancar = d.mes === B.mesBR() && !fechado && !N.quem, res = B.resumo(lanc, d.mes, fechado), doMes = lanc.filter(function (l) { return l.mes === d.mes; });
    el.innerHTML = barraTopo(podeLancar && prods.length ? '<button class="btn sm" id="lNovo">' + svgI('lanc', '#fff', 15) + 'Novo lançamento</button>' : '')
      + '<div class="nxa-k"><div><small>Validados</small><b>' + res.validados + '</b><span>contam na meta</span></div><div><small>Aguardando</small><b>' + res.pendentes + '</b><span>a proprietária confere</span></div><div><small>Descontados</small><b>' + res.descontados + '</b><span>não validados no fechamento</span></div><div><small>A receber</small><b>' + brl(res.valorValidado) + '</b><span>' + (res.valorPendente ? '+ ' + brl(res.valorPendente) + ' se validarem' : 'do que já foi validado') + '</span></div></div>'
      + (fechado ? '<div class="nxa-av">' + svgI('cadeado', 'currentColor') + '<span>' + esc(mesNome(d.mes)) + ' está fechado. O que não foi validado até o fechamento foi descontado.</span></div>' : !podeLancar && !N.quem ? '<div class="nxa-av">' + svgI('info', 'currentColor') + '<span>Os lançamentos são sempre no mês atual. Aqui você vê o que lançou em ' + esc(mesNome(d.mes)) + '.</span></div>' : '')
      + (!prods.length ? '<div class="card vazio">A proprietária ainda não cadastrou os produtos para lançar.</div>' : '')
      + '<section class="card"><div class="sec" style="margin-top:0">' + svgI('lanc', '#1A5CFF') + ' Meus lançamentos de ' + esc(mesNome(d.mes)) + '</div>'
      + (doMes.map(function (l) { var s = B.situacao(l, fechado); return '<div class="nxa-l"><div class="t"><b>' + esc(l.produtoNome) + '</b><div class="u">' + esc(l.cliente) + (l.doc ? ' · ' + esc(l.doc) : '') + ' · ' + esc(quando(l.criadoEm)) + '</div>' + (l.motivo && s !== 'validado' ? '<div class="u">Motivo: ' + esc(l.motivo) + '</div>' : '') + '</div><div style="text-align:right"><b>' + brl(l.valor) + '</b><div style="margin-top:4px">' + stt(s) + '</div>' + (s === 'pendente' && podeLancar ? '<button class="btn sec sm" data-lx="' + esc(l.id) + '" style="margin-top:6px">Cancelar</button>' : '') + '</div></div>'; }).join('') || '<div class="vazio">Nenhum lançamento em ' + esc(mesNome(d.mes)) + '.' + (podeLancar && prods.length ? ' Toque em Novo lançamento.' : '') + '</div>')
      + '</section><p class="nota">Você recebe pelo que foi validado: a empresa assinou o contrato e pagou, o upgrade está ativo ou as candidaturas chegaram, conforme o produto. Ninguém da equipe vê os seus lançamentos, só a proprietária.</p>';
    ligarTopo(el);
    var nv = $('#lNovo', el); if (nv) nv.onclick = function () { novoLanc(prods); };
    $$('[data-lx]', el).forEach(function (b) { b.onclick = async function () { if (!confirm('Cancelar este lançamento?')) return; try { await FB.db.collection('nexLancamentos').doc(b.dataset.lx).delete(); delete NA.c.lanc; toast('Lançamento cancelado.'); tLanc(el); } catch (e) { toast(perm(e) ? 'Não foi possível cancelar.' : e.message, true); } }; });
  }
  function novoLanc(prods) {
    janelaNx('Novo lançamento', '<div class="fg"><label class="f w">Produto<select class="inp" id="nlP">' + prods.map(function (p) { return '<option value="' + esc(p.id) + '">' + esc(p.nome) + ' (' + esc(B.SISTEMAS[p.sistema] || '') + ')</option>'; }).join('') + '</select></label><div class="f w" id="nlI" style="font-weight:500"></div>'
      + '<label class="f w">Cliente ou empresa<input class="inp" id="nlC" maxlength="120" placeholder="Nome da empresa ou do cliente"></label><label class="f">CNPJ ou CPF<input class="inp" id="nlD" maxlength="20" inputmode="numeric"></label><label class="f">Telefone ou e-mail do cliente<input class="inp" id="nlT" maxlength="80"></label>'
      + '<label class="f w">Link da prova (opcional)<input class="inp" id="nlL" maxlength="300" placeholder="https:// (contrato, print da conversa, vaga)"></label><label class="f w">Observação (opcional)<textarea class="inp" id="nlO" maxlength="500" rows="3"></textarea></label></div>'
      + '<p class="nota" style="margin-top:10px">Lance só o que realmente aconteceu. Lançamento falso ou repetido é recusado e pode encerrar o contrato.</p><div class="err" id="cpErr"></div>',
      '<button class="btn sec" data-x>Cancelar</button><button class="btn" data-ok>Lançar</button>', async function (m, fechar) {
        var p = prods.find(function (x) { return x.id === $('#nlP', m).value; }), cli = $('#nlC', m).value.trim(), doc = $('#nlD', m).value.trim(), lk = $('#nlL', m).value.trim(), u = eu();
        if (!p) throw new Error('Escolha o produto.'); if (cli.length < 3) throw new Error('Informe o cliente ou a empresa.'); if (lk && !B.linkOk(lk)) throw new Error('O link precisa começar com https://');
        if (['nexumrh', 'recrutamento', 'datacon', 'nexumcell'].indexOf(p.sistema) >= 0 && ['venda', 'upgrade', 'fidelidade', 'recrutamento'].indexOf(p.tipo) >= 0 && doc.replace(/\D/g, '').length < 11) throw new Error('Informe o CNPJ ou o CPF do cliente: a proprietária confere por ele.');
        var o = { email: u.email, uid: u.uid, nome: String((N.d.eu && N.d.eu.nome) || '').slice(0, 120), mes: B.mesBR(), produtoId: p.id, produtoNome: String(p.nome).slice(0, 60), sistema: p.sistema, tipo: p.tipo, valor: +p.valor || 0,
          cliente: cli.slice(0, 120), doc: doc.slice(0, 20), contato: $('#nlT', m).value.trim().slice(0, 80), prova: lk.slice(0, 300), obs: $('#nlO', m).value.trim().slice(0, 500), status: 'pendente', criadoEm: new Date().toISOString(), em: firebase.firestore.FieldValue.serverTimestamp() };
        try { await FB.db.collection('nexLancamentos').add(o); } catch (e) { if (perm(e)) throw new Error('Não foi possível lançar. Confira se o mês não foi fechado ou avise a proprietária.'); throw e; }
        delete NA.c.lanc; fechar(); toast('Lançado. Agora é a proprietária que confere e valida.'); tLanc($('#corpo'));
      }, function (m) { var mostra = function () { var p = prods.find(function (x) { return x.id === $('#nlP', m).value; }); $('#nlI', m).innerHTML = p ? '<span style="color:var(--muted)">Vale <b style="color:var(--navy)">' + brl(p.valor) + '</b> quando validado. A proprietária confere: ' + esc((p.pede || []).map(function (k) { return (B.CHECKS[k] || k).toLowerCase(); }).join(', ') || 'o lançamento') + '.' + (p.desc ? ' ' + esc(p.desc) : '') + '</span>' : ''; }; $('#nlP', m).onchange = mostra; mostra(); });
  }

  /* ---------- Ponto (rosto próprio do NEX) ---------- */
  var meuRosto = function () { return ler('rosto', async function () { var s = await FB.db.collection('nexRostos').doc(B.ch(eu().email)).get(); return s.exists ? s.data() : null; }); };
  var minhasBatidas = function () { return ler('ponto', async function () { return docs(await FB.db.collection('nexPonto').where('email', '==', eu().email).get()).sort(function (a, b) { return ((a.em && a.em.seconds) || 0) - ((b.em && b.em.seconds) || 0); }); }); };
  var minhasJust = function () { return ler('just', async function () { return docs(await FB.db.collection('nexJustificativas').where('email', '==', eu().email).get()).sort(function (a, b) { return String(b.criadoEm || '').localeCompare(String(a.criadoEm || '')); }); }); };
  var ORDEM = ['entrada', 'intervalo', 'volta', 'saida'];
  async function tPonto(el) {
    cabecalho('Ponto', 'Marque a entrada, o intervalo e a saída com o seu rosto. Faltou ou atrasou? Mande a justificativa aqui.');
    if (dono() && !N.quem) { el.innerHTML = donoCard('O ponto e a presença da equipe você acompanha no NEX dono'); return ligarTopo(el); }
    if (N.quem) { el.innerHTML = barraTopo() + '<div class="card vazio">O ponto de cada pessoa fica no NEX dono.</div>'; return ligarTopo(el); }
    el.innerHTML = barraTopo() + '<div class="sk" style="height:200px"></div>'; ligarTopo(el);
    var r = await Promise.all([meuRosto(), minhasBatidas(), minhasJust(), meuCad()]); if (N.tab !== 'ponto' || !$('#corpo')) return;
    var ro = r[0], bs = r[1], js = r[2], cad = r[3];
    if ((ro && ro.erro) || bs.erro || js.erro) { el.innerHTML = barraTopo() + (perm((ro && ro.erro) || bs.erro || js.erro) ? semPerm : '<div class="card vazio">Não foi possível carregar o ponto agora.</div>'); return ligarTopo(el); }
    var hoje = B.hojeBR(), deHoje = bs.filter(function (b) { return b.dia === hoje; }), feitos = deHoje.map(function (b) { return b.tipo; }), prox = ORDEM.find(function (t) { return feitos.indexOf(t) < 0; });
    var dias = {}; bs.filter(function (b) { return b.dia.slice(0, 7) === N.d.mes; }).forEach(function (b) { (dias[b.dia] = dias[b.dia] || []).push(b); });
    var rostoTxt = !ro ? 'Para bater o ponto, cadastre o seu rosto uma vez.' : ro.status === 'pendente' ? 'Seu rosto está aguardando a aprovação da proprietária. Você já pode bater o ponto.' : ro.status === 'recusado' ? 'A proprietária pediu um novo cadastro do rosto.' : 'Rosto aprovado. O ponto confere o seu rosto em cada batida.';
    el.innerHTML = barraTopo('<button class="btn sec sm" id="pJus">' + svgI('info', 'currentColor', 15) + 'Justificar falta ou atraso</button>')
      + '<section class="card"><div style="display:grid;gap:14px">' + (!ro || ro.status === 'recusado' ? '<button class="nxa-bt" id="pCad">' + IC.rosto + 'Cadastrar meu rosto<small>' + esc(rostoTxt) + '</small></button>'
        : prox ? '<button class="nxa-bt" id="pBat">' + IC.rosto + 'Bater ponto: ' + esc(B.PONTO[prox]) + '<small>' + new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'long' }) + (cad.horaEntrada && prox === 'entrada' ? ' · combinado às ' + esc(cad.horaEntrada) : '') + '</small></button>' : '<div class="nxa-av">' + svgI('cadeado', 'currentColor') + '<span>Você já bateu a entrada, o intervalo e a saída de hoje.</span></div>')
      + (ro && ro.status !== 'recusado' ? '<p class="nota" style="margin:0">' + esc(rostoTxt) + ' <button class="btn sec sm" id="pApg" style="margin-left:6px">Apagar meu rosto</button></p>' : '')
      + '<div><div class="sec" style="margin-top:4px">' + svgI('relogio', '#1A5CFF') + ' Hoje</div>' + (deHoje.map(function (b) { return '<div class="nxa-l"><div class="t"><b>' + esc(B.horaDe(b.em)) + ' · ' + esc(B.PONTO[b.tipo] || b.tipo) + '</b><div class="u">' + (b.rostoOk === true ? 'rosto conferido' : b.rostoOk === false ? 'o rosto não conferiu: a proprietária vai ver' : 'rosto aguardando aprovação') + '</div></div></div>'; }).join('') || '<div class="vazio" style="padding:14px">Nenhuma batida hoje.</div>') + '</div></div></section>'
      + '<section class="card"><div class="sec" style="margin-top:0">' + svgI('cal', '#1A5CFF') + ' ' + esc(mesNome(N.d.mes)) + '</div>' + (Object.keys(dias).sort().reverse().map(function (dia) { return '<div class="nxa-l"><div class="t"><b>' + esc(dia.slice(8, 10) + '/' + dia.slice(5, 7)) + '</b><div class="u">' + dias[dia].map(function (b) { return esc(B.PONTO[b.tipo] || b.tipo) + ' ' + esc(B.horaDe(b.em)); }).join(' · ') + '</div></div></div>'; }).join('') || '<div class="vazio" style="padding:14px">Sem batidas neste mês.</div>') + '</section>'
      + '<section class="card"><div class="sec" style="margin-top:0">' + svgI('info', '#1A5CFF') + ' Minhas justificativas</div>' + (js.map(function (j) { return '<div class="nxa-l"><div class="t"><b>' + esc(B.JUST[j.tipo] || j.tipo) + ' · ' + esc(j.dia.slice(8, 10) + '/' + j.dia.slice(5, 7)) + '</b><div class="u">' + esc(j.motivo) + '</div></div><span class="nxa-st ' + (j.status === 'aceita' ? 'ok' : j.status === 'recusada' ? 'bad' : 'wa') + '">' + (j.status === 'aceita' ? 'Aceita' : j.status === 'recusada' ? 'Não aceita' : 'Aguardando') + '</span></div>'; }).join('') || '<div class="vazio" style="padding:14px">Nenhuma justificativa enviada.</div>') + '</section>'
      + '<p class="nota">O rosto é usado só para confirmar o seu ponto no NEX, com o seu consentimento. Você pode apagar o cadastro do rosto quando quiser. Só a proprietária vê as suas batidas.</p>';
    ligarTopo(el);
    var c = $('#pCad', el); if (c) c.onclick = function () { camera('cadastro', null, function () { delete NA.c.rosto; tPonto(el); }); };
    var bt = $('#pBat', el); if (bt) bt.onclick = function () { camera('batida', { tipo: prox, rosto: ro }, function () { delete NA.c.ponto; tPonto(el); }); };
    var ap = $('#pApg', el); if (ap) ap.onclick = async function () { if (!confirm('Apagar o cadastro do seu rosto? Para bater o ponto de novo, você cadastra outra vez.')) return; try { await FB.db.collection('nexRostos').doc(B.ch(eu().email)).delete(); delete NA.c.rosto; toast('Cadastro do rosto apagado.'); tPonto(el); } catch (e) { toast('Não foi possível apagar agora.', true); } };
    $('#pJus', el).onclick = function () { justificar(function () { delete NA.c.just; tPonto(el); }); };
  }
  function justificar(depois) {
    janelaNx('Justificar falta ou atraso', '<div class="fg"><label class="f">Dia<input class="inp" id="jD" type="date" value="' + B.hojeBR() + '" max="' + B.hojeBR() + '"></label><label class="f">O que aconteceu<select class="inp" id="jT">' + Object.keys(B.JUST).map(function (k) { return '<option value="' + k + '">' + esc(B.JUST[k]) + '</option>'; }).join('') + '</select></label>'
      + '<label class="f w">Motivo<textarea class="inp" id="jM" maxlength="1000" rows="4" placeholder="Explique o que aconteceu"></textarea></label><label class="f w">Link de um comprovante (opcional)<input class="inp" id="jA" maxlength="300" placeholder="https://"></label></div><div class="err" id="cpErr"></div>',
      '<button class="btn sec" data-x>Cancelar</button><button class="btn" data-ok>Enviar</button>', async function (m, fechar) {
        var dia = $('#jD', m).value, mot = $('#jM', m).value.trim(), an = $('#jA', m).value.trim(), u = eu();
        if (!/^\d{4}-\d{2}-\d{2}$/.test(dia)) throw new Error('Escolha o dia.'); if (mot.length < 5) throw new Error('Explique o motivo.'); if (an && !B.linkOk(an)) throw new Error('O link precisa começar com https://');
        try { await FB.db.collection('nexJustificativas').add({ email: u.email, uid: u.uid, nome: String((N.d.eu && N.d.eu.nome) || '').slice(0, 120), dia: dia, tipo: $('#jT', m).value, motivo: mot.slice(0, 1000), anexo: an.slice(0, 300), status: 'pendente', criadoEm: new Date().toISOString() }); }
        catch (e) { if (perm(e)) throw new Error('Não foi possível enviar. Avise a proprietária.'); throw e; }
        fechar(); toast('Justificativa enviada para a proprietária.'); depois();
      });
  }
  // câmera: cadastro do rosto (com consentimento) ou batida do ponto
  function camera(modo, op, depois) {
    var cad = modo === 'cadastro', stream = null, falhas = 0;
    var fechar = janelaNx(cad ? 'Cadastrar meu rosto' : 'Bater ponto: ' + B.PONTO[op.tipo], (cad ? '<div class="nxa-av" style="margin-bottom:12px">' + svgI('info', 'currentColor') + '<span>O NEX guarda uma foto pequena e uma medida do seu rosto (números, não a imagem) só para confirmar que é você quem bate o ponto. Quem vê é a proprietária. Você pode apagar quando quiser, na aba Ponto.</span></div><label class="nxa-chk" style="margin-bottom:12px"><input type="checkbox" id="cOk">Concordo em usar o meu rosto para o ponto do NEX</label>' : '')
      + '<div class="nxa-cam"><video id="cV" playsinline muted autoplay></video><i aria-hidden="true"></i></div><p class="nxa-msg" id="cM" role="status">Abrindo a câmera…</p><div class="err" id="cpErr"></div>',
      '<button class="btn sec" data-x>Cancelar</button><button class="btn" data-ok id="cB" disabled>' + (cad ? 'Cadastrar' : 'Confirmar') + '</button>', async function (m, fe) {
        var v = $('#cV', m), msg = $('#cM', m), u = eu();
        if (cad && !$('#cOk', m).checked) { $('#cB', m).disabled = false; throw new Error('Marque que você concorda para cadastrar o rosto.'); }
        msg.textContent = 'Lendo o rosto… fique parado.';
        var x; try { x = await NEXROSTO.confirmar(v, op && op.rosto && op.rosto.status === 'aprovado' ? op.rosto.descritor : null); } catch (e) { msg.textContent = ''; $('#cB', m).disabled = false; throw e; }
        var foto = NEXROSTO.foto(v, cad ? 240 : 160);
        if (cad) {
          try { await FB.db.collection('nexRostos').doc(B.ch(u.email)).set({ email: u.email, uid: u.uid, descritor: x.descritor, foto: foto, consentiu: true, consentEm: new Date().toISOString(), status: 'pendente', criadoEm: new Date().toISOString() }); }
          catch (e) { $('#cB', m).disabled = false; if (perm(e)) throw new Error('Não foi possível cadastrar agora. Avise a proprietária.'); throw e; }
          parar(); fe(); toast('Rosto cadastrado. A proprietária vai aprovar; enquanto isso, você já pode bater o ponto.'); return depois();
        }
        if (x.ok === false) { falhas++; $('#cB', m).disabled = false;
          if (falhas < 3) { msg.textContent = ''; throw new Error('O rosto não conferiu. Tente de novo, de frente e com luz.'); }
          if (!confirm('O rosto não conferiu de novo. Registrar a batida mesmo assim? A proprietária vai ver que o rosto não conferiu.')) { msg.textContent = ''; return; } }
        try { await FB.db.collection('nexPonto').add({ email: u.email, uid: u.uid, nome: String((N.d.eu && N.d.eu.nome) || '').slice(0, 120), tipo: op.tipo, dia: B.hojeBR(), em: firebase.firestore.FieldValue.serverTimestamp(), rostoOk: x.ok, dist: x.dist, foto: foto, disp: String(navigator.userAgent || '').slice(0, 200) }); }
        catch (e) { $('#cB', m).disabled = false; if (perm(e)) throw new Error('Não foi possível registrar. Avise a proprietária.'); throw e; }
        parar(); fe(); toast(B.PONTO[op.tipo] + ' registrada às ' + new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) + '.'); depois();
      }, async function (m) {
        var v = $('#cV', m), msg = $('#cM', m);
        var obs = new MutationObserver(function () { if (!document.body.contains(m)) { obs.disconnect(); parar(); } }); obs.observe(document.body, { childList: true });
        try { stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 640 } }, audio: false }); v.srcObject = stream; await v.play().catch(function () { }); }
        catch (e) { msg.textContent = 'Não consegui abrir a câmera. Libere a câmera para este site nas configurações do navegador.'; return; }
        // 23/12: mensagem em português e botão Tentar de novo se o reconhecimento não carregar
        var tentar = async function () {
          msg.textContent = 'Carregando o reconhecimento do rosto, aguarde…';
          try { await NEXROSTO.carregar(); msg.textContent = cad ? 'Centralize o rosto no círculo e toque em Cadastrar.' : 'Centralize o rosto no círculo e toque em Confirmar.'; $('#cB', m).disabled = false; }
          catch (e) { msg.innerHTML = esc(e && e.nx ? e.message : 'Não foi possível carregar o reconhecimento do rosto.') + ' <button type="button" class="btn sec sm" id="cTn" style="margin-top:8px">Tentar de novo</button>'; $('#cTn', m).onclick = tentar; }
        };
        await tentar();
      });
    function parar() { if (stream) { stream.getTracks().forEach(function (t) { t.stop(); }); stream = null; } }
    return fechar;
  }

  /* ---------- Avisos e rotinas ---------- */
  var meusAvisos = function () { return ler('avisos', async function () { var k = B.ch(eu().email), r = await Promise.all([FB.db.collection('nexAvisos').where('alvos', 'array-contains', 'todos').get(), FB.db.collection('nexAvisos').where('alvos', 'array-contains', k).get()]), vis = {}, l = [];
    r.forEach(function (s) { docs(s).forEach(function (a) { if (!vis[a.id] && !a.arquivado) { vis[a.id] = 1; l.push(a); } }); }); return l.sort(function (a, b) { return String(b.criadoEm || '').localeCompare(String(a.criadoEm || '')); }); }); };
  var minhasCiencias = function () { return ler('cienc', async function () { return docs(await FB.db.collection('nexCiencias').where('email', '==', eu().email).get()).map(function (c) { return c.avisoId; }); }); };
  var minhasRotinas = function () { return ler('rot', async function () { var k = B.ch(eu().email), r = await Promise.all([FB.db.collection('nexRotinas').where('alvos', 'array-contains', 'todos').get(), FB.db.collection('nexRotinas').where('alvos', 'array-contains', k).get()]), vis = {}, l = [];
    r.forEach(function (s) { docs(s).forEach(function (a) { if (!vis[a.id] && a.ativa !== false) { vis[a.id] = 1; l.push(a); } }); }); return l.sort(function (a, b) { return String(a.hora || '').localeCompare(String(b.hora || '')); }); }); };
  var feitosHoje = function () { return ler('feitos', async function () { return docs(await FB.db.collection('nexRotinaFeitos').where('email', '==', eu().email).get()).filter(function (f) { return f.dia === B.hojeBR(); }).map(function (f) { return f.rotinaId; }); }); };
  var visivel = function (a) { return a.tipo !== 'lembrete' || !a.quando || a.quando <= new Date().toISOString(); };
  async function ciente(id) { var u = eu(); await FB.db.collection('nexCiencias').doc(id + '_' + B.ch(u.email)).set({ avisoId: id, email: u.email, em: new Date().toISOString() }); delete NA.c.cienc; }
  async function tAvisos(el) {
    cabecalho('Avisos e rotinas', 'Comunicados e lembretes da proprietária e as suas rotinas de hoje.');
    if (dono() && !N.quem) { el.innerHTML = donoCard('Comunicados, lembretes e rotinas você cria no NEX dono'); return ligarTopo(el); }
    if (N.quem) { el.innerHTML = barraTopo() + '<div class="card vazio">Os avisos de cada pessoa ficam no NEX dono.</div>'; return ligarTopo(el); }
    el.innerHTML = barraTopo() + '<div class="sk" style="height:200px"></div>'; ligarTopo(el);
    var r = await Promise.all([meusAvisos(), minhasCiencias(), minhasRotinas(), feitosHoje()]); if (N.tab !== 'avisos' || !$('#corpo')) return;
    if (r.some(function (x) { return x && x.erro; })) { el.innerHTML = barraTopo() + (perm((r.find(function (x) { return x && x.erro; }) || {}).erro) ? semPerm : '<div class="card vazio">Não foi possível carregar agora.</div>'); return ligarTopo(el); }
    var av = r[0].filter(visivel), lidos = r[1], wd = new Date(B.hojeBR() + 'T12:00:00').getDay(), rot = r[2].filter(function (x) { return (x.dias || []).indexOf(wd) >= 0; }), fe = r[3];
    el.innerHTML = barraTopo() + '<section class="card"><div class="sec" style="margin-top:0">' + svgI('relogio', '#1A5CFF') + ' Rotinas de hoje</div>' + (rot.map(function (x) { var ok = fe.indexOf(x.id) >= 0; return '<div class="nxa-l"><div class="t"><b>' + (x.hora ? esc(x.hora) + ' · ' : '') + esc(x.titulo) + '</b><div class="u">' + esc(x.desc || '') + '</div></div>' + (ok ? '<span class="nxa-st ok">Feito</span>' : '<button class="btn sm" data-rf="' + esc(x.id) + '">Marcar como feito</button>') + '</div>'; }).join('') || '<div class="vazio" style="padding:14px">Nenhuma rotina para hoje.</div>') + '</section>'
      + '<section class="card"><div class="sec" style="margin-top:0">' + svgI('sino', '#1A5CFF') + ' Comunicados e lembretes</div>' + (av.map(function (a) { var ok = lidos.indexOf(a.id) >= 0; return '<div class="nxa-l"><div class="t"><b>' + esc(a.titulo) + ' <span class="nxa-st ' + (a.tipo === 'lembrete' ? 'wa' : 'mu') + '">' + (a.tipo === 'lembrete' ? 'Lembrete' : 'Comunicado') + '</span></b><div style="white-space:pre-wrap;font-size:14px;margin:4px 0">' + esc(a.texto) + '</div>' + (a.temImagem ? '<div class="camp-img" style="margin:6px 0;max-width:520px" data-avimg="' + esc(a.id) + '"><span class="spin"></span></div>' : '') + '<div class="u">' + esc(quando(a.quando || a.criadoEm)) + '</div></div>' + (ok ? '<span class="nxa-st ok">Lido</span>' : '<button class="btn sec sm" data-ci="' + esc(a.id) + '">Entendido</button>') + '</div>'; }).join('') || '<div class="vazio" style="padding:14px">Nenhum comunicado.</div>') + '</section>';
    ligarTopo(el); if (window.NEXA_AVISO_IMG) NEXA_AVISO_IMG.pintar(el);
    $$('[data-rf]', el).forEach(function (b) { b.onclick = async function () { b.disabled = true; var u = eu(); try { await FB.db.collection('nexRotinaFeitos').doc(b.dataset.rf + '_' + B.ch(u.email) + '_' + B.hojeBR()).set({ rotinaId: b.dataset.rf, email: u.email, dia: B.hojeBR(), em: new Date().toISOString() }); delete NA.c.feitos; toast('Rotina marcada como feita.'); tAvisos(el); } catch (e) { b.disabled = false; toast('Não foi possível marcar agora.', true); } }; });
    $$('[data-ci]', el).forEach(function (b) { b.onclick = async function () { b.disabled = true; try { await ciente(b.dataset.ci); tAvisos(el); } catch (e) { b.disabled = false; toast('Não foi possível marcar agora.', true); } }; });
  }
  // ao entrar no NEX: comunicado ou lembrete novo aparece até tocar em Entendido
  async function popup() {
    if (NA.popup || dono() || N.quem || !FB.auth.currentUser) return; NA.popup = true;
    var r = await Promise.all([meusAvisos(), minhasCiencias()]); if (r[0].erro || r[1].erro) return;
    var novos = r[0].filter(function (a) { return visivel(a) && r[1].indexOf(a.id) < 0; }).slice(0, 3); if (!novos.length) return;
    var a = novos[0];
    janelaNx(a.tipo === 'lembrete' ? 'Lembrete' : 'Comunicado', '<b style="font-size:16.5px;display:block;margin-bottom:8px">' + esc(a.titulo) + '</b>' + (a.temImagem ? '<div class="camp-img" data-avimg="' + esc(a.id) + '"><span class="spin"></span></div>' : '') + '<div style="white-space:pre-wrap;font-size:14.5px;line-height:1.55">' + esc(a.texto) + '</div>' + (novos.length > 1 ? '<p class="nota">Tem mais ' + (novos.length - 1) + ' na aba Avisos e rotinas.</p>' : '') + '<div class="err" id="cpErr"></div>',
      '<button class="btn" data-ok>Entendido</button>', async function (m, fe) { await ciente(a.id); fe(); }, function (m) { if (window.NEXA_AVISO_IMG) NEXA_AVISO_IMG.pintar(m); }, 'nxa-pop');
  }

  /* ---------- Meus acessos ---------- */
  async function tAcessos(el) {
    cabecalho('Meus acessos', 'Os sistemas e links que a proprietária liberou para você trabalhar: CRMs, Solution e outros.');
    if (dono() && !N.quem) { el.innerHTML = donoCard('Os acessos de cada pessoa você libera no NEX dono'); return ligarTopo(el); }
    el.innerHTML = barraTopo() + '<div class="sk" style="height:160px"></div>'; ligarTopo(el);
    var c = await meuCad(); if (N.tab !== 'acessos' || !$('#corpo')) return;
    if (c && c.erro) { el.innerHTML = barraTopo() + (perm(c.erro) ? semPerm : '<div class="card vazio">Não foi possível carregar agora.</div>'); return ligarTopo(el); }
    var ac = (c.acessos || []).filter(function (a) { return a.url && B.linkOk(a.url); }), mat = (N.d.eu && N.d.eu.matricula) || '';
    if (!mat) { try { var se = await FB.db.doc('plataforma/equipe').get(); mat = ((se.data().membros || {})[eu().email] || {}).matricula || ''; } catch (e) { } }
    el.innerHTML = barraTopo() + (mat ? '<div class="nxa-av">' + svgI('pessoa', 'currentColor') + '<span>Sua matrícula: <b>' + esc(mat) + '</b>. Ela e a sua senha são pessoais: não passe para ninguém.</span></div>' : '')
      + (ac.map(function (a) { return '<a class="nxa-ln" href="' + esc(a.url) + '" target="_blank" rel="noopener noreferrer"><span class="ic">' + IC.link + '</span><span style="flex:1;min-width:0"><b style="display:block">' + esc(a.nome) + '</b><span style="font-size:12.5px;color:var(--muted);word-break:break-all">' + esc(a.url) + '</span></span>' + svgI('sobe', 'var(--muted)') + '</a>'; }).join('') || '<div class="card vazio">A proprietária ainda não liberou nenhum sistema para você.</div>')
      + '<p class="nota">O CRM e o Solution do NEXUM RH abrem com o seu e-mail e a mesma senha do NEX. Nos outros sistemas, use o login que a proprietária criou neles.</p>';
    ligarTopo(el);
  }

  /* ---------- Meu contrato ---------- */
  var meuContrato = function () { return ler('ct', async function () { return docs(await FB.db.collection('nexContratos').where('email', '==', eu().email).get()).filter(function (c) { return c.status !== 'cancelado'; }).sort(function (a, b) { return String(b.criadoEm || '').localeCompare(String(a.criadoEm || '')); })[0] || null; }); };
  async function tContrato(el) {
    cabecalho('Meu contrato', 'O seu contrato de prestação de serviços com a NEXUM. Leia com calma antes de assinar.');
    if (dono() && !N.quem) { el.innerHTML = donoCard('Os contratos da equipe você gera no NEX dono'); return ligarTopo(el); }
    el.innerHTML = barraTopo() + '<div class="sk" style="height:200px"></div>'; ligarTopo(el);
    var ct = await meuContrato(); if (N.tab !== 'contrato' || !$('#corpo')) return;
    if (ct && ct.erro) { el.innerHTML = barraTopo() + (perm(ct.erro) ? semPerm : '<div class="card vazio">Não foi possível carregar agora.</div>'); return ligarTopo(el); }
    if (!ct) { el.innerHTML = barraTopo() + '<div class="card vazio">Ainda não há contrato para você. Quando a proprietária enviar, ele aparece aqui para você assinar.</div>'; return ligarTopo(el); }
    var a = ct.assinatura || {}, ass = ct.status === 'assinado';
    el.innerHTML = barraTopo('<button class="btn sec sm" id="ctP">Imprimir ou salvar em PDF</button>') + '<section class="card">' + (ass ? '<div class="nxa-av" style="background:var(--ok-s);border-color:#B5EBCF;color:#0B5F38">' + svgI('ok2', 'currentColor') + '<span>Assinado por <b>' + esc(a.nome) + '</b> em ' + esc(quando(a.em)) + '.</span></div>' : '<div class="nxa-av">' + svgI('info', 'currentColor') + '<span>Leia o contrato até o fim. Para assinar, escreva o seu nome completo, faça a sua assinatura no quadro e marque que leu e concorda.</span></div>')
      + '<div class="nxa-ct">' + esc(ct.texto) + '</div><p class="nota">Código do documento: ' + esc(String(ct.hash || '').slice(0, 16)) + '…</p>'
      + (ass ? '' : '<div class="fg" style="margin-top:12px"><label class="f w">Seu nome completo<input class="inp" id="ctN" maxlength="120" autocomplete="name"></label><div class="f w">Sua assinatura<canvas class="nxa-ass" id="ctC" aria-label="Quadro para assinar com o dedo ou o mouse"></canvas><button class="btn sec sm" id="ctL" style="align-self:flex-start">Limpar</button></div><label class="nxa-chk f w"><input type="checkbox" id="ctOk">Li o contrato inteiro e concordo com ele.</label></div><div class="err" id="ctE" role="alert"></div><div style="display:flex;justify-content:flex-end;margin-top:12px"><button class="btn" id="ctA">Assinar o contrato</button></div>') + '</section>';
    ligarTopo(el);
    $('#ctP', el).onclick = function () { var w = window.open('', '_blank'); if (!w) return toast('Libere as janelas do navegador para imprimir.', true); w.document.write('<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><title>Contrato</title><style>body{font-family:Georgia,serif;max-width:760px;margin:30px auto;padding:0 20px;line-height:1.6;font-size:14px}pre{white-space:pre-wrap;font-family:inherit}img{max-height:90px}</style></head><body><pre>' + esc(ct.texto) + '</pre>' + (ass ? (a.imagem && /^data:image\/png;base64,/.test(a.imagem) ? '<img src="' + a.imagem + '" alt="Assinatura">' : '') + '<p>Assinado eletronicamente por <b>' + esc(a.nome) + '</b> em ' + esc(quando(a.em)) + '.</p>' : '') + '<p style="font-size:12px">Código do documento (SHA-256): ' + esc(ct.hash || '') + '</p><script>setTimeout(function(){print()},300)<\/script></body></html>'); w.document.close(); };
    if (ass) return;
    var cv = $('#ctC', el), g = cv.getContext('2d'), riscou = false, des = false;
    var ajusta = function () { var r = cv.getBoundingClientRect(), k = window.devicePixelRatio || 1; cv.width = r.width * k; cv.height = r.height * k; g.scale(k, k); g.lineWidth = 2.2; g.lineCap = 'round'; g.strokeStyle = '#0A1733'; }; ajusta();
    var pt = function (e) { var r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    cv.onpointerdown = function (e) { des = true; riscou = true; cv.setPointerCapture(e.pointerId); var p = pt(e); g.beginPath(); g.moveTo(p[0], p[1]); };
    cv.onpointermove = function (e) { if (!des) return; var p = pt(e); g.lineTo(p[0], p[1]); g.stroke(); };
    cv.onpointerup = cv.onpointercancel = function () { des = false; };
    $('#ctL', el).onclick = function () { g.clearRect(0, 0, cv.width, cv.height); riscou = false; };
    $('#ctA', el).onclick = async function () {
      var b = $('#ctA', el), nome = $('#ctN', el).value.trim(), er = $('#ctE', el); er.textContent = '';
      if (nome.split(/\s+/).length < 2) { er.textContent = 'Escreva o seu nome completo.'; return; } if (!riscou) { er.textContent = 'Faça a sua assinatura no quadro.'; return; } if (!$('#ctOk', el).checked) { er.textContent = 'Marque que leu e concorda com o contrato.'; return; }
      var img = cv.toDataURL('image/png'); if (img.length > 90000) { var c2 = document.createElement('canvas'); c2.width = 400; c2.height = 150; c2.getContext('2d').drawImage(cv, 0, 0, 400, 150); img = c2.toDataURL('image/png'); }
      b.disabled = true; b.textContent = 'Assinando…';
      try { await FB.db.collection('nexContratos').doc(ct.id).update({ status: 'assinado', assinatura: { nome: nome.slice(0, 120), em: firebase.firestore.FieldValue.serverTimestamp(), imagem: img, disp: String(navigator.userAgent || '').slice(0, 200), aceite: true } }); delete NA.c.ct; toast('Contrato assinado. A proprietária já vê.'); tContrato(el); }
      catch (e) { b.disabled = false; b.textContent = 'Assinar o contrato'; er.textContent = perm(e) ? 'Não foi possível assinar agora. Avise a proprietária.' : e.message; }
    };
  }

  /* ---------- campanhas por produto (criadas no NEX dono) ---------- */
  if (typeof CP_FONTE !== 'undefined') CP_FONTE.produto = ['Produto lançado no NEX (validado)', 0];
  if (typeof cpFeito === 'function') {
    var _cpFeito = cpFeito;
    cpFeito = function (c, dd) {
      if (c.fonte !== 'produto') return _cpFeito(c, dd); if (!dd || !dd.__lanc) return null;
      return dd.__lanc.filter(function (l) { var dia = String(l.criadoEm || '').slice(0, 10); return l.produtoId === c.produtoId && l.status === 'validado' && dia >= c.inicio && dia <= c.fim; }).length;
    };
  }
  if (typeof cpEquipe === 'function') {
    var _cpEquipe = cpEquipe;
    cpEquipe = async function (mes) { var l = await _cpEquipe(mes); try { var todos = docs(await FB.db.collection('nexLancamentos').where('mes', '==', mes).get()); l.forEach(function (x) { if (x.d) x.d.__lanc = todos.filter(function (y) { return y.email === String(x.p.email || '').toLowerCase(); }); }); } catch (e) { } return l; };
  }
  if (typeof extrasCarregar === 'function') {
    var _extras = extrasCarregar;
    extrasCarregar = async function (d) { await _extras(d); if (N.quem) { try { d.__lanc = docs(await FB.db.collection('nexLancamentos').where('email', '==', String(N.quem).toLowerCase()).get()); } catch (e) { } } else { var l = await meusLanc(); d.__lanc = l && !l.erro ? l : []; } };
  }

  /* ---------- ligação com o nex.html ---------- */
  // o visual novo da aba Ponto (nex-ponto-visual.js) usa estas mesmas leituras, a câmera e a justificativa
  window.NEXA_PONTO = { NA: NA, eu: eu, dono: dono, perm: perm, semPerm: semPerm, donoCard: donoCard, meuRosto: meuRosto, minhasBatidas: minhasBatidas, minhasJust: minhasJust, meuCad: meuCad, camera: camera, justificar: justificar, ORDEM: ORDEM };
  window.NEX_TABS = { lanc: tLanc, ponto: tPonto, avisos: tAvisos, acessos: tAcessos, contrato: tContrato };
  if (typeof carregar === 'function') { var _carregar = carregar; carregar = function () { NA.c = {}; return _carregar.apply(this, arguments); }; }
  var _pm = pintarMeu;
  pintarMeu = function () { _pm.apply(this, arguments); setTimeout(popup, 400); };
})();
