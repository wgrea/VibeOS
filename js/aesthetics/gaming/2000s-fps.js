// js/aesthetics/gaming/2000s-fps.js
import * as THREE from 'three';

function makeLowRisePanelTex() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext('2d');

  // Weathered prefabricated concrete / muted plaster
  ctx.fillStyle = '#475569';
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 3;
  for (let y = 0; y < 256; y += 64) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(256, y);
    ctx.stroke();
  }
  for (let x = 0; x < 256; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 256);
    ctx.stroke();
  }

  // Smaller apartment windows (mostly cold dark glass, occasional warm amber glow)
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 4; col++) {
      const wx = col * 64 + 18;
      const wy = row * 64 + 16;
      const lit = (row * 5 + col * 11) % 5 === 0;
      ctx.fillStyle = lit ? '#f59e0b' : '#1e293b';
      ctx.fillRect(wx, wy, 28, 30);
      ctx.strokeStyle = '#64748b';
      ctx.lineWidth = 2;
      ctx.strokeRect(wx, wy, 28, 30);
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

export function create2000sFps() {
  const group = new THREE.Group();

  // 1. Materials (Northern Russian Core / 2000s Snow-Ops Palette)
  const snowMat = new THREE.MeshStandardMaterial({ color: 0xdbeafe, roughness: 0.92 });
  const concreteMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.88 });
  const roofSnowMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.95 });
  const rustMat = new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.85, metalness: 0.35 });
  const birchMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.85 });
  const darkWoodMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.9 });
  const gunMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, metalness: 0.85, roughness: 0.3 });
  const polyMat = new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.55 });
  const hudMat = new THREE.MeshBasicMaterial({ color: 0x84cc16 });
  const tracerMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
  const flashMat = new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0 });

  const lowRiseTex = makeLowRisePanelTex();
  const lowRiseMat = new THREE.MeshStandardMaterial({ map: lowRiseTex, roughness: 0.88 });

  // 2. Open Snow-Packed Field (No Perimeter Walls)
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(46, 46), snowMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -1.2;
  group.add(floor);

  const grid = new THREE.GridHelper(28, 28, 0x94a3b8, 0xcbd5e1);
  grid.position.y = -1.19;
  group.add(grid);

  // 3. Smaller Northern Russian Core Buildings (Low-Rise Walk-Ups, Garages & Sheds)
  const buildingConfigs = [
    // 2-3 story low-rise khrushchyovka walk-ups
    { x: -8.5, z: -13.5, w: 6.4, h: 4.4, d: 3.8, ry: 0.1, mat: lowRiseMat },
    { x: 0.5, z: -15.5, w: 7.4, h: 5.0, d: 4.0, ry: -0.04, mat: lowRiseMat },
    { x: 9.2, z: -13.0, w: 5.8, h: 4.0, d: 3.6, ry: -0.14, mat: lowRiseMat },
    // Small concrete garages & utility outbuildings along the sides
    { x: -12.5, z: -4.5, w: 3.4, h: 2.3, d: 4.4, ry: 0.06, mat: concreteMat },
    { x: -12.8, z: 1.5, w: 3.2, h: 2.1, d: 3.8, ry: 0.02, mat: concreteMat },
    { x: 12.2, z: -3.5, w: 3.6, h: 2.4, d: 4.2, ry: -0.08, mat: concreteMat },
    { x: 11.8, z: 3.2, w: 2.8, h: 2.0, d: 3.0, ry: -0.05, mat: concreteMat },
  ];

  buildingConfigs.forEach((b) => {
    const bGroup = new THREE.Group();

    const body = new THREE.Mesh(new THREE.BoxGeometry(b.w, b.h, b.d), b.mat);
    body.position.y = b.h / 2;

    // Snow cap resting on the flat roof
    const snowCap = new THREE.Mesh(new THREE.BoxGeometry(b.w + 0.14, 0.18, b.d + 0.14), roofSnowMat);
    snowCap.position.y = b.h + 0.08;

    // Rusted steel service door on the smaller concrete garages
    if (b.mat === concreteMat) {
      const door = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.55, 1.15), rustMat);
      door.position.set(b.x < 0 ? b.w / 2 + 0.02 : -b.w / 2 - 0.02, 0.78, 0);
      bGroup.add(door);
    }

    bGroup.add(body, snowCap);
    bGroup.position.set(b.x, -1.2, b.z);
    bGroup.rotation.y = b.ry;
    group.add(bGroup);
  });

  // Rusted above-ground heating pipe running along the snowy edge
  const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 24, 12), rustMat);
  pipe.rotation.z = Math.PI / 2;
  pipe.position.set(0, -0.82, -10.5);
  group.add(pipe);

  // Bare winter birch trees scattered across the open snow
  const birchSpots = [
    [-6.2, -8.5],
    [6.4, -8.8],
    [-8.4, 5.5],
    [8.0, 5.2],
    [-3.8, -11.2],
  ];
  birchSpots.forEach(([bx, bz]) => {
    const tree = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.1, 3.4, 8), birchMat);
    trunk.position.y = 0.5;
    const branchL = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.04, 1.1, 6), darkWoodMat);
    branchL.position.set(-0.26, 1.3, 0);
    branchL.rotation.z = 0.55;
    const branchR = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.04, 1.0, 6), darkWoodMat);
    branchR.position.set(0.24, 1.6, 0.1);
    branchR.rotation.z = -0.5;
    tree.add(trunk, branchL, branchR);
    tree.position.set(bx, 0, bz);
    group.add(tree);
  });

  // Warm sodium-vapor streetlamp casting an amber pool on the snow
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 4.2, 8), darkWoodMat);
  pole.position.set(-4.6, 0.9, -4.6);
  const sodiumLight = new THREE.PointLight(0xf59e0b, 3.2, 14, 1.4);
  sodiumLight.position.set(-4.2, 2.9, -4.2);
  group.add(pole, sodiumLight);

  // 4. Heavy Drifting Snow Particles
  const snowCount = 240;
  const snowPos = new Float32Array(snowCount * 3);
  for (let i = 0; i < snowCount * 3; i += 3) {
    snowPos[i] = (Math.random() - 0.5) * 28;
    snowPos[i + 1] = Math.random() * 9 - 1;
    snowPos[i + 2] = (Math.random() - 0.5) * 28;
  }
  const snowGeo = new THREE.BufferGeometry();
  snowGeo.setAttribute('position', new THREE.BufferAttribute(snowPos, 3));
  const snow = new THREE.Points(snowGeo, new THREE.PointsMaterial({ color: 0xffffff, size: 0.11 }));
  group.add(snow);

  // 5. Overcast Sub-Arctic Winter Lighting
  const sun = new THREE.DirectionalLight(0xdbeafe, 1.25);
  sun.position.set(4, 10, 5);
  group.add(sun, new THREE.AmbientLight(0x94a3b8, 1.15));

  // 6. First-Person Viewmodel Rifle & Crosshair
  const viewRig = new THREE.Group();
  const gun = new THREE.Group();

  const body = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.12, 0.44), gunMat);
  const guard = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.095, 0.28), polyMat);
  guard.position.set(0, 0.005, -0.32);

  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.24, 8), gunMat);
  barrel.rotation.x = Math.PI / 2;
  barrel.position.set(0, 0.015, -0.54);

  const mag = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.18, 0.09), polyMat);
  mag.position.set(0, -0.12, -0.1);
  mag.rotation.x = 0.22;

  const flash = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.24), flashMat);
  flash.position.set(0, 0.015, -0.68);

  gun.add(body, guard, barrel, mag, flash);
  gun.position.set(0.28, -0.24, -0.52);

  const chH = new THREE.Mesh(new THREE.PlaneGeometry(0.036, 0.0022), hudMat);
  const chV = new THREE.Mesh(new THREE.PlaneGeometry(0.0022, 0.036), hudMat);
  const ch = new THREE.Group();
  ch.add(chH, chV);
  ch.position.set(0, 0, -0.55);

  viewRig.add(gun, ch);
  group.add(viewRig);

  // 7. Player State, Shooting & First-Person Controls (WASD = Move, Arrows + Touch/Drag = Look, Click/Tap = Fire)
  const player = { x: 0, y: 0.15, z: 6.5, yaw: 0, pitch: 0, recoil: 0, cooldown: 0 };
  const tracers = [];
  const forwardVec = new THREE.Vector3();
  const rightVec = new THREE.Vector3();

  let boundEl = null;
  let isDragging = false;
  let movedDuringPress = false;
  let startX = 0;
  let startY = 0;
  let prevX = 0;
  let prevY = 0;
  let lastTime = performance.now();

  function shoot() {
    if (!group.visible || player.cooldown > 0) return;
    player.cooldown = 8;
    player.recoil = 1;
    flashMat.opacity = 0.95;

    const dir = new THREE.Vector3(0, 0, -1).applyEuler(
      new THREE.Euler(player.pitch, player.yaw, 0, 'YXZ')
    );
    const bolt = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 0.65), tracerMat);
    bolt.position.set(player.x, player.y - 0.12, player.z).addScaledVector(dir, 1.0);
    bolt.rotation.set(player.pitch, player.yaw, 0, 'YXZ');
    group.add(bolt);
    tracers.push({ mesh: bolt, dir, life: 35 });
  }

  const onPointerDown = (e) => {
    if (!group.visible) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    isDragging = true;
    movedDuringPress = false;
    startX = prevX = e.clientX;
    startY = prevY = e.clientY;
  };

  const onPointerMove = (e) => {
    const isLocked = document.pointerLockElement === boundEl;
    if (!isDragging && !isLocked) return;

    const dx = isLocked ? e.movementX : e.clientX - prevX;
    const dy = isLocked ? e.movementY : e.clientY - prevY;
    prevX = e.clientX;
    prevY = e.clientY;

    if (Math.hypot(e.clientX - startX, e.clientY - startY) > 6) {
      movedDuringPress = true;
    }

    player.yaw -= dx * 0.0042;
    player.pitch = THREE.MathUtils.clamp(player.pitch - dy * 0.0042, -1.54, 1.54);
  };

  const onPointerUp = (e) => {
    if (!isDragging) return;
    isDragging = false;
    if (!movedDuringPress && (e.pointerType !== 'mouse' || e.button === 0)) {
      shoot();
    }
  };

  function detachControls() {
    if (boundEl) {
      boundEl.removeEventListener('pointerdown', onPointerDown);
      boundEl = null;
    }
    window.removeEventListener('pointermove', onPointerMove);
window.removeEventListener('pointerup', onPointerUp);
window.removeEventListener('pointercancel', onPointerUp);
isDragging = false;
}
return {
group,
isFirstPerson: true,
description:
'A 2000s snow-ops shooter set in a quiet Northern Russian core neighborhood — open snowfields framed by low-rise Soviet walk-ups, snow-capped concrete garages, winter birch trees, and amber sodium streetlights. Move with WASD, look with arrow keys or touch-drag, and click or tap to fire.',
background: 'linear-gradient(180deg, #94a3b8 0%, #64748b 50%, #1e293b 100%)',
resetCamera(camera) {
Object.assign(player, { x: 0, y: 0.15, z: 6.5, yaw: 0, pitch: 0, recoil: 0 });
camera.rotation.order = 'YXZ';
camera.position.set(0, 0.15, 6.5);
camera.rotation.set(0, 0, 0);
},
attachMobileControls(canvas) {
detachControls();
boundEl = canvas || window;
if (boundEl && boundEl.style) {
boundEl.style.touchAction = 'none';
}
boundEl.addEventListener('pointerdown', onPointerDown);
window.addEventListener('pointermove', onPointerMove);
window.addEventListener('pointerup', onPointerUp);
window.addEventListener('pointercancel', onPointerUp);
},
detachControls,
updateFirstPerson(keys, camera) {
const now = performance.now();
const dt = Math.min((now - lastTime) / 1000, 0.1);
lastTime = now;
// Arrow keys = Look around (matches touch/drag)
const lookYaw = (keys['ArrowLeft'] ? 1 : 0) - (keys['ArrowRight'] ? 1 : 0);
const lookPitch = (keys['ArrowUp'] ? 1 : 0) - (keys['ArrowDown'] ? 1 : 0);
const lookSpeed = 1.9 * dt;
player.yaw += lookYaw * lookSpeed;
player.pitch = THREE.MathUtils.clamp(player.pitch + lookPitch * lookSpeed, -1.54, 1.54);
// WASD = Move & strafe around
const moveForward = (keys['KeyW'] ? 1 : 0) - (keys['KeyS'] ? 1 : 0);
const moveRight = (keys['KeyD'] ? 1 : 0) - (keys['KeyA'] ? 1 : 0);
if (moveForward !== 0 || moveRight !== 0) {
forwardVec.set(-Math.sin(player.yaw), 0, -Math.cos(player.yaw)).normalize();
rightVec.set(Math.cos(player.yaw), 0, -Math.sin(player.yaw)).normalize();
const moveSpeed = 3.8 * dt;
player.x = THREE.MathUtils.clamp(
player.x + (forwardVec.x * moveForward + rightVec.x * moveRight) * moveSpeed,
-9.6,
9.6
);
player.z = THREE.MathUtils.clamp(
player.z + (forwardVec.z * moveForward + rightVec.z * moveRight) * moveSpeed,
-9.6,
9.6
);
}
if (keys['Space'] || keys['KeyF']) shoot();
camera.rotation.order = 'YXZ';
camera.position.set(player.x, player.y, player.z);
camera.rotation.set(player.pitch, player.yaw, 0);
viewRig.position.copy(camera.position);
viewRig.rotation.copy(camera.rotation);
},
update(t = 0) {
if (player.cooldown > 0) player.cooldown -= 1;
player.recoil *= 0.78;
flashMat.opacity *= 0.65;
gun.position.z = -0.52 + player.recoil * 0.08;
gun.rotation.x = player.recoil * 0.14;
sodiumLight.intensity = 3.0 + Math.sin(t * 11) * 0.15 + Math.cos(t * 23) * 0.1;
for (let i = tracers.length - 1; i >= 0; i--) {
tracers[i].mesh.position.addScaledVector(tracers[i].dir, 0.85);
if (--tracers[i].life <= 0) {
group.remove(tracers[i].mesh);
tracers.splice(i, 1);
}
}
const pos = snow.geometry.attributes.position;
for (let i = 0; i < snowCount; i++) {
let y = pos.getY(i) - 0.035;
let x = pos.getX(i) + Math.sin(t * 0.8 + i) * 0.004;
if (y < -1.15) y = 8.5;
pos.setX(i, x);
pos.setY(i, y);
}
pos.needsUpdate = true;
},
dispose() {
detachControls();
lowRiseTex.dispose();
},
};
}