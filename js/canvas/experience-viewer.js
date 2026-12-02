// js/canvas/experience-viewer.js
import * as THREE from 'three';
import { createStage } from './stage.js';
import { setupEraNav } from './era-nav.js';
import { setupViewerUI } from './viewer-ui.js';

export function createExperienceViewer({
  containerId,
  stageId = null,
  defaultEra,
  eraFactories,
  eraDescriptions = {},
  allowFirstPerson = true // Defaulted to true so room aesthetics work out of the box
}) {
  const storageKey = `vibeos_era_${containerId}`;

  function getInitialEra() {
    const saved = sessionStorage.getItem(storageKey);
    return saved && eraFactories[saved] ? saved : defaultEra;
  }

  let activeEra = getInitialEra();
  let bounce = 0;

  function init() {
    const box = document.getElementById(containerId);
    if (!box || box.dataset.viewerInitialized === 'true') return;
    box.dataset.viewerInitialized = 'true';

    const section = box.closest('.aesthetic-section');
    const stage = createStage(containerId);
    const {
      scene,
      camera,
      renderer,
      controls,
      keys, // <-- ADD THIS
      makeMovable,
      updateMovement,
      resetCamera: stageResetCamera,
      setCurrentEra,
      zoomIn,
      zoomOut
    } = stage;


    if (camera) {
      camera.far = Math.max(camera.far || 1000, 3000);
      camera.updateProjectionMatrix();
    }

    function enhancedResetCamera(targetEra) {
      if (allowFirstPerson && targetEra?.isFirstPerson) {
        controls.enabled = false;
        targetEra.resetCamera?.(camera);
        camera.rotation.order = 'YXZ';
        return;
      }

      stageResetCamera(targetEra);

      const hardFramed =
        targetEra?.cameraMode === 'top' && targetEra?.defaultCameraPosition;

      if (!hardFramed && !targetEra?.defaultCameraPosition) {
        const offset = new THREE.Vector3().subVectors(camera.position, controls.target);
        offset.multiplyScalar(1.20);
        offset.y -= 0.15;
        camera.position.copy(controls.target).add(offset);
        controls.target.y -= 0.15;
        controls.update();
      }
    }

        const ui = setupViewerUI({
      box,
      section,
      zoomIn,
      zoomOut: (factor = 1.45) => {
        zoomOut(factor);
        controls?.update();
      },
      resetCamera: enhancedResetCamera,
      getActiveEra: () => eras[activeEra]
    });

        const eras = {};

    Object.entries(eraFactories).forEach(([key, factory]) => {
      let era;
      try {
        era = factory({ camera, controls, domElement: renderer.domElement, box, ui });
      } catch (err) {

        console.error(`[viewer] Error initializing era "${key}":`, err);
        return;
      }
      if (!era || !era.group) return;

      if (era.isFirstPerson) {
        era.minPitch = -1.54;
        era.maxPitch = 1.54;
        if (era.pitchClamp) {
          era.pitchClamp[0] = -1.54;
          era.pitchClamp[1] = 1.54;
        }
      }

      eras[key] = era;
      era.group.visible = key === activeEra;
      scene.add(era.group);

      if (era.draggable) makeMovable(era.draggable);
    });



    const nav = setupEraNav(section, {
      stageId,
      onSelect: (eraKey, shouldBounce) => selectEra(eraKey, shouldBounce)
    });

    function selectEra(eraKey, shouldBounce = true) {
      if (!eras[eraKey]) return;

      // Detach previous era's first-person listeners before switching
      const prevEra = eras[activeEra];
      if (prevEra && prevEra !== eras[eraKey]) {
        prevEra.detachControls?.();
      }

      activeEra = eraKey;
      setCurrentEra(eras[activeEra]);
      sessionStorage.setItem(storageKey, eraKey);

      Object.entries(eras).forEach(([key, era]) => {
        const isActive = key === activeEra;
        era.group.visible = isActive;
        era.onSelect?.(isActive);
      });

      if (eras[activeEra].background) {
        box.style.background = eras[activeEra].background;
      }

      // Check if era should run in First-Person mode
      if (allowFirstPerson && eras[activeEra].isFirstPerson) {
        controls.enabled = false;
        if (ui.controlsHUD) {
          ui.controlsHUD.style.display = 'flex';
        }
        eras[activeEra].attachMobileControls?.(renderer.domElement);
        eras[activeEra].resetCamera?.(camera);
        camera.rotation.order = 'YXZ';
      } else {
        controls.enabled = true;
        if (ui.controlsHUD) {
          ui.controlsHUD.style.display = 'flex';
        }
        enhancedResetCamera(eras[activeEra]);

        const tmp = new THREE.Vector3();
        Object.entries(eras).forEach(([key, era]) => {
          const bb = new THREE.Box3().setFromObject(era.group);
          if (bb.isEmpty()) return;
          bb.getCenter(tmp);
          const ndc = tmp.clone().project(camera);
          console.log(`[screen] ${key}: NDC.y=${ndc.y.toFixed(2)} worldY=${tmp.y.toFixed(2)} worldZ=${tmp.z.toFixed(2)}`);
        });
      }

      const eraTitle = eraDescriptions[activeEra]?.title || activeEra.replace(/[-_]/g, ' ');
      const descriptionText =
        eras[activeEra]?.description ||
        eraDescriptions[activeEra]?.text ||
        'Interactive 3D aesthetic primitive.';

      ui.setDetails(eraTitle, descriptionText);
      nav.sync(activeEra, descriptionText);

      if (shouldBounce) bounce = 0.22;
    }

    selectEra(activeEra, false);

    renderer.domElement.addEventListener('pointerdown', () => {
      bounce = 0.25;
    });

    const clock = new THREE.Clock();
    function animate() {
      if (!document.body.contains(box)) return;
      requestAnimationFrame(animate);

      const t = clock.getElapsedTime();
      bounce *= 0.88;
      const currentEra = eras[activeEra];

      if (allowFirstPerson && currentEra?.isFirstPerson) {
        currentEra.updateFirstPerson?.(keys, camera);
      } else {
        updateMovement();
        controls.update();
      }


      try {
        currentEra?.update(t, bounce, Math.sin(t * 16) * bounce);
      } catch (err) {
        console.error(`[animate] update error on "${activeEra}":`, err);
      }

      renderer.render(scene, camera);
    }

    animate();

  }

  document.addEventListener('htmx:afterSwap', init);
  init();
}