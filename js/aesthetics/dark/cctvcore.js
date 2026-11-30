// js/aesthetics/dark/cctvcore.js
import * as THREE from 'three';

function makeCinderblockTex() {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#1d2b1d';
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = '#0d140d';
  ctx.lineWidth = 3;
  const bh = 32;
  const bw = 64;
  for (let row = 0; row < 8; row++) {
    const offset = (row % 2) * (bw / 2);
    for (let col = -1; col < 5; col++) {
      const shade = 26 + ((row * 19 + col * 37) % 14);
      ctx.fillStyle = `rgb(${shade}, ${shade + 14}, ${shade})`;
      ctx.fillRect(col * bw + offset + 2, row * bh + 2, bw - 4, bh - 4);
    }
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 2);
  return tex;
}

function makeLinoleumTex() {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const ctx = c.getContext('2d');

  ctx.fillStyle = '#182418';
  ctx.fillRect(0, 0, 256, 256);

  const size = 64;
  for (let y = 0; y < 256; y += size) {
    for (let x = 0; x < 256; x += size) {
      const alt = ((x / size + y / size) % 2) === 0;
      ctx.fillStyle = alt ? '#1f2e1f' : '#152015';
      ctx.fillRect(x + 1, y + 1, size - 2, size - 2);
    }
  }

  // Subtle floor scuffs
  ctx.fillStyle = 'rgba(10, 16, 10, 0.35)';
  ctx.beginPath();
  ctx.ellipse(110, 140, 38, 12, 0.4, 0, Math.PI * 2);
  ctx.fill();

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  return tex;
}

function makeHudOverlay() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 384;
  const ctx = c.getContext('2d');

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;

  function draw(elapsedSeconds, blinkOn) {
    ctx.clearRect(0, 0, 512, 384);

    // Subtle full-screen CRT scanlines
    ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
    for (let y = 0; y < 384; y += 4) {
      ctx.fillRect(0, y, 512, 1.5);
    }

    // Drifting VHS horizontal tracking bar
    const trackY = ((elapsedSeconds * 55) % 420) - 20;
    ctx.fillStyle = 'rgba(134, 239, 172, 0.08)';
    ctx.fillRect(0, trackY, 512, 14);

    // Outer viewfinder corner brackets
    ctx.strokeStyle = 'rgba(134, 239, 172, 0.78)';
    ctx.lineWidth = 3;
    const pad = 20;
    const len = 28;
    [
      [pad, pad, 1, 1],
      [512 - pad, pad, -1, 1],
      [pad, 384 - pad, 1, -1],
      [512 - pad, 384 - pad, -1, -1],
    ].forEach(([x, y, dx, dy]) => {
      ctx.beginPath();
      ctx.moveTo(x + dx * len, y);
      ctx.lineTo(x, y);
      ctx.lineTo(x, y + dy * len);
      ctx.stroke();
    });

    // Center crosshair reticle
    ctx.strokeStyle = 'rgba(134, 239, 172, 0.35)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(244, 192);
    ctx.lineTo(268, 192);
    ctx.moveTo(256, 180);
    ctx.lineTo(256, 204);
    ctx.stroke();

    // Top-left REC tally badge
    ctx.fillStyle = blinkOn ? '#ff2a2a' : '#450a0a';
    ctx.beginPath();
    ctx.arc(46, 44, 7, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#dcfce7';
    ctx.font = 'bold 18px monospace';
    ctx.fillText('REC', 62, 50);

    // Top-right signal / IR mode readout
    ctx.fillStyle = 'rgba(134, 239, 172, 0.85)';
    ctx.font = '14px monospace';
    ctx.fillText('IR NIGHT-VISION // 24FPS', 284, 48);

    // Bottom dark timestamp bar
    ctx.fillStyle = 'rgba(0, 0, 0, 0.72)';
    ctx.fillRect(28, 326, 456, 32);

    const totalSec = 2 * 3600 + 14 * 60 + 37 + Math.floor(elapsedSeconds);
    const hh = String(Math.floor(totalSec / 3600) % 24).padStart(2, '0');
    const mm = String(Math.floor((totalSec % 3600) / 60)).padStart(2, '0');
    const ss = String(totalSec % 60).padStart(2, '0');

    ctx.fillStyle = '#86efac';
    ctx.font = 'bold 17px monospace';
    ctx.fillText(`CAM 04  //  ${hh}:${mm}:${ss}`, 40, 347);
    ctx.fillText('BASEMENT WING B', 320, 347);

    tex.needsUpdate = true;
  }

  draw(0, true);
  return { tex, draw };
}

export function createCCTVcore({ camera, domElement, box } = {}) {
  const group = new THREE.Group();
  group.name = 'cctv';

  const disposables = [];
  const track = (item) => (disposables.push(item), item);

  // Materials
  const floorMat = track(
    new THREE.MeshStandardMaterial({
      map: track(makeLinoleumTex()),
      roughness: 0.72,
      metalness: 0.1,
    })
  );

  const wallMat = track(
    new THREE.MeshStandardMaterial({
      map: track(makeCinderblockTex()),
      roughness: 0.92,
    })
  );

  const doorMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x162216,
      roughness: 0.65,
      metalness: 0.35,
    })
  );

  const metalMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x263526,
      roughness: 0.45,
      metalness: 0.7,
    })
  );

  const chairVinylMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x1c261c,
      roughness: 0.78,
    })
  );

  const exitSignMat = track(
    new THREE.MeshBasicMaterial({
      color: 0x4ade80,
    })
  );

  const tubeMat = track(
    new THREE.MeshBasicMaterial({
      color: 0xdcfce7,
    })
  );

  // 1. Liminal Cinderblock Room Corner (Floor + Back & Left Walls)
  const roomGroup = new THREE.Group();

  const floor = new THREE.Mesh(track(new THREE.PlaneGeometry(2.8, 2.8)), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.65;

  const backWall = new THREE.Mesh(track(new THREE.BoxGeometry(2.8, 1.75, 0.08)), wallMat);
  backWall.position.set(0, 0.22, -1.36);

  const leftWall = new THREE.Mesh(track(new THREE.BoxGeometry(0.08, 1.75, 2.8)), wallMat);
  leftWall.position.set(-1.36, 0.22, 0);

  // Heavy Steel Security Door + Glowing EXIT Sign on Back Wall
  const doorFrame = new THREE.Mesh(track(new THREE.BoxGeometry(0.76, 1.38, 0.06)), metalMat);
  doorFrame.position.set(-0.55, 0.04, -1.31);
  const doorSlab = new THREE.Mesh(track(new THREE.BoxGeometry(0.66, 1.32, 0.05)), doorMat);
  doorSlab.position.set(-0.55, 0.02, -1.29);
  const handle = new THREE.Mesh(track(new THREE.BoxGeometry(0.08, 0.025, 0.05)), metalMat);
  handle.position.set(-0.3, -0.02, -1.25);

  const exitBox = new THREE.Mesh(track(new THREE.BoxGeometry(0.32, 0.11, 0.06)), metalMat);
  exitBox.position.set(-0.55, 0.84, -1.29);
  const exitFace = new THREE.Mesh(track(new THREE.PlaneGeometry(0.28, 0.075)), exitSignMat);
  exitFace.position.set(-0.55, 0.84, -1.258);

  // Overhead Flickering Fluorescent Fixture
  const fixtureHousing = new THREE.Mesh(track(new THREE.BoxGeometry(1.1, 0.05, 0.16)), metalMat);
  fixtureHousing.position.set(0.15, 1.04, -0.35);
  const fixtureTube = new THREE.Mesh(track(new THREE.CylinderGeometry(0.018, 0.018, 1.0, 10)), tubeMat);
  fixtureTube.rotation.z = Math.PI / 2;
  fixtureTube.position.set(0.15, 1.0, -0.35);

  roomGroup.add(
    floor,
    backWall,
    leftWall,
    doorFrame,
    doorSlab,
    handle,
    exitBox,
    exitFace,
    fixtureHousing,
    fixtureTube
  );

  // 2. Tubular Metal Folding Chair (Found-Footage Scale Anchor)
  const chair = new THREE.Group();
  chair.position.set(0.38, -0.65, -0.15);
  chair.rotation.y = -0.42;

  const seat = new THREE.Mesh(track(new THREE.BoxGeometry(0.38, 0.04, 0.36)), chairVinylMat);
  seat.position.y = 0.36;

  const backRest = new THREE.Mesh(track(new THREE.BoxGeometry(0.38, 0.22, 0.04)), chairVinylMat);
  backRest.position.set(0, 0.68, -0.17);
  backRest.rotation.x = -0.08;

  const legGeo = track(new THREE.CylinderGeometry(0.014, 0.014, 0.36, 8));
  [
    [-0.16, 0.18, 0.15],
    [0.16, 0.18, 0.15],
  ].forEach(([lx, ly, lz]) => {
    const leg = new THREE.Mesh(legGeo, metalMat);
    leg.position.set(lx, ly, lz);
    chair.add(leg);
  });

  const backPostGeo = track(new THREE.CylinderGeometry(0.014, 0.014, 0.78, 8));
  [-0.17, 0.17].forEach((bx) => {
    const post = new THREE.Mesh(backPostGeo, metalMat);
    post.position.set(bx, 0.39, -0.16);
    chair.add(post);
  });

  roomGroup.add(chair);
  group.add(roomGroup);

  // 3. Night-Vision IR Lighting
  const nvLight = new THREE.PointLight(0x4ade80, 2.6, 8, 1.3);
  nvLight.position.set(-0.3, 0.92, 0.45);
  const ambient = new THREE.AmbientLight(0x14331a, 0.7);
  group.add(nvLight, ambient);

  // 4. Floating Found-Footage Camcorder HUD Overlay (Live Ticking Timestamp + Scanlines)
  const hud = makeHudOverlay();
  track(hud.tex);
  const hudPlane = new THREE.Mesh(
    track(new THREE.PlaneGeometry(2.55, 1.9)),
    track(
      new THREE.MeshBasicMaterial({
        map: hud.tex,
        transparent: true,
        depthWrite: false,
      })
    )
  );
  hudPlane.position.set(0, 0.08, 0.78);
  group.add(hudPlane);

  let lastSecond = -1;

  return {
    group,
    description:
      'CCTV Core — found-footage liminal horror: high-contrast IR night-vision green, cinderblock basement hallway, flickering fluorescent tube, empty folding chair, and a live ticking camcorder HUD.',
    background: 'radial-gradient(circle at 50% 45%, #143018 0%, #071209 62%, #000000 100%)',
    update(t, bounce = 0, spring = 0) {
      const blinkOn = Math.floor(t * 2) % 2 === 0;
      const currentSecond = Math.floor(t);

      // Update live timestamp & tracking bar smoothly
      if (currentSecond !== lastSecond || Math.floor(t * 15) % 2 === 0) {
        lastSecond = currentSecond;
        hud.draw(t, blinkOn);
      }

      // Occasional fluorescent light buzz / voltage dip
      const buzz = Math.sin(t * 23) > 0.93 ? 0.45 : 1.0;
      nvLight.intensity = 2.5 * buzz;
      tubeMat.color.setHex(buzz < 1 ? 0x4ade80 : 0xdcfce7);

      // Subtle unstable wall-mount micro-jitter
      roomGroup.position.x = Math.sin(t * 0.7) * 0.005;
      roomGroup.position.y = Math.cos(t * 1.1) * 0.005;

      // Keep HUD billboard facing camera gently
if (camera) {
hudPlane.lookAt(camera.position);
}
group.scale.setScalar(1 + spring * 0.16);
},
dispose() {
disposables.forEach((d) => d.dispose?.());
},
};
}