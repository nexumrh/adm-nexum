/* =====================================================================
   NEXUM · Painel do Dono · janela de detalhes da empresa (21/12/2026)
   - Só aparência da janela Empresas > Detalhes: cabeçalho azul-marinho com o nome,
     situação, plano e código, números em cartões com ícone, abas em botões, cartões
     mais limpos e rodapé com ícones nos botões.
   - Nenhum dado, aba, campo ou botão muda: os mesmos elementos, com as mesmas ações,
     ganham outro estilo. Voltar ao visual anterior = tirar a linha <script> deste arquivo.
   ===================================================================== */
(function () {
  'use strict';
  const D = document;
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const svg = (d, w) => `<svg class="pdx-i" viewBox="0 0 24 24" width="${w || 17}" height="${w || 17}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const IC = {
    predio: '<path d="M3 21h18M5 21V7l7-4 7 4v14M9 9h1M14 9h1M9 13h1M14 13h1M10 21v-4h4v4"/>',
    cal: '<rect x="3" y="4.5" width="18" height="16" rx="2"/><path d="M3 9.5h18M8 3v3M16 3v3"/>',
    mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3.5 6.5 8.5 6 8.5-6"/>',
    retorno: '<rect x="3" y="4.5" width="18" height="16" rx="2"/><path d="M3 9.5h18M8 3v3M16 3v3M12 13v3.5l2 1.2"/>',
    zap: '<path d="M20.5 11.6a8.5 8.5 0 0 1-12.6 7.4L3.5 20.5l1.6-4.2A8.5 8.5 0 1 1 20.5 11.6z"/><path d="M8.8 8.6c.2-.5.5-.6.8-.6h.5c.2 0 .4.1.5.4l.7 1.6c.1.2 0 .5-.1.6l-.5.6c.5 1 1.4 1.9 2.4 2.4l.6-.5c.2-.1.4-.2.6-.1l1.6.7c.3.1.4.3.4.5v.5c0 .3-.1.6-.6.8-.6.3-1.7.4-3.2-.4a8 8 0 0 1-3.3-3.3c-.8-1.5-.7-2.6-.4-3.2z"/>',
    recibo: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6M9 16h3"/>'
  };

  const CSS = `
.modal.pd-emp.pdx{--pdx-navy:#0B2A75;--pdx-navy2:#0A1F55;--pdx-faixa:#0D2E80;--pdx-bg:#F2F4F9;--pdx-sh:0 1px 2px rgba(16,24,40,.05),0 1px 3px rgba(16,24,40,.04);
  max-width:1040px;border:0;background:var(--pdx-bg)}
html[data-theme="dark"] .modal.pd-emp.pdx{--pdx-bg:#0B1628;--pdx-faixa:#0C2460;--pdx-navy:#0C2460;--pdx-navy2:#081840;--pdx-sh:0 1px 2px rgba(0,0,0,.35)}

/* ---------- cabeçalho ---------- */
.pdx .modal-h{position:relative;align-items:center;gap:16px;padding:24px 28px 10px;border:0;color:#fff;isolation:isolate;
  background:radial-gradient(90% 160% at 100% 0%,rgba(80,130,255,.38) 0%,rgba(80,130,255,0) 60%),linear-gradient(180deg,var(--pdx-navy2) 0%,var(--pdx-faixa) 100%)}
.pdx .modal-h::after{content:"";position:absolute;inset:0;z-index:-1;pointer-events:none;border-radius:inherit;
  background-image:linear-gradient(rgba(255,255,255,.055) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.055) 1px,transparent 1px);background-size:26px 26px;
  -webkit-mask-image:linear-gradient(100deg,transparent 35%,#000 85%);mask-image:linear-gradient(100deg,transparent 35%,#000 85%)}
.pdx .pd-av{width:58px;height:58px;border-radius:16px;font-size:19px;letter-spacing:.04em;color:#fff;background:linear-gradient(145deg,rgba(255,255,255,.22),rgba(255,255,255,.06));border:1px solid rgba(255,255,255,.28);box-shadow:0 10px 24px -8px rgba(0,0,0,.45),inset 0 1px 0 rgba(255,255,255,.25)}
.pdx .pd-ht{gap:7px}
.pdx .pd-ht h3{color:#fff;font-size:23px;font-weight:750;letter-spacing:-.025em;line-height:1.15}
.pdx-meta{display:flex;align-items:center;flex-wrap:wrap;gap:4px 16px;font-size:12.5px;color:rgba(255,255,255,.74);font-weight:500}
.pdx-meta span{display:inline-flex;align-items:center;gap:6px;min-width:0}
.pdx-meta svg{opacity:.8;flex:none}
.pdx .pd-sub{gap:7px;margin-top:2px}
.pdx .pd-sub .pill{background:rgba(255,255,255,.1);color:#fff;border:1px solid rgba(255,255,255,.2);font-size:12px;padding:3px 10px}
.pdx .pd-sub .pill.ok{background:rgba(52,211,153,.16);color:#86EFC4;border-color:rgba(52,211,153,.38)}
.pdx .pd-sub .pill.warn{background:rgba(251,191,36,.16);color:#FCD679;border-color:rgba(251,191,36,.4)}
.pdx .pd-sub .pill.bad{background:rgba(248,113,113,.18);color:#FCA5A5;border-color:rgba(248,113,113,.42)}
.pdx .pd-cod{background:rgba(0,0,0,.18);border:1px solid rgba(255,255,255,.2);color:#fff;font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:12px;font-weight:600;letter-spacing:.02em;border-radius:8px;padding:2px 3px 2px 9px}
.pdx .pd-cod button{color:rgba(255,255,255,.75)}
.pdx .pd-cod button:hover{background:rgba(255,255,255,.14);color:#fff}
.pdx .modal-h .x{align-self:flex-start;width:36px;height:36px;display:grid;place-items:center;padding:0;border-radius:10px;color:#fff;background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.18);font-size:22px;transition:background .15s}
.pdx .modal-h .x:hover{background:rgba(255,255,255,.2)}

/* ---------- corpo: faixa azul que continua atrás dos números ---------- */
.pdx .modal-b{padding:0 28px 24px;background:linear-gradient(180deg,var(--pdx-faixa),var(--pdx-faixa)) 0 0/100% 62px no-repeat local,var(--pdx-bg)}

/* números do topo */
.pdx .pd-kpis{gap:14px;margin:14px 0 18px}
.pdx .pd-k{position:relative;border:1px solid var(--line);border-radius:16px;padding:16px 18px 15px;background:var(--card);box-shadow:0 14px 30px -18px rgba(10,31,85,.45),0 1px 2px rgba(16,24,40,.06)}
.pdx .pd-k .l{min-height:38px;padding-right:46px;font-size:11.5px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;color:var(--mut)}
.pdx .pd-k .l svg{position:absolute;top:14px;right:14px;box-sizing:border-box;width:38px;height:38px;padding:9px;border-radius:12px;background:var(--pri-s);color:var(--pri)}
.pdx .pd-k b{font-size:25px;font-weight:780;letter-spacing:-.03em;margin-top:0}
.pdx .pd-k b small{font-size:13px}
.pdx .pd-k .s{font-size:12.5px;margin-top:3px}
.pdx .pd-bar{height:6px;margin-top:12px;background:var(--line2)}
.pdx .pd-k:nth-child(1) .l svg{background:var(--ok-s);color:var(--ok)}
.pdx .pd-k.warn:nth-child(1) .l svg{background:var(--warn-s);color:var(--warn)}
.pdx .pd-k.bad:nth-child(1) .l svg{background:var(--bad-s);color:var(--bad)}
.pdx .pd-k:nth-child(3) .l svg{background:#E7F6EF;color:#0E8A5F}
.pdx .pd-k:nth-child(4) .l svg{background:#F1ECFF;color:#6B4BD8}
html[data-theme="dark"] .pdx .pd-k:nth-child(3) .l svg{background:#123326;color:#3BD48C}
html[data-theme="dark"] .pdx .pd-k:nth-child(4) .l svg{background:#2A2150;color:#B9A6FF}
.pdx .pd-k.bad{border-color:color-mix(in srgb,var(--bad) 35%,var(--line))}
.pdx .pd-k.warn{border-color:color-mix(in srgb,var(--warn) 35%,var(--line))}

/* abas em botões */
.pdx .pd-tabs{margin:0 -28px 18px;padding:10px 28px;gap:4px;background:color-mix(in srgb,var(--pdx-bg) 88%,transparent);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);border-bottom:1px solid var(--line)}
.pdx .pd-tabs button{border:0;margin:0;border-radius:10px;padding:8px 14px;font-size:13.5px;color:var(--mut);transition:background .15s,color .15s,box-shadow .15s}
.pdx .pd-tabs button:hover{background:color-mix(in srgb,var(--card) 70%,transparent);color:var(--txt)}
.pdx .pd-tabs button.on{background:var(--card);color:var(--pri);box-shadow:0 1px 2px rgba(16,24,40,.08),0 0 0 1px var(--line)}
html[data-theme="dark"] .pdx .pd-tabs button.on{color:#8FB4FF}

/* cartões */
.pdx .pd-grid{gap:18px}
.pdx .pd-card{border:1px solid var(--line);border-radius:16px;padding:0 20px 18px;margin-bottom:18px;box-shadow:var(--pdx-sh)}
.pdx .pd-card-t{margin:0 -20px 16px;padding:14px 20px;border-bottom:1px solid var(--line2);font-size:14.5px;font-weight:700;gap:10px}
.pdx .pd-card-t svg{box-sizing:border-box;width:30px;height:30px;padding:6px;border-radius:9px;background:var(--pri-s);color:var(--pri);flex:none}
.pdx .pd-card .res div{padding:11px 0;align-items:center}
.pdx .pd-card .res div>span:first-child{font-size:13px}
.pdx .pd-card .res div>span:last-child{font-weight:600;font-size:14px;color:var(--txt);word-break:break-word}
.pdx .pd-card .fld label{color:var(--mut)}
.pdx .pd-card .inp{background:var(--card)}
.pdx .pd-salvar{padding-top:6px;border-top:1px solid var(--line2);margin-top:4px}
.pdx .pd-salvar .btn{margin-top:10px}

/* módulos e acesso */
.pdx .pd-mod{border-radius:14px;padding:13px 14px;background:var(--soft)}
.pdx .pd-mod .ic{width:38px;height:38px;border-radius:11px}
.pdx .pd-acoes{gap:10px}
.pdx .pd-acoes .btn,.pdx .pd-acoes .btn:not(.sec):not(.ghost):not(.danger):not(:disabled){border-radius:14px;padding:12px 13px;background:var(--card);align-items:center;transition:border-color .15s,background .15s,box-shadow .15s,transform .15s}
.pdx .pd-acoes .btn:hover,.pdx .pd-acoes .btn:not(.sec):not(.ghost):not(.danger):not(:disabled):hover{transform:translateY(-1px);box-shadow:0 8px 18px -10px rgba(10,31,85,.35)}
.pdx .pd-acoes .ic{width:36px;height:36px;border-radius:11px}
.pdx .pd-acoes .tx b{font-size:13.5px}
.pdx .pd-perigo{background:var(--card);border-radius:16px;padding:14px 18px}

/* pagamentos e demais abas */
.pdx .pd-pane .tbl-wrap{border-radius:14px;background:var(--card);border:1px solid var(--line);box-shadow:var(--pdx-sh)}
.pdx .pd-pag-top{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:12px 16px;box-shadow:var(--pdx-sh)}
.pdx .pd-vz{background:var(--card)}

/* ---------- rodapé ---------- */
.pdx .modal-f{align-items:center;gap:10px;padding:14px 28px;background:var(--card);border-top:1px solid var(--line);box-shadow:0 -10px 24px -18px rgba(10,31,85,.35)}
.pdx .modal-f .btn{min-height:42px;border-radius:11px;gap:8px}
.pdx .modal-f .pdx-i{flex:none}
.pdx .modal-f #dt-rt{padding:8px 12px}
.pdx .modal-f #dt-w .pdx-i{color:#16A34A}
html[data-theme="dark"] .pdx .modal-f #dt-w .pdx-i{color:#3BD48C}

/* ---------- celular ---------- */
@media (max-width:860px){.pdx .pd-kpis{grid-template-columns:1fr 1fr}}
@media (max-width:640px){
  .modal.pd-emp.pdx{background:linear-gradient(var(--pdx-navy2),var(--pdx-navy2)) 0 0/100% 40px no-repeat,var(--pdx-bg)}
  .pdx .nx-alca{background:rgba(255,255,255,.35)!important}
  .pdx .modal-h{padding:12px 16px 6px!important;gap:12px;border-radius:0!important;align-items:flex-start}
  .pdx .modal-h::before{background:rgba(255,255,255,.35)!important}
  .pdx .pd-av{width:42px;height:42px;border-radius:12px;font-size:14.5px}
  .pdx .pd-ht{gap:5px}
  .pdx .pd-ht h3{font-size:19px;white-space:nowrap}
  .pdx-meta{font-size:12px}
  .pdx-meta span+span{display:none}
  .pdx .pd-sub{gap:5px}
  .pdx .pd-sub .pill{font-size:11.5px;padding:2px 9px}
  .pdx .pd-cod{font-size:11.5px;padding:1px 2px 1px 8px}
  .modal.pdx .modal-h .pd-cod button{min-height:0!important;min-width:0!important;width:24px!important;height:24px!important;padding:4px!important}
  .modal.pdx .modal-h .x{position:absolute;top:12px;right:14px;width:36px!important;height:36px!important;min-height:0!important;flex:none}
  .pdx .pd-ht h3{padding-right:44px;overflow:hidden;text-overflow:ellipsis}
  .pdx .modal-b{padding:0 16px 18px;background-size:100% 54px,auto}
  .pdx .pd-kpis{gap:10px;margin:12px 0 16px}
  .pdx .pd-k{padding:13px 13px 12px;border-radius:14px}
  .pdx .pd-k .l{min-height:32px;padding-right:34px;font-size:12px;letter-spacing:0;text-transform:none;white-space:nowrap}
  .pdx .pd-k .l svg{top:11px;right:11px;width:32px;height:32px;padding:7px;border-radius:10px}
  .pdx .pd-k b{font-size:20px}
  .pdx .pd-k .s{font-size:12px}
  .pdx .pd-tabs{margin:0 -16px 16px;padding:8px 16px}
  .pdx .pd-tabs button{padding:8px 12px;font-size:13px}
  .pdx .pd-card{padding:0 16px 16px}
  .pdx .pd-card-t{margin:0 -16px 14px;padding:13px 16px}
  .modal.pdx .modal-f{background:var(--card)!important}
  .pdx .modal-f{display:grid;grid-template-columns:1fr 1fr;padding:12px 16px calc(12px + env(safe-area-inset-bottom,0px))}
  .pdx .modal-f .btn{width:100%;margin:0!important;min-height:44px;padding:8px 10px;white-space:normal;text-align:center;line-height:1.2}
  .pdx .modal-f #dt-r{grid-column:1/-1;order:3}
  .pdx .modal-f #dt-rt{border:1px solid var(--line);background:var(--card)}
}
@media (max-width:420px){
  .pdx .modal-f .btn{font-size:14px}
  .pdx .modal-f #dt-rt .pdx-i,.pdx .modal-f #dt-w .pdx-i{display:none}
}
`;
  function ligarCss() { let st = D.getElementById('pdx-visual'); if (!st) { st = D.createElement('style'); st.id = 'pdx-visual'; st.textContent = CSS; } D.head.appendChild(st); }
  ligarCss();
  D.addEventListener('DOMContentLoaded', () => setTimeout(ligarCss, 50));
  window.addEventListener('load', () => setTimeout(ligarCss, 50));

  const dataBR = (s) => { if (!s) return ''; const d = /^\d{4}-\d{2}-\d{2}$/.test(String(s)) ? new Date(s + 'T12:00') : new Date(s); return isNaN(d) ? '' : d.toLocaleDateString('pt-BR'); };
  const empresaDe = (id) => { try { return typeof tById === 'function' ? tById(id) : null; } catch (e) { return null; } };

  function enfeitar(m) {
    if (!m || m.classList.contains('pdx') || !m.classList.contains('pd-emp')) return;
    m.classList.add('pdx');
    const h = m.querySelector('.modal-h'), cod = m.querySelector('.pd-cod');
    const id = cod ? cod.textContent.trim() : '', t = empresaDe(id);
    /* linha de dados no cabeçalho (os mesmos da ficha: CNPJ, cliente desde e e-mail) */
    const h3 = h && h.querySelector('.pd-ht h3');
    if (h3 && t && !h.querySelector('.pdx-meta')) {
      const it = [];
      if (t.cnpj) it.push(`<span>${svg(IC.predio, 14)}CNPJ ${esc(t.cnpj)}</span>`);
      if (dataBR(t.criadoEm)) it.push(`<span>${svg(IC.cal, 14)}Cliente desde ${esc(dataBR(t.criadoEm))}</span>`);
      if (t.email) it.push(`<span>${svg(IC.mail, 14)}${esc(t.email)}</span>`);
      if (it.length) h3.insertAdjacentHTML('afterend', `<div class="pdx-meta">${it.join('')}</div>`);
    }
    /* ícones nos botões do rodapé (o texto e o que cada um faz continuam iguais) */
    const icone = (sel, d) => { const b = m.querySelector(sel); if (b && !b.querySelector('.pdx-i')) b.insertAdjacentHTML('afterbegin', svg(d, 17)); };
    icone('.modal-f #dt-rt', IC.retorno); icone('.modal-f #dt-w', IC.zap); icone('.modal-f #dt-r', IC.recibo);
  }

  function olhar() {
    const root = D.getElementById('modal-root'); if (!root || root.__pdx) return; root.__pdx = true;
    const ver = () => { const m = root.querySelector('.modal.pd-emp:not(.pdx)'); if (m) { try { enfeitar(m); } catch (e) { console.warn('[NEXUM] detalhes da empresa', e); } } };
    new MutationObserver(() => { ver(); setTimeout(ver, 0); }).observe(root, { childList: true });
    ver();
  }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', olhar); else olhar();
})();
