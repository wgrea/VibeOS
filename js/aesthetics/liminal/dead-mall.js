import * as THREE from 'three';

function createTerrazzoTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  // 1990s mall cream/peach terrazzo tile grid
  ctx.fillStyle = '#e6ccb2';
  ctx.fillRect(0, 0, 256, 256);

  ctx.strokeStyle = 'rgba(127, 85, 57, 0.35)';
  ctx.lineWidth = 2;
  for (let i = 0; i <= 256; i += 32) {
    ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 256); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(256, i); ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  return tex;
}

export function createDeadMall({ camera, domElement, box } = {}) {
  const group = new THREE.Group();
  const disposables = [];
  const track = (x) => (disposables.push(x), x);

  // Lighting: muted skylight wash + buzzing fluorescent tubes
  group.add(new THREE.AmbientLight(0xf3d5b5, 0.9));
  group.add(new THREE.HemisphereLight(0xe0fbfc, 0x7f5539, 0.65));

  const neonPink = new THREE.PointLight(0xff70a6, 3.8, 10, 1.3);
  neonPink.position.set(0, 2.3, 0.4);
  group.add(neonPink);

  const floorTex = track(createTerrazzoTexture());
  const floorMat = track(new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.25, metalness: 0.08 }));
  const planterMat = track(new THREE.MeshStandardMaterial({ color: 0xfaf0ca, roughness: 0.65 }));
  const brassMat = track(new THREE.MeshStandardMaterial({ color: 0xd4a373, metalness: 0.85, roughness: 0.25 }));
  const palmMat = track(new THREE.MeshStandardMaterial({ color: 0x2d6a4f, roughness: 0.7 }));

  // 1. Glossy Terrazzo Atrium Floor
  const floor = new THREE.Mesh(track(new THREE.BoxGeometry(5.2, 0.16, 4.2)), floorMat);
  floor.position.y = 0.08;
  group.add(floor);
  const floorY = 0.16;

  // 2. Sunken Atrium Planter & Artificial Atrium Palm
  const planter = new THREE.Mesh(track(new THREE.CylinderGeometry(0.95, 1.05, 0.42, 24)), planterMat);
  planter.position.set(-0.85, floorY + 0.21, -0.35);
  group.add(planter);

  const trunk = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.08, 0.12, 1.45, 12)),
    track(new THREE.MeshStandardMaterial({ color: 0x6f4e37, roughness: 0.85 }))
  );
  trunk.position.set(-0.85, floorY + 0.95, -0.35);
  group.add(trunk);

  const frondGeo = track(new THREE.ConeGeometry(0.26, 0.95, 6));
  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * Math.PI * 2;
    const frond = new THREE.Mesh(frondGeo, palmMat);
    frond.position.set(
      -0.85 + Math.cos(angle) * 0.36,
      floorY + 1.65,
      -0.35 + Math.sin(angle) * 0.36
    );
    frond.rotation.set(Math.sin(angle) * 1.1, 0, -Math.cos(angle) * 1.1);
    group.add(frond);
  }

  // 3. Brass Railing & Pink Neon Atrium Wave Tube
  const rail = new THREE.Mesh(track(new THREE.CylinderGeometry(0.03, 0.03, 3.2, 12)), brassMat);
  rail.rotation.z = Math.PI / 2;
  rail.position.set(0.35, floorY + 0.72, 0.95);
  group.add(rail);

  const neonTube = new THREE.Mesh(
    track(new THREE.TorusGeometry(0.85, 0.035, 10, 40, Math.PI)),
    track(new THREE.MeshStandardMaterial({ color: 0xff70a6, emissive: 0xff477e, emissiveIntensity: 2.0 }))
  );
  neonTube.position.set(0.75, floorY + 1.55, -0.85);
  group.add(neonTube);

  return {
    group,
    background: 'radial-gradient(circle at 50% 38%, #3d2c3e 0%, #1c1520 65%, #0a070c 100%)',
    description:
      'Wander through empty 1990s shopping atriums after closing—where glossy terrazzo tiles, dusty faux palms, brass railings, and humming pastel neon echo with phantom muzak.',
    update(t = 0) {
      neonPink.intensity = 3.6 + Math.sin(t * 14) * 0.25;
    },
    dispose() {
      disposables.forEach((d) => d?.dispose?.());
    },
  };
}
