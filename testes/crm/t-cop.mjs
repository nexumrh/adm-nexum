// 27/12: notas internas no lugar da próxima ação, CRM que aprende, copiloto, mudar de plano com link e ativar plano
import { abrir, espera } from './lib2.mjs';
const R = []; const ok = (n, c, x = '') => { const l = `${c ? 'OK  ' : 'FALHA'} ${n} ${x}`; R.push(l); console.log(l); };
const shot = async (p, n) => { await p.evaluate(() => document.querySelectorAll('#toast > div').forEach(x => x.remove())); await p.screenshot({ path: `m2/${n}.png` }); };
const W = process.env.W ? +process.env.W : 1366;
const ANTES = `S0['wa_conversas/n_5545955556666/msgs/m2'] = { de: 'cliente', t: 'Quanto custa o plano Profissional por mês?', em: new Date().toISOString() };
  S0['wa_conversas/n_5545955556666'].ultimaMsg = 'Quanto custa o plano Profissional por mês?';
  S0['wa_conversas/n_5545988887777/msgs/m1'] = { de: 'cliente', t: 'Recebi a cobrança, pode mandar o PIX?', em: new Date(Date.now() - 75 * 60000).toISOString() };
  S0['wa_conversas/n_5545988887777'].notasCrm = [{ id: 'n1', t: 'Cliente prefere contato à tarde.', em: new Date(Date.now() - 864e5).toISOString(), por: 'Ana Souza' }];`;
/* IA simulada: devolve conforme o pedido */
const IA = `window.__propSrvOk = true; window.__iaPedidos = []; window.__iaFake = async (msgs) => { const u = msgs[msgs.length - 1].content; window.__iaPedidos.push(u);
  if (/3 op[cç][oõ]es/.test(u)) return JSON.stringify({ opcoes: [{ rot: 'Curta', t: 'O Profissional sai por R$ 349 por mês.' }, { rot: 'Completa', t: 'O plano Profissional atende até 50 funcionários e sai por R$ 349 por mês.' }, { rot: 'Próximo passo', t: 'Posso ativar o teste grátis de 7 dias para você agora?' }] });
  if (/Reescreva/.test(u)) return 'Olá! O plano Profissional custa R$ 349 por mês.';
  return '**Resposta:** O Profissional custa R$ 349 por mês e tem teste grátis de 7 dias.'; };`;

async function rodar(U, extra) {
  const { b, p, erros } = await abrir({ user: U, w: W, antes: ANTES + IA + (extra || '') });
  /* o Firebase simulado não guarda Timestamp com função: grava como número */
  await p.evaluate(() => { groq = (m, x) => window.__iaFake(m, x); firebase.firestore.Timestamp.fromDate = d => ({ __ts: d.getTime() }); });
  return { b, p, erros };
}

/* ---------------- proprietária ---------------- */
{
  const { b, p, erros } = await rodar({ email: 'wevellenerrera21@gmail.com', uid: 'dono' });
  await p.evaluate(() => abrir('wa:n_5545911112222')); await espera(900);
  ok('perfil sem Próxima ação', await p.evaluate(() => !/Próxima ação|próxima ação/i.test(document.querySelector('#pf').textContent) && !document.querySelector('#pf-pa')), await p.evaluate(() => document.querySelector('#pf').textContent.slice(0, 200)));
  ok('lista sem etiqueta de próxima ação', await p.evaluate(() => !/Próxima:|Sem próxima ação|Próxima ação atrasada/.test(document.body.textContent)));
  ok('perfil sem notas não mostra o quadro', await p.evaluate(() => !document.querySelector('#pf-nt')));
  /* responder: não abre a janela da próxima ação e o CRM aprende */
  await p.evaluate(() => { const t = document.querySelector('#cp-t'); t.value = 'Olá, Rafael! O Profissional custa R$ 349 por mês. Me chama no (45) 99999-1234 ou rafael@autopecas.com.br.'; document.querySelector('#cp-e').click(); }); await espera(1500);
  ok('enviar não abre "Defina a próxima ação"', await p.evaluate(() => !/próxima ação/i.test((document.querySelector('#mr') || {}).textContent || '')));
  const ap = await p.evaluate(async () => (await FB.db.collection('crmAprendizado').get()).docs.map(d => d.data()));
  ok('aprendeu a resposta', ap.length === 1, JSON.stringify(ap).slice(0, 300));
  ok('sem dados pessoais no aprendizado', ap.length === 1 && !/Rafael|99999|autopecas|@/.test(ap[0].p + ap[0].r) && /\{nome\}/.test(ap[0].r) && /349/.test(ap[0].r) && !/\[telefone\]|\[e-mail\]/.test(ap[0].r), ap[0] && ap[0].r);
  ok('pergunta guardada', ap.length === 1 && /preço do plano Profissional/.test(ap[0].p));
  ok('assunto sensível não é guardado', await p.evaluate(() => !crmCopiloto.guardavel('Mandei o atestado do funcionário com o CID', 'Recebi o atestado, vou lançar no ponto.') && crmCopiloto.guardavel('Como gero a folha?', 'Em Financeiro > Folha mensal, escolha o mês.')));
  /* nota interna aparece no lugar da próxima ação */
  await p.evaluate(() => { C.nota = true; desenharComposer(); document.querySelector('#cp-t').value = 'Ligar amanhã sobre o desconto.'; document.querySelector('#cp-e').click(); }); await espera(1000);
  await p.evaluate(() => desenharPerfil()); await espera(300);
  ok('nota interna aparece no perfil', await p.evaluate(() => !!document.querySelector('#pf-nt') && /Ligar amanhã sobre o desconto/.test(document.querySelector('#pf-nt').textContent)));
  ok('nota interna não vira aprendizado', await p.evaluate(async () => (await FB.db.collection('crmAprendizado').get()).docs.length === 1));
  await shot(p, 'c01-notas-internas');
  /* outra conversa com pergunta parecida: aparece a resposta que a equipe já deu */
  await p.evaluate(() => { C.nota = false; abrir('wa:n_5545955556666'); }); await espera(1500);
  ok('resposta aprendida aparece em pergunta parecida', await p.evaluate(() => !!document.querySelector('#cp-apr') && /349/.test(document.querySelector('#cp-apr').textContent)), await p.evaluate(() => document.querySelector('#cp-apr') ? '' : (document.querySelector('#cp-sug') || {}).textContent));
  ok('a aprendida fica no lugar da resposta pronta genérica', await p.evaluate(() => !document.querySelector('#cp-sug')));
  await shot(p, 'c02-resposta-aprendida');
  await p.evaluate(() => document.querySelector('#cp-apr [data-ap="usar"]').click()); await espera(300);
  ok('Usar põe no campo com o nome do cliente', await p.evaluate(() => /349/.test(document.querySelector('#cp-t').value) && !/\{nome\}/.test(document.querySelector('#cp-t').value)), await p.evaluate(() => document.querySelector('#cp-t').value));
  /* Sugerir com IA mais completo */
  await p.evaluate(() => { document.querySelector('#cp-t').value = ''; sugerirIA(atual(), document.querySelector('#cp-ia')); }); await espera(800);
  const ped = await p.evaluate(() => window.__iaPedidos[window.__iaPedidos.length - 1] || '');
  ok('Sugerir com IA manda as respostas aprendidas', /Perguntas parecidas e como a equipe já respondeu/.test(ped) && /349/.test(ped));
  ok('Sugerir com IA limpa o markdown', await p.evaluate(() => { const v = document.querySelector('#cp-t').value; return /349/.test(v) && !/\*\*|^Resposta:/.test(v); }), await p.evaluate(() => document.querySelector('#cp-t').value));
  /* copiloto */
  await p.evaluate(() => document.querySelector('#cp-cop').click()); await espera(500);
  ok('copiloto abre', await p.evaluate(() => !!document.querySelector('#cop27') && document.querySelectorAll('#cop27 [data-ca]').length === 5));
  await p.evaluate(() => document.querySelector('#cop27 [data-ca="tres"]').click()); await espera(800);
  ok('3 respostas', await p.evaluate(() => document.querySelectorAll('#cop27 .cop27-op').length === 3));
  await shot(p, 'c03-copiloto');
  await p.evaluate(() => document.querySelectorAll('#cop27 [data-cu]')[2].click()); await espera(300);
  ok('Usar do copiloto põe no campo', await p.evaluate(() => /teste grátis/.test(document.querySelector('#cp-t').value)));
  await p.evaluate(() => { document.querySelector('#cop27-q').value = 'O que falta para fechar?'; document.querySelector('#cop27-f button[type=submit]').click(); }); await espera(800);
  ok('pergunta livre responde', await p.evaluate(() => document.querySelectorAll('#cop27 .cop27-c.ia').length === 2));
  ok('copiloto manda notas e conversa no contexto', await p.evaluate(() => /Conversa \(mais recente no fim\)/.test(window.__iaPedidos[window.__iaPedidos.length - 1])));
  await p.evaluate(() => document.querySelector('#cop27 [data-ct="apr"]').click()); await espera(300);
  ok('aba Aprendizado lista o que aprendeu', await p.evaluate(() => document.querySelectorAll('#cop27 .cop27-ap').length === 1 && !!document.querySelector('#cop27 [data-cd]')));
  await shot(p, 'c04-aprendizado');
  await p.evaluate(() => document.querySelector('#cop27 .cop27-x').click()); await espera(200);
  ok('copiloto fecha', await p.evaluate(() => !document.querySelector('#cop27')));
  await p.evaluate(() => document.dispatchEvent(new KeyboardEvent('keydown', { key: 'c', altKey: true, bubbles: true }))); await espera(300);
  ok('Alt + C abre o copiloto', await p.evaluate(() => !!document.querySelector('#cop27')));
  await p.evaluate(() => crmCopiloto.fechar());

  /* mudar de plano com link (Padaria Sol, Profissional) */
  await p.evaluate(() => abrir('wa:n_5545988887777')); await espera(900);
  ok('notas antigas aparecem no perfil', await p.evaluate(() => /contato à tarde/.test((document.querySelector('#pf-nt') || {}).textContent || '')));
  await p.evaluate(() => document.querySelector('#cp-mp27').click()); await espera(500);
  ok('janela Mudar de plano', await p.evaluate(() => /Mudar de plano com link/.test(document.querySelector('#mr .md h3').textContent) && [...document.querySelectorAll('#pl27-p option')].map(o => o.value).join() === 'essencial,empresa'));
  await p.evaluate(() => { const s = document.querySelector('#pl27-p'); s.value = 'empresa'; s.dispatchEvent(new Event('change')); const d = document.querySelector('#pl27-d'); d.value = '80'; d.dispatchEvent(new Event('input')); }); await espera(200);
  ok('desconto respeita o limite (proprietária 50%)', await p.evaluate(() => +document.querySelector('#pl27-d').value === 50));
  await p.evaluate(() => { const d = document.querySelector('#pl27-d'); d.value = '10'; d.dispatchEvent(new Event('input')); }); await espera(200);
  ok('mensalidade e mensagem recalculam', await p.evaluate(() => /530,10/.test(document.querySelector('#pl27-r').textContent) && /Empresarial/.test(document.querySelector('#pl27-m').value)), await p.evaluate(() => document.querySelector('#pl27-r').textContent));
  await shot(p, 'c05-mudar-plano');
  await p.evaluate(() => document.querySelector('#pl27-ok').click()); await espera(1500);
  const pw = await p.evaluate(async () => { const s = await FB.db.collection('propostasWeb').get(); return s.docs.map(d => ({ id: d.id, ...d.data() })).filter(x => x.tipo === 'mudanca'); });
  ok('proposta de mudança gravada', pw.length === 1 && pw[0].tid === 't2' && pw[0].plano === 'empresa' && pw[0].planoAtual === 'profissional' && pw[0].mensal === 530.1 && pw[0].aberturas === 0, JSON.stringify(pw[0] || {}).slice(0, 300));
  ok('parte interna com a conversa', await p.evaluate(async t => { const s = await FB.db.doc('propostasWebInt/' + t).get(); return s.exists && s.data().conv === 'wa:n_5545988887777' && s.data().tid === 't2'; }, pw[0] && pw[0].id));
  ok('link foi na conversa', await p.evaluate(async t => (await FB.db.collection('wa_conversas/n_5545988887777/msgs').get()).docs.some(d => (d.data().t || '').includes('proposta.html?t=' + t)), pw[0] && pw[0].id));
  ok('plano não muda antes da assinatura', await p.evaluate(async () => (await FB.db.doc('tenants/t2').get()).data().plano === 'profissional'));
  await espera(500); await p.evaluate(() => desenharPerfil()); await espera(300);
  ok('perfil mostra a proposta aguardando', await p.evaluate(() => /Ainda não abriu o link|Link enviado/.test(document.querySelector('#pf-cp21').textContent)));
  /* o servidor grava a assinatura: o CRM mostra e avisa */
  await p.evaluate(async t => { await FB.db.doc('propostasWeb/' + t).update({ assinada: { em: new Date().toISOString(), nome: 'João Sol', cpf: '***.456.789-**' }, status: 'assinada' }); }, pw[0] && pw[0].id); await espera(700);
  ok('perfil mostra assinada e tira Cliente aceitou', await p.evaluate(() => /Assinada por João Sol/.test(document.querySelector('#pf-cp21').textContent) && !document.querySelector('#pf-cp21 [data-cp21a^="MUD-"]')));
  await shot(p, 'c06-mudanca-assinada');
  /* ativar plano (proprietária) numa empresa em teste */
  await p.evaluate(() => { C.tenants.find(t => t.id === 't2').trial = true; }); await p.evaluate(() => { desenharComposer(); document.querySelector('#cp-at27').click(); }); await espera(500);
  ok('janela Ativar plano', await p.evaluate(() => /Ativar plano/.test(document.querySelector('#mr .md h3').textContent) && document.querySelectorAll('[name="pl27-a"]').length === 2));
  await shot(p, 'c07-ativar-plano');
  await p.evaluate(() => { document.querySelector('#pl27-aok').click(); }); await espera(1200);
  const t2 = await p.evaluate(async () => { const d = (await FB.db.doc('tenants/t2').get()).data(); return { trial: d.trial, plano: d.plano, bloq: d.bloqueado }; });
  ok('ativou o plano', t2.trial === false && t2.plano === 'profissional', JSON.stringify(t2));
  ok('registrou o pagamento', await p.evaluate(async () => (await FB.db.collection('pagamentos').get()).docs.some(d => d.data().tid === 't2' && d.data().valor === 349)));
  ok('mensagem pronta no campo', await p.evaluate(() => /Ativei o plano Profissional/.test(document.querySelector('#cp-t').value)));
  /* conversa sem empresa: ativar teste grátis */
  await p.evaluate(() => abrir('wa:n_5545955556666')); await espera(700);
  await p.evaluate(() => document.querySelector('#cp-at27').click()); await espera(400);
  ok('sem empresa: ativar teste grátis', await p.evaluate(() => /Ativar teste grátis/.test(document.querySelector('#mr .md h3').textContent)));
  await p.evaluate(() => document.querySelector('#pl27-tok').click()); await espera(300);
  ok('link de criar a conta no campo', await p.evaluate(() => /rh\.nexumdp\.com\.br\/\?plano=essencial#criar/.test(document.querySelector('#cp-t').value)));
  ok('sem Mudar de plano sem empresa', await p.evaluate(() => !document.querySelector('#cp-mp27')));
  const e = erros.filter(x => !/404|Failed/.test(x)); ok('sem erro (proprietária)', !e.length && !(await p.evaluate(() => (window.__engs || []).length)), e.join('|') + JSON.stringify(await p.evaluate(() => window.__engs)));
  await b.close();
}

/* ---------------- equipe (comercial) ---------------- */
{
  const { b, p, erros } = await rodar({ email: 'ana@nexum.com', uid: 'u-ana' }, `S0['wa_conversas/n_5545911112222'].tid = 't1'; S0['wa_conversas/n_5545911112222'].empresa = 'Studio Lima';`);
  await espera(500);
  await p.evaluate(() => abrir('wa:n_5545911112222')); await espera(900);
  await p.evaluate(() => document.querySelector('#cp-at27').click()); await espera(500);
  ok('equipe: botão pede aprovação', await p.evaluate(() => /Pedir para a proprietária aprovar/.test(document.querySelector('#pl27-aok').textContent)));
  await p.evaluate(() => document.querySelector('#pl27-aok').click()); await espera(1200);
  const ped = await p.evaluate(async () => (await FB.db.collection('pedidosEquipe').get()).docs.map(d => d.data()));
  ok('equipe: pedido para a proprietária', ped.length === 1 && ped[0].acao === 'renovar' && ped[0].tid === 't1' && ped[0].status === 'pendente' && ped[0].porUid === 'u-ana' && /Ponto Essencial/.test(ped[0].motivo), JSON.stringify(ped[0] || {}).slice(0, 300));
  ok('equipe: empresa não mudou', await p.evaluate(async () => !(await FB.db.collection('pagamentos').get()).docs.length));
  await p.evaluate(() => document.querySelector('#cp-mp27').click()); await espera(400);
  await p.evaluate(() => { const d = document.querySelector('#pl27-d'); d.value = '35'; d.dispatchEvent(new Event('input')); }); await espera(200);
  ok('equipe: desconto até 20%', await p.evaluate(() => +document.querySelector('#pl27-d').value === 20));
  await p.evaluate(() => fechar());
  const e = erros.filter(x => !/404|Failed/.test(x)); ok('sem erro (equipe)', !e.length && !(await p.evaluate(() => (window.__engs || []).length)), e.join('|') + JSON.stringify(await p.evaluate(() => window.__engs)));
  await b.close();
}
console.log(R.filter(x => x.startsWith('FALHA')).length + ' falhas de ' + R.length);
process.exit(0);
