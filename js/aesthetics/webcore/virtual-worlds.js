import * as THREE from 'three';

function createTileFloorTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  // Habbo / Webkinz / Club Penguin checkered isometric plaza
  const size = 32;
  for (let y = 0; y < 256; y += size) {
    for (let x = 0; x < 256; x += size) {
      const isEven = (x / size + y / size) % 2 === 0;
      ctx.fillStyle = isEven ? '#72efdd' : '#48bfe3';
      ctx.fillRect(x, y, size, size);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createChatBubbleTexture(time = 0) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 96;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, 256, 96);
  ctx.strokeStyle = '#111111';
  ctx.lineWidth = 8;
  ctx.strokeRect(4, 4, 248, 88);

  // Animated speech dots
  const activeDot = Math.floor(time * 3.5) % 3;
  [76, 128, 180].forEach((cx, idx) => {
    const hop = idx === activeDot ? -6 : 0;
    ctx.fillStyle = idx === activeDot ? '#0077b6' : '#111111';
    ctx.beginPath();
    ctx.arc(cx, 48 + hop, 10, 0, Math.PI * 2);
    ctx.fill();
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createVirtualWorlds({ camera, domElement, box } = {}) {
  const group = new THREE.Group();
  const disposables = [];
  const track = (x) => (disposables.push(x), x);

  // Lighting: bright daytime virtual hangout lighting
  group.add(new THREE.AmbientLight(0xffffff, 1.0));
  group.add(new THREE.HemisphereLight(0xbde0fe, 0x2a9d8f, 0.7));

  const sunLight = new THREE.DirectionalLight(0xffffff, 1.4);
  sunLight.position.set(4, 7, 4);
  group.add(sunLight);

  // Shared Materials
  const tileTex = track(createTileFloorTexture());
  const floorMat = track(new THREE.MeshStandardMaterial({ map: tileTex, roughness: 0.42 }));
  const wallMat = track(new THREE.MeshStandardMaterial({ color: 0xffd166, roughness: 0.55 }));
  const trimMat = track(new THREE.MeshStandardMaterial({ color: 0xef476f, roughness: 0.38 }));
  const windowGlassMat = track(new THREE.MeshBasicMaterial({ color: 0x90e0ef }));

  const penguinBlueMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x1d70b8,
      roughness: 0.32,
      metalness: 0.05,
    })
  );
  const bellyMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      roughness: 0.45,
    })
  );
  const beakFootMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xff9f1c,
      roughness: 0.38,
    })
  );
  const eyeMat = track(new THREE.MeshBasicMaterial({ color: 0x09090b }));
  const glintMat = track(new THREE.MeshBasicMaterial({ color: 0xffffff }));
  const propPoleMat = track(new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.3 }));

  let bubbleTex = track(createChatBubbleTexture(0));
  const bubbleMat = track(new THREE.MeshBasicMaterial({ map: bubbleTex }));

  // 1. Cutaway Isometric Room Diorama
  const roomGroup = new THREE.Group();
  roomGroup.rotation.y = Math.PI / 4;

  const floor = new THREE.Mesh(track(new THREE.BoxGeometry(2.8, 0.22, 2.8)), floorMat);
  floor.position.y = 0.25;

  const wallLeft = new THREE.Mesh(track(new THREE.BoxGeometry(0.18, 1.85, 2.8)), wallMat);
  wallLeft.position.set(-1.31, 1.15, 0);

  const wallBack = new THREE.Mesh(track(new THREE.BoxGeometry(2.8, 1.85, 0.18)), wallMat);
  wallBack.position.set(0, 1.15, -1.31);

  // Colorful room window on back wall
  const windowFrame = new THREE.Mesh(track(new THREE.BoxGeometry(0.95, 0.85, 0.22)), trimMat);
  windowFrame.position.set(0.2, 1.35, -1.3);
  const windowGlass = new THREE.Mesh(track(new THREE.PlaneGeometry(0.76, 0.66)), windowGlassMat);
  windowGlass.position.set(0.2, 1.35, -1.18);

  // 2. Blue Penguin Avatar Standing on Tile Floor
  const penguinGroup = new THREE.Group();
  penguinGroup.position.set(0.15, 0.36, 0.25);

  const penguinBodyRig = new THREE.Group();
  penguinGroup.add(penguinBodyRig);

  // Plump blue body + white front belly
  const body = new THREE.Mesh(track(new THREE.SphereGeometry(0.32, 20, 18)), penguinBlueMat);
  body.scale.set(0.96, 1.24, 0.92);
  body.position.y = 0.42;

  const belly = new THREE.Mesh(track(new THREE.SphereGeometry(0.24, 18, 16)), bellyMat);
  belly.scale.set(0.88, 1.12, 0.55);
  belly.position.set(0, 0.4, 0.17);

  // Penguin head
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.86, 0.02);

  const head = new THREE.Mesh(track(new THREE.SphereGeometry(0.24, 20, 18)), penguinBlueMat);
  head.scale.set(1.02, 0.96, 0.98);
  headGroup.add(head);

  // Eyes with tiny catchlights
  const eyeGeo = track(new THREE.SphereGeometry(0.032, 10, 10));
  const glintGeo = track(new THREE.SphereGeometry(0.011, 8, 8));

  const leftEye = new THREE.Mesh(eyeGeo, eyeMat);
  leftEye.position.set(-0.085, 0.04, 0.21);
  const leftGlint = new THREE.Mesh(glintGeo, glintMat);
  leftGlint.position.set(0.01, 0.01, 0.026);
  leftEye.add(leftGlint);

  const rightEye = new THREE.Mesh(eyeGeo, eyeMat);
  rightEye.position.set(0.085, 0.04, 0.21);
  const rightGlint = new THREE.Mesh(glintGeo, glintMat);
  rightGlint.position.set(0.01, 0.01, 0.026);
  rightEye.add(rightGlint);

  headGroup.add(leftEye, rightEye);

  // Orange beak
  const beak = new THREE.Mesh(track(new THREE.ConeGeometry(0.068, 0.16, 4)), beakFootMat);
  beak.rotation.x = Math.PI / 2;
  beak.scale.set(1.15, 1, 0.72);
  beak.position.set(0, -0.02, 0.28);
  headGroup.add(beak);

  // Propeller / Beanie Hat perched on head
  const capGroup = new THREE.Group();
  capGroup.position.set(0, 0.19, 0);

  const capDome = new THREE.Mesh(
    track(new THREE.SphereGeometry(0.245, 18, 12, 0, Math.PI * 2, 0, Math.PI / 2)),
    trimMat
  );
  capDome.scale.set(1.02, 0.78, 0.98);

  const propStem = new THREE.Mesh(track(new THREE.CylinderGeometry(0.016, 0.016, 0.1, 8)), propPoleMat);
  propStem.position.y = 0.21;

  const propellerBlade = new THREE.Mesh(track(new THREE.BoxGeometry(0.28, 0.018, 0.045)), beakFootMat);
  propellerBlade.position.y = 0.26;

  capGroup.add(capDome, propStem, propellerBlade);
  headGroup.add(capGroup);

  // Flippers
  const flipperGeo = track(new THREE.CapsuleGeometry(0.055, 0.24, 6, 12));
  const leftFlipper = new THREE.Mesh(flipperGeo, penguinBlueMat);
  leftFlipper.position.set(-0.34, 0.44, 0.02);
  leftFlipper.rotation.z = 0.38;

  const rightFlipper = new THREE.Mesh(flipperGeo, penguinBlueMat);
  rightFlipper.position.set(0.34, 0.44, 0.02);
  rightFlipper.rotation.z = -0.38;

  // Webbed feet
  const footGeo = track(new THREE.BoxGeometry(0.13, 0.045, 0.2));
  const leftFoot = new THREE.Mesh(footGeo, beakFootMat);
  leftFoot.position.set(-0.12, 0.03, 0.07);

  const rightFoot = new THREE.Mesh(footGeo, beakFootMat);
  rightFoot.position.set(0.12, 0.03, 0.07);

  penguinBodyRig.add(body, belly, headGroup, leftFlipper, rightFlipper, leftFoot, rightFoot);

  // Floating Chat Bubble Over Head
  const chatBubble = new THREE.Mesh(track(new THREE.BoxGeometry(0.95, 0.36, 0.05)), bubbleMat);
  chatBubble.position.set(0, 1.56, 0);
  chatBubble.rotation.y = -Math.PI / 4;

  penguinGroup.add(penguinBodyRig, chatBubble);
  roomGroup.add(floor, wallLeft, wallBack, windowFrame, windowGlass, penguinGroup);
  group.add(roomGroup);

  let lastBubbleStep = -1;

  return {
    group,
    background: 'radial-gradient(circle at 50% 40%, #1d4e68 0%, #0e2938 65%, #06131b 100%)',
    description:
      'Step into mid-2000s browser hangouts and isometric social rooms—where checkered tile plazas, blue penguin avatars, propeller caps, and bobbing pixel speech bubbles turned early web communities into playable spaces.',
    update(t = 0) {
      // Gentle penguin waddle and flipper motion
      penguinBodyRig.rotation.z = Math.sin(t * 3.2) * 0.06;
      penguinBodyRig.position.y = Math.abs(Math.sin(t * 3.2)) * 0.025;
      leftFlipper.rotation.z = 0.38 + Math.sin(t * 4.5) * 0.22;
      rightFlipper.rotation.z = -0.38 - Math.sin(t * 4.5) * 0.22;
      headGroup.rotation.y = Math.sin(t * 1.7) * 0.16;
      propellerBlade.rotation.y = t * 14;

      // Bobbing chat bubble
      chatBubble.position.y = 1.56 + Math.sin(t * 3) * 0.05;

      // Refresh speech dots periodically
      const step = Math.floor(t * 7);
      if (step !== lastBubbleStep) {
        lastBubbleStep = step;
        const nextTex = createChatBubbleTexture(t);
        bubbleMat.map = nextTex;
        bubbleMat.needsUpdate = true;
        bubbleTex.dispose();
        bubbleTex = nextTex;
      }
    },
    dispose() {
      disposables.forEach((d) => d.dispose?.());
    },
  };
}