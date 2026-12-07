import * as THREE from 'three';

export function createAtompunk() {
  const group = new THREE.Group();

  // 1. Chrome Atomic Nucleus Core
  const chromeMat = new THREE.MeshPhysicalMaterial({
    color: 0xe2e8f0,
    emissive: 0x0ea5e9,
    emissiveIntensity: 0.25,
    metalness: 0.9,
    roughness: 0.14,
    clearcoat: 1.0,
  });

  const nucleus = new THREE.Mesh(new THREE.SphereGeometry(0.42, 28, 28), chromeMat);
  group.add(nucleus);

  // 2. Tilted Space-Age Electron Orbit Rings
  const orbitMat = new THREE.MeshStandardMaterial({
    color: 0xf97316,
    emissive: 0xea580c,
    emissiveIntensity: 0.3,
    metalness: 0.4,
    roughness: 0.25,
  });

  const ringA = new THREE.Mesh(new THREE.TorusGeometry(1.05, 0.025, 12, 64), orbitMat);
  ringA.rotation.set(Math.PI / 4, 0.2, 0);
  group.add(ringA);

  const ringB = new THREE.Mesh(new THREE.TorusGeometry(1.05, 0.025, 12, 64), orbitMat);
  ringB.rotation.set(-Math.PI / 4, -0.35, Math.PI / 3);
  group.add(ringB);

  const ringC = new THREE.Mesh(new THREE.TorusGeometry(1.05, 0.025, 12, 64), orbitMat);
  ringC.rotation.set(0.3, Math.PI / 2.2, 0.5);
  group.add(ringC);

  return {
    group,
    description:
      'Mid-century space-age optimism—boomerang curves, brushed chrome, atomic starburst rings, and 1950s–1960s cosmic modernism.',
    background: 'radial-gradient(circle at 50% 30%, #7dd3fc 0%, #0369a1 55%, #082f49 100%)',
    update(t, bounce, spring) {
      nucleus.rotation.y = t * 0.5;
      ringA.rotation.z = t * 0.45;
      ringB.rotation.x = -t * 0.55;
      ringC.rotation.y = t * 0.35;

      group.scale.setScalar(1 + spring * 0.24);
    },
  };
}