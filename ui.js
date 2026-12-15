/* ══════════════════════════════════════════════════════
   DISSONÂNCIA & MÁCULA — ui.js  (v2)
   ══════════════════════════════════════════════════════ */

import { sendStatus, sendTest } from './webhook.js';
import { rollWeapon, rollAttack, rollInitiative } from './dice.js';
import {
  initCampaign, attachCampaign, detachCampaign, connectCampaign, disconnectCampaign,
  releaseCampaign, getAccountLabel, onCampaignStatus, getCampaignStatus,
  cloudReady, formatCode, normalizeCode,
} from './campaign.js';
import {
  initAccount, accountReady, getAccountInfo, getAccountStatus, onAccountStatus, onAccountChange,
  accountSignIn, accountSignUp, accountGoogle, accountResetPassword, accountSignOut, syncNow,
} from './account.js';
import { initMaster, openMaster } from './master.js';
import { openForja } from './forja.js';
import { initDesenvolvimento, renderDesenvolvimento, devolverPorHabilidade } from './desenvolvimento.js';
import { calcProgressao, somarDadosBase } from './regras-dev.js';
import {
  initDoutrinasUI, renderDoutrinaBloco, opcoesDeAtaque, dadosExtrasDeDano,
  htmlChipAssinatura, htmlPainelAssinatura, assinaturaAberta, alternarAssinatura, rolarAssinatura, salvarCampoArma,
} from './doutrinas-ui.js';
import { doutrinaAtiva, bonusDeProficiencia } from './doutrinas.js';
import {
  loadAllAgents, createAgent, deleteAgent,
  openAgent, getActiveAgent, setField,
  setAttr, stepAttr, setBmCur, setVidaCur,
  setFonteCur, pressActionSource, pressSalvaguarda,
  calcBmMax, calcSkillMod, calcInitiativeMod,
  exportAgent, exportAgentTxt, importAgentFromFile,
  addEquipment, updateEquipmentField, removeEquipment,
  addVehicle, updateVehicleField, removeVehicle, toggleVehicleCriticalInjury,
  addConsumable, updateConsumableField, stepConsumableQty, removeConsumable,
  addAbility, updateAbilityField, removeAbility,
  addNote, updateNoteField, removeNote,
  setPhotoOffset, setPhoto, setSaveErrorListener, replaceAllAgentsSilently,
  setFieldDeferred, flushPendingSave, flushWrites,
  clearRollHistory,
  getTheme, setTheme,
  getFormaOptions, getMarketOptions, normalizeWeaponWeight,
} from './state.js';

const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];

/* ── TOAST ── */
export function showToast(msg, type = '') {
  const el = document.createElement('div');
  el.className = `toast${type ? ` toast--${type}` : ''}`;
  el.textContent = msg;
  $('#toast-container').appendChild(el);
  setTimeout(() => el.remove(), 3000);
}

/* ── VIEWS ── */
export function showView(name) {
  $$('.view').forEach(v => v.classList.toggle('active', v.id === `view-${name}`));
}

/* ════════════════════════════════════
   ROSTER
════════════════════════════════════ */
export function renderRoster() {
  const grid  = $('#roster-grid');
  const empty = $('#roster-empty');
  $$('.agent-card', grid).forEach(c => c.remove());
  const agents = loadAllAgents();
  if (!agents.length) { empty.style.display = ''; return; }
  empty.style.display = 'none';
  agents.forEach(a => grid.appendChild(buildAgentCard(a)));
}

function buildAgentCard(agent) {
  const bmMax   = calcBmMax(agent);
  const vidaPct = agent.vidaMax > 0 && agent.vidaCur > 0 ? Math.min(100, (agent.vidaCur / agent.vidaMax) * 100) : 0;
  const bmPct   = bmMax > 0        ? Math.min(100, (agent.bmCur  / bmMax)           * 100) : 0;
  const card    = document.createElement('div');
  card.className = 'agent-card';
  card.dataset.id = agent.id;

  const photoHtml = agent.photo
    ? `<img class="agent-card__photo" src="${agent.photo}"
            style="object-position:${agent.photoOffsetX??50}% ${agent.photoOffsetY??50}%"
            alt="${esc(agent.name)}" />`
    : `<div class="agent-card__photo-placeholder">◈</div>`;

  card.innerHTML = `
    ${photoHtml}
    <div class="agent-card__body">
      <p class="agent-card__name">${esc(agent.name)}</p>
      <p class="agent-card__title">${esc(agent.title || '—')}</p>
      <div class="agent-card__bars">
        <div class="agent-card__bar-row">
          <span class="agent-card__bar-label">VID</span>
          <div class="agent-card__bar-track"><div class="agent-card__bar-fill agent-card__bar-fill--green" style="width:${vidaPct}%"></div></div>
          <span class="agent-card__bar-vals">${agent.vidaCur}/${agent.vidaMax}</span>
        </div>
        <div class="agent-card__bar-row">
          <span class="agent-card__bar-label">BM</span>
          <div class="agent-card__bar-track"><div class="agent-card__bar-fill agent-card__bar-fill--cyan" style="width:${bmPct}%"></div></div>
          <span class="agent-card__bar-vals">${agent.bmCur}/${bmMax}</span>
        </div>
        <div class="agent-card__bar-row">
          <span class="agent-card__bar-label">FON</span>
          <div class="agent-card__bar-track"><div class="agent-card__bar-fill agent-card__bar-fill--magenta" style="width:${(agent.fonteCur/10)*100}%"></div></div>
          <span class="agent-card__bar-vals">${agent.fonteCur}/10</span>
        </div>
      </div>
    </div>
    <button class="agent-card__delete" data-delete-id="${agent.id}">✕</button>`;

  card.addEventListener('click', e => {
    if (e.target.closest('.agent-card__delete')) return;
    openSheet(agent.id);
  });
  card.querySelector('.agent-card__delete').addEventListener('click', e => {
    e.stopPropagation();
    showDeleteModal(agent.id, agent.name);
  });
  return card;
}

/* ════════════════════════════════════
   SHEET
════════════════════════════════════ */
export function openSheet(id) {
  const agent = openAgent(id);
  if (!agent) { showToast('Personagem não encontrado.', 'error'); return; }
  $('#sheet-agent-name').textContent  = agent.name  || '—';
  $('#sheet-agent-title').textContent = agent.title || '—';
  populateTab0(agent);
  populateTab1(agent);
  populateTab2(agent);
  populateTab3(agent);
  populateTab4(agent);
  populateTab5(agent);
  populateRollHistory(agent);
  renderWeapons(agent);
  activateTab(0);
  showView('sheet');
  window.scrollTo({ top: 0, behavior: 'instant' });
  attachCampaign(agent); // sincroniza e passa a receber concessões do mestre (se vinculada)
}

export function closeSheet() { flushPendingSave(); flushWrites(); detachCampaign(); showView('roster'); renderRoster(); }

/** Re-renderiza o que uma concessão do mestre pode ter alterado. */
/** Atualiza tudo o que depende de PD, atributos e Vida depois de uma compra de Desenvolvimento. */
function refreshAfterDev() {
  const agent = getActiveAgent();
  if (!agent) return;
  populateTab1(agent);   // atributos, Vida, Barreira, FA e o próprio cartão de Desenvolvimento
  populateTab2(agent);   // perícias e Iniciativa
  renderWeapons(agent);  // dados de dano base (+1 a cada 10 PD)
  populateTab4(agent);   // Traços e Refinamentos comprados viram Habilidades
  updateSummary(agent);
}

/**
 * Fontes de Ação: base 2 + bônus de Progressão (+1 em 6 PD e +1 em 20 PD).
 * O hexágono seguinte é o "extra de Fluidez" (só vale no turno em que ocorre);
 * os demais ficam bloqueados. Máximo absoluto de 5 (pág. 44 e 46).
 */
function applyActionSourceCapacity(agent) {
  const { faNormais } = calcProgressao(agent);
  const pips = $$('#hex-group .hex-pip');
  let mudou = false;
  pips.forEach((h, i) => {
    const bloqueado = i > faNormais;
    h.disabled = bloqueado;
    h.classList.toggle('hex-pip--locked', bloqueado);
    h.classList.toggle('hex-pip--fluidez', i === faNormais);
    h.title = bloqueado ? `Bloqueada: você tem ${faNormais} FA por turno (+1 com Fluidez)`
            : i === faNormais ? `FA extra de Fluidez (vale só no turno em que ocorre)`
            : `Fonte de Ação ${i + 1}`;
    if (bloqueado && agent.actionSources[i]) { agent.actionSources[i] = false; mudou = true; }
    h.classList.toggle('active', agent.actionSources[i] === true);
  });
  if (mudou) setField('actionSources', [...agent.actionSources]);
}

function refreshAfterGrant() {
  const agent = getActiveAgent();
  if (!agent) return;
  populateTab3(agent);
  populateTab4(agent);
  renderWeapons(agent);
  populateInitiativeWeaponSelect(agent);
}
export function activateTab(i) {
  $$('.tab').forEach(t => {
    const on = Number(t.dataset.tab) === i;
    t.classList.toggle('active', on);
    t.setAttribute('aria-selected', on ? 'true' : 'false');
    t.tabIndex = on ? 0 : -1;   // Tab entra na aba ativa; as setas trocam de aba (a11y.js)
  });
  $$('.tab-panel').forEach(p => p.classList.toggle('active', Number(p.dataset.panel) === i));
  const agent = getActiveAgent();
  if (i === 2 && agent) { populateTab2(agent); renderWeapons(agent); }
}

/* ════════════════════════════════════
   ABA 0
════════════════════════════════════ */
function populateTab0(agent) {
  const photo       = $('#agent-photo');
  const wrapper     = $('#photo-wrapper');
  const placeholder = $('#photo-placeholder');

  if (agent.photo) {
    photo.src = agent.photo;
    photo.style.objectPosition  = `${agent.photoOffsetX ?? 50}% ${agent.photoOffsetY ?? 50}%`;
    photo.style.transform       = `scale(${agent.photoScale ?? 1})`;
    photo.style.transformOrigin = `${agent.photoOffsetX ?? 50}% ${agent.photoOffsetY ?? 50}%`;
    photo.style.display         = 'block';
    wrapper.classList.add('has-photo');
    if (placeholder) placeholder.style.display = 'none';
    // sync zoom slider
    const zoomInput = $('#photo-zoom-input');
    const zoomLabel = $('#photo-zoom-label');
    if (zoomInput) zoomInput.value = agent.photoScale ?? 1;
    if (zoomLabel) zoomLabel.textContent = `zoom ${(agent.photoScale ?? 1).toFixed(1)}×`;
  } else {
    photo.src = '';
    photo.style.display = 'none';
    wrapper.classList.remove('has-photo');
    wrapper.classList.remove('move-active');
    if (placeholder) placeholder.style.display = '';
  }

  populateFormaSelects(agent);

  ['name','title','age','birthdate','history'].forEach(f => {
    const el = $(`[data-field="${f}"]`);
    if (el) el.value = agent[f] ?? '';
  });
  updateSummary(agent);
}

/** Monta as opções dos seletores de Forma Primária/Secundária e seleciona o valor salvo. */
function populateFormaSelects(agent) {
  [
    ['#agent-forma-primaria',   'formaPrimaria'],
    ['#agent-forma-secundaria', 'formaSecundaria'],
  ].forEach(([sel, field]) => {
    const el = $(sel);
    if (!el) return;
    const current = agent[field] ?? '';
    el.innerHTML = '';
    getFormaOptions(current).forEach(o => {
      const opt = document.createElement('option');
      opt.value = o.value;
      opt.textContent = o.label;
      el.appendChild(opt);
    });
    el.value = current;
  });
}

export function updateSummary(agent) {
  const bmMax   = calcBmMax(agent);
  const vidaPct = agent.vidaMax > 0 && agent.vidaCur > 0
    ? Math.min(100,(agent.vidaCur/agent.vidaMax)*100) : 0;
  const bmPct   = bmMax > 0        ? Math.min(100,(agent.bmCur/bmMax)*100)            : 0;

  $('#summary-vida-fill').style.width = `${vidaPct}%`;
  $('#summary-bm-fill').style.width   = `${bmPct}%`;
  $('#summary-vida-cur').textContent  = agent.vidaCur;
  $('#summary-vida-max').textContent  = agent.vidaMax;
  $('#summary-bm-cur').textContent    = agent.bmCur;
  $('#summary-bm-max').textContent    = bmMax;

  const pipsEl = $('#summary-fonte-pips');
  pipsEl.setAttribute('aria-label', `Fonte ${agent.fonteCur} de 10`);
  pipsEl.innerHTML = '';
  for (let i = 0; i < 10; i++) {
    const p = document.createElement('span');
    p.className = `pip${i < agent.fonteCur ? ' active' : ''}`;
    pipsEl.appendChild(p);
  }
  ['raz','ins','pre','prs','fis'].forEach(a => {
    const el = $(`#sum-${a}`);
    if (el) el.textContent = agent.attrs[a] ?? 0;
  });
}

/* ════════════════════════════════════
   ABA 1
════════════════════════════════════ */
function populateTab1(agent) {
  ['raz','ins','pre','prs','fis'].forEach(a => {
    const v = $(`#attr-${a}`); const b = $(`#attr-bar-${a}`);
    if (v) v.textContent = agent.attrs[a];
    if (b) b.style.width = `${(agent.attrs[a] / 12) * 100}%`;
  });

  $('#vida-cur').value = agent.vidaCur;
  $('#vida-max').value = agent.vidaMax;
  updateVidaBar(agent);

  const bmMax = calcBmMax(agent);
  $('#bm-cur').value                  = agent.bmCur;
  $('#bm-max-display').textContent    = bmMax;
  $('#bm-formula-result').textContent = bmMax;
  updateBmBar(agent);

  renderFontePips(agent);

  $$('#hex-group .hex-pip').forEach((h, i) => h.classList.toggle('active', agent.actionSources[i] === true));

  // Tipo do personagem
  $$('.char-type-option').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.type === agent.charType);
  });

  // Salvaguarda
  $$('#salvaguarda-vida-group .hex-pip').forEach((h, i) => h.classList.toggle('active', agent.salvaguardaVida[i] === true));
  $$('#salvaguarda-morte-group .hex-pip').forEach((h, i) => h.classList.toggle('active', agent.salvaguardaMorte[i] === true));

  // Condições Ativas
  const condEl = $('#active-conditions');
  if (condEl) condEl.value = agent.activeConditions ?? '';

  // Desenvolvimento (PD, Potencial Latente, Bônus de Progressão) e assistente de atributos
  renderDesenvolvimento(agent);
  applyActionSourceCapacity(agent);
}

function updateVidaBar(agent) {
  const max    = agent.vidaMax || 0;
  const cur    = agent.vidaCur;
  // Total span of the bar = max + 10 (normal zone + critical zone)
  const total  = max + 10;

  // ── Critical zone: occupies 10/(max+10) of the bar width ──
  const critZone  = document.getElementById('vida-critical-zone');
  const critFill  = document.getElementById('vida-critical-fill');
  const normalZone = document.getElementById('vida-normal-zone');

  if (critZone && normalZone) {
    const critPct   = total > 0 ? (10 / total) * 100 : 10;
    const normalPct = total > 0 ? (max / total) * 100 : 90;
    critZone.style.width   = `${critPct}%`;
    normalZone.style.width = `${normalPct}%`;
  }

  // ── Critical fill: how deep into -10..0 we are (right-to-left) ──
  if (critFill) {
    if (cur < 0) {
      const critDepth = Math.min(Math.abs(cur), 10); // 0..10
      critFill.style.width = `${(critDepth / 10) * 100}%`;
    } else {
      critFill.style.width = '0%';
    }
  }

  // ── Normal fill: 0..max (only shows when cur >= 0) ──
  const normalFill = document.getElementById('bar-vida');
  if (normalFill) {
    const normalPct = max > 0 && cur > 0 ? Math.min(100, (cur / max) * 100) : 0;
    normalFill.style.width = `${normalPct}%`;
  }
}

function updateBmBar(agent) {
  const max = calcBmMax(agent);
  const pct = max > 0 ? Math.min(100,(agent.bmCur/max)*100) : 0;
  $('#bar-bm').style.width              = `${pct}%`;
  $('#bm-max-display').textContent      = max;
  $('#bm-formula-result').textContent   = max;
}

function renderFontePips(agent) {
  const c = $('#fonte-pips-big');
  c.innerHTML = '';
  for (let i = 0; i < 10; i++) {
    const btn = document.createElement('button');
    btn.className = `fonte-pip-btn${i < agent.fonteCur ? ' active' : ''}`;
    btn.dataset.index = i;
    btn.textContent   = i + 1;
    btn.setAttribute('aria-label', `Fonte ${i + 1}`);
    btn.setAttribute('aria-pressed', i < agent.fonteCur ? 'true' : 'false');
    btn.addEventListener('click', () => {
      const prevFonte = agent.fonteCur;
      const nv = i < agent.fonteCur ? i : i + 1;
      setFonteCur(nv);
      const updatedFonte = getActiveAgent();
      renderFontePips(updatedFonte);
      updateSummary(updatedFonte);
      sendStatus('fonte', updatedFonte.fonteCur - prevFonte);
    });
    c.appendChild(btn);
  }
}

/* ════════════════════════════════════
   ABA 2
════════════════════════════════════ */
function populateTab2(agent) {
  ['raz','ins','pre','prs','fis'].forEach(a => {
    const el = $(`#skill-header-${a}`);
    if (el) el.textContent = agent.attrs[a];
  });
  $$('.skill-row[data-formula]').forEach(row => {
    const el = $(`#skill-val-${row.dataset.skill}`);
    if (el) el.textContent = calcSkillMod(agent, row.dataset.formula);
  });

  // Iniciativa
  populateInitiativeWeaponSelect(agent);
  const initVal = $('#initiative-val');
  if (initVal) initVal.textContent = calcInitiativeMod(agent);
  const initForm = $('.initiative-formula');
  if (initForm) initForm.textContent = doutrinaAtiva(agent)?.id === 'impulso'
    ? '2d10 + INS + Peso da Arma (Impulso: −1 de penalidade, máx. +1)' : '2d10 + INS + Peso da Arma';

  // Doutrina de Combate (Princípio, Manobra, Reações)
  renderDoutrinaBloco(agent);
}

/** Popula o seletor de arma usado no cálculo de Iniciativa com as armas do Arsenal. */
export function populateInitiativeWeaponSelect(agent) {
  const sel = $('#initiative-weapon-select');
  if (!sel || !agent) return;
  const currentVal = agent.initiativeWeaponId || '';

  sel.innerHTML = '<option value="">Sem arma (+0)</option>';
  (agent.equipment || []).forEach(item => {
    const opt = document.createElement('option');
    opt.value = item.id;
    opt.textContent = `${item.name || 'Sem nome'} (${item.weaponWeight || '+0'})`;
    if (item.id === currentVal) opt.selected = true;
    sel.appendChild(opt);
  });

  // Se a arma selecionada não existe mais, reseta
  if (currentVal && !agent.equipment.find(e => e.id === currentVal)) {
    setField('initiativeWeaponId', '');
    sel.value = '';
  }

  const initVal = $('#initiative-val');
  if (initVal) initVal.textContent = calcInitiativeMod(getActiveAgent());
}

export function populateRollHistory(agent) {
  const list  = $('#roll-history-list');
  const empty = $('#roll-history-empty');
  const hist  = agent.rollHistory || [];

  // Clear existing items (keep the empty placeholder)
  $$('.roll-history__item', list).forEach(i => i.remove());

  if (!hist.length) { empty.style.display = ''; return; }
  empty.style.display = 'none';

  hist.forEach(entry => {
    const li = document.createElement('li');
    li.className = 'roll-history__item';
    const scoreClass = entry.total >= 19 ? 'score--high' : entry.total >= 12 ? 'score--good' : entry.total <= 6 ? 'score--low' : '';
    li.innerHTML = `<span class="roll-history__name">${esc(entry.skill)}</span>
                    <span class="roll-history__score${scoreClass ? ` ${scoreClass}` : ''}">${entry.total}</span>`;
    list.appendChild(li);
  });
}

/* ════════════════════════════════════
   ARSENAL NA ABA DE PERÍCIAS
════════════════════════════════════ */

/** Detecta se uma string contém uma expressão de dado válida */
function hasDiceExpr(str) {
  return /\d+d\d+/i.test(str || '');
}

export function renderWeapons(agent) {
  const list  = document.getElementById('weapons-list');
  const empty = document.getElementById('weapons-empty');
  if (!list) return;

  // Remove linhas antigas
  list.querySelectorAll('.weapon-row').forEach(r => r.remove());

  const weapons = (agent.equipment || []).filter(e => hasDiceExpr(e.damage));

  if (!weapons.length) {
    if (empty) empty.style.display = '';
    return;
  }
  if (empty) empty.style.display = 'none';

  const ATTRS = ['fis','ins','raz','pre','prs'];
  const attrOptions = sel => ATTRS
    .map(a => `<option value="${a}" ${sel===a?'selected':''}>${a.toUpperCase()}</option>`)
    .join('');

  weapons.forEach(item => {
    const row = document.createElement('div');
    row.className = 'weapon-row';
    row.dataset.equipId = item.id;

    // Um único atributo por arma: vale para o Ataque e para o Dano
    const attr = ATTRS.includes(item.weaponAttr) ? item.weaponAttr : 'fis';

    // Bônus de Progressão: +1 Dado de Dano base a cada 10 PD
    const dadosExtra = calcProgressao(agent).dadosDanoExtra;
    const danoEfetivo = somarDadosBase(item.damage, dadosExtra);
    // Proficiência: +1 do tipo de dano físico (Cortante, Impacto, Perfurante, Balístico)
    const prof = bonusDeProficiencia(agent, item);
    const danoTitulo = (dadosExtra > 0
      ? `Dano da arma: ${item.damage} base +${dadosExtra} dado(s) de Progressão + atributo + bônus extra`
      : 'Dano da arma + atributo + bônus extra')
      + (prof ? ` + ${prof.valor} (${prof.tipo}, proficiente: ${prof.formas.join(', ')})` : ' · sem Proficiência: sem o +1 do tipo');

    row.innerHTML = `
      <div class="weapon-head">
        <span class="weapon-name">${esc(item.name || '—')}</span>
        <select class="weapon-attr-select" title="Atributo da arma (vale para Ataque e Dano)">${attrOptions(attr)}</select>
        ${htmlChipAssinatura(agent, item)}
      </div>
      <div class="weapon-line weapon-line--attack">
        <span class="weapon-damage weapon-tag" title="Ataque: 2d10 + atributo + bônus extra"><small>ATQ</small> 2d10</span>
        <input class="weapon-bonus-input weapon-attack-bonus" type="number" value="${item.attackBonus ?? 0}"
               title="Bônus extra do ataque" placeholder="+0" />
        <button class="weapon-roll-btn weapon-attack-btn" title="Rolar ataque">🎲</button>
      </div>
      <div class="weapon-line weapon-line--damage">
        <span class="weapon-damage weapon-tag" title="${esc(danoTitulo)}"><small>DANO</small> ${esc(danoEfetivo)}${prof ? `<small class="weapon-prof">+${prof.valor}</small>` : ''}</span>
        <input class="weapon-bonus-input weapon-damage-bonus" type="number" value="${item.weaponBonus ?? 0}"
               title="Bônus extra do dano" placeholder="+0" />
        <button class="weapon-roll-btn weapon-damage-btn" title="Rolar dano">🎲</button>
      </div>
      ${assinaturaAberta() === item.id ? `<div class="weapon-sig">${htmlPainelAssinatura(agent, item)}</div>` : ''}
    `;
    if (assinaturaAberta() === item.id) row.classList.add('weapon-row--sig');

    const attrSel = row.querySelector('.weapon-attr-select');
    const atkInp  = row.querySelector('.weapon-attack-bonus');
    const atkBtn  = row.querySelector('.weapon-attack-btn');
    const dmgInp  = row.querySelector('.weapon-damage-bonus');
    const dmgBtn  = row.querySelector('.weapon-damage-btn');

    // Salvar atributo (único) e bônus extras (independentes)
    attrSel.addEventListener('change', () => updateEquipmentField(item.id, 'weaponAttr', attrSel.value));
    atkInp.addEventListener('change', () => updateEquipmentField(item.id, 'attackBonus', parseInt(atkInp.value, 10) || 0));
    dmgInp.addEventListener('change', () => updateEquipmentField(item.id, 'weaponBonus', parseInt(dmgInp.value, 10) || 0));

    const attrValue = () => getActiveAgent()?.attrs[attrSel.value] ?? 0;

    // Rolar ataque: 2d10 + atributo + bônus extra
    atkBtn.addEventListener('click', () => {
      const bonus = parseInt(atkInp.value, 10) || 0;
      // Doutrina ativa: Princípio (+1), Sobretensão (Vantagem), margem de Axioma e notas da Fragilidade
      rollAttack(item.name || 'Arma', attrValue(), attrSel.value.toUpperCase(), bonus,
                 opcoesDeAtaque(getActiveAgent(), { consumir: true }));
    });

    // Rolar dano: dano da arma + atributo + bônus extra
    dmgBtn.addEventListener('click', () => {
      const bonus = parseInt(dmgInp.value, 10) || 0;
      const extra = dadosExtrasDeDano(getActiveAgent(), { consumir: true });   // Fratura: Sobretensão / Instinto do Limiar (+1d4)
      const profAgora = bonusDeProficiencia(getActiveAgent(), item);
      rollWeapon(`${item.name || 'Arma'} — Dano`, extra ? `${danoEfetivo}${extra.expr}` : danoEfetivo, attrValue(), attrSel.value.toUpperCase(), bonus, {
        nota: extra ? extra.nota : '',
        extras: profAgora ? [{ rotulo: `Proficiência (${profAgora.tipo})`, curto: profAgora.tipo, valor: profAgora.valor }] : [],
      });
    });

    // Assinatura de Perfil: abrir o painel, rolar e ajustar os dados da arma
    row.querySelector('[data-sig]')?.addEventListener('click', () => { alternarAssinatura(item.id); renderWeapons(getActiveAgent()); });
    row.querySelectorAll('[data-sig-rolar]').forEach(b => b.addEventListener('click', () =>
      rolarAssinatura(getActiveAgent(), item, b.dataset.sigRolar, { dano: danoEfetivo })));
    row.querySelectorAll('[data-sig-campo]').forEach(sel => sel.addEventListener('change', () => {
      salvarCampoArma(getActiveAgent(), item.id, sel.dataset.sigCampo, sel.value);
      renderWeapons(getActiveAgent());
    }));

    list.appendChild(row);
  });
}
function populateTab3(agent) {
  $('#rd-val').value      = agent.rd ?? 0;
  $('#credits-val').value = agent.credits ?? 0;

  // RD tier presets
  $$('.rd-preset').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.tier === (agent.rdTier || 'comum'));
  });

  renderEquipmentTable(agent);
  renderVehicleTable(agent);
  renderConsumableTable(agent);
}

export function renderEquipmentTable(agent) {
  const tbody = $('#equipment-body');
  const empty = $('#equipment-empty');
  tbody.innerHTML = '';
  if (!agent.equipment?.length) { empty.style.display = ''; return; }
  empty.style.display = 'none';
  agent.equipment.forEach(item => tbody.appendChild(buildEquipmentRow(item)));
}

function buildEquipmentRow(item) {
  const tr = document.createElement('tr');
  tr.dataset.equipId = item.id;

  [
    { key: 'name',         ph: 'Nome...' },
    { key: 'description',  ph: 'Descrição...' },
    { key: 'market',       kind: 'market' },
    { key: 'damage',       ph: 'Ex.: 1d8' },
    { key: 'range',        ph: 'Ex.: Adjacente' },
    { key: 'modules',      ph: 'Ex.: Acuidade, Alcance' },
    { key: 'price',        ph: '—' },
    { key: 'qty',          ph: '1', type: 'number' },
    { key: 'weaponWeight', ph: '+0', title: 'Modificador de Iniciativa: Desarmado +1 · Leve +0 · Médio −1 · Pesado −2' },
  ].forEach(f => {
    const td = document.createElement('td');
    let el;

    if (f.kind === 'market') {
      // Nível de Mercado: lista fechada (A — Aberto · R — Restrito · N/M — Negro/Militar)
      el = document.createElement('select');
      el.className = 'eq-input eq-select';
      getMarketOptions(item.market).forEach(o => {
        const opt = document.createElement('option');
        opt.value = o.value;
        opt.textContent = o.label;
        el.appendChild(opt);
      });
      el.value = item.market ?? '';
    } else {
      el = document.createElement('input');
      el.className   = 'eq-input';
      el.type        = f.type || 'text';
      el.value       = item[f.key] ?? '';
      el.placeholder = f.ph || '';
      if (f.title) el.title = f.title;
    }

    el.addEventListener('change', () => {
      let val = el.value;
      // Peso: número com sinal (+1, -2, 0). Aceita o "menos" tipográfico dos teclados.
      if (f.key === 'weaponWeight') {
        val = normalizeWeaponWeight(val);
        el.value = val;
      }
      updateEquipmentField(item.id, f.key, val);
      if (f.key === 'damage') renderWeapons(getActiveAgent());
      if (f.key === 'name' || f.key === 'weaponWeight') populateInitiativeWeaponSelect(getActiveAgent());
    });
    td.appendChild(el);
    tr.appendChild(td);
  });

  const tdBtn = document.createElement('td');
  const btn   = document.createElement('button');
  btn.className = 'btn-remove-row'; btn.textContent = '✕';
  btn.addEventListener('click', () => {
    removeEquipment(item.id); tr.remove();
    if (!getActiveAgent().equipment.length) $('#equipment-empty').style.display = '';
    renderWeapons(getActiveAgent());
    populateInitiativeWeaponSelect(getActiveAgent());
  });
  tdBtn.appendChild(btn);
  tr.appendChild(tdBtn);
  return tr;
}

/* ── Veículos ── */
export function renderVehicleTable(agent) {
  const list  = $('#vehicle-list');
  const empty = $('#vehicle-empty');
  if (!list) return;
  $$('.vehicle-card', list).forEach(c => c.remove());
  if (!agent.vehicles?.length) { if (empty) empty.style.display = ''; return; }
  if (empty) empty.style.display = 'none';
  agent.vehicles.forEach(item => list.appendChild(buildVehicleCard(item)));
}

function buildVehicleCard(item) {
  const card = document.createElement('div');
  card.className = 'vehicle-card';
  card.dataset.vehicleId = item.id;

  const categories = [
    { val: 'leve',   label: 'Leve' },
    { val: 'medio',  label: 'Médio' },
    { val: 'pesado', label: 'Pesado' },
    { val: 'aereo',  label: 'Aéreo' },
  ];
  const catButtons = categories.map(c =>
    `<button class="vehicle-cat-btn${item.category === c.val ? ' active' : ''}" data-cat="${c.val}">${c.label}</button>`
  ).join('');

  const critHexes = [0, 1, 2].map(i =>
    `<button class="hex-pip hex-pip--sm hex-pip--red${item.criticalInjuries[i] ? ' active' : ''}" data-crit-index="${i}" aria-label="Lesão crítica ${i + 1}" title="Lesão crítica ${i + 1}"></button>`
  ).join('');

  card.innerHTML = `
    <div class="vehicle-card__top">
      <input class="vehicle-name-input" type="text" placeholder="Nome / Modelo / Mercado..." value="${esc(item.name || '')}" />
      <button class="vehicle-remove" title="Remover veículo">✕</button>
    </div>
    <div class="vehicle-cat-row">${catButtons}</div>
    <div class="vehicle-fields-row">
      <div class="vehicle-field">
        <label class="vehicle-field__label">Casco</label>
        <div class="vehicle-field__pair">
          <input class="vehicle-input vehicle-input--xs" type="text" data-field="cascoCur" placeholder="0" value="${esc(item.cascoCur||'')}" />
          <span class="vehicle-field__sep">/</span>
          <input class="vehicle-input vehicle-input--xs" type="text" data-field="cascoMax" placeholder="0" value="${esc(item.cascoMax||'')}" />
        </div>
      </div>
      <div class="vehicle-field">
        <label class="vehicle-field__label">Blindagem (RD)</label>
        <input class="vehicle-input vehicle-input--xs" type="text" data-field="rd" placeholder="0" value="${esc(item.rd||'')}" />
      </div>
      <div class="vehicle-field">
        <label class="vehicle-field__label">Manobra</label>
        <input class="vehicle-input vehicle-input--xs" type="text" data-field="maneuver" placeholder="0" value="${esc(item.maneuver||'')}" />
      </div>
      <div class="vehicle-field vehicle-field--crit">
        <label class="vehicle-field__label">Lesões Críticas</label>
        <div class="hex-group hex-group--sm">${critHexes}</div>
      </div>
    </div>
    <div class="vehicle-field vehicle-field--full">
      <label class="vehicle-field__label">Propriedades</label>
      <textarea class="vehicle-textarea" data-field="properties" placeholder="Propriedades especiais...">${esc(item.properties||'')}</textarea>
    </div>
  `;

  card.querySelector('.vehicle-name-input').addEventListener('input', e => updateVehicleField(item.id, 'name', e.target.value));
  card.querySelector('.vehicle-remove').addEventListener('click', () => {
    removeVehicle(item.id); card.remove();
    if (!getActiveAgent().vehicles.length) $('#vehicle-empty').style.display = '';
  });
  card.querySelectorAll('.vehicle-cat-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      updateVehicleField(item.id, 'category', btn.dataset.cat);
      card.querySelectorAll('.vehicle-cat-btn').forEach(b => b.classList.toggle('active', b === btn));
    });
  });
  card.querySelectorAll('[data-field]').forEach(el => {
    const ev = el.tagName === 'TEXTAREA' ? 'input' : 'change';
    el.addEventListener(ev, () => updateVehicleField(item.id, el.dataset.field, el.value));
  });
  card.querySelectorAll('[data-crit-index]').forEach(hex => {
    hex.addEventListener('click', () => {
      const idx = Number(hex.dataset.critIndex);
      toggleVehicleCriticalInjury(item.id, idx);
      const updated = getActiveAgent().vehicles.find(v => v.id === item.id);
      hex.classList.toggle('active', updated.criticalInjuries[idx]);
    });
  });

  return card;
}

/* ── Consumíveis ── */
export function renderConsumableTable(agent) {
  const tbody = $('#consumable-body');
  const empty = $('#consumable-empty');
  if (!tbody) return;
  tbody.innerHTML = '';
  if (!agent.consumables?.length) { if (empty) empty.style.display = ''; return; }
  if (empty) empty.style.display = 'none';
  agent.consumables.forEach(item => tbody.appendChild(buildConsumableRow(item)));
}

function buildConsumableRow(item) {
  const tr = document.createElement('tr');
  tr.dataset.consumableId = item.id;

  const tdName = document.createElement('td');
  const nameInp = document.createElement('input');
  nameInp.className = 'eq-input';
  nameInp.type = 'text';
  nameInp.placeholder = 'Nome...';
  nameInp.value = item.name ?? '';
  nameInp.addEventListener('change', () => updateConsumableField(item.id, 'name', nameInp.value));
  tdName.appendChild(nameInp);

  const tdFunc = document.createElement('td');
  const funcSel = document.createElement('select');
  funcSel.className = 'weapon-attr-select';
  [
    ['sobrevivencia', 'Sobrevivência'],
    ['ofensiva', 'Ofensiva'],
    ['utilidade', 'Utilidade'],
  ].forEach(([val, label]) => {
    const opt = document.createElement('option');
    opt.value = val; opt.textContent = label;
    if ((item.function || 'sobrevivencia') === val) opt.selected = true;
    funcSel.appendChild(opt);
  });
  funcSel.addEventListener('change', () => updateConsumableField(item.id, 'function', funcSel.value));
  tdFunc.appendChild(funcSel);

  const tdDesc = document.createElement('td');
  const descInp = document.createElement('input');
  descInp.className = 'eq-input';
  descInp.type = 'text';
  descInp.placeholder = 'Descrição...';
  descInp.value = item.description ?? '';
  descInp.addEventListener('change', () => updateConsumableField(item.id, 'description', descInp.value));
  tdDesc.appendChild(descInp);

  const tdQty = document.createElement('td');
  const qtyWrap = document.createElement('div');
  qtyWrap.className = 'consumable-qty-ctrl';
  const decBtn = document.createElement('button');
  decBtn.className = 'consumable-qty-btn'; decBtn.textContent = '−';
  const qtyVal = document.createElement('span');
  qtyVal.className = 'consumable-qty-val'; qtyVal.textContent = item.qty ?? 0;
  const incBtn = document.createElement('button');
  incBtn.className = 'consumable-qty-btn'; incBtn.textContent = '+';
  decBtn.addEventListener('click', () => {
    stepConsumableQty(item.id, 'dec');
    qtyVal.textContent = getActiveAgent().consumables.find(c => c.id === item.id).qty;
  });
  incBtn.addEventListener('click', () => {
    stepConsumableQty(item.id, 'inc');
    qtyVal.textContent = getActiveAgent().consumables.find(c => c.id === item.id).qty;
  });
  qtyWrap.append(decBtn, qtyVal, incBtn);
  tdQty.appendChild(qtyWrap);

  const tdBtn = document.createElement('td');
  const removeBtn = document.createElement('button');
  removeBtn.className = 'btn-remove-row'; removeBtn.textContent = '✕';
  removeBtn.addEventListener('click', () => {
    removeConsumable(item.id); tr.remove();
    if (!getActiveAgent().consumables.length) $('#consumable-empty').style.display = '';
  });
  tdBtn.appendChild(removeBtn);

  tr.append(tdName, tdFunc, tdDesc, tdQty, tdBtn);
  return tr;
}

/* ════════════════════════════════════
   ABA 4 — Habilidades com modo edição
════════════════════════════════════ */
function populateTab4(agent) {
  const grid  = $('#abilities-grid');
  const empty = $('#abilities-empty');
  $$('.ability-card', grid).forEach(c => c.remove());
  if (!agent.abilities?.length) { empty.style.display = ''; return; }
  empty.style.display = 'none';
  agent.abilities.forEach(a => grid.insertBefore(buildAbilityCard(a), empty));
}

function buildAbilityCard(ability) {
  const card = document.createElement('div');
  card.className = 'ability-card';
  card.dataset.abilityId = ability.id;
  card.dataset.type      = ability.type || 'ordem';

  const typeLabel = { ordem: 'Ordem', ruina: 'Ruína', adrenalina: 'Adrenalina' }[ability.type] || ability.type;

  card.innerHTML = `
    <div class="ability-card__top-bar">
      <span class="ability-name-view view-only">${esc(ability.name || 'Sem nome')}</span>
      <input class="ability-name-input edit-only" type="text"
             placeholder="Nome da habilidade..." value="${esc(ability.name || '')}" />
      <button class="ability-remove" title="Remover habilidade">✕ Remover</button>
    </div>

    <p class="ability-label">Descrição da Técnica${ability.imitacao ? ' <span class="ability-tag ability-tag--imit">Imitação</span>' : ''}</p>
    <div class="ability-field-view view-only${!ability.description ? ' empty' : ''}">${esc(ability.description || 'Sem descrição.')}</div>
    <textarea class="ability-textarea edit-only" rows="3" placeholder="Descreva o efeito...">${esc(ability.description || '')}</textarea>

    <p class="ability-label">Refinamento${
      ability.refinementBought ? ' <span class="ability-tag ability-tag--on">adquirido</span>'
      : ability.traitId ? ' <span class="ability-tag" title="Compre por 1 PD no cartão Desenvolvimento (aba Status)">não adquirido</span>' : ''}</p>
    <div class="ability-field-view view-only${!ability.refinement ? ' empty' : ''}">${esc(ability.refinement || 'Sem refinamento.')}</div>
    <textarea class="ability-textarea edit-only" rows="2" placeholder="Melhoria ou variação...">${esc(ability.refinement || '')}</textarea>

    <!-- Barra inferior: badge/select à esquerda, Editar à direita -->
    <div class="ability-card__bottom-bar">
      <span class="ability-type-badge ability-type-badge--${ability.type} view-only">${typeLabel}</span>
      <select class="ability-type-select edit-only">
        <option value="ordem"      ${ability.type==='ordem'      ?'selected':''}>Ordem</option>
        <option value="ruina"      ${ability.type==='ruina'      ?'selected':''}>Ruína</option>
        <option value="adrenalina" ${ability.type==='adrenalina' ?'selected':''}>Adrenalina</option>
      </select>
      <button class="ability-edit-btn" title="Editar">✎ Editar</button>
    </div>
  `;

  const nameInput  = card.querySelector('.ability-name-input');
  const nameView   = card.querySelector('.ability-name-view');
  const typeSelect = card.querySelector('.ability-type-select');
  const typeBadge  = card.querySelector('.ability-type-badge');
  const [descView, refView]   = card.querySelectorAll('.ability-field-view');
  const [descArea, refArea]   = card.querySelectorAll('.ability-textarea');
  const editBtn    = card.querySelector('.ability-edit-btn');
  const removeBtn  = card.querySelector('.ability-remove');

  function saveOnBlur() {
    const name = nameInput.value;
    const type = typeSelect.value;
    const desc = descArea.value;
    const ref  = refArea.value;

    updateAbilityField(ability.id, 'name',        name);
    updateAbilityField(ability.id, 'type',        type);
    updateAbilityField(ability.id, 'description', desc);
    updateAbilityField(ability.id, 'refinement',  ref);

    // Update view-mode display
    nameView.textContent   = name || 'Sem nome';
    typeSelect.value       = type;
    typeBadge.textContent  = { ordem:'Ordem', ruina:'Ruína', adrenalina:'Adrenalina' }[type] || type;
    typeBadge.className    = `ability-type-badge ability-type-badge--${type} view-only`;
    card.dataset.type      = type;

    descView.textContent   = desc || 'Sem descrição.';
    descView.classList.toggle('empty', !desc);
    refView.textContent    = ref  || 'Sem refinamento.';
    refView.classList.toggle('empty', !ref);
  }

  // Blur-to-save on each editable field
  [nameInput, typeSelect, descArea, refArea].forEach(el => {
    el.addEventListener('blur', () => {
      // Small delay so clicking editBtn doesn't double-fire
      setTimeout(saveOnBlur, 100);
    });
  });

  editBtn.addEventListener('click', () => {
    const isEditing = card.classList.toggle('editing');
    editBtn.textContent = isEditing ? '✓ Pronto' : '✎ Editar';
    editBtn.classList.toggle('editing', isEditing);
    if (isEditing) nameInput.focus();
    else saveOnBlur();
  });

  removeBtn.addEventListener('click', () => {
    devolverPorHabilidade(ability.id);   // se foi comprada com PD, devolve Traço e Refinamento
    removeAbility(ability.id);
    card.remove();
    if (!getActiveAgent().abilities.length) $('#abilities-empty').style.display = '';
  });

  return card;
}

/* ════════════════════════════════════
   ABA 5 — LOGBOOK
════════════════════════════════════ */

let _activeNoteId = null;

function populateTab5(agent) {
  _activeNoteId = null;
  renderLogbookList(agent);
  showLogbookEmpty();
}

function renderLogbookList(agent) {
  const list  = $('#logbook-list');
  const empty = $('#logbook-list-empty');
  if (!list) return;

  $$('.logbook-item', list).forEach(i => i.remove());

  const notes = agent.notes || [];
  if (!notes.length) {
    if (empty) empty.style.display = '';
    return;
  }
  if (empty) empty.style.display = 'none';

  notes.forEach((note, idx) => {
    const li = document.createElement('li');
    li.className = 'logbook-item';
    li.dataset.noteId = note.id;
    if (note.id === _activeNoteId) li.classList.add('active');

    li.innerHTML = `
      <span class="logbook-item__slash">/</span>
      <span class="logbook-item__title">${esc(note.title || `NOTA #${String(idx+1).padStart(2,'0')}`)}</span>
    `;

    li.addEventListener('click', () => openLogbookNote(note.id));
    list.appendChild(li);
  });
}

function openLogbookNote(noteId) {
  const agent = getActiveAgent();
  const note  = agent.notes.find(n => n.id === noteId);
  if (!note) return;

  _activeNoteId = noteId;

  // Highlight active in sidebar
  $$('.logbook-item').forEach(li => {
    li.classList.toggle('active', li.dataset.noteId === noteId);
  });

  // Fill panel
  const idx     = agent.notes.indexOf(note) + 1;
  const dateStr = note.createdAt
    ? new Date(note.createdAt).toLocaleDateString('pt-BR', { day:'2-digit', month:'short', year:'numeric' }).toUpperCase()
    : '—';

  $('#logbook-entry-index').textContent = `NOTA #${String(idx).padStart(2,'0')}`;
  $('#logbook-entry-date').textContent  = dateStr;
  $('#logbook-entry-title').value   = note.title   || '';
  $('#logbook-entry-content').value = note.content || '';

  // Show entry, hide empty state
  $('#logbook-empty-state').style.display = 'none';
  $('#logbook-entry').hidden = false;

  // Focus content if title is set, otherwise title
  if (note.title) {
    $('#logbook-entry-content').focus();
  } else {
    $('#logbook-entry-title').focus();
  }
}

function showLogbookEmpty() {
  $('#logbook-empty-state').style.display = '';
  $('#logbook-entry').hidden = true;
  _activeNoteId = null;
  $$('.logbook-item').forEach(li => li.classList.remove('active'));
}

function bindLogbook() {
  // Add note
  $('#btn-add-note').addEventListener('click', () => {
    const note  = addNote();
    const agent = getActiveAgent();
    renderLogbookList(agent);
    openLogbookNote(note.id);
  });

  // Close note
  $('#logbook-btn-close').addEventListener('click', showLogbookEmpty);

  // Delete note
  $('#logbook-btn-delete').addEventListener('click', () => {
    if (!_activeNoteId) return;
    removeNote(_activeNoteId);
    showLogbookEmpty();
    renderLogbookList(getActiveAgent());
    showToast('Nota removida.', 'success');
  });

  // Title input
  $('#logbook-entry-title').addEventListener('input', e => {
    if (!_activeNoteId) return;
    updateNoteField(_activeNoteId, 'title', e.target.value, { deferred: true });
    // Update sidebar title live
    const li = $(`.logbook-item[data-note-id="${_activeNoteId}"]`);
    if (li) {
      const agent = getActiveAgent();
      const idx   = agent.notes.findIndex(n => n.id === _activeNoteId) + 1;
      const titleEl = li.querySelector('.logbook-item__title');
      if (titleEl) titleEl.textContent = e.target.value || `NOTA #${String(idx).padStart(2,'0')}`;
    }
  });

  // Content textarea
  $('#logbook-entry-content').addEventListener('input', e => {
    if (!_activeNoteId) return;
    updateNoteField(_activeNoteId, 'content', e.target.value, { deferred: true });
  });
}

/* ════════════════════════════════════
   MODAIS
════════════════════════════════════ */
export function showNewAgentModal()  { $('#new-agent-name').value=''; $('#new-agent-title').value=''; $('#modal-new-agent').hidden=false; $('#new-agent-name').focus(); }
export function hideNewAgentModal()  { $('#modal-new-agent').hidden=true; }

let _pendingDeleteId = null;
export function showDeleteModal(id, name) { _pendingDeleteId=id; $('#delete-agent-name-display').textContent=name||'personagem'; $('#modal-confirm-delete').hidden=false; }
export function hideDeleteModal()         { _pendingDeleteId=null; $('#modal-confirm-delete').hidden=true; }
export function confirmDelete() {
  if (!_pendingDeleteId) return;
  const onSheet = getActiveAgent()?.id === _pendingDeleteId;
  const target = loadAllAgents().find(a => a.id === _pendingDeleteId);
  if (target) releaseCampaign(target); // melhor esforço, não bloqueia a exclusão
  deleteAgent(_pendingDeleteId);
  hideDeleteModal();
  showToast('Personagem deletado.','success');
  if (onSheet) closeSheet(); else renderRoster();
  _pendingDeleteId = null;
}

/* ── Modal: Exportar ── */
export function showExportModal() {
  $('#modal-export').hidden = false;
}
export function hideExportModal() {
  $('#modal-export').hidden = true;
}
function bindExportModal() {
  $('#modal-close-export').addEventListener('click', hideExportModal);
  $('#modal-export').addEventListener('click', e => {
    if (e.target === e.currentTarget) hideExportModal();
  });
  $('#export-btn-json').addEventListener('click', () => {
    exportAgent();
    hideExportModal();
    showToast('Exportado como .json!', 'success');
  });
  $('#export-btn-txt').addEventListener('click', () => {
    exportAgentTxt();
    hideExportModal();
    showToast('Exportado como .txt!', 'success');
  });
}

/* ════════════════════════════════════
   BINDINGS — FICHA
════════════════════════════════════ */
export function bindSheetEvents() {

  // Aviso quando o navegador recusa uma gravação (antes o erro era engolido em silêncio)
  let _ultimoAvisoSalvar = 0;
  setSaveErrorListener(() => {
    if (Date.now() - _ultimoAvisoSalvar < 8000) return;
    _ultimoAvisoSalvar = Date.now();
    showToast('Armazenamento do navegador cheio: as últimas alterações NÃO foram salvas. Apague fichas ou fotos antigas.', 'error');
  });

  // Desenvolvimento: gasto de PD, Potencial Latente, distribuição inicial e Bônus de Progressão
  initDesenvolvimento({ toast: showToast, onChange: refreshAfterDev });
  // Doutrinas de Combate e Assinaturas de Perfil (aba Perícias)
  initDoutrinasUI({ toast: showToast, onChange: refreshAfterDev });

  // Tabs
  $$('.tab').forEach(t => t.addEventListener('click', () => activateTab(Number(t.dataset.tab))));

  // Exportar modal
  bindExportModal();

  // Header
  $('#btn-back').addEventListener('click', closeSheet);
  $('#btn-config').addEventListener('click', showConfigModal);
  bindConfigModal();
  $('#btn-campaign').addEventListener('click', showCampaignModal);
  bindCampaignModal();
  $('#btn-export').addEventListener('click', showExportModal);
  $('#btn-delete-agent').addEventListener('click', () => { const a=getActiveAgent(); if(a) showDeleteModal(a.id,a.name); });

  // ── Foto: novo sistema ──
  // Placeholder clicável (estado vazio)
  $('#photo-placeholder').addEventListener('click', () => $('#photo-input').click());
  // Botão Trocar
  $('#photo-btn-change').addEventListener('click', e => { e.stopPropagation(); $('#photo-input').click(); });
  // Botão Mover — toggle modo
  $('#photo-btn-move').addEventListener('click', e => { e.stopPropagation(); toggleMoveMode(); });
  $('#photo-input').addEventListener('change', handlePhotoUpload);
  bindPhotoDrag();

  // ── Campos data-field ──
  $$('[data-field]', document.getElementById('view-sheet')).forEach(el => {
    const ev = el.tagName==='TEXTAREA' ? 'input' : 'change';
    el.addEventListener(ev, () => {
      const field = el.dataset.field;
      if (!field) return;
      // Texto longo digitado (História, Condições): grava com atraso, sem travar a digitação
      if (el.tagName === 'TEXTAREA') { setFieldDeferred(field, el.value); return; }
      const numFields = ['vidaCur','vidaMax','bmCur','rd','credits','age','birthdate'];
      const val = numFields.includes(field) ? Number(el.value) : el.value;
      // Vida atual passa pelos limites da regra (−10 até a Vida máxima)
      if (field === 'vidaCur') setVidaCur(val); else setField(field, val);
      const agent = getActiveAgent();
      if (field==='vidaCur') el.value = agent.vidaCur;   // mostra o valor já limitado
      if (field==='vidaCur'||field==='vidaMax') { updateVidaBar(agent); updateSummary(agent); }
      if (field==='bmCur')  { setBmCur(val); updateBmBar(agent); updateSummary(agent); }
      if (field==='name')   { $('#sheet-agent-name').textContent = val||'—'; }
      // Forma muda a Proficiência (Assinaturas) e as linhas de compra de Forma
      if (field==='formaPrimaria'||field==='formaSecundaria') { renderDesenvolvimento(agent); renderWeapons(agent); }
      if (field==='title')  { $('#sheet-agent-title').textContent= val||'—'; }
    });
  });

  // ── Steppers de atributo ──
  $$('.stepper-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.target;
      if (!target) return;
      stepAttr(target, btn.dataset.action);
      const agent = getActiveAgent();
      $(`#attr-${target}`).textContent     = agent.attrs[target];
      $(`#attr-bar-${target}`).style.width = `${(agent.attrs[target]/12)*100}%`;
      if (target==='raz'||target==='ins') {
        updateBmBar(agent);
        const newMax = calcBmMax(agent);
        if (agent.bmCur > newMax) { setBmCur(newMax); $('#bm-cur').value=newMax; updateBmBar(getActiveAgent()); }
      }
      updateSummary(agent);
      populateTab2(agent);
      renderDesenvolvimento(agent);
    });
  });

  // ── Botões rápidos Vida / BM ──
  $$('.sqb[data-target]').forEach(btn => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.target; // 'vida' | 'bm'
      const action = btn.dataset.action; // 'max' | 'delta'
      const agent  = getActiveAgent();
      if (!agent) return;

      if (target === 'vida') {
        let cur = agent.vidaCur, max = agent.vidaMax;
        if (action==='max')   cur = max;
        if (action==='delta') {
          const raw = $('#vida-delta-input').value.trim();
          const n   = parseInt(raw, 10);
          if (!isNaN(n)) cur = Math.max(-10, Math.min(max, cur+n));
          $('#vida-delta-input').value = '';
        }
        const prevVida = agent.vidaCur;
        setVidaCur(cur);
        const updatedVida = getActiveAgent();
        $('#vida-cur').value = updatedVida.vidaCur;
        updateVidaBar(updatedVida);
        updateSummary(updatedVida);
        sendStatus('vida', updatedVida.vidaCur - prevVida);
      }

      if (target === 'bm') {
        const max = calcBmMax(agent);
        let cur = agent.bmCur;
        if (action==='max')   cur = max;
        if (action==='delta') {
          const raw = $('#bm-delta-input').value.trim();
          const n   = parseInt(raw, 10);
          if (!isNaN(n)) cur = Math.max(0, Math.min(max, cur+n));
          $('#bm-delta-input').value = '';
        }
        const prevBm = agent.bmCur;
        setBmCur(cur);
        const updatedBm = getActiveAgent();
        $('#bm-cur').value = updatedBm.bmCur;
        updateBmBar(updatedBm);
        updateSummary(updatedBm);
        sendStatus('bm', updatedBm.bmCur - prevBm);
      }
    });
  });

  // Enter nos inputs delta
  ['#vida-delta-input','#bm-delta-input'].forEach(sel => {
    const inp = $(sel);
    if (!inp) return;
    inp.addEventListener('keydown', e => {
      if (e.key === 'Enter') {
        const target = sel.includes('vida') ? 'vida' : 'bm';
        $$(`.sqb[data-target="${target}"][data-action="delta"]`).forEach(b => b.click());
      }
    });
  });

  // ── Contadores Arsenal ──
  $$('.counter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const target  = btn.dataset.target;
      const field   = target==='rd' ? 'rd' : 'credits';
      const inputEl = target==='rd' ? $('#rd-val') : $('#credits-val');
      const next    = btn.dataset.action==='inc' ? (Number(inputEl.value)||0)+1 : Math.max(0,(Number(inputEl.value)||0)-1);
      inputEl.value = next;
      setField(field, next);
    });
  });

  // ── RD Presets ──
  $$('.rd-preset').forEach(btn => {
    btn.addEventListener('click', () => {
      const rd   = Number(btn.dataset.rd);
      const tier = btn.dataset.tier;
      setField('rd', rd);
      setField('rdTier', tier);
      $('#rd-val').value = rd;
      $$('.rd-preset').forEach(b => b.classList.toggle('active', b.dataset.tier===tier));
    });
  });

  // ── Hexágonos Fontes de Ação ──
  $$('#hex-group .hex-pip').forEach(h => {
    h.addEventListener('click', () => {
      if (h.disabled) return;
      pressActionSource(Number(h.dataset.index));
      const states = getActiveAgent().actionSources;
      $$('#hex-group .hex-pip').forEach((el, i) => el.classList.toggle('active', states[i] === true));
    });
  });

  // ── Tipo do Personagem (Ordem / Adrenalina / Ruína) ──
  $$('.char-type-option').forEach(btn => {
    btn.addEventListener('click', () => {
      setField('charType', btn.dataset.type);
      $$('.char-type-option').forEach(b => b.classList.toggle('active', b === btn));
      renderDesenvolvimento(getActiveAgent());   // Imitação do Grimório e Instinto do Limiar dependem do Tipo
    });
  });

  // ── Salvaguarda (testes contra a morte) ──
  [
    ['vida',  '#salvaguarda-vida-group',  'salvaguardaVida'],
    ['morte', '#salvaguarda-morte-group', 'salvaguardaMorte'],
  ].forEach(([track, groupSel, key]) => {
    $$(`${groupSel} .hex-pip`).forEach((h, i) => {
      h.addEventListener('click', () => {
        pressSalvaguarda(track, i);
        const states = getActiveAgent()[key];
        $$(`${groupSel} .hex-pip`).forEach((el, j) => el.classList.toggle('active', states[j] === true));
      });
    });
  });

  // ── Condições Ativas ── (gravadas pelo data-field="activeConditions", com atraso)

  // ── Arsenal: adicionar item ──
  $('#btn-add-equipment').addEventListener('click', () => {
    const item = addEquipment();
    const tbody = $('#equipment-body');
    $('#equipment-empty').style.display = 'none';
    tbody.appendChild(buildEquipmentRow(item));
    renderWeapons(getActiveAgent());
    populateInitiativeWeaponSelect(getActiveAgent());
  });

  // ── Arsenal: forjar arma (Forja das Armas) ──
  $('#btn-forja-equipment')?.addEventListener('click', () => openForja({
    mode: 'player', toast: showToast, useLabel: 'Adicionar ao Arsenal',
    onUse: it => {
      const item = addEquipment();
      if (!item) return;
      Object.entries(it).forEach(([k, v]) => updateEquipmentField(item.id, k, v));
      const a = getActiveAgent();
      renderEquipmentTable(a);
      renderWeapons(a);
      populateInitiativeWeaponSelect(a);
      showToast('Arma adicionada ao Arsenal.', 'success');
    },
  }));

  // ── Arsenal: adicionar veículo ──
  $('#btn-add-vehicle')?.addEventListener('click', () => {
    addVehicle();
    renderVehicleTable(getActiveAgent());
  });

  // ── Arsenal: adicionar consumível ──
  $('#btn-add-consumable')?.addEventListener('click', () => {
    addConsumable();
    renderConsumableTable(getActiveAgent());
  });

  // ── Perícias: seletor de arma para Iniciativa ──
  $('#initiative-weapon-select')?.addEventListener('change', e => {
    setField('initiativeWeaponId', e.target.value);
    const initVal = $('#initiative-val');
    if (initVal) initVal.textContent = calcInitiativeMod(getActiveAgent());
  });

  // ── Perícias: rolar Iniciativa ──
  $('#btn-roll-initiative')?.addEventListener('click', () => {
    rollInitiative();
  });

  // ── Habilidades: adicionar ──
  $('#btn-add-ability').addEventListener('click', () => {
    const a    = addAbility();
    const grid = $('#abilities-grid');
    $('#abilities-empty').style.display = 'none';
    grid.insertBefore(buildAbilityCard(a), $('#abilities-empty'));
  });

  // ── Logbook (Aba 5) ──
  bindLogbook();

  // ── Limpar histórico de rolagens ──
  $('#btn-clear-history').addEventListener('click', () => {
    clearRollHistory();
    populateRollHistory(getActiveAgent());
    // Limpar display atual
    $('#roll-result-skill').textContent = '—';
    $('#roll-d1').textContent           = '—';
    $('#roll-d2').textContent           = '—';
    $('#roll-mod').textContent          = '0';
    $('#roll-total').textContent        = '—';
    $('#roll-total').style.color        = '';
  });
}

/* ════════════════════════════════════
   BINDINGS — ROSTER
════════════════════════════════════ */
export function bindRosterEvents() {
  initCampaign({ toast: showToast, onGrantApplied: refreshAfterGrant });
  initAccount({
    toast: showToast,
    // Fichas baixadas da nuvem: redesenha a central se ela estiver na tela.
    onRosterChanged: () => { if ($('#view-roster')?.classList.contains('active')) renderRoster(); },
  });
  initMaster({
    toast: showToast,
    showView,
    openAccount: showAccountModal,
    onExit: () => { showView('roster'); renderRoster(); },
  });
  $('#btn-account').addEventListener('click', showAccountModal);
  bindAccountModal();
  $('#btn-master').addEventListener('click', openMaster);
  $('#btn-forja-home')?.addEventListener('click', () => openForja({ toast: showToast }));

  $('#btn-new-agent').addEventListener('click', showNewAgentModal);
  $('#modal-close-new').addEventListener('click', hideNewAgentModal);
  $('#modal-cancel-new').addEventListener('click', hideNewAgentModal);
  $('#modal-new-agent').addEventListener('click', e => { if(e.target===e.currentTarget) hideNewAgentModal(); });

  $('#modal-confirm-new').addEventListener('click', () => {
    const name  = $('#new-agent-name').value.trim();
    const title = $('#new-agent-title').value.trim();
    if (!name) { $('#new-agent-name').focus(); showToast('Informe um nome.','error'); return; }
    const agent = createAgent(name, title);
    hideNewAgentModal();
    openSheet(agent.id);
  });
  $('#new-agent-name').addEventListener('keydown', e => { if(e.key==='Enter') $('#modal-confirm-new').click(); });

  $('#modal-close-delete').addEventListener('click', hideDeleteModal);
  $('#modal-cancel-delete').addEventListener('click', hideDeleteModal);
  $('#modal-confirm-delete').addEventListener('click', e => { if(e.target===e.currentTarget) hideDeleteModal(); });
  $('#modal-confirm-delete-btn').addEventListener('click', confirmDelete);

  $('#btn-import').addEventListener('click', () => $('#import-file-input').click());
  $('#import-file-input').addEventListener('change', async e => {
    const file = e.target.files[0];
    if (!file) return;
    const result = await importAgentFromFile(file, { onConflict: name => confirm(`"${name}" já existe. Substituir?`) });
    e.target.value = '';
    if (!result.success) { showToast('Arquivo inválido.','error'); return; }
    showToast(`"${result.agent.name}" importado!`,'success');
    renderRoster();
  });
}

/* ════════════════════════════════════
   FOTO: UPLOAD + DRAG TO REPOSITION
════════════════════════════════════ */
/* ════════════════════════════════════
   MODAL DE CONFIGURAÇÕES
════════════════════════════════════ */
export function showConfigModal() {
  const agent = getActiveAgent();
  if (!agent) return;
  $('#config-webhook-rolagens').value = agent.webhookRolagens || '';
  $('#config-webhook-status').value   = agent.webhookStatus   || '';
  $('#config-feedback-rolagens').textContent = '';
  $('#config-feedback-status').textContent   = '';
  $('#config-feedback-rolagens').className   = 'config-feedback';
  $('#config-feedback-status').className     = 'config-feedback';
  markActiveTheme();
  $('#modal-config').hidden = false;
}

export function hideConfigModal() {
  $('#modal-config').hidden = true;
}

function markActiveTheme() {
  const current = getTheme();
  $$('.theme-option').forEach(btn => {
    btn.classList.toggle('active', btn.dataset.theme === current);
  });
}

/* ════════════════════════════════════
   MODAL DE CAMPANHA (jogador)
════════════════════════════════════ */
function setCampaignFeedback(text, kind = '') {
  const el = $('#campaign-feedback');
  el.textContent = text || '';
  el.className = `config-feedback${kind ? ` ${kind}` : ''}`;
}

function renderCampaignStatus() {
  const agent = getActiveAgent();
  if (!agent || !agent.campaignCode) { setCampaignFeedback(''); return; }
  const st = getCampaignStatus();
  const hhmm = new Date(st.at).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  if (st.state === 'syncing') setCampaignFeedback('Sincronizando...', 'loading');
  else if (st.state === 'ok') setCampaignFeedback(`✓ ${st.message} às ${hhmm}`, 'ok');
  else if (st.state === 'error') setCampaignFeedback(`✗ ${st.message}`, 'error');
  else setCampaignFeedback('Conectada.', 'ok');
}

function renderCampaignModal() {
  const agent = getActiveAgent();
  const linked = !!agent?.campaignCode;
  $('#campaign-btn-disconnect').hidden = !linked;
  $('#campaign-btn-connect').textContent = linked ? 'Trocar código' : 'Conectar';
  renderCampaignStatus();
}

function showCampaignModal() {
  const agent = getActiveAgent();
  if (!agent) return;
  $('#campaign-code-input').value = formatCode(agent.campaignCode);
  renderCampaignModal();
  $('#campaign-account').textContent = cloudReady() ? 'Verificando...' : 'O Firebase ainda não foi configurado neste site (veja o README).';
  if (!cloudReady()) setCampaignFeedback('Recurso indisponível até o Firebase ser configurado.', 'error');
  $('#modal-campaign').hidden = false;
  getAccountLabel().then(t => { if (t) $('#campaign-account').textContent = `Conectado como: ${t}`; });
}

function hideCampaignModal() { $('#modal-campaign').hidden = true; }

function bindCampaignModal() {
  $('#modal-close-campaign').addEventListener('click', hideCampaignModal);
  $('#modal-cancel-campaign').addEventListener('click', hideCampaignModal);
  $('#modal-campaign').addEventListener('click', e => { if (e.target === e.currentTarget) hideCampaignModal(); });
  onCampaignStatus(() => { if (!$('#modal-campaign').hidden) renderCampaignStatus(); });

  // Formata enquanto digita: XXXX-XXXX
  $('#campaign-code-input').addEventListener('input', e => {
    const n = normalizeCode(e.target.value).slice(0, 8);
    e.target.value = n.length > 4 ? `${n.slice(0, 4)}-${n.slice(4)}` : n;
  });
  $('#campaign-code-input').addEventListener('keydown', e => { if (e.key === 'Enter') $('#campaign-btn-connect').click(); });

  $('#campaign-btn-connect').addEventListener('click', async () => {
    setCampaignFeedback('Conectando...', 'loading');
    const r = await connectCampaign($('#campaign-code-input').value);
    if (!r.ok) { setCampaignFeedback(r.error, 'error'); return; }
    showToast(r.campaignName ? `Conectado à campanha "${r.campaignName}"!` : 'Conectado à campanha!', 'success');
    renderCampaignModal();
  });

  $('#campaign-btn-disconnect').addEventListener('click', async () => {
    if (!confirm('Desconectar desta campanha? O mestre deixará de ver esta ficha.')) return;
    const r = await disconnectCampaign();
    $('#campaign-code-input').value = '';
    showToast(r.warning || 'Desconectado da campanha.', r.warning ? '' : 'success');
    renderCampaignModal();
  });

  $('#campaign-btn-account').addEventListener('click', () => {
    if (!cloudReady()) { setCampaignFeedback('Configure o Firebase primeiro.', 'error'); return; }
    hideCampaignModal();
    showAccountModal();
  });
}

/* ════════════════════════════════════
   MODAL DE CONTA (jogador e mestre)
════════════════════════════════════ */
function setAccountFeedback(text, kind = '') {
  const el = $('#account-feedback');
  el.textContent = text || '';
  el.className = `config-feedback${kind ? ` ${kind}` : ''}`;
}

function renderAccountSyncStatus() {
  const st = getAccountStatus();
  if (st.state === 'syncing') { setAccountFeedback('Sincronizando...', 'loading'); return; }
  const hhmm = new Date(st.at).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  if (st.state === 'ok') setAccountFeedback(`✓ ${st.message} às ${hhmm}`, 'ok');
  else if (st.state === 'error') setAccountFeedback(`✗ ${st.message}`, 'error');
}

async function renderAccountModal() {
  if (!accountReady()) {
    $('#account-status').textContent = 'O Firebase ainda não foi configurado neste site (veja o README).';
    $('#account-guest').hidden = true; $('#account-user').hidden = true;
    return;
  }
  const info = await getAccountInfo();
  $('#account-guest').hidden = info.loggedIn;
  $('#account-user').hidden  = !info.loggedIn;
  $('#account-status').textContent = info.loggedIn
    ? `Conectado como: ${info.label}`
    : 'Sem conta — suas fichas ficam só neste navegador.';
  if (info.loggedIn) renderAccountSyncStatus();
}

export function showAccountModal() {
  setAccountFeedback('');
  $('#account-password').value = '';
  $('#modal-account').hidden = false;
  renderAccountModal();
}
function hideAccountModal() { $('#modal-account').hidden = true; }

async function handleAccountResult(r, okToast) {
  if (!r.ok) { setAccountFeedback(r.error, 'error'); return; }
  $('#account-password').value = '';
  showToast(okToast, 'success');
  await renderAccountModal();
  if (r.warning) setAccountFeedback(r.warning, 'error');
  if (getActiveAgent()?.campaignCode) { /* o vínculo com a campanha segue o mesmo uid; nada a refazer aqui */ }
}

function bindAccountModal() {
  $('#modal-close-account').addEventListener('click', hideAccountModal);
  $('#modal-cancel-account').addEventListener('click', hideAccountModal);
  $('#modal-account').addEventListener('click', e => { if (e.target === e.currentTarget) hideAccountModal(); });
  onAccountStatus(() => { if (!$('#modal-account').hidden && !$('#account-user').hidden) renderAccountSyncStatus(); });
  onAccountChange(() => { if (!$('#modal-account').hidden) renderAccountModal(); });

  const creds = () => [$('#account-email').value, $('#account-password').value];
  $('#account-password').addEventListener('keydown', e => { if (e.key === 'Enter') $('#account-btn-signin').click(); });

  $('#account-btn-signin').addEventListener('click', async () => {
    setAccountFeedback('Entrando...', 'loading');
    handleAccountResult(await accountSignIn(...creds()), 'Você entrou! Suas fichas estão sendo sincronizadas.');
  });
  $('#account-btn-signup').addEventListener('click', async () => {
    setAccountFeedback('Criando conta...', 'loading');
    handleAccountResult(await accountSignUp(...creds()), 'Conta criada! Suas fichas estão sendo guardadas na nuvem.');
  });
  $('#account-btn-google').addEventListener('click', async () => {
    setAccountFeedback('Abrindo o login do Google...', 'loading');
    handleAccountResult(await accountGoogle(), 'Você entrou com o Google! Suas fichas estão sendo sincronizadas.');
  });
  $('#account-btn-reset').addEventListener('click', async () => {
    const r = await accountResetPassword($('#account-email').value);
    if (!r.ok) { setAccountFeedback(r.error, 'error'); return; }
    setAccountFeedback('Enviamos um e-mail para redefinir a senha (veja também o spam).', 'ok');
  });
  $('#account-btn-sync').addEventListener('click', async () => {
    setAccountFeedback('Sincronizando...', 'loading');
    await syncNow({ full: true });
    renderAccountSyncStatus();
    if ($('#view-roster')?.classList.contains('active')) renderRoster();
  });
  $('#account-btn-signout').addEventListener('click', async () => {
    if (!confirm('Sair da conta? As fichas continuam salvas neste navegador e na nuvem.')) return;
    await accountSignOut();
    setAccountFeedback('');
    showToast('Você saiu da conta.', 'success');
    renderAccountModal();
  });
}

function bindConfigModal() {
  $('#modal-close-config').addEventListener('click', hideConfigModal);
  $('#modal-cancel-config').addEventListener('click', hideConfigModal);
  $('#modal-config').addEventListener('click', e => {
    if (e.target === e.currentTarget) hideConfigModal();
  });

  // Seletor de tema — aplica imediatamente ao clicar
  $$('.theme-option').forEach(btn => {
    btn.addEventListener('click', () => {
      setTheme(btn.dataset.theme);
      markActiveTheme();
      showToast('Tema aplicado!', 'success');
    });
  });

  $('#modal-save-config').addEventListener('click', () => {
    const rolagens = $('#config-webhook-rolagens').value.trim();
    const status   = $('#config-webhook-status').value.trim();
    setField('webhookRolagens', rolagens);
    setField('webhookStatus',   status);
    hideConfigModal();
    showToast('Configurações salvas!', 'success');
  });

  // Testar rolagens
  $('#config-test-rolagens').addEventListener('click', async () => {
    const url = $('#config-webhook-rolagens').value.trim();
    const fb  = $('#config-feedback-rolagens');
    if (!url) { fb.textContent = 'Cole uma URL antes de testar.'; fb.className = 'config-feedback error'; return; }
    fb.textContent = 'Enviando...'; fb.className = 'config-feedback loading';
    const ok = await sendTest(url, 'rolagens');
    fb.textContent = ok ? '✓ Mensagem enviada com sucesso!' : '✗ Falha — verifique a URL.';
    fb.className   = `config-feedback ${ok ? 'ok' : 'error'}`;
  });

  // Testar status
  $('#config-test-status').addEventListener('click', async () => {
    const url = $('#config-webhook-status').value.trim();
    const fb  = $('#config-feedback-status');
    if (!url) { fb.textContent = 'Cole uma URL antes de testar.'; fb.className = 'config-feedback error'; return; }
    fb.textContent = 'Enviando...'; fb.className = 'config-feedback loading';
    const ok = await sendTest(url, 'status');
    fb.textContent = ok ? '✓ Mensagem enviada com sucesso!' : '✗ Falha — verifique a URL.';
    fb.className   = `config-feedback ${ok ? 'ok' : 'error'}`;
  });
}

/* ── Foto do personagem ──
   Fotos de celular têm vários MB e estouram o limite do localStorage (~5 MB para
   TODAS as fichas juntas): o navegador recusava a gravação e a foto sumia ao sair
   da ficha. Por isso a imagem é reduzida antes de salvar, e a tela só mostra a foto
   depois que a gravação realmente funcionou. */
const FOTO_TENTATIVAS = [[1000, 0.85], [700, 0.75], [450, 0.7]];   // [lado máximo px, qualidade JPEG]
const FOTO_LEVE = 300_000;                                          // já é leve: mantém como está

function lerArquivoComoDataUrl(file) {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload  = () => resolve(r.result);
    r.onerror = () => reject(r.error);
    r.readAsDataURL(file);
  });
}

/** Reduz uma imagem (data URL) para JPEG com no máximo `lado` px. Devolve '' se não conseguir decodificar. */
function reduzirImagem(dataUrl, lado, qualidade) {
  return new Promise(resolve => {
    const img = new Image();
    img.onload = () => {
      try {
        const k = Math.min(1, lado / Math.max(img.naturalWidth, img.naturalHeight));
        const c = document.createElement('canvas');
        c.width  = Math.max(1, Math.round(img.naturalWidth  * k));
        c.height = Math.max(1, Math.round(img.naturalHeight * k));
        const ctx = c.getContext('2d');
        ctx.fillStyle = '#0b1426';            // fundo para PNG/WebP com transparência
        ctx.fillRect(0, 0, c.width, c.height);
        ctx.drawImage(img, 0, 0, c.width, c.height);
        resolve(c.toDataURL('image/jpeg', qualidade));
      } catch { resolve(''); }
    };
    img.onerror = () => resolve('');
    img.src = dataUrl;
  });
}

async function handlePhotoUpload(e) {
  const file = e.target.files[0];
  e.target.value = '';
  if (!file) return;
  if (!file.type.startsWith('image/')) { showToast('Escolha um arquivo de imagem (JPG, PNG ou WebP).', 'error'); return; }

  let original;
  try { original = await lerArquivoComoDataUrl(file); }
  catch { showToast('Não foi possível ler o arquivo.', 'error'); return; }

  // candidatos do melhor para o mais leve; o primeiro que o navegador aceitar gravar vale
  const candidatos = [];
  if (original.length <= FOTO_LEVE) candidatos.push(() => original);
  for (const [lado, q] of FOTO_TENTATIVAS) candidatos.push(() => reduzirImagem(original, lado, q));

  let b64 = '', decodificou = false;
  for (const gerar of candidatos) {
    const cand = await gerar();
    if (!cand) continue;
    decodificou = true;
    if (setPhoto(cand)) { b64 = cand; break; }
  }

  if (!b64) {
    showToast(decodificou
      ? 'Não foi possível salvar a foto: o armazenamento do navegador está cheio. Apague fichas ou fotos antigas e tente de novo.'
      : 'Não foi possível abrir essa imagem. Tente um arquivo JPG, PNG ou WebP.', 'error');
    return;
  }

  const photo       = $('#agent-photo');
  const wrapper     = $('#photo-wrapper');
  const placeholder = $('#photo-placeholder');

  photo.src                  = b64;
  photo.style.objectPosition = '50% 50%';
  photo.style.transform      = 'scale(1)';
  photo.style.transformOrigin= '50% 50%';
  photo.style.display        = 'block';
  wrapper.classList.add('has-photo');
  wrapper.classList.remove('move-active');
  if (placeholder) placeholder.style.display = 'none';

  const zoomInput = $('#photo-zoom-input');
  const zoomLabel = $('#photo-zoom-label');
  if (zoomInput) zoomInput.value = 1;
  if (zoomLabel) zoomLabel.textContent = 'zoom 1.0×';

  showToast('Foto atualizada!', 'success');
}

/**
 * Fotos grandes que já estavam guardadas (de versões antigas) ocupam o limite do
 * navegador e fazem outras gravações falharem. Reduz as pesadas em segundo plano.
 */
export async function reduzirFotosPesadas() {
  const PESADA = 600_000;
  const ids = loadAllAgents().filter(a => a.photo && a.photo.length > PESADA).map(a => a.id);
  for (const id of ids) {
    if (getActiveAgent()?.id === id) continue;               // não mexe na ficha aberta
    const atual = loadAllAgents().find(a => a.id === id);
    if (!atual?.photo) continue;
    const menor = await reduzirImagem(atual.photo, FOTO_TENTATIVAS[0][0], FOTO_TENTATIVAS[0][1]);
    if (!menor || menor.length >= atual.photo.length) continue;
    const todos = loadAllAgents();                            // lê de novo: pode ter mudado durante a espera
    const i = todos.findIndex(a => a.id === id);
    if (i === -1 || todos[i].photo !== atual.photo) continue;
    todos[i] = { ...todos[i], photo: menor };
    replaceAllAgentsSilently(todos);
  }
}

/* Toggle modo mover (ativa/desativa drag + zoom) */
function toggleMoveMode() {
  const wrapper = $('#photo-wrapper');
  const btn     = $('#photo-btn-move');
  if (!wrapper.classList.contains('has-photo')) return;
  const active = wrapper.classList.toggle('move-active');
  if (btn) btn.classList.toggle('active', active);
}

function bindPhotoDrag() {
  const wrapper = $('#photo-wrapper');
  const photo   = $('#agent-photo');
  let dragging  = false;
  let startX, startY, startOX, startOY;

  function isMoveActive() { return wrapper.classList.contains('move-active'); }

  function applyZoom(scale) {
    const agent = getActiveAgent();
    const ox    = agent?.photoOffsetX ?? 50;
    const oy    = agent?.photoOffsetY ?? 50;
    photo.style.transform       = `scale(${scale})`;
    photo.style.transformOrigin = `${ox}% ${oy}%`;
    const label = $('#photo-zoom-label');
    const input = $('#photo-zoom-input');
    if (label) label.textContent = `zoom ${scale.toFixed(1)}×`;
    if (input) input.value = scale;
  }

  function savePosition(deferred = false) {
    const pos   = photo.style.objectPosition.match(/([\d.]+)%\s+([\d.]+)%/);
    const scale = parseFloat(photo.style.transform?.match(/scale\(([\d.]+)\)/)?.[1] ?? 1);
    if (pos) setPhotoOffset(parseFloat(pos[1]), parseFloat(pos[2]), scale, { deferred });
  }

  // ── Zoom slider ──
  wrapper.addEventListener('input', e => {
    if (e.target.id !== 'photo-zoom-input') return;
    applyZoom(parseFloat(e.target.value));
    savePosition(true);   // o slider dispara dezenas de vezes por segundo
  });

  // ── Scroll wheel zoom (só no modo mover) ──
  wrapper.addEventListener('wheel', e => {
    if (!isMoveActive()) return;
    const agent = getActiveAgent();
    if (!agent?.photo) return;
    e.preventDefault();
    const cur  = parseFloat(photo.style.transform?.match(/scale\(([\d.]+)\)/)?.[1] ?? 1);
    const next = Math.max(1, Math.min(3, cur + (e.deltaY < 0 ? 0.1 : -0.1)));
    applyZoom(next);
    savePosition(true);
  }, { passive: false });

  // ── Mouse drag (só no modo mover) ──
  wrapper.addEventListener('mousedown', e => {
    if (!isMoveActive()) return;
    const agent = getActiveAgent();
    if (!agent?.photo || e.button !== 0) return;
    if (e.target.id === 'photo-zoom-input') return;
    if (e.target.closest('.photo-ctrl-btn')) return;
    dragging = true;
    startX   = e.clientX; startY  = e.clientY;
    startOX  = agent.photoOffsetX ?? 50;
    startOY  = agent.photoOffsetY ?? 50;
    photo.classList.add('dragging');
    e.preventDefault();
  });

  document.addEventListener('mousemove', e => {
    if (!dragging) return;
    const dx   = e.clientX - startX;
    const dy   = e.clientY - startY;
    const W    = wrapper.offsetWidth;
    const H    = wrapper.offsetHeight;
    const newX = Math.max(0, Math.min(100, startOX - (dx / W) * 100));
    const newY = Math.max(0, Math.min(100, startOY - (dy / H) * 100));
    photo.style.objectPosition  = `${newX}% ${newY}%`;
    photo.style.transformOrigin = `${newX}% ${newY}%`;
  });

  document.addEventListener('mouseup', () => {
    if (!dragging) return;
    dragging = false;
    photo.classList.remove('dragging');
    savePosition();
  });

  // ── Touch drag (só no modo mover) ──
  wrapper.addEventListener('touchstart', e => {
    if (!isMoveActive()) return;
    const agent = getActiveAgent();
    if (!agent?.photo || e.touches.length !== 1) return;
    const t  = e.touches[0];
    dragging = true;
    startX   = t.clientX; startY = t.clientY;
    startOX  = agent.photoOffsetX ?? 50;
    startOY  = agent.photoOffsetY ?? 50;
    e.preventDefault();
  }, { passive: false });

  document.addEventListener('touchmove', e => {
    if (!dragging) return;
    const t    = e.touches[0];
    const dx   = t.clientX - startX;
    const dy   = t.clientY - startY;
    const W    = wrapper.offsetWidth;
    const H    = wrapper.offsetHeight;
    const newX = Math.max(0, Math.min(100, startOX - (dx / W) * 100));
    const newY = Math.max(0, Math.min(100, startOY - (dy / H) * 100));
    photo.style.objectPosition  = `${newX}% ${newY}%`;
    photo.style.transformOrigin = `${newX}% ${newY}%`;
    e.preventDefault();
  }, { passive: false });

  document.addEventListener('touchend', () => {
    if (!dragging) return;
    dragging = false;
    savePosition();
  });

  // ── Init zoom from saved state ──
  const agent = getActiveAgent();
  if (agent?.photo) applyZoom(agent.photoScale ?? 1);
}

/* ── helper ── */
function esc(s) {
  return String(s||'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}
