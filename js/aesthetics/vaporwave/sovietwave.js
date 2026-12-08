import * as THREE from 'three';

function createPanelBlockTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  // Weathered prefabricated concrete base
  ctx.fillStyle = '#7c8798';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle concrete grain
  for (let i = 0; i < 3500; i++) {
    const x = Math.random() * canvas.width;
    const y = Math.random() * canvas.height;
    ctx.fillStyle = Math.random() > 0.5 ? 'rgba(255,255,255,0.04)' : 'rgba(15,23,42,0.06)';
    ctx.fillRect(x, y, 2, 2);
  }

  const cols = 4;
  const rows = 9;
  const padX = 14;
  const padY = 16;
  const cellW = (canvas.width - padX * 2) / cols;
  const cellH = (canvas.height - padY * 2) / rows;

  // Concrete slab seams (panelki grid)
  ctx.strokeStyle = 'rgba(30, 41, 59, 0.55)';
  ctx.lineWidth = 2;
  for (let r = 0; r <= rows; r++) {
    const y = padY + r * cellH;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(canvas.width, y);
    ctx.stroke();
  }
  for (let c = 0; c <= cols; c++) {
    const x = padX + c * cellW;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, canvas.height);
    ctx.stroke();
  }

  // Deterministic pseudo-random helper so windows look lived-in
  let seed = 1984;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  // Apartment windows (dark, warm tungsten, or cool CRT television glow)
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const wx = padX + c * cellW + 9;
      const wy = padY + r * cellH + 10;
      const ww = cellW - 18;
      const wh = cellH - 18;

      const roll = rand();
      if (roll > 0.68) {
        // Warm nostalgic apartment light
        ctx.fillStyle = roll > 0.86 ? '#fde68a' : '#fb923c';
      } else if (roll > 0.58) {
        // Late-night TV / CRT blue glow
        ctx.fillStyle = '#38bdf8';
      } else {
        // Unlit dark glass
        ctx.fillStyle = '#1e293b';
      }

      ctx.fillRect(wx, wy, ww, wh);

      // Window frame mullion
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(wx, wy, ww, wh);
      ctx.beginPath();
      ctx.moveTo(wx + ww * 0.55, wy);
      ctx.lineTo(wx + ww * 0.55, wy + wh);
      ctx.stroke();
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

function createHorizonSunTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
  grad.addColorStop(0.0, '#fef08a');
  grad.addColorStop(0.45, '#fb923c');
  grad.addColorStop(0.8, '#e11d48');
  grad.addColorStop(1.0, '#881337');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Classic retro-futuristic horizontal horizon cutouts in the lower half
  ctx.globalCompositeOperation = 'destination-out';
  const stripes = [
    { y: 270, h: 6 },
    { y: 300, h: 10 },
    { y: 334, h: 14 },
    { y: 372, h: 18 },
    { y: 414, h: 24 },
    { y: 460, h: 32 },
  ];
  for (const s of stripes) {
    ctx.fillRect(0, s.y, canvas.width, s.h);
  }
  ctx.globalCompositeOperation = 'source-over';

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function createSovietwave() {
  const group = new THREE.Group();

  // 1. Sliced Amber Horizon Sun
  const sunGeo = new THREE.CircleGeometry(1.18, 64);
  const sunMat = new THREE.MeshBasicMaterial({
    map: createHorizonSunTexture(),
    transparent: true,
    depthWrite: false,
  });
  const sun = new THREE.Mesh(sunGeo, sunMat);
  sun.position.set(0, 0.14, -0.58);
  group.add(sun);

  // Cosmic orbital rings framing the sun
  const orbitMat = new THREE.MeshBasicMaterial({
    color: 0xfdba74,
    transparent: true,
    opacity: 0.45,
  });
  const outerOrbit = new THREE.Mesh(new THREE.TorusGeometry(1.34, 0.012, 8, 96), orbitMat);
  outerOrbit.position.set(0, 0.14, -0.52);
  outerOrbit.rotation.set(0.32, -0.25, 0.2);
  group.add(outerOrbit);

  const innerOrbit = new THREE.Mesh(new THREE.TorusGeometry(1.02, 0.008, 8, 72), orbitMat);
  innerOrbit.position.set(0, 0.14, -0.48);
  innerOrbit.rotation.set(-0.4, 0.3, -0.15);
  group.add(innerOrbit);

  // 2. Brutalist Panelka Tower & Adjacent Wing
  const panelTex = createPanelBlockTexture();
  const concreteMat = new THREE.MeshStandardMaterial({
    color: 0x64748b,
    roughness: 0.85,
    metalness: 0.1,
  });
  const facadeMat = new THREE.MeshStandardMaterial({
    map: panelTex,
    roughness: 0.72,
    metalness: 0.15,
  });

  const architecture = new THREE.Group();
  group.add(architecture);

  // Main high-rise panel block (textured front/back, raw concrete sides/roof)
  const mainTower = new THREE.Mesh(
    new THREE.BoxGeometry(0.76, 1.48, 0.46),
    [concreteMat, concreteMat, concreteMat, concreteMat, facadeMat, facadeMat]
  );
  mainTower.position.set(-0.14, -0.06, 0.04);
  architecture.add(mainTower);

  // Secondary stepped Khrushchyovka wing
  const sideWing = new THREE.Mesh(
    new THREE.BoxGeometry(0.48, 0.96, 0.4),
    [concreteMat, concreteMat, concreteMat, concreteMat, facadeMat, facadeMat]
  );
  sideWing.position.set(0.38, -0.32, -0.06);
  architecture.add(sideWing);

  // Rooftop elevator bulkhead & concrete parapet lip
  const bulkhead = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.16, 0.26), concreteMat);
  bulkhead.position.set(-0.22, 0.76, 0.04);
  architecture.add(bulkhead);

  const roofRim = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.04, 0.5), concreteMat);
  roofRim.position.set(-0.14, 0.69, 0.04);
  architecture.add(roofRim);

  // 3. Rooftop Radio Spire & Aviation Warning Beacon
  const mastMat = new THREE.MeshStandardMaterial({
    color: 0xcbd5e1,
    metalness: 0.75,
    roughness: 0.3,
  });
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.022, 0.44, 8), mastMat);
  mast.position.set(-0.22, 1.04, 0.04);
  architecture.add(mast);

  const crossbar = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.012, 0.012), mastMat);
  crossbar.position.set(-0.22, 1.12, 0.04);
  architecture.add(crossbar);

  const beaconMat = new THREE.MeshPhysicalMaterial({
    color: 0xff2a55,
    emissive: 0xe11d48,
    emissiveIntensity: 1.4,
    roughness: 0.15,
    clearcoat: 0.9,
  });
  const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.036, 16, 16), beaconMat);
  beacon.position.set(-0.22, 1.27, 0.04);
  architecture.add(beacon);

  // 4. Sweeping Space-Age Monument Arc & Mini Sputnik Satellite
  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    metalness: 0.88,
    roughness: 0.2,
  });

  // Tapered parabolic curve inspired by the Monument to the Conquerors of Space
  const arcCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.42, -0.78, 0.16),
    new THREE.Vector3(0.48, -0.25, 0.14),
    new THREE.Vector3(0.62, 0.35, 0.08),
    new THREE.Vector3(0.84, 0.92, -0.02),
  ]);
  const monumentArc = new THREE.Mesh(
    new THREE.TubeGeometry(arcCurve, 32, 0.024, 8, false),
    chromeMat
  );
  architecture.add(monumentArc);

  // Orbiting Sputnik-1 node along the outer ring
  const sputnik = new THREE.Group();
  const coreSphere = new THREE.Mesh(new THREE.SphereGeometry(0.045, 16, 16), chromeMat);
  sputnik.add(coreSphere);

  const whiskerGeo = new THREE.CylinderGeometry(0.003, 0.003, 0.22, 6);
  for (let i = 0; i < 4; i++) {
    const whisker = new THREE.Mesh(whiskerGeo, chromeMat);
    whisker.position.set(-0.08, 0, 0);
    whisker.rotation.z = Math.PI / 2 + (i - 1.5) * 0.22;
    whisker.rotation.y = (i % 2 === 0 ? 1 : -1) * 0.25;
    sputnik.add(whisker);
  }
  group.add(sputnik);

  // 5. Perspective Horizon Grid Floor
  const grid = new THREE.GridHelper(3.4, 18, 0xfb923c, 0x7c2d12);
  grid.position.set(0, -0.8, -0.1);
  grid.material.transparent = true;
  grid.material.opacity = 0.32;
  group.add(grid);

  return {
    group,
    description:
      'Brutalist prefab panel blocks with warm tungsten windows, Space-Age titanium monuments, a blinking radio spire, and a sliced amber horizon sun.',
    background: 'radial-gradient(circle at 50% 42%, #fb923c 0%, #9a3412 48%, #1e1b4b 100%)',
    update(t, bounce = 0, spring = 0) {
      // Gentle architectural sway
      architecture.rotation.y = Math.sin(t * 0.32) * 0.24;

      // Aviation tower beacon pulse (sharp rhythmic flash + audio bounce)
      const pulse = Math.pow(0.5 + 0.5 * Math.sin(t * 3.4), 3);
      beaconMat.emissiveIntensity = 0.4 + pulse * 2.2 + bounce * 1.4;
      beacon.scale.setScalar(1 + pulse * 0.22 + bounce * 0.15);

      // Orbital rings & Sputnik transit
      outerOrbit.rotation.z = t * 0.14;
      innerOrbit.rotation.z = -t * 0.21;

      const orbitAngle = t * 0.55;
      sputnik.position.set(
        Math.cos(orbitAngle) * 1.18,
        0.14 + Math.sin(orbitAngle) * 0.52,
        Math.sin(orbitAngle) * 0.45 - 0.15
      );
      sputnik.rotation.z = orbitAngle + Math.PI * 0.5;

      // Subtle sun breathing & spring scale response
      sun.scale.setScalar(1 + bounce * 0.04);
      group.scale.setScalar(1 + spring * 0.16);
    },
  };
}