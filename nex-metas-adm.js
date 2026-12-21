/* =====================================================================
   Painel do Dono (15/12): NEX > Metas da equipe
   A proprietária define a meta do mês de cada pessoa da equipe da NEXUM e ela aparece na hora no app NEX.
   Vendas de planos, vagas e atendimento continuam no conector; as metas extras (avaliações no CRM, valor
   vendido, Recrutamento, retornos e meta livre) ficam no Firestore (nexMetas) e são medidas pelo nex-metas.js.
   Substitui a tela vNexM68 (Metas e comissões NEX) e põe o NEX em um grupo próprio no menu.
   ===================================================================== */
(function () {
  try { const n = NAV.find(x => x[0] === 'nexm'); if (n) n[1] = 'Metas da equipe'; } catch (e) { }
  try { MENU_GRUPOS.forEach(g => { const i = g[1].indexOf('nexm'); if (i >= 0) g[1].splice(i, 1); }); if (!MENU_GRUPOS.some(g => g[0] === 'NEX (EQUIPE)')) MENU_GRUPOS.splice(1, 0, ['NEX (EQUIPE)', ['nexm']]); } catch (e) { }
  try { const sec = document.querySelector('.side .nav-sec[data-g="PLATAFORMA"]'), b = sec && sec.querySelector('button[data-v="nexm"]'); if (b) { b.parentNode.removeChild(b); document.querySelector('.side .nav').appendChild(b); agruparMenu(); } } catch (e) { }
  try { const bt = document.querySelector('.side button[data-v="nexm"]'); if (bt && bt.lastChild && bt.lastChild.nodeType === 3) bt.lastChild.textContent = 'Metas da equipe'; } catch (e) { }

  const css = document.createElement('style');
  css.textContent = `.nxm-p{border:1px solid var(--line,#E3E7F1);border-radius:16px;padding:16px;margin-top:12px;background:var(--card,#fff)}
  .nxm-h{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-bottom:10px}.nxm-h b{font-size:15.5px}.nxm-av{width:34px;height:34px;border-radius:50%;display:grid;place-items:center;color:#fff;font-weight:700;font-size:13px;background:#1A5CFF;flex:none}
  .nxm-t{width:100%;border-collapse:collapse}.nxm-t th{font-size:11.5px;font-weight:600;color:var(--mut,#667085);text-align:left;padding:6px 8px;border-bottom:1px solid var(--line,#E3E7F1);white-space:nowrap}
  .nxm-t td{padding:7px 8px;border-bottom:1px solid var(--line2,#F0F2F7);vertical-align:middle;font-size:13.5px}.nxm-t tr:last-child td{border-bottom:0}.nxm-t .inp{width:96px;padding:6px 8px}.nxm-t .inp.w{width:170px}
  .nxm-bar{display:flex;align-items:center;gap:8px;min-width:120px}.nxm-bar i{flex:1;height:7px;border-radius:9px;background:#EEF1F6;overflow:hidden;display:block}.nxm-bar s{display:block;height:100%;border-radius:9px;background:#1A5CFF}.nxm-bar b{font-size:12px;min-width:36px;text-align:right}
  .nxm-tp{font-size:11.5px;color:var(--mut,#667085)}.nxm-x{border:0;background:none;color:var(--mut,#667085);cursor:pointer;padding:4px;border-radius:8px}.nxm-x:hover{background:#FEE4E2;color:#B42318}
  .nxm-add{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-top:10px}.nxm-ok{position:sticky;bottom:0;z-index:5;background:var(--card,#fff);border-top:1px solid var(--line,#E3E7F1);margin:14px -16px -16px;padding:12px 16px;border-radius:0 0 16px 16px;display:flex;gap:10px;align-items:center;flex-wrap:wrap}
  .nxm-sc{overflow-x:auto}.nxm-hero{background:linear-gradient(125deg,#071431,#0E2361 55%,#1A4BD6);color:#fff;border-radius:18px;padding:18px 20px;display:flex;gap:16px;align-items:center;flex-wrap:wrap;margin-bottom:14px}
  .nxm-hero h2{margin:0 0 4px;color:#fff}.nxm-hero p{margin:0;color:#C9D6F2;font-size:13.5px;max-width:640px}.nxm-hero .btn.sec{background:rgba(255,255,255,.12);color:#fff;border-color:rgba(255,255,255,.25)}
  .nxm-mes{display:flex;align-items:center;gap:6px;flex:none}.nxm-mes>label{font-size:12px;font-weight:600;color:#C9D6F2;margin-right:2px}
  .nxm-mes select{appearance:none;-webkit-appearance:none;min-width:168px;min-height:38px;padding:7px 30px 7px 12px;border-radius:10px;border:1px solid rgba(255,255,255,.3);background:rgba(255,255,255,.12) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%23fff' stroke-width='2.4' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E") no-repeat right 10px center;color:#fff;font:inherit;font-size:13.5px;font-weight:600;cursor:pointer}
  .nxm-mes select:hover{border-color:rgba(255,255,255,.5)}.nxm-mes select:focus-visible{outline:2px solid #fff;outline-offset:2px}.nxm-mes option{color:#101828;background:#fff}
  .nxm-mes button{width:34px;height:38px;display:grid;place-items:center;border-radius:10px;border:1px solid rgba(255,255,255,.25);background:rgba(255,255,255,.12);color:#fff;cursor:pointer;padding:0}
  .nxm-mes button:hover:not(:disabled){background:rgba(255,255,255,.22)}.nxm-mes button:disabled{opacity:.35;cursor:default}.nxm-mes button svg{width:16px;height:16px}
  .nxm-rg{border:1px solid var(--line,#E3E7F1);border-radius:18px;background:var(--card,#fff);margin-top:16px;overflow:hidden;box-shadow:0 1px 2px rgba(16,24,40,.04)}
  .nxm-rg-h{display:flex;gap:14px;align-items:flex-start;padding:20px 22px 16px;border-bottom:1px solid var(--line,#E3E7F1);flex-wrap:wrap}
  .nxm-rg-h h2{margin:0 0 3px;font-size:17px}.nxm-rg-h p{margin:0;color:var(--mut,#667085);font-size:13.5px;max-width:620px}
  .nxm-ic{width:40px;height:40px;border-radius:12px;display:grid;place-items:center;flex:none;background:#EEF3FF;color:#1A5CFF}.nxm-ic svg{width:20px;height:20px}
  .nxm-rg-b{padding:18px 22px;display:grid;gap:14px}
  .nxm-base{display:flex;gap:12px;align-items:center;padding:12px 14px;border-radius:14px;background:#F6F8FC;border:1px solid var(--line,#E3E7F1);font-size:13.5px;flex-wrap:wrap}
  .nxm-base b{font-size:15px}.nxm-base .nxm-ic{width:34px;height:34px;border-radius:10px;background:#E7F8EF;color:#0E9F5B}.nxm-base .nxm-ic svg{width:18px;height:18px}
  .nxm-g{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}@media(max-width:1100px){.nxm-g{grid-template-columns:1fr 1fr}}@media(max-width:720px){.nxm-g{grid-template-columns:1fr}}
  .nxm-c{border:1px solid var(--line,#E3E7F1);border-radius:16px;padding:16px;display:flex;flex-direction:column;gap:12px;transition:border-color .15s,box-shadow .15s}.nxm-c:focus-within{border-color:#1A5CFF;box-shadow:0 0 0 3px rgba(26,92,255,.10)}
  .nxm-c-h{display:flex;gap:10px;align-items:center}.nxm-c-h b{font-size:14.5px;display:block}.nxm-c-h span{font-size:12px;color:var(--mut,#667085)}.nxm-c .nxm-ic{width:34px;height:34px;border-radius:10px}.nxm-c .nxm-ic svg{width:18px;height:18px}
  .nxm-f label{display:block;font-size:12.5px;font-weight:600;color:var(--txt,#344054);margin-bottom:5px}
  .nxm-af{display:flex;align-items:stretch;border:1px solid var(--line,#D0D5DD);border-radius:10px;overflow:hidden;background:#fff;transition:border-color .15s}.nxm-af:focus-within{border-color:#1A5CFF}
  .nxm-af span{display:grid;place-items:center;padding:0 11px;background:#F6F8FC;color:var(--mut,#667085);font-size:13px;font-weight:600;white-space:nowrap}
  .nxm-af input{flex:1;min-width:0;border:0;outline:0;padding:9px 11px;font:inherit;font-size:14.5px;font-weight:600;background:transparent;color:var(--ink,#101828)}
  .nxm-pt{display:grid;grid-template-columns:1fr 108px;gap:8px;align-items:center;font-size:13.5px}.nxm-pt+.nxm-pt{border-top:1px dashed var(--line,#E3E7F1);padding-top:8px;margin-top:8px}
  .nxm-c small{font-size:12px;color:var(--mut,#667085);line-height:1.45;margin-top:auto}
  .nxm-sw{display:flex;gap:14px;align-items:flex-start;padding:14px 16px;border:1px solid var(--line,#E3E7F1);border-radius:14px;cursor:pointer;position:relative}
  .nxm-sw input{position:absolute;opacity:0;width:1px;height:1px}.nxm-sw i{flex:none;width:42px;height:24px;border-radius:99px;background:#D0D5DD;position:relative;transition:background .18s;margin-top:1px}
  .nxm-sw i:after{content:"";position:absolute;top:3px;left:3px;width:18px;height:18px;border-radius:50%;background:#fff;box-shadow:0 1px 2px rgba(0,0,0,.2);transition:transform .18s}
  .nxm-sw input:checked+i{background:#1A5CFF}.nxm-sw input:checked+i:after{transform:translateX(18px)}.nxm-sw input:focus-visible+i{outline:2px solid #1A5CFF;outline-offset:2px}
  .nxm-sw b{display:block;font-size:14px}.nxm-sw span{font-size:12.5px;color:var(--mut,#667085)}
  .nxm-ex{display:flex;gap:12px;align-items:flex-start;padding:12px 14px;border-radius:14px;background:#F5F3FF;color:#3B2A7A;font-size:13.5px;line-height:1.5}.nxm-ex .nxm-ic{width:30px;height:30px;border-radius:9px;background:#fff;color:#7A5AF8}.nxm-ex .nxm-ic svg{width:16px;height:16px}
  .nxm-rg-f{display:flex;gap:10px;align-items:center;flex-wrap:wrap;padding:14px 22px;border-top:1px solid var(--line,#E3E7F1);background:#FAFBFD}.nxm-st{flex:1;font-size:13px;color:var(--mut,#667085);display:flex;align-items:center;gap:8px}
  .nxm-st i{width:8px;height:8px;border-radius:50%;background:#98A2B3}.nxm-st.mud i{background:#E08A00}.nxm-st.mud{color:#B54708;font-weight:600}`;
  document.head.appendChild(css);

  const X = { mes: (window.NXM && NXM.mes) || new Date(Date.now() - 3 * 36e5).toISOString().slice(0, 7), pessoas: [], d: null };
  const P = { suporte: 'Atendimento', comercial: 'Vendas', financeiro: 'Financeiro', selecao: 'Recrutamento' };
  const nm = m => { const [a, b] = m.split('-').map(Number); return new Date(a, b - 1, 15).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' }); };
  const n2 = v => String(v).replace('.', ',');
  const ini = s => String(s || '?').trim().split(/\s+/).map(w => w[0]).slice(0, 2).join('').toUpperCase();
  const T = () => NXMETAS.TIPOS;
  const fmt = (tipo, v) => tipo === 'valor' ? brl(v) : (+v || 0).toLocaleString('pt-BR', { maximumFractionDigits: 1 });
  const barra = (real, alvo, ok) => { const p = alvo ? Math.min(100, real / alvo * 100) : 0; return alvo ? `<div class="nxm-bar"><i><s style="width:${p}%;background:${ok ? '#0E9F5B' : p >= 80 ? '#E08A00' : '#1A5CFF'}"></s></i><b>${Math.round(alvo ? real / alvo * 100 : 0)}%</b></div>` : '<span class="nxm-tp">sem meta</span>'; };
  const ICX = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';

  const SV = {
    regras: '<path d="M9 5h10M9 12h10M9 19h10"/><path d="m4 5 1 1 2-2M4 12l1 1 2-2M4 19l1 1 2-2"/>',
    venda: '<path d="M3 3v18h18"/><path d="m7 15 4-4 3 3 5-6"/>',
    vaga: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 13h18"/>',
    alvo: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
    trofeu: '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4z"/><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/>',
    luz: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.7.7 1 1.5 1 2.5h6c0-1 .3-1.8 1-2.5A6 6 0 0 0 12 3z"/>'
  };
  const svg = k => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${SV[k]}</svg>`;
  const RK = ['vaga', 'garantia', 'bonus', 'ptVenda', 'ptVaga', 'ptAtend'];
  const campo = (k, t, v, pre, suf, step) => `<div class="nxm-f"><label for="nm-${k}">${t}</label><div class="nxm-af">${pre ? `<span>${pre}</span>` : ''}<input id="nm-${k}" type="number" min="0" step="${step || 1}" inputmode="decimal" value="${+v || 0}">${suf ? `<span>${suf}</span>` : ''}</div></div>`;
  const pto = (k, t, v) => `<div class="nxm-pt"><label for="nm-${k}">${t}</label><div class="nxm-af"><input id="nm-${k}" type="number" min="0" step="1" inputmode="numeric" value="${+v || 0}"><span>pts</span></div></div>`;
  function regrasHtml(d) {
    const r = d.regras || {};
    const base = `${+r.pct1 || 0}% da 1ª mensalidade${+r.pctRec ? ` + ${r.pctRec}% das próximas ${r.meses || 0}` : ''}`;
    return `<section class="nxm-rg" aria-labelledby="nm-rg-t">
      <div class="nxm-rg-h"><span class="nxm-ic">${svg('regras')}</span><div style="flex:1;min-width:240px"><h2 id="nm-rg-t">Regras de ganho da equipe</h2><p>Valem para todas as pessoas da equipe no NEX. Cada uma vê estas regras na aba Como eu ganho do app.</p></div></div>
      <div class="nxm-rg-b">
        <div class="nxm-base"><span class="nxm-ic">${svg('venda')}</span><div style="flex:1;min-width:220px"><div class="nxm-tp">Comissão das vendas de planos e do Recrutamento</div><b>${esc(base)}</b></div><span class="nxm-tp">Definida nas Comissões do CRM</span></div>
        <div class="nxm-g">
          <div class="nxm-c"><div class="nxm-c-h"><span class="nxm-ic" style="background:#E0F2FE;color:#0B7BB5">${svg('vaga')}</span><div><b>Vagas preenchidas</b><span>Seleção para clientes</span></div></div>
            ${campo('vaga', 'Valor por vaga preenchida', r.vaga, 'R$', '', '0.01')}${campo('garantia', 'Garantia da vaga', r.garantia, '', 'dias')}
            <small>A comissão da vaga fica em garantia e é liberada quando o prazo termina sem o candidato sair.</small></div>
          <div class="nxm-c"><div class="nxm-c-h"><span class="nxm-ic" style="background:#FEF0C7;color:#B54708">${svg('alvo')}</span><div><b>Bônus de metas</b><span>Vendas, vagas e atendimento</span></div></div>
            ${campo('bonus', 'Bônus por meta batida', r.bonus, 'R$', '', '0.01')}
            <small>Pago para cada uma dessas metas batidas no mês. As metas extras (avaliações, valor vendido e outras) têm o bônus que você coloca em cada uma e são pagas à parte.</small></div>
          <div class="nxm-c"><div class="nxm-c-h"><span class="nxm-ic" style="background:#F4EBFF;color:#7A5AF8">${svg('trofeu')}</span><div><b>Pontos do ranking</b><span>Quanto vale cada resultado</span></div></div>
            <div>${pto('ptVenda', 'Venda', r.ptVenda)}${pto('ptVaga', 'Vaga preenchida', r.ptVaga)}${pto('ptAtend', 'Atendimento', r.ptAtend)}</div>
            <small>O ranking do mês soma os pontos de cada pessoa. Cada uma vê a própria posição e os três primeiros.</small></div>
        </div>
        <label class="nxm-sw" for="nm-x"><input type="checkbox" id="nm-x" ${r.exigirMeta ? 'checked' : ''}><i aria-hidden="true"></i><div><b>Só liberar a comissão para quem bater as metas</b><span>Ligado, a comissão do mês fica aguardando até a pessoa bater as metas de vendas, vagas e atendimento.</span></div></label>
        <div class="nxm-ex" id="nm-exr" aria-live="polite"></div>
      </div>
      <div class="nxm-rg-f"><span class="nxm-st" id="nm-st"><i></i><span>Sem alterações</span></span><button class="btn sec" id="nm-rd" disabled>Desfazer</button><button class="btn" id="nm-rs" disabled>Salvar regras</button></div>
    </section>`;
  }
  function ligarRegras(el, d, acao) {
    const r0 = d.regras || {}, val = () => { const o = { exigirMeta: $('#nm-x', el).checked }; RK.forEach(k => o[k] = +$('#nm-' + k, el).value || 0); return o; };
    const mudou = () => { const o = val(); return RK.some(k => o[k] !== (+r0[k] || 0)) || o.exigirMeta !== !!r0.exigirMeta; };
    const pinta = () => {
      const o = val(), m = mudou(), st = $('#nm-st', el);
      st.classList.toggle('mud', m); st.querySelector('span').textContent = m ? 'Alterações não salvas' : 'Sem alterações';
      $('#nm-rs', el).disabled = !m; $('#nm-rd', el).disabled = !m;
      $('#nm-exr', el).innerHTML = `<span class="nxm-ic">${svg('luz')}</span><div><b>Exemplo com estas regras:</b> quem preenche 2 vagas e bate 2 metas no mês ganha ${brl(2 * o.vaga + 2 * o.bonus)} (2 vagas de ${brl(o.vaga)} e 2 bônus de ${brl(o.bonus)}), além da comissão das vendas. No ranking, 3 vendas e 2 vagas somam ${(3 * o.ptVenda + 2 * o.ptVaga).toLocaleString('pt-BR')} pontos.${o.exigirMeta ? ' A comissão só é liberada se a pessoa bater as metas.' : ''}</div>`;
    };
    [...RK.map(k => '#nm-' + k), '#nm-x'].forEach(s => { const i = $(s, el); i.addEventListener('input', pinta); i.addEventListener('change', pinta); });
    $('#nm-rd', el).onclick = () => { RK.forEach(k => $('#nm-' + k, el).value = +r0[k] || 0); $('#nm-x', el).checked = !!r0.exigirMeta; pinta(); };
    $('#nm-rs', el).onclick = () => { const b = $('#nm-rs', el); b.disabled = true; b.textContent = 'Salvando…'; acao({ acao: 'regras', ...val() }, 'Regras salvas. A equipe já vê no NEX.'); };
    pinta();
  }
  async function medirPessoa(x) {
    x.medidos = [];
    if (!x.extras.length) return;
    const precisaD = x.extras.some(e => e.tipo === 'valor' || e.tipo === 'recrut');
    let dd = null; if (precisaD) { try { dd = await asaasCall('/api/nex/painel', { mes: X.mes, email: x.p.email }); } catch (e) { dd = null; } }
    try { x.medidos = await NXMETAS.medir(FB.db, X.mes, { email: x.p.email }, dd || { itens: [], regras: X.d.regras }, x.extras); } catch (e) { x.medidos = []; }
  }
  // lê o que está digitado na tela para o estado (antes de redesenhar uma pessoa ou salvar)
  function lerTela(el) {
    X.pessoas.forEach((x, i) => { const card = el.querySelector(`[data-nxp="${i}"]`); if (!card) return;
      card.querySelectorAll('[data-k]').forEach(inp => x.meta[inp.dataset.k] = +inp.value || 0);
      x.extras = [...card.querySelectorAll('[data-ex]')].map(tr => { const e = x.extras.find(y => y.id === tr.dataset.ex) || { id: tr.dataset.ex }, o = { ...e };
        tr.querySelectorAll('[data-f]').forEach(inp => { o[inp.dataset.f] = inp.type === 'number' ? (+inp.value || 0) : inp.value; }); return o; });
    });
  }
  function linhaExtra(x, e) {
    const t = T()[e.tipo] || T().manual, m = (x.medidos || []).find(y => y.id === e.id), real = e.tipo === 'manual' ? (+e.feito || 0) : m ? m.real : null;
    const ok = m ? NXMETAS.batida({ ...m, alvo: +e.alvo || 0, notaMin: +e.notaMin || 0, real: real }) : false;
    const feito = e.tipo === 'manual' ? `<input class="inp" type="number" min="0" step="any" data-f="feito" value="${+e.feito || 0}" aria-label="Quanto ${esc(x.p.nome)} já fez em ${esc(e.nome || t.nome)}">`
      : real == null ? '<span class="nxm-tp">salve para medir</span>' : m && m.ok === false ? '<span class="nxm-tp">sem acesso</span>' : `<b>${fmt(e.tipo, real)}</b>${e.tipo === 'avaliacoes' && m.media != null ? `<div class="nxm-tp">nota ${m.media.toFixed(1).replace('.', ',')}</div>` : ''}`;
    return `<tr data-ex="${esc(e.id)}"><td>${e.tipo === 'manual' ? `<input class="inp w" data-f="nome" maxlength="50" placeholder="Nome da meta" value="${esc(e.nome && e.nome !== t.nome ? e.nome : '')}" aria-label="Nome da meta">` : `<b>${esc(e.tipo === 'produto' ? (e.nome || t.nome) : t.nome)}</b>`}<div class="nxm-tp" title="${esc(t.desc)}">${e.tipo === 'manual' ? 'meta livre, você lança quanto fez' : esc(t.desc.split('.')[0])}</div></td>
      <td>${feito}</td>
      <td><input class="inp" type="number" min="0" step="${e.tipo === 'valor' ? '0.01' : '1'}" data-f="alvo" value="${+e.alvo || 0}" aria-label="Meta de ${esc(e.nome || t.nome)}">${e.tipo === 'avaliacoes' ? `<div class="nxm-tp" style="margin-top:4px">nota mínima <input class="inp" style="width:64px;padding:4px 6px" type="number" min="0" max="5" step="0.1" data-f="notaMin" value="${+e.notaMin || 0}" aria-label="Nota mínima"></div>` : ''}</td>
      <td><input class="inp" type="number" min="0" step="0.01" data-f="bonus" value="${+e.bonus || 0}" aria-label="Bônus de ${esc(e.nome || t.nome)}"></td>
      <td>${real == null ? '' : barra(real, +e.alvo || 0, ok)}</td>
      <td><button class="nxm-x" data-rm="${esc(e.id)}" title="Tirar esta meta" aria-label="Tirar esta meta">${ICX}</button></td></tr>`;
  }
  function cardPessoa(x, i) {
    const p = x.p, mt = x.meta, base = [['vendas', 'Vendas de planos', 'empresas novas (venda do sistema)', p.vendas], ['vagas', 'Vagas preenchidas', 'contratações pela Seleção', p.vagas], ['atend', 'Atendimentos', 'conversas atendidas', p.atend]];
    const batB = base.filter(([k, , , v]) => +mt[k] && v >= +mt[k] && (k !== 'atend' || !+mt.nota || (p.nota != null && p.nota >= +mt.nota))).length;
    const batX = x.extras.filter(e => { const m = (x.medidos || []).find(y => y.id === e.id); return m && NXMETAS.batida({ ...m, alvo: +e.alvo || 0, notaMin: +e.notaMin || 0, real: e.tipo === 'manual' ? +e.feito || 0 : m.real }); }).length;
    const tot = base.filter(([k]) => +mt[k]).length + x.extras.filter(e => +e.alvo).length;
    return `<div class="nxm-p" data-nxp="${i}"><div class="nxm-h"><span class="nxm-av">${esc(ini(p.nome))}</span><div style="flex:1;min-width:0"><b>${esc(p.nome)}</b><div class="nxm-tp">${esc(P[p.papel] || '')}${p.email ? ' · ' + esc(p.email) : ''}</div></div>${tot ? `<span class="pill ${batB + batX === tot ? 'ok' : 'mut'}">${batB + batX} de ${tot} metas batidas</span>` : '<span class="pill warn">sem meta neste mês</span>'}</div>
      <div class="nxm-sc"><table class="nxm-t"><thead><tr><th>Meta</th><th>Já fez</th><th>Meta do mês</th><th>Bônus (R$)</th><th>Progresso</th><th></th></tr></thead><tbody>
      ${base.map(([k, t, sub, v]) => `<tr><td><b>${t}</b><div class="nxm-tp">${sub}</div></td><td><b>${(+v || 0).toLocaleString('pt-BR')}</b>${k === 'atend' && p.nota != null ? `<div class="nxm-tp">nota ${n2(p.nota)}</div>` : ''}</td><td><input class="inp" type="number" min="0" step="1" data-k="${k}" value="${+mt[k] || 0}" aria-label="${t} de ${esc(p.nome)}">${k === 'atend' ? `<div class="nxm-tp" style="margin-top:4px">nota mínima <input class="inp" style="width:64px;padding:4px 6px" type="number" min="0" max="5" step="0.1" data-k="nota" value="${+mt.nota || 0}" aria-label="Nota mínima do atendimento"></div>` : ''}</td><td><span class="nxm-tp">${brl(X.d.regras.bonus)} (regra geral)</span></td><td>${barra(+v || 0, +mt[k] || 0, +mt[k] && v >= +mt[k])}</td><td></td></tr>`).join('')}
      ${x.extras.map(e => linhaExtra(x, e)).join('')}</tbody></table></div>
      <div class="nxm-add"><select class="inp" data-addt style="width:auto" aria-label="Tipo de meta para adicionar"><option value="">Adicionar outra meta…</option>${Object.entries(T()).filter(([k, t]) => !t.oculto).filter(([k]) => k === 'manual' || !x.extras.some(e => e.tipo === k)).map(([k, t]) => `<option value="${k}">${esc(t.nome)}</option>`).join('')}</select><span class="nxm-tp">Avaliações no CRM, valor vendido, vendas do Recrutamento, retornos feitos ou uma meta livre. As metas por produto você põe no NEX dono.</span></div></div>`;
  }

  async function tela(el) {
    if (A.papel !== 'dono' && A.papel !== 'financeiro') { el.innerHTML = '<div class="panel empty"><b>Acesso só da proprietária e do financeiro</b></div>'; return; }
    if (!window.NXMETAS) { el.innerHTML = '<div class="panel empty"><b>Recarregue a página para abrir as metas.</b></div>'; return; }
    const vez = X.vez = (X.vez || 0) + 1, saiu = () => vez !== X.vez || A.view !== 'nexm'; /* 21/12: se ela trocou de tela ou de mês enquanto carregava, não desenha por cima */
    el.innerHTML = '<div class="panel empty"><b>Carregando as metas da equipe…</b></div>';
    let d; try { d = await asaasCall('/api/nex/painel', { mes: X.mes }); } catch (e) { if (saiu()) return; el.innerHTML = `<section class="panel"><p style="margin:0">Não foi possível carregar (${esc(e.message)}). Publique o conector novo.</p></section>`; return; }
    if (saiu()) return;
    X.d = d; X.mes = d.mes; try { NXM.mes = d.mes; } catch (e) { }
    const eq = d.equipe || [], mt = d.metas || {}; let erroFs = '';
    const pessoas = await Promise.all(eq.map(async p => { let doc = null; try { doc = await NXMETAS.ler(FB.db, d.mes, p.email); } catch (e) { erroFs = e.code || e.message || 'erro'; }
      return { p, meta: { ...(mt[NXMETAS.ch(p.email)] || {}) }, extras: ((doc && doc.itens) || []).map(x => ({ ...x })), medidos: [] }; }));
    await Promise.all(pessoas.map(medirPessoa));
    if (saiu()) return;
    X.d = d; X.pessoas = pessoas;
    desenhar(el, erroFs);
  }

  function desenhar(el, erroFs) {
    const d = X.d, eq = d.equipe || [], tot = eq.reduce((s, p) => s + p.total, 0), apagar = eq.filter(p => !p.pago && p.total > 0);
    const meses = []; for (let k = -1; k < 12; k++) { const x = new Date(); x.setDate(15); x.setMonth(x.getMonth() - k); meses.push([x.toISOString().slice(0, 7), nm(x.toISOString().slice(0, 7))]); }
    if (!meses.some(m => m[0] === d.mes)) { meses.push([d.mes, nm(d.mes)]); meses.sort((a, b) => b[0].localeCompare(a[0])); }
    const im = meses.findIndex(m => m[0] === d.mes);
    const bonusX = x => x.extras.reduce((s, e) => { const m = (x.medidos || []).find(y => y.id === e.id); return s + (m && +e.bonus && NXMETAS.batida({ ...m, alvo: +e.alvo || 0, notaMin: +e.notaMin || 0, real: e.tipo === 'manual' ? +e.feito || 0 : m.real }) ? +e.bonus : 0); }, 0);
    const semMeta = X.pessoas.filter(x => !['vendas', 'vagas', 'atend'].some(k => +x.meta[k]) && !x.extras.some(e => +e.alvo)).length;
    el.innerHTML = `<div class="nxm-hero"><div style="flex:1;min-width:260px"><h2>NEX: metas da equipe</h2><p>Defina a meta do mês de cada pessoa. Ao salvar, ela aparece na hora no app NEX da pessoa, com quanto falta e quanto precisa por dia útil.</p></div>
      <div class="nxm-mes"><label for="nm-m">Mês</label><button type="button" id="nm-ma" title="Mês anterior" aria-label="Mês anterior" ${im >= meses.length - 1 ? 'disabled' : ''}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 18-6-6 6-6"/></svg></button><select id="nm-m">${opts(meses, d.mes)}</select><button type="button" id="nm-mp" title="Próximo mês" aria-label="Próximo mês" ${im <= 0 ? 'disabled' : ''}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg></button></div><a class="btn sm" href="nex-dono.html" target="_blank" rel="noopener" style="text-decoration:none">Abrir o NEX dono</a><button class="btn sec sm" id="nm-l">Copiar link do NEX</button><a class="btn sec sm" href="${esc(URL_NEX68)}" target="_blank" rel="noopener" style="text-decoration:none">Abrir o NEX</a></div>
      ${erroFs ? `<section class="panel" style="border-color:var(--warn)"><b>As metas extras precisam das regras novas do Firestore.</b><p class="hint" style="margin:4px 0 0">Vendas, vagas e atendimento já funcionam. Para avaliações no CRM, valor vendido e as outras, cole as regras da pasta COLAR-nex-metas-15-dez.</p></section>` : ''}
      <div class="kpis" style="margin-bottom:14px"><div class="kpi"><b>${brl(tot)}</b><span>total da equipe no mês</span></div><div class="kpi"><b style="color:${apagar.length ? 'var(--warn)' : 'inherit'}">${brl(apagar.reduce((s, p) => s + p.total, 0))}</b><span>a pagar (${apagar.length})</span></div><div class="kpi"><b style="color:${semMeta ? 'var(--warn)' : 'inherit'}">${semMeta}</b><span>sem meta em ${esc(nm(d.mes))}</span></div><div class="kpi"><b>${eq.filter(p => p.pago).length} de ${eq.length}</b><span>pagos</span></div></div>
      <section class="panel" id="nm-metas"><div class="row" style="gap:10px;flex-wrap:wrap;align-items:center"><div style="flex:1;min-width:240px"><h2 style="margin:0 0 4px">Metas de ${esc(nm(d.mes))}</h2><p class="hint" style="margin:0">Deixe 0 para não ter meta naquele item. ${d.regras.exigirMeta ? 'A comissão só é liberada para quem bater as metas de vendas, vagas e atendimento.' : ''} O bônus das metas extras é pago por você à parte.</p></div><button class="btn sec sm" id="nm-cp">Copiar as metas do mês passado</button></div>
        ${X.pessoas.map(cardPessoa).join('') || '<div class="empty" style="margin-top:12px"><b>Ninguém na equipe ainda</b>Cadastre a equipe da NEXUM em Plataforma > Equipe.</div>'}
        ${X.pessoas.length ? `<div class="nxm-ok"><label class="row" style="gap:8px"><input type="checkbox" id="nm-pd"> Usar vendas, vagas e atendimento também nos próximos meses</label><span style="flex:1"></span><button class="btn" id="nm-ms">Salvar metas e mandar para o NEX</button></div>` : ''}</section>
      <section class="panel"><h2 style="margin:0 0 8px">Comissões e pagamento</h2><div class="tbl-wrap"><table><thead><tr><th>Pessoa</th><th class="n">Comissão</th><th class="n">Bônus</th><th class="n">Total</th><th class="n">Metas extras</th><th></th></tr></thead><tbody>
        ${eq.map(p => { const x = X.pessoas.find(y => y.p.email === p.email), bx = x ? bonusX(x) : 0; return `<tr><td><b>${esc(p.nome)}</b><div class="hint">${esc(P[p.papel] || '')}</div></td><td class="n">${brl(p.comissao)}</td><td class="n">${brl(p.bonus)}</td><td class="n"><b>${brl(p.total)}</b></td><td class="n">${bx ? `${brl(bx)}<div class="hint">pagar à parte</div>` : '—'}</td><td class="n">${p.pago ? `<span class="pill ok">paga ${new Date(p.pago.em).toLocaleDateString('pt-BR')}</span>` : p.travada ? `<span class="pill warn" title="${brl(p.comissao)} esperando a meta">aguardando a meta</span>` : p.total > 0 ? `<button class="btn sm" data-nmp="${esc(p.email)}">Marcar como paga</button>` : ''}</td></tr>`; }).join('') || '<tr><td colspan="6" class="hint">Ninguém na equipe ainda.</td></tr>'}</tbody></table></div></section>
      ${d.semResp && d.semResp.length ? `<section class="panel"><h2 style="margin:0 0 4px">Vagas preenchidas sem responsável (${d.semResp.length})</h2><p class="hint" style="margin:0 0 8px">Escolha quem da equipe fez a seleção para a comissão entrar.</p><ul class="list">${d.semResp.map(x => `<li><div class="t"><div>${esc(x.oque)}</div><div>${esc(x.cliente)}${x.candidato ? ' · ' + esc(x.candidato) : ''} · ${new Date(x.data + 'T12:00').toLocaleDateString('pt-BR')}</div></div><select class="inp" data-nma="${esc(x.id)}" style="width:auto"><option value="">Quem fez a seleção?</option>${eq.map(p => `<option value="${esc(p.email)}">${esc(p.nome)}</option>`).join('')}</select></li>`).join('')}</ul></section>` : ''}
      ${regrasHtml(d)}`;
    ligar(el);
  }

  function ligar(el) {
    const d = X.d, eq = d.equipe || [], rec = () => tela(el), acao = async (b, ok) => { try { await asaasCall('/api/nex/acao', b); toast(ok); rec(); } catch (e) { toast(e.message, true); } };
    $('#nm-m', el).onchange = e => { X.mes = e.target.value; rec(); };
    const sm = $('#nm-m', el), irMes = p => { const i = sm.selectedIndex + p; if (i < 0 || i >= sm.options.length) return; X.mes = sm.options[i].value; rec(); };
    $('#nm-ma', el).onclick = () => irMes(1); $('#nm-mp', el).onclick = () => irMes(-1);
    $('#nm-l', el).onclick = () => navigator.clipboard.writeText(URL_NEX68).then(() => toast('Link do NEX copiado.'), () => toast('Copie manualmente: ' + URL_NEX68, true));
    $$('[data-nmp]', el).forEach(b => b.onclick = async () => { const p = eq.find(x => x.email === b.dataset.nmp); if (!(await nxConfirm(`Marcar ${brl(p.total)} como pago para ${p.nome}?`))) return; b.disabled = true; acao({ acao: 'pagar', mes: d.mes, email: p.email, valor: p.total, vendas: p.vendasValor || 0 }, 'Marcado como pago.'); });
    $$('[data-nma]', el).forEach(s2 => s2.onchange = () => { if (s2.value) acao({ acao: 'atribuir', id: s2.dataset.nma, email: s2.value }, 'Responsável salvo.'); });
    ligarRegras(el, d, acao);
    $$('[data-nxp]', el).forEach(card => ligarCard(el, card));
    const cp = $('#nm-cp', el); if (cp) cp.onclick = async () => {
      const x0 = new Date(d.mes + '-15T12:00:00'); x0.setMonth(x0.getMonth() - 1); const ant = x0.toISOString().slice(0, 7); cp.disabled = true;
      try { const da = await asaasCall('/api/nex/painel', { mes: ant }), ma = da.metas || {}; let n = 0;
        lerTela(el);
        for (const x of X.pessoas) { const m0 = ma[NXMETAS.ch(x.p.email)]; if (m0) { x.meta = { ...m0 }; n++; } let doc = null; try { doc = await NXMETAS.ler(FB.db, ant, x.p.email); } catch (e) { }
          if (doc && doc.itens && doc.itens.length) { x.extras = doc.itens.map(e => ({ ...e, feito: e.tipo === 'manual' ? 0 : e.feito })); n++; } }
        desenhar(el); toast(n ? `Metas de ${nm(ant)} copiadas. Confira e clique em Salvar metas.` : `Não achei metas em ${nm(ant)}.`, !n);
      } catch (e) { cp.disabled = false; toast(e.message, true); }
    };
    const sv = $('#nm-ms', el); if (sv) sv.onclick = async () => {
      lerTela(el); sv.disabled = true; sv.textContent = 'Salvando…';
      const metas = {}; X.pessoas.forEach(x => { metas[x.p.email] = { vendas: +x.meta.vendas || 0, vagas: +x.meta.vagas || 0, atend: +x.meta.atend || 0, nota: +x.meta.nota || 0 }; });
      let erro = '';
      try { await asaasCall('/api/nex/acao', { acao: 'metas', mes: d.mes, metas, padrao: $('#nm-pd', el).checked }); } catch (e) { erro = 'Vendas, vagas e atendimento: ' + e.message; }
      const por = (FB.auth.currentUser && FB.auth.currentUser.email) || '';
      for (const x of X.pessoas) { try { await NXMETAS.salvar(FB.db, d.mes, x.p.email, x.p.nome, x.extras, por); } catch (e) { if (x.extras.length) erro = erro || (/permission|insufficient/i.test(e.code || e.message || '') ? 'As metas extras precisam das regras novas do Firestore (pasta COLAR-nex-metas-15-dez).' : e.message); } }
      if (erro) { toast(erro, true); sv.disabled = false; sv.textContent = 'Salvar metas e mandar para o NEX'; return; }
      toast('Metas salvas. A equipe já vê no NEX.'); tela(el);
    };
  }
  function ligarCard(el, card) {
    const i = +card.dataset.nxp, x = X.pessoas[i];
    const add = card.querySelector('[data-addt]'); if (add) add.onchange = () => { if (!add.value) return; lerTela(el); const t = T()[add.value];
      x.extras.push({ id: Math.random().toString(36).slice(2, 9), tipo: add.value, nome: add.value === 'manual' ? '' : t.nome, alvo: 0, bonus: 0 }); redesenhar(el, card, i); const nv = el.querySelector(`[data-nxp="${i}"] tr[data-ex]:last-of-type [data-f="${add.value === 'manual' ? 'nome' : 'alvo'}"]`); if (nv) nv.focus(); };
    card.querySelectorAll('[data-rm]').forEach(b => b.onclick = () => { lerTela(el); x.extras = x.extras.filter(e => e.id !== b.dataset.rm); redesenhar(el, card, i); });
  }
  function redesenhar(el, card, i) { const tmp = document.createElement('div'); tmp.innerHTML = cardPessoa(X.pessoas[i], i); const novo = tmp.firstElementChild; card.replaceWith(novo); ligarCard(el, novo); }

  window.vNexM68 = tela;
  try { vNexM68 = tela; } catch (e) { }
})();
try { const _goNx = go; go = function (v) { const r = _goNx.apply(this, arguments); if (v === 'nexm') { const t = document.getElementById('t-view'); if (t) t.textContent = 'NEX: metas da equipe'; } return r; }; } catch (e) { }
