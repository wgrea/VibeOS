// js/aesthetics/kidcore/kid-candy.js
import * as THREE from 'three';

export function createKidCandy(options = {}) {
  const group = new THREE.Group();

  // Matte / satin molded toy plastic materials (replacing glossy clearcoat)
  const colors = [0xef4444, 0xfacc15, 0x3b82f6, 0x22c55e, 0xec4899, 0xa855f7];
  const plasticMaterials = colors.map(
    (hex) =>
      new THREE.MeshStandardMaterial({
        color: hex,
        roughness: 0.62,
        metalness: 0.04,
      })
  );

  // Painted beechwood material for the bead maze base & beads
  const woodBaseMat = new THREE.MeshStandardMaterial({
    color: 0xfde68a,
    roughness: 0.78,
    metalness: 0.0,
  });

  const wireMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.35,
    metalness: 0.75,
  });

  // 1. Central Multi-Color Toy Block with Raised Building-Block Studs
  const toyBlock = new THREE.Group();
  toyBlock.position.set(-0.62, 0.05, -0.15);

  const cube = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.76, 0.76), plasticMaterials);
  toyBlock.add(cube);

  const studGeo = new THREE.CylinderGeometry(0.09, 0.09, 0.07, 16);
  const studOffsets = [
    [-0.18, 0.41, -0.18, 1],
    [0.18, 0.41, -0.18, 2],
    [-0.18, 0.41, 0.18, 3],
    [0.18, 0.41, 0.18, 4],
  ];
  studOffsets.forEach(([x, y, z, matIdx]) => {
    const stud = new THREE.Mesh(studGeo, plasticMaterials[matIdx]);
    stud.position.set(x, y, z);
    toyBlock.add(stud);
  });

  group.add(toyBlock);

  // 2. Orbiting Rainbow Candy-Bracelet Beads
  const orbitRing = new THREE.Group();
  orbitRing.position.copy(toyBlock.position);
  const sphereGeo = new THREE.SphereGeometry(0.15, 20, 20);

  colors.forEach((hex, i) => {
    const angle = (i / colors.length) * Math.PI * 2;
    const bead = new THREE.Mesh(sphereGeo, plasticMaterials[i]);
    bead.position.set(Math.cos(angle) * 0.95, Math.sin(angle) * 0.95, 0);
    orbitRing.add(bead);
  });

  orbitRing.rotation.x = 0.52;
  group.add(orbitRing);

  // 3. Secondary Counter-Orbiting Star Candies
  const starRing = new THREE.Group();
  starRing.position.copy(toyBlock.position);
  const starGeo = new THREE.OctahedronGeometry(0.1, 0);
  colors.forEach((hex, i) => {
    const angle = ((i + 0.5) / colors.length) * Math.PI * 2;
    const star = new THREE.Mesh(starGeo, plasticMaterials[(i + 2) % colors.length]);
    star.position.set(Math.cos(angle) * 1.1, Math.sin(angle) * 1.1, 0);
    starRing.add(star);
  });
  starRing.rotation.x = -0.45;
  group.add(starRing);

  // 4. Interactive Wooden Bead Maze (Rollercoaster Wire Toy)
  const beadMaze = new THREE.Group();
  beadMaze.position.set(0.65, -0.85, 0.25);
  beadMaze.rotation.y = -0.35;

  // Wooden Base
  const mazeBase = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.62, 0.12, 24), woodBaseMat);
  mazeBase.position.y = 0.06;
  beadMaze.add(mazeBase);

  // Three Curved Wires + Clickable Shapes (Square, Circle, Triangle)
  const wireConfigs = [
    {
      name: 'square',
      points: [
        new THREE.Vector3(-0.36, 0.1, -0.18),
        new THREE.Vector3(-0.32, 0.72, -0.22),
        new THREE.Vector3(0.0, 0.95, 0.0),
        new THREE.Vector3(0.32, 0.68, 0.22),
        new THREE.Vector3(0.36, 0.1, 0.18),
      ],
      geometry: new THREE.BoxGeometry(0.18, 0.18, 0.18),
      material: plasticMaterials[0], // Red Square
      initialT: 0.22,
    },
    {
      name: 'circle',
      points: [
        new THREE.Vector3(-0.34, 0.1, 0.22),
        new THREE.Vector3(-0.18, 0.85, 0.3),
        new THREE.Vector3(0.18, 0.52, -0.28),
        new THREE.Vector3(0.34, 0.1, -0.15),
      ],
      geometry: new THREE.SphereGeometry(0.11, 20, 20),
      material: plasticMaterials[2], // Blue Circle
      initialT: 0.75,
    },
    {
      name: 'triangle',
      points: [
        new THREE.Vector3(0.0, 0.1, -0.36),
        new THREE.Vector3(-0.28, 0.58, 0.0),
        new THREE.Vector3(0.0, 1.15, 0.12),
        new THREE.Vector3(0.28, 0.62, 0.0),
        new THREE.Vector3(0.0, 0.1, 0.36),
      ],
      geometry: new THREE.ConeGeometry(0.13, 0.22, 3), // 3-sided pyramid/triangle block
      material: plasticMaterials[1], // Yellow Triangle
      initialT: 0.45,
    },
  ];

  const beadTrackers = [];
  const clickableBeads = [];

  wireConfigs.forEach((cfg) => {
    const curve = new THREE.CatmullRomCurve3(cfg.points);
    const tubeGeo = new THREE.TubeGeometry(curve, 44, 0.016, 8, false);
    const wireMesh = new THREE.Mesh(tubeGeo, wireMat);
    beadMaze.add(wireMesh);

    const beadMesh = new THREE.Mesh(cfg.geometry, cfg.material);
    // Invisible larger hit-box so shapes are easy to click/tap
    const hitBox = new THREE.Mesh(
      new THREE.SphereGeometry(0.18, 8, 8),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    beadMesh.add(hitBox);

    const startPos = curve.getPointAt(cfg.initialT);
    beadMesh.position.copy(startPos);
    beadMaze.add(beadMesh);

    const tracker = {
      curve,
      mesh: beadMesh,
      currentT: cfg.initialT,
      targetT: cfg.initialT,
      atStart: cfg.initialT < 0.5,
    };

    hitBox.userData.tracker = tracker;
    clickableBeads.push(hitBox);
    beadTrackers.push(tracker);
  });

  group.add(beadMaze);

  // 5. 90s Primary-Color Foam Play-Mat Floor
  const floorGroup = new THREE.Group();
  floorGroup.position.y = -0.95;

  const tileColors = [0xef4444, 0xfacc15, 0x3b82f6, 0x22c55e];
  const tileGeo = new THREE.BoxGeometry(0.75, 0.06, 0.75);

  for (let row = -1; row <= 1; row++) {
    for (let col = -1; col <= 1; col++) {
      const colorIdx = Math.abs(row * 3 + col) % tileColors.length;
      const tileMat = new THREE.MeshStandardMaterial({
        color: tileColors[colorIdx],
        roughness: 0.88,
      });
      const tile = new THREE.Mesh(tileGeo, tileMat);
      tile.position.set(col * 0.78, 0, row * 0.78);
      floorGroup.add(tile);
    }
  }
  group.add(floorGroup);

  // Click / Tap Raycaster for the Wire Shapes
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();

  function onPointerDown(event) {
    const domElement = options.domElement || window;
    const rect =
      event.target && event.target.getBoundingClientRect
        ? event.target.getBoundingClientRect()
        : { left: 0, top: 0, width: window.innerWidth, height: window.innerHeight };

    pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

    // Locate active camera from parent scene or options
    let camera = options.camera;
    if (!camera && group.parent) {
      group.parent.traverse((obj) => {
        if (obj.isCamera) camera = obj;
      });
    }
    if (!camera) return;

    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObjects(clickableBeads, false);

    if (hits.length > 0) {
      const tracker = hits[0].object.userData.tracker;
      tracker.atStart = !tracker.atStart;
      tracker.targetT = tracker.atStart ? 0.14 : 0.86;
    }
  }

  const targetEl = options.domElement || window;
  targetEl.addEventListener('pointerdown', onPointerDown);

  return {
    group,
    description:
      'Step into pure 90s toy-box energy and tactile playroom nostalgia—tap the square, circle, or triangle on the wooden bead maze to slide each shape along its wire alongside matte plastic building blocks and foam floor tiles.',
    background: 'radial-gradient(circle at 50% 30%, #fef08a 0%, #f472b6 50%, #3b82f6 100%)',
    dispose() {
      targetEl.removeEventListener('pointerdown', onPointerDown);
    },
    update(t, bounce, spring) {
      toyBlock.rotation.y = t * 0.55;
      toyBlock.rotation.x = Math.sin(t * 0.9) * 0.28;
      toyBlock.position.y = 0.05 + Math.sin(t * 2.4) * 0.06;

      orbitRing.rotation.z = -t * 0.8;
      starRing.rotation.z = t * 0.65;

      // Smoothly glide clicked shapes along their 3D wire paths
      beadTrackers.forEach((tracker) => {
        tracker.currentT += (tracker.targetT - tracker.currentT) * 0.08;
        const pos = tracker.curve.getPointAt(tracker.currentT);
        const tangent = tracker.curve.getTangentAt(tracker.currentT);

        tracker.mesh.position.copy(pos);
        tracker.mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), tangent);
      });

      group.scale.setScalar(1 + spring * 0.28);
    },
  };
}
