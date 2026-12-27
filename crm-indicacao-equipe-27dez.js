/* =====================================================================
   NEXUM CRM (27/12): indicações da equipe pelo app NEX
   A equipe indica empresas pelo NEX (aba Indicar cliente). Cada indicação entra aqui como um lead comum
   (Leads do site, origem 'equipe-nex', resumo "Indicação de ... (equipe NEXUM)"), então segue o mesmo
   caminho dos outros leads (fila de vendas, distribuição e situação).
   Este arquivo só faz duas coisas:
   1. Etiqueta "Indicação da equipe" no lead (lista e conversa), para quem atende saber de onde veio.
   2. Quando alguém muda a situação do lead (Novo, Em contato, Virou cliente, Perdido), a situação vai para a
      indicação da pessoa no NEX (nexIndicacoes, mesmo código). Se a proprietária escolheu a situação à mão no
      NEX dono, as regras do Firestore não deixam o CRM mudar.
   Não mexe nas indicações dos clientes do NEXUM RH (Vendas > Indicações, coleção indicacoes).
   Para voltar: tirar a linha <script src="crm-indicacao-equipe-27dez.js"> do crm.html.
   ===================================================================== */
(function () {
  'use strict';
  if (typeof C === 'undefined' || typeof itemLead !== 'function' || window.__crmIndEq27) return; window.__crmIndEq27 = true;
  const DO_LEAD = { novo: 'nova', contato: 'contato', ganho: 'fechou', perdido: 'perdida' };
  const eq = l => l && l.origem === 'equipe-nex';
  /* 1. etiqueta */
  const _il = itemLead;
  itemLead = function (l) {
    const i = _il.apply(this, arguments);
    try { if (eq(l)) { i.tags = ['Indicação da equipe', ...(i.tags || []).filter(t => t !== 'Indicação da equipe')]; if (!l.resumo) i.ultima = 'Indicação da equipe pelo NEX'; } } catch (e) { }
    return i;
  };
  /* 2. situação do lead -> indicação no NEX (uma vez por situação, por aparelho) */
  const feitos = new Set(); let ultimo = null, ocupado = false;
  const chave = (id, st) => 'crmnx:indeq:' + id + ':' + st;
  const jaFoi = k => { if (feitos.has(k)) return true; try { return !!sessionStorage.getItem(k); } catch (e) { return false; } };
  const marca = k => { feitos.add(k); try { sessionStorage.setItem(k, '1'); } catch (e) { } };
  async function passar() {
    if (ocupado || typeof FB === 'undefined' || !FB || !FB.db || !C.user || !Array.isArray(C.leads) || C.leads === ultimo) return;
    ultimo = C.leads; ocupado = true;
    try {
      for (const l of C.leads.filter(eq)) {
        const st = DO_LEAD[l.status || 'novo']; if (!st || st === 'nova') continue;
        const k = chave(l.id, st); if (jaFoi(k)) continue; marca(k);
        const o = { status: st, situacaoEm: new Date().toISOString(), situacaoPor: 'CRM' };
        if (st === 'perdida' && l.motivoPerda) o.motivo = String(l.motivoPerda).slice(0, 200);
        if (st === 'fechou') o.fechouEm = String(l.ganhoEm || new Date().toISOString()).slice(0, 40);
        try { await FB.db.doc('nexIndicacoes/' + l.id).update(o); } catch (e) { /* sem a regra nova, situação escolhida à mão ou indicação apagada: o NEX dono acerta ao abrir */ }
      }
    } finally { ocupado = false; }
  }
  setInterval(() => { passar().catch(() => { }); }, 4000);
  window.crmIndicacaoEquipe = { passar, DO_LEAD };
})();
