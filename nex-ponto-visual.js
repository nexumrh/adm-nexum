/* NEX: visual novo da aba Ponto do app da equipe (21/12). Só aparência.
   Usa as mesmas leituras, a mesma câmera (cadastro com consentimento e batida), a mesma justificativa e o mesmo
   "Apagar meu rosto" do nex-app.js (window.NEXA_PONTO). O reconhecimento do rosto, os dados e as regras não mudam.
   Os números do resumo e do calendário são só contas na tela com as batidas que a pessoa já via.
   Para voltar ao visual antigo, tire a linha deste arquivo do nex.html. */
(function () {
  'use strict';
  var P = window.NEXA_PONTO, B = window.NEXB;
  if (!P || !B || !window.NEX_TABS) return;
  var TOL = 10; // tolerância de atraso padrão do NEX dono (minutos)
  var css = document.createElement('style');
  css.textContent = [
    '.nxp{display:grid;gap:16px}',
    '.nxp-hero{position:relative;overflow:hidden;border-radius:24px;color:#fff;padding:24px;background:radial-gradient(70% 120% at 100% 0%,rgba(79,134,255,.5),transparent 60%),linear-gradient(125deg,#071431 0%,#0E2361 55%,#1A4BD6 100%);box-shadow:0 20px 40px -24px rgba(26,92,255,.6)}',
    '.nxp-hero::after{content:"";position:absolute;right:-70px;top:-90px;width:280px;height:280px;border-radius:50%;border:1px solid rgba(255,255,255,.08);pointer-events:none}',
    '.nxp-top{display:grid;grid-template-columns:1.1fr 1fr;gap:20px;align-items:center;position:relative;z-index:1}',
    '.nxp-dt{font-size:13px;font-weight:600;color:#C9D6F7}',
    '.nxp-rel{font-size:56px;font-weight:800;letter-spacing:-.03em;line-height:1;margin:8px 0 6px;font-variant-numeric:tabular-nums}',
    '.nxp-fu{font-size:12px;color:#9FB4E6}',
    '.nxp-pills{display:flex;gap:8px;flex-wrap:wrap;margin-top:14px}',
    '.nxp-pl{display:inline-flex;align-items:center;gap:6px;font-size:12px;font-weight:600;padding:5px 10px;border-radius:99px;background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.16);color:#E6ECFA}',
    '.nxp-pl i{width:7px;height:7px;border-radius:50%;background:#9FB4E6;flex:none}.nxp-pl.ok i{background:#3DDC97}.nxp-pl.wa i{background:#FFB020}.nxp-pl.bad i{background:#FF7A7A}',
    '.nxp-ac{background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.14);backdrop-filter:blur(6px);border-radius:20px;padding:18px;display:flex;flex-direction:column;gap:10px}',
    '.nxp-ac small{font-size:11px;font-weight:700;letter-spacing:.1em;color:#9FB4E6;text-transform:uppercase}',
    '.nxp-ac b.t{font-size:21px;font-weight:700;letter-spacing:-.01em}.nxp-ac span.s{font-size:13px;color:#C9D6F7;line-height:1.45}',
    '.nxp-bt{display:flex;align-items:center;justify-content:center;gap:10px;border:0;border-radius:14px;padding:14px 18px;background:#fff;color:#0E2361;font-weight:700;font-size:15px;box-shadow:0 10px 24px -12px rgba(0,0,0,.5);transition:transform .1s,box-shadow .15s}',
    '.nxp-bt:hover{box-shadow:0 14px 28px -12px rgba(0,0,0,.6)}.nxp-bt:active{transform:scale(.98)}.nxp-bt:focus-visible{outline:3px solid #8FB0FF;outline-offset:2px}.nxp-bt svg{width:22px;height:22px;color:#1A5CFF}',
    '.nxp-fim{display:flex;gap:12px;align-items:center}.nxp-fim .ck{width:44px;height:44px;border-radius:50%;background:rgba(61,220,151,.18);color:#3DDC97;display:grid;place-items:center;flex:none}.nxp-fim .ck svg{width:22px;height:22px}',
    '.nxp-tl{position:relative;z-index:1;display:grid;grid-template-columns:repeat(4,1fr);margin-top:22px;padding-top:18px;border-top:1px solid rgba(255,255,255,.12)}',
    '.nxp-st{position:relative;display:flex;flex-direction:column;align-items:center;text-align:center;gap:4px;padding:0 6px}',
    '.nxp-st::before{content:"";position:absolute;top:17px;left:-50%;right:50%;height:2px;background:rgba(255,255,255,.16)}.nxp-st:first-child::before{display:none}.nxp-st.feito::before{background:#3DDC97}',
    '.nxp-st .dt{position:relative;z-index:1;width:36px;height:36px;border-radius:50%;display:grid;place-items:center;background:#0E2361;border:2px solid rgba(255,255,255,.22);color:#9FB4E6}.nxp-st .dt svg{width:17px;height:17px}',
    '.nxp-st.feito .dt{background:#3DDC97;border-color:#3DDC97;color:#06301E}.nxp-st.prox .dt{border-color:#fff;color:#fff;box-shadow:0 0 0 6px rgba(255,255,255,.12)}.nxp-st.alerta .dt{background:#FFB020;border-color:#FFB020;color:#3B2500}',
    '.nxp-st b{font-size:13px;margin-top:6px}.nxp-st .h{font-size:20px;font-weight:800;font-variant-numeric:tabular-nums;letter-spacing:-.01em}.nxp-st .h.v{color:rgba(255,255,255,.35)}.nxp-st .u{font-size:11.5px;color:#9FB4E6}',
    '.nxp-ps{display:grid;grid-template-columns:repeat(3,1fr);gap:12px}',
    '.nxp-p{display:flex;gap:12px;align-items:flex-start;padding:16px;border-radius:16px;border:1px solid var(--line);background:#fff}.nxp-p .n{width:32px;height:32px;border-radius:50%;display:grid;place-items:center;font-weight:800;font-size:14px;background:#EEF0F6;color:var(--muted);flex:none}',
    '.nxp-p b{display:block;font-size:14px}.nxp-p span{font-size:12.5px;color:var(--muted);line-height:1.45}.nxp-p.at{border-color:#B8C8F5;background:#F5F8FF}.nxp-p.at .n{background:var(--azul);color:#fff}.nxp-p.ok .n{background:var(--ok-s);color:var(--ok)}.nxp-p.ok .n svg{width:16px;height:16px}',
    '.nxp-k{display:grid;grid-template-columns:repeat(4,1fr);gap:12px}',
    '.nxp-k>div{background:#fff;border:1px solid var(--line);border-radius:18px;padding:16px;box-shadow:var(--sh);display:flex;flex-direction:column;gap:2px}',
    '.nxp-k .ki{width:34px;height:34px;border-radius:11px;display:grid;place-items:center;margin-bottom:8px}.nxp-k .ki svg{width:17px;height:17px}',
    '.nxp-k small{font-size:11px;font-weight:700;letter-spacing:.08em;color:#667085;text-transform:uppercase}.nxp-k b{font-size:26px;font-weight:800;letter-spacing:-.02em;margin-top:2px;font-variant-numeric:tabular-nums}.nxp-k span{font-size:12.5px;color:var(--muted)}',
    '.nxp-g{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);gap:16px;align-items:start}',
    '.nxp-h{display:flex;align-items:center;gap:10px;margin:0 0 14px}.nxp-h h2{margin:0;font-size:15.5px;font-weight:700;flex:1;display:flex;align-items:center;gap:8px}.nxp-h h2 svg{color:var(--azul);width:18px;height:18px;flex:none}',
    '.nxp-cal{display:grid;grid-template-columns:repeat(7,1fr);gap:6px}',
    '.nxp-cal .wd{font-size:11px;font-weight:700;color:#98A2B3;text-align:center;letter-spacing:.06em;padding-bottom:2px}',
    '.nxp-d{aspect-ratio:1/.78;border-radius:11px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;font-size:13px;font-weight:600;background:#F7F9FD;color:#98A2B3;border:1px solid transparent;font-variant-numeric:tabular-nums}',
    '.nxp-d i{width:6px;height:6px;border-radius:50%;background:transparent}.nxp-d.vz{background:transparent}',
    '.nxp-d.ok{background:var(--ok-s);color:#067647}.nxp-d.ok i{background:var(--ok)}.nxp-d.in{background:var(--warn-s);color:#A86400}.nxp-d.in i{background:var(--warn)}',
    '.nxp-d.fa{background:var(--bad-s);color:var(--bad)}.nxp-d.fa i{background:var(--bad)}.nxp-d.ju{background:var(--pri-s);color:var(--azul)}.nxp-d.ju i{background:var(--azul)}',
    '.nxp-d.fo{background:#fff;border-color:#F0F2F7;color:#C0C7D6}.nxp-d.fu{background:#fff;border-color:#EDF0F6;color:#667085}.nxp-d.hj{border-color:var(--azul);box-shadow:0 0 0 2px #DCE6FF}.nxp-d.hj.fu,.nxp-d.hj.fo{color:var(--azul)}',
    '.nxp-lg{display:flex;flex-wrap:wrap;gap:6px 14px;margin-top:14px;font-size:12px;color:var(--muted)}.nxp-lg span{display:inline-flex;align-items:center;gap:6px}.nxp-lg i{width:9px;height:9px;border-radius:3px}',
    '.nxp-jl{display:flex;gap:12px;align-items:flex-start;padding:12px 0;border-top:1px solid #F0F2F7}.nxp-jl:first-of-type{border-top:0}',
    '.nxp-jl .ji{width:38px;height:38px;border-radius:12px;display:grid;place-items:center;flex:none;background:#EEF3FF;color:var(--azul)}.nxp-jl .ji svg{width:18px;height:18px}',
    '.nxp-jl .t{flex:1;min-width:0}.nxp-jl .t b{display:block;font-size:14px}.nxp-jl .t span{display:block;font-size:12.5px;color:var(--muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
    '.nxp-vz{display:flex;flex-direction:column;align-items:center;text-align:center;gap:6px;padding:26px 14px}.nxp-vz .vi{width:52px;height:52px;border-radius:16px;display:grid;place-items:center;background:#EEF3FF;color:var(--azul);margin-bottom:6px}.nxp-vz .vi svg{width:24px;height:24px}',
    '.nxp-vz b{font-size:14.5px}.nxp-vz span{font-size:13px;color:var(--muted);max-width:340px;line-height:1.45}',
    '.nxp-tab td,.nxp-tab th{white-space:nowrap}.nxp-tab td.hr{font-variant-numeric:tabular-nums}.nxp-tab .dd{font-weight:700}.nxp-tab .ws{color:var(--muted);font-size:12px;margin-left:6px}.nxp-tab .vv{color:#C0C7D6}.nxp-tab .wa2{color:#A86400;font-weight:700}',
    '.nxp-pv{display:flex;gap:14px;align-items:center;flex-wrap:wrap;background:#fff;border:1px solid var(--line);border-radius:18px;padding:14px 16px}.nxp-pv .pi{width:40px;height:40px;border-radius:12px;display:grid;place-items:center;background:var(--ok-s);color:var(--ok);flex:none}.nxp-pv .pi svg{width:20px;height:20px}',
    '.nxp-pv p{flex:1;min-width:220px;margin:0;font-size:12.5px;color:var(--muted);line-height:1.5}.nxp-pv p b{display:block;color:var(--navy);font-size:13.5px;margin-bottom:2px}',
    '.nxp-ml{display:none}.nxp-mi{padding:12px 0;border-top:1px solid #F0F2F7}.nxp-mi:first-child{border-top:0;padding-top:0}.nxp-mi .a{display:flex;align-items:center;gap:8px;margin-bottom:8px}.nxp-mi .a b{font-size:14px}.nxp-mi .a .ws{color:var(--muted);font-size:12px}.nxp-mi .a .hs{margin-left:auto;font-weight:700;font-size:13px;font-variant-numeric:tabular-nums}',
    '.nxp-mi .q{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}.nxp-mi .q div{background:#F7F9FD;border-radius:10px;padding:6px 4px;text-align:center}.nxp-mi .q small{display:block;font-size:10px;font-weight:700;color:#98A2B3;letter-spacing:.05em}.nxp-mi .q b{font-size:13.5px;font-variant-numeric:tabular-nums}.nxp-mi .q b.vv{color:#C0C7D6}.nxp-mi .s{margin-top:8px}',
    '@media(max-width:600px){.nxp-tw{display:none}.nxp-ml{display:block}}',
    '@media(max-width:1000px){.nxp-k{grid-template-columns:1fr 1fr}.nxp-g{grid-template-columns:1fr}}',
    '@media(max-width:760px){.nxp-top{grid-template-columns:1fr}.nxp-ps{grid-template-columns:1fr}.nxp-hero{padding:20px;border-radius:22px}.nxp-rel{font-size:46px}}',
    '@media(max-width:480px){.nxp-st .h{font-size:16px}.nxp-st b{font-size:11.5px}.nxp-st .u{font-size:10.5px}.nxp-st{padding:0 2px}.nxp-k b{font-size:22px}.nxp-k>div{padding:14px}.nxp-cal{gap:4px}.nxp-d{border-radius:9px;font-size:12px}}'
  ].join('');
  document.head.appendChild(css);

  var sv = function (p) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>'; };
  var I = {
    entrada: sv('<path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4M10 17l5-5-5-5M15 12H3"/>'),
    intervalo: sv('<path d="M17 8h1a4 4 0 0 1 0 8h-1M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4z"/><path d="M6 2v2M10 2v2M14 2v2"/>'),
    volta: sv('<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>'),
    saida: sv('<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>'),
    ok: sv('<path d="M20 6 9 17l-5-5"/>'),
    alerta: sv('<path d="M12 9v4M12 17h.01"/><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/>'),
    escudo: sv('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>'),
    cal: sv('<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/>'),
    relogio: sv('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
    ampulheta: sv('<path d="M6 2h12M6 22h12M7 2v4a5 5 0 0 0 10 0V2M7 22v-4a5 5 0 0 1 10 0v4"/>'),
    xis: sv('<circle cx="12" cy="12" r="9"/><path d="m15 9-6 6M9 9l6 6"/>'),
    doc: sv('<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>'),
    lista: sv('<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>'),
    lixo: sv('<path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14"/>'),
    mais: sv('<path d="M12 5v14M5 12h14"/>')
  };
  var TIPOS = ['entrada', 'intervalo', 'volta', 'saida'];
  var CURTO = { entrada: 'Entrada', intervalo: 'Intervalo', volta: 'Volta', saida: 'Saída' };
  var WD = ['DOM', 'SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SÁB'], WDc = ['dom.', 'seg.', 'ter.', 'qua.', 'qui.', 'sex.', 'sáb.'];
  var ms = function (em) { if (!em) return NaN; if (em.toDate) return em.toDate().getTime(); if (em.seconds != null) return em.seconds * 1000; return new Date(em).getTime(); };
  var wdDe = function (dia) { return new Date(dia + 'T12:00:00Z').getUTCDay(); };
  var mais1 = function (dia) { var t = new Date(dia + 'T12:00:00Z'); t.setUTCDate(t.getUTCDate() + 1); return t.toISOString().slice(0, 10); };
  var hm = function (min) { min = Math.max(0, Math.round(min)); return Math.floor(min / 60) + 'h' + String(min % 60).padStart(2, '0'); };
  var ddmm = function (dia) { return dia.slice(8, 10) + '/' + dia.slice(5, 7); };
  var bloco = function (ic, t, s) { return '<div class="nxp-vz"><div class="vi">' + ic + '</div><b>' + t + '</b><span>' + s + '</span></div>'; };
  // primeira batida de cada tipo no dia, e as horas do dia (entrada até a saída, sem o intervalo)
  function doDia(lista) { var o = {}; lista.slice().sort(function (a, b) { return ms(a.em) - ms(b.em); }).forEach(function (b) { if (!o[b.tipo]) o[b.tipo] = b; }); return o; }
  function horas(o, agora) {
    var e = o.entrada && ms(o.entrada.em), s = o.saida ? ms(o.saida.em) : agora; if (!e || !s || isNaN(e) || isNaN(s) || s < e) return null;
    var t = s - e; if (o.intervalo) { var i = ms(o.intervalo.em), v = o.volta ? ms(o.volta.em) : (o.saida ? null : agora); if (v && v > i) t -= v - i; }
    return t / 6e4;
  }
  function atraso(o, cad) { if (!o.entrada || !cad.horaEntrada) return 0; var a = B.minutos(B.horaDe(o.entrada.em)) - B.minutos(cad.horaEntrada); return a > TOL ? a : 0; }

  async function tPonto(el) {
    cabecalho('Ponto', 'Marque a entrada, o intervalo e a saída com o seu rosto. Faltou ou atrasou? Mande a justificativa aqui.');
    if (P.dono() && !N.quem) { el.innerHTML = P.donoCard('O ponto e a presença da equipe você acompanha no NEX dono'); return ligarTopo(el); }
    if (N.quem) { el.innerHTML = barraTopo() + '<div class="card vazio">O ponto de cada pessoa fica no NEX dono.</div>'; return ligarTopo(el); }
    el.innerHTML = barraTopo() + '<div class="nxp"><div class="sk" style="height:250px;border-radius:24px"></div><div class="sk" style="height:110px"></div><div class="sk" style="height:280px"></div></div>'; ligarTopo(el);
    var r = await Promise.all([P.meuRosto(), P.minhasBatidas(), P.minhasJust(), P.meuCad()]); if (N.tab !== 'ponto' || !$('#corpo')) return;
    var ro = r[0], bs = r[1], js = r[2], cad = r[3] || {};
    if ((ro && ro.erro) || bs.erro || js.erro) { el.innerHTML = barraTopo() + (P.perm((ro && ro.erro) || bs.erro || js.erro) ? P.semPerm : '<div class="card vazio">Não foi possível carregar o ponto agora.</div>'); return ligarTopo(el); }
    if (cad.erro) cad = {};
    var agora = Date.now(), hoje = B.hojeBR(), mes = N.d.mes, diasTrab = Array.isArray(cad.dias) && cad.dias.length ? cad.dias : [1, 2, 3, 4, 5];
    var porDia = {}; bs.forEach(function (b) { if (b.dia) (porDia[b.dia] = porDia[b.dia] || []).push(b); });
    var hj = doDia(porDia[hoje] || []), feitos = Object.keys(hj), prox = P.ORDEM.find(function (t) { return feitos.indexOf(t) < 0; });
    var semRosto = !ro || ro.status === 'recusado';

    /* ---- cartão principal: relógio, situação do rosto e a próxima batida ---- */
    var stRosto = !ro ? ['wa', 'Rosto não cadastrado'] : ro.status === 'pendente' ? ['wa', 'Rosto aguardando aprovação'] : ro.status === 'recusado' ? ['bad', 'Novo cadastro do rosto pedido'] : ['ok', 'Rosto aprovado'];
    var trabHoje = horas(hj, agora), dataTxt = new Date(hoje + 'T12:00:00Z').toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: 'long', timeZone: 'UTC' }); dataTxt = dataTxt.charAt(0).toUpperCase() + dataTxt.slice(1);
    var acao;
    if (semRosto) acao = '<small>Primeiro passo</small><b class="t">' + (ro ? 'Cadastre o rosto de novo' : 'Cadastre o seu rosto') + '</b><span class="s">' + (ro ? 'A proprietária pediu um novo cadastro. Leva menos de um minuto, de frente para a câmera e com boa luz.' : 'Você cadastra uma vez, com o seu consentimento, e depois bate o ponto com o rosto em cada marcação.') + '</span><button class="nxp-bt" id="pCad">' + IC.rosto + 'Cadastrar meu rosto</button>';
    else if (prox) acao = '<small>Próxima batida</small><b class="t">' + esc(B.PONTO[prox]) + '</b><span class="s">' + (prox === 'entrada' ? (cad.horaEntrada ? 'Horário combinado: ' + esc(cad.horaEntrada) + '.' : 'Bata assim que começar o seu dia.') : prox === 'saida' && cad.horaSaida ? 'Saída combinada às ' + esc(cad.horaSaida) + '.' : 'O NEX confere o seu rosto na hora da batida.') + '</span><button class="nxp-bt" id="pBat">' + IC.rosto + 'Bater ponto agora</button>';
    else acao = '<div class="nxp-fim"><div class="ck">' + I.ok + '</div><div><b class="t" style="display:block">Dia completo</b><span class="s">Você já bateu a entrada, o intervalo e a saída de hoje.</span></div></div>';
    var passos = TIPOS.map(function (t) {
      var b = hj[t], cls = b ? (b.rostoOk === false ? 'feito alerta' : 'feito') : (!semRosto && t === prox ? 'prox' : '');
      var u = b ? (b.rostoOk === true ? 'Rosto conferido' : b.rostoOk === false ? 'Rosto não conferiu' : 'Rosto em aprovação') : (t === prox && !semRosto ? 'Próxima' : 'Pendente');
      return '<div class="nxp-st ' + cls + '"><div class="dt">' + (b ? (b.rostoOk === false ? I.alerta : I.ok) : I[t]) + '</div><b>' + CURTO[t] + '</b><div class="h' + (b ? '' : ' v') + '">' + (b ? esc(B.horaDe(b.em)) : '--:--') + '</div><div class="u">' + u + '</div></div>';
    }).join('');
    var hero = '<section class="nxp-hero" aria-label="Ponto de hoje"><div class="nxp-top"><div><div class="nxp-dt">Hoje · ' + esc(dataTxt) + '</div><div class="nxp-rel" id="nxpRel" aria-live="off">' + esc(B.agoraBR().toISOString().slice(11, 16)) + '</div><div class="nxp-fu">Horário de Brasília' + (trabHoje != null ? ' · trabalhado hoje: <b style="color:#fff">' + hm(trabHoje) + '</b>' : '') + '</div>'
      + '<div class="nxp-pills"><span class="nxp-pl ' + stRosto[0] + '"><i></i>' + stRosto[1] + '</span>' + (cad.horaEntrada ? '<span class="nxp-pl"><i></i>Combinado: ' + esc(cad.horaEntrada) + (cad.horaSaida ? ' às ' + esc(cad.horaSaida) : '') + '</span>' : '') + (diasTrab.indexOf(wdDe(hoje)) < 0 ? '<span class="nxp-pl"><i></i>Hoje não é dia combinado</span>' : '') + '</div></div>'
      + '<div class="nxp-ac">' + acao + '</div></div><div class="nxp-tl" role="list" aria-label="Batidas de hoje">' + passos + '</div></section>';

    /* ---- passos do cadastro do rosto (até o rosto ser aprovado) ---- */
    var guia = '';
    if (!ro || ro.status !== 'aprovado') {
      var at = !ro || ro.status === 'recusado' ? 1 : 2;
      var p = function (n, t, s) { var c = n < at ? 'ok' : n === at ? 'at' : ''; return '<div class="nxp-p ' + c + '"><div class="n">' + (n < at ? I.ok : n) + '</div><div><b>' + t + '</b><span>' + s + '</span></div></div>'; };
      guia = '<section class="card"><div class="nxp-h"><h2>' + IC.rosto.replace('<svg', '<svg width="18" height="18"') + 'Como funciona o ponto com o rosto</h2></div><div class="nxp-ps">'
        + p(1, 'Cadastre o rosto', 'Uma vez só, com o seu consentimento. O NEX guarda uma medida do rosto, não a imagem.')
        + p(2, 'A proprietária aprova', 'Enquanto ela não aprova, você já pode bater o ponto normalmente.')
        + p(3, 'Bata o ponto', 'Na entrada, no intervalo, na volta e na saída. O rosto é conferido em cada batida.') + '</div></section>';
    }

    /* ---- resumo do mês escolhido ---- */
    var ini = mes + '-01', fimMes = (function () { var a = +mes.slice(0, 4), m = +mes.slice(5, 7); return new Date(Date.UTC(a, m, 0)).toISOString().slice(0, 10); })();
    var todos = Object.keys(porDia).sort(), primeira = todos[0] || '';
    var comeco = [cad.inicioTeste, cad.inicio].filter(function (x) { return /^\d{4}-\d{2}-\d{2}$/.test(x || ''); }).sort()[0] || primeira;
    var justDia = {}; js.forEach(function (j) { if (j.status !== 'recusada') justDia[j.dia] = j; });
    var dias = [], nTrab = 0, nComb = 0, minMes = 0, nAtr = 0, nFal = 0;
    for (var d = ini; d <= fimMes; d = mais1(d)) {
      var o = doDia(porDia[d] || []), comb = diasTrab.indexOf(wdDe(d)) >= 0, contado = comeco && d >= comeco && d <= hoje, st;
      var hh = o.entrada && o.saida ? horas(o, agora) : null, atr = atraso(o, cad);
      if (o.entrada) { nTrab++; if (hh != null) minMes += hh; if (atr) nAtr++; }
      if (comb && contado) nComb++;
      if (d > hoje) st = 'fu';
      else if (o.entrada && o.saida) st = 'ok';
      else if (o.entrada) st = d === hoje ? 'fu' : 'in';
      else if (justDia[d] && justDia[d].tipo === 'falta') st = 'ju';
      else if (comb && contado && d < hoje) { st = 'fa'; nFal++; }
      else st = 'fo';
      dias.push({ d: d, o: o, st: st, h: hh, atr: atr, comb: comb });
    }
    var kpi = function (cor, fundo, ic, t, v, s) { return '<div><div class="ki" style="background:' + fundo + ';color:' + cor + '">' + ic + '</div><small>' + t + '</small><b>' + v + '</b><span>' + s + '</span></div>'; };
    var resumo = '<div class="nxp-k" aria-label="Resumo de ' + esc(mesNome(mes)) + '">'
      + kpi('#1A5CFF', 'var(--pri-s)', I.cal, 'Dias trabalhados', nTrab, nComb ? 'de ' + nComb + ' dia(s) combinado(s) até hoje' : 'dias com entrada no mês')
      + kpi('#0E9F5B', 'var(--ok-s)', I.relogio, 'Horas no mês', hm(minMes), 'dias com entrada e saída, sem o intervalo')
      + kpi('#A86400', 'var(--warn-s)', I.ampulheta, 'Atrasos', cad.horaEntrada ? nAtr : '—', cad.horaEntrada ? 'entrada mais de ' + TOL + ' min depois das ' + esc(cad.horaEntrada) : 'sem horário combinado na sua ficha')
      + kpi('#D93A3A', 'var(--bad-s)', I.xis, 'Faltas', nFal, 'dia combinado sem batida e sem justificativa') + '</div>';

    /* ---- calendário do mês ---- */
    var vazioIni = wdDe(ini), cal = '<section class="card"><div class="nxp-h"><h2>' + I.cal + 'Calendário de ' + esc(mesNome(mes)) + '</h2></div><div class="nxp-cal" role="grid">'
      + WD.map(function (w) { return '<div class="wd">' + w + '</div>'; }).join('') + new Array(vazioIni + 1).join('<div class="nxp-d vz"></div>')
      + dias.map(function (x) { var leg = { ok: 'completo', in: 'incompleto', fa: 'falta', ju: 'falta justificada', fo: x.comb ? 'sem batida' : 'folga', fu: x.d === hoje ? 'hoje' : '' }[x.st];
        var tt = ddmm(x.d) + (leg ? ': ' + leg : '') + (x.o.entrada ? ' · entrada ' + B.horaDe(x.o.entrada.em) : '') + (x.o.saida ? ' · saída ' + B.horaDe(x.o.saida.em) : '') + (x.h != null ? ' · ' + hm(x.h) : '');
        return '<div class="nxp-d ' + x.st + (x.d === hoje ? ' hj' : '') + '" title="' + esc(tt) + '" aria-label="' + esc(tt) + '">' + (+x.d.slice(8)) + '<i></i></div>'; }).join('')
      + '</div><div class="nxp-lg"><span><i style="background:var(--ok)"></i>Completo</span><span><i style="background:var(--warn)"></i>Faltou batida</span><span><i style="background:var(--bad)"></i>Falta</span><span><i style="background:var(--azul)"></i>Falta justificada</span><span><i style="background:#E3E7F1"></i>Folga ou sem registro</span></div></section>';

    /* ---- justificativas ---- */
    var stJ = function (s) { return s === 'aceita' ? '<span class="nxa-st ok">Aceita</span>' : s === 'recusada' ? '<span class="nxa-st bad">Não aceita</span>' : '<span class="nxa-st wa">Aguardando</span>'; };
    var icJ = { falta: I.xis, atraso: I.ampulheta, saida: I.saida };
    var just = '<section class="card"><div class="nxp-h"><h2>' + I.doc + 'Minhas justificativas</h2><button class="btn sec sm" data-jus>' + I.mais.replace('<svg', '<svg width="15" height="15"') + 'Nova</button></div>'
      + (js.length ? js.map(function (j) { return '<div class="nxp-jl"><div class="ji">' + (icJ[j.tipo] || I.doc) + '</div><div class="t"><b>' + esc(B.JUST[j.tipo] || j.tipo) + ' · ' + esc(ddmm(j.dia || '')) + '</b><span title="' + esc(j.motivo) + '">' + esc(j.motivo) + '</span></div>' + stJ(j.status) + '</div>'; }).join('')
        : bloco(I.doc, 'Nenhuma justificativa enviada', 'Faltou, atrasou ou precisou sair antes? Mande a justificativa com o motivo e, se tiver, o link de um comprovante.'))
      + '</section>';

    /* ---- batidas do mês em tabela ---- */
    var comBat = dias.filter(function (x) { return Object.keys(x.o).length; }).reverse();
    var cel = function (b) { return b ? '<td class="hr">' + esc(B.horaDe(b.em)) + (b.rostoOk === false ? ' <span title="O rosto não conferiu: a proprietária vai ver" style="color:#A86400">' + I.alerta.replace('<svg', '<svg width="13" height="13" style="vertical-align:-2px"') + '</span>' : '') + '</td>' : '<td class="vv">--:--</td>'; };
    var sit = function (x) { if (x.d === hoje && !x.o.saida) return '<span class="nxa-st mu">Em andamento</span>'; if (!x.o.entrada || !x.o.saida) return '<span class="nxa-st wa">Faltou batida</span>'; if (x.atr) return '<span class="nxa-st wa">Atraso de ' + x.atr + ' min</span>'; return '<span class="nxa-st ok">Completo</span>'; };
    var tab = '<section class="card"><div class="nxp-h"><h2>' + I.lista + 'Batidas de ' + esc(mesNome(mes)) + '</h2></div>'
      + (comBat.length ? '<div class="tw nxp-tw"><table class="nxp-tab"><thead><tr><th>Dia</th><th>Entrada</th><th>Intervalo</th><th>Volta</th><th>Saída</th><th class="n">Horas</th><th>Situação</th></tr></thead><tbody>'
        + comBat.map(function (x) { return '<tr><td><span class="dd">' + ddmm(x.d) + '</span><span class="ws">' + WDc[wdDe(x.d)] + '</span></td>' + TIPOS.map(function (t) { return cel(x.o[t]); }).join('') + '<td class="n hr">' + (x.h != null ? hm(x.h) : '<span class="vv">—</span>') + '</td><td>' + sit(x) + '</td></tr>'; }).join('')
        + '</tbody></table></div><div class="nxp-ml">' + comBat.map(function (x) { return '<div class="nxp-mi"><div class="a"><b>' + ddmm(x.d) + '</b><span class="ws">' + WDc[wdDe(x.d)] + '</span><span class="hs">' + (x.h != null ? hm(x.h) : '') + '</span></div><div class="q">' + TIPOS.map(function (t) { var b = x.o[t]; return '<div><small>' + CURTO[t].toUpperCase() + '</small><b' + (b ? '' : ' class="vv"') + '>' + (b ? esc(B.horaDe(b.em)) : '--:--') + '</b></div>'; }).join('') + '</div><div class="s">' + sit(x) + '</div></div>'; }).join('') + '</div>' : bloco(I.lista, 'Sem batidas em ' + esc(mesNome(mes)), semRosto && mes === B.mesBR() ? 'Depois de cadastrar o rosto, cada batida aparece aqui com o horário e as horas do dia.' : 'Quando você bater o ponto, cada dia aparece aqui com os horários e as horas trabalhadas.'))
      + '</section>';

    /* ---- privacidade (o mesmo consentimento de antes) ---- */
    var priv = '<div class="nxp-pv"><div class="pi">' + I.escudo + '</div><p><b>Seu rosto e a sua privacidade</b>O rosto é usado só para confirmar o seu ponto no NEX, com o seu consentimento. Você pode apagar o cadastro do rosto quando quiser. Só a proprietária vê as suas batidas.</p>'
      + (ro && ro.status !== 'recusado' ? '<button class="btn sec sm" id="pApg">' + I.lixo.replace('<svg', '<svg width="15" height="15"') + 'Apagar meu rosto</button>' : '') + '</div>';

    el.innerHTML = barraTopo('<button class="btn sec sm" id="pJus">' + svgI('info', 'currentColor', 15) + 'Justificar falta ou atraso</button>')
      + '<div class="nxp">' + hero + guia + resumo + '<div class="nxp-g">' + cal + just + '</div>' + tab + priv + '</div>';
    ligarTopo(el);

    // relógio ao vivo (para sozinho quando a tela sai)
    var rel = $('#nxpRel', el), tk = setInterval(function () { if (!rel || !document.body.contains(rel)) return clearInterval(tk); rel.textContent = B.agoraBR().toISOString().slice(11, 16); }, 10000);
    var c = $('#pCad', el); if (c) c.onclick = function () { P.camera('cadastro', null, function () { delete P.NA.c.rosto; tPonto(el); }); };
    var bt = $('#pBat', el); if (bt) bt.onclick = function () { P.camera('batida', { tipo: prox, rosto: ro }, function () { delete P.NA.c.ponto; tPonto(el); }); };
    var ap = $('#pApg', el); if (ap) ap.onclick = async function () { if (!confirm('Apagar o cadastro do seu rosto? Para bater o ponto de novo, você cadastra outra vez.')) return; try { await FB.db.collection('nexRostos').doc(B.ch(P.eu().email)).delete(); delete P.NA.c.rosto; toast('Cadastro do rosto apagado.'); tPonto(el); } catch (e) { toast('Não foi possível apagar agora.', true); } };
    var jus = function () { P.justificar(function () { delete P.NA.c.just; tPonto(el); }); };
    $('#pJus', el).onclick = jus; $$('[data-jus]', el).forEach(function (b) { b.onclick = jus; });
  }
  window.NEX_TABS.ponto = tPonto;
})();
