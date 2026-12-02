// js/canvas/viewer-ui.js

export function setupViewerUI({ box, section, zoomIn, zoomOut, resetCamera, getActiveEra }) {
  box.style.position = 'relative';

  let isNavOpen = true;

// Replace lines 9–67 of js/canvas/viewer-ui.js with:

  // --- 1. Unified Top-Left Pill Bar (Enter/Exit + Optional DJ Mode Buttons) ---
  const topLeftPillBar = document.createElement('div');
  topLeftPillBar.className = 'stage-top-left-bar';
  topLeftPillBar.style.cssText = `
    position: absolute;
    top: 10px;
    left: 10px;
    z-index: 30;
    display: inline-flex;
    align-items: center;
    gap: 4px;
    background: rgba(14, 13, 24, 0.85);
    backdrop-filter: blur(8px);
    border: 1px solid rgba(255, 255, 255, 0.45);
    padding: 3px;
    border-radius: 999px;
    box-shadow: 0 4px 12px rgba(0,0,0,0.35);
    transition: border-color 0.15s ease;
  `;
  topLeftPillBar.addEventListener('pointerdown', (e) => e.stopPropagation());
  topLeftPillBar.addEventListener('mousedown', (e) => e.stopPropagation());

  const navToggleBtn = document.createElement('button');
  navToggleBtn.type = 'button';
  navToggleBtn.className = 'stage-nav-toggle-btn';
  navToggleBtn.textContent = 'Enter/Exit';
  navToggleBtn.style.cssText = `
    display: inline-flex;
    align-items: center;
    background: transparent;
    border: none;
    color: #ffffff;
    padding: 4px 10px;
    border-radius: 999px;
    font-size: 0.73rem;
    font-weight: 600;
    cursor: pointer;
    transition: background 0.15s ease, color 0.15s ease;
  `;

  function updateNavBtnText() {
    navToggleBtn.title = isNavOpen
      ? 'Scroll down to enter 3D object'
      : 'Scroll up to exit and view navigation';
    topLeftPillBar.style.borderColor = isNavOpen
      ? 'rgba(255, 255, 255, 0.45)'
      : 'var(--neon-cyan, #00f0ff)';
    navToggleBtn.style.background = isNavOpen
      ? 'transparent'
      : 'rgba(0, 240, 255, 0.18)';
  }
  updateNavBtnText();

  navToggleBtn.addEventListener('mouseenter', () => {
    navToggleBtn.style.background = 'rgba(0, 240, 255, 0.22)';
  });
  navToggleBtn.addEventListener('mouseleave', () => {
    updateNavBtnText();
  });

  navToggleBtn.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (isNavOpen) {
      box.scrollIntoView({ behavior: 'smooth', block: 'start' });
      isNavOpen = false;
      updateNavBtnText();
    } else {
      const megaAestheticHeader =
        section?.closest('.family-item')?.querySelector('.family-card') ||
        section?.closest('.family-drawer')?.previousElementSibling ||
        section?.querySelector('.aesthetic-header, .era-family-header') ||
        section?.closest('.aesthetics-container') ||
        section?.querySelector('.era-nav-wrapper') ||
        section;

      if (megaAestheticHeader) {
        megaAestheticHeader.scrollIntoView({ behavior: 'smooth', block: 'start' });
        isNavOpen = true;
        updateNavBtnText();
      }
    }
  });

  topLeftPillBar.appendChild(navToggleBtn);

  // --- Optional DJ Mode Buttons inside the same pill bar ---
  const djDivider = document.createElement('span');
  djDivider.style.cssText = `
    display: none;
    width: 1px;
    height: 14px;
    background: rgba(255, 255, 255, 0.25);
    margin: 0 2px;
  `;
  topLeftPillBar.appendChild(djDivider);

  let onDjModeSelect = null;
  const djModeBtns = {};

  ['player', 'both'].forEach((mode) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.textContent = mode === 'player' ? 'Player' : 'Both';
    btn.style.cssText = `
      display: none;
      align-items: center;
      border: none;
      background: transparent;
      color: rgba(255, 255, 255, 0.75);
      padding: 4px 10px;
      border-radius: 999px;
      font-size: 0.73rem;
      font-weight: 600;
      cursor: pointer;
      transition: background 0.15s ease, color 0.15s ease;
    `;
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      setActiveDjPill(mode);
      onDjModeSelect?.(mode);
    });
    djModeBtns[mode] = btn;
    topLeftPillBar.appendChild(btn);
  });

  function setActiveDjPill(mode) {
    Object.entries(djModeBtns).forEach(([key, btn]) => {
      const active = key === mode;
      btn.style.background = active ? 'rgba(0, 240, 255, 0.25)' : 'transparent';
      btn.style.color = active ? '#00f0ff' : 'rgba(255, 255, 255, 0.75)';
      btn.style.boxShadow = active ? 'inset 0 0 0 1px #00f0ff' : 'none';
    });
  }

  box.appendChild(topLeftPillBar);


  // --- 2. Compact Top Description Dropdown ---
  const displayCard = document.createElement('div');
  displayCard.className = 'era-display-card';
  displayCard.innerHTML = `
    <div class="era-display-label">Era Description</div>
    <div class="era-display-text" style="color: var(--text-main, #e2e8f0); font-size: 0.8rem; line-height: 1.4;"></div>
  `;
  displayCard.addEventListener('pointerdown', (e) => e.stopPropagation());
  displayCard.addEventListener('mousedown', (e) => e.stopPropagation());
  box.appendChild(displayCard);

  const labelEl = displayCard.querySelector('.era-display-label');
  const textEl = displayCard.querySelector('.era-display-text');

  // --- 3. Compact Floating HUD Controls (Top Right) ---
  const controlsHUD = document.createElement('div');
  controlsHUD.className = 'stage-quick-controls';
  controlsHUD.style.cssText = `
    position: absolute;
    top: 10px;
    right: 10px;
    z-index: 30;
    display: flex;
    gap: 6px;
    align-items: center;
  `;
  controlsHUD.addEventListener('pointerdown', (e) => e.stopPropagation());
  controlsHUD.addEventListener('mousedown', (e) => e.stopPropagation());

  function createBtn(className, label, title, onClick) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `stage-hud-btn ${className}`;
    btn.title = title;
    btn.textContent = label;
    btn.style.width = '34px';
    btn.style.height = '34px';
    btn.style.fontSize = '0.82rem';
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      onClick(e, btn);
    });
    controlsHUD.appendChild(btn);
    return btn;
  }

    let descOpen = false;
  const descBtn = createBtn('hud-desc', 'ℹ', 'Toggle Era Description', (_e, btn) => {
    descOpen = !descOpen;
    displayCard.classList.toggle('open', descOpen);
    btn.classList.toggle('active', descOpen);
  });

  const panUpBtn = createBtn('hud-pan-up', '↑', 'Move View Up', () => panVertical?.(0.28));
  const panDownBtn = createBtn('hud-pan-down', '↓', 'Move View Down', () => panVertical?.(-0.28));
  panUpBtn.style.display = 'none';
  panDownBtn.style.display = 'none';

  createBtn('hud-reset', '⟲', 'Reset Camera', () => resetCamera(getActiveEra()));

  box.appendChild(controlsHUD);

  return {
    controlsHUD,
    setHUDOptions: ({ visible = true, showVerticalPan = false } = {}) => {
      controlsHUD.style.display = visible ? 'flex' : 'none';
      panUpBtn.style.display = showVerticalPan ? 'inline-flex' : 'none';
      panDownBtn.style.display = showVerticalPan ? 'inline-flex' : 'none';
      if (!visible && descOpen) {
        descOpen = false;
        displayCard.classList.remove('open');
        descBtn.classList.remove('active');
      }
    },
    setDetails: (title, text) => {
      if (labelEl) labelEl.textContent = title ? `${title.toUpperCase()}` : 'ERA DESCRIPTION';
      if (textEl) textEl.textContent = text || '';
    },
    setNavOpenState: (open) => {
      isNavOpen = open;
      updateNavBtnText();
    },
        enterViewport: () => {
      box.scrollIntoView({ behavior: 'smooth', block: 'start' });
      isNavOpen = false;
      updateNavBtnText();
    },
        setDjModeControls: ({ visible = false, activeMode = 'both', onChange = null } = {}) => {
      onDjModeSelect = onChange;
      djDivider.style.display = visible ? 'inline-block' : 'none';
      Object.values(djModeBtns).forEach((btn) => {
        btn.style.display = visible ? 'inline-flex' : 'none';
      });
      if (visible) setActiveDjPill(activeMode);
    },

  };
}
