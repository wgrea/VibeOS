import { createExperienceViewer } from '../experience-viewer.js';

import { createKidCandy } from '../../aesthetics/kidcore/kid-candy.js';
import { createKawaii } from '../../aesthetics/kidcore/kawaii.js';
import { createPolynesianTropical } from '../../aesthetics/kidcore/polynesian-tropical.js';
import { createToyurism } from '../../aesthetics/kidcore/toyurism/index.js';
import { createDinosaur } from '../../aesthetics/kidcore/dinosaur.js';
import { createImaginarium } from '../../aesthetics/kidcore/imaginarium.js';
import { createWhimsical } from '../../aesthetics/kidcore/whimsical.js';
import { createUtopianScholastic } from '../../aesthetics/kidcore/utopian-scholastic.js';
import { createHeisei } from '../../aesthetics/kidcore/heisei.js';
import { createCuteAlism } from '../../aesthetics/kidcore/cute-alism.js';
import { createWubbzyVector } from '../../aesthetics/kidcore/wubbzy-vector.js';
import { createPixiedusted } from '../../aesthetics/kidcore/pixiedusted.js';
import { createWingWoman } from '../../aesthetics/kidcore/wing-woman.js';

createExperienceViewer({
  containerId: 'kidcore-canvas-container',
  stageId: 'kidcore-stage',
  defaultEra: 'kid-candy',
  eraFactories: {
    'kid-candy': createKidCandy,
    kawaii: createKawaii,
    'polynesian-tropical': createPolynesianTropical,
    toyurism: createToyurism,
    dinosaur: createDinosaur,
    imaginarium: createImaginarium,
    whimsical: createWhimsical,
    'utopian-scholastic': createUtopianScholastic,
    heisei: createHeisei,
    'cute-alism': createCuteAlism,
    'wubbzy-vector': createWubbzyVector,
        pixiedusted: createPixiedusted,
    'wing-woman': createWingWoman,

  },
});

// --- Kidcore Canvas Audio Controller (Scoped Strictly to Kidcore) ---
const KIDCORE_TUNES = {
  toyurism: './tunes/toyurism.mp3',
  kawaii: './tunes/kawaii.mp3',
  imaginarium: './tunes/imaginarium.mp3',
  whimsical: './tunes/whimsical.mp3',
  dinosaur: './tunes/dinosaur.mp3',
  'utopian-scholastic': './tunes/utopian-scholastic.mp3',
  'cute-alism': './tunes/cute-alism.mp3',
  'wubbzy-vector': './tunes/vector.mp3',
};

if (!window.__vibeAudio) {
  window.__vibeAudio = new Audio();
  window.__vibeAudio.loop = true;
  window.__vibeAudio.volume = 0.5;
}
const vibeAudio = window.__vibeAudio;

function stopKidcoreAudio() {
  if (!window.__vibeAudioOwner || window.__vibeAudioOwner === 'kidcore') {
    vibeAudio.pause();
    vibeAudio.currentTime = 0;
    vibeAudio.removeAttribute('src');
    vibeAudio.load();
    window.__vibeTargetUrl = '';
  }
}

function playKidcoreTrack(trackUrl) {
  window.__vibeAudioOwner = 'kidcore';

  if (!trackUrl) {
    stopKidcoreAudio();
    return;
  }

  if (window.__vibeTargetUrl !== trackUrl) {
    vibeAudio.pause();
    vibeAudio.currentTime = 0;
    window.__vibeTargetUrl = trackUrl;
    vibeAudio.src = trackUrl;
  }

  vibeAudio.play().catch((err) => {
    console.warn('VibeOS Audio Playback Notice:', err);
  });
}

function syncKidcoreAudio() {
  const kidcoreSection = document.querySelector('.aesthetic-section[data-family="kidcore"]');
  if (!kidcoreSection) {
    stopKidcoreAudio();
    return;
  }

  const activePill = kidcoreSection.querySelector('.era-pill.active[data-era]');
  const eraSlug = activePill ? activePill.dataset.era : '';
  playKidcoreTrack(KIDCORE_TUNES[eraSlug] || '');
}

if (!window.__vibeAudioUnlockBound) {
  window.__vibeAudioUnlockBound = true;
  const unlock = () => {
    if (window.__vibeTargetUrl && vibeAudio.paused) {
      vibeAudio.play().catch(() => {});
    }
  };
  window.addEventListener('pointerdown', unlock, { passive: true });
  window.addEventListener('keydown', unlock, { passive: true });
}

const kidcoreObserver = new MutationObserver(() => syncKidcoreAudio());

function attachKidcoreObserver() {
  const pillBar = document.querySelector('.aesthetic-section[data-family="kidcore"] .era-pill-bar');
  if (!pillBar) return;
  kidcoreObserver.disconnect();
  kidcoreObserver.observe(pillBar, {
    subtree: true,
    attributes: true,
    attributeFilter: ['class'],
  });
}

attachKidcoreObserver();
syncKidcoreAudio();

document.addEventListener('click', (e) => {
  if (e.target.closest('.aesthetic-section[data-family="kidcore"]')) {
    requestAnimationFrame(syncKidcoreAudio);
  }
});

document.addEventListener('htmx:beforeSwap', () => {
  stopKidcoreAudio();
});

document.addEventListener('htmx:afterSwap', () => {
  attachKidcoreObserver();
  syncKidcoreAudio();
});
