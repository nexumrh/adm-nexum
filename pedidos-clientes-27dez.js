/* =====================================================================
   Pedidos dos clientes do NEXUM PAY: fila única do Solution (27/12/2026, pedido da Wevellen)
   - Item "Pedidos dos clientes" no menu (grupo Atendimento) do Portal da Equipe e do Painel do Dono.
     Vê quem é do Suporte (Solution), do Financeiro, o Coordenador e a proprietária.
   - Na fila: acordos de atraso, mudanças de plano, dados de cobrança, comprovantes, troca do dia do
     vencimento e pagamento adiantado, com o prazo de cada um (atrasados em vermelho).
   - Em cada pedido: assumir, mandar mensagem ao cliente (ele vê no app e recebe por e-mail), nota
     interna, recusar com o motivo e aprovar. No acordo, a equipe monta a proposta e o cliente aceita
     no app. Nada muda sem a aprovação, e o servidor do NEXUM PAY grava quem fez e quando.
   - Os dados ficam no servidor do NEXUM PAY (rotas pedidosFila, pedidoVer e pedidoAcao, /saude pedidos
     PED-27-dez). Sem esse servidor colado, a tela avisa.
   Voltar: tirar a linha <script src="pedidos-clientes-27dez.js"> do index.html.
   ===================================================================== */
(function () {
  'use strict';
  if (typeof NAV === 'undefined' || typeof go !== 'function' || typeof modal !== 'function' || window.__pedCli27) return;
  window.__pedCli27 = true;
  const W = window, D = document;
  const ok = f => { try { return f(); } catch (e) { self.__eng && __eng(e); return undefined; } };
  const E = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const SV = (d, w) => `<svg viewBox="0 0 24 24" width="${w || 18}" height="${w || 18}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const IC = {
    pedido: '<path d="M9 4h6M9 2.5h6v3H9z"/><path d="M7 4H5.5A1.5 1.5 0 0 0 4 5.5v15A1.5 1.5 0 0 0 5.5 22h13a1.5 1.5 0 0 0 1.5-1.5v-15A1.5 1.5 0 0 0 18.5 4H17"/><path d="M8 11h8M8 15h8M8 19h5"/>',
    acordo: '<path d="m11 17 2 2a1.4 1.4 0 0 0 2-2"/><path d="m14 14 2.5 2.5a1.4 1.4 0 0 0 2-2l-3-3"/><path d="m21 3-6.5 6.5-3-3a2 2 0 0 0-2.8 0L3 12.2"/><path d="m3 21 6-6"/>',
    plano: '<path d="M12 19V6"/><path d="m6 11 6-6 6 6"/><path d="M5 21h14"/>',
    dados: '<rect x="3" y="4.5" width="18" height="15" rx="2.5"/><circle cx="9" cy="11" r="2.3"/><path d="M5.5 16.5c.7-1.6 2-2.4 3.5-2.4s2.8.8 3.5 2.4M15 10h3.5M15 13.5h3.5"/>',
    comprovante: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="m9 11 2 2 4-4"/>',
    vencimento: '<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
    adiantado: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.5 2"/>',
    relogio: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', ok: '<path d="m5 12 5 5 9-10"/>', x: '<path d="M6 6l12 12M18 6 6 18"/>', msg: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1.1-4.4A8 8 0 1 1 21 12z"/>',
    pessoa: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>', nota: '<path d="M4 4h11l5 5v11H4z"/><path d="M15 4v5h5"/>', atual: '<path d="M3 12a9 9 0 0 1 15.5-6.3L21 8"/><path d="M21 3v5h-5"/>'
  };
  const TIPOS = { acordo: 'Acordo de atraso', plano: 'Mudança de plano', dados: 'Dados de cobrança', comprovante: 'Comprovante', vencimento: 'Troca do vencimento', adiantado: 'Pagamento adiantado' };
  const PILL = { ABERTO: 'warn', EM_ANALISE: '', AGUARDANDO_CLIENTE: '', CONCLUIDO: 'ok', RECUSADO: 'bad', CANCELADO: '' };
  const brlF = v => (Number(v) || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  const dBr = s => (s ? String(s).slice(0, 10).split('-').reverse().join('/') : '');
  const dh = ms => (ms ? new Date(ms).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }).replace(',', '') : '—');
  const isoHoje = () => new Date(Date.now() - 3 * 3600e3).toISOString().slice(0, 10);
  const addD = (iso, n) => { const d = new Date(iso + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
  const prazoTxt = p => {
    if (!['ABERTO', 'EM_ANALISE'].includes(p.status)) return p.status === 'AGUARDANDO_CLIENTE' ? ['Com o cliente', ''] : ['', ''];
    const m = Math.round((p.prazoEm - Date.now()) / 6e4), a = Math.abs(m), t = a < 60 ? `${a} min` : a < 2880 ? `${Math.round(a / 60)} h` : `${Math.round(a / 1440)} dias`;
    return m < 0 ? [`Prazo vencido há ${t}`, 'bad'] : [`Responder em ${t}`, m < 180 ? 'warn' : ''];
  };
  const log = (acao, txt) => ok(() => typeof logEq === 'function' && logEq(acao, String(txt || '').slice(0, 300)));

  const st = D.createElement('style');
  st.textContent = `
.pc27-k{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin-bottom:16px}.pc27-k div{background:var(--card);border:1px solid var(--line);border-radius:var(--r,14px);padding:14px 16px}.pc27-k b{display:block;font-size:24px}.pc27-k span{font-size:12.5px;color:var(--mut,#64748b)}.pc27-k .bad b{color:var(--bad)}
.pc27-f{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:14px}.pc27-f select{max-width:220px}
.pc27-l{display:grid;gap:10px}.pc27-i{display:grid;grid-template-columns:auto 1fr auto;gap:14px;align-items:center;background:var(--card);border:1px solid var(--line);border-radius:var(--r,14px);padding:14px 16px;cursor:pointer;text-align:left;width:100%;color:inherit;font:inherit}
.pc27-i:hover{border-color:var(--pri,#1F7BFF)}.pc27-i.atr{border-left:4px solid var(--bad)}.pc27-i .ic{width:40px;height:40px;border-radius:12px;display:grid;place-items:center;background:var(--pri-s,#E7EFFF);color:var(--pri-d,#1554D6)}
.pc27-i b{display:block}.pc27-i .s{font-size:13px;color:var(--mut,#64748b);margin-top:2px}.pc27-i .r{display:flex;flex-direction:column;align-items:flex-end;gap:6px;font-size:12.5px;white-space:nowrap}
.pc27-g{display:grid;grid-template-columns:1fr 1fr;gap:16px}.pc27-box{border:1px solid var(--line);border-radius:12px;padding:14px;margin-bottom:14px}.pc27-box h4{margin:0 0 10px;font-size:14px;display:flex;align-items:center;gap:8px}
.pc27-res{display:grid;gap:6px;font-size:13.5px}.pc27-res div{display:flex;justify-content:space-between;gap:10px}.pc27-res span{color:var(--mut,#64748b)}
.pc27-tl{list-style:none;margin:0;padding:0 0 0 16px;border-left:2px solid var(--line);max-height:280px;overflow:auto}.pc27-tl li{position:relative;padding:0 0 12px 8px;font-size:13.5px}.pc27-tl li:before{content:"";position:absolute;left:-23px;top:4px;width:10px;height:10px;border-radius:50%;background:var(--pri,#1F7BFF)}
.pc27-tl li.int:before{background:#94A3B8}.pc27-tl small{display:block;color:var(--mut,#64748b);font-size:12px}.pc27-tl .tag{font-size:11px;font-weight:700;background:#E2E8F0;color:#475569;border-radius:99px;padding:1px 7px;margin-left:6px}
.pc27-fl{display:grid;gap:6px;margin-bottom:10px}.pc27-fl label{font-size:12.5px;font-weight:600}.pc27-fl .hint{margin:0}
.pc27-row{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px}
.pc27-fat{display:flex;align-items:center;gap:10px;padding:8px 10px;border:1px solid var(--line);border-radius:10px;font-size:13.5px}.pc27-fat+.pc27-fat{margin-top:6px}.pc27-fat input{width:18px;height:18px}.pc27-fat .v{margin-left:auto;font-weight:700}
.pc27-arq img{max-width:100%;max-height:420px;border-radius:10px;border:1px solid var(--line);display:block}
.pc27-av{display:flex;gap:8px;align-items:flex-start;padding:10px 12px;border-radius:10px;background:#FEF3C7;color:#92400E;font-size:13px;margin:8px 0}
.pc27-cmp{width:100%;border-collapse:collapse;font-size:13.5px}.pc27-cmp th,.pc27-cmp td{text-align:left;padding:7px 6px;border-bottom:1px solid var(--line)}.pc27-cmp th{font-size:12px;color:var(--mut,#64748b)}.pc27-cmp .mud td{font-weight:700}
.pc27-acs{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}.pc27-err{color:var(--bad);font-size:13px;min-height:18px;margin-top:6px}
@media(max-width:760px){.pc27-k{grid-template-columns:1fr 1fr}.pc27-g{grid-template-columns:1fr}.pc27-i{grid-template-columns:auto 1fr}.pc27-i .r{grid-column:2;flex-direction:row;align-items:center;justify-content:space-between}}
`;
  D.head.appendChild(st);

  /* ---------------- servidor do NEXUM PAY ---------------- */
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
    if (r.status === 404 && /Rota não existe/.test(j.erro || '')) throw Object.assign(new Error('Falta colar o servidor novo do NEXUM PAY (pacote de colar, item 3). Sem ele, a fila dos pedidos não abre.'), { semServidor: true });
    if (!r.ok) throw new Error(j.erro || 'O NEXUM PAY não respondeu. Tente de novo.');
    return j;
  }

  /* ---------------- fila ---------------- */
  const F = { filtro: 'abertos', tipo: '', dados: null, carregando: false };
  async function vFila(el) {
    el.innerHTML = '<div class="panel empty">Carregando os pedidos…</div>';
    let r; try { r = await payApi('pedidosFila', { filtro: F.filtro, tipo: F.tipo }); F.dados = r; } catch (e) { el.innerHTML = `<div class="panel empty"><b>Não foi possível abrir a fila</b>${E(e.message)}</div>`; return; }
    if (!el.isConnected) return;
    const s = r.resumo, porTipo = Object.entries(s.porTipo || {}).filter(([, n]) => n).map(([k, n]) => `${TIPOS[k]}: ${n}`).join(' · ');
    el.innerHTML = `<div class="pc27-k"><div><b>${s.abertos}</b><span>pedidos em aberto</span></div><div class="${s.atrasados ? 'bad' : ''}"><b>${s.atrasados}</b><span>com o prazo vencido</span></div><div><b>${s.esperandoCliente}</b><span>esperando o cliente</span></div><div><b>${(s.abertos - s.esperandoCliente) || 0}</b><span>com a equipe</span></div></div>
      ${porTipo ? `<p class="hint" style="margin:-6px 0 14px">${E(porTipo)}</p>` : ''}
      <div class="pc27-f">${[['abertos', 'Em aberto'], ['atrasados', 'Prazo vencido'], ['encerrados', 'Encerrados (60 dias)'], ['todos', 'Todos (60 dias)']].map(([k, t]) => `<button class="btn sm ${F.filtro === k ? '' : 'sec'}" data-pcf="${k}">${t}</button>`).join('')}
        <select class="inp" id="pc27-t" aria-label="Tipo de pedido"><option value="">Todos os tipos</option>${Object.entries(TIPOS).map(([k, t]) => `<option value="${k}" ${F.tipo === k ? 'selected' : ''}>${t}</option>`).join('')}</select>
        <span style="flex:1"></span><button class="btn ghost sm" id="pc27-at">${SV(IC.atual, 15)} Atualizar</button></div>
      <div class="pc27-l">${r.itens.map(item).join('') || `<div class="panel empty"><b>${F.filtro === 'abertos' ? 'Nenhum pedido em aberto' : 'Nenhum pedido neste filtro'}</b>Os pedidos que os clientes fazem no app do NEXUM PAY aparecem aqui.</div>`}</div>`;
    el.querySelectorAll('[data-pcf]').forEach(b => b.onclick = () => { F.filtro = b.dataset.pcf; vFila(el); });
    el.querySelector('#pc27-t').onchange = e => { F.tipo = e.target.value; vFila(el); };
    el.querySelector('#pc27-at').onclick = () => vFila(el);
    el.querySelectorAll('[data-pcid]').forEach(b => b.onclick = () => abrir(b.dataset.pcid, () => vFila(el)));
    badge(s.abertos, s.atrasados);
  }
  function item(p) {
    const [pz, cl] = prazoTxt(p);
    return `<button class="pc27-i ${p.atrasado ? 'atr' : ''}" data-pcid="${E(p.id)}"><span class="ic">${SV(IC[p.tipo] || IC.pedido, 20)}</span>
      <span><b>${E(p.tipoNome)} · ${E(p.clienteNome)}</b><span class="s">${E(p.sistema)} · ${E(p.numero)} · ${E(p.resumo)}</span>${p.responsavel ? `<span class="s">${SV(IC.pessoa, 13)} ${E(p.responsavel.nome)}</span>` : ''}</span>
      <span class="r"><span class="pill ${PILL[p.status] || ''}">${E(p.statusNome)}</span>${pz ? `<span class="${cl === 'bad' ? '' : ''}" style="color:${cl === 'bad' ? 'var(--bad)' : cl === 'warn' ? '#B45309' : 'var(--mut,#64748b)'}">${SV(IC.relogio, 13)} ${E(pz)}</span>` : `<span style="color:var(--mut,#64748b)">${dh(p.encerradoEm || p.atualizadoEm)}</span>`}</span></button>`;
  }

  /* ---------------- um pedido ---------------- */
  async function abrir(id, depois) {
    const md = modal('Pedido do cliente', '<div class="empty">Carregando…</div>', { size: 'lg', foot: '<button class="btn sec" data-close>Fechar</button>' });
    let v; try { v = await payApi('pedidoVer', { id }); } catch (e) { md.querySelector('.modal-b').innerHTML = `<div class="empty">${E(e.message)}</div>`; return; }
    desenhar(md, v, depois);
  }
  function desenhar(md, v, depois) {
    const p = v.pedido, c = v.cliente, aberto = ['ABERTO', 'EM_ANALISE', 'AGUARDANDO_CLIENTE'].includes(p.status), [pz, cl] = prazoTxt(p);
    const h3 = md.querySelector('.modal-h h3'); if (h3) h3.textContent = `${TIPOS[p.tipo]} · ${p.numero}`;
    const hist = (p.historico || []).map(h => `<li class="${h.publico === false ? 'int' : ''}"><small>${dh(h.em)} · ${E(h.quem === 'Você' ? 'Cliente' : h.quem)}${h.publico === false ? '<span class="tag">interno</span>' : ''}</small>${E(h.texto)}</li>`).join('');
    md.querySelector('.modal-b').innerHTML = `<div class="row" style="align-items:center;gap:8px;margin-bottom:12px;flex-wrap:wrap"><span class="pill ${PILL[p.status] || ''}">${E(p.statusNome)}</span>${pz ? `<span style="font-size:13px;color:${cl === 'bad' ? 'var(--bad)' : 'var(--mut,#64748b)'}">${SV(IC.relogio, 14)} ${E(pz)} · prazo ${dh(p.prazoEm)}</span>` : ''}${p.responsavel ? `<span class="hint">${SV(IC.pessoa, 13)} ${E(p.responsavel.nome)}</span>` : ''}</div>
      <div class="pc27-g"><div>
        <div class="pc27-box"><h4>${SV(IC.pessoa, 16)} ${E(c.nome || p.clienteNome)}</h4><div class="pc27-res">
          <div><span>Sistema</span><b>${E(c.sistema)} · ${E(c.matricula)}</b></div><div><span>CNPJ</span><b>${E(c.doc || '—')}</b></div>
          <div><span>Plano</span><b>${E(c.plano || '—')}</b></div><div><span>Mensalidade</span><b>${brlF(c.valorMensal)} · dia ${E(c.diaVencimento || '—')}</b></div>
          ${c.fidelidade ? `<div><span>Plano Fidelidade</span><b>até ${dBr(c.fidelidade.fim)}</b></div>` : ''}<div><span>E-mail</span><b>${E(c.email || '—')}</b></div><div><span>Telefone</span><b>${E(c.telefone || '—')}</b></div></div></div>
        <div class="pc27-box"><h4>${SV(IC.pedido, 16)} O pedido</h4><p style="margin:0 0 6px">${E(p.resumo)}</p>${p.detalhes && p.detalhes.obs ? `<p class="hint" style="margin:0">Observação do cliente: ${E(p.detalhes.obs)}</p>` : ''}${p.resultado ? `<p style="margin:8px 0 0"><b>Resultado:</b> ${E(p.resultado)}</p>` : ''}
          ${p.aprovadoPor ? `<p class="hint" style="margin:6px 0 0">Aprovado por ${E(p.aprovadoPor.nome)} em ${dh(p.encerradoEm)}</p>` : p.encerradoPor ? `<p class="hint" style="margin:6px 0 0">Encerrado por ${E(p.encerradoPor.nome)} em ${dh(p.encerradoEm)}</p>` : ''}</div>
        <div class="pc27-box"><h4>${SV(IC.msg, 16)} Andamento</h4><ul class="pc27-tl">${hist}</ul></div>
      </div><div id="pc27-ac">${aberto ? acoes(v) : '<div class="pc27-box"><p class="hint" style="margin:0">Pedido encerrado.</p></div>'}</div></div>`;
    if (aberto) ligar(md, v, depois);
  }
  const fld = (rot, html, dica) => `<div class="pc27-fl"><label>${rot}</label>${html}${dica ? `<p class="hint">${dica}</p>` : ''}</div>`;
  function acoes(v) {
    const p = v.pedido, d = p.detalhes || {}, c = v.cliente;
    let principal = '';
    if (d.origem === 'chat' && p.tipo !== 'acordo') {
      principal = `<div class="pc27-box"><h4>${SV(IC[p.tipo] || IC.pedido, 16)} Pedido feito pelo chat do suporte</h4><p style="margin:0 0 8px">"${E(d.texto)}"</p>
        <p class="hint">Veio pela assistente, sem os dados do formulário. Resolva com o cliente pela mensagem ou peça para ele completar pelo app (Pedidos à NEXUM). Depois de resolver, conclua aqui.</p>
        ${fld('O que foi feito (o cliente vê)', `<textarea class="inp" id="pc27-ctx" rows="2" maxlength="500"></textarea>`)}<button class="btn" id="pc27-conc">${SV(IC.ok, 15)} Concluir o pedido</button><div class="pc27-err" id="pc27-e1"></div></div>`;
    } else if (p.tipo === 'acordo') {
      const pre = new Set((p.proposta ? p.proposta.faturas : d.faturas || []).map(f => f.id)), venc = v.abertas.filter(f => f.vencida), outras = v.abertas.filter(f => !f.vencida);
      const lista = [...venc, ...outras].map(f => `<label class="pc27-fat"><input type="checkbox" data-pcfat="${E(f.id)}" data-v="${f.valor}" ${pre.has(f.id) ? 'checked' : ''}><span>${E(f.descricao)}<br><small class="hint">${f.vencida ? 'Venceu' : 'Vence'} em ${dBr(f.vencimento)}</small></span><span class="v">${brlF(f.valor)}</span></label>`).join('');
      principal = `<div class="pc27-box"><h4>${SV(IC.acordo, 16)} Montar a proposta de acordo</h4>
        ${p.proposta && p.status === 'AGUARDANDO_CLIENTE' ? `<div class="pc27-av">${SV(IC.relogio, 16)} Proposta enviada: ${brlF(p.proposta.total)} em ${p.proposta.parcelas}x, vale até ${dBr(p.proposta.validade)}. Enviar outra substitui esta.</div>` : ''}
        ${fld('Faturas do acordo', lista || '<p class="hint">Sem faturas em aberto.</p>', `O cliente pediu em ${d.parcelas || 1} vez${(d.parcelas || 1) === 1 ? '' : 'es'}.`)}
        <div class="pc27-res" style="margin:4px 0 10px"><div><span>Soma das faturas</span><b id="pc27-soma"></b></div></div>
        <div class="pc27-row">${fld('Total do acordo', `<input class="inp" id="pc27-tot" inputmode="decimal">`, `Desconto máximo ${v.config.limiteAcordo}%.`)}${fld('Parcelas', `<select class="inp" id="pc27-par">${Array.from({ length: v.config.acordo.maxParcelas }, (_, i) => `<option value="${i + 1}" ${i + 1 === (d.parcelas || 1) ? 'selected' : ''}>${i + 1}x</option>`).join('')}</select>`)}</div>
        <div class="pc27-row">${fld('1º vencimento', `<input class="inp" type="date" id="pc27-pv" min="${isoHoje()}" max="${addD(isoHoje(), 30)}" value="${addD(isoHoje(), 3)}">`)}${fld('Proposta vale por', `<select class="inp" id="pc27-val">${[1, 2, 3, 5, 7].map(n => `<option value="${n}" ${n === v.config.acordo.validadeDias ? 'selected' : ''}>${n} dia${n === 1 ? '' : 's'}</option>`).join('')}</select>`)}</div>
        <div class="pc27-res" id="pc27-calc" style="margin-bottom:10px"></div>
        ${fld('Recado para o cliente (opcional)', `<textarea class="inp" id="pc27-pob" rows="2" maxlength="400" placeholder="Por exemplo: sem juros e sem multa"></textarea>`)}
        <button class="btn" id="pc27-prop">${SV(IC.ok, 15)} Enviar a proposta ao cliente</button><p class="hint" style="margin:6px 0 0">O cliente aceita no app. Só então as faturas antigas saem e as parcelas são geradas com boleto e PIX.</p><div class="pc27-err" id="pc27-e1"></div></div>`;
    } else if (p.tipo === 'plano') {
      if (p.origem === 'NEXUM_RH') {
        const pl = (v.planos || []).find(x => x.k === d.plano) || {}, lim = v.config.limitePlano;
        principal = `<div class="pc27-box"><h4>${SV(IC.plano, 16)} Mudar o plano</h4><div class="pc27-res"><div><span>Hoje</span><b>${E(d.planoAtualNome || c.plano)} · ${brlF(d.precoAtual)}</b></div><div><span>Pedido</span><b>${E(d.planoNome)} (${E(pl.limite || d.limite || '')})</b></div><div><span>Preço do plano</span><b>${brlF(pl.cheio)}${c.fidelidade ? ` · na fidelidade ${brlF(pl.fiel)}` : ''}</b></div></div>
          ${d.plano === 'essencial' || (d.planoAtual === 'empresa' && d.plano === 'profissional') ? `<div class="pc27-av">${SV(IC.relogio, 16)} Plano menor: confira se a empresa cabe no limite (${E(pl.limite || '')}) antes de aprovar.</div>` : ''}
          ${lim ? fld('Desconto (opcional)', `<input class="inp" id="pc27-des" type="number" min="0" max="${lim}" value="0">`, `Até ${lim}%. A mensalidade nova fica em <b id="pc27-nv">${brlF(pl.cheio)}</b>.`) : `<p class="hint">Cliente no Plano Fidelidade: a mudança sai sem desconto e o NEXUM PAY usa o preço da fidelidade do plano novo.</p>`}
          <button class="btn" id="pc27-apr">${SV(IC.ok, 15)} Aprovar e mudar o plano</button><p class="hint" style="margin:6px 0 0">Muda o plano no NEXUM RH e a mensalidade no NEXUM PAY na hora. As faturas em aberto que ainda vão vencer recebem o valor novo.</p><div class="pc27-err" id="pc27-e1"></div></div>`;
        acoes._cheio = pl.cheio;
      } else {
        principal = `<div class="pc27-box"><h4>${SV(IC.plano, 16)} Mudar o plano</h4><div class="pc27-res"><div><span>Hoje</span><b>${E(d.planoAtualNome || c.plano || '—')} · ${brlF(d.precoAtual)}</b></div><div><span>O cliente quer</span><b>${E(d.planoTexto)}</b></div></div>
          <p class="hint">Combine o valor com o cliente pela mensagem antes de aprovar.</p>
          <div class="pc27-row">${fld('Nome do plano novo', `<input class="inp" id="pc27-pn" maxlength="80" value="${E(d.planoTexto)}">`)}${fld('Mensalidade nova', `<input class="inp" id="pc27-pvl" inputmode="decimal" placeholder="0,00">`)}</div>
          <div class="pc27-av">${SV(IC.relogio, 16)} Depois de aprovar, mude o plano também dentro do ${E(p.sistema)}.</div>
          <button class="btn" id="pc27-apr">${SV(IC.ok, 15)} Aprovar e mudar a mensalidade</button><div class="pc27-err" id="pc27-e1"></div></div>`;
      }
    } else if (p.tipo === 'dados') {
      const a = d.antes || {}, n = d.novo || {}, lin = (r, x, y) => `<tr class="${String(x || '') !== String(y || '') ? 'mud' : ''}"><td>${r}</td><td>${E(x || '—')}</td><td>${E(y || '—')}</td></tr>`;
      principal = `<div class="pc27-box"><h4>${SV(IC.dados, 16)} Conferir os dados de cobrança</h4><table class="pc27-cmp"><thead><tr><th></th><th>Hoje</th><th>Novo</th></tr></thead><tbody>
        ${lin('Razão social', a.razao, n.razao)}${lin('CNPJ', a.doc, n.doc)}${lin('Endereço', a.endereco, n.endereco)}${lin('E-mail de cobrança', a.email, n.email)}${lin('Responsável', (a.financeiro || {}).nome, (n.financeiro || {}).nome)}${lin('E-mail do responsável', (a.financeiro || {}).email, (n.financeiro || {}).email)}${lin('Telefone do responsável', (a.financeiro || {}).telefone, (n.financeiro || {}).telefone)}</tbody></table>
        ${String(a.doc || '') !== String(n.doc || '') ? `<div class="pc27-av">${SV(IC.relogio, 16)} O CNPJ muda: confira o cartão CNPJ antes. Depois, o cliente entra no NEXUM PAY com o CNPJ novo e as próximas cobranças saem no CNPJ novo.</div>` : ''}
        ${String(a.email || '').toLowerCase() !== String(n.email || '').toLowerCase() ? `<div class="pc27-av">${SV(IC.relogio, 16)} O e-mail muda: ele passa a receber as cobranças e o código de "Esqueci a senha". Se tiver dúvida, confirme com a empresa por telefone.</div>` : ''}
        <button class="btn" id="pc27-apr" style="margin-top:8px">${SV(IC.ok, 15)} Conferi, aprovar</button><p class="hint" style="margin:6px 0 0">Vale para todas as contratações deste CNPJ no NEXUM PAY.</p><div class="pc27-err" id="pc27-e1"></div></div>`;
    } else if (p.tipo === 'comprovante') {
      const f = d.fatura || {}, pdf = /pdf/.test(d.tipoArquivo || '');
      principal = `<div class="pc27-box"><h4>${SV(IC.comprovante, 16)} Conferir o comprovante</h4><div class="pc27-res" style="margin-bottom:10px"><div><span>Fatura</span><b>${E(f.descricao)} · ${brlF(f.valor)}</b></div><div><span>Vencimento</span><b>${dBr(f.vencimento)}</b></div><div><span>Cliente diz que pagou</span><b>${brlF(d.valor)} em ${dBr(d.data)}</b></div></div>
        <div class="pc27-arq">${v.arquivo ? (pdf ? `<button class="btn sec sm" id="pc27-pdf">Abrir o PDF do comprovante</button>` : `<a href="#" id="pc27-img" title="Abrir em tamanho grande"><img alt="Comprovante enviado pelo cliente" src="${E(v.arquivo)}"></a>`) : '<p class="hint">Sem arquivo.</p>'}</div>
        <p class="hint">Confira no extrato da conta da NEXUM se o valor entrou antes de dar a baixa.</p>
        <div class="pc27-row">${fld('Valor conferido', `<input class="inp" id="pc27-cv" inputmode="decimal" value="${String(d.valor || '').replace('.', ',')}">`)}${fld('Data do pagamento', `<input class="inp" type="date" id="pc27-cd" value="${E(d.data || isoHoje())}" max="${isoHoje()}">`)}</div>
        <button class="btn" id="pc27-apr">${SV(IC.ok, 15)} Conferi, dar a baixa</button><p class="hint" style="margin:6px 0 0">Cancela o boleto e o PIX no Asaas, dá a baixa e manda o recibo para o cliente.</p><div class="pc27-err" id="pc27-e1"></div></div>`;
    } else if (p.tipo === 'vencimento') {
      principal = `<div class="pc27-box"><h4>${SV(IC.vencimento, 16)} Trocar o dia do vencimento</h4><div class="pc27-res"><div><span>Hoje</span><b>dia ${E(d.diaAtual)}</b></div><div><span>Pedido</span><b>dia ${E(d.dia)}</b></div></div>
        <p class="hint">As faturas em aberto que ainda não venceram passam para o dia novo (com boleto novo). ${p.origem === 'NEXUM_RH' ? 'Se o dia novo for mais tarde, a licença do NEXUM RH acompanha.' : ''}</p>
        <button class="btn" id="pc27-apr">${SV(IC.ok, 15)} Aprovar a troca</button><div class="pc27-err" id="pc27-e1"></div></div>`;
    } else if (p.tipo === 'adiantado') {
      const cob = v.coberturaAgora || d.competencias || [];
      principal = `<div class="pc27-box"><h4>${SV(IC.adiantado, 16)} Pagamento adiantado</h4><div class="pc27-res"><div><span>Meses</span><b>${E(d.meses)}</b></div><div><span>Mensalidade</span><b>${brlF(d.mensal)}</b></div><div><span>Desconto</span><b>${E(d.pct)}% (${brlF(d.economia)})</b></div><div><span>Total</span><b>${brlF(d.total)}</b></div><div><span>Meses cobertos</span><b>${E(cob.map(x => x.slice(5) + '/' + x.slice(0, 4)).join(', '))}</b></div></div>
        <p class="hint">Gera uma cobrança única com boleto, PIX e cartão. Quando o cliente paga, as mensalidades desses meses ficam quitadas sozinhas.</p>
        <button class="btn" id="pc27-apr">${SV(IC.ok, 15)} Aprovar e gerar a cobrança</button><div class="pc27-err" id="pc27-e1"></div></div>`;
    }
    return `${principal}
      <div class="pc27-box"><h4>${SV(IC.msg, 16)} Falar com o cliente</h4><textarea class="inp" id="pc27-msg" rows="3" maxlength="600" placeholder="A mensagem aparece no app do cliente e vai por e-mail"></textarea>
        <label class="hint" style="display:flex;gap:6px;align-items:center;margin:6px 0"><input type="checkbox" id="pc27-esp"> Esperar a resposta do cliente</label>
        <div class="pc27-acs"><button class="btn sec sm" id="pc27-env">${SV(IC.msg, 14)} Mandar ao cliente</button><button class="btn ghost sm" id="pc27-int">${SV(IC.nota, 14)} Só nota interna</button></div><div class="pc27-err" id="pc27-e2"></div></div>
      <div class="pc27-box"><h4>${SV(IC.pessoa, 16)} Mais</h4><div class="pc27-acs">${!v.pedido.responsavel ? `<button class="btn sec sm" id="pc27-ass">Assumir o pedido</button>` : ''}<button class="btn sm" style="background:var(--bad)" id="pc27-rec">${SV(IC.x, 14)} Recusar</button></div>
        <div id="pc27-recb" style="display:none;margin-top:10px">${fld('Motivo (o cliente vê)', `<textarea class="inp" id="pc27-mot" rows="2" maxlength="500"></textarea>`)}<button class="btn sm" style="background:var(--bad)" id="pc27-recok">Recusar o pedido</button></div><div class="pc27-err" id="pc27-e3"></div></div>`;
  }
  const num = s => Number(String(s || '').replace(/\s|R\$/g, '').replace(/\.(?=\d{3}(\D|$))/g, '').replace(',', '.'));
  function ligar(md, v, depois) {
    const p = v.pedido, q = s => md.querySelector(s), id = p.id;
    const exec = async (b, corpo, errId, msgOk) => {
      const er = q('#' + errId); if (er) er.textContent = ''; const t = b.innerHTML; b.disabled = true; b.textContent = 'Aguarde…';
      try { const r = await payApi('pedidoAcao', { id, ...corpo }); log('Pedido do cliente: ' + corpo.acao, `${p.numero} · ${p.clienteNome}${r.resultado ? ' · ' + r.resultado : ''}`); toast(msgOk + (r.aviso ? ' ' + r.aviso : ''));
        const nv = await payApi('pedidoVer', { id }); desenhar(md, nv, depois); if (depois) depois(); }
      catch (e) { if (er) er.textContent = e.message; b.disabled = false; b.innerHTML = t; }
    };
    if (p.tipo === 'acordo') {
      const calc = () => {
        const marc = [...md.querySelectorAll('[data-pcfat]')].filter(x => x.checked), soma = Math.round(marc.reduce((s, x) => s + Number(x.dataset.v), 0) * 100) / 100;
        q('#pc27-soma').textContent = brlF(soma); const tot = q('#pc27-tot'); if (!tot.dataset.mexeu) tot.value = soma ? soma.toFixed(2).replace('.', ',') : '';
        const total = num(tot.value), par = +q('#pc27-par').value, vp = Math.floor(total / par * 100) / 100, ult = Math.round((total - vp * (par - 1)) * 100) / 100, desc = soma ? Math.round((1 - total / soma) * 1000) / 10 : 0;
        q('#pc27-calc').innerHTML = total > 0 ? `<div><span>Parcelas</span><b>${par === 1 ? brlF(total) + ' à vista' : `${par - 1}x ${brlF(vp)} + ${brlF(ult)}`}</b></div><div><span>Desconto</span><b style="color:${desc > v.config.limiteAcordo ? 'var(--bad)' : 'inherit'}">${desc > 0 ? desc.toLocaleString('pt-BR') + '%' : 'sem desconto'}</b></div>` : '';
        return { ids: marc.map(x => x.dataset.pcfat), total, par };
      };
      md.querySelectorAll('[data-pcfat]').forEach(x => x.onchange = calc); q('#pc27-par').onchange = calc; q('#pc27-tot').oninput = e => { e.target.dataset.mexeu = '1'; calc(); }; calc();
      q('#pc27-prop').onclick = e => { const c = calc(); if (!c.ids.length) return (q('#pc27-e1').textContent = 'Escolha as faturas do acordo.'); exec(e.currentTarget, { acao: 'proposta', faturas: c.ids, total: c.total, parcelas: c.par, primeiroVencimento: q('#pc27-pv').value, validadeDias: +q('#pc27-val').value, obs: q('#pc27-pob').value.trim() }, 'pc27-e1', 'Proposta enviada ao cliente.'); };
    }
    if (q('#pc27-conc')) q('#pc27-conc').onclick = e => { const t = q('#pc27-ctx').value.trim(); if (t.length < 5) return (q('#pc27-e1').textContent = 'Escreva o que foi feito.'); exec(e.currentTarget, { acao: 'concluir', texto: t }, 'pc27-e1', 'Pedido concluído. O cliente foi avisado.'); };
    const apr = q('#pc27-apr');
    if (apr) {
      if (q('#pc27-des')) q('#pc27-des').oninput = e => { const d = Math.max(0, Math.round(+e.target.value || 0)); q('#pc27-nv').textContent = brlF((acoes._cheio || 0) * (1 - d / 100)); };
      if (q('#pc27-img')) q('#pc27-img').onclick = e => { e.preventDefault(); const w = W.open(''); if (w) w.document.write(`<title>Comprovante ${E(p.numero)}</title><img src="${E(v.arquivo)}" style="max-width:100%">`); };
      if (q('#pc27-pdf')) q('#pc27-pdf').onclick = () => { const b = atob(v.arquivo.split(',')[1]), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); W.open(URL.createObjectURL(new Blob([u], { type: 'application/pdf' }))); };
      apr.onclick = e => {
        const corpo = { acao: 'aprovar' };
        if (p.tipo === 'plano' && p.origem === 'NEXUM_RH' && q('#pc27-des')) corpo.desconto = +q('#pc27-des').value || 0;
        if (p.tipo === 'plano' && p.origem !== 'NEXUM_RH') { corpo.planoNome = q('#pc27-pn').value.trim(); corpo.valor = num(q('#pc27-pvl').value); }
        if (p.tipo === 'comprovante') { corpo.valor = num(q('#pc27-cv').value); corpo.data = q('#pc27-cd').value; }
        const b = e.currentTarget;
        confirmar(`Aprovar o pedido ${E(p.numero)} de <b>${E(p.clienteNome)}</b>? ${E(TIPOS[p.tipo])}: ${E(p.resumo)}. Fica registrado em seu nome.`, () => setTimeout(() => {
          // a confirmação fecha a janela: abre o pedido de novo e aprova
          const md2 = modal('Pedido do cliente', '<div class="empty">Aprovando…</div>', { size: 'lg', foot: '<button class="btn sec" data-close>Fechar</button>' });
          payApi('pedidoAcao', { id, ...corpo }).then(async r => { log('Pedido do cliente: aprovar', `${p.numero} · ${p.clienteNome} · ${r.resultado || ''}`); toast('Pedido aprovado.' + (r.aviso ? ' ' + r.aviso : '')); desenhar(md2, await payApi('pedidoVer', { id }), depois); if (depois) depois(); })
            .catch(async er => { desenhar(md2, await payApi('pedidoVer', { id }).catch(() => v), depois); const x = md2.querySelector('#pc27-e1'); if (x) x.textContent = er.message; else toast(er.message, true); });
        }, 0), 'Aprovar');
      };
    }
    q('#pc27-env').onclick = e => { const t = q('#pc27-msg').value.trim(); if (t.length < 2) return (q('#pc27-e2').textContent = 'Escreva a mensagem.'); exec(e.currentTarget, { acao: 'nota', texto: t, publico: true, esperarCliente: q('#pc27-esp').checked }, 'pc27-e2', 'Mensagem enviada ao cliente.'); };
    q('#pc27-int').onclick = e => { const t = q('#pc27-msg').value.trim(); if (t.length < 2) return (q('#pc27-e2').textContent = 'Escreva a nota.'); exec(e.currentTarget, { acao: 'nota', texto: t, publico: false }, 'pc27-e2', 'Nota interna salva.'); };
    if (q('#pc27-ass')) q('#pc27-ass').onclick = e => exec(e.currentTarget, { acao: 'assumir' }, 'pc27-e3', 'Pedido assumido.');
    q('#pc27-rec').onclick = () => { q('#pc27-recb').style.display = 'block'; q('#pc27-mot').focus(); };
    q('#pc27-recok').onclick = e => { const m = q('#pc27-mot').value.trim(); if (m.length < 5) return (q('#pc27-e3').textContent = 'Escreva o motivo para o cliente.'); exec(e.currentTarget, { acao: 'recusar', motivo: m }, 'pc27-e3', 'Pedido recusado. O cliente foi avisado.'); };
  }

  /* ---------------- menu, contador e rota ---------------- */
  function badge(n, atr) {
    const b = D.querySelector('.side .nav button[data-v="pedpay"]'); if (!b) return;
    let s = b.querySelector('.bdg'); if (!s) { s = D.createElement('span'); s.className = 'bdg'; b.appendChild(s); }
    s.textContent = n ? String(n) : ''; s.title = atr ? `${atr} com o prazo vencido` : ''; if (atr) s.style.background = 'var(--bad)'; else s.style.background = '';
  }
  let contT = 0;
  async function contar() {
    if (D.hidden || !ok(() => A.user) || !podeVerPed()) return;
    try { const r = await payApi('pedidosFila', { resumo: true }); badge(r.resumo.abertos, r.resumo.atrasados); } catch (e) { }
  }
  const podeVerPed = () => ok(() => (typeof podeVer === 'function' ? podeVer('pedpay') : A.papel === 'dono'));
  if (typeof ICO === 'object') ICO.pedpay = IC.pedido;
  if (!NAV.some(n => n[0] === 'pedpay')) { let i = NAV.findIndex(n => n[0] === 'resolver'); if (i < 0) i = NAV.findIndex(n => n[0] === 'sup'); NAV.splice(i < 0 ? NAV.length : i + 1, 0, ['pedpay', 'Pedidos dos clientes']); }
  if (typeof PAPEL_NX === 'object') ['suporte', 'financeiro', 'coordenador'].forEach(k => { const l = PAPEL_NX[k] && PAPEL_NX[k][1]; if (Array.isArray(l) && !l.includes('pedpay')) l.push('pedpay'); });
  if (typeof MENU_GRUPOS !== 'undefined') { const g = MENU_GRUPOS.find(x => x[0] === 'ATENDIMENTO'); if (g && !g[1].includes('pedpay')) { let k = g[1].indexOf('resolver'); if (k < 0) k = g[1].indexOf('sup'); g[1].splice(k < 0 ? g[1].length : k + 1, 0, 'pedpay'); } }
  { const _go = go; go = function (v, ms) {
    if (v !== 'pedpay') return _go.apply(this, arguments);
    A.view = 'pedpay'; D.querySelectorAll('.side .nav button[data-v]').forEach(b => b.classList.toggle('on', b.dataset.v === 'pedpay'));
    const sd = D.getElementById('side'); if (sd) sd.classList.remove('open'); const tv = D.getElementById('t-view'); if (tv) tv.textContent = 'Pedidos dos clientes';
    const el = D.getElementById('view'); if (!el) return; el.innerHTML = ''; vFila(el); const c = D.querySelector('.content'); if (c && !ms) c.scrollTop = 0;
  }; }
  setTimeout(() => ok(() => { if (A.user && D.getElementById('view') && !D.querySelector('.side .nav button[data-v="pedpay"]') && podeVerPed() && typeof renderApp === 'function') renderApp(); }), 0);
  setTimeout(contar, 4000); contT = setInterval(contar, 120000);
  W.nxPedidosClientes = { abrir, vFila, payApi };
})();
