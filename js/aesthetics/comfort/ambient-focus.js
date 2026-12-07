import * as THREE from 'three';

export function createAmbientFocus() {
  const group = new THREE.Group();

  const coreMat = new THREE.MeshPhysicalMaterial({
    color: 0x7dd3fc,
    emissive: 0x0284c7,
    emissiveIntensity: 0.35,
    roughness: 0.2,
    clearcoat: 0.8,
  });
  const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.55, 1), coreMat);
  group.add(core);

  const ringMat = new THREE.MeshPhysicalMaterial({
    color: 0xcbd5e1,
    roughness: 0.35,
    metalness: 0.15,
    transparent: true,
    opacity: 0.75,
  });
  const outerRing = new THREE.Mesh(new THREE.TorusGeometry(1.05, 0.04, 16, 64), ringMat);
  outerRing.rotation.x = Math.PI / 3;
  group.add(outerRing);

  const pulses = [];
  const pulseGeo = new THREE.SphereGeometry(0.06, 12, 12);
  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * Math.PI * 2;
    const dot = new THREE.Mesh(pulseGeo, coreMat);
    dot.position.set(Math.cos(angle) * 1.05, 0, Math.sin(angle) * 1.05);
    group.add(dot);
    pulses.push({ mesh: dot, angle });
  }

  return {
    group,
    description:
      'Uncluttered calm designed for deep concentration—pairing steady harmonic drones, soft slate-and-sky gradients, and slow, low-distraction geometric motion.',
    background: 'radial-gradient(circle at 50% 35%, #bae6fd 0%, #64748b 55%, #1e293b 100%)',
    update(t, bounce, spring) {
      core.rotation.y = t * 0.25;
      core.rotation.x = Math.sin(t * 0.6) * 0.2;
      outerRing.rotation.z = t * 0.18;

      pulses.forEach((p, idx) => {
        const a = p.angle + t * 0.25;
        p.mesh.position.x = Math.cos(a) * 1.05;
        p.mesh.position.z = Math.sin(a) * 1.05;
        p.mesh.position.y = Math.sin(t * 1.2 + idx) * 0.14;
      });

      group.scale.setScalar(1 + spring * 0.18);
    },
  };
}