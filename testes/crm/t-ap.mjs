import { abrir, espera } from './lib2.mjs';
const U = { email: 'wevellenerrera21@gmail.com', uid: 'dono' };
const R = []; const ok = (n, c, x = "") => { const l = `${c ? "OK  " : "FALHA"} ${n} ${x}`; R.push(l); console.log(l); };
const key = async (p, k, mod = {}) => p.evaluate(([k, m]) => document.dispatchEvent(new KeyboardEvent('keydown', { key: k, altKey: !!m.alt, ctrlKey: !!m.ctrl, bubbles: true })), [k, mod]);
{ const { b, p, erros } = await abrir({ user: U });
  await p.evaluate(() => { C.view = 'inbox'; C.sel = ''; desenhar(); }); await espera(600);
  ok('classe crm-ap', await p.evaluate(() => document.documentElement.classList.contains('crm-ap')));
  ok('faixa do topo da lista', await p.evaluate(() => !!document.querySelector('.ap-kick')));
  ok('botão Atender o próximo na tela vazia', await p.evaluate(() => !!document.querySelector('#ap-vzp')));
  // números clicáveis
  await p.evaluate(() => document.querySelectorAll('.mt > div')[1].click()); await espera(300);
  ok('número Sem resposta filtra', await p.evaluate(() => C.f.etapa === 'semresp'), await p.evaluate(() => C.f.etapa));
  await p.evaluate(() => document.querySelectorAll('.mt > div')[0].click()); await espera(300);
  ok('número Abertos volta', await p.evaluate(() => C.f.etapa === 'abertos'));
  // janela decorada
  await p.evaluate(() => document.querySelector('#nv-cfg').click()); await espera(500);
  ok('janela com ícone e explicação', await p.evaluate(() => !!document.querySelector('#mr .md.ap-md .ap-mi') && !!document.querySelector('#mr .ap-ms')), await p.evaluate(() => document.querySelector('#mr .md h3') && document.querySelector('#mr .md h3').textContent));
  await key(p, 'Escape'); await espera(300);
  ok('Esc fecha a janela', await p.evaluate(() => !document.querySelector('#mr').innerHTML));
  // todas as funções
  await key(p, 't', { alt: true }); await espera(500);
  ok('Alt+T abre Todas as funções', await p.evaluate(() => !!document.querySelector('#mr .cl-md-g #ap-fq')));
  await p.evaluate(() => { const i = document.querySelector('#ap-fq'); i.value = 'cobran'; i.dispatchEvent(new Event('input')); }); await espera(200);
  const vis = await p.evaluate(() => [...document.querySelectorAll('#mr .cl-fb')].filter(x => x.offsetParent).map(x => x.firstElementChild.nextElementSibling ? x.querySelector('span').firstChild.textContent : '').join(','));
  ok('busca "cobran" acha', /Cobrança/.test(vis), vis);
  await p.evaluate(() => { const i = document.querySelector('#ap-fq'); i.value = 'xyzw'; i.dispatchEvent(new Event('input')); }); await espera(200);
  ok('busca sem resultado avisa', await p.evaluate(() => !document.querySelector('#ap-fnd').hidden));
  await p.evaluate(() => { const i = document.querySelector('#ap-fq'); i.value = 'protocolo'; i.dispatchEvent(new Event('input')); i.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' })); }); await espera(600);
  ok('Enter abre a primeira', await p.evaluate(() => (document.querySelector('#mr .md h3') || {}).textContent === 'Consultar protocolo'));
  await p.evaluate(() => { fechar(); crmTodasFuncoes(); }); await espera(400);
  await p.evaluate(() => document.querySelector('[data-apst="a:vd-prop"]').click()); await espera(300);
  ok('estrela fixa no menu', await p.evaluate(() => !!document.querySelector('#nav #ap-nfx [data-apn="a:vd-prop"]')));
  ok('fixados aparecem no topo da janela', await p.evaluate(() => !!document.querySelector('#ap-favs [data-apfx="a:vd-prop"]')));
  await p.evaluate(() => { fechar(); document.querySelector('#nav [data-apn="a:vd-prop"]').click(); }); await espera(1200);
  ok('item fixado abre a tela', await p.evaluate(() => !!document.querySelector('#cl-win')), await p.evaluate(() => C.view));
  await p.evaluate(() => { crmFecharJanela(); crmTodasFuncoes(); }); await espera(400);
  await p.evaluate(() => document.querySelector('[data-apst="a:vd-prop"]').click()); await espera(300);
  ok('estrela de novo tira do menu', await p.evaluate(() => !document.querySelector('#nav #ap-nfx')));
  await p.evaluate(() => fechar());
  // atender o próximo
  await key(p, 'r', { alt: true }); await espera(900);
  const sel = await p.evaluate(() => { const i = atual(); return i ? [i.key, i.ultimaDe, i.nome].join(' ') : 'nada'; });
  const esperado = await p.evaluate(() => { const l = filtrar(itens()).filter(i => i.etapa !== 'fim' && i.ultimaDe === 'cliente').sort((a, b) => Date.parse(a.clienteDesde || a.em) - Date.parse(b.clienteDesde || b.em)); return l[0] && l[0].key; });
  ok('Alt+R abre quem espera há mais tempo', sel.startsWith(esperado), sel + ' esperado ' + esperado);
  // rascunho
  await p.evaluate(() => abrir('sp:2610284625')); await espera(800);
  const A = await p.evaluate(() => C.sel);
  await p.evaluate(() => { const t = document.querySelector('#cp-t'); t.value = 'Texto de teste do rascunho'; t.dispatchEvent(new Event('input', { bubbles: true })); }); await espera(600);
  const B = await p.evaluate(() => { const o = [...document.querySelectorAll('#lst .it[data-it]')].map(x => x.dataset.it).find(k => k !== C.sel && /^wa:/.test(k)); abrir(o); return o; }); await espera(800);
  ok('campo vazio na outra conversa', await p.evaluate(() => document.querySelector('#cp-t') && document.querySelector('#cp-t').value === ''));
  ok('lista marca Rascunho', await p.evaluate(a => !!document.querySelector(`#lst .it[data-it="${CSS.escape(a)}"] .ap-rp`), A));
  await p.evaluate(a => abrir(a), A); await espera(800);
  ok('rascunho volta ao abrir', await p.evaluate(() => document.querySelector('#cp-t').value === 'Texto de teste do rascunho' && !!document.querySelector('.ap-rb')));
  await p.evaluate(() => document.querySelector('#ap-rbx').click()); await espera(300);
  ok('Apagar rascunho limpa', await p.evaluate(a => document.querySelector('#cp-t').value === '' && !localStorage.getItem('crmnx:rasc:' + a), A));
  // enviar limpa o rascunho (conversa do WhatsApp)
  await p.evaluate(b => abrir(b), B); await espera(800);
  await p.evaluate(() => { const t = document.querySelector('#cp-t'); t.value = 'Mensagem enviada no teste'; t.dispatchEvent(new Event('input', { bubbles: true })); }); await espera(500);
  ok('rascunho gravado', await p.evaluate(b => !!localStorage.getItem('crmnx:rasc:' + b), B));
  await p.evaluate(() => document.querySelector('#cp-e').click()); await espera(1500);
  ok('enviar apaga o rascunho', await p.evaluate(b => !localStorage.getItem('crmnx:rasc:' + b), B), await p.evaluate(() => 'campo=' + JSON.stringify(document.querySelector('#cp-t') && document.querySelector('#cp-t').value)));
  // modo foco
  await key(p, 'f', { alt: true }); await espera(500);
  ok('Alt+F esconde o menu e a ficha', await p.evaluate(() => getComputedStyle(document.querySelector('#nav')).display === 'none' && getComputedStyle(document.querySelector('#pf')).display === 'none'));
  await p.evaluate(() => { C.sel = ''; desenhar(); }); await espera(400);
  ok('foco continua depois de redesenhar', await p.evaluate(() => getComputedStyle(document.querySelector('#nav')).display === 'none'));
  await key(p, 'f', { alt: true }); await espera(400);
  ok('Alt+F volta', await p.evaluate(() => getComputedStyle(document.querySelector('#nav')).display !== 'none'));
  // ? e aparência
  await p.evaluate(() => document.body.focus()); await key(p, '?'); await espera(400);
  ok('? abre Aparência e atalhos', await p.evaluate(() => (document.querySelector('#mr .md h3') || {}).textContent === 'Aparência e atalhos'));
  await p.evaluate(() => document.querySelector('#ap-dens [data-v="comp"]').click()); await espera(200);
  ok('lista compacta', await p.evaluate(() => document.documentElement.classList.contains('ap-compacto')));
  await p.evaluate(() => document.querySelector('#ap-dens [data-v="conf"]').click());
  await p.evaluate(() => { const c = document.querySelector('#ap-sdica'); c.checked = false; c.dispatchEvent(new Event('change')); }); await espera(200);
  ok('desligar explicação esconde', await p.evaluate(() => getComputedStyle(document.querySelector('.ap-ms')).display === 'none'));
  await p.evaluate(() => { const c = document.querySelector('#ap-sdica'); c.checked = true; c.dispatchEvent(new Event('change')); });
  await p.evaluate(() => document.querySelector('#ap-tema [data-v="escuro"]').click()); await espera(200);
  ok('tema escuro', await p.evaluate(() => document.documentElement.classList.contains('ar-esc') && localStorage.getItem('crmnx:tema') === '"escuro"'));
  await p.evaluate(() => document.querySelector('#ap-tema [data-v="claro"]').click());
  await key(p, 'Escape'); await espera(300);
  // Alt+P e Alt+N
  await key(p, 'p', { alt: true }); await espera(500);
  ok('Alt+P abre Consultar protocolo', await p.evaluate(() => (document.querySelector('#mr .md h3') || {}).textContent === 'Consultar protocolo'));
  await p.evaluate(() => fechar()); await key(p, 'n', { alt: true }); await espera(500);
  ok('Alt+N abre Nova conversa', await p.evaluate(() => /Nova conversa/.test((document.querySelector('#mr .md h3') || {}).textContent || '')));
  await p.evaluate(() => fechar());
  const e = erros.filter(x => !/404|Failed/.test(x)); ok('sem erro na página', !e.length, e.join(' | '));
  const g = await p.evaluate(() => window.__engs || []); ok('sem erro engolido', !g.length, g.join(' | ').slice(0, 400));
  await b.close(); }
// novidades uma vez
process.env.NOVAP = '1';
{ const { b, p } = await abrir({ user: U }); await espera(4000);
  ok('Novidades aparecem na primeira vez', await p.evaluate(() => (document.querySelector('#mr .md h3') || {}).textContent === 'Novidades do CRM'));
  await p.reload({ waitUntil: 'domcontentloaded' }); await espera(4500);
  ok('Novidades não repetem', await p.evaluate(() => !document.querySelector('#mr').innerHTML));
  await b.close(); }
delete process.env.NOVAP;
{ const { b, p } = await abrir({ user: U, url: 'crm.html?visual=classico' });
  ok('?visual=classico desliga', await p.evaluate(() => !document.documentElement.classList.contains('crm-ap') && document.documentElement.classList.contains('crm-cl')));
  await b.close(); }
{ const { b, p, erros } = await abrir({ user: U, w: 390, h: 844 });
  await p.evaluate(() => abrir('sp:2610284625')); await espera(800);
  ok('celular: sem botão de foco', await p.evaluate(() => !document.querySelector('#ap-foco') || getComputedStyle(document.querySelector('#ap-foco')).display === 'none'));
  await p.evaluate(() => crmTodasFuncoes()); await espera(500);
  ok('celular: janela de baixo para cima', await p.evaluate(() => Math.round(document.querySelector('#mr .md').getBoundingClientRect().bottom) >= 843));
  ok('celular: sem erro', !erros.filter(x => !/404|Failed/.test(x)).length);
  await b.close(); }
console.log(R.join('\n')); console.log(R.filter(x => x.startsWith('FALHA')).length + ' falhas de ' + R.length);
process.exit(0);
