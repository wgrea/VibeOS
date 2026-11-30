// js/aesthetics/dark/emo.js
import * as THREE from 'three';

function makeCheckerTex(darkHex = '#09090b', lightHex = '#a855f7', squares = 8) {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const ctx = c.getContext('2d');

  const size = 256 / squares;
  for (let y = 0; y < squares; y++) {
    for (let x = 0; x < squares; x++) {
      ctx.fillStyle = (x + y) % 2 === 0 ? darkHex : lightHex;
      ctx.fillRect(x * size, y * size, size, size);
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function makeDarkWoodTex() {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#111015';
  ctx.fillRect(0, 0, 256, 256);

  const plankH = 32;
  for (let row = 0; row < 8; row++) {
    const shade = 16 + ((row * 13) % 10);
    ctx.fillStyle = `rgb(${shade}, ${shade - 1}, ${shade + 6})`;
    ctx.fillRect(0, row * plankH + 1, 256, plankH - 2);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  return tex;
}

function makeAlbumPosterTex(bgHex, accentHex, titleText, subText) {
  const c = document.createElement('canvas');
  c.width = 160;
  c.height = 200;
  const ctx = c.getContext('2d');

  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, 160, 200);

  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 4;
  ctx.strokeRect(10, 10, 140, 180);

  // Minimalist geometric heart emblem
  ctx.fillStyle = accentHex;
  ctx.beginPath();
  ctx.arc(68, 76, 18, 0, Math.PI * 2);
  ctx.arc(92, 76, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(51, 82);
  ctx.lineTo(109, 82);
  ctx.lineTo(80, 118);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#f4f4f5';
  ctx.font = 'bold 14px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(titleText, 80, 152);

  ctx.fillStyle = '#a1a1aa';
  ctx.font = '10px monospace';
  ctx.fillText(subText, 80, 170);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeMonitorUiTex() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 160;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#09090b';
  ctx.fillRect(0, 0, 256, 160);

  // Sleek dark music player UI
  ctx.fillStyle = '#14121b';
  ctx.fillRect(12, 12, 232, 136);

  ctx.fillStyle = '#9333ea';
  ctx.fillRect(24, 26, 44, 44);

  ctx.fillStyle = '#f4f4f5';
  ctx.font = 'bold 12px sans-serif';
  ctx.fillText('MIDNIGHT DEMO.WAV', 80, 42);
  ctx.fillStyle = '#4ade80';
  ctx.font = '10px monospace';
  ctx.fillText('02:41 / 03:58  ♥', 80, 60);

  // Toxic green & purple audio waveform bars
  for (let x = 24; x < 232; x += 6) {
    const h = 8 + ((x * 29) % 38);
    ctx.fillStyle = x < 140 ? '#22c55e' : '#581c87';
    ctx.fillRect(x, 112 - h / 2, 3, h);
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createEmo() {
  const group = new THREE.Group();
  const disposables = [];
  const track = (x) => (disposables.push(x), x);

  // Materials (Black, Toxic Green & Ultraviolet Purple)
  const floorMat = track(
    new THREE.MeshStandardMaterial({
      map: track(makeDarkWoodTex()),
      roughness: 0.65,
      metalness: 0.1,
    })
  );

  const wallMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x13111a,
      roughness: 0.85,
    })
  );

  const matteBlackMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x09090b,
      roughness: 0.55,
      metalness: 0.25,
    })
  );

  const checkerMat = track(
    new THREE.MeshStandardMaterial({
      map: track(makeCheckerTex('#09090b', '#9333ea', 8)),
      roughness: 0.82,
    })
  );

  const rugCheckerMat = track(
    new THREE.MeshStandardMaterial({
      map: track(makeCheckerTex('#09090b', '#22c55e', 10)),
      roughness: 0.9,
    })
  );

  const purpleFabricMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x581c87,
      roughness: 0.85,
    })
  );

  const toxicGreenFabricMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x15803d,
      roughness: 0.85,
    })
  );

  const greenNeonMat = track(
    new THREE.MeshBasicMaterial({
      color: 0x4ade80,
    })
  );

  const purpleNeonMat = track(
    new THREE.MeshBasicMaterial({
      color: 0xc084fc,
    })
  );

  const chromeMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xf1f5f9,
      metalness: 0.92,
      roughness: 0.16,
    })
  );

  const darkSheetMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x1e1b2e,
      roughness: 0.75,
    })
  );

  // 1. Modern Charcoal-Purple Bedroom Corner & Green/Black Checkered Rug
  const room = new THREE.Group();

  const floor = new THREE.Mesh(track(new THREE.PlaneGeometry(2.7, 2.7)), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.68;

  const rug = new THREE.Mesh(track(new THREE.PlaneGeometry(1.55, 1.25)), rugCheckerMat);
  rug.rotation.x = -Math.PI / 2;
  rug.position.set(0.22, -0.676, 0.2);

  const backWall = new THREE.Mesh(track(new THREE.BoxGeometry(2.7, 1.72, 0.08)), wallMat);
  backWall.position.set(0, 0.18, -1.3);

  const leftWall = new THREE.Mesh(track(new THREE.BoxGeometry(0.08, 1.72, 2.7)), wallMat);
  leftWall.position.set(-1.3, 0.18, 0);

  // Dual-tone Purple & Green LED cove strips along ceiling edge
  const coveStripBack = new THREE.Mesh(track(new THREE.BoxGeometry(2.62, 0.025, 0.025)), purpleNeonMat);
  coveStripBack.position.set(0, 1.0, -1.25);
  const coveStripLeft = new THREE.Mesh(track(new THREE.BoxGeometry(0.025, 0.025, 2.62)), greenNeonMat);
  coveStripLeft.position.set(-1.25, 1.0, 0);

  room.add(floor, rug, backWall, leftWall, coveStripBack, coveStripLeft);

  // 2. Modern Low-Profile Platform Bed with Purple/Black Checkerboard Duvet & Green Throw
  const bed = new THREE.Group();
  bed.position.set(-0.62, -0.68, -0.56);

  const headboard = new THREE.Mesh(track(new THREE.BoxGeometry(1.08, 0.68, 0.07)), matteBlackMat);
  headboard.position.set(0, 0.34, -0.62);

  const bedFrame = new THREE.Mesh(track(new THREE.BoxGeometry(1.08, 0.16, 1.32)), matteBlackMat);
  bedFrame.position.y = 0.08;

  const mattress = new THREE.Mesh(track(new THREE.BoxGeometry(1.0, 0.14, 1.24)), darkSheetMat);
  mattress.position.y = 0.22;

  const checkerDuvet = new THREE.Mesh(track(new THREE.BoxGeometry(1.03, 0.11, 0.86)), checkerMat);
  checkerDuvet.position.set(0, 0.25, 0.18);

  const greenThrow = new THREE.Mesh(track(new THREE.BoxGeometry(1.05, 0.12, 0.32)), toxicGreenFabricMat);
  greenThrow.position.set(0, 0.255, 0.42);

  // Black & purple accent pillows
  [-0.24, 0.24].forEach((px, idx) => {
    const pillow = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.42, 0.11, 0.24)),
      idx === 0 ? matteBlackMat : purpleFabricMat
    );
    pillow.position.set(px, 0.33, -0.44);
    pillow.rotation.x = 0.18;
    bed.add(pillow);
  });

  bed.add(headboard, bedFrame, mattress, checkerDuvet, greenThrow);
  room.add(bed);

  // 3. Glowing Toxic-Green LED Heart Wall Sign Above Bed
  const heartShape = new THREE.Shape();
  heartShape.moveTo(0, 0.09);
  heartShape.bezierCurveTo(0, 0.09, -0.02, 0.17, -0.11, 0.17);
  heartShape.bezierCurveTo(-0.22, 0.17, -0.22, 0.03, -0.22, 0.03);
  heartShape.bezierCurveTo(-0.22, -0.06, -0.13, -0.14, 0, -0.22);
  heartShape.bezierCurveTo(0.13, -0.14, 0.22, -0.06, 0.22, 0.03);
  heartShape.bezierCurveTo(0.22, 0.03, 0.22, 0.17, 0.11, 0.17);
  heartShape.bezierCurveTo(0.04, 0.17, 0, 0.09, 0, 0.09);

  const neonHeartGeo = track(
    new THREE.ExtrudeGeometry(heartShape, { depth: 0.02, bevelEnabled: false })
  );
  neonHeartGeo.center();

  const neonHeart = new THREE.Mesh(neonHeartGeo, greenNeonMat);
  neonHeart.position.set(-0.62, 0.46, -1.24);
  room.add(neonHeart);

  // 4. Floating Wall Shelves, Vinyl Sleeves, Pyramid-Studded Cuffs & Framed Art
  const shelf1 = new THREE.Mesh(track(new THREE.BoxGeometry(0.95, 0.035, 0.2)), matteBlackMat);
  shelf1.position.set(0.56, 0.48, -1.16);
  room.add(shelf1);

  const cuff = new THREE.Group();
  cuff.position.set(0.32, 0.56, -1.14);
  const cuffRing = new THREE.Mesh(track(new THREE.TorusGeometry(0.065, 0.016, 10, 24)), matteBlackMat);
  cuff.add(cuffRing);
  const miniStudGeo = track(new THREE.ConeGeometry(0.014, 0.026, 4));
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const s = new THREE.Mesh(miniStudGeo, chromeMat);
    s.position.set(Math.cos(a) * 0.082, Math.sin(a) * 0.082, 0);
    s.rotation.z = a - Math.PI / 2;
    cuff.add(s);
  }
  room.add(cuff);

  // Leaning vinyl records on shelf
  [0.62, 0.76].forEach((vx, idx) => {
    const sleeve = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.22, 0.22, 0.012)),
      idx === 0 ? purpleFabricMat : checkerMat
    );
    sleeve.position.set(vx, 0.6, -1.17);
    sleeve.rotation.x = -0.14;
    room.add(sleeve);
  });

  // Framed Green & Purple Alt Posters on Left Wall
  const leftPosters = [
    { z: -0.62, y: 0.44, bg: '#09090b', acc: '#22c55e', t1: 'TOXIC HEART', t2: '2006 // REISSUE' },
    { z: 0.05, y: 0.44, bg: '#14101f', acc: '#a855f7', t1: 'BLACK PARADE', t2: 'NIGHT EDITION' },
  ];
  leftPosters.forEach((p) => {
    const frame = new THREE.Mesh(track(new THREE.BoxGeometry(0.03, 0.46, 0.36)), matteBlackMat);
    frame.position.set(-1.25, p.y, p.z);
    const art = new THREE.Mesh(
      track(new THREE.PlaneGeometry(0.31, 0.41)),
      track(
        new THREE.MeshStandardMaterial({
          map: track(makeAlbumPosterTex(p.bg, p.acc, p.t1, p.t2)),
          roughness: 0.65,
        })
      )
    );
    art.rotation.y = Math.PI / 2;
    art.position.set(-1.233, p.y, p.z);
    room.add(frame, art);
  });

  // 5. Modern Studio / Gaming Desk + Electric Guitar on Stand (Right Side)
const desk = new THREE.Group();
desk.position.set(0.58, -0.68, -0.88);
const deskTop = new THREE.Mesh(track(new THREE.BoxGeometry(1.05, 0.045, 0.54)), matteBlackMat);
deskTop.position.y = 0.52;
const deskTrim = new THREE.Mesh(track(new THREE.BoxGeometry(1.05, 0.015, 0.02)), greenNeonMat);
deskTrim.position.set(0, 0.52, 0.272);
[-0.46, 0.46].forEach((lx) => {
const leg = new THREE.Mesh(track(new THREE.BoxGeometry(0.045, 0.52, 0.48)), matteBlackMat);
leg.position.set(lx, 0.26, 0);
desk.add(leg);
});
// Sleek Widescreen Monitor + Studio Speakers
const monBezel = new THREE.Mesh(track(new THREE.BoxGeometry(0.56, 0.34, 0.03)), matteBlackMat);
monBezel.position.set(-0.08, 0.78, -0.08);
const monScreen = new THREE.Mesh(
track(new THREE.PlaneGeometry(0.52, 0.3)),
track(new THREE.MeshBasicMaterial({ map: track(makeMonitorUiTex()) }))
);
monScreen.position.set(-0.08, 0.78, -0.063);
const monStand = new THREE.Mesh(track(new THREE.BoxGeometry(0.08, 0.12, 0.08)), chromeMat);
monStand.position.set(-0.08, 0.58, -0.1);
[-0.42, 0.26].forEach((sx) => {
const speaker = new THREE.Mesh(track(new THREE.BoxGeometry(0.12, 0.2, 0.14)), matteBlackMat);
speaker.position.set(sx, 0.64, -0.06);
const woofer = new THREE.Mesh(track(new THREE.CylinderGeometry(0.035, 0.035, 0.01, 14)), purpleFabricMat);
woofer.rotation.x = Math.PI / 2;
woofer.position.set(sx, 0.61, 0.012);
desk.add(speaker, woofer);
});
desk.add(deskTop, deskTrim, monBezel, monScreen, monStand);
room.add(desk);
// Sleek Black & Purple Electric Guitar on Floor Stand (Right Foreground)
const guitar = new THREE.Group();
guitar.position.set(0.95, -0.32, -0.15);
guitar.rotation.set(-0.16, -0.45, 0.12);
const gBody = new THREE.Mesh(track(new THREE.BoxGeometry(0.28, 0.38, 0.042)), matteBlackMat);
const gPickguard = new THREE.Mesh(track(new THREE.BoxGeometry(0.19, 0.26, 0.046)), purpleFabricMat);
gPickguard.position.set(0.02, -0.02, 0.002);
const gNeck = new THREE.Mesh(track(new THREE.BoxGeometry(0.05, 0.54, 0.028)), matteBlackMat);
gNeck.position.y = 0.42;
const gHead = new THREE.Mesh(track(new THREE.BoxGeometry(0.08, 0.14, 0.028)), toxicGreenFabricMat);
gHead.position.set(0.01, 0.73, 0);
guitar.add(gBody, gPickguard, gNeck, gHead);
room.add(guitar);
group.add(room);
// 6. Toxic Green + Ultraviolet Purple Lighting
const ambient = new THREE.AmbientLight(0x272038, 0.8);
const greenNeonLight = new THREE.PointLight(0x4ade80, 3.0, 6, 1.4);
greenNeonLight.position.set(-0.55, 0.42, -0.85);
const purpleGlowLight = new THREE.PointLight(0xa855f7, 2.2, 4.5, 1.4);
purpleGlowLight.position.set(0.45, 0.25, -0.65);
const rimLight = new THREE.DirectionalLight(0xd8b4fe, 0.9);
rimLight.position.set(2.5, 3.0, 2.5);
group.add(ambient, greenNeonLight, purpleGlowLight, rimLight);
return {
group,
description:
'A sleek modern emo bedroom in black, toxic green, and ultraviolet purple — matte-black walls with dual neon cove lighting, a glowing green LED heart sign over purple-and-black checkerboard bedding, pyramid-studded cuffs, an electric guitar, and a dark studio desk.',
background: 'radial-gradient(circle at 50% 35%, #3b0764 0%, #064e3b 52%, #09090b 100%)',
update(t, bounce = 0, spring = 0) {
// Subtle heartbeat pulse on the toxic-green neon heart sign
const pulse = 1 + Math.pow(Math.sin(t * 3.0), 4) * 0.08;
neonHeart.scale.setScalar(pulse);
greenNeonLight.intensity = 2.8 + Math.pow(Math.sin(t * 3.0), 4) * 0.85 + bounce * 0.6;
// Gentle room breathing & sway
room.rotation.y = Math.sin(t * 0.28) * 0.05;
group.scale.setScalar(1 + spring * 0.16);
},
dispose() {
disposables.forEach((d) => d.dispose?.());
},
};
}