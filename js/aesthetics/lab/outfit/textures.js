// js/aesthetics/lab/outfit/textures.js
import * as THREE from 'three';

// 1. Helper defined first so all texture methods can call it safely
function makeCanvasTexture(drawFn, repeatX = 12, repeatY = 12, size = 256) {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  drawFn(ctx, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

export function makeNormalFromHeight(drawFn, repeatX = 12, repeatY = 12, strength = 2.4, size = 256) {
  if (typeof document === 'undefined') return null;
  const src = document.createElement('canvas');
  src.width = size;
  src.height = size;
  const sctx = src.getContext('2d');
  drawFn(sctx, size);

  const img = sctx.getImageData(0, 0, size, size).data;
  const outCanvas = document.createElement('canvas');
  outCanvas.width = size;
  outCanvas.height = size;
  const octx = outCanvas.getContext('2d');
  const out = octx.createImageData(size, size);

  const hAt = (x, y) => {
    const wx = (x + size) % size;
    const wy = (y + size) % size;
    return img[(wy * size + wx) * 4] / 255;
  };

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = (hAt(x + 1, y) - hAt(x - 1, y)) * strength;
      const dy = (hAt(x, y + 1) - hAt(x, y - 1)) * strength;
      const invLen = 1 / Math.hypot(dx, dy, 1);
      const idx = (y * size + x) * 4;
      out.data[idx] = Math.round((-dx * invLen * 0.5 + 0.5) * 255);
      out.data[idx + 1] = Math.round((-dy * invLen * 0.5 + 0.5) * 255);
      out.data[idx + 2] = Math.round((invLen * 0.5 + 0.5) * 255);
      out.data[idx + 3] = 255;
    }
  }
  octx.putImageData(out, 0, 0);

  const tex = new THREE.CanvasTexture(outCanvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

// Helper to draw across canvas borders so repeat tiling has zero hard seams
function drawWrapped(ctx, size, x, y, drawCall) {
  for (let ox = -size; ox <= size; ox += size) {
    for (let oy = -size; oy <= size; oy += size) {
      const px = x + ox;
      const py = y + oy;
      if (px > -32 && px < size + 32 && py > -32 && py < size + 32) {
        drawCall(px, py);
      }
    }
  }
}

// 2. TEXTURES object referencing makeCanvasTexture cleanly
export const TEXTURES = {
  // Organic pebbled grain + branching hide creases
  leather: () =>
    makeCanvasTexture((ctx, s) => {
      ctx.fillStyle = '#787878';
      ctx.fillRect(0, 0, s, s);

      // Raised organic pebble islands
      for (let i = 0; i < 3200; i++) {
        const x = Math.random() * s;
        const y = Math.random() * s;
        const rx = 2.2 + Math.random() * 4.2;
        const ry = rx * (0.65 + Math.random() * 0.55);
        const rot = Math.random() * Math.PI;
        drawWrapped(ctx, s, x, y, (px, py) => {
          const grad = ctx.createRadialGradient(px, py, 0.5, px, py, rx);
          grad.addColorStop(0, 'rgba(235,235,235,0.65)');
          grad.addColorStop(1, 'rgba(90,90,90,0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.ellipse(px, py, rx, ry, rot, 0, Math.PI * 2);
          ctx.fill();
        });
      }

      // Branching hide crease veins
      for (let i = 0; i < 110; i++) {
        let x = Math.random() * s;
        let y = Math.random() * s;
        let angle = Math.random() * Math.PI * 2;
        for (let k = 0; k < 5; k++) {
          const len = 10 + Math.random() * 14;
          const nx = x + Math.cos(angle) * len;
          const ny = y + Math.sin(angle) * len;
          drawWrapped(ctx, s, x, y, (px, py) => {
            ctx.strokeStyle = 'rgba(20,20,20,0.65)';
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.moveTo(px, py);
            ctx.lineTo(px + (nx - x), py + (ny - y));
            ctx.stroke();
          });
          x = nx;
          y = ny;
          angle += (Math.random() - 0.5) * 0.9;
        }
      }
    }, 6, 6, 512),

  leatherNormal: () =>
    makeNormalFromHeight((ctx, s) => {
      ctx.fillStyle = '#787878';
      ctx.fillRect(0, 0, s, s);

      for (let i = 0; i < 3200; i++) {
        const x = Math.random() * s;
        const y = Math.random() * s;
        const rx = 2.4 + Math.random() * 4.2;
        const ry = rx * (0.65 + Math.random() * 0.55);
        const rot = Math.random() * Math.PI;
        drawWrapped(ctx, s, x, y, (px, py) => {
          const grad = ctx.createRadialGradient(px, py, 0.5, px, py, rx);
          grad.addColorStop(0, 'rgba(235,235,235,0.65)');
          grad.addColorStop(1, 'rgba(90,90,90,0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.ellipse(px, py, rx, ry, rot, 0, Math.PI * 2);
          ctx.fill();
        });
      }

      for (let i = 0; i < 110; i++) {
        let x = Math.random() * s;
        let y = Math.random() * s;
        let angle = Math.random() * Math.PI * 2;
        for (let k = 0; k < 5; k++) {
          const len = 10 + Math.random() * 14;
          const nx = x + Math.cos(angle) * len;
          const ny = y + Math.sin(angle) * len;
          drawWrapped(ctx, s, x, y, (px, py) => {
            ctx.strokeStyle = 'rgba(20,20,20,0.65)';
            ctx.lineWidth = 1.6;
            ctx.beginPath();
            ctx.moveTo(px, py);
            ctx.lineTo(px + (nx - x), py + (ny - y));
            ctx.stroke();
          });
          x = nx;
          y = ny;
          angle += (Math.random() - 0.5) * 0.9;
        }
      }
    }, 6, 6, 3.0, 512),

  // Micro-weave base with camera-readable raised reinforcement grid
  ripstop: () =>
    makeCanvasTexture((ctx, s) => {
      ctx.fillStyle = '#787878';
      ctx.fillRect(0, 0, s, s);

      // Subtle nylon crinkle variation
      for (let i = 0; i < 45; i++) {
        const x = Math.random() * s;
        const y = Math.random() * s;
        const r = 18 + Math.random() * 32;
        drawWrapped(ctx, s, x, y, (px, py) => {
          const grad = ctx.createRadialGradient(px, py, 1, px, py, r);
          grad.addColorStop(0, 'rgba(175,175,175,0.22)');
          grad.addColorStop(1, 'rgba(120,120,120,0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(px, py, r, 0, Math.PI * 2);
          ctx.fill();
        });
      }

      // Bold reinforcement grid every 32px
      const step = 32;
      for (let i = 0; i < s; i += step) {
        ctx.fillStyle = '#252525';
        ctx.fillRect(i + 3, 0, 2, s);
        ctx.fillRect(0, i + 3, s, 2);

        ctx.fillStyle = '#ffffff';
        ctx.fillRect(i, 0, 3, s);
        ctx.fillRect(0, i, s, 3);
      }
    }, 8, 8, 512),

  ripstopNormal: () =>
    makeNormalFromHeight((ctx, s) => {
      ctx.fillStyle = '#787878';
      ctx.fillRect(0, 0, s, s);

      const step = 32;
      for (let i = 0; i < s; i += step) {
        ctx.fillStyle = '#252525';
        ctx.fillRect(i + 3, 0, 2, s);
        ctx.fillRect(0, i + 3, s, 2);

        ctx.fillStyle = '#ffffff';
        ctx.fillRect(i, 0, 3, s);
        ctx.fillRect(0, i, s, 3);
      }
    }, 8, 8, 3.2, 512),

  // Clumped, fuzzy lofted wool pills
  fleece: () =>
    makeCanvasTexture((ctx, s) => {
      ctx.fillStyle = '#707070';
      ctx.fillRect(0, 0, s, s);

      for (let i = 0; i < 2200; i++) {
        const x = Math.random() * s;
        const y = Math.random() * s;
        const r = 3.2 + Math.random() * 5.2;
        const isLight = Math.random() > 0.35;
        drawWrapped(ctx, s, x, y, (px, py) => {
          const grad = ctx.createRadialGradient(px, py, 0.5, px, py, r);
          grad.addColorStop(0, isLight ? 'rgba(245,245,245,0.68)' : 'rgba(45,45,45,0.45)');
          grad.addColorStop(1, 'rgba(112,112,112,0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(px, py, r, 0, Math.PI * 2);
          ctx.fill();
        });
      }
    }, 7, 7, 512),

  fleeceNormal: () =>
    makeNormalFromHeight((ctx, s) => {
      ctx.fillStyle = '#707070';
      ctx.fillRect(0, 0, s, s);

      for (let i = 0; i < 2200; i++) {
        const x = Math.random() * s;
        const y = Math.random() * s;
        const r = 3.2 + Math.random() * 5.2;
        drawWrapped(ctx, s, x, y, (px, py) => {
          const grad = ctx.createRadialGradient(px, py, 0.5, px, py, r);
          grad.addColorStop(0, 'rgba(245,245,245,0.7)');
          grad.addColorStop(1, 'rgba(70,70,70,0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(px, py, r, 0, Math.PI * 2);
          ctx.fill();
        });
      }
    }, 7, 7, 3.6, 512),

  // Curly sherpa bouclé locks with deep undercoat depth
  plush: () =>
    makeCanvasTexture((ctx, s) => {
      ctx.fillStyle = '#2a2a2a';
      ctx.fillRect(0, 0, s, s);

      for (let i = 0; i < 1400; i++) {
        const x = Math.random() * s;
        const y = Math.random() * s;
        const r = 5.5 + Math.random() * 7.5;
        const startA = Math.random() * Math.PI * 2;
        const v = 175 + Math.floor(Math.random() * 80);

        drawWrapped(ctx, s, x, y, (px, py) => {
          ctx.strokeStyle = 'rgba(18,18,18,0.6)';
          ctx.lineWidth = 4.2;
          ctx.beginPath();
          ctx.arc(px + 1.5, py + 2, r, startA, startA + Math.PI * 1.35);
          ctx.stroke();

          ctx.strokeStyle = `rgba(${v},${v},${v},0.85)`;
          ctx.lineWidth = 3.5;
          ctx.beginPath();
          ctx.arc(px, py, r, startA, startA + Math.PI * 1.35);
          ctx.stroke();
        });
      }
    }, 6, 6, 512),

  plushNormal: () =>
    makeNormalFromHeight((ctx, s) => {
      ctx.fillStyle = '#252525';
      ctx.fillRect(0, 0, s, s);

      for (let i = 0; i < 1400; i++) {
        const x = Math.random() * s;
        const y = Math.random() * s;
        const r = 5.5 + Math.random() * 7.5;
        const startA = Math.random() * Math.PI * 2;

        drawWrapped(ctx, s, x, y, (px, py) => {
          ctx.strokeStyle = 'rgba(255,255,255,0.85)';
          ctx.lineWidth = 4.0;
          ctx.beginPath();
          ctx.arc(px, py, r, startA, startA + Math.PI * 1.35);
          ctx.stroke();
        });
      }
    }, 6, 6, 5.0, 512),

    // Macro-readable denim: visible twill grain + subtle patchwork wash blocks + frayed stitch seams
  denim: () =>
    makeCanvasTexture((ctx, s) => {
      // Base washed denim tone
      ctx.fillStyle = '#b4b8be';
      ctx.fillRect(0, 0, s, s);

      // Bold 4px diagonal twill grain (large enough to survive mipmapping)
      const cell = 4;
      for (let y = 0; y < s; y += cell) {
        const row = Math.floor(y / cell);
        for (let x = 0; x < s; x += cell) {
          const col = Math.floor(x / cell);
          const step = (col + row) % 4;
          ctx.fillStyle = step === 0 ? '#eef2f6' : step === 1 ? '#b8bec7' : '#8c939e';
          ctx.fillRect(x, y, cell, cell);
        }
      }

      // Soft stonewash / vintage fading blotches
      for (let i = 0; i < 18; i++) {
        const x = Math.random() * s;
        const y = Math.random() * s;
        const r = 35 + Math.random() * 65;
        drawWrapped(ctx, s, x, y, (px, py) => {
          const grad = ctx.createRadialGradient(px, py, 2, px, py, r);
          grad.addColorStop(0, 'rgba(255,255,255,0.22)');
          grad.addColorStop(1, 'rgba(255,255,255,0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(px, py, r, 0, Math.PI * 2);
          ctx.fill();
        });
      }

      // Stitched denim patches (2 distinct tone-shifted blocks per tile)
      const patches = [
        { x: 36, y: 44, w: 150, h: 165, shade: 'rgba(65, 72, 85, 0.28)' },
        { x: 280, y: 260, w: 175, h: 155, shade: 'rgba(245, 248, 255, 0.25)' }
      ];

      patches.forEach((p) => {
        // Patch fill
        ctx.fillStyle = p.shade;
        ctx.fillRect(p.x, p.y, p.w, p.h);

        // Frayed white edge border
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
        ctx.lineWidth = 3;
        ctx.setLineDash([3, 2]);
        ctx.strokeRect(p.x, p.y, p.w, p.h);

        // Inner dashed topstitching
        ctx.strokeStyle = 'rgba(235, 215, 175, 0.75)';
        ctx.lineWidth = 2;
        ctx.setLineDash([7, 4]);
        ctx.strokeRect(p.x + 6, p.y + 6, p.w - 12, p.h - 12);
        ctx.setLineDash([]);
      });
    }, 4, 4, 512),

  // Matching normal map with raised patch edges + bold diagonal twill
  denimNormal: () =>
    makeNormalFromHeight((ctx, s) => {
      ctx.fillStyle = '#808080';
      ctx.fillRect(0, 0, s, s);

      const cell = 4;
      for (let y = 0; y < s; y += cell) {
        const row = Math.floor(y / cell);
        for (let x = 0; x < s; x += cell) {
          const col = Math.floor(x / cell);
          const step = (col + row) % 4;
          const v = step === 0 ? 60 : step === 1 ? 145 : 230;
          ctx.fillStyle = `rgb(${v},${v},${v})`;
          ctx.fillRect(x, y, cell, cell);
        }
      }

      // Raised patch borders so patches catch light in 3D
      const patches = [
        { x: 36, y: 44, w: 150, h: 165 },
        { x: 280, y: 260, w: 175, h: 155 }
      ];
      patches.forEach((p) => {
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 5;
        ctx.strokeRect(p.x, p.y, p.w, p.h);
        ctx.strokeStyle = '#202020';
        ctx.lineWidth = 2;
        ctx.strokeRect(p.x + 6, p.y + 6, p.w - 12, p.h - 12);
      });
    }, 4, 4, 4.0, 512),

  // Wide, high-contrast vertical wales so corduroy ribs are clearly visible from camera distance
  corduroy: () =>
    makeCanvasTexture((ctx, s) => {
      const waleW = 16; // 32 distinct vertical ribs per 512px tile
      for (let x = 0; x < s; x += waleW) {
        const grad = ctx.createLinearGradient(x, 0, x + waleW, 0);
        grad.addColorStop(0.0, '#383838');  // Dark recessed groove
        grad.addColorStop(0.2, '#c8c8c8');
        grad.addColorStop(0.5, '#ffffff');  // Bright velvet rib crown
        grad.addColorStop(0.8, '#c8c8c8');
        grad.addColorStop(1.0, '#383838');
        ctx.fillStyle = grad;
        ctx.fillRect(x, 0, waleW, s);

        // Horizontal cut-pile tuft notches across each rib
        for (let y = 0; y < s; y += 3) {
          const v = 200 + Math.floor(Math.random() * 55);
          ctx.fillStyle = `rgba(${v},${v},${v},0.4)`;
          ctx.fillRect(x + 3, y, waleW - 6, 1.5);
        }
      }
    }, 6, 6, 512),

  // Deep rounded vertical rib normal map for corduroy
  corduroyNormal: () =>
    makeNormalFromHeight((ctx, s) => {
      const waleW = 16;
      for (let x = 0; x < s; x += waleW) {
        const grad = ctx.createLinearGradient(x, 0, x + waleW, 0);
        grad.addColorStop(0.0, '#000000');
        grad.addColorStop(0.5, '#ffffff');
        grad.addColorStop(1.0, '#000000');
        ctx.fillStyle = grad;
        ctx.fillRect(x, 0, waleW, s);
      }
    }, 6, 6, 5.5, 512),

   // Tight plain-weave jersey knit with camera-readable vertical wales & organic yarn slubs
  cotton: () =>
    makeCanvasTexture((ctx, s) => {
      ctx.fillStyle = '#808080';
      ctx.fillRect(0, 0, s, s);

      // Subtle vertical jersey-knit columns (4px wide so they survive mipmapping)
      const colW = 4;
      for (let x = 0; x < s; x += colW) {
        const grad = ctx.createLinearGradient(x, 0, x + colW, 0);
        grad.addColorStop(0.0, '#626262');
        grad.addColorStop(0.5, '#a2a2a2');
        grad.addColorStop(1.0, '#626262');
        ctx.fillStyle = grad;
        ctx.fillRect(x, 0, colW, s);
      }

      // Organic cotton yarn slubs
      for (let i = 0; i < 1400; i++) {
        const x = Math.random() * s;
        const y = Math.random() * s;
        const h = 3 + Math.random() * 6;
        drawWrapped(ctx, s, x, y, (px, py) => {
          ctx.fillStyle = Math.random() > 0.5 ? 'rgba(185,185,185,0.32)' : 'rgba(65,65,65,0.28)';
          ctx.fillRect(px, py, 1.5, h);
        });
      }
    }, 12, 12, 512),

  // Puffy quilted aramid diamond baffles with recessed stitch lines & micro-grid
  nomex: () =>
    makeCanvasTexture((ctx, s) => {
      ctx.fillStyle = '#c4c8cc';
      ctx.fillRect(0, 0, s, s);

      // Subtle aramid ripstop micro-grid inside each diamond
      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      for (let i = 0; i < s; i += 16) {
        ctx.fillRect(i, 0, 1, s);
        ctx.fillRect(0, i, s, 1);
      }

      // 2x2 quilted diamond baffles per 512px tile
      const step = s / 2;
      for (let gy = -step; gy <= s; gy += step) {
        for (let gx = -step; gx <= s; gx += step) {
          const cx = gx + step / 2;
          const cy = gy + step / 2;

          const grad = ctx.createRadialGradient(cx, cy, 4, cx, cy, step * 0.55);
          grad.addColorStop(0, 'rgba(255,255,255,0.42)');
          grad.addColorStop(0.75, 'rgba(210,215,220,0.1)');
          grad.addColorStop(1, 'rgba(55,60,68,0.45)');
          ctx.fillStyle = grad;

          ctx.beginPath();
          ctx.moveTo(cx, gy);
          ctx.lineTo(gx + step, cy);
          ctx.lineTo(cx, gy + step);
          ctx.lineTo(gx, cy);
          ctx.closePath();
          ctx.fill();

          // Recessed stitched diamond seam
          ctx.strokeStyle = 'rgba(40,45,52,0.75)';
          ctx.lineWidth = 3;
          ctx.setLineDash([6, 3]);
          ctx.stroke();
          ctx.setLineDash([]);
        }
      }
    }, 5, 5, 512),

  // 3D puffy diamond baffle normal map for Nomex
  nomexNormal: () =>
    makeNormalFromHeight((ctx, s) => {
      ctx.fillStyle = '#303030';
      ctx.fillRect(0, 0, s, s);

      const step = s / 2;
      for (let gy = -step; gy <= s; gy += step) {
        for (let gx = -step; gx <= s; gx += step) {
          const cx = gx + step / 2;
          const cy = gy + step / 2;

          const grad = ctx.createRadialGradient(cx, cy, 6, cx, cy, step * 0.52);
          grad.addColorStop(0, '#ffffff');
          grad.addColorStop(0.7, '#b5b5b5');
          grad.addColorStop(1, '#181818');
          ctx.fillStyle = grad;

          ctx.beginPath();
          ctx.moveTo(cx, gy);
          ctx.lineTo(gx + step, cy);
          ctx.lineTo(cx, gy + step);
          ctx.lineTo(gx, cy);
          ctx.closePath();
          ctx.fill();

          ctx.strokeStyle = '#000000';
          ctx.lineWidth = 4;
          ctx.stroke();
        }
      }
    }, 5, 5, 4.8, 512),
      // Thick vinyl sheet ripples so specular reflections bend like molded PVC
  pvcNormal: () =>
    makeNormalFromHeight((ctx, s) => {
      ctx.fillStyle = '#808080';
      ctx.fillRect(0, 0, s, s);

      for (let i = 0; i < 28; i++) {
        const x = Math.random() * s;
        const y = Math.random() * s;
        const rx = 28 + Math.random() * 55;
        const ry = 14 + Math.random() * 30;
        const rot = Math.random() * Math.PI;
        drawWrapped(ctx, s, x, y, (px, py) => {
          const grad = ctx.createRadialGradient(px, py, 2, px, py, rx);
          grad.addColorStop(0, 'rgba(175,175,175,0.35)');
          grad.addColorStop(1, 'rgba(128,128,128,0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.ellipse(px, py, rx, ry, rot, 0, Math.PI * 2);
          ctx.fill();
        });
      }
    }, 3, 3, 1.4, 512),

  // Taut, ultra-fine rubber micro-grain for second-skin latex
  latexNormal: () =>
    makeNormalFromHeight((ctx, s) => {
      ctx.fillStyle = '#808080';
      ctx.fillRect(0, 0, s, s);

      for (let i = 0; i < 4500; i++) {
        const x = Math.random() * s;
        const y = Math.random() * s;
        const r = 1.0 + Math.random() * 1.6;
        const v = Math.random() > 0.5 ? 165 : 95;
        drawWrapped(ctx, s, x, y, (px, py) => {
          ctx.fillStyle = `rgba(${v},${v},${v},0.45)`;
          ctx.beginPath();
          ctx.arc(px, py, r, 0, Math.PI * 2);
          ctx.fill();
        });
      }
    }, 14, 14, 1.1, 512),
      // Silky satin weave: fine vertical warp threads + flowing liquid luster waves
  satin: () =>
    makeCanvasTexture((ctx, s) => {
      ctx.fillStyle = '#d4d8de';
      ctx.fillRect(0, 0, s, s);

      // Ultra-fine vertical silk warp filaments
      for (let x = 0; x < s; x += 2) {
        const v = 205 + Math.floor(Math.random() * 45);
        ctx.fillStyle = `rgba(${v},${v},${v},0.45)`;
        ctx.fillRect(x, 0, 1, s);
      }

      // Soft, flowing diagonal/vertical luster bands (gives satin its liquid sheen shift)
      for (let i = 0; i < 36; i++) {
        const x = Math.random() * s;
        const y = Math.random() * s;
        const rx = 18 + Math.random() * 28;
        const ry = 70 + Math.random() * 110;
        const angle = (Math.random() - 0.5) * 0.35;

        drawWrapped(ctx, s, x, y, (px, py) => {
          const grad = ctx.createRadialGradient(px, py, 2, px, py, ry);
          grad.addColorStop(0, 'rgba(255,255,255,0.34)');
          grad.addColorStop(0.6, 'rgba(220,225,232,0.12)');
          grad.addColorStop(1, 'rgba(180,185,195,0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.ellipse(px, py, rx, ry, angle, 0, Math.PI * 2);
          ctx.fill();
        });
      }
    }, 8, 8, 512),

  // Silky warp-thread normal map for directional satin shimmer
  satinNormal: () =>
    makeNormalFromHeight((ctx, s) => {
      ctx.fillStyle = '#808080';
      ctx.fillRect(0, 0, s, s);

      // Fine vertical silk warp ridges
      for (let x = 0; x < s; x += 2) {
        const v = x % 4 === 0 ? 185 : 95;
        ctx.fillStyle = `rgb(${v},${v},${v})`;
        ctx.fillRect(x, 0, 1.5, s);
      }

      // Soft flowing fabric wave contours
      for (let i = 0; i < 24; i++) {
        const x = Math.random() * s;
        const y = Math.random() * s;
        const rx = 20 + Math.random() * 30;
        const ry = 80 + Math.random() * 100;
        drawWrapped(ctx, s, x, y, (px, py) => {
          const grad = ctx.createRadialGradient(px, py, 2, px, py, ry);
          grad.addColorStop(0, 'rgba(175,175,175,0.35)');
          grad.addColorStop(1, 'rgba(128,128,128,0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.ellipse(px, py, rx, ry, 0, 0, Math.PI * 2);
          ctx.fill();
        });
      }
    }, 8, 8, 1.4, 512),

};
