// js/aesthetics/liminal/detour-core.js
import * as THREE from 'three';

function createAsphaltTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  // Damp twilight asphalt base
  ctx.fillStyle = '#1e2229';
  ctx.fillRect(0, 0, 256, 256);

  let seed = 9043;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  // Aggregate gravel grit
  for (let i = 0; i < 3600; i++) {
    ctx.fillStyle =
      rand() > 0.5 ? 'rgba(203, 213, 225, 0.08)' : 'rgba(9, 11, 16, 0.25)';
    ctx.fillRect(rand() * 256, rand() * 256, 2, 2);
  }

  // Faded double-yellow highway centerline
  ctx.fillStyle = 'rgba(234, 179, 8, 0.68)';
  ctx.fillRect(120, 0, 5, 256);
  ctx.fillRect(131, 0, 5, 256);

  // Subtle tar crack line
  ctx.strokeStyle = 'rgba(10, 12, 16, 0.7)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(42, 0);
  ctx.lineTo(68, 95);
  ctx.lineTo(54, 180);
  ctx.lineTo(82, 256);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 2);
  return tex;
}

function createDetourSignTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  // High-visibility construction orange background
  ctx.fillStyle = '#ea580c';
  ctx.fillRect(0, 0, 256, 256);

  // Inner black border
  ctx.strokeStyle = '#09090b';
  ctx.lineWidth = 10;
  ctx.strokeRect(16, 16, 224, 224);

  // Rotate canvas -45deg so text reads horizontally when diamond is mounted
  ctx.save();
  ctx.translate(128, 128);
  ctx.rotate(-Math.PI / 4);

  ctx.fillStyle = '#09090b';
  ctx.font = 'bold 42px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('DETOUR', 0, -18);

  // Bold directional arrow
  ctx.fillRect(-58, 22, 86, 14);
  ctx.beginPath();
  ctx.moveTo(64, 29);
  ctx.lineTo(24, 4);
  ctx.lineTo(24, 54);
  ctx.closePath();
  ctx.fill();

  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createBarricadeStripeTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 64;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(0, 0, 256, 64);

  ctx.fillStyle = '#ea580c';
  for (let x = -64; x < 320; x += 48) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + 24, 0);
    ctx.lineTo(x + 56, 64);
    ctx.lineTo(x + 32, 64);
    ctx.closePath();
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createDetourCore() {
  const group = new THREE.Group();
  const disposables = [];
  const track = (x) => (disposables.push(x), x);

  // Lighting: Foggy sodium-vapor dusk + flashing amber hazard beacon
  group.add(new THREE.AmbientLight(0x475569, 0.9));
  group.add(new THREE.HemisphereLight(0x94a3b8, 0x0f172a, 0.65));

  const streetGlow = new THREE.DirectionalLight(0xcbd5e1, 1.35);
  streetGlow.position.set(-3.2, 5.5, 3.0);
  group.add(streetGlow);

  const hazardBeaconLight = new THREE.PointLight(0xff9e00, 4.5, 10, 1.3);
  hazardBeaconLight.position.set(-0.62, 1.88, -0.18);
  group.add(hazardBeaconLight);

  // Materials
  const asphaltMat = track(
    new THREE.MeshStandardMaterial({
      map: track(createAsphaltTexture()),
      roughness: 0.88,
      metalness: 0.06,
    })
  );
  const concreteMat = track(
    new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.92 })
  );
  const coneOrangeMat = track(
    new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.45 })
  );
  const reflectiveWhiteMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      emissive: 0xe2e8f0,
      emissiveIntensity: 0.25,
      roughness: 0.25,
    })
  );
  const steelPostMat = track(
    new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.35, metalness: 0.85 })
  );
  const signFaceMat = track(
    new THREE.MeshStandardMaterial({
      map: track(createDetourSignTexture()),
      roughness: 0.35,
      metalness: 0.12,
    })
  );
  const stripeRailMat = track(
    new THREE.MeshStandardMaterial({
      map: track(createBarricadeStripeTexture()),
      roughness: 0.4,
    })
  );
  const beaconGlassMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xffb703,
      emissive: 0xff8800,
      emissiveIntensity: 2.2,
      roughness: 0.2,
    })
  );

  // 1. Rectangular Highway Asphalt Slab (No Circle Base)
  const roadSlab = new THREE.Mesh(
    track(new THREE.BoxGeometry(2.35, 0.16, 2.15)),
    asphaltMat
  );
  roadSlab.position.set(0, 0.08, 0);
  group.add(roadSlab);

  const floorY = 0.16;

  // 2. Diamond DETOUR Road Sign & Flashing Hazard Beacon (Left)
  const signGroup = new THREE.Group();
  signGroup.position.set(-0.62, floorY, -0.22);
  signGroup.rotation.y = 0.24;

  const signFoot = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.46, 0.05, 0.46)),
    steelPostMat
  );
  signFoot.position.y = 0.025;

  const post = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.055, 1.48, 0.055)),
    steelPostMat
  );
  post.position.y = 0.76;

  const diamondBoard = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.68, 0.68, 0.025)),
    signFaceMat
  );
  diamondBoard.position.set(0, 1.16, 0.04);
  diamondBoard.rotation.z = Math.PI / 4;

  const beaconHousing = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.11, 0.08, 0.11)),
    coneOrangeMat
  );
  beaconHousing.position.set(0, 1.66, 0.04);

  const beaconLens = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.048, 0.048, 0.08, 14)),
    beaconGlassMat
  );
  beaconLens.position.set(0, 1.74, 0.04);

  signGroup.add(signFoot, post, diamondBoard, beaconHousing, beaconLens);
  group.add(signGroup);

  // 3. Striped Sawhorse Roadblock Barricade (Center Right)
  const barricadeGroup = new THREE.Group();
  barricadeGroup.position.set(0.38, floorY, -0.05);
  barricadeGroup.rotation.y = -0.28;

  const legGeo = track(new THREE.BoxGeometry(0.045, 0.78, 0.045));
  [
    [-0.44, -0.14, 0.22],
    [-0.44, 0.14, -0.22],
    [0.44, -0.14, 0.22],
    [0.44, 0.14, -0.22],
  ].forEach(([lx, lz, rx]) => {
    const leg = new THREE.Mesh(legGeo, steelPostMat);
    leg.position.set(lx, 0.37, lz);
    leg.rotation.x = rx;
    barricadeGroup.add(leg);
  });

  const topPlank = new THREE.Mesh(
    track(new THREE.BoxGeometry(1.06, 0.18, 0.035)),
    stripeRailMat
  );
  topPlank.position.set(0, 0.64, 0);

  const lowerPlank = new THREE.Mesh(
    track(new THREE.BoxGeometry(1.06, 0.14, 0.035)),
    stripeRailMat
  );
  lowerPlank.position.set(0, 0.38, 0);

  barricadeGroup.add(topPlank, lowerPlank);
  group.add(barricadeGroup);

  // 4. Reflective Traffic Cones Guiding the Detour (Foreground)
  function addTrafficCone(x, z) {
    const cone = new THREE.Group();
    cone.position.set(x, floorY, z);

    const base = new THREE.Mesh(
      track(new THREE.BoxGeometry(0.28, 0.035, 0.28)),
      coneOrangeMat
    );
    base.position.y = 0.018;

    const body = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.035, 0.11, 0.42, 16)),
      coneOrangeMat
    );
    body.position.y = 0.22;

    const collar = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.058, 0.082, 0.12, 16)),
      reflectiveWhiteMat
    );
    collar.position.y = 0.28;

    cone.add(base, body, collar);
    group.add(cone);
  }

  addTrafficCone(-0.68, 0.58);
  addTrafficCone(-0.12, 0.66);
  addTrafficCone(0.52, 0.56);

  // Concrete Jersey Barrier Curb Segment (Back Right)
  const jerseyBarrier = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.11, 0.22, 0.85, 6)),
    concreteMat
  );
  jerseyBarrier.rotation.set(0, 0.45, Math.PI / 2);
  jerseyBarrier.position.set(0.55, floorY + 0.18, -0.68);
  group.add(jerseyBarrier);

  return {
    group,
    background: 'radial-gradient(circle at 50% 38%, #334155 0%, #161d29 65%, #090c12 100%)',
    description:
      'Drift off the mapped route into foggy twilight stillness—where glowing orange detour diamonds, pulsing amber hazard beacons, reflective cones, and empty asphalt lead nowhere you planned.',
    update(t = 0, bounce = 0, spring = 0) {
      // Rhythmic hazard beacon strobe pulse
      const strobe = 0.55 + 0.45 * Math.sin(t * 5.2);
      hazardBeaconLight.intensity = 1.5 + strobe * 4.2 + bounce * 1.5;
      beaconGlassMat.emissiveIntensity = 0.6 + strobe * 2.2 + bounce * 0.8;

      group.scale.setScalar(1 + spring * 0.16);
    },
    dispose() {
      disposables.forEach((d) => d.dispose?.());
    },
  };
}
