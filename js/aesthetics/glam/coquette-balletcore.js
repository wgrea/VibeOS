import * as THREE from 'three';

/**
 * Defines a Three.js scene module for "coquette-balletcore":
 * satin bows, blush palettes, pearl accents, and poised, graceful motion.
 */
export function createCoquetteBalletcore() {
  const group = new THREE.Group();
  const disposables = [];
  const track = (item) => {
    disposables.push(item);
    return item;
  };

  const bowRig = new THREE.Group();
  group.add(bowRig);

  const ribbonMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xfbcfe8,
      emissive: 0xf472b6,
      emissiveIntensity: 0.2,
      roughness: 0.25,
      metalness: 0.02,
      sheen: 0.9,
      sheenRoughness: 0.38,
      sheenColor: 0xffffff,
    })
  );

  const satinTrimMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xf9a8d4,
      emissive: 0xdb2777,
      emissiveIntensity: 0.16,
      roughness: 0.2,
      clearcoat: 0.55,
      clearcoatRoughness: 0.2,
    })
  );

  // Outer & inner bow loops
  const outerLoopGeo = track(new THREE.TorusGeometry(0.42, 0.08, 16, 40));
  const innerLoopGeo = track(new THREE.TorusGeometry(0.24, 0.032, 12, 32));

  const loopLeft = new THREE.Mesh(outerLoopGeo, ribbonMat);
  loopLeft.position.set(-0.38, 0.08, 0);
  loopLeft.rotation.z = 0.35;

  const loopRight = new THREE.Mesh(outerLoopGeo, ribbonMat);
  loopRight.position.set(0.38, 0.08, 0);
  loopRight.rotation.z = -0.35;

  const innerLoopLeft = new THREE.Mesh(innerLoopGeo, satinTrimMat);
  innerLoopLeft.position.set(-0.33, 0.08, 0.04);
  innerLoopLeft.rotation.z = 0.35;

  const innerLoopRight = new THREE.Mesh(innerLoopGeo, satinTrimMat);
  innerLoopRight.position.set(0.33, 0.08, 0.04);
  innerLoopRight.rotation.z = -0.35;

  bowRig.add(loopLeft, loopRight, innerLoopLeft, innerLoopRight);

  // Center knot + ribbon tails
  const knot = new THREE.Mesh(track(new THREE.SphereGeometry(0.11, 16, 16)), satinTrimMat);
  knot.scale.set(1.15, 0.95, 0.85);
  knot.position.set(0, 0.06, 0.05);
  bowRig.add(knot);

  const tailGeo = track(new THREE.BoxGeometry(0.14, 0.64, 0.025));
  const tailLeft = new THREE.Mesh(tailGeo, ribbonMat);
  tailLeft.position.set(-0.14, -0.31, -0.02);
  tailLeft.rotation.z = 0.22;

  const tailRight = new THREE.Mesh(tailGeo, ribbonMat);
  tailRight.position.set(0.14, -0.31, -0.02);
  tailRight.rotation.z = -0.22;
  bowRig.add(tailLeft, tailRight);

  // Orbiting pearls
  const pearlMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xfff1f2,
      roughness: 0.12,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
    })
  );

  const pearls = [];
  const pearlGeo = track(new THREE.SphereGeometry(0.065, 16, 16));
  const pearlCount = 8;

  for (let i = 0; i < pearlCount; i++) {
    const a = (i / pearlCount) * Math.PI * 2;
    const baseY = Math.sin(a) * 0.45;
    const pearl = new THREE.Mesh(pearlGeo, pearlMat);
    pearl.position.set(Math.cos(a) * 1.05, baseY, Math.sin(a) * 0.55);
    group.add(pearl);
    pearls.push({ mesh: pearl, angle: a, baseY });
  }

  return {
    group,
    description:
      'Satin bows, barre-inspired poise, blush palettes, and delicate pearl accents balanced with soft runway grace.',
    background: 'radial-gradient(circle at 50% 35%, #fdf2f8 0%, #f9a8d4 55%, #be185d 100%)',
    update(t = 0, bounce = 0, spring = 0) {
      group.rotation.y = Math.sin(t * 0.6) * 0.25;

      // Subtle barre-like lift and tilt from `bounce`
      bowRig.position.y = bounce * 0.08;
      bowRig.rotation.z = Math.sin(t * 0.9) * 0.03 - bounce * 0.04;

      // Gentle ribbon-tail sway
      tailLeft.rotation.z = 0.22 + Math.sin(t * 1.5) * 0.05;
      tailRight.rotation.z = -0.22 - Math.sin(t * 1.5) * 0.05;

      // Orbiting and gently undulating pearls
      pearls.forEach((p, idx) => {
        const a = p.angle + t * 0.45;
        p.mesh.position.x = Math.cos(a) * 1.05;
        p.mesh.position.z = Math.sin(a) * 0.55;
        p.mesh.position.y = p.baseY + Math.sin(t * 1.8 + idx * 0.7) * 0.04 + bounce * 0.03;
      });

      group.scale.setScalar(1 + spring * 0.22);
    },
    dispose() {
      disposables.forEach((d) => d?.dispose?.());
    },
  };
}