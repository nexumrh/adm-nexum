/* =====================================================================
   NEX dono (23/12/2026): Metas do mês e Produtos no padrão novo
   - Metas do mês: a meta de cada produto vale para TODA a equipe de uma vez (um número por produto),
     com o bônus ao bater; quem precisa de um número diferente a proprietária ajusta à parte, pessoa por pessoa.
     Grava igual a antes (nexMetas, itens do tipo "produto", um documento por pessoa e por mês) e preserva
     as outras metas da pessoa. Copiar do mês passado continua.
   - Produtos: cartões com o valor por validado, Venda ou Serviço, o que a proprietária confere, a meta do mês
     e o que já foi validado; Novo produto e Editar usam a mesma janela de antes.
   - Faixa de topo azul-marinho igual à das Regras de pagamento, para as telas de metas terem o mesmo padrão.
   Nada para colar. Para voltar como era: tirar a linha <script src="nex-dono-metas-23dez.js"> do nex-dono.html.
   ===================================================================== */
(function () {
  'use strict';
  if (window.__nexDonoMetas23) return; window.__nexDonoMetas23 = true;
  if (typeof VIEWS === 'undefined' || typeof D === 'undefined' || typeof NXMETAS === 'undefined') return;
  var NB = window.NEXB;
  var e2 = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var TIPO_PROD = { venda: 'venda', upgrade: 'venda', fidelidade: 'venda', recrutamento: 'venda', candidatos: 'servico', atendimento: 'servico', outro: 'venda' };
  var css = document.createElement('style');
  css.textContent = [
    '.mt-hero{background:linear-gradient(135deg,#0A1733,#123A9C);color:#fff;border-radius:18px;padding:20px 22px;margin-bottom:16px;display:flex;gap:18px;flex-wrap:wrap;align-items:flex-end}',
    '.mt-hero .tx{flex:1;min-width:260px}.mt-hero small{font-size:11px;font-weight:800;letter-spacing:.12em;color:#F5C542;text-transform:uppercase}.mt-hero h2{margin:4px 0 6px;font-size:20px;color:#fff}.mt-hero p{margin:0;color:#C7D4F2;font-size:13.5px;line-height:1.5;max-width:620px}',
    '.mt-hk{display:grid;grid-template-columns:repeat(4,minmax(110px,1fr));gap:10px;flex:2;min-width:300px}.mt-hk>div{background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.14);border-radius:14px;padding:10px 12px}.mt-hk b{display:block;font-size:20px;color:#fff}.mt-hk span{font-size:11.5px;color:#B9C6E6}',
    '.mt-bar{position:sticky;top:0;z-index:5;background:var(--bg);padding:6px 0 10px;display:flex;gap:8px;align-items:center;flex-wrap:wrap}.mt-bar .sp{flex:1}.mt-sujo{font-size:12.5px;font-weight:700;color:#B54708;display:none;align-items:center;gap:6px}.mt-sujo.on{display:inline-flex}',
    '.mt-l{display:grid;gap:12px}',
    '.mt-p{background:#fff;border:1px solid var(--line);border-radius:16px;box-shadow:0 1px 2px rgba(16,24,40,.04);overflow:hidden}',
    '.mt-pr{display:grid;grid-template-columns:minmax(220px,1.6fr) minmax(150px,.8fr) minmax(150px,.8fr) minmax(200px,1fr);gap:14px;align-items:center;padding:14px 16px}',
    '.mt-nm{display:flex;gap:12px;align-items:center;min-width:0}.mt-nm .ic{width:42px;height:42px;border-radius:12px;display:grid;place-items:center;flex:none;background:#EEF3FF;color:#1A5CFF}.mt-nm .ic.sv{background:#ECEBFF;color:#4F46E5}.mt-nm b{display:block;font-size:14.5px}.mt-nm span{font-size:12.5px;color:var(--muted)}',
    '.mt-f{display:flex;flex-direction:column;gap:5px;font-size:11.5px;font-weight:700;letter-spacing:.04em;color:var(--muted);text-transform:uppercase}.mt-f .w{display:flex;align-items:stretch;border:1px solid var(--line);border-radius:10px;overflow:hidden;background:#fff}.mt-f .w:focus-within{outline:3px solid #DCE6FF;border-color:var(--azul)}',
    '.mt-f .w input{all:unset;flex:1;min-width:0;padding:9px 11px;font-size:15px;font-weight:700;color:var(--navy);text-align:right;text-transform:none;letter-spacing:0}.mt-f .w em{font-style:normal;background:#F6F8FC;color:var(--muted);font-size:12px;font-weight:600;padding:0 10px;display:grid;place-items:center;text-transform:none;letter-spacing:0;border-left:1px solid var(--line)}.mt-f .w em.l{border-left:0;border-right:1px solid var(--line)}',
    '.mt-aj{display:flex;flex-direction:column;align-items:flex-start;gap:6px}.mt-aj .st{font-size:12.5px;color:var(--muted)}.mt-aj .st b{color:#B54708}',
    '.mt-pp{border-top:1px solid var(--line);background:#F8FAFD;padding:12px 16px 14px;display:none}.mt-p.ab .mt-pp{display:block}',
    '.mt-pg{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:10px}',
    '.mt-ps{display:flex;gap:10px;align-items:center;background:#fff;border:1px solid var(--line);border-radius:12px;padding:8px 10px}.mt-ps.dif{border-color:#F7C97E;background:#FFFBF2}.mt-ps .t{flex:1;min-width:0}.mt-ps .t b{display:block;font-size:13.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.mt-ps .t span{font-size:11.5px;color:var(--muted)}',
    '.mt-ps input{width:76px;border:1px solid var(--line);border-radius:9px;padding:7px 9px;font-size:14px;font-weight:700;text-align:right;color:var(--navy)}.mt-ps input:focus{outline:3px solid #DCE6FF;border-color:var(--azul)}.mt-ps input::placeholder{color:#98A2B3;font-weight:500}',
    '.mt-ps button{all:unset;cursor:pointer;font-size:11.5px;font-weight:700;color:#1A5CFF}.mt-ps button[hidden]{display:none}',
    '.mt-nota{display:flex;gap:10px;align-items:flex-start;background:#fff;border:1px solid var(--line);border-radius:14px;padding:12px 14px;font-size:13px;color:#475467;margin-top:14px}.mt-nota svg{flex:none;color:#1A5CFF;margin-top:1px}',
    '.pd-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:14px}',
    '.pd-c{background:#fff;border:1px solid var(--line);border-radius:16px;padding:16px;display:flex;flex-direction:column;gap:10px;box-shadow:0 1px 2px rgba(16,24,40,.04)}.pd-c.pa{opacity:.7}',
    '.pd-h{display:flex;gap:10px;align-items:flex-start}.pd-h .ic{width:40px;height:40px;border-radius:12px;display:grid;place-items:center;flex:none;background:#EEF3FF;color:#1A5CFF}.pd-h .ic.sv{background:#ECEBFF;color:#4F46E5}.pd-h .t{flex:1;min-width:0}.pd-h b{display:block;font-size:15px}.pd-h span{font-size:12.5px;color:var(--muted)}',
    '.pd-v{display:flex;align-items:baseline;gap:6px}.pd-v b{font-size:22px;letter-spacing:-.01em}.pd-v span{font-size:12.5px;color:var(--muted)}',
    '.pd-d{display:grid;grid-template-columns:1fr 1fr;gap:8px;font-size:12.5px}.pd-d>div{background:#F8FAFD;border:1px solid var(--line);border-radius:10px;padding:8px 10px}.pd-d small{display:block;font-size:10.5px;font-weight:800;letter-spacing:.05em;color:var(--muted);text-transform:uppercase}.pd-d b{font-size:14px}',
    '.pd-ck{font-size:12.5px;color:var(--muted);line-height:1.45}.pd-f{display:flex;gap:8px;align-items:center;margin-top:auto}.pd-f .sp{flex:1}',
    '.main .tw th{white-space:nowrap}',
    '@media(max-width:1000px){.mt-pr{grid-template-columns:1fr 1fr}.mt-nm{grid-column:1/-1}.mt-hk{grid-template-columns:1fr 1fr}}'
  ].join('');
  document.head.appendChild(css);
  var ICP = '<path d="M21 8l-9-5-9 5 9 5 9-5z"/><path d="M3 8v8l9 5 9-5V8"/><path d="M12 13v8"/>';
  var ICS = '<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="14" width="4" height="6" rx="1.5"/><rect x="17" y="14" width="4" height="6" rx="1.5"/>';
  var svg = function (p, t) { return '<svg viewBox="0 0 24 24" width="' + (t || 20) + '" height="' + (t || 20) + '" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>'; };
  var grupoDe = function (p) { var c = ((D.pcCfg && D.pcCfg.itens) || {})['p:' + p.id] || {}; return c.grupo === 'servico' || c.grupo === 'venda' ? c.grupo : TIPO_PROD[p.tipo] || 'venda'; };
  var outrasMetas = function () {
    return VIEWS.metaseq ? '<button class="btn sec sm" data-ir="metaseq">Metas de vendas e atendimento</button>' : '';
  };
  async function lerCfg() { if (D.pcCfg) return; try { var s = await FB.db.collection('nexFechamentos').doc('categoriasApp').get(); D.pcCfg = s.exists ? s.data() : {}; } catch (e) { D.pcCfg = {}; } }

  /* ---------- Metas do mês ---------- */
  VIEWS.metas = function (el) {
    var ativos = D.produtos.filter(function (p) { return p.ativo !== false; }), ps = D.pessoas.filter(function (p) { return p.ativo !== false; });
    cab('Metas do mês', 'A meta de cada produto vale para toda a equipe de uma vez. Quem precisa de um número diferente você ajusta à parte.');
    if (!ativos.length) { el.innerHTML = avisoRegras() + '<div class="card vazio">Cadastre os produtos primeiro, em Produtos.</div>'; return; }
    var item = function (email, pid) { return ((D.metas[email] || {}).itens || []).find(function (x) { return x.tipo === 'produto' && x.produtoId === pid; }); };
    var S = { team: {}, bonus: {}, ov: {}, ab: {} };
    // valor da equipe = o mais comum entre as pessoas (empate: o maior); quem tem outro número fica como ajuste
    function montar(lerAlvo, lerBonus) {
      ativos.forEach(function (pr) {
        var cont = {}, vals = {};
        ps.forEach(function (p) { var v = lerAlvo(p.email, pr.id); vals[p.email] = v; cont[v] = (cont[v] || 0) + 1; });
        var team = Object.keys(cont).map(Number).sort(function (a, b) { return cont[b] - cont[a] || b - a; })[0] || 0;
        S.team[pr.id] = team; S.ov[pr.id] = {}; ps.forEach(function (p) { if (vals[p.email] !== team) S.ov[pr.id][p.email] = vals[p.email]; });
        S.bonus[pr.id] = lerBonus(pr.id);
      });
    }
    montar(function (e, pid) { var it = item(e, pid); return it ? +it.alvo || 0 : 0; }, function (pid) { for (var e in D.metas) { var it = item(e, pid); if (it && it.bonus) return +it.bonus; } return 0; });
    var sujo = false;
    var alvoDe = function (pid, e) { var o = S.ov[pid]; return o && o[e] != null ? o[e] : S.team[pid] || 0; };
    function kpis() {
      var com = ativos.filter(function (pr) { return ps.some(function (p) { return alvoDe(pr.id, p.email) > 0; }); }).length;
      var aj = ativos.reduce(function (s, pr) { return s + Object.keys(S.ov[pr.id] || {}).length; }, 0);
      var bon = ativos.reduce(function (s, pr) { return s + ps.filter(function (p) { return alvoDe(pr.id, p.email) > 0; }).length * (+S.bonus[pr.id] || 0); }, 0);
      return '<div><b>' + com + ' de ' + ativos.length + '</b><span>produtos com meta</span></div><div><b>' + ps.length + '</b><span>pessoas na equipe</span></div><div><b>' + aj + '</b><span>ajuste(s) por pessoa</span></div><div><b>' + brl(bon) + '</b><span>bônus se todos baterem</span></div>';
    }
    function pessoaHtml(pr, p) {
      var o = S.ov[pr.id] || {}, dif = o[p.email] != null, c = cadDe(p.email) || {};
      return '<div class="mt-ps' + (dif ? ' dif' : '') + '"><div class="av" style="background:' + (typeof CORES !== 'undefined' ? CORES[(p.nome || p.email).length % CORES.length] : '#1A5CFF') + ';width:30px;height:30px;font-size:12px">' + e2(typeof ini === 'function' ? ini(p.nome || p.email) : String(p.nome || p.email).slice(0, 2).toUpperCase()) + '</div>'
        + '<div class="t"><b title="' + e2(p.nome || p.email) + '">' + e2(p.nome || p.email) + '</b><span>' + (dif ? 'Meta própria' : 'Igual à equipe') + (NB.SETORES[c.setor] ? ' · ' + e2(NB.SETORES[c.setor]) : '') + '</span></div>'
        + '<button type="button" data-rs="' + e2(pr.id) + '|' + e2(p.email) + '"' + (dif ? '' : ' hidden') + '>Igual à equipe</button>'
        + '<input type="number" min="0" step="1" inputmode="numeric" data-po="' + e2(pr.id) + '|' + e2(p.email) + '" value="' + (dif ? o[p.email] : '') + '" placeholder="' + (S.team[pr.id] || 0) + '" aria-label="Meta de ' + e2(pr.nome) + ' para ' + e2(p.nome || p.email) + '"></div>';
    }
    function prodHtml(pr) {
      var n = Object.keys(S.ov[pr.id] || {}).length, g = grupoDe(pr);
      return '<article class="mt-p' + (S.ab[pr.id] ? ' ab' : '') + '" data-mp="' + e2(pr.id) + '"><div class="mt-pr">'
        + '<div class="mt-nm"><span class="ic' + (g === 'servico' ? ' sv' : '') + '">' + svg(g === 'servico' ? ICS : ICP) + '</span><div style="min-width:0"><b>' + e2(pr.nome) + '</b><span>' + e2(NB.SISTEMAS[pr.sistema] || '') + ' · ' + brl(pr.valor) + ' por validado · ' + (g === 'servico' ? 'Serviço' : 'Venda') + '</span></div></div>'
        + '<label class="mt-f">Meta para toda a equipe<span class="w"><input type="number" min="0" step="1" inputmode="numeric" data-mt="' + e2(pr.id) + '" value="' + (S.team[pr.id] || 0) + '" aria-label="Meta de ' + e2(pr.nome) + ' para toda a equipe"><em>por pessoa</em></span></label>'
        + '<label class="mt-f">Bônus ao bater<span class="w"><em class="l">R$</em><input type="number" min="0" step="0.01" inputmode="decimal" data-mb="' + e2(pr.id) + '" value="' + (+S.bonus[pr.id] || 0) + '" aria-label="Bônus ao bater a meta de ' + e2(pr.nome) + '"></span></label>'
        + '<div class="mt-aj"><span class="st" data-st="' + e2(pr.id) + '">' + (n ? '<b>' + n + ' pessoa(s)</b> com meta diferente' : 'Todos com a mesma meta') + '</span><button type="button" class="btn sec sm" data-ab="' + e2(pr.id) + '" aria-expanded="' + !!S.ab[pr.id] + '">' + (S.ab[pr.id] ? 'Fechar ajustes' : 'Ajustar por pessoa') + '</button></div></div>'
        + '<div class="mt-pp"><div class="un" style="margin-bottom:8px">Deixe em branco para usar a meta da equipe. Coloque 0 para tirar este produto da meta da pessoa.</div><div class="mt-pg">' + ps.map(function (p) { return pessoaHtml(pr, p); }).join('') + '</div></div></article>';
    }
    function desenhar() {
      el.innerHTML = avisoRegras() + '<div class="mt-hero"><div class="tx"><small>Metas por produto</small><h2>' + e2(mesNome(D.mes)) + '</h2><p>Coloque a meta uma vez e ela vale para todos. A pessoa vê só a meta dela no NEX, com quanto falta, nas telas Performance e Meu bônus. Só conta o que você validou.</p></div><div class="mt-hk" id="mtK">' + kpis() + '</div></div>'
        + '<div class="mt-bar"><button class="btn sec sm" id="mCp">Copiar do mês passado</button>' + outrasMetas() + '<span class="sp"></span><span class="mt-sujo" id="mtSj">Alterações não salvas</span><button class="btn" id="mSv">' + ic('ok', 15) + 'Salvar metas</button></div>'
        + (ps.length ? '<div class="mt-l">' + ativos.map(prodHtml).join('') + '</div>' : '<div class="card vazio">Ninguém na equipe ainda. Adicione as pessoas em Contratados e acessos.</div>')
        + '<div class="mt-nota">' + svg('<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>', 18) + '<span>Meta zero tira o produto da meta. O bônus ao bater é igual para todos e entra no Meu bônus de quem bater. Salvar não mexe nas outras metas da pessoa: vendas de planos, vagas, atendimento, avaliações, valor vendido e as outras ficam em Metas de vendas e atendimento. Venda ou Serviço e a ordem dos cartões no app ficam em Categorias do app.</span></div>';
      ligar();
    }
    function marcar() { sujo = true; var s = el.querySelector('#mtSj'); if (s) s.classList.add('on'); var k = el.querySelector('#mtK'); if (k) k.innerHTML = kpis(); }
    function atualizaProd(pid) {
      var n = Object.keys(S.ov[pid] || {}).length, st = el.querySelector('[data-st="' + pid + '"]'); if (st) st.innerHTML = n ? '<b>' + n + ' pessoa(s)</b> com meta diferente' : 'Todos com a mesma meta';
      el.querySelectorAll('[data-po^="' + pid + '|"]').forEach(function (i) { var e = i.dataset.po.split('|').slice(1).join('|'), dif = (S.ov[pid] || {})[e] != null, box = i.closest('.mt-ps');
        i.placeholder = S.team[pid] || 0; if (!dif && document.activeElement !== i) i.value = ''; box.classList.toggle('dif', dif); box.querySelector('[data-rs]').hidden = !dif; box.querySelector('.t span').firstChild.textContent = dif ? 'Meta própria' : 'Igual à equipe'; });
    }
    function ligar() {
      el.querySelectorAll('[data-mt]').forEach(function (i) { i.oninput = function () { var pid = i.dataset.mt, v = Math.max(0, Math.round(+i.value || 0)); S.team[pid] = v; var o = S.ov[pid] || {}; Object.keys(o).forEach(function (e) { if (o[e] === v) delete o[e]; }); atualizaProd(pid); marcar(); }; });
      el.querySelectorAll('[data-mb]').forEach(function (i) { i.oninput = function () { S.bonus[i.dataset.mb] = Math.max(0, +i.value || 0); marcar(); }; });
      el.querySelectorAll('[data-po]').forEach(function (i) { i.oninput = function () { var p = i.dataset.po.split('|'), pid = p[0], e = p.slice(1).join('|'), o = S.ov[pid] || (S.ov[pid] = {});
        if (i.value === '' || Math.round(+i.value) === (S.team[pid] || 0)) delete o[e]; else o[e] = Math.max(0, Math.round(+i.value || 0)); atualizaProd(pid); marcar(); }; });
      el.querySelectorAll('[data-rs]').forEach(function (b) { b.onclick = function () { var p = b.dataset.rs.split('|'); delete (S.ov[p[0]] || {})[p.slice(1).join('|')]; var i = b.parentNode.querySelector('input'); i.value = ''; atualizaProd(p[0]); marcar(); }; });
      el.querySelectorAll('[data-ab]').forEach(function (b) { b.onclick = function () { var pid = b.dataset.ab; S.ab[pid] = !S.ab[pid]; var a = b.closest('.mt-p'); a.classList.toggle('ab', S.ab[pid]); b.textContent = S.ab[pid] ? 'Fechar ajustes' : 'Ajustar por pessoa'; b.setAttribute('aria-expanded', String(S.ab[pid])); }; });
      el.querySelectorAll('[data-ir]').forEach(function (b) { b.onclick = function () { D.view = b.dataset.ir; pintar(); scrollTo({ top: 0 }); }; });
      var sv = el.querySelector('#mSv'); if (sv) sv.onclick = salvar;
      var cp = el.querySelector('#mCp'); if (cp) cp.onclick = copiar;
    }
    async function salvar() {
      var b = el.querySelector('#mSv'); b.disabled = true;
      try {
        var por = FB.auth.currentUser.email.toLowerCase(), n = 0;
        for (var i = 0; i < ps.length; i++) {
          var p = ps[i], atual = (D.metas[p.email] || {}).itens || [], outros = atual.filter(function (x) { return x.tipo !== 'produto'; });
          var prod = ativos.map(function (pr) { return { id: 'p' + pr.id.slice(0, 12), tipo: 'produto', produtoId: pr.id, nome: pr.nome, alvo: alvoDe(pr.id, p.email), bonus: +S.bonus[pr.id] || 0, valor: +pr.valor || 0 }; }).filter(function (x) { return x.alvo > 0; });
          var inativos = atual.filter(function (x) { return x.tipo === 'produto' && !ativos.some(function (a) { return a.id === x.produtoId; }); });
          if (!atual.length && !prod.length) continue;
          await NXMETAS.salvar(FB.db, D.mes, p.email, p.nome || p.email, outros.concat(inativos, prod), por); n++;
        }
        sujo = false; toast('Metas salvas para ' + n + ' pessoa(s). Já aparecem no NEX de cada uma.'); recarregar();
      } catch (e) { b.disabled = false; toast(erroTxt(e), true); }
    }
    async function copiar() {
      var x = new Date(D.mes + '-15T12:00:00'); x.setMonth(x.getMonth() - 1); var ant = x.toISOString().slice(0, 7), lidos = {}, achou = false;
      for (var i = 0; i < ps.length; i++) { var d = null; try { d = await NXMETAS.ler(FB.db, ant, ps[i].email); } catch (e) { } lidos[ps[i].email] = ((d && d.itens) || []).filter(function (it) { return it.tipo === 'produto'; }); if (lidos[ps[i].email].length) achou = true; }
      if (!achou) return toast('Não achei metas de produto em ' + mesNome(ant) + '.', true);
      montar(function (e, pid) { var it = (lidos[e] || []).find(function (z) { return z.produtoId === pid; }); return it ? +it.alvo || 0 : 0; },
        function (pid) { for (var e in lidos) { var it = lidos[e].find(function (z) { return z.produtoId === pid; }); if (it && it.bonus) return +it.bonus; } return +S.bonus[pid] || 0; });
      desenhar(); marcar(); toast('Metas de ' + mesNome(ant) + ' copiadas. Confira e toque em Salvar metas.');
    }
    desenhar();
    if (!D.pcCfg) lerCfg().then(function () { if (D.view === 'metas' && !sujo) desenhar(); });
  };

  /* ---------- Produtos ---------- */
  VIEWS.produtos = function (el) {
    cab('Produtos', 'O que a equipe lança no NEX. Cada lançamento validado soma na meta do produto e vale o valor que você colocar aqui.');
    var lm = lancMes(), ps = D.pessoas.filter(function (p) { return p.ativo !== false; });
    var info = function (pid) { var v = lm.filter(function (l) { return l.produtoId === pid && l.status === 'validado'; }); return { n: v.length, valor: v.reduce(function (s, l) { return s + (+l.valor || 0); }, 0), pend: lm.filter(function (l) { return l.produtoId === pid && (l.status || 'pendente') === 'pendente'; }).length }; };
    var meta = function (pid) { var tot = 0, n = 0; ps.forEach(function (p) { var it = ((D.metas[p.email] || {}).itens || []).find(function (x) { return x.tipo === 'produto' && x.produtoId === pid; }); if (it && +it.alvo > 0) { tot += +it.alvo; n++; } }); return { tot: tot, n: n }; };
    var at = D.produtos.filter(function (p) { return p.ativo !== false; }), totV = lm.filter(function (l) { return l.status === 'validado'; });
    function desenhar() {
      el.innerHTML = avisoRegras() + '<div class="mt-hero"><div class="tx"><small>Catálogo do NEX</small><h2>Produtos</h2><p>Venda de plano, upgrade, Plano Fidelidade, Recrutamento, candidatos para as vagas e o que mais a equipe lança. A meta de cada um você define em Metas do mês.</p></div><div class="mt-hk">'
        + '<div><b>' + at.length + '</b><span>ativos</span></div><div><b>' + (D.produtos.length - at.length) + '</b><span>pausados</span></div><div><b>' + totV.length + '</b><span>validados em ' + e2(mesNome(D.mes).split(' ')[0]) + '</span></div><div><b>' + brl(totV.reduce(function (s, l) { return s + (+l.valor || 0); }, 0)) + '</b><span>valor validado no mês</span></div></div></div>'
        + '<div class="mt-bar"><span class="sp"></span><button class="btn sec sm" data-ir="metas">Metas do mês</button><button class="btn" id="pNovo">' + ic('mais', 15) + 'Novo produto</button></div>'
        + (D.produtos.length ? '<div class="pd-g">' + D.produtos.map(function (p) {
          var g = grupoDe(p), f = info(p.id), m = meta(p.id), pa = p.ativo === false;
          return '<article class="pd-c' + (pa ? ' pa' : '') + '"><div class="pd-h"><span class="ic' + (g === 'servico' ? ' sv' : '') + '">' + svg(g === 'servico' ? ICS : ICP) + '</span><div class="t"><b>' + e2(p.nome) + '</b><span>' + e2(NB.SISTEMAS[p.sistema] || '') + ' · ' + e2(NB.TIPOS[p.tipo] || '') + '</span></div>' + (pa ? pill('Pausado', 'mu') : pill(g === 'servico' ? 'Serviço' : 'Venda', g === 'servico' ? '' : 'ok')) + '</div>'
            + '<div class="pd-v"><b>' + brl(p.valor) + '</b><span>por lançamento validado</span></div>'
            + '<div class="pd-d"><div><small>Meta do mês</small><b>' + (m.n ? num(m.tot) : '—') + '</b><span class="un"> ' + (m.n ? m.n + ' pessoa(s)' : 'sem meta') + '</span></div><div><small>Validados no mês</small><b>' + f.n + '</b><span class="un"> ' + (f.pend ? f.pend + ' aguardando' : brl(f.valor)) + '</span></div></div>'
            + (p.desc ? '<div class="pd-ck">' + e2(p.desc) + '</div>' : '') + '<div class="pd-ck"><b style="color:var(--navy);font-weight:600">Você confere:</b> ' + ((p.pede || []).map(function (k) { return e2(NB.CHECKS[k] || k); }).join(', ') || 'nada') + '</div>'
            + '<div class="pd-f"><span class="sp"></span><button class="btn sec sm" data-ed="' + e2(p.id) + '">Editar</button></div></article>';
        }).join('') + '</div>' : '<div class="card vazio">Nenhum produto ainda. Toque em Novo produto, por exemplo: Venda do plano NEXUM RH, Upgrade, Plano Fidelidade, Venda do Recrutamento, Candidatos para vagas.</div>');
      el.querySelector('#pNovo').onclick = function () { editarProduto(null); };
      el.querySelectorAll('[data-ed]').forEach(function (b) { b.onclick = function () { editarProduto(D.produtos.find(function (p) { return p.id === b.dataset.ed; })); }; });
      el.querySelectorAll('[data-ir]').forEach(function (b) { b.onclick = function () { D.view = b.dataset.ir; pintar(); scrollTo({ top: 0 }); }; });
    }
    desenhar();
    if (!D.pcCfg) lerCfg().then(function () { if (D.view === 'produtos') desenhar(); });
  };
  // a tela Categorias do app grava a configuração: limpa o que está guardado para as telas lerem de novo
  var _rec = recarregar; recarregar = async function () { D.pcCfg = null; return _rec.apply(this, arguments); };
})();
