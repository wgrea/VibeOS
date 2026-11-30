import * as THREE from 'three';
import { createNoiseLayer } from './noise-layer.js';

export function mountIpcBus(container) {
  const width = container.clientWidth || 300;
  const height = container.clientHeight || 180;

  const scene = new THREE.Scene();
  const noiseLayer = createNoiseLayer(scene);

  const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
  camera.position.set(0, 2.6, 5.0);
  camera.lookAt(0, 0, 0);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setSize(width, height);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  container.appendChild(renderer.domElement);

  const ambient = new THREE.AmbientLight(0xffffff, 0.8);
  scene.add(ambient);

  const hubGeo = new THREE.CylinderGeometry(0.55, 0.55, 0.3, 24);
  const hubMat = new THREE.MeshStandardMaterial({
    color: 0x00f0ff,
    emissive: 0x004455
  });
  const hub = new THREE.Mesh(hubGeo, hubMat);
  scene.add(hub);

  const targets = [
    new THREE.Vector3(-2.1, 0, -0.8),
    new THREE.Vector3(2.1, 0, -0.8),
    new THREE.Vector3(0, 0, 1.6)
  ];

  const nodeGeo = new THREE.BoxGeometry(0.65, 0.45, 0.65);
  const packetGeo = new THREE.SphereGeometry(0.14, 12, 12);
  const lineMat = new THREE.LineBasicMaterial({ color: 0x2d3859 });

  const channels = targets.map((targetPos) => {
    const points = [new THREE.Vector3(0, 0, 0), targetPos];
    const lineGeo = new THREE.BufferGeometry().setFromPoints(points);
    const line = new THREE.Line(lineGeo, lineMat);

    const nodeMat = new THREE.MeshStandardMaterial({
      color: 0xff007f,
      emissive: 0x220011
    });
    const node = new THREE.Mesh(nodeGeo, nodeMat);
    node.position.copy(targetPos);

    const packetMat = new THREE.MeshBasicMaterial({ color: 0x39ff14 });
    const packet = new THREE.Mesh(packetGeo, packetMat);

    scene.add(line, node, packet);
    return { targetPos, lineGeo, node, nodeMat, packet, packetMat };
  });

  let frameId;
  const clock = new THREE.Clock();

  function animate() {
    frameId = requestAnimationFrame(animate);
    const t = clock.getElapsedTime();

    hub.rotation.y = t * 1.2;

    channels.forEach((ch, idx) => {
      const progress = (t * 0.85 + idx * 0.33) % 1;
      ch.packet.position.lerpVectors(new THREE.Vector3(0, 0, 0), ch.targetPos, progress);

      const hit = progress > 0.88;
      ch.nodeMat.emissive.setHex(hit ? 0x880044 : 0x220011);
      const s = hit ? 1.2 : 1.0;
      ch.node.scale.lerp(new THREE.Vector3(s, s, s), 0.25);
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
      hubGeo.dispose();
      hubMat.dispose();
      nodeGeo.dispose();
      packetGeo.dispose();
      lineMat.dispose();
      channels.forEach((ch) => {
        ch.lineGeo.dispose();
        ch.nodeMat.dispose();
        ch.packetMat.dispose();
      });
      renderer.dispose();
      renderer.domElement.remove();
    }
  };
}
