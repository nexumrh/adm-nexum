/* Painel do Dono · Empresas bloqueadas por atraso (21/12/2026)
   Pedido dela: "mesmo a empresa bloqueada não aparece para o dono que está bloqueada, e quando o dono dá a cortesia, mesmo
   bloqueada ela não desbloqueia".
   1) Situação na lista de Empresas e nos Detalhes: segue a mesma conta do NEXUM RH (nexum-rh modulos/rh-bloqueio-7dias-21dez.js).
      A mensalidade em atraso vem de tenants/{id}/meta/config.mensalidadeAtraso (o administrador do RH registra o que o NEXUM PAY
      mostra) e a licença vencida vem da validade. Com os dias de "Dias para bloquear" (Régua de cobrança, padrão 7) a empresa
      aparece como "Bloqueada por atraso" e entra no filtro Vencidas. Antes disso, "Mensalidade em atraso".
      Os textos da licença vencida seguem o prazo novo (aviso até o 6º dia, bloqueio do 7º, bloqueio total do 30º).
   2) Renovar / registrar pagamento (inclusive Cortesia), Mais 7 dias e Liberar 5 dias gravam tenants.pagoDonoEm. O NEXUM RH e o
      Portal tratam como pago o atraso com vencimento até essa data e liberam na hora.
   A fatura continua em aberto no NEXUM PAY: a baixa lá é no Portal do Dono do NEXUM PAY.
   Para voltar: tirar a linha <script src="empresas-bloqueio-adm-21dez.js"> do index.html. */
(function () {
  'use strict';
  if (typeof situacao !== 'function' || typeof tenantDe !== 'function' || typeof atualizarTenant !== 'function') return;
  const W = window;
  let DIAS = 7;
  const cfgs = {}; // id -> { vencimento, em } da mensalidade em atraso registrada pelo RH
  const hojeBr = () => (W.__NX_HOJE || new Date(Date.now() - 3 * 3600e3).toISOString().slice(0, 10));
  const dif = (a, b) => Math.round((Date.parse(b + 'T12:00:00Z') - Date.parse(a + 'T12:00:00Z')) / 864e5);
  const plural = (n) => `${n} dia${n === 1 ? '' : 's'}`;

  // data do último pagamento ou liberação conhecida (NEXUM PAY, Asaas ou o próprio dono)
  const tdOrig = tenantDe;
  tenantDe = function (d) {
    const t = tdOrig.apply(this, arguments);
    try {
      const x = d.data() || {};
      let p = Number(x.nexumPay && x.nexumPay.ultimoPagamento) || 0;
      const up = x.ultimoPagamento && Date.parse(x.ultimoPagamento.em || ''); if (up && up > p) p = up;
      const dn = Number(x.pagoDonoEm) || 0; if (dn > p) p = dn;
      t.pagoEm = p;
    } catch (e) { /* segue */ }
    return t;
  };

  // quando o dono renova, dá cortesia ou libera dias, o atraso até hoje fica quitado para o bloqueio
  const atOrig = atualizarTenant;
  atualizarTenant = function (t, dados) {
    if (dados && typeof dados === 'object' && 'expiraTs' in dados && !('pagoDonoEm' in dados)) arguments[1] = { ...dados, pagoDonoEm: Date.now() };
    return atOrig.apply(this, arguments);
  };

  function atraso(t) {
    const m = cfgs[t.id]; if (!m || !m.vencimento) return 0;
    const v = String(m.vencimento).slice(0, 10), h = hojeBr(); if (v >= h) return 0;
    const p = Number(t.pagoEm) || 0;
    if (p && (p >= Date.parse(v + 'T03:00:00Z') || p > Date.parse(m.em || 0))) return 0;
    return dif(v, h);
  }
  W.__nxEmpAtraso = { atraso, cfgs, dias: () => DIAS };

  const sitOrig = situacao;
  situacao = function (t) {
    const o = sitOrig.apply(this, arguments);
    if (!t || t.bloqueado || t.suspenso) return o;
    if (o.k === 'vencido' && !t.trial) {
      const a = -o.d;
      return { ...o, rot: a < DIAS ? `Vencida há ${plural(a)} · aviso` : a < 30 ? `Bloqueada por atraso · ${plural(a)}` : `Bloqueio total · ${plural(a)}`, cls: a < DIAS ? 'warn' : 'bad' };
    }
    const a = atraso(t);
    if (a > 0 && o.k === 'ativo') {
      return a >= DIAS
        ? { ...o, k: 'vencido', rot: `Bloqueada por atraso · ${plural(a)}`, cls: 'bad', atraso: a }
        : { ...o, rot: `Mensalidade em atraso · ${plural(a)}`, cls: 'warn', atraso: a };
    }
    return o;
  };

  // lê o atraso registrado de cada empresa e o número de dias da régua
  let lendo = false, ultimo = 0;
  async function ler(forcar) {
    if (lendo || typeof FB === 'undefined' || !FB.db || typeof A === 'undefined' || !Array.isArray(A.tenants) || !A.tenants.length) return;
    if (!forcar && Date.now() - ultimo < 90e3) return;
    lendo = true; ultimo = Date.now();
    try {
      const r = await FB.db.doc('plataforma/regua').get().catch(() => null);
      const n = r && r.exists ? parseInt(r.data().bloqueio, 10) : NaN;
      const novoDias = Number.isFinite(n) ? Math.max(1, Math.min(29, n)) : 7;
      let mudou = novoDias !== DIAS; DIAS = novoDias;
      await Promise.all(A.tenants.filter((t) => !t.trial).map(async (t) => {
        try {
          const s = await FB.db.doc(`tenants/${t.id}/meta/config`).get();
          const m = s.exists ? (s.data().mensalidadeAtraso || null) : null;
          const antes = JSON.stringify(cfgs[t.id] || null), depois = JSON.stringify(m);
          if (antes !== depois) { mudou = true; if (m) cfgs[t.id] = m; else delete cfgs[t.id]; }
        } catch (e) { /* sem acesso: segue */ }
      }));
      if (mudou && typeof redesenhar === 'function') redesenhar();
    } finally { lendo = false; }
  }
  W.__nxEmpAtraso.ler = ler;
  setTimeout(() => ler(true), 3000);
  setInterval(() => ler(false), 30e3);
})();
