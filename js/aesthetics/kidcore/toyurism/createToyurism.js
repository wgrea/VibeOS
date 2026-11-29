// js/aesthetics/kidcore/toyurism/createToyurism.js
import * as THREE from 'three';
import { createMaterials } from './materials.js';
import { createTrackCurves, buildTracks } from './tracks.js';
import { buildVillage } from './village.js';
import { buildScenery } from './scenery.js';
import { buildConsists } from './consists.js';
import { createSteamPuffs } from './steamPuffs.js';
import { setupInput } from './input.js';
import { createAnimationLoop } from './animation.js';

const TOYURISM_CAM_POS = [0, 5.4, 4.1];
const TOYURISM_CAM_TARGET = [0, -0.35, 0];

export function createToyurism(options = {}) {
  const group = new THREE.Group();
  const materials = createMaterials();

  // 1. Track table + winding spline tracks
  const curves = createTrackCurves();
  group.add(buildTracks(materials, curves));

  // 2. Sodor Village station (inside inner loop)
  group.add(buildVillage(materials));

  // 3. Bridges, shed, windmill, Ferris wheel, trees, and peg people
  const scenery = buildScenery(materials, curves);
  group.add(scenery.group);

  // 4. Trains + hit-boxes
  const { tracksData, clickableMeshes, steamAnchors } = buildConsists(materials, curves);

  // 5. Steam puffs
  const steamPuffs = createSteamPuffs(materials, tracksData, steamAnchors);

  tracksData.forEach((trackInfo) => group.add(trackInfo.pivot));

  // 6. Shared mutable state between input + animation
  const state = {
    selectedTrack: 0,
    keysPressed: {},
  };

  // 7. Input listeners
  const input = setupInput({ group, tracksData, clickableMeshes, options, state });

  // 8. Scoped Camera Framing (Initial Load, Era Switch, + Reset Button)
  function applyToyurismCamera() {
    if (!group.visible || !options.camera) return;
    options.camera.position.set(...TOYURISM_CAM_POS);
    if (options.controls) {
      options.controls.target.set(...TOYURISM_CAM_TARGET);
      options.controls.update();
    } else {
      options.camera.lookAt(...TOYURISM_CAM_TARGET);
    }
  }

  // Apply on initial mount (both immediate and post-stage-setup frame)
  applyToyurismCamera();
  requestAnimationFrame(applyToyurismCamera);

  // Catch reset button clicks (matches explicit reset attributes OR the 3rd HUD control button)
  function handleResetClick(e) {
    if (!group.visible) return;
    const btn = e.target.closest('button');
    if (!btn) return;

    const isExplicitReset = btn.matches(
      '#reset-camera, #camera-reset, .reset-camera, [data-action="reset-camera"], [data-reset], [title*="reset" i], [aria-label*="reset" i]'
    );

    // Also match the 3rd button in your right-side HUD stack (i, +, reset, -)
    const hudSiblings = btn.parentElement ? Array.from(btn.parentElement.querySelectorAll('button')) : [];
    const isThirdHudButton = hudSiblings.length === 4 && hudSiblings.indexOf(btn) === 2;

    if (isExplicitReset || isThirdHudButton) {
      requestAnimationFrame(applyToyurismCamera);
      setTimeout(applyToyurismCamera, 50);
    }
  }
  document.addEventListener('click', handleResetClick, true);

  // 9. Per-frame update
  const update = createAnimationLoop({ group, tracksData, steamPuffs, state, scenery });

  return {
    group,
    description:
      'Use A/D or Left/Right arrow keys to move the active train forward and backward, drag any train along the tracks, or tap on it to make it move or stop. Step into a vibrant wooden railway play table complete with winding crossover loops, bridges, a spinning windmill, and a Ferris wheel.',
    background:
      'linear-gradient(180deg, #7dd3fc 0%, #bae6fd 52%, #4ade80 53%, #16a34a 100%)',
    dispose() {
      input.dispose();
      document.removeEventListener('click', handleResetClick);
    },
    update,
  };
}
