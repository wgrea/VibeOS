// js/aesthetics/kidcore/toyurism/scenery.js
import * as THREE from 'three';
import { TRACK_Y } from './constants.js';

function createWoodenBridge(materials, curve, u) {
  const bridge = new THREE.Group();
  const pt = curve.getPointAt(u);
  const tangent = curve.getTangentAt(u).normalize();

  // Stone piers straddling the rails (rails sit at ±0.055)
  const pierGeo = new THREE.BoxGeometry(0.16, 0.36, 0.05);
  const innerPier = new THREE.Mesh(pierGeo, materials.stoneMat);
  innerPier.position.set(0, 0.18, -0.12);

  const outerPier = new THREE.Mesh(pierGeo, materials.stoneMat);
  outerPier.position.set(0, 0.18, 0.12);

  // Overhead wooden truss deck (clears trains up to 0.34 tall)
  const deck = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.05, 0.32),
    materials.bridgeWoodMat
  );
  deck.position.y = 0.37;

  // Red wooden side guardrails
  const railGeo = new THREE.BoxGeometry(0.28, 0.06, 0.025);
  const railL = new THREE.Mesh(railGeo, materials.redEngineMat);
  railL.position.set(0, 0.42, -0.145);

  const railR = new THREE.Mesh(railGeo, materials.redEngineMat);
  railR.position.set(0, 0.42, 0.145);

  bridge.add(innerPier, outerPier, deck, railL, railR);
  bridge.position.set(pt.x, TRACK_Y - 0.02, pt.z);
  bridge.rotation.y = Math.atan2(tangent.x, tangent.z) + Math.PI / 2;

  return bridge;
}

function createWindmill(materials) {
  const windmill = new THREE.Group();

  // Tapered cream/brick tower
  const tower = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.17, 0.58, 16),
    materials.brickMat
  );
  tower.position.y = 0.29;

  // Red roof cap
  const cap = new THREE.Mesh(
    new THREE.ConeGeometry(0.13, 0.16, 16),
    materials.redEngineMat
  );
  cap.position.y = 0.65;

  // Spinning sails hub
  const bladesPivot = new THREE.Group();
  bladesPivot.position.set(0, 0.52, 0.13);

  const hub = new THREE.Mesh(
    new THREE.CylinderGeometry(0.03, 0.03, 0.06, 12),
    materials.truckWoodMat
  );
  hub.rotation.x = Math.PI / 2;
  bladesPivot.add(hub);

  for (let i = 0; i < 4; i++) {
    const armGroup = new THREE.Group();
    armGroup.rotation.z = (i * Math.PI) / 2;

    const spar = new THREE.Mesh(
      new THREE.BoxGeometry(0.02, 0.34, 0.015),
      materials.truckWoodMat
    );
    spar.position.y = 0.17;

    const sail = new THREE.Mesh(
      new THREE.BoxGeometry(0.09, 0.24, 0.01),
      materials.whiteMat
    );
    sail.position.set(0.04, 0.21, 0.005);

    armGroup.add(spar, sail);
    bladesPivot.add(armGroup);
  }

  windmill.add(tower, cap, bladesPivot);
  return { windmill, bladesPivot };
}

function createFerrisWheel(materials) {
  const group = new THREE.Group();

  // A-frame support legs
  const legGeo = new THREE.BoxGeometry(0.035, 0.72, 0.035);
  const legPositions = [
    [-0.14, 0.14, 0.24],
    [0.14, 0.14, -0.24],
    [-0.14, -0.14, 0.24],
    [0.14, -0.14, -0.24],
  ];
  legPositions.forEach(([x, z, tilt]) => {
    const leg = new THREE.Mesh(legGeo, materials.steelMat);
    leg.position.set(x, 0.34, z);
    leg.rotation.z = tilt;
    group.add(leg);
  });

  // Base wooden platform
  const base = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.04, 0.42),
    materials.truckWoodMat
  );
  base.position.y = 0.02;
  group.add(base);

  // Rotating wheel + 6 colorful gondolas
  const wheelPivot = new THREE.Group();
  wheelPivot.position.y = 0.56;

  const rim1 = new THREE.Mesh(
    new THREE.TorusGeometry(0.36, 0.016, 8, 32),
    materials.brassMat
  );
  rim1.position.z = 0.09;
  const rim2 = rim1.clone();
  rim2.position.z = -0.09;
  wheelPivot.add(rim1, rim2);

  const gondolaMats = [
    materials.blueEngineMat,
    materials.redEngineMat,
    materials.greenEngineMat,
    materials.orangeEngineMat,
    materials.coachOrangeMat,
    materials.blueEngineMat,
  ];

  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const spoke = new THREE.Mesh(
      new THREE.BoxGeometry(0.015, 0.72, 0.015),
      materials.steelMat
    );
    spoke.rotation.z = a;
    spoke.position.z = 0.09;
    const spoke2 = spoke.clone();
    spoke2.position.z = -0.09;
    wheelPivot.add(spoke, spoke2);

    const cabin = new THREE.Mesh(
      new THREE.BoxGeometry(0.09, 0.08, 0.14),
      gondolaMats[i]
    );
    cabin.position.set(Math.cos(a) * 0.36, Math.sin(a) * 0.36, 0);
    wheelPivot.add(cabin);
  }

  group.add(wheelPivot);
  return { ferrisGroup: group, wheelPivot };
}

function createWoodenTree(materials, scale = 1) {
  const tree = new THREE.Group();

  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.025 * scale, 0.035 * scale, 0.16 * scale, 10),
    materials.truckWoodMat
  );
  trunk.position.y = 0.08 * scale;

  const crown1 = new THREE.Mesh(
    new THREE.ConeGeometry(0.11 * scale, 0.22 * scale, 12),
    materials.hillGreenMat
  );
  crown1.position.y = 0.22 * scale;

  const crown2 = new THREE.Mesh(
    new THREE.ConeGeometry(0.085 * scale, 0.18 * scale, 12),
    materials.grassMat
  );
  crown2.position.y = 0.33 * scale;

  tree.add(trunk, crown1, crown2);
  return tree;
}

function createEngineShed(materials) {
  const shed = new THREE.Group();

  const backWall = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.32, 0.04),
    materials.brickMat
  );
  backWall.position.set(0, 0.16, -0.18);

  const sideGeo = new THREE.BoxGeometry(0.04, 0.32, 0.38);
  const leftWall = new THREE.Mesh(sideGeo, materials.brickMat);
  leftWall.position.set(-0.21, 0.16, 0);

  const rightWall = new THREE.Mesh(sideGeo, materials.brickMat);
  rightWall.position.set(0.21, 0.16, 0);

  const roofGeo = new THREE.BoxGeometry(0.52, 0.04, 0.26);
  const roofBack = new THREE.Mesh(roofGeo, materials.roofTerracottaMat);
  roofBack.position.set(0, 0.36, -0.1);
  roofBack.rotation.x = -0.35;

  const roofFront = new THREE.Mesh(roofGeo, materials.roofTerracottaMat);
  roofFront.position.set(0, 0.36, 0.1);
  roofFront.rotation.x = 0.35;

  shed.add(backWall, leftWall, rightWall, roofBack, roofFront);
  return shed;
}

function createPegPerson(materials, coatMat) {
  const person = new THREE.Group();

  const body = new THREE.Mesh(
    new THREE.CylinderGeometry(0.026, 0.036, 0.11, 14),
    coatMat
  );
  body.position.y = 0.055;

  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.028, 14, 14),
    materials.personSkinMat
  );
  head.position.y = 0.135;

  person.add(body, head);
  return person;
}

export function buildScenery(materials, curves) {
  const sceneryGroup = new THREE.Group();

  // 1. Overhead wooden bridges placed directly along the spline tracks
  if (curves && curves.length >= 3) {
    sceneryGroup.add(createWoodenBridge(materials, curves.at(0), 0.18));
    sceneryGroup.add(createWoodenBridge(materials, curves.at(1), 0.68));
    sceneryGroup.add(createWoodenBridge(materials, curves.at(2), 0.25));
  }

  // 2. Engine shed tucked on the south-west corner
  const shed = createEngineShed(materials);
  shed.position.set(-2.15, TRACK_Y - 0.02, -1.9);
  shed.rotation.y = Math.PI / 4;
  sceneryGroup.add(shed);

  // 3. Spinning Windmill on the north-west corner
  const { windmill, bladesPivot } = createWindmill(materials);
  windmill.position.set(-2.1, TRACK_Y - 0.02, 1.85);
  windmill.rotation.y = Math.PI / 5;
  sceneryGroup.add(windmill);

  // 4. Rotating Ferris Wheel on the north-east corner
  const { ferrisGroup, wheelPivot } = createFerrisWheel(materials);
  ferrisGroup.position.set(2.05, TRACK_Y - 0.02, 1.85);
  ferrisGroup.rotation.y = -Math.PI / 4;
  sceneryGroup.add(ferrisGroup);

  // 5. Wooden Trees scattered in clear grassy pockets
  const treeSpots = [
    [-1.45, 1.95, 1.15],
    [-2.35, 1.25, 0.9],
    [1.45, 2.05, 1.1],
    [2.3, -1.85, 1.2],
    [1.75, -2.05, 0.95],
    [-1.55, -2.05, 1.05],
    [0.0, 2.15, 1.0],
    [0.0, -2.15, 1.1],
  ];
  treeSpots.forEach(([x, z, scale]) => {
    const t = createWoodenTree(materials, scale);
    t.position.set(x, TRACK_Y - 0.02, z);
    sceneryGroup.add(t);
  });

  // 6. Wooden peg people standing near the village, Ferris wheel, and shed
  const peopleCoords = [
    { x: 0.35, z: 0.22, mat: materials.blueEngineMat },
    { x: 0.44, z: 0.14, mat: materials.redEngineMat },
    { x: 1.72, z: 1.62, mat: materials.orangeEngineMat },
    { x: -1.82, z: -1.62, mat: materials.greenEngineMat },
  ];
  peopleCoords.forEach(({ x, z, mat }) => {
    const p = createPegPerson(materials, mat);
    p.position.set(x, TRACK_Y - 0.02, z);
    sceneryGroup.add(p);
  });

  return {
    group: sceneryGroup,
    windmillBlades: bladesPivot,
    ferrisWheel: wheelPivot,
  };
}
