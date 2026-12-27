/* CRM NEXUM, 27/12/2026: trabalho em equipe.
   1. Rodízio automático das conversas: as conversas e os leads novos, sem responsável, vão para quem está
      Disponível na fila, primeiro para quem tem menos atendimentos abertos e, no empate, para quem recebeu há mais tempo.
      Quem distribui é o CRM aberto de uma pessoa da própria fila (sempre a mesma, pela ordem do código da conta),
      com transação: a conversa nunca vai para duas pessoas. Configuração em plataforma/crm.rodizio.
   2. Pausa com motivo (almoço, reunião, treinamento, pausa rápida ou outra) e hora para acabar. Em pausa a pessoa sai do
      rodízio; quando a hora chega, o CRM dela volta sozinho para Disponível. Fica em plataforma/presenca (o próprio uid).
   3. Retorno agendado: a janela lê na conversa o "me chama segunda às 10h" e já sugere a data; guarda a mensagem pronta.
      Na hora, o lembrete abre a conversa com a mensagem no campo e a conversa sobe para o topo da lista até o retorno ser feito
      (responder a conversa conclui o retorno sozinho).
   4. Passagem de turno: a IA monta o resumo do que ficou aberto, do que foi prometido aos clientes e dos retornos marcados.
      Fica em plataforma/crm.turnos (últimos 10 dias) e aparece para quem entra no próximo turno.
   5. Produtividade: atendimentos, primeira resposta, tempo até resolver e nota, por pessoa. Cada um vê os seus; a proprietária
      e o coordenador veem todos. A primeira resposta de cada atendimento passa a ser gravada na conversa (campo resp1).
   Voltar: tirar a linha <script src="crm-equipe-27dez.js"> do crm.html. Classes com prefixo rz27-. Expõe window.CRM_EQ27. */
(function () {
  'use strict';
  if (window.CRM_EQ27) return;
  const W = window, D = document;
  const eng = e => { try { self.__eng && self.__eng(e); } catch (x) { } };
  const fx = f => { try { return f(); } catch (e) { eng(e); } };
  const lo = s => String(s || '').toLowerCase().trim();
  const meuEmail = () => lo(C.user && C.user.email);
  const ehCoord = () => (typeof dono === 'function' && dono()) || (typeof coord === 'function' && coord());
  const LS = { get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } } };
  const hora = s => s ? new Date(s).toLocaleTimeString('pt-BR').slice(0, 5) : '';
  const diaHora = s => { if (!s) return ''; const d = new Date(s), h = new Date(), am = new Date(h.getTime() + 864e5); const hh = hora(s); if (d.toDateString() === h.toDateString()) return 'hoje às ' + hh; if (d.toDateString() === am.toDateString()) return `amanhã (${d.toLocaleDateString('pt-BR', { weekday: 'long' }).split('-')[0]}) às ` + hh; return d.toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit', month: '2-digit' }).replace('.', '') + ' às ' + hh; };
  const localInput = d => new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 16);
  const pnome = i => String((i && i.nome) || '').trim().split(/\s+/)[0] || '';

  Object.assign(ICN, {
    rz27_roda: '<path d="M21 12a9 9 0 0 1-15.5 6.2"/><path d="M3 12A9 9 0 0 1 18.5 5.8"/><path d="M18 2v4h-4M6 22v-4h4"/>',
    rz27_pausa: '<circle cx="12" cy="12" r="9"/><path d="M10 9v6M14 9v6"/>',
    rz27_turno: '<path d="M4 7h11l-3-3M20 17H9l3 3"/>',
    rz27_barras: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    rz27_cafe: '<path d="M4 8h12v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z"/><path d="M16 10h2a2 2 0 0 1 0 4h-2M7 3v2M11 3v2"/>',
    rz27_reuniao: '<circle cx="8" cy="9" r="3"/><circle cx="16" cy="9" r="3"/><path d="M2 20a6 6 0 0 1 12 0M10 20a6 6 0 0 1 12 0"/>',
    rz27_aula: '<path d="m2 9 10-5 10 5-10 5z"/><path d="M6 11v5c3 2 9 2 12 0v-5"/>',
    rz27_play: '<circle cx="12" cy="12" r="9"/><path d="m10 8 6 4-6 4z"/>'
  });

  const st = D.createElement('style'); st.id = 'rz27-css';
  st.textContent = `
.rz27-g h6{display:flex;align-items:center;gap:6px}
#nav .rz27-on{font-size:10px;font-weight:700;letter-spacing:.04em;padding:1px 6px;border-radius:99px;background:rgba(22,163,74,.16);color:#16A34A;margin-left:auto}
#nav .rz27-off{font-size:10px;font-weight:700;letter-spacing:.04em;padding:1px 6px;border-radius:99px;background:rgba(148,163,184,.2);color:#64748B;margin-left:auto}
.rz27-pz{font-size:11px;opacity:.85;display:block;margin-top:1px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.rz27-menu{position:fixed;z-index:90;background:#fff;border:1px solid var(--line);border-radius:12px;box-shadow:0 18px 50px rgba(10,23,51,.22);padding:6px;min-width:250px;max-width:calc(100vw - 16px)}
.rz27-menu button{display:flex;align-items:center;gap:9px;width:100%;border:0;background:none;padding:9px 10px;border-radius:8px;font-size:13.5px;text-align:left;color:var(--txt);cursor:pointer}
.rz27-menu button:hover,.rz27-menu button.on{background:var(--hover)}
.rz27-menu button i.b{width:9px;height:9px;border-radius:50%;flex:none}
.rz27-menu button small{margin-left:auto;color:var(--mut);font-size:12px}
.rz27-menu h6{margin:8px 10px 4px;font-size:10.5px;letter-spacing:.06em;text-transform:uppercase;color:var(--mut)}
.rz27-menu .rz27-out{display:flex;gap:6px;padding:4px 10px 8px}
.rz27-menu .rz27-out input{width:70px}
.rz27-menu svg.i{width:16px;height:16px;flex:none}
.rz27-cfg .rz27-l{display:flex;align-items:flex-start;gap:10px;padding:10px 0;border-bottom:1px solid var(--line)}
.rz27-cfg .rz27-l:last-child{border-bottom:0}
.rz27-cfg .rz27-l p{margin:2px 0 0;color:var(--mut);font-size:12.5px}
.rz27-fl{display:flex;flex-wrap:wrap;gap:8px;margin-top:6px}
.rz27-fl label{display:flex;gap:6px;align-items:center;border:1px solid var(--line);border-radius:99px;padding:5px 12px;font-size:13px;cursor:pointer}
.rz27-eq{display:grid;gap:8px;margin-top:12px}
.rz27-eq div{display:flex;align-items:center;gap:10px;padding:9px 12px;border:1px solid var(--line);border-radius:12px}
.rz27-eq b{font-size:13.5px}
.rz27-eq span{color:var(--mut);font-size:12.5px}
.rz27-eq em{margin-left:auto;font-style:normal;font-size:12px;font-weight:700;padding:2px 8px;border-radius:99px}
.rz27-sim{background:rgba(22,163,74,.12);color:#15803D}
.rz27-nao{background:rgba(148,163,184,.18);color:#64748B}
.rz27-pd{display:flex;align-items:center;gap:10px;padding:8px 16px;background:#FFF7E6;border-top:1px solid #F5D9A3;color:#7A4A00;font-size:13px}
.rz27-pd svg.i{width:16px;height:16px;flex:none}
.rz27-pd span{flex:1;min-width:0}
.rz27-pd .btn{white-space:nowrap}
.rz27-at{display:flex;flex-wrap:wrap;gap:6px;margin:-4px 0 12px}
.rz27-at button{border:1px solid var(--line);background:#fff;border-radius:99px;padding:5px 11px;font-size:12.5px;cursor:pointer}
.rz27-at button:hover{border-color:var(--pri);color:var(--pri)}
.rz27-sug{font-size:12.5px;color:#7A4A00;background:#FFF7E6;border:1px solid #F5D9A3;border-radius:10px;padding:8px 10px;margin:0 0 12px}
.lbr-c .rz27-msg{background:var(--hover);border-radius:10px;padding:8px 10px;font-size:12.5px;color:var(--txt);margin:0 0 10px;white-space:pre-wrap}
.pill.rz27-rt{background:#FFF1DB;color:#9A5B00;font-weight:700}
.rz27-tn{white-space:pre-wrap;font-size:13.5px;line-height:1.55;background:var(--hover);border-radius:12px;padding:12px 14px;margin:0}
.rz27-tl{display:grid;gap:8px}
.rz27-tl>div{border:1px solid var(--line);border-radius:12px;padding:10px 12px;cursor:pointer;background:#fff;text-align:left}
.rz27-tl>div:hover{border-color:var(--pri)}
.rz27-tl b{display:block;font-size:13.5px}
.rz27-tl span{font-size:12.5px;color:var(--mut)}
.rz27-kp{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px;margin:0 0 14px}
.rz27-kp div{border:1px solid var(--line);border-radius:12px;padding:10px 12px;background:#fff}
.rz27-kp b{display:block;font-size:20px;line-height:1.2}
.rz27-kp span{font-size:12px;color:var(--mut)}
.rz27-tb{width:100%;border-collapse:collapse;font-size:13px}
.rz27-tb th{text-align:right;font-size:11.5px;color:var(--mut);font-weight:600;padding:6px 8px;border-bottom:1px solid var(--line);white-space:nowrap}
.rz27-tb th:first-child,.rz27-tb td:first-child{text-align:left}
.rz27-tb td{text-align:right;padding:8px;border-bottom:1px solid var(--line);white-space:nowrap}
.rz27-wrap{overflow-x:auto}
.rz27-tabs{display:flex;gap:6px;flex-wrap:wrap;margin:0 0 12px}
.rz27-tabs button{border:1px solid var(--line);background:#fff;border-radius:99px;padding:6px 12px;font-size:12.5px;cursor:pointer}
.rz27-tabs button.on{background:var(--pri);border-color:var(--pri);color:#fff}
html.ar-esc .rz27-menu,html.ar-esc .rz27-tl>div,html.ar-esc .rz27-kp div,html.ar-esc .rz27-tabs button,html.ar-esc .rz27-at button{background:#141B2E;color:#E6EAF5}
@media (max-width:600px){.rz27-pd{flex-wrap:wrap;padding:8px 12px}.rz27-kp{grid-template-columns:1fr 1fr}}
`;
  D.head.appendChild(st);

  /* ======================= configuração (plataforma/crm.rodizio e .turnos) ======================= */
  const PADRAO = { ativo: true, filas: { vendas: true, rh: true, rs: true, atend: true }, dono: false, coord: false, max: 0, travar: true, horas: 72 };
  const E = { cfg: null, turnos: {}, ini: new Date().toISOString(), avisados: new Set(), rodando: false, ultRod: 0, tm: 0 };
  const cfg = () => { const c = E.cfg || {}; return { ...PADRAO, ...c, filas: { ...PADRAO.filas, ...(c.filas || {}) } }; };
  const filaNoRodizio = f => { const c = cfg(); return !!(c.ativo && f && FILAS[f] && c.filas[f] !== false); };

  function ouvirEq() {
    if (!FB || !FB.db || !C.user) return;
    const u = FB.db.doc('plataforma/crm').onSnapshot(s => {
      const d = s.exists ? s.data() : {}; E.cfg = d.rodizio || null; E.turnos = d.turnos || {};
      fx(() => { if ($('#nav')) desenharNav(); }); fx(avisoTurno); fx(() => { if ($('#rz27-tl')) pintarTurnos(); });
    }, e => console.warn('[crm eq27]', e.code || e.message));
    C.subs.push(u);
  }
  if (typeof ouvir === 'function') { const _o = ouvir; ouvir = function () { const r = _o.apply(this, arguments); fx(ouvirEq); return r; }; }

  /* ======================= pausa (plataforma/presenca) ======================= */
  const PAUSAS = [['almoco', 'Almoço', 60, 'rz27_cafe'], ['reuniao', 'Reunião', 30, 'rz27_reuniao'], ['treino', 'Treinamento', 60, 'rz27_aula'], ['rapida', 'Pausa rápida', 15, 'rz27_pausa']];
  const motivoNome = k => (PAUSAS.find(x => x[0] === k) || [0, k || 'Pausa'])[1];
  E.pausa = LS.get('crmnx:pausa27', null);
  const pausaVale = p => !!(p && p.ate && Date.parse(p.ate) > Date.now());
  batePresenca = async function (st2) {
    if (!C.user) return;
    if (st2) { C.meuStatus = st2; try { localStorage.setItem('crmnx:st', st2); } catch (e) { } if (st2 !== 'pausa') { E.pausa = null; LS.set('crmnx:pausa27', null); } }
    if (C.meuStatus === 'pausa' && E.pausa && !pausaVale(E.pausa)) { C.meuStatus = 'disponivel'; E.pausa = null; LS.set('crmnx:pausa27', null); try { localStorage.setItem('crmnx:st', 'disponivel'); } catch (e) { } }
    const p = C.meuStatus === 'pausa' && E.pausa ? E.pausa : null;
    try { await FB.db.doc('plataforma/presenca').set({ [C.uid]: { nome: C.nome, email: C.user.email, papel: C.papel, status: C.meuStatus, vivoEm: agora(), pausa: p } }, { merge: true }); } catch (e) { eng(e); }
  };
  if (typeof presencaDe === 'function') { const _pd = presencaDe; presencaDe = function (p) { const r = _pd.apply(this, arguments); if (r === 'pausa' && p && p.pausa && p.pausa.ate && Date.parse(p.pausa.ate) <= Date.now()) return 'disponivel'; return r; }; }
  async function entrarPausa(motivo, min, nomeLivre) {
    const ate = new Date(Date.now() + Math.max(5, Math.min(480, +min || 15)) * 6e4).toISOString();
    E.pausa = { motivo, nome: nomeLivre || motivoNome(motivo), desde: agora(), ate }; LS.set('crmnx:pausa27', E.pausa);
    await batePresenca('pausa'); fx(desenharNav);
    toast(`${E.pausa.nome} até ${hora(ate)}. Você saiu do rodízio e volta sozinho no fim da pausa.`);
  }
  /* batePresenca('pausa') sem motivo (menu antigo) também vale: pausa de 15 minutos */
  function checarPausa() {
    if (!C.user) return;
    if (C.meuStatus === 'pausa' && !E.pausa) { E.pausa = { motivo: 'rapida', nome: 'Pausa', desde: agora(), ate: new Date(Date.now() + 15 * 6e4).toISOString() }; LS.set('crmnx:pausa27', E.pausa); batePresenca(); return; }
    if (C.meuStatus === 'pausa' && E.pausa && !pausaVale(E.pausa)) { const n = E.pausa.nome || 'Pausa'; batePresenca('disponivel').then(() => { fx(desenharNav); toast(`${n} terminou. Você voltou para Disponível e para o rodízio.`); try { beep(); } catch (e) { } }); }
  }
  setInterval(checarPausa, 15000);

  menuStatus = function (btn) {
    fx(() => { const v = $('.rz27-menu'); if (v) v.remove(); });
    const r = btn.getBoundingClientRect(), d = D.createElement('div'); d.className = 'rz27-menu st-menu'; d.setAttribute('role', 'menu');
    d.style.left = Math.max(8, Math.min(r.left, innerWidth - 270)) + 'px'; d.style.bottom = Math.max(8, innerHeight - r.top + 6) + 'px';
    const naPausa = C.meuStatus === 'pausa' && pausaVale(E.pausa);
    d.innerHTML = `<button role="menuitem" data-s="disponivel" class="${C.meuStatus === 'disponivel' ? 'on' : ''}"><i class="b" style="background:${PRES.disponivel[1]}"></i>${naPausa ? 'Voltar agora (Disponível)' : 'Disponível'}</button>
      <h6>Pausa (sai do rodízio)</h6>${PAUSAS.map(([k, n, m, ic]) => `<button role="menuitem" data-p="${k}" data-m="${m}" class="${naPausa && E.pausa.motivo === k ? 'on' : ''}">${I(ic)}${n}<small>${m < 60 ? m + ' min' : m / 60 + ' h'}</small></button>`).join('')}
      <div class="rz27-out"><input class="inp" id="rz27-pm" type="number" min="5" max="480" step="5" value="20" aria-label="Minutos de pausa"><button role="menuitem" data-p="outro" style="width:auto;flex:1">${I('rz27_pausa')}Outra pausa (min)</button></div>
      <button role="menuitem" data-s="ausente" class="${C.meuStatus === 'ausente' ? 'on' : ''}"><i class="b" style="background:${PRES.ausente[1]}"></i>Ausente (fim do expediente)</button>`;
    D.body.appendChild(d);
    const fora = e => { if (!d.contains(e.target)) { d.remove(); D.removeEventListener('mousedown', fora); } }; setTimeout(() => D.addEventListener('mousedown', fora), 0);
    const sai = () => { d.remove(); D.removeEventListener('mousedown', fora); };
    $$('[data-s]', d).forEach(b => b.onclick = async () => { sai(); const s2 = b.dataset.s; await batePresenca(s2); fx(desenharNav); toast(`Seu status: ${PRES[s2][0]}.`); if (s2 === 'ausente') ofereceTurno(); });
    $$('[data-p]', d).forEach(b => b.onclick = async () => { const k = b.dataset.p; const m = k === 'outro' ? +($('#rz27-pm', d).value || 20) : +b.dataset.m; sai(); await entrarPausa(k === 'outro' ? 'outro' : k, m, k === 'outro' ? 'Pausa' : ''); });
  };

  /* ======================= rodízio ======================= */
  const vivo = p => !!(p && p.vivoEm && Date.now() - Date.parse(p.vivoEm) < 3 * 60e3);
  const papeisFila = f => (FILAS[f] && FILAS[f].papeis) || [];
  function lider(f) {
    const ok = ['dono', 'coordenador', ...papeisFila(f)];
    const l = Object.entries(C.pres || {}).filter(([, p]) => vivo(p) && ok.includes(p.papel)).map(([u]) => u).sort();
    return l[0] || '';
  }
  function candidatos(f) {
    const c = cfg(), ps = papeisFila(f);
    return membros().filter(m => m.st === 'disponivel' && (ps.includes(m.papel) || (m.papel === 'dono' && c.dono) || (m.papel === 'coordenador' && c.coord)));
  }
  function elegivel(i) {
    if (!i || i.atendenteEmail || !filaNoRodizio(i.fila)) return false;
    if (Date.now() - Date.parse(i.em || 0) > cfg().horas * 3600e3) return false;
    if (i.canal === 'lead') return (i.raw.status || 'novo') === 'novo';
    if (i.canal === 'wa') return !i.raw.oculto && !['fim', 'novo', 'oculto'].includes(i.etapa) && !!i.fila;
    if (i.canal === 'sistema') return !['fim', 'novo'].includes(i.etapa);
    return false;
  }
  function carga(email, todos) { const e = lo(email); return todos.filter(i => i.etapa !== 'fim' && lo(i.atendenteEmail) === e).length; }
  function ultimoRecebido(email, todos) { const e = lo(email); let u = ''; todos.forEach(i => { if (lo(i.atendenteEmail) === e && i.raw && i.raw.atribuidoEm > u) u = i.raw.atribuidoEm; }); return u; }
  function refDe(i) { return i.canal === 'wa' ? FB.db.collection('wa_conversas').doc(i.id) : i.canal === 'sistema' ? FB.db.doc(`suporte/${i.id}`) : FB.db.doc(`leads/${i.id}`); }
  function aindaLivre(i, d) {
    if (!d || d.atendenteEmail) return false;
    if (i.canal === 'lead') return (d.status || 'novo') === 'novo';
    if (i.canal === 'wa') return !d.oculto && d.coluna !== 'fim' && d.coluna !== 'ia';
    if (i.canal === 'sistema') return !['concluido', 'cancelado', 'bot'].includes(d.status);
    return false;
  }
  async function atribuir(i, m) {
    const ref = refDe(i), em = agora();
    const ok = await FB.db.runTransaction(async tx => { const s = await tx.get(ref); if (!s.exists || !aindaLivre(i, s.data())) return false; tx.update(ref, { atendente: m.nome, atendenteEmail: m.email, atribuidoEm: em, atribuidoPor: 'rodizio' }); return true; });
    if (ok) { i.atendente = m.nome; i.atendenteEmail = m.email; i.raw.atribuidoEm = em; if (i.canal === 'wa') fx(() => registro(i, `Conversa distribuída para ${m.nome} pelo rodízio`)); }
    return ok;
  }
  /* calcula para quem vai cada conversa, sem gravar (usado no teste e na distribuição) */
  function plano(todos) {
    const livres = todos.filter(elegivel).sort((a, b) => String(a.clienteDesde || a.em).localeCompare(String(b.clienteDesde || b.em)));
    const cargas = {}, ult = {}, saida = [];
    livres.forEach(i => {
      const cs = candidatos(i.fila); if (!cs.length) return;
      cs.forEach(m => { const e = lo(m.email); if (cargas[e] == null) { cargas[e] = carga(e, todos); ult[e] = ultimoRecebido(e, todos); } });
      const c = cfg(), lim = +c.max || 0;
      const l = cs.filter(m => !lim || cargas[lo(m.email)] < lim).sort((a, b) => cargas[lo(a.email)] - cargas[lo(b.email)] || String(ult[lo(a.email)] || '').localeCompare(String(ult[lo(b.email)] || '')) || a.nome.localeCompare(b.nome));
      if (!l.length) return; const m = l[0]; cargas[lo(m.email)]++; ult[lo(m.email)] = agora() + saida.length; saida.push([i, m]);
    });
    return saida;
  }
  async function rodizio() {
    if (E.rodando || !C.user || !FB || !FB.db || !cfg().ativo) return; E.rodando = true; E.ultRod = Date.now();
    try {
      const todos = itens(); const meus = new Set(Object.keys(FILAS).filter(f => filaNoRodizio(f) && lider(f) === C.uid));
      if (!meus.size) return;
      const p = plano(todos).filter(([i]) => meus.has(i.fila)).slice(0, 10);
      for (const [i, m] of p) { try { await atribuir(i, m); } catch (e) { eng(e); } }
    } finally { E.rodando = false; }
  }
  const agendaRodizio = () => { clearTimeout(E.tm); E.tm = setTimeout(() => { fx(rodizio); }, 1200); };
  setInterval(() => { if (C.user && !document.hidden) fx(rodizio); else if (C.user && Date.now() - E.ultRod > 60e3) fx(rodizio); }, 15000);

  /* aviso para quem recebeu */
  function avisarRecebidas() {
    const eu = meuEmail(); if (!eu) return;
    itens().forEach(i => { if (lo(i.atendenteEmail) === eu && i.raw && i.raw.atribuidoPor === 'rodizio' && String(i.raw.atribuidoEm || '') > E.ini && i.etapa !== 'fim' && !E.avisados.has(i.key + i.raw.atribuidoEm)) {
      E.avisados.add(i.key + i.raw.atribuidoEm); if (C.meuStatus === 'disponivel') { toast(`Nova conversa para você pelo rodízio: ${i.nome}`); try { beep(); } catch (e) { } try { if (D.hidden && Notification.permission === 'granted') new Notification('CRM NEXUM · rodízio', { body: `Nova conversa para você: ${i.nome}` }); } catch (e) { } } } });
  }
  if (typeof mudou === 'function') { const _m = mudou; mudou = function () { const r = _m.apply(this, arguments); fx(avisarRecebidas); agendaRodizio(); return r; }; }

  /* quem está no rodízio não escolhe a conversa (a proprietária e o coordenador podem) */
  if (typeof assumir === 'function') { const _a = assumir; assumir = async function (i) {
    if (i && cfg().travar && !ehCoord() && elegivel(i) && candidatos(i.fila).length) { toast('Esta fila está no rodízio: a conversa vai sozinha para quem tem menos atendimentos abertos.', true); return; }
    return _a.apply(this, arguments); }; }

  function abrirRodizio() {
    const c = cfg(), pode = (typeof dono === 'function' && dono()) || (typeof coord === 'function' && coord());
    const ab = itens().filter(i => i.etapa !== 'fim');
    const eqH = () => `<div class="rz27-eq">${membros().filter(m => m.papel !== 'dono' || c.dono).map(m => { const fs = Object.keys(FILAS).filter(f => filaNoRodizio(f) && (papeisFila(f).includes(m.papel) || (m.papel === 'dono' && c.dono) || (m.papel === 'coordenador' && c.coord))); const n = carga(m.email, ab); const pz = m.p && m.p.pausa && m.st === 'pausa' ? ` · ${esc(m.p.pausa.nome || 'Pausa')} até ${hora(m.p.pausa.ate)}` : '';
      return `<div><span class="av" style="background:${cor(m.nome)};width:30px;height:30px;font-size:12px;flex:none">${esc(ini(m.nome))}</span><span><b>${esc(m.nome)}</b><br>${esc(PRES[m.st][0])}${pz} · ${n} aberto${n === 1 ? '' : 's'}${fs.length ? ' · ' + fs.map(f => FILAS[f].nome).join(', ') : ''}</span><em class="${m.st === 'disponivel' && fs.length ? 'rz27-sim' : 'rz27-nao'}">${m.st === 'disponivel' && fs.length ? 'Recebendo' : 'Fora do rodízio'}</em></div>`; }).join('')}</div>`;
    const corpo = pode ? `<div class="rz27-cfg">
      <label class="rz27-l"><input type="checkbox" id="rz27-at" ${c.ativo ? 'checked' : ''}><span><b>Rodízio ligado</b><p>As conversas e os leads novos, sem responsável, vão sozinhos para quem está Disponível na fila: primeiro quem tem menos atendimentos abertos; no empate, quem recebeu há mais tempo. Quem está em pausa, ausente ou com o CRM fechado não recebe.</p></span></label>
      <div class="rz27-l"><span style="flex:1"><b>Filas no rodízio</b><div class="rz27-fl">${Object.entries(FILAS).map(([k, f]) => `<label><input type="checkbox" data-rzf="${k}" ${c.filas[k] !== false ? 'checked' : ''}> ${esc(f.nome)}</label>`).join('')}</div></span></div>
      <label class="rz27-l"><input type="checkbox" id="rz27-tv" ${c.travar ? 'checked' : ''}><span><b>Só o rodízio distribui</b><p>A equipe não escolhe a conversa pelo Assumir enquanto houver alguém disponível na fila. Você e o coordenador continuam podendo.</p></span></label>
      <label class="rz27-l"><input type="checkbox" id="rz27-dn" ${c.dono ? 'checked' : ''}><span><b>Eu também recebo conversas</b><p>Quando você estiver Disponível no CRM.</p></span></label>
      <label class="rz27-l"><input type="checkbox" id="rz27-cd" ${c.coord ? 'checked' : ''}><span><b>Coordenador também recebe</b></span></label>
      <div class="rz27-l"><span style="flex:1"><b>Limite por pessoa</b><p>Máximo de atendimentos abertos ao mesmo tempo. Com 0, sem limite. Quem chegou no limite fica de fora até finalizar algum.</p></span><input class="inp" id="rz27-mx" type="number" min="0" max="99" value="${+c.max || 0}" style="width:80px" aria-label="Limite por pessoa"></div>
      </div><h4 style="margin:14px 0 0;font-size:14px">Agora</h4>${eqH()}`
      : `<p style="margin-top:0">${c.ativo ? 'O rodízio está ligado: as conversas novas chegam sozinhas, primeiro para quem tem menos atendimentos abertos.' : 'O rodízio está desligado.'} Para sair do rodízio por um tempo, use a pausa no seu status, no pé do menu.</p>${eqH()}`;
    modal('Rodízio das conversas', corpo, { largo: true, foot: pode ? '<button class="btn sec" data-close>Fechar</button><button class="btn" id="rz27-s">Salvar</button>' : '<button class="btn sec" data-close>Fechar</button>', onMount: m => {
      const s = $('#rz27-s', m); if (!s) return;
      s.onclick = async () => { s.disabled = true; const filas = {}; $$('[data-rzf]', m).forEach(x => filas[x.dataset.rzf] = x.checked);
        const novo = { ativo: $('#rz27-at', m).checked, filas, travar: $('#rz27-tv', m).checked, dono: $('#rz27-dn', m).checked, coord: $('#rz27-cd', m).checked, max: Math.max(0, Math.min(99, Math.round(+$('#rz27-mx', m).value || 0))), horas: cfg().horas, por: C.nome, em: agora() };
        try { await FB.db.doc('plataforma/crm').set({ rodizio: novo }, { merge: true }); E.cfg = novo; fechar(); toast(novo.ativo ? 'Rodízio salvo e ligado.' : 'Rodízio desligado.'); fx(desenharNav); agendaRodizio(); } catch (e) { s.disabled = false; toast('Não foi possível salvar: ' + (e.code || e.message), true); } };
    } });
  }

  /* equipe: mostra o motivo da pausa e quem está recebendo */
  if (typeof pintarEquipe === 'function') { const _pe = pintarEquipe; pintarEquipe = function () { const r = _pe.apply(this, arguments); fx(() => {
    const el = $('#eq-lista'); if (!el) return; const ms = membros(); $$('.eq-i', el).forEach(row => { const b = $('.eq-t b', row), nm = b ? b.textContent.replace(' (você)', '').trim() : ''; const m = ms.find(x => x.nome === nm); if (!m) return; const sp = $('.eq-t > span', row);
      if (sp && m.st === 'pausa' && m.p && m.p.pausa && !$('.rz27-pz', sp)) sp.insertAdjacentHTML('beforeend', `<span class="rz27-pz">${esc(m.p.pausa.nome || 'Pausa')} até ${hora(m.p.pausa.ate)}</span>`); });
    if (!$('#rz27-eqb', el)) el.insertAdjacentHTML('afterbegin', `<p class="hint" id="rz27-eqb" style="margin-top:0">${cfg().ativo ? 'Rodízio ligado: quem está Disponível recebe as conversas novas da sua fila.' : 'Rodízio desligado.'} <button class="btn sec sm" id="rz27-eqr" type="button">${I('rz27_roda')}Rodízio</button></p>`);
    const bb = $('#rz27-eqr', el); if (bb) bb.onclick = () => abrirRodizio(); }); return r; }; }

  /* ======================= retorno agendado ======================= */
  const DIAS = ['domingo', 'segunda', 'terca', 'quarta', 'quinta', 'sexta', 'sabado'];
  const semAcento = s => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const GATILHO = /\b(me (chama|chame|liga|ligue|ligar|retorna|retorne|procura|procure|manda|mande)|pode(m)? me (chamar|ligar|retornar)|retorna(r)? (o contato|comigo|a ligacao)?|volt(a|o|amos) a falar|fala(r)? comigo|falamos|entr(a|e|ar) em contato|me da um retorno|chama (de novo|novamente)|liga (de novo|novamente))\b/;
  /* lê "segunda às 10h", "amanhã de manhã", "dia 15 às 14:30", "depois das 16h"; devolve { quando: Date, txt } ou null */
  function lerQuando(texto, base) {
    const t = ' ' + semAcento(texto).replace(/\s+/g, ' ') + ' '; base = base ? new Date(base) : new Date();
    let d = null, temDia = false, h = null, mi = 0;
    if (/depois de amanha/.test(t)) { d = new Date(base); d.setDate(d.getDate() + 2); temDia = true; }
    else if (/\bamanha\b/.test(t)) { d = new Date(base); d.setDate(d.getDate() + 1); temDia = true; }
    else if (/\bhoje\b/.test(t)) { d = new Date(base); temDia = true; }
    if (!temDia) { const w = t.match(/\b(domingo|segunda|terca|quarta|quinta|sexta|sabado)(-feira| feira)?\b/); if (w) { const alvo = DIAS.indexOf(w[1]); d = new Date(base); let k = (alvo - d.getDay() + 7) % 7; if (k === 0) k = 7; d.setDate(d.getDate() + k); temDia = true; } }
    if (!temDia) { const dm = t.match(/\b(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?\b/); if (dm && +dm[2] >= 1 && +dm[2] <= 12 && +dm[1] >= 1 && +dm[1] <= 31) { d = new Date(base); d.setMonth(+dm[2] - 1, +dm[1]); if (dm[3]) d.setFullYear(+dm[3] < 100 ? 2000 + +dm[3] : +dm[3]); else if (d < new Date(base.getFullYear(), base.getMonth(), base.getDate())) d.setFullYear(d.getFullYear() + 1); temDia = true; } }
    if (!temDia) { const dd = t.match(/\bdia (\d{1,2})\b/); if (dd && +dd[1] >= 1 && +dd[1] <= 31) { d = new Date(base); d.setDate(+dd[1]); if (d.getDate() !== +dd[1] || d < new Date(base.getFullYear(), base.getMonth(), base.getDate())) { d = new Date(base); d.setMonth(d.getMonth() + 1, +dd[1]); } temDia = true; } }
    if (!temDia && /semana que vem|proxima semana/.test(t)) { d = new Date(base); let k = (1 - d.getDay() + 7) % 7; if (k === 0) k = 7; d.setDate(d.getDate() + k); temDia = true; }
    const hm = t.match(/\b(?:as|a partir das|depois das|lá pelas|la pelas|perto das|umas|por volta das|pelas)?\s*(\d{1,2})(?::(\d{2})|h(\d{2})?| ?horas?\b)/);
    if (hm && +hm[1] <= 23) { h = +hm[1]; mi = +(hm[2] || hm[3] || 0); if (mi > 59) mi = 0; if (h < 7 && /tarde|noite/.test(t)) h += 12; }
    else { const as = t.match(/\bas (\d{1,2})\b/); if (as && +as[1] <= 23) { h = +as[1]; if (h < 7) h += 12; } }
    if (h == null) { if (/meio[ -]dia/.test(t)) h = 12; else if (/de manha|pela manha|cedo/.test(t)) h = 9; else if (/a tarde|de tarde|pela tarde/.test(t)) h = 14; else if (/a noite|de noite/.test(t)) h = 19; }
    if (!temDia && h == null) return null;
    if (!temDia) { d = new Date(base); d.setHours(h, mi, 0, 0); if (d.getTime() < base.getTime() + 5 * 6e4) d.setDate(d.getDate() + 1); }
    else d.setHours(h == null ? 10 : h, h == null ? 0 : mi, 0, 0);
    if (d.getTime() < base.getTime()) return null;
    return { quando: d, txt: diaHora(d.toISOString()) };
  }
  function ultimasDoCliente(i, n) {
    let l = [];
    if (i.canal === 'wa') l = (C.sel === i.key ? (C.msgs || []) : []).filter(m => m.de === 'cliente').map(m => [m.t, m.em]);
    else if (i.canal === 'sistema') l = (i.raw.msgs || []).filter(m => m.de === 'rh').map(m => [m.t, m.em]);
    else if (i.canal === 'lead') l = (i.raw.conversa || []).filter(x => typeof x === 'string' || x.de === 'cliente' || x.role === 'user').map(x => [typeof x === 'string' ? x : (x.t || x.content), x.em]);
    if (!l.length && i.ultimaDe === 'cliente' && i.ultima) l = [[i.ultima, i.clienteDesde || i.em]];
    return l.slice(-(n || 3));
  }
  /* pedido de retorno do cliente nas últimas mensagens (só depois de 48 h atrás) */
  function pedidoRetorno(i, exigeGatilho) {
    const l = ultimasDoCliente(i, 4).reverse();
    for (const [t, em] of l) { if (!t) continue; if (em && Date.now() - Date.parse(em) > 48 * 3600e3) continue; const s = semAcento(t); if (exigeGatilho && !GATILHO.test(s)) continue; const q = lerQuando(t, em ? new Date(em) : null); if (q) return { ...q, frase: String(t).slice(0, 160) }; }
    return null;
  }
  const MSG_PADRAO = 'Oi, {nome}! Conforme combinamos, estou retornando o contato. Podemos continuar?';
  const preencher = (t, i) => String(t || '').replace(/\{nome\}/g, pnome(i) || '').replace(/\{empresa\}/g, (i && i.empresa) || '').replace(/\s+([!,.?])/g, '$1').replace(/Oi, !/g, 'Oi!');
  agendarRetorno = function (i, sugestao) {
    const ped = sugestao || pedidoRetorno(i, false);
    const d0 = ped ? new Date(ped.quando) : (() => { const d = new Date(Date.now() + 864e5); d.setHours(10, 0, 0, 0); return d; })();
    const atalhos = [['Em 1 hora', () => new Date(Date.now() + 36e5)], ['Hoje às 17h', () => { const d = new Date(); d.setHours(17, 0, 0, 0); return d; }], ['Amanhã às 10h', () => { const d = new Date(Date.now() + 864e5); d.setHours(10, 0, 0, 0); return d; }], ['Segunda às 10h', () => lerQuando('segunda às 10h').quando]].filter(([, f]) => f().getTime() > Date.now());
    const podeMsg = ['wa', 'sistema'].includes(i.canal);
    modal('Agendar retorno', `${ped ? `<div class="rz27-sug">${I('relogio')} O cliente escreveu: "${esc(ped.frase || '')}". Sugeri <b>${esc(ped.txt)}</b>.</div>` : ''}
      <div class="rz27-at">${atalhos.map(([n], k) => `<button type="button" data-rza="${k}">${n}</button>`).join('')}</div>
      <div class="fld"><label for="rt-q">Quando</label><input class="inp" type="datetime-local" id="rt-q" value="${localInput(d0)}"></div>
      <div class="fld"><label for="rt-n">O que fazer</label><textarea class="inp" id="rt-n" rows="2" placeholder="Ex.: ligar para saber se o ponto voltou a funcionar">${ped ? 'Retornar como o cliente pediu' : ''}</textarea></div>
      ${podeMsg ? `<div class="fld"><label for="rz27-m">Mensagem pronta para a hora do retorno</label><textarea class="inp" id="rz27-m" rows="3" maxlength="1000">${esc(MSG_PADRAO)}</textarea><p class="hint" style="margin:4px 0 0">{nome} vira o primeiro nome do cliente. Na hora, o CRM abre a conversa com esta mensagem no campo, para você conferir e enviar.</p></div>` : ''}
      <p class="hint">Na hora marcada o CRM te avisa com som e notificação e a conversa sobe para o topo da lista até o retorno ser feito. Todos os retornos ficam em <b>Retornos</b>, no menu.</p>`,
      { foot: '<button class="btn sec" data-close>Cancelar</button><button class="btn" id="rt-ok">Agendar</button>', onMount: m => {
        $$('[data-rza]', m).forEach(b => b.onclick = () => { $('#rt-q', m).value = localInput(atalhos[+b.dataset.rza][1]()); });
        $('#rt-ok', m).onclick = async () => { const q = $('#rt-q', m).value; if (!q) return toast('Escolha a data.', true); const mm = $('#rz27-m', m);
          try { await FB.db.collection('retornos').add({ uid: C.uid, email: C.user.email, nome: C.nome, papel: C.papel, empresa: String(i.empresa || i.nome).slice(0, 120), cliente: String(i.nome || '').slice(0, 120), tid: i.tid || '', tel: soD(i.tel), quando: new Date(q).toISOString(), nota: $('#rt-n', m).value.trim().slice(0, 500), msg: mm ? mm.value.trim().slice(0, 1000) : '', pedidoCliente: ped ? String(ped.frase || '').slice(0, 160) : '', feito: false, criadoEm: agora(), origemCrm: i.key });
            fechar(); toast(`Retorno agendado para ${diaHora(new Date(q).toISOString())}.`); fx(() => { const b = $('#rz27-pd'); if (b) b.remove(); }); } catch (e) { toast(e.code || e.message, true); } };
      } });
  };
  function abrirComMensagem(r) {
    if (!r || !r.origemCrm) return; const i0 = itens().find(x => x.key === r.origemCrm); if (!i0) return toast('A conversa deste retorno não está mais na lista.', true);
    fx(() => fechar()); abrir(r.origemCrm);
    const txt = preencher(r.msg || MSG_PADRAO, i0); let n = 0;
    const pr = () => { const t = $('#cp-t'); if (!t) { if (++n < 20) setTimeout(pr, 150); return; } t.value = txt; t.dispatchEvent(new Event('input', { bubbles: true })); try { t.focus(); t.setSelectionRange(txt.length, txt.length); } catch (e) { } };
    setTimeout(pr, 120);
  }
  if (typeof mexerRetorno === 'function') { const _mx = mexerRetorno; mexerRetorno = async function (id, acao) { if (acao === 'msg') { const r = (C.retornos || []).find(x => x.id === id); return abrirComMensagem(r); } return _mx.apply(this, arguments); }; }
  mostrarLembrete = function (r) {
    let box = $('#lbr'); if (!box) { box = D.createElement('div'); box.id = 'lbr'; box.className = 'lbr'; box.setAttribute('aria-live', 'polite'); D.body.appendChild(box); }
    const i0 = r.origemCrm && itens().find(x => x.key === r.origemCrm), c = D.createElement('div'); c.className = 'lbr-c'; c.setAttribute('role', 'alert'); c.dataset.rz27 = r.id;
    const msg = i0 && ['wa', 'sistema'].includes(i0.canal) ? preencher(r.msg || MSG_PADRAO, i0) : '';
    c.innerHTML = `<button class="lbr-x" aria-label="Fechar aviso">${I('x')}</button><h5>${I('sino')}Hora do retorno · ${hora(r.quando)}</h5><b>${esc(r.cliente || r.empresa || 'Retorno agendado')}</b><p>${esc(r.nota || 'Retorno agendado por você.')}${r.pedidoCliente ? `<br>O cliente pediu: "${esc(r.pedidoCliente)}"` : ''}</p>${msg ? `<div class="rz27-msg">${esc(msg)}</div>` : ''}
      <div class="row">${msg ? '<button class="btn sm" data-l="msg">Abrir com a mensagem</button>' : i0 ? '<button class="btn sm" data-l="abrir">Abrir conversa</button>' : ''}<button class="btn sec sm" data-l="15">Daqui 15 min</button><button class="btn ok sm" data-l="ok">${I('ok')}Feito</button></div>`;
    $('.lbr-x', c).onclick = () => c.remove(); $$('[data-l]', c).forEach(b => b.onclick = () => { c.remove(); mexerRetorno(r.id, b.dataset.l); });
    box.appendChild(c); try { beep(); setTimeout(beep, 380); } catch (e) { }
    try { if (Notification.permission === 'granted') new Notification('Hora do retorno · CRM NEXUM', { body: `${r.cliente || r.empresa || ''}${r.nota ? ' · ' + r.nota : ''}`.slice(0, 140) }); } catch (e) { }
    fx(() => { if ($('#lst')) desenharLista(); });
  };
  /* cartão da agenda: botão "Abrir com a mensagem" */
  if (typeof cartaoRetorno === 'function') { const _cr = cartaoRetorno; cartaoRetorno = function (r) { let h = _cr.apply(this, arguments); try { if (!r.feito && r.origemCrm && new Date(r.quando) <= new Date(Date.now() + 15 * 6e4) && itens().some(x => x.key === r.origemCrm && ['wa', 'sistema'].includes(x.canal))) h = h.replace('<button class="btn sec sm" data-rta="abrir">Abrir conversa</button>', '<button class="btn sm" data-rta="msg">Abrir com a mensagem</button>'); if (r.msg) h = h.replace('</div><div class="rt-a">', `<span class="hint" style="display:block">Mensagem pronta: ${esc(String(r.msg).slice(0, 90))}${String(r.msg).length > 90 ? '…' : ''}</span></div><div class="rt-a">`); } catch (e) { eng(e); } return h; }; }

  /* conversa com retorno vencido sobe para o topo (só para quem agendou) */
  let cacheRt = null, cacheRtK = '';
  function vencidos() { const k = (C.retornos ? C.retornos.length : 0) + '|' + Math.floor(Date.now() / 30000) + '|' + (C.retornos || []).map(r => r.id + (r.feito ? 1 : 0) + r.quando).join(','); if (k === cacheRtK && cacheRt) return cacheRt; const m = new Map(); (C.retornos || []).forEach(r => { if (!r.feito && r.origemCrm && r.quando && Date.parse(r.quando) <= Date.now()) { const a = m.get(r.origemCrm); if (!a || a.quando > r.quando) m.set(r.origemCrm, r); } }); cacheRt = m; cacheRtK = k; return m; }
  const sobe = i => { try { const r = i && vencidos().get(i.key); if (r && i.etapa !== 'fim') { i.retorno27 = r; i.naoLidas = Math.max(1, +i.naoLidas || 0); i.temp = 1000 + (+i.temp || 0); } } catch (e) { eng(e); } return i; };
  ['itemWA', 'itemSup', 'itemLead'].forEach(n => { const f = W[n]; if (typeof f !== 'function') return; const g = function () { return sobe(f.apply(this, arguments)); }; if (n === 'itemWA') itemWA = g; else if (n === 'itemSup') itemSup = g; else itemLead = g; });
  if (typeof tagsHTML === 'function') { const _t = tagsHTML; tagsHTML = function (i) { const h = _t.apply(this, arguments); return i && i.retorno27 ? `<span class="pill rz27-rt" title="${esc(i.retorno27.nota || 'Retorno agendado')}">${I('relogio')}Retorno ${hora(i.retorno27.quando)}</span>` + h : h; }; }

  /* faixa na conversa quando o cliente pediu retorno */
  function faixaPedido() {
    const ch = $('#ch'), cp = $('#cp'), i = atual(), velha = $('#rz27-pd');
    if (!ch || !cp || !i || i.etapa === 'fim' || !['wa', 'sistema', 'lead'].includes(i.canal)) { if (velha) velha.remove(); return; }
    const jaTem = (C.retornos || []).some(r => !r.feito && r.origemCrm === i.key);
    const p = jaTem ? null : pedidoRetorno(i, true); const fechadas = LS.get('crmnx:rz27pd', {});
    if (!p || fechadas[i.key] === p.frase) { if (velha) velha.remove(); return; }
    const h = `${I('relogio')}<span>O cliente pediu retorno <b>${esc(p.txt)}</b>.</span><button class="btn sm" type="button" data-pd="ag">Agendar retorno</button><button class="btn sec sm" type="button" data-pd="x" aria-label="Dispensar">${I('x')}</button>`;
    let el = velha; if (!el) { el = D.createElement('div'); el.id = 'rz27-pd'; el.className = 'rz27-pd'; } if (el.dataset.k !== i.key + p.frase) { el.innerHTML = h; el.dataset.k = i.key + p.frase; }
    if (el.nextElementSibling !== cp) cp.before(el);
    $('[data-pd="ag"]', el).onclick = () => agendarRetorno(i, p);
    $('[data-pd="x"]', el).onclick = () => { const f = LS.get('crmnx:rz27pd', {}); f[i.key] = p.frase; LS.set('crmnx:rz27pd', f); el.remove(); };
  }
  ['desenharMsgs', 'desenharComposer'].forEach(n => { const f = W[n]; if (typeof f !== 'function') return; const g = function () { const r = f.apply(this, arguments); fx(faixaPedido); return r; }; if (n === 'desenharMsgs') desenharMsgs = g; else desenharComposer = g; });

  /* ======================= primeira resposta (resp1) e retorno feito ao responder ======================= */
  function inicioEspera(i) {
    const x = i.raw || {};
    if (i.canal === 'wa') { if (!x.triadoEm && x.origem && x.origem !== 'whatsapp') return null; const ini2 = [x.triadoEm, x.reabertoEm].filter(Boolean).sort().pop() || x.criadoEm; if (!ini2) return null; if (x.equipeEm && x.equipeEm > ini2) return null; return ini2; }
    if (i.canal === 'sistema') { const ms = x.msgs || []; if (ms.some(m => m.de === 'dono')) return null; let s = x.criadoEm || ''; ms.forEach(m => { if (m.de === 'bot' && m.em) s = m.em; }); return s || null; }
    return null;
  }
  async function marcarResp(i, w) {
    if (!w) return; const x = i.raw || {}; if (x.resp1 && x.resp1.em >= w) return;
    const min = Math.max(0, Math.round((Date.now() - Date.parse(w)) / 6e4)); if (!isFinite(min) || min > 43200) return;
    const resp1 = { em: agora(), min, desde: w, por: C.nome, porEmail: meuEmail() }; x.resp1 = resp1;
    try { if (i.canal === 'wa') await FB.db.collection('wa_conversas').doc(i.id).set({ resp1 }, { merge: true }); else if (i.canal === 'sistema') await FB.db.doc(`suporte/${i.id}`).update({ resp1 }); } catch (e) { eng(e); }
  }
  async function retornoFeito(i) {
    const l = (C.retornos || []).filter(r => !r.feito && r.origemCrm === i.key && Date.parse(r.quando) <= Date.now() + 15 * 6e4);
    for (const r of l) { try { await FB.db.doc(`retornos/${r.id}`).update({ feito: true, feitoEm: agora(), feitoAo: 'responder' }); r.feito = true; } catch (e) { eng(e); } }
    if (l.length) { toast(l.length > 1 ? 'Retornos concluídos.' : 'Retorno concluído.'); cacheRtK = ''; }
  }
  ['enviarWA', 'enviarSup'].forEach(n => { const f = W[n]; if (typeof f !== 'function') return;
    const g = async function (i, t, extra) { const auto = extra && (extra.por === 'pesquisa' || extra.auto); const w = auto ? null : fx(() => inicioEspera(i)); const r = await f.apply(this, arguments); if (!auto) { fx(() => marcarResp(i, w)); fx(() => retornoFeito(i)); } return r; };
    if (n === 'enviarWA') enviarWA = g; else enviarSup = g; });

  /* ======================= passagem de turno ======================= */
  const TURNO_DIAS = 10;
  function turnosLista() { return Object.entries(E.turnos || {}).map(([id, t]) => ({ id, ...t })).filter(t => t && t.em && Date.now() - Date.parse(t.em) < TURNO_DIAS * 864e5).sort((a, b) => String(b.em).localeCompare(String(a.em))); }
  async function linhasDe(i, n) {
    try {
      if (i.canal === 'wa') { let ms = C.sel === i.key && C.msgs && C.msgs.length ? C.msgs : null; if (!ms) { const s = await FB.db.collection('wa_conversas').doc(i.id).collection('msgs').orderBy('em', 'desc').limit(n).get(); ms = s.docs.map(d => d.data()).reverse(); } return ms.filter(m => m.t && m.de !== 'sistema').slice(-n).map(m => `${m.de === 'cliente' ? 'Cliente' : m.de === 'bot' ? 'Assistente' : 'Equipe'}: ${String(m.t).slice(0, 300)}`).join('\n'); }
      if (i.canal === 'sistema') return (i.raw.msgs || []).filter(m => m.t).slice(-n).map(m => `${m.de === 'rh' ? 'Cliente' : m.de === 'bot' ? 'Assistente' : 'Equipe'}: ${String(m.t).slice(0, 300)}`).join('\n');
      if (i.canal === 'lead') return `Lead do site: ${String(i.raw.resumo || i.ultima || '').slice(0, 300)}`;
    } catch (e) { eng(e); }
    return String(i.ultima || '').slice(0, 300);
  }
  function dadosTurno(escopo) {
    const eu = meuEmail(), ab = itens().filter(i => i.etapa !== 'fim' && (escopo === 'equipe' ? true : lo(i.atendenteEmail) === eu));
    ab.sort((a, b) => (b.ultimaDe === 'cliente') - (a.ultimaDe === 'cliente') || String(a.clienteDesde || a.em).localeCompare(String(b.clienteDesde || b.em)));
    const fim = Date.now() + 36 * 3600e3, rts = (C.retornos || []).filter(r => !r.feito && r.quando && Date.parse(r.quando) <= fim).sort((a, b) => String(a.quando).localeCompare(String(b.quando)));
    return { ab, rts };
  }
  function textoBase({ ab, rts }, escopo) {
    const esperando = ab.filter(i => i.ultimaDe === 'cliente');
    const L = [];
    L.push(`Ficou aberto (${ab.length}):`); if (!ab.length) L.push('- Nada em aberto.');
    ab.slice(0, 25).forEach(i => L.push(`- ${i.nome}${i.empresa && i.empresa !== i.nome ? ' (' + i.empresa + ')' : ''} · ${i.fila ? FILAS[i.fila].nome : 'Triagem'}${escopo === 'equipe' ? ' · ' + (i.atendente || 'sem responsável') : ''}${i.ultimaDe === 'cliente' ? ` · esperando resposta há ${minFmt(minDesde(i.clienteDesde || i.em))}` : ''}`));
    L.push(''); L.push(`Retornos marcados (${rts.length}):`); if (!rts.length) L.push('- Nenhum retorno nas próximas 36 horas.');
    rts.forEach(r => L.push(`- ${diaHora(r.quando)} · ${r.cliente || r.empresa || 'Retorno'}${r.nota ? ': ' + r.nota : ''}${Date.parse(r.quando) < Date.now() ? ' (atrasado)' : ''}`));
    if (esperando.length) { L.push(''); L.push(`Clientes esperando resposta: ${esperando.length}. O mais antigo é ${esperando[0].nome}.`); }
    return L.join('\n');
  }
  async function montarTurno(escopo, cb) {
    const dd = dadosTurno(escopo), base = textoBase(dd, escopo);
    const amostra = dd.ab.slice(0, 12); const blocos = [];
    for (const i of amostra) { const l = await linhasDe(i, 8); blocos.push(`### ${i.nome}${i.empresa && i.empresa !== i.nome ? ' (' + i.empresa + ')' : ''} · ${i.fila ? FILAS[i.fila].nome : 'Triagem'}\n${l}${(i.raw.notasCrm || []).length ? '\nNotas internas: ' + i.raw.notasCrm.slice(-2).map(n => n.t).join(' | ').slice(0, 300) : ''}`); }
    let ia = '';
    if (blocos.length) {
      ia = await groq([{ role: 'system', content: 'Você monta a passagem de turno da equipe de atendimento da NEXUM (sistemas NEXUM RH, Portal do Colaborador e NEXUM Recrutamento e Seleção) para quem entra no próximo turno. Responda em português do Brasil, texto simples, sem markdown, sem asteriscos e sem emojis, exatamente com estas duas partes:\nSituação de cada conversa:\n- Nome: uma linha com a situação e o que falta fazer\nPrometido aos clientes:\n- Nome: o que a equipe prometeu na conversa e para quando (escreva "Nada prometido" se não houver)\nSó use o que está nas conversas. Não invente prazos, valores ou promessas.' }, { role: 'user', content: blocos.join('\n\n').slice(0, 14000) }], 900);
      ia = String(ia || '').replace(/\*\*/g, '').replace(/^#+\s*/gm, '').trim();
    }
    cb({ dd, texto: base + (ia ? '\n\n' + ia : blocos.length ? '\n\nA IA não respondeu agora: a situação de cada conversa e as promessas ficaram de fora. Escreva abaixo o que for importante.' : '') });
  }
  function fazerTurno(escopo) {
    const coordena = ehCoord(); escopo = escopo || 'meus';
    modal('Passagem de turno', `${coordena ? `<div class="rz27-tabs" role="tablist"><button type="button" data-te="meus" class="${escopo === 'meus' ? 'on' : ''}">Os meus atendimentos</button><button type="button" data-te="equipe" class="${escopo === 'equipe' ? 'on' : ''}">Toda a equipe</button></div>` : ''}<div id="rz27-tb"><div class="rs-load">${I('ia')}<span>Lendo as conversas abertas e os retornos…</span></div></div>`,
      { largo: true, foot: '<button class="btn sec" data-close>Fechar</button><button class="btn sec" id="rz27-tcp" disabled>Copiar</button><button class="btn" id="rz27-tsv" disabled>Salvar para o próximo turno</button>', onMount: m => {
        $$('[data-te]', m).forEach(b => b.onclick = () => fazerTurno(b.dataset.te));
        montarTurno(escopo, ({ dd, texto }) => {
          const b = $('#rz27-tb', m); if (!b || !D.body.contains(b)) return;
          b.innerHTML = `<p class="hint" style="margin-top:0">Confira e ajuste antes de salvar. Quem entrar no próximo turno vê esta passagem ao abrir o CRM.</p><textarea class="inp" id="rz27-tt" rows="14" maxlength="6000">${esc(texto)}</textarea><div class="fld" style="margin-top:10px"><label for="rz27-tx">Recado para quem entra (opcional)</label><textarea class="inp" id="rz27-tx" rows="2" maxlength="600" placeholder="Ex.: a Padaria Sol vai mandar o comprovante até as 10h"></textarea></div>`;
          const cp = $('#rz27-tcp', m), sv = $('#rz27-tsv', m); cp.disabled = sv.disabled = false;
          cp.onclick = () => { try { navigator.clipboard.writeText($('#rz27-tt', m).value).then(() => toast('Passagem copiada.')); } catch (e) { } };
          sv.onclick = async () => { sv.disabled = true; const id = 't' + Date.now().toString(36) + rid().slice(0, 4);
            const t = { por: C.nome, porEmail: meuEmail(), papel: C.papel, em: agora(), escopo, texto: $('#rz27-tt', m).value.trim().slice(0, 6000), recado: $('#rz27-tx', m).value.trim().slice(0, 600), abertos: dd.ab.length, retornos: dd.rts.length, lidoPor: [] };
            const velhos = {}; Object.entries(E.turnos || {}).forEach(([k, v]) => { if (!v || !v.em || Date.now() - Date.parse(v.em) >= TURNO_DIAS * 864e5) velhos[k] = firebase.firestore.FieldValue.delete(); });
            try { await FB.db.doc('plataforma/crm').set({ turnos: { ...velhos, [id]: t } }, { merge: true }); E.turnos = { ...(E.turnos || {}), [id]: t }; LS.set('crmnx:turno27', id); fechar(); toast('Passagem de turno salva. Quem entrar no próximo turno vai ver.'); fx(desenharNav); }
            catch (e) { sv.disabled = false; toast('Não foi possível salvar: ' + (e.code || e.message), true); } };
        });
      } });
  }
  function lerTurno(t) {
    modal(`Passagem de turno de ${t.por || 'alguém da equipe'}`, `<p class="hint" style="margin-top:0">${esc(diaHora(t.em))} · ${t.escopo === 'equipe' ? 'toda a equipe' : 'atendimentos de ' + esc(t.por || '')} · ${+t.abertos || 0} aberto(s), ${+t.retornos || 0} retorno(s)</p>${t.recado ? `<div class="rz27-sug" style="color:inherit">${I('nota')} <b>Recado:</b> ${esc(t.recado)}</div>` : ''}<pre class="rz27-tn">${esc(t.texto || '')}</pre>${(t.lidoPor || []).length ? `<p class="hint">Já leram: ${esc(t.lidoPor.map(e => (membros().find(m => lo(m.email) === lo(e)) || { nome: e }).nome).join(', '))}</p>` : ''}`,
      { largo: true, foot: '<button class="btn sec" data-close>Fechar</button><button class="btn sec" id="rz27-tl2">Outras passagens</button>' + (t.porEmail !== meuEmail() ? '<button class="btn" id="rz27-tok">Li a passagem</button>' : ''), onMount: m => {
        $('#rz27-tl2', m).onclick = () => abrirTurnos();
        const ok = $('#rz27-tok', m); if (ok) ok.onclick = async () => { marcarLido(t); fechar(); toast('Marcado como lido.'); };
      } });
    LS.set('crmnx:turno27', t.id);
  }
  async function marcarLido(t) { const eu = meuEmail(); if (!eu || (t.lidoPor || []).includes(eu) || t.porEmail === eu) return; try { await FB.db.doc('plataforma/crm').set({ turnos: { [t.id]: { lidoPor: firebase.firestore.FieldValue.arrayUnion(eu) } } }, { merge: true }); } catch (e) { eng(e); } }
  function pintarTurnos() {
    const el = $('#rz27-tl'); if (!el) return; const l = turnosLista();
    el.innerHTML = l.length ? l.map(t => `<div role="button" tabindex="0" data-tid="${esc(t.id)}"><b>${esc(t.por || 'Equipe')} · ${esc(diaHora(t.em))}</b><span>${t.escopo === 'equipe' ? 'Toda a equipe' : 'Atendimentos da pessoa'} · ${+t.abertos || 0} aberto(s) · ${+t.retornos || 0} retorno(s)${(t.lidoPor || []).length ? ' · lida por ' + t.lidoPor.length : ''}</span></div>`).join('') : `<div class="vazio" style="padding:20px 0;cursor:default;border:0">${I('rz27_turno')}<div>Nenhuma passagem de turno nos últimos ${TURNO_DIAS} dias.</div></div>`;
    $$('[data-tid]', el).forEach(x => { const go = () => { const t = l.find(y => y.id === x.dataset.tid); if (t) lerTurno(t); }; x.onclick = go; x.onkeydown = e => { if (e.key === 'Enter') go(); }; });
  }
  function abrirTurnos() { modal('Passagem de turno', `<p class="hint" style="margin-top:0">No fim do expediente, a IA monta o resumo do que ficou aberto, do que foi prometido aos clientes e dos retornos marcados, para quem entra no próximo turno.</p><div id="rz27-tl" class="rz27-tl"></div>`, { largo: true, foot: '<button class="btn sec" data-close>Fechar</button><button class="btn" id="rz27-tn">Fazer a minha passagem</button>', onMount: m => { pintarTurnos(); $('#rz27-tn', m).onclick = () => fazerTurno(); } }); }
  function ofereceTurno() {
    const eu = meuEmail(), n = itens().filter(i => i.etapa !== 'fim' && lo(i.atendenteEmail) === eu).length; if (!n) return;
    modal('Fim do expediente', `<p style="margin-top:0">Você tem ${n} atendimento${n > 1 ? 's' : ''} em aberto. Quer deixar a passagem de turno para quem entra depois?</p>`, { foot: '<button class="btn sec" data-close>Agora não</button><button class="btn" id="rz27-ofs">Fazer a passagem</button>', onMount: m => { $('#rz27-ofs', m).onclick = () => fazerTurno(); } });
  }
  /* aviso para quem entra: a passagem mais nova de outra pessoa, das últimas 16 horas, ainda não vista */
  function avisoTurno() {
    if (!C.user || $('#rz27-av')) return; const eu = meuEmail(), visto = LS.get('crmnx:turno27', '');
    const t = turnosLista().find(x => x.porEmail !== eu && Date.now() - Date.parse(x.em) < 16 * 3600e3); if (!t || t.id === visto || (t.lidoPor || []).includes(eu)) return;
    let box = $('#lbr'); if (!box) { box = D.createElement('div'); box.id = 'lbr'; box.className = 'lbr'; box.setAttribute('aria-live', 'polite'); D.body.appendChild(box); }
    const c = D.createElement('div'); c.className = 'lbr-c'; c.id = 'rz27-av'; c.setAttribute('role', 'status');
    c.innerHTML = `<button class="lbr-x" aria-label="Fechar aviso">${I('x')}</button><h5>${I('rz27_turno')}Passagem de turno · ${hora(t.em)}</h5><b>${esc(t.por || 'Equipe')} deixou o resumo do turno</b><p>${+t.abertos || 0} atendimento(s) em aberto e ${+t.retornos || 0} retorno(s) marcado(s).${t.recado ? ' Recado: ' + esc(String(t.recado).slice(0, 120)) : ''}</p><div class="row"><button class="btn sm" data-tv="ler">Ler a passagem</button></div>`;
    $('.lbr-x', c).onclick = () => { LS.set('crmnx:turno27', t.id); c.remove(); }; $('[data-tv="ler"]', c).onclick = () => { c.remove(); lerTurno(t); };
    box.appendChild(c);
  }

  /* ======================= produtividade ======================= */
  const med = a => { if (!a.length) return null; const s = a.slice().sort((x, y) => x - y), h = s.length >> 1; return s.length % 2 ? s[h] : Math.round((s[h - 1] + s[h]) / 2); };
  const fmin = n => n == null ? '—' : minFmt(Math.round(n));
  function periodo(k) { const f = new Date(), i = new Date(); i.setHours(0, 0, 0, 0); if (k === '7') i.setDate(i.getDate() - 6); else if (k === '30') i.setDate(i.getDate() - 29); else if (k === 'mes') i.setDate(1); return { ini: i.toISOString(), fim: f.toISOString() }; }
  async function buscar(ini) {
    const out = { wa: [], sup: [], leads: [] };
    const tenta = async (q, alt) => { try { return (await q.get()).docs.map(d => ({ id: d.id, ...d.data() })); } catch (e) { eng(e); return alt; } };
    out.wa = await tenta(FB.db.collection('wa_conversas').where('atualizadoEm', '>=', ini).orderBy('atualizadoEm', 'desc').limit(2000), C.wa.filter(c => String(c.atualizadoEm || '') >= ini));
    if (podeSup()) out.sup = (await tenta(FB.db.collection('suporte').where('atualizadoEm', '>=', ini).orderBy('atualizadoEm', 'desc').limit(1500), C.sup.filter(x => String(x.atualizadoEm || '') >= ini))).filter(x => x.protocolo);
    if (podeLeads()) out.leads = C.leads.slice();
    return out;
  }
  /* calcula os números por pessoa (e-mail) no período */
  function calcular(dados, ini, fim) {
    const P = {}, dentro = s => !!s && s >= ini && s <= fim;
    const pes = (email, nome) => { const e = lo(email); if (!e) return null; return P[e] = P[e] || { email: e, nome: nome || (membros().find(m => lo(m.email) === e) || {}).nome || e.split('@')[0], atend: 0, fin: 0, abertos: 0, pr: [], res: [], notas: [] }; };
    (dados.wa || []).forEach(c => { const o = pes(c.atendenteEmail, c.atendente); const r1 = c.resp1; const p1 = r1 && dentro(r1.em) ? pes(r1.porEmail || c.atendenteEmail, r1.por) : null; if (p1) p1.pr.push(+r1.min || 0);
      if (!o) return; const fimC = c.coluna === 'fim'; if (dentro(c.atualizadoEm) || dentro(c.finalizadoEm)) o.atend++; if (!fimC && !c.oculto) o.abertos++;
      if (fimC && dentro(c.finalizadoEm)) { o.fin++; const ini2 = [c.triadoEm, c.reabertoEm, c.atribuidoEm].filter(Boolean).sort().pop() || c.criadoEm; if (ini2 && c.finalizadoEm > ini2) o.res.push((Date.parse(c.finalizadoEm) - Date.parse(ini2)) / 6e4); }
      if (c.avaliacao && +c.avaliacao.nota && dentro(c.avaliacao.em || c.finalizadoEm || c.atualizadoEm)) o.notas.push(+c.avaliacao.nota); });
    (dados.sup || []).forEach(x => { const o = pes(x.atendenteEmail || x.concluidoPor, x.atendente); const r1 = x.resp1; let p1 = r1 && dentro(r1.em) ? pes(r1.porEmail || x.atendenteEmail, r1.por) : null; if (p1) p1.pr.push(+r1.min || 0);
      if (!o) return; const fimX = ['concluido', 'cancelado'].includes(x.status); if (dentro(x.atualizadoEm) || dentro(x.concluidoEm)) o.atend++; if (!fimX) o.abertos++;
      if (x.status === 'concluido' && dentro(x.concluidoEm)) { o.fin++; if (x.criadoEm && x.concluidoEm > x.criadoEm) o.res.push((Date.parse(x.concluidoEm) - Date.parse(x.criadoEm)) / 6e4); }
      if (x.avaliacao && +x.avaliacao.nota && dentro(x.avaliacao.em || x.concluidoEm || x.atualizadoEm)) o.notas.push(+x.avaliacao.nota); });
    (dados.leads || []).forEach(l => { const o = pes(l.atendenteEmail || l.vendedorEmail, l.atendente || l.vendedor); if (!o) return; const fz = l.ganhoEm || l.perdidoEm; const st2 = l.status || 'novo';
      if (dentro(l.em) || dentro(fz) || dentro(l.atualizadoEm)) o.atend++; if (['novo', 'contato'].includes(st2)) o.abertos++; if (['ganho', 'perdido'].includes(st2) && dentro(fz)) { o.fin++; if (l.em && fz > l.em) o.res.push((Date.parse(fz) - Date.parse(l.em)) / 6e4); } });
    return Object.values(P).map(o => ({ ...o, prMed: med(o.pr), resMed: med(o.res), nota: o.notas.length ? Math.round(o.notas.reduce((s, n) => s + n, 0) / o.notas.length * 10) / 10 : null }));
  }
  async function produtividadeDe(email, k) { const { ini, fim } = periodo(k || 'mes'); const d = await buscar(ini); return calcular(d, ini, fim).find(o => o.email === lo(email)) || null; }
  function abrirProd(k) {
    k = k || LS.get('crmnx:prod27', '7'); const todosV = ehCoord(); LS.set('crmnx:prod27', k);
    const TABS = [['hoje', 'Hoje'], ['7', '7 dias'], ['30', '30 dias'], ['mes', 'Este mês']];
    modal(todosV ? 'Produtividade da equipe' : 'Os meus números', `<div class="rz27-tabs" role="tablist">${TABS.map(([v, n]) => `<button type="button" data-pk="${v}" class="${v === k ? 'on' : ''}" role="tab" aria-selected="${v === k}">${n}</button>`).join('')}</div><div id="rz27-pb"><p class="hint">Calculando…</p></div>`,
      { largo: true, foot: `<button class="btn sec" data-close>Fechar</button>${todosV ? '<button class="btn sec" id="rz27-pcsv" disabled>Baixar planilha</button>' : ''}`, onMount: async m => {
        $$('[data-pk]', m).forEach(b => b.onclick = () => abrirProd(b.dataset.pk));
        const { ini, fim } = periodo(k); const d = await buscar(ini); const b = $('#rz27-pb', m); if (!b || !D.body.contains(b)) return;
        let l = calcular(d, ini, fim); const eu = meuEmail(); if (!todosV) l = l.filter(o => o.email === eu);
        const mapa = new Map(l.map(o => [o.email, o])); if (todosV) membros().forEach(mb => { if (!mapa.has(lo(mb.email)) && mb.papel !== 'dono') l.push({ email: lo(mb.email), nome: mb.nome, atend: 0, fin: 0, abertos: 0, pr: [], res: [], notas: [], prMed: null, resMed: null, nota: null }); });
        else if (!l.length) l = [{ email: eu, nome: C.nome, atend: 0, fin: 0, abertos: 0, pr: [], res: [], notas: [], prMed: null, resMed: null, nota: null }];
        l.sort((a, c) => c.atend - a.atend || a.nome.localeCompare(c.nome));
        const tot = { atend: l.reduce((s, o) => s + o.atend, 0), fin: l.reduce((s, o) => s + o.fin, 0), pr: med(l.flatMap(o => o.pr)), res: med(l.flatMap(o => o.res)), notas: l.flatMap(o => o.notas) };
        const nt = tot.notas.length ? (Math.round(tot.notas.reduce((s, n) => s + n, 0) / tot.notas.length * 10) / 10).toLocaleString('pt-BR') : '—';
        const corPr = n => n == null ? '' : n <= 15 ? 'color:var(--ok)' : n <= 60 ? 'color:var(--warn)' : 'color:var(--bad)';
        b.innerHTML = `<div class="rz27-kp"><div><b>${tot.atend}</b><span>atendimentos</span></div><div><b>${tot.fin}</b><span>finalizados</span></div><div><b style="${corPr(tot.pr)}">${fmin(tot.pr)}</b><span>1ª resposta (mediana)</span></div><div><b>${fmin(tot.res)}</b><span>tempo até resolver (mediana)</span></div><div><b>${nt}</b><span>nota dos clientes${tot.notas.length ? ` (${tot.notas.length})` : ''}</span></div></div>
          <div class="rz27-wrap"><table class="rz27-tb"><thead><tr><th>${todosV ? 'Pessoa' : 'Você'}</th><th>Atendimentos</th><th>Finalizados</th><th>Abertos agora</th><th>1ª resposta</th><th>Até resolver</th><th>Nota</th></tr></thead><tbody>${l.map(o => `<tr data-pe="${esc(o.email)}"><td><b>${esc(o.nome)}</b>${o.email === eu ? ' <span class="hint">(você)</span>' : ''}</td><td>${o.atend}</td><td>${o.fin}</td><td>${o.abertos}</td><td style="${corPr(o.prMed)};font-weight:700">${fmin(o.prMed)}${o.pr.length ? ` <span class="hint">(${o.pr.length})</span>` : ''}</td><td>${fmin(o.resMed)}</td><td>${o.nota == null ? '—' : o.nota.toLocaleString('pt-BR') + ` <span class="hint">(${o.notas.length})</span>`}</td></tr>`).join('')}</tbody></table></div>
          <p class="hint" style="margin:10px 0 0">Atendimentos: conversas com a pessoa como responsável que tiveram movimento no período. 1ª resposta: do cliente entrar na fila até a primeira mensagem da equipe (gravada a partir de 27/12/2026). Até resolver: da entrada na fila até finalizar. Nota: avaliação de 1 a 5 dada pelo cliente. ${todosV ? 'Cada pessoa da equipe vê só os próprios números.' : 'Só você vê os seus números aqui; a coordenação vê os de toda a equipe.'}</p>`;
        const cs = $('#rz27-pcsv', m); if (cs) { cs.disabled = false; cs.onclick = () => { const linhas = [['Pessoa', 'E-mail', 'Atendimentos', 'Finalizados', 'Abertos agora', '1a resposta mediana (min)', 'Respostas medidas', 'Ate resolver mediana (min)', 'Nota media', 'Avaliacoes'], ...l.map(o => [o.nome, o.email, o.atend, o.fin, o.abertos, o.prMed == null ? '' : Math.round(o.prMed), o.pr.length, o.resMed == null ? '' : Math.round(o.resMed), o.nota == null ? '' : String(o.nota).replace('.', ','), o.notas.length])];
          const csvT = '\ufeff' + linhas.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(';')).join('\n'); const a = D.createElement('a'); a.href = URL.createObjectURL(new Blob([csvT], { type: 'text/csv;charset=utf-8' })); a.download = `produtividade-${k}-${new Date().toISOString().slice(0, 10)}.csv`; D.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 500); }; }
      } });
  }

  /* ======================= menu ======================= */
  function navEq() {
    const el = $('#nav'); if (!el || el.closest('#cl-win')) return;
    let g = $('#rz27-g', el); const c = cfg();
    const h = `<h6>Equipe</h6><button type="button" id="nv-rz27">${I('rz27_roda')}<span>Rodízio das conversas</span><i class="${c.ativo ? 'rz27-on' : 'rz27-off'}">${c.ativo ? 'LIGADO' : 'DESLIGADO'}</i></button><button type="button" id="nv-tn27">${I('rz27_turno')}<span>Passagem de turno</span></button><button type="button" id="nv-pd27">${I('rz27_barras')}<span>${ehCoord() ? 'Produtividade' : 'Os meus números'}</span></button>`;
    if (!g) { g = D.createElement('div'); g.id = 'rz27-g'; g.className = 'rz27-g cl-gst'; const ref = $('#cl-gst', el); const fl = [...el.children].find(x => x.tagName === 'H6'); if (ref) ref.after(g); else if (fl) fl.before(g); else el.appendChild(g); }
    if (g.dataset.h !== h) { g.innerHTML = h; g.dataset.h = h; }
    const fe = () => el.classList.remove('aberto');
    $('#nv-rz27', g).onclick = () => { fe(); abrirRodizio(); }; $('#nv-tn27', g).onclick = () => { fe(); abrirTurnos(); }; $('#nv-pd27', g).onclick = () => { fe(); abrirProd(); };
    /* status no pé do menu: mostra a pausa e até quando */
    const sb = $('#nv-st', el); if (sb && C.meuStatus === 'pausa' && pausaVale(E.pausa)) { const tx = `${E.pausa.nome || 'Pausa'} até ${hora(E.pausa.ate)} ▾`; const ic = sb.querySelector('i'); if (!sb.dataset.rz || sb.dataset.rz !== tx) { sb.innerHTML = (ic ? ic.outerHTML : '') + esc(tx); sb.dataset.rz = tx; } sb.title = 'Em pausa: fora do rodízio. Toque para voltar.'; }
  }
  if (typeof desenharNav === 'function') { const _dn = desenharNav; desenharNav = function () { const r = _dn.apply(this, arguments); fx(navEq); return r; }; }

  W.CRM_EQ27 = { lerQuando, pedidoRetorno, plano: () => plano(itens()), rodizio, lider, candidatos, elegivel, cfg, entrarPausa, checarPausa, fazerTurno, abrirTurnos, abrirProd, abrirRodizio, calcular, produtividadeDe, inicioEspera, abrirComMensagem, avisoTurno, E };
  W.crmProdutividade = produtividadeDe;
  fx(() => { if (C.user && FB && FB.db) { ouvirEq(); if ($('#nav')) desenharNav(); } });
})();
