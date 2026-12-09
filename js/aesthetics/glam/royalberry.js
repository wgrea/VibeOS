// js/aesthetics/glam/royalberry.js
import * as THREE from 'three';

function createVelvetTuftTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  // Rich mulberry plum velvet base
  ctx.fillStyle = '#4c0519';
  ctx.fillRect(0, 0, 256, 256);

  // Soft diamond quilting highlights & deep tuft creases
  ctx.strokeStyle = 'rgba(251, 113, 133, 0.16)';
  ctx.lineWidth = 2;
  const step = 64;
  for (let i = -256; i < 512; i += step) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i + 256, 256);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(i + 256, 0);
    ctx.lineTo(i, 256);
    ctx.stroke();
  }

  // Tuft button shadows
  ctx.fillStyle = 'rgba(15, 2, 8, 0.55)';
  for (let y = 0; y <= 256; y += step) {
    for (let x = 0; x <= 256; x += step) {
      ctx.beginPath();
      ctx.arc(x, y, 5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  return tex;
}

export function createRoyalberry() {
  const group = new THREE.Group();
  const disposables = [];
  const track = (x) => (disposables.push(x), x);

  // Lighting: Warm candlelit gold + rich magenta-berry rim
  group.add(new THREE.AmbientLight(0x6b2146, 0.95));
  group.add(new THREE.HemisphereLight(0xfce7f3, 0x240714, 0.7));

  const salonLight = new THREE.DirectionalLight(0xfff1d6, 2.0);
  salonLight.position.set(3.5, 5.8, 3.8);
  group.add(salonLight);

  const berryGlow = new THREE.PointLight(0xe11d48, 3.2, 10, 1.3);
  berryGlow.position.set(-0.9, 1.5, 0.95);
  group.add(berryGlow);

  // Materials
  const velvetMat = track(
    new THREE.MeshStandardMaterial({
      map: track(createVelvetTuftTexture()),
      roughness: 0.86,
      metalness: 0.05,
    })
  );
  const darkPlumMat = track(
    new THREE.MeshStandardMaterial({ color: 0x3b0722, roughness: 0.78 })
  );
  const goldMat = track(
    new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.24, metalness: 0.92 })
  );
  const rubyGemMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0x9f1239,
      emissive: 0x4c0519,
      emissiveIntensity: 0.35,
      roughness: 0.08,
      metalness: 0.1,
      transmission: 0.65,
      transparent: true,
      opacity: 0.95,
      ior: 1.76,
    })
  );
  const crystalMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xfdf2f8,
      roughness: 0.08,
      transmission: 0.84,
      transparent: true,
      opacity: 0.88,
      ior: 1.52,
    })
  );
  const berryFruitMat = track(
    new THREE.MeshStandardMaterial({ color: 0x1e0514, roughness: 0.28, metalness: 0.15 })
  );

  // 1. Tufted Mulberry Velvet Rectangular Ottoman Riser (No Circle Base)
  const ottoman = new THREE.Mesh(
    track(new THREE.BoxGeometry(2.35, 0.22, 1.65)),
    velvetMat
  );
  ottoman.position.set(0, 0.11, 0);
  group.add(ottoman);

  const goldPiping = new THREE.Mesh(
    track(new THREE.BoxGeometry(2.39, 0.035, 1.69)),
    goldMat
  );
  goldPiping.position.set(0, 0.22, 0);
  group.add(goldPiping);

  const floorY = 0.235;

  // 2. Gilded Baroque Oval Mirror Frame (Back Center)
  const mirrorGroup = new THREE.Group();
  mirrorGroup.position.set(-0.18, floorY + 0.88, -0.45);
  mirrorGroup.rotation.x = -0.1;

  const ovalRing = new THREE.Mesh(
    track(new THREE.TorusGeometry(0.62, 0.065, 14, 36)),
    goldMat
  );
  ovalRing.scale.set(0.84, 1.24, 1);

  const mirrorGlass = new THREE.Mesh(
    track(new THREE.CircleGeometry(0.58, 32)),
    track(
      new THREE.MeshStandardMaterial({
        color: 0xfce7f3,
        roughness: 0.1,
        metalness: 0.88,
      })
    )
  );
  mirrorGlass.scale.set(0.84, 1.24, 1);
  mirrorGlass.position.z = -0.01;

  const crownCrest = new THREE.Mesh(
    track(new THREE.OctahedronGeometry(0.14, 0)),
    goldMat
  );
  crownCrest.scale.set(1.3, 1.1, 0.4);
  crownCrest.position.set(0, 0.82, 0.02);

  mirrorGroup.add(ovalRing, mirrorGlass, crownCrest);
  group.add(mirrorGroup);

  // 3. Gilded Crown Pedestal & Floating Faceted Royalberry Jewel (Left Center)
  const crownBase = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.24, 0.3, 0.16, 16)),
    goldMat
  );
  crownBase.position.set(-0.56, floorY + 0.08, 0.14);
  group.add(crownBase);

  const royalGem = new THREE.Mesh(
    track(new THREE.IcosahedronGeometry(0.32, 0)),
    rubyGemMat
  );
  royalGem.position.set(-0.56, floorY + 0.62, 0.14);
  group.add(royalGem);

  // 4. Faceted Mulberry Perfume Flacon with Gold Atomizer & Tassel (Right)
  const perfumeGroup = new THREE.Group();
  perfumeGroup.position.set(0.56, floorY, 0.05);
  perfumeGroup.rotation.y = -0.25;

  const flaconBody = new THREE.Mesh(
    track(new THREE.OctahedronGeometry(0.3, 1)),
    rubyGemMat
  );
  flaconBody.scale.set(1.05, 0.92, 0.72);
  flaconBody.position.y = 0.27;

  const neckCollar = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.08, 0.1, 0.1, 16)),
    goldMat
  );
  neckCollar.position.y = 0.56;

  const stopper = new THREE.Mesh(
    track(new THREE.OctahedronGeometry(0.11, 0)),
    goldMat
  );
  stopper.position.y = 0.68;

  const bulb = new THREE.Mesh(
    track(new THREE.SphereGeometry(0.11, 14, 12)),
    darkPlumMat
  );
  bulb.scale.set(1.2, 0.9, 0.9);
  bulb.position.set(0.22, 0.58, 0);

  perfumeGroup.add(flaconBody, neckCollar, stopper, bulb);
  group.add(perfumeGroup);

  // 5. Crystal Coupe Goblet with Fresh Blackberries & Raspberries (Foreground)
  const coupeGroup = new THREE.Group();
  coupeGroup.position.set(0.14, floorY, 0.42);

  const foot = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.16, 0.18, 0.025, 20)),
    crystalMat
  );
  foot.position.y = 0.012;

  const stem = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.022, 0.026, 0.24, 12)),
    crystalMat
  );
  stem.position.y = 0.14;

  const bowl = new THREE.Mesh(
    track(new THREE.SphereGeometry(0.26, 22, 14, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5)),
    crystalMat
  );
  bowl.material.side = THREE.DoubleSide;
  bowl.position.y = 0.48;

  coupeGroup.add(foot, stem, bowl);

  // Pile of glossy dark berries inside the coupe
  const berryGeo = track(new THREE.DodecahedronGeometry(0.055, 1));
  [
    [-0.07, 0.34, 0.04],
    [0.06, 0.35, 0.05],
    [0.0, 0.34, -0.07],
    [-0.04, 0.41, -0.02],
    [0.05, 0.41, -0.01],
    [0.0, 0.45, 0.03],
  ].forEach(([bx, by, bz]) => {
    const berry = new THREE.Mesh(berryGeo, berryFruitMat);
    berry.position.set(bx, by, bz);
    coupeGroup.add(berry);
  });

  group.add(coupeGroup);

  return {
    group,
    background: 'radial-gradient(circle at 50% 40%, #4a122c 0%, #210714 65%, #0d0208 100%)',
    description:
      'Drench your senses in regency berry opulence—where tufted mulberry velvet, gilded baroque mirrors, faceted ruby flacons, and crystal coupes of dark blackberries exude nocturnal glamour.',
    update(t = 0, bounce = 0, spring = 0) {
      royalGem.rotation.y = t * 0.55 + bounce * 1.2;
      royalGem.position.y = floorY + 0.62 + Math.sin(t * 2.1) * 0.04 + bounce * 0.12;
      berryGlow.intensity = 3.2 + Math.sin(t * 2.3) * 0.3 + bounce * 1.1;
      group.scale.setScalar(1 + spring * 0.16);
    },
    dispose() {
      disposables.forEach((d) => d.dispose?.());
    },
  };
}
