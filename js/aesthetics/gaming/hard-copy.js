// js/aesthetics/gaming/hard-copy.js
import * as THREE from 'three';

function createDiscTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  // Iridescent silver-rainbow optical disc sheen
  const grad = ctx.createConicGradient(0, 128, 128);
  grad.addColorStop(0.0, '#e2e8f0');
  grad.addColorStop(0.18, '#38bdf8');
  grad.addColorStop(0.35, '#f472b6');
  grad.addColorStop(0.52, '#facc15');
  grad.addColorStop(0.7, '#4ade80');
  grad.addColorStop(0.86, '#a78bfa');
  grad.addColorStop(1.0, '#e2e8f0');

  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(128, 128, 124, 0, Math.PI * 2);
  ctx.fill();

  // Concentric data track rings
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
  ctx.lineWidth = 1.5;
  for (let r = 46; r < 118; r += 10) {
    ctx.beginPath();
    ctx.arc(128, 128, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Clear polycarbonate hub & center spindle cutout
  ctx.fillStyle = '#94a3b8';
  ctx.beginPath();
  ctx.arc(128, 128, 36, 0, Math.PI * 2);
  ctx.fill();

  ctx.globalCompositeOperation = 'destination-out';
  ctx.beginPath();
  ctx.arc(128, 128, 18, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createCartridgeLabelTexture(title, accentHex, bgHex) {
  const canvas = document.createElement('canvas');
  canvas.width = 160;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, 160, 128);

  // Diagonal retro graphic stripe
  ctx.fillStyle = accentHex;
  ctx.beginPath();
  ctx.moveTo(0, 78);
  ctx.lineTo(160, 26);
  ctx.lineTo(160, 62);
  ctx.lineTo(0, 114);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 16px monospace';
  ctx.fillText(title, 12, 32);

  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.font = 'bold 10px sans-serif';
  ctx.fillText('PHYSICAL EDITION // NTSC', 12, 116);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createHardCopy() {
  const group = new THREE.Group();
  const disposables = [];
  const track = (x) => (disposables.push(x), x);

  // Lighting: Crisp studio shelf lighting + cool holographic rim
  group.add(new THREE.AmbientLight(0x64748b, 0.95));
  group.add(new THREE.HemisphereLight(0xf8fafc, 0x1e293b, 0.75));

  const keyLight = new THREE.DirectionalLight(0xffffff, 2.0);
  keyLight.position.set(3.5, 5.5, 4.0);
  group.add(keyLight);

  const holoRim = new THREE.PointLight(0x38bdf8, 3.0, 10, 1.3);
  holoRim.position.set(-1.2, 1.6, 1.1);
  group.add(holoRim);

  // Materials
  const casePlasticMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xe2e8f0,
      roughness: 0.14,
      metalness: 0.05,
      transmission: 0.72,
      transparent: true,
      opacity: 0.85,
      ior: 1.52,
    })
  );
  const darkTrayMat = track(
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.55, metalness: 0.1 })
  );
  const atomicPurpleMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0x7e22ce,
      roughness: 0.22,
      transmission: 0.58,
      transparent: true,
      opacity: 0.9,
      ior: 1.49,
    })
  );
  const tealCartMat = track(
    new THREE.MeshStandardMaterial({ color: 0x0f766e, roughness: 0.42, metalness: 0.08 })
  );
  const goldPinMat = track(
    new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.25, metalness: 0.92 })
  );
  const paperManualMat = track(
    new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.75 })
  );
  const discMat = track(
    new THREE.MeshStandardMaterial({
      map: track(createDiscTexture()),
      roughness: 0.15,
      metalness: 0.85,
      transparent: true,
      side: THREE.DoubleSide,
    })
  );

  // 1. Angled Acrylic Collector Display Stand (No Circle Base)
  const standBase = new THREE.Mesh(
    track(new THREE.BoxGeometry(2.35, 0.08, 1.35)),
    darkTrayMat
  );
  standBase.position.set(0, 0.04, 0.05);
  group.add(standBase);

  const standLip = new THREE.Mesh(
    track(new THREE.BoxGeometry(2.35, 0.12, 0.06)),
    casePlasticMat
  );
  standLip.position.set(0, 0.1, 0.69);
  group.add(standLip);

  // 2. Open Jewel Case with Glossy Cover & Instruction Booklet (Left)
  const jewelGroup = new THREE.Group();
  jewelGroup.position.set(-0.56, 0.68, -0.08);
  jewelGroup.rotation.set(-0.18, 0.24, 0);

  const backTray = new THREE.Mesh(
    track(new THREE.BoxGeometry(1.06, 0.96, 0.08)),
    darkTrayMat
  );
  const frontCover = new THREE.Mesh(
    track(new THREE.BoxGeometry(1.04, 0.94, 0.04)),
    casePlasticMat
  );
  frontCover.position.z = 0.06;

  const bookletArt = track(
    new THREE.MeshStandardMaterial({
      map: track(createCartridgeLabelTexture('CHRONO // 99', '#f43f5e', '#1e1b4b')),
      roughness: 0.45,
    })
  );
  const booklet = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.96, 0.88, 0.03)),
    bookletArt
  );
  booklet.position.z = 0.025;

  jewelGroup.add(backTray, booklet, frontCover);
  group.add(jewelGroup);

  // 3. Floating Holographic Optical Disc Ejected Beside Case (Center-Right)
  const discGroup = new THREE.Group();
  discGroup.position.set(0.32, 0.92, 0.18);
  discGroup.rotation.set(-0.22, -0.18, 0.1);

  const discMesh = new THREE.Mesh(
    track(new THREE.RingGeometry(0.11, 0.56, 36)),
    discMat
  );
  discGroup.add(discMesh);
  group.add(discGroup);

  // 4. Translucent Atomic-Purple Handheld Cartridge (Foreground Left)
  const handheldCart = new THREE.Group();
  handheldCart.position.set(-0.62, 0.34, 0.44);
  handheldCart.rotation.set(-0.32, 0.15, 0.04);

  const cartShell = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.56, 0.64, 0.09)),
    atomicPurpleMat
  );
  const cartSticker = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.46, 0.38, 0.01)),
    track(
      new THREE.MeshStandardMaterial({
        map: track(createCartridgeLabelTexture('POCKET', '#38bdf8', '#311042')),
        roughness: 0.4,
      })
    )
  );
  cartSticker.position.set(0, -0.04, 0.048);

  const goldContacts = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.42, 0.06, 0.04)),
    goldPinMat
  );
  goldContacts.position.set(0, -0.29, 0);

  handheldCart.add(cartShell, cartSticker, goldContacts);
  group.add(handheldCart);

  // 5. Classic Console Cartridge & Thick Printed Manual (Foreground Right)
  const consoleCart = new THREE.Group();
  consoleCart.position.set(0.66, 0.44, 0.34);
  consoleCart.rotation.set(-0.26, -0.28, -0.05);

  const bigShell = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.84, 0.62, 0.13)),
    tealCartMat
  );
  const bigLabel = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.68, 0.42, 0.01)),
    track(
      new THREE.MeshStandardMaterial({
        map: track(createCartridgeLabelTexture('ARCADE 64', '#facc15', '#134e4a')),
        roughness: 0.45,
      })
    )
  );
  bigLabel.position.set(0, 0.02, 0.068);

  const manualPages = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.76, 0.08, 0.52)),
    paperManualMat
  );
  manualPages.position.set(0.06, -0.32, 0.12);
  manualPages.rotation.x = 0.26;

  consoleCart.add(bigShell, bigLabel, manualPages);
  group.add(consoleCart);

  return {
    group,
    background: 'radial-gradient(circle at 50% 40%, #1e293b 0%, #0f172a 65%, #060913 100%)',
    description:
      'Celebrate the permanence of physical media—where translucent cartridges, holographic optical discs, crisp jewel cases, and printed manuals mean you truly own the worlds you play.',
    update(t = 0, bounce = 0, spring = 0) {
      discMesh.rotation.z = t * 0.85 + bounce * 1.4;
      discGroup.position.y = 0.92 + Math.sin(t * 2.1) * 0.045 + bounce * 0.12;
      holoRim.intensity = 3.0 + Math.sin(t * 2.6) * 0.35 + bounce * 1.1;
      group.scale.setScalar(1 + spring * 0.16);
    },
    dispose() {
      disposables.forEach((d) => d.dispose?.());
    },
  };
}
