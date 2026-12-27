/* =====================================================================
   Linha do tempo das publicações (27/12/2026, item 16 da lista da Wevellen).
   Cada mudança que subiu no GitHub dos sistemas NEXUM (nexum-rh, adm-nexum,
   recrutamentonexum, paynexum, nexum-vendas) aparece com data, hora e descrição.
   Junto de cada uma: os erros de tela que começaram depois dela (no mesmo sistema,
   antes da publicação seguinte) e os chamados técnicos ligados a ela.
   "Como voltar" mostra o passo a passo: a linha <script> que a mudança ligou, o que a
   descrição diz para voltar e a frase pronta para pedir a volta inteira.
   Anotações da equipe em tecPub/{repo_sha} (ex.: "suspeita do erro do ponto").
   Voltar: tirar a linha <script src="tec-publicacoes-27dez.js"> do index.html.
   ===================================================================== */
(function () {
  'use strict';
  const T = window.NXTEC; if (!T || T.__pub) return; T.__pub = true;
  const { ok, E, SV, IC, agora, tsMs, fdh, fdc, ha, norm, meuEmail, meuNome, log, copiar, erroTxt, LIM, REPOS, repoDoSistema, repoNome, PUB, publicacoes, pubTitulo } = T;
  const D = document;
  const P = T.PUBS = { repo: '', q: '', notas: {}, erros: null, lidoEm: 0, det: {} };

  async function carregarExtras(forcar) {
    if (!forcar && P.lidoEm && Date.now() - P.lidoEm < 60e3) return;
    P.lidoEm = Date.now();
    await Promise.all([
      FB.db.collection('tecPub').get().then(s => { P.notas = {}; s.docs.forEach(d => { if (d.id !== 'cache') P.notas[d.id] = d.data(); }); }).catch(() => {}),
      FB.db.collection('errosTela').where('dia', '>=', new Date(Date.now() - 21 * 864e5).toISOString().slice(0, 10)).get().then(s => { P.erros = s.docs.map(d => ({ id: d.id, ...d.data() })); }).catch(() => { P.erros = null; })
    ]);
  }
  /* quando o erro apareceu pela primeira vez (o conector guarda o dia; alguns guardam a hora) */
  const inicioErro = x => tsMs(x.primeiroEm) || tsMs(x.criadoEm) || tsMs(x.em) || tsMs((x.dia || '') + 'T00:00:00') || 0;
  function janela(p) {
    const lista = PUB.lista.filter(x => x.repo === p.repo), i = lista.findIndex(x => x.id === p.id), prox = i > 0 ? lista[i - 1] : null;
    return [tsMs(p.em), prox ? tsMs(prox.em) : Date.now() + 1, prox];
  }
  function errosDepois(p) {
    if (!P.erros) return [];
    const [ini, fim] = janela(p), g = {};
    P.erros.filter(x => repoDoSistema((x.sistema || '') + ' ' + (x.tela || '')) === p.repo).forEach(x => { const t = inicioErro(x); const diaSo = !(x.primeiroEm || x.criadoEm || x.em);
      /* com só o dia, conta se o erro apareceu no mesmo dia ou depois, e não existia nos dias anteriores */
      const dentro = diaSo ? (t >= ini - (ini % 864e5) && t < fim) : (t >= ini && t < fim);
      if (!dentro) return; const k = x.chave || (x.sistema + '|' + x.msg); const a = g[k] = g[k] || { k, sistema: x.sistema, tela: x.tela, msg: x.msg, n: 0, emp: new Set(), aprox: diaSo }; a.n += +x.n || 1; [x.empresa, ...(x.empresas || [])].filter(Boolean).forEach(e => a.emp.add(e)); });
    /* tira o que já existia antes da publicação */
    const antes = new Set((P.erros || []).filter(x => inicioErro(x) < ini - (ini % 864e5)).map(x => x.chave || (x.sistema + '|' + x.msg)));
    return Object.values(g).filter(a => !antes.has(a.k)).sort((a, b) => b.n - a.n);
  }
  const chamadosDe = p => ((T.FILA && T.FILA.l) || []).filter(c => c.pubId === p.id || (!c.pubId && T.pubAntes(repoDoSistema(c.sistema || c.tela), c.criadoEm, 3) === p));
  const alertasDe = p => ((T.ALERTA && T.ALERTA.todos) || []).filter(a => a.pub && a.pub.id === p.id);

  /* ---------------- tela ---------------- */
  async function desenhar(el, forcar) {
    el.innerHTML = `<div class="tec-v"><section class="panel tec-hero"><div style="display:flex;gap:14px;align-items:flex-start"><span class="tec-hi">${SV(IC.pub, 24)}</span><div><h2>Publicações</h2><p>Cada mudança que subiu no GitHub dos sistemas NEXUM, com data e descrição. Se um erro ou chamado começou logo depois de uma publicação, ela aparece marcada, com o passo a passo para voltar.</p></div></div><div class="tec-ac"><button class="btn sec" id="tp-at">Atualizar</button></div></section><section class="panel"><p class="hint">Carregando as publicações…</p></section></div>`;
    el.querySelector('#tp-at').onclick = () => desenhar(el, true);
    await Promise.all([publicacoes(forcar), carregarExtras(forcar)]);
    if (A.view !== 'tecpub') return;
    const q = norm(P.q), l = PUB.lista.filter(p => (!P.repo || p.repo === P.repo) && (!q || norm(p.msg + ' ' + p.sha + ' ' + p.autor).includes(q))).slice(0, 150);
    const dias = {}; l.forEach(p => { const d = new Date(tsMs(p.em)).toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'long' }); (dias[d] = dias[d] || []).push(p); });
    const sec = el.querySelector('.tec-v > section.panel:last-child');
    sec.innerHTML = `${PUB.erro ? `<div class="tec-al">${SV(IC.alerta)}<span>${E(PUB.erro)}</span></div>` : ''}${P.erros == null ? '<div class="tec-al">Não foi possível ler os erros de tela agora: a ligação com os erros fica vazia.</div>' : ''}
      <div class="tp-fl"><div class="tf-gs"><button data-r="" class="${P.repo ? '' : 'on'}">Todos</button>${REPOS.map(([k, n]) => `<button data-r="${k}" class="${P.repo === k ? 'on' : ''}">${E(n)}</button>`).join('')}</div><span class="tf-bq">${SV(IC.busca, 16)}<input class="inp" id="tp-q" placeholder="Procurar na descrição" value="${E(P.q)}"></span></div>
      ${Object.keys(dias).length ? Object.entries(dias).map(([d, ps]) => `<div class="tp-dia">${E(d)}</div><ul class="tp-l">${ps.map(linha).join('')}</ul>`).join('') : '<p class="hint">Nenhuma publicação encontrada.</p>'}`;
    sec.querySelectorAll('[data-r]').forEach(b => b.onclick = () => { P.repo = b.dataset.r; desenhar(el); });
    const qi = sec.querySelector('#tp-q'); let tq; qi.oninput = () => { clearTimeout(tq); tq = setTimeout(() => { P.q = qi.value; desenhar(el).then(() => { const n = D.getElementById('tp-q'); if (n) { n.focus(); n.setSelectionRange(n.value.length, n.value.length); } }); }, 300); };
    sec.querySelectorAll('[data-tp]').forEach(b => b.onclick = () => abrir(b.dataset.tp));
  }
  function linha(p) {
    const er = errosDepois(p), ch = chamadosDe(p), al = alertasDe(p), nt = P.notas[p.id];
    const ruim = er.length || ch.length || al.length || (nt && nt.suspeita);
    return `<li class="${ruim ? 'ruim' : ''}"><button type="button" data-tp="${E(p.id)}"><span class="tp-h">${E(new Date(tsMs(p.em)).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }))}</span><span class="tp-b"><span class="tp-t"><span class="tec-chip info">${E(repoNome(p.repo))}</span><b>${E(pubTitulo(p))}</b></span>
      <small>${E(p.sha.slice(0, 7))}${p.autor ? ' · ' + E(p.autor) : ''}</small>
      ${ruim ? `<span class="tp-s">${er.length ? `<span class="tec-chip warn">${er.length} erro${er.length > 1 ? 's' : ''} novo${er.length > 1 ? 's' : ''} depois</span>` : ''}${al.length ? `<span class="tec-chip bad">pico de erros</span>` : ''}${ch.length ? `<span class="tec-chip bad">${ch.length} chamado${ch.length > 1 ? 's' : ''} técnico${ch.length > 1 ? 's' : ''}</span>` : ''}${nt && nt.suspeita ? '<span class="tec-chip bad">marcada como suspeita</span>' : ''}</span>` : ''}${nt && nt.nota ? `<span class="tp-n">${E(nt.nota)}</span>` : ''}</span></button></li>`;
  }

  /* ---------------- detalhe + como voltar ---------------- */
  async function detalheGit(p) {
    if (P.det[p.sha]) return P.det[p.sha];
    const c = ok(() => JSON.parse(localStorage.getItem('nx:tec:det:' + p.sha))); if (c) return (P.det[p.sha] = c);
    const r = await fetch(`https://api.github.com/repos/nexumrh/${p.repo}/commits/${p.sha}`, { headers: { Accept: 'application/vnd.github+json' } });
    if (!r.ok) throw new Error('GitHub ' + r.status);
    const j = await r.json(), arq = (j.files || []).slice(0, 60).map(f => ({ nome: f.filename, st: f.status, mais: f.additions, menos: f.deletions, scripts: String(f.patch || '').split('\n').filter(x => /^\+[^+]/.test(x) && /<script[^>]+src=["']([^"'?]+)/i.test(x)).map(x => x.match(/<script[^>]+src=["']([^"'?]+)/i)[1]).slice(0, 10), links: String(f.patch || '').split('\n').filter(x => /^\+[^+]/.test(x) && /<link[^>]+href=["']([^"'?]+\.css)/i.test(x)).map(x => x.match(/<link[^>]+href=["']([^"'?]+\.css)/i)[1]).slice(0, 5) }));
    const d = { arq }; P.det[p.sha] = d; ok(() => localStorage.setItem('nx:tec:det:' + p.sha, JSON.stringify(d))); return d;
  }
  function passosVoltar(p, d) {
    const L = [], frase = `Volte a publicação ${p.sha.slice(0, 7)} do repositório ${p.repo} (${pubTitulo(p).slice(0, 80)}).`;
    const dita = String(p.msg || '').split('\n').filter(x => /voltar\s*(=|:|é|com)/i.test(x)).map(x => x.trim()).slice(0, 4);
    dita.forEach(x => L.push(['msg', x]));
    if (d) d.arq.filter(f => /\.html$/.test(f.nome) && (f.scripts.length || f.links.length)).forEach(f => { f.scripts.forEach(s => L.push(['script', `No GitHub, abra ${f.nome} (repositório ${p.repo}), toque no lápis, apague a linha <script src="${s}..."> e toque em Commit changes. Em 1 a 2 minutos o sistema volta sem essa parte.`])); f.links.forEach(s => L.push(['script', `No GitHub, abra ${f.nome}, apague a linha <link ... href="${s}..."> e salve. O visual dessa parte volta ao de antes.`])); });
    if (d && d.arq.some(f => /servidor|worker|\.rules$|regras/i.test(f.nome))) L.push(['aviso', 'Esta publicação mexeu em arquivo de servidor ou de regras. No Cloudflare e no Firebase, voltar é colar de novo o pacote anterior (a pasta COLAR-TUDO de antes).']);
    L.push(['pedir', `Para voltar a publicação inteira de uma vez, peça no Claude Duet: "${frase}"`, frase]);
    return L;
  }
  async function abrir(id) {
    if (!PUB.lista.length) await publicacoes();
    const p = PUB.lista.find(x => x.id === id); if (!p) return toast('Publicação fora da lista recente. Abra pelo GitHub.', true);
    await carregarExtras();
    const er = errosDepois(p), ch = chamadosDe(p), al = alertasDe(p), nt = P.notas[p.id] || {}, [, , prox] = janela(p);
    modal(`Publicação · ${repoNome(p.repo)}`, `<div class="tec-kv"><span>Quando</span><b>${E(fdh(p.em))}</b><span>Código</span><b>${E(p.sha.slice(0, 7))}</b><span>Repositório</span><b>${E(p.repo)}</b><span>Próxima do mesmo sistema</span><b>${prox ? E(fdh(prox.em)) : 'nenhuma ainda'}</b></div>
      <div class="tec-h4">Descrição</div><pre class="tf-tx">${E(p.msg)}</pre>
      <div class="tec-h4">Depois desta publicação</div>
      ${er.length || ch.length || al.length ? `<ul class="tp-dl">${al.map(a => `<li class="bad">Pico de erros: ${E(a.n)} em ${E(a.janelaMin || 10)} min · ${E(a.tela || a.sistema || '')} (${E(fdh(a.detectadoEm))})</li>`).join('')}${ch.map(c => `<li class="bad"><button type="button" class="lk" data-tf="${E(c.id)}">Chamado técnico: ${E(c.titulo)}</button> · ${E(T.etapaRot(c.etapa))}</li>`).join('')}${er.map(a => `<li>${E(a.n)}x ${E(a.tela || a.sistema || '')}: <code>${E(String(a.msg || '').slice(0, 160))}</code>${a.emp.size ? ' · ' + E(a.emp.size) + ' empresa' + (a.emp.size > 1 ? 's' : '') : ''}${a.aprox ? ' <span class="hint">(mesmo dia)</span>' : ''}</li>`).join('')}</ul>` : '<p class="hint" style="margin:0">Nenhum erro novo nem chamado técnico ligado a ela.</p>'}
      <div class="tec-h4">Como voltar</div><div id="tp-vt"><p class="hint">Lendo os arquivos que mudaram…</p></div>
      <div class="tec-h4">Anotação da equipe</div><textarea class="inp" id="tp-nt" rows="2" maxlength="300" placeholder="Ex.: suspeita do erro do ponto de hoje">${E(nt.nota || '')}</textarea><label class="tf-ck" style="margin-top:6px"><input type="checkbox" id="tp-sp" ${nt.suspeita ? 'checked' : ''}>Marcar como suspeita de causar problema</label>${nt.por ? `<p class="hint">Última anotação: ${E(nt.porNome || nt.por)}, ${E(fdh(nt.em))}</p>` : ''}`,
      { size: 'lg', foot: `<button class="btn sec" data-close>Fechar</button><a class="btn sec" href="${E(p.url)}" target="_blank" rel="noopener">${SV(IC.link)}Abrir no GitHub</a><button class="btn sec" id="tp-tec">${SV(IC.fila)}Pedir para voltar</button><button class="btn" id="tp-sv">Salvar anotação</button>`,
        onMount: async m => { m.classList.add('tec-md');
          m.querySelectorAll('[data-tf]').forEach(b => b.onclick = () => { closeModal(true); T.detalheFila && T.detalheFila(b.dataset.tf); });
          m.querySelector('#tp-sv').onclick = async () => { const nota = m.querySelector('#tp-nt').value.trim(), sp = m.querySelector('#tp-sp').checked;
            try { await FB.db.doc('tecPub/' + p.id).set({ repo: p.repo, sha: p.sha, em: agora(), por: meuEmail(), porNome: LIM(meuNome(), 120), nota: LIM(nota, 300), suspeita: sp, pubEm: p.em, titulo: LIM(pubTitulo(p), 160) }, { merge: true }); P.notas[p.id] = { nota, suspeita: sp, por: meuEmail(), em: agora() }; log('tec-pub-nota', `${p.repo} ${p.sha.slice(0, 7)}: ${nota}`); toast('Anotação salva.'); }
            catch (e) { toast(erroTxt(e), true); } };
          m.querySelector('#tp-tec').onclick = () => { closeModal(true); T.formNovo && T.formNovo({ origem: 'publicacao', gravidade: 'quebrada', titulo: `Voltar a publicação ${p.sha.slice(0, 7)} (${repoNome(p.repo)})`, descricao: `Pedido para voltar a publicação de ${fdh(p.em)}: ${pubTitulo(p)}\n${p.url}`, sistema: '', pubId: p.id }); };
          let d = null; try { d = await detalheGit(p); } catch (e) { }
          const box = m.querySelector('#tp-vt'); if (!box) return; const L = passosVoltar(p, d);
          box.innerHTML = `${d ? `<p class="hint" style="margin-top:0">${E(d.arq.length)} arquivo${d.arq.length === 1 ? ' mudou' : 's mudaram'}: ${E(d.arq.slice(0, 8).map(f => f.nome + (f.st === 'added' ? ' (novo)' : '')).join(', '))}${d.arq.length > 8 ? '…' : ''}</p>` : '<p class="hint" style="margin-top:0">O GitHub não mostrou os arquivos agora. O pedido abaixo continua valendo.</p>'}
            <ol class="tp-pv">${L.map(([k, t, fr]) => `<li class="${k}">${E(t)}${fr ? ` <button type="button" class="btn ghost sm" data-cp="${E(fr)}">${SV(IC.copiar, 14)}Copiar o pedido</button>` : ''}</li>`).join('')}</ol>`;
          box.querySelectorAll('[data-cp]').forEach(b => b.onclick = () => copiar(b.dataset.cp, 'Pedido copiado. Cole no Claude Duet.'));
        } });
  }
  T.abrirPublicacao = abrir;

  T.view('tecpub', 'Publicações', IC.pub, el => desenhar(el));

  const st = D.createElement('style'); st.id = 'tec-pub-27dez-css';
  st.textContent = `
.tp-fl{display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-bottom:6px}
.tp-dia{margin:16px 0 6px;font-size:12.5px;font-weight:700;text-transform:uppercase;letter-spacing:.04em;color:var(--mut)}
.tp-l{list-style:none;margin:0;padding:0 0 0 8px;border-left:2px solid var(--line);display:grid;gap:6px}
.tp-l button{all:unset;box-sizing:border-box;cursor:pointer;width:100%;display:flex;gap:12px;border:1px solid var(--line);border-radius:12px;padding:9px 12px;background:var(--card,#fff);position:relative}.tp-l button:hover{border-color:var(--pri,#1F5FE8)}
.tp-l li.ruim button{border-color:#F7C1C1;background:#FFF9F9}.tp-h{font-size:12.5px;font-weight:700;color:var(--mut);min-width:42px;padding-top:2px}
.tp-b{display:flex;flex-direction:column;gap:4px;min-width:0;flex:1}.tp-t{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.tp-t b{font-size:13.5px;line-height:1.35}.tp-b small{color:var(--mut);font-size:12px}
.tp-s{display:flex;gap:6px;flex-wrap:wrap}.tp-n{font-size:12.5px;color:#7A4A07}
.tp-dl{margin:0;padding-left:18px;display:grid;gap:5px;font-size:13.5px}.tp-dl li.bad{color:#9B1C1C}.tp-dl code{font-size:12px}.tp-dl .lk{all:unset;cursor:pointer;text-decoration:underline;font-weight:600}
.tp-pv{margin:0;padding-left:20px;display:grid;gap:8px;font-size:14px;line-height:1.5}.tp-pv li.aviso{color:#7A4A07}.tp-pv li.msg{font-style:italic}
html[data-theme=dark] .tp-l button{background:var(--card)}html[data-theme=dark] .tp-l li.ruim button{background:#2A1414;border-color:#5B2323}
`;
  D.head.appendChild(st);
})();
