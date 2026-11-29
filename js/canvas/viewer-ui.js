// js/canvas/viewer-ui.js

export function setupViewerUI({ box, section, zoomIn, zoomOut, resetCamera, getActiveEra }) {
  box.style.position = 'relative';

  let isNavOpen = true;

  // --- 1. Compact Toggle Button ---
  const navToggleBtn = document.createElement('button');
  navToggleBtn.type = 'button';
  navToggleBtn.className = 'stage-nav-toggle-btn';
  navToggleBtn.style.cssText = `
    position: absolute;
    top: 10px;
    left: 10px;
    z-index: 30;
    display: inline-flex;
    align-items: center;
    gap: 6px;
    background: rgba(14, 13, 24, 0.85);
    backdrop-filter: blur(8px);
    border: 1px solid rgba(255, 255, 255, 0.5);
    color: #ffffff;
    padding: 5px 12px;
    border-radius: 999px;
    font-size: 0.75rem;
    font-weight: 600;
    cursor: pointer;
    box-shadow: 0 4px 12px rgba(0,0,0,0.35);
    transition: transform 0.15s ease, background 0.15s ease, border-color 0.15s ease;
  `;

  function updateNavBtnText() {
    navToggleBtn.innerHTML = `View Object/Navigation`;
    navToggleBtn.title = isNavOpen ? 'Scroll down to view 3D object' : 'Scroll up to view navigation';
    navToggleBtn.style.borderColor = isNavOpen ? 'rgba(255, 255, 255, 0.5)' : 'var(--neon-cyan, #00f0ff)';
  }
  updateNavBtnText();

  navToggleBtn.addEventListener('mouseenter', () => {
    navToggleBtn.style.background = 'rgba(0, 240, 255, 0.18)';
  });
  navToggleBtn.addEventListener('mouseleave', () => {
    navToggleBtn.style.background = 'rgba(14, 13, 24, 0.85)';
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

  box.appendChild(navToggleBtn);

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
  createBtn('hud-desc', 'ℹ', 'Toggle Era Description', (_e, btn) => {
    descOpen = !descOpen;
    displayCard.classList.toggle('open', descOpen);
    btn.classList.toggle('active', descOpen);
  });

  createBtn('hud-zoom-in', '+', 'Zoom In', () => zoomIn(0.75));
  createBtn('hud-reset', '⟲', 'Reset Camera', () => resetCamera(getActiveEra()));
  createBtn('hud-zoom-out', '−', 'Zoom Out', () => zoomOut(1.4));

  box.appendChild(controlsHUD);

  return {
    controlsHUD,
    setDetails: (title, text) => {
      if (labelEl) labelEl.textContent = title ? `${title.toUpperCase()}` : 'ERA DESCRIPTION';
      if (textEl) textEl.textContent = text || '';
    },
    setNavOpenState: (open) => {
      isNavOpen = open;
      updateNavBtnText();
    }
  };
}