import * as THREE from 'three';

export function createSovietwave() {
  const group = new THREE.Group();

  const towerMat = new THREE.MeshStandardMaterial({
    color: 0x94a3b8,
    roughness: 0.7,
    metalness: 0.2,
  });

  const block = new THREE.Mesh(new THREE.BoxGeometry(0.85, 1.35, 0.55), towerMat);
  group.add(block);

  const spireMat = new THREE.MeshPhysicalMaterial({
    color: 0xf43f5e,
    emissive: 0xe11d48,
    emissiveIntensity: 0.45,
    roughness: 0.2,
    clearcoat: 0.8,
  });

  const beacon = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), spireMat);
  beacon.position.set(0, 0.88, 0);
  group.add(beacon);

  const sunMat = new THREE.MeshBasicMaterial({
    color: 0xfb923c,
    wireframe: true,
  });

  const sunRing = new THREE.Mesh(new THREE.TorusGeometry(1.1, 0.03, 10, 48), sunMat);
  sunRing.position.set(0, 0.1, -0.35);
  group.add(sunRing);

  return {
    group,
    description:
      'Retro-futuristic concrete panel blocks, synth-laden melancholy, warm amber horizon bands, and wistful late-Soviet optimism.',
    background: 'radial-gradient(circle at 50% 40%, #fb923c 0%, #9a3412 50%, #1e1b4b 100%)',
    update(t, bounce, spring) {
      block.rotation.y = Math.sin(t * 0.35) * 0.22;
      beacon.position.y = 0.88 + Math.sin(t * 2.2) * 0.05;
      sunRing.rotation.z = t * 0.15;
      group.scale.setScalar(1 + spring * 0.18);
    },
  };
}