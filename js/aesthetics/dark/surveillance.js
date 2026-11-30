// js/aesthetics/dark/surveillance.js
import * as THREE from 'three';

function makeCctvFeedTex(camLabel, roomLabel, sceneType) {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 160;
  const ctx = c.getContext('2d');

  // Phosphor green-black CRT base
  ctx.fillStyle = '#050d07';
  ctx.fillRect(0, 0, 256, 160);

  // Subtle architectural wireframe perspective per feed
  ctx.strokeStyle = 'rgba(74, 222, 128, 0.32)';
  ctx.lineWidth = 1.5;

  if (sceneType === 0) {
    // Corridor perspective lines
    ctx.strokeRect(78, 44, 100, 72);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(78, 44);
    ctx.moveTo(256, 0);
    ctx.lineTo(178, 44);
    ctx.moveTo(0, 160);
    ctx.lineTo(78, 116);
    ctx.moveTo(256, 160);
    ctx.lineTo(178, 116);
    ctx.stroke();
  } else if (sceneType === 1) {
    // Stairwell / doorway silhouette
    ctx.strokeRect(92, 32, 72, 110);
    for (let s = 0; s < 5; s++) {
      ctx.strokeRect(64 - s * 8, 105 + s * 10, 128 + s * 16, 8);
    }
  } else {
    // Perimeter fence + target reticle
    for (let x = 24; x < 240; x += 28) {
      ctx.beginPath();
      ctx.moveTo(x, 28);
      ctx.lineTo(x, 140);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(128, 84, 26, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Horizontal CRT scanlines
  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  for (let y = 0; y < 160; y += 4) {
    ctx.fillRect(0, y, 256, 1.5);
  }

  // Corner framing brackets
  ctx.strokeStyle = '#4ade80';
  ctx.lineWidth = 2;
  const b = 12;
  [,
    [246, 10, -1, 1],
    [10, 150, 1, -1],
    [246, 150, -1, -1],
  ].forEach(([x, y, dx, dy]) => {
    ctx.beginPath();
    ctx.moveTo(x + dx * b, y);
    ctx.lineTo(x, y);
    ctx.lineTo(x, y + dy * b);
    ctx.stroke();
  });

  // HUD Overlay Text
  ctx.fillStyle = '#4ade80';
  ctx.font = 'bold 11px monospace';
  ctx.fillText(camLabel, 18, 24);

  ctx.fillStyle = '#ef4444';
  ctx.fillText('● REC', 202, 24);

  ctx.fillStyle = 'rgba(134, 239, 172, 0.8)';
  ctx.font = '10px monospace';
  ctx.fillText(roomLabel, 18, 144);
  ctx.fillText('02:14:09 AM', 176, 144);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createSurveillance({ camera, domElement, box } = {}) {
  const group = new THREE.Group();
  group.name = 'surveillance';

  const disposables = [];
  const track = (item) => (disposables.push(item), item);

  // Materials
  const chassisMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x111315,
      roughness: 0.55,
      metalness: 0.45,
    })
  );

  const deskMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x181b1e,
      roughness: 0.72,
      metalness: 0.25,
    })
  );

  const chromeMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x64748b,
      roughness: 0.28,
      metalness: 0.85,
    })
  );

  const domeGlassMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0x05080a,
      roughness: 0.1,
      metalness: 0.3,
      transmission: 0.45,
      clearcoat: 1.0,
    })
  );

  const cableMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x090a0b,
      roughness: 0.8,
    })
  );

  // 1. Industrial Control-Room Desk & Switcher Deck
  const consoleGroup = new THREE.Group();
  consoleGroup.position.set(0, -0.35, 0.05);

  const deskTop = new THREE.Mesh(track(new THREE.BoxGeometry(2.45, 0.07, 0.95)), deskMat);
  const deskFrontTrim = new THREE.Mesh(track(new THREE.BoxGeometry(2.48, 0.03, 0.04)), chromeMat);
  deskFrontTrim.position.set(0, 0.01, 0.48);

  const legGeo = track(new THREE.BoxGeometry(0.08, 0.65, 0.78));
  [-1.08, 1.08].forEach((lx) => {
    const leg = new THREE.Mesh(legGeo, chassisMat);
    leg.position.set(lx, -0.35, 0);
    consoleGroup.add(leg);
  });

  // Control Switcher Panel + Glowing Tally Buttons
  const switcher = new THREE.Mesh(track(new THREE.BoxGeometry(0.85, 0.05, 0.28)), chassisMat);
  switcher.position.set(0, 0.055, 0.26);
  switcher.rotation.x = 0.14;
  consoleGroup.add(deskTop, deskFrontTrim, switcher);

  const btnColors = [0xef4444, 0x22c55e, 0x22c55e, 0xf59e0b, 0x22c55e, 0x38bdf8];
  const tallyButtons = btnColors.map((hex, i) => {
    const btnMat = track(new THREE.MeshBasicMaterial({ color: hex }));
    const btn = new THREE.Mesh(track(new THREE.BoxGeometry(0.06, 0.02, 0.05)), btnMat);
    btn.position.set(-0.28 + i * 0.11, 0.085, 0.26);
    btn.rotation.x = 0.14;
    consoleGroup.add(btn);
    return { mat: btnMat, baseHex: hex, phase: i * 1.3 };
  });

  group.add(consoleGroup);

  // 2. Angled Bank of 3 Deep-Backed CRT Security Monitors
  const feedSpecs = [
    { cam: 'CAM 01', room: 'NORTH CORRIDOR', angleY: 0.22, x: -0.78, z: -0.02 },
    { cam: 'CAM 02', room: 'SECTOR B STAIRS', angleY: 0, x: 0, z: -0.1 },
    { cam: 'CAM 03', room: 'PERIMETER GATE', angleY: -0.22, x: 0.78, z: -0.02 },
  ];

  const monitors = [];
  const tallyLeds = [];

  feedSpecs.forEach((spec, i) => {
    const mGroup = new THREE.Group();
    mGroup.position.set(spec.x, 0.02, spec.z);
    mGroup.rotation.y = spec.angleY;

    // Front bezel + deep CRT rear housing
    const bezel = new THREE.Mesh(track(new THREE.BoxGeometry(0.68, 0.48, 0.08)), chassisMat);
    const crtBack = new THREE.Mesh(track(new THREE.BoxGeometry(0.5, 0.36, 0.26)), chassisMat);
    crtBack.position.z = -0.16;

    // Phosphor screen with live CCTV HUD texture
    const feedTex = track(makeCctvFeedTex(spec.cam, spec.room, i));
    const screenMat = track(
      new THREE.MeshStandardMaterial({
        map: feedTex,
        emissive: 0x22c55e,
        emissiveMap: feedTex,
        emissiveIntensity: 0.85,
        roughness: 0.35,
      })
    );
    const screen = new THREE.Mesh(track(new THREE.PlaneGeometry(0.58, 0.38)), screenMat);
    screen.position.z = 0.042;

    // Bezel power / REC tally dot
    const ledMat = track(new THREE.MeshBasicMaterial({ color: i === 1 ? 0xef4444 : 0x22c55e }));
    const led = new THREE.Mesh(track(new THREE.SphereGeometry(0.012, 8, 8)), ledMat);
    led.position.set(0.27, -0.205, 0.043);
    tallyLeds.push({ mat: ledMat, isAlert: i === 1 });

    // Heavy swivel pedestal stand
    const neck = new THREE.Mesh(track(new THREE.CylinderGeometry(0.045, 0.06, 0.16, 12)), chromeMat);
    neck.position.y = -0.28;
    const basePlate = new THREE.Mesh(track(new THREE.BoxGeometry(0.28, 0.025, 0.24)), chassisMat);
    basePlate.position.y = -0.35;

    mGroup.add(bezel, crtBack, screen, led, neck, basePlate);
    group.add(mGroup);
    monitors.push({ screen, phase: i * 1.9 });
  });

  // Draped Power Cables Hanging Behind the Console
  [-0.55, 0.15, 0.62].forEach((cx, idx) => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(cx, -0.05, -0.25),
      new THREE.Vector3(cx + (idx % 2 === 0 ? 0.12 : -0.12), -0.52, -0.38),
      new THREE.Vector3(cx * 0.8, -0.95, -0.28),
    ]);
    const cable = new THREE.Mesh(track(new THREE.TubeGeometry(curve, 16, 0.014, 6, false)), cableMat);
    group.add(cable);
  });

  // 3. Overhead Panning Dome Security Camera & Volumetric Searchlight Cone
  const camRig = new THREE.Group();
  camRig.position.set(0, 0.88, -0.18);

  const ceilingMount = new THREE.Mesh(track(new THREE.CylinderGeometry(0.14, 0.16, 0.06, 18)), chassisMat);
  const dome = new THREE.Mesh(
    track(new THREE.SphereGeometry(0.13, 18, 12, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5)),
    domeGlassMat
  );
  dome.position.y = -0.03;

  // Inner panning camera eye + red recording LED
  const eyePivot = new THREE.Group();
  eyePivot.position.y = -0.06;

  const lensBarrel = new THREE.Mesh(track(new THREE.CylinderGeometry(0.028, 0.034, 0.08, 12)), chromeMat);
  lensBarrel.rotation.x = Math.PI / 2.6;
  lensBarrel.position.z = 0.04;

  const recMat = track(new THREE.MeshBasicMaterial({ color: 0xff0000 }));
  const rec = new THREE.Mesh(track(new THREE.SphereGeometry(0.016, 10, 10)), recMat);
  rec.position.set(0.045, 0.01, 0.06);

  // Subtle translucent searchlight cone sweeping with the camera
  const beamGeo = track(new THREE.ConeGeometry(0.55, 1.55, 20, 1, true));
  beamGeo.translate(0, -0.775, 0);
  beamGeo.rotateX(-Math.PI / 2.6);
  const beamMat = track(
    new THREE.MeshBasicMaterial({
      color: 0x86efac,
      transparent: true,
      opacity: 0.055,
      side: THREE.DoubleSide,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  const beamCone = new THREE.Mesh(beamGeo, beamMat);
  beamCone.position.z = 0.05;

  eyePivot.add(lensBarrel, rec, beamCone);
  camRig.add(ceilingMount, dome, eyePivot);
  group.add(camRig);

  // 4. Lighting: Cold Phosphor Screen Glow + Sweeping Spotlight
  const ambient = new THREE.AmbientLight(0x142618, 0.55);
  const screenGlow = new THREE.PointLight(0x4ade80, 1.8, 4.5, 1.5);
  screenGlow.position.set(0, 0.05, 0.55);

  const spotPivot = new THREE.Group();
  spotPivot.position.set(0, 2.2, 0.8);
  const spot = new THREE.SpotLight(0xdcfce7, 3.2, 8, Math.PI / 6, 0.45, 1.4);
  spot.position.set(0, 0, 0);
  spot.target.position.set(0, -2.2, -0.8);
  spotPivot.add(spot, spot.target);

  group.add(ambient, screenGlow, spotPivot);

  return {
    group,
    description:
      'Surveillance — the institutional dread of being watched: a curved bank of phosphor-green CRT security monitors, tactile switcher console, panning dome camera, and sweeping searchlight.',
    background: 'radial-gradient(circle at 50% 40%, #122416 0%, #070908 62%, #000000 100%)',
    update(t, bounce = 0, spring = 0) {
      const sweep = Math.sin(t * 0.85);
      spotPivot.rotation.y = sweep * 0.55;
      eyePivot.rotation.y = sweep * 0.65;

      // Independent CRT phosphor flicker & scan pulse
      monitors.forEach((m) => {
        const pulse = 0.72 + Math.sin(t * 3.2 + m.phase) * 0.14 + Math.sin(t * 17 + m.phase) * 0.06;
        m.screen.material.emissiveIntensity = pulse;
      });
// Blinking REC LED & alert tally light
const blinkOn = Math.floor(t * 2) % 2 === 0;
recMat.color.setHex(blinkOn ? 0xff1e1e : 0x3b0707);
tallyLeds.forEach((led) => {
if (led.isAlert) {
led.mat.color.setHex(blinkOn ? 0xef4444 : 0x450a0a);
}
});
tallyButtons.forEach((b) => {
const active = Math.sin(t * 1.8 + b.phase) > 0.2;
b.mat.color.setHex(active ? b.baseHex : 0x1e293b);
});
group.scale.setScalar(1 + spring * 0.16);
},
dispose() {
disposables.forEach((d) => d.dispose?.());
},
};
}
