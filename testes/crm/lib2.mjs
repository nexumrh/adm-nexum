import puppeteer from 'puppeteer-core';
import { fileURLToPath } from 'url';
import fs from 'fs'; import path from 'path';
const T = path.dirname(fileURLToPath(import.meta.url)), RAIZ = process.env.RAIZ || path.resolve(T, '../..');
const CHROME = process.env.CHROME || ['/usr/bin/google-chrome', '/usr/bin/chromium', '/tmp/chromium'].find(f => fs.existsSync(f));
const JSPDF = path.join(T, 'node_modules/jspdf/dist/jspdf.umd.min.js');
fs.mkdirSync(path.join(T, 'shots'), { recursive: true }); fs.mkdirSync(path.join(T, 'm2'), { recursive: true });
const FAKE = fs.readFileSync(T + '/fake-firebase.js', 'utf8'), SEED = fs.readFileSync(T + '/seed.js', 'utf8');
const PDF = Buffer.from('%PDF-1.4 teste').toString('base64');
export const PEDIDOS = [];
const extra = `
  S0 = window.__SEED; S0['plataforma/publico'].payUrl = 'https://pay.test';
  S0['tenants/t1'].nexumPayMatricula = 'M1234567'; S0['tenants/t1'].recrutamento = true;
  S0['plataforma/crm'].atalhos.push({ atalho: 'boleto', titulo: 'Segunda via', texto: 'Olá, {nome}! A segunda via do boleto da {empresa} vence em {vencimento}. Protocolo {protocolo}.', cat: 'Plano e pagamento' });
  S0['crm_imagens/i1'] = { nome: 'Tabela de planos', cat: 'Vendas', legenda: 'Segue a tabela, {nome}.', data: 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/wAALCAABAAEBAREA/8QAFAABAAAAAAAAAAAAAAAAAAAACf/EABQQAQAAAAAAAAAAAAAAAAAAAAD/2gAIAQEAAD8AKp//2Q==', porEmail: 'wevellenerrera21@gmail.com', por: 'Wevellen' };
  S0['suporte/2610284625'].docsCrm = [{ tipo: 'termos', nome: 'Termos de uso (NEXUM RH)', como: 'link', em: new Date(Date.now() - 864e5).toISOString(), por: 'Ana Souza' }];
`;
export async function abrir({ w = 1366, h = 768, url = 'crm.html', user, semRegrasImg, antes = '' } = {}) {
  const b = await puppeteer.launch({ headless: true, executablePath: CHROME, args: ['--no-sandbox', '--disable-gpu', '--font-render-hinting=none', ...(CHROME === '/tmp/chromium' ? ['--single-process', '--no-zygote'] : [])] });
  const p = await b.newPage(); await p.setViewport({ width: w, height: h });
  // abas novas (window.open, links com target=_blank) não saem para a internet: fecham na hora
  b.on('targetcreated', async t => { try { if (t.type() === 'page') { const np = await t.page(); if (np && np !== p) await np.close(); } } catch (e) {} });
  const erros = [];
  p.on('pageerror', e => erros.push('pageerror: ' + e.message));
  p.on('console', m => { if (m.type() === 'error') erros.push('console: ' + m.text()); });
  await p.evaluateOnNewDocument(`window.__USER=${JSON.stringify(user || null) === 'null' ? 'undefined' : JSON.stringify(user)};` + SEED + `\nvar S0;` + extra + `\nwindow.__engs=[];self.__engX=1;` + (process.env.NOVAP ? '' : "try{localStorage.setItem('crmnx:apnov','\"23dez\"')}catch(e){}") + antes);
  await p.setRequestInterception(true);
  const H = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': '*' };
  const J = (r, o, s = 200) => r.respond({ status: s, headers: H, contentType: 'application/json', body: JSON.stringify(o) });
  p.on('request', r => {
    const u = r.url();
    if (r.method() === 'OPTIONS') return r.respond({ status: 204, headers: H });
    // o Chrome completo (o do GitHub Actions) pede o favicon.ico, que o site não tem: responde vazio para não virar erro 404 no console
    if (/\/favicon\.ico(\?|$)/.test(u)) return r.respond({ status: 204, body: '' });
    if (u.includes('pay.nexumdp.com.br/api.json')) return J(r, { api: '' });
    if (u.startsWith('https://pay.test/api/dono/')) { const rota = u.split('/').pop(), d = JSON.parse(r.postData() || '{}'); PEDIDOS.push([rota, d]);
      if (rota === 'documentos' && global.__ANTIGO) return J(r, { erro: 'Rota não existe.' }, 404);
      if (rota === 'cliente') return J(r, { cliente: { nome: 'Studio Lima', email: 'x@y' }, faturas: [{ id: 'f2', situacao: 'PAGA', competencia: '2026-12', valor: 149, valorPago: 149, pagoData: '2026-12-05', forma: 'PIX', nota: { situacao: 'AUTORIZADA', numero: '777', pdfUrl: 'https://nf.test/777.pdf' }, asaas: { invoiceUrl: 'https://www.asaas.com/i/abc' } }] });
      if (rota === 'documentos') return J(r, d.tid === 't1' ? { cliente: { matricula: 'M1234567', nome: 'Studio Lima', email: 'contato@studiolima.com.br', sistema: 'NEXUM RH' }, faturas: [
        { id: 'f2', ref: 'Mensalidade de dez/2026', competencia: '2026-12', valor: 149, valorPago: 149, pagoData: '2026-12-05', forma: 'PIX', recibo: 'R-0002', nota: { situacao: 'AUTORIZADA', numero: '777', pdfUrl: 'https://nf.test/777.pdf', temArquivo: false } },
        { id: 'f1', ref: 'Mensalidade de nov/2026', competencia: '2026-11', valor: 149, valorPago: 149, pagoData: '2026-11-04', forma: 'BOLETO', recibo: 'R-0001', nota: { situacao: 'AUTORIZADA', numero: '55', pdfUrl: '', temArquivo: true } }] } : { cliente: null, faturas: [] });
      if (rota === 'recibo') return J(r, { nome: 'Comprovante-R-000' + d.id.slice(1) + '.pdf', base64: PDF });
      if (rota === 'notaPdf') return J(r, { nome: 'Nota-fiscal-55.pdf', base64: PDF });
      if (rota === 'chamados') return J(r, { itens: [] });
      return J(r, {}); }
    if (u.includes('workers.dev/api/contrato/lista')) return J(r, { assinados: [{ id: 'ct1', sistema: 'rh', versao: '2.0', aceiteEm: '2026-11-20T15:00:00Z', plano: 'Ponto Essencial', contratante: { nome: 'Studio Lima', doc: '15030030000118', email: 'contato@studiolima.com.br' } }], links: [] });
    if (u.includes('workers.dev/api/contrato/pdf')) return J(r, { nome: 'Contrato-NEXUM-RH.pdf', b64: PDF });
    if (u.includes('gstatic.com/firebasejs')) return r.respond({ status: 200, contentType: 'application/javascript', body: u.includes('firebase-app-compat') ? FAKE : '' });
    if (u.startsWith('http://crm.local/')) { const f = path.join(RAIZ, decodeURIComponent(new URL(u).pathname)); if (fs.existsSync(f) && fs.statSync(f).isFile()) { const ct = f.endsWith('.js') ? 'application/javascript' : f.endsWith('.html') ? 'text/html' : 'application/octet-stream'; let body = fs.readFileSync(f); if (f.endsWith('seg-adm.js')) body = 'window.nxGate2=null;'; return r.respond({ status: 200, contentType: ct, body }); } return r.respond({ status: 404, body: '' }); }
    if (u.includes('jspdf') && u.endsWith('jspdf.umd.min.js')) return r.respond({ status: 200, contentType: 'application/javascript', body: fs.readFileSync(JSPDF) });
    if (u.startsWith('data:')) return r.continue();
    return r.respond({ status: 200, headers: H, contentType: 'application/json', body: '{}' });
  });
  await p.goto('http://crm.local/' + url, { waitUntil: 'domcontentloaded' });
  await p.evaluate(() => { const o = self.__eng; self.__eng = e => { (window.__engs = window.__engs || []).push(String(e && (e.stack || e.message) || e).slice(0, 300)); return o && o(e); }; });
  await new Promise(r => setTimeout(r, 1500));
  return { b, p, erros };
}
export const espera = ms => new Promise(r => setTimeout(r, ms));
