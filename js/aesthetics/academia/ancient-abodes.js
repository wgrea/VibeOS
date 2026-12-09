// js/aesthetics/academia/ancient-abodes.js
import * as THREE from 'three';

function createLimestoneTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#d6c3a5';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  let seed = 4099;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  // Warm sandstone & limestone mineral grain
  for (let i = 0; i < 2800; i++) {
    const x = rand() * canvas.width;
    const y = rand() * canvas.height;
    ctx.fillStyle =
      rand() > 0.5 ? 'rgba(255, 248, 231, 0.12)' : 'rgba(92, 72, 48, 0.12)';
    ctx.fillRect(x, y, 2, 2);
  }

  // Subtle weathered stone courses
  ctx.strokeStyle = 'rgba(110, 88, 62, 0.35)';
  ctx.lineWidth = 2;
  const rows = 6;
  const rowH = canvas.height / rows;
  for (let r = 0; r < rows; r++) {
    const y = r * rowH;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(canvas.width, y);
    ctx.stroke();

    const offset = (r % 2) * 42;
    for (let x = offset; x < canvas.width; x += 84) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + rowH);
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.anisotropy = 4;
  return tex;
}

export function createAncientAbodes() {
  const group = new THREE.Group();
  const disposables = [];
  const track = (x) => (disposables.push(x), x);

  // Lighting: Warm golden-hour Mediterranean sun + terracotta bounce
  group.add(new THREE.AmbientLight(0x8c7355, 0.95));
  group.add(new THREE.HemisphereLight(0xffedd5, 0x3b2c1e, 0.7));

  const sunLight = new THREE.DirectionalLight(0xffcf87, 2.1);
  sunLight.position.set(4, 6.5, 3.5);
  group.add(sunLight);

  const rimLight = new THREE.PointLight(0xd98a4e, 2.2, 10, 1.2);
  rimLight.position.set(-1.8, 1.8, -1.6);
  group.add(rimLight);

  // Shared Materials
  const stoneTex = track(createLimestoneTexture());
  const limestoneMat = track(
    new THREE.MeshStandardMaterial({ map: stoneTex, roughness: 0.88, metalness: 0.04 })
  );
  const darkStoneMat = track(
    new THREE.MeshStandardMaterial({
      map: stoneTex,
      color: 0xa69276,
      roughness: 0.92,
      metalness: 0.05,
    })
  );
  const terracottaMat = track(
    new THREE.MeshStandardMaterial({ color: 0xb85d3b, roughness: 0.76, metalness: 0.06 })
  );
  const mossMat = track(
    new THREE.MeshStandardMaterial({ color: 0x4b5842, roughness: 0.95, metalness: 0.0 })
  );

  // 1. Stone Courtyard Floor Plinth (matched to ~2.6 radius standard)
  const floor = new THREE.Mesh(
    track(new THREE.CylinderGeometry(2.6, 2.75, 0.2, 28)),
    darkStoneMat
  );
  floor.position.y = 0.1;
  group.add(floor);

  const innerFloor = new THREE.Mesh(
    track(new THREE.CylinderGeometry(2.35, 2.35, 0.21, 28)),
    limestoneMat
  );
  innerFloor.position.y = 0.105;
  group.add(innerFloor);
  const floorY = 0.21;

  // 2. Helper to build a classical column (intact or weathered ruin)
  function buildColumn(x, z, height, isBroken = false, tiltZ = 0) {
    const colGroup = new THREE.Group();
    colGroup.position.set(x, floorY, z);
    colGroup.rotation.z = tiltZ;

    const baseBottom = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.56, 0.12, 0.56)),
      darkStoneMat
    );
    baseBottom.position.y = 0.06;
    colGroup.add(baseBottom);

    const torus = new THREE.Mesh(
      track(new THREE.TorusGeometry(0.21, 0.05, 10, 20)),
      limestoneMat
    );
    torus.rotation.x = Math.PI / 2;
    torus.position.y = 0.14;
    colGroup.add(torus);

    const shaft = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.17, 0.2, height, 16)),
      limestoneMat
    );
    shaft.position.y = 0.14 + height / 2;
    colGroup.add(shaft);

    if (!isBroken) {
      const neck = new THREE.Mesh(
        track(new THREE.CylinderGeometry(0.25, 0.17, 0.13, 16)),
        limestoneMat
      );
      neck.position.y = 0.14 + height + 0.065;
      colGroup.add(neck);

      const abacus = new THREE.Mesh(
        track(new THREE.BoxGeometry(0.56, 0.1, 0.56)),
        darkStoneMat
      );
      abacus.position.y = 0.14 + height + 0.18;
      colGroup.add(abacus);
    } else {
      const jagged = new THREE.Mesh(
        track(new THREE.DodecahedronGeometry(0.16, 0)),
        darkStoneMat
      );
      jagged.scale.set(1.1, 0.5, 1.1);
      jagged.position.y = 0.14 + height;
      jagged.rotation.set(0.3, 0.8, 0.2);
      colGroup.add(jagged);

      const moss = new THREE.Mesh(
        track(new THREE.SphereGeometry(0.13, 8, 8)),
        mossMat
      );
      moss.scale.set(1.2, 0.4, 1.0);
      moss.position.set(0.07, 0.14 + height + 0.02, 0.06);
      colGroup.add(moss);
    }

    group.add(colGroup);
  }

  // Semicircle of ancient columns & ruined architrave
  buildColumn(-1.45, -0.85, 1.95, false);
  buildColumn(-0.62, -1.5, 1.95, false);
  buildColumn(0.62, -1.5, 1.2, true, 0.04);
  buildColumn(1.45, -0.85, 0.75, true, -0.05);

  // Stone Architrave beam spanning the two intact left columns
  const beam = new THREE.Mesh(
    track(new THREE.BoxGeometry(1.42, 0.2, 0.48)),
    limestoneMat
  );
  beam.position.set(-1.035, floorY + 2.36, -1.175);
  beam.rotation.y = Math.atan2(0.65, 0.83);
  group.add(beam);

  // Fallen column drum resting in the foreground
  const fallenDrum = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.18, 0.19, 0.82, 16)),
    limestoneMat
  );
  fallenDrum.rotation.set(Math.PI / 2, 0.4, 0.65);
  fallenDrum.position.set(1.05, floorY + 0.18, 0.5);
  group.add(fallenDrum);

  // 3. Central Stone Pedestal & Terracotta Amphora Vase
  const pedestal = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.64, 0.48, 0.64)),
    darkStoneMat
  );
  pedestal.position.set(-0.1, floorY + 0.24, 0.12);
  group.add(pedestal);

  const amphoraPoints = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.11, 0.01),
    new THREE.Vector2(0.085, 0.08),
    new THREE.Vector2(0.21, 0.26),
    new THREE.Vector2(0.22, 0.38),
    new THREE.Vector2(0.1, 0.52),
    new THREE.Vector2(0.095, 0.63),
    new THREE.Vector2(0.145, 0.67),
    new THREE.Vector2(0.12, 0.67),
  ];
  const amphora = new THREE.Mesh(
    track(new THREE.LatheGeometry(amphoraPoints, 24)),
    terracottaMat
  );
  amphora.position.set(-0.1, floorY + 0.48, 0.12);
  group.add(amphora);

  const handleGeo = track(new THREE.TorusGeometry(0.085, 0.016, 8, 16, Math.PI * 1.1));
  const leftHandle = new THREE.Mesh(handleGeo, terracottaMat);
  leftHandle.position.set(-0.235, floorY + 0.97, 0.12);
  leftHandle.rotation.z = Math.PI * 0.45;
  group.add(leftHandle);

  const rightHandle = new THREE.Mesh(handleGeo, terracottaMat);
  rightHandle.position.set(0.035, floorY + 0.97, 0.12);
  rightHandle.rotation.z = -Math.PI * 0.45;
  group.add(rightHandle);

  // 4. Floating Golden Sunlit Dust Motes
  const moteCount = 90;
  const motePositions = new Float32Array(moteCount * 3);
  const moteBaseX = new Float32Array(moteCount);
  const moteBaseY = new Float32Array(moteCount);
  const moteSpeeds = new Float32Array(moteCount);

  for (let i = 0; i < moteCount; i++) {
    const x = (Math.random() - 0.5) * 4.2;
    const y = floorY + 0.15 + Math.random() * 2.5;
    motePositions[i * 3] = x;
    motePositions[i * 3 + 1] = y;
    motePositions[i * 3 + 2] = (Math.random() - 0.5) * 4.2;
    moteBaseX[i] = x;
    moteBaseY[i] = y;
    moteSpeeds[i] = 0.15 + Math.random() * 0.3;
  }

  const moteGeo = track(new THREE.BufferGeometry());
  moteGeo.setAttribute('position', new THREE.BufferAttribute(motePositions, 3));

  const moteMat = track(
    new THREE.PointsMaterial({
      color: 0xffdf9e,
      size: 0.04,
      transparent: true,
      opacity: 0.75,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );

  const dustMotes = new THREE.Points(moteGeo, moteMat);
  group.add(dustMotes);

  return {
    group,
    background: 'radial-gradient(circle at 50% 38%, #4a3826 0%, #241b13 65%, #140f0a 100%)',
    description:
      'Sun-bleached limestone ruins, fluted classical columns, weathered architraves, and aged terracotta amphorae bathed in warm Mediterranean stillness.',
    update(t = 0, bounce = 0, spring = 0) {
      const positions = dustMotes.geometry.attributes.position.array;
      for (let i = 0; i < moteCount; i++) {
        const idx = i * 3;
        positions[idx + 1] =
          floorY + 0.15 + ((moteBaseY[i] + t * moteSpeeds[i] * 0.25) % 2.5);
        positions[idx] = moteBaseX[i] + Math.sin(t * 0.7 + i) * 0.08;
      }
      dustMotes.geometry.attributes.position.needsUpdate = true;

      rimLight.intensity = 2.2 + Math.sin(t * 1.8) * 0.25 + bounce * 0.8;
      group.scale.setScalar(1 + spring * 0.16);
    },
    dispose() {
      disposables.forEach((d) => d.dispose?.());
    },
  };
}
