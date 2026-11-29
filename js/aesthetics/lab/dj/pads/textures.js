// js/aesthetics/lab/dj/pads/textures.js
import * as THREE from 'three';

export function makeKeyTexture(keyLabel, noteLabel, accentHex) {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, 128, 128);

  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 7;
  ctx.strokeRect(5, 5, 118, 118);

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 46px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(keyLabel, 64, 66);

  ctx.fillStyle = accentHex;
  ctx.font = 'bold 20px monospace';
  ctx.fillText(noteLabel, 64, 104);

  return new THREE.CanvasTexture(canvas);
}

export function makeSelectorTexture(label, accentHex, isActive) {
  const canvas = document.createElement('canvas');
  canvas.width = 144;
  canvas.height = 48;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = isActive ? accentHex : '#0f172a';
  ctx.fillRect(0, 0, 144, 48);

  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, 140, 44);

  ctx.fillStyle = isActive ? '#020617' : '#f8fafc';
  ctx.font = 'bold 17px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 72, 25);

  return new THREE.CanvasTexture(canvas);
}