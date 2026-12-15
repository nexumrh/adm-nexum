/* =====================================================================
   CRM > Contratos: contratos assinados do NEXUM RH, DATACON e NexumCell.
   Lista o que foi assinado (site de vendas, cadastros, CRM e WhatsApp), baixa o PDF,
   reenvia a cópia por e-mail e cria links de assinatura para mandar ao cliente.
   Tudo passa pelo servidor do NEXUM RH (rotas /api/contrato/...).
   ===================================================================== */
(function () {
  const CT = { lista: null, links: [], f: 'todos', q: '', erro: '' };
  const SIS = { rh: 'NEXUM RH', datacon: 'DATACON', nexumcell: 'NexumCell' };
  const CAN = { site: 'Site', crm: 'CRM', whatsapp: 'WhatsApp' };
  const ICT = { doc: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M8 13h8M8 17h8"/>', baixar: '<path d="M12 3v12M7 10l5 5 5-5M5 21h14"/>', mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>', copiar: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1"/>', recarregar: '<path d="M21 12a9 9 0 1 1-2.6-6.4L21 8"/><path d="M21 3v5h-5"/>' };
  const Ic = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${ICT[n] || ''}</svg>`;
  const st = document.createElement('style');
  st.textContent = `.app.ctv{grid-template-columns:248px minmax(0,1fr)}.ctw{min-width:0;height:100vh;overflow:auto;background:var(--bg);padding:18px 22px 40px}
.ctw h2{display:flex;align-items:center;gap:8px;margin:0 0 4px;font-size:20px}.ctw .hint{margin:0 0 14px}.ct-bar{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-bottom:14px}.ct-bar .tabs{margin:0;flex:0 1 420px}.ct-bar .busca{flex:1 1 220px}
.ct-sec{background:#fff;border:1px solid var(--line);border-radius:12px;margin-bottom:16px;overflow:hidden}.ct-sec h3{margin:0;padding:12px 16px;font-size:15px;border-bottom:1px solid var(--line)}
.ct-i{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:10px;align-items:center;padding:12px 16px;border-bottom:1px solid var(--line)}.ct-i:last-child{border-bottom:0}.ct-i b{display:block}.ct-i .s{font-size:12.5px;color:var(--mut)}
.ct-ac{display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end}.ct-tg{display:inline-block;font-size:11px;font-weight:700;border-radius:999px;padding:2px 8px;background:var(--soft);color:var(--mut);margin-right:4px}
.ct-tg.ok{background:#E9F8EF;color:#15803D}.ct-tg.ruim{background:var(--bad-s);color:var(--bad)}.ct-tg.esp{background:var(--warn-s);color:var(--warn)}.ct-v{padding:26px 16px;text-align:center;color:var(--mut)}
@media(max-width:900px){.app.ctv{grid-template-columns:1fr}.ctw{height:auto;min-height:100vh;padding:14px}.ct-i{grid-template-columns:1fr}.ct-ac{justify-content:flex-start}}`;
  document.head.appendChild(st);

  async function api(rota, d = {}) {
    const r = await fetch(`${NEXUM_IA_URL}/api/contrato/${rota}`, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + await token() }, body: JSON.stringify(d) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error((j.error && j.error.message) || j.erro || (r.status === 404 ? 'O servidor ainda não tem a parte de contratos. Cole o servidor novo no Cloudflare.' : 'Erro ' + r.status));
    return j;
  }
  const dt = s => s ? new Date(s).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '';
  const docF = d => { d = String(d || '').replace(/\D/g, ''); return d.length === 14 ? d.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, '$1.$2.$3/$4-$5') : d.length === 11 ? d.replace(/^(\d{3})(\d{3})(\d{3})(\d{2})$/, '$1.$2.$3-$4') : d; };
  function situacaoEmail(x) {
    const s = x.emailStatus || '';
    if (s === 'enviado') return ['ok', 'E-mail enviado'];
    if (s === 'sem-config') return ['ruim', 'E-mail não saiu: falta configurar o Brevo no servidor'];
    if (s === 'falhou') return ['ruim', 'E-mail não saiu' + (x.emailErro ? ': ' + x.emailErro : '')];
    if (Date.now() - Date.parse(x.aceiteEm || 0) > 120000) return ['ruim', 'E-mail não saiu'];
    return ['esp', 'Enviando e-mail'];
  }
  async function carregar() {
    try { const r = await api('lista'); CT.lista = r.assinados || []; CT.links = r.links || []; CT.erro = ''; }
    catch (e) { CT.erro = e.message; if (!CT.lista) CT.lista = []; }
    desenharLista();
  }
  window.desenharContratos = function () {
    const el = $('#ct'); if (!el) return;
    el.innerHTML = `<h2><button class="ib menu-m" id="ct-menu" aria-label="Menu">${I('menu')}</button>${Ic('doc')}Contratos</h2>
      <p class="hint">Contratos assinados do NEXUM RH, DATACON e NexumCell. Cada assinatura gera o PDF e manda a cópia para o e-mail do cliente.</p>
      <div class="ct-bar"><div class="tabs">${[['todos', 'Todos'], ['rh', 'NEXUM RH'], ['datacon', 'DATACON'], ['nexumcell', 'NexumCell']].map(([k, n]) => `<button data-ctf="${k}" class="${CT.f === k ? 'on' : ''}">${n}</button>`).join('')}</div>
      <div class="busca">${I('busca')}<input class="inp" id="ct-q" placeholder="Buscar por nome, CNPJ ou e-mail" value="${esc(CT.q)}"></div>
      <button class="btn sec" id="ct-rl" title="Atualizar">${Ic('recarregar')}Atualizar</button><button class="btn" id="ct-novo">${I('mais')}Mandar contrato para assinar</button></div>
      <div id="ct-b"><div class="ct-v">Carregando...</div></div>`;
    $('#ct-menu').onclick = () => $('#nav').classList.toggle('aberto');
    $$('[data-ctf]', el).forEach(b => b.onclick = () => { CT.f = b.dataset.ctf; $$('[data-ctf]', el).forEach(x => x.classList.toggle('on', x === b)); desenharLista(); });
    $('#ct-q').oninput = e => { CT.q = e.target.value; desenharLista(); };
    $('#ct-rl').onclick = () => { $('#ct-b').innerHTML = '<div class="ct-v">Carregando...</div>'; carregar(); };
    $('#ct-novo').onclick = () => novoLink();
    if (CT.lista) desenharLista();
    carregar();
  };
  function desenharLista() {
    const b = $('#ct-b'); if (!b || !CT.lista) return;
    const q = CT.q.trim().toLowerCase(), qd = q.replace(/\D/g, '');
    const bate = c => !q || [c.nome, c.responsavel, c.email].some(v => String(v || '').toLowerCase().includes(q)) || (qd.length >= 3 && String(c.doc || '').includes(qd));
    const as = CT.lista.filter(x => (CT.f === 'todos' || x.sistema === CT.f) && bate(x.contratante || {}));
    const lk = CT.links.filter(x => (CT.f === 'todos' || x.sistema === CT.f) && bate(x.contratante || {}));
    const erro = CT.erro ? `<div class="ct-sec"><div class="ct-v" style="color:var(--bad)">${esc(CT.erro)}</div></div>` : '';
    b.innerHTML = erro + (lk.length ? `<div class="ct-sec"><h3>Esperando assinatura (${lk.length})</h3>${lk.map(x => `<div class="ct-i"><div><b>${esc(x.contratante.nome)}</b><div class="s"><span class="ct-tg">${esc(SIS[x.sistema] || x.sistema)}</span>${esc(docF(x.contratante.doc))} · ${esc(x.contratante.email)} · vale até ${esc(dt(x.validoAte))}${x.criadoPor ? ' · por ' + esc(x.criadoPor) : ''}</div></div>
      <div class="ct-ac"><button class="btn sec sm" data-ctcp="${esc(x.token)}">${Ic('copiar')}Copiar link</button><button class="btn ghost sm" data-ctcx="${esc(x.token)}">${I('x')}Cancelar</button></div></div>`).join('')}</div>` : '')
      + `<div class="ct-sec"><h3>Assinados (${as.length})</h3>${as.length ? as.map(x => { const [k, t] = situacaoEmail(x), ult = (x.envios || []).slice(-1)[0]; return `<div class="ct-i"><div><b>${esc(x.contratante.nome)}</b><div class="s"><span class="ct-tg">${esc(SIS[x.sistema] || x.sistema)}</span><span class="ct-tg">${esc(CAN[x.canal] || x.canal)}</span><span class="ct-tg ${k}">${esc(t)}</span></div>
      <div class="s">${esc(docF(x.contratante.doc))} · ${esc(x.contratante.email)} · assinado em ${esc(dt(x.aceiteEm))}${x.assinadoPor ? ' por ' + esc(x.assinadoPor) : ''} · versão ${esc(x.versao || '')}${x.plano ? ' · ' + esc(x.plano) : ''}${ult ? ' · reenviado em ' + esc(dt(ult.em)) + ' para ' + esc(ult.para) : ''}</div></div>
      <div class="ct-ac"><button class="btn sec sm" data-ctpdf="${esc(x.id)}">${Ic('baixar')}PDF</button><button class="btn sec sm" data-ctre="${esc(x.id)}">${Ic('mail')}Reenviar</button></div></div>`; }).join('') : `<div class="ct-v">${CT.q || CT.f !== 'todos' ? 'Nada encontrado com esse filtro.' : 'Nenhum contrato assinado ainda.'}</div>`}</div>`;
    $$('[data-ctpdf]', b).forEach(x => x.onclick = () => baixar(x.dataset.ctpdf, x));
    $$('[data-ctre]', b).forEach(x => x.onclick = () => reenviar(CT.lista.find(c => c.id === x.dataset.ctre)));
    $$('[data-ctcp]', b).forEach(x => x.onclick = () => { const l = CT.links.find(c => c.token === x.dataset.ctcp); copiar(l && l.link); });
    $$('[data-ctcx]', b).forEach(x => x.onclick = async () => { if (!confirm('Cancelar este link de assinatura? Quem abrir depois vai ver que venceu.')) return; try { await api('cancelar-link', { t: x.dataset.ctcx }); toast('Link cancelado.'); carregar(); } catch (e) { toast(e.message, true); } });
  }
  function copiar(t) { if (!t) return; (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => toast('Link copiado.')).catch(() => prompt('Copie o link:', t)); }
  async function baixar(id, bt) {
    bt.disabled = true;
    try {
      const r = await api('pdf', { id }), bin = atob(r.b64), u8 = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
      const url = URL.createObjectURL(new Blob([u8], { type: 'application/pdf' })), a = document.createElement('a');
      a.href = url; a.download = r.nome || 'contrato.pdf'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 30000);
    } catch (e) { toast(e.message, true); }
    bt.disabled = false;
  }
  function reenviar(x) {
    if (!x) return;
    modal('Reenviar contrato por e-mail', `<p class="hint" style="margin-top:0">Manda de novo a cópia em PDF do contrato de <b>${esc(x.contratante.nome)}</b>.</p>
      <div class="fld"><label for="ct-pa">E-mail</label><input class="inp" id="ct-pa" type="email" value="${esc(x.contratante.email)}"></div>`,
      { foot: `<button class="btn sec" data-close>Voltar</button><button class="btn" id="ct-env">${Ic('mail')}Reenviar</button>`, onMount: m => {
        $('#ct-env', m).onclick = async e => { e.target.disabled = true; try { const r = await api('reenviar', { id: x.id, para: $('#ct-pa', m).value.trim() }); fechar(); toast('Contrato reenviado para ' + r.para + '.'); carregar(); } catch (er) { toast(er.message, true); e.target.disabled = false; } };
      } });
  }
  function novoLink(pre = {}) {
    modal('Mandar contrato para assinar', `<p class="hint" style="margin-top:0">O cliente recebe um link, confere os dados, lê o contrato e assina com o nome. A cópia em PDF vai para o e-mail abaixo e o contrato aparece aqui.</p>
      <div class="fld"><label for="ct-s">Sistema</label><select class="inp" id="ct-s">${opts([['rh', 'NEXUM RH'], ['datacon', 'DATACON'], ['nexumcell', 'NexumCell']], pre.sistema || 'rh')}</select></div>
      <div class="fld"><label for="ct-n">Razão social ou nome</label><input class="inp" id="ct-n" maxlength="150" value="${esc(pre.nome || '')}"></div>
      <div class="fld"><label for="ct-d">CNPJ ou CPF</label><input class="inp" id="ct-d" inputmode="numeric" maxlength="18" value="${esc(pre.doc || '')}"></div>
      <div class="fld"><label for="ct-r">Responsável</label><input class="inp" id="ct-r" maxlength="120" value="${esc(pre.responsavel || '')}"></div>
      <div class="fld"><label for="ct-e">E-mail para receber o contrato</label><input class="inp" id="ct-e" type="email" maxlength="120" value="${esc(pre.email || '')}"></div>
      <div class="fld"><label for="ct-w">WhatsApp com DDD</label><input class="inp" id="ct-w" inputmode="tel" maxlength="20" value="${esc(pre.whatsapp || '')}"></div>
      <div class="fld"><label for="ct-p">Plano combinado</label><input class="inp" id="ct-p" maxlength="120" placeholder="Ex.: Profissional, 25 funcionários" value="${esc(pre.plano || '')}"></div>
      <div class="fld"><label for="ct-dd">O link vale por</label><select class="inp" id="ct-dd">${opts([['3', '3 dias'], ['7', '7 dias'], ['15', '15 dias'], ['30', '30 dias']], '7')}</select></div>
      <label class="row"><input type="checkbox" id="ct-wa" ${pre.whatsapp ? 'checked' : ''}> Mandar o link pelo WhatsApp da NEXUM</label>`,
      { foot: `<button class="btn sec" data-close>Voltar</button><button class="btn" id="ct-cr">${I('link')}Criar link</button>`, onMount: m => {
        $('#ct-cr', m).onclick = async e => {
          e.target.disabled = true;
          const v = id => $(id, m).value.trim();
          try {
            const r = await api('link', { sistema: v('#ct-s'), plano: v('#ct-p'), dias: v('#ct-dd'), enviarWhats: $('#ct-wa', m).checked, contratante: { nome: v('#ct-n'), doc: v('#ct-d'), responsavel: v('#ct-r'), email: v('#ct-e'), whatsapp: v('#ct-w') } });
            modal('Link de assinatura criado', `<p class="hint" style="margin-top:0">${r.whats === 'na fila' ? 'O link foi para a fila do WhatsApp da NEXUM. ' : r.whats === 'falhou' ? 'O WhatsApp não aceitou agora: mande a mensagem abaixo por outro caminho. ' : ''}Mensagem pronta para o cliente:</p>
              <textarea class="inp" id="ct-msg" rows="5" readonly>${esc(r.mensagem)}</textarea>`, { foot: `<button class="btn sec" data-close>Fechar</button><button class="btn" id="ct-cpm">${Ic('copiar')}Copiar mensagem</button>`, onMount: m2 => { $('#ct-cpm', m2).onclick = () => copiar(r.mensagem); } });
            carregar();
          } catch (er) { toast(er.message, true); e.target.disabled = false; }
        };
      } });
  }
  window.ctNovoContrato = novoLink;
})();
