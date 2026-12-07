import * as THREE from 'three';

function createFlashPlayerTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 192;
  const ctx = canvas.getContext('2d');

  // Classic 2000s Macromedia / Newgrounds stage backdrop
  ctx.fillStyle = '#e5e5e5';
  ctx.fillRect(0, 0, 256, 192);

  // Top browser/player bar
  ctx.fillStyle = '#2b2d42';
  ctx.fillRect(0, 0, 256, 26);

  // Loading progress bar
  ctx.strokeStyle = '#111111';
  ctx.lineWidth = 3;
  ctx.strokeRect(48, 136, 160, 18);
  ctx.fillStyle = '#f77f00';
  ctx.fillRect(51, 139, 125, 12);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createFlashAnimation({ camera, domElement, box } = {}) {
  const group = new THREE.Group();
  const disposables = [];
  const track = (x) => (disposables.push(x), x);

  // Lighting
  group.add(new THREE.AmbientLight(0xffffff, 0.95));
  group.add(new THREE.HemisphereLight(0xfff1e6, 0x2b2d42, 0.65));

  const keyLight = new THREE.DirectionalLight(0xffffff, 1.35);
  keyLight.position.set(3, 5, 4);
  group.add(keyLight);

  // Shared Materials
  const playerTex = track(createFlashPlayerTexture());
  const screenMat = track(new THREE.MeshStandardMaterial({ map: playerTex, roughness: 0.35 }));
  const bezelMat = track(new THREE.MeshStandardMaterial({ color: 0x1a1a1a, roughness: 0.45 }));
  const orangeMat = track(new THREE.MeshStandardMaterial({ color: 0xf77f00, roughness: 0.35 }));
  const redPlayMat = track(new THREE.MeshStandardMaterial({ color: 0xd62828, emissive: 0x9b2226, emissiveIntensity: 0.4, roughness: 0.3 }));
  const inkBlackMat = track(new THREE.MeshBasicMaterial({ color: 0x0b090a }));

  // 1. Thick-Bezel Flash Player Stage
  const stageGroup = new THREE.Group();
  stageGroup.position.set(0, 1.35, -0.2);

  const frame = new THREE.Mesh(track(new THREE.BoxGeometry(3.1, 2.35, 0.16)), bezelMat);
  const canvasPlane = new THREE.Mesh(track(new THREE.PlaneGeometry(2.85, 2.1)), screenMat);
  canvasPlane.position.z = 0.085;

  // 3D "PLAY" Triangle Button + Outline
  const playOutline = new THREE.Mesh(track(new THREE.CylinderGeometry(0.46, 0.46, 0.06, 3)), inkBlackMat);
  playOutline.rotation.set(Math.PI / 2, 0, -Math.PI / 2);
  playOutline.position.set(0, 0.05, 0.11);

  const playBtn = new THREE.Mesh(track(new THREE.CylinderGeometry(0.39, 0.39, 0.08, 3)), redPlayMat);
  playBtn.rotation.set(Math.PI / 2, 0, -Math.PI / 2);
  playBtn.position.set(0, 0.05, 0.12);

  stageGroup.add(frame, canvasPlane, playOutline, playBtn);
  group.add(stageGroup);

  // 2. Classic Vector Stick-Fighter Figure (thick black cel-outlined limbs)
  const stickGroup = new THREE.Group();
  stickGroup.position.set(-1.35, 0.75, 0.65);
  stickGroup.rotation.y = 0.35;

  const head = new THREE.Mesh(track(new THREE.SphereGeometry(0.18, 16, 16)), inkBlackMat);
  head.position.y = 0.85;
  const headband = new THREE.Mesh(track(new THREE.CylinderGeometry(0.185, 0.185, 0.06, 16)), orangeMat);
  headband.position.y = 0.9;

  const torso = new THREE.Mesh(track(new THREE.CylinderGeometry(0.035, 0.035, 0.55, 8)), inkBlackMat);
  torso.position.y = 0.45;

  const legL = new THREE.Mesh(track(new THREE.CylinderGeometry(0.03, 0.03, 0.48, 8)), inkBlackMat);
  legL.position.set(-0.12, 0.05, 0);
  legL.rotation.z = 0.35;

  const legR = new THREE.Mesh(track(new THREE.CylinderGeometry(0.03, 0.03, 0.48, 8)), inkBlackMat);
  legR.position.set(0.14, 0.08, 0.08);
  legR.rotation.set(-0.3, 0, -0.45);

  const armL = new THREE.Mesh(track(new THREE.CylinderGeometry(0.028, 0.028, 0.42, 8)), inkBlackMat);
  armL.position.set(-0.18, 0.58, 0.1);
  armL.rotation.set(0.4, 0, 0.75);

  const armR = new THREE.Mesh(track(new THREE.CylinderGeometry(0.028, 0.028, 0.42, 8)), inkBlackMat);
  armR.position.set(0.2, 0.62, 0.12);
  armR.rotation.set(-0.4, 0, -0.95);

  stickGroup.add(head, headband, torso, legL, legR, armL, armR);
  group.add(stickGroup);

  // 3. Timeline Keyframe Scrub Bar Prop on Floor
  const scrubTrack = new THREE.Mesh(track(new THREE.BoxGeometry(3.4, 0.12, 0.25)), bezelMat);
  scrubTrack.position.set(0, 0.15, 0.55);
  group.add(scrubTrack);

  const keyframeGeo = track(new THREE.BoxGeometry(0.14, 0.16, 0.28));
  [-1.2, -0.5, 0.2, 0.9, 1.3].forEach((kx, idx) => {
    const kf = new THREE.Mesh(keyframeGeo, idx === 2 ? redPlayMat : orangeMat);
    kf.position.set(kx, 0.16, 0.55);
    group.add(kf);
  });

    return {
    group,
    background: 'radial-gradient(circle at 50% 45%, #2d2a32 0%, #16151a 65%, #09080b 100%)',
    description:
      'Revisit early-2000s browser animation and Newgrounds-era indie craft—where thick cel-outlined stick fighters, bold vector stages, timeline keyframe scrubbers, and glowing red play buttons brought frame-by-frame web cartoons to life.',
    update(t = 0) {
      const pulse = 1 + Math.sin(t * 4) * 0.04;
      playBtn.scale.setScalar(pulse);
      playOutline.scale.setScalar(pulse);
    },
    dispose() {
      disposables.forEach((d) => d.dispose?.());
    },
  };
}
