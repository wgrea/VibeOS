// js/aesthetics/comfort/elixir-era.js
import * as THREE from 'three';

function createTerrazzoTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  // Warm cream mineral base
  ctx.fillStyle = '#efe8dc';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  let seed = 7319;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  const flecks = ['#52796f', '#84a98c', '#d4a373', '#bc6c25', '#cbd5e1', '#b5838d'];

  for (let i = 0; i < 420; i++) {
    const x = rand() * canvas.width;
    const y = rand() * canvas.height;
    const r = 1.5 + rand() * 4.5;
    ctx.fillStyle = flecks[Math.floor(rand() * flecks.length)];
    ctx.beginPath();
    const sides = 4 + Math.floor(rand() * 3);
    for (let s = 0; s < sides; s++) {
      const a = (s / sides) * Math.PI * 2 + rand() * 0.5;
      const rad = r * (0.6 + rand() * 0.5);
      const px = x + Math.cos(a) * rad;
      const py = y + Math.sin(a) * rad;
      if (s === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.anisotropy = 4;
  return tex;
}

function createApothecaryLabelTexture(titleText, accentHex) {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 96;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#faf3e3';
  ctx.fillRect(0, 0, 128, 96);

  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 4;
  ctx.strokeRect(6, 6, 116, 84);

  ctx.fillStyle = accentHex;
  ctx.beginPath();
  ctx.arc(64, 30, 8, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#2b2d2f';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(titleText, 64, 58);

  ctx.fillStyle = '#6b705c';
  ctx.font = '10px sans-serif';
  ctx.fillText('BOTANICAL TONIC', 64, 74);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createElixirEra() {
  const group = new THREE.Group();
  const disposables = [];
  const track = (x) => (disposables.push(x), x);

  // Lighting: Sunlit botanical morning + warm herbal glow
  group.add(new THREE.AmbientLight(0x88a894, 0.95));
  group.add(new THREE.HemisphereLight(0xf0fdf4, 0x26382e, 0.75));

  const sunRay = new THREE.DirectionalLight(0xfff1d0, 2.0);
  sunRay.position.set(3.8, 6.2, 4.0);
  group.add(sunRay);

  const tonicGlow = new THREE.PointLight(0x80ed99, 2.4, 9, 1.3);
  tonicGlow.position.set(-0.3, 1.4, 0.5);
  group.add(tonicGlow);

  // Shared Materials
  const terrazzoTex = track(createTerrazzoTexture());
  const terrazzoMat = track(
    new THREE.MeshStandardMaterial({ map: terrazzoTex, roughness: 0.45, metalness: 0.05 })
  );
  const bambooMat = track(
    new THREE.MeshStandardMaterial({ color: 0xd4a373, roughness: 0.65, metalness: 0.02 })
  );
  const corkMat = track(
    new THREE.MeshStandardMaterial({ color: 0xb07d56, roughness: 0.9, metalness: 0.0 })
  );
  const brassMat = track(
    new THREE.MeshStandardMaterial({ color: 0xd9a05b, roughness: 0.28, metalness: 0.88 })
  );
  const ceramicMat = track(
    new THREE.MeshStandardMaterial({ color: 0xf4efe6, roughness: 0.35, metalness: 0.04 })
  );
  const matchaLiquidMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x588157,
      emissive: 0x2d4a2b,
      emissiveIntensity: 0.35,
      roughness: 0.2,
    })
  );
  const emeraldGlassMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0x2d6a4f,
      roughness: 0.12,
      metalness: 0.02,
      transmission: 0.72,
      transparent: true,
      opacity: 0.92,
      ior: 1.5,
    })
  );
  const amberGlassMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xbc6c25,
      roughness: 0.14,
      metalness: 0.02,
      transmission: 0.7,
      transparent: true,
      opacity: 0.92,
      ior: 1.5,
    })
  );
  const clearGlassMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xe8f5e9,
      roughness: 0.08,
      metalness: 0.0,
      transmission: 0.85,
      transparent: true,
      opacity: 0.88,
      ior: 1.48,
    })
  );
  const roseTonicMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xf28482,
      emissive: 0x9e3f45,
      emissiveIntensity: 0.3,
      roughness: 0.18,
    })
  );
  const leafMat = track(
    new THREE.MeshStandardMaterial({ color: 0x40916c, roughness: 0.55 })
  );
  const citrusMat = track(
    new THREE.MeshStandardMaterial({ color: 0xf6bd60, roughness: 0.45 })
  );

  // 1. Terrazzo Apothecary Plinth Base
  const floor = new THREE.Mesh(
    track(new THREE.CylinderGeometry(2.6, 2.75, 0.2, 28)),
    terrazzoMat
  );
  floor.position.y = 0.1;
  group.add(floor);
  const floorY = 0.2;

  // Elevated Bamboo Serving Tray
  const tray = new THREE.Mesh(
    track(new THREE.CylinderGeometry(1.65, 1.58, 0.08, 28)),
    bambooMat
  );
  tray.position.set(0, floorY + 0.04, 0.05);
  group.add(tray);

  const trayRim = new THREE.Mesh(
    track(new THREE.TorusGeometry(1.61, 0.035, 10, 36)),
    brassMat
  );
  trayRim.rotation.x = Math.PI / 2;
  trayRim.position.set(0, floorY + 0.085, 0.05);
  group.add(trayRim);

  const trayY = floorY + 0.08;

  // 2. Tall Emerald Apothecary Elixir Bottle (Back Left)
  function buildApothecaryBottle(x, z, height, radius, glassMat, labelTitle, accentHex, hasDropper = false) {
    const bottleGroup = new THREE.Group();
    bottleGroup.position.set(x, trayY, z);

    const bodyH = height * 0.68;
    const body = new THREE.Mesh(
      track(new THREE.CylinderGeometry(radius, radius * 1.04, bodyH, 20)),
      glassMat
    );
    body.position.y = bodyH / 2;

    const shoulder = new THREE.Mesh(
      track(new THREE.CylinderGeometry(radius * 0.38, radius, height * 0.16, 20)),
      glassMat
    );
    shoulder.position.y = bodyH + height * 0.08;

    const neck = new THREE.Mesh(
      track(new THREE.CylinderGeometry(radius * 0.34, radius * 0.38, height * 0.16, 16)),
      glassMat
    );
    neck.position.y = bodyH + height * 0.22;

    const lip = new THREE.Mesh(
      track(new THREE.TorusGeometry(radius * 0.36, 0.022, 8, 18)),
      glassMat
    );
    lip.rotation.x = Math.PI / 2;
    lip.position.y = height;

    bottleGroup.add(body, shoulder, neck, lip);

    if (hasDropper) {
      const cap = new THREE.Mesh(
        track(new THREE.CylinderGeometry(radius * 0.42, radius * 0.42, 0.08, 16)),
        brassMat
      );
      cap.position.y = height + 0.04;
      const bulb = new THREE.Mesh(
        track(new THREE.SphereGeometry(radius * 0.32, 12, 12)),
        corkMat
      );
      bulb.scale.y = 1.45;
      bulb.position.y = height + 0.13;
      bottleGroup.add(cap, bulb);
    } else {
      const cork = new THREE.Mesh(
        track(new THREE.CylinderGeometry(radius * 0.34, radius * 0.26, 0.14, 14)),
        corkMat
      );
      cork.position.y = height + 0.05;
      bottleGroup.add(cork);
    }

    // Front botanical paper label
    const labelTex = track(createApothecaryLabelTexture(labelTitle, accentHex));
    const labelMat = track(new THREE.MeshStandardMaterial({ map: labelTex, roughness: 0.75 }));
    const label = new THREE.Mesh(
      track(
        new THREE.CylinderGeometry(
          radius * 1.015,
          radius * 1.025,
          bodyH * 0.56,
          16,
          1,
          true,
          -0.65,
          1.3
        )
      ),
      labelMat
    );
    label.position.y = bodyH * 0.48;
    bottleGroup.add(label);

    group.add(bottleGroup);
    return bottleGroup;
  }

  buildApothecaryBottle(-0.72, -0.45, 1.38, 0.28, emeraldGlassMat, 'ASHWAGANDHA', '#2d6a4f', false);
  buildApothecaryBottle(-0.18, -0.68, 1.02, 0.22, amberGlassMat, 'CHAMOMILE', '#bc6c25', true);

  // 3. Glass Botanical Infusion Carafe with Hibiscus-Rose Tonic & Floating Citrus/Mint (Back Right)
  const carafeGroup = new THREE.Group();
  carafeGroup.position.set(0.58, trayY, -0.32);

  const carafePoints = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.32, 0.02),
    new THREE.Vector2(0.38, 0.28),
    new THREE.Vector2(0.34, 0.58),
    new THREE.Vector2(0.2, 0.85),
    new THREE.Vector2(0.24, 1.08),
    new THREE.Vector2(0.22, 1.08),
  ];
  const carafeGlass = new THREE.Mesh(
    track(new THREE.LatheGeometry(carafePoints, 24)),
    clearGlassMat
  );

  const roseFill = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.31, 0.34, 0.52, 20)),
    roseTonicMat
  );
  roseFill.position.y = 0.28;

  // Floating citrus slice & fresh mint leaves inside the carafe
  const citrusWheel = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.14, 0.14, 0.025, 16)),
    citrusMat
  );
  citrusWheel.position.set(0.08, 0.48, 0.05);
  citrusWheel.rotation.set(0.55, 0.3, 0.4);

  const mintLeaf1 = new THREE.Mesh(
    track(new THREE.SphereGeometry(0.08, 10, 8)),
    leafMat
  );
  mintLeaf1.scale.set(1.4, 0.18, 0.85);
  mintLeaf1.position.set(-0.1, 0.53, -0.04);
  mintLeaf1.rotation.set(0.2, 0.6, -0.35);

  const mintLeaf2 = new THREE.Mesh(
    track(new THREE.SphereGeometry(0.075, 10, 8)),
    leafMat
  );
  mintLeaf2.scale.set(1.4, 0.18, 0.85);
  mintLeaf2.position.set(-0.02, 0.55, 0.11);
  mintLeaf2.rotation.set(-0.3, -0.4, 0.25);

  carafeGroup.add(carafeGlass, roseFill, citrusWheel, mintLeaf1, mintLeaf2);
  group.add(carafeGroup);

  // 4. Ceramic Matcha Chawan Bowl & Bamboo Chasen Whisk (Front Center-Left)
  const bowlGroup = new THREE.Group();
  bowlGroup.position.set(-0.26, trayY, 0.48);

  const bowlPoints = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.22, 0.02),
    new THREE.Vector2(0.36, 0.14),
    new THREE.Vector2(0.42, 0.34),
    new THREE.Vector2(0.39, 0.34),
    new THREE.Vector2(0.33, 0.15),
    new THREE.Vector2(0.19, 0.05),
new THREE.Vector2(0.0, 0.05),
];
const chawan = new THREE.Mesh(
track(new THREE.LatheGeometry(bowlPoints, 24)),
ceramicMat
);
const matchaPool = new THREE.Mesh(
track(new THREE.CylinderGeometry(0.355, 0.32, 0.04, 24)),
matchaLiquidMat
);
matchaPool.position.y = 0.24;
bowlGroup.add(chawan, matchaPool);
group.add(bowlGroup);
// Bamboo Matcha Whisk (Chasen) resting beside the bowl
const whiskGroup = new THREE.Group();
whiskGroup.position.set(0.36, trayY + 0.11, 0.56);
whiskGroup.rotation.set(0.15, 0.4, Math.PI / 2 - 0.14);
const whiskHandle = new THREE.Mesh(
track(new THREE.CylinderGeometry(0.045, 0.045, 0.16, 12)),
bambooMat
);
whiskHandle.position.y = -0.14;
const whiskKnot = new THREE.Mesh(
track(new THREE.TorusGeometry(0.046, 0.01, 8, 14)),
leafMat
);
whiskKnot.rotation.x = Math.PI / 2;
whiskKnot.position.y = -0.06;
const whiskHead = new THREE.Mesh(
track(new THREE.CylinderGeometry(0.095, 0.048, 0.22, 16, 1, true)),
bambooMat
);
whiskHead.material.side = THREE.DoubleSide;
whiskHead.position.y = 0.05;
whiskGroup.add(whiskHandle, whiskKnot, whiskHead);
group.add(whiskGroup);
// 5. Rising Aromatic Herbal Steam Wisps
const steamCount = 36;
const steamGeo = track(new THREE.SphereGeometry(0.032, 8, 8));
const steamMat = track(
new THREE.MeshStandardMaterial({
color: 0xf0fdf4,
transparent: true,
opacity: 0.38,
roughness: 1.0,
depthWrite: false,
})
);
const steamWisps = [];
for (let i = 0; i < steamCount; i++) {
const mesh = new THREE.Mesh(steamGeo, steamMat);
const angle = (i / steamCount) * Math.PI * 2;
const radius = 0.04 + (i % 5) * 0.045;
const baseX = -0.26 + Math.cos(angle) * radius;
const baseZ = 0.48 + Math.sin(angle) * radius;
const phase = i / steamCount;
mesh.position.set(baseX, trayY + 0.3 + phase * 0.85, baseZ);
group.add(mesh);
steamWisps.push({ mesh, baseX, baseZ, phase, angle });
}
return {
group,
background: 'radial-gradient(circle at 50% 40%, #2e4a3c 0%, #17261f 65%, #0c1410 100%)',
description:
'Step into a sunlit botanical apothecary ritual—where corked emerald elixir bottles, ceremonial matcha bowls, bamboo whisks, and hibiscus-citrus infusions replace caffeine jitters with calm restorative energy.',
update(t = 0, bounce = 0, spring = 0) {
// Gentle aromatic steam rising from the matcha chawan
for (let i = 0; i < steamWisps.length; i++) {
const w = steamWisps[i];
const cycle = (w.phase + t * 0.24) % 1;
w.mesh.position.y = trayY + 0.28 + cycle * 0.9;
w.mesh.position.x = w.baseX + Math.sin(t * 1.6 + w.angle) * (0.03 + cycle * 0.06);
w.mesh.position.z = w.baseZ + Math.cos(t * 1.4 + w.angle) * (0.03 + cycle * 0.06);
const s = Math.sin(cycle * Math.PI) * (0.65 + cycle * 0.85);
w.mesh.scale.setScalar(Math.max(0.01, s));
}
// Subtle bobbing botanicals inside the glass carafe
citrusWheel.position.y = 0.48 + Math.sin(t * 1.9) * 0.015;
citrusWheel.rotation.z = 0.4 + Math.sin(t * 1.3) * 0.08;
mintLeaf1.position.y = 0.53 + Math.cos(t * 2.1) * 0.012;
mintLeaf2.position.y = 0.55 + Math.sin(t * 2.3) * 0.012;
tonicGlow.intensity = 2.4 + Math.sin(t * 2.0) * 0.22 + bounce * 0.9;
group.scale.setScalar(1 + spring * 0.16);
},
dispose() {
disposables.forEach((d) => d.dispose?.());
},
};
}