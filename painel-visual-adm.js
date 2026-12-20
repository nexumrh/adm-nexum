/* =====================================================================
   NEXUM · Painel do Dono · visual novo (16/12/2026)
   - Estilo único e mais moderno para todas as telas e modais do painel (cartões, tabelas,
     botões, abas, campos, selos e janelas). Só aparência: nenhum dado, pagamento ou regra muda.
   - Ficha da empresa (Detalhes) reorganizada para administrar cada cliente: cabeçalho com
     situação, vencimento, funcionários e total pago, e abas Resumo, Pagamentos, NEXUM PAY,
     Uso e saúde, Histórico e Contratos. Os botões continuam sendo os mesmos de antes,
     só mudam de lugar, então tudo funciona como antes.
   - Lista de empresas com as iniciais da empresa e a linha inteira abrindo a ficha.
   ===================================================================== */
(function () {
  'use strict';
  const D = document;
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const svg = (d, w) => `<svg viewBox="0 0 24 24" width="${w || 18}" height="${w || 18}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const IC = {
    resumo: '<rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/>',
    pag: '<rect x="2.5" y="5" width="19" height="14" rx="2"/><path d="M2.5 10h19M6 15h4"/>',
    pay: '<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M3 10h18M7 15h3"/><circle cx="17" cy="15" r="1.2"/>',
    uso: '<path d="M3 12h4l3-8 4 16 3-8h4"/>',
    hist: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    doc: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>',
    cal: '<rect x="3" y="4.5" width="18" height="16" rx="2"/><path d="M3 9.5h18M8 3v3M16 3v3"/>',
    gente: '<circle cx="9" cy="8" r="3.2"/><path d="M3.5 19a5.5 5.5 0 0 1 11 0M16 5.2a3 3 0 0 1 0 5.6M17.5 19a5.4 5.4 0 0 0-2.4-4.4"/>',
    moeda: '<circle cx="12" cy="12" r="9"/><path d="M15 9.2c-.6-.9-1.7-1.4-3-1.4-1.8 0-3 .9-3 2.2 0 3 6 1.6 6 4.6 0 1.3-1.3 2.3-3 2.3-1.4 0-2.6-.6-3.2-1.6M12 6v1.8M12 16.9v1.6"/>',
    recibo: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>',
    copiar: '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/>',
    mais: '<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>',
    relogio: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5h4"/>',
    olho: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    leitura: '<path d="M4 5a2 2 0 0 1 2-2h12v18H6a2 2 0 0 1-2-2z"/><path d="M8 7h6M8 11h6"/>',
    cadeado: '<rect x="4.5" y="10.5" width="15" height="10" rx="2"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/>',
    aberto: '<rect x="4.5" y="10.5" width="15" height="10" rx="2"/><path d="M8 10.5V7.5a4 4 0 0 1 7.7-1.5"/>',
    lixo: '<path d="M4 7h16M10 11v6M14 11v6M5 7l1 13a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2l1-13M9 7V4h6v3"/>',
    salvar: '<path d="M5 3h11l3 3v13a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z"/><path d="M7 3v5h8V3M7 21v-7h10v7"/>',
    ok: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    alerta: '<path d="M12 3 2 20h20z"/><path d="M12 10v4M12 17.5v.01"/>',
    seta: '<path d="m9 6 6 6-6 6"/>',
    alvo: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5"/>'
  };

  /* ---------------------------------------------------------------
     1. Estilo geral (vale para todas as telas e modais do painel)
     --------------------------------------------------------------- */
  const CSS = `
:root{--r:14px;--rs:10px;--bg:#F4F6FB;--line:#E3E7F0;--line2:#EEF1F6;--soft:#F8FAFD;--hover:#F5F8FF;
  --sh1:0 1px 2px rgba(16,24,40,.04),0 1px 3px rgba(16,24,40,.06);--sh2:0 4px 16px rgba(16,24,40,.08),0 1px 3px rgba(16,24,40,.05);--sh3:0 24px 64px rgba(10,23,51,.28)}
html[data-theme="dark"]{--sh1:0 1px 2px rgba(0,0,0,.3);--sh2:0 6px 20px rgba(0,0,0,.35);--sh3:0 24px 64px rgba(0,0,0,.6)}
body{letter-spacing:-.003em}
/* topo da tela */
.top{padding:16px clamp(16px,3vw,32px);box-shadow:0 1px 0 var(--line);border-bottom:0}
.top h1{font-size:21px;font-weight:700;letter-spacing:-.02em}
.sync{display:inline-flex;align-items:center;gap:6px;font-weight:600}
.sync::before{content:"";width:7px;height:7px;border-radius:50%;background:currentColor;box-shadow:0 0 0 3px color-mix(in srgb,currentColor 22%,transparent);animation:pdPulso 2s ease-in-out infinite}
@keyframes pdPulso{50%{opacity:.45}}
.content{padding:clamp(16px,3vw,32px) clamp(16px,3vw,36px)}
/* cartões */
.panel{border:1px solid var(--line);border-radius:var(--r);box-shadow:var(--sh1);padding:22px 24px;transition:box-shadow .2s}
.panel h2{font-size:16.5px;font-weight:700;letter-spacing:-.015em}
.panel h3{letter-spacing:-.01em}
.panel>.hint:first-of-type,.panel p.hint{line-height:1.55}
.panel .panel{box-shadow:none}
/* números em destaque */
.kpis{gap:14px;background:none;border:0;border-radius:0;overflow:visible}
.kpi{position:relative;border:1px solid var(--line);border-radius:var(--r);box-shadow:var(--sh1);padding:18px 20px 16px;overflow:hidden}
.kpi::before{content:"";position:absolute;left:0;top:0;bottom:0;width:4px;background:linear-gradient(180deg,var(--pri),#5B8CFF);opacity:.9}
.kpi b{font-size:27px;letter-spacing:-.03em;line-height:1.15}
.kpi span{font-size:13px;font-weight:500}
.kpi3 .k{border-radius:var(--r);box-shadow:var(--sh1)}
/* tabelas */
.tbl-wrap{border-radius:12px;box-shadow:var(--sh1)}
.panel .tbl-wrap{box-shadow:none}
th{font-size:11.5px;font-weight:700;letter-spacing:.05em;text-transform:uppercase;padding:11px 14px;background:var(--soft);color:var(--mut)}
td{padding:12px 14px}
tbody tr{transition:background .12s}
tbody tr:hover{background:var(--hover)}
td b{font-weight:650}
/* botões */
.btn{border-radius:var(--rs);font-weight:600;letter-spacing:-.005em;transition:background .15s,box-shadow .15s,transform .08s,border-color .15s;text-decoration:none}
.btn:not(.sec):not(.ghost):not(:disabled){box-shadow:0 1px 2px rgba(16,24,40,.12),inset 0 1px 0 rgba(255,255,255,.14)}
.btn:not(.sec):not(.ghost):not(.danger):not(:disabled){background:linear-gradient(180deg,#2A6BFF,var(--pri))}
.btn:not(.sec):not(.ghost):not(.danger):not(:disabled):hover{background:linear-gradient(180deg,#1F60F5,var(--pri-d))}
.btn:active:not(:disabled){transform:translateY(1px)}
.btn.sec{box-shadow:var(--sh1)}
.btn.sec:hover{border-color:#C9D3E6;background:var(--soft)}
.btn.ghost{border-radius:8px;font-weight:600}
.btn.ghost:hover{background:var(--pri-s)}
.btn.sm{border-radius:9px}
a.btn,.btn[href]{text-decoration:none!important}
.tb{border-radius:10px;box-shadow:var(--sh1)}
/* botões de filtro (Todas, Ativas...) viram chips */
#view [data-f].btn{border-radius:99px;min-height:34px;padding:5px 14px}
/* abas */
.tabs{display:flex;gap:4px;border:1px solid var(--line);border-bottom:1px solid var(--line);background:var(--card);border-radius:12px;padding:4px;margin-bottom:20px;overflow-x:auto;overflow-y:hidden;scrollbar-width:none;box-shadow:var(--sh1);width:max-content;max-width:100%}
.tabs::-webkit-scrollbar{display:none}
.tabs button{border:0;border-radius:9px;padding:8px 16px;margin:0;color:var(--mut);transition:background .15s,color .15s}
.tabs button:hover{color:var(--txt);background:var(--soft)}
.tabs button.on{background:var(--pri-s);color:var(--pri-d);border-color:transparent}
/* campos */
.inp{border-radius:var(--rs);border-color:#D9DEEA;min-height:42px;transition:border-color .15s,box-shadow .15s;background:var(--card)}
.inp:hover{border-color:#C3CBDD}
.inp:focus{border-color:var(--pri);box-shadow:0 0 0 4px var(--pri-s)}
html[data-theme="dark"] .inp{border-color:var(--line)}
.fld label{font-size:12.5px;font-weight:600;letter-spacing:.01em}
input[type=checkbox],input[type=radio]{accent-color:var(--pri)}
select.inp{cursor:pointer}
/* selos */
.pill{font-size:12px;padding:3px 10px;font-weight:600;letter-spacing:.005em}
.pill.ok::before,.pill.warn::before,.pill.bad::before{content:"";width:6px;height:6px;border-radius:50%;background:currentColor;flex:none}
/* listas, vazios e blocos que abrem */
.list li{padding:12px 0}
.empty{padding:34px 16px;line-height:1.55}
.empty::before{content:"";display:block;width:44px;height:44px;margin:0 auto 12px;border-radius:12px;background:var(--pri-s) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%231A5CFF' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M22 12h-6l-2 3h-4l-2-3H2'/%3E%3Cpath d='M5.5 5.1 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.5-6.9A2 2 0 0 0 16.8 4H7.2a2 2 0 0 0-1.7 1.1z'/%3E%3C/svg%3E") center/24px no-repeat}
.panel.empty::before,.tbl-wrap .empty::before{display:block}
details>summary{cursor:pointer;border-radius:8px;transition:background .12s}
details>summary:hover{color:var(--pri-d)}
.panel details>summary{padding:4px 0;font-weight:600}
.res{border-radius:12px}
.res div{padding:10px 14px}
.banner{font-weight:600}
/* janelas (modais) */
.ov{background:rgba(9,18,40,.52);backdrop-filter:blur(3px);-webkit-backdrop-filter:blur(3px)}
.modal{border-radius:18px;box-shadow:var(--sh3);border:1px solid rgba(255,255,255,.06)}
.modal-h{padding:18px 24px;gap:12px}
.modal-h h3{font-size:18px;font-weight:700;letter-spacing:-.02em}
.modal-b{padding:22px 24px}
.modal-f{padding:14px 24px;background:var(--soft);border-top:1px solid var(--line);border-bottom-left-radius:18px;border-bottom-right-radius:18px}
.x{width:36px;height:36px;border-radius:10px;display:inline-grid;place-items:center;padding:0;font-size:22px}
.x:hover{background:var(--line2);color:var(--txt)}
.toast{border-radius:12px;box-shadow:var(--sh2);font-weight:600}
/* menu lateral */
.nav button{border-radius:10px;transition:background .15s,color .15s}
.nav button.on{background:linear-gradient(90deg,rgba(43,107,255,.32),rgba(43,107,255,.12));box-shadow:inset 3px 0 0 #4D8DFF}
@media (max-width:820px){.tabs{width:100%}.panel{padding:18px}.modal-b{padding:18px}}

/* ---------- Ficha da empresa ---------- */
.modal.pd-emp{max-width:980px}
.pd-emp .modal-h{align-items:center;padding:18px 24px 16px;background:linear-gradient(180deg,var(--soft),var(--card));border-top-left-radius:18px;border-top-right-radius:18px}
.pd-av{width:46px;height:46px;border-radius:14px;display:grid;place-items:center;flex:none;font-weight:800;font-size:16px;letter-spacing:.02em;color:#fff;background:linear-gradient(135deg,#2A6BFF,#0B2A75);box-shadow:0 6px 16px rgba(26,92,255,.28)}
.pd-av.sm{width:34px;height:34px;border-radius:10px;font-size:12.5px;box-shadow:none}
.pd-ht{flex:1;min-width:0;display:flex;flex-direction:column;gap:6px}
.pd-ht h3{flex:none;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pd-sub{display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-size:12.5px;color:var(--mut)}
.pd-cod{display:inline-flex;align-items:center;gap:6px;border:1px solid var(--line);background:var(--card);border-radius:8px;padding:2px 4px 2px 8px;font-weight:600;color:var(--txt);font-size:12px}
.pd-cod button{border:0;background:none;color:var(--mut);cursor:pointer;padding:3px;border-radius:6px;display:grid;place-items:center}
.pd-cod button:hover{background:var(--pri-s);color:var(--pri)}
.pd-emp .modal-b{padding-top:0}
.pd-kpis{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin:18px 0 16px}
.pd-k{border:1px solid var(--line);border-radius:14px;padding:13px 14px;background:var(--card);box-shadow:var(--sh1);min-width:0}
.pd-k .l{display:flex;align-items:center;gap:7px;font-size:12px;font-weight:600;color:var(--mut);letter-spacing:.01em}
.pd-k .l svg{color:var(--pri);flex:none}
.pd-k b{display:block;font-size:21px;font-weight:750;letter-spacing:-.025em;margin-top:6px;line-height:1.15;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pd-k b small{font-size:13px;font-weight:600;color:var(--mut);letter-spacing:0}
.pd-k .s{font-size:12px;color:var(--mut);margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pd-bar{display:block;height:6px;border-radius:99px;background:var(--line2);margin-top:9px;overflow:hidden}
.pd-bar i{display:block;height:100%;border-radius:99px;background:var(--pri);transition:width .5s ease}
.pd-bar.ok i{background:var(--ok)}.pd-bar.warn i{background:var(--warn)}.pd-bar.bad i{background:var(--bad)}
.pd-k.bad b{color:var(--bad)}.pd-k.warn b{color:var(--warn)}
.pd-tabs{position:sticky;top:0;z-index:4;display:flex;gap:2px;margin:0 -24px 18px;padding:0 24px;background:var(--card);border-bottom:1px solid var(--line);overflow-x:auto;scrollbar-width:none}
.pd-tabs::-webkit-scrollbar{display:none}
.pd-tabs button{display:inline-flex;align-items:center;gap:7px;border:0;background:none;padding:12px 12px 11px;font-weight:600;font-size:14px;color:var(--mut);cursor:pointer;border-bottom:2px solid transparent;margin-bottom:-1px;white-space:nowrap;transition:color .15s,border-color .15s}
.pd-tabs button:hover{color:var(--txt)}
.pd-tabs button.on{color:var(--pri);border-bottom-color:var(--pri)}
.pd-tabs button svg{width:16px;height:16px}
.pd-tabs .n{min-width:19px;height:19px;padding:0 6px;border-radius:99px;background:var(--line2);color:var(--mut);font-size:11px;font-weight:700;display:inline-grid;place-items:center}
.pd-tabs button.on .n{background:var(--pri-s);color:var(--pri-d)}
.pd-tabs .n.bad,.pd-tabs button.on .n.bad{background:var(--bad-s);color:var(--bad)}
.pd-pane[hidden]{display:none!important}
.pd-pane>section>h3:first-child{display:none}
.pd-pane>section{margin-top:0!important}
.pd-grid{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);gap:16px;align-items:start}
.pd-card{border:1px solid var(--line);border-radius:14px;background:var(--card);box-shadow:var(--sh1);padding:16px 18px;margin-bottom:16px;min-width:0}
.pd-card-t{display:flex;align-items:center;gap:8px;font-weight:700;font-size:14.5px;letter-spacing:-.01em;margin-bottom:12px}
.pd-card-t svg{color:var(--pri)}
.pd-card-t .sp{flex:1}
.pd-card .res{border:0;border-radius:0}
.pd-card .res div{padding:10px 0;border-bottom:1px solid var(--line2)}
.pd-card .res div:last-child{border-bottom:0}
.pd-card .grid{grid-template-columns:repeat(auto-fill,minmax(180px,1fr))}
.pd-card .fld{margin-bottom:12px}
.pd-salvar{display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap;margin-top:2px}
.pd-acoes{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.pd-acoes .btn,.pd-acoes .btn:not(.sec):not(.ghost):not(.danger):not(:disabled){all:unset;color:var(--txt);box-sizing:border-box;display:flex;gap:10px;align-items:flex-start;border:1px solid var(--line);border-radius:12px;padding:11px 12px;cursor:pointer;background:var(--card);transition:border-color .15s,background .15s,box-shadow .15s;min-width:0}
.pd-acoes .btn:hover,.pd-acoes .btn:not(.sec):not(.ghost):not(.danger):not(:disabled):hover{border-color:var(--pri);background:var(--hover);box-shadow:var(--sh1)}
.pd-acoes .btn:focus-visible{outline:2px solid var(--pri);outline-offset:2px}
.pd-acoes .btn:disabled{opacity:.5;cursor:not-allowed}
.pd-acoes .ic{width:32px;height:32px;border-radius:9px;display:grid;place-items:center;flex:none;background:var(--pri-s);color:var(--pri)}
.pd-acoes .ic.ok{background:var(--ok-s);color:var(--ok)}.pd-acoes .ic.bad{background:var(--bad-s);color:var(--bad)}.pd-acoes .ic.warn{background:var(--warn-s);color:var(--warn)}
.pd-acoes .tx{min-width:0;display:flex;flex-direction:column;gap:1px}
.pd-acoes .tx b{font-size:13.5px;font-weight:650;color:var(--txt);line-height:1.3}
.pd-acoes .tx small{font-size:12px;color:var(--mut);line-height:1.35;white-space:normal}
.pd-acoes .btn.perigo:hover,.pd-acoes .btn.perigo:not(:disabled):hover{border-color:var(--bad);background:var(--bad-s)}
.pd-acoes .btn.full{grid-column:1/-1}
.pd-perigo{border:1px dashed color-mix(in srgb,var(--bad) 45%,var(--line));border-radius:14px;padding:14px 16px;display:flex;align-items:center;gap:12px;flex-wrap:wrap}
.pd-perigo .tx{flex:1;min-width:220px;font-size:13px;color:var(--mut)}
.pd-perigo .tx b{display:block;color:var(--bad);font-size:14px;margin-bottom:2px}
.pd-perigo .row{margin:0!important}
.pd-pag-top{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:12px}
.pd-pag-top .sp{flex:1}
.pd-pag-top .tot{font-size:13px;color:var(--mut)}
.pd-pag-top .tot b{color:var(--txt);font-size:15px}
.pd-forma{display:inline-flex;align-items:center;gap:6px}
.pd-vz{text-align:center;padding:30px 16px;color:var(--mut);border:1px dashed var(--line);border-radius:14px}
.pd-vz b{display:block;color:var(--txt);margin-bottom:4px}
.pd-emp .np-card{margin:0!important;box-shadow:var(--sh1)}
.pd-emp .fu36 .k div,.pd-emp #fc-p>div>div{border-radius:12px!important;background:var(--card);box-shadow:var(--sh1)}
.pd-emp #fc-p details,.pd-emp .fu36 details{border-radius:12px!important;background:var(--card)}
.pd-emp #fc-p details[open],.pd-emp .fu36 details[open]{box-shadow:var(--sh1)}
.pd-emp .nx-et{display:none!important}
@media (max-width:860px){.pd-kpis{grid-template-columns:1fr 1fr}.pd-grid{grid-template-columns:1fr}}
@media (max-width:640px){.pd-av{width:40px;height:40px;border-radius:12px;font-size:14px}.pd-ht h3{white-space:normal}.pd-kpis{gap:8px}.pd-k{padding:11px 12px}.pd-k b{font-size:18px}.pd-tabs{margin:0 -18px 16px;padding:0 18px}.pd-acoes{grid-template-columns:1fr}.pd-emp .modal-h{border-radius:20px 20px 0 0}}

.pd-mod{display:flex;align-items:center;gap:12px;border:1px solid var(--line);border-radius:12px;padding:12px}
.pd-mod .ic{width:36px;height:36px;border-radius:10px;display:grid;place-items:center;flex:none;background:var(--pri-s);color:var(--pri)}
.pd-mod .tx{flex:1;min-width:0;font-size:12.5px;color:var(--mut);line-height:1.4}
.pd-mod .tx b{display:block;font-size:14px;color:var(--txt);margin-bottom:1px}
.pd-sw{position:relative;width:46px;height:26px;border-radius:99px;border:0;background:var(--line);cursor:pointer;flex:none;transition:background .2s;padding:0}
.pd-sw::after{content:"";position:absolute;top:3px;left:3px;width:20px;height:20px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(16,24,40,.3);transition:transform .2s}
.pd-sw[aria-checked="true"]{background:var(--ok)}
.pd-sw[aria-checked="true"]::after{transform:translateX(20px)}
.pd-sw:disabled{opacity:.5;cursor:wait}

/* ---------- Lista de empresas ---------- */
.pd-nome{display:flex;align-items:center;gap:11px;min-width:0}
.pd-nome>div{min-width:0}
.pd-nome{min-width:210px}
tr.pd-clic{cursor:pointer}
.pd-dias.ok{color:var(--ok)}.pd-dias.warn{color:var(--warn);font-weight:600}.pd-dias.bad{color:var(--bad);font-weight:600}
`;
  function ligarCss() { let st = D.getElementById('pd-visual'); if (!st) { st = D.createElement('style'); st.id = 'pd-visual'; st.textContent = CSS; } D.head.appendChild(st); }
  ligarCss();
  D.addEventListener('DOMContentLoaded', () => setTimeout(ligarCss, 0));
  window.addEventListener('load', () => setTimeout(ligarCss, 0));

  /* ---------------------------------------------------------------
     2. Ficha da empresa (Detalhes)
     --------------------------------------------------------------- */
  const g = (n) => { try { return ({ A: typeof A !== 'undefined' ? A : undefined, PLANOS: typeof PLANOS !== 'undefined' ? PLANOS : undefined, situacao: typeof situacao === 'function' ? situacao : undefined, papelAtual: typeof papelAtual === 'function' ? papelAtual : undefined, toast: typeof toast === 'function' ? toast : undefined, confirmar: typeof confirmar === 'function' ? confirmar : undefined, FB: typeof FB !== 'undefined' ? FB : undefined, detalhes: window.detalhes })[n]; } catch (e) { return undefined; } };
  const iniciais = (n) => { const p = String(n || '').trim().split(/\s+/).filter((x) => x.length > 1 || /\d/.test(x)); return ((p[0] || '?')[0] + ((p.length > 1 ? p[p.length - 1] : (p[0] || '').slice(1))[0] || '')).toUpperCase(); };
  const brl = (v) => (+v || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  const dt = (s) => { if (!s) return '—'; const d = /^\d{4}-\d{2}-\d{2}$/.test(String(s)) ? new Date(s + 'T12:00') : new Date(s); return isNaN(d) ? '—' : d.toLocaleDateString('pt-BR'); };
  const lembrar = {};

  function reorganizar(t) {
    const m = D.querySelector('#modal-root .modal'); if (!m || !t || m.classList.contains('pd-emp')) return;
    const b = m.querySelector('.modal-b'), h = m.querySelector('.modal-h'); if (!b || !h || !m.querySelector('#dt-tel')) return;
    const A = g('A') || {}, PLANOS = g('PLANOS') || {}, situacao = g('situacao');
    const st = typeof situacao === 'function' ? situacao(t) : { rot: '', cls: '', d: 0 };
    const pl = PLANOS[t.plano] || {}, ehDono = (() => { try { return g('papelAtual')() === 'dono'; } catch (e) { return false; } })();
    m.classList.add('pd-emp');

    /* --- cabeçalho: iniciais, nome, situação, plano e código --- */
    const h3 = h.querySelector('h3');
    if (h3 && !h.querySelector('.pd-av')) {
      const ht = D.createElement('div'); ht.className = 'pd-ht'; h3.before(ht); ht.appendChild(h3);
      const completo = t.completoDef ? (t.completo ? 'com todos os recursos' : 'só ponto') : '';
      ht.insertAdjacentHTML('beforeend', `<div class="pd-sub"><span class="pill ${esc(st.cls)}">${esc(st.rot)}</span><span class="pill">${esc(pl.nome || t.plano || '')}</span>${completo ? `<span class="pill mut">${esc(completo)}</span>` : ''}<span class="pd-cod" title="Código da empresa">${esc(t.id)}<button type="button" class="pd-copiar" aria-label="Copiar o código">${svg(IC.copiar, 14)}</button></span></div>`);
      ht.insertAdjacentHTML('beforebegin', `<div class="pd-av" aria-hidden="true">${esc(iniciais(t.nome))}</div>`);
      const cp = h.querySelector('.pd-copiar'); if (cp) cp.onclick = async () => { try { await navigator.clipboard.writeText(t.id); toastOk('Código copiado.'); } catch (e) { toastOk('Código: ' + t.id); } };
    }

    /* --- separa o conteúdo em partes --- */
    const tabs57 = b.querySelector('.t57d'), dados = tabs57 ? tabs57.nextElementSibling : b, ct = tabs57 && dados ? dados.nextElementSibling : null;
    if (!dados) return;
    const filhos = [...dados.children].filter((x) => x !== tabs57 && x !== ct);
    const parte = { resumo: [], pay: [], uso: [], hist: [], perigo: null };
    let pulaProx = false;
    filhos.forEach((x) => {
      if (pulaProx) { pulaProx = false; x.remove(); return; }
      if (x.classList.contains('np-card')) parte.pay.push(x);
      else if (x.id === 'fu36') parte.uso.push(x);
      else if (x.id === 'fc-p') parte.hist.push(x);
      else if (x.tagName === 'H3' && /pagamentos/i.test(x.textContent)) { x.remove(); pulaProx = true; }
      else if (x.querySelector && x.querySelector('#dt-x')) parte.perigo = x;
      else if (x.classList.contains('row') && x.querySelector('.pill') && /código/i.test(x.textContent)) x.remove();
      else if (x.classList.contains('row') && !x.textContent.trim() && !x.querySelector('button,input,select')) x.remove();
      else parte.resumo.push(x);
    });

    /* --- números do topo --- */
    const pags = (A.pag || []).filter((p) => p.tid === t.id).sort((x, y) => String(y.data || '').localeCompare(String(x.data || '')));
    const total = pags.reduce((s, p) => s + (+p.valor || 0), 0), ult = pags[0];
    const per = ult && +ult.meses ? +ult.meses * 30 : t.trial ? 14 : 30, dias = st.d;
    const cor = dias < 0 ? 'bad' : dias <= 7 ? 'warn' : 'ok';
    const colab = A.colab ? A.colab[t.id] : null, lim = +pl.limite || 0, colN = typeof colab === 'number' ? colab : null;
    const kp = D.createElement('div'); kp.className = 'pd-kpis';
    kp.innerHTML = `
      <div class="pd-k ${dias < 0 ? 'bad' : dias <= 7 ? 'warn' : ''}"><div class="l">${svg(IC.cal, 15)}${dias < 0 ? 'Venceu' : 'Vence em'}</div><b>${dias < 0 ? `há ${-dias} dia${dias === -1 ? '' : 's'}` : dias === 0 ? 'hoje' : `${dias} dia${dias === 1 ? '' : 's'}`}</b><div class="s">${dt(t.expira)}${t.trial ? ' · teste grátis' : ''}</div><span class="pd-bar ${cor}"><i style="width:${Math.max(3, Math.min(100, Math.round(Math.max(0, dias) / per * 100)))}%"></i></span></div>
      <div class="pd-k"><div class="l">${svg(IC.gente, 15)}Funcionários</div><b data-pd-colab>${colN == null ? esc(colab || '…') : colN}${lim && lim < 9999 ? ` <small>de ${lim}</small>` : lim ? ' <small>sem limite</small>' : ''}</b><div class="s">${colN != null && lim && lim < 9999 ? (colN >= lim ? 'no limite do plano' : `${lim - colN} vaga${lim - colN === 1 ? '' : 's'} no plano`) : 'ativos no sistema'}</div>${lim && lim < 9999 ? `<span class="pd-bar ${colN != null && colN >= lim ? 'bad' : colN != null && colN >= lim * .8 ? 'warn' : ''}"><i style="width:${colN != null ? Math.max(3, Math.min(100, Math.round(colN / lim * 100))) : 3}%"></i></span>` : ''}</div>
      <div class="pd-k"><div class="l">${svg(IC.moeda, 15)}Total pago</div><b>${brl(total)}</b><div class="s">${pags.length ? `em ${pags.length} pagamento${pags.length === 1 ? '' : 's'}` : 'nenhum pagamento ainda'}</div></div>
      <div class="pd-k"><div class="l">${svg(IC.recibo, 15)}Último pagamento</div><b>${ult ? dt(ult.data) : '—'}</b><div class="s">${ult ? `${brl(ult.valor)}${ult.forma ? ' · ' + esc(ult.forma) : ''}` : `cliente desde ${dt(t.criadoEm)}`}</div></div>`;

    /* --- abas --- */
    const nav = D.createElement('div'); nav.className = 'pd-tabs'; nav.setAttribute('role', 'tablist');
    const panes = {};
    const mk = (k) => { const p = D.createElement('div'); p.className = 'pd-pane'; p.dataset.pd = k; p.setAttribute('role', 'tabpanel'); panes[k] = p; return p; };

    /* Resumo */
    const res = mk('resumo');
    const info = parte.resumo.find((x) => x.classList.contains('res'));
    const form = parte.resumo.find((x) => x.classList.contains('grid'));
    const btRow = parte.resumo.find((x) => x.classList.contains('row') && x.querySelector('button'));
    const outros = parte.resumo.filter((x) => x !== info && x !== form && x !== btRow);
    const colE = D.createElement('div'), colD = D.createElement('div');
    const grid = D.createElement('div'); grid.className = 'pd-grid'; grid.append(colE, colD); res.appendChild(grid);
    if (info) { const c = D.createElement('div'); c.className = 'pd-card'; c.innerHTML = `<div class="pd-card-t">${svg(IC.doc, 17)}Informações da empresa</div>`; c.appendChild(info); colE.appendChild(c); }
    const cf = D.createElement('div'); cf.className = 'pd-card'; cf.innerHTML = `<div class="pd-card-t">${svg(IC.salvar, 17)}Contato, plano e anotações</div>`;
    if (form) cf.appendChild(form);
    outros.forEach((x) => cf.appendChild(x));
    const salvar = m.querySelector('#dt-s');
    if (salvar) { const sv = D.createElement('div'); sv.className = 'pd-salvar'; sv.appendChild(salvar); salvar.classList.remove('sec'); salvar.innerHTML = `${svg(IC.salvar, 16)}Salvar alterações`; cf.appendChild(sv); }
    if (form || outros.length || salvar) colE.appendChild(cf);
    /* ações de acesso e prazo (os botões de sempre, com explicação) */
    const acoesDef = [
      ['#dt-vc', IC.olho, '', 'Entrar como o cliente', 'Abre o NEXUM RH desta empresa só para ver. Fica no histórico.'],
      ['#dt-7', IC.mais, '', '+7 dias de teste', 'Soma 7 dias ao vencimento atual.'],
      ['#dt-5', IC.relogio, 'warn', 'Liberar +5 dias', 'Libera o acesso por 5 dias e tira o bloqueio.'],
      ['#dt-sus', t.suspenso ? IC.ok : IC.leitura, t.suspenso ? 'ok' : 'warn', t.suspenso ? 'Tirar da somente leitura' : 'Somente leitura', t.suspenso ? 'O RH e o portal voltam a funcionar normalmente.' : 'O RH e o portal ficam só para consulta.'],
      ['#dt-bq', t.bloqueado ? IC.aberto : IC.cadeado, t.bloqueado ? 'ok' : 'bad', t.bloqueado ? 'Desbloquear' : 'Bloquear agora', t.bloqueado ? 'O acesso volta a seguir a data de vencimento.' : 'Trava o RH e o portal até você desbloquear.']
    ];
    const ac = D.createElement('div'); ac.className = 'pd-acoes';
    acoesDef.forEach(([sel, ico, tom, tit, sub]) => { const x = m.querySelector(sel); if (!x) return; x.removeAttribute('style'); x.className = 'btn' + (tom === 'bad' ? ' perigo' : ''); x.innerHTML = `<span class="ic ${tom}">${svg(ico, 17)}</span><span class="tx"><b>${esc(tit)}</b><small>${esc(sub)}</small></span>`; ac.appendChild(x); });
    if (btRow) { [...btRow.querySelectorAll('button')].forEach((x) => { if (!ac.contains(x) && x !== salvar) { x.classList.remove('sm'); x.removeAttribute('style'); x.className = 'btn'; x.innerHTML = `<span class="ic">${svg(IC.seta, 17)}</span><span class="tx"><b>${esc(x.textContent.trim())}</b></span>`; ac.appendChild(x); } }); btRow.remove(); }
    if (ac.children.length) { if (ac.children.length % 2) { ac.lastElementChild.classList.add('full'); ac.lastElementChild.style.gridColumn = '1 / -1'; } const ca = D.createElement('div'); ca.className = 'pd-card'; ca.innerHTML = `<div class="pd-card-t">${svg(IC.cadeado, 17)}Acesso e prazo</div>`; ca.appendChild(ac); colD.appendChild(ca); }
    /* módulos contratados: Metas e Bônus (campo metasBonus da empresa, lido pelo NEXUM RH) */
    if (ehDono && typeof atualizarTenant === 'function') {
      const cm = D.createElement('div'); cm.className = 'pd-card';
      const desenhaMod = (on) => { cm.innerHTML = `<div class="pd-card-t">${svg(IC.alvo, 17)}Módulos contratados</div><div class="pd-mod"><span class="ic">${svg(IC.alvo, 18)}</span><div class="tx"><b>Metas e Bônus</b>${on === null ? 'Consultando…' : on ? 'Ligado: a empresa vê Comissões e Metas da equipe no NEXUM RH.' : 'Desligado: o menu Metas e Bônus não aparece no NEXUM RH desta empresa.'}</div><button type="button" class="pd-sw" role="switch" aria-label="Metas e Bônus" aria-checked="${on ? 'true' : 'false'}" ${on === null ? 'disabled' : ''}></button></div>`;
        const sw = cm.querySelector('.pd-sw'); if (on === null) return;
        sw.onclick = () => { const novo = !on, conf = g('confirmar');
          const exec = async () => { sw.disabled = true; try { await atualizarTenant(t, { metasBonus: novo }, novo ? 'Metas e Bônus ligado para a empresa.' : 'Metas e Bônus desligado para a empresa.'); t.metasBonus = novo; desenhaMod(novo); } catch (e) { sw.disabled = false; } };
          const msg = novo ? `Ligar <b>Metas e Bônus</b> para <b>${esc(t.nome)}</b>? O menu aparece no NEXUM RH da empresa na hora.` : `Desligar <b>Metas e Bônus</b> para <b>${esc(t.nome)}</b>? O menu some do NEXUM RH da empresa. As comissões e metas já lançadas ficam guardadas.`;
          if (typeof conf === 'function') { const ant = lembrar[t.id]; conf(msg, async () => { await exec(); if (ant) lembrar[t.id] = ant; if (!m.isConnected && typeof window.detalhes === 'function') window.detalhes(t); }, novo ? 'Ligar' : 'Desligar', !novo); } else exec(); };
      };
      if (typeof t.metasBonus === 'boolean') desenhaMod(t.metasBonus);
      else { desenhaMod(null); try { const FBx = g('FB'); FBx.db.doc(`tenants/${t.id}`).get().then((x) => { t.metasBonus = !!(x.exists && x.data().metasBonus); if (cm.isConnected) desenhaMod(t.metasBonus); }).catch(() => { cm.querySelector('.tx').lastChild.textContent = 'Não foi possível consultar agora.'; }); } catch (e) { /* segue */ } }
      colD.insertBefore(cm, colD.firstChild);
    }
    /* área de exclusão */
    if (parte.perigo && parte.perigo.querySelector('#dt-x')) { const dz = D.createElement('div'); dz.className = 'pd-perigo'; dz.innerHTML = `<div class="tx"><b>Excluir a empresa</b>Apaga todos os dados da empresa (funcionários, ponto, folhas e acessos). Não tem como desfazer.</div>`; const x = parte.perigo.querySelector('#dt-x'); x.className = 'btn sec sm'; x.style.color = 'var(--bad)'; x.innerHTML = `${svg(IC.lixo, 15)}Excluir empresa`; dz.appendChild(x); parte.perigo.remove(); colD.appendChild(dz); }
    else if (parte.perigo) parte.perigo.remove();
    if (!colD.children.length && colE.children.length > 1) colD.appendChild(colE.lastElementChild);

    /* Pagamentos (mesmos registros de antes, numa tabela) */
    const pg = mk('pag');
    pg.innerHTML = `<div class="pd-pag-top"><div class="tot">Total pago <b>${brl(total)}</b> em ${pags.length} pagamento${pags.length === 1 ? '' : 's'}</div><span class="sp"></span>${m.querySelector('#dt-r') ? `<button type="button" class="btn sm" data-pd-ren>${svg(IC.recibo, 15)}Registrar pagamento</button>` : ''}</div>
      ${pags.length ? `<div class="tbl-wrap"><table><thead><tr><th>Data</th><th>Plano</th><th>Forma</th><th class="n">Valor</th><th>Válido até</th></tr></thead><tbody>${pags.map((p) => `<tr><td><b>${dt(p.data)}</b>${p.obs ? `<div class="hint">${esc(p.obs)}</div>` : ''}</td><td>${esc((PLANOS[p.plano] || {}).nome || p.plano || '')}<div class="hint">${esc(p.meses || 1)} ${+p.meses > 1 ? 'meses' : 'mês'}</div></td><td><span class="pd-forma">${esc(p.forma || '—')}</span></td><td class="n"><b>${brl(p.valor)}</b></td><td>${dt(p.validadeAte)}</td></tr>`).join('')}</tbody></table></div>`
        : '<div class="pd-vz"><b>Nenhum pagamento registrado</b>Quando você renovar esta empresa, o pagamento aparece aqui.</div>'}`;
    const rn = pg.querySelector('[data-pd-ren]'); if (rn) rn.onclick = () => { const r = m.querySelector('#dt-r'); if (r) r.click(); };

    /* NEXUM PAY, Uso e saúde, Histórico */
    const py = parte.pay.length ? mk('pay') : null; if (py) parte.pay.forEach((x) => py.appendChild(x));
    const us = parte.uso.length ? mk('uso') : null; if (us) parte.uso.forEach((x) => us.appendChild(x));
    const hi = parte.hist.length ? mk('hist') : null; if (hi) parte.hist.forEach((x) => hi.appendChild(x));

    const sup = (A.sup || []).filter((x) => x.tid === t.id), supAb = sup.filter((x) => x.status !== 'resolvido' && x.status !== 'fechado').length;
    const ABAS = [['resumo', IC.resumo, 'Resumo', ''], ['pag', IC.pag, 'Pagamentos', pags.length ? `<span class="n">${pags.length}</span>` : '']];
    if (py) ABAS.push(['pay', IC.pay, 'NEXUM PAY', '']);
    if (us) ABAS.push(['uso', IC.uso, 'Uso e saúde', '']);
    if (hi) ABAS.push(['hist', IC.hist, 'Histórico', supAb ? `<span class="n bad" title="atendimentos em aberto">${supAb}</span>` : '']);
    if (tabs57) ABAS.push(['ct', IC.doc, 'Contratos e termos', '']);
    nav.innerHTML = ABAS.map(([k, ico, tit, extra]) => `<button type="button" role="tab" data-pdt="${k}">${svg(ico, 16)}${tit}${extra}</button>`).join('');

    /* monta: cabeçalho de números, abas e partes */
    const frag = D.createDocumentFragment(); frag.appendChild(kp); frag.appendChild(nav);
    dados.innerHTML = '';
    [res, pg, py, us, hi].forEach((p) => { if (p) dados.appendChild(p); });
    if (tabs57) { tabs57.hidden = true; tabs57.style.display = 'none'; }
    b.insertBefore(frag, b.firstChild);

    const abrir = (k) => {
      lembrar[t.id] = k;
      $$q('[data-pdt]', nav).forEach((x) => { const on = x.dataset.pdt === k; x.classList.toggle('on', on); x.setAttribute('aria-selected', on ? 'true' : 'false'); });
      if (tabs57) { const alvo = tabs57.querySelector(`[data-a57="${k === 'ct' ? 'c' : 'd'}"]`); if (alvo && !alvo.classList.contains('on')) alvo.click(); }
      Object.entries(panes).forEach(([pk, p]) => { p.hidden = pk !== k; });
      b.scrollTop = 0;
    };
    $$q('[data-pdt]', nav).forEach((x) => { x.onclick = () => abrir(x.dataset.pdt); });
    nav.addEventListener('keydown', (e) => { if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return; const bs = $$q('[data-pdt]', nav), i = bs.findIndex((x) => x.classList.contains('on')), n = bs[(i + (e.key === 'ArrowRight' ? 1 : -1) + bs.length) % bs.length]; if (n) { n.focus(); n.click(); } });
    const pedido = lembrar[t.id]; abrir(ABAS.some((a) => a[0] === pedido) ? pedido : 'resumo');
    D.querySelectorAll('#modal-root .nx-et').forEach((x) => x.remove());
    /* a ficha abre no topo, sem o cursor parado no WhatsApp */
    setTimeout(() => { const f = D.activeElement; if (f && f.id === 'dt-tel' && m.contains(f)) f.blur(); b.scrollTop = 0; }, 80);

    /* funcionários chegam depois: atualiza o número quando chegar */
    if (colN == null) { let n = 0; const tm = setInterval(() => { n++; const c = A.colab && A.colab[t.id], el = m.querySelector('[data-pd-colab]'); if (!el || !m.isConnected || n > 20) return clearInterval(tm); if (typeof c === 'number') { el.innerHTML = `${c}${lim && lim < 9999 ? ` <small>de ${lim}</small>` : ''}`; clearInterval(tm); } }, 500); }
    void ehDono;
  }
  const $$q = (s, r) => [...(r || D).querySelectorAll(s)];
  function toastOk(msg) { try { const f = g('toast'); if (typeof f === 'function') f(msg); } catch (e) { /* sem aviso */ } }

  function ligarDetalhes() {
    const det = g('detalhes'); if (typeof det !== 'function' || det.__pd) return;
    const novo = function (t) { const r = det.apply(this, arguments); try { reorganizar(t); } catch (e) { console.warn('[NEXUM] ficha da empresa', e); } return r; };
    novo.__pd = true; window.detalhes = novo;
  }
  /* depois de todos os outros complementos da ficha (alguns entram quando a página termina de montar) */
  D.addEventListener('DOMContentLoaded', () => setTimeout(ligarDetalhes, 0));
  /* a lista de empresas passa a trazer o campo metasBonus (só leitura, para o botão da ficha) */
  D.addEventListener('DOMContentLoaded', () => { try { if (typeof tenantDe !== 'function' || tenantDe.__pd) return; const _td = tenantDe; const nv = function (d) { const t = _td.apply(this, arguments); try { t.metasBonus = !!(d.data() || {}).metasBonus; } catch (e) { /* segue */ } return t; }; nv.__pd = true; tenantDe = nv; } catch (e) { console.warn('[NEXUM] metasBonus', e); } });

  /* ---------------------------------------------------------------
     3. Lista de empresas: iniciais e linha que abre a ficha
     --------------------------------------------------------------- */
  function enfeitarLista() {
    const v = D.getElementById('view'); if (!v) return;
    v.querySelectorAll('tr').forEach((tr) => {
      if (tr.__pd) return; const bt = tr.querySelector('[data-dt]'); if (!bt) return; tr.__pd = true;
      const td = tr.querySelector('td'); const nome = td && td.querySelector('b');
      if (td && nome && !td.querySelector('.pd-nome')) { const w = D.createElement('div'); w.className = 'pd-nome'; const inner = D.createElement('div'); while (td.firstChild) inner.appendChild(td.firstChild); w.innerHTML = `<span class="pd-av sm" aria-hidden="true">${esc(iniciais(nome.textContent))}</span>`; w.appendChild(inner); td.appendChild(w); }
      const tds = tr.querySelectorAll('td');
      tds.forEach((c) => { const hnt = c.querySelector('.hint'); if (!hnt || !/^(\d+ dias?|há \d+ dias?)$/.test(hnt.textContent.trim())) return; const tx = hnt.textContent.trim(); const n = /^há/.test(tx) ? -1 : parseInt(tx, 10); hnt.classList.add('pd-dias', n < 0 ? 'bad' : n <= 7 ? 'warn' : 'ok'); });
      tr.classList.add('pd-clic');
      tr.addEventListener('click', (e) => { if (e.target.closest('button,a,input,select,textarea,label')) return; bt.click(); });
    });
  }
  const obs = new MutationObserver(() => { try { enfeitarLista(); } catch (e) { /* segue */ } });
  function ligarLista() { const root = D.getElementById('root'); if (root) obs.observe(root, { childList: true, subtree: true }); else setTimeout(ligarLista, 400); }
  D.addEventListener('DOMContentLoaded', ligarLista);
})();
