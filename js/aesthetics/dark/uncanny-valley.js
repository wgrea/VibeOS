import * as THREE from 'three';

/**
 * Defines a Three.js aesthetic scene module for the "uncanny valley":
 * a round model-train style face twisted into uncanny valley stillness,
 * slight asymmetry, misaligned unblinking gaze, and subtle rhythmic tension.
 */
export function createUncannyValley() {
  const group = new THREE.Group();

  // Head pivot so subtle tilts originate near the base of the skull/neck
  const headPivot = new THREE.Group();
  headPivot.position.set(0, -0.1, 0);
  group.add(headPivot);

  const maskMat = new THREE.MeshPhysicalMaterial({
    color: 0xf1f5f9,
    roughness: 0.22,
    metalness: 0.02,
    clearcoat: 0.72,
    clearcoatRoughness: 0.16,
  });

  // Round, full model-train smokebox face
  const faceGeo = new THREE.SphereGeometry(0.64, 48, 48);
  const face = new THREE.Mesh(faceGeo, maskMat);
  face.position.set(0, 0.12, 0);
  face.scale.set(1.04, 1.02, 0.72);
  headPivot.add(face);

  // Fuller lower cheeks blended into the circular silhouette
  const cheekGeo = new THREE.SphereGeometry(0.56, 40, 40);
  const lowerFace = new THREE.Mesh(cheekGeo, maskMat);
  lowerFace.position.set(0.003, -0.02, 0.02);
  lowerFace.scale.set(1.02, 0.86, 0.74);
  headPivot.add(lowerFace);

  // Subtle sculpted cheek rounds (no rimmed glasses)
  const leftCheek = new THREE.Mesh(new THREE.SphereGeometry(0.14, 24, 24), maskMat);
  leftCheek.position.set(-0.27, 0.04, 0.37);
  leftCheek.scale.set(1.1, 0.9, 0.65);

  const rightCheek = new THREE.Mesh(new THREE.SphereGeometry(0.14, 24, 24), maskMat);
  rightCheek.position.set(0.27, 0.045, 0.37);
  rightCheek.scale.set(1.1, 0.9, 0.65);
  headPivot.add(leftCheek, rightCheek);

  // Separate, subtle arched eyebrows (with slight uncanny asymmetry)
  const browMat = new THREE.MeshPhysicalMaterial({
    color: 0xcbd5e1,
    roughness: 0.32,
    clearcoat: 0.35,
  });
  const browGeo = new THREE.CapsuleGeometry(0.018, 0.14, 6, 12);

  const leftBrow = new THREE.Mesh(browGeo, browMat);
  leftBrow.rotation.z = Math.PI / 2 - 0.12;
  leftBrow.position.set(-0.21, 0.355, 0.42);

  const rightBrow = new THREE.Mesh(browGeo, browMat);
  rightBrow.rotation.z = Math.PI / 2 + 0.16;
  rightBrow.position.set(0.21, 0.368, 0.42);
  headPivot.add(leftBrow, rightBrow);

  // Sculpted nose bridge & rounded tip
  const noseBridge = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.036, 0.1, 8, 12),
    maskMat
  );
  noseBridge.position.set(0.003, 0.17, 0.455);
  noseBridge.rotation.x = -0.22;
  headPivot.add(noseBridge);

  const noseTip = new THREE.Mesh(
    new THREE.SphereGeometry(0.072, 24, 24),
    maskMat
  );
  noseTip.position.set(0.004, 0.11, 0.49);
  noseTip.scale.set(1.08, 0.88, 0.9);
  headPivot.add(noseTip);

  // Clean rimless eyes: white sclera + dark pupils + glossy catchlights
  const scleraMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.24,
    metalness: 0.0,
  });
  const pupilMat = new THREE.MeshBasicMaterial({ color: 0x050507 });
  const catchlightMat = new THREE.MeshBasicMaterial({ color: 0xffffff });

  const scleraGeo = new THREE.SphereGeometry(0.095, 24, 24);
  const pupilGeo = new THREE.SphereGeometry(0.05, 20, 20);
  const glintGeo = new THREE.SphereGeometry(0.014, 12, 12);

  function createEye(x, y, z, scaleX = 1, scaleY = 1, pupilOffsetX = 0, pupilOffsetY = 0) {
    const eyeGroup = new THREE.Group();
    eyeGroup.position.set(x, y, z);
    eyeGroup.scale.set(scaleX, scaleY, 0.72);

    const sclera = new THREE.Mesh(scleraGeo, scleraMat);
    eyeGroup.add(sclera);

    const gazePivot = new THREE.Group();
    const pupil = new THREE.Mesh(pupilGeo, pupilMat);
    pupil.position.set(pupilOffsetX, pupilOffsetY, 0.068);
    pupil.scale.set(0.96, 1.04, 0.55);

    const glint = new THREE.Mesh(glintGeo, catchlightMat);
    glint.position.set(pupilOffsetX + 0.019, pupilOffsetY + 0.023, 0.092);

    gazePivot.add(pupil, glint);
    eyeGroup.add(gazePivot);

    return { eyeGroup, gazePivot };
  }

  // Slight height & scale asymmetry between left and right eyes
  const leftEyeObj = createEye(-0.21, 0.235, 0.425, 1.0, 0.96, 0.008, 0.005);
  const rightEyeObj = createEye(0.21, 0.244, 0.425, 1.04, 1.02, -0.01, -0.006);
  headPivot.add(leftEyeObj.eyeGroup, rightEyeObj.eyeGroup);

  // Stiff, slightly upturned model-like mouth seam
  const mouthMat = new THREE.MeshBasicMaterial({ color: 0x1e293b });
  const mouthGroup = new THREE.Group();
  mouthGroup.position.set(0.004, -0.04, 0.455);
  mouthGroup.rotation.x = -0.1;

  const mouthCenter = new THREE.Mesh(new THREE.CapsuleGeometry(0.013, 0.16, 6, 12), mouthMat);
  mouthCenter.rotation.z = Math.PI / 2;
  mouthCenter.scale.set(1, 1, 0.45);
  mouthGroup.add(mouthCenter);

  const leftCorner = new THREE.Mesh(new THREE.SphereGeometry(0.014, 10, 10), mouthMat);
  leftCorner.position.set(-0.09, 0.015, -0.006);
  const rightCorner = new THREE.Mesh(new THREE.SphereGeometry(0.014, 10, 10), mouthMat);
  rightCorner.position.set(0.09, 0.019, -0.006);
  mouthGroup.add(leftCorner, rightCorner);

  headPivot.add(mouthGroup);

  const baseScale = 1;

  return {
    group,
    description:
      'A round model-train style face twisted into the uncanny valley—sculpted cheeks and nose paired with porcelain stillness, subtle head tilts, misaligned gaze, and creeping disquiet.',
    background:
      'radial-gradient(circle at 50% 35%, #64748b 0%, #1e1b4b 55%, #09090b 100%)',

    /**
     * @param {number} t - Elapsed time in seconds
     * @param {number} bounce - Rhythmic bounce factor
     * @param {number} spring - Spring impulse factor
     */
    update(t, bounce, spring) {
      // Unhurried, slightly mechanical head scan and tilt
      headPivot.rotation.y = Math.sin(t * 0.75) * 0.2 + Math.sin(t * 2.1) * 0.014;
      headPivot.rotation.z = Math.cos(t * 0.48) * 0.08;
      headPivot.rotation.x = Math.sin(t * 0.35 + 0.6) * 0.045 - bounce * 0.02;

      // Pupils drift slightly out of sync with the head for an unblinking, off-kilter stare
      const gazeX = -Math.sin(t * 0.75) * 0.08 + Math.sin(t * 1.9) * 0.025;
      const gazeY = Math.cos(t * 0.6) * 0.03;

      leftEyeObj.gazePivot.rotation.y = gazeX;
      leftEyeObj.gazePivot.rotation.x = gazeY;

      rightEyeObj.gazePivot.rotation.y = gazeX * 0.88 + 0.04;
      rightEyeObj.gazePivot.rotation.x = gazeY - 0.02;

      // Subtle tension in the mouth line on spring impulses
      mouthGroup.scale.x = 1 + Math.max(0, spring) * 0.14;
      mouthGroup.position.y = -0.04 - Math.max(0, spring) * 0.015;

      group.scale.setScalar(baseScale + spring * 0.18);
    },
  };
}