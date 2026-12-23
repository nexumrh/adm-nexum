/* =====================================================================
   NEX dono (23/12): vídeos dos sistemas no Treinamento
   Botão "Adicionar os vídeos dos sistemas" no Treinamento (na tela da trilha e no editor). Abre a lista dos
   treinamentos que já existem e cria um módulo por sistema, com o link e um texto curto, no fim da trilha.
   Não apaga nem muda os módulos que já estão lá, e não repete um sistema que já tem o link na trilha.
   Os módulos só valem depois de "Salvar a trilha".
   Para voltar como era: tirar a linha <script src="nex-dono-videos-23dez.js"> do nex-dono.html.
   ===================================================================== */
(function () {
  'use strict';
  if (typeof VIEWS === 'undefined' || !VIEWS.treino || !window.NEXD_EQUIPE) return;
  const AULA = 'https://rh.nexumdp.com.br/aula.html?m=';
  // treinamentos que já existem (as trilhas em vídeo do NEXUM RH abrem direto, sem código; o progresso fica no aparelho)
  const SIS = [
    { id: 'rh', on: true, titulo: 'Vídeos: NEXUM RH', video: AULA + 'rh', texto: 'Aulas em vídeo do NEXUM RH, com narração e legenda: funcionários, ponto, banco de horas, férias, folha, documentos, admissão e demissão. Assista em ordem: a próxima aula libera quando a atual termina.' },
    { id: 'portal', on: true, titulo: 'Vídeos: Portal do Colaborador', video: AULA + 'portal', texto: 'Como o funcionário do cliente usa o Portal do Colaborador no celular: bater o ponto, ver holerites, férias, documentos e falar com o RH. Ajuda a atender quem liga com dúvida.' },
    { id: 'rs', on: true, titulo: 'Vídeos: Recrutamento e Seleção', video: AULA + 'rs', texto: 'Como usar o NEXUM Recrutamento e Seleção: vagas, candidatos, entrevistas, a assistente OLY e o banco de talentos.' },
    { id: 'crm', on: true, titulo: 'Vídeos: CRM da NEXUM', video: AULA + 'crm', texto: 'Como atender no CRM: conversas do WhatsApp, propostas, funil de vendas e comissões.' },
    { id: 'metas', on: true, titulo: 'Vídeos: Minhas metas e bônus no NEX', video: AULA + 'metas', texto: 'Como acompanhar no NEX as suas metas, as comissões, o bônus e o ranking.' },
    { id: 'vagas', on: true, titulo: 'Vídeos: NEXUM Vagas (candidatos)', video: AULA + 'vagas', texto: 'Como o candidato encontra uma vaga no NEXUM Vagas, monta o currículo, se candidata e acompanha cada etapa.' },
    { id: 'pay', on: true, titulo: 'Vídeos: NEXUM PAY', video: AULA + 'pay', texto: 'Como o cliente paga a mensalidade, vê as faturas e fala com o suporte no NEXUM PAY.' },
    { id: 'datacon', on: true, titulo: 'Treinamento do DATACON', video: 'https://nexumrh.github.io/TREINAMENTO-DATACON/', texto: 'Cursos do DATACON (SOLUTION, equipe técnica e Admin Master), com as telas do sistema, voz e prova. Para entrar, use o código e a senha que a proprietária gera no Admin Master do DATACON, em Treinamentos.' },
    { id: 'nex', on: false, titulo: 'Vídeos: NEX para a proprietária', video: AULA + 'nex', texto: 'Metas da equipe, regras de ganho, pagamentos e campanhas no NEX dono. Feito para a proprietária; só faz sentido para quem ajuda a gerir a equipe.' },
    { id: 'nexumcell', on: false, titulo: 'Guias da NexumCell', video: 'https://nexumrh.github.io/guia/', texto: 'Central de guias da NexumCell: Guia do Vendedor, Guia do Gerente, perguntas frequentes e códigos de erro. São guias em texto; as aulas em vídeo da NexumCell ficam dentro do próprio sistema, no menu Treinamento.' }
  ];
  const tem = (mods, s) => (mods || []).some(m => String(m.video || '').replace(/\/+$/, '') === s.video.replace(/\/+$/, ''));

  function escolher() {
    const ed = window.NEXD_EQUIPE.editor; if (!ed) return;
    const atual = ed.ler(), livres = 20 - atual.modulos.filter(m => m.titulo || m.texto || m.video).length;
    janela('Adicionar os vídeos dos sistemas', `<p style="margin:0 0 12px;font-size:14px">Cada sistema marcado vira um módulo no fim da trilha, com o link e um texto curto. Os módulos que você já tem continuam iguais. Depois, toque em <b>Salvar a trilha</b>.</p>
      <div style="display:grid;gap:8px">${SIS.map(s => { const ja = tem(atual.modulos, s); return `<label class="chk"><input type="checkbox" data-vs="${s.id}"${ja ? ' disabled' : s.on ? ' checked' : ''}><span><b>${esc(s.titulo)}</b>${ja ? ' <span class="pill ok">já está na trilha</span>' : ''}<span class="un" style="display:block">${esc(s.texto)}</span></span></label>`; }).join('')}</div>
      <p class="un" style="margin:12px 0 0">A trilha aceita até 20 módulos (cabem mais ${Math.max(0, livres)}). As aulas do NEXUM RH abrem sem código e guardam o progresso no aparelho de cada pessoa.</p>`,
      '<button class="btn sec" data-x>Voltar</button><button class="btn" data-ok>Adicionar</button>', async (m, fe) => {
        const ed2 = window.NEXD_EQUIPE.editor; if (!ed2) throw new Error('Abra a trilha em Editar a trilha e tente de novo.');
        const o = ed2.ler(), esc0 = $$('[data-vs]', m).filter(c => c.checked && !c.disabled).map(c => SIS.find(s => s.id === c.dataset.vs)).filter(s => s && !tem(o.modulos, s));
        if (!esc0.length) throw new Error('Marque pelo menos um sistema.');
        o.modulos = o.modulos.filter(x => x.titulo || x.texto || x.video);
        if (o.modulos.length + esc0.length > 20) throw new Error(`Cabem mais ${20 - o.modulos.length} módulo(s). Desmarque alguns ou tire módulos da trilha.`);
        esc0.forEach(s => o.modulos.push({ titulo: s.titulo, texto: s.texto, video: s.video }));
        fe(); ed2.por(o);
        toast(`${esc0.length} módulo(s) de vídeo adicionado(s) no fim da trilha. Toque em Salvar a trilha para valer.`);
        const ult = $$('[data-mi]').pop(); if (ult) ult.scrollIntoView({ block: 'center' });
      });
  }
  const botao = (id, cls) => `<button type="button" class="btn ${cls || 'sec'} sm" id="${id}">${ic('video', 14)}Adicionar os vídeos dos sistemas</button>`;
  // o editor se redesenha sozinho (adicionar ou tirar módulo), então o botão é recolocado sempre que some
  const garantir = () => {
    const ma = document.getElementById('teMA');
    if (ma && !document.getElementById('tvAdd')) { ma.insertAdjacentHTML('afterend', ' ' + botao('tvAdd')); document.getElementById('tvAdd').onclick = escolher; }
    const lugar = !ma && (document.getElementById('tqEd') || document.getElementById('tqMod'));
    if (lugar && !document.getElementById('tvAbre')) { lugar.insertAdjacentHTML('afterend', ' ' + botao('tvAbre')); document.getElementById('tvAbre').onclick = () => { const ab = window.NEXD_EQUIPE.abrirEditor; if (!ab) return; ab(); setTimeout(escolher, 50); }; }
  };
  const _treino = VIEWS.treino;
  VIEWS.treino = el => { _treino(el); garantir(); };
  new MutationObserver(() => { if (typeof D !== 'undefined' && D.view === 'treino') garantir(); }).observe(document.body, { childList: true, subtree: true });
})();
