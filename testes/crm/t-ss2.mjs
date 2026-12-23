import { abrir, espera } from './lib2.mjs';
let falhas = 0; const ok = (c, m) => { console.log((c ? 'OK   ' : 'ERRO ') + m); if (!c) falhas++; };
// como estava no navegador dela: filtro Triagem guardado + sistema NEXUM RH
const antes = `try{localStorage.setItem('crmnx:f', JSON.stringify({fila:'triagem',canal:'todos',etapa:'abertos',meus:false,sis:'rh'}))}catch(e){}`;
const { b, p, erros } = await abrir({ user: { email: 'wevellenerrera21@gmail.com', uid: 'dono' }, antes });
await espera(400);
let r = await p.evaluate(() => ({ f: C.f.fila, sis: C.f.sis, n: [...document.querySelectorAll('#lst [data-it]')].map(d => d.dataset.it), chips: [...document.querySelectorAll('#lst .ss23-b')].map(b => b.innerText.replace(/\s+/g, ' ')), tit: document.querySelector('#lst h2').innerText.replace(/\s+/g, ' ') }));
console.log(JSON.stringify(r));
ok(r.sis === 'rh' && r.f === 'todas' && r.n.some(k => k.startsWith('sp:')), 'o chamado do Suporte NEXUM RH aparece (o filtro Triagem não esconde mais)');
ok(/^Todos 7/.test(r.chips[0]) && /^WhatsApp 4/.test(r.chips[1]), 'números da faixa são os de verdade: ' + r.chips.slice(0, 3).join(' | '));
await p.screenshot({ path: 'shots/ss-7-rh-corrigido.png' });
// outro filtro escondendo: avisa e mostra o botão
await p.evaluate(() => { C.f.fila = 'vendas'; desenhar(); }); await espera(300);
r = await p.evaluate(() => ({ vz: (document.querySelector('#lst .vazio') || {}).innerText || '', bt: !!document.querySelector('#lst .ss23-lf') }));
ok(r.bt && /escondido/.test(r.vz), 'avisa quando outro filtro esconde atendimentos: ' + r.vz.replace(/\s+/g, ' '));
await p.evaluate(() => document.querySelector('#lst .ss23-lf').click()); await espera(300);
r = await p.evaluate(() => ({ f: C.f.fila, n: document.querySelectorAll('#lst [data-it]').length }));
ok(r.f === 'todas' && r.n > 0, 'Mostrar todos tira o filtro e o chamado aparece');
// escolher um sistema solta fila e canal
await p.evaluate(() => { C.f.fila = 'triagem'; C.f.canal = 'wa'; crmSistema('rh'); }); await espera(300);
r = await p.evaluate(() => ({ f: C.f.fila, c: C.f.canal, n: document.querySelectorAll('#lst [data-it]').length }));
ok(r.f === 'todas' && r.c === 'todos' && r.n > 0, 'escolher o sistema solta os filtros de fila e canal');
ok(!erros.filter(e => !/CORS|net::|Failed to load/.test(e)).length, 'sem erros ' + JSON.stringify(erros.slice(0, 2)));
console.log(falhas ? `\n${falhas} ERRO(S)` : '\nTUDO OK'); await b.close(); process.exit(falhas ? 1 : 0);
