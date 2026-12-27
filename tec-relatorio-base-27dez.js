/* =====================================================================
   Relatório pós-incidente e Base técnica interna (27/12/2026, itens 19 e 20 da
   lista da Wevellen).
   - Pós-incidente: ficha curta com o que aconteceu, a causa, quem foi afetado,
     quanto tempo durou e como evitar. Começa de uma ocorrência da Página de status,
     de um alerta de erros, de um chamado técnico, de um incidente de várias empresas
     (se o banco tiver a coleção incidentes) ou em branco. Fica em tecRelatorios.
   - Base técnica: como resolver cada tipo de problema por dentro (regras do Firebase,
     servidores, cache, integrações). Separada das respostas aos clientes e só a
     equipe técnica vê (tecBase; o banco confere). Recusa gravar texto que pareça
     chave, senha ou segredo.
   Voltar: tirar a linha <script src="tec-relatorio-base-27dez.js"> do index.html.
   ===================================================================== */
(function () {
  'use strict';
  const T = window.NXTEC; if (!T || T.__relbase) return; T.__relbase = true;
  const { ok, E, SV, IC, agora, tsMs, fdh, fdc, dur, norm, ehTec, meuEmail, meuNome, log, copiar, tPorId, erroTxt, LIM, GRAV, PUB, publicacoes, pubLinha, repoNome } = T;
  const D = document;
  const nomeEmp = e => (tPorId(e) || {}).nome || e;
  const paraLocal = v => { const t = tsMs(v); if (!t) return ''; const d = new Date(t - new Date().getTimezoneOffset() * 6e4); return d.toISOString().slice(0, 16); };
  const deLocal = s => s ? new Date(s).toISOString() : '';
  /* texto que parece segredo: chaves de API, tokens, chaves privadas, senha escrita */
  const SEGREDO = /(AIza[0-9A-Za-z_\-]{20,}|sk-[A-Za-z0-9_\-]{16,}|sk-ant-|ghp_[A-Za-z0-9]{20,}|github_pat_|gsk_[A-Za-z0-9]{16,}|xox[abp]-|-----BEGIN [A-Z ]*PRIVATE KEY|"private_key"|\bsenha\s*[:=]\s*\S{4,}|\bpassword\s*[:=]\s*\S{4,}|\bapi[_ ]?key\s*[:=]\s*\S{8,}|\btoken\s*[:=]\s*[A-Za-z0-9._\-]{16,}|\b[A-Za-z0-9+/]{48,}={0,2}\b)/i;

  /* =================== relatório pós-incidente =================== */
  const R = T.REL = { l: [], lido: 0 };
  async function lerRel(forcar) {
    if (!forcar && R.lido && Date.now() - R.lido < 30e3) return R.l;
    try { const s = await FB.db.collection('tecRelatorios').orderBy('em', 'desc').limit(100).get(); R.l = s.docs.map(d => ({ id: d.id, ...d.data() })); R.erro = ''; } catch (e) { R.erro = erroTxt(e); }
    R.lido = Date.now(); return R.l;
  }
  async function fontes() {
    const out = [];
    try { const s = await FB.db.doc('plataforma/status').get(); ((s.exists && s.data().incidentes) || []).slice(-20).reverse().forEach(i => out.push({ tipo: 'status', id: i.id || i.em, rot: `Página de status: ${i.titulo || i.nome || (i.partes || []).join(', ') || 'ocorrência'} (${fdc(i.em)})`, pre: { titulo: i.titulo || i.nome || 'Ocorrência no sistema', inicio: i.em, fim: i.resolvidoEm || '', oque: i.texto || i.desc || '', afetadosTxt: (i.partes || []).join(', ') } })); } catch (e) { }
    try { const s = await FB.db.collection('incidentes').limit(30).get(); s.docs.forEach(d => { const x = d.data(); out.push({ tipo: 'incidente', id: d.id, rot: `Incidente de várias empresas: ${x.titulo || x.motivo || d.id}`, pre: { titulo: x.titulo || x.motivo || 'Incidente', inicio: x.abertoEm || x.criadoEm || x.em, fim: x.resolvidoEm || '', oque: x.descricao || x.resumo || '', empresas: x.empresas || x.tids || [] } }); }); } catch (e) { }
    ((T.ALERTA && T.ALERTA.todos) || []).filter(a => !a.teste).slice(0, 15).forEach(a => out.push({ tipo: 'alerta', id: a.id, rot: `Alerta de erros: ${a.n} em ${a.janelaMin || 10} min · ${a.tela || a.sistema || ''} (${fdc(a.detectadoEm)})`, pre: { titulo: `Pico de erros em ${a.tela || a.sistema || 'uma tela'}`, inicio: a.inicioEm, fim: a.resolvidoEm || '', oque: `${a.n} erros em ${a.janelaMin || 10} minutos.\nErro: ${a.msg || ''}`, empresas: a.empresas || [], pubId: a.pub && a.pub.id } }));
    ((T.FILA && T.FILA.l) || []).slice(0, 30).forEach(c => out.push({ tipo: 'tec', id: c.id, rot: `Chamado técnico: ${c.titulo} (${T.etapaRot(c.etapa)})`, pre: { titulo: c.titulo, inicio: c.criadoEm, fim: c.publicadoEm || c.confirmadoEm || '', oque: c.descricao || '', empresas: c.empresas && c.empresas.length ? c.empresas : [c.tid || c.empresa].filter(Boolean), gravidade: c.gravidade, pubId: c.pubId } }));
    return out;
  }
  async function relatorio(origem, existente) {
    let pre = {};
    if (origem && !existente) { const f = (await fontes()).find(x => x.tipo === origem.tipo && x.id === origem.id); if (f) pre = Object.assign({ origem: { tipo: f.tipo, id: f.id, rot: f.rot } }, f.pre); }
    if (existente) pre = existente;
    await publicacoes().catch(() => {});
    const emp = (pre.empresas || []).map(nomeEmp).join(', ');
    modal(existente ? 'Relatório pós-incidente' : 'Novo relatório pós-incidente', `${pre.origem ? `<div class="tec-al info">${SV(IC.link)}<span>A partir de: ${E(pre.origem.rot || pre.origem.tipo)}</span></div>` : ''}<div class="tec-fg">
      <label class="full">Título<input class="inp" id="tr-t" maxlength="160" value="${E(pre.titulo || '')}" placeholder="Ex.: Ponto fora do ar na manhã de 27/12"></label>
      <label>Começou<input class="inp" type="datetime-local" id="tr-i" value="${E(paraLocal(pre.inicio))}"></label>
      <label>Terminou<input class="inp" type="datetime-local" id="tr-f" value="${E(paraLocal(pre.fim))}"></label>
      <label>Gravidade<select class="inp" id="tr-g">${Object.entries(GRAV).map(([k, v]) => `<option value="${k}" ${(pre.gravidade || 'quebrada') === k ? 'selected' : ''}>${E(v.rot)}</option>`).join('')}</select></label>
      <label>Duração<input class="inp" id="tr-d" readonly value=""></label>
      <label class="full">O que aconteceu<textarea class="inp" id="tr-o" rows="3" maxlength="2000">${E(pre.oque || '')}</textarea></label>
      <label class="full">Causa<textarea class="inp" id="tr-c" rows="2" maxlength="1500">${E(pre.causa || '')}</textarea></label>
      <label class="full">Quem foi afetado<textarea class="inp" id="tr-a" rows="2" maxlength="1500" placeholder="Empresas, quantas pessoas, quais telas">${E(pre.afetadosTxt || emp)}</textarea></label>
      <label class="full">Como evitar<textarea class="inp" id="tr-e" rows="2" maxlength="1500">${E(pre.evitar || '')}</textarea></label>
      <label class="full">Ações combinadas (uma por linha)<textarea class="inp" id="tr-ac" rows="2" maxlength="1500">${E((pre.acoes || []).join('\n'))}</textarea></label>
      <label class="full">Publicação ligada<select class="inp" id="tr-p"><option value="">Nenhuma</option>${PUB.lista.slice(0, 60).map(p => `<option value="${E(p.id)}" ${pre.pubId === p.id ? 'selected' : ''}>${E(pubLinha(p).slice(0, 120))}</option>`).join('')}</select></label></div>`,
      { size: 'lg', foot: `<button class="btn sec" data-close>Fechar</button>${existente ? `<button class="btn sec" id="tr-pr">${SV(IC.imprimir)}Imprimir</button>` : ''}${ehTec() ? `<button class="btn" id="tr-ok">Salvar</button>` : ''}`, onMount: m => { m.classList.add('tec-md');
        const calc = () => { const i = Date.parse(m.querySelector('#tr-i').value), f = Date.parse(m.querySelector('#tr-f').value); m.querySelector('#tr-d').value = i && f && f >= i ? dur(f - i) : ''; };
        m.querySelector('#tr-i').oninput = calc; m.querySelector('#tr-f').oninput = calc; calc();
        if (!ehTec()) m.querySelectorAll('input,textarea,select').forEach(x => { x.disabled = true; });
        const pr = m.querySelector('#tr-pr'); if (pr) pr.onclick = () => imprimir(existente);
        const sv = m.querySelector('#tr-ok'); if (sv) sv.onclick = async () => {
          const v = id => m.querySelector(id).value.trim(), t = v('#tr-t'); if (t.length < 5) return toast('Dê um título ao relatório.', true);
          const txt = [v('#tr-o'), v('#tr-c'), v('#tr-a'), v('#tr-e'), v('#tr-ac')].join('\n'); if (SEGREDO.test(txt)) return toast('Parece que há uma chave, senha ou token no texto. Tire antes de salvar.', true);
          const ini = deLocal(v('#tr-i')), fim = deLocal(v('#tr-f'));
          const d = { titulo: LIM(t, 160), inicio: ini, fim, duracaoMin: ini && fim ? Math.max(0, Math.round((Date.parse(fim) - Date.parse(ini)) / 6e4)) : null, gravidade: v('#tr-g'), oque: LIM(v('#tr-o'), 2000), causa: LIM(v('#tr-c'), 1500), afetadosTxt: LIM(v('#tr-a'), 1500), evitar: LIM(v('#tr-e'), 1500),
            acoes: v('#tr-ac').split('\n').map(x => LIM(x.trim(), 300)).filter(Boolean).slice(0, 20), pubId: v('#tr-p'), empresas: (pre.empresas || []).slice(0, 40), origem: pre.origem || null, atualizadoEm: agora(), atualizadoPor: meuEmail() };
          try { if (existente) await FB.db.doc('tecRelatorios/' + existente.id).update(d); else await FB.db.collection('tecRelatorios').add(Object.assign(d, { em: agora(), por: meuEmail(), porNome: LIM(meuNome(), 120) }));
            log('tec-relatorio', d.titulo); closeModal(true); toast('Relatório salvo.'); R.lido = 0; if (A.view === 'tecinc') go('tecinc', true);
          } catch (e) { toast(erroTxt(e), true); }
        }; } });
  }
  function imprimir(r) {
    const p = PUB.lista.find(x => x.id === r.pubId), w = window.open('', '_blank'); if (!w) return toast('O navegador bloqueou a janela de impressão.', true);
    const sec = (t, x) => x ? `<h3>${E(t)}</h3><p>${E(x).replace(/\n/g, '<br>')}</p>` : '';
    w.document.write(`<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>${E(r.titulo)}</title><style>body{font:14px/1.55 system-ui,sans-serif;color:#0E1A4A;max-width:760px;margin:30px auto;padding:0 20px}h1{font-size:20px;margin:0 0 4px}h3{font-size:13px;text-transform:uppercase;letter-spacing:.04em;color:#475467;margin:18px 0 4px}.m{color:#475467;font-size:13px}table{border-collapse:collapse;margin-top:10px}td{padding:3px 14px 3px 0;font-size:13px}</style></head><body>
      <div class="m">NEXUM · Relatório pós-incidente</div><h1>${E(r.titulo)}</h1>
      <table><tr><td>Começou</td><td><b>${E(fdh(r.inicio))}</b></td></tr><tr><td>Terminou</td><td><b>${E(fdh(r.fim))}</b></td></tr><tr><td>Duração</td><td><b>${r.duracaoMin != null ? E(dur(r.duracaoMin * 6e4)) : '—'}</b></td></tr><tr><td>Gravidade</td><td><b>${E((GRAV[r.gravidade] || {}).rot || '')}</b></td></tr>${p ? `<tr><td>Publicação ligada</td><td><b>${E(pubLinha(p))}</b></td></tr>` : ''}</table>
      ${sec('O que aconteceu', r.oque)}${sec('Causa', r.causa)}${sec('Quem foi afetado', r.afetadosTxt)}${sec('Como evitar', r.evitar)}${r.acoes && r.acoes.length ? `<h3>Ações combinadas</h3><ul>${r.acoes.map(a => `<li>${E(a)}</li>`).join('')}</ul>` : ''}
      <p class="m" style="margin-top:24px">Feito por ${E(r.porNome || r.por || '')} em ${E(fdh(r.em))}.</p><script>setTimeout(()=>print(),300)<\/script></body></html>`);
    w.document.close();
  }
  async function vRel(el) {
    el.innerHTML = `<div class="tec-v"><section class="panel tec-hero"><div style="display:flex;gap:14px;align-items:flex-start"><span class="tec-hi">${SV(IC.inc, 24)}</span><div><h2>Relatórios pós-incidente</h2><p>Depois de resolver um problema grande, uma ficha curta: o que aconteceu, a causa, quem foi afetado, quanto tempo durou e como evitar. Vira o histórico da equipe.</p></div></div><div class="tec-ac">${ehTec() ? `<button class="btn" id="tr-nv">${SV(IC.mais)}Novo relatório</button>` : ''}</div></section><section class="panel"><p class="hint">Carregando…</p></section></div>`;
    const nv = el.querySelector('#tr-nv'); if (nv) nv.onclick = escolherFonte;
    await lerRel(true); if (A.view !== 'tecinc') return;
    const sec = el.querySelector('.tec-v > section.panel:last-child');
    sec.innerHTML = `${R.erro ? `<div class="tec-al bad">${SV(IC.alerta)}<span>${E(R.erro)}</span></div>` : ''}${R.l.length ? `<ul class="trl">${R.l.map((r, i) => `<li><button type="button" data-tr="${i}"><span class="tec-chip" style="background:${(GRAV[r.gravidade] || GRAV.quebrada).bg};color:${(GRAV[r.gravidade] || GRAV.quebrada).cor}">${E((GRAV[r.gravidade] || GRAV.quebrada).rot)}</span><b>${E(r.titulo)}</b><small>${E(fdh(r.inicio))}${r.duracaoMin != null ? ' · durou ' + E(dur(r.duracaoMin * 6e4)) : ''} · ${E(r.porNome || r.por || '')}</small>${r.causa ? `<span class="trl-c">Causa: ${E(String(r.causa).slice(0, 160))}</span>` : ''}</button></li>`).join('')}</ul>` : '<p class="hint">Nenhum relatório ainda.</p>'}`;
    sec.querySelectorAll('[data-tr]').forEach(b => b.onclick = () => relatorio(null, R.l[+b.dataset.tr]));
  }
  async function escolherFonte() {
    const fs = await fontes();
    modal('Novo relatório pós-incidente', `<p class="hint" style="margin-top:0">Escolha de onde começar. Os campos chegam preenchidos com o que já se sabe.</p><ul class="trf"><li><button type="button" data-fo="-1"><b>Em branco</b><small>Preencher tudo à mão</small></button></li>${fs.map((f, i) => `<li><button type="button" data-fo="${i}"><b>${E(f.rot)}</b></button></li>`).join('')}</ul>`,
      { size: 'lg', foot: '<button class="btn sec" data-close>Cancelar</button>', onMount: m => { m.classList.add('tec-md'); m.querySelectorAll('[data-fo]').forEach(b => b.onclick = () => { const i = +b.dataset.fo; closeModal(true); relatorio(i < 0 ? null : { tipo: fs[i].tipo, id: fs[i].id }); }); } });
  }
  T.relatorio = o => relatorio(o);

  /* =================== base técnica interna =================== */
  const CATS = [['regras', 'Regras do Firebase'], ['servidor', 'Servidores'], ['cache', 'Cache e atualização'], ['integ', 'Integrações'], ['ponto', 'Ponto e rosto'], ['dados', 'Dados e banco'], ['publicar', 'Publicar e voltar'], ['outros', 'Outros']];
  const catRot = k => (CATS.find(c => c[0] === k) || [k, k])[1];
  const B = T.BASE = { l: [], cat: '', q: '', lido: 0 };
  const MODELO = [
    { cat: 'cache', titulo: 'Cliente continua vendo a versão antiga depois de uma publicação', sintoma: 'O cliente não vê a mudança que já está no GitHub, ou vê um erro que já foi corrigido.', causa: 'O aparelho guarda o sistema no cache (service worker) e só troca na próxima abertura.', passos: ['Pedir ao cliente para atualizar a página com Ctrl+Shift+R, ou fechar e abrir o app do celular.', 'Se continuar, Central de solução > Pedir reset do sistema (RH ou Portal). Nenhum dado é apagado.', 'Conferir em Publicações se a mudança subiu mesmo e há quanto tempo (o GitHub Pages leva 1 a 2 minutos).'], obs: 'Erro de versão antiga costuma sumir sozinho no dia seguinte.' },
    { cat: 'regras', titulo: 'Tela diz que o banco recusou ou que faltam as regras novas', sintoma: 'Mensagem de permissão negada (permission-denied) ao salvar ou abrir uma tela nova.', causa: 'A função nova precisa de um bloco nas regras do Firestore que ainda não foi colado.', passos: ['Ver qual pacote COLAR-TUDO é o mais novo e se o item 2 (regras do NEXUM RH) já foi colado.', 'Firebase > Firestore > Regras: colar o arquivo inteiro do item 2 e tocar em Publicar.', 'Esperar 1 minuto e testar de novo.'], obs: 'Não use o botão Consertar do Painel do Dono > Firebase: ele cola regras antigas de outubro. As regras têm limite de 1000 expressões; quem mexer põe col == "x" antes das funções de perfil.' },
    { cat: 'servidor', titulo: 'Função que depende do servidor não responde', sintoma: 'Botão fica carregando, ou a tela avisa que falta o servidor (e-mail, IA, proposta, assinatura).', causa: 'O código do servidor (worker no Cloudflare) é mais antigo que a tela, ou falta um segredo configurado.', passos: ['Abrir o endereço /saude do servidor e ver se a função nova aparece com a versão esperada.', 'Se não aparecer, colar o item 1 do pacote COLAR-TUDO mais novo no Cloudflare (Workers > editar código > Deploy).', 'Se aparecer mas falhar, conferir os segredos em Settings > Variables do worker (nomes, nunca os valores aqui).'], obs: 'Chaves e senhas ficam só nos segredos do Cloudflare, nunca no código nem nesta base.' },
    { cat: 'publicar', titulo: 'Voltar uma mudança que deu problema', sintoma: 'Um erro ou chamado começou logo depois de uma publicação.', causa: 'A mudança nova quebrou algo que funcionava.', passos: ['Suporte técnico > Publicações: abrir a publicação marcada e ver "Como voltar".', 'Quase toda tela nova é ligada por uma linha <script> no HTML: apagar a linha no GitHub volta a tela antiga em 1 a 2 minutos.', 'Para voltar a publicação inteira, copiar o pedido pronto e mandar no Claude Duet.'], obs: 'Servidor e regras não voltam pelo GitHub: colar de novo o pacote anterior.' },
    { cat: 'ponto', titulo: 'Câmera ou reconhecimento do rosto dá erro no celular', sintoma: 'Mensagem sobre o motor do rosto, câmera preta ou "Tentar de novo" que não passa.', causa: 'Navegador sem aceleração gráfica (WebGL), câmera em uso por outro app ou permissão negada.', passos: ['Pedir para fechar outros apps que usam a câmera e liberar a câmera para o site.', 'Tocar em Tentar de novo: o sistema troca de motor sozinho (WebGL, depois WASM, depois CPU).', 'Se não passar, testar em outro navegador (Chrome atualizado).'], obs: 'A biometria do Portal é a parte mais sensível: nenhuma mudança nela sem teste completo.' },
    { cat: 'dados', titulo: 'Erros de tela: de onde vêm e quando marcar como resolvido', sintoma: 'A lista de erros de tela cresce ou chega um alerta de pico.', causa: 'Cada tela dos clientes manda os erros de código para o conector, que soma por dia em errosTela.', passos: ['Ver em Alertas de erros se é pico (muitos em poucos minutos) e se começou depois de uma publicação.', 'Abrir chamado técnico pelo alerta, com a gravidade certa.', 'Marcar como resolvido só depois de conferir com o cliente (Central de solução > Erros de tela).'], obs: 'O alerta só toca enquanto alguém da equipe técnica está com o Painel aberto.' },
    { cat: 'integ', titulo: 'Cobrança saiu com valor diferente do plano', sintoma: 'O cliente recebe Pix ou boleto com valor antigo.', causa: 'O conector de cobrança usa os preços salvos na plataforma, que podem estar desatualizados.', passos: ['Painel do Dono > Asaas · cobranças: conferir o aviso de preços diferentes.', 'A proprietária toca em "Cobrar os preços dos planos".', 'Cancelar a cobrança errada é com a proprietária, no Asaas.'], obs: '' },
    { cat: 'integ', titulo: 'E-mail automático não chega', sintoma: 'Convite, troca de senha pelo sistema ou aviso por e-mail não chega ao cliente.', causa: 'O servidor precisa dos segredos do serviço de e-mail (BREVO_API_KEY e BREVO_REMETENTE) configurados.', passos: ['Conferir no /saude do servidor se o e-mail aparece ligado.', 'Se não, a proprietária coloca os dois segredos no worker (Settings > Variables).', 'Enquanto isso, o link de troca de senha da Central de solução usa o e-mail do próprio Firebase e funciona.'], obs: '' }
  ];
  async function lerBase(forcar) {
    if (!forcar && B.lido && Date.now() - B.lido < 30e3) return;
    try { const s = await FB.db.collection('tecBase').get(); B.l = s.docs.map(d => ({ id: d.id, ...d.data() })).filter(x => x.titulo).sort((a, b) => String(a.titulo).localeCompare(String(b.titulo))); B.erro = ''; } catch (e) { B.erro = erroTxt(e); }
    B.lido = Date.now();
  }
  async function vBase(el) {
    el.innerHTML = `<div class="tec-v"><section class="panel tec-hero"><div style="display:flex;gap:14px;align-items:flex-start"><span class="tec-hi">${SV(IC.base, 24)}</span><div><h2>Base técnica</h2><p>Como resolver cada tipo de problema por dentro: regras do Firebase, servidores, cache e integrações. Só a equipe técnica vê. Nada de chaves, senhas ou segredos aqui: o sistema recusa.</p></div></div><div class="tec-ac"><button class="btn" id="tb-nv">${SV(IC.mais)}Novo artigo</button></div></section><section class="panel"><p class="hint">Carregando…</p></section></div>`;
    el.querySelector('#tb-nv').onclick = () => editar({});
    await lerBase(true); if (A.view !== 'tecbase') return;
    const q = norm(B.q), l = B.l.filter(x => (!B.cat || x.cat === B.cat) && (!q || norm([x.titulo, x.sintoma, x.causa, (x.passos || []).join(' '), x.obs, x.tags].join(' ')).includes(q)));
    const sec = el.querySelector('.tec-v > section.panel:last-child');
    sec.innerHTML = `${B.erro ? `<div class="tec-al bad">${SV(IC.alerta)}<span>${E(B.erro)}</span></div>` : ''}
      <div class="tp-fl"><div class="tf-gs"><button data-c="" class="${B.cat ? '' : 'on'}">Todas</button>${CATS.map(([k, r]) => `<button data-c="${k}" class="${B.cat === k ? 'on' : ''}">${E(r)} <span>${B.l.filter(x => x.cat === k).length || ''}</span></button>`).join('')}</div><span class="tf-bq">${SV(IC.busca, 16)}<input class="inp" id="tb-q" placeholder="Procurar sintoma, tela, mensagem de erro…" value="${E(B.q)}"></span></div>
      ${!B.l.length && !B.erro ? `<div class="tec-vz">${SV(IC.base, 28)}<b>A base ainda está vazia</b><p class="hint">Comece com ${MODELO.length} artigos prontos sobre os problemas mais comuns e ajuste com o tempo.</p><button class="btn" id="tb-md">Começar com o modelo</button></div>` : l.length ? `<div class="tbg">${l.map(x => `<button type="button" class="tbc" data-tb="${E(x.id)}"><span class="tec-chip info">${E(catRot(x.cat))}</span><b>${E(x.titulo)}</b><small>${E(String(x.sintoma || '').slice(0, 140))}</small></button>`).join('')}</div>` : '<p class="hint">Nada encontrado.</p>'}`;
    sec.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { B.cat = b.dataset.c; vBase(el); });
    const qi = sec.querySelector('#tb-q'); let tq; qi.oninput = () => { clearTimeout(tq); tq = setTimeout(() => { B.q = qi.value; vBase(el).then(() => { const n = D.getElementById('tb-q'); if (n) { n.focus(); n.setSelectionRange(n.value.length, n.value.length); } }); }, 300); };
    const md = sec.querySelector('#tb-md'); if (md) md.onclick = async () => { md.disabled = true; try { for (const a of MODELO) await FB.db.collection('tecBase').add(Object.assign({}, a, { tags: '', em: agora(), por: meuEmail(), porNome: LIM(meuNome(), 120), modelo: true })); log('tec-base', 'Base técnica começada com o modelo'); toast('Pronto. Ajuste os artigos ao jeito da equipe.'); vBase(el); } catch (e) { md.disabled = false; toast(erroTxt(e), true); } };
    sec.querySelectorAll('[data-tb]').forEach(b => b.onclick = () => ver(B.l.find(x => x.id === b.dataset.tb)));
  }
  function textoArt(x) { return [x.titulo, '', x.sintoma && 'Quando acontece: ' + x.sintoma, x.causa && 'Causa: ' + x.causa, x.passos && x.passos.length && 'Como resolver:\n' + x.passos.map((p, i) => `${i + 1}. ${p}`).join('\n'), x.obs && 'Atenção: ' + x.obs].filter(Boolean).join('\n'); }
  function ver(x) {
    if (!x) return;
    modal(x.titulo, `<span class="tec-chip info">${E(catRot(x.cat))}</span>${x.sintoma ? `<div class="tec-h4">Quando acontece</div><pre class="tf-tx">${E(x.sintoma)}</pre>` : ''}${x.causa ? `<div class="tec-h4">Causa</div><pre class="tf-tx">${E(x.causa)}</pre>` : ''}${x.passos && x.passos.length ? `<div class="tec-h4">Como resolver</div><ol class="tf-ps">${x.passos.map(p => `<li><pre class="tf-tx">${E(p)}</pre></li>`).join('')}</ol>` : ''}${x.obs ? `<div class="tec-h4">Atenção</div><div class="tec-al">${SV(IC.alerta)}<pre class="tf-tx">${E(x.obs)}</pre></div>` : ''}<p class="hint">${E(x.atualizadoPorNome || x.porNome || x.por || '')} · ${E(fdh(x.atualizadoEm || x.em))}</p>`,
      { size: 'lg', foot: `<button class="btn sec" data-close>Fechar</button><button class="btn sec" id="tb-del">Apagar</button><button class="btn sec" id="tb-cp">${SV(IC.copiar)}Copiar</button><button class="btn" id="tb-ed">${SV(IC.lapis)}Editar</button>`, onMount: m => { m.classList.add('tec-md');
        m.querySelector('#tb-cp').onclick = () => copiar(textoArt(x), 'Artigo copiado.');
        m.querySelector('#tb-ed').onclick = () => editar(x);
        m.querySelector('#tb-del').onclick = async () => { if (!(await nxConfirm('O artigo some da base técnica para toda a equipe.', { titulo: 'Apagar este artigo?', sim: 'Apagar', nao: 'Manter' }))) return; try { await FB.db.doc('tecBase/' + x.id).delete(); log('tec-base-apagar', x.titulo); toast('Artigo apagado.'); closeModal(true); go('tecbase', true); } catch (e) { toast(erroTxt(e), true); } };
      } });
  }
  function editar(x) {
    modal(x.id ? 'Editar artigo' : 'Novo artigo da base técnica', `<div class="tec-al info">${SV(IC.escudo)}<span>Não escreva chaves, senhas, tokens nem dados de clientes. Diga onde fica (ex.: "segredo BREVO_API_KEY no worker"), nunca o valor.</span></div><div class="tec-fg">
      <label class="full">Título<input class="inp" id="tb-t" maxlength="160" value="${E(x.titulo || '')}"></label>
      <label>Assunto<select class="inp" id="tb-c">${CATS.map(([k, r]) => `<option value="${k}" ${x.cat === k ? 'selected' : ''}>${E(r)}</option>`).join('')}</select></label>
      <label>Palavras para achar<input class="inp" id="tb-tg" maxlength="200" value="${E(x.tags || '')}" placeholder="ex.: permission-denied, ponto, cache"></label>
      <label class="full">Quando acontece (sintoma)<textarea class="inp" id="tb-s" rows="2" maxlength="800">${E(x.sintoma || '')}</textarea></label>
      <label class="full">Causa<textarea class="inp" id="tb-ca" rows="2" maxlength="800">${E(x.causa || '')}</textarea></label>
      <label class="full">Como resolver (um passo por linha)<textarea class="inp" id="tb-p" rows="5" maxlength="3000">${E((x.passos || []).join('\n'))}</textarea></label>
      <label class="full">Atenção<textarea class="inp" id="tb-o" rows="2" maxlength="800">${E(x.obs || '')}</textarea></label></div>`,
      { size: 'lg', foot: `<button class="btn sec" data-close>Cancelar</button><button class="btn" id="tb-ok">Salvar</button>`, onMount: m => { m.classList.add('tec-md'); m.querySelector('#tb-ok').onclick = async () => {
        const v = id => m.querySelector(id).value.trim(), t = v('#tb-t'); if (t.length < 5) return toast('Dê um título ao artigo.', true);
        const d = { titulo: LIM(t, 160), cat: v('#tb-c'), tags: LIM(v('#tb-tg'), 200), sintoma: LIM(v('#tb-s'), 800), causa: LIM(v('#tb-ca'), 800), passos: v('#tb-p').split('\n').map(s => LIM(s.trim(), 400)).filter(Boolean).slice(0, 30), obs: LIM(v('#tb-o'), 800), atualizadoEm: agora(), atualizadoPor: meuEmail(), atualizadoPorNome: LIM(meuNome(), 120) };
        if (SEGREDO.test([d.titulo, d.tags, d.sintoma, d.causa, d.passos.join(' '), d.obs].join('\n'))) return toast('Parece que há uma chave, senha ou token no texto. Escreva só onde fica, sem o valor.', true);
        try { if (x.id) await FB.db.doc('tecBase/' + x.id).update(d); else await FB.db.collection('tecBase').add(Object.assign(d, { em: agora(), por: meuEmail(), porNome: d.atualizadoPorNome }));
          log('tec-base', d.titulo); closeModal(true); toast('Artigo salvo.'); go('tecbase', true);
        } catch (e) { toast(erroTxt(e), true); }
      }; } });
  }
  T.SEGREDO = SEGREDO;

  T.view('tecinc', 'Pós-incidente', IC.inc, el => vRel(el));
  T.view('tecbase', 'Base técnica', IC.base, el => vBase(el), { soTec: true });

  const st = D.createElement('style'); st.id = 'tec-relbase-27dez-css';
  st.textContent = `
.trl,.trf{list-style:none;margin:0;padding:0;display:grid;gap:8px}.trl button,.trf button{all:unset;box-sizing:border-box;cursor:pointer;width:100%;display:flex;flex-direction:column;gap:4px;align-items:flex-start;border:1px solid var(--line);border-radius:12px;padding:10px 12px;background:var(--card,#fff)}.trl button:hover,.trf button:hover,.tbc:hover{border-color:var(--pri,#1F5FE8)}.trl b,.trf b{font-size:14px}.trl small,.trf small{color:var(--mut);font-size:12.5px}.trl-c{font-size:13px;color:var(--mut)}
.tbg{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:10px;margin-top:10px}.tbc{all:unset;box-sizing:border-box;cursor:pointer;display:flex;flex-direction:column;gap:6px;align-items:flex-start;border:1px solid var(--line);border-radius:12px;padding:12px 14px;background:var(--card,#fff)}.tbc b{font-size:14px;line-height:1.3}.tbc small{color:var(--mut);font-size:12.5px;line-height:1.4}
.tf-gs button span{font-weight:500;opacity:.75}
html[data-theme=dark] .trl button,html[data-theme=dark] .trf button,html[data-theme=dark] .tbc{background:var(--card)}
`;
  D.head.appendChild(st);
})();
