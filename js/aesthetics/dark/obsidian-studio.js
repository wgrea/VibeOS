import * as THREE from 'three';

export function createObsidianStudio() {
  const group = new THREE.Group();

  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x18181b,
    emissive: 0x312e81,
    emissiveIntensity: 0.25,
    roughness: 0.1,
    metalness: 0.2,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
  });

  const slab = new THREE.Mesh(new THREE.OctahedronGeometry(0.7, 0), glassMat);
  slab.scale.set(1.1, 1.35, 0.45);
  group.add(slab);

  const rimMat = new THREE.MeshBasicMaterial({
    color: 0xa78bfa,
    wireframe: true,
  });
  const halo = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.02, 10, 48), rimMat);
  halo.rotation.x = Math.PI / 2.5;
  group.add(halo);

  return {
    group,
    description:
      'Dark-glass precision, deep violet rim lighting, and quiet focus built for late-night creative and technical work.',
    background: 'radial-gradient(circle at 50% 35%, #2e1065 0%, #09090b 65%, #020205 100%)',
    update(t, bounce, spring) {
      slab.rotation.y = t * 0.35;
      halo.rotation.z = -t * 0.25;
      group.scale.setScalar(1 + spring * 0.2);
    },
  };
}