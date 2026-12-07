import * as THREE from 'three';

export function createQuietLuxury() {
  const group = new THREE.Group();

  const cashmereMat = new THREE.MeshPhysicalMaterial({
    color: 0xe7e5e4,
    roughness: 0.75,
    sheen: 0.65,
    sheenColor: 0xfafaf9,
  });

  const stoneMat = new THREE.MeshStandardMaterial({
    color: 0xa8a29e,
    roughness: 0.5,
    metalness: 0.1,
  });

  const block = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.42, 0.72), cashmereMat);
  group.add(block);

  const clasp = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.03, 12, 32), stoneMat);
  clasp.position.set(0, 0.32, 0);
  clasp.rotation.x = Math.PI / 2;
  group.add(clasp);

  return {
    group,
    description:
      'Logo-free restraint, warm oatmeal and stone neutrals, tactile cashmere texture, and understated tailored polish.',
    background: 'radial-gradient(circle at 50% 35%, #f5f5f4 0%, #a8a29e 60%, #44403c 100%)',
    update(t, bounce, spring) {
      block.rotation.y = Math.sin(t * 0.45) * 0.25;
      clasp.position.y = 0.32 + Math.sin(t * 1.4) * 0.04;
      group.scale.setScalar(1 + spring * 0.16);
    },
  };
}