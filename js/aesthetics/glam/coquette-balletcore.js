import * as THREE from 'three';

export function createCoquetteBalletcore() {
  const group = new THREE.Group();

  const ribbonMat = new THREE.MeshPhysicalMaterial({
    color: 0xfbcfe8,
    emissive: 0xf472b6,
    emissiveIntensity: 0.2,
    roughness: 0.25,
    sheen: 0.9,
    sheenColor: 0xffffff,
  });

  const loopLeft = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.08, 16, 40), ribbonMat);
  loopLeft.position.set(-0.38, 0.08, 0);
  loopLeft.rotation.z = 0.35;
  group.add(loopLeft);

  const loopRight = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.08, 16, 40), ribbonMat);
  loopRight.position.set(0.38, 0.08, 0);
  loopRight.rotation.z = -0.35;
  group.add(loopRight);

  const pearlMat = new THREE.MeshPhysicalMaterial({
    color: 0xfff1f2,
    roughness: 0.12,
    clearcoat: 1.0,
  });

  const pearls = [];
  const pearlGeo = new THREE.SphereGeometry(0.065, 14, 14);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const pearl = new THREE.Mesh(pearlGeo, pearlMat);
    pearl.position.set(Math.cos(a) * 1.05, Math.sin(a) * 0.45, Math.sin(a) * 0.5);
    group.add(pearl);
    pearls.push({ mesh: pearl, angle: a });
  }

  return {
    group,
    description:
      'Satin bows, barre-inspired poise, blush palettes, and delicate pearl accents balanced with soft runway grace.',
    background: 'radial-gradient(circle at 50% 35%, #fdf2f8 0%, #f9a8d4 55%, #be185d 100%)',
    update(t, bounce, spring) {
      group.rotation.y = Math.sin(t * 0.6) * 0.25;
      pearls.forEach((p) => {
        const a = p.angle + t * 0.45;
        p.mesh.position.x = Math.cos(a) * 1.05;
        p.mesh.position.z = Math.sin(a) * 0.55;
      });
      group.scale.setScalar(1 + spring * 0.22);
    },
  };
}