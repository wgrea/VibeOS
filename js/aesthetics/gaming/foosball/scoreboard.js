import * as THREE from 'three';

// 7-segment bitstrings: top, topRight, bottomRight, bottom, bottomLeft, topLeft, middle
const DIGIT_MAP = {
  0: '1111110',
  1: '0110000',
  2: '1101101',
  3: '1111001',
  4: '0110011',
  5: '1011011',
  6: '1011111',
  7: '1110000',
  8: '1111111',
  9: '1111011',
};

function createSideScorePod(colorHex, accentHex) {
  const pod = new THREE.Group();

  // Compact 3D arcade pad embedded on the team's sideline
  const padGeo = new THREE.BoxGeometry(1.45, 0.14, 1.95);
  const padMat = new THREE.MeshStandardMaterial({
    color: 0x0f172a,
    roughness: 0.4,
    metalness: 0.3,
  });
  const pad = new THREE.Mesh(padGeo, padMat);
  pad.position.y = 0.07;

  const rimGeo = new THREE.BoxGeometry(1.62, 0.08, 2.12);
  const rimMat = new THREE.MeshStandardMaterial({
    color: accentHex,
    emissive: accentHex,
    emissiveIntensity: 0.35,
    roughness: 0.3,
  });
  const rim = new THREE.Mesh(rimGeo, rimMat);
  rim.position.y = 0.04;
  pod.add(pad, rim);

  // 3D 7-segment digit lying flat facing the overhead camera
  const digitGroup = new THREE.Group();
  digitGroup.rotation.x = -Math.PI / 2;
  digitGroup.position.y = 0.18;

  const segMat = new THREE.MeshStandardMaterial({
    color: colorHex,
    emissive: colorHex,
    emissiveIntensity: 0.65,
    roughness: 0.2,
  });

  const horizGeo = new THREE.BoxGeometry(0.62, 0.14, 0.14);
  const vertGeo = new THREE.BoxGeometry(0.14, 0.62, 0.14);

  const specs = [
    { geo: horizGeo, x: 0,     y: 0.68 },  // 0: top
    { geo: vertGeo,  x: 0.35,  y: 0.34 },  // 1: topRight
    { geo: vertGeo,  x: 0.35,  y: -0.34 }, // 2: bottomRight
    { geo: horizGeo, x: 0,     y: -0.68 }, // 3: bottom
    { geo: vertGeo,  x: -0.35, y: -0.34 }, // 4: bottomLeft
    { geo: vertGeo,  x: -0.35, y: 0.34 },  // 5: topLeft
    { geo: horizGeo, x: 0,     y: 0 },     // 6: middle
  ];

  const segments = specs.map(({ geo, x, y }) => {
    const mesh = new THREE.Mesh(geo, segMat);
    mesh.position.set(x, y, 0);
    digitGroup.add(mesh);
    return mesh;
  });

  pod.add(digitGroup);

  function setValue(num) {
    const clamped = Math.max(0, Math.min(9, Math.floor(num)));
    const pattern = DIGIT_MAP[clamped];
    segments.forEach((seg, idx) => {
      seg.visible = pattern.charAt(idx) === '1';
    });
  }

  setValue(0);
  return {
    group: pod,
    setValue,
    geometries: [padGeo, rimGeo, horizGeo, vertGeo],
    materials: [padMat, rimMat, segMat],
  };
}

export function createScoreboard() {
  const root = new THREE.Group();

  // Blue score right on Blue's side (Right sideline)
  const bluePod = createSideScorePod(0x38bdf8, 0x0284c7);
  bluePod.group.position.set(5.15, 0, 0);

  // Red score right on Red's side (Left sideline)
  const redPod = createSideScorePod(0xfb7185, 0xe11d48);
  redPod.group.position.set(-5.15, 0, 0);

  root.add(bluePod.group, redPod.group);

  return {
    group: root,
    updateScores(blueScore, redScore) {
      bluePod.setValue(blueScore);
      redPod.setValue(redScore);
    },
    dispose() {
      [...bluePod.geometries, ...redPod.geometries].forEach((g) => g.dispose());
      [...bluePod.materials, ...redPod.materials].forEach((m) => m.dispose());
    },
  };
}
