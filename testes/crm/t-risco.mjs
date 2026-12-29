// Clientes em risco do menu (29/12): abre a lista de empresas em risco de qualquer tela, conta empresas e leva às conversas.
import { abrir, espera } from './lib2.mjs';
let falhas = 0; const ok = (c, m) => { console.log((c ? 'OK   ' : 'ERRO ') + m); if (!c) falhas++; };
const W = +process.env.W || 1366, sfx = W < 600 ? '-cel' : '';
const { b, p, erros } = await abrir({ user: { email: 'wevellenerrera21@gmail.com', uid: 'dono' }, w: W, h: 860 });
const clicar = async () => { await p.evaluate(() => { const n = document.querySelector('#nav'); n.classList.add('aberto'); n.querySelector('#nv-risco').click(); }); await espera(800); };
const estado = () => p.evaluate(() => ({ view: C.view, risco: C.f.risco, tit: (document.querySelector('#ar-c .ar-tbh h3') || {}).innerText || '', linhas: [...document.querySelectorAll('#ar-c tr[data-tid]')].map(t => t.dataset.tid), motivos: document.querySelectorAll('#ar-c .rk29-m span').length, nav: !!document.querySelector('#nav.aberto') }));
// a nota de saúde é medida alguns segundos depois de abrir: espera a lista parar de mudar
for (let i = 0, ant = '', igual = 0; i < 24 && igual < 4; i++) { await espera(500); const k = await p.evaluate(() => crmEmpresasEmRisco().map(x => x.id).join()); igual = k === ant ? igual + 1 : 0; ant = k; }
await espera(1600); await p.evaluate(() => desenharNav());
let esperado = await p.evaluate(() => crmEmpresasEmRisco().map(x => x.id).sort());
ok(esperado.length >= 2, 'empresas em risco nos dados simulados: ' + esperado.join(', '));
const n = await p.evaluate(() => (document.querySelector('#nav #nv-risco .n') || {}).textContent);
ok(+n === esperado.length, `número do menu conta empresas (${n})`);
for (const de of ['inbox', 'kanban', 'ct', 'a:cl-emp']) {
  await p.evaluate(de => { if (typeof crmFecharJanela === 'function') crmFecharJanela(); if (de.startsWith('a:')) crmClIr(de); else crmIr(de); }, de); await espera(700);
  await clicar(); const r = await estado(); esperado = await p.evaluate(() => crmEmpresasEmRisco().map(x => x.id).sort());
  ok(r.view === 'a:cl-risco' && /Empresas em risco/.test(r.tit) && r.linhas.sort().join() === esperado.join() && r.motivos > 0 && !r.nav, `de ${de}: abre Empresas em risco com ${r.linhas.length} empresas e os motivos à vista`);
}
await p.screenshot({ path: `shots/risco-lista${sfx}.png` });
await p.evaluate(() => document.querySelector('#rk29-cv').click()); await espera(800);
let r = await p.evaluate(() => ({ view: C.view, risco: C.f.risco, n: document.querySelectorAll('#lst [data-it]').length, chip: [...document.querySelectorAll('#lst .rv23-c')].map(c => c.innerText.trim()), todos: itens().filter(i => riscoDe(i).length && i.etapa !== 'fim').length }));
ok(r.view === 'inbox' && r.risco && r.chip.includes('Clientes em risco') && r.n === r.todos && r.n > 0, `Ver só as conversas destes clientes: caixa de entrada com o filtro (${r.n} conversas)`);
await p.screenshot({ path: `shots/risco-conversas${sfx}.png` });
// sem nenhuma empresa em risco: lista mostra o aviso, menu sem número
await p.evaluate(() => { if (typeof crmFecharJanela === 'function') crmFecharJanela(); C.tenants = []; desenharNav(); }); await espera(300);
await clicar();
r = await p.evaluate(() => ({ view: C.view, vazio: (document.querySelector('#ar-c .ar-vazio') || {}).innerText || '', n: !!document.querySelector('#nav #nv-risco .n'), lista: crmEmpresasEmRisco().length }));
ok(r.view === 'a:cl-risco' && !r.lista && /Nenhuma empresa em risco/.test(r.vazio) && !r.n, 'sem empresa em risco: aviso na lista e menu sem número');
ok(!erros.filter(e => !/CORS|net::|Failed to load/.test(e)).length, 'sem erros na página ' + JSON.stringify(erros.slice(0, 2)));
const engs = await p.evaluate(() => (window.__engs || []).slice(0, 3)); ok(!engs.length, 'sem erros internos ' + JSON.stringify(engs));
console.log(falhas ? `\n${falhas} ERRO(S)` : '\nTUDO OK'); await b.close(); process.exit(falhas ? 1 : 0);
