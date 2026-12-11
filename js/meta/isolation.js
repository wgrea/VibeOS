// js/meta/isolation.js
import * as THREE from 'three';
import { createNoiseLayer } from './noise-layer.js';

export function mountIsolation(container) {
  const width = container.clientWidth || 300;
  const height = container.clientHeight || 180;

  const scene = new THREE.Scene();
  const noiseLayer = createNoiseLayer(scene);

  const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
  camera.position.set(0, 1.5, 5.4);
  camera.lookAt(0, 0, 0);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setSize(width, height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  container.appendChild(renderer.domElement);

  const ambient = new THREE.AmbientLight(0xffffff, 0.8);
  const point = new THREE.PointLight(0x00f0ff, 2, 20);
  point.position.set(0, 3, 4);
  scene.add(ambient, point);

  const boxGeo = new THREE.BoxGeometry(1.15, 1.15, 1.15);
  const cageGeo = new THREE.EdgesGeometry(boxGeo);
  const coreGeo = new THREE.IcosahedronGeometry(0.38, 0);

  const sandboxes = [-1.85, 0, 1.85].map((xPos, idx) => {
    const group = new THREE.Group();
    group.position.x = xPos;

    const cageMat = new THREE.LineBasicMaterial({ color: 0x00f0ff });
    const cage = new THREE.LineSegments(cageGeo, cageMat);

    const coreMat = new THREE.MeshStandardMaterial({
      color: 0x39ff14,
      emissive: 0x0a2e05,
      roughness: 0.3
    });
    const core = new THREE.Mesh(coreGeo, coreMat);

    group.add(cage, core);
    scene.add(group);
    return { group, cageMat, core, coreMat, isFaultTarget: idx === 1 };
  });

  let frameId;
  const clock = new THREE.Clock();

  function animate() {
    frameId = requestAnimationFrame(animate);
    const t = clock.getElapsedTime();
    const isFaulting = Math.sin(t * 1.6) > 0.25;

    sandboxes.forEach((sb) => {
      if (sb.isFaultTarget && isFaulting) {
        sb.core.position.x = Math.sin(t * 45) * 0.12;
        sb.core.position.y = Math.cos(t * 38) * 0.12;
        sb.coreMat.color.setHex(0xff007f);
        sb.coreMat.emissive.setHex(0x660022);
        sb.cageMat.color.setHex(0xff007f);
      } else {
        sb.core.position.set(0, 0, 0);
        sb.core.rotation.y += 0.03;
        sb.core.rotation.x += 0.015;
        sb.coreMat.color.setHex(0x39ff14);
        sb.coreMat.emissive.setHex(0x0a2e05);
        sb.cageMat.color.setHex(0x00f0ff);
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
      boxGeo.dispose();
      cageGeo.dispose();
      coreGeo.dispose();
      sandboxes.forEach((sb) => {
        sb.cageMat.dispose();
        sb.coreMat.dispose();
      });
      renderer.dispose();
      renderer.domElement.remove();
    }
  };
}
