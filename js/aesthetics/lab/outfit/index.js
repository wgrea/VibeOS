// js/aesthetics/lab/outfit/index.js
import * as THREE from 'three';
import { FABRICS, COLORS, AESTHETIC_PALETTES } from './presets.js';
import { buildMannequin } from './mannequin.js';
import { buildCatsuit } from './garments/catsuit/index.js';
import { buildJumpsuit } from './garments/jumpsuit/index.js';
import { buildRacingSuit } from './garments/racing-suit/index.js';
import { buildSnowsuit } from './garments/snowsuit/index.js';
import { buildOnesie } from './garments/onesie/index.js';
import { buildJacket } from './garments/jacket/index.js';
import { buildSweatshirt } from './garments/sweatshirt/index.js';
import { buildPants } from './garments/pants/index.js';
import { initOutfitControls } from './controls.js';
import { setupOutfitCamera, DESKTOP_CAM, AVATAR_CAM, DEFAULT_TARGET } from './camera.js';

function createSlotStyle(fabric = 'leather', color = COLORS[0]) {
  return { fabric, color, colors: [color], palette: 'none' };
}

export function createOutfit({ box, camera, controls: orbitControls, domElement } = {}) {
  let eraRef = null;
  const group = new THREE.Group();
  const rigGroup = new THREE.Group();
  rigGroup.position.set(0, -0.1, 0);
  group.add(rigGroup);

  const applyModeCamera = setupOutfitCamera({ camera, orbitControls, domElement, box });

  let morphPulse = 0;
  const defaultHex = COLORS[0].hex;

  const state = {
    bodyType: 'boy',
    hasCatsuit: false,
    onePiece: 'none',
    top: 'none',
    topVariant: 'moto',
    bottom: 'none',
    bottomVariant: 'cargo',
    closure: 'zipper',
    activeSlot: 'none',
    styles: {
      catsuit: createSlotStyle('latex', COLORS[0]),
      onePiece: createSlotStyle('leather', COLORS[0]),
      top: createSlotStyle('leather', COLORS[0]),
      bottom: createSlotStyle('denim', COLORS[0])
    }
  };

  const { mannequinGroup, setBodyType, getProfile } = buildMannequin(state.bodyType);
  rigGroup.add(mannequinGroup);

  const catsuit = buildCatsuit(defaultHex);
  rigGroup.add(catsuit.suitGroup);

  const onePieces = {
    jumpsuit: buildJumpsuit(defaultHex),
    'racing-suit': buildRacingSuit(defaultHex),
    snowsuit: buildSnowsuit(defaultHex),
    onesie: buildOnesie(defaultHex)
  };
  Object.values(onePieces).forEach((item) => {
    item.garmentGroup.visible = false;
    rigGroup.add(item.garmentGroup);
  });

  const tops = {
    jacket: buildJacket(defaultHex),
    sweatshirt: buildSweatshirt(defaultHex)
  };
  Object.values(tops).forEach((item) => {
    item.garmentGroup.visible = false;
    rigGroup.add(item.garmentGroup);
  });

  const pants = buildPants(defaultHex);
  pants.garmentGroup.visible = false;
  rigGroup.add(pants.garmentGroup);

  const section = box?.closest('.aesthetic-section') || document;
  const { controls, syncUI, getViewMode, syncViewMode } = initOutfitControls({
    section,
    state,
    onChange: () => syncOutfit(),
    onBodyChange: () => {
      morphPulse = 1;
      syncOutfit();
    },
    onViewChange: (mode) => {
      eraRef?.setHUD?.({
        visible: mode === 'avatar',
        showVerticalPan: mode === 'avatar'
      });
      if (mode === 'avatar' || mode === 'desktop') {
        applyModeCamera(mode);
      }
    }
  });

  function resolveStyle(slotKey) {
    const s = state.styles[slotKey];
    if (!s) return { fabric: FABRICS.leather, color: COLORS[0], colors: [COLORS[0]], palette: AESTHETIC_PALETTES.none };
    return {
      fabric: FABRICS[s.fabric] || FABRICS.leather,
      color: s.color || COLORS[0],
      colors: s.colors || [COLORS[0]],
      palette: AESTHETIC_PALETTES[s.palette] || AESTHETIC_PALETTES.none
    };
  }

  function syncOutfit() {
    setBodyType(state.bodyType);
    const profile = getProfile();

    catsuit.suitGroup.visible = state.hasCatsuit;
    if (state.hasCatsuit) {
      const { fabric, color, palette } = resolveStyle('catsuit');
      catsuit.syncBody(profile);
      catsuit.applyStyle(fabric, color, palette);
      catsuit.setClosureType?.(state.closure);
    }

    Object.entries(onePieces).forEach(([key, item]) => {
      const isVisible = state.onePiece === key;
      item.garmentGroup.visible = isVisible;
      if (isVisible) {
        const { fabric, color, palette, colors } = resolveStyle('onePiece');
        item.syncBody(profile);
        item.applyStyle(fabric, color, palette, colors);
        item.setClosureType?.(state.closure);
      }
    });

    Object.entries(tops).forEach(([key, item]) => {
      const isVisible = state.top === key;
      item.garmentGroup.visible = isVisible;
      if (isVisible) {
        const { fabric, color, palette } = resolveStyle('top');
        item.setVariant?.(state.topVariant);
        item.syncBody(profile);
        item.applyStyle(fabric, color, palette);
        item.setClosureType?.(state.closure);
      }
    });

    pants.garmentGroup.visible = state.bottom === 'pants';
    if (state.bottom === 'pants') {
      const { fabric, color, palette } = resolveStyle('bottom');
      pants.setVariant(state.bottomVariant);
      pants.syncBody(profile);
      pants.applyStyle(fabric, color, palette);
    }

    syncUI();
  }

  syncOutfit();

  eraRef = {
    group,
    defaultCameraPosition: DESKTOP_CAM.clone(),
    defaultCameraTarget: DEFAULT_TARGET.clone(),
    background: 'radial-gradient(circle at 50% 35%, #1e293b 0%, #0f172a 60%, #020617 100%)',
    description:
      'Outfit & Material Lab — Mix garments, fabrics, closures, and aesthetic palettes over a neutral mannequin or catsuit base.',
    getHUDOptions() {
      const mode = getViewMode();
      return {
        visible: mode === 'avatar',
        showVerticalPan: mode === 'avatar'
      };
    },
    resetCamera(cam) {
      applyModeCamera(getViewMode());
      if (cam && cam !== camera) {
        cam.position.copy(getViewMode() === 'avatar' ? AVATAR_CAM : DESKTOP_CAM);
      }
    },
  // Inside eraRef.onSelect(isActive):
    onSelect(isActive) {
      if (controls) controls.hidden = !isActive;

      const viewBar = section.querySelector('#outfit-view-bar');
      if (viewBar) viewBar.hidden = !isActive;

      const controlsWrap = section.querySelector('#outfit-controls-wrap');
      if (controlsWrap) controlsWrap.hidden = !isActive;

      const workspace = section.querySelector('#lab-workspace') || section.querySelector('.lab-workspace-grid');
      const viewportContainer = section.querySelector('.lab-sticky-viewport-container');

      if (workspace) {
        workspace.classList.toggle('is-outfit-mode', isActive);
      }

      if (isActive) {
        syncViewMode?.();
        const mode = getViewMode();
        eraRef?.setHUD?.({
          visible: mode === 'avatar',
          showVerticalPan: mode === 'avatar'
        });
        applyModeCamera(mode);
      } else if (viewportContainer && workspace && viewportContainer.parentElement !== workspace) {
        workspace.appendChild(viewportContainer);
        requestAnimationFrame(() => window.dispatchEvent(new Event('resize')));
      }
    },

    update(t, bounce, spring) {
      rigGroup.rotation.y = t * 0.45;
      morphPulse = Math.max(0, morphPulse - 0.06);
      const pulseScale = 1 + Math.sin(morphPulse * Math.PI) * 0.05;
      group.scale.setScalar((1 + spring * 0.12) * pulseScale);
    }
  };

  return eraRef;
}
