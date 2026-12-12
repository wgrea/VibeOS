import * as THREE from 'three';

function createSheetLinesTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Bolder, richer blue horizontal & vertical pinstripe lines
  ctx.strokeStyle = '#1d4ed8';
  ctx.lineWidth = 3.5;
  for (let x = 16; x < canvas.width; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, canvas.height);
    ctx.stroke();
  }

  ctx.strokeStyle = '#1e40af';
  ctx.lineWidth = 2.5;
  ctx.globalAlpha = 0.9;
  for (let y = 24; y < canvas.height; y += 48) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(canvas.width, y);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(3, 3);
  return texture;
}

function createBlueWhiteCoverTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = '#1d4ed8';
  ctx.lineWidth = 3.5;
  for (let x = 16; x < canvas.width; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, canvas.height);
    ctx.stroke();
  }

  ctx.lineWidth = 2.5;
  for (let y = 24; y < canvas.height; y += 48) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(canvas.width, y);
    ctx.stroke();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(3, 3);
  return texture;
}

function createBlueBushesPillowTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  let seed = 4096;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let i = 0; i < 18; i++) {
    const cx = 24 + rand() * (canvas.width - 48);
    const cy = 24 + rand() * (canvas.height - 48);
    const baseR = 10 + rand() * 8;

    ctx.fillStyle = '#1e3a8a';
    for (let b = 0; b < 4; b++) {
      const a = (b / 4) * Math.PI * 2 + rand() * 0.5;
      const ox = Math.cos(a) * baseR * 0.55;
      const oy = Math.sin(a) * baseR * 0.45;
      ctx.beginPath();
      ctx.arc(cx + ox, cy + oy, baseR * (0.55 + rand() * 0.25), 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  return texture;
}

function createWoodGrainTexture(baseHex = '#784f2d', grainHex = '#4a2e18') {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = grainHex;
  ctx.lineWidth = 1.6;
  for (let y = 4; y < canvas.height; y += 8) {
    ctx.globalAlpha = 0.28;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(85, y + 3, 170, y - 3, canvas.width, y);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  return texture;
}

function createCarpetTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  let seed = 1337;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let i = 0; i < 650; i++) {
    const x = rand() * canvas.width;
    const y = rand() * canvas.height;
    ctx.fillStyle = rand() > 0.5 ? '#ffffff' : '#e2e8f0';
    ctx.fillRect(x, y, 2, 2);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(8, 8);
  return texture;
}

export function createBedroomPop() {
  const group = new THREE.Group();
  const floorY = -0.82;

  const sheetLinesTex = createSheetLinesTexture();
  const blueWhiteCoverTex = createBlueWhiteCoverTexture();
  const blueBushesTex = createBlueBushesPillowTexture();
  const darkWoodTex = createWoodGrainTexture('#5c3a21', '#38200f');
  const closetWoodTex = createWoodGrainTexture('#9c6b43', '#6e4728');
  const carpetTex = createCarpetTexture();

  // Bedroom-pop tinted brownish-grey walls + boyish bedroom-pop accents
  const wallMat = new THREE.MeshStandardMaterial({
    color: 0x7c747a,
    roughness: 0.86,
    metalness: 0.0,
    side: THREE.DoubleSide,
  });

  const bedBlanketMat = new THREE.MeshStandardMaterial({
    color: 0x1e40af,
    roughness: 0.65,
    metalness: 0.05,
  });

  const yellowGlowMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: 0xfacc15,
    emissiveIntensity: 1.4,
  });

  const neonMintGlowMat = new THREE.MeshStandardMaterial({
    color: 0x99f6e4,
    emissive: 0x2dd4bf,
    emissiveIntensity: 1.25,
  });

  const fairyBulbMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: 0xf59e0b,
    emissiveIntensity: 1.5,
  });

  const cassetteMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    roughness: 0.45,
    metalness: 0.1,
  });

  const vinylMat = new THREE.MeshStandardMaterial({
    color: 0x1e1b4b,
    roughness: 0.28,
    metalness: 0.25,
  });

  const plantPotMat = new THREE.MeshStandardMaterial({
    color: 0xb45309,
    roughness: 0.7,
  });

  const plantLeafMat = new THREE.MeshStandardMaterial({
    color: 0x4ade80,
    roughness: 0.65,
  });

  const cameraBodyMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    roughness: 0.45,
    metalness: 0.35,
  });

  const carpetMat = new THREE.MeshStandardMaterial({
    map: carpetTex,
    color: 0xf8fafc,
    roughness: 0.95,
    metalness: 0.0,
    side: THREE.DoubleSide,
  });

  const trimMat = new THREE.MeshStandardMaterial({
    color: 0xfff8fc,
    roughness: 0.55,
    metalness: 0.04,
  });

  const darkWoodMat = new THREE.MeshStandardMaterial({
    map: darkWoodTex,
    roughness: 0.62,
    metalness: 0.06,
  });

  const blackWoodMat = new THREE.MeshStandardMaterial({
    color: 0x18181b,
    roughness: 0.5,
    metalness: 0.08,
  });

  const closetWoodMat = new THREE.MeshStandardMaterial({
    map: closetWoodTex,
    roughness: 0.58,
    metalness: 0.06,
  });

  const sheetMat = new THREE.MeshStandardMaterial({
    map: sheetLinesTex,
    roughness: 0.85,
    metalness: 0.0,
  });

  const blueWhiteCoverMat = new THREE.MeshStandardMaterial({
    map: blueWhiteCoverTex,
    roughness: 0.8,
    metalness: 0.0,
  });

  const bushPillowMat = new THREE.MeshStandardMaterial({
    map: blueBushesTex,
    roughness: 0.85,
    metalness: 0.0,
  });

  const blueChairMat = new THREE.MeshStandardMaterial({
    color: 0x2563eb,
    roughness: 0.78,
    metalness: 0.04,
  });

  const blueCushionMat = new THREE.MeshStandardMaterial({
    color: 0x3b82f6,
    roughness: 0.72,
    metalness: 0.04,
  });

  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    metalness: 0.75,
    roughness: 0.3,
  });

  const whiteBlindsMat = new THREE.MeshStandardMaterial({
    color: 0xf1f5f9,
    roughness: 0.4,
    metalness: 0.05,
    side: THREE.DoubleSide,
  });

  const windowFrameMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.45,
    metalness: 0.12,
  });

  const twilightGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0x60a5fa,
    emissive: 0x2563eb,
    emissiveIntensity: 0.25,
    roughness: 0.12,
    transparent: true,
    opacity: 0.45,
  });

  const lampMat = new THREE.MeshPhysicalMaterial({
    color: 0xfdba74,
    emissive: 0xf97316,
    emissiveIntensity: 0.65,
    roughness: 0.25,
    clearcoat: 0.7,
  });

  const tvScreenMat = new THREE.MeshStandardMaterial({
    color: 0x1e1b4b,
    emissive: 0x38bdf8,
    emissiveIntensity: 0.4,
    roughness: 0.2,
  });

  // =========================================================================
  // 0. WHITE CARPET FLOOR, ACCENT RUG & WALLS (WITH FULL HEADERS)
  // =========================================================================
  const wallH = 2.05;
  const closetOpeningH = 1.34;
  const headerH = wallH - closetOpeningH;

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 3.2), carpetMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, floorY, 0);
  group.add(floor);

  const popRug = new THREE.Mesh(
    new THREE.CircleGeometry(0.68, 32),
    new THREE.MeshStandardMaterial({ color: 0xdbeafe, roughness: 0.9 })
  );
  popRug.rotation.x = -Math.PI / 2;
  popRug.position.set(0.05, floorY + 0.003, -0.25);
  group.add(popRug);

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

  // Yellow accent line above the closet doors + green/mint light line above the windows
  const backYellowStrip = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.02, 0.02), yellowGlowMat);
  backYellowStrip.position.set(0, floorY + closetOpeningH + 0.04, -1.51);

  const leftGreenStrip = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.02, 2.6), neonMintGlowMat);
  leftGreenStrip.position.set(-1.51, floorY + 1.66, -0.25);

  group.add(
    backWallLeft,
    backWallMid,
    backWallRight,
    backHeaderLeft,
    backHeaderRight,
    leftWall,
    rightWallBackSeg,
    rightWallDoorHeader,
    rightWallFrontSeg,
    backYellowStrip,
    leftGreenStrip
  );

  // =========================================================================
  // 1. DARK WOODEN BED (MOVED MUCH FURTHER BACK, BLUE & WHITE COVERS)
  // =========================================================================
  const bedGroup = new THREE.Group();
  bedGroup.position.set(0.18, floorY, 0.84);
  bedGroup.rotation.y = Math.PI;

  const frameBase = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.18, 1.24), darkWoodMat);
  frameBase.position.y = 0.13;

  const headboard = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.56, 0.07), darkWoodMat);
  headboard.position.set(0, 0.32, -0.59);

  const footboard = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.28, 0.07), darkWoodMat);
  footboard.position.set(0, 0.18, 0.59);

  bedGroup.add(frameBase, headboard, footboard);

  const mattress = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.14, 1.1), sheetMat);
  mattress.position.set(0, 0.28, 0.01);
  bedGroup.add(mattress);

  const blueWhiteCover = new THREE.Mesh(new THREE.BoxGeometry(1.01, 0.055, 0.78), blueWhiteCoverMat);
  blueWhiteCover.position.set(0, 0.362, 0.14);
  bedGroup.add(blueWhiteCover);

  // Deep cobalt/navy throw blanket across the bed
  const navyThrow = new THREE.Mesh(new THREE.BoxGeometry(1.03, 0.026, 0.24), bedBlanketMat);
  navyThrow.position.set(0, 0.398, 0.42);
  bedGroup.add(navyThrow);

  const pillowGeo = new THREE.BoxGeometry(0.42, 0.11, 0.25);
  const pillowConfigs = [
    { x: -0.23, z: -0.4, rotY: 0.06, mat: sheetMat },
    { x: 0.23, z: -0.4, rotY: -0.05, mat: sheetMat },
    { x: -0.22, z: -0.2, rotY: -0.08, mat: bushPillowMat },
    { x: 0.22, z: -0.2, rotY: 0.09, mat: bushPillowMat },
  ];

  for (const p of pillowConfigs) {
    const pillow = new THREE.Mesh(pillowGeo, p.mat);
    pillow.position.set(p.x, 0.395, p.z);
    pillow.rotation.set(0.14, p.rotY, 0);
    bedGroup.add(pillow);
  }

  group.add(bedGroup);

  // =========================================================================
  // 2. TALL CHEST OF DRAWERS PARALLEL TO & ADJACENT TO LEFT WALL (NO FRAME)
  // =========================================================================
  const drawerGroup = new THREE.Group();
  drawerGroup.position.set(-1.33, floorY, 0.98);
  drawerGroup.rotation.y = Math.PI / 2;

  const drawerW = 0.62;
  const drawerH = 0.94;
  const drawerD = 0.38;

  const drawerBody = new THREE.Mesh(new THREE.BoxGeometry(drawerW, drawerH, drawerD), darkWoodMat);
  drawerBody.position.y = drawerH * 0.5;
  drawerGroup.add(drawerBody);

  const drawerTop = new THREE.Mesh(
    new THREE.BoxGeometry(drawerW + 0.03, 0.03, drawerD + 0.03),
    darkWoodMat
  );
  drawerTop.position.y = drawerH + 0.015;
  drawerGroup.add(drawerTop);

  const drawerCount = 5;
  const dH = (drawerH - 0.08) / drawerCount;
  const pullGeo = new THREE.BoxGeometry(0.09, 0.015, 0.02);
  for (let i = 0; i < drawerCount; i++) {
    const dy = 0.04 + dH * (i + 0.5);
    const face = new THREE.Mesh(
      new THREE.BoxGeometry(drawerW - 0.06, dH - 0.02, 0.02),
      darkWoodMat
    );
    face.position.set(0, dy, drawerD * 0.5 + 0.005);

    const pull = new THREE.Mesh(pullGeo, brassMat);
    pull.position.set(0, dy, drawerD * 0.5 + 0.022);

    drawerGroup.add(face, pull);
  }

  group.add(drawerGroup);

  // =========================================================================
  // 3. TWO BLUE CHAIRS:
  //    - Wooden-legged blue chair adjacent to the wall between tall drawer & bed
  //    - Blue chair + square lid-top leg rest in far-left corner
  // =========================================================================
  function buildComfyBlueChair({ openWoodenLegs = false } = {}) {
    const cGroup = new THREE.Group();

    if (openWoodenLegs) {
      const legH = 0.15;
      const legGeo = new THREE.CylinderGeometry(0.022, 0.015, legH, 12);
      for (const [lx, lz] of [
        [-0.21, -0.19],
        [0.21, -0.19],
        [-0.21, 0.19],
        [0.21, 0.19],
      ]) {
        const leg = new THREE.Mesh(legGeo, closetWoodMat);
        leg.position.set(lx, legH * 0.5, lz);
        cGroup.add(leg);
      }

      const apronH = 0.06;
      const apron = new THREE.Mesh(new THREE.BoxGeometry(0.46, apronH, 0.42), darkWoodMat);
      apron.position.y = legH + apronH * 0.5;
      cGroup.add(apron);

      const seatBaseY = legH + apronH;
      const chairSeat = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.095, 0.42), blueCushionMat);
      chairSeat.position.set(0, seatBaseY + 0.048, 0.01);
      cGroup.add(chairSeat);

      const armGeo = new THREE.BoxGeometry(0.075, 0.18, 0.44);
      const leftArm = new THREE.Mesh(armGeo, blueChairMat);
      leftArm.position.set(-0.22, seatBaseY + 0.06, 0);
      const rightArm = new THREE.Mesh(armGeo, blueChairMat);
      rightArm.position.set(0.22, seatBaseY + 0.06, 0);
      cGroup.add(leftArm, rightArm);

      const backRest = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.36, 0.09), blueChairMat);
      backRest.position.set(0, seatBaseY + 0.19, -0.18);
      backRest.rotation.x = -0.08;
      cGroup.add(backRest);

      const backCushion = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.25, 0.065), blueCushionMat);
      backCushion.position.set(0, seatBaseY + 0.2, -0.12);
      backCushion.rotation.x = -0.08;
      cGroup.add(backCushion);

      return cGroup;
    }

    const baseH = 0.24;
    const chairBase = new THREE.Mesh(new THREE.BoxGeometry(0.52, baseH, 0.48), blueChairMat);
    chairBase.position.y = baseH * 0.5;
    cGroup.add(chairBase);

    const chairSeat = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.095, 0.38), blueCushionMat);
    chairSeat.position.set(0, baseH + 0.048, 0.02);
    cGroup.add(chairSeat);

    const armGeo = new THREE.BoxGeometry(0.08, 0.19, 0.48);
    const leftArm = new THREE.Mesh(armGeo, blueChairMat);
    leftArm.position.set(-0.22, baseH + 0.04, 0);
    const rightArm = new THREE.Mesh(armGeo, blueChairMat);
    rightArm.position.set(0.22, baseH + 0.04, 0);
    cGroup.add(leftArm, rightArm);

    const backRest = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.38, 0.1), blueChairMat);
    backRest.position.set(0, baseH + 0.19, -0.19);
    backRest.rotation.x = -0.08;
    cGroup.add(backRest);

    const backCushion = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.26, 0.07), blueCushionMat);
    backCushion.position.set(0, baseH + 0.2, -0.125);
    backCushion.rotation.x = -0.08;
    cGroup.add(backCushion);

    return cGroup;
  }

  const leftLeggedChair = buildComfyBlueChair({ openWoodenLegs: true });
  leftLeggedChair.position.set(-0.78, floorY, 1.24);
  leftLeggedChair.rotation.y = Math.PI;
  group.add(leftLeggedChair);

  const cornerBlueChair = buildComfyBlueChair({ openWoodenLegs: false });
  cornerBlueChair.position.set(-1.14, floorY, -1.06);
  cornerBlueChair.rotation.y = Math.PI * 0.35;
  group.add(cornerBlueChair);

  const legRestGroup = new THREE.Group();
  legRestGroup.position.set(-0.84, floorY, -0.82);
  legRestGroup.rotation.y = Math.PI * 0.35;

  const restSize = 0.38;
  const restBodyH = 0.22;
  const restLidH = 0.055;

  const restContainer = new THREE.Mesh(
    new THREE.BoxGeometry(restSize, restBodyH, restSize),
    blueChairMat
  );
  restContainer.position.y = restBodyH * 0.5;
  legRestGroup.add(restContainer);

  const restSeam = new THREE.Mesh(
    new THREE.BoxGeometry(restSize + 0.012, 0.01, restSize + 0.012),
    blueCushionMat
  );
  restSeam.position.y = restBodyH;
  legRestGroup.add(restSeam);

  const restLid = new THREE.Mesh(
    new THREE.BoxGeometry(restSize + 0.016, restLidH, restSize + 0.016),
    blueCushionMat
  );
  restLid.position.y = restBodyH + restLidH * 0.5 + 0.003;
  legRestGroup.add(restLid);

  group.add(legRestGroup);

  // =========================================================================
  // 4. WIDE WINDOW WITH HORIZONTAL WHITE BLINDS ON LEFT WALL
  // =========================================================================
  const windowGroup = new THREE.Group();
  windowGroup.position.set(-1.51, floorY + 1.18, -0.25);
  windowGroup.rotation.y = Math.PI / 2;

  const winW = 1.62;
  const winH = 0.88;

  const glassPane = new THREE.Mesh(new THREE.PlaneGeometry(winW - 0.06, winH - 0.06), twilightGlassMat);
  glassPane.position.z = -0.015;
  windowGroup.add(glassPane);

  const wTop = new THREE.Mesh(new THREE.BoxGeometry(winW + 0.08, 0.06, 0.08), windowFrameMat);
  wTop.position.y = winH * 0.5;
  const wBottom = wTop.clone();
  wBottom.position.y = -winH * 0.5;
  const wLeft = new THREE.Mesh(new THREE.BoxGeometry(0.06, winH + 0.06, 0.08), windowFrameMat);
  wLeft.position.x = -winW * 0.5;
  const wRight = wLeft.clone();
  wRight.position.x = winW * 0.5;
  windowGroup.add(wTop, wBottom, wLeft, wRight);

  const blinds = [];
  const slatCount = 12;
  const slatGeo = new THREE.BoxGeometry(winW - 0.06, 0.012, 0.038);
  for (let i = 0; i < slatCount; i++) {
    const norm = i / (slatCount - 1);
    const slat = new THREE.Mesh(slatGeo, whiteBlindsMat);
    slat.position.set(0, winH * 0.38 - norm * (winH * 0.76), 0.01);
    slat.rotation.x = 0.35;
    windowGroup.add(slat);
    blinds.push({ mesh: slat, baseRotX: 0.35, index: i });
  }

  group.add(windowGroup);

  // =========================================================================
  // 5. TWO SEPARATE CLOSETS WITH DOORS OPENING FROM THE MIDDLE + MIRROR
  // =========================================================================
  function createCenterOpeningCloset(centerX) {
    const cGroup = new THREE.Group();
    cGroup.position.set(centerX, floorY, -1.54);

    const openW = 0.72;
    const leafW = openW * 0.5 - 0.01;
    const leafH = closetOpeningH - 0.02;

    const trimTop = new THREE.Mesh(new THREE.BoxGeometry(openW + 0.06, 0.035, 0.045), trimMat);
    trimTop.position.set(0, closetOpeningH + 0.01, 0.015);
    const trimL = new THREE.Mesh(new THREE.BoxGeometry(0.035, closetOpeningH, 0.045), trimMat);
    trimL.position.set(-openW * 0.5 - 0.015, closetOpeningH * 0.5, 0.015);
    const trimR = trimL.clone();
    trimR.position.x = openW * 0.5 + 0.015;
    cGroup.add(trimTop, trimL, trimR);

    const leftHinge = new THREE.Group();
    leftHinge.position.set(-openW * 0.5 + 0.01, 0, 0.01);
    leftHinge.rotation.y = 0.35;
    const leftLeaf = new THREE.Mesh(new THREE.BoxGeometry(leafW, leafH, 0.028), closetWoodMat);
    leftLeaf.position.set(leafW * 0.5, leafH * 0.5, 0);
    const leftPanel = new THREE.Mesh(new THREE.BoxGeometry(leafW - 0.1, leafH - 0.22, 0.012), closetWoodMat);
    leftPanel.position.set(leafW * 0.5, leafH * 0.5, 0.016);
    const leftKnob = new THREE.Mesh(new THREE.SphereGeometry(0.015, 10, 10), brassMat);
    leftKnob.position.set(leafW - 0.04, leafH * 0.48, 0.026);
    leftHinge.add(leftLeaf, leftPanel, leftKnob);

    const rightHinge = new THREE.Group();
    rightHinge.position.set(openW * 0.5 - 0.01, 0, 0.01);
    rightHinge.rotation.y = -0.35;
    const rightLeaf = new THREE.Mesh(new THREE.BoxGeometry(leafW, leafH, 0.028), closetWoodMat);
    rightLeaf.position.set(-leafW * 0.5, leafH * 0.5, 0);
    const rightPanel = new THREE.Mesh(new THREE.BoxGeometry(leafW - 0.1, leafH - 0.22, 0.012), closetWoodMat);
    rightPanel.position.set(-leafW * 0.5, leafH * 0.5, 0.016);
    const rightKnob = new THREE.Mesh(new THREE.SphereGeometry(0.015, 10, 10), brassMat);
    rightKnob.position.set(-(leafW - 0.04), leafH * 0.48, 0.026);
    rightHinge.add(rightLeaf, rightPanel, rightKnob);

    cGroup.add(leftHinge, rightHinge);
    return cGroup;
  }

  group.add(createCenterOpeningCloset(-0.82));
  group.add(createCenterOpeningCloset(0.14));

  const mirrorGroup = new THREE.Group();
  mirrorGroup.position.set(0.96, floorY, -1.515);

  const mirrorBar = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.045, 0.035), closetWoodMat);
  mirrorBar.position.set(0, 1.16, 0.015);
  const mirrorGlass = new THREE.Mesh(
    new THREE.PlaneGeometry(0.34, 0.84),
    new THREE.MeshStandardMaterial({ color: 0xe0f2fe, metalness: 0.88, roughness: 0.12 })
  );
  mirrorGlass.position.set(0, 0.69, 0.01);
  mirrorGroup.add(mirrorBar, mirrorGlass);
  group.add(mirrorGroup);

  // =========================================================================
  // 6. RIGHT WALL: DOOR OPENING & CORNER-HINGED DOOR, BLACK WOODEN CHAIR,
  //    TV DRESSER, AND TALL LAMP BEHIND / TO YOUR RIGHT
  // =========================================================================
  const doorJambL = new THREE.Mesh(new THREE.BoxGeometry(0.05, closetOpeningH, 0.04), trimMat);
  doorJambL.position.set(1.54, floorY + closetOpeningH * 0.5, -1.42);
  const doorJambR = new THREE.Mesh(new THREE.BoxGeometry(0.05, closetOpeningH, 0.04), trimMat);
  doorJambR.position.set(1.54, floorY + closetOpeningH * 0.5, -0.82);
  const doorJambTop = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.04, 0.64), trimMat);
  doorJambTop.position.set(1.54, floorY + closetOpeningH, -1.12);
  group.add(doorJambL, doorJambR, doorJambTop);

  const doorHingePivot = new THREE.Group();
  doorHingePivot.position.set(1.52, floorY, -1.42);
  doorHingePivot.rotation.y = -0.52;

  const doorW = 0.58;
  const doorH = closetOpeningH - 0.02;
  const doorPanel = new THREE.Mesh(new THREE.BoxGeometry(0.032, doorH, doorW), trimMat);
  doorPanel.position.set(0, doorH * 0.5, doorW * 0.5);
  doorHingePivot.add(doorPanel);
  group.add(doorHingePivot);

  const blackChairGroup = new THREE.Group();
  blackChairGroup.position.set(1.24, floorY, -0.44);
  blackChairGroup.rotation.y = -Math.PI * 0.45;

  const bSeatH = 0.34;
  const bSeat = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.04, 0.4), blackWoodMat);
  bSeat.position.y = bSeatH;
  blackChairGroup.add(bSeat);

  const bLegGeo = new THREE.BoxGeometry(0.035, bSeatH, 0.035);
  for (const [lx, lz] of [
    [-0.17, -0.17],
    [0.17, -0.17],
    [-0.17, 0.17],
    [0.17, 0.17],
  ]) {
    const leg = new THREE.Mesh(bLegGeo, blackWoodMat);
    leg.position.set(lx, bSeatH * 0.5, lz);
    blackChairGroup.add(leg);
  }

  const bBack = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.42, 0.035), blackWoodMat);
  bBack.position.set(0, bSeatH + 0.21, -0.18);
  bBack.rotation.x = -0.06;
  blackChairGroup.add(bBack);

  group.add(blackChairGroup);

  const rightDresserGroup = new THREE.Group();
  rightDresserGroup.position.set(1.32, floorY, 0.38);
  rightDresserGroup.rotation.y = -Math.PI / 2;

  const longDresser = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.64, 0.36), darkWoodMat);
  longDresser.position.set(0, 0.32, 0);
  rightDresserGroup.add(longDresser);

  const tvFrame = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.38, 0.035), darkWoodMat);
  tvFrame.position.set(-0.12, 0.85, -0.02);
  const tvScreen = new THREE.Mesh(new THREE.PlaneGeometry(0.58, 0.32), tvScreenMat);
  tvScreen.position.set(-0.12, 0.85, -0.039);
  rightDresserGroup.add(tvFrame, tvScreen);

  const dresserLampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.055, 0.16, 16), brassMat);
  dresserLampBase.position.set(0.36, 0.72, 0);
  const dresserLampShade = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.18, 20, 1, true), lampMat);
  dresserLampShade.position.set(0.36, 0.86, 0);
  rightDresserGroup.add(dresserLampBase, dresserLampShade);

  // Bedroom pop music video props on the dresser: cassette tape, vinyl record & retro camera
  const cassetteMesh = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.07, 0.022), cassetteMat);
  cassetteMesh.position.set(-0.42, 0.675, 0.04);
  cassetteMesh.rotation.y = 0.25;

  const vinylDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.012, 24), vinylMat);
  vinylDisc.position.set(-0.24, 0.648, 0.03);

  const camBody = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.075, 0.065), cameraBodyMat);
  camBody.position.set(0.16, 0.678, 0.04);
  camBody.rotation.y = -0.35;

  const camLens = new THREE.Mesh(
    new THREE.CylinderGeometry(0.026, 0.026, 0.035, 16),
    blackWoodMat
  );
  camLens.rotation.x = Math.PI / 2;
  camLens.position.set(0.16, 0.678, 0.085);

  rightDresserGroup.add(cassetteMesh, vinylDisc, camBody, camLens);
  group.add(rightDresserGroup);

  const tallLampGroup = new THREE.Group();
  tallLampGroup.position.set(1.24, floorY, 1.24);

  const tallLampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.15, 0.04, 20), blackWoodMat);
  tallLampBase.position.y = 0.02;

  const tallLampPole = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 1.42, 14), brassMat);
  tallLampPole.position.y = 0.73;

  const tallLampShade = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.24, 0.3, 24, 1, true),
    lampMat
  );
  tallLampShade.position.y = 1.48;

  tallLampGroup.add(tallLampBase, tallLampPole, tallLampShade);
  group.add(tallLampGroup);

  // =========================================================================
  // 7. BEDROOM POP ACCENTS: PULSING CIRCLES, PLANT & LIGHTING
  // =========================================================================
  const fairyBulbs = [];
  const bulbGeo = new THREE.SphereGeometry(0.022, 10, 10);
  for (let i = 0; i < 10; i++) {
    const tNorm = i / 9;
    const bulb = new THREE.Mesh(bulbGeo, fairyBulbMat);
    const bx = -1.35 + tNorm * 2.7;
    const by = floorY + closetOpeningH + 0.12 - Math.sin(tNorm * Math.PI) * 0.06;
    bulb.position.set(bx, by, -1.49);
    group.add(bulb);
    fairyBulbs.push({ mesh: bulb, phase: i * 0.55 });
  }

  const plantGroup = new THREE.Group();
  plantGroup.position.set(-1.26, floorY, -0.45);

  const potMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.07, 0.15, 16), plantPotMat);
  potMesh.position.y = 0.075;
  plantGroup.add(potMesh);

  for (let l = 0; l < 5; l++) {
    const angle = (l / 5) * Math.PI * 2;
    const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.14, 6), plantLeafMat);
    leaf.position.set(Math.cos(angle) * 0.04, 0.18, Math.sin(angle) * 0.04);
    leaf.rotation.set(Math.sin(angle) * 0.45, angle, -Math.cos(angle) * 0.45);
    plantGroup.add(leaf);
  }
  group.add(plantGroup);

  const warmLampLight = new THREE.PointLight(0xfdba74, 1.85, 4.8);
  warmLampLight.position.set(1.05, 0.55, 0.95);
  const ambientLight = new THREE.AmbientLight(0xfef3c7, 0.82);
  group.add(warmLampLight, ambientLight);

  // =========================================================================
  // 8. SELF-CONTAINED FIRST-PERSON WASD MOVE + ARROW KEYS & MOUSE/TOUCH LOOK
  // =========================================================================
  const player = { x: 0.05, y: 0.12, z: 0.2, yaw: 0, pitch: 0.04 };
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
      'Step into a bedroom pop room with a deep blue blanket across the bed, a yellow glow strip above the closets, a mint-green strip along the window wall, pulsing light circles, lo-fi music video props, and first-person movement.',
    background:
      'radial-gradient(circle at 50% 35%, #fef08a 0%, #60a5fa 55%, #1e1b4b 100%)',
    resetCamera(camera) {
      player.x = 0.05;
      player.y = 0.12;
      player.z = 0.2;
      player.yaw = 0;
      player.pitch = 0.04;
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
      fairyBulbs.forEach((b) => {
        b.mesh.scale.setScalar(0.85 + Math.sin(t * 2.4 + b.phase) * 0.25);
      });

      blinds.forEach((b) => {
        b.mesh.rotation.x = b.baseRotX + Math.sin(t * 1.1 + b.index * 0.25) * 0.04;
      });

      tallLampShade.rotation.y = t * 0.35;
      tallLampShade.rotation.z = Math.sin(t * 1.5) * 0.04;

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