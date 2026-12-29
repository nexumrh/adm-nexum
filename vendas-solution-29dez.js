/* =====================================================================
   Vendas para efetivar no SOLUTION (29/12/2026, pedido da Wevellen: "todas as vendas, do site, dentro do NEXUM PAY
   tem que ser vinculadas ao SOLUTION para efetuar a venda e gerar a meta para os funcionários, no NEXUM RH,
   NexumCell e DATACON" e "as fidelidade e up só se faz pelo SOLUTION para eles ganhar a meta").
   - Item "Vendas para efetivar" no menu (Vendas) do Portal da Equipe e do Painel do Dono: Comercial, Suporte,
     Financeiro, Coordenador e a proprietária.
   - Chegam sozinhas: contratação pelo site, Plano Fidelidade assinado no app do NEXUM PAY (o desconto só entra
     quando alguém efetiva), upgrade aprovado no pedido do cliente (já vem efetivado por quem aprovou) e cliente
     novo da NexumCell e do DATACON.
   - Quem atendeu o cliente no CRM já aparece como responsável. Efetivar lança a venda no NEX dessa pessoa
     (pendente da validação da proprietária). Sem responsável, vale a regra do servidor (fila, rodízio ou ninguém).
   - Os dados ficam no servidor do NEXUM PAY (rotas vendasFila, vendaVer e vendaAcao, /saude vendas VS-29-dez).
     Sem esse servidor colado, a tela avisa.
   Voltar: tirar a linha <script src="vendas-solution-29dez.js"> do index.html.
   ===================================================================== */
(function () {
  'use strict';
  if (typeof NAV === 'undefined' || typeof go !== 'function' || typeof modal !== 'function' || window.__vendSol29) return;
  window.__vendSol29 = true;
  const W = window, D = document;
  const ok = f => { try { return f(); } catch (e) { self.__eng && __eng(e); return undefined; } };
  const E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const SV = (d, w) => `<svg viewBox="0 0 24 24" width="${w || 18}" height="${w || 18}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const IC = {
    venda: '<path d="M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.5L21 8H6"/><circle cx="10" cy="20.5" r="1.3"/><circle cx="17" cy="20.5" r="1.3"/>',
    upgrade: '<path d="M12 19V6"/><path d="m6 11 6-6 6 6"/><path d="M5 21h14"/>',
    fidelidade: '<path d="M12 3 4.5 6v5.5c0 4.6 3.2 8.4 7.5 9.5 4.3-1.1 7.5-4.9 7.5-9.5V6z"/><path d="m8.8 12 2.2 2.2 4.4-4.4"/>',
    pessoa: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>', ok: '<path d="m5 12 5 5 9-10"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>',
    atual: '<path d="M3 12a9 9 0 0 1 15.5-6.3L21 8"/><path d="M21 3v5h-5"/>', seta: '<path d="M5 12h14M13 6l6 6-6 6"/>', nota: '<path d="M4 4h11l5 5v11H4z"/><path d="M15 4v5h5"/>',
    meta: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>'
  };
  const PLANOS = { essencial: 'Ponto Essencial', profissional: 'Profissional', empresa: 'Empresarial', recrutamento: 'Recrutamento e Seleção' };
  const PILL = { AGUARDANDO: 'warn', EFETIVADA: 'ok', RECUSADA: 'bad' };
  const COMO = { atendeu: 'atendeu o cliente no CRM', oferta: 'mandou a oferta', rodizio: 'pelo rodízio', assumiu: 'assumiu na fila', passou: 'recebeu do Coordenador', aprovou: 'aprovou o pedido', efetivou: 'efetivou' };
  const REGRA = { fila: 'Sem atendente: quem efetivar leva a meta.', rodizio: 'Sem atendente: a venda vai pelo rodízio para a próxima pessoa da vez.', ninguem: 'Sem atendente: a venda é efetivada sem entrar na meta de ninguém.' };
  const brlF = v => (Number(v) || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  const dh = ms => (ms ? new Date(ms).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }).replace(',', '') : '');
  const docF = d => { const x = String(d || '').replace(/\D/g, ''); return x.length === 14 ? x.replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, '$1.$2.$3/$4-$5') : x.length === 11 ? x.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4') : x; };
  const telF = t => { const x = String(t || '').replace(/\D/g, '').replace(/^55(?=\d{10,11}$)/, ''); return x.length >= 10 ? `(${x.slice(0, 2)}) ${x.slice(2, -4)}-${x.slice(-4)}` : x; };
  const log = (acao, txt) => ok(() => typeof logEq === 'function' && logEq(acao, String(txt || '').slice(0, 300)));

  const st = D.createElement('style');
  st.textContent = `
.vs29-k{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-bottom:12px}.vs29-k div{background:var(--card);border:1px solid var(--line);border-radius:var(--r,14px);padding:14px 16px}.vs29-k b{display:block;font-size:24px}.vs29-k span{font-size:12.5px;color:var(--mut,#64748b)}
.vs29-rg{display:flex;gap:8px;align-items:center;font-size:13px;color:var(--mut,#64748b);margin:0 0 14px}
.vs29-f{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:14px}.vs29-f select{max-width:200px}
.vs29-l{display:grid;gap:10px}.vs29-i{display:grid;grid-template-columns:auto 1fr auto;gap:14px;align-items:center;background:var(--card);border:1px solid var(--line);border-radius:var(--r,14px);padding:14px 16px;cursor:pointer;text-align:left;width:100%;color:inherit;font:inherit}
.vs29-i:hover{border-color:var(--pri,#1F7BFF)}.vs29-i.meu{border-left:4px solid var(--pri,#1F7BFF)}.vs29-i .ic{width:40px;height:40px;border-radius:12px;display:grid;place-items:center;background:var(--pri-s,#E7EFFF);color:var(--pri-d,#1554D6)}
.vs29-i b{display:block}.vs29-i .s{font-size:13px;color:var(--mut,#64748b);margin-top:2px;display:flex;align-items:center;gap:5px;flex-wrap:wrap}.vs29-i .r{display:flex;flex-direction:column;align-items:flex-end;gap:6px;font-size:12.5px;white-space:nowrap}
.vs29-i .v{font-weight:700;font-size:14px}
.vs29-g{display:grid;grid-template-columns:1fr 1fr;gap:16px}.vs29-box{border:1px solid var(--line);border-radius:12px;padding:14px;margin-bottom:14px}.vs29-box h4{margin:0 0 10px;font-size:14px;display:flex;align-items:center;gap:8px}
.vs29-res{display:grid;gap:6px;font-size:13.5px}.vs29-res div{display:flex;justify-content:space-between;gap:10px}.vs29-res span{color:var(--mut,#64748b)}.vs29-res b{text-align:right;overflow-wrap:anywhere}
.vs29-tl{list-style:none;margin:0;padding:0 0 0 16px;border-left:2px solid var(--line);max-height:260px;overflow:auto}.vs29-tl li{position:relative;padding:0 0 12px 8px;font-size:13.5px}.vs29-tl li:before{content:"";position:absolute;left:-23px;top:4px;width:10px;height:10px;border-radius:50%;background:var(--pri,#1F7BFF)}.vs29-tl small{display:block;color:var(--mut,#64748b);font-size:12px}
.vs29-meta{display:flex;gap:10px;align-items:flex-start;border-radius:12px;padding:12px 14px;background:var(--pri-s,#E7EFFF);color:var(--pri-d,#1554D6);font-size:13.5px;margin-bottom:14px}.vs29-meta.bad{background:#FEF2F2;color:#991B1B}.vs29-meta.ok{background:#ECFDF5;color:#065F46}
.vs29-ac{display:grid;gap:8px}.vs29-ac textarea{min-height:64px}
@media (max-width:760px){.vs29-k{grid-template-columns:1fr 1fr 1fr}.vs29-k b{font-size:20px}.vs29-g{grid-template-columns:1fr}.vs29-i{grid-template-columns:auto 1fr}.vs29-i .r{grid-column:1/-1;flex-direction:row;justify-content:space-between;align-items:center}}`;
  D.head.appendChild(st);

  let payUrl = '';
  async function urlPay() {
    if (payUrl) return payUrl;
    try { const x = await FB.db.doc('plataforma/publico').get(); payUrl = String((x.exists && x.data().payUrl) || '').replace(/\/+$/, ''); } catch (er) { }
    if (!payUrl) { try { const j = await (await fetch('https://pay.nexumdp.com.br/api.json', { cache: 'no-store' })).json(); payUrl = String(j.api || '').replace(/\/+$/, ''); } catch (er) { } }
    return payUrl;
  }
  async function payApi(rota, d) {
    const u = await urlPay(); if (!u) throw new Error('O servidor do NEXUM PAY ainda não foi ligado.');
    const tok = await FB.auth.currentUser.getIdToken();
    let r; try { r = await fetch(`${u}/api/dono/${rota}`, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + tok }, body: JSON.stringify(d || {}) }); } catch (e) { throw new Error('Sem conexão com o NEXUM PAY. Confira a internet.'); }
    let j = {}; try { j = await r.json(); } catch (er) { }
    if (r.status === 404 && /Rota não existe/.test(j.erro || '')) throw Object.assign(new Error('Falta colar o servidor novo do NEXUM PAY (pacote de colar, item 3). Sem ele, as vendas para efetivar não abrem.'), { semServidor: true });
    if (r.status === 403 && /não tem acesso ao Portal do Dono/.test(j.erro || '')) throw new Error('Falta colar o servidor novo do NEXUM PAY (pacote de colar, item 3) para a equipe ver as vendas.');
    if (!r.ok) throw new Error(j.erro || 'O NEXUM PAY não respondeu. Tente de novo.');
    return j;
  }

  /* ---------------- fila ---------------- */
  const F = { filtro: 'abertas', origem: '', dados: null };
  async function vFila(el, atualizar) {
    el.innerHTML = '<div class="panel empty">Carregando as vendas…</div>';
    let r; try { r = await payApi('vendasFila', { filtro: F.filtro, origem: F.origem, atualizar: !!atualizar }); F.dados = r; } catch (e) { el.innerHTML = `<div class="panel empty"><b>Não foi possível abrir as vendas</b>${E(e.message)}</div>`; return; }
    if (!el.isConnected) return;
    const s = r.resumo;
    el.innerHTML = `<div class="vs29-k"><div><b>${s.abertas}</b><span>para efetivar</span></div><div><b>${s.minhas}</b><span>no seu nome</span></div><div><b>${s.semResponsavel}</b><span>sem responsável</span></div></div>
      <p class="vs29-rg">${SV(IC.meta, 15)} <span>Quem atendeu o cliente no CRM leva a meta. ${E(REGRA[r.regra] || '')}</span></p>
      <div class="vs29-f">${[['abertas', 'Para efetivar'], ['minhas', 'No meu nome'], ['feitas', 'Efetivadas e recusadas']].map(([k, t]) => `<button class="btn sm ${F.filtro === k ? '' : 'sec'}" data-vsf="${k}">${t}</button>`).join('')}
        <select class="inp" id="vs29-o" aria-label="Sistema"><option value="">Todos os sistemas</option>${[['NEXUM_RH', 'NEXUM RH'], ['NEXUMCELL', 'NexumCell'], ['DATACON', 'DATACON']].map(([k, t]) => `<option value="${k}" ${F.origem === k ? 'selected' : ''}>${t}</option>`).join('')}</select>
        <span style="flex:1"></span><button class="btn ghost sm" id="vs29-at">${SV(IC.atual, 15)} Atualizar</button></div>
      <div class="vs29-l">${r.itens.map(v => item(v, r.eu)).join('') || `<div class="panel empty"><b>${F.filtro === 'feitas' ? 'Nenhuma venda efetivada ainda' : 'Nenhuma venda para efetivar'}</b>As vendas do site, do app do NEXUM PAY e os clientes novos da NexumCell e do DATACON aparecem aqui.</div>`}</div>`;
    el.querySelectorAll('[data-vsf]').forEach(b => b.onclick = () => { F.filtro = b.dataset.vsf; vFila(el); });
    el.querySelector('#vs29-o').onchange = e => { F.origem = e.target.value; vFila(el); };
    el.querySelector('#vs29-at').onclick = () => vFila(el, true);
    el.querySelectorAll('[data-vsid]').forEach(b => b.onclick = () => abrir(b.dataset.vsid, () => vFila(el)));
    badge(s.abertas);
  }
  function item(v, eu) {
    const meu = v.responsavel && eu && String(v.responsavel.email).toLowerCase() === eu.email;
    const quando = v.status === 'AGUARDANDO' ? dh(v.criadoEm) : dh(v.efetivadaEm || v.criadoEm);
    return `<button class="vs29-i ${meu && v.status === 'AGUARDANDO' ? 'meu' : ''}" data-vsid="${E(v.id)}"><span class="ic">${SV(IC[v.tipo] || IC.venda, 20)}</span>
      <span><b>${E(v.titulo)}</b><span class="s">${E(v.cliente.nome || 'Cliente')} · ${E(v.sistema)} · ${E(v.canalNome)}</span>
      <span class="s">${SV(IC.pessoa, 13)} ${v.responsavel ? `${E(v.responsavel.nome)} (${E(COMO[v.responsavel.como] || '')})` : 'Sem responsável'}</span></span>
      <span class="r"><span class="pill ${PILL[v.status] || ''}">${E(v.statusNome)}</span><span class="v">${v.valor ? brlF(v.valor) : ''}</span><span style="color:var(--mut,#64748b)">${E(quando)}</span></span></button>`;
  }

  /* ---------------- uma venda ---------------- */
  async function abrir(id, depois) {
    const md = modal('Venda', '<div class="empty">Carregando…</div>', { size: 'lg', foot: '<button class="btn sec" data-close>Fechar</button>' });
    let r; try { r = await payApi('vendaVer', { id }); } catch (e) { md.querySelector('.modal-b').innerHTML = `<div class="empty">${E(e.message)}</div>`; return; }
    desenhar(md, r, depois);
  }
  function desenhar(md, r, depois) {
    const v = r.venda, eu = (F.dados && F.dados.eu) || {}, meu = v.responsavel && String(v.responsavel.email).toLowerCase() === eu.email, chefe = !!eu.chefe, aberta = v.status === 'AGUARDANDO';
    const regra = (F.dados && F.dados.regra) || 'fila';
    const podeEfetivar = aberta && (meu || chefe || (!v.responsavel && regra !== 'rodizio'));
    const h3 = md.querySelector('.modal-h h3, h3'); if (h3) h3.textContent = `${v.titulo} · ${v.numero}`;
    const c = v.cliente || {};
    let metaTxt, metaCl = '';
    if (v.status === 'EFETIVADA') {
      if (v.nex && v.nex.id) { metaTxt = `Lançada no NEX de <b>${E(v.nex.para || (v.responsavel && v.responsavel.nome) || '')}</b> (${E(v.nex.produto || '')}${v.nex.valor ? ', ' + brlF(v.nex.valor) : ''}), aguardando a validação da proprietária no fechamento.`; metaCl = 'ok'; }
      else if (v.nex && v.nex.erro) { metaTxt = 'A venda foi efetivada, mas não entrou no NEX: ' + E(v.nex.erro); metaCl = 'bad'; }
      else metaTxt = E((v.nex && v.nex.pulou) || 'Venda efetivada.');
    } else if (v.status === 'RECUSADA') { metaTxt = 'Não efetivada: ' + E(v.motivo); metaCl = 'bad'; }
    else if (v.responsavel) metaTxt = `Ao efetivar, a venda entra na meta de <b>${E(v.responsavel.nome)}</b>, que ${E(COMO[v.responsavel.como] || 'é a responsável')}.`;
    else metaTxt = E(REGRA[regra] || '');
    const tipoTxt = v.tipo === 'fidelidade' ? 'Ao efetivar, o desconto do Plano Fidelidade entra na mensalidade, o contrato assinado vai por e-mail e o sistema do cliente é avisado.'
      : v.canal === 'site' ? 'Confira o pedido e o contato com o cliente. O acesso e o pagamento continuam como estão (Pedidos do site e Asaas).'
        : v.canal === 'sistema' ? 'Cliente novo que se cadastrou no próprio sistema. O acesso ao NEXUM PAY é liberado em Acessos, como sempre.' : '';
    md.querySelector('.modal-b').innerHTML = `
      <div class="vs29-meta ${metaCl}">${SV(IC.meta, 18)}<span>${metaTxt}</span></div>
      <div class="vs29-g"><div>
        <div class="vs29-box"><h4>${SV(IC[v.tipo] || IC.venda, 16)} ${E(v.tipoNome)}</h4><div class="vs29-res">
          <div><span>Sistema</span><b>${E(v.sistema)}</b></div><div><span>De onde veio</span><b>${E(v.canalNome)}</b></div>
          ${v.plano ? `<div><span>Plano</span><b>${E(PLANOS[v.plano] || v.plano)}</b></div>` : ''}${v.valor ? `<div><span>Valor</span><b>${brlF(v.valor)}</b></div>` : ''}
          ${v.resumo ? `<div><span>Detalhe</span><b>${E(v.resumo)}</b></div>` : ''}<div><span>Situação</span><b><span class="pill ${PILL[v.status] || ''}">${E(v.statusNome)}</span></b></div>
          ${v.resultado ? `<div><span>Resultado</span><b>${E(v.resultado)}</b></div>` : ''}</div>${tipoTxt ? `<p class="hint" style="margin:10px 0 0">${E(tipoTxt)}</p>` : ''}</div>
        <div class="vs29-box"><h4>${SV(IC.pessoa, 16)} Cliente</h4><div class="vs29-res">
          <div><span>Nome</span><b>${E(c.nome || '')}</b></div>${c.doc ? `<div><span>CPF/CNPJ</span><b>${E(docF(c.doc))}</b></div>` : ''}${c.email ? `<div><span>E-mail</span><b>${E(c.email)}</b></div>` : ''}
          ${c.telefone ? `<div><span>WhatsApp</span><b>${E(telF(c.telefone))}</b></div>` : ''}${c.matricula ? `<div><span>Matrícula no PAY</span><b>${E(c.matricula)}</b></div>` : ''}${c.tid ? `<div><span>Código da empresa</span><b>${E(c.tid)}</b></div>` : ''}</div></div>
      </div><div>
        <div class="vs29-box"><h4>${SV(IC.meta, 16)} Responsável</h4><p style="margin:0 0 10px">${v.responsavel ? `<b>${E(v.responsavel.nome)}</b> · ${E(COMO[v.responsavel.como] || '')}` : 'Ainda sem responsável.'}</p>
          <div class="vs29-ac">
            ${aberta && !v.responsavel && regra === 'fila' ? `<button class="btn sec" id="vs29-as">${SV(IC.pessoa, 15)} Assumir esta venda</button>` : ''}
            ${aberta && chefe && (r.equipe || []).length ? `<div class="row" style="gap:8px"><select class="inp" id="vs29-pp" aria-label="Passar para">${(r.equipe || []).map(m => `<option value="${E(m.email)}">${E(m.nome)}</option>`).join('')}</select><button class="btn sec sm" id="vs29-pa">Passar</button></div>` : ''}
            ${v.status === 'EFETIVADA' && v.nex && !v.nex.id && v.responsavel && (meu || chefe) ? `<button class="btn sec" id="vs29-rl">${SV(IC.atual, 15)} Lançar no NEX de novo</button>` : ''}
          </div><div class="err" id="vs29-e2" role="alert"></div></div>
        <div class="vs29-box"><h4>${SV(IC.nota, 16)} Histórico</h4><ul class="vs29-tl">${(r.hist || []).slice().reverse().map(h => `<li>${E(h.t)}<small>${E(h.por)} · ${dh(h.em)}</small></li>`).join('')}</ul>
          <div class="row" style="gap:8px;margin-top:10px"><input class="inp" id="vs29-nt" placeholder="Nota interna" maxlength="400"><button class="btn sec sm" id="vs29-nb">Anotar</button></div></div>
      </div></div>
      ${aberta ? `<div class="vs29-box" id="vs29-rec" hidden><h4>${SV(IC.x, 16)} Não efetivar</h4><div class="vs29-ac"><textarea class="inp" id="vs29-mot" maxlength="300" placeholder="Por que esta venda não vai ser efetivada (fica no histórico)"></textarea><button class="btn danger" id="vs29-rok">Confirmar que não vai efetivar</button><div class="err" id="vs29-e3" role="alert"></div></div></div>` : ''}
      <div class="err" id="vs29-e1" role="alert"></div>`;
    const foot = md.querySelector('.modal-f');
    if (foot) foot.innerHTML = `<button class="btn sec" data-close>Fechar</button>${aberta ? `<button class="btn ghost" id="vs29-rc">${SV(IC.x, 15)} Não efetivar</button>` : ''}${podeEfetivar ? `<button class="btn" id="vs29-ef">${SV(IC.ok, 15)} Efetivar a venda</button>` : ''}`;
    const q = s => md.querySelector(s);
    const exec = async (btn, corpo, erEl, msgOk) => {
      if (btn) btn.disabled = true; const er = q('#' + erEl); if (er) er.textContent = '';
      try { const x = await payApi('vendaAcao', { id: v.id, ...corpo }); log('Venda do SOLUTION: ' + corpo.acao, `${v.numero} · ${c.nome || ''}${x.venda && x.venda.nex && x.venda.nex.id ? ' · NEX ' + (x.venda.nex.para || '') : ''}`); toast(msgOk(x));
        const nv = await payApi('vendaVer', { id: v.id }); desenhar(md, nv, depois); if (depois) depois(); }
      catch (e) { if (btn) btn.disabled = false; const x = q('#' + erEl); if (x) x.textContent = e.message; else toast(e.message, true); }
    };
    const ef = q('#vs29-ef') || (foot && foot.querySelector('#vs29-ef'));
    if (ef) ef.onclick = e => exec(e.currentTarget, { acao: 'efetivar' }, 'vs29-e1', x => x.venda && x.venda.nex && x.venda.nex.id ? `Venda efetivada e lançada no NEX de ${x.venda.nex.para}.` : 'Venda efetivada.');
    const rc = foot && foot.querySelector('#vs29-rc'); if (rc) rc.onclick = () => { const b = q('#vs29-rec'); if (b) { b.hidden = false; q('#vs29-mot').focus(); } };
    const rok = q('#vs29-rok'); if (rok) rok.onclick = e => { const m = q('#vs29-mot').value.trim(); if (m.length < 5) return (q('#vs29-e3').textContent = 'Escreva o motivo.'); exec(e.currentTarget, { acao: 'recusar', motivo: m }, 'vs29-e3', () => 'Venda marcada como não efetivada.'); };
    const as = q('#vs29-as'); if (as) as.onclick = e => exec(e.currentTarget, { acao: 'assumir' }, 'vs29-e2', () => 'A venda está no seu nome.');
    const pa = q('#vs29-pa'); if (pa) pa.onclick = e => exec(e.currentTarget, { acao: 'passar', para: q('#vs29-pp').value }, 'vs29-e2', () => 'Venda passada.');
    const rl = q('#vs29-rl'); if (rl) rl.onclick = e => exec(e.currentTarget, { acao: 'relancar' }, 'vs29-e2', x => `Lançada no NEX de ${(x.nex && x.nex.para) || ''}.`);
    const nb = q('#vs29-nb'); if (nb) nb.onclick = e => { const t = q('#vs29-nt').value.trim(); if (t.length < 2) return; exec(e.currentTarget, { acao: 'nota', texto: t }, 'vs29-e2', () => 'Nota gravada.'); };
  }

  /* ---------------- menu, contador e rota ---------------- */
  function badge(n) {
    const b = D.querySelector('.side .nav button[data-v="vendsol"]'); if (!b) return;
    let s = b.querySelector('.bdg'); if (!s) { s = D.createElement('span'); s.className = 'bdg'; b.appendChild(s); }
    s.textContent = n ? String(n) : '';
  }
  const podeVerV = () => ok(() => (typeof podeVer === 'function' ? podeVer('vendsol') : A.papel === 'dono'));
  async function contar() {
    if (D.hidden || !ok(() => A.user) || !podeVerV()) return;
    try { const r = await payApi('vendasFila', { resumo: true }); badge(r.resumo.abertas); } catch (e) { }
  }
  if (typeof ICO === 'object') ICO.vendsol = IC.venda;
  if (!NAV.some(n => n[0] === 'vendsol')) { let i = NAV.findIndex(n => n[0] === 'leads'); NAV.splice(i < 0 ? NAV.length : i, 0, ['vendsol', 'Vendas para efetivar']); }
  if (typeof PAPEL_NX === 'object') ['suporte', 'comercial', 'financeiro', 'coordenador'].forEach(k => { const l = PAPEL_NX[k] && PAPEL_NX[k][1]; if (Array.isArray(l) && !l.includes('vendsol')) l.push('vendsol'); });
  if (typeof MENU_GRUPOS !== 'undefined') { const g = MENU_GRUPOS.find(x => /^VENDAS/.test(x[0])); if (g && !g[1].includes('vendsol')) g[1].unshift('vendsol'); }
  { const _go = go; go = function (v, ms) {
    if (v !== 'vendsol') return _go.apply(this, arguments);
    A.view = 'vendsol'; D.querySelectorAll('.side .nav button[data-v]').forEach(b => b.classList.toggle('on', b.dataset.v === 'vendsol'));
    const sd = D.getElementById('side'); if (sd) sd.classList.remove('open'); const tv = D.getElementById('t-view'); if (tv) tv.textContent = 'Vendas para efetivar';
    const el = D.getElementById('view'); if (!el) return; el.innerHTML = ''; vFila(el); const c = D.querySelector('.content'); if (c && !ms) c.scrollTop = 0;
  }; }
  setTimeout(() => ok(() => { if (A.user && D.getElementById('view') && !D.querySelector('.side .nav button[data-v="vendsol"]') && podeVerV() && typeof renderApp === 'function') renderApp(); }), 0);
  setTimeout(contar, 5000); setInterval(contar, 120000);
  W.nxVendasSolution = { abrir, vFila, payApi };
})();
