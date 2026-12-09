// js/aesthetics/indie-sleaze/extradressed.js
import * as THREE from 'three';

function createHatboxStripeTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#fff1f2';
  ctx.fillRect(0, 0, 256, 256);

  // Bold boutique vertical cabaret stripes
  ctx.fillStyle = '#be185d';
  for (let x = 0; x < 256; x += 32) {
    ctx.fillRect(x, 0, 16, 256);
  }

  // Gold foil border trim
  ctx.fillStyle = '#eab308';
  ctx.fillRect(0, 0, 256, 10);
  ctx.fillRect(0, 246, 256, 10);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 1);
  return tex;
}

export function createExtradressed() {
  const group = new THREE.Group();
  const disposables = [];
  const track = (x) => (disposables.push(x), x);

  // Lighting: Bright editorial flash + warm champagne-gold & fuchsia bounce
  group.add(new THREE.AmbientLight(0x83677b, 0.95));
  group.add(new THREE.HemisphereLight(0xfff1f2, 0x27132a, 0.8));

  const editorialKey = new THREE.DirectionalLight(0xffffff, 2.15);
  editorialKey.position.set(3.4, 6.0, 3.8);
  group.add(editorialKey);

  const fuchsiaRim = new THREE.PointLight(0xf472b6, 3.1, 10, 1.3);
  fuchsiaRim.position.set(-1.2, 1.65, 1.0);
  group.add(fuchsiaRim);

  // Materials
  const obsidianMat = track(
    new THREE.MeshStandardMaterial({ color: 0x18181b, roughness: 0.35, metalness: 0.2 })
  );
  const goldMat = track(
    new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.2, metalness: 0.94 })
  );
  const magentaSilkMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xdb2777,
      roughness: 0.32,
      metalness: 0.12,
      clearcoat: 0.65,
    })
  );
  const blushTulleMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xfbcfe8,
      roughness: 0.72,
      transparent: true,
      opacity: 0.92,
    })
  );
  const emeraldVelvetMat = track(
    new THREE.MeshStandardMaterial({ color: 0x059669, roughness: 0.82 })
  );
  const hatboxMat = track(
    new THREE.MeshStandardMaterial({
      map: track(createHatboxStripeTexture()),
      roughness: 0.45,
    })
  );
  const crystalMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: 0.06,
      metalness: 0.1,
      transmission: 0.75,
      transparent: true,
      opacity: 0.95,
      ior: 1.8,
    })
  );

  // 1. Sleek Rectangular Boutique Display Stage (No Circle Base)
  const stage = new THREE.Mesh(
    track(new THREE.BoxGeometry(2.45, 0.15, 1.7)),
    obsidianMat
  );
  stage.position.set(0, 0.075, 0);
  group.add(stage);

  const goldTrim = new THREE.Mesh(
    track(new THREE.BoxGeometry(2.49, 0.03, 1.74)),
    goldMat
  );
  goldTrim.position.set(0, 0.155, 0);
  group.add(goldTrim);

  const floorY = 0.17;

  // 2. Dramatic Tiered Tulle & Silk Couture Gown Silhouette (Center)
  const gownGroup = new THREE.Group();
  gownGroup.position.set(-0.15, floorY, -0.05);
  gownGroup.rotation.y = 0.2;

  const standBase = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.44, 0.04, 0.44)),
    goldMat
  );
  standBase.position.y = 0.02;

  const standRod = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.022, 0.026, 1.62, 12)),
    goldMat
  );
  standRod.position.y = 0.82;

  // Three voluminous ruffled skirt tiers
  const tier1 = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.36, 0.56, 0.34, 24)),
    magentaSilkMat
  );
  tier1.position.y = 0.44;

  const tier2 = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.28, 0.46, 0.32, 24)),
    blushTulleMat
  );
  tier2.position.y = 0.72;

  const tier3 = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.2, 0.36, 0.28, 24)),
    magentaSilkMat
  );
  tier3.position.y = 0.98;

  // Sculpted emerald-velvet corset bodice & statement puff sleeves
  const bodice = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.24, 0.19, 0.42, 18)),
    emeraldVelvetMat
  );
  bodice.scale.set(1.12, 1, 0.8);
  bodice.position.y = 1.32;

  const sleeveGeo = track(new THREE.SphereGeometry(0.18, 16, 14));
  const leftSleeve = new THREE.Mesh(sleeveGeo, blushTulleMat);
  leftSleeve.position.set(-0.34, 1.44, 0);
  const rightSleeve = new THREE.Mesh(sleeveGeo, blushTulleMat);
  rightSleeve.position.set(0.34, 1.44, 0);

  // Oversized crystal-and-gold waist brooch
  const belt = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.205, 0.205, 0.055, 18)),
    goldMat
  );
  belt.scale.set(1.12, 1, 0.82);
  belt.position.y = 1.13;

  const brooch = new THREE.Mesh(
    track(new THREE.OctahedronGeometry(0.075, 0)),
    crystalMat
  );
  brooch.position.set(0, 1.13, 0.18);

  gownGroup.add(
    standBase,
    standRod,
    tier1,
    tier2,
    tier3,
    bodice,
    leftSleeve,
    rightSleeve,
    belt,
    brooch
  );
  group.add(gownGroup);

  // 3. Stacked Striped Boutique Hatboxes & Silk Bow (Left)
  const boxStack = new THREE.Group();
  boxStack.position.set(-0.82, floorY, 0.18);

  const box1 = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.32, 0.32, 0.28, 24)),
    hatboxMat
  );
  box1.position.y = 0.14;

  const lid1 = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.335, 0.335, 0.05, 24)),
    goldMat
  );
  lid1.position.y = 0.29;

  const box2 = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.24, 0.24, 0.24, 24)),
    emeraldVelvetMat
  );
  box2.position.set(0.03, 0.43, -0.02);

  const lid2 = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.255, 0.255, 0.045, 24)),
    goldMat
  );
  lid2.position.set(0.03, 0.56, -0.02);

  // Oversized magenta bow on top of hatbox stack
  const bowGeo = track(new THREE.TorusKnotGeometry(0.085, 0.022, 32, 8));
  const topBow = new THREE.Mesh(bowGeo, magentaSilkMat);
  topBow.rotation.x = Math.PI / 2;
  topBow.position.set(0.03, 0.62, -0.02);

  boxStack.add(box1, lid1, box2, lid2, topBow);
  group.add(boxStack);

  // 4. Sculptural Gold Hoop Jewelry Tree & Statement Stiletto (Right)
  const jewelryGroup = new THREE.Group();
  jewelryGroup.position.set(0.76, floorY, -0.12);
  jewelryGroup.rotation.y = -0.25;

  const jBase = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.32, 0.04, 0.24)),
    obsidianMat
  );
  jBase.position.y = 0.02;

  const jPost = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.016, 0.02, 0.85, 10)),
    goldMat
  );
  jPost.position.y = 0.44;

  const jBar = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.014, 0.014, 0.46, 10)),
    goldMat
  );
  jBar.rotation.z = Math.PI / 2;
  jBar.position.y = 0.84;

  // Oversized sculptural gold hoops hanging from bar
  const hoopGeo = track(new THREE.TorusGeometry(0.14, 0.024, 10, 24));
  const leftHoop = new THREE.Mesh(hoopGeo, goldMat);
  leftHoop.position.set(-0.14, 0.7, 0);
  const rightHoop = new THREE.Mesh(hoopGeo, goldMat);
  rightHoop.position.set(0.14, 0.7, 0);

  jewelryGroup.add(jBase, jPost, jBar, leftHoop, rightHoop);
  group.add(jewelryGroup);

  // Statement gold-heeled platform stiletto (Foreground Right)
  const heelGroup = new THREE.Group();
  heelGroup.position.set(0.66, floorY, 0.42);
  heelGroup.rotation.y = -0.45;

  const platform = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.18, 0.09, 0.24)),
    magentaSilkMat
  );
  platform.position.set(0, 0.045, 0.16);

  const stilettoSpike = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.022, 0.01, 0.34, 10)),
    goldMat
  );
  stilettoSpike.position.set(0, 0.17, -0.18);

  const archSole = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.16, 0.04, 0.46)),
    magentaSilkMat
  );
  archSole.position.set(0, 0.2, 0.01);
  archSole.rotation.x = 0.56;

  heelGroup.add(platform, stilettoSpike, archSole);
  group.add(heelGroup);

  return {
    group,
    background: 'radial-gradient(circle at 50% 40%, #4c1d4b 0%, #230d24 65%, #0e050f 100%)',
    description:
      'Reject minimalism in favor of unapologetic overdressing—where voluminous tulle tiers, emerald velvet corsetry, stacked cabaret hatboxes, and oversized gold hoops turn every day into a red-carpet entrance.',
    update(t = 0, bounce = 0, spring = 0) {
      brooch.rotation.y = t * 1.4 + bounce * 1.5;
      leftHoop.rotation.y = Math.sin(t * 2.1) * 0.18;
      rightHoop.rotation.y = -Math.sin(t * 2.1) * 0.18;
      fuchsiaRim.intensity = 3.1 + Math.sin(t * 2.4) * 0.3 + bounce * 1.1;
      group.scale.setScalar(1 + spring * 0.16);
    },
    dispose() {
      disposables.forEach((d) => d.dispose?.());
    },
  };
}
