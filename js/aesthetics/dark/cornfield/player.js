// js/aesthetics/dark/cornfield/player.js
import * as THREE from 'three';

const EYE_HEIGHT = 1.65;
const SPAWN = { x: 0, z: 12 };
const BOUND = 30.0;
const MOVE_SPEED = 0.085;
const TURN_SPEED = 0.032;

export function createCornfieldPlayer() {
  const player = {
    x: SPAWN.x,
    y: EYE_HEIGHT,
    z: SPAWN.z,
    yaw: 0,
    pitch: 0,
    isMoving: false,
  };

  // Local key tracking (merged with stage.keys in update)
  const localMove = { forward: false, backward: false, left: false, right: false };
  const localLook = { up: false, down: false, left: false, right: false };

  let isDragging = false;
  let activePointerId = null;
  let lastPointerX = 0;
  let lastPointerY = 0;
  let controlsBound = false;
  let boundCanvas = null;

  // Flashlight attached to camera
  const flashlight = new THREE.SpotLight(0xdbeafe, 4.5, 32, Math.PI / 5.5, 0.65, 1.2);
  flashlight.position.set(0.2, -0.15, 0);
  flashlight.target.position.set(0, -0.2, -5);
  let lightAttached = false;

  function applyLookDelta(dx, dy) {
    player.yaw -= dx * 0.0045;
    player.pitch = THREE.MathUtils.clamp(player.pitch - dy * 0.004, -1.05, 1.05);
  }

  function onPointerDown(e) {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    isDragging = true;
    activePointerId = e.pointerId;
    lastPointerX = e.clientX;
    lastPointerY = e.clientY;

    if (boundCanvas && e.pointerId !== undefined && boundCanvas.setPointerCapture) {
      try {
        boundCanvas.setPointerCapture(e.pointerId);
      } catch (_) {}
    }
  }

  function onPointerMove(e) {
    if (!isDragging) return;
    if (activePointerId !== null && e.pointerId !== activePointerId) return;

    const dx = e.clientX - lastPointerX;
    const dy = e.clientY - lastPointerY;
    lastPointerX = e.clientX;
    lastPointerY = e.clientY;
    applyLookDelta(dx, dy);
  }

  function onPointerUp(e) {
    if (activePointerId !== null && e.pointerId !== undefined && e.pointerId !== activePointerId) {
      return;
    }
    if (boundCanvas && activePointerId !== null && boundCanvas.releasePointerCapture) {
      try {
        boundCanvas.releasePointerCapture(activePointerId);
      } catch (_) {}
    }
    isDragging = false;
    activePointerId = null;
  }

  function onKeyDown(e) {
    if (e.target && ['INPUT', 'TEXTAREA'].includes(e.target.tagName)) return;

    switch (e.code) {
      case 'KeyW':
        localMove.forward = true;
        break;
      case 'KeyS':
        localMove.backward = true;
        break;
      case 'KeyA':
        localMove.left = true;
        break;
      case 'KeyD':
        localMove.right = true;
        break;
      case 'ArrowUp':
        e.preventDefault();
        localLook.up = true;
        break;
      case 'ArrowDown':
        e.preventDefault();
        localLook.down = true;
        break;
      case 'ArrowLeft':
        e.preventDefault();
        localLook.left = true;
        break;
      case 'ArrowRight':
        e.preventDefault();
        localLook.right = true;
        break;
    }
  }

  function onKeyUp(e) {
    switch (e.code) {
      case 'KeyW':
        localMove.forward = false;
        break;
      case 'KeyS':
        localMove.backward = false;
        break;
      case 'KeyA':
        localMove.left = false;
        break;
      case 'KeyD':
        localMove.right = false;
        break;
      case 'ArrowUp':
        localLook.up = false;
        break;
      case 'ArrowDown':
        localLook.down = false;
        break;
      case 'ArrowLeft':
        localLook.left = false;
        break;
      case 'ArrowRight':
        localLook.right = false;
        break;
    }
  }

  function clearInputs() {
    localMove.forward = localMove.backward = localMove.left = localMove.right = false;
    localLook.up = localLook.down = localLook.left = localLook.right = false;
    isDragging = false;
    activePointerId = null;
  }

  function bindLookControls(canvas) {
    const targetCanvas =
      canvas || document.querySelector('#dark-canvas-container canvas');
    if (!targetCanvas || controlsBound) return;

    controlsBound = true;
    boundCanvas = targetCanvas;
    boundCanvas.style.touchAction = 'none';
    boundCanvas.style.cursor = 'grab';

    boundCanvas.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('pointercancel', onPointerUp);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', clearInputs);
  }

  function dispose() {
    if (boundCanvas) {
      boundCanvas.removeEventListener('pointerdown', onPointerDown);
    }
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('pointerup', onPointerUp);
    window.removeEventListener('pointercancel', onPointerUp);
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('keyup', onKeyUp);
    window.removeEventListener('blur', clearInputs);
    controlsBound = false;
    boundCanvas = null;
    clearInputs();
  }

  function reset(camera) {
    player.x = SPAWN.x;
    player.y = EYE_HEIGHT;
    player.z = SPAWN.z;
    player.yaw = 0;
    player.pitch = 0;
    player.isMoving = false;
    clearInputs();

    if (camera) {
      camera.rotation.order = 'YXZ';
      camera.position.set(player.x, player.y, player.z);
      camera.rotation.set(0, 0, 0);
    }
  }

  // Called by experience-viewer's updateFirstPerson(keys, camera)
  function update(camera, stageKeys = {}) {
    if (!camera) return;

    if (!controlsBound) {
      bindLookControls();
    }

    if (!lightAttached) {
      camera.add(flashlight);
      camera.add(flashlight.target);
      lightAttached = true;
    }

    // Merge stage.keys (if present) with local listeners
    const lookLeft = localLook.left || Boolean(stageKeys.ArrowLeft);
    const lookRight = localLook.right || Boolean(stageKeys.ArrowRight);
    const lookUp = localLook.up || Boolean(stageKeys.ArrowUp);
    const lookDown = localLook.down || Boolean(stageKeys.ArrowDown);

    const moveFwd = localMove.forward || Boolean(stageKeys.KeyW || stageKeys.w);
    const moveBack = localMove.backward || Boolean(stageKeys.KeyS || stageKeys.s);
    const moveLeft = localMove.left || Boolean(stageKeys.KeyA || stageKeys.a);
    const moveRight = localMove.right || Boolean(stageKeys.KeyD || stageKeys.d);

    // 1. Arrow keys rotate camera
    if (lookLeft) player.yaw += TURN_SPEED;
    if (lookRight) player.yaw -= TURN_SPEED;
    if (lookUp) {
      player.pitch = THREE.MathUtils.clamp(player.pitch + TURN_SPEED * 0.75, -1.05, 1.05);
    }
    if (lookDown) {
      player.pitch = THREE.MathUtils.clamp(player.pitch - TURN_SPEED * 0.75, -1.05, 1.05);
    }

    // 2. WASD moves player relative to camera yaw
    const sin = Math.sin(player.yaw);
    const cos = Math.cos(player.yaw);

    let forwardInput = 0;
    let strafeInput = 0;
    if (moveFwd) forwardInput += 1;
    if (moveBack) forwardInput -= 1;
    if (moveRight) strafeInput += 1;
    if (moveLeft) strafeInput -= 1;

    player.isMoving = forwardInput !== 0 || strafeInput !== 0;

    if (player.isMoving) {
      const len = Math.hypot(forwardInput, strafeInput);
      const f = forwardInput / len;
      const s = strafeInput / len;

      player.x += (-sin * f + cos * s) * MOVE_SPEED;
      player.z += (-cos * f - sin * s) * MOVE_SPEED;
    }

    player.x = THREE.MathUtils.clamp(player.x, -BOUND, BOUND);
    player.z = THREE.MathUtils.clamp(player.z, -BOUND, BOUND);

    camera.rotation.order = 'YXZ';
    camera.position.set(player.x, player.y, player.z);
    camera.rotation.y = player.yaw;
    camera.rotation.x = player.pitch;
  }

  // Called in update(t) for time-based head-bob & flashlight flicker
  function updateVisuals(t) {
    const targetY = player.isMoving ? EYE_HEIGHT + Math.sin(t * 9.5) * 0.045 : EYE_HEIGHT;
    player.y += (targetY - player.y) * 0.15;

    if (Math.random() > 0.985) {
      flashlight.intensity = 1.8 + Math.random() * 2.8;
    } else {
      flashlight.intensity += (4.5 - flashlight.intensity) * 0.2;
    }
  }

  return { player, bindLookControls, reset, update, updateVisuals, dispose };
}
