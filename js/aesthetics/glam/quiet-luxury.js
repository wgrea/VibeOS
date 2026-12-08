import * as THREE from 'three';

/**
 * Defines a Three.js scene module for "quiet-luxury":
 * logo-free restraint, warm oatmeal and stone neutrals,
 * tactile cashmere texture, and understated tailored polish.
 */
export function createQuietLuxury() {
  const group = new THREE.Group();
  const disposables = [];
  const track = (item) => {
    disposables.push(item);
    return item;
  };

  const luxuryRig = new THREE.Group();
  group.add(luxuryRig);

  const cashmereMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xe7e5e4,
      emissive: 0x1c1917,
      emissiveIntensity: 0.08,
      roughness: 0.75,
      metalness: 0.01,
      sheen: 0.72,
      sheenRoughness: 0.48,
      sheenColor: 0xfafaf9,
    })
  );

  const pipedTrimMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xd6d3d1,
      roughness: 0.65,
      sheen: 0.5,
      sheenColor: 0xffffff,
    })
  );

  const stoneMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xa8a29e,
      roughness: 0.5,
      metalness: 0.1,
    })
  );

  const hardwareMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x78716c,
      roughness: 0.32,
      metalness: 0.55,
    })
  );

  // 1. Folded Cashmere Block with Subtle Tailored Trim
  const bodyGroup = new THREE.Group();
  luxuryRig.add(bodyGroup);

  const block = new THREE.Mesh(
    track(new THREE.BoxGeometry(1.1, 0.42, 0.72)),
    cashmereMat
  );
  bodyGroup.add(block);

  // Subtle folded seam / welt band around the middle of the block
  const weltBand = new THREE.Mesh(
    track(new THREE.BoxGeometry(1.13, 0.045, 0.75)),
    pipedTrimMat
  );
  weltBand.position.set(0, 0.04, 0);
  bodyGroup.add(weltBand);

  // Understated top collar/flap accent
  const topFlap = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.98, 0.03, 0.58)),
    pipedTrimMat
  );
  topFlap.position.set(0, 0.225, 0);
  bodyGroup.add(topFlap);

  // 2. Restrained Stone Ring & Brushed Hardware Bar
  const claspRig = new THREE.Group();
  claspRig.position.set(0, 0.32, 0);
  luxuryRig.add(claspRig);

  const clasp = new THREE.Mesh(
    track(new THREE.TorusGeometry(0.24, 0.03, 14, 36)),
    stoneMat
  );
  clasp.rotation.x = Math.PI / 2;
  claspRig.add(clasp);

  const bar = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.018, 0.018, 0.52, 12)),
    hardwareMat
  );
  bar.rotation.z = Math.PI / 2;
  bar.position.set(0, -0.04, 0);
  claspRig.add(bar);

  return {
    group,
    description:
      'Logo-free restraint, warm oatmeal and stone neutrals, tactile cashmere texture, and understated tailored polish.',
    background: 'radial-gradient(circle at 50% 35%, #f5f5f4 0%, #a8a29e 60%, #44403c 100%)',
    update(t = 0, bounce = 0, spring = 0) {
      luxuryRig.position.y = bounce * 0.05;
      bodyGroup.rotation.y = Math.sin(t * 0.45) * 0.25;
      bodyGroup.rotation.z = Math.cos(t * 0.6) * 0.015;

      claspRig.position.y = 0.32 + Math.sin(t * 1.4) * 0.04 + bounce * 0.02;
      claspRig.rotation.y = -Math.sin(t * 0.45) * 0.14;

      group.scale.setScalar(1 + spring * 0.16);
    },
    dispose() {
      disposables.forEach((d) => d?.dispose?.());
    },
  };
}