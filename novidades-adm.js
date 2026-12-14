/* NEXUM - novidades do Painel do Dono (lista 2, 14/12) */
(function () {
  'use strict';
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  window.nxEscAdm = esc;
  // Plano anual com desconto no site de vendas: desligado até o dono escolher o desconto
  window.painelAnual = async function (el) {
    try {
      if (typeof A === 'undefined' || A.papel !== 'dono' || typeof FB === 'undefined' || !FB || !FB.db) return;
      const s = await FB.db.doc('plataforma/publico').get();
      const atual = String((s.exists && s.data().anualDesconto) || '').trim();
      const box = document.createElement('section'); box.className = 'panel'; box.id = 'anual-p';
      box.innerHTML = `<h2 style="margin:0 0 6px">Plano anual no site de vendas</h2>
<p class="hint" style="margin:0 0 8px">Com um desconto aqui, o site mostra o preço anual em cada plano e aplica o desconto quando o cliente escolhe 12 meses. Vazio ou zero deixa desligado. Antes de ligar, confira se a cobrança de 12 meses sai com o valor com desconto.</p>
<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><label class="hint" for="anual-v">Desconto do plano anual (%)</label>
<input class="inp" id="anual-v" type="number" min="0" max="50" step="1" value="${esc(atual)}" placeholder="desligado" style="width:120px">
<button class="btn sm" id="anual-ok">Salvar</button><span class="hint">${+atual > 0 ? 'Ligado: ' + esc(atual) + '% no plano anual' : 'Desligado'}</span></div>
<p id="anual-e" role="alert" style="color:#C62D46;margin:6px 0 0"></p>`;
      el.appendChild(box);
      box.querySelector('#anual-ok').onclick = async () => {
        const er = box.querySelector('#anual-e'); er.textContent = '';
        const raw = box.querySelector('#anual-v').value.trim();
        const v = raw === '' ? 0 : Math.round(+raw);
        if (!(v >= 0 && v <= 50)) { er.textContent = 'Use um desconto de 0 a 50%.'; return; }
        try {
          await FB.db.doc('plataforma/publico').set({ anualDesconto: v > 0 ? String(v) : '' }, { merge: true });
          if (typeof toast === 'function') toast(v > 0 ? `Plano anual ligado no site com ${v}% de desconto.` : 'Plano anual desligado no site.');
          box.remove(); window.painelAnual(el);
        } catch (e) { er.textContent = 'Não foi possível salvar: ' + (e.message || e.code); }
      };
    } catch (e) { console.warn('[NEXUM] plano anual', e); }
  };
})();
/* Entrar como o cliente (só leitura) e cancelamentos por mês: ligados depois que a página monta */
window.addEventListener('DOMContentLoaded', function () {
  'use strict';
  const esc = window.nxEscAdm;
  if (typeof detalhes === 'function') {
    const _d = detalhes;
    detalhes = function (t) {
      const r = _d.apply(this, arguments);
      try {
        if (!t || typeof A === 'undefined' || A.papel !== 'dono' || document.getElementById('dt-vc')) return r;
        const ref = document.getElementById('dt-s'); if (!ref || !ref.parentNode) return r;
        ref.insertAdjacentHTML('afterend', '<button class="btn sec sm" id="dt-vc" title="Abre o NEXUM RH desta empresa em outra aba, só para ver. A entrada fica no histórico da empresa.">Entrar como o cliente (só leitura)</button>');
        document.getElementById('dt-vc').onclick = () => {
          const w = window.open('https://rh.nexumdp.com.br/?vercomo=' + encodeURIComponent(t.id), '_blank', 'noopener');
          if (typeof toast === 'function') toast(w === null ? 'Abrindo o NEXUM RH em outra aba. Entre com o seu e-mail de proprietária; a empresa abre só para leitura.' : 'Abrindo o NEXUM RH em outra aba, só para leitura. A entrada fica no histórico da empresa.');
        };
      } catch (e) { console.warn('[NEXUM] entrar como o cliente', e); }
      return r;
    };
  }
  if (typeof vNum === 'function') {
    const _n = vNum;
    vNum = async function (el) { const r = await _n.apply(this, arguments); try { painelCancelMes(el); } catch (e) { console.warn('[NEXUM] cancelamentos por mês', e); } return r; };
  }
  function painelCancelMes(el) {
    if (!el || el.querySelector('#cm-p') || typeof A === 'undefined') return;
    const ts = (A.tenants || []).filter((t) => !t.robo), pag = A.pag || [], h = hoje(), hj = iso(h);
    const prim = {}; pag.forEach((p) => { if (!p.tid || !p.data || num(p.valor) <= 0) return; const d = String(p.data).slice(0, 10); if (!prim[p.tid] || d < prim[p.tid]) prim[p.tid] = d; });
    const inicio = (t) => prim[t.id] || (!t.trial && t.criadoEm ? String(t.criadoEm).slice(0, 10) : null);
    // perdido no mês m: cliente que já pagou, com licença vencida há mais de 15 dias, cujo vencimento caiu no mês m
    const perdeu = (t) => { const ini = inicio(t); if (!ini || t.trial) return null; if (t.bloqueado || diffD(h, pd(t.expira)) < -15) return String(t.expira).slice(0, 7); return null; };
    const meses = Array.from({ length: 12 }, (_, i) => iso(new Date(h.getFullYear(), h.getMonth() - 11 + i, 1)).slice(0, 7));
    const linhas = meses.map((m) => {
      const fimM = iso(new Date(+m.slice(0, 4), +m.slice(5), 0)), iniM = m + '-01';
      const ativosIni = ts.filter((t) => { const ini = inicio(t); if (!ini || ini >= iniM) return false; const pm = perdeu(t); return !pm || pm >= m; }).length;
      const saiu = ts.filter((t) => perdeu(t) === m);
      const novos = ts.filter((t) => { const ini = inicio(t); return ini && ini >= iniM && ini <= fimM; }).length;
      const mrrPerdido = saiu.reduce((s, t) => s + precoPl(t) + (t.recrutamento ? 289 : 0), 0);
      return { m, ativosIni, saiu, novos, taxa: ativosIni ? saiu.length / ativosIni * 100 : null, mrrPerdido, aberto: fimM >= hj };
    });
    const max = Math.max(1, ...linhas.map((x) => x.saiu.length));
    const pc = (v) => v == null ? '—' : v.toFixed(1).replace('.', ',') + '%';
    const sec = document.createElement('section'); sec.className = 'panel'; sec.id = 'cm-p';
    sec.innerHTML = `<h2 style="margin:0 0 4px">Cancelamentos por mês</h2><p class="hint" style="margin:0 0 12px">Clientes que já tinham pago e deixaram a licença vencer há mais de 15 dias sem renovar, contados no mês do vencimento. A taxa compara com os clientes ativos no começo do mês.</p>
      <div class="tbl-wrap"><table style="min-width:520px"><thead><tr><th>Mês</th><th class="n">Ativos no início</th><th class="n">Novos</th><th class="n">Cancelaram</th><th class="n">Taxa</th><th class="n">Receita mensal perdida</th><th style="width:30%"></th></tr></thead><tbody>
      ${linhas.slice().reverse().map((x) => `<tr><td>${typeof mesNome === 'function' ? mesNome(x.m) : x.m}${x.aberto ? ' <span class="hint">(em andamento)</span>' : ''}</td><td class="n">${x.ativosIni}</td><td class="n">${x.novos}</td><td class="n"><b>${x.saiu.length}</b></td><td class="n">${pc(x.taxa)}</td><td class="n">${brl(x.mrrPerdido)}</td><td><div class="nb-bar" title="${esc(x.saiu.map((t) => t.nome).join(', '))}"><i style="width:${x.saiu.length / max * 100}%;background:#C62D46"></i></div></td></tr>`).join('')}</tbody></table></div>
      <p class="note" style="margin-top:10px">Passe o mouse na barra para ver quais empresas saíram. Um mês só fecha 15 dias depois do último vencimento dele, então os números do mês atual e do anterior ainda podem subir.</p>`;
    const ret = el.querySelector('#rt65'); if (ret) ret.before(sec); else el.appendChild(sec);
  }
  window.painelCancelMes = painelCancelMes;
});
/* NEX (lista 2): contestação de comissão chega em Pedidos da equipe; aviso no aparelho só quando a proprietária ligar */
(function () {
  'use strict';
  window.addEventListener('DOMContentLoaded', function () { try { if (typeof PE_ACOES === 'object' && PE_ACOES && !PE_ACOES.comissao) PE_ACOES.comissao = 'Contestação de comissão (NEX)'; } catch (e) { } });
  const esc = window.nxEscAdm;
  window.painelNexAvisos = async function (el) {
    try {
      if (typeof A === 'undefined' || A.papel !== 'dono' || typeof FB === 'undefined' || !FB || !FB.db || document.getElementById('nexav-p')) return;
      const s = await FB.db.doc('plataforma/publico').get();
      const on = !!(s.exists && s.data().nexAvisos === true);
      const box = document.createElement('section'); box.className = 'panel'; box.id = 'nexav-p';
      box.innerHTML = `<h2 style="margin:0 0 6px">Avisos do NEX no celular da equipe</h2>
<p class="hint" style="margin:0 0 8px">Ligado, cada pessoa da equipe pode pedir no NEX para receber um aviso no celular quando entrar venda nova ou ela bater a meta. Só funciona com o NEX aberto ou em segundo plano no aparelho. Os avisos dentro do NEX, a contestação e a ciência do extrato funcionam sempre.</p>
<label style="display:flex;gap:8px;align-items:center;font-weight:600"><input type="checkbox" id="nexav-ck"${on ? ' checked' : ''}> Deixar a equipe ligar os avisos no celular</label>`;
      el.appendChild(box);
      box.querySelector('#nexav-ck').onchange = async (e) => {
        const v = e.target.checked;
        try { await FB.db.doc('plataforma/publico').set({ nexAvisos: v }, { merge: true }); if (typeof toast === 'function') toast(v ? 'A equipe já pode ligar os avisos do NEX no celular.' : 'Avisos do NEX no celular desligados.'); }
        catch (er) { e.target.checked = !v; if (typeof toast === 'function') toast('Não foi possível salvar: ' + (er.code || er.message), true); }
      };
    } catch (e) { console.warn('[NEXUM] avisos do NEX', e); }
  };
  const _pa = window.painelAnual;
  if (typeof _pa === 'function') window.painelAnual = async function (el) { await _pa.apply(this, arguments); return window.painelNexAvisos(el); };
})();
