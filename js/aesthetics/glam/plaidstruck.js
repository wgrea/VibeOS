// js/aesthetics/glam/plaidstruck.js
import * as THREE from 'three';

function createPunkTartanTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  // Deep crimson & charcoal woven wool base
  ctx.fillStyle = '#881337';
  ctx.fillRect(0, 0, 256, 256);

  // Obsidian plaid bands
  ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
  ctx.fillRect(0, 28, 256, 44);
  ctx.fillRect(28, 0, 44, 256);
  ctx.fillRect(0, 156, 256, 44);
  ctx.fillRect(156, 0, 44, 256);

  // Crisp ivory & silver-grey overcheck pinstripes
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 49, 256, 3);
  ctx.fillRect(49, 0, 3, 256);

  ctx.fillStyle = '#f43f5e';
  ctx.fillRect(0, 177, 256, 4);
  ctx.fillRect(177, 0, 4, 256);

  // Subtle twill weave grain
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
  ctx.lineWidth = 1;
  for (let i = -256; i < 256; i += 6) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + 256, 256);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  return tex;
}

export function createPlaidstruck() {
  const group = new THREE.Group();
  const disposables = [];
  const track = (x) => (disposables.push(x), x);

  // Lighting: Moody backstage spotlight + cool chrome rim + crimson bounce
  group.add(new THREE.AmbientLight(0x71717a, 0.9));
  group.add(new THREE.HemisphereLight(0xffe4e6, 0x18181b, 0.7));

  const runwaySpot = new THREE.DirectionalLight(0xffffff, 2.1);
  runwaySpot.position.set(3.2, 6.0, 3.8);
  group.add(runwaySpot);

  const crimsonRim = new THREE.PointLight(0xf43f5e, 3.0, 10, 1.3);
  crimsonRim.position.set(-1.3, 1.5, 0.95);
  group.add(crimsonRim);

  // Materials
  const tartanMat = track(
    new THREE.MeshStandardMaterial({
      map: track(createPunkTartanTexture()),
      roughness: 0.78,
      metalness: 0.04,
    })
  );
  const obsidianMat = track(
    new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.45, metalness: 0.15 })
  );
  const patentLeatherMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0x09090b,
      roughness: 0.1,
      metalness: 0.25,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
    })
  );
  const chromeMat = track(
    new THREE.MeshStandardMaterial({ color: 0xe4e4e7, roughness: 0.16, metalness: 0.95 })
  );
  const ivoryMat = track(
    new THREE.MeshStandardMaterial({ color: 0xfafaf9, roughness: 0.55 })
  );

  // 1. Tailored Runway Display Riser (Rectangular, No Circle Base)
  const riser = new THREE.Mesh(
    track(new THREE.BoxGeometry(2.35, 0.14, 1.65)),
    obsidianMat
  );
  riser.position.set(0, 0.07, 0);
  group.add(riser);

  const chromeEdge = new THREE.Mesh(
    track(new THREE.BoxGeometry(2.39, 0.03, 1.69)),
    chromeMat
  );
  chromeEdge.position.set(0, 0.145, 0);
  group.add(chromeEdge);

  const floorY = 0.16;

  // 2. Tailored Tartan Dressmaker Bust & Pleated Kilt Skirt (Center Left)
  const formGroup = new THREE.Group();
  formGroup.position.set(-0.34, floorY, -0.05);
  formGroup.rotation.y = 0.22;

  const standBase = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.46, 0.05, 0.46)),
    chromeMat
  );
  standBase.position.y = 0.025;

  const standPole = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.024, 0.028, 1.52, 12)),
    chromeMat
  );
  standPole.position.y = 0.78;

  // Flared pleated tartan kilt
  const kilt = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.24, 0.44, 0.56, 20)),
    tartanMat
  );
  kilt.position.y = 0.78;

  // Crisp ivory collar & structured tartan corset bodice
  const bodice = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.28, 0.22, 0.48, 18)),
    tartanMat
  );
  bodice.scale.set(1.12, 1, 0.78);
  bodice.position.y = 1.28;

  const collar = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.16, 0.22, 0.12, 16)),
    ivoryMat
  );
  collar.position.y = 1.54;

  // Chrome waist belt & draped punk hip chain
  const belt = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.245, 0.245, 0.06, 18)),
    patentLeatherMat
  );
  belt.scale.set(1.12, 1, 0.8);
  belt.position.y = 1.04;

  const hipChain = new THREE.Mesh(
    track(new THREE.TorusGeometry(0.28, 0.014, 8, 24, Math.PI * 1.1)),
    chromeMat
  );
  hipChain.position.set(0.08, 0.96, 0.18);
  hipChain.rotation.set(0.35, 0.2, 2.85);

  formGroup.add(standBase, standPole, kilt, bodice, collar, belt, hipChain);
  group.add(formGroup);

  // 3. Sculpted Chrome Giant Safety Pin Accent (Floating / Leaning Right)
  const pinGroup = new THREE.Group();
  pinGroup.position.set(0.68, floorY + 0.78, -0.15);
  pinGroup.rotation.set(0.12, -0.32, -0.38);

  const wireGeo = track(new THREE.CylinderGeometry(0.022, 0.022, 1.05, 10));
  const leftWire = new THREE.Mesh(wireGeo, chromeMat);
  leftWire.position.x = -0.11;

  const rightWire = new THREE.Mesh(wireGeo, chromeMat);
  rightWire.position.x = 0.11;

  const springCoil = new THREE.Mesh(
    track(new THREE.TorusGeometry(0.11, 0.024, 10, 20)),
    chromeMat
  );
  springCoil.position.y = -0.52;

  const claspHead = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.3, 0.18, 0.08)),
    chromeMat
  );
  claspHead.position.y = 0.54;

  pinGroup.add(leftWire, rightWire, springCoil, claspHead);
  group.add(pinGroup);

  // 4. Glossy Patent-Leather Platform Mary-Jane & Tartan Clutch (Foreground)
  const shoeGroup = new THREE.Group();
  shoeGroup.position.set(0.42, floorY, 0.36);
  shoeGroup.rotation.y = -0.45;

  const sole = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.24, 0.11, 0.56)),
    patentLeatherMat
  );
  sole.position.set(0, 0.055, 0.04);

  const blockHeel = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.22, 0.22, 0.18)),
    patentLeatherMat
  );
  blockHeel.position.set(0, 0.11, -0.18);

  const toeBox = new THREE.Mesh(
    track(new THREE.SphereGeometry(0.125, 14, 12)),
    patentLeatherMat
  );
  toeBox.scale.set(0.95, 0.75, 1.35);
  toeBox.position.set(0, 0.15, 0.16);

  const strap = new THREE.Mesh(
    track(new THREE.TorusGeometry(0.115, 0.016, 8, 16, Math.PI)),
    patentLeatherMat
  );
  strap.position.set(0, 0.18, 0.02);

  const buckle = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.05, 0.05, 0.02)),
    chromeMat
  );
  buckle.position.set(0.11, 0.21, 0.02);

  shoeGroup.add(sole, blockHeel, toeBox, strap, buckle);
  group.add(shoeGroup);

  // Tartan structured mini-bag with chrome chain handle
  const bagGroup = new THREE.Group();
  bagGroup.position.set(-0.78, floorY, 0.42);
  bagGroup.rotation.y = 0.48;

  const bagBody = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.42, 0.28, 0.16)),
    tartanMat
  );
  bagBody.position.y = 0.14;

  const bagHandle = new THREE.Mesh(
    track(new THREE.TorusGeometry(0.12, 0.015, 8, 18, Math.PI)),
    chromeMat
  );
  bagHandle.position.y = 0.28;

  bagGroup.add(bagBody, bagHandle);
  group.add(bagGroup);

  return {
    group,
    background: 'radial-gradient(circle at 50% 40%, #4a1525 0%, #1f0910 65%, #090406 100%)',
    description:
      'Collide collegiate tailoring with dark-punk edge—where crimson-and-obsidian tartan kilts, oversized chrome safety pins, heavy chain hardware, and patent platform Mary-Janes rule the runway.',
    update(t = 0, bounce = 0, spring = 0) {
      pinGroup.rotation.z = -0.38 + Math.sin(t * 2.0) * 0.06;
      pinGroup.position.y = floorY + 0.78 + Math.sin(t * 2.2) * 0.035 + bounce * 0.1;
      crimsonRim.intensity = 3.0 + Math.sin(t * 2.5) * 0.3 + bounce * 1.1;
      group.scale.setScalar(1 + spring * 0.16);
    },
    dispose() {
      disposables.forEach((d) => d.dispose?.());
    },
  };
}

