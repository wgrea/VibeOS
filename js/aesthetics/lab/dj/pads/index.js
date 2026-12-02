// aesthetics/lab/dj/pads/index.js
import * as THREE from 'three';
import { RETRO_ERA } from './retro.js';
import { MODERN_ERA } from './modern.js';
import { createSynthEngine } from './synth/index.js';
import { makeKeyTexture, makeSelectorTexture } from './textures.js';

const LEFT_KEYS = ['Q', 'W', 'E', 'R', 'A', 'S', 'D', 'F', 'Z', 'X', 'C', 'V'];
const CENTER_KEYS = ['T', 'Y', 'G', 'H', 'B', 'N'];
const RIGHT_KEYS = ['U', 'I', 'O', 'P', 'J', 'K', 'L', ';', 'M', ',', '.', '/'];

const KEYBOARD_ROWS = [
  { keys: ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'], offsetX: 0 },
  { keys: ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', ';'], offsetX: 0.14 },
  { keys: ['Z', 'X', 'C', 'V', 'B', 'N', 'M', ',', '.', '/'], offsetX: 0.28 }
];

const ERAS = [RETRO_ERA, MODERN_ERA];

export function createPads({ camera, controls, domElement } = {}) {
  const controller = new AbortController();
  const { signal } = controller;
  const synth = createSynthEngine();

  const group = new THREE.Group();
  const keyMeshes = [];
  const keyMeshMap = new Map();
  const selectorMeshes = [];
  const activeNotes = new Map();
  let isActiveEra = false;
  let eraIdx = 0;
  let leftBankIdx = 0;
  let rightBankIdx = 0;

  function activeEra() {
    return ERAS.at(eraIdx);
  }

  function getKeyBinding(keyChar) {
    const era = activeEra();
    const leftIdx = LEFT_KEYS.indexOf(keyChar);
    if (leftIdx !== -1) {
      const bank = era.leftBanks.at(leftBankIdx);
      return { pad: bank.pads.at(leftIdx), color: bank.color };
    }
    const rightIdx = RIGHT_KEYS.indexOf(keyChar);
    if (rightIdx !== -1) {
      const bank = era.rightBanks.at(rightBankIdx);
      return { pad: bank.pads.at(rightIdx), color: bank.color };
    }
    const centerIdx = CENTER_KEYS.indexOf(keyChar);
    if (centerIdx !== -1) {
      return { pad: era.centerPads.pads.at(centerIdx), color: era.centerPads.color };
    }
    return null;
  }

  const chassis = new THREE.Mesh(
    new THREE.BoxGeometry(4.65, 0.22, 1.98),
    new THREE.MeshPhysicalMaterial({ color: 0x090d16, roughness: 0.22, clearcoat: 0.9 })
  );
  group.add(chassis);

  const selGeo = new THREE.BoxGeometry(0.37, 0.12, 0.24);
  const eraGeo = new THREE.BoxGeometry(0.56, 0.13, 0.24);

  for (let i = 0; i < 4; i++) {
    const bank = activeEra().leftBanks.at(i);
    const mat = new THREE.MeshStandardMaterial({
      map: makeSelectorTexture(`${bank.key}:${bank.name}`, bank.color, i === 0),
      emissive: new THREE.Color(bank.color),
      emissiveIntensity: i === 0 ? 0.5 : 0.1
    });
    const btn = new THREE.Mesh(selGeo, mat);
    btn.position.set((i - 5.2) * 0.39, 0.15, -0.73);
    btn.userData = { kind: 'left', idx: i, mat };
    group.add(btn);
    selectorMeshes.push(btn);
  }

  for (let i = 0; i < 6; i++) {
    const bank = activeEra().rightBanks.at(i);
    const mat = new THREE.MeshStandardMaterial({
      map: makeSelectorTexture(`${bank.key}:${bank.name}`, bank.color, i === 0),
      emissive: new THREE.Color(bank.color),
      emissiveIntensity: i === 0 ? 0.5 : 0.1
    });
    const btn = new THREE.Mesh(selGeo, mat);
    btn.position.set((i - 1.0) * 0.39, 0.15, -0.73);
    btn.userData = { kind: 'right', idx: i, mat };
    group.add(btn);
    selectorMeshes.push(btn);
  }

  const eraMat = new THREE.MeshStandardMaterial({
    map: makeSelectorTexture(`=:${activeEra().label}`, activeEra().badgeColor, true),
    emissive: new THREE.Color(activeEra().badgeColor),
    emissiveIntensity: 0.6
  });
  const eraBtn = new THREE.Mesh(eraGeo, eraMat);
  eraBtn.position.set(1.98, 0.155, -0.73);
  eraBtn.userData = { kind: 'era', mat: eraMat };
  group.add(eraBtn);
  selectorMeshes.push(eraBtn);

  const keySpacingX = 0.41;
  const rowSpacingZ = 0.4;
  const keyGeo = new THREE.BoxGeometry(0.36, 0.13, 0.35);

  KEYBOARD_ROWS.forEach((rowObj, rowIdx) => {
    rowObj.keys.forEach((keyChar, colIdx) => {
      const binding = getKeyBinding(keyChar);
      const sideMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, emissive: new THREE.Color(binding.color), emissiveIntensity: 0.18, roughness: 0.3 });
      const topMat = new THREE.MeshStandardMaterial({ map: makeKeyTexture(keyChar, binding.pad.note, binding.color), emissive: new THREE.Color(binding.color), emissiveIntensity: 0.15, roughness: 0.25 });

      const materials = Array.of(sideMat, sideMat, topMat, sideMat, sideMat, sideMat);
      const mesh = new THREE.Mesh(keyGeo, materials);
      const xPos = (colIdx - 4.5) * keySpacingX + rowObj.offsetX - 0.12;
      const zPos = (rowIdx - 0.75) * rowSpacingZ;
      mesh.position.set(xPos, 0.16, zPos);
      mesh.userData = { keyChar, baseY: mesh.position.y, topMat, sideMat };

      group.add(mesh);
      keyMeshes.push(mesh);
      keyMeshMap.set(keyChar, mesh);
    });
  });

  function pressKey(keyChar) {
    if (activeNotes.has(keyChar)) return;
    const binding = getKeyBinding(keyChar);
    const mesh = keyMeshMap.get(keyChar);
    if (!binding || !mesh) return;

    const releaseFn = synth.startNote(binding.pad);
    activeNotes.set(keyChar, releaseFn);

    mesh.position.y = mesh.userData.baseY - 0.05;
    mesh.userData.topMat.emissiveIntensity = 1.25;
    mesh.userData.sideMat.emissiveIntensity = 1.45;
  }

  function releaseKey(keyChar) {
    const releaseFn = activeNotes.get(keyChar);
    if (!releaseFn) return;
    releaseFn();
    activeNotes.delete(keyChar);

    const mesh = keyMeshMap.get(keyChar);
    if (mesh) {
      mesh.position.y = mesh.userData.baseY;
      mesh.userData.topMat.emissiveIntensity = 0.15;
      mesh.userData.sideMat.emissiveIntensity = 0.18;
    }
  }

  function releaseAllKeys() {
    Array.from(activeNotes.keys()).forEach(releaseKey);
  }

  function refreshBoard() {
    const era = activeEra();
    selectorMeshes.forEach((btn) => {
      if (btn.userData.kind === 'era') {
        if (btn.userData.mat.map) btn.userData.mat.map.dispose();
        btn.userData.mat.map = makeSelectorTexture(`=:${era.label}`, era.badgeColor, true);
        btn.userData.mat.needsUpdate = true;
        btn.userData.mat.emissive.set(era.badgeColor);
        return;
      }
      const isLeft = btn.userData.kind === 'left';
      const bank = isLeft ? era.leftBanks.at(btn.userData.idx) : era.rightBanks.at(btn.userData.idx);
      const active = isLeft ? btn.userData.idx === leftBankIdx : btn.userData.idx === rightBankIdx;

      if (btn.userData.mat.map) btn.userData.mat.map.dispose();
      btn.userData.mat.map = makeSelectorTexture(`${bank.key}:${bank.name}`, bank.color, active);
      btn.userData.mat.needsUpdate = true;
      btn.userData.mat.emissive.set(bank.color);
      btn.userData.mat.emissiveIntensity = active ? 0.5 : 0.1;
    });

    keyMeshes.forEach((mesh) => {
      const binding = getKeyBinding(mesh.userData.keyChar);
      if (!binding) return;
      if (mesh.userData.topMat.map) mesh.userData.topMat.map.dispose();
      mesh.userData.topMat.map = makeKeyTexture(mesh.userData.keyChar, binding.pad.note, binding.color);
      mesh.userData.topMat.needsUpdate = true;
      mesh.userData.topMat.emissive.set(binding.color);
      mesh.userData.sideMat.emissive.set(binding.color);
    });
  }

    group.rotation.x = -0.05;

  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const pointerHeldKeys = new Map();

  function getHitAtPointer(e) {
    const rect = domElement.getBoundingClientRect();
    pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

    raycaster.setFromCamera(pointer, camera);

    const selHits = raycaster.intersectObjects(selectorMeshes, false);
    if (selHits.length > 0) {
      return { type: 'selector', object: selHits.at(0).object };
    }

    const keyHits = raycaster.intersectObjects(keyMeshes, false);
    if (keyHits.length > 0) {
      return { type: 'key', object: keyHits.at(0).object };
    }

    return null;
  }
  domElement?.addEventListener('pointerdown', (e) => {
    if (!isActiveEra || !group.visible) return;

    const hit = getHitAtPointer(e);
    if (!hit) return;

    // Stop OrbitControls from rotating the camera while playing/sliding across keys
    e.stopPropagation();
    if (controls) controls.enabled = false;

    if (hit.type === 'selector') {
      const { kind, idx } = hit.object.userData;
      if (kind === 'era') eraIdx = (eraIdx + 1) % ERAS.length;
      if (kind === 'left') leftBankIdx = idx;
      if (kind === 'right') rightBankIdx = idx;
      refreshBoard();
      return;
    }

    if (hit.type === 'key') {
      const keyChar = hit.object.userData.keyChar;
      pointerHeldKeys.set(e.pointerId, keyChar);
      pressKey(keyChar);
    }
  }, { signal, capture: true });

  // Glissando: slide finger across keys to trigger each note in sequence
  domElement?.addEventListener('pointermove', (e) => {
    if (!isActiveEra || !group.visible || !pointerHeldKeys.has(e.pointerId)) return;

    e.stopPropagation();
    const hit = getHitAtPointer(e);
    const prevKey = pointerHeldKeys.get(e.pointerId);
    const nextKey = hit?.type === 'key' ? hit.object.userData.keyChar : null;

    if (prevKey !== nextKey) {
      if (prevKey) releaseKey(prevKey);
      if (nextKey) {
        pointerHeldKeys.set(e.pointerId, nextKey);
        pressKey(nextKey);
      } else {
        // Finger slid onto gap/chassis; keep pointerId active so sliding onto next key still plays
        pointerHeldKeys.set(e.pointerId, null);
      }
    }
  }, { signal, capture: true });

  function releasePointer(e) {
    if (pointerHeldKeys.has(e.pointerId)) {
      const keyChar = pointerHeldKeys.get(e.pointerId);
      if (keyChar) releaseKey(keyChar);
      pointerHeldKeys.delete(e.pointerId);
    }
    // Re-enable OrbitControls once all fingers lift off the keys
    if (pointerHeldKeys.size === 0 && controls) {
      controls.enabled = true;
    }
  }

  window.addEventListener('pointerup', releasePointer, { signal });
  window.addEventListener('pointercancel', releasePointer, { signal });

  let pointerHeldKey = null;

  window.addEventListener('keydown', (e) => {
    if (!isActiveEra || !group.visible || e.repeat || e.target.matches('input, textarea, select')) return;


    const rect = domElement.getBoundingClientRect();
    pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

    raycaster.setFromCamera(pointer, camera);

    const selHits = raycaster.intersectObjects(selectorMeshes, false);
    if (selHits.length > 0) {
      const { kind, idx } = selHits.at(0).object.userData;
      if (kind === 'era') eraIdx = (eraIdx + 1) % ERAS.length;
      if (kind === 'left') leftBankIdx = idx;
      if (kind === 'right') rightBankIdx = idx;
      refreshBoard();
      return;
    }

    const keyHits = raycaster.intersectObjects(keyMeshes, false);
    if (keyHits.length > 0) {
      pointerHeldKey = keyHits.at(0).object.userData.keyChar;
      pressKey(pointerHeldKey);
    }
  }, { signal });

  window.addEventListener('pointerup', () => {
    if (pointerHeldKey) {
      releaseKey(pointerHeldKey);
      pointerHeldKey = null;
    }
  }, { signal });

  window.addEventListener('keydown', (e) => {
    if (!isActiveEra || e.repeat || e.target.matches('input, textarea, select')) return;
    if (e.key === '=' || e.key === '+') {
      eraIdx = (eraIdx + 1) % ERAS.length;
      refreshBoard();
      return;
    }
    const lIdx = ['1', '2', '3', '4'].indexOf(e.key);
    if (lIdx !== -1) { leftBankIdx = lIdx; refreshBoard(); return; }
    const rIdx = ['5', '6', '7', '8', '9', '0'].indexOf(e.key);
    if (rIdx !== -1) { rightBankIdx = rIdx; refreshBoard(); return; }
    const upper = e.key.toUpperCase();
    if (keyMeshMap.has(upper)) pressKey(upper);
  }, { signal });

  window.addEventListener('keyup', (e) => {
    const upper = e.key.toUpperCase();
    if (activeNotes.has(upper)) releaseKey(upper);
  }, { signal });

  window.addEventListener('blur', releaseAllKeys, { signal });

  function cleanup() {
    releaseAllKeys();
    controller.abort();
    synth.close();
  }
  document.body.addEventListener('htmx:beforeSwap', cleanup, { signal });
  window.addEventListener('pagehide', cleanup, { signal });

// Replace the return block at the bottom of aesthetics/lab/dj/pads/index.js
  return {
    group,

    onSelect(isActive) {
      isActiveEra = isActive;
      if (!isActive) releaseAllKeys();
    },

    update(t, bounce, spring) {
      // Only animate a subtle vertical bounce; let dj/index.js control base position
      group.position.y = group.userData.baseY + spring * 0.05;
    }
  };

}