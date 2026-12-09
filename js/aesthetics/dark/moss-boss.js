// js/aesthetics/dark/moss-boss.js
import * as THREE from 'three';

function createMossTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#2d4c2b';
  ctx.fillRect(0, 0, 256, 256);

  let seed = 6421;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let i = 0; i < 3600; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    const r = 1 + rand() * 2.5;
    const pick = rand();
    ctx.fillStyle =
      pick > 0.65
        ? 'rgba(132, 204, 22, 0.25)'
        : pick > 0.3
          ? 'rgba(20, 83, 45, 0.35)'
          : 'rgba(163, 230, 53, 0.16)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  return tex;
}

export function createMossBoss() {
  const group = new THREE.Group();
  const disposables = [];
  const track = (x) => (disposables.push(x), x);

  // Lighting: Deep bog twilight + eerie chartreuse spore glow
  group.add(new THREE.AmbientLight(0x283d2c, 0.95));
  group.add(new THREE.HemisphereLight(0xa3e635, 0x0f1f14, 0.65));

  const moonRim = new THREE.DirectionalLight(0xd9f99d, 1.4);
  moonRim.position.set(-3.5, 5.5, -2.5);
  group.add(moonRim);

  const sporeGlow = new THREE.PointLight(0x84cc16, 3.6, 10, 1.3);
  sporeGlow.position.set(0.3, 1.25, 0.75);
  group.add(sporeGlow);

  // Materials
  const mossTex = track(createMossTexture());
  const mossMat = track(
    new THREE.MeshStandardMaterial({ map: mossTex, roughness: 0.95, metalness: 0.0 })
  );
  const darkStoneMat = track(
    new THREE.MeshStandardMaterial({ color: 0x1e2421, roughness: 0.88, metalness: 0.12 })
  );
  const barkMat = track(
    new THREE.MeshStandardMaterial({ color: 0x3b2c20, roughness: 0.92 })
  );
  const mushroomCapMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xd9f99d,
      emissive: 0x4d7c0f,
      emissiveIntensity: 0.65,
      roughness: 0.45,
    })
  );
  const fernMat = track(
    new THREE.MeshStandardMaterial({ color: 0x4d7c0f, roughness: 0.72, side: THREE.DoubleSide })
  );

  // 1. Irregular Craggy Forest Rock Base (No Circle Plinth)
  const mainRock = new THREE.Mesh(
    track(new THREE.DodecahedronGeometry(1.15, 1)),
    darkStoneMat
  );
  mainRock.scale.set(1.35, 0.48, 1.1);
  mainRock.position.set(0, 0.34, 0);
  mainRock.rotation.y = 0.4;
  group.add(mainRock);

  const sideBoulder = new THREE.Mesh(
    track(new THREE.DodecahedronGeometry(0.68, 1)),
    darkStoneMat
  );
  sideBoulder.scale.set(1.1, 0.72, 0.95);
  sideBoulder.position.set(-0.85, 0.42, 0.25);
  sideBoulder.rotation.set(0.2, 0.9, -0.15);
  group.add(sideBoulder);

  // 2. Ancient Tilted Stone Obelisk Reclaimed by Moss
  const monolith = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.62, 1.75, 0.48)),
    darkStoneMat
  );
  monolith.position.set(0.18, 1.15, -0.18);
  monolith.rotation.set(0.06, -0.24, -0.09);
  group.add(monolith);

  // 3. Lush Velvet Moss Cushions Blanketing Stone & Monolith
  const cushionGeo = track(new THREE.SphereGeometry(0.45, 16, 12));
  [
    { x: 0.16, y: 1.98, z: -0.16, sx: 0.85, sy: 0.36, sz: 0.72, rz: -0.09 },
    { x: -0.25, y: 0.66, z: 0.28, sx: 1.45, sy: 0.42, sz: 1.15, rz: 0.05 },
    { x: 0.58, y: 0.62, z: 0.22, sx: 1.15, sy: 0.38, sz: 0.95, rz: -0.08 },
    { x: -0.82, y: 0.76, z: 0.24, sx: 0.95, sy: 0.36, sz: 0.85, rz: 0.12 },
    { x: 0.28, y: 1.28, z: 0.06, sx: 0.52, sy: 0.45, sz: 0.34, rz: 0.15 },
  ].forEach((c) => {
    const mound = new THREE.Mesh(cushionGeo, mossMat);
    mound.scale.set(c.sx, c.sy, c.sz);
    mound.position.set(c.x, c.y, c.z);
    mound.rotation.z = c.rz;
    group.add(mound);
  });

  // 4. Rotting Hollow Log & Bioluminescent Shelf Mushrooms
  const log = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.18, 0.22, 1.15, 12)),
    barkMat
  );
  log.position.set(0.72, 0.48, 0.42);
  log.rotation.set(0.12, 0.55, Math.PI / 2 - 0.14);
  group.add(log);

  // Cluster of glowing forest mushrooms
  [
    { x: 0.45, y: 0.76, z: 0.36, s: 1.0 },
    { x: 0.56, y: 0.72, z: 0.46, s: 0.72 },
    { x: 0.38, y: 0.71, z: 0.48, s: 0.58 },
    { x: -0.1, y: 1.48, z: 0.06, s: 0.68 },
  ].forEach((m) => {
    const mush = new THREE.Group();
    mush.position.set(m.x, m.y, m.z);
    mush.scale.setScalar(m.s);

    const stalk = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.025, 0.036, 0.22, 8)),
      mushroomCapMat
    );
    stalk.position.y = 0.11;

    const cap = new THREE.Mesh(
      track(new THREE.SphereGeometry(0.12, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55)),
      mushroomCapMat
    );
    cap.position.y = 0.2;

    mush.add(stalk, cap);
    group.add(mush);
  });

  // 5. Unfurling Woodland Fern Fronds
  const frondGeo = track(new THREE.ConeGeometry(0.14, 0.65, 5));
  frondGeo.scale(1.6, 1, 0.12);
  [
    { x: -0.52, y: 0.78, z: -0.15, rx: -0.45, ry: 0.5, rz: 0.48 },
    { x: -0.42, y: 0.8, z: -0.25, rx: -0.55, ry: -0.2, rz: 0.25 },
    { x: 0.62, y: 0.72, z: -0.28, rx: -0.4, ry: -0.6, rz: -0.52 },
  ].forEach((f) => {
    const frond = new THREE.Mesh(frondGeo, fernMat);
    frond.position.set(f.x, f.y, f.z);
    frond.rotation.set(f.rx, f.ry, f.rz);
    group.add(frond);
  });

  // 6. Floating Bioluminescent Forest Spores
  const sporeCount = 55;
  const sporePos = new Float32Array(sporeCount * 3);
  const sporeBase = [];
  for (let i = 0; i < sporeCount; i++) {
    const x = (Math.random() - 0.5) * 2.6;
    const y = 0.5 + Math.random() * 1.9;
    const z = (Math.random() - 0.5) * 2.4;
    sporePos[i * 3] = x;
    sporePos[i * 3 + 1] = y;
    sporePos[i * 3 + 2] = z;
    sporeBase.push({ x, y, z, speed: 0.2 + Math.random() * 0.35 });
  }

  const sporeGeo = track(new THREE.BufferGeometry());
  sporeGeo.setAttribute('position', new THREE.BufferAttribute(sporePos, 3));
  const sporeMat = track(
    new THREE.PointsMaterial({
      color: 0xbef264,
      size: 0.045,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  const spores = new THREE.Points(sporeGeo, sporeMat);
  group.add(spores);

  return {
    group,
    background: 'radial-gradient(circle at 50% 42%, #1e3322 0%, #0e1a11 65%, #060b07 100%)',
    description:
      'Surrender to slow forest-floor sovereignty—where ancient cracked monoliths, plush velvet moss cushions, glowing shelf mushrooms, and drifting woodland spores reclaim the dark.',
    update(t = 0, bounce = 0, spring = 0) {
      const pos = spores.geometry.attributes.position.array;
      for (let i = 0; i < sporeCount; i++) {
        const b = sporeBase[i];
        pos[i * 3] = b.x + Math.sin(t * 0.9 + i) * 0.08;
        pos[i * 3 + 1] = 0.45 + ((b.y + t * b.speed * 0.22) % 1.95);
      }
      spores.geometry.attributes.position.needsUpdate = true;

      const pulse = 1 + Math.sin(t * 2.4) * 0.14;
      sporeGlow.intensity = 3.6 * pulse + bounce * 1.2;
      mushroomCapMat.emissiveIntensity = 0.65 * pulse + bounce * 0.4;
      group.scale.setScalar(1 + spring * 0.16);
    },
    dispose() {
      disposables.forEach((d) => d.dispose?.());
    },
  };
}
