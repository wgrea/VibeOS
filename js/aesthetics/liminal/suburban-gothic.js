import * as THREE from 'three';

export function createSuburbanGothic({ camera, domElement, box } = {}) {
  const group = new THREE.Group();
  const disposables = [];
  const track = (x) => (disposables.push(x), x);

  // Procedural Canvas Textures for realistic brick & concrete light response
  const createBrickTexture = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#3d3630'; // Mortar
    ctx.fillRect(0, 0, 256, 256);

    const tones = ['#6e5c4f', '#5c4c40', '#7a6859', '#4f4238', '#857363'];
    const rows = 16;
    const cols = 6;
    const rowH = 256 / rows;
    const colW = 256 / cols;

    for (let r = 0; r < rows; r++) {
      const offset = (r % 2) * (colW * 0.5);
      for (let c = -1; c <= cols; c++) {
        ctx.fillStyle = tones[(r * 7 + c * 3 + 12) % tones.length];
        ctx.fillRect(c * colW + offset + 1.5, r * rowH + 1.5, colW - 3, rowH - 3);
      }
    }
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 2);
    return track(tex);
  };

  const createConcreteTexture = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#73706a';
    ctx.fillRect(0, 0, 256, 256);

    // Subtle concrete grain & expansion joints
    ctx.strokeStyle = '#4a4844';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(128, 0);
    ctx.lineTo(128, 256);
    ctx.moveTo(0, 128);
    ctx.lineTo(256, 128);
    ctx.stroke();

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(2, 2);
    return track(tex);
  };

  // 1. Nocturnal Suburban Gothic Lighting
  // Deep indigo twilight ambient + faint sodium-vapor street edge + warm coach sconces
  group.add(new THREE.AmbientLight(0x181e30, 0.72));
  group.add(new THREE.HemisphereLight(0x46587a, 0x0d1712, 0.55));

  // Distant off-frame sodium-vapor streetlight casting an eerie edge rim
  const distantStreetlight = new THREE.DirectionalLight(0xffb347, 0.32);
  distantStreetlight.position.set(-4.5, 4.2, 3.5);
  group.add(distantStreetlight);

  const sconceLights = [];
  const addSconceLight = (x, y, z, intensity = 2.5, distance = 4.2) => {
    const light = new THREE.PointLight(0xffb554, intensity, distance, 1.55);
    light.position.set(x, y, z);
    group.add(light);
    sconceLights.push({ light, base: intensity });
    return light;
  };

  // Four warm wall sconces flanking the garages and lighting the recessed porch
  addSconceLight(-1.84, 0.94, 0.72, 2.0, 3.5);
  addSconceLight(-1.28, 0.94, 0.88, 2.3, 3.8);
  addSconceLight(-0.16, 0.94, 0.88, 2.4, 3.8);
  addSconceLight(0.32, 0.96, 0.16, 3.1, 4.2);

  // Materials
  const lawnMat = track(new THREE.MeshStandardMaterial({ color: 0x1a3821, roughness: 0.92 }));
  const concreteMat = track(
    new THREE.MeshStandardMaterial({ map: createConcreteTexture(), color: 0x8a867e, roughness: 0.84 })
  );
  const brickMat = track(
    new THREE.MeshStandardMaterial({ map: createBrickTexture(), color: 0x9c8b7b, roughness: 0.88 })
  );
  const sidingMat = track(new THREE.MeshStandardMaterial({ color: 0x5c5349, roughness: 0.8 }));
  const garageDoorMat = track(new THREE.MeshStandardMaterial({ color: 0x362e29, roughness: 0.72 }));
  const roofMat = track(new THREE.MeshStandardMaterial({ color: 0x15171c, roughness: 0.9 }));
  const shutterMat = track(new THREE.MeshStandardMaterial({ color: 0x36221b, roughness: 0.75 }));
  const trimMat = track(new THREE.MeshStandardMaterial({ color: 0x918678, roughness: 0.7 }));
  const patioFurnMat = track(new THREE.MeshStandardMaterial({ color: 0x26211e, roughness: 0.75 }));
  const foliageMat = track(new THREE.MeshStandardMaterial({ color: 0x15291a, roughness: 0.9 }));
  const barkMat = track(new THREE.MeshStandardMaterial({ color: 0x241f1b, roughness: 0.95 }));
  const fixtureMat = track(
    new THREE.MeshStandardMaterial({ color: 0xffe6a8, emissive: 0xffa73b, emissiveIntensity: 2.8 })
  );

  // Helper: Extruded Triangular Gable
  const createGable = (width, height, depth, material) => {
    const shape = new THREE.Shape();
    shape.moveTo(-width / 2, 0);
    shape.lineTo(width / 2, 0);
    shape.lineTo(0, height);
    shape.closePath();
    const geom = track(new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false }));
    geom.translate(0, 0, -depth / 2);
    return new THREE.Mesh(geom, material);
  };

  // Helper: Recessed Garage Door with Carriage Panels
  const createGarageDoor = (w, h, cols) => {
    const doorGroup = new THREE.Group();
    const base = new THREE.Mesh(track(new THREE.BoxGeometry(w, h, 0.04)), garageDoorMat);
    doorGroup.add(base);

    const panelW = (w - 0.14) / cols;
    const panelH = (h - 0.16) / 4;
    const panelGeom = track(new THREE.BoxGeometry(panelW * 0.82, panelH * 0.76, 0.016));

    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < cols; c++) {
        const panel = new THREE.Mesh(panelGeom, garageDoorMat);
        panel.position.set(
          -w / 2 + 0.07 + panelW * (c + 0.5),
          -h / 2 + 0.08 + panelH * (r + 0.5),
          0.022
        );
        doorGroup.add(panel);
      }
    }
    return doorGroup;
  };

  // Helper: Window with Both Brown Shutters Clearly Visible & Mullion Grid
  const createShutteredWindow = (w, h, lit = false) => {
    const winGroup = new THREE.Group();
    const frame = new THREE.Mesh(track(new THREE.BoxGeometry(w + 0.05, h + 0.05, 0.035)), trimMat);
    const glassMat = lit
      ? track(new THREE.MeshStandardMaterial({ color: 0xffd98e, emissive: 0xe88e2c, emissiveIntensity: 1.05 }))
      : track(new THREE.MeshStandardMaterial({ color: 0x191d24, roughness: 0.25 }));
    const glass = new THREE.Mesh(track(new THREE.PlaneGeometry(w, h)), glassMat);
    glass.position.z = 0.022;

    // Window vertical center mullion
    const vBar = new THREE.Mesh(track(new THREE.BoxGeometry(0.018, h, 0.01)), trimMat);
    vBar.position.z = 0.025;

    // Left & Right Brown Shutters positioned flush outside the frame
    const shutterW = 0.11;
    const shutterGeom = track(new THREE.BoxGeometry(shutterW, h + 0.04, 0.028));
    const leftShutter = new THREE.Mesh(shutterGeom, shutterMat);
    leftShutter.position.set(-(w / 2 + shutterW / 2 + 0.025), 0, 0.022);

    const rightShutter = new THREE.Mesh(shutterGeom, shutterMat);
    rightShutter.position.set(w / 2 + shutterW / 2 + 0.025, 0, 0.022);

    winGroup.add(frame, glass, vBar, leftShutter, rightShutter);
    return winGroup;
  };

  // 2. Ground Base: Manicured Lawn, Clean Concrete Driveway & Front Walkway
  const baseSlab = new THREE.Mesh(track(new THREE.BoxGeometry(5.2, 0.16, 3.8)), lawnMat);
  baseSlab.position.y = 0.08;
  group.add(baseSlab);
  const groundY = 0.16;

  // Clean concrete driveway (left) & front walkway leading to patio
  const driveway = new THREE.Mesh(track(new THREE.BoxGeometry(2.18, 0.02, 2.15)), concreteMat);
  driveway.position.set(-1.14, groundY + 0.01, 0.78);

  const walkway = new THREE.Mesh(track(new THREE.BoxGeometry(0.32, 0.02, 1.38)), concreteMat);
  walkway.position.set(0.08, groundY + 0.01, 0.68);
  group.add(driveway, walkway);

  // 3. House Architecture
  const house = new THREE.Group();
  house.position.set(0, groundY, -0.35);

  // Main Center Hip-Roof Core
  const mainBody = new THREE.Mesh(track(new THREE.BoxGeometry(2.65, 1.15, 1.65)), brickMat);
  mainBody.position.set(0.38, 0.575, -0.35);

  const mainHipRoof = new THREE.Mesh(track(new THREE.ConeGeometry(1.98, 0.85, 4)), roofMat);
  mainHipRoof.position.set(0.38, 1.56, -0.35);
  mainHipRoof.rotation.y = Math.PI / 4;

  // Recessed Front Porch Patio Slab, Ceiling & Patio Furniture
  const patioSlab = new THREE.Mesh(track(new THREE.BoxGeometry(1.32, 0.05, 0.58)), concreteMat);
  patioSlab.position.set(0.42, 0.025, 0.62);

  const porchCeiling = new THREE.Mesh(track(new THREE.BoxGeometry(1.34, 0.07, 0.56)), trimMat);
  porchCeiling.position.set(0.42, 1.06, 0.58);

  // Front Entry Door (dark charcoal with narrow sidelight)
  const doorTrim = new THREE.Mesh(track(new THREE.BoxGeometry(0.38, 0.8, 0.02)), trimMat);
  doorTrim.position.set(0.11, 0.44, 0.475);

  const frontDoor = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.26, 0.76, 0.035)),
    track(new THREE.MeshStandardMaterial({ color: 0x1b2024, roughness: 0.6 }))
  );
  frontDoor.position.set(0.15, 0.44, 0.485);

  const sidelight = new THREE.Mesh(
    track(new THREE.PlaneGeometry(0.06, 0.68)),
    track(new THREE.MeshStandardMaterial({ color: 0xffd98e, emissive: 0xe88e2c, emissiveIntensity: 0.8 }))
  );
  sidelight.position.set(-0.02, 0.44, 0.49);

  // Warm Glowing Porch Window with BOTH Brown Shutters Clearly Visible
  const porchWindow = createShutteredWindow(0.4, 0.48, true);
  porchWindow.position.set(0.62, 0.58, 0.49);

  // Subtle Patio Chairs & Small Table on the Front Porch
  const buildPatioChair = (x, z, rotY) => {
    const chair = new THREE.Group();
    const seat = new THREE.Mesh(track(new THREE.BoxGeometry(0.14, 0.03, 0.14)), patioFurnMat);
    seat.position.y = 0.12;
    const back = new THREE.Mesh(track(new THREE.BoxGeometry(0.14, 0.18, 0.025)), patioFurnMat);
    back.position.set(0, 0.21, -0.06);
    chair.add(seat, back);
    chair.position.set(x, 0.05, z);
    chair.rotation.y = rotY;
    return chair;
  };
  const leftChair = buildPatioChair(0.48, 0.68, 0.35);
  const rightChair = buildPatioChair(0.84, 0.68, -0.4);
  const patioTable = new THREE.Mesh(track(new THREE.BoxGeometry(0.1, 0.12, 0.1)), patioFurnMat);
  patioTable.position.set(0.66, 0.11, 0.66);

  // Left Wing: Single-Bay Garage
  const leftGarageBody = new THREE.Mesh(track(new THREE.BoxGeometry(0.88, 1.1, 1.45)), brickMat);
  leftGarageBody.position.set(-1.6, 0.55, 0.25);

  const leftGarageRoof = new THREE.Mesh(track(new THREE.BoxGeometry(0.96, 0.52, 1.55)), roofMat);
  leftGarageRoof.position.set(-1.6, 1.32, 0.22);

  const singleDoor = createGarageDoor(0.56, 0.78, 3);
  singleDoor.position.set(-1.54, 0.4, 0.98);

  // Center-Left Prominent Gable Wing: Double-Bay Dark Garage
  const mainGarageBody = new THREE.Mesh(track(new THREE.BoxGeometry(1.36, 1.12, 1.65)), brickMat);
  mainGarageBody.position.set(-0.74, 0.56, 0.35);

  const mainGarageGable = createGable(1.42, 0.76, 1.68, sidingMat);
  mainGarageGable.position.set(-0.74, 1.12, 0.35);

  // Vertical board-and-batten ribs on main gable
  const battenGeom = track(new THREE.BoxGeometry(0.015, 0.52, 0.02));
  for (let i = -4; i <= 4; i++) {
    const hScale = 1 - Math.abs(i) * 0.17;
    const batten = new THREE.Mesh(battenGeom, trimMat);
    batten.scale.y = Math.max(0.15, hScale);
    batten.position.set(-0.74 + i * 0.13, 1.12 + (0.52 * batten.scale.y) / 2, 1.195);
    house.add(batten);
  }

  const leftSlope = new THREE.Mesh(track(new THREE.BoxGeometry(1.06, 0.06, 1.74)), roofMat);
  leftSlope.position.set(-1.1, 1.5, 0.35);
  leftSlope.rotation.z = 0.82;

  const rightSlope = new THREE.Mesh(track(new THREE.BoxGeometry(1.06, 0.06, 1.74)), roofMat);
  rightSlope.position.set(-0.38, 1.5, 0.35);
  rightSlope.rotation.z = -0.82;

  const doubleDoor = createGarageDoor(1.06, 0.78, 5);
  doubleDoor.position.set(-0.74, 0.4, 1.18);

  // Right Brick Gable Wing with Triple Shuttered Window (positioned cleanly to avoid overlap)
  const rightWingBody = new THREE.Mesh(track(new THREE.BoxGeometry(1.1, 1.08, 1.35)), brickMat);
  rightWingBody.position.set(1.52, 0.54, 0.28);

  const rightGable = createGable(1.14, 0.54, 1.38, brickMat);
  rightGable.position.set(1.52, 1.08, 0.28);

  const rightSlopeL = new THREE.Mesh(track(new THREE.BoxGeometry(0.82, 0.05, 1.44)), roofMat);
  rightSlopeL.position.set(1.23, 1.35, 0.28);
  rightSlopeL.rotation.z = 0.75;

  const rightSlopeR = new THREE.Mesh(track(new THREE.BoxGeometry(0.82, 0.05, 1.44)), roofMat);
  rightSlopeR.position.set(1.81, 1.35, 0.28);
  rightSlopeR.rotation.z = -0.75;

  const rightWindow = createShutteredWindow(0.56, 0.44, false);
  rightWindow.position.set(1.52, 0.58, 0.96);

  // Glowing Sconce Fixtures
  const sconceGeom = track(new THREE.BoxGeometry(0.07, 0.13, 0.06));
  [
    [-1.9, 0.72, 0.99],
    [-1.33, 0.72, 1.19],
    [-0.15, 0.72, 1.19],
    [0.32, 0.76, 0.49],
  ].forEach(([x, y, z]) => {
    const sconce = new THREE.Mesh(sconceGeom, fixtureMat);
    sconce.position.set(x, y, z);
    house.add(sconce);
  });

  house.add(
    mainBody,
    mainHipRoof,
    patioSlab,
    porchCeiling,
    doorTrim,
    frontDoor,
    sidelight,
    porchWindow,
    leftChair,
    rightChair,
    patioTable,
    leftGarageBody,
    leftGarageRoof,
    singleDoor,
    mainGarageBody,
    mainGarageGable,
    leftSlope,
    rightSlope,
    doubleDoor,
    rightWingBody,
    rightGable,
    rightSlopeL,
    rightSlopeR,
    rightWindow
  );
  group.add(house);

  // 4. Landscaping: Rounded Porch Boxwoods, Right Window Hedge, Left Conifer & Bare Tree
  const roundBushPositions = [
    [0.42, 0.11, 0.56, 0.11],
    [0.57, 0.11, 0.55, 0.11],
    [0.72, 0.1, 0.56, 0.1],
    [0.86, 0.1, 0.57, 0.1],
  ];
  roundBushPositions.forEach(([x, y, z, r]) => {
    const bush = new THREE.Mesh(track(new THREE.SphereGeometry(r, 12, 10)), foliageMat);
    bush.scale.set(1.05, 0.95, 1.0);
    bush.position.set(x, groundY + y, z);
    group.add(bush);
  });

  // Trimmed rectangular hedge beneath the right gable window
  const rightHedge = new THREE.Mesh(track(new THREE.BoxGeometry(0.56, 0.22, 0.2)), foliageMat);
  rightHedge.position.set(1.52, groundY + 0.11, 0.76);
  group.add(rightHedge);

  // Far-left evergreen conifer
  const leftConifer = new THREE.Mesh(track(new THREE.ConeGeometry(0.32, 1.15, 8)), foliageMat);
  leftConifer.position.set(-2.22, groundY + 0.55, 0.45);
  group.add(leftConifer);

  // Right-side multi-stem bare winter ornamental tree
  const treeGroup = new THREE.Group();
  treeGroup.position.set(2.2, groundY, 0.58);

  const trunk = new THREE.Mesh(track(new THREE.CylinderGeometry(0.04, 0.07, 0.55, 8)), barkMat);
  trunk.position.y = 0.27;
  treeGroup.add(trunk);

  const branchConfigs = [
    [-0.14, 0.68, 0.04, 0.45, 0.55, 0.1],
    [0.14, 0.68, -0.04, -0.55, 0.55, -0.1],
    [0.02, 0.75, 0.1, 0.1, 0.6, 0.45],
    [-0.24, 0.96, 0.06, 0.85, 0.42, 0.15],
    [0.24, 0.96, -0.05, -0.85, 0.42, -0.15],
    [0.0, 1.02, -0.08, -0.15, 0.45, -0.45],
  ];
  branchConfigs.forEach(([x, y, z, rz, len, rx]) => {
    const branch = new THREE.Mesh(track(new THREE.CylinderGeometry(0.012, 0.026, len, 6)), barkMat);
    branch.position.set(x, y, z);
    branch.rotation.set(rx, 0, rz);
    treeGroup.add(branch);
  });
  group.add(treeGroup);

  return {
    group,
    background: 'radial-gradient(circle at 38% 30%, #1d263b 0%, #0d121f 62%, #05060b 100%)',
    description:
      'Suburban Gothic: the quiet unease of a Midwest cul-de-sac after dark—where warm amber coach lights isolate closed carriage garage doors, empty porch chairs, bare winter branches, and a single glowing living-room window against an eerie indigo sky.',
    update(t = 0) {
      sconceLights.forEach((s, idx) => {
        s.light.intensity = s.base + Math.sin(t * 4.2 + idx * 1.3) * 0.06;
      });
    },
    dispose() {
      disposables.forEach((d) => d?.dispose?.());
    },
  };
}