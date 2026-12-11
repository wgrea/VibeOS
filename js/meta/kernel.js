// js/meta/kernel.js
import * as THREE from 'three';

export function mountKernel(container) {
  if (!container) return null;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(
    45,
    (container.clientWidth || 300) / (container.clientHeight || 200),
    0.1,
    100
  );
  camera.position.set(0, 2.2, 6.2);
  camera.lookAt(0, 0, 0);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(container.clientWidth || 300, container.clientHeight || 200);
  container.appendChild(renderer.domElement);

  // Lighting
  scene.add(new THREE.AmbientLight(0xffffff, 0.75));

  const pointLight = new THREE.PointLight(0x38bdf8, 2.2, 20);
  scene.add(pointLight);

  const rimLight = new THREE.DirectionalLight(0xffffff, 1.1);
  rimLight.position.set(4, 6, 5);
  scene.add(rimLight);

  const rootGroup = new THREE.Group();
  scene.add(rootGroup);

  // 1. Central Kernel Sphere
  const kernelMesh = new THREE.Mesh(
    new THREE.SphereGeometry(0.85, 32, 32),
    new THREE.MeshStandardMaterial({
      color: 0x00d4ff,
      emissive: 0x0284c7,
      emissiveIntensity: 0.65,
      roughness: 0.25,
      metalness: 0.15
    })
  );
  rootGroup.add(kernelMesh);

  const shellMesh = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.05, 1),
    new THREE.MeshBasicMaterial({
      color: 0x7ce8ff,
      wireframe: true,
      transparent: true,
      opacity: 0.35
    })
  );
  rootGroup.add(shellMesh);

  function createOrbitRing(radius, opacity = 0.25) {
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(radius - 0.015, radius + 0.015, 64),
      new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        side: THREE.DoubleSide,
        transparent: true,
        opacity
      })
    );
    ring.rotation.x = Math.PI / 2;
    return ring;
  }

  // 2. Inner Ring: Lightweight Threads
  const threadOrbitRadius = 1.65;
  rootGroup.add(createOrbitRing(threadOrbitRadius, 0.3));

  const threads = [];
  const threadGeo = new THREE.SphereGeometry(0.12, 16, 16);
  const threadMat = new THREE.MeshStandardMaterial({
    color: 0x7ce8ff,
    emissive: 0x00d4ff,
    emissiveIntensity: 0.5,
    roughness: 0.3
  });

  for (let i = 0; i < 6; i++) {
    const mesh = new THREE.Mesh(threadGeo, threadMat);
    rootGroup.add(mesh);
    threads.push({ mesh, angle: (i / 6) * Math.PI * 2, speed: 1.9 });
  }

  // 3. Outer Ring: Independent Processes + Local Worker Threads
  const processOrbitRadius = 2.65;
  rootGroup.add(createOrbitRing(processOrbitRadius, 0.22));

  const processes = [];
  const processColors = [0xff5ea8, 0xa855f7, 0x22c55e, 0xf97316];
  const processGeo = new THREE.SphereGeometry(0.28, 24, 24);
  const subThreadGeo = new THREE.SphereGeometry(0.08, 12, 12);

  for (let i = 0; i < processColors.length; i++) {
    const pivot = new THREE.Group();
    const procMesh = new THREE.Mesh(
      processGeo,
      new THREE.MeshStandardMaterial({
        color: processColors[i],
        emissive: processColors[i],
        emissiveIntensity: 0.25,
        roughness: 0.35
      })
    );
    pivot.add(procMesh);

    const workerMesh = new THREE.Mesh(subThreadGeo, threadMat);
    pivot.add(workerMesh);

    rootGroup.add(pivot);
    processes.push({
      pivot,
      workerMesh,
      angle: (i / processColors.length) * Math.PI * 2,
      speed: 0.65,
      workerAngle: i * 1.5
    });
  }

  // 4. Low-Level Noise Overlay (Scheduler Interrupt Pulses)
  const noiseGroup = new THREE.Group();
  noiseGroup.visible = false;
  rootGroup.add(noiseGroup);

  const pulseLines = [];
  const pulseMat = new THREE.LineBasicMaterial({
    color: 0x00f0ff,
    transparent: true,
    opacity: 0.7
  });

  for (let i = 0; i < processColors.length; i++) {
    const lineGeo = new THREE.BufferGeometry().setFromPoints([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(1, 0, 0)
    ]);
    const line = new THREE.Line(lineGeo, pulseMat);
    noiseGroup.add(line);
    pulseLines.push(line);
  }

  // Responsive resizing
  const resizeObserver = new ResizeObserver(() => {
    const w = container.clientWidth;
    const h = container.clientHeight;
    if (w > 0 && h > 0) {
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    }
  });
  resizeObserver.observe(container);

  // Animation loop
  let animId = null;
  const clock = new THREE.Clock();

  function animate() {
    animId = requestAnimationFrame(animate);
    const dt = clock.getDelta();
    const elapsed = clock.getElapsedTime();

    const pulse = 1 + Math.sin(elapsed * 2.6) * 0.05;
    kernelMesh.scale.set(pulse, pulse, pulse);
    shellMesh.rotation.y += dt * 0.45;
    shellMesh.rotation.x -= dt * 0.25;

    threads.forEach((t, idx) => {
      t.angle += dt * t.speed;
      t.mesh.position.set(
        Math.cos(t.angle) * threadOrbitRadius,
        Math.sin(elapsed * 3 + idx) * 0.12,
        Math.sin(t.angle) * threadOrbitRadius
      );
    });

    processes.forEach((p, idx) => {
      p.angle += dt * p.speed;
      const px = Math.cos(p.angle) * processOrbitRadius;
      const pz = Math.sin(p.angle) * processOrbitRadius;
      p.pivot.position.set(px, 0, pz);

      p.workerAngle += dt * 3.4;
      p.workerMesh.position.set(
        Math.cos(p.workerAngle) * 0.48,
        Math.sin(p.workerAngle * 1.5) * 0.15,
        Math.sin(p.workerAngle) * 0.48
      );

      if (noiseGroup.visible && pulseLines[idx]) {
        const posAttr = pulseLines[idx].geometry.attributes.position;
        posAttr.setXYZ(1, px, 0, pz);
        posAttr.needsUpdate = true;
      }
    });

    renderer.render(scene, camera);
  }

  animate();

  return {
    setNoise(enabled) {
      noiseGroup.visible = Boolean(enabled);
    },
    cleanup() {
      cancelAnimationFrame(animId);
      resizeObserver.disconnect();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    }
  };
}
