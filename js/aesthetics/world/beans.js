// js/aesthetics/world/beans.js
import * as THREE from 'three';

function createButcherBlockTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  const stripes = ['#d4a373', '#bc8a5f', '#e6ccb2', '#c89666'];
  const stripeH = 32;
  for (let y = 0; y < 256; y += stripeH) {
    ctx.fillStyle = stripes[(y / stripeH) % stripes.length];
    ctx.fillRect(0, y, 256, stripeH);
  }

  let seed = 6029;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let i = 0; i < 2000; i++) {
    ctx.fillStyle = rand() > 0.5 ? 'rgba(92, 58, 33, 0.14)' : 'rgba(255, 248, 235, 0.12)';
    ctx.fillRect(rand() * 256, rand() * 256, 8, 1.5);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  return tex;
}

function createPantryLabelTexture(text, badgeHex) {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 80;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#faf6ee';
  ctx.fillRect(0, 0, 128, 80);

  ctx.strokeStyle = badgeHex;
  ctx.lineWidth = 4;
  ctx.strokeRect(5, 5, 118, 70);

  ctx.fillStyle = '#292524';
  ctx.font = 'bold 14px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(text, 64, 38);

  ctx.fillStyle = badgeHex;
  ctx.font = 'bold 10px sans-serif';
  ctx.fillText('HEIRLOOM PANTRY', 64, 58);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createBeans() {
  const group = new THREE.Group();
  const disposables = [];
  const track = (x) => (disposables.push(x), x);

  // Lighting: Warm afternoon kitchen sunlight + cozy hearth bounce
  group.add(new THREE.AmbientLight(0x8c7365, 0.95));
  group.add(new THREE.HemisphereLight(0xfffbeb, 0x3b1f0e, 0.75));

  const kitchenSun = new THREE.DirectionalLight(0xfff3d6, 2.0);
  kitchenSun.position.set(3.5, 5.8, 3.8);
  group.add(kitchenSun);

  const hearthGlow = new THREE.PointLight(0xf59e0b, 2.5, 10, 1.3);
  hearthGlow.position.set(1.0, 1.5, 0.9);
  group.add(hearthGlow);

  // Materials
  const counterMat = track(
    new THREE.MeshStandardMaterial({
      map: track(createButcherBlockTexture()),
      roughness: 0.65,
    })
  );
  const glassMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xf8fafc,
      roughness: 0.08,
      transmission: 0.78,
      transparent: true,
      opacity: 0.88,
      ior: 1.5,
    })
  );
  const corkMat = track(
    new THREE.MeshStandardMaterial({ color: 0xb07d56, roughness: 0.9 })
  );
  const kidneyMat = track(
    new THREE.MeshStandardMaterial({ color: 0x7f1d1d, roughness: 0.35, metalness: 0.06 })
  );
  const cannelliniMat = track(
    new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.42 })
  );
  const blackBeanMat = track(
    new THREE.MeshStandardMaterial({ color: 0x1c1917, roughness: 0.3, metalness: 0.1 })
  );
  const castIronOrangeMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xc2410c,
      roughness: 0.22,
      clearcoat: 0.9,
      clearcoatRoughness: 0.1,
    })
  );
  const brassKnobMat = track(
    new THREE.MeshStandardMaterial({ color: 0xd4a359, roughness: 0.25, metalness: 0.9 })
  );
  const woodSpoonMat = track(
    new THREE.MeshStandardMaterial({ color: 0x9c6644, roughness: 0.68 })
  );

  // 1. Butcher-Block Kitchen Counter Slab (Rectangular, No Circle Base)
  const counter = new THREE.Mesh(
    track(new THREE.BoxGeometry(2.45, 0.16, 1.65)),
    counterMat
  );
  counter.position.set(0, 0.08, 0);
  group.add(counter);

  const floorY = 0.16;

  // 2. Helper to build a Cork-Stoppered Glass Pantry Jar Filled with Heirloom Beans
  function addBeanJar(x, z, height, radius, beanMat, labelTitle, badgeHex) {
    const jarGroup = new THREE.Group();
    jarGroup.position.set(x, floorY, z);

    // Packed bean core inside jar
    const fillH = height * 0.72;
    const beanCore = new THREE.Mesh(
      track(new THREE.CylinderGeometry(radius * 0.88, radius * 0.88, fillH, 20)),
      beanMat
    );
    beanCore.position.y = fillH / 2 + 0.03;

    // Textured bean pebbles topping the fill
    const beanPebbleGeo = track(new THREE.CapsuleGeometry(0.026, 0.035, 6, 10));
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const r = (i % 2 === 0 ? 0.45 : 0.72) * radius;
      const b = new THREE.Mesh(beanPebbleGeo, beanMat);
      b.position.set(Math.cos(a) * r, fillH + 0.035, Math.sin(a) * r);
      b.rotation.set(Math.PI / 2, a, 0.4);
      jarGroup.add(b);
    }

    // Outer glass canister
    const jarGlass = new THREE.Mesh(
      track(new THREE.CylinderGeometry(radius, radius, height, 22)),
      glassMat
    );
    jarGlass.position.y = height / 2;

    // Cork stopper
    const cork = new THREE.Mesh(
      track(new THREE.CylinderGeometry(radius * 0.86, radius * 0.78, 0.13, 18)),
      corkMat
    );
    cork.position.y = height + 0.04;

    // Front paper pantry label
    const labelMat = track(
      new THREE.MeshStandardMaterial({
        map: track(createPantryLabelTexture(labelTitle, badgeHex)),
        roughness: 0.75,
      })
    );
    const label = new THREE.Mesh(
      track(
        new THREE.CylinderGeometry(
          radius * 1.015,
          radius * 1.015,
          height * 0.42,
          18,
          1,
          true,
          -0.65,
          1.3
        )
      ),
      labelMat
    );
    label.position.y = height * 0.48;

    jarGroup.add(beanCore, jarGlass, cork, label);
    group.add(jarGroup);
  }

  addBeanJar(-0.76, -0.25, 0.96, 0.28, kidneyMat, 'RED KIDNEY', '#991b1b');
  addBeanJar(-0.14, -0.36, 0.82, 0.25, cannelliniMat, 'CANNELLINI', '#b45309');
  addBeanJar(-0.56, 0.34, 0.68, 0.23, blackBeanMat, 'BLACK TURTLE', '#292524');

  // 3. Enameled Cast-Iron Dutch Oven Pot (Right)
  const potGroup = new THREE.Group();
  potGroup.position.set(0.56, floorY, 0.04);

  const potBody = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.46, 0.42, 0.44, 24)),
    castIronOrangeMat
  );
  potBody.position.y = 0.22;

  const potLid = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.42, 0.47, 0.09, 24)),
    castIronOrangeMat
  );
  potLid.position.y = 0.48;

  const lidKnob = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.055, 0.04, 0.06, 14)),
    brassKnobMat
  );
  lidKnob.position.y = 0.55;

  // Side loop handles
  const earGeo = track(new THREE.TorusGeometry(0.09, 0.024, 8, 16, Math.PI));
  const leftEar = new THREE.Mesh(earGeo, castIronOrangeMat);
  leftEar.position.set(-0.46, 0.36, 0);
  leftEar.rotation.z = Math.PI / 2;

  const rightEar = new THREE.Mesh(earGeo, castIronOrangeMat);
  rightEar.position.set(0.46, 0.36, 0);
  rightEar.rotation.z = -Math.PI / 2;

  potGroup.add(potBody, potLid, lidKnob, leftEar, rightEar);
  group.add(potGroup);

  // 4. Carved Wooden Tasting Spoon & Scattered Heirloom Beans (Foreground)
  const spoonGroup = new THREE.Group();
  spoonGroup.position.set(0.18, floorY + 0.025, 0.52);
  spoonGroup.rotation.y = 0.42;

  const spoonHandle = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.014, 0.018, 0.52, 10)),
    woodSpoonMat
  );
  spoonHandle.rotation.z = Math.PI / 2;
  spoonHandle.position.x = -0.14;

  const spoonBowl = new THREE.Mesh(
    track(new THREE.SphereGeometry(0.075, 14, 10, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5)),
    woodSpoonMat
  );
  spoonBowl.scale.set(1.35, 0.65, 1.0);
  spoonBowl.position.set(0.18, 0.035, 0);

  spoonGroup.add(spoonHandle, spoonBowl);
  group.add(spoonGroup);

  // Loose beans scattered on butcher block
  const looseGeo = track(new THREE.CapsuleGeometry(0.028, 0.038, 6, 10));
  [
    { x: -0.05, z: 0.36, ry: 0.4, mat: kidneyMat },
    { x: 0.04, z: 0.42, ry: -0.6, mat: cannelliniMat },
    { x: -0.12, z: 0.48, ry: 1.1, mat: blackBeanMat },
    { x: 0.08, z: 0.28, ry: 0.2, mat: kidneyMat },
  ].forEach((b) => {
    const bean = new THREE.Mesh(looseGeo, b.mat);
    bean.position.set(b.x, floorY + 0.024, b.z);
    bean.rotation.set(Math.PI / 2, b.ry, 0);
    group.add(bean);
  });

  return {
    group,
    background: 'radial-gradient(circle at 50% 40%, #4a2c18 0%, #24140a 65%, #120904 100%)',
    description:
      'Celebrate humble culinary comfort—where cork-topped apothecary jars of heirloom beans, enameled Dutch ovens, butcher-block counters, and slow-simmered pantry rituals turn simple staples into pure warmth.',
    update(t = 0, bounce = 0, spring = 0) {
      // Gentle simmering lid rattle on bounce
      potLid.position.y = 0.48 + Math.abs(Math.sin(t * 6.0)) * 0.008 + bounce * 0.1;
      lidKnob.position.y = 0.55 + Math.abs(Math.sin(t * 6.0)) * 0.008 + bounce * 0.1;
      hearthGlow.intensity = 2.5 + Math.sin(t * 2.1) * 0.22 + bounce * 0.9;
      group.scale.setScalar(1 + spring * 0.16);
    },
    dispose() {
      disposables.forEach((d) => d.dispose?.());
    },
  };
}
