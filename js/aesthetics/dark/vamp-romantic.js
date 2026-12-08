import * as THREE from 'three';

/**
 * Defines a Three.js aesthetic scene module for "vamp-romantic":
 * gothic candlelit drama, crimson velvet shadows, ornate silhouettes,
 * and tragic romantic intensity.
 */
export function createVampRomantic() {
  const group = new THREE.Group();

  // Core altar/spire assembly so vertical framing and sway stay cohesive
  const spireRig = new THREE.Group();
  spireRig.position.set(0, -0.15, 0);
  group.add(spireRig);

  const velvetMat = new THREE.MeshPhysicalMaterial({
    color: 0x881337,
    emissive: 0x4c0519,
    emissiveIntensity: 0.42,
    roughness: 0.56,
    metalness: 0.04,
    sheen: 0.9,
    sheenRoughness: 0.45,
    sheenColor: 0xfb7185,
  });

  const gothicMetalMat = new THREE.MeshStandardMaterial({
    color: 0x27121c,
    emissive: 0x1a050d,
    emissiveIntensity: 0.2,
    roughness: 0.34,
    metalness: 0.82,
  });

  // Main faceted gothic spire
  const spire = new THREE.Mesh(new THREE.ConeGeometry(0.46, 1.38, 6), velvetMat);
  spire.position.set(0, 0.12, 0);
  spireRig.add(spire);

  // Ornate collar & base crown ring for layered gothic silhouette
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.032, 12, 24), gothicMetalMat);
  collar.rotation.x = Math.PI / 2;
  collar.position.set(0, 0.56, 0);
  spireRig.add(collar);

  const baseCrown = new THREE.Mesh(new THREE.TorusGeometry(0.47, 0.035, 12, 24), gothicMetalMat);
  baseCrown.rotation.x = Math.PI / 2;
  baseCrown.position.set(0, -0.54, 0);
  spireRig.add(baseCrown);

  // Secondary gothic side-spires framing the central silhouette
  const sideSpireGeo = new THREE.ConeGeometry(0.14, 0.68, 4);
  const leftSpire = new THREE.Mesh(sideSpireGeo, velvetMat);
  leftSpire.position.set(-0.44, -0.18, 0.08);
  leftSpire.rotation.z = 0.14;

  const rightSpire = new THREE.Mesh(sideSpireGeo, velvetMat);
  rightSpire.position.set(0.44, -0.18, -0.08);
  rightSpire.rotation.z = -0.14;

  spireRig.add(leftSpire, rightSpire);

  // Faceted crimson ruby suspended above the spire
  const rubyMat = new THREE.MeshPhysicalMaterial({
    color: 0xe11d48,
    emissive: 0x9f1239,
    emissiveIntensity: 0.55,
    roughness: 0.07,
    metalness: 0.1,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
    flatShading: true,
  });

  const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), rubyMat);
  gem.position.set(0, 1.02, 0);
  spireRig.add(gem);

  // Orbiting gothic halo shards around the ruby
  const haloGroup = new THREE.Group();
  haloGroup.position.set(0, 1.02, 0);
  spireRig.add(haloGroup);

  const shardGeo = new THREE.OctahedronGeometry(0.055, 0);
  const shardCount = 4;
  for (let i = 0; i < shardCount; i++) {
    const angle = (i / shardCount) * Math.PI * 2;
    const shard = new THREE.Mesh(shardGeo, gothicMetalMat);
    shard.position.set(Math.cos(angle) * 0.38, 0, Math.sin(angle) * 0.38);
    shard.scale.set(0.7, 1.5, 0.7);
    haloGroup.add(shard);
  }

  const baseScale = 1;

  return {
    group,
    description:
      'Gothic candlelit drama, crimson velvet shadows, ornate silhouettes, and tragic romantic intensity.',
    background: 'radial-gradient(circle at 50% 35%, #881337 0%, #2a0a18 60%, #090508 100%)',

    /**
     * @param {number} t - Elapsed time in seconds
     * @param {number} bounce - Rhythmic bounce factor
     * @param {number} spring - Spring impulse factor
     */
    update(t, bounce, spring) {
      // Slow ceremonial rotation and candlelit sway
      spire.rotation.y = t * 0.25;
      spireRig.rotation.z = Math.sin(t * 0.65) * 0.035 - bounce * 0.015;
      spireRig.rotation.x = Math.cos(t * 0.45) * 0.025;

      // Ruby levitates and catches a subtle candle-like pulse
      gem.rotation.y = -t * 0.8;
      gem.rotation.x = Math.sin(t * 1.1) * 0.25;
      gem.position.y = 1.02 + Math.sin(t * 2.0) * 0.06;
      rubyMat.emissiveIntensity = 0.5 + Math.sin(t * 3.1) * 0.1 + Math.max(0, spring) * 0.25;

      // Halo shards counter-drift gently
      haloGroup.rotation.y = t * 0.45;
      haloGroup.rotation.z = Math.sin(t * 0.9) * 0.12;

      group.scale.setScalar(baseScale + spring * 0.22);
    },
  };
}