import * as THREE from 'three';

function createGlossyCheckerTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  const size = 32;
  for (let y = 0; y < canvas.height; y += size) {
    for (let x = 0; x < canvas.width; x += size) {
      const even = ((x + y) / size) % 2 === 0;
      ctx.fillStyle = even ? '#f472b6' : '#f9a8d4';
      ctx.fillRect(x, y, size, size);
    }
  }

  // Subtle glossy specular highlight streaks
  const sheen = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
  sheen.addColorStop(0.0, 'rgba(255, 255, 255, 0.35)');
  sheen.addColorStop(0.5, 'rgba(255, 255, 255, 0.0)');
  sheen.addColorStop(1.0, 'rgba(103, 232, 249, 0.25)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(2, 2);
  return texture;
}

function createStarShape(outerRadius = 0.16, innerRadius = 0.075, points = 5) {
  const shape = new THREE.Shape();
  const step = Math.PI / points;

  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outerRadius : innerRadius;
    const angle = i * step - Math.PI / 2;
    const x = Math.cos(angle) * r;
    const y = Math.sin(angle) * r;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  return shape;
}

export function createBubblegumY2k() {
  const group = new THREE.Group();

  // 1. Centerpiece Glossy Bubblegum Sphere + Translucent Outer Shell
  const bubbleMat = new THREE.MeshPhysicalMaterial({
    color: 0xf472b6,
    emissive: 0xdb2777,
    emissiveIntensity: 0.25,
    roughness: 0.1,
    metalness: 0.05,
    clearcoat: 1.0,
    clearcoatRoughness: 0.03,
    iridescence: 0.65,
    iridescenceIOR: 1.35,
  });
  const bubble = new THREE.Mesh(new THREE.SphereGeometry(0.54, 40, 40), bubbleMat);
  group.add(bubble);

  const shellMat = new THREE.MeshPhysicalMaterial({
    color: 0xe0f2fe,
    transparent: true,
    opacity: 0.24,
    roughness: 0.05,
    clearcoat: 1.0,
    transmission: 0.4,
    ior: 1.45,
  });
  const outerShell = new THREE.Mesh(new THREE.SphereGeometry(0.62, 36, 36), shellMat);
  group.add(outerShell);

  // 2. Chrome Y2K Halo Ring
  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    metalness: 0.92,
    roughness: 0.14,
  });
  const halo = new THREE.Mesh(new THREE.TorusGeometry(0.84, 0.022, 16, 80), chromeMat);
  halo.rotation.set(Math.PI * 0.36, 0.18, 0);
  group.add(halo);

  // 3. Orbiting Cyan Rings, Star Charms & Checker Cubes
  const mintMat = new THREE.MeshPhysicalMaterial({
    color: 0x67e8f9,
    emissive: 0x06b6d4,
    emissiveIntensity: 0.28,
    roughness: 0.12,
    clearcoat: 0.95,
    clearcoatRoughness: 0.05,
  });

  const starGeo = new THREE.ExtrudeGeometry(createStarShape(0.15, 0.07, 5), {
    depth: 0.045,
    bevelEnabled: true,
    bevelThickness: 0.015,
    bevelSize: 0.015,
    bevelSegments: 3,
  });
  starGeo.center();

  const ringGeo = new THREE.TorusGeometry(0.16, 0.045, 14, 32);

  const checkerMat = new THREE.MeshPhysicalMaterial({
    map: createGlossyCheckerTexture(),
    roughness: 0.16,
    clearcoat: 0.85,
  });
  const cubeGeo = new THREE.BoxGeometry(0.2, 0.2, 0.2);

  const charms = [];
  const count = 6;
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2;
    const charmGroup = new THREE.Group();

    let mesh;
    if (i % 3 === 0) {
      mesh = new THREE.Mesh(starGeo, chromeMat);
    } else if (i % 3 === 1) {
      mesh = new THREE.Mesh(ringGeo, mintMat);
    } else {
      mesh = new THREE.Mesh(cubeGeo, checkerMat);
    }

    charmGroup.add(mesh);
    charmGroup.position.set(Math.cos(angle) * 1.12, 0, Math.sin(angle) * 1.12);
    group.add(charmGroup);

    charms.push({
      container: charmGroup,
      mesh,
      angle,
      phase: i * 0.85,
      spinSpeed: (i % 2 === 0 ? 1 : -1) * (1.2 + i * 0.15),
    });
  }

  // 4. Floating Sparkle Starbursts
  const sparkleMat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.9,
  });
  const sparkles = [];
  const sparklePositions = [
    [-0.92, 0.52, 0.35],
    [0.96, 0.44, -0.25],
    [-0.75, -0.58, 0.42],
    [0.82, -0.48, 0.35],
    [0.05, 0.95, 0.2],
  ];

  for (let i = 0; i < sparklePositions.length; i++) {
    const [sx, sy, sz] = sparklePositions[i];
    const sparkle = new THREE.Mesh(starGeo, sparkleMat);
    sparkle.scale.setScalar(0.32);
    sparkle.position.set(sx, sy, sz);
    group.add(sparkle);
    sparkles.push({ mesh: sparkle, phase: i * 1.1 });
  }

  return {
    group,
    description:
      'Glossy turn-of-the-millennium pop optimism—bubblegum pink plastic, icy cyan accents, liquid chrome halos, star charms, and bouncy motion.',
    background: 'radial-gradient(circle at 50% 30%, #fbcfe8 0%, #f472b6 48%, #38bdf8 100%)',
    update(t, bounce = 0, spring = 0) {
      const pulse = Math.sin(t * 2.4) * 0.05 + bounce * 0.14;
      bubble.scale.setScalar(1 + pulse);
      outerShell.scale.setScalar(1.03 + Math.sin(t * 2.4 - 0.5) * 0.04 + bounce * 0.12);
      outerShell.rotation.y = -t * 0.25;

      halo.rotation.z = t * 0.35;

      charms.forEach((c) => {
        const a = c.angle + t * 0.48;
        const radius = 1.12 + bounce * 0.08;
        c.container.position.x = Math.cos(a) * radius;
        c.container.position.z = Math.sin(a) * radius;
        c.container.position.y = Math.sin(t * 2.3 + c.phase) * 0.18 + bounce * 0.1;

        c.mesh.rotation.y += 0.015 * c.spinSpeed;
        c.mesh.rotation.x = Math.sin(t * 1.6 + c.phase) * 0.45;
      });

      sparkles.forEach((s) => {
        const twinkle = 0.65 + 0.35 * Math.sin(t * 3.8 + s.phase);
        s.mesh.rotation.z = t * 1.4 + s.phase;
        s.mesh.scale.setScalar(0.28 * twinkle + bounce * 0.06);
      });

      group.scale.setScalar(1 + spring * 0.25);
    },
  };
}