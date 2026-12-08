import * as THREE from 'three';

function createFlashPlayerTexture(time = 0) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 192;
  const ctx = canvas.getContext('2d');

  // Classic 2000s Macromedia / Newgrounds stage backdrop
  ctx.fillStyle = '#e5e5e5';
  ctx.fillRect(0, 0, 256, 192);

  // Subtle vector grid lines
  ctx.strokeStyle = 'rgba(43, 45, 66, 0.08)';
  ctx.lineWidth = 1;
  for (let x = 0; x <= 256; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, 26);
    ctx.lineTo(x, 192);
    ctx.stroke();
  }
  for (let y = 26; y <= 192; y += 32) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(256, y);
    ctx.stroke();
  }

  // Top browser/player bar
  ctx.fillStyle = '#2b2d42';
  ctx.fillRect(0, 0, 256, 26);

  // Window status dots
  const dotColors = ['#ef4444', '#f59e0b', '#22c55e'];
  dotColors.forEach((col, i) => {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(14 + i * 14, 13, 4, 0, Math.PI * 2);
    ctx.fill();
  });

  // Loading progress bar with animated fill
  const progress = 0.55 + ((Math.sin(time * 1.4) + 1) * 0.5) * 0.42;
  ctx.strokeStyle = '#111111';
  ctx.lineWidth = 3;
  ctx.strokeRect(48, 136, 160, 18);
  ctx.fillStyle = '#f77f00';
  ctx.fillRect(51, 139, Math.round(154 * Math.min(1, progress)), 12);

  // Retro caption text
  ctx.fillStyle = '#111111';
  ctx.font = 'bold 10px monospace';
  ctx.fillText('LOADING STREAM...', 50, 128);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Helper to build a stylized human figure with articulated joints so
 * poses and animations look anatomical rather than stick or blob shapes.
 */
function createHumanFigure({
  track,
  skinMat,
  topMat,
  pantsMat,
  shoeMat,
  hairMat,
  accentMat,
  hasHeadband = false,
  hasCoatTail = false,
}) {
  const root = new THREE.Group();

  const hipGroup = new THREE.Group();
  hipGroup.position.set(0, 0.56, 0);
  root.add(hipGroup);

  // Pelvis & tapered human torso
  const pelvis = new THREE.Mesh(track(new THREE.CylinderGeometry(0.11, 0.095, 0.12, 12)), pantsMat);
  hipGroup.add(pelvis);

  const torso = new THREE.Mesh(track(new THREE.CylinderGeometry(0.145, 0.105, 0.36, 14)), topMat);
  torso.position.set(0, 0.23, 0);
  torso.scale.set(1.08, 1, 0.76);
  hipGroup.add(torso);

  if (hasCoatTail) {
    const coat = new THREE.Mesh(track(new THREE.CylinderGeometry(0.12, 0.17, 0.34, 12)), topMat);
    coat.position.set(0, -0.14, -0.02);
    coat.scale.set(1.12, 1, 0.78);
    hipGroup.add(coat);
  }

  // Shoulders
  const shoulderGeo = track(new THREE.SphereGeometry(0.062, 12, 12));
  const shoulderL = new THREE.Mesh(shoulderGeo, topMat);
  shoulderL.position.set(-0.17, 0.38, 0);
  const shoulderR = new THREE.Mesh(shoulderGeo, topMat);
  shoulderR.position.set(0.17, 0.38, 0);
  hipGroup.add(shoulderL, shoulderR);

  // Neck & human head
  const neckGroup = new THREE.Group();
  neckGroup.position.set(0, 0.43, 0.01);
  hipGroup.add(neckGroup);

  const neck = new THREE.Mesh(track(new THREE.CylinderGeometry(0.045, 0.052, 0.09, 10)), skinMat);
  neck.position.set(0, 0.03, 0);
  neckGroup.add(neck);

  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.17, 0.01);
  neckGroup.add(headGroup);

  const head = new THREE.Mesh(track(new THREE.SphereGeometry(0.115, 18, 16)), skinMat);
  head.scale.set(0.9, 1.12, 0.96);
  headGroup.add(head);

  // Hair cap
  const hair = new THREE.Mesh(
    track(new THREE.SphereGeometry(0.122, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.62)),
    hairMat
  );
  hair.position.set(0, 0.025, -0.01);
  hair.scale.set(0.94, 1.06, 1.02);
  headGroup.add(hair);

  if (hasHeadband && accentMat) {
    const band = new THREE.Mesh(track(new THREE.CylinderGeometry(0.118, 0.118, 0.032, 16)), accentMat);
    band.position.set(0, 0.045, 0);
    band.scale.set(0.92, 1, 0.98);
    headGroup.add(band);
  }

  // Eyes & nose bridge
  const eyeGeo = track(new THREE.SphereGeometry(0.014, 8, 8));
  const eyeL = new THREE.Mesh(eyeGeo, hairMat);
  eyeL.position.set(-0.04, 0.01, 0.105);
  const eyeR = new THREE.Mesh(eyeGeo, hairMat);
  eyeR.position.set(0.04, 0.01, 0.105);

  const nose = new THREE.Mesh(track(new THREE.BoxGeometry(0.022, 0.04, 0.032)), skinMat);
  nose.position.set(0, -0.01, 0.112);
  headGroup.add(eyeL, eyeR, nose);

  // Articulated arms (upper arm -> elbow -> forearm -> hand)
  function buildArm(side) {
    const sign = side === 'left' ? -1 : 1;
    const upperPivot = new THREE.Group();
    upperPivot.position.set(sign * 0.18, 0.37, 0);

    const upper = new THREE.Mesh(track(new THREE.CylinderGeometry(0.042, 0.036, 0.22, 10)), topMat);
    upper.position.set(0, -0.11, 0);
    upperPivot.add(upper);

    const elbowPivot = new THREE.Group();
    elbowPivot.position.set(0, -0.22, 0);
    upperPivot.add(elbowPivot);

    const forearm = new THREE.Mesh(track(new THREE.CylinderGeometry(0.035, 0.029, 0.21, 10)), skinMat);
    forearm.position.set(0, -0.105, 0);
    elbowPivot.add(forearm);

    const hand = new THREE.Mesh(track(new THREE.SphereGeometry(0.036, 10, 10)), skinMat);
    hand.position.set(0, -0.225, 0.01);
    hand.scale.set(0.85, 1.1, 0.7);
    elbowPivot.add(hand);

    return { upperPivot, elbowPivot, hand };
  }

  const armL = buildArm('left');
  const armR = buildArm('right');
  hipGroup.add(armL.upperPivot, armR.upperPivot);

  // Articulated legs (thigh -> knee -> shin -> shoe)
  function buildLeg(side) {
    const sign = side === 'left' ? -1 : 1;
    const hipLegPivot = new THREE.Group();
    hipLegPivot.position.set(sign * 0.075, -0.05, 0);

    const thigh = new THREE.Mesh(track(new THREE.CylinderGeometry(0.058, 0.046, 0.26, 10)), pantsMat);
    thigh.position.set(0, -0.13, 0);
    hipLegPivot.add(thigh);

    const kneePivot = new THREE.Group();
    kneePivot.position.set(0, -0.26, 0);
    hipLegPivot.add(kneePivot);

    const shin = new THREE.Mesh(track(new THREE.CylinderGeometry(0.044, 0.034, 0.25, 10)), pantsMat);
    shin.position.set(0, -0.125, 0);
    kneePivot.add(shin);

    const shoe = new THREE.Mesh(track(new THREE.BoxGeometry(0.072, 0.055, 0.15)), shoeMat);
    shoe.position.set(0, -0.26, 0.035);
    kneePivot.add(shoe);

    return { hipLegPivot, kneePivot, shoe };
  }

  const legL = buildLeg('left');
  const legR = buildLeg('right');
  hipGroup.add(legL.hipLegPivot, legR.hipLegPivot);

  return {
    root,
    hipGroup,
    neckGroup,
    headGroup,
    eyeL,
    eyeR,
    armL,
    armR,
    legL,
    legR,
  };
}

export function createFlashAnimation({ camera, domElement, box } = {}) {
  const group = new THREE.Group();
  const disposables = [];
  const track = (x) => (disposables.push(x), x);

  // Lighting
  group.add(new THREE.AmbientLight(0xffffff, 0.95));
  group.add(new THREE.HemisphereLight(0xfff1e6, 0x2b2d42, 0.65));

  const keyLight = new THREE.DirectionalLight(0xffffff, 1.35);
  keyLight.position.set(3, 5, 4);
  group.add(keyLight);

  const rimLight = new THREE.PointLight(0xe11d48, 0.65, 6);
  rimLight.position.set(1.4, 1.6, 1.5);
  group.add(rimLight);

  // Shared Materials
  const playerTex = track(createFlashPlayerTexture(0));
  const screenMat = track(new THREE.MeshStandardMaterial({ map: playerTex, roughness: 0.35 }));
  const bezelMat = track(new THREE.MeshStandardMaterial({ color: 0x1a1a1a, roughness: 0.45 }));
  const orangeMat = track(new THREE.MeshStandardMaterial({ color: 0xf77f00, roughness: 0.35 }));
  const redPlayMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xd62828,
      emissive: 0x9b2226,
      emissiveIntensity: 0.4,
      roughness: 0.3,
    })
  );
  const inkBlackMat = track(new THREE.MeshBasicMaterial({ color: 0x0b090a }));
  const catchlightMat = track(new THREE.MeshBasicMaterial({ color: 0xffffff }));
  const skinLightMat = track(new THREE.MeshStandardMaterial({ color: 0xf1c27d, roughness: 0.65 }));
  const skinPaleMat = track(new THREE.MeshStandardMaterial({ color: 0xe2d9d0, roughness: 0.62 }));
  const darkHairMat = track(new THREE.MeshStandardMaterial({ color: 0x141318, roughness: 0.75 }));
  const fighterShirtMat = track(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.6 }));
  const fighterPantsMat = track(new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.7 }));
  const horrorCoatMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x27121c,
      emissive: 0x3b0716,
      emissiveIntensity: 0.25,
      roughness: 0.58,
    })
  );
  const horrorTrousersMat = track(new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.75 }));
  const crimsonAccentMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xe11d48,
      emissive: 0x881337,
      emissiveIntensity: 0.45,
      roughness: 0.35,
    })
  );

  // 1. Thick-Bezel Flash Player Stage
  const stageGroup = new THREE.Group();
  stageGroup.position.set(0, 1.35, -0.2);

  const frame = new THREE.Mesh(track(new THREE.BoxGeometry(3.1, 2.35, 0.16)), bezelMat);
  const canvasPlane = new THREE.Mesh(track(new THREE.PlaneGeometry(2.85, 2.1)), screenMat);
  canvasPlane.position.z = 0.085;

  // 3D "PLAY" Triangle Button + Outline
  const playOutline = new THREE.Mesh(track(new THREE.CylinderGeometry(0.46, 0.46, 0.06, 3)), inkBlackMat);
  playOutline.rotation.set(Math.PI / 2, 0, -Math.PI / 2);
  playOutline.position.set(0, 0.05, 0.11);

  const playBtn = new THREE.Mesh(track(new THREE.CylinderGeometry(0.39, 0.39, 0.08, 3)), redPlayMat);
  playBtn.rotation.set(Math.PI / 2, 0, -Math.PI / 2);
  playBtn.position.set(0, 0.05, 0.12);

  stageGroup.add(frame, canvasPlane, playOutline, playBtn);
  group.add(stageGroup);

  // 2. Left Human Figure: Action / Fighter Character
  const fighter = createHumanFigure({
    track,
    skinMat: skinLightMat,
    topMat: fighterShirtMat,
    pantsMat: fighterPantsMat,
    shoeMat: inkBlackMat,
    hairMat: darkHairMat,
    accentMat: orangeMat,
    hasHeadband: true,
    hasCoatTail: false,
  });
  fighter.root.position.set(-1.35, 0.25, 0.65);
  fighter.root.rotation.y = 0.42;
  group.add(fighter.root);

  // 3. Right Human Figure: Horror Shorts Party-Style Gothic / Creepy Figure
  const horrorFigure = createHumanFigure({
    track,
    skinMat: skinPaleMat,
    topMat: horrorCoatMat,
    pantsMat: horrorTrousersMat,
    shoeMat: inkBlackMat,
    hairMat: darkHairMat,
    accentMat: crimsonAccentMat,
    hasHeadband: false,
    hasCoatTail: true,
  });

  // Normal dark eyes with small catchlights
  horrorFigure.eyeL.material = inkBlackMat;
  horrorFigure.eyeR.material = inkBlackMat;
  const glintGeo = track(new THREE.SphereGeometry(0.0045, 6, 6));
  const glintL = new THREE.Mesh(glintGeo, catchlightMat);
  glintL.position.set(0.004, 0.004, 0.012);
  const glintR = new THREE.Mesh(glintGeo, catchlightMat);
  glintR.position.set(0.004, 0.004, 0.012);
  horrorFigure.eyeL.add(glintL);
  horrorFigure.eyeR.add(glintR);

  horrorFigure.root.position.set(1.32, 0.25, 0.62);
  horrorFigure.root.rotation.y = -0.42;
  group.add(horrorFigure.root);

  // 4. Timeline Keyframe Scrub Bar Prop on Floor + Moving Playhead
  const scrubTrack = new THREE.Mesh(track(new THREE.BoxGeometry(3.4, 0.12, 0.25)), bezelMat);
  scrubTrack.position.set(0, 0.15, 0.55);
  group.add(scrubTrack);

  const keyframeGeo = track(new THREE.BoxGeometry(0.14, 0.16, 0.28));
  [-1.2, -0.5, 0.2, 0.9, 1.3].forEach((kx, idx) => {
    const kf = new THREE.Mesh(keyframeGeo, idx === 2 ? redPlayMat : orangeMat);
    kf.position.set(kx, 0.16, 0.55);
    group.add(kf);
  });

  const playhead = new THREE.Mesh(track(new THREE.BoxGeometry(0.05, 0.26, 0.32)), crimsonAccentMat);
  playhead.position.set(0, 0.2, 0.55);
  group.add(playhead);

  let lastTexUpdate = -1;

  return {
    group,
    background: 'radial-gradient(circle at 50% 45%, #2d2a32 0%, #16151a 65%, #09080b 100%)',
    description:
      'Revisit early-2000s browser animation and Newgrounds-era indie craft—where human action figures, dark horror storytellers, bold vector stages, timeline keyframe scrubbers, and glowing red play buttons brought frame-by-frame web cartoons to life.',
    update(t = 0) {
      const pulse = 1 + Math.sin(t * 4) * 0.04;
      playBtn.scale.setScalar(pulse);
      playOutline.scale.setScalar(pulse);

      // Scrub playhead moves smoothly along the timeline bar
      playhead.position.x = Math.sin(t * 0.9) * 1.45;

      // Fighter human stance: active guard and subtle knee/hip bounce
      fighter.hipGroup.position.y = 0.56 + Math.abs(Math.sin(t * 3.0)) * 0.025;
      fighter.armL.upperPivot.rotation.set(-0.55, 0, 0.32);
      fighter.armL.elbowPivot.rotation.x = -0.85;
      fighter.armR.upperPivot.rotation.set(-0.75 + Math.sin(t * 4.5) * 0.14, 0, -0.25);
      fighter.armR.elbowPivot.rotation.x = -0.95;
      fighter.legL.hipLegPivot.rotation.x = 0.22;
      fighter.legL.kneePivot.rotation.x = -0.35;
      fighter.legR.hipLegPivot.rotation.x = -0.24;
      fighter.legR.kneePivot.rotation.x = -0.25;
      fighter.headGroup.rotation.y = Math.sin(t * 1.6) * 0.12;

      // Horror human figure: stiff, eerie posture with slow head tilt and subtle arm raise
      horrorFigure.hipGroup.position.y = 0.56 + Math.sin(t * 1.8) * 0.015;
      horrorFigure.neckGroup.rotation.z = Math.sin(t * 1.1) * 0.14;
      horrorFigure.headGroup.rotation.z = Math.sin(t * 1.1) * 0.12;
      horrorFigure.headGroup.rotation.y = Math.cos(t * 0.8) * 0.18;
      horrorFigure.armL.upperPivot.rotation.set(-0.2, 0, 0.18 + Math.sin(t * 1.5) * 0.05);
      horrorFigure.armL.elbowPivot.rotation.x = -0.35;
      horrorFigure.armR.upperPivot.rotation.set(-0.55 + Math.cos(t * 2.1) * 0.08, 0, -0.22);
      horrorFigure.armR.elbowPivot.rotation.x = -0.65;
      horrorFigure.legL.hipLegPivot.rotation.x = 0.06;
      horrorFigure.legR.hipLegPivot.rotation.x = -0.06;

      // Throttle canvas texture redraws to ~12fps to keep rendering lightweight
      if (Math.floor(t * 12) !== lastTexUpdate) {
        lastTexUpdate = Math.floor(t * 12);
        const nextTex = createFlashPlayerTexture(t);
        screenMat.map = nextTex;
        screenMat.needsUpdate = true;
        playerTex.dispose();
      }
    },
    dispose() {
      disposables.forEach((d) => d.dispose?.());
      screenMat.map?.dispose?.();
    },
  };
}