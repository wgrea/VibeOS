import * as THREE from 'three';

/**
 * Defines a Three.js scene module for "mob wife":
 * a stylized human figure in bold faux-fur volume, dark sunglasses,
 * and heavy gold hardware with high-contrast glamour.
 */
export function createMobWife() {
  const group = new THREE.Group();
  const disposables = [];
  const track = (item) => {
    disposables.push(item);
    return item;
  };

  const figureRig = new THREE.Group();
  group.add(figureRig);

  const skinMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xf7d6be,
      roughness: 0.58,
    })
  );

  const hairMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xb58454,
      emissive: 0x241609,
      emissiveIntensity: 0.12,
      roughness: 0.5,
    })
  );

  const outfitMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x141214,
      roughness: 0.65,
    })
  );

  const furMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0x292524,
      emissive: 0x141211,
      emissiveIntensity: 0.15,
      roughness: 0.85,
      metalness: 0.02,
      sheen: 0.85,
      sheenRoughness: 0.55,
      sheenColor: 0xd6d3d1,
    })
  );

  const goldMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      emissive: 0x422006,
      emissiveIntensity: 0.15,
      metalness: 0.9,
      roughness: 0.18,
    })
  );

  const shadeMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0x09090b,
      roughness: 0.1,
      metalness: 0.2,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
    })
  );

  // 1. Stylized Human Figure (torso, shoulders, neck, head, hair, and arms)
  const bodyGroup = new THREE.Group();
  figureRig.add(bodyGroup);

  const torso = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.24, 0.28, 0.72, 18)),
    outfitMat
  );
  torso.position.set(0, -0.22, 0);
  bodyGroup.add(torso);

  const shoulderGeo = track(new THREE.SphereGeometry(0.11, 14, 14));
  const leftShoulder = new THREE.Mesh(shoulderGeo, furMat);
  leftShoulder.position.set(-0.34, 0.06, 0);
  const rightShoulder = new THREE.Mesh(shoulderGeo, furMat);
  rightShoulder.position.set(0.34, 0.06, 0);
  bodyGroup.add(leftShoulder, rightShoulder);

  const armGeo = track(new THREE.CylinderGeometry(0.065, 0.055, 0.52, 12));
  const leftArm = new THREE.Mesh(armGeo, furMat);
  leftArm.position.set(-0.4, -0.18, 0.04);
  leftArm.rotation.z = 0.14;

  const rightArm = new THREE.Mesh(armGeo, furMat);
  rightArm.position.set(0.4, -0.18, 0.04);
  rightArm.rotation.z = -0.14;
  bodyGroup.add(leftArm, rightArm);

  const neck = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.075, 0.085, 0.16, 12)),
    skinMat
  );
  neck.position.set(0, 0.2, 0);
  bodyGroup.add(neck);

  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.42, 0.02);
  bodyGroup.add(headGroup);

  const head = new THREE.Mesh(
    track(new THREE.SphereGeometry(0.21, 20, 18)),
    skinMat
  );
  head.scale.set(0.88, 1.12, 0.94);
  headGroup.add(head);

  // Crown/back hair cap leaving the front face exposed
  const hairCrown = new THREE.Mesh(
    track(new THREE.SphereGeometry(0.224, 20, 16, 0, Math.PI * 2, 0, Math.PI * 0.48)),
    hairMat
  );
  hairCrown.position.set(0, 0.04, -0.04);
  hairCrown.scale.set(0.96, 1.08, 1.02);
  hairCrown.rotation.x = -0.22;
  headGroup.add(hairCrown);

  // Long hair panels cascading down the back and sides past the collar
  const backHair = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.36, 0.72, 0.1)),
    hairMat
  );
  backHair.position.set(0, -0.26, -0.14);
  backHair.rotation.x = 0.08;
  headGroup.add(backHair);

  const sideLockGeo = track(new THREE.CylinderGeometry(0.045, 0.075, 0.66, 10));
  const leftLock = new THREE.Mesh(sideLockGeo, hairMat);
  leftLock.position.set(-0.21, -0.24, 0.01);
  leftLock.rotation.z = 0.06;

  const rightLock = new THREE.Mesh(sideLockGeo, hairMat);
  rightLock.position.set(0.21, -0.24, 0.01);
  rightLock.rotation.z = -0.06;

  headGroup.add(leftLock, rightLock);

  // 2. Faux-Fur Coat, Collar & Hem
  const coat = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.36, 0.74, 1.15, 24)),
    furMat
  );
  coat.position.set(0, -0.25, -0.01);
  bodyGroup.add(coat);

  const collar = new THREE.Mesh(
    track(new THREE.TorusGeometry(0.34, 0.11, 14, 32)),
    furMat
  );
  collar.rotation.x = Math.PI / 2;
  collar.position.set(0, 0.18, 0.03);
  bodyGroup.add(collar);

  const hemTrim = new THREE.Mesh(
    track(new THREE.TorusGeometry(0.74, 0.065, 12, 36)),
    furMat
  );
  hemTrim.rotation.x = Math.PI / 2;
  hemTrim.position.set(0, -0.82, -0.01);
  bodyGroup.add(hemTrim);

  // 3. Dark Sunglasses & Gold Hoop Earrings
  const shadesGroup = new THREE.Group();
  shadesGroup.position.set(0, 0.03, 0.19);
  headGroup.add(shadesGroup);

  const lensGeo = track(new THREE.BoxGeometry(0.19, 0.095, 0.025));
  const leftLens = new THREE.Mesh(lensGeo, shadeMat);
  leftLens.position.set(-0.095, 0, 0);
  leftLens.rotation.z = -0.04;

  const rightLens = new THREE.Mesh(lensGeo, shadeMat);
  rightLens.position.set(0.095, 0, 0);
  rightLens.rotation.z = 0.04;

  const bridge = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.05, 0.02, 0.025)),
    goldMat
  );
  bridge.position.set(0, 0.015, 0.005);

  shadesGroup.add(leftLens, rightLens, bridge);

  const earringGeo = track(new THREE.TorusGeometry(0.095, 0.014, 10, 24));
  const leftEarring = new THREE.Mesh(earringGeo, goldMat);
  leftEarring.position.set(-0.2, -0.06, 0.01);
  leftEarring.rotation.y = Math.PI / 2.6;

  const rightEarring = new THREE.Mesh(earringGeo, goldMat);
  rightEarring.position.set(0.2, -0.06, 0.01);
  rightEarring.rotation.y = -Math.PI / 2.6;

  headGroup.add(leftEarring, rightEarring);

  // 4. Gold Halo Hoop Around the Figure
  const hoop = new THREE.Mesh(
    track(new THREE.TorusGeometry(0.95, 0.035, 14, 64)),
    goldMat
  );
  hoop.rotation.x = Math.PI / 2.4;
  group.add(hoop);

  return {
    group,
    description:
      'Bold faux-fur volume, heavy gold hardware, dark sunglasses attitude, and unapologetic high-contrast glamour.',
    background: 'radial-gradient(circle at 50% 35%, #78350f 0%, #292524 60%, #09090b 100%)',
    update(t = 0, bounce = 0, spring = 0) {
      figureRig.rotation.y = Math.sin(t * 0.65) * 0.28;
      figureRig.position.y = bounce * 0.07;

      headGroup.rotation.y = Math.sin(t * 1.1) * 0.14;
      headGroup.rotation.z = Math.cos(t * 0.85) * 0.05;

      const sway = Math.sin(t * 1.5) * 0.04;
      backHair.rotation.x = 0.08 + sway * 0.5;
      leftLock.rotation.z = 0.06 + sway;
      rightLock.rotation.z = -0.06 - sway;

      hoop.rotation.z = -t * 0.5;
      group.scale.setScalar(1 + spring * 0.24);
    },
    dispose() {
      disposables.forEach((d) => d?.dispose?.());
    },
  };
}