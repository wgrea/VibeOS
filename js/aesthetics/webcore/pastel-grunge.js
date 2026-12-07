import * as THREE from 'three';

function createCheckeredTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  // 2015-2016 Tumblr black-and-white / lavender checkerboard
  const sq = 32;
  for (let y = 0; y < 256; y += sq) {
    for (let x = 0; x < 256; x += sq) {
      const even = ((x / sq) + (y / sq)) % 2 === 0;
      ctx.fillStyle = even ? '#141418' : '#e0c3fc';
      ctx.fillRect(x, y, sq, sq);
    }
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

  // Lighting: soft lilac glow + stark monochrome rim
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
  const checkerMat = track(new THREE.MeshStandardMaterial({ map: checkerTex, roughness: 0.6 }));
  const matteBlackMat = track(new THREE.MeshStandardMaterial({ color: 0x121214, roughness: 0.75 }));
  const pastelPinkMat = track(new THREE.MeshPhysicalMaterial({
    color: 0xffafcc,
    roughness: 0.22,
    clearcoat: 0.85
  }));
  const silverMat = track(new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.92, roughness: 0.18 }));
  const wireMat = track(new THREE.MeshBasicMaterial({ color: 0x111111, wireframe: true }));

  // 1. Checkered Grunge Pedestal Stage
  const plinth = new THREE.Mesh(track(new THREE.BoxGeometry(3.4, 0.22, 2.6)), checkerMat);
  plinth.position.y = 0.25;
  group.add(plinth);
  const baseY = 0.36;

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

  // 4. Pastel Crescent Moon Totem
  const crescent = new THREE.Mesh(
    track(new THREE.TorusGeometry(0.42, 0.09, 12, 32, Math.PI * 1.25)),
    track(new THREE.MeshStandardMaterial({ color: 0xc8b6ff, roughness: 0.3 }))
  );
  crescent.position.set(1.1, baseY + 0.7, -0.25);
  crescent.rotation.z = 0.65;
  group.add(crescent);

   return {
    group,
    background: 'radial-gradient(circle at 50% 42%, #362645 0%, #191221 65%, #09060d 100%)',
    description:
      'Step into mid-2010s Tumblr contrast and soft-alt rebellion—where lavender-and-black checkerboards, spiked matte chokers, crescent moon totems, and pastel quartz crystals caged in stark wireframes blend sweet and edgy motifs.',
    update(t = 0) {
      crystal.rotation.y = t * 0.35;
      cage.rotation.y = -t * 0.2;
    },
    dispose() {
      disposables.forEach((d) => d.dispose?.());
    },
  };
}
