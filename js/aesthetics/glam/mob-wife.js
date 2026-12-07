import * as THREE from 'three';

export function createMobWife() {
  const group = new THREE.Group();

  const furMat = new THREE.MeshPhysicalMaterial({
    color: 0x292524,
    roughness: 0.85,
    sheen: 0.7,
    sheenColor: 0xd6d3d1,
  });

  const coat = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.82, 1.35, 24), furMat);
  group.add(coat);

  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    metalness: 0.9,
    roughness: 0.18,
  });

  const hoop = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.035, 14, 64), goldMat);
  hoop.rotation.x = Math.PI / 2.4;
  group.add(hoop);

  return {
    group,
    description:
      'Bold faux-fur volume, heavy gold hardware, dark sunglasses attitude, and unapologetic high-contrast glamour.',
    background: 'radial-gradient(circle at 50% 35%, #78350f 0%, #292524 60%, #09090b 100%)',
    update(t, bounce, spring) {
      coat.rotation.y = t * 0.35;
      hoop.rotation.z = -t * 0.5;
      group.scale.setScalar(1 + spring * 0.24);
    },
  };
}