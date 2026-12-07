import * as THREE from 'three';

function createFilteredPhotoTexture(topHex, midHex, botHex, vignetteAlpha = 0.45) {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  // Warm 2012 Instagram / VSCO / Retrica gradient wash
  const grad = ctx.createLinearGradient(0, 0, 256, 256);
  grad.addColorStop(0, topHex);
  grad.addColorStop(0.5, midHex);
  grad.addColorStop(1, botHex);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  // Light leak flare stripe
  ctx.fillStyle = 'rgba(255, 220, 160, 0.32)';
  ctx.fillRect(160, 0, 52, 256);

  // Heavy vintage vignette border
  const rad = ctx.createRadialGradient(128, 128, 55, 128, 128, 175);
  rad.addColorStop(0, 'rgba(0,0,0,0)');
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
  const tapeMat = track(new THREE.MeshStandardMaterial({
    color: 0xf4e285,
    transparent: true,
    opacity: 0.78,
    roughness: 0.6
  }));

  const cards = [
    {
      colors: ['#f9c74f', '#f8961e', '#f3722c'], // Nashville / Earlybird warm amber
      pos: [-0.95, 1.45, -0.25],
      rot: [0.05, 0.14, 0.16]
    },
    {
      colors: ['#90dbf4', '#cfbaf0', '#f1c0e8'], // Lo-Fi / X-Pro II pastel split-tone
      pos: [0.95, 1.35, 0.0],
      rot: [-0.04, -0.16, -0.18]
    },
    {
      colors: ['#f4a261', '#e76f51', '#6d597a'], // Valencia sunset fade
      pos: [0.0, 0.85, 0.35],
      rot: [-0.08, 0.02, 0.04]
    }
  ];

  cards.forEach(({ colors, pos, rot }) => {
    const cardGroup = new THREE.Group();
    cardGroup.position.set(...pos);
    cardGroup.rotation.set(...rot);

    const border = new THREE.Mesh(track(new THREE.BoxGeometry(1.48, 1.76, 0.035)), paperMat);
    const tex = track(createFilteredPhotoTexture(...colors));
    const photo = new THREE.Mesh(
      track(new THREE.PlaneGeometry(1.3, 1.3)),
      track(new THREE.MeshStandardMaterial({ map: tex, roughness: 0.45 }))
    );
    photo.position.set(0, 0.14, 0.02);

    // Washi tape strip across top edge
    const tape = new THREE.Mesh(track(new THREE.BoxGeometry(0.55, 0.14, 0.015)), tapeMat);
    tape.position.set(0, 0.86, 0.025);
    tape.rotation.z = 0.06;

    cardGroup.add(border, photo, tape);
    group.add(cardGroup);
  });

  // Retro Plastic Toy Camera Prop (Holga / Diana style)
  const camGroup = new THREE.Group();
  camGroup.position.set(1.25, 0.45, 0.85);
  camGroup.rotation.y = -0.45;

  const camBody = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.75, 0.48, 0.34)),
    track(new THREE.MeshStandardMaterial({ color: 0x22223b, roughness: 0.5 }))
  );
  const camStripe = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.76, 0.16, 0.35)),
    track(new THREE.MeshStandardMaterial({ color: 0x80ed99, roughness: 0.4 }))
  );
  const lens = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.16, 0.18, 0.22, 20)),
    track(new THREE.MeshStandardMaterial({ color: 0x111111, metalness: 0.7, roughness: 0.25 }))
  );
  lens.rotation.x = Math.PI / 2;
  lens.position.z = 0.22;

  camGroup.add(camBody, camStripe, lens);
  group.add(camGroup);

   return {
    group,
    background: 'radial-gradient(circle at 50% 45%, #3a2d3b 0%, #1d161e 65%, #0b080c 100%)',
    description:
      'Step into early-2010s mobile photography and nostalgic scrapbooks—where warm amber light leaks, heavy vignette polaroids, pastel washi tape, and plastic toy cameras turned everyday snapshots into sun-faded memories.',
    update(t = 0) {
      camGroup.position.y = 0.45 + Math.sin(t * 2.2) * 0.015;
    },
    dispose() {
      disposables.forEach((d) => d.dispose?.());
    },
  };
}
