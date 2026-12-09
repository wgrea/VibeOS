// js/aesthetics/comfort/preppy-trekker.js
import * as THREE from 'three';

function createTartanTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  // Deep forest green wool base
  ctx.fillStyle = '#1f4534';
  ctx.fillRect(0, 0, 256, 256);

  // Navy & burgundy tartan cross-stripes
  ctx.fillStyle = 'rgba(29, 53, 87, 0.55)';
  ctx.fillRect(0, 32, 256, 48);
  ctx.fillRect(32, 0, 48, 256);
  ctx.fillRect(0, 160, 256, 48);
  ctx.fillRect(160, 0, 48, 256);

  // Crisp gold & cream overcheck lines
  ctx.fillStyle = '#e9c46a';
  ctx.fillRect(0, 54, 256, 4);
  ctx.fillRect(54, 0, 4, 256);

  ctx.fillStyle = '#f4f1de';
  ctx.fillRect(0, 182, 256, 3);
  ctx.fillRect(182, 0, 3, 256);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  return tex;
}

function createTrailStoneTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#6c757d';
  ctx.fillRect(0, 0, 256, 256);

  let seed = 3191;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let i = 0; i < 2400; i++) {
    ctx.fillStyle =
      rand() > 0.5 ? 'rgba(248, 249, 250, 0.12)' : 'rgba(52, 78, 65, 0.18)';
    ctx.fillRect(rand() * 256, rand() * 256, 3, 3);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  return tex;
}

export function createPreppyTrekker() {
  const group = new THREE.Group();
  const disposables = [];
  const track = (x) => (disposables.push(x), x);

  // Lighting: Crisp mountain morning sun + warm golden trail bounce
  group.add(new THREE.AmbientLight(0x7c9082, 0.95));
  group.add(new THREE.HemisphereLight(0xe0f2fe, 0x263829, 0.8));

  const morningSun = new THREE.DirectionalLight(0xfff3d6, 2.0);
  morningSun.position.set(4.0, 6.2, 3.5);
  group.add(morningSun);

  const warmBounce = new THREE.PointLight(0xf4a261, 2.2, 9, 1.3);
  warmBounce.position.set(1.1, 1.4, 0.9);
  group.add(warmBounce);

  // Materials
  const stoneMat = track(
    new THREE.MeshStandardMaterial({ map: track(createTrailStoneTexture()), roughness: 0.88 })
  );
  const tartanMat = track(
    new THREE.MeshStandardMaterial({ map: track(createTartanTexture()), roughness: 0.85 })
  );
  const forestCanvasMat = track(
    new THREE.MeshStandardMaterial({ color: 0x2d6a4f, roughness: 0.82 })
  );
  const leatherMat = track(
    new THREE.MeshStandardMaterial({ color: 0x7f4f24, roughness: 0.52, metalness: 0.08 })
  );
  const brassMat = track(
    new THREE.MeshStandardMaterial({ color: 0xd4a359, roughness: 0.28, metalness: 0.88 })
  );
  const pineMat = track(
    new THREE.MeshStandardMaterial({ color: 0x1b4332, roughness: 0.85 })
  );
  const trunkMat = track(
    new THREE.MeshStandardMaterial({ color: 0x582f0e, roughness: 0.9 })
  );
  const enamelMat = track(
    new THREE.MeshStandardMaterial({ color: 0xf8f9fa, roughness: 0.25, metalness: 0.1 })
  );
  const navyRimMat = track(
    new THREE.MeshStandardMaterial({ color: 0x1d3557, roughness: 0.3 })
  );

  // 1. Granite Trail Overlook Plinth
  const floor = new THREE.Mesh(
    track(new THREE.CylinderGeometry(2.6, 2.75, 0.2, 28)),
    stoneMat
  );
  floor.position.y = 0.1;
  group.add(floor);
  const floorY = 0.2;

  // 2. Stylised Alpine Pine Trees (Back Framing)
  function addPine(x, z, scale) {
    const tree = new THREE.Group();
    tree.position.set(x, floorY, z);
    tree.scale.setScalar(scale);

    const trunk = new THREE.Mesh(
      track(new THREE.CylinderGeometry(0.08, 0.11, 0.5, 10)),
      trunkMat
    );
    trunk.position.y = 0.25;

    const tier1 = new THREE.Mesh(track(new THREE.ConeGeometry(0.52, 0.85, 12)), pineMat);
    tier1.position.y = 0.82;
    const tier2 = new THREE.Mesh(track(new THREE.ConeGeometry(0.4, 0.72, 12)), pineMat);
    tier2.position.y = 1.25;
    const tier3 = new THREE.Mesh(track(new THREE.ConeGeometry(0.28, 0.58, 12)), pineMat);
    tier3.position.y = 1.62;

    tree.add(trunk, tier1, tier2, tier3);
    group.add(tree);
  }

  addPine(-1.25, -0.85, 0.95);
  addPine(-0.62, -1.25, 0.72);
  addPine(1.22, -0.9, 0.85);

  // 3. Heritage Canvas Rucksack with Leather Straps & Brass Buckles (Center Left)
  const packGroup = new THREE.Group();
  packGroup.position.set(-0.35, floorY, 0.08);
  packGroup.rotation.y = 0.28;

  const packBody = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.76, 0.88, 0.44)),
    forestCanvasMat
  );
  packBody.position.y = 0.44;

  const packFlap = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.8, 0.24, 0.48)),
    forestCanvasMat
  );
  packFlap.position.set(0, 0.84, 0.01);

  const frontPocket = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.46, 0.34, 0.12)),
    forestCanvasMat
  );
  frontPocket.position.set(0, 0.28, 0.26);

  // Twin leather straps & brass buckles
  const strapGeo = track(new THREE.BoxGeometry(0.07, 0.78, 0.03));
  const buckleGeo = track(new THREE.BoxGeometry(0.09, 0.07, 0.04));

  [-0.2, 0.2].forEach((sx) => {
    const strap = new THREE.Mesh(strapGeo, leatherMat);
    strap.position.set(sx, 0.54, 0.235);
    const buckle = new THREE.Mesh(buckleGeo, brassMat);
    buckle.position.set(sx, 0.58, 0.245);
    packGroup.add(strap, buckle);
  });

  // Top leather carry loop
  const carryLoop = new THREE.Mesh(
    track(new THREE.TorusGeometry(0.11, 0.022, 8, 16, Math.PI)),
    leatherMat
  );
  carryLoop.position.set(0, 0.96, -0.05);
  packGroup.add(packBody, packFlap, frontPocket, carryLoop);
  group.add(packGroup);

  // 4. Folded Tartan Wool Picnic Blanket & Leather Carrier Strap (Right)
  const blanketGroup = new THREE.Group();
  blanketGroup.position.set(0.68, floorY, 0.15);
  blanketGroup.rotation.y = -0.32;

  const fold1 = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.86, 0.13, 0.58)),
    tartanMat
  );
  fold1.position.y = 0.065;

  const fold2 = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.84, 0.12, 0.56)),
    tartanMat
  );
  fold2.position.y = 0.19;

  // Rolled wool bolster on top
  const roll = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.11, 0.11, 0.82, 18)),
    tartanMat
  );
  roll.rotation.z = Math.PI / 2;
  roll.position.y = 0.35;

  const rollStrapGeo = track(new THREE.TorusGeometry(0.115, 0.016, 8, 18));
  [-0.24, 0.24].forEach((rx) => {
    const rStrap = new THREE.Mesh(rollStrapGeo, leatherMat);
    rStrap.rotation.y = Math.PI / 2;
    rStrap.position.set(rx, 0.35, 0);
    blanketGroup.add(rStrap);
  });

  blanketGroup.add(fold1, fold2, roll);
  group.add(blanketGroup);

  // 5. Enamel Camp Mug & Brass Field Compass (Foreground)
  const mugGroup = new THREE.Group();
  mugGroup.position.set(0.12, floorY, 0.68);

  const mugBody = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.13, 0.13, 0.24, 18)),
    enamelMat
  );
  mugBody.position.y = 0.12;

  const mugLip = new THREE.Mesh(
    track(new THREE.TorusGeometry(0.13, 0.015, 8, 18)),
    navyRimMat
  );
  mugLip.rotation.x = Math.PI / 2;
  mugLip.position.y = 0.24;

  const mugHandle = new THREE.Mesh(
    track(new THREE.TorusGeometry(0.065, 0.016, 8, 14, Math.PI)),
    enamelMat
  );
  mugHandle.position.set(0.13, 0.12, 0);
  mugHandle.rotation.z = -Math.PI / 2;

  mugGroup.add(mugBody, mugLip, mugHandle);
  group.add(mugGroup);

  // Brass pocket compass
  const compassGroup = new THREE.Group();
  compassGroup.position.set(0.56, floorY + 0.03, 0.66);

  const compassCase = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.14, 0.14, 0.05, 20)),
    brassMat
  );
  const compassDial = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.115, 0.115, 0.055, 20)),
    enamelMat
  );
  const needle = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.02, 0.01, 0.16)),
    navyRimMat
  );
  needle.position.y = 0.032;

  compassGroup.add(compassCase, compassDial, needle);
  group.add(compassGroup);

  return {
    group,
    background: 'radial-gradient(circle at 50% 40%, #2d4237 0%, #16221c 65%, #0b120e 100%)',
    description:
      'Step onto crisp timberline trails in heritage style—where waxed forest-green rucksacks, tartan wool picnic blankets, brass field compasses, and enamel camp mugs turn outdoor escapes into collegiate weekend rituals.',
    update(t = 0, bounce = 0, spring = 0) {
      needle.rotation.y = Math.sin(t * 1.4) * 0.35 + bounce * 1.2;
      warmBounce.intensity = 2.2 + Math.sin(t * 2.0) * 0.2 + bounce * 0.8;
      group.scale.setScalar(1 + spring * 0.16);
    },
    dispose() {
      disposables.forEach((d) => d.dispose?.());
    },
  };
}
