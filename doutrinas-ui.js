/* ══════════════════════════════════════════════════════
   DOUTRINAS & ASSINATURAS — interface da aba Perícias (livro D_M_6)
   · Bloco "Doutrina": alternar a Doutrina ativa, marcar as condições do
     turno, aplicar Princípio e Fragilidade nas rolagens, Manobra e Reações.
   · Assinatura de Perfil de cada arma do Arsenal (liberada pela
     Proficiência da Forma ou pela Familiaridade de Perfil Extra).
   As regras ficam em doutrinas.js; a compra fica no cartão Desenvolvimento.
══════════════════════════════════════════════════════ */

import { getActiveAgent, saveAgent, calcSkillMod } from './state.js';
import { rollAttack, rollSkill, rollWeapon } from './dice.js';
import { calcProgressao, somarDadosBase } from './regras-dev.js';
import {
  doutrina, doutrinasAdquiridas, doutrinaAtiva, refinoValendo, instintoDoLimiar, noLimiar,
  assinaturaDaArma, descreverArma, PERFIS, CLASSES, TIPOS_DANO, PROFICIENCIA_FORMA, bonusDeProficiencia,
  temProficienciaDaForma, TROCA_DOUTRINA, DOUTRINA_PRIMEIRA_PD, CUSTO_REF_DOUTRINA,
} from './doutrinas.js';

const $ = (sel, root = document) => root.querySelector(sel);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const temDado = s => /\d+d\d+/i.test(s || '');
const fluidez = q => q.cls === 'fluidez' || q.cls === 'axioma';
const curto = nome => nome.replace(/^Doutrina d[aoe]s? /, '');   // "Doutrina da Égide" → "Égide"

let ctx = { toast: () => {}, onChange: null };

/* ═════════ Estado do turno (só nesta tela; não vai para a ficha) ═════════
   cond: condições marcadas pelo jogador (Zona, duelo, Traço usado…).
   sobretensao: '' | 'vantagem' | 'dano' — declarada para o próximo ataque (Fratura).
   sobretensaoPen: −2 (ou −1) nas Reações até o próximo turno.
   muralha: Muralha Paciente ativa (Égide). margemAxioma: próximo golpe com 10 e 9+ (Fratura). */
const turnoVazio = id => ({ agenteId: id, cond: {}, sobretensao: '', sobretensaoPen: false, muralha: false, margemAxioma: false, armaManobra: '' });
let turno = turnoVazio(null);
let sigAberta = null;   // id do item do Arsenal com o painel de Assinatura aberto

function turnoDo(agent) {
  if (turno.agenteId !== agent.id) { turno = turnoVazio(agent.id); sigAberta = null; }
  return turno;
}
const c = (agent, k) => !!turnoDo(agent).cond[k];

/** Condições que cada escola pede para o jogador marcar. */
const CONDICOES = {
  eixo:       [['isolado', 'Contra um único inimigo isolado', 'Fragilidade: sem nenhum benefício desta Doutrina']],
  fio:        [['duelo', 'Apenas um inimigo engajado comigo', '+1 no ataque e em Aparar contra ele'],
               ['cercado', 'Dois ou mais inimigos me atacaram nesta rodada', 'Fragilidade: Princípio anulado e −1 em Aparar']],
  egide:      [['parado', 'Não troquei de Zona neste turno', '+1 em todas as Reações até o próximo turno'],
               ['multiAtaque', 'Fiz mais de uma ação de ataque neste turno', 'Fragilidade: perde o bônus do Princípio']],
  contrapeso: [['impulso', 'Impulso acumulado (aparei ou absorvi dano)', 'próximo ataque contra o agressor: +1 e −2 no Aparar dele']],
  impulso:    [['parado', 'Não troquei de Zona neste turno', 'Fragilidade: −1 em todas as Reações'],
               ['preso', 'Estou Imobilizado ou Agarrado', 'Fragilidade: −1 em todas as Reações']],
  sintese:    [['traco', 'Usei um Traço, Diretriz de Drone ou módulo ativo neste turno', '+1 na segunda ação; sem isso, a Doutrina não dá benefício'],
               ['concentracao', 'Mantenho um Traço ou Drone em Concentração', 'Mente Blindada: Aparar com Razão ou Instinto']],
  fratura:    [['alvoFerido', 'O alvo já sofreu dano direto na Vida', 'Instinto do Limiar: +1d4 no dano']],
};
/* Condições que duram só o turno (o botão "Novo turno" limpa). */
const DO_TURNO = ['parado', 'multiAtaque', 'traco', 'cercado'];

/* ── Bloco recolhível: um clique no cabeçalho recolhe/expande.
   A escolha fica salva neste navegador (preferência de quem vê). ── */
const CHAVE_RECOLHIDO = 'dm_doutrina_recolhida';
function lerRecolhido() {
  try { return localStorage.getItem(CHAVE_RECOLHIDO) === '1'; } catch { return false; }
}
function aplicarRecolhido(recolhido) {
  const grupo = $('#skill-group-doutrina');
  const btn   = $('#doutrina-toggle');
  if (grupo) grupo.classList.toggle('is-collapsed', recolhido);
  if (btn)   btn.setAttribute('aria-expanded', String(!recolhido));
}

export function initDoutrinasUI(opts = {}) {
  ctx = { ...ctx, ...opts };
  const btn = $('#doutrina-toggle');
  if (btn && !btn.dataset.bound) {
    btn.dataset.bound = '1';
    aplicarRecolhido(lerRecolhido());
    btn.addEventListener('click', () => {
      const recolhido = !$('#skill-group-doutrina')?.classList.contains('is-collapsed');
      aplicarRecolhido(recolhido);
      try { localStorage.setItem(CHAVE_RECOLHIDO, recolhido ? '1' : '0'); } catch { /* ignora */ }
    });
  }
  const root = $('#doutrina-root');
  if (!root || root.dataset.bound) return;
  root.dataset.bound = '1';
  root.addEventListener('click', onClick);
  root.addEventListener('change', onChange);
}

/* ═════════ Modificadores usados pelas rolagens ═════════ */

const notaFratura = 'Espiral de Dissonância: se falhou, o Guia Mestre recebe +1 Fonte de Dissonância e você sofre −1 em Resistência Mental até o fim da rodada.';

/**
 * Opções de um ataque com a Doutrina ativa: { extras, vantagem, axiomaExpandido, nota }.
 * Com `consumir`, gasta o que vale só para um ataque (Sobretensão, Impulso, Traço, margem de Axioma).
 */
export function opcoesDeAtaque(agent, { consumir = false } = {}) {
  const t = turnoDo(agent);
  const D = doutrinaAtiva(agent);
  const extras = [];
  const notas = [];
  let vantagem = false, axiomaExpandido = false;
  if (!D) return { extras, vantagem, axiomaExpandido, nota: '' };

  if (D.id === 'fio' && c(agent, 'duelo') && !c(agent, 'cercado')) {
    extras.push({ rotulo: 'Linha de Duelo', curto: 'Duelo', valor: 1 });
  }
  if (D.id === 'contrapeso' && c(agent, 'impulso')) {
    extras.push({ rotulo: 'Carga de Retorno', curto: 'Impulso', valor: 1 });
    notas.push('Carga de Retorno: o agressor sofre −2 na reação Aparar contra este ataque.');
    if (refinoValendo(agent, 'contrapeso')) notas.push(q => fluidez(q) ? 'Impacto Esmagador: Fluidez — ignora metade da RD do traje do alvo.' : '');
    if (consumir) t.cond.impulso = false;
  }
  if (D.id === 'sintese' && c(agent, 'traco')) {
    extras.push({ rotulo: 'Fluxo Contínuo', curto: 'Fluxo', valor: 1 });
    if (consumir) t.cond.traco = false;
  }
  if (D.id === 'fratura') {
    if (t.sobretensao === 'vantagem') {
      vantagem = true;
      notas.push('Sobretensão: Vantagem no acerto.');
      if (consumir) declararSobretensao(agent);
    }
    if (t.margemAxioma) {
      axiomaExpandido = true;
      notas.push('Margem de Axioma expandida (10 e 9+).');
      if (consumir) t.margemAxioma = false;
    }
    notas.push(notaFratura);
  }
  if (consumir) setTimeout(() => renderDoutrinaBloco(getActiveAgent()), 0);
  return { extras, vantagem, axiomaExpandido, nota: juntarNotas(notas) };
}

/** Compatibilidade: só os modificadores numéricos do ataque. */
export function modificadoresDeAtaque(agent, opts) { return opcoesDeAtaque(agent, opts).extras; }

/** Dados extras de dano da Doutrina: { expr, rotulo, nota } ou null. */
export function dadosExtrasDeDano(agent, { consumir = false } = {}) {
  const t = turnoDo(agent);
  if (doutrinaAtiva(agent)?.id !== 'fratura') return null;
  const partes = [], notas = [];
  if (t.sobretensao === 'dano') {
    partes.push('+1d4'); notas.push('Sobretensão: +1d4 no dano.');
    if (consumir) declararSobretensao(agent);
  }
  if (instintoDoLimiar(agent) && c(agent, 'alvoFerido')) {
    partes.push('+1d4'); notas.push('Instinto do Limiar: +1d4 contra alvo já ferido na Vida.');
  }
  if (!partes.length) return null;
  return { expr: partes.join(''), rotulo: notas.join(' '), nota: notas.join(' ') };
}

/**
 * Modificadores de Reação da Doutrina ativa.
 * tipo: 'esquivar' | 'aparar' | 'resistir' (resistir a Empurrado/Agarrado).
 */
export function modificadoresDeReacao(agent, tipo = 'aparar') {
  const t = turnoDo(agent);
  const D = doutrinaAtiva(agent);
  const out = [];
  if (!D) return out;
  if (D.id === 'eixo' && tipo === 'resistir' && !c(agent, 'isolado')) out.push({ rotulo: 'Base Firme', curto: 'Base', valor: 1 });
  if (D.id === 'fio' && tipo === 'aparar') {
    if (c(agent, 'cercado')) out.push({ rotulo: 'Guarda Estreita', curto: 'Guarda', valor: -1 });
    else if (c(agent, 'duelo')) out.push({ rotulo: 'Linha de Duelo', curto: 'Duelo', valor: 1 });
  }
  if (D.id === 'egide' && tipo !== 'resistir' && c(agent, 'parado') && !c(agent, 'multiAtaque')) {
    out.push({ rotulo: 'Ângulo Fechado', curto: 'Ângulo', valor: 1 });
  }
  if (D.id === 'contrapeso' && tipo === 'esquivar') out.push({ rotulo: 'Base Plantada', curto: 'Base', valor: -1 });
  if (D.id === 'impulso' && tipo !== 'resistir' && (c(agent, 'parado') || c(agent, 'preso'))) {
    out.push({ rotulo: 'Dependência de Espaço', curto: 'Espaço', valor: -1 });
  }
  if (D.id === 'fratura' && tipo !== 'resistir' && t.sobretensaoPen) {
    out.push({ rotulo: 'Sobretensão', curto: 'Sobret.', valor: instintoDoLimiar(agent) ? -1 : -2 });
  }
  return out;
}

function notaDeReacao(agent, tipo) {
  const D = doutrinaAtiva(agent);
  const t = turnoDo(agent);
  const notas = [];
  if (!D) return '';
  if (D.id === 'egide') {
    if (t.muralha) notas.push('Muralha Paciente: a primeira reação até o seu próximo turno custa 0 FA; o inimigo que falhar o ataque (ou acertar com Atrito) fica Vulnerável até o fim da rodada.');
    if (refinoValendo(agent, 'egide')) notas.push(q => fluidez(q) ? 'Resiliência da Muralha: Fluidez — se a reação teve sucesso, recupere 5 de Barreira Mágica (se possuir) ou receba Difração contra o próximo dano até o fim da rodada.' : '');
  }
  if (D.id === 'fio' && tipo === 'aparar' && refinoValendo(agent, 'fio') && c(agent, 'duelo') && !c(agent, 'cercado')) {
    notas.push('Desarme de Ritmo (1×/turno): se venceu o Aparar no 1v1, imponha −2 na próxima Reação dele nesta rodada ou retire 1 FA dele no próximo turno.');
  }
  if (D.id === 'contrapeso' && tipo === 'aparar') notas.push('Carga de Retorno: se aparou com sucesso, marque "Impulso acumulado".');
  if (D.id === 'fratura' && tipo !== 'resistir') notas.push(notaFratura);
  return juntarNotas(notas);
}

/** Junta notas fixas e notas que dependem da qualidade da rolagem. */
function juntarNotas(notas) {
  if (!notas.some(n => typeof n === 'function')) return notas.filter(Boolean).join(' ');
  return q => notas.map(n => typeof n === 'function' ? n(q) : n).filter(Boolean).join(' ');
}

function declararSobretensao(agent) {
  const t = turnoDo(agent);
  t.sobretensao = '';
  t.sobretensaoPen = true;
  const pen = instintoDoLimiar(agent) ? '−1' : '−2';
  ctx.toast?.(`Sobretensão: entregue 1 Fonte de Dissonância ao Guia Mestre. ${pen} em todas as Reações até o início do seu próximo turno.`, '');
}

/* ═════════ Bloco "Doutrina" ═════════ */
export function renderDoutrinaBloco(agent) {
  const root = $('#doutrina-root');
  const head = $('#doutrina-val');
  if (!root || !agent) return;
  const ds  = doutrinasAdquiridas(agent);
  const at  = doutrinaAtiva(agent);
  if (head) head.textContent = at ? curto(at.nome).toUpperCase() : (ds.length ? 'NENHUMA ATIVA' : '—');

  if (!ds.length) {
    const pd = agent.devDesenvolvimento || 0;
    root.innerHTML = `
      <p class="dout-vazio">Nenhuma Doutrina de Combate. A primeira é grátis e libera com
        <b>${DOUTRINA_PRIMEIRA_PD} PD</b> acumulados (você tem ${pd}). Escolha no cartão Desenvolvimento, aba Status.</p>
      ${htmlReacoes(agent)}`;
    return;
  }

  const botoes = ds.map(d => {
    const D = doutrina(d.id);
    return `<button class="dout-tab${at?.id === d.id ? ' active' : ''}" data-act="ativar" data-id="${d.id}">
      ${esc(curto(D.nome))}${d.refinada ? ' <small>+Ref.</small>' : ''}</button>`;
  }).join('');

  root.innerHTML = `
    <div class="dout-tabs">
      ${botoes}
      <button class="dout-tab dout-tab--off${!at ? ' active' : ''}" data-act="ativar" data-id="">Nenhuma</button>
      <span class="dout-troca">Trocar em combate: ${esc(TROCA_DOUTRINA)} · 1 Manobra por ação · RD de fontes diferentes não acumula</span>
    </div>
    ${at ? htmlAtiva(agent, at) : '<p class="dout-vazio">Nenhuma Doutrina ativa: Princípio, Manobra, Fragilidade e Refinamento não valem agora.</p>'}
    ${htmlReacoes(agent)}`;
}

/** Resumo do que está valendo agora (ataque, reações, dano). */
function htmlAgora(agent) {
  const fmt = l => l.map(m => `${m.rotulo} ${m.valor > 0 ? '+' : ''}${m.valor}`).join(', ');
  const a = opcoesDeAtaque(agent);
  const partes = [];
  if (a.extras.length) partes.push(`Ataque: ${fmt(a.extras)}`);
  if (a.vantagem) partes.push('Ataque com Vantagem');
  if (a.axiomaExpandido) partes.push('Axioma 10 e 9+');
  const esq = modificadoresDeReacao(agent, 'esquivar'), apa = modificadoresDeReacao(agent, 'aparar');
  if (esq.length) partes.push(`Esquivar: ${fmt(esq)}`);
  if (apa.length) partes.push(`Aparar: ${fmt(apa)}`);
  const dano = dadosExtrasDeDano(agent);
  if (dano) partes.push(`Dano ${dano.expr}`);
  const D = doutrinaAtiva(agent);
  const frag = D?.id === 'eixo' && c(agent, 'isolado') ? 'Ângulos Abertos: contra um inimigo isolado, esta Doutrina não dá nenhum benefício.'
    : D?.id === 'sintese' && !c(agent, 'traco') ? 'Dependência Híbrida: sem Traço, Diretriz de Drone ou módulo ativo neste turno, a Síntese não dá benefício.'
    : '';
  const alerta = frag ? `<p class="dout-alerta">${esc(frag)}</p>` : '';
  return alerta + (partes.length
    ? `<p class="dout-agora">Valendo agora: ${esc(partes.join(' · '))}</p>`
    : '<p class="dout-agora dout-agora--nada">Nenhum modificador automático valendo agora.</p>');
}

function htmlAtiva(agent, D) {
  const t = turnoDo(agent);
  const refinada = doutrinasAdquiridas(agent).find(d => d.id === D.id)?.refinada;

  /* Condições do turno */
  const conds = (CONDICOES[D.id] || []).map(([k, rot, dica]) => `
    <label class="dout-check"><input type="checkbox" data-act="cond" data-k="${k}" ${t.cond[k] ? 'checked' : ''}>
      ${esc(rot)} <small>(${esc(dica)})</small></label>`).join('');

  /* Extras automáticos por escola */
  let auto = '';
  if (D.id === 'impulso') auto = '<p class="dout-auto">✓ Iniciativa: penalidade de Peso reduzida em 1 (máximo +1) — já somada no bloco Iniciativa.</p>';
  if (D.id === 'fratura') {
    const chip = (v, txt) => `<button class="dev-chip${t.sobretensao === v ? ' active' : ''}" data-act="sobret" data-v="${v}">${txt}</button>`;
    const lim = noLimiar(agent);
    auto = `
      <div class="dout-linha"><span class="dout-rot">Sobretensão (próximo ataque)</span>
        <div class="dev-chips">${chip('', 'Não declarar')}${chip('vantagem', 'Vantagem no acerto')}${chip('dano', '+1d4 no dano')}</div></div>
      ${refinoValendo(agent, 'fratura') ? `<p class="${lim ? 'dout-alerta dout-alerta--on' : 'dout-auto'}">${lim
          ? '✦ No limiar: Sobretensão custa só −1 nas Reações; +1d4 contra alvo já ferido na Vida (marque abaixo).'
          : 'Instinto do Limiar: vale com a Barreira zerada, Vida na metade ou menos, ou Corrupção/Tensão em 6+.'}</p>` : ''}
      ${t.margemAxioma ? `<p class="dout-alerta dout-alerta--on">✦ Próximo golpe nesta cena: margem de Axioma 10 e 9+
        <button class="dev-ghost" data-act="margem-off">Descartar</button></p>` : ''}`;
  }
  if (D.id === 'egide' && t.muralha) auto = '<p class="dout-alerta dout-alerta--on">✦ Muralha Paciente ativa até o início do seu próximo turno.</p>';

  /* Manobra: arma escolhida + botões */
  const armas = (agent.equipment || []).filter(e => temDado(e.damage));
  if (t.armaManobra && !armas.some(w => w.id === t.armaManobra)) t.armaManobra = '';
  const arma = armas.find(w => w.id === t.armaManobra) || armas[0];
  const selArma = `<select class="dout-select" data-act="arma-manobra">
      ${armas.length ? '' : '<option value="">Sem armas com dano no Arsenal</option>'}
      ${armas.map(w => `<option value="${esc(w.id)}" ${w.id === arma?.id ? 'selected' : ''}>${esc(w.name || 'Arma')}</option>`).join('')}
    </select>`;
  const dis = armas.length ? '' : 'disabled';
  const b = (acao, txt, semArma = false) => `<button class="dev-buy" data-act="manobra" data-m="${acao}" ${semArma ? '' : dis}>${esc(txt)}</button>`;
  const mec = arma ? descreverArma(arma).mec : null;
  const botoes = {
    eixo:       b('ataque', 'Rolar Varredura de Contenção') + b('dano2', 'Dano do 2º alvo (só o dado)'),
    fio:        b('ataque', 'Rolar Toque Cirúrgico'),
    egide:      `<button class="dev-buy" data-act="muralha">${t.muralha ? 'Encerrar Muralha Paciente' : 'Ativar Muralha Paciente'}</button>`,
    contrapeso: (mec !== 'mec' && mec !== 'bal' ? b('quebra', 'Rolar Quebra de Guarda') + b('quebraDano', 'Dano (+1d4 contra Barreira)') : '')
              + (mec !== 'cac' ? b('fogo', 'Rolar Fogo de Resposta') : ''),
    impulso:    b('ataque', 'Rolar Assalto em Trânsito') + b('danoImpulso', 'Dano (+1d4)'),
    sintese:    b('ataque', 'Rolar Cadência Integrada'),
    fratura:    b('ataque', `Rolar ${D.manobra.nome}`),
  }[D.id];
  const precisaArma = D.id !== 'egide';

  return `
    <div class="dout-card dout-card--${D.id}">
      ${htmlAgora(agent)}
      ${conds ? `<div class="dout-sec dout-sec--cond"><p class="dout-sec__t">Condições do turno <small>marque o que vale agora</small></p>${conds}</div>` : ''}
      <div class="dout-sec">
        <p class="dout-sec__t">Princípio — ${esc(D.principio.nome)} <small>(passivo enquanto ativa)</small></p>
        <p class="dout-sec__x">${esc(D.principio.texto)}</p>
        ${auto}
      </div>
      <div class="dout-sec">
        <p class="dout-sec__t">Manobra — ${esc(D.manobra.nome)} <small>Custo: ${esc(D.manobra.custo)}${D.manobra.duracao ? ` | Duração: ${esc(D.manobra.duracao)}` : ''} | Recarga: ${esc(D.manobra.recarga)}</small></p>
        <p class="dout-sec__x">${esc(D.manobra.texto)}</p>
        <div class="dout-linha">${precisaArma ? selArma : ''}${botoes}</div>
      </div>
      <div class="dout-sec dout-sec--frag">
        <p class="dout-sec__t">Fragilidade — ${esc(D.fragilidade.nome)} <small>(em vigor enquanto ativa)</small></p>
        <p class="dout-sec__x">${esc(D.fragilidade.texto)}</p>
      </div>
      <div class="dout-sec${refinada ? '' : ' dout-sec--off'}">
        <p class="dout-sec__t">Refinamento — ${esc(D.refinamento.nome)}
          <small>${refinada ? 'adquirido' : `não adquirido · ${CUSTO_REF_DOUTRINA} PD no cartão Desenvolvimento`}</small></p>
        <p class="dout-sec__x">${esc(D.refinamento.texto)}</p>
      </div>
    </div>`;
}

/* Reações rápidas com os modificadores da Doutrina */
function htmlReacoes(agent) {
  const D = doutrinaAtiva(agent);
  const t = turnoDo(agent);
  const btn = (tipo, form, nome) => {
    const soma = modificadoresDeReacao(agent, tipo).reduce((n, m) => n + m.valor, 0);
    const v = calcSkillMod(agent, form) + soma;
    return `<button class="dout-reacao" data-act="reacao" data-tipo="${tipo}" data-formula="${form}" data-nome="${esc(nome)}">
       ${esc(nome)} <b>${v >= 0 ? '+' : ''}${v}</b></button>`;
  };
  const extras = [];
  if (D?.id === 'egide' && temProficienciaDaForma(agent, 'Oficial de Comando')) extras.push(btn('aparar', 'pre_ins', 'Aparar disparo · Agilidade'));
  if (D?.id === 'sintese' && refinoValendo(agent, 'sintese') && c(agent, 'concentracao')) {
    extras.push(btn('aparar', 'raz', 'Aparar · Razão'), btn('aparar', 'ins', 'Aparar · Instinto'));
  }
  if (D?.id === 'eixo' && !c(agent, 'isolado')) extras.push(btn('resistir', 'fis', 'Resistir a Empurrado/Agarrado · Força'));
  const pen = t.sobretensaoPen && D?.id === 'fratura';
  return `
    <div class="dout-reacoes">
      ${pen ? `<p class="dout-alerta">Sobretensão: ${instintoDoLimiar(agent) ? '−1' : '−2'} em todas as Reações até o início do seu próximo turno</p>` : ''}
      <span class="dout-rot">Reações <small>(os modificadores da Doutrina já entram no valor)</small>
        ${D ? '<button class="dev-ghost dout-novo-turno" data-act="novo-turno" title="Limpa as condições e efeitos que duram só um turno">Novo turno</button>' : ''}</span>
      ${btn('esquivar', 'pre_ins', 'Esquivar · Agilidade')}
      ${btn('aparar', 'pre_fis', 'Aparar · Redirecionamento')}
      ${btn('aparar', 'fis', 'Aparar com Escudo · Força')}
      ${extras.join('')}
    </div>`;
}

/* ═════════ Eventos do bloco ═════════ */
function onChange(e) {
  const a = getActiveAgent();
  if (!a) return;
  const el = e.target;
  const T = turnoDo(a);
  if (el.dataset.act === 'cond') {
    T.cond[el.dataset.k] = el.checked;
    // "Duelo" e "cercado" (Fio) não valem juntos
    if (el.checked && el.dataset.k === 'duelo') T.cond.cercado = false;
    if (el.checked && el.dataset.k === 'cercado') T.cond.duelo = false;
    return renderDoutrinaBloco(a);
  }
  if (el.dataset.act === 'arma-manobra') { T.armaManobra = el.value; renderDoutrinaBloco(a); }
}

function onClick(e) {
  const t = e.target.closest('[data-act]');
  if (!t || t.disabled || t.tagName === 'SELECT' || t.tagName === 'INPUT') return;
  const a = getActiveAgent();
  if (!a) return;
  const T = turnoDo(a);
  switch (t.dataset.act) {
    case 'ativar': {
      const id = t.dataset.id;
      if ((a.doutrinaAtiva || '') === id) return;
      a.doutrinaAtiva = id;
      saveAgent(a);
      T.sobretensao = ''; T.muralha = false;
      ctx.toast?.(id ? `${doutrina(id).nome} ativa — em combate, trocar custa ${TROCA_DOUTRINA}.` : 'Nenhuma Doutrina ativa.', 'success');
      return ctx.onChange ? ctx.onChange(a) : renderDoutrinaBloco(a);   // Iniciativa e Arsenal mudam junto
    }
    case 'sobret':     T.sobretensao = t.dataset.v; return renderDoutrinaBloco(a);
    case 'margem-off': T.margemAxioma = false; return renderDoutrinaBloco(a);
    case 'muralha':
      T.muralha = !T.muralha;
      if (T.muralha) ctx.toast?.('Muralha Paciente (1 FA): a primeira reação até o seu próximo turno custa 0 FA.', 'success');
      return renderDoutrinaBloco(a);
    case 'novo-turno':
      DO_TURNO.forEach(k => { T.cond[k] = false; });
      T.sobretensaoPen = false; T.muralha = false; T.sobretensao = '';
      ctx.toast?.('Novo turno: condições e penalidades do turno anterior limpas.', 'success');
      return renderDoutrinaBloco(a);
    case 'reacao':  return rolarReacao(a, t.dataset.tipo, t.dataset.formula, t.dataset.nome);
    case 'manobra': return rolarManobra(a, t.dataset.m);
  }
}

function rolarReacao(a, tipo, formula, nome) {
  rollSkill(nome, formula, {
    rotulo: `Reação — ${nome}`,
    extras: modificadoresDeReacao(a, tipo),
    nota: notaDeReacao(a, tipo),
  });
}

/* ── Dano de uma arma do Arsenal com Progressão, Proficiência e extras da Doutrina ── */
function rolarDanoArma(a, w, { rotulo, extraExpr = '', nota = '', soDado = false } = {}) {
  const base = somarDadosBase(w.damage, calcProgressao(a).dadosDanoExtra);
  const attr = w.weaponAttr || 'fis';
  if (soDado) {
    const dados = (base.match(/\d+\s*d\s*\d+/gi) || []).join('+') || base;
    return rollWeapon(`${w.name || 'Arma'} — ${rotulo}`, dados, 0, '', 0, { semAtributo: true, nota });
  }
  const dout = dadosExtrasDeDano(a, { consumir: true });
  const prof = bonusDeProficiencia(a, w);
  rollWeapon(`${w.name || 'Arma'} — ${rotulo}`, `${base}${extraExpr}${dout ? dout.expr : ''}`, a.attrs[attr] ?? 0, attr.toUpperCase(), w.weaponBonus || 0, {
    nota: [nota, dout?.nota].filter(Boolean).join(' '),
    extras: prof ? [{ rotulo: `Proficiência (${prof.tipo})`, curto: prof.tipo, valor: prof.valor }] : [],
  });
}

function rolarManobra(a, acao) {
  const D = doutrinaAtiva(a);
  if (!D) return;
  const T = turnoDo(a);
  const w = (a.equipment || []).find(x => x.id === T.armaManobra) || (a.equipment || []).find(x => temDado(x.damage));
  if (!w) return;
  const attr = w.weaponAttr || 'fis';
  const nome = w.name || 'Arma';
  const atk = (rotulo, nota, extra = {}) => {
    const op = opcoesDeAtaque(a, { consumir: true });
    rollAttack(nome, a.attrs[attr] ?? 0, attr.toUpperCase(), w.attackBonus || 0, {
      ...op, ...extra, rotulo: `${nome} — ${rotulo}`, nota: juntarNotas([nota, op.nota]),
    });
  };

  switch (D.id) {
    case 'eixo':
      if (acao === 'dano2') return rolarDanoArma(a, w, { rotulo: 'Varredura (2º alvo)', soDado: true, nota: 'Varredura de Contenção: o 2º alvo sofre apenas o dado da arma, sem atributo.' });
      return atk('Varredura de Contenção', juntarNotas([
        'Até dois alvos: o 1º sofre dano completo (botão de dano da arma); o 2º, só o dado. Nenhum alvo atingido faz Ataque de Oportunidade contra você até o início do seu próximo turno.',
        q => refinoValendo(a, 'eixo') && fluidez(q) ? 'Quebra de Formação: Fluidez — force um alvo atingido a teste de Força (ND 15) ou Desarmado/Empurrado (1 Zona).' : '',
      ]));
    case 'fio':
      return atk('Toque Cirúrgico', q => fluidez(q)
        ? 'Fluidez: ignora 2 pontos de RD (ou +1d4 contra Barreira Mágica) e aplica Exposto até o fim da rodada.'
        : 'Toque Cirúrgico: o efeito extra exige acerto com Fluidez.');
    case 'contrapeso':
      if (acao === 'quebraDano') return rolarDanoArma(a, w, { rotulo: 'Quebra de Guarda (dano)', extraExpr: '+1d4', nota: 'Quebra de Guarda: +1d4 contra Barreiras Mágicas (sem Barreira, ignore o 1d4 extra).' });
      if (acao === 'fogo') return atk('Fogo de Resposta', 'Reação Global (1 FA): dispara de volta contra o atirador sem penalidade de distância.');
      return atk('Quebra de Guarda', 'Se acertar: +1d4 contra Barreiras Mágicas e o alvo faz Força (ND 15) ou fica Empurrado (1 Zona).');
    case 'impulso':
      if (acao === 'danoImpulso') return rolarDanoArma(a, w, { rotulo: 'Assalto em Trânsito (dano)', extraExpr: '+1d4', nota: 'Impacto cinético do avanço: +1d4.' });
      return atk('Assalto em Trânsito', juntarNotas([
        'Move-se até uma Zona Média sem gastar FA de deslocamento e ataca em qualquer ponto do trajeto; o dano soma +1d4.',
        refinoValendo(a, 'impulso') ? 'Rebote Tático (1×/turno): se acertou após trocar de Zona, recue para uma Zona Adjacente livre ou assuma Cobertura como Ação Livre.' : '',
      ]));
    case 'sintese':
      return atk('Cadência Integrada', 'Com Traço (1 FA): −1 no recurso do Traço (mínimo 1) e Focado até o próximo turno. Com Diretriz de Drone: sem desconto, mas Focado até o próximo turno.');
    case 'fratura':
      return atk(D.manobra.nome, q => {
        if (q.cls === 'atrito') {
          T.margemAxioma = true;
          setTimeout(() => renderDoutrinaBloco(getActiveAgent()), 0);
          return 'Atrito: se acertou, o alvo faz Resistência Mental (ND 15) ou fica Intimidado, e seu próximo golpe nesta cena tem margem de Axioma 10 e 9+ (já marcado; descarte se errou).';
        }
        return 'Ignora bônus defensivos de Doutrinas e de Cobertura comum do alvo.';
      });
  }
}

/* ═════════ Assinatura de Perfil (linha da arma no Arsenal) ═════════ */

/** Chip da Assinatura ao lado do nome da arma. */
export function htmlChipAssinatura(agent, item) {
  const s = assinaturaDaArma(agent, item);
  if (!s.perfil) return `<button class="sig-chip sig-chip--nd" data-sig="${esc(item.id)}" title="Defina o Perfil da arma">◆ Perfil?</button>`;
  const cls = s.liberada ? (s.via === 'familiaridade' ? ' sig-chip--fam' : '') : ' sig-chip--off';
  const tit = s.liberada ? `Assinatura liberada ${s.via === 'familiaridade' ? `pela Familiaridade com ${s.perfil}` : `(${s.formas.join(', ')})`}` : s.motivo;
  return `<button class="sig-chip${cls}" data-sig="${esc(item.id)}" title="${esc(tit)}">${s.liberada ? '◆' : '🔒'} ${esc(s.assinatura.manobra)}</button>`;
}

export function assinaturaAberta() { return sigAberta; }
export function alternarAssinatura(id) { sigAberta = sigAberta === id ? null : id; }

/** Painel da Assinatura (abaixo da linha da arma). */
export function htmlPainelAssinatura(agent, item) {
  const s = assinaturaDaArma(agent, item);
  const w = s.arma;
  const sel = (campo, valor, opcoes) => `<select class="sig-select" data-sig-campo="${campo}">
      <option value="">—</option>${opcoes.map(([v, t]) => `<option value="${esc(v)}" ${v === valor ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select>`;
  const ficha = `
    <div class="sig-ficha">
      <label>Perfil ${sel('profile', w.perfil, PERFIS.map(p => [p, p]))}</label>
      <label>Classe ${sel('weaponClass', w.classe, Object.entries(CLASSES))}</label>
      <label>Tipo de dano ${sel('damageType', w.tipo, TIPOS_DANO.map(t => [t, t]))}</label>
      <span class="sig-ficha__nota">${w.alcance ? 'Módulo Alcance ✓' : 'Sem módulo Alcance'} · ${w.mec === 'cac' ? 'corpo-a-corpo' : w.mec === 'mec' ? 'disparo mecânico' : w.mec === 'bal' ? 'disparo balístico' : 'mecanismo ?'}</span>
    </div>`;
  if (!s.perfil) {
    return `<div class="sig-painel">${ficha}<p class="sig-motivo">${esc(s.motivo)}</p></div>`;
  }

  const A = s.assinatura;
  const formasTxt = [agent.formaPrimaria, agent.formaSecundaria].filter(Boolean)
    .map(f => `${f}: ${PROFICIENCIA_FORMA[f]?.armas || '—'}`).join(' | ');
  const status = s.liberada
    ? `<p class="sig-ok">✓ Liberada ${s.via === 'familiaridade' ? `pela Familiaridade de Perfil Extra (${esc(s.perfil)})` : `pela Proficiência de ${esc(s.formas.join(' e '))}`}</p>`
    : `<p class="sig-motivo">🔒 ${esc(s.motivo)}${formasTxt ? `<br><small>${esc(formasTxt)}</small>` : ''}</p>`;
  const dis = s.liberada ? '' : 'disabled';
  const b = (acao, txt) => `<button class="dev-buy" data-sig-rolar="${acao}" ${dis}>${esc(txt)}</button>`;
  const botoes = {
    'Lâmina':   b('ataque', 'Rolar Corte de Abertura'),
    'Haste':    b('ataque', 'Rolar Varredura de Alcance'),
    'Maça':     b('ataque', 'Rolar Quebra-Guarda'),
    'Punho':    b('ataque', 'Rolar Combinação Curta') + b('punho2', 'Golpe secundário (1d4 Impacto)'),
    'Flexível': b('ataque', 'Rolar Enlace'),
    'Cano':     b('duplo', 'Duplo Disparo — ataque (−1)') + b('duploDano', 'Duplo Disparo — dano (+1d4)') + b('supressao', 'Supressão'),
    'Arco':     b('ataque', 'Rolar Tensão Crítica'),
    'Defesa':   b('interceptar', 'Interceptar (Aparar · Força)') + b('ataque', 'Rolar Aríete'),
  }[s.perfil];

  return `
    <div class="sig-painel">
      <p class="sig-tit">◆ ${esc(A.manobra)} <small>${esc(s.perfil)} · ${esc(A.foco)} · Custo: ${esc(A.custo)} | Recarga: ${esc(A.recarga)}</small></p>
      <p class="sig-efeito">${esc(A.efeito)}</p>
      ${status}
      <div class="sig-botoes">${botoes}</div>
      <details class="sig-det"><summary>Dados da arma (para checar a proficiência)</summary>${ficha}</details>
    </div>`;
}

/** Executa um botão do painel de Assinatura. */
export function rolarAssinatura(agent, item, acao, { dano } = {}) {
  const s = assinaturaDaArma(agent, item);
  if (!s.liberada) return ctx.toast?.(s.motivo, 'error');
  const A = s.assinatura;
  const attr = item.weaponAttr || 'fis';
  const val  = agent.attrs[attr] ?? 0;
  const nome = item.name || 'Arma';
  const atk = (rotulo, opts = {}) => {
    const op = opcoesDeAtaque(agent, { consumir: true });
    rollAttack(nome, val, attr.toUpperCase(), item.attackBonus || 0, {
      rotulo: `${nome} — ${rotulo}`,
      extras: [...op.extras, ...(opts.extras || [])],
      vantagem: op.vantagem,
      axiomaExpandido: op.axiomaExpandido || !!opts.axiomaExpandido,
      nota: juntarNotas([opts.nota ?? A.efeito, op.nota]),
    });
  };

  switch (acao) {
    case 'ataque':
      if (s.perfil === 'Maça') return atk(A.manobra, { nota: q => `O alvo sofre −2 na reação Aparar.${fluidez(q) ? ' Fluidez: em acerto, aplica Desnorteado por 1 turno.' : ''}` });
      if (s.perfil === 'Arco') return atk(A.manobra, { axiomaExpandido: true });
      if (s.perfil === 'Defesa') return atk('Aríete', { nota: 'Aríete: se acertou após mover-se para Zona Adjacente, o alvo faz teste de Força (ND 15) ou fica Vulnerável e Empurrado.' });
      return atk(A.manobra);
    case 'punho2':
      return rollWeapon(`${nome} — Golpe secundário`, '1d4', 0, '', 0, { semAtributo: true, nota: 'Combinação Curta: dano de Impacto, sem somar atributo.' });
    case 'duplo':
      return atk('Duplo Disparo', { extras: [{ rotulo: 'Recuo', valor: -1 }], nota: 'Duplo Disparo: −1 no acerto pelo recuo; +1d4 no dano. Gasta 2 Cargas extras.' });
    case 'duploDano': {
      const extra = dadosExtrasDeDano(agent, { consumir: true });
      const prof = bonusDeProficiencia(agent, item);
      return rollWeapon(`${nome} — Duplo Disparo (dano)`, `${dano || item.damage}+1d4${extra ? extra.expr : ''}`, val, attr.toUpperCase(), item.weaponBonus || 0, {
        nota: ['Duplo Disparo: +1d4 no dano.', extra?.nota].filter(Boolean).join(' '),
        extras: prof ? [{ rotulo: `Proficiência (${prof.tipo})`, curto: prof.tipo, valor: prof.valor }] : [],
      });
    }
    case 'supressao':
      return ctx.toast?.('Supressão: sem dano. O alvo no alcance sofre −2 em ataques e Concentração até o próximo turno dele, salvo se buscar Cobertura. Gasta 2 Cargas extras.', 'success');
    case 'interceptar':
      return rollSkill('Força', 'fis', { rotulo: `${nome} — Interceptar (Aparar)`, extras: modificadoresDeReacao(agent, 'aparar'), nota: juntarNotas(['Interceptar: realiza Aparar no lugar de um aliado em Zona Adjacente.', notaDeReacao(agent, 'aparar')]) });
  }
}

/** Salva um campo estrutural da arma (Perfil, Classe, Tipo) escolhido no painel. */
export function salvarCampoArma(agent, itemId, campo, valor) {
  const it = (agent.equipment || []).find(e => e.id === itemId);
  if (!it) return;
  it[campo] = valor;
  if (campo === 'profile' && valor) it.mechanism = valor === 'Cano' ? 'bal' : valor === 'Arco' ? 'mec' : 'cac';
  saveAgent(agent);
}

export { descreverArma };
