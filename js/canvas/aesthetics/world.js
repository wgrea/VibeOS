// js/canvas/aesthetics/world.js
import { createExperienceViewer } from '../experience-viewer.js';

import { createForeignGrocery } from '../../aesthetics/world/foreign-grocery.js';
import { createAdultAnimation } from '../../aesthetics/world/adult-animation.js';
import { createApprenticeTrips } from '../../aesthetics/world/apprenticetrips.js';
import { createBeans } from '../../aesthetics/world/beans.js';
import { createTangIt } from '../../aesthetics/world/tang-it.js';


createExperienceViewer({
  containerId: 'world-canvas-container',
  defaultEra: 'foreign-grocery',
  eraFactories: {
    'foreign-grocery': createForeignGrocery,
    'adult-animation': createAdultAnimation,
        apprenticetrips: createApprenticeTrips,
    beans: createBeans,
    'tang-it': createTangIt,


  },
});

// --- World Canvas Audio Controller (Scoped Strictly to World) ---
const ERA_TUNES = {
  'foreign-grocery': './tunes/foreigngrocerystores.mp3',
};

// Shared singleton audio player so menu & family canvases never overlap
if (!window.__vibeAudio) {
  window.__vibeAudio = new Audio();
  window.__vibeAudio.loop = true;
  window.__vibeAudio.volume = 0.5;
}
const vibeAudio = window.__vibeAudio;

function stopWorldAudio() {
  if (!window.__vibeAudioOwner || window.__vibeAudioOwner === 'world') {
    vibeAudio.pause();
    vibeAudio.currentTime = 0;
    vibeAudio.removeAttribute('src');
    vibeAudio.load();
    window.__vibeTargetUrl = '';
  }
}

function playWorldTrack(trackUrl) {
  window.__vibeAudioOwner = 'world';

  if (!trackUrl) {
    stopWorldAudio();
    return;
  }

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

function syncWorldAudio() {
  const worldSection = document.querySelector('.aesthetic-section[data-family="world"]');
  if (!worldSection) {
    stopWorldAudio();
    return;
  }

  const activePill = worldSection.querySelector('.era-pill.active[data-era]');
  const eraSlug = activePill ? activePill.dataset.era : '';
  playWorldTrack(ERA_TUNES[eraSlug] || '');
}

// Unlock audio on first click/drag/keypress if refreshed directly on the World page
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

const pillObserver = new MutationObserver(() => syncWorldAudio());

function attachWorldObserver() {
  const pillBar = document.querySelector('.aesthetic-section[data-family="world"] .era-pill-bar');
  if (!pillBar) return;
  pillObserver.disconnect();
  pillObserver.observe(pillBar, {
    subtree: true,
    attributes: true,
    attributeFilter: ['class'],
  });
}

attachWorldObserver();
syncWorldAudio();

document.addEventListener('click', (e) => {
  if (e.target.closest('.aesthetic-section[data-family="world"]')) {
    requestAnimationFrame(syncWorldAudio);
  }
});

document.addEventListener('htmx:beforeSwap', () => {
  stopWorldAudio();
});

document.addEventListener('htmx:afterSwap', () => {
  attachWorldObserver();
  syncWorldAudio();
});
