// js/aesthetics/kidcore/wing-woman.js
import * as THREE from 'three';

function createButterflyWingTexture(primaryHex, secondaryHex, spotHex) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  // Vibrant translucent resin gradient
  const grad = ctx.createRadialGradient(70, 128, 16, 136, 128, 145);
  grad.addColorStop(0.0, primaryHex);
  grad.addColorStop(0.65, secondaryHex);
  grad.addColorStop(1.0, '#18181b');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  // Dark wing veins
  ctx.strokeStyle = '#18181b';
  ctx.lineWidth = 5;
  [,
 ,
 ,
 ,
  ].forEach(([x1, y1, x2, y2]) => {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.quadraticCurveTo((x1 + x2) * 0.55, y1 - 24, x2, y2);
    ctx.stroke();
  });

  // White & pastel edge polka-dots
  ctx.fillStyle = spotHex;
  [,
 ,
 ,
 ,
 ,
 ,
  ].forEach(([sx, sy]) => {
    ctx.beginPath();
    ctx.arc(sx, sy, 7, 0, Math.PI * 2);
    ctx.fill();
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createWingWoman() {
  const group = new THREE.Group();
  const disposables = [];
  const track = (x) => (disposables.push(x), x);

  // Lighting: Bright Y2K studio pop + warm magenta/cyan rim
  group.add(new THREE.AmbientLight(0x9d8ca1, 0.95));
  group.add(new THREE.HemisphereLight(0xfdf2f8, 0x311042, 0.85));

  const keyLight = new THREE.DirectionalLight(0xffffff, 2.05);
  keyLight.position.set(3.4, 5.8, 3.8);
  group.add(keyLight);

  const popRim = new THREE.PointLight(0xf472b6, 3.0, 10, 1.3);
  popRim.position.set(-1.1, 1.6, 1.0);
  group.add(popRim);

  // Materials
  const trayAcrylicMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xfbcfe8,
      roughness: 0.14,
      transmission: 0.55,
      transparent: true,
      opacity: 0.9,
      ior: 1.49,
    })
  );
  const lilacRimMat = track(
    new THREE.MeshStandardMaterial({ color: 0xc084fc, roughness: 0.35 })
  );
  const monarchWingMat = track(
    new THREE.MeshPhysicalMaterial({
      map: track(createButterflyWingTexture('#fb923c', '#f43f5e', '#ffffff')),
      roughness: 0.14,
      transmission: 0.45,
      transparent: true,
      opacity: 0.92,
      iridescence: 0.9,
      side: THREE.DoubleSide,
    })
  );
  const morphoWingMat = track(
    new THREE.MeshPhysicalMaterial({
      map: track(createButterflyWingTexture('#38bdf8', '#818cf8', '#fef08a')),
      roughness: 0.14,
      transmission: 0.45,
      transparent: true,
      opacity: 0.92,
      iridescence: 0.9,
      side: THREE.DoubleSide,
    })
  );
  const limeWingMat = track(
    new THREE.MeshPhysicalMaterial({
      map: track(createButterflyWingTexture('#a3e635', '#2dd4bf', '#ffffff')),
      roughness: 0.14,
      transmission: 0.45,
      transparent: true,
      opacity: 0.92,
      iridescence: 0.9,
      side: THREE.DoubleSide,
    })
  );
  const chromeSpringMat = track(
    new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.18, metalness: 0.92 })
  );
  const goldAccentMat = track(
    new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.25, metalness: 0.88 })
  );

  // 1. Pastel Acrylic Vanity Organizer Tray (Rectangular, No Circle Base)
  const traySlab = new THREE.Mesh(
    track(new THREE.BoxGeometry(2.35, 0.12, 1.65)),
    trayAcrylicMat
  );
  traySlab.position.set(0, 0.06, 0);
  group.add(traySlab);

  const trayBorder = new THREE.Mesh(
    track(new THREE.BoxGeometry(2.41, 0.05, 1.71)),
    lilacRimMat
  );
  trayBorder.position.set(0, 0.11, 0);
  group.add(trayBorder);

  const floorY = 0.135;

  // Helper to build a 3D Y2K Spring-Loaded Butterfly Claw Clip
  function createButterflyClip(wingMat, scale = 1) {
    const clip = new THREE.Group();
    clip.scale.setScalar(scale);

    // Metallic spring-hinge spine & antennae
    const spine = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.032, 0.032, 0.56, 12)),
      chromeSpringMat
    );
    spine.position.y = 0.28;

    const antGeo = track(new THREE.CylinderGeometry(0.01, 0.008, 0.24, 8));
    const antL = new THREE.Mesh(antGeo, chromeSpringMat);
    antL.position.set(-0.07, 0.62, 0.03);
    antL.rotation.set(0.2, 0, 0.35);

    const antR = new THREE.Mesh(antGeo, chromeSpringMat);
    antR.position.set(0.07, 0.62, 0.03);
    antR.rotation.set(0.2, 0, -0.35);

    const tipGeo = track(new THREE.SphereGeometry(0.024, 10, 10));
    const tipL = new THREE.Mesh(tipGeo, goldAccentMat);
    tipL.position.set(-0.11, 0.72, 0.05);
    const tipR = new THREE.Mesh(tipGeo, goldAccentMat);
    tipR.position.set(0.11, 0.72, 0.05);

    // Left & Right Wing Pivots
    const foreGeo = track(new THREE.CircleGeometry(0.38, 22));
    const hindGeo = track(new THREE.CircleGeometry(0.26, 18));

    const leftPivot = new THREE.Group();
    leftPivot.position.y = 0.3;
    const lFore = new THREE.Mesh(foreGeo, wingMat);
    lFore.scale.set(1.22, 0.82, 1);
    lFore.position.set(-0.4, 0.16, 0);
    lFore.rotation.z = 0.28;
    const lHind = new THREE.Mesh(hindGeo, wingMat);
    lHind.scale.set(1.05, 0.9, 1);
    lHind.position.set(-0.3, -0.16, 0.01);
    lHind.rotation.z = -0.25;
    leftPivot.add(lFore, lHind);

    const rightPivot = new THREE.Group();
    rightPivot.position.y = 0.3;
    const rFore = new THREE.Mesh(foreGeo, wingMat);
    rFore.scale.set(1.22, 0.82, 1);
    rFore.position.set(0.4, 0.16, 0);
    rFore.rotation.z = -0.28;
    const rHind = new THREE.Mesh(hindGeo, wingMat);
    rHind.scale.set(1.05, 0.9, 1);
    rHind.position.set(0.3, -0.16, 0.01);
    rHind.rotation.z = 0.25;
    rightPivot.add(rFore, rHind);

    clip.add(spine, antL, antR, tipL, tipR, leftPivot, rightPivot);
    return { clip, leftPivot, rightPivot };
  }

  // 2. Hero Monarch-Coral Butterfly Clip Perched Center-Left
  const heroButterfly = createButterflyClip(monarchWingMat, 1.15);
  heroButterfly.clip.position.set(-0.22, floorY + 0.42, -0.05);
  heroButterfly.clip.rotation.set(-0.18, 0.24, 0.08);
  group.add(heroButterfly.clip);

  // 3. Electric Morpho-Blue Butterfly Clip Fluttering Upper Right
  const blueButterfly = createButterflyClip(morphoWingMat, 0.82);
  blueButterfly.clip.position.set(0.64, floorY + 0.78, -0.22);
  blueButterfly.clip.rotation.set(-0.22, -0.34, -0.18);
  group.add(blueButterfly.clip);

  // 4. Lime-Teal Mini Butterfly Clip Resting on Tray Foreground
  const miniButterfly = createButterflyClip(limeWingMat, 0.62);
  miniButterfly.clip.position.set(0.48, floorY + 0.14, 0.42);
  miniButterfly.clip.rotation.set(-0.75, -0.45, 0.12);
  group.add(miniButterfly.clip);

  // 5. Pastel Snap Hairpins & Star Barrette Accents (Foreground Left)
  const barGeo = track(new THREE.BoxGeometry(0.42, 0.025, 0.07));
  [
    { x: -0.68, z: 0.36, ry: 0.45, mat: goldAccentMat },
    { x: -0.58, z: 0.48, ry: 0.32, mat: lilacRimMat },
  ].forEach((p) => {
    const pin = new THREE.Mesh(barGeo, p.mat);
    pin.position.set(p.x, floorY + 0.015, p.z);
    pin.rotation.y = p.ry;
    group.add(pin);
  });

  return {
    group,
    background: 'radial-gradient(circle at 50% 40%, #4c1d4b 0%, #240d29 65%, #0e0412 100%)',
    description:
      'Channel fearless Y2K insect-chic nostalgia—where translucent resin butterfly claw clips, iridescent wing motifs, chrome spring hinges, and pastel hairpins turn playful childhood kitsch into statement style.',
    update(t = 0, bounce = 0, spring = 0) {
      const flap1 = Math.sin(t * 5.2) * 0.26 + bounce * 0.38;
      heroButterfly.leftPivot.rotation.y = 0.32 + flap1;
      heroButterfly.rightPivot.rotation.y = -0.32 - flap1;
      heroButterfly.clip.position.y = floorY + 0.42 + Math.sin(t * 2.1) * 0.04;

      const flap2 = Math.sin(t * 6.4 + 1.1) * 0.3 + bounce * 0.4;
      blueButterfly.leftPivot.rotation.y = 0.36 + flap2;
      blueButterfly.rightPivot.rotation.y = -0.36 - flap2;
      blueButterfly.clip.position.y = floorY + 0.78 + Math.cos(t * 2.3) * 0.045;

      const flap3 = Math.sin(t * 4.2 + 2.0) * 0.14;
      miniButterfly.leftPivot.rotation.y = 0.48 + flap3;
      miniButterfly.rightPivot.rotation.y = -0.48 - flap3;

      popRim.intensity = 3.0 + Math.sin(t * 2.5) * 0.3 + bounce * 1.1;
      group.scale.setScalar(1 + spring * 0.16);
    },
    dispose() {
      disposables.forEach((d) => d.dispose?.());
    },
  };
}
