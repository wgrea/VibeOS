import * as THREE from 'three';

export function createNeoDeco() {
  const group = new THREE.Group();

  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    metalness: 0.85,
    roughness: 0.22,
  });

  const tealMat = new THREE.MeshPhysicalMaterial({
    color: 0x0d9488,
    roughness: 0.18,
    metalness: 0.25,
    clearcoat: 0.9,
  });

  const tower = new THREE.Mesh(new THREE.OctahedronGeometry(0.62, 0), brassMat);
  tower.scale.set(0.85, 1.45, 0.85);
  group.add(tower);

  const fanRing = new THREE.Mesh(new THREE.TorusGeometry(1.05, 0.04, 6, 6), tealMat);
  group.add(fanRing);

  return {
    group,
    description:
      'Geometric sunburst symmetry, stepped metallic silhouettes, and jewel-toned Art Deco revived with modern gloss.',
    background: 'radial-gradient(circle at 50% 35%, #115e59 0%, #134e4a 55%, #042f2e 100%)',
    update(t, bounce, spring) {
      tower.rotation.y = t * 0.4;
      fanRing.rotation.z = -t * 0.3;
      group.scale.setScalar(1 + spring * 0.22);
    },
  };
}