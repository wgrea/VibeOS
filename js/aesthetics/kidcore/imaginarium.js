// js/aesthetics/kidcore/imaginarium.js
import * as THREE from 'three';

export function createImaginarium() {
  const group = new THREE.Group();

  // =========================================================================
  // PROCEDURAL GIFT-SHOP COUNTER TILE TEXTURE
  // =========================================================================
  function createStarTileTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#fef3c7';
    ctx.fillRect(0, 0, 256, 256);

    const half = 128;
    const squares = [
      [0, 0, '#ddd6fe'],
      [half, 0, '#a7f3d0'],
      [0, half, '#fbcfe8'],
      [half, half, '#bae6fd'],
    ];

    squares.forEach(([x, y, fill]) => {
      ctx.fillStyle = fill;
      ctx.fillRect(x + 4, y + 4, half - 8, half - 8);

      ctx.strokeStyle = '#8b5cf6';
      ctx.lineWidth = 3;
      ctx.strokeRect(x + 4, y + 4, half - 8, half - 8);

      const cx = x + half / 2;
      const cy = y + half / 2;
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.moveTo(cx, cy - 22);
      ctx.lineTo(cx + 22, cy);
      ctx.lineTo(cx, cy + 22);
      ctx.lineTo(cx - 22, cy);
      ctx.closePath();
      ctx.fill();
    });

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(4, 2);
    return tex;
  }

  // Materials
  const counterTileMat = new THREE.MeshPhysicalMaterial({
    map: createStarTileTexture(),
    roughness: 0.22,
    clearcoat: 0.7,
  });

  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    metalness: 0.78,
    roughness: 0.18,
  });

  const violetMat = new THREE.MeshPhysicalMaterial({
    color: 0x8b5cf6,
    emissive: 0x6d28d9,
    emissiveIntensity: 0.35,
    roughness: 0.12,
    clearcoat: 1.0,
  });

  const mintMat = new THREE.MeshPhysicalMaterial({
    color: 0x34d399,
    roughness: 0.22,
    clearcoat: 0.75,
  });

  const coralMat = new THREE.MeshPhysicalMaterial({
    color: 0xf43f5e,
    roughness: 0.2,
    clearcoat: 0.85,
  });

  const skyMat = new THREE.MeshPhysicalMaterial({
    color: 0x38bdf8,
    roughness: 0.18,
    clearcoat: 0.85,
  });

  const plumMat = new THREE.MeshStandardMaterial({
    color: 0x4c1d95,
    metalness: 0.35,
    roughness: 0.4,
  });

  // Subtle local lights so metallic & clearcoat surfaces read clearly without a wall
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.85);
  const keyLight = new THREE.DirectionalLight(0xfef9c3, 1.1);
  keyLight.position.set(1.6, 3.2, 2.4);
  const rimLight = new THREE.DirectionalLight(0xc4b5fd, 0.65);
  rimLight.position.set(-2.2, 1.5, -1.8);
  group.add(ambientLight, keyLight, rimLight);

  // =========================================================================
  // 1. OPEN GIFT COUNTER & TABLETOP PROPS (NO BACK WALL)
  // =========================================================================
  const shopView = new THREE.Group();
  group.add(shopView);

  const counterSlab = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.09, 1.35), counterTileMat);
  counterSlab.position.set(0, -0.78, 0);
  shopView.add(counterSlab);

  // Stepped pedestal & brass cradle under the discovery toy
  const pedestalBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.56, 0.64, 0.08, 32),
    plumMat
  );
  pedestalBase.position.set(0, -0.695, 0.04);

  const pedestalTrim = new THREE.Mesh(
    new THREE.CylinderGeometry(0.42, 0.48, 0.05, 32),
    goldMat
  );
  pedestalTrim.position.set(0, -0.63, 0.04);

  const cradleStem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.025, 0.04, 0.16, 14),
    goldMat
  );
  cradleStem.position.set(0, -0.54, 0.04);

  const cradleArc = new THREE.Mesh(
    new THREE.TorusGeometry(0.52, 0.024, 12, 32, Math.PI),
    goldMat
  );
  cradleArc.position.set(0, -0.44, 0.04);
  cradleArc.rotation.z = Math.PI;

  shopView.add(pedestalBase, pedestalTrim, cradleStem, cradleArc);

  // Left trinket dish with prism & sky marble
  const trayGroup = new THREE.Group();
  trayGroup.position.set(-0.82, -0.7, 0.26);
  trayGroup.rotation.y = 0.25;

  const trayFloor = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.04, 0.34), mintMat);
  const trayRimFront = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.04, 0.03), mintMat);
  trayRimFront.position.set(0, 0.03, 0.155);
  const trayRimBack = trayRimFront.clone();
  trayRimBack.position.z = -0.155;
  const trayRimLeft = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.04, 0.34), mintMat);
  trayRimLeft.position.set(-0.215, 0.03, 0);
  const trayRimRight = trayRimLeft.clone();
  trayRimRight.position.x = 0.215;

  const miniPrism = new THREE.Mesh(new THREE.OctahedronGeometry(0.13, 0), violetMat);
  miniPrism.position.set(-0.07, 0.13, -0.02);

  const miniOrb = new THREE.Mesh(new THREE.SphereGeometry(0.085, 18, 18), skyMat);
  miniOrb.position.set(0.1, 0.1, 0.04);

  trayGroup.add(trayFloor, trayRimFront, trayRimBack, trayRimLeft, trayRimRight, miniPrism, miniOrb);
  shopView.add(trayGroup);

  // Right wrapped gift box with cross ribbons & bow
  const giftGroup = new THREE.Group();
  giftGroup.position.set(0.8, -0.62, 0.24);
  giftGroup.rotation.y = -0.22;

  const giftBox = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.22, 0.28), coralMat);
  const ribbonX = new THREE.Mesh(new THREE.BoxGeometry(0.295, 0.235, 0.045), goldMat);
  const ribbonZ = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.235, 0.295), goldMat);
  const bowLeft = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 12), goldMat);
  bowLeft.scale.set(1.3, 0.7, 0.8);
  bowLeft.position.set(-0.04, 0.135, 0);
  const bowRight = bowLeft.clone();
  bowRight.position.x = 0.04;

  giftGroup.add(giftBox, ribbonX, ribbonZ, bowLeft, bowRight);
  shopView.add(giftGroup);

  // =========================================================================
  // 2. HERO DISCOVERY TOY: NESTED ARMILLARY & ORBITING MARBLES
  // =========================================================================
  const toyStage = new THREE.Group();
  toyStage.position.set(0, 0.12, 0.04);
  shopView.add(toyStage);

  const gimbal = new THREE.Group();
  const outerRing = new THREE.Mesh(new THREE.TorusGeometry(0.84, 0.038, 16, 52), goldMat);
  const meridianRing = new THREE.Mesh(new THREE.TorusGeometry(0.7, 0.032, 16, 44), goldMat);
  meridianRing.rotation.y = Math.PI / 2;
  const innerRing = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.04, 16, 44), mintMat);

  const pinGeo = new THREE.CylinderGeometry(0.02, 0.02, 0.26, 12);
  const topPin = new THREE.Mesh(pinGeo, goldMat);
  topPin.position.y = 0.68;
  const bottomPin = new THREE.Mesh(pinGeo, goldMat);
  bottomPin.position.y = -0.68;

  const corePrism = new THREE.Mesh(new THREE.IcosahedronGeometry(0.31, 0), violetMat);
  gimbal.add(outerRing, meridianRing, innerRing, topPin, bottomPin, corePrism);
  toyStage.add(gimbal);

  const marbleData = [
    { mat: coralMat, radius: 1.04, speed: 0.9, offset: 0, yAmp: 0.15 },
    { mat: skyMat, radius: 1.04, speed: 0.9, offset: Math.PI, yAmp: -0.15 },
    { mat: goldMat, radius: 0.96, speed: -1.15, offset: Math.PI / 2, yAmp: 0.12 },
  ];

  const marbles = marbleData.map((cfg) => {
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(0.088, 18, 18), cfg.mat);
    toyStage.add(mesh);
    return { mesh, ...cfg };
  });

  return {
    group,
    description:
      'A freestanding kidcore discovery counter without a rear wall—featuring pastel diamond-tile decking, a stepped pedestal and brass cradle, a rimmed trinket dish, a ribboned gift box, and a spinning brass armillary gyroscope with orbiting marbles.',
    background: 'radial-gradient(circle at 50% 35%, #ddd6fe 0%, #8b5cf6 48%, #1e1b4b 100%)',
    update(t, bounce, spring) {
      shopView.rotation.y = Math.sin(t * 0.45) * 0.24;

      outerRing.rotation.x = t * 0.55;
      outerRing.rotation.y = t * 0.35;
      meridianRing.rotation.z = t * 0.45;
      meridianRing.rotation.x = Math.sin(t * 0.6) * 0.4;
      innerRing.rotation.y = -t * 0.95;
      innerRing.rotation.z = t * 0.5;

      corePrism.rotation.y = t * 1.25;
      corePrism.rotation.x = Math.sin(t * 1.4) * 0.45;
      miniPrism.rotation.y = t * 0.9;

      marbles.forEach((m, idx) => {
        const angle = t * m.speed + m.offset;
        m.mesh.position.x = Math.cos(angle) * m.radius;
        m.mesh.position.z = Math.sin(angle) * m.radius;
        m.mesh.position.y = Math.sin(t * 1.8 + idx) * m.yAmp;
      });

      group.scale.setScalar(1 + spring * 0.25);
    },
  };
}