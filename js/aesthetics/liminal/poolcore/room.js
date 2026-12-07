// js/aesthetics/webcore/poolcore/room.js
import * as THREE from 'three';

function createTileTexture(baseHex, groutHex, repeatX, repeatY) {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 128, 128);

  ctx.strokeStyle = groutHex;
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, 60, 60);
  ctx.strokeRect(66, 2, 60, 60);
  ctx.strokeRect(2, 66, 60, 60);
  ctx.strokeRect(66, 66, 60, 60);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  return tex;
}

export function createRoom() {
  const group = new THREE.Group();
  const wallHeight = 7.5;

  const whiteTileMat = new THREE.MeshStandardMaterial({
    map: createTileTexture('#f0fdfa', '#99f6e4', 18, 18),
    roughness: 0.25,
    metalness: 0.05,
  });

  const mintBasinMat = new THREE.MeshStandardMaterial({
    map: createTileTexture('#ccfbf1', '#5eead4', 14, 14),
    roughness: 0.22,
  });

  const columnTileMat = new THREE.MeshStandardMaterial({
    map: createTileTexture('#ccfbf1', '#5eead4', 2, 18),
    roughness: 0.22,
  });

  const pinkTrimMat = new THREE.MeshStandardMaterial({
    map: createTileTexture('#fbcfe8', '#f472b6', 24, 1),
    roughness: 0.2,
  });

  // 1. Pool Basin Floor (sunken at y = -1.1)
  const basinFloor = new THREE.Mesh(new THREE.BoxGeometry(10, 0.2, 12), mintBasinMat);
  basinFloor.position.set(0, -1.1, 0);
  group.add(basinFloor);

  // Inner Pool Pink Waterline Tile Band
  const innerWallNS = new THREE.Mesh(new THREE.BoxGeometry(10.02, 0.28, 0.06), pinkTrimMat);
  const innerNorth = innerWallNS.clone();
  innerNorth.position.set(0, -0.22, -5.98);
  const innerSouth = innerWallNS.clone();
  innerSouth.position.set(0, -0.22, 5.98);
  group.add(innerNorth, innerSouth);

  // Glowing Underwater Pool Lights on Far & Near Basin Walls
  const poolLightMat = new THREE.MeshBasicMaterial({ color: 0xe0f2fe });
  [-2.5, 2.5].forEach((lx) => {
    const lightDisc = new THREE.Mesh(new THREE.CircleGeometry(0.24, 24), poolLightMat);
    lightDisc.position.set(lx, -0.62, -5.96);
    group.add(lightDisc);
  });

  // 2. Surrounding Walkable Pool Deck (at y = 0)
  const deckGeoSide = new THREE.BoxGeometry(5, 1.2, 22);
  const leftDeck = new THREE.Mesh(deckGeoSide, whiteTileMat);
  leftDeck.position.set(-7.5, -0.6, 0);
  const rightDeck = new THREE.Mesh(deckGeoSide, whiteTileMat);
  rightDeck.position.set(7.5, -0.6, 0);
  group.add(leftDeck, rightDeck);

  const deckGeoEnd = new THREE.BoxGeometry(10, 1.2, 5);
  const backDeck = new THREE.Mesh(deckGeoEnd, whiteTileMat);
  backDeck.position.set(0, -0.6, -8.5);
  const frontDeck = new THREE.Mesh(deckGeoEnd, whiteTileMat);
  frontDeck.position.set(0, -0.6, 8.5);
  group.add(backDeck, frontDeck);

  // 3. Pastel Pink Ceramic Coping Border around the Pool Edge
  const borderNS = new THREE.Mesh(new THREE.BoxGeometry(10.4, 0.08, 0.35), pinkTrimMat);
  const frontBorder = borderNS.clone();
  frontBorder.position.set(0, 0.02, 6.0);
  const backBorder = borderNS.clone();
  backBorder.position.set(0, 0.02, -6.0);
  group.add(frontBorder, backBorder);

  const borderEW = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.08, 12.4), pinkTrimMat);
  const leftBorder = borderEW.clone();
  leftBorder.position.set(-5.0, 0.02, 0);
  const rightBorder = borderEW.clone();
  rightBorder.position.set(5.0, 0.02, 0);
  group.add(leftBorder, rightBorder);

  // 4. Perimeter Tiled Walls + Pink Wainscot Trim
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(20, wallHeight, 0.4), whiteTileMat);
  backWall.position.set(0, wallHeight / 2 - 0.1, -11);
  const frontWall = backWall.clone();
  frontWall.position.z = 11;
  group.add(backWall, frontWall);

  const sideWallGeo = new THREE.BoxGeometry(0.4, wallHeight, 22);
  const leftWall = new THREE.Mesh(sideWallGeo, whiteTileMat);
  leftWall.position.set(-10, wallHeight / 2 - 0.1, 0);
  const rightWall = new THREE.Mesh(sideWallGeo, whiteTileMat);
  rightWall.position.set(10, wallHeight / 2 - 0.1, 0);
  group.add(leftWall, rightWall);

  // Horizontal Pink Wainscot Stripe around Walls (at y = 1.4)
  const wainscotNS = new THREE.Mesh(new THREE.BoxGeometry(19.6, 0.22, 0.08), pinkTrimMat);
  const wBack = wainscotNS.clone();
  wBack.position.set(0, 1.4, -10.78);
  const wFront = wainscotNS.clone();
  wFront.position.set(0, 1.4, 10.78);
  group.add(wBack, wFront);

  const wainscotEW = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.22, 21.6), pinkTrimMat);
  const wLeft = wainscotEW.clone();
  wLeft.position.set(-9.78, 1.4, 0);
  const wRight = wainscotEW.clone();
  wRight.position.set(9.78, 1.4, 0);
  group.add(wLeft, wRight);

  // 5. Recessed Dreamcore Archways on the Back Wall
  const archRecessMat = new THREE.MeshStandardMaterial({ color: 0xe0f2fe, roughness: 0.4 });
  [-4.5, 0, 4.5].forEach((ax) => {
    const archGroup = new THREE.Group();
    const archBody = new THREE.Mesh(new THREE.BoxGeometry(2.4, 3.6, 0.12), archRecessMat);
    archBody.position.y = 1.8;
    const archTop = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.2, 0.12, 24), archRecessMat);
    archTop.rotation.x = Math.PI / 2;
    archTop.position.y = 3.6;

    const archFrame = new THREE.Mesh(
      new THREE.TorusGeometry(1.22, 0.08, 10, 28, Math.PI),
      pinkTrimMat
    );
    archFrame.position.set(0, 3.6, 0.05);

    archGroup.add(archBody, archTop, archFrame);
    archGroup.position.set(ax, 0, -10.76);
    group.add(archGroup);
  });

  // 6. Architectural Tiled Columns along the Colonnade
  const colPositions = [
    [-6.2, -5.5], [6.2, -5.5],
    [-6.2, 0], [6.2, 0],
    [-6.2, 5.5], [6.2, 5.5],
  ];
  colPositions.forEach(([x, z]) => {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.85, wallHeight, 0.85), columnTileMat);
    col.position.set(x, wallHeight / 2 - 0.1, z);
    group.add(col);
  });

  // 7. Enclosed Tiled Ceiling + Coffered Skylight Panels
  const ceiling = new THREE.Mesh(new THREE.BoxGeometry(20.4, 0.3, 22.4), whiteTileMat);
  ceiling.position.set(0, wallHeight, 0);
  group.add(ceiling);

  const skylightMat = new THREE.MeshBasicMaterial({ color: 0xe0f2fe });
  for (let z = -6; z <= 6; z += 6) {
    const frame = new THREE.Mesh(new THREE.BoxGeometry(8.9, 0.18, 4.6), pinkTrimMat);
    frame.position.set(0, wallHeight - 0.16, z);
    group.add(frame);

    const skylight = new THREE.Mesh(new THREE.PlaneGeometry(8.5, 4.2), skylightMat);
    skylight.rotation.x = Math.PI / 2;
    skylight.position.set(0, wallHeight - 0.26, z);
    group.add(skylight);
  }

  return { group };
}
