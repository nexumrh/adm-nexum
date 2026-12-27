/* =====================================================================
   Suporte: chamado técnico completo, incidentes e problemas conhecidos (27/12/2026, pedido da Wevellen,
   itens 6, 7 e 11 da lista do suporte). Junto com o "Mostrar o problema" do NEXUM RH e do Portal (item 5).
   - Chat do suporte: a mensagem com o print mostra os Detalhes técnicos (versão, navegador, tela, erros e o que o
     cliente estava fazendo) e o botão "Abrir chamado técnico", que abre o chamado na Fila técnica (tec-fila-27dez.js)
     já com empresa, tela, print, erros, versão e passo a passo. Quando a etapa muda na Fila técnica, o cliente recebe
     a mensagem no chat (Em análise, Em correção, Corrigido) e responde se resolveu.
   - Incidentes: quando 3 ou mais empresas abrem chamado pelo mesmo motivo, a IA junta tudo num incidente (tela
     Incidentes, grupo Atendimento). A equipe responde uma vez para todas e, ao resolver, todas recebem o aviso.
   - Problemas conhecidos: sintoma, contorno e situação do conserto (tela Problemas conhecidos). No chat, quando o
     cliente descreve algo parecido, aparece "Pode ser um problema conhecido" com o contorno; quem foi ligado ao
     problema recebe o aviso quando ele é marcado como corrigido.
   Coleções novas (só a equipe lê e grava): incidentes e problemasConhecidos. Precisam das regras do pacote
   COLAR-TUDO mais novo; sem elas, as telas avisam e nada quebra.
   Toda ação grava quem fez em logEquipe.
   Voltar: tirar a linha <script src="suporte-tecnico-27dez.js"> do index.html.
   ===================================================================== */
(function () {
  'use strict';
  if (typeof NAV === 'undefined' || typeof go !== 'function' || typeof modal !== 'function' || typeof supChat !== 'function' || window.__stc) return;
  window.__stc = true;
  const W = window, D = document;
  const ok = f => { try { return f(); } catch (e) { self.__eng && __eng(e); return undefined; } };
  const E = s => (typeof esc === 'function' ? esc(s) : String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])));
  const SV = (d, w) => `<svg viewBox="0 0 24 24" width="${w || 18}" height="${w || 18}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const IC = {
    tec: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4z"/>',
    inc: '<path d="M12 3 2 20h20z"/><path d="M12 10v4M12 17h.01"/>',
    pc: '<path d="M4 5a2 2 0 0 1 2-2h12v18H6a2 2 0 0 1-2-2z"/><path d="M8 7h6M8 11h6M8 15h4"/>',
    tela: '<rect x="2.5" y="4" width="19" height="13" rx="2"/><path d="M8 21h8M12 17v4"/>',
    ok: '<path d="m5 12 5 5 9-10"/>', busca: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>', mais: '<path d="M12 5v14M5 12h14"/>',
    enviar: '<path d="M4 12 20 4l-6 16-3-7z"/><path d="m11 13 9-9"/>', voltar: '<path d="M15 18 9 12l6-6"/>', ia: '<path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1"/><circle cx="12" cy="12" r="3"/>',
    x: '<path d="M6 6l12 12M18 6 6 18"/>', lapis: '<path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16z"/>'
  };
  const agora = () => new Date().toISOString();
  const rid = () => Math.random().toString(36).slice(2, 10);
  const norm = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const EQUIPE = () => (typeof A !== 'undefined' && A.user) ? true : false;
  const eu = () => (typeof nomeEu === 'function' ? nomeEu() : 'NEXUM');
  const euEmail = () => (typeof emailEu === 'function' ? emailEu() : '');
  const log = (a, t) => ok(() => typeof logEq === 'function' && logEq(a, t));
  const dt = s => s ? new Date(s).toLocaleString('pt-BR').slice(0, 17) : '—';
  const sups = () => (typeof A !== 'undefined' && A.sup) || [];
  const supDe = p => sups().find(y => y.protocolo === p);
  /* o Painel guarda a janela de baixo quando outra abre por cima (modal sobre modal): ao fechar, ela volta sozinha */
  const voltarChat = prot => { closeModal(true); setTimeout(() => ok(() => { if (!D.querySelector('#modal-root #sc-c')) supChat(prot); }), 80); };
  const fmtSis = x => x && x.origem === 'recrutamento' ? 'Recrutamento' : x && x.origem === 'pay' ? 'NEXUM PAY' : 'NEXUM RH';

  /* ---------------- dados (com aviso quando as regras novas ainda não foram coladas) ---------------- */
  const ST = { inc: [], pc: [], semRegra: {}, ligado: false };
  const NX = () => W.NXTEC || null;
  const tecs = () => (NX() && NX().FILA && NX().FILA.l) || [];
  const tecRef = id => 'CT-' + String(id || '').slice(0, 6).toUpperCase();
  function ouvir() {
    if (ST.ligado || typeof FB === 'undefined' || !FB.db || !EQUIPE()) return; ST.ligado = true;
    [['incidentes', 'inc'], ['problemasConhecidos', 'pc']].forEach(([col, k]) => {
      const u = FB.db.collection(col).onSnapshot(s => { ST[k] = s.docs.map(d => Object.assign({ id: d.id }, d.data())).filter(x => x.id.charAt(0) !== '_'); ST.semRegra[k] = false; redes(); },
        e => { ST.semRegra[k] = (e && e.code) || 'erro'; redes(); });
      if (A.unsub && Array.isArray(A.unsub)) A.unsub.push(() => { u(); ST.ligado = false; });
    });
  }
  let tRed = 0;
  function redes() {
    clearTimeout(tRed); tRed = setTimeout(() => ok(() => {
      if (A.view === 'incid' || A.view === 'pconh') go(A.view, true);
      const c = D.querySelector('#modal-root #sc-c'); if (c && ST.chatProt) caixaChat(ST.chatProt);
    }), 120);
  }
  const avisoRegra = k => ST.semRegra[k] ? `<div class="stc-av">${SV(IC.inc, 16)}<span>${ST.semRegra[k] === 'permission-denied' ? 'Para usar esta parte, falta colar as regras novas do Firebase (item 2 do pacote COLAR-TUDO mais novo). Até lá, nada é gravado.' : 'Não consegui ler os dados agora: ' + E(ST.semRegra[k])}</span></div>` : '';

  /* ---------------- mensagens no chat do cliente ---------------- */
  async function msgCliente(prot, texto, extra) {
    const x = supDe(prot) || {}, m = { id: rid(), de: 'dono', t: String(texto).slice(0, 4000), em: agora(), por: eu(), porEmail: euEmail() };
    await FB.db.doc(`suporte/${prot}`).update(Object.assign({ msgs: firebase.firestore.FieldValue.arrayUnion(m), naoLidoRh: true, naoLidoDono: false, atualizadoEm: m.em },
      x.status === 'bot' ? { status: 'analise' } : {}, extra || {}));
    return m;
  }
  async function avisarVarios(prots, texto) {
    let n = 0, f = 0;
    for (const p of [...new Set(prots)]) { try { await msgCliente(p, texto); n++; } catch (e) { f++; } }
    return { n, f };
  }

  /* ---------------- chamado técnico (na Fila técnica, tec-fila-27dez.js) ---------------- */
  const ETAPA_NOME = { novo: 'Novo', analise: 'Em análise', correcao: 'Em correção', publicado: 'Corrigido (publicado)', confirmado: 'Confirmado com o cliente' };
  const TXT_ETAPA = {
    novo: r => `Abrimos um chamado técnico para o seu problema (número ${r}), com o print e os detalhes da tela. Você acompanha o andamento aqui no chat.`,
    analise: r => `A equipe técnica começou a analisar o chamado ${r}.`,
    correcao: r => `Encontramos a causa do chamado ${r} e a correção está sendo feita.`,
    publicado: r => `A correção do chamado ${r} já está no ar. Atualize a página (Ctrl+Shift+R no computador, ou feche e abra o app no celular) e confira. Depois, toque em Resolveu ou Ainda não, aqui no chat.`,
    confirmado: r => `Obrigado por confirmar! O chamado técnico ${r} foi encerrado.`
  };
  const diagDe = x => { const l = (x && x.msgs || []).filter(m => m.diag); return l[l.length - 1] || null; };
  const textoCliente = x => (x && x.msgs || []).filter(m => m.de === 'rh' && !m.fb && !m.tecResp && !m.diag && m.t && !/^📎|^Anexo:/.test(m.t)).map(m => m.t);
  const SIS_FILA = s => /portal/i.test(s || '') ? 'Portal do Colaborador' : /pay/i.test(s || '') ? 'NEXUM PAY' : /recrut/i.test(s || '') ? 'Recrutamento e Seleção' : 'NEXUM RH';
  async function dadosChamado(prot) {
    const x = supDe(prot) || {}, dm = diagDe(x), dg = dm ? dm.diag : {}, cli = textoCliente(x);
    let print = '';
    if (dm && dm.anexo) { try { const a = typeof anexoBuscar === 'function' ? await anexoBuscar(prot, dm.anexo.id) : null; if (a && /^data:image\//.test(a.data || '') && a.data.length < 700000) print = a.data; } catch (e) { self.__eng && __eng(e); } }
    return { origem: 'suporte', protocolo: prot, tid: x.tid || '', empresa: x.empresa || '', sistema: SIS_FILA(dg.sistema || (x.origem === 'pay' ? 'pay' : x.origem === 'recrutamento' ? 'recrut' : '')),
      tela: dg.tela || '', titulo: (cli[0] || (dg.tela ? 'Problema na tela ' + dg.tela : 'Problema relatado no protocolo ' + prot)).replace(/\s+/g, ' ').slice(0, 150),
      descricao: cli.slice(0, 6).join('\n').slice(0, 2500), print, erros: (dg.erros || []).map(e => e.t + (e.n > 1 ? ` (${e.n} vezes)` : '')),
      versao: dg.versao || '', navegador: dg.navegador || '', passos: [dg.passos ? 'O cliente estava: ' + dg.passos : '', ...cli.slice(0, 4).map(t => t.replace(/\s+/g, ' ').slice(0, 280))].filter(Boolean),
      incidenteId: (incDoProt(prot) || {}).id || '', gravidade: dm ? 'quebrada' : 'duvida' };
  }
  async function abrirChamado(prot) {
    const x = supDe(prot); if (!x) return toast('Protocolo não encontrado.', true);
    const T = NX(); if (!T || typeof T.formNovo !== 'function') return toast('A Fila técnica não está disponível nesta tela.', true);
    const ja = (x.tec && x.tec.id && tecs().find(c => c.id === x.tec.id)) || tecs().find(c => c.protocolo === prot && c.etapa !== 'confirmado');
    if (ja && typeof T.detalheFila === 'function') return T.detalheFila(ja.id);
    T.formNovo(await dadosChamado(prot));
  }
  function verChamado(id) { const T = NX(); if (T && typeof T.detalheFila === 'function' && tecs().some(c => c.id === id)) return T.detalheFila(id); toast('Abra a Fila técnica para ver este chamado.', true); }
  /* mensagem ao cliente quando a etapa muda na Fila técnica: só o navegador de quem mudou manda, uma vez */
  const jaMandou = k => { try { return !!localStorage.getItem(k); } catch (e) { return false; } };
  const marca = k => { try { localStorage.setItem(k, '1'); } catch (e) { } };
  async function avisosEtapa() {
    if (typeof FB === 'undefined' || !FB.db || !EQUIPE()) return;
    const meu = eu(), meuE = euEmail(), lim = Date.now() - 15 * 60e3;
    for (const c of tecs()) {
      const h = (c.hist || [])[(c.hist || []).length - 1]; if (!h || !TXT_ETAPA[h.etapa] || !(Date.parse(h.em) > lim)) continue;
      const quem = h.etapa === 'novo' ? ((c.criadoPor || {}).email === meuE) : h.por === meu; if (!quem) continue;
      const k = 'stc:tm:' + c.id + ':' + h.etapa + ':' + h.em; if (jaMandou(k)) continue; marca(k);
      const inc = c.incidenteId && ST.inc.find(i => i.id === c.incidenteId);
      const prots = [...new Set([c.protocolo].concat(inc ? inc.protocolos || [] : []).filter(Boolean))];
      for (const p of prots) {
        if (!supDe(p) && p !== c.protocolo) continue;
        try { await msgCliente(p, TXT_ETAPA[h.etapa](tecRef(c.id)) + (h.txt && h.etapa !== 'novo' && h.etapa !== 'confirmado' && !/^Chamado aberto|^Etapa|^Mudou/i.test(h.txt) ? '\n' + h.txt : ''), { tec: { id: c.id, etapa: h.etapa, rotulo: ETAPA_NOME[h.etapa], em: h.em } }); } catch (e) { self.__eng && __eng(e); }
      }
      log('tec-aviso', `Avisou ${prots.length} cliente(s): chamado ${tecRef(c.id)} ${ETAPA_NOME[h.etapa]}`);
    }
  }
  setInterval(() => ok(() => { if (typeof A !== 'undefined' && A.user) avisosEtapa().catch(e => self.__eng && __eng(e)); }), 4000);
  function blocoDiag(dg, prot, dm, protPrint) {
    const er = (dg.erros || []);
    return `<div class="stc-dgt">${SV(IC.tela, 16)} Detalhes técnicos</div><ul>
      ${dg.sistema ? `<li><span>Sistema</span>${E(dg.sistema)}</li>` : ''}<li><span>Versão</span>${E(dg.versao || '—')}</li><li><span>Navegador</span>${E(dg.navegador || '—')}</li><li><span>Tela</span>${E(dg.tela || '—')}</li>
      ${dg.endereco ? `<li><span>Endereço</span>${E(dg.endereco)}</li>` : ''}${dg.origem ? `<li><span>Origem</span>${E(dg.origem)}</li>` : ''}${dg.passos ? `<li><span>O que fazia</span>${E(dg.passos)}</li>` : ''}
      <li><span>Erros</span>${er.length ? '<ol>' + er.map(e => `<li>${E(e.t)}${e.n > 1 ? ` (${e.n} vezes)` : ''} <small>${dt(e.em)}</small></li>`).join('') + '</ol>' : 'nenhum registrado na tela'}</li></ul>
      ${dm && dm.anexo ? `<button type="button" class="sc-anx stc-pr" data-anx="${E(protPrint || prot)}|${E(dm.anexo.id)}"><span data-thumb="${E(dm.anexo.id)}">Ver o print</span></button>` : ''}`;
  }
  function thumbs(m) { ok(() => typeof anexoThumbs === 'function' && anexoThumbs(m, (m.querySelector('[data-anx]') || { dataset: { anx: '|' } }).dataset.anx.split('|')[0])); }

  /* ---------------- incidentes ---------------- */
  const incAbertos = () => ST.inc.filter(i => i.status === 'aberto');
  const incDoProt = p => incAbertos().find(i => (i.protocolos || []).includes(p));
  const PARE = new Set('a o e de da do das dos em no na nos nas um uma para por com que nao sim mais muito meu minha esta esse essa isso ja tem ter foi ser ao aos se como quando onde porque pq oi ola bom dia tarde noite obrigado obrigada favor sistema nexum rh consigo consegue quero preciso ajuda'.split(' '));
  const tokens = t => new Set(norm(t).replace(/[^a-z0-9 ]+/g, ' ').split(/\s+/).filter(w => w.length >= 4 && !PARE.has(w)));
  const parecido = (a, b) => { const A1 = tokens(a), B1 = tokens(b); if (!A1.size || !B1.size) return 0; let c = 0; A1.forEach(w => { if (B1.has(w)) c++; }); return c / Math.min(A1.size, B1.size); };
  const resumo = x => textoCliente(x).slice(0, 3).join(' · ').replace(/\s+/g, ' ').slice(0, 240) || (diagDe(x) ? 'Print da tela ' + diagDe(x).diag.tela : '');

  async function detectar(forcar) {
    if (typeof FB === 'undefined' || !FB.db || ST.semRegra.inc) return { novos: 0 };
    const ult = +localStorage.getItem('stc:det') || 0;
    if (!forcar && Date.now() - ult < 10 * 60e3) return { novos: 0, cedo: true };
    localStorage.setItem('stc:det', String(Date.now()));
    /* trava simples para dois navegadores da equipe não criarem o mesmo incidente ao mesmo tempo */
    try { const tr = await FB.db.doc('problemasConhecidos/_travaIncidentes').get(); const d = tr.exists ? tr.data() : {}; if (!forcar && d.ate && d.ate > Date.now()) return { novos: 0, cedo: true }; await FB.db.doc('problemasConhecidos/_travaIncidentes').set({ ate: Date.now() + 3 * 60e3, por: euEmail(), em: agora() }); } catch (e) { if (e && e.code === 'permission-denied') { ST.semRegra.inc = 'permission-denied'; return { novos: 0 }; } }
    const desde = new Date(Date.now() - 72 * 36e5).toISOString(), emInc = new Set(incAbertos().flatMap(i => i.protocolos || []));
    const cand = sups().filter(x => ['bot', 'analise'].includes(x.status) && (x.atualizadoEm || '') >= desde && !emInc.has(x.protocolo) && x.tid).map(x => ({ p: x.protocolo, tid: x.tid, emp: x.empresa || '', r: resumo(x) })).filter(c => c.r.length >= 8).slice(0, 60);
    if (!cand.length) return { novos: 0 };
    let grupos = null;
    if (typeof waIA === 'function') {
      const abertos = incAbertos().slice(0, 15);
      const sis = 'Você agrupa chamados de suporte de um sistema de RH (NEXUM RH, Portal do Colaborador, NEXUM PAY, Recrutamento) que relatam o MESMO problema técnico ou a mesma falha (ex.: "não consigo fechar a folha", "ponto não abre", "erro ao salvar"). Dúvidas de como usar que são diferentes não se juntam. Responda só com JSON, sem texto fora dele, no formato {"grupos":[{"motivo":"frase curta e clara do problema","itens":["P:protocolo", ...],"incidente":"id de um incidente já aberto ou vazio"}]}. Só grupos com 2 itens ou mais. Use "incidente" quando o grupo for o mesmo problema de um incidente já aberto.';
      const usu = (abertos.length ? 'Incidentes já abertos:\n' + abertos.map(i => `${i.id}: ${i.motivo}`).join('\n') + '\n\n' : '') + 'Chamados:\n' + cand.map(c => `P:${c.p} | empresa ${c.emp} | ${c.r}`).join('\n');
      const r = await waIA(sis, usu.slice(0, 12000), 900);
      try { const j = JSON.parse(String(r || '').replace(/^[^{]*/, '').replace(/[^}]*$/, '')); if (j && Array.isArray(j.grupos)) grupos = j.grupos.map(g => ({ motivo: String(g.motivo || '').slice(0, 140), ps: (g.itens || []).map(s => String(s).replace(/^P:/, '').trim()).filter(p => cand.some(c => c.p === p)), inc: String(g.incidente || '').trim(), ia: true })); } catch (e) { grupos = null; }
    }
    if (!grupos) { /* sem IA: junta pelos textos parecidos */
      grupos = []; const usados = new Set();
      cand.forEach(c => { if (usados.has(c.p)) return; const g = [c.p]; cand.forEach(o => { if (o.p !== c.p && !usados.has(o.p) && parecido(c.r, o.r) >= 0.5) g.push(o.p); }); if (g.length >= 2) { g.forEach(p => usados.add(p)); grupos.push({ motivo: c.r.slice(0, 100), ps: g, inc: '', ia: false }); } });
      incAbertos().forEach(i => cand.forEach(c => { if (!usados.has(c.p) && parecido(i.motivo + ' ' + (i.resumo || ''), c.r) >= 0.6) { grupos.push({ motivo: i.motivo, ps: [c.p], inc: i.id, ia: false }); usados.add(c.p); } }));
    }
    let novos = 0, juntados = 0;
    for (const g of grupos) {
      const ps = [...new Set(g.ps)]; if (!ps.length) continue;
      const cs = ps.map(p => cand.find(c => c.p === p)).filter(Boolean);
      let alvo = g.inc && incAbertos().find(i => i.id === g.inc);
      if (!alvo) alvo = incAbertos().find(i => parecido(i.motivo, g.motivo) >= 0.6);
      if (alvo) {
        await FB.db.doc(`incidentes/${alvo.id}`).update({ protocolos: firebase.firestore.FieldValue.arrayUnion(...ps), tids: firebase.firestore.FieldValue.arrayUnion(...cs.map(c => c.tid)), empresas: firebase.firestore.FieldValue.arrayUnion(...cs.map(c => c.emp)), atualizadoEm: agora() }).catch(e => self.__eng && __eng(e));
        juntados += ps.length; continue;
      }
      const tids = [...new Set(cs.map(c => c.tid))]; if (tids.length < 3) continue;
      const id = 'IN' + Date.now().toString(36).slice(-5).toUpperCase() + rid().slice(0, 2).toUpperCase();
      await FB.db.doc(`incidentes/${id}`).set({ motivo: g.motivo || 'Mesmo problema em várias empresas', resumo: cs.slice(0, 5).map(c => c.r).join(' · ').slice(0, 900), protocolos: ps, tids, empresas: [...new Set(cs.map(c => c.emp))], status: 'aberto', origem: g.ia ? 'ia' : 'textos parecidos', criadoEm: agora(), criadoPor: g.ia ? 'IA' : 'Sistema', atualizadoEm: agora(), respostas: [] });
      novos++; log('inc-criar', `Incidente ${id}: ${g.motivo} (${tids.length} empresas)`);
    }
    try { await FB.db.doc('problemasConhecidos/_travaIncidentes').set({ ate: 0, por: euEmail(), em: agora() }); } catch (e) { self.__eng && __eng(e); }
    return { novos, juntados };
  }
  W.nxDetectarIncidentes = detectar;

  async function responderInc(inc, texto) {
    const r = await avisarVarios(inc.protocolos || [], texto);
    await FB.db.doc(`incidentes/${inc.id}`).update({ respostas: firebase.firestore.FieldValue.arrayUnion({ t: texto.slice(0, 2000), em: agora(), por: eu(), para: (inc.protocolos || []).slice() }), atualizadoEm: agora() });
    log('inc-resp', `Respondeu o incidente ${inc.id} para ${r.n} protocolos`);
    return r;
  }
  async function resolverInc(inc, texto) {
    const r = await avisarVarios(inc.protocolos || [], texto);
    await FB.db.doc(`incidentes/${inc.id}`).update({ status: 'resolvido', resolvidoEm: agora(), resolvidoPor: eu(), avisoFinal: texto.slice(0, 2000), atualizadoEm: agora() });
    log('inc-resolver', `Resolveu o incidente ${inc.id} e avisou ${r.n} protocolos`);
    return r;
  }

  function vIncid(el) {
    ouvir();
    const ab = incAbertos().sort((a, b) => (b.atualizadoEm || '').localeCompare(a.atualizadoEm || '')), rs = ST.inc.filter(i => i.status === 'resolvido').sort((a, b) => (b.resolvidoEm || '').localeCompare(a.resolvidoEm || '')).slice(0, 15);
    el.innerHTML = `<section class="panel"><div class="row" style="gap:10px;flex-wrap:wrap;align-items:center"><div style="flex:1;min-width:240px"><h2 style="margin:0 0 4px">Incidentes</h2><p class="hint" style="margin:0">Quando 3 ou mais empresas abrem chamado pelo mesmo motivo, a IA junta tudo aqui. Responda uma vez para todas e, ao resolver, todas recebem o aviso. A procura roda sozinha quando alguém da equipe abre o Suporte, a cada 10 minutos.</p></div>
      <button class="btn sec" id="in-busca">${SV(IC.ia, 16)} Procurar chamados iguais agora</button><button class="btn sec" id="in-novo">${SV(IC.mais, 16)} Novo incidente</button></div>${avisoRegra('inc')}</section>
      ${ab.length ? ab.map(cartaoInc).join('') : '<section class="panel"><p class="hint" style="margin:0">Nenhum incidente aberto agora.</p></section>'}
      ${rs.length ? `<section class="panel"><h2 style="margin:0 0 8px">Resolvidos recentes</h2><ul class="stc-lst">${rs.map(i => `<li><b>${E(i.motivo)}</b><span>${(i.empresas || []).length} empresas · ${(i.protocolos || []).length} chamados · resolvido em ${dt(i.resolvidoEm)} por ${E(i.resolvidoPor || '')}</span></li>`).join('')}</ul></section>` : ''}`;
    el.querySelector('#in-busca').onclick = async ev => { const b = ev.currentTarget; b.disabled = true; b.lastChild.textContent = ' Procurando…'; const r = await detectar(true).catch(e => ({ erro: e })); b.disabled = false; b.lastChild.textContent = ' Procurar chamados iguais agora'; toast(r.erro ? 'Não foi possível procurar: ' + (r.erro.code || r.erro.message) : r.novos ? `${r.novos} incidente${r.novos > 1 ? 's' : ''} novo${r.novos > 1 ? 's' : ''}.` : r.juntados ? `${r.juntados} chamado${r.juntados > 1 ? 's' : ''} juntado${r.juntados > 1 ? 's' : ''} a incidentes abertos.` : 'Nenhum grupo de 3 empresas com o mesmo problema agora.'); };
    el.querySelector('#in-novo').onclick = async () => { const mt = await nxPrompt('Motivo do incidente (o que está acontecendo):'); if (!mt || mt.trim().length < 5) return; const id = 'IN' + Date.now().toString(36).slice(-5).toUpperCase() + rid().slice(0, 2).toUpperCase();
      try { await FB.db.doc(`incidentes/${id}`).set({ motivo: mt.trim().slice(0, 140), resumo: '', protocolos: [], tids: [], empresas: [], status: 'aberto', origem: 'manual', criadoEm: agora(), criadoPor: eu(), atualizadoEm: agora(), respostas: [] }); log('inc-criar', `Incidente ${id}: ${mt.trim()}`); toast('Incidente criado. Junte os protocolos nele.'); } catch (e) { toast('Não foi possível criar: ' + (e.code || e.message), true); } };
    el.querySelectorAll('[data-inc]').forEach(b => b.onclick = () => acaoInc(b.dataset.inc, b.dataset.a, b));
    el.querySelectorAll('[data-insup]').forEach(b => b.onclick = () => supChat(b.dataset.insup));
    el.querySelectorAll('[data-inct]').forEach(b => b.onclick = () => verChamado(b.dataset.inct));
  }
  function cartaoInc(i) {
    const ps = i.protocolos || [], ult = (i.respostas || []).slice(-1)[0];
    return `<section class="panel stc-inc"><div class="stc-ch"><div><b>${SV(IC.inc, 16)} ${E(i.motivo)}</b><span>${(i.empresas || []).length} empresas · ${ps.length} chamados · aberto ${dt(i.criadoEm)} por ${E(i.criadoPor || '')}${i.origem === 'ia' ? ' (juntado pela IA)' : ''}</span></div>${i.chamadoTecId ? `<button class="btn sec sm" data-inct="${E(i.chamadoTecId)}">${SV(IC.tec, 14)} ${E(tecRef(i.chamadoTecId))}</button>` : ''}</div>
      ${i.resumo ? `<p class="hint" style="margin:6px 0 8px">${E(i.resumo)}</p>` : ''}
      <ul class="stc-lst">${ps.map(p => { const x = supDe(p); return `<li><button class="lnk" data-insup="${E(p)}">${E(x ? x.empresa : 'Protocolo')} · ${E(p)}</button><span>${x ? E((typeof SUP_ST === 'object' && SUP_ST[x.status]) || x.status) : 'fora da lista'}</span><button class="btn ghost sm" data-inc="${E(i.id)}" data-a="tirar:${E(p)}" aria-label="Tirar o protocolo ${E(p)} do incidente">${SV(IC.x, 14)}</button></li>`; }).join('') || '<li><span class="hint">Nenhum protocolo ainda.</span></li>'}</ul>
      ${ult ? `<p class="hint" style="margin:8px 0 0">Última resposta, ${dt(ult.em)} por ${E(ult.por)}: ${E(ult.t.slice(0, 160))}</p>` : ''}
      <div class="row" style="gap:6px;flex-wrap:wrap;margin-top:10px"><button class="btn sm" data-inc="${E(i.id)}" data-a="resp">${SV(IC.enviar, 14)} Responder a todas</button><button class="btn sec sm" data-inc="${E(i.id)}" data-a="resolver">${SV(IC.ok, 14)} Marcar como resolvido</button>${i.chamadoTecId ? '' : `<button class="btn sec sm" data-inc="${E(i.id)}" data-a="tec">${SV(IC.tec, 14)} Abrir chamado técnico</button>`}<button class="btn ghost sm" data-inc="${E(i.id)}" data-a="juntar">${SV(IC.mais, 14)} Juntar protocolo</button><button class="btn ghost sm" data-inc="${E(i.id)}" data-a="desc">Não é incidente</button></div></section>`;
  }
  async function acaoInc(id, a, b) {
    const i = ST.inc.find(z => z.id === id); if (!i) return;
    try {
      if (a === 'resp') {
        const t = await nxPrompt(`Resposta para as ${(i.empresas || []).length} empresas (vai no chat de cada uma):`, `Olá! Identificamos um problema que está afetando algumas empresas: ${i.motivo}. Nossa equipe já está trabalhando na correção e avisaremos aqui assim que estiver resolvido.`); if (!t || !t.trim()) return;
        b.disabled = true; const r = await responderInc(i, t.trim()); toast(`Resposta enviada a ${r.n} chamado${r.n === 1 ? '' : 's'}${r.f ? `, ${r.f} falharam` : ''}.`);
      } else if (a === 'resolver') {
        const t = await nxPrompt('Aviso final para todas as empresas afetadas:', `Boa notícia: o problema "${i.motivo}" foi resolvido. Atualize a página (Ctrl+Shift+R no computador, ou feche e abra o app no celular) e confira. Se ainda acontecer, responda aqui.`); if (!t || !t.trim()) return;
        b.disabled = true; const r = await resolverInc(i, t.trim());
        if (i.chamadoTecId) { const em = agora(); /* o chamado da Fila técnica passa para Publicado; o aviso final já foi no texto acima */
          ok(() => FB.db.doc(`tecFila/${i.chamadoTecId}`).update({ etapa: 'publicado', atualizadoEm: em, hist: firebase.firestore.FieldValue.arrayUnion({ em, por: 'Incidente resolvido', etapa: 'publicado', txt: 'Incidente de várias empresas resolvido' }) }).catch(e => self.__eng && __eng(e)));
          for (const p of i.protocolos || []) ok(() => FB.db.doc(`suporte/${p}`).update({ tec: { id: i.chamadoTecId, etapa: 'publicado', rotulo: ETAPA_NOME.publicado, em } }).catch(e => self.__eng && __eng(e))); }
        toast(`Incidente resolvido. ${r.n} empresa${r.n === 1 ? '' : 's'} avisada${r.n === 1 ? '' : 's'}.`);
      } else if (a === 'tec') {
        const T = NX(); if (!T || typeof T.novo !== 'function') return toast('A Fila técnica não está disponível nesta tela.', true);
        b.disabled = true;
        const p0 = (i.protocolos || []).find(p => diagDe(supDe(p))) || (i.protocolos || [])[0] || '', base = p0 ? await dadosChamado(p0) : {};
        const cid = await T.novo(Object.assign({}, base, { origem: 'incidente', protocolo: p0, incidenteId: i.id, titulo: 'Incidente: ' + i.motivo, descricao: i.resumo || base.descricao || '', empresas: (i.empresas || []).slice(), gravidade: 'parado', nota: 'Aberto pelo incidente de várias empresas' }));
        await FB.db.doc(`incidentes/${i.id}`).update({ chamadoTecId: cid, atualizadoEm: agora() });
        for (const p of i.protocolos || []) if (p !== p0) ok(() => FB.db.doc(`suporte/${p}`).update({ tec: { id: cid, etapa: 'novo', rotulo: 'Em análise', em: agora() } }).catch(e => self.__eng && __eng(e)));
        log('tec-abrir', `Abriu o chamado técnico ${tecRef(cid)} do incidente ${i.id}`); toast(`Chamado técnico ${tecRef(cid)} aberto na Fila técnica para o incidente.`);
      } else if (a === 'juntar') {
        const p = (await nxPrompt('Número do protocolo para juntar a este incidente:') || '').replace(/\D/g, ''); if (!p) return; const x = supDe(p); if (!x) return toast('Protocolo não encontrado na lista do suporte.', true);
        await FB.db.doc(`incidentes/${i.id}`).update({ protocolos: firebase.firestore.FieldValue.arrayUnion(p), tids: firebase.firestore.FieldValue.arrayUnion(x.tid || ''), empresas: firebase.firestore.FieldValue.arrayUnion(x.empresa || ''), atualizadoEm: agora() });
        log('inc-juntar', `Juntou o protocolo ${p} ao incidente ${i.id}`); toast('Protocolo juntado ao incidente.');
      } else if (a.startsWith('tirar:')) {
        const p = a.slice(6); await FB.db.doc(`incidentes/${i.id}`).update({ protocolos: firebase.firestore.FieldValue.arrayRemove(p), atualizadoEm: agora() }); log('inc-tirar', `Tirou o protocolo ${p} do incidente ${i.id}`);
      } else if (a === 'desc') {
        if (!(await nxConfirm('Marcar que não é um incidente? Os chamados continuam abertos, cada um no seu protocolo.'))) return;
        await FB.db.doc(`incidentes/${i.id}`).update({ status: 'descartado', descartadoEm: agora(), descartadoPor: eu(), atualizadoEm: agora() }); log('inc-descartar', `Incidente ${i.id} descartado`);
      }
    } catch (e) { if (b) b.disabled = false; toast(e.code === 'permission-denied' ? 'Sem permissão: falta colar as regras novas do Firebase.' : 'Não foi possível: ' + (e.code || e.message), true); }
  }

  /* ---------------- problemas conhecidos ---------------- */
  const SIT = [['investigando', 'Investigando'], ['correcao', 'Em correção'], ['corrigido', 'Corrigido']];
  const SIT_NOME = Object.fromEntries(SIT);
  const SISTEMAS = ['NEXUM RH', 'Portal do Colaborador', 'NEXUM PAY', 'Recrutamento'];
  const pcAtivos = () => ST.pc.filter(p => p.situacao !== 'corrigido' && p.situacao !== 'arquivado');
  function pcCombina(x) {
    const txt = textoCliente(x).join(' \n ') + ' ' + ((diagDe(x) || {}).diag || {}).passos;
    if (txt.trim().length < 6) return [];
    const n = norm(txt);
    return pcAtivos().map(p => {
      let s = 0; (p.palavras || []).forEach(w => { const k = norm(w).trim(); if (k.length >= 3 && n.includes(k)) s += 2; });
      s += parecido(p.sintoma, txt) >= 0.5 ? 2 : parecido(p.sintoma, txt) >= 0.34 ? 1 : 0;
      if ((p.afetados || []).some(a => a.prot === x.protocolo)) s += 10;
      return { p, s };
    }).filter(r => r.s >= 2).sort((a, b) => b.s - a.s).slice(0, 2);
  }
  function vPconh(el) {
    ouvir();
    const l = ST.pc.filter(p => p.situacao !== 'arquivado').sort((a, b) => (a.situacao === 'corrigido') - (b.situacao === 'corrigido') || (b.atualizadoEm || '').localeCompare(a.atualizadoEm || ''));
    el.innerHTML = `<section class="panel"><div class="row" style="gap:10px;flex-wrap:wrap;align-items:center"><div style="flex:1;min-width:240px"><h2 style="margin:0 0 4px">Problemas conhecidos</h2><p class="hint" style="margin:0">O sintoma, o jeito de contornar enquanto não há correção e a situação do conserto. No chat do suporte, quando o cliente descreve algo parecido, aparece o contorno na hora. Quem foi ligado ao problema recebe o aviso quando ele é marcado como corrigido.</p></div>
      <button class="btn" id="pc-novo">${SV(IC.mais, 16)} Novo problema conhecido</button></div>${avisoRegra('pc')}</section>
      ${l.length ? l.map(p => `<section class="panel stc-pcx"><div class="stc-ch"><div><b>${E(p.sintoma)}</b><span>${E((p.sistemas || []).join(', ') || 'Todos os sistemas')} · ${(p.afetados || []).length} cliente${(p.afetados || []).length === 1 ? '' : 's'} ligado${(p.afetados || []).length === 1 ? '' : 's'} · atualizado ${dt(p.atualizadoEm)}</span></div><span class="stc-sit stc-sit-${E(p.situacao)}">${E(SIT_NOME[p.situacao] || p.situacao)}</span></div>
        ${p.contorno ? `<p style="margin:8px 0 0"><b>Contorno:</b> ${E(p.contorno)}</p>` : '<p class="hint" style="margin:8px 0 0">Sem contorno cadastrado.</p>'}
        ${(p.palavras || []).length ? `<p class="hint" style="margin:6px 0 0">Palavras que o cliente costuma usar: ${E(p.palavras.join(', '))}</p>` : ''}
        <div class="row" style="gap:6px;flex-wrap:wrap;margin-top:10px">${p.situacao !== 'corrigido' ? `<button class="btn sm" data-pc="${E(p.id)}" data-a="corrigido">${SV(IC.ok, 14)} Marcar como corrigido e avisar</button>` : ''}<button class="btn sec sm" data-pc="${E(p.id)}" data-a="editar">${SV(IC.lapis, 14)} Editar</button>${p.situacao === 'corrigido' ? `<button class="btn ghost sm" data-pc="${E(p.id)}" data-a="arquivar">Arquivar</button>` : ''}</div>
        ${(p.afetados || []).length ? `<details style="margin-top:8px"><summary class="hint">Clientes ligados</summary><ul class="stc-lst">${p.afetados.map(a => `<li><button class="lnk" data-pcsup="${E(a.prot)}">${E(a.empresa || '')} · ${E(a.prot)}</button><span>${dt(a.em)}${a.avisadoEm ? ' · avisado ' + dt(a.avisadoEm) : ''}</span></li>`).join('')}</ul></details>` : ''}</section>`).join('') : '<section class="panel"><p class="hint" style="margin:0">Nenhum problema conhecido cadastrado.</p></section>'}`;
    el.querySelector('#pc-novo').onclick = () => formPc(null);
    el.querySelectorAll('[data-pc]').forEach(b => b.onclick = () => acaoPc(b.dataset.pc, b.dataset.a, b));
    el.querySelectorAll('[data-pcsup]').forEach(b => b.onclick = () => supChat(b.dataset.pcsup));
  }
  function formPc(p, deProt) {
    const x = deProt ? supDe(deProt) : null, base = p || { sintoma: x ? (textoCliente(x)[0] || '').slice(0, 140) : '', contorno: '', palavras: [], situacao: 'investigando', sistemas: x ? [((diagDe(x) || {}).diag || {}).sistema || fmtSis(x)] : [] };
    modal(p ? 'Editar problema conhecido' : 'Novo problema conhecido', `
      <div class="fld"><label for="pc-si">Sintoma (como o cliente percebe)</label><input class="inp" id="pc-si" maxlength="160" value="${E(base.sintoma)}" placeholder="Ex.: o holerite não abre no celular"></div>
      <div class="fld"><label for="pc-co">Contorno enquanto não há correção</label><textarea class="inp" id="pc-co" rows="3" placeholder="Ex.: abrir pelo computador ou baixar o PDF em Documentos.">${E(base.contorno)}</textarea></div>
      <div class="fld"><label for="pc-pa">Palavras que o cliente costuma usar (separadas por vírgula)</label><input class="inp" id="pc-pa" value="${E((base.palavras || []).join(', '))}" placeholder="holerite, não abre, tela branca"></div>
      <div class="fld"><label for="pc-st">Situação do conserto</label><select class="inp" id="pc-st">${SIT.map(s => `<option value="${s[0]}" ${s[0] === base.situacao ? 'selected' : ''}>${s[1]}</option>`).join('')}</select></div>
      <fieldset class="fld" style="border:0;padding:0;margin:0"><legend style="font-weight:600;font-size:13.5px;margin-bottom:4px">Sistemas</legend><div class="row" style="gap:12px;flex-wrap:wrap">${SISTEMAS.map(s => `<label style="display:flex;gap:6px;align-items:center;font-weight:400"><input type="checkbox" value="${E(s)}" ${(base.sistemas || []).includes(s) ? 'checked' : ''}> ${E(s)}</label>`).join('')}</div></fieldset>
      ${x ? `<p class="hint">O protocolo ${E(deProt)} (${E(x.empresa || '')}) fica ligado a este problema e recebe o aviso quando ele for corrigido.</p>` : ''}`,
      { size: 'lg', foot: `<button class="btn sec" data-close>Cancelar</button><button class="btn" id="pc-ok">Salvar</button>`, onMount: m => {
        m.querySelector('#pc-ok').onclick = async ev => {
          const si = m.querySelector('#pc-si').value.trim(); if (si.length < 5) return toast('Descreva o sintoma.', true);
          const b = ev.currentTarget; b.disabled = true; const em = agora();
          const d = { sintoma: si.slice(0, 160), contorno: m.querySelector('#pc-co').value.trim().slice(0, 1500), palavras: m.querySelector('#pc-pa').value.split(',').map(s => s.trim()).filter(Boolean).slice(0, 20), situacao: m.querySelector('#pc-st').value, sistemas: [...m.querySelectorAll('fieldset input:checked')].map(i => i.value), atualizadoEm: em, atualizadoPor: eu() };
          try {
            const id = p ? p.id : 'PC' + Date.now().toString(36).toUpperCase();
            if (p) await FB.db.doc(`problemasConhecidos/${id}`).update(d);
            else await FB.db.doc(`problemasConhecidos/${id}`).set(Object.assign(d, { criadoEm: em, criadoPor: eu(), afetados: x ? [{ prot: deProt, tid: x.tid || '', empresa: x.empresa || '', em }] : [] }));
            log('pc-salvar', `${p ? 'Editou' : 'Cadastrou'} o problema conhecido: ${d.sintoma}`);
            closeModal(true); toast('Problema conhecido salvo.');
            if (p && p.situacao !== 'corrigido' && d.situacao === 'corrigido') await acaoPc(id, 'corrigido', null, true);
            if (deProt) voltarChat(deProt);
          } catch (e) { b.disabled = false; toast(e.code === 'permission-denied' ? 'Sem permissão: falta colar as regras novas do Firebase.' : 'Não foi possível salvar: ' + (e.code || e.message), true); }
        };
      } });
  }
  async function acaoPc(id, a, b, jaMudou) {
    const p = ST.pc.find(z => z.id === id) || (await FB.db.doc(`problemasConhecidos/${id}`).get().then(s => s.exists ? Object.assign({ id }, s.data()) : null).catch(() => null)); if (!p) return;
    try {
      if (a === 'editar') return formPc(p);
      if (a === 'arquivar') { await FB.db.doc(`problemasConhecidos/${id}`).update({ situacao: 'arquivado', atualizadoEm: agora(), atualizadoPor: eu() }); return; }
      if (a === 'corrigido') {
        const pend = (p.afetados || []).filter(x => !x.avisadoEm);
        const t = await nxPrompt(`Aviso para ${pend.length} cliente${pend.length === 1 ? '' : 's'} ligado${pend.length === 1 ? '' : 's'} a este problema (vai no chat de cada um):`, `Boa notícia: o problema "${p.sintoma}" que você relatou foi corrigido. Atualize a página (Ctrl+Shift+R no computador, ou feche e abra o app no celular) e confira. Se ainda acontecer, responda aqui.`);
        if (t == null) return; if (b) b.disabled = true;
        const r = t.trim() ? await avisarVarios(pend.map(x => x.prot), t.trim()) : { n: 0, f: 0 }, em = agora();
        const afet = (p.afetados || []).map(x => !x.avisadoEm && t.trim() ? Object.assign({}, x, { avisadoEm: em }) : x);
        await FB.db.doc(`problemasConhecidos/${id}`).update(Object.assign({ afetados: afet, atualizadoEm: em, atualizadoPor: eu() }, jaMudou ? {} : { situacao: 'corrigido', corrigidoEm: em }));
        log('pc-corrigido', `Problema conhecido corrigido: ${p.sintoma} (${r.n} avisados)`);
        toast(`Marcado como corrigido. ${r.n} cliente${r.n === 1 ? '' : 's'} avisado${r.n === 1 ? '' : 's'}${r.f ? `, ${r.f} falharam` : ''}.`);
      }
    } catch (e) { if (b) b.disabled = false; toast('Não foi possível: ' + (e.code || e.message), true); }
  }
  async function ligarPc(pid, prot) {
    const x = supDe(prot); if (!x) return;
    const p = ST.pc.find(z => z.id === pid); if (!p || (p.afetados || []).some(a => a.prot === prot)) return;
    await FB.db.doc(`problemasConhecidos/${pid}`).update({ afetados: firebase.firestore.FieldValue.arrayUnion({ prot, tid: x.tid || '', empresa: x.empresa || '', em: agora() }), atualizadoEm: agora() });
    log('pc-ligar', `Ligou o protocolo ${prot} ao problema conhecido: ${p.sintoma}`);
  }

  /* ---------------- dentro do chat do suporte ---------------- */
  function caixaChat(prot) {
    const m = D.querySelector('#modal-root .modal'), c = m && m.querySelector('#sc-c'); if (!c) return;
    const x = supDe(prot); if (!x) return;
    /* detalhes técnicos embaixo da mensagem com o print */
    const bubs = c.querySelectorAll(':scope > div > div');
    (x.msgs || []).forEach((mm, i) => {
      const bb = bubs[i]; if (!bb || !mm.diag || bb.querySelector('.stc-dg')) return;
      bb.insertAdjacentHTML('beforeend', `<details class="stc-dg stc-dgm"><summary>${SV(IC.tela, 14)} Detalhes técnicos</summary>${blocoDiag(mm.diag, prot, null)}</details>${x.tec ? '' : `<button type="button" class="btn sm stc-abre" data-stc-abre="${E(prot)}">${SV(IC.tec, 14)} Abrir chamado técnico</button>`}`);
    });
    c.querySelectorAll('[data-stc-abre]').forEach(b => b.onclick = () => abrirChamado(b.dataset.stcAbre));
    /* faixa de cima: chamado técnico, incidente e problemas conhecidos */
    const lugar = m.querySelector('.svx-info') || c.parentNode;
    let bx = m.querySelector('#stc-box'); if (!bx) { bx = D.createElement('div'); bx.id = 'stc-box'; if (lugar === c.parentNode) c.parentNode.insertBefore(bx, c); else lugar.appendChild(bx); }
    const tec = x.tec && x.tec.id ? Object.assign({ id: x.tec.id, etapa: x.tec.etapa }, tecs().find(t => t.id === x.tec.id) || {}) : null;
    const inc = incDoProt(prot), pcs = pcCombina(x);
    const resp = (x.msgs || []).filter(mm => mm.tecResp).slice(-1)[0];
    let h = '';
    if (tec) h += `<div class="stc-fx stc-fx-tec">${SV(IC.tec, 16)}<span><b>Chamado técnico ${E(tecRef(tec.id))}: ${E(ETAPA_NOME[tec.etapa] || tec.etapa)}</b>${resp ? ` · cliente respondeu: ${resp.tecResp === 'ok' ? 'resolveu' : 'ainda acontece'}` : ''}</span><button class="btn sec sm" data-stc-ver="${E(tec.id)}">Ver na fila técnica</button></div>`;
    if (inc) { const r = (inc.respostas || []).slice(-1)[0], recebeu = r && (r.para || []).includes(prot);
      h += `<div class="stc-fx stc-fx-inc">${SV(IC.inc, 16)}<span><b>Faz parte do incidente: ${E(inc.motivo)}</b> · ${(inc.empresas || []).length} empresas</span>${r && !recebeu ? `<button class="btn sec sm" data-stc-incr="${E(inc.id)}">Mandar a resposta do incidente</button>` : ''}<button class="btn ghost sm" data-stc-inc="1">Ver incidentes</button></div>`; }
    pcs.forEach(({ p }) => { const ligado = (p.afetados || []).some(a => a.prot === prot);
      h += `<div class="stc-fx stc-fx-pc">${SV(IC.pc, 16)}<span><b>${ligado ? 'Ligado ao problema conhecido' : 'Pode ser um problema conhecido'}: ${E(p.sintoma)}</b> (${E(SIT_NOME[p.situacao] || p.situacao)})${p.contorno ? `<br>Contorno: ${E(p.contorno)}` : ''}</span>${p.contorno ? `<button class="btn sec sm" data-stc-cont="${E(p.id)}">Usar o contorno</button>` : ''}${ligado ? '' : `<button class="btn sec sm" data-stc-liga="${E(p.id)}">É este</button>`}</div>`; });
    if (!tec || !pcs.length) h += `<div class="stc-ac">${tec ? '' : `<button class="btn ghost sm" data-stc-abre="${E(prot)}">${SV(IC.tec, 14)} Abrir chamado técnico</button>`}${pcs.length ? '' : `<button class="btn ghost sm" data-stc-npc="${E(prot)}">${SV(IC.pc, 14)} Registrar como problema conhecido</button>`}</div>`;
    if (bx.dataset.h !== h) { bx.innerHTML = h; bx.dataset.h = h; }
    bx.querySelectorAll('[data-stc-abre]').forEach(b => b.onclick = () => abrirChamado(b.dataset.stcAbre));
    bx.querySelectorAll('[data-stc-ver]').forEach(b => b.onclick = () => verChamado(b.dataset.stcVer));
    bx.querySelectorAll('[data-stc-inc]').forEach(b => b.onclick = () => { closeModal(true); setTimeout(() => { closeModal(true); go('incid'); }, 80); });
    bx.querySelectorAll('[data-stc-incr]').forEach(b => b.onclick = async () => { const i = ST.inc.find(z => z.id === b.dataset.stcIncr), r = i && (i.respostas || []).slice(-1)[0]; if (!r) return; b.disabled = true;
      try { await msgCliente(prot, r.t); await FB.db.doc(`incidentes/${i.id}`).update({ respostas: firebase.firestore.FieldValue.arrayUnion({ t: r.t, em: agora(), por: eu(), para: [prot] }) }); toast('Resposta do incidente enviada.'); } catch (e) { b.disabled = false; toast('Não foi possível: ' + (e.code || e.message), true); } });
    bx.querySelectorAll('[data-stc-cont]').forEach(b => b.onclick = () => { const p = ST.pc.find(z => z.id === b.dataset.stcCont), t = m.querySelector('#sc-t'); if (!p || !t) return; const nome = String(x.nome || '').split(' ')[0];
      t.value = (t.value.trim() ? t.value.trim() + '\n' : '') + `${nome ? nome + ', e' : 'E'}sse é um problema que já conhecemos e estamos corrigindo. Enquanto isso, dá para contornar assim: ${p.contorno}\nAvisamos aqui quando a correção sair.`; t.focus(); ligarPc(p.id, prot).catch(e => self.__eng && __eng(e)); });
    bx.querySelectorAll('[data-stc-liga]').forEach(b => b.onclick = async () => { b.disabled = true; try { await ligarPc(b.dataset.stcLiga, prot); toast('Cliente ligado ao problema: ele recebe o aviso quando for corrigido.'); } catch (e) { b.disabled = false; toast(e.code === 'permission-denied' ? 'Sem permissão: falta colar as regras novas do Firebase.' : 'Não foi possível: ' + (e.code || e.message), true); } });
    bx.querySelectorAll('[data-stc-npc]').forEach(b => b.onclick = () => formPc(null, b.dataset.stcNpc));
  }
  const _sc = supChat;
  supChat = function (prot) {
    const r = _sc.apply(this, arguments);
    ok(() => {
      ouvir(); ST.chatProt = prot; caixaChat(prot);
      const m = D.querySelector('#modal-root .modal'); if (!m) return;
      let pend = false; const mo = new MutationObserver(() => { if (!m.isConnected) { ST.chatProt = null; return mo.disconnect(); } if (pend) return; pend = true; requestAnimationFrame(() => { pend = false; ok(() => caixaChat(prot)); }); });
      mo.observe(m.querySelector('#sc-c') || m, { childList: true });
    });
    return r;
  };

  /* ---------------- lista do Suporte: aviso dos incidentes e procura automática ---------------- */
  if (typeof vSup === 'function') {
    const _vs = vSup;
    vSup = function (el) {
      const r = _vs.apply(this, arguments);
      ok(() => {
        ouvir(); const ab = incAbertos();
        if (ab.length && el && !el.querySelector('#stc-incb')) el.insertAdjacentHTML('afterbegin', `<section class="panel stc-incb" id="stc-incb">${SV(IC.inc, 18)}<span><b>${ab.length} incidente${ab.length > 1 ? 's' : ''} aberto${ab.length > 1 ? 's' : ''}</b>: ${E(ab.slice(0, 2).map(i => i.motivo).join(' · '))}</span><button class="btn sm" id="stc-incv">Ver incidentes</button></section>`);
        const b = el && el.querySelector('#stc-incv'); if (b) b.onclick = () => go('incid');
        setTimeout(() => detectar(false).catch(e => self.__eng && __eng(e)), 2500);
      });
      return r;
    };
  }

  /* ---------------- menu ---------------- */
  if (typeof ICO === 'object') { ICO.incid = IC.inc; ICO.pconh = IC.pc; }
  [['incid', 'Incidentes'], ['pconh', 'Problemas conhecidos']].forEach(([k, t], n) => { if (!NAV.some(x => x[0] === k)) { let i = NAV.findIndex(x => x[0] === (n ? 'incid' : 'resolver')); if (i < 0) i = NAV.findIndex(x => x[0] === 'sup'); NAV.splice(i < 0 ? NAV.length : i + 1, 0, [k, t]); } });
  if (typeof PAPEL_NX === 'object') Object.values(PAPEL_NX).forEach(p => { const l = p && p[1]; if (Array.isArray(l) && l.includes('sup')) ['incid', 'pconh'].forEach(v => { if (!l.includes(v)) l.push(v); }); });
  if (typeof MENU_GRUPOS !== 'undefined') { const g = MENU_GRUPOS.find(x => x[0] === 'ATENDIMENTO'); if (g) ['incid', 'pconh'].forEach((v, n) => { if (!g[1].includes(v)) { let k = g[1].indexOf(n ? 'incid' : 'resolver'); if (k < 0) k = g[1].indexOf('sup'); g[1].splice(k < 0 ? g[1].length : k + 1, 0, v); } }); }
  { const _go = go; go = function (v, ms) {
    if (v !== 'incid' && v !== 'pconh') return _go.apply(this, arguments);
    A.view = v; D.querySelectorAll('.side .nav button[data-v]').forEach(b => b.classList.toggle('on', b.dataset.v === v));
    const sd = D.getElementById('side'); if (sd) sd.classList.remove('open'); const tv = D.getElementById('t-view'); if (tv) tv.textContent = v === 'incid' ? 'Incidentes' : 'Problemas conhecidos';
    const el = D.getElementById('view'); if (!el) return; const c = D.querySelector('.content'), sc = c ? c.scrollTop : 0; el.innerHTML = '';
    ok(() => (v === 'incid' ? vIncid : vPconh)(el)); if (c) c.scrollTop = ms ? sc : 0;
  }; }
  setTimeout(() => ok(() => { if (typeof A !== 'undefined' && A.user && D.getElementById('view') && !D.querySelector('.side .nav button[data-v="incid"]') && (typeof podeVer !== 'function' || podeVer('incid')) && typeof renderApp === 'function') renderApp(); }), 0);

  const css = D.createElement('style'); css.id = 'stc-css';
  css.textContent = `
.stc-av{display:flex;gap:8px;align-items:flex-start;margin-top:10px;padding:9px 12px;border-radius:10px;background:color-mix(in srgb,#D97706 10%,var(--card,#fff));border:1px solid color-mix(in srgb,#D97706 35%,var(--line,#ddd));font-size:13px}
.stc-av svg{color:#B45309;flex:none;margin-top:1px}
#stc-box{display:flex;flex-direction:column;gap:6px}#stc-box:empty{display:none}
.stc-fx{display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:8px 10px;border-radius:10px;font-size:13px;line-height:1.45;border:1px solid var(--line,#E2E8F0);background:var(--card,#fff)}
.stc-fx>span{flex:1;min-width:200px}.stc-fx>svg{flex:none}
.stc-fx-tec{background:color-mix(in srgb,#1F5FE8 8%,var(--card,#fff));border-color:color-mix(in srgb,#1F5FE8 30%,var(--line,#ddd))}.stc-fx-tec>svg{color:#1F5FE8}
.stc-fx-inc{background:color-mix(in srgb,#DC2626 7%,var(--card,#fff));border-color:color-mix(in srgb,#DC2626 30%,var(--line,#ddd))}.stc-fx-inc>svg{color:#DC2626}
.stc-fx-pc{background:color-mix(in srgb,#D97706 8%,var(--card,#fff));border-color:color-mix(in srgb,#D97706 30%,var(--line,#ddd))}.stc-fx-pc>svg{color:#B45309}
.stc-ac{display:flex;gap:6px;flex-wrap:wrap}
.stc-dg{font-size:12.5px;line-height:1.5;color:var(--txt,#0F172A)}.stc-dgm{margin-top:6px;background:rgba(255,255,255,.85);border:1px solid rgba(0,0,0,.1);border-radius:8px;padding:6px 9px;white-space:normal}
.stc-dgm summary{cursor:pointer;font-weight:600;color:#1F5FE8;display:flex;align-items:center;gap:5px}
.stc-dg ul{list-style:none;margin:6px 0 0;padding:0}.stc-dg ul>li{display:grid;grid-template-columns:96px 1fr;gap:6px;padding:2px 0;border-top:1px dashed rgba(0,0,0,.08)}.stc-dg ul>li>span{color:var(--mut,#64748B)}
.stc-dg ol{margin:0;padding-left:16px}.stc-dg small{color:var(--mut,#64748B)}
.stc-dgt{font-weight:700;display:flex;align-items:center;gap:6px;color:#0B1E4A}
div.stc-dg{border:1px solid var(--line,#E2E8F0);border-radius:10px;padding:10px 12px;margin:10px 0;background:var(--soft,#F8FAFC)}
.stc-pr img{max-width:260px;max-height:170px;border-radius:8px;display:block;margin-top:6px}
.stc-abre{margin-top:6px}
.stc-ch{display:flex;gap:10px;align-items:flex-start;justify-content:space-between;flex-wrap:wrap}.stc-ch b{display:flex;align-items:center;gap:6px;font-size:15px}.stc-ch span{display:block;color:var(--mut,#64748B);font-size:12.5px;margin-top:2px}
.stc-inc{border-left:4px solid #DC2626}.stc-pcx{border-left:4px solid #D97706}
.stc-lst{list-style:none;margin:6px 0 0;padding:0}.stc-lst li{display:flex;gap:8px;align-items:center;flex-wrap:wrap;padding:6px 0;border-top:1px solid var(--line,#E2E8F0);font-size:13px}.stc-lst li>span{color:var(--mut,#64748B);flex:1}
.stc-lst .lnk{background:none;border:0;padding:0;color:#1F5FE8;font:inherit;cursor:pointer;text-decoration:underline}
.stc-g,.stc-sit{font-size:12px;font-weight:700;padding:4px 10px;border-radius:99px;background:var(--soft,#F1F5F9);white-space:nowrap}
.stc-g-parado{background:#FDECEC;color:#B91C1C}.stc-g-quebrada{background:#FFF3E0;color:#B45309}.stc-g-visual{background:#EEF2FF;color:#4338CA}.stc-g-duvida{background:#F1F5F9;color:#334155}
.stc-sit-investigando{background:#FFF3E0;color:#B45309}.stc-sit-correcao{background:#EEF2FF;color:#1D4ED8}.stc-sit-corrigido{background:#E8F7EE;color:#15803D}
.stc-kv{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:8px;margin:12px 0}.stc-kv>div{border:1px solid var(--line,#E2E8F0);border-radius:10px;padding:8px 10px}.stc-kv span{display:block;font-size:12px;color:var(--mut,#64748B)}.stc-at{color:#B91C1C}
.stc-h4{margin:14px 0 6px;font-size:13px;text-transform:uppercase;letter-spacing:.04em;color:var(--mut,#64748B)}
.stc-pre{white-space:pre-wrap;font:inherit;font-size:13.5px;margin:0;background:var(--soft,#F8FAFC);border-radius:8px;padding:8px 10px}
.stc-hist{margin:0;padding-left:18px;font-size:13px;line-height:1.6}
.stc-incb{display:flex;gap:10px;align-items:center;flex-wrap:wrap;border-color:color-mix(in srgb,#DC2626 35%,var(--line,#ddd))!important;background:color-mix(in srgb,#DC2626 6%,var(--card,#fff))!important}.stc-incb>svg{color:#DC2626}.stc-incb>span{flex:1;min-width:220px}`;
  D.head.appendChild(css);
})();
