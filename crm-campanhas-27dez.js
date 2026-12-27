/* =====================================================================
   NEXUM CRM: Mensagem para um grupo de clientes (27/12/2026, pedido da Wevellen)
   - Escolhe o grupo (teste grátis, Ponto Essencial, Profissional, Empresarial,
     fidelidade vencendo, sem uso há 7 dias, todos os clientes ativos), escreve a
     mensagem com {nome} e {empresa} e confere a lista (dá para tirar quem quiser).
   - NADA sai sem a equipe apertar "Começar o envio". O envio é feito pelo programa
     NEXUM WhatsApp (versão 1.8), devagar, porque o WhatsApp por QR code não é
     oficial e disparos rápidos podem bloquear o número: uma de cada vez, intervalo
     sorteado, limite por hora e por dia, só no horário escolhido e nunca no domingo.
     Dá para pausar, continuar e cancelar.
   - Toda mensagem termina com "Para não receber mais estas mensagens, responda SAIR."
     Quem responde SAIR (ou a equipe marca) entra em waSemEnvios e fica fora das
     próximas listas. Só a proprietária faz a pessoa voltar a receber.
   - Quem pode criar e enviar: proprietária, Coordenador e Comercial. A equipe toda vê.
   - Banco: waCampanhas/{id} (+ /destinos/{número}), waSemEnvios/{número}.
     Precisa das regras novas (item 2 do pacote COLAR-TUDO mais novo); sem elas a tela avisa.
   Para voltar: tirar a linha <script src="crm-campanhas-27dez.js"> do crm.html.
   ===================================================================== */
(function () {
  'use strict';
  const W = window, D = document, AR = W.__ar;
  if (typeof C === 'undefined' || !AR || W.__crmCamp) return; W.__crmCamp = true;
  const { EXT, ABAS, fx } = AR, nada = () => { };
  const confirmar = AR.confirmar || ((m) => Promise.resolve(confirm(m)));
  const VERSAO_MIN = '1.8', MAX_LISTA = 500, RODAPE = 'Para não receber mais estas mensagens, responda SAIR.';
  const RITMOS = {
    lento: { rot: 'Bem devagar: até 10 por hora e 60 por dia', porHora: 10, porDia: 60, minSeg: 120, maxSeg: 300 },
    normal: { rot: 'Devagar (recomendado): até 20 por hora e 100 por dia', porHora: 20, porDia: 100, minSeg: 60, maxSeg: 150 },
    medio: { rot: 'Moderado: até 30 por hora e 150 por dia', porHora: 30, porDia: 150, minSeg: 45, maxSeg: 100 }
  };
  const FILAS_R = [['vendas', 'Vendas'], ['atend', 'Financeiro'], ['rh', 'Suporte do NEXUM RH'], ['rs', 'Suporte do Recrutamento'], ['', 'Triagem (menu do robô)']];
  const ST = { rascunho: ['Rascunho', 'neutro'], enviando: ['Enviando', 'ok'], pausada: ['Pausada', 'warn'], cancelada: ['Cancelada', 'bad'], concluida: ['Concluída', 'ok'] };
  const pode = () => dono() || coord() || C.papel === 'comercial';
  const ms = v => Date.parse(v || '') || 0;
  const pnome = n => String(n || '').trim().split(/\s+/)[0] || '';
  const hoje = () => { const d = new Date(Date.now() - 3 * 3600e3); return d.toISOString().slice(0, 10); };
  const somaDias = (iso, n) => new Date(Date.parse(iso + 'T12:00:00Z') + n * 864e5).toISOString().slice(0, 10);
  const numDe = tel => { let d = soD(tel); if (d.length === 10 || d.length === 11) d = '55' + d; return /^55\d{10,11}$/.test(d) ? d : ''; };
  const variantes = d => { const v = [d]; if (/^55\d{2}9[6-9]\d{7}$/.test(d)) v.push(d.slice(0, 4) + d.slice(5)); else if (/^55\d{2}[6-9]\d{7}$/.test(d)) v.push(d.slice(0, 4) + '9' + d.slice(4)); return v; };
  const versaoOk = () => { const v = String((C.web || {}).versao || ''); const [a, b] = v.split('.').map(x => +x || 0), [c2, d2] = VERSAO_MIN.split('.').map(Number); return a > c2 || (a === c2 && b >= d2); };
  W.crmCampMontar = montarTexto;
  // o mesmo do programa (campanhas.js): {nome} = primeiro nome, {empresa} = empresa
  function montarTexto(texto, d) {
    const nome = pnome(d.nome), emp = String(d.empresa || '').trim();
    let t = String(texto || '').replace(/^\{nome\},?\s*/gm, nome ? nome + ', ' : '').replace(/,?\s*\{nome\}/g, nome ? ', ' + nome : '').replace(/\{empresa\}/g, emp || 'sua empresa').replace(/ +\n/g, '\n').trim();
    if (t && /^[a-zà-ú]/.test(t)) t = t[0].toUpperCase() + t.slice(1);
    return t + '\n\n' + RODAPE;
  }

  Object.assign(ICN, {
    cp_mega: '<path d="M3 11v2a1 1 0 0 0 1 1h2l5 4V6L6 10H4a1 1 0 0 0-1 1z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/>',
    cp_pausa: '<rect x="6" y="5" width="4" height="14" rx="1"/><rect x="14" y="5" width="4" height="14" rx="1"/>',
    cp_play: '<path d="M7 4v16l13-8z"/>',
    cp_parar: '<rect x="5" y="5" width="14" height="14" rx="2"/>',
    cp_bloq: '<circle cx="12" cy="12" r="9"/><path d="m5.6 5.6 12.8 12.8"/>',
    cp_lista: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>'
  });
  const st = D.createElement('style');
  st.textContent = `.cp27{display:flex;flex-direction:column;gap:14px;padding:14px 18px 22px}.cp27 .cp-top{display:flex;gap:10px;align-items:center;flex-wrap:wrap}.cp27 .cp-top p{margin:0;flex:1;min-width:260px}
.cp27-av{border:1px solid #F1D58A;background:#FFFBEB;border-radius:12px;padding:10px 12px;font-size:13px}.cp27-av.bad{border-color:#F4C7C3;background:#FFF7F6}html.ar-esc .cp27-av{background:transparent}
.cp27-c{border:1px solid var(--line2,#E7E6EF);border-radius:14px;padding:14px 16px;background:var(--card,#fff)}.cp27-c h4{margin:0;font-size:15px;display:flex;gap:8px;align-items:center;flex-wrap:wrap}
.cp27-c .cp-sub{color:var(--mut);font-size:12.5px;margin-top:3px}.cp27-c .cp-acs{display:flex;gap:6px;flex-wrap:wrap;margin-top:10px}
.cp27-bar{height:8px;border-radius:99px;background:var(--line2,#EEE);overflow:hidden;margin-top:10px}.cp27-bar i{display:block;height:100%;background:var(--pri,#2B4BF2);border-radius:99px}
.cp27-n{display:flex;gap:14px;flex-wrap:wrap;font-size:12.5px;margin-top:6px;color:var(--mut)}.cp27-n b{color:var(--txt,inherit)}
.cp27-st{font-size:11.5px;font-weight:700;padding:2px 9px;border-radius:99px;background:#EFEEF5;color:var(--mut)}.cp27-st.ok{background:#E6F6EC;color:#14753B}.cp27-st.warn{background:#FDF0E1;color:#A1520B}.cp27-st.bad{background:#FDE8E8;color:#B42318}
.cp27-g{display:grid;gap:6px}.cp27-g label{display:flex;gap:10px;align-items:center;border:1px solid var(--line2,#E7E6EF);border-radius:10px;padding:9px 11px;cursor:pointer;font-size:13.5px}.cp27-g label.on{border-color:var(--pri,#2B4BF2);background:var(--pri-s,#EEF1FF)}
.cp27-g label small{color:var(--mut);display:block}.cp27-g label .q{margin-left:auto;font-weight:700}.cp27-g label.zero{opacity:.55}
.cp27-f{display:grid;gap:10px;margin-top:12px}.cp27-f .row2{display:grid;grid-template-columns:1fr 1fr;gap:10px}.cp27-f label.lb{font-size:12.5px;font-weight:600;color:var(--mut);display:block;margin-bottom:4px}
.cp27-f textarea{min-height:110px;width:100%;box-sizing:border-box}.cp27-chips{display:flex;gap:6px;flex-wrap:wrap;margin-top:6px}
.cp27-pv{white-space:pre-wrap;font-size:13px;background:#E7F8EA;color:#0F2A16;border-radius:12px 12px 12px 4px;padding:10px 12px;max-width:440px}html.ar-esc .cp27-pv{background:#1F3B2A;color:#E7F8EA}
.cp27-ls{max-height:220px;overflow:auto;border:1px solid var(--line2,#E7E6EF);border-radius:10px}.cp27-ls label{display:flex;gap:8px;align-items:center;padding:6px 10px;border-bottom:1px solid var(--line2,#F0F0F4);font-size:13px}.cp27-ls label:last-child{border-bottom:0}.cp27-ls label span{color:var(--mut);margin-left:auto;font-size:12px}
.cp27-dl{max-height:420px;overflow:auto}.cp27-dl table{width:100%;border-collapse:collapse;font-size:13px}.cp27-dl td,.cp27-dl th{padding:6px 8px;border-bottom:1px solid var(--line2,#F0F0F4);text-align:left}
.pf-cp27{font-size:12.5px;margin-top:8px;display:flex;gap:6px;align-items:center;flex-wrap:wrap}.pf-cp27 .pill{gap:4px}
@media (max-width:700px){.cp27-f .row2{grid-template-columns:1fr}}`;
  D.head.appendChild(st);

  /* ---------- dados ---------- */
  const CP = { camps: [], sem: {}, ouvindo: false, semRegras: false, saude: null };
  function ouvir() {
    if (CP.ouvindo || !FB || !FB.db || !C.user) return; CP.ouvindo = true;
    FB.db.collection('waCampanhas').orderBy('criadoEm', 'desc').limit(40).onSnapshot(s => { CP.camps = s.docs.map(d => ({ id: d.id, ...d.data() })); CP.semRegras = false; repintar(); }, e => { if (/permission/i.test(e.code || e.message || '')) { CP.semRegras = true; repintar(); } });
    FB.db.collection('waSemEnvios').limit(3000).onSnapshot(s => { const m = {}; s.docs.forEach(d => { m[d.id] = { id: d.id, ...d.data() }; }); CP.sem = m; repintar(); if (C.sel && typeof desenharPerfil === 'function' && $('#pf')) fx(desenharPerfil); }, nada);
  }
  const vivo = setInterval(() => { if (C.user) ouvir(); }, 1500);
  W.addEventListener('beforeunload', () => clearInterval(vivo));
  const semEnvio = num => variantes(num).some(v => CP.sem[v]);
  W.crmCampSemEnvio = semEnvio;

  /* ---------- grupos ---------- */
  const fidAtiva = t => !!(t && t.fidelidade && !t.fidelidade.encerradaEm && t.fidelidade.fim);
  async function carregarSaude() {
    if (CP.saude && Date.now() - CP.saude.lido < 60e3) return CP.saude;
    try { const s = await FB.db.doc('plataforma/saudeCli').get(); CP.saude = { lido: Date.now(), ...(s.exists ? s.data() : {}) }; } catch (e) { CP.saude = { lido: Date.now(), empresas: {} }; }
    return CP.saude;
  }
  // dias sem o RH entrar (pela última medida da Saúde do cliente)
  function diasSemUso(t) {
    const sc = CP.saude || {}, x = (sc.empresas || {})[t.id]; if (!x || !sc.em) return null;
    const desde = Math.max(0, Math.floor((Date.now() - (+sc.em || ms(sc.em))) / 864e5));
    if (x.ur) return Math.floor((Date.now() - ms(x.ur)) / 864e5);
    const f = (x.f || []).join(' | ');
    if (/nunca entrou/i.test(f)) return 999;
    const m = f.match(/(?:sem entrar|entrou) há (\d+) dias/i); if (m) return +m[1] + desde;
    return typeof x.u === 'number' && x.u >= 17 ? desde : null; // uso alto na medida: entrou há pouco
  }
  function ativos() { const h = hoje(); return (C.tenants || []).filter(t => t && t.id && !t.robo && !t.bloqueado && !t.suspenso && (!t.expira || t.expira >= h)); }
  function grupos(fidDias = 30) {
    const h = hoje(), lim = somaDias(h, fidDias), A = ativos();
    const pl = k => A.filter(t => !t.trial && String(t.plano || '') === k);
    return [
      { k: 'teste', rot: 'Em teste grátis', d: 'Empresas no teste de 7 dias que ainda não contrataram', l: A.filter(t => t.trial), fila: 'vendas' },
      { k: 'essencial', rot: 'Plano Ponto Essencial', d: 'Clientes pagantes do Ponto Essencial', l: pl('essencial'), fila: 'vendas' },
      { k: 'profissional', rot: 'Plano Profissional', d: 'Clientes pagantes do Profissional', l: pl('profissional'), fila: 'vendas' },
      { k: 'empresa', rot: 'Plano Empresarial', d: 'Clientes pagantes do Empresarial', l: pl('empresa'), fila: 'vendas' },
      { k: 'fid', rot: `Fidelidade vencendo em até ${fidDias} dias`, d: 'Plano Fidelidade que termina logo (para renovar)', l: A.filter(t => fidAtiva(t) && String(t.fidelidade.fim).slice(0, 10) >= h && String(t.fidelidade.fim).slice(0, 10) <= lim), fila: 'vendas' },
      { k: 'semuso', rot: 'Sem uso há 7 dias ou mais', d: 'O RH não entra no sistema há 7 dias ou mais (pela última medida da Saúde do cliente)', l: A.filter(t => { const n = diasSemUso(t); return n != null && n >= 7; }), fila: 'rh' },
      { k: 'todos', rot: 'Todos os clientes ativos', d: 'Teste grátis e pagantes, sem bloqueados', l: A, fila: 'vendas' }
    ];
  }
  function destinosDe(lista) {
    const vistos = new Set(), ok = [], semTel = [], sair = [];
    lista.forEach(t => { const n = numDe(t.telefone); if (!n) return semTel.push(t); if (vistos.has(n)) return; vistos.add(n); if (semEnvio(n)) return sair.push(t); ok.push({ numero: n, nome: t.responsavel || '', empresa: t.nome || '', tid: t.id }); });
    return { ok, semTel, sair };
  }

  /* ---------- tela ---------- */
  function pagina(c) {
    ouvir();
    c.innerHTML = `<div class="cp27" id="cp27"></div>`; repintar();
  }
  function avisos() {
    const l = [];
    if (CP.semRegras) l.push(['bad', 'Falta colar as regras novas do Firebase (item 2 do pacote COLAR-TUDO mais novo). Sem elas não dá para criar nem ver as mensagens para grupo.']);
    if (!versaoOk()) l.push(['', `O programa do WhatsApp ${C.web && C.web.versao ? 'está na versão ' + esc(C.web.versao) : 'ainda não está ligado'}. A mensagem para grupo só sai com a versão ${VERSAO_MIN}, que já está no GitHub (repositório nexum-whatsapp). Até lá, a mensagem fica esperando.`]);
    else if ((C.web || {}).status !== 'conectado') l.push(['', 'O WhatsApp está desconectado. O envio continua sozinho quando ele conectar.']);
    return l.map(([k, t]) => `<div class="cp27-av ${k}">${t}</div>`).join('');
  }
  function repintar() {
    const box = $('#cp27'); if (!box) return;
    const nSem = Object.keys(CP.sem).length;
    box.innerHTML = `<div class="cp-top"><p class="hint">Mande a mesma mensagem, com o nome de cada um, para um grupo de clientes. O envio sai devagar, uma de cada vez, porque o WhatsApp por QR code não é oficial e disparos rápidos podem bloquear o número.</p>
      ${pode() ? `<button class="btn" id="cp27-nova" type="button">${I('cp_mega')}Nova mensagem para grupo</button>` : ''}<button class="btn sec" id="cp27-sem" type="button">${I('cp_bloq')}Não querem receber${nSem ? ` (${nSem})` : ''}</button></div>
      ${avisos()}
      ${CP.camps.length ? CP.camps.map(cartao).join('') : `<div class="cp27-c"><p class="hint" style="margin:0">Nenhuma mensagem para grupo ainda.${pode() ? ' Toque em "Nova mensagem para grupo" para começar.' : ''}</p></div>`}`;
    const nv = $('#cp27-nova', box); if (nv) nv.onclick = () => nova();
    $('#cp27-sem', box).onclick = () => listaSem();
    $$('[data-cpa]', box).forEach(b => b.onclick = () => acao(b.dataset.cpa, b.dataset.id));
  }
  function ritmoTxt(r) { r = r || {}; return `até ${+r.porHora || 20} por hora e ${+r.porDia || 100} por dia, das ${+r.ini || 9}h às ${+r.fim || 18}h${r.sabado ? ', sábado até 13h' : ', de segunda a sexta'}`; }
  function cartao(x) {
    const s = ST[x.status] || [x.status || '—', ''], tot = +x.total || 0, env = +x.enviados || 0, fila = Math.max(0, (+x.enfileirados || 0) - env - (+x.erros || 0)), pul = +x.pulados || 0, er = +x.erros || 0;
    const feitos = env + pul + er, pct = tot ? Math.min(100, Math.round(feitos / tot * 100)) : 0, falta = Math.max(0, tot - feitos - fila);
    const acs = !pode() ? [] : x.status === 'rascunho' ? [['iniciar', 'cp_play', 'Começar o envio', ''], ['ver', 'cp_lista', 'Ver a lista', 'sec'], ['cancelar', 'cp_parar', 'Cancelar', 'sec']]
      : x.status === 'enviando' ? [['pausar', 'cp_pausa', 'Pausar', 'sec'], ['ver', 'cp_lista', 'Ver a lista', 'sec'], ['cancelar', 'cp_parar', 'Cancelar o resto', 'sec']]
      : x.status === 'pausada' ? [['continuar', 'cp_play', 'Continuar', ''], ['ver', 'cp_lista', 'Ver a lista', 'sec'], ['cancelar', 'cp_parar', 'Cancelar o resto', 'sec']] : [['ver', 'cp_lista', 'Ver a lista', 'sec']];
    const prev = falta && x.status === 'enviando' ? ` · faltam ${falta}, cerca de ${Math.ceil(falta / Math.max(1, +((x.ritmo || {}).porHora) || 20))} hora(s) de envio` : '';
    return `<div class="cp27-c" data-camp="${esc(x.id)}"><h4>${esc(x.nome || 'Mensagem para grupo')}<span class="cp27-st ${s[1]}">${s[0]}</span></h4>
      <div class="cp-sub">${esc((x.grupo && x.grupo.rot) || '')} · ${tot} cliente${tot === 1 ? '' : 's'} · ${ritmoTxt(x.ritmo)} · criada por ${esc(x.criadoPor || '')} em ${fd(String(x.criadoEm || '').slice(0, 10))}${prev}</div>
      ${x.status === 'pausada' && x.pausaMotivo ? `<div class="cp27-av" style="margin-top:8px">${esc(x.pausaMotivo)}</div>` : ''}
      <div class="cp27-bar"><i style="width:${pct}%"></i></div>
      <div class="cp27-n"><span><b>${env}</b> enviadas</span>${fila ? `<span><b>${fila}</b> saindo agora</span>` : ''}<span><b>${pul}</b> puladas</span><span><b>${er}</b> com erro</span>${falta ? `<span><b>${falta}</b> esperando a vez</span>` : ''}</div>
      ${acs.length ? `<div class="cp-acs">${acs.map(([a, ic, n, k]) => `<button type="button" class="btn sm ${k}" data-cpa="${a}" data-id="${esc(x.id)}">${I(ic)}${n}</button>`).join('')}</div>` : ''}</div>`;
  }
  function erroRegras(e) { return /permission/i.test((e && (e.code || e.message)) || '') ? 'Falta colar as regras novas do Firebase (item 2 do pacote COLAR-TUDO mais novo).' : (e && (e.code || e.message)) || 'erro'; }
  async function acao(a, id) {
    const x = CP.camps.find(c => c.id === id); if (!x) return;
    const ref = FB.db.collection('waCampanhas').doc(id), em = agora();
    try {
      if (a === 'ver') return verLista(x);
      if (a === 'iniciar') {
        if (!(await confirmar(`Começar a mandar "${x.nome}" para ${x.total} cliente(s)? Sai uma de cada vez, ${ritmoTxt(x.ritmo)}. Dá para pausar a qualquer hora.`, { titulo: 'Começar o envio', sim: 'Começar o envio' }))) return;
        await ref.update({ status: 'enviando', iniciadaEm: em, iniciadaPor: C.nome || '', atualizadoEm: em }); toast('Envio começou. Acompanhe por aqui.'); fx(registrarLogCp, `Começou a mensagem para grupo "${x.nome}" (${x.total} clientes)`);
      } else if (a === 'pausar') { await ref.update({ status: 'pausada', pausadaEm: em, pausadaPor: C.nome || '', pausaMotivo: '', atualizadoEm: em }); toast('Pausada. Nenhuma nova mensagem sai até continuar.'); }
      else if (a === 'continuar') { await ref.update({ status: 'enviando', pausaMotivo: '', errosSeguidos: 0, atualizadoEm: em }); toast('Envio continua.'); }
      else if (a === 'cancelar') {
        if (!(await confirmar(`Cancelar "${x.nome}"? Quem ainda não recebeu não vai receber. As que já saíram não voltam.`, { titulo: 'Cancelar o envio', sim: 'Cancelar o envio', perigo: true }))) return;
        await ref.update({ status: 'cancelada', canceladaEm: em, canceladaPor: C.nome || '', atualizadoEm: em }); toast('Cancelada.'); fx(registrarLogCp, `Cancelou a mensagem para grupo "${x.nome}"`);
      }
    } catch (e) { toast('Não foi possível: ' + erroRegras(e), true); }
  }
  function registrarLogCp(t) { if (AR.registrarLog) AR.registrarLog(t); }
  async function verLista(x) {
    let l = [];
    try { const s = await FB.db.collection('waCampanhas').doc(x.id).collection('destinos').limit(MAX_LISTA).get(); l = s.docs.map(d => ({ id: d.id, ...d.data() })).sort((a, b) => (+a.ordem || 0) - (+b.ordem || 0)); } catch (e) { return toast('Não foi possível abrir a lista: ' + erroRegras(e), true); }
    const SD = { pendente: 'Esperando a vez', fila: 'Saindo agora', enviado: 'Enviada', erro: 'Erro', pulado: 'Pulada' };
    modal(`Lista: ${x.nome || 'Mensagem para grupo'}`, `<div class="cp27-dl"><table><thead><tr><th>Cliente</th><th>WhatsApp</th><th>Situação</th></tr></thead><tbody>${l.map(d => `<tr><td>${esc(d.nome || '')}<br><small class="hint">${esc(d.empresa || '')}</small></td><td>${esc(fmtTel(d.numero))}</td><td>${esc(SD[d.status] || d.status || '')}${d.motivo ? `<br><small class="hint">${esc(d.motivo)}</small>` : ''}</td></tr>`).join('')}</tbody></table></div>
      <p class="hint">Texto que sai (com o nome de cada um):</p><div class="cp27-pv">${esc(montarTexto(x.texto, l[0] || {}))}</div>`, { largo: true, foot: '<button class="btn sec" data-close>Fechar</button>' });
  }

  /* ---------- nova mensagem ---------- */
  async function nova() {
    if (!pode()) return toast('Só a proprietária, o Coordenador e o Comercial mandam mensagem para grupo.', true);
    if (CP.semRegras) return toast('Falta colar as regras novas do Firebase (item 2 do pacote COLAR-TUDO mais novo).', true);
    await carregarSaude();
    const E = { g: 'teste', fid: 30, tirar: new Set(), ritmo: 'normal' };
    const PADRAO = { teste: 'Olá, {nome}! Aqui é da NEXUM. Como está o teste do NEXUM RH na {empresa}? Se quiser, eu te mostro em 15 minutos como deixar tudo pronto para usar no dia a dia.', fid: 'Olá, {nome}! O Plano Fidelidade da {empresa} termina em breve. Quer que eu te mande as condições para renovar com o mesmo desconto?', semuso: 'Olá, {nome}! Vimos que o RH da {empresa} não entra no NEXUM RH há alguns dias. Ficou alguma dúvida? Posso te ajudar por aqui.' };
    const m = modal('Nova mensagem para grupo', `<div id="cp27-n"></div>`, { largo: true, foot: `<span class="hint" id="cp27-res" style="margin-right:auto"></span><button class="btn sec" data-close>Fechar</button><button class="btn sec" id="cp27-salvar" type="button">Salvar sem enviar</button><button class="btn" id="cp27-ir" type="button">${I('cp_play')}Começar o envio</button>` });
    const box = $('#cp27-n', m);
    let texto = PADRAO.teste, nome = '', fila = 'vendas', sab = false, editouTexto = false, editouNome = false, editouFila = false;
    function atual() { const g = grupos(E.fid).find(x => x.k === E.g); const d = destinosDe(g.l); return { g, d, lista: d.ok.filter(x => !E.tirar.has(x.numero)) }; }
    function pintar() {
      const gs = grupos(E.fid), { g, d, lista } = atual();
      if (!editouNome) nome = `${g.rot} · ${fd(hoje())}`;
      if (!editouFila) fila = g.fila;
      if (!editouTexto) texto = PADRAO[g.k] || 'Olá, {nome}! ';
      const semMedida = g.k === 'semuso' && !(CP.saude && CP.saude.em);
      const r = RITMOS[E.ritmo], horas = Math.ceil(lista.length / r.porHora), dias = Math.ceil(lista.length / r.porDia);
      box.innerHTML = `<b style="display:block;margin-bottom:6px">1. Para quem</b><div class="cp27-g">${gs.map(x => { const q = destinosDe(x.l).ok.length; return `<label class="${x.k === E.g ? 'on' : ''} ${q ? '' : 'zero'}"><input type="radio" name="cp27g" value="${x.k}" ${x.k === E.g ? 'checked' : ''}><span>${esc(x.rot)}<small>${esc(x.d)}</small></span><span class="q">${q}</span></label>`; }).join('')}</div>
        ${E.g === 'fid' ? `<div style="margin-top:6px"><label class="lb" for="cp27-fd">Vencendo em até</label><select class="inp" id="cp27-fd">${[15, 30, 60, 90].map(n => `<option value="${n}" ${n === E.fid ? 'selected' : ''}>${n} dias</option>`).join('')}</select></div>` : ''}
        ${semMedida ? '<div class="cp27-av" style="margin-top:8px">A Saúde do cliente ainda não foi medida, então não dá para saber quem está sem uso. A proprietária mede em Clientes > Saúde do cliente.</div>' : ''}
        <p class="hint" style="margin:8px 0 0">${d.sair.length ? `${d.sair.length} pediram para não receber e ficaram de fora. ` : ''}${d.semTel.length ? `${d.semTel.length} sem WhatsApp no cadastro. ` : ''}${lista.length > MAX_LISTA ? `A lista tem mais de ${MAX_LISTA}: só os primeiros ${MAX_LISTA} entram.` : ''}</p>
        ${d.ok.length ? `<details style="margin-top:6px"><summary class="hint" style="cursor:pointer">Ver e tirar clientes da lista (${lista.length} de ${d.ok.length})</summary><div class="cp27-ls">${d.ok.map(x => `<label><input type="checkbox" data-cpt="${esc(x.numero)}" ${E.tirar.has(x.numero) ? '' : 'checked'}>${esc(x.empresa)}<span>${esc(pnome(x.nome))} · ${esc(fmtTel(x.numero))}</span></label>`).join('')}</div></details>` : ''}
        <div class="cp27-f"><b style="display:block;margin-top:6px">2. Mensagem</b>
          <div><label class="lb" for="cp27-t">Texto (o nome e a empresa de cada um entram sozinhos)</label><textarea class="inp" id="cp27-t" maxlength="1200">${esc(texto)}</textarea>
            <div class="cp27-chips"><button type="button" class="btn ghost sm" data-cpi="{nome}">+ nome</button><button type="button" class="btn ghost sm" data-cpi="{empresa}">+ empresa</button></div></div>
          <div><label class="lb">Como chega para ${esc(lista[0] ? pnome(lista[0].nome) || 'o cliente' : 'o cliente')}</label><div class="cp27-pv" id="cp27-pv">${esc(montarTexto(texto, lista[0] || { nome: 'Ana', empresa: 'Empresa Exemplo' }))}</div><small class="hint">A última linha sempre vai, para o cliente poder pedir para não receber mais.</small></div>
          <div class="row2"><div><label class="lb" for="cp27-nm">Nome da mensagem (só a equipe vê)</label><input class="inp" id="cp27-nm" maxlength="80" value="${esc(nome)}"></div>
            <div><label class="lb" for="cp27-fl">Quando o cliente responder, a conversa vai para</label><select class="inp" id="cp27-fl">${FILAS_R.map(([k, n]) => `<option value="${k}" ${k === fila ? 'selected' : ''}>${n}</option>`).join('')}</select></div></div>
          <b style="display:block;margin-top:6px">3. Ritmo do envio</b>
          <div class="row2"><div><label class="lb" for="cp27-r">Velocidade</label><select class="inp" id="cp27-r">${Object.entries(RITMOS).map(([k, x]) => `<option value="${k}" ${k === E.ritmo ? 'selected' : ''}>${x.rot}</option>`).join('')}</select></div>
            <div><label class="lb">Horário</label><label style="display:flex;gap:8px;align-items:center;font-size:13px;margin-top:8px"><input type="checkbox" id="cp27-sab" ${sab ? 'checked' : ''}>De segunda a sexta, das 9h às 18h, e também sábado até 13h</label></div></div>
          <p class="hint" style="margin:0">${lista.length ? `${lista.length} mensage${lista.length === 1 ? 'm' : 'ns'}: cerca de ${horas} hora${horas === 1 ? '' : 's'} de envio${dias > 1 ? `, em ${dias} dias de horário comercial` : ''}. Uma de cada vez, com intervalo sorteado entre ${r.minSeg} segundos e ${Math.round(r.maxSeg / 60 * 10) / 10} minutos. Nunca no domingo.` : 'Ninguém neste grupo para receber.'}</p>
        </div>`;
      $$('input[name="cp27g"]', box).forEach(x => x.onchange = () => { E.g = x.value; E.tirar.clear(); pintar(); });
      const fdSel = $('#cp27-fd', box); if (fdSel) fdSel.onchange = () => { E.fid = +fdSel.value; E.tirar.clear(); pintar(); };
      $$('[data-cpt]', box).forEach(x => x.onchange = () => { if (x.checked) E.tirar.delete(x.dataset.cpt); else E.tirar.add(x.dataset.cpt); resumo(); const det = x.closest('details'); pintar(); const nd = $('details', box); if (det && nd) nd.open = true; });
      const ta = $('#cp27-t', box);
      ta.oninput = () => { texto = ta.value; editouTexto = true; $('#cp27-pv', box).textContent = montarTexto(texto, atual().lista[0] || { nome: 'Ana', empresa: 'Empresa Exemplo' }); };
      $$('[data-cpi]', box).forEach(b => b.onclick = () => { const s = ta.selectionStart ?? ta.value.length; ta.value = ta.value.slice(0, s) + b.dataset.cpi + ta.value.slice(ta.selectionEnd ?? s); ta.focus(); ta.oninput(); });
      $('#cp27-nm', box).oninput = e => { nome = e.target.value; editouNome = true; };
      $('#cp27-fl', box).onchange = e => { fila = e.target.value; editouFila = true; };
      $('#cp27-r', box).onchange = e => { E.ritmo = e.target.value; pintar(); };
      $('#cp27-sab', box).onchange = e => { sab = e.target.checked; };
      resumo();
    }
    function resumo() { const { lista } = atual(), el = $('#cp27-res', m); if (el) el.textContent = `${Math.min(lista.length, MAX_LISTA)} cliente${lista.length === 1 ? '' : 's'} na lista`; const b = $('#cp27-ir', m); if (b) b.disabled = !lista.length; const s2 = $('#cp27-salvar', m); if (s2) s2.disabled = !lista.length; }
    pintar();
    const salvar = async (comecar) => {
      const { g, lista } = atual(), l = lista.slice(0, MAX_LISTA);
      if (!l.length) return toast('Ninguém na lista.', true);
      if (!String(texto).trim() || String(texto).trim().length < 5) return toast('Escreva a mensagem.', true);
      const r = RITMOS[E.ritmo], ritmo = { porHora: r.porHora, porDia: r.porDia, minSeg: r.minSeg, maxSeg: r.maxSeg, ini: 9, fim: 18, sabado: !!sab };
      if (comecar && !(await confirmar(`Mandar para ${l.length} cliente(s), uma de cada vez, ${ritmoTxt(ritmo)}? Dá para pausar ou cancelar a qualquer hora.`, { titulo: 'Começar o envio', sim: 'Começar o envio' }))) return;
      const bts = $$('#cp27-ir, #cp27-salvar', m); bts.forEach(b => b.disabled = true);
      try {
        const em = agora(), ref = FB.db.collection('waCampanhas').doc();
        await ref.set({ nome: String(nome || g.rot).slice(0, 80), grupo: { k: g.k, rot: g.rot, ...(g.k === 'fid' ? { dias: E.fid } : {}) }, texto: String(texto).trim().slice(0, 1200), filaResp: fila, ritmo, status: 'rascunho', total: l.length, enviados: 0, enfileirados: 0, pulados: 0, erros: 0, criadoPor: C.nome || '', criadoPorEmail: String(C.user.email || '').toLowerCase(), criadoEm: em, atualizadoEm: em });
        for (let i = 0; i < l.length; i += 400) { const b = FB.db.batch(); l.slice(i, i + 400).forEach((x, k) => b.set(ref.collection('destinos').doc(x.numero), { numero: x.numero, nome: String(x.nome).slice(0, 80), empresa: String(x.empresa).slice(0, 100), tid: String(x.tid || ''), ordem: i + k, status: 'pendente' })); await b.commit(); }
        if (comecar) await ref.update({ status: 'enviando', iniciadaEm: agora(), iniciadaPor: C.nome || '', atualizadoEm: agora() });
        fechar(); toast(comecar ? 'Envio começou. Sai devagar, uma de cada vez.' : 'Salva. Toque em "Começar o envio" quando quiser.');
        fx(registrarLogCp, `${comecar ? 'Começou' : 'Salvou'} a mensagem para grupo "${nome}" (${l.length} clientes)`);
        if (C.view !== 'a:au-camp') fx(() => (W.crmClIr || AR.ir)('a:au-camp'));
      } catch (e) { bts.forEach(b => b.disabled = false); toast('Não foi possível salvar: ' + erroRegras(e), true); }
    };
    $('#cp27-ir', m).onclick = () => salvar(true);
    $('#cp27-salvar', m).onclick = () => salvar(false);
  }
  W.crmCampNova = nova;

  /* ---------- quem não quer receber ---------- */
  function listaSem() {
    const l = Object.values(CP.sem).sort((a, b) => String(b.em || '').localeCompare(String(a.em || '')));
    const nomeDe = n => { const c = (C.wa || []).find(x => variantes(n).includes(soD(x.numero))); const t = (C.tenants || []).find(x => numDe(x.telefone) && variantes(n).includes(numDe(x.telefone))); return (t && t.nome) || (c && c.nome) || ''; };
    modal('Não querem receber mensagem para grupo', `<p class="hint" style="margin-top:0">Quem responde SAIR entra aqui sozinho. Estes números ficam fora de toda mensagem para grupo. O atendimento normal continua.</p>
      <div class="row" style="gap:8px;align-items:flex-end;flex-wrap:wrap;margin-bottom:10px"><div style="flex:1;min-width:180px"><label class="lb" for="cp27-sn" style="font-size:12.5px;font-weight:600;color:var(--mut)">Acrescentar um número</label><input class="inp" id="cp27-sn" placeholder="(45) 99999-0000" inputmode="tel"></div><button class="btn sec" id="cp27-sa" type="button">Acrescentar</button></div>
      <div class="cp27-dl"><table><thead><tr><th>WhatsApp</th><th>Quem</th><th>Quando</th><th></th></tr></thead><tbody>${l.length ? l.map(x => `<tr><td>${esc(fmtTel(x.numero || x.id))}<br><small class="hint">${esc(nomeDe(x.numero || x.id))}</small></td><td>${x.origem === 'cliente' ? 'O cliente respondeu SAIR' : 'Equipe' + (x.por ? ': ' + esc(x.por) : '')}</td><td>${esc(fd(String(x.em || '').slice(0, 10)))}</td><td>${dono() ? `<button class="btn ghost sm" data-cpv="${esc(x.id)}" type="button">Voltar a receber</button>` : ''}</td></tr>`).join('') : '<tr><td colspan="4" class="hint">Ninguém ainda.</td></tr>'}</tbody></table></div>`,
    { largo: true, foot: '<button class="btn sec" data-close>Fechar</button>', onMount: md => {
      $('#cp27-sa', md).onclick = async () => { const n = numDe($('#cp27-sn', md).value); if (!n) return toast('Número inválido. Use DDD e número.', true); if (await marcarSem(n)) listaSem(); };
      $$('[data-cpv]', md).forEach(b => b.onclick = async () => { if (await voltarReceber(b.dataset.cpv)) listaSem(); });
    } });
  }
  async function marcarSem(n, conv) {
    if (semEnvio(n)) { toast('Este número já está na lista de quem não quer receber.'); return true; }
    try { await FB.db.collection('waSemEnvios').doc(n).set({ numero: n, em: agora(), origem: 'equipe', por: C.nome || '', ...(conv ? { conv } : {}) }); toast('Pronto: este número não recebe mais mensagem para grupo.'); return true; }
    catch (e) { toast('Não foi possível: ' + erroRegras(e), true); return false; }
  }
  async function voltarReceber(id) {
    if (!dono()) return false;
    if (!(await confirmar('Este número volta a receber mensagem para grupo. Faça isso só se o próprio cliente pediu.', { titulo: 'Voltar a receber', sim: 'Voltar a receber' }))) return false;
    try { await Promise.all(variantes(id).filter(v => CP.sem[v]).map(v => FB.db.collection('waSemEnvios').doc(v).delete())); toast('Pronto: volta a receber.'); return true; }
    catch (e) { toast('Não foi possível: ' + erroRegras(e), true); return false; }
  }
  W.crmCampSemLista = listaSem;

  /* perfil da conversa: mostra e muda "não recebe mensagem para grupo" */
  if (typeof desenharPerfil === 'function') {
    const _p = desenharPerfil;
    desenharPerfil = function () {
      const r = _p.apply(this, arguments);
      fx(() => {
        const el = $('#pf'), i = typeof atual === 'function' ? atual() : null; if (!el || !i || i.canal !== 'wa' || $('#pf-cp27', el) || CP.semRegras) return;
        const n = numDe(i.tel); if (!n) return; const sec = [...el.querySelectorAll('.pf-sec')].find(s => /Contato/.test((s.querySelector('h4') || {}).textContent || '')); if (!sec) return;
        const sem = semEnvio(n) || (i.raw && i.raw.semEnvios), camp = i.raw && i.raw.campanha;
        sec.insertAdjacentHTML('beforeend', `<div class="pf-cp27" id="pf-cp27">${sem ? `<span class="pill">${I('cp_bloq')}Não recebe mensagem para grupo</span>${dono() ? '<button type="button" class="btn ghost sm" id="pf-cp27-v">Voltar a receber</button>' : ''}` : `<button type="button" class="btn ghost sm" id="pf-cp27-s">${I('cp_bloq')}Não mandar mensagem para grupo</button>`}${camp && camp.nome ? `<small class="hint" style="width:100%">Recebeu a mensagem para grupo "${esc(camp.nome)}" em ${esc(fd(String(camp.em || '').slice(0, 10)))}.</small>` : ''}</div>`);
        const s = $('#pf-cp27-s', el); if (s) s.onclick = () => marcarSem(n, i.id);
        const v = $('#pf-cp27-v', el); if (v) v.onclick = () => voltarReceber(n);
      });
      return r;
    };
  }

  /* ---------- onde abre ---------- */
  { const a = ABAS.auto; ABAS.auto = () => { const l = a(); const k = l.findIndex(x => x[0] === 'a:au-reg'); l.splice(k + 1, 0, ['a:au-camp', 'Mensagem para grupo']); return l; }; }
  EXT.PAG['a:au-camp'] = c => pagina(c);
  // menu do visual clássico: grupo Gestão
  if (typeof desenharNav === 'function') {
    const _n = desenharNav;
    desenharNav = function () {
      const r = _n.apply(this, arguments);
      fx(() => { const g = $('#cl-gst'); if (!g || $('[data-cp27nav]', g)) return; const t = $('[data-clg="-todas"]', g); const b = D.createElement('button'); b.type = 'button'; b.dataset.cp27nav = '1'; b.className = C.view === 'a:au-camp' ? 'on' : ''; b.innerHTML = `${I('cp_mega')}<span>Mensagem para grupo</span>`; b.onclick = () => { const nav = $('#nav'); if (nav) nav.classList.remove('aberto'); (W.crmClIr || AR.ir)('a:au-camp'); }; if (t) t.before(b); else g.appendChild(b); });
      return r;
    };
  }
})();
