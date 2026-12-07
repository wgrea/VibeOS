import * as THREE from 'three';

export function createBedroomPop() {
  const group = new THREE.Group();

  const lampMat = new THREE.MeshPhysicalMaterial({
    color: 0xfdba74,
    emissive: 0xf97316,
    emissiveIntensity: 0.45,
    roughness: 0.25,
    clearcoat: 0.7,
  });
  const lampShade = new THREE.Mesh(new THREE.ConeGeometry(0.7, 0.85, 24, 1, true), lampMat);
  lampShade.position.y = 0.15;
  group.add(lampShade);

  const charmMat = new THREE.MeshPhysicalMaterial({
    color: 0xf9a8d4,
    emissive: 0xec4899,
    emissiveIntensity: 0.22,
    roughness: 0.15,
    clearcoat: 0.9,
  });
  const charms = [];
  const charmGeo = new THREE.TorusGeometry(0.16, 0.05, 12, 24);
  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * Math.PI * 2;
    const charm = new THREE.Mesh(charmGeo, charmMat);
    charm.position.set(Math.cos(angle) * 1.15, -0.1, Math.sin(angle) * 1.15);
    group.add(charm);
    charms.push({ mesh: charm, angle, phase: i * 0.7 });
  }

  return {
    group,
    description:
      'Intimate, DIY late-night warmth inspired by home-recorded melodies, fairy lights, pastel room decor, and candid nostalgic comfort.',
    background: 'radial-gradient(circle at 50% 35%, #fde68a 0%, #f9a8d4 50%, #7c3aed 100%)',
    update(t, bounce, spring) {
      lampShade.rotation.y = t * 0.35;
      lampShade.rotation.z = Math.sin(t * 1.5) * 0.06;

      charms.forEach((c) => {
        const a = c.angle + t * 0.3;
        c.mesh.position.x = Math.cos(a) * 1.15;
        c.mesh.position.z = Math.sin(a) * 1.15;
        c.mesh.position.y = -0.1 + Math.sin(t * 2.0 + c.phase) * 0.16;
        c.mesh.rotation.x = t * 0.9 + c.phase;
      });

      group.scale.setScalar(1 + spring * 0.22);
    },
  };
}