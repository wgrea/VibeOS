// js/canvas/liminal.js
import { createExperienceViewer } from '../experience-viewer.js';

import { createPoolcore }          from '../../aesthetics/liminal/poolcore/index.js';
import { createDreamcore }         from '../../aesthetics/liminal/dreamcore.js';
import { createWeirdcore }         from '../../aesthetics/liminal/weirdcore.js';
import { createDeadMall }          from '../../aesthetics/liminal/dead-mall.js';
import { createAfterHoursTransit } from '../../aesthetics/liminal/after-hours-transit.js';
import { createEmptyPlayground }   from '../../aesthetics/liminal/empty-playground.js';
import { createSuburbanGothic }    from '../../aesthetics/liminal/suburban-gothic.js';
import { createDetourCore } from '../../aesthetics/liminal/detour-core.js';

createExperienceViewer({
  containerId: 'liminal-canvas-container',
  allowFirstPerson: true,

  defaultEra: 'after-hours-transit',

  eraFactories: {
    'poolcore':            createPoolcore,
    'dreamcore':           createDreamcore,
    'weirdcore':           createWeirdcore,
    'dead-mall':           createDeadMall,
    'after-hours-transit': createAfterHoursTransit,
    'empty-playground':    createEmptyPlayground,
    'suburban-gothic':     createSuburbanGothic,
        'detour-core': createDetourCore,

  }
});

// --- Liminal Canvas Audio Controller ---
(() => {
  const LIMINAL_TUNES = {
    'poolcore':            './tunes/poolcore.mp3',
    'dreamcore':           './tunes/dreamcore.mp3',
    'weirdcore':           './tunes/weirdcore.mp3',
    'dead-mall':           './tunes/dead-mall.mp3',
    'after-hours-transit': './tunes/after-hours-transit.mp3',
    'detour-core':         './tunes/detour-core.mp3',
  };

  if (!window.__vibeAudio) {
    window.__vibeAudio = new Audio();
    window.__vibeAudio.loop = true;
    window.__vibeAudio.volume = 0.5;
  }
  const audio = window.__vibeAudio;

  function stopLiminalAudio() {
    if (window.__vibeAudioOwner === 'liminal') {
      audio.pause();
      audio.currentTime = 0;
      audio.removeAttribute('src');
      audio.load();
      window.__vibeTargetUrl = '';
      window.__vibeAudioOwner = '';
    }
  }

  function playLiminalTrack(trackUrl) {
    if (!trackUrl) {
      stopLiminalAudio();
      return;
    }

    window.__vibeAudioOwner = 'liminal';

    if (window.__vibeTargetUrl !== trackUrl) {
      audio.pause();
      audio.currentTime = 0;
      window.__vibeTargetUrl = trackUrl;
      audio.src = trackUrl;
    }

    audio.play().catch((err) => {
      console.warn('VibeOS Liminal Audio Notice:', err);
    });
  }

  function syncLiminalAudio() {
    const section = document.querySelector('.aesthetic-section[data-family="liminal"]');
    if (!section) {
      stopLiminalAudio();
      return;
    }

    const activePill = section.querySelector('.era-pill.active[data-era]');
    const eraSlug = activePill ? activePill.dataset.era.trim() : '';
    playLiminalTrack(LIMINAL_TUNES[eraSlug] || '');
  }

  if (!window.__liminalControllerBound) {
    window.__liminalControllerBound = true;
    const observer = new MutationObserver(() => syncLiminalAudio());

    const attachObserver = () => {
      const pillBar = document.querySelector('.aesthetic-section[data-family="liminal"] .era-pill-bar');
      if (!pillBar) return;
      observer.disconnect();
      observer.observe(pillBar, { subtree: true, attributes: true, attributeFilter: ['class'] });
    };

    document.addEventListener('click', (e) => {
      if (e.target.closest('.aesthetic-section[data-family="liminal"]')) {
        requestAnimationFrame(syncLiminalAudio);
      }
    });

    document.addEventListener('htmx:beforeSwap', stopLiminalAudio);
    document.addEventListener('htmx:afterSwap', () => {
      attachObserver();
      syncLiminalAudio();
    });

    window.__attachLiminalObserver = attachObserver;
  }

  window.__attachLiminalObserver();
  syncLiminalAudio();
})();
