import * as THREE from 'three';

function createFogCloudTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createRadialGradient(128, 128, 10, 128, 128, 124);
  grad.addColorStop(0.0, 'rgba(226, 232, 240, 0.65)');
  grad.addColorStop(0.45, 'rgba(148, 163, 184, 0.34)');
  grad.addColorStop(0.8, 'rgba(100, 116, 139, 0.12)');
  grad.addColorStop(1.0, 'rgba(100, 116, 139, 0.0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function createFoggyTrain() {
  const group = new THREE.Group();

  // Dark shadowy silhouette material with subtle mist rim/sheen
  const shadowMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    emissive: 0x1e293b,
    emissiveIntensity: 0.28,
    roughness: 0.72,
    metalness: 0.35,
  });

  const rimAccentMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    emissive: 0x475569,
    emissiveIntensity: 0.35,
    roughness: 0.5,
    metalness: 0.5,
  });

  const fogOpeningMat = new THREE.MeshBasicMaterial({
    color: 0x64748b,
    transparent: true,
    opacity: 0.42,
  });

  // Shared track alignment constants (rails run along the X axis at z = +/-0.19)
  const railZOffset = 0.19;
  const railTopY = -0.3275; // rail center -0.34 + half-height 0.0125
  const wheelRadius = 0.11;
  const wheelCenterY = railTopY + wheelRadius;
  const engineBaseY = wheelCenterY + 0.22; // matches wheel local y = -0.22

  // =========================================================================
  // 1. THOMAS-STYLE TANK ENGINE SILHOUETTE WITH UNCANNY SMOKEBOX FACE
  // =========================================================================
  const engine = new THREE.Group();
  engine.position.set(0, engineBaseY, 0);
  engine.rotation.y = 0; // Parallel to tracks along X

  // Running board / chassis deck
  const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.09, 0.44), shadowMat);
  chassis.position.set(0, -0.14, 0);
  engine.add(chassis);

  // Front & rear buffer beams + buffers
  const bufferGeo = new THREE.CylinderGeometry(0.032, 0.032, 0.08, 12);
  bufferGeo.rotateZ(Math.PI / 2);
  for (const bx of [0.76, -0.76]) {
    for (const bz of [-railZOffset, railZOffset]) {
      const buf = new THREE.Mesh(bufferGeo, rimAccentMat);
      buf.position.set(bx, -0.14, bz);
      engine.add(buf);
    }
  }

  // Cylindrical smokebox & boiler barrel (front half)
  const boilerGeo = new THREE.CylinderGeometry(0.21, 0.21, 0.66, 24);
  boilerGeo.rotateZ(Math.PI / 2);
  const boiler = new THREE.Mesh(boilerGeo, shadowMat);
  boiler.position.set(0.24, 0.09, 0);
  engine.add(boiler);

  // Smokebox face disc & lantern
  const smokeboxFace = new THREE.Mesh(new THREE.CylinderGeometry(0.215, 0.215, 0.04, 24), rimAccentMat);
  smokeboxFace.rotation.z = Math.PI / 2;
  smokeboxFace.position.set(0.57, 0.09, 0);
  engine.add(smokeboxFace);

  const lampMat = new THREE.MeshBasicMaterial({
    color: 0xfef08a,
    transparent: true,
    opacity: 0.72,
  });
  const frontLamp = new THREE.Mesh(new THREE.SphereGeometry(0.042, 12, 12), lampMat);
  frontLamp.position.set(0.59, 0.27, 0);
  engine.add(frontLamp);

  // Uncanny Face Mounted on the Smokebox (+X front)
  const faceGroup = new THREE.Group();
  faceGroup.position.set(0.595, 0.09, 0);
  faceGroup.rotation.y = Math.PI / 2;

  const faceMaskMat = new THREE.MeshStandardMaterial({
    color: 0x94a3b8,
    emissive: 0x334155,
    emissiveIntensity: 0.35,
    roughness: 0.55,
    metalness: 0.2,
  });

  const hollowEyeMat = new THREE.MeshBasicMaterial({ color: 0x030712 });
  const pinpointIrisMat = new THREE.MeshBasicMaterial({ color: 0xe2e8f0 });

  // Slightly elongated, deadpan mask plate
  const facePlate = new THREE.Mesh(new THREE.SphereGeometry(0.165, 20, 20), faceMaskMat);
  facePlate.scale.set(0.95, 1.12, 0.42);
  faceGroup.add(facePlate);

  // Wide-set hollow eyes with tiny uncanny pinpoint pupils
  const eyeSocketGeo = new THREE.SphereGeometry(0.034, 14, 14);
  eyeSocketGeo.scale(1.15, 0.85, 0.6);

  const eyeL = new THREE.Mesh(eyeSocketGeo, hollowEyeMat);
  eyeL.position.set(-0.056, 0.032, 0.055);

  const eyeR = new THREE.Mesh(eyeSocketGeo, hollowEyeMat);
  eyeR.position.set(0.056, 0.032, 0.055);

  const pupilGeo = new THREE.SphereGeometry(0.0085, 10, 10);
  const pupilL = new THREE.Mesh(pupilGeo, pinpointIrisMat);
  pupilL.position.set(0, 0, 0.018);
  eyeL.add(pupilL);

  const pupilR = new THREE.Mesh(pupilGeo, pinpointIrisMat);
  pupilR.position.set(0, 0, 0.018);
  eyeR.add(pupilR);

  faceGroup.add(eyeL, eyeR);

  // Long, narrow protruding nose
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.085, 10), faceMaskMat);
  nose.rotation.x = Math.PI * 0.46;
  nose.position.set(0, -0.005, 0.085);
  faceGroup.add(nose);

  // Uncanny thin, rigid, slightly asymmetrical expression line
  const mouthBar = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.009, 0.014), hollowEyeMat);
  mouthBar.position.set(0, -0.068, 0.062);
  mouthBar.rotation.z = 0.05;
  faceGroup.add(mouthBar);

  engine.add(faceGroup);

  // Side tank / saddle-tank silhouette along the boiler sides
  const sideTankGeo = new THREE.BoxGeometry(0.56, 0.24, 0.09);
  const tankL = new THREE.Mesh(sideTankGeo, shadowMat);
  tankL.position.set(0.22, 0.03, 0.21);
  const tankR = tankL.clone();
  tankR.position.set(0.22, 0.03, -0.21);
  engine.add(tankL, tankR);

  // Tapered chimney / funnel & steam dome on top of boiler
  const funnel = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.048, 0.24, 16), shadowMat);
  funnel.position.set(0.46, 0.38, 0);
  engine.add(funnel);

  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(0.075, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55),
    rimAccentMat
  );
  dome.position.set(0.22, 0.28, 0);
  engine.add(dome);

  // Rear cab body + overhanging roof
  const cabBody = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.44, 0.42), shadowMat);
  cabBody.position.set(-0.34, 0.12, 0);
  engine.add(cabBody);

  const cabRoof = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.05, 0.48), rimAccentMat);
  cabRoof.position.set(-0.35, 0.35, 0);
  engine.add(cabRoof);

  // Mist-lit cab side cutouts so the cab shape reads clearly in the fog
  const cabWindowGeo = new THREE.BoxGeometry(0.11, 0.14, 0.435);
  const cabCutout = new THREE.Mesh(cabWindowGeo, fogOpeningMat);
  cabCutout.position.set(-0.34, 0.18, 0);
  engine.add(cabCutout);

  // Stationary wheels & connecting side-rod silhouette aligned directly on the rails
  const wheelGeo = new THREE.CylinderGeometry(wheelRadius, wheelRadius, 0.05, 18);
  wheelGeo.rotateX(Math.PI / 2);

  const wheelLocalY = -0.22;
  const wheelXPositions = [-0.36, 0.02, 0.4];
  for (const wx of wheelXPositions) {
    for (const wz of [-railZOffset, railZOffset]) {
      const w = new THREE.Mesh(wheelGeo, rimAccentMat);
      w.position.set(wx, wheelLocalY, wz);
      engine.add(w);
    }
  }

  const rodGeo = new THREE.BoxGeometry(0.78, 0.024, 0.02);
  const rodL = new THREE.Mesh(rodGeo, rimAccentMat);
  rodL.position.set(0.02, wheelLocalY, railZOffset + 0.035);
  const rodR = rodL.clone();
  rodR.position.set(0.02, wheelLocalY, -railZOffset - 0.035);
  engine.add(rodL, rodR);

  group.add(engine);

  // =========================================================================
  // 2. TRACK RAILS IN THE FOG
  // =========================================================================
  const railMat = new THREE.MeshStandardMaterial({
    color: 0x475569,
    roughness: 0.4,
    metalness: 0.8,
  });
  const railGeo = new THREE.BoxGeometry(4.2, 0.025, 0.025);
  const railFront = new THREE.Mesh(railGeo, railMat);
  railFront.position.set(0, -0.34, railZOffset);
  const railBack = new THREE.Mesh(railGeo, railMat);
  railBack.position.set(0, -0.34, -railZOffset);
  group.add(railFront, railBack);

  // =========================================================================
  // 3. DENSE VOLUMETRIC-STYLE FOG BANKS & STEAM PUFFS (ALL ANGLES INCL. FRONT)
  // =========================================================================
  const fogTex = createFogCloudTexture();
  const fogClusters = [];

  // Crossed-card / volumetric fog clusters so fog has thickness and depth from the front (+X), sides, and rear
  const totalFogClusters = 28;
  for (let i = 0; i < totalFogClusters; i++) {
    const cluster = new THREE.Group();
    const mat = new THREE.MeshBasicMaterial({
      map: fogTex,
      transparent: true,
      opacity: 0.34 + (i % 4) * 0.07,
      depthWrite: false,
      side: THREE.DoubleSide,
    });

    const w = 1.25 + (i % 3) * 0.28;
    const h = 0.92 + (i % 2) * 0.24;
    const cardGeo = new THREE.PlaneGeometry(w, h);

    // Two intersecting planes per cluster so front (+X) and side/rear views both see full fog faces
    const cardXY = new THREE.Mesh(cardGeo, mat);
    const cardZY = new THREE.Mesh(cardGeo, mat);
    cardZY.rotation.y = Math.PI / 2;
    cluster.add(cardXY, cardZY);

    let baseX;
    let baseY;
    let baseZ;

    if (i < 18) {
      baseX = ((i % 6) - 2.5) * 0.48;
      baseY = -0.2 + ((i % 3) - 1) * 0.22;
      baseZ = -0.58 + (i / 17) * 1.25;
    } else {
      // Dedicated front-facing fog clusters (+X ahead of the smokebox face)
      const fIdx = i - 18;
      baseX = 0.72 + (fIdx % 4) * 0.28;
      baseY = -0.22 + ((fIdx % 3) - 1) * 0.2;
      baseZ = ((fIdx % 4) - 1.5) * 0.36;
    }

    cluster.position.set(baseX, baseY, baseZ);
    group.add(cluster);

    fogClusters.push({
      mesh: cluster,
      mat,
      baseX,
      baseY,
      baseZ,
      baseOpacity: mat.opacity,
      speed: 0.28 + (i % 5) * 0.11,
      phase: i * 0.73,
    });
  }

  // Rising chimney smoke / steam wisps
  const steamPuffs = [];
  const steamMat = new THREE.MeshBasicMaterial({
    map: fogTex,
    transparent: true,
    opacity: 0.44,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const steamGeo = new THREE.PlaneGeometry(0.62, 0.62);
  for (let i = 0; i < 8; i++) {
    const puff = new THREE.Mesh(steamGeo, steamMat);
    puff.position.set(0.46 - i * 0.14, 0.46 + i * 0.08, 0);
    group.add(puff);
    steamPuffs.push({ mesh: puff, phase: i * 0.68 });
  }

  // Misty ambient + cool twilight backlight for silhouette depth
  const ambientLight = new THREE.AmbientLight(0x94a3b8, 0.72);
  const backMistLight = new THREE.DirectionalLight(0xcbd5e1, 1.15);
  backMistLight.position.set(-1.5, 2.2, -2.5);
  group.add(ambientLight, backMistLight);

  return {
    group,
    description:
      'An uncanny tank-engine silhouette with stationary wheels aligned on parallel rails, a deadpan smokebox face, and dense 3D fog visible from the front, sides, and rear.',
    background: 'radial-gradient(circle at 50% 45%, #64748b 0%, #1e293b 58%, #090d16 100%)',
    update(t, bounce = 0, spring = 0) {
      // Subtle rail-joint bounce keeping stationary wheels seated on the rails
      engine.position.y = engineBaseY + Math.abs(Math.sin(t * 2.4)) * 0.015 + bounce * 0.03;

      // Uncanny subtle stare / micro-tilt on the smokebox face
      faceGroup.rotation.z = Math.sin(t * 0.7) * 0.04;
      pupilL.position.x = Math.sin(t * 0.9) * 0.006;
      pupilR.position.x = Math.sin(t * 0.9 + 0.25) * 0.006;

      // Dense drifting fog clusters visible from front (+X) and side angles
      fogClusters.forEach((f) => {
        f.mesh.position.x = f.baseX + Math.sin(t * f.speed + f.phase) * 0.34;
        f.mesh.position.y = f.baseY + Math.cos(t * 0.45 + f.phase) * 0.06;
        f.mat.opacity = Math.max(
          0.08,
          f.baseOpacity + Math.sin(t * 0.8 + f.phase) * 0.08 - bounce * 0.04
        );
      });

      // Funnel steam drifting back into the fog
      steamPuffs.forEach((s, idx) => {
        const cycle = (t * 0.45 + s.phase) % 1.0;
        s.mesh.position.x = 0.46 - cycle * 1.25;
        s.mesh.position.y = 0.44 + cycle * 0.45 + Math.sin(t * 1.5 + idx) * 0.03;
        s.mesh.scale.setScalar(0.6 + cycle * 1.15);
      });

      group.scale.setScalar(1 + spring * 0.18);
    },
  };
}