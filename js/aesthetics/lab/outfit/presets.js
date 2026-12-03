// js/aesthetics/lab/outfit/presets.js
import * as THREE from 'three';
import { TEXTURES } from './textures.js';
export { COLORS, AESTHETIC_PALETTES } from './palettes.js';

const TEX_CACHE = {
  leather: TEXTURES.leather(),
  leatherNormal: TEXTURES.leatherNormal(),
  ripstop: TEXTURES.ripstop(),
  ripstopNormal: TEXTURES.ripstopNormal(),
  fleece: TEXTURES.fleece(),
  fleeceNormal: TEXTURES.fleeceNormal(),
  plush: TEXTURES.plush(),
  plushNormal: TEXTURES.plushNormal(),
    satin: TEXTURES.satin(),
  satinNormal: TEXTURES.satinNormal(),

  denim: TEXTURES.denim(),
  denimNormal: TEXTURES.denimNormal(),
  corduroy: TEXTURES.corduroy(),
  corduroyNormal: TEXTURES.corduroyNormal(),
  cotton: TEXTURES.cotton(),
  nomex: TEXTURES.nomex(),
  nomexNormal: TEXTURES.nomexNormal()
};

const WHITE = new THREE.Color(0xffffff);
const DEFAULT_NORMAL_SCALE = new THREE.Vector2(1, 1);

// Base reset template so Object.assign() wipes leftover textures when switching fabrics
const BASE_MAT = {
  map: null,
  normalMap: null,
  normalScale: DEFAULT_NORMAL_SCALE,
  bumpMap: null,
  bumpScale: 0,
  roughnessMap: null,
  clearcoat: 0.0,
  clearcoatRoughness: 1.0,
  sheen: 0.0
};

export const FABRICS = {
  pvc: {
    label: 'PVC',
    stats: { shine: 98, flex: 45, cost: 40 },
    mat: {
      ...BASE_MAT,
      normalMap: TEX_CACHE.pvcNormal,
      normalScale: new THREE.Vector2(0.65, 0.65), // Deeper, stiffer vinyl buckle waves
      roughness: 0.02,
      metalness: 0.14,
      ior: 1.72,
      clearcoat: 1.0,
      clearcoatRoughness: 0.01,
      reflectivity: 1.0,
      sheen: 0.0,
      transmission: 0.0,
      thickness: 0.0
    }
  },
  latex: {
    label: 'Latex',
    stats: { shine: 88, flex: 95, cost: 85 },
    mat: {
      ...BASE_MAT,
      normalMap: TEX_CACHE.latexNormal,
      normalScale: new THREE.Vector2(0.22, 0.22), // Ultra-taut, smooth skin-tight grain
      roughness: 0.14,
      metalness: 0.0,
      ior: 1.52,
      clearcoat: 0.72,
      clearcoatRoughness: 0.12,
      reflectivity: 0.8,
      sheen: 0.75,                                // Strong edge rim light on thin stretched contours
      sheenRoughness: 0.28,
      sheenColor: WHITE,
      transmission: 0.08,                         // Subtle thin-membrane light bleed
      thickness: 0.15
    }
  },

  leather: {
    label: 'Leather',
    stats: { shine: 25, flex: 60, cost: 95 },
    mat: {
      ...BASE_MAT,
      normalMap: TEX_CACHE.leatherNormal,
      normalScale: new THREE.Vector2(1.15, 1.15),
      roughness: 0.48,
      roughnessMap: TEX_CACHE.leather,
      metalness: 0.02,
      ior: 1.48,
      clearcoat: 0.28,
      clearcoatRoughness: 0.35,
      reflectivity: 0.48,
      sheen: 0.35,
      sheenRoughness: 0.52,
      sheenColor: WHITE
    }
  },
  nylon: {
    label: 'Ripstop Nylon',
    stats: { shine: 45, flex: 80, cost: 60 },
    mat: {
      ...BASE_MAT,
      map: TEX_CACHE.ripstop,
      normalMap: TEX_CACHE.ripstopNormal,
      normalScale: new THREE.Vector2(1.1, 1.1),
      roughness: 0.38,
      roughnessMap: TEX_CACHE.ripstop,
      metalness: 0.06,
      ior: 1.46,
      clearcoat: 0.28,
      clearcoatRoughness: 0.3,
      reflectivity: 0.62,
      sheen: 0.6,
      sheenRoughness: 0.28,
      sheenColor: WHITE
    }
  },
  nomex: {
    label: 'Nomex',
    stats: { shine: 18, flex: 72, cost: 100 },
    mat: {
      ...BASE_MAT,
      map: TEX_CACHE.nomex,
      normalMap: TEX_CACHE.nomexNormal,
      normalScale: new THREE.Vector2(1.45, 1.45),
      roughness: 0.84,
      roughnessMap: TEX_CACHE.nomex,
      metalness: 0.02,
      ior: 1.45,
      reflectivity: 0.22,
      sheen: 0.65,
      sheenRoughness: 0.68,
      sheenColor: WHITE
    }
  },
  satin: {
    label: 'Satin',
    stats: { shine: 68, flex: 82, cost: 65 },
    mat: {
      ...BASE_MAT,
      map: TEX_CACHE.satin,
      normalMap: TEX_CACHE.satinNormal,
      normalScale: new THREE.Vector2(0.35, 0.35),
      roughness: 0.22,
      roughnessMap: TEX_CACHE.satin,
      metalness: 0.12,
      ior: 1.48,
      anisotropy: 0.65,         // Stretches highlights across curved fabric folds like real satin
      anisotropyRotation: 0.0,
      clearcoat: 0.25,
      clearcoatRoughness: 0.22,
      reflectivity: 0.85,
      sheen: 1.0,               // Strong silky edge luster
      sheenRoughness: 0.16,
      sheenColor: WHITE
    }
  },

  fleece: {
    label: 'Cotton Fleece',
    stats: { shine: 5, flex: 85, cost: 35 },
    mat: {
      ...BASE_MAT,
      map: TEX_CACHE.fleece,
      normalMap: TEX_CACHE.fleeceNormal,
      normalScale: new THREE.Vector2(1.25, 1.25),
      roughness: 0.95,
      roughnessMap: TEX_CACHE.fleece,
      metalness: 0.0,
      ior: 1.42,
      reflectivity: 0.06,
      sheen: 0.9,
      sheenRoughness: 0.86,
      sheenColor: WHITE
    }
  },
  plush: {
    label: 'Plush Sherpa',
    stats: { shine: 2, flex: 90, cost: 50 },
    mat: {
      ...BASE_MAT,
      map: TEX_CACHE.plush,
      normalMap: TEX_CACHE.plushNormal,
      normalScale: new THREE.Vector2(1.6, 1.6),
      roughness: 1.0,
      roughnessMap: TEX_CACHE.plush,
      metalness: 0.0,
      ior: 1.4,
      reflectivity: 0.04,
      sheen: 1.0,
      sheenRoughness: 0.94,
      sheenColor: WHITE
    }
  },
  corduroy: {
    label: 'Corduroy',
    stats: { shine: 12, flex: 65, cost: 55 },
    mat: {
      ...BASE_MAT,
      map: TEX_CACHE.corduroy,
      normalMap: TEX_CACHE.corduroyNormal,
      normalScale: new THREE.Vector2(1.35, 1.35),
      roughness: 0.92,
      roughnessMap: TEX_CACHE.corduroy,
      metalness: 0.0,
      ior: 1.43,
      reflectivity: 0.1,
      sheen: 1.0,
      sheenRoughness: 0.58,
      sheenColor: new THREE.Color(0xd8d8d8)
    }
  },
  denim: {
    label: 'Denim',
    stats: { shine: 10, flex: 60, cost: 50 },
    mat: {
      ...BASE_MAT,
      map: TEX_CACHE.denim,
      normalMap: TEX_CACHE.denimNormal,
      normalScale: new THREE.Vector2(1.45, 1.45),
      roughness: 0.92,
      roughnessMap: TEX_CACHE.denim,
      metalness: 0.0,
      sheen: 0.55,
      sheenRoughness: 0.72,
      sheenColor: new THREE.Color(0xdbe4f0)
    }
  },
  cotton: {
    label: 'Cotton',
    stats: { shine: 8, flex: 75, cost: 30 },
    mat: {
      ...BASE_MAT,
      roughness: 0.88,
      roughnessMap: TEX_CACHE.cotton,
      metalness: 0.0,
      ior: 1.44,
      reflectivity: 0.1,
      sheen: 0.55,
      sheenRoughness: 0.7,
      sheenColor: WHITE,
      bumpMap: TEX_CACHE.cotton,
      bumpScale: 0.012
    }
  }
};
