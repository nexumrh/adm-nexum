/* =====================================================================
   CRM > Conversas, visual de 21/12/2026 (pedido da Wevellen):
   - lista mais limpa: filtros num botão só, contagem nas abas, cada conversa
     com o prazo, o risco e a fila (o resto fica no "+N");
   - Respostas rápidas: / no campo de mensagem ou o botão Respostas abre a lista
     com busca, categorias, variáveis ({nome}, {empresa}, {protocolo},
     {vencimento}...) e criar ou editar sem sair da conversa;
   - Modelos de imagem: imagens salvas (e modelos prontos) para mandar com um clique;
   - Enviar documento: contrato, termos de uso, privacidade, nota fiscal e
     comprovante de pagamento das mensalidades (NEXUM PAY) da empresa da conversa,
     com registro na ficha.
   Só acrescenta: os dados e as funções que já existiam continuam iguais.
   Para voltar como era: tirar a linha <script src="crm-conversas-21dez.js"> do crm.html
   (ou abrir crm.html?visual=antigo, que volta ao CRM de antes do redesenho de 20/12).
   ===================================================================== */
(function () {
  'use strict';
  if (/[?&]visual=antigo\b/.test(location.search)) return;
  if (typeof desenharLista !== 'function' || typeof C === 'undefined' || typeof desenharComposer !== 'function') return;
  const D = document, W = window, H = D.documentElement;
  H.classList.add('cv2');
  const fx = (fn, ...a) => { try { return fn(...a); } catch (e) { self.__eng && __eng(e); } };

  /* ---------- ícones (sem emoji) ---------- */
  const IC = {
    raio: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
    img: '<rect x="3" y="4" width="18" height="16" rx="2.5"/><circle cx="8.5" cy="9.5" r="1.8"/><path d="m21 16-5.2-5.2a1.5 1.5 0 0 0-2.1 0L5 19.5"/>',
    doc: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M8 13h8M8 17h5"/>',
    busca: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    mais: '<path d="M12 5v14M5 12h14"/>',
    lapis: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>',
    lixo: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
    voltar: '<path d="M15 18 9 12l6-6"/>',
    x: '<path d="M18 6 6 18M6 6l12 12"/>',
    filtro: '<path d="M3 5h18l-7 8.5V20l-4-2v-4.5z"/>',
    maisv: '<circle cx="12" cy="5" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="12" cy="19" r="1.6"/>',
    enviar: '<path d="M22 2 11 13M22 2l-7 20-4-9-9-4z"/>',
    link: '<path d="M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1"/><path d="M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1"/>',
    pdf: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M8 15h1.5a1.5 1.5 0 0 0 0-3H8v5M13 12v5h1a2.5 2.5 0 0 0 0-5zM18 12h-2v5M16 14.5h1.5"/>',
    recibo: '<path d="M6 2h12v20l-3-2-3 2-3-2-3 2z"/><path d="M9 7h6M9 11h6M9 15h4"/>',
    nota: '<path d="M4 4h16v16H4z"/><path d="M8 9h8M8 13h8M8 17h5"/>',
    escudo: '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/><path d="m9 12 2 2 4-4"/>',
    contrato: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M8 17c1.5-2 2.5-2 3.5 0s2 2 3.5-1"/>',
    predio: '<path d="M4 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16M16 9h2a2 2 0 0 1 2 2v10M3 21h18M8 7h4M8 11h4M8 15h4"/>',
    enviado: '<path d="M20 6 9 17l-5-5"/>',
    upload: '<path d="M12 16V4M7 9l5-5 5 5M5 20h14"/>',
    alerta: '<path d="M12 3 2 21h20z"/><path d="M12 10v5M12 18h.01"/>',
    estrela: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
  };
  const Ic = (n, c = '') => `<svg class="i ${c}" viewBox="0 0 24 24" aria-hidden="true">${IC[n] || ''}</svg>`;
  const LS = { get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { self.__eng && __eng(e); } } };
  const agoraIso = () => new Date().toISOString();
  const dataBr = s => s ? String(s).slice(0, 10).split('-').reverse().join('/') : '';
  const brlV = v => (Number(v) || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];

  /* ---------- sem emoji nas mensagens prontas ---------- */
  const EMO = /[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{FE0F}\u{200D}\u{20E3}]/gu;
  const semEmoji = s => String(s == null ? '' : s).replace(EMO, '').replace(/[ \t]{2,}/g, ' ').replace(/[ \t]+\n/g, '\n').replace(/\n[ \t]+/g, '\n').trim();
  fx(() => RESPOSTAS.forEach(([, l]) => l.forEach(x => { x[1] = semEmoji(x[1]); })));

  /* ---------- variáveis das respostas ---------- */
  const VARS = [['nome', 'Nome do cliente'], ['empresa', 'Empresa'], ['protocolo', 'Protocolo'], ['vencimento', 'Vencimento'], ['plano', 'Plano'], ['codigo', 'Código da empresa'], ['atendente', 'Seu nome']];
  const protoDe = i => !i ? '' : i.canal === 'sistema' ? String(i.id) : String((i.raw && (i.raw.protocolo || i.raw.protocoloCrm)) || '');
  if (typeof preencher === 'function') {
    const _pre = preencher;
    preencher = function (x, i) {
      if (!i) return semEmoji(x);
      let t = _pre.call(this, x, i); const tn = fx(tenantDe, i);
      t = String(t).replace(/\{protocolo\}/g, protoDe(i)).replace(/\{codigo\}/g, tn ? tn.id : '').replace(/\{cnpj\}/g, tn && tn.cnpj ? tn.cnpj : '');
      return semEmoji(t);
    };
  }
  /* respostas da equipe com categoria; a da equipe com o mesmo atalho de uma pronta passa por cima dela */
  if (typeof listaAtalhos === 'function') {
    listaAtalhos = function (i) {
      const m = new Map(), add = (a, titulo, texto, grupo, eq, k) => { const s = slug(a || titulo); if (s && texto && !m.has(s)) m.set(s, { a: s, titulo: titulo || s, texto: semEmoji(texto), grupo, eq, k }); };
      (C.atalhos || []).forEach((x, k) => add(x.atalho, x.titulo, x.texto, x.cat || 'Da equipe', true, k));
      RESPOSTAS.forEach(([g, l]) => l.forEach(([t, x]) => add(t, t, x, g, false)));
      (C.minhas || []).forEach(r => add(r.titulo, r.titulo, r.texto, 'Minhas respostas', false));
      if (i && i.fila && C.filaMsgs[i.fila]) (C.filaMsgs[i.fila].msgs || []).forEach(x => add(x.t, x.t, x.txt, 'Fila ' + FILAS[i.fila].nome, false));
      return [...m.values()];
    };
  }
  const usos = () => LS.get('crmnx:rpuso', {});
  const contaUso = a => { const u = usos(); u[a] = (u[a] || 0) + 1; LS.set('crmnx:rpuso', u); };

  /* ---------- painel que abre em cima do campo de mensagem ---------- */
  let PN = null;
  function fecharPainel() { if (PN) { PN.remove(); PN = null; } $$('.cp-t .cv-b').forEach(b => b.classList.remove('on')); }
  function painel(id, html, btnId) {
    fecharPainel(); const cp = $('#cp'); if (!cp) return null;
    const d = D.createElement('div'); d.className = 'cv-pn'; d.id = id; d.setAttribute('role', 'dialog'); d.innerHTML = html; cp.appendChild(d); PN = d;
    const b = btnId && $('#' + btnId); if (b) b.classList.add('on');
    return d;
  }
  D.addEventListener('mousedown', e => { if (!PN || !PN.isConnected) { PN = null; return; } if (PN.contains(e.target) || e.target.closest('.cv-b') || e.target.closest('.md,.ov,#mr,.nxc-ov,.nx-ov')) return; fecharPainel(); }, true);
  D.addEventListener('keydown', e => { if (e.key === 'Escape' && PN && PN.isConnected && !$('#mr .ov')) { e.stopPropagation(); fecharPainel(); const t = $('#cp-t'); if (t) t.focus(); } }, true);
  function inserir(txt) {
    const t = $('#cp-t'); if (!t) return; const a = t.selectionStart ?? t.value.length, b = t.selectionEnd ?? t.value.length;
    const antes = t.value.slice(0, a).replace(/(^|\s)\/[\wÀ-ÿ-]{0,24}$/, '$1'), depois = t.value.slice(b);
    const sep = antes && !/\s$/.test(antes) ? '\n' : '';
    t.value = antes + sep + txt + depois; const p = (antes + sep + txt).length; t.focus(); t.setSelectionRange(p, p); t.dispatchEvent(new Event('input'));
  }

  /* =================== RESPOSTAS RÁPIDAS =================== */
  const RP = { cat: 'Todas', q: '', sel: 0 };
  function abrirRespostas(edicao) {
    const i = atual(); if (!i) return;
    const d = painel('cv-rp', '<div class="cv-pn-b" id="cv-rp-b"></div>', 'cv-brp'); if (!d) return;
    if (edicao) return formResposta(edicao); listaRespostas();
  }
  function listaRespostas() {
    const box = $('#cv-rp-b'), i = atual(); if (!box || !i) return;
    const todas = listaAtalhos(i), u = usos(), cats = ['Todas', 'Mais usadas', ...[...new Set(todas.map(x => x.grupo))]];
    if (!cats.includes(RP.cat)) RP.cat = 'Todas';
    box.innerHTML = `<div class="cv-pn-h"><b>${Ic('raio')}Respostas rápidas</b><span class="sp"></span><button class="cv-x" data-cvx aria-label="Fechar">${Ic('x')}</button></div>
      <div class="cv-lin"><div class="cv-busca">${Ic('busca')}<input id="cv-rp-q" placeholder="Buscar por atalho, título ou texto" value="${esc(RP.q)}" autocomplete="off" aria-label="Buscar resposta"></div><button class="btn sm" id="cv-rp-n">${Ic('mais')}Nova resposta</button></div>
      <div class="cv-cats" role="tablist">${cats.map(c => `<button role="tab" data-cat="${esc(c)}" class="${RP.cat === c ? 'on' : ''}">${esc(c)}</button>`).join('')}</div>
      <div class="cv-rl" id="cv-rl" role="listbox" aria-label="Respostas"></div>
      <div class="cv-pn-f">Dica: no campo de mensagem, digite <kbd>/</kbd> e o começo do atalho. As variáveis viram os dados do cliente.</div>`;
    const q = $('#cv-rp-q', box), pintar = () => {
      const s = slug(RP.q), t = RP.q.trim().toLowerCase();
      let l = todas.filter(x => RP.cat === 'Todas' || RP.cat === 'Mais usadas' ? true : x.grupo === RP.cat);
      if (t) l = l.filter(x => x.a.includes(s) || slug(x.titulo).includes(s) || x.texto.toLowerCase().includes(t));
      if (RP.cat === 'Mais usadas') l = l.filter(x => u[x.a]).sort((a, b) => u[b.a] - u[a.a]); else l = l.sort((a, b) => (u[b.a] || 0) - (u[a.a] || 0) || 0);
      RP.vis = l; if (RP.sel >= l.length) RP.sel = 0;
      $('#cv-rl', box).innerHTML = l.length ? l.map((x, k) => `<div class="cv-ri ${k === RP.sel ? 'on' : ''}" data-k="${k}" role="option" aria-selected="${k === RP.sel}"><div class="cv-ri-h"><b>${esc(x.titulo)}</b><code>/${esc(x.a)}</code><span class="cv-tg">${esc(x.grupo)}</span><button class="cv-ed" data-ed="${k}" title="${x.eq ? 'Editar' : 'Editar (vira uma resposta da equipe)'}" aria-label="Editar ${esc(x.titulo)}">${Ic('lapis')}</button></div><p>${esc(preencher(x.texto, i))}</p></div>`).join('')
        : `<div class="cv-vz">${RP.cat === 'Mais usadas' && !t ? 'As respostas que você mais usar aparecem aqui.' : 'Nenhuma resposta encontrada.'}<button class="btn sec sm" id="cv-rp-n2">${Ic('mais')}Criar ${t ? `"/${esc(s)}"` : 'uma resposta'}</button></div>`;
      $$('.cv-ri', box).forEach(r => { r.onclick = e => { if (e.target.closest('[data-ed]')) return; usar(l[+r.dataset.k]); }; });
      $$('[data-ed]', box).forEach(b => b.onclick = e => { e.stopPropagation(); formResposta(l[+b.dataset.ed]); });
      const n2 = $('#cv-rp-n2', box); if (n2) n2.onclick = () => formResposta({ a: s, titulo: '', texto: '', grupo: RP.cat !== 'Todas' && RP.cat !== 'Mais usadas' ? RP.cat : '' , novo: true });
      const on = $('.cv-ri.on', box); if (on && on.scrollIntoView) on.scrollIntoView({ block: 'nearest' });
    };
    const usar = x => { if (!x) return; contaUso(x.a); inserir(preencher(x.texto, atual())); fecharPainel(); };
    q.oninput = () => { RP.q = q.value; RP.sel = 0; pintar(); };
    q.onkeydown = e => { const l = RP.vis || []; if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); if (!l.length) return; RP.sel = (RP.sel + (e.key === 'ArrowDown' ? 1 : -1) + l.length) % l.length; pintar(); } else if (e.key === 'Enter') { e.preventDefault(); usar(l[RP.sel]); } };
    $$('[data-cat]', box).forEach(b => b.onclick = () => { RP.cat = b.dataset.cat; RP.sel = 0; listaRespostas(); });
    $('#cv-rp-n', box).onclick = () => formResposta({ a: '', titulo: '', texto: '', grupo: RP.cat !== 'Todas' && RP.cat !== 'Mais usadas' ? RP.cat : '', novo: true });
    $('[data-cvx]', box).onclick = fecharPainel;
    pintar(); setTimeout(() => q.focus(), 0);
  }
  function formResposta(x) {
    const box = $('#cv-rp-b'), i = atual(); if (!box || !i) return; x = x || { novo: true };
    const eq = (C.atalhos || []), atual0 = x.eq ? eq[x.k] : null, cats = [...new Set(['Atendimento', 'Vendas', 'Acesso e senha', 'Ponto e folha', 'Plano e pagamento', 'Encerramento', ...eq.map(y => y.cat).filter(Boolean)])];
    box.innerHTML = `<div class="cv-pn-h"><button class="cv-x" id="cv-rf-v" aria-label="Voltar">${Ic('voltar')}</button><b>${x.novo ? 'Nova resposta' : x.eq ? 'Editar resposta' : 'Editar resposta pronta'}</b><span class="sp"></span><button class="cv-x" data-cvx aria-label="Fechar">${Ic('x')}</button></div>
      ${!x.novo && !x.eq ? '<p class="cv-av">Esta é uma resposta pronta do CRM. Ao salvar, a sua versão passa a valer para toda a equipe com o mesmo atalho.</p>' : ''}
      <div class="cv-g2"><div class="fld"><label for="cv-rf-a">Atalho</label><div class="cv-pre"><span>/</span><input class="inp" id="cv-rf-a" maxlength="24" value="${esc(x.a || '')}" placeholder="pix" autocomplete="off"></div></div>
      <div class="fld"><label for="cv-rf-c">Categoria</label><input class="inp" id="cv-rf-c" list="cv-rf-cl" maxlength="30" value="${esc(x.eq ? (atual0 && atual0.cat) || '' : x.grupo && !/^(Da equipe|Minhas respostas|Fila )/.test(x.grupo) ? x.grupo : '')}" placeholder="Atendimento"><datalist id="cv-rf-cl">${cats.map(c => `<option value="${esc(c)}">`).join('')}</datalist></div></div>
      <div class="fld"><label for="cv-rf-t">Título</label><input class="inp" id="cv-rf-t" maxlength="60" value="${esc(x.titulo || '')}" placeholder="Chave PIX"></div>
      <div class="fld"><label for="cv-rf-x">Texto</label><textarea class="inp" id="cv-rf-x" rows="4" maxlength="1500">${esc(x.texto || '')}</textarea></div>
      <div class="cv-vars"><span>Inserir:</span>${VARS.map(([k, n]) => `<button type="button" data-var="${k}" title="{${k}}">${esc(n)}</button>`).join('')}</div>
      <div class="cv-prev"><small>Como o cliente vai ler</small><div id="cv-rf-p"></div></div>
      <div class="cv-pn-a">${x.eq ? `<button class="btn ghost" id="cv-rf-d" style="color:var(--bad)">${Ic('lixo')}Apagar</button>` : ''}<span class="sp"></span><button class="btn sec" id="cv-rf-v2">Voltar</button><button class="btn" id="cv-rf-s">Salvar</button><button class="btn sec" id="cv-rf-su" title="Salvar e colocar no campo de mensagem">Salvar e usar</button></div>`;
    const tx = $('#cv-rf-x', box), prev = () => { $('#cv-rf-p', box).textContent = preencher(tx.value || 'O texto aparece aqui com os dados deste cliente.', i); };
    tx.oninput = prev; prev();
    $$('[data-var]', box).forEach(b => b.onclick = () => { const v = `{${b.dataset.var}}`, a = tx.selectionStart ?? tx.value.length; tx.value = tx.value.slice(0, a) + v + tx.value.slice(tx.selectionEnd ?? a); tx.focus(); tx.setSelectionRange(a + v.length, a + v.length); prev(); });
    const volta = () => listaRespostas(); $('#cv-rf-v', box).onclick = volta; $('#cv-rf-v2', box).onclick = volta; $('[data-cvx]', box).onclick = fecharPainel;
    const salvar = async usarDepois => {
      const a = slug($('#cv-rf-a', box).value), titulo = $('#cv-rf-t', box).value.trim(), texto = semEmoji(tx.value), cat = $('#cv-rf-c', box).value.trim().slice(0, 30);
      if (!a) return toast('Escreva o atalho (por exemplo: pix).', true); if (!texto) return toast('Escreva o texto da resposta.', true);
      const outro = eq.findIndex((y, k) => slug(y.atalho) === a && !(x.eq && k === x.k)); if (outro >= 0 && !(await (W.nxConfirm ? nxConfirm(`Já existe a resposta /${a} da equipe. Trocar pela nova?`) : Promise.resolve(confirm(`Já existe a resposta /${a}. Trocar?`))))) return;
      const nova = { atalho: a, titulo: titulo || a, texto, ...(cat ? { cat } : {}), por: C.nome, em: agoraIso() };
      const l = eq.filter((y, k) => !(x.eq && k === x.k) && slug(y.atalho) !== a).concat([nova]);
      const b = $('#cv-rf-s', box); b.disabled = true;
      try { await FB.db.doc('plataforma/crm').set({ atalhos: l }, { merge: true }); C.atalhos = l; toast(`Resposta /${a} salva para a equipe.`); if (usarDepois) { contaUso(a); inserir(preencher(texto, atual())); fecharPainel(); } else { RP.q = ''; RP.cat = cat || 'Todas'; listaRespostas(); } }
      catch (e) { b.disabled = false; toast('Não foi possível salvar: ' + (e.code || e.message), true); }
    };
    $('#cv-rf-s', box).onclick = () => salvar(false); $('#cv-rf-su', box).onclick = () => salvar(true);
    const del = $('#cv-rf-d', box); if (del) del.onclick = async () => {
      if (!(await (W.nxConfirm ? nxConfirm(`Apagar a resposta /${x.a} para toda a equipe?`) : Promise.resolve(confirm('Apagar?'))))) return;
      const l = eq.filter((y, k) => k !== x.k); try { await FB.db.doc('plataforma/crm').set({ atalhos: l }, { merge: true }); C.atalhos = l; toast('Resposta apagada.'); listaRespostas(); } catch (e) { toast('Não foi possível apagar: ' + (e.code || e.message), true); }
    };
    setTimeout(() => ($('#cv-rf-a', box).value ? (x.novo ? $('#cv-rf-t', box) : tx) : $('#cv-rf-a', box)).focus(), 0);
  }
  /* "/" no campo de mensagem: lista curta, com categoria, e atalho para ver todas ou criar */
  if (typeof ligarAtalhos === 'function') {
    ligarAtalhos = function (t, i) {
      let box = null, sel = 0, achados = [], q = '';
      const fecharS = () => { if (box) box.remove(); box = null; achados = []; };
      const escolher = k => { const x = achados[k]; if (x === 'todas') { fecharS(); return abrirRespostas(); } if (x === 'nova') { fecharS(); return abrirRespostas({ a: q, titulo: '', texto: '', novo: true }); } if (!x) return; contaUso(x.a); fecharS(); inserir(preencher(x.texto, i)); };
      const pintar = () => {
        const cp = $('#cp'); if (!cp) return; if (!box) { box = D.createElement('div'); box.className = 'sug cv-sug'; box.setAttribute('role', 'listbox'); box.setAttribute('aria-label', 'Respostas rápidas'); cp.appendChild(box); }
        const itensH = achados.map((x, k) => x === 'todas' ? `<div class="sug-i cv-sx ${k === sel ? 'on' : ''}" data-k="${k}" role="option">${Ic('raio')}<span>Ver todas as respostas</span><kbd>Ctrl /</kbd></div>` : x === 'nova' ? `<div class="sug-i cv-sx ${k === sel ? 'on' : ''}" data-k="${k}" role="option">${Ic('mais')}<span>Criar a resposta ${q ? '/' + esc(q) : 'nova'}</span></div>`
          : `<div class="sug-i ${k === sel ? 'on' : ''}" data-k="${k}" role="option" aria-selected="${k === sel}"><b>/${esc(x.a)}</b><span>${esc(x.titulo)}<em>${esc(x.grupo)}</em></span><p>${esc(preencher(x.texto, i).slice(0, 140))}</p></div>`).join('');
        box.innerHTML = `<div class="sug-h">Respostas rápidas<span>↑↓ escolher · Enter inserir · Esc fechar</span></div>${itensH}`;
        $$('.sug-i', box).forEach(d => d.onmousedown = e => { e.preventDefault(); escolher(+d.dataset.k); });
        const on = $('.sug-i.on', box); if (on && on.scrollIntoView) on.scrollIntoView({ block: 'nearest' });
      };
      const ver = () => {
        const antes = t.value.slice(0, t.selectionStart), mm = antes.match(/(^|\s)\/([\wÀ-ÿ-]{0,24})$/); if (!mm) return fecharS();
        q = slug(mm[2]); const l = listaAtalhos(i), u = usos(), tl = mm[2].toLowerCase();
        let r = q ? [...l.filter(x => x.a.startsWith(q)), ...l.filter(x => !x.a.startsWith(q) && (x.a.includes(q) || slug(x.titulo).includes(q) || x.texto.toLowerCase().includes(tl)))] : l.slice().sort((a, b) => (u[b.a] || 0) - (u[a.a] || 0));
        achados = [...r.slice(0, 7), ...(r.length ? [] : ['nova']), 'todas']; sel = 0; pintar();
      };
      t.addEventListener('input', ver); t.addEventListener('blur', () => setTimeout(fecharS, 150));
      t.addEventListener('keydown', e => {
        if ((e.ctrlKey || e.metaKey) && e.key === '/') { e.preventDefault(); fecharS(); return abrirRespostas(); }
        if (!box) return;
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); sel = (sel + (e.key === 'ArrowDown' ? 1 : -1) + achados.length) % achados.length; pintar(); }
        else if (e.key === 'Enter' || e.key === 'Tab') { e.preventDefault(); e.stopImmediatePropagation(); escolher(sel); }
        else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); fecharS(); }
      }, true);
    };
  }

  /* =================== ENVIO DE ARQUIVOS (imagem e PDF) =================== */
  const dataParaFile = async (data, nome, tipo) => { const b = await (await fetch(data)).blob(); return new File([b], nome, { type: tipo || b.type }); };
  const podeArquivo = i => i && (i.canal === 'sistema' || i.canal === 'wa');
  /* manda um arquivo (dataURL) pela conversa, com o texto junto; devolve true se foi */
  async function mandarArquivo(i, data, nome, tipo, texto) {
    if (i.canal === 'sistema') {
      if (data.length > 950000) { toast('O arquivo é grande demais para o chat do sistema (máximo de uns 700 KB).', true); return false; }
      const id = rid() + rid();
      await FB.db.doc(`suporte/${i.id}/anexos/${id}`).set({ nome: String(nome).slice(0, 120), tipo, data, em: agoraIso(), de: 'dono' });
      await enviarSup(i, texto || nome, { anexo: { id, nome: String(nome).slice(0, 120), tipo } }); return true;
    }
    if (i.canal === 'wa') {
      if (!midiaPronta()) return false;
      if (data.length > 900000) { toast('O arquivo é grande demais para mandar pelo WhatsApp do CRM (máximo de uns 650 KB).', true); return false; }
      await anexarWA(i, await dataParaFile(data, nome, tipo), texto || ''); return true;
    }
    toast('Arquivos vão pelo WhatsApp ou pelo chat do sistema.', true); return false;
  }
  async function mandarTexto(i, texto) {
    if (i.canal === 'sistema') { await enviarSup(i, texto); return true; }
    if (i.canal === 'wa') { await enviarWA(i, texto); return true; }
    toast('Comece a conversa pelo WhatsApp para mandar documentos.', true); return false;
  }
  /* registro na ficha: o que foi mandado, quando e por quem */
  async function registrarEnvio(i, reg) {
    const r = { ...reg, em: agoraIso(), por: C.nome };
    const ref = i.canal === 'wa' ? FB.db.collection('wa_conversas').doc(i.id) : i.canal === 'sistema' ? FB.db.doc(`suporte/${i.id}`) : null; if (!ref) return;
    try { await ref.set({ docsCrm: firebase.firestore.FieldValue.arrayUnion(r) }, { merge: true }); i.raw.docsCrm = [...(i.raw.docsCrm || []), r]; } catch (e) { self.__eng && __eng(e); }
    if (i.canal === 'wa') fx(registro, i, `${C.nome} mandou ${reg.tipo === 'imagem' ? 'a imagem' : 'o documento'}: ${reg.nome}`);
    if ($('#pf')) fx(desenharPerfil);
  }

  /* =================== MODELOS DE IMAGEM =================== */
  const IMG = { lista: null, erro: '', cat: 'Todas', q: '', prontas: null };
  async function carregarImagens(forcar) {
    if (IMG.lista && !forcar) return;
    try { const s = await FB.db.collection('crm_imagens').get(); IMG.lista = s.docs.map(d => ({ id: d.id, ...d.data() })).filter(x => x.data).sort((a, b) => String(a.cat || '').localeCompare(String(b.cat || '')) || String(a.nome).localeCompare(String(b.nome))); IMG.erro = ''; }
    catch (e) { IMG.lista = []; IMG.erro = /permission/i.test(e.code || e.message || '') ? 'regras' : (e.code || e.message || 'erro'); }
  }
  /* modelos prontos desenhados aqui mesmo (não precisam ser salvos) */
  function desenharPronta(tipo) {
    const c = D.createElement('canvas'); c.width = 1080; c.height = 1080; const g = c.getContext('2d');
    const F = (p, s) => `${p} ${s}px Onest, "Segoe UI", system-ui, sans-serif`;
    const grd = g.createLinearGradient(0, 0, 1080, 1080); grd.addColorStop(0, '#0A1733'); grd.addColorStop(1, '#13306E'); g.fillStyle = grd; g.fillRect(0, 0, 1080, 1080);
    g.fillStyle = 'rgba(26,92,255,.28)'; g.beginPath(); g.arc(980, 120, 260, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.05)'; g.beginPath(); g.arc(80, 1020, 220, 0, 7); g.fill();
    g.fillStyle = '#fff'; g.font = F(800, 46); g.fillText('NEXUM', 90, 150); g.fillStyle = '#7FA6FF'; g.font = F(600, 26); g.fillText('ATENDIMENTO', 90, 190);
    const card = (y, h) => { g.fillStyle = 'rgba(255,255,255,.08)'; g.beginPath(); g.roundRect(90, y, 900, h, 28); g.fill(); };
    const quebra = (t, x, y, max, lh, font, cor) => { g.font = font; g.fillStyle = cor; let l = ''; for (const p of t.split(' ')) { const n = l ? l + ' ' + p : p; if (g.measureText(n).width > max && l) { g.fillText(l, x, y); y += lh; l = p; } else l = n; } if (l) g.fillText(l, x, y); return y + lh; };
    if (tipo === 'horario') {
      quebra('Horário de atendimento', 90, 330, 900, 76, F(800, 68), '#fff');
      card(420, 150); g.fillStyle = '#7FA6FF'; g.font = F(700, 30); g.fillText('SEGUNDA A SEXTA', 140, 480); g.fillStyle = '#fff'; g.font = F(800, 52); g.fillText('das 9h às 18h', 140, 545);
      card(600, 150); g.fillStyle = '#7FA6FF'; g.font = F(700, 30); g.fillText('SÁBADO', 140, 660); g.fillStyle = '#fff'; g.font = F(800, 52); g.fillText('das 9h às 13h', 140, 725);
      quebra('Fora desse horário, a assistente virtual responde na hora e a equipe continua o atendimento no próximo horário.', 90, 850, 900, 44, F(500, 32), 'rgba(255,255,255,.82)');
    } else if (tipo === 'comprovante') {
      quebra('Como mandar o comprovante pelo chat', 90, 310, 900, 72, F(800, 60), '#fff');
      const passos = [['Toque no clipe', 'ao lado do campo de mensagem do chat.'], ['Escolha a foto ou o PDF', 'do comprovante do PIX ou do boleto.'], ['Envie e aguarde', 'a equipe confere e libera o acesso.']];
      passos.forEach(([a, b], k) => { const y = 440 + k * 170; card(y, 140); g.fillStyle = '#1A5CFF'; g.beginPath(); g.arc(170, y + 70, 42, 0, 7); g.fill(); g.fillStyle = '#fff'; g.font = F(800, 44); g.textAlign = 'center'; g.fillText(String(k + 1), 170, y + 86); g.textAlign = 'left'; g.font = F(700, 40); g.fillText(a, 240, y + 62); g.fillStyle = 'rgba(255,255,255,.78)'; g.font = F(500, 30); g.fillText(b, 240, y + 106); });
      quebra('A liberação é automática quando o pagamento é confirmado.', 90, 1000, 900, 40, F(500, 30), 'rgba(255,255,255,.82)');
    } else {
      quebra('Formas de pagamento', 90, 330, 900, 76, F(800, 68), '#fff');
      [['PIX', 'confirmado na hora'], ['Boleto', 'até 2 dias úteis para compensar'], ['Cartão de crédito', 'confirmado na hora']].forEach(([a, b], k) => { const y = 420 + k * 150; card(y, 125); g.fillStyle = '#fff'; g.font = F(800, 44); g.fillText(a, 140, y + 60); g.fillStyle = 'rgba(255,255,255,.78)'; g.font = F(500, 30); g.fillText(b, 140, y + 100); });
      quebra('Pague pelo NEXUM PAY: pay.nexumdp.com.br. A liberação é automática quando o pagamento é confirmado.', 90, 930, 900, 44, F(500, 32), 'rgba(255,255,255,.85)');
    }
    return c.toDataURL('image/jpeg', .86);
  }
  function prontas() {
    if (!IMG.prontas) IMG.prontas = [
      { id: 'p:horario', nome: 'Horário de atendimento', cat: 'Modelos prontos', legenda: 'Este é o nosso horário de atendimento, {nome}.', pronta: 'horario' },
      { id: 'p:comprovante', nome: 'Como mandar o comprovante', cat: 'Modelos prontos', legenda: 'Veja como mandar o comprovante aqui pelo chat, {nome}.', pronta: 'comprovante' },
      { id: 'p:pagamento', nome: 'Formas de pagamento', cat: 'Modelos prontos', legenda: 'Estas são as formas de pagamento, {nome}.', pronta: 'pagamento' }];
    IMG.prontas.forEach(x => { if (!x.data) x.data = fx(desenharPronta, x.pronta) || ''; });
    return IMG.prontas;
  }
  async function abrirImagens() {
    const i = atual(); if (!i) return;
    const d = painel('cv-im', '<div class="cv-pn-b" id="cv-im-b"><div class="cv-vz">Carregando as imagens…</div></div>', 'cv-bim'); if (!d) return;
    await carregarImagens(); gradeImagens();
  }
  function gradeImagens() {
    const box = $('#cv-im-b'), i = atual(); if (!box || !i) return;
    const l = [...(IMG.lista || []), ...prontas()], cats = ['Todas', ...new Set(l.map(x => x.cat || 'Sem categoria'))]; if (!cats.includes(IMG.cat)) IMG.cat = 'Todas';
    const t = IMG.q.trim().toLowerCase(), vis = l.filter(x => (IMG.cat === 'Todas' || (x.cat || 'Sem categoria') === IMG.cat) && (!t || `${x.nome} ${x.cat || ''} ${x.legenda || ''}`.toLowerCase().includes(t)));
    box.innerHTML = `<div class="cv-pn-h"><b>${Ic('img')}Modelos de imagem</b><span class="sp"></span><button class="cv-x" data-cvx aria-label="Fechar">${Ic('x')}</button></div>
      ${!podeArquivo(i) ? '<p class="cv-av">Imagens vão pelo WhatsApp ou pelo chat do sistema.</p>' : i.canal === 'wa' && !(webOn() && webVersao() >= 1.2) ? '<p class="cv-av">Para mandar imagens pelo WhatsApp, conecte o WhatsApp pelo QR code (menu WhatsApp).</p>' : ''}
      ${IMG.erro === 'regras' ? '<p class="cv-av">Para guardar as suas imagens, falta colar as regras novas do Firestore (pacote COLAR-TUDO-21-dez-v5). Os modelos prontos e o envio do computador já funcionam.</p>' : IMG.erro ? `<p class="cv-av">Não deu para carregar as imagens salvas: ${esc(IMG.erro)}</p>` : ''}
      <div class="cv-lin"><div class="cv-busca">${Ic('busca')}<input id="cv-im-q" placeholder="Buscar imagem" value="${esc(IMG.q)}" autocomplete="off" aria-label="Buscar imagem"></div><button class="btn sec sm" id="cv-im-pc" title="Mandar uma imagem do computador sem salvar">${Ic('upload')}Do computador</button><button class="btn sm" id="cv-im-n">${Ic('mais')}Nova imagem</button></div>
      <div class="cv-cats">${cats.map(c => `<button data-icat="${esc(c)}" class="${IMG.cat === c ? 'on' : ''}">${esc(c)}</button>`).join('')}</div>
      <div class="cv-grade">${vis.map(x => `<button class="cv-im" data-im="${esc(x.id)}" title="${esc(x.nome)}"><img src="${x.data}" alt="" loading="lazy"><span>${esc(x.nome)}</span>${x.pronta ? '' : `<i class="cv-ed" data-ime="${esc(x.id)}" role="button" tabindex="0" title="Editar" aria-label="Editar ${esc(x.nome)}">${Ic('lapis')}</i>`}</button>`).join('') || '<div class="cv-vz">Nenhuma imagem com esse filtro.</div>'}</div>`;
    const q = $('#cv-im-q', box); q.oninput = () => { IMG.q = q.value; const p = q.selectionStart; gradeImagens(); const n = $('#cv-im-q'); n.focus(); n.setSelectionRange(p, p); };
    $$('[data-icat]', box).forEach(b => b.onclick = () => { IMG.cat = b.dataset.icat; gradeImagens(); });
    $$('[data-im]', box).forEach(b => b.onclick = e => { const x = l.find(y => y.id === b.dataset.im); if (e.target.closest('[data-ime]')) return formImagem(x); verImagem(x); });
    $('#cv-im-n', box).onclick = () => escolherArquivo(f => formImagem(null, f));
    $('#cv-im-pc', box).onclick = () => escolherArquivo(async f => { const data = await prepararImg(f); if (data) verImagem({ id: 'pc', nome: f.name.replace(/\.[^.]+$/, '') || 'imagem', data, legenda: '', avulsa: true }); });
    $('[data-cvx]', box).onclick = fecharPainel;
  }
  function escolherArquivo(cb) { const inp = D.createElement('input'); inp.type = 'file'; inp.accept = 'image/png,image/jpeg,image/webp'; inp.onchange = () => { const f = inp.files && inp.files[0]; if (f) cb(f); }; inp.click(); }
  async function prepararImg(f) {
    if (!/^image\//.test(f.type)) { toast('Escolha uma imagem (PNG, JPG ou WEBP).', true); return ''; }
    if (f.size > 12e6) { toast('Imagem grande demais (máximo 12 MB).', true); return ''; }
    const orig = await lerArquivo(f); let lado = 1600, q = .84, data = '';
    for (let k = 0; k < 5; k++) { data = await new Promise(ok => { const im = new Image(); im.onload = () => { const r = Math.min(1, lado / Math.max(im.width, im.height)), c = D.createElement('canvas'); c.width = Math.round(im.width * r); c.height = Math.round(im.height * r); const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height); ok(c.toDataURL('image/jpeg', q)); }; im.onerror = () => ok(''); im.src = orig; }); if (data && data.length < 850000) break; lado = Math.round(lado * .8); q = Math.max(.6, q - .06); }
    if (!data) { toast('Não deu para ler esta imagem.', true); return ''; } return data;
  }
  function verImagem(x) {
    const box = $('#cv-im-b'), i = atual(); if (!box || !i || !x) return;
    box.innerHTML = `<div class="cv-pn-h"><button class="cv-x" id="cv-iv-v" aria-label="Voltar">${Ic('voltar')}</button><b>${esc(x.nome)}</b><span class="sp"></span><button class="cv-x" data-cvx aria-label="Fechar">${Ic('x')}</button></div>
      <div class="cv-iv"><img src="${x.data}" alt="${esc(x.nome)}"><div><div class="fld"><label for="cv-iv-l">Mensagem junto com a imagem (opcional)</label><textarea class="inp" id="cv-iv-l" rows="4" maxlength="1000">${esc(preencher(x.legenda || '', i))}</textarea></div>
      <p class="hint">Vai para ${esc(i.nome)} ${i.canal === 'wa' ? 'pelo WhatsApp' : 'pelo chat do sistema'}.</p>${x.avulsa ? `<label class="row" style="margin:0 0 10px"><input type="checkbox" id="cv-iv-g"> Guardar como modelo</label>` : ''}
      <div class="cv-pn-a"><span class="sp"></span><button class="btn sec" id="cv-iv-v2">Voltar</button><button class="btn" id="cv-iv-m" ${podeArquivo(i) ? '' : 'disabled'}>${Ic('enviar')}Mandar</button></div></div></div>`;
    const volta = () => gradeImagens(); $('#cv-iv-v', box).onclick = volta; $('#cv-iv-v2', box).onclick = volta; $('[data-cvx]', box).onclick = fecharPainel;
    $('#cv-iv-m', box).onclick = async e => {
      const b = e.currentTarget; b.disabled = true; const leg = semEmoji($('#cv-iv-l', box).value);
      try {
        const g = $('#cv-iv-g', box); if (g && g.checked) await salvarImagem({ nome: x.nome, cat: '', legenda: '', data: x.data }).catch(er => toast(er.message, true));
        const ok = await mandarArquivo(i, x.data, `${slug(x.nome) || 'imagem'}.jpg`, 'image/jpeg', leg);
        if (!ok) { b.disabled = false; return; }
        await registrarEnvio(i, { tipo: 'imagem', nome: x.nome, como: 'imagem' }); toast('Imagem enviada.'); fecharPainel();
      } catch (er) { b.disabled = false; toast('Não foi possível mandar a imagem: ' + (er.code || er.message), true); }
    };
  }
  async function salvarImagem(d, id) {
    const reg = { nome: String(d.nome || 'Imagem').slice(0, 60), cat: String(d.cat || '').slice(0, 30), legenda: semEmoji(d.legenda || '').slice(0, 1000), por: C.nome, porEmail: C.user.email, em: agoraIso() };
    try { if (id) await FB.db.doc('crm_imagens/' + id).set(reg, { merge: true }); else await FB.db.collection('crm_imagens').add({ ...reg, data: d.data, tipo: 'image/jpeg' }); }
    catch (e) { if (/permission/i.test(e.code || e.message || '')) throw new Error('Para guardar imagens, falta colar as regras novas do Firestore (pacote COLAR-TUDO-21-dez-v5).'); throw e; }
    await carregarImagens(true);
  }
  async function formImagem(x, arquivo) {
    const box = $('#cv-im-b'); if (!box) return; let data = x ? x.data : '';
    if (arquivo) { box.innerHTML = '<div class="cv-vz">Preparando a imagem…</div>'; data = await prepararImg(arquivo); if (!data) return gradeImagens(); }
    const cats = [...new Set((IMG.lista || []).map(y => y.cat).filter(Boolean))], meu = !x || dono() || x.porEmail === C.user.email;
    box.innerHTML = `<div class="cv-pn-h"><button class="cv-x" id="cv-if-v" aria-label="Voltar">${Ic('voltar')}</button><b>${x ? 'Editar imagem' : 'Nova imagem'}</b><span class="sp"></span><button class="cv-x" data-cvx aria-label="Fechar">${Ic('x')}</button></div>
      <div class="cv-iv"><img src="${data}" alt=""><div><div class="fld"><label for="cv-if-n">Nome</label><input class="inp" id="cv-if-n" maxlength="60" value="${esc(x ? x.nome : (arquivo ? arquivo.name.replace(/\.[^.]+$/, '') : ''))}" placeholder="Tabela de planos"></div>
      <div class="fld"><label for="cv-if-c">Categoria</label><input class="inp" id="cv-if-c" list="cv-if-cl" maxlength="30" value="${esc(x ? x.cat || '' : '')}" placeholder="Vendas, Passo a passo, Pagamento"><datalist id="cv-if-cl">${['Vendas', 'Passo a passo', 'Pagamento', ...cats].map(c => `<option value="${esc(c)}">`).join('')}</datalist></div>
      <div class="fld"><label for="cv-if-l">Mensagem padrão (opcional)</label><textarea class="inp" id="cv-if-l" rows="3" maxlength="1000" placeholder="Segue a tabela de planos, {nome}.">${esc(x ? x.legenda || '' : '')}</textarea></div>
      <div class="cv-pn-a">${x && meu ? `<button class="btn ghost" id="cv-if-d" style="color:var(--bad)">${Ic('lixo')}Apagar</button>` : ''}<span class="sp"></span><button class="btn sec" id="cv-if-v2">Voltar</button><button class="btn" id="cv-if-s" ${meu ? '' : 'disabled title="Só quem salvou ou a proprietária muda esta imagem"'}>Salvar</button></div></div></div>`;
    const volta = () => gradeImagens(); $('#cv-if-v', box).onclick = volta; $('#cv-if-v2', box).onclick = volta; $('[data-cvx]', box).onclick = fecharPainel;
    $('#cv-if-s', box).onclick = async e => { const b = e.currentTarget, nome = $('#cv-if-n', box).value.trim(); if (!nome) return toast('Dê um nome para a imagem.', true); b.disabled = true;
      try { await salvarImagem({ nome, cat: $('#cv-if-c', box).value.trim(), legenda: $('#cv-if-l', box).value, data }, x && x.id); toast('Imagem salva para a equipe.'); IMG.cat = 'Todas'; gradeImagens(); } catch (er) { b.disabled = false; toast(er.message || String(er), true); } };
    const del = $('#cv-if-d', box); if (del) del.onclick = async () => { if (!(await (W.nxConfirm ? nxConfirm(`Apagar a imagem "${x.nome}" para toda a equipe?`) : Promise.resolve(confirm('Apagar?'))))) return;
      try { await FB.db.doc('crm_imagens/' + x.id).delete(); await carregarImagens(true); toast('Imagem apagada.'); gradeImagens(); } catch (er) { toast('Não foi possível apagar: ' + (er.code || er.message), true); } };
  }

  /* =================== ENVIAR DOCUMENTO =================== */
  const LINKS_DOC = {
    rh: { termos: 'https://rh.nexumdp.com.br/termos.html', privacidade: 'https://rh.nexumdp.com.br/privacidade.html', contrato: 'https://vendas.nexumdp.com.br/contrato.html', nome: 'NEXUM RH' },
    rs: { termos: 'https://recrutamento.nexumdp.com.br/termos.html', privacidade: 'https://recrutamento.nexumdp.com.br/privacidade.html', nome: 'NEXUM Recrutamento e Seleção' } };
  const DOCS = { escolhida: {}, contratos: null, contratosEm: 0, contratosErro: '', pay: {} };
  const empresaDe = i => (DOCS.escolhida[i.key] && C.tenants.find(t => t.id === DOCS.escolhida[i.key])) || fx(tenantDe, i) || null;
  async function apiContrato(rota, d = {}) {
    const r = await fetch(`${NEXUM_IA_URL}/api/contrato/${rota}`, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + await token() }, body: JSON.stringify(d) });
    const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error((j.error && j.error.message) || j.erro || 'Erro ' + r.status); return j;
  }
  async function contratosDe(t, i) {
    if (!DOCS.contratos || Date.now() - DOCS.contratosEm > 60000) { try { const r = await apiContrato('lista'); DOCS.contratos = r.assinados || []; DOCS.contratosErro = ''; } catch (e) { DOCS.contratos = []; DOCS.contratosErro = e.message; } DOCS.contratosEm = Date.now(); }
    const cnpj = soD(t.cnpj || t.doc), mails = [t.email, i.email, i.raw && i.raw.email].filter(Boolean).map(x => String(x).toLowerCase()), nome = String(t.nome || '').trim().toLowerCase();
    return DOCS.contratos.filter(x => { const c = x.contratante || {}; return (cnpj.length >= 11 && soD(c.doc) === cnpj) || (c.email && mails.includes(String(c.email).toLowerCase())) || (nome && String(c.nome || '').trim().toLowerCase() === nome) || (x.tid && x.tid === t.id); })
      .sort((a, b) => String(b.aceiteEm || '').localeCompare(String(a.aceiteEm || '')));
  }
  async function pagamentosDe(t) {
    const k = t.id, c = DOCS.pay[k]; if (c && Date.now() - c.em < 60000) return c;
    let r = { em: Date.now(), cliente: null, faturas: [], erro: '', antigo: false };
    try {
      if (typeof npUrl === 'function') await npUrl(); if (!C.payUrl) throw new Error('O NEXUM PAY ainda não está ligado no CRM.');
      try { const j = await npApi('documentos', { tid: t.id, doc: soD(t.cnpj || t.doc), matricula: t.nexumPayMatricula || '' }); r.cliente = j.cliente; r.faturas = j.faturas || []; }
      catch (e) {
        if (!/Rota não existe/i.test(e.message) || !t.nexumPayMatricula) throw e;
        /* servidor antigo do NEXUM PAY: usa a ficha do cliente (sem o recibo em PDF) */
        const j = await npApi('cliente', { matricula: t.nexumPayMatricula }); r.antigo = true;
        r.cliente = { matricula: t.nexumPayMatricula, nome: j.cliente && j.cliente.nome, email: j.cliente && j.cliente.email };
        r.faturas = (j.faturas || []).filter(f => f.situacao === 'PAGA').map(f => ({ id: f.id, ref: f.competencia ? 'Mensalidade de ' + nomeMes(f.competencia) : f.descricao || 'Fatura', competencia: f.competencia, valor: f.valor, valorPago: f.valorPago ?? f.valor, pagoData: f.pagoData, forma: f.forma, recibo: f.recibo, nota: f.nota, invoiceUrl: f.asaas && f.asaas.invoiceUrl }));
      }
    } catch (e) { r.erro = e.message || String(e); }
    DOCS.pay[k] = r; return r;
  }
  const nomeMes = comp => { const [a, m] = String(comp).split('-').map(Number); return MESES[m - 1] ? `${MESES[m - 1]} de ${a}` : comp; };
  const refBonita = f => f.competencia ? 'mensalidade de ' + nomeMes(f.competencia) : String(f.ref || 'pagamento').replace(/^Mensalidade de .*/i, 'mensalidade');
  async function abrirDocumentos() {
    const i = atual(); if (!i) return;
    const d = painel('cv-dc', '<div class="cv-pn-b" id="cv-dc-b"></div>', 'cv-bdc'); if (!d) return;
    listaDocumentos();
  }
  async function listaDocumentos() {
    const box = $('#cv-dc-b'), i = atual(); if (!box || !i) return; const t = empresaDe(i), rs = i.fila === 'rs', L = rs ? LINKS_DOC.rs : LINKS_DOC.rh;
    const cab = `<div class="cv-pn-h"><b>${Ic('doc')}Enviar documento</b><span class="sp"></span><button class="cv-x" data-cvx aria-label="Fechar">${Ic('x')}</button></div>`;
    if (!t) {
      box.innerHTML = cab + `<p class="hint" style="margin:0 0 8px">Esta conversa não está ligada a uma empresa cliente. Escolha a empresa para ver o contrato, a nota fiscal e os comprovantes.</p><div class="cv-busca">${Ic('busca')}<input id="cv-dc-q" placeholder="Nome, código ou CNPJ da empresa" autocomplete="off" aria-label="Buscar empresa"></div><div class="cv-emp" id="cv-dc-e"></div>
        <h5 class="cv-h5">Sem escolher empresa</h5><div class="cv-dl">${linhaDoc('termos', 'Termos de uso', L.nome, 'Link')}${linhaDoc('privacidade', 'Política de privacidade', L.nome, 'Link')}</div>`;
      const q = $('#cv-dc-q', box), pinta = () => { const v = q.value.trim().toLowerCase(), vd = soD(v); const l = C.tenants.filter(x => !v || String(x.nome || '').toLowerCase().includes(v) || String(x.id).toLowerCase().includes(v) || (vd.length >= 3 && soD(x.cnpj).includes(vd))).sort((a, b) => String(a.nome).localeCompare(String(b.nome))).slice(0, 8);
        $('#cv-dc-e', box).innerHTML = l.map(x => `<button data-tn="${esc(x.id)}">${Ic('predio')}<span><b>${esc(x.nome || x.id)}</b><small>código ${esc(x.id)}${x.cnpj ? ' · ' + esc(x.cnpj) : ''}</small></span></button>`).join('') || '<div class="cv-vz">Nenhuma empresa encontrada.</div>';
        $$('[data-tn]', box).forEach(b => b.onclick = () => { DOCS.escolhida[i.key] = b.dataset.tn; listaDocumentos(); }); };
      q.oninput = pinta; pinta(); ligarDocs(box, i, null, L); $('[data-cvx]', box).onclick = fecharPainel; setTimeout(() => q.focus(), 0); return;
    }
    box.innerHTML = cab + `<div class="cv-empc">${Ic('predio')}<div><b>${esc(t.nome || t.id)}</b><small>código ${esc(t.id)}${t.cnpj ? ' · CNPJ ' + esc(t.cnpj) : ''}</small></div>${DOCS.escolhida[i.key] ? '<button class="btn ghost sm" id="cv-dc-tr">Trocar</button>' : ''}</div>
      ${!podeArquivo(i) ? '<p class="cv-av">Documentos vão pelo WhatsApp ou pelo chat do sistema. Para este contato, comece a conversa pelo WhatsApp.</p>' : i.canal === 'wa' && !(webOn() && webVersao() >= 1.2) ? '<p class="cv-av">Sem o WhatsApp conectado pelo QR code, só dá para mandar links. PDFs pedem o WhatsApp conectado.</p>' : ''}
      <h5 class="cv-h5">Contrato</h5><div class="cv-dl" id="cv-dc-ct"><div class="cv-vz sm">Procurando o contrato assinado…</div></div>
      <h5 class="cv-h5">Termos e privacidade</h5><div class="cv-dl">${linhaDoc('termos', 'Termos de uso', L.nome, 'Link')}${linhaDoc('privacidade', 'Política de privacidade', L.nome, 'Link')}${!rs && t.recrutamento ? linhaDoc('termos-rs', 'Termos de uso', LINKS_DOC.rs.nome, 'Link') + linhaDoc('privacidade-rs', 'Política de privacidade', LINKS_DOC.rs.nome, 'Link') : ''}</div>
      <h5 class="cv-h5">Mensalidades pagas (NEXUM PAY)</h5><div class="cv-dl" id="cv-dc-pg"><div class="cv-vz sm">Buscando os pagamentos…</div></div>`;
    $('[data-cvx]', box).onclick = fecharPainel; const tr = $('#cv-dc-tr', box); if (tr) tr.onclick = () => { delete DOCS.escolhida[i.key]; listaDocumentos(); };
    ligarDocs(box, i, t, L);
    /* contrato */
    contratosDe(t, i).then(cs => { const el = $('#cv-dc-ct'); if (!el || atual() !== i && (!atual() || atual().key !== i.key)) return;
      const SIS = { rh: 'NEXUM RH', datacon: 'DATACON', nexumcell: 'NexumCell' };
      el.innerHTML = (cs.length ? cs.slice(0, 3).map(x => `<div class="cv-di"><span class="cv-dic">${Ic('contrato')}</span><div><b>Contrato ${esc(SIS[x.sistema] || x.sistema || '')} assinado</b><small>${x.aceiteEm ? 'em ' + esc(new Date(x.aceiteEm).toLocaleDateString('pt-BR')) : ''}${x.versao ? ' · versão ' + esc(x.versao) : ''}${x.plano ? ' · ' + esc(x.plano) : ''}</small></div><button class="btn sec sm" data-ct="${esc(x.id)}">${Ic('pdf')}Mandar PDF</button></div>`).join('')
        : `<div class="cv-vz sm">${DOCS.contratosErro ? 'Não deu para ver os contratos assinados: ' + esc(DOCS.contratosErro) : 'Nenhum contrato assinado encontrado para esta empresa.'}</div>`)
        + (rs ? '' : linhaDoc('contrato', 'Contrato padrão do NEXUM RH', 'para ler antes de contratar', 'Link')) + (W.ctNovoContrato ? `<div class="cv-di"><span class="cv-dic">${Ic('lapis')}</span><div><b>Mandar contrato para assinar</b><small>link de assinatura com os dados da empresa</small></div><button class="btn sec sm" id="cv-ct-n">Preparar</button></div>` : '');
      $$('[data-ct]', el).forEach(b => b.onclick = () => { const x = cs.find(y => y.id === b.dataset.ct); confirmarEnvio(i, { tipo: 'contrato', nome: `Contrato ${SIS[x.sistema] || ''} assinado`.trim(), como: 'pdf',
        texto: `Segue o contrato de prestação de serviços do ${SIS[x.sistema] || 'NEXUM RH'}${x.aceiteEm ? `, assinado em ${new Date(x.aceiteEm).toLocaleDateString('pt-BR')}` : ''}.`,
        pegar: async () => { const r = await apiContrato('pdf', { id: x.id }); return { nome: r.nome || 'contrato.pdf', data: 'data:application/pdf;base64,' + r.b64 }; } }); });
      ligarDocs(el, i, t, L);
      const n = $('#cv-ct-n', el); if (n) n.onclick = () => { fecharPainel(); W.ctNovoContrato({ sistema: 'rh', nome: t.razao || t.nome || '', doc: t.cnpj || '', responsavel: t.responsavel || '', email: t.email || i.email || '', whatsapp: t.telefone || (i.canal === 'wa' ? fmtTel(i.tel) : ''), plano: ({ essencial: 'Ponto Essencial', profissional: 'Profissional', empresa: 'Empresarial' })[t.plano] || '' }); };
    });
    /* pagamentos do NEXUM PAY */
    pagamentosDe(t).then(r => { const el = $('#cv-dc-pg'); if (!el || !atual() || atual().key !== i.key) return;
      if (r.erro) { el.innerHTML = `<div class="cv-vz sm">${esc(/acesso|403|Portal do Dono/i.test(r.erro) ? 'Seu login não tem acesso aos pagamentos do NEXUM PAY.' : r.erro)}</div>`; return; }
      if (!r.cliente) { el.innerHTML = '<div class="cv-vz sm">Esta empresa ainda não paga as mensalidades pelo NEXUM PAY.</div>'; return; }
      if (!r.faturas.length) { el.innerHTML = '<div class="cv-vz sm">Nenhuma mensalidade paga ainda.</div>'; return; }
      el.innerHTML = (r.antigo ? '<p class="cv-av">O comprovante em PDF pede o servidor novo do NEXUM PAY (pacote COLAR-TUDO-21-dez-v5). Até lá, vai o link do comprovante.</p>' : '')
        + r.faturas.slice(0, 8).map(f => { const n = f.nota || null, temNota = n && n.situacao === 'AUTORIZADA' && (n.pdfUrl || n.temArquivo);
          return `<div class="cv-di cv-pg"><span class="cv-dic">${Ic('recibo')}</span><div><b>${esc(f.competencia ? 'Mensalidade de ' + nomeMes(f.competencia) : f.ref)}</b><small>${brlV(f.valorPago ?? f.valor)} · paga em ${esc(dataBr(f.pagoData))}${f.forma ? ' · ' + esc(String(f.forma).toLowerCase()) : ''}${n && n.situacao === 'EMISSAO' ? ' · nota em emissão' : ''}</small></div>
            <div class="cv-da"><button class="btn sec sm" data-rc="${esc(f.id)}" ${r.antigo && !f.invoiceUrl ? 'disabled' : ''}>${Ic('recibo')}Comprovante</button>${temNota ? `<button class="btn sec sm" data-nf="${esc(f.id)}">${Ic('nota')}Nota fiscal</button>` : ''}</div></div>`; }).join('');
      $$('[data-rc]', el).forEach(b => b.onclick = () => { const f = r.faturas.find(y => y.id === b.dataset.rc), desc = `${refBonita(f)} (${brlV(f.valorPago ?? f.valor)}, paga em ${dataBr(f.pagoData)})`;
        if (r.antigo) return confirmarEnvio(i, { tipo: 'comprovante', nome: 'Comprovante: ' + refBonita(f), como: 'link', texto: `Segue o comprovante de pagamento da ${desc}:\n${f.invoiceUrl}` });
        confirmarEnvio(i, { tipo: 'comprovante', nome: 'Comprovante: ' + refBonita(f), como: 'pdf', texto: `Segue o comprovante de pagamento da ${desc}.`,
          pegar: async () => { const j = await npApi('recibo', { id: f.id }); return { nome: j.nome || `Comprovante-${f.recibo || f.id}.pdf`, data: 'data:application/pdf;base64,' + j.base64 }; } }); });
      $$('[data-nf]', el).forEach(b => b.onclick = () => { const f = r.faturas.find(y => y.id === b.dataset.nf), n = f.nota, num = n.numero ? ` nº ${n.numero}` : '';
        if (n.pdfUrl) return confirmarEnvio(i, { tipo: 'nota', nome: 'Nota fiscal: ' + refBonita(f), como: 'link', texto: `Segue a nota fiscal${num} da ${refBonita(f)}:\n${n.pdfUrl}` });
        confirmarEnvio(i, { tipo: 'nota', nome: 'Nota fiscal: ' + refBonita(f), como: 'pdf', texto: `Segue a nota fiscal${num} da ${refBonita(f)}.`,
          pegar: async () => { let j; try { j = await npApi('notaPdf', { id: f.id }); } catch (e) { if (!/Rota não existe/i.test(e.message)) throw e; j = await npApi('nota', { id: f.id, acao: 'baixar' }); } if (j.url) return { url: j.url }; return { nome: j.nome || 'Nota-fiscal.pdf', data: 'data:application/pdf;base64,' + j.base64 }; } }); });
    });
  }
  function linhaDoc(k, nome, sub, rot) { return `<div class="cv-di"><span class="cv-dic">${Ic(k.startsWith('privacidade') ? 'escudo' : k === 'contrato' ? 'contrato' : 'doc')}</span><div><b>${esc(nome)}</b><small>${esc(sub)}</small></div><button class="btn sec sm" data-lk="${k}">${Ic('link')}${esc(rot)}</button></div>`; }
  function ligarDocs(box, i, t, L) {
    $$('[data-lk]', box).forEach(b => { if (b.__cv) return; b.__cv = 1; b.onclick = () => { const k = b.dataset.lk, base = k.endsWith('-rs') ? LINKS_DOC.rs : L, kk = k.replace(/-rs$/, '');
      const nome = kk === 'termos' ? 'Termos de uso' : kk === 'privacidade' ? 'Política de privacidade' : 'Contrato padrão';
      const url = kk === 'contrato' ? LINKS_DOC.rh.contrato : base[kk];
      const texto = kk === 'contrato' ? `Segue o contrato de prestação de serviços do NEXUM RH para você ler:\n${url}` : `Segue ${kk === 'termos' ? 'os termos de uso' : 'a política de privacidade'} do ${base.nome}:\n${url}`;
      confirmarEnvio(i, { tipo: kk, nome: `${nome} (${base.nome})`, como: 'link', texto }); }; });
  }
  /* conferência antes de mandar: texto editável e o arquivo que vai junto */
  function confirmarEnvio(i, o) {
    const box = $('#cv-dc-b'); if (!box) return;
    const pdf = o.como === 'pdf';
    box.innerHTML = `<div class="cv-pn-h"><button class="cv-x" id="cv-ce-v" aria-label="Voltar">${Ic('voltar')}</button><b>Conferir antes de mandar</b><span class="sp"></span><button class="cv-x" data-cvx aria-label="Fechar">${Ic('x')}</button></div>
      <div class="fld"><label for="cv-ce-t">Mensagem para ${esc(i.nome)}</label><textarea class="inp" id="cv-ce-t" rows="4" maxlength="1500">${esc(preencher(o.texto, i))}</textarea></div>
      <div class="cv-anx">${Ic(pdf ? 'pdf' : 'link')}<span>${esc(o.nome)}<small>${pdf ? 'vai em PDF junto com a mensagem' : 'vai como link na mensagem'}</small></span></div>
      <p class="hint" style="margin:8px 0 0">Vai ${i.canal === 'wa' ? 'pelo WhatsApp' : 'pelo chat do sistema'} e fica registrado na ficha do cliente.</p>
      <div class="cv-pn-a"><span class="sp"></span><button class="btn sec" id="cv-ce-v2">Voltar</button><button class="btn" id="cv-ce-m" ${podeArquivo(i) ? '' : 'disabled'}>${Ic('enviar')}Mandar</button></div>`;
    const volta = () => listaDocumentos(); $('#cv-ce-v', box).onclick = volta; $('#cv-ce-v2', box).onclick = volta; $('[data-cvx]', box).onclick = fecharPainel;
    $('#cv-ce-m', box).onclick = async e => {
      const b = e.currentTarget, texto = $('#cv-ce-t', box).value.trim(); if (!texto) return toast('Escreva a mensagem.', true);
      b.disabled = true; b.innerHTML = Ic('enviar') + 'Mandando…';
      try {
        let ok = false, como = o.como;
        if (pdf) { const a = await o.pegar(); if (a.url) { como = 'link'; ok = await mandarTexto(i, `${texto}\n${a.url}`); } else ok = await mandarArquivo(i, a.data, a.nome, 'application/pdf', texto); }
        else ok = await mandarTexto(i, texto);
        if (!ok) { b.disabled = false; b.innerHTML = Ic('enviar') + 'Mandar'; return; }
        await registrarEnvio(i, { tipo: o.tipo, nome: o.nome, como }); toast(`${o.nome} enviado.`); fecharPainel();
      } catch (er) { b.disabled = false; b.innerHTML = Ic('enviar') + 'Mandar'; toast('Não foi possível mandar: ' + (er.message || er.code || er), true); }
    };
    setTimeout(() => { const t = $('#cv-ce-t', box); if (t) t.focus(); }, 0);
  }
  W.crmEnviarDocumento = abrirDocumentos;

  /* =================== CAMPO DE MENSAGEM =================== */
  const _dc = desenharComposer;
  desenharComposer = function () { fecharPainel(); const r = _dc.apply(this, arguments); fx(barraComposer); return r; };
  function barraComposer() {
    const t = $('#cp .cp-t'); if (!t || t.querySelector('#cv-brp')) return;
    const lab = $('#cp-r', t) && $('#cp-r', t).closest('label'); if (lab) lab.classList.add('cv-esc');
    const h = `<button class="ferr cv-b" type="button" id="cv-brp" title="Respostas rápidas (digite / no campo)">${Ic('raio')}<span>Respostas</span></button><button class="ferr cv-b" type="button" id="cv-bim" title="Modelos de imagem">${Ic('img')}<span>Imagens</span></button><button class="ferr cv-b" type="button" id="cv-bdc" title="Enviar documento: contrato, termos, privacidade, nota fiscal e comprovante">${Ic('doc')}<span>Documentos</span></button>`;
    t.insertAdjacentHTML('afterbegin', h);
    $('#cv-brp', t).onclick = () => (PN && PN.id === 'cv-rp' ? fecharPainel() : abrirRespostas());
    $('#cv-bim', t).onclick = () => (PN && PN.id === 'cv-im' ? fecharPainel() : abrirImagens());
    $('#cv-bdc', t).onclick = () => (PN && PN.id === 'cv-dc' ? fecharPainel() : abrirDocumentos());
    const ax = $('#cp-ax', t); if (ax) { ax.title = 'Anexar foto ou arquivo do computador'; }
  }

  /* =================== LISTA DE CONVERSAS =================== */
  const LV = { fAberto: false, mais: false };
  const _dl = desenharLista;
  desenharLista = function () { const r = _dl.apply(this, arguments); fx(listaNova); return r; };
  function ativos() {
    const f = C.f, l = [];
    if (f.fila && f.fila !== 'todas') l.push(['fila', f.fila === 'triagem' ? 'Triagem' : (FILAS[f.fila] || {}).nome || f.fila]);
    if (f.canal && !['todos', 'npay'].includes(f.canal)) l.push(['canal', (CANAIS[f.canal] || [f.canal])[0]]);
    if (f.at) l.push(['at', f.at === '-' ? 'Sem responsável' : ((Object.entries(C.membros || {}).find(([e]) => e === f.at) || [, { nome: f.at }])[1].nome || f.at)]);
    if (f.meus) l.push(['meus', 'Meus']); if (f.sla) l.push(['sla', 'Fora do prazo']); if (f.risco) l.push(['risco', 'Em risco']); if (f.pa) l.push(['pa', 'Ação atrasada']);
    return l;
  }
  function listaNova() {
    const el = $('#lst'), h = el && $('.lst-h', el); if (!h || h.querySelector('.cv-fb')) return;
    const h2 = $('h2', h), fl = $('.ar-fl', h), mt = $('.mt', h), tabs = $('.tabs', h);
    /* título com a contagem e o menu de opções */
    const todos = itens(), base = filtrar(todos, true), hoje7 = new Date(Date.now() - 7 * 864e5).toISOString();
    const nAb = base.filter(i => i.etapa !== 'fim').length, sr = base.filter(i => i.etapa !== 'fim' && i.ultimaDe === 'cliente'), nFim = base.filter(i => i.etapa === 'fim' && i.em >= hoje7).length;
    const esp = sr.length ? Math.max(...sr.map(i => minDesde(i.clienteDesde || i.em))) : 0;
    if (h2) {
      const ops = ['#ar-vis', '#ar-lote', '#ar-csv'].map(s => $(s, h2)).filter(Boolean);
      if (ops.length) {
        const mb = D.createElement('div'); mb.className = 'cv-mn-w'; mb.innerHTML = `<button class="ar-ic ${LOTE_ON() ? 'on' : ''}" id="cv-mn" title="Mais opções: visões salvas, selecionar várias e exportar" aria-haspopup="menu">${Ic('maisv')}</button><div class="cv-mn" id="cv-mn-c" role="menu" ${LV.mais ? '' : 'hidden'}></div>`;
        ops[0].before(mb); const c = $('#cv-mn-c', mb);
        ops.forEach(b => { b.classList.add('cv-mi'); b.insertAdjacentHTML('beforeend', `<span>${esc(b.id === 'ar-vis' ? 'Visões salvas' : b.id === 'ar-lote' ? (LOTE_ON() ? 'Parar de selecionar' : 'Selecionar várias') : 'Exportar a lista (CSV)')}</span>`); c.appendChild(b); b.addEventListener('click', () => { LV.mais = false; c.hidden = true; }); });
        $('#cv-mn', mb).onclick = () => { LV.mais = c.hidden; c.hidden = !c.hidden; };
      }
    }
    /* filtros num botão só, com os ativos à vista */
    const at = ativos(), fb = D.createElement('div'); fb.className = 'cv-fb';
    fb.innerHTML = `<button class="cv-fbt ${at.length ? 'on' : ''}" id="cv-fbt" aria-expanded="${LV.fAberto}">${Ic('filtro')}Filtros${at.length ? `<i>${at.length}</i>` : ''}</button>${at.map(([k, n]) => `<span class="cv-fc">${esc(n)}<button data-cvf="${k}" aria-label="Tirar o filtro ${esc(n)}">${Ic('x')}</button></span>`).join('')}${esp ? `<span class="cv-esp" title="Quem espera há mais tempo">Maior espera <b class="${esp >= 60 ? 'bad' : ''}">${minFmt(esp)}</b></span>` : ''}`;
    if (fl) { fl.classList.add('cv-flp'); fl.hidden = !LV.fAberto; fb.appendChild(fl); }
    const busca = $('.busca', h); (busca || h2).insertAdjacentElement(busca ? 'afterend' : 'afterend', fb);
    $('#cv-fbt', fb).onclick = () => { LV.fAberto = !LV.fAberto; if (fl) fl.hidden = !LV.fAberto; $('#cv-fbt', fb).setAttribute('aria-expanded', LV.fAberto); };
    $$('[data-cvf]', fb).forEach(b => b.onclick = () => { const k = b.dataset.cvf; if (k === 'fila') C.f.fila = 'todas'; else if (k === 'canal') C.f.canal = 'todos'; else if (k === 'at') C.f.at = ''; else C.f[k] = false; salvarF(); desenhar(); });
    if (tabs) { $$('[data-et]', tabs).forEach(b => { const n = b.dataset.et === 'abertos' ? nAb : b.dataset.et === 'semresp' ? sr.length : nFim; if (n) b.insertAdjacentHTML('beforeend', `<i class="${b.dataset.et === 'semresp' ? 'r' : ''}">${n}</i>`); }); tabs.classList.add('cv-tabs'); if (busca) busca.before(tabs); }
    if (mt) mt.remove();
    /* cada conversa: prazo, risco e fila à vista; o resto no "+N" */
    const mapa = new Map(todos.map(i => [i.key, i]));
    $$('.it[data-it]', el).forEach(d => { const i = mapa.get(d.dataset.it), l3 = $('.l3', d); if (!i || !l3) return;
      const fica = [], vai = [];
      $$('.pill', l3).forEach(p => { const tx = p.textContent.trim();
        if (i.fila && FILAS[i.fila] && tx === FILAS[i.fila].nome || tx === 'Triagem') { p.remove(); return; }
        if (p.classList.contains('risco')) { p.classList.add('cv-ico'); p.title = p.title || tx; fica.push(p); } else if (/^(Atrasado|Responder em|Esperando|Fora do prazo)/.test(tx) || p.classList.contains('av5')) fica.push(p); else vai.push(p); });
      vai.forEach(p => p.remove());
      const fila = i.fila && FILAS[i.fila] ? `<span class="cv-fl"><i style="background:${FILAS[i.fila].cor}"></i>${esc(FILAS[i.fila].nome)}</span>` : '<span class="cv-fl"><i></i>Triagem</span>';
      l3.insertAdjacentHTML('beforeend', fila + (vai.length ? `<span class="cv-mais" title="${esc(vai.map(p => p.textContent.trim()).join(' · '))}">+${vai.length}</span>` : ''));
      fica.slice(2).forEach(p => p.remove());
    });
  }
  const LOTE_ON = () => !!$('#lst .ar-lt');

  /* =================== FICHA: documentos enviados =================== */
  if (typeof desenharPerfil === 'function') {
    const _p = desenharPerfil;
    desenharPerfil = function () { const r = _p.apply(this, arguments); fx(fichaDocs); return r; };
  }
  function fichaDocs() {
    const el = $('#pf'), i = atual(); if (!el || !i || $('#cv-pfd', el) || i.canal === 'lead') return;
    const l = (i.raw.docsCrm || []).slice().sort((a, b) => String(b.em).localeCompare(String(a.em)));
    const ICT = { imagem: 'img', comprovante: 'recibo', nota: 'nota', contrato: 'contrato', termos: 'doc', privacidade: 'escudo' };
    const s = D.createElement('div'); s.className = 'pf-sec'; s.id = 'cv-pfd';
    s.innerHTML = `<h4>Documentos enviados</h4>${l.length ? `<div class="cv-pfl">${l.slice(0, 6).map(x => `<div>${Ic(ICT[x.tipo] || 'doc')}<span><b>${esc(x.nome)}</b><small>${esc(new Date(x.em).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }))}${x.como === 'pdf' ? ' · PDF' : x.como === 'link' ? ' · link' : ''}${x.por ? ' · ' + esc(String(x.por).split(' ')[0]) : ''}</small></span></div>`).join('')}${l.length > 6 ? `<p class="hint" style="margin:4px 0 0">e mais ${l.length - 6}</p>` : ''}</div>` : '<p class="hint" style="margin:0 0 8px">Nada enviado por aqui ainda.</p>'}
      <button class="btn sec sm" id="cv-pfd-b" style="width:100%">${Ic('doc')}Enviar documento</button>`;
    const secs = $$('.pf-sec', el), emp = secs.find(x => /^\s*Empresa/.test(($('h4', x) || {}).textContent || ''));
    if (emp) emp.after(s); else if (secs.length) secs[secs.length - 1].before(s); else el.appendChild(s);
    $('#cv-pfd-b', s).onclick = () => { if (matchMedia('(max-width:1280px)').matches) fx(alternarPerfil, false); const fim = i.etapa === 'fim' && i.canal === 'sistema'; if (fim) return toast('Atendimento finalizado. Para mandar documentos, use Reabrir.', true); abrirDocumentos(); };
  }

  /* =================== CELULAR: barra das áreas embaixo =================== */
  function barraCelular() {
    let bar = $('#cv-tab'); const nav = $('#nav'); if (!nav) return;
    const bts = $$('[data-ara]', nav); if (!bts.length) return;
    if (!bar) { bar = D.createElement('nav'); bar.id = 'cv-tab'; bar.className = 'cv-tab'; bar.setAttribute('aria-label', 'Áreas do CRM'); D.body.appendChild(bar); }
    bar.innerHTML = bts.map(b => { const sv = b.querySelector('svg'), n = b.querySelector('.n'), nome = (b.textContent || '').replace(n ? n.textContent : '', '').trim();
      return `<button data-cvt="${esc(b.dataset.ara)}" class="${b.classList.contains('on') ? 'on' : ''}">${sv ? sv.outerHTML : ''}<span>${esc(nome)}</span>${n ? `<i class="${n.classList.contains('r') ? 'r' : ''}">${esc(n.textContent)}</i>` : ''}</button>`; }).join('') + `<button data-cvt="-menu">${Ic('maisv')}<span>Menu</span></button>`;
    $$('[data-cvt]', bar).forEach(b => b.onclick = () => { const k = b.dataset.cvt, nv = $('#nav'); if (!nv) return; if (k === '-menu') return nv.classList.toggle('aberto'); nv.classList.toggle('aberto', false); const o = $(`[data-ara="${k}"]`, nv); if (o) o.click(); });
    H.classList.toggle('cv-emchat', !!$('.app.chat'));
  }
  if (typeof desenharNav === 'function') { const _n = desenharNav; desenharNav = function () { const r = _n.apply(this, arguments); fx(barraCelular); return r; }; }
  if (typeof abrir === 'function') { const _a = abrir; abrir = function () { const r = _a.apply(this, arguments); H.classList.toggle('cv-emchat', !!$('.app.chat')); return r; }; }
  D.addEventListener('click', e => { if (e.target.closest('#ch-v')) setTimeout(() => H.classList.toggle('cv-emchat', !!$('.app.chat')), 0); }, true);
  /* no celular, tocar fora do menu aberto fecha o menu; tocar numa área dentro dele também */
  D.addEventListener('click', e => { const nv = $('#nav'); if (!nv || !nv.classList.contains('aberto') || !matchMedia('(max-width:900px)').matches) return; if (e.target.closest('#cv-tab') || e.target.closest('.menu-m')) return; if (!nv.contains(e.target) || e.target.closest('[data-ara]')) nv.classList.toggle('aberto', false); }, true);

  /* =================== VISUAL =================== */
  const css = `
.cv2 .lst-h{padding:14px 14px 10px}.cv2 .lst-h h2{font-size:20px;margin-bottom:10px}
.cv2 .lst-h .busca .inp{border-radius:10px;background:var(--soft);border-color:var(--line2)}.cv2 .lst-h .busca .inp:focus{background:var(--surf,#fff)}
.cv2 .cv-tabs{display:flex;gap:2px;background:var(--soft);border:1px solid var(--line2);border-radius:10px;padding:3px;margin:0 0 10px}
.cv2 .cv-tabs button{flex:1 1 auto;white-space:nowrap;min-width:0;border:0;background:none;border-radius:8px;padding:6px 6px;font-size:12.5px;font-weight:600;color:var(--mut);display:inline-flex;align-items:center;justify-content:center;gap:6px}
.cv2 .cv-tabs button.on{background:var(--surf,#fff);color:var(--txt);box-shadow:0 1px 3px rgba(10,23,51,.1)}.cv2 .cv-tabs i{font-style:normal;font-size:11px;font-weight:700;background:var(--line2);color:var(--mut);border-radius:99px;padding:0 6px;line-height:17px}.cv2 .cv-tabs i.r{background:var(--bad);color:#fff}
.cv-fb{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-top:10px;position:relative}
.cv-fbt{display:inline-flex;align-items:center;gap:6px;border:1px solid var(--line);background:var(--surf,#fff);border-radius:8px;padding:5px 10px;font-size:12.5px;font-weight:600;color:var(--txt)}.cv-fbt svg.i{width:14px;height:14px;color:var(--mut)}.cv-fbt.on{border-color:#C9D8FF;background:var(--pri-s);color:var(--pri-d)}.cv-fbt.on svg.i{color:var(--pri)}.cv-fbt i{font-style:normal;background:var(--pri);color:#fff;border-radius:99px;font-size:10.5px;padding:0 6px;line-height:16px}
.cv-fc{display:inline-flex;align-items:center;gap:2px;background:var(--pri-s);color:var(--pri-d);border-radius:99px;padding:2px 4px 2px 10px;font-size:12px;font-weight:600}.cv-fc button{border:0;background:none;color:inherit;width:20px;height:20px;border-radius:99px;display:inline-flex;align-items:center;justify-content:center;padding:0}.cv-fc button:hover{background:rgba(26,92,255,.14)}.cv-fc svg.i{width:12px;height:12px}
.cv-esp{margin-left:auto;font-size:12px;color:var(--mut)}.cv-esp b{color:var(--txt)}.cv-esp b.bad{color:var(--bad)}
.cv2 .cv-flp{flex-basis:100%;margin:4px 0 0!important;padding:10px;border:1px solid var(--line);border-radius:12px;background:var(--surf,#fff);box-shadow:0 12px 30px rgba(10,23,51,.1)}.cv2 .cv-flp[hidden]{display:none}
.cv-mn-w{position:relative;display:inline-flex}.cv-mn{position:absolute;right:0;top:calc(100% + 6px);z-index:30;min-width:220px;background:var(--surf,#fff);border:1px solid var(--line);border-radius:12px;box-shadow:0 18px 40px rgba(10,23,51,.16);padding:6px;display:flex;flex-direction:column}.cv-mn[hidden]{display:none}
.cv-mn .cv-mi{width:100%!important;height:auto!important;justify-content:flex-start!important;gap:10px;padding:8px 10px!important;border:0!important;border-radius:8px!important;background:none!important;font-size:13px;font-weight:500;color:var(--txt)!important;display:flex!important;align-items:center}.cv-mn .cv-mi:hover{background:var(--hover)!important}.cv-mn .cv-mi.on{color:var(--pri)!important}
.cv2 .lst-b .it{padding:11px 14px;gap:11px;border-bottom:1px solid var(--line2)}.cv2 .lst-b .it .av{width:40px;height:40px;font-size:14px}
.cv2 .it .l1 b{font-size:14px}.cv2 .it .l2{margin-top:1px}.cv2 .it .l2 span{font-size:13px}.cv2 .it .l3{gap:6px;margin-top:6px;align-items:center;flex-wrap:nowrap;overflow:hidden}
.cv2 .it .l3 .pill{font-size:11px;padding:1px 7px;line-height:17px;flex:none}.cv2 .it .l3 .pill svg.i{width:11px;height:11px}
.cv-fl{display:inline-flex;align-items:center;gap:5px;font-size:11.5px;color:var(--mut);white-space:nowrap;min-width:0;overflow:hidden;text-overflow:ellipsis}.cv-fl i{width:7px;height:7px;border-radius:99px;background:#94A3B8;flex:none}
.cv2 .it .l3 .pill.cv-ico{font-size:0;gap:0;padding:1px 5px}.cv2 .it .l3 .pill.cv-ico svg.i{width:12px;height:12px}.cv-fl{flex:0 1 auto}.cv-mais{font-size:11px;font-weight:700;color:var(--mut);background:var(--line2);border-radius:99px;padding:0 6px;line-height:17px;flex:none;cursor:help}
.cv2 .ch-h{min-height:62px;gap:12px}.cv2 .ch-h .nm b{font-size:15.5px}.cv2 .ch-h .nm span{font-size:12.5px}
.cv2 .ch-acoes{gap:6px}.cv2 .ch-acoes select.inp{width:auto;max-width:170px;border-radius:99px;padding:6px 30px 6px 12px;font-size:12.5px;font-weight:600;background-color:var(--soft)}
.cv2 .ch-b{background-color:var(--bg);background-image:none;padding:22px max(18px,6%)}
.cv2 .m{max-width:min(68%,560px);border-radius:16px;padding:9px 13px 6px;box-shadow:0 1px 2px rgba(10,23,51,.08);font-size:14px;line-height:1.5;border-top-left-radius:6px}
.cv2 .m.eu{border-radius:16px;border-top-right-radius:6px;box-shadow:0 2px 8px rgba(26,92,255,.18)}.cv2 .m.bot{border-radius:16px;border-top-right-radius:6px;background:#EEF1FB}
.cv2 .m.sis{box-shadow:none}.cv2 .m .fx{border-radius:10px;margin-top:6px;max-width:260px}
.cv2 .cp{padding:8px 14px 12px;position:relative}.cv2 .cp-t{gap:2px;margin-bottom:6px;flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none}.cv2 .cp-t::-webkit-scrollbar{display:none}
.cv2 .cp-t .ferr{border:0;background:none;border-radius:8px;padding:6px 9px;font-size:12.5px;color:var(--mut);flex:none}.cv2 .cp-t .ferr:hover{background:var(--hover);color:var(--txt)}.cv2 .cp-t .ferr.on,.cv2 .cp-t .cv-b.on{background:var(--pri-s);color:var(--pri-d)}.cv2 .cp-t .ferr.on svg.i,.cv2 .cp-t .cv-b.on svg.i{color:var(--pri)}
.cv2 .cp-t #cp-n.on{background:#FFF4D6;color:#8A6100}.cv2 .cp-t .cv-esc{display:none!important}
.cv2 .cp-r{border-radius:14px;background:var(--surf,#fff)}
.cv2 .cp{container-type:inline-size;container-name:cvcp}@container cvcp (max-width:640px){.cv2 .cp-t #cp-ia,.cv2 .cp-t #cp-n,.cv2 .cp-t #ar-mais,.cv2 .cp-t #cp-ax{font-size:0;gap:0;padding:6px 8px}}@container cvcp (max-width:430px){.cv2 .cp-t .cv-b span{display:none}.cv2 .cp-t .cv-b{padding:6px 8px}}
.cv-pn{position:absolute;left:12px;right:12px;bottom:calc(100% + 6px);z-index:25;background:var(--surf,#fff);border:1px solid var(--line);border-radius:16px;box-shadow:0 22px 60px rgba(10,23,51,.22);max-height:min(560px,calc(100vh - 140px));display:flex;flex-direction:column;overflow:hidden}
.cv-pn-b{padding:12px 14px 12px;overflow:auto;display:flex;flex-direction:column;gap:10px;min-height:0}.cv-pn-b>*{flex:none}.cv-pn{container-type:inline-size;container-name:cvpn}.cv-lin{display:flex;gap:8px;align-items:center}.cv-lin .cv-busca{flex:1;min-width:0}@container cvpn (max-width:520px){.cv-pg{flex-wrap:wrap}.cv-pg .cv-da{width:100%;padding-left:44px;justify-content:flex-start}.cv-lin{flex-wrap:wrap}.cv-lin .cv-busca{flex-basis:100%}}
.cv-pn-h{display:flex;align-items:center;gap:8px}.cv-pn-h b{display:inline-flex;align-items:center;gap:8px;font-size:15px;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.cv-pn-h b svg.i{width:18px;height:18px;color:var(--pri)}.cv-pn-h .sp,.cv-pn-a .sp{flex:1}
.cv-x{width:32px;height:32px;border-radius:8px;border:0;background:none;color:var(--mut);display:inline-flex;align-items:center;justify-content:center;flex:none}.cv-x:hover{background:var(--hover);color:var(--txt)}.cv-x svg.i{width:17px;height:17px}
.cv-busca{display:flex;align-items:center;gap:8px;border:1px solid var(--line);border-radius:10px;padding:0 10px;background:var(--soft)}.cv-busca:focus-within{border-color:var(--pri);box-shadow:0 0 0 3px var(--pri-s);background:var(--surf,#fff)}.cv-busca svg.i{width:16px;height:16px;color:var(--mut)}.cv-busca input{flex:1;border:0;background:none;outline:none;padding:9px 0;min-width:0}
.cv-cats{display:flex;gap:6px;overflow-x:auto;scrollbar-width:thin;padding-bottom:2px;flex:none}.cv-cats button{flex:none;border:1px solid var(--line);background:var(--surf,#fff);border-radius:99px;padding:4px 11px;font-size:12.5px;font-weight:600;color:var(--mut)}.cv-cats button.on{background:var(--ink,#0A1733);border-color:var(--ink,#0A1733);color:#fff}
.cv-rl{display:flex;flex-direction:column;gap:4px;overflow:auto;max-height:300px;min-height:60px}
.cv-ri{border:1px solid var(--line2);border-radius:12px;padding:9px 11px;cursor:pointer;background:var(--surf,#fff)}.cv-ri:hover,.cv-ri.on{border-color:#C9D8FF;background:var(--pri-s)}
.cv-ri-h{display:flex;align-items:center;gap:8px}.cv-ri-h b{font-size:13.5px;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.cv-ri-h code{font-size:12px;color:var(--pri);font-family:inherit;font-weight:600}.cv-tg{margin-left:auto;font-size:11px;color:var(--mut);background:var(--line2);border-radius:99px;padding:1px 8px;white-space:nowrap}
.cv-ri p{margin:4px 0 0;font-size:12.5px;color:var(--mut);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;white-space:pre-line}
.cv-ed{width:28px;height:28px;border:0;background:none;border-radius:7px;color:var(--mut);display:inline-flex;align-items:center;justify-content:center;flex:none;cursor:pointer}.cv-ed:hover{background:var(--surf,#fff);color:var(--pri)}.cv-ed svg.i{width:15px;height:15px}
.cv-pn-f{font-size:12px;color:var(--mut)}.cv-pn-f kbd,.cv-sug kbd{font:inherit;font-size:11px;border:1px solid var(--line);border-bottom-width:2px;border-radius:5px;padding:0 5px;background:var(--soft)}
.cv-vz{padding:18px 10px;text-align:center;color:var(--mut);font-size:13px;display:flex;flex-direction:column;align-items:center;gap:10px}.cv-vz.sm{padding:8px 10px;text-align:left;align-items:flex-start}
.cv-av{margin:0;font-size:12.5px;background:var(--warn-s);color:var(--warn);border-radius:10px;padding:8px 11px}
.cv-g2{display:grid;grid-template-columns:1fr 1fr;gap:10px}.cv-pn .fld{margin:0}.cv-pn .fld label{display:block;font-size:12.5px;font-weight:600;margin-bottom:4px;color:var(--mut)}
.cv-pre{display:flex;align-items:center;border:1px solid var(--line);border-radius:var(--rs);background:var(--surf,#fff)}.cv-pre span{padding-left:10px;color:var(--pri);font-weight:700}.cv-pre .inp{border:0;box-shadow:none!important;padding-left:4px}
.cv-vars{display:flex;flex-wrap:wrap;gap:6px;align-items:center}.cv-vars span{font-size:12px;color:var(--mut)}.cv-vars button{border:1px dashed #A9BEF5;background:var(--pri-s);color:var(--pri-d);border-radius:99px;padding:3px 10px;font-size:12px;font-weight:600}
.cv-prev{border-radius:12px;background:var(--soft);border:1px solid var(--line2);padding:8px 12px}.cv-prev small{display:block;font-size:11px;font-weight:700;color:var(--mut);text-transform:uppercase;letter-spacing:.05em;margin-bottom:4px}.cv-prev div{white-space:pre-wrap;font-size:13px;max-height:110px;overflow:auto}
.cv-pn-a{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.cv-grade{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:10px;overflow:auto;max-height:320px;padding:2px}
.cv-im{position:relative;border:1px solid var(--line);border-radius:12px;background:var(--surf,#fff);padding:0;overflow:hidden;text-align:left;display:flex;flex-direction:column}.cv-im:hover{border-color:var(--pri);box-shadow:0 6px 18px rgba(26,92,255,.15)}
.cv-im img{width:100%;aspect-ratio:1;object-fit:cover;display:block;background:var(--soft)}.cv-im span{font-size:12.5px;font-weight:600;padding:7px 9px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.cv-im .cv-ed{position:absolute;top:6px;right:6px;background:rgba(255,255,255,.92);box-shadow:0 1px 4px rgba(0,0,0,.15)}
.cv-iv{display:grid;grid-template-columns:minmax(0,220px) minmax(0,1fr);gap:14px;align-items:start}.cv-iv img{width:100%;border-radius:12px;border:1px solid var(--line2);background:var(--soft)}.cv-iv>div{display:flex;flex-direction:column;gap:10px}
.cv-h5{margin:4px 0 0;font-size:11px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--mut)}
.cv-dl{display:flex;flex-direction:column;border:1px solid var(--line2);border-radius:12px;overflow:hidden}
.cv-di{display:flex;align-items:center;gap:10px;padding:9px 11px;border-bottom:1px solid var(--line2);background:var(--surf,#fff)}.cv-di:last-child{border-bottom:0}.cv-di>div:not(.cv-da){flex:1;min-width:0}.cv-di b{display:block;font-size:13.5px}.cv-di small{display:block;font-size:12px;color:var(--mut)}
.cv-dic{width:34px;height:34px;border-radius:9px;background:var(--pri-s);color:var(--pri);display:inline-flex;align-items:center;justify-content:center;flex:none}.cv-dic svg.i{width:18px;height:18px}
.cv-da{display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end}.cv-di .btn svg.i{width:15px;height:15px}
.cv-empc{display:flex;align-items:center;gap:10px;background:var(--soft);border:1px solid var(--line2);border-radius:12px;padding:9px 11px}.cv-empc>svg.i{width:20px;height:20px;color:var(--pri)}.cv-empc div{flex:1;min-width:0}.cv-empc b{display:block}.cv-empc small{color:var(--mut);font-size:12px}
.cv-emp{display:flex;flex-direction:column;gap:4px;max-height:220px;overflow:auto}.cv-emp button{display:flex;align-items:center;gap:10px;border:1px solid var(--line2);background:var(--surf,#fff);border-radius:10px;padding:8px 10px;text-align:left}.cv-emp button:hover{border-color:var(--pri);background:var(--pri-s)}.cv-emp svg.i{width:18px;height:18px;color:var(--pri)}.cv-emp b{display:block;font-size:13.5px}.cv-emp small{font-size:12px;color:var(--mut)}
.cv-anx{display:flex;align-items:center;gap:10px;border:1px solid var(--line2);border-radius:12px;padding:9px 11px;background:var(--soft)}.cv-anx svg.i{width:22px;height:22px;color:var(--bad)}.cv-anx span{font-weight:600;font-size:13.5px}.cv-anx small{display:block;font-weight:400;color:var(--mut);font-size:12px}
.cv-sug .sug-i span em{font-style:normal;font-size:11px;color:var(--mut);background:var(--line2);border-radius:99px;padding:0 7px;margin-left:8px;font-weight:500}.cv-sx{display:flex!important;align-items:center;gap:8px;color:var(--pri)}.cv-sx span{color:var(--pri)!important}.cv-sx svg.i{width:15px;height:15px}.cv-sx kbd{margin-left:auto}
.cv-pfl{display:flex;flex-direction:column;gap:8px;margin-bottom:10px}.cv-pfl>div{display:flex;gap:10px;align-items:flex-start}.cv-pfl svg.i{width:16px;height:16px;color:var(--pri);margin-top:2px;flex:none}.cv-pfl b{display:block;font-size:13px;font-weight:600}.cv-pfl small{font-size:12px;color:var(--mut)}
@media (max-width:700px){.cv-iv{grid-template-columns:1fr}.cv-iv img{max-height:220px;object-fit:contain}.cv-g2{grid-template-columns:1fr}.cv-pn{left:6px;right:6px;max-height:calc(100vh - 120px)}.cv-di{flex-wrap:wrap}.cv-da{width:100%;justify-content:flex-start}}
.cv-tab{display:none}@media (max-width:900px){.cv-tab{display:flex;position:fixed;left:0;right:0;bottom:0;z-index:44;background:var(--surf,#fff);border-top:1px solid var(--line);padding:4px 4px calc(4px + env(safe-area-inset-bottom));box-shadow:0 -6px 20px rgba(10,23,51,.06)}.cv-tab button{flex:1;min-width:0;border:0;background:none;display:flex;flex-direction:column;align-items:center;gap:2px;padding:6px 2px;font-size:10.5px;font-weight:600;color:var(--mut);position:relative;border-radius:10px}.cv-tab button svg{width:21px;height:21px}.cv-tab button.on{color:var(--pri)}.cv-tab button span{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.cv-tab i{position:absolute;top:2px;left:calc(50% + 6px);font-style:normal;font-size:10px;font-weight:700;background:var(--mut);color:#fff;border-radius:99px;padding:0 5px;line-height:15px}.cv-tab i.r{background:var(--bad)}html.cv-emchat .cv-tab{display:none}html:not(.cv-emchat) .app.ar{height:calc(100dvh - 60px)}}@media (max-width:900px){.app.ar,.app.ar.sem-pf,.app.ar.npv,.app.ar.arv,.app.ar.ctv{grid-template-columns:minmax(0,1fr)!important}.app.ar>.nav:not(.aberto){display:none!important}.app.ar>.nav.aberto{display:flex!important;position:fixed;inset:0 20% 0 0;z-index:45;box-shadow:20px 0 50px rgba(0,0,0,.3);overflow:auto}.cv2 .lst-h h2{flex-wrap:wrap}.cv2 .ch-acoes select.inp{max-width:120px}.cv2 .m{max-width:85%}}
html.ar-esc .cv-pn,html.ar-esc .cv-mn,html.ar-esc .cv2 .cv-flp,html.ar-esc .cv-ri,html.ar-esc .cv-di,html.ar-esc .cv-im,html.ar-esc .cv-emp button,html.ar-esc .cv-cats button:not(.on),html.ar-esc .cv-fbt:not(.on){background:var(--surf);border-color:var(--line)}
html.ar-esc .cv2 .m.bot{background:#1B2752}html.ar-esc .cv-im .cv-ed{background:rgba(17,26,51,.92)}html.ar-esc .cv-cats button.on{background:var(--pri);border-color:var(--pri)}html.ar-esc .cv2 .cp-t #cp-n.on{background:#2E2710;color:#F3D28A}
`;
  const st = D.createElement('style'); st.id = 'crm-conversas-21dez-css'; st.textContent = css; D.head.appendChild(st);

  /* se o CRM já está aberto quando este arquivo chega, redesenha */
  try { if (C.user && $('#root .app')) desenhar(); } catch (e) { self.__eng && __eng(e); }
})();
