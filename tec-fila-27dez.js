/* =====================================================================
   Fila técnica com gravidade (27/12/2026, item 14 da lista da Wevellen).
   Quadro Novo > Em análise > Em correção > Publicado > Confirmado com o cliente.
   Gravidade com prazo próprio: sistema parado 4 h, função quebrada 24 h, erro visual
   3 dias, dúvida 5 dias (a equipe técnica muda em Prazos). Atrasado fica vermelho.
   Cada chamado: empresa, tela, print, erros, versão, passo a passo, responsável,
   histórico e a publicação que veio logo antes (item 16).
   Quando a etapa muda, o chamado do cliente (suporte/{protocolo}.tec) recebe
   {id, etapa, rotulo, em} para o chat mostrar "Em correção", "Corrigido".
   Dados: tecFila/{id} (regras novas no pacote COLAR-TUDO seguinte à v17).
   Voltar: tirar a linha <script src="tec-fila-27dez.js"> do index.html.
   ===================================================================== */
(function () {
  'use strict';
  const T = window.NXTEC; if (!T || T.__fila) return; T.__fila = true;
  const { ok, E, SV, IC, agora, tsMs, fdh, fdc, ha, dur, norm, dono, ehTec, meuEmail, meuNome, log, copiar, tenants, tPorId, erroTxt, LIM, GRAV, ETAPAS, ETAPA_CLIENTE, etapaRot, aberto, horasGrav, repoDoSistema, SISTEMAS, PUB, publicacoes, pubAntes, pubLinha, CFG, lerCfg } = T;
  const D = document, X = window.EQX;
  const F = T.FILA = { l: [], ouvindo: false, filtro: { g: '', sis: '', meus: false, q: '' }, erro: '' };

  function ouvir() {
    if (F.ouvindo || typeof FB === 'undefined' || !FB.db || !A.user) return; F.ouvindo = true;
    lerCfg(); publicacoes().catch(() => {});
    const u = FB.db.collection('tecFila').orderBy('criadoEm', 'desc').limit(300).onSnapshot(s => {
      F.l = s.docs.map(d => ({ id: d.id, ...d.data() })).filter(x => x.criadoEm); F.erro = '';
      if (A.view === 'tecfila') { const el = D.getElementById('view'); if (el && !D.querySelector('#modal-root .modal')) desenhar(el, true); }
    }, e => { F.erro = erroTxt(e); F.ouvindo = false; });
    ok(() => A.unsub.push(() => { u(); F.ouvindo = false; }));
  }
  setInterval(() => ok(() => { if (A.user && FB_ON) ouvir(); }), 3000);

  const atrasado = c => aberto(c) && tsMs(c.prazoEm) && Date.now() > tsMs(c.prazoEm);
  function prazoTxt(c) {
    if (!aberto(c)) return c.etapa === 'confirmado' ? 'Concluído' : 'Correção publicada';
    const r = tsMs(c.prazoEm) - Date.now(); if (isNaN(r)) return '';
    return r < 0 ? `Atrasado há ${dur(-r)}` : `Vence em ${dur(r)}`;
  }
  const gChip = g => { const x = GRAV[g] || GRAV.quebrada; return `<span class="tec-chip" style="background:${x.bg};color:${x.cor}">${E(x.rot)}</span>`; };
  const pubDe = c => (c.pubId && PUB.lista.find(p => p.id === c.pubId)) || pubAntes(repoDoSistema(c.sistema || c.tela), c.criadoEm, 3);

  /* ---------------- tela ---------------- */
  function filtrar() {
    const f = F.filtro, q = norm(f.q), me = meuEmail();
    return F.l.filter(c => (!f.g || c.gravidade === f.g) && (!f.sis || c.sistema === f.sis) && (!f.meus || (c.resp && c.resp.email === me))
      && (!q || norm([c.titulo, c.empresa, c.tela, c.sistema, c.protocolo, c.descricao].join(' ')).includes(q)));
  }
  function desenhar(el, so) {
    if (!so) ouvir();
    const l = filtrar(), ab = F.l.filter(aberto), atr = ab.filter(atrasado), par = ab.filter(c => c.gravidade === 'parado');
    const ord = (a, b) => (atrasado(b) - atrasado(a)) || (Object.keys(GRAV).indexOf(a.gravidade) - Object.keys(GRAV).indexOf(b.gravidade)) || String(a.prazoEm).localeCompare(String(b.prazoEm));
    const col = k => { const cs = l.filter(c => (c.etapa || 'novo') === k).sort(k === 'publicado' || k === 'confirmado' ? (a, b) => String(b.atualizadoEm).localeCompare(String(a.atualizadoEm)) : ord); const mostra = (k === 'confirmado') ? cs.slice(0, 15) : cs;
      return `<div class="tf-col" data-col="${k}"><div class="tf-ch"><b>${E(etapaRot(k))}</b><span>${cs.length}</span></div><div class="tf-cl">${mostra.map(cartao).join('') || '<p class="tf-vz">Nada aqui.</p>'}${cs.length > mostra.length ? `<p class="tf-vz">Mais ${cs.length - mostra.length} antigos (use a busca).</p>` : ''}</div></div>`; };
    const sisUsados = [...new Set(F.l.map(c => c.sistema).filter(Boolean))].sort();
    el.innerHTML = `<div class="tec-v">
      <section class="panel tec-hero"><div style="display:flex;gap:14px;align-items:flex-start"><span class="tec-hi">${SV(IC.fila, 24)}</span><div><h2>Fila técnica</h2><p>Chamados que precisam de conserto no sistema. A gravidade define o prazo: sistema parado ${horasGrav('parado', CFG)} h, função quebrada ${horasGrav('quebrada', CFG)} h, erro visual ${dur(horasGrav('visual', CFG) * 36e5)}, dúvida ${dur(horasGrav('duvida', CFG) * 36e5)}.</p></div></div>
        <div class="tec-ac"><button class="btn" id="tf-novo">${SV(IC.mais)}Novo chamado técnico</button>${ehTec() ? `<button class="btn sec" id="tf-prazos">${SV(IC.relogio)}Prazos</button>` : ''}${dono() ? `<button class="btn sec" id="tf-eqt">${SV(IC.pessoa)}Equipe técnica</button>` : ''}</div></section>
      ${F.erro ? `<div class="tec-al bad">${SV(IC.alerta)}<span>${E(F.erro)}</span></div>` : ''}
      <div class="tf-kp"><div class="${ab.length ? '' : 'z'}"><b>${ab.length}</b><span>Abertos</span></div><div class="${atr.length ? 'bad' : 'z'}"><b>${atr.length}</b><span>Atrasados</span></div><div class="${par.length ? 'bad' : 'z'}"><b>${par.length}</b><span>Sistema parado</span></div><div class="z"><b>${F.l.filter(c => c.etapa === 'publicado').length}</b><span>Esperando confirmar com o cliente</span></div></div>
      <section class="panel tf-fl"><div class="tf-gs"><button data-g="" class="${F.filtro.g ? '' : 'on'}">Todas</button>${Object.entries(GRAV).map(([k, v]) => `<button data-g="${k}" class="${F.filtro.g === k ? 'on' : ''}" style="--c:${v.cor}"><i></i>${E(v.rot)}</button>`).join('')}</div>
        <div class="tf-fr"><select class="inp" id="tf-sis"><option value="">Todos os sistemas</option>${sisUsados.map(s => `<option ${F.filtro.sis === s ? 'selected' : ''}>${E(s)}</option>`).join('')}</select>
        <label class="tf-ck"><input type="checkbox" id="tf-meus" ${F.filtro.meus ? 'checked' : ''}>Só os meus</label>
        <span class="tf-bq">${SV(IC.busca, 16)}<input class="inp" id="tf-q" placeholder="Procurar por empresa, tela, protocolo…" value="${E(F.filtro.q)}"></span></div></section>
      <div class="tf-kb">${ETAPAS.map(([k]) => col(k)).join('')}</div></div>`;
    el.querySelector('#tf-novo').onclick = () => formNovo({});
    const pz = el.querySelector('#tf-prazos'); if (pz) pz.onclick = abrirPrazos;
    const eq = el.querySelector('#tf-eqt'); if (eq) eq.onclick = T.abrirEquipeTec;
    el.querySelectorAll('[data-g]').forEach(b => b.onclick = () => { F.filtro.g = b.dataset.g; desenhar(el, true); });
    el.querySelector('#tf-sis').onchange = e => { F.filtro.sis = e.target.value; desenhar(el, true); };
    el.querySelector('#tf-meus').onchange = e => { F.filtro.meus = e.target.checked; desenhar(el, true); };
    const q = el.querySelector('#tf-q'); let tq; q.oninput = () => { clearTimeout(tq); tq = setTimeout(() => { F.filtro.q = q.value; desenhar(el, true); const n = D.getElementById('tf-q'); if (n) { n.focus(); n.setSelectionRange(n.value.length, n.value.length); } }, 250); };
    el.querySelectorAll('[data-tf]').forEach(b => b.onclick = () => detalhe(b.dataset.tf));
  }
  function cartao(c) {
    const p = pubDe(c), atr = atrasado(c);
    return `<button type="button" class="tf-c${atr ? ' atr' : ''}" data-tf="${E(c.id)}" style="--c:${(GRAV[c.gravidade] || GRAV.quebrada).cor}">
      <span class="tf-c1">${gChip(c.gravidade)}<span class="tf-pz${atr ? ' bad' : ''}">${SV(IC.relogio, 13)}${E(prazoTxt(c))}</span></span>
      <b>${E(c.titulo)}</b><small>${E([c.empresa || (c.empresas && c.empresas.length ? c.empresas.length + ' empresas' : ''), c.sistema, c.tela].filter(Boolean).join(' · ') || 'Sem empresa')}</small>
      <span class="tf-c2">${c.resp ? `<span>${SV(IC.pessoa, 13)}${E(String(c.resp.nome || c.resp.email).split(' ')[0])}</span>` : '<span class="mut">Sem responsável</span>'}${c.protocolo ? `<span>${E(c.protocolo)}</span>` : ''}${p ? `<span title="${E(pubLinha(p))}">${SV(IC.pub, 13)}depois de ${E(fdc(p.em))}</span>` : ''}</span></button>`;
  }

  /* ---------------- detalhe ---------------- */
  async function salvar(c, mud, txt, etapaNova) {
    const em = agora(), h = { em, por: LIM(meuNome(), 120), etapa: etapaNova || c.etapa || 'novo', txt: LIM(txt, 300) };
    const d = Object.assign({}, mud, { atualizadoEm: em, hist: (c.hist || []).concat([h]).slice(-60) });
    await FB.db.doc('tecFila/' + c.id).update(d);
    Object.assign(c, d);
    if (etapaNova && c.protocolo) ok(() => FB.db.doc('suporte/' + c.protocolo).update({ tec: { id: c.id, etapa: etapaNova, rotulo: ETAPA_CLIENTE[etapaNova], em } }).catch(() => {}));
  }
  function detalhe(id) {
    const c = F.l.find(x => x.id === id); if (!c) return toast('Chamado não encontrado.', true);
    const p = pubDe(c), atr = atrasado(c), i = ETAPAS.findIndex(e => e[0] === (c.etapa || 'novo')), prox = ETAPAS[i + 1], ant = ETAPAS[i - 1];
    const sup = (ok(() => A.sup) || []).find(x => x.protocolo === c.protocolo);
    const print = c.print && /^(data:image\/|https:\/\/)/.test(c.print) ? c.print : '';
    modal(`Chamado técnico · ${c.titulo}`, `
      <div class="tf-dh${atr ? ' bad' : ''}">${gChip(c.gravidade)}<b>${E(etapaRot(c.etapa || 'novo'))}</b><span>${E(prazoTxt(c))} · prazo ${E(fdh(c.prazoEm))}</span></div>
      <div class="tec-kv"><span>Empresa</span><b>${E(c.empresa || (c.empresas || []).join(', ') || '—')}</b><span>Sistema</span><b>${E(c.sistema || '—')}</b>
        <span>Tela</span><b>${E(c.tela || '—')}</b><span>Protocolo</span><b>${E(c.protocolo || '—')}</b>
        <span>Versão</span><b>${E(c.versao || '—')}</b><span>Navegador</span><b>${E(c.navegador || '—')}</b>
        <span>Aberto</span><b>${E(fdh(c.criadoEm))} por ${E((c.criadoPor || {}).nome || '—')}</b><span>Responsável</span><b>${E(c.resp ? c.resp.nome || c.resp.email : 'ninguém ainda')}</b></div>
      ${p ? `<div class="tec-al info">${SV(IC.pub)}<span>Começou depois da publicação de <b>${E(fdh(p.em))}</b> (${E(T.repoNome(p.repo))}): ${E(T.pubTitulo(p))}. <button type="button" class="btn ghost sm" id="tf-pub">Ver a publicação e como voltar</button></span></div>` : ''}
      ${c.descricao ? `<div class="tec-h4">O que acontece</div><pre class="tf-tx">${E(c.descricao)}</pre>` : ''}
      ${c.passos && c.passos.length ? `<div class="tec-h4">Passo a passo do cliente</div><ol class="tf-ps">${c.passos.map(x => `<li><pre class="tf-tx">${E(x)}</pre></li>`).join('')}</ol>` : ''}
      ${print ? `<div class="tec-h4">Print da tela</div><a href="${E(print)}" target="_blank" rel="noopener"><img class="tf-pr" src="${E(print)}" alt="Print da tela do cliente"></a>` : ''}
      ${c.erros && c.erros.length ? `<div class="tec-h4">Erros da tela</div>${c.erros.map(x => `<code class="tec-pre">${E(x)}</code>`).join('')}` : ''}
      <div class="tec-h4">Mudar</div>
      <div class="tf-mu"><label>Gravidade<select class="inp" id="tf-g">${Object.entries(GRAV).map(([k, v]) => `<option value="${k}" ${c.gravidade === k ? 'selected' : ''}>${E(v.rot)} (${dur(horasGrav(k, CFG) * 36e5)})</option>`).join('')}</select></label>
        <label>Etapa<select class="inp" id="tf-e">${ETAPAS.map(([k, r]) => `<option value="${k}" ${(c.etapa || 'novo') === k ? 'selected' : ''}>${E(r)}</option>`).join('')}</select></label>
        <label class="full">Anotação (vai para o histórico)<textarea class="inp" id="tf-nt" rows="2" placeholder="O que foi visto, o que foi feito, o que falta"></textarea></label></div>
      <div class="tec-h4">Histórico</div><ul class="tf-hs">${(c.hist || []).slice().reverse().map(h => `<li><small>${E(fdh(h.em))} · ${E(h.por || '')} · ${E(etapaRot(h.etapa))}</small><span>${E(h.txt || '')}</span></li>`).join('')}</ul>`,
      { size: 'lg', foot: `<button class="btn sec" data-close>Fechar</button>${sup ? `<button class="btn sec" id="tf-cli">Abrir o chamado do cliente</button>` : ''}<button class="btn sec" id="tf-cp">${SV(IC.copiar)}Copiar resumo</button>${c.resp && c.resp.email === meuEmail() ? `<button class="btn sec" id="tf-solta">Soltar</button>` : `<button class="btn sec" id="tf-assu">${SV(IC.pessoa)}Assumir</button>`}${T.relatorio ? `<button class="btn sec" id="tf-rel">${SV(IC.inc)}Relatório pós-incidente</button>` : ''}<button class="btn" id="tf-sv">Salvar</button>${prox ? `<button class="btn" id="tf-px">Passar para ${E(prox[1])}</button>` : ''}`,
        onMount: m => { m.classList.add('tec-md');
          const pb = m.querySelector('#tf-pub'); if (pb && p && T.abrirPublicacao) pb.onclick = () => T.abrirPublicacao(p.id); else if (pb) pb.onclick = () => window.open(p.url, '_blank', 'noopener');
          const cl = m.querySelector('#tf-cli'); if (cl) cl.onclick = () => { closeModal(true); ok(() => supChat(c.protocolo)); };
          const rl = m.querySelector('#tf-rel'); if (rl) rl.onclick = () => { closeModal(true); T.relatorio({ tipo: 'tec', id: c.id }); };
          m.querySelector('#tf-cp').onclick = () => copiar(resumo(c), 'Resumo copiado.');
          const as = m.querySelector('#tf-assu'); if (as) as.onclick = async () => { try { await salvar(c, { resp: { email: meuEmail(), nome: LIM(meuNome(), 120) }, etapa: c.etapa === 'novo' ? 'analise' : c.etapa }, 'Assumiu o chamado', c.etapa === 'novo' ? 'analise' : null); log('tec-assumir', c.titulo); toast('Chamado assumido.'); detalhe(c.id); } catch (e) { toast(erroTxt(e), true); } };
          const so = m.querySelector('#tf-solta'); if (so) so.onclick = async () => { try { await salvar(c, { resp: null }, 'Soltou o chamado'); toast('Chamado solto.'); detalhe(c.id); } catch (e) { toast(erroTxt(e), true); } };
          const aplicar = async (etapaForcada) => {
            const g = m.querySelector('#tf-g').value, e = etapaForcada || m.querySelector('#tf-e').value, nt = m.querySelector('#tf-nt').value.trim(), mud = {}, partes = [];
            if (g !== c.gravidade) { mud.gravidade = g; mud.prazoEm = new Date(tsMs(c.criadoEm) + horasGrav(g, CFG) * 36e5).toISOString(); partes.push(`Gravidade: ${GRAV[g].rot}`); }
            const muda = e !== (c.etapa || 'novo'); if (muda) { mud.etapa = e; partes.push(`Etapa: ${etapaRot(e)}`); if (e === 'publicado') mud.publicadoEm = agora(); if (e === 'confirmado') mud.confirmadoEm = agora(); if (aberto({ etapa: e })) { mud.publicadoEm = null; mud.confirmadoEm = null; } }
            if (e === 'confirmado' && muda && !nt) return toast('Escreva como o cliente confirmou (ex.: "testou e funcionou").', true);
            if (!partes.length && !nt) return toast('Nada mudou.', true);
            try { await salvar(c, mud, [partes.join(' · '), nt].filter(Boolean).join(' · '), muda ? e : null); log('tec-mudar', `${c.titulo}: ${partes.join(', ') || 'anotação'}`); toast(muda && c.protocolo ? `Salvo. O chamado do cliente mostra "${ETAPA_CLIENTE[e]}".` : 'Salvo.'); detalhe(c.id); }
            catch (er) { toast(erroTxt(er), true); }
          };
          m.querySelector('#tf-sv').onclick = () => aplicar();
          const px = m.querySelector('#tf-px'); if (px) px.onclick = () => aplicar(prox[0]);
        } });
  }
  function resumo(c) {
    const p = pubDe(c);
    return [`Chamado técnico: ${c.titulo}`, `Gravidade: ${(GRAV[c.gravidade] || {}).rot} · Etapa: ${etapaRot(c.etapa)} · ${prazoTxt(c)}`, c.empresa && `Empresa: ${c.empresa}`, c.sistema && `Sistema: ${c.sistema}`, c.tela && `Tela: ${c.tela}`, c.protocolo && `Protocolo: ${c.protocolo}`, c.versao && `Versão: ${c.versao}`, c.navegador && `Navegador: ${c.navegador}`,
      c.descricao && `\nO que acontece:\n${c.descricao}`, c.passos && c.passos.length && `\nPasso a passo:\n${c.passos.map((x, i) => `${i + 1}. ${x}`).join('\n')}`, c.erros && c.erros.length && `\nErros:\n${c.erros.join('\n')}`, p && `\nComeçou depois da publicação: ${pubLinha(p)} (${p.url})`].filter(Boolean).join('\n');
  }

  /* ---------------- novo chamado ---------------- */
  function encolher(file) {
    return new Promise((res, rej) => { const r = new FileReader(); r.onerror = rej; r.onload = () => { const img = new Image(); img.onerror = rej; img.onload = () => { const k = Math.min(1, 1400 / Math.max(img.width, img.height)); const cv = D.createElement('canvas'); cv.width = Math.round(img.width * k); cv.height = Math.round(img.height * k); cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height); let q = 0.8, u = cv.toDataURL('image/jpeg', q); while (u.length > 450000 && q > 0.35) { q -= 0.15; u = cv.toDataURL('image/jpeg', q); } res(u); }; img.src = r.result; }; r.readAsDataURL(file); });
  }
  function formNovo(pre) {
    pre = pre || {}; let print = pre.print || '';
    const tl = tenants().slice().sort((a, b) => String(a.nome).localeCompare(String(b.nome)));
    modal('Novo chamado técnico', `<div class="tec-fg">
      <label class="full">O que está errado<input class="inp" id="tn-t" maxlength="160" value="${E(pre.titulo || '')}" placeholder="Ex.: Ponto não salva a batida no celular"></label>
      <div class="full"><b style="font-size:13px">Gravidade</b><div class="tn-gr">${Object.entries(GRAV).map(([k, v]) => `<label class="tn-g" style="--c:${v.cor}"><input type="radio" name="tn-g" value="${k}" ${(pre.gravidade || 'quebrada') === k ? 'checked' : ''}><span><b>${E(v.rot)}</b><small>${E(v.dica)} Prazo: ${E(dur(horasGrav(k, CFG) * 36e5))}.</small></span></label>`).join('')}</div></div>
      <label>Sistema<select class="inp" id="tn-s"><option value="">Escolha</option>${SISTEMAS.map(s => `<option ${pre.sistema === s ? 'selected' : ''}>${E(s)}</option>`).join('')}</select></label>
      <label>Empresa<select class="inp" id="tn-e"><option value="">Nenhuma ou várias</option>${tl.map(t => `<option value="${E(t.id)}" ${pre.tid === t.id ? 'selected' : ''}>${E(t.nome)}</option>`).join('')}</select></label>
      <label>Tela<input class="inp" id="tn-te" maxlength="120" value="${E(pre.tela || '')}" placeholder="Ex.: Ponto Biométrico IA"></label>
      <label>Protocolo do cliente (se tiver)<input class="inp" id="tn-p" maxlength="40" value="${E(pre.protocolo || '')}"></label>
      <label class="full">O que acontece<textarea class="inp" id="tn-d" rows="3" maxlength="3000">${E(pre.descricao || '')}</textarea></label>
      <label class="full">Passo a passo do cliente (um por linha)<textarea class="inp" id="tn-ps" rows="3">${E((pre.passos || []).join('\n'))}</textarea></label>
      <label>Versão (se souber)<input class="inp" id="tn-v" maxlength="80" value="${E(pre.versao || '')}"></label>
      <label>Print da tela<input type="file" class="inp" id="tn-f" accept="image/*"><small class="hint" id="tn-fi">${print ? 'Print já anexado.' : 'Opcional. Fica no chamado.'}</small></label>
      </div>`, { size: 'lg', foot: `<button class="btn sec" data-close>Cancelar</button><button class="btn" id="tn-ok">Abrir na fila técnica</button>`, onMount: m => { m.classList.add('tec-md');
        m.querySelector('#tn-f').onchange = async e => { const f = e.target.files[0]; if (!f) return; try { print = await encolher(f); m.querySelector('#tn-fi').textContent = 'Print anexado.'; } catch (er) { toast('Não foi possível ler a imagem.', true); } };
        m.querySelector('#tn-ok').onclick = async () => {
          const t = m.querySelector('#tn-t').value.trim(); if (t.length < 5) return toast('Escreva em poucas palavras o que está errado.', true);
          const tid = m.querySelector('#tn-e').value, b = m.querySelector('#tn-ok'); b.disabled = true;
          try { const id = await T.novo(Object.assign({}, pre, { titulo: t, gravidade: (m.querySelector('[name=tn-g]:checked') || {}).value, sistema: m.querySelector('#tn-s').value, tid, empresa: tid ? (tPorId(tid) || {}).nome : (pre.empresa || ''), tela: m.querySelector('#tn-te').value.trim(), protocolo: m.querySelector('#tn-p').value.trim(), descricao: m.querySelector('#tn-d').value.trim(), passos: m.querySelector('#tn-ps').value, versao: m.querySelector('#tn-v').value.trim(), print }));
            closeModal(true); toast('Chamado aberto na fila técnica.'); if (A.view === 'tecfila') { const el = D.getElementById('view'); if (el) desenhar(el, true); } setTimeout(() => detalhe(id), 600);
          } catch (e) { b.disabled = false; toast(erroTxt(e), true); }
        }; } });
  }
  T.formNovo = formNovo; T.detalheFila = detalhe;

  /* ---------------- prazos ---------------- */
  async function abrirPrazos() {
    await lerCfg();
    modal('Prazos da fila técnica', `<p class="hint" style="margin-top:0">Quanto tempo cada gravidade tem para chegar em "Publicado". Vale para os chamados novos e para quem mudar a gravidade.</p><div class="tec-fg">${Object.entries(GRAV).map(([k, v]) => `<label>${E(v.rot)} (horas)<input class="inp" type="number" min="1" max="720" id="tp-${k}" value="${horasGrav(k, CFG)}"></label>`).join('')}</div>`,
      { foot: `<button class="btn sec" data-close>Cancelar</button><button class="btn" id="tp-ok">Salvar</button>`, onMount: m => { m.classList.add('tec-md'); m.querySelector('#tp-ok').onclick = async () => {
        const pr = {}; for (const k of Object.keys(GRAV)) { const v = Math.round(+m.querySelector('#tp-' + k).value); if (!(v >= 1 && v <= 720)) return toast('Use de 1 a 720 horas.', true); pr[k] = v; }
        try { await FB.db.doc('tecAlertas/_config').set({ prazos: pr, alerta: CFG.alerta }, { merge: true }); CFG.prazos = pr; log('tec-prazos', JSON.stringify(pr)); closeModal(true); toast('Prazos salvos.'); go('tecfila', true); } catch (e) { toast(erroTxt(e), true); }
      }; } });
  }

  /* ---------------- atalho no chamado do suporte e no WhatsApp ---------------- */
  function blocoFicha(m, pre) {
    const f = m && m.querySelector('aside.eqx-ficha'); if (!f || f.querySelector('.tf-fx')) return;
    const ja = pre.protocolo && F.l.find(c => c.protocolo === pre.protocolo);
    const s = D.createElement('div'); s.className = 'tf-fx'; s.innerHTML = `<b>Parte técnica</b>${ja ? `<span class="hint">${E(etapaRot(ja.etapa))} · ${E(prazoTxt(ja))}</span><button type="button" class="btn ghost sm">${SV(IC.fila, 14)}Ver na fila técnica</button>` : `<button type="button" class="btn ghost sm">${SV(IC.fila, 14)}Abrir na fila técnica</button>`}`;
    f.appendChild(s); s.querySelector('button').onclick = () => ja ? detalhe(ja.id) : formNovo(pre);
  }
  if (X && Array.isArray(X.sup)) X.sup.push((conv, x, m) => ok(() => blocoFicha(m, { origem: 'suporte', protocolo: x.protocolo, tid: x.tid, empresa: x.empresa, sistema: x.origem === 'pay' ? 'NEXUM PAY' : x.origem === 'recrutamento' ? 'Recrutamento e Seleção' : 'NEXUM RH' })));
  if (X && Array.isArray(X.wa)) X.wa.push((dest, c, m) => ok(() => blocoFicha(m, { origem: 'wa', protocolo: c.protocoloCrm || c.protocolo || '', tid: c.tid, empresa: c.empresa })));

  /* ---------------- sino: atrasados e sistema parado (equipe técnica) ---------------- */
  if (X && Array.isArray(X.notif)) X.notif.push(() => {
    if (!ehTec()) return [];
    return F.l.filter(c => aberto(c) && (atrasado(c) || (c.gravidade === 'parado' && !c.resp))).slice(0, 5).map(c => ({ k: 'tec:' + c.id + ':' + (atrasado(c) ? 'a' : 'p'), ic: IC.fila, tit: atrasado(c) ? `Chamado técnico atrasado: ${c.titulo}` : `Sistema parado sem responsável: ${c.titulo}`, sub: [c.empresa, prazoTxt(c)].filter(Boolean).join(' · '), desde: c.criadoEm, urg: true, abrir: () => detalhe(c.id) }));
  });

  T.view('tecfila', 'Fila técnica', IC.fila, el => desenhar(el));

  const st = D.createElement('style'); st.id = 'tec-fila-27dez-css';
  st.textContent = `
.tf-kp{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin:12px 0}.tf-kp>div{border:1px solid var(--line);border-radius:12px;padding:10px 14px;background:var(--card,#fff)}.tf-kp b{display:block;font-size:22px}.tf-kp span{font-size:12.5px;color:var(--mut)}.tf-kp .bad{border-color:#F7C1C1;background:#FFF5F5}.tf-kp .bad b{color:#C81E1E}.tf-kp .z b{color:var(--mut)}
.tf-fl{display:flex;flex-direction:column;gap:10px}.tf-gs{display:flex;gap:6px;flex-wrap:wrap}.tf-gs button{all:unset;cursor:pointer;display:inline-flex;align-items:center;gap:6px;border:1px solid var(--line);border-radius:99px;padding:5px 12px;font-size:13px;font-weight:600;color:var(--mut)}.tf-gs button i{width:8px;height:8px;border-radius:50%;background:var(--c)}.tf-gs button.on{background:#0B1E4A;color:#fff;border-color:#0B1E4A}
.tf-fr{display:flex;gap:10px;flex-wrap:wrap;align-items:center}.tf-fr select{max-width:240px}.tf-ck{display:flex;gap:6px;align-items:center;font-size:13.5px}.tf-bq{position:relative;flex:1;min-width:220px}.tf-bq svg{position:absolute;left:10px;top:11px;color:var(--mut)}.tf-bq .inp{padding-left:34px;width:100%}
.tf-kb{display:grid;grid-template-columns:repeat(5,minmax(200px,1fr));gap:10px;overflow-x:auto;padding-bottom:6px;margin-top:12px}
.tf-col{background:var(--soft,#F3F5FA);border-radius:12px;padding:8px;min-height:120px}.tf-ch{display:flex;justify-content:space-between;align-items:center;padding:4px 6px 8px;font-size:13px}.tf-ch span{background:var(--card,#fff);border-radius:99px;padding:1px 8px;font-size:12px;font-weight:700;color:var(--mut)}
.tf-cl{display:flex;flex-direction:column;gap:8px}.tf-vz{color:var(--mut);font-size:12.5px;text-align:center;margin:10px 0}
.tf-c{all:unset;box-sizing:border-box;cursor:pointer;display:flex;flex-direction:column;gap:5px;background:var(--card,#fff);border:1px solid var(--line);border-left:4px solid var(--c);border-radius:10px;padding:9px 10px}.tf-c:hover{box-shadow:0 4px 14px rgba(11,30,74,.10)}.tf-c:focus-visible{outline:2px solid var(--pri,#1F5FE8)}
.tf-c.atr{background:#FFF7F7;border-color:#F7C1C1;border-left-color:#C81E1E}.tf-c b{font-size:13.5px;line-height:1.3}.tf-c small{font-size:12px;color:var(--mut)}
.tf-c1,.tf-c2{display:flex;gap:6px;flex-wrap:wrap;align-items:center;font-size:11.5px;color:var(--mut)}.tf-c2 span{display:inline-flex;align-items:center;gap:3px}.tf-c2 .mut{opacity:.7}.tf-pz{display:inline-flex;align-items:center;gap:3px}.tf-pz.bad{color:#C81E1E;font-weight:700}
.tf-dh{display:flex;gap:10px;align-items:center;flex-wrap:wrap;border-radius:12px;padding:10px 12px;margin-bottom:12px;background:var(--soft,#F3F5FA)}.tf-dh span{font-size:12.5px;color:var(--mut)}.tf-dh.bad{background:#FDE8E8}.tf-dh.bad span{color:#9B1C1C}
.tf-tx{white-space:pre-wrap;margin:0;font:inherit;font-size:14px;line-height:1.5;background:none;padding:0;border:0;word-break:break-word}.tf-ps{margin:0;padding-left:20px;font-size:14px;line-height:1.6}.tf-pr{max-width:100%;max-height:320px;border:1px solid var(--line);border-radius:10px}
.tf-mu{display:grid;grid-template-columns:1fr 1fr;gap:10px}.tf-mu label{display:flex;flex-direction:column;gap:4px;font-size:13px;font-weight:600}.tf-mu .full{grid-column:1/-1}.tf-mu .inp{font-weight:400}
.tf-hs{list-style:none;margin:0;padding:0;display:grid;gap:6px;max-height:220px;overflow:auto}.tf-hs li{border-left:2px solid var(--line);padding:2px 0 2px 10px}.tf-hs small{display:block;color:var(--mut);font-size:11.5px}.tf-hs span{font-size:13.5px}
.tn-gr{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:6px}.tn-g{flex-direction:row!important;gap:10px!important;border:1px solid var(--line);border-left:4px solid var(--c);border-radius:10px;padding:9px 10px;cursor:pointer;font-weight:400!important}.tn-g input{margin-top:3px}.tn-g b{display:block;font-size:13.5px}.tn-g small{display:block;color:var(--mut);font-size:12px;line-height:1.4}.tn-g:has(input:checked){background:var(--soft,#F3F5FA);border-color:var(--c)}
.tf-fx{border:1px solid var(--line);border-radius:12px;padding:10px 12px;margin-top:10px;display:flex;flex-direction:column;gap:6px;align-items:flex-start}.tf-fx>b{font-size:12.5px;text-transform:uppercase;letter-spacing:.04em;color:var(--mut)}.tf-fx .btn{display:inline-flex;align-items:center;gap:5px}
@media(max-width:900px){.tf-kp{grid-template-columns:1fr 1fr}.tf-kb{grid-template-columns:repeat(5,minmax(230px,82vw))}.tn-gr{grid-template-columns:1fr}.tf-mu{grid-template-columns:1fr}}
html[data-theme=dark] .tf-c,html[data-theme=dark] .tf-kp>div{background:var(--card)}html[data-theme=dark] .tf-c.atr,html[data-theme=dark] .tf-kp .bad,html[data-theme=dark] .tf-dh.bad{background:#3A1616;border-color:#5B2323}html[data-theme=dark] .tf-gs button.on{background:#9DB8FF;color:#0B1E4A;border-color:#9DB8FF}
`;
  D.head.appendChild(st);
})();
