import * as THREE from 'three';

function createFlashContactSheetTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#09090b';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Film sprocket strip along top and bottom
  ctx.fillStyle = '#f4f4f5';
  for (let x = 10; x < canvas.width; x += 24) {
    ctx.fillRect(x, 6, 12, 10);
    ctx.fillRect(x, canvas.height - 16, 12, 10);
  }

  // Raw direct-flash frame blocks & diagonal party tape accents
  const frames = [
    { x: 16, y: 28, w: 68, h: 84, fill: '#f43f5e' },
    { x: 94, y: 28, w: 68, h: 84, fill: '#a855f7' },
    { x: 172, y: 28, w: 68, h: 84, fill: '#22d3ee' },
    { x: 16, y: 126, w: 108, h: 98, fill: '#fef08a' },
    { x: 134, y: 126, w: 106, h: 98, fill: '#ec4899' },
  ];

  for (const f of frames) {
    ctx.fillStyle = f.fill;
    ctx.fillRect(f.x, f.y, f.w, f.h);

    // Harsh blown-out flash glare spot
    ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
    ctx.beginPath();
    ctx.arc(f.x + f.w * 0.52, f.y + f.h * 0.45, Math.min(f.w, f.h) * 0.22, 0, Math.PI * 2);
    ctx.fill();

    // Dark gritty vignette border
    ctx.strokeStyle = '#09090b';
    ctx.lineWidth = 4;
    ctx.strokeRect(f.x, f.y, f.w, f.h);
  }

  // Heavy film grain speckles
  let seed = 2008;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
  for (let i = 0; i < 2200; i++) {
    ctx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.18)';
    ctx.fillRect(rand() * canvas.width, rand() * canvas.height, 2, 2);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  return texture;
}

export function createIndieSleazeRevival() {
  const group = new THREE.Group();

  // 1. Direct-Flash Camera Lens Barrel + Blown-Out Flash Core
  const cameraRig = new THREE.Group();
  group.add(cameraRig);

  const lensBarrelMat = new THREE.MeshStandardMaterial({
    color: 0x18181b,
    metalness: 0.75,
    roughness: 0.28,
  });
  const lensBarrel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.46, 0.52, 0.36, 28),
    lensBarrelMat
  );
  lensBarrel.rotation.x = Math.PI / 2;
  cameraRig.add(lensBarrel);

  const flashCoreMat = new THREE.MeshPhysicalMaterial({
    color: 0xfef9c3,
    emissive: 0xf43f5e,
    emissiveIntensity: 0.9,
    roughness: 0.08,
    metalness: 0.15,
    clearcoat: 1.0,
    clearcoatRoughness: 0.02,
  });
  const lensCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.42, 1), flashCoreMat);
  lensCore.position.z = 0.16;
  cameraRig.add(lensCore);

  // Chrome lens ring & strobe flash unit mounted above
  const chromeTrimMat = new THREE.MeshStandardMaterial({
    color: 0xe4e4e7,
    metalness: 0.92,
    roughness: 0.16,
  });
  const lensRing = new THREE.Mesh(new THREE.TorusGeometry(0.47, 0.025, 12, 36), chromeTrimMat);
  lensRing.position.z = 0.18;
  cameraRig.add(lensRing);

  const strobeMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const strobeBulb = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.11, 0.14), strobeMat);
  strobeBulb.position.set(0, 0.56, 0.04);
  cameraRig.add(strobeBulb);

  // 2. Shuttered Dancefloor Ring & Film-Strip Band
  const filmTex = createFlashContactSheetTexture();
  const shutterMat = new THREE.MeshBasicMaterial({
    color: 0xe879f9,
    wireframe: true,
    transparent: true,
    opacity: 0.8,
  });
  const shutterRing = new THREE.Mesh(new THREE.TorusGeometry(1.04, 0.045, 8, 28), shutterMat);
  shutterRing.rotation.x = Math.PI / 3.5;
  group.add(shutterRing);

  const filmBandMat = new THREE.MeshStandardMaterial({
    map: filmTex,
    roughness: 0.45,
    metalness: 0.2,
    side: THREE.DoubleSide,
  });
  const filmBand = new THREE.Mesh(
    new THREE.CylinderGeometry(1.26, 1.26, 0.22, 32, 1, true),
    filmBandMat
  );
  filmBand.rotation.set(0.28, 0, -0.18);
  group.add(filmBand);

  // 3. Chaotic Indie-Disco Charms (Shards, Neon Cubes & Flash Prisms)
  const hotPinkMat = new THREE.MeshPhysicalMaterial({
    color: 0xf472b6,
    emissive: 0xdb2777,
    emissiveIntensity: 0.55,
    roughness: 0.18,
    clearcoat: 0.9,
  });

  const cyanFlashMat = new THREE.MeshStandardMaterial({
    color: 0x38bdf8,
    emissive: 0x0284c7,
    emissiveIntensity: 0.55,
    roughness: 0.22,
    metalness: 0.5,
  });

  const shardGeo = new THREE.TetrahedronGeometry(0.13, 0);
  const cubeGeo = new THREE.BoxGeometry(0.14, 0.14, 0.14);

  const charms = [];
  const count = 8;
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2;
    const isShard = i % 2 === 0;
    const mesh = new THREE.Mesh(isShard ? shardGeo : cubeGeo, isShard ? hotPinkMat : cyanFlashMat);
    mesh.position.set(Math.cos(angle) * 1.18, 0, Math.sin(angle) * 1.18);
    group.add(mesh);

    charms.push({
      mesh,
      angle,
      phase: i * 0.65,
      baseRadius: 1.14 + (i % 3) * 0.08,
    });
  }

  // Harsh flash point light for dramatic direct-lighting punch
  const flashLight = new THREE.PointLight(0xfffbeb, 1.8, 5);
  flashLight.position.set(0.3, 0.5, 1.2);
  group.add(flashLight);

  return {
    group,
    description:
      'Indie sleaze revival—blown-out direct-camera flash, film-strip contact sheets, shuttered dancefloor rings, raw neon grit, and chaotic late-2000s club energy.',
    background:
      'radial-gradient(circle at 50% 35%, #f472b6 0%, #701a75 45%, #18181b 78%, #09090b 100%)',
    update(t, bounce = 0, spring = 0) {
      // Snap-pulse camera flash burst on beat/bounce + rapid shutter bursts
      const flashPulse = Math.pow(Math.max(0, Math.sin(t * 4.5)), 8);
      const burst = flashPulse + bounce * 1.2;

      lensCore.rotation.y = t * 0.95;
      lensCore.rotation.x = Math.sin(t * 2.2) * 0.35;
      lensCore.scale.setScalar(1 + burst * 0.18);
      flashCoreMat.emissiveIntensity = 0.7 + burst * 1.6;
      flashLight.intensity = 1.4 + burst * 3.2;
      strobeBulb.scale.setScalar(1 + burst * 0.25);

      cameraRig.rotation.y = Math.sin(t * 1.1) * 0.24;
      cameraRig.rotation.z = Math.cos(t * 0.85) * 0.08;

      shutterRing.rotation.z = -t * 0.75;
      shutterRing.rotation.y = Math.sin(t * 1.3) * 0.35;

      filmBand.rotation.y = t * 0.42;

      charms.forEach((c) => {
        const a = c.angle + t * 0.68;
        const r = c.baseRadius + bounce * 0.14;
        c.mesh.position.x = Math.cos(a) * r;
        c.mesh.position.z = Math.sin(a) * r;
        c.mesh.position.y = Math.sin(t * 3.1 + c.phase) * 0.2 + bounce * 0.08;
        c.mesh.rotation.x = t * 1.8 + c.phase;
        c.mesh.rotation.y = t * 1.4;
      });

      group.scale.setScalar(1 + spring * 0.25);
    },
  };
}