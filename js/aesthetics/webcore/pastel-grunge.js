import * as THREE from 'three';

function createCheckeredTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  // 2015–2016 Tumblr charcoal-and-lavender checkerboard
  const sq = 32;
  for (let y = 0; y < 256; y += sq) {
    for (let x = 0; x < 256; x += sq) {
      const even = (x / sq + y / sq) % 2 === 0;
      ctx.fillStyle = even ? '#141418' : '#e0c3fc';
      ctx.fillRect(x, y, sq, sq);
    }
  }

  // Subtle grunge speckles for worn Tumblr texture feel
  for (let i = 0; i < 360; i++) {
    const gx = (i * 67 + 19) % 256;
    const gy = (i * 131 + 43) % 256;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 255, 255, 0.04)' : 'rgba(9, 6, 13, 0.14)';
    ctx.fillRect(gx, gy, 2, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  return tex;
}

export function createPastelGrunge({ camera, domElement, box } = {}) {
  const group = new THREE.Group();
  const disposables = [];
  const track = (x) => (disposables.push(x), x);

  // Lighting: soft lilac glow + stark monochrome/pastel rim
  group.add(new THREE.AmbientLight(0xd8bbff, 0.85));
  group.add(new THREE.HemisphereLight(0xf3d5f5, 0x1a1625, 0.75));

  const pastelKey = new THREE.DirectionalLight(0xffccd5, 1.35);
  pastelKey.position.set(3, 5, 4);
  group.add(pastelKey);

  const rimLight = new THREE.PointLight(0xb8c0ff, 3.5, 10, 1.2);
  rimLight.position.set(-1.5, 2.2, -1.2);
  group.add(rimLight);

  // Shared Materials
  const checkerTex = track(createCheckeredTexture());
  const checkerMat = track(new THREE.MeshStandardMaterial({ map: checkerTex, roughness: 0.62 }));
  const matteBlackMat = track(new THREE.MeshStandardMaterial({ color: 0x121214, roughness: 0.76 }));
  const pastelPinkMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xffafcc,
      emissive: 0x3b0d24,
      emissiveIntensity: 0.18,
      roughness: 0.2,
      clearcoat: 0.88,
      clearcoatRoughness: 0.12,
      flatShading: true,
    })
  );
  const lilacMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xc8b6ff,
      emissive: 0x24193d,
      emissiveIntensity: 0.2,
      roughness: 0.32,
    })
  );
  const silverMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xe2e8f0,
      metalness: 0.92,
      roughness: 0.18,
    })
  );
  const wireMat = track(new THREE.MeshBasicMaterial({ color: 0x111111, wireframe: true }));

  // 1. Checkered Grunge Pedestal Stage
  const plinth = new THREE.Mesh(track(new THREE.BoxGeometry(3.4, 0.22, 2.6)), checkerMat);
  plinth.position.y = 0.25;
  group.add(plinth);

  const trimLip = new THREE.Mesh(track(new THREE.BoxGeometry(3.46, 0.04, 2.66)), matteBlackMat);
  trimLip.position.y = 0.35;
  group.add(trimLip);

  const baseY = 0.37;

  // 2. Central Pastel Quartz Crystal Inside Matte-Black Wireframe Cage
  const crystalGroup = new THREE.Group();
  crystalGroup.position.set(0, baseY + 1.15, 0);

  const crystal = new THREE.Mesh(track(new THREE.OctahedronGeometry(0.68, 0)), pastelPinkMat);
  crystal.scale.set(0.85, 1.35, 0.85);

  const cage = new THREE.Mesh(track(new THREE.OctahedronGeometry(0.88, 0)), wireMat);
  cage.scale.set(0.85, 1.35, 0.85);

  crystalGroup.add(crystal, cage);
  group.add(crystalGroup);

  // 3. Studded Matte-Black & Silver Ring Props
  const ringGroup = new THREE.Group();
  ringGroup.position.set(-1.05, baseY + 0.55, 0.45);
  ringGroup.rotation.set(0.35, 0.25, -0.2);

  const band = new THREE.Mesh(track(new THREE.TorusGeometry(0.36, 0.07, 12, 32)), matteBlackMat);
  ringGroup.add(band);

  const spikeGeo = track(new THREE.ConeGeometry(0.045, 0.16, 8));
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2;
    const spike = new THREE.Mesh(spikeGeo, silverMat);
    spike.position.set(Math.cos(angle) * 0.44, Math.sin(angle) * 0.44, 0);
    spike.rotation.z = angle - Math.PI / 2;
    ringGroup.add(spike);
  }
  group.add(ringGroup);

  // 4. Pastel Crescent Moon Totem + Star Charm
  const moonGroup = new THREE.Group();
  moonGroup.position.set(1.1, baseY + 0.72, -0.25);

  const crescent = new THREE.Mesh(
    track(new THREE.TorusGeometry(0.42, 0.09, 12, 32, Math.PI * 1.25)),
    lilacMat
  );
  crescent.rotation.z = 0.65;

  const starCharm = new THREE.Mesh(track(new THREE.OctahedronGeometry(0.085, 0)), silverMat);
  starCharm.position.set(-0.18, 0.14, 0.06);

  moonGroup.add(crescent, starCharm);
  group.add(moonGroup);

  return {
    group,
    background: 'radial-gradient(circle at 50% 42%, #362645 0%, #191221 65%, #09060d 100%)',
    description:
      'Step into mid-2010s Tumblr contrast and soft-alt rebellion—where lavender-and-black checkerboards, spiked matte chokers, crescent moon totems, and pastel quartz crystals caged in stark wireframes blend sweet and edgy motifs.',
    update(t = 0) {
      crystalGroup.position.y = baseY + 1.15 + Math.sin(t * 1.6) * 0.045;
      crystal.rotation.y = t * 0.35;
      cage.rotation.y = -t * 0.2;
      cage.rotation.z = Math.sin(t * 0.8) * 0.06;

      ringGroup.rotation.z = -0.2 + Math.sin(t * 1.2) * 0.08;
      ringGroup.position.y = baseY + 0.55 + Math.cos(t * 1.5) * 0.025;

      moonGroup.rotation.z = Math.sin(t * 1.1) * 0.07;
      starCharm.rotation.y = t * 1.4;
    },
    dispose() {
      disposables.forEach((d) => d.dispose?.());
    },
  };
}