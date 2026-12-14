/* Painel do Dono - Escala 5x2: clientes que ainda têm funcionários fora da regra (EC 141/2026).
   Desde 16/12/2026: até 42 horas por semana e no máximo 5 dias de trabalho (duas folgas). A partir de 16/12/2027: 40 horas.
   Lê o cadastro de escalas e os funcionários de cada empresa (só o dono lê esses dados) e mostra quem ligar primeiro.
   A conta é a mesma do NEXUM RH (escala do funcionário, escala padrão da empresa e escala que vale em cada data). */
(function () {
  'use strict';
  if (typeof G57 === 'undefined' || typeof PAI57 === 'undefined') return;
  const INI42 = '2026-12-16', INI40 = '2027-12-16';
  const hmMin5 = (h) => { const [a, b] = String(h || '0:0').split(':').map(Number); return (a || 0) * 60 + (b || 0); };
  const turnoMin5 = (t) => { let e = hmMin5(t.sai) - hmMin5(t.ent); if (e <= 0) e += 1440; return Math.max(0, e - (+t.int || 0)); };
  const T = (a, e, o = 60) => ({ ent: a, sai: e, int: o });
  // mesmas escalas prontas do NEXUM RH (quando a empresa não cadastrou as próprias)
  const PADRAO = [
    { id: 'padrao44', nome: 'Seg a sex 8h + sábado 4h', tipo: 'semanal', dias: [null, T('08:00', '17:00'), T('08:00', '17:00'), T('08:00', '17:00'), T('08:00', '17:00'), T('08:00', '17:00'), T('08:00', '12:00', 0)] },
    { id: 'segsex', nome: 'Seg a sex 8h48 (sábado livre)', tipo: 'semanal', dias: [null, T('08:00', '17:48'), T('08:00', '17:48'), T('08:00', '17:48'), T('08:00', '17:48'), T('08:00', '17:48'), null] },
    { id: 'seisum', nome: '6x1, seg a sáb 7h20', tipo: 'semanal', dias: [null, T('08:00', '16:20'), T('08:00', '16:20'), T('08:00', '16:20'), T('08:00', '16:20'), T('08:00', '16:20'), T('08:00', '16:20')] },
    { id: 'doze36', nome: '12x36, 07:00 às 19:00', tipo: '12x36', ent: '07:00', sai: '19:00', int: 60 },
    { id: 'cincodois42', nome: '5x2, seg a sex 8h24 (42h)', tipo: 'semanal', dias: [null, T('08:00', '17:24'), T('08:00', '17:24'), T('08:00', '17:24'), T('08:00', '17:24'), T('08:00', '17:24'), null] },
    { id: 'cincodois40', nome: '5x2, seg a sex 8h (40h)', tipo: 'semanal', dias: [null, T('08:00', '17:00'), T('08:00', '17:00'), T('08:00', '17:00'), T('08:00', '17:00'), T('08:00', '17:00'), null] },
  ];
  const semanal = (e) => (e.tipo === '12x36' ? Math.round(3.5 * turnoMin5(e)) : (e.dias || []).reduce((s, d) => s + (d ? turnoMin5(d) : 0), 0));
  const limite = (d) => (d >= INI40 ? 2400 : d >= INI42 ? 2520 : 2640);
  const foraRegra = (e, d) => !!e && (semanal(e) > limite(d) || (e.tipo !== '12x36' && (e.dias || []).filter(Boolean).length > 5));
  const hojeIso = () => { const h = new Date(); return `${h.getFullYear()}-${String(h.getMonth() + 1).padStart(2, '0')}-${String(h.getDate()).padStart(2, '0')}`; };
  const ref = () => (hojeIso() < INI42 ? INI42 : hojeIso());
  function escalaNaData(c, cfg, d) {
    const h = (c.escalaHist || []).filter((x) => x && x.esc && x.ate && d <= x.ate).sort((a, b) => a.ate.localeCompare(b.ate))[0];
    if (h) return h.esc;
    const l = cfg.escalas && cfg.escalas.length ? cfg.escalas : PADRAO;
    return l.find((e) => e.id === c.escalaId) || l.find((e) => e.id === cfg.escalaPadrao) || l[0];
  }
  A.x5 = A.x5 || {};
  async function medir(t) {
    const [cs, co] = await Promise.all([FB.db.doc(`tenants/${t.id}/meta/config`).get().catch(() => null), FB.db.collection(`tenants/${t.id}/colab`).get()]);
    let cfg = cs && cs.exists ? cs.data() : {}; if (typeof cfg.v === 'string') { try { cfg = JSON.parse(cfg.v); } catch (e) { cfg = {}; } }
    const d = ref(), lista = co.docs.map((x) => x.data()).filter((c) => c.status !== 'desligado' && c.status !== 'admissao' && c.tipo !== 'pj' && c.tipo !== 'estagio');
    const fora = lista.filter((c) => foraRegra(escalaNaData(c, cfg, d), d));
    const s2206 = lista.filter((c) => c.x5x2 && c.x5x2.data && !((c.esocial || {})[`S-2206:${c.x5x2.data}:escala`])).length;
    return { total: lista.length, fora: fora.length, nomes: fora.slice(0, 3).map((c) => c.nome), trocados: lista.filter((c) => c.x5x2).length, s2206, em: Date.now() };
  }
  async function vX5(el) {
    const ts = A.tenants.filter((t) => !t.bloqueado);
    el.innerHTML = `<section class="panel"><div class="row" style="gap:10px;flex-wrap:wrap"><div style="flex:1;min-width:240px"><h2 style="margin:0 0 4px">Escala 5x2: clientes com funcionários fora da regra</h2><p class="hint" style="margin:0">${hojeIso() < INI42 ? 'A partir de' : 'Desde'} 16/12/2026, a jornada vai até 42 horas por semana, com duas folgas. Ligue antes de a fiscalização chegar: no NEXUM RH, o Assistente da 5x2 troca a escala em lote, manda o aditivo e gera o S-2206 (prazo do governo: 15/01/2027).</p></div><button class="btn sec" id="x5-at">Atualizar</button></div></section><div id="x5-b"><div class="panel empty">Lendo as empresas…</div></div>`;
    $('#x5-at', el).onclick = () => { A.x5 = {}; vX5(el); };
    for (const t of ts) if (!A.x5[t.id] || Date.now() - A.x5[t.id].em > 10 * 60000) { try { A.x5[t.id] = await medir(t); } catch (e) { A.x5[t.id] = { erro: true, em: Date.now() }; } }
    if (A.view !== 'x5x2') return;
    const l = ts.map((t) => ({ t, m: A.x5[t.id] || { erro: true } })), atras = l.filter((x) => x.m.fora > 0).sort((a, b) => b.m.fora - a.m.fora), pend = l.filter((x) => !x.m.fora && x.m.s2206 > 0), erro = l.filter((x) => x.m.erro);
    const msg = (x) => `Olá! Aqui é da NEXUM RH. A escala 5x2 vale ${hojeIso() < INI42 ? 'a partir de' : 'desde'} 16/12 e vi que ${x.m.fora} funcionário${x.m.fora > 1 ? 's' : ''} da ${x.t.nome} ainda ${x.m.fora > 1 ? 'estão' : 'está'} numa escala acima de 42 horas ou com mais de 5 dias por semana. No NEXUM RH, o Assistente da 5x2 troca as escalas de uma vez e já gera o aditivo e o arquivo do eSocial. Posso te ajudar agora?`;
    const linha = (x) => `<tr><td><b>${esc(x.t.nome)}</b><div class="hint">${esc(situacao(x.t).rot)}</div></td><td class="n"><b>${x.m.fora}</b> de ${x.m.total}</td><td class="hint">${x.m.nomes.map(esc).join(', ')}${x.m.fora > 3 ? ' e outros' : ''}</td><td class="n">${x.m.s2206 || 0}</td>
      <td class="n" style="white-space:nowrap">${soDig(x.t.telefone).length >= 10 ? `<a class="btn sm" target="_blank" rel="noopener" href="https://wa.me/55${soDig(x.t.telefone)}?text=${encodeURIComponent(msg(x))}">WhatsApp</a> ` : ''}<button class="btn ghost sm" data-x5t="${esc(x.t.id)}">Ficha</button></td></tr>`;
    $('#x5-b', el).innerHTML = `<div class="kpis" style="margin-bottom:14px"><div class="kpi"><b style="color:var(--bad)">${atras.length}</b><span>empresas com gente fora da regra</span></div><div class="kpi"><b>${atras.reduce((s, x) => s + x.m.fora, 0)}</b><span>funcionários fora da regra</span></div><div class="kpi"><b>${pend.length}</b><span>empresas em dia com S-2206 pendente</span></div><div class="kpi"><b style="color:var(--ok)">${l.length - atras.length - pend.length - erro.length}</b><span>em dia</span></div></div>
<section class="panel"><h2 style="margin:0 0 8px">Ligar primeiro</h2><div class="tbl-wrap"><table><thead><tr><th>Empresa</th><th class="n">Fora da regra</th><th>Quem</th><th class="n">S-2206 pendentes</th><th></th></tr></thead><tbody>${atras.map(linha).join('') || '<tr><td colspan="5" class="hint">Nenhuma empresa com funcionário fora da regra.</td></tr>'}</tbody></table></div></section>
${pend.length ? `<section class="panel"><h2 style="margin:0 0 8px">Escalas trocadas, S-2206 ainda não marcado como enviado</h2><div class="tbl-wrap"><table><thead><tr><th>Empresa</th><th class="n">Fora da regra</th><th>Quem</th><th class="n">S-2206 pendentes</th><th></th></tr></thead><tbody>${pend.map(linha).join('')}</tbody></table></div></section>` : ''}
${erro.length ? `<p class="hint">Não foi possível ler ${erro.length} empresa${erro.length > 1 ? 's' : ''}: ${erro.map((x) => esc(x.t.nome)).join(', ')}.</p>` : ''}
<p class="note">A conta usa a escala de cada funcionário na data de hoje (ou em 16/12/2026, antes disso). Não entram desligados, PJ e estagiários.</p>`;
    $$('[data-x5t]', el).forEach((b) => { b.onclick = () => detalhes(tById(b.dataset.x5t)); });
  }
  G57.saude.abas.push(['x5x2', 'Escala 5x2', (el) => vX5(el)]);
  PAI57.x5x2 = 'saude';
  window.nxX5Adm = { foraRegra, escalaNaData, medir };
})();
