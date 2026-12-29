// 27/12: rodízio das conversas, pausa, retorno agendado, passagem de turno e produtividade (crm-equipe-27dez.js)
import { abrir, espera } from './lib2.mjs';
const R = []; const ok = (n, c, x = '') => { const l = `${c ? 'OK  ' : 'FALHA'} ${n} ${x}`; R.push(l); console.log(l); };
const shot = async (p, n) => { await p.evaluate(() => document.querySelectorAll('#toast > div').forEach(x => x.remove())); await p.screenshot({ path: `m2/${n}${W < 600 ? '-cel' : ''}.png` }); };
const W = process.env.W ? +process.env.W : 1366;
const ISO = `const _m = x => new Date(Date.now() - x * 60000).toISOString();`;
const BASE = `${ISO}
  S0['retornos/r1'].uid = 'dono'; S0['retornos/r2'].uid = 'dono';
  S0['plataforma/equipe'].membros['zed@nexum.com'] = { nome: 'Zed Alves', papel: 'comercial', ativo: true };
  S0['plataforma/presenca']['u-bruno'] = { nome: 'Bruno Lima', email: 'bruno@nexum.com', papel: 'suporte', status: 'disponivel', vivoEm: _m(0) };
  S0['wa_conversas/n_5545933334444/msgs/m1'] = { de: 'cliente', t: 'O ponto não abre no celular. Pode me chamar segunda às 10h?', em: _m(5) };
  S0['wa_conversas/n_5545933334444'].ultimaMsg = 'O ponto não abre no celular. Pode me chamar segunda às 10h?'; S0['wa_conversas/n_5545933334444'].ultimaDe = 'cliente'; S0['wa_conversas/n_5545933334444'].ultimaDoCliente = _m(5); S0['wa_conversas/n_5545933334444'].triadoEm = _m(20);
  S0['wa_conversas/n_5545988887777/msgs/m1'] = { de: 'cliente', t: 'Recebi a cobrança, pode mandar o PIX?', em: _m(75) };
  S0['wa_conversas/n_5545900009999'] = { numero: '5545900009999', nome: 'Gabi Modas', coluna: 'fim', fila: 'vendas', etapa: 'finalizado', ultimaMsg: 'Obrigada!', ultimaDe: 'cliente', atualizadoEm: _m(30), criadoEm: _m(300), triadoEm: _m(200), finalizadoEm: _m(40), atendente: 'Ana Souza', atendenteEmail: 'ana@nexum.com', resp1: { em: _m(190), min: 10, por: 'Ana Souza', porEmail: 'ana@nexum.com' }, avaliacao: { nota: 5, em: _m(35) } };
  S0['suporte/2610289999'] = { protocolo: '2610289999', nome: 'Rita Vida', empresa: 'Farmácia Vida', tid: 't5', origem: 'rh', status: 'concluido', atualizadoEm: _m(60), criadoEm: _m(180), concluidoEm: _m(60), concluidoPor: 'bruno@nexum.com', atendente: 'Bruno Lima', atendenteEmail: 'bruno@nexum.com', resp1: { em: _m(170), min: 4, por: 'Bruno Lima', porEmail: 'bruno@nexum.com' }, avaliacao: { nota: 4, em: _m(50) }, msgs: [{ id: 'a', de: 'rh', t: 'Esqueci a senha', em: _m(180) }, { id: 'b', de: 'dono', t: 'Te mandei o link.', em: _m(170), por: 'Bruno Lima' }] };`;
const IA = `window.__iaFake = async (msgs) => 'Situação de cada conversa:\\n- **João Sol**: pediu o PIX da mensalidade, falta mandar.\\nPrometido aos clientes:\\n- João Sol: mandar o PIX ainda hoje.';`;
async function rodar(U, extra) {
  const r = await abrir({ user: U, w: W, h: 860, antes: BASE + IA + (extra || '') });
  await r.p.evaluate(() => { groq = (m, x) => window.__iaFake(m, x); });
  return r;
}
const so = e => e.filter(x => !/404|Failed/.test(x));
const db = (p, k) => p.evaluate(k => JSON.parse(JSON.stringify(window.__DB[k] || null)), k);

/* ---------------- unidade: leitura da data ---------------- */
{
  const { b, p, erros } = await rodar({ email: 'wevellenerrera21@gmail.com', uid: 'dono' }, `S0['plataforma/crm'].rodizio = { ativo: false };`);
  const r = await p.evaluate(() => { const base = new Date(2026, 11, 23, 15, 0); /* quarta 15h */ const f = t => { const q = CRM_EQ27.lerQuando(t, base); return q ? q.quando.toISOString() : null; }; const L = d => new Date(d).toISOString();
    return { seg: f('pode me chamar segunda às 10h') === L(new Date(2026, 11, 28, 10, 0)), am: f('me liga amanhã de manhã') === L(new Date(2026, 11, 24, 9, 0)), dia: f('me retorna dia 5 às 14:30') === L(new Date(2027, 0, 5, 14, 30)), hora: f('me chama às 16h') === L(new Date(2026, 11, 23, 16, 0)), cedo: f('me chama às 9h') === L(new Date(2026, 11, 24, 9, 0)), barra: f('me liga 30/12 às 11 horas') === L(new Date(2026, 11, 30, 11, 0)), tarde: f('amanhã à tarde') === L(new Date(2026, 11, 24, 14, 0)), nada: f('obrigado pela ajuda') === null, sexta: f('sexta-feira 8h30') === L(new Date(2026, 11, 25, 8, 30)) }; });
  Object.entries(r).forEach(([k, v]) => ok('lê a data: ' + k, v));
  ok('rodízio desligado não distribui', await p.evaluate(async () => { await CRM_EQ27.rodizio(); await new Promise(r => setTimeout(r, 300)); return !window.__DB['leads/l1'].atendenteEmail; }));
  ok('sem erros (unidade)', !so(erros).length, so(erros).join(' | ').slice(0, 300));
  await b.close();
}

/* ---------------- proprietária: rodízio, pausa, retorno, passagem, produtividade ---------------- */
{
  const { b, p, erros } = await rodar({ email: 'wevellenerrera21@gmail.com', uid: 'dono' });
  await espera(2500);
  const l1 = await db(p, 'leads/l1'), w3 = await db(p, 'wa_conversas/n_5545933334444'), s1 = await db(p, 'suporte/2610284625'), w8 = await db(p, 'wa_conversas/n_5545988887777');
  ok('lead novo foi para Ana (comercial disponível)', l1.atendenteEmail === 'ana@nexum.com' && l1.atribuidoPor === 'rodizio' && l1.status === 'novo', JSON.stringify(l1).slice(0, 200));
  ok('suporte do RH foi para Bruno', w3.atendenteEmail === 'bruno@nexum.com' && s1.atendenteEmail === 'bruno@nexum.com', `${w3.atendenteEmail} ${s1.atendenteEmail}`);
  ok('fila sem ninguém disponível fica sem responsável', !w8.atendenteEmail);
  ok('proprietária fora do rodízio por padrão', l1.atendenteEmail !== 'wevellenerrera21@gmail.com');
  ok('registro na conversa do WhatsApp', await p.evaluate(() => Object.entries(window.__DB).some(([k, v]) => k.startsWith('wa_conversas/n_5545933334444/msgs/') && /distribuída para Bruno Lima pelo rodízio/.test(v.t || ''))));
  ok('menu tem o grupo Equipe', await p.evaluate(() => !!document.querySelector('#nav #nv-rz27') && !!document.querySelector('#nav #nv-tn27') && !!document.querySelector('#nav #nv-pd27') && /LIGADO/.test(document.querySelector('#nv-rz27').textContent)));
  /* a menor carga recebe: Bruno já tem 2, Ana tem 2 (Rafael + lead); nova conversa de vendas com Zed indisponível vai para Ana */
  ok('nada mais a distribuir depois da rodada', await p.evaluate(() => CRM_EQ27.plano().length === 0));
  /* pausa de Bruno: nova conversa do RH espera; quando a pausa acaba, ele recebe */
  await p.evaluate(() => { const ate = new Date(Date.now() + 30 * 60000).toISOString(); window.__DB['plataforma/presenca']['u-bruno'] = { ...window.__DB['plataforma/presenca']['u-bruno'], status: 'pausa', pausa: { motivo: 'almoco', nome: 'Almoço', ate }, vivoEm: new Date().toISOString() };
    window.__DB['wa_conversas/n_5545977771111'] = { numero: '5545977771111', nome: 'Loja Nova Cell', coluna: 'rh', fila: 'rh', etapa: 'fila', ultimaMsg: 'Como cadastro funcionário?', ultimaDe: 'cliente', naoLidas: 1, atualizadoEm: new Date().toISOString(), criadoEm: new Date().toISOString(), triadoEm: new Date().toISOString() };
    FB.db.doc('plataforma/presenca').set({}, { merge: true }); });
  await espera(2200); await p.evaluate(() => CRM_EQ27.rodizio()); await espera(400);
  ok('em pausa não recebe', !(await db(p, 'wa_conversas/n_5545977771111')).atendenteEmail);
  ok('equipe mostra a pausa', await p.evaluate(() => { abrirEquipe(); const t = document.querySelector('#eq-lista').textContent; fechar(); return /Almoço até/.test(t) && /Rodízio ligado/.test(t); }));
  await p.evaluate(() => { window.__DB['plataforma/presenca']['u-bruno'].pausa.ate = new Date(Date.now() - 60000).toISOString(); FB.db.doc('plataforma/presenca').set({}, { merge: true }); });
  await espera(600); await p.evaluate(() => CRM_EQ27.rodizio()); await espera(500);
  ok('pausa acabou: volta a receber', (await db(p, 'wa_conversas/n_5545977771111')).atendenteEmail === 'bruno@nexum.com');
  /* minha pausa pelo menu do status */
  await p.evaluate(() => document.querySelector('#nv-st').click()); await espera(300);
  ok('menu de status com pausas', await p.evaluate(() => { const m = document.querySelector('.rz27-menu'); return !!m && /Almoço/.test(m.textContent) && /Reunião/.test(m.textContent) && /Treinamento/.test(m.textContent) && /Outra pausa/.test(m.textContent); }));
  await shot(p, 'e01-menu-pausa');
  await p.evaluate(() => document.querySelector('.rz27-menu [data-p="almoco"]').click()); await espera(700);
  const pr = await db(p, 'plataforma/presenca');
  ok('pausa gravada com motivo e hora', pr.dono && pr.dono.status === 'pausa' && pr.dono.pausa && pr.dono.pausa.motivo === 'almoco' && Date.parse(pr.dono.pausa.ate) > Date.now() + 50 * 60000, JSON.stringify(pr.dono));
  ok('pé do menu mostra até quando', await p.evaluate(() => /Almoço até/.test(document.querySelector('#nv-st').textContent)));
  await p.evaluate(() => { CRM_EQ27.E.pausa.ate = new Date(Date.now() - 1000).toISOString(); CRM_EQ27.checarPausa(); }); await espera(600);
  ok('fim da pausa: volta sozinho para Disponível', (await db(p, 'plataforma/presenca')).dono.status === 'disponivel' && (await db(p, 'plataforma/presenca')).dono.pausa === null);
  /* retorno vencido sobe para o topo, com o lembrete e a mensagem pronta */
  await p.evaluate(() => { C.f.fila = 'todas'; C.f.canal = 'todos'; C.f.meus = false; C.f.etapa = 'abertos'; C.f.q = ''; if (C.f.sis) C.f.sis = 'todos'; desenhar(); }); await espera(500);
  ok('conversa com retorno vencido no topo', await p.evaluate(() => { const x = document.querySelector('#lst [data-it]'); return x && x.dataset.it === 'wa:n_5545988887777' && !!x.querySelector('.rz27-rt'); }), await p.evaluate(() => [...document.querySelectorAll('#lst [data-it]')].slice(0, 3).map(x => x.dataset.it).join(',')));
  ok('lembrete com a mensagem pronta', await p.evaluate(() => { const c = document.querySelector('.lbr-c[data-rz27="r1"]'); return !!c && /Oi, João!/.test(c.textContent) && !!c.querySelector('[data-l="msg"]'); }));
  await shot(p, 'e02-retorno-topo-lembrete');
  await p.evaluate(() => document.querySelector('.lbr-c[data-rz27="r1"] [data-l="msg"]').click()); await espera(900);
  ok('abre a conversa com a mensagem no campo', await p.evaluate(() => C.sel === 'wa:n_5545988887777' && /^Oi, João! Conforme combinamos/.test(document.querySelector('#cp-t').value)), await p.evaluate(() => (document.querySelector('#cp-t') || {}).value));
  await p.evaluate(() => document.querySelector('#cp-e').click()); await espera(1200);
  const r1 = await db(p, 'retornos/r1'), w8b = await db(p, 'wa_conversas/n_5545988887777');
  ok('responder conclui o retorno', r1.feito === true && r1.feitoAo === 'responder');
  ok('primeira resposta gravada na conversa', w8b.resp1 && w8b.resp1.porEmail === 'wevellenerrera21@gmail.com' && typeof w8b.resp1.min === 'number', JSON.stringify(w8b.resp1));
  ok('saiu do topo depois de feito', await p.evaluate(() => !document.querySelector('#lst .rz27-rt')));
  /* cliente pediu retorno: faixa e janela já com a data */
  await p.evaluate(() => abrir('wa:n_5545933334444')); await espera(1000);
  ok('faixa "o cliente pediu retorno"', await p.evaluate(() => { const f = document.querySelector('#rz27-pd'); return !!f && /segunda|\bseg,/.test(f.textContent) && f.nextElementSibling && f.nextElementSibling.id === 'cp'; }), await p.evaluate(() => (document.querySelector('#rz27-pd') || {}).textContent));
  await shot(p, 'e03-faixa-pedido');
  await p.evaluate(() => document.querySelector('#rz27-pd [data-pd="ag"]').click()); await espera(400);
  ok('janela sugere segunda às 10h', await p.evaluate(() => { const v = document.querySelector('#rt-q').value, d = new Date(v); return d.getDay() === 1 && d.getHours() === 10 && d.getMinutes() === 0 && d > new Date() && !!document.querySelector('.rz27-sug') && !!document.querySelector('#rz27-m'); }), await p.evaluate(() => document.querySelector('#rt-q').value));
  await shot(p, 'e04-agendar-retorno');
  await p.evaluate(() => { document.querySelector('#rz27-m').value = 'Oi, {nome}! Voltando sobre o ponto no celular.'; document.querySelector('#rt-ok').click(); }); await espera(700);
  const nr = await p.evaluate(() => Object.entries(window.__DB).filter(([k, v]) => k.startsWith('retornos/') && v.origemCrm === 'wa:n_5545933334444').map(([, v]) => v));
  ok('retorno salvo com a mensagem e o pedido', nr.length === 1 && /Voltando sobre o ponto/.test(nr[0].msg) && /segunda às 10h/.test(nr[0].pedidoCliente) && new Date(nr[0].quando).getDay() === 1, JSON.stringify(nr[0] || {}).slice(0, 250));
  ok('faixa some depois de agendar', await p.evaluate(() => { desenharMsgs(); return !document.querySelector('#rz27-pd'); }));
  /* Assumir: a proprietária pode */
  ok('proprietária pode assumir', await p.evaluate(async () => { const i = itens().find(x => x.key === 'wa:n_5545988887777'); await assumir(i); await new Promise(r => setTimeout(r, 400)); return window.__DB['wa_conversas/n_5545988887777'].atendenteEmail === 'wevellenerrera21@gmail.com'; }));
  /* passagem de turno */
  await p.evaluate(() => { fechar(); document.querySelector('#nv-tn27').click(); }); await espera(400);
  ok('janela da passagem de turno', await p.evaluate(() => /Fazer a minha passagem/.test(document.querySelector('#mr').textContent)));
  await p.evaluate(() => document.querySelector('#rz27-tn').click()); await espera(1500);
  const tt = await p.evaluate(() => (document.querySelector('#rz27-tt') || {}).value || '');
  ok('IA montou a passagem', /Ficou aberto/.test(tt) && /Retornos marcados/.test(tt) && /Prometido aos clientes/.test(tt) && /mandar o PIX/.test(tt) && !/\*\*/.test(tt), tt.slice(0, 300));
  ok('coordenação escolhe toda a equipe', await p.evaluate(() => document.querySelectorAll('[data-te]').length === 2));
  await shot(p, 'e05-passagem-turno');
  await p.evaluate(() => { document.querySelector('#rz27-tx').value = 'Padaria Sol manda o comprovante até 10h.'; document.querySelector('#rz27-tsv').click(); }); await espera(700);
  const tn = Object.values((await db(p, 'plataforma/crm')).turnos || {});
  ok('passagem salva para o próximo turno', tn.length === 1 && /Ficou aberto/.test(tn[0].texto) && /comprovante/.test(tn[0].recado) && tn[0].porEmail === 'wevellenerrera21@gmail.com', JSON.stringify(tn).slice(0, 200));
  /* produtividade */
  await p.evaluate(() => document.querySelector('#nv-pd27').click()); await espera(1200);
  const pd = await p.evaluate(() => [...document.querySelectorAll('.rz27-tb tbody tr')].map(r => r.dataset.pe + '|' + [...r.cells].map(c => c.textContent.trim()).join('|')));
  ok('produtividade com a equipe toda', pd.some(x => x.startsWith('ana@nexum.com')) && pd.some(x => x.startsWith('bruno@nexum.com')), pd.join(' ; '));
  ok('Ana: finalizado, 1ª resposta 10 min, nota 5', pd.some(x => x.startsWith('ana@nexum.com') && /\|[1-9]\|/.test(x) && /10 min/.test(x) && /5 \(1\)/.test(x)), pd.find(x => x.startsWith('ana')));
  ok('Bruno: 1ª resposta 4 min, nota 4', pd.some(x => x.startsWith('bruno@nexum.com') && /4 min/.test(x) && /4 \(1\)/.test(x)), pd.find(x => x.startsWith('bruno')));
  ok('planilha disponível para a coordenação', await p.evaluate(() => !!document.querySelector('#rz27-pcsv') && !document.querySelector('#rz27-pcsv').disabled));
  await shot(p, 'e06-produtividade');
  await p.evaluate(() => document.querySelector('[data-pk="hoje"]').click()); await espera(900);
  ok('troca o período', await p.evaluate(() => document.querySelector('[data-pk="hoje"]').classList.contains('on') && !!document.querySelector('.rz27-tb')));
  ok('produtividadeDe para as metas do NEX', await p.evaluate(async () => { const o = await crmProdutividade('ana@nexum.com', '30'); return !!o && o.fin >= 1 && o.prMed === 10; }));
  /* configuração do rodízio */
  await p.evaluate(() => { fechar(); document.querySelector('#nv-rz27').click(); }); await espera(400);
  ok('janela do rodízio', await p.evaluate(() => !!document.querySelector('#rz27-at') && document.querySelectorAll('[data-rzf]').length === 4 && /Recebendo/.test(document.querySelector('#mr').textContent)));
  await shot(p, 'e07-rodizio');
  await p.evaluate(() => { document.querySelector('#rz27-mx').value = '3'; document.querySelector('[data-rzf="atend"]').checked = false; document.querySelector('#rz27-s').click(); }); await espera(600);
  const rz = (await db(p, 'plataforma/crm')).rodizio;
  ok('salva a configuração', rz && rz.ativo === true && rz.max === 3 && rz.filas.atend === false && rz.filas.rh === true, JSON.stringify(rz));
  ok('sem erros (proprietária)', !so(erros).length && !(await p.evaluate(() => (window.__engs || []).length)), so(erros).concat(await p.evaluate(() => window.__engs || [])).join(' | ').slice(0, 400));
  await b.close();
}

/* ---------------- Ana (comercial): não escolhe conversa, vê a passagem e só os próprios números ---------------- */
{
  const extra = `S0['plataforma/presenca']['a-zed'] = { nome: 'Zed Alves', email: 'zed@nexum.com', papel: 'comercial', status: 'disponivel', vivoEm: _m(0) };
    S0['plataforma/crm'].turnos = { t1: { por: 'Bruno Lima', porEmail: 'bruno@nexum.com', papel: 'suporte', em: _m(60), escopo: 'meus', texto: 'Ficou aberto (1):\\n- Mercado Bom Preço', recado: 'Ligar para o Mercado', abertos: 1, retornos: 0, lidoPor: [] } };`;
  const { b, p, erros } = await rodar({ email: 'ana@nexum.com', uid: 'u-ana' }, extra);
  await espera(2500);
  ok('Ana não distribui (não é a primeira da fila)', !(await db(p, 'leads/l1')).atendenteEmail);
  ok('Ana não escolhe a conversa do rodízio', await p.evaluate(async () => { const i = itens().find(x => x.key === 'ld:l1'); await assumir(i); await new Promise(r => setTimeout(r, 300)); return !window.__DB['leads/l1'].atendenteEmail && [...document.querySelectorAll('#toast > div')].some(d => /rodízio/.test(d.textContent)); }));
  ok('aviso da passagem de turno ao entrar', await p.evaluate(() => !!document.querySelector('#rz27-av') && /Bruno Lima/.test(document.querySelector('#rz27-av').textContent)));
  await shot(p, 'e08-aviso-turno');
  await p.evaluate(() => document.querySelector('#rz27-av [data-tv="ler"]').click()); await espera(400);
  ok('lê a passagem', await p.evaluate(() => /Mercado Bom Preço/.test(document.querySelector('#mr').textContent) && /Ligar para o Mercado/.test(document.querySelector('#mr').textContent)));
  await p.evaluate(() => document.querySelector('#rz27-tok').click()); await espera(500);
  ok('marca como lida', ((await db(p, 'plataforma/crm')).turnos.t1.lidoPor || []).includes('ana@nexum.com'));
  await p.evaluate(() => document.querySelector('#nv-pd27').click()); await espera(1000);
  ok('Ana vê só os próprios números', await p.evaluate(() => /Os meus números/.test(document.querySelector('#mr').textContent) && [...document.querySelectorAll('.rz27-tb tbody tr')].every(r => r.dataset.pe === 'ana@nexum.com') && !document.querySelector('#rz27-pcsv')));
  await p.evaluate(() => { fechar(); document.querySelector('#nv-rz27').click(); }); await espera(300);
  ok('Ana vê o rodízio sem poder mudar', await p.evaluate(() => !document.querySelector('#rz27-at') && !document.querySelector('#rz27-s') && /rodízio está ligado/.test(document.querySelector('#mr').textContent)));
  await p.evaluate(() => fechar());
  /* Ana fica sozinha: vira a primeira da fila e recebe */
  await p.evaluate(() => { delete window.__DB['plataforma/presenca']['a-zed']; FB.db.doc('plataforma/presenca').set({}, { merge: true }); }); await espera(800);
  await p.evaluate(() => CRM_EQ27.rodizio()); await espera(500);
  ok('sozinha na fila: recebe e é avisada', (await db(p, 'leads/l1')).atendenteEmail === 'ana@nexum.com');
  ok('sem erros (Ana)', !so(erros).length && !(await p.evaluate(() => (window.__engs || []).length)), so(erros).concat(await p.evaluate(() => window.__engs || [])).join(' | ').slice(0, 400));
  await b.close();
}
const f = R.filter(x => x.startsWith('FALHA')).length;
console.log(`\n${f} falhas de ${R.length}`);
process.exit(f ? 1 : 0);
