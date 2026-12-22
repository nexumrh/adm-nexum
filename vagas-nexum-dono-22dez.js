/* =====================================================================
   Painel do Dono (22/12/2026): Vagas da NEXUM
   A proprietária publica vagas para trabalhar na própria NEXUM: NEXUM RH, NexumCell e DATACON.
   - Cada empresa tem a página de vagas dela (rh.nexumdp.com.br/vagas.html?nexum=rh | cell | datacon)
     e a página Trabalhe na NEXUM (rh.nexumdp.com.br/trabalhe.html) junta as três.
   - As vagas ficam no Firebase do NEXUM RH em tenants/nexumtrabalhe.../vagas, o mesmo lugar e o mesmo
     formato das vagas das empresas clientes, então as regras atuais já deixam o candidato ver e se
     candidatar. Nada para colar.
   - Os candidatos chegam em tenants/nexumtrabalhe.../cands e aparecem aqui, com o currículo e o WhatsApp.
   - Cada vaga ganha uma ilustração da área (vagas-arte-22dez.js) ou a foto que você enviar, e o botão
     "Arte para divulgar" baixa um cartaz pronto com o QR code da vaga.
   Para voltar como era: apague as duas linhas <script src="vagas-..."> do index.html.
   ===================================================================== */
(function () {
  'use strict';
  if (typeof NAV === 'undefined' || typeof go !== 'function' || typeof A === 'undefined') return;
  const RH = 'https://rh.nexumdp.com.br';
  const EMP = [
    { k: 'rh', tid: 'nexumtrabalherh', nome: 'NEXUM RH', tag: 'Sistema de RH', cor: '#1A5CFF', sobre: 'Sistema de RH com ponto pelo rosto, folha, férias e o Portal do Colaborador para empresas de todo o Brasil.' },
    { k: 'cell', tid: 'nexumtrabalhecell', nome: 'NexumCell', tag: 'Crédito para celulares', cor: '#7A45E6', sobre: 'Crédito para comprar celular parcelado, com análise própria e atendimento nas lojas parceiras.' },
    { k: 'datacon', tid: 'nexumtrabalhedatacon', nome: 'DATACON', tag: 'Gestão para o comércio', cor: '#0F9F8F', sobre: 'Sistema de gestão para lojas e comércios: vendas, caixa, estoque e metas num lugar só.' }
  ];
  const empDe = k => EMP.find(e => e.k === k) || EMP[0];
  const LINK_TODAS = RH + '/trabalhe.html', linkEmp = e => `${RH}/vagas.html?nexum=${e.k}`, linkVaga = (e, v) => `${RH}/vagas.html?nexum=${e.k}&vaga=${encodeURIComponent(v.id)}`;
  const CONTRATOS = ['CLT', 'PJ', 'Estágio', 'Temporário', 'Freelancer', 'Jovem aprendiz'];
  const ETAPAS = [['triagem', 'Novo'], ['entrevista', 'Entrevista'], ['aprovado', 'Aprovado'], ['contratado', 'Contratado'], ['reprovado', 'Não seguiu']];
  const ETQ = Object.fromEntries(ETAPAS);
  const icone = '<rect x="3" y="7" width="18" height="13" rx="2.5"/><path d="M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7M3 13h18M12 12v2"/>';
  const I = d => `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const IC = {
    mais: '<path d="M12 5v14M5 12h14"/>', copiar: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/>',
    abrir: '<path d="M14 4h6v6M20 4l-9 9"/><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>',
    whats: '<path d="M4 20l1.3-3.9A8 8 0 1 1 8 19z"/><path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1.2-1.4-1.9-1-.9.8a4 4 0 0 1-2.3-2.3l.8-.9-1-1.9z"/>',
    qr: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3zM20 14v.01M17 20h4M14 20v.01"/>',
    pessoas: '<circle cx="9" cy="8" r="3.2"/><path d="M3.5 19a5.5 5.5 0 0 1 11 0M16 11.5a2.7 2.7 0 1 0 0-5.4M17.5 19h3a4.5 4.5 0 0 0-3.5-4.4"/>',
    lapis: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>', img: '<rect x="3" y="4" width="18" height="16" rx="2.5"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5-9 9"/>',
    pausa: '<path d="M9 5v14M15 5v14"/>', play: '<path d="M7 5v14l11-7z"/>', fim: '<path d="M20 6 9 17l-5-5"/>', lixo: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
    predio: '<rect x="4" y="3" width="16" height="18" rx="1.5"/><path d="M9 7h1M14 7h1M9 11h1M14 11h1M9 15h1M14 15h1M10 21v-3h4v3"/>', baixar: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
    doc: '<path d="M14 3H6v18h12V7z"/><path d="M14 3v4h4M9 13h6M9 17h6"/>', globo: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18"/>'
  };
  const S = { vagas: [], cands: [], cfg: {}, f: '', carregado: false, erro: '' };
  const novaId = () => 'v' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const agoraIso = () => new Date().toISOString();
  const dataBR = s => { if (!s) return ''; const d = new Date(String(s).length === 10 ? s + 'T12:00' : s); return isNaN(d) ? '' : d.toLocaleDateString('pt-BR'); };
  const waLink = (tel, txt) => { const d = String(tel || '').replace(/\D/g, '').replace(/^55(?=\d{10,11}$)/, ''); return d.length >= 10 ? `https://wa.me/55${d}${txt ? '?text=' + encodeURIComponent(txt) : ''}` : ''; };
  const copiarTx = t => navigator.clipboard.writeText(t).then(() => toast('Link copiado.'), () => toast('Copie: ' + t, true));
  const arte = (v, extra) => (window.VAGA_ARTE ? VAGA_ARTE.svg(Object.assign({ area: v.area || v.depto, titulo: v.titulo, tema: v.arte || '' }, extra || {})) : '');
  const stDe = v => v.status === 'fechada' ? ['', 'Fechada'] : (v.publica && v.status === 'aberta') ? ['ok', 'Publicada'] : ['warn', 'Pausada'];
  const salTx = v => +v.salario > 0 && +v.salarioAte > +v.salario ? `${brl(v.salario)} a ${brl(v.salarioAte)}` : +v.salario > 0 ? brl(v.salario) : (v.salarioTexto || '');

  /* ---------- menu ---------- */
  try { ICO.vgnx = icone; } catch (e) { }
  try { if (!NAV.some(n => n[0] === 'vgnx')) { const i = NAV.findIndex(n => n[0] === 'rseq'); NAV.splice(i > -1 ? i + 1 : NAV.length, 0, ['vgnx', 'Vagas da NEXUM']); } } catch (e) { }
  try { const g = MENU_GRUPOS.find(x => x[0] === 'PLATAFORMA'); if (g && !g[1].includes('vgnx')) { const i = g[1].indexOf('rseq') > -1 ? g[1].indexOf('rseq') : g[1].indexOf('equipe'); g[1].splice(i > -1 ? i + 1 : 0, 0, 'vgnx'); } } catch (e) { }
  function botaoMenu() {
    try { const nav = document.querySelector('.side .nav'); if (!nav || nav.querySelector('button[data-v="vgnx"]') || A.papel !== 'dono') return;
      const b = document.createElement('button'); b.dataset.v = 'vgnx'; b.innerHTML = `${ic(icone)}<span>Vagas da NEXUM</span><span class="bdg" id="bdg-vgnx"></span>`; b.onclick = () => go('vgnx');
      const ref = nav.querySelector('button[data-v="rseq"]') || nav.querySelector('button[data-v="equipe"]'); if (ref && ref.parentNode) ref.parentNode.insertBefore(b, ref.nextSibling); else nav.appendChild(b);
      if (typeof agruparMenu === 'function' && !ref) agruparMenu(); } catch (e) { }
  }
  setInterval(botaoMenu, 1500); botaoMenu();
  { const _go = go; go = function (v) { if (v !== 'vgnx') return _go.apply(this, arguments); A.view = 'vgnx'; try { $('#side').classList.remove('open'); } catch (e) { }
      $$('.side .nav button[data-v]').forEach(b => b.classList.toggle('on', b.dataset.v === 'vgnx')); $('#t-view').textContent = 'Vagas da NEXUM';
      const el = $('#view'); el.innerHTML = '<div class="panel empty"><b>Carregando as vagas…</b></div>'; try { $('.content').scrollTop = 0; } catch (e) { } tela(el, true); }; }

  /* ---------- estilo ---------- */
  if (!document.getElementById('vn22-css')) document.head.insertAdjacentHTML('beforeend', `<style id="vn22-css">
#view .vn22{--vn-l:var(--line,#E3E8F2)}
.vn22-hero{position:relative;overflow:hidden;display:flex;gap:18px;align-items:center;flex-wrap:wrap;background:radial-gradient(700px 260px at 90% -20%,#2453D8 0%,rgba(36,83,216,0) 60%),linear-gradient(150deg,#071331,#0B1D4F 60%,#10307E);color:#fff;border-radius:20px;padding:24px;margin-bottom:16px}
.vn22-hero:before{content:"";position:absolute;inset:0;background-image:radial-gradient(rgba(255,255,255,.08) 1px,transparent 1px);background-size:20px 20px;pointer-events:none;mask-image:linear-gradient(90deg,transparent,#000)}
.vn22-hero>*{position:relative}.vn22-hero h2{margin:0 0 6px;color:#fff;font-size:22px}.vn22-hero p{margin:0;color:#C7D4F2;font-size:14px;max-width:640px}
.vn22-hero .ic{width:50px;height:50px;border-radius:15px;display:grid;place-items:center;background:rgba(255,255,255,.12);flex:none}.vn22-hero .ic svg{width:26px;height:26px}
.vn22-hero .ac{display:flex;gap:8px;flex-wrap:wrap;margin-left:auto}.vn22-hero .btn.sec{background:rgba(255,255,255,.1);color:#fff;border-color:rgba(255,255,255,.25)}
.vn22-nums{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin-bottom:16px}.vn22-nums div{background:var(--card,#fff);border:1px solid var(--vn-l);border-radius:16px;padding:14px 16px}.vn22-nums b{display:block;font-size:24px;line-height:1.2}.vn22-nums span{font-size:12.5px;color:var(--mut,#6B7590)}
.vn22-links{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(420px,100%),1fr));gap:10px;margin-bottom:18px}
.vn22-lk{display:flex;flex-wrap:wrap;gap:12px;align-items:center;padding:14px;border:1px solid var(--vn-l);border-radius:16px;background:var(--card,#fff);min-width:0}
.vn22-lk .lg{width:42px;height:42px;border-radius:12px;display:grid;place-items:center;flex:none;color:#fff;font-weight:800;font-size:15px;overflow:hidden}.vn22-lk .lg img{width:100%;height:100%;object-fit:cover}
.vn22-lk .tx{flex:1 1 170px;min-width:0}.vn22-lk .tx .hint{display:block}.vn22-lk b{display:block;font-size:14.5px}.vn22-lk code{display:block;font-size:12px;color:var(--mut,#6B7590);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;background:none;padding:0}
.vn22-lk .ac{display:flex;gap:4px;flex-wrap:wrap}.vn22-ib{width:34px;height:34px;border-radius:10px;border:1px solid var(--vn-l);background:transparent;color:var(--ink2,#46506B);display:grid;place-items:center;cursor:pointer;text-decoration:none}.vn22-ib:hover{border-color:var(--pri,#1A5CFF);color:var(--pri,#1A5CFF)}
.vn22-lk.todas{background:linear-gradient(135deg,#F3F7FF,#fff);border-color:#C9D8FF}
.vn22-flt{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:0 0 14px}.vn22-flt button{padding:7px 14px;border-radius:999px;border:1px solid var(--vn-l);background:var(--card,#fff);color:var(--ink2,#46506B);font-weight:600;cursor:pointer}.vn22-flt button.on{background:#0A1733;border-color:#0A1733;color:#fff}
.vn22-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(330px,100%),1fr));gap:14px}
.vn22-v{display:flex;flex-direction:column;background:var(--card,#fff);border:1px solid var(--vn-l);border-radius:18px;overflow:hidden}
.vn22-v .ban{height:120px;position:relative;background:#0A1A4A}.vn22-v .ban svg,.vn22-v .ban img{display:block;width:100%;height:100%;object-fit:cover}
.vn22-v .ban .st{position:absolute;right:10px;top:10px}
.vn22-v .b{padding:14px 16px 16px;display:flex;flex-direction:column;gap:8px;flex:1}
.vn22-v .em{font-size:12.5px;color:var(--mut,#6B7590);display:flex;align-items:center;gap:6px}.vn22-v .em i{width:9px;height:9px;border-radius:50%;background:var(--c)}
.vn22-v h3{margin:0;font-size:17px}.vn22-v .tg{display:flex;gap:6px;flex-wrap:wrap}.vn22-v .tg span{font-size:12px;background:var(--line2,#F1F4FA);border-radius:999px;padding:3px 9px;color:#33405C}
.vn22-v .cd{display:flex;align-items:center;gap:8px;font-size:13.5px}.vn22-v .cd b{font-size:15px}.vn22-v .cd .nv{background:#FFF1E6;color:#B54708;border-radius:999px;padding:2px 8px;font-size:12px;font-weight:700}
.vn22-v .ac{display:flex;gap:6px;flex-wrap:wrap;margin-top:auto;padding-top:6px}
.vn22-vz{grid-column:1/-1;text-align:center;padding:34px 18px;border:1px dashed #C9D3E8;border-radius:18px;background:var(--card,#fff)}.vn22-vz h3{margin:8px 0 6px}
.vn22-prev{height:150px;border-radius:14px;overflow:hidden;background:#0A1A4A;margin:4px 0 8px}.vn22-prev svg,.vn22-prev img{display:block;width:100%;height:100%;object-fit:cover}
.vn22-temas{display:flex;gap:6px;flex-wrap:wrap}.vn22-temas button{display:inline-flex;align-items:center;gap:6px;padding:6px 10px;border-radius:999px;border:1px solid var(--vn-l);background:var(--card,#fff);cursor:pointer;font-size:12.5px;color:var(--ink2,#46506B)}.vn22-temas button i{width:10px;height:10px;border-radius:50%}.vn22-temas button.on{border-color:var(--pri,#1A5CFF);color:var(--pri,#1A5CFF);box-shadow:0 0 0 2px rgba(26,92,255,.15)}
.vn22-c{display:grid;gap:10px}.vn22-cd{border:1px solid var(--vn-l);border-radius:14px;padding:12px 14px;display:grid;gap:6px}.vn22-cd .l1{display:flex;gap:10px;align-items:center;flex-wrap:wrap}.vn22-cd .l1 b{font-size:15px}.vn22-cd .nt{white-space:pre-wrap;font-size:13.5px;color:var(--ink2,#46506B);margin:0}
.vn22-cd .ac{display:flex;gap:6px;flex-wrap:wrap;align-items:center}
.vn22-qr{display:grid;place-items:center;gap:10px;text-align:center}.vn22-qr svg{width:240px;height:240px}
@media (max-width:640px){.vn22-hero{padding:18px}.vn22-hero .ac{margin-left:0}}
</style>`);

  /* ---------- dados ---------- */
  async function carregar() {
    const db = FB.db, vs = [], cs = [];
    await Promise.all(EMP.map(async e => {
      const [a, b] = await Promise.all([db.collection(`tenants/${e.tid}/vagas`).get(), db.collection(`tenants/${e.tid}/cands`).get()]);
      a.docs.forEach(d => vs.push({ ...d.data(), id: d.id, _k: e.k })); b.docs.forEach(d => cs.push({ ...d.data(), id: d.id, _k: e.k }));
    }));
    try { const c = await db.doc('plataforma/vagasNexum').get(); S.cfg = (c.exists ? c.data() : {}) || {}; } catch (e) { S.cfg = {}; }
    S.vagas = vs.sort((x, y) => String(y.criadoEm || y.criado || '').localeCompare(String(x.criadoEm || x.criado || ''))); S.cands = cs; S.carregado = true;
  }
  const empCfg = e => Object.assign({}, e, (S.cfg.empresas || {})[e.k] || {});
  const candsDe = v => S.cands.filter(c => c._k === v._k && c.vagaId === v.id);
  const novos = l => l.filter(c => (c.etapa || 'triagem') === 'triagem' && !c.vistoEm).length;
  const INI = { rh: 'NR', cell: 'NC', datacon: 'DA' };
  const logoHtml = e => { const c = empCfg(e); return c.logo ? `<img src="${esc(c.logo)}" alt="">` : INI[e.k]; };
  function badge() { const b = document.getElementById('bdg-vgnx'); if (b) b.textContent = novos(S.cands) || ''; }

  /* ---------- tela ---------- */
  async function tela(el, recarregar) {
    if (A.papel !== 'dono') { el.innerHTML = '<div class="panel empty"><b>Acesso só da proprietária</b></div>'; return; }
    if (recarregar || !S.carregado) { try { await carregar(); S.erro = ''; } catch (e) { S.erro = (e && e.message) || String(e); } }
    if (A.view !== 'vgnx') return;
    badge();
    const ab = S.vagas.filter(v => v.publica && v.status === 'aberta'), nv = novos(S.cands);
    const l = S.vagas.filter(v => !S.f || v._k === S.f);
    const linha = (rot, sub, url, lg, cor, extra) => `<div class="vn22-lk${extra === 'todas' ? ' todas' : ''}"><span class="lg" style="background:${cor}">${lg}</span><div class="tx"><b>${esc(rot)}</b><code>${esc(url.replace('https://', ''))}</code>${sub ? `<span class="hint" style="font-size:12px">${sub}</span>` : ''}</div>
      <div class="ac">${extra && extra.startsWith('emp:') ? `<button class="vn22-ib" data-emp="${extra.slice(4)}" title="Logo e texto da empresa" aria-label="Logo e texto de ${esc(rot)}">${I(IC.lapis)}</button>` : ''}<button class="vn22-ib" data-cp="${esc(url)}" title="Copiar o link" aria-label="Copiar o link de ${esc(rot)}">${I(IC.copiar)}</button><a class="vn22-ib" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(`Vagas abertas ${rot === 'Trabalhe na NEXUM' ? 'na NEXUM (NEXUM RH, NexumCell e DATACON)' : 'na ' + rot}. Veja e candidate-se pelo celular: ${url}`)}" title="Mandar no WhatsApp" aria-label="Mandar ${esc(rot)} no WhatsApp">${I(IC.whats)}</a><button class="vn22-ib" data-qr="${esc(url)}" data-qrn="${esc(rot)}" title="QR code" aria-label="QR code de ${esc(rot)}">${I(IC.qr)}</button><a class="vn22-ib" target="_blank" rel="noopener" href="${esc(url)}" title="Abrir a página" aria-label="Abrir a página de ${esc(rot)}">${I(IC.abrir)}</a></div></div>`;
    el.innerHTML = `<div class="vn22">
      <section class="vn22-hero"><span class="ic">${I(icone)}</span><div style="flex:1;min-width:240px"><h2>Vagas da NEXUM</h2><p>Publique aqui as vagas para trabalhar na NEXUM RH, na NexumCell e no DATACON. Cada empresa tem a página de vagas dela, e a página Trabalhe na NEXUM junta as três. Os candidatos chegam nesta tela.</p></div>
        <div class="ac"><a class="btn sec" target="_blank" rel="noopener" href="${LINK_TODAS}">${I(IC.globo)} Ver a página</a><button class="btn" id="vn-nova">${I(IC.mais)} Nova vaga</button></div></section>
      ${S.erro ? `<div class="panel" style="border-color:var(--bad);color:var(--bad)">Não foi possível ler as vagas: ${esc(S.erro)}</div>` : ''}
      <div class="vn22-nums"><div><b>${ab.length}</b><span>vagas publicadas</span></div><div><b>${S.cands.length}</b><span>candidatos no total</span></div><div><b style="color:${nv ? '#B54708' : 'inherit'}">${nv}</b><span>candidatos novos</span></div><div><b>${S.vagas.filter(v => v.status === 'fechada').length}</b><span>vagas fechadas</span></div></div>
      <h3 style="margin:0 0 8px">Links para divulgar</h3>
      <div class="vn22-links">${linha('Trabalhe na NEXUM', 'As três empresas numa página só', LINK_TODAS, I(icone), 'linear-gradient(135deg,#1A5CFF,#0A1733)', 'todas')}
        ${EMP.map(e => { const c = empCfg(e), n = ab.filter(v => v._k === e.k).length; return linha(c.nome, `${n} vaga${n === 1 ? '' : 's'} publicada${n === 1 ? '' : 's'}`, linkEmp(e), logoHtml(e), c.cor, 'emp:' + e.k); }).join('')}</div>
      <div class="row" style="justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin:6px 0 10px"><h3 style="margin:0">Vagas</h3>
        <div class="vn22-flt" role="group" aria-label="Filtrar por empresa" style="margin:0">${[['', 'Todas'], ...EMP.map(e => [e.k, empCfg(e).nome])].map(([k, t]) => `<button data-f="${k}" class="${S.f === k ? 'on' : ''}">${esc(t)} <span style="opacity:.7">${(k ? S.vagas.filter(v => v._k === k) : S.vagas).length}</span></button>`).join('')}</div></div>
      <div class="vn22-g">${l.length ? l.map(cartao).join('') : `<div class="vn22-vz">${I(icone)}<h3>${S.vagas.length ? 'Nenhuma vaga nesta empresa' : 'Nenhuma vaga ainda'}</h3><p class="hint" style="margin:0 0 12px">Crie a primeira vaga: ela aparece na página da empresa e na Trabalhe na NEXUM assim que você publicar.</p><button class="btn" data-nova>${I(IC.mais)} Nova vaga</button></div>`}</div>
    </div>`;
    const nova = () => formVaga(null); $('#vn-nova', el).onclick = nova; $$('[data-nova]', el).forEach(b => b.onclick = nova);
    $$('[data-cp]', el).forEach(b => b.onclick = () => copiarTx(b.dataset.cp));
    $$('[data-qr]', el).forEach(b => b.onclick = () => verQR(b.dataset.qr, b.dataset.qrn));
    $$('[data-emp]', el).forEach(b => b.onclick = () => formEmpresa(empDe(b.dataset.emp)));
    $$('[data-f]', el).forEach(b => b.onclick = () => { S.f = b.dataset.f; tela(el); });
    $$('[data-va]', el).forEach(b => b.onclick = () => acao(b.dataset.va, b.dataset.id, b.dataset.k));
  }
  function cartao(v) {
    const e = empCfg(empDe(v._k)), [sc, st] = stDe(v), cs = candsDe(v), n = novos(cs), sal = salTx(v), ft = /^(data:image\/|https:\/\/)/.test(v.foto || '') ? v.foto : '';
    const pub = v.publica && v.status === 'aberta', bt = (a, ic, t, cls) => `<button class="btn ${cls || 'sec'} sm" data-va="${a}" data-id="${esc(v.id)}" data-k="${v._k}">${I(ic)} ${t}</button>`;
    return `<article class="vn22-v" style="--c:${e.cor}"><div class="ban">${ft ? `<img src="${esc(ft)}" alt="">` : arte(v)}<span class="pill ${sc} st">${st}</span></div><div class="b">
      <div class="em"><i></i>${esc(e.nome)}${v.cidade || v.loja ? ' · ' + esc(v.loja || v.cidade) : ''}</div><h3>${esc(v.titulo)}</h3>
      <div class="tg">${v.contrato ? `<span>${esc(v.contrato)}</span>` : ''}${sal ? `<span>${esc(sal)}</span>` : ''}${+v.qtd > 1 ? `<span>${+v.qtd} vagas</span>` : ''}<span>Criada em ${dataBR(v.criadoEm || v.criado)}</span></div>
      <div class="cd">${I(IC.pessoas)}<b>${cs.length}</b> candidato${cs.length === 1 ? '' : 's'}${n ? `<span class="nv">${n} novo${n > 1 ? 's' : ''}</span>` : ''}</div>
      <div class="ac">${bt('cands', IC.pessoas, 'Candidatos', 'sm')}${bt('arte', IC.img, 'Arte para divulgar')}${bt('editar', IC.lapis, 'Editar')}
        ${pub ? `<button class="vn22-ib" data-va="link" data-id="${esc(v.id)}" data-k="${v._k}" title="Copiar o link da vaga" aria-label="Copiar o link da vaga">${I(IC.copiar)}</button>` : ''}
        ${v.status === 'fechada' ? bt('reabrir', IC.play, 'Reabrir') : pub ? `<button class="vn22-ib" data-va="pausar" data-id="${esc(v.id)}" data-k="${v._k}" title="Pausar (sai das páginas)" aria-label="Pausar a vaga">${I(IC.pausa)}</button>` : bt('publicar', IC.play, 'Publicar')}
        ${v.status !== 'fechada' ? `<button class="vn22-ib" data-va="fechar" data-id="${esc(v.id)}" data-k="${v._k}" title="Fechar a vaga (preenchida)" aria-label="Fechar a vaga">${I(IC.fim)}</button>` : ''}
        <button class="vn22-ib" data-va="excluir" data-id="${esc(v.id)}" data-k="${v._k}" title="Excluir" aria-label="Excluir a vaga" style="color:var(--bad)">${I(IC.lixo)}</button></div></div></article>`;
  }
  const vagaDe = (id, k) => S.vagas.find(v => v.id === id && v._k === k);
  const refV = v => FB.db.doc(`tenants/${empDe(v._k).tid}/vagas/${v.id}`);
  const reTela = () => { const el = $('#view'); if (el && A.view === 'vgnx') tela(el); };
  async function mudar(v, d, msg) { try { await refV(v).update({ ...d, atualizadoEm: agoraIso() }); Object.assign(v, d); toast(msg); reTela(); } catch (e) { toast('Não foi possível salvar: ' + (e.message || e), true); } }
  function acao(a, id, k) {
    const v = vagaDe(id, k); if (!v) return;
    if (a === 'editar') return formVaga(v);
    if (a === 'cands') return verCands(v);
    if (a === 'arte') return cartaz(v);
    if (a === 'link') return copiarTx(linkVaga(empDe(v._k), v));
    if (a === 'publicar' || a === 'reabrir') return mudar(v, { publica: true, status: 'aberta' }, 'Vaga publicada. Já aparece na página da empresa e na Trabalhe na NEXUM.');
    if (a === 'pausar') return mudar(v, { publica: false, status: 'pausada' }, 'Vaga pausada. Saiu das páginas, e os candidatos continuam aqui.');
    if (a === 'fechar') return confirmar(`Fechar a vaga <b>${esc(v.titulo)}</b>? Ela sai das páginas e os candidatos continuam aqui.`, () => mudar(v, { publica: false, status: 'fechada', fechadaEm: agoraIso() }, 'Vaga fechada.'), 'Fechar a vaga');
    if (a === 'excluir') return confirmar(`Excluir a vaga <b>${esc(v.titulo)}</b>? ${candsDe(v).length ? `Os ${candsDe(v).length} candidatos dela continuam guardados, mas sem a vaga.` : ''} Não dá para desfazer.`, async () => { try { await refV(v).delete(); S.vagas = S.vagas.filter(x => x !== v); toast('Vaga excluída.'); reTela(); } catch (e) { toast('Não foi possível excluir: ' + (e.message || e), true); } }, 'Excluir', true);
  }

  /* ---------- imagem: reduz a foto para caber no banco ---------- */
  function reduzir(file, larg, alt, q) { return new Promise((ok, err) => { const r = new FileReader(); r.onerror = err; r.onload = () => { const im = new Image(); im.onerror = () => err(new Error('imagem inválida')); im.onload = () => {
    const c = document.createElement('canvas'); c.width = larg; c.height = alt; const x = c.getContext('2d'); const k = Math.max(larg / im.width, alt / im.height), w = im.width * k, h = im.height * k; x.fillStyle = '#fff'; x.fillRect(0, 0, larg, alt); x.drawImage(im, (larg - w) / 2, (alt - h) / 2, w, h);
    let d = c.toDataURL('image/jpeg', q || .82); if (d.length > 300000) d = c.toDataURL('image/jpeg', .6); ok(d); }; im.src = r.result; }; r.readAsDataURL(file); }); }

  /* ---------- nova vaga / editar ---------- */
  function formVaga(v) {
    const ed = !!v; v = v || { _k: S.f || 'rh', contrato: 'CLT', qtd: 1, cidade: 'Foz do Iguaçu/PR', publica: true, status: 'aberta' };
    const st = { tema: v.arte || '', foto: v.foto || '' };
    const temas = (window.VAGA_ARTE ? VAGA_ARTE.TEMAS : []).filter(t => t.chave !== 'geral');
    const lst = x => Array.isArray(x) ? x.join('\n') : (x || '');
    const m = modal(ed ? 'Editar vaga' : 'Nova vaga da NEXUM', `<div class="grid">
      <div class="fld"><label for="vn-e">Empresa</label><select class="inp" id="vn-e" ${ed ? 'disabled' : ''}>${opts(EMP.map(e => [e.k, empCfg(e).nome]), v._k)}</select>${ed ? '<span class="hint" style="font-size:12px">Para mudar a empresa, crie a vaga de novo na outra.</span>' : ''}</div>
      <div class="fld"><label for="vn-t">Cargo</label><input class="inp" id="vn-t" maxlength="90" placeholder="Ex.: Consultor(a) comercial" value="${esc(v.titulo || '')}"></div>
      <div class="fld"><label for="vn-c">Cidade</label><input class="inp" id="vn-c" maxlength="80" value="${esc(v.cidade || '')}"></div>
      <div class="fld"><label for="vn-l">Local ou loja (opcional)</label><input class="inp" id="vn-l" maxlength="80" placeholder="Ex.: Escritório central ou Remoto" value="${esc(v.loja || '')}"></div>
      <div class="fld"><label for="vn-ct">Tipo de contrato</label><select class="inp" id="vn-ct">${opts(CONTRATOS.map(c => [c, c]), v.contrato || 'CLT')}</select></div>
      <div class="fld"><label for="vn-q">Quantidade de vagas</label><input class="inp" id="vn-q" type="number" min="1" max="99" value="${+v.qtd || 1}"></div>
      <div class="fld"><label for="vn-s">Salário</label><input class="inp" id="vn-s" maxlength="60" placeholder="Ex.: R$ 2.500 + comissão" value="${esc(v.salarioTexto || (+v.salario ? String(v.salario) : ''))}"></div>
      <div class="fld"><label for="vn-h">Horário</label><input class="inp" id="vn-h" maxlength="60" placeholder="Ex.: Seg a sex, 8h às 18h" value="${esc(v.horario || '')}"></div>
      <div class="fld full"><label for="vn-d">Sobre a vaga</label><textarea class="inp" id="vn-d" rows="3" maxlength="1500" placeholder="O que a pessoa vai fazer no dia a dia">${esc(v.desc || '')}</textarea></div>
      <div class="fld"><label for="vn-r">O que pedimos (um por linha)</label><textarea class="inp" id="vn-r" rows="4" maxlength="1500">${esc(lst(v.requisitos))}</textarea></div>
      <div class="fld"><label for="vn-b">Benefícios (um por linha)</label><textarea class="inp" id="vn-b" rows="4" maxlength="1500">${esc(lst(v.beneficios))}</textarea></div>
      <div class="fld full"><label>Imagem do anúncio</label><div class="vn22-prev" id="vn-pv"></div>
        <div class="vn22-temas" id="vn-tm" role="group" aria-label="Ilustração"><button type="button" data-tm="" class="${!st.tema ? 'on' : ''}"><i style="background:linear-gradient(135deg,#1A5CFF,#0F9F8F)"></i>Automática pelo cargo</button>${temas.map(t => `<button type="button" data-tm="${t.chave}" class="${st.tema === t.chave ? 'on' : ''}"><i style="background:${t.cor}"></i>${esc(t.nome)}</button>`).join('')}</div>
        <div class="row" style="gap:8px;margin-top:8px;flex-wrap:wrap"><label class="btn sec sm" style="cursor:pointer">${I(IC.img)} Usar uma foto minha<input type="file" id="vn-f" accept="image/*" hidden></label><button type="button" class="btn ghost sm" id="vn-fx" ${st.foto ? '' : 'hidden'}>Tirar a foto e usar a ilustração</button></div>
        <span class="hint" style="font-size:12px">As ilustrações foram desenhadas por IA, uma por área, e não têm custo. A foto, se você enviar, aparece no lugar delas.</span></div>
      <label class="row full" style="gap:8px"><input type="checkbox" id="vn-p" ${v.publica && v.status === 'aberta' ? 'checked' : ''}> Publicar agora (aparece na página da empresa e na Trabalhe na NEXUM)</label>
    </div>`, { size: 'lg', foot: `<button class="btn sec" data-close>Cancelar</button><button class="btn" id="vn-ok">${ed ? 'Salvar' : 'Criar vaga'}</button>` });
    const pv = () => { const t = $('#vn-t', m).value || 'Vaga'; $('#vn-pv', m).innerHTML = st.foto ? `<img src="${esc(st.foto)}" alt="Foto da vaga">` : arte({ titulo: t, arte: st.tema, area: '' }); $('#vn-fx', m).hidden = !st.foto; };
    pv(); $('#vn-t', m).oninput = () => { if (!st.tema && !st.foto) pv(); };
    $$('[data-tm]', m).forEach(b => b.onclick = () => { st.tema = b.dataset.tm; st.foto = ''; $$('[data-tm]', m).forEach(x => x.classList.toggle('on', x === b)); pv(); });
    $('#vn-f', m).onchange = async ev => { const f = ev.target.files[0]; if (!f) return; try { st.foto = await reduzir(f, 1200, 600); pv(); } catch (e) { toast('Não foi possível ler esta imagem.', true); } };
    $('#vn-fx', m).onclick = () => { st.foto = ''; pv(); };
    $('#vn-ok', m).onclick = async () => {
      const k = ed ? v._k : $('#vn-e', m).value, e = empCfg(empDe(k)), titulo = $('#vn-t', m).value.trim();
      if (titulo.length < 3) { toast('Escreva o cargo da vaga.', true); $('#vn-t', m).focus(); return; }
      const salTxt = $('#vn-s', m).value.trim(), num = /^\s*(r\$)?\s*[\d.]+(,\d{1,2})?\s*$/i.test(salTxt) ? +salTxt.replace(/[^\d,]/g, '').replace(',', '.') : 0;
      const area = window.VAGA_ARTE ? VAGA_ARTE.nome(st.tema || VAGA_ARTE.tema('', titulo)) : '';
      const pub = $('#vn-p', m).checked, linhas = id => $(id, m).value.split('\n').map(s => s.trim()).filter(Boolean).slice(0, 20);
      const d = { titulo: titulo.slice(0, 90), cidade: $('#vn-c', m).value.trim().slice(0, 80), loja: $('#vn-l', m).value.trim().slice(0, 80), contrato: $('#vn-ct', m).value, qtd: Math.max(1, Math.min(99, +$('#vn-q', m).value || 1)),
        salario: num || 0, salarioTexto: num ? '' : salTxt.slice(0, 60), horario: $('#vn-h', m).value.trim().slice(0, 60), desc: $('#vn-d', m).value.trim().slice(0, 1500), requisitos: linhas('#vn-r'), beneficios: linhas('#vn-b'),
        depto: area, area, arte: st.tema || '', foto: st.foto || '', publica: pub, status: pub ? 'aberta' : (v.status === 'fechada' ? 'fechada' : 'pausada'),
        empresa: e.nome, cor: e.cor, logo: e.logo || '', sobreEmpresa: e.sobre || '', nexum: k, atualizadoEm: agoraIso() };
      const b = $('#vn-ok', m); b.disabled = true;
      try {
        if (ed) { await refV(v).update(d); Object.assign(v, d); }
        else { const id = novaId(), nv = { ...d, id, criado: agoraIso().slice(0, 10), criadoEm: agoraIso(), origem: 'Painel do Dono' }; await FB.db.doc(`tenants/${e.tid}/vagas/${id}`).set(nv); S.vagas.unshift({ ...nv, _k: k }); }
        closeModal(); toast(pub ? 'Vaga publicada. Já aparece na página da empresa e na Trabalhe na NEXUM.' : 'Vaga salva sem publicar.'); reTela();
      } catch (er) { b.disabled = false; toast('Não foi possível salvar: ' + (er.message || er), true); }
    };
  }

  /* ---------- logo e texto de cada empresa ---------- */
  function formEmpresa(e0) {
    const e = empCfg(e0), st = { logo: e.logo || '' };
    const m = modal(`Logo e texto · ${e.nome}`, `<p class="hint" style="margin:0 0 12px">Aparecem no topo da página de vagas da empresa e na Trabalhe na NEXUM. Ao salvar, as vagas dessa empresa são atualizadas.</p>
      <div class="row" style="gap:12px;align-items:center;margin-bottom:12px"><span class="vn22-lk" style="padding:0;border:0;background:none"><span class="lg" id="ve-lg" style="background:${e.cor};width:56px;height:56px"></span></span>
        <label class="btn sec sm" style="cursor:pointer">${I(IC.img)} Enviar logo<input type="file" id="ve-f" accept="image/*" hidden></label><button class="btn ghost sm" id="ve-x">Tirar o logo</button></div>
      <div class="fld"><label for="ve-s">Sobre a empresa</label><textarea class="inp" id="ve-s" rows="3" maxlength="300">${esc(e.sobre || '')}</textarea></div>`,
      { foot: `<button class="btn sec" data-close>Cancelar</button><button class="btn" id="ve-ok">Salvar</button>` });
    const pv = () => { $('#ve-lg', m).innerHTML = st.logo ? `<img src="${esc(st.logo)}" alt="Logo">` : INI[e0.k]; };
    pv(); $('#ve-x', m).onclick = () => { st.logo = ''; pv(); };
    $('#ve-f', m).onchange = async ev => { const f = ev.target.files[0]; if (!f) return; try { st.logo = await reduzir(f, 256, 256, .88); pv(); } catch (x) { toast('Não foi possível ler esta imagem.', true); } };
    $('#ve-ok', m).onclick = async () => {
      const sobre = $('#ve-s', m).value.trim().slice(0, 300), emps = Object.assign({}, S.cfg.empresas || {}); emps[e0.k] = { logo: st.logo, sobre };
      try { await FB.db.doc('plataforma/vagasNexum').set({ empresas: emps, atualizadoEm: agoraIso() }, { merge: true }); S.cfg.empresas = emps;
        const b = FB.db.batch(); S.vagas.filter(v => v._k === e0.k).forEach(v => { b.update(refV(v), { logo: st.logo, sobreEmpresa: sobre }); v.logo = st.logo; v.sobreEmpresa = sobre; }); await b.commit();
        closeModal(); toast('Empresa atualizada.'); reTela(); } catch (er) { toast('Não foi possível salvar: ' + (er.message || er), true); }
    };
  }

  /* ---------- QR code ---------- */
  function verQR(url, nome) {
    if (typeof qrcode !== 'function') return toast('QR code indisponível agora.', true);
    const q = qrcode(0, 'M'); q.addData(url); q.make();
    modal(`QR code · ${nome}`, `<div class="vn22-qr">${q.createSvgTag({ cellSize: 6, margin: 2 })}<code style="font-size:12.5px">${esc(url.replace('https://', ''))}</code><span class="hint">Coloque no cartaz, na vitrine ou no balcão: a pessoa aponta a câmera e abre as vagas.</span></div>`,
      { size: 'sm', foot: `<button class="btn sec" data-close>Fechar</button><button class="btn" id="vq-b">${I(IC.baixar)} Baixar imagem</button>`, onMount: mm => { $('#vq-b', mm).onclick = () => { const a = document.createElement('a'); a.href = q.createDataURL(12, 4); a.download = `qr-vagas-${nome.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.gif`; a.click(); }; } });
  }

  /* ---------- cartaz para divulgar (PNG 1080 x 1350) ---------- */
  async function cartaz(v) {
    const e = empCfg(empDe(v._k)), url = linkVaga(empDe(v._k), v), W = 1080, H = 1350, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
    const carregaImg = src => new Promise((ok, er) => { const i = new Image(); i.onload = () => ok(i); i.onerror = er; i.src = src; });
    try {
      x.fillStyle = '#F4F6FB'; x.fillRect(0, 0, W, H);
      const topoH = 520; let im = null;
      if (/^(data:image\/|https:\/\/)/.test(v.foto || '')) { try { im = await carregaImg(v.foto); } catch (er) { im = null; } }
      if (!im && window.VAGA_ARTE) im = await VAGA_ARTE.imagem({ area: v.area || v.depto, titulo: v.titulo, tema: v.arte || '', rotulo: false });
      if (im) { const k = Math.max(W / im.width, topoH / im.height), w = im.width * k, h = im.height * k; x.drawImage(im, (W - w) / 2, (topoH - h) / 2, w, h); }
      const gr = x.createLinearGradient(0, topoH - 200, 0, topoH); gr.addColorStop(0, 'rgba(7,19,49,0)'); gr.addColorStop(1, 'rgba(7,19,49,.55)'); x.fillStyle = gr; x.fillRect(0, topoH - 200, W, 200);
      const rr = (X, Y, w, h, r) => { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r); x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath(); };
      x.fillStyle = '#fff'; rr(60, topoH - 70, W - 120, H - topoH + 10, 40); x.fill();
      x.font = '700 26px Arial, Helvetica, sans-serif'; const pw = x.measureText('ESTAMOS CONTRATANDO').width + 48; x.fillStyle = e.cor; rr(110, topoH - 30, pw, 56, 28); x.fill(); x.fillStyle = '#fff'; x.textBaseline = 'middle'; x.fillText('ESTAMOS CONTRATANDO', 134, topoH - 2);
      x.textBaseline = 'alphabetic'; x.fillStyle = '#6B7590'; x.font = '600 34px Arial, Helvetica, sans-serif'; x.fillText(e.nome, 110, topoH + 82);
      x.fillStyle = '#0E1A3A'; let fs = 80; x.font = `800 ${fs}px Arial, Helvetica, sans-serif`; while (x.measureText(v.titulo).width > W - 220 && fs > 50) { fs -= 4; x.font = `800 ${fs}px Arial, Helvetica, sans-serif`; }
      const pal = String(v.titulo).split(' '), lin = []; let a = ''; pal.forEach(p => { const t = a ? a + ' ' + p : p; if (x.measureText(t).width > W - 220 && a) { lin.push(a); a = p; } else a = t; }); if (a) lin.push(a);
      let y = topoH + 82 + fs + 10; lin.slice(0, 2).forEach(t => { x.fillText(t, 110, y); y += fs + 6; });
      const tags = [v.loja || v.cidade, v.contrato, salTx(v)].filter(Boolean); let tx = 110; y += 14; x.font = '600 30px Arial, Helvetica, sans-serif';
      tags.forEach(t => { const w = x.measureText(t).width + 44; if (tx + w > W - 110) { tx = 110; y += 66; } x.fillStyle = '#EEF2FA'; rr(tx, y - 38, w, 54, 27); x.fill(); x.fillStyle = '#33405C'; x.fillText(t, tx + 22, y - 2); tx += w + 12; });
      if (v.desc) { y += 74; x.fillStyle = '#46506B'; x.font = '400 30px Arial, Helvetica, sans-serif'; const pd = String(v.desc).split(/\s+/), ld = []; let b2 = ''; pd.forEach(p => { const t = b2 ? b2 + ' ' + p : p; if (x.measureText(t).width > W - 220 && b2) { ld.push(b2); b2 = p; } else b2 = t; }); if (b2) ld.push(b2);
        const maxL = Math.max(0, Math.floor((H - 380 - y) / 42)); ld.slice(0, maxL).forEach((t, i) => { x.fillText(i === maxL - 1 && ld.length > maxL ? t.replace(/\s*\S*$/, '…') : t, 110, y); y += 42; }); }
      const qy = H - 330; x.strokeStyle = '#E3E8F2'; x.lineWidth = 2; x.beginPath(); x.moveTo(110, qy - 30); x.lineTo(W - 110, qy - 30); x.stroke();
      if (typeof qrcode === 'function') { const q = qrcode(0, 'M'); q.addData(url); q.make(); const qi = await carregaImg(q.createDataURL(8, 1)); x.imageSmoothingEnabled = false; x.drawImage(qi, W - 110 - 240, qy, 240, 240); x.imageSmoothingEnabled = true; }
      x.fillStyle = '#0E1A3A'; x.font = '800 44px Arial, Helvetica, sans-serif'; x.fillText('Candidate-se pelo celular', 110, qy + 70);
      x.fillStyle = '#46506B'; x.font = '500 30px Arial, Helvetica, sans-serif'; x.fillText('Aponte a câmera para o QR code', 110, qy + 122); x.fillText('ou acesse:', 110, qy + 164);
      x.fillStyle = e.cor; x.font = '700 30px Arial, Helvetica, sans-serif'; x.fillText('rh.nexumdp.com.br', 110, qy + 206); x.fillText(`/vagas.html?nexum=${empDe(v._k).k}`, 110, qy + 246);
      const png = c.toDataURL('image/png'), nomeArq = `vaga-${(v.titulo || 'nexum').toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-')}.png`;
      modal('Arte para divulgar', `<p class="hint" style="margin:0 0 10px">Cartaz no tamanho do Instagram e do status do WhatsApp (1080 x 1350), com o QR code que abre esta vaga.</p><img src="${png}" alt="Cartaz da vaga ${esc(v.titulo)}" style="width:100%;max-width:420px;display:block;margin:0 auto;border-radius:14px;box-shadow:0 10px 30px rgba(10,23,51,.15)">`,
        { foot: `<button class="btn sec" data-close>Fechar</button>${navigator.share ? `<button class="btn sec" id="ca-s">${I(IC.whats)} Compartilhar</button>` : ''}<button class="btn" id="ca-b">${I(IC.baixar)} Baixar PNG</button>`, onMount: mm => {
          $('#ca-b', mm).onclick = () => { const l = document.createElement('a'); l.href = png; l.download = nomeArq; l.click(); };
          const s = $('#ca-s', mm); if (s) s.onclick = async () => { try { const bl = await (await fetch(png)).blob(), f = new File([bl], nomeArq, { type: 'image/png' }); await navigator.share({ files: [f], text: `Vaga aberta na ${e.nome}: ${v.titulo}. Candidate-se: ${url}` }); } catch (er) { } }; } });
    } catch (er) { toast('Não foi possível montar a arte: ' + (er.message || er), true); }
  }

  /* ---------- candidatos ---------- */
  function verCands(v) {
    const e = empCfg(empDe(v._k)), ref = c => FB.db.doc(`tenants/${empDe(v._k).tid}/cands/${c.id}`);
    const desenhar = mm => { const l = candsDe(v).sort((a, b) => String(b.criado || '').localeCompare(String(a.criado || '')));
      $('.modal-b', mm).innerHTML = l.length ? `<div class="vn22-c">${l.map(c => { const wa = waLink(c.telefone, `Olá, ${String(c.nome || '').split(' ')[0]}! Aqui é da ${e.nome}. Recebemos sua candidatura para a vaga de ${v.titulo}. Podemos conversar?`);
        return `<div class="vn22-cd"><div class="l1"><b>${esc(c.nome)}</b>${(c.etapa || 'triagem') === 'triagem' && !c.vistoEm ? '<span class="pill warn">Novo</span>' : ''}<span class="hint" style="font-size:12.5px">${dataBR(c.criado)}${c.cidade ? ' · ' + esc(c.cidade) : ''}</span>
          <select class="inp" data-et="${esc(c.id)}" style="width:auto;margin-left:auto" aria-label="Etapa de ${esc(c.nome)}">${opts(ETAPAS, c.etapa || 'triagem')}</select></div>
          <div class="hint" style="font-size:13px">${esc(c.telefone || '')}${c.email ? ' · ' + esc(c.email) : ''}</div>
          ${c.notas ? `<p class="nt">${esc(c.notas)}</p>` : ''}${(c.respostas || []).length ? `<div class="hint" style="font-size:12.5px">${c.respostas.map(r => `${esc(r.t)}: <b>${esc(r.r)}</b>`).join(' · ')}</div>` : ''}${c.eliminado ? `<div style="color:var(--bad);font-size:12.5px">Não atende: ${esc(c.eliminado)}</div>` : ''}
          <div class="ac">${wa ? `<a class="btn sm" target="_blank" rel="noopener" href="${wa}">${I(IC.whats)} WhatsApp</a>` : ''}${c.curriculo && c.curriculo.data ? `<button class="btn sec sm" data-cv="${esc(c.id)}">${I(IC.doc)} Currículo</button>` : ''}${c.email ? `<a class="btn ghost sm" href="mailto:${esc(c.email)}">E-mail</a>` : ''}</div></div>`; }).join('')}</div>`
        : `<div class="panel empty" style="margin:0"><b>Nenhum candidato ainda</b>Mande o link da vaga ou a arte para divulgar no WhatsApp e nas redes.</div>`;
      $$('[data-et]', mm).forEach(s => s.onchange = async () => { const c = l.find(x => x.id === s.dataset.et); try { await ref(c).update({ etapa: s.value, vistoEm: c.vistoEm || agoraIso() }); c.etapa = s.value; c.vistoEm = c.vistoEm || agoraIso(); toast(`${String(c.nome).split(' ')[0]}: ${ETQ[s.value]}.`); desenhar(mm); badge(); } catch (er) { toast('Não foi possível salvar: ' + (er.message || er), true); } });
      $$('[data-cv]', mm).forEach(b => b.onclick = () => { const c = l.find(x => x.id === b.dataset.cv), a = document.createElement('a'); a.href = c.curriculo.data; a.download = c.curriculo.nome || 'curriculo'; a.click(); });
    };
    modal(`Candidatos · ${v.titulo}`, '', { size: 'lg', foot: `<button class="btn sec" data-close>Fechar</button>`, onMount: mm => desenhar(mm), onClose: reTela });
    /* abriu: marca os novos como vistos */
    candsDe(v).filter(c => !c.vistoEm).forEach(c => { c.vistoEm = agoraIso(); ref(c).update({ vistoEm: c.vistoEm }).catch(() => { }); });
  }

  /* contador de candidatos novos no menu (lê a cada 5 minutos, só para a proprietária) */
  setInterval(async () => { try { if (A.papel !== 'dono' || !FB || !FB.db || A.view === 'vgnx') return; await carregar(); badge(); } catch (e) { } }, 300000);
  setTimeout(async () => { try { if (A.papel === 'dono' && FB && FB.db && FB.auth.currentUser) { await carregar(); badge(); } } catch (e) { } }, 8000);
})();
