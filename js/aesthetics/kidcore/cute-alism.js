import * as THREE from 'three';

export function createCuteAlism() {
  const group = new THREE.Group();

  const puffMat = new THREE.MeshPhysicalMaterial({
    color: 0xf9a8d4,
    emissive: 0xf472b6,
    emissiveIntensity: 0.25,
    roughness: 0.16,
    clearcoat: 0.9,
  });

  const berryCore = new THREE.Mesh(new THREE.SphereGeometry(0.54, 28, 28), puffMat);
  berryCore.scale.set(1.1, 0.95, 1.1);
  group.add(berryCore);

  const creamMat = new THREE.MeshPhysicalMaterial({
    color: 0xfffbeb,
    roughness: 0.14,
    clearcoat: 1.0,
  });

  const sprinkles = [];
  const sprinkleGeo = new THREE.CapsuleGeometry(0.035, 0.11, 6, 12);
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    const item = new THREE.Mesh(sprinkleGeo, creamMat);
    item.position.set(Math.cos(a) * 1.02, 0, Math.sin(a) * 1.02);
    item.rotation.z = a;
    group.add(item);
    sprinkles.push({ mesh: item, angle: a, phase: i * 0.55 });
  }

  return {
    group,
    description:
      'Over-the-top pastel cuteness—chubby rounded shapes, strawberry-cream highlights, buoyant motion, and unapologetic sweetness.',
    background: 'radial-gradient(circle at 50% 30%, #fbcfe8 0%, #f472b6 55%, #c084fc 100%)',
    update(t, bounce, spring) {
      berryCore.scale.set(
        1.1 + Math.sin(t * 2.1) * 0.05,
        0.95 + Math.cos(t * 2.1) * 0.05,
        1.1
      );

      sprinkles.forEach((s) => {
        const a = s.angle + t * 0.4;
        s.mesh.position.x = Math.cos(a) * 1.02;
        s.mesh.position.z = Math.sin(a) * 1.02;
        s.mesh.position.y = Math.sin(t * 2.0 + s.phase) * 0.14;
      });

      group.scale.setScalar(1 + spring * 0.25);
    },
  };
}