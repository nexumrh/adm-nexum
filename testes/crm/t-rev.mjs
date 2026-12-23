import { abrir, espera } from './lib2.mjs';
let falhas = 0; const ok = (c, m) => { console.log((c ? 'OK   ' : 'ERRO ') + m); if (!c) falhas++; };
const W = +process.env.W || 1366, sfx = W < 600 ? '-cel' : '';
const { b, p, erros } = await abrir({ user: { email: 'wevellenerrera21@gmail.com', uid: 'dono' }, w: W, h: 860 });
// 1. filtros à vista
await p.evaluate(() => { C.f.risco = true; C.f.fila = 'vendas'; desenhar(); }); await espera(300);
let r = await p.evaluate(() => ({ chips: [...document.querySelectorAll('#lst .rv23-c')].map(c => c.innerText.trim()), lp: !!document.querySelector('#lst .rv23-lp') }));
ok(r.chips.includes('Clientes em risco') && r.chips.includes('Fila: Vendas') && r.lp, 'filtros ligados aparecem no alto da lista: ' + r.chips.join(', '));
await p.screenshot({ path: `shots/rev-filtros${sfx}.png` });
await p.evaluate(() => document.querySelector('#lst [data-rv23="risco"]').click()); await espera(300);
r = await p.evaluate(() => ({ risco: C.f.risco, fila: C.f.fila, chips: document.querySelectorAll('#lst .rv23-c').length }));
ok(!r.risco && r.fila === 'vendas' && r.chips === 1, 'X tira só aquele filtro');
await p.evaluate(() => { C.f.meus = true; C.f.canal = 'wa'; desenhar(); }); await espera(300);
await p.evaluate(() => document.querySelector('#lst [data-rv23="tudo"]').click()); await espera(300);
r = await p.evaluate(() => ({ f: C.f, chips: document.querySelectorAll('#lst .rv23-f').length, n: document.querySelectorAll('#lst [data-it]').length }));
ok(r.f.fila === 'todas' && r.f.canal === 'todos' && !r.f.meus && !r.f.risco && r.chips === 0 && r.n >= 7, 'Limpar filtros mostra todos os atendimentos');
ok(await p.evaluate(() => !document.querySelector('#lst .rv23-f')), 'sem filtro, a faixa de filtros não aparece');
// 2. transferir chat do suporte
await p.evaluate(() => abrir('sp:2610284625')); await espera(500);
await p.evaluate(() => { const s = document.querySelector('#ch-fila'); s.value = 'atend'; s.dispatchEvent(new Event('change', { bubbles: true })); }); await espera(300);
await p.evaluate(() => document.querySelector('#tr-ok').click()); await espera(700);
r = await p.evaluate(() => ({ fila: itens().find(x => x.key === 'sp:2610284625').fila, sel: document.querySelector('#ch-fila').value, sis: crmSistemaDe(itens().find(x => x.key === 'sp:2610284625')) }));
ok(r.fila === 'atend' && r.sel === 'atend' && r.sis === 'rh', 'chat do NEXUM RH transferido para Financeiro fica na fila Financeiro (e continua do sistema NEXUM RH)');
await p.evaluate(() => { C.f.fila = 'atend'; desenhar(); }); await espera(300);
ok(await p.evaluate(() => !!document.querySelector('#lst [data-it="sp:2610284625"]')), 'aparece na lista da fila Financeiro e outros');
await p.evaluate(() => { C.f.fila = 'todas'; desenhar(); });
// 3. menu
r = await p.evaluate(() => ({ com: !!document.querySelector('#nav #nv-com'), npay: !!document.querySelector('#nav [data-vw="npay"]'), canal: document.querySelectorAll('#nav [data-canal]').length, h6: [...document.querySelectorAll('#nav h6')].map(h => h.innerText), sis: document.querySelectorAll('#nav .ss23-nav button').length, filas: document.querySelectorAll('#nav [data-fila]').length }));
ok(!r.com && !r.npay && r.canal === 0 && !r.h6.includes('CANAIS') && r.sis === 5 && r.filas === 6, 'menu sem repetição: ' + JSON.stringify(r));
await p.evaluate(() => crmTodasFuncoes()); await espera(300);
ok(await p.evaluate(() => !!document.querySelector('#mr [data-clf="npay"]')), 'Atendimento NEXUM PAY continua em Todas as funções');
await p.evaluate(() => fechar()); await espera(200);
// 4. kanban sem a faixa, com as etiquetas
await p.evaluate(() => crmIr('kanban')); await espera(600);
r = await p.evaluate(() => ({ faixa: !!document.querySelector('#kb .ss23'), tags: document.querySelectorAll('#kb .ss23-t').length, cards: document.querySelectorAll('#kb [data-kc]').length }));
ok(!r.faixa && r.tags === r.cards && r.cards > 0, 'kanban sem a faixa (tem filtros próprios) e com a etiqueta do sistema nos cartões');
await p.evaluate(() => crmIr('inbox')); await espera(300);
// 5. celular: botões do campo numa linha
if (W < 600) {
  await p.evaluate(() => abrir('wa:n_5545955556666')); await espera(600);
  r = await p.evaluate(() => { const t = document.querySelector('#cp .cp-t'); const s = getComputedStyle(t); return { wrap: s.flexWrap, h: t.getBoundingClientRect().height }; });
  ok(r.wrap === 'nowrap' && r.h < 60, 'celular: botões do campo de mensagem numa linha só (' + Math.round(r.h) + 'px)');
  await p.screenshot({ path: `shots/rev-conversa-cel.png` });
}
ok(!erros.filter(e => !/CORS|net::|Failed to load/.test(e)).length, 'sem erros na página ' + JSON.stringify(erros.slice(0, 2)));
const engs = await p.evaluate(() => (window.__engs || []).slice(0, 3)); ok(!engs.length, 'sem erros internos ' + JSON.stringify(engs));
console.log(falhas ? `\n${falhas} ERRO(S)` : '\nTUDO OK'); await b.close(); process.exit(falhas ? 1 : 0);
