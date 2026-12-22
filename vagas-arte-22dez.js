/* =====================================================================
   Arte das vagas (22/12/2026)
   Uma ilustração por área (vendas, caixa, atendimento, estoque, tecnologia, assistência técnica,
   marketing, gestão, pessoas e RH, administrativo e uma geral), desenhada uma vez por IA e guardada
   aqui mesmo, em SVG: grátis, sem chave e sem serviço de fora. A área vem do campo da vaga e, se não
   houver, das palavras do cargo. Se a vaga tem foto própria, a foto continua valendo.
   Entra sozinha nos cartões de vaga do NEXUM Vagas, da página de vagas da empresa e da página da vaga.
   Para voltar como era: apague a linha <script src="vagas-arte-22dez.js..."> do arquivo.
   ===================================================================== */
(function () {
  'use strict';
  if (window.VAGA_ARTE) return;
  const sa = s => ' ' + String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ') + ' ';
  /* [chave, nome, cor 1, cor 2, destaque, palavras] na ordem de prioridade */
  const TEMAS = [
    ['tecnico', 'Assistência técnica', '#0F9F8F', '#08403B', '#7CF2DF', ['tecnico de celular', 'assistencia', 'manutenc', 'reparo', 'conserto', 'bancada', 'tecnico em']],
    ['tecnologia', 'Tecnologia', '#1C8FE0', '#0A2E57', '#9BE7FF', [' ti ', 'desenvolv', 'program', 'tecnolog', ' dados ', 'software', ' dev ', 'sistemas', 'front', 'back end', 'suporte tecnico', 'infra']],
    ['gestao', 'Gestão', '#1B3B8F', '#0A1433', '#FFCF4A', ['gerent', 'gestor', 'gestao', 'coorden', 'supervis', ' lider', 'diretor', 'encarregad', 'chefe']],
    ['rh', 'Pessoas e RH', '#3D6BF2', '#1B1F66', '#C7D7FF', [' rh ', 'recrut', 'selecao', 'recursos humanos', 'departamento pessoal', ' dp ', 'pessoas']],
    ['marketing', 'Marketing', '#D9387E', '#6E1240', '#FFC2DD', ['market', 'social media', 'midia', 'design', 'conteudo', 'trafego', 'publicidade', 'criativ', 'video']],
    ['caixa', 'Caixa e financeiro', '#12936A', '#05402D', '#FFE38A', ['caixa', 'financ', 'cobranc', 'contab', 'fatura', 'tesour', 'crediario', 'credito', 'fiscal', 'pagament']],
    ['estoque', 'Estoque e logística', '#E2702A', '#6B2A0B', '#FFD2A8', ['estoq', 'logist', 'almox', 'entreg', 'motoboy', 'motorista', 'deposit', 'expedic', 'repositor', 'conferent', 'carga']],
    ['atendimento', 'Atendimento', '#7A45E6', '#2E0F7A', '#FFB8E2', ['atend', 'suporte', 'recepc', ' sac ', 'call center', 'relacionamento', 'customer', 'telemarketing', 'pos venda']],
    ['vendas', 'Vendas', '#2264F0', '#0A2A86', '#FFC94A', ['vend', 'comercial', 'consultor', 'promot', 'representante', ' sdr ', 'closer', 'balconist', 'loja']],
    ['administrativo', 'Administrativo', '#53627D', '#1B2436', '#D6DEEC', ['admin', 'auxiliar', 'assistente', 'escritorio', 'secretar', 'analista', 'juridic', 'compras']],
    ['geral', 'Oportunidade', '#2457E6', '#081A4D', '#FFD45C', []]
  ];
  const POR = Object.fromEntries(TEMAS.map(t => [t[0], t]));
  function tema(area, titulo) {
    const a = sa(area), t = sa(titulo);
    for (const x of TEMAS) if (x[5].some(p => a.includes(p))) return x[0];
    for (const x of TEMAS) if (x[5].some(p => t.includes(p))) return x[0];
    return 'geral';
  }
  const W = '#FFFFFF';
  /* cenas: desenhadas em volta do centro (200, 78), numa área de 400 x 150 */
  const CENA = {
    vendas: (d) => `<g transform="translate(150 22)">
      <rect x="18" y="0" width="64" height="112" rx="12" fill="#0B1A47" opacity=".35" transform="translate(6 6)"/>
      <rect x="18" y="0" width="64" height="112" rx="12" fill="${W}"/><rect x="24" y="10" width="52" height="86" rx="5" fill="${d}"/>
      <rect x="40" y="102" width="20" height="4" rx="2" fill="#C9D3EA"/>
      <circle cx="50" cy="40" r="15" fill="${W}" opacity=".9"/><path d="M43 40l5 5 9-10" stroke="#1E7B4F" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      <rect x="32" y="64" width="36" height="6" rx="3" fill="${W}" opacity=".85"/><rect x="36" y="76" width="28" height="5" rx="2.5" fill="${W}" opacity=".55"/>
      <g transform="translate(86 46) rotate(12)"><path d="M0 8 8 0h34a6 6 0 0 1 6 6v24a6 6 0 0 1-6 6H8L0 28z" fill="${d}"/><circle cx="10" cy="18" r="3.5" fill="${W}"/><rect x="18" y="12" width="22" height="5" rx="2.5" fill="#0B1A47" opacity=".7"/><rect x="18" y="21" width="15" height="4" rx="2" fill="#0B1A47" opacity=".45"/></g>
      <g transform="translate(-34 50)"><path d="M6 14h40l-4 44H10z" fill="${W}"/><path d="M16 22v-8a10 10 0 0 1 20 0v8" stroke="${W}" stroke-width="4" fill="none"/><rect x="12" y="30" width="28" height="6" rx="3" fill="${d}"/></g></g>`,
    caixa: (d) => `<g transform="translate(118 26)">
      <rect x="30" y="44" width="124" height="62" rx="10" fill="#03271B" opacity=".35" transform="translate(6 6)"/>
      <rect x="30" y="44" width="124" height="62" rx="10" fill="${W}"/><rect x="30" y="88" width="124" height="18" rx="0" fill="#E6EEF0"/><rect x="30" y="96" width="124" height="10" rx="5" fill="#E6EEF0"/>
      <rect x="44" y="54" width="52" height="22" rx="4" fill="#0E3A2C"/><text x="70" y="70" font-family="Arial,Helvetica,sans-serif" font-size="13" font-weight="700" fill="${d}" text-anchor="middle">R$ 0,00</text>
      ${[0, 1, 2].map(r => [0, 1, 2].map(c => `<rect x="${106 + c * 15}" y="${52 + r * 11}" width="11" height="7" rx="2" fill="#B8CBC4"/>`).join('')).join('')}
      <rect x="56" y="20" width="58" height="26" rx="4" fill="${W}" opacity=".92"/><rect x="64" y="28" width="40" height="4" rx="2" fill="#9DB5AD"/><rect x="64" y="36" width="28" height="4" rx="2" fill="#9DB5AD"/>
      <g transform="translate(166 30) rotate(-10)"><rect width="58" height="38" rx="6" fill="${d}"/><rect y="9" width="58" height="7" fill="#0E3A2C" opacity=".75"/><rect x="8" y="24" width="14" height="8" rx="2" fill="#0E3A2C" opacity=".4"/></g>
      <g fill="${d}"><circle cx="-6" cy="98" r="13"/><circle cx="8" cy="88" r="13" opacity=".85"/></g><g fill="#0E3A2C" opacity=".35"><circle cx="-6" cy="98" r="7"/><circle cx="8" cy="88" r="7"/></g></g>`,
    atendimento: (d) => `<g transform="translate(130 18)">
      <circle cx="70" cy="62" r="46" fill="${W}" opacity=".14"/>
      <path d="M34 66v-8a36 36 0 0 1 72 0v8" stroke="${W}" stroke-width="9" fill="none" stroke-linecap="round"/>
      <rect x="22" y="58" width="22" height="34" rx="9" fill="${W}"/><rect x="96" y="58" width="22" height="34" rx="9" fill="${W}"/>
      <path d="M108 92c0 14-12 20-30 20" stroke="${W}" stroke-width="5" fill="none" stroke-linecap="round"/><rect x="66" y="106" width="18" height="11" rx="5" fill="${d}"/>
      <g transform="translate(128 6)"><path d="M0 10a10 10 0 0 1 10-10h50a10 10 0 0 1 10 10v22a10 10 0 0 1-10 10H22l-12 10v-10A10 10 0 0 1 0 32z" fill="${d}"/><circle cx="20" cy="21" r="4" fill="#2E0F7A"/><circle cx="35" cy="21" r="4" fill="#2E0F7A"/><circle cx="50" cy="21" r="4" fill="#2E0F7A"/></g>
      <g transform="translate(-58 34)"><path d="M70 8a8 8 0 0 0-8-8H8a8 8 0 0 0-8 8v18a8 8 0 0 0 8 8h40l12 9v-9h2a8 8 0 0 0 8-8z" fill="${W}" opacity=".9"/><rect x="10" y="10" width="40" height="5" rx="2.5" fill="#7A45E6"/><rect x="10" y="20" width="26" height="5" rx="2.5" fill="#B9A3F0"/></g></g>`,
    estoque: (d) => `<g transform="translate(116 20)">
      ${[[40, 62, 58, 50], [100, 62, 58, 50], [70, 14, 58, 48]].map(([x, y, w, h], i) => `<rect x="${x + 5}" y="${y + 5}" width="${w}" height="${h}" rx="4" fill="#3A1405" opacity=".3"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="${i === 2 ? d : W}"/><rect x="${x + w / 2 - 7}" y="${y}" width="14" height="${h * 0.42}" fill="${i === 2 ? '#E2702A' : d}" opacity=".9"/><rect x="${x + 8}" y="${y + h - 14}" width="18" height="6" rx="2" fill="#6B2A0B" opacity=".35"/>`).join('')}
      <g transform="translate(166 30)"><path d="M6 0v80h40" stroke="${W}" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/><circle cx="14" cy="88" r="9" fill="${W}"/><circle cx="14" cy="88" r="3.5" fill="#E2702A"/><rect x="14" y="44" width="26" height="30" rx="3" fill="${d}"/></g>
      <path d="M0 116h220" stroke="${W}" stroke-width="3" opacity=".35" stroke-linecap="round"/></g>`,
    tecnologia: (d) => `<g transform="translate(112 22)">
      <rect x="40" y="8" width="132" height="84" rx="8" fill="#04172E" opacity=".35" transform="translate(6 6)"/>
      <rect x="40" y="8" width="132" height="84" rx="8" fill="${W}"/><rect x="48" y="16" width="116" height="68" rx="4" fill="#0B2545"/>
      <path d="M30 96h152l-10 12H40z" fill="${W}"/><rect x="92" y="98" width="28" height="4" rx="2" fill="#B5C6DA"/>
      <path d="M66 38l-10 10 10 10M146 38l10 10-10 10" stroke="${d}" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      <rect x="78" y="30" width="44" height="5" rx="2.5" fill="${d}"/><rect x="78" y="42" width="30" height="5" rx="2.5" fill="#5FB3F0"/><rect x="88" y="54" width="38" height="5" rx="2.5" fill="${d}" opacity=".7"/><rect x="78" y="66" width="24" height="5" rx="2.5" fill="#5FB3F0" opacity=".8"/>
      <g transform="translate(14 22)" fill="${d}"><circle cx="16" cy="16" r="10"/><g stroke="${d}" stroke-width="6" stroke-linecap="round">${[0, 45, 90, 135].map(a => `<path d="M16 2v28" transform="rotate(${a} 16 16)"/>`).join('')}</g><circle cx="16" cy="16" r="4.5" fill="#0A2E57"/></g></g>`,
    tecnico: (d) => `<g transform="translate(158 18)">
      <rect x="22" y="2" width="60" height="110" rx="12" fill="#032A26" opacity=".35" transform="translate(6 6)"/>
      <rect x="22" y="2" width="60" height="110" rx="12" fill="${W}"/><rect x="28" y="12" width="48" height="84" rx="5" fill="#0B3E39"/>
      <path d="M36 30l14 14-8 8 18 18M58 26l-6 16 12 12 16-6" stroke="${d}" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".85"/>
      <g transform="translate(76 18) rotate(35)"><rect x="-6" y="0" width="12" height="44" rx="6" fill="${d}"/><rect x="-2.5" y="44" width="5" height="40" rx="2" fill="${W}"/></g>
      <g transform="translate(-30 50) rotate(-30)"><path d="M14 0a14 14 0 0 0-6 26l-2 52a8 8 0 0 0 16 0l-2-52A14 14 0 0 0 26 4l-8 10-8-4z" fill="${W}"/></g>
      <circle cx="132" cy="96" r="12" fill="${d}"/><path d="M126 96l4 4 8-8" stroke="#08403B" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>`,
    marketing: (d) => `<g transform="translate(108 20)">
      <g transform="translate(20 22) rotate(-14 50 40)"><path d="M10 34h22l58-30v80L32 56H10a8 8 0 0 1-8-8V42a8 8 0 0 1 8-8z" fill="${W}"/><rect x="88" y="2" width="12" height="86" rx="6" fill="${d}"/><path d="M18 56l8 30h14l-6-30z" fill="${W}" opacity=".85"/></g>
      <g stroke="${d}" stroke-width="5" stroke-linecap="round"><path d="M132 26l14-10M136 50h18M132 74l14 10"/></g>
      <g transform="translate(164 30)"><rect width="56" height="72" rx="8" fill="${W}" opacity=".95"/><rect x="10" y="44" width="8" height="18" rx="2" fill="#D9387E"/><rect x="24" y="32" width="8" height="30" rx="2" fill="#D9387E" opacity=".75"/><rect x="38" y="18" width="8" height="44" rx="2" fill="${d}"/><path d="M8 26l14-8 10 6 16-14" stroke="#6E1240" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g></g>`,
    gestao: (d) => `<g transform="translate(116 18)">
      <rect x="20" y="16" width="150" height="100" rx="10" fill="${W}" opacity=".1"/>
      ${[[38, 82, 30], [74, 62, 50], [110, 42, 70], [146, 22, 90]].map(([x, y, h], i) => `<rect x="${x}" y="${y + 6}" width="24" height="${h}" rx="5" fill="${i === 3 ? d : W}" opacity="${i === 3 ? 1 : .55 + i * .15}"/>`).join('')}
      <path d="M30 92 72 64l34 12 52-50" stroke="${d}" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M144 22h16v16" stroke="${d}" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      <g transform="translate(-26 26)"><circle cx="24" cy="24" r="24" fill="${W}"/><circle cx="24" cy="24" r="16" fill="#1B3B8F"/><circle cx="24" cy="24" r="8" fill="${W}"/><circle cx="24" cy="24" r="3" fill="${d}"/></g></g>`,
    rh: (d) => `<g transform="translate(118 26)">
      ${[[40, 1, '#C7D7FF'], [124, 1, '#C7D7FF'], [82, 1.25, W]].map(([x, k, c]) => `<g transform="translate(${x} ${k > 1 ? 6 : 22}) scale(${k})"><circle cx="0" cy="18" r="16" fill="${c}"/><path d="M-30 86a30 30 0 0 1 60 0z" fill="${c}"/></g>`).join('')}
      <g transform="translate(150 0)"><circle cx="20" cy="20" r="18" fill="${d}"/><path d="M12 20l6 6 11-12" stroke="#1B1F66" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>
      <path d="M0 112h176" stroke="${W}" stroke-width="3" opacity=".3" stroke-linecap="round"/></g>`,
    administrativo: (d) => `<g transform="translate(130 14)">
      <rect x="30" y="10" width="92" height="114" rx="10" fill="#0C1220" opacity=".35" transform="translate(6 6)"/>
      <rect x="30" y="10" width="92" height="114" rx="10" fill="${W}"/><rect x="56" y="2" width="40" height="18" rx="6" fill="${d}"/>
      ${[0, 1, 2, 3].map(i => `<rect x="44" y="${36 + i * 20}" width="12" height="12" rx="3" fill="${i < 3 ? '#2E7D5B' : '#D6DEEC'}"/>${i < 3 ? `<path d="M47 ${42 + i * 20}l2.5 2.5 4-5" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/>` : ''}<rect x="62" y="${39 + i * 20}" width="${46 - (i % 2) * 14}" height="6" rx="3" fill="#B7C2D6"/>`).join('')}
      <g transform="translate(128 40) rotate(30)"><rect width="12" height="74" rx="3" fill="${d}"/><path d="M0 74h12l-6 14z" fill="${W}"/><rect width="12" height="10" rx="3" fill="#1B2436" opacity=".5"/></g></g>`,
    geral: (d) => `<g transform="translate(128 24)">
      <rect x="22" y="30" width="120" height="80" rx="12" fill="#030C26" opacity=".35" transform="translate(6 6)"/>
      <path d="M62 30v-8a10 10 0 0 1 10-10h20a10 10 0 0 1 10 10v8" stroke="${W}" stroke-width="7" fill="none"/>
      <rect x="22" y="30" width="120" height="80" rx="12" fill="${W}"/><rect x="22" y="62" width="120" height="8" fill="#DCE4F7"/><rect x="72" y="56" width="20" height="20" rx="5" fill="${d}"/>
      <g transform="translate(150 0)"><path d="M18 0l5.3 11.6 12.7 1.4-9.5 8.6 2.7 12.4L18 27.6 6.8 34l2.7-12.4L0 13l12.7-1.4z" fill="${d}"/></g>
      <g transform="translate(-22 70)" fill="${W}" opacity=".85"><path d="M8 0l2.3 5.4L16 6l-4.3 3.9L13 16 8 12.9 3 16l1.3-6.1L0 6l5.7-.6z"/></g></g>`
  };
  let seq = 0;
  /* devolve o SVG (texto) da arte. op: { tema, area, titulo, rotulo (true mostra o nome da área), cor } */
  function svg(op) {
    op = op || {}; const k = POR[op.tema] ? op.tema : tema(op.area, op.titulo), t = POR[k], id = 'va' + (++seq) + Math.random().toString(36).slice(2, 6);
    const c1 = /^#[0-9a-f]{6}$/i.test(op.cor || '') ? op.cor : t[2], c2 = t[3], d = t[4];
    const rot = op.rotulo === false ? '' : `<g transform="translate(14 14)"><rect width="${Math.round(t[1].length * 7.1 + 32)}" height="22" rx="11" fill="#000" opacity=".28"/><circle cx="12" cy="11" r="4" fill="${d}"/><text x="22" y="15.5" font-family="Inter,Segoe UI,Arial,sans-serif" font-size="12.5" font-weight="700" fill="#fff">${t[1]}</text></g>`;
    return `<svg viewBox="0 0 400 150" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Ilustração da área ${t[1]}"><defs><linearGradient id="${id}g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient><radialGradient id="${id}r" cx=".8" cy=".1" r=".9"><stop offset="0" stop-color="#fff" stop-opacity=".28"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>
      <rect width="400" height="150" fill="url(#${id}g)"/><rect width="400" height="150" fill="url(#${id}r)"/>
      <circle cx="40" cy="10" r="70" fill="#fff" opacity=".06"/><circle cx="380" cy="150" r="90" fill="#000" opacity=".12"/><circle cx="330" cy="30" r="6" fill="${d}" opacity=".7"/><circle cx="64" cy="62" r="4" fill="#fff" opacity=".5"/><circle cx="352" cy="96" r="3.5" fill="#fff" opacity=".45"/>
      <g fill="#fff" opacity=".07">${[0, 1, 2, 3, 4].map(i => [0, 1, 2].map(j => `<circle cx="${300 + i * 14}" cy="${58 + j * 14}" r="2"/>`).join('')).join('')}</g>
      ${CENA[k](d)}${rot}</svg>`;
  }
  const url = op => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg(op));
  /* desenha a arte num canvas (para baixar cartaz em PNG) */
  function imagem(op) { return new Promise((ok, err) => { const i = new Image(); i.onload = () => ok(i); i.onerror = err; i.src = url(op); }); }
  window.VAGA_ARTE = { TEMAS: TEMAS.map(t => ({ chave: t[0], nome: t[1], cor: t[2] })), tema, svg, url, imagem, nome: k => (POR[k] || POR.geral)[1] };

  /* ---------- estilo dos cartões ---------- */
  const css = `.va22-b{position:relative;display:block;margin:-16px -16px 10px;height:118px;overflow:hidden;border-radius:16px 16px 0 0;background:#0A1A4A}
.va22-b svg{display:block;width:100%;height:100%}
.va22-b.det{margin:0;height:190px;border-radius:inherit;border-bottom-left-radius:0;border-bottom-right-radius:0}
article.card.vg>.va22-b{margin:0;height:128px;border-radius:inherit;border-bottom-left-radius:0;border-bottom-right-radius:0}
article.vg.va22-on{overflow:hidden}article.vg.va22-on>.va22-b{margin:-1px -1px 12px;width:auto}
@media (max-width:520px){.va22-b{height:104px}.va22-b.det{height:150px}}`;
  function estilo() { if (document.getElementById('va22-css')) return; const s = document.createElement('style'); s.id = 'va22-css'; s.textContent = css; document.head.appendChild(s); }

  /* ---------- onde entra ---------- */
  /* variáveis das páginas (const do script da página, visíveis por nome) */
  const g = n => { try { if (n === 'NV65') return typeof NV65 !== 'undefined' ? NV65 : undefined; if (n === 'S') return typeof S !== 'undefined' ? S : undefined; if (n === 'P') return typeof P !== 'undefined' ? P : undefined; } catch (e) { } return undefined; };
  function dadosNV(a) { try { const u = new URL(a.getAttribute('href'), location.href), e = u.searchParams.get('e'), v = u.searchParams.get('v'), N = g('NV65'); return ((N && N.vagas) || []).find(x => x.eid === e && x.vid === v) || null; } catch (e) { return null; } }
  function vagaPorId(id) { const S = g('S'), P = g('P'); const l = (S && S.vagas) || (P && P.vagas) || (S && S.d && S.d.vagas) || []; return Array.isArray(l) ? l.find(x => x.id === id) || null : null; }
  function banner(cls, v, fallbackTitulo) { const b = document.createElement('div'); b.className = 'va22-b' + (cls ? ' ' + cls : ''); b.setAttribute('aria-hidden', 'true'); b.innerHTML = svg({ area: v && (v.area || v.depto), titulo: (v && v.titulo) || fallbackTitulo }); return b; }
  function passar() {
    try {
      /* NEXUM Vagas (vagas de todas as empresas) */
      document.querySelectorAll('a.nv2-c:not([data-va22])').forEach(a => { a.dataset.va22 = 1; const v = dadosNV(a), h = a.querySelector('h3'); a.insertBefore(banner('', v, h && h.textContent), a.firstChild); });
      /* página de vagas da empresa no Recrutamento */
      document.querySelectorAll('article.vg[data-vg]:not([data-va22])').forEach(a => { a.dataset.va22 = 1; if (a.classList.contains('com-foto') || a.querySelector('img')) return; const v = vagaPorId(a.dataset.vg), h = a.querySelector('h3,h2'); a.classList.add('va22-on'); a.insertBefore(banner('', v, h && h.textContent), a.firstChild); });
      /* página de vagas da empresa no NEXUM RH (rh.nexumdp.com.br/vagas.html) */
      document.querySelectorAll('article.card.vg:not([data-va22])').forEach(a => { a.dataset.va22 = 1; if (a.querySelector('img.ft')) return; const l = a.querySelector('[data-abre]'), v = l ? vagaPorId(l.dataset.abre) : null, h = a.querySelector('h3'); a.insertBefore(banner('', v, h && h.textContent), a.firstChild); });
      /* página da vaga (NEXUM RH) */
      document.querySelectorAll('.det>article.card:not([data-va22])').forEach(a => { a.dataset.va22 = 1; if (a.querySelector('img.ft')) return; const id = new URLSearchParams(location.search).get('vaga'), v = id ? vagaPorId(id) : null, h = document.querySelector('#hero h1'); a.style.overflow = 'hidden'; a.insertBefore(banner('det', v, h && h.textContent), a.firstChild); });
      /* página da vaga (Recrutamento) */
      document.querySelectorAll('header.vaga-h:not([data-va22])').forEach(h => { h.dataset.va22 = 1; const box = h.parentElement; if (!box || box.querySelector('.vaga-foto')) return; const v = vagaPorId(new URLSearchParams(location.search).get('v') || ''), t = h.querySelector('h1,h2'); const b = banner('det', v, t && t.textContent); b.style.borderRadius = '16px'; b.style.marginBottom = '14px'; box.insertBefore(b, h); });
    } catch (e) { }
  }
  if (window.VAGA_ARTE_SO_API) return;
  estilo(); passar();
  new MutationObserver(() => { clearTimeout(passar.t); passar.t = setTimeout(passar, 30); }).observe(document.documentElement, { childList: true, subtree: true });
})();
