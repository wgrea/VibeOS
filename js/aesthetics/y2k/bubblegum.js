import * as THREE from 'three';

export function createBubblegumY2k() {
  const group = new THREE.Group();

  const glossPinkMat = new THREE.MeshPhysicalMaterial({
    color: 0xf472b6,
    emissive: 0xdb2777,
    emissiveIntensity: 0.25,
    roughness: 0.1,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
  });

  const bubble = new THREE.Mesh(new THREE.SphereGeometry(0.58, 32, 32), glossPinkMat);
  group.add(bubble);

  const mintMat = new THREE.MeshPhysicalMaterial({
    color: 0x67e8f9,
    emissive: 0x06b6d4,
    emissiveIntensity: 0.22,
    roughness: 0.14,
    clearcoat: 0.9,
  });

  const charms = [];
  const charmGeo = new THREE.TorusGeometry(0.18, 0.055, 12, 28);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const charm = new THREE.Mesh(charmGeo, mintMat);
    charm.position.set(Math.cos(a) * 1.12, 0, Math.sin(a) * 1.12);
    group.add(charm);
    charms.push({ mesh: charm, angle: a, phase: i * 0.7 });
  }

  return {
    group,
    description:
      'Glossy turn-of-the-millennium pop optimism—bubblegum pink plastic, icy cyan accents, bouncy motion, and bright teen-pop polish.',
    background: 'radial-gradient(circle at 50% 30%, #fbcfe8 0%, #f472b6 50%, #38bdf8 100%)',
    update(t, bounce, spring) {
      bubble.scale.setScalar(1 + Math.sin(t * 2.4) * 0.05);

      charms.forEach((c) => {
        const a = c.angle + t * 0.45;
        c.mesh.position.x = Math.cos(a) * 1.12;
        c.mesh.position.z = Math.sin(a) * 1.12;
        c.mesh.position.y = Math.sin(t * 2.2 + c.phase) * 0.16;
      });

      group.scale.setScalar(1 + spring * 0.25);
    },
  };
}