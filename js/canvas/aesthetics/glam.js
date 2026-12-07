import { createExperienceViewer } from '../experience-viewer.js';

import { createCatwalk } from '../../aesthetics/glam/catwalk.js';
import { createDisco } from '../../aesthetics/glam/disco.js';
import { createCoquetteBalletcore } from '../../aesthetics/glam/coquette-balletcore.js';
import { createMobWife } from '../../aesthetics/glam/mob-wife.js';
import { createNeoDeco } from '../../aesthetics/glam/neo-deco.js';
import { createQuietLuxury } from '../../aesthetics/glam/quiet-luxury.js';

createExperienceViewer({
  containerId: 'glam-canvas-container',
  stageId: 'era-stage',
  defaultEra: 'catwalk',
  eraFactories: {
    catwalk: createCatwalk,
    disco: createDisco,
    'coquette-balletcore': createCoquetteBalletcore,
    'mob-wife': createMobWife,
    'neo-deco': createNeoDeco,
    'quiet-luxury': createQuietLuxury,
  },
});