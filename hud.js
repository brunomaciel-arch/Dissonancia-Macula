/* ══════════════════════════════════════════════════════
   DISSONÂNCIA & MÁCULA — hud.js
   Peças visuais do topo da ficha (ajuste fino de design):
   · Status rápido: Vida, Barreira, Fonte, Fontes de Ação, RD e
     Condições Ativas sempre à vista, em todas as abas.
   · Monograma, Forma Primária no subtítulo e o chip de Campanha.
   · Ponto dourado na aba Status quando há PD para gastar.
   · Menu ⋯ (Mais ações): guarda o Deletar e, no celular, também
     Campanha, Exportar e Configurações, que repassam o clique
     para os botões originais.
   Só EXIBE dados: não grava nada na ficha e não muda nenhuma regra.
   Tudo se edita nas abas, como antes.
   ══════════════════════════════════════════════════════ */

import { getActiveAgent, addChangeListener, calcBmMax } from './state.js';
import { calcProgressao, pdDisponiveis } from './regras-dev.js';
import { getCampaignStatus, onCampaignStatus, formatCode } from './campaign.js';

const $ = id => document.getElementById(id);
const FA_MAX = 5;

let _raf = 0;
/** Agenda um redesenho no próximo quadro (várias gravações seguidas = um redesenho só). */
export function refreshHud() {
  if (_raf) return;
  _raf = requestAnimationFrame(() => { _raf = 0; render(); });
}

function setText(el, v) { if (el && el.textContent !== String(v)) el.textContent = v; }
function setData(el, k, v) { if (el && el.dataset[k] !== String(v)) el.dataset[k] = v; }

function iniciais(nome) {
  const partes = String(nome || '').trim().split(/\s+/).filter(Boolean);
  if (!partes.length) return '◈';
  const a = partes[0][0] || '';
  const b = partes.length > 1 ? partes[partes.length - 1][0] : (partes[0][1] || '');
  return (a + b).toUpperCase();
}

function render() {
  const agent = getActiveAgent();
  if (!agent || !$('sheet-hud')) return;

  /* ── Cabeçalho ── */
  setText($('sheet-monogram'), iniciais(agent.name));
  setText($('sheet-agent-forma'), agent.formaPrimaria ? agent.formaPrimaria : '');

  /* ── Vida (pode ficar negativa: Zona Crítica até −10) ── */
  const vMax = Number(agent.vidaMax) || 0;
  const vCur = Number(agent.vidaCur) || 0;
  setText($('hud-vida-cur'), vCur);
  setText($('hud-vida-max'), vMax);
  const vPct = vMax > 0 && vCur > 0 ? Math.min(100, (vCur / vMax) * 100) : 0;
  const vFill = $('hud-vida-fill');
  if (vFill) vFill.style.width = `${vPct}%`;
  const estadoVida = vCur < 0 ? 'critica' : (vMax > 0 && vCur <= vMax * 0.25 ? 'baixa' : 'ok');
  setData($('sheet-hud'), 'vida', estadoVida);

  /* ── Barreira Mágica ── */
  const bMax = calcBmMax(agent);
  const bCur = Number(agent.bmCur) || 0;
  setText($('hud-bm-cur'), bCur);
  setText($('hud-bm-max'), bMax);
  const bFill = $('hud-bm-fill');
  if (bFill) bFill.style.width = `${bMax > 0 ? Math.min(100, (bCur / bMax) * 100) : 0}%`;

  /* ── Fonte (0–10) ── */
  const fonte = Math.max(0, Math.min(10, Number(agent.fonteCur) || 0));
  setText($('hud-fonte'), `${fonte}/10`);
  const segs = $('hud-fonte-segs');
  if (segs) {
    if (segs.children.length !== 10) {
      segs.textContent = '';
      for (let i = 0; i < 10; i++) segs.appendChild(document.createElement('span'));
    }
    [...segs.children].forEach((s, i) => setData(s, 'on', i < fonte ? '1' : '0'));
  }

  /* ── Fontes de Ação: as normais + a extra de Fluidez (mesma regra da aba Status) ── */
  const hex = $('hud-fa');
  if (hex) {
    let faNormais = 2;
    try { faNormais = calcProgressao(agent).faNormais; } catch { /* mantém a base */ }
    const visiveis = Math.min(FA_MAX, faNormais + 1);
    if (hex.children.length !== visiveis) {
      hex.textContent = '';
      for (let i = 0; i < visiveis; i++) hex.appendChild(document.createElement('span'));
    }
    const fa = Array.isArray(agent.actionSources) ? agent.actionSources : [];
    let gastas = 0;
    [...hex.children].forEach((h, i) => {
      const on = fa[i] === true;
      if (on && i < faNormais) gastas++;
      setData(h, 'on', on ? '1' : '0');
      setData(h, 'fluidez', i === faNormais ? '1' : '0');
    });
    hex.setAttribute('aria-label', `Fontes de Ação: ${gastas} de ${faNormais} marcadas` +
      (fa[faNormais] === true ? ', mais a extra de Fluidez' : ''));
  }

  /* ── RD ── */
  setText($('hud-rd'), Number(agent.rd) || 0);

  /* ── Condições Ativas (texto livre: mostra a primeira linha) ── */
  const cond = String(agent.activeConditions || '').trim();
  const condEl = $('hud-cond');
  if (condEl) {
    condEl.hidden = !cond;
    const linha = cond.split('\n')[0];
    setText($('hud-cond-text'), linha);
    condEl.title = cond;
  }

  /* ── PD para gastar: ponto na aba Status ── */
  const badge = $('tab-status-badge');
  if (badge) {
    let pd = 0;
    try { pd = pdDisponiveis(agent); } catch { /* sem desenvolvimento */ }
    badge.hidden = !(pd > 0);
    badge.title = pd > 0 ? `${pd} PD para gastar` : '';
  }

  renderCampaign(agent);
}

/* ── Chip de Campanha ── */
function renderCampaign(agent = getActiveAgent()) {
  const btn = $('btn-campaign');
  if (!btn || !agent) return;
  const code = agent.campaignCode || '';
  const { state: st, message } = getCampaignStatus();   // idle | syncing | ok | error
  const estado = !code ? 'off' : (st === 'error' ? 'error' : st === 'syncing' ? 'syncing' : 'on');
  setData(btn, 'state', estado);
  setData($('sheet-header'), 'campaign', estado);
  const texto = code ? `Campanha · ${formatCode(code)}` : 'Campanha';
  setText($('campaign-chip-text'), texto);
  const desc = !code ? 'Sem campanha: abra para conectar esta ficha ao mestre'
    : estado === 'error' ? `Campanha ${formatCode(code)}: não sincronizou${message ? ` (${message})` : ''}. As mudanças ficam salvas neste aparelho.`
    : estado === 'syncing' ? `Campanha ${formatCode(code)}: sincronizando…`
    : `Conectada à campanha ${formatCode(code)}`;
  btn.title = desc;
  setText($('more-campaign-hint'), code ? formatCode(code) : '');
}

/* ══════════ Menu ⋯ ══════════ */
const itensVisiveis = list =>
  [...list.querySelectorAll('[role="menuitem"]')].filter(b => b.getClientRects().length > 0);

function initMenu() {
  const btn = $('btn-more');
  const list = $('more-menu-list');
  if (!btn || !list) return;

  const abrir = () => {
    list.hidden = false;
    btn.setAttribute('aria-expanded', 'true');
    itensVisiveis(list)[0]?.focus();
  };
  const fechar = (devolverFoco = true) => {
    if (list.hidden) return;
    list.hidden = true;
    btn.setAttribute('aria-expanded', 'false');
    if (devolverFoco) btn.focus({ preventScroll: true });
  };

  btn.addEventListener('click', e => {
    e.stopPropagation();
    if (list.hidden) abrir(); else fechar();
  });

  // Fase de captura: o menu fecha e o foco volta ao ⋯ ANTES de o botão
  // original agir (assim a caixa que ele abrir devolve o foco ao lugar certo).
  list.addEventListener('click', e => {
    const item = e.target.closest('[role="menuitem"]');
    if (!item) return;
    fechar();
    const alvo = item.dataset.proxy && $(item.dataset.proxy);
    if (alvo) { e.stopPropagation(); alvo.click(); }
  }, true);

  list.addEventListener('keydown', e => {
    const itens = itensVisiveis(list);
    const i = itens.indexOf(document.activeElement);
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); fechar(); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); itens[(i + 1) % itens.length]?.focus(); }
    else if (e.key === 'ArrowUp')   { e.preventDefault(); itens[(i - 1 + itens.length) % itens.length]?.focus(); }
    else if (e.key === 'Home')      { e.preventDefault(); itens[0]?.focus(); }
    else if (e.key === 'End')       { e.preventDefault(); itens[itens.length - 1]?.focus(); }
    else if (e.key === 'Tab')       { fechar(false); }
  });

  document.addEventListener('click', e => { if (!e.target.closest('#more-menu')) fechar(false); });
  // Sair da ficha ou trocar de aba fecha o menu
  document.addEventListener('click', e => { if (e.target.closest('#btn-back, .tab')) fechar(false); }, true);
}

/* ══════════ Início ══════════ */
export function initHud() {
  initMenu();
  addChangeListener(refreshHud);
  onCampaignStatus(() => renderCampaign());
  // Ao abrir uma ficha o nome no topo é reescrito: é a deixa para redesenhar
  const nome = $('sheet-agent-name');
  if (nome) new MutationObserver(refreshHud).observe(nome, { childList: true, characterData: true, subtree: true });
  refreshHud();
}
