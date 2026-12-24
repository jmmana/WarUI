import { defineFeatures } from '../../base/features.js';

/** Optional parts of the chip, each loaded when one of its properties is set. */
export const CHIP_FEATURES = defineFeatures({
  removal: {
    props: { removable: false },
    load: () => import('./features/removal.js'),
  },
  tooltip: {
    props: { tooltip: undefined },
    load: () => import('./features/tooltip.js'),
  },
  announce: {
    props: { announceLevel: 'off' },
    load: () => import('./features/announce.js'),
  },
  observers: {
    props: { lazyParts: false, resizeMode: 'none' },
    load: () => import('./features/observers.js'),
  },
  menuPosition: {
    props: { menu: false },
    load: () => import('./features/menu-position.js'),
  },
});
