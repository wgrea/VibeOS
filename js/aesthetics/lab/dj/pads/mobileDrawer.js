export function createMobileDrawer({ getEra, setEraIdx, refreshBoard, pressKey, releaseKey, KEYBOARD_ROWS, domElement, signal }) {
  let mobileDrawerEl = null;

  function build() {
    if (mobileDrawerEl || !domElement) return;
    const parent = domElement.parentElement || document.body;

    mobileDrawerEl = document.createElement('div');
    mobileDrawerEl.className = 'dj-mobile-drawer';
    mobileDrawerEl.style.cssText = `
      position: absolute; bottom: 10px; left: 50%; transform: translateX(-50%);
      width: 96%; max-width: 480px; background: rgba(15, 23, 42, 0.9);
      backdrop-filter: blur(8px); border: 1px solid rgba(255,255,255,0.15);
      border-radius: 12px; padding: 8px; display: none; flex-direction: column;
      gap: 6px; z-index: 100; box-sizing: border-box; user-select: none;
    `;

    const topBar = document.createElement('div');
    topBar.style.cssText = 'display: flex; gap: 4px; justify-content: space-between; overflow-x: auto;';
    
    const eraToggle = document.createElement('button');
    eraToggle.textContent = `Era: ${getEra().label}`;
    eraToggle.style.cssText = 'background: #3b82f6; color: white; border: none; padding: 6px 10px; border-radius: 6px; font-weight: bold; font-size: 12px; flex-shrink: 0;';
    eraToggle.onclick = () => {
      setEraIdx();
      refreshBoard();
      eraToggle.textContent = `Era: ${getEra().label}`;
    };
    topBar.appendChild(eraToggle);
    mobileDrawerEl.appendChild(topBar);

    KEYBOARD_ROWS.forEach(row => {
      const rowDiv = document.createElement('div');
      rowDiv.style.cssText = 'display: flex; gap: 4px; justify-content: center;';
      row.keys.forEach(keyChar => {
        const btn = document.createElement('button');
        btn.textContent = keyChar;
        btn.style.cssText = 'flex: 1; height: 38px; background: #1e293b; color: #f8fafc; border: 1px solid rgba(255,255,255,0.2); border-radius: 6px; font-weight: bold; font-size: 13px; touch-action: manipulation;';
        
        btn.addEventListener('pointerdown', (e) => { e.preventDefault(); pressKey(keyChar); }, { signal });
        btn.addEventListener('pointerup', (e) => { e.preventDefault(); releaseKey(keyChar); }, { signal });
        btn.addEventListener('pointerleave', (e) => { e.preventDefault(); releaseKey(keyChar); }, { signal });

        rowDiv.appendChild(btn);
      });
      mobileDrawerEl.appendChild(rowDiv);
    });

    parent.appendChild(mobileDrawerEl);
  }

  function setVisibility(isActive) {
    const isMobile = (domElement ? domElement.clientWidth : window.innerWidth) < 768 || window.innerHeight < 600;
    if (mobileDrawerEl) {
      mobileDrawerEl.style.display = (isActive && isMobile) ? 'flex' : 'none';
    }
  }

  function destroy() {
    if (mobileDrawerEl) {
      mobileDrawerEl.remove();
      mobileDrawerEl = null;
    }
  }

  build();
  return { setVisibility, destroy };
}