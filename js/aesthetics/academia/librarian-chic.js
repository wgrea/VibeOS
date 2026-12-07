import * as THREE from 'three';

function createOakTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#5c3a21';
  ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 60; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(42, 24, 12, 0.28)' : 'rgba(138, 90, 54, 0.22)';
    ctx.fillRect(0, i * 4.2, 256, 2.2);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createLibrarianChic({ camera, domElement, box } = {}) {
  const group = new THREE.Group();
  const disposables = [];
  const track = (x) => (disposables.push(x), x);

  // Lighting: cozy emerald banker's lamp + warm reading room fill
  group.add(new THREE.AmbientLight(0x7f5539, 0.9));
  group.add(new THREE.HemisphereLight(0xfff1e6, 0x3b2314, 0.6));

  const lampGlow = new THREE.PointLight(0x80ed99, 3.8, 10, 1.3);
  lampGlow.position.set(-1.15, 1.45, -0.35);
  group.add(lampGlow);

  const warmFill = new THREE.DirectionalLight(0xffe8d6, 1.3);
  warmFill.position.set(3, 5, 4);
  group.add(warmFill);

  // Shared Materials
  const oakTex = track(createOakTexture());
  const oakMat = track(new THREE.MeshStandardMaterial({ map: oakTex, roughness: 0.6 }));
  const brassMat = track(new THREE.MeshStandardMaterial({ color: 0xd4a373, metalness: 0.88, roughness: 0.22 }));
  const pageMat = track(new THREE.MeshStandardMaterial({ color: 0xf5ebe0, roughness: 0.88 }));
  const emeraldGlassMat = track(new THREE.MeshPhysicalMaterial({
    color: 0x1b7f46,
    emissive: 0x0f5132,
    emissiveIntensity: 0.55,
    roughness: 0.15,
    clearcoat: 1.0
  }));

  // 1. Library Reading Table
  const desk = new THREE.Mesh(track(new THREE.BoxGeometry(5.0, 0.16, 2.8)), oakMat);
  desk.position.set(0, 0.45, -0.2);
  group.add(desk);
  const deskY = 0.53;

  // 2. Vintage Card Catalog Drawer Box
  const catalog = new THREE.Group();
  catalog.position.set(1.35, deskY, -0.45);
  catalog.rotation.y = -0.22;
  const cabinet = new THREE.Mesh(track(new THREE.BoxGeometry(1.15, 0.85, 0.85)), oakMat);
  cabinet.position.y = 0.425;
  catalog.add(cabinet);

  const pullGeo = track(new THREE.BoxGeometry(0.16, 0.07, 0.03));
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < 2; col++) {
      const pull = new THREE.Mesh(pullGeo, brassMat);
      pull.position.set(-0.26 + col * 0.52, 0.2 + row * 0.23, 0.44);
      catalog.add(pull);
    }
  }
  group.add(catalog);

  // 3. Green Glass Banker's Lamp
  const lampGroup = new THREE.Group();
  lampGroup.position.set(-1.25, deskY, -0.45);
  const base = new THREE.Mesh(track(new THREE.CylinderGeometry(0.24, 0.28, 0.08, 24)), brassMat);
  base.position.y = 0.04;
  const stem = new THREE.Mesh(track(new THREE.CylinderGeometry(0.035, 0.045, 0.85, 16)), brassMat);
  stem.position.y = 0.46;
  const shade = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.22, 0.22, 0.68, 20, 1, false, 0, Math.PI)),
    emeraldGlassMat
  );
  shade.rotation.z = Math.PI / 2;
  shade.rotation.y = 0.35;
  shade.position.set(0, 0.92, 0.08);
  lampGroup.add(base, stem, shade);
  group.add(lampGroup);

  // 4. Stacked Hardcover Books + Wire-Rim Glasses
  const bookSpecs = [
    { w: 1.4, h: 0.2, d: 1.0, y: deskY + 0.1, ry: 0.05, color: 0x2d6a4f },
    { w: 1.28, h: 0.18, d: 0.92, y: deskY + 0.29, ry: -0.09, color: 0x7f4f24 },
    { w: 1.15, h: 0.17, d: 0.85, y: deskY + 0.465, ry: 0.04, color: 0x9b2226 },
  ];
  bookSpecs.forEach(({ w, h, d, y, ry, color }) => {
    const bGroup = new THREE.Group();
    const cover = new THREE.Mesh(
      track(new THREE.BoxGeometry(w, h, d)),
      track(new THREE.MeshStandardMaterial({ color, roughness: 0.68 }))
    );
    const pages = new THREE.Mesh(track(new THREE.BoxGeometry(w * 0.94, h * 0.8, d * 0.93)), pageMat);
    pages.position.x = 0.025;
    bGroup.add(cover, pages);
    bGroup.position.set(-0.05, y, 0.15);
    bGroup.rotation.y = ry;
    group.add(bGroup);
  });

  // Reading spectacles on top of stack
  const glassesY = deskY + 0.56;
  const lensGeo = track(new THREE.TorusGeometry(0.16, 0.016, 10, 28));
  const leftLens = new THREE.Mesh(lensGeo, brassMat);
  leftLens.rotation.x = Math.PI / 2;
  leftLens.position.set(-0.24, glassesY, 0.22);
  const rightLens = new THREE.Mesh(lensGeo, brassMat);
  rightLens.rotation.x = Math.PI / 2;
  rightLens.position.set(0.16, glassesY, 0.22);
  const bridge = new THREE.Mesh(track(new THREE.BoxGeometry(0.1, 0.016, 0.016)), brassMat);
  bridge.position.set(-0.04, glassesY, 0.22);
  group.add(leftLens, rightLens, bridge);

   return {
    group,
    background: 'radial-gradient(circle at 52% 45%, #2b1d14 0%, #140d09 65%, #070403 100%)',
    description:
      'Settle into warm oak reading rooms and quiet archival order—where emerald-shaded banker’s lamps, brass card-catalog drawers, clothbound reference stacks, and wire-rimmed spectacles frame a cozy afternoon among the shelves.',
    update(t = 0) {
      lampGlow.intensity = 3.8 + Math.sin(t * 2.4) * 0.15;
    },
    dispose() {
      disposables.forEach((d) => d.dispose?.());
    },
  };
}
