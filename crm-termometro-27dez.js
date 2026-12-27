/* =====================================================================
   NEXUM CRM: Termômetro do cliente (27/12/2026, pedido da Wevellen)
   - Marca a conversa quando o cliente está IRRITADO ou com problema URGENTE
     (ex.: "sistema parado", "não consigo fazer a folha"). A conversa sobe para
     o topo da fila na hora, com um selo vermelho (Urgente) ou laranja (Irritado),
     e fica no topo enquanto espera a resposta da equipe.
   - Na hora em que a mensagem chega, o CRM já marca pelas palavras da mensagem.
     Em seguida a IA lê as últimas mensagens e confirma ou tira a marca
     (por exemplo "não é urgente" não fica marcado). Um navegador só faz isso
     por vez (o primeiro da equipe que está Disponível).
   - Vale para o WhatsApp e para o chat do sistema (suporte do RH e do Portal).
   - Grava em wa_conversas/{id}.termo e suporte/{protocolo}.termo:
     { n: 'urgente' | 'irritado' | 'ok', motivo, fonte: 'palavras' | 'ia' | 'equipe', ate, em, por? }
     ("ate" = hora da última mensagem do cliente que foi lida).
   - "Tirar a marca" no perfil grava n 'ok' (fonte 'equipe') até o cliente escrever de novo.
   Nada aqui manda mensagem ao cliente.
   Para voltar: tirar a linha <script src="crm-termometro-27dez.js"> do crm.html.
   ===================================================================== */
(function () {
  'use strict';
  const W = window, D = document;
  if (typeof C === 'undefined' || typeof itemWA !== 'function' || W.__crmTermo) return; W.__crmTermo = true;
  const fx = (f, ...a) => { try { return f(...a); } catch (e) { self.__eng && __eng(e); } };
  const nada = () => { };
  const ms = v => Date.parse(v || '') || 0;

  /* ---------- 1. palavras (na hora) ---------- */
  const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const URG = [
    [/\b(sistema|rh|portal|app|aplicativo|site)\b[^.!?]{0,25}\b(parad|fora do ar|caiu|cai(ndo)?\b|travad|travou|nao abre|nao entra|nao carrega|nao funciona|sem funcionar)/, 'Sistema parado'],
    [/\bfora do ar\b|\bparou de funcionar\b|\bnada funciona\b|\btudo parado\b/, 'Sistema parado'],
    [/\bnao (consigo|consegui|to conseguindo|estou conseguindo|conseguimos|consegue|da para|da pra|deixa)\b[^.!?]{0,30}\b(folha|holerite|pagamento dos funcionarios|salario|esocial)/, 'Não consegue fazer a folha'],
    [/\bfolha\b[^.!?]{0,40}\b(hoje|amanha|atrasad|vence|prazo|urgente|travad|parad|erro)/, 'Folha com prazo ou erro'],
    [/\b(ponto|batida|bater o ponto|registrar o ponto|biometria|reconhecimento)\b[^.!?]{0,30}\b(nao (funciona|abre|registra|reconhece|vai|bate)|parad|travad|caiu|erro|fora)/, 'Ponto não funciona'],
    [/\bninguem (consegue|ta conseguindo|esta conseguindo) (bater|entrar|acessar|registrar)/, 'Ninguém consegue usar'],
    [/\bnao (consigo|conseguimos|consegue) (entrar|acessar|logar|fazer login)\b/, 'Não consegue entrar'],
    [/\b(urgente|urgencia|emergencia|socorro|o mais rapido possivel|preciso agora)\b/, 'Pediu urgência'],
    [/\b(prazo|multa)\b[^.!?]{0,30}\b(esocial|fgts|inss|dctf|folha)/, 'Prazo legal']
  ];
  const IRR = [
    [/\b(absurd|ridicul|pessim|horrivel|lixo|vergonha|descaso|palhacada|desrespeit|inadmissivel|incompetent|porcaria|enganad|golpe)/, 'Reclamação forte'],
    [/\b(procon|reclame ?aqui|advogad|processar|processo judicial|justica|denunci)/, 'Ameaça de reclamar fora'],
    [/\b(quero|vou) cancelar\b|\bcancelar (o|meu|esse|este) (plano|contrato|sistema)\b|\bnao quero mais (o|esse|este) sistema/, 'Fala em cancelar'],
    [/\bninguem (me )?(responde|atende|resolve)\b|\bja (falei|pedi|mandei|reclamei) (isso|varias|mil|de novo)|\bde novo (o mesmo|esse|este) (erro|problema)\b|\bate agora nada\b|\bestou esperando ha\b|\bto esperando ha\b|\bfaz (dias|horas) que\b/, 'Esperando há muito tempo']
  ];
  // não é urgente pelas palavras: disse que não é, ou marcou para depois ("me chama segunda às 10h"); a IA ainda lê a conversa
  const NEG_URG = /\bnao (e|eh|esta|ta) urgente\b|\bsem pressa\b|\bquando puder\b|\bnada urgente\b|\b(chama|chamar|liga|ligar|ligue|retorna|retornar|fala|falar)\b[^.!?]{0,25}\b(segunda|terca|quarta|quinta|sexta|sabado|amanha|depois|semana que vem|mais tarde|as \d)/;
  function porPalavras(texto) {
    const raw = String(texto || ''), t = norm(raw); if (t.length < 3) return null;
    if (!NEG_URG.test(t)) for (const [re, m] of URG) if (re.test(t)) return { n: 'urgente', motivo: m };
    for (const [re, m] of IRR) if (re.test(t)) return { n: 'irritado', motivo: m };
    const letras = raw.replace(/[^A-Za-zÀ-ú]/g, ''), mai = raw.replace(/[^A-ZÀ-Ý]/g, '');
    if (letras.length >= 14 && mai.length / letras.length > 0.7) return { n: 'irritado', motivo: 'Escreveu tudo em maiúsculas' };
    if (/[!?]{3,}/.test(raw)) return { n: 'irritado', motivo: 'Muita exclamação' };
    return null;
  }
  W.crmTermoPalavras = porPalavras;

  /* ---------- 2. o que vale para cada conversa ---------- */
  // última mensagem do cliente: hora e texto
  const ultCliWA = c => ({ em: c.ultimaDoCliente || (c.ultimaDe === 'cliente' ? c.atualizadoEm : ''), t: c.ultimaDe === 'cliente' ? c.ultimaMsg || '' : '' });
  const ultCliSup = x => { const l = x.msgs || []; for (let k = l.length - 1; k >= 0; k--) if (l[k].de === 'rh') return { em: l[k].em || x.atualizadoEm || '', t: l[k].t || '' }; return { em: '', t: '' }; };
  function avaliar(raw, ult, esperando) {
    const tm = raw.termo;
    // equipe tirou a marca: vale até o cliente escrever de novo
    if (tm && tm.fonte === 'equipe' && ms(tm.ate) >= ms(ult.em)) return null;
    if (tm && tm.n && tm.ate && ms(tm.ate) >= ms(ult.em)) return tm.n === 'ok' ? null : tm;
    // a IA ainda não leu a última: usa as palavras da última mensagem
    if (esperando && ult.t) { const p = porPalavras(ult.t); if (p) return { ...p, fonte: 'palavras', ate: ult.em }; }
    // marca anterior continua enquanto o cliente espera (ex.: mandou "?" depois de "sistema parado")
    if (tm && tm.n && tm.n !== 'ok' && esperando && ms(ult.em) - ms(tm.ate) < 6 * 3600e3) return tm;
    return null;
  }
  const PESO = { urgente: 2000, irritado: 1500 };
  function aplicar(i, tm) {
    if (!tm || i.etapa === 'fim') return i;
    i.termo = tm;
    if (i.ultimaDe === 'cliente') { i.temp = (+i.temp || 0) + (PESO[tm.n] || 0); if (!(i.naoLidas > 0)) { i.naoLidas = 1; i.termoSobe = true; } }
    return i;
  }
  { const _w = itemWA; itemWA = function (c) { const i = _w.apply(this, arguments); try { aplicar(i, avaliar(c, ultCliWA(c), i.ultimaDe === 'cliente' && i.etapa !== 'fim')); } catch (e) { self.__eng && __eng(e); } return i; }; }
  if (typeof itemSup === 'function') { const _s = itemSup; itemSup = function (x) { const i = _s.apply(this, arguments); try { aplicar(i, avaliar(x, ultCliSup(x), i.ultimaDe === 'cliente' && i.etapa !== 'fim')); } catch (e) { self.__eng && __eng(e); } return i; }; }

  /* ---------- 3. selo na lista, no perfil e no topo da conversa ---------- */
  Object.assign(ICN, {
    tm_fogo: '<path d="M12 2s4 4.5 4 8.5a4 4 0 0 1-8 0c0-1.6.7-2.9 1.4-3.9C8.6 9 6 11.2 6 15a6 6 0 0 0 12 0c0-6-6-13-6-13z"/>',
    tm_raio: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>'
  });
  const st = D.createElement('style');
  st.textContent = `.tm27{display:inline-flex;align-items:center;gap:4px;font-size:11.5px;font-weight:700;padding:2px 8px;border-radius:99px;white-space:nowrap;line-height:18px}.tm27 svg{width:13px;height:13px}
.tm27.urgente{background:#FDE8E8;color:#B42318}.tm27.irritado{background:#FDF0E1;color:#A1520B}
.ar-esc .tm27.urgente,html.ar-esc .tm27.urgente{background:rgba(240,68,56,.18);color:#FF8A80}.ar-esc .tm27.irritado,html.ar-esc .tm27.irritado{background:rgba(247,144,9,.18);color:#FDB022}
.tm27-pf{border:1px solid #F4C7C3;background:#FFF7F6;border-radius:12px;padding:10px 12px;margin:10px 14px 0;font-size:13px}.tm27-pf.irritado{border-color:#F5D9B5;background:#FFFAF3}
.tm27-pf b{display:block;margin-bottom:2px}.tm27-pf small{color:var(--mut)}.tm27-pf button{margin-top:8px}
html.ar-esc .tm27-pf{background:transparent}`;
  D.head.appendChild(st);
  const ROT = { urgente: ['Urgente', 'tm_raio'], irritado: ['Irritado', 'tm_fogo'] };
  const selo = tm => tm && ROT[tm.n] ? `<span class="tm27 ${tm.n}" title="${esc((tm.motivo || '') + (tm.fonte === 'ia' ? ' (a IA leu a conversa)' : tm.fonte === 'palavras' ? ' (pelas palavras da mensagem)' : ''))}">${I(ROT[tm.n][1])}${ROT[tm.n][0]}${tm.motivo ? ': ' + esc(String(tm.motivo).slice(0, 34)) : ''}</span>` : '';
  W.crmTermoSelo = selo;
  if (typeof tagsHTML === 'function') { const _t = tagsHTML; tagsHTML = function (i) { const h = _t.apply(this, arguments); try { return (i && i.termo ? selo(i.termo) : '') + h; } catch (e) { return h; } }; }

  // perfil: quadro com o motivo e "Tirar a marca"
  if (typeof desenharPerfil === 'function') {
    const _p = desenharPerfil;
    desenharPerfil = function () {
      const r = _p.apply(this, arguments);
      fx(() => {
        const el = $('#pf'), i = typeof atual === 'function' ? atual() : null; if (!el || !i || !i.termo || i.etapa === 'fim' || $('#tm27-pf', el)) return;
        const tm = i.termo, top = $('.pf-top', el); if (!top) return;
        top.insertAdjacentHTML('afterend', `<div class="tm27-pf ${tm.n}" id="tm27-pf"><b>${tm.n === 'urgente' ? 'Problema urgente' : 'Cliente irritado'}${tm.motivo ? ': ' + esc(tm.motivo) : ''}</b><small>${tm.fonte === 'ia' ? 'A IA leu a conversa e marcou.' : tm.fonte === 'palavras' ? 'Marcado pelas palavras da mensagem; a IA ainda vai conferir.' : ''} A conversa fica no topo da fila enquanto espera resposta.</small><br><button type="button" class="btn sec sm" id="tm27-x">Tirar a marca</button></div>`);
        $('#tm27-x', el).onclick = () => tirar(i);
      });
      return r;
    };
  }
  async function tirar(i) {
    const ref = refDe(i); if (!ref) return;
    const ult = i.canal === 'wa' ? ultCliWA(i.raw) : ultCliSup(i.raw);
    try { await ref.update({ termo: { n: 'ok', motivo: '', fonte: 'equipe', ate: ult.em || agora(), em: agora(), por: C.nome || '' } }); toast('Marca tirada. Volta a marcar se o cliente escrever algo urgente.'); }
    catch (e) { toast('Não foi possível tirar a marca: ' + (e.code || e.message), true); }
  }
  const refDe = i => i.canal === 'wa' ? FB.db.collection('wa_conversas').doc(i.id) : i.canal === 'sistema' ? FB.db.doc(`suporte/${i.id}`) : null;

  /* ---------- 4. aviso na tela quando chega um urgente ---------- */
  const avisados = new Set();
  function avisar() {
    if (!C.user || typeof itens !== 'function') return;
    const l = itens().filter(i => i.termo && i.termo.n === 'urgente' && i.etapa !== 'fim' && i.ultimaDe === 'cliente');
    l.forEach(i => { const k = i.key + '|' + (i.termo.ate || ''); if (avisados.has(k)) return; avisados.add(k);
      if (avisar.pronto && C.meuStatus === 'disponivel' && i.key !== C.sel) { fx(beep); toast(`Problema urgente: ${i.nome}${i.termo.motivo ? ' (' + i.termo.motivo + ')' : ''}. A conversa subiu para o topo.`); } });
    avisar.pronto = true;
  }

  /* ---------- 5. a IA confere (um navegador só) ---------- */
  const IA_OK = () => typeof groq === 'function' && !!C.iaKey && !!FB;
  const lider = () => { try { const on = membros().filter(m => m.st === 'disponivel').map(m => m.email.toLowerCase()).sort(); const eu = String(C.user.email || '').toLowerCase(); return on.length ? on[0] === eu : dono(); } catch (e) { return dono(); } };
  const tentados = new Map(); let ocupado = false;
  function pendentes() {
    const lim = Date.now() - 6 * 3600e3, out = [];
    (C.wa || []).forEach(c => { const u = ultCliWA(c); if (c.ultimaDe !== 'cliente' || c.coluna === 'fim' || c.oculto || !u.em || ms(u.em) < lim) return; if (c.termo && ms(c.termo.ate) >= ms(u.em) && c.termo.fonte !== 'palavras') return; out.push({ canal: 'wa', id: c.id, raw: c, ult: u }); });
    if (typeof podeSup === 'function' && podeSup()) (C.sup || []).forEach(x => { if (['concluido', 'cancelado'].includes(x.status)) return; const l = x.msgs || [], m = l[l.length - 1]; if (!m || m.de !== 'rh') return; const u = ultCliSup(x); if (!u.em || ms(u.em) < lim) return; if (x.termo && ms(x.termo.ate) >= ms(u.em) && x.termo.fonte !== 'palavras') return; out.push({ canal: 'sistema', id: x.protocolo, raw: x, ult: u }); });
    return out.filter(o => { const k = o.canal + o.id + o.ult.em; return (tentados.get(k) || 0) < 2; }).sort((a, b) => ms(b.ult.em) - ms(a.ult.em));
  }
  async function historico(o) {
    if (o.canal === 'sistema') return (o.raw.msgs || []).slice(-10).map(m => `${m.de === 'rh' ? 'Cliente' : m.de === 'bot' ? 'Robô' : 'NEXUM'}: ${String(m.t || '').slice(0, 500)}`);
    try { const s = await FB.db.collection('wa_conversas').doc(o.id).collection('msgs').orderBy('em', 'desc').limit(10).get(); return s.docs.map(d => d.data()).reverse().filter(m => m.de !== 'sistema' && m.de !== 'nota').map(m => `${m.de === 'cliente' ? 'Cliente' : m.de === 'bot' ? 'Robô' : 'NEXUM'}: ${String(m.t || '').slice(0, 500)}`); }
    catch (e) { return [`Cliente: ${o.ult.t}`]; }
  }
  const SIS = 'Você classifica o humor e a urgência de um cliente da NEXUM (sistemas NEXUM RH, Portal do Colaborador e Recrutamento) pelo atendimento abaixo. Olhe principalmente as últimas mensagens do Cliente. '
    + 'URGENTE: o cliente não consegue trabalhar agora ou tem prazo muito perto (sistema parado ou fora do ar, ninguém consegue bater o ponto, não consegue fazer ou fechar a folha, erro que impede o pagamento dos funcionários, prazo do eSocial vencendo). '
    + 'IRRITADO: reclama com força, xinga, ameaça cancelar ou reclamar no Procon ou na justiça, diz que ninguém responde ou que é a terceira vez. '
    + 'NORMAL: qualquer outra coisa, inclusive dúvida comum, elogio, pedido sem pressa ou quando o próprio cliente diz que não é urgente. Se for urgente e irritado ao mesmo tempo, responda URGENTE. '
    + 'Responda só com JSON, sem texto antes ou depois: {"nivel":"urgente"|"irritado"|"normal","motivo":"até 6 palavras em português, sem dados pessoais"}';
  async function classificar(o) {
    const linhas = await historico(o); if (!linhas.length) return null;
    const r = await groq([{ role: 'system', content: SIS }, { role: 'user', content: linhas.join('\n') }], 120);
    const m = String(r || '').match(/\{[\s\S]*\}/); if (!m) return null;
    let j; try { j = JSON.parse(m[0]); } catch (e) { return null; }
    const n = { urgente: 'urgente', irritado: 'irritado', normal: 'ok' }[String(j.nivel || '').toLowerCase()]; if (!n) return null;
    return { n, motivo: n === 'ok' ? '' : String(j.motivo || '').replace(/[\r\n{}"]/g, ' ').trim().slice(0, 60) };
  }
  async function passo() {
    if (ocupado || !C.user || !FB || !IA_OK() || D.hidden && !W.__termoTeste) return; if (!lider() && !W.__termoTeste) return;
    const o = pendentes()[0]; if (!o) return;
    ocupado = true; const k = o.canal + o.id + o.ult.em; tentados.set(k, (tentados.get(k) || 0) + 1);
    try {
      const r = await classificar(o);
      if (r) await refDe(o).update({ termo: { ...r, fonte: 'ia', ate: o.ult.em, em: agora() } }).catch(nada);
    } catch (e) { self.__eng && __eng(e); } finally { ocupado = false; }
    if (tentados.size > 600) tentados.delete(tentados.keys().next().value);
  }
  W.crmTermoPasso = passo;
  const t1 = setInterval(() => fx(avisar), 1500), t2 = setInterval(() => { passo().catch(nada); }, 6000);
  W.addEventListener('beforeunload', () => { clearInterval(t1); clearInterval(t2); });
})();
