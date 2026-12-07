import * as THREE from 'three';

export function createUncannyValley() {
  const group = new THREE.Group();

  const maskMat = new THREE.MeshPhysicalMaterial({
    color: 0xf1f5f9,
    roughness: 0.22,
    clearcoat: 0.65,
  });

  const face = new THREE.Mesh(new THREE.SphereGeometry(0.62, 24, 24), maskMat);
  face.scale.set(0.85, 1.15, 0.78);
  group.add(face);

  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x09090b });
  const eyeGeo = new THREE.SphereGeometry(0.07, 12, 12);

  const leftEye = new THREE.Mesh(eyeGeo, eyeMat);
  leftEye.position.set(-0.18, 0.12, 0.46);
  group.add(leftEye);

  const rightEye = new THREE.Mesh(eyeGeo, eyeMat);
  rightEye.position.set(0.18, 0.12, 0.46);
  group.add(rightEye);

  return {
    group,
    description:
      'Almost-human symmetry that feels slightly off—porcelain stillness, subtle head tilts, and creeping disquiet.',
    background: 'radial-gradient(circle at 50% 35%, #64748b 0%, #1e1b4b 55%, #09090b 100%)',
    update(t, bounce, spring) {
      face.rotation.y = Math.sin(t * 0.8) * 0.22;
      face.rotation.z = Math.cos(t * 0.5) * 0.08;
      group.scale.setScalar(1 + spring * 0.18);
    },
  };
}