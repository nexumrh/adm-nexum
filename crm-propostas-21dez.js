/* =====================================================================
   CRM: propostas, desconto e lançamento no NEX (21/12/2026)
   1. Desconto da proposta: a equipe dá no máximo 20%; cliente no Plano
      Fidelidade não ganha desconto (só a proprietária passa disso).
   2. Proposta aceita: no perfil da conversa, "Cliente aceitou" muda o
      plano e a mensalidade da empresa no NEXUM RH (o NEXUM PAY cobra o
      valor novo na próxima fatura) e lança a venda ou o upgrade no NEX,
      no nome de quem atendeu, aguardando a validação da proprietária.
   3. Para o cliente analisar: contrato do Plano Fidelidade, alteração de
      plano e as 3 propostas da fidelidade, em PDF, na conversa.
   Voltar: tirar a linha <script> deste arquivo do crm.html.
   ===================================================================== */
(function () {
  'use strict';
  if (typeof desenharPerfil !== 'function' || window.__crmProp21) return;
  window.__crmProp21 = true;
  const W = window, D = document;
  const LIM_EQUIPE = 20, LIM_DONO = 50;
  const NOMES = { essencial: 'Ponto Essencial', profissional: 'Profissional', empresa: 'Empresarial' };
  const ORDEM = { essencial: 1, profissional: 2, empresa: 3 };
  const LIMITE = { essencial: 'até 10 funcionários', profissional: 'até 50 funcionários', empresa: 'funcionários ilimitados' };
  const FID_PADRAO = { meses: 12, planos: [{ k: 'essencial', nome: 'Ponto Essencial', cheio: 189, fiel: 149 }, { k: 'profissional', nome: 'Profissional', cheio: 349, fiel: 299 }, { k: 'empresa', nome: 'Empresarial', cheio: 589, fiel: 539 }] };
  const PAY = 'https://pay.nexumdp.com.br/';
  const $q = (s, r) => (r || D).querySelector(s), $$q = (s, r) => [...(r || D).querySelectorAll(s)];
  const r2 = v => Math.round((+v || 0) * 100) / 100;
  const hojeISO = () => { const d = new Date(); return new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10); };
  const mesBR = () => new Date().toLocaleDateString('en-CA', { timeZone: 'America/Sao_Paulo' }).slice(0, 7);
  const eng = e => { try { self.__eng && __eng(e); } catch (x) { } };
  const ehDono = () => { try { return dono(); } catch (e) { return false; } };
  const limite = () => ehDono() ? LIM_DONO : LIM_EQUIPE;
  const tenantDa = i => { try { return i && typeof tenantDe === 'function' ? tenantDe(i) : null; } catch (e) { return null; } };
  const fidAtiva = t => !!(t && t.fidelidade && !t.fidelidade.encerradaEm && (!t.fidelidade.fim || String(t.fidelidade.fim).slice(0, 10) >= hojeISO()));
  const precoLista = k => (typeof PLANOS !== 'undefined' && PLANOS[k] ? +PLANOS[k][1] : { essencial: 189, profissional: 349, empresa: 589 }[k] || 0);
  const pctTxt = v => String(r2(v)).replace('.', ',');
  const SVG = p => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
  const IC = {
    ok: '<path d="M20 6 9 17l-5-5"/>', doc: '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M8 13h8M8 17h5"/>',
    seta: '<path d="M5 12h14M13 6l6 6-6 6"/>', subir: '<path d="m6 15 6-6 6 6"/>', estrela: '<path d="M12 3l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.4 6.8 19.1l1-5.8L3.5 9.2l5.9-.9z"/>',
    nex: '<path d="M3 12h4l3-8 4 16 3-8h4"/>', pay: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M2 10h20"/>', cad: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 8h.01M11 12h1v5h1"/>', env: '<path d="M22 2 11 13M22 2l-7 20-4-9-9-4z"/>', baixar: '<path d="M12 3v12m0 0-5-5m5 5 5-5M4 21h16"/>'
  };

  /* ---------------- 1. limite de desconto da proposta ---------------- */
  const limitar = (desc, i) => { const t = tenantDa(i); if (!ehDono() && fidAtiva(t)) return 0; return Math.min(limite(), Math.max(0, +desc || 0)); };
  if (typeof calcProposta === 'function') { const _c = calcProposta; calcProposta = function (p) { return _c.call(this, { ...p, desconto: Math.min(limite(), Math.max(0, +(p && p.desconto) || 0)) }); }; }
  if (typeof gerarPdfProposta === 'function') { const _g = gerarPdfProposta; gerarPdfProposta = function (p) { return _g.call(this, { ...p, desconto: Math.min(limite(), Math.max(0, +(p && p.desconto) || 0)) }); }; }
  if (typeof proposta === 'function') {
    const _p = proposta;
    proposta = function (i) {
      const r = _p.apply(this, arguments);
      setTimeout(() => {
        try {
          const d = $q('#pp-d'); if (!d || d.dataset.lim21) return; d.dataset.lim21 = '1';
          const t = tenantDa(i), semDesc = !ehDono() && fidAtiva(t), lim = semDesc ? 0 : limite();
          d.max = String(lim); const lab = $q('label[for="pp-d"]'); if (lab) lab.textContent = semDesc ? 'Desconto' : `Desconto (até ${lim}%)`;
          const fld = d.closest('.fld'), h = D.createElement('p'); h.className = 'hint cp21-h';
          h.textContent = semDesc ? 'Cliente no Plano Fidelidade: o preço já tem desconto, então a proposta sai sem desconto.' : ehDono() ? 'A equipe dá no máximo 20%. Você pode dar até 50%.' : 'Desconto máximo da equipe: 20%. Clientes no Plano Fidelidade não ganham desconto.';
          if (fld) fld.appendChild(h);
          if (semDesc) { d.value = '0'; d.disabled = true; }
          const corrige = () => { const v = +d.value || 0; if (v > lim) { d.value = String(lim); try { toast(semDesc ? 'Cliente no Plano Fidelidade: sem desconto.' : `O desconto máximo é ${lim}%.`, true); } catch (e) { } d.dispatchEvent(new Event('input', { bubbles: true })); } else if (v < 0) { d.value = '0'; d.dispatchEvent(new Event('input', { bubbles: true })); } };
          d.addEventListener('change', corrige); d.addEventListener('input', () => { if ((+d.value || 0) > lim) corrige(); });
          d.dispatchEvent(new Event('input', { bubbles: true }));
        } catch (e) { eng(e); }
      }, 0);
      return r;
    };
  }

  /* ---------------- preços da fidelidade (Nexum Pay), com padrão ---------------- */
  let FID = null, payApi = '';
  async function precosFid() {
    if (FID && Date.now() - FID.em < 300000) return FID.d;
    let d = null;
    try {
      if (!payApi) { const j = await (await fetch(PAY + 'api.json', { cache: 'no-store' })).json(); payApi = String(j.api || '').replace(/\/+$/, ''); }
      if (payApi) { const r = await fetch(payApi + '/api/fidelidadePrecos', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ origem: 'NEXUM_RH' }) }); if (r.ok) d = await r.json(); }
    } catch (e) { d = null; }
    if (!d || !Array.isArray(d.planos) || !d.planos.length) d = FID_PADRAO;
    FID = { em: Date.now(), d: { meses: +d.meses || 12, planos: d.planos.map(p => ({ k: p.k, nome: p.nome || NOMES[p.k] || p.k, cheio: r2(p.cheio || precoLista(p.k)), fiel: r2(p.fiel)})) } };
    return FID.d;
  }
  let EMP = null;
  async function contratada() {
    if (EMP) return EMP;
    let p = {}; try { const s = await FB.db.doc('plataforma/publico').get(); p = (s.exists && s.data()) || {}; } catch (e) { eng(e); }
    EMP = { razao: p.razao || p.razaoSocial || 'NEXUM RH', cnpj: p.cnpj || '67.160.084/0001-00', endereco: p.endereco || '', foro: p.foro || 'Foz do Iguaçu/PR' };
    return EMP;
  }
  const docFmt = d => { const x = String(d || '').replace(/\D/g, ''); return x.length === 14 ? x.replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, '$1.$2.$3/$4-$5') : x.length === 11 ? x.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4') : String(d || ''); };

  /* ---------------- dados da conversa ---------------- */
  const propsDe = i => ((i && i.raw && i.raw.propostas) || []).filter(p => p && p.numero).slice().sort((a, b) => String(b.em || '').localeCompare(String(a.em || '')));
  const aceitas = i => (i && i.raw && i.raw.propostasAceitas) || {};
  const mensalDe = p => { const base = +p.mensal || precoLista(p.plano) || 0; return r2(base * (1 - Math.min(LIM_DONO, Math.max(0, +p.desconto || 0)) / 100)); };

  /* ---------------- 2. NEX: lançamento automático ---------------- */
  async function lancarNex(i, { tipo, cliente, doc, contato, obs }) {
    if (ehDono()) return { pulou: 'dono' };
    const au = (FB.auth && FB.auth.currentUser) || C.user || {}, em = String(au.email || (C.user && C.user.email) || '').toLowerCase(), uid = au.uid || (C.user && C.user.uid);
    if (!em || !uid) return { erro: 'sem login' };
    let prods = [];
    try { prods = (await FB.db.collection('nexProdutos').get()).docs.map(d => ({ id: d.id, ...d.data() })).filter(p => p.ativo !== false && p.sistema === 'nexumrh'); } catch (e) { return { erro: 'Você ainda não tem acesso ao NEX (avise a proprietária).' }; }
    const p = prods.find(x => x.tipo === tipo) || (tipo === 'upgrade' ? null : prods.find(x => x.tipo === 'venda'));
    if (!p) return { erro: `Falta a proprietária cadastrar no NEX dono > Produtos um produto do NEXUM RH do tipo "${tipo === 'upgrade' ? 'Upgrade de plano' : 'Venda do produto'}".` };
    const o = { email: em, uid, nome: String(C.nome || '').slice(0, 120), mes: mesBR(), produtoId: p.id, produtoNome: String(p.nome || '').slice(0, 60), sistema: 'nexumrh', tipo: p.tipo, valor: +p.valor || 0,
      cliente: (String(cliente || '').trim().length >= 3 ? String(cliente).trim() : ('Cliente ' + String(cliente || '').trim()).trim()).slice(0, 120), doc: String(doc || '').slice(0, 20), contato: String(contato || '').slice(0, 80), prova: '', obs: String(obs || '').slice(0, 500), status: 'pendente', criadoEm: new Date().toISOString(), em: firebase.firestore.FieldValue.serverTimestamp() };
    try { const r = await FB.db.collection('nexLancamentos').add(o); return { id: r.id, produto: p.nome, valor: p.valor }; }
    catch (e) { return { erro: /permission|insufficient/i.test(e.code || e.message) ? 'O NEX não aceitou o lançamento (mês fechado ou acesso ao NEX desligado).' : (e.code || e.message) }; }
  }

  /* ---------------- 2. modal: proposta aceita ---------------- */
  function aceitar(i, p) {
    const t = tenantDa(i), atual = (t && t.plano) || '', novo = p.plano === 'recrutamento' ? (atual || 'essencial') : (p.plano || 'essencial');
    const fid = fidAtiva(t), lista = precoLista(novo), lim = (!ehDono() && fid) ? 0 : limite(), minimo = r2(lista * (1 - lim / 100));
    const mensAtual = t ? r2(t.mensalidade != null ? t.mensalidade : precoLista(atual)) : 0;
    const sugerida = Math.max(minimo, mensalDe({ ...p, plano: novo }));
    const tipo = t && atual && ORDEM[novo] > ORDEM[atual] ? 'upgrade' : 'venda';
    const quem = (i.empresa || (t && t.nome) || i.nome || '').trim();
    modal('Proposta aceita', `<div class="cp21">
      <div class="cp21-top"><div class="cp21-ic">${SVG(IC.ok)}</div><div><b>${esc(quem || 'Cliente')}</b><span>Proposta ${esc(p.numero)}${p.em ? ' · enviada em ' + esc(fd(String(p.em).slice(0, 10))) : ''}${p.por ? ' por ' + esc(p.por) : ''}</span></div><span class="cp21-tag ${tipo}">${tipo === 'upgrade' ? SVG(IC.subir) + 'Upgrade' : SVG(IC.estrela) + 'Venda'}</span></div>
      <div class="cp21-cmp">
        <div class="cp21-c"><small>Hoje</small><b>${t ? esc(NOMES[atual] || atual || '—') : 'Ainda não é cliente'}</b><span>${t ? brl(mensAtual) + ' por mês' : 'sem plano no NEXUM RH'}</span></div>
        <div class="cp21-sx">${SVG(IC.seta)}</div>
        <div class="cp21-c on"><small>Com a proposta</small><b>${esc(NOMES[novo] || novo)}</b><span>${esc(LIMITE[novo] || '')}</span></div>
      </div>
      <div class="cp21-row">
        <div class="fld"><label for="cp21-m">Mensalidade nova (R$)</label><input class="inp" id="cp21-m" type="number" step="0.01" min="${minimo}" value="${sugerida.toFixed(2)}" ${lim === 0 ? 'readonly' : ''}></div>
        <div class="cp21-lim"><small>Preço do plano</small><b>${brl(lista)}</b><span id="cp21-d"></span></div>
      </div>
      <p class="hint cp21-reg">${lim === 0 ? (fid ? 'Cliente no Plano Fidelidade: sem desconto. O desconto da fidelidade o NEXUM PAY já aplica sozinho.' : '') : `Desconto máximo ${ehDono() ? 'da proprietária' : 'da equipe'}: ${lim}% (mínimo de ${brl(minimo)}).`}</p>
      <div class="cp21-pass"><small>Ao confirmar</small>
        ${t ? `<label class="cp21-p"><input type="checkbox" id="cp21-pl" checked><span>${SVG(IC.cad)}</span><div><b>O plano muda no NEXUM RH</b><em>${esc(t.nome)} passa para o ${esc(NOMES[novo] || novo)} agora.</em></div></label>
        <div class="cp21-p"><span>${SVG(IC.pay)}</span><div><b>O NEXUM PAY cobra o valor novo</b><em>A partir da próxima fatura em aberto, com o valor desta tela.</em></div></div>` : `<div class="cp21-p"><span>${SVG(IC.info)}</span><div><b>O plano entra quando a empresa se cadastrar</b><em>Mande o link de contratação. A venda fica registrada nesta conversa.</em></div></div>`}
        ${ehDono() ? '' : `<label class="cp21-p"><input type="checkbox" id="cp21-nx" checked><span>${SVG(IC.nex)}</span><div><b>Lançamento no seu NEX</b><em>${tipo === 'upgrade' ? 'Upgrade de plano' : 'Venda do produto'} no seu nome, aguardando a validação da proprietária.</em></div></label>`}
      </div>
      <div class="err" id="cp21-e" role="alert"></div></div>`,
      { foot: `<button class="btn sec" data-close>Cancelar</button><button class="btn" id="cp21-ok">${SVG(IC.ok)}Confirmar</button>`, onMount: m => {
        const inp = $q('#cp21-m', m), ds = $q('#cp21-d', m);
        const mostra = () => { const v = +inp.value || 0, pc = lista ? r2((1 - v / lista) * 100) : 0; ds.textContent = pc > 0.004 ? `${pctTxt(pc)}% de desconto` : 'sem desconto'; ds.className = pc > lim + 0.001 ? 'bad' : ''; };
        inp.addEventListener('input', mostra); mostra();
        $q('#cp21-ok', m).onclick = async () => {
          const er = $q('#cp21-e', m), b = $q('#cp21-ok', m), v = r2(($q('#cp21-m', m) || inp).value); er.textContent = '';
          if (!(v > 0)) return (er.textContent = 'Informe a mensalidade.');
          if (v < minimo - 0.004) return (er.textContent = lim === 0 ? 'Cliente no Plano Fidelidade: a mensalidade é o preço do plano.' : `Desconto acima de ${lim}%: o mínimo é ${brl(minimo)}.`);
          if (v > lista * 3) return (er.textContent = 'Mensalidade muito acima do preço do plano. Confira o valor.');
          b.disabled = true; b.textContent = 'Aplicando…';
          const agoraIso = new Date().toISOString(), reg = { em: agoraIso, por: C.nome || '', porEmail: String((C.user && C.user.email) || (FB.auth.currentUser && FB.auth.currentUser.email) || '').toLowerCase(), plano: novo, mensalidade: v, de: atual || '', tid: (t && t.id) || '' };
          const feito = [], avisos = [];
          try {
            if (t && $q('#cp21-pl', m) && $q('#cp21-pl', m).checked) {
              try { await FB.db.doc(`tenants/${t.id}`).update({ plano: novo, mensalidade: v, planoAlterado: { por: reg.por, porEmail: reg.porEmail, em: agoraIso, de: atual || '', para: novo, mensalidade: v, proposta: p.numero } }); t.plano = novo; t.mensalidade = v; feito.push(`plano ${NOMES[novo] || novo} por ${brl(v)}`); reg.aplicado = true; }
              catch (e) { avisos.push(/permission|insufficient/i.test(e.code || e.message) ? 'O plano não mudou: falta publicar as regras novas do Firebase (a proprietária cola o pacote).' : 'O plano não mudou: ' + (e.code || e.message)); }
            }
            if ($q('#cp21-nx', m) && $q('#cp21-nx', m).checked) {
              const r = await lancarNex(i, { tipo, cliente: quem, doc: (t && t.cnpj) || '', contato: soD(i.tel) || i.email || '', obs: `Lançado pelo CRM: proposta ${p.numero} aceita (${NOMES[novo] || novo}, ${brl(v)} por mês).` });
              if (r.id) { reg.nex = r.id; feito.push('lançado no seu NEX'); } else if (r.erro) avisos.push(r.erro);
            }
            await refDe(i).update({ [`propostasAceitas.${p.numero}`]: reg });
            try { await registro(i, `Proposta ${p.numero} aceita: ${NOMES[novo] || novo} por ${brl(v)}/mês (${C.nome})`); } catch (e) { eng(e); }
            fechar(); toast(avisos.length ? avisos.join(' ') : `Pronto: ${feito.join(' e ') || 'proposta marcada como aceita'}.`, !!avisos.length);
          } catch (e) { b.disabled = false; b.innerHTML = SVG(IC.ok) + 'Confirmar'; er.textContent = e.code || e.message; }
        };
      } });
  }

  /* ---------------- 3. PDFs para o cliente analisar ---------------- */
  async function pdfBase(titulo, sub) {
    const jsPDF = await carregarJsPDF(), doc = new jsPDF({ unit: 'mm', format: 'a4', compress: true }), lg = await logoPng();
    const S = { W: 210, M: 18, azul: [26, 92, 255], tinta: [10, 23, 51], cinza: [100, 108, 130], linha: [228, 232, 240], ouro: [201, 162, 39] };
    const topo = () => { doc.setFillColor(...S.tinta); doc.rect(0, 0, S.W, 34, 'F'); doc.setFillColor(...S.azul); doc.rect(0, 34, S.W, 1.2, 'F');
      if (lg) { const h = 10, w = h * lg.w / lg.h; doc.addImage(lg.data, 'JPEG', S.M, 12, w, h); } else { doc.setTextColor(255); doc.setFont('helvetica', 'bold'); doc.setFontSize(18); doc.text('NEXUM', S.M, 20); }
      doc.setTextColor(255); doc.setFont('helvetica', 'bold'); doc.setFontSize(11.5); doc.text(titulo, S.W - S.M, 17, { align: 'right' });
      doc.setFont('helvetica', 'normal'); doc.setFontSize(8.5); doc.setTextColor(190, 200, 225); doc.text(sub, S.W - S.M, 23, { align: 'right' }); };
    const rodape = () => { const n = doc.getNumberOfPages(); for (let k = 1; k <= n; k++) { doc.setPage(k); doc.setDrawColor(...S.linha); doc.line(S.M, 284, S.W - S.M, 284); doc.setFont('helvetica', 'normal'); doc.setFontSize(7.5); doc.setTextColor(...S.cinza); doc.text('NEXUM · Sistemas de RH e Recrutamento · documento para análise do cliente', S.M, 289); doc.text(`Página ${k} de ${n}`, S.W - S.M, 289, { align: 'right' }); } };
    topo(); let y = 48;
    const precisa = h => { if (y + h > 276) { doc.addPage(); topo(); y = 48; } };
    const par = (txt, o = {}) => { doc.setFont('helvetica', o.b ? 'bold' : 'normal'); doc.setFontSize(o.t || 9.5); doc.setTextColor(...(o.c || [45, 52, 75])); const l = doc.splitTextToSize(String(txt), S.W - 2 * S.M - (o.ind || 0)); l.forEach(x => { precisa(5); doc.text(x, S.M + (o.ind || 0), y); y += (o.t || 9.5) * 0.47; }); y += o.dep == null ? 2.2 : o.dep; };
    return { doc, S, par, precisa, rodape, get y() { return y; }, set y(v) { y = v; } };
  }
  function faixaMinuta(P, txt) { const { doc, S } = P; P.precisa(14); doc.setFillColor(255, 247, 225); doc.setDrawColor(...S.ouro); doc.roundedRect(S.M, P.y, S.W - 2 * S.M, 11, 2, 2, 'FD'); doc.setFont('helvetica', 'bold'); doc.setFontSize(8.5); doc.setTextColor(120, 90, 10); doc.text(doc.splitTextToSize(txt, S.W - 2 * S.M - 8), S.M + 4, P.y + 4.6); P.y += 16; }

  async function pdfContrato(i, planoK) {
    const fd0 = await precosFid(), emp = await contratada(), t = tenantDa(i), pl = fd0.planos.find(x => x.k === planoK) || fd0.planos[0], ant = t && t.plano ? fd0.planos.find(x => x.k === t.plano) : null, meses = fd0.meses;
    const P = await pdfBase('CONTRATO DO PLANO FIDELIDADE', `NEXUM RH · ${meses} meses · minuta para análise`), { doc, S } = P;
    faixaMinuta(P, 'Minuta para a empresa analisar. A adesão e a assinatura são feitas no NEXUM PAY, com a matrícula da empresa: só vale depois do aceite lá.');
    doc.setFont('helvetica', 'bold'); doc.setFontSize(13); doc.setTextColor(...S.tinta); doc.text(`CONTRATO DE ADESÃO AO PLANO FIDELIDADE NEXUM RH`, S.W / 2, P.y, { align: 'center' }); P.y += 6;
    doc.setFont('helvetica', 'normal'); doc.setFontSize(9); doc.setTextColor(...S.cinza); doc.text(`Termo aditivo ao contrato de uso do NEXUM RH · Prazo de ${meses} meses`, S.W / 2, P.y, { align: 'center' }); P.y += 9;
    const muda = ant && ant.k !== pl.k, d = r2(pl.cheio - pl.fiel);
    const cli = (t && (t.razao || t.nome)) || i.empresa || i.nome || 'a empresa contratante';
    P.par(`CONTRATADA: ${emp.razao}${emp.cnpj ? ', CNPJ ' + docFmt(emp.cnpj) : ''}${emp.endereco ? ', com sede em ' + emp.endereco : ''}, doravante NEXUM. CONTRATANTE: ${cli}${t && t.cnpj ? ', CNPJ/CPF ' + docFmt(t.cnpj) : ''}, representada por quem assina eletronicamente este instrumento no NEXUM PAY.`);
    P.par('As partes, já vinculadas pelo contrato de uso do NEXUM RH, cujas cláusulas permanecem em vigor, ajustam a adesão ao Plano Fidelidade nas condições seguintes:');
    const cs = [
      ['DO OBJETO E DO BENEFÍCIO', `${muda ? `A CONTRATANTE passa do plano ${ant.nome} para o plano ${pl.nome} a partir da data do aceite. ` : ''}Em troca da permanência mínima prevista na cláusula 2ª, a NEXUM concede à CONTRATANTE desconto de ${brl(d)} por mês na mensalidade do plano ${pl.nome}, que passa de ${brl(pl.cheio)} para ${brl(pl.fiel)} por mês, a partir da mensalidade do mês do aceite, se ainda não estiver paga, e nas seguintes.`],
      ['DO PRAZO DE PERMANÊNCIA', `O prazo de permanência é de ${meses} meses contados da data do aceite. Ao fim do prazo, o desconto termina e a mensalidade volta ao preço vigente do plano, salvo nova adesão. Durante o prazo, continua valendo também a fidelidade prevista no contrato de uso.`],
      ['DA MULTA POR ENCERRAMENTO ANTECIPADO', `Se a CONTRATANTE cancelar o serviço, ou der causa à sua rescisão, antes do fim do prazo de permanência, pagará multa compensatória igual à soma das mensalidades que faltam até o fim do prazo de permanência, já com o desconto deste plano: ${brl(pl.fiel)} por mês multiplicado pelo número de mensalidades ainda não vencidas, abatidos os períodos já pagos e ainda não usados. A multa tem natureza de cláusula penal compensatória (arts. 408 a 416 do Código Civil), prefixa as perdas e danos pela rescisão antecipada e substitui, no mesmo período, a multa do contrato de uso, sem se somar a ela. Exemplo: saindo depois de pagar o 4º mês, faltam ${Math.max(0, meses - 4)} mensalidades e a multa é de ${brl(pl.fiel * Math.max(0, meses - 4))}.`],
      ['DAS HIPÓTESES SEM MULTA', 'Não haverá multa se: (a) a NEXUM descumprir o contrato; (b) o sistema ficar indisponível por mais de 72 (setenta e duas) horas seguidas por falha da NEXUM; (c) a NEXUM reajustar o preço do plano durante o prazo de permanência; (d) houver encerramento das atividades da CONTRATANTE, comprovado pela baixa do CNPJ.'],
      ['DO PAGAMENTO DA MULTA E DO ATRASO', 'A multa será cobrada pelo Nexum Pay, por PIX, boleto ou cartão, com vencimento em 5 (cinco) dias do encerramento. O atraso no pagamento da multa ou de qualquer mensalidade sujeitará a CONTRATANTE a multa moratória de 2% (dois por cento), juros de 1% (um por cento) ao mês e correção monetária pelo IPCA.'],
      ['DA COBRANÇA E DA INCLUSÃO NOS ÓRGÃOS DE PROTEÇÃO AO CRÉDITO', 'A NEXUM enviará lembretes de pagamento por e-mail e WhatsApp. Persistindo o débito por mais de 30 (trinta) dias do vencimento, a CONTRATANTE será notificada por escrito, com prazo de 10 (dez) dias para pagamento, e, não havendo pagamento, o débito poderá ser incluído nos órgãos de proteção ao crédito (SPC/Serasa), nos termos do art. 43, § 2º, do Código de Defesa do Consumidor e da Súmula 359 do STJ, sem prejuízo da cobrança judicial, com honorários de 10% (dez por cento).'],
      ['DOS DADOS PESSOAIS', 'Os dados informados no aceite (nome e CPF de quem assina, IP e aparelho) serão tratados pela NEXUM para a execução deste contrato, a prova do aceite e o exercício regular de direitos, inclusive a cobrança, nos termos do art. 7º, incisos V e VI, da Lei 13.709/2018 (LGPD).'],
      ['DA ASSINATURA ELETRÔNICA', 'As partes reconhecem como válida a assinatura eletrônica deste instrumento, feita no app Nexum Pay com a sessão da matrícula da CONTRATANTE, com o registro de data, hora, IP, aparelho, assinatura manuscrita digitalizada e código de integridade (SHA-256), nos termos do art. 10, § 2º, da MP 2.200-2/2001, da Lei 14.063/2020 e dos arts. 107 e 425 do Código Civil. O signatário declara ter poderes para representar a CONTRATANTE.'],
      ['DO FORO', `Fica eleito o foro da Comarca de ${emp.foro || 'Foz do Iguaçu/PR'}.`]
    ];
    cs.forEach(([tt, tx], k) => { P.precisa(14); P.par(`CLÁUSULA ${k + 1}ª – ${tt}.`, { b: true, c: S.tinta, dep: 0.8 }); P.par(tx); });
    P.rodape(); return { doc, nome: `Contrato Plano Fidelidade NEXUM RH - ${pl.nome}.pdf` };
  }

  async function pdfAlteracao(i, planoK, mensal) {
    const t = tenantDa(i), atual = (t && t.plano) || '', lista = precoLista(planoK), mAtual = t ? r2(t.mensalidade != null ? t.mensalidade : precoLista(atual)) : 0;
    const P = await pdfBase('PROPOSTA DE ALTERAÇÃO DE PLANO', `NEXUM RH · ${fd(hojeISO())}`), { doc, S } = P;
    const cli = (t && (t.razao || t.nome)) || i.empresa || i.nome || 'Cliente';
    doc.setFont('helvetica', 'normal'); doc.setFontSize(8); doc.setTextColor(...S.cinza); doc.text('PREPARADA PARA', S.M, P.y); P.y += 6;
    doc.setFont('helvetica', 'bold'); doc.setFontSize(14); doc.setTextColor(...S.tinta); doc.text(doc.splitTextToSize(cli, 170)[0], S.M, P.y); P.y += 5;
    doc.setFont('helvetica', 'normal'); doc.setFontSize(9); doc.setTextColor(...S.cinza); doc.text(`${t && t.cnpj ? 'CNPJ/CPF ' + docFmt(t.cnpj) + '  ·  ' : ''}Atendimento: ${C.nome || 'equipe NEXUM'}`, S.M, P.y); P.y += 12;
    const bx = (x, w, rot, nome, val, det, on) => { doc.setFillColor(...(on ? [236, 242, 255] : [246, 248, 252])); doc.setDrawColor(...(on ? S.azul : S.linha)); doc.roundedRect(x, P.y, w, 34, 3, 3, 'FD');
      doc.setFont('helvetica', 'normal'); doc.setFontSize(8); doc.setTextColor(...S.cinza); doc.text(rot, x + 5, P.y + 7); doc.setFont('helvetica', 'bold'); doc.setFontSize(13); doc.setTextColor(...S.tinta); doc.text(nome, x + 5, P.y + 15);
      doc.setFontSize(12); doc.setTextColor(...(on ? S.azul : S.tinta)); doc.text(val, x + 5, P.y + 23); doc.setFont('helvetica', 'normal'); doc.setFontSize(8.5); doc.setTextColor(...S.cinza); doc.text(det, x + 5, P.y + 29.5); };
    const w = (S.W - 2 * S.M - 12) / 2;
    bx(S.M, w, 'PLANO ATUAL', t ? (NOMES[atual] || atual || '—') : 'Sem plano', t ? brl(mAtual) + ' por mês' : '—', t ? (LIMITE[atual] || '') : '', false);
    doc.setFillColor(...S.azul); doc.circle(S.W / 2, P.y + 17, 4, 'F'); doc.setDrawColor(255); doc.setLineWidth(.7); doc.line(S.W / 2 - 1.8, P.y + 17, S.W / 2 + 1.8, P.y + 17); doc.line(S.W / 2 + .4, P.y + 15.4, S.W / 2 + 1.8, P.y + 17); doc.line(S.W / 2 + .4, P.y + 18.6, S.W / 2 + 1.8, P.y + 17); doc.setLineWidth(.2);
    bx(S.M + w + 12, w, 'PLANO PROPOSTO', NOMES[planoK] || planoK, brl(mensal) + ' por mês', LIMITE[planoK] || '', true); P.y += 44;
    const desc = lista ? r2((1 - mensal / lista) * 100) : 0;
    P.par('Condições', { b: true, t: 11.5, c: S.tinta, dep: 1.5 });
    [`Mensalidade do plano ${NOMES[planoK] || planoK}: ${brl(lista)}${desc > 0.004 ? `, com ${pctTxt(desc)}% de desconto nesta proposta: ${brl(mensal)} por mês` : ''}.`,
      t ? `Diferença em relação ao plano atual: ${mensal >= mAtual ? '+ ' : '- '}${brl(Math.abs(mensal - mAtual))} por mês.` : 'O plano começa a valer depois do cadastro da empresa no NEXUM RH.',
      'A mudança vale a partir do aceite. O valor novo é cobrado pelo NEXUM PAY a partir da próxima fatura em aberto.',
      'Os dados, funcionários, pontos e documentos da empresa continuam como estão: nada é apagado na mudança de plano.',
      'As demais cláusulas do contrato de uso do NEXUM RH continuam valendo.',
      'Proposta válida por 7 dias a partir da data acima.'].forEach(x => { P.precisa(8); doc.setFillColor(...S.azul); doc.circle(S.M + 1.3, P.y - 1.2, .9, 'F'); P.par(x, { ind: 5, dep: 1.4 }); });
    P.y += 4; P.par('Para aceitar, responda a mensagem da NEXUM. A pessoa que te atende aplica a mudança na hora.', { b: true, c: S.tinta });
    P.rodape(); return { doc, nome: `Alteracao de plano NEXUM RH - ${NOMES[planoK] || planoK}.pdf` };
  }

  async function pdfTres(i) {
    const fd0 = await precosFid(), t = tenantDa(i), meses = fd0.meses;
    const P = await pdfBase('PLANO FIDELIDADE · 3 PROPOSTAS', `NEXUM RH · ${meses} meses · ${fd(hojeISO())}`), { doc, S } = P;
    const cli = (t && (t.razao || t.nome)) || i.empresa || i.nome || '';
    P.par(`${cli ? 'Para ' + cli + ': ' : ''}escolha o plano que serve para a sua empresa. No Plano Fidelidade, a mensalidade tem desconto em troca da permanência de ${meses} meses.`, { t: 10.5, c: S.tinta });
    P.y += 3; const n = fd0.planos.length, gap = 6, w = (S.W - 2 * S.M - gap * (n - 1)) / n;
    fd0.planos.forEach((p, k) => { const x = S.M + k * (w + gap), on = t && t.plano === p.k, eco = r2((p.cheio - p.fiel) * meses);
      doc.setFillColor(...(on ? [236, 242, 255] : [248, 249, 252])); doc.setDrawColor(...(on ? S.azul : S.linha)); doc.setLineWidth(on ? .6 : .2); doc.roundedRect(x, P.y, w, 78, 3, 3, 'FD'); doc.setLineWidth(.2);
      if (on) { doc.setFillColor(...S.azul); doc.roundedRect(x + 4, P.y + 4, 24, 6, 3, 3, 'F'); doc.setFont('helvetica', 'bold'); doc.setFontSize(7); doc.setTextColor(255); doc.text('PLANO ATUAL', x + 16, P.y + 8.1, { align: 'center' }); }
      doc.setFont('helvetica', 'bold'); doc.setFontSize(12.5); doc.setTextColor(...S.tinta); doc.text(p.nome, x + 5, P.y + 19);
      doc.setFont('helvetica', 'normal'); doc.setFontSize(8.5); doc.setTextColor(...S.cinza); doc.text(LIMITE[p.k] || '', x + 5, P.y + 25);
      doc.text(`de ${brl(p.cheio)}`, x + 5, P.y + 35); doc.setDrawColor(...S.cinza); doc.line(x + 9, P.y + 34.2, x + 9 + doc.getTextWidth(brl(p.cheio)), P.y + 34.2);
      doc.setFont('helvetica', 'bold'); doc.setFontSize(17); doc.setTextColor(...S.azul); doc.text(brl(p.fiel), x + 5, P.y + 45); doc.setFont('helvetica', 'normal'); doc.setFontSize(8); doc.setTextColor(...S.cinza); doc.text('por mês', x + 5, P.y + 50);
      doc.setDrawColor(...S.linha); doc.line(x + 5, P.y + 56, x + w - 5, P.y + 56);
      doc.setFontSize(8.5); doc.setTextColor(...S.cinza); doc.text(`Economia por mês`, x + 5, P.y + 62); doc.setTextColor(15, 138, 95); doc.setFont('helvetica', 'bold'); doc.text(brl(p.cheio - p.fiel), x + w - 5, P.y + 62, { align: 'right' });
      doc.setFont('helvetica', 'normal'); doc.setTextColor(...S.cinza); doc.text(`Em ${meses} meses`, x + 5, P.y + 69); doc.setTextColor(15, 138, 95); doc.setFont('helvetica', 'bold'); doc.text(brl(eco), x + w - 5, P.y + 69, { align: 'right' }); });
    P.y += 88;
    P.par('Como funciona', { b: true, t: 11.5, c: S.tinta, dep: 1.5 });
    [`O desconto vale por ${meses} meses, a partir da mensalidade do mês da adesão. Depois, a mensalidade volta ao preço normal do plano.`, 'Sair antes do fim do prazo gera multa igual às mensalidades que faltam, com o desconto (cláusula 3ª do contrato).', 'A adesão é feita no NEXUM PAY, com a matrícula da empresa: escolha o plano, leia o contrato e assine pelo celular ou computador.', 'O contrato assinado chega em PDF no e-mail da empresa.']
      .forEach(x => { P.precisa(8); doc.setFillColor(...S.azul); doc.circle(S.M + 1.3, P.y - 1.2, .9, 'F'); P.par(x, { ind: 5, dep: 1.4 }); });
    P.y += 3; P.par(`Aderir: ${PAY}?fidelidade=1   ·   Preços e regras: https://rh.nexumdp.com.br/fidelidade.html`, { c: S.azul, t: 9 });
    P.rodape(); return { doc, nome: 'Plano Fidelidade NEXUM RH - 3 propostas.pdf' };
  }

  function enviarAnalise(i) {
    const t = tenantDa(i), fid = fidAtiva(t), atual = (t && t.plano) || 'essencial', lim = (!ehDono() && fid) ? 0 : limite();
    const prox = { essencial: 'profissional', profissional: 'empresa', empresa: 'empresa' }[atual] || 'profissional';
    const podeConversa = ['wa', 'sistema'].includes(i.canal);
    const card = (k, ic, tt, tx, on) => `<label class="cp21-op"><input type="checkbox" data-op="${k}" ${on ? 'checked' : ''}><span class="cp21-oi">${SVG(ic)}</span><div><b>${tt}</b><em>${tx}</em></div><i class="cp21-ck">${SVG(IC.ok)}</i></label>`;
    modal('Enviar para o cliente analisar', `<div class="cp21">
      <p class="hint" style="margin:0 0 12px">Documentos em PDF com a marca da NEXUM. O cliente lê com calma e responde na conversa. A adesão à fidelidade e a assinatura continuam no NEXUM PAY.</p>
      <div class="cp21-ops">
        ${card('tres', IC.estrela, 'As 3 propostas da fidelidade', 'Ponto Essencial, Profissional e Empresarial lado a lado, com a economia em 12 meses.', true)}
        ${card('contrato', IC.doc, 'Contrato do Plano Fidelidade', 'Minuta do termo aditivo com as cláusulas, para ler antes de aderir.', true)}
        ${card('alt', IC.subir, 'Alteração de plano', 'Plano atual e plano proposto, com a mensalidade nova.', !!t)}
      </div>
      <div class="cp21-row" id="cp21-cfg">
        <div class="fld"><label for="cp21-cp">Plano do contrato</label><select class="inp" id="cp21-cp">${Object.keys(NOMES).map(k => `<option value="${k}" ${k === atual ? 'selected' : ''}>${NOMES[k]}</option>`).join('')}</select></div>
        <div class="fld"><label for="cp21-ap">Plano proposto</label><select class="inp" id="cp21-ap">${Object.keys(NOMES).map(k => `<option value="${k}" ${k === prox ? 'selected' : ''}>${NOMES[k]}</option>`).join('')}</select></div>
        <div class="fld"><label for="cp21-am">Mensalidade proposta (R$)</label><input class="inp" id="cp21-am" type="number" step="0.01" ${lim === 0 ? 'readonly' : ''}></div>
      </div>
      <p class="hint" id="cp21-ah"></p>
      <div class="err" id="cp21-e2" role="alert"></div></div>`,
      { largo: true, foot: `<button class="btn sec" data-close>Cancelar</button><button class="btn sec" id="cp21-bx">${SVG(IC.baixar)}Baixar</button>${podeConversa ? `<button class="btn" id="cp21-en">${SVG(IC.env)}Enviar na conversa</button>` : ''}`, onMount: m => {
        const ap = $q('#cp21-ap', m), am = $q('#cp21-am', m), ah = $q('#cp21-ah', m);
        const preenche = () => { const l = precoLista(ap.value); am.value = l.toFixed(2); am.min = r2(l * (1 - lim / 100)); ah.textContent = lim === 0 ? 'Cliente no Plano Fidelidade: a alteração sai sem desconto.' : `Desconto máximo ${ehDono() ? 'da proprietária' : 'da equipe'}: ${lim}% (mínimo de ${brl(r2(l * (1 - lim / 100)))}).`; };
        ap.onchange = preenche; preenche();
        const vis = () => { const s = k => $q(`[data-op="${k}"]`, m).checked; $q('#cp21-cp', m).closest('.fld').style.display = s('contrato') ? '' : 'none'; ap.closest('.fld').style.display = am.closest('.fld').style.display = s('alt') ? '' : 'none'; ah.style.display = s('alt') ? '' : 'none'; };
        $$q('[data-op]', m).forEach(c => c.onchange = vis); vis();
        const gerar = async () => {
          const er = $q('#cp21-e2', m); er.textContent = ''; const sel = $$q('[data-op]', m).filter(c => c.checked).map(c => c.dataset.op);
          if (!sel.length) { er.textContent = 'Escolha pelo menos um documento.'; return null; }
          const v = r2(am.value), l = precoLista(ap.value), min = r2(l * (1 - lim / 100));
          if (sel.includes('alt') && (!(v > 0) || v < min - 0.004)) { er.textContent = lim === 0 ? 'Cliente no Plano Fidelidade: a mensalidade é o preço do plano.' : `Desconto acima de ${lim}%: o mínimo é ${brl(min)}.`; return null; }
          const out = [];
          if (sel.includes('tres')) out.push(await pdfTres(i));
          if (sel.includes('contrato')) out.push(await pdfContrato(i, $q('#cp21-cp', m).value));
          if (sel.includes('alt')) out.push(await pdfAlteracao(i, ap.value, v));
          return { out, sel, plano: ap.value, v };
        };
        $q('#cp21-bx', m).onclick = async e => { const b = e.currentTarget; b.disabled = true; try { const g = await gerar(); if (g) g.out.forEach(x => x.doc.save(x.nome)); } catch (er) { toast(er.message, true); } b.disabled = false; };
        const en = $q('#cp21-en', m); if (en) en.onclick = async () => {
          if (i.canal === 'wa' && typeof midiaPronta === 'function' && !midiaPronta()) return;
          en.disabled = true; en.textContent = 'Gerando…';
          try {
            const g = await gerar(); if (!g) { en.disabled = false; en.innerHTML = SVG(IC.env) + 'Enviar na conversa'; return; }
            const ola = String((i.raw && (i.raw.responsavel || i.raw.contato)) || i.nome || '').trim().split(/\s+/)[0];
            const partes = { tres: 'as 3 propostas do Plano Fidelidade', contrato: 'o contrato do Plano Fidelidade para você ler antes de aderir', alt: `a proposta de alteração para o plano ${NOMES[g.plano]} (${brl(g.v)} por mês)` };
            const leg = `Olá${ola ? ', ' + ola : ''}! Segue${g.sel.length > 1 ? 'm' : ''} para você analisar com calma: ${g.sel.map(k => partes[k]).join('; ')}. Qualquer dúvida, estou por aqui.${g.sel.some(k => k !== 'alt') ? `\n\nPara aderir à fidelidade, entre no NEXUM PAY com a matrícula da empresa: ${PAY}?fidelidade=1` : ''}`;
            for (const x of g.out) { const f = new File([x.doc.output('blob')], x.nome, { type: 'application/pdf' }); if (i.canal === 'wa') await anexarWA(i, f, ''); else await anexarSup(i, f); }
            if (i.canal === 'wa') await enviarWA(i, leg); else await enviarSup(i, leg);
            try { await refDe(i).update({ docsAnalise: firebase.firestore.FieldValue.arrayUnion({ em: new Date().toISOString(), por: C.nome || '', docs: g.sel, plano: g.sel.includes('alt') ? g.plano : '', mensalidade: g.sel.includes('alt') ? g.v : 0 }) }); } catch (e) { eng(e); }
            try { await registro(i, `Enviou para análise: ${g.sel.map(k => ({ tres: '3 propostas da fidelidade', contrato: 'contrato da fidelidade', alt: 'alteração de plano' })[k]).join(', ')} (${C.nome})`); } catch (e) { eng(e); }
            fechar(); toast('Documentos enviados na conversa.');
          } catch (e) { en.disabled = false; en.innerHTML = SVG(IC.env) + 'Enviar na conversa'; toast(e.message || e.code, true); }
        };
      } });
  }

  /* ---------------- perfil da conversa: cartão Propostas ---------------- */
  { const _p = desenharPerfil; desenharPerfil = function () { const r = _p.apply(this, arguments); try { cartao(); } catch (e) { eng(e); } return r; }; }
  function cartao() {
    const el = $q('#pf'), i = typeof atual === 'function' ? atual() : null; if (!el || !i || $q('#pf-cp21', el)) return;
    if (i.canal === 'lead' && !(i.raw && i.raw.propostas && i.raw.propostas.length)) return;
    const ps = propsDe(i).slice(0, 3), ac = aceitas(i), s = D.createElement('div'); s.className = 'pf-sec'; s.id = 'pf-cp21';
    s.innerHTML = `<h4>Propostas e planos</h4>
      ${ps.length ? ps.map(p => { const a = ac[p.numero]; return `<div class="cp21-pr${a ? ' ok' : ''}"><div class="cp21-pt"><b>${esc(p.numero)}</b><span>${esc(NOMES[p.plano] || (p.plano === 'recrutamento' ? 'Recrutamento' : p.plano || ''))} · ${brl(mensalDe(p))}/mês${+p.desconto ? ' · ' + pctTxt(p.desconto) + '%' : ''}</span></div>${a ? `<span class="cp21-st">${SVG(IC.ok)}Aceita${a.nex ? ' · no NEX' : ''}</span>` : `<button class="btn sec sm" data-cp21a="${esc(p.numero)}">Cliente aceitou</button>`}</div>`; }).join('') : '<p class="hint" style="margin:0 0 8px">Nenhuma proposta enviada nesta conversa. Use o botão Proposta.</p>'}
      <button class="btn sec sm cp21-an" id="cp21-an">${SVG(IC.doc)}Enviar para o cliente analisar</button>`;
    const ref = $q('#pf-cd', el) || $q('#pf-pa', el) || el.querySelector('.pf-top');
    if (ref) ref.insertAdjacentElement('afterend', s); else el.prepend(s);
    $$q('[data-cp21a]', s).forEach(b => b.onclick = () => { const p = ps.find(x => x.numero === b.dataset.cp21a); if (p) aceitar(i, p); });
    $q('#cp21-an', s).onclick = () => enviarAnalise(i);
  }
  W.crmProp21 = { aceitar, enviarAnalise, pdfTres, pdfContrato, pdfAlteracao, limitar };

  /* ---------------- estilos ---------------- */
  const st = D.createElement('style'); st.id = 'crm-prop21-css'; st.textContent = `
.cp21 .i,.cp21-pr .i,#pf-cp21 .i{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;flex:none}
.cp21-top{display:flex;gap:12px;align-items:center;padding:14px 16px;border-radius:14px;background:linear-gradient(135deg,#0A1733,#16306b);color:#fff;margin-bottom:14px}
.cp21-top>div:nth-child(2){flex:1;min-width:0}.cp21-top b{display:block;font-size:16px}.cp21-top span{font-size:12.5px;color:#c7d2ee}
.cp21-ic{width:40px;height:40px;border-radius:12px;display:grid;place-items:center;background:rgba(255,255,255,.12)}.cp21-ic .i{width:20px;height:20px}
.cp21-tag{display:inline-flex;gap:6px;align-items:center;font-size:12px;font-weight:700;padding:6px 10px;border-radius:99px;background:#1A5CFF;color:#fff}.cp21-tag.venda{background:#C9A227;color:#0A1733}
.cp21-cmp{display:grid;grid-template-columns:1fr 36px 1fr;gap:8px;align-items:stretch;margin-bottom:14px}
.cp21-c{border:1px solid var(--line2,#e3e8f0);border-radius:14px;padding:12px 14px;background:var(--surf2,#f7f9fc)}.cp21-c small{display:block;font-size:11px;letter-spacing:.06em;text-transform:uppercase;color:var(--mut);font-weight:700}
.cp21-c b{display:block;font-size:16px;margin:4px 0 2px}.cp21-c span{font-size:12.5px;color:var(--mut)}.cp21-c.on{border-color:#1A5CFF;background:rgba(26,92,255,.07)}
.cp21-sx{display:grid;place-items:center;color:#1A5CFF}
.cp21-row{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:12px;align-items:end}
.cp21-lim{border:1px dashed var(--line2,#e3e8f0);border-radius:12px;padding:8px 12px;margin-bottom:14px}.cp21-lim small{display:block;font-size:11px;color:var(--mut)}.cp21-lim b{font-size:15px}.cp21-lim span{display:block;font-size:12px;color:var(--ok,#0f8a5f);font-weight:600}.cp21-lim span.bad{color:var(--bad,#c62d46)}
.cp21-reg{margin:-6px 0 12px}
.cp21-pass{border:1px solid var(--line2,#e3e8f0);border-radius:14px;padding:6px 6px 4px}.cp21-pass>small{display:block;padding:6px 10px 4px;font-size:11px;letter-spacing:.06em;text-transform:uppercase;color:var(--mut);font-weight:700}
.cp21-p{display:flex;gap:10px;align-items:flex-start;padding:9px 10px;border-radius:10px;font-weight:400;cursor:default}label.cp21-p{cursor:pointer}label.cp21-p:hover{background:var(--surf2,#f4f6fa)}
.cp21-p input{margin-top:3px}.cp21-p>span{width:30px;height:30px;border-radius:9px;display:grid;place-items:center;background:rgba(26,92,255,.1);color:#1A5CFF;flex:none}.cp21-p b{display:block;font-size:13.5px}.cp21-p em{font-style:normal;font-size:12.5px;color:var(--mut)}
.cp21 .err{color:var(--bad,#c62d46);font-size:13px;font-weight:600;min-height:4px;margin-top:8px}
.cp21-ops{display:grid;gap:8px;margin-bottom:14px}.cp21-op{display:flex;gap:12px;align-items:center;border:1px solid var(--line2,#e3e8f0);border-radius:14px;padding:12px 14px;cursor:pointer;font-weight:400;transition:border-color .15s,background .15s}
.cp21-op input{position:absolute;opacity:0;pointer-events:none}.cp21-op>div{flex:1}.cp21-op b{display:block;font-size:14px}.cp21-op em{font-style:normal;font-size:12.5px;color:var(--mut)}
.cp21-oi{width:38px;height:38px;border-radius:11px;display:grid;place-items:center;background:var(--surf2,#f4f6fa);color:var(--mut);flex:none}.cp21-oi .i{width:19px;height:19px}
.cp21-ck{width:22px;height:22px;border-radius:7px;border:1.5px solid var(--line2,#cfd6e3);display:grid;place-items:center;color:transparent;flex:none}
.cp21-op:has(input:checked){border-color:#1A5CFF;background:rgba(26,92,255,.06)}.cp21-op:has(input:checked) .cp21-oi{background:#1A5CFF;color:#fff}.cp21-op:has(input:checked) .cp21-ck{background:#1A5CFF;border-color:#1A5CFF;color:#fff}
.cp21-op:has(input:focus-visible){outline:2px solid #1A5CFF;outline-offset:2px}
.cp21-pr{display:flex;gap:8px;align-items:center;border:1px solid var(--line2,#e3e8f0);border-radius:12px;padding:8px 10px;margin-bottom:6px}.cp21-pr.ok{border-color:rgba(15,138,95,.35);background:rgba(15,138,95,.05)}
.cp21-pt{flex:1;min-width:0}.cp21-pt b{display:block;font-size:12.5px}.cp21-pt span{font-size:12px;color:var(--mut)}
.cp21-st{display:inline-flex;gap:4px;align-items:center;font-size:12px;font-weight:700;color:var(--ok,#0f8a5f)}.cp21-an{width:100%;justify-content:center;margin-top:4px}
.cp21-h{margin:4px 0 0;font-size:12px}
@media (max-width:560px){.cp21-cmp{grid-template-columns:1fr}.cp21-sx{transform:rotate(90deg);height:20px}}`;
  D.head.appendChild(st);
  try { if (C.user && C.sel && $q('#pf')) desenharPerfil(); } catch (e) { eng(e); }
})();
