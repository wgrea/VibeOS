// js/aesthetics/dark/dreamcore.js
import * as THREE from 'three';

function createFivePointStarGeometry(outerRadius = 0.085, innerRadius = 0.036, depth = 0.025) {
  const shape = new THREE.Shape();
  const points = 5;

  for (let i = 0; i < points * 2; i++) {
    const radius = i % 2 === 0 ? outerRadius : innerRadius;
    const angle = (i * Math.PI) / points + Math.PI / 2;
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelSegments: 2,
    steps: 1,
    bevelSize: 0.008,
    bevelThickness: 0.008,
  });
  geo.center();
  return geo;
}

export function createDreamcore() {
  const group = new THREE.Group();

  // Materials: Dark Twilight Foyer, Rose-Lavender Arch Trim, Very Bright Yellow Stars
  const foyerWallMat = new THREE.MeshStandardMaterial({
    color: 0x2e2a6e,
    emissive: 0x312e81,
    emissiveIntensity: 0.25,
    roughness: 0.55,
  });

  const archTrimMat = new THREE.MeshStandardMaterial({
    color: 0xfbcfe8,
    emissive: 0xe879f9,
    emissiveIntensity: 0.3,
    roughness: 0.35,
  });

  const portalVoidMat = new THREE.MeshBasicMaterial({
    color: 0xfef9c3,
  });

  const cloudMat = new THREE.MeshStandardMaterial({
    color: 0xc4b5fd,
    emissive: 0x5b21b6,
    emissiveIntensity: 0.22,
    roughness: 0.85,
  });

  const brightYellowStarMat = new THREE.MeshBasicMaterial({
    color: 0xfff200,
  });

  const tileLightMat = new THREE.MeshStandardMaterial({
    color: 0xf1f5f9,
    roughness: 0.4,
  });

  const tileDarkMat = new THREE.MeshStandardMaterial({
    color: 0x2e1065,
    roughness: 0.4,
  });

  // 1. Floating Upper-Foyer Wall & Semicircular Arched Doorway
  const doorwayGroup = new THREE.Group();
  doorwayGroup.position.set(0, 0.14, -0.15);

  const wallWidth = 1.65;
  const wallHeight = 1.62;
  const archRadius = 0.36;
  const archSpringY = 0.12;

  const wallShape = new THREE.Shape();
  wallShape.moveTo(-wallWidth / 2, -wallHeight / 2);
  wallShape.lineTo(wallWidth / 2, -wallHeight / 2);
  wallShape.lineTo(wallWidth / 2, wallHeight / 2);
  wallShape.lineTo(-wallWidth / 2, wallHeight / 2);
  wallShape.closePath();

  const archHole = new THREE.Path();
  archHole.moveTo(-archRadius, -wallHeight / 2);
  archHole.lineTo(-archRadius, archSpringY);
  archHole.absarc(0, archSpringY, archRadius, Math.PI, 0, true);
  archHole.lineTo(archRadius, -wallHeight / 2);
  archHole.closePath();
  wallShape.holes.push(archHole);

  const wallGeo = new THREE.ExtrudeGeometry(wallShape, {
    depth: 0.12,
    bevelEnabled: true,
    bevelSegments: 2,
    steps: 1,
    bevelSize: 0.015,
    bevelThickness: 0.015,
  });
  wallGeo.center();
  const foyerWall = new THREE.Mesh(wallGeo, foyerWallMat);

  // Molded arch trim & pillars around the doorway
  const pillarGeo = new THREE.BoxGeometry(0.11, 0.94, 0.18);
  const leftPillar = new THREE.Mesh(pillarGeo, archTrimMat);
  leftPillar.position.set(-archRadius - 0.04, -0.34, 0);

  const rightPillar = new THREE.Mesh(pillarGeo, archTrimMat);
  rightPillar.position.set(archRadius + 0.04, -0.34, 0);

  const archCrown = new THREE.Mesh(
    new THREE.TorusGeometry(archRadius + 0.04, 0.055, 16, 36, Math.PI),
    archTrimMat
  );
  archCrown.position.set(0, archSpringY, 0);

  const topCrown = new THREE.Mesh(
    new THREE.BoxGeometry(wallWidth + 0.1, 0.08, 0.2),
    archTrimMat
  );
  topCrown.position.set(0, wallHeight / 2 + 0.02, 0);

  const threshold = new THREE.Mesh(
    new THREE.BoxGeometry(wallWidth + 0.12, 0.08, 0.24),
    archTrimMat
  );
  threshold.position.set(0, -wallHeight / 2 - 0.02, 0.02);

  // Glowing portal interior
  const portalShape = new THREE.Shape();
  portalShape.moveTo(-archRadius, -wallHeight / 2);
  portalShape.lineTo(-archRadius, archSpringY);
  portalShape.absarc(0, archSpringY, archRadius, Math.PI, 0, true);
  portalShape.lineTo(archRadius, -wallHeight / 2);
  portalShape.closePath();

  const portalScreen = new THREE.Mesh(
    new THREE.ShapeGeometry(portalShape),
    portalVoidMat
  );
  portalScreen.position.set(0, 0, -0.01);

  // Subtle clock medallion high above the arch
  const clockGroup = new THREE.Group();
  clockGroup.position.set(0, 0.63, 0.08);
  const clockRim = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.016, 12, 28), brightYellowStarMat);
  const clockFace = new THREE.Mesh(new THREE.CircleGeometry(0.1, 24), tileDarkMat);
  const handA = new THREE.Mesh(new THREE.BoxGeometry(0.012, 0.065, 0.01), brightYellowStarMat);
  handA.position.set(0, 0.025, 0.008);
  const handB = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.012, 0.01), brightYellowStarMat);
  handB.position.set(0.02, 0, 0.008);
  clockGroup.add(clockRim, clockFace, handA, handB);

  // Very Bright Yellow 5-Pointed Stars mounted around the arched doorway
  const wallStarGeo = createFivePointStarGeometry(0.078, 0.032, 0.024);
  const wallStarCoords = [
    { x: -0.58, y: -0.35 },
    { x: -0.58, y: 0.12 },
    { x: -0.44, y: 0.52 },
    { x: 0.44, y: 0.52 },
    { x: 0.58, y: 0.12 },
    { x: 0.58, y: -0.35 },
  ];

  const mountedStars = wallStarCoords.map((pos) => {
    const s = new THREE.Mesh(wallStarGeo, brightYellowStarMat);
    s.position.set(pos.x, pos.y, 0.085);
    doorwayGroup.add(s);
    return s;
  });

  doorwayGroup.add(
    foyerWall,
    leftPillar,
    rightPillar,
    archCrown,
    topCrown,
    threshold,
    portalScreen,
    clockGroup
  );
  group.add(doorwayGroup);

  // 2. Checkered Dream-Floor Platform + Ascending Stairs Leading Up to the Platform
  const platformAndStairsGroup = new THREE.Group();
  platformAndStairsGroup.position.set(0, -0.78, -0.15);

  const tileGeo = new THREE.BoxGeometry(0.32, 0.05, 0.32);
  for (let row = -2; row <= 2; row++) {
    for (let col = -2; col <= 2; col++) {
      const isLight = (row + col) % 2 === 0;
      const tile = new THREE.Mesh(tileGeo, isLight ? tileLightMat : tileDarkMat);
      tile.position.set(col * 0.33, 0, row * 0.33);
      platformAndStairsGroup.add(tile);
    }
  }

  // Stairs ascending from the front/bottom up to the front edge of the checkered platform
  const stepCount = 6;
  const stepWidth = 1.02;
  const stepHeight = 0.095;
  const stepDepth = 0.16;
  const platformFrontZ = 0.82; // Front edge of the 5x5 tile platform

  for (let i = 0; i < stepCount; i++) {
    const stepIndexFromTop = i + 1;
    const stepY = -stepIndexFromTop * stepHeight;
    const stepZ = platformFrontZ + (i + 0.5) * stepDepth;

    // Step body with alternating light/dark dreamcore tones
    const stepMesh = new THREE.Mesh(
      new THREE.BoxGeometry(stepWidth, stepHeight, stepDepth),
      i % 2 === 0 ? tileLightMat : tileDarkMat
    );
    stepMesh.position.set(0, stepY, stepZ);

    // Glowing pastel trim along the front lip of each stair tread
    const nosing = new THREE.Mesh(
      new THREE.BoxGeometry(stepWidth + 0.04, 0.018, 0.025),
      archTrimMat
    );
    nosing.position.set(0, stepY + stepHeight / 2 - 0.005, stepZ + stepDepth / 2);

    platformAndStairsGroup.add(stepMesh, nosing);
  }

  // Sloped side stringers / banisters flanking the stairs
  const totalRun = stepCount * stepDepth;
  const totalRise = stepCount * stepHeight;
  const slopeLength = Math.hypot(totalRun, totalRise);
  const slopeAngle = Math.atan2(totalRise, totalRun);
  const stringerGeo = new THREE.BoxGeometry(0.05, 0.06, slopeLength);

  [-stepWidth / 2 - 0.03, stepWidth / 2 + 0.03].forEach((sideX) => {
    const stringer = new THREE.Mesh(stringerGeo, archTrimMat);
    stringer.position.set(
      sideX,
      -totalRise / 2 + 0.02,
      platformFrontZ + totalRun / 2
    );
    stringer.rotation.x = slopeAngle;
    platformAndStairsGroup.add(stringer);
  });

  group.add(platformAndStairsGroup);

  // 3. Soft Billowing Twilight Clouds in the Dark Void
  const cloudGroup = new THREE.Group();
  const cloudPuffs = [
    { x: -1.05, y: -0.52, z: 0.15, r: 0.22 },
    { x: -0.82, y: -0.62, z: 0.25, r: 0.17 },
    { x: 1.05, y: -0.48, z: -0.18, r: 0.24 },
    { x: 0.82, y: -0.6, z: -0.08, r: 0.18 },
    { x: -0.92, y: 0.68, z: -0.35, r: 0.2 },
  ];

  cloudPuffs.forEach((p) => {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(p.r, 18, 18), cloudMat);
    puff.position.set(p.x, p.y, p.z);
    cloudGroup.add(puff);
  });
  group.add(cloudGroup);

  // 4. Very Bright Yellow 5-Pointed Stars Drifting & Twinkling in the Dark Space
  const starGeo = createFivePointStarGeometry(0.068, 0.028, 0.02);
  const stars = [];
  const starCount = 22;

  for (let i = 0; i < starCount; i++) {
    const angle = (i / starCount) * Math.PI * 2;
    const radius = 1.25 + (i % 4) * 0.22;
    const baseY = -0.7 + ((i * 0.37) % 1.85);
    const star = new THREE.Mesh(starGeo, brightYellowStarMat);
    const scale = 0.7 + (i % 3) * 0.32;
    star.scale.setScalar(scale);
    star.position.set(Math.cos(angle) * radius, baseY, Math.sin(angle) * radius);
    group.add(star);
    stars.push({
      mesh: star,
      angle,
      radius,
      baseY,
      baseScale: scale,
      speed: 0.2 + (i % 3) * 0.07,
    });
  }

  return {
    group,
    description:
      'A surrealist internet aesthetic evoking hazy childhood memories, lucid dreams, and early-3D nostalgia—combining a floating arched foyer doorway, ascending dream stairs, very bright yellow stars, and a dark nocturnal void.',
    background: 'radial-gradient(circle at 50% 35%, #161032 0%, #070510 58%, #020205 100%)',
    update(t, bounce, spring) {
      // Gentle levitation of the arched doorway, checkered platform, and ascending stairs
      doorwayGroup.position.y = 0.14 + Math.sin(t * 1.2) * 0.04;
      doorwayGroup.rotation.y = Math.sin(t * 0.45) * 0.15;

      platformAndStairsGroup.position.y = -0.78 + Math.sin(t * 1.2 - 0.35) * 0.03;
      platformAndStairsGroup.rotation.y = Math.sin(t * 0.45) * 0.15;
// Subtle tilt on mounted yellow arch stars & slow clock hands
mountedStars.forEach((s, idx) => {
s.rotation.z = Math.sin(t * 1.8 + idx) * 0.14;
});
handA.rotation.z = -t * 0.15;
handB.rotation.z = -t * 0.9;
// Soft cloud drift
cloudGroup.position.x = Math.sin(t * 0.5) * 0.08;
cloudGroup.position.y = Math.cos(t * 0.7) * 0.03;
// Bright yellow stars orbiting and twinkling in the dark backdrop
stars.forEach((s, idx) => {
const a = s.angle + t * s.speed;
s.mesh.position.x = Math.cos(a) * s.radius;
s.mesh.position.z = Math.sin(a) * s.radius;
s.mesh.position.y = s.baseY + Math.sin(t * 1.7 + idx) * 0.07;
s.mesh.rotation.y = t * 1.5;
const twinkle = 0.88 + Math.sin(t * 3.2 + idx * 1.4) * 0.22;
s.mesh.scale.setScalar(s.baseScale * twinkle);
});
group.scale.setScalar(1 + spring * 0.25);
},
};
}
