import * as THREE from 'three';

function createBoardFormedConcreteTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  // Raw poured grey concrete base
  ctx.fillStyle = '#71717a';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  let seed = 1968;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  // Horizontal shuttering / board-formwork bands
  const planks = 16;
  const plankH = canvas.height / planks;
  for (let i = 0; i < planks; i++) {
    const y = i * plankH;
    const toneShift = (rand() - 0.5) * 26;
    const baseVal = Math.max(55, Math.min(155, Math.round(115 + toneShift)));
    ctx.fillStyle = `rgba(${baseVal}, ${baseVal}, ${baseVal + 4}, 0.28)`;
    ctx.fillRect(0, y, canvas.width, plankH);

    // Timber plank seam line
    ctx.fillStyle = 'rgba(24, 24, 27, 0.45)';
    ctx.fillRect(0, y, canvas.width, 1.5);
  }

  // Tie-rod / formwork holes in a regular structural grid
  ctx.fillStyle = 'rgba(24, 24, 27, 0.65)';
  for (let y = plankH * 1.5; y < canvas.height; y += plankH * 4) {
    for (let x = 48; x < canvas.width; x += 80) {
      ctx.beginPath();
      ctx.arc(x, y, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Fine aggregate & air-pocket speckle
  for (let i = 0; i < 3600; i++) {
    const x = rand() * canvas.width;
    const y = rand() * canvas.height;
    ctx.fillStyle = rand() > 0.5 ? 'rgba(228, 228, 231, 0.08)' : 'rgba(9, 9, 11, 0.12)';
    ctx.fillRect(x, y, 2, 2);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.anisotropy = 4;
  return texture;
}

export function createBrutalism() {
  const group = new THREE.Group();

  const concreteTex = createBoardFormedConcreteTexture();

  const concreteMat = new THREE.MeshStandardMaterial({
    map: concreteTex,
    color: 0xa1a1aa,
    roughness: 0.9,
    metalness: 0.06,
  });

  const shadowConcreteMat = new THREE.MeshStandardMaterial({
    map: concreteTex,
    color: 0x52525b,
    roughness: 0.94,
    metalness: 0.05,
  });

  const recessVoidMat = new THREE.MeshStandardMaterial({
    color: 0x09090b,
    roughness: 0.6,
    metalness: 0.2,
  });

  const steelRibMat = new THREE.MeshStandardMaterial({
    color: 0x27272a,
    roughness: 0.42,
    metalness: 0.75,
  });

  const amberBeaconMat = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    emissive: 0xd97706,
    emissiveIntensity: 0.45,
    roughness: 0.3,
  });

  // Main fortress-like complex group
  const complex = new THREE.Group();
  group.add(complex);

  // 1. Central Monolith Core & Cantilevered Upper Crown
  const monolith = new THREE.Mesh(new THREE.BoxGeometry(0.86, 1.32, 0.66), concreteMat);
  monolith.position.set(0, -0.02, 0);
  complex.add(monolith);

  // Heavy overhanging cantilevered roof slab
  const crownSlab = new THREE.Mesh(new THREE.BoxGeometry(1.14, 0.14, 0.92), shadowConcreteMat);
  crownSlab.position.set(0, 0.68, 0.06);
  complex.add(crownSlab);

  // Deep recessed clerestory slit window along the upper core
  const clerestorySlot = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.09, 0.69), recessVoidMat);
  clerestorySlot.position.set(0, 0.48, 0);
  complex.add(clerestorySlot);

  // Vertical structural ribs / piers on the central tower
  const ribGeo = new THREE.BoxGeometry(0.065, 1.24, 0.09);
  for (const rx of [-0.32, -0.11, 0.11, 0.32]) {
    const rib = new THREE.Mesh(ribGeo, shadowConcreteMat);
    rib.position.set(rx, -0.04, 0.33);
    complex.add(rib);
  }

  // 2. Cantilevered Left & Right Brutalist Wings
  const wingLeft = new THREE.Group();
  const leftBody = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.76, 0.56), concreteMat);
  const leftOverhang = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.09, 0.66), shadowConcreteMat);
  leftOverhang.position.set(-0.04, 0.41, 0.03);
  const leftSlit = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.07, 0.58), recessVoidMat);
  leftSlit.position.set(0, 0.14, 0);
  wingLeft.add(leftBody, leftOverhang, leftSlit);
  wingLeft.position.set(-0.74, -0.22, 0.08);
  complex.add(wingLeft);

  const wingRight = new THREE.Group();
  const rightBody = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.96, 0.56), concreteMat);
  const rightOverhang = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.09, 0.66), shadowConcreteMat);
  rightOverhang.position.set(0.04, 0.51, 0.03);
  const rightSlit = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.07, 0.58), recessVoidMat);
  rightSlit.position.set(0, 0.22, 0);
  wingRight.add(rightBody, rightOverhang, rightSlit);
  wingRight.position.set(0.74, -0.12, -0.08);
  complex.add(wingRight);

  // 3. Exposed Structural Buttresses & Rooftop Mechanical Core
  const buttressGeo = new THREE.BoxGeometry(0.08, 0.62, 0.22);
  const buttressL = new THREE.Mesh(buttressGeo, steelRibMat);
  buttressL.position.set(-0.52, -0.34, 0.34);
  buttressL.rotation.x = -0.18;

  const buttressR = new THREE.Mesh(buttressGeo, steelRibMat);
  buttressR.position.set(0.52, -0.28, 0.22);
  buttressR.rotation.x = -0.18;

  const mechBox = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.24, 0.32), shadowConcreteMat);
  mechBox.position.set(0.14, 0.86, -0.06);

  const hazardNode = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.06), amberBeaconMat);
  hazardNode.position.set(-0.26, 0.79, 0.34);

  complex.add(buttressL, buttressR, mechBox, hazardNode);

  // 4. Stepped Brutalist Plinth Base
  const plinthUpper = new THREE.Mesh(new THREE.BoxGeometry(2.25, 0.1, 1.35), shadowConcreteMat);
  plinthUpper.position.set(0, -0.68, 0);
  const plinthLower = new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.09, 1.62), concreteMat);
  plinthLower.position.set(0, -0.77, 0);
  complex.add(plinthUpper, plinthLower);

  // Harsh architectural directional + rim light for strong shadow relief
  const keyLight = new THREE.DirectionalLight(0xf4f4f5, 1.55);
  keyLight.position.set(2.4, 3.6, 2.8);
  const rimLight = new THREE.DirectionalLight(0xa1a1aa, 0.7);
  rimLight.position.set(-3, 1.5, -2);
  const ambientLight = new THREE.AmbientLight(0xd4d4d8, 0.55);
  group.add(keyLight, rimLight, ambientLight);

  return {
    group,
    description:
      'Brutalism is used in mid-century civic architecture, universities, and stark web design—featuring board-formed concrete complexes typically located in urban plazas and government districts.',
    background: 'radial-gradient(circle at 50% 35%, #a1a1aa 0%, #3f3f46 55%, #09090b 100%)',
    update(t, bounce = 0, spring = 0) {
      complex.rotation.y = Math.sin(t * 0.3) * 0.24;

      // Subtle heavy structural counter-shift on the wings + audio bounce
      wingLeft.position.y = -0.22 + Math.sin(t * 0.9) * 0.04 + bounce * 0.06;
      wingRight.position.y = -0.12 - Math.sin(t * 0.9) * 0.04 + bounce * 0.06;

      // Subtle mechanical & hazard accent pulse
      hazardNode.rotation.y = t * 0.8;
      amberBeaconMat.emissiveIntensity = 0.35 + (0.5 + 0.5 * Math.sin(t * 2.5)) * 0.6 + bounce * 0.8;

      group.scale.setScalar(1 + spring * 0.16);
    },
  };
}