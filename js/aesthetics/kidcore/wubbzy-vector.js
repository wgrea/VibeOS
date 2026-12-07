import * as THREE from 'three';

export function createWubbzyVector() {
  const group = new THREE.Group();

  const bodyMat = new THREE.MeshPhysicalMaterial({
    color: 0xfb7185,
    emissive: 0xe11d48,
    emissiveIntensity: 0.2,
    roughness: 0.15,
    clearcoat: 0.85,
  });

  const body = new THREE.Mesh(new THREE.SphereGeometry(0.5, 28, 28), bodyMat);
  body.scale.set(1.25, 0.9, 1.0);
  group.add(body);

  const tailMat = new THREE.MeshPhysicalMaterial({
    color: 0xfacc15,
    emissive: 0xeab308,
    emissiveIntensity: 0.35,
    roughness: 0.15,
    clearcoat: 0.9,
  });

  const tailTip = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), tailMat);
  tailTip.position.set(0.95, 0.25, 0);
  group.add(tailTip);

  const orbitMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });
  const stars = [];
  const starGeo = new THREE.OctahedronGeometry(0.08, 0);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const star = new THREE.Mesh(starGeo, orbitMat);
    star.position.set(Math.cos(a) * 1.25, 0, Math.sin(a) * 1.25);
    group.add(star);
    stars.push({ mesh: star, angle: a });
  }

  return {
    group,
    description:
      'Crisp mid-2000s Flash-era vector curves, bouncy primary-and-coral geometry, geometric star bursts, and Saturday-morning cartoon energy.',
    background: 'radial-gradient(circle at 50% 30%, #fef08a 0%, #fb7185 50%, #38bdf8 100%)',
    update(t, bounce, spring) {
      body.position.y = Math.abs(Math.sin(t * 2.6)) * 0.18;
      tailTip.position.y = 0.25 + Math.cos(t * 3.2) * 0.14;
      tailTip.rotation.z = t * 1.4;

      stars.forEach((st) => {
        const a = st.angle - t * 0.55;
        st.mesh.position.x = Math.cos(a) * 1.25;
        st.mesh.position.z = Math.sin(a) * 1.25;
      });

      group.scale.setScalar(1 + spring * 0.28);
    },
  };
}