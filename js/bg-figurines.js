// js/bg-figurines.js
import * as THREE from 'three';

const container = document.querySelector('.os-container');
const canvas = document.getElementById('bg-figurines-canvas');

if (container && canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  const scene = new THREE.Scene();

  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
  camera.position.z = 16;

  // Higher-contrast lighting so the purple figurines read clearly against the checkerboard
  const ambient = new THREE.AmbientLight(0x6c38b5, 1.8);
  const keyLight = new THREE.DirectionalLight(0xd8b4fe, 2.8);
  keyLight.position.set(5, 8, 12);
  const rimLight = new THREE.DirectionalLight(0x3b1570, 2.0);
  rimLight.position.set(-6, -5, -4);
  scene.add(ambient, keyLight, rimLight);

  // Tonal purple materials
  const figurineMat = new THREE.MeshStandardMaterial({
    color: 0x4e2585,
    roughness: 0.4,
    metalness: 0.18,
  });

  const detailMat = new THREE.MeshStandardMaterial({
    color: 0x6935ad,
    roughness: 0.35,
    metalness: 0.2,
  });

  // 1. Dolphin
  function createDolphin() {
    const group = new THREE.Group();
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.28, 0.95, 6, 12), figurineMat);
    body.rotation.z = Math.PI / 2.4;

    const snout = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.4, 10), detailMat);
    snout.position.set(0.66, 0.16, 0);
    snout.rotation.z = -Math.PI / 2.4;

    const fin = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.36, 4), detailMat);
    fin.position.set(-0.04, 0.34, 0);
    fin.rotation.z = 0.35;

    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.07, 0.48), detailMat);
    tail.position.set(-0.68, -0.2, 0);
    tail.rotation.z = -0.5;

    group.add(body, snout, fin, tail);
    return group;
  }

  // 2. Tank Engine with a Face
  function createFaceTrain() {
    const group = new THREE.Group();

    const boiler = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.72, 16), figurineMat);
    boiler.rotation.z = Math.PI / 2;
    boiler.position.set(0.08, 0.05, 0);

    const face = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.06, 16), detailMat);
    face.rotation.z = Math.PI / 2;
    face.position.set(0.45, 0.05, 0);

    const eyeGeo = new THREE.SphereGeometry(0.038, 8, 8);
    const leftEye = new THREE.Mesh(eyeGeo, figurineMat);
    leftEye.position.set(0.48, 0.12, 0.08);
    const rightEye = new THREE.Mesh(eyeGeo, figurineMat);
    rightEye.position.set(0.48, 0.12, -0.08);

    const nose = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 8), figurineMat);
    nose.position.set(0.49, 0.04, 0);

    const smile = new THREE.Mesh(
      new THREE.TorusGeometry(0.08, 0.016, 6, 12, Math.PI * 0.8),
      figurineMat
    );
    smile.rotation.y = Math.PI / 2;
    smile.rotation.z = Math.PI * 1.1;
    smile.position.set(0.48, 0.01, 0);

    const funnel = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.05, 0.24, 10), detailMat);
    funnel.position.set(0.3, 0.36, 0);

    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), detailMat);
    dome.position.set(0.04, 0.31, 0);

    const cab = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.56, 0.54), figurineMat);
    cab.position.set(-0.34, 0.12, 0);

    const roof = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.06, 0.6), detailMat);
    roof.position.set(-0.34, 0.42, 0);

    const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.12, 0.48), figurineMat);
    chassis.position.set(-0.04, -0.22, 0);

    const wheelGeo = new THREE.CylinderGeometry(0.13, 0.13, 0.06, 12);
    wheelGeo.rotateX(Math.PI / 2);
    [-0.36, 0.0, 0.32].forEach((wx) => {
      [-0.26, 0.26].forEach((wz) => {
        const wheel = new THREE.Mesh(wheelGeo, detailMat);
        wheel.position.set(wx, -0.32, wz);
        group.add(wheel);
      });
    });

    group.add(boiler, face, leftEye, rightEye, nose, smile, funnel, dome, cab, roof, chassis);
    return group;
  }

  // 3. Flamingo
  function createFlamingo() {
    const group = new THREE.Group();
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.05, 8), detailMat);
    leg.position.y = -0.48;

    const body = new THREE.Mesh(new THREE.SphereGeometry(0.34, 12, 10), figurineMat);
    body.scale.set(1.3, 0.85, 0.85);

    const neck = new THREE.Mesh(
      new THREE.TorusGeometry(0.25, 0.05, 8, 16, Math.PI * 1.15),
      figurineMat
    );
    neck.position.set(0.34, 0.32, 0);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), figurineMat);
    head.position.set(0.55, 0.5, 0);

    const beak = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.22, 8), detailMat);
    beak.position.set(0.66, 0.41, 0);
    beak.rotation.z = -Math.PI * 0.75;

    group.add(leg, body, neck, head, beak);
    return group;
  }

  // 4. Classical Bust / Statue
  function createStatueBust() {
    const group = new THREE.Group();
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.4, 0.22, 14), detailMat);
    base.position.y = -0.58;

    const shoulders = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.4, 0.45, 12), figurineMat);
    shoulders.scale.set(1.2, 1, 0.7);
    shoulders.position.y = -0.22;

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.25, 14, 12), figurineMat);
    head.scale.set(0.88, 1.15, 0.95);
    head.position.y = 0.25;

    group.add(base, shoulders, head);
    return group;
  }

  // 5. Palm Tree
  function createPalmTree() {
    const group = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.13, 1.1, 10), figurineMat);
    trunk.rotation.z = -0.15;

    for (let i = 0; i < 5; i++) {
      const frond = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.65, 5), detailMat);
      const angle = (i / 5) * Math.PI * 2;
      frond.position.set(
        0.08 + Math.cos(angle) * 0.26,
        0.48,
        Math.sin(angle) * 0.26
      );
      frond.rotation.z = -Math.cos(angle) * 1.15;
      frond.rotation.x = Math.sin(angle) * 1.15;
      group.add(frond);
    }

    group.add(trunk);
    return group;
  }

  // 6. Ringed Planet
  function createPlanet() {
    const group = new THREE.Group();
    const sphere = new THREE.Mesh(new THREE.SphereGeometry(0.36, 16, 14), figurineMat);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.055, 8, 24), detailMat);
    ring.rotation.x = Math.PI / 2.6;
    ring.rotation.y = 0.35;
    group.add(sphere, ring);
    return group;
  }

  // 7. Retro CRT Monitor
  function createCRT() {
    const group = new THREE.Group();
    const shell = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.56, 0.52), figurineMat);
    const screen = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.42, 0.05), detailMat);
    screen.position.z = 0.25;
    const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, 0.14, 12), detailMat);
    stand.position.y = -0.35;
    group.add(shell, screen, stand);
    return group;
  }

  // 8. Crystal Gem
  function createCrystal() {
    const group = new THREE.Group();
    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.44, 0), detailMat);
    gem.scale.set(0.85, 1.35, 0.85);
    group.add(gem);
    return group;
  }

  // Train and Flamingo swapped; mobileAnchor stacks left/right pairs vertically in a zigzag
  const figurines = [
    { mesh: createDolphin(),    anchor: [-0.70,  0.76], mobileAnchor: [-0.55,  0.86], baseRotY:  0.25, speed: 0.50, offset: 0.0 },
    { mesh: createStatueBust(), anchor: [ 0.70,  0.72], mobileAnchor: [ 0.55,  0.62], baseRotY: -0.25, speed: 0.45, offset: 1.0 },
    { mesh: createFlamingo(),   anchor: [-0.72,  0.30], mobileAnchor: [-0.55,  0.38], baseRotY:  0.25, speed: 0.48, offset: 2.0 },
    { mesh: createPlanet(),     anchor: [ 0.73,  0.22], mobileAnchor: [ 0.55,  0.14], baseRotY:  0.00, speed: 0.55, offset: 3.0 },
    { mesh: createFaceTrain(),  anchor: [-0.73, -0.22], mobileAnchor: [-0.55, -0.14], baseRotY: -0.45, speed: 0.40, offset: 4.0 },
    { mesh: createPalmTree(),   anchor: [ 0.72, -0.30], mobileAnchor: [ 0.55, -0.38], baseRotY:  0.00, speed: 0.42, offset: 5.0 },
    { mesh: createCRT(),        anchor: [-0.68, -0.74], mobileAnchor: [-0.55, -0.62], baseRotY:  0.30, speed: 0.46, offset: 6.0 },
    { mesh: createCrystal(),    anchor: [ 0.68, -0.76], mobileAnchor: [ 0.55, -0.86], baseRotY:  0.00, speed: 0.60, offset: 7.0 },
  ];

  figurines.forEach((f) => scene.add(f.mesh));

  function positionFigurines() {
    const { width } = container.getBoundingClientRect();
    const isMobile = width <= 640;

    const vFov = THREE.MathUtils.degToRad(camera.fov);
    const halfH = Math.tan(vFov / 2) * camera.position.z;
    const halfW = halfH * camera.aspect;

    // Keep padding from every edge so full meshes stay visible
    const padX = isMobile ? 0.85 : 1.15;
    const padY = isMobile ? 0.95 : 1.15;
    const safeHalfW = Math.max(halfW - padX, halfW * 0.55);
    const safeHalfH = Math.max(halfH - padY, halfH * 0.65);

    const scale = isMobile ? 0.82 : 1.0;

    figurines.forEach((f) => {
      const [ax, ay] = isMobile ? f.mobileAnchor : f.anchor;
      f.baseX = ax * safeHalfW;
      f.baseY = ay * safeHalfH;
      f.mesh.scale.setScalar(scale);
      f.mesh.position.set(f.baseX, f.baseY, 0);
    });
  }

  function syncSize() {
    const { width, height } = container.getBoundingClientRect();
    if (width === 0 || height === 0) return;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
    positionFigurines();
  }

  syncSize();
  let resizeTimer = null;
  new ResizeObserver(() => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(syncSize, 120);
  }).observe(container);

  function isDrawerOpen() {
    return Array.from(document.querySelectorAll('.family-drawer')).some(
      (d) => d.innerHTML.trim() !== ''
    );
  }

  const clock = new THREE.Clock();
  let animId = null;

  let drawerOpen = false;
  function updateDrawerState() {
    drawerOpen = Array.from(document.querySelectorAll('.family-drawer')).some(
      (d) => d.innerHTML.trim() !== ''
    );
    if (!drawerOpen && !animId && !document.hidden) {
      clock.getDelta();
      animate();
    }
  }

  function animate() {
    if (document.hidden || drawerOpen) {
      animId = null;
      return;
    }

    animId = requestAnimationFrame(animate);
    const t = clock.getElapsedTime();

    figurines.forEach((f) => {
      f.mesh.rotation.y = f.baseRotY + Math.sin(t * f.speed + f.offset) * 0.45;
      f.mesh.position.y = f.baseY + Math.sin(t * 1.3 + f.offset) * 0.12;
    });
    renderer.render(scene, camera);
  }

  document.addEventListener('click', () => requestAnimationFrame(updateDrawerState));
  document.addEventListener('htmx:afterSettle', () => requestAnimationFrame(updateDrawerState));
  document.addEventListener('visibilitychange', updateDrawerState);


  function resumeBackground() {
    if (!animId && !document.hidden && !isDrawerOpen()) {
      clock.getDelta(); // prevent time jump on resume
      animate();
    }
  }

  // Resume automatically when drawers close or tab becomes visible again
  document.addEventListener('click', () => requestAnimationFrame(resumeBackground));
  document.addEventListener('htmx:afterSettle', () => requestAnimationFrame(resumeBackground));
  document.addEventListener('visibilitychange', resumeBackground);

  animate();
}
