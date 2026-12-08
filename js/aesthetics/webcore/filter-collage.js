import * as THREE from 'three';

function createFilteredPhotoTexture(topHex, midHex, botHex, vignetteAlpha = 0.45, seed = 1) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  // 1. Early-2010s mobile filter gradient wash
  const grad = ctx.createLinearGradient(0, 0, 256, 256);
  grad.addColorStop(0, topHex);
  grad.addColorStop(0.5, midHex);
  grad.addColorStop(1, botHex);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  // Subtle horizon/sun-orb motif inside the frame
  const sunX = 110 + ((seed * 37) % 60);
  const sunY = 95 + ((seed * 23) % 45);
  const sunGrad = ctx.createRadialGradient(sunX, sunY, 6, sunX, sunY, 72);
  sunGrad.addColorStop(0, 'rgba(255, 250, 230, 0.45)');
  sunGrad.addColorStop(1, 'rgba(255, 250, 230, 0)');
  ctx.fillStyle = sunGrad;
  ctx.beginPath();
  ctx.arc(sunX, sunY, 72, 0, Math.PI * 2);
  ctx.fill();

  // 2. Angled light-leak flare band
  ctx.save();
  ctx.translate(175 + ((seed * 19) % 28), 0);
  ctx.rotate(0.14 * ((seed % 2 === 0) ? 1 : -1));
  const leakGrad = ctx.createLinearGradient(0, 0, 56, 0);
  leakGrad.addColorStop(0, 'rgba(255, 210, 145, 0)');
  leakGrad.addColorStop(0.5, 'rgba(255, 220, 160, 0.34)');
  leakGrad.addColorStop(1, 'rgba(255, 180, 130, 0)');
  ctx.fillStyle = leakGrad;
  ctx.fillRect(-16, -20, 88, 296);
  ctx.restore();

  // 3. Soft analog grain speckles
  for (let i = 0; i < 420; i++) {
    const gx = (i * 73 + seed * 41) % 256;
    const gy = (i * 137 + seed * 89) % 256;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.05)' : 'rgba(15,10,5,0.06)';
    ctx.fillRect(gx, gy, 2, 2);
  }

  // 4. Vintage vignette border
  const rad = ctx.createRadialGradient(128, 128, 52, 128, 128, 178);
  rad.addColorStop(0, 'rgba(0, 0, 0, 0)');
  rad.addColorStop(1, `rgba(20, 10, 5, ${vignetteAlpha})`);
  ctx.fillStyle = rad;
  ctx.fillRect(0, 0, 256, 256);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createFilterCollage({ camera, domElement, box } = {}) {
  const group = new THREE.Group();
  const disposables = [];
  const track = (x) => (disposables.push(x), x);

  // Lighting
  group.add(new THREE.AmbientLight(0xfff1e6, 1.0));
  group.add(new THREE.HemisphereLight(0xffd6a5, 0x3d405b, 0.65));

  const keyLight = new THREE.DirectionalLight(0xfff8f0, 1.3);
  keyLight.position.set(3, 5, 4);
  group.add(keyLight);

  // Shared Materials
  const paperMat = track(new THREE.MeshStandardMaterial({ color: 0xfaf8f5, roughness: 0.78 }));
  const tapeMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xf4e285,
      transparent: true,
      opacity: 0.78,
      roughness: 0.6,
      side: THREE.DoubleSide,
    })
  );

  const cards = [
    {
      colors: ['#f9c74f', '#f8961e', '#f3722c'], // Nashville / Earlybird warm amber
      pos: [-0.95, 1.45, -0.25],
      rot: [0.05, 0.14, 0.16],
      phase: 0.0,
    },
    {
      colors: ['#90dbf4', '#cfbaf0', '#f1c0e8'], // Lo-Fi / X-Pro II pastel split-tone
      pos: [0.95, 1.35, 0.0],
      rot: [-0.04, -0.16, -0.18],
      phase: 1.7,
    },
    {
      colors: ['#f4a261', '#e76f51', '#6d597a'], // Valencia sunset fade
      pos: [0.0, 0.85, 0.35],
      rot: [-0.08, 0.02, 0.04],
      phase: 3.3,
    },
  ];

  const cardRigs = [];

  cards.forEach(({ colors, pos, rot, phase }, idx) => {
    const cardGroup = new THREE.Group();
    cardGroup.position.set(...pos);
    cardGroup.rotation.set(...rot);

    const border = new THREE.Mesh(track(new THREE.BoxGeometry(1.48, 1.76, 0.035)), paperMat);
    const tex = track(createFilteredPhotoTexture(...colors, 0.45, idx + 1));
    const photoMat = track(new THREE.MeshStandardMaterial({ map: tex, roughness: 0.42 }));
    const photo = new THREE.Mesh(track(new THREE.PlaneGeometry(1.3, 1.3)), photoMat);
    photo.position.set(0, 0.14, 0.02);

    // Washi tape strip across top edge
    const tape = new THREE.Mesh(track(new THREE.BoxGeometry(0.55, 0.14, 0.015)), tapeMat);
    tape.position.set(0, 0.86, 0.025);
    tape.rotation.z = 0.06;

    cardGroup.add(border, photo, tape);
    group.add(cardGroup);
    cardRigs.push({
      group: cardGroup,
      baseY: pos[1],
      baseRotZ: rot[2],
      phase,
    });
  });

  // Retro Plastic Toy Camera Prop (Holga / Diana style)
  const camGroup = new THREE.Group();
  camGroup.position.set(1.25, 0.45, 0.85);
  camGroup.rotation.y = -0.45;

  const camBodyMat = track(new THREE.MeshStandardMaterial({ color: 0x22223b, roughness: 0.5 }));
  const camStripeMat = track(new THREE.MeshStandardMaterial({ color: 0x80ed99, roughness: 0.4 }));
  const lensBarrelMat = track(
    new THREE.MeshStandardMaterial({ color: 0x111111, metalness: 0.7, roughness: 0.25 })
  );
  const lensGlassMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0x90e0ef,
      roughness: 0.1,
      metalness: 0.1,
      clearcoat: 1.0,
      transparent: true,
      opacity: 0.75,
    })
  );

  const camBody = new THREE.Mesh(track(new THREE.BoxGeometry(0.75, 0.48, 0.34)), camBodyMat);
  const camStripe = new THREE.Mesh(track(new THREE.BoxGeometry(0.76, 0.16, 0.35)), camStripeMat);

  const lens = new THREE.Mesh(track(new THREE.CylinderGeometry(0.16, 0.18, 0.22, 24)), lensBarrelMat);
  lens.rotation.x = Math.PI / 2;
  lens.position.z = 0.22;

  const lensGlass = new THREE.Mesh(track(new THREE.CircleGeometry(0.135, 20)), lensGlassMat);
  lensGlass.position.set(0, 0, 0.332);

  // Top viewfinder & shutter button
  const viewfinder = new THREE.Mesh(track(new THREE.BoxGeometry(0.14, 0.11, 0.16)), camBodyMat);
  viewfinder.position.set(-0.22, 0.29, 0.02);

  const shutterBtn = new THREE.Mesh(track(new THREE.CylinderGeometry(0.055, 0.06, 0.06, 14)), camStripeMat);
  shutterBtn.position.set(0.2, 0.27, 0.02);

  camGroup.add(camBody, camStripe, lens, lensGlass, viewfinder, shutterBtn);
  group.add(camGroup);

  return {
    group,
    background: 'radial-gradient(circle at 50% 45%, #3a2d3b 0%, #1d161e 65%, #0b080c 100%)',
    description:
      'Step into early-2010s mobile photography and nostalgic scrapbooks—where warm amber light leaks, heavy vignette polaroids, pastel washi tape, and plastic toy cameras turned everyday snapshots into sun-faded memories.',
    update(t = 0) {
      camGroup.position.y = 0.45 + Math.sin(t * 2.2) * 0.015;
      camGroup.rotation.z = Math.sin(t * 1.4) * 0.02;

      cardRigs.forEach((c) => {
        c.group.position.y = c.baseY + Math.sin(t * 1.6 + c.phase) * 0.025;
        c.group.rotation.z = c.baseRotZ + Math.cos(t * 1.2 + c.phase) * 0.02;
      });
    },
    dispose() {
      disposables.forEach((d) => d.dispose?.());
    },
  };
}