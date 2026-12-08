import * as THREE from 'three';

function createFocusGridTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Subtle concentric calibration rings & fine crosshairs for calm focus
  ctx.strokeStyle = 'rgba(226, 232, 240, 0.28)';
  ctx.lineWidth = 1.5;

  const cx = canvas.width / 2;
  const cy = canvas.height / 2;
  for (const r of [42, 78, 112]) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.strokeStyle = 'rgba(186, 230, 253, 0.22)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(cx, 12);
  ctx.lineTo(cx, canvas.height - 12);
  ctx.moveTo(12, cy);
  ctx.lineTo(canvas.width - 12, cy);
  ctx.stroke();

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function createAmbientFocus() {
  const group = new THREE.Group();

  // 1. Calm Sky-Glass Core & Inner Wireframe Lattice
  const coreMat = new THREE.MeshPhysicalMaterial({
    color: 0x7dd3fc,
    emissive: 0x0284c7,
    emissiveIntensity: 0.35,
    roughness: 0.18,
    metalness: 0.05,
    clearcoat: 0.85,
    clearcoatRoughness: 0.12,
  });
  const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.5, 1), coreMat);
  group.add(core);

  const latticeMat = new THREE.MeshBasicMaterial({
    color: 0xe0f2fe,
    wireframe: true,
    transparent: true,
    opacity: 0.28,
  });
  const innerLattice = new THREE.Mesh(new THREE.IcosahedronGeometry(0.64, 1), latticeMat);
  group.add(innerLattice);

  // 2. Nested Gyroscopic Focus Rings & Soft Reticle Disc
  const outerRingMat = new THREE.MeshPhysicalMaterial({
    color: 0xcbd5e1,
    roughness: 0.32,
    metalness: 0.2,
    transparent: true,
    opacity: 0.78,
  });
  const outerRing = new THREE.Mesh(new THREE.TorusGeometry(1.05, 0.032, 16, 72), outerRingMat);
  outerRing.rotation.x = Math.PI / 3;
  group.add(outerRing);

  const innerRingMat = new THREE.MeshPhysicalMaterial({
    color: 0x94a3b8,
    roughness: 0.35,
    metalness: 0.25,
    transparent: true,
    opacity: 0.55,
  });
  const innerRing = new THREE.Mesh(new THREE.TorusGeometry(0.82, 0.018, 14, 64), innerRingMat);
  innerRing.rotation.set(Math.PI / 2.4, 0.35, 0);
  group.add(innerRing);

  const reticleTex = createFocusGridTexture();
  const reticleMat = new THREE.MeshBasicMaterial({
    map: reticleTex,
    transparent: true,
    opacity: 0.72,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const reticlePlane = new THREE.Mesh(new THREE.PlaneGeometry(1.75, 1.75), reticleMat);
  reticlePlane.rotation.x = -Math.PI / 2;
  reticlePlane.position.y = -0.36;
  group.add(reticlePlane);

  // 3. Slow Orbital Breath Nodes
  const nodeMat = new THREE.MeshPhysicalMaterial({
    color: 0xbae6fd,
    emissive: 0x0ea5e9,
    emissiveIntensity: 0.32,
    roughness: 0.2,
    clearcoat: 0.75,
  });
  const pulses = [];
  const pulseGeo = new THREE.SphereGeometry(0.052, 14, 14);
  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * Math.PI * 2;
    const dot = new THREE.Mesh(pulseGeo, nodeMat);
    dot.position.set(Math.cos(angle) * 1.05, 0, Math.sin(angle) * 1.05);
    group.add(dot);
    pulses.push({ mesh: dot, angle, radius: 1.05 });
  }

  // Soft, low-glare studio & sky lighting
  const ambientLight = new THREE.AmbientLight(0xe0f2fe, 0.85);
  const keyLight = new THREE.DirectionalLight(0xffffff, 1.05);
  keyLight.position.set(2, 3.5, 2.5);
  const rimLight = new THREE.DirectionalLight(0x7dd3fc, 0.55);
  rimLight.position.set(-2.5, 1, -2);
  group.add(ambientLight, keyLight, rimLight);

  return {
    group,
    description:
      'Uncluttered calm designed for deep concentration—pairing steady harmonic drones, soft slate-and-sky gradients, nested orbital rings, and slow, low-distraction geometric motion.',
    background: 'radial-gradient(circle at 50% 35%, #bae6fd 0%, #64748b 55%, #1e293b 100%)',
    update(t, bounce = 0, spring = 0) {
      // Gentle breathing rhythm without harsh flashes or rapid spins
      const breath = 0.5 + 0.5 * Math.sin(t * 0.75);

      core.rotation.y = t * 0.24;
      core.rotation.x = Math.sin(t * 0.55) * 0.18;
      core.scale.setScalar(0.96 + breath * 0.06 + bounce * 0.04);
      coreMat.emissiveIntensity = 0.28 + breath * 0.16;

      innerLattice.rotation.y = -t * 0.16;
      innerLattice.rotation.x = Math.cos(t * 0.4) * 0.14;

      outerRing.rotation.z = t * 0.16;
      outerRing.rotation.y = Math.sin(t * 0.35) * 0.12;

      innerRing.rotation.z = -t * 0.22;
      innerRing.rotation.x = Math.PI / 2.4 + Math.cos(t * 0.4) * 0.1;

      reticlePlane.rotation.z = t * 0.08;
      reticleMat.opacity = 0.58 + breath * 0.18;

      pulses.forEach((p, idx) => {
        const a = p.angle + t * 0.24;
        const r = p.radius + (breath - 0.5) * 0.05;
        p.mesh.position.x = Math.cos(a) * r;
        p.mesh.position.z = Math.sin(a) * r;
        p.mesh.position.y = Math.sin(t * 1.1 + idx) * 0.12;
      });

      group.scale.setScalar(1 + spring * 0.18);
    },
  };
}