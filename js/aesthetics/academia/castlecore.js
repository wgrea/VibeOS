import * as THREE from 'three';

function createStoneTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#4a4e54';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  let seed = 1337;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  // Subtle stone grain and weathering
  for (let i = 0; i < 2400; i++) {
    const x = rand() * canvas.width;
    const y = rand() * canvas.height;
    ctx.fillStyle = rand() > 0.5 ? 'rgba(226, 232, 240, 0.05)' : 'rgba(9, 10, 13, 0.14)';
    ctx.fillRect(x, y, 2, 2);
  }

  // Ashlar stone blocks & mortar lines
  ctx.strokeStyle = '#26292e';
  ctx.lineWidth = 3;
  const rows = 8;
  const rowH = canvas.height / rows;
  for (let r = 0; r < rows; r++) {
    const y = r * rowH;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(canvas.width, y);
    ctx.stroke();

    const offset = (r % 2) * 32;
    for (let x = offset; x < canvas.width; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + rowH);
      ctx.stroke();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  tex.anisotropy = 4;
  return tex;
}

export function createCastlecore() {
  const group = new THREE.Group();
  const disposables = [];
  const track = (x) => (disposables.push(x), x);

  // Lighting: moonlit courtyard rim + warm torchlight glow
  group.add(new THREE.AmbientLight(0x3b4252, 0.9));
  group.add(new THREE.HemisphereLight(0x94a3b8, 0x1e242b, 0.65));

  const moonRim = new THREE.DirectionalLight(0xbae6fd, 1.3);
  moonRim.position.set(-4, 6, -3);
  group.add(moonRim);

  const torchLight = new THREE.PointLight(0xff9f1c, 5.0, 12, 1.2);
  torchLight.position.set(1.15, 1.5, 1.05);
  group.add(torchLight);

  // Shared Materials
  const stoneTex = track(createStoneTexture());
  const stoneMat = track(
    new THREE.MeshStandardMaterial({ map: stoneTex, roughness: 0.85, metalness: 0.05 })
  );
  const darkStoneMat = track(
    new THREE.MeshStandardMaterial({
      map: stoneTex,
      color: 0x94a3b8,
      roughness: 0.9,
      metalness: 0.08,
    })
  );
  const ironMat = track(
    new THREE.MeshStandardMaterial({ color: 0x1f2428, metalness: 0.85, roughness: 0.35 })
  );
  const velvetMat = track(
    new THREE.MeshStandardMaterial({ color: 0x58181f, roughness: 0.8, metalness: 0.04 })
  );
  const goldMat = track(
    new THREE.MeshStandardMaterial({ color: 0xd4a017, metalness: 0.9, roughness: 0.25 })
  );
  const steelMat = track(
    new THREE.MeshStandardMaterial({ color: 0xcbd5e1, metalness: 0.92, roughness: 0.18 })
  );
  const flameMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xffd166,
      emissive: 0xf77f00,
      emissiveIntensity: 2.2,
      roughness: 0.3,
    })
  );

  // 1. Flagstone Courtyard Base
  const floor = new THREE.Mesh(track(new THREE.CylinderGeometry(2.6, 2.7, 0.2, 24)), stoneMat);
  floor.position.y = 0.1;
  group.add(floor);
  const floorY = 0.2;

  // 2. Crenellated Stone Turret & Battlements
  const tower = new THREE.Mesh(track(new THREE.CylinderGeometry(1.1, 1.22, 2.3, 20)), stoneMat);
  tower.position.set(-0.35, floorY + 1.15, -0.45);
  group.add(tower);

  const parapetRing = new THREE.Mesh(
    track(new THREE.CylinderGeometry(1.16, 1.14, 0.14, 20)),
    darkStoneMat
  );
  parapetRing.position.set(-0.35, floorY + 2.3, -0.45);
  group.add(parapetRing);

  const merlonGeo = track(new THREE.BoxGeometry(0.36, 0.32, 0.28));
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2;
    const merlon = new THREE.Mesh(merlonGeo, stoneMat);
    merlon.position.set(
      -0.35 + Math.cos(angle) * 0.98,
      floorY + 2.52,
      -0.45 + Math.sin(angle) * 0.98
    );
    merlon.rotation.y = -angle;
    group.add(merlon);
  }

  // 3. Wrought-Iron Wall Sconce & Torch
  const sconceGroup = new THREE.Group();
  sconceGroup.position.set(0.85, floorY + 1.1, 0.45);

  const backplate = new THREE.Mesh(track(new THREE.BoxGeometry(0.14, 0.34, 0.05)), ironMat);
  backplate.position.set(-0.04, 0.04, 0);

  const bracket = new THREE.Mesh(track(new THREE.CylinderGeometry(0.03, 0.03, 0.55, 8)), ironMat);
  bracket.rotation.z = -0.3;

  const torchCup = new THREE.Mesh(track(new THREE.CylinderGeometry(0.11, 0.05, 0.18, 12)), ironMat);
  torchCup.position.set(0.08, 0.28, 0);

  const flame = new THREE.Mesh(track(new THREE.ConeGeometry(0.08, 0.24, 12)), flameMat);
  flame.position.set(0.08, 0.46, 0);

  sconceGroup.add(backplate, bracket, torchCup, flame);
  group.add(sconceGroup);

  // 4. Heraldic Velvet Banner & Gold Crest
  const bannerGroup = new THREE.Group();
  bannerGroup.position.set(-0.35, floorY + 1.98, 0.72);

  const crossBar = new THREE.Mesh(track(new THREE.BoxGeometry(0.82, 0.05, 0.05)), goldMat);
  const banner = new THREE.Mesh(track(new THREE.BoxGeometry(0.68, 1.28, 0.03)), velvetMat);
  banner.position.set(0, -0.66, 0);

  const crest = new THREE.Mesh(track(new THREE.OctahedronGeometry(0.16, 0)), goldMat);
  crest.scale.z = 0.25;
  crest.position.set(0, -0.56, 0.025);

  bannerGroup.add(crossBar, banner, crest);
  group.add(bannerGroup);

  // 5. Stone Pedestal & Greatsword
  const pedestal = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.56, 0.46, 0.56)),
    darkStoneMat
  );
  pedestal.position.set(1.38, floorY + 0.23, -0.35);
  group.add(pedestal);

  const swordGroup = new THREE.Group();
  swordGroup.position.set(1.25, floorY + 0.85, -0.2);
  swordGroup.rotation.set(0.15, -0.35, 0.22);

  const blade = new THREE.Mesh(track(new THREE.BoxGeometry(0.11, 1.45, 0.025)), steelMat);
  const guard = new THREE.Mesh(track(new THREE.BoxGeometry(0.42, 0.06, 0.06)), goldMat);
  guard.position.y = 0.72;

  const grip = new THREE.Mesh(track(new THREE.CylinderGeometry(0.03, 0.032, 0.34, 10)), velvetMat);
  grip.position.y = 0.92;

  const pommel = new THREE.Mesh(track(new THREE.SphereGeometry(0.055, 12, 12)), goldMat);
  pommel.position.y = 1.11;

  swordGroup.add(blade, guard, grip, pommel);
  group.add(swordGroup);

  return {
    group,
    background: 'radial-gradient(circle at 50% 42%, #2b323b 0%, #14181d 65%, #080a0d 100%)',
    description:
      'Step into moonlit stone courtyards and medieval romanticism—where crenellated limestone turrets, flickering wrought-iron wall torches, crimson heraldic banners, stone pedestals, and tempered steel broadswords stand watch in the mist.',
    update(t = 0, bounce = 0, spring = 0) {
      const flicker = 1 + Math.sin(t * 9.5) * 0.08 + Math.sin(t * 17.2) * 0.04;
      torchLight.intensity = 5.0 * flicker + bounce * 1.2;
      flame.scale.set(1, flicker, 1);
      flame.rotation.z = Math.sin(t * 6.8) * 0.05;

      bannerGroup.rotation.z = Math.sin(t * 1.35) * 0.02;
      group.scale.setScalar(1 + spring * 0.16);
    },
    dispose() {
      disposables.forEach((d) => d.dispose?.());
    },
  };
}