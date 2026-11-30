// js/aesthetics/dark/cornfield/index.js
import * as THREE from 'three';
import { buildCornfieldEnvironment } from './environment.js';
import { createCornfieldPlayer } from './player.js';

export function createCornfield({ camera, domElement } = {}) {
  const group = new THREE.Group();
  const env = buildCornfieldEnvironment();
  const rig = createCornfieldPlayer();

  group.add(env.group);

  return {
    group,
    isFirstPerson: true,
    player: rig,
    description:
      'Rooted in rural liminal dread and late-night folk horror, Cornfield places you in a dense, wind-rustled expanse where towering stalks swallow sightlines and every rustle feels too close.',
    background: 'linear-gradient(180deg, #020408 0%, #070d14 60%, #0a120a 100%)',
    fog: new THREE.FogExp2(0x05070a, 0.065),

    attachMobileControls(canvas) {
      rig.bindLookControls(canvas || domElement);
    },

    detachControls() {
      rig.dispose();
    },

    resetCamera(activeCamera) {
      rig.reset(activeCamera || camera);
    },

    updateFirstPerson(stageKeys, activeCamera) {
      rig.update(activeCamera || camera, stageKeys);
    },

    update(t) {
      env.update(t);
      rig.updateVisuals(t);
    },
  };
}
