// js/canvas/webcore.js
import { createExperienceViewer } from '../experience-viewer.js';

import { createOldWeb }             from '../../aesthetics/webcore/old.js';
import { createFlashAnimation } from '../../aesthetics/webcore/flash-animation.js';
import { createVirtualWorlds }  from '../../aesthetics/webcore/virtual-worlds.js';
import { createFilterCollage }  from '../../aesthetics/webcore/filter-collage.js';
import { createPastelGrunge }   from '../../aesthetics/webcore/pastel-grunge.js';
import { createZineRisograph }      from '../../aesthetics/webcore/zine-risograph.js';
import { createWebcoreCyberia }     from '../../aesthetics/webcore/cyberia.js';

createExperienceViewer({
  containerId: 'webcore-canvas-container',

  defaultEra: 'oldweb',

  eraFactories: {
    'oldweb':               createOldWeb,
    'flash-animation':      createFlashAnimation,
    'virtual-worlds': createVirtualWorlds,
    'filter-collage': createFilterCollage,
    'pastel-grunge':   createPastelGrunge,
    'zine':                 createZineRisograph,
    'cyberia':              createWebcoreCyberia,
  }
});

// --- Webcore Canvas Audio Controller ---
(() => {
  const WEBCORE_TUNES = {
    cyberia: './tunes/cyberia.mp3',
  };

  if (!window.__vibeAudio) {
    window.__vibeAudio = new Audio();
    window.__vibeAudio.loop = true;
    window.__vibeAudio.volume = 0.5;
  }
  const audio = window.__vibeAudio;

  function stopWebcoreAudio() {
    if (window.__vibeAudioOwner === 'webcore') {
      audio.pause();
      audio.currentTime = 0;
      audio.removeAttribute('src');
      audio.load();
      window.__vibeTargetUrl = '';
      window.__vibeAudioOwner = '';
    }
  }

  function playWebcoreTrack(trackUrl) {
    if (!trackUrl) {
      stopWebcoreAudio();
      return;
    }

    window.__vibeAudioOwner = 'webcore';

    if (window.__vibeTargetUrl !== trackUrl) {
      audio.pause();
      audio.currentTime = 0;
      window.__vibeTargetUrl = trackUrl;
      audio.src = trackUrl;
    }

    audio.play().catch((err) => {
      console.warn('VibeOS Webcore Audio Notice:', err);
    });
  }

  function syncWebcoreAudio() {
    const section = document.querySelector('.aesthetic-section[data-family="webcore"]');
    if (!section) {
      stopWebcoreAudio();
      return;
    }

    const activePill = section.querySelector('.era-pill.active[data-era]');
    const eraSlug = activePill ? activePill.dataset.era.trim() : '';
    playWebcoreTrack(WEBCORE_TUNES[eraSlug] || '');
  }

  if (!window.__webcoreControllerBound) {
    window.__webcoreControllerBound = true;
    const observer = new MutationObserver(() => syncWebcoreAudio());

    const attachObserver = () => {
      const pillBar = document.querySelector('.aesthetic-section[data-family="webcore"] .era-pill-bar');
      if (!pillBar) return;
      observer.disconnect();
      observer.observe(pillBar, { subtree: true, attributes: true, attributeFilter: ['class'] });
    };

    document.addEventListener('click', (e) => {
      if (e.target.closest('.aesthetic-section[data-family="webcore"]')) {
        requestAnimationFrame(syncWebcoreAudio);
      }
    });

    document.addEventListener('htmx:beforeSwap', stopWebcoreAudio);
    document.addEventListener('htmx:afterSwap', () => {
      attachObserver();
      syncWebcoreAudio();
    });

    window.__attachWebcoreObserver = attachObserver;
  }

  window.__attachWebcoreObserver();
  syncWebcoreAudio();
})();
