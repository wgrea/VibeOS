import * as THREE from 'three';

function createCrackedTileTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  // Faded, water-stained 90s beige & dusty mauve terrazzo tiles
  const step = 64;
  for (let y = 0; y < 256; y += step) {
    for (let x = 0; x < 256; x += step) {
      const alt = ((x / step) + (y / step)) % 2 === 0;
      ctx.fillStyle = alt ? '#8f8479' : '#7a6f67';
      ctx.fillRect(x, y, step, step);
    }
  }

  let seed = 1997;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  // Grime, dust & water-damage blotches
  for (let i = 0; i < 2600; i++) {
    ctx.fillStyle =
      rand() > 0.45 ? 'rgba(30, 27, 24, 0.16)' : 'rgba(214, 211, 209, 0.1)';
    ctx.fillRect(rand() * 256, rand() * 256, 3, 3);
  }

  // Grout seams & jagged floor cracks
  ctx.strokeStyle = '#3f3a36';
  ctx.lineWidth = 2;
  for (let i = 0; i <= 256; i += step) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 256);
    ctx.moveTo(0, i);
    ctx.lineTo(256, i);
    ctx.stroke();
  }

  ctx.strokeStyle = 'rgba(24, 22, 20, 0.75)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(22, 18);
  ctx.lineTo(74, 62);
  ctx.lineTo(118, 54);
  ctx.lineTo(188, 134);
  ctx.lineTo(226, 210);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(14, 18);
  return tex;
}

function createShutterGateTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#334155';
  ctx.fillRect(0, 0, 128, 128);

  // Corrugated metal security slats & rust streaks
  for (let y = 0; y < 128; y += 8) {
    ctx.fillStyle = y % 16 === 0 ? '#475569' : '#1e293b';
    ctx.fillRect(0, y, 128, 4);
  }

  ctx.fillStyle = 'rgba(120, 53, 15, 0.25)';
  ctx.fillRect(18, 0, 12, 95);
  ctx.fillRect(88, 20, 16, 108);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 2);
  return tex;
}

function createSignTexture(text, colorHex, bgHex = '#18181b') {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, 256, 64);

  ctx.strokeStyle = colorHex;
  ctx.lineWidth = 4;
  ctx.strokeRect(4, 4, 248, 56);

  ctx.fillStyle = colorHex;
  ctx.font = 'bold 26px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 128, 33);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createDeadMall() {
  const group = new THREE.Group();

  // Lighting: Overcast rainy skylight gloom + flickering neon & failing fluorescent tubes
  group.add(new THREE.AmbientLight(0x475569, 0.78));
  group.add(new THREE.HemisphereLight(0x94a3b8, 0x1c1917, 0.7));

  const skylightBeam = new THREE.DirectionalLight(0xcbd5e1, 1.25);
  skylightBeam.position.set(4, 18, 6);
  group.add(skylightBeam);

  const flickerNeonLight = new THREE.PointLight(0xf472b6, 4.5, 16, 1.4);
  flickerNeonLight.position.set(-6.5, 5.2, -4);
  group.add(flickerNeonLight);

  const exitGlow = new THREE.PointLight(0xef4444, 2.8, 12, 1.5);
  exitGlow.position.set(0, 3.8, -17.5);
  group.add(exitGlow);

  // Shared Materials
  const floorMat = new THREE.MeshStandardMaterial({
    map: createCrackedTileTexture(),
    roughness: 0.78,
    metalness: 0.06,
  });
  const agedMarbleMat = new THREE.MeshStandardMaterial({
    color: 0x9ca3af,
    roughness: 0.82,
    metalness: 0.05,
  });
  const wallPlasterMat = new THREE.MeshStandardMaterial({
    color: 0x6b645e,
    roughness: 0.92,
  });
  const darkMetalMat = new THREE.MeshStandardMaterial({
    color: 0x27272a,
    roughness: 0.55,
    metalness: 0.78,
  });
  const shutterMat = new THREE.MeshStandardMaterial({
    map: createShutterGateTexture(),
    roughness: 0.65,
    metalness: 0.6,
  });
  const glassRailMat = new THREE.MeshPhysicalMaterial({
    color: 0x64748b,
    roughness: 0.45,
    transmission: 0.55,
    transparent: true,
    opacity: 0.75,
  });
  const cautionTapeMat = new THREE.MeshStandardMaterial({
    color: 0xeab308,
    roughness: 0.45,
    side: THREE.DoubleSide,
  });
  const deadFoliageMat = new THREE.MeshStandardMaterial({
    color: 0x4d593e,
    roughness: 0.88,
    side: THREE.DoubleSide,
  });
  const neonPinkMat = new THREE.MeshStandardMaterial({
    color: 0xf9a8d4,
    emissive: 0xec4899,
    emissiveIntensity: 1.6,
  });
  const deadNeonMat = new THREE.MeshStandardMaterial({
    color: 0x475569,
    roughness: 0.3,
  });
  const exitSignMat = new THREE.MeshStandardMaterial({
    map: createSignTexture('EXIT', '#ef4444', '#1f0909'),
    emissive: 0xdc2626,
    emissiveIntensity: 0.95,
  });

  // 1. Atrium Shell: Cracked Tile Floor, Mezzanine Balcony & Open Steel Ceiling Trusses
  const atriumW = 22;
  const atriumL = 36;
  const atriumH = 11;

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(atriumW, atriumL), floorMat);
  floor.rotation.x = -Math.PI / 2;
  group.add(floor);

  const backWall = new THREE.Mesh(
    new THREE.BoxGeometry(atriumW, atriumH, 0.5),
    wallPlasterMat
  );
  backWall.position.set(0, atriumH / 2, -atriumL / 2);
  group.add(backWall);

  const frontWall = new THREE.Mesh(
    new THREE.BoxGeometry(atriumW, atriumH, 0.5),
    wallPlasterMat
  );
  frontWall.position.set(0, atriumH / 2, atriumL / 2);
  group.add(frontWall);

  [-1, 1].forEach((side) => {
    const xOuter = side * (atriumW / 2);
    const sideWall = new THREE.Mesh(
      new THREE.BoxGeometry(0.5, atriumH, atriumL),
      wallPlasterMat
    );
    sideWall.position.set(xOuter, atriumH / 2, 0);
    group.add(sideWall);

    const balcony = new THREE.Mesh(
      new THREE.BoxGeometry(3.4, 0.35, atriumL),
      agedMarbleMat
    );
    balcony.position.set(side * (atriumW / 2 - 1.7), 4.4, 0);
    group.add(balcony);

    const rail = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 0.95, atriumL),
      darkMetalMat
    );
    rail.position.set(side * (atriumW / 2 - 3.35), 5.05, 0);
    group.add(rail);
  });

  // Clean structural ceiling beams overhead (no obstructing cylinder)
  for (let z = -15; z <= 15; z += 5) {
    const beam = new THREE.Mesh(
      new THREE.BoxGeometry(atriumW, 0.24, 0.22),
      darkMetalMat
    );
    beam.position.set(0, atriumH - 0.12, z);
    group.add(beam);
  }

  // 2. Drained & Cracked Centerpiece Fountain Basin
  const fountainGroup = new THREE.Group();
  fountainGroup.position.set(0, 0, -2);

  const outerBasin = new THREE.Mesh(
    new THREE.CylinderGeometry(3.2, 3.4, 0.65, 16),
    agedMarbleMat
  );
  outerBasin.position.y = 0.325;

  const dryBasinFloor = new THREE.Mesh(
    new THREE.CylinderGeometry(2.85, 2.85, 0.68, 16),
    floorMat
  );
  dryBasinFloor.position.y = 0.33;

  const tier1 = new THREE.Mesh(
    new THREE.CylinderGeometry(1.4, 1.5, 0.45, 14),
    agedMarbleMat
  );
  tier1.position.y = 0.82;

  const tier2 = new THREE.Mesh(
    new THREE.CylinderGeometry(0.65, 0.8, 0.55, 12),
    agedMarbleMat
  );
  tier2.position.y = 1.28;

  const debrisGeo = new THREE.DodecahedronGeometry(0.14, 0);
  [
    [-1.2, 0.72, 0.8],
    [1.4, 0.72, -0.5],
    [0.4, 0.72, 1.6],
  ].forEach(([dx, dy, dz]) => {
    const rubble = new THREE.Mesh(debrisGeo, agedMarbleMat);
    rubble.position.set(dx, dy, dz);
    fountainGroup.add(rubble);
  });

  fountainGroup.add(outerBasin, dryBasinFloor, tier1, tier2);
  group.add(fountainGroup);

  // 3. Shuttered Storefronts & Faded Retail Marquees
  const storeNames = [
    { name: 'VIDEO WORLD', color: '#f472b6', lit: true },
    { name: 'SUNCOAST', color: '#38bdf8', lit: false },
    { name: 'ARCADE ZONE', color: '#facc15', lit: true },
    { name: 'MUSIC LAND', color: '#a78bfa', lit: false },
  ];

  [-1, 1].forEach((side, sIdx) => {
    for (let i = 0; i < 4; i++) {
      const zPos = -11 + i * 7.2;
      const storeInfo = storeNames[(i + sIdx) % storeNames.length];
      const storeX = side * (atriumW / 2 - 0.35);

      const shutter = new THREE.Mesh(
        new THREE.BoxGeometry(0.15, 3.6, 5.4),
        shutterMat
      );
      shutter.position.set(storeX, 1.8, zPos);
      group.add(shutter);

      const col = new THREE.Mesh(
        new THREE.BoxGeometry(0.5, 4.4, 0.6),
        agedMarbleMat
      );
      col.position.set(storeX - side * 0.1, 2.2, zPos - 2.9);
      group.add(col);

      const signTex = createSignTexture(
        storeInfo.name,
        storeInfo.lit ? storeInfo.color : '#64748b'
      );
      const signMat = new THREE.MeshStandardMaterial({
        map: signTex,
        emissive: storeInfo.lit ? new THREE.Color(storeInfo.color) : new THREE.Color(0x000000),
        emissiveIntensity: storeInfo.lit ? 0.65 : 0.0,
      });
      const signBoard = new THREE.Mesh(
        new THREE.BoxGeometry(0.12, 0.75, 4.2),
        signMat
      );
      signBoard.position.set(storeX - side * 0.12, 4.05, zPos);
      group.add(signBoard);
    }
  });

  // 4. Stalled Escalator & Yellow Caution Tape
  const escGroup = new THREE.Group();
  escGroup.position.set(0, 0, -11.5);

  const rampSlope = new THREE.Mesh(
    new THREE.BoxGeometry(2.6, 0.5, 7.6),
    darkMetalMat
  );
  rampSlope.position.set(0, 2.2, 0);
  rampSlope.rotation.x = 0.58;

  const sideRailL = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.9, 7.6),
    glassRailMat
  );
  sideRailL.position.set(-1.25, 2.75, 0);
  sideRailL.rotation.x = 0.58;

  const sideRailR = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.9, 7.6),
    glassRailMat
  );
  sideRailR.position.set(1.25, 2.75, 0);
  sideRailR.rotation.x = 0.58;

  const tape = new THREE.Mesh(
new THREE.PlaneGeometry(2.8, 0.12),
cautionTapeMat
);
tape.position.set(0, 0.95, 3.35);
tape.rotation.z = -0.05;
escGroup.add(rampSlope, sideRailL, sideRailR, tape);
group.add(escGroup);
// 5. Flickering Neon Ribbon & Glowing Red EXIT Sign
const neonTube1 = new THREE.Mesh(
new THREE.BoxGeometry(0.08, 0.08, 18),
neonPinkMat
);
neonTube1.position.set(-7.6, 4.65, -2);
group.add(neonTube1);
const neonTube2 = new THREE.Mesh(
new THREE.BoxGeometry(0.08, 0.08, 18),
deadNeonMat
);
neonTube2.position.set(7.6, 4.65, -2);
group.add(neonTube2);
const exitSign = new THREE.Mesh(
new THREE.BoxGeometry(1.4, 0.45, 0.12),
exitSignMat
);
exitSign.position.set(0, 3.6, -17.65);
group.add(exitSign);
// 6. Dusty Artificial Palm Planters & Abandoned Food-Court Tables
function addDustyPlanter(x, z, tipped = false) {
const planter = new THREE.Group();
planter.position.set(x, 0, z);
if (tipped) {
planter.rotation.set(0.35, 0.6, 1.38);
planter.position.y = 0.42;
}
const pot = new THREE.Mesh(
new THREE.CylinderGeometry(0.55, 0.45, 0.65, 14),
agedMarbleMat
);
pot.position.y = 0.325;
const trunk = new THREE.Mesh(
new THREE.CylinderGeometry(0.08, 0.12, 1.85, 8),
wallPlasterMat
);
trunk.position.y = 1.45;
planter.add(pot, trunk);
for (let f = 0; f < 5; f++) {
const frond = new THREE.Mesh(
new THREE.ConeGeometry(0.28, 1.25, 4),
deadFoliageMat
);
frond.scale.set(1.5, 1, 0.1);
const a = (f / 5) * Math.PI * 2;
frond.position.set(Math.cos(a) * 0.42, 2.25, Math.sin(a) * 0.42);
frond.rotation.set(Math.sin(a) * 0.85, a, -Math.cos(a) * 0.85);
planter.add(frond);
}
group.add(planter);
}
addDustyPlanter(-4.2, 3.2, false);
addDustyPlanter(4.4, 2.4, true);
addDustyPlanter(-4.5, -7.2, false);
const tableGroup = new THREE.Group();
tableGroup.position.set(3.4, 0, 6.2);
const tableTop = new THREE.Mesh(
new THREE.CylinderGeometry(0.75, 0.75, 0.06, 16),
agedMarbleMat
);
tableTop.position.y = 0.78;
const tablePed = new THREE.Mesh(
new THREE.CylinderGeometry(0.07, 0.25, 0.78, 12),
darkMetalMat
);
tablePed.position.y = 0.39;
const fallenChair = new THREE.Mesh(
new THREE.BoxGeometry(0.45, 0.48, 0.45),
darkMetalMat
);
fallenChair.position.set(-0.95, 0.22, 0.35);
fallenChair.rotation.set(0.2, 0.5, 1.45);
tableGroup.add(tableTop, tablePed, fallenChair);
group.add(tableGroup);
// 7. Self-Contained First-Person WASD Move + Arrow Keys & Touch/Mouse Camera Look
const player = { x: 0, y: 1.7, z: 11.5, yaw: 0, pitch: 0 };
let isDragging = false;
let lastX = 0;
let lastY = 0;
let boundCanvas = null;
function onPointerDown(e) {
isDragging = true;
lastX = e.clientX;
lastY = e.clientY;
}
function onPointerMove(e) {
if (!isDragging) return;
const dx = e.clientX - lastX;
const dy = e.clientY - lastY;
lastX = e.clientX;
lastY = e.clientY;
player.yaw -= dx * 0.004;
player.pitch = Math.max(-1.5, Math.min(1.5, player.pitch - dy * 0.004));
}
function onPointerUp() {
isDragging = false;
}
function bindLookControls(canvas) {
if (!canvas || boundCanvas === canvas) return;
boundCanvas = canvas;
canvas.addEventListener('pointerdown', onPointerDown);
window.addEventListener('pointermove', onPointerMove);
window.addEventListener('pointerup', onPointerUp);
}
function unbindLookControls() {
if (boundCanvas) {
boundCanvas.removeEventListener('pointerdown', onPointerDown);
boundCanvas = null;
}
window.removeEventListener('pointermove', onPointerMove);
window.removeEventListener('pointerup', onPointerUp);
}
return {
group,
isFirstPerson: true,
description:
'Wander through a shuttered 1990s shopping concourse—where cracked terrazzo tiles, dry marble fountains, pulled-down security gates, caution-taped escalators, and buzzing pink neon echo in empty stillness.',
background:
'linear-gradient(180deg, #1e293b 0%, #334155 48%, #18181b 100%)',
resetCamera(camera) {
player.x = 0;
player.y = 1.7;
player.z = 11.5;
player.yaw = 0;
player.pitch = 0;
camera.rotation.order = 'YXZ';
camera.position.set(player.x, player.y, player.z);
camera.rotation.set(0, 0, 0);
},
attachMobileControls(canvas) {
bindLookControls(canvas);
},
detachControls() {
unbindLookControls();
},
updateFirstPerson(keys, camera) {
const moveSpeed = 0.11;
const lookSpeed = 0.032;
// Arrow keys rotate the camera view
if (keys?.ArrowLeft) player.yaw += lookSpeed;
if (keys?.ArrowRight) player.yaw -= lookSpeed;
if (keys?.ArrowUp) player.pitch = Math.min(1.5, player.pitch + lookSpeed * 0.8);
if (keys?.ArrowDown) player.pitch = Math.max(-1.5, player.pitch - lookSpeed * 0.8);
// WASD moves through the mall corridor
const forwardX = -Math.sin(player.yaw);
const forwardZ = -Math.cos(player.yaw);
const rightX = Math.cos(player.yaw);
const rightZ = -Math.sin(player.yaw);
if (keys?.KeyW) {
player.x += forwardX * moveSpeed;
player.z += forwardZ * moveSpeed;
}
if (keys?.KeyS) {
player.x -= forwardX * moveSpeed;
player.z -= forwardZ * moveSpeed;
}
if (keys?.KeyA) {
player.x -= rightX * moveSpeed;
player.z -= rightZ * moveSpeed;
}
if (keys?.KeyD) {
player.x += rightX * moveSpeed;
player.z += rightZ * moveSpeed;
}
player.x = Math.max(-7.2, Math.min(7.2, player.x));
player.z = Math.max(-15.5, Math.min(15.5, player.z));
camera.rotation.order = 'YXZ';
camera.position.set(player.x, player.y, player.z);
camera.rotation.y = player.yaw;
camera.rotation.x = player.pitch;
},
update(t = 0) {
const buzz = Math.sin(t * 23) * Math.sin(t * 7.3) > 0.65 ? 0.25 : 1.0;
flickerNeonLight.intensity = 4.5 * buzz;
neonPinkMat.emissiveIntensity = 1.6 * buzz;
},
dispose() {
unbindLookControls();
group.traverse((obj) => {
if (obj.geometry) obj.geometry.dispose();
if (obj.material) {
const mats = Array.isArray(obj.material) ? obj.material : [obj.material];
mats.forEach((m) => {
if (m.map) m.map.dispose();
m.dispose();
});
}
});
},
};
}