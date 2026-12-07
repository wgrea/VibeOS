// js/canvas/tabula-rasa.js
import { createExperienceViewer } from '../experience-viewer.js';
import { createTabulaRasa }       from '../../aesthetics/tabula-rasa.js';

createExperienceViewer({
  containerId: 'tabula-rasa-canvas-container',

  defaultEra: 'tabula-rasa',

  eraFactories: {
    'tabula-rasa': createTabulaRasa,
  }
});
