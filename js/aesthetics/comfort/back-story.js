// js/aesthetics/comfort/back-story.js
import * as THREE from 'three';

function createLinenTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#c8b6a6';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  for (let y = 0; y < canvas.height; y += 4) {
    ctx.fillStyle = y % 8 === 0 ? 'rgba(255, 250, 240, 0.08)' : 'rgba(90, 70, 55, 0.08)';
    ctx.fillRect(0, y, canvas.width, 2);
  }
  for (let x = 0; x < canvas.width; x += 4) {
    ctx.fillStyle = x % 8 === 0 ? 'rgba(255, 250, 240, 0.06)' : 'rgba(90, 70, 55, 0.06)';
    ctx.fillRect(x, 0, 2, canvas.height);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  return tex;
}

function createPolaroidTexture(topHex, botHex) {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 152;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#faf6ee';
  ctx.fillRect(0, 0, 128, 152);

  const grad = ctx.createLinearGradient(0, 10, 0, 114);
  grad.addColorStop(0, topHex);
  grad.addColorStop(1, botHex);
  ctx.fillStyle = grad;
  ctx.fillRect(10, 10, 108, 104);

  ctx.strokeStyle = 'rgba(74, 58, 46, 0.55)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(26, 133);
  ctx.bezierCurveTo(48, 129, 68, 137, 98, 132);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createBackStory() {
  const group = new THREE.Group();
  const disposables = [];
  const track = (x) => (disposables.push(x), x);

  // Lighting: Warm nostalgic lamp + soft window fill
  group.add(new THREE.AmbientLight(0x6e5a4f, 0.95));
  group.add(new THREE.HemisphereLight(0xffe8cc, 0x2c221e, 0.65));

  const lampGlow = new THREE.PointLight(0xffb36b, 4.2, 10, 1.3);
  lampGlow.position.set(1.0, 1.6, 0.85);
  group.add(lampGlow);

  const windowFill = new THREE.DirectionalLight(0xdbeafe, 0.85);
  windowFill.position.set(-3.5, 4.5, 2.5);
  group.add(windowFill);

  // Materials
  const floorMat = track(
    new THREE.MeshStandardMaterial({ map: track(createLinenTexture()), roughness: 0.88 })
  );
  const walnutMat = track(
    new THREE.MeshStandardMaterial({ color: 0x5c3d2e, roughness: 0.65, metalness: 0.05 })
  );
  const corkMat = track(
    new THREE.MeshStandardMaterial({ color: 0xa47551, roughness: 0.9 })
  );
  const brassMat = track(
    new THREE.MeshStandardMaterial({ color: 0xd4a359, roughness: 0.3, metalness: 0.85 })
  );
  const paperMat = track(
    new THREE.MeshStandardMaterial({ color: 0xf5ebe0, roughness: 0.82 })
  );
  const sageMat = track(
    new THREE.MeshStandardMaterial({ color: 0x6b705c, roughness: 0.78 })
  );
  const terraMat = track(
    new THREE.MeshStandardMaterial({ color: 0xa55844, roughness: 0.78 })
  );
  const ribbonMat = track(
    new THREE.MeshStandardMaterial({ color: 0x9e4747, roughness: 0.6 })
  );
  const shadeMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xffe5b4,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.85,
      roughness: 0.55,
      side: THREE.DoubleSide,
    })
  );

  // 1. Woven Linen Plinth Base
  const floor = new THREE.Mesh(
    track(new THREE.CylinderGeometry(2.6, 2.75, 0.2, 28)),
    floorMat
  );
  floor.position.y = 0.1;
  group.add(floor);
  const floorY = 0.2;

  // 2. Vintage Walnut Keepsake Desk
  const deskTop = new THREE.Mesh(
    track(new THREE.BoxGeometry(2.6, 0.1, 1.3)),
    walnutMat
  );
  deskTop.position.set(0, floorY + 0.7, -0.15);
  group.add(deskTop);

  const legGeo = track(new THREE.CylinderGeometry(0.045, 0.032, 0.7, 10));
  [
    [-1.15, -0.7],
    [1.15, -0.7],
    [-1.15, 0.4],
    [1.15, 0.4],
  ].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(legGeo, walnutMat);
    leg.position.set(lx, floorY + 0.35, lz);
    group.add(leg);
  });

  const deskY = floorY + 0.75;

  // 3. Cork Memory Board & Pinned Polaroids
  const boardGroup = new THREE.Group();
  boardGroup.position.set(-0.22, deskY + 0.64, -0.66);
  boardGroup.rotation.x = -0.06;

  boardGroup.add(new THREE.Mesh(track(new THREE.BoxGeometry(1.5, 1.0, 0.04)), corkMat));

  const hFrame = track(new THREE.BoxGeometry(1.6, 0.07, 0.07));
  const vFrame = track(new THREE.BoxGeometry(0.07, 1.08, 0.07));
  const topF = new THREE.Mesh(hFrame, walnutMat);
  topF.position.y = 0.5;
  const botF = new THREE.Mesh(hFrame, walnutMat);
  botF.position.y = -0.5;
  const leftF = new THREE.Mesh(vFrame, walnutMat);
  leftF.position.x = -0.76;
  const rightF = new THREE.Mesh(vFrame, walnutMat);
  rightF.position.x = 0.76;
  boardGroup.add(topF, botF, leftF, rightF);

  const cardGeo = track(new THREE.BoxGeometry(0.32, 0.38, 0.008));
  const pinGeo = track(new THREE.SphereGeometry(0.018, 8, 8));
  [
    { x: -0.42, y: 0.2, rot: 0.09, top: '#f6bd60', bot: '#f28482' },
    { x: 0.04, y: 0.22, rot: -0.06, top: '#84a59d', bot: '#f5cac3' },
    { x: 0.46, y: 0.16, rot: 0.05, top: '#b5838d', bot: '#ffb4a2' },
    { x: -0.2, y: -0.22, rot: -0.08, top: '#a8dadc', bot: '#f1faee' },
  ].forEach((p) => {
    const mat = track(
      new THREE.MeshStandardMaterial({ map: track(createPolaroidTexture(p.top, p.bot)), roughness: 0.6 })
    );
    const card = new THREE.Mesh(cardGeo, mat);
    card.position.set(p.x, p.y, 0.026);
    card.rotation.z = p.rot;

    const pin = new THREE.Mesh(pinGeo, brassMat);
    pin.position.set(p.x, p.y + 0.15, 0.036);
    boardGroup.add(card, pin);
  });

  group.add(boardGroup);

  // 4. Stacked Clothbound Scrapbooks (Left)
  function addScrapbook(x, y, z, w, h, d, rotY, coverMat) {
    const book = new THREE.Group();
    book.position.set(x, y, z);
    book.rotation.y = rotY;
    book.add(new THREE.Mesh(track(new THREE.BoxGeometry(w * 0.94, h * 0.8, d * 0.94)), paperMat));
    const coverGeo = track(new THREE.BoxGeometry(w, h * 0.12, d));
    const topC = new THREE.Mesh(coverGeo, coverMat);
    topC.position.y = h * 0.44;
    const botC = new THREE.Mesh(coverGeo, coverMat);
    botC.position.y = -h * 0.44;
    book.add(topC, botC);
    group.add(book);
  }

  addScrapbook(-0.82, deskY + 0.055, 0.08, 0.56, 0.11, 0.42, 0.18, sageMat);
  addScrapbook(-0.8, deskY + 0.155, 0.06, 0.48, 0.09, 0.36, -0.12, terraMat);

  // 5. Brass-Clasped Keepsake Box & Ribbon-Tied Letters (Center)
  const boxGroup = new THREE.Group();
  boxGroup.position.set(0.16, deskY, 0.14);
  boxGroup.rotation.y = -0.22;

  const boxBase = new THREE.Mesh(track(new THREE.BoxGeometry(0.46, 0.16, 0.34)), walnutMat);
  boxBase.position.y = 0.08;
  const boxLid = new THREE.Mesh(track(new THREE.BoxGeometry(0.48, 0.04, 0.36)), walnutMat);
  boxLid.position.y = 0.175;
  const clasp = new THREE.Mesh(track(new THREE.BoxGeometry(0.06, 0.05, 0.02)), brassMat);
  clasp.position.set(0, 0.15, 0.18);
  boxGroup.add(boxBase, boxLid, clasp);
  group.add(boxGroup);

  const letters = new THREE.Group();
  letters.position.set(-0.26, deskY + 0.032, 0.26);
  letters.rotation.y = 0.35;
  letters.add(
    new THREE.Mesh(track(new THREE.BoxGeometry(0.28, 0.06, 0.18)), paperMat),
    new THREE.Mesh(track(new THREE.BoxGeometry(0.29, 0.068, 0.03)), ribbonMat),
    new THREE.Mesh(track(new THREE.BoxGeometry(0.03, 0.068, 0.19)), ribbonMat)
  );
  group.add(letters);

  // 6. Vintage Brass Table Lamp (Right)
  const lampGroup = new THREE.Group();
  lampGroup.position.set(0.92, deskY, -0.18);

  const lampBase = new THREE.Mesh(track(new THREE.CylinderGeometry(0.14, 0.18, 0.05, 18)), brassMat);
  lampBase.position.y = 0.025;
  const lampStem = new THREE.Mesh(track(new THREE.CylinderGeometry(0.022, 0.028, 0.46, 12)), brassMat);
  lampStem.position.y = 0.27;
  const lampShade = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.15, 0.26, 0.26, 20, 1, true)),
    shadeMat
  );
  lampShade.position.y = 0.54;
  lampGroup.add(lampBase, lampStem, lampShade);
  group.add(lampGroup);

  return {
    group,
    background: 'radial-gradient(circle at 50% 40%, #463529 0%, #241a14 65%, #120c09 100%)',
    description:
      'Step into a quiet personal archive of nostalgia—where corkboards pinned with faded Polaroids, clothbound scrapbooks, ribbon-tied letters, and warm brass lamplight hold the stories that shaped you.',
    update(t = 0, bounce = 0, spring = 0) {
      const pulse = 1 + Math.sin(t * 2.2) * 0.04;
      lampGlow.intensity = 4.2 * pulse + bounce * 1.1;
      shadeMat.emissiveIntensity = 0.85 * pulse + bounce * 0.25;
      group.scale.setScalar(1 + spring * 0.16);
    },
    dispose() {
      disposables.forEach((d) => d.dispose?.());
    },
  };
}
