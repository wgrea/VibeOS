// js/aesthetics/webcore/poolcore/props.js
import * as THREE from 'three';

function createPalmTree() {
  const palm = new THREE.Group();

  // Pink Ceramic Planter Pot + Rim + Dark Soil Disc
  const potMat = new THREE.MeshPhysicalMaterial({
    color: 0xf472b6,
    roughness: 0.18,
    clearcoat: 0.6,
  });
  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.42, 0.65, 20), potMat);
  pot.position.y = 0.325;
  palm.add(pot);

  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.54, 0.045, 10, 24), potMat);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.64;
  palm.add(rim);

  const soil = new THREE.Mesh(
    new THREE.CircleGeometry(0.51, 20),
    new THREE.MeshStandardMaterial({ color: 0x3f2e21, roughness: 0.95 })
  );
  soil.rotation.x = -Math.PI / 2;
  soil.position.y = 0.62;
  palm.add(soil);

  // Curved Trunk
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.85 });
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.6, 0),
    new THREE.Vector3(0.12, 1.5, 0.06),
    new THREE.Vector3(-0.05, 2.5, -0.05),
    new THREE.Vector3(0.08, 3.4, 0.04),
  ]);
  const trunk = new THREE.Mesh(new THREE.TubeGeometry(curve, 14, 0.11, 10, false), trunkMat);
  palm.add(trunk);

  // Arching Multi-Segment Liminal Green Fronds
  const frondMat = new THREE.MeshStandardMaterial({
    color: 0x34d399,
    roughness: 0.38,
    side: THREE.DoubleSide,
  });

  const frondCount = 8;
  for (let i = 0; i < frondCount; i++) {
    const angle = (i / frondCount) * Math.PI * 2;
    const frondPivot = new THREE.Group();
    frondPivot.position.set(0.08, 3.36, 0.04);
    frondPivot.rotation.y = angle;

    // Inner rising segment
    const innerBlade = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.42), frondMat);
    innerBlade.rotation.x = -Math.PI / 2;
    innerBlade.rotation.y = 0.22;
    innerBlade.position.set(0.45, 0.1, 0);
    frondPivot.add(innerBlade);

    // Outer drooping tip
    const outerBlade = new THREE.Mesh(new THREE.ConeGeometry(0.24, 1.05, 4), frondMat);
    outerBlade.scale.set(1.1, 1, 0.12);
    outerBlade.rotation.z = -Math.PI / 1.75;
    outerBlade.position.set(1.28, -0.18, 0);
    frondPivot.add(outerBlade);

    palm.add(frondPivot);
  }

  return palm;
}

function createChromeLadder() {
  const ladder = new THREE.Group();
  const railMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    metalness: 0.94,
    roughness: 0.07,
  });

  [-0.26, 0.26].forEach((xOffset) => {
    // Top U-bend rail
    const rail = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.036, 12, 24, Math.PI), railMat);
    rail.position.set(xOffset, 0.45, 0.25);
    rail.rotation.y = Math.PI / 2;
    ladder.add(rail);

    // Pool-side vertical post descending into water
    const frontPost = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 1.25, 10), railMat);
    frontPost.position.set(xOffset, -0.18, -0.09);
    ladder.add(frontPost);

    // Deck-side support leg + chrome floor escutcheon plate
    const backPost = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.45, 10), railMat);
    backPost.position.set(xOffset, 0.225, 0.59);
    ladder.add(backPost);

    const flange = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.085, 0.02, 16), railMat);
    flange.position.set(xOffset, 0.01, 0.59);
    ladder.add(flange);
  });

  [-0.05, -0.35, -0.65].forEach((rungY) => {
    const rung = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.52, 10), railMat);
    rung.rotation.z = Math.PI / 2;
    rung.position.set(0, rungY, -0.09);
    ladder.add(rung);
  });

  return ladder;
}

function createPoolLounger() {
  const lounger = new THREE.Group();
  const frameMat = new THREE.MeshStandardMaterial({ color: 0xf0fdfa, roughness: 0.3 });
  const cushionMat = new THREE.MeshStandardMaterial({ color: 0xfbcfe8, roughness: 0.55 });

  // Base seat & backrest
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.14, 1.45), frameMat);
  base.position.set(0, 0.26, 0.25);
  lounger.add(base);

  const cushion = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.08, 1.38), cushionMat);
  cushion.position.set(0, 0.36, 0.25);
  lounger.add(cushion);

  const backFrame = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.12, 0.75), frameMat);
  backFrame.position.set(0, 0.52, -0.65);
  backFrame.rotation.x = Math.PI / 4.2;
  lounger.add(backFrame);

  const backCushion = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.08, 0.68), cushionMat);
  backCushion.position.set(0, 0.58, -0.61);
  backCushion.rotation.x = Math.PI / 4.2;
  lounger.add(backCushion);

  // Four legs
  [
    [-0.36, -0.75], [0.36, -0.75],
    [-0.36, 0.85],  [0.36, 0.85],
  ].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.26, 8), frameMat);
    leg.position.set(lx, 0.13, lz);
    lounger.add(leg);
  });

  return lounger;
}

export function createProps() {
  const group = new THREE.Group();

  // Four Corner Palm Trees on the Tiled Deck
  const palmCoords = [
    [-7.6, -7.8],
    [7.6, -7.8],
    [-7.6, 7.8],
    [7.6, 7.8],
  ];
  palmCoords.forEach(([x, z], idx) => {
    const palm = createPalmTree();
    palm.position.set(x, 0, z);
    palm.rotation.y = idx * 1.1;
    group.add(palm);
  });

  // Two Chrome Ladders on the East & West Pool Edges
  const rightLadder = createChromeLadder();
  rightLadder.position.set(5.05, 0, 1.5);
  rightLadder.rotation.y = Math.PI / 2;
  group.add(rightLadder);

  const leftLadder = createChromeLadder();
  leftLadder.position.set(-5.05, 0, -1.5);
  leftLadder.rotation.y = -Math.PI / 2;
  group.add(leftLadder);

  // Pair of Pastel Pink Poolside Loungers on the Far Deck
  [-1.3, 1.3].forEach((x) => {
    const lounger = createPoolLounger();
    lounger.position.set(x, 0, -7.4);
    group.add(lounger);
  });

  // Floating Glossy PVC Inflatable Rings
  const floaties = [];
  const floatConfigs = [
    { color: 0xf472b6, x: 1.4, z: -1.8, phase: 0 },
    { color: 0x38bdf8, x: -1.8, z: 2.1, phase: 1.7 },
  ];

  floatConfigs.forEach((cfg) => {
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.55, 0.18, 20, 40),
      new THREE.MeshPhysicalMaterial({
        color: cfg.color,
        roughness: 0.08,
        clearcoat: 1.0,
        clearcoatRoughness: 0.05,
      })
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.set(cfg.x, -0.1, cfg.z);
    group.add(ring);
    floaties.push({ mesh: ring, baseX: cfg.x, baseZ: cfg.z, phase: cfg.phase });
  });

  return {
    group,
    update(t) {
      floaties.forEach((f) => {
        f.mesh.position.y = -0.1 + Math.sin(t * 1.9 + f.phase) * 0.03;
        f.mesh.position.x = f.baseX + Math.cos(t * 0.5 + f.phase) * 0.18;
        f.mesh.position.z = f.baseZ + Math.sin(t * 0.45 + f.phase) * 0.18;
        f.mesh.rotation.z = t * 0.25;
      });
    },
  };
}
