import * as THREE from 'three';
import { createFoosballField } from './field.js';
import { createScoreboard } from './scoreboard.js';
import { createFoosballControls } from './controls.js';
import { createBallPhysics } from './ball-physics.js';

export function createFoosball({ camera, controls: orbitControls, box }) {
  const root = new THREE.Group();

  // Sunny 16-bit SNES stadium lighting
  const ambient = new THREE.AmbientLight(0xffffff, 0.95);
  const sun = new THREE.DirectionalLight(0xfffbeb, 1.35);
  sun.position.set(4, 18, 6);
  sun.castShadow = true;
  root.add(ambient, sun);

  const defaultCamPos = new THREE.Vector3(0, 18.5, 0.01);
  const defaultTarget = new THREE.Vector3(0, 0, 0);

  const field = createFoosballField();
  const scoreboard = createScoreboard();
  root.add(field.group, scoreboard.group);

  const gameControls = createFoosballControls({
    container: box,
    camera,
    field,
  });

  const physics = createBallPhysics({ field, scoreboard });

  let lastTime = null;
  let isActive = false;

  function computeResponsiveCamHeight() {
    const w = Math.max(box.clientWidth || window.innerWidth, 1);
    const h = Math.max(box.clientHeight || window.innerHeight, 1);
    const aspect = w / h;
    const vFovRad = THREE.MathUtils.degToRad(camera.fov || 45);
    const tanHalfVFov = Math.tan(vFovRad / 2);

    // Total world span to keep visible:
    // 7.2 field width + ~3.2 touch margin on each side = 13.6 units wide
    // 12.8 field length + ~1.3 goal/margin on each end = 15.4 units tall
    const requiredWidth = 13.6;
    const requiredLength = 15.4;

    const heightForLength = requiredLength / (2 * tanHalfVFov);
    const heightForWidth = requiredWidth / (2 * tanHalfVFov * aspect);

    return Math.max(18.5, heightForLength, heightForWidth);
  }

  function lockTopDownCamera() {
    defaultCamPos.set(0, computeResponsiveCamHeight(), 0.01);
    camera.position.copy(defaultCamPos);
    camera.up.set(0, 1, 0);
    camera.lookAt(defaultTarget);

    if (orbitControls) {
      orbitControls.target.copy(defaultTarget);
      orbitControls.enableRotate = false;
      orbitControls.enablePan = false;
      orbitControls.enableZoom = false;
      orbitControls.enabled = false;
      orbitControls.update();
    }
  }

  function unlockOrbitControls() {
    if (orbitControls) {
      orbitControls.enableRotate = true;
      orbitControls.enablePan = true;
      orbitControls.enableZoom = true;
      orbitControls.enabled = true;
    }
  }

  const handleResize = () => {
    if (isActive) lockTopDownCamera();
  };
  window.addEventListener('resize', handleResize, { passive: true });

  return {
    group: root,
    cameraMode: 'top',
    defaultCameraPosition: defaultCamPos,
    defaultTarget,
    background: 'radial-gradient(circle at 50% 50%, #38bdf8 0%, #0284c7 55%, #1e3a8a 100%)',
description:
  'Soccer/football is the most popular game genre in the world—reimagined here as a simpler, top-down retro stadium foosball pitch with single-line touch & cursor speed control, 1P/2P split play, and 3D arcade scoring.',
    onSelect(active) {
      isActive = active;
      gameControls.setVisible?.(active);
      if (active) {
        lastTime = null;
        lockTopDownCamera();
      } else {
        unlockOrbitControls();
      }
    },

    resetCamera() {
      lockTopDownCamera();
    },

    update(t) {
      if (!isActive) return;

      if (orbitControls && orbitControls.enabled) {
        lockTopDownCamera();
      }

      if (lastTime === null) {
        lastTime = t;
        return;
      }
      const dt = Math.min(Math.max(t - lastTime, 0.001), 0.05);
      lastTime = t;

      physics.update(dt, gameControls.getMode());
    },

    dispose() {
      window.removeEventListener('resize', handleResize);
      unlockOrbitControls();
      gameControls.dispose();
      field.dispose();
      scoreboard.dispose();
    },
  };
}
