import * as THREE from 'three';

export function createNoiseLayer(scene) {
  const noiseGroup = new THREE.Group();
  noiseGroup.visible = false;

  // Dense wireframe memory/register matrix
  const grid = new THREE.GridHelper(7, 18, 0xff9f1c, 0x4a2c00);
  grid.position.y = -1.05;
  noiseGroup.add(grid);

  // Cluttered low-level pointer/address nodes
  const bitGeo = new THREE.BoxGeometry(0.14, 0.14, 0.14);
  const bitMat = new THREE.MeshBasicMaterial({
    color: 0xff9f1c,
    wireframe: true
  });

  const bits = [];
  for (let i = 0; i < 28; i++) {
    const bit = new THREE.Mesh(bitGeo, bitMat);
    bit.position.set(
      (Math.sin(i * 1.9) * 2.8),
      (Math.cos(i * 2.3) * 1.1),
      (Math.sin(i * 3.1) * 1.8)
    );
    noiseGroup.add(bit);
    bits.push(bit);
  }

  scene.add(noiseGroup);

  return {
    setVisible(isVisible) {
      noiseGroup.visible = isVisible;
    },
    update(t) {
      if (!noiseGroup.visible) return;
      grid.position.z = (t * 0.4) % 0.4;
      bits.forEach((b, idx) => {
        b.rotation.x = t * 2.5 + idx;
        b.rotation.y = t * 1.8 - idx;
      });
    },
    dispose() {
      grid.geometry.dispose();
      grid.material.dispose();
      bitGeo.dispose();
      bitMat.dispose();
      scene.remove(noiseGroup);
    }
  };
}
