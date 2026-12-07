import * as THREE from 'three';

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

  const mulchMat = track(new THREE.MeshStandardMaterial({ color: 0x582f0e, roughness: 0.95 }));
  const redPipeMat = track(new THREE.MeshStandardMaterial({ color: 0xd62828, roughness: 0.45 }));
  const yellowSlideMat = track(new THREE.MeshStandardMaterial({ color: 0xfcbf49, roughness: 0.35 }));
  const blueMat = track(new THREE.MeshStandardMaterial({ color: 0x0077b6, roughness: 0.45 }));
  const chainMat = track(new THREE.MeshStandardMaterial({ color: 0xadb5bd, metalness: 0.85, roughness: 0.3 }));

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

  // 3. Plastic Slide Tower & Spiral Spring Rider
  const slideGroup = new THREE.Group();
  slideGroup.position.set(1.25, groundY, 0.25);
  slideGroup.rotation.y = -0.45;

  const deck = new THREE.Mesh(track(new THREE.BoxGeometry(0.95, 0.1, 0.95)), blueMat);
  deck.position.y = 1.15;
  const chute = new THREE.Mesh(track(new THREE.BoxGeometry(0.62, 0.08, 1.65)), yellowSlideMat);
  chute.position.set(0, 0.62, 1.05);
  chute.rotation.x = 0.62;
  slideGroup.add(deck, chute);
  group.add(slideGroup);

  return {
    group,
    background: 'radial-gradient(circle at 50% 35%, #4a5768 0%, #252c37 65%, #0e1217 100%)',
    description:
      'Stand beside a quiet neighborhood park at blue hour—where primary-colored slides, damp woodchips, and an empty rubber swing sway gently in the evening breeze.',
    update(t = 0) {
      swingPivot.rotation.x = Math.sin(t * 1.4) * 0.09;
    },
    dispose() {
      disposables.forEach((d) => d?.dispose?.());
    },
  };
}
