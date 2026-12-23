/* =====================================================================
   Painel do Dono · telas com visual de alto padrão (22/12/2026)
   Pedido dela: deixar as telas Empresas (com Implantação e NPS), Saúde e falhas,
   Pagamentos, Asaas · cobranças, Notas fiscais, Plano Fidelidade, NEXUM PAY,
   Oportunidades de upgrade, Metas e ranking, Seleção terceirizada, Novidades e
   Dados da plataforma com cara de empresa de alto padrão, no mesmo padrão das
   telas novas do NEXUM RH.
   Este arquivo só muda a APARÊNCIA:
   - faixa de abertura azul-marinho com fio dourado, título, explicação, botões
     principais e os números da tela;
   - painéis com ícone no título, abas como seletor, tabelas limpas, campos,
     botões, selos e textos de explicação em caixa com ícone.
   Os números da faixa são os mesmos que a tela já mostrava (só mudam de lugar);
   em Empresas eles são só contados da lista já carregada. Nada é gravado,
   nenhum valor, cálculo, cobrança, Asaas, nota, regra ou servidor muda, e os
   botões originais só mudam de lugar, com os mesmos comandos.
   Para voltar:
   - uma tela só: tirar o nome dela da lista TELAS abaixo;
   - tudo, sem mexer no código: abrir o painel com ?visual=antigo;
   - tudo, de vez: tirar a linha <script src="telas-dono-alto-padrao-22dez.js"> do index.html.
   ===================================================================== */
(function () {
  'use strict';
  if (window.__apd22) return;
  try { if (/[?&]visual=antigo\b/.test(location.search)) return; } catch (e) { }
  if (typeof go !== 'function' || typeof A === 'undefined') return;
  window.__apd22 = true;

  /* Cada tela pode ser desligada sozinha: é só tirar o nome dela daqui. */
  const TELAS = ['empresas', 'saude', 'pag', 'asaas', 'nf', 'fid', 'npay', 'upgrade', 'metas', 'rst', 'novid', 'plat'];
  const LIG = new Set(TELAS);
  /* abas que fazem parte de uma tela da lista */
  const GRUPO = { impl: 'empresas', nps: 'empresas', falhas: 'saude', x5x2: 'saude' };

  const D = document;
  const q = (s, r) => (r || D).querySelector(s), qa = (s, r) => Array.from((r || D).querySelectorAll(s));
  const E = (v) => String(v == null ? '' : v).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const eng = (e) => { try { self.__eng && __eng(e); } catch (x) { } };
  const svg = (p, c) => `<svg class="${c || 'apd-svg'}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
  const I = {
    predio: '<path d="M3 21h18M5 21V7l7-4 7 4v14M9 9h1M14 9h1M9 13h1M14 13h1M10 21v-4h4v4"/>',
    pulso: '<path d="M3 12h4l3-8 4 16 3-8h4"/>',
    cartao: '<rect x="2.5" y="5" width="19" height="14" rx="2"/><path d="M2.5 10h19M6 15h4"/>',
    banco: '<path d="M3 10 12 4l9 6M5 10v8M9.5 10v8M14.5 10v8M19 10v8M3 21h18"/>',
    recibo: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6M9 16h3"/>',
    selo: '<circle cx="12" cy="9" r="6"/><path d="m9 14.5-1.5 6.5 4.5-2.5 4.5 2.5-1.5-6.5"/><path d="m9.5 9 1.8 1.8 3.2-3.3"/>',
    carteira: '<path d="M20 7V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h13a2 2 0 0 0 2-2v-2"/><path d="M22 10h-6a2 2 0 0 0 0 4h6z"/>',
    seta: '<path d="M12 19V5M5 12l7-7 7 7"/>',
    alvo: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
    pessoas: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/>',
    megafone: '<path d="M3 11v2a1 1 0 0 0 1 1h3l5 4V6L7 10H4a1 1 0 0 0-1 1z"/><path d="M16 8.5a5 5 0 0 1 0 7M19 5.5a9 9 0 0 1 0 13"/>',
    engrenagem: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/>',
    foguete: '<path d="M4.5 16.5c-1.5 1.3-2 5-2 5s3.7-.5 5-2c.7-.8.7-2.1-.1-2.9a2.2 2.2 0 0 0-2.9-.1z"/><path d="m12 15-3-3a22 22 0 0 1 2-4A12.9 12.9 0 0 1 22 2c0 2.7-.8 7.5-6 11a22.4 22.4 0 0 1-4 2z"/><path d="M9 12H4s.6-3 2-4c1.6-1.1 5 0 5 0M12 15v5s3-.6 4-2c1.1-1.6 0-5 0-5"/>',
    estrela: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9Z"/>',
    alerta: '<path d="M12 3 2 21h20L12 3Z"/><path d="M12 10v5M12 18h.01"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
    dinheiro: '<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6 12h.01M18 12h.01"/>',
    lista: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
    relogio: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    ok: '<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>',
    grafico: '<path d="M3 3v18h18"/><path d="M7 16v-4M12 16V8M17 16v-7"/>',
    carta: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
    video: '<path d="m22 8-6 4 6 4V8Z"/><rect x="2" y="6" width="14" height="12" rx="2"/>',
    doc: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5Z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>',
    escudo: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/><path d="m9 12 2 2 4-4"/>',
    raio: '<path d="M13 2 3 14h9l-1 8 10-12h-9Z"/>',
    pix: '<path d="m12 3 4 4-4 4-4-4z"/><path d="m12 13 4 4-4 4-4-4zM3 12l4-4 4 4-4 4zM13 12l4-4 4 4-4 4z"/>',
    nuvem: '<path d="M17.5 19a4.5 4.5 0 1 0-1.4-8.8A6 6 0 0 0 4.5 12 3.5 3.5 0 0 0 6 19z"/><path d="M12 12v6M9 15l3 3 3-3"/>',
    robo: '<rect x="4" y="8" width="16" height="12" rx="3"/><path d="M12 4v4M9 13h.01M15 13h.01M9 17h6"/>',
    link: '<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>',
    sino: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/>',
    cupom: '<path d="M3 9V6a1 1 0 0 1 1-1h16a1 1 0 0 1 1 1v3a3 3 0 0 0 0 6v3a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-3a3 3 0 0 0 0-6z"/><path d="M9 9h.01M15 15h.01M15 9l-6 6"/>',
    trofeu: '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/>',
    calendario: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    busca: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>'
  };

  /* faixa de abertura de cada tela: rótulo pequeno, ícone e, quando a tela não tem
     um painel de abertura próprio, o título e a explicação */
  const CFG = {
    empresas: { olho: 'Carteira de clientes', ic: 'predio', sint: ['Empresas', 'Todas as empresas que usam o NEXUM RH, com plano, situação, validade e funcionários de cada uma.'] },
    impl: { olho: 'Carteira de clientes', ic: 'foguete' }, nps: { olho: 'Carteira de clientes', ic: 'estrela' },
    saude: { olho: 'Relacionamento com o cliente', ic: 'pulso' }, falhas: { olho: 'Relacionamento com o cliente', ic: 'alerta' }, x5x2: { olho: 'Relacionamento com o cliente', ic: 'calendario' },
    pag: { olho: 'Financeiro', ic: 'cartao', sint: ['Pagamentos', 'Tudo o que entrou no mês escolhido, com a forma de pagamento e até quando cada empresa ficou paga.'] },
    asaas: { olho: 'Financeiro', ic: 'banco', sint: ['Asaas · cobranças', 'Conexão com o Asaas, cobrança antes do vencimento, nota fiscal automática e as cobranças geradas para os clientes.'] },
    nf: { olho: 'Financeiro', ic: 'recibo' }, fid: { olho: 'Financeiro', ic: 'selo' }, npay: { olho: 'Financeiro', ic: 'carteira' },
    upgrade: { olho: 'Vendas e crescimento', ic: 'seta' }, metas: { olho: 'Vendas e crescimento', ic: 'alvo' }, rst: { olho: 'Vendas e crescimento', ic: 'pessoas' },
    novid: { olho: 'Divulgação', ic: 'megafone' },
    plat: { olho: 'Plataforma', ic: 'engrenagem', sint: ['Dados da plataforma', 'Configurações gerais da NEXUM: reuniões, e-mail dos avisos, dados que aparecem nos documentos e no site, PIX, backup e integrações.'] }
  };

  /* ícone do título de cada painel, pelo assunto */
  const PALAVRAS = [
    [/saldo|carteira/i, 'carteira'], [/pix/i, 'pix'], [/asaas|conex/i, 'banco'], [/nota|nfs|fiscal|emissor/i, 'recibo'], [/fidelidade/i, 'selo'],
    [/cupom|cupons|desconto/i, 'cupom'], [/régua|regua|lembrete|aviso/i, 'sino'], [/e-mail|email/i, 'carta'], [/meet|reuni/i, 'video'],
    [/ranking|pódio/i, 'trofeu'], [/meta/i, 'alvo'], [/upgrade|proposta|oportunidade/i, 'seta'], [/relat|contador|previs|inadimpl/i, 'grafico'],
    [/cobran|pagamento|recebid|valores/i, 'dinheiro'], [/recrut|sele|candidat|equipe/i, 'pessoas'], [/novidade|publica|automátic/i, 'megafone'],
    [/backup/i, 'nuvem'], [/ia\b|assistente|robô|robo/i, 'robo'], [/link|mercado pago/i, 'link'], [/contrato|document|quem é você|termos/i, 'doc'],
    [/segur|chave|acesso/i, 'escudo'], [/saúde|saude|uso/i, 'pulso'], [/falha|erro/i, 'alerta'], [/escala|calend/i, 'calendario'], [/implant/i, 'foguete'],
    [/nps|avalia|nota dos/i, 'estrela'], [/venda|cliente|empresa/i, 'predio'], [/rotina|automá|sozinho/i, 'raio']
  ];
  const iconeDe = (t) => { for (const [r, k] of PALAVRAS) if (r.test(t)) return k; return 'lista'; };

  /* ícone de cada número da faixa, pelo texto embaixo dele */
  const KPI_IC = [
    [/risco|atras|vencid|inadimpl/i, 'alerta', 't-bad'], [/aten|aguard|sem nota|abert|a receber|a faturar/i, 'relogio', 't-warn'],
    [/saudá|aceit|em dia|contratad|recebido$|clientes com/i, 'ok', 't-ok'], [/nota média|nps/i, 'estrela', 't-gold'],
    [/recebid|receita|valor|r\$|a mais|bônus|bonus|saldo/i, 'dinheiro', 't-gold'], [/pix|cartão|boleto|débito/i, 'cartao', ''],
    [/fidelidade/i, 'selo', 't-gold'], [/candidat|pessoa|funcion/i, 'pessoas', ''], [/pedido|pagamento|registrad|notas/i, 'recibo', ''],
    [/empresa|ativa|teste/i, 'predio', '']
  ];
  const kpiIcone = (t) => { for (const [r, k, c] of KPI_IC) if (r.test(t)) return [k, c]; return ['grafico', '']; };

  /* ---------------- estilo ---------------- */
  const CSS = `
#view.apd22{--apd-gold:#C9A45C;--apd-sh:0 1px 2px rgba(10,23,51,.04),0 10px 28px -16px rgba(10,23,51,.18)}
#view.apd22 .apd-oculto{display:none!important}
/* faixa de abertura */
#view.apd22 .apd-hero{position:relative;overflow:hidden;border-radius:20px!important;padding:24px 26px 22px!important;margin:0 0 22px!important;color:#fff;border:0!important;max-width:none!important;
  background:radial-gradient(120% 140% at 100% 0%,rgba(46,147,255,.30) 0%,rgba(46,147,255,0) 46%),radial-gradient(90% 120% at 0% 100%,rgba(18,80,212,.35) 0%,rgba(18,80,212,0) 55%),linear-gradient(135deg,#071230 0%,#0C1D45 45%,#123073 100%)!important;
  box-shadow:0 18px 40px -22px rgba(7,18,48,.65)!important;isolation:isolate}
#view.apd22 .apd-hero::before{content:"";position:absolute;inset:0;z-index:-1;opacity:.5;pointer-events:none;
  background-image:linear-gradient(rgba(255,255,255,.05) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.05) 1px,transparent 1px);background-size:32px 32px;
  -webkit-mask-image:linear-gradient(110deg,transparent 30%,#000 100%);mask-image:linear-gradient(110deg,transparent 30%,#000 100%)}
#view.apd22 .apd-hero::after{content:"";position:absolute;left:26px;right:26px;top:0;height:1px;background:linear-gradient(90deg,transparent,rgba(201,164,92,.85),transparent);pointer-events:none}
#view.apd22 .apd-eye{display:flex;align-items:center;gap:10px;margin:0 0 10px;font-size:11.5px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:#E6CF9E}
#view.apd22 .apd-eye i{width:6px;height:6px;border-radius:50%;background:var(--apd-gold);box-shadow:0 0 0 4px rgba(201,164,92,.18)}
#view.apd22 .apd-eye .apd-eic{width:30px;height:30px;border-radius:9px;display:grid;place-items:center;background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.12);color:#E6CF9E;margin-left:auto}
#view.apd22 .apd-eye .apd-eic svg{width:16px;height:16px}
#view.apd22 .apd-hero h2,#view.apd22 .apd-hero h3{color:#fff!important;font-size:23px!important;font-weight:700!important;letter-spacing:-.02em;line-height:1.2;margin:0 0 6px!important}
#view.apd22 .apd-hero .hint,#view.apd22 .apd-hero p{color:rgba(235,241,255,.80)!important;font-size:14px;line-height:1.55;max-width:820px}
#view.apd22 .apd-hero .hint b,#view.apd22 .apd-hero p b{color:#fff}
#view.apd22 .apd-hero p b[style*="warn"],#view.apd22 .apd-hero p [style*="color:var(--warn)"],#view.apd22 .apd-hero p [style*="color: var(--warn)"]{color:#F6CC7E!important}
#view.apd22 .apd-hero a:not(.btn){color:#BFD5FF}
#view.apd22 .apd-hero>.row{align-items:flex-start!important;gap:16px!important}
#view.apd22 .apd-hero .btn{min-height:42px;border-radius:12px;padding:10px 18px;font-weight:650;background:#fff!important;color:#0A1733!important;border:1px solid #fff!important;box-shadow:0 8px 22px -10px rgba(0,0,0,.55)!important}
#view.apd22 .apd-hero .btn:hover{background:#EEF3FF!important}
#view.apd22 .apd-hero .btn.sec,#view.apd22 .apd-hero .btn.ghost,#view.apd22 .apd-hero .btn.link,#view.apd22 .apd-hero a.btn.ghost{background:rgba(255,255,255,.07)!important;color:#fff!important;border-color:rgba(255,255,255,.22)!important;box-shadow:none!important}
#view.apd22 .apd-hero .btn.sec:hover,#view.apd22 .apd-hero .btn.ghost:hover{background:rgba(255,255,255,.14)!important}
#view.apd22 .apd-hero .btn svg{color:inherit}
#view.apd22 .apd-hero .inp,#view.apd22 .apd-hero select{min-height:42px;border-radius:12px!important;background-color:rgba(255,255,255,.08)!important;color:#fff!important;border:1px solid rgba(255,255,255,.22)!important;color-scheme:dark}
#view.apd22 .apd-hero select option{color:#0A1733;background:#fff}
#view.apd22 .apd-top{display:flex;gap:18px;align-items:flex-start;flex-wrap:wrap}
#view.apd22 .apd-tx{flex:1;min-width:240px}
#view.apd22 .apd-acts{display:flex;gap:10px;flex-wrap:wrap;align-items:center;justify-content:flex-end}
#view.apd22 .apd-acts:empty{display:none}
/* números da faixa */
#view.apd22 .apd-hero .kpis{display:grid!important;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:12px!important;margin:20px 0 0!important}
#view.apd22 .apd-hero .kpi{display:flex!important;flex-direction:row!important;gap:12px;align-items:center;padding:14px 16px!important;border-radius:14px!important;background:rgba(255,255,255,.06)!important;border:1px solid rgba(255,255,255,.10)!important;box-shadow:none!important;min-width:0;position:relative}
#view.apd22 .apd-hero .kpi::before,#view.apd22 .apd-hero .kpi::after{display:none!important}
#view.apd22 .apd-hero .kpi .apd-ki{flex:none;width:40px;height:40px;border-radius:12px;display:grid;place-items:center;background:rgba(255,255,255,.10);color:#BFD5FF}
#view.apd22 .apd-hero .kpi .apd-ki svg{width:20px;height:20px}
#view.apd22 .apd-hero .kpi.t-ok .apd-ki{background:rgba(59,212,140,.16);color:#7BE7B5}
#view.apd22 .apd-hero .kpi.t-warn .apd-ki{background:rgba(242,179,74,.16);color:#F6CC7E}
#view.apd22 .apd-hero .kpi.t-bad .apd-ki{background:rgba(255,122,122,.16);color:#FFA3A3}
#view.apd22 .apd-hero .kpi.t-gold .apd-ki{background:rgba(201,164,92,.18);color:#E6CF9E}
#view.apd22 .apd-hero .kpi .apd-kv{min-width:0;display:flex;flex-direction:column}
#view.apd22 .apd-hero .kpi b{display:block;font-size:22px!important;line-height:1.15;font-weight:700;letter-spacing:-.02em;color:#fff!important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#view.apd22 .apd-hero .kpi.t-bad b.apd-tem{color:#FFB4B4!important}
#view.apd22 .apd-hero .kpi.t-warn b.apd-tem{color:#F8D595!important}
#view.apd22 .apd-hero .kpi span:not(.apd-ki){display:block;font-size:11.5px!important;font-weight:600;letter-spacing:.03em;text-transform:uppercase;color:rgba(214,226,250,.72)!important;margin-top:3px;line-height:1.35}
/* metas: os três quadros viram números da faixa */
#view.apd22 .apd-hero .mt36-g{margin:20px 0 0!important;gap:12px!important}
#view.apd22 .apd-hero .mt36-g>.panel{background:rgba(255,255,255,.06)!important;border:1px solid rgba(255,255,255,.10)!important;box-shadow:none!important;border-radius:14px!important;padding:16px 18px!important;margin:0!important;color:#fff}
#view.apd22 .apd-hero .mt36-g>.panel>div[style*="font-size:30px"]{font-size:26px!important;color:#fff;letter-spacing:-.02em}
#view.apd22 .apd-hero .mt36-g .hint{color:rgba(214,226,250,.72)!important;font-size:12.5px}
#view.apd22 .apd-hero .mt36-g>.panel>.hint:first-child{text-transform:uppercase;letter-spacing:.06em;font-size:11.5px;font-weight:700;color:#E6CF9E!important}
#view.apd22 .apd-hero .mt36-bar{background:rgba(255,255,255,.12)!important;height:8px!important;border-radius:99px!important}
#view.apd22 .apd-hero .mt36-bar i{background:linear-gradient(90deg,#C9A45C,#E6CF9E)!important;border-radius:99px!important}
#view.apd22 .apd-hero .mt36-bar em{background:#fff!important}

/* números fora da faixa (ex.: Previsão e inadimplência) */
#view.apd22 .kpis:not(.apd-hero .kpis){display:grid!important;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:12px!important}
#view.apd22 .kpi:not(.apd-hero .kpi){display:flex!important;flex-direction:row!important;gap:12px;align-items:center;padding:14px 16px!important;border-radius:14px!important;border:1px solid var(--line)!important;background:var(--card)!important;box-shadow:0 1px 2px rgba(10,23,51,.04)!important;min-width:0}
#view.apd22 .kpi:not(.apd-hero .kpi)::before,#view.apd22 .kpi:not(.apd-hero .kpi)::after{display:none!important}
#view.apd22 .kpi:not(.apd-hero .kpi) .apd-ki{flex:none;width:38px;height:38px;border-radius:11px;display:grid;place-items:center;background:var(--pri-s);color:var(--pri)}
#view.apd22 .kpi:not(.apd-hero .kpi) .apd-ki svg{width:19px;height:19px}
#view.apd22 .kpi.t-ok:not(.apd-hero .kpi) .apd-ki{background:var(--ok-s);color:var(--ok)}
#view.apd22 .kpi.t-warn:not(.apd-hero .kpi) .apd-ki{background:var(--warn-s);color:#9A6400}
#view.apd22 .kpi.t-bad:not(.apd-hero .kpi) .apd-ki{background:var(--bad-s);color:var(--bad)}
#view.apd22 .kpi.t-gold:not(.apd-hero .kpi) .apd-ki{background:#F6EEDC;color:#8A6A2B}
html[data-theme="dark"] #view.apd22 .kpi.t-gold:not(.apd-hero .kpi) .apd-ki{background:#3A3018;color:#E6CF9E}
#view.apd22 .kpi:not(.apd-hero .kpi) .apd-kv{min-width:0;display:flex;flex-direction:column}
#view.apd22 .kpi:not(.apd-hero .kpi) b{font-size:20px!important;line-height:1.15;letter-spacing:-.02em;white-space:nowrap}
#view.apd22 .kpi:not(.apd-hero .kpi) span:not(.apd-ki){font-size:11.5px!important;font-weight:600;letter-spacing:.03em;text-transform:uppercase;color:var(--mut)!important;margin-top:3px}
/* painéis */
#view.apd22 .panel:not(.apd-hero){border-radius:18px;border:1px solid var(--line);box-shadow:var(--apd-sh);padding:22px 24px;margin-bottom:20px;background:var(--card)}
#view.apd22 .apd-ht{display:flex!important;align-items:center;gap:12px;font-size:16.5px!important;font-weight:700!important;letter-spacing:-.015em;color:var(--txt)}
#view.apd22 h3.apd-ht{font-size:15.5px!important}
#view.apd22 .apd-hi{flex:none;width:36px;height:36px;border-radius:11px;display:grid;place-items:center;color:var(--pri);background:var(--pri-s);box-shadow:inset 0 0 0 1px rgba(26,92,255,.10)}
#view.apd22 .apd-hi svg{width:18px;height:18px}
#view.apd22 .panel>.apd-ht:first-child{padding-bottom:14px;border-bottom:1px solid var(--line2);margin-bottom:14px!important}
/* abas */
#view.apd22 .tabs{display:inline-flex;gap:4px;border:1px solid var(--line);border-radius:14px;background:var(--card);padding:5px;margin:0 0 20px;box-shadow:0 1px 2px rgba(10,23,51,.04);max-width:100%;overflow-x:auto}
#view.apd22 .tabs button{border:0!important;margin:0;border-radius:10px;padding:9px 16px;color:var(--mut);font-weight:600;min-height:40px;white-space:nowrap;background:transparent}
#view.apd22 .tabs button:hover{background:var(--hover);color:var(--txt)}
#view.apd22 .tabs button.on::after{display:none}
#view.apd22 .tabs button.on{background:linear-gradient(180deg,#0F2557,#0A1733)!important;color:#fff!important;box-shadow:0 6px 16px -8px rgba(10,23,51,.6)}
html[data-theme="dark"] #view.apd22 .tabs button.on{background:linear-gradient(180deg,#2A5BD8,#1A47B8)!important}
/* seletor de filtros (Empresas, Asaas) */
#view.apd22 .apd-seg{display:inline-flex;gap:4px;flex-wrap:wrap;padding:4px;border:1px solid var(--line);border-radius:13px;background:var(--soft,var(--bg))}
#view.apd22 .apd-seg .btn{min-height:36px!important;padding:7px 14px!important;border-radius:10px!important;background:transparent!important;border:0!important;box-shadow:none!important;color:var(--mut)!important;font-weight:600;transform:none!important}
#view.apd22 .apd-seg .btn:hover{background:var(--hover)!important;color:var(--txt)!important}
#view.apd22 .apd-seg .btn.apd-on{background:var(--card)!important;color:var(--txt)!important;box-shadow:0 1px 2px rgba(10,23,51,.08),0 4px 12px -6px rgba(10,23,51,.25)!important}
html[data-theme="dark"] #view.apd22 .apd-seg .btn.apd-on{background:#1E3260!important}
#view.apd22 .apd-tool{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:12px!important;box-shadow:var(--apd-sh);gap:10px!important}
#view.apd22 .apd-busca{position:relative;flex:1;min-width:300px;max-width:400px}
#view.apd22 .apd-busca .inp{width:100%;max-width:none!important;padding-left:40px!important}
#view.apd22 .apd-busca>svg{position:absolute;left:13px;top:50%;transform:translateY(-50%);width:17px;height:17px;color:var(--mut);pointer-events:none}
/* tabelas */
#view.apd22 .tbl-wrap{border:1px solid var(--line);border-radius:14px;overflow:auto;background:var(--card)}
#view.apd22 .panel .tbl-wrap{box-shadow:none}
#view.apd22 .tbl-wrap:not(.panel .tbl-wrap){box-shadow:var(--apd-sh);border-radius:16px}
#view.apd22 table{border-collapse:separate;border-spacing:0;width:100%}
#view.apd22 table thead th{background:var(--soft,var(--bg));color:var(--mut);font-size:11px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;padding:12px 14px;border-bottom:1px solid var(--line);white-space:nowrap}
#view.apd22 table tbody td{padding:14px;border-bottom:1px solid var(--line2);vertical-align:middle}
#view.apd22 table tbody tr:last-child td{border-bottom:0}
#view.apd22 table tbody tr{transition:background .12s}
#view.apd22 table tbody tr:hover td{background:var(--hover)}
#view.apd22 table td b{font-weight:650}
#view.apd22 table tfoot td{background:var(--soft,var(--bg));font-weight:700;padding:12px 14px;border-top:1px solid var(--line)}
#view.apd22 td .btn.sm,#view.apd22 .list .btn.sm{min-height:34px;border-radius:10px;padding:6px 12px}
/* selos */
#view.apd22 .pill{border-radius:999px;font-weight:650;letter-spacing:.01em;padding:4px 10px}
/* campos e botões */
#view.apd22 .fld label,#view.apd22 .lbl{font-size:12.5px;font-weight:650;color:var(--txt);opacity:.8;letter-spacing:.01em}
#view.apd22 .inp{min-height:44px;border-radius:12px;border:1px solid var(--line);padding:9px 13px;transition:border-color .15s,box-shadow .15s}
#view.apd22 .inp:hover{border-color:#C9CEE0}
#view.apd22 .inp:focus{outline:none;border-color:var(--pri);box-shadow:0 0 0 4px rgba(26,92,255,.14)}
#view.apd22 td .inp,#view.apd22 .inp.sm{min-height:36px;border-radius:9px;padding:6px 10px}
#view.apd22 .btn{border-radius:12px;font-weight:650;letter-spacing:.005em;transition:transform .12s,box-shadow .15s,background .15s}
#view.apd22 .panel .btn:not(.sec):not(.ghost):not(.danger):not(.link),#view.apd22 .apd-tool .btn:not(.sec):not(.ghost){background:linear-gradient(180deg,#2B6BFF 0%,#1A5CFF 55%,#1450E6 100%);border-color:#1450E6;color:#fff;box-shadow:0 1px 0 rgba(255,255,255,.25) inset,0 8px 18px -10px rgba(26,92,255,.8)}
#view.apd22 .panel .btn:not(.sec):not(.ghost):not(.danger):not(.link):hover{transform:translateY(-1px)}
#view.apd22 .btn.sec{background:var(--card);border-color:var(--line);color:var(--txt);box-shadow:0 1px 2px rgba(10,23,51,.05)}
#view.apd22 .btn.sec:hover{border-color:#C3CAE0;background:var(--hover)}
#view.apd22 .btn.ghost{font-weight:650}
html[data-theme="dark"] #view.apd22 .inp:hover,html[data-theme="dark"] #view.apd22 .btn.sec:hover{border-color:#36507F}
/* textos de explicação */
#view.apd22 .apd-nota{display:flex;gap:12px;align-items:flex-start;padding:14px 16px!important;margin:16px 0!important;border-radius:14px;background:var(--pri-s);border:1px solid rgba(26,92,255,.14);color:var(--txt)!important;font-size:13.5px;line-height:1.55}
#view.apd22 .apd-nota>.apd-ni{flex:none;width:28px;height:28px;border-radius:9px;display:grid;place-items:center;background:var(--card);color:var(--pri)}
#view.apd22 .apd-nota>.apd-ni svg{width:16px;height:16px}
#view.apd22 .apd-nota>.apd-nt{flex:1;min-width:0}
/* sanfonas (Como criar o conector, Trocar a configuração) */
#view.apd22 details:not(.apd-hero details){border:1px solid var(--line);border-radius:12px;background:var(--soft,var(--bg));margin-top:12px}
#view.apd22 details>summary{cursor:pointer;padding:11px 14px;font-weight:650;color:var(--txt);border-radius:12px;list-style-position:inside}
#view.apd22 details>summary:hover{background:var(--hover)}
#view.apd22 details[open]>summary{border-bottom:1px solid var(--line)}
#view.apd22 details>:not(summary){margin-left:14px;margin-right:14px}
#view.apd22 details>:last-child:not(summary){margin-bottom:14px}
/* listas (ofertas, notícias) */
#view.apd22 .list>li{border-radius:12px;padding:12px 10px}
#view.apd22 .list>li:hover{background:var(--hover)}
#view.apd22 .apd-art{padding:16px 6px!important;border-bottom:1px solid var(--line2)!important}
#view.apd22 .apd-art:last-child{border-bottom:0!important}
/* iniciais da empresa */
#view.apd22 td .av,#view.apd22 .list .av{background:linear-gradient(135deg,#0F2557,#1D4ED8)!important;color:#fff!important;border-radius:11px!important;box-shadow:0 6px 14px -8px rgba(15,37,87,.7)}
/* saúde: a nota vira um selo colorido */
#view.apd22 .apd-score{display:inline-grid;place-items:center;min-width:40px;height:32px;padding:0 8px;border-radius:10px;font-weight:700;background:var(--soft,var(--bg));border:1px solid var(--line)}
#view.apd22 .apd-score.bad{background:var(--bad-s);color:var(--bad);border-color:transparent}
#view.apd22 .apd-score.warn{background:var(--warn-s);color:#9A6400;border-color:transparent}
html[data-theme="dark"] #view.apd22 .apd-score.warn{color:var(--warn)}
#view.apd22 .apd-score.ok{background:var(--ok-s);color:var(--ok);border-color:transparent}
/* seleção: cada pedido */
#view.apd22 .apd-ped .pill{background:var(--pri-s);color:var(--pri-d,var(--pri));border:0}
/* dados da plataforma: painéis do mesmo tamanho */
#view.apd22[data-apd="plat"] .panel{max-width:none!important}
/* celular */
@media (max-width:720px){
  #view.apd22 .apd-hero{padding:18px 16px 16px!important;border-radius:18px!important}
  #view.apd22 .apd-hero h2,#view.apd22 .apd-hero h3{font-size:20px!important}
  #view.apd22 .apd-hero .kpis{grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:8px!important}
  #view.apd22 .apd-hero .kpi{padding:11px 12px!important;gap:9px}
  #view.apd22 .apd-hero .kpi .apd-ki{width:32px;height:32px;border-radius:10px}
  #view.apd22 .apd-hero .kpi .apd-ki svg{width:17px;height:17px}
  #view.apd22 .apd-hero .kpi b{font-size:17px!important}
  #view.apd22 .apd-hero .kpi span:not(.apd-ki){font-size:10.5px!important}
  #view.apd22 .apd-acts{justify-content:flex-start;width:100%}
  #view.apd22 .apd-hero .btn{flex:1 1 auto}
  #view.apd22 .apd-hero .mt36-g{grid-template-columns:1fr!important}
  #view.apd22 .panel:not(.apd-hero){padding:16px;border-radius:16px}
  #view.apd22 .apd-busca{max-width:none;min-width:100%}
  #view.apd22 .tabs{display:flex}
}
@media (max-width:420px){
  #view.apd22 .apd-hero .kpi .apd-ki{display:none}
  #view.apd22 .apd-hero .kpi b{font-size:16.5px!important}
}`;
  function estilo() { if (q('#apd22-css')) return; const st = D.createElement('style'); st.id = 'apd22-css'; st.textContent = CSS; D.head.appendChild(st); }

  /* ---------------- montagem ---------------- */
  const raizDe = (el) => q(':scope > #v57', el) || el;
  const olhoHtml = (c) => `<div class="apd-eye"><i></i><span>${E(c.olho)}</span><span class="apd-eic">${svg(I[c.ic] || I.lista)}</span></div>`;

  /* número da faixa: ícone e tom, sem mexer no valor */
  function vestirKpis(k) {
    qa(':scope > .kpi', k).forEach((kp) => {
      if (kp.dataset.apd) return; kp.dataset.apd = '1';
      const b = q('b', kp), sp = q(':scope > span', kp), rot = (sp ? sp.textContent : kp.textContent) || '';
      let [ic, tom] = kpiIcone(rot);
      const cor = b ? (b.getAttribute('style') || '') : '';
      if (/--bad/.test(cor)) tom = 't-bad'; else if (/--warn/.test(cor)) tom = 't-warn'; else if (/--ok/.test(cor)) tom = 't-ok';
      if (b && /--bad|--warn/.test(cor) && (b.textContent || '').trim() !== '0' && !/^R\$\s*0,00$/.test((b.textContent || '').trim())) b.classList.add('apd-tem');
      if (tom) kp.classList.add(tom);
      const ki = D.createElement('span'); ki.className = 'apd-ki'; ki.innerHTML = svg(I[ic]);
      const kv = D.createElement('div'); kv.className = 'apd-kv';
      while (kp.firstChild) kv.appendChild(kp.firstChild);
      kp.appendChild(ki); kp.appendChild(kv);
    });
  }

  /* painel de abertura que a tela já tem: vira a faixa escura (os mesmos elementos) */
  function acharAbertura(raiz) {
    const p = q(':scope > section.panel', raiz);
    if (!p || p.classList.contains('apd-hero') || q('table', p) || !q('h2, h3', p)) return null;
    if (raiz.firstElementChild !== p && !(raiz.firstElementChild && raiz.firstElementChild.classList.contains('tabs'))) return null;
    return p;
  }
  function faixa(el, v, c) {
    const raiz = raizDe(el);
    let h = q(':scope > .apd-hero', raiz);
    if (h && h.classList.contains('apd-sint') && raiz.firstElementChild !== h) raiz.insertBefore(h, raiz.firstChild);
    if (!h) {
      if (c.sint) {
        h = D.createElement('section'); h.className = 'apd-hero apd-sint';
        h.innerHTML = `${olhoHtml(c)}<div class="apd-top"><div class="apd-tx"><h2>${E(c.sint[0])}</h2><p class="hint" style="margin:0">${E(c.sint[1])}</p></div><div class="apd-acts"></div></div>`;
        raiz.insertBefore(h, raiz.firstChild);
      } else {
        const p = acharAbertura(raiz); if (!p) return null;
        h = p; h.classList.add('apd-hero');
        h.insertAdjacentHTML('afterbegin', olhoHtml(c));
      }
    }
    return h;
  }
  /* os números que a tela mostra logo abaixo da abertura entram na faixa */
  function numerosNaFaixa(el, h, v) {
    if (!h || q('.kpis, .mt36-g', h)) { const k0 = h && q('.kpis', h); if (k0) vestirKpis(k0); return; }
    const raiz = raizDe(el);
    let k = null;
    if (v === 'metas') k = q(':scope > .mt36-g', raiz);
    else if (v === 'asaas') k = qa('.kpis', raiz).find((x) => !x.closest('.modal'));
    else {
      let prox = h.nextElementSibling;
      for (let i = 0; prox && i < 3 && !k; i++, prox = prox.nextElementSibling) {
        if (prox.classList.contains('kpis')) k = prox;
        else if (prox.firstElementChild && prox.firstElementChild.classList.contains('kpis')) k = prox.firstElementChild;
        else if (prox.matches('section.panel, .tbl-wrap, table') || q('table', prox)) break;
      }
    }
    if (!k) return;
    k.style.margin = ''; h.appendChild(k);
    if (k.classList.contains('kpis')) vestirKpis(k);
  }

  /* Empresas: números contados da lista já carregada (nada é gravado) */
  function numerosEmpresas(h) {
    if (q('.kpis', h) || !A.carregado || !Array.isArray(A.tenants)) return;
    let st = []; try { st = A.tenants.map((t) => situacao(t)); } catch (e) { return; }
    const n = (k) => st.filter((s) => s.k === k).length, venc7 = st.filter((s) => s.k === 'ativo' && s.d <= 7).length;
    let mr = ''; try { mr = typeof mrr === 'function' && typeof brl === 'function' ? brl(mrr()) : ''; } catch (e) { }
    const it = [[A.tenants.length, 'empresas cadastradas'], [n('ativo'), 'ativas'], [n('teste'), 'em teste grátis'], [venc7, 'vencem em até 7 dias']];
    if (mr) it.push([mr, 'receita mensal recorrente']);
    const k = D.createElement('div'); k.className = 'kpis apd-calc';
    k.innerHTML = it.map(([a, b], i) => `<div class="kpi"><b${i === 3 && a ? ' style="color:var(--warn)"' : ''}>${E(a)}</b><span>${E(b)}</span></div>`).join('');
    h.appendChild(k); vestirKpis(k);
  }

  /* títulos dos painéis com ícone */
  function titulos(el) {
    qa('section.panel:not(.apd-hero)', el).forEach((p) => {
      if (p.closest('.apd-hero')) return;
      const t = q(':scope > h2, :scope > h3, :scope > .row h2, :scope > .row h3, :scope > div > h2, :scope > div > h3, :scope > .row > div > h2, :scope > .row > div > h3', p);
      if (!t || t.classList.contains('apd-ht') || q('svg', t)) return;
      t.classList.add('apd-ht');
      const ic = D.createElement('span'); ic.className = 'apd-hi'; ic.innerHTML = svg(I[iconeDe(t.textContent || '')]);
      t.insertBefore(ic, t.firstChild);
      const nx = t.nextElementSibling;
      if (nx && nx.matches('p.hint, div.hint') && t.parentElement !== p) nx.classList.add('apd-sub');
      else if (nx && nx.matches('p.hint')) nx.classList.add('apd-sub');
    });
  }
  /* textos de explicação em caixa com ícone */
  function notas(el) {
    qa('p.note', el).forEach((n) => {
      if (n.classList.contains('apd-nota') || n.closest('.apd-hero')) return;
      n.classList.add('apd-nota');
      const t = D.createElement('div'); t.className = 'apd-nt'; while (n.firstChild) t.appendChild(n.firstChild);
      const i = D.createElement('span'); i.className = 'apd-ni'; i.innerHTML = svg(I.info);
      n.appendChild(i); n.appendChild(t);
    });
  }
  /* botões de filtro viram um seletor (os mesmos botões) */
  function seletor(container, sel) {
    const bs = qa(sel, container); if (bs.length < 2) return;
    const pai = bs[0].parentElement; if (bs.some((b) => b.parentElement !== pai)) return;
    let g = bs[0].closest('.apd-seg');
    if (!g) { g = D.createElement('div'); g.className = 'apd-seg'; pai.insertBefore(g, bs[0]); bs.forEach((b) => g.appendChild(b)); }
    bs.forEach((b) => b.classList.toggle('apd-on', !b.classList.contains('sec') && !b.classList.contains('ghost')));
  }

  /* ajustes de cada tela */
  const POR_TELA = {
    empresas(el, h) {
      numerosEmpresas(h);
      const i = q('#e-q', el), csv = q('#e-csv', el), acts = q('.apd-acts', h);
      if (csv && acts && csv.parentElement !== acts) acts.appendChild(csv);
      /* a busca já perdia o cursor depois da primeira letra (a lista desenha um instante depois):
         aqui ela continua chamando a mesma busca e o cursor volta para o campo */
      if (i && !i.dataset.apdBusca) {
        i.dataset.apdBusca = '1'; const orig = i.oninput;
        if (typeof orig === 'function') i.oninput = function (ev) { A.__apdFoco = i.selectionStart; try { return orig.call(this, ev); } catch (e) { if (!(e instanceof TypeError)) throw e; } };
      }
      if (i && A.__apdFoco != null && D.activeElement !== i) { const p = Math.min(A.__apdFoco, i.value.length); A.__apdFoco = null; setTimeout(() => { try { i.focus(); i.setSelectionRange(p, p); } catch (e) { } }, 0); }
      if (i && !i.closest('.apd-busca')) {
        const row = i.parentElement; row.classList.add('apd-tool');
        const w = D.createElement('div'); w.className = 'apd-busca'; row.insertBefore(w, i); w.appendChild(i); w.insertAdjacentHTML('afterbegin', svg(I.busca));
        i.style.maxWidth = '';
        seletor(row, ':scope > button[data-f]');
      }
    },
    pag(el, h) {
      const m = q('#p-m', el), csv = q('#p-csv', el), acts = q('.apd-acts', h);
      if (acts) { if (m && m.parentElement !== acts) { const row = m.parentElement; acts.appendChild(m); if (row && row !== acts && row.classList.contains('row') && !row.querySelector('input,button,select')) row.classList.add('apd-oculto'); } if (csv && csv.parentElement !== acts) { const row = csv.parentElement; acts.appendChild(csv); if (row && row !== acts && !row.querySelector('input,button,select')) row.classList.add('apd-oculto'); } }
    },
    asaas(el) {
      qa('[data-asf]', el).forEach((b) => { const pai = b.parentElement; if (pai && !pai.classList.contains('apd-seg')) seletor(pai, ':scope > [data-asf]'); });
      const g = q('[data-asf]', el); if (g && g.parentElement.classList.contains('apd-seg')) qa('[data-asf]', g.parentElement).forEach((b) => b.classList.toggle('apd-on', !b.classList.contains('ghost')));
    },
    saude(el) {
      qa('table tbody tr', el).forEach((tr) => {
        const b = q('td.n > b', tr), p = q('.pill', tr); if (!b || b.classList.contains('apd-score')) return;
        b.classList.add('apd-score'); const c = p ? ['bad', 'warn', 'ok'].find((x) => p.classList.contains(x)) : ''; if (c) b.classList.add(c);
      });
    },
    rst(el) { qa('section.panel:not(.apd-hero)', el).forEach((p) => { if (q('[data-rss]', p)) p.classList.add('apd-ped'); }); },
    novid(el) { qa('section.panel > article', el).forEach((a) => a.classList.add('apd-art')); }
  };

  /* 23/12: outras telas podem entrar no mesmo visual por um arquivo à parte (painel-telas-modais-23dez.js) */
  window.APD22 = { LIG, CFG, GRUPO, POR_TELA, I, svg, vestirKpis, q, qa, E };

  function vestir(el, v) {
    const c = CFG[v]; if (!c) return;
    const h = faixa(el, v, c);
    if (h) numerosNaFaixa(el, h, v);
    const f = POR_TELA[v]; if (f) { try { f(el, h); } catch (e) { eng(e); } }
    qa('.kpis', el).forEach((k) => { if (!k.closest('.modal')) vestirKpis(k); });
    titulos(el); notas(el);
  }

  /* ---------------- ligar ---------------- */
  let mo = null, agend = 0;
  function aplicar() {
    agend = 0;
    const el = D.getElementById('view'); if (!el) return;
    const v = A.view, tela = GRUPO[v] || v, lig = LIG.has(tela) && !!CFG[v];
    if (!lig) { if (el.classList.contains('apd22')) { el.classList.remove('apd22'); delete el.dataset.apd; } return; }
    if (mo) mo.disconnect();
    try { el.classList.add('apd22'); el.dataset.apd = v; vestir(el, v); } catch (e) { eng(e); }
    finally { observar(); }
  }
  const agenda = () => { if (!agend) { agend = 1; Promise.resolve().then(aplicar); } };
  function observar() {
    if (!mo) mo = new MutationObserver((rs) => { const el = D.getElementById('view'); if (!el) return; for (const r of rs) { if (el.contains(r.target) || r.target === el || [...r.addedNodes].some((n) => n.nodeType === 1 && (n.id === 'view' || (n.querySelector && n.querySelector('#view'))))) { agenda(); return; } } });
    const root = D.getElementById('root') || D.body;
    mo.observe(root, { childList: true, subtree: true });
  }
  estilo(); observar(); agenda();
  /* troca de tela: aplica logo depois que a tela desenha */
  { const _goApd = go; go = function () { const r = _goApd.apply(this, arguments); agenda(); return r; }; }
})();
