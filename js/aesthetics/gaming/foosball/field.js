import * as THREE from 'three';

export const FIELD_CFG = {
  width: 7.2,       // Playable X span (-3.6 to +3.6)
  length: 12.8,     // Playable Z span (-6.4 to +6.4)
  goalWidth: 2.3,
  goalDepth: 0.9,
  goalHeight: 1.15,
  rodHeight: 0.62,
  ballRadius: 0.24,
  rods: [
    { id: 0, team: 'red',  z: -5.4, count: 1, spacing: 0 },
    { id: 1, team: 'red',  z: -3.9, count: 2, spacing: 2.2 },
    { id: 2, team: 'blue', z: -2.4, count: 3, spacing: 1.85 },
    { id: 3, team: 'red',  z: -0.8, count: 5, spacing: 1.15 },
    { id: 4, team: 'blue', z:  0.8, count: 5, spacing: 1.15 },
    { id: 5, team: 'red',  z:  2.4, count: 3, spacing: 1.85 },
    { id: 6, team: 'blue', z:  3.9, count: 2, spacing: 2.2 },
    { id: 7, team: 'blue', z:  5.4, count: 1, spacing: 0 },
  ],
};

function createStadiumPitchTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d');

  const stripes = 14;
  const stripeH = canvas.height / stripes;
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#22c55e' : '#4ade80';
    ctx.fillRect(0, i * stripeH, canvas.width, stripeH);
  }

  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 10;
  ctx.strokeRect(20, 20, canvas.width - 40, canvas.height - 40);

  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(68, 20);
  ctx.lineTo(68, canvas.height - 20);
  ctx.moveTo(canvas.width - 68, 20);
  ctx.lineTo(canvas.width - 68, canvas.height - 20);
  ctx.moveTo(20, canvas.height / 2);
  ctx.lineTo(canvas.width - 20, canvas.height / 2);

  const boxW = 240;
  const boxH = 145;
  ctx.strokeRect((canvas.width - boxW) / 2, 20, boxW, boxH);
  ctx.strokeRect((canvas.width - boxW) / 2, canvas.height - 20 - boxH, boxW, boxH);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(canvas.width / 2, canvas.height / 2, 68, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(canvas.width / 2, canvas.height / 2, 10, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createGoalMesh(zSign, disposables) {
  const goalGroup = new THREE.Group();
  const postMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.25 });
  const netMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    wireframe: true,
    transparent: true,
    opacity: 0.65,
  });

  const postGeo = new THREE.CylinderGeometry(0.08, 0.08, FIELD_CFG.goalHeight, 12);
  const crossbarGeo = new THREE.CylinderGeometry(0.08, 0.08, FIELD_CFG.goalWidth + 0.16, 12);
  crossbarGeo.rotateZ(Math.PI / 2);

  const leftPost = new THREE.Mesh(postGeo, postMat);
  leftPost.position.set(-FIELD_CFG.goalWidth / 2, FIELD_CFG.goalHeight / 2, 0);

  const rightPost = new THREE.Mesh(postGeo, postMat);
  rightPost.position.set(FIELD_CFG.goalWidth / 2, FIELD_CFG.goalHeight / 2, 0);

  const crossbar = new THREE.Mesh(crossbarGeo, postMat);
  crossbar.position.set(0, FIELD_CFG.goalHeight, 0);

  const netGeo = new THREE.BoxGeometry(FIELD_CFG.goalWidth, FIELD_CFG.goalHeight, FIELD_CFG.goalDepth, 8, 4, 4);
  const net = new THREE.Mesh(netGeo, netMat);
  net.position.set(0, FIELD_CFG.goalHeight / 2, zSign * (FIELD_CFG.goalDepth / 2));

  goalGroup.add(leftPost, rightPost, crossbar, net);
  goalGroup.position.z = zSign * (FIELD_CFG.length / 2);

  disposables.push(postMat, netMat, postGeo, crossbarGeo, netGeo);
  return goalGroup;
}

export function createFoosballField() {
  const root = new THREE.Group();
  const disposables = [];

  // 1. Base stadium outfield
  const surroundGeo = new THREE.PlaneGeometry(38, 42);
  const surroundMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.85 });
  const surround = new THREE.Mesh(surroundGeo, surroundMat);
  surround.rotation.x = -Math.PI / 2;
  surround.position.y = -0.03;
  root.add(surround);
  disposables.push(surroundGeo, surroundMat);

  // 2. Color-coded off-field touch control zones (Right = Blue Team Zone, Left = Red Team Zone)
  const sideZoneGeo = new THREE.PlaneGeometry(14, 42);
  const blueZoneMat = new THREE.MeshStandardMaterial({
    color: 0x0284c7,
    emissive: 0x0369a1,
    emissiveIntensity: 0.25,
    roughness: 0.7,
  });
  const redZoneMat = new THREE.MeshStandardMaterial({
    color: 0xe11d48,
    emissive: 0x9f1239,
    emissiveIntensity: 0.25,
    roughness: 0.7,
  });

  const blueSideZone = new THREE.Mesh(sideZoneGeo, blueZoneMat);
  blueSideZone.rotation.x = -Math.PI / 2;
  blueSideZone.position.set(FIELD_CFG.width / 2 + 7.1, -0.015, 0);

  const redSideZone = new THREE.Mesh(sideZoneGeo, redZoneMat);
  redSideZone.rotation.x = -Math.PI / 2;
  redSideZone.position.set(-(FIELD_CFG.width / 2 + 7.1), -0.015, 0);

  root.add(blueSideZone, redSideZone);
  disposables.push(sideZoneGeo, blueZoneMat, redZoneMat);

  // 3. Playable SNES Stadium Pitch
  const pitchTex = createStadiumPitchTexture();
  disposables.push(pitchTex);
  const pitchGeo = new THREE.PlaneGeometry(FIELD_CFG.width, FIELD_CFG.length);
  const pitchMat = new THREE.MeshStandardMaterial({
    map: pitchTex,
    roughness: 0.55,
    metalness: 0.05,
  });
  const pitch = new THREE.Mesh(pitchGeo, pitchMat);
  pitch.rotation.x = -Math.PI / 2;
  pitch.receiveShadow = true;
  root.add(pitch);
  disposables.push(pitchGeo, pitchMat);

  // 4. Color-matched Sideline Ad-Boards (Blue on right, Red on left)
  const boardBlueMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.35 });
  const boardRedMat = new THREE.MeshStandardMaterial({ color: 0xfb7185, roughness: 0.35 });
  const boardYellowMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.35 });
  const sideRailGeo = new THREE.BoxGeometry(0.22, 0.34, FIELD_CFG.length + 0.2);

  const rightRail = new THREE.Mesh(sideRailGeo, boardBlueMat);
  rightRail.position.set(FIELD_CFG.width / 2 + 0.11, 0.17, 0);

  const leftRail = new THREE.Mesh(sideRailGeo, boardRedMat);
  leftRail.position.set(-(FIELD_CFG.width / 2 + 0.11), 0.17, 0);
  root.add(rightRail, leftRail);

  const endSegW = (FIELD_CFG.width - FIELD_CFG.goalWidth) / 2;
  const endRailGeo = new THREE.BoxGeometry(endSegW, 0.34, 0.18);
  [-1, 1].forEach((zDir) => {
    [-1, 1].forEach((xDir) => {
      const seg = new THREE.Mesh(endRailGeo, boardYellowMat);
      seg.position.set(
        xDir * (FIELD_CFG.goalWidth / 2 + endSegW / 2),
        0.17,
        zDir * (FIELD_CFG.length / 2 + 0.09)
      );
      root.add(seg);
    });
  });
  disposables.push(boardBlueMat, boardRedMat, boardYellowMat, sideRailGeo, endRailGeo);

  // 5. 3D Goals & Corner Flags
  root.add(createGoalMesh(-1, disposables));
  root.add(createGoalMesh(1, disposables));

  // 6. Field Rods, Players & Active Row Turf Highlight Strips
  const rodGeo = new THREE.CylinderGeometry(0.045, 0.045, FIELD_CFG.width + 1.4, 12);
  rodGeo.rotateZ(Math.PI / 2);
  const rodMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    metalness: 0.85,
    roughness: 0.2,
    transparent: true,
    opacity: 0.78,
  });

  const bodyGeo = new THREE.BoxGeometry(0.36, 0.58, 0.24);
  const headGeo = new THREE.SphereGeometry(0.15, 12, 12);
  const footGeo = new THREE.BoxGeometry(0.3, 0.28, 0.3);

  const blueJersey = new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.3 });
  const redJersey = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.3 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xfde047, roughness: 0.4 });
  const laneGeo = new THREE.PlaneGeometry(FIELD_CFG.width - 0.1, 0.52);
  disposables.push(rodGeo, rodMat, bodyGeo, headGeo, footGeo, blueJersey, redJersey, skinMat, laneGeo);

  const rodInstances = FIELD_CFG.rods.map((cfg) => {
    const rodGroup = new THREE.Group();
    rodGroup.position.set(0, FIELD_CFG.rodHeight, cfg.z);

    const bar = new THREE.Mesh(rodGeo, rodMat);
    rodGroup.add(bar);

    const handleGeo = new THREE.CylinderGeometry(0.16, 0.16, 0.65, 14);
    handleGeo.rotateZ(Math.PI / 2);
    const handleMat = new THREE.MeshStandardMaterial({
      color: cfg.team === 'blue' ? 0x38bdf8 : 0xfb7185,
      emissive: cfg.team === 'blue' ? 0x0284c7 : 0xe11d48,
      emissiveIntensity: 0.15,
      roughness: 0.25,
    });
    const handle = new THREE.Mesh(handleGeo, handleMat);
    handle.position.x = cfg.team === 'blue' ? FIELD_CFG.width / 2 + 0.6 : -(FIELD_CFG.width / 2 + 0.6);
    rodGroup.add(handle);

    // Glowing lane highlight directly on the turf beneath the active row
    const laneMat = new THREE.MeshBasicMaterial({
      color: cfg.team === 'blue' ? 0x38bdf8 : 0xfb7185,
      transparent: true,
      opacity: 0.0,
    });
    const laneStrip = new THREE.Mesh(laneGeo, laneMat);
    laneStrip.rotation.x = -Math.PI / 2;
    laneStrip.position.set(0, 0.015, cfg.z);
    root.add(laneStrip);
    disposables.push(handleGeo, handleMat, laneMat);

    const playerOffsets = [];
    for (let i = 0; i < cfg.count; i++) {
      const offsetX = (i - (cfg.count - 1) / 2) * cfg.spacing;
      playerOffsets.push(offsetX);

      const player = new THREE.Group();
      player.position.x = offsetX;

      const torso = new THREE.Mesh(bodyGeo, cfg.team === 'blue' ? blueJersey : redJersey);
      torso.position.y = -0.1;
      torso.castShadow = true;

      const head = new THREE.Mesh(headGeo, skinMat);
      head.position.y = 0.3;

      const foot = new THREE.Mesh(footGeo, skinMat);
      foot.position.y = -0.44;

      player.add(torso, head, foot);
      rodGroup.add(player);
    }

    const maxSlide = Math.max(0.2, FIELD_CFG.width / 2 - 0.45 - ((cfg.count - 1) * cfg.spacing) / 2);
    root.add(rodGroup);

    return {
      ...cfg,
      group: rodGroup,
      handle,
      handleMat,
      laneMat,
      playerOffsets,
      maxSlide,
      slideX: 0,
      targetAngle: 0,
      kickAngle: 0,
      kickVel: 0,
      isHeld: false,
      active: false,
    };
  });

  // 7. Optic-yellow ball
const ballGeo = new THREE.SphereGeometry(FIELD_CFG.ballRadius, 20, 20);
const ballMat = new THREE.MeshStandardMaterial({
color: 0xd9f99d,
emissive: 0xa3e635,
emissiveIntensity: 0.35,
roughness: 0.35,
});
const ball = new THREE.Mesh(ballGeo, ballMat);
ball.position.set(0, FIELD_CFG.ballRadius, 0);
ball.castShadow = true;
root.add(ball);
disposables.push(ballGeo, ballMat);
return {
group: root,
rods: rodInstances,
ball,
setZoneMode(mode) {
// In 1P mode, dim Red's off-field zone so Blue's zone stands out clearly
blueZoneMat.emissiveIntensity = 0.32;
redZoneMat.emissiveIntensity = mode === '2P' ? 0.32 : 0.04;
redZoneMat.color.setHex(mode === '2P' ? 0xe11d48 : 0x166534);
},
setActiveRod(team, rodId) {
rodInstances.forEach((r) => {
if (r.team === team) {
const wasActive = r.active;
r.active = r.id === rodId;
r.handleMat.emissiveIntensity = r.active ? 1.35 : 0.12;
r.handle.scale.setScalar(r.active ? 1.3 : 1.0);
r.laneMat.opacity = r.active ? 0.34 : 0.0;
// When sliding onto a new rod, release the old rod so it returns smoothly to neutral
if (wasActive && !r.active) {
r.isHeld = false;
r.targetAngle = 0;
}
}
});
},
dispose() {
disposables.forEach((d) => d.dispose());
},
};
}