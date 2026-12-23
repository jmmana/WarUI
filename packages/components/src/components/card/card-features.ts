import { defineFeatures } from '../../base/features.js';

/** Optional parts of the card, each loaded when one of its properties is set. */
export const CARD_FEATURES = defineFeatures({
  unstyled: {
    props: { unstyled: false },
    load: () => import('./features/unstyled.js'),
  },
  actions: {
    props: {
      primaryAction: undefined,
      secondaryActions: [],
      actionResult: undefined,
    },
    load: () => import('./features/actions.js'),
  },
});
