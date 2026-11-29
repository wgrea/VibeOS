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

function createSlotStyle(fabric = 'leather', color = COLORS[0]) {
  return {
    fabric,
    color,
    colors: [color],
    palette: 'none'
  };
}

// Add camera framing & wheel / pinch zoom support:
export function createOutfit({ box, camera, domElement } = {}) {
  const group = new THREE.Group();
  const rigGroup = new THREE.Group();
  group.add(rigGroup);

  // 1. Center the mannequin closer to the camera to remove dead space
  // (Moving y down slightly centers the torso/hips directly in the lens)
  rigGroup.position.set(0, -0.1, 0);

  // 2. Adjust camera framing if camera is provided
  if (camera) {
    camera.position.set(0, 0.1, 2.6); // Snug distance: fits head to toe with no side waste
    if (camera.isPerspectiveCamera) {
      camera.fov = 42; // Narrower FOV eliminates wide empty borders
      camera.updateProjectionMatrix();
    }
  }

  // 3. Pinch-to-zoom (mobile) and Wheel-to-zoom (desktop)
  const targetElement = domElement || box?.querySelector('canvas') || box;
  if (targetElement && camera) {
    let initialTouchDist = null;
    let baseFov = camera.fov || 45;

    // Desktop Mouse Wheel Zoom
    targetElement.addEventListener('wheel', (e) => {
      e.preventDefault();
      if (camera.isPerspectiveCamera) {
        camera.fov = THREE.MathUtils.clamp(camera.fov + e.deltaY * 0.05, 25, 65);
        camera.updateProjectionMatrix();
      } else {
        camera.zoom = THREE.MathUtils.clamp(camera.zoom - e.deltaY * 0.002, 0.5, 2.5);
        camera.updateProjectionMatrix();
      }
    }, { passive: false });

    // Mobile Pinch-to-Zoom
    targetElement.addEventListener('touchstart', (e) => {
      if (e.touches.length === 2) {
        initialTouchDist = Math.hypot(
          e.touches[0].pageX - e.touches[1].pageX,
          e.touches[0].pageY - e.touches[1].pageY
        );
        baseFov = camera.fov;
      }
    }, { passive: true });

    targetElement.addEventListener('touchmove', (e) => {
      if (e.touches.length === 2 && initialTouchDist) {
        e.preventDefault();
        const dist = Math.hypot(
          e.touches[0].pageX - e.touches[1].pageX,
          e.touches[0].pageY - e.touches[1].pageY
        );
        const factor = initialTouchDist / dist;
        if (camera.isPerspectiveCamera) {
          camera.fov = THREE.MathUtils.clamp(baseFov * factor, 25, 65);
          camera.updateProjectionMatrix();
        }
      }
    }, { passive: false });

    targetElement.addEventListener('touchend', () => {
      initialTouchDist = null;
    }, { passive: true });
  }

  // ... keep the rest of your state and garment setup as before ...

  let morphPulse = 0;
  const defaultHex = COLORS[0].hex;

const state = {
  bodyType: 'boy',
  hasCatsuit: false,         // ✅ Default to NO catsuit
  onePiece: 'none',
  top: 'none',
  topVariant: 'moto',
  bottom: 'none',
  bottomVariant: 'cargo',
  closure: 'zipper',
  activeSlot: 'none',        // ✅ Default active slot to none
  styles: {
    catsuit: createSlotStyle('latex', COLORS[0]),
    onePiece: createSlotStyle('leather', COLORS[0]),
    top: createSlotStyle('leather', COLORS[0]),
    bottom: createSlotStyle('denim', COLORS[0])
  }
};

  // 1. Neutral Grey Mannequin
  const { mannequinGroup, setBodyType, getProfile } = buildMannequin(state.bodyType);
  rigGroup.add(mannequinGroup);

  // 2. Thin Base Layer: Catsuit
  const catsuit = buildCatsuit(defaultHex);
  rigGroup.add(catsuit.suitGroup);

  // 3. One-Piece Outer Suits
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

  // 4. Separates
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

// 1. Move initOutfitControls UP before syncOutfit() is defined/called
  const section = box?.closest('.aesthetic-section') || document;
  const { controls, syncUI } = initOutfitControls({
    section,
    state,
    onChange: () => syncOutfit(),
    onBodyChange: () => {
      morphPulse = 1;
      syncOutfit();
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

    // Sync Catsuit Base
    catsuit.suitGroup.visible = state.hasCatsuit;
    if (state.hasCatsuit) {
      const { fabric, color, palette } = resolveStyle('catsuit');
      catsuit.syncBody(profile);
      catsuit.applyStyle(fabric, color, palette);
      catsuit.setClosureType?.(state.closure);
    }
    
    // Sync One-Pieces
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

    // Sync Tops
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

    // Sync Pants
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

  return {
    group,
    background: 'radial-gradient(circle at 50% 35%, #1e293b 0%, #0f172a 60%, #020617 100%)',
    description:
      'Outfit & Material Lab — Mix garments, fabrics, closures, and aesthetic palettes over a neutral mannequin or catsuit base.',
onSelect(isActive) {
  if (controls) controls.hidden = !isActive;

  const viewBar = section.querySelector('#outfit-view-bar');
  if (viewBar) viewBar.hidden = !isActive;

  const controlsWrap = section.querySelector('#outfit-controls-wrap');
  if (controlsWrap) controlsWrap.hidden = !isActive;

  const workspace = section.querySelector('.lab-workspace-grid');
  if (workspace) {
    workspace.classList.toggle('is-outfit-mode', isActive);
  }
},

    update(t, bounce, spring) {
      rigGroup.rotation.y = t * 0.45;
      morphPulse = Math.max(0, morphPulse - 0.06);
      const pulseScale = 1 + Math.sin(morphPulse * Math.PI) * 0.05;
      group.scale.setScalar((1 + spring * 0.12) * pulseScale);
    }
  };
}
