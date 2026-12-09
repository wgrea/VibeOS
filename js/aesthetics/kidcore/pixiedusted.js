// js/aesthetics/kidcore/pixiedusted.js
import * as THREE from 'three';

function createWingShimmerTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createRadialGradient(80, 128, 12, 128, 128, 130);
  grad.addColorStop(0.0, 'rgba(255, 255, 255, 0.92)');
  grad.addColorStop(0.45, 'rgba(244, 114, 182, 0.65)');
  grad.addColorStop(0.75, 'rgba(167, 139, 250, 0.55)');
  grad.addColorStop(1.0, 'rgba(56, 189, 248, 0.35)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  // Delicate gossamer wing veins
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
  ctx.lineWidth = 2.5;
  [,
 ,
 ,
 ,
  ].forEach(([x1, y1, x2, y2]) => {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.quadraticCurveTo((x1 + x2) * 0.5, y1 - 65, x2, y2);
    ctx.stroke();
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createPixiedusted() {
  const group = new THREE.Group();
  const disposables = [];
  const track = (x) => (disposables.push(x), x);

  // Lighting: Enchanted pastel twilight + warm golden pixie-dust glow
  group.add(new THREE.AmbientLight(0x8b7aa8, 0.95));
  group.add(new THREE.HemisphereLight(0xfdf2f8, 0x1e1b4b, 0.8));

  const moonKey = new THREE.DirectionalLight(0xfffbeb, 1.9);
  moonKey.position.set(3.4, 5.8, 3.8);
  group.add(moonKey);

  const pixieGlow = new THREE.PointLight(0xfde047, 3.4, 10, 1.3);
  pixieGlow.position.set(0.2, 1.35, 0.65);
  group.add(pixieGlow);

  // Materials
  const mossRockMat = track(
    new THREE.MeshStandardMaterial({ color: 0x3f6212, roughness: 0.88 })
  );
  const earthRockMat = track(
    new THREE.MeshStandardMaterial({ color: 0x4c3a51, roughness: 0.9 })
  );
  const wingMat = track(
    new THREE.MeshPhysicalMaterial({
      map: track(createWingShimmerTexture()),
      roughness: 0.14,
      metalness: 0.1,
      transmission: 0.55,
      transparent: true,
      opacity: 0.86,
      iridescence: 1.0,
      side: THREE.DoubleSide,
    })
  );
  const goldWandMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      emissive: 0xfacc15,
      emissiveIntensity: 0.85,
      roughness: 0.2,
      metalness: 0.85,
    })
  );
  const pastelPinkMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xf472b6,
      emissive: 0x9d174d,
      emissiveIntensity: 0.35,
      roughness: 0.45,
    })
  );
  const lavenderMat = track(
    new THREE.MeshStandardMaterial({ color: 0xc084fc, roughness: 0.5 })
  );
  const creamStalkMat = track(
    new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.65 })
  );

  // 1. Floating Mossy Fairy Mound (Organic Dodecahedron Cluster, No Circle Base)
  const lowerRock = new THREE.Mesh(
    track(new THREE.DodecahedronGeometry(0.95, 1)),
    earthRockMat
  );
  lowerRock.scale.set(1.35, 0.45, 1.15);
  lowerRock.position.set(0, 0.22, 0);
  lowerRock.rotation.y = 0.35;
  group.add(lowerRock);

  const mossTop = new THREE.Mesh(
    track(new THREE.DodecahedronGeometry(0.92, 1)),
    mossRockMat
  );
  mossTop.scale.set(1.38, 0.28, 1.18);
  mossTop.position.set(0, 0.38, 0);
  mossTop.rotation.y = 0.35;
  group.add(mossTop);

  const floorY = 0.52;

  // 2. Fluttering Iridescent Gossamer Fairy Wings (Center)
  const wingPair = new THREE.Group();
  wingPair.position.set(-0.08, floorY + 0.62, -0.05);

  const upperWingGeo = track(new THREE.CircleGeometry(0.46, 24));
  const lowerWingGeo = track(new THREE.CircleGeometry(0.32, 20));

  const leftWingPivot = new THREE.Group();
  const leftUpper = new THREE.Mesh(upperWingGeo, wingMat);
  leftUpper.scale.set(1.25, 0.78, 1);
  leftUpper.position.set(-0.46, 0.22, 0);
  leftUpper.rotation.z = 0.32;

  const leftLower = new THREE.Mesh(lowerWingGeo, wingMat);
  leftLower.scale.set(1.1, 0.85, 1);
  leftLower.position.set(-0.34, -0.18, 0.02);
  leftLower.rotation.z = -0.25;
  leftWingPivot.add(leftUpper, leftLower);

  const rightWingPivot = new THREE.Group();
  const rightUpper = new THREE.Mesh(upperWingGeo, wingMat);
  rightUpper.scale.set(1.25, 0.78, 1);
  rightUpper.position.set(0.46, 0.22, 0);
  rightUpper.rotation.z = -0.32;

  const rightLower = new THREE.Mesh(lowerWingGeo, wingMat);
  rightLower.scale.set(1.1, 0.85, 1);
  rightLower.position.set(0.34, -0.18, 0.02);
  rightLower.rotation.z = 0.25;
  rightWingPivot.add(rightUpper, rightLower);

  wingPair.add(leftWingPivot, rightWingPivot);
  group.add(wingPair);

  // 3. Glowing Star-Tipped Fairy Wand Leaning Against Toadstool (Right)
  const wandGroup = new THREE.Group();
  wandGroup.position.set(0.55, floorY + 0.42, 0.16);
  wandGroup.rotation.set(0.15, -0.2, -0.36);

  const wandShaft = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.018, 0.024, 0.92, 10)),
    lavenderMat
  );

  // 5-pointed star made of two overlapping triangles
  const starShape = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? 0.16 : 0.07;
    const a = (i / 10) * Math.PI * 2 + Math.PI / 2;
    const sx = Math.cos(a) * r;
    const sy = Math.sin(a) * r;
    if (i === 0) starShape.moveTo(sx, sy);
    else starShape.lineTo(sx, sy);
  }
  starShape.closePath();

  const starGeo = track(
    new THREE.ExtrudeGeometry(starShape, { depth: 0.04, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.01 })
  );
  starGeo.center();
  const starTip = new THREE.Mesh(starGeo, goldWandMat);
  starTip.position.y = 0.5;

  wandGroup.add(wandShaft, starTip);
  group.add(wandGroup);

  // 4. Pastel Fairy-Ring Toadstools (Foreground Left & Back)
  [
    { x: -0.68, y: floorY - 0.04, z: 0.22, s: 1.0, capMat: pastelPinkMat },
    { x: -0.46, y: floorY - 0.06, z: 0.38, s: 0.68, capMat: lavenderMat },
    { x: 0.34, y: floorY - 0.04, z: -0.38, s: 0.85, capMat: pastelPinkMat },
  ].forEach((m) => {
    const shroom = new THREE.Group();
    shroom.position.set(m.x, m.y, m.z);
    shroom.scale.setScalar(m.s);

    const stalk = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.055, 0.075, 0.28, 12)),
      creamStalkMat
    );
    stalk.position.y = 0.14;

    const cap = new THREE.Mesh(
      track(new THREE.SphereGeometry(0.2, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55)),
      m.capMat
    );
    cap.position.y = 0.26;

    shroom.add(stalk, cap);
    group.add(shroom);
  });

  // 5. Swirling Golden Pixie Dust Ribbon Particles
  const dustCount = 75;
  const dustPos = new Float32Array(dustCount * 3);
  const dustAngles = new Float32Array(dustCount);
  const dustRadii = new Float32Array(dustCount);
  const dustHeights = new Float32Array(dustCount);

  for (let i = 0; i < dustCount; i++) {
    const u = i / dustCount;
    dustAngles[i] = u * Math.PI * 4;
    dustRadii[i] = 0.35 + Math.sin(u * Math.PI) * 0.72;
    dustHeights[i] = floorY + 0.1 + u * 1.35;
    dustPos[i * 3] = Math.cos(dustAngles[i]) * dustRadii[i];
    dustPos[i * 3 + 1] = dustHeights[i];
    dustPos[i * 3 + 2] = Math.sin(dustAngles[i]) * dustRadii[i];
  }

  const dustGeo = track(new THREE.BufferGeometry());
  dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
  const dustMat = track(
    new THREE.PointsMaterial({
      color: 0xfef08a,
      size: 0.055,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  const pixieDust = new THREE.Points(dustGeo, dustMat);
  group.add(pixieDust);

  return {
    group,
    background: 'radial-gradient(circle at 50% 38%, #4c1d95 0%, #2e1065 55%, #0f0722 100%)',
    description:
      'Step into a shimmering fairy-tale daydream—where fluttering gossamer wings, star-tipped wands, pastel toadstools, and swirling golden pixie dust turn everyday play into pure enchantment.',
    update(t = 0, bounce = 0, spring = 0) {
      // Gentle fairy wing flutter
      const flap = Math.sin(t * 6.5) * 0.24 + bounce * 0.35;
      leftWingPivot.rotation.y = 0.28 + flap;
      rightWingPivot.rotation.y = -0.28 - flap;
      wingPair.position.y = floorY + 0.62 + Math.sin(t * 2.4) * 0.04;

      // Swirling pixie dust spiral
      const pos = pixieDust.geometry.attributes.position.array;
      for (let i = 0; i < dustCount; i++) {
        const a = dustAngles[i] + t * 0.9;
        pos[i * 3] = Math.cos(a) * dustRadii[i];
        pos[i * 3 + 1] = dustHeights[i] + Math.sin(t * 2.2 + i) * 0.04;
        pos[i * 3 + 2] = Math.sin(a) * dustRadii[i];
      }
      pixieDust.geometry.attributes.position.needsUpdate = true;

      starTip.rotation.y = t * 1.2;
      pixieGlow.intensity = 3.4 + Math.sin(t * 2.8) * 0.35 + bounce * 1.2;
      group.scale.setScalar(1 + spring * 0.16);
    },
    dispose() {
      disposables.forEach((d) => d.dispose?.());
    },
  };
}
