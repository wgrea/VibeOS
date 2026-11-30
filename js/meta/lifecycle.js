import * as THREE from 'three';
import { createNoiseLayer } from './noise-layer.js';

export function mountLifecycle(container) {
  const width = container.clientWidth || 300;
  const height = container.clientHeight || 180;

  const scene = new THREE.Scene();
  const noiseLayer = createNoiseLayer(scene);

  const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
  camera.position.set(0, 1.4, 5.2);
  camera.lookAt(0, 0, 0);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setSize(width, height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  container.appendChild(renderer.domElement);

  const ambient = new THREE.AmbientLight(0xffffff, 0.7);
  const dirLight = new THREE.DirectionalLight(0x39ff14, 1.8);
  dirLight.position.set(3, 4, 4);
  scene.add(ambient, dirLight);

  const geo = new THREE.TorusKnotGeometry(0.45, 0.14, 48, 8);
  const nodes = [-1.85, 0, 1.85].map((xPos) => {
    const mat = new THREE.MeshStandardMaterial({
      color: 0x39ff14,
      emissive: 0x0a2e05,
      roughness: 0.35
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.x = xPos;
    scene.add(mesh);
    return { mesh, mat };
  });

  let frameId;
  const clock = new THREE.Clock();

  function animate() {
    frameId = requestAnimationFrame(animate);
    const t = clock.getElapsedTime();
    const activeIndex = Math.floor(t * 0.7) % nodes.length;

    nodes.forEach((node, idx) => {
      if (idx === activeIndex) {
        node.mesh.rotation.y += 0.04;
        node.mesh.rotation.x += 0.02;
        node.mesh.scale.lerp(new THREE.Vector3(1.15, 1.15, 1.15), 0.12);
        node.mat.color.setHex(0x39ff14);
        node.mat.emissive.setHex(0x114408);
        node.mat.wireframe = false;
      } else if (idx === (activeIndex + 1) % nodes.length) {
        node.mesh.scale.lerp(new THREE.Vector3(0.85, 0.85, 0.85), 0.12);
        node.mat.color.setHex(0xff9f1c);
        node.mat.emissive.setHex(0x2a1800);
        node.mat.wireframe = false;
      } else {
        node.mesh.scale.lerp(new THREE.Vector3(0.65, 0.65, 0.65), 0.12);
        node.mat.color.setHex(0x566280);
        node.mat.emissive.setHex(0x000000);
        node.mat.wireframe = true;
      }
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
      geo.dispose();
      nodes.forEach((n) => n.mat.dispose());
      renderer.dispose();
      renderer.domElement.remove();
    }
  };
}
