import * as THREE from 'three';

function createSheetLinesTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Crisp dark blue horizontal & vertical pinstripe lines
  ctx.strokeStyle = '#1e3a8a';
  ctx.lineWidth = 2.5;
  for (let x = 16; x < canvas.width; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, canvas.height);
    ctx.stroke();
  }

  ctx.lineWidth = 1.5;
  ctx.globalAlpha = 0.7;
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

function createBlueBushesPillowTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  // Whiter, brighter base fabric
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  let seed = 4096;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  // Scattered dark blue leafy bush clusters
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

export function createBedroomPop() {
  const group = new THREE.Group();
  const floorY = -0.82;

  const sheetLinesTex = createSheetLinesTexture();
  const blueBushesTex = createBlueBushesPillowTexture();
  const darkWoodTex = createWoodGrainTexture('#5c3a21', '#38200f');
  const closetWoodTex = createWoodGrainTexture('#9c6b43', '#6e4728');

  // Materials
  const darkWoodMat = new THREE.MeshStandardMaterial({
    map: darkWoodTex,
    roughness: 0.62,
    metalness: 0.06,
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
    color: 0x818cf8,
    emissive: 0x4f46e5,
    emissiveIntensity: 0.25,
    roughness: 0.12,
    transparent: true,
    opacity: 0.45,
  });

  const lampMat = new THREE.MeshPhysicalMaterial({
    color: 0xfdba74,
    emissive: 0xf97316,
    emissiveIntensity: 0.55,
    roughness: 0.25,
    clearcoat: 0.7,
  });

  const charmMat = new THREE.MeshPhysicalMaterial({
    color: 0xf9a8d4,
    emissive: 0xec4899,
    emissiveIntensity: 0.28,
    roughness: 0.15,
    clearcoat: 0.9,
  });

  // =========================================================================
  // 1. DARK WOODEN BED WITH WHITE/DARK-BLUE-LINE SHEETS & 4 PILLOWS
  // =========================================================================
  const bedGroup = new THREE.Group();
  bedGroup.position.set(-0.62, floorY, -0.35);

  const frameBase = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.18, 1.32), darkWoodMat);
  frameBase.position.y = 0.13;

  const headboard = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.56, 0.07), darkWoodMat);
  headboard.position.set(0, 0.32, -0.63);

  const footboard = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.28, 0.07), darkWoodMat);
  footboard.position.set(0, 0.18, 0.63);

  bedGroup.add(frameBase, headboard, footboard);

  const mattress = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.14, 1.18), sheetMat);
  mattress.position.set(0, 0.28, 0.01);
  bedGroup.add(mattress);

  const foldedSheet = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.04, 0.68), sheetMat);
  foldedSheet.position.set(0, 0.355, 0.23);
  bedGroup.add(foldedSheet);

  // 4 Pillows: 2 matching the white/dark-blue-line sheets, 2 whiter with dark blue bushes
  const pillowGeo = new THREE.BoxGeometry(0.42, 0.11, 0.26);
  const pillowConfigs = [
    { x: -0.23, z: -0.42, rotY: 0.06, mat: sheetMat },
    { x: 0.23, z: -0.42, rotY: -0.05, mat: sheetMat },
    { x: -0.22, z: -0.21, rotY: -0.08, mat: bushPillowMat },
    { x: 0.22, z: -0.21, rotY: 0.09, mat: bushPillowMat },
  ];

  for (const p of pillowConfigs) {
    const pillow = new THREE.Mesh(pillowGeo, p.mat);
    pillow.position.set(p.x, 0.39, p.z);
    pillow.rotation.set(0.14, p.rotY, 0);
    bedGroup.add(pillow);
  }

  group.add(bedGroup);

  // =========================================================================
  // 2. DARK WOODEN DRAWER TO THE RIGHT OF THE BED (DRAWERS FACING RIGHT / +X)
  // =========================================================================
  const drawerGroup = new THREE.Group();
  drawerGroup.position.set(0.28, floorY, -0.35);
  drawerGroup.rotation.y = -Math.PI / 2; // Local +Z faces +X (to the right of the bed)

  const drawerW = 0.56;
  const drawerH = 0.74;
  const drawerD = 0.42;

  const drawerBody = new THREE.Mesh(new THREE.BoxGeometry(drawerW, drawerH, drawerD), darkWoodMat);
  drawerBody.position.y = drawerH * 0.5;
  drawerGroup.add(drawerBody);

  const drawerTop = new THREE.Mesh(
    new THREE.BoxGeometry(drawerW + 0.03, 0.03, drawerD + 0.03),
    darkWoodMat
  );
  drawerTop.position.y = drawerH + 0.015;
  drawerGroup.add(drawerTop);

  const drawerCount = 4;
  const dH = (drawerH - 0.08) / drawerCount;
  const pullGeo = new THREE.BoxGeometry(0.1, 0.016, 0.02);
  for (let i = 0; i < drawerCount; i++) {
    const dy = 0.04 + dH * (i + 0.5);
    const face = new THREE.Mesh(
      new THREE.BoxGeometry(drawerW - 0.06, dH - 0.022, 0.02),
      darkWoodMat
    );
    face.position.set(0, dy, drawerD * 0.5 + 0.005);

    const pull = new THREE.Mesh(pullGeo, brassMat);
    pull.position.set(0, dy, drawerD * 0.5 + 0.022);

    drawerGroup.add(face, pull);
  }

  group.add(drawerGroup);

  // =========================================================================
  // 3. BLUE CHAIR & SQUARE LID-TOP LEG REST TO THE RIGHT OF DRAWER & BED
  // =========================================================================
  const chairGroup = new THREE.Group();
  chairGroup.position.set(0.98, floorY, -0.25);
  chairGroup.rotation.y = -Math.PI / 2;

  const baseH = 0.24;
  const chairBase = new THREE.Mesh(new THREE.BoxGeometry(0.52, baseH, 0.48), blueChairMat);
  chairBase.position.y = baseH * 0.5;
  chairGroup.add(chairBase);

  const chairSeat = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.095, 0.38), blueCushionMat);
  chairSeat.position.set(0, baseH + 0.048, 0.02);
  chairGroup.add(chairSeat);

  const armGeo = new THREE.BoxGeometry(0.08, 0.19, 0.48);
  const leftArm = new THREE.Mesh(armGeo, blueChairMat);
  leftArm.position.set(-0.22, baseH + 0.04, 0);
  const rightArm = new THREE.Mesh(armGeo, blueChairMat);
  rightArm.position.set(0.22, baseH + 0.04, 0);
  chairGroup.add(leftArm, rightArm);

  const backRest = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.38, 0.1), blueChairMat);
  backRest.position.set(0, baseH + 0.19, -0.19);
  backRest.rotation.x = -0.08;
  chairGroup.add(backRest);

  const backCushion = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.26, 0.07), blueCushionMat);
  backCushion.position.set(0, baseH + 0.2, -0.125);
  backCushion.rotation.x = -0.08;
  chairGroup.add(backCushion);

  group.add(chairGroup);

  // Square container leg rest with top lid right in front of the blue chair
  const legRestGroup = new THREE.Group();
  legRestGroup.position.set(0.98, floorY, 0.26);
  legRestGroup.rotation.y = -Math.PI / 2;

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
  // 4. WINDOW WITH SIDEWAYS (HORIZONTAL) WHITE BLINDS TO THE RIGHT OF THE BED
  // =========================================================================
  const windowGroup = new THREE.Group();
  windowGroup.position.set(1.42, 0.04, -0.35);
  windowGroup.rotation.y = -Math.PI / 2;

  const glassPane = new THREE.Mesh(new THREE.PlaneGeometry(1.06, 0.86), twilightGlassMat);
  glassPane.position.z = -0.015;
  windowGroup.add(glassPane);

  const wTop = new THREE.Mesh(new THREE.BoxGeometry(1.14, 0.06, 0.08), windowFrameMat);
  wTop.position.y = 0.44;
  const wBottom = wTop.clone();
  wBottom.position.y = -0.44;
  const wLeft = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.94, 0.08), windowFrameMat);
  wLeft.position.x = -0.54;
  const wRight = wLeft.clone();
  wRight.position.x = 0.54;
  windowGroup.add(wTop, wBottom, wLeft, wRight);

  const blinds = [];
  const slatCount = 11;
  const slatGeo = new THREE.BoxGeometry(1.02, 0.012, 0.038);
  for (let i = 0; i < slatCount; i++) {
    const norm = i / (slatCount - 1);
    const slat = new THREE.Mesh(slatGeo, whiteBlindsMat);
    slat.position.set(0, 0.35 - norm * 0.7, 0.01);
    slat.rotation.x = 0.35;
    windowGroup.add(slat);
    blinds.push({ mesh: slat, baseRotX: 0.35, index: i });
  }

  group.add(windowGroup);

  // =========================================================================
  // 5. WOODEN CLOSETS ACROSS FROM THE BED
  // =========================================================================
  const closetsGroup = new THREE.Group();
  closetsGroup.position.set(-0.48, floorY, 0.78);
  closetsGroup.rotation.y = Math.PI; // Facing across toward the bed

  const closetFrame = new THREE.Mesh(new THREE.BoxGeometry(1.24, 1.32, 0.24), closetWoodMat);
  closetFrame.position.y = 0.66;
  closetsGroup.add(closetFrame);

  const doorGeo = new THREE.BoxGeometry(0.58, 1.22, 0.036);
  const panelGeo = new THREE.BoxGeometry(0.44, 1.0, 0.018);

  const closetDoorL = new THREE.Mesh(doorGeo, closetWoodMat);
  closetDoorL.position.set(-0.3, 0.65, 0.12);
  const closetPanelL = new THREE.Mesh(panelGeo, closetWoodMat);
  closetPanelL.position.z = 0.02;
  closetDoorL.add(closetPanelL);

  const closetDoorR = new THREE.Mesh(doorGeo, closetWoodMat);
  closetDoorR.position.set(0.3, 0.65, 0.12);
  const closetPanelR = new THREE.Mesh(panelGeo, closetWoodMat);
  closetPanelR.position.z = 0.02;
  closetDoorR.add(closetPanelR);

  closetsGroup.add(closetDoorL, closetDoorR);
  group.add(closetsGroup);

  // =========================================================================
  // 6. BEDROOM POP LAMP SHADE & FLOATING CHARMS
  // =========================================================================
  const lampShade = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.42, 24, 1, true), lampMat);
  lampShade.position.set(0.28, floorY + 0.96, -0.35);
  group.add(lampShade);

  const charms = [];
  const charmGeo = new THREE.TorusGeometry(0.1, 0.032, 12, 24);
  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * Math.PI * 2;
    const charm = new THREE.Mesh(charmGeo, charmMat);
    charm.position.set(Math.cos(angle) * 0.88, 0.12, Math.sin(angle) * 0.88);
    group.add(charm);
    charms.push({ mesh: charm, angle, phase: i * 0.7 });
  }

  const warmLampLight = new THREE.PointLight(0xfdba74, 1.65, 4.5);
  warmLampLight.position.set(0.25, 0.35, -0.2);
  const ambientLight = new THREE.AmbientLight(0xfef3c7, 0.75);
  group.add(warmLampLight, ambientLight);

  return {
    group,
    description:
      'Idealized bedroom pop room—dark wooden bed with lined and bush-patterned pillows, a dark wooden drawer on the right with drawers facing right, a blue chair and square lid-top leg rest beside it, a window with horizontal white blinds to the right, and wooden closets across from the bed.',
    background: 'radial-gradient(circle at 50% 35%, #fde68a 0%, #f9a8d4 50%, #7c3aed 100%)',
    update(t, bounce = 0, spring = 0) {
      blinds.forEach((b) => {
        b.mesh.rotation.x = b.baseRotX + Math.sin(t * 1.1 + b.index * 0.25) * 0.04;
      });

      lampShade.rotation.y = t * 0.35;
      lampShade.rotation.z = Math.sin(t * 1.5) * 0.05;

      charms.forEach((c) => {
        const a = c.angle + t * 0.3;
        c.mesh.position.x = Math.cos(a) * 0.88;
        c.mesh.position.z = Math.sin(a) * 0.88;
        c.mesh.position.y = 0.12 + Math.sin(t * 2.0 + c.phase) * 0.12 + bounce * 0.05;
        c.mesh.rotation.x = t * 0.9 + c.phase;
      });

      group.rotation.y = Math.sin(t * 0.45) * 0.18;
      group.scale.setScalar(1 + spring * 0.22);
    },
  };
}