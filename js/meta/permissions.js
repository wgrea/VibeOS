import * as THREE from 'three';
import { createNoiseLayer } from './noise-layer.js';

export function mountPermissions(container) {
  const width = container.clientWidth || 300;
  const height = container.clientHeight || 180;

  const scene = new THREE.Scene();
  const noiseLayer = createNoiseLayer(scene);

  const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
  camera.position.set(0, 1.4, 4.8);
  camera.lookAt(0, 0, 0);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setSize(width, height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  container.appendChild(renderer.domElement);

  const ambient = new THREE.AmbientLight(0xffffff, 0.8);
  const point = new THREE.PointLight(0xff007f, 2, 15);
  point.position.set(2, 3, 3);
  scene.add(ambient, point);

  const readGeo = new THREE.DodecahedronGeometry(0.55, 0);
  const readMat = new THREE.MeshStandardMaterial({
    color: 0x6b7899,
    wireframe: true
  });
  const readMesh = new THREE.Mesh(readGeo, readMat);
  readMesh.position.x = -1.25;

  const lockRingGeo = new THREE.RingGeometry(0.75, 0.85, 24);
  const lockRingMat = new THREE.MeshBasicMaterial({
    color: 0xff9f1c,
    side: THREE.DoubleSide
  });
  const lockRing = new THREE.Mesh(lockRingGeo, lockRingMat);
  lockRing.position.x = -1.25;

  const editGeo = new THREE.TorusKnotGeometry(0.45, 0.15, 64, 12);
  const editMat = new THREE.MeshStandardMaterial({
    color: 0x00f0ff,
    emissive: 0x003344,
    roughness: 0.2,
    metalness: 0.7
  });
  const editMesh = new THREE.Mesh(editGeo, editMat);
  editMesh.position.x = 1.25;

  scene.add(readMesh, lockRing, editMesh);

  let frameId;
  const clock = new THREE.Clock();

  function animate() {
    frameId = requestAnimationFrame(animate);
    const t = clock.getElapsedTime();

    readMesh.rotation.y = 0.4;

    editMesh.rotation.y = t * 1.1;
    editMesh.rotation.x = t * 0.7;
    const pulse = 1 + Math.sin(t * 2.5) * 0.12;
    editMesh.scale.setScalar(pulse);
    editMat.color.setHSL((t * 0.12) % 1, 0.85, 0.55);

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
      readGeo.dispose();
      readMat.dispose();
      lockRingGeo.dispose();
      lockRingMat.dispose();
      editGeo.dispose();
      editMat.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    }
  };
}
