// js/aesthetics/webcore/poolcore/index.js// js/aesthetics/webcore/poolcore/index.js
import * as THREE from 'three';
import { createRoom } from './room.js';
import { createWater } from './water.js';
import { createProps } from './props.js';
import { createPlayer } from './player.js';

export function createPoolcore() {
  const group = new THREE.Group();

  // Soft Humid Pool Atmosphere
  group.fog = new THREE.FogExp2(0xccfbf1, 0.035);

  const pieces = [
    createRoom(),
    createWater(),
    createProps(),
  ];

  pieces.forEach((piece) => group.add(piece.group));

  // Skylight & Turquoise Water Bounce Lighting
  const skylight = new THREE.DirectionalLight(0xffffff, 1.4);
  skylight.position.set(2, 9, 3);
  group.add(skylight);

  const poolGlow = new THREE.PointLight(0x2dd4bf, 8, 18);
  poolGlow.position.set(0, 1.2, 0);
  group.add(poolGlow);

  const pinkAccentLight = new THREE.PointLight(0xf472b6, 4, 16);
  pinkAccentLight.position.set(0, 3.5, -7);
  group.add(pinkAccentLight);

  const playerCtl = createPlayer();

  return {
    group,
    isFirstPerson: true,

    description:
      'Surreal, deserted indoor natatoriums tiled in pristine white, mint, and pastel pink ceramics—defined by echoing water stillness, chrome ladders, indoor palms, and dreamlike architectural solitude.',

    background: 'radial-gradient(circle at 50% 25%, #f0fdfa, #99f6e4 60%, #fbcfe8 100%)',

    resetCamera(camera) {
      playerCtl.reset();
      camera.rotation.order = 'YXZ';
      camera.position.set(
        playerCtl.player.x,
        playerCtl.player.y,
        playerCtl.player.z
      );
      camera.rotation.set(playerCtl.player.pitch, playerCtl.player.yaw, 0);
    },

    attachMobileControls(canvas) {
      playerCtl.bindLookControls(canvas);
    },

    detachControls() {
      playerCtl.unbindLookControls();
    },

    updateFirstPerson(keys, camera) {
      playerCtl.updateFirstPerson(keys, camera);
    },

    update(t) {
      pieces.forEach((piece) => {
        if (typeof piece.update === 'function') {
          piece.update(t);
        }
      });
    },

    dispose() {
      playerCtl.unbindLookControls();
      group.traverse((obj) => {
        if (obj.geometry) obj.geometry.dispose();
        if (obj.material) {
          const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
          mats.forEach((m) => {
            if (m.map) m.map.dispose();
            m.dispose();
          });
        }
      });
    },
  };
}
