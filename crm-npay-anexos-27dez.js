/* =====================================================================
   NEXUM CRM · Atendimento Nexum Pay: fotos e PDFs que o cliente manda no chat do app (27/12/2026)
   Na conversa aparece a miniatura da foto (ou "Abrir o PDF"); tocar abre em tela cheia.
   O cliente vê "Visto" no app quando alguém da equipe abre a conversa aqui (o servidor marca sozinho).
   Precisa do servidor do Nexum Pay com /saude extrasApp EX-27-dez (sem ele, nada muda nesta tela).
   Para voltar: tirar a linha <script src="crm-npay-anexos-27dez.js"> do crm.html.
   ===================================================================== */
(function () {
  'use strict';
  if (typeof npApi !== 'function' || window.__npAnx) return; window.__npAnx = true;
  const D = document, CACHE = new Map(), CARREGANDO = new Set();
  const st = D.createElement('style');
  st.textContent = `.np-anx{display:flex;align-items:center;gap:8px;margin:2px 0 6px;padding:6px 8px;border-radius:10px;border:1px solid #ffffff2e;background:#00000014;color:inherit;font:inherit;font-size:12.5px;cursor:pointer;max-width:100%}
.np-anx img{width:150px;max-height:150px;object-fit:cover;border-radius:8px;display:block}.np-anx svg{flex:none}
.np-anx-f{position:fixed;inset:0;z-index:9999;background:#050b1ce6;display:grid;place-items:center;padding:24px}.np-anx-f img{max-width:min(96vw,1100px);max-height:86vh;border-radius:12px;box-shadow:0 20px 60px #0008}
.np-anx-f .bar{position:absolute;top:14px;right:14px;display:flex;gap:8px}.np-anx-f a,.np-anx-f button{background:#ffffff1f;border:1px solid #ffffff38;color:#fff;border-radius:10px;padding:8px 14px;font:inherit;font-size:13px;cursor:pointer;text-decoration:none}`;
  D.head.appendChild(st);
  const IC_FOTO = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5-9 8"/></svg>';
  const IC_PDF = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/></svg>';
  const e2 = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  async function baixar(id) {
    if (CACHE.has(id)) return CACHE.get(id);
    const r = await npApi('anexo', { id }); const v = { url: `data:${r.tipo};base64,${r.base64}`, tipo: r.tipo, nome: r.nome || 'arquivo' }; CACHE.set(id, v); return v;
  }
  function abrir(v) {
    if (!/^image\//.test(v.tipo)) { const a = D.createElement('a'); a.href = v.url; a.download = v.nome; D.body.appendChild(a); a.click(); a.remove(); return; }
    const f = D.createElement('div'); f.className = 'np-anx-f'; f.innerHTML = `<div class="bar"><a href="${v.url}" download="${e2(v.nome)}">Baixar</a><button type="button">Fechar</button></div><img src="${v.url}" alt="Foto enviada pelo cliente">`;
    f.onclick = (ev) => { if (ev.target === f || ev.target.tagName === 'BUTTON') f.remove(); }; D.body.appendChild(f);
  }
  function enfeitar(msgs) {
    const caixa = D.querySelector('#np-c .np-m'); if (!caixa) return;
    const bs = caixa.querySelectorAll('.np-bb'); if (bs.length !== msgs.length) return;
    msgs.forEach((m, i) => {
      if (!m.anexo || bs[i].querySelector('.np-anx')) return;
      const a = m.anexo, img = /^image\//.test(a.tipo), c = CACHE.get(a.id);
      const b = D.createElement('button'); b.type = 'button'; b.className = 'np-anx'; b.title = img ? 'Abrir a foto' : 'Abrir o PDF';
      b.innerHTML = img && c ? `<img src="${c.url}" alt="Foto enviada pelo cliente">` : `${img ? IC_FOTO : IC_PDF}<span>${img ? 'Carregando a foto…' : e2(a.nome || 'Arquivo PDF')}</span>`;
      b.onclick = async () => { try { abrir(await baixar(a.id)); } catch (er) { (window.toast || alert)(er.message, true); } };
      bs[i].insertBefore(b, bs[i].firstChild);
      if (img && !c && !CARREGANDO.has(a.id)) { CARREGANDO.add(a.id); baixar(a.id).then(() => { CARREGANDO.delete(a.id); enfeitarDeNovo(); }).catch(() => { CARREGANDO.delete(a.id); b.querySelector('span') && (b.querySelector('span').textContent = 'Ver a foto'); }); }
    });
  }
  let ultimas = [];
  function enfeitarDeNovo() { const caixa = D.querySelector('#np-c .np-m'); if (!caixa) return; caixa.querySelectorAll('.np-anx').forEach((x) => x.remove()); enfeitar(ultimas); }
  const _np = npApi;
  npApi = async function (rota, d = {}) {
    const r = await _np(rota, d);
    if (rota === 'chamado' && r && r.chamado && Array.isArray(r.chamado.msgs)) { ultimas = r.chamado.msgs; if (ultimas.some((m) => m.anexo)) setTimeout(() => enfeitar(ultimas), 0); }
    return r;
  };
})();
