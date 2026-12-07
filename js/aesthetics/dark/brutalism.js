import * as THREE from 'three';

export function createBrutalism() {
  const group = new THREE.Group();

  const concreteMat = new THREE.MeshStandardMaterial({
    color: 0x71717a,
    roughness: 0.9,
    metalness: 0.05,
  });

  const monolith = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.4, 0.7), concreteMat);
  group.add(monolith);

  const wingLeft = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.85, 0.55), concreteMat);
  wingLeft.position.set(-0.75, -0.2, 0.1);
  group.add(wingLeft);

  const wingRight = new THREE.Mesh(new THREE.BoxGeometry(0.55, 1.05, 0.55), concreteMat);
  wingRight.position.set(0.75, -0.1, -0.1);
  group.add(wingRight);

  return {
    group,
    description:
      'Raw poured concrete, heavy cantilevered massing, exposed structural geometry, and austere institutional scale.',
    background: 'radial-gradient(circle at 50% 35%, #a1a1aa 0%, #3f3f46 55%, #09090b 100%)',
    update(t, bounce, spring) {
      monolith.rotation.y = Math.sin(t * 0.3) * 0.25;
      wingLeft.position.y = -0.2 + Math.sin(t * 0.9) * 0.05;
      wingRight.position.y = -0.1 - Math.sin(t * 0.9) * 0.05;
      group.scale.setScalar(1 + spring * 0.16);
    },
  };
}