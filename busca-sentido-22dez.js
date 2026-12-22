/* =====================================================================
   NEXUM: busca por sentido na Base de respostas (22/12/2026)
   Acha o artigo certo mesmo quando a pessoa escreve com outras palavras: "não consigo entrar" acha
   "senha", "a cara não passa" acha "rosto", "boleto" acha "mensalidade". Sem IA e sem custo: tira acentos
   e palavras vazias, reduz as palavras ao radical (consigo/conseguir, bateu/bater) e troca por sinônimos
   do dia a dia do RH; depois dá nota (título vale mais que o texto) e ordena.
   Usada pela Base de respostas da Minha central e do chat (equipe-app-adm.js chama window.nxBuscaSentido).
   ===================================================================== */
(function () {
  'use strict';
  if (window.nxBuscaSentido) return;
  const norm = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9\s]/g, ' ');
  const VAZIAS = new Set('a o as os um uma uns umas de da do das dos em no na nos nas por para pra pro com sem que e ou se nao sim ja eu voce ele ela meu minha seu sua isso esse essa este esta aqui la mais muito pouco como quando onde porque qual quais tem ter estou esta esta ta to foi vai ser sao era ao aos me te lhe nos ola oi bom dia tarde noite obrigado obrigada favor ajuda ajudar preciso queria quero gostaria consigo consegue conseguir'.split(' '));
  // grupos de sinônimos: a primeira palavra é o "conceito"
  const GRUPOS = [
    'senha login entrar acesso acessar logar entra credencial esqueci bloqueio',
    'rosto face facial biometria reconhecimento reconhece camera foto selfie cara',
    'ponto batida bater marcacao marcar registro registrar relogio jornada',
    'portal aplicativo app colaborador funcionario celular instalar',
    'pagamento pagar boleto pix mensalidade fatura cobranca vencimento vencida atraso assinatura plano',
    'nota fiscal nfs nfse recibo comprovante',
    'holerite contracheque salario folha',
    'ferias descanso',
    'atestado abono falta afastamento declaracao medico',
    'bloqueado bloqueada travado travou suspenso suspensa somente leitura parado',
    'erro problema funciona funcionando bug falha aparece mensagem',
    'cadastro cadastrar incluir adicionar novo importar planilha',
    'demissao demitir rescisao desligamento',
    'admissao admitir contratar contratacao',
    'escala folga turno horario 5x2 6x1',
    'localizacao gps geolocalizacao local distancia cerca',
    'notificacao aviso alerta lembrete',
    'esocial s2200 s1200 governo',
    'contador contabilidade',
    'cancelar cancelamento encerrar multa fidelidade',
  ].map((g) => g.split(' '));
  const radical = (w) => {
    if (w.length <= 4) return w;
    for (const suf of ['amentos', 'imentos', 'amento', 'imento', 'acoes', 'icoes', 'mente', 'acao', 'icao', 'ando', 'endo', 'indo', 'aram', 'eram', 'iram', 'ados', 'idos', 'adas', 'idas', 'ado', 'ido', 'ada', 'ida', 'ar', 'er', 'ir', 'ou', 'eu', 'iu', 'am', 'em', 'es', 'as', 'os', 's', 'a', 'o', 'e'])
      if (w.endsWith(suf) && w.length - suf.length >= 4) return w.slice(0, -suf.length);
    return w;
  };
  const MAPA = new Map();
  GRUPOS.forEach((g) => g.forEach((w) => { const k = radical(norm(w).trim()); if (k && !MAPA.has(k)) MAPA.set(k, g[0]); }));
  const termos = (s) => norm(s).split(/\s+/).filter((w) => w && !VAZIAS.has(w)).map((w) => { const r = radical(w); return MAPA.get(r) || r; });

  /** artigos: [{ titulo, tags, passos, resposta }]. Devolve os artigos com nota, do mais parecido ao menos. */
  function buscar(q, artigos) {
    const qs = [...new Set(termos(q))]; if (!qs.length) return artigos.slice();
    const out = [];
    for (const a of artigos) {
      const t = new Set(termos(a.titulo)), g = new Set(termos(a.tags)), c = new Set(termos(`${a.passos || ''} ${a.resposta || ''}`));
      let nota = 0, achou = 0;
      for (const w of qs) { const p = (t.has(w) ? 3 : 0) + (g.has(w) ? 2 : 0) + (c.has(w) ? 1 : 0); if (p) { achou++; nota += p; } }
      if (achou) out.push({ a, nota: nota * (achou / qs.length) });
    }
    return out.sort((x, y) => y.nota - x.nota).map((x) => x.a);
  }
  window.nxBuscaSentido = buscar;
})();
