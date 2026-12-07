import * as THREE from 'three';

export function createAfterHoursTransit({ camera, domElement, box } = {}) {
  const group = new THREE.Group();
  const disposables = [];
  const track = (x) => (disposables.push(x), x);

  // Lighting: cold fluorescent platform tube + amber tunnel signal
  group.add(new THREE.AmbientLight(0x33415c, 0.8));
  group.add(new THREE.HemisphereLight(0xcbf3f0, 0x0f172a, 0.6));

  const tubeLight = new THREE.PointLight(0xe0fbfc, 4.5, 12, 1.2);
  tubeLight.position.set(0, 2.55, 0.2);
  group.add(tubeLight);

  const concreteMat = track(new THREE.MeshStandardMaterial({ color: 0x495057, roughness: 0.85 }));
  const tactileMat = track(new THREE.MeshStandardMaterial({ color: 0xfcbf49, roughness: 0.7 }));
  const steelMat = track(new THREE.MeshStandardMaterial({ color: 0xadb5bd, metalness: 0.85, roughness: 0.25 }));
  const darkPitMat = track(new THREE.MeshStandardMaterial({ color: 0x0b090a, roughness: 0.95 }));

  // 1. Concrete Platform & Yellow Tactile Warning Strip
  const platform = new THREE.Mesh(track(new THREE.BoxGeometry(5.2, 0.45, 2.2)), concreteMat);
  platform.position.set(0, 0.225, 0.65);

  const tactileStrip = new THREE.Mesh(track(new THREE.BoxGeometry(5.2, 0.46, 0.24)), tactileMat);
  tactileStrip.position.set(0, 0.226, -0.32);

  // 2. Recessed Track Bed & Twin Steel Rails
  const trackBed = new THREE.Mesh(track(new THREE.BoxGeometry(5.2, 0.12, 1.8)), darkPitMat);
  trackBed.position.set(0, 0.06, -1.25);

  const railGeo = track(new THREE.BoxGeometry(5.2, 0.08, 0.05));
  const rail1 = new THREE.Mesh(railGeo, steelMat);
  rail1.position.set(0, 0.15, -0.85);
  const rail2 = new THREE.Mesh(railGeo, steelMat);
  rail2.position.set(0, 0.15, -1.55);

  // 3. Brutalist Pillar & Overhead Fluorescent Fixture
  const pillar = new THREE.Mesh(track(new THREE.BoxGeometry(0.42, 2.35, 0.42)), concreteMat);
  pillar.position.set(-1.35, 1.6, 0.75);

  const lampHousing = new THREE.Mesh(track(new THREE.BoxGeometry(2.4, 0.08, 0.18)), steelMat);
  lampHousing.position.set(0.2, 2.68, 0.35);
  const bulb = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.025, 0.025, 2.25, 12)),
    track(new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xcbf3f0, emissiveIntensity: 2.2 }))
  );
  bulb.rotation.z = Math.PI / 2;
  bulb.position.set(0.2, 2.62, 0.35);

  // 4. Empty Stainless Steel Waiting Bench
  const benchSeat = new THREE.Mesh(track(new THREE.BoxGeometry(1.5, 0.06, 0.48)), steelMat);
  benchSeat.position.set(0.85, 0.82, 0.95);
  const benchBack = new THREE.Mesh(track(new THREE.BoxGeometry(1.5, 0.42, 0.05)), steelMat);
  benchBack.position.set(0.85, 1.05, 1.17);

  group.add(platform, tactileStrip, trackBed, rail1, rail2, pillar, lampHousing, bulb, benchSeat, benchBack);

  return {
    group,
    background: 'radial-gradient(circle at 50% 35%, #1e293b 0%, #0f172a 65%, #030712 100%)',
    description:
      'Wait on a deserted 3:00 AM subway platform—where cold overhead fluorescents, yellow tactile edges, empty steel benches, and silent steel rails stretch into dark tunnels.',
    update(t = 0) {
      const buzz = Math.sin(t * 28) > 0.92 ? 0.72 : 1.0;
      tubeLight.intensity = 4.5 * buzz;
      bulb.material.emissiveIntensity = 2.2 * buzz;
    },
    dispose() {
      disposables.forEach((d) => d?.dispose?.());
    },
  };
}
