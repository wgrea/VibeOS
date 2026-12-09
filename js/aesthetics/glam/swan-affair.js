// js/aesthetics/glam/swan-affair.js
import * as THREE from 'three';

function createSilkRippleTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  // Luminous ivory-pearl satin base
  const grad = ctx.createLinearGradient(0, 0, 256, 256);
  grad.addColorStop(0.0, '#f8fafc');
  grad.addColorStop(0.5, '#e2e8f0');
  grad.addColorStop(1.0, '#f1f5f9');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  // Soft liquid-silk wave highlights
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
  ctx.lineWidth = 6;
  for (let y = 16; y < 256; y += 32) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(85, y - 14, 170, y + 14, 256, y);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  return tex;
}

export function createSwanAffair() {
  const group = new THREE.Group();
  const disposables = [];
  const track = (x) => (disposables.push(x), x);

  // Lighting: Cool moonlight-silver key + soft champagne-pearl bounce
  group.add(new THREE.AmbientLight(0x94a3b8, 0.95));
  group.add(new THREE.HemisphereLight(0xf8fafc, 0x1e293b, 0.8));

  const stageKey = new THREE.DirectionalLight(0xffffff, 2.1);
  stageKey.position.set(3.5, 6.0, 3.8);
  group.add(stageKey);

  const pearlGlow = new THREE.PointLight(0xe0f2fe, 2.8, 10, 1.3);
  pearlGlow.position.set(-1.1, 1.6, 1.0);
  group.add(pearlGlow);

  // Materials
  const silkMat = track(
    new THREE.MeshStandardMaterial({
      map: track(createSilkRippleTexture()),
      roughness: 0.35,
      metalness: 0.12,
    })
  );
  const porcelainMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: 0.14,
      metalness: 0.05,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
    })
  );
  const pearlMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xfdf8f5,
      roughness: 0.16,
      metalness: 0.18,
      clearcoat: 0.9,
      iridescence: 0.85,
    })
  );
  const silverMat = track(
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.2, metalness: 0.92 })
  );
  const goldBeakMat = track(
    new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.32, metalness: 0.45 })
  );
  const obsidianMat = track(
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.15, metalness: 0.3 })
  );
  const crystalMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xf1f5f9,
      roughness: 0.08,
      transmission: 0.84,
      transparent: true,
      opacity: 0.9,
      ior: 1.52,
    })
  );

  // 1. Draped Pearl-Silk Vanity Slab (Rectangular, No Circle Base)
  const vanitySlab = new THREE.Mesh(
    track(new THREE.BoxGeometry(2.35, 0.16, 1.65)),
    silkMat
  );
  vanitySlab.position.set(0, 0.08, 0);
  group.add(vanitySlab);

  const silverTrim = new THREE.Mesh(
    track(new THREE.BoxGeometry(2.39, 0.03, 1.69)),
    silverMat
  );
  silverTrim.position.set(0, 0.165, 0);
  group.add(silverTrim);

  const floorY = 0.18;

  // 2. Sculpted Porcelain Swan Figurine (Center)
  const swanGroup = new THREE.Group();
  swanGroup.position.set(-0.12, floorY, -0.04);
  swanGroup.rotation.y = 0.28;

  // Graceful teardrop body
  const swanBody = new THREE.Mesh(
    track(new THREE.SphereGeometry(0.42, 24, 18)),
    porcelainMat
  );
  swanBody.scale.set(0.95, 0.72, 1.48);
  swanBody.position.set(0, 0.3, -0.05);

  // Layered folded wings
  const wingGeo = track(new THREE.SphereGeometry(0.34, 18, 14));
  const leftWing = new THREE.Mesh(wingGeo, porcelainMat);
  leftWing.scale.set(0.32, 0.68, 1.38);
  leftWing.position.set(-0.34, 0.38, -0.08);
  leftWing.rotation.set(0.12, -0.14, 0.22);

  const rightWing = new THREE.Mesh(wingGeo, porcelainMat);
  rightWing.scale.set(0.32, 0.68, 1.38);
  rightWing.position.set(0.34, 0.38, -0.08);
  rightWing.rotation.set(0.12, 0.14, -0.22);

  // Tail plume
  const tail = new THREE.Mesh(
    track(new THREE.ConeGeometry(0.18, 0.42, 12)),
    porcelainMat
  );
  tail.position.set(0, 0.44, -0.68);
  tail.rotation.x = -0.95;

  // S-curved swan neck via CatmullRomCurve3 TubeGeometry
  const neckCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.38, 0.44),
    new THREE.Vector3(0, 0.76, 0.56),
    new THREE.Vector3(0, 1.14, 0.36),
    new THREE.Vector3(0, 1.34, 0.52),
  ]);
  const neck = new THREE.Mesh(
    track(new THREE.TubeGeometry(neckCurve, 24, 0.072, 12, false)),
    porcelainMat
  );

  // Head, golden beak & obsidian mask detail
  const head = new THREE.Mesh(
    track(new THREE.SphereGeometry(0.095, 16, 14)),
    porcelainMat
  );
  head.scale.set(0.9, 0.9, 1.25);
  head.position.set(0, 1.34, 0.56);

  const beak = new THREE.Mesh(
    track(new THREE.ConeGeometry(0.048, 0.16, 12)),
    goldBeakMat
  );
  beak.rotation.x = Math.PI / 2 + 0.15;
  beak.position.set(0, 1.31, 0.71);

  const eyeMask = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.14, 0.035, 0.08)),
    obsidianMat
  );
  eyeMask.position.set(0, 1.34, 0.63);

  swanGroup.add(swanBody, leftWing, rightWing, tail, neck, head, beak, eyeMask);
  group.add(swanGroup);

  // 3. Draped Strand of Luminous Baroque Pearls (Foreground Arc)
  const pearlGeo = track(new THREE.SphereGeometry(0.042, 12, 10));
  const pearlCount = 22;
  for (let i = 0; i < pearlCount; i++) {
    const u = i / (pearlCount - 1);
    const angle = -0.35 + u * Math.PI * 1.15;
    const px = -0.1 + Math.cos(angle) * 0.78;
    const pz = 0.08 + Math.sin(angle) * 0.62;
    const pearl = new THREE.Mesh(pearlGeo, pearlMat);
    pearl.position.set(px, floorY + 0.04, pz);
    group.add(pearl);
  }

  // 4. Cut-Crystal Perfume Decanter & Plume Fan (Back & Right)
  const decanterGroup = new THREE.Group();
  decanterGroup.position.set(0.72, floorY, -0.25);

  const decanterBody = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.24, 0.28, 0.48, 12)),
    crystalMat
  );
  decanterBody.position.y = 0.24;

  const decanterNeck = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.08, 0.12, 0.16, 12)),
    crystalMat
  );
  decanterNeck.position.y = 0.56;

  const crystalStopper = new THREE.Mesh(
    track(new THREE.OctahedronGeometry(0.13, 0)),
    crystalMat
  );
  crystalStopper.position.y = 0.72;

  decanterGroup.add(decanterBody, decanterNeck, crystalStopper);
  group.add(decanterGroup);

  // Pleated Ivory Feather Fan (Left Back)
  const fanGroup = new THREE.Group();
  fanGroup.position.set(-0.78, floorY + 0.42, -0.38);
  fanGroup.rotation.set(-0.18, 0.35, 0.12);

  const bladeGeo = track(new THREE.BoxGeometry(0.09, 0.54, 0.015));
  for (let i = -4; i <= 4; i++) {
    const blade = new THREE.Mesh(bladeGeo, pearlMat);
    const a = i * 0.16;
    blade.position.set(Math.sin(a) * 0.22, Math.cos(a) * 0.22, i * 0.002);
    blade.rotation.z = -a;
    fanGroup.add(blade);
  }
  const fanRivet = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.035, 0.035, 0.04, 12)),
    silverMat
  );
  fanRivet.rotation.x = Math.PI / 2;
  fanGroup.add(fanRivet);
  group.add(fanGroup);

  return {
    group,
    background: 'radial-gradient(circle at 50% 40%, #334155 0%, #162032 65%, #090d16 100%)',
    description:
      'Glide into operatic lakeside elegance—where sculpted porcelain swans, luminous strands of pearls, pleated ivory fans, and cut-crystal decanters capture timeless evening poise.',
    update(t = 0, bounce = 0, spring = 0) {
      swanGroup.rotation.y = 0.28 + Math.sin(t * 1.1) * 0.06;
      swanGroup.position.y = floorY + Math.sin(t * 2.0) * 0.015 + bounce * 0.08;
      pearlGlow.intensity = 2.8 + Math.sin(t * 2.2) * 0.25 + bounce * 1.0;
      group.scale.setScalar(1 + spring * 0.16);
    },
    dispose() {
      disposables.forEach((d) => d.dispose?.());
    },
  };
}
