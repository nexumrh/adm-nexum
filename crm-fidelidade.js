/* =====================================================================
   CRM > Plano Fidelidade: manda ao cliente o link da fidelidade do sistema dele.
   Cada sistema tem a sua fidelidade, configurada no Nexum Pay:
   - NEXUM RH: preços por plano (Painel do Dono > Plano Fidelidade).
   - NexumCell e DATACON: percentual de desconto (Portal do Dono do Nexum Pay > Plano Fidelidade).
   O cliente abre o link, entra no NEXUM PAY com a matrícula, escolhe e assina; o desconto
   vale nas faturas e o contrato vai em PDF por e-mail (servidor do Nexum Pay).
   Botão no perfil do atendimento (CRM). Envia na conversa (WhatsApp ou chat do sistema),
   abre o e-mail pronto ou copia a mensagem.
   ===================================================================== */
(function () {
  if (typeof desenharPerfil !== 'function') return;
  const SIS = { rh: ['NEXUM RH', 'NEXUM_RH'], nexumcell: ['NexumCell', 'NEXUMCELL'], datacon: ['DATACON', 'DATACON'] };
  const PLANOS_RH = { essencial: 'Ponto Essencial', profissional: 'Profissional', empresa: 'Empresarial' };
  const PADRAO = { NEXUM_RH: { tipo: 'planos', meses: 12, planos: [{ k: 'essencial', nome: 'Ponto Essencial', cheio: 189, fiel: 149 }, { k: 'profissional', nome: 'Profissional', cheio: 349, fiel: 299 }, { k: 'empresa', nome: 'Empresarial', cheio: 589, fiel: 539 }] }, NEXUMCELL: { tipo: 'percentual', meses: 12, descontoPct: 10 }, DATACON: { tipo: 'percentual', meses: 12, descontoPct: 10 } };
  const PAY = 'https://pay.nexumdp.com.br/';
  const ICF = '<circle cx="12" cy="9" r="6"/><path d="m8.5 14-1.5 7 5-2.6 5 2.6-1.5-7"/>', ICM = '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>', ICC = '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1"/>';
  const Ic = p => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
  const brl = v => (Number(v) || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  const pct = v => String(v).replace('.', ',');
  const cache = {};
  let payApi = '';
  async function precos(origem) {
    if (cache[origem] && Date.now() - cache[origem].em < 300000) return cache[origem].d;
    let d = null;
    try {
      if (!payApi) { const j = await (await fetch(PAY + 'api.json', { cache: 'no-store' })).json(); payApi = String(j.api || '').replace(/\/+$/, ''); }
      if (payApi) { const r = await fetch(payApi + '/api/fidelidadePrecos', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ origem }) }); if (r.ok) d = await r.json(); }
    } catch (e) { d = null; }
    if (!d || (d.disponivel === false && !d.planos)) d = d && d.disponivel === false ? { desligado: true } : { ...PADRAO[origem], padrao: true };
    cache[origem] = { em: Date.now(), d }; return d;
  }
  function sistemaDe(i) {
    const t = typeof tenantDe === 'function' ? tenantDe(i) : null;
    const s = String((i.raw && (i.raw.sistema || i.raw.origem || i.raw.produto)) || i.sistema || '').toLowerCase();
    if (/cell/.test(s)) return 'nexumcell';
    if (/datacon/.test(s)) return 'datacon';
    return t ? 'rh' : 'rh';
  }
  function primeiroNome(n) { return String(n || '').trim().split(/\s+/)[0] || ''; }
  function montar(i, sis, plano, d) {
    const [nome, origem] = SIS[sis], ola = primeiroNome(i.raw && (i.raw.responsavel || i.raw.contato) || i.nome);
    const linhas = [`Olá${ola ? ', ' + ola : ''}! Temos o Plano Fidelidade do ${nome}:`];
    let link = PAY + '?fidelidade=1';
    if (d.tipo === 'planos' || origem === 'NEXUM_RH') {
      const ps = (d.planos || []).filter(p => !plano || p.k === plano);
      ps.forEach(p => linhas.push(`- ${p.nome}: de ${brl(p.cheio)} por ${brl(p.fiel)} por mês`));
      linhas.push(`O desconto vale por ${d.meses || 12} meses, com permanência nesse período.`);
      if (plano) link += '&plano=' + plano;
    } else {
      linhas.push(`- ${pct(d.descontoPct)}% de desconto na mensalidade por ${d.meses || 12} meses, com permanência nesse período.`);
    }
    linhas.push('', `Para escolher e assinar, entre no NEXUM PAY com a sua matrícula: ${link}`, 'O desconto já vale nas próximas faturas e o contrato chega em PDF no seu e-mail.');
    if (origem === 'NEXUM_RH') linhas.push(`Preços e regras: https://rh.nexumdp.com.br/fidelidade.html`);
    return { texto: linhas.join('\n'), link, assunto: `Plano Fidelidade do ${nome}` };
  }
  async function abrirFidelidade(i) {
    const t = typeof tenantDe === 'function' ? tenantDe(i) : null, sis0 = sistemaDe(i), mail0 = i.email || (i.raw && i.raw.email) || (t && t.email) || '';
    const podeConversa = i.canal === 'wa' || i.canal === 'sistema';
    modal('Mandar o Plano Fidelidade', `<p class="hint" style="margin-top:0">Cada sistema tem a sua fidelidade. O cliente entra no NEXUM PAY com a matrícula, escolhe, assina e o contrato vai em PDF para o e-mail dele.</p>
      <div class="fld"><label for="fi-s">Sistema</label><select class="inp" id="fi-s">${opts(Object.entries(SIS).map(([k, v]) => [k, v[0]]), sis0)}</select></div>
      <div class="fld" id="fi-pw"><label for="fi-p">Plano do NEXUM RH</label><select class="inp" id="fi-p">${opts([['', 'Mostrar os três planos'], ...Object.entries(PLANOS_RH)], t && PLANOS_RH[t.plano] ? t.plano : '')}</select></div>
      <div class="fld"><label for="fi-t">Mensagem</label><textarea class="inp" id="fi-t" rows="9"></textarea></div>
      <p class="hint" id="fi-av" style="margin:0"></p>
      <div class="fld" style="margin-top:10px"><label for="fi-e">E-mail do cliente</label><input class="inp" id="fi-e" type="email" maxlength="120" value="${esc(mail0)}"></div>`,
      { foot: `<button class="btn sec" id="fi-cp">${Ic(ICC)}Copiar</button><button class="btn sec" id="fi-ml">${Ic(ICM)}Abrir e-mail</button>${podeConversa ? `<button class="btn" id="fi-en">${I('enviar')}Enviar nesta conversa</button>` : ''}`, onMount: m => {
        let atual = null;
        const ref = async () => {
          const sis = $('#fi-s', m).value, plano = $('#fi-p', m).value; $('#fi-pw', m).style.display = sis === 'rh' ? '' : 'none';
          $('#fi-av', m).textContent = 'Buscando os preços no NEXUM PAY...';
          const d = await precos(SIS[sis][1]);
          if (d.desligado) { atual = null; $('#fi-t', m).value = ''; $('#fi-av', m).textContent = `A fidelidade do ${SIS[sis][0]} está desligada no NEXUM PAY. Ligue no Portal do Dono do Nexum Pay, em Plano Fidelidade.`; return; }
          atual = montar(i, sis, sis === 'rh' ? plano : '', d); $('#fi-t', m).value = atual.texto;
          $('#fi-av', m).textContent = d.padrao ? 'O NEXUM PAY não respondeu: a mensagem usa os preços padrão. Confira antes de mandar.' : 'Preços conferidos agora no NEXUM PAY.';
        };
        $('#fi-s', m).onchange = ref; $('#fi-p', m).onchange = ref; ref();
        const txt = () => $('#fi-t', m).value.trim();
        $('#fi-cp', m).onclick = () => { const v = txt(); if (!v) return; (navigator.clipboard ? navigator.clipboard.writeText(v) : Promise.reject()).then(() => toast('Mensagem copiada.')).catch(() => prompt('Copie a mensagem:', v)); };
        $('#fi-ml', m).onclick = () => { const v = txt(), e = $('#fi-e', m).value.trim(); if (!v) return; if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e)) return toast('Escreva o e-mail do cliente.', true); location.href = `mailto:${encodeURIComponent(e)}?subject=${encodeURIComponent(atual ? atual.assunto : 'Plano Fidelidade')}&body=${encodeURIComponent(v)}`; };
        const en = $('#fi-en', m); if (en) en.onclick = async () => {
          const v = txt(); if (!v) return; en.disabled = true;
          try { if (i.canal === 'sistema') await enviarSup(i, v); else await enviarWA(i, v); fechar(); toast('Plano Fidelidade enviado na conversa.'); }
          catch (e) { toast(e.message || String(e), true); en.disabled = false; }
        };
      } });
  }
  const _p = desenharPerfil;
  desenharPerfil = function () {
    const r = _p.apply(this, arguments), el = $('#pf'), i = typeof atual === 'function' ? atual() : null;
    if (el && i && !$('#pf-fid', el)) {
      const d = document.createElement('div'); d.className = 'pf-sec';
      d.innerHTML = `<h4>Plano Fidelidade</h4><p class="hint" style="margin:0 0 8px">Desconto em troca de permanência, de cada sistema. O link leva ao NEXUM PAY.</p><button class="btn sec sm" id="pf-fid" style="width:100%">${Ic(ICF)}Mandar o Plano Fidelidade</button>`;
      const emp = $$('.pf-sec', el).find(x => /^Empresa/.test(($('h4', x) || {}).textContent || ''));
      if (emp) emp.after(d); else el.appendChild(d);
      $('#pf-fid', d).onclick = () => abrirFidelidade(i);
    }
    return r;
  };
  window.crmFidelidade = abrirFidelidade;
})();
