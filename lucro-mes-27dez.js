/* =====================================================================
   Painel do Dono > FINANCEIRO > Lucro do mês (27/12/2026, pedido da Wevellen)
   Só para a proprietária. Junta, mês a mês:
   - Receita: as faturas pagas do NEXUM PAY (pay_faturas, por sistema), os
     links do Asaas pagos pelo Painel ou pelo site (cobrancas, sem repetir o
     que já é fatura do PAY) e os recebimentos registrados à mão no Painel
     (pagamentos, sem os espelhos do Asaas nem cortesias). As duas últimas
     linhas podem ser desligadas na tela.
   - Despesas que ela lança (domínio, anúncios, taxas do Asaas, contador,
     serviços pagos...), com repetição todo mês ou todo ano.
   - Comissões e bônus pagos pelo NEX (nexPagos, pela data do pagamento).
   Mostra receita, despesas, lucro e margem do mês, a comparação com o mês
   anterior e o gráfico de 12 meses (com a tabela dos 12 meses).
   Grava só em nexConfig/finDono (regra de antes: só a proprietária lê e
   grava), então nada a colar. Não cria cobrança nem mexe no NEXUM PAY.
   O núcleo fica em window.NXFIN27 (usado por anuncios-retorno-27dez.js).
   Voltar: tirar a linha <script src="lucro-mes-27dez.js"> do index.html
   (a tela de anúncios depende deste arquivo).
   ===================================================================== */
(function () {
  'use strict';
  if (typeof NAV === 'undefined' || typeof go !== 'function' || typeof A === 'undefined' || window.__lz27) return;
  window.__lz27 = 1;
  const W = window, D = document;
  const E = s => (typeof esc === 'function' ? esc(s) : String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])));
  const R = v => (+v || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  const r2 = v => Math.round((+v || 0) * 100) / 100;
  const SV = (d, n) => `<svg viewBox="0 0 24 24" width="${n || 18}" height="${n || 18}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const IP = {
    lucro: '<path d="M3 3v18h18"/><path d="M7 15l4-4 3 3 6-7"/><path d="M15 7h5v5"/>',
    mais: '<path d="M12 5v14M5 12h14"/>', atual: '<path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/>',
    editar: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>', lixo: '<path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/>',
    rec: '<path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>', desp: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18M7 15h4"/>',
    nex: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M17 11h5M19.5 8.5v5"/>', rep: '<path d="M17 2l4 4-4 4"/><path d="M3 11V9a3 3 0 0 1 3-3h15"/><path d="M7 22l-4-4 4-4"/><path d="M21 13v2a3 3 0 0 1-3 3H3"/>',
    tab: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M9 4v16"/>', info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>'
  };
  const MES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  const mesTxt = m => { const [a, n] = String(m).split('-').map(Number); return `${MES[n - 1] || ''} de ${a}`; };
  const mesCurto = m => { const [a, n] = String(m).split('-').map(Number); return `${(MES[n - 1] || '').slice(0, 3)}/${String(a).slice(2)}`; };
  const addMes = (m, k) => { const [a, n] = String(m).split('-').map(Number); const d = new Date(Date.UTC(a, n - 1 + k, 1)); return d.toISOString().slice(0, 7); };
  /* data no horário de Brasília (YYYY-MM-DD) a partir de número, ISO, Timestamp ou YYYY-MM-DD */
  const dataBR = v => {
    if (!v) return '';
    if (typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v)) return v;
    let ms = typeof v === 'number' ? v : v && typeof v.toDate === 'function' ? v.toDate().getTime() : Date.parse(v);
    if (isNaN(ms)) return String(v).slice(0, 10);
    return new Date(ms - 3 * 3600e3).toISOString().slice(0, 10);
  };
  const mesAtual = () => dataBR(Date.now()).slice(0, 7);
  const dono = () => A.papel === 'dono';
  const eng = e => { try { self.__eng && __eng(e); } catch (x) { } };

  const CAT = [['dominio', 'Domínio e hospedagem'], ['anuncios', 'Anúncios'], ['taxas', 'Taxas do Asaas e bancos'], ['contador', 'Contador'], ['servicos', 'Serviços e ferramentas pagas'], ['impostos', 'Impostos (DAS)'], ['equipe', 'Equipe (fora do NEX)'], ['outros', 'Outros']];
  const CATN = Object.fromEntries(CAT);
  const CANAIS = [['instagram', 'Instagram'], ['facebook', 'Facebook'], ['google', 'Google'], ['tiktok', 'TikTok'], ['youtube', 'YouTube'], ['linkedin', 'LinkedIn'], ['outro', 'Outro canal pago']];
  const CANALN = Object.fromEntries(CANAIS);
  const ORIG = { NEXUM_RH: 'NEXUM RH', NEXUMCELL: 'NexumCell', DATACON: 'DATACON', AVULSO: 'Avulso' };

  /* ======================= núcleo (dados) ======================= */
  const F = { doc: null, fontes: null, em: 0, erros: {} };
  const DOC = 'nexConfig/finDono';
  async function lerDoc(forcar) {
    if (F.doc && !forcar) return F.doc;
    try { const s = await FB.db.doc(DOC).get(); const x = s.exists ? (s.data() || {}) : {}; F.doc = { despesas: Array.isArray(x.despesas) ? x.despesas : [], canaisEmp: x.canaisEmp || {}, cfg: { somarAsaas: true, somarManual: true, ...(x.cfg || {}) } }; }
    catch (e) { F.erros.doc = e.code || e.message; F.doc = F.doc || { despesas: [], canaisEmp: {}, cfg: { somarAsaas: true, somarManual: true } }; }
    return F.doc;
  }
  /* grava sempre a partir do documento atual do banco (não apaga o que outra aba gravou) */
  async function salvarDoc(fn) {
    const s = await FB.db.doc(DOC).get(), x = s.exists ? (s.data() || {}) : {};
    const atual = { despesas: Array.isArray(x.despesas) ? x.despesas : [], canaisEmp: x.canaisEmp || {}, cfg: { somarAsaas: true, somarManual: true, ...(x.cfg || {}) } };
    const novo = fn(atual) || atual;
    await FB.db.doc(DOC).set({ despesas: novo.despesas, canaisEmp: novo.canaisEmp, cfg: novo.cfg, atualizadoEm: new Date().toISOString() }, { merge: true });
    F.doc = novo; return novo;
  }
  const docs = s => s ? s.docs.map(d => ({ id: d.id, ...d.data() })) : [];
  async function pega(nome, fn) { try { const r = await fn(); delete F.erros[nome]; return r; } catch (e) { F.erros[nome] = e.code || e.message || 'erro'; return null; } }
  async function lerFontes(forcar) {
    if (F.fontes && !forcar && Date.now() - F.em < 5 * 60e3) return F.fontes;
    const [fat, cli, cob, pag, nex] = await Promise.all([
      pega('faturas', async () => docs(await FB.db.collection('pay_faturas').where('situacao', '==', 'PAGA').get())),
      pega('clientesPay', async () => docs(await FB.db.collection('pay_clientes').get())),
      pega('cobrancas', async () => Array.isArray(A.cob) && A.cob.length ? A.cob : docs(await FB.db.collection('cobrancas').get())),
      pega('pagamentos', async () => Array.isArray(A.pag) && A.pag.length ? A.pag : docs(await FB.db.collection('pagamentos').get())),
      pega('nexPagos', async () => docs(await FB.db.collection('nexPagos').get()))
    ]);
    F.fontes = { faturas: fat || [], clientesPay: cli || [], cob: cob || [], pag: pag || [], nexPagos: nex || [] }; F.em = Date.now();
    return F.fontes;
  }

  /* recebimentos com data e empresa, das três origens, sem repetir o que é a mesma cobrança */
  function recebimentos(fo, cfg) {
    fo = fo || F.fontes || {}; cfg = cfg || (F.doc && F.doc.cfg) || {};
    const cliPay = {}; (fo.clientesPay || []).forEach(c => { cliPay[c.id] = c; });
    const idsAsaasPay = new Set((fo.faturas || []).map(f => f.asaas && f.asaas.id).filter(Boolean));
    const out = [];
    (fo.faturas || []).forEach(f => {
      const v = r2(f.valorPago != null ? f.valorPago : f.valor); if (!(v > 0)) return;
      const dia = dataBR(f.pagoData || f.pagoEm); if (!dia) return;
      const c = cliPay[f.matricula] || {}, orig = f.origem || c.origem || 'AVULSO';
      out.push({ fonte: 'pay', dia, mes: dia.slice(0, 7), valor: v, sistema: ORIG[orig] || orig, empresa: f.clienteNome || c.nome || f.matricula || '', tid: orig === 'NEXUM_RH' ? (c.origemId || '') : '', pay: f.matricula || '', desc: f.descricao || '', forma: f.forma || '' });
    });
    (fo.cob || []).forEach(c => {
      if (!['RECEIVED', 'CONFIRMED', 'RECEIVED_IN_CASH'].includes(c.status) || !c.pagoEm) return;
      if (idsAsaasPay.has(c.id) || idsAsaasPay.has(c.asaasId) || idsAsaasPay.has(c.paymentId)) return;
      const v = r2(c.valor); if (!(v > 0)) return; const dia = dataBR(c.pagoEm);
      out.push({ fonte: 'asaas', dia, mes: dia.slice(0, 7), valor: v, sistema: 'Link do Asaas', empresa: c.empresa || c.nome || '', tid: c.tid || '', desc: c.descricao || c.tipo || '', forma: c.forma || '' });
    });
    (fo.pag || []).forEach(p => {
      if (/^asaas_/.test(p.id || '') || /cart|link|asaas|cortesia/i.test(p.forma || '')) return;
      const v = r2(p.valor); if (!(v > 0) || !p.data) return; const dia = dataBR(p.data);
      out.push({ fonte: 'manual', dia, mes: dia.slice(0, 7), valor: v, sistema: 'Registrado no Painel', empresa: p.empresa || '', tid: p.tid || '', desc: p.obs || p.plano || '', forma: p.forma || '' });
    });
    return out.filter(x => x.fonte === 'pay' || (x.fonte === 'asaas' && cfg.somarAsaas !== false) || (x.fonte === 'manual' && cfg.somarManual !== false)).concat(
      out.filter(x => (x.fonte === 'asaas' && cfg.somarAsaas === false) || (x.fonte === 'manual' && cfg.somarManual === false)).map(x => ({ ...x, fora: true })));
  }
  /* despesas de um mês, com as que se repetem (todo mês ou todo ano) */
  function despesasMes(m, doc) {
    doc = doc || F.doc || { despesas: [] };
    return (doc.despesas || []).filter(d => {
      const ini = String(d.data || d.mes || '').slice(0, 7); if (!ini) return false;
      if (!d.freq) return ini === m;
      if (m < ini || (d.ate && m > d.ate)) return false;
      return d.freq === 'mensal' || (d.freq === 'anual' && m.slice(5) === ini.slice(5));
    }).map(d => ({ ...d, valor: r2(d.valor) }));
  }
  function nexMes(m, fo) {
    fo = fo || F.fontes || {};
    return (fo.nexPagos || []).filter(p => +p.valor > 0 && (dataBR(p.em) || (p.mes ? addMes(p.mes, 1) + '-05' : '')).slice(0, 7) === m).map(p => ({ ...p, valor: r2(p.valor) }));
  }
  const soma = l => r2(l.reduce((s, x) => s + (+x.valor || 0), 0));
  function resumo(m) {
    const rec = recebimentos().filter(x => x.mes === m && !x.fora), des = despesasMes(m), nx = nexMes(m);
    const receita = soma(rec), despesas = soma(des), nex = soma(nx), lucro = r2(receita - despesas - nex);
    return { m, rec, des, nx, receita, despesas, nex, custos: r2(despesas + nex), lucro, margem: receita > 0 ? Math.round(lucro / receita * 1000) / 10 : null };
  }
  const serie = (fim, n) => Array.from({ length: n || 12 }, (_, i) => resumo(addMes(fim, i - (n || 12) + 1)));

  W.NXFIN27 = { lerDoc, salvarDoc, lerFontes, recebimentos, despesasMes, nexMes, resumo, serie, dataBR, mesAtual, addMes, mesTxt, mesCurto, CAT, CATN, CANAIS, CANALN, erros: () => F.erros, doc: () => F.doc, fontes: () => F.fontes, novoId: () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6) };

  /* ======================= estilo comum (lucro e anúncios) ======================= */
  const CSS = `
.fn27{--fn-gold:#C9A45C;--fn-s1:#257de0;--fn-s2:#f47230;--fn-s3:#00b894}
.fn27 .fn-hero{position:relative;overflow:hidden;border-radius:20px;padding:24px 26px 22px;margin:0 0 20px;color:#fff;isolation:isolate;
  background:radial-gradient(120% 140% at 100% 0%,rgba(46,147,255,.30) 0%,rgba(46,147,255,0) 46%),radial-gradient(90% 120% at 0% 100%,rgba(18,80,212,.35) 0%,rgba(18,80,212,0) 55%),linear-gradient(135deg,#071230 0%,#0C1D45 45%,#123073 100%);box-shadow:0 18px 40px -22px rgba(7,18,48,.65)}
.fn27 .fn-hero::after{content:"";position:absolute;left:26px;right:26px;top:0;height:1px;background:linear-gradient(90deg,transparent,rgba(201,164,92,.85),transparent)}
.fn27 .fn-eye{display:flex;align-items:center;gap:10px;margin:0 0 10px;font-size:11.5px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:#E6CF9E}
.fn27 .fn-eye i{width:6px;height:6px;border-radius:50%;background:var(--fn-gold);box-shadow:0 0 0 4px rgba(201,164,92,.18)}
.fn27 .fn-hero h2{color:#fff;font-size:23px;font-weight:700;letter-spacing:-.02em;margin:0 0 6px}
.fn27 .fn-hero p{color:rgba(235,241,255,.82);font-size:14px;line-height:1.55;max-width:820px;margin:0}
.fn27 .fn-hb{display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-top:16px}
.fn27 .fn-hb .inp{width:auto;min-width:190px;background:rgba(255,255,255,.08);border-color:rgba(255,255,255,.22);color:#fff}
.fn27 .fn-hb .inp option{color:#1B1A2E}
.fn27 .fn-hb .btn.sec{background:rgba(255,255,255,.08);border-color:rgba(255,255,255,.22);color:#fff}
.fn27 .fn-hb .btn.sec:hover{background:rgba(255,255,255,.16)}
.fn27 .fn-k{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:14px;margin:0 0 20px}
.fn27 .fn-k>div{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:16px 18px;box-shadow:0 1px 2px rgba(10,23,51,.04)}
.fn27 .fn-k small{display:flex;align-items:center;gap:7px;font-size:12.5px;font-weight:600;color:var(--mut)}
.fn27 .fn-k small svg{color:var(--pri,#1F5FE8)}
.fn27 .fn-k b{display:block;font-size:25px;font-weight:800;letter-spacing:-.02em;margin:4px 0 2px;color:var(--txt)}
.fn27 .fn-k span{font-size:12.5px;color:var(--mut)}
.fn27 .fn-k .lz{background:linear-gradient(135deg,#0B2F86,#1663F0);border:0;color:#fff}.fn27 .fn-k .lz small,.fn27 .fn-k .lz span{color:#CFE0FF}.fn27 .fn-k .lz b{color:#fff}.fn27 .fn-k .lz small svg{color:#E6CF9E}
.fn27 .fn-k .lz.neg{background:linear-gradient(135deg,#7A1F1F,#C23B3B)}
.fn27 .fn-up{color:var(--ok)!important;font-weight:700}.fn27 .fn-dn{color:var(--bad)!important;font-weight:700}
.fn27 .fn-k .lz .fn-up,.fn27 .fn-k .lz .fn-dn{color:#fff!important}
.fn27 .fn-p{background:var(--card);border:1px solid var(--line);border-radius:18px;padding:20px 22px;margin:0 0 20px;box-shadow:0 1px 2px rgba(10,23,51,.04)}
.fn27 .fn-ph{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:0 0 12px}.fn27 .fn-ph h3{display:flex;align-items:center;gap:9px;font-size:16px;margin:0;flex:1;min-width:200px}
.fn27 .fn-ph h3 span.ic{width:30px;height:30px;border-radius:9px;display:grid;place-items:center;background:var(--pri-s,#EAF1FF);color:var(--pri,#1F5FE8)}
.fn27 .fn-ph h3 em{font-style:normal;font-weight:700;color:var(--mut);font-size:14px}
.fn27 .fn-l{list-style:none;margin:0;padding:0}.fn27 .fn-l li{display:flex;align-items:center;gap:12px;padding:10px 0;border-top:1px solid var(--line2,#EEEDF4)}.fn27 .fn-l li:first-child{border-top:0}
.fn27 .fn-l li>div{flex:1;min-width:0}.fn27 .fn-l li small{display:block;color:var(--mut);font-size:12.5px}.fn27 .fn-l li .v{font-weight:700;white-space:nowrap}
.fn27 .fn-l li.fora{opacity:.55}
.fn27 .fn-bar{height:8px;border-radius:99px;background:var(--line2,#EEEDF4);overflow:hidden;margin-top:6px}.fn27 .fn-bar i{display:block;height:100%;border-radius:99px;background:var(--fn-s2)}
.fn27 table.fn-t{width:100%;border-collapse:collapse;font-size:14px}.fn27 .fn-t th{text-align:left;font-size:11.5px;letter-spacing:.06em;text-transform:uppercase;color:var(--mut);font-weight:700;padding:8px 10px;border-bottom:1px solid var(--line)}
.fn27 .fn-t td{padding:10px;border-bottom:1px solid var(--line2,#EEEDF4);vertical-align:middle}.fn27 .fn-t .n{text-align:right;white-space:nowrap}.fn27 .fn-t tfoot td{font-weight:800;border-bottom:0}
.fn27 .fn-t td small{display:block;color:var(--mut);font-size:12px}
.fn27 .fn-ib{display:inline-grid;place-items:center;width:32px;height:32px;border-radius:9px;border:1px solid var(--line);background:var(--card);color:var(--mut);cursor:pointer}.fn27 .fn-ib:hover{color:var(--pri,#1F5FE8);border-color:var(--pri,#1F5FE8)}
.fn27 .fn-tag{display:inline-flex;align-items:center;gap:5px;font-size:11.5px;font-weight:700;padding:2px 8px;border-radius:99px;background:var(--pri-s,#EAF1FF);color:var(--pri-d,#1F4FC0)}
.fn27 .fn-aviso{display:flex;gap:10px;align-items:flex-start;background:var(--warn-s);color:var(--warn);border-radius:12px;padding:12px 14px;font-size:13.5px;margin:0 0 16px}
.fn27 .fn-aviso svg{flex:none;margin-top:1px}
.fn27 .fn-chk{display:flex;align-items:center;gap:7px;font-size:12.5px;color:var(--mut);cursor:pointer;white-space:nowrap}
.fn27 .fn-vazio{padding:16px;text-align:center;color:var(--mut);font-size:14px}
.fn27 .fn-chart{position:relative}.fn27 .fn-chart svg{display:block;width:100%;height:auto}
.fn27 .fn-leg{display:flex;gap:16px;flex-wrap:wrap;font-size:12.5px;color:var(--mut);margin:0 0 8px}.fn27 .fn-leg span{display:inline-flex;align-items:center;gap:6px}.fn27 .fn-leg i{width:12px;height:12px;border-radius:3px;display:inline-block}
.fn27 .fn-leg i.ln{height:3px;border-radius:2px}
.fn27 .fn-tip{position:absolute;pointer-events:none;background:#0A1733;color:#fff;border-radius:10px;padding:9px 12px;font-size:12.5px;line-height:1.5;box-shadow:0 10px 24px -10px rgba(0,0,0,.5);white-space:nowrap;z-index:3;display:none}
.fn27 .fn-tip b{display:block;font-size:13px;margin-bottom:2px}.fn27 .fn-tip i{display:inline-block;width:9px;height:9px;border-radius:2px;margin-right:6px}
.fn27 details.fn-dt summary{cursor:pointer;font-weight:600;font-size:13.5px;color:var(--pri,#1F5FE8);margin-top:10px}
.fn27 .fn-g2{display:grid;grid-template-columns:1fr 1fr;gap:20px}@media (max-width:980px){.fn27 .fn-g2{grid-template-columns:1fr}}
.fn27 .fn-mut{color:var(--mut)}
html[data-theme="dark"] .fn27 .fn-tip{background:#ECEBF7;color:#0A1733}
`;
  if (!D.getElementById('fn27-css')) { const st = D.createElement('style'); st.id = 'fn27-css'; st.textContent = CSS; D.head.appendChild(st); }
  W.NXFIN27.svg = SV; W.NXFIN27.ic = IP;

  /* ======================= menu ======================= */
  try { ICO.lucro = IP.lucro; } catch (e) { }
  try { if (!NAV.some(n => n[0] === 'lucro')) NAV.push(['lucro', 'Lucro do mês']); } catch (e) { }
  try { const g = MENU_GRUPOS.find(x => x[0] === 'FINANCEIRO'); if (g && !g[1].includes('lucro')) g[1].unshift('lucro'); } catch (e) { }
  setTimeout(() => { try { if (A.user && D.getElementById('view') && dono() && !D.querySelector('.side .nav button[data-v="lucro"]')) renderApp(); } catch (e) { eng(e); } }, 0);
  { const _go = go; go = function (v, manter) {
      if (v !== 'lucro') return _go.apply(this, arguments);
      if (!dono()) { toast('Esta tela é só da proprietária da plataforma.', true); return _go.call(this, 'geral'); }
      /* o painel redesenha a tela a cada mudança nas empresas: aqui não precisa */
      if (manter && A.view === 'lucro' && D.querySelector('#view .fn27[data-t="lucro"]')) return;
      A.view = 'lucro'; try { $('#side').classList.remove('open'); } catch (e) { }
      $$('.side .nav button[data-v]').forEach(b => b.classList.toggle('on', b.dataset.v === 'lucro')); $('#t-view').textContent = 'Lucro do mês';
      try { $('.content').scrollTop = 0; } catch (e) { }
      tela($('#view'));
    }; }

  /* ======================= tela ======================= */
  const ST = { mes: '', verRec: '', tabela: false };
  async function tela(el, forcar) {
    if (!el) return;
    if (!el.querySelector('.fn27[data-t="lucro"]')) el.innerHTML = '<div class="fn27" data-t="lucro"><div class="panel empty"><b>Juntando receitas, despesas e pagamentos do NEX…</b></div></div>';
    await Promise.all([lerDoc(forcar), lerFontes(forcar)]);
    if (A.view !== 'lucro') return;
    desenhar(el);
  }
  function variacao(a, b) { if (!(b > 0)) return ''; const p = Math.round((a - b) / b * 1000) / 10; return `<em class="${p >= 0 ? 'fn-up' : 'fn-dn'}" style="font-style:normal">${p >= 0 ? '+' : ''}${String(p).replace('.', ',')}%</em> sobre ${E(mesCurto(addMes(ST.mes, -1)))}`; }
  function desenhar(el) {
    const m = ST.mes = ST.mes || mesAtual(), s = resumo(m), ant = resumo(addMes(m, -1)), cfg = F.doc.cfg;
    const meses = Array.from({ length: 24 }, (_, i) => addMes(mesAtual(), -i));
    const todos = recebimentos().filter(x => x.mes === m);
    const grupo = (f) => todos.filter(x => x.fonte === f);
    const porSis = {}; grupo('pay').forEach(x => { porSis[x.sistema] = r2((porSis[x.sistema] || 0) + x.valor); });
    const erros = Object.entries(F.erros).filter(([k]) => k !== 'doc');
    const nomes = { faturas: 'faturas do NEXUM PAY', clientesPay: 'clientes do NEXUM PAY', cobrancas: 'cobranças do Asaas', pagamentos: 'pagamentos do Painel', nexPagos: 'pagamentos do NEX' };
    const porCat = {}; s.des.forEach(d => { porCat[d.cat] = r2((porCat[d.cat] || 0) + d.valor); });
    const maxCat = Math.max(1, ...Object.values(porCat));
    const porPessoa = {}; s.nx.forEach(p => { const k = String(p.email || '').toLowerCase(); porPessoa[k] = r2((porPessoa[k] || 0) + p.valor); });
    const linhaFonte = (f, rot, det, chave) => { const l = grupo(f), on = !chave || cfg[chave] !== false;
      return `<li class="${on ? '' : 'fora'}"><div><b>${rot}</b><small>${det} · ${l.length} recebimento(s)</small></div>${chave ? `<label class="fn-chk"><input type="checkbox" data-cfg="${chave}" ${on ? 'checked' : ''}>Somar</label>` : ''}<button class="btn sec sm" data-ver="${f}" ${l.length ? '' : 'disabled'}>${ST.verRec === f ? 'Esconder' : 'Ver'}</button><span class="v">${R(soma(l))}</span></li>${ST.verRec === f ? `<li style="display:block"><table class="fn-t"><thead><tr><th>Dia</th><th>Empresa</th><th>O quê</th><th class="n">Valor</th></tr></thead><tbody>${l.sort((a, b) => b.dia.localeCompare(a.dia)).map(x => `<tr><td>${E(x.dia.split('-').reverse().join('/'))}</td><td><b>${E(x.empresa || '—')}</b><small>${E(x.sistema)}</small></td><td>${E(x.desc || x.forma || '')}</td><td class="n">${R(x.valor)}</td></tr>`).join('')}</tbody></table></li>` : ''}`; };
    el.innerHTML = `<div class="fn27" data-t="lucro">
      <section class="fn-hero"><div class="fn-eye"><i></i>Financeiro da NEXUM</div><h2>Lucro de ${E(mesTxt(m))}</h2>
        <p>O que entrou no mês (NEXUM PAY e recebimentos do Painel), menos as despesas que você lança e as comissões e bônus pagos pelo NEX. Os valores contam pela data em que o dinheiro entrou ou saiu.</p>
        <div class="fn-hb"><select class="inp" id="lz-m" aria-label="Mês">${meses.map(x => `<option value="${x}" ${x === m ? 'selected' : ''}>${E(mesTxt(x))}</option>`).join('')}</select>
          <button class="btn" id="lz-nova">${SV(IP.mais, 16)}Lançar despesa</button><button class="btn sec" id="lz-at">${SV(IP.atual, 16)}Atualizar</button></div></section>
      ${erros.length ? `<div class="fn-aviso">${SV(IP.info)}<div>Não consegui ler: ${E(erros.map(([k]) => nomes[k] || k).join(', '))}. O que não foi lido não entra na conta. Toque em Atualizar para tentar de novo.</div></div>` : ''}
      <div class="fn-k">
        <div><small>${SV(IP.rec, 15)}Receita</small><b>${R(s.receita)}</b><span>${variacao(s.receita, ant.receita) || `${s.rec.length} recebimento(s)`}</span></div>
        <div><small>${SV(IP.desp, 15)}Despesas lançadas</small><b>${R(s.despesas)}</b><span>${s.des.length} despesa(s)</span></div>
        <div><small>${SV(IP.nex, 15)}Comissões e bônus (NEX)</small><b>${R(s.nex)}</b><span>${Object.keys(porPessoa).length === 1 ? '1 pessoa paga' : Object.keys(porPessoa).length + ' pessoas pagas'}</span></div>
        <div class="lz ${s.lucro < 0 ? 'neg' : ''}"><small>${SV(IP.lucro, 15)}${s.lucro < 0 ? 'Prejuízo' : 'Lucro'} do mês</small><b>${R(s.lucro)}</b><span>${s.margem == null ? 'sem receita no mês' : `margem de ${String(s.margem).replace('.', ',')}%`}${ant.receita > 0 || ant.custos > 0 ? ` · ${E(mesCurto(addMes(m, -1)))}: ${R(ant.lucro)}` : ''}</span></div>
      </div>
      <section class="fn-p"><div class="fn-ph"><h3><span class="ic">${SV(IP.lucro, 17)}</span>Últimos 12 meses</h3><button class="btn sec sm" id="lz-tb">${SV(IP.tab, 15)}${ST.tabela ? 'Ver gráfico' : 'Ver em tabela'}</button></div>
        ${ST.tabela ? tabela12(m) : grafico(m)}</section>
      <div class="fn-g2">
        <section class="fn-p"><div class="fn-ph"><h3><span class="ic">${SV(IP.rec, 17)}</span>Receita <em>${R(s.receita)}</em></h3></div>
          <ul class="fn-l">${linhaFonte('pay', 'NEXUM PAY', Object.keys(porSis).length ? Object.entries(porSis).map(([k, v]) => `${E(k)} ${R(v)}`).join(' · ') : 'faturas pagas no mês')}
            ${linhaFonte('asaas', 'Links do Asaas', 'pagos pelo Painel, pelo CRM ou pelo site', 'somarAsaas')}
            ${linhaFonte('manual', 'Registrados à mão', 'PIX, dinheiro ou transferência anotados no Painel', 'somarManual')}</ul>
          <p class="hint" style="margin:10px 0 0">A mesma cobrança não entra duas vezes: o link do Asaas que já é fatura do NEXUM PAY fica só no NEXUM PAY. Cortesias não entram.</p></section>
        <section class="fn-p"><div class="fn-ph"><h3><span class="ic">${SV(IP.nex, 17)}</span>Comissões e bônus do NEX <em>${R(s.nex)}</em></h3><a class="btn sec sm" href="nex-dono.html#fechar" target="_blank" rel="noopener">Abrir o NEX dono</a></div>
          ${Object.keys(porPessoa).length ? `<ul class="fn-l">${Object.entries(porPessoa).sort((a, b) => b[1] - a[1]).map(([k, v]) => `<li><div><b>${E(nomePessoa(k))}</b><small>${E(k)}</small></div><span class="v">${R(v)}</span></li>`).join('')}</ul>` : '<div class="fn-vazio">Nenhum pagamento do NEX registrado neste mês.</div>'}
          <p class="hint" style="margin:10px 0 0">Entra o que foi marcado como pago no NEX dono (Fechamento ou Pagar a equipe por PIX), pela data do pagamento.</p></section>
      </div>
      <section class="fn-p"><div class="fn-ph"><h3><span class="ic">${SV(IP.desp, 17)}</span>Despesas de ${E(mesTxt(m))} <em>${R(s.despesas)}</em></h3><button class="btn sm" id="lz-nova2">${SV(IP.mais, 15)}Lançar despesa</button></div>
        ${Object.keys(porCat).length ? `<ul class="fn-l" style="margin-bottom:14px">${Object.entries(porCat).sort((a, b) => b[1] - a[1]).map(([k, v]) => `<li><div><b>${E(CATN[k] || k)}</b><div class="fn-bar"><i style="width:${Math.max(3, Math.round(v / maxCat * 100))}%"></i></div></div><span class="v">${R(v)}</span></li>`).join('')}</ul>` : ''}
        ${s.des.length ? `<div class="tbl-wrap"><table class="fn-t"><thead><tr><th>Data</th><th>Despesa</th><th>Categoria</th><th class="n">Valor</th><th></th></tr></thead><tbody>${s.des.sort((a, b) => String(a.data).localeCompare(String(b.data))).map(d => `<tr><td>${E(d.freq ? (d.freq === 'mensal' ? 'Todo mês' : 'Todo ano') : String(d.data || '').split('-').reverse().join('/'))}</td><td><b>${E(d.desc || CATN[d.cat] || '')}</b>${d.canal ? `<small>${E(CANALN[d.canal] || d.canal)}${d.campanha ? ' · ' + E(d.campanha) : ''}</small>` : ''}${d.freq ? `<small>${SV(IP.rep, 12)} desde ${E(mesCurto(String(d.data).slice(0, 7)))}${d.ate ? ' até ' + E(mesCurto(d.ate)) : ''}</small>` : ''}</td><td><span class="fn-tag">${E(CATN[d.cat] || d.cat)}</span></td><td class="n"><b>${R(d.valor)}</b></td><td class="n"><button class="fn-ib" data-ed="${E(d.id)}" title="Editar" aria-label="Editar">${SV(IP.editar, 15)}</button> <button class="fn-ib" data-del="${E(d.id)}" title="Apagar" aria-label="Apagar">${SV(IP.lixo, 15)}</button></td></tr>`).join('')}</tbody></table></div>`
          : `<div class="fn-vazio">Nenhuma despesa lançada em ${E(mesTxt(m))}. Lance o domínio, os anúncios, as taxas do Asaas, o contador e os serviços pagos. As que se repetem você lança uma vez só.</div>`}
      </section></div>`;
    $('#lz-m', el).onchange = e => { ST.mes = e.target.value; ST.verRec = ''; desenhar(el); };
    $('#lz-at', el).onclick = () => tela(el, true);
    $('#lz-tb', el).onclick = () => { ST.tabela = !ST.tabela; desenhar(el); };
    [$('#lz-nova', el), $('#lz-nova2', el)].forEach(b => b && (b.onclick = () => formDespesa(null, () => desenhar(el))));
    $$('[data-ver]', el).forEach(b => b.onclick = () => { ST.verRec = ST.verRec === b.dataset.ver ? '' : b.dataset.ver; desenhar(el); });
    $$('[data-cfg]', el).forEach(c => c.onchange = async () => { try { await salvarDoc(x => { x.cfg[c.dataset.cfg] = c.checked; return x; }); desenhar(el); } catch (e) { toast(e.code || e.message, true); } });
    $$('[data-ed]', el).forEach(b => b.onclick = () => formDespesa(F.doc.despesas.find(d => d.id === b.dataset.ed), () => desenhar(el)));
    $$('[data-del]', el).forEach(b => b.onclick = () => apagar(F.doc.despesas.find(d => d.id === b.dataset.del), () => desenhar(el)));
    ligarTip(el);
  }
  function nomePessoa(email) {
    try { if (typeof nomeDe === 'function') { const n = nomeDe(email); if (n && n !== email) return n; } } catch (e) { }
    const p = String(email || '').split('@')[0].replace(/[._-]+/g, ' '); return p ? p.replace(/\b\w/g, c => c.toUpperCase()) : 'Pessoa da equipe';
  }

  /* ---------- gráfico de 12 meses: receita e custos em barras, lucro em linha (um eixo só, em reais) ---------- */
  function grafico(fim) {
    const sr = serie(fim, 12), Wd = 960, H = 300, pl = 64, pr = 16, pt = 16, pb = 34, iw = Wd - pl - pr, ih = H - pt - pb;
    const vals = sr.flatMap(x => [x.receita, x.custos, x.lucro]), mx = Math.max(100, ...vals), mn = Math.min(0, ...vals);
    const passo = (() => { const bruto = (mx - mn) / 4, p = Math.pow(10, Math.floor(Math.log10(bruto))); return [1, 2, 2.5, 5, 10].map(k => k * p).find(k => k >= bruto) || bruto; })();
    const top = Math.ceil(mx / passo) * passo, bot = Math.floor(mn / passo) * passo, y = v => pt + ih - (v - bot) / (top - bot) * ih;
    const bw = iw / 12, w1 = Math.min(22, bw * .3);
    let g = '';
    for (let v = bot; v <= top + 1e-6; v += passo) g += `<line x1="${pl}" x2="${Wd - pr}" y1="${y(v)}" y2="${y(v)}" stroke="${v === 0 ? 'var(--mut)' : 'var(--line)'}" stroke-width="${v === 0 ? 1 : .8}"/><text x="${pl - 8}" y="${y(v) + 4}" text-anchor="end" font-size="11" fill="var(--mut)">${(v / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 1 })} mil</text>`;
    const barra = (x, v, cor) => { const h = Math.abs(y(v) - y(0)); if (h < .5) return ''; const yy = Math.min(y(v), y(0)), r = Math.min(4, h); return v >= 0 ? `<path d="M${x},${yy + h} v${-(h - r)} q0,${-r} ${r},${-r} h${w1 - 2 * r} q${r},0 ${r},${r} v${h - r} z" fill="${cor}"/>` : `<path d="M${x},${yy} v${h - r} q0,${r} ${r},${r} h${w1 - 2 * r} q${r},0 ${r},${-r} v${-(h - r)} z" fill="${cor}"/>`; };
    let barras = '', pts = [], rot = '', hits = '';
    sr.forEach((s, i) => { const cx = pl + bw * i + bw / 2;
      barras += barra(cx - w1 - 1, s.receita, 'var(--fn-s1)') + barra(cx + 1, s.custos, 'var(--fn-s2)');
      pts.push([cx, y(s.lucro)]); rot += `<text x="${cx}" y="${H - 12}" text-anchor="middle" font-size="11.5" fill="${s.m === fim ? 'var(--txt)' : 'var(--mut)'}" font-weight="${s.m === fim ? 700 : 400}">${E(mesCurto(s.m))}</text>`;
      hits += `<rect x="${pl + bw * i}" y="${pt}" width="${bw}" height="${ih}" fill="transparent" data-i="${i}"/>`; });
    const linha = `<path d="${pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ')}" fill="none" stroke="var(--fn-s3)" stroke-width="2" stroke-linejoin="round"/>` + pts.map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="4.5" fill="var(--fn-s3)" stroke="var(--card)" stroke-width="2"/>`).join('');
    W.__lz27serie = sr;
    return `<div class="fn-leg"><span><i style="background:var(--fn-s1)"></i>Receita</span><span><i style="background:var(--fn-s2)"></i>Custos (despesas + NEX)</span><span><i class="ln" style="background:var(--fn-s3)"></i>Lucro</span></div>
      <div class="fn-chart"><svg viewBox="0 0 ${Wd} ${H}" role="img" aria-label="Receita, custos e lucro dos últimos 12 meses"><g>${g}</g>${barras}${linha}${rot}<g class="hit">${hits}</g></svg><div class="fn-tip" id="lz-tip"></div></div>`;
  }
  function ligarTip(el) {
    const tip = $('#lz-tip', el), svg = el.querySelector('.fn-chart svg'); if (!tip || !svg) return;
    $$('.hit rect', svg).forEach(r => {
      r.onmousemove = ev => { const s = (W.__lz27serie || [])[+r.dataset.i]; if (!s) return; const box = svg.parentNode.getBoundingClientRect();
        tip.innerHTML = `<b>${E(mesTxt(s.m))}</b><i style="background:var(--fn-s1)"></i>Receita ${R(s.receita)}<br><i style="background:var(--fn-s2)"></i>Custos ${R(s.custos)}<br><i style="background:var(--fn-s3)"></i>${s.lucro < 0 ? 'Prejuízo' : 'Lucro'} ${R(s.lucro)}`;
        tip.style.display = 'block'; const x = ev.clientX - box.left, w = tip.offsetWidth; tip.style.left = Math.min(box.width - w - 4, Math.max(4, x + 14)) + 'px'; tip.style.top = Math.max(0, ev.clientY - box.top - 40) + 'px'; r.setAttribute('fill', 'rgba(31,95,232,.06)'); };
      r.onmouseleave = () => { tip.style.display = 'none'; r.setAttribute('fill', 'transparent'); };
      r.onclick = () => { const s = (W.__lz27serie || [])[+r.dataset.i]; if (s && s.m !== ST.mes) { ST.mes = s.m; desenhar(el); } };
    });
  }
  function tabela12(fim) {
    const sr = serie(fim, 12), t = k => soma(sr.map(x => ({ valor: x[k] })));
    return `<div class="tbl-wrap"><table class="fn-t"><thead><tr><th>Mês</th><th class="n">Receita</th><th class="n">Despesas</th><th class="n">NEX</th><th class="n">Lucro</th><th class="n">Margem</th></tr></thead><tbody>${sr.slice().reverse().map(s => `<tr><td><b>${E(mesTxt(s.m))}</b></td><td class="n">${R(s.receita)}</td><td class="n">${R(s.despesas)}</td><td class="n">${R(s.nex)}</td><td class="n"><b class="${s.lucro < 0 ? 'fn-dn' : ''}">${R(s.lucro)}</b></td><td class="n">${s.margem == null ? '—' : String(s.margem).replace('.', ',') + '%'}</td></tr>`).join('')}</tbody>
      <tfoot><tr><td>12 meses</td><td class="n">${R(t('receita'))}</td><td class="n">${R(t('despesas'))}</td><td class="n">${R(t('nex'))}</td><td class="n">${R(t('lucro'))}</td><td class="n">${t('receita') > 0 ? String(Math.round(t('lucro') / t('receita') * 1000) / 10).replace('.', ',') + '%' : '—'}</td></tr></tfoot></table></div>`;
  }

  /* ---------- lançar, editar e apagar despesa ---------- */
  function formDespesa(d, depois, pre) {
    const novo = !d; d = d || { id: W.NXFIN27.novoId(), data: (ST.mes && ST.mes !== mesAtual() ? ST.mes + '-01' : dataBR(Date.now())), cat: 'servicos', desc: '', valor: '', freq: '', ate: '', ...(pre || {}) };
    modal(novo ? 'Lançar despesa' : 'Editar despesa', `<div class="grid"><div class="fld"><label for="fd-c">Categoria</label><select class="inp" id="fd-c">${opts(CAT, d.cat)}</select></div><div class="fld"><label for="fd-v">Valor (R$)</label><input class="inp" id="fd-v" inputmode="decimal" value="${E(d.valor === '' ? '' : String(d.valor).replace('.', ','))}" placeholder="0,00"></div></div>
      <div class="fld"><label for="fd-d">Descrição</label><input class="inp" id="fd-d" maxlength="120" value="${E(d.desc)}" placeholder="Ex.: domínio nexumdp.com.br, contador de dezembro, Cloudflare"></div>
      <div class="grid" id="fd-an" ${d.cat === 'anuncios' ? '' : 'hidden'}><div class="fld"><label for="fd-ca">Canal do anúncio</label><select class="inp" id="fd-ca">${opts(CANAIS, d.canal || 'instagram')}</select></div><div class="fld"><label for="fd-cp">Campanha (opcional)</label><input class="inp" id="fd-cp" maxlength="80" value="${E(d.campanha || '')}"></div></div>
      <div class="grid"><div class="fld"><label for="fd-dt">Data do pagamento</label><input class="inp" type="date" id="fd-dt" value="${E(String(d.data || '').slice(0, 10))}"></div><div class="fld"><label for="fd-f">Repete</label><select class="inp" id="fd-f">${opts([['', 'Não, só esta vez'], ['mensal', 'Todo mês'], ['anual', 'Todo ano']], d.freq || '')}</select></div>
        <div class="fld" id="fd-at" ${d.freq ? '' : 'hidden'}><label for="fd-a">Até o mês (opcional)</label><input class="inp" type="month" id="fd-a" value="${E(d.ate || '')}"></div></div>
      <p class="hint" style="margin:0">Despesa que se repete entra sozinha em cada mês, a partir do mês da data. Anúncios entram também na tela Anúncios e retorno.</p>`,
      { foot: `<button class="btn sec" data-close>Cancelar</button><button class="btn" id="fd-ok">${novo ? 'Lançar' : 'Salvar'}</button>`, onMount: m => {
        $('#fd-c', m).onchange = e => { $('#fd-an', m).hidden = e.target.value !== 'anuncios'; };
        $('#fd-f', m).onchange = e => { $('#fd-at', m).hidden = !e.target.value; };
        $('#fd-ok', m).onclick = async () => {
          const v = r2(typeof num === 'function' ? num($('#fd-v', m).value) : parseFloat(String($('#fd-v', m).value).replace(/\./g, '').replace(',', '.'))), dt = $('#fd-dt', m).value, cat = $('#fd-c', m).value, freq = $('#fd-f', m).value;
          if (!(v > 0) || v > 1e7) return toast('Informe o valor da despesa.', true);
          if (!/^\d{4}-\d{2}-\d{2}$/.test(dt)) return toast('Informe a data do pagamento.', true);
          const ate = freq ? ($('#fd-a', m).value || '') : '';
          if (ate && ate < dt.slice(0, 7)) return toast('O mês final não pode ser antes da data.', true);
          const x = { id: d.id, data: dt, mes: dt.slice(0, 7), cat, desc: $('#fd-d', m).value.trim().slice(0, 120), valor: v, freq, ate, ...(cat === 'anuncios' ? { canal: $('#fd-ca', m).value, campanha: $('#fd-cp', m).value.trim().slice(0, 80) } : {}), por: String((A.user && A.user.email) || ''), em: d.em || new Date().toISOString(), editadoEm: novo ? '' : new Date().toISOString() };
          const b = $('#fd-ok', m); b.disabled = true;
          try { await salvarDoc(doc => { const i = doc.despesas.findIndex(y => y.id === x.id); if (i >= 0) doc.despesas[i] = x; else doc.despesas.push(x); return doc; }); closeModal(true); toast(novo ? 'Despesa lançada.' : 'Despesa salva.'); depois && depois(); }
          catch (e) { b.disabled = false; toast(/permission/i.test(e.code || e.message) ? 'O banco recusou a gravação. Confira se você entrou com a conta da proprietária.' : (e.code || e.message), true); }
        };
      } });
  }
  function apagar(d, depois) {
    if (!d) return;
    const rec = !!d.freq, m = ST.mes || mesAtual(), ini = String(d.data).slice(0, 7);
    modal('Apagar despesa', `<p style="margin-top:0"><b>${E(d.desc || CATN[d.cat])}</b> · ${R(d.valor)}${rec ? (d.freq === 'mensal' ? ' todo mês' : ' todo ano') : ''}</p>${rec && m > ini ? `<p class="hint">Ela se repete desde ${E(mesTxt(ini))}. Você pode parar a partir de ${E(mesTxt(m))} (os meses de antes continuam com ela) ou apagar de todos os meses.</p>` : '<p class="hint">A despesa sai da conta do lucro.</p>'}`,
      { size: 'sm', foot: `<button class="btn sec" data-close>Cancelar</button>${rec && m > ini ? `<button class="btn sec" id="ad-p">Parar a partir deste mês</button>` : ''}<button class="btn" style="background:var(--bad)" id="ad-t">${rec && m > ini ? 'Apagar de todos' : 'Apagar'}</button>`, onMount: mm => {
        const fazer = async parar => { try { await salvarDoc(doc => { if (parar) { const y = doc.despesas.find(z => z.id === d.id); if (y) y.ate = addMes(m, -1); } else doc.despesas = doc.despesas.filter(z => z.id !== d.id); return doc; }); closeModal(true); toast(parar ? 'A despesa para de contar a partir deste mês.' : 'Despesa apagada.'); depois && depois(); } catch (e) { toast(e.code || e.message, true); } };
        const p = $('#ad-p', mm); if (p) p.onclick = () => fazer(true); $('#ad-t', mm).onclick = () => fazer(false);
      } });
  }
  W.NXFIN27.formDespesa = formDespesa;
  W.NXFIN27.tela = tela;
})();
