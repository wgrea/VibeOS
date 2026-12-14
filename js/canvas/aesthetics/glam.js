import { createExperienceViewer } from '../experience-viewer.js';

import { createCatwalk } from '../../aesthetics/glam/catwalk.js';
import { createDisco } from '../../aesthetics/glam/disco.js';
import { createCoquetteBalletcore } from '../../aesthetics/glam/coquette-balletcore.js';
import { createMobWife } from '../../aesthetics/glam/mob-wife.js';
import { createNeoDeco } from '../../aesthetics/glam/neo-deco.js';
import { createQuietLuxury } from '../../aesthetics/glam/quiet-luxury.js';
import { createPalazzoPop } from '../../aesthetics/glam/palazzo-pop.js';
import { createPlaidstruck } from '../../aesthetics/glam/plaidstruck.js';
import { createRoyalberry } from '../../aesthetics/glam/royalberry.js';
import { createSwanAffair } from '../../aesthetics/glam/swan-affair.js';

createExperienceViewer({
  containerId: 'glam-canvas-container',
  stageId: 'era-stage',
  defaultEra: 'quiet-luxury',
  eraFactories: {
    catwalk: createCatwalk,
    disco: createDisco,
    'coquette-balletcore': createCoquetteBalletcore,
    'mob-wife': createMobWife,
    'neo-deco': createNeoDeco,
    'quiet-luxury': createQuietLuxury,
    'palazzo-pop': createPalazzoPop,
    plaidstruck: createPlaidstruck,
    royalberry: createRoyalberry,
    'swan-affair': createSwanAffair,
  },
});

// --- Glam Canvas Audio Controller (Scoped Strictly to Glam) ---
const ERA_TUNES = {
  'coquette-balletcore': './tunes/coquette-balletcore.mp3'
};

// Shared singleton audio player so menu & family canvases never overlap
if (!window.__vibeAudio) {
  window.__vibeAudio = new Audio();
  window.__vibeAudio.loop = true;
  window.__vibeAudio.volume = 0.5;
}
const vibeAudio = window.__vibeAudio;

function stopGlamAudio() {
  if (!window.__vibeAudioOwner || window.__vibeAudioOwner === 'glam') {
    vibeAudio.pause();
    vibeAudio.currentTime = 0;
    vibeAudio.removeAttribute('src');
    vibeAudio.load();
    window.__vibeTargetUrl = '';
    if (window.__vibeAudioOwner === 'glam') {
      window.__vibeAudioOwner = '';
    }
  }
}

function playGlamTrack(trackUrl) {
  if (!trackUrl) {
    stopGlamAudio();
    return;
  }

  window.__vibeAudioOwner = 'glam';

  if (window.__vibeTargetUrl !== trackUrl) {
    vibeAudio.pause();
    vibeAudio.currentTime = 0;
    window.__vibeTargetUrl = trackUrl;
    vibeAudio.src = trackUrl;
  }

  vibeAudio.play().catch(() => {
    // Unlocks on first pointerdown/keydown after a hard F5 refresh
  });
}

function syncGlamAudio() {
  const glamSection = document.querySelector('.aesthetic-section[data-family="glam"]');
  if (!glamSection) {
    stopGlamAudio();
    return;
  }

  const activePill = glamSection.querySelector('.era-pill.active[data-era]');
  const eraSlug = activePill ? activePill.dataset.era : '';
  playGlamTrack(ERA_TUNES[eraSlug] || '');
}

// Unlock audio on first click/drag/keypress if refreshed directly on the Glam page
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

const glamPillObserver = new MutationObserver(() => syncGlamAudio());

function attachGlamObserver() {
  const pillBar = document.querySelector('.aesthetic-section[data-family="glam"] .era-pill-bar');
  if (!pillBar) return;
  glamPillObserver.disconnect();
  glamPillObserver.observe(pillBar, {
    subtree: true,
    attributes: true,
    attributeFilter: ['class'],
  });
}

attachGlamObserver();
syncGlamAudio();

document.addEventListener('click', (e) => {
  if (e.target.closest('.aesthetic-section[data-family="glam"]')) {
    requestAnimationFrame(syncGlamAudio);
  }
});

document.addEventListener('htmx:beforeSwap', () => {
  stopGlamAudio();
});

document.addEventListener('htmx:afterSwap', () => {
  attachGlamObserver();
  syncGlamAudio();
});