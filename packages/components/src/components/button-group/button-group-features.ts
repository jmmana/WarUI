import { defineFeatures } from '../../base/features.js';

/** Optional button group features, loaded when one of their properties is set. */
export const BUTTON_GROUP_FEATURES = defineFeatures({
  sticky: {
    props: { sticky: 'none', stickyOffset: 0 },
    load: () => import('./features/sticky.js'),
  },
  floating: {
    props: { floating: false },
    load: () => import('./features/floating.js'),
  },
  separator: {
    props: { separator: 'none' },
    load: () => import('./features/separator.js'),
  },
});
