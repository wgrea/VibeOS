// js/aesthetics/comfort/room-service.js
import * as THREE from 'three';

function createHotelStripeTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  // Crisp ivory hotel linen base
  ctx.fillStyle = '#faf6f0';
  ctx.fillRect(0, 0, 256, 256);

  // Subtle champagne sateen pinstripes
  ctx.fillStyle = '#e6ccb2';
  for (let x = 0; x < 256; x += 32) {
    ctx.fillRect(x, 0, 8, 256);
  }

  ctx.fillStyle = 'rgba(176, 137, 104, 0.22)';
  for (let x = 14; x < 256; x += 32) {
    ctx.fillRect(x, 0, 2, 256);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  return tex;
}

export function createRoomService() {
  const group = new THREE.Group();
  const disposables = [];
  const track = (x) => (disposables.push(x), x);

  // Lighting: Soft morning sheer-curtain sunlight + warm bedside lamp glow
  group.add(new THREE.AmbientLight(0x9c8574, 0.95));
  group.add(new THREE.HemisphereLight(0xfffbeb, 0x3a2a1e, 0.75));

  const morningLight = new THREE.DirectionalLight(0xfff1d6, 2.0);
  morningLight.position.set(3.8, 5.8, 3.6);
  group.add(morningLight);

  const bedsideGlow = new THREE.PointLight(0xffcb85, 2.4, 9, 1.3);
  bedsideGlow.position.set(-1.1, 1.5, 0.8);
  group.add(bedsideGlow);

  // Materials
  const linenMat = track(
    new THREE.MeshStandardMaterial({ map: track(createHotelStripeTexture()), roughness: 0.82 })
  );
  const walnutMat = track(
    new THREE.MeshStandardMaterial({ color: 0x583101, roughness: 0.55, metalness: 0.06 })
  );
  const brassMat = track(
    new THREE.MeshStandardMaterial({ color: 0xd4a359, roughness: 0.26, metalness: 0.9 })
  );
  const silverMat = track(
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.18, metalness: 0.92 })
  );
  const porcelainMat = track(
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.22, metalness: 0.04 })
  );
  const coffeeMat = track(
    new THREE.MeshStandardMaterial({ color: 0x4a2c18, roughness: 0.2 })
  );
  const pastryMat = track(
    new THREE.MeshStandardMaterial({ color: 0xd98a3c, roughness: 0.65 })
  );
  const roseMat = track(
    new THREE.MeshStandardMaterial({ color: 0xe5989b, roughness: 0.55 })
  );
  const stemMat = track(
    new THREE.MeshStandardMaterial({ color: 0x52796f, roughness: 0.65 })
  );
  const glassMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xf8fafc,
      roughness: 0.08,
      transmission: 0.82,
      transparent: true,
      opacity: 0.88,
      ior: 1.5,
    })
  );

  // 1. Plush Hotel Duvet Plinth Base
  const floor = new THREE.Mesh(
    track(new THREE.CylinderGeometry(2.6, 2.75, 0.22, 28)),
    linenMat
  );
  floor.position.y = 0.11;
  group.add(floor);
  const floorY = 0.22;

  // 2. Walnut & Brass Breakfast-in-Bed Tray
  const trayGroup = new THREE.Group();
  trayGroup.position.set(0, floorY, 0.04);

  const trayDeck = new THREE.Mesh(
    track(new THREE.BoxGeometry(2.15, 0.06, 1.38)),
    walnutMat
  );
  trayDeck.position.y = 0.24;

  // Folding tray legs
  const legGeo = track(new THREE.BoxGeometry(0.06, 0.24, 1.26));
  const leftLeg = new THREE.Mesh(legGeo, walnutMat);
  leftLeg.position.set(-0.98, 0.12, 0);
  const rightLeg = new THREE.Mesh(legGeo, walnutMat);
  rightLeg.position.set(0.98, 0.12, 0);

  // Brass side handles & trim rails
  const handleGeo = track(new THREE.TorusGeometry(0.11, 0.018, 8, 18, Math.PI));
  const leftHandle = new THREE.Mesh(handleGeo, brassMat);
  leftHandle.position.set(-1.08, 0.27, 0);
  leftHandle.rotation.set(0, Math.PI / 2, 0);

  const rightHandle = new THREE.Mesh(handleGeo, brassMat);
  rightHandle.position.set(1.08, 0.27, 0);
  rightHandle.rotation.set(0, Math.PI / 2, 0);

  trayGroup.add(trayDeck, leftLeg, rightLeg, leftHandle, rightHandle);
  group.add(trayGroup);

  const trayY = floorY + 0.27;

  // 3. Silver-Domed Room Service Cloche & Platter (Left Center)
  const clocheGroup = new THREE.Group();
  clocheGroup.position.set(-0.36, trayY, -0.05);

  const platter = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.54, 0.48, 0.035, 28)),
    silverMat
  );
  platter.position.y = 0.018;

  const dome = new THREE.Mesh(
    track(new THREE.SphereGeometry(0.45, 28, 18, 0, Math.PI * 2, 0, Math.PI / 2)),
    silverMat
  );
  dome.position.y = 0.035;

  const finialStem = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.018, 0.024, 0.06, 12)),
    brassMat
  );
  finialStem.position.y = 0.5;

  const finialRing = new THREE.Mesh(
    track(new THREE.TorusGeometry(0.045, 0.012, 8, 18)),
    brassMat
  );
  finialRing.position.y = 0.56;

  clocheGroup.add(platter, dome, finialStem, finialRing);
  group.add(clocheGroup);

  // 4. Porcelain Espresso Cup, Saucer & Croissant Plate (Front Right)
  const cupGroup = new THREE.Group();
  cupGroup.position.set(0.48, trayY, 0.28);

  const saucer = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.22, 0.16, 0.025, 22)),
    porcelainMat
  );
  saucer.position.y = 0.012;

  const cup = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.13, 0.1, 0.17, 20)),
    porcelainMat
  );
  cup.position.y = 0.1;

  const coffee = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.118, 0.118, 0.01, 18)),
    coffeeMat
  );
  coffee.position.y = 0.178;

  const cupHandle = new THREE.Mesh(
    track(new THREE.TorusGeometry(0.05, 0.014, 8, 14, Math.PI)),
    brassMat
  );
  cupHandle.position.set(0.13, 0.1, 0);
  cupHandle.rotation.z = -Math.PI / 2;

  cupGroup.add(saucer, cup, coffee, cupHandle);
  group.add(cupGroup);

  // Small pastry plate with curved golden croissant
  const pastryGroup = new THREE.Group();
  pastryGroup.position.set(0.42, trayY, -0.26);

  const pastryPlate = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.26, 0.21, 0.025, 22)),
    porcelainMat
  );
  pastryPlate.position.y = 0.012;

  const croissant = new THREE.Mesh(
    track(new THREE.TorusGeometry(0.11, 0.048, 12, 18, Math.PI * 1.15)),
    pastryMat
  );
  croissant.rotation.set(Math.PI / 2, 0, 0.4);
  croissant.position.set(0.02, 0.06, 0.02);

  pastryGroup.add(pastryPlate, croissant);
  group.add(pastryGroup);

  // 5. Crystal Bud Vase & Blush Rose (Back Left)
  const vaseGroup = new THREE.Group();
  vaseGroup.position.set(-0.82, trayY, -0.36);

  const vase = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.065, 0.095, 0.28, 18)),
    glassMat
  );
  vase.position.y = 0.14;

  const stem = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.01, 0.01, 0.36, 8)),
    stemMat
  );
  stem.position.y = 0.22;
  stem.rotation.z = -0.1;

  const bloom = new THREE.Mesh(
    track(new THREE.DodecahedronGeometry(0.075, 1)),
    roseMat
  );
  bloom.position.set(0.02, 0.41, 0);

  vaseGroup.add(vase, stem, bloom);
  group.add(vaseGroup);

  return {
    group,
    background: 'radial-gradient(circle at 50% 42%, #4a3a2d 0%, #241b14 65%, #120d0a 100%)',
    description:
      'Indulge in unhurried hotel-suite mornings—where mirrored silver cloches, walnut-and-brass breakfast trays, crisp striped linens, and fresh roses turn staying in into five-star luxury.',
    update(t = 0, bounce = 0, spring = 0) {
      // Gentle celebratory lift on the silver cloche during bounce
      dome.position.y = 0.035 + bounce * 0.14;
      finialStem.position.y = 0.5 + bounce * 0.14;
      finialRing.position.y = 0.56 + bounce * 0.14;

      bedsideGlow.intensity = 2.4 + Math.sin(t * 1.9) * 0.18 + bounce * 0.8;
      group.scale.setScalar(1 + spring * 0.16);
    },
    dispose() {
      disposables.forEach((d) => d.dispose?.());
    },
  };
}
