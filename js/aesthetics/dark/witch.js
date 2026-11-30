// js/aesthetics/dark/witch.js
import * as THREE from 'three';

function makeRitualSigilTex() {
  const c = document.createElement('canvas');
  c.width = c.height = 512;
  const ctx = c.getContext('2d');

  ctx.clearRect(0, 0, 512, 512);
  ctx.translate(256, 256);

  ctx.strokeStyle = 'rgba(251, 191, 36, 0.85)';
  ctx.lineWidth = 3;

  // Outer & inner ritual rings
  [236, 214, 152, 86].forEach((r) => {
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();
  });

  // 8-pointed astral star geometry
  for (let rot = 0; rot < 2; rot++) {
    ctx.save();
    ctx.rotate((rot * Math.PI) / 4);
    ctx.strokeRect(-150, -150, 300, 300);
    ctx.restore();
  }

  // Lunar phase glyphs around the outer band
  ctx.fillStyle = 'rgba(253, 224, 71, 0.9)';
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const gx = Math.cos(a) * 184;
    const gy = Math.sin(a) * 184;
    ctx.beginPath();
    ctx.arc(gx, gy, i % 3 === 0 ? 7 : 4, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createWitch() {
  const group = new THREE.Group();

  // Warm Candlelight + Violet Arcane Rim Lighting
  const ambientLight = new THREE.AmbientLight(0x3b0764, 0.85);
  const candleGlow = new THREE.PointLight(0xffaa33, 3.6, 8, 1.4);
  candleGlow.position.set(0, -0.25, 0.35);
  const arcaneRim = new THREE.DirectionalLight(0xc084fc, 1.25);
  arcaneRim.position.set(-2.5, 3.5, -2.5);
  group.add(ambientLight, candleGlow, arcaneRim);

  // Materials: Translucent Amethyst, Tarnished Brass, Obsidian Altar, Beeswax & Candle Flame
  const amethystMat = new THREE.MeshPhysicalMaterial({
    color: 0x9333ea,
    emissive: 0x6b21a8,
    emissiveIntensity: 0.45,
    transmission: 0.45,
    roughness: 0.14,
    thickness: 0.85,
    clearcoat: 1.0,
  });

  const brassRingMat = new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    metalness: 0.88,
    roughness: 0.24,
  });

  const obsidianMat = new THREE.MeshStandardMaterial({
    color: 0x090d16,
    roughness: 0.42,
    metalness: 0.35,
  });

  const waxCreamMat = new THREE.MeshStandardMaterial({
    color: 0xfef3c7,
    emissive: 0x92400e,
    emissiveIntensity: 0.24,
    roughness: 0.62,
  });

  const waxBurgundyMat = new THREE.MeshStandardMaterial({
    color: 0x7f1d1d,
    emissive: 0x450a0a,
    emissiveIntensity: 0.22,
    roughness: 0.65,
  });

  const flameMat = new THREE.MeshBasicMaterial({
    color: 0xfde047,
  });

  const flameHaloMat = new THREE.MeshBasicMaterial({
    color: 0xf97316,
    transparent: true,
    opacity: 0.32,
  });

  const grimoireCoverMat = new THREE.MeshStandardMaterial({
    color: 0x3b0764,
    roughness: 0.78,
  });

  // 1. Central Floating Amethyst Crystal Obelisk & Orbiting Crystal Shards
  const crystal = new THREE.Mesh(new THREE.OctahedronGeometry(0.44, 0), amethystMat);
  crystal.scale.set(0.75, 1.45, 0.75);
  crystal.position.y = 0.2;
  group.add(crystal);

  const shards = [];
  for (let i = 0; i < 4; i++) {
    const shard = new THREE.Mesh(new THREE.OctahedronGeometry(0.08, 0), amethystMat);
    shard.scale.set(0.65, 1.5, 0.65);
    group.add(shard);
    shards.push({ mesh: shard, offset: (i / 4) * Math.PI * 2 });
  }

  // 2. Celestial Brass Astrolabe Rings
  const ring1 = new THREE.Mesh(new THREE.TorusGeometry(0.84, 0.022, 12, 56), brassRingMat);
  ring1.position.y = 0.2;

  const ring2 = new THREE.Mesh(new THREE.TorusGeometry(1.0, 0.016, 12, 56), brassRingMat);
  ring2.position.y = 0.2;

  group.add(ring1, ring2);

  // 3. Obsidian Ritual Altar Disc & Illuminated Golden Sigil Circle
  const altarDisc = new THREE.Mesh(new THREE.CylinderGeometry(1.12, 1.22, 0.09, 40), obsidianMat);
  altarDisc.position.y = -0.82;
  group.add(altarDisc);

  const sigilMat = new THREE.MeshBasicMaterial({
    map: makeRitualSigilTex(),
    transparent: true,
    opacity: 0.85,
    depthWrite: false,
  });
  const sigilPlane = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 2.1), sigilMat);
  sigilPlane.rotation.x = -Math.PI / 2;
  sigilPlane.position.y = -0.772;
  group.add(sigilPlane);

  const brassTrim = new THREE.Mesh(new THREE.TorusGeometry(1.14, 0.016, 10, 56), brassRingMat);
  brassTrim.rotation.x = Math.PI / 2;
  brassTrim.position.y = -0.775;
  group.add(brassTrim);

  // 4. Candlecore Cluster: 9 Staggered Pillar & Taper Candles with Wax Drips + Flame Halos
  const candleConfigs = [
    { angle: Math.PI * 0.12, radius: 0.86, height: 0.46, thick: 0.052, pillar: false, red: false },
    { angle: Math.PI * 0.28, radius: 0.72, height: 0.24, thick: 0.075, pillar: true, red: true },
    { angle: Math.PI * 0.72, radius: 0.74, height: 0.28, thick: 0.072, pillar: true, red: false },
    { angle: Math.PI * 0.88, radius: 0.88, height: 0.54, thick: 0.05, pillar: false, red: true },
    { angle: Math.PI * 1.15, radius: 0.84, height: 0.36, thick: 0.068, pillar: true, red: false },
    { angle: Math.PI * 1.35, radius: 0.72, height: 0.48, thick: 0.048, pillar: false, red: false },
    { angle: Math.PI * 1.52, radius: 0.88, height: 0.32, thick: 0.074, pillar: true, red: true },
    { angle: Math.PI * 1.72, radius: 0.76, height: 0.44, thick: 0.05, pillar: false, red: false },
    { angle: Math.PI * 1.88, radius: 0.88, height: 0.22, thick: 0.07, pillar: true, red: false },
  ];

  const flames = [];

  candleConfigs.forEach((cfg, idx) => {
    const candleGroup = new THREE.Group();
    const x = Math.cos(cfg.angle) * cfg.radius;
    const z = Math.sin(cfg.angle) * cfg.radius;
    const mat = cfg.red ? waxBurgundyMat : waxCreamMat;

    // Brass saucer holder
    const holder = new THREE.Mesh(
      new THREE.CylinderGeometry(cfg.thick + 0.04, cfg.thick + 0.055, 0.025, 16),
      brassRingMat
    );
    holder.position.y = -0.765;

    // Wax cylinder (pillar or taper)
    const wax = new THREE.Mesh(
      new THREE.CylinderGeometry(cfg.thick * 0.92, cfg.thick, cfg.height, 16),
      mat
    );
    wax.position.y = -0.76 + cfg.height / 2;

    // Melted wax puddle collar at base
    const dripPool = new THREE.Mesh(
      new THREE.CylinderGeometry(cfg.thick * 1.25, cfg.thick * 1.35, 0.02, 14),
      mat
    );
    dripPool.position.y = -0.75;

    // Teardrop flame + soft warm halo
    const flame = new THREE.Mesh(new THREE.ConeGeometry(0.032, 0.1, 12), flameMat);
    flame.position.y = -0.76 + cfg.height + 0.065;

    const halo = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 10), flameHaloMat);
    halo.position.copy(flame.position);

    candleGroup.add(holder, wax, dripPool, flame, halo);
    candleGroup.position.set(x, 0, z);
    group.add(candleGroup);

    flames.push({ mesh: flame, halo, baseY: flame.position.y, phase: idx * 1.7 });
  });

  // 5. Ritual Altar Props: Brass Chalice & Closed Grimoire
  const chalice = new THREE.Group();
  chalice.position.set(-0.28, -0.77, 0.42);
  const cupBase = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.075, 0.02, 14), brassRingMat);
  const cupStem = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.1, 10), brassRingMat);
  cupStem.position.y = 0.06;
  const cupBowl = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.035, 0.1, 14), brassRingMat);
  cupBowl.position.y = 0.15;
  chalice.add(cupBase, cupStem, cupBowl);
  group.add(chalice);

  const grimoire = new THREE.Group();
  grimoire.position.set(0.24, -0.74, 0.46);
  grimoire.rotation.y = -0.28;
  const bookCover = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.055, 0.24), grimoireCoverMat);
  const bookPages = new THREE.Mesh(new THREE.BoxGeometry(0.29, 0.042, 0.21), waxCreamMat);
  bookPages.position.x = 0.01;
  const bookClasp = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.06, 0.05), brassRingMat);
  bookClasp.position.x = 0.15;
  grimoire.add(bookCover, bookPages, bookClasp);
  group.add(grimoire);

  // 6. Rising Incense & Candle Ember Motes
  const moteCount = 36;
  const motePos = new Float32Array(moteCount * 3);
  for (let i = 0; i < moteCount; i++) {
    const a = Math.random() * Math.PI * 2;
    const r = Math.random() * 0.9;
    motePos[i * 3] = Math.cos(a) * r;
    motePos[i * 3 + 1] = -0.6 + Math.random() * 1.4;
    motePos[i * 3 + 2] = Math.sin(a) * r;
  }
  const moteGeo = new THREE.BufferGeometry();
  moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
  const moteMat = new THREE.PointsMaterial({
    color: 0xfde047,
    size: 0.035,
    transparent: true,
    opacity: 0.75,
  });
  const motes = new THREE.Points(moteGeo, moteMat);
  group.add(motes);

  return {
    group,
    description:
      'A ritualistic fusion of Witch and Candlecore — nine beeswax and burgundy pillar candles with melted wax drips encircle a glowing golden altar sigil, brass chalice, grimoire, and levitating amethyst crystal.',
    background: 'radial-gradient(circle at 50% 35%, #4c1d95 0%, #1e1b4b 52%, #020617 100%)',
    update(t, bounce, spring) {
      // Levitating amethyst obelisk
      crystal.rotation.y = t * 0.65;
      crystal.position.y = 0.2 + Math.sin(t * 2.0) * 0.065;

      // Orbiting crystal shards
      shards.forEach((s, idx) => {
        const a = t * 0.9 + s.offset;
        s.mesh.position.set(
          Math.cos(a) * 0.62,
          0.2 + Math.sin(t * 2.4 + idx) * 0.09,
          Math.sin(a) * 0.62
        );
        s.mesh.rotation.y = -a;
      });

      // Gyroscopic astrolabe rings
      ring1.rotation.x = t * 0.5;
      ring1.rotation.y = t * 0.3;
      ring2.rotation.y = -t * 0.45;
      ring2.rotation.z = t * 0.25;

      // Slowly rotating & breathing altar sigil
      sigilPlane.rotation.z = t * 0.12;
      sigilMat.opacity = 0.72 + Math.sin(t * 2.6) * 0.16;

      // Organic candle flame flicker + warm candlelight pulse
      flames.forEach((f) => {
        const flicker =
          1 + Math.sin(t * 9.0 + f.phase) * 0.15 + Math.cos(t * 14.0 + f.phase) * 0.08;
        f.mesh.scale.set(1, flicker, 1);
f.mesh.position.y = f.baseY + (flicker - 1) * 0.035;
f.halo.position.y = f.mesh.position.y;
f.halo.scale.setScalar(0.9 + flicker * 0.18);
});
candleGlow.intensity = 3.4 + Math.sin(t * 8.5) * 0.35 + bounce * 0.6;
// Drifting upward ember motes
const pos = motes.geometry.attributes.position;
for (let i = 0; i < moteCount; i++) {
let y = pos.getY(i) + 0.005;
if (y > 0.95) y = -0.65;
pos.setY(i, y);
}
pos.needsUpdate = true;
group.scale.setScalar(1 + spring * 0.24);
},
};
}