import { abrir, espera } from './lib2.mjs';
const W = +process.env.W || 1366;
const antes = `window.__REV=1;`;
const { b, p, erros } = await abrir({ user: { email: 'wevellenerrera21@gmail.com', uid: 'dono' }, w: W, h: 860, antes });
const log = []; let nErr = 0;
const estado = async () => p.evaluate(() => ({ view: C.view, sis: C.f.sis, fila: C.f.fila, canal: C.f.canal, meus: C.f.meus, modal: (document.querySelector('#mr h3, #mr .ap-mt, #mr .md-h h3') || {}).innerText || '', win: !!document.querySelector('#cl-win'), winT: (document.querySelector('#cl-win h2, #cl-win h1, #cl-win .ar-h h2') || {}).innerText || '', engs: (window.__engs || []).length }));
const fechar = async () => p.evaluate(() => { try { if (document.querySelector('#mr') && document.querySelector('#mr').innerHTML) fechar(); } catch (e) {} try { crmFecharJanela && crmFecharJanela(); } catch (e) {} });
const n = await p.evaluate(() => document.querySelectorAll('#nav button, #nav a').length);
for (let k = 0; k < n; k++) {
  const e0 = erros.length, g0 = await p.evaluate(() => (window.__engs || []).length);
  const t = await p.evaluate(k => { const x = [...document.querySelectorAll('#nav button, #nav a')][k]; if (!x) return null; const t = x.innerText.replace(/\s+/g, ' ').trim().slice(0, 30); if (/Disponível|^$/.test(t)) return '(pulado) ' + t; x.click(); return t; }, k);
  if (!t || t.startsWith('(pulado)')) { log.push([k, t, 'pulado']); continue; }
  await espera(600);
  const s = await estado();
  const novosE = erros.slice(e0), novosG = await p.evaluate(g0 => (window.__engs || []).slice(g0), g0);
  if (novosE.length || novosG.length) nErr++;
  log.push([k, t, `view=${s.view} sis=${s.sis} fila=${s.fila} canal=${s.canal} meus=${s.meus} modal="${s.modal.slice(0, 40)}" win=${s.win} "${s.winT.slice(0, 40)}"`, novosE.concat(novosG).map(x => x.slice(0, 160))]);
  await p.screenshot({ path: `shots/rev-nav-${String(k).padStart(2, '0')}${W < 600 ? '-cel' : ''}.png` });
  await fechar(); await espera(250);
  // volta ao início para o índice do menu não mudar
  await p.evaluate(() => { try { C.f.sis = 'todos'; C.f.fila = 'todas'; C.f.canal = 'todos'; C.f.meus = false; crmIr ? crmIr('inbox') : (C.view = 'inbox', desenhar()); } catch (e) {} }); await espera(250);
}
log.forEach(l => console.log(JSON.stringify(l)));
console.log('itens com erro:', nErr);
await b.close();
process.exit(0);
