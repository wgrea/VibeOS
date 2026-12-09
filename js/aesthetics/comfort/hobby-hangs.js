// js/aesthetics/comfort/hobby-hangs.js
import * as THREE from 'three';

function createWoodGrainTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#c89d74';
  ctx.fillRect(0, 0, 256, 256);

  let seed = 5171;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let y = 0; y < 256; y += 3) {
    ctx.fillStyle = rand() > 0.5 ? 'rgba(120, 72, 36, 0.14)' : 'rgba(245, 222, 195, 0.12)';
    ctx.fillRect(0, y, 256, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  return tex;
}

function createCanvasArtTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 160;
  canvas.height = 200;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#fdf8f0';
  ctx.fillRect(0, 0, 160, 200);

  // Soft watercolor hills & sun
  ctx.fillStyle = '#f4a261';
  ctx.beginPath();
  ctx.arc(108, 56, 22, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#84a59d';
  ctx.beginPath();
  ctx.moveTo(12, 185);
  ctx.quadraticCurveTo(60, 95, 148, 155);
  ctx.lineTo(148, 185);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#e07a5f';
  ctx.beginPath();
  ctx.moveTo(12, 185);
  ctx.quadraticCurveTo(95, 115, 148, 185);
  ctx.closePath();
  ctx.fill();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createHobbyHangs() {
  const group = new THREE.Group();
  const disposables = [];
  const track = (x) => (disposables.push(x), x);

  // Lighting: Warm afternoon studio window + cozy lamp accent
  group.add(new THREE.AmbientLight(0x8c7365, 0.95));
  group.add(new THREE.HemisphereLight(0xfff5e4, 0x3b2820, 0.75));

  const sunLight = new THREE.DirectionalLight(0xffedd5, 1.9);
  sunLight.position.set(3.5, 5.5, 3.2);
  group.add(sunLight);

  const warmAccent = new THREE.PointLight(0xffb77a, 2.4, 9, 1.3);
  warmAccent.position.set(-1.1, 1.5, 0.9);
  group.add(warmAccent);

  // Materials
  const woodMat = track(
    new THREE.MeshStandardMaterial({ map: track(createWoodGrainTexture()), roughness: 0.65 })
  );
  const darkWoodMat = track(
    new THREE.MeshStandardMaterial({ color: 0x6f4e37, roughness: 0.7 })
  );
  const wickerMat = track(
    new THREE.MeshStandardMaterial({ color: 0xb68d63, roughness: 0.85 })
  );
  const terracottaYarn = track(
    new THREE.MeshStandardMaterial({ color: 0xe07a5f, roughness: 0.92 })
  );
  const sageYarn = track(
    new THREE.MeshStandardMaterial({ color: 0x81b29a, roughness: 0.92 })
  );
  const mustardYarn = track(
    new THREE.MeshStandardMaterial({ color: 0xf2cc8f, roughness: 0.92 })
  );
  const ceramicMat = track(
    new THREE.MeshStandardMaterial({ color: 0xf4f1de, roughness: 0.35 })
  );
  const cobaltMat = track(
    new THREE.MeshStandardMaterial({ color: 0x3d5a80, roughness: 0.4 })
  );
  const artMat = track(
    new THREE.MeshStandardMaterial({ map: track(createCanvasArtTexture()), roughness: 0.7 })
  );

  // 1. Craft Table Plinth Base
  const floor = new THREE.Mesh(
    track(new THREE.CylinderGeometry(2.6, 2.75, 0.2, 28)),
    woodMat
  );
  floor.position.y = 0.1;
  group.add(floor);
  const floorY = 0.2;

  // 2. Tabletop Wooden Easel & Painting (Back Center)
  const easelGroup = new THREE.Group();
  easelGroup.position.set(-0.15, floorY, -0.45);

  const postGeo = track(new THREE.BoxGeometry(0.05, 1.55, 0.05));
  const leftPost = new THREE.Mesh(postGeo, darkWoodMat);
  leftPost.position.set(-0.32, 0.76, 0.05);
  leftPost.rotation.set(-0.18, 0, -0.14);

  const rightPost = new THREE.Mesh(postGeo, darkWoodMat);
  rightPost.position.set(0.32, 0.76, 0.05);
  rightPost.rotation.set(-0.18, 0, 0.14);

  const backLeg = new THREE.Mesh(track(new THREE.BoxGeometry(0.05, 1.4, 0.05)), darkWoodMat);
  backLeg.position.set(0, 0.68, -0.32);
  backLeg.rotation.x = 0.34;

  const ledge = new THREE.Mesh(track(new THREE.BoxGeometry(0.95, 0.06, 0.12)), darkWoodMat);
  ledge.position.set(0, 0.56, 0.12);

  const canvasBoard = new THREE.Mesh(track(new THREE.BoxGeometry(0.76, 0.95, 0.04)), artMat);
  canvasBoard.position.set(0, 1.05, 0.02);
  canvasBoard.rotation.x = -0.18;

  easelGroup.add(leftPost, rightPost, backLeg, ledge, canvasBoard);
  group.add(easelGroup);

  // 3. Woven Yarn Basket & Knitting Needles (Front Left)
  const basketGroup = new THREE.Group();
  basketGroup.position.set(-0.88, floorY, 0.35);

  const basket = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.42, 0.32, 0.36, 20, 1, true)),
    wickerMat
  );
  basket.material.side = THREE.DoubleSide;
  basket.position.y = 0.18;

  const basketRim = new THREE.Mesh(
    track(new THREE.TorusGeometry(0.42, 0.028, 8, 22)),
    wickerMat
  );
  basketRim.rotation.x = Math.PI / 2;
  basketRim.position.y = 0.36;

  const ballGeo = track(new THREE.SphereGeometry(0.18, 16, 14));
  const ball1 = new THREE.Mesh(ballGeo, terracottaYarn);
  ball1.position.set(-0.1, 0.32, 0.05);
  const ball2 = new THREE.Mesh(ballGeo, sageYarn);
  ball2.position.set(0.12, 0.34, -0.06);
  const ball3 = new THREE.Mesh(ballGeo, mustardYarn);
  ball3.scale.setScalar(0.85);
  ball3.position.set(0.02, 0.44, 0.08);

  // Criss-crossed wooden knitting needles
  const needleGeo = track(new THREE.CylinderGeometry(0.012, 0.008, 0.72, 8));
  const needle1 = new THREE.Mesh(needleGeo, darkWoodMat);
  needle1.position.set(-0.04, 0.48, 0.06);
  needle1.rotation.set(0.25, 0.2, -0.45);

  const needle2 = new THREE.Mesh(needleGeo, darkWoodMat);
  needle2.position.set(0.06, 0.48, 0.04);
  needle2.rotation.set(-0.2, -0.1, 0.48);

  basketGroup.add(basket, basketRim, ball1, ball2, ball3, needle1, needle2);
  group.add(basketGroup);

  // 4. Ceramic Brush Crock & Paintbrushes (Front Right)
  const crockGroup = new THREE.Group();
  crockGroup.position.set(0.82, floorY, 0.25);

  const crock = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.16, 0.14, 0.34, 18)),
    cobaltMat
  );
  crock.position.y = 0.17;
  crockGroup.add(crock);

  [
    { x: -0.04, z: 0.02, rz: 0.16, rx: 0.1, mat: terracottaYarn },
    { x: 0.03, z: -0.03, rz: -0.18, rx: -0.08, mat: sageYarn },
    { x: 0.01, z: 0.04, rz: -0.06, rx: 0.18, mat: mustardYarn },
  ].forEach((b) => {
    const brush = new THREE.Group();
    brush.position.set(b.x, 0.32, b.z);
    brush.rotation.set(b.rx, 0, b.rz);

    const handle = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.014, 0.01, 0.42, 8)),
      darkWoodMat
    );
    const tip = new THREE.Mesh(track(new THREE.ConeGeometry(0.022, 0.07, 10)), b.mat);
    tip.position.y = 0.24;

    brush.add(handle, tip);
    crockGroup.add(brush);
  });

  group.add(crockGroup);

  // 5. Cozy Ceramic Tea Mug & Palette (Center Foreground)
  const mugGroup = new THREE.Group();
  mugGroup.position.set(0.28, floorY, 0.62);

  const mug = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.14, 0.13, 0.24, 18)),
    ceramicMat
  );
  mug.position.y = 0.12;

  const handle = new THREE.Mesh(
    track(new THREE.TorusGeometry(0.07, 0.018, 8, 16, Math.PI)),
    ceramicMat
  );
  handle.position.set(0.14, 0.12, 0);
  handle.rotation.z = -Math.PI / 2;

  mugGroup.add(mug, handle);
  group.add(mugGroup);

  return {
    group,
    background: 'radial-gradient(circle at 50% 42%, #4a352f 0%, #241915 65%, #120c0a 100%)',
    description:
      'Gather around an analog craft table—where chunky yarn baskets, tabletop watercolors, paint-dipped brushes, and warm mugs celebrate slow, screen-free creative hangouts.',
    update(t = 0, bounce = 0, spring = 0) {
      warmAccent.intensity = 2.4 + Math.sin(t * 2.1) * 0.2 + bounce * 0.9;
      needle1.rotation.z = -0.45 + Math.sin(t * 1.8) * 0.03;
      needle2.rotation.z = 0.48 - Math.sin(t * 1.8) * 0.03;
      group.scale.setScalar(1 + spring * 0.16);
    },
    dispose() {
      disposables.forEach((d) => d.dispose?.());
    },
  };
}
