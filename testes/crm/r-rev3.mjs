import { abrir, espera } from './lib2.mjs';
const W = +process.env.W || 1366, sfx = W < 600 ? '-cel' : '';
const { b, p, erros } = await abrir({ user: { email: 'wevellenerrera21@gmail.com', uid: 'dono' }, w: W, h: 860 });
const R = []; const ok = (c, m, x) => R.push((c ? 'OK   ' : 'FALHA ') + m + (x ? ' :: ' + x : ''));
const errDesde = async (e0, g0) => erros.slice(e0).concat(await p.evaluate(g0 => (window.__engs || []).slice(g0), g0));
const marca = async () => [erros.length, await p.evaluate(() => (window.__engs || []).length)];
const fechar = () => p.evaluate(() => { try { if (document.querySelector('#mr') && document.querySelector('#mr').innerHTML) fechar(); } catch (e) {} try { crmFecharJanela && crmFecharJanela(); } catch (e) {} });
// Configurações: cada aba
let [e0, g0] = await marca();
await p.evaluate(() => configuracoes()); await espera(500);
const abas = await p.evaluate(() => [...document.querySelectorAll('#mr [data-mhc]')].map(b => b.dataset.mhc));
ok(abas.length > 5, 'Configurações abre com os cartões', abas.length + ' cartões');
for (let k = 0; k < abas.length; k++) { await p.evaluate(() => { try { fechar(); } catch (e) {} configuracoes(); }); await espera(250); await p.evaluate(k => [...document.querySelectorAll('#mr [data-mhc]')][k]?.click(), k); await espera(400); }
let ne = await errDesde(e0, g0); ok(!ne.length, 'cada cartão das Configurações abre sem erro', ne.slice(0, 3).join(' / ').slice(0, 300));
await p.screenshot({ path: `shots/rev-cfg${sfx}.png` }); await fechar(); await espera(300);
// Todas as funções: cada entrada
await p.evaluate(() => crmTodasFuncoes()); await espera(400);
const fs = await p.evaluate(() => [...document.querySelectorAll('#mr [data-clf]')].map(b => b.dataset.clf + '|' + b.innerText.trim()));
ok(fs.length > 10, 'Todas as funções lista as funções', fs.length + ' funções');
const falhasF = [];
for (const f of fs) {
  const [k] = f.split('|'); if (k === '-tema') continue;
  [e0, g0] = await marca(); await fechar(); await espera(150);
  await p.evaluate(() => crmTodasFuncoes()); await espera(250);
  await p.evaluate(k => document.querySelector(`#mr [data-clf="${k}"]`)?.click(), k); await espera(550);
  const st = await p.evaluate(() => ({ m: (document.querySelector('#mr h3, #mr .ap-mt') || {}).innerText || '', w: (document.querySelector('#cl-win') || {}).innerText?.slice(0, 40) || '', v: C.view }));
  const e = await errDesde(e0, g0);
  const vazio = !st.m && !st.w && !['inbox', 'kanban', 'npay', 'ct'].includes(st.v);
  if (e.length || vazio) falhasF.push(`${f} -> ${e.slice(0, 1).join('').slice(0, 150)}${vazio ? ' (não abriu nada, view=' + st.v + ')' : ''}`);
  await fechar(); await p.evaluate(() => { try { crmIr('inbox'); } catch (e) {} }); await espera(200);
}
ok(!falhasF.length, 'cada função de "Todas as funções" abre sem erro', falhasF.join(' || ').slice(0, 1500));
// ficha 360 + ofertas
[e0, g0] = await marca();
await p.evaluate(() => abrirFicha(null, C.tenants.find(t => t.id === 't1'))); await espera(700);
const fi = await p.evaluate(() => (document.querySelector('#ar-gv') || document.querySelector('#mr') || {}).innerText?.replace(/\s+/g, ' ').slice(0, 200) || '');
ne = await errDesde(e0, g0); ok(fi && !ne.length, 'ficha do cliente abre', (ne[0] || fi).slice(0, 200));
await p.screenshot({ path: `shots/rev-ficha${sfx}.png` }); await fechar(); await espera(300);
// nova conversa
[e0, g0] = await marca(); await p.evaluate(() => novaConversa()); await espera(400);
ne = await errDesde(e0, g0); ok(await p.evaluate(() => !!document.querySelector('#mr input, #mr select')) && !ne.length, 'Nova conversa abre', ne.join('').slice(0, 200)); await fechar();
// kanban com sistema
[e0, g0] = await marca(); await p.evaluate(() => crmIr('kanban')); await espera(600);
const kb = await p.evaluate(() => ({ cols: document.querySelectorAll('#kb .col').length, cards: document.querySelectorAll('#kb [data-kc]').length }));
ne = await errDesde(e0, g0); ok(kb.cols >= 3 && kb.cards > 0 && !ne.length, 'kanban mostra colunas e cartões', JSON.stringify(kb));
await p.screenshot({ path: `shots/rev-kanban${sfx}.png` });
// contratos
[e0, g0] = await marca(); await p.evaluate(() => crmIr('ct')); await espera(800); ne = await errDesde(e0, g0); ok(!ne.length, 'Contratos abre', ne.join('').slice(0, 200)); await p.screenshot({ path: `shots/rev-contratos${sfx}.png` });
// NEXUM PAY
[e0, g0] = await marca(); await p.evaluate(() => crmIr('npay')); await espera(800); ne = await errDesde(e0, g0); ok(!ne.length, 'Atendimento NEXUM PAY abre', ne.join('').slice(0, 200));
R.forEach(x => console.log(x)); console.log('FALHAS:', R.filter(x => x.startsWith('FALHA')).length);
await b.close();
process.exit(0);
