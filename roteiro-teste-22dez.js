/* =====================================================================
   NEXUM: Roteiro do teste grátis de 7 dias (22/12/2026) — parte comum do Painel do Dono e do CRM
   Para cada empresa em teste grátis, diz em que dia do teste ela está, o que já fez (cadastrou funcionário,
   bateu o primeiro ponto) e qual contato a equipe deve fazer hoje:
     Dia 1 e 2  Boas-vindas
     Dia 3 a 5  Ajuda: sem funcionário → cadastrar; com funcionário e sem ponto → ligar o ponto; tudo certo → como está indo
     Dia 6 em diante  O teste está acabando: planos e Plano Fidelidade
   O uso (funcionários e ponto) é medido pela proprietária no Painel do Dono e guardado em plataforma/funilTeste
   (só números por código de empresa, sem nome). "Já falei" fica em plataforma/crm.roteiroTeste.
   Nada aqui manda mensagem: o WhatsApp abre com o texto pronto para a pessoa revisar e enviar.
   ===================================================================== */
(function () {
  'use strict';
  if (window.nxRoteiro) return;
  const DIA = 864e5;
  const isoBr = () => new Date(Date.now() - 3 * 3600e3).toISOString().slice(0, 10);
  const diasEntre = (a, b) => Math.round((new Date(b + 'T12:00:00Z') - new Date(a + 'T12:00:00Z')) / DIA);
  const dataDe = (v) => { if (!v) return ''; if (v.toDate) v = v.toDate(); const d = new Date(v); return isNaN(d) ? '' : new Date(d.getTime() - 3 * 3600e3).toISOString().slice(0, 10); };
  const primeiro = (n) => String(n || '').trim().split(/\s+/)[0] || '';
  const telWa = (t) => { let d = String(t || '').replace(/\D/g, ''); if (!d) return ''; if (d.length <= 11) d = '55' + d; return d; };

  const PASSOS = {
    d1: { rot: 'Boas-vindas', de: 1, ate: 2 },
    d3: { rot: 'Ajuda no 3º dia', de: 3, ate: 5 },
    d6: { rot: 'Teste acabando', de: 6, ate: 99 },
  };

  function texto(passo, t, u) {
    const nome = primeiro(t.responsavel || t.respNome || '') || 'tudo bem';
    const emp = t.nome || 'sua empresa';
    if (passo === 'd1') return `Olá, ${nome}! Aqui é da NEXUM RH. Vi que a ${emp} começou o teste grátis de 7 dias. Estou à disposição para ajudar na configuração: cadastrar os funcionários, ligar o ponto pelo rosto e o Portal do Colaborador. Quer que eu te mostre em 10 minutos?`;
    if (passo === 'd3') {
      if (!u || !u.colab) return `Olá, ${nome}! Tudo certo com o teste do NEXUM RH? Notei que ainda não há funcionários cadastrados na ${emp}. Posso te ajudar agora: dá para importar todos de uma planilha em poucos minutos. Qual o melhor horário?`;
      if (!u.ponto) return `Olá, ${nome}! Vi que a ${emp} já cadastrou ${u.colab} funcionário(s) no NEXUM RH. O próximo passo é o ponto: cada um bate pelo celular com o rosto, ou num celular da loja. Quer que eu te ajude a ligar hoje?`;
      return `Olá, ${nome}! Que bom ver a ${emp} usando o ponto do NEXUM RH. Ficou alguma dúvida até aqui? Se quiser, mostro o fechamento do mês e o Portal do Colaborador.`;
    }
    const falta = (t._diasTeste || 7) - (t._dia || 7); // 0 = último dia
    return `Olá, ${nome}! O teste grátis da ${emp} no NEXUM RH ${falta > 1 ? `termina em ${falta} dias` : falta === 1 ? 'termina amanhã' : falta === 0 ? 'termina hoje' : 'terminou'}. Para continuar sem perder nada do que já foi cadastrado, é só escolher o plano. No Plano Fidelidade de 12 meses a mensalidade fica menor. Posso te mandar a proposta?`;
  }

  /** tenants: lista com { id, nome, trial, criadoEm, expira (AAAA-MM-DD do último dia) ou expiraTs, telefone, responsavel }
      uso: { [tid]: { colab, ponto } }, marcas: { [tid]: { d1: { em, por }, ... } } */
  function calcular(tenants, uso, marcas) {
    const hj = isoBr(), out = [];
    for (const t of tenants || []) {
      if (!t || !t.trial || t.robo) continue;
      const ini = dataDe(t.criadoEm), fim = t.expira || dataDe(t.expiraTs);
      if (!ini) continue;
      const dia = diasEntre(ini, hj) + 1, diasTeste = fim ? Math.max(1, diasEntre(ini, fim) + 1) : 7;
      if (dia < 1 || dia > diasTeste + 3) continue; // terminou há mais de 3 dias: sai do roteiro
      const u = (uso || {})[t.id] || null, m = (marcas || {})[t.id] || {};
      const x = { ...t, _dia: dia, _diasTeste: diasTeste, _ini: ini, _fim: fim, _uso: u, _marcas: m, _tel: telWa(t.telefone) };
      let passo = null;
      for (const k of ['d6', 'd3', 'd1']) { const p = PASSOS[k]; if (dia >= p.de && dia <= p.ate) { passo = k; break; } }
      x._passo = passo; x._feito = passo ? !!m[passo] : true;
      x._texto = passo ? texto(passo, x, u) : '';
      x._wa = x._tel && passo ? `https://wa.me/${x._tel}?text=${encodeURIComponent(x._texto)}` : '';
      out.push(x);
    }
    return out.sort((a, b) => (a._feito - b._feito) || (b._dia - a._dia));
  }

  /** Funil: das empresas criadas a partir de 'desde' (AAAA-MM-DD), quantas cadastraram funcionário, bateram ponto e pagaram. */
  function funil(tenantsTodos, uso, desde) {
    const ls = (tenantsTodos || []).filter((t) => !t.robo && dataDe(t.criadoEm) && dataDe(t.criadoEm) >= desde);
    const n = ls.length, f = (fn) => ls.filter(fn).length;
    const colab = f((t) => (uso[t.id] || {}).colab > 0), ponto = f((t) => (uso[t.id] || {}).ponto), pagou = f((t) => !t.trial);
    return { lista: ls, passos: [['Cadastraram', n], ['Cadastraram funcionário', colab], ['Bateram o 1º ponto', ponto], ['Pagaram', pagou]] };
  }

  window.nxRoteiro = { PASSOS, calcular, funil, dataDe, isoBr, diasEntre };
})();
