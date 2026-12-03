/* ══════════════════════════════════════════════════════
   DOUTRINAS & ASSINATURAS — interface da aba Perícias
   · Bloco "Doutrina": alternar a Doutrina ativa, efeitos do Princípio
     aplicados nas rolagens, Reações rápidas e rolagem da Manobra.
   · Assinatura de Perfil de cada arma do Arsenal (liberada pela
     Proficiência da Forma ou pelo Instinto de Sobrevivência do Ardil).
   As regras ficam em doutrinas.js; a compra fica no cartão Desenvolvimento.
══════════════════════════════════════════════════════ */

import { getActiveAgent, saveAgent, calcSkillMod } from './state.js';
import { rollAttack, rollSkill, rollWeapon } from './dice.js';
import {
  DOUTRINAS, doutrina, doutrinasAdquiridas, doutrinaAtiva, refinoValendo, instintoDeSobrevivencia,
  assinaturaDaArma, descreverArma, PERFIS, CLASSES, TIPOS_DANO, PROFICIENCIA_FORMA, bonusDeProficiencia,
  TROCA_DOUTRINA, DOUTRINA_PRIMEIRA_PD, CUSTO_REF_DOUTRINA,
} from './doutrinas.js';

const $ = (sel, root = document) => root.querySelector(sel);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const temDado = s => /\d+d\d+/i.test(s || '');

let ctx = { toast: () => {}, onChange: null };

/* Estado do turno (só nesta tela; não vai para a ficha) */
let turno = { agenteId: null, comprometimento: '', comprometido: false, parado: false, armaManobra: '' };
let sigAberta = null;   // id do item do Arsenal com o painel de Assinatura aberto

function turnoDo(agent) {
  if (turno.agenteId !== agent.id) {
    turno = { agenteId: agent.id, comprometimento: '', comprometido: false, parado: false, armaManobra: '' };
    sigAberta = null;
  }
  return turno;
}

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

/* ═════════ Modificadores usados pelas rolagens do Arsenal ═════════ */

/** Modificadores de ataque da Doutrina. Com `consumir`, gasta o Comprometimento de acerto. */
export function modificadoresDeAtaque(agent, { consumir = false } = {}) {
  const t = turnoDo(agent);
  const out = [];
  if (instintoDeSobrevivencia(agent)) out.push({ rotulo: 'Instinto de Sobrevivência', curto: 'Instinto', valor: 1 });
  if (doutrinaAtiva(agent)?.id === 'agitacao' && t.comprometimento === 'acerto') {
    out.push({ rotulo: 'Comprometimento', curto: 'Compr.', valor: 2 });
    if (consumir) declararComprometido(agent);
  }
  return out;
}

/** Dados extras de dano da Doutrina. Com `consumir`, gasta o Comprometimento de dano. */
export function dadosExtrasDeDano(agent, { consumir = false } = {}) {
  const t = turnoDo(agent);
  if (doutrinaAtiva(agent)?.id === 'agitacao' && t.comprometimento === 'dano') {
    if (consumir) declararComprometido(agent);
    return { expr: '+1d4', rotulo: 'Comprometimento +1d4' };
  }
  return null;
}

/** Modificadores de Reação (Aparar / Esquivar). */
export function modificadoresDeReacao(agent) {
  const t = turnoDo(agent);
  const out = [];
  if (doutrinaAtiva(agent)?.id === 'serenidade' && t.parado) out.push({ rotulo: 'Centro Imóvel', curto: 'Centro', valor: 1 });
  if (instintoDeSobrevivencia(agent)) out.push({ rotulo: 'Instinto de Sobrevivência', curto: 'Instinto', valor: 1 });
  if (t.comprometido) out.push({ rotulo: 'Comprometimento', curto: 'Compr.', valor: -2 });
  return out;
}

function declararComprometido(agent) {
  const t = turnoDo(agent);
  t.comprometimento = '';
  t.comprometido = true;
  ctx.toast?.('Comprometimento: −2 em todas as Reações até o início do seu próximo turno.', '');
  setTimeout(() => renderDoutrinaBloco(getActiveAgent()), 0);
}

/* ═════════ Bloco "Doutrina" ═════════ */
export function renderDoutrinaBloco(agent) {
  const root = $('#doutrina-root');
  const head = $('#doutrina-val');
  if (!root || !agent) return;
  const t   = turnoDo(agent);
  const ds  = doutrinasAdquiridas(agent);
  const at  = doutrinaAtiva(agent);
  if (head) head.textContent = at ? at.nome.replace('Doutrina d', 'D').toUpperCase() : (ds.length ? 'NENHUMA ATIVA' : '—');

  if (!ds.length) {
    const pd = agent.devDesenvolvimento || 0;
    root.innerHTML = `
      <p class="dout-vazio">Nenhuma Doutrina de Combate. A Primeira Escola de Doutrina é grátis e libera com
        <b>${DOUTRINA_PRIMEIRA_PD} PD</b> acumulados (você tem ${pd}). Escolha no cartão Desenvolvimento, aba Status.</p>
      ${htmlReacoes(agent)}`;
    return;
  }

  const botoes = ds.map(d => {
    const D = doutrina(d.id);
    return `<button class="dout-tab${at?.id === d.id ? ' active' : ''}" data-act="ativar" data-id="${d.id}">
      ${esc(D.nome.replace('Doutrina d', 'D'))}${d.refinada ? ' <small>+Ref.</small>' : ''}</button>`;
  }).join('');

  root.innerHTML = `
    <div class="dout-tabs">
      ${botoes}
      <button class="dout-tab dout-tab--off${!at ? ' active' : ''}" data-act="ativar" data-id="">Nenhuma</button>
      <span class="dout-troca">Trocar/Ativar: ${esc(TROCA_DOUTRINA)}</span>
    </div>
    ${at ? htmlAtiva(agent, at) : '<p class="dout-vazio">Nenhuma Doutrina ativa: o Princípio, a Manobra e o Refinamento não valem agora.</p>'}
    ${htmlReacoes(agent)}`;
}

function htmlAtiva(agent, D) {
  const t = turnoDo(agent);
  const refinada = doutrinasAdquiridas(agent).find(d => d.id === D.id)?.refinada;
  const refOn = refinoValendo(agent, D.id);

  /* Efeitos automáticos do Princípio */
  let auto = '';
  if (D.id === 'agitacao') {
    const chip = (v, txt) => `<button class="dev-chip${t.comprometimento === v ? ' active' : ''}" data-act="compr" data-v="${v}">${txt}</button>`;
    auto = `
      <p class="dout-auto">✓ Iniciativa: penalidade de Peso reduzida em 1 (máximo +1) — já somada no bloco Iniciativa.</p>
      <div class="dout-linha"><span class="dout-rot">Comprometimento (próximo ataque)</span>
        <div class="dev-chips">${chip('', 'Nenhum')}${chip('acerto', '+2 no acerto')}${chip('dano', '+1d4 no dano')}</div></div>
`;
  } else if (D.id === 'serenidade') {
    auto = `
      <label class="dout-check"><input type="checkbox" data-act="parado" ${t.parado ? 'checked' : ''}>
        Não troquei de Zona neste turno <small>(+1 em Aparar e Esquivar até o próximo turno)</small></label>
      <p class="dout-auto">✓ Fluidez numa reação defensiva bem-sucedida: o atacante fica Vulnerável (aparece no resultado das Reações).</p>`;
  } else if (D.id === 'ardil') {
    const inst = instintoDeSobrevivencia(agent);
    auto = refOn
      ? `<p class="${inst ? 'dout-alerta dout-alerta--on' : 'dout-auto'}">${inst
          ? '✦ Instinto de Sobrevivência ATIVO: +1 em ataques e reações (já aplicado) e Assinatura de qualquer arma.'
          : 'Instinto de Sobrevivência: ativa com a Barreira Mágica zerada (ou Vida abaixo da metade, sem Barreira).'}</p>`
      : '';
  }

  /* Manobra */
  const armas = (agent.equipment || []).filter(e => temDado(e.damage));
  if (turno.armaManobra && !armas.some(w => w.id === turno.armaManobra)) turno.armaManobra = '';
  const selArma = `<select class="dout-select" data-act="arma-manobra">
      ${armas.length ? '' : '<option value="">Sem armas com dano no Arsenal</option>'}
      ${armas.map(w => `<option value="${esc(w.id)}" ${w.id === turno.armaManobra ? 'selected' : ''}>${esc(w.name || 'Arma')}</option>`).join('')}
    </select>`;
  const rolarManobra = D.manobra.ataque
    ? `<div class="dout-linha">${selArma}<button class="dev-buy" data-act="manobra" ${armas.length ? '' : 'disabled'}>Rolar ${esc(D.manobra.nome)}</button></div>`
    : `<div class="dout-linha"><button class="dev-buy" data-act="finta" data-pericia="engano">Rolar Engano</button>
         <button class="dev-buy" data-act="finta" data-pericia="prestidigitacao">Rolar Prestidigitação</button></div>`;

  return `
    <div class="dout-card dout-card--${D.id}">
      <p class="dout-foco">${esc(D.foco)}</p>
      <div class="dout-sec">
        <p class="dout-sec__t">Princípio — ${esc(D.principio.nome)} <small>(passivo enquanto ativa)</small></p>
        <p class="dout-sec__x">${esc(D.principio.texto)}</p>
        ${auto}
      </div>
      <div class="dout-sec">
        <p class="dout-sec__t">Manobra — ${esc(D.manobra.nome)} <small>Custo: ${esc(D.manobra.custo)} | Recarga: ${esc(D.manobra.recarga)}</small></p>
        <p class="dout-sec__x">${esc(D.manobra.texto)}</p>
        ${rolarManobra}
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
  const mods = modificadoresDeReacao(agent);
  const soma = mods.reduce((n, m) => n + m.valor, 0);
  const txt  = mods.length ? mods.map(m => `${m.rotulo} ${m.valor > 0 ? '+' : ''}${m.valor}`).join(' · ') : 'sem modificadores de Doutrina';
  const btn = (key, form, nome) =>
    `<button class="dout-reacao" data-act="reacao" data-skill="${key}" data-formula="${form}" data-nome="${esc(nome)}">
       ${esc(nome)} <b>${calcSkillMod(agent, form) + soma >= 0 ? '+' : ''}${calcSkillMod(agent, form) + soma}</b></button>`;
  const t = turnoDo(agent);
  return `
    <div class="dout-reacoes">
      ${t.comprometido ? `<p class="dout-alerta">Comprometimento: −2 em todas as Reações até o início do seu próximo turno
        <button class="dev-ghost" data-act="novo-turno">Novo turno</button></p>` : ''}
      <span class="dout-rot">Reações <small>(${esc(txt)})</small></span>
      ${btn('agilidade', 'pre_ins', 'Esquivar · Agilidade')}
      ${btn('redirecionamento', 'pre_fis', 'Aparar · Redirecionamento')}
      ${btn('forca', 'fis', 'Aparar com Escudo · Força')}
    </div>`;
}

/* ═════════ Eventos do bloco ═════════ */
function onChange(e) {
  const a = getActiveAgent();
  if (!a) return;
  const el = e.target;
  if (el.dataset.act === 'parado') { turnoDo(a).parado = el.checked; return renderDoutrinaBloco(a); }
  if (el.dataset.act === 'arma-manobra') { turnoDo(a).armaManobra = el.value; }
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
      T.comprometimento = ''; T.parado = false;
      ctx.toast?.(id ? `${doutrina(id).nome} ativa — em combate, trocar custa ${TROCA_DOUTRINA}.` : 'Nenhuma Doutrina ativa.', 'success');
      return ctx.onChange ? ctx.onChange(a) : renderDoutrinaBloco(a);   // Iniciativa e Arsenal mudam junto
    }
    case 'compr':      T.comprometimento = t.dataset.v; return renderDoutrinaBloco(a);
    case 'novo-turno': T.comprometido = false; T.parado = false; return renderDoutrinaBloco(a);
    case 'reacao':     return rolarReacao(a, t.dataset.formula, t.dataset.nome);
    case 'manobra':    return rolarManobra(a);
    case 'finta': {
      const nome = t.dataset.pericia === 'engano' ? 'Engano' : 'Prestidigitação';
      return rollSkill(nome, t.dataset.pericia === 'engano' ? 'prs' : 'pre', {
        rotulo: `Finta Suja — ${nome}`,
        nota: 'Contra Intuição ou Percepção do alvo (até Zona Curta). Em sucesso: o alvo sofre Desvantagem na próxima Reação contra você nesta rodada, e você pode sacar/trocar uma arma ou usar um Consumível como Ação Livre.',
      });
    }
  }
}

function rolarReacao(a, formula, nome) {
  const serenidade = doutrinaAtiva(a)?.id === 'serenidade';
  rollSkill(nome, formula, {
    rotulo: `Reação — ${nome}`,
    extras: modificadoresDeReacao(a),
    nota: q => (serenidade && q.cls === 'fluidez')
      ? 'Centro Imóvel: Fluidez — se a reação teve sucesso, o atacante fica Vulnerável até o fim do seu próximo turno.' : '',
  });
}

function rolarManobra(a) {
  const D = doutrinaAtiva(a);
  const w = (a.equipment || []).find(x => x.id === (turno.armaManobra || '')) || (a.equipment || []).find(x => temDado(x.damage));
  if (!D || !w) return;
  const attr = w.weaponAttr || 'fis';
  const extras = [...modificadoresDeAtaque(a, { consumir: true })];
  if (D.id === 'agitacao') {
    rollAttack(w.name || 'Arma', a.attrs[attr] ?? 0, attr.toUpperCase(), w.attackBonus || 0, {
      rotulo: `${w.name || 'Arma'} — Investida Relâmpago`, extras,
      nota: q => (q.cls === 'fluidez' || q.cls === 'axioma')
        ? 'Fluidez: o alvo não pode Aparar (só Esquivar) e, se acertar uma Barreira Mágica, +1d4 de dano extra.'
        : 'Move-se até uma Zona Curta em linha reta em direção ao alvo e ataca.',
    });
  } else if (D.id === 'serenidade') {
    rollAttack(w.name || 'Arma', a.attrs[attr] ?? 0, attr.toUpperCase(), w.attackBonus || 0, {
      rotulo: `${w.name || 'Arma'} — Fluxo Reverso`, extras,
      nota: 'Contra-ataque após evitar o ataque: o alvo sofre −2 na própria Reação contra este golpe.',
    });
  }
}

/* ═════════ Assinatura de Perfil (linha da arma no Arsenal) ═════════ */

/** Chip da Assinatura ao lado do nome da arma. */
export function htmlChipAssinatura(agent, item) {
  const s = assinaturaDaArma(agent, item);
  if (!s.perfil) return `<button class="sig-chip sig-chip--nd" data-sig="${esc(item.id)}" title="Defina o Perfil da arma">◆ Perfil?</button>`;
  const cls = s.liberada ? (s.via === 'instinto' ? ' sig-chip--inst' : '') : ' sig-chip--off';
  const tit = s.liberada ? `Assinatura liberada${s.via === 'instinto' ? ' pelo Instinto de Sobrevivência' : ` (${s.formas.join(', ')})`}` : s.motivo;
  return `<button class="sig-chip${cls}" data-sig="${esc(item.id)}" title="${esc(tit)}">${s.liberada ? '◆' : '🔒'} ${esc(s.assinatura.manobra)}</button>`;
}

export function assinaturaAberta() { return sigAberta; }
export function alternarAssinatura(id) { sigAberta = sigAberta === id ? null : id; }

/** Painel da Assinatura (abaixo da linha da arma). `rolar` recebe as funções de rolagem da linha. */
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
    ? `<p class="sig-ok">✓ Liberada ${s.via === 'instinto' ? 'pelo Instinto de Sobrevivência (Ardil)' : `pela Proficiência de ${esc(s.formas.join(' e '))}`}</p>`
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
  const extras = () => modificadoresDeAtaque(agent, { consumir: true });
  const atk = (rotulo, opts = {}) => rollAttack(nome, val, attr.toUpperCase(), item.attackBonus || 0, { rotulo: `${nome} — ${rotulo}`, extras: [...extras(), ...(opts.extras || [])], nota: opts.nota ?? A.efeito, axiomaExpandido: opts.axiomaExpandido });

  switch (acao) {
    case 'ataque':
      if (s.perfil === 'Maça') return atk(A.manobra, { nota: q => `O alvo sofre −2 na reação Aparar.${q.cls === 'fluidez' || q.cls === 'axioma' ? ' Fluidez: em acerto, aplica Desnorteado por 1 turno.' : ''}` });
      if (s.perfil === 'Arco') return atk(A.manobra, { axiomaExpandido: true });
      if (s.perfil === 'Defesa') return atk('Aríete', { nota: 'Aríete: se acertou após mover-se para Zona Adjacente, o alvo faz teste de Força (ND 15) ou fica Vulnerável e Empurrado.' });
      return atk(A.manobra);
    case 'punho2':
      return rollWeapon(`${nome} — Golpe secundário`, '1d4', 0, '', 0, { semAtributo: true, nota: 'Combinação Curta: dano de Impacto, sem somar atributo.' });
    case 'duplo':
      return atk('Duplo Disparo', { extras: [{ rotulo: 'Recuo', valor: -1 }], nota: 'Duplo Disparo: −1 no acerto pelo recuo; +1d4 no dano. Gasta 2 Cargas extras.' });
    case 'duploDano': {
      const extra = dadosExtrasDeDano(agent, { consumir: true });
      return rollWeapon(`${nome} — Duplo Disparo (dano)`, `${dano || item.damage}+1d4${extra ? extra.expr : ''}`, val, attr.toUpperCase(), item.weaponBonus || 0,
        { nota: `Duplo Disparo: +1d4 no dano.${extra ? ' Comprometimento: +1d4.' : ''}`,
          extras: (p => p ? [{ rotulo: `Proficiência (${p.tipo})`, curto: p.tipo, valor: p.valor }] : [])(bonusDeProficiencia(agent, item)) });
    }
    case 'supressao':
      return ctx.toast?.('Supressão: sem dano. O alvo no alcance sofre −2 em ataques e Concentração até o próximo turno dele, salvo se buscar Cobertura. Gasta 2 Cargas extras.', 'success');
    case 'interceptar':
      return rollSkill('Força', 'fis', { rotulo: `${nome} — Interceptar (Aparar)`, extras: modificadoresDeReacao(agent), nota: 'Interceptar: realiza Aparar no lugar de um aliado em Zona Adjacente.' });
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
