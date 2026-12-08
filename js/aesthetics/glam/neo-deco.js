import * as THREE from 'three';

/**
 * Defines a Three.js scene module for "neo-deco":
 * geometric sunburst symmetry, stepped metallic silhouettes,
 * and jewel-toned Art Deco revived with modern gloss.
 */
export function createNeoDeco() {
  const group = new THREE.Group();
  const disposables = [];
  const track = (item) => {
    disposables.push(item);
    return item;
  };

  const decoRig = new THREE.Group();
  group.add(decoRig);

  const brassMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      emissive: 0x451a03,
      emissiveIntensity: 0.14,
      metalness: 0.85,
      roughness: 0.22,
    })
  );

  const tealMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0x0d9488,
      emissive: 0x042f2e,
      emissiveIntensity: 0.18,
      roughness: 0.18,
      metalness: 0.25,
      clearcoat: 0.9,
      clearcoatRoughness: 0.12,
    })
  );

  const creamMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xfef3c7,
      roughness: 0.28,
      metalness: 0.08,
      clearcoat: 0.55,
    })
  );

  // 1. Stepped Art Deco Spire & Faceted Tower
  const tower = new THREE.Mesh(
    track(new THREE.OctahedronGeometry(0.62, 0)),
    brassMat
  );
  tower.scale.set(0.85, 1.45, 0.85);
  decoRig.add(tower);

  const stepSpecs = [
    { w: 0.92, h: 0.12, d: 0.92, y: -0.78 },
    { w: 0.68, h: 0.12, d: 0.68, y: -0.66 },
    { w: 0.44, h: 0.1, d: 0.44, y: 0.72 },
  ];
  const stepGeoCache = new Map();

  stepSpecs.forEach((s) => {
    const key = `${s.w}_${s.h}_${s.d}`;
    if (!stepGeoCache.has(key)) {
      stepGeoCache.set(key, track(new THREE.BoxGeometry(s.w, s.h, s.d)));
    }
    const tier = new THREE.Mesh(stepGeoCache.get(key), creamMat);
    tier.position.set(0, s.y, 0);
    decoRig.add(tier);
  });

  // 2. Hexagonal Frame & Sunburst Rays
  const ringGroup = new THREE.Group();
  group.add(ringGroup);

  const fanRing = new THREE.Mesh(
    track(new THREE.TorusGeometry(1.05, 0.04, 6, 6)),
    tealMat
  );
  ringGroup.add(fanRing);

  const innerRing = new THREE.Mesh(
    track(new THREE.TorusGeometry(0.84, 0.018, 6, 6)),
    brassMat
  );
  innerRing.rotation.z = Math.PI / 6;
  ringGroup.add(innerRing);

  const rayCount = 12;
  const rayGeo = track(new THREE.BoxGeometry(0.024, 0.22, 0.024));
  for (let i = 0; i < rayCount; i++) {
    const angle = (i / rayCount) * Math.PI * 2;
    const radius = i % 2 === 0 ? 1.18 : 1.12;
    const ray = new THREE.Mesh(rayGeo, i % 2 === 0 ? brassMat : creamMat);
    ray.position.set(Math.cos(angle) * radius, Math.sin(angle) * radius, 0);
    ray.rotation.z = angle - Math.PI / 2;
    ringGroup.add(ray);
  }

  return {
    group,
    description:
      'Geometric sunburst symmetry, stepped metallic silhouettes, and jewel-toned Art Deco revived with modern gloss.',
    background: 'radial-gradient(circle at 50% 35%, #115e59 0%, #134e4a 55%, #042f2e 100%)',
    update(t = 0, bounce = 0, spring = 0) {
      decoRig.position.y = bounce * 0.08;
      tower.rotation.y = t * 0.4;
      tower.rotation.z = Math.sin(t * 0.8) * 0.04;

      fanRing.rotation.z = -t * 0.3;
      innerRing.rotation.z = Math.PI / 6 + t * 0.45;
      ringGroup.rotation.y = Math.sin(t * 0.65) * 0.16;

      group.scale.setScalar(1 + spring * 0.22);
    },
    dispose() {
      disposables.forEach((d) => d?.dispose?.());
    },
  };
}