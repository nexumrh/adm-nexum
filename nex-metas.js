/* NEX: metas extras da equipe da NEXUM (15/12).
   A proprietária define no Painel do Dono (NEX > Metas da equipe) e cada pessoa vê no app NEX.
   As metas de vendas de planos, vagas e atendimento continuam no conector; estas aqui ficam no Firestore
   (coleção nexMetas, um documento por pessoa e por mês) e são medidas com os dados que o sistema já guarda.
   Usado pelo nex.html e pelo Painel (index.html). */
(function () {
  'use strict';
  var TIPOS = {
    avaliacoes: { nome: 'Avaliações no CRM', un: 'avaliações', ic: 'estrela', cor: '#D97706', nota: true,
      desc: 'Avaliações de 1 a 5 que os clientes deram nos atendimentos que a pessoa finalizou (WhatsApp do CRM e suporte), no mês.' },
    valor: { nome: 'Valor vendido', un: 'em mensalidades', ic: 'moeda', cor: '#0E9F5B', rs: true,
      desc: 'Soma das mensalidades das vendas novas do mês (planos e Recrutamento), sem contar as estornadas.' },
    recrut: { nome: 'Vendas do Recrutamento', un: 'vendas', ic: 'pessoa', cor: '#7A5AF8',
      desc: 'Vendas novas do NEXUM Recrutamento no mês.' },
    retornos: { nome: 'Retornos feitos', un: 'retornos', ic: 'relogio', cor: '#0BA5EC',
      desc: 'Retornos da agenda de retorno marcados como feitos no mês.' },
    produto: { nome: 'Produto do NEX', un: 'validados', ic: 'sobe', cor: '#1A5CFF', oculto: true,
      desc: 'Lançamentos de um produto que a proprietária validou no NEX dono, no mês. Pendente não conta.' },
    manual: { nome: 'Outra meta', un: '', ic: 'alvo', cor: '#1A5CFF', manual: true,
      desc: 'Meta com o nome que você quiser. Você mesma lança no Painel quanto a pessoa já fez.' }
  };
  var ch = function (e) { return String(e || '').toLowerCase().replace(/[^\w.-]/g, '_'); };
  var docId = function (mes, email) { return mes + '_' + ch(email); };
  var mesDe = function (iso) { if (!iso) return ''; var t = Date.parse(iso); return isNaN(t) ? String(iso).slice(0, 7) : new Date(t - 3 * 36e5).toISOString().slice(0, 7); };
  // venda nova = 1ª mensalidade (a comissão das próximas mensalidades não conta como venda)
  function vendaNova(x, g) { g = g || {}; if (x.nova === true || x.parcela === 1) return true; if (x.nova === false || +x.parcela > 1) return false; return !(+g.pctRec && +g.pct1 !== +g.pctRec && x.pct != null && +x.pct === +g.pctRec); }
  function limpar(it) {
    var t = TIPOS[it.tipo] ? it.tipo : 'manual', o = { id: String(it.id || Math.random().toString(36).slice(2, 9)).slice(0, 20), tipo: t, alvo: Math.max(0, +it.alvo || 0), bonus: Math.max(0, +it.bonus || 0) };
    o.nome = String(it.nome || TIPOS[t].nome).trim().slice(0, 50) || TIPOS[t].nome;
    if (t === 'avaliacoes' && +it.notaMin) o.notaMin = Math.min(5, Math.max(0, +it.notaMin));
    if (t === 'produto') { o.produtoId = String(it.produtoId || '').slice(0, 40); o.valor = Math.max(0, +it.valor || 0); }
    if (t === 'manual') { o.feito = Math.max(0, +it.feito || 0); o.un = String(it.un || '').trim().slice(0, 20); }
    return o;
  }
  async function ler(db, mes, email) { var s = await db.collection('nexMetas').doc(docId(mes, email)).get(); return s.exists ? s.data() : null; }
  async function salvar(db, mes, email, nome, itens, por) {
    return db.collection('nexMetas').doc(docId(mes, email)).set({ mes: mes, email: String(email).toLowerCase(), nome: String(nome || '').slice(0, 80), itens: (itens || []).map(limpar).filter(function (x) { return x.alvo > 0; }).slice(0, 12), por: String(por || '').toLowerCase(), em: new Date().toISOString() });
  }
  async function consulta(q) { try { var s = await q.get(); return s.docs.map(function (d) { return d.data(); }); } catch (e) { return null; } }
  // avaliações: conversas do WhatsApp do CRM e atendimentos do suporte que a pessoa atendeu
  async function avaliacoes(db, mes, email) {
    var em = [String(email || '')]; if (em[0].toLowerCase() !== em[0]) em.push(em[0].toLowerCase());
    var lotes = [], ok = false;
    for (var i = 0; i < em.length; i++) {
      var a = await consulta(db.collection('wa_conversas').where('atendenteEmail', '==', em[i])); if (a) { ok = true; lotes.push(a); }
      var b = await consulta(db.collection('suporte').where('atendenteEmail', '==', em[i])); if (b) lotes.push(b);
    }
    if (!ok) return null;
    var notas = [].concat.apply([], lotes).filter(function (x) { return x && x.avaliacao && +x.avaliacao.nota && mesDe(x.avaliacao.em || x.concluidoEm || x.atualizadoEm) === mes; }).map(function (x) { return +x.avaliacao.nota; });
    return { n: notas.length, media: notas.length ? notas.reduce(function (s, v) { return s + v; }, 0) / notas.length : null };
  }
  async function retornos(db, mes, quem) {
    var l = await consulta(quem.uid ? db.collection('retornos').where('uid', '==', quem.uid) : db.collection('retornos').where('email', '==', quem.email));
    if (!l) return null; return l.filter(function (r) { return r.feito && mesDe(r.feitoEm) === mes; }).length;
  }
  // lançamentos de um produto no NEX (só os validados contam; os pendentes aparecem como "aguardando")
  async function lancamentos(db, mes, quem) {
    var l = await consulta(db.collection('nexLancamentos').where('email', '==', String(quem.email || '').toLowerCase()));
    return l ? l.filter(function (x) { return x.mes === mes; }) : null;
  }
  // mede cada meta: d é o que o conector manda para a pessoa (/api/nex/painel), quem = { email, uid }
  async function medir(db, mes, quem, d, itens) {
    var g = (d && d.regras) || {}, its = ((d && d.itens) || []).filter(function (x) { return x.status !== 'estornada'; }), cache = {};
    var out = [];
    for (var i = 0; i < (itens || []).length; i++) {
      var it = limpar(itens[i]), r = { real: 0, ok: true };
      if (it.tipo === 'valor') r.real = its.filter(function (x) { return (x.tipo === 'venda' || x.tipo === 'rs') && vendaNova(x, g); }).reduce(function (s, x) { return s + (+x.base || 0); }, 0);
      else if (it.tipo === 'recrut') r.real = its.filter(function (x) { return x.tipo === 'rs' && vendaNova(x, g); }).length;
      else if (it.tipo === 'avaliacoes') { if (!('av' in cache)) cache.av = await avaliacoes(db, mes, quem.email); if (cache.av) { r.real = cache.av.n; r.media = cache.av.media; } else r.ok = false; }
      else if (it.tipo === 'retornos') { if (!('rt' in cache)) cache.rt = await retornos(db, mes, quem); if (cache.rt != null) r.real = cache.rt; else r.ok = false; }
      else if (it.tipo === 'produto') { if (!('lc' in cache)) cache.lc = await lancamentos(db, mes, quem); if (cache.lc) { var dp = cache.lc.filter(function (x) { return x.produtoId === it.produtoId; }); r.real = dp.filter(function (x) { return x.status === 'validado'; }).length; r.pend = dp.filter(function (x) { return (x.status || 'pendente') === 'pendente'; }).length; } else r.ok = false; }
      else r.real = +it.feito || 0;
      out.push(Object.assign({}, it, r));
    }
    return out;
  }
  // a meta está batida quando chegou no alvo (e, nas avaliações, a nota média não ficou abaixo da mínima)
  function batida(x) { return x.alvo > 0 && x.real >= x.alvo && (!x.notaMin || (x.media != null && x.media >= x.notaMin)); }
  window.NXMETAS = { TIPOS: TIPOS, ch: ch, docId: docId, mesDe: mesDe, vendaNova: vendaNova, limpar: limpar, ler: ler, salvar: salvar, medir: medir, batida: batida };
})();
