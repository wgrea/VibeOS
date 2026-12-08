import * as THREE from 'three';

function createVectorStripeTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  // Crisp mid-2000s Flash vector fill with subtle halftone/dot & stripe accents
  ctx.fillStyle = '#fb7185';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
  for (let y = 16; y < canvas.height; y += 32) {
    ctx.fillRect(0, y, canvas.width, 8);
  }

  ctx.fillStyle = 'rgba(254, 240, 138, 0.22)';
  for (let x = 24; x < canvas.width; x += 48) {
    for (let y = 24; y < canvas.height; y += 48) {
      ctx.beginPath();
      ctx.arc(x, y, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 4;
  return tex;
}

export function createWubbzyVector() {
  const group = new THREE.Group();
  const disposables = [];
  const track = (x) => (disposables.push(x), x);

  // Bright Saturday-morning vector lighting
  group.add(new THREE.AmbientLight(0xfffbeb, 0.95));
  group.add(new THREE.HemisphereLight(0xfef08a, 0x38bdf8, 0.72));

  const keyLight = new THREE.DirectionalLight(0xffffff, 1.35);
  keyLight.position.set(2.5, 4, 3);
  group.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.65);
  rimLight.position.set(-2.5, 1.5, -2);
  group.add(rimLight);

  // Shared Flash-inspired vector materials
  const bodyTex = track(createVectorStripeTexture());

  const bodyMat = track(
    new THREE.MeshPhysicalMaterial({
      map: bodyTex,
      color: 0xfb7185,
      emissive: 0xe11d48,
      emissiveIntensity: 0.22,
      roughness: 0.16,
      metalness: 0.02,
      clearcoat: 0.9,
      clearcoatRoughness: 0.08,
    })
  );

  const bellyMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xfde68a,
      roughness: 0.22,
      clearcoat: 0.75,
    })
  );

  const tailMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xfacc15,
      emissive: 0xeab308,
      emissiveIntensity: 0.34,
      roughness: 0.15,
      clearcoat: 0.92,
    })
  );

  const eyeWhiteMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: 0.12,
      clearcoat: 0.95,
    })
  );

  const pupilMat = track(
    new THREE.MeshBasicMaterial({ color: 0x18181b })
  );

  const orbitMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 0.25,
      roughness: 0.18,
      clearcoat: 0.85,
    })
  );

  // =========================================================================
  // 1. WUBBZY-INSPIRED VECTOR SILHOUETTE (TORSO, EARS, BIG EYES, FEET & TAIL)
  // =========================================================================
  const characterGroup = new THREE.Group();

  // Plump horizontal vector body + soft cream belly patch
  const body = new THREE.Mesh(track(new THREE.SphereGeometry(0.5, 32, 32)), bodyMat);
  body.scale.set(1.24, 0.92, 1.02);
  characterGroup.add(body);

  const belly = new THREE.Mesh(track(new THREE.SphereGeometry(0.32, 24, 24)), bellyMat);
  belly.scale.set(0.95, 0.78, 0.65);
  belly.position.set(-0.08, -0.1, 0.36);
  characterGroup.add(belly);

  // Expressive tall vector ears
  const earGeo = track(new THREE.CapsuleGeometry(0.085, 0.28, 8, 16));
  const earL = new THREE.Mesh(earGeo, bodyMat);
  earL.position.set(-0.22, 0.56, 0.12);
  earL.rotation.set(0.12, 0, 0.24);

  const earR = new THREE.Mesh(earGeo, bodyMat);
  earR.position.set(-0.02, 0.58, -0.1);
  earR.rotation.set(-0.1, 0, -0.12);

  characterGroup.add(earL, earR);

  // Big cartoon eyes facing toward front-left (-X / +Z)
  const eyeGroup = new THREE.Group();
  eyeGroup.position.set(-0.28, 0.14, 0.36);
  eyeGroup.rotation.y = -0.52;

  const eyeGeo = track(new THREE.SphereGeometry(0.115, 20, 20));
  eyeGeo.scale(0.95, 1.18, 0.65);

  const eyeL = new THREE.Mesh(eyeGeo, eyeWhiteMat);
  eyeL.position.set(-0.09, 0.02, 0.04);

  const eyeR = new THREE.Mesh(eyeGeo, eyeWhiteMat);
  eyeR.position.set(0.09, 0.02, 0.04);

  const pupilGeo = track(new THREE.SphereGeometry(0.052, 14, 14));
  const pupilL = new THREE.Mesh(pupilGeo, pupilMat);
  pupilL.position.set(0.01, -0.01, 0.062);
  eyeL.add(pupilL);

  const pupilR = new THREE.Mesh(pupilGeo, pupilMat);
  pupilR.position.set(-0.01, -0.01, 0.062);
  eyeR.add(pupilR);

  eyeGroup.add(eyeL, eyeR);
  characterGroup.add(eyeGroup);

  // Chunky vector feet
  const footGeo = track(new THREE.CapsuleGeometry(0.075, 0.14, 6, 12));
  footGeo.rotateX(Math.PI / 2);

  const footL = new THREE.Mesh(footGeo, bodyMat);
  footL.position.set(-0.18, -0.46, 0.22);
  footL.rotation.y = -0.3;

  const footR = new THREE.Mesh(footGeo, bodyMat);
  footR.position.set(0.12, -0.46, -0.2);
  footR.rotation.y = 0.25;

  characterGroup.add(footL, footR);

  // Long, springy yellow tail with a star/diamond tip
  const tailPivot = new THREE.Group();
  tailPivot.position.set(0.52, -0.02, 0);

  const tailStem = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.055, 0.085, 0.56, 14)),
    tailMat
  );
  tailStem.rotation.z = -1.05;
  tailStem.position.set(0.24, 0.14, 0);
  tailPivot.add(tailStem);

  const tailTip = new THREE.Mesh(track(new THREE.OctahedronGeometry(0.23, 0)), tailMat);
  tailTip.scale.set(1.15, 1.15, 0.65);
  tailTip.position.set(0.52, 0.28, 0);
  tailPivot.add(tailTip);

  characterGroup.add(tailPivot);
  group.add(characterGroup);

  // =========================================================================
  // 2. ORBITING VECTOR STARS
  // =========================================================================
  const stars = [];
  const starGeo = track(new THREE.OctahedronGeometry(0.085, 0));
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const star = new THREE.Mesh(starGeo, orbitMat);
    star.scale.set(1.1, 1.1, 0.65);
    star.position.set(Math.cos(a) * 1.28, 0, Math.sin(a) * 1.28);
    group.add(star);
    stars.push({ mesh: star, angle: a, phase: i * 0.65 });
  }

  return {
    group,
    description:
      'Crisp mid-2000s Flash-era vector curves, bouncy coral-and-yellow character proportions, big expressive eyes, a springy star-tipped tail, orbiting blue stars, and Saturday-morning cartoon energy.',
    background: 'radial-gradient(circle at 50% 30%, #fef08a 0%, #fb7185 50%, #38bdf8 100%)',
    update(t = 0, bounce = 0, spring = 0) {
      const hop = Math.abs(Math.sin(t * 2.6)) * 0.18 + bounce * 0.12;
      const squash = Math.sin(t * 5.2) * 0.05;

      characterGroup.position.y = hop;
      body.scale.set(1.24 + squash * 0.5, 0.92 - squash, 1.02 + squash * 0.5);

      earL.rotation.z = 0.24 + Math.sin(t * 3.2) * 0.08;
      earR.rotation.z = -0.12 - Math.sin(t * 3.2 + 0.4) * 0.08;

      tailPivot.rotation.z = Math.sin(t * 3.4) * 0.22;
      tailTip.rotation.z = t * 1.4;

      stars.forEach((st) => {
        const a = st.angle - t * 0.55;
        const r = 1.28 + bounce * 0.06;
        st.mesh.position.x = Math.cos(a) * r;
        st.mesh.position.z = Math.sin(a) * r;
        st.mesh.position.y = Math.sin(t * 2.2 + st.phase) * 0.14;
        st.mesh.rotation.y = t * 1.3 + st.phase;
      });

      group.scale.setScalar(1 + spring * 0.28);
    },
    dispose() {
      disposables.forEach((d) => d.dispose?.());
    },
  };
}