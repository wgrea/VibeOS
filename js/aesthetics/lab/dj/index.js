// aesthetics/lab/dj/index.js
import * as THREE from 'three';
import { createPlayer } from './player.js';
import { createPads } from './pads/index.js';

export function createKeyboard({ camera, controls: orbitControls, domElement, box, ui } = {}) {
  const group = new THREE.Group();

  const pads = createPads({ camera, controls: orbitControls, domElement });

  const player = createPlayer({ camera, domElement, box });

  group.add(player.group);
  group.add(pads.group);

  const LAYOUT = {
    desktop: {
      playerPosition: new THREE.Vector3(0, 0.15, -0.78),
      playerScale: 0.72,
      padsPosition: new THREE.Vector3(0, 0.0, 0.98),
      padsScale: 0.74
    },
    mobile: {
      playerPosition: new THREE.Vector3(0, 0.15, -0.70),
      playerScale: 0.60,
      padsPosition: new THREE.Vector3(0, 0.0, 0.92),
      padsScale: 0.60
    }
  };



  let isActive = false;
  let djViewMode = 'both'; // 'player' | 'both'

  const section = box?.closest('.aesthetic-section') || document;
  const djControls = section.querySelector('#dj-controls');
  const djViewBar = section.querySelector('#dj-view-bar');

  // Dock Player | Both right beside Enter/Exit on the same row
  if (ui?.topLeftBar && djViewBar) {
    ui.topLeftBar.appendChild(djViewBar);
  }

  const eraRef = {
    group,
    cameraMode: 'top',
    defaultTarget: new THREE.Vector3(0, 0.0, 0.0),
    defaultCameraPosition: new THREE.Vector3(0, 6.5, 2.95),

    background:
      'radial-gradient(circle at 50% 35%, #1e1b4b 0%, #0f172a 60%, #020617 100%)',

    description:
      'Interactive 3D DJ console with beat-reactive equalizer bars and playable synth pads. Switch to Player view to inspect the 3D deck screen, active stage, and play/pause button.',

    getHUDOptions() {
      return { visible: true, showVerticalPan: false };
    },

    resetCamera(cam = camera) {
      if (!cam) return;
      cam.position.copy(eraRef.defaultCameraPosition);
      cam.lookAt(eraRef.defaultTarget);
      if (orbitControls) {
        orbitControls.target.copy(eraRef.defaultTarget);
        orbitControls.update();
      }
    },

// Inside createKeyboard({ camera, controls: orbitControls, domElement, box, ui } = {})

    onSelect(active) {
      isActive = active;

      if (djControls) djControls.hidden = !active;

      ui?.setDjModeControls?.({
        visible: active,
        activeMode: djViewMode,
        onChange: (mode) => applyDjViewMode(mode)
      });

      player.onSelect?.(active);
      pads.onSelect?.(active);

      if (active) {
        applyDjViewMode(djViewMode);
      }
    },


    update(t, bounce, spring) {
      if (!isActive) return;

      if (player.group.visible) player.update?.(t, bounce, spring);
      if (pads.group.visible) pads.update?.(t, bounce, spring);
    }
  };

  function updateLayout() {
    const width = domElement?.clientWidth || window.innerWidth;
    const height = domElement?.clientHeight || window.innerHeight;
    const isMobile = width < 768 || width < height;
    const layout = isMobile ? LAYOUT.mobile : LAYOUT.desktop;

    if (djViewMode === 'player') {
      player.group.visible = true;
      pads.group.visible = false;
      player.setOverlayVisible?.(true);

      // Push deck slightly down (+Z) so the Track selector sits cleanly above
      player.group.position.set(0, 0.15, 0.22);
      player.group.scale.setScalar(1.0);

      // Zoomed-out view showing more of the deck around the LCD screen and Play/Pause button
      eraRef.defaultTarget.set(0.32, 0.16, 0.12);
      eraRef.defaultCameraPosition.set(0.32, isMobile ? 4.35 : 3.75, isMobile ? 1.85 : 1.60);
    } else {

      // 'both' — Track selector visible + full deck + playable on-screen keyboard
      player.group.visible = true;
      pads.group.visible = true;
      player.setOverlayVisible?.(true);

      player.group.position.copy(layout.playerPosition);
      player.group.scale.setScalar(layout.playerScale);

      pads.group.position.copy(layout.padsPosition);
      pads.group.userData.baseY = layout.padsPosition.y;
      pads.group.scale.setScalar(layout.padsScale);

      // Target slightly toward -Z so the Track dropdown at top:54px never overlaps the deck
      eraRef.defaultTarget.set(0, 0.0, -0.15);
      eraRef.defaultCameraPosition.set(0, isMobile ? 7.3 : 6.7, isMobile ? 3.15 : 2.85);
    }



    if (isActive) {
      eraRef.resetCamera(camera);
    }
  }


  function applyDjViewMode(mode) {
    djViewMode = mode;
    djViewBar?.querySelectorAll('[data-dj-view]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.djView === mode);
    });
    updateLayout();
  }

  djViewBar?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-dj-view]');
    if (!btn) return;
    applyDjViewMode(btn.dataset.djView);
  });

  updateLayout();
  window.addEventListener('resize', updateLayout);

  return eraRef;
}
