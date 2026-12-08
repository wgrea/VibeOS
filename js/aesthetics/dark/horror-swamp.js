import * as THREE from 'three';

/**
 * Defines a Three.js scene module for a horror swamp:
 * murky bayou water, dense cypress trees, fallen logs, swaying swamp grass,
 * drifting will-o'-the-wisps, and a hulking ogre rising from the depths.
 */
export function createHorrorSwamp() {
  const group = new THREE.Group();

  // 1. Murky Bayou Water & Dark Submerged Bed
  const bedMat = new THREE.MeshStandardMaterial({
    color: 0x090d0a,
    roughness: 1.0,
  });
  const bogBed = new THREE.Mesh(new THREE.CylinderGeometry(1.24, 1.28, 0.12, 36), bedMat);
  bogBed.position.y = -0.64;
  group.add(bogBed);

  const waterMat = new THREE.MeshPhysicalMaterial({
    color: 0x064e3b,
    emissive: 0x022c22,
    emissiveIntensity: 0.38,
    roughness: 0.14,
    metalness: 0.05,
    clearcoat: 0.95,
    clearcoatRoughness: 0.1,
    transparent: true,
    opacity: 0.84,
  });
  const bog = new THREE.Mesh(new THREE.CylinderGeometry(1.26, 1.26, 0.08, 40), waterMat);
  bog.position.y = -0.45;
  group.add(bog);

  // 2. Dense Swamp Trees & Exposed Roots
  const barkMat = new THREE.MeshStandardMaterial({
    color: 0x1c1917,
    roughness: 0.95,
    flatShading: true,
  });
  const mossCanopyMat = new THREE.MeshStandardMaterial({
    color: 0x142b1c,
    emissive: 0x051109,
    emissiveIntensity: 0.2,
    roughness: 0.9,
    flatShading: true,
  });

  const treeSpecs = [
    { x: -0.92, z: -0.45, h: 1.55, r: 0.16, leanX: 0.08, leanZ: 0.06 },
    { x: -0.56, z: -0.88, h: 1.72, r: 0.19, leanX: 0.05, leanZ: 0.09 },
    { x: -0.05, z: -1.04, h: 1.48, r: 0.15, leanX: -0.02, leanZ: 0.08 },
    { x: 0.48, z: -0.92, h: 1.66, r: 0.18, leanX: -0.07, leanZ: 0.07 },
    { x: 0.94, z: -0.48, h: 1.42, r: 0.15, leanX: -0.09, leanZ: 0.04 },
    { x: -1.05, z: 0.12, h: 1.32, r: 0.14, leanX: 0.1, leanZ: -0.02 },
    { x: 1.04, z: 0.14, h: 1.38, r: 0.14, leanX: -0.1, leanZ: -0.03 },
    { x: -0.78, z: 0.68, h: 1.18, r: 0.12, leanX: 0.08, leanZ: -0.07 },
    { x: 0.82, z: 0.64, h: 1.24, r: 0.13, leanX: -0.08, leanZ: -0.06 },
    { x: -0.42, z: -0.25, h: 1.35, r: 0.13, leanX: 0.06, leanZ: 0.04 },
    { x: 0.52, z: -0.22, h: 1.22, r: 0.12, leanX: -0.07, leanZ: 0.03 },
  ];

  const rootGeo = new THREE.CylinderGeometry(0.02, 0.05, 0.36, 5);
  const foliageGeo = new THREE.ConeGeometry(0.36, 0.62, 6);

  treeSpecs.forEach((spec, idx) => {
    const trunk = new THREE.Mesh(new THREE.ConeGeometry(spec.r, spec.h, 7), barkMat);
    const baseY = -0.46 + spec.h * 0.42;
    trunk.position.set(spec.x, baseY, spec.z);
    trunk.rotation.set(spec.leanZ, idx * 0.7, spec.leanX);
    group.add(trunk);

    // Sparse hanging swamp-tree foliage clusters on taller/outer trees
    if (idx % 2 === 0 || spec.h > 1.45) {
      const crown = new THREE.Mesh(foliageGeo, mossCanopyMat);
      crown.position.set(
        spec.x + spec.leanX * 0.6,
        baseY + spec.h * 0.46,
        spec.z + spec.leanZ * 0.6
      );
      crown.scale.set(0.85 + (idx % 3) * 0.15, 0.8, 0.85 + ((idx + 1) % 3) * 0.15);
      group.add(crown);
    }

    // Flared surface roots gripping the bog
    for (let r = 0; r < 2; r++) {
      const angle = idx * 1.1 + r * Math.PI * 0.85;
      const root = new THREE.Mesh(rootGeo, barkMat);
      root.position.set(
        spec.x + Math.cos(angle) * (spec.r * 1.15),
        -0.42,
        spec.z + Math.sin(angle) * (spec.r * 1.15)
      );
      root.rotation.set(Math.sin(angle) * 0.55, angle, -Math.cos(angle) * 0.55);
      group.add(root);
    }
  });

  // 3. Fallen & Drifting Swamp Logs
  const logMat = new THREE.MeshStandardMaterial({
    color: 0x292524,
    roughness: 0.92,
    flatShading: true,
  });

  const logSpecs = [
    { x: -0.68, y: -0.43, z: 0.42, len: 0.72, rad: 0.085, rx: 0.06, ry: 0.55, rz: 1.52 },
    { x: 0.64, y: -0.42, z: -0.48, len: 0.84, rad: 0.095, rx: -0.05, ry: -0.42, rz: 1.55 },
    { x: -0.22, y: -0.44, z: 0.88, len: 0.65, rad: 0.075, rx: 0.04, ry: 1.25, rz: 1.54 },
    { x: 0.34, y: -0.43, z: 0.76, len: 0.58, rad: 0.07, rx: -0.03, ry: -0.85, rz: 1.56 },
    { x: -0.88, y: -0.41, z: -0.14, len: 0.62, rad: 0.08, rx: 0.08, ry: 0.2, rz: 1.48 },
    { x: 0.86, y: -0.42, z: 0.38, len: 0.55, rad: 0.072, rx: -0.04, ry: 1.85, rz: 1.53 },
  ];

  const logs = [];
  logSpecs.forEach((cfg, i) => {
    const logMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(cfg.rad * 0.88, cfg.rad, cfg.len, 8),
      logMat
    );
    logMesh.position.set(cfg.x, cfg.y, cfg.z);
    logMesh.rotation.set(cfg.rx, cfg.ry, cfg.rz);
    group.add(logMesh);
    logs.push({ mesh: logMesh, baseY: cfg.y, phase: i * 1.15 });
  });

  // 4. Swamp Grass Blades & Marsh Reeds
  const grassMat = new THREE.MeshStandardMaterial({
    color: 0x3f6212,
    emissive: 0x1a2e05,
    emissiveIntensity: 0.2,
    roughness: 0.75,
    side: THREE.DoubleSide,
  });
  const reedMat = new THREE.MeshStandardMaterial({
    color: 0x4d7c0f,
    roughness: 0.7,
    side: THREE.DoubleSide,
  });

  const bladeGeo = new THREE.ConeGeometry(0.022, 0.24, 4);
  bladeGeo.translate(0, 0.12, 0); // Pivot from bottom base so blades sway naturally

  const grassBlades = [];
  const totalBlades = 96;
  for (let i = 0; i < totalBlades; i++) {
    // Cluster blades along the bog rim, around logs, and near tree bases
    const clusterSeed = i % 12;
    let bx;
    let bz;
    let by = -0.45;

    if (clusterSeed < 6) {
      const log = logSpecs[clusterSeed];
      const spreadAngle = (i * 2.39996) % (Math.PI * 2);
      const dist = 0.08 + ((i * 7) % 10) * 0.018;
      bx = log.x + Math.cos(spreadAngle) * dist;
      bz = log.z + Math.sin(spreadAngle) * dist;
      by = log.y + log.rad * 0.45;
    } else {
      const ringAngle = (i * 2.39996) % (Math.PI * 2);
      const radius = 0.72 + ((i * 13) % 10) * 0.048;
      bx = Math.cos(ringAngle) * radius;
      bz = Math.sin(ringAngle) * radius;
    }

    const blade = new THREE.Mesh(bladeGeo, i % 3 === 0 ? reedMat : grassMat);
    const hScale = 0.7 + ((i * 11) % 7) * 0.14;
    blade.position.set(bx, by, bz);
    blade.scale.set(0.85, hScale, 0.85);
    blade.rotation.set(
      (((i * 5) % 9) - 4) * 0.05,
      i * 0.9,
      (((i * 3) % 9) - 4) * 0.05
    );
    group.add(blade);
    grassBlades.push({
      mesh: blade,
      baseRotZ: blade.rotation.z,
      baseRotX: blade.rotation.x,
      phase: i * 0.43,
    });
  }

  // 5. Classic Hulking Ogre Rising From the Swamp
  const ogreRoot = new THREE.Group();
  const ogreRestY = -0.82;
  ogreRoot.position.set(0, ogreRestY, 0.04);
  group.add(ogreRoot);

  const ogreSkinMat = new THREE.MeshStandardMaterial({
    color: 0x3b5936,
    emissive: 0x0d1a0b,
    emissiveIntensity: 0.22,
    roughness: 0.76,
    flatShading: true,
  });

  const ogreHideMat = new THREE.MeshStandardMaterial({
    color: 0x3f2e21,
    roughness: 0.88,
    flatShading: true,
  });

  const ogreMetalMat = new THREE.MeshStandardMaterial({
    color: 0x27272a,
    roughness: 0.58,
    metalness: 0.5,
    flatShading: true,
  });

  const glowingEyeMat = new THREE.MeshBasicMaterial({ color: 0xfacc15 });
  const tuskMat = new THREE.MeshStandardMaterial({
    color: 0xe7e5e4,
    roughness: 0.35,
  });

  // Barrel-chested, slightly hunched ogre torso + potbelly
  const chest = new THREE.Mesh(new THREE.DodecahedronGeometry(0.45, 1), ogreSkinMat);
  chest.scale.set(1.26, 0.98, 0.95);
  chest.position.set(0, 0.2, 0.02);
  ogreRoot.add(chest);

  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.41, 14, 12), ogreSkinMat);
  belly.scale.set(1.12, 0.92, 1.05);
  belly.position.set(0, -0.06, 0.08);
  ogreRoot.add(belly);

  // Ragged hide belt & iron buckle around waist
  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.43, 0.45, 0.11, 10), ogreHideMat);
  belt.position.set(0, -0.18, 0.06);
  ogreRoot.add(belt);

  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.11, 0.05), ogreMetalMat);
  buckle.position.set(0, -0.18, 0.48);
  ogreRoot.add(buckle);

  // Heavy muscular shoulders & thick ogre arms with big fists
  const shoulderGeo = new THREE.SphereGeometry(0.21, 10, 10);
  const leftShoulder = new THREE.Mesh(shoulderGeo, ogreSkinMat);
  leftShoulder.scale.set(1.15, 0.95, 1.0);
  leftShoulder.position.set(-0.54, 0.34, 0.02);

  const rightShoulder = new THREE.Mesh(shoulderGeo, ogreSkinMat);
  rightShoulder.scale.set(1.15, 0.95, 1.0);
  rightShoulder.position.set(0.54, 0.34, 0.02);
  ogreRoot.add(leftShoulder, rightShoulder);

  const upperArmGeo = new THREE.CylinderGeometry(0.135, 0.155, 0.42, 8);
  const forearmGeo = new THREE.CylinderGeometry(0.15, 0.125, 0.38, 8);
  const fistGeo = new THREE.DodecahedronGeometry(0.145, 0);

  const leftArmGroup = new THREE.Group();
  leftArmGroup.position.set(-0.6, 0.24, 0.06);
  const leftUpper = new THREE.Mesh(upperArmGeo, ogreSkinMat);
  leftUpper.position.set(0, -0.16, 0.04);
  leftUpper.rotation.x = 0.25;
  const leftFore = new THREE.Mesh(forearmGeo, ogreSkinMat);
  leftFore.position.set(0.03, -0.44, 0.16);
  leftFore.rotation.x = -0.35;
  const leftFist = new THREE.Mesh(fistGeo, ogreSkinMat);
  leftFist.position.set(0.05, -0.62, 0.24);
  leftArmGroup.add(leftUpper, leftFore, leftFist);

  const rightArmGroup = new THREE.Group();
  rightArmGroup.position.set(0.6, 0.24, 0.06);
  const rightUpper = new THREE.Mesh(upperArmGeo, ogreSkinMat);
  rightUpper.position.set(0, -0.16, 0.04);
  rightUpper.rotation.x = 0.25;
  const rightFore = new THREE.Mesh(forearmGeo, ogreSkinMat);
  rightFore.position.set(-0.03, -0.44, 0.16);
  rightFore.rotation.x = -0.35;
  const rightFist = new THREE.Mesh(fistGeo, ogreSkinMat);
  rightFist.position.set(-0.05, -0.62, 0.24);
  rightArmGroup.add(rightUpper, rightFore, rightFist);

  ogreRoot.add(leftArmGroup, rightArmGroup);

  // Classic ogre head: broad jaw, protruding ears, heavy brow, bulbous nose, underbite tusks
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.62, 0.11);
  ogreRoot.add(headGroup);

  const cranium = new THREE.Mesh(new THREE.SphereGeometry(0.29, 14, 12), ogreSkinMat);
  cranium.scale.set(1.14, 0.96, 1.04);
  headGroup.add(cranium);

  // Pointy/chunky ogre ears sticking out to the sides
  const earGeo = new THREE.ConeGeometry(0.075, 0.2, 5);
  const leftEar = new THREE.Mesh(earGeo, ogreSkinMat);
  leftEar.position.set(-0.34, 0.03, -0.02);
  leftEar.rotation.z = Math.PI * 0.44;

  const rightEar = new THREE.Mesh(earGeo, ogreSkinMat);
  rightEar.position.set(0.34, 0.03, -0.02);
  rightEar.rotation.z = -Math.PI * 0.44;
  headGroup.add(leftEar, rightEar);

  // Heavy scowling brow ridge
  const brow = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.085, 0.15), ogreSkinMat);
  brow.position.set(0, 0.075, 0.22);
  brow.rotation.x = 0.22;
  headGroup.add(brow);

  // Eyes tucked beneath the brow
  const eyeGeo = new THREE.SphereGeometry(0.032, 10, 10);
  const leftEye = new THREE.Mesh(eyeGeo, glowingEyeMat);
  leftEye.position.set(-0.105, 0.025, 0.24);

  const rightEye = new THREE.Mesh(eyeGeo, glowingEyeMat);
  rightEye.position.set(0.105, 0.025, 0.24);
  headGroup.add(leftEye, rightEye);

  // Big bulbous ogre nose
  const nose = new THREE.Mesh(new THREE.DodecahedronGeometry(0.095, 1), ogreSkinMat);
  nose.scale.set(1.15, 0.95, 1.25);
  nose.position.set(0, -0.015, 0.31);
  headGroup.add(nose);

  // Heavy lower jaw & jutting lower tusks
  const jaw = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.12, 0.32), ogreSkinMat);
  jaw.position.set(0, -0.19, 0.09);
  headGroup.add(jaw);

  const tuskGeo = new THREE.ConeGeometry(0.032, 0.14, 6);
  const leftTusk = new THREE.Mesh(tuskGeo, tuskMat);
  leftTusk.position.set(-0.115, -0.105, 0.235);
  leftTusk.rotation.set(Math.PI - 0.12, 0, -0.08);

  const rightTusk = new THREE.Mesh(tuskGeo, tuskMat);
  rightTusk.position.set(0.115, -0.105, 0.235);
  rightTusk.rotation.set(Math.PI - 0.12, 0, 0.08);
  headGroup.add(leftTusk, rightTusk);

  // 6. Eerie Will-o'-the-Wisp Marsh Lights
  const wispMat = new THREE.MeshBasicMaterial({ color: 0xa3e635 });
  const wisps = [];
  const wispGeo = new THREE.SphereGeometry(0.045, 10, 10);
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    const wisp = new THREE.Mesh(wispGeo, wispMat);
    wisp.position.set(Math.cos(a) * 0.85, -0.1, Math.sin(a) * 0.85);
    group.add(wisp);
    wisps.push({ mesh: wisp, angle: a, phase: i * 0.9 });
  }

  return {
    group,
    description:
      'Blackwater bayous, dense cypress trees, fallen logs, swaying marsh grass, will-o’-the-wisps, and a hulking ogre rising from the depths.',
    background: 'radial-gradient(circle at 50% 40%, #14532d 0%, #052e16 55%, #030712 100%)',
    update(t, bounce, spring) {
      // Ogre rises out of the swamp water and sinks back down
      const surge = Math.sin(t * 1.15);
      const riseAmount = (surge * 0.5 + 0.5) * 0.68;
      ogreRoot.position.y = ogreRestY + riseAmount - bounce * 0.03 + Math.max(0, spring) * 0.14;
      ogreRoot.rotation.y = Math.sin(t * 0.65) * 0.28;
      ogreRoot.rotation.x = 0.08 + Math.max(0, surge) * 0.11;

      // Head tilt, jaw snarl, and heavy arm swing
      headGroup.rotation.x = -Math.max(0, surge) * 0.15;
      jaw.position.y = -0.19 - Math.max(0, surge) * 0.035;
      leftArmGroup.rotation.x = surge * 0.22;
      rightArmGroup.rotation.x = -surge * 0.22;

      // Logs bob slightly in the bog
      logs.forEach((l) => {
        l.mesh.position.y = l.baseY + Math.sin(t * 1.35 + l.phase) * 0.015;
      });

      // Grass blades sway in the marsh breeze
      grassBlades.forEach((g) => {
        g.mesh.rotation.z = g.baseRotZ + Math.sin(t * 2.1 + g.phase) * 0.12;
        g.mesh.rotation.x = g.baseRotX + Math.cos(t * 1.7 + g.phase) * 0.08;
      });

      // Will-o'-the-wisps drift around the swamp
      wisps.forEach((w) => {
        const a = w.angle + t * 0.28;
        w.mesh.position.x = Math.cos(a) * 0.85;
        w.mesh.position.z = Math.sin(a) * 0.85;
        w.mesh.position.y = -0.05 + Math.sin(t * 1.7 + w.phase) * 0.22;
      });

      group.scale.setScalar(1 + spring * 0.18);
    },
  };
}