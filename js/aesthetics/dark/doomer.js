import * as THREE from 'three';

function createWetPavementTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  let seed = 2018;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  // Asphalt grain & damp reflection blotches
  for (let i = 0; i < 3200; i++) {
    const x = rand() * canvas.width;
    const y = rand() * canvas.height;
    ctx.fillStyle = rand() > 0.5 ? 'rgba(148, 163, 184, 0.08)' : 'rgba(2, 6, 23, 0.25)';
    ctx.fillRect(x, y, 2, 2);
  }

  // Subtle sodium/amber puddle sheen patches
  for (let i = 0; i < 10; i++) {
    const px = rand() * canvas.width;
    const py = rand() * canvas.height;
    const pr = 18 + rand() * 34;
    const grad = ctx.createRadialGradient(px, py, 2, px, py, pr);
    grad.addColorStop(0, 'rgba(251, 146, 60, 0.14)');
    grad.addColorStop(1, 'rgba(15, 23, 42, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(px, py, pr, 0, Math.PI * 2);
    ctx.fill();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(4, 4);
  return texture;
}

function createDoomerBlockTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#1e293b';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  let seed = 1998;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  const cols = 4;
  const rows = 10;
  const padX = 12;
  const padY = 14;
  const cellW = (canvas.width - padX * 2) / cols;
  const cellH = (canvas.height - padY * 2) / rows;

  // Concrete slab lines
  ctx.strokeStyle = 'rgba(2, 6, 23, 0.65)';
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

  // Mostly dark windows with occasional solitary dim sodium/CRT lights
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const wx = padX + c * cellW + 8;
      const wy = padY + r * cellH + 8;
      const ww = cellW - 16;
      const wh = cellH - 16;

      const roll = rand();
      if (roll > 0.91) {
        ctx.fillStyle = '#fdba74';
      } else if (roll > 0.85) {
        ctx.fillStyle = '#38bdf8';
      } else {
        ctx.fillStyle = '#090d16';
      }

      ctx.fillRect(wx, wy, ww, wh);
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(wx, wy, ww, wh);
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

export function createDoomer() {
  const group = new THREE.Group();

  const floorY = -0.85;

  // 1. Rain-Slicked Asphalt Ground
  const roadMat = new THREE.MeshStandardMaterial({
    map: createWetPavementTexture(),
    roughness: 0.22,
    metalness: 0.35,
  });
  const road = new THREE.Mesh(new THREE.PlaneGeometry(3.8, 3.0), roadMat);
  road.rotation.x = -Math.PI / 2;
  road.position.set(0, floorY, 0.1);
  group.add(road);

  // 2. Distant Concrete Apartment Blocks in the Night Mist
  const blockTex = createDoomerBlockTexture();
  const blockMat = new THREE.MeshStandardMaterial({
    map: blockTex,
    roughness: 0.88,
    metalness: 0.1,
  });
  const darkConcreteMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.9,
    metalness: 0.1,
  });

  const blockBack = new THREE.Mesh(
    new THREE.BoxGeometry(1.15, 1.55, 0.45),
    [darkConcreteMat, darkConcreteMat, darkConcreteMat, darkConcreteMat, blockMat, darkConcreteMat]
  );
  blockBack.position.set(-0.56, floorY + 0.775, -0.78);
  group.add(blockBack);

  const blockSide = new THREE.Mesh(
    new THREE.BoxGeometry(0.75, 1.25, 0.45),
    [darkConcreteMat, darkConcreteMat, darkConcreteMat, darkConcreteMat, blockMat, darkConcreteMat]
  );
  blockSide.position.set(0.54, floorY + 0.625, -0.92);
  group.add(blockSide);

  // 3. Sodium Vapor Streetlamp & Warm Amber Glow Halo
  const lampGroup = new THREE.Group();
  lampGroup.position.set(0.18, floorY, -0.22);

  const lampMat = new THREE.MeshStandardMaterial({
    color: 0x475569,
    emissive: 0x1e293b,
    emissiveIntensity: 0.25,
    roughness: 0.65,
    metalness: 0.45,
  });

  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.042, 1.58, 12), lampMat);
  pole.position.y = 0.79;
  lampGroup.add(pole);

  const arm = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.032, 0.032), lampMat);
  arm.position.set(-0.14, 1.56, 0);
  arm.rotation.z = 0.12;
  lampGroup.add(arm);

  const head = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.12, 16), lampMat);
  head.position.set(-0.29, 1.51, 0);
  head.rotation.z = 0.15;
  lampGroup.add(head);

  const bulbMat = new THREE.MeshBasicMaterial({ color: 0xfdba74 });
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.065, 14, 14), bulbMat);
  bulb.position.set(-0.29, 1.44, 0);
  lampGroup.add(bulb);

  const glowMat = new THREE.MeshBasicMaterial({
    color: 0xfb923c,
    transparent: true,
    opacity: 0.14,
    depthWrite: false,
  });
  const glowHalo = new THREE.Mesh(new THREE.ConeGeometry(0.68, 1.45, 24, 1, true), glowMat);
  glowHalo.position.set(-0.29, 0.72, 0);
  lampGroup.add(glowHalo);

  group.add(lampGroup);

  // 4. Doomer Meme Figure (Slumped Hoodie, Knit Beanie, Stubble/Tired Face, Hands in Pockets)
  const walker = new THREE.Group();
  walker.position.set(-0.14, floorY, 0.12);
  walker.rotation.y = 0.32;

  const jacketMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    roughness: 0.85,
    metalness: 0.08,
  });
  const beanieMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    roughness: 0.92,
    metalness: 0.04,
  });
  const skinMat = new THREE.MeshStandardMaterial({
    color: 0xe2c7b7,
    roughness: 0.75,
    metalness: 0.02,
  });
  const pantsMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.88,
    metalness: 0.05,
  });
  const lineMat = new THREE.MeshBasicMaterial({ color: 0x09090b });

  // Slightly hunched torso & jacket collar
  const torsoGroup = new THREE.Group();
  torsoGroup.position.set(0, 0.34, 0.02);
  torsoGroup.rotation.x = 0.14;

  const coat = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.155, 0.44, 16), jacketMat);
  coat.position.y = 0.06;
  torsoGroup.add(coat);

  // Hood bunched behind neck
  const hoodRoll = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.036, 10, 20), jacketMat);
  hoodRoll.rotation.x = Math.PI * 0.45;
  hoodRoll.position.set(0, 0.27, -0.02);
  torsoGroup.add(hoodRoll);

  // Angled arms tucked toward front coat pockets
  const armGeo = new THREE.CylinderGeometry(0.036, 0.032, 0.28, 10);
  const armL = new THREE.Mesh(armGeo, jacketMat);
  armL.position.set(-0.125, 0.04, 0.07);
  armL.rotation.set(0.55, 0, -0.18);

  const armR = new THREE.Mesh(armGeo, jacketMat);
  armR.position.set(0.125, 0.04, 0.07);
  armR.rotation.set(0.55, 0, 0.18);

  torsoGroup.add(armL, armR);
  walker.add(torsoGroup);

  // Classic Doomer head with knit beanie & tired expression
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.67, 0.06);
  headGroup.rotation.x = 0.18;

  const headSphere = new THREE.Mesh(new THREE.SphereGeometry(0.112, 20, 20), skinMat);
  headSphere.scale.set(0.92, 1.08, 0.98);
  headGroup.add(headSphere);

  // Knit beanie cap + folded cuff
  const beanieDome = new THREE.Mesh(
    new THREE.SphereGeometry(0.118, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.56),
    beanieMat
  );
  beanieDome.position.set(0, 0.015, -0.01);
  beanieDome.rotation.x = -0.22;
  headGroup.add(beanieDome);

  const beanieCuff = new THREE.Mesh(new THREE.TorusGeometry(0.108, 0.026, 10, 24), beanieMat);
  beanieCuff.rotation.x = Math.PI * 0.46;
  beanieCuff.position.set(0, 0.028, 0.004);
  headGroup.add(beanieCuff);

  // Tired/hollow eyes, subtle nose & blank/weary mouth
  const eyeGeo = new THREE.SphereGeometry(0.016, 10, 10);
  const eyeL = new THREE.Mesh(eyeGeo, lineMat);
  eyeL.position.set(-0.036, 0.005, 0.098);
  const eyeR = new THREE.Mesh(eyeGeo, lineMat);
  eyeR.position.set(0.036, 0.005, 0.098);

  const browGeo = new THREE.BoxGeometry(0.036, 0.007, 0.01);
  const browL = new THREE.Mesh(browGeo, lineMat);
  browL.position.set(-0.036, 0.026, 0.102);
  browL.rotation.z = -0.14;
  const browR = new THREE.Mesh(browGeo, lineMat);
  browR.position.set(0.036, 0.026, 0.102);
  browR.rotation.z = 0.14;

  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.014, 0.042, 8), skinMat);
  nose.rotation.x = Math.PI * 0.42;
  nose.position.set(0, -0.012, 0.114);

  const mouth = new THREE.Mesh(new THREE.BoxGeometry(0.042, 0.006, 0.008), lineMat);
  mouth.position.set(0, -0.048, 0.098);

  headGroup.add(eyeL, eyeR, browL, browR, nose, mouth);
  walker.add(headGroup);

  // Legs & dark sneakers
  const legGeo = new THREE.CylinderGeometry(0.042, 0.036, 0.2, 10);
  const legL = new THREE.Mesh(legGeo, pantsMat);
  legL.position.set(-0.06, 0.1, 0);
  const legR = new THREE.Mesh(legGeo, pantsMat);
  legR.position.set(0.06, 0.1, 0.02);

  const shoeGeo = new THREE.BoxGeometry(0.078, 0.042, 0.14);
  const shoeL = new THREE.Mesh(shoeGeo, pantsMat);
  shoeL.position.set(-0.06, 0.021, 0.025);
  const shoeR = new THREE.Mesh(shoeGeo, pantsMat);
  shoeR.position.set(0.06, 0.021, 0.045);

  walker.add(legL, legR, shoeL, shoeR);
  group.add(walker);

  // 5. Falling Rain Streaks
  const rainMat = new THREE.MeshBasicMaterial({
    color: 0x94a3b8,
    transparent: true,
    opacity: 0.52,
  });

  const drops = [];
  const dropGeo = new THREE.CylinderGeometry(0.006, 0.006, 0.2, 6);
  for (let i = 0; i < 24; i++) {
    const drop = new THREE.Mesh(dropGeo, rainMat);
    drop.rotation.z = -0.08;
    const x = ((i % 8) - 3.5) * 0.28;
    const y = ((i % 4) - 1.5) * 0.45;
    const z = (Math.floor(i / 8) - 1) * 0.45;
    drop.position.set(x, y, z);
    group.add(drop);
    drops.push({ mesh: drop, x, z, offset: i * 0.37 });
  }

  // Sodium lamp point light + cool midnight fill
  const sodiumLight = new THREE.PointLight(0xfb923c, 1.7, 4.5);
  sodiumLight.position.set(-0.11, 0.55, -0.15);
  const nightLight = new THREE.DirectionalLight(0x64748b, 0.75);
  nightLight.position.set(-2, 3, 2);
  group.add(sodiumLight, nightLight);

  return {
    group,
    description:
      'Doomer core aesthetic—rain-slicked asphalt, sodium streetlights, concrete apartment blocks, and a knit-beanie, hooded doomer figure walking quietly in the night.',
    background: 'radial-gradient(circle at 50% 35%, #334155 0%, #0f172a 60%, #030712 100%)',
    update(t, bounce = 0, spring = 0) {
      // Continuous falling rain
      drops.forEach((d) => {
        d.mesh.position.y = 0.95 - (((t * 1.65 + d.offset) % 1.9));
      });

      // Gentle sodium lamp flicker & glow breathing
      const flicker = Math.sin(t * 2.1) * 0.08 + Math.sin(t * 9.3) * 0.025;
      sodiumLight.intensity = 1.65 + flicker + bounce * 0.5;
      glowMat.opacity = 0.13 + flicker * 0.25;

      // Subtle slow walk & slumped head bob
      walker.position.z = 0.12 + Math.sin(t * 0.55) * 0.08;
      headGroup.rotation.x = 0.18 + Math.sin(t * 1.2) * 0.04;
      legL.rotation.x = Math.sin(t * 2.4) * 0.18;
      legR.rotation.x = -Math.sin(t * 2.4) * 0.18;

      group.scale.setScalar(1 + spring * 0.14);
    },
  };
}