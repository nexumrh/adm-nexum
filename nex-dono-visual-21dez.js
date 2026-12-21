/* =====================================================================
   NEX dono (21/12): visual novo das janelas (modais)
   Cabeçalho com ícone e explicação, campos maiores, caixas de marcar em cartão, rodapé fixo,
   fundo desfocado e, no celular, a janela sobe de baixo. Só aparência: nada muda no que é salvo.
   Para voltar como era: tirar a linha <script src="nex-dono-visual-21dez.js"> do nex-dono.html.
   ===================================================================== */
(function () {
  'use strict';
  if (typeof janela !== 'function') return;
  const st = document.createElement('style');
  st.textContent = `
.modal{background:rgba(7,16,38,.58);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);animation:nxdFd .16s ease-out}
.modal .mb{border-radius:22px;border:1px solid rgba(255,255,255,.6);box-shadow:0 30px 80px rgba(7,16,38,.38),0 2px 6px rgba(7,16,38,.08);overflow:hidden;animation:nxdUp .2s cubic-bezier(.2,.8,.2,1)}
.modal .mh{position:relative;gap:14px;padding:20px 22px 18px;border-bottom:1px solid var(--line);background:linear-gradient(180deg,#F7F9FE,#fff)}
.modal .mh:before{content:"";position:absolute;left:0;right:0;top:0;height:4px;background:linear-gradient(90deg,#1A5CFF,#5B8CFF 55%,#9AB6FF)}
.nxd-ic{width:44px;height:44px;border-radius:14px;display:grid;place-items:center;flex:none;background:linear-gradient(135deg,#0A1733,#1A4BD6);color:#fff;box-shadow:0 6px 16px rgba(26,75,214,.28)}.nxd-ic svg{width:21px;height:21px}
.nxd-tt{flex:1;min-width:0}.modal .mh h3{font-size:18px;font-weight:800;letter-spacing:-.01em;margin:0}.nxd-sub{margin:3px 0 0;font-size:13px;color:var(--muted);line-height:1.45}
.modal .mh>button{width:36px;height:36px;display:grid!important;place-items:center;border-radius:11px!important;border:1px solid var(--line)!important;background:#fff;color:var(--muted)}.modal .mh>button:hover{background:#F1F3F8;color:var(--navy)}
.modal .mc{padding:20px 22px;background:#fff}
.modal .f{font-size:12.5px;font-weight:700;color:#344054;gap:6px;letter-spacing:.01em}
.modal .inp,.modal .sel{min-height:46px;border-radius:12px;border:1.5px solid #DDE3EF;padding:10px 13px;font-size:14.5px;font-weight:500;transition:border-color .15s,box-shadow .15s;background:#fff}
.modal .inp:hover,.modal .sel:hover{border-color:#C3CCE0}.modal .inp:focus,.modal .sel:focus{outline:0;border-color:var(--azul);box-shadow:0 0 0 4px rgba(26,92,255,.14)}
.modal textarea.inp{min-height:110px}.modal .inp::placeholder{color:#98A2B3;font-weight:400}
.modal .fg{gap:16px 14px}
.modal .chk{border:1.5px solid #E3E8F2;border-radius:12px;padding:11px 13px;cursor:pointer;transition:border-color .15s,background .15s;background:#fff}.modal .chk:hover{border-color:#C3CCE0}
.modal .chk:has(input:checked){border-color:#9DB6FF;background:#F3F6FF}.modal .chk input{accent-color:var(--azul)}
.modal .mf{padding:14px 22px;background:#FAFBFE;gap:10px}.modal .mf .btn{min-height:44px;padding:0 20px;border-radius:12px;font-size:14px}.modal .mf .btn:not(.sec):not(.bad){box-shadow:0 6px 16px rgba(26,92,255,.25)}
.modal .err:not(:empty){background:var(--bad-s);color:#8A1F1F;border-radius:10px;padding:9px 12px;margin-top:12px;font-weight:600}
.modal .contrato,.modal #ctT{border-radius:14px}.modal .im-pick .t{font-weight:500}.modal .im-pick .t b{font-weight:700}
@keyframes nxdFd{from{opacity:0}to{opacity:1}}@keyframes nxdUp{from{opacity:0;transform:translateY(10px) scale(.985)}to{opacity:1;transform:none}}@keyframes nxdSobe{from{transform:translateY(40px);opacity:.5}to{transform:none;opacity:1}}
@media(max-width:640px){.modal{place-items:end center;padding:0}.modal .mb{width:100%!important;max-height:94vh;border-radius:22px 22px 0 0;animation:nxdSobe .22s ease-out}.modal .mf{padding-bottom:calc(14px + env(safe-area-inset-bottom))}.modal .mf .btn{flex:1}.nxd-sub{display:none}}`;
  document.head.appendChild(st);

  const MAPA = [
    [/^(Novo|Editar) produto/, 'caixa', 'O que a equipe lança no NEX e quanto vale cada lançamento que você validar.'],
    [/^Campanha de produto/, 'bandeira', 'Prêmio por período, à parte das metas. Conta só o que você validar.'],
    [/^Imagem/, 'imagem', 'A equipe vê a imagem no NEX.'],
    [/^(Nova|Editar) rotina/, 'lista', 'Tarefa que se repete. A pessoa vê as de hoje no NEX e marca quando fizer.'],
    [/^Novo comunicado/, 'sino', 'Aparece para a equipe ao entrar no NEX, até tocar em Entendido.'],
    [/^Novo lembrete/, 'relogio', 'Aparece a partir da data e hora que você escolher.'],
    [/^Recusar/, 'escudo', 'A pessoa vê o motivo no NEX.'],
    [/^Novo contratado/, 'grupo', 'A pessoa ganha a matrícula NEX e recebe o acesso por e-mail.'],
    [/^Ficha de/, 'grupo', 'Dados, horário combinado, empresa que contrata e acessos liberados.'],
    [/^Contrato de/, 'doc', 'Revise o texto. Depois de enviado, ele não muda.'],
    [/^Contratado cadastrado/, 'ok', ''],
    [/^Metas de/, 'alvo', 'Quanto falta em cada produto neste mês.'],
    [/^Confirmar/, 'alerta', '']
  ];
  const _janela = janela;
  janela = function (titulo) {
    const r = _janela.apply(this, arguments), dv = [...document.querySelectorAll('.modal')].pop();
    try {
      const mh = dv && dv.querySelector('.mh'), h = mh && mh.querySelector('h3');
      if (h && !mh.querySelector('.nxd-ic')) {
        const m = MAPA.find(x => x[0].test(String(titulo || ''))) || [null, 'engrenagem', ''];
        const w = document.createElement('div'); w.className = 'nxd-tt'; h.replaceWith(w); w.appendChild(h);
        if (m[2]) { const p = document.createElement('p'); p.className = 'nxd-sub'; p.textContent = m[2]; w.appendChild(p); }
        mh.insertAdjacentHTML('afterbegin', `<span class="nxd-ic" aria-hidden="true">${ic(m[1] || 'engrenagem', 21)}</span>`);
      }
    } catch (e) { }
    return r;
  };
})();
