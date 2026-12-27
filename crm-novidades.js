/* NEXUM CRM - novidades da lista 2 (14/12): tempo de primeira resposta por atendente.
   27/12 pedido dela: a "próxima ação" saiu (não abre mais a janela "Defina a próxima ação" a cada envio, nem etiqueta ou quadro).
   No lugar do quadro, a conversa mostra as notas internas, quando houver (crm-copiloto-27dez.js). Voltar: PROXIMA_ACAO = true. */
(function () {
  'use strict';
  if (typeof C === 'undefined' || typeof itens !== 'function') return;
  const aberto = (i) => i && i.etapa !== 'fim' && i.etapa !== 'oculto';
  const fdh = (s) => { try { return new Date(s).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }); } catch (e) { return ''; } };
  const prox = (i) => { const p = i && i.raw && i.raw.proxAcao; return p && p.quando && p.nota ? p : null; };
  const PROXIMA_ACAO = false;
  const pend = (i) => PROXIMA_ACAO && aberto(i) && i.etapa !== 'novo' && !prox(i);

  /* ---------- próxima ação com data, obrigatória em cada atendimento em andamento ---------- */
  function pedirProxima(i, obrig) {
    const d = new Date(Date.now() + 864e5); d.setHours(10, 0, 0, 0); const p = prox(i);
    const base = p && new Date(p.quando) > new Date() ? new Date(p.quando) : d;
    const v = new Date(base.getTime() - base.getTimezoneOffset() * 6e4).toISOString().slice(0, 16);
    modal(obrig ? 'Defina a próxima ação' : 'Próxima ação', `${obrig ? '<p class="hint" style="margin:0 0 10px">Todo atendimento em andamento precisa de uma próxima ação com data. Na hora marcada o CRM avisa quem marcou.</p>' : ''}
      <div class="fld"><label for="pa-n">O que fazer</label><textarea class="inp" id="pa-n" rows="3" maxlength="300" placeholder="Ex.: ligar para saber se decidiu pelo plano Profissional">${p && !obrig ? esc(p.nota) : ''}</textarea></div>
      <div class="fld"><label for="pa-q">Quando</label><input class="inp" type="datetime-local" id="pa-q" value="${v}"></div><p id="pa-e" role="alert" style="color:var(--bad);margin:6px 0 0"></p>`,
      { foot: `${obrig ? '' : '<button class="btn sec" data-close>Cancelar</button>'}<button class="btn" id="pa-ok">Salvar próxima ação</button>`, onMount: (m) => {
        $('#pa-ok', m).onclick = async () => {
          const nota = $('#pa-n').value.trim(), q = $('#pa-q').value, er = $('#pa-e'); er.textContent = '';
          if (!nota) return (er.textContent = 'Escreva o que vai ser feito.');
          if (!q || new Date(q) <= new Date()) return (er.textContent = 'Escolha uma data e hora no futuro.');
          const quando = new Date(q).toISOString(), b = $('#pa-ok'); b.disabled = true;
          try {
            await atualizar(i, { proxAcao: { quando, nota: nota.slice(0, 300), por: C.nome || '', porEmail: (C.user && C.user.email) || '', em: new Date().toISOString() } });
            await FB.db.collection('retornos').add({ uid: C.uid, email: C.user.email, nome: C.nome, papel: C.papel, empresa: String(i.empresa || i.nome).slice(0, 120), tid: i.tid || '', tel: soD(i.tel || ''), quando, nota: nota.slice(0, 500), feito: false, criadoEm: new Date().toISOString(), origemCrm: i.key }).catch((e) => { self.__eng && __eng(e); });
            if (typeof registro === 'function') await registro(i, `Próxima ação: ${nota.slice(0, 120)} (${fdh(quando)}), por ${C.nome}`);
            fechar(); toast('Próxima ação salva.');
          } catch (e) { b.disabled = false; er.textContent = 'Não foi possível salvar: ' + (e.code || e.message); }
        };
        if (obrig) { const ov = $('#mr .ov'); if (ov) ov.onclick = null; const x = m.querySelector('[data-x]'); if (x) x.remove(); }
      } });
  }
  window.crmPedirProxima = pedirProxima;
  const exigir = (key) => { setTimeout(() => { const i = itens().find((x) => x.key === key); if (i && pend(i) && !$('#mr .ov')) pedirProxima(i, true); }, 700); };

  if (PROXIMA_ACAO && typeof tagsHTML === 'function') { const _t = tagsHTML; tagsHTML = function (i) { let h = _t.apply(this, arguments); try { if (aberto(i) && i.etapa !== 'novo') { const p = prox(i); h += !p ? '<span class="pill" style="background:var(--warn-s);color:var(--warn)">Sem próxima ação</span>' : new Date(p.quando) < new Date() ? `<span class="pill" style="background:var(--bad-s);color:var(--bad)" title="${esc(p.nota)}">Próxima ação atrasada</span>` : `<span class="pill" title="${esc(p.nota)}">Próxima: ${fdh(p.quando)}</span>`; } } catch (e) { self.__eng && __eng(e); } return h; }; }
  if (PROXIMA_ACAO && typeof desenharPerfil === 'function') { const _p = desenharPerfil; desenharPerfil = function () { const r = _p.apply(this, arguments); try { const el = $('#pf'), i = atual(); if (el && i && aberto(i) && !$('#pf-pa', el)) { const p = prox(i), top = el.querySelector('.pf-top'); const s = document.createElement('div'); s.className = 'pf-sec'; s.id = 'pf-pa'; s.innerHTML = `<h4>Próxima ação</h4>${p ? `<p style="margin:0 0 4px"><b>${fdh(p.quando)}</b>${new Date(p.quando) < new Date() ? ' <span class="pill" style="background:var(--bad-s);color:var(--bad)">atrasada</span>' : ''}</p><p class="hint" style="margin:0 0 8px">${esc(p.nota)}${p.por ? ' · ' + esc(p.por) : ''}</p>` : '<p class="hint" style="margin:0 0 8px">Nenhuma próxima ação marcada.</p>'}<button class="btn sec sm" id="pf-pa-b">${p ? 'Feito, marcar a próxima' : 'Definir próxima ação'}</button>`; if (top) top.after(s); else el.prepend(s); $('#pf-pa-b', s).onclick = () => pedirProxima(i, false); } } catch (e) { self.__eng && __eng(e); } return r; }; }

  /* ---------- tempo de primeira resposta por atendente ---------- */
  function espera(i) {
    let ms = [], cli = 'cliente', eq = (m) => m.de === 'equipe' && m.por !== 'pesquisa';
    if (i.canal === 'wa') ms = C.sel === i.key ? (C.msgs || []) : [];
    else if (i.canal === 'sistema') { ms = (i.raw && i.raw.msgs) || []; cli = 'rh'; eq = (m) => m.de === 'dono'; }
    if (!ms.length) return i.ultimaDe === 'cliente' && (i.clienteDesde || i.em) ? { desde: i.clienteDesde || i.em, primeira: i.etapa === 'novo' } : null;
    let k = ms.length - 1; if (!ms[k] || ms[k].de !== cli) return null;
    while (k > 0 && ms[k - 1].de === cli) k--;
    let primeira = true; for (let j = k - 1; j >= 0; j--) { const m = ms[j]; if (eq(m)) { primeira = false; break; } if (m.de === 'sistema' && /finaliz|encerr/i.test(m.t || '')) break; }
    return ms[k].em ? { desde: ms[k].em, primeira } : null;
  }
  const feitos = new Set();
  function registrarResp(i, desde, primeira) {
    try {
      if (!desde || !FB || !C.uid) return; const k = i.key + '|' + desde; if (feitos.has(k)) return; feitos.add(k); const min = Math.max(0, Math.round((Date.now() - new Date(desde).getTime()) / 60000)); if (!isFinite(min) || min > 60 * 24 * 30) return;
      FB.db.collection('logEquipe').add({ uid: C.uid, email: (C.user && C.user.email) || '', nome: C.nome || '', papel: C.papel || '', acao: 'crm-resp', txt: `${primeira ? 'Primeira resposta' : 'Resposta'} em ${minFmt(min)}: ${String(i.nome || '').slice(0, 80)}`, min, primeira: !!primeira, canal: i.canal, fila: i.fila || '', em: new Date().toISOString() }).catch((e) => { self.__eng && __eng(e); });
    } catch (e) { self.__eng && __eng(e); }
  }
  const embrulharEnvio = (nome) => { const f = window[nome]; if (typeof f !== 'function') return null; return function (i, t, extra) { const w = extra && (extra.por === 'pesquisa' || extra.auto) ? null : espera(i); return f.apply(this, arguments).then((r) => { if (w) registrarResp(i, w.desde, w.primeira); return r; }); }; };
  { const g = embrulharEnvio('enviarWA'); if (g) enviarWA = g; }
  { const g = embrulharEnvio('enviarSup'); if (g) enviarSup = g; }
  if (typeof assumir === 'function') { const _a = assumir; assumir = async function (i) { const lead = i && i.canal === 'lead' && (i.raw.status || 'novo') === 'novo'; const r = await _a.apply(this, arguments); if (lead) registrarResp(i, i.raw.em, true); if (i) exigir(i.key); return r; }; }
  if (typeof leadParaWhats === 'function') { const _l = leadParaWhats; leadParaWhats = async function (i) { const lead = i && (i.raw.status || 'novo') === 'novo'; const r = await _l.apply(this, arguments); if (lead) registrarResp(i, i.raw.em, true); return r; }; }
  if (typeof enviar === 'function') { const _e = enviar; enviar = async function () { const i = atual(), nota = !!C.nota; const r = await _e.apply(this, arguments); if (i && !nota) exigir(i.key); return r; }; }
  if (typeof moverEtapa === 'function') { const _m = moverEtapa; moverEtapa = async function (key, et) { const r = await _m.apply(this, arguments); if (et === 'atendendo' || et === 'aguardando') exigir(key); return r; }; }

  const med = (a) => { if (!a.length) return null; const s = a.slice().sort((x, y) => x - y), h = s.length >> 1; return s.length % 2 ? s[h] : Math.round((s[h - 1] + s[h]) / 2); };
  const fm = (n) => n == null ? '—' : minFmt(n);
  async function abrirTempos(dias) {
    dias = dias || 30; modal('Tempo de resposta por atendente', '<div id="tr-c"><p class="hint">Calculando…</p></div>', { largo: true, foot: '<button class="btn sec" data-close>Fechar</button>' });
    let l = []; try { l = (await FB.db.collection('logEquipe').where('acao', '==', 'crm-resp').get()).docs.map((d) => d.data()); } catch (e) { const c = $('#tr-c'); if (c) c.innerHTML = '<p class="hint">Não foi possível ler: ' + esc(e.code || e.message) + '</p>'; return; }
    const ini = new Date(Date.now() - dias * 864e5).toISOString(), g = {};
    l.filter((x) => (x.em || '') >= ini && typeof x.min === 'number').forEach((x) => { const k = x.email || x.uid; const o = (g[k] = g[k] || { nome: x.nome || x.email, pri: [], todas: [] }); o.todas.push(x.min); if (x.primeira) o.pri.push(x.min); });
    const linhas = Object.values(g).sort((a, b) => (med(a.pri) ?? 1e9) - (med(b.pri) ?? 1e9));
    const cor = (n) => n == null ? '' : n <= 15 ? 'color:var(--ok)' : n <= 60 ? 'color:var(--warn)' : 'color:var(--bad)';
    const c = $('#tr-c'); if (!c) return;
    c.innerHTML = `<div class="tabs" style="margin-bottom:10px">${[7, 30, 90].map((d) => `<button data-trd="${d}" class="${d === dias ? 'on' : ''}">${d} dias</button>`).join('')}</div>
      ${linhas.length ? `<div style="overflow:auto"><table style="width:100%;border-collapse:collapse"><thead><tr><th style="text-align:left">Atendente</th><th class="n">1ª resposta (mediana)</th><th class="n">1ª resposta (média)</th><th class="n">Atendimentos</th><th class="n">Todas as respostas (mediana)</th></tr></thead><tbody>${linhas.map((o) => { const mp = med(o.pri), av = o.pri.length ? Math.round(o.pri.reduce((s, n) => s + n, 0) / o.pri.length) : null; return `<tr><td><b>${esc(o.nome)}</b></td><td class="n" style="${cor(mp)};font-weight:700">${fm(mp)}</td><td class="n">${fm(av)}</td><td class="n">${o.pri.length}</td><td class="n">${fm(med(o.todas))} <span class="hint">(${o.todas.length})</span></td></tr>`; }).join('')}</tbody></table></div>`
      : '<p class="hint">Ainda não há respostas registradas neste período. O registro começa a contar a partir de hoje.</p>'}
      <p class="hint" style="margin:10px 0 0">Primeira resposta: do cliente escrever (ou do lead chegar pelo site) até a primeira mensagem da equipe naquele atendimento. Conta o tempo corrido, inclusive fora do horário.</p>`;
    $$('[data-trd]', c).forEach((b) => (b.onclick = () => abrirTempos(+b.dataset.trd)));
  }
  window.crmAbrirTempos = abrirTempos;
  if (typeof desenharNav === 'function') { const _n = desenharNav; desenharNav = function () { const r = _n.apply(this, arguments); try { const rt = $('#nv-rt'); if (rt && dono() && !$('#nv-tr')) { rt.insertAdjacentHTML('afterend', `<button id="nv-tr">${I('relogio') || I('calendario')}<span>Tempo de resposta</span></button>`); const b = $('#nv-tr'); b.className = rt.className; b.onclick = () => { const n = $('#nav'); if (n) n.classList.remove('aberto'); abrirTempos(30); }; } } catch (e) { self.__eng && __eng(e); } return r; }; }
  try { if (C.user && $('#nav')) desenharNav(); } catch (e) { self.__eng && __eng(e); }
})();
