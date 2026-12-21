/* =====================================================================
   Painel do Dono (21/12): Equipe da NEXUM com visual novo
   Cabeçalho com números da equipe, atalhos do Portal da Equipe e do NEX em cartões, cada pessoa num
   cartão (iniciais, função com ícone, o que vê em etiquetas, situação e ações) e a janela
   Adicionar pessoa com as funções em cartões explicados. Só aparência: os botões são os mesmos.
   Para voltar como era: tirar a linha <script src="equipe-nexum-visual-21dez.js"> do index.html.
   ===================================================================== */
(function () {
  'use strict';
  if (typeof vEquipeNx !== 'function' || typeof modal !== 'function') return;
  const IC = {
    suporte: '<path d="M21 12a9 9 0 1 0-3.2 6.9L21 21l-1-3.5A9 9 0 0 0 21 12z"/><path d="M8 12h.01M12 12h.01M16 12h.01"/>',
    selecao: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5M11 8v6M8 11h6"/>',
    comercial: '<path d="M3 3v18h18"/><path d="m7 15 4-4 3 3 5-6"/>',
    financeiro: '<rect x="2" y="6" width="20" height="13" rx="2"/><path d="M2 10h20M6 15h4"/>',
    coordenador: '<path d="M12 3 4 7v5c0 5 3.4 8.4 8 9 4.6-.6 8-4 8-9V7z"/><path d="m9 12 2 2 4-4"/>',
    grupo: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6M16 4.5a3.5 3.5 0 0 1 0 7M21.5 20c0-2.6-1.4-4.6-3.6-5.5"/>',
    link: '<path d="M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1"/><path d="M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1"/>',
    alvo: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
    mais: '<path d="M12 5v14M5 12h14"/>', mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>', chave: '<circle cx="8" cy="15" r="4"/><path d="m11 12 9-9M17 6l3 3M14 9l2 2"/>',
    cad: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>', x: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>', atu: '<path d="M21 12a9 9 0 1 1-3-6.7L21 8M21 3v5h-5"/>'
  };
  const sv = (k, t) => `<svg viewBox="0 0 24 24" width="${t || 18}" height="${t || 18}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[k] || IC.grupo}</svg>`;
  const COR = { suporte: ['#E0F2FE', '#0B7BB5'], selecao: ['#F4EBFF', '#7A5AF8'], comercial: ['#E3F6EC', '#0E8A5F'], financeiro: ['#FEF0C7', '#B54708'], coordenador: ['#E8F0FF', '#1A5CFF'] };
  const DESC = { suporte: 'Atende as empresas pelo chat de suporte e pelo WhatsApp.', selecao: 'Conduz a seleção terceirizada: pedidos e candidatos apresentados.', comercial: 'Atende os leads do site, os testes grátis e os pedidos de contratação.', financeiro: 'Cuida das cobranças, pagamentos, notas fiscais e renovações.', coordenador: 'Vê todas as áreas e acompanha a equipe inteira.' };
  const chave = nome => (Object.entries(PAPEL_NX).find(([, v]) => v[0] === nome) || [''])[0];
  const ini = s => String(s || '?').trim().split(/\s+/).map(w => w[0]).slice(0, 2).join('').toUpperCase();
  const st = document.createElement('style');
  st.textContent = `
.eqn-hero{display:flex;gap:18px;align-items:center;flex-wrap:wrap;background:linear-gradient(125deg,#071431,#0E2361 55%,#1A4BD6);color:#fff;border-radius:20px;padding:22px 24px;margin-bottom:14px}
.eqn-hero h2{margin:0 0 4px;color:#fff;font-size:20px}.eqn-hero p{margin:0;color:#C9D6F2;font-size:13.5px;max-width:620px;line-height:1.5}
.eqn-kp{display:flex;gap:10px;flex-wrap:wrap}.eqn-kp div{background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.16);border-radius:14px;padding:10px 14px;min-width:96px}.eqn-kp b{display:block;font-size:20px;color:#fff}.eqn-kp span{font-size:12px;color:#C9D6F2}
.eqn-hero .btn{background:#fff;color:#0A1733;border:0;box-shadow:0 8px 20px rgba(0,0,0,.18);display:inline-flex;gap:8px;align-items:center;min-height:42px}
.eqn-at{display:grid;grid-template-columns:repeat(auto-fit,minmax(300px,1fr));gap:12px;margin-bottom:14px}
.eqn-t{display:flex;gap:14px;align-items:flex-start;background:var(--card);border:1px solid var(--line);border-radius:16px;padding:16px}.eqn-t .ic{width:40px;height:40px;border-radius:12px;display:grid;place-items:center;flex:none}
.eqn-t .tx{flex:1;min-width:0}.eqn-t b{display:block;font-size:14.5px;color:var(--txt)}.eqn-t span{display:block;font-size:12.5px;color:var(--mut);line-height:1.45;margin-top:2px;word-break:break-word}.eqn-t .ac{display:flex;gap:6px;flex-wrap:wrap;margin-top:10px}
.eqn-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(330px,1fr));gap:12px}
.eqn-c{background:var(--card);border:1px solid var(--line);border-radius:18px;padding:16px;display:flex;flex-direction:column;gap:12px;transition:border-color .15s,box-shadow .15s}.eqn-c:hover{border-color:#B8C8F5;box-shadow:0 8px 24px rgba(10,23,51,.07)}
.eqn-c.off{opacity:.78}.eqn-h{display:flex;gap:12px;align-items:center}.eqn-av{width:44px;height:44px;border-radius:50%;display:grid;place-items:center;font-weight:800;color:#fff;font-size:15px;flex:none;background:linear-gradient(135deg,#1A5CFF,#0A1733)}
.eqn-h .nm{flex:1;min-width:0}.eqn-h .nm b{display:block;font-size:15px;color:var(--txt);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.eqn-h .nm span{font-size:12.5px;color:var(--mut);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;display:block}
.eqn-st{font-size:11.5px;font-weight:700;border-radius:99px;padding:4px 10px;display:inline-flex;gap:6px;align-items:center;white-space:nowrap}.eqn-st i{width:7px;height:7px;border-radius:50%;background:currentColor}.eqn-st.ok{background:var(--ok-s);color:var(--ok)}.eqn-st.bad{background:var(--bad-s);color:var(--bad)}
.eqn-row{display:flex;gap:8px;flex-wrap:wrap;align-items:center}.eqn-fn{display:inline-flex;gap:7px;align-items:center;font-size:12.5px;font-weight:700;border-radius:10px;padding:5px 10px}.eqn-mt{font-size:12.5px;color:var(--mut)}.eqn-mt b{color:var(--txt);font-family:ui-monospace,Menlo,monospace;letter-spacing:.02em}
.eqn-ch{display:flex;gap:6px;flex-wrap:wrap}.eqn-ch span{font-size:11.5px;border:1px solid var(--line);border-radius:99px;padding:3px 9px;color:var(--mut);background:var(--soft)}
.eqn-ac{display:flex;gap:6px;flex-wrap:wrap;border-top:1px solid var(--line2);padding-top:12px}.eqn-ac .btn{border:1px solid var(--line)!important;background:var(--card)!important;color:var(--txt)!important;border-radius:10px;display:inline-flex;gap:6px;align-items:center}.eqn-ac .btn:hover{background:var(--hover)!important}.eqn-ac .btn[data-eqx]{color:var(--bad)!important;margin-left:auto}
.eqn-nota{margin-top:14px;display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px}.eqn-nota div{display:flex;gap:10px;align-items:flex-start;font-size:12.5px;color:var(--mut);line-height:1.45}.eqn-nota div b{color:var(--txt);display:block;font-size:13px}.eqn-nota .ic{width:30px;height:30px;border-radius:9px;display:grid;place-items:center;flex:none}
.eqn-vz{text-align:center;padding:30px;color:var(--mut)}
.eqn-fns{display:grid;gap:8px}.eqn-fo{display:flex;gap:12px;align-items:flex-start;border:1.5px solid var(--line);border-radius:14px;padding:12px 14px;cursor:pointer;transition:border-color .15s,background .15s;position:relative}.eqn-fo:hover{border-color:#B8C8F5}.eqn-fo input{position:absolute;opacity:0;width:1px;height:1px}
.eqn-fo .ic{width:36px;height:36px;border-radius:11px;display:grid;place-items:center;flex:none}.eqn-fo b{display:block;font-size:14px;color:var(--txt)}.eqn-fo span{font-size:12.5px;color:var(--mut);line-height:1.4}
.eqn-fo:has(input:checked){border-color:var(--pri);background:var(--pri-s)}.eqn-fo:has(input:focus-visible){outline:2px solid var(--pri);outline-offset:2px}.eqn-fo .ok{margin-left:auto;width:20px;height:20px;border-radius:50%;border:2px solid var(--line);flex:none;align-self:center}.eqn-fo:has(input:checked) .ok{border-color:var(--pri);background:var(--pri);box-shadow:inset 0 0 0 3px var(--card)}
.eqn-ss{display:flex;gap:8px}.eqn-ss .inp{flex:1;font-family:ui-monospace,Menlo,monospace}
.eqn-mh{display:flex;gap:12px;align-items:center;margin:-2px 0 16px}.eqn-mh .ic{width:42px;height:42px;border-radius:13px;display:grid;place-items:center;background:linear-gradient(135deg,#0A1733,#1A4BD6);color:#fff;flex:none}.eqn-mh p{margin:0;font-size:13px;color:var(--mut);line-height:1.45}
@media(max-width:640px){.eqn-g{grid-template-columns:1fr}.eqn-hero{padding:18px}.eqn-ac .btn[data-eqx]{margin-left:0}}`;
  document.head.appendChild(st);

  const _v = vEquipeNx;
  vEquipeNx = async function (el) {
    await _v.apply(this, arguments);
    try { refazer(el); } catch (e) { (self.__eng || console.error)(e); }
  };
  try { window.vEquipeNx = vEquipeNx; } catch (e) { }

  function refazer(el) {
    const pans = el.querySelectorAll(':scope > section.panel'); if (pans.length < 2 || el.querySelector('.eqn-hero')) return;
    const [p1, p2] = pans, add = p1.querySelector('#eq-n'), lk = [...p1.querySelectorAll('.row')].filter(r => !r.querySelector('h2') && r.querySelector('.hint')), linhas = [...p2.querySelectorAll('tbody tr')].filter(tr => tr.children.length > 2);
    const pessoas = linhas.map(tr => { const td = tr.children; return { tr, nome: td[0].querySelector('b') ? td[0].querySelector('b').textContent : td[0].textContent, email: (td[0].querySelector('.hint') || {}).textContent || '', mat: td[1].textContent.trim(), funcao: td[2].textContent.trim(), ve: td[3].textContent.split(',').map(s => s.trim()).filter(Boolean), ativo: !/Bloqueado/.test(td[4].textContent), acoes: [...td[5].querySelectorAll('button')] }; });
    const ativos = pessoas.filter(p => p.ativo).length;
    const hero = document.createElement('section'); hero.className = 'eqn-hero';
    hero.innerHTML = `<div style="flex:1;min-width:260px"><h2>Equipe da NEXUM</h2><p>Dê acesso para quem trabalha com você, cada pessoa vendo só a parte dela. O e-mail e a senha de proprietária continuam só com você.</p></div>
      <div class="eqn-kp"><div><b>${pessoas.length}</b><span>na equipe</span></div><div><b>${ativos}</b><span>ativas</span></div><div><b>${pessoas.length - ativos}</b><span>bloqueadas</span></div></div>`;
    if (add) { add.className = 'btn'; add.innerHTML = `${sv('mais', 16)}Adicionar pessoa`; hero.appendChild(add); }
    const at = document.createElement('div'); at.className = 'eqn-at';
    const tile = (row, cor, icone) => { const t = document.createElement('div'); t.className = 'eqn-t'; const tit = row.querySelector('b'), sub = row.querySelector('.hint');
      t.innerHTML = `<span class="ic" style="background:${cor[0]};color:${cor[1]}">${sv(icone, 19)}</span><div class="tx"><b>${tit ? tit.textContent : ''}</b><span>${sub ? sub.innerHTML : ''}</span><div class="ac"></div></div>`;
      const ac = t.querySelector('.ac'); row.querySelectorAll('a.btn,button.btn').forEach(b => { b.classList.add('sm'); ac.appendChild(b); }); return t; };
    if (lk[0]) at.appendChild(tile(lk[0], ['#E8F0FF', '#1A5CFF'], 'link'));
    if (lk[1]) at.appendChild(tile(lk[1], ['#F4EBFF', '#7A5AF8'], 'alvo'));
    const g = document.createElement('div'); g.className = 'eqn-g';
    pessoas.forEach(p => { const k = chave(p.funcao), cor = COR[k] || ['#F1F3F8', '#475467'], c = document.createElement('article'); c.className = 'eqn-c' + (p.ativo ? '' : ' off');
      c.innerHTML = `<div class="eqn-h"><span class="eqn-av">${esc(ini(p.nome))}</span><div class="nm"><b>${esc(p.nome)}</b><span>${esc(p.email)}</span></div><span class="eqn-st ${p.ativo ? 'ok' : 'bad'}"><i></i>${p.ativo ? 'Ativo' : 'Bloqueado'}</span></div>
        <div class="eqn-row"><span class="eqn-fn" style="background:${cor[0]};color:${cor[1]}">${sv(k || 'grupo', 15)}${esc(p.funcao)}</span><span class="eqn-mt">Matrícula <b>${esc(p.mat)}</b></span></div>
        <div><div class="eqn-mt" style="margin-bottom:6px">O que vê</div><div class="eqn-ch">${p.ve.slice(0, 6).map(v => `<span>${esc(v)}</span>`).join('')}${p.ve.length > 6 ? `<span title="${esc(p.ve.slice(6).join(', '))}">+${p.ve.length - 6}</span>` : ''}</div></div>
        <div class="eqn-ac"></div>`;
      const ac = c.querySelector('.eqn-ac'), icB = b => b.dataset.eqm ? 'mail' : b.dataset.eqs ? 'chave' : b.dataset.eqa ? 'cad' : b.dataset.eqx ? 'x' : 'atu';
      p.acoes.forEach(b => { b.classList.remove('ghost'); b.classList.add('sec'); b.style.color = ''; b.innerHTML = sv(icB(b), 14) + esc(b.textContent.trim()); ac.appendChild(b); }); g.appendChild(c); });
    if (!pessoas.length) g.innerHTML = `<div class="eqn-vz">${sv('grupo', 28)}<p><b>Só você tem acesso por enquanto.</b><br>Toque em Adicionar pessoa para dar acesso a alguém da equipe.</p></div>`;
    const nota = document.createElement('section'); nota.className = 'panel';
    nota.innerHTML = `<h2 style="margin:0 0 4px">O que cada função vê</h2><p class="hint" style="margin:0">A pessoa entra no Portal da Equipe com o e-mail e a senha que você criar e vê só a área dela, com mensagens prontas, links e guias.</p><div class="eqn-nota">${Object.keys(PAPEL_NX).map(k => `<div><span class="ic" style="background:${(COR[k] || COR.coordenador)[0]};color:${(COR[k] || COR.coordenador)[1]}">${sv(k, 15)}</span><span><b>${esc(PAPEL_NX[k][0])}</b>${esc(DESC[k] || '')}</span></div>`).join('')}</div>`;
    const lista = document.createElement('section'); lista.className = 'panel'; lista.innerHTML = '<h2 style="margin:0 0 12px">Pessoas</h2>'; lista.appendChild(g);
    p1.replaceWith(hero); hero.after(at); p2.replaceWith(lista); lista.after(nota);
  }

  // janela Adicionar pessoa: funções em cartões explicados (o campo original continua por baixo)
  const _modal = modal;
  modal = function (titulo) {
    const m = _modal.apply(this, arguments);
    try { if (titulo === 'Adicionar pessoa à equipe' && m && !m.querySelector('.eqn-fns')) melhorarAdd(m); } catch (e) { (self.__eng || console.error)(e); }
    return m;
  };
  try { window.modal = modal; } catch (e) { }
  function melhorarAdd(m) {
    const sel = m.querySelector('#en-p'), b = m.querySelector('.modal-b'); if (!sel || !b) return;
    b.insertAdjacentHTML('afterbegin', `<div class="eqn-mh"><span class="ic">${sv('grupo', 20)}</span><p>A pessoa recebe por e-mail a matrícula e a senha, e entra no Portal da Equipe e no NEX. Escolha a função: ela define o que a pessoa vê.</p></div>`);
    const fs = sel.closest('.fld'); fs.style.gridColumn = '1/-1';
    const box = document.createElement('div'); box.className = 'eqn-fns'; box.setAttribute('role', 'radiogroup'); box.setAttribute('aria-label', 'Função');
    box.innerHTML = [...sel.options].map(o => { const k = o.value, cor = COR[k] || COR.coordenador; return `<label class="eqn-fo"><input type="radio" name="eqn-fn" value="${esc(k)}"${o.selected ? ' checked' : ''}><span class="ic" style="background:${cor[0]};color:${cor[1]}">${sv(k, 18)}</span><div><b>${esc(o.textContent)}</b><span>${esc(DESC[k] || '')}</span></div><i class="ok" aria-hidden="true"></i></label>`; }).join('');
    sel.hidden = true; sel.after(box); box.querySelectorAll('input').forEach(r => r.onchange = () => { sel.value = r.value; sel.dispatchEvent(new Event('change', { bubbles: true })); });
    const lab = fs.querySelector('label'); if (lab) lab.removeAttribute('for');
    const s = m.querySelector('#en-s'); if (s) { const w = document.createElement('div'); w.className = 'eqn-ss'; s.before(w); w.appendChild(s); w.insertAdjacentHTML('beforeend', `<button type="button" class="btn sec sm" id="eqn-gs">${sv('atu', 14)}Outra</button>`); w.querySelector('#eqn-gs').onclick = () => { s.value = Math.random().toString(36).slice(2, 10); }; }
    const grid = b.querySelector('.grid'), fn = fs; if (grid && fn) grid.appendChild(fn);
  }
})();
