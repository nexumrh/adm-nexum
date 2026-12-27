/* =====================================================================
   Inspetor de dados e Reparos com 1 clique (27/12/2026, pedido da Wevellen,
   itens 5 e 6 de "Painel do Dono: novas telas para resolver problemas").
   Só a proprietária vê (as regras só deixam a conta dona ler e gravar os
   dados das empresas). Nada aqui precisa de regra nova no Firestore.

   Inspetor de dados (menu Clientes > Inspetor de dados)
   - Escolhe a empresa e escreve o motivo da consulta (fica registrado).
   - Funcionário, batida de ponto, documento e lançamento do banco de horas
     aparecem como estão no banco: cada campo, o caminho do registro e quem
     mexeu por último (ajustes do próprio dia, marcações e o histórico de
     ações do NEXUM RH). Batida que não existe mais: mostra o que o histórico
     diz sobre aquele dia.
   - Fotos e biometria nunca aparecem. CPF, PIS, RG, conta e PIX vêm
     escondidos; "Mostrar" revela e também fica registrado.
   - Cada consulta (início, busca, registro aberto, campo revelado) grava em
     logEquipe quem consultou, quando, a empresa, o registro e o motivo (LGPD).
     Se não der para registrar, o dado não aparece.

   Reparos com 1 clique (menu Clientes > Reparos com 1 clique)
   - Procura e conserta: batidas duplicadas (dois registros do mesmo dia ou
     marcação repetida em até 2 minutos), funcionário sem loja (ou com loja
     apagada), documento sem dono (Documentos do Portal e holerites) e banco
     de horas desatualizado (folga pelo banco aprovada sem o débito,
     lançamento repetido, lançamento de funcionário que não existe mais).
   - Antes de aplicar mostra a prévia de cada mudança, com caixa para tirar o
     que não quiser, e pede o motivo.
   - Guarda como cada registro estava em tenants/{empresa}/reparosNexum e
     reparosNexumItens: "Desfazer" no histórico volta tudo. No ponto, cada
     mudança também entra nos ajustes do dia, como qualquer ajuste do RH.
   - Cada reparo e cada desfazer entram em logEquipe e nos Logs de Auditoria
     da empresa ("Atendimento NEXUM"). Registro de ponto juntado em outro
     também vai para a Lixeira da empresa (lixeira-empresas-27dez.js).

   Voltar: tirar a linha <script src="inspetor-reparos-27dez.js"> do index.html.
   ===================================================================== */
(function () {
  'use strict';
  if (window.__insp27) return;
  if (typeof NAV === 'undefined' || typeof go !== 'function' || typeof modal !== 'function') return;
  window.__insp27 = 1;
  const W = window, D = document;
  const ok = f => { try { return f(); } catch (e) { self.__eng && __eng(e); return undefined; } };
  const E = s => (typeof esc === 'function' ? esc(s) : String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])));
  const SV = (d, w) => `<svg viewBox="0 0 24 24" width="${w || 18}" height="${w || 18}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const IC = {
    insp: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/><path d="M8 11h6M11 8v6"/>',
    repar: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4z"/>',
    pessoa: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    relogio: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    doc: '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M8 13h8M8 17h5"/>',
    banco: '<path d="M3 10h18M5 10v8M19 10v8M9 10v8M15 10v8M3 21h18M12 3 3 8h18z"/>',
    loja: '<path d="M3 9 5 4h14l2 5M4 9v11h16V9M9 20v-6h6v6"/><path d="M3 9a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0"/>',
    escudo: '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/><path d="m9 12 2 2 4-4"/>',
    olho: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    desfazer: '<path d="M9 14 4 9l5-5"/><path d="M4 9h11a5 5 0 0 1 0 10h-3"/>',
    ok: '<path d="m5 12 5 5 9-10"/>', alerta: '<path d="M12 3 2 20h20z"/><path d="M12 10v4M12 17h.01"/>',
    hist: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5M12 7v5l3 2"/>'
  };
  const MIN_DUP = 2; // marcações com até 2 minutos de diferença contam como repetidas
  const POR = 'NEXUM (suporte da plataforma)';
  const COLS_INSP = { colab: 'Funcionário', ponto: 'Batida de ponto', docs: 'Documento do Portal', holerites: 'Holerite', bh: 'Banco de horas' };
  const SENS = /^(cpf|rg|pis|pispasep|nis|ctps|cnh|titulo|tituloEleitor|banco|agencia|conta|pix|chavePix|cartaoSus|passaporte|reservista|senha|cns)$/i;
  const IMG = /^(foto|fotoB64|img|imagem|selfie|rosto|face|faces|descritor|descriptor|vetor|assinaturaImg|assinatura|anexo|arquivo|data|b64|pdf)$/i;

  const dono = () => ok(() => A.papel === 'dono' && (typeof papelAtual !== 'function' || papelAtual() === 'dono')) === true;
  const agora = () => new Date().toISOString();
  const tsMs = v => { if (!v) return null; if (typeof v === 'number') return v; if (v.toDate) return v.toDate().getTime(); if (v.seconds) return v.seconds * 1000; const t = Date.parse(v); return isNaN(t) ? null : t; };
  const fdh = v => { const t = tsMs(v); return t ? new Date(t).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }).replace(',', '') : '—'; };
  const fdia = s => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(s || '')); return m ? `${m[3]}/${m[2]}/${m[1]}` : (s || '—'); };
  const norm = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
  const hmS = m => { m = Math.round(+m || 0); const s = m < 0 ? '-' : '+'; m = Math.abs(m); return `${s}${Math.floor(m / 60)}h${String(m % 60).padStart(2, '0')}`; };
  const emailEu0 = () => ok(() => emailEu()) || String((FB.auth.currentUser || {}).email || '').toLowerCase();
  const nomeEu0 = () => ok(() => nomeEu()) || 'Proprietária';
  const tenants = () => (ok(() => A.tenants) || []).slice().sort((a, b) => String(a.nome || '').localeCompare(String(b.nome || ''), 'pt-BR'));
  const tPorId = id => tenants().find(t => t.id === id) || null;
  const FV = () => firebase.firestore.FieldValue;

  /* ---------- formato dos dados do NEXUM RH (FB.enc / FB.dec) ---------- */
  const temArr = v => Array.isArray(v) ? v.some(x => Array.isArray(x) || temArr(x)) : !!(v && typeof v === 'object') && Object.values(v).some(temArr);
  const encV = v => temArr(v) ? '\u0001J' + JSON.stringify(v) : v;
  const decV = v => { if (typeof v === 'string' && v.startsWith('\u0001J')) { try { return JSON.parse(v.slice(2)); } catch (e) { return v; } } if (v && typeof v.toDate === 'function') return v.toDate().toISOString(); return v; };
  const dec = o => { const r = {}; Object.keys(o || {}).forEach(k => { r[k] = decV(o[k]); }); return r; };
  const est = v => JSON.stringify(v, (k, x) => { if (x && typeof x.toDate === 'function') return x.toDate().toISOString(); if (x && typeof x === 'object' && !Array.isArray(x)) return Object.keys(x).sort().reduce((a, c) => (a[c] = x[c], a), {}); return x; });
  const ref = (tid, col, id) => FB.db.doc(`tenants/${tid}/${col}/${id}`);
  const ler = async (tid, col) => (await FB.db.collection(`tenants/${tid}/${col}`).get()).docs.map(d => ({ _id: d.id, _raw: d.data(), ...dec(d.data()) }));
  const lerOnde = async (tid, col, campo, op, v) => (await FB.db.collection(`tenants/${tid}/${col}`).where(campo, op, v).get()).docs.map(d => ({ _id: d.id, _raw: d.data(), ...dec(d.data()) }));
  const hhmm = s => { const m = /^(\d{1,2}):(\d{2})/.exec(String(s || '')); return m ? (+m[1]) * 60 + (+m[2]) : null; };
  const kb = s => Math.max(1, Math.round(String(s).length / 1024));
  const erroTxt = e => { const c = (e && (e.code || e.message)) || String(e || ''); return /permission/i.test(c) ? 'o Firebase recusou (só a conta dona da plataforma pode)' : c; };

  /* ---------- registro LGPD e histórico (logEquipe) ---------- */
  async function registrar(acao, txt, extra) {
    await FB.db.collection('logEquipe').add(Object.assign({ uid: A.uid || (FB.auth.currentUser || {}).uid, email: emailEu0(), nome: nomeEu0(), papel: 'dono', acao, txt: String(txt || '').slice(0, 300), em: agora() }, extra || {}));
  }

  /* ---------- seletor de empresa ---------- */
  function seletorEmpresa(id, valor) {
    const l = tenants();
    return `<div class="fld"><label for="${id}">Empresa</label><select class="inp" id="${id}"><option value="">Escolha a empresa</option>${l.map(t => `<option value="${E(t.id)}"${t.id === valor ? ' selected' : ''}>${E(t.nome || t.id)}</option>`).join('')}</select></div>`;
  }
  function abrirTela(v, titulo, fn) {
    A.view = v; D.querySelectorAll('.side .nav button[data-v]').forEach(b => b.classList.toggle('on', b.dataset.v === v));
    const sd = D.getElementById('side'); if (sd) sd.classList.remove('open');
    const tv = D.getElementById('t-view'); if (tv) tv.textContent = titulo;
    const el = D.getElementById('view'); if (!el) return; el.innerHTML = '';
    const c = D.querySelector('.content'); if (c) c.scrollTop = 0;
    if (!dono()) { el.innerHTML = `<section class="panel"><h2>${E(titulo)}</h2><p class="hint" style="margin:0">Só a proprietária da plataforma abre esta tela.</p></section>`; return; }
    fn(el);
  }

  /* =====================================================================
     INSPETOR DE DADOS
     ===================================================================== */
  const INS = { tid: '', motivo: '', inicio: '', aba: 'colab', colab: null, audit: null, cfg: null, busca: '' };
  function fimSessao() { INS.tid = ''; INS.motivo = ''; INS.colab = null; INS.audit = null; INS.cfg = null; INS.busca = ''; }

  function vInsp(el) {
    const t = INS.tid ? tPorId(INS.tid) : null;
    if (!t) return telaInicioInsp(el);
    el.innerHTML = `<section class="panel ins-hero"><div class="ins-ht"><span class="ins-hi">${SV(IC.insp, 22)}</span><div><h2>Inspetor de dados · ${E(t.nome)}</h2><p>Motivo registrado: ${E(INS.motivo)}</p></div><button class="btn sec sm" type="button" id="ins-fim">Encerrar consulta</button></div></section>
      <section class="panel"><div class="tabs ins-tabs" role="tablist">${[['colab', 'Funcionário'], ['ponto', 'Batida de ponto'], ['docs', 'Documento'], ['bh', 'Banco de horas']].map(([k, l]) => `<button type="button" role="tab" data-ia="${k}" class="${INS.aba === k ? 'on' : ''}" aria-selected="${INS.aba === k}">${E(l)}</button>`).join('')}</div><div id="ins-ab"><p class="hint">Lendo os funcionários…</p></div></section>
      <p class="hint ins-lgpd">${SV(IC.escudo, 16)} Cada busca e cada registro aberto ficam gravados com o seu nome, a hora, a empresa e o motivo. Fotos e biometria nunca aparecem aqui.</p>`;
    el.querySelector('#ins-fim').onclick = async () => { ok(() => registrar('inspetor-fim', `Encerrou a consulta de dados da ${t.nome}`, { tid: t.id })); fimSessao(); go('insp'); };
    el.querySelectorAll('[data-ia]').forEach(b => b.onclick = () => { INS.aba = b.dataset.ia; INS.busca = ''; vInsp(el); });
    carregarColab(t).then(() => { const ab = el.querySelector('#ins-ab'); if (ab && ab.isConnected) abaInsp(ab, t); }).catch(e => { const ab = el.querySelector('#ins-ab'); if (ab) ab.innerHTML = `<div class="empty">Não foi possível ler os dados: ${E(erroTxt(e))}</div>`; });
  }
  async function carregarColab(t) {
    if (INS.colab && INS.colab.tid === t.id) return;
    const [l, cfg] = await Promise.all([ler(t.id, 'colab'), FB.db.doc(`tenants/${t.id}/meta/config`).get().then(s => s.exists ? dec(s.data()) : {}).catch(() => ({}))]);
    INS.colab = { tid: t.id, l: l.sort((a, b) => String(a.nome || '').localeCompare(String(b.nome || ''), 'pt-BR')) }; INS.cfg = cfg;
  }
  const colabNome = id => { const c = INS.colab && INS.colab.l.find(x => x._id === id || x.id === id); return c ? c.nome : ''; };
  const nomeLoja = (cfg, id) => { const l = ((cfg || {}).lojas || []).find(x => x && x.id === id); return l ? l.nome : ''; };

  function telaInicioInsp(el) {
    el.innerHTML = `<section class="panel ins-hero"><div class="ins-ht"><span class="ins-hi">${SV(IC.insp, 22)}</span><div><h2>Inspetor de dados</h2><p>Para casos como "sumiu meu ponto": mostra o registro como está no banco e quem mexeu nele por último.</p></div></div></section>
      <section class="panel"><div class="ins-g2">${seletorEmpresa('ins-emp', '')}
        <div class="fld"><label for="ins-mo">Motivo da consulta (fica registrado)</label><textarea class="inp" id="ins-mo" rows="2" maxlength="300" placeholder="Ex.: chamado 2026-1234, a empresa diz que sumiu o ponto da Maria em 20/12"></textarea></div></div>
        <div class="row" style="justify-content:flex-end;margin-top:12px"><button class="btn" type="button" id="ins-ok">${SV(IC.insp, 16)} Começar a consulta</button></div>
        <p class="hint" style="margin:10px 0 0">${SV(IC.escudo, 15)} A LGPD pede um motivo para olhar os dados de uma empresa. A consulta inteira fica registrada no histórico abaixo.</p></section>
      <section class="panel"><h2 class="ins-t2">${SV(IC.hist, 18)} Últimas consultas registradas</h2><div id="ins-hl"><p class="hint">Lendo…</p></div></section>`;
    el.querySelector('#ins-ok').onclick = async function () {
      const tid = el.querySelector('#ins-emp').value, mo = el.querySelector('#ins-mo').value.trim();
      if (!tid) { toast('Escolha a empresa.', true); return; }
      if (mo.length < 10) { toast('Escreva o motivo da consulta (pelo menos 10 letras).', true); el.querySelector('#ins-mo').focus(); return; }
      const t = tPorId(tid); this.disabled = true;
      try { await registrar('inspetor-inicio', `Começou a consultar dados da ${t.nome}: ${mo}`, { tid, motivo: mo }); }
      catch (e) { this.disabled = false; toast('Não foi possível registrar a consulta, por isso ela não começou: ' + erroTxt(e), true); return; }
      INS.tid = tid; INS.motivo = mo; INS.inicio = agora(); INS.aba = 'colab'; INS.colab = null; INS.audit = null; go('insp');
    };
    histConsultas(el.querySelector('#ins-hl'));
  }
  async function histConsultas(box) {
    if (!box) return;
    let l = [];
    try { l = (await FB.db.collection('logEquipe').where('acao', 'in', ['inspetor-inicio', 'inspetor-abriu', 'inspetor-revelou', 'inspetor-busca']).get()).docs.map(d => d.data()); }
    catch (e) { box.innerHTML = `<div class="empty">Não foi possível ler o histórico: ${E(erroTxt(e))}</div>`; return; }
    l.sort((a, b) => String(b.em || '').localeCompare(String(a.em || ''))); l = l.slice(0, 40);
    if (!box.isConnected) return;
    box.innerHTML = l.length ? `<ul class="list ins-hl">${l.map(x => `<li><div class="t"><div><b>${E(x.nome || x.email || '')}</b> <span class="hint">${E(fdh(x.em))}</span></div><div>${E(x.txt || '')}</div></div></li>`).join('')}</ul>` : '<div class="empty">Nenhuma consulta registrada ainda.</div>';
  }

  /* ---------- abas ---------- */
  function seletorColab(id, valor, comSemDono) {
    const l = (INS.colab && INS.colab.l) || [];
    return `<div class="fld"><label for="${id}">Funcionário</label><select class="inp" id="${id}"><option value="">Escolha</option>${comSemDono ? '<option value="__semdono"' + (valor === '__semdono' ? ' selected' : '') + '>Sem dono (funcionário vazio ou apagado)</option>' : ''}${l.map(c => `<option value="${E(c._id)}"${c._id === valor ? ' selected' : ''}>${E(c.nome || c._id)}${c.status === 'desligado' ? ' (desligado)' : ''}</option>`).join('')}</select></div>`;
  }
  function abaInsp(ab, t) {
    const k = INS.aba;
    if (k === 'colab') {
      ab.innerHTML = `<div class="ins-g2"><div class="fld"><label for="ins-q">Nome, CPF ou matrícula</label><input class="inp" id="ins-q" value="${E(INS.busca)}" placeholder="Digite e aperte Enter" autocomplete="off"></div><div class="fld ins-bt"><button class="btn" type="button" id="ins-b">Procurar</button></div></div><div id="ins-r"></div>`;
      const buscar = async () => {
        const q = ab.querySelector('#ins-q').value.trim(); INS.busca = q; if (q.length < 2) { toast('Digite pelo menos 2 letras ou números.', true); return; }
        const nq = norm(q), dq = q.replace(/\D/g, '');
        const r = INS.colab.l.filter(c => norm(c.nome).includes(nq) || (dq.length >= 3 && String(c.cpf || '').replace(/\D/g, '').includes(dq)) || String(c.matricula || c.cracha || '') === q);
        try { await registrar('inspetor-busca', `Procurou funcionário "${q.slice(0, 40)}" na ${t.nome} (${r.length} achado${r.length === 1 ? '' : 's'})`, { tid: t.id, col: 'colab', motivo: INS.motivo }); }
        catch (e) { toast('Não foi possível registrar a busca: ' + erroTxt(e), true); return; }
        const box = ab.querySelector('#ins-r');
        box.innerHTML = r.length ? `<ul class="list">${r.slice(0, 50).map(c => `<li><div class="av">${E(String(c.nome || '?').slice(0, 2).toUpperCase())}</div><div class="t"><div><b>${E(c.nome || '')}</b> ${c.status === 'desligado' ? '<span class="pill">desligado</span>' : ''}</div><div>${E(c.cargo || '')}${c.loja ? ' · ' + E(nomeLoja(INS.cfg, c.loja) || 'loja ' + c.loja) : ' · sem loja'}</div></div><button class="btn sec sm" type="button" data-ab="${E(c._id)}">Abrir registro</button></li>`).join('')}</ul>` : '<div class="empty">Ninguém com esse nome, CPF ou matrícula.</div>';
        box.querySelectorAll('[data-ab]').forEach(b => b.onclick = () => abrirRegistro(t, 'colab', b.dataset.ab));
      };
      ab.querySelector('#ins-b').onclick = buscar; ab.querySelector('#ins-q').onkeydown = e => { if (e.key === 'Enter') buscar(); };
      return;
    }
    if (k === 'ponto') {
      const hj = new Date(); const hoje = `${hj.getFullYear()}-${String(hj.getMonth() + 1).padStart(2, '0')}-${String(hj.getDate()).padStart(2, '0')}`;
      ab.innerHTML = `<div class="ins-g3">${seletorColab('ins-c', INS.selC || '')}<div class="fld"><label for="ins-d">Dia</label><input class="inp" type="date" id="ins-d" value="${E(INS.selD || hoje)}" max="${hoje}"></div><div class="fld ins-bt"><button class="btn" type="button" id="ins-b">Ver o dia</button></div></div><div id="ins-r"></div>`;
      ab.querySelector('#ins-b').onclick = async () => {
        const cid = ab.querySelector('#ins-c').value, dia = ab.querySelector('#ins-d').value; INS.selC = cid; INS.selD = dia;
        if (!cid || !dia) { toast('Escolha o funcionário e o dia.', true); return; }
        const nome = colabNome(cid);
        try { await registrar('inspetor-busca', `Procurou o ponto de ${nome} em ${fdia(dia)} na ${t.nome}`, { tid: t.id, col: 'ponto', colabId: cid, dia, motivo: INS.motivo }); }
        catch (e) { toast('Não foi possível registrar a busca: ' + erroTxt(e), true); return; }
        const box = ab.querySelector('#ins-r'); box.innerHTML = '<p class="hint">Lendo o ponto…</p>';
        let l = [];
        try { l = await lerOnde(t.id, 'ponto', 'colabId', '==', cid); } catch (e) { box.innerHTML = `<div class="empty">Não foi possível ler o ponto: ${E(erroTxt(e))}</div>`; return; }
        const doDia = l.filter(p => p.data === dia), mes = dia.slice(0, 7), doMes = l.filter(p => String(p.data || '').slice(0, 7) === mes).sort((a, b) => String(a.data).localeCompare(String(b.data)));
        let h = '';
        if (doDia.length) h += `<h3 class="ins-t3">${E(fdia(dia))}: ${doDia.length} registro${doDia.length > 1 ? 's' : ''} no banco${doDia.length > 1 ? ' <span class="pill warn">repetido, veja em Reparos</span>' : ''}</h3><ul class="list">${doDia.map(p => `<li><div class="t"><div><b>${E((Array.isArray(p.marc) ? p.marc : []).join('  ·  ') || 'sem marcações')}</b></div><div class="hint">registro ${E(p._id)}${p.ajustes && p.ajustes.length ? ' · ' + p.ajustes.length + ' ajuste(s)' : ''}</div></div><button class="btn sec sm" type="button" data-ab="${E(p._id)}">Abrir registro</button></li>`).join('')}</ul>`;
        else {
          const au = await auditDe(t, nome, dia);
          h += `<div class="ins-alerta">${SV(IC.alerta, 18)}<div><b>Não existe registro de ponto de ${E(nome)} em ${E(fdia(dia))} no banco.</b><span>${au.length ? 'O histórico de ações do NEXUM RH tem estas linhas sobre a pessoa e o dia:' : 'O histórico de ações do NEXUM RH não tem nada sobre a pessoa nesse dia (ele guarda as últimas 500 ações). A batida pode nunca ter chegado ao banco: veja no Portal se o aparelho estava sem internet.'}</span></div></div>`;
          if (au.length) h += `<ul class="list">${au.map(a => `<li><div class="t"><div><b>${E(a.por || '')}</b> <span class="hint">${E(fdh(a.em))}</span></div><div>${E(a.acao || '')}</div></div></li>`).join('')}</ul>`;
        }
        h += `<h3 class="ins-t3">Outros dias de ${E(mes.split('-').reverse().join('/'))}</h3>` + (doMes.filter(p => p.data !== dia).length ? `<div class="tbl-wrap"><table><thead><tr><th>Dia</th><th>Marcações</th><th></th></tr></thead><tbody>${doMes.filter(p => p.data !== dia).map(p => `<tr><td>${E(fdia(p.data))}</td><td>${E((Array.isArray(p.marc) ? p.marc : []).join('  ·  '))}</td><td style="text-align:right"><button class="btn ghost sm" type="button" data-ab="${E(p._id)}">Abrir</button></td></tr>`).join('')}</tbody></table></div>` : '<div class="empty">Nenhum outro dia no mês.</div>');
        box.innerHTML = h;
        box.querySelectorAll('[data-ab]').forEach(b => b.onclick = () => abrirRegistro(t, 'ponto', b.dataset.ab));
      };
      return;
    }
    if (k === 'docs' || k === 'bh') {
      const docs = k === 'docs';
      ab.innerHTML = `<div class="ins-g2">${seletorColab('ins-c', INS.selC2 || '', docs)}<div class="fld ins-bt"><button class="btn" type="button" id="ins-b">${docs ? 'Ver documentos' : 'Ver lançamentos'}</button></div></div><div id="ins-r"></div>`;
      ab.querySelector('#ins-b').onclick = async () => {
        const cid = ab.querySelector('#ins-c').value; INS.selC2 = cid; if (!cid) { toast('Escolha o funcionário.', true); return; }
        const semDono = cid === '__semdono', nome = semDono ? 'sem dono' : colabNome(cid);
        try { await registrar('inspetor-busca', `Procurou ${docs ? 'documentos' : 'o banco de horas'} de ${nome} na ${t.nome}`, { tid: t.id, col: docs ? 'docs' : 'bh', colabId: semDono ? '' : cid, motivo: INS.motivo }); }
        catch (e) { toast('Não foi possível registrar a busca: ' + erroTxt(e), true); return; }
        const box = ab.querySelector('#ins-r'); box.innerHTML = '<p class="hint">Lendo…</p>';
        let l = [];
        try {
          if (docs) {
            const cols = ['docs', 'holerites'];
            if (semDono) { const ids = new Set(INS.colab.l.map(c => c._id)); for (const c of cols) (await ler(t.id, c)).forEach(d => { if (!d.colabId || !ids.has(d.colabId)) l.push({ ...d, _col: c }); }); }
            else for (const c of cols) (await lerOnde(t.id, c, 'colabId', '==', cid)).forEach(d => l.push({ ...d, _col: c }));
          } else (await lerOnde(t.id, 'bh', 'colabId', '==', cid)).forEach(d => l.push({ ...d, _col: 'bh' }));
        } catch (e) { box.innerHTML = `<div class="empty">Não foi possível ler: ${E(erroTxt(e))}</div>`; return; }
        l.sort((a, b) => String(b.data || b.enviadoEm || b.comp || b.em || '').localeCompare(String(a.data || a.enviadoEm || a.comp || a.em || '')));
        if (!docs) { let s = 0; l.slice().reverse().forEach(x => { s += +x.min || 0; }); }
        box.innerHTML = l.length ? `<div class="tbl-wrap"><table><thead><tr>${docs ? '<th>Documento</th><th>Tipo</th><th>Situação</th><th>Data</th>' : '<th>Dia</th><th>Descrição</th><th>Horas</th>'}<th></th></tr></thead><tbody>${l.slice(0, 200).map(d => docs
          ? `<tr><td><b>${E(d.titulo || d.nome || (d.comp ? 'Holerite ' + d.comp : d._id))}</b></td><td>${E(COLS_INSP[d._col])}</td><td>${E(d.status || '')}</td><td>${E(fdh(d.enviadoEm || d.em || d.criadoEm))}</td><td style="text-align:right"><button class="btn ghost sm" type="button" data-ab="${E(d._id)}" data-col="${E(d._col)}">Abrir</button></td></tr>`
          : `<tr><td>${E(fdia(d.data))}</td><td>${E(d.desc || '')}</td><td>${E(hmS(d.min))}</td><td style="text-align:right"><button class="btn ghost sm" type="button" data-ab="${E(d._id)}" data-col="bh">Abrir</button></td></tr>`).join('')}</tbody></table></div><p class="hint" style="margin:8px 0 0">${l.length} registro${l.length > 1 ? 's' : ''}.${docs ? '' : ' O saldo do banco de horas é calculado na hora pelo NEXUM RH, somando o ponto e estes lançamentos.'}</p>` : `<div class="empty">${docs ? 'Nenhum documento.' : 'Nenhum lançamento manual no banco de horas.'}</div>`;
        box.querySelectorAll('[data-ab]').forEach(b => b.onclick = () => abrirRegistro(t, b.dataset.col, b.dataset.ab));
      };
    }
  }

  /* ---------- histórico de ações do NEXUM RH (coleção audit) ---------- */
  async function lerAudit(t) {
    if (INS.audit && INS.audit.tid === t.id) return INS.audit.l;
    let l = []; try { l = (await ler(t.id, 'audit')); } catch (e) { l = []; }
    INS.audit = { tid: t.id, l }; return l;
  }
  async function auditDe(t, nome, dia, extra) {
    const l = await lerAudit(t), n = norm(nome), pn = n.split(' ')[0], dd = dia ? fdia(dia) : '', curto = dd ? dd.slice(0, 5) : '';
    return l.filter(a => { const x = norm(a.acao); if (!x) return false; const temNome = n && (x.includes(n) || (pn.length > 2 && x.includes(pn + ' '))); if (!temNome) return false; if (dia) return x.includes(dd) || x.includes(curto); if (extra) return x.includes(norm(extra)); return true; })
      .sort((a, b) => String(b.em || '').localeCompare(String(a.em || ''))).slice(0, 30);
  }

  /* ---------- quem mexeu por último ---------- */
  function rastros(d) {
    const r = [];
    (Array.isArray(d.ajustes) ? d.ajustes : []).forEach(a => a && r.push({ em: a.em, por: a.por, o: a.j || 'Ajuste no dia', f: 'ajustes do dia' }));
    if (d.ev && typeof d.ev === 'object') Object.keys(d.ev).forEach(h => { const e = d.ev[h]; if (e && (e.em || e.por)) r.push({ em: e.em, por: e.por || (e.origem === 'bio' ? 'O próprio funcionário (rosto)' : e.origem || ''), o: `Marcação ${h}${e.origem ? ' (' + e.origem + ')' : ''}${e.motivo ? ': ' + e.motivo : ''}`, f: 'marcações' }); });
    const pares = [['criadoEm', 'criadoPor', 'Criou'], ['enviadoEm', 'por', 'Enviou'], ['respondidoEm', 'respondidoPor', 'Respondeu'], ['aprovadoEm', 'aprovadoPor', 'Aprovou'], ['assinadoEm', 'assinadoPor', 'Assinou'], ['atualizadoEm', 'atualizadoPor', 'Atualizou'], ['alteradoEm', 'alteradoPor', 'Alterou'], ['desligadoEm', 'desligadoPor', 'Desligou'], ['em', 'por', 'Registrou']];
    pares.forEach(([a, b, o]) => { if (d[a] || d[b]) r.push({ em: d[a], por: d[b] || '', o, f: 'campos do registro' }); });
    if (Array.isArray(d.hist)) d.hist.forEach(h => h && (h.em || h.data) && r.push({ em: h.em || h.data, por: h.por || '', o: [h.campo, h.de && 'de ' + h.de, h.para && 'para ' + h.para].filter(Boolean).join(' '), f: 'histórico do cadastro' }));
    if (d.reparoNexum && d.reparoNexum.em) r.push({ em: d.reparoNexum.em, por: d.reparoNexum.porNome || POR, o: 'Reparo do Painel do Dono', f: 'reparos' });
    return r.filter(x => x.em || x.por).sort((a, b) => (tsMs(b.em) || 0) - (tsMs(a.em) || 0));
  }

  /* ---------- registro aberto ---------- */
  function valorCampo(k, v, idx) {
    if (v === null || v === undefined || v === '') return '<span class="hint">vazio</span>';
    if (typeof v === 'boolean') return v ? 'sim' : 'não';
    if (typeof v === 'number') return E(String(v));
    if (typeof v === 'string') {
      if (/^data:/.test(v) || (IMG.test(k) && v.length > 200)) return `<span class="pill">imagem ou arquivo, ${kb(v)} KB, não mostrado</span>`;
      if (SENS.test(k)) return `<span class="ins-esc" data-rev="${idx}">${E(v.replace(/[0-9A-Za-z]/g, '•').slice(0, 24))}</span> <button class="btn ghost sm" type="button" data-rev="${idx}">${SV(IC.olho, 14)} Mostrar</button>`;
      if (v.length > 300) return `<details><summary>texto longo, ${kb(v)} KB</summary><div class="ins-long">${E(v.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').slice(0, 4000))}</div></details>`;
      return E(v);
    }
    if (Array.isArray(v) && v.every(x => typeof x !== 'object' || x === null)) return E(v.join('  ·  ')) || '<span class="hint">lista vazia</span>';
    let s = '';
    try { s = JSON.stringify(v, (kk, x) => (typeof x === 'string' && (/^data:/.test(x) || (IMG.test(kk) && x.length > 200))) ? `[imagem, ${kb(x)} KB]` : (SENS.test(kk) && typeof x === 'string' ? '[escondido]' : x), 2); } catch (e) { s = String(v); }
    return `<details><summary>${Array.isArray(v) ? v.length + ' itens' : Object.keys(v).length + ' campos'}</summary><pre class="ins-pre">${E(s.slice(0, 6000))}</pre></details>`;
  }
  async function abrirRegistro(t, col, id) {
    if (!(col in COLS_INSP)) return;
    let s;
    try { s = await ref(t.id, col, id).get(); } catch (e) { toast('Não foi possível ler o registro: ' + erroTxt(e), true); return; }
    const d = s.exists ? dec(s.data()) : null;
    const nome = col === 'colab' ? (d && d.nome) || colabNome(id) : colabNome(d && d.colabId);
    const rot = `${COLS_INSP[col]}${nome ? ' de ' + nome : ''}${d && d.data ? ' em ' + fdia(d.data) : ''}`;
    try { await registrar('inspetor-abriu', `Abriu ${rot} na ${t.nome}`, { tid: t.id, col, docId: id, motivo: INS.motivo }); }
    catch (e) { toast('Não foi possível registrar a consulta, por isso o registro não foi mostrado: ' + erroTxt(e), true); return; }
    if (!d) { modal(rot, `<div class="ins-alerta">${SV(IC.alerta, 18)}<div><b>Este registro não existe mais no banco.</b><span>Caminho: tenants/${E(t.id)}/${E(col)}/${E(id)}</span></div></div>`, { size: 'sm', foot: '<button class="btn sec" data-close>Fechar</button>' }); return; }
    const rs = rastros(d);
    const au = await auditDe(t, nome, col === 'ponto' ? d.data : '', col === 'docs' ? d.titulo : '');
    const ult = rs[0] || (au[0] ? { em: au[0].em, por: au[0].por, o: au[0].acao, f: 'histórico de ações do NEXUM RH' } : null);
    const chaves = Object.keys(d).filter(k => !/^(faces?|descritor|descriptor|vetor)$/i.test(k)).sort((a, b) => a.localeCompare(b));
    const rev = [];
    const linhas = chaves.map(k => { const i = rev.length; if (SENS.test(k) && typeof d[k] === 'string' && d[k]) rev.push(k); const lj = col === 'colab' && k === 'loja' && d[k] ? ' · ' + E(nomeLoja(INS.cfg, d[k]) || 'loja que não existe mais') : ''; return `<tr><th scope="row">${E(k)}</th><td>${valorCampo(k, d[k], i)}${lj}</td></tr>`; }).join('');
    modal(rot, `<div class="ins-cam"><span class="hint">Caminho no banco</span><code>tenants/${E(t.id)}/${E(col)}/${E(id)}</code></div>
      <div class="ins-ult">${SV(IC.relogio, 18)}<div>${ult ? `<b>Última mudança registrada: ${E(ult.por || 'sem nome')}, ${E(fdh(ult.em))}</b><span>${E(ult.o || '')} · fonte: ${E(ult.f)}</span>` : '<b>Nenhum registro de quem mexeu.</b><span>Este tipo de dado não guarda quem alterou, e o histórico de ações do NEXUM RH não tem nada sobre ele.</span>'}</div></div>
      ${rs.length > 1 || au.length ? `<details class="ins-det"><summary>Tudo o que se sabe de quem mexeu (${rs.length + au.length})</summary><ul class="list">${rs.map(x => `<li><div class="t"><div><b>${E(x.por || 'sem nome')}</b> <span class="hint">${E(fdh(x.em))} · ${E(x.f)}</span></div><div>${E(x.o || '')}</div></div></li>`).join('')}${au.map(a => `<li><div class="t"><div><b>${E(a.por || '')}</b> <span class="hint">${E(fdh(a.em))} · histórico de ações</span></div><div>${E(a.acao || '')}</div></div></li>`).join('')}</ul></details>` : ''}
      <div class="tbl-wrap ins-tab"><table><tbody>${linhas}</tbody></table></div>
      <p class="hint" style="margin:10px 0 0">O banco do Firebase não guarda sozinho quem alterou cada registro. "Quem mexeu" vem dos ajustes e marcações gravados no próprio registro e do histórico de ações do NEXUM RH (as últimas 500 ações da empresa). Fotos e biometria não aparecem.</p>`,
      { size: 'lg', foot: '<button class="btn sec" data-close>Fechar</button>', onMount: m => {
        m.classList.add('ins-md');
        m.querySelectorAll('button[data-rev]').forEach(b => b.onclick = async () => {
          const k = rev[+b.dataset.rev]; if (!k) return;
          try { await registrar('inspetor-revelou', `Mostrou o campo ${k} de ${rot} na ${t.nome}`, { tid: t.id, col, docId: id, campo: k, motivo: INS.motivo }); }
          catch (e) { toast('Não foi possível registrar, por isso o campo continua escondido: ' + erroTxt(e), true); return; }
          const sp = m.querySelector(`span[data-rev="${b.dataset.rev}"]`); if (sp) sp.textContent = String(d[k]); b.remove();
        });
      } });
  }

  /* =====================================================================
     REPAROS COM 1 CLIQUE
     ===================================================================== */
  const REP = { tid: '', dias: 90, scan: null, lendo: false };
  const TIPOS = {
    ponto: { t: 'Batidas duplicadas', ic: IC.relogio, s: 'Dois registros do mesmo dia para a mesma pessoa, ou a mesma marcação batida duas vezes em até 2 minutos.' },
    loja: { t: 'Funcionário sem loja', ic: IC.loja, s: 'Funcionário ativo sem loja ou com uma loja que foi apagada. O gestor de loja não enxerga essa pessoa.' },
    docs: { t: 'Documento sem dono', ic: IC.doc, s: 'Documento do Portal ou holerite sem funcionário, ou de um funcionário que foi apagado. Ninguém vê esse documento no Portal.' },
    bh: { t: 'Banco de horas desatualizado', ic: IC.banco, s: 'Folga pelo banco aprovada sem o débito, lançamento repetido ou lançamento de funcionário que não existe mais. O saldo aparece errado.' }
  };

  function vRepar(el) {
    const t = REP.tid ? tPorId(REP.tid) : null;
    el.innerHTML = `<section class="panel ins-hero"><div class="ins-ht"><span class="ins-hi">${SV(IC.repar, 22)}</span><div><h2>Reparos com 1 clique</h2><p>Acha e conserta batidas duplicadas, funcionário sem loja, documento sem dono e banco de horas desatualizado. Antes de aplicar, mostra a prévia do que vai mudar.</p></div></div>
      <div class="ins-g3" style="margin-top:14px">${seletorEmpresa('rp-emp', REP.tid)}<div class="fld"><label for="rp-dias">Ponto dos últimos</label><select class="inp" id="rp-dias">${[[30, '30 dias'], [90, '90 dias'], [365, '12 meses'], [0, 'Todo o período']].map(([v, l]) => `<option value="${v}"${+REP.dias === v ? ' selected' : ''}>${l}</option>`).join('')}</select></div><div class="fld ins-bt"><button class="btn" type="button" id="rp-ok">${SV(IC.insp, 16)} Procurar problemas</button></div></div></section>
      <div id="rp-res">${t ? '' : '<section class="panel"><div class="empty">Escolha a empresa e toque em Procurar problemas. Procurar não muda nada.</div></section>'}</div>
      <section class="panel"><h2 class="ins-t2">${SV(IC.hist, 18)} Reparos feitos${t ? ' na ' + E(t.nome) : ''}</h2><div id="rp-hist">${t ? '<p class="hint">Lendo…</p>' : '<div class="empty">Escolha a empresa para ver os reparos feitos e desfazer.</div>'}</div></section>`;
    el.querySelector('#rp-emp').onchange = e => { REP.tid = e.target.value; REP.scan = null; vRepar(el); };
    el.querySelector('#rp-dias').onchange = e => { REP.dias = +e.target.value; REP.scan = null; };
    el.querySelector('#rp-ok').onclick = () => { const tid = el.querySelector('#rp-emp').value; if (!tid) { toast('Escolha a empresa.', true); return; } REP.tid = tid; procurar(el, tPorId(tid)); };
    if (t) { if (REP.scan && REP.scan.tid === t.id) mostrarScan(el, t); histReparos(el.querySelector('#rp-hist'), t); }
  }

  async function procurar(el, t) {
    if (REP.lendo) return; REP.lendo = true;
    const box = el.querySelector('#rp-res'); box.innerHTML = '<section class="panel"><p class="hint" style="margin:0">Lendo os dados da empresa. Procurar não muda nada…</p></section>';
    try { REP.scan = await varrer(t, REP.dias); }
    catch (e) { REP.lendo = false; box.innerHTML = `<section class="panel"><div class="empty">Não foi possível ler os dados: ${E(erroTxt(e))}</div></section>`; return; }
    REP.lendo = false;
    ok(() => registrar('reparo-busca', `Procurou problemas nos dados da ${t.nome}: ${Object.keys(TIPOS).map(k => `${REP.scan[k].length} ${TIPOS[k].t.toLowerCase()}`).join(', ')}`, { tid: t.id }).catch(() => {}));
    if (A.view === 'repar' && box.isConnected) { mostrarScan(el, t); histReparos(el.querySelector('#rp-hist'), t); }
  }

  /* ---------- detecção ---------- */
  async function varrer(t, dias) {
    const tid = t.id;
    const desde = dias ? (() => { const d = new Date(); d.setDate(d.getDate() - dias); return d.toISOString().slice(0, 10); })() : '';
    const lerPonto = desde ? (async () => (await FB.db.collection(`tenants/${tid}/ponto`).where('data', '>=', desde).get()).docs.map(d => ({ _id: d.id, _raw: d.data(), ...dec(d.data()) })))() : ler(tid, 'ponto');
    const [colab, ponto, docs, hol, bh, solic, cfg] = await Promise.all([ler(tid, 'colab'), lerPonto, ler(tid, 'docs'), ler(tid, 'holerites'), ler(tid, 'bh'), ler(tid, 'solic'),
      FB.db.doc(`tenants/${tid}/meta/config`).get().then(s => s.exists ? dec(s.data()) : {})]);
    const ids = new Set(colab.map(c => c._id)), nome = id => (colab.find(c => c._id === id) || {}).nome || '';
    const r = { tid, em: agora(), dias, colab, cfg, ponto: [], loja: [], docs: [], bh: [] };

    /* batidas duplicadas */
    const grupos = {};
    ponto.filter(p => p.colabId && p.data && (!desde || p.data >= desde)).forEach(p => { (grupos[p.colabId + '|' + p.data] = grupos[p.colabId + '|' + p.data] || []).push(p); });
    Object.values(grupos).forEach(g => {
      const marcs = p => (Array.isArray(p.marc) ? p.marc : []).filter(x => typeof x === 'string');
      g.sort((a, b) => (b._id === `${b.colabId}_${b.data}`) - (a._id === `${a.colabId}_${a.data}`) || marcs(b).length - marcs(a).length || String(a._id).localeCompare(String(b._id)));
      const prim = g[0], outros = g.slice(1);
      const todas = [...new Set(g.flatMap(marcs))].sort((a, b) => (hhmm(a) ?? 9999) - (hhmm(b) ?? 9999) || a.localeCompare(b));
      const fica = [], sai = [];
      todas.forEach(m => { const v = hhmm(m), u = fica.length ? hhmm(fica[fica.length - 1]) : null; if (v != null && u != null && v - u >= 0 && v - u <= MIN_DUP) sai.push(m); else fica.push(m); });
      if (!outros.length && !sai.length) return;
      r.ponto.push({ k: 'p:' + prim._id, colabId: prim.colabId, nome: nome(prim.colabId) || '(funcionário apagado)', data: prim.data, prim, outros, antes: g.map(marcs), depois: fica, sai, marcar: true });
    });
    r.ponto.sort((a, b) => String(a.nome).localeCompare(String(b.nome), 'pt-BR') || String(b.data).localeCompare(String(a.data)));

    /* funcionário sem loja */
    const lojas = Array.isArray(cfg.lojas) ? cfg.lojas.filter(l => l && l.id) : [];
    if (lojas.length) {
      const idsLoja = new Set(lojas.map(l => l.id)), cont = {};
      colab.forEach(c => { if (c.loja && idsLoja.has(c.loja) && c.status !== 'desligado') cont[c.loja] = (cont[c.loja] || 0) + 1; });
      const sug = lojas.length === 1 ? lojas[0].id : (Object.entries(cont).sort((a, b) => b[1] - a[1])[0] || [lojas[0].id])[0];
      colab.filter(c => c.status !== 'desligado' && (!c.loja || !idsLoja.has(c.loja))).forEach(c => r.loja.push({ k: 'l:' + c._id, c, atual: c.loja || '', para: sug, marcar: true }));
    }
    r.lojas = lojas;

    /* documento sem dono */
    const ativos = colab.filter(c => c.nome);
    const sugDono = d => {
      const cpf = String(d.cpf || '').replace(/\D/g, '');
      if (cpf.length === 11) { const c = colab.find(x => String(x.cpf || '').replace(/\D/g, '') === cpf); if (c) return c._id; }
      const txt = norm([d.nome, d.colabNome, d.funcionario, d.titulo, d.desc].filter(x => typeof x === 'string').join(' '));
      const ach = ativos.filter(c => { const n = norm(c.nome); return n.split(' ').length > 1 && txt.includes(n); });
      return ach.length === 1 ? ach[0]._id : '';
    };
    [['docs', docs], ['holerites', hol]].forEach(([col, l]) => l.filter(d => !d.colabId || !ids.has(d.colabId)).forEach(d => { const s = sugDono(d); r.docs.push({ k: 'd:' + col + ':' + d._id, col, d, para: s, marcar: !!s }); }));

    /* banco de horas */
    const porSolic = {};
    bh.forEach(x => { if (x.solicId) (porSolic[x.solicId] = porSolic[x.solicId] || []).push(x); });
    solic.filter(s => s.tipo === 'folga' && s.status === 'aprovada' && s.dados && s.dados.bh && (+s.dados.min || +s.dados.debitoMin) > 0 && s.colabId && ids.has(s.colabId) && !porSolic[s._id])
      .forEach(s => { const min = +s.dados.min || +s.dados.debitoMin, dia = s.dados.dia || ''; r.bh.push({ k: 'b:falta:' + s._id, tipo: 'falta', nome: nome(s.colabId), colabId: s.colabId, data: dia, min: -min, desc: `Folga compensada em ${fdia(dia)}`, solic: s, marcar: true }); });
    Object.values(porSolic).filter(l => l.length > 1).forEach(l => { l.sort((a, b) => String(a._id).localeCompare(String(b._id))); l.slice(1).forEach(x => r.bh.push({ k: 'b:rep:' + x._id, tipo: 'repetido', nome: nome(x.colabId), colabId: x.colabId, data: x.data, min: x.min, desc: x.desc || '', x, certo: true, marcar: true })); });
    const iguais = {};
    bh.filter(x => !x.solicId).forEach(x => { const c = [x.colabId, x.data, x.min, x.desc || ''].join('|'); (iguais[c] = iguais[c] || []).push(x); });
    Object.values(iguais).filter(l => l.length > 1).forEach(l => { l.sort((a, b) => String(a._id).localeCompare(String(b._id))); const certo = /^pago na folha/i.test(l[0].desc || ''); l.slice(1).forEach(x => r.bh.push({ k: 'b:rep:' + x._id, tipo: 'repetido', nome: nome(x.colabId), colabId: x.colabId, data: x.data, min: x.min, desc: x.desc || '', x, certo, marcar: certo })); });
    bh.filter(x => !x.colabId || !ids.has(x.colabId)).forEach(x => { if (!r.bh.some(y => y.x && y.x._id === x._id)) r.bh.push({ k: 'b:orf:' + x._id, tipo: 'orfao', nome: '', colabId: x.colabId || '', data: x.data, min: x.min, desc: x.desc || '', x, marcar: true }); });
    return r;
  }

  function mostrarScan(el, t) {
    const s = REP.scan, box = el.querySelector('#rp-res'); if (!box) return;
    const total = Object.keys(TIPOS).reduce((a, k) => a + s[k].length, 0);
    box.innerHTML = `<section class="panel"><div class="ins-res-h"><div><h2 class="ins-t2" style="margin:0">${total ? `${total} problema${total > 1 ? 's' : ''} na ${E(t.nome)}` : `Nada para consertar na ${E(t.nome)}`}</h2><span class="hint">Lido em ${E(fdh(s.em))}${s.dias ? ` · ponto dos últimos ${s.dias} dias` : ' · ponto de todo o período'} · nada foi mudado</span></div></div>
      <div class="ins-cards">${Object.keys(TIPOS).map(k => { const n = s[k].length, extra = k === 'loja' && !s.lojas.length ? 'A empresa não usa lojas.' : ''; return `<div class="ins-card ${n ? 'tem' : 'zero'}"><span class="ins-ci">${SV(TIPOS[k].ic, 20)}</span><div class="ins-cb"><b>${E(TIPOS[k].t)}</b><span class="ins-n">${n ? n + ' para consertar' : 'tudo certo'}</span><small>${E(extra || TIPOS[k].s)}</small></div>${n ? `<button class="btn sm" type="button" data-pv="${k}">Ver prévia e consertar</button>` : `<span class="ins-okc">${SV(IC.ok, 18)}</span>`}</div>`; }).join('')}</div></section>`;
    box.querySelectorAll('[data-pv]').forEach(b => b.onclick = () => previa(el, t, b.dataset.pv));
  }

  /* ---------- prévia ---------- */
  function linhaPrevia(k, it, i, s) {
    const cx = `<input type="checkbox" data-i="${i}" ${it.marcar ? 'checked' : ''} aria-label="Incluir este reparo">`;
    if (k === 'ponto') {
      const o = it.outros.length ? `${it.outros.length + 1} registros do mesmo dia viram 1` : 'marcação repetida';
      return `<tr><td>${cx}</td><td><b>${E(it.nome)}</b><br><span class="hint">${E(fdia(it.data))} · ${E(o)}</span></td><td>${it.antes.map(m => `<div>${E(m.join('  ·  ') || 'sem marcações')}</div>`).join('')}</td><td><b>${E(it.depois.join('  ·  ') || 'sem marcações')}</b>${it.sai.length ? `<br><span class="hint">sai: ${E(it.sai.join(', '))}</span>` : ''}</td></tr>`;
    }
    if (k === 'loja') {
      const atual = it.atual ? `loja apagada (${E(it.atual)})` : 'sem loja';
      return `<tr><td>${cx}</td><td><b>${E(it.c.nome || it.c._id)}</b><br><span class="hint">${E(it.c.cargo || '')}</span></td><td>${atual}</td><td><select class="inp sm" data-lj="${i}" aria-label="Loja de ${E(it.c.nome || '')}">${s.lojas.map(l => `<option value="${E(l.id)}"${l.id === it.para ? ' selected' : ''}>${E(l.nome || l.id)}</option>`).join('')}</select></td></tr>`;
    }
    if (k === 'docs') {
      const d = it.d, tit = d.titulo || d.nome || (d.comp ? 'Holerite ' + d.comp : d._id), atual = d.colabId ? `funcionário apagado (${E(d.colabId)})` : 'sem funcionário';
      return `<tr><td>${cx}</td><td><b>${E(tit)}</b><br><span class="hint">${E(COLS_INSP[it.col])}${d.enviadoEm ? ' · ' + E(fdh(d.enviadoEm)) : ''}</span></td><td>${atual}</td><td><select class="inp sm" data-dn="${i}" aria-label="Dono de ${E(tit)}"><option value="">Escolha o funcionário</option>${s.colab.slice().sort((a, b) => String(a.nome || '').localeCompare(String(b.nome || ''), 'pt-BR')).map(c => `<option value="${E(c._id)}"${c._id === it.para ? ' selected' : ''}>${E(c.nome || c._id)}${c.status === 'desligado' ? ' (desligado)' : ''}</option>`).join('')}</select>${it.para ? '<br><span class="hint">sugerido pelo nome ou CPF no documento</span>' : ''}</td></tr>`;
    }
    const o = { falta: 'Folga pelo banco aprovada sem o débito', repetido: it.certo ? 'Lançamento repetido' : 'Lançamento igual a outro (confira)', orfao: 'Lançamento de funcionário que não existe mais' }[it.tipo];
    const fz = it.tipo === 'falta' ? `Lança o débito de ${E(hmS(it.min).slice(1))}` : 'Tira o lançamento';
    return `<tr><td>${cx}</td><td><b>${E(it.nome || '(funcionário apagado)')}</b><br><span class="hint">${E(o)}</span></td><td>${E(fdia(it.data))} · ${E(hmS(it.min))}<br><span class="hint">${E(it.desc)}</span></td><td>${fz}</td></tr>`;
  }
  function previa(el, t, k) {
    const s = REP.scan, l = s[k]; if (!l || !l.length) return;
    const cab = { ponto: ['Funcionário e dia', 'Como está', 'Como fica'], loja: ['Funcionário', 'Hoje', 'Vai para a loja'], docs: ['Documento', 'Dono hoje', 'Vai para'], bh: ['Funcionário', 'Lançamento', 'O que muda'] }[k];
    const aviso = { ponto: 'Cada dia consertado também ganha uma linha nos ajustes do ponto, como qualquer ajuste do RH. Nada é apagado de vez: o reparo guarda como estava e dá para desfazer.', loja: 'Só muda a loja do cadastro. O NEXUM RH da empresa atualiza sozinho a ficha do ponto.', docs: 'Só muda o dono do documento. Ele passa a aparecer no Portal do funcionário escolhido.', bh: 'O saldo do banco de horas é recalculado na hora pelo NEXUM RH. "Igual a outro (confira)" vem desmarcado: pode ser um lançamento de verdade feito duas vezes no mesmo dia.' }[k];
    modal(`Prévia: ${TIPOS[k].t}`, `<p class="hint" style="margin-top:0">${E(t.nome)} · ${l.length} ${l.length > 1 ? 'itens' : 'item'}. Tire a marca do que não quiser consertar.</p>
      <div class="tbl-wrap ins-pv"><table><thead><tr><th><input type="checkbox" id="pv-all" aria-label="Marcar ou desmarcar todos" checked></th>${cab.map(c => `<th>${c}</th>`).join('')}</tr></thead><tbody>${l.map((it, i) => linhaPrevia(k, it, i, s)).join('')}</tbody></table></div>
      <p class="hint ins-av">${SV(IC.escudo, 15)} ${E(aviso)}</p>
      <div class="fld"><label for="pv-mo">Motivo do reparo (fica registrado)</label><textarea class="inp" id="pv-mo" rows="2" maxlength="300" placeholder="Ex.: chamado da empresa, ponto da Maria aparecendo duas vezes em dezembro"></textarea></div>`,
      { size: 'lg', foot: `<button class="btn sec" data-close>Cancelar</button><button class="btn" id="pv-ok">Aplicar</button>`, onMount: m => {
        m.classList.add('ins-md');
        const conta = () => { const n = m.querySelectorAll('input[data-i]:checked').length, b = m.querySelector('#pv-ok'); b.textContent = n ? `Aplicar ${n} reparo${n > 1 ? 's' : ''}` : 'Aplicar'; b.disabled = !n; };
        m.querySelector('#pv-all').checked = l.every(x => x.marcar);
        m.querySelector('#pv-all').onchange = e => { m.querySelectorAll('input[data-i]').forEach(c => { c.checked = e.target.checked; }); conta(); };
        m.querySelectorAll('input[data-i]').forEach(c => c.onchange = conta);
        m.querySelectorAll('select[data-dn]').forEach(sl => sl.onchange = () => { const c = m.querySelector(`input[data-i="${sl.dataset.dn}"]`); if (c) c.checked = !!sl.value; conta(); });
        conta();
        m.querySelector('#pv-ok').onclick = async function () {
          const mo = m.querySelector('#pv-mo').value.trim();
          if (mo.length < 5) { toast('Escreva o motivo do reparo.', true); m.querySelector('#pv-mo').focus(); return; }
          const esc0 = [...m.querySelectorAll('input[data-i]:checked')].map(c => +c.dataset.i);
          const itens = esc0.map(i => { const it = l[i]; if (k === 'loja') return { ...it, para: m.querySelector(`select[data-lj="${i}"]`).value }; if (k === 'docs') return { ...it, para: m.querySelector(`select[data-dn="${i}"]`).value }; return it; });
          if (k === 'docs' && itens.some(x => !x.para)) { toast('Escolha o funcionário de cada documento marcado.', true); return; }
          this.disabled = true; this.textContent = 'Aplicando…';
          try {
            const res = await aplicar(t, k, itens, mo);
            closeModal(true); toast(`Pronto: ${res.n} reparo${res.n > 1 ? 's' : ''} aplicado${res.n > 1 ? 's' : ''} na ${t.nome}. Dá para desfazer em Reparos feitos.`);
            if (A.view === 'repar') procurar(el, t);
          } catch (e) { conta(); toast('O reparo não foi aplicado: ' + erroTxt(e), true); }
        };
      } });
  }

  /* ---------- aplicar ---------- */
  function planoDe(t, k, it, quem, em) {
    // devolve [{ col, id, acao: 'update'|'delete'|'create', antes, dados }] — dados = mudança (update), documento novo (create)
    const marca = { em, por: quem.email, porNome: quem.nome };
    if (k === 'ponto') {
      const p = it.prim, out = [];
      const ajustes = [].concat(...[p, ...it.outros].map(x => Array.isArray(x.ajustes) ? x.ajustes : []));
      const ev = Object.assign({}, ...it.outros.map(x => (x.ev && typeof x.ev === 'object') ? x.ev : {}), (p.ev && typeof p.ev === 'object') ? p.ev : {});
      it.sai.forEach(h => { if (ev[h] && !it.depois.includes(h)) delete ev[h]; });
      const j = [it.outros.length ? `${it.outros.length + 1} registros do mesmo dia juntados em um` : '', it.sai.length ? `marcação repetida removida (${it.sai.join(', ')})` : ''].filter(Boolean).join('; ');
      ajustes.push({ em, por: POR, j: `Reparo do suporte da plataforma: ${j}` });
      const extras = {}; it.outros.forEach(x => Object.keys(x._raw).forEach(c => { if (!c.includes('.') && !(c in p._raw) && !(c in extras) && !['id', 'colabId', 'data', 'marc', 'ajustes', 'ev'].includes(c)) extras[c] = x._raw[c]; }));
      const dados = Object.assign({}, extras, { marc: encV(it.depois), ajustes: encV(ajustes), reparoNexum: marca });
      if (Object.keys(ev).length || p._raw.ev !== undefined) dados.ev = encV(ev);
      out.push({ col: 'ponto', id: p._id, acao: 'update', antes: p._raw, dados });
      it.outros.forEach(x => out.push({ col: 'ponto', id: x._id, acao: 'delete', antes: x._raw }));
      return out;
    }
    if (k === 'loja') return [{ col: 'colab', id: it.c._id, acao: 'update', antes: it.c._raw, dados: { loja: it.para, reparoNexum: marca } }];
    if (k === 'docs') return [{ col: it.col, id: it.d._id, acao: 'update', antes: it.d._raw, dados: { colabId: it.para, reparoNexum: marca } }];
    if (it.tipo === 'falta') { const id = 'rp' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7); return [{ col: 'bh', id, acao: 'create', antes: null, dados: { id, colabId: it.colabId, data: it.data, min: it.min, desc: it.desc, por: POR, solicId: it.solic._id, tipo: 'folga', reparoNexum: marca } }]; }
    return [{ col: 'bh', id: it.x._id, acao: 'delete', antes: it.x._raw }];
  }
  function resumoItem(k, it) {
    if (k === 'ponto') return `${it.nome} ${fdia(it.data)}: ${it.depois.join(' ')}`;
    if (k === 'loja') return `${it.c.nome}: loja ${nomeLoja(REP.scan.cfg, it.para) || it.para}`;
    if (k === 'docs') return `${it.d.titulo || it.d.nome || it.d._id} para ${(REP.scan.colab.find(c => c._id === it.para) || {}).nome || it.para}`;
    return `${it.nome || 'sem funcionário'} ${fdia(it.data)} ${hmS(it.min)}: ${it.tipo === 'falta' ? 'débito lançado' : 'lançamento tirado'}`;
  }
  async function aplicar(t, k, itens, motivo) {
    const em = agora(), quem = { email: emailEu0(), nome: nomeEu0() };
    const rid = 'R' + em.replace(/\D/g, '').slice(0, 14) + Math.random().toString(36).slice(2, 6);
    const ops = []; itens.forEach(it => planoDe(t, k, it, quem, em).forEach(o => ops.push(o)));
    if (!ops.length) throw new Error('nada para aplicar');
    const resumoRef = ref(t.id, 'reparosNexum', rid);
    await resumoRef.set({ id: rid, tipo: k, titulo: TIPOS[k].t, em, por: quem.email, porNome: quem.nome, motivo, n: itens.length, ops: ops.length, status: 'aplicando', resumo: itens.slice(0, 60).map(it => resumoItem(k, it).slice(0, 160)), desfeito: null });
    // cada lote leva a cópia de antes e a mudança juntas: ou vão as duas, ou nenhuma
    let lote = FB.db.batch(), nLote = 0, bytes = 0, feitos = 0;
    const fechar = async () => { if (!nLote) return; await lote.commit(); lote = FB.db.batch(); nLote = 0; bytes = 0; };
    for (let i = 0; i < ops.length; i++) {
      const o = ops[i], tam = (JSON.stringify(o.antes || {}).length + JSON.stringify(o.dados || {}).length) * 2;
      if (nLote >= 300 || bytes + tam > 6e6) await fechar();
      const depois = o.acao === 'delete' ? null : o.acao === 'create' ? est(o.dados) : est(Object.assign({}, o.antes, o.dados));
      lote.set(ref(t.id, 'reparosNexumItens', `${rid}_${i}`), { rid, i, col: o.col, docId: o.id, acao: o.acao, antes: o.antes || null, depois, em });
      const r = ref(t.id, o.col, o.id);
      if (o.acao === 'update') lote.update(r, o.dados); else if (o.acao === 'delete') lote.delete(r); else lote.set(r, o.dados);
      nLote += 2; bytes += tam; feitos++;
    }
    try { await fechar(); }
    catch (e) { ok(() => resumoRef.update({ status: 'incompleto', erro: String(e.code || e.message || e).slice(0, 200) }).catch(() => {})); throw e; }
    await resumoRef.update({ status: 'aplicado', aplicadoEm: agora() });
    await auditEmpresa(t, `Reparo pelo atendimento NEXUM: ${itens.length} ${TIPOS[k].t.toLowerCase()} (${motivo})`);
    // registros do ponto juntados em outro também vão para a Lixeira da empresa (30 dias), como tudo o que é apagado
    const apagadosPonto = ops.filter(o => o.acao === 'delete' && o.col === 'ponto').map(o => ({ ...dec(o.antes), id: o.id }));
    if (apagadosPonto.length && W.nxLixeiraDono && typeof W.nxLixeiraDono.guardar === 'function') {
      try { await W.nxLixeiraDono.guardar(t.id, 'ponto', apagadosPonto, { resumo: `Reparo: ${apagadosPonto.length} registro${apagadosPonto.length > 1 ? 's' : ''} de ponto repetido${apagadosPonto.length > 1 ? 's' : ''} (as marcações foram juntadas no outro registro do mesmo dia)`, resumos: apagadosPonto.map(d => `${(REP.scan.colab.find(c => c._id === d.colabId) || {}).nome || ''} ${fdia(d.data)}`.trim()) }); } catch (e) { console.warn('[NEXUM] lixeira do reparo', e); }
    }
    ok(() => registrar('reparo', `Reparo na ${t.nome}: ${itens.length} ${TIPOS[k].t.toLowerCase()} (${motivo})`, { tid: t.id, rid, tipo: k, motivo }).catch(() => {}));
    return { n: itens.length, ops: feitos, rid };
  }

  /* linha nos Logs de Auditoria da própria empresa (o RH dela vê que o atendimento NEXUM mexeu) */
  async function auditEmpresa(t, acao) {
    try { const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 7); await ref(t.id, 'audit', id).set({ id, em: agora(), por: `Atendimento NEXUM (${nomeEu0()})`, acao: String(acao).slice(0, 400) }); }
    catch (e) { console.warn('[NEXUM] auditoria do reparo', e); }
  }

  /* ---------- histórico e desfazer ---------- */
  async function histReparos(box, t) {
    if (!box) return;
    let l = [];
    try { l = (await FB.db.collection(`tenants/${t.id}/reparosNexum`).get()).docs.map(d => d.data()); }
    catch (e) { box.innerHTML = `<div class="empty">Não foi possível ler: ${E(erroTxt(e))}</div>`; return; }
    l.sort((a, b) => String(b.em || '').localeCompare(String(a.em || '')));
    if (!box.isConnected) return;
    box.innerHTML = l.length ? `<ul class="list">${l.slice(0, 50).map(r => `<li style="align-items:flex-start"><div class="t" style="flex:1;min-width:0"><div><b>${E(r.titulo || r.tipo)}</b>: ${r.n || 0} ${r.n === 1 ? 'item' : 'itens'} ${r.desfeito ? '<span class="pill">desfeito</span>' : r.status === 'aplicado' ? '<span class="pill ok">aplicado</span>' : '<span class="pill warn">' + E(r.status === 'incompleto' ? 'incompleto' : 'em andamento') + '</span>'}</div>
      <div>${E(fdh(r.em))} · ${E(r.porNome || r.por || '')}${r.motivo ? ' · Motivo: ' + E(r.motivo) : ''}</div>${r.desfeito ? `<div class="hint">Desfeito em ${E(fdh(r.desfeito.em))} por ${E(r.desfeito.porNome || r.desfeito.por || '')}${r.desfeito.motivo ? ': ' + E(r.desfeito.motivo) : ''}</div>` : ''}
      ${(r.resumo || []).length ? `<details><summary class="hint">Ver o que mudou</summary><ul class="ins-rs">${r.resumo.map(x => `<li>${E(x)}</li>`).join('')}</ul></details>` : ''}</div>${!r.desfeito && r.status !== 'aplicando' ? `<button class="btn ghost sm" type="button" data-dz="${E(r.id)}">${SV(IC.desfazer, 14)} Desfazer</button>` : ''}</li>`).join('')}</ul>` : '<div class="empty">Nenhum reparo feito nesta empresa.</div>';
    box.querySelectorAll('[data-dz]').forEach(b => b.onclick = () => desfazer(t, l.find(r => r.id === b.dataset.dz), box));
  }
  async function desfazer(t, r, box) {
    if (!r) return;
    let itens = [];
    try { itens = (await FB.db.collection(`tenants/${t.id}/reparosNexumItens`).where('rid', '==', r.id).get()).docs.map(d => d.data()).sort((a, b) => a.i - b.i); }
    catch (e) { toast('Não foi possível ler o reparo: ' + erroTxt(e), true); return; }
    if (!itens.length) { toast('Este reparo não tem o que desfazer.', true); return; }
    const mud = [];
    for (const it of itens) { try { const s = await ref(t.id, it.col, it.docId).get(); const atual = s.exists ? est(s.data()) : null; if (atual !== it.depois) mud.push(it); } catch (e) { mud.push(it); } }
    modal('Desfazer o reparo', `<p style="margin-top:0">${E(r.titulo || '')}: ${r.n || itens.length} ${(r.n || itens.length) > 1 ? 'itens' : 'item'}, feito em ${E(fdh(r.em))}. Cada registro volta exatamente ao que era antes do reparo.</p>
      ${mud.length ? `<div class="ins-alerta">${SV(IC.alerta, 18)}<div><b>${mud.length} registro${mud.length > 1 ? 's mudaram' : ' mudou'} depois do reparo.</b><span>Desfazer também apaga essas mudanças mais novas (por exemplo, uma batida feita depois). Se não tiver certeza, abra o registro no Inspetor antes.</span></div></div>` : '<p class="hint">Ninguém mexeu nesses registros depois do reparo.</p>'}
      <div class="fld"><label for="dz-mo">Motivo (fica registrado)</label><textarea class="inp" id="dz-mo" rows="2" maxlength="300"></textarea></div>`,
      { size: 'sm', foot: `<button class="btn sec" data-close>Cancelar</button><button class="btn ${mud.length ? 'danger' : ''}" id="dz-ok">${SV(IC.desfazer, 15)} Desfazer o reparo</button>`, onMount: m => {
        m.querySelector('#dz-ok').onclick = async function () {
          const mo = m.querySelector('#dz-mo').value.trim(); if (mo.length < 5) { toast('Escreva o motivo.', true); m.querySelector('#dz-mo').focus(); return; }
          this.disabled = true;
          try {
            let lote = FB.db.batch(), n = 0;
            for (const it of itens.slice().reverse()) {
              const rr = ref(t.id, it.col, it.docId);
              if (it.acao === 'create') lote.delete(rr); else lote.set(rr, it.antes);
              if (++n >= 300) { await lote.commit(); lote = FB.db.batch(); n = 0; }
            }
            if (n) await lote.commit();
            const q = { em: agora(), por: emailEu0(), porNome: nomeEu0(), motivo: mo, mudados: mud.length };
            await ref(t.id, 'reparosNexum', r.id).update({ desfeito: q });
            await auditEmpresa(t, `Desfez pelo atendimento NEXUM o reparo "${r.titulo || r.tipo}" de ${fdh(r.em)} (${mo})`);
            ok(() => registrar('reparo-desfeito', `Desfez o reparo "${r.titulo || r.tipo}" na ${t.nome} (${mo})`, { tid: t.id, rid: r.id, motivo: mo }).catch(() => {}));
            closeModal(true); toast('Reparo desfeito: os registros voltaram ao que eram antes.');
            if (A.view === 'repar') { REP.scan = null; vRepar(D.getElementById('view')); }
          } catch (e) { this.disabled = false; toast('Não foi possível desfazer: ' + erroTxt(e), true); }
        };
      } });
  }

  /* =====================================================================
     menu e rotas
     ===================================================================== */
  if (typeof ICO === 'object') { ICO.insp = IC.insp; ICO.repar = IC.repar; }
  [['repar', 'Reparos com 1 clique'], ['insp', 'Inspetor de dados']].forEach(n => { if (!NAV.some(x => x[0] === n[0])) { let i = NAV.findIndex(x => x[0] === 'impl'); if (i < 0) i = NAV.findIndex(x => x[0] === 'empresas'); NAV.splice(i < 0 ? NAV.length : i + 1, 0, n); } });
  if (typeof MENU_GRUPOS !== 'undefined') { const g = MENU_GRUPOS.find(x => x[0] === 'CLIENTES'); if (g) ['insp', 'repar'].forEach(v => { if (!g[1].includes(v)) g[1].push(v); }); }
  { const _go = go; go = function (v, ms) {
    /* o Painel redesenha a tela aberta quando chega dado novo do banco (redesenhar): aqui isso apagaria a busca e o texto digitado */
    if ((v === 'insp' || v === 'repar') && ms && A.view === v && D.querySelector('#view .ins-hero')) return;
    if (v === 'insp') return abrirTela('insp', 'Inspetor de dados', vInsp);
    if (v === 'repar') return abrirTela('repar', 'Reparos com 1 clique', vRepar);
    return _go.apply(this, arguments);
  }; }
  setTimeout(() => ok(() => { if (A.user && D.getElementById('view') && !D.querySelector('.side .nav button[data-v="insp"]') && typeof podeVer === 'function' && podeVer('insp') && typeof renderApp === 'function') renderApp(); }), 0);
  W.nxInspetor = { abrir: (tid, motivo) => { INS.tid = tid; INS.motivo = motivo; go('insp'); }, varrer, _REP: REP, _INS: INS };

  const st = D.createElement('style');
  st.textContent = `.ins-hero .ins-ht{display:flex;gap:14px;align-items:flex-start}.ins-hero .ins-ht>div{flex:1;min-width:0}.ins-hero h2{margin:0 0 4px}.ins-hero p{margin:0;color:var(--mut)}
  .ins-hi{width:44px;height:44px;border-radius:12px;background:var(--pri-s,#EAF1FF);color:var(--pri,#1F5FE8);display:flex;align-items:center;justify-content:center;flex:none}
  .ins-g2{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.4fr);gap:12px;align-items:end}.ins-g3{display:grid;grid-template-columns:minmax(0,1.3fr) minmax(0,1fr) auto;gap:12px;align-items:end}
  .ins-bt{align-self:end}.ins-t2{display:flex;gap:8px;align-items:center;font-size:16px}.ins-t3{font-size:14.5px;margin:16px 0 8px}.ins-lgpd{display:flex;gap:6px;align-items:center}
  .ins-alerta,.ins-ult{display:flex;gap:10px;align-items:flex-start;border:1px solid var(--line);border-radius:10px;padding:12px 14px;margin:10px 0}.ins-alerta{background:var(--warn-s,#FFF6E5);border-color:var(--warn,#C98A12)}.ins-alerta>svg{color:var(--warn,#C98A12);flex:none;margin-top:2px}
  .ins-ult{background:var(--soft,#F4F7FD)}.ins-ult>svg{color:var(--pri,#1F5FE8);flex:none;margin-top:2px}.ins-alerta b,.ins-ult b{display:block}.ins-alerta span,.ins-ult span{display:block;color:var(--mut);font-size:13px;margin-top:2px}
  .ins-cam{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:4px}.ins-cam code{font-size:12.5px;background:var(--soft,#F4F7FD);border:1px solid var(--line);border-radius:6px;padding:2px 6px;word-break:break-all}
  .ins-tab th{width:30%;text-align:left;vertical-align:top;font-weight:600;color:var(--mut);font-size:13px;word-break:break-all}.ins-tab td{word-break:break-word;font-size:13.5px}.ins-tab th,.ins-tab td{padding:7px 10px;border-bottom:1px solid var(--line)}
  .ins-pre{white-space:pre-wrap;font-size:12px;max-height:260px;overflow:auto;background:var(--soft,#F4F7FD);border-radius:6px;padding:8px;margin:6px 0 0}.ins-long{font-size:12.5px;max-height:200px;overflow:auto;margin-top:6px;color:var(--mut)}
  .ins-esc{letter-spacing:.08em}.ins-det{margin:6px 0 10px}.ins-det summary,.ins-tab summary{cursor:pointer;color:var(--pri,#1F5FE8);font-weight:600;font-size:13px}
  .ins-res-h{display:flex;justify-content:space-between;gap:12px;align-items:flex-start;margin-bottom:12px}
  .ins-cards{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:12px}.ins-card{display:flex;flex-direction:column;gap:10px;border:1px solid var(--line);border-radius:12px;padding:14px;background:var(--card)}
  .ins-card.tem{border-color:var(--warn,#C98A12)}.ins-ci{width:38px;height:38px;border-radius:10px;background:var(--soft,#F4F7FD);color:var(--pri,#1F5FE8);display:flex;align-items:center;justify-content:center}.ins-card.tem .ins-ci{background:var(--warn-s,#FFF6E5);color:var(--warn,#C98A12)}
  .ins-cb b{display:block}.ins-cb small{display:block;color:var(--mut);font-size:12.5px;line-height:1.45;margin-top:4px}.ins-n{display:block;font-weight:700;font-size:13.5px;margin-top:2px}.ins-card.tem .ins-n{color:var(--warn,#C98A12)}.ins-card.zero .ins-n{color:var(--ok,#1E9E61)}
  .ins-okc{color:var(--ok,#1E9E61)}.ins-card .btn{align-self:flex-start}
  .ins-pv{max-height:52vh;overflow:auto}.ins-pv th,.ins-pv td{padding:7px 9px;border-bottom:1px solid var(--line);vertical-align:top;font-size:13.5px;text-align:left}.ins-pv thead th{position:sticky;top:0;background:var(--card);z-index:1}.ins-pv select.inp{min-width:170px}
  .ins-av{display:flex;gap:6px;align-items:flex-start;margin:10px 0}.ins-rs{margin:6px 0 0;padding-left:18px;font-size:13px;color:var(--mut)}.ins-hl li .t>div:last-child{white-space:normal}
  @media (max-width:760px){.ins-g2,.ins-g3{grid-template-columns:1fr}}`;
  D.head.appendChild(st);
})();
