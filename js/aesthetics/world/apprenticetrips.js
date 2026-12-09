// js/aesthetics/world/apprenticetrips.js
import * as THREE from 'three';

function createWorkbenchWoodTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#9c6644';
  ctx.fillRect(0, 0, 256, 256);

  let seed = 3719;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let y = 0; y < 256; y += 3) {
    ctx.fillStyle = rand() > 0.5 ? 'rgba(67, 40, 24, 0.18)' : 'rgba(230, 204, 178, 0.14)';
    ctx.fillRect(0, y, 256, 2);
  }

  // Plank seam
  ctx.fillStyle = 'rgba(43, 24, 14, 0.45)';
  ctx.fillRect(0, 126, 256, 3);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  return tex;
}

function createTravelMapTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 192;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');

  // Warm parchment map base
  ctx.fillStyle = '#f5ebe0';
  ctx.fillRect(0, 0, 192, 128);

  // Stylized coastal continents
  ctx.fillStyle = '#a3b18a';
  ctx.beginPath();
  ctx.arc(48, 56, 28, 0, Math.PI * 2);
  ctx.arc(138, 72, 34, 0, Math.PI * 2);
  ctx.fill();

  // Dashed itinerary flight/train route
  ctx.strokeStyle = '#bc4749';
  ctx.lineWidth = 3;
  ctx.setLineDash([6, 5]);
  ctx.beginPath();
  ctx.moveTo(48, 56);
  ctx.quadraticCurveTo(92, 24, 138, 72);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createApprenticeTrips() {
  const group = new THREE.Group();
  const disposables = [];
  const track = (x) => (disposables.push(x), x);

  // Lighting: Sunlit artisan studio window + warm terracotta bounce
  group.add(new THREE.AmbientLight(0x8c7365, 0.95));
  group.add(new THREE.HemisphereLight(0xfffbeb, 0x3b2618, 0.75));

  const studioSun = new THREE.DirectionalLight(0xfff3d6, 2.05);
  studioSun.position.set(3.6, 5.8, 3.8);
  group.add(studioSun);

  const kilnWarmth = new THREE.PointLight(0xf59e0b, 2.6, 10, 1.3);
  kilnWarmth.position.set(-1.1, 1.5, 0.9);
  group.add(kilnWarmth);

  // Materials
  const benchWoodMat = track(
    new THREE.MeshStandardMaterial({
      map: track(createWorkbenchWoodTexture()),
      roughness: 0.72,
    })
  );
  const castIronMat = track(
    new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.45, metalness: 0.75 })
  );
  const clayMat = track(
    new THREE.MeshStandardMaterial({ color: 0xc86d51, roughness: 0.62, metalness: 0.04 })
  );
  const glazedCeramicMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0x3a5a40,
      roughness: 0.16,
      clearcoat: 0.9,
      clearcoatRoughness: 0.1,
    })
  );
  const leatherMat = track(
    new THREE.MeshStandardMaterial({ color: 0x6f4518, roughness: 0.55 })
  );
  const brassMat = track(
    new THREE.MeshStandardMaterial({ color: 0xd4a359, roughness: 0.28, metalness: 0.88 })
  );
  const mapMat = track(
    new THREE.MeshStandardMaterial({ map: track(createTravelMapTexture()), roughness: 0.78 })
  );
  const passportMat = track(
    new THREE.MeshStandardMaterial({ color: 0x1d3557, roughness: 0.5 })
  );

  // 1. Artisan Timber Workbench Slab (Rectangular, No Circle Base)
  const workbench = new THREE.Mesh(
    track(new THREE.BoxGeometry(2.45, 0.16, 1.7)),
    benchWoodMat
  );
  workbench.position.set(0, 0.08, 0);
  group.add(workbench);

  const floorY = 0.16;

  // 2. Spinning Pottery Wheel & Freshly Thrown Terracotta Amphora (Center Left)
  const wheelGroup = new THREE.Group();
  wheelGroup.position.set(-0.36, floorY, -0.05);

  const wheelPedestal = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.42, 0.48, 0.24, 22)),
    castIronMat
  );
  wheelPedestal.position.y = 0.12;

  const splashPan = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.56, 0.5, 0.09, 24)),
    glazedCeramicMat
  );
  splashPan.position.y = 0.26;

  const spinningHead = new THREE.Group();
  spinningHead.position.y = 0.31;

  const metalWheel = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.44, 0.44, 0.03, 24)),
    castIronMat
  );

  // Hand-thrown clay vase on the wheel head
  const potPoints = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.16, 0.02),
    new THREE.Vector2(0.28, 0.26),
    new THREE.Vector2(0.24, 0.52),
    new THREE.Vector2(0.13, 0.68),
    new THREE.Vector2(0.19, 0.78),
    new THREE.Vector2(0.16, 0.78),
  ];
  const clayVase = new THREE.Mesh(
    track(new THREE.LatheGeometry(potPoints, 24)),
    clayMat
  );
  clayVase.position.y = 0.015;

  spinningHead.add(metalWheel, clayVase);
  wheelGroup.add(wheelPedestal, splashPan, spinningHead);
  group.add(wheelGroup);

  // 3. Folded Travel Map, Passport & Brass Compass (Right)
  const mapGroup = new THREE.Group();
  mapGroup.position.set(0.62, floorY + 0.015, -0.14);
  mapGroup.rotation.y = -0.26;

  const mapSheet = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.84, 0.02, 0.58)),
    mapMat
  );
  mapGroup.add(mapSheet);

  // Navy passport with gold emblem resting on corner of map
  const passport = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.26, 0.03, 0.36)),
    passportMat
  );
  passport.position.set(0.22, 0.025, 0.12);
  passport.rotation.y = 0.32;

  const goldStamp = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.045, 0.045, 0.032, 16)),
    brassMat
  );
  goldStamp.position.set(0.22, 0.026, 0.12);

  mapGroup.add(passport, goldStamp);
  group.add(mapGroup);

  // 4. Leather Tool Roll & Wooden Sculpting Ribs / Chisels (Foreground)
  const toolGroup = new THREE.Group();
  toolGroup.position.set(0.52, floorY, 0.44);
  toolGroup.rotation.y = -0.18;

  const leatherMatRoll = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.76, 0.025, 0.42)),
    leatherMat
  );
  leatherMatRoll.position.y = 0.012;
  toolGroup.add(leatherMatRoll);

  // Wooden modeling tools laid across the leather roll
  [-0.22, -0.06, 0.1].forEach((tx, idx) => {
    const tool = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.016, 0.012, 0.36, 10)),
      benchWoodMat
    );
    tool.rotation.set(Math.PI / 2, 0, (idx - 1) * 0.08);
    tool.position.set(tx, 0.036, 0);

    const tip = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.038, 0.012, 0.07)),
      brassMat
    );
    tip.position.set(tx, 0.036, 0.19);
    toolGroup.add(tool, tip);
  });

  group.add(toolGroup);

  return {
    group,
    background: 'radial-gradient(circle at 50% 40%, #4a3525 0%, #241911 65%, #120c08 100%)',
    description:
      'Trade passive sightseeing for hands-on cultural craft—where spinning pottery wheels, hand-thrown terracotta, stamped passports, and artisan tool rolls turn travel into lifelong mastery.',
    update(t = 0, bounce = 0, spring = 0) {
      spinningHead.rotation.y = t * 1.45 + bounce * 1.8;
      kilnWarmth.intensity = 2.6 + Math.sin(t * 2.0) * 0.22 + bounce * 0.9;
      group.scale.setScalar(1 + spring * 0.16);
    },
    dispose() {
      disposables.forEach((d) => d.dispose?.());
    },
  };
}

