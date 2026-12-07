import * as THREE from 'three';

export function createIndieSleazeRevival() {
  const group = new THREE.Group();

  // 1. Harsh Direct-Flash Lens Core
  const flashMat = new THREE.MeshPhysicalMaterial({
    color: 0xfef08a,
    emissive: 0xf43f5e,
    emissiveIntensity: 0.45,
    roughness: 0.1,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
  });

  const lensCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.56, 1), flashMat);
  group.add(lensCore);

  // 2. Chaotic Party-Shutter Ring
  const shutterMat = new THREE.MeshBasicMaterial({
    color: 0xe879f9,
    wireframe: true,
  });

  const shutterRing = new THREE.Mesh(new THREE.TorusGeometry(1.02, 0.05, 8, 24), shutterMat);
  shutterRing.rotation.x = Math.PI / 3.5;
  group.add(shutterRing);

  // 3. Scattered Analog / Retro Flash Accents
  const accentMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0284c7,
    emissiveIntensity: 0.35,
    roughness: 0.25,
    metalness: 0.4,
  });

  const charms = [];
  const charmGeo = new THREE.BoxGeometry(0.14, 0.14, 0.14);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const charm = new THREE.Mesh(charmGeo, accentMat);
    charm.position.set(Math.cos(a) * 1.22, 0, Math.sin(a) * 1.22);
    group.add(charm);
    charms.push({ mesh: charm, angle: a, phase: i * 0.65 });
  }

  return {
    group,
    description:
      'Modern nostalgia for late-2000s nightlife—blown-out camera flashes, messy electroclash energy, shuttered dancefloors, and ironic party excess.',
    background: 'radial-gradient(circle at 50% 35%, #f472b6 0%, #581c87 55%, #09090b 100%)',
    update(t, bounce, spring) {
      lensCore.rotation.y = t * 0.65;
      lensCore.rotation.x = Math.sin(t * 1.4) * 0.3;
      shutterRing.rotation.z = -t * 0.45;

      charms.forEach((c) => {
        const a = c.angle + t * 0.5;
        c.mesh.position.x = Math.cos(a) * 1.22;
        c.mesh.position.z = Math.sin(a) * 1.22;
        c.mesh.position.y = Math.sin(t * 2.5 + c.phase) * 0.18;
        c.mesh.rotation.x = t * 1.3;
      });

      group.scale.setScalar(1 + spring * 0.25);
    },
  };
}