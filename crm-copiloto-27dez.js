/* =====================================================================
   CRM: notas internas, IA que aprende e copiloto (27/12/2026, pedido dela)
   1. Notas internas: no lugar do quadro "Próxima ação" (que saiu), a
      conversa mostra as notas internas dela, quando houver.
   2. O CRM aprende: cada resposta que a equipe manda para uma pergunta do
      cliente fica guardada (coleção crmAprendizado), sem dados pessoais:
      nome, CPF, CNPJ, e-mail, telefone, links de fora e códigos PIX são
      trocados ou tirados, e conversas sobre saúde, processos, senhas e
      assuntos parecidos não são guardadas.
      - Quando o cliente pergunta algo parecido, aparece "Resposta que a
        equipe já deu", para usar, ajustar com a IA ou ignorar.
      - O "Sugerir com IA" ficou mais completo: lê a conversa inteira, as
        notas internas, a situação da empresa (plano, teste, vencimento,
        fidelidade, cobrança), a base de conhecimento e as respostas
        aprendidas parecidas.
   3. Copiloto (botão Copiloto no campo de mensagem ou Alt + C): painel ao
      lado da conversa com 3 respostas prontas, o que o cliente quer,
      próximo passo, melhorar o texto digitado, resumo e perguntas livres.
      A aba Aprendizado mostra o que o CRM aprendeu (a proprietária apaga
      e liga ou desliga em plataforma/crm.aprender).
   Gravar o aprendizado precisa da regra crmAprendizado (COLAR-TUDO v17,
   item 2). Sem ela, o resto funciona e o aprendizado não grava.
   Voltar: tirar a linha <script> deste arquivo do crm.html.
   ===================================================================== */
(function () {
  'use strict';
  if (typeof desenharPerfil !== 'function' || typeof C === 'undefined' || window.__crmCop27) return;
  window.__crmCop27 = true;
  const W = window, D = document;
  const eng = e => { try { self.__eng && __eng(e); } catch (x) { } };
  const q = (s, r) => (r || D).querySelector(s), qa = (s, r) => [...(r || D).querySelectorAll(s)];
  const ehDono = () => { try { return dono(); } catch (e) { return false; } };
  const tx = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const SV = (p, n) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"${n ? ` style="width:${n}px;height:${n}px"` : ''}>${p}</svg>`;
  const IC = {
    cop: '<path d="M12 3l1.8 4.2L18 9l-4.2 1.8L12 15l-1.8-4.2L6 9l4.2-1.8z"/><path d="M19 14l.9 2.1L22 17l-2.1.9L19 20l-.9-2.1L16 17l2.1-.9zM5 15l.6 1.4L7 17l-1.4.6L5 19l-.6-1.4L3 17l1.4-.6z"/>',
    nota: '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M8 13h8M8 17h5"/>',
    livro: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/><path d="M9 7h7M9 11h5"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>', env: '<path d="M22 2 11 13M22 2l-7 20-4-9-9-4z"/>', cp: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/>',
    usar: '<path d="M5 12h14M13 6l6 6-6 6"/>', lixo: '<path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/>', mais: '<path d="M12 5v14M5 12h14"/>', ok: '<path d="M20 6 9 17l-5-5"/>'
  };
  const IA_OK = () => !!(C.iaKey) && typeof groq === 'function';

  /* =================== utilidades da conversa =================== */
  const cliDe = (i, m) => i.canal === 'sistema' ? m.de === 'rh' : m.de === 'cliente';
  const equipeDe = (i, m) => i.canal === 'sistema' ? m.de === 'dono' : m.de === 'equipe';
  function fonte(i) {
    if (!i) return [];
    if (i.canal === 'wa') return C.sel === i.key ? (C.msgs || []) : [];
    if (i.canal === 'sistema') return (i.raw && i.raw.msgs) || [];
    return ((i.raw && i.raw.conversa) || []).map(x => typeof x === 'string' ? { de: 'cliente', t: x } : { de: ['equipe', 'sistema'].includes(x.de) ? x.de : x.de === 'bot' || x.role === 'assistant' || x.r === 'b' ? 'bot' : 'cliente', t: x.t || x.content || '', em: x.em });
  }
  const textoMsg = m => String((m && (m.transcricao || m.t)) || '').trim();
  /* perguntas do cliente que ainda não tiveram resposta da equipe (as últimas, seguidas) */
  function perguntaAberta(i) {
    const l = fonte(i).filter(m => m && m.de !== 'nota' && m.de !== 'sistema' && textoMsg(m)); const out = [];
    for (let k = l.length - 1; k >= 0; k--) { const m = l[k]; if (cliDe(i, m)) out.unshift(textoMsg(m)); else if (equipeDe(i, m)) break; else if (out.length) break; }
    return out.slice(-3).join('\n').slice(0, 800);
  }
  function conversaTxt(i, n) {
    return fonte(i).filter(m => m && textoMsg(m) && m.de !== 'sistema').slice(-(n || 24)).map(m => `${cliDe(i, m) ? 'Cliente' : m.de === 'bot' ? 'Assistente virtual' : m.de === 'nota' ? 'Nota interna' : 'Equipe NEXUM'}: ${textoMsg(m).slice(0, 700)}`).join('\n');
  }
  const notasDe = i => ((i && i.raw && i.raw.notasCrm) || []).filter(n => n && n.t).slice().sort((a, b) => String(b.em || '').localeCompare(String(a.em || '')));
  const NOMES_PL = { essencial: 'Ponto Essencial', profissional: 'Profissional', empresa: 'Empresarial' };
  function situacaoEmpresa(i) {
    const t = (() => { try { return tenantDe(i); } catch (e) { return null; } })(); if (!t) return '';
    const hoje = new Date().toISOString().slice(0, 10), fid = t.fidelidade && !t.fidelidade.encerradaEm;
    const st = t.bloqueado ? 'bloqueada' : t.suspenso ? 'só para consulta' : t.trial ? `em teste grátis até ${fd(t.expira)}` : t.expira && t.expira < hoje ? `licença vencida em ${fd(t.expira)}` : `ativa até ${fd(t.expira)}`;
    return [`Empresa: ${t.nome}`, `Plano: ${NOMES_PL[t.plano] || t.plano || 'sem plano'}${t.recrutamento ? ' + Recrutamento' : ''}`, `Situação: ${st}`, t.mensalidade != null ? `Mensalidade: ${brl(t.mensalidade)}` : '', fid ? 'No Plano Fidelidade' : '', t.cobrancaAberta ? `Cobrança em aberto de ${brl(t.cobrancaAberta.valor)} com vencimento ${fd(t.cobrancaAberta.vencimento)}` : ''].filter(Boolean).join('\n');
  }

  /* =================== 1. notas internas no lugar da próxima ação =================== */
  const NT = { aberto: {} };
  function quadroNotas() {
    const el = q('#pf'), i = typeof atual === 'function' ? atual() : null; if (!el || !i) return;
    const velho = q('#pf-nt', el); if (velho) velho.remove();
    const ns = notasDe(i); if (!ns.length) return;
    const todas = !!NT.aberto[i.key], vis = todas ? ns : ns.slice(0, 3);
    const s = D.createElement('div'); s.className = 'pf-sec nt27'; s.id = 'pf-nt';
    s.innerHTML = `<h4>Notas internas <span class="nt27-n">${ns.length}</span></h4>
      ${vis.map(n => `<div class="nt27-i"><p>${tx(String(n.t).slice(0, 600))}</p><small>${tx(n.por || 'Equipe')}${n.em ? ' · ' + tx(new Date(n.em).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })) : ''}</small></div>`).join('')}
      <div class="nt27-a">${ns.length > 3 ? `<button type="button" class="btn ghost sm" id="nt27-v">${todas ? 'Ver menos' : `Ver todas (${ns.length})`}</button>` : ''}<button type="button" class="btn sec sm" id="nt27-n">${SV(IC.mais)}Nova nota</button></div>
      <p class="hint" style="margin:6px 0 0">Só a equipe vê.</p>`;
    const top = el.querySelector('.pf-top'); if (top) top.after(s); else el.prepend(s);
    const v = q('#nt27-v', s); if (v) v.onclick = () => { NT.aberto[i.key] = !todas; quadroNotas(); };
    q('#nt27-n', s).onclick = () => { try { C.nota = true; desenharComposer(); const t = q('#cp-t'); if (t) t.focus(); } catch (e) { eng(e); } };
  }
  { const _p = desenharPerfil; desenharPerfil = function () { const r = _p.apply(this, arguments); try { quadroNotas(); } catch (e) { eng(e); } return r; }; }
  /* nota salva: o quadro aparece na hora */
  if (typeof salvarNota === 'function') { const _s = salvarNota; salvarNota = async function (i, t) { const r = await _s.apply(this, arguments); try { if (i && i.raw && i.canal !== 'wa') { const n = { t: String(t).slice(0, 1000), em: new Date().toISOString(), por: C.nome }; if (!(i.raw.notasCrm || []).some(x => x.t === n.t)) i.raw.notasCrm = [...(i.raw.notasCrm || []), n]; } quadroNotas(); } catch (e) { eng(e); } return r; }; }

  /* =================== 2. o CRM aprende as respostas =================== */
  const SENS = /\b(atestado|cid\s?-?\d|doen[çc]a|laudo|gr[aá]vid|gesta[çc][aã]o|hiv|c[aâ]ncer|depress|ansiedade|psiqui|psic[oó]log|rem[eé]dio|medica[çc]|exame m[eé]dico|cirurgi|interna[çc]|acidente de trabalho|faleceu|falecimento|[oó]bito|processo trabalhista|reclama[çc][aã]o trabalhista|advogad|justi[çc]a do trabalho|pol[ií]cia|boletim de ocorr|ass[eé]dio|senha\s*[:=]|password|cart[aã]o de cr[eé]dito\s*\d|religi|sindicato|partido)/i;
  const HUMANO_SO = /\[ATENDENTE\]/;
  function limpar(t, i) {
    let s = String(t || '');
    s = s.replace(/00020101\S{20,}/g, '[código PIX]').replace(/\b[\w.+-]+@[\w-]+\.[\w.-]+\b/g, '[e-mail]');
    s = s.replace(/https?:\/\/\S+/gi, u => /^https?:\/\/([a-z0-9-]+\.)*nexumdp\.com\.br(\/|$)/i.test(u) && !/[?&#](t|token|p|k|code|codigo)=/i.test(u) ? u : '[link]');
    s = s.replace(/\b\d{2}\.?\d{3}\.?\d{3}\/?\d{4}-?\d{2}\b/g, '[CNPJ]').replace(/\b\d{3}\.?\d{3}\.?\d{3}-?\d{2}\b/g, '[CPF]');
    s = s.replace(/(\+?55\s?)?\(?\b\d{2}\)?\s?9?\d{4}[-\s]?\d{4}\b/g, '[telefone]').replace(/\b\d{6,}\b/g, '[número]');
    const nomes = []; try { const tt = tenantDe(i); if (tt) nomes.push([tt.nome, '{empresa}'], [tt.responsavel, '{nome}']); } catch (e) { }
    if (i) { nomes.push([i.empresa, '{empresa}'], [i.nome, '{nome}']); const pn = String(i.nome || '').trim().split(/\s+/)[0]; if (pn && pn.length >= 3) nomes.push([pn, '{nome}']); }
    const at = String(C.nome || '').trim(); if (at) { nomes.push([at, '{atendente}']); const pa = at.split(/\s+/)[0]; if (pa.length >= 3) nomes.push([pa, '{atendente}']); }
    nomes.filter(([n]) => n && String(n).trim().length >= 3).sort((a, b) => String(b[0]).length - String(a[0]).length).forEach(([n, r]) => { s = s.replace(new RegExp(String(n).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'), r); });
    return s.replace(/[ \t]+/g, ' ').trim();
  }
  const DADO = /\[(telefone|e-mail|CPF|CNPJ|número|link|código PIX)\]/;
  const semDados = t => String(t || '').split('\n').map(l => DADO.test(l) ? l.split(/(?<=[.!?])\s+/).filter(f => !DADO.test(f)).join(' ').trim() || null : l).filter(l => l !== null).join('\n').replace(/\n{3,}/g, '\n\n').trim();
  function guardavel(p, r) { if (!p || !r || p.length < 4 || r.length < 12 || r.length > 1500) return false; if (SENS.test(p) || SENS.test(r) || HUMANO_SO.test(r)) return false; return true; }
  const norm = t => (typeof palavras === 'function' ? palavras(t) : String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().split(/[^a-z0-9]+/).filter(w => w.length > 3));
  /* código do documento: o mesmo para a mesma pergunta e resposta (aí só soma os usos) */
  function idDe(p, r) { const s = norm(p).slice(0, 12).join(' ') + '|' + norm(r).slice(0, 30).join(' '); let h1 = 0x811c9dc5, h2 = 0x01000193 ^ s.length; for (let k = 0; k < s.length; k++) { const c = s.charCodeAt(k); h1 = Math.imul(h1 ^ c, 16777619) >>> 0; h2 = Math.imul(h2 ^ c, 2246822519) >>> 0; h2 = (h2 << 13 | h2 >>> 19) >>> 0; } return 'a' + h1.toString(16).padStart(8, '0') + h2.toString(16).padStart(8, '0'); }
  const APR = { l: [], em: 0, erro: '', carregando: null, ligado: true, sug: {} };
  function ligado() { try { const c = C.crmCfg || C.cfgCrm || {}; if (c.aprender === false) return false; } catch (e) { } return APR.ligado; }
  async function carregar(forcar) {
    if (!FB || !FB.db || !C.user) return APR.l;
    if (!forcar && APR.em && Date.now() - APR.em < 10 * 60e3) return APR.l;
    if (APR.carregando) return APR.carregando;
    APR.carregando = (async () => {
      try { const s = await FB.db.collection('crmAprendizado').orderBy('em', 'desc').limit(1500).get(); APR.l = s.docs.map(d => { const x = d.data(); return { id: d.id, ...x, wp: norm(x.p), wr: norm(x.r) }; }); APR.erro = ''; }
      catch (e) { APR.erro = e.code || e.message || 'erro'; }
      try { const c = await FB.db.doc('plataforma/crm').get(); APR.ligado = !(c.exists && c.data().aprender === false); } catch (e) { }
      APR.em = Date.now(); APR.carregando = null; return APR.l;
    })();
    return APR.carregando;
  }
  function parecidas(texto, n, minimo) {
    const qw = new Set(norm(texto)); if (!qw.size) return [];
    return APR.l.map(x => { const ps = new Set(x.wp || []); if (!ps.size) return null; let c = 0; ps.forEach(w => { if (qw.has(w)) c++; }); if (!c) return null; const sc = c / Math.sqrt(ps.size * qw.size) + Math.min(.12, Math.log10(1 + (+x.usos || 1)) * .08) + (x.aprovada ? .05 : 0); return { x, sc }; })
      .filter(o => o && o.sc >= (minimo == null ? .3 : minimo)).sort((a, b) => b.sc - a.sc).slice(0, n || 4);
  }
  async function aprender(i, resposta, origem, perg) {
    try {
      if (!ligado() || !i || !['wa', 'sistema', 'lead'].includes(i.canal)) return;
      const per = perg || perguntaAberta(i); if (!per) return;
      /* na resposta, a frase que tinha dado pessoal (telefone, e-mail, CPF...) sai inteira: assim a resposta aprendida serve para outros clientes */
      const p = limpar(per, i).slice(0, 500), r = semDados(limpar(resposta, i)).slice(0, 1500);
      if (!guardavel(p, r)) return;
      const id = idDe(p, r), ref = FB.db.doc(`crmAprendizado/${id}`), em = new Date().toISOString(), inc = firebase.firestore.FieldValue.increment(1);
      const base = { p, r, em, canal: i.canal, fila: String(i.fila || '').slice(0, 20), assunto: (() => { try { const a = typeof assuntoDe === 'function' ? assuntoDe(per) : null; return a ? String(a.k).slice(0, 40) : ''; } catch (e) { return ''; } })(), por: String(C.nome || '').slice(0, 80), porEmail: String((C.user && C.user.email) || '').toLowerCase(), origem: origem || 'equipe', usos: inc };
      if (origem === 'ia' || origem === 'aprendida') base.aprovada = true;
      await ref.set(base, { merge: true });
      const ja = APR.l.find(x => x.id === id); if (ja) { ja.usos = (+ja.usos || 1) + 1; ja.em = em; } else APR.l.unshift({ id, ...base, usos: 1, wp: norm(p), wr: norm(r) });
    } catch (e) { if (!/permission|insufficient/i.test(e.code || e.message || '')) eng(e); else APR.erro = e.code || 'permission-denied'; }
  }
  const parecido = (a, b) => { const x = norm(a), y = new Set(norm(b)); if (!x.length || !y.size) return false; return x.filter(w => y.has(w)).length / Math.max(x.length, y.size) >= .7; };
  /* aprende ao enviar pelo campo de mensagem (nota interna, pesquisa e mensagens automáticas não contam) */
  if (typeof enviar === 'function') {
    const _e = enviar;
    enviar = async function () {
      const i = typeof atual === 'function' ? atual() : null, t = q('#cp-t'), txt = t ? t.value.trim() : '', nota = !!C.nota;
      const per = i && !nota ? perguntaAberta(i) : '';
      const sug = i ? APR.sug[i.key] : null;
      const r = await _e.apply(this, arguments);
      try { const t2 = q('#cp-t'); if (i && txt && !nota && per && (!t2 || !t2.value.trim())) { const origem = sug && parecido(txt, sug.t) ? sug.o : 'equipe'; aprender(i, txt, origem, per); delete APR.sug[i.key]; } } catch (e) { eng(e); }
      return r;
    };
  }
  const usarTexto = (v, i, origem) => { const cp = q('#cp-t'); if (!cp) return; cp.value = v; cp.style.height = 'auto'; cp.style.height = Math.min(180, cp.scrollHeight) + 'px'; cp.focus(); if (i && origem) APR.sug[i.key] = { t: v, o: origem }; };
  const preencherX = (v, i) => { try { return typeof preencher === 'function' ? preencher(v, i) : v; } catch (e) { return v; } };

  /* resposta aprendida acima do campo de mensagem, quando o cliente pergunta algo parecido */
  function caixaAprendida() {
    const i = typeof atual === 'function' ? atual() : null, cp = q('#cp-t'); if (!i || !cp || C.nota) return;
    if (q('#cp-apr')) return;
    const per = perguntaAberta(i); if (!per || APR.oculta === i.key + '|' + per.length) return;
    const m = parecidas(per, 1, .5)[0]; if (!m) return;
    /* a resposta que a equipe já deu vale mais que a resposta pronta genérica: fica no lugar dela */
    const generica = q('#cp-sug'); if (generica) generica.remove();
    const pronto = preencherX(m.x.r, i), box = D.createElement('div'); box.id = 'cp-apr'; box.className = 'cp-sug apr27';
    box.innerHTML = `<div class="cp-sug-h"><b>${SV(IC.livro, 14)} Resposta que a equipe já deu</b><span>${+m.x.usos > 1 ? `usada ${+m.x.usos} vezes` : 'usada 1 vez'}${m.x.assunto ? ' · ' + tx(m.x.assunto) : ''}</span></div><p>${tx(pronto.length > 260 ? pronto.slice(0, 260) + '…' : pronto)}</p><div class="cp-sug-b"><button type="button" class="btn sm" data-ap="usar">Usar</button>${IA_OK() ? '<button type="button" class="btn sec sm" data-ap="ia">Ajustar com a IA</button>' : ''}<button type="button" class="btn ghost sm" data-ap="x">Agora não</button></div>`;
    const alvo = cp.closest('.cp-r') || cp.parentElement; alvo.parentElement.insertBefore(box, alvo);
    box.querySelector('[data-ap="usar"]').onclick = () => { usarTexto(pronto, i, 'aprendida'); box.remove(); };
    box.querySelector('[data-ap="x"]').onclick = () => { APR.oculta = i.key + '|' + per.length; box.remove(); };
    const ia = box.querySelector('[data-ap="ia"]'); if (ia) ia.onclick = async () => { ia.disabled = true; ia.textContent = 'Ajustando…'; try { const t = await gerarResposta(i, { base: pronto }); if (!t) throw new Error('A IA não respondeu.'); usarTexto(t, i, 'ia'); box.remove(); toast('Resposta ajustada: revise antes de enviar.'); } catch (e) { ia.disabled = false; ia.textContent = 'Ajustar com a IA'; toast('A IA não respondeu agora: ' + (e.message || e), true); } };
  }
  const mostrarAprendida = () => { carregar().then(() => { try { caixaAprendida(); } catch (e) { eng(e); } }).catch(eng); };
  if (typeof desenharComposer === 'function') { const _c = desenharComposer; desenharComposer = function () { const r = _c.apply(this, arguments); try { botoesComposer(); mostrarAprendida(); } catch (e) { eng(e); } return r; }; }
  if (typeof desenharMsgs === 'function') { const _m = desenharMsgs; desenharMsgs = function () { const r = _m.apply(this, arguments); try { const v = q('#cp-apr'); if (v) v.remove(); mostrarAprendida(); if (COP.on) pintarCop(); } catch (e) { eng(e); } return r; }; }

  /* =================== "Sugerir com IA" mais completo =================== */
  function sistemaIA() {
    let pl = ''; try { pl = Object.entries(PLANOS).map(([k, p]) => `${p[0]} ${brl(p[1])} por mês (${p[2]})`).join('; '); } catch (e) { pl = 'Ponto Essencial R$ 189, Profissional R$ 349, Empresarial R$ 589 por mês'; }
    return `Você é o assistente interno da equipe de atendimento da NEXUM (sistemas NEXUM RH, Portal do Colaborador e NEXUM Recrutamento e Seleção). A assistente virtual que fala com os clientes do NEXUM RH se chama OLIVIA; você ajuda a pessoa da equipe a responder.
Regras:
- Português do Brasil, cordial, claro e prático. Responda exatamente o que o cliente perguntou, sem enrolar.
- Não invente recursos, prazos, preços, descontos ou promessas. Se faltar informação, peça ao cliente o que falta.
- Use os dados da empresa e as notas internas para acertar o caso, mas nunca cite as notas internas nem dados de outros clientes.
- Sem emojis. Não use markdown (asteriscos e títulos); pode usar *negrito* do WhatsApp com moderação.
- Se o cliente pedir para ativar o teste ou o plano, diga que a equipe já vai ativar e confirme o plano desejado.
Preços: ${pl}; com o Plano Fidelidade de 12 meses: Ponto Essencial R$ 149, Profissional R$ 299, Empresarial R$ 539; Recrutamento R$ 289 por mês; teste grátis de 7 dias; depois do teste, contrato de 12 meses de fidelidade, e cancelar antes gera multa das mensalidades que faltam. Atendimento humano: ${typeof HORARIO === 'string' ? HORARIO : 'horário comercial'}.`;
  }
  function contextoIA(i, extra) {
    const conv = conversaTxt(i, 24), per = perguntaAberta(i) || conv.slice(-400);
    const ns = notasDe(i).slice(0, 4).map(n => `- ${String(n.t).slice(0, 300)}`).join('\n');
    const emp = situacaoEmpresa(i);
    const kb = (() => { try { return typeof artigosParecidos === 'function' ? artigosParecidos(per + '\n' + conv.slice(-600), 3) : []; } catch (e) { return []; } })();
    const ex = parecidas(per, 4, .25);
    return [`Atendente: ${C.nome || 'equipe'}`, `Cliente: ${i.nome || ''}${i.empresa ? ' (' + i.empresa + ')' : ''} · canal ${i.canal === 'wa' ? 'WhatsApp' : i.canal === 'sistema' ? 'chat do sistema' : 'site'}${i.fila && typeof FILAS === 'object' && FILAS[i.fila] ? ' · fila ' + FILAS[i.fila].nome : ''}`,
      emp ? `Dados da empresa no NEXUM RH:\n${emp}` : 'Ainda não é cliente (sem empresa ligada a esta conversa).',
      ns ? `Notas internas da equipe (não citar ao cliente):\n${ns}` : '',
      kb.length ? `Base de conhecimento da NEXUM (use os caminhos exatos):\n${kb.map(a => `# ${a.titulo}\n${a.texto}`).join('\n\n')}` : '',
      ex.length ? `Perguntas parecidas e como a equipe já respondeu (siga as informações e o jeito de falar, adaptando ao caso; {nome}, {empresa} e {atendente} são marcadores):\n${ex.map(o => `Pergunta: ${o.x.p}\nResposta: ${o.x.r}`).join('\n\n')}` : '',
      `Conversa (mais recente no fim):\n${conv || '(sem mensagens)'}`, extra || ''].filter(Boolean).join('\n\n').slice(-14000);
  }
  async function gerarResposta(i, o) {
    o = o || {}; await carregar().catch(eng);
    const pedido = o.base ? `Ajuste esta resposta pronta para o que o cliente perguntou, mantendo valores, links e caminhos:\n${o.base}\n\nEscreva só a mensagem final para o cliente.` : 'Escreva só a próxima mensagem da equipe para o cliente.';
    const t = await groq([{ role: 'system', content: sistemaIA() }, { role: 'user', content: contextoIA(i, pedido) }], 420);
    return limparSaida(t);
  }
  const limparSaida = t => String(t || '').replace(/^\s*(resposta|mensagem)\s*:\s*/i, '').replace(/^["“]|["”]$/g, '').replace(/\*\*(.+?)\*\*/g, '*$1*').replace(/^#+\s*/gm, '').trim();
  if (typeof sugerirIA === 'function') {
    sugerirIA = async function (i, b) {
      if (!fonte(i).length && !conversaTxt(i)) return toast('Ainda não há mensagens para a IA ler.', true);
      if (b) { b.disabled = true; b.innerHTML = I('ia') + 'Pensando…'; }
      try { const t = await gerarResposta(i); if (!t) throw new Error('A IA não respondeu. Tente de novo em instantes.'); usarTexto(t, i, 'ia'); toast('Sugestão pronta: revise antes de enviar.'); }
      catch (e) { toast('Não foi possível gerar a sugestão: ' + (e.message || e), true); }
      if (b) { b.disabled = false; b.innerHTML = I('ia') + 'Sugerir com IA'; }
    };
  }

  /* =================== 3. copiloto =================== */
  const COP = { on: false, aba: 'ajuda', hist: {}, ocupado: false };
  function botoesComposer() {
    const t = q('#cp .cp-t'); if (!t || q('#cp-cop', t)) return;
    const b = D.createElement('button'); b.type = 'button'; b.className = 'ferr cop27-bt' + (COP.on ? ' on' : ''); b.id = 'cp-cop'; b.title = 'Copiloto: respostas, análise e próximos passos com IA (Alt + C)'; b.innerHTML = `${SV(IC.cop)}Copiloto`;
    const ia = q('#cp-ia', t), sp = q('.sp', t); if (ia) ia.after(b); else if (sp) t.insertBefore(b, sp); else t.appendChild(b);
    b.onclick = () => alternarCop();
  }
  function alternarCop(v) { COP.on = v === undefined ? !COP.on : !!v; if (COP.on) { abrirCop(); } else { const p = q('#cop27'); if (p) p.remove(); D.documentElement.classList.remove('cop27-on'); } const b = q('#cp-cop'); if (b) b.classList.toggle('on', COP.on); }
  function abrirCop() {
    let p = q('#cop27');
    if (!p) { p = D.createElement('aside'); p.id = 'cop27'; p.className = 'cop27'; p.setAttribute('role', 'complementary'); p.setAttribute('aria-label', 'Copiloto do CRM'); D.body.appendChild(p); }
    D.documentElement.classList.add('cop27-on'); carregar().then(() => pintarCop()).catch(eng); pintarCop();
  }
  const ACOES = [['tres', 'Sugerir 3 respostas'], ['quer', 'O que o cliente quer'], ['passo', 'Próximo passo'], ['melhorar', 'Melhorar meu texto'], ['resumo', 'Resumo']];
  function pintarCop() {
    const p = q('#cop27'); if (!p) return; const i = typeof atual === 'function' ? atual() : null, h = i ? (COP.hist[i.key] = COP.hist[i.key] || []) : [];
    p.innerHTML = `<div class="cop27-h"><span class="cop27-lg">${SV(IC.cop, 18)}</span><div><b>Copiloto</b><small>${i ? tx(i.nome) + (i.empresa ? ' · ' + tx(i.empresa) : '') : 'Abra uma conversa'}</small></div><button type="button" class="cop27-x" aria-label="Fechar o copiloto" title="Fechar (Esc)">${SV(IC.x)}</button></div>
      <div class="cop27-tabs" role="tablist"><button type="button" role="tab" data-ct="ajuda" class="${COP.aba === 'ajuda' ? 'on' : ''}" aria-selected="${COP.aba === 'ajuda'}">${SV(IC.cop, 15)}Ajuda na conversa</button><button type="button" role="tab" data-ct="apr" class="${COP.aba === 'apr' ? 'on' : ''}" aria-selected="${COP.aba === 'apr'}">${SV(IC.livro, 15)}Aprendizado</button></div>
      <div class="cop27-b" id="cop27-b"></div>`;
    q('.cop27-x', p).onclick = () => alternarCop(false);
    qa('[data-ct]', p).forEach(b => b.onclick = () => { COP.aba = b.dataset.ct; pintarCop(); });
    const c = q('#cop27-b', p);
    if (COP.aba === 'apr') return pintarApr(c);
    if (!i) { c.innerHTML = '<div class="cop27-vz">Abra uma conversa para o copiloto ajudar.</div>'; return; }
    if (!IA_OK()) { c.innerHTML = '<div class="cop27-vz">A IA ainda não está configurada no servidor.</div>'; return; }
    c.innerHTML = `<div class="cop27-ch">${ACOES.map(([k, n]) => `<button type="button" data-ca="${k}" ${COP.ocupado ? 'disabled' : ''}>${tx(n)}</button>`).join('')}</div>
      <div class="cop27-l" id="cop27-l">${h.length ? h.map(cartaoCop).join('') : `<div class="cop27-vz"><b>Como posso ajudar?</b>Peço à IA respostas para o cliente, explico o que ele quer e sugiro o próximo passo. Ela lê a conversa, as notas internas, a situação da empresa, a base de conhecimento e as respostas que a equipe já deu.</div>`}${COP.ocupado ? '<div class="cop27-c cop27-ld"><span></span><span></span><span></span></div>' : ''}</div>
      <form class="cop27-f" id="cop27-f"><textarea id="cop27-q" rows="2" placeholder="Pergunte ao copiloto sobre esta conversa" aria-label="Pergunta ao copiloto"></textarea><button type="submit" class="btn" aria-label="Perguntar" ${COP.ocupado ? 'disabled' : ''}>${SV(IC.env)}</button></form>`;
    qa('[data-ca]', c).forEach(b => b.onclick = () => acao(i, b.dataset.ca));
    const f = q('#cop27-f', c), ta = q('#cop27-q', c);
    f.onsubmit = e => { e.preventDefault(); const v = ta.value.trim(); if (v) { ta.value = ''; acao(i, 'livre', v); } };
    ta.onkeydown = e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); f.requestSubmit ? f.requestSubmit() : f.onsubmit(e); } };
    qa('[data-cu]', c).forEach(b => b.onclick = () => { const x = h[+b.dataset.cu]; if (!x) return; const v = x.opcoes ? x.opcoes[+b.dataset.co].t : x.t; usarTexto(v, i, 'ia'); toast('Pronto no campo de mensagem: revise antes de enviar.'); });
    qa('[data-cc]', c).forEach(b => b.onclick = () => { const x = h[+b.dataset.cc]; if (!x) return; const v = x.opcoes ? x.opcoes[+b.dataset.co].t : x.t; (navigator.clipboard ? navigator.clipboard.writeText(v) : Promise.reject()).then(() => toast('Copiado.')).catch(() => toast('Não deu para copiar.', true)); });
    const l = q('#cop27-l', c); if (l) l.scrollTop = l.scrollHeight;
  }
  function cartaoCop(x, k) {
    if (x.de === 'eu') return `<div class="cop27-c eu">${tx(x.t)}</div>`;
    if (x.erro) return `<div class="cop27-c er">${tx(x.t)}</div>`;
    if (x.opcoes) return `<div class="cop27-c ia"><small>${tx(x.tit || 'Respostas sugeridas')}</small>${x.opcoes.map((o, j) => `<div class="cop27-op"><em>${tx(o.rot)}</em><p>${tx(o.t)}</p><div class="cop27-ob"><button type="button" class="btn sm" data-cu="${k}" data-co="${j}">${SV(IC.usar, 14)}Usar</button><button type="button" class="btn ghost sm" data-cc="${k}" data-co="${j}">${SV(IC.cp, 14)}Copiar</button></div></div>`).join('')}</div>`;
    return `<div class="cop27-c ia">${x.tit ? `<small>${tx(x.tit)}</small>` : ''}<p>${tx(x.t)}</p>${x.resp ? `<div class="cop27-ob"><button type="button" class="btn sm" data-cu="${k}">${SV(IC.usar, 14)}Usar na resposta</button><button type="button" class="btn ghost sm" data-cc="${k}">${SV(IC.cp, 14)}Copiar</button></div>` : ''}</div>`;
  }
  async function acao(i, k, livre) {
    if (COP.ocupado) return; const h = (COP.hist[i.key] = COP.hist[i.key] || []);
    const meu = q('#cp-t') ? q('#cp-t').value.trim() : '';
    if (k === 'melhorar' && !meu) { toast('Escreva o texto no campo de mensagem e toque em Melhorar meu texto.', true); return; }
    h.push({ de: 'eu', t: livre || (ACOES.find(a => a[0] === k) || [0, k])[1] }); COP.ocupado = true; pintarCop();
    try {
      await carregar().catch(eng);
      let pedido = '', max = 450, tit = '', resp = false, json = false;
      if (k === 'tres') { json = true; max = 900; pedido = 'Escreva 3 opções de próxima mensagem da equipe para o cliente: 1) curta e direta, 2) completa, explicando o passo a passo, 3) que já leva ao próximo passo (fechar, agendar ou resolver). Responda só com JSON no formato {"opcoes":[{"rot":"Curta","t":"..."},{"rot":"Completa","t":"..."},{"rot":"Próximo passo","t":"..."}]}.'; }
      else if (k === 'quer') { tit = 'O que o cliente quer'; pedido = 'Para a equipe (não é mensagem para o cliente): em até 4 linhas curtas, diga o que o cliente quer, como ele está (calmo, com pressa, irritado), o que já foi feito e o que falta para resolver.'; }
      else if (k === 'passo') { tit = 'Próximo passo'; pedido = 'Para a equipe (não é mensagem para o cliente): recomende o próximo passo deste atendimento em até 3 linhas, com o motivo. Se houver uma função do CRM que ajude (Ativar plano, Mudar de plano com link, Cobrança, Proposta, Agendar retorno), diga qual.'; }
      else if (k === 'melhorar') { tit = 'Texto melhorado'; resp = true; pedido = `Reescreva este texto da equipe para o cliente: corrija o português, deixe claro, cordial e curto, sem mudar valores, links e o sentido. Escreva só o texto final.\n\nTexto: ${meu}`; }
      else if (k === 'resumo') { tit = 'Resumo'; pedido = 'Para a equipe: resuma o atendimento em 4 linhas: Assunto, O que já foi feito, Situação (resolvido, aguardando o cliente ou aguardando a equipe), O que falta.'; }
      else { tit = ''; pedido = `Pergunta da pessoa da equipe sobre este atendimento: ${livre}\nResponda para a equipe, curto e prático. Se ela pedir uma mensagem para o cliente, escreva só a mensagem.`; resp = /mensagem|responder|resposta|escrev|mand/i.test(livre || ''); }
      const t = await groq([{ role: 'system', content: sistemaIA() }, { role: 'user', content: contextoIA(i, pedido) }], max);
      if (!t) throw new Error('A IA não respondeu. Tente de novo em instantes.');
      if (json) { const m = /\{[\s\S]*\}/.exec(t); let o = null; try { o = m ? JSON.parse(m[0]) : null; } catch (e) { o = null; } const ops = o && Array.isArray(o.opcoes) ? o.opcoes.filter(x => x && x.t).slice(0, 3).map(x => ({ rot: String(x.rot || 'Opção').slice(0, 30), t: limparSaida(x.t) })) : null; if (ops && ops.length) h.push({ de: 'ia', tit: 'Respostas sugeridas', opcoes: ops }); else h.push({ de: 'ia', t: limparSaida(t), resp: true, tit: 'Resposta sugerida' }); }
      else h.push({ de: 'ia', t: k === 'quer' || k === 'passo' || k === 'resumo' ? String(t).trim() : limparSaida(t), tit, resp });
    } catch (e) { h.push({ de: 'ia', erro: true, t: 'Não foi possível agora: ' + (e.message || e) }); }
    COP.ocupado = false; if (COP.on) pintarCop();
  }
  /* aba Aprendizado */
  function pintarApr(c) {
    const l = APR.l, f = String(COP.fApr || '').trim();
    const vis = (f ? l.filter(x => (x.p + ' ' + x.r).toLowerCase().includes(f.toLowerCase())) : l).slice().sort((a, b) => (+b.usos || 1) - (+a.usos || 1) || String(b.em).localeCompare(String(a.em))).slice(0, 60);
    c.innerHTML = `<div class="cop27-ai"><div><b>${l.length}</b><span>resposta${l.length === 1 ? '' : 's'} aprendida${l.length === 1 ? '' : 's'}</span></div><div><b>${l.reduce((s, x) => s + (+x.usos || 1), 0)}</b><span>vezes usadas</span></div></div>
      <p class="hint" style="margin:0 0 8px">A cada atendimento, o CRM guarda a pergunta do cliente e a resposta que a equipe mandou, sem nome, CPF, CNPJ, e-mail, telefone, links de fora e códigos PIX. Conversas sobre saúde, processos, senhas e assuntos parecidos não são guardadas.</p>
      ${APR.erro ? `<p class="cop27-av">${/permission|insufficient/i.test(APR.erro) ? 'O aprendizado ainda não grava: falta colar as regras novas do Firebase (pacote v17, item 2).' : 'Não consegui ler o aprendizado agora: ' + tx(APR.erro)}</p>` : ''}
      ${!APR.ligado ? '<p class="cop27-av">O aprendizado está desligado.</p>' : ''}
      ${ehDono() ? `<label class="cop27-lg2"><input type="checkbox" id="cop27-on" ${APR.ligado ? 'checked' : ''}> Aprender com os atendimentos</label>` : ''}
      <input class="inp" id="cop27-fa" placeholder="Buscar no aprendizado" value="${tx(f)}" autocomplete="off" style="margin:8px 0">
      <div class="cop27-al">${vis.length ? vis.map(x => `<div class="cop27-ap"><small>Pergunta</small><p>${tx(x.p)}</p><small>Resposta</small><p>${tx(x.r)}</p><div class="cop27-am"><span>${+x.usos > 1 ? `${+x.usos} vezes` : '1 vez'}${x.assunto ? ' · ' + tx(x.assunto) : ''}${x.em ? ' · ' + tx(new Date(x.em).toLocaleDateString('pt-BR')) : ''}</span>${ehDono() ? `<button type="button" class="btn ghost sm" data-cd="${tx(x.id)}" title="Apagar esta resposta aprendida">${SV(IC.lixo, 14)}Apagar</button>` : ''}</div></div>`).join('') : `<div class="cop27-vz">${f ? 'Nada encontrado.' : 'Ainda não há respostas aprendidas. Elas aparecem conforme a equipe responde os clientes.'}</div>`}</div>`;
    const fa = q('#cop27-fa', c); fa.oninput = () => { COP.fApr = fa.value; const pos = fa.selectionStart; pintarApr(c); const n = q('#cop27-fa', c); if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch (e) { } } };
    const on = q('#cop27-on', c); if (on) on.onchange = async () => { try { await FB.db.doc('plataforma/crm').set({ aprender: on.checked }, { merge: true }); APR.ligado = on.checked; toast(on.checked ? 'Aprendizado ligado.' : 'Aprendizado desligado: nada novo é guardado.'); pintarApr(c); } catch (e) { on.checked = !on.checked; toast('Não foi possível salvar: ' + (e.code || e.message), true); } };
    qa('[data-cd]', c).forEach(b => b.onclick = async () => {
      const ok = typeof nxConfirm === 'function' ? await nxConfirm('A resposta deixa de aparecer nas sugestões e no copiloto.', { titulo: 'Apagar esta resposta aprendida?', sim: 'Apagar', nao: 'Manter' }) : confirm('Apagar esta resposta aprendida?'); if (!ok) return;
      try { await FB.db.doc(`crmAprendizado/${b.dataset.cd}`).delete(); APR.l = APR.l.filter(x => x.id !== b.dataset.cd); toast('Resposta apagada.'); pintarApr(c); } catch (e) { toast('Não foi possível apagar: ' + (e.code || e.message), true); }
    });
  }
  /* troca de conversa: o copiloto acompanha */
  if (typeof desenharChat === 'function') { const _d = desenharChat; desenharChat = function () { const r = _d.apply(this, arguments); try { if (COP.on) pintarCop(); } catch (e) { eng(e); } return r; }; }
  D.addEventListener('keydown', e => {
    if (!C.user) return;
    if (e.altKey && !e.ctrlKey && !e.metaKey && !e.shiftKey && (e.key || '').toLowerCase() === 'c') { e.preventDefault(); alternarCop(); }
    else if (e.key === 'Escape' && COP.on && !(q('#mr') && q('#mr').innerHTML) && q('#cop27') && q('#cop27').contains(D.activeElement)) { e.stopPropagation(); alternarCop(false); const t = q('#cp-t'); if (t) t.focus(); }
  }, true);
  W.crmCopiloto = { abrir: () => alternarCop(true), fechar: () => alternarCop(false), aprender, limpar, guardavel, parecidas, carregar, contextoIA, perguntaAberta, APR };

  /* =================== estilos =================== */
  const st = D.createElement('style'); st.id = 'crm-cop27-css'; st.textContent = `
.nt27 h4{display:flex;align-items:center;gap:6px}.nt27-n{font-size:11px;font-weight:700;background:var(--warn-s);color:var(--warn);border-radius:99px;padding:1px 7px}
.nt27-i{background:#FFF9EC;border:1px solid #F3E3B5;border-radius:10px;padding:8px 10px;margin:0 0 6px}.nt27-i p{margin:0 0 3px;font-size:13px;line-height:1.45;white-space:pre-wrap;word-break:break-word;display:-webkit-box;-webkit-line-clamp:4;-webkit-box-orient:vertical;overflow:hidden}.nt27-i small{font-size:11.5px;color:var(--mut)}
.nt27-a{display:flex;gap:6px;flex-wrap:wrap;margin-top:6px}.nt27-a .i{width:14px;height:14px}
.apr27{border-color:rgba(14,138,95,.35)!important;background:rgba(14,138,95,.07)!important}.apr27 .cp-sug-h b{display:inline-flex;gap:6px;align-items:center}
.cop27-bt.on{background:var(--pri-s)!important;color:var(--pri)!important;border-color:var(--pri)!important}
.cop27{position:fixed;top:0;right:0;bottom:0;width:min(400px,100vw);background:var(--card,#fff);border-left:1px solid var(--line);box-shadow:-12px 0 32px rgba(10,23,51,.14);z-index:45;display:flex;flex-direction:column;animation:cop27in .18s ease-out}
@keyframes cop27in{from{transform:translateX(24px);opacity:0}to{transform:none;opacity:1}}
.cop27 .i{width:16px;height:16px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;flex:none}
.cop27-h{display:flex;gap:10px;align-items:center;padding:14px 14px 12px;background:linear-gradient(135deg,#0A1733,#16306b);color:#fff}
.cop27-h>div{flex:1;min-width:0}.cop27-h b{display:block;font-size:15px}.cop27-h small{display:block;font-size:12px;color:#c7d2ee;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.cop27-lg{width:34px;height:34px;border-radius:10px;display:grid;place-items:center;background:rgba(255,255,255,.12);color:#F5D77A}
.cop27-x{background:transparent;border:0;color:#fff;width:32px;height:32px;border-radius:8px;display:grid;place-items:center}.cop27-x:hover{background:rgba(255,255,255,.12)}
.cop27-tabs{display:flex;border-bottom:1px solid var(--line)}.cop27-tabs button{flex:1;display:inline-flex;gap:6px;align-items:center;justify-content:center;padding:10px 6px;background:none;border:0;border-bottom:2px solid transparent;font-weight:600;font-size:13px;color:var(--mut)}.cop27-tabs button.on{color:var(--pri);border-bottom-color:var(--pri)}
.cop27-b{flex:1;min-height:0;display:flex;flex-direction:column;padding:12px;overflow:auto}
.cop27-ch{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px}.cop27-ch button{border:1px solid var(--line);background:var(--soft);border-radius:99px;padding:6px 11px;font-size:12.5px;font-weight:600}.cop27-ch button:hover:not(:disabled){border-color:var(--pri);color:var(--pri)}.cop27-ch button:disabled{opacity:.5}
.cop27-l{flex:1;min-height:0;overflow:auto;display:flex;flex-direction:column;gap:8px;padding-bottom:8px}
.cop27-c{border-radius:12px;padding:9px 11px;font-size:13.2px;line-height:1.5}.cop27-c p{margin:0;white-space:pre-wrap;word-break:break-word}.cop27-c small{display:block;font-size:11px;letter-spacing:.05em;text-transform:uppercase;font-weight:700;color:var(--mut);margin-bottom:4px}
.cop27-c.eu{align-self:flex-end;background:var(--pri);color:#fff;max-width:88%}.cop27-c.ia{background:var(--soft);border:1px solid var(--line2)}.cop27-c.er{background:var(--bad-s);color:var(--bad)}
.cop27-op{border-top:1px solid var(--line2);padding-top:8px;margin-top:8px}.cop27-op:first-of-type{border-top:0;padding-top:0;margin-top:0}.cop27-op em{font-style:normal;font-weight:700;font-size:12px;color:var(--pri)}
.cop27-ob{display:flex;gap:6px;margin-top:8px;flex-wrap:wrap}
.cop27-ld{display:flex;gap:4px;background:var(--soft);width:56px}.cop27-ld span{width:7px;height:7px;border-radius:50%;background:var(--mut);animation:cop27p 1s infinite}.cop27-ld span:nth-child(2){animation-delay:.15s}.cop27-ld span:nth-child(3){animation-delay:.3s}@keyframes cop27p{0%,100%{opacity:.25}50%{opacity:1}}
.cop27-f{display:flex;gap:6px;align-items:flex-end;border-top:1px solid var(--line);padding-top:10px}.cop27-f textarea{flex:1;resize:none;border:1px solid var(--line);border-radius:10px;padding:8px 10px;font-size:13.5px;max-height:120px}.cop27-f .btn{height:38px;width:42px;padding:0;display:grid;place-items:center}
.cop27-vz{color:var(--mut);font-size:13px;text-align:center;padding:16px 8px;line-height:1.5}.cop27-vz b{display:block;color:var(--txt);font-size:14px;margin-bottom:4px}
.cop27-ai{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px}.cop27-ai div{border:1px solid var(--line);border-radius:10px;padding:8px 10px}.cop27-ai b{display:block;font-size:20px}.cop27-ai span{font-size:12px;color:var(--mut)}
.cop27-av{background:var(--warn-s);color:var(--warn);border-radius:10px;padding:8px 10px;font-size:12.5px;margin:0 0 8px}.cop27-lg2{display:flex;gap:8px;align-items:center;font-size:13px;font-weight:600}
.cop27-al{display:flex;flex-direction:column;gap:8px}.cop27-ap{border:1px solid var(--line);border-radius:10px;padding:8px 10px}.cop27-ap small{font-size:10.5px;letter-spacing:.05em;text-transform:uppercase;font-weight:700;color:var(--mut)}.cop27-ap p{margin:1px 0 6px;font-size:12.8px;white-space:pre-wrap;word-break:break-word}.cop27-am{display:flex;align-items:center;gap:6px;justify-content:space-between;font-size:11.5px;color:var(--mut)}
@media (min-width:1500px){html.cop27-on #root{margin-right:400px}}
@media (max-width:700px){.cop27{width:100vw}}`;
  D.head.appendChild(st);

  try { if (C.user && C.sel && q('#pf')) desenharPerfil(); if (C.user && q('#cp .cp-t')) botoesComposer(); } catch (e) { eng(e); }
})();
