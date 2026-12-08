import * as THREE from 'three';

function createCarpetTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  let seed = 2019;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  // Soft plush carpet fiber tufts
  for (let i = 0; i < 4500; i++) {
    const x = rand() * canvas.width;
    const y = rand() * canvas.height;
    ctx.fillStyle = rand() > 0.45 ? 'rgba(255, 255, 255, 0.75)' : 'rgba(203, 213, 225, 0.45)';
    ctx.fillRect(x, y, 2, 2);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(6, 6);
  return texture;
}

function createWoodTexture(baseHex = '#9a6b43', grainHex = '#784f2d') {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = grainHex;
  ctx.lineWidth = 1.5;
  for (let y = 4; y < canvas.height; y += 8) {
    ctx.globalAlpha = 0.25;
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

export function create2019Ambience() {
  const group = new THREE.Group();

  const carpetTex = createCarpetTexture();
  const woodTex = createWoodTexture('#a47148', '#7f5539');

  // Materials
  const carpetMat = new THREE.MeshStandardMaterial({
    map: carpetTex,
    color: 0xf8fafc,
    roughness: 0.95,
    metalness: 0.0,
  });

  const woodMat = new THREE.MeshStandardMaterial({
    map: woodTex,
    roughness: 0.58,
    metalness: 0.05,
  });

  const woodDarkMat = new THREE.MeshStandardMaterial({
    map: woodTex,
    color: 0xd6b599,
    roughness: 0.62,
    metalness: 0.05,
  });

  const whiteBlindsMat = new THREE.MeshStandardMaterial({
    color: 0xf1f5f9,
    roughness: 0.4,
    metalness: 0.05,
    side: THREE.DoubleSide,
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

  const frameMat = new THREE.MeshStandardMaterial({
    color: 0x312e81,
    roughness: 0.45,
    metalness: 0.15,
  });

  const twilightGlassMat = new THREE.MeshPhysicalMaterial({
    color: 0x818cf8,
    emissive: 0x4f46e5,
    emissiveIntensity: 0.25,
    roughness: 0.12,
    transparent: true,
    opacity: 0.48,
  });

  const floorY = -0.78;

  // 0. White Carpet Floor
  const carpet = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 3.2), carpetMat);
  carpet.rotation.x = -Math.PI / 2;
  carpet.position.set(0, floorY, 0.2);
  group.add(carpet);

  // 1. Window with Sideways (Horizontal) White Blinds
  const windowGroup = new THREE.Group();
  windowGroup.position.set(0, 0.18, -0.45);

  const glassPane = new THREE.Mesh(new THREE.PlaneGeometry(1.36, 1.06), twilightGlassMat);
  glassPane.position.z = -0.02;
  windowGroup.add(glassPane);

  const outerTop = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.08, 0.1), frameMat);
  outerTop.position.y = 0.54;
  const outerBottom = outerTop.clone();
  outerBottom.position.y = -0.54;

  const outerLeft = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.16, 0.1), frameMat);
  outerLeft.position.x = -0.7;
  const outerRight = outerLeft.clone();
  outerRight.position.x = 0.7;

  const mullionV = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1.06, 0.06), frameMat);
  const mullionH = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.04, 0.06), frameMat);

  windowGroup.add(outerTop, outerBottom, outerLeft, outerRight, mullionV, mullionH);

  // Horizontal (sideways) white venetian blind slats
  const blinds = [];
  const slatCount = 13;
  const slatGeo = new THREE.BoxGeometry(1.32, 0.014, 0.045);
  for (let i = 0; i < slatCount; i++) {
    const tNorm = i / (slatCount - 1);
    const slat = new THREE.Mesh(slatGeo, whiteBlindsMat);
    slat.position.set(0, 0.44 - tNorm * 0.88, 0.01);
    slat.rotation.x = 0.35;
    windowGroup.add(slat);
    blinds.push({ mesh: slat, baseRotX: 0.35, index: i });
  }

  group.add(windowGroup);

  // 2. Wooden Desk Right by the Windows (with Drawers on the Right)
  const deskGroup = new THREE.Group();
  const deskTopY = -0.22;
  deskGroup.position.set(-0.08, 0, -0.14);

  const deskTop = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.05, 0.48), woodMat);
  deskTop.position.set(0, deskTopY, 0);
  deskGroup.add(deskTop);

  // Left-side wooden legs
  const legGeo = new THREE.BoxGeometry(0.045, deskTopY - floorY - 0.025, 0.045);
  const backLeftLeg = new THREE.Mesh(legGeo, woodMat);
  backLeftLeg.position.set(-0.54, (deskTopY + floorY) * 0.5, -0.19);
  const frontLeftLeg = new THREE.Mesh(legGeo, woodMat);
  frontLeftLeg.position.set(-0.54, (deskTopY + floorY) * 0.5, 0.19);
  deskGroup.add(backLeftLeg, frontLeftLeg);

  // Right-side pedestal drawers built into the desk
  const pedestalH = deskTopY - floorY - 0.025;
  const pedestal = new THREE.Mesh(new THREE.BoxGeometry(0.34, pedestalH, 0.44), woodMat);
  pedestal.position.set(0.4, floorY + pedestalH * 0.5, 0);
  deskGroup.add(pedestal);

  const deskDrawerCount = 3;
  const deskDrawerH = (pedestalH - 0.06) / deskDrawerCount;
  const pullGeo = new THREE.BoxGeometry(0.08, 0.015, 0.02);
  for (let i = 0; i < deskDrawerCount; i++) {
    const dy = floorY + 0.03 + deskDrawerH * (i + 0.5);
    const face = new THREE.Mesh(
      new THREE.BoxGeometry(0.3, deskDrawerH - 0.02, 0.02),
      woodDarkMat
    );
    face.position.set(0.4, dy, 0.225);

    const pull = new THREE.Mesh(pullGeo, brassMat);
    pull.position.set(0.4, dy, 0.242);

    deskGroup.add(face, pull);
  }

  group.add(deskGroup);

  // 3. Blue Couch Chair (Armchair) with Cushion to the Right of the Window
  const chairGroup = new THREE.Group();
  chairGroup.position.set(1.06, floorY, -0.05);
  chairGroup.rotation.y = -0.45;

  const baseH = 0.28;
  // Upholstered base frame
  const baseBox = new THREE.Mesh(new THREE.BoxGeometry(0.58, baseH, 0.54), blueChairMat);
  baseBox.position.y = baseH * 0.5;
  chairGroup.add(baseBox);

  // Plush seat cushion
  const seatCushion = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.11, 0.44),
    blueCushionMat
  );
  seatCushion.position.set(0, baseH + 0.055, 0.03);
  chairGroup.add(seatCushion);

  // Padded armrests
  const armGeo = new THREE.BoxGeometry(0.09, 0.22, 0.54);
  const leftArm = new THREE.Mesh(armGeo, blueChairMat);
  leftArm.position.set(-0.245, baseH + 0.05, 0);
  const rightArm = new THREE.Mesh(armGeo, blueChairMat);
  rightArm.position.set(0.245, baseH + 0.05, 0);
  chairGroup.add(leftArm, rightArm);

  // Tall couch backrest + back cushion
  const backrest = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.44, 0.11), blueChairMat);
  backrest.position.set(0, baseH + 0.22, -0.215);
  backrest.rotation.x = -0.08;
  chairGroup.add(backrest);

  const backCushion = new THREE.Mesh(
    new THREE.BoxGeometry(0.44, 0.3, 0.08),
    blueCushionMat
  );
  backCushion.position.set(0, baseH + 0.23, -0.14);
  backCushion.rotation.x = -0.08;
  chairGroup.add(backCushion);

  // Low wooden couch feet
  const footGeo = new THREE.CylinderGeometry(0.022, 0.016, 0.04, 10);
  const footOffsets = [
    [-0.24, 0.22],
    [0.24, 0.22],
    [-0.24, -0.22],
    [0.24, -0.22],
  ];
  for (const [fx, fz] of footOffsets) {
    const foot = new THREE.Mesh(footGeo, woodMat);
    foot.position.set(fx, 0.02, fz);
    chairGroup.add(foot);
  }

  // Square Storage Ottoman / Leg Rest directly in front of the chair
  const ottomanGroup = new THREE.Group();
  const forwardDir = new THREE.Vector3(0, 0, 1).applyAxisAngle(
    new THREE.Vector3(0, 1, 0),
    chairGroup.rotation.y
  );
  ottomanGroup.position.set(
    chairGroup.position.x + forwardDir.x * 0.62,
    floorY,
    chairGroup.position.z + forwardDir.z * 0.62
  );
  ottomanGroup.rotation.y = chairGroup.rotation.y;

  const ottoSize = 0.42;
  const ottoBodyH = 0.26;
  const ottoLidH = 0.065;

  // Square container body
  const ottoContainer = new THREE.Mesh(
    new THREE.BoxGeometry(ottoSize, ottoBodyH, ottoSize),
    blueChairMat
  );
  ottoContainer.position.y = ottoBodyH * 0.5;
  ottomanGroup.add(ottoContainer);

  // Subtle seam lip separating the container base from the removable/hinged lid
  const ottoSeam = new THREE.Mesh(
    new THREE.BoxGeometry(ottoSize + 0.014, 0.012, ottoSize + 0.014),
    blueCushionMat
  );
  ottoSeam.position.y = ottoBodyH;
  ottomanGroup.add(ottoSeam);

  // Cushioned square lid on top of the container
  const ottoLid = new THREE.Mesh(
    new THREE.BoxGeometry(ottoSize + 0.02, ottoLidH, ottoSize + 0.02),
    blueCushionMat
  );
  ottoLid.position.y = ottoBodyH + ottoLidH * 0.5 + 0.004;
  ottomanGroup.add(ottoLid);

  // Matching low feet under the square ottoman
  const ottoFootOffsets = [
    [-0.17, 0.17],
    [0.17, 0.17],
    [-0.17, -0.17],
    [0.17, -0.17],
  ];
  for (const [ox, oz] of ottoFootOffsets) {
    const foot = new THREE.Mesh(footGeo, woodMat);
    foot.position.set(ox, 0.015, oz);
    ottomanGroup.add(foot);
  }

  group.add(chairGroup, ottomanGroup);

  // 4. Wooden Drawer (Dresser) to the Left of the Window
  const leftDresserGroup = new THREE.Group();
  leftDresserGroup.position.set(-1.14, floorY, -0.22);
  leftDresserGroup.rotation.y = 0.28;

  const dresserW = 0.56;
  const dresserH = 0.88;
  const dresserD = 0.42;

  const dresserBody = new THREE.Mesh(new THREE.BoxGeometry(dresserW, dresserH, dresserD), woodMat);
  dresserBody.position.y = dresserH * 0.5;
  leftDresserGroup.add(dresserBody);

  const dresserTopLip = new THREE.Mesh(
    new THREE.BoxGeometry(dresserW + 0.04, 0.03, dresserD + 0.04),
    woodDarkMat
  );
  dresserTopLip.position.y = dresserH + 0.015;
  leftDresserGroup.add(dresserTopLip);

  const dresserDrawers = 4;
  const dDrawerH = (dresserH - 0.08) / dresserDrawers;
  const dPullGeo = new THREE.BoxGeometry(0.11, 0.018, 0.022);
  for (let i = 0; i < dresserDrawers; i++) {
    const dy = 0.04 + dDrawerH * (i + 0.5);
    const front = new THREE.Mesh(
      new THREE.BoxGeometry(dresserW - 0.06, dDrawerH - 0.025, 0.02),
      woodDarkMat
    );
    front.position.set(0, dy, dresserD * 0.5 + 0.005);

    const pull = new THREE.Mesh(dPullGeo, brassMat);
    pull.position.set(0, dy, dresserD * 0.5 + 0.022);

    leftDresserGroup.add(front, pull);
  }

  group.add(leftDresserGroup);

  // 5. Subtle Floating Dust / Lo-Fi Motes
  const motes = [];
  const moteGeo = new THREE.SphereGeometry(0.016, 8, 8);
  const moteMat = new THREE.MeshBasicMaterial({ color: 0xfde68a, transparent: true, opacity: 0.8 });

  for (let i = 0; i < 14; i++) {
    const m = new THREE.Mesh(moteGeo, moteMat);
    const angle = (i / 14) * Math.PI * 2;
    const radius = 0.55 + (i % 3) * 0.18;
    const baseY = -0.25 + (i % 5) * 0.18;
    m.position.set(Math.cos(angle) * radius, baseY, Math.sin(angle) * radius);
    group.add(m);
    motes.push({ mesh: m, angle, radius, baseY, phase: i * 0.6 });
  }

  // Warm ambient + twilight directional fill
  const warmFill = new THREE.PointLight(0xfdba74, 1.35, 4);
  warmFill.position.set(-0.2, 0.15, 0.35);
  const duskLight = new THREE.DirectionalLight(0xc4b5fd, 1.25);
  duskLight.position.set(2, 3, 2);
  group.add(warmFill, duskLight);

  return {
    group,
    description:
      'Late-night pre-2020 room nostalgia—white carpet, horizontal white window blinds, a clean right-drawer wooden desk by the window, a cushioned blue couch chair with a matching square lid-top storage ottoman in front, and a wooden chest of drawers to the left.',
    background: 'linear-gradient(180deg, #312e81 0%, #6d28d9 48%, #f472b6 82%, #fed7aa 100%)',
    update(t, bounce, spring) {
      blinds.forEach((b) => {
        b.mesh.rotation.x = b.baseRotX + Math.sin(t * 1.1 + b.index * 0.25) * 0.04;
      });

      motes.forEach((m) => {
        const a = m.angle + t * 0.25;
        m.mesh.position.x = Math.cos(a) * m.radius;
        m.mesh.position.z = Math.sin(a) * m.radius;
        m.mesh.position.y = m.baseY + Math.sin(t * 1.6 + m.phase) * 0.08;
      });

      group.rotation.y = Math.sin(t * 0.5) * 0.22;
      group.position.y = -bounce * 0.25;
      group.scale.setScalar(1 + spring * 0.22);
    },
  };
}