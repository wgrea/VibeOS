import * as THREE from 'three';

export function createHorrorSwamp() {
  const group = new THREE.Group();

  // 1. Murky Bayou Water Disc
  const waterMat = new THREE.MeshPhysicalMaterial({
    color: 0x064e3b,
    emissive: 0x022c22,
    emissiveIntensity: 0.35,
    roughness: 0.15,
    clearcoat: 0.95,
    transparent: true,
    opacity: 0.88,
  });
  const bog = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.25, 0.08, 32), waterMat);
  bog.position.y = -0.45;
  group.add(bog);

  // 2. Gnarled Cypress Trunks
  const barkMat = new THREE.MeshStandardMaterial({
    color: 0x1c1917,
    roughness: 0.95,
  });
  const trunkA = new THREE.Mesh(new THREE.ConeGeometry(0.18, 1.45, 8), barkMat);
  trunkA.position.set(-0.42, 0.22, -0.15);
  trunkA.rotation.z = -0.12;
  group.add(trunkA);

  const trunkB = new THREE.Mesh(new THREE.ConeGeometry(0.14, 1.2, 8), barkMat);
  trunkB.position.set(0.48, 0.12, 0.2);
  trunkB.rotation.z = 0.15;
  group.add(trunkB);

  // 3. Eerie Will-o'-the-Wisp Marsh Lights
  const wispMat = new THREE.MeshBasicMaterial({ color: 0xa3e635 });
  const wisps = [];
  const wispGeo = new THREE.SphereGeometry(0.045, 10, 10);
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2;
    const wisp = new THREE.Mesh(wispGeo, wispMat);
    wisp.position.set(Math.cos(a) * 0.85, -0.1, Math.sin(a) * 0.85);
    group.add(wisp);
    wisps.push({ mesh: wisp, angle: a, phase: i * 0.9 });
  }

  return {
    group,
    description:
      'Blackwater bayous, twisted cypress silhouettes, creeping marsh fog, and flickering will-o’-the-wisp dread.',
    background: 'radial-gradient(circle at 50% 40%, #14532d 0%, #052e16 55%, #030712 100%)',
    update(t, bounce, spring) {
      wisps.forEach((w) => {
        const a = w.angle + t * 0.28;
        w.mesh.position.x = Math.cos(a) * 0.85;
        w.mesh.position.z = Math.sin(a) * 0.85;
        w.mesh.position.y = -0.05 + Math.sin(t * 1.7 + w.phase) * 0.22;
      });
      group.scale.setScalar(1 + spring * 0.18);
    },
  };
}