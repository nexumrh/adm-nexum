import { abrir, espera } from './lib2.mjs';
let falhas = 0; const ok = (c, m) => { console.log((c ? 'OK   ' : 'ERRO ') + m); if (!c) falhas++; };
const W = +process.env.W || 1366, H = W < 600 ? 844 : 900;
const { b, p, erros } = await abrir({ user: { email: 'wevellenerrera21@gmail.com', uid: 'dono' }, w: W, h: H });
const k = await p.evaluate(() => { const it = itens().find(x => x.canal === 'wa' && !tenantDe(x)) || itens().find(x => x.canal === 'wa'); return it && it.key; });
await p.evaluate(k => { abrir(k); }, k); await espera(700);
await p.evaluate(k => { proposta(itens().find(x => x.key === k)); }, k); await espera(500);
const sfx = W < 600 ? '-cel' : '';
let r = await p.evaluate(() => ({ tem: !!document.querySelector('.pf23'), pres: [...document.querySelectorAll('.pf23 [aria-pressed]')].map(b => b.getAttribute('aria-pressed')), tot: document.querySelector('#pp-r').innerText }));
ok(r.tem && r.pres.join() === 'true,false', 'janela abre com Mensal marcado e a opção Plano Fidelidade');
await p.screenshot({ path: `shots/pf-1-mensal${sfx}.png` });
await p.evaluate(() => { const s = document.querySelector('#pp-p'); s.value = 'profissional'; s.dispatchEvent(new Event('input', { bubbles: true })); document.querySelector('[data-pf23="fid"]').click(); }); await espera(400);
r = await p.evaluate(() => ({ per: document.querySelector('#pp-m').value, perDis: document.querySelector('#pp-m').disabled, d: document.querySelector('#pp-d').value, dDis: document.querySelector('#pp-d').disabled, tot: document.querySelector('#pp-r').innerText.replace(/\s+/g, ' '), opt: document.querySelector('#pp-p').selectedOptions[0].textContent, rsDis: [...document.querySelector('#pp-p').options].find(o => o.value === 'rs').disabled }));
ok(r.per === '12' && r.perDis && r.d === '0' && r.dDis, 'fidelidade: 12 meses e sem desconto, travados');
ok(/299,00/.test(r.opt) && /349,00/.test(r.opt), 'plano mostra o preço da fidelidade e o normal: ' + r.opt);
ok(/299,00/.test(r.tot) && /3\.588,00/.test(r.tot) && /600,00/.test(r.tot), 'resumo: R$ 299/mês, 12 meses R$ 3.588 e economia R$ 600: ' + r.tot);
ok(r.rsDis, '"Só Recrutamento" fica fora da fidelidade');
await p.evaluate(() => { const c = document.querySelector('#pp-rs'); c.checked = true; c.dispatchEvent(new Event('input', { bubbles: true })); c.dispatchEvent(new Event('change', { bubbles: true })); }); await espera(200);
r = await p.evaluate(() => document.querySelector('#pp-r').innerText.replace(/\s+/g, ' '));
ok(/588,00/.test(r) && /7\.056,00/.test(r), 'com Recrutamento: 299 + 289 por mês: ' + r);
await p.evaluate(() => { const c = document.querySelector('#pp-rs'); c.checked = false; c.dispatchEvent(new Event('input', { bubbles: true })); c.dispatchEvent(new Event('change', { bubbles: true })); }); await espera(200);
await p.screenshot({ path: `shots/pf-2-fidelidade${sfx}.png` });
// PDF
const pdf = await p.evaluate(async () => { const doc = await gerarPdfProposta({ numero: 'PRP-1', data: '2026-12-23', validade: '2026-12-30', empresa: 'Ótica Vista', contato: 'Marta', tel: '', email: '', plano: 'profissional', soRs: false, rs: false, meses: 1, desconto: 15, obs: '', atendente: 'Wevellen', zap: '' });
  const txt = doc.internal.pages.flat().join('\n'); return { txt: txt.slice(0, 200000), tem: s => txt.includes(s) }; });
const t = pdf.txt;
ok(t.includes('PROPOSTA \\267 PLANO FIDELIDADE') || t.includes('PLANO FIDELIDADE'), 'PDF: título Plano Fidelidade');
ok(t.includes('Fidelidade de 12 meses; cancelar antes gera multa') && !t.includes('sem multa'), 'PDF: multa no lugar de "cancelamento sem multa"');
ok(t.includes('fidelidade=1&sistema=NEXUM_RH&plano=profissional'), 'PDF: link para aderir no NEXUM PAY');
ok(t.includes('3.588,00') && t.includes('economia de R$') && !t.includes('Desconto ('), 'PDF: total de 12 meses, economia e sem desconto');
// registro e mensagem
const env = await p.evaluate(async k => { const i = itens().find(x => x.key === k); window.__leg = ''; const _a = anexarWA; let leg2 = ''; window.anexarWA2 = null;
  const ret = { leg: (window.CRM_PROPFID, ''), u: firebase.firestore.FieldValue.arrayUnion({ numero: 'PRP-X', plano: 'profissional', total: 3588, mensal: 349, desconto: 0, meses: 12 }) };
  return ret; }, k);
ok(env.u.a[0].fidelidade === true && env.u.a[0].mensalFiel === 299 && env.u.a[0].mensal === 349, 'proposta registrada com fidelidade, preço normal no mensal e 299 da fidelidade');
// volta para mensal
await p.evaluate(() => document.querySelector('[data-pf23="mensal"]').click()); await espera(300);
r = await p.evaluate(() => ({ per: document.querySelector('#pp-m').value, perDis: document.querySelector('#pp-m').disabled, dDis: document.querySelector('#pp-d').disabled, tot: document.querySelector('#pp-r').innerText.replace(/\s+/g, ' ') }));
ok(r.per === '1' && !r.perDis && !r.dDis && /349,00/.test(r.tot), 'voltar para Mensal destrava e volta ao preço normal: ' + r.tot);
// fecha e o mensal normal não muda
await p.evaluate(() => document.querySelector('[data-close]').click()); await espera(300);
const c2 = await p.evaluate(() => calcProposta({ plano: 'profissional', meses: 1, desconto: 0, rs: false, soRs: false }).total);
ok(c2 === 349, 'fora da janela o cálculo é o de sempre');
ok(!erros.filter(e => !/CORS|net::|Failed to load/.test(e)).length, 'sem erros na página ' + JSON.stringify(erros.slice(0, 3)));
console.log(falhas ? `\n${falhas} ERRO(S)` : '\nTUDO OK'); await b.close(); process.exit(falhas ? 1 : 0);
