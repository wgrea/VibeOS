// js/aesthetics/world/tang-it.js
import * as THREE from 'three';

function createCitrusTileTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  // Sun-warmed cream terracotta tile base
  ctx.fillStyle = '#fffbeb';
  ctx.fillRect(0, 0, 256, 256);

  // Mediterranean cobalt & tangerine tile border accents
  const step = 64;
  ctx.strokeStyle = 'rgba(234, 88, 12, 0.32)';
  ctx.lineWidth = 3;
  for (let y = 0; y < 256; y += step) {
    for (let x = 0; x < 256; x += step) {
      ctx.strokeRect(x + 2, y + 2, step - 4, step - 4);

      ctx.fillStyle = ((x / step) + (y / step)) % 2 === 0 ? '#fdba74' : '#93c5fd';
      ctx.beginPath();
      ctx.arc(x + 32, y + 32, 8, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  return tex;
}

function createCitrusSliceTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');

  // Outer tangerine rind
  ctx.fillStyle = '#ea580c';
  ctx.beginPath();
  ctx.arc(64, 64, 62, 0, Math.PI * 2);
  ctx.fill();

  // White pith ring
  ctx.fillStyle = '#fff7ed';
  ctx.beginPath();
  ctx.arc(64, 64, 54, 0, Math.PI * 2);
  ctx.fill();

  // Juicy segmented pulp wedges
  const segments = 10;
  for (let i = 0; i < segments; i++) {
    const a1 = (i / segments) * Math.PI * 2 + 0.06;
    const a2 = ((i + 1) / segments) * Math.PI * 2 - 0.06;
    ctx.fillStyle = '#fb923c';
    ctx.beginPath();
    ctx.moveTo(64, 64);
    ctx.arc(64, 64, 49, a1, a2);
    ctx.closePath();
    ctx.fill();
  }

  // Center pith core
  ctx.fillStyle = '#fff7ed';
  ctx.beginPath();
  ctx.arc(64, 64, 8, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createTangIt() {
  const group = new THREE.Group();
  const disposables = [];
  const track = (x) => (disposables.push(x), x);

  // Lighting: Bright coastal afternoon sunlight + warm tangerine bounce
  group.add(new THREE.AmbientLight(0x9a7b66, 0.95));
  group.add(new THREE.HemisphereLight(0xfffbeb, 0x431407, 0.8));

  const coastalSun = new THREE.DirectionalLight(0xfff7ed, 2.15);
  coastalSun.position.set(3.6, 6.0, 3.8);
  group.add(coastalSun);

  const zestGlow = new THREE.PointLight(0xf97316, 3.0, 10, 1.3);
  zestGlow.position.set(-1.1, 1.55, 0.95);
  group.add(zestGlow);

  // Materials
  const tileMat = track(
    new THREE.MeshStandardMaterial({
      map: track(createCitrusTileTexture()),
      roughness: 0.35,
      metalness: 0.05,
    })
  );
  const tangerineSkinMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xf97316,
      roughness: 0.38,
      clearcoat: 0.45,
      clearcoatRoughness: 0.25,
    })
  );
  const brightOrangeMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xfb923c,
      roughness: 0.36,
      clearcoat: 0.45,
    })
  );
  const leafGreenMat = track(
    new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.48 })
  );
  const cobaltBowlMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0x1d4ed8,
      roughness: 0.2,
      clearcoat: 0.9,
      clearcoatRoughness: 0.08,
    })
  );
  const glassMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xfff7ed,
      roughness: 0.08,
      transmission: 0.82,
      transparent: true,
      opacity: 0.88,
      ior: 1.5,
    })
  );
  const juiceLiquidMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xff8c1a,
      emissive: 0xc2410c,
      emissiveIntensity: 0.35,
      roughness: 0.16,
    })
  );
  const sliceMat = track(
    new THREE.MeshStandardMaterial({
      map: track(createCitrusSliceTexture()),
      roughness: 0.35,
    })
  );

  // 1. Mediterranean Mosaic Tile Table Slab (Rectangular, No Circle Base)
  const tileDeck = new THREE.Mesh(
    track(new THREE.BoxGeometry(2.4, 0.15, 1.68)),
    tileMat
  );
  tileDeck.position.set(0, 0.075, 0);
  group.add(tileDeck);

  const floorY = 0.15;

  // Helper to build a plump tangerine with dimpled top & green leaf sprig
  function createTangerine(radius, mat, withLeaf = false) {
    const fruit = new THREE.Group();
    const body = new THREE.Mesh(
      track(new THREE.SphereGeometry(radius, 18, 14)),
      mat
    );
    body.scale.set(1.06, 0.88, 1.06);
    fruit.add(body);

    const calyx = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.02, 0.03, 0.025, 8)),
      leafGreenMat
    );
    calyx.position.y = radius * 0.88;
    fruit.add(calyx);

    if (withLeaf) {
      const leaf = new THREE.Mesh(
        track(new THREE.SphereGeometry(radius * 0.45, 10, 8)),
        leafGreenMat
      );
      leaf.scale.set(1.5, 0.18, 0.65);
      leaf.position.set(radius * 0.48, radius * 0.94, 0);
      leaf.rotation.z = 0.32;
      fruit.add(leaf);
    }

    return fruit;
  }

  // 2. Cobalt Glazed Ceramic Fruit Bowl Overloaded with Tangerines (Left Center)
  const bowlGroup = new THREE.Group();
  bowlGroup.position.set(-0.42, floorY, -0.06);

  const bowlPoints = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.26, 0.02),
    new THREE.Vector2(0.46, 0.16),
    new THREE.Vector2(0.54, 0.38),
    new THREE.Vector2(0.5, 0.38),
    new THREE.Vector2(0.42, 0.17),
    new THREE.Vector2(0.24, 0.06),
    new THREE.Vector2(0.0, 0.06),
  ];
  const fruitBowl = new THREE.Mesh(
    track(new THREE.LatheGeometry(bowlPoints, 24)),
    cobaltBowlMat
  );
  bowlGroup.add(fruitBowl);

  // Heaped tangerines inside the ceramic bowl
  [
    { x: -0.18, y: 0.24, z: 0.12, r: 0.17, mat: tangerineSkinMat, leaf: false },
    { x: 0.18, y: 0.24, z: 0.1, r: 0.17, mat: brightOrangeMat, leaf: false },
    { x: 0.0, y: 0.24, z: -0.18, r: 0.17, mat: tangerineSkinMat, leaf: false },
    { x: -0.12, y: 0.42, z: -0.04, r: 0.16, mat: brightOrangeMat, leaf: true },
    { x: 0.14, y: 0.42, z: -0.02, r: 0.16, mat: tangerineSkinMat, leaf: false },
    { x: 0.0, y: 0.56, z: 0.05, r: 0.165, mat: brightOrangeMat, leaf: true },
  ].forEach((f) => {
    const tFruit = createTangerine(f.r, f.mat, f.leaf);
    tFruit.position.set(f.x, f.y, f.z);
    bowlGroup.add(tFruit);
  });

  group.add(bowlGroup);

  // 3. Tall Glass Carafe of Fresh-Squeezed Tangerine Juice (Back Right)
  const carafeGroup = new THREE.Group();
  carafeGroup.position.set(0.58, floorY, -0.24);

  const carafePoints = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.28, 0.02),
    new THREE.Vector2(0.32, 0.28),
    new THREE.Vector2(0.28, 0.62),
    new THREE.Vector2(0.16, 0.88),
    new THREE.Vector2(0.2, 1.08),
    new THREE.Vector2(0.18, 1.08),
  ];
  const carafeGlass = new THREE.Mesh(
    track(new THREE.LatheGeometry(carafePoints, 24)),
    glassMat
  );

  const juiceFill = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.26, 0.29, 0.56, 20)),
    juiceLiquidMat
  );
  juiceFill.position.y = 0.3;

  // Citrus wheel garnish perched on carafe rim
  const rimWheel = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.16, 0.16, 0.025, 20)),
    sliceMat
  );
  rimWheel.position.set(0.17, 1.05, 0);
  rimWheel.rotation.set(0.2, 0, -0.45);

  carafeGroup.add(carafeGlass, juiceFill, rimWheel);
  group.add(carafeGroup);

  // 4. Glass Citrus Reamer & Freshly Halved Tangerine Wheels (Foreground)
  const reamerGroup = new THREE.Group();
  reamerGroup.position.set(0.46, floorY, 0.42);

  const reamerDish = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.26, 0.22, 0.08, 20)),
    glassMat
  );
  reamerDish.position.y = 0.04;

  const reamerCone = new THREE.Mesh(
    track(new THREE.ConeGeometry(0.13, 0.22, 10)),
    glassMat
  );
  reamerCone.position.y = 0.16;

  reamerGroup.add(reamerDish, reamerCone);
  group.add(reamerGroup);

  // Two juicy tangerine slices resting in foreground
  const sliceGeo = track(new THREE.CylinderGeometry(0.19, 0.19, 0.032, 22));
  const slice1 = new THREE.Mesh(sliceGeo, sliceMat);
  slice1.position.set(-0.08, floorY + 0.016, 0.54);

  const slice2 = new THREE.Mesh(sliceGeo, sliceMat);
  slice2.position.set(0.12, floorY + 0.06, 0.46);
  slice2.rotation.set(0.28, 0.4, -0.22);

  group.add(slice1, slice2);

  return {
    group,
    background: 'radial-gradient(circle at 50% 40%, #7c2d12 0%, #3b1206 65%, #1a0602 100%)',
    description:
      'Soak in sun-drenched citrus zest—where cobalt bowls overflowing with leafy tangerines, fresh-squeezed juice carafes, glass reamers, and bright mosaic tiles radiate tangy Mediterranean joy.',
    update(t = 0, bounce = 0, spring = 0) {
      rimWheel.rotation.z = -0.45 + Math.sin(t * 2.2) * 0.06;
      zestGlow.intensity = 3.0 + Math.sin(t * 2.4) * 0.28 + bounce * 1.1;
      group.scale.setScalar(1 + spring * 0.16);
    },
    dispose() {
      disposables.forEach((d) => d.dispose?.());
    },
  };
}
