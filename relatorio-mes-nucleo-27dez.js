/* =====================================================================
   Relatório do mês da NEXUM: núcleo das contas e do e-mail (27/12/2026, item 4 da lista do Painel do Dono)
   O MESMO texto roda em dois lugares, para o e-mail e a prévia darem sempre os mesmos números:
   - Painel do Dono (relatorio-mes-27dez.js mostra a prévia e manda agora);
   - servidor nexumrh (worker), que manda o e-mail sozinho todo dia 1. O arquivo do servidor tem uma cópia
     deste núcleo entre as marcas ">>> núcleo do relatório do mês" e "<<< núcleo do relatório do mês".
     Mudou aqui? Rode montar.py da pasta PARTES-27-dez-meu-dia-tarefas-relatorio para copiar para o servidor.
   Só contas: não lê nem grava nada no banco.
   ===================================================================== */
var NXRM = (function () {
  'use strict';
  const VERSAO = 'RM-27-dez';
  const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  const nomeMes = m => { const [a, n] = String(m).split('-').map(Number); return `${MESES[n - 1] || ''} de ${a}`; };
  const mesAnterior = m => { const [a, n] = String(m).split('-').map(Number); return n === 1 ? `${a - 1}-12` : `${a}-${String(n - 1).padStart(2, '0')}`; };
  const ultimoDia = m => { const [a, n] = String(m).split('-').map(Number); return new Date(Date.UTC(a, n, 0)).getUTCDate(); };
  const num = v => { if (typeof v === 'number') return isFinite(v) ? v : 0; const n = parseFloat(String(v == null ? '' : v).replace(/\./g, '').replace(',', '.')); return isFinite(n) ? n : 0; };
  /* qualquer data do banco em milissegundos */
  const ms = v => { if (v == null || v === '') return null; if (typeof v === 'number') return v < 1e11 ? v * 1000 : v; if (v instanceof Date) return v.getTime(); if (typeof v.toDate === 'function') return v.toDate().getTime(); if (typeof v.seconds === 'number') return v.seconds * 1000; const s = String(v); const t = Date.parse(/^\d{4}-\d{2}-\d{2}$/.test(s) ? s + 'T12:00:00-03:00' : s); return isNaN(t) ? null : t; };
  /* dia em Brasília (UTC-3): data só com dia fica como está */
  const dia = v => { if (typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v)) return v; const t = ms(v); return t == null ? '' : new Date(t - 3 * 36e5).toISOString().slice(0, 10); };
  const noMes = (v, m) => dia(v).slice(0, 7) === m;
  const SIS = { NEXUM_RH: 'NEXUM RH', NEXUMCELL: 'NexumCell', DATACON: 'DATACON' };

  /* receita do mês: as mesmas três fontes da tela Lucro do mês (lucro-mes-27dez.js), sem contar duas vezes:
     faturas pagas do NEXUM PAY + links do Asaas pagos (cobrancas que não são fatura do PAY) + pagamentos anotados à mão
     no Painel (sem os que vieram do Asaas, cartão, link e cortesia). nexConfig/finDono.cfg pode tirar as duas últimas. */
  const cliMap = D => { const c = {}; (D.clientesPay || []).forEach(x => { c[x.id] = x; }); return c; };
  const PAGO_ASAAS = ['RECEIVED', 'CONFIRMED', 'RECEIVED_IN_CASH'];
  function receitaDe(D, m) {
    const por = {}, add = (k, v) => { por[k] = (por[k] || 0) + v; }, cfg = D.finCfg || {}, cli = cliMap(D);
    let pay = 0, asaas = 0, painel = 0, qtd = 0, cortesias = 0;
    const idsPay = new Set((D.faturas || []).map(f => f.asaas && f.asaas.id).filter(Boolean));
    (D.faturas || []).forEach(f => {
      if ((f.situacao && f.situacao !== 'PAGA') || !noMes(f.pagoData || f.pagoEm, m)) return;
      const v = num(f.valorPago != null ? f.valorPago : f.valor); if (v <= 0) return;
      pay += v; qtd++; add(SIS[f.origem || (cli[f.matricula] || {}).origem] || 'Outros (NEXUM PAY)', v);
    });
    if (cfg.somarAsaas !== false) (D.cobrancas || []).forEach(c => {
      if (!PAGO_ASAAS.includes(c.status) || !c.pagoEm || !noMes(c.pagoEm, m)) return;
      if (idsPay.has(c.id) || idsPay.has(c.asaasId) || idsPay.has(c.paymentId)) return;
      const v = num(c.valor); if (v <= 0) return; asaas += v; qtd++; add('Links do Asaas', v);
    });
    (D.pagamentos || []).forEach(p => {
      if (!noMes(p.data, m)) return;
      const v = num(p.valor);
      if (/cortesia/i.test(p.forma || '') || v === 0) { cortesias++; return; }
      if (v < 0 || cfg.somarManual === false || /^asaas_/.test(p.id || '') || /cart|link|asaas/i.test(p.forma || '')) return;
      painel += v; qtd++; add(/sele/i.test(p.plano || '') ? 'Seleção terceirizada (anotado no Painel)' : 'Anotado no Painel', v);
    });
    const r2 = x => Math.round(x * 100) / 100;
    return { total: r2(pay + asaas + painel), pay: r2(pay), asaas: r2(asaas), painel: r2(painel), qtd, cortesias, porSistema: Object.entries(por).map(([nome, valor]) => ({ nome, valor: r2(valor) })).sort((a, b) => b.valor - a.valor) };
  }

  function primeiroPagamento(D) {
    const p1 = {}, cli = cliMap(D), marca = (tid, d) => { if (!tid || !d) return; if (!p1[tid] || d < p1[tid]) p1[tid] = d; };
    (D.pagamentos || []).forEach(p => { if (num(p.valor) > 0 && !/cortesia/i.test(p.forma || '')) marca(p.tid, dia(p.data || p.registradoEm)); });
    (D.cobrancas || []).forEach(c => { if (PAGO_ASAAS.includes(c.status) && c.pagoEm && num(c.valor) > 0) marca(c.tid, dia(c.pagoEm)); });
    (D.faturas || []).forEach(f => { const c = cli[f.matricula] || {}, orig = f.origem || c.origem; if ((!f.situacao || f.situacao === 'PAGA') && orig === 'NEXUM_RH' && num(f.valorPago != null ? f.valorPago : f.valor) > 0) marca(f.origemId || c.origemId, dia(f.pagoData || f.pagoEm)); });
    return p1;
  }

  /* minutos fora do ar no mês: junta as quedas (nível "fora") que se sobrepõem */
  function noAr(status, m, agora) {
    const [a, n] = m.split('-').map(Number), ini = Date.UTC(a, n - 1, 1, 3), fimMes = Date.UTC(a, n, 1, 3), fim = Math.min(fimMes, agora);
    if (fim <= ini) return null;
    const iv = ((status && status.incidentes) || []).filter(x => x && x.nivel === 'fora').map(x => {
      const s = ms(x.em), e = x.resolvidoEm ? ms(x.resolvidoEm) : agora;
      return s == null ? null : { s: Math.max(s, ini), e: Math.min(e == null ? agora : e, fim), partes: x.partes || (x.parte ? [x.parte] : []), titulo: x.titulo || '' };
    }).filter(x => x && x.e > x.s).sort((x, y) => x.s - y.s);
    let fora = 0, cs = null, ce = null, maior = 0;
    iv.forEach(x => { maior = Math.max(maior, x.e - x.s); if (cs == null || x.s > ce) { if (cs != null) fora += ce - cs; cs = x.s; ce = x.e; } else ce = Math.max(ce, x.e); });
    if (cs != null) fora += ce - cs;
    const total = fim - ini, partes = {};
    iv.forEach(x => x.partes.forEach(p => { partes[p] = (partes[p] || 0) + (x.e - x.s); }));
    return { pct: Math.round((1 - fora / total) * 10000) / 100, minutosFora: Math.round(fora / 6e4), quedas: iv.length, maiorMin: Math.round(maior / 6e4), partes: Object.entries(partes).map(([k, v]) => ({ parte: k, min: Math.round(v / 6e4) })).sort((x, y) => y.min - x.min), parcial: fimMes > agora };
  }

  function montar(D, m, agora) {
    D = D || {}; agora = agora || Date.now();
    const ant = mesAnterior(m), ts = (D.tenants || []).filter(t => !t.robo), nomeT = id => ((ts.find(t => t.id === id) || {}).nome) || id;
    const rec = receitaDe(D, m), recAnt = receitaDe(D, ant);
    const dif = Math.round((rec.total - recAnt.total) * 100) / 100, pct = recAnt.total > 0 ? Math.round(dif / recAnt.total * 1000) / 10 : null;
    const novas = ts.filter(t => noMes(t.criadoEm, m)).map(t => ({ id: t.id, nome: t.nome || t.id, plano: t.plano || '', teste: !!t.trial })).sort((a, b) => String(a.nome).localeCompare(String(b.nome), 'pt-BR'));
    const p1 = primeiroPagamento(D);
    const viraram = Object.entries(p1).filter(([, d]) => d.slice(0, 7) === m).map(([tid, d]) => ({ id: tid, nome: nomeT(tid), dia: d, criadoEm: dia((ts.find(t => t.id === tid) || {}).criadoEm) })).filter(x => ts.some(t => t.id === x.id)).sort((a, b) => a.dia.localeCompare(b.dia));
    const cc = D.cancelamentos || [];
    const canc = cc.filter(c => ['pedido', 'saiu'].includes(c.status) && noMes(c.em, m)).map(c => ({ empresa: c.empresa || nomeT(c.tid || c.id), motivo: c.motivo || 'Motivo não registrado', detalhe: c.detalhe || '', status: c.status, origem: c.origem || '' }));
    const motivos = {}; canc.forEach(c => { motivos[c.motivo] = (motivos[c.motivo] || 0) + 1; });
    const ficaram = cc.filter(c => ['retido', 'oferta'].includes(c.status) && noMes(c.ofertaEm || c.em, m)).length, desistiram = cc.filter(c => c.status === 'desistiu' && noMes(c.desistiuEm || c.em, m)).length;
    const sup = (D.suporte || []).filter(s => noMes(s.criadoEm, m)), supAnt = (D.suporte || []).filter(s => noMes(s.criadoEm, ant)).length;
    const conc = sup.filter(s => s.status === 'concluido'), tempos = conc.map(s => (ms(s.concluidoEm) || 0) - (ms(s.criadoEm) || 0)).filter(x => x > 0);
    const tec = (D.tecFila || []).filter(c => noMes(c.criadoEm, m)), porGrav = {}; tec.forEach(c => { porGrav[c.gravidade || 'quebrada'] = (porGrav[c.gravidade || 'quebrada'] || 0) + 1; });
    const inc = (D.incidentes || []).filter(i => String(i.id || '').charAt(0) !== '_' && noMes(i.criadoEm, m));
    return {
      versao: VERSAO, mes: m, mesNome: nomeMes(m), anterior: ant, anteriorNome: nomeMes(ant), geradoEm: new Date(agora).toISOString(), parcial: m >= dia(agora).slice(0, 7),
      receita: Object.assign(rec, { anterior: recAnt.total, dif, pct }),
      empresasNovas: { n: novas.length, testes: novas.filter(x => x.teste).length, lista: novas.slice(0, 40) },
      viraramClientes: { n: viraram.length, lista: viraram.slice(0, 40) },
      cancelamentos: { n: canc.length, lista: canc.slice(0, 40), motivos: Object.entries(motivos).map(([motivo, n]) => ({ motivo, n })).sort((a, b) => b.n - a.n), ficaram, desistiram },
      chamados: { n: sup.length, anterior: supAnt, concluidos: conc.length, abertos: sup.filter(s => ['bot', 'analise'].includes(s.status || 'analise')).length, tempoMedioH: tempos.length ? Math.round(tempos.reduce((a, b) => a + b, 0) / tempos.length / 36e5 * 10) / 10 : null,
        tecnicos: tec.length, tecResolvidos: tec.filter(c => ['publicado', 'confirmado'].includes(c.etapa)).length, tecParados: porGrav.parado || 0 },
      incidentes: { n: inc.length, resolvidos: inc.filter(i => i.status === 'resolvido').length, lista: inc.slice(0, 20).map(i => ({ motivo: i.motivo || 'Incidente', empresas: (i.empresas || []).length, status: i.status || 'aberto' })) },
      noAr: noAr(D.status, m, agora)
    };
  }

  /* ---------------- e-mail (HTML com estilo na própria linha: funciona no Gmail e no Outlook) ---------------- */
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const brl = v => 'R$ ' + num(v).toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const pctTxt = v => String(v).replace('.', ',') + '%';
  const PARTE = { rh: 'NEXUM RH', portal: 'Portal do Colaborador', ponto: 'Ponto pelo rosto', rs: 'Recrutamento e Seleção', whats: 'Avisos pelo WhatsApp', pag: 'Pagamentos', site: 'Site', pay: 'NEXUM PAY', vagas: 'NEXUM Vagas', nex: 'NEX' };
  const horas = h => h == null ? '—' : h < 1 ? `${Math.max(1, Math.round(h * 60))} min` : h < 48 ? `${String(h).replace('.', ',')} h` : `${Math.round(h / 24)} dias`;
  const minTxt = mn => mn < 60 ? `${mn} min` : `${Math.floor(mn / 60)} h ${String(mn % 60).padStart(2, '0')} min`;
  function assunto(R) { return `NEXUM: resumo de ${R.mesNome}${R.parcial ? ' (até agora)' : ''}`; }
  function html(R, o) {
    o = o || {};
    const C = { navy: '#0B1D4F', azul: '#1A4FD8', txt: '#0A1733', mut: '#5B6B8C', linha: '#E3E8F2', ok: '#0F8A5F', bad: '#C81E1E', soft: '#F4F6FB' };
    const box = (tit, corpo) => `<tr><td style="padding:0 24px 18px"><table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border:1px solid ${C.linha};border-radius:12px"><tr><td style="padding:16px 18px"><div style="font-size:12px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:${C.mut};margin:0 0 8px">${tit}</div>${corpo}</td></tr></table></td></tr>`;
    const linha = (a, b, forte) => `<tr><td style="padding:6px 0;border-top:1px solid ${C.linha};font-size:14px;color:${C.txt}">${a}</td><td style="padding:6px 0;border-top:1px solid ${C.linha};font-size:14px;text-align:right;color:${C.txt};${forte ? 'font-weight:700' : ''}">${b}</td></tr>`;
    const tab = rows => `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-collapse:collapse;margin-top:8px">${rows}</table>`;
    const lista = (l, f, max) => l.length ? `<ul style="margin:8px 0 0;padding-left:18px;font-size:13.5px;color:${C.txt};line-height:1.55">${l.slice(0, max || 10).map(f).join('')}${l.length > (max || 10) ? `<li style="color:${C.mut}">e mais ${l.length - (max || 10)}</li>` : ''}</ul>` : '';
    const big = (v, sub) => `<div style="font-size:28px;font-weight:800;color:${C.txt};line-height:1.2">${v}</div>${sub ? `<div style="font-size:13.5px;color:${C.mut};margin-top:2px">${sub}</div>` : ''}`;
    const r = R.receita, comp = r.pct == null ? (r.anterior ? '' : `Sem recebimentos em ${esc(R.anteriorNome)} para comparar.`) : `<span style="color:${r.dif >= 0 ? C.ok : C.bad};font-weight:700">${r.dif >= 0 ? '+' : '−'}${pctTxt(Math.abs(r.pct))}</span> em relação a ${esc(R.anteriorNome)} (${brl(r.anterior)})`;
    const na = R.noAr;
    const kpi = (v, t, cor) => `<td width="33%" style="padding:10px 8px;text-align:center;background:${C.soft};border-radius:10px"><div style="font-size:22px;font-weight:800;color:${cor || C.txt}">${v}</div><div style="font-size:12px;color:${C.mut}">${t}</div></td>`;
    return `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(assunto(R))}</title></head>
<body style="margin:0;padding:0;background:#EEF2F9;font-family:Arial,Helvetica,sans-serif"><table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#EEF2F9"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="640" cellspacing="0" cellpadding="0" style="width:100%;max-width:640px;background:#ffffff;border-radius:16px;overflow:hidden">
<tr><td style="background:${C.navy};background-image:linear-gradient(125deg,${C.navy},${C.azul});padding:24px;color:#ffffff"><div style="font-size:13px;font-weight:700;letter-spacing:.12em;color:#AFC4F5">NEXUM · RESUMO DO MÊS</div><div style="font-size:24px;font-weight:800;margin-top:6px">${esc(R.mesNome.charAt(0).toUpperCase() + R.mesNome.slice(1))}</div>${R.parcial ? `<div style="font-size:13px;color:#D6E2FF;margin-top:4px">Mês ainda em andamento: números até ${esc(new Date(new Date(R.geradoEm).getTime() - 3 * 36e5).toISOString().slice(0, 10).split('-').reverse().join('/'))}.</div>` : ''}</td></tr>
<tr><td style="padding:20px 24px 14px"><table role="presentation" width="100%" cellspacing="6" cellpadding="0"><tr>${kpi(R.empresasNovas.n, 'empresas novas')}${kpi(R.viraramClientes.n, 'testes viraram clientes', C.ok)}${kpi(R.cancelamentos.n, 'cancelamentos', R.cancelamentos.n ? C.bad : '')}</tr></table></td></tr>
${box('Receita', big(brl(r.total), comp) + (r.porSistema.length ? tab(r.porSistema.map(x => linha(esc(x.nome), brl(x.valor))).join('') + linha('Total recebido', brl(r.total), true)) : `<p style="margin:8px 0 0;font-size:13.5px;color:${C.mut}">Nenhum recebimento registrado no mês.</p>`) + `<p style="margin:8px 0 0;font-size:12px;color:${C.mut}">Faturas pagas no NEXUM PAY (${brl(r.pay)}), links do Asaas pagos (${brl(r.asaas)}) e pagamentos anotados no Painel (${brl(r.painel)}), as mesmas contas da tela Lucro do mês.${r.cortesias ? ` ${r.cortesias} cortesia${r.cortesias > 1 ? 's' : ''} (sem valor) no mês.` : ''}</p>`)}
${box('Clientes', `<div style="font-size:14.5px;color:${C.txt}"><b>${R.empresasNovas.n} empresa${R.empresasNovas.n === 1 ? ' nova' : 's novas'}</b>${R.empresasNovas.testes ? `, ${R.empresasNovas.testes} em teste grátis` : ''}</div>${lista(R.empresasNovas.lista, x => `<li>${esc(x.nome)}${x.teste ? ` <span style="color:${C.mut}">(teste)</span>` : ''}</li>`)}
  <div style="font-size:14.5px;color:${C.txt};margin-top:14px"><b>${R.viraramClientes.n} teste${R.viraramClientes.n === 1 ? ' virou cliente' : 's viraram clientes'}</b> <span style="color:${C.mut}">(primeiro pagamento no mês)</span></div>${lista(R.viraramClientes.lista, x => `<li>${esc(x.nome)} <span style="color:${C.mut}">em ${esc(x.dia.split('-').reverse().slice(0, 2).join('/'))}</span></li>`)}
  <div style="font-size:14.5px;color:${C.txt};margin-top:14px"><b>${R.cancelamentos.n} cancelamento${R.cancelamentos.n === 1 ? '' : 's'}</b>${R.cancelamentos.ficaram ? ` · ${R.cancelamentos.ficaram} ficaram com a oferta` : ''}${R.cancelamentos.desistiram ? ` · ${R.cancelamentos.desistiram} desistiram de cancelar` : ''}</div>${lista(R.cancelamentos.lista, x => `<li><b>${esc(x.empresa)}</b>: ${esc(x.motivo)}${x.detalhe ? ` <span style="color:${C.mut}">(${esc(String(x.detalhe).slice(0, 140))})</span>` : ''}${x.status === 'saiu' ? ` <span style="color:${C.mut}">· saiu sem avisar</span>` : ''}</li>`, 15)}
  ${R.cancelamentos.motivos.length > 1 ? `<p style="margin:8px 0 0;font-size:12.5px;color:${C.mut}">Motivos: ${R.cancelamentos.motivos.map(x => `${esc(x.motivo)} (${x.n})`).join(' · ')}</p>` : ''}`)}
${box('Atendimento', tab(linha('Chamados do suporte', `${R.chamados.n}${R.chamados.anterior || R.chamados.n ? ` <span style="color:${C.mut};font-weight:400">(${R.chamados.anterior} em ${esc(R.anteriorNome.split(' ')[0])})</span>` : ''}`, true) + linha('Concluídos', R.chamados.concluidos) + linha('Ainda em aberto', R.chamados.abertos) + linha('Tempo médio até concluir', horas(R.chamados.tempoMedioH)) + linha('Chamados técnicos', `${R.chamados.tecnicos}${R.chamados.tecParados ? ` (${R.chamados.tecParados} com sistema parado)` : ''}`) + linha('Chamados técnicos corrigidos', R.chamados.tecResolvidos) + linha('Incidentes (mesmo problema em várias empresas)', `${R.incidentes.n}${R.incidentes.n ? ` · ${R.incidentes.resolvidos} resolvido${R.incidentes.resolvidos === 1 ? '' : 's'}` : ''}`))
  + lista(R.incidentes.lista, x => `<li>${esc(x.motivo)} <span style="color:${C.mut}">(${x.empresas} empresa${x.empresas === 1 ? '' : 's'}, ${x.status === 'resolvido' ? 'resolvido' : x.status === 'descartado' ? 'descartado' : 'aberto'})</span></li>`, 6))}
${box('Sistemas no ar', na ? big(pctTxt(na.pct.toFixed(2)), na.quedas ? `${na.quedas} queda${na.quedas === 1 ? '' : 's'} registrada${na.quedas === 1 ? '' : 's'} pelo Monitor, ${minTxt(na.minutosFora)} fora do ar no total. A maior durou ${minTxt(na.maiorMin)}.` : 'Nenhuma queda registrada pelo Monitor no mês.') + (na.partes.length ? lista(na.partes, x => `<li>${esc(PARTE[x.parte] || x.parte)}: ${minTxt(x.min)}</li>`, 6) : '') : `<p style="margin:0;font-size:13.5px;color:${C.mut}">Sem dados do Monitor para este mês.</p>`)}
<tr><td style="padding:4px 24px 24px;font-size:12px;color:${C.mut};line-height:1.5">${o.rodape ? esc(o.rodape) : 'Resumo gerado sozinho pelo servidor do NEXUM RH no dia 1 de cada mês.'} Para mudar quem recebe ou desligar: Painel do Dono &gt; Relatório do mês.</td></tr>
</table></td></tr></table></body></html>`;
  }
  return { VERSAO, montar, html, assunto, nomeMes, mesAnterior, dia, ms, num, ultimoDia };
})();
if (typeof window !== 'undefined') window.NXRM = NXRM;
