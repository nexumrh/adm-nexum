/* NEX - novidades da lista 2 (14/12):
   extrato do mês em PDF com ciência, avisos de venda nova e de meta batida,
   simulador "quanto falta" e contestação de comissão (vai para Pedidos da equipe, no Painel). */
(function () {
  'use strict';
  if (typeof pintarMeu !== 'function') return;
  var q = function (s, el) { return (el || document).querySelector(s); };
  var qa = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  var ICO = {
    doc: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/></svg>',
    ok: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>',
    duvida: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.7M12 17h.01"/></svg>',
    sino: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 8a6 6 0 1 1 12 0c0 7 3 8 3 8H3s3-1 3-8M10.3 21a1.9 1.9 0 0 0 3.4 0"/></svg>',
    alvo: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/></svg>',
    x: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>'
  };
  var css = document.createElement('style');
  css.textContent = [
    '.nx2-acoes{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 12px}.nx2-acoes .btn{display:inline-flex;gap:6px;align-items:center}',
    '.nx2-av{display:flex;gap:10px;align-items:flex-start;background:#E9FBF2;border:1px solid #B5EBCF;color:#0B5F38;border-radius:14px;padding:12px 14px;margin-bottom:14px;font-size:14px}',
    '.nx2-av ul{margin:4px 0 0;padding-left:18px}.nx2-av .sp{flex:1}.nx2-av button{all:unset;cursor:pointer;color:inherit;padding:2px}',
    '.nx2-sim .lin{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin:8px 0}.nx2-sim .inp{width:auto;min-width:0}',
    '.nx2-sim .res{background:#F3F7FF;border-radius:12px;padding:12px;font-size:14px;margin-top:8px}',
    '.nx2-fal{list-style:none;margin:0;padding:0}.nx2-fal li{display:flex;gap:8px;align-items:center;padding:6px 0;border-top:1px solid var(--line);font-size:14px}.nx2-fal li:first-child{border-top:0}',
    '.nx2-ov{position:fixed;inset:0;background:rgba(10,23,51,.45);display:grid;place-items:center;z-index:60;padding:14px}',
    '.nx2-md{background:#fff;border-radius:18px;max-width:520px;width:100%;max-height:90vh;overflow:auto;padding:18px}.nx2-md h2{margin:0 0 10px;font-size:18px}',
    '.nx2-md label{display:block;font-size:13px;color:var(--muted);margin:10px 0 4px}.nx2-md textarea.inp{min-height:96px;resize:vertical}',
    '.nx2-md .pe{display:flex;gap:8px;justify-content:flex-end;margin-top:14px}',
    '.nx2-ct li{padding:8px 0;border-top:1px solid var(--line);font-size:13.5px;list-style:none}.nx2-ct{margin:0;padding:0}'
  ].join('\n');
  document.head.appendChild(css);

  var eu = function () { try { return FB.auth.currentUser; } catch (e) { return null; } };
  var chave = function (k) { var u = eu(); return 'nex2:' + k + ':' + (u ? u.uid : '') + ':' + (N.d ? N.d.mes : ''); };
  var ler = function (k, pad) { try { var v = localStorage.getItem(chave(k)); return v ? JSON.parse(v) : pad; } catch (e) { return pad; } };
  var gravar = function (k, v) { try { localStorage.setItem(chave(k), JSON.stringify(v)); } catch (e) { } };
  var itemKey = function (x) { return [x.tipo, String(x.data || '').slice(0, 10), x.oque, x.cliente, x.candidato || '', x.valor].join('|'); };
  var mesFechado = function (d) { return !(d.passou < d.diasMes); };
  var proprio = function () { return N.d && !N.quem && N.view !== 'eq'; };

  async function sha(txt) {
    try { var b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(txt)); return Array.prototype.map.call(new Uint8Array(b), function (x) { return x.toString(16).padStart(2, '0'); }).join(''); }
    catch (e) { return ''; }
  }
  function conteudo(d) {
    var r = d.resumo || {};
    return JSON.stringify({ mes: d.mes, quem: (d.eu || {}).email || (d.eu || {}).nome, itens: (d.itens || []).map(function (x) { return [itemKey(x), x.status]; }), comissao: r.comissao, bonus: r.bonus, total: r.total });
  }
  function janela(titulo, corpo, botoes, monta) {
    var ov = document.createElement('div'); ov.className = 'nx2-ov';
    ov.innerHTML = '<div class="nx2-md" role="dialog" aria-modal="true" aria-label="' + esc(titulo) + '"><h2>' + esc(titulo) + '</h2>' + corpo + '<div class="pe">' + botoes + '</div></div>';
    var fechar = function () { ov.remove(); document.removeEventListener('keydown', tecla); };
    var tecla = function (e) { if (e.key === 'Escape') fechar(); };
    ov.addEventListener('click', function (e) { if (e.target === ov || (e.target.closest && e.target.closest('[data-fechar]'))) fechar(); });
    document.addEventListener('keydown', tecla);
    document.body.appendChild(ov);
    if (monta) monta(ov.firstElementChild, fechar);
    var f = ov.querySelector('select,textarea,input,button'); if (f) f.focus();
    return fechar;
  }

  // ---------- extrato em PDF ----------
  function situacao(d, x) {
    var r = d.resumo || {};
    if (r.pago && x.status === 'aprovada') return 'paga';
    if (r.travada && x.status !== 'estornada') return 'aguardando a meta';
    return ({ aprovada: 'aprovada', garantia: 'em garantia', estornada: 'estornada', paga: 'paga' })[x.status] || 'aprovada';
  }
  async function extrato(d) {
    var r = d.resumo || {}, m = r.meta || {}, h = await sha(conteudo(d)), ci = ler('ciencia', null);
    var linhas = (d.itens || []).map(function (x) {
      return '<tr><td>' + esc(dt(x.data)) + '</td><td>' + esc(x.oque) + (x.pct ? '<br><small>' + esc(x.pct) + '% de ' + esc(brl(x.base)) + '</small>' : x.candidato ? '<br><small>' + esc(x.candidato) + '</small>' : '') + '</td><td>' + esc(x.cliente) + '</td><td class="n">' + esc(brl(x.valor)) + '</td><td>' + esc(situacao(d, x)) + (x.status === 'garantia' && x.garantiaAte ? ' até ' + esc(dt(x.garantiaAte)) : '') + '</td></tr>';
    }).join('') || '<tr><td colspan="5" style="text-align:center;color:#5B6B8C">Nenhuma comissão neste mês.</td></tr>';
    var meta = function (nome, v, alvo, bat) { return '<tr><td>' + nome + '</td><td class="n">' + esc(v) + '</td><td class="n">' + (+alvo ? esc(alvo) : 'sem meta') + '</td><td>' + (+alvo ? (bat ? 'batida' : 'não batida') : '') + '</td></tr>'; };
    var bat = r.bat || {};
    var cienteOk = ci && ci.hash === h;
    var html = '<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>Extrato de comissão ' + esc(mesNome(d.mes)) + '</title><style>' +
      '@page{size:A4;margin:14mm}body{font-family:Arial,Helvetica,sans-serif;color:#0A1733;font-size:12px;margin:24px}h1{font-size:18px;margin:0}h2{font-size:13px;margin:18px 0 6px;color:#1A5CFF;text-transform:uppercase;letter-spacing:.04em}' +
      '.cab{display:flex;justify-content:space-between;gap:12px;border-bottom:3px solid #0A1733;padding-bottom:10px}table{width:100%;border-collapse:collapse}th,td{border:1px solid #D5DBEA;padding:5px 7px;text-align:left;vertical-align:top}th{background:#EEF3FB}td.n,th.n{text-align:right}small{color:#5B6B8C}' +
      '.tot{display:flex;gap:10px;margin-top:10px}.tot div{flex:1;border:1px solid #D5DBEA;border-radius:8px;padding:8px}.tot b{display:block;font-size:16px}.ci{margin-top:22px;border:1.5px solid ' + (cienteOk ? '#0E9F5B' : '#D5DBEA') + ';border-radius:8px;padding:10px}' +
      '.rod{margin-top:18px;font-size:10px;color:#5B6B8C;word-break:break-all}@media print{body{margin:0}}</style></head><body>' +
      '<div class="cab"><div><h1>Extrato de comissão</h1><div>' + esc(mesNome(d.mes)) + (mesFechado(d) ? ' · mês fechado' : ' · mês em andamento (parcial)') + '</div></div><div style="text-align:right"><b>NEXUM</b><br>Equipe NEXUM · NEX</div></div>' +
      '<h2>Pessoa</h2><table><tr><th style="width:30%">Nome</th><td>' + esc((d.eu || {}).nome) + '</td></tr><tr><th>Função</th><td>' + esc(PAPEL[(d.eu || {}).papel] || 'Equipe NEXUM') + '</td></tr></table>' +
      '<h2>Comissões</h2><table><thead><tr><th>Data</th><th>O quê</th><th>Cliente</th><th class="n">Comissão</th><th>Situação</th></tr></thead><tbody>' + linhas + '</tbody></table>' +
      '<h2>Metas</h2><table><thead><tr><th>Meta</th><th class="n">Feito</th><th class="n">Meta</th><th>Situação</th></tr></thead><tbody>' + meta('Vendas de planos', r.vendas, m.vendas, bat.vendas) + meta('Vagas preenchidas', r.vagas, m.vagas, bat.vagas) + meta('Atendimentos', r.atend, m.atend, bat.atend) + '</tbody></table>' +
      '<div class="tot"><div>Comissão<b>' + esc(brl(r.comissao)) + '</b></div><div>Bônus de meta<b>' + esc(brl(r.bonus)) + '</b></div><div>Total<b>' + esc(brl(r.total != null ? r.total : (+r.comissao || 0) + (+r.bonus || 0))) + '</b></div></div>' +
      '<p>' + (r.pago ? 'Pago em ' + esc(new Date(r.pago.em).toLocaleDateString('pt-BR')) + ': ' + esc(brl(r.pago.valor)) + '.' : r.travada ? 'A comissão libera quando todas as metas do mês forem batidas.' : 'Ainda não pago.') + ' Só conta pagamento de cliente confirmado; a proprietária aprova e marca como paga.</p>' +
      '<div class="ci">' + (cienteOk ? '<b>Ciência registrada</b><br>' + esc((d.eu || {}).nome) + ' deu ciência deste extrato pelo NEX em ' + esc(new Date(ci.em).toLocaleString('pt-BR')) + '.' : '<b>Ciência</b><br>' + (ci ? 'O extrato mudou depois da ciência dada em ' + esc(new Date(ci.em).toLocaleString('pt-BR')) + '. Dê ciência de novo pelo NEX.' : 'Para dar ciência, use o botão "Dar ciência" no NEX.')) + '</div>' +
      '<div class="rod">Código de conferência (SHA-256): ' + esc(h || 'indisponível neste navegador') + '<br>Emitido em ' + esc(new Date().toLocaleString('pt-BR')) + '. Valores conforme o NEX nesta data.</div>' +
      '<script>window.onload=function(){setTimeout(function(){window.print()},350)}<\/script></body></html>';
    try {
      var u = URL.createObjectURL(new Blob([html], { type: 'text/html;charset=utf-8' })), a = document.createElement('a');
      a.href = u; a.target = '_blank'; a.rel = 'noopener'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 180000);
    } catch (e) { toast('Não foi possível abrir o extrato. Permita pop-ups.', true); }
  }

  // ---------- ciência ----------
  async function darCiencia(d) {
    var h = await sha(conteudo(d)), r = d.resumo || {}, u = eu();
    if (!h || !u) return toast('Este navegador não consegue gerar o código do extrato. Use o Chrome ou o Safari atualizados.', true);
    janela('Dar ciência do extrato', '<p style="margin:0">Você confirma que viu o extrato de comissão de <b>' + esc(mesNome(d.mes)) + '</b>, com total de <b>' + esc(brl(r.total)) + '</b>? A ciência fica registrada com a data e a hora. Se algum valor estiver errado, use "Contestar um valor" em vez de dar ciência.</p>',
      '<button class="btn sec" data-fechar>Cancelar</button><button class="btn" id="nx2-ci-ok">' + ICO.ok + ' Dar ciência</button>', function (m, fechar) {
        q('#nx2-ci-ok', m).onclick = async function () {
          var b = this; b.disabled = true; var em = new Date().toISOString();
          try {
            await FB.db.collection('logEquipe').add({ uid: u.uid, email: (u.email || '').toLowerCase(), nome: (d.eu || {}).nome || '', papel: (d.eu || {}).papel || '', acao: 'nex-ciencia', mes: d.mes, total: +r.total || 0, hash: h, em: em,
              txt: ('Ciência do extrato de comissão de ' + mesNome(d.mes) + ': ' + brl(r.total) + ' (código ' + h.slice(0, 12) + ')').slice(0, 300) });
            gravar('ciencia', { em: em, hash: h }); fechar(); toast('Ciência registrada.'); pintarMeu();
          } catch (e) { b.disabled = false; toast(e && e.code === 'permission-denied' ? 'Não foi possível registrar a ciência com este login. Avise a proprietária.' : 'Não foi possível registrar agora. Tente de novo.', true); }
        };
      });
  }

  // ---------- contestação ----------
  function contestar(d) {
    var its = d.itens || [];
    janela('Contestar um valor', '<p class="h" style="margin:0">A contestação vai para a proprietária, em Pedidos da equipe, no Painel. A resposta aparece aqui no NEX.</p>' +
      '<label for="nx2-ct-i">Sobre o quê</label><select class="inp" id="nx2-ct-i"><option value="">Algo que não apareceu no extrato</option>' + its.map(function (x, i) { return '<option value="' + i + '">' + esc(dt(x.data) + ' · ' + x.oque + ' · ' + x.cliente + ' · ' + brl(x.valor)) + '</option>'; }).join('') + '</select>' +
      '<label for="nx2-ct-t">O que está errado</label><textarea class="inp" id="nx2-ct-t" maxlength="800" placeholder="Ex.: a venda da empresa tal foi paga no dia 10 e não entrou."></textarea>',
      '<button class="btn sec" data-fechar>Cancelar</button><button class="btn" id="nx2-ct-ok">Enviar contestação</button>', function (m, fechar) {
        q('#nx2-ct-ok', m).onclick = async function () {
          var t = q('#nx2-ct-t', m).value.trim(), i = q('#nx2-ct-i', m).value, x = i === '' ? null : its[+i], u = eu();
          if (t.length < 10) return toast('Conte em poucas palavras o que está errado.', true);
          var b = this; b.disabled = true;
          var sobre = x ? (dt(x.data) + ' · ' + x.oque + ' · ' + x.cliente + ' · ' + brl(x.valor)) : 'Algo que não apareceu no extrato';
          try {
            await FB.db.collection('pedidosEquipe').add({ acao: 'comissao', empresa: 'NEX · ' + mesNome(d.mes), mes: d.mes, sobre: sobre.slice(0, 200), motivo: (sobre + '\n' + t).slice(0, 1000), urgente: false,
              porUid: u.uid, por: (u.email || '').toLowerCase(), nome: (d.eu || {}).nome || '', papel: (d.eu || {}).papel || '', em: new Date().toISOString(), status: 'pendente' });
            fechar(); toast('Contestação enviada para a proprietária.'); contestacoes(true);
          } catch (e) { b.disabled = false; toast(e && e.code === 'permission-denied' ? 'Não foi possível enviar com este login. Fale com a proprietária pelo WhatsApp.' : 'Não foi possível enviar agora. Tente de novo.', true); }
        };
      });
  }
  var CT = { lista: null, carregando: false };
  async function contestacoes(forcar) {
    var u = eu(); if (!u || (CT.carregando) || (CT.lista && !forcar)) return CT.lista;
    CT.carregando = true;
    try { var s = await FB.db.collection('pedidosEquipe').where('porUid', '==', u.uid).get(); CT.lista = s.docs.map(function (x) { var o = x.data(); o.id = x.id; return o; }).filter(function (o) { return o.acao === 'comissao'; }).sort(function (a, b) { return String(b.em).localeCompare(String(a.em)); }); }
    catch (e) { CT.lista = []; }
    CT.carregando = false;
    if (proprio() && q('#nx2-ct-box')) desenharContest();
    return CT.lista;
  }
  function desenharContest() {
    var box = q('#nx2-ct-box'); if (!box) return;
    var l = (CT.lista || []).slice(0, 6);
    var ST = { pendente: ['wa', 'aguardando a proprietária'], feito: ['ok', 'resolvida'], recusado: ['bd', 'não aceita'] };
    box.innerHTML = l.length ? '<h3 style="font-size:14px;margin:14px 0 4px">Minhas contestações</h3><ul class="nx2-ct">' + l.map(function (x) {
      var s = ST[x.status] || ST.pendente;
      return '<li><div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><b style="flex:1;min-width:160px">' + esc(x.sobre || x.empresa) + '</b><span class="tag ' + s[0] + '">' + s[1] + '</span></div><div style="color:var(--muted);font-size:12.5px">' + esc(x.empresa) + ' · ' + esc(new Date(x.em).toLocaleDateString('pt-BR')) + (x.resposta ? ' · Resposta: ' + esc(x.resposta) : '') + '</div></li>';
    }).join('') + '</ul>' : '';
  }

  // ---------- avisos de venda nova e meta batida ----------
  var AVS = {};
  function avisos(d) {
    var ck = chave('av');
    if (ck in AVS) return AVS[ck];
    return (AVS[ck] = avisos0(d));
  }
  function avisos0(d) {
    var r = d.resumo || {}, bat = r.bat || {}, agora = { itens: (d.itens || []).map(itemKey), bat: { vendas: !!bat.vendas, vagas: !!bat.vagas, atend: !!bat.atend } };
    var antes = ler('visto', null); gravar('visto', agora);
    if (!antes) return '';
    var novos = (d.itens || []).filter(function (x) { return antes.itens.indexOf(itemKey(x)) < 0; });
    var NOMES = { vendas: 'vendas de planos', vagas: 'vagas preenchidas', atend: 'atendimento' };
    var metas = Object.keys(NOMES).filter(function (k) { return agora.bat[k] && !(antes.bat || {})[k]; });
    if (!novos.length && !metas.length) return '';
    var li = novos.slice(0, 5).map(function (x) { return '<li>' + (x.tipo === 'vaga' ? 'Vaga preenchida' : 'Venda nova') + ': ' + esc(x.oque) + ' · ' + esc(x.cliente) + ' · comissão de ' + esc(brl(x.valor)) + '</li>'; }).join('') +
      (novos.length > 5 ? '<li>e mais ' + (novos.length - 5) + '</li>' : '') +
      metas.map(function (k) { return '<li><b>Você bateu a meta de ' + NOMES[k] + '!</b></li>'; }).join('');
    return '<div class="nx2-av" id="nx2-av" role="status">' + ICO.sino + '<div class="sp"><b>Novidades desde a sua última visita</b><ul>' + li + '</ul></div><button type="button" aria-label="Fechar" id="nx2-av-x">' + ICO.x + '</button></div>';
  }

  // ---------- simulador "quanto falta" ----------
  function simulador(d) {
    var r = d.resumo || {}, m = r.meta || {}, g = d.regras || {}, bat = r.bat || {};
    var falta = [];
    if (+m.vendas && !bat.vendas) falta.push('<li>' + ICO.alvo + '<span>Faltam <b>' + Math.max(0, +m.vendas - (+r.vendas || 0)) + '</b> venda(s) de plano para a meta de vendas.</span></li>');
    if (+m.vagas && !bat.vagas) falta.push('<li>' + ICO.alvo + '<span>Faltam <b>' + Math.max(0, +m.vagas - (+r.vagas || 0)) + '</b> vaga(s) preenchida(s) para a meta de vagas.</span></li>');
    if (+m.atend && !bat.atend) falta.push('<li>' + ICO.alvo + '<span>Faltam <b>' + Math.max(0, +m.atend - (+r.atend || 0)) + '</b> atendimento(s) para a meta de atendimento' + (+m.nota ? ', com nota de pelo menos ' + String(m.nota).replace('.', ',') : '') + '.</span></li>');
    var bases = (d.itens || []).filter(function (x) { return x.tipo === 'venda' && +x.base > 0; }).map(function (x) { return +x.base; });
    var media = bases.length ? Math.round(bases.reduce(function (a, b) { return a + b; }, 0) / bases.length) : '';
    return '<section class="card nx2-sim" id="nx2-sim" style="margin-bottom:16px"><h2 style="display:flex;gap:8px;align-items:center">' + ICO.alvo + ' Quanto falta</h2>' +
      (falta.length ? '<ul class="nx2-fal">' + falta.join('') + '</ul>' : '<p class="h" style="margin:0">' + (r.nMetas ? 'Todas as metas do mês estão batidas.' : 'Sem meta neste mês.') + '</p>') +
      '<h3 style="font-size:14px;margin:14px 0 2px">Simule o resto do mês</h3><p class="h" style="margin:0">Uma conta aproximada com as regras de hoje. O valor oficial é o do NEX quando o cliente paga.</p>' +
      '<div class="lin"><label for="nx2-sv">Mais vendas de plano</label><input class="inp" id="nx2-sv" type="number" min="0" max="99" value="1" style="width:80px"><label for="nx2-sm">mensalidade média (R$)</label><input class="inp" id="nx2-sm" type="number" min="0" step="1" value="' + esc(media) + '" style="width:110px"></div>' +
      '<div class="lin"><label for="nx2-sg">Mais vagas preenchidas</label><input class="inp" id="nx2-sg" type="number" min="0" max="99" value="0" style="width:80px"></div>' +
      '<div class="res" id="nx2-sr" aria-live="polite"></div></section>';
  }
  function calcular(d, el) {
    var r = d.resumo || {}, m = r.meta || {}, g = d.regras || {}, bat = r.bat || {};
    var nv = Math.max(0, +q('#nx2-sv', el).value || 0), mens = Math.max(0, +q('#nx2-sm', el).value || 0), ng = Math.max(0, +q('#nx2-sg', el).value || 0);
    var comVenda = nv * mens * (+g.pct1 || 0) / 100, comVaga = ng * (+g.vaga || 0);
    var novasMetas = 0;
    if (+m.vendas && !bat.vendas && (+r.vendas || 0) + nv >= +m.vendas) novasMetas++;
    if (+m.vagas && !bat.vagas && (+r.vagas || 0) + ng >= +m.vagas) novasMetas++;
    var bonus = novasMetas * (+g.bonus || 0);
    var todas = r.nMetas ? (+r.nBat || 0) + novasMetas >= r.nMetas : true;
    var extra = comVenda + comVaga + bonus;
    var base = r.total != null ? +r.total : (+r.comissao || 0) + (+r.bonus || 0);
    var txt = 'Com isso, a comissão sobe cerca de <b>' + brl(comVenda + comVaga) + '</b>' + (novasMetas ? ' e você bate mais ' + novasMetas + ' meta(s): <b>+ ' + brl(bonus) + '</b> de bônus' : '') + '.<br>Total estimado do mês: <b>' + brl(base + extra) + '</b>.';
    if (g.exigirMeta && r.nMetas && !todas) txt += '<br>A comissão só é liberada batendo todas as metas do mês, e com essa conta ainda falta meta.';
    else if (g.exigirMeta && r.travada && todas) txt += '<br>Batendo todas as metas, a comissão que estava esperando a meta é liberada.';
    if (+g.pctRec && +g.meses && nv && mens) txt += '<br>Nos ' + g.meses + ' meses seguintes, cada venda ainda rende ' + g.pctRec + '% da mensalidade.';
    q('#nx2-sr', el).innerHTML = txt;
  }

  // ---------- aviso no aparelho (com o NEX aberto; ligado pela proprietária) ----------
  var AV = { on: null, timer: null };
  async function avisosLigados() {
    if (AV.on !== null) return AV.on;
    try { var s = await FB.db.doc('plataforma/publico').get(); AV.on = !!(s.exists && s.data().nexAvisos === true); } catch (e) { AV.on = false; }
    return AV.on;
  }
  function podeNotificar() { return 'Notification' in window && Notification.permission === 'granted'; }
  async function vigiar() {
    if (AV.timer || !(await avisosLigados()) || !podeNotificar()) return;
    var antes = null;
    AV.timer = setInterval(async function () {
      if (!N.d || N.quem || document.visibilityState === 'visible') return;
      try {
        var d = await api('/api/nex/painel', { mes: N.d.mes }), k = (d.itens || []).map(itemKey), bat = (d.resumo || {}).bat || {};
        if (antes) {
          var novos = (d.itens || []).filter(function (x) { return antes.k.indexOf(itemKey(x)) < 0; });
          var metas = ['vendas', 'vagas', 'atend'].filter(function (x) { return bat[x] && !antes.bat[x]; });
          var msg = novos.length ? (novos.length === 1 ? (novos[0].tipo === 'vaga' ? 'Vaga preenchida: ' : 'Venda nova: ') + novos[0].cliente + ', comissão de ' + brl(novos[0].valor) : novos.length + ' comissões novas no seu mês') : '';
          if (metas.length) msg = (msg ? msg + '. ' : '') + 'Você bateu a meta do mês!';
          if (msg) { var reg = await navigator.serviceWorker.getRegistration(); if (reg) reg.showNotification('NEX', { body: msg, icon: 'nex-192.png', tag: 'nex-novidade' }); }
        }
        antes = { k: k, bat: { vendas: !!bat.vendas, vagas: !!bat.vagas, atend: !!bat.atend } };
      } catch (e) { }
    }, 5 * 60 * 1000);
  }

  // ---------- encaixe nas telas do NEX ----------
  var _pm = pintarMeu;
  pintarMeu = function () {
    var res = _pm.apply(this, arguments);
    try {
      var d = N.d, el = q('#corpo'); if (!d || !el || !d.resumo) return res;
      var euMesmo = !N.quem;
      if (euMesmo && q('#s-metas', el)) { var av = avisos(d); if (av) { el.insertAdjacentHTML('afterbegin', av); q('#nx2-av-x').onclick = function () { var x = q('#nx2-av'); if (x) x.remove(); AVS[chave('av')] = ''; }; } }
      var metas = q('#s-metas', el); if (metas) { metas.insertAdjacentHTML('afterend', simulador(d)); var sim = q('#nx2-sim', el); qa('input', sim).forEach(function (i) { i.oninput = function () { calcular(d, sim); }; }); calcular(d, sim); }
      var com = q('#s-com', el);
      if (com && euMesmo) {
        var ci = ler('ciencia', null), h0 = null;
        var acoes = document.createElement('div'); acoes.className = 'nx2-acoes';
        acoes.innerHTML = '<button class="btn sec sm" id="nx2-pdf">' + ICO.doc + ' Extrato do mês (PDF)</button>' +
          '<button class="btn sec sm" id="nx2-ci"' + (mesFechado(d) || (d.resumo || {}).pago ? '' : ' disabled title="A ciência fica disponível quando o mês fecha"') + '>' + ICO.ok + ' Dar ciência</button>' +
          '<button class="btn sec sm" id="nx2-ct">' + ICO.duvida + ' Contestar um valor</button><span id="nx2-ci-st" style="font-size:12.5px;color:var(--muted);align-self:center"></span>';
        var h = q('.h', com); (h || com.firstElementChild).after(acoes);
        q('#nx2-pdf', acoes).onclick = function () { extrato(d); };
        q('#nx2-ci', acoes).onclick = function () { darCiencia(d); };
        q('#nx2-ct', acoes).onclick = function () { contestar(d); };
        sha(conteudo(d)).then(function (hh) { h0 = hh; var st = q('#nx2-ci-st'); if (!st || !ci) return; st.textContent = ci.hash === hh ? 'Ciência dada em ' + new Date(ci.em).toLocaleDateString('pt-BR') : 'O extrato mudou depois da sua ciência'; });
        var box = document.createElement('div'); box.id = 'nx2-ct-box'; com.appendChild(box);
        if (CT.lista) desenharContest(); contestacoes(false);
        // aviso no aparelho: só quando a proprietária ligar
        avisosLigados().then(function (on) {
          if (!on || !('Notification' in window) || !q('#s-regras')) return;
          if (Notification.permission === 'granted') return vigiar();
          if (Notification.permission === 'denied' || q('#nx2-not')) return;
          q('#s-regras').insertAdjacentHTML('beforeend', '<div class="pr" id="nx2-not">' + ICO.sino + '<span style="flex:1">Receba um aviso no celular quando entrar venda nova ou você bater a meta (com o NEX aberto ou em segundo plano).</span><button class="btn sm" id="nx2-not-b">Avisar neste aparelho</button></div>');
          q('#nx2-not-b').onclick = async function () { try { var p = await Notification.requestPermission(); if (p === 'granted') { toast('Pronto. Os avisos chegam neste aparelho.'); var x = q('#nx2-not'); if (x) x.remove(); vigiar(); } else toast('O aparelho não permitiu os avisos.', true); } catch (e) { toast('Este aparelho não aceita avisos.', true); } };
        });
      }
    } catch (e) { console.warn('[NEX] novidades', e); }
    return res;
  };

  // proprietária: na tela Equipe, quem já deu ciência do extrato do mês
  if (typeof pintarEquipe === 'function') {
    var _pe = pintarEquipe;
    pintarEquipe = function () {
      var res = _pe.apply(this, arguments);
      try {
        var d = N.d, el = q('#corpo'); if (!d || !el) return res;
        FB.db.collection('logEquipe').where('acao', '==', 'nex-ciencia').get().then(function (s) {
          var porEmail = {};
          s.docs.forEach(function (x) { var o = x.data(); if (o.mes === d.mes && o.email && (!porEmail[o.email] || o.em > porEmail[o.email].em)) porEmail[o.email] = o; });
          qa('[data-ver]', el).forEach(function (b) {
            var o = porEmail[String(b.dataset.ver).toLowerCase()]; if (!o || b.parentElement.querySelector('.nx2-ci')) return;
            b.parentElement.insertAdjacentHTML('beforeend', '<div class="nx2-ci" style="font-size:12px;color:var(--ok);margin-top:2px">Ciência do extrato em ' + esc(new Date(o.em).toLocaleDateString('pt-BR')) + ' (' + esc(brl(o.total)) + ')</div>');
          });
        }).catch(function () { });
      } catch (e) { console.warn('[NEX] ciência', e); }
      return res;
    };
  }
})();
