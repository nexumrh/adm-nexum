/* =====================================================================
   NEX (27/12/2026): Desafio da semana, Sequência, Mural da equipe e Ranking de treinamento
   Um arquivo só, carregado no app da equipe (nex.html) e no NEX dono (nex-dono.html).

   1. Desafio da semana: meta curta com prêmio pequeno, de segunda a domingo (ex.: "5 películas até sexta, ganhe R$ 30").
      A proprietária cria no NEX dono > ENGAJAMENTO > Desafio da semana: o que conta (lançamentos validados de um produto,
      qualquer lançamento validado, vendas de planos ou vagas preenchidas), quantidade, prêmio, semana, dia em que termina,
      quem participa e se repete toda semana. O prêmio é só calculado: ela paga à parte. Fica em nexFechamentos/desafios.
      No app: aba "Desafio da semana" e um cartão no Meu painel com o quanto a pessoa já fez.
   2. Sequência: dias úteis seguidos em que a pessoa ficou no ritmo de todas as metas que dá para contar por dia
      (vendas de planos, vagas, metas por produto, valor vendido e vendas do Recrutamento): no fim do dia, o feito do mês
      alcançou o que a meta pedia até aquele dia (a necessidade diária). Sábado e domingo não quebram. Hoje ainda não
      quebra: só conta quando entra no ritmo. Continua do mês anterior. App: cartão no Meu painel (toque abre o detalhe).
      NEX dono: tabela em "Treino e constância".
   3. Mural da equipe: recados da proprietária (com fixar) e comemorações automáticas (meta batida, desafio vencido,
      1, 3 e 6 meses e cada ano de equipe). Fica em nexFechamentos/mural. As comemorações, os vencedores dos desafios
      e o ranking de treinamento são atualizados pelo NEX dono quando a proprietária abre (no máximo a cada 10 minutos),
      ou no botão "Atualizar agora". A equipe não lê os dados umas das outras: lê só este resumo.
   4. Ranking de treinamento: quem concluiu a trilha (prova aprovada), por ordem de conclusão, com o % de acertos.
      O app mostra os três primeiros e a posição da pessoa (igual ao ranking de vendas); o NEX dono mostra a lista inteira.
   Regras do Firestore: nada a colar (nexFechamentos: a equipe lê e só a proprietária grava).
   Para voltar como era: tirar a linha <script src="nex-engaja-27dez.js"> do nex.html e do nex-dono.html.
   ===================================================================== */
(function () {
  'use strict';
  if (window.__nexEng27) return; window.__nexEng27 = true;
  var NB = window.NEXB; if (!NB) return;
  var DONO_PG = typeof VIEWS !== 'undefined' && typeof MENU !== 'undefined' && typeof D !== 'undefined';
  var APP_PG = !DONO_PG && typeof N !== 'undefined' && !!window.NEX_TABS && typeof ABAS !== 'undefined';
  if (!DONO_PG && !APP_PG) return;

  /* ---------- comum ---------- */
  var e2 = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var rs = function (v) { return (+v || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }); };
  var nm = function (v) { return (+v || 0).toLocaleString('pt-BR', { maximumFractionDigits: 1 }); };
  var perm = function (e) { return /permission|insufficient/i.test((e && (e.code || e.message)) || ''); };
  var low = function (s) { return String(s || '').toLowerCase(); };
  var primeiro = function (n) { return String(n || '').trim().split(/\s+/)[0] || ''; };
  var SVG = function (p, t) { return '<svg viewBox="0 0 24 24" width="' + (t || 18) + '" height="' + (t || 18) + '" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex:none">' + p + '</svg>'; };
  var I = {
    alvo: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
    raio: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
    mural: '<path d="M3 11v2a1 1 0 0 0 1 1h2l5 4V6L6 10H4a1 1 0 0 0-1 1z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/>',
    capelo: '<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c3 2 9 2 12 0v-5M22 9v6"/>',
    trofeu: '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0zM17 6h3v2a3 3 0 0 1-3 3M7 6H4v2a3 3 0 0 0 3 3"/>',
    medalha: '<circle cx="12" cy="9" r="6"/><path d="m8.5 14-1.5 7 5-3 5 3-1.5-7"/>',
    festa: '<path d="M4 20 9 7l8 8z"/><path d="M14 4v2M19 9h2M17.5 5.5 19 4M12.5 9.5c1-1 2.5-1.5 4-1"/>',
    pin: '<path d="M9 4h6l-1 6 4 3H6l4-3z"/><path d="M12 13v8"/>',
    cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>',
    mais: '<path d="M12 5v14M5 12h14"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>',
    ok: '<path d="M20 6 9 17l-5-5"/>',
    atu: '<path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/>',
    moeda: '<circle cx="12" cy="12" r="9"/><path d="M12 7v10M15 9.5c0-1.4-1.3-2-3-2s-3 .8-3 2 1.3 1.8 3 2.2 3 1 3 2.3-1.3 2-3 2-3-.7-3-2"/>',
    repetir: '<path d="M17 2l4 4-4 4"/><path d="M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4"/><path d="M21 13v2a3 3 0 0 1-3 3H3"/>',
    grupo: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6M16 4.5a3.5 3.5 0 0 1 0 7M21.5 20c0-2.6-1.4-4.6-3.6-5.5"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 16v-4M12 8h.01"/>',
    lixo: '<path d="M4 7h16M10 11v6M14 11v6M5 7l1 13h12l1-13M9 7V4h6v3"/>',
    olho: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'
  };
  var ico = function (k, t) { return SVG(I[k] || '', t); };

  // datas (sempre 'AAAA-MM-DD', horário de Brasília)
  var hoje = function () { return NB.hojeBR(); };
  var wd = function (iso) { return new Date(iso + 'T12:00:00Z').getUTCDay(); };
  var mais = function (iso, n) { var t = new Date(iso + 'T12:00:00Z'); t.setUTCDate(t.getUTCDate() + n); return t.toISOString().slice(0, 10); };
  var segunda = function (iso) { var w = wd(iso); return mais(iso, w === 0 ? -6 : 1 - w); };
  var ddmm = function (iso) { return iso ? iso.slice(8, 10) + '/' + iso.slice(5, 7) : ''; };
  var DIAS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
  var diaSem = function (iso) { return DIAS[wd(iso)]; };
  var mesAnt = function (m) { var p = m.split('-').map(Number), t = new Date(Date.UTC(p[0], p[1] - 2, 15)); return t.toISOString().slice(0, 7); };
  var diaLanc = function (l) { try { return l.criadoEm ? NB.diaDe(l.criadoEm) : l.em ? NB.diaDe(l.em) : ''; } catch (e) { return ''; } };
  var diaItem = function (x) { return String((x && x.data) || '').slice(0, 10); };
  var vendaNova = function (x, g) { if (window.NXMETAS && NXMETAS.vendaNova) return NXMETAS.vendaNova(x, g || {}); g = g || {}; if (x.nova === true || x.parcela === 1) return true; if (x.nova === false || +x.parcela > 1) return false; return !(+g.pctRec && +g.pct1 !== +g.pctRec && x.pct != null && +x.pct === +g.pctRec); };
  var idNovo = function () { return Date.now().toString(36) + Math.random().toString(36).slice(2, 6); };

  /* ---------- 1. desafio da semana: a conta ---------- */
  var FONTES = { prod: 'Lançamentos validados de um produto', lanc: 'Qualquer lançamento validado', vendas: 'Vendas de planos (empresas novas)', vagas: 'Vagas preenchidas' };
  var unidade = function (d) { return d.fonte === 'vendas' ? 'venda(s)' : d.fonte === 'vagas' ? 'vaga(s)' : d.fonte === 'prod' ? (d.produtoNome ? '' : 'lançamento(s)') : 'lançamento(s)'; };
  function sitDes(d) { var h = hoje(); return d.cancelado ? 'CANCELADO' : h < d.inicio ? 'AGENDADO' : h > d.fim ? 'ENCERRADO' : 'ANDAMENTO'; }
  var PILL = { AGENDADO: ['wa', 'Começa ' + ''], ANDAMENTO: ['ok', 'Valendo'], ENCERRADO: ['mu', 'Encerrado'], CANCELADO: ['mu', 'Cancelado'] };
  function pillDes(d, cls) { var s = sitDes(d), p = PILL[s]; return '<span class="' + (cls || 'pill') + ' ' + p[0] + '">' + (s === 'AGENDADO' ? 'Começa ' + diaSem(d.inicio) + ' ' + ddmm(d.inicio) : p[1]) + '</span>'; }
  var participa = function (d, chave) { var a = d.alvos || ['todos']; return a.indexOf('todos') >= 0 || a.indexOf(chave) >= 0; };
  var periodoTxt = function (d) { return diaSem(d.inicio) + ' ' + ddmm(d.inicio) + ' a ' + diaSem(d.fim) + ' ' + ddmm(d.fim); };
  // quanto a pessoa fez no desafio: lanc = lançamentos dela; itens = comissões do conector (null = sem dados)
  function feitoDes(d, lanc, itens, regras) {
    var dentro = function (dia) { return dia && dia >= d.inicio && dia <= d.fim; };
    if (d.fonte === 'prod' || d.fonte === 'lanc') {
      var ls = (lanc || []).filter(function (l) { return (d.fonte === 'lanc' || l.produtoId === d.produtoId) && dentro(diaLanc(l)); });
      return { feito: ls.filter(function (l) { return NB.situacao(l, false) === 'validado'; }).length, pend: ls.filter(function (l) { return NB.situacao(l, false) === 'pendente'; }).length };
    }
    if (!Array.isArray(itens)) return { feito: 0, pend: 0, semDados: true };
    var its = itens.filter(function (x) { return x.status !== 'estornada' && dentro(diaItem(x)); });
    if (d.fonte === 'vagas') return { feito: its.filter(function (x) { return x.tipo === 'vaga'; }).length, pend: 0 };
    return { feito: its.filter(function (x) { return x.tipo === 'venda' && vendaNova(x, regras); }).length, pend: 0 };
  }
  function resultadoDes(d, f) { var alvo = +d.alvo || 0, venceu = alvo > 0 && f.feito >= alvo; return { feito: f.feito, pend: f.pend, semDados: f.semDados, venceu: venceu, falta: Math.max(0, alvo - f.feito), pct: alvo ? Math.min(100, f.feito / alvo * 100) : 0 }; }
  // os meses que o desafio cobre (pode atravessar a virada do mês)
  var mesesDes = function (d) { return d.inicio.slice(0, 7) === d.fim.slice(0, 7) ? [d.inicio.slice(0, 7)] : [d.inicio.slice(0, 7), d.fim.slice(0, 7)]; };

  /* ---------- 2. sequência: a conta ---------- */
  function diasUteisMes(mes) { var a = +mes.slice(0, 4), m = +mes.slice(5, 7), n = new Date(Date.UTC(a, m, 0)).getUTCDate(), l = []; for (var i = 1; i <= n; i++) { var iso = mes + '-' + (i < 10 ? '0' : '') + i, w = wd(iso); if (w !== 0 && w !== 6) l.push(iso); } return l; }
  // metas que dá para contar por dia: [{k, nome, alvo, rs, tipo, produtoId}]
  // base: { vendas, vagas } do conector; extras: itens da nexMetas (tipo, produtoId, alvo, nome)
  function metasSeq(base, extras) {
    var m = [];
    if (+((base || {}).vendas) > 0) m.push({ k: 'vendas', nome: 'Vendas de planos', alvo: +base.vendas, tipo: 'vendas' });
    if (+((base || {}).vagas) > 0) m.push({ k: 'vagas', nome: 'Vagas preenchidas', alvo: +base.vagas, tipo: 'vagas' });
    (extras || []).forEach(function (x) {
      if (!(+x.alvo > 0)) return;
      if (x.tipo === 'produto' && x.produtoId) m.push({ k: 'p:' + x.produtoId, nome: x.nome || 'Produto', alvo: +x.alvo, tipo: 'produto', produtoId: x.produtoId });
      else if (x.tipo === 'valor') m.push({ k: 'x:' + (x.id || 'valor'), nome: x.nome || 'Valor vendido', alvo: +x.alvo, tipo: 'valor', rs: true });
      else if (x.tipo === 'recrut') m.push({ k: 'x:' + (x.id || 'recrut'), nome: x.nome || 'Vendas do Recrutamento', alvo: +x.alvo, tipo: 'recrut' });
    });
    return m;
  }
  // o que foi feito em cada dia, por meta: ev[k][dia] = quantidade (ou valor)
  function eventos(metas, itens, lanc, regras) {
    var ev = {}, semItens = !Array.isArray(itens), add = function (k, dia, v) { if (!dia) return; var o = ev[k] = ev[k] || {}; o[dia] = (o[dia] || 0) + v; };
    var usar = metas.filter(function (m) { return !(semItens && (m.tipo === 'vendas' || m.tipo === 'vagas' || m.tipo === 'valor' || m.tipo === 'recrut')); });
    usar.forEach(function (m) {
      ev[m.k] = {};
      if (m.tipo === 'produto') (lanc || []).forEach(function (l) { if (l.produtoId === m.produtoId && NB.situacao(l, false) === 'validado') add(m.k, diaLanc(l), 1); });
      else (itens || []).forEach(function (x) {
        if (x.status === 'estornada') return; var dia = diaItem(x);
        if (m.tipo === 'vendas' && x.tipo === 'venda' && vendaNova(x, regras)) add(m.k, dia, 1);
        else if (m.tipo === 'vagas' && x.tipo === 'vaga') add(m.k, dia, 1);
        else if (m.tipo === 'recrut' && x.tipo === 'rs' && vendaNova(x, regras)) add(m.k, dia, 1);
        else if (m.tipo === 'valor' && (x.tipo === 'venda' || x.tipo === 'rs') && vendaNova(x, regras)) add(m.k, dia, +x.base || 0);
      });
    });
    return { ev: ev, metas: usar, fora: metas.length - usar.length };
  }
  // dia a dia do mês até hoje: [{dia, ok, hoje, falta:[{nome, q, rs}]}]
  function diaADia(mes, metas, ev) {
    var h = hoje(), du = diasUteisMes(mes), tot = du.length, acum = {}, out = [], idx = 0, n = new Date(Date.UTC(+mes.slice(0, 4), +mes.slice(5, 7), 0)).getUTCDate();
    if (!metas.length || !tot) return out;
    for (var i = 1; i <= n; i++) {
      var dia = mes + '-' + (i < 10 ? '0' : '') + i; if (dia > h) break;
      metas.forEach(function (m) { acum[m.k] = (acum[m.k] || 0) + (((ev[m.k] || {})[dia]) || 0); });
      var w = wd(dia); if (w === 0 || w === 6) continue; idx++;
      var falta = [], ok = metas.every(function (m) { var pede = m.alvo * idx / tot, f = pede - acum[m.k]; if (f > 1e-9) falta.push({ nome: m.nome, q: m.rs ? f : Math.ceil(f - 1e-9), rs: !!m.rs }); return f <= 1e-9; });
      out.push({ dia: dia, ok: ok, hoje: dia === h, falta: falta });
    }
    return out;
  }
  // sequência atual (a partir do fim) e a melhor; hoje ainda fora do ritmo não quebra
  function contar(lista) {
    var l = lista.slice(), pendHoje = null; if (l.length && l[l.length - 1].hoje && !l[l.length - 1].ok) pendHoje = l.pop();
    var at = 0; for (var i = l.length - 1; i >= 0; i--) { if (l[i].ok) at++; else break; }
    var best = 0, c = 0; l.forEach(function (x) { c = x.ok ? c + 1 : 0; if (c > best) best = c; });
    return { atual: at, melhor: best, todos: at === l.length && l.length > 0, pendHoje: pendHoje, lista: lista };
  }
  // junta com o mês anterior quando a sequência vem desde o 1º dia útil do mês
  function sequencia(cur, ant) {
    var a = contar(cur.lista), r = { atual: a.atual, melhor: a.melhor, pendHoje: a.pendHoje, dias: a.lista, temMetas: cur.temMetas, fora: cur.fora };
    if (ant && a.todos) { var b = contar(ant.lista); r.atual += b.atual; r.melhor = Math.max(r.melhor, b.melhor, r.atual); r.dias = ant.lista.concat(a.lista); }
    else if (ant) r.melhor = Math.max(r.melhor, contar(ant.lista).melhor);
    return r;
  }
  function seqMes(mes, base, extras, itens, lanc, regras) {
    var mt = metasSeq(base, extras), e = eventos(mt, itens, lanc, regras);
    return { lista: diaADia(mes, e.metas, e.ev), temMetas: e.metas.length > 0, fora: e.fora };
  }
  var seqTxt = function (n) { return n === 1 ? '1 dia seguido' : n + ' dias seguidos'; };
  var faltaTxt = function (f) { return f.map(function (x) { return (x.rs ? rs(x.q) : nm(x.q)) + ' em ' + e2(x.nome); }).join(', '); };
  // pontinhos dos últimos dias úteis
  function trilhaDias(dias, max) {
    var l = dias.slice(-(max || 22));
    return '<div class="eg27-dots" role="img" aria-label="Últimos dias úteis: verde no ritmo, cinza fora do ritmo">' + l.map(function (x) { return '<span class="' + (x.ok ? 'ok' : x.hoje ? 'hj' : '') + '" title="' + e2(ddmm(x.dia) + ' (' + diaSem(x.dia) + '): ' + (x.ok ? 'no ritmo' : x.hoje ? 'hoje, ainda fora do ritmo' : 'fora do ritmo')) + '"></span>'; }).join('') + '</div>';
  }

  /* ---------- 4. ranking de treinamento: a conta (NEX dono) ---------- */
  function rankTreino(pessoas, treinos, trilha, mods) {
    var tv = trilha && trilha.versao; mods = mods || {};
    var l = pessoas.map(function (p) {
      var t = treinos[NB.ch(p.email)] || null, ok = !!(t && t.status === 'aprovado'), pct = t && +t.total ? Math.round(+t.acertos / +t.total * 100) : null;
      var dia = t && t.em ? (function () { try { return NB.diaDe(t.em.toDate ? t.em : (t.em.seconds ? new Date(t.em.seconds * 1000) : t.em)); } catch (e) { return ''; } })() : '';
      return { ch: NB.ch(p.email), email: p.email, nome: p.nome || p.email, ok: ok, pct: pct, dia: dia, tent: t ? +t.tentativas || 1 : 0, fez: !!t || !!mods[NB.ch(p.email)], velha: !!(t && tv && t.versao && t.versao !== tv), mods: mods[NB.ch(p.email)] || 0 };
    });
    l.sort(function (a, b) { return (b.ok - a.ok) || (b.mods - a.mods) || (a.ok && b.ok ? String(a.dia).localeCompare(String(b.dia)) : 0) || ((b.pct || 0) - (a.pct || 0)) || (a.tent - b.tent) || String(a.nome).localeCompare(String(b.nome)); });
    var pos = 0; l.forEach(function (x, i) { if (!x.ok && !x.fez) { x.pos = null; return; } pos = i + 1; x.pos = pos; });
    return l;
  }

  /* ---------- estilos (os dois lados) ---------- */
  var css = document.createElement('style');
  css.textContent = [
    '.eg27-dots{display:flex;gap:5px;flex-wrap:wrap}.eg27-dots span{width:14px;height:14px;border-radius:4px;background:#E4E7EC}.eg27-dots span.ok{background:#0E9F5B}.eg27-dots span.hj{background:#fff;border:2px dashed #1A5CFF}',
    '.eg27-strip{display:grid;grid-template-columns:repeat(auto-fit,minmax(230px,1fr));gap:12px;margin-bottom:16px}',
    '.eg27-sc{all:unset;box-sizing:border-box;cursor:pointer;display:flex;gap:12px;align-items:flex-start;background:#fff;border:1px solid var(--line);border-radius:18px;padding:14px 16px;box-shadow:var(--sh,0 1px 2px rgba(16,24,40,.05));min-width:0}',
    '.eg27-sc:hover{border-color:#B8C8F5}.eg27-sc:focus-visible{outline:3px solid #DCE6FF}',
    '.eg27-sc .ic{width:40px;height:40px;border-radius:12px;display:grid;place-items:center;flex:none}.eg27-sc .ic svg{width:21px;height:21px}',
    '.eg27-sc small{display:block;font-size:11px;font-weight:800;letter-spacing:.06em;color:var(--muted);text-transform:uppercase}',
    '.eg27-sc b{display:block;font-size:18px;font-weight:800;margin-top:2px;line-height:1.25}.eg27-sc span.s{display:block;font-size:12.5px;color:var(--muted);margin-top:3px;line-height:1.4}',
    '.eg27-sc .mini{display:block;height:7px;border-radius:99px;background:#E4E7EC;overflow:hidden;margin-top:8px}.eg27-sc .mini s{display:block;height:100%;border-radius:99px;background:#1A5CFF}',
    '.eg27-sc.fogo .ic{background:#FFF1DA;color:#B54708}.eg27-sc.fogo.zero .ic{background:#F2F4F7;color:#667085}.eg27-sc.des .ic{background:#EEF3FF;color:#1A5CFF}.eg27-sc.rec .ic{background:#ECFDF3;color:#067647}',
    '.eg27-dc{background:#fff;border:1px solid var(--line);border-radius:20px;padding:18px;margin-bottom:14px;box-shadow:var(--sh,0 1px 2px rgba(16,24,40,.05))}',
    '.eg27-dc.vale{border-left:4px solid #1A5CFF}.eg27-dc.ganhou{border-left:4px solid #0E9F5B}',
    '.eg27-dh{display:flex;gap:10px;align-items:flex-start;justify-content:space-between;flex-wrap:wrap}.eg27-dh h3{margin:0;font-size:17px;display:flex;gap:8px;align-items:center;flex-wrap:wrap}',
    '.eg27-dl{color:var(--muted);font-size:13px;margin-top:4px;line-height:1.45}',
    '.eg27-big{display:flex;gap:16px;align-items:center;flex-wrap:wrap;margin-top:14px}.eg27-big .n{font-size:34px;font-weight:800;letter-spacing:-.02em;line-height:1}.eg27-big .n small{font-size:16px;color:var(--muted);font-weight:700}',
    '.eg27-bar{flex:1;min-width:180px}.eg27-bar i{display:block;height:10px;border-radius:99px;background:#E4E7EC;overflow:hidden}.eg27-bar s{display:block;height:100%;border-radius:99px;background:#1A5CFF}.eg27-bar.ganho s{background:#0E9F5B}',
    '.eg27-bar span{display:block;font-size:12.5px;color:var(--muted);margin-top:6px}',
    '.eg27-msg{display:flex;gap:9px;align-items:flex-start;border-radius:12px;padding:10px 12px;font-size:13.5px;margin-top:12px;background:#EEF3FF;color:#1E3A8A}.eg27-msg.ok{background:#ECFDF3;color:#067647}.eg27-msg.mu{background:#F2F4F7;color:#475467}.eg27-msg svg{margin-top:1px}',
    '.eg27-ws{display:flex;gap:6px;flex-wrap:wrap;margin-top:10px}.eg27-ws span{display:inline-flex;gap:5px;align-items:center;font-size:12.5px;font-weight:600;background:#ECFDF3;color:#067647;border-radius:99px;padding:3px 10px}',
    '.eg27-it{display:flex;gap:12px;align-items:flex-start;padding:12px 0;border-top:1px solid var(--line)}.eg27-it:first-child{border-top:0}.eg27-it .ic{width:36px;height:36px;border-radius:11px;display:grid;place-items:center;flex:none}',
    '.eg27-it .t{flex:1;min-width:0}.eg27-it .t b{display:block;font-size:14px}.eg27-it .t p{margin:3px 0 0;font-size:14px;white-space:pre-wrap;line-height:1.5;color:var(--navy)}.eg27-it .u{font-size:12px;color:var(--muted);margin-top:3px}',
    '.eg27-it.fix .ic{background:#FFF1DA;color:#B54708}.eg27-it.rec .ic{background:#EEF3FF;color:#1A5CFF}.eg27-it.meta .ic{background:#ECFDF3;color:#067647}.eg27-it.desafio .ic{background:#F4EBFF;color:#6941C6}.eg27-it.aniv .ic{background:#FFF1F3;color:#C01048}',
    '.eg27-it.oc{opacity:.55}',
    '.eg27-rk{display:flex;gap:12px;align-items:center;padding:10px 0;border-top:1px solid var(--line)}.eg27-rk:first-child{border-top:0}.eg27-rk .p{width:34px;text-align:center;font-weight:800;color:var(--muted)}.eg27-rk .t{flex:1;min-width:0}.eg27-rk .t b{display:block}.eg27-rk .u{font-size:12.5px;color:var(--muted)}',
    '.eg27-rk.eu{background:#F4F7FF;border-radius:12px;padding-left:6px;padding-right:6px}',
    '.eg27-sel{display:flex;flex-wrap:wrap;gap:8px}.eg27-sel label{display:inline-flex;gap:6px;align-items:center;border:1px solid var(--line);border-radius:10px;padding:6px 10px;font-size:13px;font-weight:500;color:var(--navy);cursor:pointer}.eg27-sel label.on{border-color:#1A5CFF;background:#F4F7FF}',
    '.eg27-ex{font-size:12.5px;color:#1E3A8A;background:#EEF3FF;border-radius:10px;padding:8px 10px;grid-column:1/-1}',
    '.eg27-k{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px;margin-bottom:16px}',
    '.eg27-h2{display:flex;align-items:center;gap:8px;font-size:12px;font-weight:800;letter-spacing:.08em;color:var(--muted);text-transform:uppercase;margin:22px 0 10px}',
    '.eg27-nt{color:var(--muted);font-size:12.5px;margin-top:12px;line-height:1.5}',
    '.eg27-rows td{vertical-align:middle}.eg27-rows .ok{color:#067647;font-weight:700}',
    '@media(max-width:700px){.eg27-big .n{font-size:28px}}'
  ].join('');
  document.head.appendChild(css);

  if (APP_PG) app(); else dono();

  /* =====================================================================
     APP DA EQUIPE (nex.html)
     ===================================================================== */
  function app() {
    var A = { c: {} };
    var eu = function () { var u = FB.auth.currentUser; return { uid: u ? u.uid : '', email: low(u && u.email) }; };
    var alvoEmail = function () { return low(N.quem || eu().email || (N.d && N.d.eu && N.d.eu.email)); };
    var donoVendo = function () { return !!(N.d && N.d.todos && !N.quem); };
    async function ler(k, fn, ttl) { var c = A.c[k]; if (c && Date.now() - c.t < (ttl || 60e3)) return c.v; var v; try { v = await fn(); } catch (e) { v = { erro: e }; } A.c[k] = { v: v, t: Date.now() }; return v; }
    var semErro = function (v, pad) { return v && v.erro ? pad : v; };
    var desafiosDoc = function () { return ler('des', async function () { var s = await FB.db.collection('nexFechamentos').doc('desafios').get(); return s.exists ? s.data() : {}; }, 30e3); };
    var muralDoc = function () { return ler('mural', async function () { var s = await FB.db.collection('nexFechamentos').doc('mural').get(); return s.exists ? s.data() : {}; }, 30e3); };
    var meusLanc = function () { var em = alvoEmail(); return ler('lanc:' + em, async function () { var s = await FB.db.collection('nexLancamentos').where('email', '==', em).get(); return s.docs.map(function (d) { var o = d.data(); o.id = d.id; return o; }); }); };
    var painelDe = function (mes) { if (N.d && N.d.mes === mes) return Promise.resolve(N.d); var em = N.quem || undefined; return ler('pn:' + mes + ':' + (em || ''), function () { return api('/api/nex/painel', { mes: mes, email: em }); }, 120e3); };
    var extrasDe = function (mes) { var em = alvoEmail(); return ler('ex:' + mes + ':' + em, async function () { if (!window.NXMETAS) return []; var x = await NXMETAS.ler(FB.db, mes, em); return (x && x.itens) || []; }, 120e3); };

    /* ----- ícones e abas ----- */
    var icTab = function (k) { return SVG(I[k]).replace(/ width="18" height="18"/, '').replace(' style="flex:none"', ''); };
    IC.eg27des = icTab('alvo'); IC.eg27mur = icTab('mural');
    if (!ABAS.some(function (a) { return a[0] === 'desafio'; })) { var ic0 = ABAS.findIndex(function (a) { return a[0] === 'camp'; }); ABAS.splice(ic0 >= 0 ? ic0 : ABAS.length, 0, ['desafio', 'Desafio da semana', 'eg27des']); }
    if (!ABAS.some(function (a) { return a[0] === 'mural'; })) ABAS.push(['mural', 'Mural da equipe', 'eg27mur']);
    try { var t0 = sessionStorage.getItem('nex:aba'); if (t0 === 'desafio' || t0 === 'mural') N.tab = t0; } catch (e) { }
    // no menu: Mural logo depois de Avisos e rotinas (DIA A DIA); Desafio logo antes de Campanhas; aviso de recado novo
    var _casca = casca;
    casca = function () {
      var r = _casca.apply(this, arguments);
      try {
        var mu = document.querySelector('.side [data-ab2="mural"]'), av = document.querySelector('.side [data-ab2="avisos"]');
        if (mu && av && av.nextElementSibling !== mu) av.after(mu);
        badgeMural();
      } catch (e) { }
      return r;
    };
    var vistoK = function () { return 'nex:mural:visto:' + eu().uid; };
    var visto = function () { try { return localStorage.getItem(vistoK()) || ''; } catch (e) { return ''; } };
    async function badgeMural() {
      var m = semErro(await muralDoc(), {}), v = visto(), n = (m.recados || []).filter(function (x) { return String(x.em || '') > v; }).length;
      document.querySelectorAll('[data-ab2="mural"]').forEach(function (b) { var s = b.querySelector('.bd2'); if (!n) { if (s) s.remove(); return; } if (!s) { s = document.createElement('span'); s.className = 'bd2'; b.appendChild(s); } s.textContent = n; s.setAttribute('aria-label', n + ' recado(s) novo(s)'); });
    }

    /* ----- desafio: o meu resultado ----- */
    async function meuResultado(d) {
      var meses = mesesDes(d), lanc = semErro(await meusLanc(), null), itens = [], regras = {}, semItens = false;
      if (d.fonte === 'vendas' || d.fonte === 'vagas') {
        var ps = await Promise.all(meses.map(function (m) { return painelDe(m).catch(function () { return null; }); }));
        ps.forEach(function (p) { if (!p || p.erro || !Array.isArray(p.itens)) { semItens = true; return; } itens = itens.concat(p.itens); regras = p.regras || regras; });
      }
      if (lanc === null && (d.fonte === 'prod' || d.fonte === 'lanc')) return { feito: 0, pend: 0, semDados: true, venceu: false, falta: +d.alvo || 0, pct: 0 };
      return resultadoDes(d, feitoDes(d, lanc || [], semItens ? null : itens, regras));
    }
    function cartaoDes(d, r, ws) {
      var s = sitDes(d), un = unidade(d), alvoTxt = nm(d.alvo) + (un ? ' ' + un : ''), aberto = s === 'ANDAMENTO';
      var msg = !r ? '' : r.semDados ? '<div class="eg27-msg mu">' + ico('info', 16) + '<span>Não consegui ler os seus números agora. Toque em Atualizar.</span></div>'
        : r.venceu ? '<div class="eg27-msg ok">' + ico('trofeu', 16) + '<span><b>Você venceu este desafio.</b> Prêmio de ' + rs(d.premio) + ', pago à parte pela proprietária.</span></div>'
        : s === 'ENCERRADO' ? '<div class="eg27-msg mu">' + ico('info', 16) + '<span>Encerrado. Faltaram ' + nm(r.falta) + ' para o prêmio.</span></div>'
        : s === 'AGENDADO' ? '<div class="eg27-msg">' + ico('cal', 16) + '<span>Começa ' + diaSem(d.inicio) + ', ' + ddmm(d.inicio) + '. Só conta o que entrar a partir desse dia.</span></div>'
        : '<div class="eg27-msg">' + ico('alvo', 16) + '<span>Faltam <b>' + nm(r.falta) + '</b> até ' + diaSem(d.fim) + ' (' + ddmm(d.fim) + ') para ganhar ' + rs(d.premio) + '.</span></div>';
      var nomesW = Object.keys(ws || {}).map(function (k) { return ws[k]; }).filter(function (w) { return w && w.nome; });
      return '<article class="eg27-dc' + (r && r.venceu ? ' ganhou' : aberto ? ' vale' : '') + '"><div class="eg27-dh"><div style="min-width:0"><h3>' + ico('alvo', 18) + e2(d.titulo) + ' ' + pillDes(d) + '</h3>'
        + '<div class="eg27-dl">' + e2(d.fonte === 'prod' && d.produtoNome ? 'Lançamentos validados de ' + d.produtoNome : FONTES[d.fonte] || '') + ' · ' + e2(periodoTxt(d)) + ' · meta ' + e2(alvoTxt) + ' · prêmio ' + rs(d.premio) + '</div></div></div>'
        + (r && !r.semDados && s !== 'AGENDADO' ? '<div class="eg27-big"><div class="n">' + nm(r.feito) + '<small> de ' + nm(d.alvo) + '</small></div><div class="eg27-bar' + (r.venceu ? ' ganho' : '') + '"><i><s style="width:' + r.pct.toFixed(1) + '%"></s></i><span>' + Math.round(r.pct) + '% do desafio' + (r.pend ? ' · ' + r.pend + ' aguardando validação (ainda não conta)' : '') + '</span></div></div>' : '')
        + msg + (nomesW.length ? '<div class="eg27-ws">' + nomesW.slice(0, 12).map(function (w) { return '<span>' + ico('medalha', 13) + e2(w.nome) + '</span>'; }).join('') + '</div><div class="eg27-dl" style="margin-top:6px">' + (nomesW.length === 1 ? 'Já venceu' : 'Já venceram') + ' este desafio.</div>' : '') + '</article>';
    }
    window.NEX_TABS.desafio = async function (el) {
      cabecalho('Desafio da semana', 'Uma meta curta com prêmio, de segunda a domingo. Só conta o que já foi validado.');
      el.innerHTML = barraTopo() + '<div class="sk" style="height:180px"></div>'; ligarTopo(el); A.c = {};
      var doc = await desafiosDoc(); if (N.tab !== 'desafio' || !document.querySelector('#corpo')) return;
      if (doc && doc.erro) { el.innerHTML = barraTopo() + '<div class="card vazio">' + (perm(doc.erro) ? 'O desafio da semana ainda não foi liberado. Avise a proprietária.' : 'Não foi possível carregar agora. Toque em Atualizar.') + '</div>'; return ligarTopo(el); }
      var me = NB.ch(alvoEmail()), lista = (doc.lista || []).filter(function (d) { return !d.cancelado; });
      if (donoVendo()) {
        var ab = lista.filter(function (d) { return ['ANDAMENTO', 'AGENDADO'].indexOf(sitDes(d)) >= 0; });
        el.innerHTML = barraTopo() + '<section class="card" style="display:flex;gap:12px;align-items:center;flex-wrap:wrap;margin-bottom:16px"><div style="flex:1;min-width:220px"><b>Os desafios você cria e acompanha no NEX dono</b><div style="font-size:13px;color:var(--muted)">NEX dono &gt; Desafio da semana: quem participa, o resultado de cada pessoa e o total de prêmios a pagar.</div></div><a class="btn" href="nex-dono.html" style="text-decoration:none">Abrir o NEX dono</a></section>'
          + (ab.map(function (d) { return cartaoDes(d, null, d.ganhadores); }).join('') || '<div class="card vazio">Nenhum desafio valendo agora.</div>');
        return ligarTopo(el);
      }
      var meus = lista.filter(function (d) { return participa(d, me); }), h = hoje();
      var atuais = meus.filter(function (d) { var s = sitDes(d); return s === 'ANDAMENTO' || s === 'AGENDADO'; }).sort(function (a, b) { return String(a.inicio).localeCompare(String(b.inicio)); });
      var passados = meus.filter(function (d) { return sitDes(d) === 'ENCERRADO' && d.fim >= mais(h, -42); }).sort(function (a, b) { return String(b.fim).localeCompare(String(a.fim)); }).slice(0, 6);
      if (!atuais.length && !passados.length) { el.innerHTML = barraTopo() + '<div class="card vazio">' + ico('alvo', 26) + '<br><br>Nenhum desafio para você agora.<br>Quando a proprietária lançar o desafio da semana, ele aparece aqui.</div>'; return ligarTopo(el); }
      var res = await Promise.all(atuais.concat(passados).map(function (d) { return meuResultado(d).catch(function () { return { semDados: true }; }); }));
      if (N.tab !== 'desafio' || !document.querySelector('#corpo')) return;
      var ganho = 0; atuais.concat(passados).forEach(function (d, i) { if (res[i] && res[i].venceu && d.fim.slice(0, 7) === h.slice(0, 7)) ganho += +d.premio || 0; });
      el.innerHTML = barraTopo(ganho ? '<span class="chip">Prêmios de desafio no mês <b>' + rs(ganho) + '</b></span>' : '')
        + (atuais.length ? atuais.map(function (d, i) { return cartaoDes(d, res[i], d.ganhadores); }).join('') : '<div class="card vazio" style="margin-bottom:14px">Nenhum desafio valendo nesta semana.</div>')
        + (passados.length ? '<div class="eg27-h2">' + ico('cal', 15) + 'Desafios das últimas semanas</div>' + passados.map(function (d, i) { return cartaoDes(d, res[atuais.length + i], null); }).join('') : '')
        + '<p class="nota">O prêmio do desafio é calculado aqui e pago à parte pela proprietária, junto com o acerto do mês. Lançamento conta pela data em que você lançou, depois que a proprietária validar.</p>';
      ligarTopo(el);
    };

    /* ----- sequência: a minha ----- */
    async function minhaSeq() {
      var d = N.d, mes = hoje().slice(0, 7);
      var r = await Promise.all([painelDe(mes), extrasDe(mes), meusLanc()]);
      var pd = semErro(r[0], null), ex = semErro(r[1], []), lanc = semErro(r[2], []);
      if (!pd) return null;
      var base = (pd.resumo && pd.resumo.meta) || {}, cur = seqMes(mes, base, ex, pd.itens, lanc, pd.regras), ant = null;
      var c = contar(cur.lista);
      if (c.todos) {
        var ma = mesAnt(mes), r2 = await Promise.all([painelDe(ma).catch(function () { return null; }), extrasDe(ma)]), pa = semErro(r2[0], null);
        if (pa) ant = seqMes(ma, (pa.resumo && pa.resumo.meta) || {}, semErro(r2[1], []), pa.itens, lanc, pa.regras);
        if (ant && !ant.temMetas) ant = null;
      }
      return sequencia(cur, ant);
    }
    function detalheSeq(sq) {
      var hj = sq.pendHoje;
      janelaNx(ico('raio', 18) + ' Minha sequência', '<div class="res3" style="grid-template-columns:repeat(2,1fr);margin-bottom:14px"><div class="bk dest"><small>SEQUÊNCIA ATUAL</small><b>' + seqTxt(sq.atual) + '</b><span>dias úteis no ritmo</span></div><div class="bk"><small>MELHOR SEQUÊNCIA</small><b>' + seqTxt(sq.melhor) + '</b><span>neste mês e no anterior</span></div></div>'
        + (hj ? '<div class="eg27-msg">' + ico('alvo', 16) + '<span>Para ' + (sq.atual ? 'manter a sequência' : 'começar uma sequência') + ' hoje, faltam ' + faltaTxt(hj.falta) + '.</span></div>' : sq.dias.length && sq.dias[sq.dias.length - 1].hoje ? '<div class="eg27-msg ok">' + ico('ok', 16) + '<span>Hoje você já está no ritmo. A sequência está garantida por hoje.</span></div>' : '')
        + '<div style="margin-top:14px"><div style="font-size:12px;font-weight:800;letter-spacing:.06em;color:var(--muted);text-transform:uppercase;margin-bottom:8px">Últimos dias úteis</div>' + trilhaDias(sq.dias, 30) + '</div>'
        + '<p class="nota">Um dia conta quando, no fim dele, o que você fez no mês alcançou o que as suas metas pediam até aquele dia (a necessidade diária), em todas as metas que dá para contar por dia: vendas de planos, vagas, metas por produto, valor vendido e vendas do Recrutamento. Sábado e domingo não contam e não quebram. Lançamento conta depois de validado, pela data em que foi lançado.' + (sq.fora ? ' Algumas das suas metas ainda não chegam dia a dia e ficaram fora da conta.' : '') + '</p>',
        '<button class="btn" data-x>Fechar</button>');
    }

    /* ----- Meu painel: cartões no topo ----- */
    var _meu = window.NEX_TABS.meu || (typeof tMeu === 'function' ? tMeu : null);
    if (_meu) window.NEX_TABS.meu = function (el) {
      var r = _meu.apply(this, arguments);
      try { if (!donoVendo() && N.d && N.d.mes === hoje().slice(0, 7)) faixaMeu(el); } catch (e) { }
      return r;
    };
    async function faixaMeu(el) {
      var d0 = N.d, box = document.createElement('div'); box.className = 'eg27-strip'; box.id = 'eg27-strip';
      var old = el.querySelector('#eg27-strip'); if (old) old.remove();
      var hero = el.querySelector('.hero'); if (hero) hero.before(box); else el.prepend(box);
      box.innerHTML = '<div class="sk" style="height:86px"></div><div class="sk" style="height:86px"></div>';
      var me = NB.ch(alvoEmail());
      var r = await Promise.all([minhaSeq().catch(function () { return null; }), desafiosDoc(), muralDoc()]);
      if (N.d !== d0 || !document.body.contains(box)) return;
      var sq = r[0], dd = semErro(r[1], {}), mu = semErro(r[2], {}), html = '';
      if (sq && sq.temMetas) {
        var hj = sq.pendHoje;
        html += '<button type="button" class="eg27-sc fogo' + (sq.atual ? '' : ' zero') + '" data-eg="seq"><span class="ic">' + ico('raio') + '</span><span style="min-width:0"><small>Sequência no ritmo</small><b>' + (sq.atual ? seqTxt(sq.atual) : 'Comece hoje') + '</b><span class="s">'
          + (hj ? (sq.atual ? 'Para manter hoje: ' : 'Para começar: ') + faltaTxt(hj.falta) : 'Hoje você já está no ritmo.') + (sq.melhor > sq.atual ? ' · melhor: ' + sq.melhor : '') + '</span></span></button>';
      }
      var ab = (dd.lista || []).filter(function (d) { return participa(d, me) && sitDes(d) === 'ANDAMENTO'; }).sort(function (a, b) { return String(a.fim).localeCompare(String(b.fim)); })[0];
      if (ab) {
        var rr = await meuResultado(ab).catch(function () { return null; }); if (!document.body.contains(box)) return;
        html += '<button type="button" class="eg27-sc des" data-eg="des"><span class="ic">' + ico('alvo') + '</span><span style="min-width:0;flex:1"><small>Desafio da semana</small><b>' + e2(ab.titulo) + '</b><span class="s">' + (rr && !rr.semDados ? (rr.venceu ? 'Você venceu: ' + rs(ab.premio) + ', pago à parte' : nm(rr.feito) + ' de ' + nm(ab.alvo) + ' · até ' + diaSem(ab.fim)) : 'Até ' + diaSem(ab.fim) + ' · prêmio ' + rs(ab.premio)) + '</span>'
          + (rr && !rr.semDados ? '<span class="mini"><s style="width:' + rr.pct.toFixed(1) + '%;' + (rr.venceu ? 'background:#0E9F5B' : '') + '"></s></span>' : '') + '</span></button>';
      }
      var v = visto(), rec = (mu.recados || []).filter(function (x) { return String(x.em || '') > v; }).sort(function (a, b) { return String(b.em).localeCompare(String(a.em)); })[0];
      if (rec) html += '<button type="button" class="eg27-sc rec" data-eg="mur"><span class="ic">' + ico('mural') + '</span><span style="min-width:0"><small>Recado novo no mural</small><span class="s" style="color:var(--navy);font-size:13.5px">' + e2(String(rec.texto).slice(0, 110)) + (String(rec.texto).length > 110 ? '…' : '') + '</span></span></button>';
      if (!html) { box.remove(); return; }
      box.innerHTML = html;
      var b1 = box.querySelector('[data-eg="seq"]'); if (b1) b1.onclick = function () { detalheSeq(sq); };
      var b2 = box.querySelector('[data-eg="des"]'); if (b2) b2.onclick = function () { irAba('desafio'); };
      var b3 = box.querySelector('[data-eg="mur"]'); if (b3) b3.onclick = function () { irAba('mural'); };
    }

    /* ----- Mural ----- */
    var TIPO = { meta: ['meta', 'medalha', 'Meta batida'], desafio: ['desafio', 'trofeu', 'Desafio vencido'], aniv: ['aniv', 'festa', 'Tempo de equipe'] };
    function linhaRecado(x) { return '<div class="eg27-it ' + (x.fixo ? 'fix' : 'rec') + '"><span class="ic">' + ico(x.fixo ? 'pin' : 'mural', 18) + '</span><div class="t"><b>' + (x.fixo ? 'Recado fixado' : 'Recado da proprietária') + '</b><p>' + e2(x.texto) + '</p><div class="u">' + e2(quandoTxt(x.em)) + '</div></div></div>'; }
    function linhaAuto(x) { var t = TIPO[x.tipo] || TIPO.meta; return '<div class="eg27-it ' + t[0] + '"><span class="ic">' + ico(t[1], 18) + '</span><div class="t"><b>' + e2(t[2]) + '</b><p>' + e2(x.texto) + '</p><div class="u">' + e2(ddmm(x.dia)) + '</div></div></div>'; }
    var quandoTxt = function (iso) { if (!iso) return ''; var t = new Date(iso); return isNaN(t) ? '' : t.toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }); };
    window.NEX_TABS.mural = async function (el) {
      cabecalho('Mural da equipe', 'Recados da proprietária e as comemorações da equipe');
      el.innerHTML = barraTopo() + '<div class="sk" style="height:200px"></div>'; ligarTopo(el); delete A.c.mural;
      var m = await muralDoc(); if (N.tab !== 'mural' || !document.querySelector('#corpo')) return;
      if (m && m.erro) { el.innerHTML = barraTopo() + '<div class="card vazio">' + (perm(m.erro) ? 'O mural ainda não foi liberado. Avise a proprietária.' : 'Não foi possível carregar o mural agora. Toque em Atualizar.') + '</div>'; return ligarTopo(el); }
      var cfg = m.cfg || {}, lim = mais(hoje(), -30);
      var rec = (m.recados || []).slice().sort(function (a, b) { return (!!b.fixo - !!a.fixo) || String(b.em).localeCompare(String(a.em)); }).slice(0, 30);
      var auto = (m.auto || []).filter(function (x) { return !x.oculto && cfg[x.tipo] !== false && x.dia >= lim; }).sort(function (a, b) { return String(b.dia).localeCompare(String(a.dia)) || String(b.id).localeCompare(String(a.id)); }).slice(0, 40);
      el.innerHTML = barraTopo(donoVendo() ? '<a class="btn sm" href="nex-dono.html" style="text-decoration:none">' + ico('mais', 15) + 'Escrever recado no NEX dono</a>' : '')
        + '<section class="card" style="margin-bottom:16px"><h2>' + ico('mural', 18) + ' Recados</h2>' + (rec.length ? rec.map(linhaRecado).join('') : '<div class="vazio" style="padding:16px">Nenhum recado por enquanto.</div>') + '</section>'
        + '<section class="card"><h2>' + ico('festa', 18) + ' Comemorações</h2><p class="h">Meta batida, desafio vencido e tempo de equipe, dos últimos 30 dias.</p>' + (auto.length ? auto.map(linhaAuto).join('') : '<div class="vazio" style="padding:16px">Nenhuma comemoração nos últimos 30 dias. A próxima pode ser a sua.</div>') + '</section>'
        + (m.sincEm ? '<p class="nota">Comemorações atualizadas em ' + e2(quandoTxt(m.sincEm)) + '.</p>' : '');
      ligarTopo(el);
      var ult = (m.recados || []).reduce(function (s, x) { return String(x.em || '') > s ? String(x.em) : s; }, '');
      if (ult && !N.quem) { try { localStorage.setItem(vistoK(), ult); } catch (e) { } badgeMural(); }
    };

    /* ----- Ranking: o de treinamento embaixo do ranking de vendas ----- */
    var _rank = window.NEX_TABS.rank || (typeof tRank === 'function' ? tRank : null);
    if (_rank) window.NEX_TABS.rank = function (el) {
      var r = _rank.apply(this, arguments), d0 = N.d;
      Promise.resolve(r).then(async function () {
        var m = semErro(await muralDoc(), {}); if (N.d !== d0 || N.tab !== 'rank' || !document.body.contains(el)) return;
        var rk = m.rankTreino || []; if (!rk.length || !rk.some(function (x) { return x.ok || x.mods; })) return;
        var me = NB.ch(alvoEmail()), cores = ['#B54708', '#667085', '#9A6B3A'], tudo = donoVendo();
        var top3 = function (x) { return (x.ok || x.mods) && x.pos && x.pos <= 3; }, mostra = tudo ? rk : rk.filter(top3);
        var euL = rk.find(function (x) { return x.ch === me; });
        var lin = function (x) { return '<div class="eg27-rk' + (x.ch === me ? ' eu' : '') + '"><div class="p">' + (x.pos ? x.pos + 'º' : '—') + '</div>' + (top3(x) ? ico('medalha', 18).replace('<svg', '<svg style="color:' + cores[x.pos - 1] + ';flex:none"') : '<span style="width:18px"></span>') + '<div class="t"><b>' + (x.ch === me && !tudo ? 'Você' : e2(x.nome)) + '</b><div class="u">' + (x.ok ? 'Concluiu o treinamento' + (x.dia ? ' em ' + ddmm(x.dia) : '') : x.mods ? x.mods + ' módulo(s) concluído(s)' : x.fez ? 'Fez a prova e ainda não passou' : 'Ainda não fez o treinamento') + (x.pct != null && (tudo || x.ch === me) ? ' · ' + x.pct + '% de acertos' : '') + '</div></div></div>'; };
        var sec = document.createElement('section'); sec.className = 'card'; sec.style.marginTop = '16px';
        sec.innerHTML = '<h2>' + ico('capelo', 18) + ' Ranking de treinamento</h2><p class="h">Quem concluiu o treinamento da equipe primeiro. Reconhece quem se dedica a aprender, além das vendas.</p>'
          + mostra.map(lin).join('') + (!tudo && euL && !top3(euL) ? '<div style="border-top:1px dashed var(--line);margin-top:6px;padding-top:6px">' + lin(euL) + '</div>' : '')
          + (!tudo && !euL ? '<div class="eg27-msg mu">' + ico('info', 16) + '<span>Você ainda não aparece neste ranking.</span></div>' : '')
          + '<p class="nota">' + (tudo ? 'A equipe vê os três primeiros e a própria posição. ' : 'Você vê os três primeiros e a sua posição. ') + 'O treinamento fica na aba Treinamento.</p>';
        el.appendChild(sec);
      });
      return r;
    };

    // aviso do mural ao abrir o app (o número no menu)
    setTimeout(function () { try { if (N.d) badgeMural(); } catch (e) { } }, 2500);
  }

  /* =====================================================================
     NEX DONO (nex-dono.html)
     ===================================================================== */
  function dono() {
    SV.eg_alvo = I.alvo; SV.eg_mural = I.mural; SV.eg_capelo = I.capelo; SV.eg_raio = I.raio; SV.eg_trofeu = I.trofeu; SV.eg_festa = I.festa; SV.eg_pin = I.pin; SV.eg_rep = I.repetir; SV.eg_medalha = I.medalha; SV.eg_moeda = I.moeda; SV.eg_cal = I.cal; SV.eg_olho = I.olho; SV.eg_lixo = I.lixo;
    if (!MENU.some(function (g) { return g[0] === 'ENGAJAMENTO'; })) {
      var gi = MENU.findIndex(function (g) { return g[0] === 'METAS'; });
      MENU.splice(gi >= 0 ? gi + 1 : MENU.length, 0, ['ENGAJAMENTO', [['desafio', 'Desafio da semana', 'eg_alvo'], ['mural', 'Mural da equipe', 'eg_mural'], ['treinorank', 'Treino e constância', 'eg_capelo']]]);
    }
    var Q = { url: '', pn: {}, sincEm: 0, rodando: null, des: null, mural: null, seq: null, seqEm: 0 };
    var ativos = function () { return D.pessoas.filter(function (p) { return p.ativo !== false && (cadDe(p.email) || {}).situacao !== 'encerrado'; }); };
    // nome curto para a equipe: o primeiro nome; se outra pessoa ativa tem o mesmo, o primeiro e o segundo
    var curto = function (nome) { var w = String(nome || '').trim().split(/\s+/), p1 = low(w[0]); var rep = ativos().filter(function (p) { return low(primeiro(p.nome)) === p1; }).length > 1; return rep && w[1] ? w[0] + ' ' + w[1] : w[0] || ''; };

    async function conector() {
      if (Q.url) return Q.url; var u = '';
      try { var s = await FB.db.doc('plataforma/publico').get(); u = (s.exists && s.data().asaasUrl) || ''; } catch (e) { }
      if (!u) try { var s2 = await FB.db.doc('plataforma/asaas').get(); u = (s2.exists && s2.data().conector) || ''; } catch (e) { }
      Q.url = String(u || '').replace(/\/+$/, ''); return Q.url;
    }
    async function painel(mes, forcar) {
      var c = Q.pn[mes]; if (c && !forcar && Date.now() - c.t < 90e3) return c.v;
      var v = null;
      try { var u = await conector(); if (!u) throw new Error('sem conector'); var tk = await FB.auth.currentUser.getIdToken();
        var r = await fetch(u + '/api/nex/painel', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + tk }, body: JSON.stringify({ mes: mes }) });
        var j = await r.json().catch(function () { return {}; }); if (r.ok) v = j; } catch (e) { }
      Q.pn[mes] = { v: v, t: Date.now() }; return v;
    }
    // módulos do quiz aprovados por pessoa (nexTreinoMod/{chave}_{qid}, do thread do quiz)
    async function modsTreino() {
      var out = {}, ch = ativos().map(function (p) { return NB.ch(p.email); }).sort(function (a, b) { return b.length - a.length; });
      try { (await FB.db.collection('nexTreinoMod').get()).docs.forEach(function (x) { var y = x.data() || {}; if (y.status !== 'aprovado') return; var k = y.email ? NB.ch(y.email) : ch.find(function (c) { return x.id.indexOf(c + '_') === 0; }); if (k) out[k] = (out[k] || 0) + 1; }); } catch (e) { }
      return out;
    }
    var eqDe = function (d, email) { return ((d && d.equipe) || []).find(function (x) { return low(x.email) === low(email); }) || null; };
    async function lerDoc(id) { var s = await FB.db.collection('nexFechamentos').doc(id).get(); return s.exists ? s.data() : {}; }
    async function lerTudo() { var r = await Promise.all([lerDoc('desafios'), lerDoc('mural')]); Q.des = r[0] || {}; Q.mural = r[1] || {}; D.fech.desafios = Q.des; D.fech.mural = Q.mural; }
    var lancDe = function (email) { return D.lanc.filter(function (l) { return low(l.email) === low(email); }); };

    // resultado de uma pessoa num desafio (dono lê tudo)
    async function resPessoa(d, email) {
      var itens = null, regras = {};
      if (d.fonte === 'vendas' || d.fonte === 'vagas') {
        var ps = await Promise.all(mesesDes(d).map(function (m) { return painel(m); })), its = [], falta = false;
        ps.forEach(function (p) { var e = eqDe(p, email); if (!p || !e || !Array.isArray(e.itens)) { falta = true; return; } its = its.concat(e.itens); regras = p.regras || regras; });
        itens = falta ? null : its;
      }
      return resultadoDes(d, feitoDes(d, lancDe(email), itens, regras));
    }
    var quemDe = function (d) { return ativos().filter(function (p) { return participa(d, NB.ch(p.email)); }); };

    /* ---------- sincronizar: vencedores, repetição, comemorações e ranking de treinamento ---------- */
    async function sincronizar(forcar) {
      if (Q.rodando) return Q.rodando;
      if (!forcar) { var ult = 0; try { ult = +localStorage.getItem('nexd:eg27:sinc') || 0; } catch (e) { } if (Date.now() - ult < 10 * 60e3) return null; }
      Q.rodando = (async function () {
        try {
          await lerTudo(); var h = hoje(), agora = agoraISO(), lista = (Q.des.lista || []).slice(), novos = [], mudouDes = false;
          // 1. repetir toda semana: cria o da semana seguinte quando o anterior acabou
          var seg = segunda(h);
          lista.slice().forEach(function (d) {
            if (!d.repetir || d.cancelado || d.proximoId || d.fim >= h) return;
            var ini = segunda(d.inicio), off = Math.round((new Date(d.fim + 'T12:00:00Z') - new Date(ini + 'T12:00:00Z')) / 864e5), ni = mais(ini, 7);
            if (ni < seg) ni = seg;
            var nv = Object.assign({}, d, { id: idNovo(), inicio: ni, fim: mais(ni, off), ganhadores: {}, criadoEm: agora, origem: d.id, proximoId: '', automatico: true });
            delete nv.cancelado; delete nv.motivo;
            lista = lista.map(function (x) { return x.id === d.id ? Object.assign({}, x, { proximoId: nv.id }) : x; }); lista.push(nv); mudouDes = true;
          });
          // 2. vencedores dos desafios valendo e dos que acabaram nos últimos 7 dias
          for (var i = 0; i < lista.length; i++) {
            var d = lista[i]; if (d.cancelado || h < d.inicio || d.fim < mais(h, -7)) continue;
            var gs = Object.assign({}, d.ganhadores || {}), ps = quemDe(d);
            for (var j = 0; j < ps.length; j++) {
              var p = ps[j], k = NB.ch(p.email); if (gs[k]) continue;
              var r = await resPessoa(d, p.email);
              if (r.venceu) { gs[k] = { nome: curto(p.nome || p.email), dia: h > d.fim ? d.fim : h }; novos.push({ d: d, k: k, nome: gs[k].nome, dia: gs[k].dia }); }
            }
            if (JSON.stringify(gs) !== JSON.stringify(d.ganhadores || {})) { lista[i] = Object.assign({}, d, { ganhadores: gs }); mudouDes = true; }
          }
          lista = lista.filter(function (x) { return x.fim >= mais(h, -120) || ['ANDAMENTO', 'AGENDADO'].indexOf(sitDes(x)) >= 0; }).slice(-80);
          if (mudouDes) { await FB.db.doc('nexFechamentos/desafios').set({ lista: lista, atualizadoEm: agora }, { merge: true }); Q.des = Object.assign({}, Q.des, { lista: lista }); D.fech.desafios = Q.des; }
          // 3. comemorações
          var auto = (Q.mural.auto || []).slice(), tem = {}; auto.forEach(function (x) { tem[x.id] = 1; });
          var push = function (o) { if (tem[o.id]) return; tem[o.id] = 1; auto.push(o); };
          novos.forEach(function (n) { push({ id: 'des:' + n.d.id + ':' + n.k, tipo: 'desafio', dia: n.dia, texto: n.nome + ' venceu o desafio "' + n.d.titulo + '"' }); });
          // meta batida (mês atual): usa a mesma conta do Ranking ao vivo
          try {
            if (window.NEXD_RANK && D.mes === h.slice(0, 7)) {
              await NEXD_RANK.recarregarAoVivo(); var pd = await painel(h.slice(0, 7), true);
              if (pd) NEXD_RANK.linhasRanking(pd).l.forEach(function (x) { x.mt.forEach(function (m) { if (!m.bat) return; var slug = String(m.nome).toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 40);
                push({ id: 'meta:' + h.slice(0, 7) + ':' + NB.ch(x.p.email) + ':' + slug, tipo: 'meta', dia: h, texto: curto(x.p.nome || x.p.email) + ' bateu a meta de ' + m.nome + ' de ' + mesNome(h.slice(0, 7)).split(' ')[0] }); }); });
            }
          } catch (e) { }
          // tempo de equipe: 1, 3 e 6 meses e cada ano, comemorado na data ou até 7 dias depois
          ativos().forEach(function (p) {
            var c = cadDe(p.email) || {}, ini = c.inicio || c.inicioTeste || String(p.desde || '').slice(0, 10); if (!/^\d{4}-\d{2}-\d{2}$/.test(ini)) return;
            var marcos = [[1, '1 mês'], [3, '3 meses'], [6, '6 meses']]; for (var a = 1; a <= 30; a++) marcos.push([12 * a, a === 1 ? '1 ano' : a + ' anos']);
            marcos.forEach(function (mk) {
              var t = new Date(ini + 'T12:00:00Z'), dd = t.getUTCDate(); t.setUTCDate(1); t.setUTCMonth(t.getUTCMonth() + mk[0]); var ult = new Date(Date.UTC(t.getUTCFullYear(), t.getUTCMonth() + 1, 0)).getUTCDate(); t.setUTCDate(Math.min(dd, ult));
              var dia = t.toISOString().slice(0, 10); if (dia > h || dia < mais(h, -7)) return;
              push({ id: 'aniv:' + NB.ch(p.email) + ':' + mk[0], tipo: 'aniv', dia: dia, texto: curto(p.nome || p.email) + ' completa ' + mk[1] + ' na equipe NEXUM' });
            });
          });
          auto.sort(function (a, b) { return String(a.dia).localeCompare(String(b.dia)); }); auto = auto.slice(-150);
          // 4. ranking de treinamento
          var tre = {}, tri = null;
          try { (await FB.db.collection('nexTreino').get()).docs.forEach(function (x) { tre[x.id] = x.data(); }); } catch (e) { }
          try { var st = await FB.db.doc('nexTrilha/atual').get(); tri = st.exists ? st.data() : null; } catch (e) { }
          var rk = rankTreino(ativos(), tre, tri, await modsTreino()).map(function (x) { return { ch: x.ch, nome: curto(x.nome), ok: x.ok, pct: x.pct, dia: x.dia, fez: x.fez, pos: x.pos, mods: x.mods }; });
          var mu = { auto: auto, rankTreino: rk, sincEm: agora };
          await FB.db.doc('nexFechamentos/mural').set(mu, { merge: true }); Q.mural = Object.assign({}, Q.mural, mu); D.fech.mural = Q.mural;
          try { localStorage.setItem('nexd:eg27:sinc', String(Date.now())); } catch (e) { }
          return { novos: novos.length };
        } catch (e) { console.warn('NEX engajamento: não atualizou', e); Q.erro = e; return null; }
        finally { Q.rodando = null; }
      })();
      return Q.rodando;
    }
    // roda sozinho quando o NEX dono abre (e ao Atualizar), no máximo a cada 10 minutos
    var _carregar = carregar;
    carregar = async function () { var r = await _carregar.apply(this, arguments); setTimeout(function () { sincronizar(false).then(function (x) { if (x && ['desafio', 'mural', 'treinorank'].indexOf(D.view) >= 0) pintar(); }); }, 400); return r; };

    async function gravarDes(lista) { await FB.db.doc('nexFechamentos/desafios').set({ lista: lista, atualizadoEm: agoraISO() }, { merge: true }); Q.des = Object.assign({}, Q.des, { lista: lista }); D.fech.desafios = Q.des; }

    /* ---------- tela: Desafio da semana ---------- */
    VIEWS.desafio = async function (el) {
      cab('Desafio da semana', 'Uma meta curta com prêmio pequeno, de segunda a domingo, para a equipe ficar animada o mês inteiro. O prêmio é só calculado aqui: você paga à parte.');
      el.innerHTML = '<div class="sk"></div>';
      try { await lerTudo(); } catch (e) { el.innerHTML = '<div class="card vazio">' + (perm(e) ? 'Sem permissão para ler os desafios.' : 'Não foi possível carregar agora.') + '</div>'; return; }
      if (D.view !== 'desafio') return;
      var lista = (Q.des.lista || []).slice(), h = hoje();
      var atuais = lista.filter(function (d) { var s = sitDes(d); return s === 'ANDAMENTO' || s === 'AGENDADO'; }).sort(function (a, b) { return String(a.inicio).localeCompare(String(b.inicio)); });
      var passados = lista.filter(function (d) { var s = sitDes(d); return s === 'ENCERRADO' || s === 'CANCELADO'; }).sort(function (a, b) { return String(b.fim).localeCompare(String(a.fim)); }).slice(0, 10);
      var todos = atuais.concat(passados), res = {};
      await Promise.all(todos.map(async function (d) { if (sitDes(d) === 'AGENDADO' || d.cancelado) return; var ps = quemDe(d); res[d.id] = await Promise.all(ps.map(async function (p) { return { p: p, r: await resPessoa(d, p.email) }; })); }));
      if (D.view !== 'desafio') return;
      var aPagar = function (d) { if (d.cancelado) return 0; var l = res[d.id] || [], ws = d.ganhadores || {}; var n = l.filter(function (x) { return x.r.venceu || ws[NB.ch(x.p.email)]; }).length; return n * (+d.premio || 0); };
      var mesTot = todos.filter(function (d) { return d.fim.slice(0, 7) === D.mes; }).reduce(function (s, d) { return s + aPagar(d); }, 0);
      var venc = atuais.reduce(function (s, d) { return s + (res[d.id] || []).filter(function (x) { return x.r.venceu; }).length; }, 0);
      var kpi = function (i, cor, fundo, v, t) { return '<div class="kpi"><span class="ic" style="background:' + fundo + ';color:' + cor + '">' + ic(i) + '</span><div><b>' + v + '</b><span>' + t + '</span></div></div>'; };
      var tabela = function (d) {
        var l = (res[d.id] || []).slice().sort(function (a, b) { return (b.r.feito - a.r.feito) || String(a.p.nome).localeCompare(String(b.p.nome)); }), ws = d.ganhadores || {};
        if (!l.length) return '<div class="vazio" style="padding:14px">Ninguém ativo participa deste desafio.</div>';
        return '<div class="tw" style="margin-top:12px"><table class="eg27-rows"><thead><tr><th>Pessoa</th><th class="n">Feito</th><th class="n">Aguardando validação</th><th>Situação</th></tr></thead><tbody>'
          + l.map(function (x) { var w = ws[NB.ch(x.p.email)], venceu = x.r.venceu || !!w; return '<tr><td><b>' + e2(x.p.nome || x.p.email) + '</b></td><td class="n">' + (x.r.semDados ? '<span class="un">sem dados</span>' : nm(x.r.feito) + ' de ' + nm(d.alvo)) + '</td><td class="n">' + (x.r.pend ? x.r.pend : '<span class="un">0</span>') + '</td><td>' + (venceu ? '<span class="pill ok">Venceu' + (w && w.dia ? ' em ' + ddmm(w.dia) : '') + ' · ' + rs(d.premio) + '</span>' : sitDes(d) === 'ENCERRADO' ? '<span class="pill mu">Não venceu</span>' : '<span class="pill">Faltam ' + nm(x.r.falta) + '</span>') + '</td></tr>'; }).join('')
          + '</tbody></table></div>';
      };
      var card = function (d) {
        var s = sitDes(d), quem = (d.alvos || ['todos']).indexOf('todos') >= 0 ? 'toda a equipe' : (d.alvos || []).length + ' pessoa(s)';
        return '<section class="card" data-des="' + e2(d.id) + '"><div class="barra" style="margin-bottom:6px"><h2 style="margin:0">' + ic('eg_alvo') + e2(d.titulo) + ' ' + pillDes(d) + (d.repetir && !d.cancelado ? ' <span class="pill">' + ic('eg_rep', 12) + 'Toda semana</span>' : '') + '</h2><span class="sp"></span>'
          + (!d.cancelado && s !== 'ENCERRADO' ? '<button class="btn sec sm" data-drep="' + e2(d.id) + '">' + ic('eg_rep', 14) + (d.repetir ? 'Parar de repetir' : 'Repetir toda semana') + '</button><button class="btn bad sm" data-dcan="' + e2(d.id) + '">Cancelar</button>' : '<button class="btn sec sm" data-dnov="' + e2(d.id) + '">' + ic('mais', 14) + 'Usar de novo</button>') + '</div>'
          + '<p class="h">' + e2(d.fonte === 'prod' && d.produtoNome ? 'Lançamentos validados de ' + d.produtoNome : FONTES[d.fonte] || '') + ' · ' + e2(periodoTxt(d)) + ' · meta ' + nm(d.alvo) + ' · prêmio ' + rs(d.premio) + ' por pessoa · ' + quem + '</p>'
          + (d.cancelado ? '<div class="alerta in">' + ic('alerta') + '<span>Cancelado' + (d.motivo ? ': ' + e2(d.motivo) : '') + '.</span></div>' : s === 'AGENDADO' ? '<div class="alerta in">' + ic('eg_cal') + '<span>Começa ' + diaSem(d.inicio) + ', ' + ddmm(d.inicio) + '. A equipe já vê no NEX.</span></div>' : tabela(d) + '<div class="alerta ok" style="margin-top:10px">' + ic('eg_moeda') + '<span>' + (s === 'ENCERRADO' ? 'Prêmios deste desafio: ' : 'Prêmios até agora: ') + '<b>' + rs(aPagar(d)) + '</b>. Você paga à parte, junto com o acerto do mês.</span></div>')
          + '</section>';
      };
      el.innerHTML = '<div class="barra"><button class="btn" id="egNovo">' + ic('mais', 15) + 'Novo desafio</button><button class="btn sec sm" id="egSinc">' + ic('atu', 15) + 'Atualizar resultados</button><span class="sp"></span>' + (Q.mural && Q.mural.sincEm ? '<span class="un">Vencedores e mural atualizados em ' + e2(quando(Q.mural.sincEm)) + '</span>' : '') + '</div>'
        + '<div class="kpis">' + kpi('eg_alvo', '#1A5CFF', '#EEF3FF', atuais.filter(function (d) { return sitDes(d) === 'ANDAMENTO'; }).length, 'desafio(s) valendo agora') + kpi('eg_trofeu', '#067647', '#ECFDF3', venc, 'vencedor(es) nesta semana') + kpi('eg_moeda', '#B54708', '#FFF1DA', rs(mesTot), 'prêmios de desafio em ' + esc(mesNome(D.mes).split(' ')[0]) + ' (você paga à parte)') + kpi('eg_cal', '#6941C6', '#F4EBFF', atuais.filter(function (d) { return sitDes(d) === 'AGENDADO'; }).length, 'agendado(s)') + '</div>'
        + (atuais.length ? atuais.map(card).join('') : '<section class="card"><h2>' + ic('eg_alvo') + 'Nenhum desafio valendo</h2><p class="h">Crie um desafio curto, por exemplo "5 películas até sexta, ganhe R$ 30". Marque "Repetir toda semana" para ele voltar sozinho toda segunda.</p><button class="btn" id="egNovo2">' + ic('mais', 15) + 'Criar o desafio desta semana</button></section>')
        + (passados.length ? '<div class="eg27-h2">' + ico('cal', 15) + 'Últimas semanas</div>' + passados.map(card).join('') : '')
        + '<p class="eg27-nt">Conta o que entrou dentro do período: lançamento pela data em que a pessoa lançou, depois que você validar; venda de plano e vaga pela data da comissão. Quem bate a meta do desafio vence (todos que baterem ganham). Os vencedores aparecem no mural da equipe.</p>';
      var nv = function (base) { novoDesafio(base); };
      $('#egNovo', el).onclick = function () { nv(null); }; var n2 = $('#egNovo2', el); if (n2) n2.onclick = function () { nv(null); };
      $('#egSinc', el).onclick = async function () { var b = this; b.disabled = true; var x = await sincronizar(true); toast(x ? (x.novos ? x.novos + ' vencedor(es) novo(s) no mural.' : 'Resultados atualizados.') : 'Não foi possível atualizar agora.', !x); VIEWS.desafio(el); };
      $$('[data-dnov]', el).forEach(function (b) { b.onclick = function () { nv(lista.find(function (d) { return d.id === b.dataset.dnov; })); }; });
      $$('[data-drep]', el).forEach(function (b) { b.onclick = async function () { var id = b.dataset.drep; b.disabled = true; try { await lerTudo(); var l = (Q.des.lista || []).map(function (d) { return d.id === id ? Object.assign({}, d, { repetir: !d.repetir }) : d; }); await gravarDes(l); toast(l.find(function (d) { return d.id === id; }).repetir ? 'Este desafio volta sozinho toda semana.' : 'Este desafio não repete mais.'); VIEWS.desafio(el); } catch (e) { b.disabled = false; toast(erroTxt(e), true); } }; });
      $$('[data-dcan]', el).forEach(function (b) { b.onclick = function () { var id = b.dataset.dcan; janela('Cancelar desafio', '<label class="f w">Motivo (a equipe não vê o desafio cancelado)<input class="inp" id="egMot" maxlength="200"></label>', '<button class="btn sec" data-x>Voltar</button><button class="btn bad" data-ok>Cancelar desafio</button>', async function (m, fechar) {
        var mot = $('#egMot', m).value.trim(); if (mot.length < 3) throw new Error('Escreva o motivo.'); await lerTudo(); await gravarDes((Q.des.lista || []).map(function (d) { return d.id === id ? Object.assign({}, d, { cancelado: true, motivo: mot.slice(0, 200), repetir: false, canceladoEm: agoraISO() }) : d; })); fechar(); toast('Desafio cancelado.'); VIEWS.desafio(el); }); }; });
    };

    function novoDesafio(base) {
      var h = hoje(), seg0 = segunda(h), prods = (D.produtos || []).filter(function (p) { return p.ativo !== false; }), pes = ativos();
      var semanas = [[seg0, 'Esta semana (' + ddmm(seg0) + ' a ' + ddmm(mais(seg0, 6)) + ')'], [mais(seg0, 7), 'Próxima semana (' + ddmm(mais(seg0, 7)) + ' a ' + ddmm(mais(seg0, 13)) + ')']];
      var b = base || {}, fimWd = b.fim ? wd(b.fim) : 0, alvosB = b.alvos || ['todos'], todosB = alvosB.indexOf('todos') >= 0;
      janela(base ? 'Usar o desafio de novo' : 'Novo desafio da semana', '<div class="fg">'
        + '<label class="f w">Nome do desafio (a equipe vê)<input class="inp" id="dgT" maxlength="60" placeholder="Ex.: 5 películas até sexta" value="' + esc(b.titulo || '') + '"></label>'
        + '<label class="f w">O que conta<select class="inp" id="dgF">' + Object.keys(FONTES).map(function (k) { return '<option value="' + k + '"' + ((b.fonte || 'prod') === k ? ' selected' : '') + '>' + esc(FONTES[k]) + '</option>'; }).join('') + '</select></label>'
        + '<label class="f w" id="dgPw">Produto<select class="inp" id="dgP">' + (prods.length ? prods.map(function (p) { return '<option value="' + esc(p.id) + '"' + (b.produtoId === p.id ? ' selected' : '') + '>' + esc(p.nome) + '</option>'; }).join('') : '<option value="">Cadastre os produtos em Produtos</option>') + '</select></label>'
        + '<label class="f">Quantidade para vencer<input class="inp" id="dgA" type="number" min="1" step="1" inputmode="numeric" value="' + esc(b.alvo || '') + '" placeholder="Ex.: 5"></label>'
        + '<label class="f">Prêmio por pessoa (R$)<input class="inp" id="dgV" type="number" min="0" step="any" inputmode="decimal" value="' + esc(b.premio || '') + '" placeholder="Ex.: 30"></label>'
        + '<label class="f">Semana<select class="inp" id="dgS">' + semanas.map(function (s, i) { return '<option value="' + s[0] + '"' + (base && i === 1 ? ' selected' : '') + '>' + esc(s[1]) + '</option>'; }).join('') + '</select></label>'
        + '<label class="f">Termina<select class="inp" id="dgE">' + [[5, 'na sexta'], [6, 'no sábado'], [0, 'no domingo'], [4, 'na quinta'], [3, 'na quarta']].map(function (x) { return '<option value="' + x[0] + '"' + (fimWd === x[0] ? ' selected' : '') + '>' + x[1] + '</option>'; }).join('') + '</select></label>'
        + '<div class="f w">Quem participa<div class="eg27-sel" id="dgQ"><label class="' + (todosB ? 'on' : '') + '"><input type="checkbox" value="todos"' + (todosB ? ' checked' : '') + '>Toda a equipe</label>' + pes.map(function (p) { var k = NB.ch(p.email), on = !todosB && alvosB.indexOf(k) >= 0; return '<label class="' + (on ? 'on' : '') + '"><input type="checkbox" value="' + esc(k) + '"' + (on ? ' checked' : '') + '>' + esc(p.nome || p.email) + '</label>'; }).join('') + '</div></div>'
        + '<label class="f w" style="flex-direction:row;align-items:center;gap:8px;color:var(--navy);font-weight:500"><input type="checkbox" id="dgR"' + (b.repetir ? ' checked' : '') + ' style="width:18px;height:18px">Repetir toda semana (volta sozinho na segunda seguinte, com as mesmas regras)</label>'
        + '<div class="eg27-ex" id="dgX"></div></div>',
        '<button class="btn sec" data-x>Voltar</button><button class="btn" data-ok>' + (base ? 'Criar desafio' : 'Lançar desafio') + '</button>', async function (m, fechar) {
          var t = $('#dgT', m).value.trim(), f = $('#dgF', m).value, a = Math.round(+$('#dgA', m).value || 0), v = +$('#dgV', m).value || 0, ini = $('#dgS', m).value, ew = +$('#dgE', m).value;
          var fim = mais(ini, ew === 0 ? 6 : ew - 1), pr = prods.find(function (p) { return p.id === $('#dgP', m).value; });
          var al = $$('#dgQ input:checked', m).map(function (i) { return i.value; }); if (al.indexOf('todos') >= 0) al = ['todos'];
          if (t.length < 3) throw new Error('Dê um nome para o desafio.'); if (!(a > 0)) throw new Error('Informe a quantidade para vencer.'); if (!(v > 0)) throw new Error('Informe o prêmio.');
          if (f === 'prod' && !pr) throw new Error('Escolha o produto.'); if (!al.length) throw new Error('Escolha quem participa.'); if (fim < h) throw new Error('Esse dia já passou nesta semana. Escolha outro dia ou a próxima semana.');
          var nv = { id: idNovo(), titulo: t.slice(0, 60), fonte: f, produtoId: f === 'prod' ? pr.id : '', produtoNome: f === 'prod' ? String(pr.nome).slice(0, 60) : '', alvo: a, premio: Math.round(v * 100) / 100, inicio: ini, fim: fim, alvos: al.slice(0, 50), repetir: $('#dgR', m).checked, cancelado: false, ganhadores: {}, criadoEm: agoraISO(), por: low(FB.auth.currentUser.email) };
          await lerTudo(); await gravarDes((Q.des.lista || []).concat([nv]).slice(-80));
          fechar(); toast('Desafio lançado. A equipe já vê no NEX.'); D.view = 'desafio'; pintar();
        }, function (m) {
          var ex = function () {
            var f = $('#dgF', m).value; $('#dgPw', m).style.display = f === 'prod' ? '' : 'none';
            var a = +$('#dgA', m).value || 0, v = +$('#dgV', m).value || 0, ini = $('#dgS', m).value, ew = +$('#dgE', m).value, fim = mais(ini, ew === 0 ? 6 : ew - 1), pr = prods.find(function (p) { return p.id === $('#dgP', m).value; });
            var oq = f === 'prod' ? (pr ? pr.nome : 'do produto') : f === 'lanc' ? 'lançamentos' : f === 'vendas' ? 'vendas de planos' : 'vagas preenchidas';
            $('#dgX', m).textContent = (a && v ? 'A equipe vai ver: ' + a + ' ' + oq + ' de ' + diaSem(ini) + ' ' + ddmm(ini) + ' até ' + diaSem(fim) + ' ' + ddmm(fim) + ', ganhe ' + rs(v) + '. Todos que baterem ganham.' : 'Preencha a quantidade e o prêmio para ver como fica.') + (fim < h ? ' Atenção: esse dia já passou nesta semana.' : '');
          };
          ['#dgF', '#dgP', '#dgS', '#dgE'].forEach(function (k) { $(k, m).onchange = ex; }); ['#dgA', '#dgV'].forEach(function (k) { $(k, m).oninput = ex; });
          $$('#dgQ input', m).forEach(function (i) { i.onchange = function () { if (i.value === 'todos' && i.checked) $$('#dgQ input', m).forEach(function (o) { if (o !== i) o.checked = false; }); else if (i.checked) $('#dgQ input[value="todos"]', m).checked = false; $$('#dgQ label', m).forEach(function (l) { l.classList.toggle('on', l.querySelector('input').checked); }); }; });
          ex();
        }, true);
    }

    /* ---------- tela: Mural da equipe ---------- */
    VIEWS.mural = async function (el) {
      cab('Mural da equipe', 'Recados seus para a equipe e as comemorações automáticas. A equipe vê na aba Mural da equipe do NEX.');
      el.innerHTML = '<div class="sk"></div>';
      try { await lerTudo(); } catch (e) { el.innerHTML = '<div class="card vazio">' + (perm(e) ? 'Sem permissão para ler o mural.' : 'Não foi possível carregar agora.') + '</div>'; return; }
      if (D.view !== 'mural') return;
      var m = Q.mural || {}, cfg = Object.assign({ meta: true, desafio: true, aniv: true }, m.cfg || {});
      var rec = (m.recados || []).slice().sort(function (a, b) { return (!!b.fixo - !!a.fixo) || String(b.em).localeCompare(String(a.em)); });
      var auto = (m.auto || []).slice().sort(function (a, b) { return String(b.dia).localeCompare(String(a.dia)); }).slice(0, 40);
      var TP = { meta: ['meta', 'eg_medalha', 'Meta batida'], desafio: ['desafio', 'eg_trofeu', 'Desafio vencido'], aniv: ['aniv', 'eg_festa', 'Tempo de equipe'] };
      el.innerHTML = '<section class="card"><h2>' + ic('eg_mural') + 'Novo recado</h2><p class="h">Aparece no topo do mural e no Meu painel de cada pessoa até ela ler.</p><textarea class="inp" id="mrT" maxlength="500" rows="3" placeholder="Ex.: Amanhã a reunião começa às 9h. Parabéns pela semana, equipe!"></textarea>'
        + '<div class="barra" style="margin:10px 0 0"><label style="display:flex;gap:8px;align-items:center;font-size:13.5px"><input type="checkbox" id="mrF" style="width:18px;height:18px">Fixar no topo</label><span class="sp"></span><span class="un" id="mrN">0 de 500</span><button class="btn" id="mrE">' + ic('ok', 15) + 'Publicar recado</button></div></section>'
        + '<section class="card"><h2>' + ic('eg_pin') + 'Recados publicados</h2>' + (rec.length ? rec.map(function (x) { return '<div class="eg27-it ' + (x.fixo ? 'fix' : 'rec') + '"><span class="ic">' + ico(x.fixo ? 'pin' : 'mural', 18) + '</span><div class="t"><p>' + e2(x.texto) + '</p><div class="u">' + e2(quando(x.em)) + (x.fixo ? ' · fixado' : '') + '</div></div><div style="display:flex;gap:6px;flex-wrap:wrap"><button class="btn sec sm" data-mfx="' + e2(x.id) + '">' + (x.fixo ? 'Soltar' : 'Fixar') + '</button><button class="btn bad sm" data-mrx="' + e2(x.id) + '" aria-label="Tirar este recado">' + ic('eg_lixo', 14) + 'Tirar</button></div></div>'; }).join('') : '<div class="vazio" style="padding:16px">Nenhum recado ainda.</div>') + '</section>'
        + '<section class="card"><div class="barra" style="margin-bottom:4px"><h2 style="margin:0">' + ic('eg_festa') + 'Comemorações automáticas</h2><span class="sp"></span><button class="btn sec sm" id="mrS">' + ic('atu', 15) + 'Atualizar agora</button></div>'
        + '<p class="h">O NEX dono confere sozinho quando você abre (no máximo a cada 10 minutos): meta batida no mês, desafio vencido e 1, 3 e 6 meses e cada ano de equipe (pela data de início na ficha).' + (m.sincEm ? ' Última conferência: ' + e2(quando(m.sincEm)) + '.' : '') + '</p>'
        + '<div class="eg27-sel" style="margin-bottom:10px">' + Object.keys(TP).map(function (k) { return '<label class="' + (cfg[k] ? 'on' : '') + '"><input type="checkbox" data-mcf="' + k + '"' + (cfg[k] ? ' checked' : '') + '>' + TP[k][2] + '</label>'; }).join('') + '</div>'
        + (auto.length ? auto.map(function (x) { var t = TP[x.tipo] || TP.meta; return '<div class="eg27-it ' + t[0] + (x.oculto || !cfg[x.tipo] ? ' oc' : '') + '"><span class="ic">' + ic(t[1]) + '</span><div class="t"><b>' + t[2] + '</b><p>' + e2(x.texto) + '</p><div class="u">' + e2(dataBR(x.dia)) + (x.oculto ? ' · escondida da equipe' : '') + '</div></div><button class="btn sec sm" data-mok="' + e2(x.id) + '">' + (x.oculto ? 'Mostrar' : 'Esconder') + '</button></div>'; }).join('') : '<div class="vazio" style="padding:16px">Nenhuma comemoração ainda. Elas aparecem quando alguém bate uma meta, vence um desafio ou completa tempo de equipe.</div>') + '</section>';
      var t = $('#mrT', el); t.oninput = function () { $('#mrN', el).textContent = t.value.length + ' de 500'; };
      var salvarMural = async function (fn) { await lerTudo(); var mm = fn(Object.assign({}, Q.mural)); mm.atualizadoEm = agoraISO(); await FB.db.doc('nexFechamentos/mural').set(mm, { merge: true }); Q.mural = Object.assign({}, Q.mural, mm); D.fech.mural = Q.mural; };
      $('#mrE', el).onclick = async function () { var b = this, tx = t.value.trim(); if (tx.length < 3) return toast('Escreva o recado.', true); b.disabled = true;
        try { await salvarMural(function (mm) { return { recados: (mm.recados || []).concat([{ id: idNovo(), texto: tx.slice(0, 500), fixo: $('#mrF', el).checked, em: agoraISO() }]).slice(-60) }; }); toast('Recado publicado. A equipe já vê no NEX.'); VIEWS.mural(el); } catch (e) { b.disabled = false; toast(erroTxt(e), true); } };
      $$('[data-mfx]', el).forEach(function (b) { b.onclick = async function () { b.disabled = true; try { await salvarMural(function (mm) { return { recados: (mm.recados || []).map(function (x) { return x.id === b.dataset.mfx ? Object.assign({}, x, { fixo: !x.fixo }) : x; }) }; }); VIEWS.mural(el); } catch (e) { b.disabled = false; toast(erroTxt(e), true); } }; });
      $$('[data-mrx]', el).forEach(function (b) { b.onclick = async function () { if (!(await confirma('Tirar este recado do mural? A equipe deixa de ver.'))) return; try { await salvarMural(function (mm) { return { recados: (mm.recados || []).filter(function (x) { return x.id !== b.dataset.mrx; }) }; }); toast('Recado tirado.'); VIEWS.mural(el); } catch (e) { toast(erroTxt(e), true); } }; });
      $$('[data-mok]', el).forEach(function (b) { b.onclick = async function () { b.disabled = true; try { await salvarMural(function (mm) { return { auto: (mm.auto || []).map(function (x) { return x.id === b.dataset.mok ? Object.assign({}, x, { oculto: !x.oculto }) : x; }) }; }); VIEWS.mural(el); } catch (e) { b.disabled = false; toast(erroTxt(e), true); } }; });
      $$('[data-mcf]', el).forEach(function (i) { i.onchange = async function () { try { var c2 = Object.assign({}, cfg); c2[i.dataset.mcf] = i.checked; await salvarMural(function () { return { cfg: c2 }; }); toast(i.checked ? 'A equipe volta a ver estas comemorações.' : 'A equipe deixa de ver estas comemorações.'); VIEWS.mural(el); } catch (e) { toast(erroTxt(e), true); } }; });
      $('#mrS', el).onclick = async function () { var b = this; b.disabled = true; var x = await sincronizar(true); toast(x ? 'Comemorações atualizadas.' : 'Não foi possível atualizar agora.', !x); VIEWS.mural(el); };
    };

    /* ---------- tela: Treino e constância ---------- */
    async function seqEquipe(forcar) {
      if (Q.seq && !forcar && Date.now() - Q.seqEm < 90e3 && Q.seqMes === hoje().slice(0, 7)) return Q.seq;
      var mes = hoje().slice(0, 7), ma = mesAnt(mes), pd = await painel(mes), out = {};
      if (!pd) return null;
      var metasMes = async function (m) { try { var s = await FB.db.collection('nexMetas').where('mes', '==', m).get(); var o = {}; s.docs.forEach(function (x) { var y = x.data(); o[low(y.email)] = y.itens || []; }); return o; } catch (e) { return {}; } };
      var mm = await metasMes(mes), pa = null, mma = null;
      for (var i = 0, ps = ativos(); i < ps.length; i++) {
        var p = ps[i], e = eqDe(pd, p.email), base = (pd.metas && pd.metas[NB.ch(p.email)]) || {}, lanc = lancDe(p.email);
        var cur = seqMes(mes, base, mm[low(p.email)] || [], e && Array.isArray(e.itens) ? e.itens : null, lanc, pd.regras), ant = null;
        if (contar(cur.lista).todos) {
          if (pa === null) { pa = (await painel(ma)) || false; mma = await metasMes(ma); }
          if (pa) { var ea = eqDe(pa, p.email); ant = seqMes(ma, (pa.metas && pa.metas[NB.ch(p.email)]) || {}, mma[low(p.email)] || [], ea && Array.isArray(ea.itens) ? ea.itens : null, lanc, pa.regras); if (!ant.temMetas) ant = null; }
        }
        out[low(p.email)] = sequencia(cur, ant);
      }
      Q.seq = out; Q.seqEm = Date.now(); Q.seqMes = mes; return out;
    }
    VIEWS.treinorank = async function (el) {
      cab('Treino e constância', 'Quem concluiu o treinamento primeiro e quantos dias úteis seguidos cada pessoa está no ritmo das metas. Reconhece também quem não está no topo das vendas.');
      el.innerHTML = '<div class="sk"></div>';
      var tre = {}, tri = null, erroT = null;
      try { (await FB.db.collection('nexTreino').get()).docs.forEach(function (x) { tre[x.id] = x.data(); }); } catch (e) { erroT = e; }
      try { var st = await FB.db.doc('nexTrilha/atual').get(); tri = st.exists ? st.data() : null; } catch (e) { }
      var sq = await seqEquipe(false).catch(function () { return null; }), mods = await modsTreino();
      if (D.view !== 'treinorank') return;
      var rk = rankTreino(ativos(), tre, tri, mods), cores = ['#B54708', '#667085', '#9A6B3A'];
      var nOk = rk.filter(function (x) { return x.ok; }).length;
      var seqs = ativos().map(function (p) { return { p: p, s: sq && sq[low(p.email)] }; }).sort(function (a, b) { return ((b.s && b.s.atual) || 0) - ((a.s && a.s.atual) || 0) || ((b.s && b.s.melhor) || 0) - ((a.s && a.s.melhor) || 0) || String(a.p.nome).localeCompare(String(b.p.nome)); });
      el.innerHTML = '<div class="kpis"><div class="kpi"><span class="ic" style="background:#EEF3FF;color:#1A5CFF">' + ic('eg_capelo') + '</span><div><b>' + nOk + ' de ' + rk.length + '</b><span>concluíram o treinamento</span></div></div>'
        + '<div class="kpi"><span class="ic" style="background:#FFF1DA;color:#B54708">' + ic('eg_raio') + '</span><div><b>' + (seqs[0] && seqs[0].s ? seqTxt(seqs[0].s.atual) : '—') + '</b><span>maior sequência agora' + (seqs[0] && seqs[0].s && seqs[0].s.atual ? ' · ' + esc(curto(seqs[0].p.nome)) : '') + '</span></div></div></div>'
        + '<section class="card"><h2>' + ic('eg_capelo') + 'Ranking de treinamento</h2><p class="h">Por ordem de conclusão da trilha (prova aprovada) e de módulos concluídos no quiz. Quem ainda não passou fica pelo % de acertos. A equipe vê os três primeiros e a própria posição, na aba Ranking do NEX.</p>'
        + (erroT ? '<div class="alerta wa">' + ic('alerta') + '<span>' + (perm(erroT) ? 'O treinamento ainda não tem permissão no banco (precisa das regras da v14).' : 'Não foi possível ler o treinamento agora.') + '</span></div>' : '')
        + (!tri ? '<div class="alerta in">' + ic('alerta') + '<span>Ainda não existe trilha de treinamento. Monte em Treinamento.</span></div>' : '')
        + (rk.length ? '<div class="tw"><table><thead><tr><th>Posição</th><th>Pessoa</th><th>Situação</th><th class="n">Módulos</th><th class="n">Acertos</th><th class="n">Tentativas</th></tr></thead><tbody>' + rk.map(function (x) { return '<tr><td><b>' + (x.pos ? x.pos + 'º' : '—') + '</b></td><td>' + (x.ok && x.pos <= 3 ? ic('eg_medalha', 15, cores[x.pos - 1]) + ' ' : '') + '<b>' + e2(x.nome) + '</b></td><td>' + (x.ok ? '<span class="pill ok">Concluiu' + (x.dia ? ' em ' + ddmm(x.dia) : '') + '</span>' + (x.velha ? ' <span class="pill wa">versão anterior da trilha</span>' : '') : x.fez ? '<span class="pill wa">Fez a prova, não passou</span>' : '<span class="pill mu">Não começou</span>') + '</td><td class="n">' + (x.mods || '—') + '</td><td class="n">' + (x.pct != null ? x.pct + '%' : '—') + '</td><td class="n">' + (x.tent || '—') + '</td></tr>'; }).join('') + '</tbody></table></div>' : '<div class="vazio">Ninguém ativo na equipe.</div>')
        + '</section>'
        + '<section class="card"><h2>' + ic('eg_raio') + 'Sequência no ritmo</h2><p class="h">Dias úteis seguidos em que a pessoa ficou no ritmo de todas as metas que dá para contar por dia (vendas de planos, vagas, metas por produto, valor vendido e vendas do Recrutamento). Hoje ainda fora do ritmo não quebra. Cada pessoa vê a própria no Meu painel do NEX.</p>'
        + (!sq ? '<div class="alerta wa">' + ic('alerta') + '<span>Não consegui ler o conector agora. Toque em Atualizar.</span></div>'
          : '<div class="tw"><table><thead><tr><th>Pessoa</th><th class="n">Sequência agora</th><th class="n">Melhor</th><th>Últimos dias úteis</th><th>Hoje</th></tr></thead><tbody>' + seqs.map(function (x) { var s = x.s; if (!s || !s.temMetas) return '<tr><td><b>' + e2(x.p.nome || x.p.email) + '</b></td><td colspan="4"><span class="un">Sem meta que dá para contar por dia neste mês.</span></td></tr>';
            return '<tr><td><b>' + e2(x.p.nome || x.p.email) + '</b></td><td class="n"><b>' + s.atual + '</b></td><td class="n">' + s.melhor + '</td><td>' + trilhaDias(s.dias, 15) + '</td><td>' + (s.pendHoje ? '<span class="un">Faltam ' + faltaTxt(s.pendHoje.falta) + '</span>' : s.dias.length && s.dias[s.dias.length - 1].hoje ? '<span class="pill ok">No ritmo</span>' : '<span class="un">—</span>') + '</td></tr>'; }).join('') + '</tbody></table></div>')
        + '</section>';
    };
    // "Quanto vou pagar este mês" (nex-evolucao-27dez.js): soma os prêmios de desafio de cada pessoa
    // atual = desafios que ela já venceu no mês; previsto = mais os que ela alcança no ritmo de hoje até o fim do desafio
    window.NEX_PREV_EXTRA = window.NEX_PREV_EXTRA || [];
    window.NEX_PREV_EXTRA.push(function (o) {
      var lista = ((D.fech && D.fech.desafios) || {}).lista || [], k = NB.ch(o.email), h = hoje(), out = [];
      lista.forEach(function (d) {
        if (d.cancelado || d.fim.slice(0, 7) !== o.mes || !participa(d, k) || h < d.inicio) return;
        var r = resultadoDes(d, feitoDes(d, o.lanc || lancDe(o.email), o.d && Array.isArray(o.d.itens) ? o.d.itens : null, o.d && o.d.regras)), venceu = r.venceu || !!(d.ganhadores || {})[k], prev = venceu;
        if (!venceu && h <= d.fim && r.feito > 0) { var dias = function (a, b) { return Math.round((new Date(b + 'T12:00:00Z') - new Date(a + 'T12:00:00Z')) / 864e5) + 1; }; prev = r.feito / dias(d.inicio, h) * dias(d.inicio, d.fim) >= (+d.alvo || 0); }
        out.push({ grupo: 'desafio', desc: d.titulo, atual: venceu ? +d.premio || 0 : 0, previsto: prev ? +d.premio || 0 : 0 });
      });
      return out;
    });
    window.NEXD_ENG27 = { sincronizar: sincronizar, rankTreino: rankTreino, seqEquipe: seqEquipe };
    // para a Reunião da equipe (thread do feedback/reunião): desafios valendo ou agendados nesta semana
    window.NEXD_DESAFIO = { daSemana: async function () {
      await lerTudo(); var h = hoje(), seg = segunda(h), dom = mais(seg, 6);
      var l = (Q.des.lista || []).filter(function (d) { return !d.cancelado && d.fim >= seg && d.inicio <= dom; });
      return Promise.all(l.map(async function (d) {
        var ps = quemDe(d), pr = sitDes(d) === 'AGENDADO' ? [] : await Promise.all(ps.map(async function (p) { var r = await resPessoa(d, p.email); return { email: p.email, nome: p.nome || p.email, feito: r.feito, alvo: +d.alvo || 0, pend: r.pend, semDados: !!r.semDados }; }));
        var ws = d.ganhadores || {}, venc = ps.filter(function (p) { return ws[NB.ch(p.email)] || pr.some(function (x) { return x.email === p.email && x.feito >= x.alvo && x.alvo > 0; }); }).map(function (p) { return p.email; });
        return { id: d.id, titulo: d.titulo, texto: (d.fonte === 'prod' && d.produtoNome ? 'Lançamentos validados de ' + d.produtoNome : FONTES[d.fonte] || '') + ', meta ' + nm(d.alvo) + ', de ' + diaSem(d.inicio) + ' ' + ddmm(d.inicio) + ' a ' + diaSem(d.fim) + ' ' + ddmm(d.fim), premio: +d.premio || 0, ini: d.inicio, fim: d.fim, situacao: sitDes(d), vencedores: venc, progresso: pr };
      }));
    } };
  }

  window.NEX_ENG27 = { feitoDes: feitoDes, resultadoDes: resultadoDes, metasSeq: metasSeq, eventos: eventos, diaADia: diaADia, contar: contar, sequencia: sequencia, seqMes: seqMes, rankTreino: rankTreino, segunda: segunda };
})();
