// 27/12: termômetro do cliente (urgente / irritado sobe na fila) e mensagem para um grupo de clientes.
// Nada sai de verdade: o Firebase é simulado e o CRM só grava a lista; quem manda é o programa do WhatsApp.
import { abrir, espera } from './lib2.mjs';
const R = []; const ok = (n, c, x = '') => { const l = `${c ? 'OK  ' : 'FALHA'} ${n} ${c ? '' : x}`; R.push(l); console.log(l); };
const shot = async (p, n) => { await p.evaluate(() => document.querySelectorAll('#toast > div').forEach(x => x.remove())); await p.screenshot({ path: `m2/${n}.png` }); };
const W = process.env.W ? +process.env.W : 1366;
const ANTES = `
  const isoM = m => new Date(Date.now() - m * 60000).toISOString();
  S0['wa_conversas/n_5545922221111'] = { numero: '5545922221111', nome: 'Lia Urgente', empresa: 'Studio Lima', tid: 't1', coluna: 'rh', fila: 'rh', etapa: 'fila', ultimaMsg: 'O sistema está parado, ninguém consegue bater o ponto!', ultimaDe: 'cliente', ultimaDoCliente: isoM(40), naoLidas: 0, atualizadoEm: isoM(40), criadoEm: isoM(60) };
  S0['wa_conversas/n_5545922221111/msgs/m1'] = { de: 'cliente', t: 'O sistema está parado, ninguém consegue bater o ponto!', em: isoM(40) };
  S0['wa_conversas/n_5545922223333'] = { numero: '5545922223333', nome: 'Rui Calmo', coluna: 'vendas', fila: 'vendas', etapa: 'fila', ultimaMsg: 'Quando puder, não é urgente: como funciona o banco de horas?', ultimaDe: 'cliente', ultimaDoCliente: isoM(30), naoLidas: 1, atualizadoEm: isoM(30), criadoEm: isoM(31) };
  S0['wa_conversas/n_5545922223333/msgs/m1'] = { de: 'cliente', t: 'Quando puder, não é urgente: como funciona o banco de horas?', em: isoM(30) };
  S0['wa_conversas/n_5545922224444'] = { numero: '5545922224444', nome: 'Gil Bravo', coluna: 'atend', fila: 'atend', etapa: 'fila', ultimaMsg: 'Já falei isso várias vezes, isso é um absurdo', ultimaDe: 'cliente', ultimaDoCliente: isoM(50), naoLidas: 1, atualizadoEm: isoM(50), criadoEm: isoM(55) };
  S0['wa_conversas/n_5545922224444/msgs/m1'] = { de: 'cliente', t: 'Já falei isso várias vezes, isso é um absurdo', em: isoM(50) };
  S0['tenants/t6'] = { nome: 'Loja Nova Cell', plano: 'profissional', trial: true, telefone: '45944442222', responsavel: 'Igor Cell', expiraTs: { __ts: Date.now() + 9 * 864e5 }, criadoEm: isoM(60 * 24 * 6) };
  S0['tenants/t7'] = { nome: 'Ótica Visão', plano: 'profissional', telefone: '45933335555', responsavel: 'Vera Lúcia', expiraTs: { __ts: Date.now() + 200 * 864e5 }, fidelidade: { meses: 12, fim: new Date(Date.now() + 20 * 864e5).toISOString().slice(0, 10) }, criadoEm: isoM(60 * 24 * 340) };
  S0['waSemEnvios/5545966665555'] = { numero: '5545966665555', em: isoM(600), origem: 'cliente' };
  S0['plataforma/saudeCli'] = { em: Date.now() - 864e5, empresas: { t3: { n: 40, u: 5, p: 30, c: 10, f: ['O RH está sem entrar há 12 dias'] }, t1: { n: 80, u: 40, p: 30, c: 10, f: [] } } };`;
const IA = `window.__iaPedidos = []; window.__termoTeste = true; window.__iaFake = async (msgs) => { const s = msgs[0].content, u = msgs[msgs.length - 1].content; window.__iaPedidos.push(u);
  if (/classifica o humor/.test(s)) { if (/não é urgente/.test(u)) return '{"nivel":"normal","motivo":""}'; if (/absurdo/.test(u)) return 'Claro: {"nivel":"irritado","motivo":"Reclama de repetição"}'; if (/parado|folha/.test(u)) return '{"nivel":"urgente","motivo":"Ponto parado na empresa"}'; return '{"nivel":"normal","motivo":""}'; }
  return 'ok'; };`;

async function rodar(U) {
  const { b, p, erros } = await abrir({ user: U, w: W, antes: ANTES + IA });
  await p.evaluate(() => { groq = (m, x) => window.__iaFake(m, x); window.nxConfirm = async () => true; });
  return { b, p, erros };
}
const ordem = p => p.evaluate(() => [...document.querySelectorAll('#lst [data-k], #lst .it')].map(x => x.getAttribute('data-k') || x.dataset.key || '').filter(Boolean));

/* ---------------- proprietária ---------------- */
{
  const { b, p, erros } = await rodar({ email: 'wevellenerrera21@gmail.com', uid: 'dono' });
  await espera(800);
  /* termômetro pelas palavras, na hora */
  const it = await p.evaluate(() => { const l = itens(); const g = k => l.find(i => i.key === k); return { u: g('wa:n_5545922221111').termo, c: g('wa:n_5545922223333').termo || null, i: g('wa:n_5545922224444').termo }; });
  ok('sistema parado vira Urgente na hora (pelas palavras)', it.u && it.u.n === 'urgente' && it.u.fonte === 'palavras', JSON.stringify(it.u));
  ok('"não é urgente" não marca', !it.c, JSON.stringify(it.c));
  ok('reclamação forte vira Irritado', it.i && it.i.n === 'irritado', JSON.stringify(it.i));
  ok('quem marcou para depois não vira urgente pelas palavras', await p.evaluate(() => crmTermoPalavras('O ponto não abre. Pode me chamar segunda às 10h?') === null && crmTermoPalavras('Não consigo fazer a folha!').n === 'urgente'));
  const top = await p.evaluate(() => { const l = ordenar(filtrar(itens())); return l.slice(0, 3).map(i => i.key); });
  ok('urgente sobe para o topo da fila mesmo já lido', top[0] === 'wa:n_5545922221111', top.join(' '));
  ok('irritado logo depois', top[1] === 'wa:n_5545922224444', top.join(' '));
  ok('selo Urgente na lista', await p.evaluate(() => /Urgente: Sistema parado/.test(document.querySelector('#lst').textContent)));
  await shot(p, 'tm01-lista-urgente');
  /* a IA confere e grava */
  for (let k = 0; k < 10; k++) { await p.evaluate(() => crmTermoPasso()); await espera(250); }
  const db = await p.evaluate(async () => { const g = async id => ((await FB.db.collection('wa_conversas').doc(id).get()).data() || {}).termo || null; return { u: await g('n_5545922221111'), c: await g('n_5545922223333'), i: await g('n_5545922224444') }; });
  ok('IA grava urgente com motivo', db.u && db.u.n === 'urgente' && db.u.fonte === 'ia' && /Ponto parado/.test(db.u.motivo), JSON.stringify(db.u));
  ok('IA grava normal para quem disse que não é urgente', db.c && db.c.n === 'ok', JSON.stringify(db.c));
  ok('IA grava irritado', db.i && db.i.n === 'irritado' && db.i.fonte === 'ia', JSON.stringify(db.i));
  ok('IA recebeu a conversa', await p.evaluate(() => window.__iaPedidos.some(x => /Cliente: O sistema está parado/.test(x))));
  /* perfil e tirar a marca */
  await p.evaluate(() => abrir('wa:n_5545922221111')); await espera(900);
  ok('perfil mostra o motivo', await p.evaluate(() => !!document.querySelector('#tm27-pf') && /Ponto parado/.test(document.querySelector('#tm27-pf').textContent)));
  await shot(p, 'tm02-perfil-urgente');
  await p.evaluate(() => document.querySelector('#tm27-x').click()); await espera(700);
  ok('tirar a marca: some o selo e grava fonte equipe', await p.evaluate(async () => { const t = (await FB.db.collection('wa_conversas').doc('n_5545922221111').get()).data().termo; const i = itens().find(x => x.key === 'wa:n_5545922221111'); return t.fonte === 'equipe' && t.n === 'ok' && !i.termo; }));
  /* cliente escreve de novo: volta a marcar */
  await p.evaluate(async () => { const em = new Date().toISOString(); await FB.db.collection('wa_conversas').doc('n_5545922221111').update({ ultimaMsg: 'Continua parado, URGENTE', ultimaDoCliente: em, atualizadoEm: em, naoLidas: 1 }); }); await espera(500);
  ok('nova mensagem urgente marca de novo', await p.evaluate(() => { const i = itens().find(x => x.key === 'wa:n_5545922221111'); return i.termo && i.termo.n === 'urgente'; }));
  /* chat do sistema (suporte do RH) */
  await p.evaluate(async () => { const r = FB.db.doc('suporte/2610284625'), d = (await r.get()).data(); const msgs = [...(d.msgs || []), { de: 'rh', t: 'Não consigo fazer a folha e o prazo é hoje', em: new Date().toISOString() }]; await r.update({ msgs, atualizadoEm: new Date().toISOString() }); }); await espera(600);
  ok('chat do sistema também marca urgente', await p.evaluate(() => { const i = itens().find(x => x.key === 'sp:2610284625'); return i && i.termo && i.termo.n === 'urgente'; }));
  /* finalizado não marca */
  ok('conversa finalizada não fica marcada', await p.evaluate(() => itens().filter(i => i.etapa === 'fim').every(i => !i.termo)));

  /* ---------- mensagem para grupo ---------- */
  const fila0 = await p.evaluate(async () => (await FB.db.collection('wa_fila').get()).docs.length);
  await p.evaluate(() => crmClIr('a:au-camp')); await espera(900);
  ok('tela Mensagem para grupo abre', await p.evaluate(() => !!document.querySelector('#cp27')));
  ok('avisa que o programa precisa da versão 1.8', await p.evaluate(() => /versão 1\.7/.test(document.querySelector('#cp27').textContent) && /1\.8/.test(document.querySelector('#cp27').textContent)));
  ok('item no menu Gestão', await p.evaluate(() => !!document.querySelector('[data-cp27nav]')));
  await shot(p, 'cp01-tela-vazia');
  await p.evaluate(() => document.querySelector('#cp27-nova').click()); await espera(800);
  const q = await p.evaluate(() => Object.fromEntries([...document.querySelectorAll('.cp27-g label')].map(l => [l.querySelector('input').value, +l.querySelector('.q').textContent])));
  ok('teste grátis: tira quem pediu para não receber (Oficina Teste)', q.teste === 1, JSON.stringify(q));
  ok('planos: Essencial 1 (sem o vencido), Profissional 2, Empresarial 1', q.essencial === 1 && q.profissional === 2 && q.empresa === 1, JSON.stringify(q));
  ok('fidelidade vencendo em 30 dias', q.fid === 1, JSON.stringify(q));
  ok('sem uso há 7 dias (pela Saúde do cliente)', q.semuso >= 1 && q.semuso <= q.todos, JSON.stringify(q));
  ok('aviso de quem pediu para não receber', await p.evaluate(() => /1 pediram para não receber/.test(document.querySelector('#cp27-n').textContent)));
  ok('prévia com o nome do cliente e o SAIR', await p.evaluate(() => { const t = document.querySelector('#cp27-pv').textContent; return /Olá, Igor!/.test(t) && /Loja Nova Cell/.test(t) && /responda SAIR/.test(t); }), await p.evaluate(() => document.querySelector('#cp27-pv').textContent));
  await shot(p, 'cp02-nova-teste');
  /* grupo Profissional, tira um da lista, texto próprio */
  await p.evaluate(() => { const r = document.querySelector('input[name="cp27g"][value="profissional"]'); r.checked = true; r.dispatchEvent(new Event('change')); }); await espera(300);
  await p.evaluate(() => { const c = [...document.querySelectorAll('[data-cpt]')].find(x => x.dataset.cpt === '5545988887777'); c.checked = false; c.dispatchEvent(new Event('change')); }); await espera(300);
  ok('tirar da lista atualiza a contagem', await p.evaluate(() => /^1 cliente na lista/.test(document.querySelector('#cp27-res').textContent)), await p.evaluate(() => document.querySelector('#cp27-res').textContent));
  await p.evaluate(() => { const t = document.querySelector('#cp27-t'); t.value = 'Oi, {nome}! A {empresa} já pode usar o relatório novo de horas extras.'; t.dispatchEvent(new Event('input')); }); await espera(200);
  ok('prévia acompanha o texto', await p.evaluate(() => /Oi, Vera! A Ótica Visão já pode usar o relatório novo/.test(document.querySelector('#cp27-pv').textContent)));
  await p.evaluate(() => { const s = document.querySelector('#cp27-r'); s.value = 'lento'; s.dispatchEvent(new Event('change')); }); await espera(200);
  ok('estimativa do ritmo', await p.evaluate(() => /1 mensagem: cerca de 1 hora/.test(document.querySelector('#cp27-n').textContent)));
  await shot(p, 'cp03-nova-profissional');
  await p.evaluate(() => document.querySelector('#cp27-salvar').click()); await espera(1200);
  const c1 = await p.evaluate(async () => { const s = await FB.db.collection('waCampanhas').get(); const d = s.docs[0]; if (!d) return null; const l = await FB.db.collection('waCampanhas').doc(d.id).collection('destinos').get(); return { id: d.id, ...d.data(), dest: l.docs.map(x => x.data()) }; });
  ok('salvar sem enviar fica como rascunho', c1 && c1.status === 'rascunho' && c1.total === 1 && c1.ritmo.porHora === 10 && c1.filaResp === 'vendas', JSON.stringify(c1 || {}).slice(0, 300));
  ok('lista com o cliente certo e sem o tirado', c1 && c1.dest.length === 1 && c1.dest[0].numero === '5545933335555' && c1.dest[0].nome === 'Vera Lúcia' && c1.dest[0].status === 'pendente', JSON.stringify(c1 && c1.dest));
  ok('nada foi para a fila de saída', await p.evaluate(async () => (await FB.db.collection('wa_fila').get()).docs.filter(d => d.data().camp || d.data().por === 'campanha').length === 0));
  ok('rascunho aparece com Começar o envio', await p.evaluate(() => !!document.querySelector('[data-cpa="iniciar"]') && /Rascunho/.test(document.querySelector('#cp27').textContent)));
  await p.evaluate(() => document.querySelector('[data-cpa="iniciar"]').click()); await espera(700);
  ok('Começar o envio muda para enviando', await p.evaluate(async () => (await FB.db.collection('waCampanhas').get()).docs[0].data().status === 'enviando'));
  await p.evaluate(() => document.querySelector('[data-cpa="pausar"]').click()); await espera(600);
  ok('Pausar', await p.evaluate(async () => (await FB.db.collection('waCampanhas').get()).docs[0].data().status === 'pausada'));
  await p.evaluate(() => document.querySelector('[data-cpa="continuar"]').click()); await espera(600);
  ok('Continuar', await p.evaluate(async () => (await FB.db.collection('waCampanhas').get()).docs[0].data().status === 'enviando'));
  await shot(p, 'cp04-lista-envios');
  await p.evaluate(() => document.querySelector('[data-cpa="ver"]').click()); await espera(700);
  ok('Ver a lista mostra a situação e o texto final', await p.evaluate(() => /Esperando a vez/.test(document.querySelector('#mr').textContent) && /Oi, Vera!/.test(document.querySelector('#mr').textContent)));
  await p.evaluate(() => fechar());
  await p.evaluate(() => document.querySelector('[data-cpa="cancelar"]').click()); await espera(600);
  ok('Cancelar', await p.evaluate(async () => (await FB.db.collection('waCampanhas').get()).docs[0].data().status === 'cancelada'));
  ok('ainda nada na fila de saída (quem envia é o programa)', await p.evaluate(async () => (await FB.db.collection('wa_fila').get()).docs.length) === fila0);
  /* não querem receber */
  await p.evaluate(() => document.querySelector('#cp27-sem').click()); await espera(500);
  ok('lista de quem não quer receber', await p.evaluate(() => /respondeu SAIR/.test(document.querySelector('#mr').textContent) && !!document.querySelector('[data-cpv]')));
  await p.evaluate(() => { document.querySelector('#cp27-sn').value = '(45) 93333-5555'; document.querySelector('#cp27-sa').click(); }); await espera(700);
  ok('acrescentar número manualmente', await p.evaluate(async () => (await FB.db.collection('waSemEnvios').doc('5545933335555').get()).exists));
  await shot(p, 'cp05-nao-querem');
  await p.evaluate(() => fechar());
  /* perfil da conversa */
  await p.evaluate(() => { C.view = 'inbox'; desenhar(); abrir('wa:n_5545922224444'); }); await espera(900);
  ok('perfil tem "Não mandar mensagem para grupo"', await p.evaluate(() => !!document.querySelector('#pf-cp27-s')));
  await p.evaluate(() => document.querySelector('#pf-cp27-s').click()); await espera(800);
  ok('perfil marca e mostra', await p.evaluate(async () => (await FB.db.collection('waSemEnvios').doc('5545922224444').get()).exists && /Não recebe mensagem para grupo/.test(document.querySelector('#pf').textContent)));
  const er = erros.filter(e => !/favicon|net::|Failed to load resource/.test(e));
  ok('sem erro na tela', !er.length, er.join(' | ').slice(0, 400));
  await b.close();
}

/* ---------------- suporte: vê, não cria ---------------- */
{
  const { b, p, erros } = await rodar({ email: 'bruno@nexum.com', uid: 'u-bruno' });
  await espera(800);
  await p.evaluate(() => crmClIr('a:au-camp')); await espera(900);
  ok('suporte vê a tela sem o botão de criar', await p.evaluate(() => !!document.querySelector('#cp27') && !document.querySelector('#cp27-nova')));
  ok('suporte vê o termômetro', await p.evaluate(() => itens().some(i => i.termo && i.termo.n === 'urgente')));
  const er = erros.filter(e => !/favicon|net::|Failed to load resource/.test(e));
  ok('sem erro na tela (suporte)', !er.length, er.join(' | ').slice(0, 400));
  await b.close();
}
/* ---------------- comercial: cria ---------------- */
{
  const { b, p, erros } = await rodar({ email: 'ana@nexum.com', uid: 'u-ana' });
  await espera(800);
  await p.evaluate(() => crmClIr('a:au-camp')); await espera(900);
  ok('comercial pode criar', await p.evaluate(() => !!document.querySelector('#cp27-nova')));
  await p.evaluate(() => document.querySelector('#cp27-nova').click()); await espera(800);
  await p.evaluate(() => document.querySelector('#cp27-ir').click()); await espera(1500);
  ok('comercial começa o envio direto (teste grátis, 1 cliente)', await p.evaluate(async () => { const d = (await FB.db.collection('waCampanhas').get()).docs.map(x => x.data()); return d.length === 1 && d[0].status === 'enviando' && d[0].criadoPorEmail === 'ana@nexum.com' && d[0].grupo.k === 'teste'; }));
  const er = erros.filter(e => !/favicon|net::|Failed to load resource/.test(e));
  ok('sem erro na tela (comercial)', !er.length, er.join(' | ').slice(0, 400));
  await b.close();
}
const f = R.filter(l => l.startsWith('FALHA')).length;
console.log(`\n${f} falhas de ${R.length}`);
process.exit(f ? 1 : 0);
