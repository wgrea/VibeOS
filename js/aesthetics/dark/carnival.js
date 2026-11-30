// js/aesthetics/dark/carnival.js
import * as THREE from 'three';

export function createCarnival() {
  const group = new THREE.Group();

  // Materials: Dried-Blood Crimson, Aged Bone Canvas, Tarnished Gold, Wrought Iron, Eerie Lime Glow
  const crimsonMat = new THREE.MeshStandardMaterial({
    color: 0x881337,
    roughness: 0.55,
    metalness: 0.15,
    side: THREE.DoubleSide,
  });

  const boneCanvasMat = new THREE.MeshStandardMaterial({
    color: 0xd6cfc2,
    roughness: 0.72,
    metalness: 0.05,
    side: THREE.DoubleSide,
  });

  const tarnishedGoldMat = new THREE.MeshStandardMaterial({
    color: 0xd97706,
    metalness: 0.78,
    roughness: 0.28,
  });

  const ironMat = new THREE.MeshStandardMaterial({
    color: 0x141418,
    metalness: 0.85,
    roughness: 0.42,
  });

  const eerieGlowMat = new THREE.MeshStandardMaterial({
    color: 0x84cc16,
    emissive: 0x65a30d,
    emissiveIntensity: 1.15,
    roughness: 0.2,
  });

  const warmBulbMat = new THREE.MeshStandardMaterial({
    color: 0xfef08a,
    emissive: 0xf59e0b,
    emissiveIntensity: 1.4,
    roughness: 0.2,
  });

  // Lighting so striped canvas and gold hardware pop cleanly
  const ambientLight = new THREE.AmbientLight(0x2e1065, 0.9);
  group.add(ambientLight);

  const ringSpotlight = new THREE.PointLight(0xfde68a, 3.2, 6, 1.5);
  ringSpotlight.position.set(0, 0.65, 0.2);
  group.add(ringSpotlight);

  const eerieUnderlight = new THREE.PointLight(0x84cc16, 2.2, 4.5, 1.6);
  eerieUnderlight.position.set(0, -0.55, 0);
  group.add(eerieUnderlight);

  // 1. Raised Circus Performance Ring (Center Stage)
  const ringBase = new THREE.Mesh(
    new THREE.CylinderGeometry(1.18, 1.26, 0.14, 32),
    ironMat
  );
  ringBase.position.y = -0.98;
  group.add(ringBase);

  // Tarnished Gold Ring Curb
  const ringCurb = new THREE.Mesh(
    new THREE.TorusGeometry(1.18, 0.038, 12, 48),
    tarnishedGoldMat
  );
  ringCurb.rotation.x = Math.PI / 2;
  ringCurb.position.y = -0.91;
  group.add(ringCurb);

  // Striped Circus Ring Floor Discs
  const floorMat = new THREE.MeshStandardMaterial({
    color: 0x1f1726,
    roughness: 0.85,
  });
  const floorDisc = new THREE.Mesh(
    new THREE.CylinderGeometry(1.14, 1.14, 0.02, 32),
    floorMat
  );
  floorDisc.position.y = -0.905;
  group.add(floorDisc);

  const innerRingAccent = new THREE.Mesh(
    new THREE.TorusGeometry(0.62, 0.015, 8, 36),
    crimsonMat
  );
  innerRingAccent.rotation.x = Math.PI / 2;
  innerRingAccent.position.y = -0.892;
  group.add(innerRingAccent);

  // Chasing Marquee Bulbs Around the Ring Curb
  const ringBulbs = [];
  const ringBulbCount = 16;
  const bulbGeo = new THREE.SphereGeometry(0.026, 8, 8);
  for (let i = 0; i < ringBulbCount; i++) {
    const a = (i / ringBulbCount) * Math.PI * 2;
    const isLime = i % 3 === 0;
    const mat = (isLime ? eerieGlowMat : warmBulbMat).clone();
    const bulb = new THREE.Mesh(bulbGeo, mat);
    bulb.position.set(Math.cos(a) * 1.18, -0.87, Math.sin(a) * 1.18);
    group.add(bulb);
    ringBulbs.push({ mesh: bulb, mat, index: i, isLime });
  }

  // 2. Striped Big Top Tent Canopy & Center Mast
  const tentGroup = new THREE.Group();
  tentGroup.position.y = 0.72;
  group.add(tentGroup);

  // Central King Pole piercing down to the ring
  const kingPole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.026, 0.036, 2.25, 12),
    tarnishedGoldMat
  );
  kingPole.position.y = -0.52;
  tentGroup.add(kingPole);

  // 16 Alternating Crimson & Bone-White Canvas Tent Panels
  const stripeCount = 16;
  const coneRadius = 1.32;
  const coneHeight = 0.68;
  const wedgeAngle = (Math.PI * 2) / stripeCount;

  for (let i = 0; i < stripeCount; i++) {
    const thetaStart = i * wedgeAngle;
    const panelGeo = new THREE.ConeGeometry(
      coneRadius,
      coneHeight,
      1,
      1,
      true,
      thetaStart,
      wedgeAngle
    );
    const panel = new THREE.Mesh(
      panelGeo,
      i % 2 === 0 ? crimsonMat : boneCanvasMat
    );
    panel.position.y = 0.24;
    tentGroup.add(panel);

    // Scalloped Valance Flap Hanging from Tent Eave
    const midAngle = thetaStart + wedgeAngle * 0.5;
    const flap = new THREE.Mesh(
      new THREE.CircleGeometry(0.14, 12, Math.PI, Math.PI),
      i % 2 === 0 ? crimsonMat : boneCanvasMat
    );
    flap.position.set(
      Math.cos(midAngle) * (coneRadius - 0.02),
      -0.09,
      Math.sin(midAngle) * (coneRadius - 0.02)
    );
    flap.lookAt(0, -0.09, 0);
    tentGroup.add(flap);
  }

  // Top Spire & Pennant Flag
  const finial = new THREE.Mesh(
    new THREE.SphereGeometry(0.065, 14, 14),
    tarnishedGoldMat
  );
  finial.position.y = 0.61;
  tentGroup.add(finial);

  const pennantFlag = new THREE.Mesh(
    new THREE.ConeGeometry(0.055, 0.26, 3),
    crimsonMat
  );
  pennantFlag.rotation.z = -Math.PI / 2;
  pennantFlag.position.set(0.14, 0.68, 0);
  tentGroup.add(pennantFlag);

  // 3. Haunted Circus Centerpiece: Levitating Ringmaster Hat, Cane & Cursed Acrobat Hoop
  const centerpiece = new THREE.Group();
  centerpiece.position.y = -0.22;
  group.add(centerpiece);

  // Ringmaster Top Hat
  const hatGroup = new THREE.Group();
  const hatBrim = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.24, 0.02, 24),
    ironMat
  );
  const hatCrown = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.14, 0.24, 24),
    ironMat
  );
  hatCrown.position.y = 0.12;
  const hatRibbon = new THREE.Mesh(
    new THREE.CylinderGeometry(0.146, 0.144, 0.045, 24),
    crimsonMat
  );
  hatRibbon.position.y = 0.035;
  hatGroup.add(hatBrim, hatCrown, hatRibbon);
  hatGroup.position.set(0, 0.14, 0);
  hatGroup.rotation.z = 0.16;
  centerpiece.add(hatGroup);

  // Tilted Cursed Acrobat Ring
  const acrobatHoop = new THREE.Mesh(
    new THREE.TorusGeometry(0.46, 0.016, 10, 42),
    eerieGlowMat
  );
  acrobatHoop.rotation.set(0.42, 0.25, 0);
  centerpiece.add(acrobatHoop);

  // Orbiting Spectral Juggling Pins
  const pins = [];
  const pinCount = 4;
  for (let i = 0; i < pinCount; i++) {
    const pinPivot = new THREE.Group();
    const body = new THREE.Mesh(
      new THREE.CylinderGeometry(0.028, 0.014, 0.18, 10),
      i % 2 === 0 ? boneCanvasMat : crimsonMat
    );
    const neck = new THREE.Mesh(
      new THREE.SphereGeometry(0.022, 8, 8),
      tarnishedGoldMat
    );
    neck.position.y = 0.1;
    pinPivot.add(body, neck);
    centerpiece.add(pinPivot);
    pins.push({ mesh: pinPivot, angle: (i / pinCount) * Math.PI * 2 });
  }

  return {
    group,
    description:
      'Rooted in crooked Big Tops, striped canvas midways, and sinister circus folklore, Horror Carnival twists nostalgic ringmaster spectacle into haunted acrobatics, chasing marquee bulbs, and uncanny showmanship.',
    background: 'radial-gradient(circle at 50% 28%, #4c0519 0%, #1e1b4b 58%, #090d16 100%)',
    update(t, bounce, spring) {
      // Slow circus-ring turntable rotation
      group.rotation.y = t * 0.28;

      // Pennant flag fluttering atop the Big Top
      pennantFlag.rotation.y = Math.sin(t * 5.2) * 0.25;

      // Levitating Ringmaster hat bob & eerie tilt
      hatGroup.position.y = 0.14 + Math.sin(t * 1.9) * 0.045 - bounce * 0.2;
      hatGroup.rotation.y = -t * 0.6;
      hatGroup.rotation.z = 0.16 + Math.sin(t * 1.4) * 0.08;

      // Acrobat hoop slow gyroscopic tilt
      acrobatHoop.rotation.z = t * 0.45;
      acrobatHoop.rotation.x = 0.42 + Math.sin(t * 1.1) * 0.15;

      // Juggling pins orbiting and tumbling around the ring
      pins.forEach((p, idx) => {
        const a = p.angle + t * 1.35;
        p.mesh.position.set(
          Math.cos(a) * 0.68,
          Math.sin(t * 2.6 + idx * 1.5) * 0.16,
          Math.sin(a) * 0.68
        );
        p.mesh.rotation.x = t * 3.4 + idx;
        p.mesh.rotation.z = t * 2.2;
      });

      // Chasing marquee bulbs around the circus ring curb
      const chaseIndex = Math.floor(t * 8) % ringBulbCount;
      ringBulbs.forEach((b) => {
        const isLit =
          b.index === chaseIndex ||
          b.index === (chaseIndex + 8) % ringBulbCount;
        b.mat.emissiveIntensity = isLit ? 2.4 : 0.45;
      });

      // Sickly green underlight pulse
      eerieGlowMat.emissiveIntensity = 0.95 + Math.sin(t * 4.5) * 0.35;

      group.scale.setScalar(1 + spring * 0.24);
    },
  };
}
