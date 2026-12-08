import * as THREE from 'three';

function createMulchTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#582f0e';
  ctx.fillRect(0, 0, 256, 256);

  // Subtle woodchip / bark speckles
  for (let i = 0; i < 480; i++) {
    const x = (i * 71 + 13) % 256;
    const y = (i * 139 + 29) % 256;
    ctx.fillStyle = i % 3 === 0 ? '#7f4f24' : i % 3 === 1 ? '#3b1f08' : '#6f4518';
    ctx.fillRect(x, y, 3, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  return tex;
}

export function createEmptyPlayground({ camera, domElement, box } = {}) {
  const group = new THREE.Group();
  const disposables = [];
  const track = (x) => (disposables.push(x), x);

  // Lighting: overcast dusk twilight
  group.add(new THREE.AmbientLight(0x8d99ae, 0.95));
  group.add(new THREE.HemisphereLight(0x90e0ef, 0x3d405b, 0.7));

  const duskLight = new THREE.DirectionalLight(0xffd6a5, 1.15);
  duskLight.position.set(-4, 5, 3);
  group.add(duskLight);

  const mulchTex = track(createMulchTexture());
  const mulchMat = track(new THREE.MeshStandardMaterial({ map: mulchTex, roughness: 0.95 }));
  const redPipeMat = track(new THREE.MeshStandardMaterial({ color: 0xd62828, roughness: 0.45 }));
  const yellowSlideMat = track(new THREE.MeshStandardMaterial({ color: 0xfcbf49, roughness: 0.35 }));
  const blueMat = track(new THREE.MeshStandardMaterial({ color: 0x0077b6, roughness: 0.45 }));
  const chainMat = track(
    new THREE.MeshStandardMaterial({ color: 0xadb5bd, metalness: 0.85, roughness: 0.3 })
  );

  // 1. Woodchip / Rubber Playground Ground
  const ground = new THREE.Mesh(track(new THREE.BoxGeometry(5.0, 0.16, 4.0)), mulchMat);
  ground.position.y = 0.08;
  group.add(ground);
  const groundY = 0.16;

  // 2. A-Frame Swing Set with Gently Swaying Empty Swing
  const swingFrame = new THREE.Group();
  swingFrame.position.set(-0.95, groundY, -0.2);

  const topBar = new THREE.Mesh(track(new THREE.CylinderGeometry(0.055, 0.055, 2.2, 12)), redPipeMat);
  topBar.rotation.z = Math.PI / 2;
  topBar.position.y = 2.05;

  const legGeo = track(new THREE.CylinderGeometry(0.05, 0.05, 2.25, 12));
  [
    [-1.05, 0.45, 0.22],
    [-1.05, -0.45, -0.22],
    [1.05, 0.45, 0.22],
    [1.05, -0.45, -0.22],
  ].forEach(([lx, lz, rx]) => {
    const leg = new THREE.Mesh(legGeo, redPipeMat);
    leg.position.set(lx, 1.05, lz);
    leg.rotation.x = rx;
    swingFrame.add(leg);
  });

  // Pivoting swing chains + rubber seat
  const swingPivot = new THREE.Group();
  swingPivot.position.set(0, 2.05, 0);
  const chainGeo = track(new THREE.CylinderGeometry(0.014, 0.014, 1.45, 8));
  const chainL = new THREE.Mesh(chainGeo, chainMat);
  chainL.position.set(-0.28, -0.72, 0);
  const chainR = new THREE.Mesh(chainGeo, chainMat);
  chainR.position.set(0.28, -0.72, 0);
  const seat = new THREE.Mesh(track(new THREE.BoxGeometry(0.68, 0.05, 0.24)), blueMat);
  seat.position.set(0, -1.45, 0);
  swingPivot.add(chainL, chainR, seat);

  swingFrame.add(topBar, swingPivot);
  group.add(swingFrame);

  // 3. Plastic Slide Tower with Legs & Side Rails
  const slideGroup = new THREE.Group();
  slideGroup.position.set(1.25, groundY, 0.25);
  slideGroup.rotation.y = -0.45;

  const deck = new THREE.Mesh(track(new THREE.BoxGeometry(0.95, 0.1, 0.95)), blueMat);
  deck.position.y = 1.15;

  const postGeo = track(new THREE.CylinderGeometry(0.04, 0.04, 1.15, 10));
  [
    [-0.42, -0.42],
    [0.42, -0.42],
    [-0.42, 0.42],
    [0.42, 0.42],
  ].forEach(([px, pz]) => {
    const post = new THREE.Mesh(postGeo, redPipeMat);
    post.position.set(px, 0.575, pz);
    slideGroup.add(post);
  });

  const chute = new THREE.Mesh(track(new THREE.BoxGeometry(0.62, 0.08, 1.65)), yellowSlideMat);
  chute.position.set(0, 0.62, 1.05);
  chute.rotation.x = 0.62;

  const railGeo = track(new THREE.BoxGeometry(0.045, 0.11, 1.65));
  const railL = new THREE.Mesh(railGeo, yellowSlideMat);
  railL.position.set(-0.31, 0.68, 1.05);
  railL.rotation.x = 0.62;
  const railR = new THREE.Mesh(railGeo, yellowSlideMat);
  railR.position.set(0.31, 0.68, 1.05);
  railR.rotation.x = 0.62;

  slideGroup.add(deck, chute, railL, railR);
  group.add(slideGroup);

  // 4. Empty Spring Rider on the Ground
  const riderGroup = new THREE.Group();
  riderGroup.position.set(0.1, groundY, 1.05);

  const springBase = new THREE.Mesh(track(new THREE.CylinderGeometry(0.11, 0.13, 0.22, 12)), chainMat);
  springBase.position.y = 0.11;

  const riderBody = new THREE.Group();
  riderBody.position.y = 0.28;

  const riderHull = new THREE.Mesh(track(new THREE.BoxGeometry(0.36, 0.34, 0.56)), yellowSlideMat);
  const riderSeat = new THREE.Mesh(track(new THREE.BoxGeometry(0.32, 0.06, 0.22)), redPipeMat);
  riderSeat.position.set(0, 0.18, 0.04);

  riderBody.add(riderHull, riderSeat);
  riderGroup.add(springBase, riderBody);
  group.add(riderGroup);

  return {
    group,
    background: 'radial-gradient(circle at 50% 35%, #4a5768 0%, #252c37 65%, #0e1217 100%)',
    description:
      'Stand beside a quiet neighborhood park at blue hour—where primary-colored slides, damp woodchips, a lonely spring rider, and an empty rubber swing sway gently in the evening breeze.',
    update(t = 0) {
      swingPivot.rotation.x = Math.sin(t * 1.4) * 0.09;
      riderBody.rotation.z = Math.sin(t * 1.9) * 0.05;
      riderBody.rotation.x = Math.cos(t * 1.3) * 0.03;
    },
    dispose() {
      disposables.forEach((d) => d?.dispose?.());
    },
  };
}