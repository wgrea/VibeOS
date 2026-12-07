import * as THREE from 'three';

export function createIndiePop() {
  const group = new THREE.Group();

  const prismMat = new THREE.MeshPhysicalMaterial({
    color: 0x34d399,
    emissive: 0x10b981,
    emissiveIntensity: 0.25,
    roughness: 0.12,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
  });
  const prism = new THREE.Mesh(new THREE.DodecahedronGeometry(0.62, 0), prismMat);
  group.add(prism);

  const accentMat = new THREE.MeshPhysicalMaterial({
    color: 0xfef08a,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.3,
    roughness: 0.18,
    clearcoat: 0.85,
  });
  const nodes = [];
  const nodeGeo = new THREE.BoxGeometry(0.18, 0.18, 0.18);
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2;
    const node = new THREE.Mesh(nodeGeo, accentMat);
    node.position.set(Math.cos(angle) * 1.2, 0, Math.sin(angle) * 1.2);
    group.add(node);
    nodes.push({ mesh: node, angle, phase: i * 0.5 });
  }

  return {
    group,
    description:
      'Bright, sunlit, hook-driven optimism—blending jangly melodies, thrift-store color pops, and breezy day-trip energy.',
    background: 'radial-gradient(circle at 50% 30%, #fef08a 0%, #6ee7b7 50%, #38bdf8 100%)',
    update(t, bounce, spring) {
      prism.rotation.x = t * 0.45;
      prism.rotation.y = t * 0.6;

      nodes.forEach((n) => {
        const a = n.angle - t * 0.45;
        n.mesh.position.x = Math.cos(a) * 1.2;
        n.mesh.position.z = Math.sin(a) * 1.2;
        n.mesh.position.y = Math.sin(t * 2.4 + n.phase) * 0.22;
        n.mesh.rotation.z = t * 1.2;
      });

      group.scale.setScalar(1 + spring * 0.25);
    },
  };
}