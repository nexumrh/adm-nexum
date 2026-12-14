/* Segurança do Painel do Dono e do CRM (14/12)
   - Verificação em duas etapas por código no e-mail (feito e conferido pelo servidor nexum-rh).
     Equipe da NEXUM: as regras do banco só liberam os dados depois do código (ok2 gravado pelo servidor).
     Proprietária: a tela pede o código antes de abrir. Se um dia o e-mail parar de chegar, dá para desligar
     no Firebase Console > Firestore > plataforma/seguranca > dupla2Dono = false.
   - Saída por inatividade: escolhida em Dados da plataforma > Segurança (padrão: desligada).
   Tudo começa desligado. */
(function () {
  'use strict';
  const SRV = () => String(window.NEXUM_IA_URL || 'https://nexumrh.wevellenerrera21.workers.dev').replace(/\/+$/, '');
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ESCUDO = '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l8 3v6c0 4.5-3.4 8.4-8 9-4.6-.6-8-4.5-8-9V6z"/></svg>';
  async function api(u, rota, corpo) {
    const r = await fetch(SRV() + rota, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + (await u.getIdToken()) }, body: JSON.stringify(corpo || {}) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw Object.assign(new Error((j.error && j.error.message) || 'O servidor não respondeu. Tente de novo.'), { status: r.status });
    return j;
  }
  window.nxSegApi = api;
  async function horaLogin(u) { try { return Number((await u.getIdTokenResult()).claims.auth_time) || 0; } catch (e) { return 0; } }
  async function seguranca(FB) { try { const s = await FB.db.doc('plataforma/seguranca').get(); return s.exists ? s.data() : {}; } catch (e) { return {}; } }

  function telaCodigo(FB, u, nome) {
    return new Promise((resolve) => {
      const ov = document.createElement('div');
      ov.id = 'nx2-ov';
      ov.style.cssText = 'position:fixed;inset:0;z-index:100000;background:#F3F5FB;display:flex;align-items:center;justify-content:center;padding:24px;font-family:inherit;color:#0E1A4A';
      ov.innerHTML = `<section style="background:#fff;border-radius:16px;box-shadow:0 10px 40px rgba(14,26,74,.12);max-width:420px;width:100%;padding:28px 26px">
<div style="width:52px;height:52px;border-radius:50%;background:#EAF0FD;color:#1250d4;display:flex;align-items:center;justify-content:center;margin:0 0 12px">${ESCUDO}</div>
<h1 style="font-size:21px;margin:0 0 8px">Verificação em duas etapas</h1>
<p id="nx2-msg" style="margin:0 0 14px;color:#5B6B8C;font-size:14.5px">Para abrir o ${esc(nome)}, digite o código que chega no e-mail ${esc(u.email || '')}.</p>
<form id="nx2-f" style="display:none"><input id="nx2-c" inputmode="numeric" autocomplete="one-time-code" maxlength="6" aria-label="Código de 6 números" style="width:100%;box-sizing:border-box;font-size:22px;letter-spacing:6px;text-align:center;padding:10px;border:1px solid #C9D5EA;border-radius:10px;margin:0 0 12px">
<button type="submit" class="btn" style="width:100%">Entrar</button></form>
<button type="button" class="btn" id="nx2-env" style="width:100%">Enviar o código</button>
<p id="nx2-e" role="alert" style="color:#C62D46;margin:10px 0 0;min-height:1em;font-size:14px"></p>
<div style="display:flex;gap:10px;margin-top:8px"><button type="button" class="btn ghost sm" id="nx2-re" style="display:none">Mandar outro código</button><span style="flex:1"></span><button type="button" class="btn ghost sm" id="nx2-s">Sair</button></div></section>`;
      document.body.appendChild(ov);
      const $ = (id) => ov.querySelector('#' + id), er = (t) => { $('nx2-e').textContent = t || ''; };
      const fim = (v) => { ov.remove(); resolve(v); };
      const enviar = async () => {
        er(''); $('nx2-env').disabled = $('nx2-re').disabled = true;
        try {
          const r = await api(u, '/api/dupla/enviar', { sistema: 'painel' });
          $('nx2-msg').textContent = `Mandamos um código para ${r.para}. Ele vale por 10 minutos. Confira também o spam.`;
          $('nx2-env').style.display = 'none'; $('nx2-f').style.display = ''; $('nx2-re').style.display = ''; $('nx2-c').focus();
        } catch (e) { er(e.message); }
        $('nx2-env').disabled = $('nx2-re').disabled = false;
      };
      $('nx2-env').onclick = enviar; $('nx2-re').onclick = enviar;
      $('nx2-f').onsubmit = async (ev) => {
        ev.preventDefault(); er('');
        const c = $('nx2-c').value.replace(/\D/g, ''); if (c.length !== 6) return er('Digite os 6 números do código.');
        const b = $('nx2-f').querySelector('button'); b.disabled = true;
        try { const r = await api(u, '/api/dupla/confirmar', { sistema: 'painel', codigo: c }); try { localStorage.setItem('nx2:' + u.uid, String(r.ok2 || '')); } catch (e) { /* segue */ } fim(true); }
        catch (e) { er(e.message); b.disabled = false; }
      };
      $('nx2-s').onclick = async () => { fim(false); try { await FB.auth.signOut(); } catch (e) { /* segue */ } };
      enviar();
    });
  }
  window.nxTelaCodigoAdm = telaCodigo;

  // Chamado logo depois do login. Devolve true quando pode abrir o sistema.
  window.nxGate2 = async function (FB, u, dono, nome) {
    const at = await horaLogin(u), seg = await seguranca(FB);
    let precisa = false;
    try {
      if (dono) precisa = seg.dupla2Dono === true && localStorage.getItem('nx2:' + u.uid) !== String(at);
      else {
        const e = await FB.db.doc('plataforma/equipe').get(), m = e.exists ? (e.data().membros || {})[String(u.email || '').toLowerCase()] : null;
        precisa = !!(m && m.exige2 === true && m.ok2 !== at);
      }
    } catch (e) { precisa = false; }
    if (precisa && !(await telaCodigo(FB, u, nome))) return false;
    inatividade(FB, +(seg.inativoMin || 0));
    return true;
  };

  // ---------- saída por inatividade ----------
  let minutos = 0, ultimo = Date.now(), aviso = null, ligado = false, fbRef = null;
  function inatividade(FB, min) {
    minutos = min; fbRef = FB; ultimo = Date.now();
    if (ligado) return; ligado = true;
    ['pointerdown', 'keydown', 'wheel', 'touchstart', 'scroll'].forEach((t) => addEventListener(t, () => { ultimo = Date.now(); if (aviso) { aviso.remove(); aviso = null; } }, { passive: true, capture: true }));
    setInterval(() => {
      if (!minutos || !fbRef || !fbRef.auth.currentUser) return;
      const parado = (Date.now() - ultimo) / 1000;
      if (parado >= minutos * 60) {
        if (aviso) { aviso.remove(); aviso = null; }
        fbRef.auth.signOut().catch(() => { });
        setTimeout(() => { try { if (typeof toast === 'function') toast(`Você saiu porque ficou ${minutos} minutos sem usar o sistema.`); } catch (e) { /* segue */ } }, 500);
        ultimo = Date.now(); return;
      }
      if (parado >= minutos * 60 - 60 && !aviso) {
        aviso = document.createElement('div'); aviso.setAttribute('role', 'alert');
        aviso.style.cssText = 'position:fixed;left:50%;bottom:24px;transform:translateX(-50%);z-index:99999;background:#0E1A4A;color:#fff;padding:14px 18px;border-radius:12px;box-shadow:0 8px 30px rgba(0,0,0,.25);display:flex;gap:12px;align-items:center;max-width:92vw;font-size:14.5px';
        aviso.innerHTML = '<span>Por segurança, o sistema vai sair em 1 minuto por falta de uso.</span><button class="btn sm" type="button">Continuar aqui</button>';
        aviso.querySelector('button').onclick = () => { ultimo = Date.now(); aviso.remove(); aviso = null; };
        document.body.appendChild(aviso);
      }
    }, 5000);
  }
  window.nxInatividadeMin = (m) => { minutos = +m || 0; };

  // ---------- Painel do Dono: Dados da plataforma > Segurança (só a proprietária) ----------
  async function marcarEquipe(FB, liga) {
    const s = await FB.db.doc('plataforma/equipe').get(), membros = s.exists ? (s.data().membros || {}) : {};
    let n = 0;
    for (const [email, m] of Object.entries(membros)) {
      if (!m || m.ativo === false || (m.exige2 === true) === liga) continue;
      await FB.db.doc('plataforma/equipe').update(new firebase.firestore.FieldPath('membros', email, 'exige2'), liga); n++;
    }
    return n;
  }
  window.nxMarcarEquipe2 = marcarEquipe;
  window.painelSeg = async function (el) {
    try {
      if (typeof A === 'undefined' || A.papel !== 'dono' || typeof FB === 'undefined' || !FB || !FB.db) return;
      const seg = await seguranca(FB), u = FB.auth.currentUser; if (!u) return;
      if (seg.dupla2Equipe === true) marcarEquipe(FB, true).catch(() => { });
      const box = document.createElement('section'); box.className = 'panel'; box.id = 'seg-p';
      const linha = (id, titulo, txt, lig) => `<div style="display:flex;gap:12px;align-items:center;flex-wrap:wrap;padding:10px 0;border-top:1px solid rgba(0,0,0,.07)"><div style="flex:1;min-width:220px"><b>${titulo}</b> <span class="hint">(${lig ? 'ligada' : 'desligada'})</span><div class="hint">${txt}</div></div><button class="btn ${lig ? 'ghost' : ''} sm" id="${id}">${lig ? 'Desligar' : 'Ligar'}</button></div>`;
      const min = +(seg.inativoMin || 0);
      box.innerHTML = `<h2 style="margin:0 0 6px">Segurança do Painel e do CRM</h2>
<p class="hint" style="margin:0 0 6px">Tudo começa desligado. Para ligar a verificação, você recebe um código agora e confirma, para a gente saber que o e-mail chega.</p>
${linha('seg-dono', 'Verificação em duas etapas para você', 'A cada entrada no Painel e no CRM, um código chega no seu e-mail. Se um dia o e-mail parar de chegar: Firebase Console, Firestore, plataforma/seguranca, dupla2Dono = false.', seg.dupla2Dono === true)}
${linha('seg-eq', 'Verificação em duas etapas para a equipe', 'Cada pessoa da Equipe da NEXUM digita um código a cada entrada. Sem o código, o banco não libera os dados.', seg.dupla2Equipe === true)}
<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;padding:10px 0;border-top:1px solid rgba(0,0,0,.07)"><div style="flex:1;min-width:220px"><b>Saída por inatividade</b><div class="hint">Sem mexer no Painel ou no CRM por este tempo, o sistema avisa 1 minuto antes e sai.</div></div>
<select class="inp" id="seg-min" style="width:auto">${[[0, 'Nunca (desligado)'], [15, '15 minutos'], [30, '30 minutos'], [60, '1 hora'], [120, '2 horas']].map(([v, t]) => `<option value="${v}" ${v === min ? 'selected' : ''}>${t}</option>`).join('')}</select><button class="btn sm" id="seg-min-ok">Salvar</button></div>
<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;padding:10px 0;border-top:1px solid rgba(0,0,0,.07)"><div style="flex:1;min-width:220px"><b>Usuário do RH sem acesso ao e-mail</b><div class="hint">Desliga a verificação em duas etapas de um login do RH de um cliente (por exemplo, quando a pessoa perdeu o e-mail).</div></div>
<input class="inp" id="seg-rh" type="email" placeholder="e-mail do login" style="width:220px"><button class="btn ghost sm" id="seg-rh-ok">Desligar para este login</button></div>
<p id="seg-e" role="alert" style="color:#C62D46;margin:6px 0 0"></p>`;
      el.appendChild(box);
      const er = (t) => { box.querySelector('#seg-e').textContent = t || ''; };
      const salvar = async (o) => { await FB.db.doc('plataforma/seguranca').set(o, { merge: true }); };
      const redesenhar = () => { box.remove(); window.painelSeg(el); };
      const ligarComCodigo = async (depois) => { if (await telaCodigo(FB, u, 'Painel do Dono')) { await depois(); redesenhar(); } };
      box.querySelector('#seg-dono').onclick = async () => {
        er('');
        try {
          if (seg.dupla2Dono === true) { await salvar({ dupla2Dono: false }); return redesenhar(); }
          await ligarComCodigo(() => salvar({ dupla2Dono: true }));
        } catch (e) { er('Não foi possível salvar: ' + (e.message || e.code)); }
      };
      box.querySelector('#seg-eq').onclick = async () => {
        er('');
        try {
          if (seg.dupla2Equipe === true) { await salvar({ dupla2Equipe: false }); await marcarEquipe(FB, false); return redesenhar(); }
          await ligarComCodigo(async () => { await salvar({ dupla2Equipe: true }); await marcarEquipe(FB, true); });
        } catch (e) { er('Não foi possível salvar: ' + (e.message || e.code)); }
      };
      box.querySelector('#seg-min-ok').onclick = async () => {
        const v = +box.querySelector('#seg-min').value || 0;
        try { await salvar({ inativoMin: v }); window.nxInatividadeMin(v); if (typeof toast === 'function') toast(v ? `Pronto: o Painel e o CRM saem depois de ${v} minutos sem uso.` : 'Saída por inatividade desligada.'); }
        catch (e) { er('Não foi possível salvar: ' + (e.message || e.code)); }
      };
      box.querySelector('#seg-rh-ok').onclick = async () => {
        const em = box.querySelector('#seg-rh').value.trim().toLowerCase(); er('');
        if (!/^\S+@\S+\.\S+$/.test(em)) return er('Digite o e-mail do login.');
        try {
          const q = await FB.db.collection('users').where('email', '==', em).get();
          const rh = q.docs.filter((d) => d.data().tipo === 'rh' && d.data().exige2 === true);
          if (!rh.length) return er('Nenhum login do RH com a verificação ligada tem este e-mail.');
          for (const d of rh) await d.ref.update({ exige2: false, exige2Pausa: true });
          if (typeof toast === 'function') toast(`Verificação desligada para ${em}. Ela fica desligada para este login até a empresa ligar a verificação de novo em Configurações > Segurança.`);
          box.querySelector('#seg-rh').value = '';
        } catch (e) { er('Não foi possível: ' + (e.message || e.code)); }
      };
    } catch (e) { console.warn('[NEXUM] segurança', e); }
  };
})();
