// js/canvas/stage.js
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

export function createStage(containerId) {
  const box = document.getElementById(containerId);
  const scene = new THREE.Scene();
  
  // Default FOV: 45 gives a natural perspective
  const camera = new THREE.PerspectiveCamera(45, (box.clientWidth || 600) / (box.clientHeight || 340), 0.1, 1000);

  const DEFAULT_TARGET = new THREE.Vector3(0, 0.75, 0);
  // Default camera distance: pulled back slightly for a comfortable default zoom
  const DEFAULT_CAM_POS = new THREE.Vector3(0, 1.1, 5.5);

  camera.position.copy(DEFAULT_CAM_POS);

  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  renderer.setSize(box.clientWidth || 600, box.clientHeight || 340);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  
  // Mobile touch: 'none' stops browser page-swiping while rotating the 3D model
  renderer.domElement.style.touchAction = 'none';

  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.95;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  scene.environment = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.45;
  pmremGenerator.dispose();

  box.innerHTML = '';
  box.appendChild(renderer.domElement);

  // Orbit Controls
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.target.copy(DEFAULT_TARGET);

  // =========================================================================
  // GLOBAL CAMERA LIMITS: PREVENTS GOING UNDER FLOOR & INTO CEILING
  // =========================================================================
  // Min Polar: ~15 deg from top (stops right before zenith/ceiling)
  controls.minPolarAngle = Math.PI * 0.08; 
  // Max Polar: ~88 deg (stops right at floor line; never dips under the bottom plane)
  controls.maxPolarAngle = (Math.PI / 2) - 0.03; 

  controls.enableZoom = true;
  controls.minDistance = 1.0;
  controls.maxDistance = 22.0;
  controls.enablePan = true;
  controls.screenSpacePanning = true;

  // Mobile multi-touch configuration
  controls.touches = {
    ONE: THREE.TOUCH.ROTATE,
    TWO: THREE.TOUCH.DOLLY_PAN
  };

  // Lighting
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.45);
  scene.add(ambientLight);

  const sun = new THREE.DirectionalLight(0xfff5e6, 1.1);
  sun.position.set(3, 6, 5);
  sun.castShadow = true;
  scene.add(sun);

  const fillLight = new THREE.DirectionalLight(0xdbeafe, 0.4);
  fillLight.position.set(-4, 3, 3);
  scene.add(fillLight);

  const rimLight = new THREE.DirectionalLight(0xffffff, 0.5);
  rimLight.position.set(0, 5, -5);
  scene.add(rimLight);

let currentEra = null;
let activeCameraEra = null;

function setCurrentEra(era) {
  if (currentEra && currentEra !== era) {
    currentEra.detachControls?.();
  }
  currentEra = era;
  resetCamera(era);
}

function resetCamera(targetEra = null) {
  if (targetEra) {
    activeCameraEra = targetEra;
  }

  // Handle first-person scenes (mallsoft, cyberpunk, etc.)
  if (targetEra?.isFirstPerson) {
    controls.enabled = false;
    targetEra.attachMobileControls?.(renderer.domElement);
    targetEra.resetCamera?.(camera);
    return;
  }

  // Re-enable OrbitControls for all standard / top-down eras
  controls.enabled = true;

  const center = new THREE.Vector3(0, 0.75, 0);
  let dist = 5.2;
  let elevation = 0.25;
  // ... keep the rest of your existing resetCamera code unchanged ...

  if (targetEra?.cameraLimits) {
    controls.minPolarAngle = targetEra.cameraLimits.minPolarAngle ?? (Math.PI * 0.08);
    controls.maxPolarAngle = targetEra.cameraLimits.maxPolarAngle ?? ((Math.PI / 2) - 0.03);
    controls.minDistance   = targetEra.cameraLimits.minDistance ?? 1.0;
    controls.maxDistance   = targetEra.cameraLimits.maxDistance ?? 22.0;
  } else {
    controls.minPolarAngle = Math.PI * 0.08;
    controls.maxPolarAngle = (Math.PI / 2) - 0.03;
    controls.minDistance = 1.0;
    controls.maxDistance = 22.0;
  }

  if (targetEra) {
    if (targetEra.defaultTarget) {
      center.copy(targetEra.defaultTarget);
    } else if (targetEra.targetCenter) {
      center.copy(targetEra.targetCenter);
    } else {
      const focalObj = targetEra.draggable || targetEra.group;
      if (focalObj) {
        const box3 = new THREE.Box3();
        let count = 0;
        focalObj.traverse((child) => {
          if (child.isMesh && child.visible && child.geometry) {
            const geom = child.geometry;
            if (!geom.boundingBox) geom.computeBoundingBox();
            const b = geom.boundingBox;
            const sx = (b.max.x - b.min.x) * child.scale.x;
            const sy = (b.max.y - b.min.y) * child.scale.y;
            const sz = (b.max.z - b.min.z) * child.scale.z;
            if (sx < 18 && sz < 18 && sy < 18) {
              box3.expandByObject(child);
              count++;
            }
          }
        });
        if (count > 0 && !box3.isEmpty()) {
          box3.getCenter(center);
          const size = new THREE.Vector3();
          box3.getSize(size);
          const maxDim = Math.max(size.x, size.y, size.z);
          if (maxDim > 0.05 && maxDim < 20) {
            dist = Math.max(maxDim * 1.75, 4.2);
            elevation = Math.max(maxDim * 0.18, 0.2);
          }
        }
      }
    }

// Responsive camera fit for special camera eras
if (targetEra.cameraMode === 'top' && targetEra.defaultCameraPosition) {
  const target = targetEra.defaultTarget || center;

  // Preserve the intended camera angle.
  const viewDirection = new THREE.Vector3()
    .subVectors(targetEra.defaultCameraPosition, target)
    .normalize();

  const forward = viewDirection.clone().negate();
  const right = forward.clone().cross(camera.up).normalize();
  const cameraUp = right.clone().cross(forward).normalize();

  // Measure the actual keyboard, including its selector buttons.
const focalObject = targetEra.group;

if (!focalObject) return;

focalObject.updateWorldMatrix(true, true);
const bounds = new THREE.Box3().setFromObject(focalObject);

  const corners = [];
  for (let x = 0; x <= 1; x++) {
    for (let y = 0; y <= 1; y++) {
      for (let z = 0; z <= 1; z++) {
        corners.push(new THREE.Vector3(
          x ? bounds.max.x : bounds.min.x,
          y ? bounds.max.y : bounds.min.y,
          z ? bounds.max.z : bounds.min.z
        ));
      }
    }
  }

  const halfFov = THREE.MathUtils.degToRad(camera.fov / 2);
  const tanVertical = Math.tan(halfFov);
  const tanHorizontal = tanVertical * camera.aspect;

  const baseDistance = targetEra.defaultCameraPosition.distanceTo(target);
let requiredDistance = 0;

  for (const corner of corners) {
   const relative = corner.clone().sub(target);

    const horizontal = Math.abs(relative.dot(right));
    const vertical = Math.abs(relative.dot(cameraUp));
    const depth = relative.dot(viewDirection);

    requiredDistance = Math.max(
      requiredDistance,
      depth + horizontal / tanHorizontal,
      depth + vertical / tanVertical
    );
  }

  // A little breathing room around the keyboard.
  const finalDistance = Math.max(
    baseDistance,
    requiredDistance * 1.12
  );

  camera.position.copy(target).addScaledVector(
    viewDirection,
    finalDistance
  );

  controls.target.copy(target);
  controls.update();

  return;
}
}

  // Default side-view auto-fit for everything else.
  const aspect = camera.aspect || 1;
  if (aspect < 1) {
    dist *= (1.0 / aspect) * 0.85;
    elevation *= 1.15;
  }
  controls.target.copy(center);
  camera.position.set(center.x, center.y + elevation, center.z + dist);
  controls.update();
}

  function zoomIn(factor = 0.8) {
    const dir = new THREE.Vector3().subVectors(camera.position, controls.target);
    const newLen = dir.length() * factor;
    if (newLen >= controls.minDistance) {
      dir.setLength(newLen);
      camera.position.copy(controls.target).add(dir);
      controls.update();
    }
  }

  function zoomOut(factor = 1.25) {
    const dir = new THREE.Vector3().subVectors(camera.position, controls.target);
    const newLen = dir.length() * factor;
    if (newLen <= controls.maxDistance) {
      dir.setLength(newLen);
      camera.position.copy(controls.target).add(dir);
      controls.update();
    }
  }

  // Keyboard navigation for movable props
  const keys = {};
  window.addEventListener('keydown', (e) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
      e.preventDefault();
    }
    keys[e.code] = true;
  });
  window.addEventListener('keyup', (e) => { keys[e.code] = false; });

  // Pointer drag for movable props
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const floorPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  const hitPoint = new THREE.Vector3();
  const movables = [];
  let activeDrag = null;

  function updatePointer(e) {
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
  }

  renderer.domElement.addEventListener('pointerdown', (e) => {
    if (!e.isPrimary) return;
    updatePointer(e);
    const visibleItems = movables.filter((obj) => obj.parent?.visible !== false);
    const hits = raycaster.intersectObjects(visibleItems, true);
    if (hits.length > 0) {
      let target = hits[0].object;
      while (target.parent && !movables.includes(target)) target = target.parent;
      activeDrag = target;
      floorPlane.constant = -activeDrag.position.y;
      controls.enabled = false;
    }
  });

  window.addEventListener('pointermove', (e) => {
    if (!activeDrag) return;
    updatePointer(e);
    if (raycaster.ray.intersectPlane(floorPlane, hitPoint)) {
      activeDrag.position.x = THREE.MathUtils.clamp(hitPoint.x, -3.5, 3.5);
      activeDrag.position.z = THREE.MathUtils.clamp(hitPoint.z, -2.5, 2.5);
    }
  });

  window.addEventListener('pointerup', () => {
    if (!activeDrag) return;
    activeDrag = null;
    controls.enabled = true;
  });

  function makeMovable(obj) { movables.push(obj); }

  function updateMovement() {
    const target = movables.find((obj) => obj.parent?.visible !== false);
    if (!target || activeDrag) return;

    let moveX = 0;
    let moveZ = 0;
    if (keys['ArrowLeft'] || keys['KeyA']) moveX -= 1;
    if (keys['ArrowRight'] || keys['KeyD']) moveX += 1;
    if (keys['ArrowUp'] || keys['KeyW']) moveZ -= 1;
    if (keys['ArrowDown'] || keys['KeyS']) moveZ += 1;

    if (moveX !== 0 || moveZ !== 0) {
      const speed = 0.065;
      target.position.x = THREE.MathUtils.clamp(target.position.x + moveX * speed, -3.5, 3.5);
      target.position.z = THREE.MathUtils.clamp(target.position.z + moveZ * speed, -2.5, 2.5);
      const targetAngle = Math.atan2(moveX, moveZ);
      target.rotation.y += (targetAngle - target.rotation.y) * 0.15;
    }
  }

const resizeStage = () => {
  const width = box.clientWidth;
  const height = box.clientHeight;

  if (!width || !height) return;

  camera.aspect = width / height;
  camera.updateProjectionMatrix();

  renderer.setSize(width, height);

  // Recalculate the keyboard framing after resizing.
  if (activeCameraEra?.cameraMode === 'top') {
    resetCamera(activeCameraEra);
  }
};

const resizeObserver = new ResizeObserver(resizeStage);
resizeObserver.observe(box);

  return {
    box,
    scene,
    camera,
    renderer,
    controls,
    makeMovable,
    updateMovement,
    resetCamera,
    setCurrentEra,
    zoomIn,
    zoomOut,
    keys
  };
}