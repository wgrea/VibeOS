import * as THREE from 'three';

export function createHyperpopY2k() {
  const group = new THREE.Group();

  const chromeMat = new THREE.MeshPhysicalMaterial({
    color: 0xf0abfc,
    emissive: 0xc026d3,
    emissiveIntensity: 0.45,
    metalness: 0.65,
    roughness: 0.12,
    clearcoat: 1.0,
  });

  const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.62, 0), chromeMat);
  group.add(crystal);

  const voltMat = new THREE.MeshBasicMaterial({
    color: 0xa3e635,
    wireframe: true,
  });

  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.08, 0.045, 8, 32), voltMat);
  group.add(ring);

  return {
    group,
    description:
      'High-voltage digital rush—pitched-up pop hooks, metallic orchid-and-lime contrast, sharp geometry, and kinetic overdrive.',
    background: 'radial-gradient(circle at 50% 30%, #e879f9 0%, #4c1d95 55%, #090d16 100%)',
    update(t, bounce, spring) {
      crystal.rotation.x = t * 0.85;
      crystal.rotation.y = t * 1.1;
      ring.rotation.x = -t * 0.6;
      ring.rotation.y = t * 0.5;
      group.scale.setScalar(1 + spring * 0.28);
    },
  };
}