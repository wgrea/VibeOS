// js/aesthetics/dark/cornfield/environment.js
import * as THREE from 'three';

export function buildCornfieldEnvironment() {
  const envGroup = new THREE.Group();

  // 1. Eerie Cold Lighting
  const ambientLight = new THREE.AmbientLight(0x131c28, 0.95);
  envGroup.add(ambientLight);

  const moonLight = new THREE.DirectionalLight(0x7ca2c4, 1.15);
  moonLight.position.set(18, 35, -35);
  envGroup.add(moonLight);

  // Distant Pale Moon Disc
  const moonMesh = new THREE.Mesh(
    new THREE.CircleGeometry(3.2, 32),
    new THREE.MeshBasicMaterial({ color: 0xdbeafe, fog: false })
  );
  moonMesh.position.set(22, 28, -68);
  moonMesh.lookAt(0, 1.65, 12);
  envGroup.add(moonMesh);

  // 2. Dark Soil Ground + Subtle Dirt Path
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(160, 160),
    new THREE.MeshStandardMaterial({ color: 0x090b08, roughness: 0.98 })
  );
  ground.rotation.x = -Math.PI / 2;
  envGroup.add(ground);

  const path = new THREE.Mesh(
    new THREE.PlaneGeometry(2.4, 90),
    new THREE.MeshStandardMaterial({ color: 0x12100c, roughness: 1.0 })
  );
  path.rotation.x = -Math.PI / 2;
  path.position.y = 0.01;
  envGroup.add(path);

  // 3. Instanced Corn Stalks, Leaves, and Tassels
  const stalkCount = 1600;

  // Main Stalk
  const stalkGeo = new THREE.CylinderGeometry(0.022, 0.052, 3.1, 5);
  stalkGeo.translate(0, 1.55, 0);
  const stalkMat = new THREE.MeshStandardMaterial({
    color: 0x1a2614,
    roughness: 0.85,
  });

  // Arching Corn Leaves (2 per stalk via crossed curved planes)
  const leafGeo = new THREE.PlaneGeometry(0.95, 0.14, 4, 1);
  const leafPos = leafGeo.attributes.position;
  for (let i = 0; i < leafPos.count; i++) {
    const lx = leafPos.getX(i);
    // Droop downward toward tips
    leafPos.setY(i, leafPos.getY(i) - Math.pow(Math.abs(lx) * 1.4, 2) * 0.28);
  }
  leafGeo.computeVertexNormals();
  leafGeo.translate(0, 1.75, 0);

  const leafMat = new THREE.MeshStandardMaterial({
    color: 0x223318,
    roughness: 0.8,
    side: THREE.DoubleSide,
  });

  // Top Tassel
  const tasselGeo = new THREE.ConeGeometry(0.07, 0.38, 4);
  tasselGeo.translate(0, 3.22, 0);
  const tasselMat = new THREE.MeshStandardMaterial({
    color: 0x4a4228,
    roughness: 0.9,
  });

  const stalks = new THREE.InstancedMesh(stalkGeo, stalkMat, stalkCount);
  const leavesA = new THREE.InstancedMesh(leafGeo, leafMat, stalkCount);
  const leavesB = new THREE.InstancedMesh(leafGeo, leafMat, stalkCount);
  const tassels = new THREE.InstancedMesh(tasselGeo, tasselMat, stalkCount);

  const dummy = new THREE.Object3D();
  const stalkData = [];

  // Plant in realistic rows with organic jitter, leaving center path clear
  const rows = 40;
  const cols = 40;
  let idx = 0;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (idx >= stalkCount) break;

      let x = (r - rows / 2) * 1.65 + (Math.random() - 0.5) * 0.45;
      // Keep center dirt path clear
      if (Math.abs(x) < 1.35) {
        x += x < 0 ? -1.45 : 1.45;
      }
      const z = (c - cols / 2) * 1.65 + (Math.random() - 0.5) * 0.55;

      const scaleY = 0.82 + Math.random() * 0.48;
      const rotY = Math.random() * Math.PI * 2;
      const phase = Math.random() * Math.PI * 2;

      dummy.position.set(x, 0, z);
      dummy.rotation.set(0, rotY, 0);
      dummy.scale.set(1, scaleY, 1);
      dummy.updateMatrix();

      stalks.setMatrixAt(idx, dummy.matrix);
      leavesA.setMatrixAt(idx, dummy.matrix);
      tassels.setMatrixAt(idx, dummy.matrix);

      dummy.rotation.y = rotY + Math.PI / 2;
      dummy.updateMatrix();
      leavesB.setMatrixAt(idx, dummy.matrix);

      stalkData.push({ x, z, scaleY, rotY, phase });
      idx++;
    }
  }

  envGroup.add(stalks, leavesA, leavesB, tassels);

  // 4. Distant Eerie Scarecrow Landmark at End of Path
  const scarecrow = new THREE.Group();
  const woodMat = new THREE.MeshStandardMaterial({ color: 0x1c1611, roughness: 0.95 });
  const coatMat = new THREE.MeshStandardMaterial({ color: 0x111318, roughness: 0.9 });

  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 2.7, 6), woodMat);
  post.position.y = 1.35;
  const crossbar = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 1.7, 6), woodMat);
  crossbar.rotation.z = Math.PI / 2;
  crossbar.position.y = 2.05;
  const torso = new THREE.Mesh(new THREE.ConeGeometry(0.32, 1.15, 7), coatMat);
  torso.position.y = 1.65;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 10), woodMat);
  head.position.y = 2.38;

  scarecrow.add(post, crossbar, torso, head);
  scarecrow.position.set(0, 0, -25);
  envGroup.add(scarecrow);

  // 5. Drifting Night Spores / Dust Motes
  const moteCount = 140;
  const motePositions = new Float32Array(moteCount * 3);
  for (let i = 0; i < moteCount; i++) {
    motePositions[i * 3] = (Math.random() - 0.5) * 45;
    motePositions[i * 3 + 1] = 0.4 + Math.random() * 3.2;
    motePositions[i * 3 + 2] = (Math.random() - 0.5) * 45;
  }
  const moteGeo = new THREE.BufferGeometry();
  moteGeo.setAttribute('position', new THREE.BufferAttribute(motePositions, 3));
  const moteMat = new THREE.PointsMaterial({
    color: 0x93c5fd,
    size: 0.06,
    transparent: true,
    opacity: 0.45,
  });
  const motes = new THREE.Points(moteGeo, moteMat);
  envGroup.add(motes);

  return {
    group: envGroup,
    update(t) {
      // Wind wave rippling across corn stalks, leaves, and tassels
      for (let i = 0; i < stalkData.length; i++) {
        const d = stalkData[i];
        const gust = Math.sin(t * 0.6 + d.x * 0.08 + d.z * 0.05) * 0.5 + 0.5;
        const swayZ = Math.sin(t * 1.5 + d.phase + d.x * 0.2) * (0.025 + gust * 0.035);
        const swayX = Math.cos(t * 1.2 + d.phase + d.z * 0.2) * (0.02 + gust * 0.025);

        dummy.position.set(d.x, 0, d.z);
        dummy.rotation.set(swayX, d.rotY, swayZ);
        dummy.scale.set(1, d.scaleY, 1);
        dummy.updateMatrix();

        stalks.setMatrixAt(i, dummy.matrix);
        leavesA.setMatrixAt(i, dummy.matrix);
        tassels.setMatrixAt(i, dummy.matrix);

        dummy.rotation.y = d.rotY + Math.PI / 2;
        dummy.updateMatrix();
        leavesB.setMatrixAt(i, dummy.matrix);
      }

      stalks.instanceMatrix.needsUpdate = true;
      leavesA.instanceMatrix.needsUpdate = true;
      leavesB.instanceMatrix.needsUpdate = true;
      tassels.instanceMatrix.needsUpdate = true;

      // Subtle scarecrow creak in the wind
      scarecrow.rotation.z = Math.sin(t * 0.9) * 0.025;

      // Gentle spore drift
      motes.rotation.y = t * 0.02;
      motes.position.y = Math.sin(t * 0.7) * 0.08;
    },
  };
}
