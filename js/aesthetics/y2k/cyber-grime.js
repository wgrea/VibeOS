// js/aesthetics/y2k/cyber-grime.js
import * as THREE from 'three';

function createDiamondPlateTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  // Oxidized gunmetal steel base
  ctx.fillStyle = '#272b30';
  ctx.fillRect(0, 0, 256, 256);

  let seed = 1999;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  // Grimy oil & scuff grain
  for (let i = 0; i < 2800; i++) {
    ctx.fillStyle =
      rand() > 0.5 ? 'rgba(203, 213, 225, 0.06)' : 'rgba(9, 10, 12, 0.25)';
    ctx.fillRect(rand() * 256, rand() * 256, 2, 2);
  }

  // Raised industrial diamond tread pattern
  ctx.fillStyle = 'rgba(148, 163, 184, 0.24)';
  const step = 32;
  for (let y = 0; y < 256; y += step) {
    for (let x = 0; x < 256; x += step) {
      const diag = ((x / step) + (y / step)) % 2 === 0 ? Math.PI / 4 : -Math.PI / 4;
      ctx.save();
      ctx.translate(x + 16, y + 16);
      ctx.rotate(diag);
      ctx.fillRect(-7, -2.5, 14, 5);
      ctx.restore();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  return tex;
}

function createGrimeScreenTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 192;
  const ctx = canvas.getContext('2d');

  // Phosphor dark CRT background
  ctx.fillStyle = '#04120b';
  ctx.fillRect(0, 0, 256, 192);

  // Scanlines
  ctx.fillStyle = 'rgba(16, 185, 129, 0.08)';
  for (let y = 0; y < 192; y += 4) {
    ctx.fillRect(0, y, 256, 2);
  }

  // Acid-lime terminal readout & corrupted glitch bars
  ctx.fillStyle = '#4ade80';
  ctx.font = 'bold 13px monospace';
  ctx.fillText('SYS://Y2K_OVERFLOW.EXE', 14, 28);
  ctx.fillText('> MEM_DUMP: 0x00FF9A', 14, 52);
  ctx.fillText('> LINK: UNENCRYPTED', 14, 74);

  // Glitch artifact blocks
  ctx.fillStyle = '#a3e635';
  ctx.fillRect(14, 96, 130, 8);
  ctx.fillStyle = '#2dd4bf';
  ctx.fillRect(92, 114, 142, 6);
  ctx.fillStyle = '#4ade80';
  ctx.fillRect(24, 132, 95, 10);

  ctx.fillStyle = 'rgba(74, 222, 128, 0.7)';
  ctx.font = '11px monospace';
  ctx.fillText('[SIGNAL_CORRUPTED_99]', 14, 168);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createCyberGrime() {
  const group = new THREE.Group();
  const disposables = [];
  const track = (x) => (disposables.push(x), x);

  // Lighting: Cold fluorescent warehouse light + acid-green CRT phosphor glow
  group.add(new THREE.AmbientLight(0x52606d, 0.9));
  group.add(new THREE.HemisphereLight(0xcbd5e1, 0x090d10, 0.7));

  const coldFluorescent = new THREE.DirectionalLight(0xe2e8f0, 1.85);
  coldFluorescent.position.set(3.2, 5.8, 3.6);
  group.add(coldFluorescent);

  const crtGlow = new THREE.PointLight(0x4ade80, 3.2, 10, 1.3);
  crtGlow.position.set(-0.25, 1.25, 0.85);
  group.add(crtGlow);

  // Materials
  const deckMat = track(
    new THREE.MeshStandardMaterial({
      map: track(createDiamondPlateTexture()),
      roughness: 0.42,
      metalness: 0.78,
    })
  );
  const scuffedSilverMat = track(
    new THREE.MeshStandardMaterial({ color: 0x9ca3af, roughness: 0.36, metalness: 0.82 })
  );
  const darkPlasticMat = track(
    new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.65, metalness: 0.12 })
  );
  const chromeMat = track(
    new THREE.MeshStandardMaterial({ color: 0xe5e7eb, roughness: 0.16, metalness: 0.95 })
  );
  const screenMat = track(
    new THREE.MeshStandardMaterial({
      map: track(createGrimeScreenTexture()),
      emissive: 0x22c55e,
      emissiveMap: track(createGrimeScreenTexture()),
      emissiveIntensity: 0.9,
      roughness: 0.15,
    })
  );
  const acidCableMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0x2dd4bf,
      roughness: 0.2,
      transmission: 0.55,
      transparent: true,
      opacity: 0.88,
      ior: 1.48,
    })
  );
  const slimeLedMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xbef264,
      emissive: 0x84cc16,
      emissiveIntensity: 1.8,
      roughness: 0.25,
    })
  );

  // 1. Industrial Diamond-Plate Steel Deck (Rectangular, No Circle Base)
  const deck = new THREE.Mesh(
    track(new THREE.BoxGeometry(2.4, 0.14, 1.75)),
    deckMat
  );
  deck.position.set(0, 0.07, 0);
  group.add(deck);

  const floorY = 0.14;

  // 2. Scuffed Metallic Y2K CRT Monitor & Swivel Base (Center Left)
  const crtGroup = new THREE.Group();
  crtGroup.position.set(-0.32, floorY, -0.14);
  crtGroup.rotation.y = 0.22;

  const swivelBase = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.68, 0.08, 0.58)),
    darkPlasticMat
  );
  swivelBase.position.y = 0.04;

  const frontBezel = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.96, 0.84, 0.34)),
    scuffedSilverMat
  );
  frontBezel.position.set(0, 0.5, 0.14);

  const rearHousing = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.72, 0.64, 0.48)),
    darkPlasticMat
  );
  rearHousing.position.set(0, 0.48, -0.24);

  const glassScreen = new THREE.Mesh(
    track(new THREE.PlaneGeometry(0.76, 0.62)),
    screenMat
  );
  glassScreen.position.set(0, 0.52, 0.315);

  const powerLed = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.05, 0.025, 0.02)),
    slimeLedMat
  );
  powerLed.position.set(0.34, 0.16, 0.312);

  crtGroup.add(swivelBase, frontBezel, rearHousing, glassScreen, powerLed);
  group.add(crtGroup);

  // 3. Tangled Translucent-Teal & Black Coaxial Patch Cables
  const cable1Curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.78, floorY + 0.16, 0.12),
    new THREE.Vector3(-0.98, floorY + 0.04, 0.44),
    new THREE.Vector3(-0.38, floorY + 0.03, 0.64),
    new THREE.Vector3(0.28, floorY + 0.05, 0.52),
  ]);
  const cable1 = new THREE.Mesh(
    track(new THREE.TubeGeometry(cable1Curve, 28, 0.024, 8, false)),
    acidCableMat
  );

  const cable2Curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.12, floorY + 0.24, -0.25),
    new THREE.Vector3(0.45, floorY + 0.04, 0.15),
    new THREE.Vector3(0.15, floorY + 0.03, 0.58),
    new THREE.Vector3(0.76, floorY + 0.06, 0.48),
  ]);
  const cable2 = new THREE.Mesh(
    track(new THREE.TubeGeometry(cable2Curve, 28, 0.02, 8, false)),
    darkPlasticMat
  );

  group.add(cable1, cable2);

  // 4. Chunky Silver Y2K Mini-Tower / External Zip Drive & Chain (Right)
  const driveGroup = new THREE.Group();
  driveGroup.position.set(0.68, floorY, -0.12);
  driveGroup.rotation.y = -0.28;

  const towerChassis = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.46, 0.86, 0.68)),
    scuffedSilverMat
  );
  towerChassis.position.y = 0.43;

  const driveSlot = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.32, 0.05, 0.04)),
    darkPlasticMat
  );
  driveSlot.position.set(0, 0.68, 0.34);

  const ventGrille = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.32, 0.24, 0.03)),
    darkPlasticMat
  );
  ventGrille.position.set(0, 0.26, 0.34);

  // Draped industrial chrome chain across the drive corner
  const chainArc = new THREE.Mesh(
    track(new THREE.TorusGeometry(0.24, 0.018, 8, 22, Math.PI * 1.15)),
    chromeMat
  );
  chainArc.position.set(-0.18, 0.64, 0.26);
  chainArc.rotation.set(0.25, 0.45, 2.75);

  driveGroup.add(towerChassis, driveSlot, ventGrille, chainArc);
  group.add(driveGroup);

  // 5. Metallic Y2K Flip-Phone / Pager on Deck (Foreground Right)
  const phoneGroup = new THREE.Group();
  phoneGroup.position.set(0.46, floorY + 0.025, 0.44);
  phoneGroup.rotation.y = -0.52;

  const phoneBase = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.18, 0.04, 0.34)),
    scuffedSilverMat
  );
  const phoneFlip = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.18, 0.03, 0.32)),
    chromeMat
  );
  phoneFlip.position.set(0, 0.14, -0.22);
  phoneFlip.rotation.x = -1.05;

  const miniLcd = new THREE.Mesh(
    track(new THREE.PlaneGeometry(0.12, 0.16)),
    slimeLedMat
  );
  miniLcd.position.set(0, 0.13, -0.205);
  miniLcd.rotation.x = -1.05;

  const antenna = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.01, 0.014, 0.14, 8)),
    darkPlasticMat
  );
  antenna.position.set(0.06, 0.26, -0.32);
  antenna.rotation.x = -0.35;

  phoneGroup.add(phoneBase, phoneFlip, miniLcd, antenna);
  group.add(phoneGroup);

  return {
    group,
    background: 'radial-gradient(circle at 50% 40%, #1f2933 0%, #0f1419 65%, #050709 100%)',
    description:
      'Plug into raw Y2K industrial tech—where diamond-plate steel, green-phosphor CRT glitches, translucent patch cables, heavy chrome chains, and flip-phone hardware embrace messy cyber grit.',
    update(t = 0, bounce = 0, spring = 0) {
      const flicker = 0.92 + Math.sin(t * 14.0) * 0.05 + Math.sin(t * 31.0) * 0.03;
      crtGlow.intensity = 3.2 * flicker + bounce * 1.2;
      screenMat.emissiveIntensity = 0.9 * flicker + bounce * 0.35;
      group.scale.setScalar(1 + spring * 0.16);
    },
    dispose() {
      disposables.forEach((d) => d.dispose?.());
    },
  };
}
