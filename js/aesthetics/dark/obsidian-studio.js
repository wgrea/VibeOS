import * as THREE from 'three';

function createHonedStoneTexture(baseHex = '#1b1c21', speckHex = '#2e3038') {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  let seed = 8472;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let i = 0; i < 1800; i++) {
    ctx.fillStyle = rand() > 0.45 ? speckHex : '#111216';
    ctx.globalAlpha = 0.12 + rand() * 0.16;
    ctx.fillRect(rand() * 256, rand() * 256, 2, 2);
  }
  ctx.globalAlpha = 1;

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(6, 6);
  return tex;
}

function createWovenMatTexture(baseHex = '#2a2826', threadHex = '#3d3935') {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = threadHex;
  ctx.lineWidth = 1.5;
  for (let y = 0; y < 128; y += 4) {
    ctx.globalAlpha = 0.35;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(128, y);
    ctx.stroke();
  }
  for (let x = 0; x < 128; x += 6) {
    ctx.globalAlpha = 0.2;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 128);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(5, 5);
  return tex;
}

function createDarkWoodTexture(baseHex = '#3b2b20', grainHex = '#241912') {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = grainHex;
  ctx.lineWidth = 1.5;
  for (let y = 4; y < 256; y += 8) {
    ctx.globalAlpha = 0.32;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(85, y + 3, 170, y - 3, 256, y);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

export function createObsidianStudio() {
  const group = new THREE.Group();
  const floorY = -0.82;

  const honedStoneTex = createHonedStoneTexture('#1c1d22', '#31333c');
  const wovenTex = createWovenMatTexture('#2a2826', '#443f3a');
  const darkWoodTex = createDarkWoodTexture('#3b2b20', '#231811');

  // Realistic dark studio palette: deep charcoal, honed stone, dark wood, leather & warm light
  const wallMat = new THREE.MeshStandardMaterial({
    color: 0x232429,
    roughness: 0.72,
    metalness: 0.08,
    side: THREE.DoubleSide,
  });

  const floorMat = new THREE.MeshStandardMaterial({
    map: honedStoneTex,
    color: 0x1e1f24,
    roughness: 0.34,
    metalness: 0.28,
    side: THREE.DoubleSide,
  });

  const wovenThrowMat = new THREE.MeshStandardMaterial({
    map: wovenTex,
    color: 0x3b3630,
    roughness: 0.88,
    metalness: 0.02,
  });

  const darkLeatherMat = new THREE.MeshPhysicalMaterial({
    color: 0x1a191d,
    roughness: 0.38,
    metalness: 0.08,
    clearcoat: 0.35,
    clearcoatRoughness: 0.32,
  });

  const darkWoodMat = new THREE.MeshStandardMaterial({
    map: darkWoodTex,
    roughness: 0.58,
    metalness: 0.06,
  });

  const matteCharcoalMat = new THREE.MeshStandardMaterial({
    color: 0x17181c,
    roughness: 0.58,
    metalness: 0.18,
  });

  const glassPaneMat = new THREE.MeshPhysicalMaterial({
    color: 0x2c323b,
    roughness: 0.16,
    metalness: 0.1,
    transparent: true,
    opacity: 0.55,
  });

  const warmShadeMat = new THREE.MeshStandardMaterial({
    color: 0xfde68a,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.75,
    roughness: 0.5,
    side: THREE.DoubleSide,
  });

  const lightBarGlowMat = new THREE.MeshStandardMaterial({
    color: 0xffedd5,
    emissive: 0xf59e0b,
    emissiveIntensity: 1.35,
    roughness: 0.2,
  });

  const hardwareMat = new THREE.MeshStandardMaterial({
    color: 0x52525b,
    roughness: 0.35,
    metalness: 0.7,
  });

  // =========================================================================
  // 0. FLOOR & WALLS
  // =========================================================================
  const wallH = 2.05;
  const closetOpeningH = 1.34;
  const headerH = wallH - closetOpeningH;

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 3.2), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, floorY, 0);
  group.add(floor);

  const backWallLeft = new THREE.Mesh(new THREE.BoxGeometry(0.37, wallH, 0.06), wallMat);
  backWallLeft.position.set(-1.365, floorY + wallH * 0.5, -1.55);

  const backWallMid = new THREE.Mesh(new THREE.BoxGeometry(0.24, wallH, 0.06), wallMat);
  backWallMid.position.set(-0.34, floorY + wallH * 0.5, -1.55);

  const backWallRight = new THREE.Mesh(new THREE.BoxGeometry(1.05, wallH, 0.06), wallMat);
  backWallRight.position.set(1.025, floorY + wallH * 0.5, -1.55);

  const backHeaderLeft = new THREE.Mesh(new THREE.BoxGeometry(0.72, headerH, 0.06), wallMat);
  backHeaderLeft.position.set(-0.82, floorY + closetOpeningH + headerH * 0.5, -1.55);

  const backHeaderRight = new THREE.Mesh(new THREE.BoxGeometry(0.72, headerH, 0.06), wallMat);
  backHeaderRight.position.set(0.14, floorY + closetOpeningH + headerH * 0.5, -1.55);

  const frontWall = new THREE.Mesh(new THREE.BoxGeometry(3.2, wallH, 0.06), wallMat);
  frontWall.position.set(0, floorY + wallH * 0.5, 1.55);
  group.add(frontWall);

  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.06, wallH, 3.2), wallMat);
  leftWall.position.set(-1.55, floorY + wallH * 0.5, 0);

  const rightWallBackSeg = new THREE.Mesh(new THREE.BoxGeometry(0.06, wallH, 0.18), wallMat);
  rightWallBackSeg.position.set(1.55, floorY + wallH * 0.5, -1.51);

  const rightWallDoorHeader = new THREE.Mesh(new THREE.BoxGeometry(0.06, headerH, 0.6), wallMat);
  rightWallDoorHeader.position.set(1.55, floorY + closetOpeningH + headerH * 0.5, -1.12);

  const rightWallFrontSeg = new THREE.Mesh(new THREE.BoxGeometry(0.06, wallH, 2.42), wallMat);
  rightWallFrontSeg.position.set(1.55, floorY + wallH * 0.5, 0.39);

  group.add(
    backWallLeft,
    backWallMid,
    backWallRight,
    backHeaderLeft,
    backHeaderRight,
    leftWall,
    rightWallBackSeg,
    rightWallDoorHeader,
    rightWallFrontSeg
  );

  // =========================================================================
  // 1. BED WITH DARK WOOD FRAME, LEATHER MATTRESS & WOVEN THROW
  // =========================================================================
  const bedGroup = new THREE.Group();
  bedGroup.position.set(0.18, floorY, 0.84);
  bedGroup.rotation.y = Math.PI;

  const frameBase = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.16, 1.24), darkWoodMat);
  frameBase.position.y = 0.12;

  const headboard = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.58, 0.07), darkWoodMat);
  headboard.position.set(0, 0.33, -0.59);

  const footboard = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.24, 0.07), darkWoodMat);
  footboard.position.set(0, 0.16, 0.59);

  const mattress = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.13, 1.1), darkLeatherMat);
  mattress.position.set(0, 0.265, 0.01);

  const studioThrow = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.028, 0.28), wovenThrowMat);
  studioThrow.position.set(0, 0.34, 0.4);

  bedGroup.add(frameBase, headboard, footboard, mattress, studioThrow);

  const pillowGeo = new THREE.BoxGeometry(0.42, 0.1, 0.24);
  for (const [px, pz, rotY] of [
    [-0.23, -0.38, 0.05],
    [0.23, -0.38, -0.05],
  ]) {
    const pillow = new THREE.Mesh(pillowGeo, wovenThrowMat);
    pillow.position.set(px, 0.365, pz);
    pillow.rotation.set(0.14, rotY, 0);
    bedGroup.add(pillow);
  }

  group.add(bedGroup);

  // =========================================================================
  // 2. TALL DRAWER CABINET ADJACENT TO LEFT WALL
  // =========================================================================
  const drawerGroup = new THREE.Group();
  drawerGroup.position.set(-1.33, floorY, 0.98);
  drawerGroup.rotation.y = Math.PI / 2;

  const drawerW = 0.62;
  const drawerH = 0.94;
  const drawerD = 0.38;

  const drawerBody = new THREE.Mesh(new THREE.BoxGeometry(drawerW, drawerH, drawerD), darkWoodMat);
  drawerBody.position.y = drawerH * 0.5;

  const drawerTop = new THREE.Mesh(
    new THREE.BoxGeometry(drawerW + 0.03, 0.03, drawerD + 0.03),
    darkWoodMat
  );
  drawerTop.position.y = drawerH + 0.015;
  drawerGroup.add(drawerBody, drawerTop);

  const drawerCount = 5;
  const dH = (drawerH - 0.08) / drawerCount;
  const pullGeo = new THREE.BoxGeometry(0.09, 0.012, 0.02);
  for (let i = 0; i < drawerCount; i++) {
    const dy = 0.04 + dH * (i + 0.5);
    const face = new THREE.Mesh(
      new THREE.BoxGeometry(drawerW - 0.06, dH - 0.02, 0.02),
      darkWoodMat
    );
    face.position.set(0, dy, drawerD * 0.5 + 0.005);

    const pull = new THREE.Mesh(pullGeo, hardwareMat);
    pull.position.set(0, dy, drawerD * 0.5 + 0.022);

    drawerGroup.add(face, pull);
  }

  group.add(drawerGroup);

  // =========================================================================
  // 3. STUDIO LOUNGE CHAIRS & LOW OTTOMAN
  // =========================================================================
  function buildStudioChair() {
    const cGroup = new THREE.Group();

    const base = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.22, 0.46), matteCharcoalMat);
    base.position.y = 0.11;

    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.09, 0.38), darkLeatherMat);
    seat.position.set(0, 0.265, 0.01);

    const armGeo = new THREE.BoxGeometry(0.075, 0.18, 0.46);
    const armL = new THREE.Mesh(armGeo, matteCharcoalMat);
    armL.position.set(-0.215, 0.26, 0);
    const armR = new THREE.Mesh(armGeo, matteCharcoalMat);
    armR.position.set(0.215, 0.26, 0);

    const back = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.36, 0.09), darkLeatherMat);
    back.position.set(0, 0.4, -0.18);
    back.rotation.x = -0.08;

    cGroup.add(base, seat, armL, armR, back);
    return cGroup;
  }

  const parallelChair = buildStudioChair();
  parallelChair.position.set(-0.78, floorY, 1.24);
  parallelChair.rotation.y = Math.PI;
  group.add(parallelChair);

  const cornerChair = buildStudioChair();
  cornerChair.position.set(-1.14, floorY, -1.06);
  cornerChair.rotation.y = Math.PI * 0.35;
  group.add(cornerChair);

  const ottoman = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.24, 0.38), wovenThrowMat);
  ottoman.position.set(-0.84, floorY + 0.12, -0.82);
  ottoman.rotation.y = Math.PI * 0.35;
  group.add(ottoman);

  // =========================================================================
  // 4. FRAMED WINDOW, CABINETRY & MIRROR
  // =========================================================================
  const windowGroup = new THREE.Group();
  windowGroup.position.set(-1.51, floorY + 1.18, -0.25);
  windowGroup.rotation.y = Math.PI / 2;

  const winW = 1.62;
  const winH = 0.88;

  const winGlass = new THREE.Mesh(new THREE.PlaneGeometry(winW - 0.06, winH - 0.06), glassPaneMat);
  winGlass.position.z = 0.01;

  const wTop = new THREE.Mesh(new THREE.BoxGeometry(winW + 0.08, 0.055, 0.07), matteCharcoalMat);
  wTop.position.y = winH * 0.5;
  const wBottom = wTop.clone();
  wBottom.position.y = -winH * 0.5;
  const wLeft = new THREE.Mesh(new THREE.BoxGeometry(0.055, winH + 0.06, 0.07), matteCharcoalMat);
  wLeft.position.x = -winW * 0.5;
  const wRight = wLeft.clone();
  wRight.position.x = winW * 0.5;
  const wMullion = new THREE.Mesh(new THREE.BoxGeometry(0.025, winH - 0.06, 0.04), matteCharcoalMat);
  wMullion.position.z = 0.02;

  windowGroup.add(winGlass, wTop, wBottom, wLeft, wRight, wMullion);
  group.add(windowGroup);

  function createStudioCabinet(centerX) {
    const cGroup = new THREE.Group();
    cGroup.position.set(centerX, floorY, -1.54);

    const openW = 0.72;
    const leafW = openW * 0.5 - 0.01;
    const leafH = closetOpeningH - 0.02;

    const leftLeaf = new THREE.Mesh(new THREE.BoxGeometry(leafW, leafH, 0.028), darkWoodMat);
    leftLeaf.position.set(-openW * 0.25, leafH * 0.5, 0.01);

    const rightLeaf = new THREE.Mesh(new THREE.BoxGeometry(leafW, leafH, 0.028), darkWoodMat);
    rightLeaf.position.set(openW * 0.25, leafH * 0.5, 0.01);

    cGroup.add(leftLeaf, rightLeaf);
    return cGroup;
  }

  group.add(createStudioCabinet(-0.82));
  group.add(createStudioCabinet(0.14));

  const mirrorGlass = new THREE.Mesh(
    new THREE.PlaneGeometry(0.34, 0.84),
    new THREE.MeshStandardMaterial({
      color: 0x94a3b8,
      metalness: 0.88,
      roughness: 0.14,
    })
  );
  mirrorGlass.position.set(0.96, floorY + 0.69, -1.505);
  group.add(mirrorGlass);

  // =========================================================================
  // 5. RIGHT WALL: DOORWAY, CONSOLE LIGHT BAR & WARM STUDIO LAMP
  // =========================================================================
  const doorJambL = new THREE.Mesh(
    new THREE.BoxGeometry(0.05, closetOpeningH, 0.04),
    matteCharcoalMat
  );
  doorJambL.position.set(1.54, floorY + closetOpeningH * 0.5, -1.42);
  const doorJambR = doorJambL.clone();
  doorJambR.position.z = -0.82;
  const doorJambTop = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.04, 0.64), matteCharcoalMat);
  doorJambTop.position.set(1.54, floorY + closetOpeningH, -1.12);
  group.add(doorJambL, doorJambR, doorJambTop);

  const rightConsoleGroup = new THREE.Group();
  rightConsoleGroup.position.set(1.32, floorY, 0.38);
  rightConsoleGroup.rotation.y = -Math.PI / 2;

  const consoleDesk = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.64, 0.36), darkWoodMat);
  consoleDesk.position.set(0, 0.32, 0);

  const displayFrame = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.38, 0.035), matteCharcoalMat);
  displayFrame.position.set(-0.12, 0.85, -0.02);

  // Minimalist glowing studio light bar on the console
  const consoleBarBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.048, 0.055, 0.02, 20),
    matteCharcoalMat
  );
  consoleBarBase.position.set(0.36, 0.65, 0);

  const consoleBarStem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.01, 0.012, 0.08, 12),
    hardwareMat
  );
  consoleBarStem.position.set(0.36, 0.7, 0);

  const consoleBarGlow = new THREE.Mesh(
    new THREE.CylinderGeometry(0.016, 0.016, 0.24, 16),
    lightBarGlowMat
  );
  consoleBarGlow.position.set(0.36, 0.86, 0);

  rightConsoleGroup.add(consoleDesk, displayFrame, consoleBarBase, consoleBarStem, consoleBarGlow);
  group.add(rightConsoleGroup);

  const tallLampGroup = new THREE.Group();
  tallLampGroup.position.set(1.24, floorY, 1.24);

  const tallLampBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.12, 0.15, 0.04, 20),
    matteCharcoalMat
  );
  tallLampBase.position.y = 0.02;

  const tallLampPole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.016, 0.02, 1.42, 14),
    hardwareMat
  );
  tallLampPole.position.y = 0.73;

  const tallLampShade = new THREE.Mesh(
    new THREE.CylinderGeometry(0.15, 0.22, 0.28, 24, 1, true),
    warmShadeMat
  );
  tallLampShade.position.y = 1.48;

  tallLampGroup.add(tallLampBase, tallLampPole, tallLampShade);
  group.add(tallLampGroup);

  // =========================================================================
  // 6. NATURAL WARM & SOFT STUDIO LIGHTING
  // =========================================================================
  const hemiLight = new THREE.HemisphereLight(0xe5e7eb, 0x27272a, 1.15);
  group.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xfef3c7, 1.15);
  keyLight.position.set(0.4, 1.6, 0.6);
  group.add(keyLight);

  const warmLampLight = new THREE.PointLight(0xfbbf24, 1.5, 5.0);
  warmLampLight.position.set(1.05, 0.55, 0.95);

  const softFillLight = new THREE.PointLight(0xd1d5db, 1.1, 5.0);
  softFillLight.position.set(-0.45, 0.45, -0.35);

  const ambientLight = new THREE.AmbientLight(0xd4d4d8, 0.8);
  group.add(warmLampLight, softFillLight, ambientLight);

  // =========================================================================
  // 7. SELF-CONTAINED FIRST-PERSON CONTROLS
  // =========================================================================
  const defaultEyeY = floorY + 1.08;
  const player = { x: 0.05, y: defaultEyeY, z: 0.2, yaw: 0, pitch: 0.02 };
  let isDragging = false;
  let lastX = 0;
  let lastY = 0;
  let boundCanvas = null;

  function onPointerDown(e) {
    isDragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
  }

  function onPointerMove(e) {
    if (!isDragging) return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;
    player.yaw -= dx * 0.004;
    player.pitch = Math.max(-1.5, Math.min(1.5, player.pitch - dy * 0.004));
  }

  function onPointerUp() {
    isDragging = false;
  }

  function bindLookControls(canvas) {
    if (!canvas || boundCanvas === canvas) return;
    boundCanvas = canvas;
    canvas.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
  }

  function unbindLookControls() {
    if (boundCanvas) {
      boundCanvas.removeEventListener('pointerdown', onPointerDown);
      boundCanvas = null;
    }
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('pointerup', onPointerUp);
  }

  return {
    group,
    isFirstPerson: true,
    description:
      'Honed dark stone, dark wood and leather surfaces, woven textures, a glowing console light bar, and warm studio lighting in first-person.',
    background:
      'radial-gradient(circle at 50% 35%, #3f3f46 0%, #18181b 65%, #09090b 100%)',
    resetCamera(camera) {
      player.x = 0.05;
      player.y = defaultEyeY;
      player.z = 0.2;
      player.yaw = 0;
      player.pitch = 0.02;
      camera.rotation.order = 'YXZ';
      camera.position.set(player.x, player.y, player.z);
      camera.rotation.set(player.pitch, player.yaw, 0);
    },
    attachMobileControls(canvas) {
      bindLookControls(canvas);
    },
    detachControls() {
      unbindLookControls();
    },
    updateFirstPerson(keys, camera) {
      const moveSpeed = 0.03;
      const lookSpeed = 0.032;

      if (keys?.ArrowLeft) player.yaw += lookSpeed;
      if (keys?.ArrowRight) player.yaw -= lookSpeed;
      if (keys?.ArrowUp) player.pitch = Math.min(1.5, player.pitch + lookSpeed * 0.8);
      if (keys?.ArrowDown) player.pitch = Math.max(-1.5, player.pitch - lookSpeed * 0.8);

      const forwardX = -Math.sin(player.yaw);
      const forwardZ = -Math.cos(player.yaw);
      const rightX = Math.cos(player.yaw);
      const rightZ = -Math.sin(player.yaw);

      if (keys?.KeyW) {
        player.x += forwardX * moveSpeed;
        player.z += forwardZ * moveSpeed;
      }
      if (keys?.KeyS) {
        player.x -= forwardX * moveSpeed;
        player.z -= forwardZ * moveSpeed;
      }
      if (keys?.KeyA) {
        player.x -= rightX * moveSpeed;
        player.z -= rightZ * moveSpeed;
      }
      if (keys?.KeyD) {
        player.x += rightX * moveSpeed;
        player.z += rightZ * moveSpeed;
      }

      player.x = Math.max(-1.25, Math.min(1.25, player.x));
      player.z = Math.max(-1.25, Math.min(1.25, player.z));

      camera.rotation.order = 'YXZ';
      camera.position.set(player.x, player.y, player.z);
      camera.rotation.y = player.yaw;
      camera.rotation.x = player.pitch;
    },
    update(t = 0, bounce = 0, spring = 0) {
      lightBarGlowMat.emissiveIntensity = 1.25 + Math.sin(t * 2.0) * 0.2;
      tallLampShade.rotation.y = t * 0.25;
      group.scale.setScalar(1 + spring * 0.04);
    },
    dispose() {
      unbindLookControls();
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