// Caso do print de 23/12 20:17: "Clientes em risco" ficou ligado e o NEXUM RH mostrava 0 abertos com cliente esperando.
import { abrir, espera } from './lib2.mjs';
let falhas = 0; const ok = (c, m) => { console.log((c ? 'OK   ' : 'ERRO ') + m); if (!c) falhas++; };
const U = { email: 'wevellenerrera21@gmail.com', uid: 'dono' };
const W = +process.env.W || 1366;
// 1. abre o CRM com o filtro "Clientes em risco" guardado no navegador (como estava no computador dela)
let { b, p, erros } = await abrir({ user: U, w: W, h: 800, antes: `try{localStorage.setItem('crmnx:f', JSON.stringify({fila:'todas',canal:'todos',etapa:'abertos',q:'',meus:false,risco:true,at:'',sla:false,pa:false,sis:'rh'}))}catch(e){}` });
let r = await p.evaluate(() => ({ risco: C.f.risco, salvo: JSON.parse(localStorage.getItem('crmnx:f')).risco }));
ok(!r.risco && !r.salvo, 'abrir o CRM de novo não traz o filtro Clientes em risco ligado');
const contar = () => p.evaluate(() => { const t = [...document.querySelectorAll('#lst .mt > div')].map(d => d.innerText.replace(/\s+/g, ' ')); return { ab: parseInt(t[0]) || 0, sr: parseInt(t[1]) || 0, lista: document.querySelectorAll('#lst [data-it]').length, esperando: itens().filter(i => crmSistemaDe(i) === 'rh' && i.etapa !== 'fim' && i.ultimaDe === 'cliente').length, abertosRh: itens().filter(i => crmSistemaDe(i) === 'rh' && i.etapa !== 'fim').length }; });
// 2. liga o filtro pela lista Clientes em risco do menu e depois clica em NEXUM RH no menu
await p.evaluate(() => document.querySelector('#nav #nv-risco').click()); await espera(800);
await p.evaluate(() => document.querySelector('#rk29-cv').click()); await espera(600);
ok(await p.evaluate(() => C.f.risco === true && C.view === 'inbox'), 'Clientes em risco > Ver só as conversas destes clientes liga o filtro');
await p.evaluate(() => document.querySelector('#nav [data-ss23n="rh"]').click()); await espera(400);
r = await contar();
ok(r.ab === r.abertosRh && r.ab > 0 && r.lista === r.abertosRh, `NEXUM RH no menu: ${r.ab} abertos na conta e ${r.lista} na lista (o sistema tem ${r.abertosRh})`);
ok(r.sr === r.esperando && r.sr > 0, `sem resposta mostra quem está esperando: ${r.sr}`);
ok(await p.evaluate(() => !C.f.risco && !document.querySelector('#nav #nv-risco.on, #nav #nv-risco.ativo')), 'o filtro Clientes em risco foi solto');
await p.screenshot({ path: `shots/print-rh-corrigido${W < 600 ? '-cel' : ''}.png` });
// 3. Caixa de entrada também solta o filtro
await p.evaluate(() => { C.f.risco = true; C.f.meus = true; salvarF(); desenhar(); }); await espera(200);
await p.evaluate(() => document.querySelector('#nav [data-vw="inbox"]').click()); await espera(400);
r = await p.evaluate(() => ({ f: C.f, n: document.querySelectorAll('#lst [data-it]').length, total: itens().filter(i => i.etapa !== 'fim').length }));
ok(!r.f.risco && !r.f.meus && r.f.sis === 'todos' && r.n === r.total, `Caixa de entrada mostra todos os abertos (${r.n} de ${r.total})`);
// 4. com um filtro ligado de propósito, os números do topo não zeram
await p.evaluate(() => { crmSistema('rh'); C.f.risco = true; desenhar(); }); await espera(300);
r = await contar(); const aviso = await p.evaluate(() => (document.querySelector('#lst .rv23-ml') || {}).innerText || '');
ok(r.ab === r.abertosRh && r.sr === r.esperando, `com o filtro ligado, os números contam o sistema todo: ${r.ab} abertos, ${r.sr} sem resposta`);
ok(r.lista < r.abertosRh ? /aparecem na lista/.test(aviso) : true, 'avisa quantos aparecem na lista: ' + aviso);
ok(await p.evaluate(() => !!document.querySelector('#lst .rv23-f')), 'o filtro ligado aparece no alto da lista');
// 5. trocar de tela solta o filtro
await p.evaluate(() => crmIr('kanban')); await espera(400); await p.evaluate(() => crmIr('inbox')); await espera(300);
ok(await p.evaluate(() => !C.f.risco), 'trocar de tela solta o filtro Clientes em risco');
ok(!erros.filter(e => !/CORS|net::|Failed to load/.test(e)).length, 'sem erros na página ' + JSON.stringify(erros.slice(0, 2)));
const engs = await p.evaluate(() => (window.__engs || []).slice(0, 3)); ok(!engs.length, 'sem erros internos ' + JSON.stringify(engs));
console.log(falhas ? `\n${falhas} ERRO(S)` : '\nTUDO OK'); await b.close(); process.exit(falhas ? 1 : 0);
