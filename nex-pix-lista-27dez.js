/* =====================================================================
   NEX dono (27/12/2026): pagar todos de uma vez (lista de PIX)
   - Fechamento do mês > "Pagar a equipe por PIX": monta a lista com o nome, o CPF, a chave PIX (e o tipo da chave)
     e o valor de cada pessoa. O valor é o líquido do recibo do mês, quando já existe, ou o total do extrato.
     Dá para tirar alguém da lista e corrigir um valor antes. Sai como planilha (CSV), texto para copiar ou impressão.
   - O NEX não faz pagamento nenhum: você paga no banco. Depois, "Marcar como pagos" registra o pagamento de quem
     está marcado (nexPagos, a mesma coleção do botão Marcar como pago), e a pessoa vê no extrato que o PIX foi registrado.
   - A chave PIX e o CPF só aparecem aqui, no NEX dono (a ficha nexCadastros só a proprietária e a própria pessoa leem).
   Precisa do nex-extrato-22dez.js (NEXEXT.dono). Nada para colar.
   Para voltar como era: tirar a linha <script src="nex-pix-lista-27dez.js"> do nex-dono.html.
   ===================================================================== */
(function () {
  'use strict';
  if (window.__nexPix27) return; window.__nexPix27 = true;
  if (typeof VIEWS === 'undefined' || typeof MENU === 'undefined' || typeof D === 'undefined') return;
  var NB = window.NEXB; if (!NB) return;

  var e2 = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var r2 = function (v) { return Math.round((+v || 0) * 100) / 100; };
  var dig = function (s) { return String(s || '').replace(/\D/g, ''); };
  function cpfOk(c) { c = dig(c); if (c.length !== 11 || /^(\d)\1+$/.test(c)) return false; for (var t = 9; t < 11; t++) { var s = 0; for (var i = 0; i < t; i++) s += +c[i] * (t + 1 - i); if (((s * 10) % 11) % 10 !== +c[t]) return false; } return true; }
  // tipo da chave PIX pelo formato
  function tipoChave(k) {
    var s = String(k || '').trim(), d = dig(s); if (!s) return '';
    if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s)) return 'E-mail';
    if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(s)) return 'Chave aleatória';
    if (/^\+/.test(s) || /\(\d{2}\)/.test(s)) return 'Telefone';
    if (d.length === 14 && /^[\d./-]+$/.test(s)) return 'CNPJ';
    if (d.length === 11 && /^[\d.-]+$/.test(s) && cpfOk(d)) return 'CPF';
    if ((d.length === 10 || d.length === 11 || d.length === 13) && /^[\d\s()+-]+$/.test(s)) return 'Telefone';
    return 'Confira a chave';
  }
  var dataCurta = function (d) { if (!d) return ''; var t = d.toDate ? d.toDate() : new Date(d); return isNaN(t) ? '' : t.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }); };
  var fechadoMes = function () { return !!(D.fech[D.mes] && D.fech[D.mes].fechado); };
  var css = document.createElement('style');
  css.textContent = '.px27 td{vertical-align:middle}.px27 .ch{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:12.5px;overflow-wrap:anywhere}.px27 input[type=number]{width:120px;text-align:right}' +
    '.px27-tot{display:flex;justify-content:space-between;align-items:baseline;gap:10px;flex-wrap:wrap;padding:12px 14px;border-radius:12px;background:#EEF3FF;margin-top:12px}.px27-tot span{font-size:13px;font-weight:600;color:#1E3A8A}.px27-tot b{font-size:20px}' +
    '.px27 tr.fora td{opacity:.55}.px27-cp{all:unset;cursor:pointer;color:var(--azul);font-size:12px;font-weight:600;margin-left:6px}';
  document.head.appendChild(css);
  SV.pix27 = '<path d="M12 3l9 9-9 9-9-9z"/><path d="M8.5 12h7"/>';

  /* ---------- lista ---------- */
  async function montar() {
    var X = window.NEXEXT && NEXEXT.dono; if (!X) throw new Error('O extrato do NEX não carregou. Recarregue a página.');
    var ativos = D.pessoas.filter(function (p) { return p.ativo !== false || D.lanc.some(function (l) { return l.email === p.email && l.mes === D.mes; }); });
    var linhas = await Promise.all(ativos.map(async function (p) {
      var c = cadDe(p.email) || {}, ext = await X.extratoDe(p.email), rc = X.reciboDe(p.email), pg = D.pagos[NB.ch(p.email)] || null;
      var valor = rc ? r2(rc.liquido) : r2(ext.total), chave = String(c.pix || '').trim();
      return { email: p.email, nome: c.nome || p.nome || p.email, matricula: p.matricula || '', cpf: c.cpf || '', chave: chave, tipo: tipoChave(chave), valor: valor, origem: rc ? (rc.status === 'assinado' ? 'Recibo assinado (líquido)' : 'Recibo enviado (líquido)') : 'Total do extrato', erroConector: ext.erroConector || '', pago: pg, marcado: !!chave && valor > 0 && !pg };
    }));
    return linhas.filter(function (l) { return l.valor > 0 || l.pago; }).sort(function (a, b) { return String(a.nome).localeCompare(String(b.nome)); });
  }
  var real = function (v) { return (+v || 0).toFixed(2).replace('.', ','); };
  function csv(ls) {
    var c = function (v) { v = String(v == null ? '' : v); return /[;"\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
    var lin = [['Nome', 'CPF', 'Tipo da chave', 'Chave PIX', 'Valor', 'Descrição'].join(';')].concat(ls.map(function (l) { return [l.nome, l.cpf, l.tipo, l.chave, real(l.valor), 'NEX ' + mesNome(D.mes)].map(c).join(';'); }));
    var u = URL.createObjectURL(new Blob(['\ufeff' + lin.join('\r\n')], { type: 'text/csv;charset=utf-8' })), a = document.createElement('a'); a.href = u; a.download = 'pix-equipe-nex-' + D.mes + '.csv'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 60000);
  }
  function texto(ls) { return 'PIX da equipe NEX, ' + mesNome(D.mes) + '\n\n' + ls.map(function (l, i) { return (i + 1) + '. ' + l.nome + '\n   Chave (' + l.tipo + '): ' + l.chave + '\n   Valor: ' + brl(l.valor); }).join('\n\n') + '\n\nTotal: ' + brl(ls.reduce(function (s, l) { return s + l.valor; }, 0)) + ' (' + ls.length + ' pessoa(s))'; }
  function imprimir(ls) {
    var tot = ls.reduce(function (s, l) { return s + l.valor; }, 0);
    var html = '<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>PIX da equipe ' + e2(mesNome(D.mes)) + '</title><style>@page{size:A4;margin:14mm}body{font-family:Arial,Helvetica,sans-serif;color:#0A1733;font-size:12px;margin:24px}h1{font-size:18px;margin:0 0 4px}table{width:100%;border-collapse:collapse;margin-top:12px}td,th{border:1px solid #D5DBEA;padding:6px 8px;text-align:left}th{background:#EEF3FB}.n{text-align:right;white-space:nowrap}.m{font-family:monospace;word-break:break-all}.tot{margin-top:12px;font-size:15px;text-align:right}.ck{width:22px}</style></head><body>' +
      '<h1>PIX da equipe NEX</h1><div>' + e2(mesNome(D.mes)) + ' · gerado em ' + e2(new Date().toLocaleString('pt-BR')) + '</div><table><thead><tr><th class="ck"></th><th>Nome</th><th>CPF</th><th>Tipo</th><th>Chave PIX</th><th class="n">Valor</th></tr></thead><tbody>' +
      ls.map(function (l) { return '<tr><td class="ck">&#9744;</td><td>' + e2(l.nome) + '</td><td>' + e2(l.cpf) + '</td><td>' + e2(l.tipo) + '</td><td class="m">' + e2(l.chave) + '</td><td class="n">' + brl(l.valor) + '</td></tr>'; }).join('') +
      '</tbody></table><div class="tot">Total: <b>' + brl(tot) + '</b> (' + ls.length + ' pessoa(s))</div><p>Marque cada linha depois de fazer o PIX no banco. Depois, registre no NEX dono em Fechamento do mês > Marcar como pagos.</p><script>window.onload=function(){setTimeout(function(){window.print()},300)}<\/script></body></html>';
    if (window.NEXEXT && NEXEXT.dono) NEXEXT.dono.abrirHtml(html);
  }
  function janelaPix() {
    var L = null, mes = D.mes;
    janela('Pagar a equipe por PIX: ' + mesNome(D.mes), '<div class="sk" style="height:220px" id="px27c"></div>',
      '<button class="btn sec" data-x>Fechar</button><button class="btn sec" id="px27cp" disabled>' + ic('doc', 15) + 'Copiar a lista</button><button class="btn sec" id="px27csv" disabled>' + ic('doc', 15) + 'Planilha</button><button class="btn sec" id="px27im" disabled>' + ic('imprimir', 15) + 'Imprimir</button><button class="btn ok" data-ok disabled>' + ic('ok', 15) + 'Marcar como pagos</button>',
      async function (m, fe) {
        var sel = L.filter(function (l) { return l.marcado; }); if (!sel.length) throw new Error('Marque pelo menos uma pessoa.');
        if (!fechadoMes()) throw new Error('Feche o mês antes de registrar os pagamentos.');
        var sem = sel.filter(function (l) { return !l.chave || !(l.valor > 0); }); if (sem.length) throw new Error('Tire da lista quem está sem chave PIX ou sem valor: ' + sem.map(function (l) { return l.nome; }).join(', ') + '.');
        var tot = sel.reduce(function (s, l) { return s + l.valor; }, 0), jaPg = sel.filter(function (l) { return l.pago; });
        if (!(await confirma('Registrar que você pagou ' + brl(tot) + ' por PIX para ' + sel.length + ' pessoa(s)?' + (jaPg.length ? ' ' + jaPg.length + ' já tinha(m) pagamento registrado, que será trocado pelo valor da lista.' : '') + ' O NEX não faz o pagamento: isto só registra que você já pagou no banco.'))) throw new Error('Nada foi registrado.');
        var lote = FB.db.batch(), em = agoraISO(), por = FB.auth.currentUser.email.toLowerCase();
        sel.forEach(function (l) { lote.set(FB.db.collection('nexPagos').doc(mes + '_' + NB.ch(l.email)), { mes: mes, email: l.email, valor: r2(l.valor), em: em, por: por, tipo: 'total', forma: 'pix', chaveTipo: l.tipo, origem: l.origem, lista: true }); });
        await lote.commit(); fe(); toast(sel.length + ' pagamento(s) registrado(s). A equipe vê no extrato.'); recarregar();
      },
      function (m) {
        montar().then(function (ls) {
          if (!document.body.contains(m) || D.mes !== mes) return; L = ls;
          var box = $('#px27c', m); box.className = ''; box.style.height = '';
          var erros = ls.filter(function (l) { return l.erroConector; }), sem = ls.filter(function (l) { return !l.chave && !l.pago; });
          var pinta = function () {
            var sel = L.filter(function (l) { return l.marcado; }), tot = sel.reduce(function (s, l) { return s + l.valor; }, 0);
            var t = $('#px27t', m); if (t) t.innerHTML = '<span>' + sel.length + ' de ' + L.length + ' pessoa(s) na lista</span><b>' + brl(tot) + '</b>';
            ['#px27cp', '#px27csv', '#px27im'].forEach(function (s) { $(s, m).disabled = !sel.length; });
            var ok = $('[data-ok]', m); ok.disabled = !sel.length || !fechadoMes(); ok.title = fechadoMes() ? '' : 'Feche o mês antes de registrar os pagamentos';
            $$('tr[data-px]', m).forEach(function (tr) { var l = L[+tr.dataset.px]; tr.classList.toggle('fora', !l.marcado); });
          };
          box.innerHTML = (fechadoMes() ? '' : '<div class="alerta wa">' + ic('alerta') + '<span>O mês ainda está aberto: os valores podem mudar. Dá para montar e conferir a lista, mas para marcar como pagos feche o mês antes.</span></div>') +
            (erros.length ? '<div class="alerta wa">' + ic('alerta') + '<span>As comissões do conector não vieram para ' + erros.map(function (l) { return e2(l.nome); }).join(', ') + '. O valor dessa(s) pessoa(s) está sem elas: feche e abra de novo antes de pagar.</span></div>' : '') +
            (sem.length ? '<div class="alerta wa">' + ic('alerta') + '<span>Sem chave PIX na ficha: ' + sem.map(function (l) { return e2(l.nome); }).join(', ') + '. Cadastre em Contratados e acessos > ficha da pessoa.</span></div>' : '') +
            '<div class="alerta in">' + ic('moeda') + '<span>O NEX não faz o pagamento. Use a planilha, a lista copiada ou a impressão para fazer os PIX no banco e depois toque em Marcar como pagos.</span></div>' +
            (L.length ? '<div class="tw px27"><table><thead><tr><th style="width:36px"><span class="un" style="text-transform:none">Pagar</span></th><th>Pessoa</th><th>Chave PIX</th><th class="n">Valor</th><th>Situação</th></tr></thead><tbody>' +
            L.map(function (l, i) {
              return '<tr data-px="' + i + '"><td><input type="checkbox" data-pxk="' + i + '"' + (l.marcado ? ' checked' : '') + (!l.chave ? ' disabled' : '') + ' aria-label="Pagar ' + e2(l.nome) + '" style="width:18px;height:18px"></td>' +
                '<td><b>' + e2(l.nome) + '</b><div class="un">' + e2([l.matricula, l.cpf ? 'CPF ' + l.cpf : 'sem CPF na ficha'].filter(Boolean).join(' · ')) + '</div></td>' +
                '<td>' + (l.chave ? '<span class="ch">' + e2(l.chave) + '</span><button type="button" class="px27-cp" data-pxc="' + i + '">Copiar</button><div class="un">' + e2(l.tipo) + '</div>' : '<span class="pill bad">Sem chave PIX</span>') + '</td>' +
                '<td class="n"><input class="inp" type="number" min="0" step="0.01" data-pxv="' + i + '" value="' + l.valor.toFixed(2) + '" aria-label="Valor para ' + e2(l.nome) + '"><div class="un">' + e2(l.origem) + '</div></td>' +
                '<td>' + (l.pago ? '<span class="pill ok">Pago em ' + e2(dataCurta(l.pago.em)) + '</span><div class="un">' + brl(l.pago.valor) + '</div>' : '<span class="pill wa">A pagar</span>') + '</td></tr>';
            }).join('') + '</tbody></table></div><div class="px27-tot" id="px27t" aria-live="polite"></div>' : '<div class="vazio">Ninguém tem valor a receber em ' + e2(mesNome(mes)) + '.</div>');
          $$('[data-pxk]', m).forEach(function (c) { c.onchange = function () { L[+c.dataset.pxk].marcado = c.checked; pinta(); }; });
          $$('[data-pxv]', m).forEach(function (c) { c.oninput = function () { L[+c.dataset.pxv].valor = Math.max(0, r2(+c.value || 0)); L[+c.dataset.pxv].origem = 'Valor corrigido por você'; var u = c.parentNode.querySelector('.un'); if (u) u.textContent = 'Valor corrigido por você'; pinta(); }; });
          $$('[data-pxc]', m).forEach(function (b) { b.onclick = function () { copiar(L[+b.dataset.pxc].chave, 'Chave PIX copiada.'); }; });
          var sel = function () { return L.filter(function (l) { return l.marcado && l.chave && l.valor > 0; }); };
          $('#px27cp', m).onclick = function () { copiar(texto(sel()), 'Lista copiada.'); };
          $('#px27csv', m).onclick = function () { csv(sel()); };
          $('#px27im', m).onclick = function () { imprimir(sel()); };
          pinta();
        }).catch(function (e) { var box = $('#px27c', m); if (box) { box.className = ''; box.style.height = ''; box.innerHTML = '<div class="alerta bad">' + ic('alerta') + '<span>' + e2(e.message || 'Não foi possível montar a lista.') + '</span></div>'; } });
      }, true);
  }
  function copiar(t, msg) {
    var ok = function () { toast(msg); }, falha = function () { var a = document.createElement('textarea'); a.value = t; document.body.appendChild(a); a.select(); try { document.execCommand('copy'); ok(); } catch (e) { toast('Não foi possível copiar.', true); } a.remove(); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(ok, falha); else falha();
  }

  /* ---------- Fechamento: o cartão ---------- */
  var _fechar = VIEWS.fechar;
  VIEWS.fechar = function (el) {
    var r = _fechar.apply(this, arguments);
    try {
      if (!el.querySelector('#px27')) {
        var box = document.createElement('section'); box.className = 'card'; box.id = 'px27';
        box.innerHTML = '<div style="display:flex;gap:12px;flex-wrap:wrap;align-items:center"><div style="flex:1;min-width:240px"><h2>' + ic('pix27') + 'Pagar a equipe por PIX</h2><p class="h" style="margin:0">' +
          (fechadoMes() ? 'Monte a lista com o nome, a chave PIX e o valor de cada pessoa para pagar todos no banco de uma vez. Depois marque todos como pagos.' : 'Feche o mês para pagar. Você já pode montar a lista para conferir.') + '</p></div>' +
          '<button class="btn" id="px27b">' + ic('pix27', 15) + 'Lista de PIX</button></div>';
        var sec = el.querySelector('section.card'); if (sec) sec.after(box); else el.prepend(box);
        box.querySelector('#px27b').onclick = janelaPix;
      }
    } catch (e) { }
    return r;
  };
  window.NEXPIX = { tipoChave: tipoChave, montar: montar, texto: texto };
})();
