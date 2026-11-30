import * as THREE from 'three';
import { createNoiseLayer } from './noise-layer.js';

export function mountIoStreams(container) {
  const width = container.clientWidth || 300;
  const height = container.clientHeight || 180;

  const scene = new THREE.Scene();
  const noiseLayer = createNoiseLayer(scene);

  const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
  camera.position.set(0, 1.8, 5.4);
  camera.lookAt(0, 0, 0);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setSize(width, height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  container.appendChild(renderer.domElement);

  const ambient = new THREE.AmbientLight(0xffffff, 0.85);
  scene.add(ambient);

  const translatorGeo = new THREE.OctahedronGeometry(0.6, 0);
  const translatorMat = new THREE.MeshStandardMaterial({
    color: 0xff007f,
    emissive: 0x330018,
    roughness: 0.25
  });
  const translator = new THREE.Mesh(translatorGeo, translatorMat);
  scene.add(translator);

  const inputGeos = [
    new THREE.BoxGeometry(0.32, 0.32, 0.32),
    new THREE.SphereGeometry(0.2, 12, 12),
    new THREE.ConeGeometry(0.22, 0.38, 12)
  ];
  const inputMat = new THREE.MeshStandardMaterial({ color: 0xff9f1c, emissive: 0x331900 });
  const inputs = [-0.9, 0, 0.9].map((yPos, i) => {
    const mesh = new THREE.Mesh(inputGeos[i], inputMat);
    mesh.position.set(-2.1, yPos, 0);
    scene.add(mesh);
    return mesh;
  });

  const outGeo = new THREE.TorusGeometry(0.25, 0.08, 10, 24);
  const outMat = new THREE.MeshStandardMaterial({ color: 0x39ff14, emissive: 0x0a2e05 });
  const outputs = [-0.55, 0.55].map((yPos) => {
    const mesh = new THREE.Mesh(outGeo, outMat);
    mesh.position.set(2.1, yPos, 0);
    scene.add(mesh);
    return mesh;
  });

  const pulseGeo = new THREE.SphereGeometry(0.1, 8, 8);
  const inPulseMat = new THREE.MeshBasicMaterial({ color: 0xff9f1c });
  const outPulseMat = new THREE.MeshBasicMaterial({ color: 0x00f0ff });

  const inPulses = inputs.map(() => {
    const p = new THREE.Mesh(pulseGeo, inPulseMat);
    scene.add(p);
    return p;
  });

  const outPulses = outputs.map(() => {
    const p = new THREE.Mesh(pulseGeo, outPulseMat);
    scene.add(p);
    return p;
  });

  let frameId;
  const clock = new THREE.Clock();

  function animate() {
    frameId = requestAnimationFrame(animate);
    const t = clock.getElapsedTime();

    translator.rotation.y = t * 1.4;
    translator.rotation.z = Math.sin(t) * 0.3;

    inputs.forEach((inp, i) => {
      inp.rotation.y = t + i;
      const p = (t * 0.9 + i * 0.33) % 1;
      inPulses[i].position.lerpVectors(inp.position, translator.position, p);
    });

    outputs.forEach((out, i) => {
      out.rotation.x = t * 1.5;
      const p = (t * 0.9 + i * 0.5) % 1;
      outPulses[i].position.lerpVectors(translator.position, out.position, p);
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
      translatorGeo.dispose();
      translatorMat.dispose();
      inputGeos.forEach((g) => g.dispose());
      inputMat.dispose();
      outGeo.dispose();
      outMat.dispose();
      pulseGeo.dispose();
      inPulseMat.dispose();
      outPulseMat.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    }
  };
}
