import * as THREE from 'three';

function createBerryGlazeTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  // Strawberry-milk pastel pink glaze base
  ctx.fillStyle = '#f9a8d4';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  let seed = 2004;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  // Soft cream & berry swirl streaks
  for (let i = 0; i < 28; i++) {
    const x = rand() * canvas.width;
    const y = rand() * canvas.height;
    const r = 16 + rand() * 28;
    const grad = ctx.createRadialGradient(x, y, 2, x, y, r);
    grad.addColorStop(0, rand() > 0.45 ? 'rgba(255, 251, 235, 0.34)' : 'rgba(244, 114, 182, 0.28)');
    grad.addColorStop(1, 'rgba(249, 168, 212, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Tiny sweet sugar / seed speckles
  for (let i = 0; i < 180; i++) {
    ctx.fillStyle = rand() > 0.5 ? 'rgba(255, 255, 255, 0.42)' : 'rgba(219, 39, 119, 0.22)';
    ctx.fillRect(rand() * canvas.width, rand() * canvas.height, 2.5, 2.5);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 4;
  return tex;
}

export function createCuteAlism() {
  const group = new THREE.Group();
  const disposables = [];
  const track = (x) => (disposables.push(x), x);

  // Soft pastel studio & sweet rim lighting
  group.add(new THREE.AmbientLight(0xfce7f3, 0.95));
  group.add(new THREE.HemisphereLight(0xfff1f2, 0xe9d5ff, 0.7));

  const keyLight = new THREE.DirectionalLight(0xfffbeb, 1.35);
  keyLight.position.set(2.5, 4, 3);
  group.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0xc084fc, 0.65);
  rimLight.position.set(-2.5, 1.5, -2);
  group.add(rimLight);

  // Shared Materials
  const glazeTex = track(createBerryGlazeTexture());

  const puffMat = track(
    new THREE.MeshPhysicalMaterial({
      map: glazeTex,
      color: 0xfbcfe8,
      emissive: 0xf472b6,
      emissiveIntensity: 0.26,
      roughness: 0.14,
      metalness: 0.02,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
    })
  );

  const creamMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xfffbeb,
      roughness: 0.14,
      metalness: 0.02,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
    })
  );

  const mintMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0x6ee7b7,
      emissive: 0x10b981,
      emissiveIntensity: 0.18,
      roughness: 0.18,
      clearcoat: 0.85,
    })
  );

  const lilacMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xd8b4fe,
      emissive: 0xa855f7,
      emissiveIntensity: 0.2,
      roughness: 0.16,
      clearcoat: 0.9,
    })
  );

  const berryAccentMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xfb7185,
      emissive: 0xe11d48,
      emissiveIntensity: 0.24,
      roughness: 0.16,
      clearcoat: 0.9,
    })
  );

  // 1. Chubby Berry-Cream Core + Whipped Crown & Collar
  const coreGroup = new THREE.Group();
  const berryCore = new THREE.Mesh(track(new THREE.SphereGeometry(0.54, 32, 32)), puffMat);
  berryCore.scale.set(1.12, 0.95, 1.12);
  coreGroup.add(berryCore);

  // Fluffy cream cap / dollop on top with a tiny mint leaf accent
  const creamCap = new THREE.Mesh(track(new THREE.SphereGeometry(0.32, 24, 24)), creamMat);
  creamCap.scale.set(1.15, 0.65, 1.15);
  creamCap.position.set(0, 0.48, 0);
  coreGroup.add(creamCap);

  const leafGeo = track(new THREE.SphereGeometry(0.11, 12, 10));
  leafGeo.scale(1.5, 0.25, 0.65);
  const leafL = new THREE.Mesh(leafGeo, mintMat);
  leafL.position.set(-0.11, 0.58, 0.05);
  leafL.rotation.set(0.2, 0.3, 0.35);

  const leafR = new THREE.Mesh(leafGeo, mintMat);
  leafR.position.set(0.11, 0.58, 0.05);
  leafR.rotation.set(0.2, -0.3, -0.35);

  coreGroup.add(leafL, leafR);

  // Whipped cream collar puffs ringing the lower waist
  const collarPuffs = [];
  const collarCount = 8;
  const puffGeo = track(new THREE.SphereGeometry(0.13, 16, 16));
  for (let i = 0; i < collarCount; i++) {
    const angle = (i / collarCount) * Math.PI * 2;
    const puff = new THREE.Mesh(puffGeo, creamMat);
    puff.scale.set(1.1, 0.85, 1.1);
    puff.position.set(Math.cos(angle) * 0.54, -0.24, Math.sin(angle) * 0.54);
    coreGroup.add(puff);
    collarPuffs.push({ mesh: puff, angle });
  }

  group.add(coreGroup);

  // 2. Orbiting Sprinkles & Cute Pastel Charms
  const sprinkles = [];
  const sprinkleGeo = track(new THREE.CapsuleGeometry(0.036, 0.11, 6, 12));
  const charmGeo = track(new THREE.OctahedronGeometry(0.095, 0));

  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    const isCharm = i % 2 === 1;
    const charmMat = i % 4 === 1 ? lilacMat : berryAccentMat;
    const item = new THREE.Mesh(isCharm ? charmGeo : sprinkleGeo, isCharm ? charmMat : creamMat);
    item.position.set(Math.cos(a) * 1.02, 0, Math.sin(a) * 1.02);
    item.rotation.z = a;
    group.add(item);
    sprinkles.push({
      mesh: item,
      angle: a,
      phase: i * 0.55,
      isCharm,
    });
  }

  return {
    group,
    description:
      'Over-the-top pastel cuteness—chubby rounded shapes, strawberry-cream glaze, whipped cream puffs, pastel charms, buoyant motion, and unapologetic sweetness.',
    background: 'radial-gradient(circle at 50% 30%, #fbcfe8 0%, #f472b6 55%, #c084fc 100%)',
    update(t = 0, bounce = 0, spring = 0) {
      const squash = Math.sin(t * 2.1) * 0.05 + bounce * 0.06;
      const stretch = Math.cos(t * 2.1) * 0.05;

      berryCore.scale.set(1.12 + squash, 0.95 + stretch, 1.12 + squash);
      creamCap.position.y = 0.48 + stretch * 0.35;
      coreGroup.rotation.y = Math.sin(t * 0.55) * 0.18;

      collarPuffs.forEach((p, idx) => {
        p.mesh.position.y = -0.24 + Math.sin(t * 2.3 + idx * 0.7) * 0.025;
      });

      sprinkles.forEach((s) => {
        const a = s.angle + t * 0.4;
        const r = 1.02 + bounce * 0.05;
        s.mesh.position.x = Math.cos(a) * r;
        s.mesh.position.z = Math.sin(a) * r;
        s.mesh.position.y = Math.sin(t * 2.0 + s.phase) * 0.14 + bounce * 0.06;

        if (s.isCharm) {
          s.mesh.rotation.y = t * 1.4 + s.phase;
          s.mesh.rotation.x = t * 0.8;
        } else {
          s.mesh.rotation.z = a + Math.sin(t * 1.5 + s.phase) * 0.25;
        }
      });

      group.scale.setScalar(1 + spring * 0.25);
    },
    dispose() {
      disposables.forEach((d) => d.dispose?.());
    },
  };
}