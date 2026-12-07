// js/aesthetics/tabula-rasa.js
import * as THREE from 'three';

function createLabGridTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  // Deep matte slate drafting board
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, 512, 512);

  // Crisp subdivision grid lines
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.16)';
  ctx.lineWidth = 1;
  for (let i = 0; i <= 512; i += 16) {
    ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 512); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(512, i); ctx.stroke();
  }

  // Major 64px structural snap cells
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.38)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i <= 512; i += 64) {
    ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 512); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(512, i); ctx.stroke();
  }

  // Center origin crosshair & registration corners
  ctx.strokeStyle = '#ff5a1f';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(236, 256); ctx.lineTo(276, 256);
  ctx.moveTo(256, 236); ctx.lineTo(256, 276);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createTabulaRasa({ camera, domElement, box } = {}) {
  const group = new THREE.Group();
  const disposables = [];
  const track = (x) => (disposables.push(x), x);

  // High-contrast studio workshop lighting
  group.add(new THREE.AmbientLight(0xe2e8f0, 0.85));
  group.add(new THREE.HemisphereLight(0x38bdf8, 0x090d16, 0.75));

  const keyLight = new THREE.DirectionalLight(0xffffff, 1.55);
  keyLight.position.set(4, 7, 4);
  group.add(keyLight);

  const orangeRim = new THREE.PointLight(0xff5a1f, 3.6, 10, 1.3);
  orangeRim.position.set(-1.6, 2.2, 1.2);
  group.add(orangeRim);

  // Shared Materials
  const gridTex = track(createLabGridTexture());
  const deckMat = track(new THREE.MeshStandardMaterial({ map: gridTex, roughness: 0.45, metalness: 0.15 }));
  const charcoalMat = track(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.35, metalness: 0.5 }));
  const safetyOrangeMat = track(new THREE.MeshStandardMaterial({ color: 0xff5a1f, roughness: 0.32, metalness: 0.1 }));
  const cobaltMat = track(new THREE.MeshStandardMaterial({
    color: 0x0284c7,
    emissive: 0x0369a1,
    emissiveIntensity: 0.45,
    roughness: 0.25
  }));
  const steelMat = track(new THREE.MeshStandardMaterial({ color: 0xf8fafc, metalness: 0.88, roughness: 0.2 }));
  const wireframeMat = track(new THREE.MeshBasicMaterial({ color: 0x38bdf8, wireframe: true }));

  // 1. Modular Sandbox Baseplate
  const baseplate = new THREE.Mesh(track(new THREE.BoxGeometry(4.4, 0.18, 3.2)), deckMat);
  baseplate.position.set(0, 0.25, 0);
  const railTrim = new THREE.Mesh(track(new THREE.BoxGeometry(4.5, 0.08, 3.3)), charcoalMat);
  railTrim.position.set(0, 0.18, 0);
  group.add(baseplate, railTrim);
  const surfaceY = 0.34;

  // 2. Exposed 3D Origin Axis Gizmo (X = Orange, Y = White Steel, Z = Cobalt)
  const axisGroup = new THREE.Group();
  axisGroup.position.set(-1.55, surfaceY + 0.04, 1.05);

  const axisLen = 0.72;
  const xBar = new THREE.Mesh(track(new THREE.CylinderGeometry(0.018, 0.018, axisLen, 10)), safetyOrangeMat);
  xBar.rotation.z = -Math.PI / 2;
  xBar.position.x = axisLen / 2;

  const yBar = new THREE.Mesh(track(new THREE.CylinderGeometry(0.018, 0.018, axisLen, 10)), steelMat);
  yBar.position.y = axisLen / 2;

  const zBar = new THREE.Mesh(track(new THREE.CylinderGeometry(0.018, 0.018, axisLen, 10)), cobaltMat);
  zBar.rotation.x = Math.PI / 2;
  zBar.position.z = axisLen / 2;

  const originNode = new THREE.Mesh(track(new THREE.SphereGeometry(0.045, 14, 14)), steelMat);
  axisGroup.add(xBar, yBar, zBar, originNode);
  group.add(axisGroup);

  // 3. Active Prototype Assembly (Wireframe Bounding Box + Interlocking Modular Core)
  const protoGroup = new THREE.Group();
  protoGroup.position.set(0, surfaceY + 1.05, -0.1);

  const wireBounds = new THREE.Mesh(track(new THREE.BoxGeometry(1.15, 1.15, 1.15)), wireframeMat);
  const coreBlock = new THREE.Mesh(track(new THREE.BoxGeometry(0.58, 0.58, 0.58)), charcoalMat);
  const orangeModule = new THREE.Mesh(track(new THREE.CylinderGeometry(0.22, 0.22, 0.76, 20)), safetyOrangeMat);
  orangeModule.rotation.z = Math.PI / 2;
  const cobaltPin = new THREE.Mesh(track(new THREE.CylinderGeometry(0.14, 0.14, 0.84, 16)), cobaltMat);

  protoGroup.add(wireBounds, coreBlock, orangeModule, cobaltPin);
  group.add(protoGroup);

  // 4. Unassembled Raw Building Blocks & Caliper Gauge on the Deck
  const blockA = new THREE.Mesh(track(new THREE.BoxGeometry(0.46, 0.32, 0.46)), safetyOrangeMat);
  blockA.position.set(1.35, surfaceY + 0.16, 0.65);
  blockA.rotation.y = 0.22;

  const blockB = new THREE.Mesh(track(new THREE.CylinderGeometry(0.22, 0.22, 0.42, 6)), steelMat);
  blockB.position.set(1.42, surfaceY + 0.21, -0.55);

  const caliperRule = new THREE.Mesh(track(new THREE.BoxGeometry(1.25, 0.03, 0.14)), steelMat);
  caliperRule.position.set(-1.15, surfaceY + 0.015, -0.85);
  caliperRule.rotation.y = -0.35;

  group.add(blockA, blockB, caliperRule);

  return {
    group,
    background: 'radial-gradient(circle at 50% 42%, #1e293b 0%, #0f172a 62%, #020617 100%)',
    description:
      'Enter a high-contrast invention lab built for original systems—where exposed 3D coordinate axes, blueprint snap grids, wireframe bounding boxes, and modular industrial prototypes replace recycled nostalgia.',
    update(t = 0) {
      protoGroup.position.y = surfaceY + 1.05 + Math.sin(t * 1.8) * 0.05;
      wireBounds.rotation.y = t * 0.25;
      coreBlock.rotation.y = -t * 0.35;
      orangeModule.rotation.x = t * 0.45;
    },
    dispose() {
      disposables.forEach((d) => d?.dispose?.());
    },
  };
}
