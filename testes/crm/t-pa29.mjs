// 29/12: Tempo de resposta e Placar escondidos; "Propostas abertas pelo cliente" separado do "Para aprovar".
import { abrir, espera } from './lib2.mjs';
let falhas = 0; const ok = (c, m) => { console.log((c ? 'OK   ' : 'ERRO ') + m); if (!c) falhas++; };
const W = +process.env.W || 1366, sfx = W < 600 ? '-cel' : '';
const antes = `
  { const ag = Date.now(), iso = m => new Date(ag - m * 60000).toISOString();
    S0['propostasWeb/nova29nova29nova29nova29nova29'] = { tipo: 'nova', numero: 'PRP-20261229-F684', empresa: 'atlas rh', contato: 'Maria', plano: 'profissional', total: 3888, mensal: 324, criadoPor: 'Wevellen', criadoEm: iso(400), aberturas: 1, abertaEm: iso(60), ultimaAberturaEm: iso(60) };
    S0['propostasWebInt/nova29nova29nova29nova29nova29'] = { conv: '', criadoPor: 'Wevellen', criadoPorEmail: 'wevellenerrera21@gmail.com', criadoEm: iso(400) };
    S0['propostasWeb/aceita29aceita29aceita29aceita29'] = { tipo: 'nova', numero: 'PRP-20261229-AC01', empresa: 'Mercado Bom', total: 1788, criadoPor: 'Wevellen', criadoEm: iso(500), aberturas: 3, abertaEm: iso(300), ultimaAberturaEm: iso(90), aceita: { em: iso(80), nome: 'Carlos Bom' } };
    S0['propostasWeb/velha29velha29velha29velha29v'] = { tipo: 'nova', numero: 'PRP-20261201-OLD1', empresa: 'Antiga Ltda', total: 100, criadoEm: iso(40000), aberturas: 1, abertaEm: iso(30000), ultimaAberturaEm: iso(30000) };
  }`;
const { b, p, erros } = await abrir({ user: { email: 'wevellenerrera21@gmail.com', uid: 'dono' }, w: W, h: 900, antes });
await espera(600);
const vis = sel => p.evaluate(s => [...document.querySelectorAll(s)].filter(e => e.getClientRects().length && getComputedStyle(e).display !== 'none').length, sel);

// 1. menu
ok(await p.evaluate(() => !!document.querySelector('#nv-tr') && !!document.querySelector('#nv-plc')), 'botões continuam no código (dá para voltar)');
ok(await vis('#nv-tr') === 0 && await vis('#nv-plc') === 0, 'menu sem Tempo de resposta e sem Placar do mês');
ok(await p.evaluate(() => ['#nv-rt', '#nv-risco'].every(s => { const e = document.querySelector(s); return e && getComputedStyle(e).display !== 'none'; })), 'Retornos e Clientes em risco continuam no menu');

// 2. Hoje
await p.evaluate(() => crmIr('a:hoje')); await espera(900);
ok(await vis('[data-arv="a:hoje-tr"]') === 0 && await vis('[data-arv="a:hoje-rt"]') === 1, 'janela Hoje sem a aba Tempo de resposta (Agenda de retornos fica)');
ok(await vis('[data-kpi="a:vd-plc"]') === 0, 'Hoje sem o botão Placar completo');
let r = await p.evaluate(() => { const s = document.querySelector('section.ar-aprov'); return { aprov: !!s, texto: s ? s.innerText : '', pa: !!document.querySelector('#pa29') }; });
ok(r.aprov && !/Propostas abertas/.test(r.texto) && /Mensagens da cadência|MENSAGENS DA CADÊNCIA/i.test(r.texto), 'Para aprovar fica só com o que espera a equipe (cadência e bloqueios)');
ok(r.pa, 'cartão Propostas abertas pelo cliente aparece');
r = await p.evaluate(() => [...document.querySelectorAll('#pa29 [data-pa29]')].map(d => ({ id: d.dataset.pa29, t: d.innerText, conv: !!d.querySelector('[data-pa29a="conv"]'), ver: !!d.querySelector('[data-pa29a="ver"]'), cop: !!d.querySelector('[data-pa29a="copiar"]') })));
const nova = r.find(x => /F684/.test(x.t)), comConv = r.find(x => /AB12/.test(x.t)), aceita = r.find(x => /AC01/.test(x.t));
ok(r.length === 3 && !r.some(x => /OLD1/.test(x.t)), 'mostra só as abertas nas últimas 24 horas: ' + r.map(x => x.t.split('\n')[0]).join(', '));
ok(nova && nova.ver && nova.cop && !nova.conv && /Ainda não aceitou/.test(nova.t), 'proposta pronta sem conversa: Ver proposta, Copiar link e "Ainda não aceitou"');
ok(comConv && comConv.conv, 'proposta que saiu de uma conversa tem o botão Conversa');
ok(aceita && /Aceita por Carlos Bom/.test(aceita.t), 'proposta aceita pelo link mostra quem aceitou');
ok(await p.evaluate(() => /Não precisa de aprovação/.test(document.querySelector('#pa29').innerText)), 'explica que proposta aberta não espera aprovação');
await p.screenshot({ path: `shots/pa29-hoje${sfx}.png` });
// Ver proposta abre o link do cliente
r = await p.evaluate(() => { let u = ''; const o = window.open; window.open = x => { u = x; return null; }; document.querySelector('#pa29 [data-pa29="nova29nova29nova29nova29nova29"] [data-pa29a="ver"]').click(); window.open = o; return u; });
ok(r === 'https://rh.nexumdp.com.br/proposta.html?t=nova29nova29nova29nova29nova29', 'Ver proposta abre o link que o cliente recebeu');
// Conversa abre a conversa (onde fica Cliente aceitou)
await p.evaluate(() => document.querySelector('#pa29 [data-pa29="abc123abc123abc123abc123abc123abc123"] [data-pa29a="conv"]').click()); await espera(900);
ok(await p.evaluate(() => C.sel === 'wa:n_5545911112222'), 'Conversa abre o atendimento da proposta');

// 3. sem cadência nem bloqueio: o Para aprovar some
r = await p.evaluate(() => { const c = document.createElement('div'); c.innerHTML = '<div class="ar-pg"><section class="ar-card ar-aprov"><h3>Para aprovar<span>0</span></h3><h4 class="rt-g">Propostas abertas nas últimas 24 horas<span>1</span></h4><div class="ar-lis"><div class="ar-li">x</div></div></section><div class="ar-g3"></div></div>'; crmPropAbertas29.montar(c); return { aprov: !!c.querySelector('.ar-aprov'), pa: !!c.querySelector('#pa29') }; });
ok(!r.aprov && r.pa, 'quando só havia proposta aberta, o Para aprovar some e fica só o cartão das propostas');

// 4. Todas as funções
await p.evaluate(() => { try { fechar(); } catch (e) { } crmTodasFuncoes(); }); await espera(500);
ok(await vis('[data-clf="a:hoje-tr"]') === 0 && await vis('[data-clf="a:vd-plc"]') === 0 && await vis('[data-clf="a:hoje-rt"]') === 1, 'Todas as funções sem Tempo de resposta e sem Placar');
await p.screenshot({ path: `shots/pa29-todas${sfx}.png` });
await p.evaluate(() => { try { fechar(); } catch (e) { } });

// 5. comemoração de venda continua, sem o botão Ver o placar
await p.evaluate(() => bannerVenda62({ id: 'x', vendedor: 'Ana Souza', vendedorEmail: 'ana@nexum.com', empresa: 'Loja Nova' })); await espera(300);
ok(await vis('.vd62') === 1 && await vis('.vd62 [data-p]') === 0 && await vis('.vd62 [data-x]') === 1, 'aviso de venda fechada continua, sem o botão Ver o placar');

ok(!erros.filter(e => !/CORS|net::|Failed to load/.test(e)).length, 'sem erros na página ' + JSON.stringify(erros.slice(0, 2)));
const engs = await p.evaluate(() => (window.__engs || []).slice(0, 3)); ok(!engs.length, 'sem erros internos ' + JSON.stringify(engs));
console.log(falhas ? `\n${falhas} ERRO(S)` : '\nTUDO OK'); await b.close(); process.exit(falhas ? 1 : 0);
