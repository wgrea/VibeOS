// js/aesthetics/webcore/poolcore/water.js
import * as THREE from 'three';

function createCausticTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, 256, 256);

  // Soft glowing water caustic web rings
  ctx.strokeStyle = 'rgba(153, 246, 228, 0.35)';
  ctx.lineWidth = 3;

  const nodes = [, [130, 35, 55], [215, 60, 44],
, [115, 130, 62], [205, 150, 50],
, [165, 215, 54], [245, 230, 40],
  ];

  nodes.forEach(([x, y, r]) => {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.stroke();

    // Wrap across edges for seamless tiling
    ctx.beginPath();
    ctx.arc(x - 256, y, r, 0, Math.PI * 2);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(x, y - 256, r, 0, Math.PI * 2);
    ctx.stroke();
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3.6);
  return tex;
}

export function createWater() {
  const group = new THREE.Group();

  // 1. Subdivided Shimmering Water Surface (Vertex-Animated Ripples)
  const surfaceGeo = new THREE.PlaneGeometry(10, 12, 36, 44);
  surfaceGeo.rotateX(-Math.PI / 2);

  const surfaceMat = new THREE.MeshPhysicalMaterial({
    color: 0x2dd4bf,
    emissive: 0x0d9488,
    emissiveIntensity: 0.22,
    transparent: true,
    opacity: 0.68,
    roughness: 0.05,
    metalness: 0.05,
    clearcoat: 1.0,
    clearcoatRoughness: 0.04,
  });

  const waterSurface = new THREE.Mesh(surfaceGeo, surfaceMat);
  waterSurface.position.set(0, -0.15, 0);
  group.add(waterSurface);

  // Tinted Underwater Depth Volume beneath the Surface
  const waterVolume = new THREE.Mesh(
    new THREE.BoxGeometry(9.98, 0.84, 11.98),
    new THREE.MeshBasicMaterial({
      color: 0x14b8a6,
      transparent: true,
      opacity: 0.26,
      depthWrite: false,
    })
  );
  waterVolume.position.set(0, -0.58, 0);
  group.add(waterVolume);

  // 2. Drifting Underwater Caustic Light Layer on the Pool Floor
  const causticTexA = createCausticTexture();
  const causticTexB = createCausticTexture();

  const causticMatA = new THREE.MeshBasicMaterial({
    map: causticTexA,
    transparent: true,
    opacity: 0.45,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  const causticMatB = new THREE.MeshBasicMaterial({
    map: causticTexB,
    transparent: true,
    opacity: 0.35,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  const causticGeo = new THREE.PlaneGeometry(9.9, 11.9);
  causticGeo.rotateX(-Math.PI / 2);

  const causticLayerA = new THREE.Mesh(causticGeo, causticMatA);
  causticLayerA.position.set(0, -0.99, 0);
  group.add(causticLayerA);

  const causticLayerB = new THREE.Mesh(causticGeo, causticMatB);
  causticLayerB.position.set(0, -0.985, 0);
  group.add(causticLayerB);

  // 3. Submerged Ceramic Pool Steps + Pink Edge Trim + Chrome Handrail
  const stepMat = new THREE.MeshStandardMaterial({
    color: 0xf0fdfa,
    roughness: 0.2,
  });
  const stepTrimMat = new THREE.MeshStandardMaterial({
    color: 0xf472b6,
    roughness: 0.25,
  });

  for (let i = 0; i < 4; i++) {
    const depth = 1.6 - i * 0.32;
    const stepY = -0.92 + i * 0.22;
    const stepZ = -5.2 - i * 0.16;

    const step = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.22, depth), stepMat);
    step.position.set(-3.5, stepY, stepZ);
    group.add(step);

    // Pink anti-slip lip along the front edge of each step
    const lip = new THREE.Mesh(new THREE.BoxGeometry(2.61, 0.04, 0.06), stepTrimMat);
    lip.position.set(-3.5, stepY + 0.095, stepZ + depth / 2);
    group.add(lip);
  }

  // Curved Chrome Handrail for the Steps
  const railMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    metalness: 0.94,
    roughness: 0.07,
  });
  const railCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-2.25, 0.65, -6.15),
    new THREE.Vector3(-2.25, 0.65, -5.4),
    new THREE.Vector3(-2.25, 0.15, -4.45),
    new THREE.Vector3(-2.25, -0.75, -4.45),
  ]);
  const stepRail = new THREE.Mesh(new THREE.TubeGeometry(railCurve, 20, 0.032, 10, false), railMat);
  group.add(stepRail);

  // 4. Expanding Surface Caustic Ripple Rings
  const ripples = [];
  const rippleSpots = [
    [-1.5, -2.0],
    [2.2, 1.5],
    [-0.5, 3.2],
    [1.8, -3.5],
  ];

  rippleSpots.forEach(([x, z], idx) => {
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.3, 0.36, 36),
      new THREE.MeshBasicMaterial({
        color: 0xffffff,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.35,
      })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(x, -0.135, z);
    group.add(ring);
    ripples.push({ mesh: ring, offset: idx * 0.25 });
  });

  const posAttr = surfaceGeo.attributes.position;

  return {
    group,
    update(t) {
      // Gentle surface wave displacement
      for (let i = 0; i < posAttr.count; i++) {
        const vx = posAttr.getX(i);
        const vz = posAttr.getZ(i);
        const wave =
          Math.sin(vx * 1.1 + t * 1.6) * 0.012 +
          Math.cos(vz * 0.9 + t * 1.3) * 0.012;
        posAttr.setY(i, wave);
      }
      posAttr.needsUpdate = true;
      surfaceGeo.computeVertexNormals();

      // Drift overlapping caustic textures across the basin floor
      causticTexA.offset.set(t * 0.025, t * 0.018);
      causticTexB.offset.set(-t * 0.018, t * 0.022);

      // Expand surface ripple rings
      ripples.forEach((r) => {
        const cycle = (t * 0.28 + r.offset) % 1;
        r.mesh.scale.setScalar(0.5 + cycle * 3.2);
        r.mesh.material.opacity = (1 - cycle) * 0.3;
      });
    },
  };
}
