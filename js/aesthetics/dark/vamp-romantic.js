import * as THREE from 'three';

export function createVampRomantic() {
  const group = new THREE.Group();

  const velvetMat = new THREE.MeshPhysicalMaterial({
    color: 0x881337,
    emissive: 0x4c0519,
    emissiveIntensity: 0.4,
    roughness: 0.55,
    sheen: 0.8,
    sheenColor: 0xfb7185,
  });

  const spire = new THREE.Mesh(new THREE.ConeGeometry(0.45, 1.35, 6), velvetMat);
  group.add(spire);

  const rubyMat = new THREE.MeshPhysicalMaterial({
    color: 0xe11d48,
    emissive: 0x9f1239,
    emissiveIntensity: 0.5,
    roughness: 0.08,
    clearcoat: 1.0,
  });

  const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), rubyMat);
  gem.position.set(0, 0.9, 0);
  group.add(gem);

  return {
    group,
    description:
      'Gothic candlelit drama, crimson velvet shadows, ornate silhouettes, and tragic romantic intensity.',
    background: 'radial-gradient(circle at 50% 35%, #881337 0%, #2a0a18 60%, #090508 100%)',
    update(t, bounce, spring) {
      spire.rotation.y = t * 0.25;
      gem.rotation.y = -t * 0.8;
      gem.position.y = 0.9 + Math.sin(t * 2.0) * 0.06;
      group.scale.setScalar(1 + spring * 0.22);
    },
  };
}