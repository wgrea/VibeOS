import * as THREE from 'three';

export function createSuburbanGothic({ camera, domElement, box } = {}) {
  const group = new THREE.Group();
  const disposables = [];
  const track = (x) => (disposables.push(x), x);

  // Lighting: eerie sodium-vapor streetlight + cool moonlit lawn shadows
  group.add(new THREE.AmbientLight(0x2b2d42, 0.85));
  group.add(new THREE.HemisphereLight(0x8d99ae, 0x14211d, 0.55));

  const streetGlow = new THREE.PointLight(0xffb703, 5.2, 12, 1.2);
  streetGlow.position.set(-0.95, 2.45, 0.55);
  group.add(streetGlow);

  const lawnMat = track(new THREE.MeshStandardMaterial({ color: 0x1b4332, roughness: 0.9 }));
  const roadMat = track(new THREE.MeshStandardMaterial({ color: 0x212529, roughness: 0.85 }));
  const sidingMat = track(new THREE.MeshStandardMaterial({ color: 0xd8e2dc, roughness: 0.7 }));
  const roofMat = track(new THREE.MeshStandardMaterial({ color: 0x2b2d42, roughness: 0.8 }));
  const poleMat = track(new THREE.MeshStandardMaterial({ color: 0x495057, metalness: 0.7, roughness: 0.35 }));

  // 1. Cul-de-Sac Asphalt & Manicured Dusk Lawn
  const lawn = new THREE.Mesh(track(new THREE.BoxGeometry(5.0, 0.16, 4.0)), lawnMat);
  lawn.position.y = 0.08;
  const sidewalk = new THREE.Mesh(track(new THREE.BoxGeometry(5.0, 0.18, 0.75)), sidingMat);
  sidewalk.position.set(0, 0.09, 1.35);
  group.add(lawn, sidewalk);
  const groundY = 0.16;

  // 2. Identical Suburban Split-Level House Facade with One Lit Window
  const houseGroup = new THREE.Group();
  houseGroup.position.set(0.65, groundY, -0.55);

  const walls = new THREE.Mesh(track(new THREE.BoxGeometry(2.3, 1.55, 1.75)), sidingMat);
  walls.position.y = 0.775;

  const roof = new THREE.Mesh(track(new THREE.ConeGeometry(1.85, 0.95, 4)), roofMat);
  roof.position.y = 2.02;
  roof.rotation.y = Math.PI / 4;

  const litWindow = new THREE.Mesh(
    track(new THREE.PlaneGeometry(0.45, 0.55)),
    track(new THREE.MeshStandardMaterial({ color: 0xffd166, emissive: 0xf77f00, emissiveIntensity: 1.4 }))
  );
  litWindow.position.set(-0.55, 0.95, 0.885);

  const darkWindow = new THREE.Mesh(
    track(new THREE.PlaneGeometry(0.45, 0.55)),
    track(new THREE.MeshStandardMaterial({ color: 0x0b090a, roughness: 0.2 }))
  );
  darkWindow.position.set(0.55, 0.95, 0.885);

  houseGroup.add(walls, roof, litWindow, darkWindow);
  group.add(houseGroup);

  // 3. Tall Sodium-Vapor Streetlamp Casting Amber Cone
  const pole = new THREE.Mesh(track(new THREE.CylinderGeometry(0.035, 0.055, 2.55, 12)), poleMat);
  pole.position.set(-1.15, groundY + 1.27, 0.85);
  const arm = new THREE.Mesh(track(new THREE.CylinderGeometry(0.025, 0.025, 0.55, 10)), poleMat);
  arm.rotation.z = Math.PI / 2;
  arm.position.set(-0.92, groundY + 2.5, 0.85);
  const bulb = new THREE.Mesh(
    track(new THREE.SphereGeometry(0.09, 12, 12)),
    track(new THREE.MeshStandardMaterial({ color: 0xffd166, emissive: 0xff9f1c, emissiveIntensity: 2.5 }))
  );
  bulb.position.set(-0.72, groundY + 2.46, 0.85);

  group.add(pole, arm, bulb);

  return {
    group,
    background: 'radial-gradient(circle at 42% 35%, #2b2638 0%, #14121d 65%, #06050a 100%)',
    description:
      'Stare down a quiet cul-de-sac under amber sodium-vapor streetlights—where identical vinyl-sided houses, manicured dusk lawns, and a single glowing upstairs window feel uncannily still.',
    update(t = 0) {
      streetGlow.intensity = 5.1 + Math.sin(t * 6.5) * 0.2;
    },
    dispose() {
      disposables.forEach((d) => d?.dispose?.());
    },
  };
}
