import * as THREE from 'three';

function createDiscTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  // Iridescent silver-rainbow optical disc sheen
  const grad = ctx.createConicGradient(0, 128, 128);
  grad.addColorStop(0.0, '#e2e8f0');
  grad.addColorStop(0.18, '#38bdf8');
  grad.addColorStop(0.35, '#f472b6');
  grad.addColorStop(0.52, '#facc15');
  grad.addColorStop(0.7, '#4ade80');
  grad.addColorStop(0.86, '#a78bfa');
  grad.addColorStop(1.0, '#e2e8f0');

  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(128, 128, 124, 0, Math.PI * 2);
  ctx.fill();

  // Concentric data track rings
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
  ctx.lineWidth = 1.5;
  for (let r = 46; r < 118; r += 10) {
    ctx.beginPath();
    ctx.arc(128, 128, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Clear polycarbonate hub & center spindle cutout
  ctx.fillStyle = '#94a3b8';
  ctx.beginPath();
  ctx.arc(128, 128, 36, 0, Math.PI * 2);
  ctx.fill();

  ctx.globalCompositeOperation = 'destination-out';
  ctx.beginPath();
  ctx.arc(128, 128, 18, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createCartridgeLabelTexture(title, accentHex, bgHex) {
  const canvas = document.createElement('canvas');
  canvas.width = 160;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, 160, 128);

  // Diagonal retro graphic stripe
  ctx.fillStyle = accentHex;
  ctx.beginPath();
  ctx.moveTo(0, 78);
  ctx.lineTo(160, 26);
  ctx.lineTo(160, 62);
  ctx.lineTo(0, 114);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 16px monospace';
  ctx.fillText(title, 12, 32);

  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.font = 'bold 10px sans-serif';
  ctx.fillText('PHYSICAL EDITION // NTSC', 12, 116);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createPhysicalMedia() {
  const group = new THREE.Group();
  const disposables = [];
  const track = (x) => (disposables.push(x), x);

  // --- Shared & Bookcase / Floater Materials ---
  const shelfWoodMat = track(new THREE.MeshStandardMaterial({ color: 0x3f2e21, roughness: 0.72 }));
  const backBoardMat = track(new THREE.MeshStandardMaterial({ color: 0x291d15, roughness: 0.85 }));
  const darkPlasticMat = track(new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.42 }));
  const grayCartMat = track(new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.48 }));
  const clearAcrylicMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xe0f2fe,
      transparent: true,
      opacity: 0.45,
      roughness: 0.1,
      clearcoat: 1.0,
    })
  );

  const orbitDiscMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xe879f9,
      emissive: 0x0284c7,
      emissiveIntensity: 0.25,
      metalness: 0.92,
      roughness: 0.1,
      iridescence: 1.0,
      iridescenceIOR: 1.45,
      side: THREE.DoubleSide,
    })
  );

  const spineColors = [0xef4444, 0x3b82f6, 0xfacc15, 0x10b981, 0xa855f7, 0xf97316, 0x06b6d4, 0xec4899];

  // Helper builders for mini floating physical media objects
  function makeVhsMesh(accentHex) {
    const g = new THREE.Group();
    const shell = new THREE.Mesh(track(new THREE.BoxGeometry(0.32, 0.19, 0.055)), darkPlasticMat);
    const labelMat = track(new THREE.MeshStandardMaterial({ color: accentHex, roughness: 0.4 }));
    const label = new THREE.Mesh(track(new THREE.BoxGeometry(0.24, 0.07, 0.06)), labelMat);
    label.position.y = 0.035;
    const windowStrip = new THREE.Mesh(track(new THREE.BoxGeometry(0.22, 0.045, 0.06)), clearAcrylicMat);
    windowStrip.position.y = -0.04;
    g.add(shell, label, windowStrip);
    return g;
  }

  function makeCartridgeMesh(shellHex, labelHex) {
    const g = new THREE.Group();
    const shellMat = track(new THREE.MeshStandardMaterial({ color: shellHex, roughness: 0.45 }));
    const shell = new THREE.Mesh(track(new THREE.BoxGeometry(0.26, 0.28, 0.05)), shellMat);
    const notch = new THREE.Mesh(track(new THREE.BoxGeometry(0.2, 0.05, 0.054)), darkPlasticMat);
    notch.position.y = 0.11;
    const artMat = track(new THREE.MeshStandardMaterial({ color: labelHex, roughness: 0.35 }));
    const art = new THREE.Mesh(track(new THREE.BoxGeometry(0.19, 0.15, 0.054)), artMat);
    art.position.y = -0.02;
    g.add(shell, notch, art);
    return g;
  }

  function makeCassetteMesh(labelHex) {
    const g = new THREE.Group();
    const shell = new THREE.Mesh(track(new THREE.BoxGeometry(0.28, 0.17, 0.038)), darkPlasticMat);
    const labelMat = track(new THREE.MeshStandardMaterial({ color: labelHex, roughness: 0.4 }));
    const label = new THREE.Mesh(track(new THREE.BoxGeometry(0.23, 0.1, 0.041)), labelMat);
    label.position.y = 0.01;
    const reelGeo = track(new THREE.CylinderGeometry(0.026, 0.026, 0.044, 10));
    const reelL = new THREE.Mesh(reelGeo, grayCartMat);
    reelL.rotation.x = Math.PI / 2;
    reelL.position.set(-0.058, 0.01, 0);
    const reelR = reelL.clone();
    reelR.position.x = 0.058;
    g.add(shell, label, reelL, reelR);
    return g;
  }

  // 1. Collector's Media Bookcase Unit
  const shelfUnit = new THREE.Group();
  shelfUnit.scale.setScalar(0.88);

  const sideGeo = track(new THREE.BoxGeometry(0.08, 1.88, 0.44));
  const leftSide = new THREE.Mesh(sideGeo, shelfWoodMat);
  leftSide.position.set(-0.92, 0, 0);
  const rightSide = leftSide.clone();
  rightSide.position.x = 0.92;

  const backBoard = new THREE.Mesh(track(new THREE.BoxGeometry(1.88, 1.88, 0.04)), backBoardMat);
  backBoard.position.z = -0.2;
  shelfUnit.add(leftSide, rightSide, backBoard);

  const plankGeo = track(new THREE.BoxGeometry(1.88, 0.06, 0.44));
  [-0.9, -0.3, 0.3, 0.9].forEach((py) => {
    const plank = new THREE.Mesh(plankGeo, shelfWoodMat);
    plank.position.y = py;
    shelfUnit.add(plank);
  });

  // Top Shelf: VHS Tapes + Cartridges
  let cursorX = -0.82;
  const vhsGeo = track(new THREE.BoxGeometry(0.085, 0.46, 0.28));
  const vhsSpineGeo = track(new THREE.BoxGeometry(0.087, 0.38, 0.02));
  for (let i = 0; i < 6; i++) {
    const vhs = new THREE.Mesh(vhsGeo, darkPlasticMat);
    const spineMat = track(
      new THREE.MeshStandardMaterial({ color: spineColors[i % spineColors.length], roughness: 0.4 })
    );
    const spine = new THREE.Mesh(vhsSpineGeo, spineMat);
    spine.position.z = 0.135;
    const item = new THREE.Group();
    item.add(vhs, spine);
    item.position.set(cursorX, 0.56, 0.02);
    shelfUnit.add(item);
    cursorX += 0.1;
  }

  cursorX += 0.08;
  const shelfCartGeo = track(new THREE.BoxGeometry(0.075, 0.34, 0.26));
  [0x94a3b8, 0xfacc15, 0xef4444, 0x3b82f6, 0x64748b].forEach((hex) => {
    const cartMat = track(new THREE.MeshStandardMaterial({ color: hex, roughness: 0.45 }));
    const cart = new THREE.Mesh(shelfCartGeo, cartMat);
    cart.position.set(cursorX, 0.5, 0.02);
    shelfUnit.add(cart);
    cursorX += 0.095;
  });

  // Middle Shelf: DVDs & Blu-Rays
  cursorX = -0.83;
  for (let i = 0; i < 16; i++) {
    const isBluRay = i >= 9;
    const height = isBluRay ? 0.41 : 0.45;
    const dvd = new THREE.Group();
    const shellMat = track(
      new THREE.MeshStandardMaterial({ color: isBluRay ? 0x0284c7 : 0x18181b, roughness: 0.35 })
    );
    const shell = new THREE.Mesh(track(new THREE.BoxGeometry(0.055, height, 0.28)), shellMat);
    const spineMat = track(
      new THREE.MeshStandardMaterial({ color: spineColors[(i * 3) % spineColors.length], roughness: 0.35 })
    );
    const spine = new THREE.Mesh(track(new THREE.BoxGeometry(0.057, height - 0.06, 0.015)), spineMat);
    spine.position.z = 0.136;
    dvd.add(shell, spine);
    dvd.position.set(cursorX, -0.27 + height / 2, 0.02);
    shelfUnit.add(dvd);
    cursorX += 0.072;
  }

  // Bottom Shelf: Cassette Cases + Face-out Cassette
  cursorX = -0.82;
  const cassetteCaseGeo = track(new THREE.BoxGeometry(0.05, 0.28, 0.2));
  for (let i = 0; i < 9; i++) {
    const cCase = new THREE.Mesh(cassetteCaseGeo, clearAcrylicMat);
    cCase.position.set(cursorX, -0.73, 0.04);
    shelfUnit.add(cCase);
    cursorX += 0.068;
  }

  const shelfCassette = makeCassetteMesh(0xfacc15);
  shelfCassette.position.set(0.55, -0.74, 0.1);
  shelfCassette.rotation.set(-0.22, -0.25, 0);
  shelfUnit.add(shelfCassette);
  group.add(shelfUnit);

  // 2. Orbiting Floating Physical Media (VHS, Cartridges, Cassettes, Optical Discs)
  const floaters = [];

  const disc1 = new THREE.Mesh(track(new THREE.RingGeometry(0.06, 0.21, 32)), orbitDiscMat);
  const disc2 = new THREE.Mesh(track(new THREE.RingGeometry(0.05, 0.18, 32)), orbitDiscMat);

  const floaterConfigs = [
    { mesh: makeVhsMesh(0xec4899), x: -1.08, y: 0.45, z: 0.32, spin: 0.8, phase: 0.2 },
    { mesh: makeCartridgeMesh(0xfacc15, 0xef4444), x: 1.06, y: 0.48, z: 0.3, spin: -0.9, phase: 1.4 },
    { mesh: makeCassetteMesh(0x38bdf8), x: -1.04, y: -0.38, z: 0.36, spin: 1.1, phase: 2.6 },
    { mesh: makeCartridgeMesh(0x94a3b8, 0x3b82f6), x: 1.08, y: -0.42, z: 0.34, spin: -0.75, phase: 3.8 },
    { mesh: disc1, x: 0.96, y: 0.04, z: 0.42, spin: 1.6, phase: 4.9, isDisc: true },
    { mesh: disc2, x: -0.96, y: 0.06, z: 0.42, spin: -1.8, phase: 5.7, isDisc: true },
  ];

  floaterConfigs.forEach((cfg) => {
    cfg.mesh.position.set(cfg.x, cfg.y, cfg.z);
    group.add(cfg.mesh);
    floaters.push(cfg);
  });

  // Extra dense orbit of floating VHS tapes, cartridges, cassettes & optical discs
  const extraMedia = [
    { mesh: makeVhsMesh(0x38bdf8), x: -1.36, y: 0.72, z: -0.1, spin: -0.7, phase: 0.5 },
    { mesh: makeVhsMesh(0xfacc15), x: 1.38, y: 0.75, z: -0.15, spin: 0.85, phase: 1.9 },
    { mesh: makeVhsMesh(0xa855f7), x: -1.42, y: -0.18, z: -0.18, spin: 0.65, phase: 3.1 },
    { mesh: makeVhsMesh(0xf97316), x: 1.4, y: -0.68, z: 0.05, spin: -0.9, phase: 4.4 },
    { mesh: makeCartridgeMesh(0xef4444, 0xfef08a), x: -0.78, y: 0.96, z: 0.18, spin: 1.0, phase: 0.9 },
    { mesh: makeCartridgeMesh(0x10b981, 0xf8fafc), x: 0.76, y: 0.98, z: 0.16, spin: -1.05, phase: 2.3 },
    { mesh: makeCartridgeMesh(0x3b82f6, 0xfacc15), x: -1.34, y: -0.74, z: 0.08, spin: 0.8, phase: 3.7 },
    { mesh: makeCartridgeMesh(0x64748b, 0xec4899), x: 1.36, y: 0.24, z: -0.12, spin: -0.85, phase: 5.1 },
    { mesh: makeCassetteMesh(0xef4444), x: -0.32, y: 1.02, z: 0.24, spin: -1.15, phase: 1.2 },
    { mesh: makeCassetteMesh(0x10b981), x: 0.34, y: 1.0, z: 0.22, spin: 1.1, phase: 2.8 },
    { mesh: makeCassetteMesh(0xf97316), x: -0.72, y: -0.96, z: 0.22, spin: 0.95, phase: 4.0 },
    { mesh: makeCassetteMesh(0xe879f9), x: 0.72, y: -0.95, z: 0.24, spin: -1.0, phase: 5.5 },
    {
      mesh: new THREE.Mesh(track(new THREE.RingGeometry(0.05, 0.17, 32)), orbitDiscMat),
      x: -1.24,
      y: 0.26,
      z: 0.38,
      spin: 1.7,
      phase: 0.7,
      isDisc: true,
    },
    {
      mesh: new THREE.Mesh(track(new THREE.RingGeometry(0.05, 0.16, 32)), orbitDiscMat),
      x: 1.24,
      y: -0.18,
      z: 0.4,
      spin: -1.9,
      phase: 3.3,
      isDisc: true,
    },
    {
      mesh: new THREE.Mesh(track(new THREE.RingGeometry(0.04, 0.15, 32)), orbitDiscMat),
      x: 0.02,
      y: 1.06,
      z: 0.32,
      spin: 2.0,
      phase: 4.6,
      isDisc: true,
    },
  ];

  extraMedia.forEach((cfg) => {
    cfg.mesh.scale.setScalar(0.86);
    cfg.mesh.position.set(cfg.x, cfg.y, cfg.z);
    group.add(cfg.mesh);
    floaters.push(cfg);
  });

  // Additional floating physical copies circling around the shelf perimeter
  const moreFloatingCopies = [
    { mesh: makeVhsMesh(0x10b981), x: -1.56, y: 0.42, z: 0.14, spin: 0.75, phase: 0.4 },
    { mesh: makeVhsMesh(0xf43f5e), x: 1.58, y: 0.48, z: 0.12, spin: -0.82, phase: 1.6 },
    { mesh: makeCartridgeMesh(0xa855f7, 0x38bdf8), x: -1.12, y: 1.14, z: 0.06, spin: 0.95, phase: 2.4 },
    { mesh: makeCartridgeMesh(0xf97316, 0x4ade80), x: 1.14, y: 1.12, z: 0.08, spin: -0.92, phase: 3.5 },
    { mesh: makeCassetteMesh(0xfacc15), x: -1.52, y: -0.48, z: 0.18, spin: 1.05, phase: 4.2 },
    { mesh: makeCassetteMesh(0x38bdf8), x: 1.54, y: -0.44, z: 0.2, spin: -1.08, phase: 5.0 },
    {
      mesh: new THREE.Mesh(track(new THREE.RingGeometry(0.05, 0.16, 32)), orbitDiscMat),
      x: -0.42,
      y: 1.24,
      z: 0.26,
      spin: 1.85,
      phase: 1.1,
      isDisc: true,
    },
    {
      mesh: new THREE.Mesh(track(new THREE.RingGeometry(0.05, 0.16, 32)), orbitDiscMat),
      x: 0.46,
      y: 1.22,
      z: 0.28,
      spin: -1.75,
      phase: 2.9,
      isDisc: true,
    },
    {
      mesh: new THREE.Mesh(track(new THREE.RingGeometry(0.04, 0.15, 32)), orbitDiscMat),
      x: -1.18,
      y: -0.98,
      z: 0.3,
      spin: 2.05,
      phase: 5.8,
      isDisc: true,
    },
  ];

  moreFloatingCopies.forEach((cfg) => {
    cfg.mesh.scale.setScalar(0.82);
    cfg.mesh.position.set(cfg.x, cfg.y, cfg.z);
    group.add(cfg.mesh);
    floaters.push(cfg);
  });

  // --- Hard Copy Collector Stand & Physical Editions (Bottom, In Front of Shelf) ---
  const hardCopyDisplay = new THREE.Group();
  hardCopyDisplay.position.set(0, -0.92, 0.78);
  hardCopyDisplay.scale.setScalar(0.46);

  const casePlasticMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xe2e8f0,
      roughness: 0.14,
      metalness: 0.05,
      transmission: 0.72,
      transparent: true,
      opacity: 0.85,
      ior: 1.52,
    })
  );
  const darkTrayMat = track(
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.55, metalness: 0.1 })
  );
  const atomicPurpleMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0x7e22ce,
      roughness: 0.22,
      transmission: 0.58,
      transparent: true,
      opacity: 0.9,
      ior: 1.49,
    })
  );
  const tealCartMat = track(
    new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.42, metalness: 0.08 })
  );
  const goldPinMat = track(
    new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.25, metalness: 0.92 })
  );
  const paperManualMat = track(
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.75 })
  );
  const hardCopyDiscMat = track(
    new THREE.MeshStandardMaterial({
      map: track(createDiscTexture()),
      roughness: 0.15,
      metalness: 0.85,
      transparent: true,
      side: THREE.DoubleSide,
    })
  );

  // 3. Angled Acrylic Collector Display Stand
  const standBase = new THREE.Mesh(track(new THREE.BoxGeometry(2.35, 0.08, 1.35)), darkTrayMat);
  standBase.position.set(0, 0.04, 0.05);
  hardCopyDisplay.add(standBase);

  const standLip = new THREE.Mesh(track(new THREE.BoxGeometry(2.35, 0.12, 0.06)), casePlasticMat);
  standLip.position.set(0, 0.1, 0.69);
  hardCopyDisplay.add(standLip);

  // 4. Open Jewel Case with Glossy Cover & Instruction Booklet (Left)
  const jewelGroup = new THREE.Group();
  jewelGroup.position.set(-0.56, 0.68, -0.08);
  jewelGroup.rotation.set(-0.18, 0.24, 0);

  const backTray = new THREE.Mesh(track(new THREE.BoxGeometry(1.06, 0.96, 0.08)), darkTrayMat);
  const frontCover = new THREE.Mesh(track(new THREE.BoxGeometry(1.04, 0.94, 0.04)), casePlasticMat);
  frontCover.position.z = 0.06;

  const bookletArt = track(
    new THREE.MeshStandardMaterial({
      map: track(createCartridgeLabelTexture('CHRONO // 99', '#f43f5e', '#1e1b4b')),
      roughness: 0.45,
    })
  );
  const booklet = new THREE.Mesh(track(new THREE.BoxGeometry(0.96, 0.88, 0.03)), bookletArt);
  booklet.position.z = 0.025;

  jewelGroup.add(backTray, booklet, frontCover);
  hardCopyDisplay.add(jewelGroup);

  // 5. Floating Holographic Optical Disc Ejected Beside Case (Center-Right)
  const discGroup = new THREE.Group();
  discGroup.position.set(0.32, 0.92, 0.18);
  discGroup.rotation.set(-0.22, -0.18, 0.1);

  const discMesh = new THREE.Mesh(track(new THREE.RingGeometry(0.11, 0.56, 36)), hardCopyDiscMat);
  discGroup.add(discMesh);
  hardCopyDisplay.add(discGroup);

  // 6. Translucent Atomic-Purple Handheld Cartridge (Foreground Left)
  const handheldCart = new THREE.Group();
  handheldCart.position.set(-0.62, 0.34, 0.44);
  handheldCart.rotation.set(-0.32, 0.15, 0.04);

  const cartShell = new THREE.Mesh(track(new THREE.BoxGeometry(0.56, 0.64, 0.09)), atomicPurpleMat);
  const pocketLabelMat = track(
    new THREE.MeshStandardMaterial({
      map: track(createCartridgeLabelTexture('POCKET', '#38bdf8', '#311042')),
      roughness: 0.4,
    })
  );
  const cartSticker = new THREE.Mesh(track(new THREE.BoxGeometry(0.46, 0.38, 0.01)), pocketLabelMat);
  cartSticker.position.set(0, -0.04, 0.048);

  const goldContacts = new THREE.Mesh(track(new THREE.BoxGeometry(0.42, 0.06, 0.04)), goldPinMat);
  goldContacts.position.set(0, -0.29, 0);

  handheldCart.add(cartShell, cartSticker, goldContacts);
  hardCopyDisplay.add(handheldCart);

  // 7. Classic Console Cartridge & Thick Printed Manual (Foreground Right)
  const consoleCart = new THREE.Group();
  consoleCart.position.set(0.66, 0.44, 0.34);
  consoleCart.rotation.set(-0.26, -0.28, -0.05);

  const bigShell = new THREE.Mesh(track(new THREE.BoxGeometry(0.84, 0.62, 0.13)), tealCartMat);
  const arcadeLabelMat = track(
    new THREE.MeshStandardMaterial({
      map: track(createCartridgeLabelTexture('ARCADE 64', '#facc15', '#134e4a')),
      roughness: 0.45,
    })
  );
  const bigLabel = new THREE.Mesh(track(new THREE.BoxGeometry(0.68, 0.42, 0.01)), arcadeLabelMat);
  bigLabel.position.set(0, 0.02, 0.068);

  const manualPages = new THREE.Mesh(track(new THREE.BoxGeometry(0.76, 0.08, 0.52)), paperManualMat);
  manualPages.position.set(0.06, -0.32, 0.12);
  manualPages.rotation.x = 0.26;

  consoleCart.add(bigShell, bigLabel, manualPages);
  hardCopyDisplay.add(consoleCart);

  group.add(hardCopyDisplay);

  // --- Combined Lighting ---
  group.add(track(new THREE.AmbientLight(0xfef3c7, 0.85)));
  group.add(track(new THREE.HemisphereLight(0xf8fafc, 0x1e293b, 0.65)));

  const keyLight = track(new THREE.DirectionalLight(0xffffff, 1.75));
  keyLight.position.set(3, 4, 5);

  const rimLight = track(new THREE.DirectionalLight(0x38bdf8, 0.95));
  rimLight.position.set(-4, 2, 3);

  const holoRim = track(new THREE.PointLight(0x38bdf8, 2.8, 10, 1.3));
  holoRim.position.set(-1.2, 1.2, 1.6);

  group.add(keyLight, rimLight, holoRim);

  return {
    group,
    description:
      'A merged physical-ownership showcase with a bookcase, floating VHS tapes, cartridges, cassettes, and optical discs surrounding the shelf, plus a collector stand positioned low in front of the base.',
    background: 'radial-gradient(circle at 50% 35%, #334155 0%, #1e293b 55%, #090d16 100%)',
    update(t = 0, bounce = 0, spring = 0) {
      shelfUnit.rotation.y = Math.sin(t * 0.55) * 0.25;
      shelfUnit.position.y = Math.sin(t * 1.6) * 0.02 - bounce * 0.25;

      floaters.forEach((f) => {
        f.mesh.position.y = f.y + Math.sin(t * 1.9 + f.phase) * 0.07 - bounce * 0.25;
        if (f.isDisc) {
          f.mesh.rotation.z = t * f.spin;
          f.mesh.rotation.y = Math.sin(t * 1.2 + f.phase) * 0.35;
        } else {
          f.mesh.rotation.y = Math.sin(t * 0.9 + f.phase) * 0.45;
          f.mesh.rotation.z = Math.cos(t * 1.1 + f.phase) * 0.16;
        }
      });

      discMesh.rotation.z = t * 0.85 + bounce * 1.4;
      discGroup.position.y = 0.92 + Math.sin(t * 2.1) * 0.045 + bounce * 0.12;
      holoRim.intensity = 2.8 + Math.sin(t * 2.6) * 0.35 + bounce * 1.1;

      group.scale.setScalar(1 + spring * 0.2);
    },
    dispose() {
      disposables.forEach((d) => d.dispose?.());
    },
  };
}