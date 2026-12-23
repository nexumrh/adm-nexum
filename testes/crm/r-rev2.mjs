import { abrir, espera } from './lib2.mjs';
const W = +process.env.W || 1366, sfx = W < 600 ? '-cel' : '';
const antes = `window.__SEED && (window.__SEED['suporte/2612230099'] = { protocolo: '2612230099', nome: 'Rita Seleção', empresa: 'Mercado Bom Preço', tid: 't3', origem: 'recrutamento', status: 'analise', atualizadoEm: new Date(Date.now()-20*6e4).toISOString(), criadoEm: new Date(Date.now()-30*6e4).toISOString(), naoLidoDono: true, msgs: [{ id: 'a', de: 'rh', t: 'Não consigo publicar a vaga', em: new Date(Date.now()-25*6e4).toISOString() }, { id: 'b', de: 'bot', t: 'Pronto! Chamei um atendente da NEXUM.', em: new Date(Date.now()-20*6e4).toISOString() }] });`;
const { b, p, erros } = await abrir({ user: { email: 'wevellenerrera21@gmail.com', uid: 'dono' }, w: W, h: 860, antes });
const R = []; const ok = (c, m, x) => { R.push((c ? 'OK   ' : 'FALHA ') + m + (x ? ' :: ' + x : '')); };
const engs0 = () => p.evaluate(() => (window.__engs || []).length);
const sis = { wa: null, rh: null, rs: null, site: null };
const ks = await p.evaluate(() => itens().map(i => [i.key, crmSistemaDe(i), i.etapa]));
for (const [k, s, et] of ks) if (!sis[s] && et !== 'fim') sis[s] = k;
ok(Object.values(sis).every(Boolean), 'há atendimento aberto de cada sistema', JSON.stringify(sis));
for (const [s, k] of Object.entries(sis)) {
  if (!k) continue; const e0 = erros.length, g0 = await engs0();
  await p.evaluate(s => crmSistema(s), s); await espera(300);
  const naLista = await p.evaluate(k => !!document.querySelector(`#lst [data-it="${k}"]`), k);
  ok(naLista, `${s}: aparece na lista do sistema`);
  await p.evaluate(k => document.querySelector(`#lst [data-it="${k}"]`)?.click(), k); await espera(600);
  const ab = await p.evaluate(() => ({ topo: (document.querySelector('#ch-h .nm') || {}).innerText || '', msgs: document.querySelectorAll('#ch-b .msg, #ch-b .bal, #msgs .msg, .ch-b .m').length, comp: !!document.querySelector('#cp-t'), perfil: (document.querySelector('#pf, .pf, #perfil') || {}).innerText?.slice(0, 60) || '' }));
  ok(ab.topo && (ab.comp || s === 'site'), `${s}: conversa abre${s === 'site' ? '' : ' com o campo de mensagem'}`, ab.topo.replace(/\s+/g, ' ').slice(0, 80));
  await p.screenshot({ path: `shots/rev-conv-${s}${sfx}.png` });
  if (s === 'site') { // lead: botão para chamar no WhatsApp
    const bt = await p.evaluate(() => [...document.querySelectorAll('#root button')].filter(b => b.offsetParent).map(b => b.innerText.trim()).filter(t => /WhatsApp|Chamar|Converter/.test(t)).slice(0, 5));
    ok(bt.length > 0, 'site: tem botão para levar o lead ao WhatsApp', bt.join(' | '));
  } else {
    // responder
    const antesN = await p.evaluate(k => { const i = itens().find(x => x.key === k); return i.canal === 'wa' ? Object.keys(window.__DB).filter(x => x.startsWith(`wa_conversas/${i.id}/msgs/`)).length : (window.__DB['suporte/' + i.id].msgs || []).length; }, k);
    await p.evaluate(() => { const t = document.querySelector('#cp-t'); t.value = 'Olá! Teste da revisão.'; t.dispatchEvent(new Event('input', { bubbles: true })); }); await espera(150);
    await p.evaluate(() => { const b = document.querySelector('#cp-e') || [...document.querySelectorAll('.cp-r button')].find(x => /Enviar/.test(x.innerText + x.title + (x.getAttribute('aria-label') || ''))); b && b.click(); }); await espera(800);
    const depN = await p.evaluate(k => { const i = itens().find(x => x.key === k); return i.canal === 'wa' ? Object.keys(window.__DB).filter(x => x.startsWith(`wa_conversas/${i.id}/msgs/`)).length : (window.__DB['suporte/' + i.id].msgs || []).length; }, k);
    ok(depN === antesN + 1, `${s}: responder grava a mensagem`, `${antesN} -> ${depN}`);
    // transferir de fila
    const fl = await p.evaluate(() => { const sel = document.querySelector('#ch-fila'); if (!sel) return 'sem seletor'; const alvo = [...sel.options].map(o => o.value).find(v => v && v !== sel.value) || ''; sel.value = alvo; sel.dispatchEvent(new Event('change', { bubbles: true })); return alvo; }); await espera(400);
    await p.evaluate(() => document.querySelector('#tr-ok')?.click()); await espera(700);
    const fl2 = await p.evaluate(k => (itens().find(x => x.key === k) || {}).fila, k);
    ok(fl2 === fl, `${s}: transferir de fila`, `${fl} -> ${fl2}`);
    // finalizar
    await p.evaluate(() => document.querySelector('#ch-fim')?.click()); await espera(500);
    const temDlg = await p.evaluate(() => !!document.querySelector('#fz-ok'));
    if (temDlg) { await p.evaluate(() => document.querySelector('#fz-ok').click()); await espera(800); }
    const et = await p.evaluate(k => { const i = itens().find(x => x.key === k) || (window.__DB && null); return i ? i.etapa : 'sumiu'; }, k);
    ok(temDlg && (et === 'fim' || et === 'sumiu'), `${s}: finalizar`, `janela=${temDlg} etapa=${et}`);
    // reabrir
    await p.evaluate(k => { C.f.etapa = 'fim'; desenhar(); abrir(k); }, k); await espera(600);
    await p.evaluate(() => document.querySelector('#ch-re')?.click()); await espera(800);
    const et2 = await p.evaluate(k => (itens().find(x => x.key === k) || {}).etapa, k);
    ok(et2 && et2 !== 'fim', `${s}: reabrir`, et2);
    await p.evaluate(() => { C.f.etapa = 'abertos'; desenhar(); });
  }
  const novos = erros.slice(e0).concat(await p.evaluate(g0 => (window.__engs || []).slice(g0), g0));
  ok(!novos.length, `${s}: sem erros na página`, novos.slice(0, 2).join(' / ').slice(0, 300));
}
// atender o próximo
await p.evaluate(() => { crmSistema('todos'); C.sel = ''; desenhar(); }); await espera(300);
const prox = await p.evaluate(() => { const b = [...document.querySelectorAll('button')].find(x => /Atender o próximo/.test(x.innerText)); if (!b) return 'sem botão'; b.click(); return 'ok'; }); await espera(600);
ok(prox === 'ok' && await p.evaluate(() => !!C.sel), 'Atender o próximo abre uma conversa');
// filtros: risco ativo deve aparecer
await p.evaluate(() => { C.f.risco = true; desenhar(); }); await espera(300);
const vis = await p.evaluate(() => { const h = document.querySelector('#lst .lst-h'); return h ? h.innerText.replace(/\s+/g, ' ') : ''; });
ok(/risco/i.test(vis), 'filtro "Clientes em risco" aparece no alto da lista', vis.slice(0, 160));
await p.evaluate(() => { C.f.risco = false; desenhar(); });
R.forEach(x => console.log(x)); console.log('FALHAS:', R.filter(x => x.startsWith('FALHA')).length);
await b.close();
process.exit(0);
