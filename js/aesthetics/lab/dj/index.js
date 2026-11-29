// aesthetics/lab/dj/index.js
import * as THREE from 'three';
import { createPlayer } from './player.js';
import { createPads } from './pads/index.js';

export function createKeyboard({ camera, domElement, box } = {}) {
  const group = new THREE.Group();

  const pads = createPads({ camera, domElement });
  const player = createPlayer({ camera, domElement, box });

  group.add(player.group);
  group.add(pads.group);

  // In a top-down view, -Z is visually "above" on screen and +Z is "below"
  const LAYOUT = {
    desktop: {
      playerPosition: new THREE.Vector3(0, 0.15, -0.85),
      playerScale: 0.78,
      padsPosition: new THREE.Vector3(0, 0.0, 0.85),
      padsScale: 0.82
    },
    mobile: {
      playerPosition: new THREE.Vector3(0, 0.15, -0.78),
      playerScale: 0.65,
      padsPosition: new THREE.Vector3(0, 0.0, 0.80),
      padsScale: 0.68
    }
  };


  let isActive = false;

  function updateLayout() {
    const width = domElement?.clientWidth || window.innerWidth;
    const height = domElement?.clientHeight || window.innerHeight;
    const isMobile = width < 768 || width < height;
    const layout = isMobile ? LAYOUT.mobile : LAYOUT.desktop;

    player.group.position.copy(layout.playerPosition);
    player.group.scale.setScalar(layout.playerScale);

    pads.group.position.copy(layout.padsPosition);
    pads.group.userData.baseY = layout.padsPosition.y;
    pads.group.scale.setScalar(layout.padsScale);
  }

  updateLayout();
  window.addEventListener('resize', updateLayout);

  const section = box?.closest('.aesthetic-section') || document;
  const djControls = section.querySelector('#dj-controls');

  return {
    group,
    cameraMode: 'top',
    defaultTarget: new THREE.Vector3(0, 0.0, 0.0),
    defaultCameraPosition: new THREE.Vector3(0, 5.8, 2.6),

    background:
      'radial-gradient(circle at 50% 35%, #1e1b4b 0%, #0f172a 60%, #020617 100%)',

    description:
      'Interactive 3D DJ console with beat-reactive equalizer bars and playable synth pads. Zoom into the 3D player deck screen to see which page the active track is played on—or if a track is Jukebox Only.',

    onSelect(active) {
      isActive = active;

      if (djControls) {
        djControls.hidden = !active;
      }

      player.onSelect?.(active);
      pads.onSelect?.(active);

      if (active) {
        updateLayout();
      }
    },

    update(t, bounce, spring) {
      if (!isActive) return;

      player.update?.(t, bounce, spring);
      pads.update?.(t, bounce, spring);
    }
  };
}
