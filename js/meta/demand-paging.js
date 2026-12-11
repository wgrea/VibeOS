// js/meta/demand-paging.js
import * as THREE from 'three';
import { createNoiseLayer } from './noise-layer.js';

export function mountDemandPaging(container) {
  const width = container.clientWidth || 300;
  const height = container.clientHeight || 180;

  const scene = new THREE.Scene();
  const noiseLayer = createNoiseLayer(scene);

  const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
  camera.position.set(0, 2.2, 5.2);
  camera.lookAt(0, 0, 0);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setSize(width, height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  container.appendChild(renderer.domElement);

  const ambient = new THREE.AmbientLight(0xffffff, 0.7);
  const point = new THREE.PointLight(0x00f0ff, 2.2, 20);
  point.position.set(2, 4, 3);
  scene.add(ambient, point);

  const coreGeo = new THREE.BoxGeometry(1.1, 1.1, 1.1);
  const coreMat = new THREE.MeshStandardMaterial({
    color: 0xff007f,
    emissive: 0x440022,
    roughness: 0.3,
    metalness: 0.6
  });
  const coreMesh = new THREE.Mesh(coreGeo, coreMat);
  scene.add(coreMesh);

  const pageSlots = [];
  const slotPositions = [
    [-2.0, 0.4, 0],
    [2.0, 0.4, 0],
    [-1.4, -0.7, 0.9],
    [1.4, -0.7, 0.9]
  ];

  const pageGeo = new THREE.OctahedronGeometry(0.45, 0);
  const wireGeo = new THREE.EdgesGeometry(pageGeo);

  slotPositions.forEach((pos) => {
    const group = new THREE.Group();
    group.position.set(...pos);

    const wireMat = new THREE.LineBasicMaterial({ color: 0x3b486b });
    const wire = new THREE.LineSegments(wireGeo, wireMat);

    const solidMat = new THREE.MeshStandardMaterial({
      color: 0x00f0ff,
      emissive: 0x003b44,
      roughness: 0.25,
      transparent: true,
      opacity: 0
    });
    const solid = new THREE.Mesh(pageGeo, solidMat);
    solid.scale.setScalar(0.01);

    group.add(wire, solid);
    scene.add(group);
    pageSlots.push({ group, solid, solidMat, wireMat });
  });

  let frameId;
  const clock = new THREE.Clock();

  function animate() {
    frameId = requestAnimationFrame(animate);
    const t = clock.getElapsedTime();

    coreMesh.rotation.y = t * 0.6;
    coreMesh.rotation.x = Math.sin(t * 0.5) * 0.2;

    pageSlots.forEach((slot, idx) => {
      const wave = Math.sin(t * 1.4 - idx * 1.3);
      const isLoaded = wave > 0.15;
      const targetScale = isLoaded ? 1 : 0.01;
      const targetOpacity = isLoaded ? 0.95 : 0;

      slot.solid.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.1);
      slot.solidMat.opacity += (targetOpacity - slot.solidMat.opacity) * 0.1;
      slot.group.rotation.y = t * 0.9 + idx;
    });

    noiseLayer.update(t);
    renderer.render(scene, camera);
  }
  animate();

  return {
    setNoise(visible) {
      noiseLayer.setVisible(visible);
    },
    cleanup() {
      cancelAnimationFrame(frameId);
      noiseLayer.dispose();
      coreGeo.dispose();
      coreMat.dispose();
      pageGeo.dispose();
      wireGeo.dispose();
      pageSlots.forEach((s) => {
        s.solidMat.dispose();
        s.wireMat.dispose();
      });
      renderer.dispose();
      renderer.domElement.remove();
    }
  };
}
