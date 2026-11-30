// js/aesthetics/dark/eery.js
import * as THREE from 'three';

export function createEery() {
  const group = new THREE.Group();

  // 1. Cracked Liminal Tile Plinth (Isolated Domestic Ground)
  const plinthMat = new THREE.MeshStandardMaterial({
    color: 0x16191e,
    roughness: 0.92,
    metalness: 0.08,
  });
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.14, 2.0), plinthMat);
  plinth.position.y = -1.22;
  group.add(plinth);

  // Subtle floor grid seams so the ground feels like an empty hallway
  const seamMat = new THREE.MeshBasicMaterial({
    color: 0x090b0e,
    transparent: true,
    opacity: 0.7,
  });
  for (let i = -2; i <= 2; i++) {
    const lineX = new THREE.Mesh(new THREE.PlaneGeometry(2.38, 0.015), seamMat);
    lineX.rotation.x = -Math.PI / 2;
    lineX.position.set(0, -1.148, i * 0.42);
    group.add(lineX);

    const lineZ = new THREE.Mesh(new THREE.PlaneGeometry(0.015, 1.98), seamMat);
    lineZ.rotation.x = -Math.PI / 2;
    lineZ.position.set(i * 0.52, -1.148, 0);
    group.add(lineZ);
  }

  // 2. Freestanding Doorframe (Familiar Architecture Out of Context)
  const frameGroup = new THREE.Group();
  frameGroup.position.y = -1.15;
  // Tiny unnatural tilt—barely noticeable, just enough to feel "off"
  frameGroup.rotation.z = 0.018;
  group.add(frameGroup);

  const woodMat = new THREE.MeshStandardMaterial({
    color: 0x262930,
    roughness: 0.85,
    metalness: 0.1,
  });

  const leftJamb = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.35, 0.22), woodMat);
  leftJamb.position.set(-0.62, 1.175, 0);

  const rightJamb = new THREE.Mesh(new THREE.BoxGeometry(0.14, 2.35, 0.22), woodMat);
  rightJamb.position.set(0.62, 1.175, 0);

  const header = new THREE.Mesh(new THREE.BoxGeometry(1.44, 0.15, 0.24), woodMat);
  header.position.set(0, 2.38, 0);

  frameGroup.add(leftJamb, rightJamb, header);

  // 3. Pitch-Black Void Inside the Threshold
  const voidPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(1.12, 2.3),
    new THREE.MeshBasicMaterial({ color: 0x020305, side: THREE.DoubleSide })
  );
  voidPlane.position.set(0, 1.15, -0.02);
  frameGroup.add(voidPlane);

  // 4. Slightly Ajar Door (Hinged on the Left, Cracked Open)
  const doorPivot = new THREE.Group();
  doorPivot.position.set(-0.54, 0, 0.02);
  doorPivot.rotation.y = 0.26; // Left open just enough to peer inside
  frameGroup.add(doorPivot);

  const doorMat = new THREE.MeshStandardMaterial({
    color: 0x323741,
    roughness: 0.78,
    metalness: 0.12,
  });
  const doorSlab = new THREE.Mesh(new THREE.BoxGeometry(1.08, 2.28, 0.07), doorMat);
  doorSlab.position.set(0.54, 1.14, 0);
  doorPivot.add(doorSlab);

  // Brass doorknob that catches the cold overhead flicker
  const knobMat = new THREE.MeshStandardMaterial({
    color: 0x9ca3af,
    roughness: 0.35,
    metalness: 0.85,
  });
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.045, 16, 16), knobMat);
  knob.position.set(0.96, 1.05, 0.06);
  doorPivot.add(knob);

  // 5. Peripheral Watcher Glint (Barely Visible Inside the Door Crack)
  const glintMat = new THREE.MeshBasicMaterial({
    color: 0xe0f2fe,
    transparent: true,
    opacity: 0.0,
  });
  const glintLeft = new THREE.Mesh(new THREE.SphereGeometry(0.016, 10, 10), glintMat);
  const glintRight = new THREE.Mesh(new THREE.SphereGeometry(0.016, 10, 10), glintMat);
  glintLeft.position.set(0.36, 1.52, -0.005);
  glintRight.position.set(0.42, 1.52, -0.005);
  frameGroup.add(glintLeft, glintRight);

  // 6. Hanging Bare Bulb & Sickly Cold Porch Light
  const cord = new THREE.Mesh(
    new THREE.CylinderGeometry(0.008, 0.008, 0.36, 8),
    new THREE.MeshBasicMaterial({ color: 0x0f1115 })
  );
  cord.position.set(0, 2.18, 0.32);
  frameGroup.add(cord);

  const bulbMat = new THREE.MeshStandardMaterial({
    color: 0xdbeafe,
    emissive: 0x93c5fd,
    emissiveIntensity: 1.6,
    roughness: 0.2,
  });
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.055, 16, 16), bulbMat);
  bulb.position.set(0, 1.98, 0.32);
  frameGroup.add(bulb);

  const porchLight = new THREE.PointLight(0x93c5fd, 2.4, 7.5, 1.6);
  porchLight.position.set(0, 1.92, 0.36);
  frameGroup.add(porchLight);

  // Ambient fill so the silhouette remains readable during light dropouts
  const ambientFill = new THREE.AmbientLight(0x1e293b, 0.65);
  group.add(ambientFill);

  // 7. Detached / Lagging Shadow Cast on the Floor
  const shadowMat = new THREE.MeshBasicMaterial({
    color: 0x030407,
    transparent: true,
    opacity: 0.65,
  });
  const detachedShadow = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 1.1), shadowMat);
  detachedShadow.rotation.x = -Math.PI / 2;
  detachedShadow.position.set(0.08, -1.145, -0.45);
  group.add(detachedShadow);

  return {
    group,
    description:
      'Eery is the quiet unease of familiar spaces behaving slightly wrong—an isolated doorway standing in nowhere, a buzzing bulb with irregular timing, and the lingering sensation of being watched from just behind an ajar threshold.',
    background: 'radial-gradient(circle at 50% 32%, #1e293b 0%, #0b0f17 58%, #030407 100%)',
    update(t, bounce, spring) {
      // Subtle floating stillness with a slow, unnatural breath
      group.position.y = Math.sin(t * 0.85) * 0.035 - bounce * 0.35;

      // Irregular fluorescent/incandescent flicker (bursts followed by dead stillness)
      const pulse = Math.sin(t * 17.0) * Math.sin(t * 4.3);
      const buzz = pulse > 0.78 ? 0.25 + Math.random() * 0.45 : 1.0;
      bulbMat.emissiveIntensity = 1.65 * buzz;
      porchLight.intensity = 2.4 * buzz;

      // Door creeps open and pauses, never quite closing
      const creep = 0.24 + Math.sin(t * 0.55) * 0.06 + Math.sin(t * 1.4) * 0.015;
      doorPivot.rotation.y = creep;

      // Shadow lags behind the door's angle instead of matching it
      const laggedCreep = 0.24 + Math.sin((t - 0.9) * 0.55) * 0.06;
      detachedShadow.rotation.z = -laggedCreep * 0.8;
      detachedShadow.position.x = 0.08 + Math.sin((t - 0.9) * 0.55) * 0.06;

      // Subtle bulb sway
      bulb.position.x = Math.sin(t * 1.1) * 0.018;
      cord.rotation.z = Math.sin(t * 1.1) * 0.04;

      // Peripheral glint appears briefly when the door opens wider, then vanishes
      const watcherCycle = Math.sin(t * 0.65);
      glintMat.opacity = watcherCycle > 0.72 ? (watcherCycle - 0.72) * 2.4 : 0.0;

      group.scale.setScalar(1 + spring * 0.2);
    },
  };
}
