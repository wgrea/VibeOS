// js/meta/fragmentation.js
import * as THREE from 'three';

export function mountFragmentation(container) {
  if (!container) return null;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(
    45,
    (container.clientWidth || 300) / (container.clientHeight || 200),
    0.1,
    100
  );
  camera.position.set(0, 2.3, 6.4);
  camera.lookAt(0, 0, 0);

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setSize(container.clientWidth || 300, container.clientHeight || 200);
  container.appendChild(renderer.domElement);

  // Lighting
  scene.add(new THREE.AmbientLight(0xffffff, 0.75));
  const dirLight = new THREE.DirectionalLight(0xffffff, 1.2);
  dirLight.position.set(4, 6, 5);
  scene.add(dirLight);

  const rootGroup = new THREE.Group();
  scene.add(rootGroup);

  // --- LEFT SIDE: INTERNAL FRAGMENTATION (Small data inside oversized allocated block) ---
  const internalGroup = new THREE.Group();
  internalGroup.position.set(-1.65, 0, 0);
  rootGroup.add(internalGroup);

  // Oversized allocated container (wireframe shell)
  const allocGeo = new THREE.BoxGeometry(1.7, 1.7, 1.7);
  const allocEdges = new THREE.EdgesGeometry(allocGeo);
  const allocFrame = new THREE.LineSegments(
    allocEdges,
    new THREE.LineBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.75 })
  );
  internalGroup.add(allocFrame);

  // Wasted internal space volume (visible when noise is toggled)
  const wastedInternalMesh = new THREE.Mesh(
    new THREE.BoxGeometry(1.66, 1.66, 1.66),
    new THREE.MeshBasicMaterial({
      color: 0xf97316,
      transparent: true,
      opacity: 0.22,
      depthWrite: false
    })
  );
  wastedInternalMesh.visible = false;
  internalGroup.add(wastedInternalMesh);

  // Actual used payload (small inner core)
  const innerPayload = new THREE.Mesh(
    new THREE.BoxGeometry(0.75, 0.75, 0.75),
    new THREE.MeshStandardMaterial({
      color: 0x00d4ff,
      emissive: 0x0284c7,
      emissiveIntensity: 0.55,
      roughness: 0.3
    })
  );
  internalGroup.add(innerPayload);

  // --- RIGHT SIDE: EXTERNAL FRAGMENTATION (Scattered blocks with unusable gaps) ---
  const externalGroup = new THREE.Group();
  externalGroup.position.set(1.65, 0, 0);
  rootGroup.add(externalGroup);

  // Memory track outline
  const trackFrame = new THREE.LineSegments(
    new THREE.EdgesGeometry(new THREE.BoxGeometry(2.4, 1.5, 1.1)),
    new THREE.LineBasicMaterial({ color: 0xa855f7, transparent: true, opacity: 0.45 })
  );
  externalGroup.add(trackFrame);

  // Allocated scattered chunks
  const chunkMat = new THREE.MeshStandardMaterial({
    color: 0xa855f7,
    emissive: 0x7e22ce,
    emissiveIntensity: 0.4,
    roughness: 0.35
  });

  const chunkSpecs = [
    { w: 0.48, x: -0.82 },
    { w: 0.56, x: -0.02 },
    { w: 0.44, x: 0.84 }
  ];

  const chunks = chunkSpecs.map((spec) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(spec.w, 1.1, 0.85), chunkMat);
    mesh.position.set(spec.x, 0, 0);
    externalGroup.add(mesh);
    return { mesh, baseX: spec.x };
  });

  // Unusable fragmented gaps between chunks (visible when noise is toggled)
  const gapMat = new THREE.MeshBasicMaterial({
    color: 0xff5ea8,
    wireframe: true,
    transparent: true,
    opacity: 0.85
  });

  const gap1 = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.15, 0.88), gapMat);
  gap1.position.set(-0.44, 0, 0);
  gap1.visible = false;
  externalGroup.add(gap1);

  const gap2 = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.15, 0.88), gapMat);
  gap2.position.set(0.44, 0, 0);
  gap2.visible = false;
  externalGroup.add(gap2);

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

    // Rotate internal fragmentation demo to show wasted margin around core
    internalGroup.rotation.y += dt * 0.55;
    innerPayload.rotation.x += dt * 0.8;

    // Subtle breathing on scattered external blocks showing trapped gaps
    externalGroup.rotation.y = Math.sin(elapsed * 0.7) * 0.35;
    chunks.forEach((c, idx) => {
      c.mesh.position.y = Math.sin(elapsed * 2.2 + idx * 1.4) * 0.08;
    });

    renderer.render(scene, camera);
  }

  animate();

  return {
    setNoise(enabled) {
      const active = Boolean(enabled);
      wastedInternalMesh.visible = active;
      gap1.visible = active;
      gap2.visible = active;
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
