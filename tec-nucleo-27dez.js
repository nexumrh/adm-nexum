/* =====================================================================
   Suporte técnico no Painel da Equipe: base comum (27/12/2026, pedido da Wevellen,
   itens 14, 15, 16, 19 e 20 da lista de 27/12).
   - Grupo novo "SUPORTE TÉCNICO" no menu: Fila técnica, Publicações, Pós-incidente
     e Base técnica (os arquivos tec-*-27dez.js põem cada tela aqui).
   - Equipe técnica = a proprietária, a coordenação e quem a proprietária marcar em
     Fila técnica > Equipe técnica (campo tecnico no cadastro da equipe).
   - Publicações do GitHub (repositórios públicos da NEXUM), guardadas por 10 minutos
     no aparelho e em tecPub/cache, para a fila, o alerta e a linha do tempo.
   - window.NXTEC: novo(dados) cria um chamado na fila técnica (outros threads usam).
   Voltar: tirar as linhas <script src="tec-*-27dez.js"> do index.html.
   ===================================================================== */
(function () {
  'use strict';
  if (typeof NAV === 'undefined' || typeof go !== 'function' || typeof modal !== 'function' || window.NXTEC) return;
  const W = window, D = document;
  const ok = f => { try { return f(); } catch (e) { self.__eng && __eng(e); return undefined; } };
  const E = s => (typeof esc === 'function' ? esc(s) : String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])));
  const SV = (d, w) => `<svg viewBox="0 0 24 24" width="${w || 18}" height="${w || 18}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const IC = {
    fila: '<rect x="3" y="4" width="5" height="16" rx="1.5"/><rect x="10" y="4" width="5" height="11" rx="1.5"/><rect x="17" y="4" width="4" height="7" rx="1.5"/>',
    pub: '<circle cx="6" cy="6" r="2.5"/><circle cx="6" cy="18" r="2.5"/><circle cx="18" cy="9" r="2.5"/><path d="M6 8.5v7M18 11.5c0 4-6 3-10 5"/>',
    inc: '<path d="M9 3h6l1 3H8z"/><rect x="4" y="6" width="16" height="15" rx="2"/><path d="M8 11h8M8 15h5"/>',
    base: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5M9 7h6M9 11h6"/>',
    alerta: '<path d="M12 3 2 20h20z"/><path d="M12 10v4M12 17h.01"/>', ok: '<path d="m5 12 5 5 9-10"/>',
    relogio: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', pessoa: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    mais: '<path d="M12 5v14M5 12h14"/>', voltar: '<path d="M9 14 4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/>', link: '<path d="M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1"/><path d="M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1"/>',
    escudo: '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/>', busca: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    lapis: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13 7 4 4"/>', copiar: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1"/>',
    imprimir: '<path d="M6 9V3h12v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M6 14h12v7H6z"/>', sino: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 8 3 8H3s3-1 3-8"/><path d="M10 20a2 2 0 0 0 4 0"/>'
  };
  const agora = () => new Date().toISOString();
  const tsMs = v => { if (!v) return null; if (typeof v === 'number') return v; if (v.toDate) return v.toDate().getTime(); if (v.seconds) return v.seconds * 1000; const t = Date.parse(v); return isNaN(t) ? null : t; };
  const fdh = v => { const t = tsMs(v); return t ? new Date(t).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }).replace(',', '') : '—'; };
  const fdc = v => { const t = tsMs(v); return t ? new Date(t).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }).replace(',', '') : '—'; };
  const ha = v => { const t = tsMs(v); if (!t) return ''; const m = Math.round((Date.now() - t) / 6e4); return m < 1 ? 'agora' : m < 60 ? `há ${m} min` : m < 1440 ? `há ${Math.round(m / 60)} h` : `há ${Math.round(m / 1440)} dia${Math.round(m / 1440) > 1 ? 's' : ''}`; };
  const dur = ms => { if (ms == null || isNaN(ms)) return '—'; const neg = ms < 0; ms = Math.abs(ms); const m = Math.round(ms / 6e4), h = Math.floor(m / 60), d = Math.floor(h / 24); const t = d >= 1 ? `${d} dia${d > 1 ? 's' : ''}${h % 24 ? ' e ' + (h % 24) + ' h' : ''}` : h >= 1 ? `${h} h${m % 60 ? ' ' + (m % 60) + ' min' : ''}` : `${m} min`; return neg ? '-' + t : t; };
  const norm = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  const papel = () => ok(() => papelAtual()) || 'suporte';
  const dono = () => ok(() => A.papel === 'dono') || false;
  const meuEmail = () => String(ok(() => (A.user && A.user.email) || (FB.auth.currentUser || {}).email) || '').toLowerCase();
  const meuNome = () => ok(() => (A.membro && A.membro.nome) || (typeof nomeEu === 'function' && nomeEu())) || meuEmail();
  /* equipe técnica: proprietária, coordenação ou marcado pela proprietária (o banco confere a mesma coisa) */
  const ehTec = () => dono() || papel() === 'coordenador' || ok(() => !!(A.membro && A.membro.tecnico)) || false;
  const log = (acao, txt) => ok(() => typeof logEq === 'function' && logEq(acao, String(txt || '').slice(0, 300)));
  const copiar = (txt, msg) => navigator.clipboard.writeText(txt).then(() => toast(msg || 'Copiado.'), () => toast('Não foi possível copiar. Selecione o texto e copie.', true));
  const tenants = () => ok(() => A.tenants) || [];
  const tPorId = id => tenants().find(t => t.id === id);
  const erroTxt = e => e && e.code === 'permission-denied' ? 'O banco recusou. Falta colar as regras novas (pacote COLAR-TUDO mais novo, item 2).' : 'Não foi possível: ' + ((e && (e.code || e.message)) || 'erro');

  /* ---------------- gravidade e etapas (14) ---------------- */
  const GRAV = {
    parado: { rot: 'Sistema parado', h: 4, cor: '#C81E1E', bg: '#FDE8E8', dica: 'Ninguém da empresa consegue usar uma parte importante (entrar, bater ponto, fazer a folha).' },
    quebrada: { rot: 'Função quebrada', h: 24, cor: '#B45309', bg: '#FBF1DF', dica: 'Uma função dá erro, mas o resto funciona ou tem um jeito de contornar.' },
    visual: { rot: 'Erro visual', h: 72, cor: '#1F4FD8', bg: '#E8F0FF', dica: 'Texto, cor, alinhamento ou tela torta, sem impedir o trabalho.' },
    duvida: { rot: 'Dúvida', h: 120, cor: '#475467', bg: '#EEF1F6', dica: 'Pergunta técnica que precisa de quem conhece o sistema por dentro.' }
  };
  const ETAPAS = [['novo', 'Novo'], ['analise', 'Em análise'], ['correcao', 'Em correção'], ['publicado', 'Publicado'], ['confirmado', 'Confirmado com o cliente']];
  const ETAPA_CLIENTE = { novo: 'Em análise', analise: 'Em análise', correcao: 'Em correção', publicado: 'Corrigido', confirmado: 'Corrigido e confirmado' };
  const etapaRot = k => (ETAPAS.find(e => e[0] === k) || [k, k])[1];
  const aberto = c => ['novo', 'analise', 'correcao'].includes(c.etapa || 'novo');
  const horasGrav = (g, cfg) => { const h = cfg && cfg.prazos && +cfg.prazos[g]; return h > 0 ? h : (GRAV[g] || GRAV.quebrada).h; };

  /* ---------------- sistemas e repositórios (16) ---------------- */
  const REPOS = [
    ['nexum-rh', 'NEXUM RH e Portal', /\brh\b|portal|ponto|nexum rh|vagas\.html|status/],
    ['adm-nexum', 'Painel, CRM e NEX', /painel|crm|equipe|nex\b|dono/],
    ['recrutamentonexum', 'Recrutamento', /recrut|sele/],
    ['paynexum', 'NEXUM PAY', /pay|pagament/],
    ['nexum-vendas', 'Site de vendas', /site|vendas|blog|guia/]
  ];
  const repoDoSistema = s => { const n = norm(s); const r = REPOS.find(([, , re]) => re.test(n)); return r ? r[0] : ''; };
  const repoNome = k => (REPOS.find(r => r[0] === k) || [k, k])[1];
  const SISTEMAS = ['NEXUM RH', 'Portal do Colaborador', 'Ponto pelo rosto', 'Recrutamento e Seleção', 'NEXUM PAY', 'Painel da Equipe', 'CRM', 'NEX', 'Site de vendas', 'Servidor ou integração'];

  const PUB = { lista: [], em: 0, erro: '', carregando: null };
  const PUB_LS = 'nx:tec:pub';
  async function publicacoes(forcar) {
    if (PUB.carregando) return PUB.carregando;
    if (!forcar && PUB.em && Date.now() - PUB.em < 10 * 60e3) return PUB;
    if (!forcar) { const c = ok(() => JSON.parse(localStorage.getItem(PUB_LS))); if (c && c.em && Date.now() - c.em < 10 * 60e3 && Array.isArray(c.lista)) { PUB.lista = c.lista; PUB.em = c.em; return PUB; } }
    PUB.carregando = (async () => {
      const out = []; let falhou = 0;
      await Promise.all(REPOS.map(async ([r]) => {
        try {
          const res = await fetch(`https://api.github.com/repos/nexumrh/${r}/commits?per_page=40`, { headers: { Accept: 'application/vnd.github+json' } });
          if (!res.ok) throw new Error('http ' + res.status);
          const j = await res.json();
          (j || []).forEach(c => out.push({ id: r + '_' + c.sha.slice(0, 7), repo: r, sha: c.sha, msg: String((c.commit && c.commit.message) || '').slice(0, 1500), em: (c.commit && c.commit.committer && c.commit.committer.date) || (c.commit && c.commit.author && c.commit.author.date) || '', autor: (c.commit && c.commit.author && c.commit.author.name) || '', url: c.html_url || `https://github.com/nexumrh/${r}/commit/${c.sha}` }));
        } catch (e) { falhou++; }
      }));
      if (falhou && !out.length) {
        /* sem resposta do GitHub (limite de consultas por hora): usa a cópia que alguém da equipe guardou */
        try { const s = await FB.db.doc('tecPub/cache').get(); const d = s.exists ? s.data() : null; if (d && Array.isArray(d.lista)) { PUB.lista = d.lista; PUB.em = Date.now() - 9 * 60e3; PUB.erro = 'O GitHub não respondeu agora. Mostrando a cópia de ' + fdh(d.em) + '.'; return PUB; } } catch (e) { }
        PUB.erro = 'O GitHub não respondeu agora (ele limita as consultas por hora). Tente de novo em alguns minutos.'; return PUB;
      }
      out.sort((a, b) => String(b.em).localeCompare(String(a.em)));
      PUB.lista = out; PUB.em = Date.now(); PUB.erro = falhou ? `${falhou} repositório${falhou > 1 ? 's' : ''} não respondeu agora; os outros estão na lista.` : '';
      ok(() => localStorage.setItem(PUB_LS, JSON.stringify({ em: PUB.em, lista: out })));
      ok(() => FB.db.doc('tecPub/cache').set({ em: agora(), por: meuEmail(), lista: out.slice(0, 120).map(p => ({ ...p, msg: p.msg.slice(0, 400) })) }).catch(() => {}));
      return PUB;
    })();
    try { return await PUB.carregando; } finally { PUB.carregando = null; }
  }
  /* publicação do repositório que veio logo antes de um momento (até 3 dias antes) */
  function pubAntes(repo, momento, dias) {
    const t = tsMs(momento); if (!t || !repo) return null; const lim = t - (dias || 3) * 864e5;
    return PUB.lista.find(p => p.repo === repo && tsMs(p.em) <= t && tsMs(p.em) >= lim) || null;
  }
  const pubTitulo = p => String(p.msg || '').split('\n')[0].slice(0, 160);
  const pubLinha = p => p ? `${fdc(p.em)} · ${repoNome(p.repo)}: ${pubTitulo(p)}` : '';

  /* ---------------- configuração (prazos e alerta) ---------------- */
  const CFG = { prazos: {}, alerta: { limite: 30, minutos: 10, ligado: true }, lido: false };
  async function lerCfg() {
    try { const s = await FB.db.doc('tecAlertas/_config').get(); if (s.exists) { const d = s.data(); CFG.prazos = d.prazos || {}; CFG.alerta = Object.assign({ limite: 30, minutos: 10, ligado: true }, d.alerta || {}); } } catch (e) { }
    CFG.lido = true; return CFG;
  }

  /* ---------------- criar chamado técnico (API para outros threads e telas) ---------------- */
  const LIM = (s, n) => String(s == null ? '' : s).slice(0, n);
  async function novo(d) {
    d = d || {}; const g = GRAV[d.gravidade] ? d.gravidade : 'quebrada', em = agora();
    if (!CFG.lido) await lerCfg();
    const doc = {
      origem: ['suporte', 'wa', 'incidente', 'alerta', 'manual', 'publicacao'].includes(d.origem) ? d.origem : 'manual',
      protocolo: LIM(d.protocolo, 40), tid: LIM(d.tid, 60), empresa: LIM(d.empresa || (tPorId(d.tid) || {}).nome, 120),
      sistema: LIM(d.sistema, 60), tela: LIM(d.tela, 120), titulo: LIM(d.titulo, 160) || 'Chamado técnico', descricao: LIM(d.descricao, 3000),
      print: typeof d.print === 'string' && d.print.length < 700000 ? d.print : '', erros: (Array.isArray(d.erros) ? d.erros : []).slice(0, 10).map(x => LIM(typeof x === 'string' ? x : JSON.stringify(x), 400)),
      versao: LIM(d.versao, 80), navegador: LIM(d.navegador, 200), passos: (Array.isArray(d.passos) ? d.passos : String(d.passos || '').split('\n')).map(x => LIM(x, 300)).filter(Boolean).slice(0, 20),
      incidenteId: LIM(d.incidenteId, 80), alertaId: LIM(d.alertaId, 120), pubId: LIM(d.pubId, 60), empresas: (Array.isArray(d.empresas) ? d.empresas : []).slice(0, 40).map(x => LIM(x, 120)),
      gravidade: g, etapa: 'novo', criadoEm: em, atualizadoEm: em, prazoEm: new Date(Date.now() + horasGrav(g, CFG) * 36e5).toISOString(),
      criadoPor: { email: meuEmail(), nome: LIM(meuNome(), 120) }, resp: null,
      hist: [{ em, por: LIM(meuNome(), 120), etapa: 'novo', txt: LIM(d.nota || 'Chamado aberto na fila técnica', 300) }]
    };
    const ref = await FB.db.collection('tecFila').add(doc);
    log('tec-novo', `${GRAV[g].rot}: ${doc.titulo}${doc.empresa ? ' · ' + doc.empresa : ''}`);
    if (doc.protocolo) ok(() => FB.db.doc('suporte/' + doc.protocolo).update({ tec: { id: ref.id, etapa: 'novo', rotulo: ETAPA_CLIENTE.novo, em } }).catch(() => {}));
    return ref.id;
  }

  /* ---------------- menu ---------------- */
  const VIEWS = {};
  function view(k, nome, ic, fn, o) {
    VIEWS[k] = { nome, fn, soTec: !!(o && o.soTec) };
    if (typeof ICO === 'object') ICO[k] = ic;
    if (!NAV.some(n => n[0] === k)) NAV.push([k, nome]);
    if (typeof PAPEL_NX === 'object') Object.values(PAPEL_NX).forEach(p => { const l = p && p[1]; if (Array.isArray(l) && !l.includes(k)) l.push(k); });
    if (typeof MENU_GRUPOS !== 'undefined') {
      let g = MENU_GRUPOS.find(x => x[0] === 'SUPORTE TÉCNICO');
      if (!g) { g = ['SUPORTE TÉCNICO', []]; const i = MENU_GRUPOS.findIndex(x => x[0] === 'CLIENTES'); MENU_GRUPOS.splice(i < 0 ? MENU_GRUPOS.length : i, 0, g); }
      if (!g[1].includes(k)) g[1].push(k);
    }
    remontar();
  }
  let _rt = 0;
  function remontar() { clearTimeout(_rt); _rt = setTimeout(() => ok(() => { if (A.user && D.getElementById('view') && Object.keys(VIEWS).some(k => !D.querySelector(`.side .nav button[data-v="${k}"]`) && (!VIEWS[k].soTec || ehTec())) && typeof renderApp === 'function') renderApp(); }), 0); }
  { const _go = go; go = function (v, ms) {
    const vw = VIEWS[v]; if (!vw) return _go.apply(this, arguments);
    A.view = v; D.querySelectorAll('.side .nav button[data-v]').forEach(b => b.classList.toggle('on', b.dataset.v === v));
    const sd = D.getElementById('side'); if (sd) sd.classList.remove('open'); const tv = D.getElementById('t-view'); if (tv) tv.textContent = vw.nome;
    ok(() => { if (typeof abrirGrupoMenu === 'function' && !D.querySelector('.side .nav-sec[data-g="SUPORTE TÉCNICO"].aberto')) abrirGrupoMenu('SUPORTE TÉCNICO', true); });
    const el = D.getElementById('view'); if (!el) return; el.innerHTML = ''; const c = D.querySelector('.content'); if (c && !ms) c.scrollTop = 0;
    if (vw.soTec && !ehTec()) { el.innerHTML = `<section class="panel tec-vz">${SV(IC.escudo, 28)}<b>Só a equipe técnica vê esta tela</b><p class="hint">Peça à proprietária para marcar você como equipe técnica.</p></section>`; return; }
    ok(() => vw.fn(el));
  }; }
  /* tira do menu o que é só da equipe técnica para quem não é */
  if (typeof renderApp === 'function') { const _ra = renderApp; renderApp = function () { const r = _ra.apply(this, arguments); ok(() => Object.entries(VIEWS).forEach(([k, v]) => { if (v.soTec && !ehTec()) D.querySelectorAll(`.side .nav button[data-v="${k}"]`).forEach(b => b.remove()); })); return r; }; }

  /* ---------------- janela "Equipe técnica" (só a proprietária marca) ---------------- */
  async function abrirEquipeTec() {
    if (!dono()) return toast('Só a proprietária escolhe quem é da equipe técnica.', true);
    let mem = {}; try { const s = await FB.db.doc('plataforma/equipe').get(); mem = (s.exists && s.data().membros) || {}; } catch (e) { return toast(erroTxt(e), true); }
    const l = Object.entries(mem).filter(([, m]) => m && m.ativo !== false).sort((a, b) => String(a[1].nome || a[0]).localeCompare(String(b[1].nome || b[0])));
    const nomePapel = p => ok(() => (PAPEL_NX[p] || [p === 'coordenador' ? 'Coordenação' : p])[0]) || p;
    modal('Equipe técnica', `<p class="hint" style="margin-top:0">Quem estiver marcado vê a Base técnica, recebe os alertas de pico de erros e pode criar relatórios pós-incidente. A coordenação já é da equipe técnica.</p>${l.length ? `<ul class="tec-eqt">${l.map(([em, m]) => `<li><label><input type="checkbox" data-eqt="${E(em)}" ${m.tecnico || m.papel === 'coordenador' ? 'checked' : ''} ${m.papel === 'coordenador' ? 'disabled' : ''}><span><b>${E(m.nome || em)}</b><small>${E(nomePapel(m.papel))} · ${E(em)}</small></span></label></li>`).join('')}</ul>` : '<p class="hint">Ninguém cadastrado na equipe ainda.</p>'}`,
      { foot: `<button class="btn sec" data-close>Cancelar</button><button class="btn" id="tec-eqs">Salvar</button>`, onMount: m => { m.classList.add('tec-md');
        m.querySelector('#tec-eqs').onclick = async () => {
          const marc = {}; m.querySelectorAll('[data-eqt]').forEach(c => { marc[c.dataset.eqt] = c.checked; });
          try { const s = await FB.db.doc('plataforma/equipe').get(), at = (s.exists && s.data().membros) || {}; const novo = JSON.parse(JSON.stringify(at));
            Object.entries(marc).forEach(([em, v]) => { if (novo[em] && novo[em].papel !== 'coordenador') { if (v) novo[em].tecnico = true; else delete novo[em].tecnico; } });
            await FB.db.doc('plataforma/equipe').update({ membros: novo });
            log('tec-equipe', 'Equipe técnica: ' + Object.entries(marc).filter(([, v]) => v).map(([e]) => e).join(', ').slice(0, 250));
            closeModal(true); toast('Equipe técnica salva. Quem foi marcado vê na próxima vez que entrar.');
          } catch (e) { toast(erroTxt(e), true); }
        }; } });
  }

  W.NXTEC = { ok, E, SV, IC, agora, tsMs, fdh, fdc, ha, dur, norm, papel, dono, ehTec, meuEmail, meuNome, log, copiar, tenants, tPorId, erroTxt, LIM,
    GRAV, ETAPAS, ETAPA_CLIENTE, etapaRot, aberto, horasGrav, REPOS, repoDoSistema, repoNome, SISTEMAS, PUB, publicacoes, pubAntes, pubTitulo, pubLinha,
    CFG, lerCfg, novo, view, VIEWS, abrirEquipeTec };

  /* ---------------- estilos comuns ---------------- */
  const st = D.createElement('style'); st.id = 'tec-nucleo-27dez-css';
  st.textContent = `
.tec-md{max-width:780px}.tec-md .btn,.tec-v .btn{display:inline-flex;align-items:center;gap:6px}.tec-md .btn svg,.tec-v .btn svg{flex:none}
.tec-vz{display:flex;flex-direction:column;align-items:center;gap:6px;text-align:center;padding:36px 18px;color:var(--mut)}.tec-vz b{color:var(--txt,#0E1A4A);font-size:15px}.tec-vz svg{color:var(--pri,#1F5FE8)}
.tec-hero{background:linear-gradient(120deg,#0B1E4A,#1A3F9A);color:#fff;border:0;display:flex;gap:16px;align-items:center;flex-wrap:wrap}
.tec-hero h2{margin:0 0 4px;color:#fff;font-size:19px}.tec-hero p{margin:0;color:#C9D6F2;font-size:13.5px;line-height:1.5;max-width:70ch}.tec-hero>div:first-child{flex:1;min-width:240px}
.tec-hero .btn.sec{background:rgba(255,255,255,.1);color:#fff;border-color:rgba(255,255,255,.3)}.tec-hero .btn:not(.sec){background:#fff;color:#0B1E4A}
.tec-hi{width:46px;height:46px;border-radius:12px;background:rgba(255,255,255,.12);display:grid;place-items:center;flex:none}
.tec-ac{display:flex;gap:8px;flex-wrap:wrap}
.tec-chip{display:inline-flex;align-items:center;gap:5px;font-size:11.5px;font-weight:700;border-radius:99px;padding:2px 9px;background:#EEF1F6;color:#475467;white-space:nowrap}
.tec-chip.bad{background:#FDE8E8;color:#C81E1E}.tec-chip.warn{background:#FBF1DF;color:#9A5F0E}.tec-chip.ok{background:#E3F4EC;color:#0E7A52}.tec-chip.info{background:#E8F0FF;color:#1F4FD8}
.tec-kv{display:grid;grid-template-columns:auto 1fr auto 1fr;gap:5px 14px;font-size:13px;margin:0 0 12px}.tec-kv span{color:var(--mut)}.tec-kv b{font-weight:600;word-break:break-word}
.tec-h4{margin:16px 0 8px;font-size:12.5px;text-transform:uppercase;letter-spacing:.04em;color:var(--mut)}
.tec-pre{display:block;font-size:12.5px;background:var(--soft,#F6F7FB);border-radius:8px;padding:8px 10px;white-space:pre-wrap;word-break:break-word;margin:0 0 6px;font-family:ui-monospace,Menlo,Consolas,monospace}
.tec-eqt{list-style:none;margin:0;padding:0;display:grid;gap:6px}.tec-eqt label{display:flex;gap:10px;align-items:center;border:1px solid var(--line);border-radius:10px;padding:9px 12px;cursor:pointer}.tec-eqt input{width:16px;height:16px}.tec-eqt small{display:block;color:var(--mut);font-size:12px}
.tec-fg{display:grid;grid-template-columns:1fr 1fr;gap:10px}.tec-fg label{display:flex;flex-direction:column;gap:4px;font-size:13px;font-weight:600}.tec-fg .full{grid-column:1/-1}.tec-fg .inp{font-weight:400}
.tec-al{display:flex;gap:8px;align-items:flex-start;border-radius:10px;padding:9px 12px;margin:0 0 10px;font-size:13.5px;background:#FBF1DF;color:#7A4A07}.tec-al.bad{background:#FDE8E8;color:#9B1C1C}.tec-al.info{background:#E8F0FF;color:#173A9E}.tec-al svg{flex:none;margin-top:1px}
@media(max-width:700px){.tec-fg{grid-template-columns:1fr}.tec-kv{grid-template-columns:auto 1fr}}
html[data-theme=dark] .tec-chip{background:#24304F;color:#C9D6F2}html[data-theme=dark] .tec-chip.bad,html[data-theme=dark] .tec-al.bad{background:#3A1616;color:#F8A5A5}html[data-theme=dark] .tec-chip.warn,html[data-theme=dark] .tec-al{background:#33270F;color:#F3C46B}html[data-theme=dark] .tec-chip.ok{background:#0F2E25;color:#5FD4A4}html[data-theme=dark] .tec-chip.info,html[data-theme=dark] .tec-al.info{background:#16295A;color:#9DB8FF}
`;
  D.head.appendChild(st);
})();
