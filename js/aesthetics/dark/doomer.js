import * as THREE from 'three';

export function createDoomer() {
  const group = new THREE.Group();

  const lampMat = new THREE.MeshStandardMaterial({
    color: 0x94a3b8,
    emissive: 0x475569,
    emissiveIntensity: 0.3,
    roughness: 0.75,
  });

  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 1.8, 12), lampMat);
  group.add(pole);

  const head = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.24, 16), lampMat);
  head.position.set(0.12, 0.88, 0);
  head.rotation.z = -0.35;
  group.add(head);

  const rainMat = new THREE.MeshBasicMaterial({
    color: 0x64748b,
    transparent: true,
    opacity: 0.6,
  });

  const drops = [];
  const dropGeo = new THREE.CylinderGeometry(0.012, 0.012, 0.22, 6);
  for (let i = 0; i < 14; i++) {
    const drop = new THREE.Mesh(dropGeo, rainMat);
    const x = ((i % 7) - 3) * 0.28;
    const y = ((i % 3) - 1) * 0.6;
    const z = (Math.floor(i / 7) - 0.5) * 0.6;
    drop.position.set(x, y, z);
    group.add(drop);
    drops.push({ mesh: drop, x, z, offset: i * 0.45 });
  }

  return {
    group,
    description:
      'Rain-slicked night walks, sodium streetlights, concrete apartment blocks, and quiet nocturnal introspection.',
    background: 'radial-gradient(circle at 50% 35%, #334155 0%, #0f172a 60%, #030712 100%)',
    update(t, bounce, spring) {
      drops.forEach((d) => {
        d.mesh.position.y = 1.0 - (((t * 1.4 + d.offset) % 2.0));
      });
      group.scale.setScalar(1 + spring * 0.14);
    },
  };
}