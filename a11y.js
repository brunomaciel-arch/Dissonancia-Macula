/* ══════════════════════════════════════════════════════
   DISSONÂNCIA & MÁCULA — a11y.js
   Acessibilidade e uso multiplataforma, num lugar só:
   · Diálogos: papel de diálogo, foco no primeiro campo, Tab preso
     dentro, Esc fecha e o foco volta para o botão que abriu.
   · Abas: setas ←/→, Home e End trocam de aba (padrão WAI-ARIA).
   · Cards clicáveis (central, Modo Mestre) e a área da foto abrem
     com Enter e Espaço.
   · Campos e botões criados por JavaScript (tabelas do Arsenal,
     Forja, Iniciativa…) recebem nome para o leitor de tela, tirado do
     cabeçalho da coluna, do title ou do placeholder.
   · Botões de alternar (tipo, traje, tema, vantagem, hexágonos)
     anunciam se estão marcados (aria-pressed), seguindo a classe .active.
   · Faixa de resultado da rolagem quando o painel está fora da tela.
   · Registro do service worker (site abre sem internet e pode ser
     instalado como app).
   Nada aqui altera regras ou dados da ficha.
   ══════════════════════════════════════════════════════ */

const FOCUSABLE = [
  'a[href]', 'button:not([disabled])', 'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])', 'textarea:not([disabled])', '[tabindex]:not([tabindex="-1"])',
].join(',');

const isShown = el => !!el && !el.hidden && el.getClientRects().length > 0;

/* ══════════ Diálogos ══════════ */
const _openerOf = new WeakMap();   // diálogo → elemento que tinha o foco antes de abrir
let _lastFocus = null;
document.addEventListener('focusin', e => {
  if (!e.target.closest?.('.modal-backdrop')) _lastFocus = e.target;
}, true);

function prepareDialog(backdrop) {
  const box = backdrop.querySelector('.modal') || backdrop;
  if (!box.hasAttribute('role')) box.setAttribute('role', 'dialog');
  box.setAttribute('aria-modal', 'true');
  const title = box.querySelector('.modal__title');
  if (title) {
    if (!title.id) title.id = `dlg-title-${Math.random().toString(36).slice(2, 8)}`;
    box.setAttribute('aria-labelledby', title.id);
  }
  return box;
}

function onDialogShown(backdrop) {
  const box = prepareDialog(backdrop);
  _openerOf.set(backdrop, _lastFocus);
  // Se o próprio código já pôs o foco num campo do diálogo, respeita
  requestAnimationFrame(() => {
    if (box.contains(document.activeElement)) return;
    const first = [...box.querySelectorAll(FOCUSABLE)].find(el => isShown(el) && !el.classList.contains('modal__close'))
               || box.querySelector('.modal__close');
    if (!box.hasAttribute('tabindex')) box.setAttribute('tabindex', '-1');
    (first || box).focus({ preventScroll: true });
  });
}

function onDialogHidden(backdrop) {
  const opener = _openerOf.get(backdrop);
  _openerOf.delete(backdrop);
  if (opener && document.contains(opener) && isShown(opener) && !topDialog()) {
    opener.focus({ preventScroll: true });
  }
}

/** Diálogo visível de cima (o último no DOM). */
function topDialog() {
  const open = [...document.querySelectorAll('.modal-backdrop')].filter(isShown);
  return open[open.length - 1] || null;
}

function closeDialog(backdrop) {
  const btn = backdrop.querySelector('.modal__close, [data-x], [id^="modal-cancel"], .btn--ghost[id*="cancel"]');
  if (btn) btn.click();
  else backdrop.hidden = true;
}

document.addEventListener('keydown', e => {
  const dlg = topDialog();
  if (!dlg) return;
  if (e.key === 'Escape') {
    e.preventDefault();
    closeDialog(dlg);
    return;
  }
  if (e.key === 'Tab') {
    const items = [...dlg.querySelectorAll(FOCUSABLE)].filter(isShown);
    if (!items.length) return;
    const first = items[0], last = items[items.length - 1];
    if (!dlg.contains(document.activeElement)) { e.preventDefault(); first.focus(); return; }
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }
});

/* ══════════ Abas: setas do teclado ══════════ */
document.addEventListener('keydown', e => {
  const tab = e.target.closest?.('[role="tab"]');
  if (!tab) return;
  const list = [...tab.closest('[role="tablist"]').querySelectorAll('[role="tab"]')];
  const i = list.indexOf(tab);
  let next = null;
  if (e.key === 'ArrowRight') next = list[(i + 1) % list.length];
  else if (e.key === 'ArrowLeft') next = list[(i - 1 + list.length) % list.length];
  else if (e.key === 'Home') next = list[0];
  else if (e.key === 'End') next = list[list.length - 1];
  if (!next) return;
  e.preventDefault();
  next.click();
  next.focus();
});

/* ══════════ Cards e áreas clicáveis: Enter e Espaço ══════════ */
const KEY_CLICK = '.agent-card, .master-player, .photo-placeholder, [data-key-click]';
document.addEventListener('keydown', e => {
  if (e.key !== 'Enter' && e.key !== ' ') return;
  const el = e.target;
  if (!el.matches?.(KEY_CLICK)) return;
  e.preventDefault();
  el.click();
});

/* ══════════ Nomes para o que o JavaScript cria ══════════ */
function headerFor(cell) {
  const table = cell.closest('table');
  if (!table) return '';
  const th = table.querySelector('thead tr')?.children[cell.cellIndex];
  return th?.textContent.trim() || '';
}

function hasName(el) {
  if (el.getAttribute('aria-label') || el.getAttribute('aria-labelledby')) return true;
  if (el.id && document.querySelector(`label[for="${CSS.escape(el.id)}"]`)) return true;
  if (el.closest('label')) return true;
  return false;
}

function labelControl(el) {
  if (hasName(el)) return;
  const cell = el.closest('td');
  const rowName = cell?.closest('tr')?.querySelector('input')?.value?.trim();
  const col = cell ? headerFor(cell) : '';
  const name = col
    ? (rowName && el !== cell.closest('tr').querySelector('input') ? `${col} — ${rowName}` : col)
    : (el.getAttribute('title') || el.getAttribute('placeholder') || '');
  if (name) el.setAttribute('aria-label', name);
}

function labelButton(btn) {
  if (btn.getAttribute('aria-label') || btn.getAttribute('aria-labelledby')) return;
  const text = btn.textContent.replace(/[\s✕×+−\-🎲↺◆⚙⚑⚒☠⏱🗑]+/gu, '').trim();
  if (text) return;   // já tem texto legível
  const t = btn.getAttribute('title');
  if (t) { btn.setAttribute('aria-label', t); return; }
  if (btn.classList.contains('modal__close')) { btn.setAttribute('aria-label', 'Fechar'); return; }
  if (btn.textContent.includes('✕')) {
    const row = btn.closest('tr')?.querySelector('input')?.value?.trim();
    btn.setAttribute('aria-label', row ? `Remover ${row}` : 'Remover');
  } else if (btn.textContent.includes('🎲')) btn.setAttribute('aria-label', 'Rolar');
}

/* Botões de alternar: aria-pressed acompanha a classe .active */
const TOGGLES = '.char-type-option, .rd-preset, .theme-option, .roll-vant__btn, .hex-pip, .fonte-pip-btn, .vehicle-cat-btn';
function syncPressed(btn) {
  const v = btn.classList.contains('active') ? 'true' : 'false';
  if (btn.getAttribute('aria-pressed') !== v) btn.setAttribute('aria-pressed', v);
}

function enhance(root) {
  if (!(root instanceof Element)) return;
  root.querySelectorAll('input, select, textarea').forEach(labelControl);
  root.querySelectorAll('button').forEach(labelButton);
  root.querySelectorAll(TOGGLES).forEach(syncPressed);
  root.querySelectorAll('.agent-card, .master-player').forEach(card => {
    if (!card.hasAttribute('tabindex')) card.setAttribute('tabindex', '0');
    if (!card.hasAttribute('role')) card.setAttribute('role', 'button');
    const name = card.querySelector('.agent-card__name')?.textContent.trim();
    if (name && !card.getAttribute('aria-label')) card.setAttribute('aria-label', `Abrir ficha de ${name}`);
  });
  root.querySelectorAll('.agent-card__delete').forEach(b => {
    const name = b.closest('.agent-card')?.querySelector('.agent-card__name')?.textContent.trim();
    b.setAttribute('aria-label', name ? `Deletar ${name}` : 'Deletar personagem');
  });
  root.querySelectorAll('.modal-backdrop').forEach(prepareDialog);
}

// Junta as mudanças do DOM e processa uma vez por quadro (não pesa nas re-renderizações)
const _pending = new Set();
let _scheduled = false;
function queue(node) {
  _pending.add(node);
  if (_scheduled) return;
  _scheduled = true;
  requestAnimationFrame(() => {
    _scheduled = false;
    const nodes = [..._pending]; _pending.clear();
    nodes.forEach(n => { if (n.isConnected) enhance(n.nodeType === 1 ? n : n.parentElement); });
  });
}

const observer = new MutationObserver(records => {
  for (const r of records) {
    if (r.type === 'childList') {
      r.addedNodes.forEach(n => { if (n.nodeType === 1) queue(n.parentElement || n); });
    } else if (r.type === 'attributes') {
      const el = r.target;
      if (r.attributeName === 'hidden' && el.classList.contains('modal-backdrop')) {
        if (el.hidden) onDialogHidden(el); else onDialogShown(el);
      } else if (r.attributeName === 'class' && el.matches(TOGGLES)) {
        syncPressed(el);
      }
    }
  }
});

/* ══════════ Faixa de resultado da rolagem ══════════ */
let _dock = null, _dockTimer = null;

function ensureDock() {
  if (_dock) return _dock;
  _dock = document.createElement('div');
  _dock.className = 'roll-dock';
  _dock.setAttribute('role', 'button');
  _dock.setAttribute('tabindex', '0');
  _dock.setAttribute('aria-label', 'Ver o resultado no painel de rolagem');
  _dock.innerHTML = '<span class="roll-dock__label"></span><span class="roll-dock__quality"></span>' +
                    '<span class="roll-dock__total"></span><button type="button" class="roll-dock__close" aria-label="Fechar resultado">✕</button>';
  _dock.addEventListener('click', e => {
    if (e.target.closest('.roll-dock__close')) { hideDock(); return; }
    hideDock();
    const area = document.getElementById('roll-result-area');
    area?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' });
  });
  _dock.addEventListener('keydown', e => {
    if ((e.key === 'Enter' || e.key === ' ') && e.target === _dock) { e.preventDefault(); _dock.click(); }
  });
  document.body.appendChild(_dock);
  return _dock;
}

function hideDock() {
  clearTimeout(_dockTimer);
  _dock?.classList.remove('is-visible');
}

/** Chamado pelo dice.js ao terminar uma rolagem. */
export function showRollDock({ label = '', total = '', quality = '' } = {}) {
  const area = document.getElementById('roll-result-area');
  const sheetOpen = document.getElementById('view-sheet')?.classList.contains('active');
  if (!area || !sheetOpen) return;
  const r = area.getBoundingClientRect();
  const visible = r.bottom > 0 && r.top < window.innerHeight && r.height > 0;
  if (visible) { hideDock(); return; }   // o painel já está na tela
  const dock = ensureDock();
  dock.querySelector('.roll-dock__label').textContent = label;
  dock.querySelector('.roll-dock__quality').textContent = quality;
  dock.querySelector('.roll-dock__total').textContent = total;
  dock.classList.add('is-visible');
  clearTimeout(_dockTimer);
  _dockTimer = setTimeout(hideDock, 8000);
}

/* ══════════ Início ══════════ */
export function initA11y() {
  enhance(document.body);
  observer.observe(document.body, {
    childList: true, subtree: true,
    attributes: true, attributeFilter: ['hidden', 'class'],
  });
  // A faixa some ao trocar de aba, sair da ficha ou chegar ao painel
  document.addEventListener('click', e => { if (e.target.closest('.tab, #btn-back')) hideDock(); });

  // Service worker: só em HTTPS (ou localhost) e sem atrapalhar o carregamento
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('sw.js').catch(err => console.warn('[SW]', err));
    });
  }
}
