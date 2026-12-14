// js/canvas/aero.js
import { createExperienceViewer }
  from '../experience-viewer.js';

import { createXpBliss }
  from '../../aesthetics/frutiger-aero/xp-bliss.js';

import { createWeb2Gloss }
  from '../../aesthetics/frutiger-aero/web2-gloss.js';

import { createVistaGlass }
  from '../../aesthetics/frutiger-aero/vista-glass.js';

import { createSkeuoDial }
  from '../../aesthetics/frutiger-aero/skeuo-dial.js';

import { createFlatCollapse }
  from '../../aesthetics/frutiger-aero/flat-collapse.js';

import { createNeoAero }
  from '../../aesthetics/frutiger-aero/neo-aero.js';

import { createDarkAero }
  from '../../aesthetics/frutiger-aero/dark-aero.js';

import { createFrutigerAurora } from '../../aesthetics/frutiger-aero/frutiger-aurora.js';
import { createMetalheart } from '../../aesthetics/frutiger-aero/metalheart.js';

import { createFrutigerGalaxy }
  from '../../aesthetics/frutiger-aero/frutiger-galaxy.js';

import { createDorfic }
  from '../../aesthetics/frutiger-aero/dorfic.js';
import { createVectorGarden }
  from '../../aesthetics/frutiger-aero/vector-garden.js';

import { createDarkMetro }
  from '../../aesthetics/frutiger-aero/dark-metro.js';

import { createAblaAero }
  from '../../aesthetics/frutiger-aero/abla-aero.js';

import { createFuturismAero }
  from '../../aesthetics/frutiger-aero/futurism-aero.js';

import { createFrutigerPaleo }
  from '../../aesthetics/frutiger-aero/frutiger-paleo.js';

import { createHelveticaAqua }
  from '../../aesthetics/frutiger-aero/helvetica-aqua.js';
import { createWindowsAero }
  from '../../aesthetics/frutiger-aero/windows-aero.js';

import { createVectorFlourish }
  from '../../aesthetics/frutiger-aero/vector-flourish.js';

import { createBrightTertiaries }
  from '../../aesthetics/frutiger-aero/bright-tertiaries.js';
import { createUrbling }
  from '../../aesthetics/frutiger-aero/urbling.js';

import { createAbstractTech }
  from '../../aesthetics/frutiger-aero/abstract-tech.js';

import { createCleancore }
  from '../../aesthetics/frutiger-aero/cleancore.js';

createExperienceViewer({
  containerId: 'aero-canvas-container',

  defaultEra: 'metalheart',

  eraFactories: {
    xp: createXpBliss,
    web2: createWeb2Gloss,
    vista: createVistaGlass,
    skeuo: createSkeuoDial,
    flat: createFlatCollapse,
    neo: createNeoAero,
    dark: createDarkAero,
aurora: createFrutigerAurora,
metalheart: createMetalheart,
  galaxy: createFrutigerGalaxy,
    dorfic: createDorfic,
        garden: createVectorGarden,
    darkmetro: createDarkMetro,
        abla: createAblaAero,
    futurism: createFuturismAero,
    paleo: createFrutigerPaleo,
    aqua: createHelveticaAqua,
    windowsaero: createWindowsAero,
    flourish: createVectorFlourish,
    tertiaries: createBrightTertiaries,
    urbling: createUrbling,
    abstracttech: createAbstractTech,
    cleancore: createCleancore,



  }
});

const AERO_TUNES = {
  xp: '/tunes/frutigeraero.mp3',
  web2: '/tunes/frutigeraero.mp3',
  vista: '/tunes/frutigeraero.mp3',
  skeuo: '/tunes/frutigeraero.mp3',
  flat: '/tunes/frutigeraero.mp3',
  neo: '/tunes/frutigeraero.mp3',
  dark: '/tunes/frutigeraero.mp3',
  aurora: '/tunes/frutigeraero.mp3',
  metalheart: '/tunes/frutigeraero.mp3',
  galaxy: '/tunes/frutigeraero.mp3',
  dorfic: '/tunes/frutigeraero.mp3',
  garden: '/tunes/frutigeraero.mp3',
  darkmetro: '/tunes/frutigeraero.mp3',
  abla: '/tunes/frutigeraero.mp3',
  futurism: '/tunes/frutigeraero.mp3',
  paleo: '/tunes/frutigeraero.mp3',
  aqua: '/tunes/frutigeraero.mp3',
  windowsaero: '/tunes/frutigeraero.mp3',
  flourish: '/tunes/frutigeraero.mp3',
  tertiaries: '/tunes/frutigeraero.mp3',
  urbling: '/tunes/frutigeraero.mp3',
  abstracttech: '/tunes/frutigeraero.mp3',
  cleancore: '/tunes/frutigeraero.mp3',
};

if (!window.__vibeAudio) {
  window.__vibeAudio = new Audio();
  window.__vibeAudio.loop = true;
  window.__vibeAudio.volume = 0.5;
}
const aeroAudio = window.__vibeAudio;

function stopAeroAudio() {
  if (!window.__vibeAudioOwner || window.__vibeAudioOwner === 'frutiger-aero') {
    aeroAudio.pause();
    aeroAudio.currentTime = 0;
    aeroAudio.removeAttribute('src');
    aeroAudio.load();
    window.__vibeTargetUrl = '';
  }
}

function playAeroTrack(trackUrl) {
  window.__vibeAudioOwner = 'frutiger-aero';

  if (!trackUrl) {
    stopAeroAudio();
    return;
  }

  if (window.__vibeTargetUrl !== trackUrl) {
    aeroAudio.pause();
    aeroAudio.currentTime = 0;
    window.__vibeTargetUrl = trackUrl;
    aeroAudio.src = trackUrl;
  }

  aeroAudio.play().catch((err) => {
    console.warn('VibeOS Audio Playback Notice:', err);
  });
}

function syncAeroAudio() {
  const aeroSection = document.querySelector('.aesthetic-section[data-family="frutiger-aero"]');
  if (!aeroSection) {
    stopAeroAudio();
    return;
  }

  const activePill = aeroSection.querySelector('.era-pill.active[data-era]');
  const eraSlug = activePill ? activePill.dataset.era : '';
  playAeroTrack(AERO_TUNES[eraSlug] || '');
}

if (!window.__vibeAudioUnlockBound) {
  window.__vibeAudioUnlockBound = true;
  const unlock = () => {
    if (window.__vibeTargetUrl && aeroAudio.paused) {
      aeroAudio.play().catch(() => {});
    }
  };
  window.addEventListener('pointerdown', unlock, { passive: true });
  window.addEventListener('keydown', unlock, { passive: true });
}

const aeroObserver = new MutationObserver(() => syncAeroAudio());

function attachAeroObserver() {
  const pillBar = document.querySelector('.aesthetic-section[data-family="frutiger-aero"] .era-pill-bar');
  if (!pillBar) return;
  aeroObserver.disconnect();
  aeroObserver.observe(pillBar, {
    subtree: true,
    attributes: true,
    attributeFilter: ['class'],
  });
}

attachAeroObserver();
syncAeroAudio();

document.addEventListener('click', (e) => {
  if (e.target.closest('.aesthetic-section[data-family="frutiger-aero"]')) {
    requestAnimationFrame(syncAeroAudio);
  }
});

document.addEventListener('htmx:beforeSwap', () => {
  stopAeroAudio();
});

document.addEventListener('htmx:afterSwap', () => {
  attachAeroObserver();
  syncAeroAudio();
});