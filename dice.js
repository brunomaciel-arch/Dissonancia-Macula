/* ══════════════════════════════════════════════════════
   DISSONÂNCIA & MÁCULA — dice.js  (v5 completo)
   ══════════════════════════════════════════════════════ */

import { getActiveAgent, calcSkillMod, calcInitiativeMod, pushRollHistory } from './state.js';
import { populateRollHistory } from './ui.js';
import { sendRoll } from './webhook.js';
import { showRollDock } from './a11y.js';

const elSkill   = () => document.getElementById('roll-result-skill');
const elD1      = () => document.getElementById('roll-d1');
const elD2      = () => document.getElementById('roll-d2');
const elMod     = () => document.getElementById('roll-mod');
const elTotal   = () => document.getElementById('roll-total');
const elQuality = () => document.getElementById('roll-quality');
const elDice    = () => document.getElementById('roll-result-dice');
const elNote    = () => document.getElementById('roll-note');

let _rolling = false;

function rand(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/**
 * Qualidade da rolagem. `axiomaExpandido` (Assinatura do Arco — Tensão Crítica):
 * em Fluidez, um dado 10 e outro 9 também contam como Axioma.
 */
function qualityLabel(d1, d2, total, { axiomaExpandido = false } = {}) {
  if (d1 === 10 && d2 === 10) return { label: '✦ Axioma',  cls: 'axioma'  };
  if (axiomaExpandido && total % 2 === 0 && Math.min(d1, d2) === 9 && Math.max(d1, d2) === 10) {
    return { label: '✦ Axioma', cls: 'axioma' };
  }
  if (d1 === 1  && d2 === 1)  return { label: '✖ Absurdo', cls: 'absurdo' };
  if (total % 2 === 0)        return { label: '~ Fluidez', cls: 'fluidez' };
  return                             { label: '~ Atrito',  cls: 'atrito'  };
}

function totalColor(t) {
  if (t <= 4)  return 'var(--red)';
  if (t <= 10) return 'var(--text-mid)';
  if (t <= 18) return 'var(--text-bright)';
  if (t <= 25) return 'var(--cyan)';
  return 'var(--gold)';
}

/* ══ VANTAGEM / DESVANTAGEM (livro, pág. 49) ══
   Vantagem: rola 1d10 extra e descarta o de menor valor.
   Desvantagem: rola 1d10 extra e descarta o de maior valor.
   Desvantagem dupla (Execução contra alvo ativo): 4d10, ficam os 2 menores.
   `n` = saldo: +1 vantagem, −1 desvantagem, −2 desvantagem dupla.
   Vantagem e desvantagem na mesma rolagem se anulam uma a uma. */
function getVantagemPainel() {
  return parseInt(document.getElementById('roll-vant')?.dataset.n ?? '0', 10) || 0;
}
function rolarComVantagem(n) {
  const extra = Math.min(2, Math.abs(n));
  const dados = Array.from({ length: 2 + extra }, () => rand(1, 10));
  if (!n) return { d1: dados[0], d2: dados[1], descartados: [], nome: '' };
  const ord = [...dados].sort((x, y) => n > 0 ? y - x : x - y);   // os 2 primeiros ficam
  const nome = n > 0 ? 'Vantagem' : extra > 1 ? 'Desvantagem dupla' : 'Desvantagem';
  return { d1: ord[0], d2: ord[1], descartados: ord.slice(2), dados, nome };
}
function htmlDescartados(r) {
  return r.descartados.map(d => `<span class="roll-die roll-die--descartado" title="${r.nome}: dado descartado">${d}</span>`).join('');
}
function notaVantagem(r) {
  if (!r.nome) return '';
  return `${r.nome}: ${r.dados.length}d10 (${r.dados.join(', ')}), ficam os 2 ${r.nome === 'Vantagem' ? 'maiores' : 'menores'}.`;
}

function getBonusValue() {
  return parseInt(document.getElementById('roll-bonus-input')?.value ?? '0', 10) || 0;
}

/* Cor do total de DANO: o dano só vale pelo número, então não leva Axioma/Absurdo/
   Fluidez/Atrito. Vermelho quando os dados saem no mínimo (todo dado em 1),
   dourado no dano máximo possível (todo dado no máximo, somando atributo e bônus). */
function corDoDano(extremo) {
  if (extremo === 'max') return 'var(--gold)';
  if (extremo === 'min') return 'var(--red)';
  return 'var(--text-bright)';
}

function showResult(skillLabel, d1, d2, modStr, total, diceHtml, opts = {}) {
  if (opts.dano) {
    if (elNote()) { elNote().textContent = opts.nota || ''; elNote().hidden = !opts.nota; }
    if (elSkill())   elSkill().textContent = skillLabel.toUpperCase();
    if (elTotal())   { elTotal().textContent = total; elTotal().style.color = corDoDano(opts.extremo); }
    if (elQuality()) {
      // Na tela só a cor do número muda; o texto vai apenas para o leitor de tela
      elQuality().textContent = opts.extremo === 'max' ? 'Dano máximo' : opts.extremo === 'min' ? 'Dano mínimo' : '';
      elQuality().className = 'roll-result__quality sr-only';
    }
    if (elDice() && diceHtml) elDice().innerHTML = diceHtml;
    if (elMod())  elMod().textContent = modStr;
    showRollDock({ label: skillLabel, total, quality: '' });
    return { q: null, nota: opts.nota || '' };
  }
  const q = qualityLabel(d1, d2, total, opts);
  const nota = typeof opts.nota === 'function' ? opts.nota(q) : (opts.nota || '');
  if (elNote()) { elNote().textContent = nota; elNote().hidden = !nota; }
  if (elSkill())   elSkill().textContent   = skillLabel.toUpperCase();
  if (elTotal())   { elTotal().textContent = total; elTotal().style.color = totalColor(total); }
  if (elQuality()) { elQuality().textContent = q.label; elQuality().className = `roll-result__quality ${q.cls}`; }
  if (elDice() && diceHtml) elDice().innerHTML = diceHtml;
  if (elMod())  elMod().textContent = modStr;
  // No celular o painel costuma estar fora da tela: mostra o resultado numa faixa fixa
  showRollDock({ label: skillLabel, total, quality: q.label });
  return { q, nota };
}

function buildModStr(mod, bonus) {
  if (bonus === 0) return mod >= 0 ? `+${mod}` : `${mod}`;
  const m = mod   >= 0 ? `+${mod}`   : `${mod}`;
  const b = bonus >= 0 ? `+${bonus}` : `${bonus}`;
  return `${m} ${b}`;
}

/* ══ ROLAGEM 2d10 COMUM (perícias e ataques) ══
   extras: [{ rotulo, valor }] — modificadores de Doutrina, mostrados à parte.
   nota: texto (ou função da qualidade) exibido sob o resultado e enviado ao Discord. */
function sgn(n) { return n >= 0 ? `+${n}` : `${n}`; }

/* vantagem: true/número (Doutrina, Assinatura…), somada à escolha do painel de rolagem. */
function rolar2d10({ rotulo, base, baseRotulo, extras = [], nota = '', axiomaExpandido = false, vantagem = false, flags = {} }) {
  if (_rolling) return;
  _rolling = true;

  const panelBonus = getBonusValue();
  const saldoVant  = (vantagem === true ? 1 : (Number(vantagem) || 0)) + getVantagemPainel();
  const somaExtras = extras.reduce((n, e) => n + (e.valor || 0), 0);
  const mod        = base + somaExtras;

  if (elSkill())   elSkill().textContent   = rotulo.toUpperCase();
  if (elQuality()) { elQuality().textContent = ''; elQuality().className = 'roll-result__quality'; }
  if (elTotal())   { elTotal().textContent = '?';  elTotal().style.color = ''; }
  if (elNote())    { elNote().textContent = ''; elNote().hidden = true; }

  const FRAMES = 10, MS = 55;
  let f = 0;
  const ticker = setInterval(() => {
    if (elD1()) elD1().textContent = rand(1, 10);
    if (elD2()) elD2().textContent = rand(1, 10);
    f++;
    if (f < FRAMES) return;
    clearInterval(ticker);
    const vr = rolarComVantagem(saldoVant);
    const { d1, d2 } = vr;
    const total = d1 + d2 + mod + panelBonus;

    let diceHtml = `
      <span class="roll-die">${d1}</span>
      <span class="roll-sep">+</span>
      <span class="roll-die">${d2}</span>
      ${htmlDescartados(vr)}
      <span class="roll-sep">+</span>
      <span class="roll-mod">${baseRotulo ? `${baseRotulo} ` : ''}${sgn(base)}</span>`;
    extras.forEach(e => { if (e.valor) diceHtml += `<span class="roll-sep">+</span><span class="roll-mod${e.rotulo === 'Bônus' ? '' : ' roll-mod--dout'}" title="${e.rotulo} ${sgn(e.valor)}">${e.curto ?? e.rotulo} ${sgn(e.valor)}</span>`; });
    if (panelBonus !== 0) diceHtml += `<span class="roll-sep">+</span><span class="roll-mod">${sgn(panelBonus)}</span>`;

    const { q, nota: notaFinal } = showResult(rotulo, d1, d2, buildModStr(mod, panelBonus), total, diceHtml, { nota, axiomaExpandido });

    const entry = { skill: vr.nome ? `${rotulo} (${vr.nome})` : rotulo, d1, d2, mod, bonus: panelBonus, total, ts: Date.now(), ...flags };
    pushRollHistory(entry);
    populateRollHistory(getActiveAgent());
    const anulou = !saldoVant && getVantagemPainel() ? 'Vantagem e Desvantagem se anularam: 2d10.' : '';
    if (anulou && elNote()) { elNote().textContent = `${anulou} ${notaFinal}`.trim(); elNote().hidden = false; }
    const notaDiscord = [notaVantagem(vr), anulou, notaFinal].filter(Boolean).join(' ');
    sendRoll(rotulo, d1, d2, mod, panelBonus, total, false, null, false,
             { qualidade: q.label, nota: notaDiscord, mods: extras.filter(e => e.valor) });

    _rolling = false;
  }, MS);
}

/* ══ ROLAGEM DE PERÍCIA ══ */
export function rollSkill(skillName, formula, opts = {}) {
  const agent = getActiveAgent();
  rolar2d10({
    rotulo: opts.rotulo || skillName,
    base: agent ? calcSkillMod(agent, formula) : 0,
    extras: opts.extras || [], nota: opts.nota || '', vantagem: !!opts.vantagem,
  });
}

/* ══ DADO LIVRE ══ */
function parseExpression(expr) {
  const cleaned = expr.replace(/\s/g, '').toLowerCase();
  if (!cleaned) return null;
  const tokens = cleaned.match(/[+-]?[^+-]+/g);
  if (!tokens) return null;
  const dice = [];
  let bonus = 0;
  for (const token of tokens) {
    const dm = token.match(/^([+-]?)(\d+)d(\d+)$/);
    if (dm) {
      const sign  = dm[1] === '-' ? -1 : 1;
      const count = parseInt(dm[2], 10);
      const sides = parseInt(dm[3], 10);
      if (count < 1 || count > 100 || sides < 2 || sides > 1000) return null;
      dice.push({ count, sides, sign });
    } else {
      const nm = token.match(/^([+-]?\d+)$/);
      if (!nm) return null;
      bonus += parseInt(nm[1], 10);
    }
  }
  if (dice.length === 0) return null;
  return { dice, bonus };
}

export function rollFree(expr) {
  if (_rolling) return { ok: false, error: 'Aguarde a rolagem anterior.' };
  const parsed = parseExpression(expr);
  if (!parsed) return { ok: false, error: 'Formato inválido. Ex: 4d6+2  /  3d8+1' };

  _rolling = true;
  const results = [];
  let total = 0;

  for (const { count, sides, sign } of parsed.dice) {
    for (let i = 0; i < count; i++) {
      const r = rand(1, sides);
      results.push({ value: r, sign, sides });
      total += r * sign;
    }
  }
  total += parsed.bonus;

  const diceLabel = parsed.dice.map(d =>
    `${d.sign < 0 ? '-' : ''}${d.count}d${d.sides}`
  ).join('+') + (parsed.bonus !== 0 ? (parsed.bonus > 0 ? `+${parsed.bonus}` : parsed.bonus) : '');

  let diceHtml = '';
  results.slice(0, 8).forEach((r, i) => {
    if (i > 0) diceHtml += '<span class="roll-sep">+</span>';
    diceHtml += `<span class="roll-die">${r.value}</span>`;
  });
  if (results.length > 8) diceHtml += '<span class="roll-sep">···</span>';
  if (parsed.bonus !== 0) {
    const b = parsed.bonus;
    diceHtml += `<span class="roll-sep">+</span><span class="roll-mod">${b > 0 ? '+'+b : b}</span>`;
  }

  const d1 = results[0]?.value ?? 1;
  const d2 = results[1]?.value ?? d1;

  showResult(diceLabel, d1, d2, '', total, diceHtml);

  const entry = { skill: diceLabel, free: true, total, ts: Date.now() };
  pushRollHistory(entry);
  populateRollHistory(getActiveAgent());

  // Pass full dice array so webhook shows individual results
  sendRoll(diceLabel, d1, d2, 0, parsed.bonus, total, true, results);

  _rolling = false;
  return { ok: true };
}

/* ══ ROLAGEM DE ARMA/ITEM ══ */
export function rollWeapon(itemName, damageExpr, attrValue, attrName, extraBonus, opts = {}) {
  if (_rolling) return;

  const parsed = parseExpression(damageExpr);
  if (!parsed) return;

  _rolling = true;

  const results = [];
  let total = 0;

  for (const { count, sides, sign } of parsed.dice) {
    for (let i = 0; i < count; i++) {
      const r = rand(1, sides);
      results.push({ value: r, sign, sides });
      total += r * sign;
    }
  }
  const extras = (opts.extras || []).filter(e => e.valor);   // ex.: Proficiência (+1 do tipo)
  const fixo = parsed.bonus + (opts.semAtributo ? 0 : attrValue) + extraBonus + extras.reduce((n, e) => n + e.valor, 0);
  total += fixo;
  // Extremos possíveis desta expressão (dado negativo, ex. "-1d4", inverte o lado)
  const maxDados = parsed.dice.reduce((n, d) => n + d.count * (d.sign > 0 ? d.sides : -1), 0);
  const minDados = parsed.dice.reduce((n, d) => n + d.count * (d.sign > 0 ? 1 : -d.sides), 0);
  const extremo = total === maxDados + fixo ? 'max' : total === minDados + fixo ? 'min' : '';

  const d1 = results[0]?.value ?? 1;
  const d2 = results[1]?.value ?? d1;

  // Build display label
  const diceLabel = parsed.dice.map(d =>
    `${d.sign < 0 ? '-' : ''}${d.count}d${d.sides}`
  ).join('+') +
    (parsed.bonus !== 0 ? (parsed.bonus > 0 ? `+${parsed.bonus}` : parsed.bonus) : '') +
    (opts.semAtributo ? '' : `+${attrName}(${attrValue})`) +
    (extraBonus !== 0 ? (extraBonus > 0 ? `+${extraBonus}` : extraBonus) : '');

  let diceHtml = '';
  results.slice(0, 8).forEach((r, i) => {
    if (i > 0) diceHtml += '<span class="roll-sep">+</span>';
    diceHtml += `<span class="roll-die">${r.value}</span>`;
  });
  if (results.length > 8) diceHtml += '<span class="roll-sep">···</span>';
  if (!opts.semAtributo) diceHtml += `<span class="roll-sep">+</span><span class="roll-mod">${attrName} ${attrValue > 0 ? '+'+attrValue : attrValue}</span>`;
  if (extraBonus !== 0) diceHtml += `<span class="roll-sep">+</span><span class="roll-mod">${extraBonus > 0 ? '+'+extraBonus : extraBonus}</span>`;
  extras.forEach(e => { diceHtml += `<span class="roll-sep">+</span><span class="roll-mod roll-mod--dout" title="${e.rotulo}">${e.curto ?? e.rotulo} ${e.valor > 0 ? '+' + e.valor : e.valor}</span>`; });

  const { nota } = showResult(itemName, d1, d2, '', total, diceHtml, { nota: opts.nota || '', dano: true, extremo });

  const entry = { skill: itemName, weapon: true, total, ts: Date.now(), ...(extremo ? { extremo } : {}) };
  pushRollHistory(entry);
  populateRollHistory(getActiveAgent());
  // Passa allDice e isWeapon=true para o webhook exibir apenas os dados reais
  sendRoll(itemName, d1, d2, opts.semAtributo ? 0 : attrValue, extraBonus, total, false, results, true, { nota, mods: extras, extremo });

  _rolling = false;
}

/* ══ ROLAGEM DE ATAQUE DA ARMA ══
   2d10 + atributo escolhido + bônus extra (+ Bônus do painel, como nas perícias).
   opts: rotulo, extras [{ rotulo, valor }] (Doutrinas/Assinaturas), nota, axiomaExpandido. */
export function rollAttack(itemName, attrValue, attrName, extraBonus, opts = {}) {
  const extras = [...(opts.extras || [])];
  if (extraBonus) extras.unshift({ rotulo: 'Bônus', valor: extraBonus });
  rolar2d10({
    rotulo: opts.rotulo || `${itemName} — Ataque`,
    base: attrValue, baseRotulo: attrName,
    extras, nota: opts.nota || '', axiomaExpandido: !!opts.axiomaExpandido, vantagem: !!opts.vantagem,
    flags: { attack: true },
  });
}

/**
 * Rola a Iniciativa: 2d10 + (INS − Peso da Arma escolhida).
 * O modificador já vem pronto de calcInitiativeMod (state.js).
 */
export function rollInitiative() {
  if (_rolling) return;
  _rolling = true;

  const agent = getActiveAgent();
  if (!agent) { _rolling = false; return; }

  const mod = calcInitiativeMod(agent);

  if (elNote())    { elNote().textContent = ''; elNote().hidden = true; }
  if (elSkill())   elSkill().textContent   = 'INICIATIVA';
  if (elQuality()) { elQuality().textContent = ''; elQuality().className = 'roll-result__quality'; }
  if (elTotal())   { elTotal().textContent = '?';  elTotal().style.color = ''; }

  const FRAMES = 10, MS = 55;
  let f = 0;
  const ticker = setInterval(() => {
    if (elD1()) elD1().textContent = rand(1, 10);
    if (elD2()) elD2().textContent = rand(1, 10);
    f++;
    if (f >= FRAMES) {
      clearInterval(ticker);
      const vr    = rolarComVantagem(getVantagemPainel());   // ex.: Intimidado — Iniciativa com desvantagem
      const { d1, d2 } = vr;
      const total = d1 + d2 + mod;
      const modStr = mod >= 0 ? `+${mod}` : `${mod}`;

      const diceHtml = `
        <span class="roll-die">${d1}</span>
        <span class="roll-sep">+</span>
        <span class="roll-die">${d2}</span>
        ${htmlDescartados(vr)}
        <span class="roll-sep">+</span>
        <span class="roll-mod">${modStr}</span>`;

      showResult('Iniciativa', d1, d2, modStr, total, diceHtml);

      const entry = { skill: vr.nome ? `Iniciativa (${vr.nome})` : 'Iniciativa', d1, d2, mod, bonus: 0, total, ts: Date.now() };
      pushRollHistory(entry);
      populateRollHistory(getActiveAgent());
      sendRoll('Iniciativa', d1, d2, mod, 0, total, false, null, false, vr.nome ? { nota: notaVantagem(vr) } : undefined);

      _rolling = false;
    }
  }, MS);
}

const SKILL_NAMES = {
  'atletismo':'Atletismo','forca':'Força','resistencia-fisica':'Resistência Física',
  'sobrevivencia':'Sobrevivência','intuicao':'Intuição','percepcao':'Percepção',
  'tecnologia':'Tecnologia','raciocinio':'Raciocínio','prestidigitacao':'Prestidigitação',
  'furtividade':'Furtividade','engano':'Engano','presenca-skill':'Presença',
  'redirecionamento':'Redirecionamento','medicina':'Medicina','confeccao':'Confecção e Reparo',
  'resistencia-mental':'Resistência Mental','concentracao':'Concentração',
  'agilidade':'Agilidade','investigacao':'Investigação','negociacao':'Negociação',
  'pilotagem':'Pilotagem',
};

export function bindSkillRolls() {
  document.querySelectorAll('.skill-row[data-skill]').forEach(row => {
    row.addEventListener('click', () =>
      rollSkill(SKILL_NAMES[row.dataset.skill] ?? row.dataset.skill, row.dataset.formula)
    );
  });

  const bonusInput = document.getElementById('roll-bonus-input');
  document.getElementById('roll-bonus-inc')?.addEventListener('click', () => {
    if (bonusInput) bonusInput.value = (parseInt(bonusInput.value || '0', 10) + 1).toString();
  });
  document.getElementById('roll-bonus-dec')?.addEventListener('click', () => {
    if (bonusInput) bonusInput.value = (parseInt(bonusInput.value || '0', 10) - 1).toString();
  });

  // Vantagem / Desvantagem do painel: vale para as rolagens de 2d10 até voltar a "Normal"
  const vant = document.getElementById('roll-vant');
  vant?.addEventListener('click', e => {
    const b = e.target.closest('[data-n]');
    if (!b || b === vant) return;
    vant.dataset.n = b.dataset.n;
    vant.querySelectorAll('[data-n]').forEach(x => x.classList.toggle('active', x === b));
  });

  const freeInput = document.getElementById('roll-free-input');
  const freeError = document.getElementById('roll-free-error');
  const freeBtn   = document.getElementById('roll-free-btn');

  function triggerFree() {
    const expr = freeInput?.value.trim();
    if (!expr) return;
    const result = rollFree(expr);
    if (!result.ok) {
      if (freeError) { freeError.textContent = result.error; setTimeout(() => { freeError.textContent = ''; }, 3000); }
    } else {
      if (freeError) freeError.textContent = '';
    }
  }

  freeBtn?.addEventListener('click', triggerFree);
  freeInput?.addEventListener('keydown', e => { if (e.key === 'Enter') triggerFree(); });
}
