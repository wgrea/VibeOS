// js/aesthetics/lab/outfit/controls.js
import { COLORS } from './palettes.js';
import { initOutfitTrays } from './tray.js';

const ITEM_LABELS = {
  catsuit: 'Catsuit Base',
  jumpsuit: 'Jumpsuit',
  'racing-suit': 'Racing Suit',
  snowsuit: 'Snowsuit',
  onesie: 'Onesie',
  jacket: 'Jacket',
  sweatshirt: 'Sweatshirt',
  pants: 'Pants'
};

const TOP_VARIANTS = {
  jacket: [
    { value: 'moto', label: 'Moto' },
    { value: 'bomber', label: 'Bomber' },
    { value: 'puffer', label: 'Puffer' },
    { value: 'windbreaker', label: 'Windbreaker' }
  ],
  sweatshirt: [
    { value: 'hoodie', label: 'Hoodie' },
    { value: 'crewneck', label: 'Crewneck' },
    { value: 'quarter-zip', label: 'Quarter-Zip' }
  ]
};

// Replace the signature and view-mode block at the top of initOutfitControls:
export function initOutfitControls({ section, state, onChange, onBodyChange, onViewChange }) {
  const workspace = section.querySelector('#lab-workspace');
  const wrap = section.querySelector('#outfit-controls-wrap');
  const panel = section.querySelector('#outfit-controls');
const toggles = section.querySelectorAll('[aria-controls="outfit-controls"]');

  // Early return fallback:
  if (!wrap || !panel) {
    return {
      controls: null,
      syncUI: () => {},
      setPanelOpen: () => {},
      getViewMode: () => 'desktop',
      syncViewMode: () => {}
    };
  }

  function setPanelOpen(open) {
    panel.classList.toggle('is-open', open);
    toggles.forEach((btn) => {
      btn.setAttribute('aria-expanded', String(open));
      if (btn.classList.contains('lab-controls-toggle--bottom')) return;
      const label = btn.querySelector('.toggle-label');
      if (label) label.textContent = open ? 'Hide Outfit Menu' : 'Customize Outfit';
    });
  }

  toggles.forEach((btn) => {
    btn.addEventListener('click', () => {
      setPanelOpen(!panel.classList.contains('is-open'));
    });
  });

  let currentView = window.innerWidth <= 768 ? 'menu' : 'desktop';

  const viewportContainer = section.querySelector('.lab-sticky-viewport-container');
  const selectedTray = panel.querySelector('#outfit-selected-tray');

  function setViewMode(mode) {
    currentView = mode;
    if (workspace) workspace.dataset.view = mode;

    if (viewportContainer && workspace && viewportContainer.parentElement !== workspace) {
      workspace.appendChild(viewportContainer);
    }

    section.querySelectorAll('[data-view-mode]').forEach((b) => {
      b.classList.toggle('active', b.dataset.viewMode === mode);
    });
    onViewChange?.(mode);
    requestAnimationFrame(() => window.dispatchEvent(new Event('resize')));
  }


  setViewMode(currentView);

    function updateStickyMannequin() {
    if (!workspace || !viewportContainer) return;

    if (currentView !== 'desktop' || !workspace.classList.contains('is-outfit-mode')) {
      viewportContainer.style.transform = '';
      return;
    }

    const wsRect = workspace.getBoundingClientRect();
    const topMargin = 12; // 0.75rem from top of screen
    const maxOffset = Math.max(0, workspace.offsetHeight - viewportContainer.offsetHeight);

    // Clamp vertical offset so it never leaves the top or bottom of #lab-workspace
    const offset = Math.min(maxOffset, Math.max(0, topMargin - wsRect.top));
    viewportContainer.style.transform = `translate3d(0, ${offset}px, 0)`;
  }

  window.addEventListener('scroll', updateStickyMannequin, { passive: true });
  window.addEventListener('resize', updateStickyMannequin, { passive: true });
  // Also listen in capture phase in case a nested container is what scrolls
  document.addEventListener('scroll', updateStickyMannequin, { passive: true, capture: true });
  requestAnimationFrame(updateStickyMannequin);


  section.addEventListener('click', (e) => {
    const viewBtn = e.target.closest('[data-view-mode]');
    if (!viewBtn) return;
    setViewMode(viewBtn.dataset.viewMode);
  });

  const topSelect = panel.querySelector('#outfit-top-select');
  const topVariantWrap = panel.querySelector('#top-variant-wrap');
  const topVariantSelect = panel.querySelector('#outfit-top-variant-select');

  const bottomSelect = panel.querySelector('#outfit-bottom-select');
  const bottomVariantWrap = panel.querySelector('#bottom-variant-wrap');
  const bottomVariantSelect = panel.querySelector('#outfit-bottom-variant-select');

  const onepieceSelect = panel.querySelector('#outfit-onepiece-select');
  const fabricSelect = panel.querySelector('#outfit-fabric-select');
  const closureSelect = panel.querySelector('#outfit-closure-select');
    const paletteSelect = panel.querySelector('#outfit-palette-select');
  const paletteWrap = paletteSelect?.closest('.control-select-wrap');
   const colorSwatches = panel.querySelector('#outfit-color-swatches');
  const colorSelectLabel = panel.querySelector('#color-select-label');

  const baseGroup = panel.querySelector('#group-base');
  const topRowGroup = panel.querySelector('#top-row-group');
  const bottomRowGroup = panel.querySelector('#bottom-row-group');
  const onepieceGroup = panel.querySelector('#group-onepiece');
  const stylePanel = panel.querySelector('#outfit-style-panel');
  const editingLabel = panel.querySelector('#outfit-editing-label');

  if (colorSwatches && colorSwatches.children.length === 0) {
    COLORS.forEach((c) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'outfit-color-swatch';
      btn.dataset.colorName = c.name;
      btn.style.backgroundColor = c.css;
      btn.title = c.name;
      btn.setAttribute('aria-label', c.name);
      colorSwatches.appendChild(btn);
    });

    colorSwatches.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-color-name]');
      if (!btn || !state.activeSlot || state.activeSlot === 'none') return;

      const picked = COLORS.find((c) => c.name === btn.dataset.colorName);
      if (!picked) return;

      const activeStyle = state.styles[state.activeSlot];
      activeStyle.palette = 'none';

      if (isMultiColorActive()) {
        if (!Array.isArray(activeStyle.colors)) activeStyle.colors = [];
        activeStyle.colors.push(picked);
        activeStyle.color = activeStyle.colors;
      } else {
        activeStyle.color = picked;
        activeStyle.colors = [picked];
      }
      onChange();
    });
  }

  function isMultiColorActive() {
    return (
      state.activeSlot === 'onePiece' &&
      (state.onePiece === 'racing-suit' || state.onePiece === 'snowsuit')
    );
  }

  function getEquippedList() {
    const list = [];
    if (state.hasCatsuit) list.push({ slot: 'catsuit', label: ITEM_LABELS.catsuit });
    if (state.onePiece !== 'none') list.push({ slot: 'onePiece', label: ITEM_LABELS[state.onePiece] });
    if (state.top !== 'none') list.push({ slot: 'top', label: ITEM_LABELS[state.top] });
    if (state.bottom !== 'none') list.push({ slot: 'bottom', label: ITEM_LABELS[state.bottom] });
    return list;
  }

  function ensureValidActiveSlot() {
    const equipped = getEquippedList();
    if (equipped.length === 0) {
      state.activeSlot = 'none';
      return;
    }
    if (!equipped.some((item) => item.slot === state.activeSlot)) {
      state.activeSlot = equipped[equipped.length - 1].slot;
    }
  }

  const { renderTrays } = initOutfitTrays({
    section,
    state,
    isMultiColorActive,
    ensureValidActiveSlot,
    onChange
  });

  panel.querySelectorAll('[data-body]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.bodyType = btn.dataset.body;
      (onBodyChange || onChange)();
    });
  });

  panel.querySelectorAll('[data-base="catsuit"]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.hasCatsuit = !state.hasCatsuit;
      if (state.hasCatsuit) state.activeSlot = 'catsuit';
      ensureValidActiveSlot();
      onChange();
    });
  });

  if (topSelect) {
    topSelect.addEventListener('change', () => {
      state.top = topSelect.value;
      if (state.top !== 'none') {
        state.onePiece = 'none';
        state.topVariant = state.top === 'jacket' ? 'moto' : 'hoodie';
        state.activeSlot = 'top';
      }
      ensureValidActiveSlot();
      onChange();
    });
  }

  if (topVariantSelect) {
    topVariantSelect.addEventListener('change', () => {
      state.topVariant = topVariantSelect.value;
      state.activeSlot = 'top';
      onChange();
    });
  }

  if (bottomSelect) {
    bottomSelect.addEventListener('change', () => {
      state.bottom = bottomSelect.value;
      if (state.bottom !== 'none') {
        state.onePiece = 'none';
        state.bottomVariant = 'cargo';
        state.activeSlot = 'bottom';
      }
      ensureValidActiveSlot();
      onChange();
    });
  }

  if (bottomVariantSelect) {
    bottomVariantSelect.addEventListener('change', () => {
      state.bottomVariant = bottomVariantSelect.value;
      state.activeSlot = 'bottom';
      onChange();
    });
  }
  if (onepieceSelect) {
    onepieceSelect.addEventListener('change', () => {
      state.onePiece = onepieceSelect.value;
      if (state.onePiece !== 'none') {
        state.top = 'none';
        state.bottom = 'none';
        state.activeSlot = 'onePiece';
      }
      ensureValidActiveSlot();
      onChange();
    });
  }

  if (fabricSelect) {
    fabricSelect.addEventListener('change', () => {
      if (!state.activeSlot || state.activeSlot === 'none') return;
      state.styles[state.activeSlot].fabric = fabricSelect.value;
      onChange();
    });
  }

  if (closureSelect) {
    closureSelect.addEventListener('change', () => {
      state.closure = closureSelect.value;
      onChange();
    });
  }

   if (paletteSelect) {
    paletteSelect.addEventListener('change', () => {
      if (!state.activeSlot || state.activeSlot === 'none') return;
      state.styles[state.activeSlot].palette = paletteSelect.value;
      onChange();
    });
  }

  function dockStylePanelWithoutScrollJump() {
    if (!stylePanel) return;
    const prevPanelScroll = panel.scrollTop;
    const prevWindowY = window.scrollY;

    if (state.activeSlot === 'top' && topRowGroup) {
      topRowGroup.after(stylePanel);
    } else if (state.activeSlot === 'bottom' && bottomRowGroup) {
      bottomRowGroup.after(stylePanel);
    } else if (state.activeSlot === 'catsuit' && baseGroup) {
      baseGroup.after(stylePanel);
    } else if (onepieceGroup) {
      onepieceGroup.after(stylePanel);
    }

    panel.scrollTop = prevPanelScroll;
    window.scrollTo({ top: prevWindowY, behavior: 'instant' });
  }

  function syncUI() {
    ensureValidActiveSlot();
    const equipped = getEquippedList();

    panel.querySelectorAll('[data-body]').forEach((b) => {
      b.classList.toggle('active', b.dataset.body === state.bodyType);
    });
    panel.querySelectorAll('[data-base="catsuit"]').forEach((b) => {
      b.classList.toggle('active', state.hasCatsuit);
    });

    if (topSelect) topSelect.value = state.top;
    if (bottomSelect) bottomSelect.value = state.bottom;
    if (onepieceSelect) onepieceSelect.value = state.onePiece;
    if (closureSelect) closureSelect.value = state.closure;

    if (topVariantWrap && topVariantSelect) {
      const variants = TOP_VARIANTS[state.top];
      topVariantWrap.hidden = !variants;
      if (variants) {
        topVariantSelect.innerHTML = '';
        variants.forEach((v) => {
          const opt = document.createElement('option');
          opt.value = v.value;
          opt.textContent = v.label;
          topVariantSelect.appendChild(opt);
        });
        topVariantSelect.value = state.topVariant;
      }
    }

    if (bottomVariantWrap && bottomVariantSelect) {
      bottomVariantWrap.hidden = state.bottom === 'none';
      if (state.bottom !== 'none') {
        bottomVariantSelect.value = state.bottomVariant;
      }
    }

    if (state.activeSlot && state.activeSlot !== 'none') {
      const activeStyle = state.styles[state.activeSlot];
      const activeItem = equipped.find((i) => i.slot === state.activeSlot);

      if (editingLabel && activeItem) editingLabel.textContent = activeItem.label;

      if (activeStyle) {
        const isCatsuit = state.activeSlot === 'catsuit';
        if (isCatsuit) activeStyle.palette = 'none';
        if (paletteWrap) paletteWrap.hidden = isCatsuit;

        if (fabricSelect) fabricSelect.value = activeStyle.fabric;
        if (paletteSelect) paletteSelect.value = activeStyle.palette;
        if (colorSelectLabel) {
          colorSelectLabel.textContent = isMultiColorActive() ? 'Add Suit Color' : 'Color';
        }
        if (colorSwatches) {
          const singleName = Array.isArray(activeStyle.color)
            ? activeStyle.color[0]?.name
            : activeStyle.color?.name;

          colorSwatches.querySelectorAll('.outfit-color-swatch').forEach((btn) => {
            const isSelected =
              !isMultiColorActive() &&
              activeStyle.palette === 'none' &&
              btn.dataset.colorName === singleName;
            btn.classList.toggle('is-active', isSelected);
            btn.setAttribute('aria-pressed', String(isSelected));
          });
        }
      }
    } else {
      if (editingLabel) editingLabel.textContent = 'None Equipped';
      if (paletteWrap) paletteWrap.hidden = false;
    }

    dockStylePanelWithoutScrollJump();
    renderTrays(equipped);
  }

  syncUI();

  return {
    controls: wrap,
    syncUI,
    setPanelOpen,
    getViewMode: () => currentView,
    syncViewMode: () => setViewMode(currentView)
  };
}
