import * as THREE from 'three';

function createGlitchGridTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#18062b';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Acid lime & hyper-magenta scanline grid
  ctx.strokeStyle = 'rgba(163, 230, 53, 0.55)';
  ctx.lineWidth = 2;
  const step = 32;

  for (let i = 0; i <= canvas.width; i += step) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, canvas.height);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(canvas.width, i);
    ctx.stroke();
  }

  // Sharp digital tear bars & chromatic offset accents
  const slices = [
    { y: 42, h: 8, color: 'rgba(244, 114, 182, 0.85)' },
    { y: 118, h: 5, color: 'rgba(34, 211, 238, 0.9)' },
    { y: 186, h: 11, color: 'rgba(250, 204, 21, 0.85)' },
    { y: 224, h: 6, color: 'rgba(217, 70, 239, 0.9)' },
  ];

  for (const s of slices) {
    ctx.fillStyle = s.color;
    ctx.fillRect(0, s.y, canvas.width, s.h);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  return texture;
}

export function createHyperpopY2k() {
  const group = new THREE.Group();

  // 1. Fractured Prismatic Core + Wireframe Cage
  const prismMat = new THREE.MeshPhysicalMaterial({
    color: 0xf0abfc,
    emissive: 0xc026d3,
    emissiveIntensity: 0.65,
    metalness: 0.78,
    roughness: 0.08,
    clearcoat: 1.0,
    clearcoatRoughness: 0.03,
    iridescence: 1.0,
    iridescenceIOR: 1.5,
  });

  const coreGeo = new THREE.OctahedronGeometry(0.56, 0);
  const crystal = new THREE.Mesh(coreGeo, prismMat);
  group.add(crystal);

  const cageMat = new THREE.MeshBasicMaterial({
    color: 0xa3e635,
    wireframe: true,
    transparent: true,
    opacity: 0.85,
  });
  const cage = new THREE.Mesh(new THREE.OctahedronGeometry(0.76, 1), cageMat);
  group.add(cage);

  // 2. Interlocking High-Voltage Gyro Rings
  const glitchTex = createGlitchGridTexture();
  const gyroMatA = new THREE.MeshStandardMaterial({
    map: glitchTex,
    emissive: 0x84cc16,
    emissiveMap: glitchTex,
    emissiveIntensity: 0.55,
    roughness: 0.25,
    metalness: 0.4,
  });

  const cyanNeonMat = new THREE.MeshPhysicalMaterial({
    color: 0x22d3ee,
    emissive: 0x06b6d4,
    emissiveIntensity: 0.85,
    roughness: 0.1,
    metalness: 0.3,
    clearcoat: 1.0,
  });

  const ringOuter = new THREE.Mesh(new THREE.TorusGeometry(1.06, 0.042, 10, 48), gyroMatA);
  ringOuter.rotation.set(0.55, 0.2, 0);
  group.add(ringOuter);

  const ringInner = new THREE.Mesh(new THREE.TorusGeometry(0.88, 0.024, 10, 40), cyanNeonMat);
  ringInner.rotation.set(-0.7, 0.4, 0.3);
  group.add(ringInner);

  // 3. Orbiting Sharp Shards & Overdrive Satellites
  const shardGeo = new THREE.ConeGeometry(0.11, 0.34, 4);
  const boltGeo = new THREE.BoxGeometry(0.16, 0.16, 0.16);

  const acidMat = new THREE.MeshBasicMaterial({ color: 0xa3e635 });
  const hotPinkMat = new THREE.MeshPhysicalMaterial({
    color: 0xff2a85,
    emissive: 0xdb2777,
    emissiveIntensity: 0.75,
    roughness: 0.15,
    clearcoat: 1.0,
  });

  const satellites = [];
  const count = 8;
  for (let i = 0; i < count; i++) {
    const baseAngle = (i / count) * Math.PI * 2;
    const isShard = i % 2 === 0;
    const mesh = new THREE.Mesh(
      isShard ? shardGeo : boltGeo,
      isShard ? acidMat : hotPinkMat
    );
    group.add(mesh);

    satellites.push({
      mesh,
      baseAngle,
      radius: 1.18 + (i % 3) * 0.12,
      yOffset: ((i % 4) - 1.5) * 0.22,
      speed: (i % 2 === 0 ? 1 : -1) * (1.1 + (i % 3) * 0.35),
    });
  }

  return {
    group,
    description:
      'High-voltage hyperpop overdrive—iridescent shards, acid-lime wireframes, glitch-striped gyro rings, cyan neon accents, and frenetic motion.',
    background:
      'radial-gradient(circle at 50% 35%, #f0abfc 0%, #701a75 42%, #1e1b4b 76%, #05070f 100%)',
    update(t, bounce = 0, spring = 0) {
      // Snappy, high-energy rotation with slight beat-reactive jitter
      const drive = 1 + bounce * 0.65;
      crystal.rotation.x = t * 1.35 * drive;
      crystal.rotation.y = t * 1.85 * drive;
      crystal.scale.setScalar(1 + bounce * 0.18);

      cage.rotation.x = -t * 1.1;
      cage.rotation.y = -t * 0.9;
      cage.scale.setScalar(1.02 + Math.sin(t * 7.0) * 0.03 + bounce * 0.22);

      // Counter-spinning gyro rings
      ringOuter.rotation.x += 0.012 * drive;
      ringOuter.rotation.y = t * 0.95;

      ringInner.rotation.z = -t * 1.45;
      ringInner.rotation.x = Math.sin(t * 2.2) * 0.6;

      // Orbiting spikes and cubes snapping outward on bounce
      satellites.forEach((s) => {
        const angle = s.baseAngle + t * s.speed;
        const r = s.radius + bounce * 0.2;
        s.mesh.position.x = Math.cos(angle) * r;
        s.mesh.position.z = Math.sin(angle) * r;
        s.mesh.position.y = s.yOffset + Math.sin(t * 4.5 + s.baseAngle * 2) * 0.14;

        s.mesh.rotation.x = t * 2.6;
        s.mesh.rotation.y = t * 2.2;
      });

      // Emissive surge on audio/spring peaks
      prismMat.emissiveIntensity = 0.55 + bounce * 0.9;
      cyanNeonMat.emissiveIntensity = 0.75 + bounce * 0.8;

      group.scale.setScalar(1 + spring * 0.3);
    },
  };
}