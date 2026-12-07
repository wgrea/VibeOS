import * as THREE from 'three';

function createHandwrittenPageTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#faf3e6';
  ctx.fillRect(0, 0, 256, 256);

  // Stanza lines in sepia fountain ink
  ctx.fillStyle = 'rgba(67, 40, 24, 0.62)';
  for (let y = 30; y < 225; y += 14) {
    if (y % 56 === 0) continue; // stanza break
    ctx.fillRect(28, y, 120 + ((y * 23) % 75), 2.2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createPoetcore({ camera, domElement, box } = {}) {
  const group = new THREE.Group();
  const disposables = [];
  const track = (x) => (disposables.push(x), x);

  // Lighting: soft golden-hour window sunlight
  group.add(new THREE.AmbientLight(0xf5ebe0, 1.05));
  group.add(new THREE.HemisphereLight(0xfff8f0, 0xb08968, 0.65));

  const sunKey = new THREE.DirectionalLight(0xffe5b4, 1.45);
  sunKey.position.set(3.5, 5.5, 3);
  group.add(sunKey);

  // Shared Materials
  const deskMat = track(new THREE.MeshStandardMaterial({ color: 0x9c6644, roughness: 0.65 }));
  const pageTex = track(createHandwrittenPageTexture());
  const paperMat = track(new THREE.MeshStandardMaterial({ map: pageTex, roughness: 0.85 }));
  const brassMat = track(new THREE.MeshStandardMaterial({ color: 0xd4a373, metalness: 0.85, roughness: 0.25 }));
  const waxMat = track(new THREE.MeshStandardMaterial({ color: 0x800f2f, roughness: 0.35 }));

  // 1. Warm Timber Writing Desk
  const desk = new THREE.Mesh(track(new THREE.BoxGeometry(4.8, 0.16, 2.8)), deskMat);
  desk.position.set(0, 0.45, -0.2);
  group.add(desk);
  const deskY = 0.53;

  // 2. Open Poetry Journal & Scattered Loose Folios
  const leftPage = new THREE.Mesh(track(new THREE.BoxGeometry(1.05, 0.025, 1.45)), paperMat);
  leftPage.position.set(-0.54, deskY + 0.025, 0.05);
  leftPage.rotation.z = -0.04;

  const rightPage = new THREE.Mesh(track(new THREE.BoxGeometry(1.05, 0.025, 1.45)), paperMat);
  rightPage.position.set(0.54, deskY + 0.025, 0.05);
  rightPage.rotation.z = 0.04;

  const spine = new THREE.Mesh(
    track(new THREE.BoxGeometry(2.18, 0.03, 1.52)),
    track(new THREE.MeshStandardMaterial({ color: 0x582f0e, roughness: 0.75 }))
  );
  spine.position.set(0, deskY + 0.012, 0.05);

  const looseSheet = new THREE.Mesh(track(new THREE.BoxGeometry(0.95, 0.012, 1.25)), paperMat);
  looseSheet.position.set(-1.35, deskY + 0.01, -0.35);
  looseSheet.rotation.y = 0.28;
  group.add(spine, leftPage, rightPage, looseSheet);

  // 3. Glass Inkwell & Feather Quill Pen
  const inkwell = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.11, 0.15, 0.22, 18)),
    track(new THREE.MeshPhysicalMaterial({ color: 0x1d2d44, roughness: 0.1, clearcoat: 1.0 }))
  );
  inkwell.position.set(1.42, deskY + 0.11, -0.45);

  const quillGroup = new THREE.Group();
  quillGroup.position.set(1.46, deskY + 0.22, -0.42);
  quillGroup.rotation.set(0.22, 0.15, -0.32);

  const nib = new THREE.Mesh(track(new THREE.ConeGeometry(0.025, 0.14, 8)), brassMat);
  nib.rotation.x = Math.PI;
  const shaft = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.012, 0.008, 0.95, 8)),
    track(new THREE.MeshStandardMaterial({ color: 0xf8f9fa, roughness: 0.45 }))
  );
  shaft.position.y = 0.48;
  const plume = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.16, 0.65, 0.008)),
    track(new THREE.MeshStandardMaterial({ color: 0xfdf8f0, roughness: 0.75 }))
  );
  plume.position.set(0.03, 0.62, 0);
  quillGroup.add(nib, shaft, plume);
  group.add(inkwell, quillGroup);

  // 4. Crimson Wax-Sealed Envelope & Pressed Dried Rose Stem
  const envelope = new THREE.Mesh(track(new THREE.BoxGeometry(0.88, 0.02, 0.58)), paperMat);
  envelope.position.set(1.25, deskY + 0.015, 0.48);
  envelope.rotation.y = -0.32;
  const seal = new THREE.Mesh(track(new THREE.CylinderGeometry(0.11, 0.12, 0.022, 20)), waxMat);
  seal.position.set(1.25, deskY + 0.03, 0.48);

  const stem = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.012, 0.012, 0.95, 8)),
    track(new THREE.MeshStandardMaterial({ color: 0x588157, roughness: 0.8 }))
  );
  stem.rotation.set(Math.PI / 2, 0, 0.55);
  stem.position.set(-1.35, deskY + 0.02, 0.45);
  const roseBud = new THREE.Mesh(track(new THREE.DodecahedronGeometry(0.11, 0)), waxMat);
  roseBud.position.set(-1.1, deskY + 0.08, 0.65);

  group.add(envelope, seal, stem, roseBud);

   return {
    group,
    background: 'radial-gradient(circle at 50% 42%, #4a3728 0%, #241a12 65%, #0f0a07 100%)',
    description:
      'Step into golden-hour solitude and lyrical introspection—where handwritten stanzas, feathered quills, glass inkwells, crimson wax-sealed letters, and pressed dried roses capture quiet emotion on warm parchment.',
    update(t = 0) {
      quillGroup.rotation.z = -0.32 + Math.sin(t * 1.8) * 0.015;
    },
    dispose() {
      disposables.forEach((d) => d.dispose?.());
    },
  };
}
