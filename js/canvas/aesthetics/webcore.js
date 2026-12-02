// js/canvas/webcore.js
import { createExperienceViewer } from '../experience-viewer.js';

import { createOldWeb }          from '../../aesthetics/webcore/old.js';
import { createPoolcore }        from '../../aesthetics/webcore/poolcore/index.js';
import { createZineRisograph }   from '../../aesthetics/webcore/zine-risograph.js';

// Moved in from other families
import { createDreamcore }       from '../../aesthetics/webcore/dreamcore.js';
import { createWeirdcore }       from '../../aesthetics/webcore/weirdcore.js';
import { createWebcoreCyberia }  from '../../aesthetics/webcore/cyberia.js';

createExperienceViewer({
  containerId: 'webcore-canvas-container',
  allowFirstPerson: true,

  defaultEra: 'oldweb',

  eraFactories: {
    oldweb: createOldWeb,
    zine: createZineRisograph,
    dream: createDreamcore,
    weird: createWeirdcore,
    poolcore: createPoolcore,
    cyberia: createWebcoreCyberia,
  }
});


// --- Webcore Canvas Audio Controller (Scoped Strictly to Webcore) ---
const WEBCORE_TUNES = {
  poolcore: '/tunes/poolcore.mp3',
    dreamcore: '/tunes/dreamcore.mp3',
    weirdcore: '/tunes/weirdcore.mp3',
};

if (!window.__vibeAudio) {
  window.__vibeAudio = new Audio();
  window.__vibeAudio.loop = true;
  window.__vibeAudio.volume = 0.5;
}
const vibeAudio = window.__vibeAudio;

function stopWebcoreAudio() {
  if (!window.__vibeAudioOwner || window.__vibeAudioOwner === 'webcore') {
    vibeAudio.pause();
    vibeAudio.currentTime = 0;
    vibeAudio.removeAttribute('src');
    vibeAudio.load();
    window.__vibeTargetUrl = '';
  }
}

function playWebcoreTrack(trackUrl) {
  window.__vibeAudioOwner = 'webcore';

  if (!trackUrl) {
    stopWebcoreAudio();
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

function syncWebcoreAudio() {
  const webcoreSection = document.querySelector('.aesthetic-section[data-family="webcore"]');
  if (!webcoreSection) {
    stopWebcoreAudio();
    return;
  }

  const activePill = webcoreSection.querySelector('.era-pill.active[data-era]');
  const eraSlug = activePill ? activePill.dataset.era : '';
  playWebcoreTrack(WEBCORE_TUNES[eraSlug] || '');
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

const webcoreObserver = new MutationObserver(() => syncWebcoreAudio());

function attachWebcoreObserver() {
  const pillBar = document.querySelector('.aesthetic-section[data-family="webcore"] .era-pill-bar');
  if (!pillBar) return;
  webcoreObserver.disconnect();
  webcoreObserver.observe(pillBar, {
    subtree: true,
    attributes: true,
    attributeFilter: ['class'],
  });
}

attachWebcoreObserver();
syncWebcoreAudio();

document.addEventListener('click', (e) => {
  if (e.target.closest('.aesthetic-section[data-family="webcore"]')) {
    requestAnimationFrame(syncWebcoreAudio);
  }
});

document.addEventListener('htmx:beforeSwap', () => {
  stopWebcoreAudio();
});

document.addEventListener('htmx:afterSwap', () => {
  attachWebcoreObserver();
  syncWebcoreAudio();
});
