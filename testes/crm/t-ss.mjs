import { abrir, espera } from './lib2.mjs';
let falhas = 0; const ok = (c, m) => { console.log((c ? 'OK   ' : 'ERRO ') + m); if (!c) falhas++; };
const W = +process.env.W || 1366, sfx = W < 600 ? '-cel' : '';
const { b, p, erros } = await abrir({ user: { email: 'wevellenerrera21@gmail.com', uid: 'dono' }, w: W, h: W < 600 ? 844 : 860 });
await p.evaluate(() => { C.f.sis = 'todos'; desenhar(); }); await espera(500);
let r = await p.evaluate(() => ({ chips: [...document.querySelectorAll('#lst .ss23-b')].map(b => b.innerText.replace(/\s+/g, ' ')), nav: [...document.querySelectorAll('#nav .ss23-nav button')].map(b => b.innerText.replace(/\s+/g, ' ')), tags: document.querySelectorAll('#lst .ss23-t').length, n: document.querySelectorAll('#lst [data-it]').length }));
console.log(JSON.stringify(r));
ok(r.chips.length >= 5 && /^Todos/.test(r.chips[0]), 'faixa de sistemas na lista: ' + r.chips.join(' | '));
ok(r.nav.length >= 4 || W < 600, 'grupo de sistemas no menu: ' + r.nav.join(' | '));
ok(r.tags === r.n && r.n > 0, 'cada atendimento mostra o sistema');
await p.screenshot({ path: `shots/ss-1-todos${sfx}.png` });
for (const [k, esperado] of [['wa', 'wa'], ['rh', 'sistema'], ['site', 'lead']]) {
  await p.evaluate(k => document.querySelector(`#lst [data-ss23="${k}"]`).click(), k); await espera(400);
  r = await p.evaluate(() => ({ canais: [...new Set([...document.querySelectorAll('#lst [data-it]')].map(d => itens().find(x => x.key === d.dataset.it).canal))], tit: document.querySelector('#lst h2').innerText, on: document.querySelector('#lst .ss23-b.on').dataset.ss23, f: C.f.sis }));
  ok(r.f === k && r.on === k && r.canais.every(c => c === esperado) && r.canais.length === 1, `${k}: só atendimentos desse sistema (${r.canais.join(',')}), título ${r.tit.trim()}`);
  if (k === 'wa') await p.screenshot({ path: `shots/ss-2-whatsapp${sfx}.png` });
}
await p.evaluate(() => document.querySelector('#lst [data-ss23="rs"]').click()); await espera(400);
r = await p.evaluate(() => ({ n: document.querySelectorAll('#lst [data-it]').length, vz: (document.querySelector('#lst .vazio') || {}).innerText || '' }));
ok(r.n === 0 && /Recrutamento/.test(r.vz), 'Recrutamento vazio avisa: ' + r.vz.trim());
// NEXUM PAY abre a tela própria, com a faixa
await p.evaluate(() => document.querySelector('#lst [data-ss23="pay"]').click()); await espera(800);
r = await p.evaluate(() => ({ v: C.view, faixa: !!document.querySelector('#np .ss23'), on: { ss23: (document.querySelector('#np .ss23-b.on') || { dataset: {} }).dataset.ss23 } }));
console.log(JSON.stringify(r)); ok(r.v === 'npay' && r.faixa && r.on && r.on.ss23 === 'pay', 'NEXUM PAY abre o Atendimento NEXUM PAY com a faixa');
await p.screenshot({ path: `shots/ss-3-pay${sfx}.png` });
await p.evaluate(() => document.querySelector('#np [data-ss23="rh"]').click()); await espera(600);
r = await p.evaluate(() => ({ v: C.view, f: C.f.sis }));
ok(r.v === 'inbox' && r.f === 'rh', 'da tela do PAY volta para a lista do NEXUM RH');
// conversa do RH: topo diz Chat do NEXUM RH
await p.evaluate(() => { const i = itens().find(x => x.canal === 'sistema'); abrir(i.key); }); await espera(600);
r = await p.evaluate(() => (document.querySelector('#ch-h .nm span') || {}).innerText || '');
ok(/Chat do NEXUM RH/.test(r), 'topo da conversa: ' + r);
await p.screenshot({ path: `shots/ss-4-conversa-rh${sfx}.png` });
// resumo
await p.evaluate(() => crmResumoSistemas()); await espera(500);
r = await p.evaluate(() => [...document.querySelectorAll('.ss23-k .ss23-kh b')].map(b => b.textContent));
ok(r.length >= 5, 'resumo por sistema: ' + r.join(', '));
await p.screenshot({ path: `shots/ss-5-resumo${sfx}.png` });
await p.evaluate(() => document.querySelector('[data-ss23v="wa"]').click()); await espera(400);
ok(await p.evaluate(() => C.f.sis === 'wa' && C.view === 'inbox'), 'Ver atendimentos do resumo abre o sistema');
// kanban segue o sistema
await p.evaluate(() => crmIr ? crmIr('kanban') : (C.view = 'kanban', desenhar())); await espera(600);
r = await p.evaluate(() => ({ faixa: !!document.querySelector('#kb .ss23'), canais: [...new Set([...document.querySelectorAll('#kb [data-kc]')].map(d => itens().find(x => x.key === d.dataset.kc).canal))] }));
ok(!r.faixa && r.canais.every(c => c === 'wa'), 'kanban segue o sistema escolhido (só WhatsApp), sem a faixa: ' + r.canais.join(','));
await p.screenshot({ path: `shots/ss-6-kanban${sfx}.png` });
// menu leva ao sistema
await p.evaluate(() => crmIr('inbox')); await espera(400);
await p.evaluate(() => document.querySelector('#nav [data-ss23n="site"]').click()); await espera(400);
ok(await p.evaluate(() => C.f.sis === 'site'), 'menu SISTEMAS filtra a lista');
await p.evaluate(() => document.querySelector('#nav [data-vw="inbox"]').click()); await espera(400);
ok(await p.evaluate(() => C.f.sis === 'todos'), 'Caixa de entrada volta a mostrar todos');
ok(!erros.filter(e => !/CORS|net::|Failed to load/.test(e)).length, 'sem erros ' + JSON.stringify(erros.slice(0, 3)));
const engs = await p.evaluate(() => (window.__engs || []).filter(x => /ss23|sistemas/.test(x))); ok(!engs.length, 'sem erros internos ' + JSON.stringify(engs.slice(0, 2)));
console.log(falhas ? `\n${falhas} ERRO(S)` : '\nTUDO OK'); await b.close(); process.exit(falhas ? 1 : 0);
