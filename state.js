/* ══════════════════════════════════════════════════════
   DISSONÂNCIA & MÁCULA — state.js  (v2)
   ══════════════════════════════════════════════════════ */

import { pdGastos, pdDisponiveis, calcProgressao, contarCompras, plLegado, PD_ACUMULADO_MAX, pdMinimo } from './regras-dev.js';
import { doutrinasAdquiridas, doutrina, pesoNaIniciativa, PROFICIENCIA_FORMA, temProficienciaDaForma, temRefinoDaForma, migrarDoutrinasLegadas } from './doutrinas.js';

const STORAGE_KEY = 'limiar_agents';

function createDefaultAgent(name = 'Novo Personagem', title = '') {
  return {
    id:        generateId(),
    createdAt: Date.now(),
    updatedAt: Date.now(),

    // Aba 0 — Identidade
    name, title,
    formaPrimaria: '', formaSecundaria: '',
    age: '', birthdate: '', history: '',
    photo: '',
    photoOffsetX: 50,   // % object-position horizontal
    photoOffsetY: 50,   // % object-position vertical
    photoScale:   1,    // zoom 1x–3x

    // Discord webhooks (por personagem)
    webhookRolagens: '',
    webhookStatus:   '',

    // Aba 1 — Atributos (0–12)
    attrs: { raz: 0, ins: 0, pre: 0, prs: 0, fis: 0 },

    // Aba 1 — Status Vitais
    vidaCur: 0, vidaMax: 0,
    bmCur:   0,

    // Fonte
    fonteCur: 0,

    // Tipo do personagem: Ordem | Adrenalina | Ruína
    charType: '',

    // Fontes de Ação
    actionSources: [false, false, false, false, false],

    // Salvaguarda — testes contra a morte (3 hexágonos Vida / 3 hexágonos Morte)
    salvaguardaVida:  [false, false, false],
    salvaguardaMorte: [false, false, false],

    // Condições Ativas (texto livre)
    activeConditions: '',

    // Campanha: código compartilhado com o mestre e concessões já aplicadas
    campaignCode: '',
    appliedGrantIds: [],

    // Aba 1 — Desenvolvimento
    devAprendizado:     0,   // PA: 0–4 (a cada 5 PA viram 1 PD)
    devDesenvolvimento: 0,   // PD acumulados (gastos + disponíveis)
    devPotencial:       0,   // aumentos de Potencial Latente: 0–10
    devLog:             [],  // compras de PD: [{ id, tipo, custo, n?, vida?, attrs?, ts }]
    distribInicial:     false, // distribuição inicial 4/3/2/2/1 já aplicada (pág. 17)
    progUsos:           {},  // usos já gastos dos Bônus de Progressão: { b3: 1, … }
    doutrinaAtiva:      '',  // 'eixo' | 'fio' | 'egide' | 'contrapeso' | 'impulso' | 'sintese' | 'fratura' (só uma ativa)

    // Aba 2 — Histórico de rolagens (persistido)
    rollHistory: [],         // [{ skill, d1, d2, mod, total, ts }]

    // Aba 2 — Arma escolhida para cálculo de Iniciativa
    initiativeWeaponId: '',

    // Aba 3 — Arsenal
    rd: 0, credits: 0,
    rdTier: 'comum',         // 'comum' | 'desenvolvido' | 'avancado'
    equipment: [],
    vehicles: [],
    consumables: [],

    // Aba 4 — Habilidades
    abilities: [],

    // Aba 5 — Anotações
    notes: [],
  };
}

function createEquipmentItem() {
  return { id: generateId(), name: '', description: '', market: '', damage: '', range: '', price: '', qty: 1, weaponAttr: 'fis', weaponBonus: 0, attackBonus: 0, weaponWeight: '+0', modules: '', profAuto: true };
}

function createVehicleItem() {
  return {
    id: generateId(),
    name: '', market: '', category: 'leve',   // 'leve' | 'medio' | 'pesado' | 'aereo'
    cascoCur: '', cascoMax: '',
    rd: '',
    maneuver: '',
    criticalInjuries: [false, false, false],
    properties: '',
  };
}

function createConsumable() {
  return { id: generateId(), name: '', function: 'sobrevivencia', description: '', qty: 1 };
}

function createAbility() {
  return { id: generateId(), name: '', type: 'ordem', description: '', refinement: '' };
}

function createNote() {
  return { id: generateId(), title: '', content: '', createdAt: Date.now() };
}

function generateId() {
  return `agent_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

/** Descrição gerada pela Forja: "Uma Mão · Lâmina · Corpo-a-corpo · Cortante. …" */
const FORJA_DESC = /^[^·]+·\s*(Lâmina|Haste|Maça|Punho|Flexível|Cano|Arco|Defesa)\s*·[^·]+·/;

function mergeWithDefaults(agent) {
  const defaults = createDefaultAgent();
  const merged   = { ...defaults, ...agent };
  merged.attrs   = { ...defaults.attrs, ...(agent.attrs || {}) };
  merged.actionSources = Array.isArray(agent.actionSources) ? agent.actionSources : defaults.actionSources;
  merged.equipment  = Array.isArray(agent.equipment)
    ? agent.equipment.map(e => {
        const item = { weaponAttr: 'fis', weaponBonus: 0, attackBonus: 0, weaponWeight: '+0', modules: '', ...e };
        // +1 do tipo de dano agora é automático pela Proficiência da Forma. Armas da Forja antiga
        // guardavam esse +1 no bônus manual: retira uma única vez para não somar duas vezes.
        if (item.profAuto !== true) {
          if (item.weaponBonus === 1 && FORJA_DESC.test(item.description || '')) item.weaponBonus = 0;
          item.profAuto = true;
        }
        item.weaponWeight = normalizeWeaponWeight(item.weaponWeight);
        // Mercado: variações conhecidas ("a", "Aberto"…) viram o código; texto desconhecido é preservado
        item.market = normalizeMarket(item.market) || String(item.market ?? '');
        return item;
      })
    : [];
  // Veículos: migra formato antigo (type/maneuver texto/criticalInjuries texto) para o novo
  merged.vehicles = Array.isArray(agent.vehicles)
    ? agent.vehicles.map(v => ({
        id: v.id || generateId(),
        name: v.name ?? v.type ?? '',
        market: v.market ?? '',
        category: v.category ?? 'leve',
        cascoCur: v.cascoCur ?? '',
        cascoMax: v.cascoMax ?? '',
        rd: v.rd ?? '',
        maneuver: v.maneuver ?? '',
        criticalInjuries: Array.isArray(v.criticalInjuries) ? v.criticalInjuries : [false, false, false],
        properties: v.properties ?? '',
      }))
    : [];
  merged.consumables = Array.isArray(agent.consumables) ? agent.consumables : [];
  merged.abilities  = Array.isArray(agent.abilities)  ? agent.abilities  : [];
  merged.notes = Array.isArray(agent.notes)
    ? agent.notes.map(n => ({ createdAt: Date.now(), ...n }))
    : [];
  merged.rollHistory = Array.isArray(agent.rollHistory) ? agent.rollHistory : [];
  merged.salvaguardaVida  = Array.isArray(agent.salvaguardaVida)  ? agent.salvaguardaVida  : [false, false, false];
  merged.salvaguardaMorte = Array.isArray(agent.salvaguardaMorte) ? agent.salvaguardaMorte : [false, false, false];
  // photo offset defaults
  if (merged.photoOffsetX === undefined) merged.photoOffsetX = 50;
  if (merged.photoOffsetY === undefined) merged.photoOffsetY = 50;
  // desenvolvimento defaults
  if (merged.devAprendizado     === undefined) merged.devAprendizado     = 0;
  if (merged.devDesenvolvimento === undefined) merged.devDesenvolvimento = 0;
  if (merged.devPotencial       === undefined) merged.devPotencial       = 0;
  merged.devLog   = Array.isArray(agent.devLog) ? agent.devLog.filter(e => e && typeof e === 'object') : [];
  merged.progUsos = (agent.progUsos && typeof agent.progUsos === 'object' && !Array.isArray(agent.progUsos)) ? agent.progUsos : {};
  merged.distribInicial = agent.distribInicial === true;
  // Escolas antigas (Agitação, Serenidade, Ardil) → escolas do livro D_M_6
  merged.doutrinaAtiva = agent.doutrinaAtiva;
  migrarDoutrinasLegadas(merged);
  // Fichas antigas: o PD acumulado nunca pode ser menor que o que já foi gasto nem que os marcos das Doutrinas
  merged.devDesenvolvimento = Math.max(Math.min(merged.devDesenvolvimento || 0, PD_ACUMULADO_MAX), pdMinimo(merged));
  // Doutrina ativa: só vale se o personagem a possui
  if (typeof merged.doutrinaAtiva !== 'string' || !doutrinasAdquiridas(merged).some(d => d.id === merged.doutrinaAtiva)) merged.doutrinaAtiva = '';
  if (merged.rdTier             === undefined) merged.rdTier             = 'comum';
  // migração: campo único 'forma' (ou legado 'focus') vira formaPrimaria
  if (!merged.formaPrimaria && (agent.forma || agent.focus)) {
    merged.formaPrimaria = agent.forma || agent.focus;
  }
  if (merged.formaSecundaria === undefined) merged.formaSecundaria = '';
  // photo scale default
  if (merged.photoScale === undefined) merged.photoScale = 1;
  // webhook defaults
  if (merged.webhookRolagens === undefined) merged.webhookRolagens = '';
  if (merged.webhookStatus   === undefined) merged.webhookStatus   = '';
  // tipo do personagem (substitui o antigo seletor de tipo da Fonte)
  if (merged.charType === undefined || merged.charType === '') {
    merged.charType = agent.fonteType === 'adrenalina' ? 'adrenalina' : '';
  }
  delete merged.fonteType;
  // condições ativas
  if (merged.activeConditions === undefined) merged.activeConditions = '';
  // campanha
  if (typeof merged.campaignCode !== 'string') merged.campaignCode = '';
  merged.appliedGrantIds = Array.isArray(agent.appliedGrantIds) ? agent.appliedGrantIds : [];
  // arma de iniciativa
  if (merged.initiativeWeaponId === undefined) merged.initiativeWeaponId = '';
  return merged;
}

/** Formas disponíveis para Forma Primária e Forma Secundária. */
export const FORMAS = [
  'Vanguarda Operacional',
  'Purificador Clínico',
  'Batedor de Perímetro',
  'Sapeador Industrial',
  'Oficial de Comando',
  'Espectro Operacional',
  'Engenheiro de Sistemas',
];

/**
 * Opções do seletor de Forma. Se a ficha tiver um valor antigo (texto livre)
 * fora da lista, ele é mantido como opção extra para não sumir silenciosamente.
 */
export function getFormaOptions(current) {
  const opts = [{ value: '', label: '— Selecione —' }, ...FORMAS.map(f => ({ value: f, label: f }))];
  if (current && !FORMAS.includes(current)) {
    opts.push({ value: current, label: `${current} (antigo)` });
  }
  return opts;
}

/** Rótulos legíveis do Tipo do personagem. */
export const CHAR_TYPE_LABELS = { ordem: 'Ordem', adrenalina: 'Adrenalina', ruina: 'Ruína' };

/* ── CÁLCULOS ── */
export function calcBmMax(agent) {
  return (agent.attrs.raz + agent.attrs.ins) * 5;
}

export function calcSkillMod(agent, formula) {
  const a = agent.attrs;
  const map = {
    fis: a.fis, ins: a.ins, raz: a.raz, pre: a.pre, prs: a.prs,
    pre_fis: Math.floor((a.pre + a.fis) / 2),
    pre_raz: Math.floor((a.pre + a.raz) / 2),
    raz_ins: Math.floor((a.raz + a.ins) / 2),
    pre_ins: Math.floor((a.pre + a.ins) / 2),
    raz_prs: Math.floor((a.raz + a.prs) / 2),
  };
  return map[formula] ?? 0;
}

/**
 * Calcula o modificador de Iniciativa: INS - Peso da Arma escolhida.
 * Se nenhuma arma estiver selecionada, ou a selecionada não existir mais,
 * assume peso "+0".
 */
export function calcInitiativeMod(agent) {
  const weapon = (agent.equipment || []).find(e => e.id === agent.initiativeWeaponId);
  // O Peso é o modificador de Iniciativa da tabela de armas (Desarmado +1, Leve +0,
  // Médio −1, Pesado −2): já traz o sinal, então é SOMADO. Subtraí-lo inverteria o sinal.
  // Doutrina do Impulso (Ímpeto Cinético): reduz a penalidade de Peso em 1, máximo +1
  return agent.attrs.ins + pesoNaIniciativa(agent, parseWeaponWeight(weapon?.weaponWeight));
}

/**
 * Converte o texto do Peso ("+1", "-2", "0") em número com sinal.
 * Aceita também os "menos" tipográficos (− – —) que alguns teclados inserem.
 */
export function parseWeaponWeight(str) {
  const clean = String(str ?? '').replace(/[\u2212\u2012\u2013\u2014\uFE63\uFF0D]/g, '-').trim();
  const m = clean.match(/^([+-]?)\s*(\d+)/);
  if (!m) return 0;
  const n = parseInt(m[2], 10);
  return m[1] === '-' ? -n : n;
}

/** Texto padronizado do Peso: "+N" para zero/positivo, "-N" para negativo. */
export function normalizeWeaponWeight(str) {
  const n = parseWeaponWeight(str);
  return n >= 0 ? `+${n}` : `${n}`;
}

/* ── Nível de Mercado das armas ── */
export const MARKET_LEVELS = [
  { value: 'A',   label: 'A — Aberto' },
  { value: 'R',   label: 'R — Restrito' },
  { value: 'N/M', label: 'N/M — Negro/Militar' },
];

/** Converte variações ("a", "Aberto", "negro/militar"…) no código A | R | N/M. Desconhecido → ''. */
export function normalizeMarket(v) {
  const t = String(v ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z/]/g, '');
  if (!t) return '';
  if (t === 'a' || t.endsWith('aberto')) return 'A';
  if (t === 'r' || t.endsWith('restrito')) return 'R';
  if (['n/m', 'nm', 'n', 'm'].includes(t) || t.includes('negro') || t.includes('militar')) return 'N/M';
  return '';
}

/** Opções do seletor de Mercado. Valor antigo não reconhecido é mantido como opção "(antigo)". */
export function getMarketOptions(current) {
  const opts = [{ value: '', label: '—' }, ...MARKET_LEVELS];
  const cur = String(current ?? '');
  if (cur && !normalizeMarket(cur)) opts.push({ value: cur, label: `${cur} (antigo)` });
  return opts;
}

/* ── LOCALSTORAGE ──
   Desempenho: a lista de fichas fica em memória (_cache) depois da primeira
   leitura. Antes, cada tecla fazia JSON.parse de TODAS as fichas (fotos inclusas)
   e rodava as migrações de novo. O cache é descartado quando outra aba grava
   (evento "storage") ou quando uma gravação falha, e então tudo é relido do disco. */
let _cache = null;

function readFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) return parsed.map(mergeWithDefaults);
    return Object.values(parsed).map(mergeWithDefaults);
  } catch (e) { console.error('[State] load:', e); return []; }
}

export function loadAllAgents() {
  flushPendingSave();   // garante que uma edição adiada já esteja gravada antes de qualquer leitura
  if (!_cache) _cache = readFromStorage();
  return [..._cache];   // cópia da lista: quem chama pode dar push/filter sem mexer no cache
}

/** Outra aba deste site gravou fichas: a próxima leitura vem do disco. */
try {
  window.addEventListener('storage', e => {
    if (e.key !== STORAGE_KEY && e.key !== null) return;
    if (_writeTimer) flushWrites();   // a edição desta aba, ainda não gravada, não se perde
    _cache = null;
  });
} catch { /* fora do navegador (testes) */ }

/** Ouvintes de qualquer gravação local (usado pela sincronização da conta). */
const _changeListeners = [];
export function addChangeListener(fn) { _changeListeners.push(fn); }

/** Ouvinte chamado quando o navegador recusa a gravação (ex.: armazenamento cheio). */
let _saveErrorListener = null;
export function setSaveErrorListener(fn) { _saveErrorListener = fn; }

/* Gravação "por trás" (write-behind): o setItem de todas as fichas custa dezenas de
   milissegundos num celular, por causa das fotos. Nas edições comuns a lista em memória
   muda na hora, a tela responde, e o disco é gravado ~150 ms depois, juntando cliques
   seguidos numa gravação só. Troca de ficha, saída da página e gravações que precisam
   saber se deram certo (foto, importação, criar e apagar ficha) gravam na hora. */
const WRITE_BEHIND_MS = 150;
let _writeTimer = null;
let _writeNotify = true;

function persist(agents, notify) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(agents)); return true; }
  catch (e) {
    console.error('[State] save:', e);
    _cache = null;   // o disco ficou com a versão anterior: a próxima leitura vem de lá
    if (notify && _saveErrorListener) { try { _saveErrorListener(e); } catch { /* ignora */ } }
    return false;
  }
}

/** Grava já no disco o que estiver esperando a gravação "por trás". */
export function flushWrites() {
  if (!_writeTimer) return true;
  clearTimeout(_writeTimer); _writeTimer = null;
  return _cache ? persist(_cache, _writeNotify) : true;
}

function saveAllAgents(agents, { silent = false, notify = true, deferWrite = false } = {}) {
  if (deferWrite && !silent) {
    _cache = agents;
    _writeNotify = notify;
    clearTimeout(_writeTimer);
    _writeTimer = setTimeout(() => { _writeTimer = null; if (_cache) persist(_cache, _writeNotify); }, WRITE_BEHIND_MS);
  } else {
    clearTimeout(_writeTimer); _writeTimer = null;   // esta gravação já leva tudo o que estava esperando
    if (!persist(agents, notify)) return false;
    // Gravações silenciosas trazem fichas da nuvem ainda não normalizadas: relê do disco na próxima vez.
    _cache = silent ? null : agents;
  }
  if (!silent) {
    for (const fn of _changeListeners) {
      try { fn(); } catch (e) { console.warn('[State] change listener:', e); }
    }
  }
  return true;
}

/** Grava a lista inteira SEM disparar a sincronização (usado ao trazer fichas da nuvem). */
export function replaceAllAgentsSilently(agents) { return saveAllAgents(agents, { silent: true }); }

/** Novo id de ficha (usado ao guardar uma cópia em caso de conflito). */
export function newAgentId() { return generateId(); }

/* ── CRUD ── */
export function createAgent(name, title = '') {
  const agents = loadAllAgents();
  const a = createDefaultAgent(name, title);
  agents.push(a);
  saveAllAgents(agents);
  return a;
}

export function getAgent(id) {
  return loadAllAgents().find(a => a.id === id) ?? null;
}

/** Ouvinte chamado após cada salvamento bem-sucedido (usado pela sincronização de campanha). */
let _saveListener = null;
export function setSaveListener(fn) { _saveListener = fn; }

export function saveAgent(updated, { notify = true, immediate = false } = {}) {
  if (updated === _active) cancelPendingSave();   // esta gravação já leva a edição adiada
  const agents = loadAllAgents();
  const i = agents.findIndex(a => a.id === updated.id);
  if (i === -1) return false;
  agents[i] = { ...updated, updatedAt: Date.now() };
  const ok = saveAllAgents(agents, { notify, deferWrite: !immediate });
  if (ok && _saveListener) {
    try { _saveListener(agents[i]); } catch (e) { console.warn('[State] save listener:', e); }
  }
  return ok;
}

export function deleteAgent(id) {
  const agents   = loadAllAgents();
  const filtered = agents.filter(a => a.id !== id);
  if (filtered.length === agents.length) return false;
  return saveAllAgents(filtered);
}

/* ── ACTIVE AGENT ── */
let _active = null;

export function openAgent(id)      { flushPendingSave(); flushWrites(); _active = getAgent(id); return _active; }
export function getActiveAgent()   { return _active; }

export function setField(field, value) {
  if (!_active) return false;
  _active[field] = value;
  return saveAgent(_active);
}

/* ── GRAVAÇÃO ADIADA (campos de digitação) ──
   Texto longo (História, Condições, Logbook) e o zoom da foto mudam a cada tecla
   ou movimento. A ficha em memória muda na hora; o disco é gravado uma vez, ~400 ms
   depois da última mudança. Qualquer leitura, gravação normal, troca de ficha ou
   saída da página grava antes (flushPendingSave), então nada se perde. */
const DEFER_MS = 400;
let _pendingTimer = null;

function cancelPendingSave() {
  if (_pendingTimer) { clearTimeout(_pendingTimer); _pendingTimer = null; }
}

export function flushPendingSave() {
  if (!_pendingTimer) return true;
  cancelPendingSave();
  return _active ? saveAgent(_active) : true;
}

function scheduleSave() {
  cancelPendingSave();
  _pendingTimer = setTimeout(() => { _pendingTimer = null; if (_active) saveAgent(_active); }, DEFER_MS);
}

/** Como setField, mas grava no disco com atraso (para campos de texto digitados). */
export function setFieldDeferred(field, value) {
  if (!_active) return;
  _active[field] = value;
  scheduleSave();
}

// Fechar a aba, trocar de app no celular ou ir para outra página: grava o que estiver pendente.
try {
  const flushAll = () => { flushPendingSave(); flushWrites(); };
  window.addEventListener('pagehide', flushAll);
  window.addEventListener('beforeunload', flushAll);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') flushAll(); });
} catch { /* fora do navegador */ }

/**
 * Troca a foto do personagem ativo (e zera posição/zoom) numa única gravação.
 * Se o navegador recusar (armazenamento cheio), desfaz tudo e devolve false —
 * assim a tela nunca mostra uma foto que não foi realmente salva.
 */
export function setPhoto(dataUrl) {
  if (!_active) return false;
  const antes = {
    photo: _active.photo, photoOffsetX: _active.photoOffsetX,
    photoOffsetY: _active.photoOffsetY, photoScale: _active.photoScale,
  };
  Object.assign(_active, { photo: dataUrl, photoOffsetX: 50, photoOffsetY: 50, photoScale: 1 });
  const ok = saveAgent(_active, { notify: false, immediate: true });   // precisa saber se coube no armazenamento
  if (!ok) Object.assign(_active, antes);
  return ok;
}

export function setAttr(attr, value) {
  if (!_active) return;
  _active.attrs[attr] = Math.max(0, Math.min(12, Number(value)));
  saveAgent(_active);
}

export function stepAttr(attr, dir) {
  if (!_active) return;
  setAttr(attr, (_active.attrs[attr] ?? 0) + (dir === 'inc' ? 1 : -1));
}

export function setBmCur(value) {
  if (!_active) return;
  _active.bmCur = Math.max(0, Math.min(calcBmMax(_active), Number(value)));
  saveAgent(_active);
}

export function setVidaCur(value) {
  if (!_active) return;
  _active.vidaCur = Math.max(-10, Math.min(_active.vidaMax || 9999, Number(value)));
  saveAgent(_active);
}

/**
 * Preenchimento em sequência: clicar numa caixa preenche ela e todas as anteriores.
 * Clicar numa caixa já preenchida esvazia ela e todas as seguintes.
 */
function pressSequential(arr, index) {
  const newCount = arr[index] ? index : index + 1;
  for (let i = 0; i < arr.length; i++) arr[i] = i < newCount;
}

export function pressActionSource(index) {
  if (!_active) return;
  pressSequential(_active.actionSources, index);
  saveAgent(_active);
}

export function pressSalvaguarda(track, index) {
  if (!_active) return;
  const key = track === 'vida' ? 'salvaguardaVida' : 'salvaguardaMorte';
  pressSequential(_active[key], index);
  saveAgent(_active);
}

export function setFonteCur(value) {
  if (!_active) return;
  _active.fonteCur = Math.max(0, Math.min(10, Number(value)));
  saveAgent(_active);
}

export function setPhotoOffset(x, y, scale, { deferred = false } = {}) {
  if (!_active) return;
  _active.photoOffsetX = Math.max(0, Math.min(100, x));
  _active.photoOffsetY = Math.max(0, Math.min(100, y));
  if (scale !== undefined) _active.photoScale = Math.max(1, Math.min(3, scale));
  if (deferred) scheduleSave(); else saveAgent(_active);
}

/* ── ROLL HISTORY ── */
export function pushRollHistory(entry) {
  if (!_active) return;
  _active.rollHistory = [entry, ...(_active.rollHistory || [])].slice(0, 50);
  saveAgent(_active);
}

export function clearRollHistory() {
  if (!_active) return;
  _active.rollHistory = [];
  saveAgent(_active);
}

/* ── EQUIPMENT ── */
export function addEquipment() {
  if (!_active) return null;
  const item = createEquipmentItem();
  _active.equipment.push(item);
  saveAgent(_active);
  return item;
}
export function updateEquipmentField(itemId, field, value) {
  if (!_active) return;
  const item = _active.equipment.find(e => e.id === itemId);
  if (item) { item[field] = value; saveAgent(_active); }
}
export function removeEquipment(itemId) {
  if (!_active) return;
  _active.equipment = _active.equipment.filter(e => e.id !== itemId);
  saveAgent(_active);
}

/* ── VEHICLES ── */
export function addVehicle() {
  if (!_active) return null;
  const item = createVehicleItem();
  _active.vehicles.push(item);
  saveAgent(_active);
  return item;
}
export function updateVehicleField(itemId, field, value) {
  if (!_active) return;
  const item = _active.vehicles.find(v => v.id === itemId);
  if (item) { item[field] = value; saveAgent(_active); }
}
export function toggleVehicleCriticalInjury(itemId, index) {
  if (!_active) return;
  const item = _active.vehicles.find(v => v.id === itemId);
  if (item) { item.criticalInjuries[index] = !item.criticalInjuries[index]; saveAgent(_active); }
}
export function removeVehicle(itemId) {
  if (!_active) return;
  _active.vehicles = _active.vehicles.filter(v => v.id !== itemId);
  saveAgent(_active);
}

/* ── CONSUMABLES ── */
export function addConsumable() {
  if (!_active) return null;
  const item = createConsumable();
  _active.consumables.push(item);
  saveAgent(_active);
  return item;
}
export function updateConsumableField(itemId, field, value) {
  if (!_active) return;
  const item = _active.consumables.find(c => c.id === itemId);
  if (item) { item[field] = value; saveAgent(_active); }
}
export function stepConsumableQty(itemId, dir) {
  if (!_active) return;
  const item = _active.consumables.find(c => c.id === itemId);
  if (item) {
    item.qty = Math.max(0, (item.qty ?? 0) + (dir === 'inc' ? 1 : -1));
    saveAgent(_active);
  }
}
export function removeConsumable(itemId) {
  if (!_active) return;
  _active.consumables = _active.consumables.filter(c => c.id !== itemId);
  saveAgent(_active);
}

/* ── ABILITIES ── */
export function addAbility() {
  if (!_active) return null;
  const a = createAbility();
  _active.abilities.push(a);
  saveAgent(_active);
  return a;
}
export function updateAbilityField(id, field, value) {
  if (!_active) return;
  const a = _active.abilities.find(x => x.id === id);
  if (a) { a[field] = value; saveAgent(_active); }
}
export function removeAbility(id) {
  if (!_active) return;
  _active.abilities = _active.abilities.filter(x => x.id !== id);
  saveAgent(_active);
}

/* ── CONCESSÕES DO MESTRE ── */
const _str = (v, n = 500) => String(v ?? '').slice(0, n);
const _int = (v, fallback) => { const n = parseInt(v, 10); return isNaN(n) ? fallback : Math.max(0, n); };

/**
 * Valida e limpa uma concessão recebida do mestre. Nunca confia no conteúdo:
 * só tipos conhecidos, só campos conhecidos, textos com tamanho limitado.
 * Retorna null se o tipo for desconhecido.
 */
export function sanitizeGrant(kind, p = {}) {
  p = (p && typeof p === 'object') ? p : {};
  if (kind === 'equipment') {
    return { kind, item: {
      name: _str(p.name, 80), description: _str(p.description, 500),
      market: normalizeMarket(p.market), damage: _str(p.damage, 60), range: _str(p.range, 60),
      modules: _str(p.modules, 200),
      price: _str(p.price, 40), qty: _int(p.qty, 1), weaponWeight: normalizeWeaponWeight(p.weaponWeight),
      // dados da Forja (Assinaturas / Proficiência) e atributo da arma — só valores conhecidos
      ...(['Lâmina','Haste','Maça','Punho','Flexível','Cano','Arco','Defesa'].includes(p.profile) ? { profile: p.profile } : {}),
      ...(['peq','uma','duas','esc'].includes(p.weaponClass) ? { weaponClass: p.weaponClass } : {}),
      ...(['cac','mec','bal'].includes(p.mechanism) ? { mechanism: p.mechanism } : {}),
      ...(['Cortante','Perfurante','Impacto','Balístico'].includes(p.damageType) ? { damageType: p.damageType } : {}),
      ...(['fis','ins','raz','pre','prs'].includes(p.weaponAttr) ? { weaponAttr: p.weaponAttr } : {}),
    }};
  }
  if (kind === 'consumable') {
    const fn = ['sobrevivencia', 'ofensiva', 'utilidade'].includes(p.function) ? p.function : 'sobrevivencia';
    return { kind, item: { name: _str(p.name, 80), function: fn, description: _str(p.description, 500), qty: _int(p.qty, 1) }};
  }
  if (kind === 'ability') {
    const type = ['ordem', 'ruina', 'adrenalina'].includes(p.type) ? p.type : 'ordem';
    return { kind, item: { name: _str(p.name, 80), type, description: _str(p.description, 2000), refinement: _str(p.refinement, 2000) }};
  }
  return null;
}

/**
 * Aplica uma concessão do mestre à ficha ativa. Idempotente: o mesmo grantId
 * nunca é aplicado duas vezes. Retorna { ok, label, kind } | { duplicate } | null.
 */
export function applyGrantToActive(grantId, kind, payload) {
  if (!_active || !grantId) return null;
  if (_active.appliedGrantIds.includes(grantId)) return { duplicate: true };
  const clean = sanitizeGrant(kind, payload);
  if (!clean) return null;

  let label;
  if (clean.kind === 'equipment') {
    _active.equipment.push({ ...createEquipmentItem(), ...clean.item });
    label = clean.item.name || 'Equipamento';
  } else if (clean.kind === 'consumable') {
    _active.consumables.push({ ...createConsumable(), ...clean.item });
    label = clean.item.name || 'Consumível';
  } else {
    _active.abilities.push({ ...createAbility(), ...clean.item });
    label = clean.item.name || 'Habilidade';
  }
  _active.appliedGrantIds = [..._active.appliedGrantIds, grantId].slice(-200);
  saveAgent(_active);
  return { ok: true, label, kind: clean.kind };
}

/* ── NOTES ── */
export function addNote() {
  if (!_active) return null;
  const n = createNote();
  _active.notes.push(n);
  saveAgent(_active);
  return n;
}
export function updateNoteField(id, field, value, { deferred = false } = {}) {
  if (!_active) return;
  const n = _active.notes.find(x => x.id === id);
  if (!n) return;
  n[field] = value;
  if (deferred) scheduleSave(); else saveAgent(_active);
}
export function removeNote(id) {
  if (!_active) return;
  _active.notes = _active.notes.filter(x => x.id !== id);
  saveAgent(_active);
}

/* ── IMPORT / EXPORT ── */
export function exportAgent(id) {
  const agent = id ? getAgent(id) : _active;
  if (!agent) return;
  const blob = new Blob([JSON.stringify(agent, null, 2)], { type: 'application/json' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href = url; a.download = `${sanitize(agent.name)}_dissonancia-macula.json`; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}

export function exportAgentTxt(id) {
  const agent = id ? getAgent(id) : _active;
  if (!agent) return;

  const line  = (char, len = 54) => char.repeat(len);
  const pad   = (label, value, total = 52) => {
    const dots = total - label.length - String(value).length;
    return `  ${label} ${'.'.repeat(Math.max(1, dots))} ${value}`;
  };
  const bar   = (cur, max, len = 20) => {
    if (max <= 0) return '[' + '░'.repeat(len) + ']';
    const filled = Math.round(Math.max(0, Math.min(cur, max)) / max * len);
    return '[' + '█'.repeat(filled) + '░'.repeat(len - filled) + `] ${cur}/${max}`;
  };

  const bmMax        = (agent.attrs.raz + agent.attrs.ins) * 5;
  const abilityTypes = { ordem: 'Ordem', ruina: 'Ruína', adrenalina: 'Adrenalina' };

  const lines = [];
  const L = (...args) => lines.push(...args);

  L(
    line('═'),
    '  DISSONÂNCIA & MÁCULA',
    '  FICHA DE PERSONAGEM',
    line('═'),
    '',
    `  NOME ......... ${agent.name || '—'}`,
    `  TÍTULO ....... ${agent.title || '—'}`,
    `  TIPO ......... ${CHAR_TYPE_LABELS[agent.charType] || '—'}`,
    `  FORMA 1ª ...... ${agent.formaPrimaria || '—'}`,
    `  FORMA 2ª ...... ${agent.formaSecundaria || '—'}`,
    `  IDADE ........ ${agent.age || '—'}`,
    `  NASCIMENTO ... ${agent.birthdate || '—'}`,
    '',
    line('─'),
    '  STATUS VITAIS',
    line('─'),
    `  Vida         ${bar(agent.vidaCur, agent.vidaMax)}`,
    `  Barreira Mg  ${bar(agent.bmCur, bmMax)}`,
    `  Fonte        ${bar(agent.fonteCur, 10)}`,
    '',
    line('─'),
    '  ATRIBUTOS',
    line('─'),
    pad('RAZ  Razão',    agent.attrs.raz),
    pad('INS  Instinto', agent.attrs.ins),
    pad('PRE  Precisão', agent.attrs.pre),
    pad('PRS  Presença', agent.attrs.prs),
    pad('FIS  Físico',   agent.attrs.fis),
    '',
    line('─'),
    '  DESENVOLVIMENTO',
    line('─'),
    pad('Aprendizado (PA)',    `${agent.devAprendizado ?? 0} / 5`),
    pad('PD acumulados',       agent.devDesenvolvimento ?? 0),
    pad('PD gastos',           pdGastos(agent)),
    pad('PD disponíveis',      pdDisponiveis(agent)),
    pad('Potencial Latente',   `${agent.devPotencial ?? 0} / 10`),
    pad('Traços / Refinamentos', (() => { const c = contarCompras(agent.devLog); return `${1 + c.traco} / ${c.refTraco}`; })()),
  );
  {
    const fs = [agent.formaPrimaria, agent.formaSecundaria].filter(Boolean);
    fs.forEach(f => L(pad(`Forma ${f}`, [temProficienciaDaForma(agent, f) ? 'Proficiência' : '', temRefinoDaForma(agent, f) ? 'Refinamento' : ''].filter(Boolean).join(' + ') || '—')));
    const ds = doutrinasAdquiridas(agent);
    if (ds.length) {
      L('', '  Doutrinas:');
      ds.forEach(d => {
        const D = doutrina(d.id);
        L(`    ${agent.doutrinaAtiva === d.id ? '►' : '·'} ${D.nome}${d.refinada ? ' (+ Refinamento)' : ''}${agent.doutrinaAtiva === d.id ? '  [ATIVA]' : ''}`);
      });
    }
  }
  {
    const pr = calcProgressao(agent);
    L(
      '',
      pad('Bônus de Progressão', `${pr.desbloqueados.filter(b => b.pd > 0).length} desbloqueado(s)`),
      pad('  Dados de dano base', `+${pr.dadosDanoExtra}`),
      pad('  Fontes de Ação',     `${pr.faNormais} por turno (+1 com Fluidez)`),
      pad('  Ações Maiores',      `${pr.acoesMaiores} por turno`),
    );
  }

  // Arsenal
  L('', line('─'), '  ARSENAL', line('─'));
  L(pad('RD (Traje)',          agent.rd ?? 0));
  L(pad('Créditos Universais', agent.credits ?? 0));
  if (agent.equipment?.length) {
    L('', '  Equipamentos:', '');
    const colW = [22, 14, 8, 10, 8, 8, 4];
    const hdr  = ['Nome','Descrição','Mercado','Dano','Alcance','Preço','Qtd'];
    L('  ' + hdr.map((h,i) => h.padEnd(colW[i])).join(' '));
    L('  ' + colW.map(w => '─'.repeat(w)).join(' '));
    agent.equipment.forEach(e => {
      const row = [e.name,e.description,e.market,e.damage,e.range,e.price,e.qty];
      L('  ' + row.map((v,i) => String(v??'').slice(0,colW[i]).padEnd(colW[i])).join(' '));
      const extras = [];
      if (e.damage || (e.weaponWeight && e.weaponWeight !== '+0')) extras.push(`Peso: ${e.weaponWeight || '+0'}`);
      if (e.modules) extras.push(`Módulos: ${e.modules}`);
      if (extras.length) L('    ' + extras.join('  ·  '));
    });
  }

  // Habilidades
  if (agent.abilities?.length) {
    L('', line('─'), '  HABILIDADES', line('─'));
    agent.abilities.forEach(a => {
      L(`  ► ${a.name || 'Sem nome'}  [${abilityTypes[a.type] || a.type}]`);
      if (a.description) {
        a.description.split('\n').forEach(ln => L(`    ${ln}`));
      }
      if (a.refinement) {
        L(`    Refinamento: ${a.refinement}`);
      }
      L('');
    });
  }

  // Anotações
  if (agent.notes?.length) {
    L(line('─'), '  ANOTAÇÕES', line('─'));
    agent.notes.forEach(n => {
      if (n.title) L(`  [ ${n.title} ]`);
      if (n.content) {
        n.content.split('\n').forEach(ln => L(`  ${ln}`));
      }
      L('');
    });
  }

  // História
  if (agent.history) {
    L(line('─'), '  HISTÓRIA', line('─'));
    agent.history.split('\n').forEach(ln => L(`  ${ln}`));
    L('');
  }

  L(line('═'));
  L(`  Exportado em: ${new Date().toLocaleString('pt-BR')}`);
  L(line('═'));

  const content  = lines.join('\n');
  const blob     = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url      = URL.createObjectURL(blob);
  const a        = document.createElement('a');
  a.href         = url;
  a.download     = `${sanitize(agent.name)}_dissonancia-macula.txt`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
}

export function importAgent(rawData, options = {}) {
  if (!rawData || typeof rawData !== 'object') return { success: false, agent: null, conflict: false };
  const agent   = mergeWithDefaults(rawData);
  const agents  = loadAllAgents();
  const idx     = agents.findIndex(a => a.id === agent.id);
  if (idx !== -1) {
    const replace = options.onConflict ? options.onConflict(agents[idx].name) : false;
    if (replace) {
      agents[idx] = { ...agent, updatedAt: Date.now() };
      saveAllAgents(agents);
      return { success: true, agent: agents[idx], conflict: true };
    }
    agent.id = generateId();
  }
  agents.push(agent);
  saveAllAgents(agents);
  return { success: true, agent, conflict: false };
}

export async function importAgentFromFile(file, options = {}) {
  return new Promise(resolve => {
    if (!file || file.type !== 'application/json') { resolve({ success: false, agent: null, conflict: false }); return; }
    const r = new FileReader();
    r.onload  = e => { try { resolve(importAgent(JSON.parse(e.target.result), options)); } catch { resolve({ success: false, agent: null, conflict: false }); } };
    r.onerror = () => resolve({ success: false, agent: null, conflict: false });
    r.readAsText(file);
  });
}

function sanitize(name) {
  return (name || 'personagem').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-zA-Z0-9_-]/g,'_').toLowerCase().slice(0,60);
}

/* ══════════════════════════
   TEMA VISUAL (global, não atrelado ao personagem)
══════════════════════════ */
const THEME_KEY = 'limiar_theme';
const VALID_THEMES = ['default', 'terminal', 'amber'];

/** Retorna o tema salvo, ou 'default' se nunca configurado. */
export function getTheme() {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    return VALID_THEMES.includes(saved) ? saved : 'default';
  } catch {
    return 'default';
  }
}

/** Aplica e persiste um tema. 'default' remove o atributo (usa :root puro). */
export function setTheme(theme) {
  const t = VALID_THEMES.includes(theme) ? theme : 'default';
  try {
    localStorage.setItem(THEME_KEY, t);
  } catch (e) {
    console.warn('[State] Falha ao salvar tema:', e);
  }
  applyTheme(t);
}

/** Aplica o tema ao DOM sem persistir (usado no boot). */
export function applyTheme(theme) {
  if (theme === 'default') {
    document.documentElement.removeAttribute('data-theme');
  } else {
    document.documentElement.setAttribute('data-theme', theme);
  }
}
