// js/aesthetics/webcore/poolcore/player.js
import * as THREE from 'three';

export function createPlayer() {
  const player = {
    x: 0,
    y: 1.65,
    z: 6.35, // Standing right at the pink coping edge outside the pool
    yaw: 0,
    pitch: -0.12, // Slight downward tilt toward the shimmering pool water
    speed: 0.075,
    lookSpeed: 0.028,
  };

  let isLooking = false;
  let lastX = 0;
  let lastY = 0;
  let boundCanvas = null;

  function onPointerDown(e) {
    isLooking = true;
    lastX = e.clientX;
    lastY = e.clientY;
  }

  function onPointerMove(e) {
    if (!isLooking) return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;

    player.yaw -= dx * 0.0045;
    player.pitch = THREE.MathUtils.clamp(player.pitch - dy * 0.004, -1.1, 1.1);
  }

  function onPointerUp() {
    isLooking = false;
  }

  return {
    player,
    reset() {
      player.x = 0;
      player.y = 1.65;
      player.z = 6.35;
      player.yaw = 0;
      player.pitch = -0.12;
    },
    bindLookControls(canvas) {
      if (boundCanvas) return;
      boundCanvas = canvas;
      canvas.addEventListener('pointerdown', onPointerDown);
      window.addEventListener('pointermove', onPointerMove);
      window.addEventListener('pointerup', onPointerUp);
    },
    unbindLookControls() {
      if (!boundCanvas) return;
      boundCanvas.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      boundCanvas = null;
    },
    updateFirstPerson(keys, camera) {
      // WASD for walking & strafing
      let forward = 0;
      let strafe = 0;

      if (keys['KeyW']) forward += 1;
      if (keys['KeyS']) forward -= 1;
      if (keys['KeyA']) strafe -= 1;
      if (keys['KeyD']) strafe += 1;

      // Arrow keys (and Q/E) for looking around
      if (keys['ArrowLeft'] || keys['KeyQ']) player.yaw += player.lookSpeed;
      if (keys['ArrowRight'] || keys['KeyE']) player.yaw -= player.lookSpeed;
      if (keys['ArrowUp']) {
        player.pitch = THREE.MathUtils.clamp(player.pitch + player.lookSpeed * 0.75, -1.1, 1.1);
      }
      if (keys['ArrowDown']) {
        player.pitch = THREE.MathUtils.clamp(player.pitch - player.lookSpeed * 0.75, -1.1, 1.1);
      }

      const sin = Math.sin(player.yaw);
      const cos = Math.cos(player.yaw);

      const nextX = player.x + (-sin * forward + cos * strafe) * player.speed;
      const nextZ = player.z + (-cos * forward - sin * strafe) * player.speed;

      // Keep player inside the natatorium walls
      player.x = THREE.MathUtils.clamp(nextX, -8.8, 8.8);
      player.z = THREE.MathUtils.clamp(nextZ, -9.8, 9.8);

      // Step down into the water when entering the pool basin
      const inPool = Math.abs(player.x) < 4.75 && Math.abs(player.z) < 5.75;
      const targetEyeHeight = inPool ? 0.85 : 1.65;
      player.y += (targetEyeHeight - player.y) * 0.12;

      camera.rotation.order = 'YXZ';
      camera.position.set(player.x, player.y, player.z);
      camera.rotation.set(player.pitch, player.yaw, 0);
    },
  };
}
