// js/aesthetics/lab/outfit/camera.js
import * as THREE from 'three';

export const DESKTOP_CAM = new THREE.Vector3(0, 0.05, 3.85);
export const AVATAR_CAM = new THREE.Vector3(0, 0.05, 3.15);
export const DEFAULT_TARGET = new THREE.Vector3(0, 0.05, 0);

export function setupOutfitCamera({ camera, orbitControls, domElement, box }) {
  if (camera) {
    camera.position.copy(DESKTOP_CAM);
    if (camera.isPerspectiveCamera) {
      camera.fov = 42;
      camera.updateProjectionMatrix();
    }
  }

  const targetElement = domElement || box?.querySelector('canvas') || box;
  if (targetElement && camera) {
    let initialTouchDist = null;
    let baseFov = camera.fov || 45;

    targetElement.addEventListener('wheel', (e) => {
      e.preventDefault();
      if (camera.isPerspectiveCamera) {
        camera.fov = THREE.MathUtils.clamp(camera.fov + e.deltaY * 0.05, 25, 65);
        camera.updateProjectionMatrix();
      } else {
        camera.zoom = THREE.MathUtils.clamp(camera.zoom - e.deltaY * 0.002, 0.5, 2.5);
        camera.updateProjectionMatrix();
      }
    }, { passive: false });

    targetElement.addEventListener('touchstart', (e) => {
      if (e.touches.length === 2) {
        initialTouchDist = Math.hypot(
          e.touches[0].pageX - e.touches[1].pageX,
          e.touches[0].pageY - e.touches[1].pageY
        );
        baseFov = camera.fov;
      }
    }, { passive: true });

    targetElement.addEventListener('touchmove', (e) => {
      if (e.touches.length === 2 && initialTouchDist) {
        e.preventDefault();
        const dist = Math.hypot(
          e.touches[0].pageX - e.touches[1].pageX,
          e.touches[0].pageY - e.touches[1].pageY
        );
        const factor = initialTouchDist / dist;
        if (camera.isPerspectiveCamera) {
          camera.fov = THREE.MathUtils.clamp(baseFov * factor, 25, 65);
          camera.updateProjectionMatrix();
        }
      }
    }, { passive: false });

    targetElement.addEventListener('touchend', () => {
      initialTouchDist = null;
    }, { passive: true });
  }

  return function applyModeCamera(mode) {
    if (!camera) return;
    const pos = mode === 'avatar' ? AVATAR_CAM : DESKTOP_CAM;
    camera.position.copy(pos);
    if (camera.isPerspectiveCamera) {
      camera.fov = 42;
      camera.updateProjectionMatrix();
    }
    if (orbitControls) {
      orbitControls.target.copy(DEFAULT_TARGET);
      orbitControls.update();
    }
  };
}
