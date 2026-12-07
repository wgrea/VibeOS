import * as THREE from 'three';

export function createFoggyTrain() {
  const group = new THREE.Group();

  const hullMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    roughness: 0.65,
    metalness: 0.35,
  });

  const body = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.48, 0.42), hullMat);
  group.add(body);

  const stack = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.32, 12), hullMat);
  stack.position.set(0.45, 0.36, 0);
  group.add(stack);

  const mistMat = new THREE.MeshBasicMaterial({
    color: 0xcbd5e1,
    transparent: true,
    opacity: 0.35,
  });

  const mistPuffs = [];
  const puffGeo = new THREE.SphereGeometry(0.28, 12, 12);
  for (let i = 0; i < 6; i++) {
    const puff = new THREE.Mesh(puffGeo, mistMat);
    puff.position.set((i - 2.5) * 0.42, -0.22, 0.15 * (i % 2 === 0 ? 1 : -1));
    group.add(puff);
    mistPuffs.push({ mesh: puff, baseX: puff.position.x, phase: i * 0.8 });
  }

  return {
    group,
    description:
      'Distant iron rails cutting through low mist, dimly lit cabin windows, and liminal transit into the unknown.',
    background: 'radial-gradient(circle at 50% 45%, #475569 0%, #1e293b 55%, #090d16 100%)',
    update(t, bounce, spring) {
      body.position.y = Math.sin(t * 2.2) * 0.03;
      mistPuffs.forEach((m) => {
        m.mesh.position.x = m.baseX + Math.sin(t * 0.7 + m.phase) * 0.15;
      });
      group.scale.setScalar(1 + spring * 0.18);
    },
  };
}