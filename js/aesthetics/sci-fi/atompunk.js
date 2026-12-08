import * as THREE from 'three';

function createAtomicStarburstTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#0284c7';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const cx = canvas.width / 2;
  const cy = canvas.height / 2;

  ctx.strokeStyle = 'rgba(254, 240, 138, 0.28)';
  ctx.lineWidth = 2;
  for (const r of [42, 78, 112]) {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.24)';
  ctx.lineWidth = 2.5;
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(angle) * 20, cy + Math.sin(angle) * 20);
    ctx.lineTo(cx + Math.cos(angle) * 124, cy + Math.sin(angle) * 124);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createGoogieWindowTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Warm retro window panes & neon/amber trim bands
  ctx.fillStyle = '#fef08a';
  for (let x = 14; x < 236; x += 36) {
    ctx.fillRect(x, 26, 24, 58);
  }

  ctx.fillStyle = '#f97316';
  ctx.fillRect(0, 10, canvas.width, 6);
  ctx.fillRect(0, 100, canvas.width, 6);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createAtompunk() {
  const group = new THREE.Group();
  const disposables = [];
  const track = (x) => (disposables.push(x), x);

  // 1950s–1960s space-age studio lighting
  group.add(new THREE.AmbientLight(0xe0f2fe, 0.85));
  group.add(new THREE.HemisphereLight(0x7dd3fc, 0x082f49, 0.75));

  const keyLight = new THREE.DirectionalLight(0xffffff, 1.45);
  keyLight.position.set(2.8, 4.2, 3.0);
  group.add(keyLight);

  const amberRim = new THREE.PointLight(0xf97316, 2.4, 8, 1.3);
  amberRim.position.set(-1.2, 0.9, 1.4);
  group.add(amberRim);

  // Shared Materials
  const starburstTex = track(createAtomicStarburstTexture());
  const windowTex = track(createGoogieWindowTexture());

  const chromeMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xe2e8f0,
      emissive: 0x0ea5e9,
      emissiveIntensity: 0.24,
      metalness: 0.92,
      roughness: 0.14,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
    })
  );

  const coreBandMat = track(
    new THREE.MeshPhysicalMaterial({
      map: starburstTex,
      roughness: 0.2,
      metalness: 0.35,
      clearcoat: 0.85,
    })
  );

  const orbitMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xf97316,
      emissive: 0xea580c,
      emissiveIntensity: 0.32,
      metalness: 0.45,
      roughness: 0.24,
    })
  );

  const electronMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xfef08a,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.45,
      metalness: 0.3,
      roughness: 0.15,
      clearcoat: 1.0,
    })
  );

  const plasterMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xf1f5f9,
      roughness: 0.55,
      metalness: 0.08,
    })
  );

  const googieWindowMat = track(
    new THREE.MeshStandardMaterial({
      map: windowTex,
      emissive: 0xfdba74,
      emissiveMap: windowTex,
      emissiveIntensity: 0.55,
      roughness: 0.25,
    })
  );

  // =========================================================================
  // 1. RETROFUTURISTIC GOOGIE PAVILION & SPACE-AGE SPIRE (LOWER / BACKDROP)
  // =========================================================================
  const buildingGroup = new THREE.Group();
  buildingGroup.position.set(0, -0.58, -0.32);

  // Stepped terrace plinth
  const terrace = new THREE.Mesh(
    track(new THREE.BoxGeometry(1.75, 0.08, 0.85)),
    plasterMat
  );
  terrace.position.y = 0.04;
  buildingGroup.add(terrace);

  // Glass-and-amber pavilion core
  const pavilionCore = new THREE.Mesh(
    track(new THREE.BoxGeometry(1.18, 0.34, 0.54)),
    googieWindowMat
  );
  pavilionCore.position.set(-0.14, 0.25, 0);
  buildingGroup.add(pavilionCore);

  // Sweeping upswept Googie roof wing
  const roofWing = new THREE.Mesh(
    track(new THREE.BoxGeometry(1.52, 0.06, 0.68)),
    chromeMat
  );
  roofWing.position.set(-0.08, 0.47, 0);
  roofWing.rotation.z = 0.11;
  buildingGroup.add(roofWing);

  // Angled V-shaped support struts holding up the cantilevered roof
  const strutGeo = track(new THREE.CylinderGeometry(0.022, 0.026, 0.42, 10));
  const strutL = new THREE.Mesh(strutGeo, orbitMat);
  strutL.position.set(-0.62, 0.25, 0.28);
  strutL.rotation.z = -0.22;

  const strutR = new THREE.Mesh(strutGeo, orbitMat);
  strutR.position.set(0.32, 0.27, 0.28);
  strutR.rotation.z = 0.24;

  buildingGroup.add(strutL, strutR);

  // Space-age needle pylon & saucer pod on the right side of the building
  const pylon = new THREE.Mesh(
    track(new THREE.ConeGeometry(0.11, 1.05, 8)),
    chromeMat
  );
  pylon.position.set(0.58, 0.56, -0.06);
  buildingGroup.add(pylon);

  const podSaucer = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.24, 0.14, 0.08, 24)),
    orbitMat
  );
  podSaucer.position.set(0.58, 0.88, -0.06);
  buildingGroup.add(podSaucer);

  group.add(buildingGroup);

  // =========================================================================
  // 2. CHROME ATOMIC NUCLEUS CORE & GOOGIE STARBURST FINS
  // =========================================================================
  const nucleusGroup = new THREE.Group();
  nucleusGroup.position.set(0, 0.34, 0.06);

  const nucleus = new THREE.Mesh(track(new THREE.SphereGeometry(0.36, 32, 32)), chromeMat);
  nucleusGroup.add(nucleus);

  const equatorBand = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.385, 0.385, 0.1, 32, 1, true)),
    coreBandMat
  );
  nucleusGroup.add(equatorBand);



  // =========================================================================
  // 3. TILTED SPACE-AGE ELECTRON ORBIT RINGS & ORBITING ELECTRONS
  // =========================================================================
  const ringGeo = track(new THREE.TorusGeometry(0.92, 0.024, 14, 72));
  const electronGeo = track(new THREE.SphereGeometry(0.062, 16, 16));

  const ringConfigs = [
    { rot: [Math.PI / 4, 0.2, 0], phase: 0.0, speed: 1.35 },
    { rot: [-Math.PI / 4, -0.35, Math.PI / 3], phase: 2.1, speed: -1.15 },
    { rot: [0.3, Math.PI / 2.2, 0.5], phase: 4.2, speed: 1.55 },
  ];

  const orbiters = ringConfigs.map((cfg) => {
    const ringPivot = new THREE.Group();
    ringPivot.rotation.set(cfg.rot[0], cfg.rot[1], cfg.rot[2]);

    const ring = new THREE.Mesh(ringGeo, orbitMat);
    ringPivot.add(ring);

    const electron = new THREE.Mesh(electronGeo, electronMat);
    electron.position.set(0.92, 0, 0);
    ringPivot.add(electron);

    nucleusGroup.add(ringPivot);
    return {
      ringPivot,
      electron,
      phase: cfg.phase,
      speed: cfg.speed,
    };
  });

  group.add(nucleusGroup);

  return {
    group,
    description:
      'Mid-century space-age optimism—upswept Googie rooflines, angled struts, a space-needle pylon, brushed chrome, atomic electron rings, and 1950s–1960s cosmic modernism.',
    background: 'radial-gradient(circle at 50% 30%, #7dd3fc 0%, #0369a1 55%, #082f49 100%)',
    update(t = 0, bounce = 0, spring = 0) {
      nucleusGroup.rotation.y = t * 0.5;
      nucleusGroup.scale.setScalar(1 + bounce * 0.06);

      orbiters.forEach((o) => {
        const angle = t * o.speed + o.phase;
        o.electron.position.set(Math.cos(angle) * 0.92, Math.sin(angle) * 0.92, 0);
        o.ringPivot.rotation.z += 0.002 * Math.sign(o.speed);
      });

      podSaucer.position.y = 0.88 + Math.sin(t * 1.6) * 0.025;
      group.scale.setScalar(1 + spring * 0.24);
    },
    dispose() {
      disposables.forEach((d) => d.dispose?.());
    },
  };
}