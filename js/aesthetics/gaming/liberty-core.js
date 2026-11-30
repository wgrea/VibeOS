// js/aesthetics/gaming/liberty-core.js
import * as THREE from 'three';

export function createLibertyCore() {
  const group = new THREE.Group();

  // Procedural Overcast 2001 Liberty City Horizon & Dead Internet Billboard Texture
  function createDeadFeedBillboardTex() {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#090d14';
    ctx.fillRect(0, 0, 512, 256);

    // Subtle CRT scanlines
    ctx.fillStyle = 'rgba(56, 189, 248, 0.08)';
    for (let y = 0; y < 256; y += 6) {
      ctx.fillRect(0, y, 512, 2);
    }

    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 4;
    ctx.strokeRect(8, 8, 496, 240);

    ctx.fillStyle = '#38bdf8';
    ctx.font = 'bold 22px monospace';
    ctx.fillText('LIBERTY_NET // DEAD_INTERNET_FEED', 24, 44);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '18px monospace';
    ctx.fillText('> BOT_0419: "NICE WEATHER IN PORTLAND!"', 24, 92);
    ctx.fillText('> BOT_0420: "NICE WEATHER IN PORTLAND!"', 24, 126);
    ctx.fillText('> BOT_0421: "SO TRUE!! 100% AGREE!!"', 24, 160);

    ctx.fillStyle = '#facc15';
    ctx.font = 'bold 17px monospace';
    ctx.fillText('HUMANS ONLINE: 0   |   SYNTHETIC TRAFFIC: 99.9%', 24, 218);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  // Materials (Gritty 2001 GTA III Liberty City Concrete, Brick, Wet Asphalt & Yellow Cab)
  const wetAsphaltMat = new THREE.MeshPhysicalMaterial({
    color: 0x181c22,
    roughness: 0.24,
    metalness: 0.3,
    clearcoat: 0.85,
    clearcoatRoughness: 0.18,
  });

  const sidewalkConcreteMat = new THREE.MeshStandardMaterial({
    color: 0x64748b,
    roughness: 0.82,
  });

  const brownstoneMat = new THREE.MeshStandardMaterial({
    color: 0x4a352f,
    roughness: 0.85,
  });

  const tenementBrickMat = new THREE.MeshStandardMaterial({
    color: 0x3f2e2b,
    roughness: 0.88,
  });

  const steelTrussMat = new THREE.MeshStandardMaterial({
    color: 0x27303a,
    metalness: 0.72,
    roughness: 0.45,
  });

  const coldWindowMat = new THREE.MeshStandardMaterial({
    color: 0x1e293b,
    emissive: 0x38bdf8,
    emissiveIntensity: 0.18,
    roughness: 0.3,
  });

  const warmWindowMat = new THREE.MeshStandardMaterial({
    color: 0x78350f,
    emissive: 0xf59e0b,
    emissiveIntensity: 0.35,
    roughness: 0.35,
  });

  const taxiYellowMat = new THREE.MeshPhysicalMaterial({
    color: 0xeab308,
    roughness: 0.28,
    metalness: 0.15,
    clearcoat: 0.65,
  });

  const mafiaSedanMat = new THREE.MeshPhysicalMaterial({
    color: 0x111827,
    roughness: 0.22,
    metalness: 0.35,
    clearcoat: 0.8,
  });

  const tintedGlassMat = new THREE.MeshStandardMaterial({
    color: 0x090d16,
    roughness: 0.15,
    metalness: 0.6,
  });

  const tireMat = new THREE.MeshStandardMaterial({
    color: 0x09090b,
    roughness: 0.8,
  });

  const headlightMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
  const taillightMat = new THREE.MeshBasicMaterial({ color: 0xef4444 });
  const laneLineMat = new THREE.MeshBasicMaterial({ color: 0xd97706 });
  const botCyanMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8 });

  // Cold Overcast Liberty City Daylight + Sodium Streetlamp Lighting
  const ambientLight = new THREE.AmbientLight(0x94a3b8, 0.95);
  const overcastSun = new THREE.DirectionalLight(0xdbeafe, 1.35);
  overcastSun.position.set(-2.5, 4.0, 3.0);
  const coldRimLight = new THREE.DirectionalLight(0x38bdf8, 0.75);
  coldRimLight.position.set(3.0, 2.5, -2.5);
  group.add(ambientLight, overcastSun, coldRimLight);

  // =========================================================================
  // 1. ANCHORED / STATIC STAGE: Liberty City Street, Tenements & Elevated El-Train
  // =========================================================================
  const cityBlock = new THREE.Group();

  // Wet Rain-Slicked Asphalt Slab
  const road = new THREE.Mesh(new THREE.BoxGeometry(2.85, 0.12, 1.75), wetAsphaltMat);
  road.position.set(0, -0.68, 0.05);
  cityBlock.add(road);

  // Double Yellow Center Divider & Crosswalk Stripes
  [-0.025, 0.025].forEach((zOff) => {
    const line = new THREE.Mesh(new THREE.BoxGeometry(2.75, 0.01, 0.016), laneLineMat);
    line.position.set(0, -0.618, 0.24 + zOff);
    cityBlock.add(line);
  });

  // Concrete Sidewalk Curb & Steam Grate
  const sidewalk = new THREE.Mesh(new THREE.BoxGeometry(2.85, 0.07, 0.62), sidewalkConcreteMat);
  sidewalk.position.set(0, -0.595, -0.72);
  cityBlock.add(sidewalk);

  // Left: Gritty Portland Brownstone Walk-Up Apartment
  const tenementL = new THREE.Group();
  tenementL.position.set(-0.74, 0.02, -0.74);

  const bodyL = new THREE.Mesh(new THREE.BoxGeometry(1.12, 1.18, 0.48), brownstoneMat);
  const corniceL = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.06, 0.54), steelTrussMat);
  corniceL.position.y = 0.6;
  tenementL.add(bodyL, corniceL);

  [-0.3, 0.02, 0.34].forEach((wy, rIdx) => {
    for (let wx = -0.36; wx <= 0.36; wx += 0.24) {
      const isWarm = rIdx === 1 && wx === 0.12;
      const win = new THREE.Mesh(
        new THREE.BoxGeometry(0.13, 0.18, 0.5),
        isWarm ? warmWindowMat : coldWindowMat
      );
      win.position.set(wx, wy, 0);
      tenementL.add(win);
    }
  });
  cityBlock.add(tenementL);

  // Right: Concrete Brick Warehouse / Office Block + Dead Internet Feed Billboard
  const buildingR = new THREE.Group();
  buildingR.position.set(0.68, -0.06, -0.74);

  const bodyR = new THREE.Mesh(new THREE.BoxGeometry(1.18, 1.02, 0.48), tenementBrickMat);
  const roofTrimR = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.05, 0.52), steelTrussMat);
  roofTrimR.position.y = 0.52;
  buildingR.add(bodyR, roofTrimR);

  // Rooftop Synthetic "Dead Internet" Feed Billboard
  const billboardFrame = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.56, 0.05), steelTrussMat);
  billboardFrame.position.set(0, 0.84, 0.05);

  const billboardScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(1.0, 0.5),
    new THREE.MeshBasicMaterial({ map: createDeadFeedBillboardTex() })
  );
  billboardScreen.position.set(0, 0.84, 0.08);
  buildingR.add(billboardFrame, billboardScreen);

  cityBlock.add(buildingR);

  // Overhead Elevated Steel Train Trestle (Signature GTA III Portland El-Train)
  const trestle = new THREE.Group();
  trestle.position.set(0, 0.62, -0.34);

  const trackBeam = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.09, 0.28), steelTrussMat);
  const railA = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.025, 0.02), sidewalkConcreteMat);
  railA.position.set(0, 0.055, -0.07);
  const railB = railA.clone();
  railB.position.z = 0.07;
  trestle.add(trackBeam, railA, railB);

  [-1.15, 1.15].forEach((px) => {
    const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.11, 1.24, 0.14), steelTrussMat);
    pillar.position.set(px, -0.62, 0);
    trestle.add(pillar);
  });
  cityBlock.add(trestle);

  // =========================================================================
  // 2. DEAD INTERNET THEORY LAYER: Frozen Faceless Bot Pedestrians on Empty Curb
  // =========================================================================
  const botPedestrians = [];
  [-0.95, -0.22, 0.88].forEach((bx, idx) => {
    const bot = new THREE.Group();
    bot.position.set(bx, -0.56, -0.54);

    const coat = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 0.22, 10), steelTrussMat);
    coat.position.y = 0.11;

    // Blank glowing CRT/sensor head staring lifelessly at the empty street
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.075, 0.08), sidewalkConcreteMat);
    head.position.y = 0.26;
    const visor = new THREE.Mesh(new THREE.PlaneGeometry(0.065, 0.045), botCyanMat);
    visor.position.set(0, 0.26, 0.042);

    bot.add(coat, head, visor);
    cityBlock.add(bot);
    botPedestrians.push({ bot, head, visor, phase: idx * 1.7 });
  });

  group.add(cityBlock);

  // =========================================================================
  // 3. MOVING ELEMENTS: Autonomous Yellow Liberty Cab & Parked Mafia Sentinel
  // =========================================================================
  function buildSedan(bodyMat, hasTaxiSign = false) {
    const car = new THREE.Group();

    const chassis = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.16, 0.42), bodyMat);
    chassis.position.y = 0.09;

    const cabin = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.14, 0.36), tintedGlassMat);
    cabin.position.set(-0.03, 0.22, 0);

    const roof = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.025, 0.35), bodyMat);
    roof.position.set(-0.03, 0.295, 0);

    const headlights = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.04, 0.34), headlightMat);
    headlights.position.set(0.462, 0.1, 0);

    const taillights = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.04, 0.34), taillightMat);
    taillights.position.set(-0.462, 0.1, 0);

    car.add(chassis, cabin, roof, headlights, taillights);

    if (hasTaxiSign) {
      const sign = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.045, 0.16), headlightMat);
      sign.position.set(-0.03, 0.33, 0);
      car.add(sign);
    }

    const wheelGeo = new THREE.CylinderGeometry(0.065, 0.065, 0.04, 14);
    wheelGeo.rotateX(Math.PI / 2);
    [
      [-0.28, 0.055, 0.21],
      [0.28, 0.055, 0.21],
      [-0.28, 0.055, -0.21],
      [0.28, 0.055, -0.21],
    ].forEach(([wx, wy, wz]) => {
      const wheel = new THREE.Mesh(wheelGeo, tireMat);
      wheel.position.set(wx, wy, wz);
      car.add(wheel);
    });

    return car;
  }

  // Driverless Yellow Cab cruising on an endless loop down the empty street
  const yellowCab = buildSedan(taxiYellowMat, true);
  yellowCab.position.set(-0.35, -0.61, 0.52);
  group.add(yellowCab);

  // Black Leone-style Mafia Sedan parked by the curb
  const blackSedan = buildSedan(mafiaSedanMat, false);
blackSedan.position.set(0.55, -0.61, -0.14);
blackSedan.rotation.y = Math.PI;
group.add(blackSedan);
// Elevated Train Car gliding across the overhead trestle
const elTrain = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.22, 0.22), steelTrussMat);
elTrain.position.set(-0.6, 0.78, -0.34);
const trainStripe = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.035, 0.23), botCyanMat);
trainStripe.position.set(-0.6, 0.78, -0.34);
group.add(elTrain, trainStripe);
return {
group,
description:
'Cold overcast 2001 Liberty City streets fused with the Dead Internet Theory — rain-slicked asphalt, brownstone tenements, an elevated steel train trestle, and driverless yellow cabs looping past frozen CRT-headed bot pedestrians beneath a synthetic engagement billboard.',
background: 'linear-gradient(180deg, #94a3b8 0%, #64748b 52%, #1e293b 100%)',
update(t = 0, bounce = 0, spring = 0) {
// Loop driverless yellow cab along the front lane
const cabX = (((t * 0.45 + 1.4) % 2.8) - 1.4);
yellowCab.position.x = cabX;
// Loop elevated train car overhead
const trainX = (((t * 0.65 + 1.4) % 2.8) - 1.4);
elTrain.position.x = trainX;
trainStripe.position.x = trainX;
// Synchronized robotic head-turn on the frozen sidewalk bots
botPedestrians.forEach(({ head, visor, phase }) => {
const twitch = Math.sin(t * 1.5 + phase) > 0.9 ? 0.22 : 0;
head.rotation.y = twitch;
visor.rotation.y = twitch;
});
group.rotation.y = Math.sin(t * 0.25) * 0.06;
group.scale.setScalar(1 + spring * 0.18);
},
};
}