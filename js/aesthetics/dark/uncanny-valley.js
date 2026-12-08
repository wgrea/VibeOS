import * as THREE from 'three';

/**
 * Defines a Three.js aesthetic scene module for the "uncanny valley":
 * porcelain stillness, slight facial asymmetry, unblinking/misaligned gaze,
 * and subtle rhythmic tension.
 */
export function createUncannyValley() {
  const group = new THREE.Group();

  // Head pivot so subtle tilts originate near the base of the skull/neck
  const headPivot = new THREE.Group();
  headPivot.position.set(0, -0.15, 0);
  group.add(headPivot);

  const maskMat = new THREE.MeshPhysicalMaterial({
    color: 0xf1f5f9,
    roughness: 0.2,
    metalness: 0.02,
    clearcoat: 0.75,
    clearcoatRoughness: 0.14,
  });

  // Slightly elongated, narrow porcelain mask
  const faceGeo = new THREE.SphereGeometry(0.62, 48, 48);
  const face = new THREE.Mesh(faceGeo, maskMat);
  face.position.set(0, 0.15, 0);
  face.scale.set(0.84, 1.16, 0.78);
  headPivot.add(face);

  // Subtle brow ridge for human structure that still feels doll-like
  const browMat = new THREE.MeshPhysicalMaterial({
    color: 0xe2e8f0,
    roughness: 0.28,
    clearcoat: 0.45,
  });
  const brow = new THREE.Mesh(new THREE.CapsuleGeometry(0.032, 0.34, 8, 16), browMat);
  brow.rotation.z = Math.PI / 2;
  brow.rotation.y = 0.04; // Tiny intentional asymmetry
  brow.position.set(0, 0.36, 0.44);
  headPivot.add(brow);

  // Eyes: deep abyssal pupils + tiny glossy catchlight specks for lifelike-yet-vacant stares
  const pupilMat = new THREE.MeshBasicMaterial({ color: 0x050507 });
  const catchlightMat = new THREE.MeshBasicMaterial({ color: 0xffffff });

  const eyeGeo = new THREE.SphereGeometry(0.072, 24, 24);
  const glintGeo = new THREE.SphereGeometry(0.014, 12, 12);

  function createEye(x, y, z, scaleX = 1, scaleY = 1) {
    const eyeGroup = new THREE.Group();
    eyeGroup.position.set(x, y, z);

    const eyeball = new THREE.Mesh(eyeGeo, pupilMat);
    eyeball.scale.set(scaleX, scaleY, 0.72);
    eyeGroup.add(eyeball);

    const glint = new THREE.Mesh(glintGeo, catchlightMat);
    glint.position.set(0.024, 0.026, 0.056);
    eyeGroup.add(glint);

    return eyeGroup;
  }

  // Right eye sits a hair higher/wider—classic uncanny micro-asymmetry
  const leftEye = createEye(-0.185, 0.255, 0.455, 1.0, 0.96);
  const rightEye = createEye(0.185, 0.264, 0.455, 1.04, 1.0);
  headPivot.add(leftEye, rightEye);

  // Faint, expressionless mouth seam
  const mouthMat = new THREE.MeshBasicMaterial({ color: 0x1e293b });
  const mouth = new THREE.Mesh(new THREE.CapsuleGeometry(0.012, 0.17, 6, 12), mouthMat);
  mouth.rotation.z = Math.PI / 2;
  mouth.scale.set(1, 1, 0.4);
  mouth.position.set(0.005, 0.02, 0.475);
  headPivot.add(mouth);

  // Store baseline transforms so animation stays smooth and drift-free
  const baseScale = 1;

  return {
    group,
    description:
      'Almost-human symmetry that feels slightly off—porcelain stillness, subtle head tilts, misaligned gaze, and creeping disquiet.',
    background:
      'radial-gradient(circle at 50% 35%, #64748b 0%, #1e1b4b 55%, #09090b 100%)',

    /**
     * @param {number} t - Elapsed time in seconds
     * @param {number} bounce - Rhythmic bounce factor
     * @param {number} spring - Spring impulse factor
     */
    update(t, bounce, spring) {
      // Unhurried, slightly mechanical head scan and tilt
      headPivot.rotation.y = Math.sin(t * 0.75) * 0.22 + Math.sin(t * 2.1) * 0.015;
      headPivot.rotation.z = Math.cos(t * 0.48) * 0.085;
      headPivot.rotation.x = Math.sin(t * 0.35 + 0.6) * 0.045 - bounce * 0.02;

      // Eyes track slightly out of sync with the head, creating an unsettling stare
      const gazeX = -Math.sin(t * 0.75) * 0.08 + Math.sin(t * 1.9) * 0.025;
      const gazeY = Math.cos(t * 0.6) * 0.03;

      leftEye.rotation.y = gazeX;
      leftEye.rotation.x = gazeY;

      rightEye.rotation.y = gazeX * 0.92 + 0.03;
      rightEye.rotation.x = gazeY - 0.015;

      // Subtle tension in the mouth line on spring impulses
      mouth.scale.x = 1 + Math.max(0, spring) * 0.14;
      mouth.position.y = 0.02 - Math.max(0, spring) * 0.015;

      group.scale.setScalar(baseScale + spring * 0.18);
    },
  };
}