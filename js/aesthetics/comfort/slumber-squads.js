// js/aesthetics/comfort/slumber-squads.js
import * as THREE from 'three';

function createGinghamTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#fdf6f9';
  ctx.fillRect(0, 0, 256, 256);

  ctx.fillStyle = 'rgba(216, 180, 226, 0.42)';
  for (let y = 0; y < 256; y += 32) {
    ctx.fillRect(0, y, 256, 16);
  }
  for (let x = 0; x < 256; x += 32) {
    ctx.fillRect(x, 0, 16, 256);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  return tex;
}

export function createSlumberSquads() {
  const group = new THREE.Group();
  const disposables = [];
  const track = (x) => (disposables.push(x), x);

  // Lighting: Soft lavender twilight + warm fairy-light & movie screen glow
  group.add(new THREE.AmbientLight(0x7c6f94, 0.95));
  group.add(new THREE.HemisphereLight(0xf3e8ff, 0x241b35, 0.7));

  const fairyGlow = new THREE.PointLight(0xffd6a5, 3.2, 10, 1.3);
  fairyGlow.position.set(0, 1.45, 0.35);
  group.add(fairyGlow);

  const screenLight = new THREE.DirectionalLight(0xc4b5fd, 1.2);
  screenLight.position.set(2.5, 3.2, 3.5);
  group.add(screenLight);

  // Materials
  const ginghamMat = track(
    new THREE.MeshStandardMaterial({ map: track(createGinghamTexture()), roughness: 0.88 })
  );
  const lilacMat = track(
    new THREE.MeshStandardMaterial({ color: 0xc8b6ff, roughness: 0.85 })
  );
  const blushMat = track(
    new THREE.MeshStandardMaterial({ color: 0xffc8dd, roughness: 0.85 })
  );
  const butterMat = track(
    new THREE.MeshStandardMaterial({ color: 0xffe599, roughness: 0.82 })
  );
  const skyMat = track(
    new THREE.MeshStandardMaterial({ color: 0xbde0fe, roughness: 0.85 })
  );
  const birchMat = track(
    new THREE.MeshStandardMaterial({ color: 0xd4a373, roughness: 0.65 })
  );
  const ceramicMat = track(
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3 })
  );
  const bulbMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xfff3b0,
      emissive: 0xffb703,
      emissiveIntensity: 2.0,
      roughness: 0.25,
    })
  );

  // 1. Quilted Gingham Mattress Plinth Base
  const floor = new THREE.Mesh(
    track(new THREE.CylinderGeometry(2.6, 2.75, 0.24, 28)),
    ginghamMat
  );
  floor.position.y = 0.12;
  group.add(floor);
  const floorY = 0.24;

  // 2. Draped A-Frame Blanket Canopy
  const tentGroup = new THREE.Group();
  tentGroup.position.set(0, floorY, -0.15);

  const poleGeo = track(new THREE.CylinderGeometry(0.032, 0.032, 2.15, 10));
  const ridgePole = new THREE.Mesh(poleGeo, birchMat);
  ridgePole.rotation.x = Math.PI / 2;
  ridgePole.position.y = 1.42;

  const legGeo = track(new THREE.CylinderGeometry(0.028, 0.028, 1.75, 10));
  [
    [-0.68, -0.95, 0.42],
    [0.68, -0.95, -0.42],
    [-0.68, 0.95, 0.42],
    [0.68, 0.95, -0.42],
  ].forEach(([lx, lz, rz]) => {
    const leg = new THREE.Mesh(legGeo, birchMat);
    leg.position.set(lx, 0.72, lz);
    leg.rotation.z = rz;
    tentGroup.add(leg);
  });

  // Left & right draped blanket panels
  const panelGeo = track(new THREE.BoxGeometry(0.04, 1.78, 2.02));
  const leftBlanket = new THREE.Mesh(panelGeo, lilacMat);
  leftBlanket.position.set(-0.68, 0.74, 0);
  leftBlanket.rotation.z = -0.44;

  const rightBlanket = new THREE.Mesh(panelGeo, blushMat);
  rightBlanket.position.set(0.68, 0.74, 0);
  rightBlanket.rotation.z = 0.44;

  tentGroup.add(ridgePole, leftBlanket, rightBlanket);
  group.add(tentGroup);

  // 3. Glowing Fairy Light Garland Across Front Opening
  const fairyBulbs = [];
  const bulbGeo = track(new THREE.SphereGeometry(0.038, 10, 10));
  const bulbCount = 9;
  for (let i = 0; i < bulbCount; i++) {
    const u = i / (bulbCount - 1);
    const x = -1.15 + u * 2.3;
    const sag = Math.sin(u * Math.PI) * 0.24;
    const y = floorY + 1.38 - Math.abs(u - 0.5) * 1.15 - sag;
    const bulb = new THREE.Mesh(bulbGeo, bulbMat);
    bulb.position.set(x, y, 0.84);
    group.add(bulb);
    fairyBulbs.push(bulb);
  }

  // 4. Plush Throw Pillows & Cloud Cushion Inside Fort
  function addPillow(x, y, z, rx, ry, rz, mat, scale = 1) {
    const pillow = new THREE.Mesh(
      track(new THREE.SphereGeometry(0.32, 16, 14)),
      mat
    );
    pillow.scale.set(1.25 * scale, 0.48 * scale, 1.05 * scale);
    pillow.position.set(x, y, z);
    pillow.rotation.set(rx, ry, rz);
    group.add(pillow);
    return pillow;
  }

  addPillow(-0.48, floorY + 0.14, -0.25, 0.25, 0.3, -0.1, skyMat, 1.05);
  addPillow(0.45, floorY + 0.14, -0.2, 0.22, -0.35, 0.12, butterMat, 1.05);
  addPillow(0.0, floorY + 0.16, -0.45, 0.35, 0.05, 0.0, blushMat, 1.15);
  addPillow(-0.28, floorY + 0.11, 0.28, 0.08, 0.45, 0.04, lilacMat, 0.9);

  // 5. Movie-Night Popcorn Bowl (Foreground Right)
  const bowlGroup = new THREE.Group();
  bowlGroup.position.set(0.36, floorY, 0.42);

  const bowl = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.24, 0.15, 0.2, 18)),
    ceramicMat
  );
  bowl.position.y = 0.1;
  bowlGroup.add(bowl);

  const kernelGeo = track(new THREE.DodecahedronGeometry(0.048, 0));
  for (let i = 0; i < 14; i++) {
    const angle = (i / 14) * Math.PI * 2;
    const r = (i % 3) * 0.065;
    const kernel = new THREE.Mesh(kernelGeo, butterMat);
    kernel.position.set(
      Math.cos(angle) * r,
      0.2 + (2 - (i % 3)) * 0.025,
      Math.sin(angle) * r
    );
    kernel.rotation.set(i, i * 0.7, 0);
    bowlGroup.add(kernel);
  }

  group.add(bowlGroup);

  return {
    group,
    background: 'radial-gradient(circle at 50% 40%, #3d3154 0%, #1d172b 65%, #0e0b16 100%)',
    description:
      'Build the ultimate nostalgic sleepover sanctuary—where draped pastel blanket forts, twinkling fairy lights, plush throw pillows, and late-night popcorn bowls bring everyone together offline.',
    update(t = 0, bounce = 0, spring = 0) {
      const twinkle = 1 + Math.sin(t * 3.2) * 0.12;
      fairyGlow.intensity = 3.2 * twinkle + bounce * 1.1;
      bulbMat.emissiveIntensity = 2.0 * twinkle + bounce * 0.5;

      for (let i = 0; i < fairyBulbs.length; i++) {
        const s = 1 + Math.sin(t * 4 + i * 0.9) * 0.12 + bounce * 0.25;
        fairyBulbs[i].scale.setScalar(s);
      }

      group.scale.setScalar(1 + spring * 0.16);
    },
    dispose() {
      disposables.forEach((d) => d.dispose?.());
    },
  };
}
