import { defineFeatures } from '../../base/features.js';

/** Optional parts of the spinner, each loaded when one of its properties is set. */
export const SPINNER_FEATURES = defineFeatures({
  drawings: {
    props: {
      type: 'ring',
      dotCount: 3,
      dotMotion: 'bounce',
      barCount: 5,
      barWidth: 12,
      phaseDelay: 120,
      barLayout: 'linear',
      rippleCount: 2,
      orbits: 2,
      orbitSpeeds: undefined,
      src: undefined,
      imageMotion: 'fade',
      revealProgress: false,
      frames: undefined,
      frameInterval: 80,
    },
    load: () => import('./features/drawings.js'),
  },
  placement: {
    props: { anchor: undefined, portal: false },
    load: () => import('./features/placement.js'),
  },
  diagnostics: {
    props: [],
    development: true,
    load: () => import('./features/diagnostics.js'),
  },
});
