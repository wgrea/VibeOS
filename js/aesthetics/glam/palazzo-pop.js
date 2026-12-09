// js/aesthetics/glam/palazzo-pop.js
import * as THREE from 'three';

function createCheckerMarbleTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  const size = 64;
  for (let y = 0; y < 256; y += size) {
    for (let x = 0; x < 256; x += size) {
      const isEven = ((x / size) + (y / size)) % 2 === 0;
      ctx.fillStyle = isEven ? '#faf5ee' : '#1e293b';
      ctx.fillRect(x, y, size, size);
    }
  }

  // Subtle gold veining lines
  ctx.strokeStyle = 'rgba(212, 163, 89, 0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 48);
  ctx.bezierCurveTo(90, 72, 160, 20, 256, 64);
  ctx.moveTo(24, 256);
  ctx.bezierCurveTo(110, 180, 180, 210, 240, 110);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  return tex;
}

export function createPalazzoPop() {
  const group = new THREE.Group();
  const disposables = [];
  const track = (x) => (disposables.push(x), x);

  // Lighting: Bright Mediterranean villa sunlight + vibrant coral/cobalt bounce
  group.add(new THREE.AmbientLight(0x94a3b8, 0.95));
  group.add(new THREE.HemisphereLight(0xfff7ed, 0x1e1b4b, 0.8));

  const villaSun = new THREE.DirectionalLight(0xfffbeb, 2.1);
  villaSun.position.set(3.8, 6.2, 3.8);
  group.add(villaSun);

  const popGlow = new THREE.PointLight(0xf43f5e, 2.8, 10, 1.3);
  popGlow.position.set(-1.1, 1.6, 1.0);
  group.add(popGlow);

  // Materials
  const checkerMat = track(
    new THREE.MeshStandardMaterial({
      map: track(createCheckerMarbleTexture()),
      roughness: 0.25,
      metalness: 0.08,
    })
  );
  const cobaltMat = track(
    new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.32, metalness: 0.12 })
  );
  const coralGlassMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xf43f5e,
      roughness: 0.12,
      metalness: 0.05,
      transmission: 0.55,
      transparent: true,
      opacity: 0.94,
      ior: 1.52,
    })
  );
  const goldMat = track(
    new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.22, metalness: 0.92 })
  );
  const lilacMat = track(
    new THREE.MeshStandardMaterial({ color: 0xc084fc, roughness: 0.35 })
  );
  const emeraldMat = track(
    new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.35 })
  );

  // 1. Harlequin Checkerboard Marble Slab (Rectangular, No Circle Base)
  const floorSlab = new THREE.Mesh(
    track(new THREE.BoxGeometry(2.5, 0.16, 1.85)),
    checkerMat
  );
  floorSlab.position.set(0, 0.08, 0);
  group.add(floorSlab);

  const goldTrim = new THREE.Mesh(
    track(new THREE.BoxGeometry(2.56, 0.05, 1.91)),
    goldMat
  );
  goldTrim.position.set(0, 0.04, 0);
  group.add(goldTrim);

  const floorY = 0.16;

  // 2. Oversized Classical Neo-Pop Archway Frame (Back)
  const archGroup = new THREE.Group();
  archGroup.position.set(0, floorY, -0.52);

  const pillarGeo = track(new THREE.BoxGeometry(0.26, 1.45, 0.26));
  const leftPillar = new THREE.Mesh(pillarGeo, cobaltMat);
  leftPillar.position.set(-0.78, 0.725, 0);

  const rightPillar = new THREE.Mesh(pillarGeo, cobaltMat);
  rightPillar.position.set(0.78, 0.725, 0);

  const archCurve = new THREE.Mesh(
    track(new THREE.TorusGeometry(0.78, 0.13, 14, 28, Math.PI)),
    goldMat
  );
  archCurve.position.set(0, 1.45, 0);

  archGroup.add(leftPillar, rightPillar, archCurve);
  group.add(archGroup);

  // 3. Sculptural Fluted Pedestal & Glossy Coral Murano Amphora (Center)
  const pedestal = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.36, 0.4, 0.72, 16)),
    cobaltMat
  );
  pedestal.position.set(-0.08, floorY + 0.36, 0.06);
  group.add(pedestal);

  const pedGoldRing = new THREE.Mesh(
    track(new THREE.TorusGeometry(0.38, 0.025, 8, 22)),
    goldMat
  );
  pedGoldRing.rotation.x = Math.PI / 2;
  pedGoldRing.position.set(-0.08, floorY + 0.72, 0.06);
  group.add(pedGoldRing);

  const amphoraPoints = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.16, 0.02),
    new THREE.Vector2(0.11, 0.14),
    new THREE.Vector2(0.32, 0.42),
    new THREE.Vector2(0.28, 0.66),
    new THREE.Vector2(0.12, 0.84),
    new THREE.Vector2(0.22, 0.98),
    new THREE.Vector2(0.18, 0.98),
  ];
  const amphora = new THREE.Mesh(
    track(new THREE.LatheGeometry(amphoraPoints, 24)),
    coralGlassMat
  );
  amphora.position.set(-0.08, floorY + 0.72, 0.06);
  group.add(amphora);

  // 4. Pop-Art Stacked Geometric Totem & Floating Orbs (Foreground Right)
  const cube = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.38, 0.38, 0.38)),
    lilacMat
  );
  cube.position.set(0.68, floorY + 0.19, 0.34);
  cube.rotation.y = 0.42;
  group.add(cube);

  const orb = new THREE.Mesh(
    track(new THREE.SphereGeometry(0.2, 20, 18)),
    emeraldMat
  );
  orb.position.set(0.68, floorY + 0.58, 0.34);
  group.add(orb);

  const floatingRing = new THREE.Mesh(
    track(new THREE.TorusGeometry(0.24, 0.03, 10, 24)),
    goldMat
  );
  floatingRing.position.set(-0.72, floorY + 1.05, 0.32);
  floatingRing.rotation.set(0.5, 0.4, 0.2);
  group.add(floatingRing);

  return {
    group,
    background: 'radial-gradient(circle at 50% 40%, #3b2d5e 0%, #1e1636 65%, #0d091a 100%)',
    description:
      'Step into high-voltage Italian villa maximalism—where harlequin marble floors, cobalt colonnades, glossy coral Murano glass, and gilded pop-art silhouettes turn heritage grandeur into playful drama.',
    update(t = 0, bounce = 0, spring = 0) {
      orb.position.y = floorY + 0.58 + Math.sin(t * 2.4) * 0.045 + bounce * 0.12;
      floatingRing.rotation.y = t * 0.9 + bounce * 1.1;
      floatingRing.position.y = floorY + 1.05 + Math.cos(t * 2.0) * 0.05;
      popGlow.intensity = 2.8 + Math.sin(t * 2.2) * 0.28 + bounce * 1.0;
      group.scale.setScalar(1 + spring * 0.16);
    },
    dispose() {
      disposables.forEach((d) => d.dispose?.());
    },
  };
}
