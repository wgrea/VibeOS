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
      const isEven = ((x / size) + (y / size)) % 2 === 0;
      ctx.fillStyle = isEven ? '#72efdd' : '#48bfe3';
      ctx.fillRect(x, y, size, size);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createChatBubbleTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 96;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, 256, 96);
  ctx.strokeStyle = '#111111';
  ctx.lineWidth = 8;
  ctx.strokeRect(4, 4, 248, 88);

  // Pixel-style speech dots
  ctx.fillStyle = '#111111';
  [76, 128, 180].forEach((cx) => {
    ctx.beginPath();
    ctx.arc(cx, 48, 10, 0, Math.PI * 2);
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
  const floorMat = track(new THREE.MeshStandardMaterial({ map: tileTex, roughness: 0.45 }));
  const wallMat = track(new THREE.MeshStandardMaterial({ color: 0xffd166, roughness: 0.55 }));
  const trimMat = track(new THREE.MeshStandardMaterial({ color: 0xef476f, roughness: 0.4 }));
  const bubbleTex = track(createChatBubbleTexture());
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
  const windowGlass = new THREE.Mesh(
    track(new THREE.PlaneGeometry(0.76, 0.66)),
    track(new THREE.MeshBasicMaterial({ color: 0x90e0ef }))
  );
  windowGlass.position.set(0.2, 1.35, -1.18);

  // 2. Stylized Low-Poly Avatar Standing on Tile Floor
  const avatarGroup = new THREE.Group();
  avatarGroup.position.set(0.15, 0.36, 0.25);

  const body = new THREE.Mesh(
    track(new THREE.CapsuleGeometry(0.26, 0.45, 8, 16)),
    track(new THREE.MeshStandardMaterial({ color: 0x3a86ff, roughness: 0.35 }))
  );
  body.position.y = 0.48;

  const head = new THREE.Mesh(
    track(new THREE.SphereGeometry(0.26, 18, 18)),
    track(new THREE.MeshStandardMaterial({ color: 0xffbe0b, roughness: 0.3 }))
  );
  head.position.y = 1.05;

  // Propeller / Beanie Hat
  const cap = new THREE.Mesh(track(new THREE.SphereGeometry(0.27, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2)), trimMat);
  cap.position.y = 1.07;

  // Floating Chat Bubble Over Head
  const chatBubble = new THREE.Mesh(track(new THREE.BoxGeometry(0.95, 0.36, 0.05)), bubbleMat);
  chatBubble.position.set(0, 1.65, 0);
  chatBubble.rotation.y = -Math.PI / 4;

  avatarGroup.add(body, head, cap, chatBubble);
  roomGroup.add(floor, wallLeft, wallBack, windowFrame, windowGlass, avatarGroup);
  group.add(roomGroup);

   return {
    group,
    background: 'radial-gradient(circle at 50% 40%, #1d4e68 0%, #0e2938 65%, #06131b 100%)',
    description:
      'Step into mid-2000s browser hangouts and isometric social rooms—where checkered tile plazas, customizable avatar rooms, propeller caps, and bobbing pixel speech bubbles turned early web communities into playable spaces.',
    update(t = 0) {
      chatBubble.position.y = 1.65 + Math.sin(t * 3) * 0.05;
    },
    dispose() {
      disposables.forEach((d) => d.dispose?.());
    },
  };
}
