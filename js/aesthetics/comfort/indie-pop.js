import * as THREE from 'three';

function createSunburstStripeTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#34d399';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Playful thrift-store stripes & polka accents
  ctx.fillStyle = 'rgba(254, 240, 138, 0.35)';
  for (let x = 0; x < canvas.width; x += 32) {
    ctx.fillRect(x, 0, 10, canvas.height);
  }

  ctx.fillStyle = 'rgba(56, 189, 248, 0.3)';
  for (let y = 24; y < canvas.height; y += 48) {
    for (let x = 16; x < canvas.width; x += 48) {
      ctx.beginPath();
      ctx.arc(x, y, 5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  return texture;
}

function createVinylGrooveTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#fef08a';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const cx = canvas.width / 2;
  const cy = canvas.height / 2;
  ctx.strokeStyle = 'rgba(245, 158, 11, 0.38)';
  ctx.lineWidth = 1.4;
  for (let r = 26; r < 118; r += 7) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.fillStyle = '#f97316';
  ctx.beginPath();
  ctx.arc(cx, cy, 18, 0, Math.PI * 2);
  ctx.fill();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function createIndiePop() {
  const group = new THREE.Group();

  const stripeTex = createSunburstStripeTexture();
  const grooveTex = createVinylGrooveTexture();

  // 1. Sunlit Faceted Prism Core + Inner Wireframe Halo
  const prismMat = new THREE.MeshPhysicalMaterial({
    map: stripeTex,
    color: 0x6ee7b7,
    emissive: 0x10b981,
    emissiveIntensity: 0.25,
    roughness: 0.14,
    metalness: 0.05,
    clearcoat: 1.0,
    clearcoatRoughness: 0.08,
  });
  const prism = new THREE.Mesh(new THREE.DodecahedronGeometry(0.56, 0), prismMat);
  group.add(prism);

  const haloMat = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    wireframe: true,
    transparent: true,
    opacity: 0.26,
  });
  const prismHalo = new THREE.Mesh(new THREE.IcosahedronGeometry(0.68, 0), haloMat);
  group.add(prismHalo);

  // 2. Breezy Day-Trip Orbit Ring (Record / Sun-Disc Motif)
  const discMat = new THREE.MeshPhysicalMaterial({
    map: grooveTex,
    roughness: 0.22,
    metalness: 0.1,
    clearcoat: 0.85,
    side: THREE.DoubleSide,
  });
  const orbitDisc = new THREE.Mesh(new THREE.RingGeometry(0.84, 1.02, 48), discMat);
  orbitDisc.rotation.x = Math.PI / 2.6;
  group.add(orbitDisc);

  // 3. Cheerful Thrift-Pop Charms (Cubes & Star-Like Octahedrons)
  const accentMat = new THREE.MeshPhysicalMaterial({
    color: 0xfef08a,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.3,
    roughness: 0.18,
    clearcoat: 0.85,
  });
  const coralCharmMat = new THREE.MeshPhysicalMaterial({
    color: 0xfb7185,
    emissive: 0xf43f5e,
    emissiveIntensity: 0.22,
    roughness: 0.2,
    clearcoat: 0.8,
  });

  const nodes = [];
  const cubeGeo = new THREE.BoxGeometry(0.16, 0.16, 0.16);
  const gemGeo = new THREE.OctahedronGeometry(0.115, 0);

  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2;
    const isEven = i % 2 === 0;
    const node = new THREE.Mesh(isEven ? cubeGeo : gemGeo, isEven ? accentMat : coralCharmMat);
    node.position.set(Math.cos(angle) * 1.18, 0, Math.sin(angle) * 1.18);
    group.add(node);
    nodes.push({ mesh: node, angle, phase: i * 0.55, isEven });
  }

  // Bright daytime sky & warm sun lighting
  const ambientLight = new THREE.AmbientLight(0xfef9c3, 0.85);
  const sunLight = new THREE.DirectionalLight(0xffffff, 1.15);
  sunLight.position.set(2.2, 3.8, 2.5);
  const skyFillLight = new THREE.DirectionalLight(0x7dd3fc, 0.6);
  skyFillLight.position.set(-2.5, 1.5, -1.8);
  group.add(ambientLight, sunLight, skyFillLight);

  return {
    group,
    description:
      'Bright, sunlit, hook-driven optimism with jangly melodies, thrift-store color pops, and breezy day-trip energy—distinct from Indie Sleaze because it leans into open daylight and sweet pop hooks rather than dark club strobes, gritty flash photography, and messy party nights.',
    background: 'radial-gradient(circle at 50% 30%, #fef08a 0%, #6ee7b7 50%, #38bdf8 100%)',
    update(t, bounce = 0, spring = 0) {
      prism.rotation.x = t * 0.45;
      prism.rotation.y = t * 0.6;
      prism.scale.setScalar(1 + bounce * 0.08);

      prismHalo.rotation.x = -t * 0.3;
      prismHalo.rotation.y = -t * 0.4;

      orbitDisc.rotation.z = t * 0.25;
      orbitDisc.rotation.x = Math.PI / 2.6 + Math.sin(t * 1.1) * 0.05;

      nodes.forEach((n) => {
        const a = n.angle - t * 0.45;
        const r = 1.18 + bounce * 0.06;
        n.mesh.position.x = Math.cos(a) * r;
        n.mesh.position.z = Math.sin(a) * r;
        n.mesh.position.y = Math.sin(t * 2.4 + n.phase) * 0.2 + bounce * 0.08;
        if (n.isEven) {
          n.mesh.rotation.z = t * 1.2;
          n.mesh.rotation.x = t * 0.7;
        } else {
          n.mesh.rotation.y = t * 1.5 + n.phase;
        }
      });

      group.scale.setScalar(1 + spring * 0.25);
    },
  };
}