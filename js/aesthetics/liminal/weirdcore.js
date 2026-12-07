// js/aesthetics/weirdcore.js
import * as THREE from 'three';

export function getWeirdcoreTerrainHeight(x, z) {
  const broadRoll = Math.sin(x * 0.42) * Math.cos(z * 0.36) * 0.68;
  const secondaryHill = Math.sin((x + z) * 0.25 + 0.8) * 0.42;
  const gentleMound = Math.cos(x * 0.85 - z * 0.55) * 0.16;
  const centerFlatten = Math.exp(-(x * x + (z + 0.5) * (z + 0.5)) * 0.22) * -0.22;
  return -1.35 + broadRoll + secondaryHill + gentleMound + centerFlatten;
}

export function createWeirdcore() {
  const group = new THREE.Group();
  group.userData.getTerrainHeight = getWeirdcoreTerrainHeight;

  // Lighter distance haze so far-away eyeballs and structures remain visible
  const fogColor = new THREE.Color(0xbae6fd);
  group.fog = new THREE.FogExp2(fogColor.getHex(), 0.019);

  // =========================================================================
  // FIRST-PERSON PLAYER STATE & CONTROLS (Starts well back on the hills)
  // =========================================================================
  const START_X = 0;
  const START_Z = 14.5;
  const eyeOffset = 1.65;

  const player = {
    x: START_X,
    y: getWeirdcoreTerrainHeight(START_X, START_Z) + eyeOffset,
    z: START_Z,
    yaw: 0,
    pitch: 0.015,
    speed: 0.1,
    lookSpeed: 0.028,
  };

  const localKeys = {};
  let activeCamera = null;
  let boundCanvas = null;
  let isLooking = false;
  let lastX = 0;
  let lastY = 0;

  function applyCameraTransform(camera) {
    if (!camera) return;
    camera.rotation.order = 'YXZ';
    camera.position.set(player.x, player.y, player.z);
    camera.rotation.set(player.pitch, player.yaw, 0);
  }

  function onKeyDown(e) {
    localKeys[e.code] = true;
  }

  function onKeyUp(e) {
    localKeys[e.code] = false;
  }

  function onPointerDown(e) {
    isLooking = true;
    lastX = e.clientX;
    lastY = e.clientY;
  }

  function onPointerMove(e) {
    if (!isLooking) return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;

    player.yaw -= dx * 0.0045;
    player.pitch = THREE.MathUtils.clamp(player.pitch - dy * 0.004, -1.1, 1.1);
  }

  function onPointerUp() {
    isLooking = false;
  }

  function attachMobileControls(canvas) {
    if (boundCanvas) return;
    boundCanvas = canvas;
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    canvas.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
  }

  function detachControls() {
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('keyup', onKeyUp);
    window.removeEventListener('pointermove', onPointerMove);
    window.removeEventListener('pointerup', onPointerUp);
    if (boundCanvas) {
      boundCanvas.removeEventListener('pointerdown', onPointerDown);
      boundCanvas = null;
    }
    isLooking = false;
    for (const k in localKeys) delete localKeys[k];
  }

  function resetCamera(camera) {
    if (camera) activeCamera = camera;
    player.x = START_X;
    player.z = START_Z;
    player.y = getWeirdcoreTerrainHeight(START_X, START_Z) + eyeOffset;
    player.yaw = 0;
    player.pitch = 0.015;
    applyCameraTransform(activeCamera);
  }

  // =========================================================================
  // SHARED MATERIALS
  // =========================================================================
  const scleraMat = new THREE.MeshPhysicalMaterial({
    color: 0xf8fafc,
    roughness: 0.14,
    clearcoat: 0.95,
    clearcoatRoughness: 0.08,
  });

  const irisMat = new THREE.MeshStandardMaterial({
    color: 0x2563eb,
    emissive: 0x1d4ed8,
    emissiveIntensity: 0.35,
    roughness: 0.25,
  });

  const pupilMat = new THREE.MeshBasicMaterial({
    color: 0x05070d,
  });

  const wingPrimaryMat = new THREE.MeshStandardMaterial({
    color: 0xfaf5ff,
    emissive: 0xa855f7,
    emissiveIntensity: 0.22,
    roughness: 0.42,
  });

  const wingSecondaryMat = new THREE.MeshStandardMaterial({
    color: 0xe9d5ff,
    emissive: 0x7e22ce,
    emissiveIntensity: 0.18,
    roughness: 0.48,
  });

  const haloMat = new THREE.MeshStandardMaterial({
    color: 0xfde047,
    emissive: 0xeab308,
    emissiveIntensity: 0.65,
    roughness: 0.22,
    metalness: 0.55,
  });

  // =========================================================================
  // 1. EXPANDED HILLY GRASS GROUND & INSTANCED BLADES
  // =========================================================================
  const hillGeo = new THREE.PlaneGeometry(76, 76, 160, 160);
  hillGeo.rotateX(-Math.PI / 2);

  const posAttr = hillGeo.attributes.position;
  for (let i = 0; i < posAttr.count; i++) {
    const vx = posAttr.getX(i);
    const vz = posAttr.getZ(i);
    posAttr.setY(i, getWeirdcoreTerrainHeight(vx, vz));
  }
  hillGeo.computeVertexNormals();

  const groundMesh = new THREE.Mesh(
    hillGeo,
    new THREE.MeshStandardMaterial({
      color: 0x4ade80,
      roughness: 0.9,
      metalness: 0.0,
    })
  );
  group.add(groundMesh);

  const bladeCount = 2200;
  const bladeGeo = new THREE.ConeGeometry(0.032, 0.28, 3);
  bladeGeo.translate(0, 0.14, 0);

  const bladeMat = new THREE.MeshStandardMaterial({
    color: 0x22c55e,
    roughness: 0.75,
  });

  const grassInstanced = new THREE.InstancedMesh(bladeGeo, bladeMat, bladeCount);
  const dummy = new THREE.Object3D();
  const bladeSeeds = [];
  const tintColor = new THREE.Color();

  for (let i = 0; i < bladeCount; i++) {
    const angle = i * 2.3999632;
    const radius = 0.6 + Math.sqrt(i / bladeCount) * 25.0;
    const x = Math.cos(angle) * radius;
    const z = Math.sin(angle) * radius;
    const y = getWeirdcoreTerrainHeight(x, z) - 0.01;
    const scaleY = 0.65 + ((i * 17) % 10) * 0.085;
    const rotY = (i * 1.13) % (Math.PI * 2);

    dummy.position.set(x, y, z);
    dummy.rotation.set(0, rotY, 0);
    dummy.scale.set(1, scaleY, 1);
    dummy.updateMatrix();
    grassInstanced.setMatrixAt(i, dummy.matrix);

    const heightShade = Math.max(-0.04, Math.min(0.05, (y + 1.35) * 0.06));
    tintColor.setHSL(
      0.35 + ((i % 7) - 3) * 0.015,
      0.68,
      0.41 + ((i % 5) * 0.025) + heightShade
    );
    grassInstanced.setColorAt(i, tintColor);

    bladeSeeds.push({ x, y, z, scaleY, rotY, phase: i * 0.37 });
  }

  grassInstanced.instanceMatrix.needsUpdate = true;
  if (grassInstanced.instanceColor) grassInstanced.instanceColor.needsUpdate = true;
  group.add(grassInstanced);

  // =========================================================================
  // 2. DISTANT FLOATING WINGED EYEBALL & HALO
  // =========================================================================
  function buildEyeball(radius) {
    const eye = new THREE.Group();
    const sclera = new THREE.Mesh(new THREE.SphereGeometry(radius, 28, 28), scleraMat);

    const iris = new THREE.Mesh(new THREE.SphereGeometry(radius * 0.5, 22, 22), irisMat);
    iris.position.z = radius * 0.66;

    const pupil = new THREE.Mesh(new THREE.SphereGeometry(radius * 0.25, 16, 16), pupilMat);
    pupil.position.z = radius * 0.98;

    eye.add(sclera, iris, pupil);
    return eye;
  }

  const subjectRig = new THREE.Group();
  const subjectBaseY = getWeirdcoreTerrainHeight(0, -11.5) + 2.25;
  subjectRig.position.set(0, subjectBaseY, -11.5);
  group.add(subjectRig);

  const mainEye = buildEyeball(0.72);
  subjectRig.add(mainEye);

  function buildWing(sideSign) {
    const wingPivot = new THREE.Group();
    wingPivot.position.set(sideSign * 0.82, 0.1, -0.06);

    const featherConfigs = [
      { w: 1.15, h: 0.23, x: 0.55, y: 0.23, rotZ: 0.34, mat: wingPrimaryMat },
      { w: 0.96, h: 0.19, x: 0.44, y: 0.0, rotZ: 0.12, mat: wingSecondaryMat },
      { w: 0.76, h: 0.17, x: 0.34, y: -0.21, rotZ: -0.12, mat: wingPrimaryMat },
    ];

    featherConfigs.forEach((cfg) => {
      const feather = new THREE.Mesh(
        new THREE.BoxGeometry(cfg.w, cfg.h, 0.055),
        cfg.mat
      );
      feather.position.set(sideSign * cfg.x, cfg.y, 0);
      feather.rotation.z = sideSign * cfg.rotZ;
      wingPivot.add(feather);
    });

    return wingPivot;
  }

  const wingLeft = buildWing(-1);
  const wingRight = buildWing(1);
  subjectRig.add(wingLeft, wingRight);

  const halo = new THREE.Mesh(
    new THREE.TorusGeometry(0.62, 0.03, 12, 48),
    haloMat
  );
  halo.position.set(0, 1.08, -0.1);
  halo.rotation.x = Math.PI / 2.3;
  subjectRig.add(halo);

  // Far-away watching eyeballs scattered across the horizon
  const spreadEyes = [
    { eye: buildEyeball(0.28), x: -9.5, y: 1.45, z: -7.5, phase: 0.6 },
    { eye: buildEyeball(0.28), x: 9.8, y: 1.55, z: -8.0, phase: -0.6 },
    { eye: buildEyeball(0.25), x: -6.4, y: 2.35, z: -14.8, phase: 1.4 },
    { eye: buildEyeball(0.25), x: 6.9, y: 2.25, z: -15.4, phase: -1.3 },
    { eye: buildEyeball(0.22), x: 1.1, y: 2.85, z: -18.5, phase: 2.1 },
  ];

  spreadEyes.forEach((item) => {
    item.eye.position.set(item.x, item.y, item.z);
    group.add(item.eye);
  });

  // =========================================================================
  // 3. DISTANT HOUSE-SIZED SHAPES & GEOMETRIC SHAPES
  // =========================================================================
  function buildHouseShape(width, wallHeight, depth, wallMat, roofMat) {
    const house = new THREE.Group();

    const body = new THREE.Mesh(
      new THREE.BoxGeometry(width, wallHeight, depth),
      wallMat
    );
    body.position.y = wallHeight * 0.5;
    house.add(body);

    const roofHeight = width * 0.45;
    const roofGeo = new THREE.CylinderGeometry(0.01, width * 0.74, depth * 1.04, 3);
    roofGeo.rotateX(Math.PI / 2);
    roofGeo.rotateZ(Math.PI / 2);
    const roof = new THREE.Mesh(roofGeo, roofMat);
    roof.scale.set(1, roofHeight / (width * 0.64), 1);
    roof.position.y = wallHeight + roofHeight * 0.45;
    house.add(roof);

    return house;
  }
const groundShapesGroup = new THREE.Group();
group.add(groundShapesGroup);
function placeOnGround(obj, x, z, sinkOffset = 0, rotY = 0) {
const groundAtPos = getWeirdcoreTerrainHeight(x, z);
obj.position.set(x, groundAtPos + sinkOffset, z);
obj.rotation.y = rotY;
groundShapesGroup.add(obj);
return { obj, rotY };
}
const giantHouseLeft = buildHouseShape(
2.25,
1.7,
2.05,
new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.55 }),
new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.45 })
);
const giantHouseLeftData = placeOnGround(giantHouseLeft, -12.4, -14.2, -0.14, 0.35);
const giantHouseRight = buildHouseShape(
2.45,
1.85,
2.15,
new THREE.MeshStandardMaterial({ color: 0xe0e7ff, roughness: 0.5 }),
new THREE.MeshStandardMaterial({ color: 0x6366f1, roughness: 0.45 })
);
const giantHouseRightData = placeOnGround(giantHouseRight, 12.8, -14.8, -0.16, -0.42);
const giantBlockHouse = new THREE.Mesh(
new THREE.BoxGeometry(2.15, 2.15, 2.15),
new THREE.MeshStandardMaterial({ color: 0xf9a8d4, roughness: 0.4 })
);
const giantBlockData = placeOnGround(giantBlockHouse, 1.2, -21.0, 0.6, 0.25);
const smallShapeSpecs = [
{
geo: new THREE.BoxGeometry(0.56, 0.56, 0.56),
mat: new THREE.MeshStandardMaterial({ color: 0xfb7185, roughness: 0.35 }),
x: -7.2,
z: -3.2,
sink: 0.2,
rotY: 0.4,
spinY: 0.22,
},
{
geo: new THREE.OctahedronGeometry(0.46, 0),
mat: new THREE.MeshStandardMaterial({
color: 0x38bdf8,
emissive: 0x0284c7,
emissiveIntensity: 0.2,
roughness: 0.25,
}),
x: 7.6,
z: -3.8,
sink: 0.34,
rotY: -0.5,
spinY: -0.55,
},
{
geo: new THREE.DodecahedronGeometry(0.48, 0),
mat: new THREE.MeshBasicMaterial({ color: 0xc026d3, wireframe: true }),
x: -8.8,
z: -9.5,
sink: 0.34,
rotY: 0.2,
spinY: 0.45,
},
{
geo: new THREE.CylinderGeometry(0.34, 0.38, 0.72, 20),
mat: new THREE.MeshStandardMaterial({
color: 0xfacc15,
roughness: 0.35,
metalness: 0.2,
}),
x: 8.6,
z: -10.2,
sink: 0.3,
rotY: 0.8,
spinY: 0.2,
},
{
geo: new THREE.TorusGeometry(0.46, 0.1, 12, 32),
mat: new THREE.MeshStandardMaterial({ color: 0xa855f7, roughness: 0.3 }),
x: -3.2,
z: -1.5,
sink: 0.08,
rotY: 0.25,
spinY: 0.15,
tiltX: Math.PI / 2.2,
},
{
geo: new THREE.ConeGeometry(0.46, 0.78, 4),
mat: new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.4 }),
x: 4.1,
z: -12.6,
sink: 0.3,
rotY: 0.6,
spinY: -0.3,
},
];
const placedSmallShapes = smallShapeSpecs.map((spec) => {
const mesh = new THREE.Mesh(spec.geo, spec.mat);
if (spec.tiltX) mesh.rotation.x = spec.tiltX;
const placed = placeOnGround(mesh, spec.x, spec.z, spec.sink, spec.rotY);
return { ...placed, spinY: spec.spinY };
});
return {
group,
isFirstPerson: true,
attachMobileControls,
detachControls,
resetCamera,
    description:
      'An uncanny daytime weirdcore scene contrasting a distant floating winged eyeball, far-away watching eyes, house-sized geometric structures, and scattered shapes across rolling hills and swaying grass under a light blue sky. On a laptop, use the WASD keys to move around and the arrow keys (or click and drag) to look around.',
background:
'linear-gradient(180deg, #7dd3fc 0%, #bae6fd 58%, #e0f2fe 100%)',
update(t, bounce = 0, spring = 0, camera = null, externalKeys = null) {
const cam = camera || activeCamera;
const activeKeys = externalKeys || localKeys;
if (cam) {
let forward = 0;
let strafe = 0;
if (activeKeys['KeyW']) forward += 1;
if (activeKeys['KeyS']) forward -= 1;
if (activeKeys['KeyA']) strafe -= 1;
if (activeKeys['KeyD']) strafe += 1;
if (activeKeys['ArrowLeft'] || activeKeys['KeyQ']) player.yaw += player.lookSpeed;
if (activeKeys['ArrowRight'] || activeKeys['KeyE']) player.yaw -= player.lookSpeed;
if (activeKeys['ArrowUp']) {
player.pitch = THREE.MathUtils.clamp(player.pitch + player.lookSpeed * 0.75, -1.1, 1.1);
}
if (activeKeys['ArrowDown']) {
player.pitch = THREE.MathUtils.clamp(player.pitch - player.lookSpeed * 0.75, -1.1, 1.1);
}
const sin = Math.sin(player.yaw);
const cos = Math.cos(player.yaw);
const nextX = player.x + (-sin * forward + cos * strafe) * player.speed;
const nextZ = player.z + (-cos * forward - sin * strafe) * player.speed;
player.x = THREE.MathUtils.clamp(nextX, -25.0, 25.0);
player.z = THREE.MathUtils.clamp(nextZ, -25.0, 25.0);
const groundY = getWeirdcoreTerrainHeight(player.x, player.z);
const targetEyeHeight = groundY + eyeOffset;
player.y += (targetEyeHeight - player.y) * 0.14;
applyCameraTransform(cam);
}
// Gentle hover over the rolling hills
subjectRig.position.y = subjectBaseY + Math.sin(t * 1.5) * 0.055 + bounce * 0.15;
// Uncanny darting & scanning gaze on the central eyeball
const lookX = Math.sin(t * 1.4) * 0.45 + Math.sin(t * 3.7) * 0.08;
const lookY = Math.cos(t * 1.1) * 0.25;
mainEye.rotation.y = lookX;
mainEye.rotation.x = lookY;
// Widely spread floating eyeballs drift and scan out of phase
for (let i = 0; i < spreadEyes.length; i++) {
const item = spreadEyes[i];
item.eye.rotation.y = Math.sin(t * 1.3 + item.phase) * 0.5;
item.eye.rotation.x = Math.cos(t * 1.0 + item.phase) * 0.28;
item.eye.position.set(
item.x + Math.cos(t * 0.75 + item.phase) * 0.12,
item.y + Math.sin(t * 1.9 + item.phase) * 0.09,
item.z
);
}
// Seraphim wing flap
wingLeft.rotation.z = Math.sin(t * 2.8) * 0.16;
wingLeft.rotation.y = Math.cos(t * 2.8) * 0.12;
wingRight.rotation.z = -Math.sin(t * 2.8) * 0.16;
wingRight.rotation.y = -Math.cos(t * 2.8) * 0.12;
// Floating halo hover
halo.position.y = 1.08 + Math.sin(t * 2.2) * 0.045;
halo.rotation.z = t * 0.5;
// Subtle yaw drift on the house-sized structures
giantHouseLeftData.obj.rotation.y =
giantHouseLeftData.rotY + Math.sin(t * 0.35) * 0.04;
giantHouseRightData.obj.rotation.y =
giantHouseRightData.rotY - Math.cos(t * 0.35) * 0.04;
giantBlockData.obj.rotation.y =
giantBlockData.rotY + Math.sin(t * 0.4) * 0.06;
// Subtle motion on smaller ground-seated shapes
for (let i = 0; i < placedSmallShapes.length; i++) {
const s = placedSmallShapes[i];
s.obj.rotation.y = s.rotY + Math.sin(t * 0.7 + i) * s.spinY;
}
// Wind breeze across the instanced grass blades on the hills
for (let i = 0; i < bladeCount; i++) {
const s = bladeSeeds[i];
const gust = Math.sin(t * 2.1 + s.phase + s.x * 0.6) * 0.14;
dummy.position.set(s.x, s.y, s.z);
dummy.rotation.set(gust, s.rotY, gust * 0.6);
dummy.scale.set(1, s.scaleY, 1);
dummy.updateMatrix();
grassInstanced.setMatrixAt(i, dummy.matrix);
}
grassInstanced.instanceMatrix.needsUpdate = true;
},
};
}
