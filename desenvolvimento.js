/* ══════════════════════════════════════════════════════
   DESENVOLVIMENTO — interface e ações
   · Gasto de PD e Aumento do Potencial Latente (livro, pág. 14)
   · Distribuição inicial de atributos (pág. 17)
   · Bônus de Progressão (pág. 46)
   · Traços e Refinamentos do Grimório da Ordem, da Ruína e dos Registros de
     Adrenalina (pág. 34+): a compra cria a Habilidade na aba Habilidades
   · Doutrinas de Combate (D_M_6, pág. 28–31), Familiaridade de Perfil e Proficiência/Refinamento de
     cada Forma (pág. 22): regras em doutrinas.js

   As regras vivem em regras-dev.js (funções puras). Este módulo
   desenha o cartão "Desenvolvimento" da aba Status, o assistente de
   distribuição inicial do cartão "Atributos" e aplica as compras na
   ficha. Segue o padrão de forja.js: o que depende de ui.js (toast,
   atualização das abas) chega por initDesenvolvimento().
══════════════════════════════════════════════════════ */

import { getActiveAgent, saveAgent } from './state.js';
import {
  ATTR_KEYS, ATTR_NAMES, ATTR_MAX,
  DISTRIBUICAO_INICIAL, poolRestante, checarDistribuicao, calcVidaInicial,
  PA_POR_PD, PL_MAX, TRACOS_MAX, pdMinimo,
  custoPotencialLatente, ganhosPotencialLatente,
  contarCompras, plLegado, pdGastos, pdDisponiveis, opcoesDeGasto,
  BONUS_PROGRESSAO, ACOES_MAIORES_MAX, calcProgressao,
  PD_ACUMULADO_MAX, CUSTO_TRACO, CUSTO_REF_TRACO,
} from './regras-dev.js';
import {
  TRACOS, GRIMORIOS, traco, IMITACAO_DE, IMITACAO_MAX, descricaoDaHabilidade, linhaDeCusto,
} from './grimorio.js';
import {
  DOUTRINAS, doutrina, doutrinasAdquiridas, PROFICIENCIA_FORMA, ASSINATURAS, CUSTO_FAMILIARIDADE,
  CUSTO_REF_DOUTRINA, DOUTRINA_PRIMEIRA_PD, DOUTRINA_SEGUNDA_PD, SEGUNDA_FORMA_PD, TROCA_DOUTRINA,
} from './doutrinas.js';

const PD_ACUM_MAX = PD_ACUMULADO_MAX;   // 30 PD por personagem (livro, pág. 34)

const $ = (sel, root = document) => root.querySelector(sel);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const novoId = () => `dev_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
const novoIdHabilidade = () => `agent_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;

let ctx = { toast: () => {}, onChange: null };

/* Rascunhos de tela (não vão para a ficha) */
let plRascunho    = null;   // { p1, p2 } enquanto o painel de Potencial Latente está aberto
let grimPainel    = null;   // { modo: 'inicial' | 'novo' | 'refino', aba } enquanto o painel do Grimório está aberto
let doutPainel    = null;   // { modo: 'nova' | 'refino' } enquanto o painel das Doutrinas está aberto
let famSel        = null;   // perfil escolhido na Familiaridade de Perfil Extra, aguardando confirmação
let distRascunho  = null;   // { raz, ins, pre, prs, fis } do assistente de distribuição
let distAgenteId  = null;   // rascunhos valem só para o personagem aberto
let distAberta    = true;   // <details> do assistente
let armado        = false;  // confirmação em dois cliques para substituir atributos existentes
let armadoTimer   = null;

/* ═════════ INICIALIZAÇÃO ═════════ */
export function initDesenvolvimento(opts = {}) {
  ctx = { ...ctx, ...opts };
  ['#dev-root', '#dist-root'].forEach(sel => {
    const root = $(sel);
    if (!root || root.dataset.bound) return;
    root.dataset.bound = '1';
    root.addEventListener('click', onClick);
    root.addEventListener('change', onChange);
    root.addEventListener('toggle', e => {
      if (e.target.classList?.contains('dist-details')) distAberta = e.target.open;
    }, true);
  });
}

/* ═════════ RENDER ═════════ */
export function renderDesenvolvimento(agent) {
  if (!agent) return;
  if (distAgenteId !== agent.id) {
    distAgenteId = agent.id;
    distRascunho = null;
    plRascunho   = null;
    grimPainel   = null;
    famSel       = null;
    doutPainel   = null;
    armado       = false;
    distAberta   = !agent.distribInicial;
  }
  const dev  = $('#dev-root');
  const dist = $('#dist-root');
  if (dev)  dev.innerHTML  = htmlDev(agent);
  if (dist) dist.innerHTML = htmlDist(agent);
}

/* ── Cartão "Desenvolvimento" ── */
function htmlDev(a) {
  const pa     = a.devAprendizado || 0;
  const total  = a.devDesenvolvimento || 0;
  const gastos = pdGastos(a);
  const disp   = pdDisponiveis(a);
  const pl     = a.devPotencial || 0;

  return `
    <div class="dev-counters dev-counters--4">
      <div class="dev-counter">
        <p class="dev-counter__label">Aprendizado (PA)</p>
        <p class="dev-counter__range">${PA_POR_PD} PA = 1 PD</p>
        <div class="dev-stepper">
          <button class="stepper-btn" data-act="pa" data-dir="dec" ${pa <= 0 ? 'disabled' : ''}>−</button>
          <span class="stepper-val">${pa}</span>
          <button class="stepper-btn" data-act="pa" data-dir="inc">+</button>
        </div>
        <div class="dev-bar-track"><div class="dev-bar-fill dev-bar-fill--cyan" style="width:${Math.min(100, (pa / PA_POR_PD) * 100)}%"></div></div>
      </div>

      <div class="dev-counter">
        <p class="dev-counter__label">PD acumulados</p>
        <p class="dev-counter__range">${gastos} gastos + ${disp} disponíveis</p>
        <div class="dev-stepper">
          <button class="stepper-btn" data-act="pd" data-dir="dec" ${total <= pdMinimo(a) ? 'disabled' : ''} title="${total <= pdMinimo(a) ? 'Não dá para ficar abaixo dos PD já gastos nem dos marcos das Doutrinas adquiridas' : ''}">−</button>
          <span class="stepper-val">${total}</span>
          <button class="stepper-btn" data-act="pd" data-dir="inc" ${total >= PD_ACUM_MAX ? 'disabled' : ''}>+</button>
        </div>
        <div class="dev-bar-track"><div class="dev-bar-fill dev-bar-fill--gold" style="width:${total > 0 ? (gastos / total) * 100 : 0}%"></div></div>
      </div>

      <div class="dev-counter dev-counter--destaque">
        <p class="dev-counter__label">PD disponíveis</p>
        <p class="dev-counter__range">para gastar</p>
        <span class="dev-big">${disp}</span>
      </div>

      <div class="dev-counter">
        <p class="dev-counter__label">Potencial Latente</p>
        <p class="dev-counter__range">0 – ${PL_MAX} aumentos</p>
        <span class="dev-big dev-big--magenta">${pl}</span>
        <div class="dev-bar-track"><div class="dev-bar-fill dev-bar-fill--magenta" style="width:${(pl / PL_MAX) * 100}%"></div></div>
      </div>
    </div>

    ${htmlGastos(a)}
    ${htmlHistorico(a)}
    ${htmlProgressao(a)}
  `;
}

/* ── Gastar PD (pág. 14) ── */
function htmlGastos(a) {
  const op     = opcoesDeGasto(a);
  const c      = contarCompras(a.devLog);
  const tracos = 1 + c.traco;
  const pl     = a.devPotencial || 0;
  const g      = ganhosPotencialLatente(pl + 1);

  const linha = (tipo, nome, uso, o) => `
    <div class="dev-row${o.ok ? '' : ' dev-row--off'}">
      <span class="dev-row__cost">${o.custo} PD</span>
      <span class="dev-row__name">${nome}</span>
      <span class="dev-row__use">${uso}${!o.ok && o.motivo ? ` <small>· ${esc(o.motivo)}</small>` : ''}</span>
      <button class="dev-buy" data-act="buy" data-tipo="${tipo}" ${o.ok ? '' : 'disabled'} title="${esc(o.motivo)}">Comprar</button>
    </div>`;

  const ganho = g.paridade === 'impar' ? '+2 Vida · +1 Atributo' : '+2 Vida · +3 Atributos (+2 e +1)';

  return `
    <div class="dev-sub">
      <h3 class="dev-sub__title">Gastar Pontos de Desenvolvimento</h3>
      <div class="dev-table">
        ${linhaInicial(a, op.tracoInicial)}
        ${linha('traco',    'Novo Traço',                             `${tracos} / ${TRACOS_MAX} Traços (o Traço Inicial é grátis)`, op.traco)}
        ${linha('refTraco', 'Refinamento de Traço',                   `${c.refTraco} / ${tracos} (1 por Traço)`,                      op.refTraco)}
        ${linhasDeForma(a, op.formas)}
        ${linhaFamiliaridade(a, op.familiaridade)}
        ${linha('pl',       pl >= PL_MAX ? 'Potencial Latente' : `Potencial Latente — ${pl + 1}º aumento`,
                            pl >= PL_MAX ? `${pl} / ${PL_MAX} aumentos` : `${pl} / ${PL_MAX} · ${ganho}`, op.pl)}
      </div>
      ${plRascunho ? htmlPL(a) : ''}
      ${grimPainel ? htmlGrimorio(a) : ''}
      <h3 class="dev-sub__title dev-sub__title--mt">Doutrinas de Combate <small>máximo de 2 · só uma ativa por vez · trocar custa ${TROCA_DOUTRINA}</small></h3>
      <div class="dev-table">
        ${linhaDoutrina(a, op.doutrina)}
        ${linha('refDoutrina', 'Refinamento de Doutrina', `${op.refDoutrina.usado} / ${op.refDoutrina.limite} (1 por Doutrina)`, op.refDoutrina)}
      </div>
      ${doutPainel ? htmlDoutrinas(a) : ''}
    </div>`;
}

/* ── Proficiência e Refinamento de cada Forma (1 PD cada) ── */
function linhasDeForma(a, formas) {
  if (!formas.length) {
    return `
      <div class="dev-row dev-row--off">
        <span class="dev-row__cost">1 PD</span>
        <span class="dev-row__name">Proficiência / Refinamento de Forma</span>
        <span class="dev-row__use">Escolha a Forma Primária na aba ID</span>
        <button class="dev-buy" disabled>Comprar</button>
      </div>`;
  }
  return formas.map(f => {
    const armas = PROFICIENCIA_FORMA[f.forma]?.armas || '';
    const seg   = f.posicao === 'secundaria' ? ` <small>(2ª Forma${f.liberada ? '' : ` · libera com ${SEGUNDA_FORMA_PD} PD`})</small>` : '';
    const btn = (kind, o) => o.comprado
      ? '<button class="dev-buy" disabled>Adquirido</button>'
      : `<button class="dev-buy" data-act="forma-comprar" data-forma="${esc(f.forma)}" data-kind="${kind}" ${o.ok ? '' : 'disabled'} title="${esc(o.motivo)}">Comprar</button>`;
    const uso = o => (!o.ok && !o.comprado && o.motivo ? ` <small>· ${esc(o.motivo)}</small>` : '');
    return `
      <div class="dev-row${f.prof.ok ? '' : ' dev-row--off'}">
        <span class="dev-row__cost">1 PD</span>
        <span class="dev-row__name">Proficiência — ${esc(f.forma)}${seg}</span>
        <span class="dev-row__use">${esc(armas)}${uso(f.prof)}</span>
        ${btn('prof', f.prof)}
      </div>
      <div class="dev-row${f.ref.ok ? '' : ' dev-row--off'}">
        <span class="dev-row__cost">1 PD</span>
        <span class="dev-row__name">Refinamento — ${esc(f.forma)}${seg}</span>
        <span class="dev-row__use">Refinamento da Forma${uso(f.ref)}</span>
        ${btn('ref', f.ref)}
      </div>`;
  }).join('');
}

/* ── Familiaridade de Perfil Extra (opcional): 1 PD por perfil, libera a Assinatura ── */
function linhaFamiliaridade(a, o) {
  // A escolha só vale enquanto o perfil continua disponível
  if (famSel && !o.perfis.some(p => p.perfil === famSel && !p.comprado && !p.coberto)) famSel = null;
  const nomes = o.perfis.filter(p => p.comprado).map(p => p.perfil).join(' · ');
  const chip = p => {
    const A = ASSINATURAS[p.perfil];
    if (p.comprado) return `<span class="dev-chip dev-chip--tem" title="Assinatura: ${esc(A.manobra)}">✓ ${esc(p.perfil)}</span>`;
    if (p.coberto)  return `<span class="dev-chip dev-chip--off" title="Já liberado pela Proficiência da sua Forma">${esc(p.perfil)} <small>Forma</small></span>`;
    return `<button class="dev-chip${famSel === p.perfil ? ' active' : ''}" data-act="fam-escolher" data-perfil="${esc(p.perfil)}" ${o.ok ? '' : 'disabled'}
              aria-pressed="${famSel === p.perfil}"
              title="${esc(o.ok ? `Escolher ${p.perfil}: libera a Assinatura ${A.manobra} · ${CUSTO_FAMILIARIDADE} PD` : o.motivo)}">${esc(p.perfil)}</button>`;
  };
  // Confirmação: escolher o perfil não gasta PD; só o botão Confirmar compra
  const A = famSel && ASSINATURAS[famSel];
  const disp = pdDisponiveis(a);
  const confirmar = A ? `
      <div class="dev-pl dev-fam__confirma">
        <p class="dev-pl__title">Familiaridade com ${esc(famSel)} <em>· custo ${CUSTO_FAMILIARIDADE} PD</em></p>
        <p class="dev-pl__ganho">Libera a Assinatura <b>${esc(A.manobra)}</b> (${esc(A.custo)} | Recarga: ${esc(A.recarga)}) para armas de perfil ${esc(famSel)}.
          Não dá o +1 de dano da Proficiência. PD disponível: ${disp} → ${disp - CUSTO_FAMILIARIDADE}.</p>
        <div class="dev-pl__acoes">
          <button class="dev-buy" data-act="fam-comprar" data-perfil="${esc(famSel)}">Confirmar compra (${CUSTO_FAMILIARIDADE} PD)</button>
          <button class="dev-ghost" data-act="fam-cancelar">Cancelar</button>
        </div>
      </div>` : '';
  return `
    <div class="dev-row dev-row--fam${o.ok ? '' : ' dev-row--off'}">
      <span class="dev-row__cost">${CUSTO_FAMILIARIDADE} PD</span>
      <span class="dev-row__name">Familiaridade de Perfil Extra <small>(opcional · por perfil)</small></span>
      <span class="dev-row__use">Libera a Assinatura do perfil, sem o +1 de dano da Proficiência${nomes ? ` · ${esc(nomes)}` : ''}${!o.ok && o.motivo ? ` <small>· ${esc(o.motivo)}</small>` : ''}</span>
      <div class="dev-chips dev-fam">${o.perfis.map(chip).join('')}</div>
      ${confirmar}
    </div>`;
}

/* ── Primeira / Segunda Doutrina ── */
function linhaDoutrina(a, o) {
  const ds = doutrinasAdquiridas(a);
  const nomes = ds.map(d => doutrina(d.id).nome.replace('Doutrina d', 'D')).join(' · ');
  if (!o.posicao) {
    return `
      <div class="dev-row dev-row--off">
        <span class="dev-row__cost">—</span>
        <span class="dev-row__name">Doutrinas</span>
        <span class="dev-row__use">2 / 2 · ${esc(nomes)}</span>
        <button class="dev-buy" disabled>Completo</button>
      </div>`;
  }
  const custo = o.custo ? `${o.custo} PD` : 'GRÁTIS';
  const nome  = o.posicao === 1 ? 'Primeira Doutrina' : 'Segunda Doutrina';
  const uso   = `${o.usado} / 2${nomes ? ` · ${esc(nomes)}` : ''} · libera com ${o.liberaEm} PD`;
  return `
    <div class="dev-row${o.ok ? '' : ' dev-row--off'}">
      <span class="dev-row__cost">${custo}</span>
      <span class="dev-row__name">${nome} <small>(Princípio & Manobra)</small></span>
      <span class="dev-row__use">${uso}${!o.ok && o.motivo ? ` <small>· ${esc(o.motivo)}</small>` : ''}</span>
      <button class="dev-buy" data-act="dout-abrir" data-modo="nova" ${o.ok ? '' : 'disabled'} title="${esc(o.motivo)}">Escolher</button>
    </div>`;
}

/* ── Painel das Doutrinas (escolher escola / refinar) ── */
function htmlDoutrinas(a) {
  const ds = doutrinasAdquiridas(a);
  const fechar = '<button class="dev-ghost" data-act="dout-fechar">Fechar</button>';
  const op = opcoesDeGasto(a);

  if (doutPainel.modo === 'refino') {
    const itens = ds.filter(d => !d.refinada).map(d => {
      const D = doutrina(d.id);
      return `
        <div class="grim-item">
          <div class="grim-item__top">
            <b>${esc(D.nome)}</b>
            <button class="dev-buy" data-act="dout-refinar" data-id="${D.id}" ${op.refDoutrina.ok ? '' : 'disabled'}>Refinar · ${CUSTO_REF_DOUTRINA} PD</button>
          </div>
          <p class="grim-item__ref"><b>Refinamento — ${esc(D.refinamento.nome)}:</b> ${esc(D.refinamento.texto)}</p>
        </div>`;
    }).join('');
    return `
      <div class="dev-grim dev-grim--dout">
        <div class="dev-grim__head"><p class="dev-pl__title">Refinamento de Doutrina — ${CUSTO_REF_DOUTRINA} PD</p>${fechar}</div>
        <div class="dev-grim__lista">${itens || '<p class="dev-grim__vazio">Todas as suas Doutrinas já têm Refinamento.</p>'}</div>
      </div>`;
  }

  const o = op.doutrina;
  const tem = new Set(ds.map(d => d.id));
  const titulo = o.posicao === 1 ? 'Primeira Doutrina — grátis (Princípio & Manobra)' : `Segunda Doutrina — ${o.custo} PD (Princípio & Manobra)`;
  const itens = DOUTRINAS.map(D => `
    <div class="grim-item${tem.has(D.id) ? ' grim-item--tem' : ''}">
      <div class="grim-item__top">
        <b>${esc(D.nome)}</b>
        <button class="dev-buy" data-act="dout-comprar" data-id="${D.id}" ${tem.has(D.id) || !o.ok ? 'disabled' : ''}>
          ${tem.has(D.id) ? 'Adquirida' : o.custo ? `Adquirir · ${o.custo} PD` : 'Escolher'}</button>
      </div>
      <p class="grim-item__tec"><b>Princípio — ${esc(D.principio.nome)}</b> <small>(passivo enquanto ativa)</small>: ${esc(D.principio.texto)}</p>
      <p class="grim-item__tec"><b>Manobra — ${esc(D.manobra.nome)}</b> <small>(Custo: ${esc(D.manobra.custo)}${D.manobra.duracao ? ` | Duração: ${esc(D.manobra.duracao)}` : ''} | Recarga: ${esc(D.manobra.recarga)})</small>: ${esc(D.manobra.texto)}</p>
      <p class="grim-item__tec grim-item__frag"><b>Fragilidade — ${esc(D.fragilidade.nome)}</b> <small>(em vigor enquanto ativa)</small>: ${esc(D.fragilidade.texto)}</p>
      <details class="grim-item__ref"><summary>Refinamento — ${esc(D.refinamento.nome)} (${CUSTO_REF_DOUTRINA} PD)</summary><p>${esc(D.refinamento.texto)}</p></details>
    </div>`).join('');
  return `
    <div class="dev-grim dev-grim--dout">
      <div class="dev-grim__head"><p class="dev-pl__title">${titulo}</p>${fechar}</div>
      <div class="dev-grim__lista">${itens}</div>
    </div>`;
}

/* ── Traço Inicial (grátis) ── */
function linhaInicial(a, o) {
  const esc1 = (a.devLog || []).find(e => e.tipo === 'tracoInicial');
  const nome = esc1?.nome ? `Escolhido: ${esc1.nome}` : '1 Traço do seu Grimório, só a Técnica';
  return `
    <div class="dev-row${o.ok ? '' : ' dev-row--off'}">
      <span class="dev-row__cost">GRÁTIS</span>
      <span class="dev-row__name">Traço Inicial</span>
      <span class="dev-row__use">${esc(nome)}</span>
      <button class="dev-buy" data-act="grim-abrir" data-modo="inicial" ${o.ok ? '' : 'disabled'} title="${esc(o.ok ? '' : o.motivo)}">Escolher</button>
    </div>`;
}

/* ── Painel do Grimório (escolher Traço / Refinamento) ── */
function abasDoGrimorio(a, modo) {
  const meu = a.charType || '';
  if (!meu) return Object.keys(GRIMORIOS).map(t => ({ tipo: t, rotulo: GRIMORIOS[t].nome, imitacao: false }));
  const abas = [{ tipo: meu, rotulo: GRIMORIOS[meu].nome, imitacao: false }];
  const im = IMITACAO_DE[meu];
  if (modo === 'novo' && im) abas.push({ tipo: im, rotulo: `${GRIMORIOS[im].nome} (Imitação)`, imitacao: true });
  return abas;
}

function htmlGrimorio(a) {
  const { modo } = grimPainel;
  const titulo = modo === 'inicial' ? 'Traço Inicial — grátis, só a Técnica'
               : modo === 'novo'    ? `Novo Traço — ${CUSTO_TRACO} PD`
               :                      `Refinamento de Traço — ${CUSTO_REF_TRACO} PD`;
  const fechar = '<button class="dev-ghost" data-act="grim-fechar">Fechar</button>';

  /* Refinamento: lista os Traços da ficha que ainda não foram refinados */
  if (modo === 'refino') {
    const itens = (a.abilities || []).filter(h => !h.refinementBought).map(h => {
      const t = h.traitId ? traco(h.traitId) : null;
      return `
        <div class="grim-item">
          <div class="grim-item__top">
            <b>${esc(h.name || 'Sem nome')}</b>
            <span class="grim-item__tipo">${esc(GRIMORIOS[h.type]?.nome || h.type || '')}${h.imitacao ? ' · Imitação' : ''}</span>
            <button class="dev-buy" data-act="grim-refinar" data-hab="${esc(h.id)}">Refinar · ${CUSTO_REF_TRACO} PD</button>
          </div>
          <p class="grim-item__ref"><b>Refinamento:</b> ${t ? esc(t.refinamento) : 'Habilidade criada à mão: o PD é gasto e você descreve o refinamento no card.'}</p>
        </div>`;
    }).join('');
    return `
      <div class="dev-grim">
        <div class="dev-grim__head"><p class="dev-pl__title">${titulo}</p>${fechar}</div>
        <div class="dev-grim__lista">${itens || '<p class="dev-grim__vazio">Todos os seus Traços já têm Refinamento.</p>'}</div>
      </div>`;
  }

  /* Traço Inicial / Novo Traço: catálogo do Grimório (ou da Imitação) */
  const abas = abasDoGrimorio(a, modo);
  const aba  = abas.find(x => x.tipo === grimPainel.aba) || abas[0];
  const meu  = a.charType || null;
  const imitados = (a.abilities || []).filter(h => h.imitacao).length;
  const tem = new Set((a.abilities || []).map(h => h.traitId).filter(Boolean));
  const dica = !meu
    ? 'Defina o Tipo do personagem na aba Status (Ordem, Ruína ou Adrenalina) para aplicar as regras de Imitação.'
    : aba.imitacao
      ? `Imitação: até ${IMITACAO_MAX} Traços fixos de outro Grimório, pagos com ${GRIMORIOS[meu].recurso} (${imitados} / ${IMITACAO_MAX} usados).`
      : '';

  const itens = TRACOS.filter(t => t.tipo === aba.tipo).map(t => {
    const possui  = tem.has(t.id);
    const bloqueioImit = aba.imitacao && imitados >= IMITACAO_MAX;
    const motivo = possui ? 'Você já tem este Traço' : bloqueioImit ? `Limite de ${IMITACAO_MAX} imitações` : '';
    return `
      <div class="grim-item${possui ? ' grim-item--tem' : ''}">
        <div class="grim-item__top">
          <b>${esc(t.nome)}</b>
          <button class="dev-buy" data-act="grim-comprar" data-id="${esc(t.id)}" ${motivo ? 'disabled' : ''} title="${esc(motivo)}">
            ${possui ? 'Adquirido' : modo === 'inicial' ? 'Escolher' : `Adquirir · ${CUSTO_TRACO} PD`}</button>
        </div>
        <p class="grim-item__custo">${esc(linhaDeCusto(t, meu))}</p>
        <p class="grim-item__tec">${esc(t.tecnica)}</p>
        <details class="grim-item__ref"><summary>Refinamento (${CUSTO_REF_TRACO} PD)</summary><p>${esc(t.refinamento)}</p></details>
      </div>`;
  }).join('');

  const tabs = abas.length > 1
    ? `<div class="dev-chips grim-abas">${abas.map(x => `<button class="dev-chip${x.tipo === aba.tipo ? ' active' : ''}" data-act="grim-aba" data-aba="${x.tipo}">${esc(x.rotulo)}</button>`).join('')}</div>`
    : `<p class="dev-pl__ganho">${esc(aba.rotulo)}</p>`;

  return `
    <div class="dev-grim">
      <div class="dev-grim__head"><p class="dev-pl__title">${titulo}</p>${fechar}</div>
      ${tabs}
      ${dica ? `<p class="dev-pl__ganho">${esc(dica)}</p>` : ''}
      <div class="dev-grim__lista">${itens}</div>
    </div>`;
}

/* ── Painel de escolha do Potencial Latente ── */
function htmlPL(a) {
  const n      = (a.devPotencial || 0) + 1;
  const g      = ganhosPotencialLatente(n);
  const custo  = custoPotencialLatente(n);
  const r      = plRascunho;
  const par    = g.paridade === 'par';
  const valido = par ? (r.p1 && r.p2 && r.p1 !== r.p2) : !!r.p1;

  const chips = (slot, pts) => ATTR_KEYS.map(k => {
    const sel   = r[slot] === k;
    const cheio = (a.attrs[k] || 0) + pts > ATTR_MAX;
    const outro = par && (slot === 'p1' ? r.p2 : r.p1) === k;
    return `<button class="dev-chip${sel ? ' active' : ''}" data-act="pl-attr" data-slot="${slot}" data-attr="${k}"
              ${(cheio || outro) && !sel ? 'disabled' : ''}
              title="${ATTR_NAMES[k]}: ${a.attrs[k] || 0}${cheio ? ` (passaria de ${ATTR_MAX})` : ''}">
              ${k.toUpperCase()}<small>${a.attrs[k] || 0}</small></button>`;
  }).join('');

  return `
    <div class="dev-pl">
      <p class="dev-pl__title">Potencial Latente — ${n}º aumento <em>(${par ? 'par' : 'ímpar'})</em> · custo ${custo} PD</p>
      <p class="dev-pl__ganho">+${g.vida} Vida (Vida máxima ${a.vidaMax || 0} → ${(a.vidaMax || 0) + g.vida}) ·
        ${par ? '+3 pontos de Atributo divididos entre dois Atributos (+2 e +1)' : '+1 ponto de Atributo'}</p>
      ${par ? `<div class="dev-pl__slot"><span>+2 em</span><div class="dev-chips">${chips('p2', 2)}</div></div>` : ''}
      <div class="dev-pl__slot"><span>+1 em</span><div class="dev-chips">${chips('p1', 1)}</div></div>
      <div class="dev-pl__acoes">
        <button class="dev-buy" data-act="pl-ok" ${valido ? '' : 'disabled'}>Confirmar aumento</button>
        <button class="dev-ghost" data-act="pl-cancel">Cancelar</button>
      </div>
    </div>`;
}

/* ── Histórico de compras (permite desfazer) ── */
function htmlHistorico(a) {
  const log    = a.devLog || [];
  const legado = plLegado(a);
  if (!log.length && !legado) return '';

  const c       = contarCompras(log);
  const tracos  = 1 + c.traco;
  const ultimoPL = [...log].reverse().find(e => e.tipo === 'pl');
  const ultimaDoutrina = [...log].reverse().find(e => e.tipo === 'doutrina');

  const rotulo = e => {
    if (e.tipo === 'tracoInicial') return `Traço Inicial (grátis)${e.nome ? ` — ${esc(e.nome)}` : ''}`;
    if (e.tipo === 'traco')    return `Novo Traço${e.nome ? ` — ${esc(e.nome)}` : ''}${e.imitacao ? ' <small>(Imitação)</small>' : ''}`;
    if (e.tipo === 'refTraco') return `Refinamento de Traço${e.nome ? ` — ${esc(e.nome)}` : ''}`;
    if (e.tipo === 'refForma') return 'Refinamento/Proficiência de Forma <small>(registro antigo, sem Forma definida)</small>';
    if (e.tipo === 'formaProf') return `Proficiência — ${esc(e.forma || '')}`;
    if (e.tipo === 'formaRef')  return `Refinamento de Forma — ${esc(e.forma || '')}`;
    if (e.tipo === 'doutrina')  return `${e.custo ? 'Segunda' : 'Primeira'} Doutrina — ${esc(doutrina(e.doutrinaId)?.nome || e.doutrinaId)}`;
    if (e.tipo === 'familiaridade') return `Familiaridade de Perfil — ${esc(e.perfil || '')} <small>(${esc(ASSINATURAS[e.perfil]?.manobra || '')})</small>`;
    if (e.tipo === 'refDoutrina') return `Refinamento de Doutrina — ${esc(doutrina(e.doutrinaId)?.refinamento.nome || '')} <small>(${esc(doutrina(e.doutrinaId)?.nome || '')})</small>`;
    const attrs = Object.entries(e.attrs || {}).map(([k, v]) => `+${v} ${k.toUpperCase()}`).join(', ');
    return `Potencial Latente — ${e.n}º <small>(+${e.vida || 0} Vida${attrs ? `, ${attrs}` : ''})</small>`;
  };
  const podeDesfazer = e => {
    if ((e.tipo === 'traco' || e.tipo === 'tracoInicial') && e.habId && log.some(x => x.tipo === 'refTraco' && x.habId === e.habId)) {
      return 'Desfaça antes o Refinamento deste Traço';
    }
    if (e.tipo === 'traco') return tracos - 1 >= c.refTraco ? '' : 'Remova antes um Refinamento de Traço';
    if (e.tipo === 'pl')    return e.id === ultimoPL?.id ? '' : 'Só o último aumento de Potencial Latente pode ser desfeito';
    if (e.tipo === 'doutrina') {
      if (log.some(x => x.tipo === 'refDoutrina' && x.doutrinaId === e.doutrinaId)) return 'Desfaça antes o Refinamento desta Doutrina';
      if (e.id !== ultimaDoutrina?.id) return 'Só a última Doutrina adquirida pode ser desfeita';
    }
    return '';
  };

  const itens = [...log].reverse().map(e => {
    const motivo = podeDesfazer(e);
    return `<li><span class="dev-hist__cost">${e.custo} PD</span><span class="dev-hist__name">${rotulo(e)}</span>
      <button class="dev-undo" data-act="undo" data-id="${esc(e.id)}" ${motivo ? 'disabled' : ''} title="${esc(motivo || 'Desfazer e devolver os PD')}">✕</button></li>`;
  }).join('');

  let custoLegado = 0;
  for (let n = 1; n <= legado; n++) custoLegado += custoPotencialLatente(n);
  const itemLegado = legado
    ? `<li class="dev-hist__legado"><span class="dev-hist__cost">${custoLegado} PD</span>
        <span class="dev-hist__name">Potencial Latente × ${legado} <small>(registrado antes da automação; atributos e Vida já ajustados à mão)</small></span></li>`
    : '';

  return `
    <div class="dev-sub">
      <h3 class="dev-sub__title">Histórico de compras</h3>
      <ul class="dev-hist">${itens}${itemLegado}</ul>
    </div>`;
}

/* ── Bônus de Progressão (pág. 46) ── */
function htmlProgressao(a) {
  const pr    = calcProgressao(a);
  const usos  = a.progUsos || {};

  const linhaBonus = b => {
    const on = pr.pd >= b.pd;
    let pips = '';
    if (b.usos) {
      const usados = Math.min(b.usos, usos[b.id] || 0);
      pips = Array.from({ length: b.usos }, (_, i) =>
        `<button class="prog-pip${i < usados ? ' used' : ''}" data-act="uso" data-id="${b.id}" data-i="${i}" ${on ? '' : 'disabled'}
           title="${i < usados ? 'Uso gasto — clique para devolver' : 'Uso disponível — clique para gastar'}"></button>`).join('')
        + `<small>por ${b.por}</small>`;
    }
    return `
      <div class="prog-row ${on ? 'on' : 'off'}">
        <span class="prog-row__pd">${b.pd} PD</span>
        <span class="prog-row__text">${esc(b.texto)}${b.fa ? ' <em class="prog-tag">+1 FA</em>' : ''}${b.extra ? ` <em class="prog-tag prog-tag--dout">${esc(b.extra)}</em>` : ''}</span>
        <span class="prog-row__uses">${pips}</span>
        <span class="prog-row__state" title="${on ? 'Desbloqueado' : `Desbloqueia com ${b.pd} PD`}">${on ? '✓' : '🔒'}</span>
      </div>`;
  };

  const marcoDado = pr.dadosDanoExtra > 0;
  const marcoAcao = pr.pd >= 15;
  const prox = pr.proximo
    ? `Próximo marco: <b>${pr.proximo.pd} PD</b> (faltam ${pr.proximo.falta}) — ${esc(pr.proximo.texto)}`
    : 'Todos os marcos alcançados.';

  return `
    <div class="dev-sub">
      <h3 class="dev-sub__title">Bônus de Progressão <small>conta os PD acumulados (${pr.pd})</small></h3>
      <div class="prog-sum">
        <div class="prog-sum__item"><b>+${pr.dadosDanoExtra}</b><span>dado(s) de dano base</span></div>
        <div class="prog-sum__item"><b>${pr.faNormais}</b><span>FA por turno (+1 com Fluidez)</span></div>
        <div class="prog-sum__item"><b>${pr.acoesMaiores} / ${ACOES_MAIORES_MAX}</b><span>Ações Maiores por turno</span></div>
        <div class="prog-sum__item prog-sum__item--forma ${pr.segundaForma ? 'on' : ''}"><b>${pr.segundaForma ? '✓' : '—'}</b><span>Segunda Forma</span></div>
      </div>
      <div class="prog-table">
        ${BONUS_PROGRESSAO.filter(b => b.pd > 0).map(linhaBonus).join('')}
        <div class="prog-row prog-row--cada ${marcoDado ? 'on' : 'off'}">
          <span class="prog-row__pd">Cada 10 PD</span>
          <span class="prog-row__text">Ganha +1 Dado de Dano base</span>
          <span class="prog-row__uses"><small>+${pr.dadosDanoExtra} agora</small></span>
          <span class="prog-row__state">${marcoDado ? '✓' : '🔒'}</span>
        </div>
        <div class="prog-row prog-row--cada ${marcoAcao ? 'on' : 'off'}">
          <span class="prog-row__pd">Cada 15 PD</span>
          <span class="prog-row__text">Exerce +1 Ação Maior por turno — máximo de ${ACOES_MAIORES_MAX} Ações Maiores</span>
          <span class="prog-row__uses"><small>${pr.acoesMaiores} / ${ACOES_MAIORES_MAX} agora</small></span>
          <span class="prog-row__state">${marcoAcao ? '✓' : '🔒'}</span>
        </div>
      </div>
      <div class="prog-foot">
        <span class="prog-foot__next">${prox}</span>
        <span class="prog-foot__btns">
          <button class="dev-ghost" data-act="reset-uso" data-por="cena" title="Devolve os usos que se renovam por cena">Nova cena</button>
          <button class="dev-ghost" data-act="reset-uso" data-por="sessão" title="Devolve todos os usos de Bônus de Progressão">Nova sessão</button>
        </span>
      </div>
    </div>`;
}

/* ── Assistente de distribuição inicial (pág. 17) ── */
function htmlDist(a) {
  if (!distRascunho) distRascunho = checarDistribuicao(a.attrs).ok ? { ...a.attrs } : {};

  const bloqueado = (a.devPotencial || 0) > 0;
  const chk       = checarDistribuicao(distRascunho);
  const valores   = ATTR_KEYS.map(k => distRascunho[k] ?? null);
  const restantes = poolRestante(valores);

  const selects = ATTR_KEYS.map(k => {
    const proprio = distRascunho[k] ?? null;
    const opcoes  = [...new Set([...restantes, ...(proprio != null ? [proprio] : [])])].sort((x, y) => y - x);
    return `
      <label class="dist-field">
        <span class="dist-field__code">${k.toUpperCase()}</span>
        <select class="dist-select" data-act="dist-sel" data-attr="${k}" ${bloqueado ? 'disabled' : ''} aria-label="${ATTR_NAMES[k]}">
          <option value="">—</option>
          ${opcoes.map(v => `<option value="${v}" ${v === proprio ? 'selected' : ''}>${v}</option>`).join('')}
        </select>
      </label>`;
  }).join('');

  const pool = restantes.length
    ? restantes.map(v => `<span class="dist-chip">${v}</span>`).join('')
    : '<span class="dist-done">todos os valores distribuídos ✓</span>';

  const fis = distRascunho.fis;
  const resumo = chk.ok
    ? `Vida inicial: 10 + FIS ${fis} = <b>${calcVidaInicial(fis)}</b> · Barreira Mágica: (RAZ + INS) × 5 = <b>${((distRascunho.raz || 0) + (distRascunho.ins || 0)) * 5}</b>`
    : 'Cada valor usado uma vez (o 2 aparece duas vezes). Máximo de 12 por atributo.';

  const temAtributos = ATTR_KEYS.some(k => (a.attrs[k] || 0) > 0);
  const igual        = ATTR_KEYS.every(k => (a.attrs[k] || 0) === (distRascunho[k] ?? -1));
  const rotuloBtn    = armado ? 'Confirmar: substitui os atributos atuais'
                     : a.distribInicial ? 'Refazer distribuição' : 'Aplicar distribuição';

  return `
    <details class="dist-details" ${distAberta ? 'open' : ''}>
      <summary>
        <span>Distribuição Inicial</span>
        <span class="dist-values">${DISTRIBUICAO_INICIAL.join(' · ')}</span>
        ${a.distribInicial ? '<span class="dist-badge">aplicada</span>' : ''}
      </summary>
      <p class="dist-hint">Distribua os valores pelos cinco atributos. Ao aplicar, a Vida inicial (10 + Físico) e a Barreira Mágica são definidas.</p>
      <div class="dist-pool"><span class="dist-pool__label">Restantes</span>${pool}</div>
      <div class="dist-grid">${selects}</div>
      <p class="dist-resumo">${resumo}</p>
      ${bloqueado ? '<p class="dist-aviso">Já há aumentos de Potencial Latente: os atributos atuais incluem esses ganhos, então a distribuição inicial não pode mais ser refeita.</p>' : ''}
      <div class="dist-acoes">
        <button class="dev-buy${armado ? ' dev-buy--alerta' : ''}" data-act="dist-aplicar"
          ${chk.ok && !bloqueado && !(igual && a.distribInicial) ? '' : 'disabled'}>${rotuloBtn}</button>
        <button class="dev-ghost" data-act="dist-limpar" ${bloqueado ? 'disabled' : ''}>Limpar</button>
        ${temAtributos && !a.distribInicial && !bloqueado ? '<span class="dist-nota">Os atributos atuais serão substituídos.</span>' : ''}
      </div>
    </details>`;
}

/* ═════════ EVENTOS ═════════ */
function avisar(msg, tipo = '') { ctx.toast?.(msg, tipo); }

function persistir(a, { recarregar = true } = {}) {
  saveAgent(a);
  if (recarregar && ctx.onChange) ctx.onChange(a);
  else renderDesenvolvimento(a);
}

function onChange(e) {
  const sel = e.target.closest('[data-act="dist-sel"]');
  if (!sel) return;
  const a = getActiveAgent();
  if (!a) return;
  const v = sel.value === '' ? null : Number(sel.value);
  distRascunho = { ...(distRascunho || {}) };
  if (v == null) delete distRascunho[sel.dataset.attr]; else distRascunho[sel.dataset.attr] = v;
  armado = false;
  renderDesenvolvimento(a);
}

function onClick(e) {
  const t = e.target.closest('[data-act]');
  if (!t || t.disabled || t.tagName === 'SELECT') return;
  const a = getActiveAgent();
  if (!a) return;

  switch (t.dataset.act) {
    case 'pa':        return passoPA(a, t.dataset.dir);
    case 'pd':        return passoPD(a, t.dataset.dir);
    case 'buy':       return comprar(a, t.dataset.tipo);
    case 'grim-abrir':  return abrirGrimorio(a, t.dataset.modo);
    case 'grim-fechar': grimPainel = null; return renderDesenvolvimento(a);
    case 'grim-aba':    grimPainel = { ...grimPainel, aba: t.dataset.aba }; return renderDesenvolvimento(a);
    case 'grim-comprar': return adquirirTraco(a, t.dataset.id);
    case 'grim-refinar': return refinarTraco(a, t.dataset.hab);
    case 'dout-abrir':   return abrirDoutrinas(a, t.dataset.modo);
    case 'dout-fechar':  doutPainel = null; return renderDesenvolvimento(a);
    case 'dout-comprar': return adquirirDoutrina(a, t.dataset.id);
    case 'dout-refinar': return refinarDoutrina(a, t.dataset.id);
    case 'forma-comprar': return comprarForma(a, t.dataset.forma, t.dataset.kind);
    case 'fam-escolher':  famSel = famSel === t.dataset.perfil ? null : t.dataset.perfil; return renderDesenvolvimento(a);
    case 'fam-cancelar':  famSel = null; return renderDesenvolvimento(a);
    case 'fam-comprar':   return comprarFamiliaridade(a, t.dataset.perfil);
    case 'pl-attr':   return escolherAtributoPL(a, t.dataset.slot, t.dataset.attr);
    case 'pl-ok':     return confirmarPL(a);
    case 'pl-cancel': plRascunho = null; return renderDesenvolvimento(a);
    case 'undo':      return desfazer(a, t.dataset.id);
    case 'uso':       return alternarUso(a, t.dataset.id, Number(t.dataset.i));
    case 'reset-uso': return renovarUsos(a, t.dataset.por);
    case 'dist-aplicar': return aplicarDistribuicao(a);
    case 'dist-limpar':
      distRascunho = {}; armado = false;
      return renderDesenvolvimento(a);
  }
}

/* ── PA e PD ── */
function passoPA(a, dir) {
  if (dir === 'dec') {
    a.devAprendizado = Math.max(0, (a.devAprendizado || 0) - 1);
    return persistir(a, { recarregar: false });
  }
  a.devAprendizado = (a.devAprendizado || 0) + 1;
  let ganhos = 0;
  while (a.devAprendizado >= PA_POR_PD) { a.devAprendizado -= PA_POR_PD; ganhos++; }
  if (ganhos) {
    a.devDesenvolvimento = Math.min(PD_ACUM_MAX, (a.devDesenvolvimento || 0) + ganhos);
    avisar(`${PA_POR_PD} PA convertidos: +${ganhos} PD.`, 'success');
    return persistir(a);   // PD novos podem desbloquear Bônus de Progressão
  }
  persistir(a, { recarregar: false });
}

function passoPD(a, dir) {
  const atual = a.devDesenvolvimento || 0;
  if (dir === 'inc') a.devDesenvolvimento = Math.min(PD_ACUM_MAX, atual + 1);
  else               a.devDesenvolvimento = Math.max(pdMinimo(a), atual - 1);
  persistir(a);
}

/* ── Compras ── */
function comprar(a, tipo) {
  const o = opcoesDeGasto(a)[tipo];
  if (!o) return;
  if (!o.ok) return avisar(o.motivo || 'Compra indisponível.', 'error');

  if (tipo === 'pl') {                       // abre o painel de escolha de atributos
    plRascunho = { p1: null, p2: null };
    grimPainel = null;
    doutPainel = null;
    return renderDesenvolvimento(a);
  }
  if (tipo === 'traco' || tipo === 'refTraco') return abrirGrimorio(a, tipo === 'traco' ? 'novo' : 'refino');
  if (tipo === 'refDoutrina') return abrirDoutrinas(a, 'refino');
  a.devLog.push({ id: novoId(), tipo, custo: o.custo, ts: Date.now() });
  avisar(`${o.custo} PD gastos.`, 'success');
  persistir(a, { recarregar: false });
}

/* ── Traços e Refinamentos do Grimório: a compra cria a Habilidade ── */
function abrirGrimorio(a, modo) {
  const o = opcoesDeGasto(a)[modo === 'inicial' ? 'tracoInicial' : modo === 'novo' ? 'traco' : 'refTraco'];
  if (!o.ok) return avisar(o.motivo || 'Compra indisponível.', 'error');
  plRascunho = null;
  doutPainel = null;
  grimPainel = { modo, aba: a.charType || 'ordem' };
  renderDesenvolvimento(a);
}

function adquirirTraco(a, traitId) {
  if (!grimPainel || grimPainel.modo === 'refino') return;
  const inicial = grimPainel.modo === 'inicial';
  const t = traco(traitId);
  if (!t) return;

  const o = opcoesDeGasto(a)[inicial ? 'tracoInicial' : 'traco'];
  if (!o.ok) return avisar(o.motivo || 'Compra indisponível.', 'error');
  if ((a.abilities || []).some(h => h.traitId === t.id)) return avisar('Você já tem este Traço.', 'error');

  const meu = a.charType || null;
  const imitacao = !!meu && t.tipo !== meu;
  if (imitacao && inicial) return avisar('O Traço Inicial precisa ser do seu próprio Grimório.', 'error');
  if (imitacao && t.tipo !== IMITACAO_DE[meu]) return avisar('Esse Grimório não pode ser imitado pelo seu Tipo.', 'error');
  if (imitacao && (a.abilities || []).filter(h => h.imitacao).length >= IMITACAO_MAX) {
    return avisar(`Limite de ${IMITACAO_MAX} Traços por Imitação.`, 'error');
  }

  const hab = {
    id: novoIdHabilidade(), name: t.nome, type: t.tipo,
    description: descricaoDaHabilidade(t, meu), refinement: '',
    traitId: t.id, refinementBought: false, imitacao,
  };
  a.abilities.push(hab);
  a.devLog.push({
    id: novoId(), tipo: inicial ? 'tracoInicial' : 'traco', custo: inicial ? 0 : CUSTO_TRACO,
    habId: hab.id, traitId: t.id, nome: t.nome, imitacao, ts: Date.now(),
  });
  grimPainel = null;
  avisar(inicial ? `Traço Inicial: ${t.nome} (aba Habilidades).` : `${t.nome} adquirido: ${CUSTO_TRACO} PD (aba Habilidades).`, 'success');
  persistir(a);
}

function refinarTraco(a, habId) {
  const hab = (a.abilities || []).find(h => h.id === habId);
  if (!hab || hab.refinementBought) return;
  const o = opcoesDeGasto(a).refTraco;
  if (!o.ok) return avisar(o.motivo || 'Compra indisponível.', 'error');

  const t = hab.traitId ? traco(hab.traitId) : null;
  hab.refinementBought = true;
  if (t) hab.refinement = t.refinamento;
  a.devLog.push({ id: novoId(), tipo: 'refTraco', custo: CUSTO_REF_TRACO, habId, nome: hab.name, ts: Date.now() });
  grimPainel = null;
  avisar(`Refinamento de ${hab.name || 'Traço'} adquirido: ${CUSTO_REF_TRACO} PD.`, 'success');
  persistir(a);
}

/**
 * Chamada quando uma Habilidade comprada é removida na aba Habilidades:
 * os PD gastos nela (Traço e Refinamento) voltam para o personagem.
 */
export function devolverPorHabilidade(habId) {
  const a = getActiveAgent();
  if (!a || !habId) return 0;
  const doTraco = (a.devLog || []).filter(e => e.habId === habId);
  if (!doTraco.length) return 0;
  const devolvido = doTraco.reduce((n, e) => n + (e.custo || 0), 0);
  a.devLog = a.devLog.filter(e => e.habId !== habId);
  saveAgent(a);
  renderDesenvolvimento(a);
  if (devolvido) avisar(`${devolvido} PD devolvidos.`, 'success');
  return devolvido;
}

/* ── Doutrinas de Combate ── */
function abrirDoutrinas(a, modo) {
  const op = opcoesDeGasto(a);
  const o = modo === 'refino' ? op.refDoutrina : op.doutrina;
  if (!o.ok) return avisar(o.motivo || 'Compra indisponível.', 'error');
  plRascunho = null; grimPainel = null;
  doutPainel = { modo };
  renderDesenvolvimento(a);
}

function adquirirDoutrina(a, id) {
  const D = doutrina(id);
  if (!D) return;
  const o = opcoesDeGasto(a).doutrina;
  if (!o.ok) return avisar(o.motivo || 'Compra indisponível.', 'error');
  if (doutrinasAdquiridas(a).some(d => d.id === id)) return avisar('Você já tem esta Doutrina.', 'error');
  a.devLog.push({ id: novoId(), tipo: 'doutrina', doutrinaId: id, custo: o.custo, ts: Date.now() });
  if (!a.doutrinaAtiva) a.doutrinaAtiva = id;          // a primeira já entra ativa
  doutPainel = null;
  avisar(`${D.nome} adquirida${o.custo ? `: ${o.custo} PD` : ' (grátis)'}${a.doutrinaAtiva === id ? ' — ativa' : ''}. Veja a aba Perícias.`, 'success');
  persistir(a);
}

function refinarDoutrina(a, id) {
  const D = doutrina(id);
  const tem = doutrinasAdquiridas(a).find(d => d.id === id);
  if (!D || !tem || tem.refinada) return;
  const o = opcoesDeGasto(a).refDoutrina;
  if (!o.ok) return avisar(o.motivo || 'Compra indisponível.', 'error');
  a.devLog.push({ id: novoId(), tipo: 'refDoutrina', doutrinaId: id, custo: CUSTO_REF_DOUTRINA, ts: Date.now() });
  doutPainel = null;
  avisar(`${D.refinamento.nome} (${D.nome}): ${CUSTO_REF_DOUTRINA} PD.`, 'success');
  persistir(a);
}

/* ── Proficiência / Refinamento de Forma ── */
function comprarForma(a, forma, kind) {
  const f = opcoesDeGasto(a).formas.find(x => x.forma === forma);
  const o = f?.[kind];
  if (!o) return;
  if (!o.ok) return avisar(o.motivo || 'Compra indisponível.', 'error');
  a.devLog.push({ id: novoId(), tipo: kind === 'prof' ? 'formaProf' : 'formaRef', forma, custo: o.custo, ts: Date.now() });
  avisar(`${kind === 'prof' ? 'Proficiência' : 'Refinamento'} de ${forma}: ${o.custo} PD.`, 'success');
  persistir(a);
}

function escolherAtributoPL(a, slot, attr) {
  if (!plRascunho) return;
  plRascunho[slot] = plRascunho[slot] === attr ? null : attr;
  const outro = slot === 'p1' ? 'p2' : 'p1';
  if (plRascunho[outro] === attr) plRascunho[outro] = null;   // dois atributos diferentes (+1 e +2)
  renderDesenvolvimento(a);
}

function confirmarPL(a) {
  if (!plRascunho) return;
  const n = (a.devPotencial || 0) + 1;
  if (n > PL_MAX) return avisar(`Máximo de ${PL_MAX} aumentos de Potencial Latente.`, 'error');

  const custo = custoPotencialLatente(n);
  if (pdDisponiveis(a) < custo) return avisar(`Faltam ${custo - pdDisponiveis(a)} PD.`, 'error');

  const g = ganhosPotencialLatente(n);
  const { p1, p2 } = plRascunho;
  const deltas = {};
  if (g.paridade === 'impar') {
    if (!p1) return;
    deltas[p1] = 1;
  } else {
    if (!p1 || !p2 || p1 === p2) return;
    deltas[p2] = 2;
    deltas[p1] = 1;
  }
  for (const [k, d] of Object.entries(deltas)) {
    if ((a.attrs[k] || 0) + d > ATTR_MAX) return avisar(`${ATTR_NAMES[k]} passaria do máximo de ${ATTR_MAX}.`, 'error');
  }

  for (const [k, d] of Object.entries(deltas)) a.attrs[k] = (a.attrs[k] || 0) + d;
  const vidaAntes = a.vidaCur || 0;
  a.vidaMax = (a.vidaMax || 0) + g.vida;
  a.vidaCur = Math.min(a.vidaMax, vidaAntes + g.vida);
  a.devPotencial = n;
  a.devLog.push({ id: novoId(), tipo: 'pl', n, custo, vida: g.vida, vidaAtual: a.vidaCur - vidaAntes, attrs: deltas, ts: Date.now() });

  plRascunho = null;
  const resumo = Object.entries(deltas).map(([k, d]) => `+${d} ${k.toUpperCase()}`).join(', ');
  avisar(`Potencial Latente ${n}º: +${g.vida} Vida, ${resumo}.`, 'success');
  persistir(a);
}

/* ── Familiaridade de Perfil Extra ── */
function comprarFamiliaridade(a, perfil) {
  if (famSel !== perfil) return;          // só compra o perfil escolhido e confirmado
  famSel = null;
  const o = opcoesDeGasto(a).familiaridade;
  const p = o.perfis.find(x => x.perfil === perfil);
  if (!p || p.comprado || p.coberto) return;
  if (!o.ok) return avisar(o.motivo || 'Compra indisponível.', 'error');
  a.devLog.push({ id: novoId(), tipo: 'familiaridade', perfil, custo: CUSTO_FAMILIARIDADE, ts: Date.now() });
  avisar(`Familiaridade com ${perfil}: ${CUSTO_FAMILIARIDADE} PD — Assinatura ${ASSINATURAS[perfil].manobra} liberada.`, 'success');
  persistir(a);
}

function desfazer(a, id) {
  const i = (a.devLog || []).findIndex(e => e.id === id);
  if (i === -1) return;
  const e = a.devLog[i];

  if ((e.tipo === 'traco' || e.tipo === 'tracoInicial') && e.habId && a.devLog.some(x => x.tipo === 'refTraco' && x.habId === e.habId)) {
    return avisar('Desfaça antes o Refinamento deste Traço.', 'error');
  }
  if (e.tipo === 'traco') {
    const c = contarCompras(a.devLog);
    if (1 + c.traco - 1 < c.refTraco) return avisar('Remova antes um Refinamento de Traço.', 'error');
  }
  if ((e.tipo === 'traco' || e.tipo === 'tracoInicial') && e.habId) {
    a.abilities = (a.abilities || []).filter(h => h.id !== e.habId);       // a Habilidade some da aba
  }
  if (e.tipo === 'refTraco' && e.habId) {
    const hab = (a.abilities || []).find(h => h.id === e.habId);
    if (hab) {
      const t = hab.traitId ? traco(hab.traitId) : null;
      hab.refinementBought = false;
      if (t && hab.refinement === t.refinamento) hab.refinement = '';      // preserva texto que o jogador tenha reescrito
    }
  }
  if (e.tipo === 'pl') {
    const ultimo = [...a.devLog].reverse().find(x => x.tipo === 'pl');
    if (ultimo?.id !== e.id) return avisar('Só o último aumento de Potencial Latente pode ser desfeito.', 'error');
    for (const [k, d] of Object.entries(e.attrs || {})) a.attrs[k] = Math.max(0, (a.attrs[k] || 0) - d);
    a.vidaMax = Math.max(0, (a.vidaMax || 0) - (e.vida || 0));
    a.vidaCur = Math.min(a.vidaMax, (a.vidaCur || 0) - (e.vidaAtual || 0));
    a.devPotencial = Math.max(0, (a.devPotencial || 0) - 1);
    const bmMax = ((a.attrs.raz || 0) + (a.attrs.ins || 0)) * 5;
    if ((a.bmCur || 0) > bmMax) a.bmCur = bmMax;
  }
  if (e.tipo === 'doutrina') {
    if (a.devLog.some(x => x.tipo === 'refDoutrina' && x.doutrinaId === e.doutrinaId)) return avisar('Desfaça antes o Refinamento desta Doutrina.', 'error');
    const ultima = [...a.devLog].reverse().find(x => x.tipo === 'doutrina');
    if (ultima?.id !== e.id) return avisar('Só a última Doutrina adquirida pode ser desfeita.', 'error');
  }
  a.devLog.splice(i, 1);
  if (e.tipo === 'doutrina' && a.doutrinaAtiva === e.doutrinaId) {
    a.doutrinaAtiva = doutrinasAdquiridas(a)[0]?.id || '';   // ativa a outra, se houver
  }
  plRascunho = null;
  avisar('Compra desfeita — PD devolvidos.', 'success');
  persistir(a);
}

/* ── Bônus de Progressão: usos por sessão/cena ── */
function alternarUso(a, id, i) {
  const b = BONUS_PROGRESSAO.find(x => x.id === id);
  if (!b?.usos) return;
  const usados = Math.min(b.usos, a.progUsos?.[id] || 0);
  a.progUsos = { ...(a.progUsos || {}), [id]: i < usados ? i : i + 1 };
  persistir(a, { recarregar: false });
}

function renovarUsos(a, por) {
  const novo = { ...(a.progUsos || {}) };
  for (const b of BONUS_PROGRESSAO) {
    if (!b.usos) continue;
    if (por === 'sessão' || b.por === por) novo[b.id] = 0;
  }
  a.progUsos = novo;
  avisar(por === 'cena' ? 'Usos por cena renovados.' : 'Usos de Bônus de Progressão renovados.', 'success');
  persistir(a, { recarregar: false });
}

/* ── Distribuição inicial ── */
function aplicarDistribuicao(a) {
  const chk = checarDistribuicao(distRascunho || {});
  if (!chk.ok) return avisar('Distribua os cinco valores (4, 3, 2, 2 e 1).', 'error');
  if ((a.devPotencial || 0) > 0) return avisar('Já há aumentos de Potencial Latente: não dá para refazer a distribuição inicial.', 'error');

  const temAtributos = ATTR_KEYS.some(k => (a.attrs[k] || 0) > 0);
  const igual        = ATTR_KEYS.every(k => (a.attrs[k] || 0) === distRascunho[k]);
  if (temAtributos && !igual && !armado) {            // evita sobrescrever sem querer
    armado = true;
    clearTimeout(armadoTimer);
    armadoTimer = setTimeout(() => { armado = false; const ag = getActiveAgent(); if (ag) renderDesenvolvimento(ag); }, 5000);
    return renderDesenvolvimento(a);
  }
  armado = false;
  clearTimeout(armadoTimer);

  for (const k of ATTR_KEYS) a.attrs[k] = distRascunho[k];
  a.vidaMax = calcVidaInicial(a.attrs.fis);
  a.vidaCur = a.vidaMax;
  a.bmCur   = (a.attrs.raz + a.attrs.ins) * 5;
  a.distribInicial = true;
  distAberta = false;
  avisar(`Distribuição aplicada. Vida ${a.vidaMax}, Barreira Mágica ${a.bmCur}.`, 'success');
  persistir(a);
}
