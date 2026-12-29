// Checagem do CRM: roda todos os testes do crm.html com dados simulados (nada do Firebase de verdade).
// Uso: cd testes/crm && npm ci && node rodar.mjs      (CHROME=/caminho/do/chrome se não achar sozinho)
// Sai com código 1 se algum teste falhar; o GitHub não publica a mudança do CRM nesse caso (ver LEIA-ME.md).
import { spawn } from 'child_process';
import { fileURLToPath } from 'url';
import path from 'path';
const DIR = path.dirname(fileURLToPath(import.meta.url));
const TESTES = [
  ['t-rev', 'filtros à vista, transferir chat do suporte, menu, kanban'],
  ['t-rev', 'o mesmo no celular', { W: '390' }],
  ['t-filtro-print', 'cliente esperando aparece em Abertos (caso do print de 23/12)'],
  ['t-filtro-print', 'o mesmo no celular', { W: '390' }],
  ['t-ss', 'conversas separadas por sistema'],
  ['t-ss2', 'chamado do suporte com filtro guardado'],
  ['t-pf', 'proposta comercial e Plano Fidelidade'],
  ['t-cons', 'Atribuídos a mim, janelas e menu'],
  ['t-melh', 'clientes esfriando, ficha e configurações'],
  ['t-of', 'ofertas da ficha do cliente'],
  ['t-ap', 'telas do CRM alto padrão'],
  ['t-cop', 'notas internas, CRM que aprende, copiloto, mudar de plano com link e ativar plano'],
  ['t-cop', 'o mesmo no celular', { W: '390' }],
  ['t-eq27', 'rodízio das conversas, pausa, retorno agendado, passagem de turno e produtividade'],
  ['t-eq27', 'o mesmo no celular', { W: '390' }],
  ['t-indeq', 'indicação da equipe pelo NEX: etiqueta e situação do lead na indicação'],
  ['t-camp', 'termômetro do cliente e mensagem para grupo'],
  ['t-camp', 'o mesmo no celular', { W: '390' }],
  ['t-pa29', 'sem Tempo de resposta e Placar; propostas abertas fora do Para aprovar'],
  ['t-pa29', 'o mesmo no celular', { W: '390' }],
  ['t-oa29', 'oferta aceita pelo cliente: quem mandou conclui, plano muda e lança no NEX'],
  ['t-risco', 'Clientes em risco abre a lista de empresas de qualquer tela'],
  ['t-risco', 'o mesmo no celular', { W: '390' }],
  ['r-rev1', 'cada item do menu abre sem erro'],
  ['r-rev1', 'cada item do menu no celular', { W: '390' }],
  ['r-rev2', 'atender, responder, finalizar e reabrir em cada sistema'],
  ['r-rev3', 'configurações, todas as funções, ficha, nova conversa, kanban, contratos, NEXUM PAY'],
];
const so = process.argv.slice(2);
function rodar([arq, nome, env = {}]) {
  return new Promise(res => {
    const t0 = Date.now(); let out = '';
    const c = spawn(process.execPath, [arq + '.mjs'], { cwd: DIR, env: { ...process.env, ...env } });
    const fim = setTimeout(() => { out += '\n[tempo esgotado: 4 min]'; c.kill('SIGKILL'); }, 240000);
    c.stdout.on('data', d => out += d); c.stderr.on('data', d => out += d);
    c.on('close', code => {
      clearTimeout(fim);
      const n = (re) => { const m = out.match(re); return m ? +m[1] : 0; };
      const falhas = n(/(\d+) falhas de \d+/) + n(/FALHAS:\s*(\d+)/) + n(/itens com erro:\s*(\d+)/) + n(/(\d+) ERRO\(S\)/);
      const linhas = out.split('\n').filter(l => /^(ERRO|FALHA)/.test(l) || /"erros":\[[^\]]/.test(l) || /tempo esgotado|Error|error/.test(l));
      res({ arq, nome, env, ok: code === 0 && falhas === 0 && !/tempo esgotado/.test(out), code, falhas, linhas, s: ((Date.now() - t0) / 1000).toFixed(0), out });
    });
  });
}
let ruins = 0;
for (const t of TESTES) {
  if (so.length && !so.includes(t[0])) continue;
  const r = await rodar(t);
  const rot = `${r.arq}${r.env.W ? ' (celular)' : ''}`;
  console.log(`${r.ok ? 'OK   ' : 'FALHA'} ${rot.padEnd(18)} ${r.nome} (${r.s}s)`);
  if (!r.ok) { ruins++; console.log((r.linhas.length ? r.linhas : r.out.trim().split('\n').slice(-15)).map(l => '      ' + l.slice(0, 300)).join('\n')); }
}
console.log(ruins ? `\nCRM COM PROBLEMA: ${ruins} teste(s) falharam. A mudança do CRM não vai ao ar.` : '\nCRM OK: todos os testes passaram.');
process.exit(ruins ? 1 : 0);
